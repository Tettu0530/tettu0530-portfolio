import type { Locale } from "../i18n/config.ts";

export type Period = { readonly from: number; readonly to: number | null };

export const profile = {
	handle: "tettu0530",
	reading: "てっつ",
	title: "Full-Stack Developer",
	birthday: "2007-05-30T00:00:00+09:00",
	location: ["日本", "中国"],
	spokenLanguages: ["日本語（母語）", "中文（母語）", "English"],
	programmingLanguages: ["TypeScript", "Python", "Rust"],
	affiliations: [{ name: "慶應義塾大学 環境情報学部", role: "在学" }],
	status: { availability: "Open to Collab" },
	interests: ["ネットワーク", "AI アーキテクチャ", "セキュリティ", "クロスプラットフォーム開発"],
	activities: ["作曲", "XRや宇宙インターネット(DTNなど)の研究"],
	roles: [
		{
			area: "Frontend",
			desc: "いろんな UI の実装・使いやすさを考慮した UX など",
			stack: ["TypeScript", "React", "Next.js", "Astro"],
			note: "フロントエンドは元々苦手でしたが、AIのおかげで上達しました。ありがとう",
		},
		{
			area: "Backend",
			desc: "美しい※2 API の設計や実装・もはや毎日やってるコード高速化",
			stack: ["Python", "Rust", "FastAPI", "Axum", "PostgreSQL", "Supabase", "CockroachDB"],
			note: "アタックサーフェスが広いしサーバーサイドと癒着してるからマジで守るのが大変",
		},
		{
			area: "Design",
			desc: "AI Slopで画一的なデザインを避けた、「すげぇ」と唸らせるデザインの作成",
			stack: ["Remotion", "Figma", "Adobe Illustrator"],
			note: "唯一ここが心の安らぎ。とは言ってもデザインって思った以上に考えることが多い…",
		},
		{
			area: "Infra",
			desc: "日常的なサーバー構成の模索、最新技術を取り入れて更なるコスパを求める研究",
			stack: ["AWS", "GCP", "Kubernetes"],
			note: "「俺頭いいぜ」アピールができそうだけど実際はザ・作業。けど楽しい",
		},
	],
	avatars: [
		{
			id: "main",
			label: "メイン",
			src: "/images/avatar.png",
			width: 170,
			height: 170,
			shape: "circle",
			pixelated: true,
			alt: "グレーのドット絵の猫がニヤッと笑っているアイコン。",
		},
		{
			id: "vrchat",
			label: "VRChat",
			src: "/images/avatar-vrchat.webp",
			width: 512,
			height: 512,
			shape: "rounded",
			pixelated: false,
			alt: "VRChat のアバター。水色のフードをかぶった白い髪のキャラクターが、片目を閉じてピースをしている。",
		},
	],
} as const;

export const experiences: readonly {
	readonly period: Period;
	readonly role: string | null;
	readonly title: string;
	readonly description: string | null;
	readonly tags: readonly string[];
	readonly output: string | null;
}[] = [
	{
		period: { from: 2026, to: null },
		role: null,
		title: "フリーランスエンジニアとして業務委託",
		description: null,
		tags: [],
		output: null,
	},
	{
		period: { from: 2026, to: null },
		role: "Maintainer - Nowaki",
		title: "OSS の Web フレームワーク Nowaki を公開",
		description:
			"Rust 製ツールチェーンを中核に据えたフルスタック Web フレームワーク Nowaki を MIT ライセンスで公開し、メンテナーとして開発を継続。oxc によるバンドラ・開発サーバーと Islands Architecture を実装。",
		tags: ["Rust", "oxc", "Axum", "Preact"],
		output: "Nowaki（OSS Web フレームワーク）",
	},
	{
		period: { from: 2024, to: 2026 },
		role: "CTO",
		title: "株式会社VorEdgeにてCTOとして実働",
		description: null,
		tags: [],
		output: null,
	},
	{
		period: { from: 2023, to: 2024 },
		role: "Freelance Developer",
		title: "フリーランスで受託開発",
		description: "Next.js / Astro.js による Web サービスをフリーランスとして受託開発。フロントエンドからバックエンドまで担当。",
		tags: ["Next.js", "Astro.js", "React", "Chakra UI"],
		output: "受託 Web サービス",
	},
	{
		period: { from: 2022, to: 2023 },
		role: "First Project Launch - Discord Bot",
		title: "初めてのプロダクト公開（Discord Bot）",
		description: "Python + Discord API による Bot 管理ツールをリリース。初めて外部ユーザーが使うプロダクトとなる。",
		tags: ["Python", "Discord API"],
		output: "Discord Bot 管理ツール",
	},
	{
		period: { from: 2019, to: 2022 },
		role: "Programming Start",
		title: "プログラミングを始める",
		description: "独学でプログラミングを開始。Python と HTML から入り、Web 開発の基礎を学ぶ。",
		tags: ["Python", "JavaScript"],
		output: null,
	},
];

