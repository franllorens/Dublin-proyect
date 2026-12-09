import type {ReactNode} from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Audio} from '@remotion/media';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import type {TransitionPresentation} from '@remotion/transitions';
import {slide} from '@remotion/transitions/slide';
import {wipe} from '@remotion/transitions/wipe';
import {fade} from '@remotion/transitions/fade';
import {COOK, HandPhone, LIA, LUCAS, MARIA, Person, TOMAS, Tablet, handOnScreen} from './people';
import type {Arm, Pose} from './people';
import {Cake, Candle, Defs, Entrance, Kitchen, LivingRoom, Pan, QrTent, SofaBack, SofaFront, Sparkles, Table, Trattoria} from './sets';
import {Bubble, Cam, Notice, PhonePop, Sfx, Sticker, talking} from './overlays';
import {Cta, Progress} from './SaasDemo';
import {C, sans} from './ui';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Scene lengths: hook, 7 story scenes, closing card. Each fits its voice-over line. */
export const P_SCENES = [150, 205, 150, 165, 135, 180, 195, 165, 205, 180];
/** Voice-over start inside each scene. */
const VO_AT = [2, 8, 0, 8, 8, 8, 8, 8, 8, 8];
/** Voice-over file per scene (the Wi-Fi and Wallet scene is told by the characters). */
const VO: ReadonlyArray<string | null> = ['vo0', 'vo1', null, 'vo2', 'vo3', 'vo4', 'vo5', 'vo6', 'vo7', 'vo8'];
const T = 10;
export const PERSONAJES_DURATION = P_SCENES.reduce((a, b) => a + b, 0) - T * (P_SCENES.length - 1);

/** Interpolates an arm pose between keyframes. */
const arm = (f: number, keys: ReadonlyArray<readonly [number, Arm]>): Arm => {
	const fr = keys.map((k) => k[0]);
	if (keys.length === 1) return keys[0][1];
	return [
		interpolate(f, fr, keys.map((k) => k[1][0]), clamp),
		interpolate(f, fr, keys.map((k) => k[1][1]), clamp),
	];
};
const num = (f: number, fr: number[], v: number[]) => interpolate(f, fr, v, clamp);

const Stage = ({children}: {readonly children: ReactNode}) => (
	<svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
		<Defs />
		{children}
	</svg>
);

const REST: Arm = [16, -62];
const SEAT_Y = 1180;
const S = 1.15;

/* ---------------- 0. Hook ---------------- */
const Hook = () => {
	const f = useCurrentFrame();
	const holo = num(f, [0, 10], [0.2, 1]);
	const amazed = (seed: number, look: number, lean: number): Pose => ({
		armL: REST,
		armR: REST,
		look,
		lookY: 1,
		lean,
		eyes: f > 100 ? 'happy' : 'wide',
		brow: f > 100 ? 4 : 14,
		mouth: f > 100 ? 'open' : 'o',
		bounce: f > 100 ? Math.abs(Math.sin(f / 3)) * 8 : 0,
		seed,
	});
	return (
		<AbsoluteFill>
			<Cam from={1.32} to={1.12} ox={540} oy={1180} dur={150}>
				<Stage>
					<Trattoria />
					<Person look={MARIA} pose={{...amazed(1, 1, 7), armR: [22, -128], handR: <HandPhone rot={-20} />}} x={300} y={SEAT_Y} s={S} />
					<Person look={TOMAS} pose={amazed(4, -1, -7)} x={780} y={SEAT_Y} s={S} />
					<Table />
					<g transform={`translate(0 ${(1 - holo) * 50})`}>
						<Cake x={540} y={1330} s={0.75 + 0.1 * holo + 0.02 * Math.sin(f / 6)} holo={1} />
					</g>
					<Sparkles x={540} y={1220} at={0} n={14} spread={260} />
					<Sparkles x={540} y={1200} at={45} n={10} spread={200} />
				</Stage>
			</Cam>
			<AbsoluteFill style={{background: '#fff', opacity: interpolate(f, [0, 5], [0.3, 0], clamp)}} />
			<Sticker lines={['Clientes que', 'vuelven solos']} at={-4} gap={4} />
			<Sfx src="sparkle" at={0} volume={0.27} />
		</AbsoluteFill>
	);
};

