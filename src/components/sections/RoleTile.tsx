"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import TechIcon from "../TechIcon.tsx";
import { SPRINGS, stepSpring, type Spring } from "../liquid-glass/engine.ts";
import { GlassButton } from "../liquid-glass/glass-button.tsx";

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

type Tech = { name: string; sinceLabel: string };

type Props = {
	area: string;
	desc: string;
	tint: string;
	techs: readonly Tech[];
	note: string | null;
	openAriaLabel: string;
	closeAriaLabel: string;
	noteTitle: string;
	footnoteLabels: Readonly<Record<string, string>>;
	children: ReactNode;
};

const OPEN_SPRING = { omega: 15, zeta: 0.64 };
const CLOSE_SPRING = SPRINGS.press;

function Mark() {
	return (
		<svg className="role-plus-mark" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" aria-hidden="true" focusable="false">
			<path d="M12 2.5v19M2.5 12h19" />
		</svg>
	);
}

export default function RoleTile({
	area,
	desc,
	tint,
	techs,
	note,
	openAriaLabel,
	closeAriaLabel,
	noteTitle,
	footnoteLabels,
	children,
}: Props) {
	const [open, setOpen] = useState(false);
	const [shown, setShown] = useState(false);
	const tile = useRef<HTMLLIElement>(null);
	const base = useRef<HTMLDivElement>(null);
	const card = useRef<HTMLDivElement>(null);
	const button = useRef<HTMLButtonElement>(null);
	const prevOpen = useRef(open);
	const animating = useRef(false);
	const heightSpring = useRef<Spring>({ x: 0, v: 0 });
	const panel = useId();

	function pauseSvg(paused: boolean) {
		const svg = tile.current?.querySelector<SVGSVGElement>("svg.diagram");
		if (!svg) return;
		if (paused) {
			svg.dataset.tilePaused = "";
			svg.classList.add("is-paused");
			try {
				svg.pauseAnimations();
			} catch {}
		} else {
			delete svg.dataset.tilePaused;
			if (!("inView" in svg.dataset)) return;
			svg.classList.remove("is-paused");
			try {
				svg.unpauseAnimations();
			} catch {}
		}
	}

	function toggle() {
		setOpen((prev) => {
			const next = !prev;
			if (next) setShown(true);
			return next;
		});
	}

	useIsomorphicLayoutEffect(() => {
		if (prevOpen.current === open) return;
		prevOpen.current = open;
		const el = card.current;
		const container = tile.current;
		const rest = base.current;
		if (!el || !container || !rest) return;

		const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		const closedHeight = rest.offsetHeight;
		const openHeight = Math.max(closedHeight, container.clientHeight - 28);
		const maxHeight = Math.max(openHeight, container.clientHeight - 20);
		const target = open ? openHeight : closedHeight;

		if (calm) {
			animating.current = false;
			delete el.dataset.animating;
			el.style.top = "";
			el.style.height = "";
			heightSpring.current.x = target;
			heightSpring.current.v = 0;
			if (open) {
				pauseSvg(true);
			} else {
				setShown(false);
				pauseSvg(false);
			}
			button.current?.dispatchEvent(new Event("glass-measure"));
			button.current?.focus({ preventScroll: true });
			return;
		}

		if (!animating.current) {
			heightSpring.current.x = open ? closedHeight : openHeight;
			heightSpring.current.v = 0;
		}

		animating.current = true;
		el.dataset.animating = "";
		el.style.top = "auto";
		const initial = Math.min(maxHeight, Math.max(closedHeight * 0.85, heightSpring.current.x));
		el.style.height = `${initial.toFixed(2)}px`;

		let raf = 0;
		let last = 0;

		const tick = (now: number) => {
			const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
			last = now;
			const moving = stepSpring(heightSpring.current, target, open ? OPEN_SPRING : CLOSE_SPRING, dt);
			const h = Math.min(maxHeight, Math.max(closedHeight * 0.85, heightSpring.current.x));
			el.style.height = `${h.toFixed(2)}px`;

			if (moving) {
				raf = window.requestAnimationFrame(tick);
				return;
			}

			animating.current = false;
			delete el.dataset.animating;
			el.style.top = "";
			el.style.height = "";
			if (open) {
				pauseSvg(true);
			} else {
				setShown(false);
				pauseSvg(false);
			}
			button.current?.dispatchEvent(new Event("glass-measure"));
			button.current?.focus({ preventScroll: true });
		};

		raf = window.requestAnimationFrame(tick);
		return () => window.cancelAnimationFrame(raf);
	}, [open]);

	useEffect(() => {
		if (!open) return;
		function onKey(event: KeyboardEvent) {
			if (event.key === "Escape") setOpen(false);
		}
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [open]);

	function formatDesc(text: string, interactive: boolean) {
		const parts = text.split(/([※*]\d+)/g);
		if (parts.length === 1) return text;
		return parts.map((part, index) => {
			const match = part.match(/^[※*](\d+)$/);
			if (!match) return part;
			const id = match[1];
			return (
				<sup key={index}>
					{interactive ? (
						<a className="footnote-ref" href={`#footnote-${id}`} aria-label={footnoteLabels[id]}>{part}</a>
					) : (
						<span className="footnote-ref">{part}</span>
					)}
				</sup>
			);
		});
	}

	return (
		<li ref={tile} className="role reveal" style={{ "--tint": tint } as CSSProperties} data-open={open ? "" : undefined}>
			{children}
			<div ref={base} className="role-base" aria-hidden="true">
				<div className="role-lead">
					<h3>{area}</h3>
					<p>{formatDesc(desc, false)}</p>
				</div>
			</div>
			<div id={panel} ref={card} className="role-card" data-open={open ? "" : undefined}>
				<span className="role-plus">
					<GlassButton
						ref={button}
						size="md"
						className="w-10 px-0!"
						pull={false}
						aria-expanded={open}
						aria-controls={panel}
						aria-label={open ? closeAriaLabel : openAriaLabel}
						onClick={toggle}
					>
						<Mark />
					</GlassButton>
				</span>
				<div className="role-body">
					<div className="role-lead">
						<h3>{area}</h3>
						<p>{formatDesc(desc, true)}</p>
					</div>
					{shown && (
						<div className="role-more" data-open={open ? "" : undefined} inert={!open}>
							<section>
								{techs.length === 0 ? (
									<p className="role-empty">—</p>
								) : (
									<ul className="role-techs">
										{techs.map((tech) => (
											<li key={tech.name}>
												<TechIcon name={tech.name} size={16} />
												<strong>{tech.name}</strong>
												<small>{tech.sinceLabel}</small>
											</li>
										))}
									</ul>
								)}
							</section>
							<section>
								<h4>{noteTitle}</h4>
								<p className="role-note">{note ?? "—"}</p>
							</section>
						</div>
					)}
				</div>
			</div>
		</li>
	);
}