export const education: readonly {
	readonly period: Period;
	readonly school: string;
	readonly faculty: string;
	readonly note: string;
}[] = [
	{
		period: { from: 2026, to: null },
		school: "慶應義塾大学",
		faculty: "環境情報学部",
		note: "経営・ビジネスモデルとコンピュータサイエンスを学ぶ。",
	},
];

export type Picture = { readonly src: string; readonly width: number; readonly height: number; readonly alt: string };

export type ProjectDemo = {
	readonly href: string;
	readonly trackTitle: string;
	readonly audioSrc: string;
};

export type Project = {
	readonly id: string;
	readonly image: Picture;
	readonly icon?: { readonly src: string; readonly width: number; readonly height: number };
	readonly kind: "oss" | "personal";
	readonly title: string;
	readonly description: string;
	readonly tech: readonly string[];
	readonly url: string;
	readonly demo?: ProjectDemo;
	readonly role?: string;
	readonly status?: string;
	readonly license?: string;
};

export const projects: readonly Project[] = [
	{
		id: "plyfold",
		image: { src: "/images/works/plyfold.png", width: 1440, height: 900, alt: "Plyfold の画面。左にセッションの一覧、中央と右の 2 列に、コーディングエージェントとの会話とコードの差分が並んでいる。" },
		icon: { src: "/images/works/plyfold-icon.png", width: 256, height: 256 },
		kind: "oss",
		title: "Plyfold",
		description:
			"Claude Code・Codex・OpenCode・Gemini CLI などのコーディングエージェント CLI を、ACP（Agent Client Protocol）経由で並べて動かすデスクトップアプリ。セッションごとに git worktree を切り、同じ CLI に複数の API キーを持たせられます。macOS 向けで、Windows・Linux はプレビュー版。",
		tech: ["Rust", "Tauri", "React", "TypeScript"],
		url: "https://github.com/Tettu0530/plyfold",
		role: "Author",
		license: "MIT",
	},
	{
		id: "nowaki",
		image: { src: "/images/works/nowaki.png", width: 1440, height: 900, alt: "Nowaki の公式サイトの画面。見出しは「Full-stack like Next.js. Islands like Astro.」で、右に island と呼ぶ部品の配置図がある。" },
		icon: { src: "/images/works/nowaki-mark.svg", width: 120, height: 120 },
		kind: "oss",
		title: "Nowaki",
		description:
			"Rust 製のツールチェーンを中核に据えたフルスタック Web フレームワーク。バンドラ・変換・開発サーバーを oxc の上に Rust で実装し、Islands Architecture によってクライアントに送る JavaScript を明示した island だけに限定します。Next.js の構造的な遅さへの回答として設計されています。",
		tech: ["Rust", "oxc", "Axum", "Preact"],
		url: "https://github.com/Tettu0530/nowaki",
		role: "Maintainer",
		status: "Alpha",
		license: "MIT",
	},
	{
		id: "pebrel",
		image: { src: "/images/works/pebrel.png", width: 1965, height: 968, alt: "Pebrel のターミナル画面。左にタブの一覧、右に ls コマンドの実行結果が表示されている。" },
		icon: { src: "/images/works/pebrel-icon.png", width: 256, height: 256 },
		kind: "oss",
		title: "Pebrel",
		description:
			"Rust と GPUI で作られた、GPU で描画するターミナル兼 SSH ワークスペース。分割ペイン、SSH・SFTP、セッションの保持に加え、Claude Code や Codex などの AI CLI をひとつのアプリで並べて扱えます。",
		tech: ["Rust", "GPUI", "OpenGL"],
		url: "https://github.com/Kuddev/pebrel",
		role: "Contributor",
		license: "GPL-3.0",
	},
	{
		id: "ncs-audio-visualizer",
		image: { src: "/images/works/ncs-dark-nebula.jpg", width: 1600, height: 893, alt: "NCSAudioVisualizer で作った楽曲「Dark Nebula」の映像。星空と暗黒星雲を背景に、白く光るドットの球が浮かび、左に曲名と Tettu0530 の名前が入っている。" },
		kind: "personal",
		title: "NCSAudioVisualizer",
		description:
			"AviUtl2 上で動く音声ビジュアライザ。細分化した平面格子の各点を3方向の改良パーリンノイズで XYZ に変位させ、原点からの距離で正規化して半径 R の球面へ写し、Z を絶対値にすることで半球のドットシェルに折り畳みます。音声は FFT で帯域ごとに取り、球サイズとノイズ量に反応させています。",
		tech: ["Lua", "AviUtl2", "Perlin Noise", "FFT"],
		url: "https://github.com/Tettu0530/NCSAudioVisualizer",
		demo: {
			href: "/ncs-demo",
			trackTitle: "Dark Nebula",
			audioSrc: "/audio/dark-nebula.mp3",
		},
		role: "Author",
		status: "Live",
		license: "MIT",
	},
];

