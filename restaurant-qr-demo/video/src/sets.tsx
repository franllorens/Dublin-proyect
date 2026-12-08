import {interpolate, useCurrentFrame} from 'remotion';

/** Illustrated sets, drawn in a 1080 x 1920 SVG space. */

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const Defs = () => (
	<defs>
		<pattern id="brick" width="140" height="64" patternUnits="userSpaceOnUse">
			<rect width="140" height="64" fill="#7a3725" />
			<rect x="3" y="3" width="64" height="26" rx="3" fill="#a24c33" />
			<rect x="73" y="3" width="64" height="26" rx="3" fill="#9a462e" />
			<rect x="-32" y="35" width="64" height="26" rx="3" fill="#94432c" />
			<rect x="38" y="35" width="64" height="26" rx="3" fill="#a8533a" />
			<rect x="108" y="35" width="64" height="26" rx="3" fill="#9c4a31" />
		</pattern>
		<pattern id="gingham" width="80" height="80" patternUnits="userSpaceOnUse">
			<rect width="80" height="80" fill="#fbf6ee" />
			<rect width="40" height="80" fill="#c8361d" opacity="0.55" />
			<rect width="80" height="40" fill="#c8361d" opacity="0.55" />
		</pattern>
		<pattern id="tiles" width="120" height="60" patternUnits="userSpaceOnUse">
			<rect width="120" height="60" fill="#d9d4cb" />
			<rect x="3" y="3" width="54" height="24" rx="4" fill="#f4f1ea" />
			<rect x="63" y="3" width="54" height="24" rx="4" fill="#f1ede5" />
			<rect x="-27" y="33" width="54" height="24" rx="4" fill="#f2eee7" />
			<rect x="33" y="33" width="54" height="24" rx="4" fill="#f5f2ec" />
			<rect x="93" y="33" width="54" height="24" rx="4" fill="#f1ede6" />
		</pattern>
		<pattern id="planks" width="1080" height="70" patternUnits="userSpaceOnUse">
			<rect width="1080" height="70" fill="#6b4228" />
			<rect y="66" width="1080" height="4" fill="#4a2c1a" />
			<rect x="300" width="4" height="70" fill="#4a2c1a" />
			<rect x="820" width="4" height="70" fill="#4a2c1a" />
		</pattern>
		<pattern id="stripes" width="90" height="10" patternUnits="userSpaceOnUse">
			<rect width="90" height="10" fill="#2e3c5a" />
			<rect width="45" height="10" fill="#33425f" />
		</pattern>
		<radialGradient id="bulb">
			<stop offset="0" stopColor="#fff3c4" stopOpacity="1" />
			<stop offset="0.25" stopColor="#ffd36b" stopOpacity="0.85" />
			<stop offset="1" stopColor="#ffb238" stopOpacity="0" />
		</radialGradient>
		<radialGradient id="warm" cx="0.5" cy="0.3" r="0.8">
			<stop offset="0" stopColor="#ffcf7a" stopOpacity="0.35" />
			<stop offset="1" stopColor="#1b0d07" stopOpacity="0.55" />
		</radialGradient>
		<radialGradient id="lamp" cx="0.5" cy="0.2" r="0.7">
			<stop offset="0" stopColor="#ffd27a" stopOpacity="0.55" />
			<stop offset="1" stopColor="#ffd27a" stopOpacity="0" />
		</radialGradient>
		<linearGradient id="steel" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stopColor="#d6dbe0" />
			<stop offset="1" stopColor="#9aa3ab" />
		</linearGradient>
	</defs>
);

