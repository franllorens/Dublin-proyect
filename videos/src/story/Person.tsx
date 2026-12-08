import type React from "react";
import { C } from "../brand";

/**
 * Flat, front-facing character. Local box 200 x 420, feet on y = 410.
 * Place it with <g transform="translate(x y) scale(s)"> (x,y = top-left of the box).
 */
export type Look = {
  skin: string;
  hair: string;
  hairStyle: "bun" | "short" | "curly" | "beanie" | "long" | "bob";
  top: string;
  bottom: string;
  shoes?: string;
  apron?: boolean;
  lanyard?: boolean;
  glasses?: boolean;
  scarf?: string;
  beanie?: string;
};

export type Pose = {
  /** walking phase in radians; undefined = standing still */
  walk?: number;
  /** arm angles in degrees, 0 = hanging down, positive = forward/outward */
  armL?: number;
  armR?: number;
  /** object in the right hand */
  hold?: "phone" | "cup" | "none";
  blink?: boolean;
  headTilt?: number;
  smile?: number; // 0..1
};

const Arm: React.FC<{ x: number; angle: number; color: string; skin: string; side: 1 | -1; hold?: Pose["hold"] }> = ({ x, angle, color, skin, side, hold }) => (
  <g transform={`translate(${x} 142) rotate(${angle * side})`}>
    <rect x={-11} y={-4} width={22} height={88} rx={11} fill={color} />
    <rect x={-9} y={78} width={18} height={26} rx={9} fill={skin} />
    <circle cx={0} cy={104} r={11} fill={skin} />
    {hold === "phone" && (
      <g transform="translate(-9 92)">
        <rect width={18} height={32} rx={4} fill="#1c1d1f" />
        <rect x={2} y={3} width={14} height={25} rx={2} fill="#9fd0e3" />
      </g>
    )}
    {hold === "cup" && (
      <g transform="translate(-13 82)">
        <path d="M0 4 h26 l-3 30 h-20 Z" fill="#fbf8f1" />
        <rect x={-2} y={0} width={30} height={6} rx={3} fill="#fdfcf8" />
        <circle cx={13} cy={19} r={6} fill={C.pink} />
      </g>
    )}
  </g>
);

