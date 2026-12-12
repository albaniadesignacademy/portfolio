// Hand-drawn pixel icons on the same grid as the hero animation. Each row is one pixel tall.
const ICONS = {
  play: ["1000", "1100", "1110", "1111", "1110", "1100", "1000"],
  /** Same height as a Silkscreen capital at 16px, for sitting inline with pixel text */
  playSmall: ["100", "110", "111", "110", "100"],
  arrowRight: ["0000100", "0000010", "1111111", "0000010", "0000100"],
  arrowUpRight: ["0011111", "0000011", "0000101", "0001001", "0010000", "0100000", "1000000"],
  close: ["1000001", "0100010", "0010100", "0001000", "0010100", "0100010", "1000001"],
  menu: ["1111111", "0000000", "0000000", "1111111", "0000000", "0000000", "1111111"],
  check: ["0000001", "0000011", "1000110", "1101100", "0111000", "0010000"],
  alert: ["11", "11", "11", "11", "00", "11"],
} as const;

export type PixelIconName = keyof typeof ICONS;

export default function PixelIcon({
  name,
  px = 2,
  className = "",
}: {
  name: PixelIconName;
  /** Size of one icon pixel in CSS pixels */
  px?: number;
  className?: string;
}) {
  const rows = ICONS[name];
  const cols = rows[0].length;
  const runs: { x: number; y: number; w: number }[] = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < cols) {
      if (row[x] !== "1") {
        x++;
        continue;
      }
      const start = x;
      while (x < cols && row[x] === "1") x++;
      runs.push({ x: start, y, w: x - start });
    }
  });

  return (
    <svg
      width={cols * px}
      height={rows.length * px}
      viewBox={`0 0 ${cols} ${rows.length}`}
      shapeRendering="crispEdges"
      fill="currentColor"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      {runs.map((r) => (
        <rect key={`${r.x}-${r.y}`} x={r.x} y={r.y} width={r.w} height={1} />
      ))}
    </svg>
  );
}
