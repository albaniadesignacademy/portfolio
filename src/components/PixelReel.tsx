import { useEffect, useRef } from "react";

/*
 * An 8-bit video editor, drawn on a 192x144 pixel canvas and scaled up by whole numbers so every
 * pixel stays square. Clips scroll along a timeline; whenever the playhead crosses a cut, the
 * monitor dissolves (ordered dither) into that clip's scene. Runs at 24 fps like film.
 */

const W = 192;
const H = 144;
const FPS = 24;
const MON = { x: 16, y: 8, w: 160, h: 90 };
const PH = 72; // playhead x
const X0 = 16; // timeline left edge
const X1 = 189; // timeline right edge
const LANE = { v2: { y: 112, h: 6 }, v1: { y: 120, h: 9 }, a1: { y: 131, h: 10 } };
const STATIC_FRAME = 52; // what reduced-motion visitors see

// Site palette (src/index.css), plus two darker steps of the accent for 8-bit shading
const C = {
  bg: "#0b0c0b",
  s1: "#121412",
  s2: "#1a1d1a",
  line: "#262a26",
  l2: "#3a403a",
  faint: "#7f867d",
  mute: "#a4aaa2",
  paper: "#eeefe9",
  acc: "#3ddc84",
  acc2: "#1f8f52",
  acc3: "#12482c",
  accInk: "#04140b",
};

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

function hash(n: number) {
  let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
  x ^= x >>> 13;
  x = Math.imul(x, 0xc2b2ae35);
  x ^= x >>> 16;
  return (x >>> 0) / 4294967296;
}

function noise(x: number) {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return hash(i) * (1 - u) + hash(i + 1) * u;
}

// 5-row pixel font, only the glyphs used here; width = length / 5 (3 or 4 columns)
const GLYPHS: Record<string, string> = {
  "0": "111101101101111",
  "1": "010110010010111",
  "2": "111001111100111",
  "3": "111001111001111",
  "4": "101101111001001",
  "5": "111100111001111",
  "6": "111100111101111",
  "7": "111001010010010",
  "8": "111101111101111",
  "9": "111101111001111",
  ":": "000010000010000",
  V: "101101101101010",
  A: "010101111101101",
  F: "111100110100100",
  R: "11101001111010101001",
  E: "111100110100111",
  N: "10011101101110011001",
  K: "10011010110010101001",
  I: "111010010010111",
};

type Ctx = CanvasRenderingContext2D;
type Paint = string | ((x: number, y: number) => string);

function rect(ctx: Ctx, x: number, y: number, w: number, h: number, c: string) {
  ctx.fillStyle = c;
  ctx.fillRect(x, y, w, h);
}

function text(ctx: Ctx, s: string, x: number, y: number, paint: Paint, scale = 1) {
  for (const ch of s) {
    const g = GLYPHS[ch];
    const gw = g ? g.length / 5 : 3;
    if (g) {
      for (let r = 0; r < 5; r++)
        for (let c = 0; c < gw; c++) {
          if (g[r * gw + c] !== "1") continue;
          const px = x + c * scale;
          const py = y + r * scale;
          ctx.fillStyle = typeof paint === "string" ? paint : paint(px, py);
          ctx.fillRect(px, py, scale, scale);
        }
    }
    x += (gw + 1) * scale;
  }
}

function measure(s: string, scale = 1) {
  let w = 0;
  for (const ch of s) w += ((GLYPHS[ch]?.length ?? 15) / 5 + 1) * scale;
  return w - scale;
}

function disc(ctx: Ctx, cx: number, cy: number, r: number, c: string) {
  ctx.fillStyle = c;
  for (let dy = -r; dy <= r; dy++) {
    const half = Math.floor(Math.sqrt(r * r - dy * dy));
    ctx.fillRect(cx - half, cy + dy, half * 2 + 1, 1);
  }
}

function sprite(ctx: Ctx, rows: string[], x: number, y: number, c: string) {
  ctx.fillStyle = c;
  rows.forEach((row, ry) => {
    for (let rx = 0; rx < row.length; rx++) if (row[rx] === "X") ctx.fillRect(x + rx, y + ry, 1, 1);
  });
}

