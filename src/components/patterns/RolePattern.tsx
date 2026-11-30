import AnimatedSvg from "./AnimatedSvg.tsx";
import "./roles.css";

const ink = "#1d1d1f";
const font = "-apple-system, 'Hiragino Sans', sans-serif";
const mono = "ui-monospace, 'SFMono-Regular', Menlo, monospace";
const macArrowPath = "M0 0 L0 15.2 L3.6 11.7 L6.1 17.3 L8.2 16.35 L5.7 10.75 L11.0 10.75 Z";

function MacCursor({ scale = 1 }: { scale?: number }) {
	return (
		<g transform={scale === 1 ? undefined : `scale(${scale})`}>
			<path d={macArrowPath} transform="translate(0.6 1.2)" fill={ink} fillOpacity={0.18} stroke={ink} strokeOpacity={0.18} strokeWidth={2.4} strokeLinejoin="round" />
			<path d={macArrowPath} fill="#ffffff" stroke="#ffffff" strokeWidth={2.3} strokeLinejoin="round" />
			<path d={macArrowPath} fill="#111113" />
		</g>
	);
}

function Frontend() {
	const c = "#0a84ff";
	const trendPath = "M154 172 C 176 169, 188 153, 212 156 C 236 159, 252 141, 280 146 C 308 151, 326 139, 366 142";
	const areaPath = `${trendPath} L 366 177 L 154 177 Z`;
	const subWave = "M154 175 C 184 167, 206 165, 232 158 C 258 152, 288 160, 316 149 C 338 142, 352 148, 366 145";
	const bars = [10, 19, 14, 24, 17, 28, 21, 31, 25];

	return (
		<>
			<defs>
				<radialGradient id="fe-glow-a" cx="28%" cy="32%" r="48%">
					<stop offset="0" stopColor="#5db5ff" stopOpacity={0.24} />
					<stop offset="0.6" stopColor={c} stopOpacity={0.07} />
					<stop offset="1" stopColor={c} stopOpacity={0} />
				</radialGradient>
				<radialGradient id="fe-glow-b" cx="78%" cy="62%" r="44%">
					<stop offset="0" stopColor={c} stopOpacity={0.2} />
					<stop offset="1" stopColor={c} stopOpacity={0} />
				</radialGradient>
				<pattern id="fe-grid" width="16" height="16" patternUnits="userSpaceOnUse">
					<circle cx={2} cy={2} r={0.85} fill={c} fillOpacity={0.18} />
				</pattern>
				<linearGradient id="fe-win" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#ffffff" />
					<stop offset="1" stopColor="#f2f7ff" />
				</linearGradient>
				<linearGradient id="fe-hero" x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" stopColor="#5ab4ff" />
					<stop offset="0.48" stopColor={c} />
					<stop offset="1" stopColor="#0056cc" />
				</linearGradient>
				<linearGradient id="fe-area" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={c} stopOpacity={0.28} />
					<stop offset="0.7" stopColor={c} stopOpacity={0.08} />
					<stop offset="1" stopColor={c} stopOpacity={0} />
				</linearGradient>
				<linearGradient id="fe-bar" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#5fb5ff" />
					<stop offset="1" stopColor={c} />
				</linearGradient>
				<linearGradient id="fe-sheen" x1="0" y1="0" x2="1" y2="0">
					<stop offset="0" stopColor="#ffffff" stopOpacity={0} />
					<stop offset="0.5" stopColor="#ffffff" stopOpacity={0.55} />
					<stop offset="1" stopColor="#ffffff" stopOpacity={0} />
				</linearGradient>
			</defs>

			<rect x={14} y={4} width={452} height={208} rx={24} fill="url(#fe-grid)" />
			<ellipse cx={164} cy={78} rx={170} ry={88} fill="url(#fe-glow-a)" />
			<ellipse cx={352} cy={126} rx={148} ry={82} fill="url(#fe-glow-b)" />

			<rect x={24} y={26} width={66} height={140} rx={14} fill="#ffffff" fillOpacity={0.56} stroke={c} strokeOpacity={0.18} strokeWidth={1} />
			<circle cx={34} cy={36} r={2} fill={c} fillOpacity={0.28} />
			<circle cx={41} cy={36} r={2} fill={c} fillOpacity={0.18} />
			<rect x={31} y={46} width={16} height={4} rx={2} fill={c} fillOpacity={0.22} />
			<rect x={31} y={55} width={12} height={3.5} rx={1.75} fill={ink} fillOpacity={0.12} />
			<rect x={31} y={66} width={14} height={20} rx={4.5} fill={c} fillOpacity={0.1} />

			<rect x={48} y={16} width={346} height={182} rx={17} fill={c} fillOpacity={0.07} />
			<rect x={47} y={13} width={346} height={182} rx={17} fill={c} fillOpacity={0.08} />
			<rect x={46} y={10} width={346} height={182} rx={16} fill="url(#fe-win)" stroke={c} strokeOpacity={0.28} strokeWidth={1.15} />
			<path d="M46 26 a16 16 0 0 1 16 -16 h314 a16 16 0 0 1 16 16 v9 h-346 z" fill={c} fillOpacity={0.055} />
			<line x1={47} y1={35} x2={391} y2={35} stroke={c} strokeOpacity={0.14} strokeWidth={1} />
			<line x1={62} y1={11.1} x2={376} y2={11.1} stroke="#ffffff" strokeOpacity={0.95} strokeWidth={1.1} />

			{[
				{ x: 61, fill: "#ff5f57", rim: "#e0443e" },
				{ x: 72, fill: "#febc2e", rim: "#d89e24" },
				{ x: 83, fill: "#28c840", rim: "#1aab29" },
			].map(({ x, fill, rim }) => (
				<circle key={x} cx={x} cy={22.5} r={3.4} fill={fill} stroke={rim} strokeOpacity={0.45} strokeWidth={0.7} />
			))}

			<rect x={98} y={16} width={44} height={13} rx={6.5} fill="#ffffff" stroke={c} strokeOpacity={0.2} strokeWidth={0.9} />
			<circle cx={106} cy={22.5} r={2.3} fill={c} />
			<rect x={112} y={20.5} width={22} height={4} rx={2} fill={ink} fillOpacity={0.45} />
			<rect x={146} y={16} width={34} height={13} rx={6.5} fill={c} fillOpacity={0.07} />
			<rect x={153} y={20.5} width={20} height={4} rx={2} fill={ink} fillOpacity={0.2} />

			<rect x={196} y={15.5} width={128} height={14} rx={7} fill="#ffffff" stroke={c} strokeOpacity={0.22} strokeWidth={0.95} />
			<circle cx={206} cy={22.2} r={2.4} fill="none" stroke={c} strokeOpacity={0.6} strokeWidth={1.15} />
			<line x1={207.8} y1={24} x2={209.6} y2={25.8} stroke={c} strokeOpacity={0.6} strokeWidth={1.15} strokeLinecap="round" />
			<rect x={215} y={20.5} width={48} height={4} rx={2} fill={ink} fillOpacity={0.24} />
			<rect x={267} y={20.5} width={22} height={4} rx={2} fill={c} fillOpacity={0.28} />
			<circle cx={316} cy={22.5} r={2} fill="#30d158" />

			<rect x={346} y={17} width={36} height={11} rx={5.5} fill={c} fillOpacity={0.11} />
			<circle cx={354} cy={22.5} r={2} fill={c} />
			<circle cx={364} cy={22.5} r={2} fill={c} fillOpacity={0.35} />
			<circle cx={374} cy={22.5} r={2} fill={c} fillOpacity={0.35} />

			<rect x={55} y={43} width={76} height={141} rx={11} fill="#ebf4ff" stroke={c} strokeOpacity={0.13} strokeWidth={1} />
			<g className="fe-nav-pill">
				<rect x={60} y={50} width={66} height={24} rx={7.5} fill={c} fillOpacity={0.1} />
				<rect x={60} y={49} width={66} height={24} rx={7.5} fill="#ffffff" stroke={c} strokeOpacity={0.24} strokeWidth={0.95} />
				<rect x={62.5} y={55} width={2.5} height={12} rx={1.25} fill={c} />
			</g>

			<g>
				<rect x={70} y={56.5} width={4} height={4} rx={1} fill={c} />
				<rect x={75.5} y={56.5} width={4} height={4} rx={1} fill={c} fillOpacity={0.5} />
				<rect x={70} y={62} width={4} height={4} rx={1} fill={c} fillOpacity={0.5} />
				<rect x={75.5} y={62} width={4} height={4} rx={1} fill={c} />
				<rect x={85} y={58.5} width={32} height={5} rx={2.5} fill={ink} fillOpacity={0.58} />
			</g>

			<g>
				<path d="M74.5 84.5 L76.2 88.3 L80 90 L76.2 91.7 L74.5 95.5 L72.8 91.7 L69 90 L72.8 88.3 Z" fill={c} fillOpacity={0.62} />
				<rect x={85} y={87.5} width={26} height={5} rx={2.5} fill={ink} fillOpacity={0.34} />
			</g>

			<g>
				<line x1={69} y1={116.5} x2={80} y2={116.5} stroke={c} strokeOpacity={0.55} strokeWidth={1.4} strokeLinecap="round" />
				<circle cx={73} cy={116.5} r={1.8} fill={c} />
				<line x1={69} y1={121.5} x2={80} y2={121.5} stroke={c} strokeOpacity={0.55} strokeWidth={1.4} strokeLinecap="round" />
				<circle cx={77} cy={121.5} r={1.8} fill={c} />
				<rect x={85} y={116.5} width={30} height={5} rx={2.5} fill={ink} fillOpacity={0.24} />
			</g>

			<g>
				<path d="M69.5 147 L74.5 144.2 L79.5 147 L74.5 149.8 Z" fill={c} fillOpacity={0.48} />
				<path d="M69.5 150.5 L74.5 153.3 L79.5 150.5" fill="none" stroke={c} strokeOpacity={0.48} strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" />
				<rect x={85} y={145.5} width={22} height={5} rx={2.5} fill={ink} fillOpacity={0.2} />
			</g>

			<line x1={63} y1={164} x2={123} y2={164} stroke={c} strokeOpacity={0.14} strokeWidth={1} />
			<circle cx={72} cy={174} r={5} fill={c} fillOpacity={0.2} />
			<circle cx={72} cy={174} r={2.3} fill={c} />
			<rect x={82} y={171.5} width={34} height={4.5} rx={2.25} fill={ink} fillOpacity={0.2} />

			<g>
				<rect x={141} y={45} width={122} height={68} rx={12} fill={c} fillOpacity={0.07} />
				<rect x={140} y={43} width={122} height={68} rx={12} fill="#ffffff" stroke={c} strokeOpacity={0.24} strokeWidth={1.05} />
				<line x1={151} y1={44.1} x2={251} y2={44.1} stroke="#ffffff" strokeOpacity={0.95} strokeWidth={1} />

				<rect x={149} y={51} width={104} height={21} rx={10.5} fill="#e8f3ff" stroke={c} strokeOpacity={0.14} strokeWidth={0.8} />
				<g className="fe-seg-thumb">
					<rect x={152} y={54.5} width={49} height={15} rx={7.5} fill={c} fillOpacity={0.12} />
					<rect x={152} y={53.5} width={49} height={15} rx={7.5} fill="#ffffff" stroke={c} strokeOpacity={0.22} strokeWidth={0.85} />
				</g>
				<rect x={165} y={59.2} width={23} height={4.2} rx={2.1} fill={ink} fillOpacity={0.62} />
				<rect x={215} y={59.2} width={23} height={4.2} rx={2.1} fill={c} fillOpacity={0.55} />

				<rect x={149} y={82} width={54} height={20} rx={10} fill={c} fillOpacity={0.08} />
				<circle cx={159} cy={92} r={3.4} fill={c} />
				<rect x={167} y={89.5} width={28} height={5} rx={2.5} fill={ink} fillOpacity={0.45} />

				<rect className="fe-track" x={218} y={82} width={35} height={20} rx={10} fill={c} fillOpacity={0.22} />
				<g className="fe-knob">
					<circle cx={228} cy={93} r={7.2} fill={c} fillOpacity={0.18} />
					<circle cx={228} cy={92} r={7.2} fill="#ffffff" stroke={c} strokeOpacity={0.26} strokeWidth={0.9} />
				</g>
			</g>

			<g className="fe-hero-card">
				<rect x={271} y={45} width={113} height={68} rx={12} fill={c} fillOpacity={0.2} />
				<rect x={270} y={43} width={113} height={68} rx={12} fill="url(#fe-hero)" />
				<line x1={282} y1={44.2} x2={371} y2={44.2} stroke="#ffffff" strokeOpacity={0.52} strokeWidth={1} />
				<circle cx={354} cy={58} r={24} fill="none" stroke="#ffffff" strokeOpacity={0.14} strokeWidth={1} />
				<circle cx={354} cy={58} r={14} fill="none" stroke="#ffffff" strokeOpacity={0.18} strokeWidth={1} />
				<path d="M276 86 C 296 74, 318 90, 342 78 C 358 70, 370 74, 378 68" fill="none" stroke="#ffffff" strokeOpacity={0.24} strokeWidth={1.3} strokeLinecap="round" />

				<circle cx={290} cy={64} r={10.5} fill="#ffffff" fillOpacity={0.22} />
				<path d="M290 58.2 L291.7 62.3 L295.8 64 L291.7 65.7 L290 69.8 L288.3 65.7 L284.2 64 L288.3 62.3 Z" fill="#ffffff" />
				<rect x={306} y={57.5} width={52} height={6} rx={3} fill="#ffffff" fillOpacity={0.95} />
				<rect x={306} y={67.5} width={34} height={4.5} rx={2.25} fill="#ffffff" fillOpacity={0.58} />

				<rect x={282} y={91} width={89} height={10} rx={5} fill="#ffffff" fillOpacity={0.2} />
				<rect className="fe-meter" x={282} y={91} width={60} height={10} rx={5} fill="#ffffff" fillOpacity={0.9} />
				<rect className="fe-sheen" x={282} y={91} width={28} height={10} rx={5} fill="url(#fe-sheen)" />
			</g>

			<g>
				<rect x={141} y={121} width={243} height={63} rx={12} fill={c} fillOpacity={0.07} />
				<rect x={140} y={119} width={243} height={63} rx={12} fill="#ffffff" stroke={c} strokeOpacity={0.24} strokeWidth={1.05} />
				{[136, 150, 164].map((y) => (
					<line key={y} x1={150} y1={y} x2={372} y2={y} stroke={c} strokeOpacity={0.09} strokeWidth={1} />
				))}
				{[186, 232, 278, 324].map((x) => (
					<line key={x} x1={x} y1={126} x2={x} y2={176} stroke={c} strokeOpacity={0.07} strokeWidth={1} strokeDasharray="2 3" />
				))}
				<path d={subWave} fill="none" stroke={c} strokeOpacity={0.26} strokeWidth={1.4} strokeLinecap="round" strokeDasharray="3 4" />
				<path d={areaPath} fill="url(#fe-area)" />
				{bars.map((h, i) => (
					<rect
						key={i}
						className="fe-bar"
						style={{ animationDelay: `${i * 0.14}s` }}
						x={158 + i * 25}
						y={177 - h}
						width={8}
						height={h}
						rx={4}
						fill="url(#fe-bar)"
						fillOpacity={0.38}
					/>
				))}
				<path d={trendPath} fill="none" stroke={c} strokeWidth={2.2} strokeLinecap="round" />
				<path d={trendPath} fill="none" stroke="#ffffff" strokeOpacity={0.5} strokeWidth={0.8} strokeLinecap="round" />

				<g>
					<animateMotion path={trendPath} dur="9s" keyPoints="0.62;0.88;0.24;0.62" keyTimes="0;0.34;0.72;1" calcMode="spline" keySplines="0.4 0 0.2 1;0.4 0 0.2 1;0.4 0 0.2 1" repeatCount="indefinite" />
					<line x1={0} y1={-6} x2={0} y2={11} stroke={c} strokeOpacity={0.38} strokeWidth={1} strokeDasharray="2 2" />
					<circle r={8} fill={c} fillOpacity={0.2} />
					<circle r={3.6} fill="#ffffff" stroke={c} strokeWidth={2} />
					<rect x={-13} y={-16.5} width={26} height={10} rx={5} fill={ink} />
					<rect x={-7.5} y={-13} width={15} height={3} rx={1.5} fill="#ffffff" fillOpacity={0.9} />
				</g>
			</g>

			<g className="fe-toast">
				<rect x={376} y={76} width={82} height={64} rx={14} fill={c} fillOpacity={0.14} />
				<rect x={374} y={72} width={82} height={64} rx={14} fill="#ffffff" stroke={c} strokeOpacity={0.34} strokeWidth={1.15} />
				<line x1={386} y1={73.1} x2={444} y2={73.1} stroke="#ffffff" strokeOpacity={0.95} strokeWidth={1} />
				<circle cx={391} cy={89} r={8.5} fill="#30d158" fillOpacity={0.16} />
				<path d="M387.3 89 l2.5 2.5 l5.2 -5.4" fill="none" stroke="#30d158" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
				<rect x={404} y={84.5} width={38} height={5} rx={2.5} fill={ink} fillOpacity={0.68} />
				<rect x={404} y={92.5} width={24} height={3.5} rx={1.75} fill={ink} fillOpacity={0.22} />

				<rect x={384} y={106} width={62} height={6} rx={3} fill={c} fillOpacity={0.14} />
				<rect className="fe-toast-bar" x={384} y={106} width={44} height={6} rx={3} fill={c} />

				<circle cx={389} cy={123} r={3.5} fill={c} />
				<circle cx={399} cy={123} r={3.5} fill="#5ab4ff" />
				<circle cx={409} cy={123} r={3.5} fill="#30d158" />
				<rect x={422} y={120.5} width={24} height={5} rx={2.5} fill={c} fillOpacity={0.18} />
			</g>

			<circle className="fe-ripple-a" cx={236} cy={92} r={12} fill="none" stroke={c} strokeWidth={1.8} />
			<circle className="fe-ripple-b" cx={93} cy={90} r={12} fill="none" stroke={c} strokeWidth={1.8} />

			<g transform="translate(228 90)">
				<g className="fe-cursor">
					<MacCursor scale={1.08} />
				</g>
			</g>
		</>
	);
}

