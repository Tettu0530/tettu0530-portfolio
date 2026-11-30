import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { preload } from "react-dom";
import { profile, site } from "../../src/data/portfolio.ts";
import fontManifest from "../../src/styles/font-manifest.json";
import "../globals.css";

export const metadata: Metadata = {
	metadataBase: new URL(site.url),
	title: "Tettu0530 Portfolio",
	description: `Full-Stack Developer、${profile.handle}（${profile.reading}）のポートフォリオ。`,
	icons: {
		icon: [
			{ url: "/favicon.svg", type: "image/svg+xml" },
			{ url: "/favicon.png", sizes: "64x64" },
		],
		apple: "/apple-touch-icon.png",
	},
};

export const viewport: Viewport = { themeColor: "#f5f5f7" };

export default function DefaultLayout({ children }: { children: ReactNode }) {
	if (fontManifest.latin) {
		preload(fontManifest.latin, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
	}
	return (
		<html lang="ja">
			<body>{children}</body>
		</html>
	);
}
