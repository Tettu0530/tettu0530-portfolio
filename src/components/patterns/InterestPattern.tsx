const ink = "#1d1d1f";

function Network() {
	const c = "#0a84ff";
	const nodes = [
		{ x: 38, y: 38, r: 9, active: false },
		{ x: 84, y: 20, r: 8, active: true },
		{ x: 182, y: 22, r: 9, active: false },
		{ x: 224, y: 46, r: 8, active: true },
		{ x: 64, y: 90, r: 10, active: true },
		{ x: 196, y: 90, r: 10, active: false },
	];
	const edges = [
		"M38 38 L84 20 L130 52 L182 22 L224 46",
		"M38 38 L64 90 L130 52 L196 90 L224 46",
		"M84 20 L182 22",
		"M64 90 L196 90",
	];
	return (
		<>
			<defs>
				<linearGradient id="ip-net-hub" x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" stopColor="#62b5ff" />
					<stop offset="1" stopColor={c} />
				</linearGradient>
				<linearGradient id="ip-net-card" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#ffffff" />
					<stop offset="1" stopColor="#eaf3ff" />
				</linearGradient>
			</defs>
			<circle cx={130} cy={52} r={28} fill="none" stroke={c} strokeOpacity={0.22} strokeWidth={1.4} />
			<circle cx={130} cy={52} r={50} fill="none" stroke={c} strokeOpacity={0.18} strokeWidth={1.4} strokeDasharray="4 6" />
			<circle cx={130} cy={52} r={74} fill="none" stroke={c} strokeOpacity={0.13} strokeWidth={1.4} strokeDasharray="6 8" />
			{edges.map((d) => (
				<path key={d} d={d} fill="none" stroke={c} strokeOpacity={0.34} strokeWidth={2} strokeDasharray="4 5" />
			))}
			<path d="M84 20 L130 52 L196 90" fill="none" stroke={c} strokeOpacity={0.62} strokeWidth={2.2} strokeLinecap="round" />
			<circle cx={107} cy={36} r={3.5} fill={ink} fillOpacity={0.75} />
			<circle cx={163} cy={71} r={3.5} fill="#30d158" />
			{nodes.map(({ x, y, r, active }) => (
				<g key={`${x}-${y}`}>
					<circle cx={x} cy={y} r={r} fill="url(#ip-net-card)" stroke={c} strokeOpacity={0.55} strokeWidth={1.8} />
					<circle cx={x} cy={y} r={3.5} fill={active ? c : "#30d158"} fillOpacity={active ? 0.9 : 0.85} />
				</g>
			))}
			<circle cx={130} cy={52} r={17} fill="url(#ip-net-hub)" />
			<path d="M122 49 h13 l-3.5 -3.5 M138 55 h-13 l3.5 3.5" fill="none" stroke="#ffffff" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
		</>
	);
}

