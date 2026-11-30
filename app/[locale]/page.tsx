import { notFound } from "next/navigation";
import { GlassEnhancement } from "../../src/components/GlassSurface.tsx";
import Nav from "../../src/components/Nav.tsx";
import Motion from "../../src/components/scroll/Motion.tsx";
import About from "../../src/components/sections/About.tsx";
import Contact from "../../src/components/sections/Contact.tsx";
import Footer from "../../src/components/sections/Footer.tsx";
import Hero from "../../src/components/sections/Hero.tsx";
import Profile from "../../src/components/sections/Profile.tsx";
import Works from "../../src/components/sections/Works.tsx";
import { contacts, profile } from "../../src/data/portfolio.ts";
import { isLocale } from "../../src/i18n/config.ts";
import { getMessages } from "../../src/i18n/messages.ts";
import "../../src/components/sections/portfolio.css";
import "../../src/components/scroll/scroll.css";

export default async function LocalePage({
	params,
}: {
	params: Promise<{ locale: string }>;
}) {
	const { locale } = await params;
	if (!isLocale(locale)) notFound();
	const nav = getMessages(locale).nav;
	const navLinks = contacts.map(({ label, href, handle }) => ({
		label,
		href,
		ariaLabel: nav.openLinkAriaLabel(label, handle),
	}));
	const navLabels = {
		skipToContent: nav.skipToContent,
		navAriaLabel: nav.navAriaLabel,
		homeAriaLabel: nav.homeAriaLabel,
		tabsAriaLabel: nav.tabsAriaLabel,
		menuLabel: nav.menuLabel,
		linksLabel: nav.linksLabel,
		languageAriaLabel: nav.languageAriaLabel,
		chapters: [
			{ value: "about", label: nav.chapters.about },
			{ value: "works", label: nav.chapters.works },
			{ value: "profile", label: nav.chapters.profile },
			{ value: "contact", label: nav.chapters.contact },
		],
	};

	return (
		<GlassEnhancement>
			<div className="portfolio">
				<Nav locale={locale} handle={profile.handle} links={navLinks} labels={navLabels} />
				<main id="main" tabIndex={-1}>
					<Hero locale={locale} />
					<About locale={locale} />
					<Works locale={locale} />
					<Profile locale={locale} />
					<Contact locale={locale} />
				</main>
				<Footer locale={locale} />
				<Motion />
			</div>
		</GlassEnhancement>
	);
}
