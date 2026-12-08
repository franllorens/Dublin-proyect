import type {ReactNode} from 'react';
import {useCurrentFrame} from 'remotion';

/**
 * Flat illustrated characters drawn in SVG. Local units: the waist is at (0, 0),
 * the head center at (0, -335). "L" and "R" are the viewer's left and right.
 */
export type Look = {
	skin: string;
	shirt: string;
	forearm?: string;
	hair: 'wavy' | 'short' | 'bun' | 'quiff' | 'chef';
	hairColor: string;
	beard?: boolean;
	glasses?: boolean;
	apron?: string;
	longApron?: string;
	pants?: string;
	shoes?: string;
	collar?: string;
	hem?: string;
};

export type Arm = readonly [number, number];

export type Pose = {
	armL?: Arm;
	armR?: Arm;
	mouth?: 'smile' | 'talk' | 'open' | 'o';
	eyes?: 'open' | 'happy' | 'wide';
	look?: number;
	lookY?: number;
	tilt?: number;
	brow?: number;
	walk?: number;
	legs?: boolean;
	lean?: number;
	bounce?: number;
	seed?: number;
	handL?: ReactNode;
	handR?: ReactNode;
};

export const MARIA: Look = {
	skin: '#e9b48f',
	shirt: '#d9a13b',
	hem: '#c48d2c',
	hair: 'wavy',
	hairColor: '#3b2418',
	pants: '#2d3a55',
	shoes: '#5a2e1e',
};
export const TOMAS: Look = {
	skin: '#c98d68',
	shirt: '#8fb3d9',
	collar: '#7aa0c8',
	hair: 'short',
	hairColor: '#2a1d16',
	beard: true,
	pants: '#3d3a36',
	shoes: '#222',
};
export const LUCAS: Look = {
	skin: '#f0c3a0',
	shirt: '#ffffff',
	forearm: '#f0c3a0',
	collar: '#e7e2da',
	hair: 'quiff',
	hairColor: '#6b3e22',
	longApron: '#1f1c1a',
	pants: '#1f1c1a',
	shoes: '#111',
};
export const LIA: Look = {
	skin: '#f2c9a8',
	shirt: '#f3e6cf',
	hair: 'bun',
	hairColor: '#bdb7ae',
	glasses: true,
	apron: '#7a1f2b',
	pants: '#3a2a24',
	shoes: '#3a2a24',
};
export const COOK: Look = {
	skin: '#a86b4b',
	shirt: '#fbfaf7',
	collar: '#e4dfd6',
	hair: 'chef',
	hairColor: '#1d1410',
	pants: '#2b2b2b',
	shoes: '#111',
};

const INK = '#2a1a14';
const rad = (d: number) => (d * Math.PI) / 180;

/** Shoulder, elbow and hand of an arm, in local units. */
export const armPoints = (side: 1 | -1, [a1, a2]: Arm) => {
	const S = {x: side * 92, y: -205};
	const E = {x: S.x + Math.sin(rad(a1)) * side * 108, y: S.y + Math.cos(rad(a1)) * 108};
	const t2 = a1 + a2;
	const H = {x: E.x + Math.sin(rad(t2)) * side * 100, y: E.y + Math.cos(rad(t2)) * 100};
	return {S, E, H};
};

/** Where a hand ends up on screen, for props that leave the hand. */
export const handOnScreen = (
	side: 1 | -1,
	arm: Arm,
	x: number,
	y: number,
	s: number,
	lean = 0,
) => {
	const {H} = armPoints(side, arm);
	const c = Math.cos(rad(lean));
	const sn = Math.sin(rad(lean));
	return {x: x + (H.x * c - H.y * sn) * s, y: y + (H.x * sn + H.y * c) * s};
};

