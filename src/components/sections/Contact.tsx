import { contacts, getPortfolio } from "../../data/portfolio.ts";
import type { Locale } from "../../i18n/config.ts";
import { getMessages } from "../../i18n/messages.ts";
import BrandIcon from "../BrandIcon.tsx";
import GlassSurface from "../GlassSurface.tsx";
import Ripples from "../patterns/Ripples.tsx";
import ContactActions from "./ContactActions.tsx";

const email = contacts.find(({ label }) => label === "Email");

export default function Contact({ locale }: { locale: Locale }) {
	const { profile } = getPortfolio(locale);
	const t = getMessages(locale).contact;

	return (
		<section id="contact" className="contact" aria-labelledby="contact-title" tabIndex={-1}>
			<Ripples />
			<div className="section-fade" aria-hidden="true" />
			<div className="chapter-wrap contact-layout">
				<div className="contact-heading">
					<h2 id="contact-title" className="chapter-title">{t.title}</h2>
					<div className="contact-status">
						<span className="pill glass" data-glass-host="">
							<GlassSurface backdrop=".contact" tint={0.6} swell={false} />
							<i aria-hidden="true" />{profile.status.availability}
						</span>
					</div>
				</div>
				<div className="contact-body">
				<ul className="contact-list">
					{contacts.map(({ label, handle, href }) => (
						<li key={label}>
							<a className="contact-row glass" data-glass-host="" href={href}>
								<GlassSurface backdrop=".contact" tint={0.6} />
								<span className="contact-label"><BrandIcon name={label} size={26} /><span><strong>{label}</strong><small>{handle}</small></span></span>
								<span className="contact-arrow" aria-hidden="true">↗</span>
							</a>
						</li>
					))}
				</ul>
				{email && (
					<ContactActions
						email={email.handle}
						href={email.href}
						labels={{
							copyEmail: t.copyEmail,
							copying: t.copying,
							copied: t.copied,
							slideToEmail: t.slideToEmail,
							openingMailer: t.openingMailer,
							openedMailer: t.openedMailer,
						}}
					/>
				)}
				</div>
			</div>
		</section>
	);
}
