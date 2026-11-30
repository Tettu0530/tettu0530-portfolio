export type AudioBand = 0 | 1 | 2 | 3;

export type NcsParams = {
	sphereSize: number;
	resolution: number;
	pointerSize: number;
	color: string;
	isSpherical: boolean;
	projectionFactor: number;
	applyNoise: boolean;
	noiseHeight: number;
	noisePeriod: number;
	noiseZ: number;
	flowSpeedX: number;
	flowSpeedY: number;
	flowSpeedZ: number;
	isReactive: boolean;
	audioBand: AudioBand;
	radiusReactionMultiplier: number;
	noiseReactionMultiplier: number;
	useAttackRelease: boolean;
	movementSmoothness: number;
	attackSpeed: number;
	releaseSpeed: number;
};

export const DEFAULT_NCS_PARAMS: NcsParams = {
	sphereSize: 670,
	resolution: 150,
	pointerSize: 5,
	color: "#ffffff",
	isSpherical: true,
	projectionFactor: 0.98,
	applyNoise: true,
	noiseHeight: 100,
	noisePeriod: 15,
	noiseZ: 0,
	flowSpeedX: -0.2,
	flowSpeedY: -0.1,
	flowSpeedZ: 0,
	isReactive: true,
	audioBand: 0,
	radiusReactionMultiplier: 2.5,
	noiseReactionMultiplier: 0.3,
	useAttackRelease: false,
	movementSmoothness: 0.4,
	attackSpeed: 60,
	releaseSpeed: 15,
};

const FIELD_SIZE = 800;
const HALF_FIELD = FIELD_SIZE * 0.5;
const DIM_OFFSET = 100;
const MAX_RESOLUTION = 300;

const PERM = new Uint8Array([
	151, 160, 137, 91, 90, 15, 131, 13, 201, 95, 96, 53, 194, 233, 7, 225,
	140, 36, 103, 30, 69, 142, 8, 99, 37, 240, 21, 10, 23, 190, 6, 148,
	247, 120, 234, 75, 0, 26, 197, 62, 94, 252, 219, 203, 117, 35, 11, 32,
	57, 177, 33, 88, 237, 149, 56, 87, 174, 20, 125, 136, 171, 168, 68, 175,
	74, 165, 71, 134, 139, 48, 27, 166, 77, 146, 158, 231, 83, 111, 229, 122,
	60, 211, 133, 230, 220, 105, 92, 41, 55, 46, 245, 40, 244, 102, 143, 54,
	65, 25, 63, 161, 1, 216, 80, 73, 209, 76, 132, 187, 208, 89, 18, 169,
	200, 196, 135, 130, 116, 188, 159, 86, 164, 100, 109, 198, 173, 186, 3, 64,
	52, 217, 226, 250, 124, 123, 5, 202, 38, 147, 118, 126, 255, 82, 85, 212,
	207, 206, 59, 227, 47, 16, 58, 17, 182, 189, 28, 42, 223, 183, 170, 213,
	119, 248, 152, 2, 44, 154, 163, 70, 221, 153, 101, 155, 167, 43, 172, 9,
	129, 22, 39, 253, 19, 98, 108, 110, 79, 113, 224, 232, 178, 185, 112, 104,
	218, 246, 97, 228, 251, 34, 242, 193, 238, 210, 144, 12, 191, 179, 162, 241,
	81, 51, 145, 235, 249, 14, 239, 107, 49, 192, 214, 31, 181, 199, 106, 157,
	184, 84, 204, 176, 115, 121, 50, 45, 127, 4, 150, 254, 138, 236, 205, 93,
	222, 114, 67, 29, 24, 72, 243, 141, 128, 195, 78, 66, 215, 61, 156, 180,
]);

const P = new Uint8Array(512);
const PM = new Uint8Array(512);
for (let i = 0; i < 512; i++) {
	const v = PERM[i & 255];
	P[i] = v;
	PM[i] = v & 15;
}

const GX = new Int8Array([1, -1, 1, -1, 1, -1, 1, -1, 0, 0, 0, 0, 1, 0, -1, 0]);
const GY = new Int8Array([1, 1, -1, -1, 0, 0, 0, 0, 1, -1, 1, -1, 1, -1, 1, -1]);
const GZ = new Int8Array([0, 0, 0, 0, 1, 1, -1, -1, 1, 1, -1, -1, 0, 1, 0, -1]);

type AxisBuffers = {
	idx: Uint8Array;
	f: Float32Array;
	u: Float32Array;
};

type ScalarAxis = {
	idx: number;
	f: number;
	u: number;
};

function createAxisBuffers(): AxisBuffers {
	return {
		idx: new Uint8Array(MAX_RESOLUTION),
		f: new Float32Array(MAX_RESOLUTION),
		u: new Float32Array(MAX_RESOLUTION),
	};
}

