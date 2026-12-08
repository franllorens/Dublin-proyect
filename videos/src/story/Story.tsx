import { Audio } from "@remotion/media";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import enVO from "../../public/vo/en.json";
import esVO from "../../public/vo/es.json";
import { C, sans, serif } from "../brand";
import { brandVars, Browser, Clip, Phone } from "../components/Frames";
import { Lockup } from "../components/Logo";
import { Chip, Enter, Headline } from "../components/Type";
import { DEMO_URL, T, type Lang } from "../i18n";
import { AOIFE, BARISTA, COLLEAGUE, OWNER, Person, Place, QUEUE, type Look, type Pose } from "./Person";
import { Office, Outdoor } from "./Sets";

type VO = Record<string, { file: string; seconds: number; text: string }>;
const VOS: Record<Lang, VO> = { en: enVO, es: esVO };

export const SCENES = [
  "s01-hook",
  "s02-aoife",
  "s03-order",
  "s04-join",
  "s05-hatch",
  "s06-scan",
  "s07-story",
  "s08-habit",
  "s09-owner",
  "s10-maths",
  "s11-close",
] as const;
type SceneId = (typeof SCENES)[number];

const FPS = 30;
const VO_AT = 15; // voice starts half a second into each scene
const FADE = 12;
const EXTRA: Partial<Record<SceneId, number>> = { "s01-hook": 15, "s10-maths": 30, "s11-close": 90 };

const voFrames = (lang: Lang, id: SceneId) => Math.round(VOS[lang][id].seconds * FPS);
export const sceneFrames = (lang: Lang, id: SceneId) => voFrames(lang, id) + 30 + (EXTRA[id] ?? 0);
export const storyDuration = (lang: Lang) => SCENES.reduce((a, id) => a + sceneFrames(lang, id), 0) - FADE * (SCENES.length - 1);

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const lerp = (f: number, i: [number, number], o: [number, number], e = ease) => interpolate(f, i, o, { ...clamp, easing: e });

/* ---------- shared bits ---------- */

/** Slow push-in on the whole set. */
const Cam: React.FC<{ children: React.ReactNode; to?: number; origin?: string; x?: number }> = ({ children, to = 1.05, origin = "50% 60%", x = 0 }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const s = interpolate(f, [0, durationInFrames], [1, to], clamp);
  return <AbsoluteFill style={{ scale: `${s}`, transformOrigin: origin, translate: `${x}px 0px` }}>{children}</AbsoluteFill>;
};

const Corner: React.FC<{ children: React.ReactNode; delay?: number }> = ({ children, delay = 4 }) => (
  <div style={{ position: "absolute", left: 80, top: 70, display: "flex", gap: 14, alignItems: "center" }}>
    <Enter delay={delay} from={[-30, 0]} style={{ display: "flex", gap: 14 }}>
      {children}
    </Enter>
  </div>
);

const Clock: React.FC<{ t: string; dark?: boolean }> = ({ t, dark }) => (
  <Chip bg={dark ? C.cream : C.forest} color={dark ? C.forest : C.cream} style={{ fontSize: 34, padding: "12px 26px" }}>
    {t}
  </Chip>
);

/** Subtitles: the scene's narration, one sentence (or half of a long one) at a time. */
const Captions: React.FC<{ text: string; frames: number }> = ({ text, frames }) => {
  const f = useCurrentFrame() - VO_AT;
  const chunks = React.useMemo(() => {
    const sentences = text.match(/[^.!?:]+[.!?:]+/g) ?? [text];
    const out: string[] = [];
    for (const raw of sentences) {
      const s = raw.trim();
      if (s.length > 78) {
        const mid = s.length / 2;
        let cut = -1;
        for (let i = 0; i < s.length; i++) if (s[i] === "," && (cut < 0 || Math.abs(i - mid) < Math.abs(cut - mid))) cut = i;
        if (cut > 0) {
          out.push(s.slice(0, cut + 1).trim(), s.slice(cut + 1).trim());
          continue;
        }
      }
      out.push(s);
    }
    return out;
  }, [text]);
  if (f < 0 || f > frames + 8) return null;
  const total = chunks.reduce((a, c) => a + c.length, 0);
  let acc = 0;
  let idx = chunks.length - 1;
  let start = 0;
  for (let i = 0; i < chunks.length; i++) {
    const a = (acc / total) * frames;
    acc += chunks[i].length;
    const b = (acc / total) * frames;
    if (f < b) {
      idx = i;
      start = a;
      break;
    }
  }
  const o = Math.min(lerp(f, [start, start + 5], [0, 1]), lerp(f, [frames, frames + 8], [1, 0]));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 44, display: "flex", justifyContent: "center", opacity: o }}>
      <span
        style={{
          maxWidth: 1500,
          padding: "12px 28px",
          borderRadius: 16,
          background: "rgba(11,34,29,0.82)",
          color: C.cream,
          fontFamily: sans,
          fontWeight: 500,
          fontSize: 38,
          lineHeight: 1.3,
          textAlign: "center",
        }}
      >
        {chunks[idx]}
      </span>
    </div>
  );
};

