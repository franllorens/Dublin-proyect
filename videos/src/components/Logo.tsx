import { Easing, interpolate, useCurrentFrame } from "remotion";
import { WORDMARK_D } from "../wordmark-path";
import { sans } from "../brand";

// Left antler in a 70x100 box, base bottom-right (same strokes as the site's logo).
export const ANTLER_STROKES: [string, number][] = [
  ["M68 97 C48 90 22 83 12 71 C4 61 2 40 6 17", 8.5],
  ["M17 76 C19 52 22 24 29 4", 6.2],
  ["M29 81 C31 63 34 48 41 33", 5.6],
  ["M46 88 C47 80 48 72 51 65", 5.2],
  ["M68 97 C60 95 52 92 44 88", 10],
];

/** Antler pair; `draw` 0→1 strokes them in (used for the logo reveal). */
export const AntlerPair: React.FC<{ x: number; y: number; scale?: number; draw?: number; color?: string }> = ({
  x,
  y,
  scale = 1,
  draw = 1,
  color = "currentColor",
}) => {
  const side = (mirror: boolean) => (
    <g
      transform={
        mirror
          ? `translate(${x + 9 * scale + 70 * scale} ${y}) scale(${-scale} ${scale})`
          : `translate(${x - 9 * scale - 70 * scale} ${y}) scale(${scale})`
      }
    >
      {ANTLER_STROKES.map(([d, w], i) => {
        // stagger the tines a little behind the beam
        const local = Math.min(1, Math.max(0, draw * 1.35 - i * 0.08));
        return <path key={i} d={d} strokeWidth={w} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - local} />;
      })}
    </g>
  );
  return (
    <g fill="none" stroke={color} strokeLinecap="round" strokeLinejoin="round">
      {side(false)}
      {side(true)}
    </g>
  );
};

/** Antlers + wordmark + tracked tagline. Width-driven; height follows the 546x322 viewBox. */
export const Lockup: React.FC<{ width: number; color: string; reveal?: boolean; delay?: number; tagline?: boolean }> = ({
  width,
  color,
  reveal = false,
  delay = 0,
  tagline = true,
}) => {
  const frame = useCurrentFrame() - delay;
  const draw = reveal ? interpolate(frame, [0, 34], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.45, 0, 0.2, 1) }) : 1;
  const word = reveal ? interpolate(frame, [22, 46], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) }) : 1;
  const tag = reveal ? interpolate(frame, [40, 62], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  const h = tagline ? 322 : 268;
  return (
    <svg width={width} height={(width * h) / 546} viewBox={`0 -264 546 ${h}`} style={{ color, overflow: "visible" }}>
      <AntlerPair x={273} y={-258} draw={draw} />
      <g style={{ opacity: word, translate: `0px ${(1 - word) * 14}px` }}>
        <path d={WORDMARK_D} fill={color} />
      </g>
      {tagline && (
        <text
          x="273"
          y="48"
          textAnchor="middle"
          fontSize="27"
          letterSpacing={11.5 + (1 - tag) * 8}
          fill={color}
          style={{ fontFamily: sans, fontWeight: 500, opacity: tag }}
        >
          SPECIALITY COFFEE
        </text>
      )}
    </svg>
  );
};

/** Pink cup seal. */
export const Seal: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 400 400">
    <circle cx="200" cy="200" r="200" fill="#dfb0bb" />
    <g transform="translate(62 222) scale(0.505)" fill="#173f35" color="#173f35">
      <AntlerPair x={273} y={-258} />
      <path d={WORDMARK_D} />
    </g>
  </svg>
);