const RUN_A = ["..XXX...", "..XXX...", "...X....", ".XXXXX..", "...X..X.", "..X.X...", ".X...X..", "X.....X."];
const RUN_B = ["..XXX...", "..XXX...", "...X....", "..XXX...", ".X.X.X..", "...XX...", "...X.X..", "..X..X.."];

/* ---------- Scenes (160x90, monitor space) ---------- */

// 0: side-scrolling game, for gaming edits
function sceneRunner(ctx: Ctx, f: number) {
  rect(ctx, 0, 0, 160, 90, C.s1);
  for (let i = 0; i < 14; i++) {
    if (((f >> 3) + i) % 5 === 0) continue;
    rect(ctx, Math.floor(hash(i * 7) * 160), Math.floor(hash(i * 13) * 40), 1, 1, C.l2);
  }
  disc(ctx, 126, 18, 7, C.acc);
  disc(ctx, 123, 16, 6, C.s1);
  for (let x = 0; x < 160; x++) {
    const far = Math.floor(noise((x + (f >> 2)) * 0.05) * 18);
    rect(ctx, x, 58 - far, 1, 32 + far, C.s2);
  }
  for (let x = 0; x < 160; x++) {
    const near = Math.floor(noise((x + (f >> 1)) * 0.09 + 50) * 10);
    rect(ctx, x, 68 - near, 1, 22 + near, C.line);
  }
  rect(ctx, 0, 72, 160, 18, C.s2);
  rect(ctx, 0, 72, 160, 1, C.acc3);
  for (let i = 0; i < 14; i++) rect(ctx, (((i * 23 - f * 2) % 160) + 160) % 160, 76 + ((i * 5) % 12), 2, 1, C.line);

  const speed = 2;
  const gap = 72;
  const rx = 36;
  let jump = 0;
  const first = Math.floor((f * speed - 160) / gap) - 1;
  for (let n = first; n <= first + 4; n++) {
    const bx = n * gap - f * speed + 160;
    if (bx < -6 || bx > 160) continue;
    rect(ctx, bx, 66, 6, 6, C.mute);
    rect(ctx, bx, 66, 6, 1, C.paper);
    const d = bx - rx;
    if (d > -10 && d < 14) jump = Math.max(jump, Math.round(14 * Math.sin((Math.PI * (14 - d)) / 24)));
  }
  sprite(ctx, jump > 0 ? RUN_B : (f >> 2) & 1 ? RUN_A : RUN_B, rx, 64 - jump, C.paper);
}

// 1: streamer cam with chat, for VOD clips
function sceneStream(ctx: Ctx, f: number) {
  rect(ctx, 0, 0, 160, 90, C.s1);
  // camera
  rect(ctx, 6, 8, 84, 64, C.s2);
  rect(ctx, 28, 56, 40, 16, C.line); // shoulders
  rect(ctx, 37, 26, 22, 26, C.mute); // face
  rect(ctx, 36, 22, 24, 7, C.l2); // hair
  rect(ctx, 35, 20, 26, 2, C.acc); // headset band
  rect(ctx, 33, 22, 3, 14, C.acc);
  rect(ctx, 60, 22, 3, 14, C.acc);
  rect(ctx, 56, 46, 8, 1, C.acc); // mic boom
  rect(ctx, 63, 44, 2, 3, C.acc);
  if (f % 70 < 3) {
    rect(ctx, 41, 36, 4, 1, C.bg);
    rect(ctx, 51, 36, 4, 1, C.bg);
  } else {
    rect(ctx, 42, 34, 3, 3, C.bg);
    rect(ctx, 51, 34, 3, 3, C.bg);
  }
  if (noise(f * 0.45) > 0.45) rect(ctx, 45, 43, 6, 3, C.bg);
  else rect(ctx, 45, 44, 6, 1, C.bg);
  if ((f >> 3) & 1) rect(ctx, 10, 12, 3, 3, C.acc);
  rect(ctx, 15, 13, 10, 1, C.faint);
  // chat
  rect(ctx, 96, 8, 58, 74, C.bg);
  const lineH = 7;
  const scroll = Math.floor(f / 2);
  const newest = Math.floor(scroll / lineH);
  const names = [C.acc, C.mute, C.paper, C.acc2];
  for (let k = newest - 10; k <= newest; k++) {
    const y = 76 - (scroll - k * lineH);
    if (y < 11 || y > 76) continue;
    const nameLen = 6 + Math.floor(hash(k * 3 + 1) * 10);
    const msgLen = Math.min(46 - nameLen, 6 + Math.floor(hash(k * 5 + 2) * 34));
    rect(ctx, 100, y, nameLen, 2, names[Math.floor(hash(k * 11 + 3) * 4)]);
    rect(ctx, 102 + nameLen, y, msgLen, 2, C.faint);
  }
}