/** Someone idling: small sway and a blink now and then. */
const idle = (f: number, seed: number, extra: Pose = {}): Pose => ({
  headTilt: Math.sin(f / 22 + seed) * 3,
  blink: (f + seed * 37) % 110 < 4,
  ...extra,
});

const walk = (f: number, speed = 0.32): Pose => ({ walk: f * speed });

const Barista: React.FC<{ hold?: Pose["hold"]; armR?: number; f: number }> = ({ hold = "cup", armR = 70, f }) => (
  <g transform="translate(196 92) scale(0.36)">
    <Person look={BARISTA} pose={idle(f, 2, { armR, hold, smile: 0.8 })} />
  </g>
);

const QueueLine: React.FC<{ f: number; xs: number[]; y?: number; h?: number }> = ({ f, xs, y = 990, h = 330 }) => (
  <>
    {xs.map((x, i) => (
      <Place key={i} x={x} y={y + (i % 2) * 6} h={h - (i % 3) * 8}>
        <Person look={QUEUE[i % QUEUE.length]} pose={idle(f, i * 1.7, { hold: i % 2 ? "phone" : "none", armR: i % 2 ? 48 : 6, smile: 0.25 })} />
      </Place>
    ))}
  </>
);

const Who: React.FC<{ name: string; role?: string; delay?: number }> = ({ name, role, delay = 10 }) => (
  <Enter delay={delay} from={[-30, 0]} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
    <span style={{ fontFamily: serif, fontWeight: 600, fontSize: 64, color: C.forest, lineHeight: 1 }}>{name}</span>
    {role && <span style={{ fontFamily: sans, fontSize: 28, color: C.inkSoft }}>{role}</span>}
  </Enter>
);

/* ---------- scenes ---------- */

const S01: React.FC<{ lang: Lang }> = ({ lang }) => {
  const f = useCurrentFrame();
  const t = T[lang].story;
  const late = lerp(f, [70, 200], [-140, 300], Easing.linear);
  return (
    <AbsoluteFill>
      <Cam to={1.06} origin="60% 70%">
        <Outdoor trailer={{ x: 760, y: 330, w: 1080, cup: 0, inside: <Barista f={f} /> }}>
          <QueueLine f={f} xs={[1080, 960, 840, 720, 600, 480]} />
          <Place x={late} y={1000} h={330}>
            <Person look={QUEUE[2]} pose={f < 200 ? walk(f) : idle(f, 4)} />
          </Place>
        </Outdoor>
      </Cam>
      <Corner>
        <Clock t="12:30" dark />
        <Chip bg="rgba(243,236,221,0.16)" color={C.cream} style={{ fontSize: 30 }}>
          {t.place}
        </Chip>
      </Corner>
    </AbsoluteFill>
  );
};

const S02: React.FC<{ lang: Lang }> = ({ lang }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = T[lang].story;
  const minute = Math.floor(interpolate(f, [0, durationInFrames], [26, 27.4], clamp));
  return (
    <AbsoluteFill>
      <Cam to={1.07} origin="40% 40%">
        <Office minute={minute}>
          <Place x={700} y={1180} h={900}>
            <Person look={AOIFE} pose={idle(f, 0, { headTilt: lerp(f, [40, 70], [0, -8]), smile: lerp(f, [60, 90], [0.7, 0.2]) })} />
          </Place>
        </Office>
      </Cam>
      <div style={{ position: "absolute", left: 60, top: 50 }}>
        <Enter delay={8} from={[-30, 0]} style={{ background: C.paper, borderRadius: 22, padding: "22px 30px", boxShadow: "0 20px 40px -24px rgba(10,30,25,0.5)" }}>
          <Who name={t.aoife} role={t.aoifeRole} delay={12} />
        </Enter>
      </div>
      <div style={{ position: "absolute", left: 1090, top: 860 }}>
        <Chip bg={C.teal} delay={40} style={{ fontSize: 32 }}>
          {t.meeting}
        </Chip>
      </div>
    </AbsoluteFill>
  );
};

