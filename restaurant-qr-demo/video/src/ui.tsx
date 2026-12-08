import type {CSSProperties} from 'react';
import {
	AbsoluteFill,
	Easing,
	Img,
	interpolate,
	Sequence,
	staticFile,
	useCurrentFrame,
	useVideoConfig,
} from 'remotion';
import {Video} from '@remotion/media';
import {loadFont} from '@remotion/fonts';

export const serif = 'Fraunces';
export const sans = 'Inter';
for (const [family, w] of [
	['Fraunces', '600'],
	['Fraunces', '700'],
	['Inter', '500'],
	['Inter', '600'],
	['Inter', '700'],
] as const) {
	loadFont({family, weight: w, url: staticFile(`fonts/${family}-${w}.woff2`)});
}

export const C = {
	red: '#c8361d',
	redDark: '#9e2a16',
	cream: '#f7f1e8',
	ink: '#1b1714',
	green: '#2f6b3a',
	gold: '#f3b33d',
};

// The phone screenshots are 1140 x 2343 (bezel included).
export const PHONE_W = 600;
export const PHONE_H = Math.round((PHONE_W * 2343) / 1140);

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const out = Easing.bezier(0.16, 1, 0.3, 1);

export const Background = ({dark}: {readonly dark?: boolean}) => (
	<AbsoluteFill
		style={{
			background: dark
				? `radial-gradient(120% 70% at 50% 100%, #3a1d14 0%, ${C.ink} 60%)`
				: `radial-gradient(110% 60% at 50% 105%, #f2d9c9 0%, ${C.cream} 55%)`,
		}}
	/>
);

/** Phone that rises in, then optionally swaps to a second screen with a crossfade. */
export const Phone = ({
	screens,
	swapAt,
	video,
	videoFrom = 0,
	videoTrim = 0,
	top = 640,
}: {
	readonly screens: string[];
	readonly swapAt?: number;
	readonly video?: string;
	readonly videoFrom?: number;
	readonly videoTrim?: number;
	readonly top?: number;
}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const swap = swapAt ?? 9999;
	const box: CSSProperties = {
		position: 'absolute',
		inset: 0,
		width: PHONE_W,
		height: PHONE_H,
	};
	return (
		<div
			style={{
				position: 'absolute',
				left: (1080 - PHONE_W) / 2,
				top,
				width: PHONE_W,
				height: PHONE_H,
				filter: 'drop-shadow(0 40px 60px rgba(40,20,10,.35))',
				translate: interpolate(frame, [0, 0.6 * fps], ['0px 260px', '0px 0px'], {
					...clamp,
					easing: out,
				}),
				rotate: interpolate(frame, [0, 0.6 * fps], ['4deg', '0deg'], {
					...clamp,
					easing: out,
				}),
			}}
		>
			<div style={{...box, borderRadius: 78, overflow: 'hidden'}}>
			{screens.map((s, i) => (
				<Img
					key={s}
					src={staticFile(`shots/${s}.png`)}
					style={{
						...box,
						opacity:
							i === 0
								? 1
								: interpolate(frame, [swap, swap + 6], [0, 1], clamp),
					}}
				/>
			))}
			{video ? (
				<div
					style={{
						...box,
						opacity: interpolate(frame, [videoFrom, videoFrom + 6], [0, 1], clamp),
					}}
				>
					<Sequence from={videoFrom} layout="none" name="3D clip">
						<Video
							src={staticFile(video)}
							muted
							trimBefore={videoTrim}
							style={{width: PHONE_W, height: PHONE_H}}
						/>
					</Sequence>
				</div>
			) : null}
			</div>
		</div>
	);
};

/** Finger-tap ripple at a relative point of the phone screenshot. */
export const Tap = ({
	x,
	y,
	at,
	top = 640,
}: {
	readonly x: number;
	readonly y: number;
	readonly at: number;
	readonly top?: number;
}) => {
	const frame = useCurrentFrame();
	const t = frame - at;
	if (t < -8 || t > 22) return null;
	const left = (1080 - PHONE_W) / 2 + x * PHONE_W;
	const tp = top + y * PHONE_H;
	return (
		<>
			<div
				style={{
					position: 'absolute',
					left: left - 46,
					top: tp - 46,
					width: 92,
					height: 92,
					borderRadius: 99,
					background: 'rgba(255,255,255,.55)',
					border: '4px solid rgba(255,255,255,.95)',
					boxShadow: '0 6px 24px rgba(0,0,0,.25)',
					scale: interpolate(t, [-8, 0, 6], [1.25, 0.85, 1], clamp),
					opacity: interpolate(t, [-8, -3, 12, 22], [0, 1, 1, 0], clamp),
				}}
			/>
			<div
				style={{
					position: 'absolute',
					left: left - 46,
					top: tp - 46,
					width: 92,
					height: 92,
					borderRadius: 99,
					border: '4px solid rgba(255,255,255,.9)',
					scale: interpolate(t, [0, 20], [1, 2.4], clamp),
					opacity: interpolate(t, [0, 20], [0.9, 0], clamp),
				}}
			/>
		</>
	);
};

/** Step number, headline and supporting line, words rising in one by one. */
export const Caption = ({
	step,
	title,
	sub,
	dark,
}: {
	readonly step?: string;
	readonly title: string;
	readonly sub?: string;
	readonly dark?: boolean;
}) => {
	const frame = useCurrentFrame();
	const words = title.split(' ');
	return (
		<div
			style={{
				position: 'absolute',
				left: 80,
				right: 80,
				top: 150,
				textAlign: 'center',
				color: dark ? '#fff' : C.ink,
			}}
		>
			{step ? (
				<div
					style={{
						display: 'inline-block',
						fontFamily: sans,
						fontWeight: 700,
						fontSize: 34,
						color: '#fff',
						background: C.red,
						borderRadius: 999,
						padding: '10px 26px',
						marginBottom: 26,
						opacity: interpolate(frame, [0, 6], [0, 1], clamp),
						scale: interpolate(frame, [0, 8], [0.6, 1], {
							...clamp,
							easing: Easing.bezier(0.34, 1.56, 0.64, 1),
						}),
					}}
				>
					{step}
				</div>
			) : null}
			<div
				style={{
					fontFamily: serif,
					fontWeight: 700,
					fontSize: 88,
					lineHeight: 1.04,
					letterSpacing: -1,
				}}
			>
				{words.map((w, i) => (
					<span
						key={i}
						style={{
							display: 'inline-block',
							marginRight: 20,
							opacity: interpolate(frame, [3 + i * 3, 9 + i * 3], [0, 1], clamp),
							translate: interpolate(
								frame,
								[3 + i * 3, 12 + i * 3],
								['0px 40px', '0px 0px'],
								{...clamp, easing: out},
							),
						}}
					>
						{w}
					</span>
				))}
			</div>
			{sub ? (
				<div
					style={{
						fontFamily: sans,
						fontWeight: 500,
						fontSize: 46,
						lineHeight: 1.25,
						marginTop: 22,
						color: dark ? 'rgba(255,255,255,.82)' : '#5d5148',
						opacity: interpolate(
							frame,
							[10 + words.length * 3, 20 + words.length * 3],
							[0, 1],
							clamp,
						),
					}}
				>
					{sub}
				</div>
			) : null}
		</div>
	);
};
