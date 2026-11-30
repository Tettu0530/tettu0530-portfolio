import { careers, contacts, education, experiences, profile, projects, site, stacks } from "../data/portfolio.ts";
import { careersValue } from "../lib/careers.ts";
import "./careers.css";

export const CAREERS_TITLE = "経歴書";
export const CAREERS_SUBTITLE = "応募先の企業向けに、連絡先・経歴・技術・制作物を1ページにまとめたもの。";

const STACK_GROUPS = [
	{ key: "language", label: "言語" },
	{ key: "framework", label: "フレームワーク" },
	{ key: "infra", label: "インフラ" },
	{ key: "data", label: "データ" },
] as const;

type Row = { label: string; value: string | null; href: string | null; mono: boolean };

const period = (from: number, to: number | null): string => (to === null ? `${from} – 現在` : `${from} – ${to}`);

const ageOn = (now: Date): string => {
	const born = new Date(profile.birthday);
	let years = now.getFullYear() - born.getFullYear();
	const months = now.getMonth() - born.getMonth();
	if (months < 0 || (months === 0 && now.getDate() < born.getDate())) years -= 1;
	return String(years);
};

const hrefFor = (kind: (typeof careers.applicant)[number]["kind"], value: string | null): string | null => {
	if (value === null) return null;
	if (kind === "tel") return `tel:${value.replace(/[^\d+]/g, "")}`;
	if (kind === "mail") return `mailto:${value}`;
	return null;
};

function Value({ row }: { row: Row }) {
	if (row.value === null) {
		return (
			<>
				<span aria-hidden="true">—</span>
				<span className="cr-sr">未記入</span>
			</>
		);
	}
	return row.href === null ? <>{row.value}</> : <a href={row.href}>{row.value}</a>;
}

export default function Careers() {
	const rows: Row[] = [
		...careers.applicant.map((a) => {
			const value = careersValue(a.env);
			return { label: a.label, value, href: hrefFor(a.kind, value), mono: a.kind !== "text" };
		}),
		{ label: "年齢", value: ageOn(new Date()), href: null, mono: true },
		{ label: "所属", value: profile.affiliations.map((a) => `${a.name} ${a.role}`).join(" · "), href: null, mono: false },
		{ label: "言語", value: profile.spokenLanguages.join(" · "), href: null, mono: false },
		{ label: "状態", value: profile.status.availability, href: null, mono: false },
	];
	const absent = rows.some((r) => r.value === null);
	return (
		<main className="cr" id="main">
			<header className="cr-head">
				<h1>
					<span className="cr-handle">{profile.handle}</span>
					{CAREERS_TITLE}
				</h1>
				<p className="cr-lead">
					{profile.title} · {CAREERS_SUBTITLE}
				</p>
			</header>

			<section className="cr-sec" aria-labelledby="cr-applicant">
				<h2 id="cr-applicant">応募者情報</h2>
				<dl className="cr-kv">
					{rows.map((row) => (
						<>
							<dt>{row.label}</dt>
							<dd className={row.mono ? "cr-mono" : undefined}>
								<Value row={row} />
							</dd>
						</>
					))}
				</dl>
				{absent && <p className="cr-note">— は未記入。</p>}
			</section>

			<section className="cr-sec" aria-labelledby="cr-roles">
				<h2 id="cr-roles">担当領域</h2>
				<dl className="cr-kv">
					{profile.roles.map((r) => (
						<>
							<dt className="cr-mono">{r.area}</dt>
							<dd>{r.desc}</dd>
						</>
					))}
				</dl>
				<p className="cr-note">関心: {profile.interests.join(" · ")}</p>
			</section>

			<section className="cr-sec" aria-labelledby="cr-exp">
				<h2 id="cr-exp">経歴</h2>
				{experiences.map((e) => (
					<article key={e.title} className="cr-item">
						<p className="cr-meta cr-mono">
							{period(e.period.from, e.period.to)}
							{e.role ? ` · ${e.role}` : ""}
						</p>
						<h3>{e.title}</h3>
						{e.description && <p>{e.description}</p>}
						{e.tags.length > 0 && <p className="cr-meta cr-mono">{e.tags.join(" · ")}</p>}
					</article>
				))}
			</section>

			<section className="cr-sec" aria-labelledby="cr-works">
				<h2 id="cr-works">制作物</h2>
				{projects.map((p) => (
					<article className="cr-item">
						<h3 className="cr-mono">{p.title}</h3>
						<p className="cr-meta cr-mono">{[p.role, p.status, p.license].filter((v) => v !== undefined).join(" · ")}</p>
						<p>{p.description}</p>
						<p className="cr-meta cr-mono">
							{p.tech.join(" · ")} · <a href={p.url}>{p.url.replace(/^https:\/\//, "")}</a>
						</p>
					</article>
				))}
			</section>

			<section className="cr-sec" aria-labelledby="cr-stack">
				<h2 id="cr-stack">技術スタック</h2>
				<dl className="cr-kv">
					{STACK_GROUPS.map((g) => (
						<>
							<dt>{g.label}</dt>
							<dd className="cr-mono">
								{stacks
									.filter((s) => s.category === g.key)
									.map((s, i) => (
										<>
											{i > 0 && " · "}
											{s.main === true ? <strong>{s.name}</strong> : s.name}
										</>
									))}
							</dd>
						</>
					))}
				</dl>
				<p className="cr-note">太字は主に書いている言語。</p>
			</section>

			<section className="cr-sec" aria-labelledby="cr-edu">
				<h2 id="cr-edu">学歴</h2>
				{education.map((e) => (
					<article className="cr-item">
						<p className="cr-meta cr-mono">{period(e.period.from, e.period.to)}</p>
						<h3>
							{e.school} {e.faculty}
						</h3>
						<p>{e.note}</p>
					</article>
				))}
			</section>

			<section className="cr-sec" aria-labelledby="cr-links">
				<h2 id="cr-links">リンク</h2>
				<dl className="cr-kv">
					<dt>ポートフォリオ</dt>
					<dd className="cr-mono">
						<a href={site.url}>{site.url.replace(/^https:\/\//, "")}</a>
					</dd>
					{contacts.map((c) => (
						<>
							<dt>{c.label}</dt>
							<dd className="cr-mono">
								<a href={c.href}>{c.handle}</a>
							</dd>
						</>
					))}
				</dl>
			</section>
		</main>
	);
}