/* ---------------- 1. The QR ---------------- */
const L1 = '¿Me regalan una entrada? ¡Dale!';
const Scan = () => {
	const f = useCurrentFrame();
	const mx = 300;
	const armL = arm(f, [
		[16, REST],
		[30, [60, -130]],
		[60, [60, -130]],
		[74, [24, -150]],
	]);
	const hand = handOnScreen(-1, armL, mx, SEAT_Y, S);
	const scanning = f > 34 && f < 62;
	const mPose: Pose = {
		armL,
		armR: REST,
		look: f < 74 ? -0.8 : -0.3,
		lookY: f > 16 && f < 74 ? 1 : 0.4,
		eyes: f > 78 && f < 90 ? 'wide' : f >= 90 && !talking(f, 84, L1) ? 'happy' : 'open',
		mouth: talking(f, 84, L1) ? 'talk' : f > 78 ? 'open' : 'smile',
		tilt: -4,
		handL: <HandPhone rot={f < 74 ? -25 : 0} glow={scanning ? '#4fe3a1' : C.red} />,
		seed: 1,
	};
	const tPose: Pose = {armL: REST, armR: REST, look: -0.7, tilt: 3, seed: 4, eyes: f > 100 ? 'happy' : 'open'};
	return (
		<AbsoluteFill>
			<Cam to={1.06} oy={900}>
				<Stage>
					<Trattoria />
					<Person look={MARIA} pose={mPose} x={mx} y={SEAT_Y} s={S} />
					<Person look={TOMAS} pose={tPose} x={780} y={SEAT_Y} s={S} />
					<Table />
					<Candle x={560} y={1260} />
					<QrTent x={175} y={1300} glow={scanning ? 0.6 + 0.4 * Math.sin(f) : 0} />
					{scanning ? (
						<path d={`M ${hand.x - 22} ${hand.y + 20} L 135 1200 L 215 1200 L ${hand.x + 22} ${hand.y + 20} Z`} fill="#4fe3a1" opacity={0.25 + 0.15 * Math.sin(f * 0.8)} />
					) : null}
				</Stage>
			</Cam>
			<PhonePop screen="02_oferta" at={66} until={158} from={hand} to={{x: 770, y: 1470}} taps={[{x: 0.5, y: 0.81, at: 104}]} />
			<Bubble text={L1} at={84} dur={66} x={330} y={650} voice="maria" />
			<Sticker lines={['Escanea el QR', 'y le regalan una entrada']} />
			<Sfx src="scan" at={38} volume={0.36} />
			<Sfx src="msg" at={70} volume={0.3} />
		</AbsoluteFill>
	);
};

