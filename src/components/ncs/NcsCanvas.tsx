"use client";

import { useEffect, useRef, type PointerEvent as ReactPointerEvent, type RefObject } from "react";
import {
	NcsGeometryBuilder,
	parseHexColor,
	sampleBandStrength,
	smoothAudioLevel,
	type NcsParams,
} from "./ncsEngine.ts";

type Props = {
	params: NcsParams;
	analyserRef: RefObject<AnalyserNode | null>;
	sampleRateRef: RefObject<number>;
	playingRef: RefObject<boolean>;
	meterRef: RefObject<HTMLDivElement | null>;
	panelOpen: boolean;
	ariaLabel: string;
};

const VERT_SRC = `#version 300 es
precision highp float;
layout(location = 0) in vec3 a_pos;
uniform mat4 u_mvp;
uniform float u_pointSize;
uniform float u_pxScale;
uniform float u_dpr;
uniform float u_maxPoint;
uniform float u_offsetX;
out float v_depth;
void main() {
	vec4 clip = u_mvp * vec4(a_pos, 1.0);
	clip.x += u_offsetX * clip.w;
	gl_Position = clip;
	float persp = 1024.0 / max(clip.w, 120.0);
	float ps = max(1.2, u_pointSize * u_pxScale * persp * u_dpr);
	gl_PointSize = min(ps, u_maxPoint);
	v_depth = clamp(-a_pos.z / 420.0, 0.0, 1.0);
}
`;

const FRAG_SRC = `#version 300 es
precision highp float;
uniform vec3 u_color;
uniform float u_alpha;
uniform float u_glow;
in float v_depth;
out vec4 outColor;
void main() {
	vec2 p = gl_PointCoord * 2.0 - 1.0;
	float r2 = dot(p, p);
	if (r2 > 1.0) discard;
	float r = sqrt(r2);
	float soft = (1.0 - r2);
	float shape = mix(smoothstep(1.0, 0.2, r), soft * soft * soft, u_glow);
	float shade = mix(1.0, 0.72, v_depth);
	outColor = vec4(u_color, shape * u_alpha * shade);
}
`;

const STAR_VERT_SRC = `#version 300 es
precision highp float;
layout(location = 0) in vec3 a_star;
uniform float u_dpr;
out float v_bright;
void main() {
	gl_Position = vec4(a_star.xy, 0.99, 1.0);
	gl_PointSize = max(1.0, (0.8 + a_star.z * 1.1) * u_dpr);
	v_bright = 0.08 + a_star.z * 0.22;
}
`;

const STAR_FRAG_SRC = `#version 300 es
precision highp float;
in float v_bright;
out vec4 outColor;
void main() {
	vec2 p = gl_PointCoord * 2.0 - 1.0;
	float r2 = dot(p, p);
	if (r2 > 1.0) discard;
	float a = (1.0 - r2) * (1.0 - r2) * v_bright;
	outColor = vec4(0.95, 0.95, 0.97, a);
}
`;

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

function createProgram(gl: WebGL2RenderingContext, vertSrc: string, fragSrc: string): WebGLProgram | null {
	const vs = compileShader(gl, gl.VERTEX_SHADER, vertSrc);
	const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
	if (!vs || !fs) {
		if (vs) gl.deleteShader(vs);
		if (fs) gl.deleteShader(fs);
		return null;
	}
	const prog = gl.createProgram();
	if (!prog) {
		gl.deleteShader(vs);
		gl.deleteShader(fs);
		return null;
	}
	gl.attachShader(prog, vs);
	gl.attachShader(prog, fs);
	gl.linkProgram(prog);
	gl.deleteShader(vs);
	gl.deleteShader(fs);
	if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
		gl.deleteProgram(prog);
		return null;
	}
	return prog;
}

function buildStars(count: number): Float32Array {
	const data = new Float32Array(count * 3);
	let seed = 5302026;
	const next = () => {
		seed = (seed * 1664525 + 1013904223) >>> 0;
		return seed / 4294967296;
	};
	for (let i = 0; i < count; i++) {
		data[i * 3] = next() * 2 - 1;
		data[i * 3 + 1] = next() * 2 - 1;
		data[i * 3 + 2] = Math.pow(next(), 2.2);
	}
	return data;
}

