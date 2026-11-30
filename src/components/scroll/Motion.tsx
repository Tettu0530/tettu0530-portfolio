"use client";

import { useEffect } from "react";

export default function Motion() {
	useEffect(() => {
		if (CSS.supports("animation-timeline: view()") || !("IntersectionObserver" in window)) return;
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

		const observer = new IntersectionObserver((entries) => {
			for (const { isIntersecting, target } of entries) {
				if (!isIntersecting) continue;
				target.classList.add("entered");
				observer.unobserve(target);
			}
		}, { threshold: 0.15 });

		for (const target of document.querySelectorAll(".reveal")) observer.observe(target);
		return () => observer.disconnect();
	}, []);

	return null;
}