function AiArchitecture() {
	const c = "#bf5af2";
	const leftY = [24, 54, 84];
	const rightY = [24, 54, 84];
	return (
		<>
			<defs>
				<pattern id="ip-ai-dots" width="14" height="14" patternUnits="userSpaceOnUse">
					<circle cx={2} cy={2} r={1.1} fill={c} fillOpacity={0.28} />
				</pattern>
				<linearGradient id="ip-ai-flow" x1="0" y1="0" x2="1" y2="0">
					<stop offset="0" stopColor="#0a84ff" />
					<stop offset="0.5" stopColor={c} />
					<stop offset="1" stopColor="#ff6b3d" />
				</linearGradient>
				<linearGradient id="ip-ai-core" x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" stopColor="#d88cff" />
					<stop offset="1" stopColor={c} />
				</linearGradient>
			</defs>
			<rect x={16} y={8} width={228} height={100} rx={18} fill="url(#ip-ai-dots)" />
			{leftY.map((ly) =>
				rightY.map((ry) => (
					<path
						key={`${ly}-${ry}`}
						d={`M48 ${ly} C 82 ${ly}, 86 54, 104 54 M156 54 C 174 54, 178 ${ry}, 212 ${ry}`}
						fill="none"
						stroke="url(#ip-ai-flow)"
						strokeOpacity={ly === ry ? 0.52 : 0.2}
						strokeWidth={ly === ry ? 2.2 : 1.4}
					/>
				)),
			)}
			<path d="M48 84 C 92 104, 168 104, 212 84" fill="none" stroke="url(#ip-ai-flow)" strokeOpacity={0.45} strokeWidth={2.4} strokeLinecap="round" />
			{leftY.map((y, index) => (
				<g key={`l-${y}`}>
					<rect x={24} y={y - 11} width={24} height={22} rx={8} fill="#ffffff" stroke={index === 1 ? "#0a84ff" : c} strokeOpacity={0.48} strokeWidth={1.6} />
					<rect x={30} y={y - 3} width={12} height={6} rx={3} fill={index === 1 ? "#0a84ff" : c} fillOpacity={0.65} />
				</g>
			))}
			{rightY.map((y, index) => (
				<g key={`r-${y}`}>
					<rect x={212} y={y - 11} width={24} height={22} rx={8} fill="#ffffff" stroke={index === 1 ? "#ff6b3d" : c} strokeOpacity={0.48} strokeWidth={1.6} />
					<rect x={218} y={y - 3} width={12} height={6} rx={3} fill={index === 1 ? "#ff6b3d" : c} fillOpacity={0.65} />
				</g>
			))}
			<rect x={96} y={20} width={68} height={68} rx={18} fill="#ffffff" stroke={c} strokeOpacity={0.45} strokeWidth={1.8} />
			<rect x={110} y={32} width={40} height={36} rx={12} fill="url(#ip-ai-core)" />
			<path d="M130 39 L133 47 L141 50 L133 53 L130 61 L127 53 L119 50 L127 47 Z" fill="#ffffff" />
			<rect x={108} y={74} width={44} height={6} rx={3} fill={ink} fillOpacity={0.1} />
			<rect x={108} y={74} width={28} height={6} rx={3} fill="url(#ip-ai-flow)" />
		</>
	);
}

function Security() {
	const c = "#30d158";
	const lanes = [24, 54, 84];
	return (
		<>
			<defs>
				<linearGradient id="ip-sec-card" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#ffffff" />
					<stop offset="1" stopColor="#ecfbf0" />
				</linearGradient>
				<linearGradient id="ip-sec-hot" x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" stopColor="#7be495" />
					<stop offset="1" stopColor={c} />
				</linearGradient>
			</defs>
			<rect x={16} y={8} width={228} height={98} rx={20} fill="none" stroke={c} strokeOpacity={0.4} strokeWidth={1.8} strokeDasharray="7 6" />
			<circle cx={130} cy={54} r={42} fill="none" stroke={c} strokeOpacity={0.18} strokeWidth={1.4} strokeDasharray="4 5" />
			{lanes.map((y) => (
				<g key={y}>
					<path d={`M60 ${y} C 78 ${y}, 80 54, 96 54`} fill="none" stroke={c} strokeOpacity={0.38} strokeWidth={2} strokeDasharray="4 5" />
					<path d={`M164 54 C 180 54, 182 ${y}, 200 ${y}`} fill="none" stroke={c} strokeOpacity={0.48} strokeWidth={2} />
				</g>
			))}
			{lanes.map((y, index) => (
				<g key={`k-${y}`}>
					<rect x={26} y={y - 10} width={34} height={20} rx={7} fill="url(#ip-sec-card)" stroke={c} strokeOpacity={0.5} strokeWidth={1.6} />
					<circle cx={36} cy={y} r={3} fill={index === 1 ? ink : c} fillOpacity={index === 1 ? 0.65 : 0.7} />
					<rect x={43} y={y - 2.5} width={11} height={5} rx={2.5} fill={c} fillOpacity={0.4} />
				</g>
			))}
			{lanes.map((y, index) => (
				<g key={`v-${y}`}>
					<rect x={200} y={y - 10} width={34} height={20} rx={7} fill="url(#ip-sec-card)" stroke={c} strokeOpacity={index === 1 ? 0.85 : 0.5} strokeWidth={1.7} />
					<path d={`M212 ${y} l3.5 3.5 l6.5 -7`} fill="none" stroke={c} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
				</g>
			))}
			<path d="M130 14 L162 26 V52 C162 74 147 89 130 98 C113 89 98 74 98 52 V26 Z" fill="url(#ip-sec-card)" stroke={c} strokeOpacity={0.7} strokeWidth={2} />
			<path d="M130 24 L152 32 V51 C152 66 142 78 130 85 C118 78 108 66 108 51 V32 Z" fill="url(#ip-sec-hot)" />
			<rect x={120} y={51} width={20} height={15} rx={4} fill="#ffffff" />
			<path d="M124 51 v-5.5 a6 6 0 0 1 12 0 V51" fill="none" stroke="#ffffff" strokeWidth={2.6} strokeLinecap="round" />
			<circle cx={130} cy={58.5} r={2.3} fill={c} />
		</>
	);
}

