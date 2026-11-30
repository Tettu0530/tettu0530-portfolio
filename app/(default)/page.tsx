import { redirect } from "next/navigation";
import { defaultLocale, localePath } from "../../src/i18n/config.ts";

export default function RootPage() {
	redirect(localePath(defaultLocale));
}
