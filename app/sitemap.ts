import type { MetadataRoute } from "next";
import { site } from "../src/data/portfolio.ts";
import { localeMetaByCode, localePath, locales } from "../src/i18n/config.ts";

export default function sitemap(): MetadataRoute.Sitemap {
	const homeLanguages = Object.fromEntries(
		locales.map((code) => [localeMetaByCode[code].htmlLang, `${site.url}${localePath(code)}`]),
	);
	const demoLanguages = Object.fromEntries(
		locales.map((code) => [
			localeMetaByCode[code].htmlLang,
			`${site.url}${localePath(code, "/ncs-demo")}`,
		]),
	);

	return [
		...locales.map((code) => ({
			url: `${site.url}${localePath(code)}`,
			alternates: { languages: homeLanguages },
		})),
		...locales.map((code) => ({
			url: `${site.url}${localePath(code, "/ncs-demo")}`,
			alternates: { languages: demoLanguages },
		})),
	];
}
