"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { GOOEY } from "./liquid-glass/engine.ts";
import { GlassLayer, type GlassLayerProps } from "./liquid-glass/glass-layer.tsx";
import HeroLiveGlass from "./HeroLiveGlass.tsx";

const GlassEnabled = createContext(false);

export function useGlassEnabled() {
	return useContext(GlassEnabled);
}

export function GlassEnhancement({ children }: { children: ReactNode }) {
	const [enabled, setEnabled] = useState(false);

	useEffect(() => {
		GOOEY.openSpeed = 21;
		GOOEY.closeSpeed = 34;
		GOOEY.snapSpeed = 16;
		GOOEY.itemsAt = 0.72;
		GOOEY.itemsGap = 0.035;
		GOOEY.itemsFade = 0.13;
		const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
		const desktop = window.matchMedia("(min-width: 921px) and (pointer: fine)");
		let interacted = false;

		function update() {
			setEnabled(!motion.matches && (desktop.matches || interacted));
		}

		function activate() {
			interacted = true;
			update();
			window.removeEventListener("pointerdown", activate);
			window.removeEventListener("keydown", activate);
			window.removeEventListener("scroll", activate);
		}

		update();
		motion.addEventListener("change", update);
		desktop.addEventListener("change", update);
		window.addEventListener("pointerdown", activate, { passive: true });
		window.addEventListener("keydown", activate);
		window.addEventListener("scroll", activate, { passive: true });
		return () => {
			motion.removeEventListener("change", update);
			desktop.removeEventListener("change", update);
			window.removeEventListener("pointerdown", activate);
			window.removeEventListener("keydown", activate);
			window.removeEventListener("scroll", activate);
		};
	}, []);

	return <GlassEnabled.Provider value={enabled}>{children}</GlassEnabled.Provider>;
}

const fastOptics = { mirror: 0 } as const;

export default function GlassSurface(props: GlassLayerProps) {
	const enabled = useGlassEnabled();
	if (!enabled || props.disabled) return null;
	if (
		props.live &&
		props.backdrop === ".hero-stage" &&
		!props.optics &&
		!props.blur &&
		!props.material &&
		!props.droplet &&
		!props.trigger &&
		props.pulse === undefined &&
		props.restHeight === undefined
	) {
		return <HeroLiveGlass tint={props.tint} pull={props.pull} swell={props.swell} />;
	}
	const optics = props.optics ?? (props.live || props.swell === false ? fastOptics : undefined);
	return <GlassLayer {...props} optics={optics} />;
}
