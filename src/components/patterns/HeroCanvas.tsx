"use client";

import { useEffect, useRef, useState } from "react";
import GlassSurface from "../GlassSurface.tsx";
import { notifyHeroBackdrop } from "../heroBackdrop.ts";
import type { PrismInteractiveState } from "./prismOptics.ts";
import type { PrismRenderer } from "./prismRenderer.ts";

type PrismModules = {
	optics: typeof import("./prismOptics.ts");
	renderer: typeof import("./prismRenderer.ts");
};

type PrismSnapshot = ReturnType<typeof import("./prismOptics.ts").tracePrismOptics>;

let prismModulesPromise: Promise<PrismModules> | null = null;

function loadPrismModules(): Promise<PrismModules> {
	if (!prismModulesPromise) {
		prismModulesPromise = Promise.all([
			import("./prismOptics.ts"),
			import("./prismRenderer.ts"),
		]).then(([optics, renderer]) => ({ optics, renderer }));
	}
	return prismModulesPromise;
}

export type HeroCanvasFootnote = {
	readonly id: string;
	readonly mark: string;
	readonly ariaLabel: string;
};

export type HeroCanvasLabels = {
	readonly toPrismAriaLabel: string;
	readonly toPrismTitle: string;
	readonly toRibbonAriaLabel: string;
	readonly toRibbonTitle: string;
};

const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const smooth = (value: number) => {
	const x = clamp(value);
	return x * x * (3 - 2 * x);
};

function wrapAngleDelta(delta: number) {
	let d = (delta + Math.PI) % (Math.PI * 2);
	if (d < 0) d += Math.PI * 2;
	return d - Math.PI;
}

type HeroSceneId = "ribbon" | "prism";
type PointerState = { x: number; y: number };

type Rgb = [number, number, number];

type RibbonPalette = {
	orbs: readonly [Rgb, Rgb, Rgb, Rgb, Rgb];
	sweep: readonly [Rgb, Rgb, Rgb, Rgb, Rgb];
};

type RibbonRipple = {
	x: number;
	y: number;
	age: number;
	color: Rgb;
};

type RibbonState = {
	paletteIdx: number;
	orbs: [Rgb, Rgb, Rgb, Rgb, Rgb];
	sweep: [Rgb, Rgb, Rgb, Rgb, Rgb];
	ripples: RibbonRipple[];
	colorSettled: boolean;
	sweepGrad: CanvasGradient | null;
	sweepDirty: boolean;
	orbColors: [string, string, string][];
	orbColorsDirty: boolean;
};

const ribbonPalettes: readonly RibbonPalette[] = [
	{
		orbs: [
			[10, 132, 255],
			[191, 90, 242],
			[255, 107, 61],
			[255, 95, 162],
			[100, 210, 255],
		],
		sweep: [
			[100, 210, 255],
			[10, 132, 255],
			[191, 90, 242],
			[255, 95, 162],
			[255, 107, 61],
		],
	},
	{
		orbs: [
			[48, 209, 88],
			[34, 211, 238],
			[10, 132, 255],
			[52, 211, 153],
			[129, 140, 248],
		],
		sweep: [
			[52, 211, 153],
			[48, 209, 88],
			[34, 211, 238],
			[10, 132, 255],
			[129, 140, 248],
		],
	},
	{
		orbs: [
			[255, 107, 61],
			[255, 95, 162],
			[251, 191, 36],
			[191, 90, 242],
			[251, 113, 133],
		],
		sweep: [
			[251, 191, 36],
			[255, 107, 61],
			[255, 95, 162],
			[236, 72, 153],
			[191, 90, 242],
		],
	},
	{
		orbs: [
			[99, 102, 241],
			[191, 90, 242],
			[10, 132, 255],
			[236, 72, 153],
			[56, 189, 248],
		],
		sweep: [
			[56, 189, 248],
			[10, 132, 255],
			[99, 102, 241],
			[191, 90, 242],
			[236, 72, 153],
		],
	},
];

const ribbonOrbSpecs = [
	{ x: 0.72, y: 0.58, size: 0.5, speed: 0.17, phase: 0.0, reach: [0.1, 0.12] },
	{ x: 0.58, y: 0.8, size: 0.42, speed: 0.13, phase: 1.9, reach: [0.12, 0.08] },
	{ x: 0.88, y: 0.78, size: 0.4, speed: 0.15, phase: 3.4, reach: [0.08, 0.1] },
	{ x: 0.84, y: 0.3, size: 0.26, speed: 0.11, phase: 5.1, reach: [0.1, 0.1] },
	{ x: 0.46, y: 0.5, size: 0.3, speed: 0.19, phase: 2.6, reach: [0.08, 0.12] },
] as const;

const ribbons = 28;
const steps = 40;
const maxRibbonPoints = 97;
const orbScale = 0.25;
const switchDuration = 0.45;
const sweepStops = [0, 0.3, 0.55, 0.78, 1] as const;
const sweepAlphas = [0.55, 0.75, 0.75, 0.72, 0.6] as const;