function Backend() {
	const c = "#ff6b3d";
	const routes = [
		{ y: 24, cy: 46, verb: "GET", status: "200", badge: "#0a84ff", begin: "0s" },
		{ y: 82, cy: 104, verb: "POST", status: "201", badge: c, begin: "0.95s" },
		{ y: 140, cy: 162, verb: "PUT", status: "200", badge: "#bf5af2", begin: "1.9s" },
	] as const;

	const cacheArc = "M155 52 C 180 6, 378 6, 426 47";

	return (
		<>
			<defs>
				<radialGradient id="be-glow" cx="48%" cy="50%" r="52%">
					<stop offset="0" stopColor={c} stopOpacity={0.19} />
					<stop offset="0.62" stopColor={c} stopOpacity={0.05} />
					<stop offset="1" stopColor={c} stopOpacity={0} />
				</radialGradient>
				<pattern id="be-grid" width="20" height="20" patternUnits="userSpaceOnUse">
					<path d="M20 0 H0 V20" fill="none" stroke={c} strokeOpacity={0.075} strokeWidth={0.9} />
				</pattern>
				<linearGradient id="be-card" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#ffffff" />
					<stop offset="1" stopColor="#fff7f3" />
				</linearGradient>
				<linearGradient id="be-hot" x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" stopColor="#ffa274" />
					<stop offset="0.5" stopColor={c} />
					<stop offset="1" stopColor="#d94218" />
				</linearGradient>
				<linearGradient id="be-db" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#ffffff" />
					<stop offset="1" stopColor="#ffefe7" />
				</linearGradient>
				<linearGradient id="be-scan" x1="0" y1="0" x2="1" y2="0">
					<stop offset="0" stopColor="#ffffff" stopOpacity={0} />
					<stop offset="0.5" stopColor="#ffffff" stopOpacity={0.95} />
					<stop offset="1" stopColor="#ffffff" stopOpacity={0} />
				</linearGradient>
			</defs>

			<rect x={14} y={4} width={452} height={206} rx={24} fill="url(#be-grid)" />
			<ellipse cx={232} cy={104} rx={198} ry={90} fill="url(#be-glow)" />

			<path d={cacheArc} fill="none" stroke="#30d158" strokeOpacity={0.24} strokeWidth={1.3} strokeDasharray="3 5" strokeLinecap="round" />
			<g opacity={0}>
				<animateMotion path={cacheArc} dur="3.8s" begin="0.4s" repeatCount="indefinite" />
				<animate attributeName="opacity" values="0;0.9;0.9;0" keyTimes="0;0.1;0.9;1" dur="3.8s" begin="0.4s" repeatCount="indefinite" />
				<circle r={4.5} fill="#30d158" fillOpacity={0.28} />
				<circle r={2.2} fill="#30d158" />
			</g>

			<path d="M90 104 L118 104" fill="none" stroke={c} strokeOpacity={0.2} strokeWidth={3.2} strokeLinecap="round" />
			<path className="be-wire" d="M90 104 L118 104" fill="none" stroke={c} strokeOpacity={0.62} strokeWidth={1.5} strokeDasharray="4 6" strokeLinecap="round" />

			{routes.map(({ cy }) => (
				<g key={cy}>
					<path d={`M192 104 C 212 104, 212 ${cy}, 232 ${cy} M356 ${cy} C 374 ${cy}, 376 104, 392 104`} fill="none" stroke={c} strokeOpacity={0.17} strokeWidth={3} strokeLinecap="round" />
					<path className="be-wire" d={`M192 104 C 212 104, 212 ${cy}, 232 ${cy} M356 ${cy} C 374 ${cy}, 376 104, 392 104`} fill="none" stroke={c} strokeOpacity={0.5} strokeWidth={1.4} strokeDasharray="4 7" strokeLinecap="round" />
				</g>
			))}

			{routes.map(({ cy, begin }) => {
				const outPath = `M90 104 L118 104 L192 104 C 212 104, 212 ${cy}, 232 ${cy} L 356 ${cy} C 374 ${cy}, 376 104, 392 104`;
				const backPath = `M392 104 C 376 104, 374 ${cy}, 356 ${cy} L 232 ${cy} C 212 ${cy}, 212 104, 192 104 L 118 104 L 90 104`;
				const t0 = parseFloat(begin);
				const outTail = `${(t0 + 0.07).toFixed(2)}s`;
				const backLead = `${(t0 + 1.42).toFixed(2)}s`;
				const backTail = `${(t0 + 1.49).toFixed(2)}s`;
				return (
					<g key={`flow-${cy}`}>
						<g opacity={0}>
							<animateMotion path={outPath} dur="2.85s" begin={outTail} repeatCount="indefinite" />
							<animate attributeName="opacity" values="0;0.55;0.55;0" keyTimes="0;0.08;0.92;1" dur="2.85s" begin={outTail} repeatCount="indefinite" />
							<circle r={2.3} fill={c} />
						</g>
						<g opacity={0}>
							<animateMotion path={outPath} dur="2.85s" begin={begin} repeatCount="indefinite" />
							<animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.08;0.92;1" dur="2.85s" begin={begin} repeatCount="indefinite" />
							<circle r={7} fill={c} fillOpacity={0.22} />
							<circle r={3.5} fill={ink} />
						</g>
						<g opacity={0}>
							<animateMotion path={backPath} dur="2.85s" begin={backTail} repeatCount="indefinite" />
							<animate attributeName="opacity" values="0;0.5;0.5;0" keyTimes="0;0.08;0.92;1" dur="2.85s" begin={backTail} repeatCount="indefinite" />
							<circle r={2} fill="#30d158" />
						</g>
						<g opacity={0}>
							<animateMotion path={backPath} dur="2.85s" begin={backLead} repeatCount="indefinite" />
							<animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.08;0.92;1" dur="2.85s" begin={backLead} repeatCount="indefinite" />
							<circle r={6.2} fill="#30d158" fillOpacity={0.24} />
							<circle r={3.1} fill="#30d158" />
						</g>
					</g>
				);
			})}

			<g>
				<rect x={20} y={59} width={72} height={94} rx={14} fill={c} fillOpacity={0.09} />
				<rect x={18} y={55} width={72} height={94} rx={14} fill="url(#be-card)" stroke={c} strokeOpacity={0.34} strokeWidth={1.15} />
				<line x1={30} y1={56.1} x2={78} y2={56.1} stroke="#ffffff" strokeOpacity={0.95} strokeWidth={1} />
				{[28, 35, 42].map((x, idx) => (
					<circle key={x} cx={x} cy={65.5} r={2} fill={idx === 0 ? c : ink} fillOpacity={idx === 0 ? 0.85 : 0.2} />
				))}
				<rect x={58} y={60.5} width={24} height={10} rx={5} fill={c} fillOpacity={0.13} />
				<text x={70} y={67.8} textAnchor="middle" fontFamily={mono} fontSize={6.5} fontWeight={700} fill={c}>REQ</text>
				<line x1={19} y1={74} x2={89} y2={74} stroke={c} strokeOpacity={0.13} strokeWidth={1} />

				<rect x={24} y={79} width={60} height={63} rx={8} fill="#fff7f3" stroke={c} strokeOpacity={0.12} strokeWidth={0.9} />
				<text x={29} y={90} fontFamily={mono} fontSize={8.5} fontWeight={700} fill={ink} fillOpacity={0.35}>{"{"}</text>
				<rect x={35} y={94} width={16} height={4.5} rx={2.25} fill={c} fillOpacity={0.82} />
				<rect x={54} y={94} width={22} height={4.5} rx={2.25} fill="#0a84ff" fillOpacity={0.58} />
				<rect x={35} y={104} width={20} height={4.5} rx={2.25} fill={c} fillOpacity={0.62} />
				<rect x={58} y={104} width={16} height={4.5} rx={2.25} fill="#30d158" fillOpacity={0.78} />
				<rect x={35} y={114} width={14} height={4.5} rx={2.25} fill={c} fillOpacity={0.62} />
				<rect x={52} y={114} width={24} height={4.5} rx={2.25} fill="#bf5af2" fillOpacity={0.52} />
				<rect x={35} y={124} width={26} height={4.5} rx={2.25} fill={ink} fillOpacity={0.22} />
				<text x={29} y={138} fontFamily={mono} fontSize={8.5} fontWeight={700} fill={ink} fillOpacity={0.35}>{"}"}</text>
				<circle cx={90} cy={104} r={3.5} fill="#ffffff" stroke={c} strokeWidth={1.6} />
			</g>

			<circle className="be-ring" cx={156} cy={104} r={36} fill="none" stroke={c} strokeWidth={1.4} />
			<circle className="be-spin" cx={156} cy={104} r={43} fill="none" stroke={c} strokeOpacity={0.24} strokeWidth={1.1} strokeDasharray="3 7" />
			<g className="be-hub">
				<rect x={120} y={56} width={74} height={100} rx={18} fill={c} fillOpacity={0.14} />
				<rect x={118} y={52} width={74} height={100} rx={18} fill="url(#be-card)" stroke={c} strokeOpacity={0.44} strokeWidth={1.25} />
				<line x1={132} y1={53.2} x2={178} y2={53.2} stroke="#ffffff" strokeOpacity={0.95} strokeWidth={1} />

				<circle cx={133} cy={63} r={2.4} fill="#30d158" />
				<text x={141} y={65.8} fontFamily={mono} fontSize={7.2} fontWeight={700} letterSpacing={0.6} fill={ink} fillOpacity={0.55}>TLS</text>
				<rect x={165} y={60} width={16} height={6} rx={3} fill={c} fillOpacity={0.16} />

				<rect x={129} y={72} width={52} height={52} rx={14} fill="url(#be-hot)" />
				<line x1={140} y1={73.2} x2={170} y2={73.2} stroke="#ffffff" strokeOpacity={0.52} strokeWidth={1} />
				<path d="M155 81 L169 86.2 V97 C169 106 163 112 155 115.6 C147 112 141 106 141 97 V86.2 Z" fill="#ffffff" fillOpacity={0.2} />
				<rect x={147.5} y={96.5} width={15} height={11.5} rx={3} fill="#ffffff" />
				<path d="M150.5 96.5 v-4 a4.5 4.5 0 0 1 9 0 v4" fill="none" stroke="#ffffff" strokeWidth={2.2} strokeLinecap="round" />
				<circle cx={155} cy={102.2} r={1.8} fill={c} />
				<rect className="be-scan" x={133} y={76} width={44} height={2} rx={1} fill="url(#be-scan)" />

				{[141, 155, 169].map((x, idx) => (
					<circle key={x} className="be-led" style={{ animationDelay: `${idx * 0.42}s` }} cx={x} cy={137} r={3} fill={idx === 1 ? "#30d158" : c} />
				))}
				<circle cx={118} cy={104} r={3.5} fill="#ffffff" stroke={c} strokeWidth={1.6} />
				<circle cx={192} cy={104} r={3.5} fill="#ffffff" stroke={c} strokeWidth={1.6} />
			</g>

			{routes.map(({ y, cy, verb, status, badge }, index) => (
				<g key={verb}>
					<rect x={234} y={y + 3.5} width={124} height={44} rx={12} fill={c} fillOpacity={0.09} />
					<rect x={232} y={y} width={124} height={44} rx={12} fill="url(#be-card)" stroke={c} strokeOpacity={0.32} strokeWidth={1.15} />
					<line x1={244} y1={y + 1.1} x2={344} y2={y + 1.1} stroke="#ffffff" strokeOpacity={0.95} strokeWidth={1} />

					<rect x={241} y={y + 9} width={34} height={15} rx={5.5} fill={badge} fillOpacity={0.14} />
					<text x={258} y={y + 19.2} textAnchor="middle" fontFamily={mono} fontSize={7.8} fontWeight={800} letterSpacing={0.3} fill={badge}>
						{verb}
					</text>

					<text x={281} y={y + 19.2} fontFamily={mono} fontSize={8.2} fontWeight={700} fill={ink} fillOpacity={0.28}>/</text>
					<rect x={288} y={y + 14} width={22} height={4.5} rx={2.25} fill={ink} fillOpacity={0.38} />
					<rect x={313} y={y + 14} width={11} height={4.5} rx={2.25} fill={ink} fillOpacity={0.18} />

					<rect x={328} y={y + 9.5} width={21} height={14} rx={5} fill="#30d158" fillOpacity={0.14} />
					<text x={338.5} y={y + 19} textAnchor="middle" fontFamily={mono} fontSize={7} fontWeight={800} fill="#1b9e3f">{status}</text>

					<rect x={241} y={y + 30} width={96} height={5} rx={2.5} fill={c} fillOpacity={0.13} />
					<rect className="be-exec" style={{ animationDelay: `${index * 0.95}s` }} x={241} y={y + 30} width={96} height={5} rx={2.5} fill={badge} fillOpacity={0.82} />
					<circle className="be-led" style={{ animationDelay: `${index * 0.6}s` }} cx={345} cy={y + 32.5} r={3} fill="#30d158" />

					<circle cx={232} cy={cy} r={3.2} fill="#ffffff" stroke={c} strokeWidth={1.5} />
					<circle cx={356} cy={cy} r={3.2} fill="#ffffff" stroke={c} strokeWidth={1.5} />
				</g>
			))}

			<g>
				<circle className="be-db-ring" cx={426} cy={104} r={32} fill="none" stroke={c} strokeWidth={1.5} />
				<rect x={394} y={51} width={68} height={108} rx={16} fill={c} fillOpacity={0.11} />
				<rect x={392} y={47} width={68} height={108} rx={16} fill="url(#be-db)" stroke={c} strokeOpacity={0.38} strokeWidth={1.2} />
				<line x1={406} y1={48.2} x2={446} y2={48.2} stroke="#ffffff" strokeOpacity={0.95} strokeWidth={1} />

				<ellipse cx={424} cy={67} rx={22} ry={7.2} fill="url(#be-hot)" />
				<path d="M402 67 v18 a22 7.2 0 0 0 44 0 v-18" fill="#ffffff" fillOpacity={0.9} stroke={c} strokeOpacity={0.44} strokeWidth={1.15} />
				<path d="M402 85 v18 a22 7.2 0 0 0 44 0 v-18" fill="#fff6f1" stroke={c} strokeOpacity={0.44} strokeWidth={1.15} />
				<path d="M402 103 v18 a22 7.2 0 0 0 44 0 v-18" fill="#ffece2" stroke={c} strokeOpacity={0.44} strokeWidth={1.15} />
				<ellipse cx={424} cy={67} rx={22} ry={7.2} fill="url(#be-hot)" />
				<ellipse cx={424} cy={65.8} rx={14} ry={3.2} fill="#ffffff" fillOpacity={0.34} />

				<line x1={452} y1={78} x2={452} y2={119} stroke={c} strokeOpacity={0.28} strokeWidth={1.2} />
				{[79, 98, 117].map((y, idx) => (
					<circle key={y} className="be-led" style={{ animationDelay: `${idx * 0.45}s` }} cx={452} cy={y} r={2.5} fill={idx === 0 ? "#30d158" : c} />
				))}

				<rect x={404} y={139} width={44} height={5} rx={2.5} fill={c} fillOpacity={0.14} />
				<rect className="be-exec" style={{ animationDelay: "0.5s" }} x={404} y={139} width={44} height={5} rx={2.5} fill="#30d158" fillOpacity={0.78} />
				<circle cx={392} cy={104} r={3.5} fill="#ffffff" stroke={c} strokeWidth={1.6} />
			</g>
		</>
	);
}

