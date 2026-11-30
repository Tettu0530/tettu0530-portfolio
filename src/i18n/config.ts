export const locales = ["ja", "en", "zh-CN"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "ja";

export const LOCALE_COOKIE = "NEXT_LOCALE";

export type LocaleMeta = {
	readonly value: Locale;
	readonly label: string;
	readonly short: string;
	readonly htmlLang: string;
	readonly ogLocale: string;
};

export const localeOptions: readonly LocaleMeta[] = [
	{ value: "ja", label: "日本語", short: "JA", htmlLang: "ja", ogLocale: "ja_JP" },
	{ value: "en", label: "English", short: "EN", htmlLang: "en", ogLocale: "en_US" },
	{ value: "zh-CN", label: "简体中文", short: "ZH", htmlLang: "zh-CN", ogLocale: "zh_CN" },
];

export const localeMetaByCode: Record<Locale, LocaleMeta> = {
	ja: localeOptions[0],
	en: localeOptions[1],
	"zh-CN": localeOptions[2],
};

export function isLocale(value: string): value is Locale {
	return (locales as readonly string[]).includes(value);
}

export function localePath(locale: Locale, subPath = ""): string {
	if (!subPath || subPath === "/") return `/${locale}`;
	return `/${locale}${subPath.startsWith("/") ? subPath : `/${subPath}`}`;
}

export function negotiateLocale(acceptLanguage: string | null | undefined): Locale {
	if (!acceptLanguage) return defaultLocale;
	const entries = acceptLanguage
		.split(",")
		.map((part) => {
			const [rawTag, ...params] = part.trim().split(";");
			let q = 1;
			for (const param of params) {
				const [key, val] = param.trim().split("=");
				if (key === "q" && val) {
					const parsed = Number.parseFloat(val);
					if (Number.isFinite(parsed)) q = parsed;
				}
			}
			return { tag: rawTag.toLowerCase(), q };
		})
		.filter((entry) => entry.tag.length > 0 && entry.q > 0)
		.sort((a, b) => b.q - a.q);

	for (const { tag } of entries) {
		for (const locale of locales) {
			const lower = locale.toLowerCase();
			if (tag === lower || tag.startsWith(`${lower}-`)) return locale;
		}
		const base = tag.split("-")[0];
		for (const locale of locales) {
			if (locale.toLowerCase().split("-")[0] === base) return locale;
		}
	}
	return defaultLocale;
}