/** Office on the left, a phone recording on the right. */
const DeskAndPhone: React.FC<{ pose: Pose; children: React.ReactNode; minute?: number; label?: React.ReactNode }> = ({ pose, children, minute = 27, label }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ translate: "-420px 0px" }}>
      <Office minute={minute}>
        <Place x={700} y={1180} h={900}>
          <Person look={AOIFE} pose={pose} />
        </Place>
      </Office>
    </AbsoluteFill>
    <div style={{ position: "absolute", left: 1150, top: 0, bottom: 0, right: 0, background: C.pinkPale, boxShadow: "-30px 0 60px -30px rgba(10,30,25,0.35)" }} />
    <Enter delay={6} from={[0, 140]} style={{ position: "absolute", left: 1250, top: 60 }}>
      <Phone height={850}>{children}</Phone>
    </Enter>
    {label}
  </AbsoluteFill>
);

const S03: React.FC<{ lang: Lang }> = ({ lang }) => {
  const f = useCurrentFrame();
  const t = T[lang].story;
  return (
    <DeskAndPhone
      pose={idle(f, 0, { armR: 42, hold: "phone", headTilt: 6, smile: 0.75 })}
      label={
        <div style={{ position: "absolute", left: 80, top: 70, display: "flex", gap: 14 }}>
          <Clock t="12:27" />
          <Chip bg={C.pink} color={C.forest} delay={70} style={{ fontSize: 30 }}>
            {t.noApp}
          </Chip>
        </div>
      }
    >
      <Sequence from={12} layout="none">
        <Clip file="order" fromS={0.4} toS={7.8} />
      </Sequence>
    </DeskAndPhone>
  );
};

