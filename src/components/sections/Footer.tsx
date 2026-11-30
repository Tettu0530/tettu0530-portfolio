import { getPortfolio, site } from "../../data/portfolio.ts";
import { localeOptions, localePath, type Locale } from "../../i18n/config.ts";
import { getMessages } from "../../i18n/messages.ts";

export default function Footer({ locale }: { locale: Locale }) {
	const { footnotes, profile } = getPortfolio(locale);
	const t = getMessages(locale).footer;
	const otherLocales = localeOptions.filter((option) => option.value !== locale);

	return (
		<footer className="site-footer">
			<div className="chapter-wrap">
				{footnotes.length > 0 && (
					<ul className="footer-notes" aria-label={t.notesAriaLabel}>
						{footnotes.map(({ id, mark, text }) => (
							<li key={id} id={`footnote-${id}`}>
								<span className="footer-note-mark">{mark}</span>
								<span>{text ?? "—"}</span>
							</li>
						))}
					</ul>
				)}
				<div className="footer-layout">
					<p>©︎ {site.copyrightYear} {profile.handle}</p>
					<a href="/third-party.txt">{t.credits}</a>
					<a href="/api/mcp">MCP</a>
					<noscript>
						{otherLocales.map((option) => (
							<a key={option.value} href={localePath(option.value)}>{option.label}</a>
						))}
					</noscript>
					<a className="footer-top" href="#top">{t.backToTop} <span aria-hidden="true">↑</span></a>
				</div>
			</div>
		</footer>
	);
}
