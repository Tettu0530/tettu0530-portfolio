"use client";

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { locales } from "../../i18n/config.ts";
import type { Messages } from "../../i18n/messages.ts";
import BrandIcon from "../BrandIcon.tsx";
import GlassSurface from "../GlassSurface.tsx";
import { stepSpring, type Spring } from "../liquid-glass/engine.ts";

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

const COLLAPSED_WIDTH = 48;
const OPEN_SPRING = { omega: 20, zeta: 0.72 };
const CLOSE_SPRING = { omega: 22, zeta: 0.82 };

const TOOL_NAMES = [
	"get_profile",
	"list_projects",
	"get_project",
	"list_skills",
	"get_history",
	"get_contact",
] as const;

const RESOURCE_URIS = [
	"portfolio://profile",
	"portfolio://projects",
	"portfolio://skills",
	"portfolio://history",
	"portfolio://contact",
	"portfolio://{locale}/overview",
] as const;

type Props = {
	endpoint: string;
	labels: Messages["mcp"];
};

export default function HeroMcpButton({ endpoint, labels }: Props) {
	const [hovered, setHovered] = useState(false);
	const [focused, setFocused] = useState(false);
	const [open, setOpen] = useState(false);
	const [closing, setClosing] = useState(false);
	const [setupTab, setSetupTab] = useState<"json" | "cli">("json");
	const [copiedKey, setCopiedKey] = useState<"endpoint" | "snippet" | null>(null);

	const trigger = useRef<HTMLButtonElement>(null);
	const text = useRef<HTMLSpanElement>(null);
	const dialog = useRef<HTMLDialogElement>(null);
	const prevExpanded = useRef(false);
	const widthSpring = useRef<Spring>({ x: COLLAPSED_WIDTH, v: 0 });
	const closeTimer = useRef(0);
	const copyTimer = useRef(0);
	const titleId = useId();
	const t = labels;

	const jsonSnippet = useMemo(
		() =>
			JSON.stringify(
				{
					mcpServers: {
						"tettu0530-portfolio": {
							type: "http",
							url: endpoint,
						},
					},
				},
				null,
				2,
			),
		[endpoint],
	);
	const cliSnippet = `claude mcp add --transport http tettu0530-portfolio ${endpoint}`;

	const expanded = hovered || focused;
	const snippet = setupTab === "json" ? jsonSnippet : cliSnippet;

	useIsomorphicLayoutEffect(() => {
		if (prevExpanded.current === expanded) return;
		prevExpanded.current = expanded;
		const el = trigger.current;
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

	async function copyText(key: "endpoint" | "snippet", value: string) {
		try {
			await navigator.clipboard.writeText(value);
			setCopiedKey(key);
			window.clearTimeout(copyTimer.current);
			copyTimer.current = window.setTimeout(() => setCopiedKey(null), 1800);
		} catch {}
	}

	useEffect(() => {
		const el = dialog.current;
		if (!el) return;
		if (open && !el.open) el.showModal();
	}, [open]);

	useEffect(() => {
		return () => {
			window.clearTimeout(closeTimer.current);
			window.clearTimeout(copyTimer.current);
		};
	}, []);

	return (
		<>
			<button
				ref={trigger}
				type="button"
				className="hero-link hero-link-expand pill pill-link glass"
				data-glass-host=""
				data-expanded={expanded ? "" : undefined}
				aria-haspopup="dialog"
				aria-label={t.openAriaLabel}
				onClick={openModal}
				onPointerEnter={(event) => {
					if (event.pointerType === "mouse") setHovered(true);
				}}
				onPointerLeave={() => setHovered(false)}
				onFocus={() => setFocused(true)}
				onBlur={() => setFocused(false)}
			>
				<GlassSurface live backdrop=".hero-stage" pull={false} />
				<span className="hero-link-inner">
					<span className="hero-link-icon">
						<BrandIcon name="MCP" size={20} />
					</span>
					<span ref={text} className="hero-link-label" aria-hidden={!expanded}>
						{t.buttonLabel}
					</span>
				</span>
			</button>
			<dialog
				ref={dialog}
				className="work-modal mcp-modal"
				data-glass-skip=""
				data-closing={closing ? "" : undefined}
				aria-labelledby={titleId}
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
					<div className="work-modal-card mcp-modal-card">
						<div className="mcp-modal-top">
							<div className="work-modal-head">
								<span className="mcp-modal-badge" aria-hidden="true">
									<BrandIcon name="MCP" size={22} />
								</span>
								<h3 id={titleId}>{t.title}</h3>
							</div>
							<button
								type="button"
								className="mcp-modal-x glass"
								data-glass-host=""
								aria-label={t.close}
								onClick={closeModal}
							>
								<GlassSurface backdrop=".mcp-modal-card" tint={0.6} pull />
								<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" aria-hidden="true" focusable="false">
									<path d="M18.75 5.25 5.25 18.75M5.25 5.25l13.5 13.5" />
								</svg>
							</button>
						</div>

						<div className="mcp-modal-body">
							<p className="mcp-modal-lead">{t.lead}</p>

							<div className="mcp-endpoint-box">
								<div className="mcp-endpoint-meta">
									<span className="mcp-field-label">{t.endpointLabel}</span>
									<code className="mcp-endpoint-url">{endpoint}</code>
								</div>
								<button
									type="button"
									className="mcp-copy-btn"
									onClick={() => copyText("endpoint", endpoint)}
								>
									{copiedKey === "endpoint" ? t.copied : t.copy}
								</button>
							</div>

							<dl className="mcp-meta-grid">
								<div>
									<dt>{t.transportLabel}</dt>
									<dd>Streamable HTTP</dd>
								</div>
								<div>
									<dt>{t.authLabel}</dt>
									<dd>{t.authValue}</dd>
								</div>
								<div>
									<dt>{t.localesLabel}</dt>
									<dd>{locales.join(" · ")}</dd>
								</div>
							</dl>

							<section className="mcp-section">
								<div className="mcp-section-head">
									<h4>{t.setupTitle}</h4>
									<div className="mcp-tab-group" role="tablist" aria-label={t.setupTitle}>
										<button
											type="button"
											role="tab"
											aria-selected={setupTab === "json"}
											className="mcp-tab"
											data-active={setupTab === "json" ? "" : undefined}
											onClick={() => setSetupTab("json")}
										>
											{t.tabJson}
										</button>
										<button
											type="button"
											role="tab"
											aria-selected={setupTab === "cli"}
											className="mcp-tab"
											data-active={setupTab === "cli" ? "" : undefined}
											onClick={() => setSetupTab("cli")}
										>
											{t.tabCli}
										</button>
									</div>
								</div>
								<div className="mcp-code-wrap">
									<pre className="mcp-code">
										<code>{snippet}</code>
									</pre>
									<button
										type="button"
										className="mcp-code-copy"
										onClick={() => copyText("snippet", snippet)}
									>
										{copiedKey === "snippet" ? t.copied : t.copy}
									</button>
								</div>
							</section>

							<section className="mcp-section">
								<h4>{t.toolsTitle}</h4>
								<ul className="mcp-tools-list">
									{TOOL_NAMES.map((name) => (
										<li key={name}>
											<code>{name}</code>
											<span>{t.tools[name]}</span>
										</li>
									))}
								</ul>
							</section>

							<section className="mcp-section">
								<h4>{t.resourcesTitle}</h4>
								<ul className="mcp-resource-list">
									{RESOURCE_URIS.map((uri) => (
										<li key={uri}>
											<code>{uri}</code>
										</li>
									))}
								</ul>
							</section>

							<div className="work-modal-footer">
								<a
									className="work-modal-github"
									href="/api/mcp"
									target="_blank"
									rel="noreferrer"
								>
									<BrandIcon name="MCP" size={17} />
									<span>{t.openSpec}</span>
									<span aria-hidden="true">↗</span>
								</a>
								<button
									type="button"
									className="work-modal-close pill pill-link glass"
									data-glass-host=""
									onClick={closeModal}
								>
									<GlassSurface backdrop=".mcp-modal-card" tint={0.65} pull />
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
