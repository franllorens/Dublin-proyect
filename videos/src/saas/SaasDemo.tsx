import { Audio } from "@remotion/media";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import type React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, sans, serif } from "../brand";
import { brandVars, Browser, Clip, Phone } from "../components/Frames";
import { Lockup } from "../components/Logo";
import { Chip, Enter, Headline, Sub } from "../components/Type";
import { DEMO_URL, T, type Lang } from "../i18n";

/** Scene lengths in frames (30 fps). Transitions overlap 15 frames each. */
export const SAAS_SCENES = { intro: 135, web: 240, board: 195, order: 390, club: 300, scan: 195, story: 225, free: 135, owner: 300, results: 165, close: 195 };
const TR = 15;
export const SAAS_DURATION = Object.values(SAAS_SCENES).reduce((a, b) => a + b, 0) - TR * (Object.keys(SAAS_SCENES).length - 1);

const TextCol: React.FC<{ chip?: string; head: string; sub?: string; dark?: boolean; width?: number }> = ({ chip, head, sub, dark, width = 660 }) => (
  <div style={{ position: "absolute", left: 120, top: 0, bottom: 0, width, display: "flex", flexDirection: "column", justifyContent: "center", gap: 30 }}>
    {chip && (
      <div>
        <Chip bg={dark ? C.pink : C.forest} color={dark ? C.forest : C.cream}>
          {chip}
        </Chip>
      </div>
    )}
    <Headline text={head} color={dark ? C.cream : C.forest} size={84} />
    {sub && <Sub text={sub} color={dark ? C.onDarkSoft : C.inkSoft} size={36} />}
  </div>
);

const Intro: React.FC<{ lang: Lang }> = ({ lang }) => {
  const t = T[lang].saas;
  return (
    <AbsoluteFill style={{ background: C.forest, alignItems: "center", justifyContent: "center", gap: 46 }}>
      <Lockup width={560} color={C.cream} reveal />
      <Enter delay={52}>
        <p style={{ margin: 0, fontFamily: serif, fontWeight: 600, fontSize: 56, color: C.cream, textAlign: "center" }}>{t.introLine}</p>
      </Enter>
      <Enter delay={64}>
        <p style={{ margin: 0, fontFamily: sans, fontSize: 34, color: C.pink, textAlign: "center" }}>{t.introSub}</p>
      </Enter>
    </AbsoluteFill>
  );
};

const Website: React.FC<{ lang: Lang }> = ({ lang }) => {
  const t = T[lang].saas;
  return (
    <AbsoluteFill style={{ background: C.cream }}>
      <TextCol chip="12:20" head={t.webHead} sub={t.webSub} width={620} />
      <Enter delay={4} from={[80, 0]} style={{ position: "absolute", left: 800, top: 170 }}>
        <Browser width={1000} url={DEMO_URL}>
          <Clip file="site-desktop" fromS={0} toS={7.6} w={1440} h={900} />
        </Browser>
      </Enter>
      <Enter delay={16} from={[0, 120]} style={{ position: "absolute", left: 1540, top: 330 }}>
        <Phone height={640}>
          <Clip file="hero" fromS={0} toS={4.8} />
        </Phone>
      </Enter>
    </AbsoluteFill>
  );
};

const Board: React.FC<{ lang: Lang }> = ({ lang }) => {
  const t = T[lang].saas;
  return (
    <AbsoluteFill style={{ background: C.cream }}>
      <TextCol chip="12:22" head={t.boardHead} sub={t.boardSub} width={600} />
      <Enter delay={4} from={[80, 0]} style={{ position: "absolute", left: 780, top: 150 }}>
        <Browser width={1040} url={DEMO_URL}>
          <Clip file="board" fromS={0.3} toS={6.6} w={1440} h={900} />
        </Browser>
      </Enter>
    </AbsoluteFill>
  );
};