/* ---------------- 1b. Wi-Fi and the Wallet card ---------------- */
const LWa = '¿Y la clave del Wi‑Fi?';
const LWb = 'Copiada. ¡Y la tarjeta, al Wallet!';
const Wallet = () => {
	const f = useCurrentFrame();
	const armR: Arm = [22, -128];
	const hand = handOnScreen(1, armR, 300, SEAT_Y, S);
	const mPose: Pose = {
		armL: arm(f, [
			[30, REST],
			[38, [30, -150]],
			[46, [30, -150]],
			[54, REST],
			[80, REST],
			[88, [30, -150]],
			[96, [30, -150]],
			[104, REST],
		]),
		armR,
		look: f < 20 ? 0.8 : 0.4,
		lookY: f < 20 ? 0 : 1,
		eyes: f > 100 ? 'happy' : 'open',
		mouth: talking(f, 50, LWb) ? 'talk' : 'smile',
		tilt: 4,
		handR: <HandPhone rot={-20} />,
		seed: 1,
	};
	const tPose: Pose = {
		armL: REST,
		armR: f > 4 && f < 40 ? [40, -150] : REST,
		look: -0.8,
		eyes: f > 104 ? 'happy' : 'open',
		mouth: talking(f, 6, LWa) ? 'talk' : f > 104 ? 'open' : 'smile',
		tilt: -3,
		handR: f > 4 && f < 40 ? <HandPhone rot={10} glow="#3a3a3a" /> : undefined,
		seed: 4,
	};
	return (
		<AbsoluteFill>
			<Cam to={1.06} ox={500} oy={1000}>
				<Stage>
					<Trattoria />
					<Person look={MARIA} pose={mPose} x={300} y={SEAT_Y} s={S} />
					<Person look={TOMAS} pose={tPose} x={780} y={SEAT_Y} s={S} />
					<Table />
					<Candle x={560} y={1260} />
					<QrTent x={175} y={1300} />
				</Stage>
			</Cam>
			<PhonePop
				screen="02b_wifi"
				swap={{screen: '04d_added', at: 92}}
				at={30}
				until={142}
				from={hand}
				to={{x: 780, y: 1470}}
				taps={[{x: 0.75, y: 0.425, at: 42}, {x: 0.82, y: 0.53, at: 90}]}
			/>
			<Bubble text={LWa} at={6} dur={40} x={770} y={650} side="right" voice="tomas" vol={0.2} />
			<Bubble text={LWb} at={50} dur={70} x={320} y={650} voice="maria" vol={0.2} />
			<Sticker lines={['Wi‑Fi, carta y tarjeta', 'en el Wallet, sin app']} />
			<Sfx src="whoosh" at={0} volume={0.27} dur={15} />
			<Sfx src="pop" at={42} volume={0.4} dur={10} />
			<Sfx src="sparkle" at={92} volume={0.35} />
			<Sfx src="msg" at={96} volume={0.4} />
		</AbsoluteFill>
	);
};

/* ---------------- 2. The 3D menu ---------------- */
const L2a = '¡Pará! ¿Está en la mesa?';
const L2b = 'Es la carta, en 3D.';
const Ar = () => {
	const f = useCurrentFrame();
	const holo = num(f, [10, 26], [0, 1]);
	const armR: Arm = [22, -128];
	const mPose: Pose = {
		armL: REST,
		armR,
		look: 0.5,
		lookY: 1,
		eyes: f > 60 ? 'happy' : 'open',
		mouth: talking(f, 98, L2b) ? 'talk' : 'smile',
		tilt: 5,
		handR: <HandPhone rot={-20} />,
		seed: 1,
	};
	const lean = num(f, [36, 50], [0, -9]);
	const tPose: Pose = {
		armL: REST,
		armR: REST,
		lean,
		look: num(f, [30, 40], [-0.5, -1]),
		lookY: 1,
		eyes: f > 34 ? 'wide' : 'open',
		brow: f > 34 ? 14 : 0,
		mouth: talking(f, 44, L2a) ? 'talk' : f > 34 ? 'o' : 'smile',
		seed: 4,
	};
	const hand = handOnScreen(1, armR, 300, SEAT_Y, S);
	return (
		<AbsoluteFill>
			<Cam to={1.07} ox={420} oy={1100}>
				<Stage>
					<Trattoria />
					<Person look={MARIA} pose={mPose} x={300} y={SEAT_Y} s={S} />
					<Person look={TOMAS} pose={tPose} x={780} y={SEAT_Y} s={S} />
					<Table />
					<QrTent x={175} y={1300} />
					<g opacity={holo} transform={`translate(0 ${(1 - holo) * 60})`}>
						<Cake x={500} y={1330} s={0.62 + 0.18 * holo} holo={1} />
					</g>
					<Sparkles x={500} y={1240} at={12} n={12} />
				</Stage>
			</Cam>
			<PhonePop screen="05_menu" video="ar_cake.mp4" videoTrim={20} at={18} until={156} from={hand} to={{x: 800, y: 1480}} w={380} />
			<Bubble text={L2a} at={44} dur={50} x={770} y={650} side="right" voice="tomas" />
			<Bubble text={L2b} at={98} dur={58} x={320} y={650} voice="maria" />
			<Sticker lines={['La carta en 3D,', 'sobre tu mesa']} />
			<Sfx src="sparkle" at={10} volume={0.3} />
			<Sfx src="whoosh" at={0} volume={0.27} dur={15} />
		</AbsoluteFill>
	);
};

