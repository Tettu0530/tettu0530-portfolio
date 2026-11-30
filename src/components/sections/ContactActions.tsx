"use client";

import { useEffect, useRef, useState } from "react";
import { GlassActionButton } from "../liquid-glass/glass-action-button.tsx";
import { GlassSlideToConfirm } from "../liquid-glass/glass-slide-to-confirm.tsx";

export type ContactActionLabels = {
	readonly copyEmail: string;
	readonly copying: string;
	readonly copied: string;
	readonly slideToEmail: string;
	readonly openingMailer: string;
	readonly openedMailer: string;
};

export default function ContactActions({
	email,
	href,
	labels,
}: {
	email: string;
	href: string;
	labels: ContactActionLabels;
}) {
	const host = useRef<HTMLDivElement>(null);
	const [near, setNear] = useState(false);
	const t = labels;

	useEffect(() => {
		const el = host.current;
		if (!el || !("IntersectionObserver" in window)) {
			setNear(true);
			return;
		}
		const observer = new IntersectionObserver(
			([entry]) => setNear(entry.isIntersecting),
			{ rootMargin: "320px 0px" },
		);
		observer.observe(el);
		return () => observer.disconnect();
	}, []);

	return (
		<div ref={host} className="contact-actions">
			<GlassActionButton
				size="lg"
				pendingLabel={t.copying}
				successLabel={t.copied}
				resetAfter={2600}
				onAction={() => navigator.clipboard.writeText(email)}
			>
				{t.copyEmail}
			</GlassActionButton>
			{near ? (
				<GlassSlideToConfirm
					size="lg"
					pendingLabel={t.openingMailer}
					successLabel={t.openedMailer}
					resetAfter={3200}
					fillClassName="bg-neutral-900 text-white"
					onConfirm={() => {
						window.location.href = href;
					}}
				>
					{t.slideToEmail}
				</GlassSlideToConfirm>
			) : (
				<a className="contact-slide-fallback pill pill-link glass" href={href}>
					{t.slideToEmail}
				</a>
			)}
		</div>
	);
}
