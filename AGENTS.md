# AGENTS.md

## Design Principles

All code changes MUST conform to [DESIGN.md](./DESIGN.md) and [PRODUCT.md](./PRODUCT.md). Read them before implementing anything. If a proposed change conflicts with DESIGN.md, do NOT proceed silently — flag the conflict and ask.

See [CLAUDE.md](./CLAUDE.md) for the architecture, commands and file layout.

## Hard rules

1. No comments in any file written or edited for the site, including config and shader strings. Keep the vendored Liquid Glass sources and Next.js-generated material intact.
2. Content comes only from `src/data/portfolio.ts`. Never invent a date, metric, count or claim. Absent data prints an em dash.
3. DESIGN.md's Do's and Don'ts are binding, above all the minimal-information rule: persistent text stays minimal and details appear on explicit disclosure or as each section enters view.
4. Next.js App Router and React. Render portfolio content on the server. Limit client components to Liquid Glass, interaction, and progressive enhancement.
5. Use plain CSS and custom properties for portfolio styling. Keep Tailwind v4 for the vendored Liquid Glass kit. No CSS-in-JS or CSS Modules.
6. Headings, labels and narration are Japanese; proper nouns and data stay in their original language. No kicker labels above headings.
7. Audio is the owner's own music only.
8. Personal data never enters the repository; `/careers` reads it from `CAREERS_*` env vars.

## Workflow

1. Re-read DESIGN.md at the start of every task.
2. Follow the directory structure in CLAUDE.md when adding files.
3. Check rendering and motion changes in a real browser with WebGL, at desktop and phone sizes.
4. `npm run build` and `npm run check` must both pass with zero errors before finishing.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
