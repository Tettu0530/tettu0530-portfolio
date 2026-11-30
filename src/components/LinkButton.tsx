"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import BrandIcon from "./BrandIcon.tsx";
import GlassSurface from "./GlassSurface.tsx";
import { stepSpring, type Spring } from "./liquid-glass/engine.ts";

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

const COLLAPSED_WIDTH = 48;
const OPEN_SPRING = { omega: 20, zeta: 0.72 };
const CLOSE_SPRING = { omega: 22, zeta: 0.82 };

type Props = {
	href: string;
	label: string;
	mark: string;
	external?: boolean;
	ariaLabel?: string;
	brand?: string;
	live?: boolean;
	backdrop?: string;
	expandOnHover?: boolean;
};

export default function LinkButton({
	href,
	label,
	mark,
	external = false,
	ariaLabel,
	brand,
	live = false,
	backdrop,
	expandOnHover = false,
}: Props) {
	const [hovered, setHovered] = useState(false);
	const [focused, setFocused] = useState(false);
	const anchor = useRef<HTMLAnchorElement>(null);
	const text = useRef<HTMLSpanElement>(null);
	const expanded = expandOnHover && (hovered || focused);
	const prevExpanded = useRef(expanded);
	const widthSpring = useRef<Spring>({ x: COLLAPSED_WIDTH, v: 0 });

	useIsomorphicLayoutEffect(() => {
		if (!expandOnHover) return;
		if (prevExpanded.current === expanded) return;
		prevExpanded.current = expanded;
		const el = anchor.current;
		const labelEl = text.current;
		if (!el || !labelEl) return;

		const expandedWidth = Math.max(COLLAPSED_WIDTH, Math.ceil(34 + labelEl.offsetWidth));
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
	}, [expandOnHover, expanded]);

	if (expandOnHover && brand) {
		return (
			<a
				ref={anchor}
				className="hero-link hero-link-expand pill pill-link glass"
				data-glass-host=""
				data-expanded={expanded ? "" : undefined}
				href={href}
				aria-label={ariaLabel}
				{...(external ? { target: "_blank", rel: "noreferrer" } : null)}
				onPointerEnter={(event) => {
					if (event.pointerType === "mouse") setHovered(true);
				}}
				onPointerLeave={() => setHovered(false)}
				onFocus={() => setFocused(true)}
				onBlur={() => setFocused(false)}
			>
				<GlassSurface live={live} backdrop={backdrop} pull={false} />
				<span className="hero-link-inner">
					<span className="hero-link-icon">
						<BrandIcon name={brand} size={20} />
					</span>
					<span ref={text} className="hero-link-label" aria-hidden={!expanded}>
						{label} <span aria-hidden="true">{mark}</span>
					</span>
				</span>
			</a>
		);
	}

	return (
		<a
			className="hero-link pill pill-link glass"
			data-glass-host=""
			href={href}
			aria-label={ariaLabel}
			{...(external ? { target: "_blank", rel: "noreferrer" } : null)}
		>
			<GlassSurface live={live} backdrop={backdrop} pull />
			{brand && <BrandIcon name={brand} />}
			{label}
			<span aria-hidden="true">{mark}</span>
		</a>
	);
}
