export const PRISM_BANDS = 10;
export const PRISM_HEAD_VEC4S = 10;
export const PRISM_UNIFORM_VEC4S = PRISM_HEAD_VEC4S + PRISM_BANDS * 4;
export const PRISM_UNIFORM_FLOATS = PRISM_UNIFORM_VEC4S * 4;

export type Vec2 = { x: number; y: number };

export type PrismInteractiveState = {
	width: number;
	height: number;
	viewportHeight: number;
	time: number;
	prismX: number;
	prismY: number;
	prismRadius: number;
	prismAngle: number;
	beamAngle: number;
	pointerX: number;
	pointerY: number;
	pointerActive: number;
	hoverMix: number;
	dragMix: number;
	pulseMix: number;
	auraHueShift: number;
	revealAlpha: number;
	calm: boolean;
};

export type PrismBandTrace = {
	p1x: number;
	p1y: number;
	p2x: number;
	p2y: number;
	exitOriginX: number;
	exitOriginY: number;
	exitDirX: number;
	exitDirY: number;
	r: number;
	g: number;
	b: number;
	intensity: number;
	tir: number;
	spread: number;
	u: number;
};

export type PrismOpticalSnapshot = {
	verts: [Vec2, Vec2, Vec2];
	normals: [Vec2, Vec2, Vec2];
	beamOrigin: Vec2;
	beamDir: Vec2;
	entry: Vec2;
	entryHit: boolean;
	entryFresnel: number;
	cornerFactor: number;
	reflDir: Vec2;
	bands: PrismBandTrace[];
};

const SQRT3_HALF = Math.sqrt(3) * 0.5;
const EPS = 1e-5;

const SPECTRUM_STOPS: readonly [number, number, number][] = [
	[0.95, 0.17, 0.42],
	[1.0, 0.36, 0.22],
	[1.0, 0.64, 0.12],
	[0.92, 0.82, 0.14],
	[0.18, 0.82, 0.42],
	[0.02, 0.74, 0.94],
	[0.06, 0.52, 1.0],
	[0.42, 0.36, 0.98],
	[0.75, 0.35, 0.95],
];

function sampleSpectrum(u: number): [number, number, number] {
	const clamped = Math.min(1, Math.max(0, u));
	const scaled = clamped * (SPECTRUM_STOPS.length - 1);
	const idx = Math.min(SPECTRUM_STOPS.length - 2, Math.floor(scaled));
	const f = scaled - idx;
	const s = f * f * (3 - 2 * f);
	const a = SPECTRUM_STOPS[idx];
	const b = SPECTRUM_STOPS[idx + 1];
	return [
		a[0] + (b[0] - a[0]) * s,
		a[1] + (b[1] - a[1]) * s,
		a[2] + (b[2] - a[2]) * s,
	];
}

const BAND_META = Array.from({ length: PRISM_BANDS }, (_, i) => {
	const u = i / (PRISM_BANDS - 1);
	const ior = 1.36 + 0.23 * u + 0.11 * u * u;
	const [r, g, b] = sampleSpectrum(u);
	return { u, ior, r, g, b };
});

export function getDefaultPrismPose(width: number, height: number) {
	const safeH = Math.max(1, height);
	const aspect = width / safeH;
	const mobile = aspect < 0.95;
	const prismX = mobile ? 0.02 : Math.min(0.45, aspect * 0.235);
	const prismY = mobile ? 0.18 : 0.035;
	const prismRadius = mobile
		? Math.min(0.205, Math.max(0.15, aspect * 0.235))
		: Math.min(0.238, Math.max(0.18, aspect * 0.152));
	return {
		prismX,
		prismY,
		prismRadius,
		prismAngle: 0,
		beamAngle: -0.25,
	};
}

export function getPrismVertices(cx: number, cy: number, radius: number, angle: number): {
	verts: [Vec2, Vec2, Vec2];
	normals: [Vec2, Vec2, Vec2];
} {
	const cos = Math.cos(angle);
	const sin = Math.sin(angle);
	const local: [Vec2, Vec2, Vec2] = [
		{ x: 0, y: -radius },
		{ x: radius * SQRT3_HALF, y: radius * 0.5 },
		{ x: -radius * SQRT3_HALF, y: radius * 0.5 },
	];
	const verts: [Vec2, Vec2, Vec2] = [
		{ x: cx + local[0].x * cos - local[0].y * sin, y: cy + local[0].x * sin + local[0].y * cos },
		{ x: cx + local[1].x * cos - local[1].y * sin, y: cy + local[1].x * sin + local[1].y * cos },
		{ x: cx + local[2].x * cos - local[2].y * sin, y: cy + local[2].x * sin + local[2].y * cos },
	];
	const normals: [Vec2, Vec2, Vec2] = [
		edgeOutwardNormal(verts[0], verts[1]),
		edgeOutwardNormal(verts[1], verts[2]),
		edgeOutwardNormal(verts[2], verts[0]),
	];
	return { verts, normals };
}