const Lights = ({y0 = 110, sag = 170}: {readonly y0?: number; readonly sag?: number}) => {
	const frame = useCurrentFrame();
	const pts = Array.from({length: 15}, (_, i) => {
		const t = i / 14;
		return {x: -40 + t * 1160, y: y0 + 4 * sag * t * (1 - t)};
	});
	return (
		<g>
			<path
				d={`M ${pts.map((p) => `${p.x} ${p.y}`).join(' L ')}`}
				stroke="#2a1a12"
				strokeWidth={4}
				fill="none"
			/>
			{pts.map((p, i) => {
				const tw = 0.8 + 0.2 * Math.sin(frame / 6 + i * 1.7);
				return (
					<g key={i}>
						<circle cx={p.x} cy={p.y + 22} r={46} fill="url(#bulb)" opacity={tw} />
						<ellipse cx={p.x} cy={p.y + 20} rx={10} ry={13} fill="#fff1c2" />
						<rect x={p.x - 5} y={p.y + 2} width={10} height={8} fill="#2a1a12" />
					</g>
				);
			})}
		</g>
	);
};

const Frame = ({x, y, w, h, sky, hill}: {readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly sky: string; readonly hill: string}) => (
	<g>
		<rect x={x} y={y} width={w} height={h} rx={6} fill="#c9a160" />
		<rect x={x + 14} y={y + 14} width={w - 28} height={h - 28} fill={sky} />
		<path d={`M ${x + 14} ${y + h - 14} Q ${x + w * 0.35} ${y + h * 0.45} ${x + w * 0.6} ${y + h * 0.7} T ${x + w - 14} ${y + h * 0.55} L ${x + w - 14} ${y + h - 14} Z`} fill={hill} />
		<circle cx={x + w * 0.72} cy={y + h * 0.32} r={w * 0.08} fill="#ffe7a8" />
	</g>
);

const Bottles = ({x, y}: {readonly x: number; readonly y: number}) => (
	<g>
		<rect x={x} y={y + 120} width={300} height={16} rx={4} fill="#5a3320" />
		{['#2f5a33', '#6b1d24', '#2f5a33', '#c79a3a', '#6b1d24', '#36402f'].map((c, i) => (
			<g key={i} transform={`translate(${x + 22 + i * 46} ${y})`}>
				<rect x={0} y={44} width={34} height={76} rx={10} fill={c} />
				<rect x={11} y={10} width={12} height={40} rx={4} fill={c} />
				<rect x={4} y={74} width={26} height={24} fill="#efe3c9" opacity={0.85} />
			</g>
		))}
	</g>
);

/** Brick wall with string lights, pictures and wine shelf. */
export const Trattoria = ({wainscot = 1060, door}: {readonly wainscot?: number; readonly door?: boolean}) => (
	<g>
		<rect width={1080} height={1920} fill="url(#brick)" />
		<Frame x={70} y={380} w={210} h={170} sky="#f3d9a6" hill="#6f8b4a" />
		<Frame x={760} y={360} w={230} h={180} sky="#bcd6e6" hill="#c8a35a" />
		{door ? null : <Bottles x={720} y={600} />}
		<rect y={wainscot} width={1080} height={1920 - wainscot} fill="#4a2a1c" />
		{Array.from({length: 10}, (_, i) => (
			<rect key={i} x={i * 120 + 10} y={wainscot + 30} width={100} height={1920} rx={6} fill="#56321f" />
		))}
		<rect y={wainscot - 14} width={1080} height={22} fill="#3a1f13" />
		<Lights />
		<rect width={1080} height={1920} fill="url(#warm)" />
	</g>
);

/** Red-check table seen from the front, top edge at y. */
export const Table = ({y = 1150}: {readonly y?: number}) => (
	<g>
		<path d={`M 20 ${y} L 1060 ${y} L 1160 ${y + 430} L -80 ${y + 430} Z`} fill="url(#gingham)" />
		<path d={`M 20 ${y} L 1060 ${y} L 1160 ${y + 430} L -80 ${y + 430} Z`} fill="#000" opacity={0.06} />
		<rect x={-80} y={y + 430} width={1240} height={400} fill="url(#gingham)" />
		<rect x={-80} y={y + 430} width={1240} height={400} fill="#3a120a" opacity={0.28} />
		<rect x={-80} y={y + 424} width={1240} height={10} fill="#7d2414" opacity={0.5} />
	</g>
);