const Order: React.FC<{ lang: Lang }> = ({ lang }) => {
  const t = T[lang].saas;
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: C.creamDeep }}>
      <TextCol chip="12:25" head={t.orderHead} sub={t.orderSub} width={640} />
      <Enter delay={4} from={[0, 120]} style={{ position: "absolute", left: 900, top: 90 }}>
        <Phone height={820} label={t.customer}>
          <Sequence durationInFrames={Math.round(7.4 * fps)} layout="none">
            <Clip file="order" fromS={0.4} toS={7.8} />
          </Sequence>
          <Sequence from={Math.round(7.4 * fps)} layout="none">
            <Clip file="order" fromS={18.8} toS={25.4} />
          </Sequence>
        </Phone>
      </Enter>
      <Enter delay={12} from={[0, 120]} style={{ position: "absolute", left: 1400, top: 90 }}>
        <Phone height={820} label={t.barista}>
          <Sequence durationInFrames={Math.round(6.5 * fps)} layout="none">
            <Clip file="queue" fromS={0.2} toS={0.3} />
          </Sequence>
          <Sequence from={Math.round(6.5 * fps)} layout="none">
            <Clip file="queue" fromS={1.0} toS={8.4} />
          </Sequence>
        </Phone>
      </Enter>
    </AbsoluteFill>
  );
};

const Club: React.FC<{ lang: Lang }> = ({ lang }) => {
  const t = T[lang].saas;
  return (
    <AbsoluteFill style={{ background: C.pink }}>
      <TextCol chip="12:26" head={t.clubHead} sub={t.clubSub} width={720} />
      <Enter delay={4} from={[0, 120]} style={{ position: "absolute", left: 1150, top: 90 }}>
        <Phone height={900}>
          <Clip file="club" fromS={1.0} toS={11.2} />
        </Phone>
      </Enter>
    </AbsoluteFill>
  );
};

const Scan: React.FC<{ lang: Lang }> = ({ lang }) => {
  const t = T[lang].saas;
  return (
    <AbsoluteFill style={{ background: C.cream }}>
      <TextCol chip="12:31" head={t.scanHead} sub={t.scanSub} width={620} />
      <Enter delay={4} from={[0, 120]} style={{ position: "absolute", left: 880, top: 90 }}>
        <Phone height={820} label={t.barista}>
          <Clip file="scan-barista" fromS={0.5} toS={4.9} />
        </Phone>
      </Enter>
      <Enter delay={8} from={[0, 120]} style={{ position: "absolute", left: 1380, top: 90 }}>
        <Phone height={820} label={t.customer}>
          <Clip file="scan-customer" fromS={0.5} toS={4.8} />
        </Phone>
      </Enter>
    </AbsoluteFill>
  );
};

const Story: React.FC<{ lang: Lang }> = ({ lang }) => {
  const t = T[lang].saas;
  return (
    <AbsoluteFill style={{ background: C.teal }}>
      <TextCol chip="12:40" head={t.storyHead} sub={t.storySub} dark width={600} />
      <Enter delay={4} from={[80, 0]} style={{ position: "absolute", left: 760, top: 150 }}>
        <Browser width={1060} url={DEMO_URL}>
          <Clip file="stories-desktop" fromS={0.6} toS={7.6} w={1440} h={900} />
        </Browser>
      </Enter>
    </AbsoluteFill>
  );
};

const Free: React.FC<{ lang: Lang }> = ({ lang }) => {
  const t = T[lang].saas;
  return (
    <AbsoluteFill style={{ background: C.pink }}>
      <TextCol chip={t.friday} head={t.freeHead} sub={t.freeSub} width={720} />
      <Enter delay={2} from={[0, 120]} style={{ position: "absolute", left: 1150, top: 90 }}>
        <Phone height={900}>
          <Clip file="free" fromS={0.3} toS={2.0} />
        </Phone>
      </Enter>
    </AbsoluteFill>
  );
};

const Owner: React.FC<{ lang: Lang }> = ({ lang }) => {
  const t = T[lang].saas;
  return (
    <AbsoluteFill style={{ background: C.cream }}>
      <TextCol chip="18:00" head={t.ownerHead} sub={t.ownerSub} width={600} />
      <Enter delay={4} from={[80, 0]} style={{ position: "absolute", left: 760, top: 150 }}>
        <Browser width={1060} url={`${DEMO_URL}/owner`}>
          <Clip file="owner" fromS={0.5} toS={14.3} rate={1.4} w={1440} h={900} />
        </Browser>
      </Enter>
    </AbsoluteFill>
  );
};

const Results: React.FC<{ lang: Lang }> = ({ lang }) => {
  const t = T[lang].saas;
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.forest, padding: "0 160px", justifyContent: "center", gap: 46 }}>
      <Headline text={t.resultsHead} color={C.cream} size={88} />
      <div style={{ display: "grid", gap: 26 }}>
        {t.results.map((r, i) => (
          <div
            key={r}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 26,
              opacity: interpolate(frame, [18 + i * 10, 30 + i * 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
              translate: `${interpolate(frame, [18 + i * 10, 36 + i * 10], [-40, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) })}px 0px`,
            }}
          >
            <span style={{ width: 22, height: 22, borderRadius: 11, background: C.pink, flexShrink: 0 }} />
            <span style={{ fontFamily: serif, fontWeight: 600, fontSize: 58, color: C.cream }}>{r}</span>
          </div>
        ))}
      </div>
      <Sub text={t.trustLine} color={C.onDarkSoft} size={30} delay={58} style={{ maxWidth: 1500 }} />
    </AbsoluteFill>
  );
};

