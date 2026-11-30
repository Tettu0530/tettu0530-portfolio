import type { Locale } from "./config.ts";

export type Messages = {
	readonly meta: {
		readonly title: string;
		readonly description: string;
		readonly ncsDemoTitle: (projectTitle: string, handle: string) => string;
		readonly ncsDemoDescription: string;
	};
	readonly nav: {
		readonly skipToContent: string;
		readonly navAriaLabel: string;
		readonly homeAriaLabel: string;
		readonly tabsAriaLabel: string;
		readonly menuLabel: string;
		readonly linksLabel: string;
		readonly openLinkAriaLabel: (label: string, handle: string) => string;
		readonly languageAriaLabel: string;
		readonly chapters: {
			readonly about: string;
			readonly works: string;
			readonly profile: string;
			readonly contact: string;
		};
	};
	readonly hero: {
		readonly exploreAreas: string;
		readonly openSocialAriaLabel: (label: string, handle: string) => string;
		readonly switchSceneAriaLabel: (nextLabel: string) => string;
		readonly switchSceneTitle: (nextLabel: string) => string;
		readonly sceneLabels: {
			readonly ribbon: string;
			readonly prism: string;
		};
		readonly footnoteAriaLabel: (id: string) => string;
	};
	readonly about: {
		readonly title: string;
		readonly interestsTitle: string;
		readonly roleOpenAriaLabel: (area: string) => string;
		readonly roleCloseAriaLabel: (area: string) => string;
		readonly roleSince: (year: number) => string;
		readonly roleNoteTitle: string;
		readonly footnoteAriaLabel: (id: string) => string;
	};
	readonly works: {
		readonly title: string;
		readonly toProfile: string;
		readonly tryDemo: string;
		readonly tryDemoAriaLabel: (title: string) => string;
		readonly openDemo: string;
		readonly openDemoAriaLabel: (title: string) => string;
		readonly details: string;
		readonly detailsAriaLabel: (title: string) => string;
		readonly viewOnGitHub: string;
		readonly viewOnGitHubAriaLabel: (title: string) => string;
		readonly close: string;
		readonly kindLabel: string;
		readonly kindOss: string;
		readonly kindPersonal: string;
		readonly statusLabel: string;
		readonly roleLabel: string;
		readonly licenseLabel: string;
		readonly techLabel: string;
		readonly techJoiner: string;
	};
	readonly profile: {
		readonly title: string;
		readonly avatarSwitchAriaLabel: string;
		readonly affiliationLabel: string;
		readonly birthLabel: string;
		readonly birthSummary: (year: number, age: number) => string;
		readonly locationLabel: string;
		readonly spokenLanguagesLabel: string;
		readonly activitiesLabel: string;
		readonly listJoiner: string;
		readonly historyTitle: string;
		readonly present: string;
		readonly awardsTitle: string;
		readonly footnoteAriaLabel: (id: string) => string;
		readonly footnoteMark: (id: string) => string;
	};
	readonly contact: {
		readonly title: string;
		readonly copyEmail: string;
		readonly copying: string;
		readonly copied: string;
		readonly slideToEmail: string;
		readonly openingMailer: string;
		readonly openedMailer: string;
	};
	readonly footer: {
		readonly notesAriaLabel: string;
		readonly credits: string;
		readonly backToTop: string;
	};
	readonly mcp: {
		readonly buttonLabel: string;
		readonly openAriaLabel: string;
		readonly title: string;
		readonly lead: string;
		readonly endpointLabel: string;
		readonly transportLabel: string;
		readonly authLabel: string;
		readonly authValue: string;
		readonly localesLabel: string;
		readonly setupTitle: string;
		readonly tabJson: string;
		readonly tabCli: string;
		readonly toolsTitle: string;
		readonly resourcesTitle: string;
		readonly tools: {
			readonly get_profile: string;
			readonly list_projects: string;
			readonly get_project: string;
			readonly list_skills: string;
			readonly get_history: string;
			readonly get_contact: string;
		};
		readonly copy: string;
		readonly copied: string;
		readonly openSpec: string;
		readonly close: string;
	};
	readonly ncsDemo: {
		readonly backToWorks: string;
		readonly githubAriaLabel: (title: string) => string;
		readonly parameters: string;
		readonly playerAriaLabel: string;
		readonly restartAriaLabel: string;
		readonly playAriaLabel: (track: string) => string;
		readonly pauseAriaLabel: (track: string) => string;
		readonly seekAriaLabel: string;
		readonly muteAriaLabel: string;
		readonly unmuteAriaLabel: string;
		readonly volumeAriaLabel: string;
		readonly audioPlayError: string;
		readonly audioLoadError: string;
		readonly inspectorAriaLabel: string;
		readonly groupsAriaLabel: string;
		readonly groups: {
			readonly shape: string;
			readonly projection: string;
			readonly noise: string;
			readonly audio: string;
		};
		readonly bands: {
			readonly full: string;
			readonly low: string;
			readonly mid: string;
			readonly high: string;
		};
		readonly swatches: {
			readonly white: string;
			readonly green: string;
			readonly cyan: string;
			readonly blue: string;
			readonly purple: string;
			readonly orange: string;
		};
		readonly sphereSize: string;
		readonly resolution: string;
		readonly pointSize: string;
		readonly color: string;
		readonly colorAriaLabel: (colorName: string) => string;
		readonly customColorAriaLabel: string;
		readonly spherical: string;
		readonly sphericalDesc: string;
		readonly projectionFactor: string;
		readonly noise: string;
		readonly noiseDesc: string;
		readonly noiseHeight: string;
		readonly noisePeriod: string;
		readonly noiseZ: string;
		readonly flowSpeedX: string;
		readonly flowSpeedY: string;
		readonly flowSpeedZ: string;
		readonly audioReactive: string;
		readonly audioReactiveDesc: string;
		readonly reactiveBand: string;
		readonly radiusSensitivity: string;
		readonly noiseSensitivity: string;
		readonly separateAttackRelease: string;
		readonly separateAttackReleaseDesc: string;
		readonly attack: string;
		readonly release: string;
		readonly smoothness: string;
		readonly hint: string;
		readonly reset: string;
		readonly canvasAriaLabel: string;
	};
};