// 2: title card reveal, for motion design
function sceneTitle(ctx: Ctx, f: number, local: number) {
  rect(ctx, 0, 0, 160, 90, C.bg);
  for (let i = 0; i < 22; i++) {
    if (hash(i * 97 + ((f + i * 3) >> 3)) < 0.55) continue;
    rect(ctx, Math.floor(hash(i * 31) * 160), Math.floor(hash(i * 17) * 90), 1, 1, i % 3 ? C.line : C.acc2);
  }
  const tw = measure("FRENKI", 4);
  const tx = Math.floor((160 - tw) / 2);
  const ty = 30;
  const revealed = local * 5;
  const glint = (f % 60) * 4 - 24;
  ctx.save();
  ctx.beginPath();
  ctx.rect(tx, 0, revealed, 90);
  ctx.clip();
  text(
    ctx,
    "FRENKI",
    tx,
    ty,
    (x, y) => {
      const d = x - tx + (y - ty);
      return revealed > tw && d >= glint && d < glint + 6 ? C.acc : C.paper;
    },
    4,
  );
  ctx.restore();
  rect(ctx, tx, 56, Math.min(tw, Math.max(0, (local - 12) * 6)), 2, C.acc);
  if (local > 22) {
    rect(ctx, 58, 63, 44, 2, C.faint);
    rect(ctx, 66, 68, 28, 1, C.line);
  }
}

// 3: dithered sunset, for cinematic edits
let skyCache: HTMLCanvasElement | null = null;
function sceneSunset(ctx: Ctx, f: number) {
  if (!skyCache) {
    skyCache = document.createElement("canvas");
    skyCache.width = 160;
    skyCache.height = 56;
    const s = skyCache.getContext("2d")!;
    const ramp = [C.bg, C.s1, C.acc3, C.acc2];
    for (let y = 0; y < 56; y++) {
      const t = (y / 55) * 2.999;
      const i = Math.floor(t);
      for (let x = 0; x < 160; x++) {
        s.fillStyle = BAYER[(y & 3) * 4 + (x & 3)] / 16 < t - i ? ramp[i + 1] : ramp[i];
        s.fillRect(x, y, 1, 1);
      }
    }
  }
  ctx.drawImage(skyCache, 0, 0);
  for (let i = 0; i < 3; i++) {
    const x = ((((i * 70 - (f >> 2)) % 220) + 220) % 220) - 40;
    rect(ctx, x, 12 + i * 9, 26 + i * 8, 2, C.s2);
  }
  for (let dy = -16; dy <= 0; dy++) {
    if (dy > -11 && (dy + 16) % 3 === 0) continue; // retro sun stripes
    const half = Math.floor(Math.sqrt(256 - dy * dy));
    rect(ctx, 80 - half, 55 + dy, half * 2 + 1, 1, dy < -8 ? C.paper : C.acc);
  }
  rect(ctx, 0, 56, 160, 34, C.s1);
  rect(ctx, 0, 56, 160, 1, C.acc2);
  for (let y = 58; y < 90; y += 2) {
    const w = Math.floor((1 - (y - 56) / 34) * 30) + 4;
    const off = Math.floor((noise(y * 0.7 + f * 0.15) - 0.5) * 8);
    rect(ctx, 80 - (w >> 1) + off, y, w, 1, y < 72 ? C.acc2 : C.acc3);
  }
}

/* ---------- Timeline model ---------- */

type Clip = { start: number; len: number; scene: number };

