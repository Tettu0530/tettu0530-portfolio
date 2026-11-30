import { contacts, getPortfolio, site } from "../../data/portfolio.ts";
import type { Locale } from "../../i18n/config.ts";
import { getMessages } from "../../i18n/messages.ts";
import LinkButton from "../LinkButton.tsx";
import HeroCanvas from "../patterns/HeroCanvas.tsx";
import HeroMcpButton from "./HeroMcpButton.tsx";

const social = contacts.filter(({ label }) => label === "GitHub" || label === "X");

export default function Hero({ locale }: { locale: Locale }) {
	const { profile, footnotes } = getPortfolio(locale);
	const messages = getMessages(locale);
	const t = messages.hero;
	const firstFootnote = footnotes[0];
	const canvasFootnote = firstFootnote
		? {
				id: firstFootnote.id,
				mark: firstFootnote.mark,
				ariaLabel: t.footnoteAriaLabel(firstFootnote.id),
			}
		: null;
	const canvasLabels = {
		toPrismAriaLabel: t.switchSceneAriaLabel(t.sceneLabels.prism),
		toPrismTitle: t.switchSceneTitle(t.sceneLabels.prism),
		toRibbonAriaLabel: t.switchSceneAriaLabel(t.sceneLabels.ribbon),
		toRibbonTitle: t.switchSceneTitle(t.sceneLabels.ribbon),
	};

	return (
		<section id="top" className="hero" aria-labelledby="hero-title" tabIndex={-1}>
			<div className="hero-stage">
				<HeroCanvas footnote={canvasFootnote} labels={canvasLabels} />
				<div className="hero-heading">
					<h1 id="hero-title">{profile.handle}</h1>
					<p className="hero-title">{profile.title}</p>
					<div className="hero-actions">
						<LinkButton href="#about" label={t.exploreAreas} mark="↓" live backdrop=".hero-stage" />
						{social.map(({ label, href, handle }) => (
							<LinkButton
								key={label}
								href={href}
								label={label}
								brand={label}
								mark="↗"
								external
								live
								backdrop=".hero-stage"
								expandOnHover
								ariaLabel={t.openSocialAriaLabel(label, handle)}
							/>
						))}
						<HeroMcpButton endpoint={`${site.url}/api/mcp`} labels={messages.mcp} />
					</div>
				</div>
			</div>
		</section>
	);
}