/* ---------------- 3. Kitchen ---------------- */
const L3 = '¡Mesa siete, marchando!';
const KitchenTablet = () => {
	const f = useCurrentFrame();
	const k = num(f, [10, 22], [0, 1]);
	const blink = f > 10 && Math.floor(f / 8) % 2 === 0;
	return (
		<div style={{position: 'absolute', left: 600, top: 560, width: 430, height: 330, background: '#1b1714', borderRadius: 30, padding: 16, boxShadow: '0 20px 40px rgba(0,0,0,.3)'}}>
			<div style={{width: '100%', height: '100%', background: C.cream, borderRadius: 18, padding: '18px 22px', fontFamily: sans, color: C.ink, overflow: 'hidden'}}>
				<div style={{display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 24, color: '#7d6f63'}}>
					<span>Cocina · pedidos</span>
					<span style={{color: '#fff', background: C.red, borderRadius: 99, padding: '0 12px', opacity: blink ? 1 : 0.35}}>NUEVO</span>
				</div>
				<div style={{marginTop: 14, background: '#fff', borderRadius: 16, padding: '14px 18px', border: `4px solid ${C.gold}`, translate: `${(1 - k) * 420}px 0px`}}>
					<div style={{fontFamily: 'Fraunces', fontWeight: 700, fontSize: 44, color: C.red}}>Mesa 7</div>
					<div style={{fontWeight: 600, fontSize: 24, lineHeight: 1.45}}>
						1× Torta frutilla y chocolate
						<br />
						1× Ojo de bife con papas
						<br />
						1× Malbec
					</div>
				</div>
			</div>
		</div>
	);
};
const Cocina = () => {
	const f = useCurrentFrame();
	const lift = num(f, [74, 84], [0, 1]);
	const armR: Arm = [interpolate(lift, [0, 1], [30, 70]), interpolate(lift, [0, 1], [-70, -110])];
	const flame = num(f, [80, 86, 112, 124], [0, 1, 1, 0]);
	const pose: Pose = {
		armL: [20, -40],
		armR,
		look: f > 16 && f < 74 ? 1 : 0,
		lookY: f > 16 && f < 74 ? -0.6 : 0,
		eyes: f > 84 ? 'happy' : f > 18 ? 'wide' : 'open',
		mouth: talking(f, 34, L3) ? 'talk' : f > 84 ? 'open' : 'smile',
		tilt: f > 16 && f < 74 ? 6 : 0,
		handR: <Pan flame={flame} />,
		seed: 7,
	};
	return (
		<AbsoluteFill>
			<Cam to={1.05} oy={900}>
				<Stage>
					<Kitchen />
					<Person look={COOK} pose={pose} x={330} y={1300} s={1.2} />
					<rect y={1230} width={1080} height={40} fill="url(#steel)" />
					<rect y={1268} width={1080} height={660} fill="#8e979f" />
					{[180, 540, 900].map((px) => (
						<rect key={px} x={px - 140} y={1340} width={280} height={420} rx={14} fill="#c5ccd2" stroke="#9aa3ab" strokeWidth={4} />
					))}
				</Stage>
				<KitchenTablet />
			</Cam>
			<Bubble text={L3} at={34} dur={60} x={380} y={560} voice="cook" />
			<Sticker lines={['El pedido entra', 'directo a cocina']} />
			<Sfx src="whoosh" at={0} volume={0.27} dur={15} />
			<Sfx src="ding" at={12} volume={0.36} />
			<Sfx src="flame" at={80} volume={0.42} />
		</AbsoluteFill>
	);
};

