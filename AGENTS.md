# AGENTS.md

This repository is the digital garden at `luoshengming.cn` and the Astro counterpart to the Next.js site at `luoshengming.com`. Read this file before changing code.

## Tech stack

- Astro 7 (static output, Content Collections, MDX, Fonts API, Prefetch)
- TypeScript 6 (strict mode; `@astrojs/check` does not support TS 7 yet)
- Tailwind CSS 4 (`@tailwindcss/vite`, without `tailwind.config`)
- `@tailwindcss/typography` for article typography
- `@lucide/astro` for icons; `@fontsource-variable/*` only as the source of font files, with local fonts used during builds
- Biome for JS/TS/CSS/JSON; Prettier + `prettier-plugin-astro` for `.astro`
- Vitest 5 + Testing Library for unit tests; Playwright for E2E smoke tests
- pnpm 12; Node >= 26.14.0

Dependency policy: prefer the latest releases compatible with Astro 7. Do not upgrade TypeScript to 7 merely to chase novelty unless the `@astrojs/check` peer range supports it. `minimumReleaseAge: 0` in `pnpm-workspace.yaml` is intentional; run the complete checks after every upgrade.

## Common commands

```bash
pnpm dev        # Local development
pnpm build      # Static output to dist/
pnpm preview    # Preview dist/
pnpm test       # Vitest unit tests
pnpm test:e2e   # Playwright smoke tests
pnpm check      # astro check
pnpm lint       # biome check + prettier --check "**/*.astro"
pnpm format     # biome check --write + prettier --write "**/*.astro"
```

If pnpm is unavailable locally, use `npx --yes pnpm@12.26.0 <command>`. Node 25 and later no longer ship Corepack; **never** recommend `corepack pnpm` in documents or scripts.

Run at least these commands before committing:

```bash
pnpm lint
pnpm check
pnpm test
pnpm build
```

## Architectural constraints (important)

- This is a fully static site; keep `output` at its default `static`. Never introduce API Routes, Server Actions, middleware, ISR, request-time rendering, or any server runtime.
- Pages must be fully prerendered at build time. Dynamic routes use `getStaticPaths`.
- Do not introduce framework runtimes such as React, Vue, or Svelte by default. Prefer HTML + CSS for interaction; when state is genuinely needed, write the smallest possible native script.
- Use `<details>` for the mobile menu; do not replace it with a menu that requires JS to open.
- Use CSS for decorative motion, preserving immediate content visibility when scripting or animation is unavailable.
- The theme-toggle script must run synchronously in `<head>`, avoid FOUC, respect system preferences, persist to localStorage, and support environments without localStorage.
- Never write code where a JS loading failure blanks the body. Any style that hides content must have a CSS/no-JS fallback.
- Asset URLs under `public/` do not automatically receive `basePath`; use `withBase()` when referencing them.
- `astro.config.mjs` reads deployment parameters from `SITE_URL` / `BASE_PATH`; local defaults are `https://luoshengming.cn` and `/`. Do not hardcode preview paths.

## Code organization

- `src/data/site.ts`: site copy, navigation, and author information.
- `src/content.config.ts`: content collection schemas; add new fields here first.
- `src/content/notes/`, `src/content/projects/`: Markdown/MDX content.
- `src/pages/`: routes; detail pages use `[...slug].astro` to support future nested content.
- `src/components/`: site-level components; basic components live in `ui/`.
- `src/layouts/BaseLayout.astro`: HTML skeleton, fonts, theme script, and Header/Footer.
- `src/components/SEO.astro`: title, canonical, OG/Twitter, JSON-LD, and RSS link.
- `src/utils/`: content queries, dates, reading time, and URLs (`withBase` / `absoluteUrl`).
- `src/styles/global.css`: design tokens, prose, animations, and no-JS fallbacks.

## Content conventions

- Use `draft: true` to hide unfinished notes and production projects; production builds filter them out.
- Tags automatically generate `/tags/<tag>/` pages; renaming a tag automatically updates the indexes.
- Astro generates anchors from article headings; detail pages render the table of contents from the `headings` returned by `render()`.
- New fields must update both `content.config.ts` and the README example.
- When updating content, also update the `.com` site's `src/config/site.ts` where practical to keep the two domains structurally aligned.

## SEO / accessibility

- Every page must set a unique `<title>`, description, canonical, OG/Twitter images, and JSON-LD through `BaseLayout`.
- Each page may have only one `<h1>`. Listing pages use `<SectionHeading as="h1">`; detail pages use their own `<h1>`.
- The 404 page uses `noindex` and must not generate a canonical.
- Icon links must have accessible names; purely decorative SVGs need `aria-hidden="true"`.
- Preserve keyboard access: visible focus ring, skip link, and a mobile menu that works from the keyboard.
- Maintain at least 4.5:1 contrast for body text; avoid excessively low opacity for small monospace text.
- Animations must respect `prefers-reduced-motion`.

## Design conventions

- Light-first paper style, with a fully functional dark mode. Use only tokens from `global.css`; never hardcode hexadecimal colors in components.
- Headings use `font-serif` (Newsreader with Chinese Song-style fallbacks), body text uses `font-sans` (Geist with Chinese system fonts), and metadata uses `font-mono`.
- Page containers use `max-w-6xl`; constrain regular prose to `max-w-3xl`. Wide reading pages with a right TOC may use the documented magazine-style column up to about `max-w-4xl`, collapsing to one column on narrow screens.
- Cards, tags, and buttons use existing components or the same radius/border/shadow tokens.
- Prefer CSS for new visual elements; do not introduce an animation library.

## Formatting and checks

- Prettier owns `.astro` and the notes Markdown; do not use Biome's HTML formatter (it is experimental and expression indentation is unstable).
- Biome's Astro rules still lint `.astro`; keep `html.experimentalFullSupportEnabled` enabled.
- Shared style with the Vibe repo: 2 spaces, 100-column width, single quotes, semicolons, trailing commas, LF; both Biome and Prettier use these values.
- Biome parses Markdown frontmatter; MDX is left as-is.
- Import organizing stays Biome-local; its output differs from the root oxfmt and cannot be aligned by configuration.
- Never commit `dist/`, `.astro/`, or `node_modules/`.
- After upgrading dependencies, run `pnpm lint && pnpm check && pnpm build`.

## Deployment

- Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds and deploys to GitHub Pages.
- `actions/configure-pages` supplies `origin` / `base_path`, injected into the build through `SITE_URL` / `BASE_PATH`.
- The custom domain is configured at `https://luoshengming.cn/`, with HTTPS enforced.
- `public/CNAME` is fixed to `luoshengming.cn`; do not delete it. The preview URL `https://luoshengming.github.io/personal-site-astro/` redirects to the custom domain.
- Keep `www.luoshengming.cn` as a CNAME to `luoshengming.github.io`; GitHub Pages automatically redirects it to the apex with a 301.
- Never commit secrets, `.env`, local paths, or private project data.

## Synchronization with the `.com` site

- The two sites are separate repositories and domains and do not share a runtime.
- Keep routes, copy, content structure, visual assets, SEO semantics, responsive layout and interactions aligned; only domain, deployment and stack-necessary implementation may differ.
- Synchronization is bidirectional: review `.com` for stronger content, interactions or design ideas, adopt suitable improvements here first, then implement the shared baseline in `.com`.
- When adding a general content field, implement it here first, then synchronize it to the `.com` site's content schema and site data.
- Do not copy `.cn` Astro components directly into `.com`; the stacks differ, and each side should retain its own idioms.
