import { NextResponse, type NextRequest } from "next/server";
import { LOCALE_COOKIE, isLocale, localePath, negotiateLocale } from "./src/i18n/config.ts";

export const config = {
	matcher: ["/", "/ncs-demo", "/careers", "/careers/:path*"],
};

export function proxy(request: NextRequest) {
	const { pathname } = request.nextUrl;

	if (pathname === "/careers" || pathname.startsWith("/careers/")) {
		return new NextResponse("Not Found", {
			status: 404,
			headers: {
				"content-type": "text/plain; charset=utf-8",
				"cache-control": "no-store",
				"x-robots-tag": "noindex, nofollow, noarchive",
			},
		});
	}

	const cookieLocale = request.cookies.get(LOCALE_COOKIE)?.value;
	const locale =
		cookieLocale && isLocale(cookieLocale)
			? cookieLocale
			: negotiateLocale(request.headers.get("accept-language"));

	const url = request.nextUrl.clone();
	url.pathname = localePath(locale, pathname === "/" ? "" : pathname);

	const response = NextResponse.redirect(url, 307);
	response.headers.set("vary", "Accept-Language, Cookie");
	response.headers.set("cache-control", "private, no-cache");
	return response;
}
