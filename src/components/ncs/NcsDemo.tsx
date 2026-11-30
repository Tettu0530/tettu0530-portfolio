"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Locale } from "../../i18n/config.ts";
import { getMessages } from "../../i18n/messages.ts";
import BrandIcon from "../BrandIcon.tsx";
import GlassSurface, { GlassEnhancement } from "../GlassSurface.tsx";
import LanguageSelect from "../LanguageSelect.tsx";
import type { GlassOptics } from "../liquid-glass/glass-layer.tsx";
import { GlassTabs } from "../liquid-glass/glass-tabs.tsx";
import { RangeSlider } from "../liquid-glass/controls/RangeSlider.tsx";
import { Switch } from "../liquid-glass/controls/Switch.tsx";
import { toneOf } from "../palette.ts";
import NcsCanvas from "./NcsCanvas.tsx";
import { DEFAULT_NCS_PARAMS, type AudioBand, type NcsParams } from "./ncsEngine.ts";
import "./ncs-demo.css";

type GroupTab = "shape" | "projection" | "noise" | "audio";

type Props = {
	locale: Locale;
	title: string;
	githubUrl: string;
	trackTitle: string;
	audioSrc: string;
	artistHandle: string;
};

const COLOR_SWATCH_DEFS = [
	{ hex: "#ffffff", key: "white" },
	{ hex: "#30d158", key: "green" },
	{ hex: "#64d2ff", key: "cyan" },
	{ hex: "#0a84ff", key: "blue" },
	{ hex: "#bf5af2", key: "purple" },
	{ hex: "#ff6b3d", key: "orange" },
] as const;

const ACCENT_COLOR = toneOf("ncs-audio-visualizer").color;
const SLIDER_COLOR = "#b4b4bc";

const GLASS_BUTTON_OPTICS: GlassOptics = {
	tintColor: "#26262c",
	borderColor: "#ffffff",
	borderAlpha: 0.22,
	borderWidth: 1,
	rim: 1.55,
	fresnel: 1.4,
	reflection: 1.5,
	shadow: 0.5,
	mirror: 0,
};

const GLASS_BUTTON_ACTIVE_OPTICS: GlassOptics = {
	tintColor: "#3e3e48",
	borderColor: "#ffffff",
	borderAlpha: 0.34,
	borderWidth: 1,
	rim: 1.75,
	fresnel: 1.55,
	reflection: 1.65,
	shadow: 0.6,
	mirror: 0,
};

const GLASS_DOCK_OPTICS: GlassOptics = {
	tintColor: "#1a1a1e",
	borderColor: "#ffffff",
	borderAlpha: 0.2,
	borderWidth: 1,
	rim: 1.45,
	fresnel: 1.3,
	reflection: 1.35,
	shadow: 0.65,
	mirror: 0,
};