const ja: Messages = {
	meta: {
		title: "Tettu0530 Portfolio",
		description: "Full-Stack Developer、tettu0530（てっつ）のポートフォリオ。",
		ncsDemoTitle: (projectTitle, handle) => `${projectTitle} デモ — ${handle}`,
		ncsDemoDescription: "AviUtl2 向け音声ビジュアライザ NCSAudioVisualizer のインタラクティブ Web デモ。",
	},
	nav: {
		skipToContent: "本文へ移動",
		navAriaLabel: "ページ内の目次",
		homeAriaLabel: "トップへ移動",
		tabsAriaLabel: "章を選んで移動",
		menuLabel: "目次",
		linksLabel: "リンク",
		openLinkAriaLabel: (label, handle) => `${label}（${handle}）を開く`,
		languageAriaLabel: "言語を切り替え",
		chapters: {
			about: "担当領域",
			works: "制作物",
			profile: "プロフィール",
			contact: "連絡先",
		},
	},
	hero: {
		exploreAreas: "担当領域を見る",
		openSocialAriaLabel: (label, handle) => `${label}（${handle}）を開く、新しいタブ`,
		switchSceneAriaLabel: (nextLabel) => `ヒーロー背景を${nextLabel}に切り替え`,
		switchSceneTitle: (nextLabel) => `${nextLabel}に切り替え`,
		sceneLabels: {
			ribbon: "リボン",
			prism: "プリズム",
		},
		footnoteAriaLabel: (id) => `注釈${id}`,
	},
	about: {
		title: "担当領域",
		interestsTitle: "関心",
		roleOpenAriaLabel: (area) => `${area}の詳細を開く`,
		roleCloseAriaLabel: (area) => `${area}の詳細を閉じる`,
		roleSince: (year) => `${year}〜`,
		roleNoteTitle: "一言",
		footnoteAriaLabel: (id) => `注釈${id}`,
	},
	works: {
		title: "制作物",
		toProfile: "プロフィールへ",
		tryDemo: "デモを試す",
		tryDemoAriaLabel: (title) => `デモを試す（${title}）`,
		openDemo: "デモを開く",
		openDemoAriaLabel: (title) => `デモを開く（${title}）`,
		details: "詳細",
		detailsAriaLabel: (title) => `詳細を見る（${title}）`,
		viewOnGitHub: "GitHubで見る",
		viewOnGitHubAriaLabel: (title) => `GitHub で見る（${title}、新しいタブ）`,
		close: "閉じる",
		kindLabel: "種類",
		kindOss: "OSS",
		kindPersonal: "個人制作",
		statusLabel: "状態",
		roleLabel: "役割",
		licenseLabel: "ライセンス",
		techLabel: "使用技術",
		techJoiner: " ・ ",
	},
	profile: {
		title: "プロフィール",
		avatarSwitchAriaLabel: "アイコンを切り替え",
		affiliationLabel: "所属",
		birthLabel: "生年",
		birthSummary: (year, age) => `${year}年（${age}歳）`,
		locationLabel: "拠点",
		spokenLanguagesLabel: "話す言語",
		activitiesLabel: "開発以外の活動",
		listJoiner: " ・ ",
		historyTitle: "経歴",
		present: "現在",
		awardsTitle: "受賞・実績",
		footnoteAriaLabel: (id) => `注釈${id}`,
		footnoteMark: (id) => `※${id}`,
	},
	contact: {
		title: "連絡先",
		copyEmail: "メールアドレスをコピー",
		copying: "コピー中",
		copied: "コピーしました",
		slideToEmail: "スライドしてメールを作成",
		openingMailer: "開いています",
		openedMailer: "メーラーを開きました",
	},
	footer: {
		notesAriaLabel: "注釈",
		credits: "出典とライセンス",
		backToTop: "ページトップへ",
	},
	mcp: {
		buttonLabel: "MCP",
		openAriaLabel: "MCP サーバーの使い方を開く",
		title: "MCP Server",
		lead: "AI クライアントから tettu0530 の公開プロフィール・制作物・スキル・経歴・連絡先を取得できる読み取り専用の Remote MCP サーバーです。",
		endpointLabel: "エンドポイント",
		transportLabel: "プロトコル",
		authLabel: "認証",
		authValue: "不要（読み取り専用）",
		localesLabel: "対応言語",
		setupTitle: "接続設定",
		tabJson: "JSON",
		tabCli: "Claude Code",
		toolsTitle: "利用可能なツール",
		resourcesTitle: "リソース URI",
		tools: {
			get_profile: "プロフィール・担当領域・関心・稼働状況を取得",
			list_projects: "制作物一覧を取得（kind / tech で絞り込み可）",
			get_project: "ID を指定して制作物の詳細を取得",
			list_skills: "技術スタック一覧を取得（カテゴリ・主要言語指定可）",
			get_history: "経歴・学歴・受賞歴・注釈を取得",
			get_contact: "公開連絡先（GitHub / Email / X）を取得",
		},
		copy: "コピー",
		copied: "コピーしました",
		openSpec: "JSON 仕様を開く",
		close: "閉じる",
	},
	ncsDemo: {
		backToWorks: "制作物",
		githubAriaLabel: (title) => `GitHub で見る（${title}、新しいタブ）`,
		parameters: "パラメータ",
		playerAriaLabel: "音源プレイヤー",
		restartAriaLabel: "最初に戻る",
		playAriaLabel: (track) => `${track} を再生`,
		pauseAriaLabel: (track) => `${track} を一時停止`,
		seekAriaLabel: "再生位置",
		muteAriaLabel: "ミュート",
		unmuteAriaLabel: "ミュート解除",
		volumeAriaLabel: "音量",
		audioPlayError: "音声の再生を開始できませんでした。もう一度お試しください。",
		audioLoadError: "音源の読み込みに失敗しました。",
		inspectorAriaLabel: "パラメータ設定",
		groupsAriaLabel: "パラメータグループ",
		groups: {
			shape: "形状",
			projection: "投影",
			noise: "ノイズ",
			audio: "音声反応",
		},
		bands: {
			full: "全体",
			low: "低音",
			mid: "中音",
			high: "高音",
		},
		swatches: {
			white: "白",
			green: "緑",
			cyan: "水色",
			blue: "青",
			purple: "紫",
			orange: "橙",
		},
		sphereSize: "球サイズ",
		resolution: "メッシュ分割数",
		pointSize: "点の大きさ",
		color: "色",
		colorAriaLabel: (colorName) => `点の色を${colorName}にする`,
		customColorAriaLabel: "カスタムカラーを選択",
		spherical: "球変換",
		sphericalDesc: "平面格子を半球シェルへ折り畳む",
		projectionFactor: "球体化の強さ",
		noise: "ノイズ",
		noiseDesc: "3方向パーリンノイズで変位させる",
		noiseHeight: "ノイズ変位高さ",
		noisePeriod: "ノイズ変位周期",
		noiseZ: "ノイズZ",
		flowSpeedX: "ノイズの流れX",
		flowSpeedY: "ノイズの流れY",
		flowSpeedZ: "ノイズの流れZ",
		audioReactive: "音声同期",
		audioReactiveDesc: "FFT 出力を球サイズとノイズ量へ反映",
		reactiveBand: "反応帯域",
		radiusSensitivity: "球サイズ感度",
		noiseSensitivity: "球ノイズ感度",
		separateAttackRelease: "アタック/リリースを分ける",
		separateAttackReleaseDesc: "上昇と下降の追従速度を個別に設定",
		attack: "アタック",
		release: "リリース",
		smoothness: "動きの滑らかさ",
		hint: "ドラッグで回転・ダブルクリックで正面",
		reset: "初期値に戻す",
		canvasAriaLabel: "NCSAudioVisualizer リアルタイム描画キャンバス。ドラッグで視点を回転、ダブルクリックで正面に戻します。",
	},
};

