import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { preload } from "react-dom";
import { getPortfolio, site } from "../../src/data/portfolio.ts";
import {
	defaultLocale,
	isLocale,
	localeMetaByCode,
	localePath,
	locales,
} from "../../src/i18n/config.ts";
import { getMessages } from "../../src/i18n/messages.ts";
import fontManifest from "../../src/styles/font-manifest.json";
import "../globals.css";

export const dynamicParams = false;

export function generateStaticParams() {
	return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
	params,
}: {
	params: Promise<{ locale: string }>;
}): Promise<Metadata> {
	const { locale } = await params;
	if (!isLocale(locale)) return {};
	const { profile } = getPortfolio(locale);
	const messages = getMessages(locale);
	const meta = localeMetaByCode[locale];
	const title = messages.meta.title;
	const url = localePath(locale);
	const languages: Record<string, string> = {
		...Object.fromEntries(locales.map((code) => [localeMetaByCode[code].htmlLang, localePath(code)])),
		"x-default": localePath(defaultLocale),
	};

	return {
		metadataBase: new URL(site.url),
		title,
		description: messages.meta.description,
		alternates: {
			canonical: url,
			languages,
		},
		icons: {
			icon: [
				{ url: "/favicon.svg", type: "image/svg+xml" },
				{ url: "/favicon.png", sizes: "64x64" },
			],
			apple: "/apple-touch-icon.png",
		},
		openGraph: {
			type: "website",
			url,
			siteName: profile.handle,
			title,
			description: messages.meta.description,
			locale: meta.ogLocale,
			alternateLocale: locales
				.filter((code) => code !== locale)
				.map((code) => localeMetaByCode[code].ogLocale),
			images: [{ url: "/og.jpg", width: 1200, height: 630, alt: title }],
		},
		twitter: {
			card: "summary_large_image",
			title,
			description: messages.meta.description,
			images: ["/og.jpg"],
		},
	};
}

export const viewport: Viewport = { themeColor: "#f5f5f7" };

export default async function LocaleLayout({
	children,
	params,
}: {
	children: ReactNode;
	params: Promise<{ locale: string }>;
}) {
	const { locale } = await params;
	if (!isLocale(locale)) notFound();
	const meta = localeMetaByCode[locale];
	if (fontManifest.latin) {
		preload(fontManifest.latin, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
	}

	return (
		<html lang={meta.htmlLang}>
			<body>{children}</body>
		</html>
	);
}