export type Stack = {
	readonly name: string;
	readonly category: "language" | "framework" | "infra" | "data" | "design";
	readonly since: number;
	readonly usedIn: readonly string[];
	readonly main?: true;
};

export const stacks: readonly Stack[] = [
	{ name: "Python", category: "language", since: 2019, usedIn: ["Discord Bot"], main: true },
	{ name: "TypeScript", category: "language", since: 2023, usedIn: ["Portfolio", "Plyfold"], main: true },
	{ name: "Rust", category: "language", since: 2025, usedIn: ["Nowaki", "Plyfold"], main: true },
	{ name: "React", category: "framework", since: 2023, usedIn: ["受託開発", "Plyfold"] },
	{ name: "Next.js", category: "framework", since: 2023, usedIn: ["受託開発"] },
	{ name: "Astro", category: "framework", since: 2023, usedIn: ["受託開発", "Portfolio（旧版）"] },
	{ name: "FastAPI", category: "framework", since: 2023, usedIn: [] },
	{ name: "Axum", category: "framework", since: 2025, usedIn: ["Nowaki"] },
	{ name: "Discord.py", category: "framework", since: 2021, usedIn: [] },
	{ name: "Remotion", category: "framework", since: 2026, usedIn: ["Design"] },
	{ name: "Figma", category: "design", since: 2025, usedIn: ["Design"] },
	{ name: "Adobe Illustrator", category: "design", since: 2025, usedIn: ["Design"] },
	{ name: "AWS", category: "infra", since: 2025, usedIn: [] },
	{ name: "GCP", category: "infra", since: 2025, usedIn: [] },
	{ name: "Kubernetes", category: "infra", since: 2025, usedIn: [] },
	{ name: "Supabase", category: "data", since: 2025, usedIn: [] },
	{ name: "PostgreSQL", category: "data", since: 2024, usedIn: ["Personal"] },
	{ name: "CockroachDB", category: "data", since: 2025, usedIn: ["Research", "Hobby"] },
];

export type Award = {
	readonly year: number | null;
	readonly event: string;
	readonly result: string;
	readonly detail?: string;
	readonly footnote?: string;
};

export const awards: readonly Award[] = [
	{ year: 2026, event: "SANS Netwars CTF大会", result: "5位" },
	{ year: 2025, event: "日本情報オリンピック", result: "予選Aランク・本戦出場" },
	{ year: 2024, event: "日本情報オリンピック", result: "予選Bランク・二次予選出場" },
	{ year: null, event: "AtCoder", result: "水色", detail: "最高レーティング 1938", footnote: "3" },
];

export const footnotes: readonly {
	readonly id: string;
	readonly mark: string;
	readonly text: string | null;
}[] = [
	{
		id: "1",
		mark: "※1",
		text: "ヒーローのプリズム演出は独自に実装したものであり、米国 Vercel Inc. とは一切関係ありません。",
	},
	{
		id: "2",
		mark: "※2",
		text: "何を持って「美しい」とするかは個人差がありますが、tettuの主観だとRESTfulで、適度なコメントおよびdocsが付随しており、万全なCIとともに婉曲がまったく存在しない素直なロジックを綺麗な粒度で分割実装してるもの",
	},
	{ id: "3", mark: "※3", text: "3年前の内容で、ユーザー名を忘れてログイン不可" },
];