const Hair = ({look, part}: {readonly look: Look; readonly part: 'back' | 'front'}) => {
	const c = look.hairColor;
	if (look.hair === 'wavy') {
		return part === 'back' ? (
			<path
				d="M -90,-350 C -108,-455 108,-455 90,-350 C 96,-312 116,-282 102,-246 C 92,-220 70,-214 56,-232 L -56,-232 C -70,-214 -92,-220 -102,-246 C -116,-282 -96,-312 -90,-350 Z"
				fill={c}
			/>
		) : (
			<path
				d="M -78,-330 C -92,-405 -40,-432 6,-428 C 62,-424 94,-392 80,-328 C 70,-366 46,-384 18,-386 C -6,-356 -44,-342 -78,-330 Z"
				fill={c}
			/>
		);
	}
	if (part === 'back') {
		if (look.hair === 'bun') return <circle cx={0} cy={-430} r={36} fill={c} />;
		return null;
	}
	if (look.hair === 'short' || look.hair === 'chef') {
		return (
			<path
				d="M -78,-345 C -86,-425 -30,-442 0,-440 C 50,-442 88,-420 78,-345 C 70,-385 40,-398 0,-396 C -40,-398 -70,-385 -78,-345 Z"
				fill={c}
			/>
		);
	}
	if (look.hair === 'quiff') {
		return (
			<path
				d="M -78,-352 C -84,-418 -40,-450 14,-456 C 58,-460 92,-432 80,-352 C 68,-390 34,-398 -6,-396 C -40,-396 -68,-386 -78,-352 Z"
				fill={c}
			/>
		);
	}
	// bun: center parting
	return (
		<path
			d="M -80,-340 C -90,-420 -30,-440 0,-438 C 30,-440 90,-420 80,-340 C 70,-380 30,-392 2,-396 C -30,-392 -70,-380 -80,-340 Z"
			fill={c}
		/>
	);
};

const ChefHat = () => (
	<g fill="#fff" stroke="#e1dbd1" strokeWidth={4}>
		<circle cx={-42} cy={-470} r={40} />
		<circle cx={42} cy={-470} r={40} />
		<circle cx={0} cy={-492} r={50} />
		<rect x={-66} y={-450} width={132} height={56} rx={10} />
	</g>
);

const ArmShape = ({
	side,
	arm,
	look,
	hand,
}: {
	readonly side: 1 | -1;
	readonly arm: Arm;
	readonly look: Look;
	readonly hand?: ReactNode;
}) => {
	const {S, E, H} = armPoints(side, arm);
	return (
		<g>
			<path
				d={`M ${S.x} ${S.y} L ${E.x} ${E.y}`}
				stroke={look.shirt}
				strokeWidth={46}
				strokeLinecap="round"
			/>
			<path
				d={`M ${E.x} ${E.y} L ${H.x} ${H.y}`}
				stroke={look.forearm ?? look.shirt}
				strokeWidth={42}
				strokeLinecap="round"
			/>
			{look.forearm ? null : (
				<circle cx={E.x} cy={E.y} r={23} fill={look.shirt} />
			)}
			<circle cx={H.x} cy={H.y} r={22} fill={look.skin} />
			{hand ? <g transform={`translate(${H.x} ${H.y})`}>{hand}</g> : null}
		</g>
	);
};

