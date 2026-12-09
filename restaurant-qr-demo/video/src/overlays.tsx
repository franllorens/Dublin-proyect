import type {ReactNode} from 'react';
import {Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Audio, Video} from '@remotion/media';
import {C, sans, serif} from './ui';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const back = Easing.bezier(0.34, 1.56, 0.64, 1);
const out = Easing.bezier(0.16, 1, 0.3, 1);

export const Sfx = ({src, at, volume = 1, dur = 90}: {readonly src: string; readonly at: number; readonly volume?: number; readonly dur?: number}) => (
	<Sequence from={at} durationInFrames={dur} layout="none">
		<Audio src={staticFile(`per/${src}.wav`)} volume={volume} />
	</Sequence>
);

/** Frames the bubble takes to type its text. */
export const typeFrames = (text: string) => Math.ceil(text.length / 1.25) + 4;

/** Whether a character is talking at this frame for a bubble starting at `at`. */
export const talking = (frame: number, at: number, text: string) =>
	frame >= at + 3 && frame < at + typeFrames(text) + 2;

/** Comic speech bubble whose tail tip sits at (x, y). Types its text and plays a voice. */
export const Bubble = ({
	text,
	at,
	dur = 60,
	x,
	y,
	side = 'left',
	voice,
	vol = 0.07,
}: {
	readonly text: string;
	readonly at: number;
	readonly dur?: number;
	readonly x: number;
	readonly y: number;
	readonly side?: 'left' | 'right';
	readonly voice: string;
	readonly vol?: number;
}) => {
	const frame = useCurrentFrame();
	const t = frame - at;
	const tf = typeFrames(text);
	if (t < 0 || t > dur + 8) return null;
	const shown = Math.floor(interpolate(t, [3, tf], [0, text.length], clamp));
	const sc = interpolate(t, [0, 9, dur, dur + 7], [0.3, 1, 1, 0.6], {...clamp, easing: back});
	const op = interpolate(t, [0, 3, dur, dur + 7], [0, 1, 1, 0], clamp);
	const box = side === 'left' ? {left: Math.max(40, x - 70)} : {right: Math.max(40, 1080 - x - 70)};
	return (
		<>
			<div
				style={{
					position: 'absolute',
					...box,
					bottom: 1920 - y + 34,
					maxWidth: 640,
					background: '#fff',
					border: `6px solid ${C.ink}`,
					borderRadius: 44,
					padding: '22px 34px 24px',
					fontFamily: sans,
					fontWeight: 700,
					fontSize: 50,
					lineHeight: 1.18,
					color: C.ink,
					boxShadow: '0 14px 0 rgba(27,23,20,.22)',
					opacity: op,
					scale: sc,
					transformOrigin: side === 'left' ? '15% 100%' : '85% 100%',
				}}
			>
				<span>{text.slice(0, shown)}</span>
				<span style={{color: 'transparent'}}>{text.slice(shown)}</span>
				<svg
					width={70}
					height={52}
					style={{
						position: 'absolute',
						bottom: -46,
						[side === 'left' ? 'left' : 'right']: 40,
						transform: side === 'left' ? undefined : 'scaleX(-1)',
					}}
				>
					<path d="M 4 0 L 30 46 L 56 0" fill="#fff" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
					<rect x={0} y={-6} width={62} height={10} fill="#fff" />
				</svg>
			</div>
			<Sfx src="pop" at={at} volume={0.3} dur={10} />
			<Sfx src={`voice_${voice}`} at={at + 3} volume={vol} dur={tf - 3} />
		</>
	);
};

/** TikTok-style text stickers stacked at the top of the frame. */
export const Sticker = ({lines, at = 4, gap = 7}: {readonly lines: readonly string[]; readonly at?: number; readonly gap?: number}) => {
	const frame = useCurrentFrame();
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 128, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
			{lines.map((l, i) => {
				const t = frame - at - i * gap;
				const hl = i === lines.length - 1 && lines.length > 1;
				return (
					<div
						key={l}
						style={{
							background: hl ? C.red : '#fff',
							color: hl ? '#fff' : C.ink,
							fontFamily: serif,
							fontWeight: 700,
							fontSize: 64,
							lineHeight: 1.05,
							letterSpacing: -1,
							padding: '14px 30px 18px',
							borderRadius: 22,
							boxShadow: '0 10px 30px rgba(0,0,0,.25)',
							rotate: `${i % 2 ? 1.5 : -1.5}deg`,
							opacity: interpolate(t, [0, 4], [0, 1], clamp),
							scale: interpolate(t, [0, 10], [0.4, 1], {...clamp, easing: back}),
						}}
					>
						{l}
					</div>
				);
			})}
		</div>
	);
};

type Tap = {readonly x: number; readonly y: number; readonly at: number};