const curves = [
	{ d: "M60 156 C 98 52, 200 56, 250 130", p1: [98, 52], p2: [200, 56] },
	{ d: "M60 156 C 142 152, 168 44, 250 130", p1: [142, 152], p2: [168, 44] },
	{ d: "M60 156 C 94 78, 210 166, 250 130", p1: [94, 78], p2: [210, 166] },
] as const;

function Design() {
	const c = "#bf5af2";
	const times = "0;0.33;0.66;1";
	const splines = "0.45 0 0.2 1;0.45 0 0.2 1;0.45 0 0.2 1";
	const swatches = [
		{ color: "#0a84ff", tint: "#dceeff" },
		{ color: "#ff6b3d", tint: "#ffe3d6" },
		{ color: "#bf5af2", tint: "#efdbff" },
		{ color: "#30d158", tint: "#d8f7e0" },
	];
	const loop = (list: readonly (string | number)[]) => [...list, list[0]].join(";");

	return (
		<>
			<defs>
				<radialGradient id="ds-glow" cx="44%" cy="50%" r="54%">
					<stop offset="0" stopColor={c} stopOpacity={0.2} />
					<stop offset="0.58" stopColor="#0a84ff" stopOpacity={0.06} />
					<stop offset="1" stopColor={c} stopOpacity={0} />
				</radialGradient>
				<pattern id="ds-dots" width="12" height="12" patternUnits="userSpaceOnUse">
					<circle cx={2} cy={2} r={0.85} fill={c} fillOpacity={0.22} />
				</pattern>
				<linearGradient id="ds-stroke" x1="0" y1="0" x2="1" y2="0">
					<stop offset="0" stopColor="#0a84ff" />
					<stop offset="0.5" stopColor={c} />
					<stop offset="1" stopColor="#ff6b3d" />
				</linearGradient>
				<linearGradient id="ds-spectrum" x1="0" y1="0" x2="1" y2="0">
					<stop offset="0" stopColor="#0a84ff" />
					<stop offset="0.34" stopColor={c} />
					<stop offset="0.68" stopColor="#ff6b3d" />
					<stop offset="1" stopColor="#30d158" />
				</linearGradient>
				<linearGradient id="ds-panel" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#ffffff" />
					<stop offset="1" stopColor="#faf5ff" />
				</linearGradient>
			</defs>

			<ellipse cx={238} cy={102} rx={216} ry={94} fill="url(#ds-glow)" />

			<rect x={20} y={14} width={268} height={182} rx={17} fill={c} fillOpacity={0.1} />
			<rect x={18} y={10} width={268} height={182} rx={16} fill="url(#ds-panel)" stroke={c} strokeOpacity={0.32} strokeWidth={1.15} />
			<line x1={34} y1={11.1} x2={270} y2={11.1} stroke="#ffffff" strokeOpacity={0.95} strokeWidth={1} />

			<rect x={32} y={24} width={250} height={164} rx={11} fill="url(#ds-dots)" />

			<line x1={32} y1={24} x2={282} y2={24} stroke={c} strokeOpacity={0.18} strokeWidth={1} />
			<line x1={32} y1={24} x2={32} y2={188} stroke={c} strokeOpacity={0.18} strokeWidth={1} />
			<circle cx={26.5} cy={18.5} r={1.8} fill={c} fillOpacity={0.5} />
			{[48, 68, 88, 108, 128, 148, 168, 188, 208, 228, 248, 268].map((x, idx) => (
				<line key={x} x1={x} y1={idx % 2 === 0 ? 16 : 19} x2={x} y2={24} stroke={c} strokeOpacity={idx % 2 === 0 ? 0.42 : 0.25} strokeWidth={1} />
			))}
			{[40, 60, 80, 100, 120, 140, 160, 180].map((y, idx) => (
				<line key={y} x1={idx % 2 === 0 ? 24 : 27} y1={y} x2={32} y2={y} stroke={c} strokeOpacity={idx % 2 === 0 ? 0.42 : 0.25} strokeWidth={1} />
			))}

			<circle cx={155} cy={108} r={62} fill="none" stroke={c} strokeOpacity={0.1} strokeWidth={1} />
			<circle cx={155} cy={108} r={38} fill="none" stroke="#0a84ff" strokeOpacity={0.11} strokeWidth={1} strokeDasharray="3 4" />
			<line x1={52} y1={164} x2={258} y2={52} stroke={c} strokeOpacity={0.09} strokeWidth={1} />

			<rect className="ds-guide" x={50} y={57} width={210} height={108} rx={3} fill="none" stroke={c} strokeOpacity={0.28} strokeWidth={1} strokeDasharray="4 5" />
			{[
				[47, 54],
				[257, 54],
				[47, 162],
				[257, 162],
			].map(([x, y]) => (
				<rect key={`${x}-${y}`} x={x} y={y} width={6} height={6} rx={1.5} fill="#ffffff" stroke={c} strokeOpacity={0.78} strokeWidth={1.2} />
			))}

			<rect x={204} y={29} width={72} height={20} rx={10} fill="#ffffff" stroke={c} strokeOpacity={0.25} strokeWidth={0.95} />
			<path d={macArrowPath} transform="translate(216.5 34.8) scale(0.46)" fill={ink} fillOpacity={0.46} />
			<circle cx={240} cy={39} r={7.2} fill={c} fillOpacity={0.16} />
			<path d="M240 34.2 L243 39.4 L240 43.2 L237 39.4 Z" fill={c} />
			<circle cx={240} cy={39.2} r={1.1} fill="#ffffff" />
			<circle cx={262} cy={39} r={4.2} fill="none" stroke={ink} strokeOpacity={0.38} strokeWidth={1.3} />

			<line stroke={c} strokeOpacity={0.55} strokeWidth={1.25} x1={60} y1={156} x2={curves[0].p1[0]} y2={curves[0].p1[1]}>
				<animate attributeName="x2" values={loop(curves.map((curve) => curve.p1[0]))} keyTimes={times} calcMode="spline" keySplines={splines} dur="7.5s" repeatCount="indefinite" />
				<animate attributeName="y2" values={loop(curves.map((curve) => curve.p1[1]))} keyTimes={times} calcMode="spline" keySplines={splines} dur="7.5s" repeatCount="indefinite" />
			</line>
			<line stroke={c} strokeOpacity={0.55} strokeWidth={1.25} x1={250} y1={130} x2={curves[0].p2[0]} y2={curves[0].p2[1]}>
				<animate attributeName="x2" values={loop(curves.map((curve) => curve.p2[0]))} keyTimes={times} calcMode="spline" keySplines={splines} dur="7.5s" repeatCount="indefinite" />
				<animate attributeName="y2" values={loop(curves.map((curve) => curve.p2[1]))} keyTimes={times} calcMode="spline" keySplines={splines} dur="7.5s" repeatCount="indefinite" />
			</line>

			<path d={curves[0].d} fill="none" stroke="url(#ds-stroke)" strokeOpacity={0.14} strokeWidth={16} strokeLinecap="round">
				<animate attributeName="d" values={loop(curves.map((curve) => curve.d))} keyTimes={times} calcMode="spline" keySplines={splines} dur="7.5s" repeatCount="indefinite" />
			</path>
			<path d={curves[0].d} fill="none" stroke="url(#ds-stroke)" strokeOpacity={0.26} strokeWidth={9} strokeLinecap="round">
				<animate attributeName="d" values={loop(curves.map((curve) => curve.d))} keyTimes={times} calcMode="spline" keySplines={splines} dur="7.5s" repeatCount="indefinite" />
			</path>
			<path d={curves[0].d} fill="none" stroke="url(#ds-stroke)" strokeWidth={4.6} strokeLinecap="round">
				<animate attributeName="d" values={loop(curves.map((curve) => curve.d))} keyTimes={times} calcMode="spline" keySplines={splines} dur="7.5s" repeatCount="indefinite" />
			</path>
			<path d={curves[0].d} fill="none" stroke="#ffffff" strokeOpacity={0.68} strokeWidth={1.2} strokeLinecap="round">
				<animate attributeName="d" values={loop(curves.map((curve) => curve.d))} keyTimes={times} calcMode="spline" keySplines={splines} dur="7.5s" repeatCount="indefinite" />
			</path>

			{(["p1", "p2"] as const).map((key) => (
				<g key={key}>
					<circle cx={curves[0][key][0]} cy={curves[0][key][1]} r={9.5} fill={c} fillOpacity={0.14}>
						<animate attributeName="cx" values={loop(curves.map((curve) => curve[key][0]))} keyTimes={times} calcMode="spline" keySplines={splines} dur="7.5s" repeatCount="indefinite" />
						<animate attributeName="cy" values={loop(curves.map((curve) => curve[key][1]))} keyTimes={times} calcMode="spline" keySplines={splines} dur="7.5s" repeatCount="indefinite" />
					</circle>
					<circle cx={curves[0][key][0]} cy={curves[0][key][1]} r={4.6} fill="#ffffff" stroke={c} strokeWidth={2}>
						<animate attributeName="cx" values={loop(curves.map((curve) => curve[key][0]))} keyTimes={times} calcMode="spline" keySplines={splines} dur="7.5s" repeatCount="indefinite" />
						<animate attributeName="cy" values={loop(curves.map((curve) => curve[key][1]))} keyTimes={times} calcMode="spline" keySplines={splines} dur="7.5s" repeatCount="indefinite" />
					</circle>
				</g>
			))}

			<g transform={`translate(${curves[0].p1[0] + 5} ${curves[0].p1[1] + 4})`}>
				<animateTransform
					attributeName="transform"
					type="translate"
					values={loop(curves.map((curve) => `${curve.p1[0] + 5} ${curve.p1[1] + 4}`))}
					keyTimes={times}
					calcMode="spline"
					keySplines={splines}
					dur="7.5s"
					repeatCount="indefinite"
				/>
				<MacCursor scale={0.86} />
			</g>

			<rect x={54.5} y={150.5} width={11} height={11} rx={3} fill="#0a84ff" stroke="#ffffff" strokeWidth={1.8} />
			<rect x={244.5} y={124.5} width={11} height={11} rx={3} fill="#ff6b3d" stroke="#ffffff" strokeWidth={1.8} />

			<rect x={40} y={171} width={52} height={14} rx={7} fill="#ffffff" fillOpacity={0.9} stroke={c} strokeOpacity={0.24} strokeWidth={0.9} />
			<circle cx={49} cy={178} r={2.2} fill={c} />
			<text x={55} y={180.5} fontFamily={mono} fontSize={6.8} fontWeight={700} fill={ink} fillOpacity={0.58}>BEZIER</text>

			<rect x={300} y={14} width={162} height={98} rx={16} fill={c} fillOpacity={0.1} />
			<rect x={298} y={10} width={162} height={98} rx={16} fill="url(#ds-panel)" stroke={c} strokeOpacity={0.32} strokeWidth={1.15} />
			<line x1={312} y1={11.1} x2={446} y2={11.1} stroke="#ffffff" strokeOpacity={0.95} strokeWidth={1} />

			<rect x={310} y={19} width={138} height={15} rx={7.5} fill={c} fillOpacity={0.07} />
			<rect x={312.5} y={21} width={44} height={11} rx={5.5} fill="#ffffff" stroke={c} strokeOpacity={0.24} strokeWidth={0.85} />
			<rect x={324} y={25} width={21} height={3} rx={1.5} fill={c} />
			<rect x={370} y={25} width={20} height={3} rx={1.5} fill={ink} fillOpacity={0.24} />
			<rect x={414} y={25} width={20} height={3} rx={1.5} fill={ink} fillOpacity={0.24} />

			<line x1={309} y1={50} x2={449} y2={50} stroke={c} strokeOpacity={0.15} strokeWidth={1} strokeDasharray="2 3" />
			<line x1={309} y1={65} x2={449} y2={65} stroke={c} strokeOpacity={0.14} strokeWidth={1} strokeDasharray="2 3" />
			<line x1={309} y1={91} x2={449} y2={91} stroke={c} strokeOpacity={0.32} strokeWidth={1} />

			<rect x={351} y={50} width={6} height={41} fill={c} fillOpacity={0.12} />
			<line x1={351} y1={50} x2={351} y2={91} stroke={c} strokeOpacity={0.35} strokeWidth={0.8} strokeDasharray="2 2" />
			<line x1={357} y1={50} x2={357} y2={91} stroke={c} strokeOpacity={0.35} strokeWidth={0.8} strokeDasharray="2 2" />

			<text x={314} y={90} fontFamily={font} fontSize={52} fontWeight={820} letterSpacing={-2.5} fill={ink}>
				Aa
				<animate attributeName="fill" values={loop(["#1d1d1f", "#0a84ff", "#bf5af2", "#ff6b3d"])} dur="8s" repeatCount="indefinite" />
			</text>

			<rect x={402} y={53} width={44} height={7} rx={3.5} fill={c} fillOpacity={0.22} />
			<rect x={402} y={65} width={34} height={5.5} rx={2.75} fill={ink} fillOpacity={0.28} />
			<rect x={402} y={75} width={40} height={4.5} rx={2.25} fill={ink} fillOpacity={0.16} />
			<rect x={402} y={84} width={26} height={4} rx={2} fill={ink} fillOpacity={0.12} />

			<rect x={300} y={120} width={162} height={74} rx={16} fill={c} fillOpacity={0.1} />
			<rect x={298} y={116} width={162} height={74} rx={16} fill="url(#ds-panel)" stroke={c} strokeOpacity={0.32} strokeWidth={1.15} />
			<line x1={312} y1={117.1} x2={446} y2={117.1} stroke="#ffffff" strokeOpacity={0.95} strokeWidth={1} />

			<g>
				{swatches.map(({ color, tint }, i) => {
					const cx = 326 + i * 35;
					return (
						<g key={color} className="ds-swatch" style={{ animationDelay: `${i * 2}s` }}>
							<circle cx={cx} cy={140} r={13} fill={tint} stroke={color} strokeOpacity={0.38} strokeWidth={1.1} />
							<circle cx={cx} cy={140} r={8.2} fill={color} />
							<circle cx={cx - 2.6} cy={137.4} r={1.8} fill="#ffffff" fillOpacity={0.72} />
						</g>
					);
				})}
			</g>

			<rect x={312} y={163} width={134} height={8} rx={4} fill="url(#ds-spectrum)" />
			<circle className="ds-thumb" cx={326} cy={167} r={7.2} fill="#ffffff" stroke={c} strokeWidth={2.2} />
			<rect x={312} y={178} width={46} height={4.5} rx={2.25} fill={ink} fillOpacity={0.16} />
			<rect x={408} y={178} width={38} height={4.5} rx={2.25} fill={c} fillOpacity={0.3} />
		</>
	);
}

