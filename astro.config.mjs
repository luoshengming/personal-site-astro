import { fileURLToPath } from "node:url";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { AstroPWAIntegration } from "@vite-pwa/astro";
import { defineConfig, fontProviders } from "astro/config";
import expressiveCode from "astro-expressive-code";
import { select } from "astro-expressive-code/hast";
import pagefind from "astro-pagefind";
import { site } from "./src/data/site.ts";

const siteUrl = process.env.SITE_URL?.trim() || "https://luoshengming.cn";
const rawBase = process.env.BASE_PATH?.trim() || "/";
const base = rawBase === "/" ? "/" : rawBase.replace(/\/+$/, "");
const basePrefix = base === "/" ? "" : base;

export default defineConfig({
  site: siteUrl,
  base,
  trailingSlash: "always",
  build: {
    format: "directory",
  },
  prefetch: {
    prefetchAll: true,
    defaultStrategy: "hover",
  },
  integrations: [
    expressiveCode({
      plugins: [
        {
          name: "Keyboard access to wide code blocks",
          hooks: {
            postprocessRenderedBlock({ renderData: { blockAst } }) {
              const pre =
                blockAst.tagName === "pre" ? blockAst : select("pre", blockAst);
              // Also allow horizontal keyboard scrolling before the overflow observer starts, or with JS off.
              if (pre) pre.properties.tabIndex = 0;
            },
          },
        },
      ],
      themes: ["github-light-high-contrast", "github-dark-high-contrast"],
      useDarkModeMediaQuery: false,
      themeCssSelector: (theme) => `[data-theme="${theme.type}"]`,
    }),
    mdx(),
    sitemap({
      filter: (page) =>
        !["/404/", "/search/", "/tags/"].some(
          (path) => new URL(page).pathname === `${basePrefix}${path}`,
        ),
    }),
    pagefind(),
    AstroPWAIntegration({
      registerType: "autoUpdate",
      devOptions: { enabled: false },
      manifest: {
        name: "luoshengming.cn",
        short_name: "luoshengming",
        description: site.description,
        lang: site.locale,
        start_url: `${basePrefix}/`,
        scope: `${basePrefix}/`,
        display: "standalone",
        theme_color: site.seo.themeColor.light,
        background_color: site.seo.themeColor.light,
        icons: [
          {
            src: `${basePrefix}/pwa-192x192.png`,
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: `${basePrefix}/pwa-512x512.png`,
            sizes: "512x512",
            type: "image/png",
            purpose: "any",
          },
          {
            src: `${basePrefix}/favicon.svg`,
            sizes: "any",
            type: "image/svg+xml",
            purpose: "maskable",
          },
        ],
      },
      generateSW: {
        // This site has per-route HTML. The integration otherwise installs an SPA navigation fallback.
        navigateFallback: null,
        // Keep 404.html addressable. Workbox's directoryIndex resolves the other HTML routes.
        manifestTransforms: [],
        globPatterns: [
          "**/*.{js,css,html,svg,png,webp,woff2,xml}",
          "pagefind/**/*.{json,pagefind,pf_meta,pf_index,pf_filter,pf_fragment}",
        ],
        globIgnores: [
          "_astro/*.webp",
          "pagefind/*-ui.*",
          "pagefind/pagefind-highlight.js",
        ],
        // Pagefind adds ts to its manifest request; q and scope select client-side results.
        ignoreURLParametersMatching: [
          /^utm_/,
          /^fbclid$/,
          /^q$/,
          /^scope$/,
          /^ts$/,
        ],
        // Resolve public directory aliases to Astro's actual precached files.
        urlManipulation: ({ url }) => [
          new URL(url.pathname.replace(/\/?$/, "/index.html"), url),
        ],
        runtimeCaching: [
          {
            urlPattern: ({ sameOrigin, request }) =>
              sameOrigin && request.mode === "navigate",
            handler: "NetworkOnly",
            options: {
              precacheFallback: { fallbackURL: `${basePrefix}/404.html` },
            },
          },
          {
            urlPattern: ({ sameOrigin, request, url }) =>
              sameOrigin &&
              request.destination === "image" &&
              /\/_astro\/[^/]+\.webp$/.test(url.pathname),
            handler: "CacheFirst",
            options: {
              cacheName: "cn-note-covers",
              expiration: { maxEntries: 48, maxAgeSeconds: 30 * 24 * 60 * 60 },
            },
          },
        ],
      },
    }),
  ],
  fonts: [
    {
      provider: fontProviders.local(),
      name: "Geist",
      cssVariable: "--font-geist",
      fallbacks: ["ui-sans-serif", "system-ui", "sans-serif"],
      options: {
        variants: [
          {
            src: ["./src/assets/fonts/geist-latin-wght-normal.woff2"],
            weight: "100 900",
            style: "normal",
          },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: "Geist Mono",
      cssVariable: "--font-geist-mono",
      fallbacks: ["ui-monospace", "SFMono-Regular", "monospace"],
      options: {
        variants: [
          {
            src: ["./src/assets/fonts/geist-mono-latin-wght-normal.woff2"],
            weight: "100 900",
            style: "normal",
          },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: "Newsreader",
      cssVariable: "--font-newsreader",
      fallbacks: ["Georgia", "serif"],
      options: {
        variants: [
          {
            src: ["./src/assets/fonts/newsreader-latin-wght-normal.woff2"],
            weight: "200 800",
            style: "normal",
          },
        ],
      },
    },
  ],
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
    },
  },
});
