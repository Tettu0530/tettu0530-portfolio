export type RectRegion = {
	left: number;
	top: number;
	right: number;
	bottom: number;
};

let cachedHeroStage: HTMLElement | null = null;
let cachedHeroCanvas: HTMLCanvasElement | null = null;
let cachedHeroHeading: HTMLElement | null = null;
let heroVersion = 0;
let lastNotifyAt = 0;
const listeners = new Set<() => void>();

function getHeroStage(): HTMLElement | null {
	if (!cachedHeroStage || !cachedHeroStage.isConnected) {
		cachedHeroStage = document.querySelector<HTMLElement>(".hero-stage");
	}
	return cachedHeroStage;
}

function getHeroCanvas(): HTMLCanvasElement | null {
	if (!cachedHeroCanvas || !cachedHeroCanvas.isConnected) {
		cachedHeroCanvas = document.querySelector<HTMLCanvasElement>(".hero-stage > canvas.hero-art:not(.hero-prism-art)");
	}
	return cachedHeroCanvas;
}

function getHeroHeading(): HTMLElement | null {
	if (!cachedHeroHeading || !cachedHeroHeading.isConnected) {
		cachedHeroHeading = document.querySelector<HTMLElement>(".hero-stage .hero-heading");
	}
	return cachedHeroHeading;
}

export function getHeroBackdropVersion(): number {
	return heroVersion;
}

export function subscribeHeroBackdrop(listener: () => void): () => void {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}

export function notifyHeroBackdrop(now: number, force = false): void {
	heroVersion += 1;
	if (!force && now - lastNotifyAt < 32) return;
	lastNotifyAt = now;
	for (const listener of listeners) {
		listener();
	}
}

export function pickNavBackdropRoot(region: RectRegion): HTMLElement {
	const stage = getHeroStage();
	if (stage) {
		const b = stage.getBoundingClientRect();
		if (b.left <= region.left && b.right >= region.right && b.top <= region.top && b.bottom >= region.bottom) {
			return stage;
		}
	}
	return document.body;
}

export function findDirectHeroCanvas(
	region: RectRegion,
	checkHeading: boolean,
): { canvas: HTMLCanvasElement; rect: DOMRect } | null {
	const stage = getHeroStage();
	const canvas = getHeroCanvas();
	if (!stage || !canvas || !stage.classList.contains("hero-live") || canvas.width < 2 || canvas.height < 2) {
		return null;
	}
	const rect = canvas.getBoundingClientRect();
	if (
		rect.width < 1 ||
		rect.height < 1 ||
		rect.left > region.left ||
		rect.right < region.right ||
		rect.top > region.top ||
		rect.bottom < region.bottom
	) {
		return null;
	}
	if (checkHeading) {
		const heading = getHeroHeading();
		if (heading) {
			const hb = heading.getBoundingClientRect();
			if (hb.right > region.left && hb.left < region.right && hb.bottom > region.top && hb.top < region.bottom) {
				return null;
			}
		}
	}
	return { canvas, rect };
}

export function blitHeroCanvas(
	back: CanvasRenderingContext2D,
	heroCanvas: HTMLCanvasElement,
	heroRect: DOMRect,
	rx: number,
	ry: number,
	rw: number,
	rh: number,
): void {
	const scaleX = heroCanvas.width / heroRect.width;
	const scaleY = heroCanvas.height / heroRect.height;
	const sx = Math.max(0, (rx - heroRect.left) * scaleX);
	const sy = Math.max(0, (ry - heroRect.top) * scaleY);
	const sw = Math.min(heroCanvas.width - sx, rw * scaleX);
	const sh = Math.min(heroCanvas.height - sy, rh * scaleY);
	if (sw <= 0 || sh <= 0) return;
	back.imageSmoothingEnabled = true;
	back.drawImage(heroCanvas, sx, sy, sw, sh, 0, 0, rw, rh);
}
