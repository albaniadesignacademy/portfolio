/**
 * Frenki's mark: a pixel "F" built from the editing timeline in the hero.
 * The stem is the green playhead (with its downward cap), the arms are two clips on V2 and V1.
 * Drawn on an 11x14 grid; `px` is the size of one grid pixel in CSS pixels.
 */
export const MARK_W = 11;
export const MARK_H = 14;

export function LogoMark({ px = 2, className = "" }: { px?: number; className?: string }) {
  return (
    <svg
      width={MARK_W * px}
      height={MARK_H * px}
      viewBox={`0 0 ${MARK_W} ${MARK_H}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <rect x="0" y="0" width="5" height="1" fill="var(--color-accent)" />
      <rect x="1" y="1" width="3" height="1" fill="var(--color-accent)" />
      <rect x="2" y="2" width="1" height="12" fill="var(--color-accent)" />
      <rect x="3" y="3" width="8" height="3" fill="var(--color-paper)" />
      <rect x="3" y="8" width="5" height="3" fill="var(--color-paper)" />
    </svg>
  );
}

/** Mark + name, used in the nav and footer */
export default function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-end gap-2.5 ${className}`}>
      <LogoMark />
      <span className="text-xl leading-none font-extrabold tracking-[-0.02em] text-paper">Frenki</span>
    </span>
  );
}