export const Person: React.FC<{ look: Look; pose?: Pose }> = ({ look, pose = {} }) => {
  const walking = pose.walk !== undefined;
  const swing = walking ? Math.sin(pose.walk!) * 20 : 0;
  const bob = walking ? -Math.abs(Math.sin(pose.walk!)) * 5 : 0;
  const armSwing = walking ? Math.sin(pose.walk!) * 16 : 0;
  const shoes = look.shoes ?? "#2b2b2b";
  const armL = (pose.armL ?? 6) + armSwing;
  const armR = (pose.armR ?? 6) - armSwing;
  const smile = pose.smile ?? 0.6;

  return (
    <g>
      {/* soft shadow */}
      <ellipse cx={100} cy={410} rx={46} ry={7} fill="#000" opacity={0.14} />
      <g transform={`translate(0 ${bob})`}>
        {/* legs */}
        {[
          { x: 84, a: swing },
          { x: 116, a: -swing },
        ].map((l, i) => (
          <g key={i} transform={`translate(${l.x} 236) rotate(${l.a})`}>
            <rect x={-13} y={0} width={26} height={160} rx={12} fill={look.bottom} />
            <ellipse cx={i === 0 ? -4 : 4} cy={166} rx={19} ry={10} fill={shoes} />
          </g>
        ))}
        {/* back arm */}
        <Arm x={64} angle={armL} color={look.top} skin={look.skin} side={1} />
        {/* torso */}
        <path d="M62 132 Q100 120 138 132 L134 252 Q100 260 66 252 Z" fill={look.top} />
        {look.apron && (
          <g>
            <path d="M74 150 h52 l4 110 h-60 Z" fill={C.forest} />
            <path d="M74 150 L66 132 M126 150 L134 132" stroke={C.forest} strokeWidth={4} />
            <circle cx={100} cy={196} r={11} fill={C.pink} />
          </g>
        )}
        {look.lanyard && (
          <g>
            <path d="M84 130 L100 176 L116 130" fill="none" stroke={C.teal} strokeWidth={4} />
            <rect x={90} y={174} width={20} height={26} rx={3} fill="#fff" stroke={C.teal} strokeWidth={2} />
          </g>
        )}
        {look.scarf && <path d="M72 122 Q100 140 128 122 L126 136 Q100 152 74 136 Z" fill={look.scarf} />}
        {/* front arm */}
        <Arm x={136} angle={armR} color={look.top} skin={look.skin} side={-1} hold={pose.hold} />
        {/* neck + head */}
        <rect x={90} y={108} width={20} height={22} rx={8} fill={look.skin} />
        <g transform={`rotate(${pose.headTilt ?? 0} 100 84)`}>
          {look.hairStyle === "long" && <path d="M58 80 Q58 30 100 30 Q142 30 142 80 L146 150 Q100 160 54 150 Z" fill={look.hair} />}
          {look.hairStyle === "bob" && <path d="M60 84 Q58 34 100 34 Q142 34 140 84 L142 116 Q100 126 58 116 Z" fill={look.hair} />}
          <circle cx={63} cy={86} r={8} fill={look.skin} />
          <circle cx={137} cy={86} r={8} fill={look.skin} />
          <circle cx={100} cy={82} r={38} fill={look.skin} />
          {/* hair */}
          {look.hairStyle === "bun" && (
            <g fill={look.hair}>
              <circle cx={100} cy={34} r={17} />
              <path d="M62 82 Q60 42 100 42 Q140 42 138 82 Q130 60 100 58 Q72 58 62 82 Z" />
            </g>
          )}
          {look.hairStyle === "short" && <path d="M62 80 Q60 40 100 40 Q142 40 138 80 Q134 58 104 56 Q76 56 62 80 Z" fill={look.hair} />}
          {look.hairStyle === "curly" && (
            <g fill={look.hair}>
              {[66, 78, 92, 106, 120, 134].map((x, i) => (
                <circle key={x} cx={x} cy={i % 2 ? 50 : 56} r={14} />
              ))}
              <circle cx={62} cy={70} r={11} />
              <circle cx={138} cy={70} r={11} />
            </g>
          )}
          {(look.hairStyle === "long" || look.hairStyle === "bob") && <path d="M62 82 Q60 40 100 40 Q140 40 138 82 Q124 58 96 60 Q74 62 62 82 Z" fill={look.hair} />}
          {look.hairStyle === "beanie" && (
            <g>
              <path d="M62 78 Q60 34 100 34 Q140 34 138 78 Z" fill={look.beanie ?? C.pink} />
              <rect x={58} y={68} width={84} height={14} rx={7} fill={look.beanie ?? C.pink} opacity={0.85} />
            </g>
          )}
          {/* face */}
          {pose.blink ? (
            <g stroke="#2a2522" strokeWidth={3} strokeLinecap="round">
              <path d="M84 86 h8" />
              <path d="M108 86 h8" />
            </g>
          ) : (
            <g fill="#2a2522">
              <ellipse cx={88} cy={86} rx={3.6} ry={4.6} />
              <ellipse cx={112} cy={86} rx={3.6} ry={4.6} />
            </g>
          )}
          {look.glasses && (
            <g fill="none" stroke="#2a2522" strokeWidth={2.4}>
              <circle cx={88} cy={86} r={10} />
              <circle cx={112} cy={86} r={10} />
              <path d="M98 86 h4" />
            </g>
          )}
          <circle cx={80} cy={100} r={6} fill="#e88f8f" opacity={0.35} />
          <circle cx={120} cy={100} r={6} fill="#e88f8f" opacity={0.35} />
          <path d={`M90 104 Q100 ${104 + 8 * smile} 110 104`} fill="none" stroke="#7a3b35" strokeWidth={3} strokeLinecap="round" />
        </g>
      </g>
    </g>
  );
};

// The cast (all fictional)
export const AOIFE: Look = { skin: "#f2cdb5", hair: "#4a2c21", hairStyle: "bun", top: C.teal, bottom: "#2f3b45", lanyard: true, scarf: C.pink };
export const BARISTA: Look = { skin: "#c98f6b", hair: "#2a1d17", hairStyle: "beanie", beanie: C.pink, top: "#f3ecdd", bottom: "#3a3a3a", apron: true };
export const OWNER: Look = { skin: "#eac4a6", hair: "#8a5a3c", hairStyle: "short", top: "#c9a477", bottom: "#30302e", glasses: true };
export const COLLEAGUE: Look = { skin: "#8d5a3b", hair: "#1d1512", hairStyle: "curly", top: "#c76b4a", bottom: "#28323a", lanyard: true };
export const QUEUE: Look[] = [
  { skin: "#f0c8ab", hair: "#c9a15a", hairStyle: "long", top: "#6b7d8f", bottom: "#2b2f36" },
  { skin: "#a8724f", hair: "#221a15", hairStyle: "short", top: "#d9a441", bottom: "#36403a" },
  { skin: "#f5d2bd", hair: "#5b3a29", hairStyle: "bob", top: "#8e5e7a", bottom: "#2a2a2a" },
  { skin: "#e1b08f", hair: "#3b2b22", hairStyle: "short", top: "#4f6d5c", bottom: "#24292e", glasses: true },
  { skin: "#c58f6c", hair: "#2a1e18", hairStyle: "curly", top: "#3e5a7a", bottom: "#2f2f2f" },
];

/** Positions a character: x,y = where the feet touch the ground; h = character height in px. */
export const Place: React.FC<{ x: number; y: number; h: number; flip?: boolean; children: React.ReactNode }> = ({ x, y, h, flip, children }) => {
  const s = h / 420;
  return <g transform={`translate(${x - 100 * s * (flip ? -1 : 1)} ${y - 410 * s}) scale(${flip ? -s : s} ${s})`}>{children}</g>;
};
