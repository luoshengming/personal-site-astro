# AGENTS.md

本仓库是 `luoshengming.cn` 的数字花园，也是 `luoshengming.com`（Next.js 站点）的 Astro 对照站点。修改代码前请先读完本文件。

## 技术栈

- Astro 7（静态输出、Content Collections、MDX、Fonts API、Prefetch）
- TypeScript 6（严格模式；`@astrojs/check` 尚不支持 TS 7）
- Tailwind CSS 4（`@tailwindcss/vite`，无 `tailwind.config`）
- `@tailwindcss/typography` 负责文章排版
- `@lucide/astro` 提供图标；`@fontsource-variable/*` 只作为字体文件来源，构建时使用本地字体
- Biome 负责 JS/TS/CSS/JSON；Prettier + `prettier-plugin-astro` 负责 `.astro`
- pnpm 12；Node >= 22.23.4

依赖策略：优先使用与 Astro 7 兼容的 latest。不要为了追新把 TypeScript 升到 7，除非 `@astrojs/check` 的 peer range 已经支持。`pnpm-workspace.yaml` 的 `minimumReleaseAge: 0` 是刻意配置，升级后必须跑完整检查。

## 常用命令

```bash
pnpm dev        # 本地开发
pnpm build      # 静态输出到 dist/
pnpm preview    # 预览 dist/
pnpm check      # astro check
pnpm lint       # biome check + prettier --check "**/*.astro"
pnpm format     # biome check --write + prettier --write "**/*.astro"
```

如果本机没有 pnpm，使用 `npx --yes pnpm@12.23.0 <command>`。Node 25 起不再随附 Corepack，**不要**在文档或脚本里推荐 `corepack pnpm`。

提交前至少跑：

```bash
pnpm lint
pnpm check
pnpm build
```

## 架构约束（重要）

- 这是纯静态站点，`output` 保持默认的 `static`。禁止引入 API Routes、Server Actions、middleware、ISR、按请求渲染或任何服务端运行时。
- 页面必须在构建时完全预渲染。动态路由使用 `getStaticPaths`。
- 默认不引入 React/Vue/Svelte 等框架运行时。需要交互时优先用 HTML + CSS；确实需要状态时，写尽量小的原生脚本。
- 移动端菜单使用 `<details>`；不要改成必须 JS 才能打开的菜单。
- 滚动入场使用 CSS `animation-timeline: view()`，必须保留“不支持时直接显示内容”的降级。
- 主题切换脚本必须：在 `<head>` 里同步执行、无 FOUC、尊重系统偏好、持久化到 localStorage、支持无 localStorage 环境。
- 不能出现“JS 加载失败导致正文空白”的写法。任何隐藏内容的样式都要有 CSS/无 JS 兜底。
- `public/` 下的资源 URL 不会自动加 `basePath`，引用时使用 `withBase()`。
- `astro.config.mjs` 从 `SITE_URL` / `BASE_PATH` 读取部署参数；本地默认 `https://luoshengming.cn` 和 `/`。不要硬编码预览路径。

## 代码组织

- `src/data/site.ts`：站点文案、导航、作者信息。
- `src/content.config.ts`：内容集合 schema；新增字段先改这里。
- `src/content/notes/`、`src/content/projects/`：Markdown/MDX 内容。
- `src/pages/`：路由；详情页使用 `[...slug].astro`，以支持未来嵌套内容。
- `src/components/`：站点级组件；`ui/` 放基础组件。
- `src/layouts/BaseLayout.astro`：HTML 骨架、字体、主题脚本、Header/Footer。
- `src/components/SEO.astro`：title、canonical、OG/Twitter、JSON-LD、RSS link。
- `src/utils/`：内容查询、日期、阅读时长、URL（`withBase` / `absoluteUrl`）。
- `src/styles/global.css`：设计 token、prose、动画、无 JS 兜底。

## 内容约定

- 笔记和生产项目都使用 `draft: true` 隐藏未完成内容；生产构建会过滤。
- 标签会自动生成 `/tags/<tag>/` 页面；标签名变化会自动更新索引。
- 文章标题由 Astro 自动生成锚点，详情页用 `render()` 返回的 `headings` 渲染目录。
- 新增字段必须同步更新 `content.config.ts` 和 README 示例。
- 内容更新时尽量同步 `.com` 站点的 `src/config/site.ts`，保持两个域名同构。

## SEO / 可访问性

- 每个页面必须通过 `BaseLayout` 设置唯一的 `<title>`、description、canonical、OG/Twitter 图和 JSON-LD。
- 每个页面只允许一个 `<h1>`。列表页用 `<SectionHeading as="h1">`；详情页用自己的 `<h1>`。
- 404 使用 `noindex`，不要生成 canonical。
- 图标链接必须有可访问名称；纯装饰 SVG 加 `aria-hidden="true"`。
- 保持键盘可达：可见 focus ring、skip link、移动端菜单可用键盘操作。
- 颜色对比度至少 4.5:1（正文）；小号 mono 文本不要用过低透明度。
- 动画必须尊重 `prefers-reduced-motion`。

## 设计约定

- 浅色优先的纸页风格；深色模式完整可用。颜色只使用 `global.css` 里的 token，不要在组件里写死十六进制颜色。
- 标题 `font-serif`（Newsreader + 中文宋体回退），正文 `font-sans`（Geist + 系统中文字体），元信息 `font-mono`。
- 页面容器 `max-w-6xl`；正文 prose 限制 `max-w-3xl`，避免行宽过长。
- 卡片、标签、按钮使用现有组件或同一套圆角/边框/阴影 token。
- 新增视觉元素时优先用 CSS 实现，不要引入动画库。

## 格式化与检查

- `.astro` 文件由 Prettier 负责；不要用 Biome 的 HTML formatter（实验性，表达式缩进不稳定）。
- Biome 的 Astro 规则仍会 lint `.astro`；`html.experimentalFullSupportEnabled` 保持开启。
- 不要提交 `dist/`、`.astro/`、`node_modules/`。
- 依赖升级后跑 `pnpm lint && pnpm check && pnpm build`。

## 部署

- push 到 `main` 触发 `.github/workflows/deploy.yml`，构建并部署到 GitHub Pages。
- `actions/configure-pages` 提供 `origin` / `base_path`，通过 `SITE_URL` / `BASE_PATH` 注入构建。
- 自定义域名已绑定：`https://luoshengming.cn/`，HTTPS 已强制开启。
- `public/CNAME` 固定为 `luoshengming.cn`，不要删除；预览地址 `https://luoshengming.github.io/personal-site-astro/` 会重定向到自定义域名。
- `www.luoshengming.cn` 需要保持 CNAME 到 `luoshengming.github.io`，由 GitHub Pages 自动 301 到 apex。
- 不要提交密钥、`.env`、本地路径或私有项目数据。

## 与 `.com` 站点的同步

- 两个站点是两个仓库、两个域名，不共享运行时。
- 文案与内容结构尽量保持一致；技术栈说明可以各自不同。
- 如果新增了通用内容字段，先在这里落地，再同步到 `.com` 的 `site.ts`。
- 不要把 `.cn` 的 Astro 组件直接复制进 `.com`；两边技术栈不同，保持各自的惯用法。
