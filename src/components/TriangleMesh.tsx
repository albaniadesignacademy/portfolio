import React, { useEffect, useRef } from "react";

interface TileCell {
  x: number;
  y: number;
  w: number;
  h: number;
  cx: number;
  cy: number;
  nx: number; // Precomputed normalized X
  ny: number; // Precomputed normalized Y
  noiseOffset: number;
}

export default function TriangleMesh() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animatingRef = useRef(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Add optimized 2d canvas options to boost rendering speed
    const ctx = canvas.getContext("2d", { 
      alpha: false,
      willReadFrequently: false,
      desynchronized: true
    } as any);
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    let tiles: TileCell[] = [];

    // Slightly larger tile dimensions to reduce total tile count for optimization
    const tileW = 26;
    const tileH = 26;
    const gap = 4;
    const tileRadius = 3;

    // Precalculate and build the tile grid across the full canvas
    const buildGrid = () => {
      tiles = [];
      const colWidth = tileW + gap;
      const rowHeight = tileH + gap;
      
      const cols = Math.ceil(width / colWidth);
      const rows = Math.ceil(height / rowHeight);

      // Center the grid coordinates on the screen for grid alignment consistency
      const startX = (width - cols * colWidth + gap) / 2;
      const startY = (height - rows * rowHeight + gap) / 2;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = startX + c * colWidth;
          const y = startY + r * rowHeight;
          const cx = x + tileW / 2;
          const cy = y + tileH / 2;

          tiles.push({
            x,
            y,
            w: tileW,
            h: tileH,
            cx,
            cy,
            nx: cx / width, // Precomputed normalized X
            ny: cy / height, // Precomputed normalized Y
            // Unique math offset to map unique secondary shimmers per tile
            noiseOffset: Math.sin(c * 0.45) * Math.cos(r * 0.45),
          });
        }
      }
    };

    buildGrid();

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      buildGrid();
    };

    window.addEventListener("resize", handleResize);

    // Stop execution to preserve CPU usage when scrolled out of view
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          animatingRef.current = entry.isIntersecting;
        });
      },
      { threshold: 0.1 }
    );
    observer.observe(canvas);

    // Bulletproof rounded rectangle drawer supporting canvas roundRect with universal fallback
    const drawRoundRect = (
      c: CanvasRenderingContext2D,
      x: number,
      y: number,
      w: number,
      h: number,
      r: number
    ) => {
      if (typeof c.roundRect === "function") {
        c.roundRect(x, y, w, h, r);
      } else {
        let radius = r;
        if (radius > w / 2) radius = w / 2;
        if (radius > h / 2) radius = h / 2;
        c.moveTo(x + radius, y);
        c.lineTo(x + w - radius, y);
        c.quadraticCurveTo(x + w, y, x + w, y + radius);
        c.lineTo(x + w, y + h - radius);
        c.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
        c.lineTo(x + radius, y + h);
        c.quadraticCurveTo(x, y + h, x, y + h - radius);
        c.lineTo(x, y + radius);
        c.quadraticCurveTo(x, y, x + radius, y);
      }
    };

    // Keep track of frame timing to throttle performance exactly under 60fps
    let lastTime = 0;

    // Sample coordinates grid setup for precomputations (48 cols x 27 rows - highly optimized)
    const gridCols = 48;
    const gridRows = 27;
    const brightnessLUT = new Float32Array(gridCols * gridRows);
    const rCompLUT = new Uint8Array(gridCols * gridRows);
    const gCompLUT = new Uint8Array(gridCols * gridRows);
    const bCompLUT = new Uint8Array(gridCols * gridRows);

    // Main requestAnimationFrame drawing loop
    const update = (timestamp: number) => {
      if (!animatingRef.current) {
        animationFrameId = requestAnimationFrame(update);
        return;
      }

      // Check timestamp delta delta check to restrict to strict 60fps
      const elapsed = timestamp - lastTime;
      if (elapsed < 16.5) {
        animationFrameId = requestAnimationFrame(update);
        return;
      }
      lastTime = timestamp - (elapsed % 16.5);

      // OLED Perfect Black Background Blanking
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, width, height);

      // Continuous looping time ticker driver (completes full cycle smoothly)
      const tVal = Date.now() * 0.0006;

      // STEP 1: Pre-render and compute wave/strand state on the low-res 2D Grid
      for (let r = 0; r < gridRows; r++) {
        const ny = r / (gridRows - 1);
        const rOffset = r * gridCols;
        for (let c = 0; c < gridCols; c++) {
          const nx = c / (gridCols - 1);

          // Create a 2D wave field flow modulation to make strands twist, bend, split & merge
          const waveField1 = Math.sin(nx * 4.5 + ny * 2.0 + tVal * 1.4) * Math.cos(ny * 3.0 - nx * 1.5 - tVal * 0.9);
          const waveField2 = Math.cos(nx * 3.0 - ny * 3.5 - tVal * 1.1) * Math.sin(ny * 4.5 + nx * 2.0 + tVal * 0.8);

          // Distort coordinates with the wave modulation fields
          const nyDistorted1 = ny + 0.12 * waveField1;
          const nyDistorted2 = ny + 0.14 * waveField2;
          const nxDistorted3 = nx + 0.10 * waveField1;

          // Strand 1: Bright Lime Green ribbon path
          const dy1 = nyDistorted1 - (0.45 + 0.18 * Math.sin(nx * 3.0 + tVal * 1.1) + 0.09 * Math.cos(nx * 6.0 - tVal * 0.7));
          const strand1 = Math.exp(-(dy1 / 0.11) * (dy1 / 0.11));

          // Strand 2: Vibrant Cyan-Green ribbon path
          const dy2 = nyDistorted2 - (0.65 + 0.20 * Math.cos(nx * 2.5 - tVal * 0.9) + 0.07 * Math.sin(nx * 5.0 + tVal * 1.3));
          const strand2 = Math.exp(-(dy2 / 0.09) * (dy2 / 0.09));

          // Strand 3: Cool Digital Teal-Green ribbon path
          const dy3 = ny - (0.28 + 0.14 * Math.sin(nxDistorted3 * 4.0 + tVal * 0.8) + 0.11 * Math.cos(nx * 4.5 - tVal * 0.6));
          const strand3 = Math.exp(-(dy3 / 0.14) * (dy3 / 0.14));

          const s1Intensity = strand1 * 0.8;
          const s2Intensity = strand2 * 0.75;
          const s3Intensity = strand3 * 0.7;

          const sumW = s1Intensity + s2Intensity + s3Intensity;

          let rVal = 57;
          let gVal = 255;
          let bVal = 20;

          if (sumW > 0.01) {
            rVal = (s1Intensity * 57 + s2Intensity * 0 + s3Intensity * 13) / sumW;
            gVal = (s1Intensity * 255 + s2Intensity * 250 + s3Intensity * 148) / sumW;
            bVal = (s1Intensity * 20 + s2Intensity * 154 + s3Intensity * 136) / sumW;
          } else {
            rVal = 13;
            gVal = 148;
            bVal = 136;
          }

          const idx = rOffset + c;
          brightnessLUT[idx] = sumW;
          rCompLUT[idx] = rVal;
          gCompLUT[idx] = gVal;
          bCompLUT[idx] = bVal;
        }
      }

      // STEP 2: Iterate and draw each tile with optimized nearest LUT sampling
      for (let i = 0; i < tiles.length; i++) {
        const tile = tiles[i];

        // Perform fast nearest-neighbor lookup in LUT table (no division operations here!)
        const lutCol = Math.min(gridCols - 1, Math.max(0, Math.floor(tile.nx * (gridCols - 1))));
        const lutRow = Math.min(gridRows - 1, Math.max(0, Math.floor(tile.ny * (gridRows - 1))));
        const lutIdx = lutRow * gridCols + lutCol;

        const sumW = brightnessLUT[lutIdx];
        const rComp = rCompLUT[lutIdx];
        const gComp = gCompLUT[lutIdx];
        const bComp = bCompLUT[lutIdx];

        // Compute opacity keeping OLED contrast intact
        const baseOpacity = Math.min(0.52, sumW * 0.52);
        const staticShimmer = Math.sin(tVal * 2.0 + tile.noiseOffset * 12) * 0.03;
        const finalOpacity = Math.max(0.025, baseOpacity + staticShimmer);

        // Fill tile with high-performance float conversion
        ctx.fillStyle = `rgba(${rComp},${gComp},${bComp},${finalOpacity})`;
        ctx.beginPath();
        drawRoundRect(ctx, tile.x, tile.y, tile.w, tile.h, tileRadius);
        ctx.fill();
      }

      // STEP 3: Single-pass batch stroke for ALL tiles (Massive speedup - avoids 3000 individual stroke loops!)
      ctx.beginPath();
      for (let i = 0; i < tiles.length; i++) {
        const tile = tiles[i];
        drawRoundRect(ctx, tile.x, tile.y, tile.w, tile.h, tileRadius);
      }
      ctx.strokeStyle = "rgba(255, 255, 255, 0.055)";
      ctx.lineWidth = 0.8;
      ctx.stroke();

      // STEP 4: Optimized full surface linear gloss sheen pass (drawn once instead of inside tile loops)
      const gloss = ctx.createLinearGradient(0, 0, width, height);
      gloss.addColorStop(0, "rgba(255, 255, 255, 0.07)");
      gloss.addColorStop(0.5, "rgba(255, 255, 255, 0.0)");
      ctx.globalCompositeOperation = "screen";
      ctx.fillStyle = gloss;
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = "source-over"; // restore standard compositing

      animationFrameId = requestAnimationFrame(update);
    };

    update(0);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
      observer.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-0"
      style={{
        pointerEvents: "none",
        backgroundColor: "#000000",
        imageRendering: "pixelated",
        willChange: "transform",
        transform: "translate3d(0, 0, 0)",
      }}
    />
  );
}