/** Chianti bottle with a flickering candle. */
export const Candle = ({x, y}: {readonly x: number; readonly y: number}) => {
	const frame = useCurrentFrame();
	const fl = 1 + 0.12 * Math.sin(frame * 0.9) + 0.06 * Math.sin(frame * 2.3);
	return (
		<g transform={`translate(${x} ${y})`}>
			<circle cx={0} cy={-210} r={90 * fl} fill="url(#bulb)" opacity={0.55} />
			<ellipse cx={0} cy={-40} rx={52} ry={60} fill="#2f5a33" />
			<path d="M -52,-40 Q -54,10 -30,20 L 30,20 Q 54,10 52,-40 Q 0,-20 -52,-40 Z" fill="#d6b46a" />
			<path d="M -48,-24 L 48,-24 M -50,-6 L 50,-6" stroke="#b8923f" strokeWidth={4} />
			<rect x={-12} y={-150} width={24} height={70} rx={6} fill="#2f5a33" />
			<rect x={-9} y={-205} width={18} height={60} rx={4} fill="#f6ecd6" />
			<path d="M -10,-150 Q -16,-120 -8,-110" stroke="#f6ecd6" strokeWidth={6} fill="none" />
			<ellipse cx={0} cy={-222} rx={8 * fl} ry={17 * fl} fill="#ffcf5a" />
			<ellipse cx={0} cy={-218} rx={4} ry={8} fill="#fff6d6" />
		</g>
	);
};

const QR_BITS = Array.from({length: 81}, (_, i) => ((i * 7919) % 13) % 3 === 0);

/** Little table tent with a QR code and "Mesa 7". */
export const QrTent = ({x, y, glow = 0}: {readonly x: number; readonly y: number; readonly glow?: number}) => (
	<g transform={`translate(${x} ${y})`}>
		<path d="M -70,0 L -56,-190 L 56,-190 L 70,0 Z" fill="#fff" stroke="#e2d6c4" strokeWidth={3} />
		<text x={0} y={-160} textAnchor="middle" fontFamily="Fraunces" fontWeight={700} fontSize={24} fill="#c8361d">
			Mesa 7
		</text>
		<g transform="translate(-40 -145)">
			<rect width={80} height={80} fill="#fff" />
			{QR_BITS.map((b, i) =>
				b ? <rect key={i} x={(i % 9) * 8.9} y={Math.floor(i / 9) * 8.9} width={8.9} height={8.9} fill="#1b1714" /> : null,
			)}
			{[
				[0, 0],
				[53, 0],
				[0, 53],
			].map(([a, b]) => (
				<g key={`${a}${b}`}>
					<rect x={a} y={b} width={27} height={27} fill="#1b1714" />
					<rect x={a + 5} y={b + 5} width={17} height={17} fill="#fff" />
					<rect x={a + 9} y={b + 9} width={9} height={9} fill="#1b1714" />
				</g>
			))}
		</g>
		<text x={0} y={-36} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={15} fill="#5d5148">
			Escaneá y pedí
		</text>
		{glow > 0 ? (
			<rect x={-50} y={-155} width={100} height={100} rx={8} fill="none" stroke="#4fe3a1" strokeWidth={6} opacity={glow} />
		) : null}
	</g>
);