const ribbonX = new Float32Array(maxRibbonPoints);
const ribbonBaseY = new Float32Array(maxRibbonPoints);
const ribbonFan = new Float32Array(maxRibbonPoints);
const ribbonSinA1 = new Float32Array(maxRibbonPoints);
const ribbonCosA1 = new Float32Array(maxRibbonPoints);
const ribbonSinA2 = new Float32Array(maxRibbonPoints);
const ribbonCosA2 = new Float32Array(maxRibbonPoints);

function rgbaStr(c: Rgb, a: number) {
	return `rgba(${Math.round(c[0])}, ${Math.round(c[1])}, ${Math.round(c[2])}, ${a})`;
}

function drawRibbon(
	c: CanvasRenderingContext2D,
	orbLayer: HTMLCanvasElement,
	orbCtx: CanvasRenderingContext2D | null,
	t: number,
	width: number,
	height: number,
	unit: number,
	pointer: PointerState,
	ribbon: RibbonState,
	alpha: number,
) {
	if (orbCtx) {
		if (ribbon.orbColorsDirty) {
			for (let i = 0; i < ribbonOrbSpecs.length; i += 1) {
				const rgb = ribbon.orbs[i];
				const stops = ribbon.orbColors[i];
				stops[0] = rgbaStr(rgb, 0.62);
				stops[1] = rgbaStr(rgb, 0.26);
				stops[2] = rgbaStr(rgb, 0);
			}
			ribbon.orbColorsDirty = false;
		}
		orbCtx.setTransform(orbScale, 0, 0, orbScale, 0, 0);
		orbCtx.clearRect(0, 0, width, height);
		for (let i = 0; i < ribbonOrbSpecs.length; i += 1) {
			const orb = ribbonOrbSpecs[i];
			const stops = ribbon.orbColors[i];
			const x = (orb.x + Math.sin(t * orb.speed * 1.6 + orb.phase) * orb.reach[0] + pointer.x * 0.03) * width;
			const y = (orb.y + Math.cos(t * orb.speed * 2 + orb.phase) * orb.reach[1] + pointer.y * 0.03) * height;
			const radius = orb.size * unit * (0.92 + Math.sin(t * orb.speed * 3 + orb.phase) * 0.08);
			const glow = orbCtx.createRadialGradient(x, y, 0, x, y, radius);
			glow.addColorStop(0, stops[0]);
			glow.addColorStop(0.45, stops[1]);
			glow.addColorStop(1, stops[2]);
			orbCtx.fillStyle = glow;
			orbCtx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
		}
		for (let r = 0; r < ribbon.ripples.length; r += 1) {
			const rip = ribbon.ripples[r];
			const p = clamp(rip.age / 1.5);
			if (p >= 1) continue;
			const rx = rip.x * width;
			const ry = rip.y * height;
			const outerR = (0.06 + p * 0.42) * unit;
			const fade = Math.pow(1 - p, 1.7);
			const burst = orbCtx.createRadialGradient(rx, ry, outerR * 0.15, rx, ry, outerR);
			burst.addColorStop(0, rgbaStr(rip.color, 0.44 * fade));
			burst.addColorStop(0.55, rgbaStr(rip.color, 0.22 * fade));
			burst.addColorStop(1, rgbaStr(rip.color, 0));
			orbCtx.fillStyle = burst;
			orbCtx.fillRect(rx - outerR, ry - outerR, outerR * 2, outerR * 2);
		}
		c.globalAlpha = alpha;
		c.imageSmoothingEnabled = true;
		c.drawImage(orbLayer, 0, 0, orbLayer.width, orbLayer.height, 0, 0, width, height);
	}

	const left = -width * 0.1;
	const span = width * 1.2;
	if (!ribbon.sweepGrad || ribbon.sweepDirty) {
		const sweep = c.createLinearGradient(left, 0, left + span, 0);
		for (let i = 0; i < sweepStops.length; i += 1) {
			sweep.addColorStop(sweepStops[i], rgbaStr(ribbon.sweep[i], sweepAlphas[i]));
		}
		ribbon.sweepGrad = sweep;
		ribbon.sweepDirty = false;
	}
	c.strokeStyle = ribbon.sweepGrad;
	c.lineWidth = Math.max(1, unit / 900);
	const centre = height * 0.7;
	const body = height * 0.16 * (0.4 + 0.6 * smooth(t / 3));
	const hasRipples = ribbon.ripples.length > 0;
	const segs = hasRipples ? 96 : steps;
	const pyOff = centre + pointer.y * 10;
	const t1 = t * 0.42 + pointer.x * 0.5;
	const t2 = -t * 0.31;
	const t3 = t * 0.2;
	const t4 = t * 0.36;
	for (let step = 0; step <= segs; step += 1) {
		const u = step / segs;
		ribbonX[step] = left + span * u;
		const a1 = u * 5.2 + t1;
		const a2 = u * 9.4 + t2;
		ribbonSinA1[step] = Math.sin(a1);
		ribbonCosA1[step] = Math.cos(a1);
		ribbonSinA2[step] = Math.sin(a2);
		ribbonCosA2[step] = Math.cos(a2);
		ribbonBaseY[step] = pyOff + Math.sin(u * 2.1 + t3) * 0.5 * body;
		ribbonFan[step] = body * (1.1 + Math.sin(u * 4.2 + t4) * 0.9);
	}
	const amp1 = 0.62 * body;
	const amp2 = 0.24 * body;
	for (let i = 0; i < ribbons; i += 1) {
		const lane = i / (ribbons - 1) - 0.5;
		const b1 = lane * 2.4;
		const b2 = lane * 3.1;
		const sinB1 = Math.sin(b1) * amp1;
		const cosB1 = Math.cos(b1) * amp1;
		const sinB2 = Math.sin(b2) * amp2;
		const cosB2 = Math.cos(b2) * amp2;
		c.globalAlpha = alpha * (0.22 + 0.5 * (1 - Math.abs(lane) * 1.6));
		c.beginPath();
		for (let step = 0; step <= segs; step += 1) {
			const x = ribbonX[step];
			let y =
				ribbonBaseY[step] +
				lane * ribbonFan[step] +
				ribbonSinA1[step] * cosB1 +
				ribbonCosA1[step] * sinB1 +
				ribbonSinA2[step] * cosB2 +
				ribbonCosA2[step] * sinB2;
			if (hasRipples) {
				for (let r = 0; r < ribbon.ripples.length; r += 1) {
					const rip = ribbon.ripples[r];
					const dx = (x - rip.x * width) / unit;
					const dy = (y - rip.y * height) / unit;
					const dist = Math.hypot(dx, dy);
					const waveR = rip.age * 0.72;
					const delta = dist - waveR;
					const env = Math.exp(-(delta * delta) / 0.032) * Math.exp(-rip.age * 1.25);
					if (env > 0.004) {
						y += Math.sin(delta * 16 + lane * 1.8) * env * height * 0.075;
					}
				}
			}
			if (step === 0) c.moveTo(x, y);
			else c.lineTo(x, y);
		}
		c.stroke();
	}
}

