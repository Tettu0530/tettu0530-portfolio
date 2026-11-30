---
version: 1
slug: "src-pages-index-astro"
primary_target: "routes/index.tsx"
related_targets: ["routes/about.tsx"]
---

# Surface brief — SHEET 0530 (/ and /about)

Mode: Experience. The work (the data-drawn figures and the shipped projects) leads from the first viewport.
Audience: engineers, prospective clients, recruiters. Task: understand who tettu0530 is, what he shipped, since when, and reach him.
Constraints: PreMerd design system pinned by the owner; Japanese headings; no § numbers or index rail; sheets counted as 1 / 2; nothing invented; one loop (gsap.ticker); every animated element complete in plain markup.
Build path: code-led (no image generation on this machine). The ASCII figure engine was retired by the owner in favour of GSAP / Lenis scroll motion: 「ASCIIアニメーションを撤廃し、他のアニメーション(AppleやGSAPの公式サイト)にあるようなスクロールアニメーション、一般的なアニメーションなどを全て解禁します」.

## Direction contract

THESIS: Each section is one PreMerd sheet: a full-bleed 1px frame, a path crumb outside it, and a Bento grid of tiles marked "+" at their corners, and the sheet assembles itself as you scroll from its own materials (the name, the 1px rule, the "+" mark). It refuses the portfolio default of hero copy, skill badges, project cards and generic fade-up reveals.

OWN-WORLD: White ground (#fff), ink #171717, muted #666, faint #737373, rules #eaeaea, marks #a3a3a3; dark theme mirrors it in neutral greys. Geist for Latin, Hiragino Sans / Noto Sans JP for Japanese, Geist Mono only for paths, dates, versions and data. Weight 700 headings, 400 text. No colour, no shadows, no gradients, chips at 3px radius and the masthead toggle at 6px only. Motion eases out with expo.out / cubic-bezier(0.16, 1, 0.3, 1).

STORY: The visitor meets an ink veil with the name cut out of it and dives through one stroke into the hero sheet, whose name rises and whose counts run up to their printed values. Then 自己紹介 (the bio fills from faint to ink), 技術スタック (a playhead sweeps 2021 → now and each bar grows from its adoption year, then the table), 制作物 (the BotShade topology draws node by node and a packet runs its data path), ほかの制作物 (a horizontal rail where the NCS lattice folds into its hemisphere), 経歴 (the rule fills with ink as an odometer year rolls through the entries), and 連絡先 with working links and a scroll-speed marquee. Each sheet recedes as the next slides over it.

FIRST VIEWPORT: Full-viewport ink veil with `tettu0530` cut out (letters rise once per session), title line and スクロール hint in paper colour at the bottom. Behind it, the hero sheet: crumb `~/tettu0530/sheet0530/hero.md`, 5×3 Bento with the name at hero size over the affiliation line in rows 1–2, and row 3 holding the title tile (Full-Stack Developer, role, daily quip) and three stat tiles.

FORM: PreMerd slide sheet translated to a scrolling page, position 1 of 1. The direction was pinned by the owner, so no concept-seed roll ran; owner's words: 「PreMerdを使用して、現在のリポジトリを改造できますか?」 then 「OK、この内容でさらに全て作り替えてください」. Signature interaction: the veil zoom through the name, then scroll-scrubbed GSAP sequences built from the sheet's own rules and marks. seed: none (pinned by owner)

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, docs/motion.md and docs/scroll-spine.md, and every shipping raster carrying its provenance
