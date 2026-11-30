import type { CSSProperties } from "react";
import { getPortfolio, stacks } from "../../data/portfolio.ts";
import type { Locale } from "../../i18n/config.ts";
import { getMessages } from "../../i18n/messages.ts";
import { interestToneOf, roleToneOf } from "../palette.ts";
import InterestPattern from "../patterns/InterestPattern.tsx";
import RolePattern from "../patterns/RolePattern.tsx";
import GlassSurface from "../GlassSurface.tsx";
import RoleTile from "./RoleTile.tsx";

export default function About({ locale }: { locale: Locale }) {
	const { profile } = getPortfolio(locale);
	const t = getMessages(locale).about;

	return (
		<section id="about" className="about section-space" aria-labelledby="about-title" tabIndex={-1}>
			<div className="chapter-wrap">
				<h2 id="about-title" className="visually-hidden">{t.title}</h2>
				<ul className="roles">
					{profile.roles.map(({ area, desc, stack, note }) => {
						const techs = stack.map((name) => {
							const item = stacks.find((entry) => entry.name === name);
							return { name, sinceLabel: item?.since ? t.roleSince(item.since) : "—" };
						});
						const footnoteLabels: Record<string, string> = {};
						for (const match of desc.matchAll(/[※*](\d+)/g)) {
							const id = match[1];
							footnoteLabels[id] = t.footnoteAriaLabel(id);
						}
						return (
							<RoleTile
								key={area}
								area={area}
								desc={desc}
								tint={roleToneOf(area).tint}
								techs={techs}
								note={note}
								openAriaLabel={t.roleOpenAriaLabel(area)}
								closeAriaLabel={t.roleCloseAriaLabel(area)}
								noteTitle={t.roleNoteTitle}
								footnoteLabels={footnoteLabels}
							>
								<RolePattern area={area} />
							</RoleTile>
						);
					})}
				</ul>
				<div className="interests-band reveal" aria-labelledby="interests-title">
					<div className="interests-head">
						<h3 id="interests-title" className="interests-title">{t.interestsTitle}</h3>
					</div>
					<ul className="interests-grid">
						{profile.interests.map(({ id, label }) => {
							const tone = interestToneOf(id);
							return (
								<li key={id} className="interest-tile" style={{ "--tint": tone.tint, "--tone": tone.color } as CSSProperties}>
									<InterestPattern interest={id} />
									<div className="interest-card glass" data-glass-host="">
										<GlassSurface backdrop=".interest-tile" tint={0.56} swell={false} />
										<span className="interest-name">{label}</span>
									</div>
								</li>
							);
						})}
					</ul>
				</div>
			</div>
		</section>
	);
}
