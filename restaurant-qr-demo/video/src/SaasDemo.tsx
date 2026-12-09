import {
	AbsoluteFill,
	Easing,
	Img,
	interpolate,
	staticFile,
	useCurrentFrame,
	useVideoConfig,
} from 'remotion';
import {Audio} from '@remotion/media';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {slide} from '@remotion/transitions/slide';
import {fade} from '@remotion/transitions/fade';
import {Background, C, Caption, Phone, Tap, sans, serif} from './ui';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const out = Easing.bezier(0.16, 1, 0.3, 1);

/** Scene lengths in frames (30 fps). Transitions overlap 12 frames each. */
export const SCENES = [120, 105, 105, 105, 110, 135, 120, 105, 120, 160, 140];
export const T = 12;
export const SAAS_DURATION =
	SCENES.reduce((a, b) => a + b, 0) - T * (SCENES.length - 1);

const Hook = () => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill>
			<Background dark />
			<Phone screens={['05_menu']} video="ar_cake.mp4" videoTrim={20} top={620} />
			<div
				style={{
					position: 'absolute',
					left: 70,
					right: 70,
					top: 150,
					textAlign: 'center',
					color: '#fff',
					fontFamily: serif,
					fontWeight: 700,
					fontSize: 104,
					lineHeight: 1.02,
					letterSpacing: -2,
				}}
			>
				{['Tu', 'carta,', 'en', '3D'].map((w, i) => (
					<span
						key={w}
						style={{
							display: 'inline-block',
							marginRight: 24,
							opacity: interpolate(frame, [i * 4, i * 4 + 5], [0, 1], clamp),
							scale: interpolate(frame, [i * 4, i * 4 + 9], [1.6, 1], {
								...clamp,
								easing: out,
							}),
						}}
					>
						{w}
					</span>
				))}
				<div style={{color: C.gold}}>
					{['sobre', 'la', 'mesa'].map((w, i) => (
						<span
							key={w}
							style={{
								display: 'inline-block',
								marginRight: 24,
								opacity: interpolate(frame, [18 + i * 4, 23 + i * 4], [0, 1], clamp),
								scale: interpolate(frame, [18 + i * 4, 27 + i * 4], [1.6, 1], {
									...clamp,
									easing: out,
								}),
							}}
						>
							{w}
						</span>
					))}
				</div>
				<div
					style={{
						fontFamily: sans,
						fontWeight: 600,
						fontSize: 44,
						letterSpacing: 0,
						marginTop: 26,
						color: 'rgba(255,255,255,.85)',
						opacity: interpolate(frame, [40, 52], [0, 1], clamp),
					}}
				>
					y todo lo que hace este QR
				</div>
			</div>
		</AbsoluteFill>
	);
};

const Step = ({
	step,
	title,
	sub,
	screens,
	swapAt,
	taps = [],
	video,
	videoFrom,
}: {
	readonly step: string;
	readonly title: string;
	readonly sub: string;
	readonly screens: string[];
	readonly swapAt?: number;
	readonly taps?: {x: number; y: number; at: number}[];
	readonly video?: string;
	readonly videoFrom?: number;
}) => (
	<AbsoluteFill>
		<Background />
		<Caption step={step} title={title} sub={sub} />
		<Phone screens={screens} swapAt={swapAt} video={video} videoFrom={videoFrom} />
		{taps.map((t) => (
			<Tap key={t.at} x={t.x} y={t.y} at={t.at} />
		))}
	</AbsoluteFill>
);

const Card = ({
	src,
	w,
	h,
	top,
	delay,
}: {
	readonly src: string;
	readonly w: number;
	readonly h: number;
	readonly top: number;
	readonly delay: number;
}) => {
	const frame = useCurrentFrame();
	const width = 960;
	return (
		<Img
			src={staticFile(`shots/${src}.png`)}
			style={{
				position: 'absolute',
				left: 60,
				top,
				width,
				height: (width * h) / w,
				background: '#fff',
				borderRadius: 28,
				boxShadow: '0 30px 60px rgba(40,20,10,.22)',
				opacity: interpolate(frame, [delay, delay + 8], [0, 1], clamp),
				translate: interpolate(frame, [delay, delay + 16], ['0px 120px', '0px 0px'], {
					...clamp,
					easing: out,
				}),
			}}
		/>
	);
};

const Owner = () => (
	<AbsoluteFill>
		<Background />
		<Caption
			step="Panel del dueño"
			title="Y vos lo ves todo en vivo"
			sub="Clientes nuevos, ventas extra de la IA, cupones y reseñas."
		/>
		<Card src="side_kpis" w={2076} h={411} top={720} delay={14} />
		<Card src="side_live" w={2076} h={390} top={950} delay={30} />
		<Card src="side_rows" w={1962} h={927} top={1170} delay={46} />
	</AbsoluteFill>
);