function edgeOutwardNormal(a: Vec2, b: Vec2): Vec2 {
	const dx = b.x - a.x;
	const dy = b.y - a.y;
	const len = Math.hypot(dx, dy) || 1;
	return { x: dy / len, y: -dx / len };
}

export function signedDistanceToPrism(
	px: number,
	py: number,
	verts: [Vec2, Vec2, Vec2],
	normals: [Vec2, Vec2, Vec2],
): number {
	let maxD = -Infinity;
	for (let i = 0; i < 3; i += 1) {
		const d = (px - verts[i].x) * normals[i].x + (py - verts[i].y) * normals[i].y;
		if (d > maxD) maxD = d;
	}
	return maxD;
}

function intersectRaySegment(
	ox: number,
	oy: number,
	dx: number,
	dy: number,
	ax: number,
	ay: number,
	bx: number,
	by: number,
): number {
	const ex = bx - ax;
	const ey = by - ay;
	const denom = dx * ey - dy * ex;
	if (Math.abs(denom) < 1e-7) return -1;
	const qpx = ax - ox;
	const qpy = ay - oy;
	const t = (qpx * ey - qpy * ex) / denom;
	const u = (qpx * dy - qpy * dx) / denom;
	if (t > EPS && u >= -1e-4 && u <= 1 + 1e-4) return t;
	return -1;
}

function refract2d(
	dx: number,
	dy: number,
	nx: number,
	ny: number,
	n1: number,
	n2: number,
): { hitTir: boolean; rx: number; ry: number; fresnel: number } {
	const cosI = Math.min(1, Math.max(0, -(dx * nx + dy * ny)));
	const r0Root = (n1 - n2) / (n1 + n2);
	const r0 = r0Root * r0Root;
	const oneMinus = 1 - cosI;
	const fresnel = r0 + (1 - r0) * oneMinus * oneMinus * oneMinus * oneMinus * oneMinus;
	const eta = n1 / n2;
	const sin2T = eta * eta * Math.max(0, 1 - cosI * cosI);
	if (sin2T >= 0.999) {
		const rx = dx + 2 * cosI * nx;
		const ry = dy + 2 * cosI * ny;
		const len = Math.hypot(rx, ry) || 1;
		return { hitTir: true, rx: rx / len, ry: ry / len, fresnel: 1 };
	}
	const cosT = Math.sqrt(Math.max(0, 1 - sin2T));
	const k = eta * cosI - cosT;
	const tx = eta * dx + k * nx;
	const ty = eta * dy + k * ny;
	const len = Math.hypot(tx, ty) || 1;
	return { hitTir: false, rx: tx / len, ry: ty / len, fresnel };
}

function findNextTriangleHit(
	ox: number,
	oy: number,
	dx: number,
	dy: number,
	verts: [Vec2, Vec2, Vec2],
	skipEdge: number,
): { edge: number; t: number; x: number; y: number } | null {
	let bestT = Infinity;
	let bestEdge = -1;
	for (let e = 0; e < 3; e += 1) {
		if (e === skipEdge) continue;
		const a = verts[e];
		const b = verts[(e + 1) % 3];
		const t = intersectRaySegment(ox, oy, dx, dy, a.x, a.y, b.x, b.y);
		if (t > EPS && t < bestT) {
			bestT = t;
			bestEdge = e;
		}
	}
	if (bestEdge < 0) return null;
	return { edge: bestEdge, t: bestT, x: ox + dx * bestT, y: oy + dy * bestT };
}