/** Strawberry chocolate cake on a plate. `holo` draws the AR version. */
export const Cake = ({x, y, s = 1, holo = 0}: {readonly x: number; readonly y: number; readonly s?: number; readonly holo?: number}) => {
	const frame = useCurrentFrame();
	const choc = '#4a2416';
	const top = '#5b2d1b';
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			{holo > 0 ? (
				<g opacity={holo}>
					<ellipse cx={0} cy={6} rx={190} ry={40} fill="#4fe3c8" opacity={0.25} />
					{[0, 1, 2].map((i) => {
						const p = ((frame / 30 + i / 3) % 1);
						return <ellipse key={i} cx={0} cy={6 - p * 230} rx={170 - p * 30} ry={34 - p * 6} fill="none" stroke="#6ff6dd" strokeWidth={3} opacity={(1 - p) * 0.7} />;
					})}
				</g>
			) : null}
			<ellipse cx={0} cy={4} rx={180} ry={40} fill="#e8e1d6" />
			<ellipse cx={0} cy={-2} rx={168} ry={34} fill="#fbf8f2" />
			<path d="M -125,-12 L -125,-140 L 125,-140 L 125,-12 Q 0,22 -125,-12 Z" fill={choc} />
			<path d="M -125,-80 Q 0,-52 125,-80 L 125,-70 Q 0,-42 -125,-70 Z" fill="#f2d6c9" opacity={0.85} />
			<ellipse cx={0} cy={-140} rx={125} ry={30} fill={top} />
			{[-100, -60, -20, 20, 60, 100].map((dx, i) => (
				<path key={dx} d={`M ${dx - 10} -134 Q ${dx} ${-100 - (i % 2) * 18} ${dx + 10} -134`} fill={top} />
			))}
			{[
				[-70, -150],
				[-25, -160],
				[25, -158],
				[70, -148],
				[0, -138],
				[-48, -132],
				[48, -132],
			].map(([sx, sy], i) => (
				<g key={i} transform={`translate(${sx} ${sy}) rotate(${(i - 3) * 12})`}>
					<path d="M -14,-8 Q 0,-16 14,-8 Q 12,12 0,20 Q -12,12 -14,-8 Z" fill="#e2333f" />
					<path d="M -8,-10 L 0,-17 L 8,-10" stroke="#3f8f3a" strokeWidth={5} fill="none" strokeLinecap="round" />
				</g>
			))}
			{holo > 0 ? (
				<g opacity={holo}>
					<rect x={-190} y={-260} width={380} height={290} fill="#5ff0d4" opacity={0.12} />
					{Array.from({length: 9}, (_, i) => (
						<rect key={i} x={-190} y={-250 + i * 32 + ((frame * 2) % 32)} width={380} height={3} fill="#bafff2" opacity={0.25} />
					))}
					{[0, 1, 2, 3].map((i) => (
						<path
							key={i}
							d={`M ${i % 2 ? 170 : -170} ${i < 2 ? -240 : 20} l ${i % 2 ? -34 : 34} 0 M ${i % 2 ? 170 : -170} ${i < 2 ? -240 : 20} l 0 ${i < 2 ? 34 : -34}`}
							stroke="#6ff6dd"
							strokeWidth={6}
							strokeLinecap="round"
						/>
					))}
				</g>
			) : null}
		</g>
	);
};

export const Sparkles = ({x, y, at, n = 10, spread = 220}: {readonly x: number; readonly y: number; readonly at: number; readonly n?: number; readonly spread?: number}) => {
	const frame = useCurrentFrame();
	const t = frame - at;
	if (t < 0 || t > 40) return null;
	return (
		<g>
			{Array.from({length: n}, (_, i) => {
				const a = (i / n) * Math.PI * 2 + i;
				const d = interpolate(t, [0, 30], [20, spread * (0.6 + ((i * 37) % 10) / 25)], clamp);
				const o = interpolate(t, [0, 6, 28, 40], [0, 1, 1, 0], clamp);
				const px = x + Math.cos(a) * d;
				const py = y + Math.sin(a) * d * 0.6 - t * 1.5;
				const r = 10 + (i % 3) * 4;
				return (
					<path
						key={i}
						d={`M ${px} ${py - r} Q ${px} ${py} ${px + r} ${py} Q ${px} ${py} ${px} ${py + r} Q ${px} ${py} ${px - r} ${py} Q ${px} ${py} ${px} ${py - r} Z`}
						fill={i % 2 ? '#fff4b8' : '#9ffbe8'}
						opacity={o}
					/>
				);
			})}
		</g>
	);
};