const en: Messages = {
	meta: {
		title: "Tettu0530 Portfolio",
		description: "Portfolio of Tettu0530, a full-stack developer.",
		ncsDemoTitle: (projectTitle, handle) => `${projectTitle} Demo — ${handle}`,
		ncsDemoDescription: "Interactive web demo of NCSAudioVisualizer, an audio visualizer for AviUtl2.",
	},
	nav: {
		skipToContent: "Skip to content",
		navAriaLabel: "Page sections",
		homeAriaLabel: "Back to top",
		tabsAriaLabel: "Jump to section",
		menuLabel: "Menu",
		linksLabel: "Links",
		openLinkAriaLabel: (label, handle) => `Open ${label} (${handle})`,
		languageAriaLabel: "Switch language",
		chapters: {
			about: "Areas",
			works: "Works",
			profile: "Profile",
			contact: "Contact",
		},
	},
	hero: {
		exploreAreas: "Explore Areas",
		openSocialAriaLabel: (label, handle) => `Open ${label} (${handle}) in a new tab`,
		switchSceneAriaLabel: (nextLabel) => `Switch hero background to ${nextLabel}`,
		switchSceneTitle: (nextLabel) => `Switch to ${nextLabel}`,
		sceneLabels: {
			ribbon: "Ribbon",
			prism: "Prism",
		},
		footnoteAriaLabel: (id) => `Footnote ${id}`,
	},
	about: {
		title: "Areas",
		interestsTitle: "Interests",
		roleOpenAriaLabel: (area) => `Open ${area} details`,
		roleCloseAriaLabel: (area) => `Close ${area} details`,
		roleSince: (year) => `Since ${year}`,
		roleNoteTitle: "Note",
		footnoteAriaLabel: (id) => `Footnote ${id}`,
	},
	works: {
		title: "Works",
		toProfile: "Profile",
		tryDemo: "Try Demo",
		tryDemoAriaLabel: (title) => `Try demo (${title})`,
		openDemo: "Open Demo",
		openDemoAriaLabel: (title) => `Open demo (${title})`,
		details: "Details",
		detailsAriaLabel: (title) => `View details (${title})`,
		viewOnGitHub: "View on GitHub",
		viewOnGitHubAriaLabel: (title) => `View ${title} on GitHub in a new tab`,
		close: "Close",
		kindLabel: "Type",
		kindOss: "OSS",
		kindPersonal: "Personal",
		statusLabel: "Status",
		roleLabel: "Role",
		licenseLabel: "License",
		techLabel: "Tech Stack",
		techJoiner: " · ",
	},
	profile: {
		title: "Profile",
		avatarSwitchAriaLabel: "Switch avatar",
		affiliationLabel: "Affiliation",
		birthLabel: "Born",
		birthSummary: (year, age) => `${year} (Age ${age})`,
		locationLabel: "Location",
		spokenLanguagesLabel: "Languages",
		activitiesLabel: "Beyond Code",
		listJoiner: " · ",
		historyTitle: "Experience",
		present: "Present",
		awardsTitle: "Awards & Achievements",
		footnoteAriaLabel: (id) => `Footnote ${id}`,
		footnoteMark: (id) => `*${id}`,
	},
	contact: {
		title: "Contact",
		copyEmail: "Copy email address",
		copying: "Copying",
		copied: "Copied",
		slideToEmail: "Slide to compose email",
		openingMailer: "Opening",
		openedMailer: "Mail app opened",
	},
	footer: {
		notesAriaLabel: "Footnotes",
		credits: "Credits & Licenses",
		backToTop: "Back to top",
	},
	mcp: {
		buttonLabel: "MCP",
		openAriaLabel: "Open MCP Server docs",
		title: "MCP Server",
		lead: "A public read-only Remote MCP server for AI clients to query tettu0530's profile, projects, skills, history, and contact info.",
		endpointLabel: "Endpoint",
		transportLabel: "Transport",
		authLabel: "Auth",
		authValue: "None (Read-only)",
		localesLabel: "Locales",
		setupTitle: "Quick Setup",
		tabJson: "JSON",
		tabCli: "Claude Code",
		toolsTitle: "Tools",
		resourcesTitle: "Resources",
		tools: {
			get_profile: "Fetch profile, focus areas, interests, and availability",
			list_projects: "List projects with optional kind and tech filters",
			get_project: "Fetch details for a single project by ID",
			list_skills: "List tech stack by category or primary languages",
			get_history: "Fetch experience timeline, education, awards, and footnotes",
			get_contact: "Fetch public contact links (GitHub, Email, X)",
		},
		copy: "Copy",
		copied: "Copied",
		openSpec: "Open JSON Spec",
		close: "Close",
	},
	ncsDemo: {
		backToWorks: "Works",
		githubAriaLabel: (title) => `View ${title} on GitHub in a new tab`,
		parameters: "Parameters",
		playerAriaLabel: "Audio player",
		restartAriaLabel: "Restart track",
		playAriaLabel: (track) => `Play ${track}`,
		pauseAriaLabel: (track) => `Pause ${track}`,
		seekAriaLabel: "Seek position",
		muteAriaLabel: "Mute",
		unmuteAriaLabel: "Unmute",
		volumeAriaLabel: "Volume",
		audioPlayError: "Could not start audio playback. Please try again.",
		audioLoadError: "Failed to load audio track.",
		inspectorAriaLabel: "Parameter controls",
		groupsAriaLabel: "Parameter groups",
		groups: {
			shape: "Shape",
			projection: "Projection",
			noise: "Noise",
			audio: "Audio",
		},
		bands: {
			full: "Full",
			low: "Low",
			mid: "Mid",
			high: "High",
		},
		swatches: {
			white: "White",
			green: "Green",
			cyan: "Cyan",
			blue: "Blue",
			purple: "Purple",
			orange: "Orange",
		},
		sphereSize: "Sphere Size",
		resolution: "Mesh Resolution",
		pointSize: "Point Size",
		color: "Color",
		colorAriaLabel: (colorName) => `Set point color to ${colorName}`,
		customColorAriaLabel: "Pick custom color",
		spherical: "Spherical",
		sphericalDesc: "Fold planar grid into a hemispherical dot shell",
		projectionFactor: "Projection Factor",
		noise: "Noise",
		noiseDesc: "Displace points with 3-axis Perlin noise",
		noiseHeight: "Noise Amplitude",
		noisePeriod: "Noise Period",
		noiseZ: "Noise Z",
		flowSpeedX: "Flow Speed X",
		flowSpeedY: "Flow Speed Y",
		flowSpeedZ: "Flow Speed Z",
		audioReactive: "Audio Sync",
		audioReactiveDesc: "Drive sphere size and noise via FFT bands",
		reactiveBand: "Frequency Band",
		radiusSensitivity: "Size Sensitivity",
		noiseSensitivity: "Noise Sensitivity",
		separateAttackRelease: "Separate Attack / Release",
		separateAttackReleaseDesc: "Tune rise and fall response independently",
		attack: "Attack",
		release: "Release",
		smoothness: "Smoothness",
		hint: "Drag to rotate · Double-click to reset",
		reset: "Reset to defaults",
		canvasAriaLabel: "NCSAudioVisualizer real-time canvas. Drag to orbit the camera, double-click to reset to front view.",
	},
};