function Infra() {
	const c = "#30d158";
	const rows = [36, 88, 140];
	const coreCols = [122, 200, 278];
	const scaleX = 368;
	const reconArc = "M84 86 C 122 18, 250 18, 311 36";

	return (
		<>
			<defs>
				<radialGradient id="in-glow" cx="52%" cy="52%" r="54%">
					<stop offset="0" stopColor={c} stopOpacity={0.18} />
					<stop offset="0.65" stopColor={c} stopOpacity={0.05} />
					<stop offset="1" stopColor={c} stopOpacity={0} />
				</radialGradient>
				<pattern id="in-grid" width="18" height="18" patternUnits="userSpaceOnUse">
					<circle cx={2} cy={2} r={0.85} fill={c} fillOpacity={0.2} />
				</pattern>
				<linearGradient id="in-pod" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#ffffff" />
					<stop offset="1" stopColor="#effcf3" />
				</linearGradient>
				<linearGradient id="in-hot" x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" stopColor="#72e890" />
					<stop offset="0.52" stopColor={c} />
					<stop offset="1" stopColor="#189c3b" />
				</linearGradient>
			</defs>

			<rect x={16} y={8} width={448} height={184} rx={20} fill="url(#in-grid)" />
			<ellipse cx={248} cy={102} rx={208} ry={86} fill="url(#in-glow)" />

			<rect x={16} y={8} width={448} height={184} rx={20} fill="none" stroke={c} strokeOpacity={0.3} strokeWidth={1.2} />
			<path d="M16 32 V20 A12 12 0 0 1 28 8 H40 M440 8 H452 A12 12 0 0 1 464 20 V32 M16 168 V180 A12 12 0 0 0 28 192 H40 M440 192 H452 A12 12 0 0 0 464 180 V168" fill="none" stroke={c} strokeOpacity={0.76} strokeWidth={2.2} strokeLinecap="round" />

			<rect x={28} y={15} width={58} height={14} rx={7} fill="#ffffff" fillOpacity={0.85} stroke={c} strokeOpacity={0.28} strokeWidth={0.9} />
			<circle className="in-led" cx={37} cy={22} r={2.5} fill={c} />
			<text x={44} y={24.5} fontFamily={mono} fontSize={6.8} fontWeight={700} letterSpacing={0.4} fill={ink} fillOpacity={0.62}>MESH</text>

			<rect x={358} y={24} width={92} height={162} rx={15} fill={c} fillOpacity={0.055} stroke={c} strokeOpacity={0.36} strokeWidth={1.15} strokeDasharray="5 4" />
			<rect x={378} y={16} width={52} height={14} rx={7} fill="#ffffff" stroke={c} strokeOpacity={0.45} strokeWidth={0.95} />
			<path d="M386 24.5 l2.6 -3 l2.6 3" fill="none" stroke={c} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
			<text x={395} y={25.5} fontFamily={mono} fontSize={6.6} fontWeight={800} letterSpacing={0.4} fill="#189c3b">SCALE</text>

			<path className="in-recon-arc" d={reconArc} fill="none" stroke="#ff9f0a" strokeWidth={1.8} strokeDasharray="4 4" strokeLinecap="round" />

			<path d="M16 108 L40 108" fill="none" stroke={c} strokeOpacity={0.3} strokeWidth={2.6} strokeLinecap="round" />
			<path className="in-wire" d="M16 108 L40 108" fill="none" stroke={c} strokeOpacity={0.7} strokeWidth={1.4} strokeDasharray="3 5" strokeLinecap="round" />

			{rows.map((y) => {
				const cy = y + 20;
				return (
					<g key={y}>
						<path d={`M92 108 C 107 108, 108 ${cy}, 122 ${cy} L 344 ${cy}`} fill="none" stroke={c} strokeOpacity={0.18} strokeWidth={2.8} strokeLinecap="round" />
						<path className="in-wire" d={`M92 108 C 107 108, 108 ${cy}, 122 ${cy} L 344 ${cy}`} fill="none" stroke={c} strokeOpacity={0.54} strokeWidth={1.35} strokeDasharray="4 7" strokeLinecap="round" />
						<path className="in-scale-wire" d={`M344 ${cy} L 368 ${cy}`} fill="none" stroke={c} strokeOpacity={0.5} strokeWidth={1.5} strokeDasharray="3 4" strokeLinecap="round" />
					</g>
				);
			})}

			{rows.map((y, index) => {
				const cy = y + 20;
				const path = `M92 108 C 107 108, 108 ${cy}, 122 ${cy} L 424 ${cy}`;
				const t0 = index * 0.95;
				return (
					<g key={`pk-${y}`}>
						<g opacity={0}>
							<animateMotion path={path} dur="2.9s" begin={`${(t0 + 0.08).toFixed(2)}s`} repeatCount="indefinite" />
							<animate attributeName="opacity" values="0;0.5;0.5;0" keyTimes="0;0.08;0.9;1" dur="2.9s" begin={`${(t0 + 0.08).toFixed(2)}s`} repeatCount="indefinite" />
							<circle r={2.2} fill={c} />
						</g>
						<g opacity={0}>
							<animateMotion path={path} dur="2.9s" begin={`${t0.toFixed(2)}s`} repeatCount="indefinite" />
							<animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.08;0.9;1" dur="2.9s" begin={`${t0.toFixed(2)}s`} repeatCount="indefinite" />
							<circle r={6.5} fill={c} fillOpacity={0.26} />
							<circle r={3.3} fill={ink} />
						</g>
					</g>
				);
			})}

			<g>
				<circle cx={66} cy={108} r={33} fill="none" stroke={c} strokeOpacity={0.2} strokeWidth={1.1} />
				<circle className="in-spin" cx={66} cy={108} r={27} fill="none" stroke={c} strokeOpacity={0.5} strokeWidth={1.35} strokeDasharray="5 6" />
				<circle cx={66} cy={111} r={20} fill={c} fillOpacity={0.18} />
				<circle cx={66} cy={108} r={20} fill="url(#in-hot)" />
				<path d="M55 98 A14 14 0 0 1 77 98" fill="none" stroke="#ffffff" strokeOpacity={0.42} strokeWidth={1.3} strokeLinecap="round" />
				<path d="M56 108 H75 M63 108 C 66 108, 67 101, 74 101 M63 108 C 66 108, 67 115, 74 115" fill="none" stroke="#ffffff" strokeWidth={2.2} strokeLinecap="round" />
				<path d="M72 98.5 L75 101 L72 103.5 M73 105.5 L76 108 L73 110.5 M72 112.5 L75 115 L72 117.5" fill="none" stroke="#ffffff" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
			</g>

			{rows.map((y, r) =>
				[...coreCols, scaleX].map((x, k) => {
					const scaled = k === 3;
					const heal = r === 0 && k === 2;
					const sparkHeights = [
						[6, 10, 8],
						[9, 6, 11],
						[7, 11, 6],
					][(r + k) % 3];
					return (
						<g key={`${r}-${k}`} className={scaled ? "in-scale" : undefined} style={scaled ? { animationDelay: `${r * 0.38}s` } : undefined}>
							{heal && <circle className="in-heal-ring" cx={x + 33} cy={y + 20} r={27} fill="none" stroke={c} strokeWidth={2} />}
							<rect x={x + 2} y={y + 3} width={66} height={40} rx={11} fill={c} fillOpacity={0.1} />
							<rect
								className={heal ? "in-heal" : undefined}
								x={x}
								y={y}
								width={66}
								height={40}
								rx={10.5}
								fill="url(#in-pod)"
								stroke={c}
								strokeWidth={1.35}
								strokeOpacity={0.78}
							/>
							<line x1={x + 10} y1={y + 1.2} x2={x + 56} y2={y + 1.2} stroke="#ffffff" strokeOpacity={0.95} strokeWidth={1} />
							<circle className={heal ? "in-heal-dot" : "in-led"} style={!heal ? { animationDelay: `${(r * 4 + k) * 0.25}s` } : undefined} cx={x + 10.5} cy={y + 11.5} r={3} fill={c} />
							<rect x={x + 17.5} y={y + 9} width={16} height={4.5} rx={2.25} fill={ink} fillOpacity={0.28} />

							{sparkHeights.map((sh, bi) => (
								<rect
									key={bi}
									className={heal ? "in-heal-spark" : "in-spark"}
									style={{ animationDelay: `${(r * 3 + k + bi) * 0.22}s` }}
									x={x + 43 + bi * 5.2}
									y={y + 17 - sh}
									width={3.2}
									height={sh}
									rx={1.6}
									fill={c}
									fillOpacity={0.62}
								/>
							))}

							<rect x={x + 9.5} y={y + 22.5} width={47} height={4.8} rx={2.4} fill={c} fillOpacity={0.16} />
							<rect className={heal ? "in-heal-bar" : "in-load"} style={!heal ? { animationDelay: `${(r * 4 + k) * 0.22}s` } : undefined} x={x + 9.5} y={y + 22.5} width={47} height={4.8} rx={2.4} fill={c} />

							<circle cx={x + 11} cy={y + 33} r={1.6} fill={c} fillOpacity={0.55} />
							<circle cx={x + 16.5} cy={y + 33} r={1.6} fill={c} fillOpacity={0.3} />
							<circle cx={x + 22} cy={y + 33} r={1.6} fill={c} fillOpacity={0.3} />
							<rect x={x + 39} y={y + 31.2} width={17.5} height={3.6} rx={1.8} fill={ink} fillOpacity={0.16} />
						</g>
					);
				}),
			)}
		</>
	);
}

export default function RolePattern({ area }: { area: string }) {
	return (
		<AnimatedSvg viewBox="0 0 480 220">
			{area === "Backend" ? <Backend /> : area === "Design" ? <Design /> : area === "Infra" ? <Infra /> : <Frontend />}
		</AnimatedSvg>
	);
}