/** Restaurant kitchen: tiles, hood, hanging pans, steel counter, wall tablet. */
export const Kitchen = () => (
	<g>
		<rect width={1080} height={1920} fill="url(#tiles)" />
		<path d="M 60 140 L 1020 140 L 1080 420 L 0 420 Z" fill="url(#steel)" />
		<rect x={0} y={410} width={1080} height={24} fill="#7f8890" />
		<rect x={0} y={480} width={1080} height={10} fill="#6d6058" />
		{[90, 210, 330].map((px, i) => (
			<g key={px}>
				<line x1={px} y1={490} x2={px} y2={560 + i * 10} stroke="#6d6058" strokeWidth={5} />
				<circle cx={px} cy={620 + i * 10} r={52 - i * 6} fill="#c7773f" />
				<circle cx={px} cy={620 + i * 10} r={40 - i * 6} fill="#a95f2e" />
				<rect x={px - 6} y={540 + i * 10} width={12} height={40} rx={5} fill="#3d2a20" />
			</g>
		))}
		<rect y={1250} width={1080} height={670} fill="#5d646b" />
		<rect y={1230} width={1080} height={40} fill="url(#steel)" />
		<rect y={1270} width={1080} height={650} fill="url(#steel)" opacity={0.6} />
		{[180, 540, 900].map((px) => (
			<rect key={px} x={px - 140} y={1340} width={280} height={420} rx={14} fill="#c5ccd2" stroke="#9aa3ab" strokeWidth={4} />
		))}
		<rect width={1080} height={1920} fill="url(#warm)" opacity={0.45} />
	</g>
);

/** Pan with optional flames, held by the cook (drawn at the hand). */
export const Pan = ({flame = 0}: {readonly flame?: number}) => {
	const frame = useCurrentFrame();
	return (
		<g transform="translate(0 -10)">
			{flame > 0 ? (
				<g opacity={flame}>
					{[-50, -20, 10, 40].map((dx, i) => {
						const h = (90 + 40 * Math.sin(frame * 0.8 + i * 2)) * flame;
						return (
							<path
								key={dx}
								d={`M ${dx - 24} -14 Q ${dx - 20} ${-h * 0.6} ${dx} ${-h} Q ${dx + 18} ${-h * 0.6} ${dx + 24} -14 Z`}
								fill={i % 2 ? '#ffb238' : '#ff7a2a'}
							/>
						);
					})}
					<circle cx={-5} cy={-60} r={110 * flame} fill="url(#bulb)" opacity={0.7} />
				</g>
			) : null}
			<rect x={-150} y={-8} width={100} height={16} rx={8} fill="#2b2b2b" />
			<path d="M -70,-16 L 70,-16 Q 66,20 40,24 L -40,24 Q -66,20 -70,-16 Z" fill="#3a3a3a" />
			<ellipse cx={0} cy={-16} rx={70} ry={12} fill="#555" />
		</g>
	);
};

/** Cozy living room at night. */
export const LivingRoom = () => {
	const frame = useCurrentFrame();
	return (
		<g>
			<rect width={1080} height={1920} fill="url(#stripes)" />
			<rect x={70} y={330} width={380} height={480} rx={14} fill="#c79a5e" />
			<rect x={88} y={348} width={344} height={444} rx={6} fill="#14203a" />
			{Array.from({length: 18}, (_, i) => (
				<circle key={i} cx={100 + ((i * 97) % 320)} cy={370 + ((i * 53) % 220)} r={2 + (i % 3)} fill="#fff" opacity={0.4 + 0.4 * Math.abs(Math.sin(frame / 20 + i))} />
			))}
			<circle cx={340} cy={440} r={46} fill="#f4ecd0" />
			<circle cx={322} cy={430} r={42} fill="#14203a" />
			<path d="M 88 792 L 88 640 L 150 640 L 150 600 L 210 600 L 210 680 L 270 680 L 270 560 L 330 560 L 330 700 L 432 700 L 432 792 Z" fill="#0d1528" />
			{[
				[110, 660],
				[180, 620],
				[290, 590],
				[300, 640],
				[380, 720],
			].map(([wx, wy]) => (
				<rect key={`${wx}${wy}`} x={wx} y={wy} width={14} height={18} fill="#ffd36b" opacity={0.8} />
			))}
			<rect x={250} y={330} width={20} height={480} fill="#c79a5e" />
			<rect x={88} y={560} width={344} height={16} fill="#c79a5e" />
			<rect width={1080} height={1920} fill="url(#lamp)" />
			<g>
				<rect x={918} y={520} width={12} height={760} fill="#2a2420" />
				<path d="M 850 400 L 1000 400 L 1040 540 L 810 540 Z" fill="#f2d49a" />
				<path d="M 810 540 L 1040 540 L 1180 1300 L 670 1300 Z" fill="#ffd27a" opacity={0.18} />
			</g>
			<rect y={1500} width={1080} height={420} fill="url(#planks)" />
			<rect y={1500} width={1080} height={420} fill="#000" opacity={0.25} />
			<ellipse cx={520} cy={1760} rx={420} ry={60} fill="#7a3d2e" opacity={0.7} />
		</g>
	);
};