export const Cta = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	return (
		<AbsoluteFill style={{background: C.red, color: '#fff', textAlign: 'center'}}>
			<div
				style={{
					position: 'absolute',
					left: 80,
					right: 80,
					top: 470,
					fontFamily: serif,
					fontWeight: 700,
					fontSize: 112,
					lineHeight: 1.02,
					letterSpacing: -2,
				}}
			>
				<div
					style={{
						opacity: interpolate(frame, [0, 8], [0, 1], clamp),
						translate: interpolate(frame, [0, 14], ['0px 50px', '0px 0px'], {
							...clamp,
							easing: out,
						}),
					}}
				>
					Un escaneo.
				</div>
				<div
					style={{
						color: C.gold,
						opacity: interpolate(frame, [12, 20], [0, 1], clamp),
						translate: interpolate(frame, [12, 26], ['0px 50px', '0px 0px'], {
							...clamp,
							easing: out,
						}),
					}}
				>
					Un cliente para siempre.
				</div>
			</div>
			<div
				style={{
					position: 'absolute',
					left: 80,
					right: 80,
					top: 1000,
					fontFamily: sans,
					fontSize: 46,
					fontWeight: 500,
					lineHeight: 1.3,
					opacity: interpolate(frame, [30, 42], [0, 1], clamp),
				}}
			>
				QR, carta con IA y 3D, pedidos, pagos, tarjeta en el Wallet, reseñas y WhatsApp en un solo sistema.
			</div>
			<div
				style={{
					position: 'absolute',
					left: 110,
					right: 110,
					top: 1290,
					background: '#fff',
					color: C.red,
					borderRadius: 999,
					padding: '34px 20px',
					fontFamily: sans,
					fontWeight: 700,
					fontSize: 50,
					opacity: interpolate(frame, [48, 56], [0, 1], clamp),
					scale: interpolate(frame, [48, 60, 1.2 * fps + 60], [0.8, 1.04, 1], {
						...clamp,
						easing: Easing.bezier(0.34, 1.56, 0.64, 1),
					}),
				}}
			>
				Comentá “DEMO” y te la mando
			</div>
			<div
				style={{
					position: 'absolute',
					left: 80,
					right: 80,
					top: 1470,
					fontFamily: sans,
					fontSize: 38,
					fontWeight: 600,
					color: 'rgba(255,255,255,.85)',
					opacity: interpolate(frame, [62, 74], [0, 1], clamp),
				}}
			>
				resto-qr-workflowers.pages.dev
			</div>
			<div
				style={{
					position: 'absolute',
					left: 0,
					right: 0,
					bottom: 130,
					fontFamily: sans,
					fontWeight: 700,
					fontSize: 40,
					letterSpacing: 1,
					opacity: interpolate(frame, [62, 74], [0, 0.9], clamp),
				}}
			>
				Workflowers
			</div>
		</AbsoluteFill>
	);
};

export const Progress = () => {
	const frame = useCurrentFrame();
	const {durationInFrames} = useVideoConfig();
	return (
		<div
			style={{
				position: 'absolute',
				left: 60,
				right: 60,
				top: 70,
				height: 10,
				borderRadius: 9,
				background: 'rgba(120,90,70,.25)',
				overflow: 'hidden',
			}}
		>
			<div
				style={{
					height: '100%',
					background: C.gold,
					width: `${interpolate(frame, [0, durationInFrames - 1], [0, 100], clamp)}%`,
				}}
			/>
		</div>
	);
};

const tr = linearTiming({durationInFrames: T});