/** A real app screen that pops out of a character's hand and grows. */
export const PhonePop = ({
	screen,
	video,
	videoTrim = 0,
	at,
	until,
	from,
	to,
	w = 400,
	taps = [],
	tilt = 0,
	swap,
}: {
	readonly screen: string;
	readonly video?: string;
	readonly videoTrim?: number;
	readonly at: number;
	readonly until: number;
	readonly from: {readonly x: number; readonly y: number};
	readonly to: {readonly x: number; readonly y: number};
	readonly w?: number;
	readonly taps?: readonly Tap[];
	readonly tilt?: number;
	readonly swap?: {readonly screen: string; readonly at: number};
}) => {
	const frame = useCurrentFrame();
	if (frame < at || frame > until + 12) return null;
	const kin = interpolate(frame, [at, at + 16], [0, 1], {...clamp, easing: back});
	const kout = interpolate(frame, [until, until + 10], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
	const k = kin * (1 - kout);
	const h = Math.round((w * 2343) / 1140);
	const cx = from.x + (to.x - from.x) * Math.min(1, kin) * (1 - kout) ;
	const cy = from.y + (to.y - from.y) * Math.min(1, kin) * (1 - kout);
	const sc = 0.12 + 0.88 * k;
	const r = (78 * w) / 600;
	return (
		<div
			style={{
				position: 'absolute',
				left: cx - w / 2,
				top: cy - h / 2,
				width: w,
				height: h,
				scale: sc,
				rotate: `${(1 - k) * -14 + tilt + Math.sin(frame / 22) * 0.8}deg`,
				filter: 'drop-shadow(0 30px 50px rgba(0,0,0,.45))',
				opacity: interpolate(frame, [at, at + 4], [0, 1], clamp),
			}}
		>
			<div style={{position: 'absolute', inset: 0, borderRadius: r, overflow: 'hidden'}}>
				<Img src={staticFile(`shots/${screen}.png`)} style={{width: w, height: h}} />
				{swap ? (
					<Img
						src={staticFile(`shots/${swap.screen}.png`)}
						style={{position: 'absolute', inset: 0, width: w, height: h, opacity: interpolate(frame, [swap.at, swap.at + 6], [0, 1], clamp)}}
					/>
				) : null}
				{video ? (
					<Sequence from={at} layout="none">
						<Video src={staticFile(video)} muted trimBefore={videoTrim} style={{position: 'absolute', inset: 0, width: w, height: h}} />
					</Sequence>
				) : null}
			</div>
			{taps.map((tp) => {
				const t = frame - tp.at;
				if (t < -8 || t > 22) return null;
				return (
					<div
						key={tp.at}
						style={{
							position: 'absolute',
							left: tp.x * w - 36,
							top: tp.y * h - 36,
							width: 72,
							height: 72,
							borderRadius: 99,
							background: 'rgba(255,255,255,.55)',
							border: '4px solid rgba(255,255,255,.95)',
							boxShadow: '0 6px 24px rgba(0,0,0,.3)',
							scale: interpolate(t, [-8, 0, 6, 20], [1.3, 0.8, 1, 1.6], clamp),
							opacity: interpolate(t, [-8, -3, 10, 22], [0, 1, 1, 0], clamp),
						}}
					/>
				);
			})}
		</div>
	);
};

/** iOS-like notification card. */
export const Notice = ({
	at,
	until,
	x,
	y,
	icon,
	title,
	body,
	w = 620,
}: {
	readonly at: number;
	readonly until: number;
	readonly x: number;
	readonly y: number;
	readonly icon: ReactNode;
	readonly title: string;
	readonly body: string;
	readonly w?: number;
}) => {
	const frame = useCurrentFrame();
	if (frame < at || frame > until + 10) return null;
	return (
		<div
			style={{
				position: 'absolute',
				left: x - w / 2,
				top: y,
				width: w,
				display: 'flex',
				gap: 20,
				alignItems: 'center',
				background: 'rgba(255,255,255,.96)',
				borderRadius: 34,
				padding: '22px 26px',
				boxShadow: '0 20px 50px rgba(0,0,0,.35)',
				fontFamily: sans,
				color: C.ink,
				opacity: interpolate(frame, [at, at + 5, until, until + 8], [0, 1, 1, 0], clamp),
				translate: interpolate(frame, [at, at + 14], ['0px -60px', '0px 0px'], {...clamp, easing: out}),
				scale: interpolate(frame, [at, at + 12], [0.85, 1], {...clamp, easing: back}),
			}}
		>
			<div style={{width: 76, height: 76, borderRadius: 20, background: C.green, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 40, fontWeight: 700, flexShrink: 0}}>
				{icon}
			</div>
			<div>
				<div style={{fontWeight: 700, fontSize: 34}}>{title}</div>
				<div style={{fontWeight: 500, fontSize: 32, color: '#5d5148'}}>{body}</div>
			</div>
		</div>
	);
};

/** Slow push-in so every shot breathes. */
export const Cam = ({children, from = 1, to = 1.05, ox = 540, oy = 960, dur = 160}: {readonly children: ReactNode; readonly from?: number; readonly to?: number; readonly ox?: number; readonly oy?: number; readonly dur?: number}) => {
	const frame = useCurrentFrame();
	return (
		<div style={{position: 'absolute', inset: 0, transformOrigin: `${ox}px ${oy}px`, scale: interpolate(frame, [0, dur], [from, to], clamp)}}>
			{children}
		</div>
	);
};