export function tracePrismOptics(state: PrismInteractiveState): PrismOpticalSnapshot {
	const { verts, normals } = getPrismVertices(
		state.prismX,
		state.prismY,
		state.prismRadius,
		state.prismAngle,
	);
	const beamDirX = Math.cos(state.beamAngle);
	const beamDirY = Math.sin(state.beamAngle);
	const perpX = -beamDirY;
	const perpY = beamDirX;
	const aspect = state.width / Math.max(1, state.height);
	const reach = Math.max(1.8, aspect * 1.35 + 0.9);

	let bestCornerAlign = -1;
	let bestCornerIdx = 0;
	for (let k = 0; k < 3; k += 1) {
		const vx = verts[k].x - state.prismX;
		const vy = verts[k].y - state.prismY;
		const vLen = Math.hypot(vx, vy) || 1;
		const align = (-beamDirX * vx - beamDirY * vy) / vLen;
		if (align > bestCornerAlign) {
			bestCornerAlign = align;
			bestCornerIdx = k;
		}
	}

	const cornerRaw = Math.min(1, Math.max(0, (bestCornerAlign - 0.964) / 0.032));
	const cornerFactor = cornerRaw * cornerRaw * (3 - 2 * cornerRaw);

	let edgeAimX = state.prismX;
	let edgeAimY = state.prismY;
	let bestFacing = 0;
	let facingEdge = -1;
	for (let e = 0; e < 3; e += 1) {
		const facing = -(beamDirX * normals[e].x + beamDirY * normals[e].y);
		if (facing > bestFacing) {
			bestFacing = facing;
			facingEdge = e;
		}
	}
	if (facingEdge >= 0) {
		const va = verts[facingEdge];
		const vb = verts[(facingEdge + 1) % 3];
		const midX = (va.x + vb.x) * 0.5;
		const midY = (va.y + vb.y) * 0.5;
		const blend = 0.22 * Math.min(1, bestFacing * 1.25) * (1 - cornerFactor);
		edgeAimX = state.prismX + (midX - state.prismX) * blend;
		edgeAimY = state.prismY + (midY - state.prismY) * blend;
	}

	const cv = verts[bestCornerIdx];
	const cvx = cv.x - state.prismX;
	const cvy = cv.y - state.prismY;
	const cvLen = Math.hypot(cvx, cvy) || 1;
	const cornerInset = state.prismRadius * 0.048;
	const cornerTargetX = cv.x - (cvx / cvLen) * cornerInset;
	const cornerTargetY = cv.y - (cvy / cvLen) * cornerInset;

	const aimX = edgeAimX + (cornerTargetX - edgeAimX) * cornerFactor;
	const aimY = edgeAimY + (cornerTargetY - edgeAimY) * cornerFactor;

	const beamOriginX = aimX - beamDirX * reach;
	const beamOriginY = aimY - beamDirY * reach;

	let entryEdge = -1;
	let bestT = Infinity;
	for (let e = 0; e < 3; e += 1) {
		const n = normals[e];
		if (beamDirX * n.x + beamDirY * n.y >= -1e-4) continue;
		const a = verts[e];
		const b = verts[(e + 1) % 3];
		const t = intersectRaySegment(beamOriginX, beamOriginY, beamDirX, beamDirY, a.x, a.y, b.x, b.y);
		if (t > EPS && t < bestT) {
			bestT = t;
			entryEdge = e;
		}
	}

	const entryHit = entryEdge >= 0;
	const entryX = entryHit ? beamOriginX + beamDirX * bestT : state.prismX;
	const entryY = entryHit ? beamOriginY + beamDirY * bestT : state.prismY;
	const entryNormal = entryHit ? normals[entryEdge] : { x: -beamDirX, y: -beamDirY };
	const cosEntry = Math.min(1, Math.max(0, -(beamDirX * entryNormal.x + beamDirY * entryNormal.y)));
	const reflRawX = beamDirX + 2 * cosEntry * entryNormal.x;
	const reflRawY = beamDirY + 2 * cosEntry * entryNormal.y;
	const reflLen = Math.hypot(reflRawX, reflRawY) || 1;
	const reflDir = { x: reflRawX / reflLen, y: reflRawY / reflLen };

	const meanEntryRefract = refract2d(beamDirX, beamDirY, entryNormal.x, entryNormal.y, 1.0, 1.52);
	const beamHalfW = state.prismRadius * (0.004 + 0.022 * cornerFactor);
	const slitSlots = [0.76, 0.96, 0.66, 1.0, 0.86];
	const bands: PrismBandTrace[] = [];

	for (let i = 0; i < PRISM_BANDS; i += 1) {
		const meta = BAND_META[i];
		if (!entryHit) {
			bands.push({
				p1x: state.prismX,
				p1y: state.prismY,
				p2x: state.prismX,
				p2y: state.prismY,
				exitOriginX: state.prismX,
				exitOriginY: state.prismY,
				exitDirX: beamDirX,
				exitDirY: beamDirY,
				r: meta.r,
				g: meta.g,
				b: meta.b,
				intensity: 0,
				tir: 0,
				spread: 0.08,
				u: meta.u,
			});
			continue;
		}

		const side = i % 2 === 0 ? -1 : 1;
		const slot = slitSlots[Math.floor(i / 2) % slitSlots.length];
		const slitOffset = side * slot * beamHalfW;
		const subOriginX = beamOriginX + perpX * slitOffset;
		const subOriginY = beamOriginY + perpY * slitOffset;

		let subEdge = entryEdge;
		let subT = bestT;
		let foundSub = false;
		let bestSubT = Infinity;
		for (let e = 0; e < 3; e += 1) {
			const n = normals[e];
			if (beamDirX * n.x + beamDirY * n.y >= -1e-4) continue;
			const a = verts[e];
			const b = verts[(e + 1) % 3];
			const t = intersectRaySegment(subOriginX, subOriginY, beamDirX, beamDirY, a.x, a.y, b.x, b.y);
			if (t > EPS && t < bestSubT) {
				bestSubT = t;
				subEdge = e;
				foundSub = true;
			}
		}
		if (foundSub) subT = bestSubT;
		const subEntryX = foundSub ? subOriginX + beamDirX * subT : entryX;
		const subEntryY = foundSub ? subOriginY + beamDirY * subT : entryY;
		const subNormal = normals[subEdge];

		const first = refract2d(beamDirX, beamDirY, subNormal.x, subNormal.y, 1.0, meta.ior);
		const transIn = Math.max(0.28, 1 - first.fresnel * 0.68);
		const hit1 = findNextTriangleHit(
			subEntryX + first.rx * 1e-4,
			subEntryY + first.ry * 1e-4,
			first.rx,
			first.ry,
			verts,
			subEdge,
		);

		if (!hit1) {
			bands.push({
				p1x: entryX,
				p1y: entryY,
				p2x: entryX,
				p2y: entryY,
				exitOriginX: entryX,
				exitOriginY: entryY,
				exitDirX: first.rx,
				exitDirY: first.ry,
				r: meta.r,
				g: meta.g,
				b: meta.b,
				intensity: 0.5,
				tir: 0,
				spread: 0.08,
				u: meta.u,
			});
			continue;
		}

		const n1Out = normals[hit1.edge];
		const exit1 = refract2d(first.rx, first.ry, -n1Out.x, -n1Out.y, meta.ior, 1.0);

		if (!exit1.hitTir) {
			const transOut = Math.max(0.22, 1 - exit1.fresnel * 0.65);
			bands.push({
				p1x: hit1.x,
				p1y: hit1.y,
				p2x: hit1.x,
				p2y: hit1.y,
				exitOriginX: hit1.x,
				exitOriginY: hit1.y,
				exitDirX: exit1.rx,
				exitDirY: exit1.ry,
				r: meta.r,
				g: meta.g,
				b: meta.b,
				intensity: transIn * transOut,
				tir: 0,
				spread: 0.062 + 0.025 * Math.abs(meta.u - 0.5),
				u: meta.u,
			});
			continue;
		}

		const hit2 = findNextTriangleHit(
			hit1.x + exit1.rx * 1e-4,
			hit1.y + exit1.ry * 1e-4,
			exit1.rx,
			exit1.ry,
			verts,
			hit1.edge,
		);

		if (!hit2) {
			bands.push({
				p1x: hit1.x,
				p1y: hit1.y,
				p2x: hit1.x,
				p2y: hit1.y,
				exitOriginX: hit1.x,
				exitOriginY: hit1.y,
				exitDirX: exit1.rx,
				exitDirY: exit1.ry,
				r: meta.r,
				g: meta.g,
				b: meta.b,
				intensity: transIn * 0.72,
				tir: 1,
				spread: 0.075,
				u: meta.u,
			});
			continue;
		}

		const n2Out = normals[hit2.edge];
		const exit2 = refract2d(exit1.rx, exit1.ry, -n2Out.x, -n2Out.y, meta.ior, 1.0);
		if (!exit2.hitTir) {
			const transOut = Math.max(0.28, 1 - exit2.fresnel * 0.6);
			bands.push({
				p1x: hit1.x,
				p1y: hit1.y,
				p2x: hit2.x,
				p2y: hit2.y,
				exitOriginX: hit2.x,
				exitOriginY: hit2.y,
				exitDirX: exit2.rx,
				exitDirY: exit2.ry,
				r: meta.r,
				g: meta.g,
				b: meta.b,
				intensity: transIn * transOut * 0.94,
				tir: 1,
				spread: 0.072 + 0.024 * Math.abs(meta.u - 0.5),
				u: meta.u,
			});
		} else {
			const hit3 = findNextTriangleHit(
				hit2.x + exit2.rx * 1e-4,
				hit2.y + exit2.ry * 1e-4,
				exit2.rx,
				exit2.ry,
				verts,
				hit2.edge,
			);
			const endX = hit3 ? hit3.x : hit2.x;
			const endY = hit3 ? hit3.y : hit2.y;
			const n3Out = hit3 ? normals[hit3.edge] : n2Out;
			const exit3 = refract2d(exit2.rx, exit2.ry, -n3Out.x, -n3Out.y, meta.ior, 1.0);
			bands.push({
				p1x: hit1.x,
				p1y: hit1.y,
				p2x: endX,
				p2y: endY,
				exitOriginX: endX,
				exitOriginY: endY,
				exitDirX: exit3.rx,
				exitDirY: exit3.ry,
				r: meta.r,
				g: meta.g,
				b: meta.b,
				intensity: transIn * 0.78,
				tir: 1,
				spread: 0.08,
				u: meta.u,
			});
		}
	}

	return {
		verts,
		normals,
		beamOrigin: { x: beamOriginX, y: beamOriginY },
		beamDir: { x: beamDirX, y: beamDirY },
		entry: { x: entryX, y: entryY },
		entryHit,
		entryFresnel: meanEntryRefract.fresnel,
		cornerFactor,
		reflDir,
		bands,
	};
}