function writeMvp(out: Float32Array, aspect: number, rotX: number, rotY: number) {
	const camZ = 1024;
	const baseF = aspect < 1 ? (camZ / 540) * aspect : camZ / 540;
	const near = 32;
	const far = 12000;
	const nf = 1 / (near - far);

	const cx = Math.cos(rotX);
	const sx = Math.sin(rotX);
	const cy = Math.cos(rotY);
	const sy = Math.sin(rotY);

	const r00 = cy;
	const r01 = sx * sy;
	const r02 = cx * sy;
	const r10 = 0;
	const r11 = cx;
	const r12 = -sx;
	const r20 = -sy;
	const r21 = sx * cy;
	const r22 = cx * cy;

	const p00 = baseF / Math.max(aspect, 0.25);
	const p11 = baseF;
	const p22 = (far + near) * nf;
	const p23 = 2 * far * near * nf;

	out[0] = p00 * r00;
	out[1] = p11 * r10;
	out[2] = p22 * r20;
	out[3] = -r20;

	out[4] = p00 * r01;
	out[5] = p11 * r11;
	out[6] = p22 * r21;
	out[7] = -r21;

	out[8] = p00 * r02;
	out[9] = p11 * r12;
	out[10] = p22 * r22;
	out[11] = -r22;

	out[12] = 0;
	out[13] = 0;
	out[14] = p22 * -camZ + p23;
	out[15] = camZ;
}