const Face = ({look, pose, frame}: {readonly look: Look; readonly pose: Pose; readonly frame: number}) => {
	const seed = pose.seed ?? 0;
	const dx = (pose.look ?? 0) * 14;
	const dy = (pose.lookY ?? 0) * 10;
	const cyc = (frame + seed * 41) % 101;
	const blink = cyc < 3 && pose.eyes !== 'happy';
	const wide = pose.eyes === 'wide';
	const ey = -332 + dy;
	const brow = pose.brow ?? (wide ? 10 : 0);
	const eyes =
		pose.eyes === 'happy' ? (
			[-1, 1].map((s) => (
				<path
					key={s}
					d={`M ${s * 28 + dx - 11} ${ey + 3} Q ${s * 28 + dx} ${ey - 10} ${s * 28 + dx + 11} ${ey + 3}`}
					stroke={INK}
					strokeWidth={6}
					fill="none"
					strokeLinecap="round"
				/>
			))
		) : (
			[-1, 1].map((s) => (
				<g key={s}>
					<ellipse
						cx={s * 28 + dx}
						cy={ey}
						rx={wide ? 9 : 7.5}
						ry={blink ? 1.5 : wide ? 12 : 10}
						fill={INK}
					/>
					{blink ? null : (
						<circle cx={s * 28 + dx + 2.5} cy={ey - 3.5} r={2.6} fill="#fff" />
					)}
				</g>
			))
		);
	const my = -292 + dy;
	let mouth: ReactNode;
	if (pose.mouth === 'talk') {
		const h = 5 + 13 * Math.abs(Math.sin(frame * 0.62 + seed)) * (0.6 + 0.4 * Math.abs(Math.sin(frame * 0.23)));
		mouth = (
			<g>
				<ellipse cx={dx} cy={my + 2} rx={17} ry={h / 2 + 2} fill="#6e1f1a" />
				<ellipse cx={dx} cy={my + h / 2 - 1} rx={9} ry={Math.min(4, h / 4)} fill="#e0716b" />
			</g>
		);
	} else if (pose.mouth === 'open') {
		mouth = (
			<g>
				<path d={`M ${dx - 24} ${my - 6} Q ${dx} ${my + 30} ${dx + 24} ${my - 6} Z`} fill="#6e1f1a" />
				<path d={`M ${dx - 20} ${my - 4} L ${dx + 20} ${my - 4} L ${dx + 16} ${my + 3} L ${dx - 16} ${my + 3} Z`} fill="#fff" />
			</g>
		);
	} else if (pose.mouth === 'o') {
		mouth = <ellipse cx={dx} cy={my + 2} rx={10} ry={13} fill="#6e1f1a" />;
	} else {
		mouth = (
			<path
				d={`M ${dx - 18} ${my - 4} Q ${dx} ${my + 12} ${dx + 18} ${my - 4}`}
				stroke={INK}
				strokeWidth={5.5}
				fill="none"
				strokeLinecap="round"
			/>
		);
	}
	return (
		<g>
			{[-1, 1].map((s) => (
				<circle key={s} cx={s * 46 + dx * 0.6} cy={-302 + dy} r={14} fill="#f07a6a" opacity={0.28} />
			))}
			{eyes}
			{[-1, 1].map((s) => (
				<path
					key={`b${s}`}
					d={`M ${s * 28 + dx - 13} ${-356 - brow + dy + (s === 1 ? 0 : 0)} Q ${s * 28 + dx} ${-364 - brow + dy} ${s * 28 + dx + 13} ${-356 - brow + dy}`}
					stroke={look.hair === 'bun' ? '#8d867d' : look.hairColor}
					strokeWidth={6}
					fill="none"
					strokeLinecap="round"
				/>
			))}
			<path
				d={`M ${dx + 1} ${-322 + dy} Q ${dx + 9} ${-309 + dy} ${dx} ${-306 + dy}`}
				stroke="rgba(120,60,40,.45)"
				strokeWidth={4}
				fill="none"
				strokeLinecap="round"
			/>
			{look.beard ? (
				<path
					d={`M -74,-338 C -76,-276 -40,-250 0,-250 C 40,-250 76,-276 74,-338 C 66,-306 48,-296 ${dx + 26},${my - 10} C ${dx + 12},${my - 18} ${dx - 12},${my - 18} ${dx - 26},${my - 10} C -48,-296 -66,-306 -74,-338 Z`}
					fill={look.hairColor}
				/>
			) : null}
			{mouth}
			{look.glasses ? (
				<g stroke="#5b2a20" strokeWidth={5} fill="rgba(255,255,255,.18)">
					<circle cx={-28 + dx} cy={ey} r={21} />
					<circle cx={28 + dx} cy={ey} r={21} />
					<path d={`M ${-7 + dx} ${ey - 2} Q ${dx} ${ey - 8} ${7 + dx} ${ey - 2}`} fill="none" />
				</g>
			) : null}
		</g>
	);
};

