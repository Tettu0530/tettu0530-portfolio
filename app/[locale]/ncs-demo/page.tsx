import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import NcsDemo from "../../../src/components/ncs/NcsDemo.tsx";
import { getPortfolio } from "../../../src/data/portfolio.ts";
import {
	defaultLocale,
	isLocale,
	localeMetaByCode,
	localePath,
	locales,
} from "../../../src/i18n/config.ts";
import { getMessages } from "../../../src/i18n/messages.ts";

export async function generateMetadata({
	params,
}: {
	params: Promise<{ locale: string }>;
}): Promise<Metadata> {
	const { locale } = await params;
	if (!isLocale(locale)) return {};
	const { profile, projects } = getPortfolio(locale);
	const messages = getMessages(locale);
	const project = projects.find((item) => item.id === "ncs-audio-visualizer");
	const meta = localeMetaByCode[locale];
	const title = messages.meta.ncsDemoTitle(project?.title ?? "NCSAudioVisualizer", profile.handle);
	const description = messages.meta.ncsDemoDescription;
	const url = localePath(locale, "/ncs-demo");
	const ogImage = project?.image
		? { url: project.image.src, width: project.image.width, height: project.image.height, alt: title }
		: { url: "/og.jpg", width: 1200, height: 630, alt: title };
	const languages: Record<string, string> = {
		...Object.fromEntries(
			locales.map((code) => [localeMetaByCode[code].htmlLang, localePath(code, "/ncs-demo")]),
		),
		"x-default": localePath(defaultLocale, "/ncs-demo"),
	};

	return {
		title,
		description,
		alternates: {
			canonical: url,
			languages,
		},
		openGraph: {
			type: "website",
			url,
			siteName: profile.handle,
			title,
			description,
			locale: meta.ogLocale,
			alternateLocale: locales
				.filter((code) => code !== locale)
				.map((code) => localeMetaByCode[code].ogLocale),
			images: [ogImage],
		},
		twitter: {
			card: "summary_large_image",
			title,
			description,
			images: [ogImage.url],
		},
	};
}

export const viewport: Viewport = {
	themeColor: "#08080a",
};

export default async function NcsDemoPage({
	params,
}: {
	params: Promise<{ locale: string }>;
}) {
	const { locale } = await params;
	if (!isLocale(locale)) notFound();
	const { profile, projects } = getPortfolio(locale);
	const project = projects.find((item) => item.id === "ncs-audio-visualizer");
	if (!project?.demo) notFound();

	return (
		<NcsDemo
			locale={locale}
			title={project.title}
			githubUrl={project.url}
			trackTitle={project.demo.trackTitle}
			audioSrc={project.demo.audioSrc}
			artistHandle={profile.handle}
		/>
	);
}