function fillAxis(buf: AxisBuffers, count: number, freq: number, offset: number) {
	const { idx, f, u } = buf;
	for (let i = 0; i < count; i++) {
		const v = i * freq + offset;
		const fl = Math.floor(v);
		const fr = v - fl;
		idx[i] = fl & 255;
		f[i] = fr;
		u[i] = fr * fr * fr * (fr * (fr * 6 - 15) + 10);
	}
}

function scalarAxis(v: number): ScalarAxis {
	const fl = Math.floor(v);
	const fr = v - fl;
	return {
		idx: fl & 255,
		f: fr,
		u: fr * fr * fr * (fr * (fr * 6 - 15) + 10),
	};
}

function noiseAt(
	ix: number,
	fx: number,
	ux: number,
	iy: number,
	fy: number,
	uy: number,
	iz: number,
	fz: number,
	uz: number,
): number {
	const a = P[ix] + iy;
	const aa = P[a] + iz;
	const ab = P[a + 1] + iz;
	const b = P[ix + 1] + iy;
	const ba = P[b] + iz;
	const bb = P[b + 1] + iz;

	const fx1 = fx - 1;
	const fy1 = fy - 1;
	const fz1 = fz - 1;

	let h = PM[aa];
	const g000 = GX[h] * fx + GY[h] * fy + GZ[h] * fz;
	h = PM[ba];
	const g100 = GX[h] * fx1 + GY[h] * fy + GZ[h] * fz;
	h = PM[ab];
	const g010 = GX[h] * fx + GY[h] * fy1 + GZ[h] * fz;
	h = PM[bb];
	const g110 = GX[h] * fx1 + GY[h] * fy1 + GZ[h] * fz;

	h = PM[aa + 1];
	const g001 = GX[h] * fx + GY[h] * fy + GZ[h] * fz1;
	h = PM[ba + 1];
	const g101 = GX[h] * fx1 + GY[h] * fy + GZ[h] * fz1;
	h = PM[ab + 1];
	const g011 = GX[h] * fx + GY[h] * fy1 + GZ[h] * fz1;
	h = PM[bb + 1];
	const g111 = GX[h] * fx1 + GY[h] * fy1 + GZ[h] * fz1;

	const x00 = g000 + ux * (g100 - g000);
	const x10 = g010 + ux * (g110 - g010);
	const x01 = g001 + ux * (g101 - g001);
	const x11 = g011 + ux * (g111 - g011);
	const y0 = x00 + uy * (x10 - x00);
	const y1 = x01 + uy * (x11 - x01);
	return (y0 + uz * (y1 - y0)) * 1.4;
}

export function sampleBandStrength(bins: Uint8Array, sampleRate: number, band: AudioBand): number {
	const count = bins.length;
	if (count === 0) return 0;
	const binHz = sampleRate / (count * 2);
	let start = 0;
	let end = count;
	if (band === 1) {
		start = 1;
		end = Math.min(count, Math.max(2, Math.floor(150 / binHz) + 1));
	} else if (band === 2) {
		start = Math.min(count - 1, Math.max(1, Math.floor(150 / binHz) + 1));
		end = Math.min(count, Math.max(start + 1, Math.floor(2000 / binHz) + 1));
	} else if (band === 3) {
		start = Math.min(count - 1, Math.max(1, Math.floor(2000 / binHz) + 1));
		end = count;
	}
	let sum = 0;
	let samples = 0;
	for (let i = start; i < end; i++) {
		const norm = bins[i] / 255;
		sum += Math.pow(norm, 1.3);
		samples++;
	}
	if (samples === 0) return 0;
	const avg = sum / samples;
	const bandGain = band === 0 ? 1200 : band === 1 ? 850 : band === 2 ? 1100 : 1500;
	return avg * bandGain;
}

export function smoothAudioLevel(current: number, target: number, params: NcsParams, dtFrames: number): number {
	let baseFollow: number;
	if (params.useAttackRelease) {
		const speed = target > current ? params.attackSpeed : params.releaseSpeed;
		baseFollow = Math.min(Math.max(speed, 0.1) * 0.04, 1);
	} else {
		const smoothness = Math.min(1, Math.max(0, params.movementSmoothness));
		baseFollow = Math.pow(0.04, smoothness);
	}
	const followT = 1 - Math.pow(1 - baseFollow, Math.max(0.1, dtFrames));
	return current + followT * (target - current);
}

export function parseHexColor(hex: string): [number, number, number] {
	const clean = hex.replace("#", "").trim();
	const expanded = clean.length === 3 ? clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2] : clean;
	const parsed = Number.parseInt(expanded, 16);
	if (Number.isNaN(parsed)) return [1, 1, 1];
	return [((parsed >> 16) & 255) / 255, ((parsed >> 8) & 255) / 255, (parsed & 255) / 255];
}

