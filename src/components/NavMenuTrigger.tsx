"use client";

import { useContext, useEffect, useRef, useState, type ComponentPropsWithRef, type ReactNode } from "react";
import { GlassPopupAnchor, GlassPopupContext } from "./liquid-glass/glass-popup.tsx";
import NavLiveGlass from "./NavLiveGlass.tsx";

type Props = ComponentPropsWithRef<"button"> & {
	live: boolean;
	open: boolean;
	children: ReactNode;
};

export default function NavMenuTrigger({
	live,
	open,
	className = "",
	children,
	onPointerEnter,
	onPointerLeave,
	onPointerDown,
	onFocus,
	onBlur,
	ref,
	...rest
}: Props) {
	const popup = useContext(GlassPopupContext);
	const [engaged, setEngaged] = useState(false);
	const hoveredRef = useRef(false);
	const focusedRef = useRef(false);
	const openRef = useRef(open);
	openRef.current = open;
	const timerRef = useRef(0);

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

	return (
		<button
			ref={ref}
			type="button"
			data-glass-host=""
			className={`inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-black/10 bg-white/60 px-5 text-sm font-semibold whitespace-nowrap text-neutral-900 outline-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900 [&_svg]:size-4 [&_svg]:shrink-0 ${className}`}
			onPointerEnter={(event) => {
				if (event.pointerType === "mouse") {
					hoveredRef.current = true;
					engage();
				}
				onPointerEnter?.(event);
			}}
			onPointerLeave={(event) => {
				hoveredRef.current = false;
				scheduleRelease();
				onPointerLeave?.(event);
			}}
			onPointerDown={(event) => {
				engage();
				onPointerDown?.(event);
			}}
			onFocus={(event) => {
				focusedRef.current = true;
				engage();
				onFocus?.(event);
			}}
			onBlur={(event) => {
				focusedRef.current = false;
				scheduleRelease();
				onBlur?.(event);
			}}
			{...rest}
		>
			{popup && <GlassPopupAnchor popup={popup} />}
			<NavLiveGlass live={live} active={live && !engaged} tint={0.6} swell={false} managesHost={false} />
			<span className="inline-flex items-center gap-[inherit]">{children}</span>
		</button>
	);
}