export const contacts = [
	{ label: "GitHub", href: "https://github.com/tettu0530", handle: "@tettu0530" },
	{ label: "Email", href: "mailto:contact@tettu.dev", handle: "contact@tettu.dev" },
	{ label: "X", href: "https://x.com/tettu0530", handle: "@tettu0530" },
] as const;

export const quips = [
	"一番好きなPaaSはVercel",
	"一番好きな会社はCloudflare",
	"型が通ったので今日はもう勝ち",
	"Rustのコンパイラに今日も鍛えられている",
	"そのバグ、たぶんKubernetesのせいではない",
	"ダークモードで書いて、ライトモードで確認する",
	"日本語の行間は1.9がちょうどいい",
	"とりあえず動いた、が一番あぶない",
	"リファクタは後回しにしない",
] as const;

export const careers = {
	identityEnv: "CAREERS_IDENTITY",
	applicant: [
		{ label: "氏名", env: "CAREERS_NAME", kind: "text" },
		{ label: "ふりがな", env: "CAREERS_KANA", kind: "text" },
		{ label: "電話番号", env: "CAREERS_TEL", kind: "tel" },
		{ label: "メール", env: "CAREERS_MAIL", kind: "mail" },
		{ label: "大学メール", env: "CAREERS_MAIL_UNIV", kind: "mail" },
	],
} as const;

export const site = {
	url: "https://tettu.dev",
	copyrightYear: 2026,
} as const;

export type InterestId = "network" | "ai-architecture" | "security" | "cross-platform";

export type InterestItem = {
	readonly id: InterestId;
	readonly label: string;
};

export type LocalizedProject = Project & {
	readonly summary: string;
	readonly remainder: string;
};

export type LocalizedProfile = {
	readonly handle: string;
	readonly reading: string;
	readonly title: string;
	readonly birthday: string;
	readonly location: readonly string[];
	readonly spokenLanguages: readonly string[];
	readonly programmingLanguages: readonly string[];
	readonly affiliations: readonly { readonly name: string; readonly role: string }[];
	readonly status: { readonly availability: string };
	readonly interests: readonly InterestItem[];
	readonly activities: readonly string[];
	readonly roles: readonly {
		readonly area: string;
		readonly desc: string;
		readonly stack: readonly string[];
		readonly note: string;
	}[];
	readonly avatars: readonly {
		readonly id: string;
		readonly label: string;
		readonly src: string;
		readonly width: number;
		readonly height: number;
		readonly shape: "circle" | "rounded";
		readonly pixelated: boolean;
		readonly alt: string;
	}[];
};

export type LocalizedPortfolio = {
	readonly profile: LocalizedProfile;
	readonly experiences: typeof experiences;
	readonly education: typeof education;
	readonly projects: readonly LocalizedProject[];
	readonly awards: readonly Award[];
	readonly footnotes: typeof footnotes;
};

const interestIds: readonly InterestId[] = ["network", "ai-architecture", "security", "cross-platform"];

function splitJaDescription(description: string) {
	const stop = description.indexOf("。") + 1;
	return {
		summary: stop ? description.slice(0, stop) : description,
		remainder: stop ? description.slice(stop) : "",
	};
}

const jaPortfolio: LocalizedPortfolio = {
	profile: {
		...profile,
		interests: profile.interests.map((label, index) => ({ id: interestIds[index], label })),
	},
	experiences,
	education,
	projects: projects.map((project) => ({
		...project,
		...splitJaDescription(project.description),
		demo: project.demo ? { ...project.demo, href: `/ja${project.demo.href}` } : undefined,
	})),
	awards,
	footnotes,
};