export class NcsGeometryBuilder {
	readonly positions = new Float32Array(MAX_RESOLUTION * MAX_RESOLUTION * 3);
	private readonly gridCoords = new Float32Array(MAX_RESOLUTION);
	private readonly xBase = createAxisBuffers();
	private readonly xFlow = createAxisBuffers();
	private readonly xDim = createAxisBuffers();
	private readonly yBase = createAxisBuffers();
	private readonly yFlow = createAxisBuffers();
	private readonly yDim = createAxisBuffers();

	build(params: NcsParams, frame: number, smoothedAudio: number): number {
		const res = Math.min(MAX_RESOLUTION, Math.max(2, Math.floor(params.resolution + 0.5)));
		const step = FIELD_SIZE / (res - 1);
		const coords = this.gridCoords;
		for (let i = 0; i < res; i++) {
			coords[i] = i * step - HALF_FIELD;
		}

		const reactiveAudio = params.isReactive ? smoothedAudio : 0;
		const applyNoise = params.applyNoise;
		const noiseAmp = applyNoise ? params.noiseHeight + reactiveAudio * (params.noiseReactionMultiplier * 0.2) : 0;
		const isSpherical = params.isSpherical;
		const proj = isSpherical ? Math.min(1, Math.max(0, params.projectionFactor)) : 0;
		const baseRadius = params.sphereSize * 0.5 + reactiveAudio * (params.radiusReactionMultiplier * 0.1);

		let zBase: ScalarAxis | null = null;
		let zDim: ScalarAxis | null = null;
		if (applyNoise && noiseAmp !== 0) {
			const nf = params.noisePeriod * 0.001;
			const flowX = frame * (params.flowSpeedX * 0.1);
			const flowY = frame * (params.flowSpeedY * 0.1);
			const flowZ = params.noiseZ + frame * (params.flowSpeedZ * 0.1);
			fillAxis(this.xBase, res, nf, 0);
			fillAxis(this.xFlow, res, nf, flowX);
			fillAxis(this.xDim, res, nf, DIM_OFFSET);
			fillAxis(this.yBase, res, nf, 0);
			fillAxis(this.yFlow, res, nf, flowY);
			fillAxis(this.yDim, res, nf, DIM_OFFSET);
			zBase = scalarAxis(nf * flowZ);
			zDim = scalarAxis(nf * flowZ + DIM_OFFSET);
		}

		const out = this.positions;
		const xbI = this.xBase.idx;
		const xbF = this.xBase.f;
		const xbU = this.xBase.u;
		const xfI = this.xFlow.idx;
		const xfF = this.xFlow.f;
		const xfU = this.xFlow.u;
		const xdI = this.xDim.idx;
		const xdF = this.xDim.f;
		const xdU = this.xDim.u;

		const ybI = this.yBase.idx;
		const ybF = this.yBase.f;
		const ybU = this.yBase.u;
		const yfI = this.yFlow.idx;
		const yfF = this.yFlow.f;
		const yfU = this.yFlow.u;
		const ydI = this.yDim.idx;
		const ydF = this.yDim.f;
		const ydU = this.yDim.u;

		const zbI = zBase ? zBase.idx : 0;
		const zbF = zBase ? zBase.f : 0;
		const zbU = zBase ? zBase.u : 0;
		const zdI = zDim ? zDim.idx : 0;
		const zdF = zDim ? zDim.f : 0;
		const zdU = zDim ? zDim.u : 0;

		const hasNoise = applyNoise && noiseAmp !== 0;
		let ptr = 0;

		for (let iy = 0; iy < res; iy++) {
			const gy = coords[iy];
			const ybi = ybI[iy];
			const ybf = ybF[iy];
			const ybu = ybU[iy];
			const yfi = yfI[iy];
			const yff = yfF[iy];
			const yfu = yfU[iy];
			const ydi = ydI[iy];
			const ydf = ydF[iy];
			const ydu = ydU[iy];

			for (let ix = 0; ix < res; ix++) {
				let x = coords[ix];
				let y = gy;
				let z = 0;

				if (hasNoise) {
					x += noiseAmp * noiseAt(xfI[ix], xfF[ix], xfU[ix], ybi, ybf, ybu, zdI, zdF, zdU);
					y += noiseAmp * noiseAt(xdI[ix], xdF[ix], xdU[ix], yfi, yff, yfu, zbI, zbF, zbU);
					z += noiseAmp * noiseAt(xbI[ix], xbF[ix], xbU[ix], ydi, ydf, ydu, zbI, zbF, zbU);
				}

				if (proj > 0) {
					const len = Math.sqrt(x * x + y * y + z * z);
					if (len > 1e-6) {
						const s = baseRadius / len;
						const sx = x * s;
						const sy = y * s;
						const sz = Math.abs(z * s);
						x += (sx - x) * proj;
						y += (sy - y) * proj;
						z += (sz - z) * proj;
					}
				}

				out[ptr++] = x;
				out[ptr++] = -y;
				out[ptr++] = -z;
			}
		}

		return res * res;
	}
}
