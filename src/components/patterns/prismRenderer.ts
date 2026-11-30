import {
	PRISM_BANDS,
	PRISM_HEAD_VEC4S,
	PRISM_UNIFORM_FLOATS,
	type PrismInteractiveState,
	type PrismOpticalSnapshot,
} from "./prismOptics.ts";

export type PrismBackend = "webgpu" | "webgl2";

export type PrismRenderer = {
	backend: PrismBackend;
	resize: (width: number, height: number, dpr: number) => void;
	render: (uniforms: Float32Array) => void;
	destroy: () => void;
};

const GPU_BUFFER_USAGE_UNIFORM = 0x0040;
const GPU_BUFFER_USAGE_COPY_DST = 0x0008;
const GPU_TEXTURE_USAGE_RENDER_ATTACHMENT = 0x0010;

const WGSL_SOURCE = `
struct Uniforms {
	head: array<vec4<f32>, 10>,
	rayA: array<vec4<f32>, 10>,
	rayB: array<vec4<f32>, 10>,
	rayC: array<vec4<f32>, 10>,
	rayD: array<vec4<f32>, 10>,
};

@group(0) @binding(0) var<uniform> u: Uniforms;

@vertex
fn vs_main(@builtin(vertex_index) vi: u32) -> @builtin(position) vec4<f32> {
	var pos = array<vec2<f32>, 3>(
		vec2<f32>(-1.0, -1.0),
		vec2<f32>(3.0, -1.0),
		vec2<f32>(-1.0, 3.0)
	);
	let p = pos[vi];
	return vec4<f32>(p, 0.0, 1.0);
}

fn hashIgn(px: vec2<f32>) -> f32 {
	let m = vec3<f32>(0.06711056, 0.00583715, 52.9829189);
	return fract(m.z * fract(dot(px, m.xy)));
}

fn segDist(p: vec2<f32>, a: vec2<f32>, b: vec2<f32>) -> vec2<f32> {
	let ab = b - a;
	let denom = max(dot(ab, ab), 1e-8);
	let t = clamp(dot(p - a, ab) / denom, 0.0, 1.0);
	let d = length(p - (a + ab * t));
	return vec2<f32>(d, t);
}

fn sdTriangle(p: vec2<f32>, p0: vec2<f32>, p1: vec2<f32>, p2: vec2<f32>) -> f32 {
	let e0 = p1 - p0;
	let e1 = p2 - p1;
	let e2 = p0 - p2;
	let v0 = p - p0;
	let v1 = p - p1;
	let v2 = p - p2;
	let pq0 = v0 - e0 * clamp(dot(v0, e0) / max(dot(e0, e0), 1e-8), 0.0, 1.0);
	let pq1 = v1 - e1 * clamp(dot(v1, e1) / max(dot(e1, e1), 1e-8), 0.0, 1.0);
	let pq2 = v2 - e2 * clamp(dot(v2, e2) / max(dot(e2, e2), 1e-8), 0.0, 1.0);
	let s = sign(e0.x * e2.y - e0.y * e2.x);
	let d0 = vec2<f32>(dot(pq0, pq0), s * (v0.x * e0.y - v0.y * e0.x));
	let d1 = vec2<f32>(dot(pq1, pq1), s * (v1.x * e1.y - v1.y * e1.x));
	let d2 = vec2<f32>(dot(pq2, pq2), s * (v2.x * e2.y - v2.y * e2.x));
	let d = min(min(d0, d1), d2);
	return -sqrt(d.x) * sign(d.y);
}

fn studioGround(screenY: f32, viewportH: f32) -> vec3<f32> {
	let vy = screenY / max(viewportH, 1.0);
	let c0 = vec3<f32>(1.0, 1.0, 1.0);
	let c1 = vec3<f32>(0.9686, 0.9725, 0.9882);
	let c2 = vec3<f32>(0.9451, 0.9529, 0.9725);
	let c3 = vec3<f32>(0.9333, 0.9451, 0.9686);
	let t1 = clamp((vy - 0.34) / 0.26, 0.0, 1.0);
	let t2 = clamp((vy - 0.60) / 0.22, 0.0, 1.0);
	let t3 = clamp((vy - 0.82) / 0.24, 0.0, 1.0);
	var col = mix(c0, c1, t1);
	col = mix(col, c2, t2);
	col = mix(col, c3, t3);
	return col;
}

fn hueRotate(c: vec3<f32>, angle: f32) -> vec3<f32> {
	let k = vec3<f32>(0.57735, 0.57735, 0.57735);
	let cs = cos(angle);
	return clamp(c * cs + cross(k, c) * sin(angle) + k * dot(k, c) * (1.0 - cs), vec3<f32>(0.0), vec3<f32>(1.0));
}

@fragment
fn fs_main(@builtin(position) fragPos: vec4<f32>) -> @location(0) vec4<f32> {
	let res = u.head[0].xy;
	let viewportH = u.head[0].z;
	let time = u.head[0].w;

	let prismPos = u.head[1].xy;
	let prismR = u.head[1].z;
	let prismAngle = u.head[1].w;

	let beamOrigin = u.head[2].xy;
	let beamDir = u.head[2].zw;

	let entry = u.head[3].xy;
	let entryHit = u.head[3].z;
	let entryFresnel = u.head[3].w;

	let reflDir = u.head[4].xy;
	let hoverMix = u.head[4].z;
	let pulseMix = u.head[4].w;

	let pointerPos = u.head[5].xy;
	let pointerActive = u.head[5].z;
	let reveal = u.head[5].w;

	let v0 = u.head[6].xy;
	let v1 = u.head[6].zw;
	let v2 = u.head[7].xy;

	let dragMix = u.head[9].y;
	let cornerFactor = u.head[9].z;
	let auraHueShift = u.head[9].w;

	let p = (fragPos.xy - 0.5 * res) / max(res.y, 1.0);
	let pxSize = 1.0 / max(res.y, 1.0);

	var col = studioGround(fragPos.y, viewportH);

	let bevel = prismR * 0.022;
	let rawTri = sdTriangle(p, v0, v1, v2);
	let dTri = rawTri - bevel;
	let inside = 1.0 - smoothstep(-pxSize * 1.15, pxSize * 1.15, dTri);
	let outside = 1.0 - inside;
	let apexDist = length(p - v0);

	if (dTri < 0.55 && outside > 0.001) {
		if (dTri < 0.14) {
			let shadowOffset = vec2<f32>(0.014, 0.028) * (1.0 + dragMix * 0.45);
			let dShadow = sdTriangle(p - shadowOffset, v0, v1, v2) - bevel;
			let shadowMask = smoothstep(0.085, -0.008, dShadow) * outside;
			col = mix(col, vec3<f32>(0.835, 0.858, 0.918), shadowMask * (0.34 - dragMix * 0.08) * reveal);
		}

		let e0 = segDist(p, v0, v1).x;
		let e1 = segDist(p, v1, v2).x;
		let e2 = segDist(p, v2, v0).x;

		let breathe = 0.94 + 0.06 * sin(time * 0.95);
		let auraGain = (0.88 + hoverMix * 0.18 + pulseMix * 0.28) * breathe * reveal;

		let leftTight = exp(-e2 * 22.0) * 0.72 + exp(-e2 * 6.2) * 0.28;
		let rightTight = exp(-e0 * 22.0) * 0.72 + exp(-e0 * 6.2) * 0.28;
		let baseTight = exp(-e1 * 24.0) * 0.55 + exp(-e1 * 7.4) * 0.18;
		let apexGlow = exp(-apexDist * 11.5) * 0.72 + exp(-apexDist * 3.8) * 0.24;

		let leftCol = mix(vec3<f32>(0.93, 0.22, 0.62), vec3<f32>(0.73, 0.34, 0.96), smoothstep(0.0, prismR * 1.4, length(p - v2)));
		let rightCol = mix(vec3<f32>(0.05, 0.52, 1.0), vec3<f32>(0.04, 0.78, 0.96), smoothstep(0.0, prismR * 1.4, length(p - v0)));
		let baseCol = vec3<f32>(0.115, 0.78, 0.71);
		let apexCol = vec3<f32>(0.74, 0.44, 1.0);

		let auraWeight = (leftTight * 0.92 + rightTight * 0.95 + baseTight * 0.54 + apexGlow * 0.65) * outside;
		let auraTintRaw = (leftCol * leftTight * 0.92 + rightCol * rightTight * 0.95 + baseCol * baseTight * 0.54 + apexCol * apexGlow * 0.65) / max(auraWeight, 1e-4);
		let auraTint = hueRotate(auraTintRaw, auraHueShift);
		let auraAlpha = (1.0 - exp(-auraWeight * 0.82)) * 0.56 * auraGain;
		col = mix(col, auraTint, auraAlpha);

		if (dTri < 0.06) {
			let rimEdgeOutside = exp(-max(dTri, 0.0) * 95.0) * outside;
			col = mix(col, mix(auraTint, vec3<f32>(1.0), 0.32), rimEdgeOutside * 0.64 * auraGain);
		}
	}

	var specColor = vec3<f32>(0.0);
	var specWeight = 0.0;
	var specCore = 0.0;

	var inColor = vec3<f32>(0.0);
	var inWeight = 0.0;

	if (entryHit > 0.5) {
		for (var i = 0; i < 10; i = i + 1) {
			let rA = u.rayA[i];
			let rB = u.rayB[i];
			let rC = u.rayC[i];
			let rD = u.rayD[i];

			let exitOrigin = rB.xy;
			let exitDir = rB.zw;
			let rgb = rC.rgb;
			let inten = rC.w;

			if (outside > 0.001) {
				let rel = p - exitOrigin;
				let s = dot(rel, exitDir);
				if (s > -0.025) {
					let perp = rel.x * (-exitDir.y) + rel.y * exitDir.x;
					let perpSq = perp * perp;
					let distAlong = max(s, 0.0);
					let w = 0.0095 + distAlong * rD.y * 1.15;
					let wHalo = w * 2.8 + 0.018;
					let wHaloSq2 = 2.0 * wHalo * wHalo;
					if (perpSq < wHaloSq2 * 5.0) {
						let fwd = smoothstep(-0.012, 0.024, s);
						let gCore = exp(-perpSq / (2.0 * w * w));
						let gHalo = exp(-perpSq / wHaloSq2);
						let atten = exp(-distAlong * 0.88) * (0.42 + 0.58 * exp(-distAlong * 1.15));
						let wSum = (gCore * 1.32 + gHalo * 0.36) * atten * fwd * inten;
						specColor = specColor + rgb * wSum;
						specWeight = specWeight + wSum;
						specCore = specCore + gCore * atten * fwd * inten;
					}
				}
			}

			if (inside > 0.001) {
				let p1 = rA.xy;
				let s1 = segDist(p, entry, p1);
				let wIn1 = mix(0.0056, 0.0155, s1.y);
				let gIn1 = exp(-(s1.x * s1.x) / (2.0 * wIn1 * wIn1));
				var wIn = gIn1 * inten;
				if (rD.x > 0.5) {
					let s2 = segDist(p, p1, rA.zw);
					let wIn2 = mix(0.013, 0.018, s2.y);
					let gIn2 = exp(-(s2.x * s2.x) / (2.0 * wIn2 * wIn2));
					wIn = max(wIn, gIn2 * inten * 0.92);
				}
				inColor = inColor + rgb * wIn;
				inWeight = inWeight + wIn;
			}
		}
	}

	if (specWeight > 1e-4) {
		let avgSpec = specColor / specWeight;
		let cMax = max(avgSpec.r, max(avgSpec.g, avgSpec.b));
		let cMin = min(avgSpec.r, min(avgSpec.g, avgSpec.b));
		let chroma = (cMax - cMin) / max(cMax, 1e-4);
		let pureHue = clamp(avgSpec / max(cMax, 1e-4), vec3<f32>(0.0), vec3<f32>(1.0));
		let chromaMask = smoothstep(0.06, 0.34, chroma);
		let beamAlpha = (1.0 - exp(-specWeight * (0.78 + cornerFactor * 0.38))) * 0.90 * reveal;
		let coreLift = clamp(specCore * 0.045 + (1.0 - chromaMask) * 0.78, 0.0, 0.88);
		let beamTint = mix(pureHue, vec3<f32>(1.0), coreLift);
		col = mix(col, vec3<f32>(0.84, 0.88, 0.96), beamAlpha * (1.0 - chromaMask) * 0.24 * outside);
		col = mix(col, beamTint, beamAlpha * outside * (0.26 + 0.74 * chromaMask));
	}

	if (entryHit > 0.5 && outside > 0.001) {
		let incSeg = segDist(p, beamOrigin, entry);
		if (incSeg.x < 0.09) {
			let incPerpVec = vec2<f32>(-beamDir.y, beamDir.x);
			let incSigned = dot(p - beamOrigin, incPerpVec);
			let beforeEntry = 1.0 - smoothstep(-0.004, 0.008, dot(p - entry, beamDir));
			let incFade = smoothstep(0.02, 0.30, incSeg.y) * beforeEntry;

			let dSq = incSeg.x * incSeg.x;
			let gShaft = exp(-dSq / (2.0 * 0.0068 * 0.0068)) * incFade * outside;
			let gHalo = exp(-dSq / (2.0 * 0.026 * 0.026)) * incFade * outside;
			let gCore = exp(-dSq / (2.0 * 0.0022 * 0.0022)) * incFade * outside;

			let fA = (incSigned - 0.0044) / 0.005;
			let fB = (incSigned + 0.0044) / 0.005;
			let fringeA = exp(-(fA * fA)) * incFade * outside;
			let fringeB = exp(-(fB * fB)) * incFade * outside;

			col = mix(col, vec3<f32>(0.80, 0.86, 0.96), gHalo * 0.24 * reveal);
			col = mix(col, vec3<f32>(0.06, 0.74, 0.98), fringeA * 0.24 * reveal);
			col = mix(col, vec3<f32>(0.92, 0.28, 0.72), fringeB * 0.22 * reveal);
			col = mix(col, vec3<f32>(0.76, 0.82, 0.94), gShaft * 0.28 * reveal);
			col = mix(col, vec3<f32>(1.0, 1.0, 1.0), gCore * 0.96 * reveal);
		}

		let reflRel = p - entry;
		let reflS = dot(reflRel, reflDir);
		if (reflS > 0.0 && reflS < 1.1) {
			let reflPerp = reflRel.x * (-reflDir.y) + reflRel.y * reflDir.x;
			let reflW = 0.0036 + reflS * 0.022;
			let reflSq = reflPerp * reflPerp;
			if (reflSq < reflW * reflW * 16.0) {
				let reflG = exp(-reflSq / (2.0 * reflW * reflW)) * exp(-reflS * 3.0) * smoothstep(0.0, 0.015, reflS);
				let reflStrength = clamp(entryFresnel * 1.4 + 0.10, 0.0, 0.52) * reflG * outside * reveal * (1.0 - cornerFactor * 0.72);
				col = mix(col, vec3<f32>(0.68, 0.80, 0.98), reflStrength * 0.42);
				col = mix(col, vec3<f32>(1.0), reflStrength * 0.54);
			}
		}

		let sparkDist = length(p - entry);
		if (sparkDist < 0.22) {
			let spark = exp(-sparkDist * 46.0) * 0.85 + exp(-sparkDist * 16.0) * 0.24;
			col = mix(col, vec3<f32>(0.76, 0.84, 1.0), spark * 0.34 * outside * reveal);
			col = mix(col, vec3<f32>(1.0), exp(-sparkDist * 75.0) * 0.94 * reveal);
		}
	}

	if (pointerActive > 0.01 && outside > 0.001) {
		let pd = length(p - pointerPos);
		if (pd < 0.12) {
			let emitter = exp(-pd * 32.0) * pointerActive * outside * reveal;
			let rOff = (pd - 0.018) / 0.0035;
			let emitterRing = exp(-(rOff * rOff)) * pointerActive * outside * reveal;
			col = mix(col, vec3<f32>(0.42, 0.62, 0.98), (emitter * 0.22 + emitterRing * 0.16));
			col = mix(col, vec3<f32>(1.0), exp(-pd * 75.0) * 0.65 * pointerActive * outside * reveal);
		}
	}

	if (inside > 0.001) {
		let relC = p - prismPos;
		let ca = cos(-prismAngle);
		let sa = sin(-prismAngle);
		let loc = vec2<f32>(relC.x * ca - relC.y * sa, relC.x * sa + relC.y * ca);
		let locNorm = loc / max(prismR, 1e-4);

		let ridge0 = segDist(p, prismPos, v0).x;
		let ridge1 = segDist(p, prismPos, v1).x;
		let ridge2 = segDist(p, prismPos, v2).x;
		let ridgeLine = exp(-min(min(ridge0, ridge1), ridge2) * 145.0);

		let fRight = smoothstep(-0.03, 0.03, locNorm.x) * smoothstep(0.26, -0.16, locNorm.y - locNorm.x * 0.577);
		let fLeft = smoothstep(0.03, -0.03, locNorm.x) * smoothstep(0.26, -0.16, locNorm.y + locNorm.x * 0.577);
		let fBottom = clamp(1.0 - fRight - fLeft, 0.0, 1.0);

		let glassLeft = vec3<f32>(0.985, 0.972, 0.998);
		let glassRight = vec3<f32>(0.946, 0.972, 1.0);
		let glassBase = vec3<f32>(0.922, 0.946, 0.982);
		var glass = glassLeft * fLeft + glassRight * fRight + glassBase * fBottom;

		let sheenArg = (locNorm.x * 0.68 + locNorm.y * 0.73 + 0.24) / 0.26;
		let sheenBand = exp(-(sheenArg * sheenArg));
		glass = mix(glass, vec3<f32>(1.0, 1.0, 1.0), sheenBand * 0.44);

		let innerDepth = max(-dTri, 0.0);
		let thickRim = exp(-innerDepth * 44.0);
		let deepBevel = exp(-innerDepth * 165.0);

		let edgeRimTint = hueRotate(
			mix(
				vec3<f32>(0.92, 0.28, 0.72),
				vec3<f32>(0.06, 0.62, 1.0),
				clamp(locNorm.x * 0.75 + 0.5, 0.0, 1.0)
			),
			auraHueShift
		);
		glass = mix(glass, edgeRimTint, thickRim * (0.34 + hoverMix * 0.14));

		if (inWeight > 1e-4) {
			let avgIn = inColor / inWeight;
			let inMax = max(avgIn.r, max(avgIn.g, avgIn.b));
			let inMin = min(avgIn.r, min(avgIn.g, avgIn.b));
			let inChroma = (inMax - inMin) / max(inMax, 1e-4);
			let inPure = clamp(avgIn / max(inMax, 1e-4), vec3<f32>(0.0), vec3<f32>(1.0));
			let inChromaMask = smoothstep(0.08, 0.36, inChroma);
			let nearEntry = exp(-length(p - entry) * 26.0);
			let whiteConv = clamp(nearEntry * 0.78 + (1.0 - inChromaMask) * 0.86, 0.0, 0.95);
			let beamInside = mix(inPure, vec3<f32>(1.0), whiteConv);
			let alphaIn = (1.0 - exp(-inWeight * (0.72 + cornerFactor * 0.36))) * 0.92;
			glass = mix(glass, vec3<f32>(0.84, 0.89, 0.98), alphaIn * (1.0 - inChromaMask) * 0.22);
			glass = mix(glass, beamInside, alphaIn);
		}

		glass = mix(glass, vec3<f32>(1.0), ridgeLine * (0.22 + hoverMix * 0.14));

		if (pulseMix > 0.005) {
			let ringR = (1.0 - pulseMix) * prismR * 1.15;
			let pArg = (length(relC) - ringR) / 0.022;
			let pulseWave = exp(-(pArg * pArg)) * pulseMix;
			glass = mix(glass, vec3<f32>(1.0), pulseWave * 0.68);
		}

		let fresnelSpec = exp(-abs(dTri) * 280.0);
		let glassContour = exp(-abs(dTri) * 540.0);
		glass = mix(glass, vec3<f32>(0.24, 0.30, 0.44), deepBevel * 0.18);
		glass = mix(glass, vec3<f32>(1.0), fresnelSpec * (0.78 + hoverMix * 0.20));
		glass = mix(glass, vec3<f32>(0.30, 0.38, 0.56), glassContour * 0.30);

		col = mix(col, glass, inside * reveal);
	}

	if (abs(dTri) < 0.015) {
		let outerHairline = exp(-abs(dTri) * 480.0);
		col = mix(col, vec3<f32>(0.36, 0.44, 0.62), outerHairline * 0.26 * reveal);
	}
	if (apexDist < 0.1) {
		let apexSpark = exp(-apexDist * 52.0);
		col = mix(col, vec3<f32>(1.0), apexSpark * (0.58 + hoverMix * 0.25) * reveal);
	}
	if (entryHit > 0.5 && cornerFactor > 0.01) {
		let cRel = p - entry;
		let cDist = length(cRel);
		if (cDist < 0.24) {
			let cPerp = vec2<f32>(-beamDir.y, beamDir.x);
			let cAlong = dot(cRel, beamDir);
			let cAcross = dot(cRel, cPerp);
			let cBloom = exp(-cDist * 18.0) * 0.38 + exp(-cDist * 56.0) * 0.96;
			let cStarA = exp(-abs(cAcross) * 200.0) * exp(-abs(cAlong) * 24.0);
			let cStarB = exp(-abs(cAlong) * 200.0) * exp(-abs(cAcross) * 22.0);
			let cStar = max(cStarA, cStarB) * 0.72;
			let cTint = hueRotate(
				mix(vec3<f32>(0.88, 0.34, 0.88), vec3<f32>(0.12, 0.72, 1.0), smoothstep(-0.06, 0.06, cAcross)),
				auraHueShift
			);
			col = mix(col, cTint, exp(-cDist * 16.0) * 0.42 * cornerFactor * reveal);
			col = mix(col, vec3<f32>(1.0), clamp((cBloom + cStar) * cornerFactor, 0.0, 1.0) * 0.94 * reveal);
		}
	}

	let vyNorm = fragPos.y / max(viewportH, 1.0);
	if (vyNorm < 0.30) {
		let topT = 1.0 - smoothstep(0.0, 0.30, vyNorm);
		let topWash = 0.56 * topT * topT;
		col = mix(col, vec3<f32>(1.0, 1.0, 1.0), topWash);
	}

	let grain = (hashIgn(fragPos.xy + vec2<f32>(fract(time) * 31.0, fract(time * 0.7) * 17.0)) - 0.5) * 0.0085;
	col = clamp(col + vec3<f32>(grain), vec3<f32>(0.0), vec3<f32>(1.0));

	return vec4<f32>(col, 1.0);
}
`;

