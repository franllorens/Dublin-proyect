import type React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { C, sans, serif } from "../brand";

const ease = Easing.bezier(0.16, 1, 0.3, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Big serif headline that rises in, word by word. */
export const Headline: React.FC<{ text: string; size?: number; color?: string; delay?: number; style?: React.CSSProperties }> = ({
  text,
  size = 92,
  color = C.forest,
  delay = 6,
  style,
}) => {
  const frame = useCurrentFrame();
  const words = text.split(" ");
  return (
    <h1 style={{ margin: 0, fontFamily: serif, fontWeight: 600, fontSize: size, lineHeight: 1.02, letterSpacing: "-0.015em", color, ...style }}>
      {words.map((w, i) => (
        <span
          key={i}
          style={{
            display: "inline-block",
            marginRight: "0.24em",
            opacity: interpolate(frame, [delay + i * 3, delay + i * 3 + 14], [0, 1], { ...clamp }),
            translate: `0px ${interpolate(frame, [delay + i * 3, delay + i * 3 + 18], [28, 0], { ...clamp, easing: ease })}px`,
          }}
        >
          {w}
        </span>
      ))}
    </h1>
  );
};

/** Supporting line that fades up after the headline. */
export const Sub: React.FC<{ text: string; size?: number; color?: string; delay?: number; style?: React.CSSProperties }> = ({
  text,
  size = 40,
  color = C.inkSoft,
  delay = 20,
  style,
}) => {
  const frame = useCurrentFrame();
  return (
    <p
      style={{
        margin: 0,
        fontFamily: sans,
        fontSize: size,
        lineHeight: 1.32,
        color,
        opacity: interpolate(frame, [delay, delay + 16], [0, 1], clamp),
        translate: `0px ${interpolate(frame, [delay, delay + 20], [18, 0], { ...clamp, easing: ease })}px`,
        ...style,
      }}
    >
      {text}
    </p>
  );
};

/** Small rounded label (e.g. "Customer", "Example"). */
export const Chip: React.FC<{ children: React.ReactNode; bg?: string; color?: string; delay?: number; style?: React.CSSProperties }> = ({
  children,
  bg = C.forest,
  color = C.cream,
  delay = 0,
  style,
}) => {
  const frame = useCurrentFrame();
  return (
    <span
      style={{
        display: "inline-block",
        padding: "10px 22px",
        borderRadius: 999,
        background: bg,
        color,
        fontFamily: sans,
        fontWeight: 700,
        fontSize: 28,
        opacity: interpolate(frame, [delay, delay + 10], [0, 1], clamp),
        scale: interpolate(frame, [delay, delay + 14], [0.85, 1], { ...clamp, easing: Easing.bezier(0.34, 1.56, 0.64, 1) }),
        ...style,
      }}
    >
      {children}
    </span>
  );
};

/** Gentle entrance for any block: slide + fade. */
export const Enter: React.FC<{ children: React.ReactNode; delay?: number; from?: [number, number]; style?: React.CSSProperties }> = ({
  children,
  delay = 0,
  from = [0, 60],
  style,
}) => {
  const frame = useCurrentFrame();
  const k = interpolate(frame, [delay, delay + 24], [0, 1], { ...clamp, easing: ease });
  return (
    <div style={{ opacity: interpolate(frame, [delay, delay + 12], [0, 1], clamp), translate: `${(1 - k) * from[0]}px ${(1 - k) * from[1]}px`, ...style }}>
      {children}
    </div>
  );
};
