"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Locale } from "../i18n/config.ts";
import { GlassTabs } from "./liquid-glass/glass-tabs.tsx";
import { GlassDropdownMenu, GlassDropdownMenuContent, GlassDropdownMenuItem, GlassDropdownMenuTrigger } from "./liquid-glass/glass-dropdown-menu.tsx";
import { GlassMenu, GlassMenuContent, GlassMenuItem, GlassMenuTrigger } from "./liquid-glass/glass-menu.tsx";
import BrandIcon from "./BrandIcon.tsx";
import LanguageSelect from "./LanguageSelect.tsx";
import NavDockGlass from "./NavDockGlass.tsx";
import NavLiveGlass from "./NavLiveGlass.tsx";
import NavMenuTrigger from "./NavMenuTrigger.tsx";

export type NavLinkItem = {
	readonly label: string;
	readonly href: string;
	readonly ariaLabel: string;
};

export type NavLabels = {
	readonly skipToContent: string;
	readonly navAriaLabel: string;
	readonly homeAriaLabel: string;
	readonly tabsAriaLabel: string;
	readonly menuLabel: string;
	readonly linksLabel: string;
	readonly languageAriaLabel: string;
	readonly chapters: readonly { readonly value: string; readonly label: string }[];
};

type Props = {
	locale: Locale;
	handle: string;
	links: readonly NavLinkItem[];
	labels: NavLabels;
};

function HomeIcon() {
	return (
		<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
			<path d="M3 10.5L12 3l9 7.5" />
			<path d="M5.5 9.5V20a1 1 0 0 0 1 1H10v-5.5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1V21h3.5a1 1 0 0 0 1-1V9.5" />
		</svg>
	);
}

function travel(id: string) {
	const target = document.getElementById(id);
	if (!target) return;
	const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	target.scrollIntoView({ behavior: calm ? "auto" : "smooth" });
	target.focus({ preventScroll: true });
}

function open(href: string) {
	if (href.startsWith("mailto:")) window.location.href = href;
	else window.open(href, "_blank", "noopener,noreferrer");
}

export default function Nav({ locale, handle, links, labels }: Props) {
	const [current, setCurrent] = useState("top");
	const [overHero, setOverHero] = useState(true);
	const [menuOpen, setMenuOpen] = useState(false);
	const [linksOpen, setLinksOpen] = useState(false);
	const locked = useRef(false);
	const release = useRef(0);
	const chapters = labels.chapters;

	const go = useCallback((id: string) => {
		setCurrent(id);
		locked.current = true;
		window.clearTimeout(release.current);
		release.current = window.setTimeout(() => {
			locked.current = false;
		}, 1600);
		travel(id);
	}, []);

	useEffect(() => {
		const sections = document.querySelectorAll<HTMLElement>(".portfolio main > section[id]");
		const hero = document.querySelector<HTMLElement>(".hero-stage");
		let frame = 0;

		function update() {
			frame = 0;
			setOverHero(hero ? hero.getBoundingClientRect().bottom > 0 : false);
			if (locked.current) return;
			const marker = window.innerHeight * 0.32;
			let active = "top";
			for (const section of sections) {
				if (section.getBoundingClientRect().top > marker) break;
				active = section.id;
			}
			setCurrent(active);
		}

		function schedule() {
			if (!frame) frame = window.requestAnimationFrame(update);
		}

		function settle() {
			window.clearTimeout(release.current);
			locked.current = false;
			schedule();
		}

		function unlock() {
			if (!locked.current) return;
			settle();
		}

		update();
		window.addEventListener("scrollend", settle);
		window.addEventListener("wheel", unlock, { passive: true });
		window.addEventListener("touchstart", unlock, { passive: true });
		window.addEventListener("scroll", schedule, { passive: true });
		window.addEventListener("resize", schedule);
		return () => {
			window.removeEventListener("scrollend", settle);
			window.removeEventListener("wheel", unlock);
			window.removeEventListener("touchstart", unlock);
			window.removeEventListener("scroll", schedule);
			window.removeEventListener("resize", schedule);
			window.cancelAnimationFrame(frame);
		};
	}, []);

	const atTop = current === "top";

	return (
		<header className="site-header">
			<a className="skip-link" href="#main">{labels.skipToContent}</a>
			<nav className="site-nav" aria-label={labels.navAriaLabel}>
				<a
					className="site-name"
					data-glass-host=""
					href="#top"
					aria-current={atTop ? "location" : undefined}
					onClick={(event) => {
						event.preventDefault();
						go("top");
					}}
				>
					<NavLiveGlass live={overHero} tint={0.72} />
					{handle}
				</a>
				<div className="site-tabs">
					<div className="site-tabs-shell" data-glass-host="" data-dock={atTop ? "apart" : "merged"}>
						<NavDockGlass droplet={atTop ? "apart" : "merged"} live={overHero} tint={0.72} />
						<button
							type="button"
							className="site-home-btn"
							aria-label={labels.homeAriaLabel}
							aria-current={atTop ? "location" : undefined}
							onClick={() => go("top")}
						>
							<span className="site-home-pill" aria-hidden="true" />
							<span className="site-home-icon"><HomeIcon /></span>
						</button>
						<span className="site-tabs-lead" aria-hidden="true">
							<span className="site-tabs-divider" />
						</span>
						<GlassTabs
							aria-label={labels.tabsAriaLabel}
							size="md"
							value={atTop ? null : current}
							onValueChange={go}
							options={chapters}
							className="bg-transparent!"
							highlightClassName="bg-white shadow-xs"
						/>
					</div>
				</div>
				<div className="site-end">
					<LanguageSelect locale={locale} ariaLabel={labels.languageAriaLabel} live={overHero} />
					<span className="site-menu">
						<GlassMenu open={menuOpen} onOpenChange={setMenuOpen}>
							<GlassMenuTrigger asChild>
								<NavMenuTrigger live={overHero} open={menuOpen} className="h-10! px-4! text-[13px]! font-bold">
									{labels.menuLabel}
								</NavMenuTrigger>
							</GlassMenuTrigger>
							<GlassMenuContent align="end">
								{chapters.map(({ value, label }) => (
									<GlassMenuItem key={value} onSelect={() => go(value)}>{label}</GlassMenuItem>
								))}
							</GlassMenuContent>
						</GlassMenu>
					</span>
					<GlassDropdownMenu open={linksOpen} onOpenChange={setLinksOpen}>
						<GlassDropdownMenuTrigger asChild>
							<NavMenuTrigger live={overHero} open={linksOpen} className="h-10! px-4! text-[13px]! font-bold">
								{labels.linksLabel}
							</NavMenuTrigger>
						</GlassDropdownMenuTrigger>
						<GlassDropdownMenuContent align="end">
							{links.map(({ label, href, ariaLabel }) => (
								<GlassDropdownMenuItem key={label} onSelect={() => open(href)} aria-label={ariaLabel}>
									<BrandIcon name={label} size={16} />
									{label}
								</GlassDropdownMenuItem>
							))}
						</GlassDropdownMenuContent>
					</GlassDropdownMenu>
				</div>
			</nav>
		</header>
	);
}
