/**
 * Itty — 16×16 pixel rubber duck mascot. Pixel data mirrors the
 * "Kai Xiang home page, light and minimal" template.
 */
const K = '#141414';
const Y = '#ffc93c';
const O = '#e8a91c';
const C = '#ff7a59';

type Px = [x: number, y: number, w: number, fill: string];

// Body without the eye (the eye is rendered separately so it can blink/track).
const BODY: Px[] = [
  [6, 1, 4, K], [5, 2, 1, K], [6, 2, 4, Y], [10, 2, 1, K],
  [4, 3, 1, K], [5, 3, 6, Y], [11, 3, 1, K],
  [4, 4, 1, K], [5, 4, 6, Y], [11, 4, 1, K],
  [4, 5, 1, K], [5, 5, 7, Y], [12, 5, 3, K],
  [4, 6, 1, K], [5, 6, 6, Y], [11, 6, 1, K], [12, 6, 3, C], [15, 6, 1, K],
  [4, 7, 1, K], [5, 7, 7, Y], [12, 7, 3, K],
  [2, 8, 3, K], [5, 8, 6, Y], [11, 8, 1, K],
  [1, 9, 1, K], [2, 9, 10, Y], [12, 9, 2, K],
  [0, 10, 1, K], [1, 10, 5, Y], [6, 10, 3, O], [9, 10, 5, Y], [14, 10, 1, K],
  [0, 11, 1, K], [1, 11, 6, Y], [7, 11, 3, O], [10, 11, 4, Y], [14, 11, 1, K],
  [0, 12, 1, K], [1, 12, 12, Y], [13, 12, 1, K],
  [1, 13, 1, K], [2, 13, 10, Y], [12, 13, 1, K],
  [2, 14, 10, K],
];

const RIPPLE: Px[] = [[0, 15, 3, '#8fc7dc'], [6, 15, 4, '#8fc7dc'], [13, 15, 3, '#8fc7dc']];

interface DuckSpriteProps {
  className?: string;
  /** class names for the animated parts (supplied by the caller's CSS module) */
  parts?: { eyes?: string; blink?: string; beakOpen?: string; ripple?: string };
  ripple?: boolean;
}

export function DuckSprite({ className, parts = {}, ripple = true }: DuckSpriteProps) {
  return (
    <svg className={className} viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden>
      {BODY.map(([x, y, w, fill]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={w} height={1} fill={fill} />
      ))}
      <g className={parts.eyes}>
        <rect className={parts.blink} x={7} y={4} width={1} height={1} fill={K} />
      </g>
      {parts.beakOpen && (
        <g className={parts.beakOpen}>
          <rect x={12} y={7} width={3} height={1} fill={C} />
          <rect x={12} y={8} width={3} height={1} fill={K} />
        </g>
      )}
      {ripple && (
        <g className={parts.ripple}>
          {RIPPLE.map(([x, y, w, fill]) => (
            <rect key={`r${x}`} x={x} y={y} width={w} height={1} fill={fill} />
          ))}
        </g>
      )}
    </svg>
  );
}
