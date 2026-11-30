import { getPortfolio } from "../../data/portfolio.ts";
import type { Locale } from "../../i18n/config.ts";
import { getMessages } from "../../i18n/messages.ts";
import GlyphField from "../patterns/GlyphField.tsx";
import ProfileAvatar from "./ProfileAvatar.tsx";

function computeBirth(birthday: string): { year: number; age: number } {
	const [year, month, day] = birthday.slice(0, 10).split("-").map(Number);
	const jst = new Date(Date.now() + 9 * 3600 * 1000);
	let age = jst.getUTCFullYear() - year;
	const nowMonth = jst.getUTCMonth() + 1;
	const nowDay = jst.getUTCDate();
	if (nowMonth < month || (nowMonth === month && nowDay < day)) age -= 1;
	return { year, age };
}

export default function Profile({ locale }: { locale: Locale }) {
	const { profile, experiences, education, awards } = getPortfolio(locale);
	const t = getMessages(locale).profile;
	const { handle, reading, birthday, avatars, affiliations, location, spokenLanguages, activities } = profile;
	const birth = computeBirth(birthday);

	const history = [
		...experiences.map((entry) => ({ kind: "experience", entry }) as const),
		...education.map((entry) => ({ kind: "education", entry }) as const),
	].sort((a, b) => b.entry.period.from - a.entry.period.from);

	return (
		<section id="profile" className="profile section-space" aria-labelledby="profile-title" tabIndex={-1}>
			<GlyphField />
			<div className="section-fade" aria-hidden="true" />
			<div className="chapter-wrap">
				<h2 id="profile-title" className="chapter-title">{t.title}</h2>
				<div className="profile-card reveal">
					<ProfileAvatar avatars={avatars} switchAriaLabel={t.avatarSwitchAriaLabel} />
					<div className="profile-data">
						<div className="profile-identity">
							<h3 className="profile-name">{handle}</h3>
							<span className="profile-reading">{reading}</span>
						</div>
						<dl className="profile-facts">
							<div className="profile-fact-wide">
								<dt>{t.affiliationLabel}</dt>
								<dd>{affiliations.map(({ name }) => name).join(t.listJoiner) || "—"}</dd>
							</div>
							<div>
								<dt>{t.birthLabel}</dt>
								<dd className="profile-fact-num">{t.birthSummary(birth.year, birth.age)}</dd>
							</div>
							<div>
								<dt>{t.locationLabel}</dt>
								<dd>{location.join(t.listJoiner) || "—"}</dd>
							</div>
							<div className="profile-fact-wide">
								<dt>{t.spokenLanguagesLabel}</dt>
								<dd>{spokenLanguages.join(t.listJoiner) || "—"}</dd>
							</div>
							<div className="profile-fact-wide">
								<dt>{t.activitiesLabel}</dt>
								<dd>{activities.join(t.listJoiner) || "—"}</dd>
							</div>
						</dl>
					</div>
				</div>
				<div id="journey" className="profile-history reveal" aria-labelledby="profile-history-title">
					<h3 id="profile-history-title" className="profile-sub-title">{t.historyTitle}</h3>
					<div className="history-card">
						<ol className="history-list">
							{history.map((item) => {
								const { period } = item.entry;
								const title = item.kind === "experience" ? item.entry.title : `${item.entry.school} ${item.entry.faculty}`;
								return (
									<li key={title} data-ongoing={period.to === null ? "" : undefined}>
										<span className="history-dot" aria-hidden="true" />
										<div className="history-row">
											<span className="history-period">{period.from} – {period.to ?? t.present}</span>
											<span className="history-title">{title}</span>
										</div>
									</li>
								);
							})}
						</ol>
					</div>
				</div>
				<div className="profile-awards reveal" aria-labelledby="profile-awards-title">
					<h3 id="profile-awards-title" className="profile-sub-title">{t.awardsTitle}</h3>
					<ul className="awards-grid">
						{awards.map((award) => (
							<li key={`${award.year ?? "none"}-${award.event}-${award.result}`} className="award-card">
								<div className="award-head">
									<span className="award-event">{award.event}</span>
									<span className="award-year">{award.year ?? "—"}</span>
								</div>
								<p className="award-result">
									{award.result}
									{award.footnote && !award.detail && (
										<sup><a className="footnote-ref" href={`#footnote-${award.footnote}`} aria-label={t.footnoteAriaLabel(award.footnote)}>{t.footnoteMark(award.footnote)}</a></sup>
									)}
								</p>
								{award.detail && (
									<p className="award-detail">
										{award.detail}
										{award.footnote && (
											<sup><a className="footnote-ref" href={`#footnote-${award.footnote}`} aria-label={t.footnoteAriaLabel(award.footnote)}>{t.footnoteMark(award.footnote)}</a></sup>
										)}
									</p>
								)}
							</li>
						))}
					</ul>
				</div>
			</div>
		</section>
	);
}
