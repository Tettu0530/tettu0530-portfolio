import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parseEnv } from "node:util";

const fromFile = (): Record<string, string | undefined> => {
	try {
		const path = join(process.cwd(), ".env");
		return existsSync(path) ? parseEnv(readFileSync(path, "utf8")) : {};
	} catch {
		return {};
	}
};

export const careersValue = (key: string): string | null => {
	const value = process.env[key] ?? fromFile()[key];
	return value === undefined || value.trim() === "" ? null : value.trim();
};