function createTimeline() {
  const v1: Clip[] = [];
  const v2: Clip[] = [];
  let v1End = -80;
  let seed = 7;
  let last = 1;
  let firstClip = true;

  return {
    v1,
    v2,
    ensure(scroll: number) {
      const from = scroll - (PH - X0) - 80;
      const to = scroll + (X1 - PH) + 80;
      while (v1End < to) {
        const len = 36 + Math.floor(hash(seed++) * 36);
        let scene = firstClip ? 0 : Math.floor(hash(seed++) * 4);
        if (!firstClip && scene === last) scene = (scene + 1) % 4;
        firstClip = false;
        last = scene;
        v1.push({ start: v1End, len, scene });
        // Titles live on V2 above a black slug on V1, the way an editor would stack them
        if (scene === 2) v2.push({ start: v1End, len, scene });
        v1End += len;
      }
      while (v1.length && v1[0].start + v1[0].len < from) v1.shift();
      while (v2.length && v2[0].start + v2[0].len < from) v2.shift();
    },
  };
}

const CLIP_FILL = [C.l2, C.line, C.s2, C.acc3]; // title scenes sit on a black slug

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export default function PixelReel({
  className = "",
  still,
}: {
  className?: string;
  /** Draw only this frame, without animating (used for the social share image) */
  still?: number;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current!;
    const canvas = canvasRef.current!;
    const out = canvas.getContext("2d")!;

    const make = (w: number, h: number) => {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      return c.getContext("2d", { willReadFrequently: true })!;
    };
    const lctx = make(W, H);
    const sceneA = make(MON.w, MON.h);
    const sceneB = make(MON.w, MON.h);
    const timeline = createTimeline();

    const drawScene = (ctx: Ctx, scene: number, f: number, local: number) => {
      if (scene === 0) sceneRunner(ctx, f);
      else if (scene === 1) sceneStream(ctx, f);
      else if (scene === 2) sceneTitle(ctx, f, local);
      else sceneSunset(ctx, f);
    };

    const render = (f: number) => {
      const scroll = f;
      timeline.ensure(scroll);
      const ctx = lctx;
      rect(ctx, 0, 0, W, H, C.bg);

      // Monitor: active clip's scene, dissolving in from the previous one just after a cut
      const i = timeline.v1.findIndex((c) => scroll >= c.start && scroll < c.start + c.len);
      const clip = timeline.v1[i];
      const prev = timeline.v1[i - 1];
      const offset = scroll - clip.start;
      drawScene(sceneA, clip.scene, f, offset);
      if (offset < 8 && prev) {
        drawScene(sceneB, prev.scene, f, prev.len + offset);
        const a = sceneA.getImageData(0, 0, MON.w, MON.h);
        const b = sceneB.getImageData(0, 0, MON.w, MON.h);
        const p = ((offset + 1) / 9) * 16;
        for (let y = 0; y < MON.h; y++)
          for (let x = 0; x < MON.w; x++) {
            if (BAYER[(y & 3) * 4 + (x & 3)] < p) continue;
            const k = (y * MON.w + x) * 4;
            a.data[k] = b.data[k];
            a.data[k + 1] = b.data[k + 1];
            a.data[k + 2] = b.data[k + 2];
          }
        ctx.putImageData(a, MON.x, MON.y);
      } else {
        ctx.drawImage(sceneA.canvas, MON.x, MON.y);
      }

      // Monitor frame and safe-area corners
      rect(ctx, MON.x - 1, MON.y - 1, MON.w + 2, 1, C.line);
      rect(ctx, MON.x - 1, MON.y + MON.h, MON.w + 2, 1, C.line);
      rect(ctx, MON.x - 1, MON.y, 1, MON.h, C.line);
      rect(ctx, MON.x + MON.w, MON.y, 1, MON.h, C.line);
      for (const [cx, cy, dx, dy] of [
        [MON.x + 4, MON.y + 4, 1, 1],
        [MON.x + MON.w - 5, MON.y + 4, -1, 1],
        [MON.x + 4, MON.y + MON.h - 5, 1, -1],
        [MON.x + MON.w - 5, MON.y + MON.h - 5, -1, -1],
      ]) {
        rect(ctx, Math.min(cx, cx + dx * 3), cy, 4, 1, C.faint);
        rect(ctx, cx, Math.min(cy, cy + dy * 3), 1, 4, C.faint);
      }

      // Timecode
      const tc = `${pad(Math.floor(f / (FPS * 3600)))}:${pad(Math.floor(f / (FPS * 60)) % 60)}:${pad(Math.floor(f / FPS) % 60)}:${pad(f % FPS)}`;
      const tcX = X1 - measure(tc) + 1;
      text(ctx, tc, tcX, 101, C.mute);
      rect(ctx, tcX - 7, 101, 1, 5, C.acc);
      rect(ctx, tcX - 6, 102, 1, 3, C.acc);
      rect(ctx, tcX - 5, 103, 1, 1, C.acc);

      // Ruler
      for (let x = X0; x <= X1; x++) {
        const a = scroll + x - PH;
        if (((a % 24) + 24) % 24 === 0) rect(ctx, x, 107, 1, 3, C.l2);
        else if (((a % 6) + 6) % 6 === 0) rect(ctx, x, 109, 1, 1, C.line);
      }

      // Lanes and labels
      for (const lane of Object.values(LANE)) rect(ctx, X0, lane.y, X1 - X0 + 1, lane.h, C.s1);
      text(ctx, "V2", 2, LANE.v2.y + 1, C.faint);
      text(ctx, "V1", 2, LANE.v1.y + 2, C.faint);
      text(ctx, "A1", 2, LANE.a1.y + 3, C.faint);

      const drawClip = (c: Clip, lane: { y: number; h: number }, fill: string, top: string, activeTop: string) => {
        const sx = Math.max(X0, PH + c.start - scroll);
        const ex = Math.min(X1, PH + c.start + c.len - scroll - 2);
        if (ex < sx) return;
        const active = scroll >= c.start && scroll < c.start + c.len;
        rect(ctx, sx, lane.y, ex - sx + 1, lane.h, fill);
        rect(ctx, sx, lane.y, ex - sx + 1, 1, active ? activeTop : top);
      };
      timeline.v1.forEach((c) => drawClip(c, LANE.v1, CLIP_FILL[c.scene], C.faint, C.acc));
      timeline.v2.forEach((c) => drawClip(c, LANE.v2, C.acc3, C.acc2, C.acc));

      // Audio waveform: played audio left of the playhead in green
      const mid = LANE.a1.y + 5;
      for (let x = X0; x <= X1; x++) {
        const a = scroll + x - PH;
        if (a & 1) continue;
        const amp = noise(a * 0.08) * 0.6 + noise(a * 0.5 + 99) * 0.4;
        const h = 1 + Math.floor(amp * 3.99);
        rect(ctx, x, mid - h, 1, h * 2, x < PH ? C.acc2 : C.l2);
      }

      // Playhead
      rect(ctx, PH, 107, 1, 34, C.acc);
      rect(ctx, PH - 2, 104, 5, 1, C.acc);
      rect(ctx, PH - 1, 105, 3, 1, C.acc);

      out.imageSmoothingEnabled = false;
      out.drawImage(ctx.canvas, 0, 0, canvas.width, canvas.height);
    };

    const reduce = still !== undefined || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = still ?? (reduce ? STATIC_FRAME : 0);
    // Prefer whole-number scaling so every logical pixel is the same size on screen; if that would
    // leave more than 15% of the space empty (low-density screens), fill the width instead
    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const exact = (wrap.clientWidth * dpr) / W;
      const k = Math.floor(exact);
      const crisp = k >= 1 && k / exact >= 0.85;
      const backing = crisp ? k : Math.max(1, Math.ceil(exact));
      canvas.width = W * backing;
      canvas.height = H * backing;
      const cssW = crisp ? (W * k) / dpr : wrap.clientWidth;
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${(cssW * H) / W}px`;
      render(frame);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    resize();

    if (reduce) return () => ro.disconnect();

    // 24 fps loop that only runs while the canvas is on screen
    let raf = 0;
    let last = 0;
    let acc = 0;
    const tick = (now: number) => {
      acc += Math.min(now - last, 100);
      last = now;
      let changed = false;
      while (acc >= 1000 / FPS) {
        acc -= 1000 / FPS;
        frame++;
        changed = true;
      }
      if (changed) render(frame);
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry.isIntersecting) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    });
    io.observe(canvas);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
  }, [still]);

  return (
    <div ref={wrapRef} className={`flex aspect-[4/3] w-full min-w-0 items-center justify-center ${className}`}>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="Pixel-art animation of a video editing timeline"
        className="max-w-full"
        style={{ imageRendering: "pixelated" }}
      />
    </div>
  );
}
