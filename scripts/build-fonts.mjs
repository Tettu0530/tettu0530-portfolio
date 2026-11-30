import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import subsetFont from "subset-font";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "public", "fonts");
const outCss = join(root, "src", "styles", "fonts.css");
const outManifest = join(root, "src", "styles", "font-manifest.json");
const portfolioFile = join(root, "src", "data", "portfolio.ts");
const messagesFile = join(root, "src", "i18n", "messages.ts");
const careersDir = join(root, "src", "careers");

const FACES = [
	{
		family: "Inter Variable",
		css: "@fontsource-variable/inter/standard.css",
		format: "woff2-variations",
		cjkOnly: false,
		scope: "all",
	},
	{
		family: "Noto Sans JP Variable",
		css: "@fontsource-variable/noto-sans-jp/wght.css",
		format: "woff2-variations",
		cjkOnly: true,
		scope: "jp",
	},
	{
		family: "Noto Sans SC Variable",
		css: "@fontsource-variable/noto-sans-sc/wght.css",
		format: "woff2-variations",
		cjkOnly: true,
		scope: "sc",
	},
];

const BASE =
	" !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~·—–…©↑↓←→↗×〜～　「」『』、。（）・ー！？：；，．※";

const liquidGlassDir = join(root, "src", "components", "liquid-glass");

function walk(dir, acc) {
	if (!existsSync(dir)) return acc;
	for (const name of readdirSync(dir)) {
		const p = join(dir, name);
		if (p === outCss || p === outManifest || p === liquidGlassDir || p === careersDir) continue;
		if (statSync(p).isDirectory()) walk(p, acc);
		else if (/\.(tsx|ts|js|mjs|css)$/.test(name)) acc.push(p);
	}
	return acc;
}

function addText(set, text, parseCodePoints) {
	for (const ch of text) set.add(ch);
	if (!parseCodePoints) return;
	for (const m of text.matchAll(/0x([0-9a-fA-F]{4,5})\b/g)) {
		const cp = Number.parseInt(m[1], 16);
		if (cp >= 0x20 && cp <= 0x2ffff) set.add(String.fromCodePoint(cp));
	}
}

function splitLocaleSections(text, zhStartMarker, zhEndMarker) {
	const zhStart = text.indexOf(zhStartMarker);
	const zhEnd = text.indexOf(zhEndMarker, zhStart === -1 ? 0 : zhStart);
	if (zhStart === -1 || zhEnd === -1) return { jp: text, sc: text };
	return {
		jp: text.slice(0, zhStart) + text.slice(zhEnd),
		sc: text.slice(zhStart, zhEnd),
	};
}

function buildCorpora() {
	const all = new Set(BASE);
	const jp = new Set(BASE);
	const sc = new Set(`${BASE}日本語英語简体中文`);
	const files = ["app", "src"].flatMap((dir) => walk(join(root, dir), []));
	for (const file of files) {
		const text = readFileSync(file, "utf8");
		const isCode = /\.(tsx?|js|mjs)$/.test(file);
		addText(all, text, isCode);
		if (file === portfolioFile) {
			const parts = splitLocaleSections(text, "const zhCNPortfolio:", "const portfolios:");
			addText(jp, parts.jp, isCode);
			addText(sc, parts.sc, isCode);
			continue;
		}
		if (file === messagesFile) {
			const parts = splitLocaleSections(text, "const zhCN:", "const messagesByLocale:");
			addText(jp, parts.jp, isCode);
			addText(sc, parts.sc, isCode);
			continue;
		}
		addText(jp, text, isCode);
		addText(sc, text, isCode);
	}
	const clean = (set) => [...set].filter((ch) => (ch.codePointAt(0) ?? 0) >= 0x20);
	return { all: clean(all), jp: clean(jp), sc: clean(sc) };
}

function parseRanges(value) {
	return value.split(",").map((part) => {
		const token = part.trim().replace(/^U\+/i, "");
		if (token.includes("?")) {
			return [
				Number.parseInt(token.replace(/\?/g, "0"), 16),
				Number.parseInt(token.replace(/\?/g, "F"), 16),
			];
		}
		const [a, b] = token.split("-");
		return [Number.parseInt(a, 16), Number.parseInt(b ?? a, 16)];
	});
}