/* ---------------- 4. The real cake ---------------- */
const L4 = 'La IA tenía razón con el postre, ¿no?';
const MX = 250;
const TX = 590;
const LX = 875;
const STAND_Y = 1040;
const Postre = () => {
	const f = useCurrentFrame();
	const enter = num(f, [0, 30], [0, 1]);
	const lx = interpolate(enter, [0, 1], [1300, LX]);
	const lArm = arm(f, [
		[0, [62, 28]],
		[30, [62, 28]],
		[46, [30, -10]],
		[60, [10, 0]],
	]);
	const hand = handOnScreen(-1, lArm, lx, STAND_Y, 1);
	const place = num(f, [30, 46], [0, 1]);
	const cakeX = interpolate(place, [0, 1], [hand.x, 430]);
	const cakeY = interpolate(place, [0, 1], [hand.y + 8, 1320]);
	const laugh = f > 104;
	const reacting = f > 44;
	const lPose: Pose = {
		legs: true,
		walk: f < 30 ? f / 16 : undefined,
		armL: lArm,
		armR: [10, 0],
		look: -0.6,
		eyes: f > 100 ? 'happy' : 'open',
		mouth: talking(f, 58, L4) ? 'talk' : 'smile',
		tilt: -4,
		seed: 9,
	};
	const base = (seed: number, look: number): Pose => ({
		armL: REST,
		armR: REST,
		look: reacting ? look : 0.6,
		lookY: reacting && !laugh ? 1 : 0,
		eyes: laugh ? 'happy' : reacting && f < 70 ? 'wide' : 'open',
		mouth: laugh ? 'open' : reacting && f < 70 ? 'o' : 'smile',
		bounce: laugh ? Math.abs(Math.sin(f / 3)) * 10 : 0,
		seed,
	});
	return (
		<AbsoluteFill>
			<Cam to={1.05} oy={1000}>
				<Stage>
					<Trattoria />
					<Person look={MARIA} pose={{...base(1, 0.4), tilt: laugh ? -6 : 0}} x={MX} y={SEAT_Y} s={S} />
					<Person look={TOMAS} pose={{...base(4, -0.4), tilt: laugh ? 6 : 0}} x={TX} y={SEAT_Y} s={S} />
					<Person look={LUCAS} pose={lPose} x={lx} y={STAND_Y} s={1} />
					<Table />
					<QrTent x={110} y={1330} />
					<Cake x={cakeX} y={cakeY} s={interpolate(place, [0, 1], [0.5, 0.72])} />
					<Sparkles x={430} y={1250} at={46} n={8} spread={160} />
				</Stage>
			</Cam>
			<Bubble text={L4} at={58} dur={62} x={830} y={575} side="right" voice="lucas" />
			<Sticker lines={['La IA sugirió el postre', '(y vendió más)']} />
			<Sfx src="whoosh" at={0} volume={0.27} dur={15} />
			<Sfx src="pop" at={46} volume={0.36} dur={10} />
		</AbsoluteFill>
	);
};

