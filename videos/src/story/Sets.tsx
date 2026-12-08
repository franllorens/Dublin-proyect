import type React from "react";
import { C, sans } from "../brand";
import { Trailer } from "./Trailer";

/** Office in Sandyford: window onto the business park, desk, laptop with a 13:00 meeting, wall clock. */
export const Office: React.FC<{ minute?: number; children?: React.ReactNode; front?: React.ReactNode }> = ({ minute = 24, children, front }) => {
  const minAngle = minute * 6;
  const hourAngle = (12 % 12) * 30 + minute * 0.5;
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="of-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#cfe0e3" />
          <stop offset="1" stopColor="#eef2ec" />
        </linearGradient>
        <linearGradient id="of-desk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c99a68" />
          <stop offset="1" stopColor="#9c6c41" />
        </linearGradient>
      </defs>
      <rect width={1920} height={1080} fill="#efe7d6" />
      <rect y={860} width={1920} height={220} fill="#d9ccb2" />
      {/* window onto Sandyford */}
      <g transform="translate(140 120)">
        <rect width={980} height={560} rx={10} fill="#8a7f6c" />
        <rect x={14} y={14} width={952} height={532} fill="url(#of-sky)" />
        {[
          [40, 250, 180, 296],
          [240, 180, 160, 366],
          [420, 290, 210, 256],
          [650, 210, 150, 336],
          [820, 270, 140, 276],
        ].map(([x, y, w, h], i) => (
          <g key={i}>
            <rect x={x} y={y} width={w} height={h} fill={i % 2 ? "#7f9a95" : "#93aaa5"} />
            {Array.from({ length: Math.floor(h / 34) }).map((_, r) =>
              Array.from({ length: Math.floor(w / 34) }).map((__, c) => (
                <rect key={`${r}-${c}`} x={x + 10 + c * 34} y={y + 12 + r * 34} width={22} height={20} fill="#cfe0e3" opacity={0.75} />
              )),
            )}
          </g>
        ))}
        <rect x={14} y={500} width={952} height={46} fill="#7d9a74" />
        <rect x={486} y={14} width={8} height={532} fill="#8a7f6c" />
        <rect x={14} y={270} width={952} height={8} fill="#8a7f6c" />
      </g>
      {/* wall clock */}
      <g transform="translate(1500 230)">
        <circle r={92} fill="#fbf8f1" stroke={C.forest} strokeWidth={10} />
        {Array.from({ length: 12 }).map((_, i) => (
          <rect key={i} x={-3} y={-78} width={6} height={i % 3 ? 10 : 18} fill={C.forest} transform={`rotate(${i * 30})`} />
        ))}
        <rect x={-5} y={-48} width={10} height={52} rx={5} fill={C.forest} transform={`rotate(${hourAngle})`} />
        <rect x={-4} y={-72} width={8} height={76} rx={4} fill={C.forest} transform={`rotate(${minAngle})`} />
        <circle r={9} fill={C.pink} />
      </g>
      {/* plant */}
      <g transform="translate(1660 640)">
        <path d="M0 0 h110 l-14 120 h-82 Z" fill={C.pink} />
        {[-50, -20, 10, 40].map((a, i) => (
          <ellipse key={i} cx={55 + a * 0.6} cy={-60} rx={22} ry={70} fill={i % 2 ? "#3f7148" : "#5a8c5a"} transform={`rotate(${a} 55 0)`} />
        ))}
      </g>
      {children}
      {/* desk in front of the person */}
      <rect x={0} y={760} width={1920} height={40} fill="url(#of-desk)" />
      <rect x={0} y={800} width={1920} height={280} fill="#b98a5c" />
      {/* laptop with today's calendar */}
      <g transform="translate(1040 520)">
        <path d="M0 0 h420 v250 h-420 Z" fill="#3a3f44" />
        <rect x={14} y={14} width={392} height={222} fill="#fbf8f1" />
        <text x={30} y={48} fontFamily={sans} fontSize={22} fontWeight={700} fill={C.forest}>
          Today
        </text>
        {["11:00", "12:00", "13:00", "14:00"].map((t, i) => (
          <g key={t}>
            <text x={30} y={88 + i * 40} fontFamily={sans} fontSize={16} fill={C.inkSoft}>
              {t}
            </text>
            <rect x={96} y={76 + i * 40} width={290} height={1.5} fill="#e2d8c4" />
          </g>
        ))}
        <rect x={100} y={162} width={280} height={34} rx={6} fill={C.teal} />
        <text x={114} y={185} fontFamily={sans} fontSize={17} fontWeight={600} fill="#fff">
          Meeting
        </text>
        <path d="M-40 250 h500 l-30 22 h-440 Z" fill="#555a5f" />
      </g>
      {/* mug */}
      <g transform="translate(860 690)">
        <rect width={64} height={72} rx={10} fill="#fbf8f1" />
        <path d="M64 18 q26 4 0 34" fill="none" stroke="#fbf8f1" strokeWidth={10} />
      </g>
      {front}
    </svg>
  );
};

/** Outside: business-park cladding, turf, the trailer. `night` dims it and hangs string lights. */
export const Outdoor: React.FC<{
  trailer?: { x: number; y: number; w: number; angle?: number; glow?: number; cup?: number; inside?: React.ReactNode };
  night?: boolean;
  children?: React.ReactNode;
}> = ({ trailer, night, children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
    <defs>
      <pattern id="od-rib" width={34} height={10} patternUnits="userSpaceOnUse">
        <rect width={34} height={10} fill={night ? "#173a33" : "#1f4c41"} />
        <rect width={3} height={10} fill="#fff" opacity={0.05} />
        <rect x={12} width={3} height={10} fill="#000" opacity={0.08} />
      </pattern>
      <pattern id="od-turf" width={8} height={8} patternUnits="userSpaceOnUse">
        <rect width={8} height={8} fill={night ? "#2c5236" : "#3f7148"} />
        <path d="M1 8 L2 4 M4.5 8 L5 3.5 M7 8 L6.5 5" stroke={night ? "#3d6b48" : "#5a8c5a"} strokeWidth={1} />
      </pattern>
    </defs>
    <rect width={1920} height={1080} fill={night ? C.forestNight : C.forest} />
    <rect y={150} width={1920} height={760} fill="url(#od-rib)" />
    <rect y={146} width={1920} height={6} fill="#fff" opacity={0.08} />
    <rect y={900} width={1920} height={180} fill="url(#od-turf)" />
    {night && (
      <g>
        <path d="M0 190 Q480 260 960 196 Q1440 260 1920 190" fill="none" stroke="#2a2d2b" strokeWidth={3} />
        {Array.from({ length: 23 }).map((_, i) => {
          const x = i * 87 + 30;
          const t = (x % 960) / 960;
          const y = 193 + Math.sin(t * Math.PI) * 32;
          return <circle key={i} cx={x} cy={y} r={9} fill={C.bulb} opacity={0.95} />;
        })}
      </g>
    )}
    {trailer && (
      <g transform={`translate(${trailer.x} ${trailer.y}) scale(${trailer.w / 480})`}>
        <Trailer angle={trailer.angle ?? 112} glow={trailer.glow ?? 1} cup={trailer.cup ?? 0} inside={trailer.inside} />
      </g>
    )}
    {children}
  </svg>
);
