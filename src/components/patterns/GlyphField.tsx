import { profile } from "../../data/portfolio.ts";

const words = [...profile.spokenLanguages.map((entry) => entry.replace(/（.*）/, "")), ...profile.programmingLanguages];
const slots = [
	[4, 6, 7], [58, 4, 9], [30, 30, 5], [74, 36, 7], [6, 62, 8], [48, 64, 6], [78, 76, 6], [22, 84, 7],
] as const;

export default function GlyphField() {
	return (
		<div className="glyph-field" aria-hidden="true">
			{slots.map(([left, top, size], index) => (
				<span key={index} style={{ left: `${left}%`, top: `${top}%`, fontSize: `${size}vw` }}>{words[index % words.length]}</span>
			))}
		</div>
	);
}