function formatUnicodeRange(chars) {
	const cps = [...new Set(chars.map((ch) => ch.codePointAt(0)).filter((cp) => cp !== undefined))].sort(
		(a, b) => a - b,
	);
	const ranges = [];
	let start = cps[0];
	let end = cps[0];
	for (let i = 1; i < cps.length; i++) {
		if (cps[i] === end + 1) {
			end = cps[i];
		} else {
			ranges.push(start === end ? `U+${start.toString(16).toUpperCase()}` : `U+${start.toString(16).toUpperCase()}-${end.toString(16).toUpperCase()}`);
			start = cps[i];
			end = cps[i];
		}
	}
	if (start !== undefined) {
		ranges.push(start === end ? `U+${start.toString(16).toUpperCase()}` : `U+${start.toString(16).toUpperCase()}-${end.toString(16).toUpperCase()}`);
	}
	return ranges.join(",");
}

function blocks(cssPath) {
	const css = readFileSync(cssPath, "utf8");
	return [...css.matchAll(/@font-face\s*{([^}]*)}/g)].map(([, body]) => {
		const prop = (name) => {
			const m = body.match(new RegExp(`${name}:\\s*([^;]+);`));
			return m === null ? null : m[1].trim();
		};
		const file = prop("src").match(/url\(\.\/files\/([^)]+\.woff2)\)/)[1];
		const range = prop("unicode-range");
		return {
			file,
			weight: prop("font-weight"),
			stretch: prop("font-stretch"),
			range,
			ranges: range === null ? null : parseRanges(range),
		};
	});
}

const CORPORA = buildCorpora();
rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });
mkdirSync(dirname(outCss), { recursive: true });

const rules = [];
const manifest = { latin: "" };
let bytes = 0;

for (const face of FACES) {
	const cssPath = join(root, "node_modules", face.css);
	const text = CORPORA[face.scope];
	for (const block of blocks(cssPath)) {
		if (face.cjkOnly && !/-\d+-wght-normal\.woff2$/.test(block.file)) continue;
		const chars =
			block.ranges === null
				? text
				: text.filter((ch) => {
						const cp = ch.codePointAt(0);
						if (cp === undefined) return false;
						if (face.cjkOnly && cp <= 0x00ff) return false;
						return block.ranges.some(([a, b]) => cp >= a && cp <= b);
					});
		if (chars.length === 0) continue;
		const src = join(dirname(cssPath), "files", block.file);
		const data = await subsetFont(readFileSync(src), chars.join(""), { targetFormat: "woff2" });
		const hash = createHash("sha256").update(data).digest("hex").slice(0, 8);
		const outName = block.file.replace(/\.woff2$/, `.${hash}.woff2`);
		writeFileSync(join(outDir, outName), data);
		if (face.family === "Inter Variable" && block.file.includes("latin-standard")) {
			manifest.latin = `/fonts/${outName}`;
		}
		bytes += data.length;
		const unicodeRange = formatUnicodeRange(chars);
		const lines = [
			`\tfont-family: "${face.family}";`,
			`\tfont-style: normal;`,
			`\tfont-weight: ${block.weight};`,
			...(block.stretch === null ? [] : [`\tfont-stretch: ${block.stretch};`]),
			`\tfont-display: swap;`,
			`\tsrc: url(/fonts/${outName}) format("${face.format}");`,
			...(unicodeRange === "" ? [] : [`\tunicode-range: ${unicodeRange};`]),
		];
		rules.push(`@font-face {\n${lines.join("\n")}\n}`);
	}
}

writeFileSync(outCss, `${rules.join("\n\n")}\n`, "utf8");
writeFileSync(outManifest, `${JSON.stringify(manifest, null, "\t")}\n`, "utf8");
process.stdout.write(`fonts: ${rules.length} faces, ${(bytes / 1024).toFixed(1)}KB\n`);