/* ---------------- 5. Pay and tip ---------------- */
const L5 = '¡Gracias, chicos!';
const Pago = () => {
	const f = useCurrentFrame();
	const buzz = f > 48 && f < 64 ? Math.sin(f * 3) * 4 : 0;
	const mArm: Arm = [22, -128];
	const mHand = handOnScreen(1, mArm, MX, SEAT_Y, S);
	const lArmR: Arm = [18, -140];
	const mPose: Pose = {
		armL: arm(f, [
			[8, REST],
			[16, [30, -150]],
			[26, [30, -150]],
			[34, REST],
		]),
		armR: mArm,
		look: f < 40 ? 0.4 : 1,
		lookY: f < 40 ? 1 : 0,
		eyes: f > 90 ? 'happy' : 'open',
		mouth: 'smile',
		handR: <HandPhone rot={-20} />,
		seed: 1,
	};
	const tPose: Pose = {armL: REST, armR: REST, look: f < 50 ? -0.5 : 1, eyes: f > 90 ? 'happy' : 'open', seed: 4};
	const lPose: Pose = {
		legs: true,
		armL: [10, 0],
		armR: lArmR,
		look: f < 48 ? -0.6 : 0.3,
		lookY: f >= 48 && f < 74 ? 1 : 0,
		eyes: f > 62 ? 'happy' : 'open',
		mouth: talking(f, 78, L5) ? 'talk' : f > 62 ? 'open' : 'smile',
		tilt: f > 62 ? -6 : 0,
		handR: (
			<g transform={`translate(${buzz} 0)`}>
				<HandPhone rot={-10} glow={f > 50 ? C.green : '#333'} />
			</g>
		),
		seed: 9,
	};
	return (
		<AbsoluteFill>
			<Cam to={1.05} oy={1000}>
				<Stage>
					<Trattoria />
					<Person look={MARIA} pose={mPose} x={MX} y={SEAT_Y} s={S} />
					<Person look={TOMAS} pose={tPose} x={TX} y={SEAT_Y} s={S} />
					<Person look={LUCAS} pose={lPose} x={LX} y={STAND_Y} s={1} />
					<Table />
					<QrTent x={110} y={1330} />
					<Cake x={430} y={1320} s={0.72} />
				</Stage>
			</Cam>
			<PhonePop screen="14_paid" at={14} until={140} from={mHand} to={{x: 290, y: 1480}} w={380} />
			<Notice at={50} until={140} x={720} y={1080} w={560} icon="$" title="Propina recibida" body="+$13.20 · Mesa 7" />
			<Bubble text={L5} at={78} dur={60} x={830} y={575} side="right" voice="lucas" />
			<Sticker lines={['Pagan desde la mesa', 'y la propina llega sola']} />
			<Sfx src="whoosh" at={0} volume={0.27} dur={15} />
			<Sfx src="cash" at={24} volume={0.33} />
			<Sfx src="buzz" at={48} volume={0.36} />
		</AbsoluteFill>
	);
};

/* ---------------- 6. Three days later ---------------- */
const L6 = 'Entrada gratis… ¿volvemos el viernes?';
const Casa = () => {
	const f = useCurrentFrame();
	const armR: Arm = [22, -132];
	const hand = handOnScreen(1, armR, 360, 1300, 1.2);
	const buzz = f > 18 && f < 30 ? Math.sin(f * 3) * 4 : 0;
	const pose: Pose = {
		armL: [20, -50],
		armR,
		look: 0.5,
		lookY: 1,
		tilt: 6,
		eyes: f > 40 ? 'happy' : 'open',
		mouth: talking(f, 90, L6) ? 'talk' : f > 40 ? 'smile' : 'smile',
		handR: (
			<g transform={`translate(${buzz} 0)`}>
				<HandPhone rot={-20} glow={f > 18 ? C.green : '#2a3550'} />
			</g>
		),
		seed: 1,
	};
	return (
		<AbsoluteFill>
			<Cam to={1.05} oy={1100}>
				<Stage>
					<LivingRoom />
					<SofaBack />
					<Person look={MARIA} pose={pose} x={360} y={1300} s={1.2} />
					<SofaFront />
				</Stage>
			</Cam>
			<PhonePop screen="18_wa" at={30} until={158} from={hand} to={{x: 790, y: 1330}} taps={[{x: 0.5, y: 0.915, at: 140}]} />
			<Bubble text={L6} at={90} dur={66} x={380} y={740} voice="maria" />
			<Sticker lines={['3 días después…', 'le llega esto']} gap={26} />
			<Sfx src="whoosh" at={0} volume={0.27} dur={15} />
			<Sfx src="buzz" at={18} volume={0.36} />
			<Sfx src="msg" at={28} volume={0.36} />
		</AbsoluteFill>
	);
};

