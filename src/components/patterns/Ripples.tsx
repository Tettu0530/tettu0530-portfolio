export default function Ripples() {
	return (
		<svg className="pattern" viewBox="0 0 1600 900" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" focusable="false">
			{Array.from({ length: 9 }, (_, index) => (
				<circle key={index} cx={1180} cy={450} r={70 + index * 70} fill="none" stroke="#30d158" strokeOpacity={Math.max(0.1, 0.7 - index * 0.07)} strokeWidth={3} />
			))}
			<circle cx={1180} cy={450} r={22} fill="#30d158" />
		</svg>
	);
}
