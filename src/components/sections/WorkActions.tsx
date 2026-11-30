"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import type { Project } from "../../data/portfolio.ts";
import BrandIcon from "../BrandIcon.tsx";
import GlassSurface from "../GlassSurface.tsx";
import TechIcon from "../TechIcon.tsx";
import { stepSpring, type Spring } from "../liquid-glass/engine.ts";

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

const COLLAPSED_WIDTH = 48;
const OPEN_SPRING = { omega: 20, zeta: 0.72 };
const CLOSE_SPRING = { omega: 22, zeta: 0.82 };

export type WorkActionLabels = {
	readonly tryDemo: string;
	readonly tryDemoAriaLabel: string;
	readonly openDemo: string;
	readonly openDemoAriaLabel: string;
	readonly details: string;
	readonly detailsAriaLabel: string;
	readonly viewOnGitHub: string;
	readonly viewOnGitHubAriaLabel: string;
	readonly close: string;
	readonly kindLabel: string;
	readonly kindValue: string;
	readonly statusLabel: string;
	readonly roleLabel: string;
	readonly licenseLabel: string;
	readonly techLabel: string;
};

type Props = {
	project: Project;
	tint: string;
	labels: WorkActionLabels;
};

export default function WorkActions({ project, tint, labels }: Props) {
	const [hovered, setHovered] = useState(false);
	const [focused, setFocused] = useState(false);
	const [open, setOpen] = useState(false);
	const [closing, setClosing] = useState(false);

	const github = useRef<HTMLAnchorElement>(null);
	const label = useRef<HTMLSpanElement>(null);
	const trigger = useRef<HTMLButtonElement>(null);
	const dialog = useRef<HTMLDialogElement>(null);
	const mounted = useRef(false);
	const widthSpring = useRef<Spring>({ x: COLLAPSED_WIDTH, v: 0 });
	const closeTimer = useRef(0);
	const titleId = useId();
	const t = labels;

	const expanded = hovered || focused;

	useIsomorphicLayoutEffect(() => {
		if (!mounted.current) {
			mounted.current = true;
			return;
		}
		const el = github.current;
		const text = label.current;
		if (!el || !text) return;

		const expandedWidth = Math.max(COLLAPSED_WIDTH, Math.ceil(36 + text.offsetWidth));
		const target = expanded ? expandedWidth : COLLAPSED_WIDTH;
		const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

		if (calm) {
			widthSpring.current.x = target;
			widthSpring.current.v = 0;
			el.style.width = expanded ? `${expandedWidth}px` : "";
			el.dispatchEvent(new Event("glass-measure"));
			return;
		}

		let raf = 0;
		let last = 0;

		const tick = (now: number) => {
			const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
			last = now;
			const moving = stepSpring(widthSpring.current, target, expanded ? OPEN_SPRING : CLOSE_SPRING, dt);
			if (moving) raf = window.requestAnimationFrame(tick);

			const w = Math.max(COLLAPSED_WIDTH, widthSpring.current.x);
			el.style.width = `${w.toFixed(2)}px`;
			el.dispatchEvent(new Event("glass-measure"));

			if (!moving) {
				el.style.width = expanded ? `${expandedWidth}px` : "";
				el.dispatchEvent(new Event("glass-measure"));
			}
		};

		raf = window.requestAnimationFrame(tick);
		return () => window.cancelAnimationFrame(raf);
	}, [expanded]);

	function openModal() {
		window.clearTimeout(closeTimer.current);
		setClosing(false);
		setOpen(true);
	}

	function closeModal() {
		const el = dialog.current;
		if (!el || !el.open) {
			setClosing(false);
			setOpen(false);
			return;
		}
		const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		if (calm) {
			el.close();
			setClosing(false);
			setOpen(false);
			trigger.current?.focus({ preventScroll: true });
			return;
		}
		setClosing(true);
		window.clearTimeout(closeTimer.current);
		closeTimer.current = window.setTimeout(() => {
			if (dialog.current?.open) dialog.current.close();
			setClosing(false);
			setOpen(false);
			trigger.current?.focus({ preventScroll: true });
		}, 170);
	}

	useEffect(() => {
		const el = dialog.current;
		if (!el) return;
		if (open && !el.open) el.showModal();
	}, [open]);

	useEffect(() => {
		return () => {
			window.clearTimeout(closeTimer.current);
		};
	}, []);

	return (
		<>
			<div className="work-actions">
				{project.demo && (
					<Link
						href={project.demo.href}
						className="work-demo-btn pill pill-link glass"
						data-glass-host=""
						aria-label={t.tryDemoAriaLabel}
					>
						<GlassSurface backdrop=".work-card" tint={0.65} pull={false} />
						<svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
							<path d="M4.2 2.8a1 1 0 0 1 1.52-.85l7.9 5.2a1 1 0 0 1 0 1.7l-7.9 5.2a1 1 0 0 1-1.52-.85V2.8Z" />
						</svg>
						<span>{t.tryDemo}</span>
					</Link>
				)}
				<button
					ref={trigger}
					type="button"
					className="work-detail-btn pill pill-link glass"
					data-glass-host=""
					aria-haspopup="dialog"
					aria-label={t.detailsAriaLabel}
					onClick={openModal}
				>
					<GlassSurface backdrop=".work-card" tint={0.65} pull={false} />
					{t.details}
				</button>
				<a
					ref={github}
					className="work-github pill pill-link glass"
					data-glass-host=""
					data-expanded={expanded ? "" : undefined}
					href={project.url}
					target="_blank"
					rel="noreferrer"
					aria-label={t.viewOnGitHubAriaLabel}
					onPointerEnter={(event) => {
						if (event.pointerType === "mouse") setHovered(true);
					}}
					onPointerLeave={() => setHovered(false)}
					onFocus={() => setFocused(true)}
					onBlur={() => setFocused(false)}
				>
					<GlassSurface backdrop=".work-card" tint={0.65} pull={false} />
					<span className="work-github-inner">
						<span className="work-github-icon">
							<BrandIcon name="GitHub" size={20} />
						</span>
						<span ref={label} className="work-github-label" aria-hidden={!expanded}>
							{t.viewOnGitHub} <span aria-hidden="true">↗</span>
						</span>
					</span>
				</a>
			</div>
			<dialog
				ref={dialog}
				className="work-modal"
				data-glass-skip=""
				data-closing={closing ? "" : undefined}
				aria-labelledby={titleId}
				style={{ "--tint": tint } as CSSProperties}
				onCancel={(event) => {
					event.preventDefault();
					closeModal();
				}}
				onClick={(event) => {
					if (event.target === dialog.current) closeModal();
				}}
				onAnimationEnd={() => {
					if (!dialog.current || closing) return;
					for (const host of dialog.current.querySelectorAll<HTMLElement>("[data-glass-host]")) {
						host.dispatchEvent(new Event("glass-measure"));
					}
				}}
			>
				{open && (
					<div className="work-modal-card">
						<div className="work-modal-media">
							<button type="button" className="work-modal-x glass" data-glass-host="" aria-label={t.close} onClick={closeModal}>
								<GlassSurface backdrop=".work-modal-card" tint={0.55} pull />
								<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" aria-hidden="true" focusable="false">
									<path d="M18.75 5.25 5.25 18.75M5.25 5.25l13.5 13.5" />
								</svg>
							</button>
							<div className="work-modal-shot">
								<Image
									src={project.image.src}
									alt={project.image.alt}
									width={project.image.width}
									height={project.image.height}
									sizes="(max-width: 760px) 92vw, 680px"
								/>
							</div>
						</div>
						<div className="work-modal-body">
							<div className="work-modal-head">
								{project.icon && (
									<Image
										className="work-modal-icon"
										src={project.icon.src}
										alt=""
										width={project.icon.width}
										height={project.icon.height}
									/>
								)}
								<h3 id={titleId}>{project.title}</h3>
							</div>
							<p className="work-modal-desc">{project.description}</p>
							<dl className="work-modal-meta">
								<div>
									<dt>{t.kindLabel}</dt>
									<dd>{t.kindValue}</dd>
								</div>
								<div>
									<dt>{t.statusLabel}</dt>
									<dd>{project.status ?? "—"}</dd>
								</div>
								<div>
									<dt>{t.roleLabel}</dt>
									<dd>{project.role ?? "—"}</dd>
								</div>
								<div>
									<dt>{t.licenseLabel}</dt>
									<dd>{project.license ?? "—"}</dd>
								</div>
							</dl>
							<section className="work-modal-techs">
								<h4>{t.techLabel}</h4>
								{project.tech.length === 0 ? (
									<p>—</p>
								) : (
									<ul className="work-tech-list">
										{project.tech.map((item) => (
											<li key={item}>
												<TechIcon name={item} size={15} />
												<span>{item}</span>
											</li>
										))}
									</ul>
								)}
							</section>
							<div className="work-modal-footer">
								<div className="work-modal-links">
									{project.demo && (
										<Link
											className="work-modal-demo"
											href={project.demo.href}
											aria-label={t.openDemoAriaLabel}
										>
											<svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
												<path d="M4.2 2.8a1 1 0 0 1 1.52-.85l7.9 5.2a1 1 0 0 1 0 1.7l-7.9 5.2a1 1 0 0 1-1.52-.85V2.8Z" />
											</svg>
											<span>{t.openDemo}</span>
										</Link>
									)}
									<a
										className="work-modal-github"
										href={project.url}
										target="_blank"
										rel="noreferrer"
										aria-label={t.viewOnGitHubAriaLabel}
									>
										<BrandIcon name="GitHub" size={18} />
										<span>{t.viewOnGitHub}</span>
										<span aria-hidden="true">↗</span>
									</a>
								</div>
								<button type="button" className="work-modal-close pill pill-link glass" data-glass-host="" onClick={closeModal}>
									<GlassSurface backdrop=".work-modal-card" tint={0.65} pull />
									{t.close}
								</button>
							</div>
						</div>
					</div>
				)}
			</dialog>
		</>
	);
}