const S04: React.FC<{ lang: Lang }> = ({ lang }) => {
  const f = useCurrentFrame();
  const t = T[lang].story;
  return (
    <AbsoluteFill style={{ background: C.pink }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <circle cx={1300} cy={520} r={460} fill={C.pinkSoft} opacity={0.6} />
        <Place x={560} y={1230} h={1000}>
          <Person look={AOIFE} pose={idle(f, 0, { armR: 46, hold: "phone", headTilt: 5, smile: lerp(f, [60, 100], [0.6, 1]) })} />
        </Place>
      </svg>
      <Enter delay={4} from={[0, 140]} style={{ position: "absolute", left: 1060, top: 60 }}>
        <Phone height={850}>
          <Sequence from={10} layout="none">
            <Clip file="club" fromS={0.2} toS={3.7} rate={0.7} />
          </Sequence>
        </Phone>
      </Enter>
      <div style={{ position: "absolute", left: 1520, top: 220, display: "flex", flexDirection: "column", gap: 18, alignItems: "flex-start" }}>
        {t.walletChips.map((c, i) => (
          <Chip key={c} bg={i === 1 ? C.forest : C.cream} color={i === 1 ? C.cream : C.forest} delay={70 + i * 22} style={{ fontSize: i === 1 ? 44 : 30 }}>
            {c}
          </Chip>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const S05: React.FC<{ lang: Lang }> = ({ lang }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = T[lang].saas;
  const ready = Math.round((6.41 - 1.0) * FPS) + 14;
  const ax = lerp(f, [durationInFrames - 110, durationInFrames - 10], [2060, 1700], Easing.linear);
  return (
    <AbsoluteFill>
      <Cam to={1.04} origin="70% 70%">
        <Outdoor trailer={{ x: 760, y: 330, w: 1080, cup: lerp(f, [ready, ready + 14], [0, 1]), inside: <Barista f={f} hold="phone" armR={58} /> }}>
          <QueueLine f={f} xs={[1080, 960, 840]} />
          <Place x={ax} y={1004} h={340} flip>
            <Person look={AOIFE} pose={f < durationInFrames - 10 ? walk(f) : idle(f, 0)} />
          </Place>
        </Outdoor>
      </Cam>
      <Enter delay={6} from={[0, 140]} style={{ position: "absolute", left: 110, top: 70 }}>
        <Phone height={790} label={t.barista} labelColor={C.cream}>
          <Sequence from={14} layout="none">
            <Clip file="queue" fromS={1.0} toS={7.4} />
          </Sequence>
        </Phone>
      </Enter>
      <div style={{ position: "absolute", left: 560, top: 70 }}>
        <Clock t="12:30" dark />
      </div>
    </AbsoluteFill>
  );
};

const S06: React.FC<{ lang: Lang }> = ({ lang }) => {
  const f = useCurrentFrame();
  const t = T[lang].saas;
  const cut = 72;
  const ax = lerp(f, [0, cut], [160, 1180], Easing.inOut(Easing.quad));
  const scrim = lerp(f, [cut - 6, cut + 10], [0, 0.88]);
  return (
    <AbsoluteFill>
      <Outdoor trailer={{ x: 760, y: 330, w: 1080, cup: 1, inside: <Barista f={f} hold="phone" armR={58} /> }}>
        <QueueLine f={f} xs={[1080, 960, 840, 720, 600, 480]} />
        <Place x={ax} y={1030} h={345}>
          <Person look={AOIFE} pose={f < cut ? walk(f) : idle(f, 0, { armR: 40, hold: "phone" })} />
        </Place>
      </Outdoor>
      <AbsoluteFill style={{ background: C.forestDeep, opacity: scrim }} />
      <Sequence from={cut} layout="none">
        <Enter from={[0, 160]} style={{ position: "absolute", left: 520, top: 50 }}>
          <Phone height={800} label={t.barista} labelColor={C.cream}>
            <Clip file="scan-barista" fromS={0.3} toS={4.9} />
          </Phone>
        </Enter>
        <Enter delay={5} from={[0, 160]} style={{ position: "absolute", left: 1040, top: 50 }}>
          <Phone height={800} label={t.customer} labelColor={C.cream}>
            <Clip file="scan-customer" fromS={0.3} toS={4.8} />
          </Phone>
        </Enter>
      </Sequence>
    </AbsoluteFill>
  );
};

const Avatars: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const people: Look[] = [COLLEAGUE, ...QUEUE];
  return (
    <div style={{ position: "absolute", left: 120, top: 250, width: 980, height: 520 }}>
      {people.map((p, i) => {
        const d = start + i * 6;
        const k = interpolate(f, [d, d + 14], [0, 1], { ...clamp, easing: Easing.bezier(0.34, 1.56, 0.64, 1) });
        const x = [80, 300, 520, 740, 180, 420, 660][i % 7];
        const y = [40, 0, 60, 10, 250, 300, 230][i % 7];
        return (
          <svg key={i} width={130} height={130} viewBox="0 0 130 130" style={{ position: "absolute", left: x, top: y, scale: `${k}`, opacity: k > 0 ? 1 : 0 }}>
            <circle cx={65} cy={65} r={62} fill={C.paper} stroke={C.pink} strokeWidth={6} />
            <clipPath id={`av${i}`}>
              <circle cx={65} cy={65} r={58} />
            </clipPath>
            <g clipPath={`url(#av${i})`}>
              <g transform="translate(14 22) scale(0.5)">
                <Person look={p} pose={{ smile: 0.8 }} />
              </g>
            </g>
          </svg>
        );
      })}
    </div>
  );
};

const S07: React.FC<{ lang: Lang }> = ({ lang }) => {
  const f = useCurrentFrame();
  const t = T[lang].story;
  const n = voFrames(lang, "s07-story");
  const seenAt = VO_AT + Math.round(n * 0.76);
  const stamp = 20 + Math.round((6.2 - 0.3) * FPS);
  return (
    <DeskAndPhone
      minute={45}
      pose={idle(f, 0, { armR: f < 110 ? 78 : 42, hold: "phone", headTilt: 6, smile: 0.9 })}
      label={
        <>
          <div style={{ position: "absolute", left: 80, top: 70, display: "flex", gap: 14 }}>
            <Clock t="12:45" />
            <Chip bg={C.forest} color={C.cream} delay={30} style={{ fontSize: 30 }}>
              Instagram · #Ad
            </Chip>
            <Chip bg={C.pink} color={C.forest} delay={stamp} style={{ fontSize: 30 }}>
              {t.plusStamp}
            </Chip>
          </div>
          {f > seenAt - 4 && (
            <>
              <AbsoluteFill style={{ background: "rgba(243,236,221,0.7)", opacity: lerp(f, [seenAt - 4, seenAt + 8], [0, 1]) }} />
              <Avatars start={seenAt} />
              <div style={{ position: "absolute", left: 200, top: 820 }}>
                <Chip bg={C.forest} delay={seenAt + 20} style={{ fontSize: 36 }}>
                  {t.seen}
                </Chip>
              </div>
            </>
          )}
        </>
      }
    >
      <Sequence from={20} layout="none">
        <Clip file="stories-phone" fromS={0.3} toS={7.0} />
      </Sequence>
    </DeskAndPhone>
  );
};

const StampCard: React.FC<{ start: number; days: string[] }> = ({ start, days }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: "grid", gap: 14 }}>
      {[0, 1].map((w) => (
        <div key={w} style={{ display: "flex", gap: 14 }}>
          {days.map((d, i) => {
            const n = w * 5 + i;
            const on = n < 9;
            const at = start + n * 7;
            const k = interpolate(f, [at, at + 10], [0, 1], { ...clamp, easing: Easing.bezier(0.34, 1.56, 0.64, 1) });
            return (
              <div key={d} style={{ width: 112, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                <span style={{ fontFamily: sans, fontWeight: 600, fontSize: 24, color: C.inkSoft }}>{d}</span>
                <div style={{ width: 92, height: 92, borderRadius: 46, border: `4px dashed ${C.pinkDeep}`, display: "grid", placeItems: "center" }}>
                  {on && (
                    <div
                      style={{
                        width: 80,
                        height: 80,
                        borderRadius: 40,
                        background: n === 8 ? C.forest : C.pinkDeep,
                        scale: `${k}`,
                        display: "grid",
                        placeItems: "center",
                        color: C.cream,
                        fontFamily: serif,
                        fontWeight: 700,
                        fontSize: 34,
                      }}
                    >
                      {n + 1}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};

const S08: React.FC<{ lang: Lang }> = ({ lang }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = T[lang].story;
  const s = T[lang].saas;
  const n = voFrames(lang, "s08-habit");
  const cut = VO_AT + Math.round(n * 0.36);
  const walkStart = cut;
  const x = lerp(f, [walkStart, durationInFrames - 6], [-120, 1000], Easing.linear);
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={cut + 8} layout="none">
        <AbsoluteFill style={{ background: C.pinkPale, opacity: lerp(f, [cut, cut + 8], [1, 0]) }}>
          <div style={{ position: "absolute", left: 120, top: 150, display: "flex", flexDirection: "column", gap: 40 }}>
            <Headline text={s.weekLater} size={76} />
            <StampCard start={10} days={t.week as unknown as string[]} />
            <Chip bg={C.forest} delay={10 + 8 * 7 + 6} style={{ fontSize: 40, alignSelf: "flex-start" }}>
              {t.free}
            </Chip>
          </div>
          <Enter delay={2} from={[0, 120]} style={{ position: "absolute", left: 1220, top: 60 }}>
            <Phone height={850}>
              <Sequence from={30} layout="none">
                <Clip file="free" fromS={0.3} toS={2.0} />
              </Sequence>
            </Phone>
          </Enter>
        </AbsoluteFill>
      </Sequence>
      {f >= cut && (
        <AbsoluteFill style={{ opacity: lerp(f, [cut, cut + 8], [0, 1]) }}>
          <Outdoor trailer={{ x: 760, y: 330, w: 1080, cup: 1, inside: <Barista f={f} /> }}>
            <Place x={x} y={1010} h={340}>
              <Person look={AOIFE} pose={f < durationInFrames - 6 ? walk(f) : idle(f, 0)} />
            </Place>
            <Place x={x - 150} y={1000} h={350}>
              <Person look={COLLEAGUE} pose={f < durationInFrames - 6 ? walk(f + 7) : idle(f, 3)} />
            </Place>
            {/* the new place down the road: an A-board pointing the other way, in front of the walkers */}
            <g transform="translate(90 790) scale(1.2)">
              <path d="M20 0 L130 0 L150 200 L0 200 Z" fill="#2b2b2b" />
              <rect x={30} y={18} width={90} height={150} rx={4} fill="#3a3a3a" />
              <text x={75} y={62} textAnchor="middle" fontFamily={sans} fontWeight={700} fontSize={21} fill="#f0f0f0">
                {t.newPlace.split(" ").map((w, i) => (
                  <tspan key={w} x={75} dy={i ? 24 : 0}>
                    {w}
                  </tspan>
                ))}
              </text>
              <path d="M98 110 H52 M52 110 l14 -12 M52 110 l14 12" stroke="#f0f0f0" strokeWidth={5} fill="none" strokeLinecap="round" />
            </g>
          </Outdoor>
          <div style={{ position: "absolute", left: 80, top: 70, display: "flex", gap: 14 }}>
            <Clock t={s.friday} dark />
            <Chip bg={C.pink} color={C.forest} delay={cut + Math.round(n * 0.25)} style={{ fontSize: 34 }}>
              {t.colleague}
            </Chip>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

const S09: React.FC<{ lang: Lang }> = ({ lang }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = T[lang].story;
  const avail = (durationInFrames - 24) / FPS;
  const rate = (14.3 - 3.6) / avail;
  return (
    <AbsoluteFill>
      <Outdoor night trailer={{ x: 1000, y: 380, w: 900, angle: 112, glow: 0.6, cup: 0 }}>
        <Place x={300} y={1010} h={520}>
          <Person look={OWNER} pose={idle(f, 1, { armR: 52, hold: "phone", headTilt: 7, smile: 0.7 })} />
        </Place>
      </Outdoor>
      <div style={{ position: "absolute", left: 80, top: 70, display: "flex", gap: 14 }}>
        <Clock t="18:00" dark />
        <Chip bg={C.pink} color={C.forest} delay={12} style={{ fontSize: 30 }}>
          {t.owner}
        </Chip>
      </div>
      <Enter delay={6} from={[120, 0]} style={{ position: "absolute", left: 620, top: 150 }}>
        <Browser width={1200} url={`${DEMO_URL}/owner`}>
          <Sequence from={10} layout="none">
            <Clip file="owner" fromS={3.6} toS={14.3} rate={rate} w={1440} h={900} />
          </Sequence>
        </Browser>
      </Enter>
    </AbsoluteFill>
  );
};

const Count: React.FC<{ to: number; from: number; dur: number; prefix?: string }> = ({ to, from, dur, prefix = "" }) => {
  const f = useCurrentFrame();
  const v = Math.round(lerp(f, [from, from + dur], [0, to], Easing.out(Easing.cubic)));
  return (
    <>
      {prefix}
      {v}
    </>
  );
};

const S10: React.FC<{ lang: Lang }> = ({ lang }) => {
  const f = useCurrentFrame();
  const t = T[lang].story;
  const s = T[lang].saas;
  const n = voFrames(lang, "s10-maths");
  const at = (p: number) => VO_AT + Math.round(n * p);
  const blocks = [
    { big: "200", small: t.members, at: at(0.4) },
    { big: "+1", small: t.extraVisit, at: at(0.55) },
    { big: "€4", small: t.perCoffee, at: at(0.7) },
  ];
  const total = at(0.82);
  const pop = (d: number) => ({
    opacity: interpolate(f, [d, d + 8], [0, 1], clamp),
    translate: `0px ${lerp(f, [d, d + 16], [30, 0])}px`,
  });
  return (
    <AbsoluteFill style={{ background: C.forest }}>
      <div style={{ position: "absolute", top: 110, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 20 }}>
        {s.results.map((r, i) => (
          <span
            key={r}
            style={{
              ...pop(VO_AT + Math.round(n * (0.03 + i * 0.12))),
              padding: "14px 28px",
              borderRadius: 999,
              border: `2px solid ${C.pink}`,
              color: C.cream,
              fontFamily: sans,
              fontWeight: 600,
              fontSize: 32,
            }}
          >
            {r}
          </span>
        ))}
      </div>
      <div style={{ position: "absolute", top: 330, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "flex-start", gap: 36 }}>
        {blocks.map((b, i) => (
          <React.Fragment key={b.big}>
            {i > 0 && <span style={{ ...pop(b.at), fontFamily: serif, fontSize: 110, color: C.pink, lineHeight: 1.2 }}>×</span>}
            <div style={{ ...pop(b.at), display: "flex", flexDirection: "column", alignItems: "center", gap: 10, width: 300 }}>
              <span style={{ fontFamily: serif, fontWeight: 600, fontSize: 150, color: C.cream, lineHeight: 1 }}>{b.big}</span>
              <span style={{ fontFamily: sans, fontSize: 30, color: C.onDarkSoft, textAlign: "center" }}>{b.small}</span>
            </div>
          </React.Fragment>
        ))}
        <span style={{ ...pop(total), fontFamily: serif, fontSize: 110, color: C.pink, lineHeight: 1.2 }}>=</span>
        <div style={{ ...pop(total), display: "flex", flexDirection: "column", alignItems: "center", gap: 10, width: 400 }}>
          <span style={{ fontFamily: serif, fontWeight: 700, fontSize: 150, color: C.pink, lineHeight: 1 }}>
            <Count to={800} from={total} dur={24} prefix="€" />
          </span>
          <span style={{ fontFamily: sans, fontSize: 30, color: C.onDarkSoft }}>{t.perMonth}</span>
        </div>
      </div>
      <div style={{ position: "absolute", top: 720, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <Chip bg="rgba(243,236,221,0.14)" color={C.onDarkSoft} delay={total + 20} style={{ fontSize: 26, fontWeight: 500 }}>
          {t.example}
        </Chip>
      </div>
    </AbsoluteFill>
  );
};

const S11: React.FC<{ lang: Lang }> = ({ lang }) => {
  const t = T[lang].story;
  return (
    <AbsoluteFill style={{ background: C.cream, alignItems: "center", justifyContent: "center", gap: 30, paddingBottom: 90 }}>
      <Lockup width={420} color={C.forest} reveal />
      <Enter delay={34}>
        <p style={{ margin: 0, fontFamily: serif, fontWeight: 600, fontSize: 58, color: C.forest, textAlign: "center" }}>{t.closeLine}</p>
      </Enter>
      <Enter delay={46}>
        <Chip bg={C.forest} style={{ fontSize: 36 }}>
          {t.readyIn}
        </Chip>
      </Enter>
      <Enter delay={60}>
        <p style={{ margin: 0, fontFamily: sans, fontSize: 30, color: C.inkSoft, textAlign: "center" }}>{t.offerLine}</p>
      </Enter>
      <Enter delay={70}>
        <p style={{ margin: 0, fontFamily: sans, fontWeight: 600, fontSize: 34, color: C.forest }}>
          {t.tryIt}: <span style={{ color: C.teal }}>{DEMO_URL}</span>
        </p>
      </Enter>
      <Enter delay={80}>
        <p style={{ margin: 0, fontFamily: sans, fontSize: 24, color: C.inkSoft }}>{t.by}</p>
      </Enter>
    </AbsoluteFill>
  );
};

const BODIES: Record<SceneId, React.FC<{ lang: Lang }>> = {
  "s01-hook": S01,
  "s02-aoife": S02,
  "s03-order": S03,
  "s04-join": S04,
  "s05-hatch": S05,
  "s06-scan": S06,
  "s07-story": S07,
  "s08-habit": S08,
  "s09-owner": S09,
  "s10-maths": S10,
  "s11-close": S11,
};

const Music: React.FC = () => {
  const { durationInFrames, fps } = useVideoConfig();
  return (
    <Audio
      src={staticFile("music/story-loop.mp3")}
      loop
      volume={(f) =>
        interpolate(f, [0, fps * 1.5, durationInFrames - fps * 3, durationInFrames - 1], [0, 0.16, 0.16, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      }
    />
  );
};

export const Story: React.FC<{ lang: Lang }> = ({ lang }) => {
  const vo = VOS[lang];
  const items: React.ReactNode[] = [];
  SCENES.forEach((id, i) => {
    const Body = BODIES[id];
    if (i > 0) items.push(<TransitionSeries.Transition key={`t${id}`} presentation={fade()} timing={linearTiming({ durationInFrames: FADE })} />);
    items.push(
      <TransitionSeries.Sequence key={id} name={id} durationInFrames={sceneFrames(lang, id)}>
        <Body lang={lang} />
        <Sequence from={VO_AT} layout="none" name="voice">
          <Audio src={staticFile(vo[id].file)} />
        </Sequence>
        <Captions text={vo[id].text} frames={voFrames(lang, id)} />
      </TransitionSeries.Sequence>,
    );
  });
  return (
    <AbsoluteFill style={{ ...brandVars, background: C.forest }}>
      <TransitionSeries>{items}</TransitionSeries>
      <Music />
    </AbsoluteFill>
  );
};