const GLSL_VERT = `#version 300 es
precision highp float;
void main() {
	vec2 pos[3] = vec2[3](
		vec2(-1.0, -1.0),
		vec2(3.0, -1.0),
		vec2(-1.0, 3.0)
	);
	gl_Position = vec4(pos[gl_VertexID], 0.0, 1.0);
}
`;

const GLSL_FRAG = `#version 300 es
precision highp float;

uniform vec4 uHead[10];
uniform vec4 uRayA[10];
uniform vec4 uRayB[10];
uniform vec4 uRayC[10];
uniform vec4 uRayD[10];

out vec4 outColor;

float hashIgn(vec2 px) {
	vec3 m = vec3(0.06711056, 0.00583715, 52.9829189);
	return fract(m.z * fract(dot(px, m.xy)));
}

vec2 segDist(vec2 p, vec2 a, vec2 b) {
	vec2 ab = b - a;
	float denom = max(dot(ab, ab), 1e-8);
	float t = clamp(dot(p - a, ab) / denom, 0.0, 1.0);
	float d = length(p - (a + ab * t));
	return vec2(d, t);
}

float sdTriangle(vec2 p, vec2 p0, vec2 p1, vec2 p2) {
	vec2 e0 = p1 - p0;
	vec2 e1 = p2 - p1;
	vec2 e2 = p0 - p2;
	vec2 v0 = p - p0;
	vec2 v1 = p - p1;
	vec2 v2 = p - p2;
	vec2 pq0 = v0 - e0 * clamp(dot(v0, e0) / max(dot(e0, e0), 1e-8), 0.0, 1.0);
	vec2 pq1 = v1 - e1 * clamp(dot(v1, e1) / max(dot(e1, e1), 1e-8), 0.0, 1.0);
	vec2 pq2 = v2 - e2 * clamp(dot(v2, e2) / max(dot(e2, e2), 1e-8), 0.0, 1.0);
	float s = sign(e0.x * e2.y - e0.y * e2.x);
	vec2 d0 = vec2(dot(pq0, pq0), s * (v0.x * e0.y - v0.y * e0.x));
	vec2 d1 = vec2(dot(pq1, pq1), s * (v1.x * e1.y - v1.y * e1.x));
	vec2 d2 = vec2(dot(pq2, pq2), s * (v2.x * e2.y - v2.y * e2.x));
	vec2 d = min(min(d0, d1), d2);
	return -sqrt(d.x) * sign(d.y);
}

vec3 studioGround(float screenY, float viewportH) {
	float vy = screenY / max(viewportH, 1.0);
	vec3 c0 = vec3(1.0, 1.0, 1.0);
	vec3 c1 = vec3(0.9686, 0.9725, 0.9882);
	vec3 c2 = vec3(0.9451, 0.9529, 0.9725);
	vec3 c3 = vec3(0.9333, 0.9451, 0.9686);
	float t1 = clamp((vy - 0.34) / 0.26, 0.0, 1.0);
	float t2 = clamp((vy - 0.60) / 0.22, 0.0, 1.0);
	float t3 = clamp((vy - 0.82) / 0.24, 0.0, 1.0);
	vec3 col = mix(c0, c1, t1);
	col = mix(col, c2, t2);
	col = mix(col, c3, t3);
	return col;
}

vec3 hueRotate(vec3 c, float angle) {
	vec3 k = vec3(0.57735, 0.57735, 0.57735);
	float cs = cos(angle);
	return clamp(c * cs + cross(k, c) * sin(angle) + k * dot(k, c) * (1.0 - cs), 0.0, 1.0);
}

void main() {
	vec2 res = uHead[0].xy;
	float viewportH = uHead[0].z;
	float time = uHead[0].w;

	vec2 prismPos = uHead[1].xy;
	float prismR = uHead[1].z;
	float prismAngle = uHead[1].w;

	vec2 beamOrigin = uHead[2].xy;
	vec2 beamDir = uHead[2].zw;

	vec2 entry = uHead[3].xy;
	float entryHit = uHead[3].z;
	float entryFresnel = uHead[3].w;

	vec2 reflDir = uHead[4].xy;
	float hoverMix = uHead[4].z;
	float pulseMix = uHead[4].w;

	vec2 pointerPos = uHead[5].xy;
	float pointerActive = uHead[5].z;
	float reveal = uHead[5].w;

	vec2 v0 = uHead[6].xy;
	vec2 v1 = uHead[6].zw;
	vec2 v2 = uHead[7].xy;

	float dragMix = uHead[9].y;
	float cornerFactor = uHead[9].z;
	float auraHueShift = uHead[9].w;

	vec2 fragPos = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y);
	vec2 p = (fragPos - 0.5 * res) / max(res.y, 1.0);
	float pxSize = 1.0 / max(res.y, 1.0);

	vec3 col = studioGround(fragPos.y, viewportH);

	float bevel = prismR * 0.022;
	float rawTri = sdTriangle(p, v0, v1, v2);
	float dTri = rawTri - bevel;
	float inside = 1.0 - smoothstep(-pxSize * 1.15, pxSize * 1.15, dTri);
	float outside = 1.0 - inside;
	float apexDist = length(p - v0);

	if (dTri < 0.55 && outside > 0.001) {
		if (dTri < 0.14) {
			vec2 shadowOffset = vec2(0.014, 0.028) * (1.0 + dragMix * 0.45);
			float dShadow = sdTriangle(p - shadowOffset, v0, v1, v2) - bevel;
			float shadowMask = smoothstep(0.085, -0.008, dShadow) * outside;
			col = mix(col, vec3(0.835, 0.858, 0.918), shadowMask * (0.34 - dragMix * 0.08) * reveal);
		}

		float e0 = segDist(p, v0, v1).x;
		float e1 = segDist(p, v1, v2).x;
		float e2 = segDist(p, v2, v0).x;

		float breathe = 0.94 + 0.06 * sin(time * 0.95);
		float auraGain = (0.88 + hoverMix * 0.18 + pulseMix * 0.28) * breathe * reveal;

		float leftTight = exp(-e2 * 22.0) * 0.72 + exp(-e2 * 6.2) * 0.28;
		float rightTight = exp(-e0 * 22.0) * 0.72 + exp(-e0 * 6.2) * 0.28;
		float baseTight = exp(-e1 * 24.0) * 0.55 + exp(-e1 * 7.4) * 0.18;
		float apexGlow = exp(-apexDist * 11.5) * 0.72 + exp(-apexDist * 3.8) * 0.24;

		vec3 leftCol = mix(vec3(0.93, 0.22, 0.62), vec3(0.73, 0.34, 0.96), smoothstep(0.0, prismR * 1.4, length(p - v2)));
		vec3 rightCol = mix(vec3(0.05, 0.52, 1.0), vec3(0.04, 0.78, 0.96), smoothstep(0.0, prismR * 1.4, length(p - v0)));
		vec3 baseCol = vec3(0.115, 0.78, 0.71);
		vec3 apexCol = vec3(0.74, 0.44, 1.0);

		float auraWeight = (leftTight * 0.92 + rightTight * 0.95 + baseTight * 0.54 + apexGlow * 0.65) * outside;
		vec3 auraTintRaw = (leftCol * leftTight * 0.92 + rightCol * rightTight * 0.95 + baseCol * baseTight * 0.54 + apexCol * apexGlow * 0.65) / max(auraWeight, 1e-4);
		vec3 auraTint = hueRotate(auraTintRaw, auraHueShift);
		float auraAlpha = (1.0 - exp(-auraWeight * 0.82)) * 0.56 * auraGain;
		col = mix(col, auraTint, auraAlpha);

		if (dTri < 0.06) {
			float rimEdgeOutside = exp(-max(dTri, 0.0) * 95.0) * outside;
			col = mix(col, mix(auraTint, vec3(1.0), 0.32), rimEdgeOutside * 0.64 * auraGain);
		}
	}

	vec3 specColor = vec3(0.0);
	float specWeight = 0.0;
	float specCore = 0.0;

	vec3 inColor = vec3(0.0);
	float inWeight = 0.0;

	if (entryHit > 0.5) {
		for (int i = 0; i < 10; i++) {
			vec4 rA = uRayA[i];
			vec4 rB = uRayB[i];
			vec4 rC = uRayC[i];
			vec4 rD = uRayD[i];

			vec2 exitOrigin = rB.xy;
			vec2 exitDir = rB.zw;
			vec3 rgb = rC.rgb;
			float inten = rC.w;

			if (outside > 0.001) {
				vec2 rel = p - exitOrigin;
				float s = dot(rel, exitDir);
				if (s > -0.025) {
					float perp = rel.x * (-exitDir.y) + rel.y * exitDir.x;
					float perpSq = perp * perp;
					float distAlong = max(s, 0.0);
					float w = 0.0095 + distAlong * rD.y * 1.15;
					float wHalo = w * 2.8 + 0.018;
					float wHaloSq2 = 2.0 * wHalo * wHalo;
					if (perpSq < wHaloSq2 * 5.0) {
						float fwd = smoothstep(-0.012, 0.024, s);
						float gCore = exp(-perpSq / (2.0 * w * w));
						float gHalo = exp(-perpSq / wHaloSq2);
						float atten = exp(-distAlong * 0.88) * (0.42 + 0.58 * exp(-distAlong * 1.15));
						float wSum = (gCore * 1.32 + gHalo * 0.36) * atten * fwd * inten;
						specColor += rgb * wSum;
						specWeight += wSum;
						specCore += gCore * atten * fwd * inten;
					}
				}
			}

			if (inside > 0.001) {
				vec2 p1 = rA.xy;
				vec2 s1 = segDist(p, entry, p1);
				float wIn1 = mix(0.0056, 0.0155, s1.y);
				float gIn1 = exp(-(s1.x * s1.x) / (2.0 * wIn1 * wIn1));
				float wIn = gIn1 * inten;
				if (rD.x > 0.5) {
					vec2 s2 = segDist(p, p1, rA.zw);
					float wIn2 = mix(0.013, 0.018, s2.y);
					float gIn2 = exp(-(s2.x * s2.x) / (2.0 * wIn2 * wIn2));
					wIn = max(wIn, gIn2 * inten * 0.92);
				}
				inColor += rgb * wIn;
				inWeight += wIn;
			}
		}
	}

	if (specWeight > 1e-4) {
		vec3 avgSpec = specColor / specWeight;
		float cMax = max(avgSpec.r, max(avgSpec.g, avgSpec.b));
		float cMin = min(avgSpec.r, min(avgSpec.g, avgSpec.b));
		float chroma = (cMax - cMin) / max(cMax, 1e-4);
		vec3 pureHue = clamp(avgSpec / max(cMax, 1e-4), 0.0, 1.0);
		float chromaMask = smoothstep(0.06, 0.34, chroma);
		float beamAlpha = (1.0 - exp(-specWeight * (0.78 + cornerFactor * 0.38))) * 0.90 * reveal;
		float coreLift = clamp(specCore * 0.045 + (1.0 - chromaMask) * 0.78, 0.0, 0.88);
		vec3 beamTint = mix(pureHue, vec3(1.0), coreLift);
		col = mix(col, vec3(0.84, 0.88, 0.96), beamAlpha * (1.0 - chromaMask) * 0.24 * outside);
		col = mix(col, beamTint, beamAlpha * outside * (0.26 + 0.74 * chromaMask));
	}

	if (entryHit > 0.5 && outside > 0.001) {
		vec2 incSeg = segDist(p, beamOrigin, entry);
		if (incSeg.x < 0.09) {
			vec2 incPerpVec = vec2(-beamDir.y, beamDir.x);
			float incSigned = dot(p - beamOrigin, incPerpVec);
			float beforeEntry = 1.0 - smoothstep(-0.004, 0.008, dot(p - entry, beamDir));
			float incFade = smoothstep(0.02, 0.30, incSeg.y) * beforeEntry;

			float dSq = incSeg.x * incSeg.x;
			float gShaft = exp(-dSq / (2.0 * 0.0068 * 0.0068)) * incFade * outside;
			float gHalo = exp(-dSq / (2.0 * 0.026 * 0.026)) * incFade * outside;
			float gCore = exp(-dSq / (2.0 * 0.0022 * 0.0022)) * incFade * outside;

			float fA = (incSigned - 0.0044) / 0.005;
			float fB = (incSigned + 0.0044) / 0.005;
			float fringeA = exp(-(fA * fA)) * incFade * outside;
			float fringeB = exp(-(fB * fB)) * incFade * outside;

			col = mix(col, vec3(0.80, 0.86, 0.96), gHalo * 0.24 * reveal);
			col = mix(col, vec3(0.06, 0.74, 0.98), fringeA * 0.24 * reveal);
			col = mix(col, vec3(0.92, 0.28, 0.72), fringeB * 0.22 * reveal);
			col = mix(col, vec3(0.76, 0.82, 0.94), gShaft * 0.28 * reveal);
			col = mix(col, vec3(1.0, 1.0, 1.0), gCore * 0.96 * reveal);
		}

		vec2 reflRel = p - entry;
		float reflS = dot(reflRel, reflDir);
		if (reflS > 0.0 && reflS < 1.1) {
			float reflPerp = reflRel.x * (-reflDir.y) + reflRel.y * reflDir.x;
			float reflW = 0.0036 + reflS * 0.022;
			float reflSq = reflPerp * reflPerp;
			if (reflSq < reflW * reflW * 16.0) {
				float reflG = exp(-reflSq / (2.0 * reflW * reflW)) * exp(-reflS * 3.0) * smoothstep(0.0, 0.015, reflS);
				float reflStrength = clamp(entryFresnel * 1.4 + 0.10, 0.0, 0.52) * reflG * outside * reveal * (1.0 - cornerFactor * 0.72);
				col = mix(col, vec3(0.68, 0.80, 0.98), reflStrength * 0.42);
				col = mix(col, vec3(1.0), reflStrength * 0.54);
			}
		}

		float sparkDist = length(p - entry);
		if (sparkDist < 0.22) {
			float spark = exp(-sparkDist * 46.0) * 0.85 + exp(-sparkDist * 16.0) * 0.24;
			col = mix(col, vec3(0.76, 0.84, 1.0), spark * 0.34 * outside * reveal);
			col = mix(col, vec3(1.0), exp(-sparkDist * 75.0) * 0.94 * reveal);
		}
	}

	if (pointerActive > 0.01 && outside > 0.001) {
		float pd = length(p - pointerPos);
		if (pd < 0.12) {
			float emitter = exp(-pd * 32.0) * pointerActive * outside * reveal;
			float rOff = (pd - 0.018) / 0.0035;
			float emitterRing = exp(-(rOff * rOff)) * pointerActive * outside * reveal;
			col = mix(col, vec3(0.42, 0.62, 0.98), (emitter * 0.22 + emitterRing * 0.16));
			col = mix(col, vec3(1.0), exp(-pd * 75.0) * 0.65 * pointerActive * outside * reveal);
		}
	}

	if (inside > 0.001) {
		vec2 relC = p - prismPos;
		float ca = cos(-prismAngle);
		float sa = sin(-prismAngle);
		vec2 loc = vec2(relC.x * ca - relC.y * sa, relC.x * sa + relC.y * ca);
		vec2 locNorm = loc / max(prismR, 1e-4);

		float ridge0 = segDist(p, prismPos, v0).x;
		float ridge1 = segDist(p, prismPos, v1).x;
		float ridge2 = segDist(p, prismPos, v2).x;
		float ridgeLine = exp(-min(min(ridge0, ridge1), ridge2) * 145.0);

		float fRight = smoothstep(-0.03, 0.03, locNorm.x) * smoothstep(0.26, -0.16, locNorm.y - locNorm.x * 0.577);
		float fLeft = smoothstep(0.03, -0.03, locNorm.x) * smoothstep(0.26, -0.16, locNorm.y + locNorm.x * 0.577);
		float fBottom = clamp(1.0 - fRight - fLeft, 0.0, 1.0);

		vec3 glassLeft = vec3(0.985, 0.972, 0.998);
		vec3 glassRight = vec3(0.946, 0.972, 1.0);
		vec3 glassBase = vec3(0.922, 0.946, 0.982);
		vec3 glass = glassLeft * fLeft + glassRight * fRight + glassBase * fBottom;

		float sheenArg = (locNorm.x * 0.68 + locNorm.y * 0.73 + 0.24) / 0.26;
		float sheenBand = exp(-(sheenArg * sheenArg));
		glass = mix(glass, vec3(1.0, 1.0, 1.0), sheenBand * 0.44);

		float innerDepth = max(-dTri, 0.0);
		float thickRim = exp(-innerDepth * 44.0);
		float deepBevel = exp(-innerDepth * 165.0);

		vec3 edgeRimTint = hueRotate(
			mix(
				vec3(0.92, 0.28, 0.72),
				vec3(0.06, 0.62, 1.0),
				clamp(locNorm.x * 0.75 + 0.5, 0.0, 1.0)
			),
			auraHueShift
		);
		glass = mix(glass, edgeRimTint, thickRim * (0.34 + hoverMix * 0.14));

		if (inWeight > 1e-4) {
			vec3 avgIn = inColor / inWeight;
			float inMax = max(avgIn.r, max(avgIn.g, avgIn.b));
			float inMin = min(avgIn.r, min(avgIn.g, avgIn.b));
			float inChroma = (inMax - inMin) / max(inMax, 1e-4);
			vec3 inPure = clamp(avgIn / max(inMax, 1e-4), 0.0, 1.0);
			float inChromaMask = smoothstep(0.08, 0.36, inChroma);
			float nearEntry = exp(-length(p - entry) * 26.0);
			float whiteConv = clamp(nearEntry * 0.78 + (1.0 - inChromaMask) * 0.86, 0.0, 0.95);
			vec3 beamInside = mix(inPure, vec3(1.0), whiteConv);
			float alphaIn = (1.0 - exp(-inWeight * (0.72 + cornerFactor * 0.36))) * 0.92;
			glass = mix(glass, vec3(0.84, 0.89, 0.98), alphaIn * (1.0 - inChromaMask) * 0.22);
			glass = mix(glass, beamInside, alphaIn);
		}

		glass = mix(glass, vec3(1.0), ridgeLine * (0.22 + hoverMix * 0.14));

		if (pulseMix > 0.005) {
			float ringR = (1.0 - pulseMix) * prismR * 1.15;
			float pArg = (length(relC) - ringR) / 0.022;
			float pulseWave = exp(-(pArg * pArg)) * pulseMix;
			glass = mix(glass, vec3(1.0), pulseWave * 0.68);
		}

		float fresnelSpec = exp(-abs(dTri) * 280.0);
		float glassContour = exp(-abs(dTri) * 540.0);
		glass = mix(glass, vec3(0.24, 0.30, 0.44), deepBevel * 0.18);
		glass = mix(glass, vec3(1.0), fresnelSpec * (0.78 + hoverMix * 0.20));
		glass = mix(glass, vec3(0.30, 0.38, 0.56), glassContour * 0.30);

		col = mix(col, glass, inside * reveal);
	}

	if (abs(dTri) < 0.015) {
		float outerHairline = exp(-abs(dTri) * 480.0);
		col = mix(col, vec3(0.36, 0.44, 0.62), outerHairline * 0.26 * reveal);
	}
	if (apexDist < 0.1) {
		float apexSpark = exp(-apexDist * 52.0);
		col = mix(col, vec3(1.0), apexSpark * (0.58 + hoverMix * 0.25) * reveal);
	}
	if (entryHit > 0.5 && cornerFactor > 0.01) {
		vec2 cRel = p - entry;
		float cDist = length(cRel);
		if (cDist < 0.24) {
			vec2 cPerp = vec2(-beamDir.y, beamDir.x);
			float cAlong = dot(cRel, beamDir);
			float cAcross = dot(cRel, cPerp);
			float cBloom = exp(-cDist * 18.0) * 0.38 + exp(-cDist * 56.0) * 0.96;
			float cStarA = exp(-abs(cAcross) * 200.0) * exp(-abs(cAlong) * 24.0);
			float cStarB = exp(-abs(cAlong) * 200.0) * exp(-abs(cAcross) * 22.0);
			float cStar = max(cStarA, cStarB) * 0.72;
			vec3 cTint = hueRotate(
				mix(vec3(0.88, 0.34, 0.88), vec3(0.12, 0.72, 1.0), smoothstep(-0.06, 0.06, cAcross)),
				auraHueShift
			);
			col = mix(col, cTint, exp(-cDist * 16.0) * 0.42 * cornerFactor * reveal);
			col = mix(col, vec3(1.0), clamp((cBloom + cStar) * cornerFactor, 0.0, 1.0) * 0.94 * reveal);
		}
	}

	float vyNorm = fragPos.y / max(viewportH, 1.0);
	if (vyNorm < 0.30) {
		float topT = 1.0 - smoothstep(0.0, 0.30, vyNorm);
		float topWash = 0.56 * topT * topT;
		col = mix(col, vec3(1.0, 1.0, 1.0), topWash);
	}

	float grain = (hashIgn(fragPos + vec2(fract(time) * 31.0, fract(time * 0.7) * 17.0)) - 0.5) * 0.0085;
	col = clamp(col + vec3(grain), 0.0, 1.0);

	outColor = vec4(col, 1.0);
}
`;

