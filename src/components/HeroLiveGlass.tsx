"use client";

import { useEffect, useRef } from "react";
import { drawDom } from "./liquid-glass/dom-snapshot.ts";
import {
	DESIGN_HEIGHT,
	PULL,
	SPRINGS,
	clamp,
	cohesionSoftness,
	getGlassEngine,
	lerp,
	rgbCss,
	stepSpring,
	surfaceColorOf,
	type GlassView,
	type Rgb,
	type Spring,
} from "./liquid-glass/engine.ts";
import { GlassStyles } from "./liquid-glass/glass-layer.tsx";
import {
	blitHeroCanvas,
	findDirectHeroCanvas,
	getHeroBackdropVersion,
	pickNavBackdropRoot,
	subscribeHeroBackdrop,
} from "./heroBackdrop.ts";

const PRESS_SCALE = 1.08;
const HOVER_SCALE = 1.04;
const HOVER_GROW = 0.08;
const MAX_GROW_PX = 6;

type Props = {
	tint?: number;
	pull?: boolean;
	swell?: boolean;
};

export default function HeroLiveGlass({ tint = 0.6, pull = true, swell = true }: Props) {
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const tintRef = useRef(tint);
	tintRef.current = tint;
	const pokeRef = useRef<(() => void) | null>(null);

	useEffect(() => {
		pokeRef.current?.();
	}, [tint]);

	useEffect(() => {
		const canvas = canvasRef.current;
		const host = canvas?.parentElement;
		const engine = getGlassEngine();
		if (!canvas || !host || !engine) return;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;

		let w = 0;
		let h = 0;
		let corner: number | null = null;
		let ready = false;
		let pressed = false;
		let hovered = false;
		let surface: Rgb = [1, 1, 1];
		let color: Rgb = [1, 1, 1];
		let unstretched = "";
		let unstretchedAt = "";
		const press: Spring = { x: 0, v: 0 };
		const growX: Spring = { x: 0, v: 0 };
		const growY: Spring = { x: 0, v: 0 };
		const scale: Spring = { x: 1, v: 0 };

		const page = {
			canvas: document.createElement("canvas"),
			ctx: null as CanvasRenderingContext2D | null,
			key: "",
			size: "",
			fill: "",
			at: 0,
			stale: true,
			direct: false,
			heroVer: -1,
			near: undefined as Element[] | undefined,
		};

		const maxScale = () => 1 + (2 * MAX_GROW_PX) / Math.max(w, 1);

		const view: GlassView = {
			canvas,
			ctx,
			dirty: true,
			visible: false,
			button: swell,
			pull: pull && swell,
			grow: 1,
			step: (dt, still) => {
				if (still) {
					press.x = growX.x = growY.x = press.v = growX.v = growY.v = 0;
					scale.x = 1;
					scale.v = 0;
					view.grow = 1;
					return false;
				}
				if (!swell) {
					view.grow = 1;
					return false;
				}
				const hov = hovered ? 1 : 0;
				const down = pressed || view.held === true;
				const target = down ? Math.min(PRESS_SCALE, maxScale()) : hov ? Math.min(HOVER_SCALE, maxScale()) : 1;
				const a = stepSpring(press, down ? 1 : 0, SPRINGS.press, dt);
				const b = stepSpring(growX, hov, SPRINGS.hoverX, dt);
				const c = stepSpring(growY, hov, SPRINGS.hoverY, dt);
				const d = stepSpring(scale, target, SPRINGS.press, dt);
				view.grow = scale.x;
				return a || b || c || d;
			},
			lens: (refresh) => {
				if (refresh || w < 2 || h < 2) {
					w = host.offsetWidth;
					h = host.offsetHeight;
					const rounding = getComputedStyle(host).borderTopLeftRadius;
					const rpx = rounding.endsWith("%") ? (Math.min(w, h) * parseFloat(rounding)) / 100 : parseFloat(rounding) || 0;
					corner = rpx >= Math.min(w, h) / 2 - 0.5 ? null : rpx;
					const s = engine.resolveColor(surfaceColorOf(host.parentElement));
					surface = [s[0], s[1], s[2]];
					const luminance = 0.2126 * surface[0] + 0.7152 * surface[1] + 0.0722 * surface[2];
					color = luminance > 0.5 ? [1, 1, 1] : [0, 0, 0];
					const tone = luminance > 0.5 ? "light" : "dark";
					if (host.dataset.glassTone !== tone) host.dataset.glassTone = tone;
				}
				if (w < 2 || h < 2) return null;

				const p = swell ? clamp(press.x, -0.12, 1.15) : 0;
				const s = swell ? Math.max(0.5, scale.x) : 1;
				const k = swell ? lerp(1, Math.min(PRESS_SCALE, maxScale()), p) / s : 1;
				const grow = swell ? (h * HOVER_GROW) / s : 0;
				const hy = (h / 2) * k + grow * growY.x;
				const reach = (w / 2) * k + grow * growX.x;
				const px = view.pulled?.sx ?? 1;
				const py = view.pulled?.sy ?? 1;
				const most = px === 1 && py === 1 ? 0 : Math.max(w, h) <= PULL.smallUntil ? PULL.smallStretchMax : PULL.stretchMax;
				const melt = swell ? Math.ceil(cohesionSoftness(h) / 4) + 3 : 0;
				const padX = Math.max(8, Math.ceil(reach * (1 + most) - w / 2 + 2), melt);
				const padTop = Math.max(10, Math.ceil(hy * (1 + most) - h / 2 + 2), melt);
				const softly = (swell ? 34 : 34 * 0.6) * 1.5;
				const below = ((swell ? 22 : 22 * 0.5) * 1.6 + softly) / DESIGN_HEIGHT;
				const padBottom = Math.round(h * Math.max(0.8, below + 0.08) + 4);
				const origin = `${padX + w / 2}px ${padTop + h / 2}px`;
				const undo = px === 1 && py === 1 ? "" : `${(1 / px).toFixed(6)} ${(1 / py).toFixed(6)}`;
				if (undo !== unstretched || (undo && origin !== unstretchedAt)) {
					canvas.style.transformOrigin = unstretchedAt = origin;
					canvas.style.scale = unstretched = undo;
				}
				const rect = host.getBoundingClientRect();
				const pc = clamp(p);
				const unit = h / DESIGN_HEIGHT;
				const bevel = lerp(DESIGN_HEIGHT * 0.42, 62, pc);
				const radius = corner === null ? 999 : corner * (hy / (h / 2));

				return {
					left: -padX - host.clientLeft,
					top: -padTop - host.clientTop,
					width: w + 2 * padX,
					height: h + padTop + padBottom,
					unit,
					cx: padX + w / 2,
					cy: padTop + h / 2,
					hx: reach * px,
					hy: hy * py,
					radius,
					bodyX: 0,
					bevel: corner === null ? bevel : Math.min(bevel, (radius / unit) * 1.2),
					band: corner === null ? undefined : bevel * 0.35,
					shadow: 0.12 * lerp(0.55, 1, pc),
					shadowSoftness: 34 * lerp(0.6, 1, pc),
					shadowOffset: 22 * lerp(0.5, 1, pc),
					strength: 1,
					tune: { mirror: 0 },
					color,
					surface,
					edgeClear: 0.2,
					cursorLight: true,
					pointerLight: true,
					refraction: {
						paint: (back) => {
							const lx = rect.left + (rect.width - w) / 2;
							const ly = rect.top + (rect.height - h) / 2;
							const rx = lx - padX;
							const ry = ly - padTop;
							const rw = w + 2 * padX;
							const rh = h + padTop + padBottom;
							const region = { left: rx, top: ry, right: rx + rw, bottom: ry + rh };
							const target = back.canvas;
							const fill = rgbCss(surface);
							const recoloured = fill !== page.fill;
							const sizeKey = `${target.width}:${target.height}:${w}:${h}:${padX}:${padTop}:${padBottom}:${window.devicePixelRatio}`;
							const direct = findDirectHeroCanvas(region, false);
							if (direct) {
								const heroVer = getHeroBackdropVersion();
								const key = `${sizeKey}:${Math.round((rx - direct.rect.left) * 2)}:${Math.round((ry - direct.rect.top) * 2)}`;
								if (
									!page.stale &&
									!recoloured &&
									page.direct &&
									page.size === sizeKey &&
									page.key === key &&
									page.heroVer === heroVer
								) {
									return false;
								}
								page.stale = false;
								page.direct = true;
								page.fill = fill;
								page.size = sizeKey;
								page.key = key;
								page.heroVer = heroVer;
								blitHeroCanvas(back, direct.canvas, direct.rect, rx, ry, rw, rh);
								return true;
							}

							if (page.near !== view.near) {
								page.near = view.near;
								page.stale = true;
							}
							const key = `${sizeKey}:${Math.round(lx * 2)}:${Math.round(ly * 2)}:${Math.round(scrollX)}:${Math.round(scrollY)}`;
							const now = performance.now();
							if (!page.ctx) page.ctx = page.canvas.getContext("2d");
							const again =
								!!page.ctx &&
								(page.stale || page.direct || key !== page.key || now - page.at > 34);
							if (!again && !recoloured && page.size === sizeKey) {
								return false;
							}
							page.fill = fill;
							back.translate(padX, padTop);
							back.fillStyle = fill;
							back.fillRect(-padX, -padTop, rw, rh);
							if (page.ctx && again) {
								page.stale = false;
								page.direct = false;
								page.key = key;
								page.size = sizeKey;
								page.at = now;
								if (page.canvas.width !== target.width || page.canvas.height !== target.height) {
									page.canvas.width = target.width;
									page.canvas.height = target.height;
								}
								const pc2 = page.ctx;
								pc2.setTransform(1, 0, 0, 1, 0, 0);
								pc2.clearRect(0, 0, target.width, target.height);
								pc2.setTransform(back.getTransform());
								drawDom(pc2, pickNavBackdropRoot(region), {
									origin: { left: lx, top: ly },
									region,
									skip: (el) => el === host || el.hasAttribute("data-glass-skip") || !!view.near?.includes(el),
									onStale: () => {
										page.stale = true;
										view.dirty = true;
										engine.wake();
									},
								});
							}
							back.save();
							back.setTransform(1, 0, 0, 1, 0, 0);
							back.drawImage(page.canvas, 0, 0);
							back.restore();
							return true;
						},
						refract: lerp(44, 37, pc),
						magnify: 0,
						dispersion: 0.12,
						blurCenter: 0.35,
						blurEdge: 2.2,
						frost: clamp(tintRef.current),
						blur: 0,
					},
					screenX: rect.left + rect.width / 2,
					screenY: rect.top + rect.height / 2,
					scale: rect.width / Math.max(w * px, 1e-3),
				};
			},
			drawn: () => {
				if (ready) return;
				ready = true;
				host.dataset.glassReady = "";
			},
			lost: () => {
				ready = false;
				delete host.dataset.glassReady;
				view.grow = 1;
			},
		};

		const isDisabled = () => host.matches(":disabled, [aria-disabled='true']");
		const dirty = () => {
			view.dirty = true;
			engine.wake();
		};
		pokeRef.current = dirty;

		const unsubscribeHero = subscribeHeroBackdrop(() => {
			if (!view.visible) return;
			view.repaint = true;
			engine.wake();
		});

		const onDown = () => {
			if (!swell || isDisabled()) return;
			pressed = true;
			engine.wake();
		};
		const onUp = () => {
			pressed = false;
			engine.wake();
		};
		const onEnter = (event: PointerEvent) => {
			if (!swell || event.pointerType !== "mouse" || isDisabled()) return;
			hovered = true;
			dirty();
		};
		const onLeave = () => {
			pressed = false;
			hovered = false;
			dirty();
		};

		host.addEventListener("pointerdown", onDown);
		host.addEventListener("pointerup", onUp);
		host.addEventListener("pointercancel", onUp);
		host.addEventListener("pointerenter", onEnter);
		host.addEventListener("pointerleave", onLeave);
		host.addEventListener("glass-measure", dirty);

		const io = new IntersectionObserver(([entry]) => {
			view.visible = entry.isIntersecting;
			if (view.visible) dirty();
		});
		io.observe(host);

		const ro = new ResizeObserver(dirty);
		ro.observe(host);

		engine.add(view);
		return () => {
			unsubscribeHero();
			pokeRef.current = null;
			io.disconnect();
			ro.disconnect();
			host.removeEventListener("glass-measure", dirty);
			host.removeEventListener("pointerdown", onDown);
			host.removeEventListener("pointerup", onUp);
			host.removeEventListener("pointercancel", onUp);
			host.removeEventListener("pointerenter", onEnter);
			host.removeEventListener("pointerleave", onLeave);
			engine.remove(view);
			ctx.clearRect(0, 0, canvas.width, canvas.height);
			if (ready) delete host.dataset.glassReady;
			delete host.dataset.glassTone;
			canvas.style.scale = "";
		};
	}, [pull, swell]);

	return (
		<>
			<GlassStyles />
			<canvas
				ref={canvasRef}
				aria-hidden="true"
				style={{ position: "absolute", zIndex: -1, maxWidth: "none", pointerEvents: "none", width: 0, height: 0 }}
			/>
		</>
	);
}
