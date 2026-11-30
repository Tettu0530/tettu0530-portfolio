"use client";

import {
	Select,
	SelectContent,
	SelectItem,
	SelectItemIndicator,
	SelectItemText,
	SelectList,
	SelectTrigger,
} from "@ui-sdk/react/select";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
	LOCALE_COOKIE,
	isLocale,
	localeMetaByCode,
	localeOptions,
	type Locale,
} from "../i18n/config.ts";
import GlassSurface from "./GlassSurface.tsx";
import type { GlassOptics } from "./liquid-glass/glass-layer.tsx";
import { GlassPopupAnchor, GlassPopupSurface, useGlassPopup } from "./liquid-glass/glass-popup.tsx";
import NavLiveGlass from "./NavLiveGlass.tsx";

type Props = {
	locale: Locale;
	ariaLabel: string;
	live?: boolean;
	variant?: "nav" | "dark";
};

const DARK_OPTICS: GlassOptics = {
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

function GlobeIcon() {
	return (
		<svg
			width="15"
			height="15"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.9"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<circle cx="12" cy="12" r="9.5" />
			<path d="M2.5 12h19" />
			<path d="M12 2.5a14.5 14.5 0 0 1 0 19 14.5 14.5 0 0 1 0-19Z" />
		</svg>
	);
}

function ChevronIcon() {
	return (
		<svg
			width="13"
			height="13"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2.2"
			strokeLinecap="round"
			strokeLinejoin="round"
			className="opacity-65"
			aria-hidden="true"
		>
			<path d="m6 9 6 6 6-6" />
		</svg>
	);
}

function CheckIcon() {
	return (
		<svg
			width="14"
			height="14"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2.4"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<path d="M5 12.5 9.5 17 19 7.5" />
		</svg>
	);
}

export default function LanguageSelect({ locale, ariaLabel, live = false, variant = "nav" }: Props) {
	const router = useRouter();
	const pathname = usePathname();
	const popup = useGlassPopup({ matchWidth: false });
	const [open, setOpen] = useState(false);
	const [engaged, setEngaged] = useState(false);
	const hoveredRef = useRef(false);
	const focusedRef = useRef(false);
	const openRef = useRef(open);
	openRef.current = open;
	const timerRef = useRef(0);

	const current = localeMetaByCode[locale];

	function engage() {
		window.clearTimeout(timerRef.current);
		setEngaged(true);
	}

	function scheduleRelease() {
		window.clearTimeout(timerRef.current);
		if (openRef.current || hoveredRef.current || focusedRef.current) return;
		timerRef.current = window.setTimeout(() => {
			if (!openRef.current && !hoveredRef.current && !focusedRef.current) setEngaged(false);
		}, 260);
	}

	useEffect(() => {
		if (open) engage();
		else scheduleRelease();
	}, [open]);

	useEffect(() => () => window.clearTimeout(timerRef.current), []);

	function handleChange(next: unknown) {
		if (typeof next !== "string" || !isLocale(next) || next === locale) return;
		document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
		const segments = (pathname || `/${locale}`).split("/");
		if (segments.length > 1 && isLocale(segments[1])) {
			segments[1] = next;
		} else {
			segments.splice(1, 0, next);
		}
		const targetPath = segments.join("/") || `/${next}`;
		const hash = typeof window !== "undefined" ? window.location.hash : "";
		router.push(`${targetPath}${hash}`);
	}

	const isDark = variant === "dark";

	return (
		<Select value={locale} open={open} onOpenChange={setOpen} onValueChange={handleChange}>
			<SelectTrigger
				data-glass-host=""
				aria-label={ariaLabel}
				className={
					isDark
						? "ncs-glass-btn ncs-nav-btn inline-flex cursor-pointer items-center gap-1.5 select-none outline-none focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2"
						: "inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-black/10 bg-white/60 px-3.5 text-[13px] font-bold whitespace-nowrap text-neutral-900 outline-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2 dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900"
				}
				onPointerEnter={(event) => {
					if (event.pointerType === "mouse") {
						hoveredRef.current = true;
						engage();
					}
				}}
				onPointerLeave={() => {
					hoveredRef.current = false;
					scheduleRelease();
				}}
				onPointerDown={() => {
					engage();
				}}
				onFocus={() => {
					focusedRef.current = true;
					engage();
				}}
				onBlur={() => {
					focusedRef.current = false;
					scheduleRelease();
				}}
			>
				<GlassPopupAnchor popup={popup} />
				{isDark ? (
					<GlassSurface backdrop=".ncs-demo" tint={0.38} pull={false} swell={false} optics={DARK_OPTICS} />
				) : (
					<NavLiveGlass live={live} active={live && !engaged} tint={0.6} swell={false} managesHost={false} />
				)}
				<span className="inline-flex items-center gap-1.5">
					<GlobeIcon />
					<span>{current.short}</span>
					<ChevronIcon />
				</span>
			</SelectTrigger>
			<SelectContent
				data-glass-popup=""
				data-glass-skip=""
				align="end"
				sideOffset={10}
				className={
					isDark
						? "min-w-36 rounded-3xl p-1.5 text-[14px] text-white outline-none"
						: "min-w-36 rounded-3xl p-1.5 text-[14px] text-neutral-900 outline-none dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900"
				}
			>
				<GlassPopupSurface popup={popup} />
				<SelectList className="rounded-[18px] outline-none">
					{localeOptions.map((option, index) => (
						<SelectItem
							key={option.value}
							value={option.value}
							style={{ "--glass-i": index } as CSSProperties}
							className={
								isDark
									? "relative flex h-10 cursor-pointer items-center justify-between gap-3 rounded-2xl px-3.5 font-medium outline-none select-none data-[highlighted]:bg-white/12 data-[selected]:font-semibold"
									: "relative flex h-10 cursor-pointer items-center justify-between gap-3 rounded-2xl px-3.5 font-medium outline-none select-none data-[highlighted]:bg-black/8 data-[selected]:font-semibold dark:data-[highlighted]:bg-white/12"
							}
						>
							<SelectItemText>{option.label}</SelectItemText>
							<SelectItemIndicator className="inline-flex shrink-0 items-center opacity-80">
								<CheckIcon />
							</SelectItemIndicator>
						</SelectItem>
					))}
				</SelectList>
			</SelectContent>
		</Select>
	);
}