export function packPrismUniforms(
	state: PrismInteractiveState,
	snapshot: PrismOpticalSnapshot,
	out: Float32Array,
) {
	const aspect = state.width / Math.max(1, state.height);
	const mobileFactor = aspect < 0.95 ? 1 : 0;

	out[0] = state.width;
	out[1] = state.height;
	out[2] = Math.max(1, state.viewportHeight);
	out[3] = state.time;

	out[4] = state.prismX;
	out[5] = state.prismY;
	out[6] = state.prismRadius;
	out[7] = state.prismAngle;

	out[8] = snapshot.beamOrigin.x;
	out[9] = snapshot.beamOrigin.y;
	out[10] = snapshot.beamDir.x;
	out[11] = snapshot.beamDir.y;

	out[12] = snapshot.entry.x;
	out[13] = snapshot.entry.y;
	out[14] = snapshot.entryHit ? 1 : 0;
	out[15] = snapshot.entryFresnel;

	out[16] = snapshot.reflDir.x;
	out[17] = snapshot.reflDir.y;
	out[18] = state.hoverMix;
	out[19] = state.pulseMix;

	out[20] = state.pointerX;
	out[21] = state.pointerY;
	out[22] = state.pointerActive;
	out[23] = state.revealAlpha;

	out[24] = snapshot.verts[0].x;
	out[25] = snapshot.verts[0].y;
	out[26] = snapshot.verts[1].x;
	out[27] = snapshot.verts[1].y;

	out[28] = snapshot.verts[2].x;
	out[29] = snapshot.verts[2].y;
	out[30] = snapshot.normals[0].x;
	out[31] = snapshot.normals[0].y;

	out[32] = snapshot.normals[1].x;
	out[33] = snapshot.normals[1].y;
	out[34] = snapshot.normals[2].x;
	out[35] = snapshot.normals[2].y;

	out[36] = mobileFactor;
	out[37] = state.dragMix;
	out[38] = snapshot.cornerFactor;
	out[39] = state.auraHueShift;

	const baseA = PRISM_HEAD_VEC4S * 4;
	const baseB = baseA + PRISM_BANDS * 4;
	const baseC = baseB + PRISM_BANDS * 4;
	const baseD = baseC + PRISM_BANDS * 4;

	for (let i = 0; i < PRISM_BANDS; i += 1) {
		const b = snapshot.bands[i];
		const o = i * 4;
		out[baseA + o] = b.p1x;
		out[baseA + o + 1] = b.p1y;
		out[baseA + o + 2] = b.p2x;
		out[baseA + o + 3] = b.p2y;

		out[baseB + o] = b.exitOriginX;
		out[baseB + o + 1] = b.exitOriginY;
		out[baseB + o + 2] = b.exitDirX;
		out[baseB + o + 3] = b.exitDirY;

		out[baseC + o] = b.r;
		out[baseC + o + 1] = b.g;
		out[baseC + o + 2] = b.b;
		out[baseC + o + 3] = b.intensity;

		out[baseD + o] = b.tir;
		out[baseD + o + 1] = b.spread;
		out[baseD + o + 2] = b.u;
		out[baseD + o + 3] = 0;
	}
}