export const Person = ({
	look,
	pose,
	x,
	y,
	s = 1,
	flip,
}: {
	readonly look: Look;
	readonly pose: Pose;
	readonly x: number;
	readonly y: number;
	readonly s?: number;
	readonly flip?: boolean;
}) => {
	const frame = useCurrentFrame();
	const seed = pose.seed ?? 0;
	const walking = pose.walk !== undefined;
	const ph = (pose.walk ?? 0) * Math.PI * 2;
	const bob = walking ? -Math.abs(Math.sin(ph)) * 10 : 0;
	const breathe = 1 + 0.012 * Math.sin(frame / 14 + seed);
	const bounce = pose.bounce ?? 0;
	const armL = pose.armL ?? [8, 0];
	const armR = pose.armR ?? [8, 0];
	const legSwing = walking ? Math.sin(ph) * 22 : 0;
	return (
		<g transform={`translate(${x} ${y + bob - bounce}) scale(${flip ? -s : s} ${s})`}>
			{pose.legs ? (
				<g>
					{[-1, 1].map((side) => {
						const a = side * legSwing;
						return (
							<g key={side} transform={`rotate(${a} ${side * 40} -10)`}>
								<rect x={side * 40 - 31} y={-30} width={62} height={250} rx={28} fill={look.pants ?? '#333'} />
								<ellipse cx={side * 40 + side * 8} cy={226} rx={42} ry={20} fill={look.shoes ?? '#222'} />
							</g>
						);
					})}
				</g>
			) : null}
			<g transform={`rotate(${pose.lean ?? 0}) scale(1 ${breathe})`}>
				{look.longApron && pose.legs ? (
					<path d="M -104,-30 L 104,-30 L 112,170 L -112,170 Z" fill={look.longApron} />
				) : null}
				<path
					d="M -112,-140 Q -114,-236 -44,-240 L 44,-240 Q 114,-236 112,-140 L 104,4 Q 0,16 -104,4 Z"
					fill={look.shirt}
				/>
				{look.hem ? <path d="M -104,-22 L 104,-22 L 104,4 Q 0,16 -104,4 Z" fill={look.hem} /> : null}
				{look.longApron ? (
					<path d="M -100,-70 L 100,-70 L 104,4 Q 0,16 -104,4 Z" fill={look.longApron} />
				) : null}
				{look.apron ? (
					<g>
						<path d="M -64,-200 L 64,-200 L 70,-120 L 96,-100 L 104,4 Q 0,16 -104,4 L -96,-100 L -70,-120 Z" fill={look.apron} />
						<path d="M -64,-200 L -40,-238 M 64,-200 L 40,-238" stroke={look.apron} strokeWidth={12} />
						{pose.legs ? <path d="M -104,0 L 104,0 L 110,150 L -110,150 Z" fill={look.apron} /> : null}
					</g>
				) : null}
				<rect x={-22} y={-275} width={44} height={46} rx={14} fill={look.skin} />
				{look.collar ? (
					<path d="M -40,-238 L 0,-205 L 40,-238 L 22,-244 L 0,-224 L -22,-244 Z" fill={look.collar} />
				) : (
					<path d="M -30,-240 Q 0,-212 30,-240" fill={look.skin} />
				)}
				<g transform={`rotate(${pose.tilt ?? 0} 0 -260)`}>
					<Hair look={look} part="back" />
					<circle cx={-74} cy={-325} r={15} fill={look.skin} />
					<circle cx={74} cy={-325} r={15} fill={look.skin} />
					<ellipse cx={0} cy={-335} rx={75} ry={84} fill={look.skin} />
					<Face look={look} pose={pose} frame={frame} />
					<Hair look={look} part="front" />
					{look.hair === 'bun' ? <circle cx={0} cy={-432} r={34} fill={look.hairColor} /> : null}
					{look.hair === 'chef' ? <ChefHat /> : null}
				</g>
				<ArmShape side={-1} arm={armL} look={look} hand={pose.handL} />
				<ArmShape side={1} arm={armR} look={look} hand={pose.handR} />
			</g>
		</g>
	);
};

/** A phone held in a hand; `glow` lights the screen. */
export const HandPhone = ({glow = '#c8361d', rot = 0}: {readonly glow?: string; readonly rot?: number}) => (
	<g transform={`rotate(${rot}) translate(-26 -70)`}>
		<rect x={0} y={0} width={52} height={96} rx={10} fill="#16110e" />
		<rect x={4} y={6} width={44} height={84} rx={7} fill={glow} opacity={0.9} />
		<circle cx={26} cy={74} r={22} fill="#e9b48f" opacity={0} />
	</g>
);

export const Tablet = ({rot = 0}: {readonly rot?: number}) => (
	<g transform={`rotate(${rot}) translate(-70 -100)`}>
		<rect x={0} y={0} width={140} height={100} rx={12} fill="#1b1714" />
		<rect x={7} y={7} width={126} height={86} rx={7} fill="#f7f1e8" />
		<rect x={16} y={18} width={60} height={10} rx={4} fill="#c8361d" />
		<rect x={16} y={38} width={100} height={8} rx={4} fill="#cdbfae" />
		<rect x={16} y={54} width={80} height={8} rx={4} fill="#cdbfae" />
		<rect x={16} y={70} width={44} height={14} rx={5} fill="#2f6b3a" />
	</g>
);