/* ---------------- 7. They come back ---------------- */
const L7 = '¡María! Bienvenidos de nuevo.';
const Vuelven = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const walk = num(f, [6, 50], [0, 1]);
	const walking = f > 6 && f < 50;
	const happy = f > 60;
	const guest = (seed: number): Pose => ({
		legs: true,
		walk: walking ? f / 15 + seed : undefined,
		armL: walking ? [Math.sin(f / 15 * Math.PI * 2 + seed) * 14 + 6, 0] : [8, 0],
		armR: walking ? [-Math.sin(f / 15 * Math.PI * 2 + seed) * 14 + 6, 0] : [8, 0],
		look: 0.8,
		eyes: happy ? 'happy' : 'open',
		mouth: happy ? 'open' : 'smile',
		seed,
	});
	const open = num(f, [56, 68], [0, 1]);
	const lia: Pose = {
		legs: true,
		armL: [22, -130],
		armR: [interpolate(open, [0, 1], [8, 115]), interpolate(open, [0, 1], [0, 25])],
		look: -0.8,
		eyes: f > 90 ? 'happy' : 'open',
		mouth: talking(f, 52, L7) ? 'talk' : 'smile',
		tilt: -5,
		handL: <Tablet rot={-8} />,
		seed: 5,
	};
	const kpi = num(f, [96, 110], [0, 1]);
	return (
		<AbsoluteFill>
			<Cam to={1.04} oy={1100}>
				<Stage>
					<Entrance />
					<Person look={TOMAS} pose={guest(0.5)} x={interpolate(walk, [0, 1], [150, 470])} y={1380} s={0.95} />
					<Person look={MARIA} pose={guest(0)} x={interpolate(walk, [0, 1], [210, 230])} y={1380} s={0.95} />
					<Person look={LIA} pose={lia} x={840} y={1380} s={0.95} />
				</Stage>
			</Cam>
			<Bubble text={L7} at={52} dur={70} x={830} y={900} side="right" voice="lia" />
			<div
				style={{
					position: 'absolute',
					left: 40,
					right: 40,
					top: 1600,
					opacity: kpi,
					translate: `0px ${(1 - kpi) * 120}px`,
				}}
			>
				<div style={{fontFamily: sans, fontWeight: 700, fontSize: 38, color: '#fff', marginBottom: 12, textShadow: '0 2px 10px rgba(0,0,0,.5)'}}>
					El panel de Lía, este mes
				</div>
				<Img src={staticFile('shots/side_kpis.png')} style={{width: 1000, borderRadius: 24, boxShadow: '0 20px 50px rgba(0,0,0,.4)'}} />
			</div>
			<Sticker lines={['Y vuelven.', 'Y ya los conocen.']} />
			<Sfx src="whoosh" at={0} volume={0.27} dur={15} />
			<Sfx src="bell" at={4} volume={0.36} dur={2 * fps} />
			<Sfx src="pop" at={96} volume={0.3} dur={10} />
		</AbsoluteFill>
	);
};

const tr = linearTiming({durationInFrames: T});

export const Personajes = () => {
	const {fps} = useVideoConfig();
	const scenes = [Hook, Scan, Wallet, Ar, Cocina, Postre, Pago, Casa, Vuelven];
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	const trans: TransitionPresentation<any>[] = [
		fade(),
		slide({direction: 'from-right'}),
		slide({direction: 'from-right'}),
		wipe({direction: 'from-left'}),
		wipe({direction: 'from-right'}),
		slide({direction: 'from-bottom'}),
		fade(),
		slide({direction: 'from-left'}),
		slide({direction: 'from-bottom'}),
	];
	return (
		<AbsoluteFill style={{background: C.ink}}>
			<TransitionSeries>
				{scenes.flatMap((Scene, i) => [
					<TransitionSeries.Sequence key={`s${i}`} durationInFrames={P_SCENES[i]}>
						<Scene />
						{VO[i] ? <Sfx src={VO[i] as string} at={VO_AT[i]} volume={1} dur={P_SCENES[i]} /> : null}
					</TransitionSeries.Sequence>,
					<TransitionSeries.Transition key={`t${i}`} presentation={trans[i]} timing={tr} />,
				])}
				<TransitionSeries.Sequence durationInFrames={P_SCENES[9]}>
					<Cta />
					<Sfx src="vo8" at={VO_AT[9]} volume={1} dur={P_SCENES[9]} />
					<Sfx src="whoosh" at={0} volume={0.27} dur={15} />
				</TransitionSeries.Sequence>
			</TransitionSeries>
			<Progress />
			<Audio
				src={staticFile('per/music.wav')}
				volume={(f) => interpolate(f, [0, fps, PERSONAJES_DURATION - fps, PERSONAJES_DURATION], [0, 0.11, 0.11, 0], clamp)}
			/>
		</AbsoluteFill>
	);
};