async function createWebGpuRenderer(canvas: HTMLCanvasElement): Promise<PrismRenderer | null> {
	if (!("gpu" in navigator) || !navigator.gpu) return null;

	try {
		const gpu = navigator.gpu;
		const adapter = await gpu.requestAdapter({ powerPreference: "high-performance" });
		if (!adapter) return null;
		const device = await adapter.requestDevice();
		if (!device) return null;
		const ctx = canvas.getContext("webgpu") as GPUCanvasContext | null;
		if (!ctx) {
			device.destroy();
			return null;
		}

		const format = gpu.getPreferredCanvasFormat();
		const configure = () => {
			ctx.configure({
				device,
				format,
				alphaMode: "premultiplied",
				usage: GPU_TEXTURE_USAGE_RENDER_ATTACHMENT,
			});
		};
		configure();

		const module = device.createShaderModule({ code: WGSL_SOURCE });
		const pipeline = device.createRenderPipeline({
			layout: "auto",
			vertex: { module, entryPoint: "vs_main" },
			fragment: {
				module,
				entryPoint: "fs_main",
				targets: [{ format }],
			},
			primitive: { topology: "triangle-list" },
		});

		const uniformBuffer = device.createBuffer({
			size: PRISM_UNIFORM_FLOATS * 4,
			usage: GPU_BUFFER_USAGE_UNIFORM | GPU_BUFFER_USAGE_COPY_DST,
		});

		const bindGroup = device.createBindGroup({
			layout: pipeline.getBindGroupLayout(0),
			entries: [{ binding: 0, resource: { buffer: uniformBuffer } }],
		});

		let destroyed = false;
		device.lost.then(() => {
			destroyed = true;
		});

		return {
			backend: "webgpu",
			resize(width: number, height: number, dpr: number) {
				if (destroyed) return;
				const pw = Math.max(1, Math.round(width * dpr));
				const ph = Math.max(1, Math.round(height * dpr));
				if (canvas.width !== pw || canvas.height !== ph) {
					canvas.width = pw;
					canvas.height = ph;
					configure();
				}
			},
			render(uniforms: Float32Array) {
				if (destroyed || canvas.width < 1 || canvas.height < 1) return;
				device.queue.writeBuffer(
					uniformBuffer,
					0,
					uniforms.buffer,
					uniforms.byteOffset,
					uniforms.byteLength,
				);
				const encoder = device.createCommandEncoder();
				const view = ctx.getCurrentTexture().createView();
				const pass = encoder.beginRenderPass({
					colorAttachments: [
						{
							view,
							clearValue: { r: 1, g: 1, b: 1, a: 1 },
							loadOp: "clear",
							storeOp: "store",
						},
					],
				});
				pass.setPipeline(pipeline);
				pass.setBindGroup(0, bindGroup);
				pass.draw(3, 1, 0, 0);
				pass.end();
				device.queue.submit([encoder.finish()]);
			},
			destroy() {
				if (destroyed) return;
				destroyed = true;
				uniformBuffer.destroy();
				ctx.unconfigure();
				device.destroy();
			},
		};
	} catch {
		return null;
	}
}