function formatTime(seconds: number): string {
	if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
	const total = Math.floor(seconds);
	const mins = Math.floor(total / 60);
	const secs = total % 60;
	return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function formatNumber(value: number, decimals: number): string {
	const fixed = value.toFixed(decimals);
	return fixed === "-0.00" || fixed === "-0.0" ? fixed.slice(1) : fixed;
}

const SLIDER_STEPS = 1000;

function quantize(value: number, min: number, max: number, step: number): number {
	const snapped = Math.round(value / step) * step;
	const clamped = Math.min(max, Math.max(min, snapped));
	return Number(clamped.toFixed(6));
}

function toSliderPos(value: number, min: number, max: number, curve: number): number {
	if (max <= min) return 0;
	if (min < 0 && Math.abs(min + max) < 1e-6) {
		const norm = Math.max(-1, Math.min(1, value / max));
		const curved = Math.sign(norm) * Math.pow(Math.abs(norm), 1 / curve);
		return ((curved + 1) * 0.5) * SLIDER_STEPS;
	}
	const norm = Math.max(0, Math.min(1, (value - min) / (max - min)));
	return Math.pow(norm, 1 / curve) * SLIDER_STEPS;
}

function fromSliderPos(pos: number, min: number, max: number, step: number, curve: number): number {
	const u = Math.max(0, Math.min(1, pos / SLIDER_STEPS));
	if (min < 0 && Math.abs(min + max) < 1e-6) {
		const s = u * 2 - 1;
		const mapped = Math.sign(s) * Math.pow(Math.abs(s), curve) * max;
		return quantize(mapped, min, max, step);
	}
	const mapped = min + (max - min) * Math.pow(u, curve);
	return quantize(mapped, min, max, step);
}

type SliderRowProps = {
	label: string;
	value: number;
	min: number;
	max: number;
	step: number;
	decimals?: number;
	curve?: number;
	dimmed?: boolean;
	onChange: (next: number) => void;
};

function SliderRow({ label, value, min, max, step, decimals = 0, curve = 1, dimmed = false, onChange }: SliderRowProps) {
	const nonLinear = curve !== 1;
	const sliderValue = nonLinear ? toSliderPos(value, min, max, curve) : value;

	return (
		<div className="ncs-slider-field" data-dimmed={dimmed ? "" : undefined}>
			<span className="ncs-slider-val">{formatNumber(value, decimals)}</span>
			<RangeSlider
				label={label}
				value={sliderValue}
				min={nonLinear ? 0 : min}
				max={nonLinear ? SLIDER_STEPS : max}
				step={nonLinear ? 1 : step}
				size="sm"
				theme="dark"
				color={SLIDER_COLOR}
				showValue={false}
				onChange={(next) => {
					onChange(nonLinear ? fromSliderPos(next, min, max, step, curve) : next);
				}}
			/>
		</div>
	);
}

export default function NcsDemo({ locale, title, githubUrl, trackTitle, audioSrc, artistHandle }: Props) {
	const messages = getMessages(locale);
	const t = messages.ncsDemo;
	const groupOptions = useMemo<readonly { value: GroupTab; label: string }[]>(
		() => [
			{ value: "shape", label: t.groups.shape },
			{ value: "projection", label: t.groups.projection },
			{ value: "noise", label: t.groups.noise },
			{ value: "audio", label: t.groups.audio },
		],
		[t],
	);
	const bandOptions = useMemo<readonly { value: string; label: string }[]>(
		() => [
			{ value: "0", label: t.bands.full },
			{ value: "1", label: t.bands.low },
			{ value: "2", label: t.bands.mid },
			{ value: "3", label: t.bands.high },
		],
		[t],
	);
	const [params, setParams] = useState<NcsParams>(DEFAULT_NCS_PARAMS);
	const [activeTab, setActiveTab] = useState<GroupTab>("shape");
	const [panelOpen, setPanelOpen] = useState(true);
	const [playing, setPlaying] = useState(false);
	const [currentTime, setCurrentTime] = useState(0);
	const [duration, setDuration] = useState(0);
	const [volume, setVolume] = useState(0.82);
	const [muted, setMuted] = useState(false);
	const [audioError, setAudioError] = useState<string | null>(null);

	const audioRef = useRef<HTMLAudioElement>(null);
	const audioCtxRef = useRef<AudioContext | null>(null);
	const analyserRef = useRef<AnalyserNode | null>(null);
	const sampleRateRef = useRef<number>(48000);
	const playingRef = useRef(false);
	const meterRef = useRef<HTMLDivElement>(null);

	playingRef.current = playing;

	const isDefault = useMemo(() => {
		return (Object.keys(DEFAULT_NCS_PARAMS) as (keyof NcsParams)[]).every(
			(key) => params[key] === DEFAULT_NCS_PARAMS[key],
		);
	}, [params]);

	function updateParam<K extends keyof NcsParams>(key: K, value: NcsParams[K]) {
		setParams((prev) => (prev[key] === value ? prev : { ...prev, [key]: value }));
	}

	useEffect(() => {
		const el = audioRef.current;
		if (!el) return;
		el.volume = muted ? 0 : volume;
	}, [volume, muted]);

	useEffect(() => {
		const el = audioRef.current;
		if (el && Number.isFinite(el.duration) && el.duration > 0) {
			setDuration(el.duration);
		}
		return () => {
			const ctx = audioCtxRef.current;
			if (ctx && ctx.state !== "closed") {
				ctx.close().catch(() => {});
			}
		};
	}, []);

	function ensureAudioGraph() {
		const el = audioRef.current;
		if (!el) return null;
		if (!audioCtxRef.current) {
			const AudioCtor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
			const ctx = new AudioCtor();
			const source = ctx.createMediaElementSource(el);
			const analyser = ctx.createAnalyser();
			analyser.fftSize = 2048;
			analyser.smoothingTimeConstant = 0;
			source.connect(analyser);
			analyser.connect(ctx.destination);
			audioCtxRef.current = ctx;
			analyserRef.current = analyser;
			sampleRateRef.current = ctx.sampleRate;
		}
		return audioCtxRef.current;
	}

	async function togglePlay() {
		const el = audioRef.current;
		if (!el) return;
		setAudioError(null);
		if (!el.paused) {
			el.pause();
			setPlaying(false);
			return;
		}
		try {
			const ctx = ensureAudioGraph();
			if (ctx && ctx.state === "suspended") {
				await ctx.resume();
			}
			await el.play();
			setPlaying(true);
		} catch {
			setPlaying(false);
			setAudioError(t.audioPlayError);
		}
	}

	function handleSeek(nextTime: number) {
		const el = audioRef.current;
		if (!el) return;
		el.currentTime = nextTime;
		setCurrentTime(nextTime);
	}

	const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
	const volPct = Math.round((muted ? 0 : volume) * 100);

	return (
		<GlassEnhancement>
		<div className="ncs-demo dark" data-theme="dark" data-panel={panelOpen ? "open" : "closed"}>
			<audio
				ref={audioRef}
				src={audioSrc}
				preload="metadata"
				loop
				onLoadedMetadata={(e) => {
					if (Number.isFinite(e.currentTarget.duration)) setDuration(e.currentTarget.duration);
				}}
				onDurationChange={(e) => {
					if (Number.isFinite(e.currentTarget.duration)) setDuration(e.currentTarget.duration);
				}}
				onTimeUpdate={(e) => {
					setCurrentTime(e.currentTarget.currentTime);
					if (duration === 0 && Number.isFinite(e.currentTarget.duration) && e.currentTarget.duration > 0) {
						setDuration(e.currentTarget.duration);
					}
				}}
				onPlay={() => setPlaying(true)}
				onPause={() => setPlaying(false)}
				onError={() => setAudioError(t.audioLoadError)}
			/>

			<header className="ncs-topbar">
				<div className="ncs-topbar-lead">
					<Link className="ncs-glass-btn ncs-back-link" data-glass-host="" href={`/${locale}#works`}>
						<GlassSurface backdrop=".ncs-demo" tint={0.38} pull optics={GLASS_BUTTON_OPTICS} />
						<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
							<path d="M10.25 3.5 5.75 8l4.5 4.5" />
						</svg>
						<span>{t.backToWorks}</span>
					</Link>
					<h1 className="ncs-title">{title}</h1>
				</div>

				<div className="ncs-topbar-actions">
					<LanguageSelect locale={locale} ariaLabel={messages.nav.languageAriaLabel} variant="dark" />
					<a
						className="ncs-glass-btn ncs-nav-btn"
						data-glass-host=""
						href={githubUrl}
						target="_blank"
						rel="noreferrer"
						aria-label={t.githubAriaLabel(title)}
					>
						<GlassSurface backdrop=".ncs-demo" tint={0.38} pull optics={GLASS_BUTTON_OPTICS} />
						<BrandIcon name="GitHub" size={15} />
						<span className="ncs-nav-btn-label">GitHub</span>
					</a>
					<button
						type="button"
						className="ncs-glass-btn ncs-nav-btn"
						data-glass-host=""
						aria-pressed={panelOpen}
						aria-controls="ncs-inspector"
						onClick={() => setPanelOpen((prev) => !prev)}
					>
						<GlassSurface
							backdrop=".ncs-demo"
							tint={panelOpen ? 0.5 : 0.38}
							pull
							optics={panelOpen ? GLASS_BUTTON_ACTIVE_OPTICS : GLASS_BUTTON_OPTICS}
						/>
						<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
							<path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11" />
							<circle cx="5.5" cy="4.5" r="1.3" fill="currentColor" />
							<circle cx="10.5" cy="8" r="1.3" fill="currentColor" />
							<circle cx="7" cy="11.5" r="1.3" fill="currentColor" />
						</svg>
						<span>{t.parameters}</span>
					</button>
				</div>
			</header>

			<main className="ncs-stage">
				<NcsCanvas
					params={params}
					analyserRef={analyserRef}
					sampleRateRef={sampleRateRef}
					playingRef={playingRef}
					meterRef={meterRef}
					panelOpen={panelOpen}
					ariaLabel={t.canvasAriaLabel}
				/>
			</main>

			<section className="ncs-dock" data-glass-host="" aria-label={t.playerAriaLabel}>
				<GlassSurface backdrop=".ncs-demo" tint={0.44} blur={16} swell={false} pull={false} optics={GLASS_DOCK_OPTICS} />

				<div className="ncs-transport">
					<button
						type="button"
						className="ncs-icon-btn"
						aria-label={t.restartAriaLabel}
						onClick={() => handleSeek(0)}
					>
						<svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
							<rect x="3" y="4.5" width="2" height="11" rx="1" />
							<path d="M15.8 4.9a.9.9 0 0 0-1.38-.76l-7.6 5.1a.9.9 0 0 0 0 1.52l7.6 5.1a.9.9 0 0 0 1.38-.76V4.9Z" />
						</svg>
					</button>
					<button
						type="button"
						className="ncs-play-btn"
						data-playing={playing ? "" : undefined}
						aria-label={playing ? t.pauseAriaLabel(trackTitle) : t.playAriaLabel(trackTitle)}
						onClick={togglePlay}
					>
						{playing ? (
							<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
								<rect x="4" y="3.2" width="4.2" height="13.6" rx="1.4" />
								<rect x="11.8" y="3.2" width="4.2" height="13.6" rx="1.4" />
							</svg>
						) : (
							<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
								<path d="M5.2 3.5a1.1 1.1 0 0 1 1.66-.95l10.1 6.5a1.1 1.1 0 0 1 0 1.9l-10.1 6.5A1.1 1.1 0 0 1 5.2 16.5v-13Z" />
							</svg>
						)}
					</button>
				</div>

				<div className="ncs-track">
					<div className="ncs-track-head">
						<span className="ncs-track-time">{formatTime(currentTime)}</span>
						<span className="ncs-track-title" title={`${trackTitle} — ${artistHandle}`}>
							{trackTitle}
						</span>
						<span className="ncs-track-time">
							{duration > 0 ? `−${formatTime(Math.max(0, duration - currentTime))}` : "−0:00"}
						</span>
					</div>
					<div className="ncs-bar ncs-bar-seek" style={{ "--pct": `${progressPct}%` } as React.CSSProperties}>
						<div className="ncs-bar-track">
							<div className="ncs-bar-fill" />
						</div>
						<input
							type="range"
							className="ncs-bar-input"
							aria-label={t.seekAriaLabel}
							min={0}
							max={duration || 1}
							step={0.1}
							value={Math.min(currentTime, duration || 1)}
							onChange={(e) => handleSeek(Number(e.target.value))}
						/>
					</div>
					{audioError && <p className="ncs-error">{audioError}</p>}
				</div>

				<div className="ncs-vol">
					<button
						type="button"
						className="ncs-icon-btn"
						aria-label={muted || volume === 0 ? t.unmuteAriaLabel : t.muteAriaLabel}
						onClick={() => setMuted((prev) => !prev)}
					>
						{muted || volume === 0 ? (
							<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
								<path d="M3.5 7.5h3.2L11 4v12l-4.3-3.5H3.5z" fill="currentColor" />
								<path d="m14.2 7.5 3.6 5m0-5-3.6 5" />
							</svg>
						) : (
							<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
								<path d="M3.5 7.5h3.2L11 4v12l-4.3-3.5H3.5z" fill="currentColor" />
								<path d="M14.2 7.2a4.3 4.3 0 0 1 0 5.6M16.6 4.8a7.4 7.4 0 0 1 0 10.4" />
							</svg>
						)}
					</button>
					<div className="ncs-bar ncs-bar-vol" style={{ "--pct": `${volPct}%` } as React.CSSProperties}>
						<div className="ncs-bar-track">
							<div className="ncs-bar-fill" />
						</div>
						<input
							type="range"
							className="ncs-bar-input"
							aria-label={t.volumeAriaLabel}
							min={0}
							max={1}
							step={0.01}
							value={muted ? 0 : volume}
							onChange={(e) => {
								const next = Number(e.target.value);
								setVolume(next);
								if (next > 0 && muted) setMuted(false);
							}}
						/>
					</div>
				</div>
			</section>

			<aside id="ncs-inspector" className="ncs-inspector-col" data-closed={panelOpen ? undefined : ""} aria-label={t.inspectorAriaLabel}>
				<div className="ncs-tabs-shell" data-glass-host="">
					<GlassSurface backdrop=".ncs-demo" tint={0.44} blur={16} swell={false} pull={false} optics={GLASS_DOCK_OPTICS} />
					<GlassTabs
						aria-label={t.groupsAriaLabel}
						size="md"
						value={activeTab}
						onValueChange={setActiveTab}
						options={groupOptions}
						className="ncs-inspector-tabs bg-transparent!"
						highlightClassName="bg-[#2c2c2e]"
					/>
				</div>

				<div className="ncs-panel">
				<div className="ncs-inspector-body">
					{activeTab === "shape" && (
						<>
							<SliderRow
								label={t.sphereSize}
								value={params.sphereSize}
								min={0}
								max={1400}
								step={1}
								curve={1.4}
								onChange={(v) => updateParam("sphereSize", v)}
							/>
							<SliderRow
								label={t.resolution}
								value={params.resolution}
								min={2}
								max={200}
								step={1}
								curve={1.5}
								onChange={(v) => updateParam("resolution", v)}
							/>
							<SliderRow
								label={t.pointSize}
								value={params.pointerSize}
								min={0.5}
								max={24}
								step={0.1}
								decimals={1}
								curve={1.8}
								onChange={(v) => updateParam("pointerSize", v)}
							/>
							<div className="ncs-color-block">
								<span className="ncs-field-label">{t.color}</span>
								<div className="ncs-color-row">
									{COLOR_SWATCH_DEFS.map((swatch) => (
										<button
											key={swatch.hex}
											type="button"
											className="ncs-swatch"
											style={{ background: swatch.hex }}
											aria-label={t.colorAriaLabel(t.swatches[swatch.key])}
											aria-pressed={params.color.toLowerCase() === swatch.hex}
											onClick={() => updateParam("color", swatch.hex)}
										/>
									))}
									<label className="ncs-color-picker">
										<span>{params.color.toUpperCase()}</span>
										<input
											type="color"
											aria-label={t.customColorAriaLabel}
											value={params.color}
											onChange={(e) => updateParam("color", e.target.value)}
										/>
									</label>
								</div>
							</div>
						</>
					)}

					{activeTab === "projection" && (
						<>
							<div className="ncs-switch-row">
								<Switch
									label={t.spherical}
									description={t.sphericalDesc}
									labelSide="left"
									checked={params.isSpherical}
									size="sm"
									theme="dark"
									color={ACCENT_COLOR}
									onChange={(checked) => updateParam("isSpherical", checked)}
								/>
							</div>
							<SliderRow
								label={t.projectionFactor}
								value={params.projectionFactor}
								min={0}
								max={1}
								step={0.01}
								decimals={2}
								dimmed={!params.isSpherical}
								onChange={(v) => updateParam("projectionFactor", v)}
							/>
						</>
					)}

					{activeTab === "noise" && (
						<>
							<div className="ncs-switch-row">
								<Switch
									label={t.noise}
									description={t.noiseDesc}
									labelSide="left"
									checked={params.applyNoise}
									size="sm"
									theme="dark"
									color={ACCENT_COLOR}
									onChange={(checked) => updateParam("applyNoise", checked)}
								/>
							</div>
							<SliderRow
								label={t.noiseHeight}
								value={params.noiseHeight}
								min={0}
								max={1000}
								step={0.1}
								decimals={1}
								curve={2.0}
								dimmed={!params.applyNoise}
								onChange={(v) => updateParam("noiseHeight", v)}
							/>
							<SliderRow
								label={t.noisePeriod}
								value={params.noisePeriod}
								min={0}
								max={50}
								step={0.1}
								decimals={1}
								dimmed={!params.applyNoise}
								onChange={(v) => updateParam("noisePeriod", v)}
							/>
							<SliderRow
								label={t.noiseZ}
								value={params.noiseZ}
								min={-500}
								max={500}
								step={1}
								dimmed={!params.applyNoise}
								onChange={(v) => updateParam("noiseZ", v)}
							/>
							<SliderRow
								label={t.flowSpeedX}
								value={params.flowSpeedX}
								min={-10}
								max={10}
								step={0.01}
								decimals={2}
								curve={2.4}
								dimmed={!params.applyNoise}
								onChange={(v) => updateParam("flowSpeedX", v)}
							/>
							<SliderRow
								label={t.flowSpeedY}
								value={params.flowSpeedY}
								min={-10}
								max={10}
								step={0.01}
								decimals={2}
								curve={2.4}
								dimmed={!params.applyNoise}
								onChange={(v) => updateParam("flowSpeedY", v)}
							/>
							<SliderRow
								label={t.flowSpeedZ}
								value={params.flowSpeedZ}
								min={-10}
								max={10}
								step={0.01}
								decimals={2}
								curve={2.4}
								dimmed={!params.applyNoise}
								onChange={(v) => updateParam("flowSpeedZ", v)}
							/>
						</>
					)}

					{activeTab === "audio" && (
						<>
							<div className="ncs-switch-row">
								<Switch
									label={t.audioReactive}
									description={t.audioReactiveDesc}
									labelSide="left"
									checked={params.isReactive}
									size="sm"
									theme="dark"
									color={ACCENT_COLOR}
									onChange={(checked) => updateParam("isReactive", checked)}
								/>
							</div>

							<div className="ncs-band-block" data-dimmed={!params.isReactive ? "" : undefined}>
								<span className="ncs-field-label">{t.reactiveBand}</span>
								<GlassTabs
									aria-label={t.reactiveBand}
									size="sm"
									value={String(params.audioBand)}
									onValueChange={(next) => updateParam("audioBand", Number(next) as AudioBand)}
									options={bandOptions}
									className="ncs-band-tabs"
									highlightClassName="bg-[#2c2c2e]"
								/>
							</div>

							<SliderRow
								label={t.radiusSensitivity}
								value={params.radiusReactionMultiplier}
								min={0}
								max={5}
								step={0.01}
								decimals={2}
								curve={2.2}
								dimmed={!params.isReactive}
								onChange={(v) => updateParam("radiusReactionMultiplier", v)}
							/>
							<SliderRow
								label={t.noiseSensitivity}
								value={params.noiseReactionMultiplier}
								min={0}
								max={5}
								step={0.01}
								decimals={2}
								curve={2.2}
								dimmed={!params.isReactive}
								onChange={(v) => updateParam("noiseReactionMultiplier", v)}
							/>

							<div className="ncs-switch-row">
								<Switch
									label={t.separateAttackRelease}
									description={t.separateAttackReleaseDesc}
									labelSide="left"
									checked={params.useAttackRelease}
									size="sm"
									theme="dark"
									color={ACCENT_COLOR}
									onChange={(checked) => updateParam("useAttackRelease", checked)}
								/>
							</div>

							{params.useAttackRelease ? (
								<>
									<SliderRow
										label={t.attack}
										value={params.attackSpeed}
										min={1}
										max={100}
										step={1}
										curve={1.8}
										dimmed={!params.isReactive}
										onChange={(v) => updateParam("attackSpeed", v)}
									/>
									<SliderRow
										label={t.release}
										value={params.releaseSpeed}
										min={1}
										max={100}
										step={1}
										curve={1.8}
										dimmed={!params.isReactive}
										onChange={(v) => updateParam("releaseSpeed", v)}
									/>
								</>
							) : (
								<SliderRow
									label={t.smoothness}
									value={params.movementSmoothness}
									min={0}
									max={1}
									step={0.01}
									decimals={2}
									dimmed={!params.isReactive}
									onChange={(v) => updateParam("movementSmoothness", v)}
								/>
							)}
						</>
					)}
				</div>

				<div className="ncs-inspector-foot">
					<p className="ncs-hint">{t.hint}</p>
					<button
						type="button"
						className="ncs-reset-btn"
						disabled={isDefault}
						onClick={() => setParams(DEFAULT_NCS_PARAMS)}
					>
						{t.reset}
					</button>
				</div>
				</div>
			</aside>
		</div>
		</GlassEnhancement>
	);
}