export default function HeroCanvas({
	footnote,
	labels,
}: {
	footnote: HeroCanvasFootnote | null;
	labels: HeroCanvasLabels;
}) {
	const canvas2dRef = useRef<HTMLCanvasElement>(null);
	const prismCanvasRef = useRef<HTMLCanvasElement>(null);
	const [scene, setScene] = useState<HeroSceneId>("ribbon");
	const stateRef = useRef<{
		from: HeroSceneId;
		to: HeroSceneId;
		at: number;
		repaint: (() => void) | null;
	}>({ from: "ribbon", to: "ribbon", at: 0, repaint: null });

	function selectScene(next: HeroSceneId) {
		setScene(next);
		const cur = stateRef.current;
		if (cur.to === next) return;
		cur.from = cur.to;
		cur.to = next;
		cur.at = performance.now();
		cur.repaint?.();
	}

	useEffect(() => {
		const canvas = canvas2dRef.current;
		const prismCanvas = prismCanvasRef.current;
		const stage = canvas?.closest<HTMLElement>(".hero-stage");
		const ctx = canvas?.getContext("2d");
		if (!canvas || !prismCanvas || !stage || !ctx) return;
		const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

		let width = 0;
		let height = 0;
		let dpr = 1;
		let groundGrad: CanvasGradient | null = null;
		const orbLayer = document.createElement("canvas");
		const orbCtx = orbLayer.getContext("2d");
		const fadeLayer = document.createElement("canvas");
		const fadeCtx = fadeLayer.getContext("2d");
		let frame = 0;
		let visible = true;
		let started = 0;
		let disposed = false;
		let gpuRenderer: PrismRenderer | null = null;
		let prismMods: PrismModules | null = null;
		let uniformBuffer: Float32Array | null = null;
		let prismInitStarted = false;
		let prismPoseInitialized = false;
		const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

		const ribbon: RibbonState = {
			paletteIdx: 0,
			orbs: ribbonPalettes[0].orbs.map((c) => [...c] as Rgb) as [Rgb, Rgb, Rgb, Rgb, Rgb],
			sweep: ribbonPalettes[0].sweep.map((c) => [...c] as Rgb) as [Rgb, Rgb, Rgb, Rgb, Rgb],
			ripples: [],
			colorSettled: true,
			sweepGrad: null,
			sweepDirty: true,
			orbColors: ribbonPalettes[0].orbs.map((c) => [rgbaStr(c, 0.62), rgbaStr(c, 0.26), rgbaStr(c, 0)]),
			orbColorsDirty: false,
		};

		const prism = {
			x: 0.3,
			y: 0.04,
			tx: 0.3,
			ty: 0.04,
			radius: 0.22,
			angle: 0,
			tAngle: 0,
			beamAngle: -0.25,
			tBeamAngle: -0.25,
			pointerX: -0.5,
			pointerY: -0.1,
			tPointerX: -0.5,
			tPointerY: -0.1,
			pointerActive: 0,
			tPointerActive: 0,
			hoverMix: 0,
			tHoverMix: 0,
			dragMix: 0,
			tDragMix: 0,
			pulseMix: 0,
			auraHueShift: 0,
			tAuraHueShift: 0,
			userMoved: false,
		};

		let interactionMode: "none" | "drag" | "rotate" = "none";
		let activePointerId = -1;
		let dragOffsetX = 0;
		let dragOffsetY = 0;
		let downClientX = 0;
		let downClientY = 0;
		let dragMoved = false;
		let rotateStartPointerAngle = 0;
		let rotateStartPrismAngle = 0;
		let lastDragX = 0;
		let lastClickAt = 0;

		function toPrismCoords(clientX: number, clientY: number) {
			const rect = stage!.getBoundingClientRect();
			const h = Math.max(1, rect.height);
			return {
				x: (clientX - rect.left - rect.width * 0.5) / h,
				y: (clientY - rect.top - rect.height * 0.5) / h,
			};
		}

		function setCursorState(mode: "grab" | "grabbing" | null) {
			if (mode) stage!.dataset.prismCursor = mode;
			else delete stage!.dataset.prismCursor;
		}

		function syncPrismPose(mods: PrismModules) {
			const def = mods.optics.getDefaultPrismPose(width, height);
			prism.radius = def.prismRadius;
			if (!prism.userMoved) {
				prism.x = def.prismX;
				prism.y = def.prismY;
				prism.tx = def.prismX;
				prism.ty = def.prismY;
				if (!prismPoseInitialized) {
					prism.angle = def.prismAngle;
					prism.tAngle = def.prismAngle;
					prism.beamAngle = def.beamAngle;
					prism.tBeamAngle = def.beamAngle;
					prismPoseInitialized = true;
				}
			} else {
				const maxX = Math.max(0.18, (width / Math.max(1, height)) * 0.5 - prism.radius * 0.8);
				const maxY = 0.5 - prism.radius * 0.72;
				prism.tx = clamp(prism.tx, -maxX, maxX);
				prism.ty = clamp(prism.ty, -maxY, maxY);
			}
		}

		function resetPrismPose() {
			if (!prismMods) return;
			const def = prismMods.optics.getDefaultPrismPose(width, height);
			prism.tx = def.prismX;
			prism.ty = def.prismY;
			prism.radius = def.prismRadius;
			prism.tAngle = def.prismAngle;
			prism.tBeamAngle = def.beamAngle;
			prism.tAuraHueShift = 0;
			prism.userMoved = false;
			prism.pulseMix = 1;
		}

		function isInteractiveTarget(target: EventTarget | null) {
			if (!(target instanceof Element)) return false;
			return Boolean(
				target.closest("a, button, [role='radio'], .hero-switcher, .hero-actions, h1, .hero-title"),
			);
		}

		function buildFade() {
			if (!fadeCtx) return;
			const fw = fadeLayer.width;
			const fh = fadeLayer.height;
			const img = fadeCtx.createImageData(fw, fh);
			const data = img.data;
			const vh = Math.max(1, window.innerHeight || height);
			const maxEdge = Math.min(fw * 0.2, 64);
			for (let y = 0; y < fh; y += 1) {
				const vy = ((fh > 1 ? y / (fh - 1) : 0) * height) / vh;
				const topFade = 1 - smooth((vy - 0.32) / 0.56);
				const edgeW = Math.max(2, maxEdge * (0.06 + 0.94 * Math.pow(topFade, 1.25)));
				const edgeAlpha = 1 - smooth((vy - 0.6) / 0.28);
				const topWash = 0.55 * Math.pow(1 - smooth(vy / 0.34), 1.8);
				for (let x = 0; x < fw; x += 1) {
					const dist = Math.min(x, fw - 1 - x);
					const side = dist < edgeW ? edgeAlpha * Math.pow(1 - smooth(dist / edgeW), 1.4) : 0;
					const alpha = 1 - (1 - side) * (1 - topWash);
					const idx = (y * fw + x) * 4;
					data[idx] = 255;
					data[idx + 1] = 255;
					data[idx + 2] = 255;
					data[idx + 3] = Math.round(clamp(alpha) * 255);
				}
			}
			fadeCtx.putImageData(img, 0, 0);
		}

		function makePrismState(t: number, reveal: number): PrismInteractiveState {
			return {
				width: Math.max(1, width * dpr),
				height: Math.max(1, height * dpr),
				viewportHeight: Math.max(1, (window.innerHeight || height) * dpr),
				time: t,
				prismX: prism.x,
				prismY: prism.y,
				prismRadius: prism.radius,
				prismAngle: prism.angle,
				beamAngle: prism.beamAngle,
				pointerX: prism.pointerX,
				pointerY: prism.pointerY,
				pointerActive: prism.pointerActive,
				hoverMix: prism.hoverMix,
				dragMix: prism.dragMix,
				pulseMix: prism.pulseMix,
				auraHueShift: prism.auraHueShift,
				revealAlpha: reveal,
				calm,
			};
		}

		let lastProxyAt = 0;
		let notifiedOnce = false;

		function draw2DScene(
			id: HeroSceneId,
			t: number,
			unit: number,
			alpha: number,
			prismSnapshot?: PrismSnapshot,
		) {
			if (alpha <= 0.002) return;
			const c = ctx!;
			if (id === "ribbon") {
				drawRibbon(c, orbLayer, orbCtx, t, width, height, unit, pointer, ribbon, alpha);
			} else if (prismMods) {
				const state2d: PrismInteractiveState = {
					...makePrismState(t, 1),
					width: Math.max(1, width),
					height: Math.max(1, height),
					viewportHeight: Math.max(1, window.innerHeight || height),
				};
				prismMods.renderer.drawPrism2DFallback(
					c,
					state2d,
					prismSnapshot ?? prismMods.optics.tracePrismOptics(state2d),
					alpha,
				);
			}
		}

		function render(t: number, now: number) {
			const c = ctx!;
			const reveal = calm ? 1 : smooth(t / 1.8);
			const unit = Math.max(Math.min(width * 1.05, height * 1.4), 520);

			const active = stateRef.current;
			const mix =
				calm || active.from === active.to
					? 1
					: smooth((now - active.at) / (switchDuration * 1000));
			if (mix >= 1) active.from = active.to;

			const prismWeight =
				(active.from === "prism" ? 1 - mix : 0) + (active.to === "prism" ? mix : 0);

			let prismSnapshot: PrismSnapshot | undefined;
			if (prismWeight > 0.002 && prismMods) {
				const pState = makePrismState(t, reveal);
				prismSnapshot = prismMods.optics.tracePrismOptics(pState);
				if (gpuRenderer && uniformBuffer) {
					prismMods.optics.packPrismUniforms(pState, prismSnapshot, uniformBuffer);
					gpuRenderer.render(uniformBuffer);
					prismCanvas!.style.opacity = String(prismWeight);
					prismCanvas!.style.visibility = "visible";
				}
			} else {
				prismCanvas!.style.opacity = "0";
				prismCanvas!.style.visibility = "hidden";
			}

			const need2D = !gpuRenderer || prismWeight < 0.998 || calm || now - lastProxyAt >= 64;
			if (need2D) {
				const isGpuProxy = Boolean(gpuRenderer && prismWeight >= 0.998);
				if (isGpuProxy) lastProxyAt = now;
				c.setTransform(1, 0, 0, 1, 0, 0);
				c.globalAlpha = 1;
				if (groundGrad) {
					c.fillStyle = groundGrad;
					c.fillRect(0, 0, width, height);
				} else {
					c.clearRect(0, 0, width, height);
				}

				if (mix < 1) draw2DScene(active.from, t, unit, reveal * (1 - mix), prismSnapshot);
				draw2DScene(active.to, t, unit, reveal * mix, prismSnapshot);

				c.globalAlpha = 1;
				if (fadeCtx) {
					c.imageSmoothingEnabled = true;
					c.drawImage(fadeLayer, 0, 0, fadeLayer.width, fadeLayer.height, 0, 0, width, height);
				}
				const forceNotify = !notifiedOnce || isGpuProxy || mix < 1 || calm;
				notifiedOnce = true;
				notifyHeroBackdrop(now, forceNotify);
			}
		}

		function ensurePrism() {
			if (prismInitStarted) return;
			prismInitStarted = true;
			loadPrismModules().then(async (mods) => {
				if (disposed) return;
				prismMods = mods;
				uniformBuffer = new Float32Array(mods.optics.PRISM_UNIFORM_FLOATS);
				if (width > 0 && height > 0) syncPrismPose(mods);
				if (calm || stateRef.current.to === "prism") {
					const now = performance.now();
					render(calm ? 6 : (now - (started || now)) / 1000, now);
				}
				const renderer = await mods.renderer.createPrismRenderer(prismCanvas!);
				if (disposed) {
					renderer?.destroy();
					return;
				}
				gpuRenderer = renderer;
				prismCanvas!.dataset.prismBackend = renderer ? renderer.backend : "canvas2d";
				if (renderer && width > 0 && height > 0) {
					renderer.resize(width, height, dpr);
					if (calm || stateRef.current.to === "prism") {
						const now = performance.now();
						render(calm ? 6 : (now - (started || now)) / 1000, now);
					}
				}
			});
		}

		function resize() {
			const box = canvas!.getBoundingClientRect();
			width = Math.max(1, Math.round(box.width));
			height = Math.max(1, Math.round(box.height));
			const maxDpr = width * height > 900_000 ? 1.25 : 1.5;
			dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
			canvas!.width = width;
			canvas!.height = height;
			ribbon.sweepDirty = true;
			notifiedOnce = false;
			gpuRenderer?.resize(width, height, dpr);

			if (prismMods) syncPrismPose(prismMods);

			const vh = Math.max(1, window.innerHeight || height);
			const grad = ctx!.createLinearGradient(0, 0, 0, height);
			grad.addColorStop(0, "#ffffff");
			grad.addColorStop(clamp((0.34 * vh) / height), "#ffffff");
			grad.addColorStop(clamp((0.6 * vh) / height), "#f7f8fc");
			grad.addColorStop(clamp((0.82 * vh) / height), "#f1f3f8");
			grad.addColorStop(1, "#eef1f7");
			groundGrad = grad;
			orbLayer.width = Math.max(1, Math.round(width * orbScale));
			orbLayer.height = Math.max(1, Math.round(height * orbScale));
			fadeLayer.width = orbLayer.width;
			fadeLayer.height = orbLayer.height;
			buildFade();
			if (calm) render(6, performance.now());
		}

		function onWindowPointerMove(event: PointerEvent) {
			pointer.tx = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
			pointer.ty = (event.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
		}

		function onStagePointerMove(event: PointerEvent) {
			if (calm || stateRef.current.to !== "prism" || !prismMods) {
				setCursorState(null);
				return;
			}
			const pt = toPrismCoords(event.clientX, event.clientY);
			prism.tPointerX = pt.x;
			prism.tPointerY = pt.y;

			if (interactionMode === "drag" && event.pointerId === activePointerId) {
				if (Math.hypot(event.clientX - downClientX, event.clientY - downClientY) > 5) {
					dragMoved = true;
				}
				const aspect = width / Math.max(1, height);
				const maxX = Math.max(0.16, aspect * 0.5 - prism.radius * 0.75);
				const maxY = 0.5 - prism.radius * 0.65;
				const nx = clamp(pt.x + dragOffsetX, -maxX, maxX);
				const ny = clamp(pt.y + dragOffsetY, -maxY, maxY);
				const vx = nx - lastDragX;
				lastDragX = nx;
				prism.tx = nx;
				prism.ty = ny;
				prism.tAngle += clamp(vx * 0.85, -0.14, 0.14);
				prism.userMoved = true;
				prism.tPointerActive = 0;
				setCursorState("grabbing");
				return;
			}

			if (interactionMode === "rotate" && event.pointerId === activePointerId) {
				if (Math.hypot(event.clientX - downClientX, event.clientY - downClientY) > 5) {
					dragMoved = true;
				}
				const curAngle = Math.atan2(pt.y - prism.y, pt.x - prism.x);
				prism.tAngle = rotateStartPrismAngle + wrapAngleDelta(curAngle - rotateStartPointerAngle);
				prism.tPointerActive = 0.5;
				setCursorState("grabbing");
				return;
			}

			const { verts, normals } = prismMods.optics.getPrismVertices(prism.x, prism.y, prism.radius, prism.angle);
			const sd = prismMods.optics.signedDistanceToPrism(pt.x, pt.y, verts, normals);
			const overPrism = sd < 0.028 && !isInteractiveTarget(event.target);
			prism.tHoverMix = overPrism ? 1 : 0;
			setCursorState(overPrism ? "grab" : null);

			const dist = Math.hypot(prism.x - pt.x, prism.y - pt.y);
			if (dist > prism.radius * 0.38) {
				prism.tBeamAngle = Math.atan2(prism.y - pt.y, prism.x - pt.x);
				prism.tPointerActive = isInteractiveTarget(event.target) ? 0.3 : 1;
			} else {
				prism.tPointerActive = 0;
			}
		}

		function onStagePointerDown(event: PointerEvent) {
			if (calm) return;
			if (event.button !== 0 && event.pointerType === "mouse") return;
			if (isInteractiveTarget(event.target)) return;

			if (stateRef.current.to === "ribbon") {
				const rect = stage!.getBoundingClientRect();
				const nx = clamp((event.clientX - rect.left) / Math.max(1, rect.width));
				const ny = clamp((event.clientY - rect.top) / Math.max(1, rect.height));
				ribbon.paletteIdx = (ribbon.paletteIdx + 1) % ribbonPalettes.length;
				ribbon.colorSettled = false;
				ribbon.sweepDirty = true;
				const nextPalette = ribbonPalettes[ribbon.paletteIdx];
				ribbon.ripples.push({
					x: nx,
					y: ny,
					age: 0,
					color: [...nextPalette.orbs[0]] as Rgb,
				});
				if (ribbon.ripples.length > 4) ribbon.ripples.shift();
				return;
			}

			if (stateRef.current.to !== "prism" || !prismMods) return;

			const pt = toPrismCoords(event.clientX, event.clientY);
			const { verts, normals } = prismMods.optics.getPrismVertices(prism.x, prism.y, prism.radius, prism.angle);
			const sd = prismMods.optics.signedDistanceToPrism(pt.x, pt.y, verts, normals);

			downClientX = event.clientX;
			downClientY = event.clientY;
			dragMoved = false;
			activePointerId = event.pointerId;

			if (sd < 0.036) {
				interactionMode = "drag";
				dragOffsetX = prism.tx - pt.x;
				dragOffsetY = prism.ty - pt.y;
				lastDragX = prism.tx;
				prism.tDragMix = 1;
				prism.tHoverMix = 1;
				setCursorState("grabbing");
				try {
					stage!.setPointerCapture(event.pointerId);
				} catch {}
				if (event.pointerType === "touch") event.preventDefault();
			} else if (event.pointerType !== "touch") {
				interactionMode = "rotate";
				rotateStartPointerAngle = Math.atan2(pt.y - prism.y, pt.x - prism.x);
				rotateStartPrismAngle = prism.tAngle;
				prism.tDragMix = 0.6;
				setCursorState("grabbing");
				try {
					stage!.setPointerCapture(event.pointerId);
				} catch {}
			} else {
				const dist = Math.hypot(prism.x - pt.x, prism.y - pt.y);
				if (dist > prism.radius * 0.5) {
					prism.tBeamAngle = Math.atan2(prism.y - pt.y, prism.x - pt.x);
					prism.tPointerX = pt.x;
					prism.tPointerY = pt.y;
					prism.tPointerActive = 0.9;
				}
				prism.tAuraHueShift += Math.PI * 0.4;
				prism.pulseMix = 0.85;
			}
		}

		function onStagePointerUp(event: PointerEvent) {
			if (event.pointerId !== activePointerId) return;
			const mode = interactionMode;
			interactionMode = "none";
			activePointerId = -1;
			prism.tDragMix = 0;

			try {
				if (stage!.hasPointerCapture(event.pointerId)) {
					stage!.releasePointerCapture(event.pointerId);
				}
			} catch {}

			if (mode === "drag" && !dragMoved) {
				const now = performance.now();
				if (now - lastClickAt < 340) {
					resetPrismPose();
					lastClickAt = 0;
				} else {
					prism.tAngle += Math.PI / 6;
					prism.tAuraHueShift += Math.PI * 0.4;
					prism.pulseMix = 1;
					lastClickAt = now;
				}
			} else if (mode === "rotate" && !dragMoved) {
				prism.tAuraHueShift += Math.PI * 0.4;
				prism.pulseMix = 0.85;
			}

			if (!prismMods) {
				setCursorState(null);
				return;
			}
			const pt = toPrismCoords(event.clientX, event.clientY);
			const { verts, normals } = prismMods.optics.getPrismVertices(prism.x, prism.y, prism.radius, prism.angle);
			const overPrism =
				stateRef.current.to === "prism" &&
				prismMods.optics.signedDistanceToPrism(pt.x, pt.y, verts, normals) < 0.028;
			setCursorState(overPrism ? "grab" : null);
		}

		function onStagePointerLeave() {
			if (interactionMode !== "none") return;
			prism.tHoverMix = 0;
			prism.tPointerActive = 0;
			setCursorState(null);
		}

		let last = 0;

		function tick(now: number) {
			frame = 0;
			if (!started) started = now;
			const dt = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60;
			last = now;
			const ease = 1 - Math.exp(-6 * dt);
			const colorEase = 1 - Math.exp(-5.5 * dt);

			pointer.x += (pointer.tx - pointer.x) * ease;
			pointer.y += (pointer.ty - pointer.y) * ease;

			if (!ribbon.colorSettled) {
				const targetPalette = ribbonPalettes[ribbon.paletteIdx];
				let maxDiff = 0;
				for (let i = 0; i < 5; i += 1) {
					const o = ribbon.orbs[i];
					const to = targetPalette.orbs[i];
					o[0] += (to[0] - o[0]) * colorEase;
					o[1] += (to[1] - o[1]) * colorEase;
					o[2] += (to[2] - o[2]) * colorEase;
					maxDiff = Math.max(maxDiff, Math.abs(to[0] - o[0]), Math.abs(to[1] - o[1]), Math.abs(to[2] - o[2]));
					const s = ribbon.sweep[i];
					const ts = targetPalette.sweep[i];
					s[0] += (ts[0] - s[0]) * colorEase;
					s[1] += (ts[1] - s[1]) * colorEase;
					s[2] += (ts[2] - s[2]) * colorEase;
					maxDiff = Math.max(maxDiff, Math.abs(ts[0] - s[0]), Math.abs(ts[1] - s[1]), Math.abs(ts[2] - s[2]));
				}
				ribbon.sweepDirty = true;
				ribbon.orbColorsDirty = true;
				if (maxDiff < 0.15) {
					for (let i = 0; i < 5; i += 1) {
						ribbon.orbs[i][0] = targetPalette.orbs[i][0];
						ribbon.orbs[i][1] = targetPalette.orbs[i][1];
						ribbon.orbs[i][2] = targetPalette.orbs[i][2];
						ribbon.sweep[i][0] = targetPalette.sweep[i][0];
						ribbon.sweep[i][1] = targetPalette.sweep[i][1];
						ribbon.sweep[i][2] = targetPalette.sweep[i][2];
					}
					ribbon.colorSettled = true;
				}
			}
			for (let r = ribbon.ripples.length - 1; r >= 0; r -= 1) {
				ribbon.ripples[r].age += dt;
				if (ribbon.ripples[r].age > 1.7) ribbon.ripples.splice(r, 1);
			}

			const active = stateRef.current;
			if (active.from === "prism" || active.to === "prism") {
				const fastEase = 1 - Math.exp(-12 * dt);
				const angleEase = 1 - Math.exp(-9 * dt);
				prism.x += (prism.tx - prism.x) * fastEase;
				prism.y += (prism.ty - prism.y) * fastEase;
				prism.angle += (prism.tAngle - prism.angle) * angleEase;
				prism.beamAngle += wrapAngleDelta(prism.tBeamAngle - prism.beamAngle) * angleEase;
				prism.pointerX += (prism.tPointerX - prism.pointerX) * fastEase;
				prism.pointerY += (prism.tPointerY - prism.pointerY) * fastEase;
				prism.pointerActive += (prism.tPointerActive - prism.pointerActive) * ease;
				prism.hoverMix += (prism.tHoverMix - prism.hoverMix) * fastEase;
				prism.dragMix += (prism.tDragMix - prism.dragMix) * fastEase;
				prism.auraHueShift += (prism.tAuraHueShift - prism.auraHueShift) * colorEase;
				if (prism.pulseMix > 0.001) {
					prism.pulseMix = Math.max(0, prism.pulseMix - dt * 1.9);
				}
			}

			render((now - started) / 1000, now);
			if (visible && !document.hidden) frame = window.requestAnimationFrame(tick);
		}

		function start() {
			if (!calm && !frame && visible && !document.hidden) {
				last = 0;
				frame = window.requestAnimationFrame(tick);
			}
		}

		stateRef.current.repaint = () => {
			if (stateRef.current.to === "prism") {
				ensurePrism();
			} else {
				setCursorState(null);
				prism.tHoverMix = 0;
				prism.tPointerActive = 0;
			}
			if (calm) render(6, performance.now());
			else start();
		};

		const sizeObserver = new ResizeObserver(resize);
		sizeObserver.observe(canvas);
		const visibility = new IntersectionObserver(([entry]) => {
			visible = entry.isIntersecting;
			if (visible) start();
		});
		visibility.observe(stage);
		resize();
		stage.classList.add("hero-live");
		if (!calm) {
			window.addEventListener("pointermove", onWindowPointerMove, { passive: true });
			stage.addEventListener("pointermove", onStagePointerMove, { passive: true });
			stage.addEventListener("pointerdown", onStagePointerDown);
			stage.addEventListener("pointerup", onStagePointerUp);
			stage.addEventListener("pointercancel", onStagePointerUp);
			stage.addEventListener("pointerleave", onStagePointerLeave);
			document.addEventListener("visibilitychange", start);
			start();
		}

		return () => {
			disposed = true;
			stateRef.current.repaint = null;
			window.cancelAnimationFrame(frame);
			sizeObserver.disconnect();
			visibility.disconnect();
			window.removeEventListener("pointermove", onWindowPointerMove);
			stage.removeEventListener("pointermove", onStagePointerMove);
			stage.removeEventListener("pointerdown", onStagePointerDown);
			stage.removeEventListener("pointerup", onStagePointerUp);
			stage.removeEventListener("pointercancel", onStagePointerUp);
			stage.removeEventListener("pointerleave", onStagePointerLeave);
			document.removeEventListener("visibilitychange", start);
			setCursorState(null);
			stage.classList.remove("hero-live");
			gpuRenderer?.destroy();
			gpuRenderer = null;
		};
	}, []);

	const nextSceneValue: HeroSceneId = scene === "ribbon" ? "prism" : "ribbon";
	const switchAriaLabel = nextSceneValue === "prism" ? labels.toPrismAriaLabel : labels.toRibbonAriaLabel;
	const switchTitle = nextSceneValue === "prism" ? labels.toPrismTitle : labels.toRibbonTitle;

	return (
		<>
			<canvas ref={canvas2dRef} className="pattern hero-art" aria-hidden="true" />
			<canvas
				ref={prismCanvasRef}
				className="pattern hero-art hero-prism-art"
				data-glass-skip=""
				aria-hidden="true"
			/>
			{footnote && (
				<a
					className="hero-footnote"
					href={`#footnote-${footnote.id}`}
					aria-label={footnote.ariaLabel}
					data-visible={scene === "prism" ? "" : undefined}
					aria-hidden={scene !== "prism" || undefined}
					tabIndex={scene === "prism" ? undefined : -1}
				>
					{footnote.mark}
				</a>
			)}
			<button
				type="button"
				className="hero-switcher glass"
				data-glass-host=""
				aria-label={switchAriaLabel}
				title={switchTitle}
				onClick={() => selectScene(nextSceneValue)}
			>
				<GlassSurface live backdrop=".hero-stage" tint={0.74} pull />
				{nextSceneValue === "prism" ? (
					<svg className="hero-switcher-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
						<path
							d="M10 3.5L16.8 15.5H3.2L10 3.5Z"
							stroke="currentColor"
							strokeWidth="1.7"
							strokeLinejoin="round"
						/>
					</svg>
				) : (
					<svg className="hero-switcher-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
						<path
							d="M2.5 8.2C5 5.4 7.5 5.4 10 8.2C12.5 11 15 11 17.5 8.2"
							stroke="currentColor"
							strokeWidth="1.7"
							strokeLinecap="round"
						/>
						<path
							d="M2.5 12.6C5 9.8 7.5 9.8 10 12.6C12.5 15.4 15 15.4 17.5 12.6"
							stroke="currentColor"
							strokeWidth="1.5"
							strokeLinecap="round"
							opacity="0.55"
						/>
					</svg>
				)}
			</button>
		</>
	);
}