function compileShader(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader | null {
	const shader = gl.createShader(type);
	if (!shader) return null;
	gl.shaderSource(shader, source);
	gl.compileShader(shader);
	if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
		gl.deleteShader(shader);
		return null;
	}
	return shader;
}

function createWebGl2Renderer(canvas: HTMLCanvasElement): PrismRenderer | null {
	const gl = canvas.getContext("webgl2", {
		alpha: false,
		antialias: false,
		depth: false,
		stencil: false,
		preserveDrawingBuffer: false,
		powerPreference: "high-performance",
	});
	if (!gl) return null;

	const vs = compileShader(gl, gl.VERTEX_SHADER, GLSL_VERT);
	const fs = compileShader(gl, gl.FRAGMENT_SHADER, GLSL_FRAG);
	if (!vs || !fs) {
		if (vs) gl.deleteShader(vs);
		if (fs) gl.deleteShader(fs);
		return null;
	}

	const program = gl.createProgram();
	if (!program) {
		gl.deleteShader(vs);
		gl.deleteShader(fs);
		return null;
	}
	gl.attachShader(program, vs);
	gl.attachShader(program, fs);
	gl.linkProgram(program);
	gl.deleteShader(vs);
	gl.deleteShader(fs);

	if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
		gl.deleteProgram(program);
		return null;
	}

	const vao = gl.createVertexArray();
	const locHead = gl.getUniformLocation(program, "uHead");
	const locRayA = gl.getUniformLocation(program, "uRayA");
	const locRayB = gl.getUniformLocation(program, "uRayB");
	const locRayC = gl.getUniformLocation(program, "uRayC");
	const locRayD = gl.getUniformLocation(program, "uRayD");

	const headLen = PRISM_HEAD_VEC4S * 4;
	const bandLen = PRISM_BANDS * 4;
	let destroyed = false;

	return {
		backend: "webgl2",
		resize(width: number, height: number, dpr: number) {
			if (destroyed) return;
			const pw = Math.max(1, Math.round(width * dpr));
			const ph = Math.max(1, Math.round(height * dpr));
			if (canvas.width !== pw || canvas.height !== ph) {
				canvas.width = pw;
				canvas.height = ph;
			}
			gl.viewport(0, 0, canvas.width, canvas.height);
		},
		render(uniforms: Float32Array) {
			if (destroyed || canvas.width < 1 || canvas.height < 1) return;
			gl.viewport(0, 0, canvas.width, canvas.height);
			gl.useProgram(program);
			gl.bindVertexArray(vao);
			gl.uniform4fv(locHead, uniforms.subarray(0, headLen));
			gl.uniform4fv(locRayA, uniforms.subarray(headLen, headLen + bandLen));
			gl.uniform4fv(locRayB, uniforms.subarray(headLen + bandLen, headLen + bandLen * 2));
			gl.uniform4fv(locRayC, uniforms.subarray(headLen + bandLen * 2, headLen + bandLen * 3));
			gl.uniform4fv(locRayD, uniforms.subarray(headLen + bandLen * 3, headLen + bandLen * 4));
			gl.drawArrays(gl.TRIANGLES, 0, 3);
		},
		destroy() {
			if (destroyed) return;
			destroyed = true;
			gl.deleteVertexArray(vao);
			gl.deleteProgram(program);
		},
	};
}

