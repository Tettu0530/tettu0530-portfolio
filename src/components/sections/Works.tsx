import Image from "next/image";
import type { CSSProperties } from "react";
import { getPortfolio } from "../../data/portfolio.ts";
import type { Locale } from "../../i18n/config.ts";
import { getMessages } from "../../i18n/messages.ts";
import { toneOf } from "../palette.ts";
import WorkActions from "./WorkActions.tsx";

export default function Works({ locale }: { locale: Locale }) {
	const { projects } = getPortfolio(locale);
	const t = getMessages(locale).works;

	return (
		<section id="works" className="works section-space" aria-labelledby="works-title" tabIndex={-1}>
			<div className="chapter-wrap works-heading">
				<h2 id="works-title" className="chapter-title">{t.title}</h2>
				<a className="text-link" href="#profile">{t.toProfile} <span aria-hidden="true">↓</span></a>
			</div>
			<div className="chapter-wrap works-list">
				{projects.map((project) => {
					const tone = toneOf(project.id);
					const actionLabels = {
						tryDemo: t.tryDemo,
						tryDemoAriaLabel: t.tryDemoAriaLabel(project.title),
						openDemo: t.openDemo,
						openDemoAriaLabel: t.openDemoAriaLabel(project.title),
						details: t.details,
						detailsAriaLabel: t.detailsAriaLabel(project.title),
						viewOnGitHub: t.viewOnGitHub,
						viewOnGitHubAriaLabel: t.viewOnGitHubAriaLabel(project.title),
						close: t.close,
						kindLabel: t.kindLabel,
						kindValue: project.kind === "oss" ? t.kindOss : t.kindPersonal,
						statusLabel: t.statusLabel,
						roleLabel: t.roleLabel,
						licenseLabel: t.licenseLabel,
						techLabel: t.techLabel,
					};
					return (
						<article className="work reveal" key={project.id} aria-labelledby={`work-${project.id}`} style={{ "--tint": tone.tint, "--tone": tone.color, "--deep": tone.ink } as CSSProperties}>
							<div className="work-shot">
								<Image src={project.image.src} alt={project.image.alt} width={project.image.width} height={project.image.height} sizes="(max-width: 760px) 92vw, 740px" />
							</div>
							<div className="work-card">
								<div className="work-head">
									{project.icon && <Image className="work-icon" src={project.icon.src} alt="" width={project.icon.width} height={project.icon.height} />}
									<h3 id={`work-${project.id}`}>{project.title}</h3>
								</div>
								<p>{project.summary}</p>
								<WorkActions project={project} tint={tone.tint} labels={actionLabels} />
								<noscript>
									<details className="disclosure">
										<summary className="pill glass">{t.details}</summary>
										{project.remainder && <p>{project.remainder}</p>}
										<dl className="data-list">
											<div><dt>{t.kindLabel}</dt><dd>{project.kind === "oss" ? t.kindOss : t.kindPersonal}</dd></div>
											<div><dt>{t.statusLabel}</dt><dd>{project.status ?? "—"}</dd></div>
											<div><dt>{t.roleLabel}</dt><dd>{project.role ?? "—"}</dd></div>
											<div><dt>{t.licenseLabel}</dt><dd>{project.license ?? "—"}</dd></div>
											<div><dt>{t.techLabel}</dt><dd>{project.tech.join(t.techJoiner) || "—"}</dd></div>
										</dl>
									</details>
								</noscript>
							</div>
						</article>
					);
				})}
			</div>
		</section>
	);
}