const zhCN: Messages = {
	meta: {
		title: "Tettu0530 Portfolio",
		description: "全栈开发者 Tettu0530 的个人作品集。",
		ncsDemoTitle: (projectTitle, handle) => `${projectTitle} 演示 — ${handle}`,
		ncsDemoDescription: "面向 AviUtl2 的音频可视化工具 NCSAudioVisualizer 交互式 Web 演示。",
	},
	nav: {
		skipToContent: "跳至正文",
		navAriaLabel: "页面目录",
		homeAriaLabel: "返回顶部",
		tabsAriaLabel: "选择章节跳转",
		menuLabel: "目录",
		linksLabel: "链接",
		openLinkAriaLabel: (label, handle) => `打开 ${label}（${handle}）`,
		languageAriaLabel: "切换语言",
		chapters: {
			about: "擅长领域",
			works: "作品",
			profile: "个人简介",
			contact: "联系方式",
		},
	},
	hero: {
		exploreAreas: "查看擅长领域",
		openSocialAriaLabel: (label, handle) => `在新标签页打开 ${label}（${handle}）`,
		switchSceneAriaLabel: (nextLabel) => `将首屏背景切换为${nextLabel}`,
		switchSceneTitle: (nextLabel) => `切换为${nextLabel}`,
		sceneLabels: {
			ribbon: "丝带",
			prism: "棱镜",
		},
		footnoteAriaLabel: (id) => `注释 ${id}`,
	},
	about: {
		title: "擅长领域",
		interestsTitle: "关注方向",
		roleOpenAriaLabel: (area) => `展开 ${area} 详情`,
		roleCloseAriaLabel: (area) => `收起 ${area} 详情`,
		roleSince: (year) => `${year}年起`,
		roleNoteTitle: "一句话",
		footnoteAriaLabel: (id) => `注释 ${id}`,
	},
	works: {
		title: "作品",
		toProfile: "前往个人简介",
		tryDemo: "在线体验",
		tryDemoAriaLabel: (title) => `在线体验（${title}）`,
		openDemo: "打开演示",
		openDemoAriaLabel: (title) => `打开演示（${title}）`,
		details: "详情",
		detailsAriaLabel: (title) => `查看详情（${title}）`,
		viewOnGitHub: "在 GitHub 查看",
		viewOnGitHubAriaLabel: (title) => `在新标签页的 GitHub 中查看 ${title}`,
		close: "关闭",
		kindLabel: "类型",
		kindOss: "OSS",
		kindPersonal: "个人作品",
		statusLabel: "状态",
		roleLabel: "角色",
		licenseLabel: "许可证",
		techLabel: "技术栈",
		techJoiner: " · ",
	},
	profile: {
		title: "个人简介",
		avatarSwitchAriaLabel: "切换头像",
		affiliationLabel: "所属",
		birthLabel: "出生年份",
		birthSummary: (year, age) => `${year}年（${age}岁）`,
		locationLabel: "所在地",
		spokenLanguagesLabel: "使用语言",
		activitiesLabel: "开发之外的活动",
		listJoiner: " · ",
		historyTitle: "经历",
		present: "至今",
		awardsTitle: "奖项与成绩",
		footnoteAriaLabel: (id) => `注释 ${id}`,
		footnoteMark: (id) => `*${id}`,
	},
	contact: {
		title: "联系方式",
		copyEmail: "复制邮箱地址",
		copying: "复制中",
		copied: "已复制",
		slideToEmail: "滑动以撰写邮件",
		openingMailer: "正在打开",
		openedMailer: "已打开邮件应用",
	},
	footer: {
		notesAriaLabel: "注释",
		credits: "致谢与许可证",
		backToTop: "返回顶部",
	},
	mcp: {
		buttonLabel: "MCP",
		openAriaLabel: "打开 MCP 服务器使用说明",
		title: "MCP Server",
		lead: "面向 AI 客户端的只读远程 MCP 服务器，可查询 tettu0530 的公开简介、作品、技术栈、经历与联系方式。",
		endpointLabel: "端点",
		transportLabel: "协议",
		authLabel: "认证",
		authValue: "无需认证（只读）",
		localesLabel: "支持语言",
		setupTitle: "连接配置",
		tabJson: "JSON",
		tabCli: "Claude Code",
		toolsTitle: "可用工具",
		resourcesTitle: "资源 URI",
		tools: {
			get_profile: "获取个人简介、擅长领域、关注方向与合作状态",
			list_projects: "获取作品列表（支持按 kind / tech 筛选）",
			get_project: "按 ID 获取指定作品的详细信息",
			list_skills: "获取技术栈列表（支持按分类或主力语言筛选）",
			get_history: "获取经历、学历、奖项与注释",
			get_contact: "获取公开联系方式（GitHub / Email / X）",
		},
		copy: "复制",
		copied: "已复制",
		openSpec: "查看 JSON 规范",
		close: "关闭",
	},
	ncsDemo: {
		backToWorks: "作品",
		githubAriaLabel: (title) => `在新标签页的 GitHub 中查看 ${title}`,
		parameters: "参数",
		playerAriaLabel: "音频播放器",
		restartAriaLabel: "回到开头",
		playAriaLabel: (track) => `播放 ${track}`,
		pauseAriaLabel: (track) => `暂停 ${track}`,
		seekAriaLabel: "播放进度",
		muteAriaLabel: "静音",
		unmuteAriaLabel: "取消静音",
		volumeAriaLabel: "音量",
		audioPlayError: "无法开始播放音频，请重试。",
		audioLoadError: "音频加载失败。",
		inspectorAriaLabel: "参数设置",
		groupsAriaLabel: "参数分组",
		groups: {
			shape: "形状",
			projection: "投影",
			noise: "噪声",
			audio: "音频响应",
		},
		bands: {
			full: "全频段",
			low: "低频",
			mid: "中频",
			high: "高频",
		},
		swatches: {
			white: "白",
			green: "绿",
			cyan: "青",
			blue: "蓝",
			purple: "紫",
			orange: "橙",
		},
		sphereSize: "球体大小",
		resolution: "网格细分数",
		pointSize: "点大小",
		color: "颜色",
		colorAriaLabel: (colorName) => `将点颜色设为${colorName}`,
		customColorAriaLabel: "选择自定义颜色",
		spherical: "球面变换",
		sphericalDesc: "将平面网格折叠为半球点阵壳",
		projectionFactor: "球面化强度",
		noise: "噪声",
		noiseDesc: "使用三轴 Perlin 噪声产生位移",
		noiseHeight: "噪声振幅",
		noisePeriod: "噪声周期",
		noiseZ: "噪声 Z",
		flowSpeedX: "噪声流速 X",
		flowSpeedY: "噪声流速 Y",
		flowSpeedZ: "噪声流速 Z",
		audioReactive: "音频同步",
		audioReactiveDesc: "将 FFT 输出映射到球体大小与噪声强度",
		reactiveBand: "响应频段",
		radiusSensitivity: "球体大小灵敏度",
		noiseSensitivity: "球体噪声灵敏度",
		separateAttackRelease: "分离 Attack / Release",
		separateAttackReleaseDesc: "分别调整上升与回落的跟随速度",
		attack: "上升（Attack）",
		release: "回落（Release）",
		smoothness: "平滑度",
		hint: "拖动旋转 · 双击复位",
		reset: "恢复默认值",
		canvasAriaLabel: "NCSAudioVisualizer 实时渲染画布。拖动旋转视角，双击恢复正面视角。",
	},
};

const messagesByLocale: Record<Locale, Messages> = { ja, en, "zh-CN": zhCN };

export function getMessages(locale: Locale = "ja"): Messages {
	return messagesByLocale[locale] ?? ja;
}
