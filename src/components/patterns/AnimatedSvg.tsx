"use client";

import { useEffect, useRef, type ReactNode } from "react";

type Props = {
	children: ReactNode;
	viewBox: string;
	preserveAspectRatio?: string;
	className?: string;
};

export default function AnimatedSvg({ children, viewBox, preserveAspectRatio = "xMidYMin slice", className = "" }: Props) {
	const ref = useRef<SVGSVGElement>(null);

	useEffect(() => {
		const svg = ref.current;
		if (!svg) return;
		const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		if (calm) {
			svg.pauseAnimations();
			svg.classList.add("is-paused");
			return;
		}
		svg.pauseAnimations();
		svg.classList.add("is-paused");
		const observer = new IntersectionObserver(
			([entry]) => {
				if (entry.isIntersecting) {
					svg.dataset.inView = "";
					if (!("tilePaused" in svg.dataset)) {
						svg.unpauseAnimations();
						svg.classList.remove("is-paused");
					}
				} else {
					delete svg.dataset.inView;
					svg.pauseAnimations();
					svg.classList.add("is-paused");
				}
			},
			{ rootMargin: "-30% 0px -30% 0px" },
		);
		observer.observe(svg);
		return () => observer.disconnect();
	}, []);

	return (
		<svg ref={ref} className={`pattern diagram is-paused ${className}`.trim()} viewBox={viewBox} preserveAspectRatio={preserveAspectRatio} aria-hidden="true" focusable="false">
			{children}
		</svg>
	);
}