const Close: React.FC<{ lang: Lang }> = ({ lang }) => {
  const t = T[lang].saas;
  return (
    <AbsoluteFill style={{ background: C.cream, alignItems: "center", justifyContent: "center", gap: 34 }}>
      <Lockup width={360} color={C.forest} reveal />
      <Enter delay={30}>
        <p style={{ margin: 0, fontFamily: sans, fontWeight: 700, fontSize: 30, color: C.inkSoft, textAlign: "center" }}>{t.offerKicker}</p>
      </Enter>
      <Enter delay={38}>
        <div style={{ display: "flex", gap: 18 }}>
          {t.offer.map((o) => (
            <span key={o} style={{ padding: "16px 30px", borderRadius: 999, background: C.forest, color: C.cream, fontFamily: serif, fontWeight: 600, fontSize: 46 }}>
              {o}
            </span>
          ))}
        </div>
      </Enter>
      <Enter delay={46}>
        <p style={{ margin: 0, fontFamily: sans, fontSize: 26, color: C.inkSoft }}>{t.vat}</p>
      </Enter>
      <Enter delay={56}>
        <p style={{ margin: 0, fontFamily: sans, fontWeight: 600, fontSize: 36, color: C.forest, textAlign: "center" }}>
          {t.tryIt}: <span style={{ color: C.teal }}>{DEMO_URL}</span>
        </p>
      </Enter>
      <Enter delay={64}>
        <p style={{ margin: 0, fontFamily: sans, fontSize: 24, color: C.inkSoft }}>{t.by}</p>
      </Enter>
    </AbsoluteFill>
  );
};

const Music: React.FC = () => {
  const { durationInFrames, fps } = useVideoConfig();
  return (
    <Audio
      src={staticFile("music/saas.mp3")}
      volume={(f) =>
        interpolate(f, [0, fps, durationInFrames - 2.5 * fps, durationInFrames - 1], [0, 0.55, 0.55, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      }
    />
  );
};

const t = () => linearTiming({ durationInFrames: TR });

export const SaasDemo: React.FC<{ lang: Lang }> = ({ lang }) => (
  <AbsoluteFill style={{ ...brandVars, background: C.cream }}>
    <TransitionSeries>
      <TransitionSeries.Sequence name="Intro" durationInFrames={SAAS_SCENES.intro}>
        <Intro lang={lang} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={t()} />
      <TransitionSeries.Sequence name="Website 12:20" durationInFrames={SAAS_SCENES.web}>
        <Website lang={lang} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={t()} />
      <TransitionSeries.Sequence name="Board 12:22" durationInFrames={SAAS_SCENES.board}>
        <Board lang={lang} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={t()} />
      <TransitionSeries.Sequence name="Order ahead 12:25" durationInFrames={SAAS_SCENES.order}>
        <Order lang={lang} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={t()} />
      <TransitionSeries.Sequence name="Wallet 12:26" durationInFrames={SAAS_SCENES.club}>
        <Club lang={lang} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={t()} />
      <TransitionSeries.Sequence name="Scan 12:31" durationInFrames={SAAS_SCENES.scan}>
        <Scan lang={lang} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={t()} />
      <TransitionSeries.Sequence name="Story stamp 12:40" durationInFrames={SAAS_SCENES.story}>
        <Story lang={lang} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={t()} />
      <TransitionSeries.Sequence name="Free coffee" durationInFrames={SAAS_SCENES.free}>
        <Free lang={lang} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={t()} />
      <TransitionSeries.Sequence name="Owner 18:00" durationInFrames={SAAS_SCENES.owner}>
        <Owner lang={lang} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={t()} />
      <TransitionSeries.Sequence name="Results" durationInFrames={SAAS_SCENES.results}>
        <Results lang={lang} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={t()} />
      <TransitionSeries.Sequence name="Offer" durationInFrames={SAAS_SCENES.close}>
        <Close lang={lang} />
      </TransitionSeries.Sequence>
    </TransitionSeries>
    <Music />
  </AbsoluteFill>
);
