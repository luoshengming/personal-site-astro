import { fileURLToPath } from "node:url";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { AstroPWAIntegration } from "@vite-pwa/astro";
import { defineConfig, fontProviders } from "astro/config";
import expressiveCode from "astro-expressive-code";
import pagefind from "astro-pagefind";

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
      themes: ["github-light", "github-dark"],
      useDarkModeMediaQuery: false,
      themeCssSelector: (theme) => `[data-theme="${theme.type}"]`,
    }),
    mdx(),
    sitemap({
      filter: (page) => !page.endsWith("/404/") && !page.endsWith("/search/"),
    }),
    pagefind(),
    AstroPWAIntegration({
      registerType: "autoUpdate",
      devOptions: { enabled: false },
      manifest: {
        name: "luoshengming.cn",
        short_name: "luoshengming",
        description: "luoshengming 的数字花园：笔记、项目与长期主义。",
        lang: "zh-CN",
        start_url: `${basePrefix}/`,
        scope: `${basePrefix}/`,
        display: "standalone",
        theme_color: "#2f6b4f",
        background_color: "#f7f3ea",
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
        globPatterns: ["**/*.{js,css,html,svg,png,woff2,xml}"],
        navigateFallback: `${basePrefix}/404.html`,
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
