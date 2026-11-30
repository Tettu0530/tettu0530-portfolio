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
	smooth,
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

const DROPLET_GAP = 0.25;

type Props = {
	droplet: "apart" | "merged";
	live?: boolean;
	tint?: number;
};

export default function NavDockGlass({ droplet, live = false, tint = 0.72 }: Props) {
	const enabled = useGlassEnabled();
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const dropletRef = useRef(droplet);
	dropletRef.current = droplet;
	const liveRef = useRef(live);
	liveRef.current = live;
	const tintRef = useRef(tint);
	tintRef.current = tint;
	const pokeRef = useRef<(() => void) | null>(null);

	useEffect(() => {
		pokeRef.current?.();
	}, [droplet, live, tint]);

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
		let surface: Rgb = [1, 1, 1];
		let color: Rgb = [1, 1, 1];
		const drop: Spring = { x: dropletRef.current === "apart" ? 1 : 0, v: 0 };
		let closing = dropletRef.current === "apart" ? 0 : 1;

		const page = {
			canvas: document.createElement("canvas"),
			ctx: null as CanvasRenderingContext2D | null,
			key: "",
			fill: "",
			at: 0,
			stale: false,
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

		const view: GlassView = {
			canvas,
			ctx,
			dirty: true,
			visible: false,
			button: false,
			pull: false,
			grow: 1,
			step: (dt, still) => {
				const apart = dropletRef.current === "apart";
				if (still) {
					drop.x = apart ? 1 : 0;
					drop.v = 0;
					closing = apart ? 0 : 1;
					return false;
				}
				const goal = apart ? 0 : 1;
				const fade = Math.min(1, dt * 12);
				closing += (goal - closing) * fade;
				const moving = stepSpring(drop, apart ? 1 : 0, apart ? SPRINGS.dropletOut : SPRINGS.dropletIn, dt);
				return moving || Math.abs(goal - closing) > 0.005;
			},
			lens: (refresh) => {
				if (refresh) {
					w = host.offsetWidth;
					h = host.offsetHeight;
					const s = engine.resolveColor(surfaceColorOf(host.parentElement));
					surface = [s[0], s[1], s[2]];
					const luminance = 0.2126 * surface[0] + 0.7152 * surface[1] + 0.0722 * surface[2];
					color = luminance > 0.5 ? [1, 1, 1] : [0, 0, 0];
					host.dataset.glassTone = luminance > 0.5 ? "light" : "dark";
				}
				if (w < 2 || h < 2) return null;

				const t = clamp(drop.x, 0, 1.06);
				const pull = h * (1 + DROPLET_GAP) * t;
				const hy = h / 2;
				const dropX = -(w / 2 - h / 2);
				const padX = 10;
				const padTop = 10;
				const padBottom = Math.round(h * 0.8 + 4);
				const rect = host.getBoundingClientRect();
				const unit = h / DESIGN_HEIGHT;
				const bevel = DESIGN_HEIGHT * 0.42;
				const bridge = h * 0.34 * smooth(0, 0.15, t) * (1 - smooth(0.8, 1, t));
				const dip = Math.hypot(hy, pull / 2) - hy;

				return {
					left: -padX - host.clientLeft,
					top: -padTop - host.clientTop,
					width: w + 2 * padX,
					height: h + padTop + padBottom,
					unit,
					cx: padX + w / 2,
					cy: padTop + h / 2,
					hx: Math.max(hy, w / 2 - pull / 2),
					hy,
					radius: 999,
					bodyX: pull / 2,
					droplet:
						t > 0.001
							? {
									x: dropX,
									r: hy,
									k: lerp(bridge, Math.min(bridge, 4 * dip), closing),
								}
							: undefined,
					bevel,
					shadow: 0.12 * 0.55,
					shadowSoftness: 34 * 0.6,
					shadowOffset: 22 * 0.5,
					strength: 1,
					tune: { mirror: 0 },
					color,
					surface,
					edgeClear: 0.2,
					cursorLight: true,
					pointerLight: false,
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
						refract: 44,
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

		const dirty = () => {
			view.dirty = true;
			engine.wake();
		};
		pokeRef.current = dirty;

		const unsubscribeHero = subscribeHeroBackdrop(() => {
			if (!liveRef.current || !view.visible) return;
			view.repaint = true;
			engine.wake();
		});

		const onScroll = () => {
			view.repaint = true;
			engine.wake();
		};
		window.addEventListener("scroll", onScroll, { passive: true, capture: true });

		const io = new IntersectionObserver(
			([entry]) => {
				view.visible = entry.isIntersecting;
				if (view.visible) dirty();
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
			window.removeEventListener("scroll", onScroll, { capture: true });
			io.disconnect();
			ro.disconnect();
			engine.remove(view);
			if (ready) delete host.dataset.glassReady;
			delete host.dataset.glassTone;
		};
	}, [enabled]);

	if (!enabled) return null;

	return (
		<>
			<GlassStyles />
			<canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute -z-10" />
		</>
	);
}
