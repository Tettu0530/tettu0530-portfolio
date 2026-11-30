"use client";

import { useEffect, useRef } from "react";
import { drawDom } from "./liquid-glass/dom-snapshot.ts";
import {
	DESIGN_HEIGHT,
	SPRINGS,
	clamp,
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
import { useGlassEnabled } from "./GlassSurface.tsx";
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
	live?: boolean;
	active?: boolean;
	tint?: number;
	swell?: boolean;
	managesHost?: boolean;
};

export default function NavLiveGlass({
	live = false,
	active = true,
	tint = 0.72,
	swell = true,
	managesHost = true,
}: Props) {
	const enabled = useGlassEnabled();
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const liveRef = useRef(live);
	liveRef.current = live;
	const activeRef = useRef(active);
	activeRef.current = active;
	const tintRef = useRef(tint);
	tintRef.current = tint;
	const pokeRef = useRef<(() => void) | null>(null);
	const syncCoverRef = useRef<((on: boolean) => void) | null>(null);

	useEffect(() => {
		syncCoverRef.current?.(active);
		if (active) pokeRef.current?.();
	}, [live, active, tint]);

	useEffect(() => {
		if (!enabled) return;
		const canvas = canvasRef.current;
		const host = canvas?.parentElement;
		const engine = getGlassEngine();
		if (!canvas || !host || !engine) return;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;

		let w = 0;
		let h = 0;
		let ready = false;
		let pressed = false;
		let hovered = false;
		let surface: Rgb = [1, 1, 1];
		let color: Rgb = [1, 1, 1];
		const press: Spring = { x: 0, v: 0 };
		const growX: Spring = { x: 0, v: 0 };
		const growY: Spring = { x: 0, v: 0 };
		const scale: Spring = { x: 1, v: 0 };

		const page = {
			canvas: document.createElement("canvas"),
			ctx: null as CanvasRenderingContext2D | null,
			key: "",
			fill: "",
			at: 0,
			stale: true,
			size: "",
			lx: 0,
			ly: 0,
			sx: 0,
			sy: 0,
			rigid: false,
			pinned: [] as Element[],
			direct: false,
			heroVer: -1,
		};

		const maxScale = () => 1 + (2 * MAX_GROW_PX) / Math.max(w, 1);

		const view: GlassView = {
			canvas,
			ctx,
			dirty: true,
			visible: false,
			button: false,
			pull: false,
			grow: 1,
			step: (dt, still) => {
				if (!activeRef.current) return false;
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
				const down = pressed;
				const target = down ? Math.min(PRESS_SCALE, maxScale()) : hov ? Math.min(HOVER_SCALE, maxScale()) : 1;
				const a = stepSpring(press, down ? 1 : 0, SPRINGS.press, dt);
				const b = stepSpring(growX, hov, SPRINGS.hoverX, dt);
				const c = stepSpring(growY, hov, SPRINGS.hoverY, dt);
				const d = stepSpring(scale, target, SPRINGS.press, dt);
				view.grow = scale.x;
				return a || b || c || d;
			},
			lens: (refresh) => {
				if (!activeRef.current) return null;
				if (refresh || w < 2 || h < 2) {
					w = host.offsetWidth;
					h = host.offsetHeight;
					const s = engine.resolveColor(surfaceColorOf(host.parentElement));
					surface = [s[0], s[1], s[2]];
					const luminance = 0.2126 * surface[0] + 0.7152 * surface[1] + 0.0722 * surface[2];
					color = luminance > 0.5 ? [1, 1, 1] : [0, 0, 0];
					if (managesHost) host.dataset.glassTone = luminance > 0.5 ? "light" : "dark";
				}
				if (w < 2 || h < 2) return null;

				const p = swell ? clamp(press.x, -0.12, 1.15) : 0;
				const s = swell ? Math.max(0.5, scale.x) : 1;
				const k = swell ? lerp(1, Math.min(PRESS_SCALE, maxScale()), p) / s : 1;
				const grow = swell ? (h * HOVER_GROW) / s : 0;
				const hx = (w / 2) * k + grow * growX.x;
				const hy = (h / 2) * k + grow * growY.x;
				const padX = Math.max(10, Math.ceil(hx - w / 2 + 4));
				const padTop = Math.max(10, Math.ceil(hy - h / 2 + 4));
				const padBottom = Math.round(h * 0.8 + 4);
				const rect = host.getBoundingClientRect();
				const pc = clamp(p);
				const unit = h / DESIGN_HEIGHT;
				const bevel = lerp(DESIGN_HEIGHT * 0.42, 62, pc);

				return {
					left: -padX - host.clientLeft,
					top: -padTop - host.clientTop,
					width: w + 2 * padX,
					height: h + padTop + padBottom,
					unit,
					cx: padX + w / 2,
					cy: padTop + h / 2,
					hx,
					hy,
					radius: 999,
					bodyX: 0,
					bevel,
					shadow: 0.12 * lerp(0.55, 1, pc),
					shadowSoftness: 34 * lerp(0.6, 1, pc),
					shadowOffset: 22 * lerp(0.5, 1, pc),
					strength: 1,
					tune: { mirror: 0 },
					color,
					surface,
					edgeClear: 0.2,
					cursorLight: true,
					pointerLight: swell,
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
							const isLive = liveRef.current;
							const direct = isLive ? findDirectHeroCanvas(region, true) : null;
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

							const key = `${sizeKey}:${Math.round(lx * 2)}:${Math.round(ly * 2)}:${Math.round(scrollX)}:${Math.round(scrollY)}`;
							const now = performance.now();
							if (!page.ctx) page.ctx = page.canvas.getContext("2d");
							const rides =
								!isLive &&
								!page.direct &&
								page.rigid &&
								page.size === sizeKey &&
								Math.abs(lx - page.lx + scrollX - page.sx) < 0.05 &&
								Math.abs(ly - page.ly + scrollY - page.sy) < 0.05 &&
								!page.pinned.some((el) => {
									const b = el.getBoundingClientRect();
									return b.width > 0 && b.height > 0 && b.right > region.left && b.left < region.right && b.bottom > region.top && b.top < region.bottom;
								});
							const again =
								!!page.ctx &&
								(page.stale || page.direct || (key !== page.key && !rides) || now - page.at > (isLive ? 34 : 160));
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
								page.at = now;
								page.size = sizeKey;
								page.lx = lx;
								page.ly = ly;
								page.sx = scrollX;
								page.sy = scrollY;
								if (page.canvas.width !== target.width || page.canvas.height !== target.height) {
									page.canvas.width = target.width;
									page.canvas.height = target.height;
								}
								const pc2 = page.ctx;
								pc2.setTransform(1, 0, 0, 1, 0, 0);
								pc2.clearRect(0, 0, target.width, target.height);
								pc2.setTransform(back.getTransform());
								const found = { pinned: [] as Element[], touched: false, loose: false };
								drawDom(pc2, pickNavBackdropRoot(region), {
									origin: { left: lx, top: ly },
									region,
									skip: (el) => el === host || el.hasAttribute("data-glass-skip"),
									onStale: () => {
										page.stale = true;
										view.dirty = true;
										engine.wake();
									},
									found,
								});
								page.pinned = found.pinned;
								page.rigid = !found.loose && !found.touched;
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
					scale: rect.width / Math.max(w, 1e-3),
				};
			},
			drawn: () => {
				if (managesHost) {
					if (ready) return;
					ready = true;
					host.dataset.glassReady = "";
				} else if (activeRef.current) {
					host.dataset.liveCover = "";
				}
			},
			lost: () => {
				ready = false;
				if (managesHost) delete host.dataset.glassReady;
				else delete host.dataset.liveCover;
				view.grow = 1;
			},
		};

		const dirty = () => {
			view.dirty = true;
			engine.wake();
		};
		pokeRef.current = dirty;
		syncCoverRef.current = (on: boolean) => {
			if (!managesHost && !on) delete host.dataset.liveCover;
		};

		const unsubscribeHero = subscribeHeroBackdrop(() => {
			if (!liveRef.current || !activeRef.current || !view.visible) return;
			view.repaint = true;
			engine.wake();
		});

		const onScroll = () => {
			if (!activeRef.current) return;
			view.repaint = true;
			engine.wake();
		};
		const onDown = () => {
			if (!swell) return;
			pressed = true;
			engine.wake();
		};
		const onUp = () => {
			if (!swell) return;
			pressed = false;
			engine.wake();
		};
		const onEnter = (event: PointerEvent) => {
			if (!swell || event.pointerType !== "mouse") return;
			hovered = true;
			dirty();
		};
		const onLeave = () => {
			if (!swell) return;
			pressed = false;
			hovered = false;
			dirty();
		};

		if (swell) {
			host.addEventListener("pointerdown", onDown);
			host.addEventListener("pointerup", onUp);
			host.addEventListener("pointercancel", onUp);
			host.addEventListener("pointerenter", onEnter);
			host.addEventListener("pointerleave", onLeave);
		}
		window.addEventListener("scroll", onScroll, { passive: true, capture: true });

		const io = new IntersectionObserver(
			([entry]) => {
				view.visible = entry.isIntersecting;
				if (view.visible && activeRef.current) dirty();
			},
			{ rootMargin: "100px" },
		);
		io.observe(host);

		const ro = new ResizeObserver(dirty);
		ro.observe(host);

		engine.add(view);
		return () => {
			unsubscribeHero();
			pokeRef.current = null;
			syncCoverRef.current = null;
			io.disconnect();
			ro.disconnect();
			window.removeEventListener("scroll", onScroll, { capture: true });
			if (swell) {
				host.removeEventListener("pointerdown", onDown);
				host.removeEventListener("pointerup", onUp);
				host.removeEventListener("pointercancel", onUp);
				host.removeEventListener("pointerenter", onEnter);
				host.removeEventListener("pointerleave", onLeave);
			}
			engine.remove(view);
			if (managesHost) {
				if (ready) delete host.dataset.glassReady;
				delete host.dataset.glassTone;
			} else {
				delete host.dataset.liveCover;
			}
		};
	}, [enabled, swell, managesHost]);

	if (!enabled) return null;

	return (
		<>
			<GlassStyles />
			<canvas
				ref={canvasRef}
				aria-hidden="true"
				data-live-canvas={!managesHost ? "" : undefined}
				style={{ position: "absolute", zIndex: -1, maxWidth: "none", pointerEvents: "none", width: 0, height: 0 }}
			/>
		</>
	);
}
