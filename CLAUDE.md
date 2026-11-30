# CLAUDE.md

tettu0530 portfolio. Apple-style site built with Liquid Glass (bilalgursen/liquid-glass, MIT). Next.js 16 (App Router), React 19, Tailwind CSS v4.

## Commands

```sh
npm run fonts
npm run dev
npm run build
npm run build:cf
npm run preview
npm run check
```

Dev server runs on port 11000. `fonts` subsets `Inter Variable`, `Noto Sans JP Variable`, and `Noto Sans SC Variable` to the glyphs actually used across the codebase (`public/fonts/`, `src/styles/fonts.css`, both gitignored) and runs automatically before `dev`, `build`, and `check`. `build:cf` builds the Cloudflare Workers bundle via `@opennextjs/cloudflare` and populates the static assets incremental cache. `preview` runs the built Worker locally with Wrangler. `check` is `tsc --noEmit`. `build` and `check` must both pass with zero errors.

## Architecture

- `app/` — routes: `[locale]/layout.tsx` (`generateStaticParams`, localized metadata, `hreflang`), `[locale]/page.tsx` (`/ja`, `/en`, `/zh-CN`), `[locale]/ncs-demo/page.tsx`, `api/mcp/route.ts` (public read-only stateless Streamable HTTP MCP endpoint), `(default)/layout.tsx`, `(default)/page.tsx` (fallback redirect to `/ja`), `sitemap.ts`, `globals.css` (Tailwind import, generated font stylesheet import, and theme).
- `proxy.ts` — redirects `/` and `/ncs-demo` to the negotiated locale (`NEXT_LOCALE` cookie or `Accept-Language`, defaulting to `ja`), and unconditionally returns 404 (`noindex, nofollow, noarchive`) for `/careers` while disabled.
- `next.config.ts` — calls `initOpenNextCloudflareForDev()`, configures AVIF/WebP image formats, redirects (`/about`, `/og/*.png`), `/careers` noindex / no-store headers, and immutable cache headers for content-hashed `/fonts/*`.
- `wrangler.jsonc`, `open-next.config.ts`, `public/_headers` — Cloudflare Workers runtime config (`@opennextjs/cloudflare`), static assets incremental cache for SSG routes, `IMAGES` binding, and immutable cache headers for Workers static assets.
- `scripts/build-fonts.mjs` — collects glyphs from `app/` and `src/` (excluding disabled `src/careers/`), subsets WOFF2 variable fonts via `subset-font`, and emits `public/fonts/*.woff2` + `src/styles/fonts.css`.
- `src/i18n/` — `config.ts` (locale list, metadata, negotiation, path helper) and `messages.ts` (typed UI strings per locale).
- `src/mcp/server.ts` — public read-only MCP server (`createPortfolioMcpServer`, `getMcpDiscoveryDocument`) exposing tools and resources backed solely by `src/data/portfolio.ts` (never reads `CAREERS_*`).
- `src/components/liquid-glass/` — the kit, copied verbatim from the upstream repo. Never edit it; update by recopying. Only relative imports inside it. Keep its LICENSE file.
- `src/components/LanguageSelect.tsx` — compact Liquid Glass locale selector (`@ui-sdk/react/select`) used in the nav and `/[locale]/ncs-demo`.
- `src/components/LinkButton.tsx` — client wrapper for a `GlassButton asChild` link; `asChild` cannot take a server-rendered child.
- `src/components/patterns/` — server-rendered SVG and text backdrops (the animated hero canvas, role and project diagrams, glyph field, ripples). `src/components/palette.ts` holds the per-project and per-role colours.
- `src/components/Nav.tsx`, `src/components/sections/` and `src/components/scroll/` — public navigation, sections, and motion enhancement. The route composes the sections on the server.
- `src/data/portfolio.ts` — the only source of content (localized via `getPortfolio(locale)`). Nothing is invented.
- `src/careers/`, `src/lib/careers.ts` — the careers sheet (currently disabled; route removed and `/careers` returns 404 in `proxy.ts`). When re-enabled, contact details come only from `CAREERS_*` env vars (keys in `.env.example`), never from the repository.

## Conventions

- Relative imports with explicit `.ts` / `.tsx` extensions.
- No comments in files we write.
- Backdrops that the glass bends may use inline SVG, text, canvas and linear / radial gradients. The snapshot does not draw masks, rotation, shadows, conic gradients or pseudo-elements, so keep those out of anything behind a glass. There is no cap on the number of glass layers.
- Background patterns below the hero carry meaning: each is generated from `src/data/portfolio.ts` or states what its section is about. The hero is pure motion art on a canvas (`HeroCanvas`), with a CSS gradient as its static fallback.
- Audio is the owner's own music only.

Read `DESIGN.md`, `PRODUCT.md`, and `docs/page-spec.md` for the public page.
