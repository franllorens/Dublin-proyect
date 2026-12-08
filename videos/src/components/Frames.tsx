import { Video } from "@remotion/media";
import type React from "react";
import { Freeze, Sequence, staticFile, useVideoConfig } from "remotion";
import { board, C, sans } from "../brand";

/**
 * Phone frame around a 390x844 screen recording. `height` is the outer height;
 * clips are passed as children (one or more <Video>/<Sequence>), sized to the screen.
 */
export const Phone: React.FC<{ height: number; children: React.ReactNode; style?: React.CSSProperties; label?: string; labelColor?: string }> = ({
  height,
  children,
  style,
  label,
  labelColor = C.forest,
}) => {
  const bezel = height * 0.022;
  const screenH = height - bezel * 2;
  const screenW = (screenH * 390) / 844;
  const width = screenW + bezel * 2;
  return (
    <div style={{ position: "relative", width, height, ...style }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: width * 0.16,
          background: "linear-gradient(145deg, #2c2c2e, #0e0e0f 45%, #2a2a2c)",
          boxShadow: "0 0 0 2px #3c3c3e inset, 0 50px 80px -40px rgba(10,30,25,0.55), 0 18px 30px -16px rgba(10,30,25,0.45)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: bezel,
          top: bezel,
          width: screenW,
          height: screenH,
          borderRadius: width * 0.13,
          overflow: "hidden",
          background: "#000",
        }}
      >
        <div style={{ position: "absolute", left: 0, top: 0, width: 390, height: 844, transformOrigin: "0 0", scale: `${screenW / 390}` }}>
          {children}
        </div>
      </div>
      {label && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: -58,
            translate: "-50% 0",
            fontFamily: sans,
            fontWeight: 600,
            fontSize: 26,
            color: labelColor,
            whiteSpace: "nowrap",
          }}
        >
          {label}
        </div>
      )}
    </div>
  );
};

/** Browser window around a 1440x900 recording. */
export const Browser: React.FC<{ width: number; children: React.ReactNode; style?: React.CSSProperties; url?: string }> = ({
  width,
  children,
  style,
  url = "fallow · demo",
}) => {
  const bar = 46;
  const s = width / 1440;
  return (
    <div
      style={{
        position: "relative",
        width,
        height: 900 * s + bar,
        borderRadius: 18,
        overflow: "hidden",
        background: "#fff",
        boxShadow: "0 60px 90px -50px rgba(10,30,25,0.55), 0 20px 30px -18px rgba(10,30,25,0.35), 0 0 0 1px rgba(23,63,53,0.12)",
        ...style,
      }}
    >
      <div style={{ height: bar, display: "flex", alignItems: "center", gap: 10, padding: "0 18px", background: "#ece7dc" }}>
        {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
          <span key={c} style={{ width: 13, height: 13, borderRadius: 7, background: c }} />
        ))}
        <span
          style={{
            marginLeft: 18,
            flex: 1,
            maxWidth: 560,
            height: 28,
            borderRadius: 8,
            background: "#fbf8f1",
            display: "flex",
            alignItems: "center",
            padding: "0 14px",
            fontFamily: sans,
            fontSize: 16,
            color: C.inkSoft,
          }}
        >
          {url}
        </span>
      </div>
      <div style={{ position: "relative", width, height: 900 * s, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 1440, height: 900, transformOrigin: "0 0", scale: `${s}` }}>{children}</div>
      </div>
    </div>
  );
};

/** A screen recording from public/rec, sized to its native viewport. */
export const Rec: React.FC<{ file: string; trimBefore?: number; durationInFrames?: number; playbackRate?: number; w?: number; h?: number }> = ({
  file,
  trimBefore,
  durationInFrames,
  playbackRate,
  w = 390,
  h = 844,
}) => (
  <Video
    src={staticFile(`rec/${file}.mp4`)}
    muted
    trimBefore={trimBefore}
    durationInFrames={durationInFrames}
    playbackRate={playbackRate}
    style={{ width: w, height: h, objectFit: "cover" }}
  />
);

/**
 * A segment of a recording [fromS, toS] at `rate`, then held on its last frame for
 * the rest of the enclosing sequence.
 */
export const Clip: React.FC<{ file: string; fromS: number; toS: number; rate?: number; w?: number; h?: number }> = ({ file, fromS, toS, rate = 1, w, h }) => {
  const { fps } = useVideoConfig();
  const dur = Math.max(1, Math.round(((toS - fromS) / rate) * fps));
  return (
    <>
      <Sequence durationInFrames={dur} layout="none" name={`${file} ${fromS}-${toS}s`}>
        <Rec file={file} trimBefore={Math.round(fromS * fps)} playbackRate={rate} w={w} h={h} />
      </Sequence>
      <Sequence from={dur} layout="none" name={`${file} hold`}>
        <Freeze frame={dur - 1}>
          <Rec file={file} trimBefore={Math.round(fromS * fps)} playbackRate={rate} w={w} h={h} />
        </Freeze>
      </Sequence>
    </>
  );
};

/** CSS variables the ported site SVGs expect (var(--forest) etc.). */
export const brandVars = {
  "--forest": C.forest,
  "--pink": C.pink,
  "--cream": C.cream,
  "--orange": "#e8833a",
  "--letter": "#1b3a33",
  "--font-board": board,
} as React.CSSProperties;