export const SaasDemo = () => {
	const {fps} = useVideoConfig();
	return (
		<AbsoluteFill style={{background: C.cream}}>
			<TransitionSeries>
				<TransitionSeries.Sequence name="Hook" durationInFrames={SCENES[0]}>
					<Hook />
				</TransitionSeries.Sequence>
				<TransitionSeries.Transition presentation={slide({direction: 'from-bottom'})} timing={tr} />
				<TransitionSeries.Sequence name="1 QR" durationInFrames={SCENES[1]}>
					<Step
						step="1 · El QR"
						title="Escanea el QR"
						sub="y se abre su mesa: carta, Wi‑Fi y reseña, sin bajar ninguna app."
						screens={['01_mesa', '02a_home']}
						swapAt={52}
						taps={[{x: 0.5, y: 0.68, at: 46}]}
					/>
				</TransitionSeries.Sequence>
				<TransitionSeries.Transition presentation={slide({direction: 'from-right'})} timing={tr} />
				<TransitionSeries.Sequence name="2 Regalo" durationInFrames={SCENES[2]}>
					<Step
						step="2 · El regalo"
						title="Wi‑Fi al toque, y un regalo"
						sub="una entrada gratis para su próxima visita."
						screens={['02b_wifi', '02_oferta']}
						swapAt={50}
						taps={[{x: 0.75, y: 0.425, at: 18}, {x: 0.5, y: 0.81, at: 88}]}
					/>
				</TransitionSeries.Sequence>
				<TransitionSeries.Transition presentation={slide({direction: 'from-right'})} timing={tr} />
				<TransitionSeries.Sequence name="2 Cupón" durationInFrames={SCENES[3]}>
					<Step
						step="3 · Sus datos"
						title="Deja su WhatsApp"
						sub="y recibe un cupón único al instante."
						screens={['03_datos', '04b_cupon']}
						swapAt={50}
						taps={[{x: 0.5, y: 0.757, at: 44}]}
					/>
				</TransitionSeries.Sequence>
				<TransitionSeries.Transition presentation={slide({direction: 'from-right'})} timing={tr} />
				<TransitionSeries.Sequence name="4 Wallet" durationInFrames={SCENES[4]}>
					<Step
						step="4 · Su tarjeta"
						title="Su tarjeta, en el Wallet"
						sub="Sellos, puntos y el cupón. Aparece en su celular al pasar cerca del restó."
						screens={['04b_cupon', '04d_added']}
						swapAt={50}
						taps={[{x: 0.5, y: 0.473, at: 44}]}
					/>
				</TransitionSeries.Sequence>
				<TransitionSeries.Transition presentation={slide({direction: 'from-right'})} timing={tr} />
				<TransitionSeries.Sequence name="3 Carta 3D" durationInFrames={SCENES[5]}>
					<Step
						step="5 · La carta"
						title="Ve cada plato en 3D"
						sub="a tamaño real, sobre su propia mesa."
						screens={['05_menu']}
						taps={[{x: 0.35, y: 0.667, at: 34}]}
						video="ar_cake.mp4"
						videoFrom={40}
					/>
				</TransitionSeries.Sequence>
				<TransitionSeries.Transition presentation={slide({direction: 'from-right'})} timing={tr} />
				<TransitionSeries.Sequence name="4 Pedido" durationInFrames={SCENES[6]}>
					<Step
						step="6 · El pedido"
						title="Pide desde la mesa"
						sub="y la IA le sugiere el postre."
						screens={['06_chat', '09_pedido_sent']}
						swapAt={52}
						taps={[{x: 0.775, y: 0.67, at: 96}]}
					/>
				</TransitionSeries.Sequence>
				<TransitionSeries.Transition presentation={slide({direction: 'from-right'})} timing={tr} />
				<TransitionSeries.Sequence name="5 Pago" durationInFrames={SCENES[7]}>
					<Step
						step="7 · La cuenta"
						title="Paga y deja propina"
						sub="sin esperar al mozo con la cuenta."
						screens={['12b_tip15', '14_paid']}
						swapAt={52}
						taps={[{x: 0.5, y: 0.837, at: 46}]}
					/>
				</TransitionSeries.Sequence>
				<TransitionSeries.Transition presentation={slide({direction: 'from-right'})} timing={tr} />
				<TransitionSeries.Sequence name="6 Vuelve" durationInFrames={SCENES[8]}>
					<Step
						step="8 · Vuelve"
						title="Reseña en Google y WhatsApp"
						sub="que le recuerda su cupón y lo trae de vuelta."
						screens={['15_resena', '18_wa']}
						swapAt={56}
						taps={[{x: 0.5, y: 0.557, at: 50}]}
					/>
				</TransitionSeries.Sequence>
				<TransitionSeries.Transition presentation={fade()} timing={tr} />
				<TransitionSeries.Sequence name="Panel" durationInFrames={SCENES[9]}>
					<Owner />
				</TransitionSeries.Sequence>
				<TransitionSeries.Transition presentation={slide({direction: 'from-bottom'})} timing={tr} />
				<TransitionSeries.Sequence name="Cierre" durationInFrames={SCENES[10]}>
					<Cta />
				</TransitionSeries.Sequence>
			</TransitionSeries>
			<Progress />
			<Audio src={staticFile('music.wav')} volume={(f) => interpolate(f, [0, fps, SAAS_DURATION - fps, SAAS_DURATION], [0, 0.8, 0.8, 0], clamp)} />
		</AbsoluteFill>
	);
};
