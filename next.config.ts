import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
import type { NextConfig } from "next";

initOpenNextCloudflareForDev();

const config: NextConfig = {
	images: {
		formats: ["image/avif", "image/webp"],
	},
	async redirects() {
		return [
			{ source: "/about", destination: "/", permanent: true },
			{ source: "/og/:card.png", destination: "/og.jpg", permanent: true },
		];
	},
	async headers() {
		return [
			{
				source: "/careers/:path*",
				headers: [
					{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
					{ key: "Referrer-Policy", value: "no-referrer" },
					{ key: "Cache-Control", value: "private, no-store" },
				],
			},
			{
				source: "/fonts/:path*",
				headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
			},
		];
	},
};

export default config;