const enPortfolio: LocalizedPortfolio = {
	profile: {
		handle: profile.handle,
		reading: "tettu",
		title: profile.title,
		birthday: profile.birthday,
		location: ["Japan", "China"],
		spokenLanguages: ["Japanese (Native)", "Chinese (Native)", "English"],
		programmingLanguages: profile.programmingLanguages,
		affiliations: [{ name: "Keio University, Faculty of Environment and Information Studies", role: "Enrolled" }],
		status: profile.status,
		interests: [
			{ id: "network", label: "Networking" },
			{ id: "ai-architecture", label: "AI Architecture" },
			{ id: "security", label: "Security" },
			{ id: "cross-platform", label: "Cross-Platform Development" },
		],
		activities: ["Music Composition", "Research in XR & Space Internet (e.g. DTN)"],
		roles: [
			{
				area: "Frontend",
				desc: "Building diverse UIs and thoughtful, usable UX",
				stack: profile.roles[0].stack,
				note: "I used to struggle with frontend, but AI helped me get much better. Thank you.",
			},
			{
				area: "Backend",
				desc: "Designing and implementing clean*2 APIs, and speeding up code almost every day",
				stack: profile.roles[1].stack,
				note: "Huge attack surface and tightly coupled to the server side—securing it is genuinely tough.",
			},
			{
				area: "Design",
				desc: "Crafting designs that avoid uniform AI slop and make people go 'whoa'",
				stack: profile.roles[2].stack,
				note: "The only place where my mind feels at peace. Still, design takes way more thought than you'd expect...",
			},
			{
				area: "Infra",
				desc: "Exploring server setups daily and adopting new tech for even better cost-performance",
				stack: profile.roles[3].stack,
				note: "Sounds like a way to flex 'I'm smart', though it's mostly hands-on ops. Still fun, though.",
			},
		],
		avatars: [
			{
				...profile.avatars[0],
				label: "Main",
				alt: "A pixel-art gray cat smiling with a mischievous grin.",
			},
			{
				...profile.avatars[1],
				label: "VRChat",
				alt: "A VRChat avatar: a white-haired character in a light-blue hoodie winking and making a peace sign.",
			},
		],
	},
	experiences: [
		{
			period: { from: 2026, to: null },
			role: null,
			title: "Contract work as a freelance engineer",
			description: null,
			tags: [],
			output: null,
		},
		{
			period: { from: 2026, to: null },
			role: "Maintainer - Nowaki",
			title: "Released Nowaki, an open-source web framework",
			description:
				"Released Nowaki, a full-stack web framework built around a Rust toolchain, under the MIT license and continue maintaining it. Implemented an oxc-based bundler, dev server, and Islands Architecture.",
			tags: ["Rust", "oxc", "Axum", "Preact"],
			output: "Nowaki (OSS Web Framework)",
		},
		{
			period: { from: 2024, to: 2026 },
			role: "CTO",
			title: "Served as CTO at VorEdge Inc.",
			description: null,
			tags: [],
			output: null,
		},
		{
			period: { from: 2023, to: 2024 },
			role: "Freelance Developer",
			title: "Freelance contract development",
			description: "Built web services on contract using Next.js and Astro.js, covering both frontend and backend.",
			tags: ["Next.js", "Astro.js", "React", "Chakra UI"],
			output: "Contract Web Services",
		},
		{
			period: { from: 2022, to: 2023 },
			role: "First Project Launch - Discord Bot",
			title: "First public product launch (Discord Bot)",
			description: "Released a Discord bot management tool built with Python and the Discord API—my first product used by external users.",
			tags: ["Python", "Discord API"],
			output: "Discord Bot Management Tool",
		},
		{
			period: { from: 2019, to: 2022 },
			role: "Programming Start",
			title: "Started programming",
			description: "Began learning programming self-taught, starting with Python and HTML to build fundamentals in web development.",
			tags: ["Python", "JavaScript"],
			output: null,
		},
	],
	education: [
		{
			period: { from: 2026, to: null },
			school: "Keio University",
			faculty: "Faculty of Environment and Information Studies",
			note: "Studying management, business models, and computer science.",
		},
	],
	projects: [
		{
			...projects[0],
			image: {
				...projects[0].image,
				alt: "Plyfold interface showing a list of sessions on the left, with coding-agent conversations and code diffs side by side across the center and right columns.",
			},
			summary:
				"A desktop app for running coding-agent CLIs like Claude Code, Codex, OpenCode, and Gemini CLI side by side via ACP (Agent Client Protocol).",
			remainder:
				"Isolates each session in its own git worktree and supports multiple API keys per CLI. Built for macOS, with preview builds for Windows and Linux.",
			description:
				"A desktop app for running coding-agent CLIs like Claude Code, Codex, OpenCode, and Gemini CLI side by side via ACP (Agent Client Protocol). Isolates each session in its own git worktree and supports multiple API keys per CLI. Built for macOS, with preview builds for Windows and Linux.",
		},
		{
			...projects[1],
			image: {
				...projects[1].image,
				alt: "Nowaki official website featuring the headline 'Full-stack like Next.js. Islands like Astro.' and a layout diagram of island components on the right.",
			},
			summary: "A full-stack web framework built around a Rust toolchain.",
			remainder:
				"Implements its bundler, transformer, and dev server in Rust on top of oxc, using Islands Architecture to ship client-side JavaScript only for explicit islands. Designed as an answer to the structural slowness of Next.js.",
			description:
				"A full-stack web framework built around a Rust toolchain. Implements its bundler, transformer, and dev server in Rust on top of oxc, using Islands Architecture to ship client-side JavaScript only for explicit islands. Designed as an answer to the structural slowness of Next.js.",
		},
		{
			...projects[2],
			image: {
				...projects[2].image,
				alt: "Pebrel terminal screen displaying a tab list on the left and ls command output on the right.",
			},
			summary: "A GPU-rendered terminal and SSH workspace built with Rust and GPUI.",
			remainder:
				"Supports split panes, SSH/SFTP, persistent sessions, and running AI CLIs such as Claude Code and Codex side by side in a single app.",
			description:
				"A GPU-rendered terminal and SSH workspace built with Rust and GPUI. Supports split panes, SSH/SFTP, persistent sessions, and running AI CLIs such as Claude Code and Codex side by side in a single app.",
		},
		{
			...projects[3],
			image: {
				...projects[3].image,
				alt: "Visual for the track 'Dark Nebula' made with NCSAudioVisualizer: a glowing white dotted sphere floating against a starry dark nebula background, with the track title and Tettu0530 on the left.",
			},
			summary: "An audio visualizer that runs on AviUtl2.",
			remainder:
				"Displaces each point of a subdivided planar grid in XYZ using 3-axis improved Perlin noise, normalizes by distance from the origin onto a sphere of radius R, and folds it into a hemispherical dot shell via abs(Z). Frequency bands extracted by FFT drive both sphere size and noise displacement.",
			description:
				"An audio visualizer that runs on AviUtl2. Displaces each point of a subdivided planar grid in XYZ using 3-axis improved Perlin noise, normalizes by distance from the origin onto a sphere of radius R, and folds it into a hemispherical dot shell via abs(Z). Frequency bands extracted by FFT drive both sphere size and noise displacement.",
			demo: projects[3].demo ? { ...projects[3].demo, href: `/en${projects[3].demo.href}` } : undefined,
		},
	],
	awards: [
		{ year: 2026, event: "SANS NetWars CTF", result: "5th Place" },
		{ year: 2025, event: "Japanese Olympiad in Informatics (JOI)", result: "Qualifier Rank A · Finalist" },
		{ year: 2024, event: "Japanese Olympiad in Informatics (JOI)", result: "Qualifier Rank B · Second Round" },
		{ year: null, event: "AtCoder", result: "Cyan", detail: "Highest Rating 1938", footnote: "3" },
	],
	footnotes: [
		{
			id: "1",
			mark: "*1",
			text: "The hero prism effect is an original implementation and is not affiliated with Vercel Inc. in any way.",
		},
		{
			id: "2",
			mark: "*2",
			text: "What counts as 'clean' is subjective, but to me it means RESTful APIs with sensible comments and docs, thorough CI, and straightforward, well-granulated logic with zero convoluted indirection.",
		},
		{
			id: "3",
			mark: "*3",
			text: "From 3 years ago—forgot the username and can no longer log in.",
		},
	],
};