export const SofaBack = () => (
	<g>
		<rect x={60} y={900} width={960} height={420} rx={70} fill="#2f6f6a" />
		<rect x={110} y={950} width={420} height={330} rx={50} fill="#3a807a" />
		<rect x={550} y={950} width={420} height={330} rx={50} fill="#3a807a" />
	</g>
);

export const SofaFront = () => (
	<g>
		<rect x={60} y={1230} width={960} height={260} rx={50} fill="#347a74" />
		<rect x={20} y={1060} width={150} height={460} rx={60} fill="#2a625d" />
		<rect x={910} y={1060} width={150} height={460} rx={60} fill="#2a625d" />
		<rect x={90} y={1480} width={30} height={60} fill="#2a1d16" />
		<rect x={960} y={1480} width={30} height={60} fill="#2a1d16" />
		<rect x={640} y={1150} width={190} height={150} rx={30} fill="#d9a13b" transform="rotate(-10 735 1225)" />
	</g>
);

/** Trattoria entrance: brick, open door with light, hanging sign, wooden floor. */
export const Entrance = () => {
	const frame = useCurrentFrame();
	const swing = interpolate(frame, [0, 12, 30], [0, 8, 0], clamp);
	return (
		<g>
			<rect width={1080} height={1920} fill="url(#brick)" />
			<rect x={40} y={620} width={360} height={1000} fill="#fff1cf" />
			<rect x={40} y={620} width={360} height={1000} fill="#ffcf7a" opacity={0.4} />
			<path d={`M 400 620 L ${470 + swing * 4} 650 L ${470 + swing * 4} 1600 L 400 1620 Z`} fill="#5a3320" />
			<rect x={22} y={600} width={396} height={26} fill="#3a1f13" />
			<rect x={22} y={600} width={22} height={1020} fill="#3a1f13" />
			<rect x={396} y={600} width={22} height={1020} fill="#3a1f13" />
			<g transform={`rotate(${Math.sin(frame / 18) * 2} 760 430)`}>
				<line x1={680} y1={430} x2={680} y2={500} stroke="#2a1a12" strokeWidth={4} />
				<line x1={840} y1={430} x2={840} y2={500} stroke="#2a1a12" strokeWidth={4} />
				<rect x={600} y={500} width={320} height={150} rx={18} fill="#2b1a12" stroke="#c9a160" strokeWidth={6} />
				<text x={760} y={575} textAnchor="middle" fontFamily="Fraunces" fontWeight={700} fontSize={64} fill="#f3b33d">
					Nonna Lia
				</text>
				<text x={760} y={622} textAnchor="middle" fontFamily="Inter" fontWeight={600} fontSize={26} letterSpacing={6} fill="#f7f1e8">
					TRATTORIA
				</text>
			</g>
			<Lights y0={90} sag={130} />
			<rect y={1600} width={1080} height={320} fill="url(#planks)" />
			<rect y={1600} width={1080} height={320} fill="#000" opacity={0.15} />
			<rect width={1080} height={1920} fill="url(#warm)" />
		</g>
	);
};