export async function createPrismRenderer(canvas: HTMLCanvasElement): Promise<PrismRenderer | null> {
	const webgpu = await createWebGpuRenderer(canvas);
	if (webgpu) return webgpu;
	return createWebGl2Renderer(canvas);
}

function rotateRgb(r: number, g: number, b: number, angle: number): [number, number, number] {
	const k = 0.57735;
	const cs = Math.cos(angle);
	const sn = Math.sin(angle);
	const dot = k * (r + g + b);
	const nr = r * cs + k * (b - g) * sn + k * dot * (1 - cs);
	const ng = g * cs + k * (r - b) * sn + k * dot * (1 - cs);
	const nb = b * cs + k * (g - r) * sn + k * dot * (1 - cs);
	return [
		Math.round(Math.min(255, Math.max(0, nr))),
		Math.round(Math.min(255, Math.max(0, ng))),
		Math.round(Math.min(255, Math.max(0, nb))),
	];
}

export function drawPrism2DFallback(
	c: CanvasRenderingContext2D,
	state: PrismInteractiveState,
	snapshot: PrismOpticalSnapshot,
	alpha: number,
) {
	const w = state.width;
	const h = state.height;
	const toPx = (x: number, y: number) => ({
		x: w * 0.5 + x * h,
		y: h * 0.5 + y * h,
	});
	const verts = snapshot.verts.map((v) => toPx(v.x, v.y));
	const entry = toPx(snapshot.entry.x, snapshot.entry.y);
	const origin = toPx(snapshot.beamOrigin.x, snapshot.beamOrigin.y);
	const reach = Math.hypot(w, h) * 0.9;

	c.save();
	c.globalAlpha = alpha;

	const cx = w * 0.5 + state.prismX * h;
	const cy = h * 0.5 + state.prismY * h;
	const haloR = state.prismRadius * h * 2.1;
	const [h1r, h1g, h1b] = rotateRgb(191, 90, 242, state.auraHueShift);
	const [h2r, h2g, h2b] = rotateRgb(10, 132, 255, state.auraHueShift);
	const halo = c.createRadialGradient(cx, cy, state.prismRadius * h * 0.3, cx, cy, haloR);
	halo.addColorStop(0, `rgba(${h1r}, ${h1g}, ${h1b}, 0.24)`);
	halo.addColorStop(0.5, `rgba(${h2r}, ${h2g}, ${h2b}, 0.14)`);
	halo.addColorStop(1, "rgba(255, 255, 255, 0)");
	c.fillStyle = halo;
	c.fillRect(cx - haloR, cy - haloR, haloR * 2, haloR * 2);

	c.lineCap = "round";
	for (let i = 0; i < snapshot.bands.length; i += 1) {
		const band = snapshot.bands[i];
		if (band.intensity <= 0.01) continue;
		const exitP = toPx(band.exitOriginX, band.exitOriginY);
		const endX = exitP.x + band.exitDirX * reach;
		const endY = exitP.y + band.exitDirY * reach;
		const grad = c.createLinearGradient(exitP.x, exitP.y, endX, endY);
		const r = Math.round(band.r * 255);
		const g = Math.round(band.g * 255);
		const b = Math.round(band.b * 255);
		grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${0.38 * band.intensity})`);
		grad.addColorStop(0.45, `rgba(${r}, ${g}, ${b}, ${0.16 * band.intensity})`);
		grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
		c.strokeStyle = grad;
		c.lineWidth = Math.max(10, h * 0.042);
		c.beginPath();
		c.moveTo(exitP.x, exitP.y);
		c.lineTo(endX, endY);
		c.stroke();
	}

	c.strokeStyle = "rgba(180, 194, 224, 0.5)";
	c.lineWidth = Math.max(3, h * 0.008);
	c.beginPath();
	c.moveTo(origin.x, origin.y);
	c.lineTo(entry.x, entry.y);
	c.stroke();

	c.beginPath();
	c.moveTo(verts[0].x, verts[0].y);
	c.lineTo(verts[1].x, verts[1].y);
	c.lineTo(verts[2].x, verts[2].y);
	c.closePath();
	c.fillStyle = "rgba(244, 246, 255, 0.9)";
	c.fill();
	c.strokeStyle = "rgba(96, 118, 168, 0.4)";
	c.lineWidth = Math.max(1.5, h * 0.0022);
	c.stroke();
	c.restore();
}