const zhCNPortfolio: LocalizedPortfolio = {
	profile: {
		handle: profile.handle,
		reading: "tettu",
		title: profile.title,
		birthday: profile.birthday,
		location: ["日本", "中国"],
		spokenLanguages: ["日语（母语）", "中文（母语）", "English"],
		programmingLanguages: profile.programmingLanguages,
		affiliations: [{ name: "庆应义塾大学 环境信息学部", role: "在读" }],
		status: profile.status,
		interests: [
			{ id: "network", label: "网络" },
			{ id: "ai-architecture", label: "AI 架构" },
			{ id: "security", label: "安全" },
			{ id: "cross-platform", label: "跨平台开发" },
		],
		activities: ["作曲", "XR 与太空互联网（DTN 等）研究"],
		roles: [
			{
				area: "Frontend",
				desc: "各类 UI 实现与兼顾易用性的 UX 设计等",
				stack: profile.roles[0].stack,
				note: "本来不太擅长前端，多亏了 AI 才进步了不少。感谢。",
			},
			{
				area: "Backend",
				desc: "优雅*2的 API 设计与实现，以及几乎每天都在做的代码提速",
				stack: profile.roles[1].stack,
				note: "攻击面很广，又和服务端紧密耦合，想要守住实在太难了。",
			},
			{
				area: "Design",
				desc: "拒绝千篇一律的 AI Slop，做出让人忍不住惊叹「好厉害」的设计",
				stack: profile.roles[2].stack,
				note: "唯一能让内心平静的地方。话虽如此，设计要考虑的东西还是比想象中多得多……",
			},
			{
				area: "Infra",
				desc: "日常探索服务器架构，引入新技术持续追求更高的性价比",
				stack: profile.roles[3].stack,
				note: "听起来像在炫耀「我很聪明」，其实干的全是实打实的体力活。但还是挺好玩的。",
			},
		],
		avatars: [
			{
				...profile.avatars[0],
				label: "主头像",
				alt: "一只面带坏笑的灰色像素猫头像。",
			},
			{
				...profile.avatars[1],
				label: "VRChat",
				alt: "VRChat 虚拟形象：戴着浅蓝色兜帽的白发角色，眨着一只眼比出剪刀手。",
			},
		],
	},
	experiences: [
		{
			period: { from: 2026, to: null },
			role: null,
			title: "作为自由职业工程师承接业务委托",
			description: null,
			tags: [],
			output: null,
		},
		{
			period: { from: 2026, to: null },
			role: "Maintainer - Nowaki",
			title: "发布开源 Web 框架 Nowaki",
			description:
				"以 MIT 许可证发布以 Rust 工具链为核心的全栈 Web 框架 Nowaki，并作为维护者持续开发。基于 oxc 实现了打包器、开发服务器以及 Islands Architecture。",
			tags: ["Rust", "oxc", "Axum", "Preact"],
			output: "Nowaki（开源 Web 框架）",
		},
		{
			period: { from: 2024, to: 2026 },
			role: "CTO",
			title: "在株式会社VorEdge担任 CTO 并参与一线开发",
			description: null,
			tags: [],
			output: null,
		},
		{
			period: { from: 2023, to: 2024 },
			role: "Freelance Developer",
			title: "自由职业承接外包开发",
			description: "以自由职业身份使用 Next.js / Astro.js 承接 Web 服务开发，负责从前端到后端的完整实现。",
			tags: ["Next.js", "Astro.js", "React", "Chakra UI"],
			output: "外包 Web 服务",
		},
		{
			period: { from: 2022, to: 2023 },
			role: "First Project Launch - Discord Bot",
			title: "首次公开发布产品（Discord Bot）",
			description: "发布了基于 Python 与 Discord API 的 Bot 管理工具，是首个面向外部用户使用的产品。",
			tags: ["Python", "Discord API"],
			output: "Discord Bot 管理工具",
		},
		{
			period: { from: 2019, to: 2022 },
			role: "Programming Start",
			title: "开始学习编程",
			description: "开始自学编程，从 Python 和 HTML 入门，打下 Web 开发基础。",
			tags: ["Python", "JavaScript"],
			output: null,
		},
	],
	education: [
		{
			period: { from: 2026, to: null },
			school: "庆应义塾大学",
			faculty: "环境信息学部",
			note: "学习经营、商业模式与计算机科学。",
		},
	],
	projects: [
		{
			...projects[0],
			image: {
				...projects[0].image,
				alt: "Plyfold 界面：左侧为会话列表，中间与右侧两栏并排展示与编程智能体的对话及代码差异。",
			},
			summary:
				"通过 ACP（Agent Client Protocol）并排运行 Claude Code、Codex、OpenCode、Gemini CLI 等编程智能体 CLI 的桌面应用。",
			remainder:
				"支持按会话隔离 git worktree，并可为同一 CLI 配置多个 API 密钥。面向 macOS 打造，Windows 与 Linux 提供预览版。",
			description:
				"通过 ACP（Agent Client Protocol）并排运行 Claude Code、Codex、OpenCode、Gemini CLI 等编程智能体 CLI 的桌面应用。支持按会话隔离 git worktree，并可为同一 CLI 配置多个 API 密钥。面向 macOS 打造，Windows 与 Linux 提供预览版。",
		},
		{
			...projects[1],
			image: {
				...projects[1].image,
				alt: "Nowaki 官网页面：主标题为「Full-stack like Next.js. Islands like Astro.」，右侧展示了名为 island 的组件布局示意图。",
			},
			summary: "以 Rust 工具链为核心的全栈 Web 框架。",
			remainder:
				"在 oxc 之上以 Rust 实现打包器、转换器与开发服务器，并通过 Islands Architecture 将发送至客户端的 JavaScript 限定在显式声明的 island 中。旨在回应 Next.js 在架构层面的性能瓶颈。",
			description:
				"以 Rust 工具链为核心的全栈 Web 框架。在 oxc 之上以 Rust 实现打包器、转换器与开发服务器，并通过 Islands Architecture 将发送至客户端的 JavaScript 限定在显式声明的 island 中。旨在回应 Next.js 在架构层面的性能瓶颈。",
		},
		{
			...projects[2],
			image: {
				...projects[2].image,
				alt: "Pebrel 终端界面：左侧显示标签页列表，右侧显示 ls 命令的执行结果。",
			},
			summary: "使用 Rust 与 GPUI 打造的 GPU 渲染终端兼 SSH 工作区。",
			remainder:
				"除了分屏、SSH/SFTP 与会话保持外，还可以在同一个应用中并排使用 Claude Code、Codex 等 AI CLI。",
			description:
				"使用 Rust 与 GPUI 打造的 GPU 渲染终端兼 SSH 工作区。除了分屏、SSH/SFTP 与会话保持外，还可以在同一个应用中并排使用 Claude Code、Codex 等 AI CLI。",
		},
		{
			...projects[3],
			image: {
				...projects[3].image,
				alt: "使用 NCSAudioVisualizer 制作的曲目「Dark Nebula」画面：以星空与暗星云为背景，悬浮着发光的白色点阵球体，左侧印有曲名与 Tettu0530。",
			},
			summary: "运行在 AviUtl2 上的音频可视化工具。",
			remainder:
				"使用三轴改进 Perlin 噪声对细分平面网格的各点在 XYZ 方向进行位移，再按到原点的距离归一化投影到半径为 R 的球面上，并通过对 Z 取绝对值折叠为半球点阵壳。音频经 FFT 按频段提取后，驱动球体大小与噪声振幅。",
			description:
				"运行在 AviUtl2 上的音频可视化工具。使用三轴改进 Perlin 噪声对细分平面网格的各点在 XYZ 方向进行位移，再按到原点的距离归一化投影到半径为 R 的球面上，并通过对 Z 取绝对值折叠为半球点阵壳。音频经 FFT 按频段提取后，驱动球体大小与噪声振幅。",
			demo: projects[3].demo ? { ...projects[3].demo, href: `/zh-CN${projects[3].demo.href}` } : undefined,
		},
	],
	awards: [
		{ year: 2026, event: "SANS NetWars CTF 大赛", result: "第 5 名" },
		{ year: 2025, event: "日本信息学奥林匹克竞赛（JOI）", result: "初赛 A 级 · 晋级决赛" },
		{ year: 2024, event: "日本信息学奥林匹克竞赛（JOI）", result: "初赛 B 级 · 晋级复赛" },
		{ year: null, event: "AtCoder", result: "青色", detail: "最高 Rating 1938", footnote: "3" },
	],
	footnotes: [
		{
			id: "1",
			mark: "*1",
			text: "首屏的棱镜效果为自主实现，与美国 Vercel Inc. 没有任何关联。",
		},
		{
			id: "2",
			mark: "*2",
			text: "何为「优雅」因人而异，但在 tettu 的主观标准里，是指符合 RESTful 规范、附带恰当注释与文档、具备完善 CI，并以清晰粒度拆分、毫无绕弯冗余的直白逻辑实现。",
		},
		{
			id: "3",
			mark: "*3",
			text: "三年前的记录，因忘记用户名目前已无法登录。",
		},
	],
};

const portfolios: Record<Locale, LocalizedPortfolio> = {
	ja: jaPortfolio,
	en: enPortfolio,
	"zh-CN": zhCNPortfolio,
};

export function getPortfolio(locale: Locale = "ja"): LocalizedPortfolio {
	return portfolios[locale] ?? jaPortfolio;
}