function CrossPlatform() {
	const c = "#ff6b3d";
	return (
		<>
			<defs>
				<linearGradient id="ip-xp-surface" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#ffffff" />
					<stop offset="1" stopColor="#fff2eb" />
				</linearGradient>
				<linearGradient id="ip-xp-hot" x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" stopColor="#ff9a6b" />
					<stop offset="1" stopColor={c} />
				</linearGradient>
			</defs>
			<path d="M56 14 C 102 2, 162 4, 204 28" fill="none" stroke={c} strokeOpacity={0.38} strokeWidth={2} strokeDasharray="4 5" />
			<circle cx={204} cy={28} r={4} fill={c} />
			<rect x={24} y={16} width={132} height={86} rx={14} fill="url(#ip-xp-surface)" stroke={c} strokeOpacity={0.4} strokeWidth={1.6} />
			<path d="M24 30 a14 14 0 0 1 14 -14 h104 a14 14 0 0 1 14 14 v6 h-132 z" fill={c} fillOpacity={0.14} />
			{[38, 48, 58].map((x, index) => (
				<circle key={x} cx={x} cy={26} r={3} fill={["#ff5f57", "#febc2e", "#28c840"][index]} />
			))}
			<rect x={34} y={44} width={34} height={48} rx={7} fill={c} fillOpacity={0.12} />
			<rect x={76} y={44} width={68} height={22} rx={7} fill="#ffffff" stroke={c} strokeOpacity={0.32} strokeWidth={1.3} />
			<rect x={84} y={52} width={36} height={6} rx={3} fill={ink} fillOpacity={0.45} />
			<rect x={76} y={72} width={40} height={18} rx={6} fill={c} fillOpacity={0.22} />
			<rect x={116} y={30} width={76} height={74} rx={14} fill="url(#ip-xp-surface)" stroke={c} strokeOpacity={0.62} strokeWidth={1.8} />
			<rect x={126} y={42} width={56} height={14} rx={5} fill={c} fillOpacity={0.18} />
			<rect x={126} y={62} width={26} height={28} rx={7} fill="url(#ip-xp-hot)" />
			<rect x={156} y={62} width={26} height={28} rx={7} fill="#ffffff" stroke={c} strokeOpacity={0.35} strokeWidth={1.3} />
			<rect x={182} y={40} width={48} height={66} rx={12} fill="url(#ip-xp-hot)" />
			<rect x={187} y={47} width={38} height={50} rx={8} fill="#ffffff" />
			<rect x={193} y={54} width={26} height={12} rx={5} fill={c} fillOpacity={0.2} />
			<rect x={193} y={71} width={26} height={7} rx={3.5} fill={ink} fillOpacity={0.32} />
			<rect x={198} y={84} width={16} height={6} rx={3} fill={c} />
			<rect x={198} y={100} width={16} height={2.8} rx={1.4} fill="#ffffff" fillOpacity={0.85} />
		</>
	);
}

export default function InterestPattern({ interest }: { interest: string }) {
	return (
		<svg className="interest-pattern" viewBox="0 0 260 112" aria-hidden="true" focusable="false">
			{interest === "ai-architecture" || interest === "AI アーキテクチャ" ? (
				<AiArchitecture />
			) : interest === "security" || interest === "セキュリティ" ? (
				<Security />
			) : interest === "cross-platform" || interest === "クロスプラットフォーム開発" ? (
				<CrossPlatform />
			) : (
				<Network />
			)}
		</svg>
	);
}