export default function NcsCanvas({ params, analyserRef, sampleRateRef, playingRef, meterRef, panelOpen, ariaLabel }: Props) {
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const paramsRef = useRef(params);
	paramsRef.current = params;
	const panelOpenRef = useRef(panelOpen);
	panelOpenRef.current = panelOpen;

	const orbitRef = useRef({
		rotX: 0,
		rotY: 0,
		targetX: 0,
		targetY: 0,
		dragging: false,
		lastX: 0,
		lastY: 0,
	});
	const offsetXRef = useRef(0);
	const dirtyRef = useRef(true);

	useEffect(() => {
		dirtyRef.current = true;
	}, [params, panelOpen]);

	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;

		const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
		let reduced = reducedQuery.matches;
		const onMotionChange = () => {
			reduced = reducedQuery.matches;
			dirtyRef.current = true;
		};
		reducedQuery.addEventListener("change", onMotionChange);

		const builder = new NcsGeometryBuilder();
		const mvp = new Float32Array(16);
		let freqBins: Uint8Array<ArrayBuffer> | null = null;
		let smoothedAudio = 0;
		let frame = 0;
		let lastTime = 0;
		let raf = 0;

		const gl = canvas.getContext("webgl2", {
			alpha: true,
			antialias: true,
			depth: false,
			powerPreference: "high-performance",
		});

		let ctx2d: CanvasRenderingContext2D | null = null;
		let dotProg: WebGLProgram | null = null;
		let starProg: WebGLProgram | null = null;
		let dotVao: WebGLVertexArrayObject | null = null;
		let dotVbo: WebGLBuffer | null = null;
		let starVao: WebGLVertexArrayObject | null = null;
		let starVbo: WebGLBuffer | null = null;
		let maxPoint = 64;
		const starCount = 240;

		let uMvp: WebGLUniformLocation | null = null;
		let uPointSize: WebGLUniformLocation | null = null;
		let uPxScale: WebGLUniformLocation | null = null;
		let uDpr: WebGLUniformLocation | null = null;
		let uMaxPoint: WebGLUniformLocation | null = null;
		let uOffsetX: WebGLUniformLocation | null = null;
		let uColor: WebGLUniformLocation | null = null;
		let uAlpha: WebGLUniformLocation | null = null;
		let uGlow: WebGLUniformLocation | null = null;
		let uStarDpr: WebGLUniformLocation | null = null;

		if (gl) {
			dotProg = createProgram(gl, VERT_SRC, FRAG_SRC);
			starProg = createProgram(gl, STAR_VERT_SRC, STAR_FRAG_SRC);
			if (dotProg && starProg) {
				const range = gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE) as Float32Array;
				maxPoint = range && range.length > 1 ? Math.min(range[1], 128) : 64;

				uMvp = gl.getUniformLocation(dotProg, "u_mvp");
				uPointSize = gl.getUniformLocation(dotProg, "u_pointSize");
				uPxScale = gl.getUniformLocation(dotProg, "u_pxScale");
				uDpr = gl.getUniformLocation(dotProg, "u_dpr");
				uMaxPoint = gl.getUniformLocation(dotProg, "u_maxPoint");
				uOffsetX = gl.getUniformLocation(dotProg, "u_offsetX");
				uColor = gl.getUniformLocation(dotProg, "u_color");
				uAlpha = gl.getUniformLocation(dotProg, "u_alpha");
				uGlow = gl.getUniformLocation(dotProg, "u_glow");
				uStarDpr = gl.getUniformLocation(starProg, "u_dpr");

				dotVao = gl.createVertexArray();
				dotVbo = gl.createBuffer();
				gl.bindVertexArray(dotVao);
				gl.bindBuffer(gl.ARRAY_BUFFER, dotVbo);
				gl.bufferData(gl.ARRAY_BUFFER, builder.positions.byteLength, gl.DYNAMIC_DRAW);
				gl.enableVertexAttribArray(0);
				gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);

				starVao = gl.createVertexArray();
				starVbo = gl.createBuffer();
				gl.bindVertexArray(starVao);
				gl.bindBuffer(gl.ARRAY_BUFFER, starVbo);
				gl.bufferData(gl.ARRAY_BUFFER, buildStars(starCount), gl.STATIC_DRAW);
				gl.enableVertexAttribArray(0);
				gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
				gl.bindVertexArray(null);
			}
		}

		if (!gl || !dotProg || !starProg) {
			ctx2d = canvas.getContext("2d");
		}

		let width = 1;
		let height = 1;
		let dpr = 1;

		function resize() {
			if (!canvas) return;
			const rect = canvas.getBoundingClientRect();
			dpr = Math.min(window.devicePixelRatio || 1, 2);
			width = Math.max(1, Math.round(rect.width));
			height = Math.max(1, Math.round(rect.height));
			canvas.width = Math.round(width * dpr);
			canvas.height = Math.round(height * dpr);
			dirtyRef.current = true;
		}

		resize();
		const observer = new ResizeObserver(resize);
		observer.observe(canvas);

		function render2d(count: number, p: NcsParams, offsetNdcX: number) {
			if (!ctx2d) return;
			ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
			ctx2d.clearRect(0, 0, width, height);

			const minDim = Math.min(width, height);
			const scale = (minDim * 0.56) / 600;
			const cx = width * (0.5 + offsetNdcX * 0.5);
			const cy = height * 0.5;
			const { rotX, rotY } = orbitRef.current;
			const cosX = Math.cos(rotX);
			const sinX = Math.sin(rotX);
			const cosY = Math.cos(rotY);
			const sinY = Math.sin(rotY);
			const pos = builder.positions;
			const radius = Math.max(0.8, p.pointerSize * 0.34);
			const [r, g, b] = parseHexColor(p.color);
			ctx2d.fillStyle = `rgba(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)}, 0.72)`;

			for (let i = 0; i < count; i++) {
				const px = pos[i * 3];
				const py = pos[i * 3 + 1];
				const pz = pos[i * 3 + 2];
				const rx = px * cosY + pz * sinY;
				const rz1 = -px * sinY + pz * cosY;
				const ry = py * cosX - rz1 * sinX;
				const rz = py * sinX + rz1 * cosX;
				const persp = 1100 / Math.max(300, 1100 - rz);
				const sx = cx + rx * scale * persp;
				const sy = cy - ry * scale * persp;
				ctx2d.fillRect(sx - radius, sy - radius, radius * 2, radius * 2);
			}
		}

		function tick(now: number) {
			raf = window.requestAnimationFrame(tick);
			const dtSec = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 1 / 60;
			lastTime = now;
			const dtFrames = dtSec * 60;

			const p = paramsRef.current;
			const playing = playingRef.current;
			const analyser = analyserRef.current;

			let targetAudio = 0;
			if (playing && analyser) {
				if (!freqBins || freqBins.length !== analyser.frequencyBinCount) {
					freqBins = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
				}
				analyser.getByteFrequencyData(freqBins);
				targetAudio = sampleBandStrength(freqBins, sampleRateRef.current, p.audioBand);
			}

			smoothedAudio = smoothAudioLevel(smoothedAudio, targetAudio, p, dtFrames);
			if (smoothedAudio < 0.05 && !playing) smoothedAudio = 0;

			if (meterRef.current) {
				const norm = Math.min(1, smoothedAudio / 550);
				meterRef.current.style.setProperty("--level", norm.toFixed(3));
			}

			const orbit = orbitRef.current;
			const follow = Math.min(1, dtSec * 12);
			orbit.rotX += (orbit.targetX - orbit.rotX) * follow;
			orbit.rotY += (orbit.targetY - orbit.rotY) * follow;

			const isDesktop = width >= 960;
			const targetOffsetX = isDesktop && panelOpenRef.current ? -Math.min(0.24, 186 / Math.max(width, 1)) : 0;
			offsetXRef.current += (targetOffsetX - offsetXRef.current) * Math.min(1, dtSec * 10);

			const movingOrbit =
				Math.abs(orbit.targetX - orbit.rotX) > 0.0005 || Math.abs(orbit.targetY - orbit.rotY) > 0.0005;
			const movingOffset = Math.abs(targetOffsetX - offsetXRef.current) > 0.0005;

			if (!reduced || playing) {
				frame += dtFrames;
			} else if (!dirtyRef.current && !movingOrbit && !movingOffset && smoothedAudio === 0) {
				return;
			}
			dirtyRef.current = false;

			const count = builder.build(p, frame, smoothedAudio);

			if (gl && dotProg && starProg && dotVao && dotVbo && starVao) {
				gl.viewport(0, 0, canvas!.width, canvas!.height);
				gl.clearColor(0, 0, 0, 0);
				gl.clear(gl.COLOR_BUFFER_BIT);
				gl.enable(gl.BLEND);
				gl.blendFunc(gl.SRC_ALPHA, gl.ONE);

				gl.useProgram(starProg);
				gl.uniform1f(uStarDpr, dpr);
				gl.bindVertexArray(starVao);
				gl.drawArrays(gl.POINTS, 0, starCount);

				const aspect = width / height;
				writeMvp(mvp, aspect, orbit.rotX, orbit.rotY);
				const pxScale = (aspect < 1 ? width : height) / 1080;
				const [r, g, b] = parseHexColor(p.color);
				const densityComp = Math.min(1, Math.max(0.18, 72 / Math.max(p.resolution, 24)));
				const coreAlpha = Math.min(0.95, 0.72 * densityComp + 0.24);
				const glowAlpha = Math.min(0.16, 0.055 * densityComp + 0.014);

				gl.useProgram(dotProg);
				gl.uniformMatrix4fv(uMvp, false, mvp);
				gl.uniform1f(uPxScale, pxScale);
				gl.uniform1f(uDpr, dpr);
				gl.uniform1f(uMaxPoint, maxPoint);
				gl.uniform1f(uOffsetX, offsetXRef.current);
				gl.uniform3f(uColor, r, g, b);

				gl.bindVertexArray(dotVao);
				gl.bindBuffer(gl.ARRAY_BUFFER, dotVbo);
				gl.bufferSubData(gl.ARRAY_BUFFER, 0, builder.positions.subarray(0, count * 3));

				gl.uniform1f(uPointSize, p.pointerSize * 4.2);
				gl.uniform1f(uAlpha, glowAlpha);
				gl.uniform1f(uGlow, 1);
				gl.drawArrays(gl.POINTS, 0, count);

				gl.uniform1f(uPointSize, p.pointerSize);
				gl.uniform1f(uAlpha, coreAlpha);
				gl.uniform1f(uGlow, 0);
				gl.drawArrays(gl.POINTS, 0, count);
				gl.bindVertexArray(null);
			} else {
				render2d(count, p, offsetXRef.current);
			}
		}

		raf = window.requestAnimationFrame(tick);

		return () => {
			window.cancelAnimationFrame(raf);
			observer.disconnect();
			reducedQuery.removeEventListener("change", onMotionChange);
			if (gl) {
				if (dotVbo) gl.deleteBuffer(dotVbo);
				if (starVbo) gl.deleteBuffer(starVbo);
				if (dotVao) gl.deleteVertexArray(dotVao);
				if (starVao) gl.deleteVertexArray(starVao);
				if (dotProg) gl.deleteProgram(dotProg);
				if (starProg) gl.deleteProgram(starProg);
			}
		};
	}, [analyserRef, sampleRateRef, playingRef, meterRef]);

	function onPointerDown(event: ReactPointerEvent<HTMLCanvasElement>) {
		if (event.button !== 0) return;
		event.currentTarget.setPointerCapture(event.pointerId);
		const orbit = orbitRef.current;
		orbit.dragging = true;
		orbit.lastX = event.clientX;
		orbit.lastY = event.clientY;
	}

	function onPointerMove(event: ReactPointerEvent<HTMLCanvasElement>) {
		const orbit = orbitRef.current;
		if (!orbit.dragging) return;
		const dx = event.clientX - orbit.lastX;
		const dy = event.clientY - orbit.lastY;
		orbit.lastX = event.clientX;
		orbit.lastY = event.clientY;
		orbit.targetY += dx * 0.0065;
		orbit.targetX = Math.max(-1.35, Math.min(1.35, orbit.targetX + dy * 0.0065));
		dirtyRef.current = true;
	}

	function onPointerUp() {
		orbitRef.current.dragging = false;
	}

	function onDoubleClick() {
		orbitRef.current.targetX = 0;
		orbitRef.current.targetY = 0;
		dirtyRef.current = true;
	}

	return (
		<canvas
			ref={canvasRef}
			className="ncs-canvas"
			role="img"
			aria-label={ariaLabel}
			onPointerDown={onPointerDown}
			onPointerMove={onPointerMove}
			onPointerUp={onPointerUp}
			onPointerCancel={onPointerUp}
			onDoubleClick={onDoubleClick}
		/>
	);
}
