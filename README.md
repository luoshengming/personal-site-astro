# luoshengming.cn

> 本仓库是私有工作区的发布快照；改动在上游完成，随发布提交带出。

`luoshengming.cn` 上的数字花园。纯静态 Astro 站点，目标是**内容优先、默认零 JS、长期可维护**，与 `luoshengming.com` 上的 Next.js 站点并行维护。

## 技术栈

| 层     | 选型                                          | 版本            |
| ------ | --------------------------------------------- | --------------- |
| 框架   | Astro（静态输出、Content Collections、MDX）   | 7.4.14          |
| 样式   | Tailwind CSS 4 + `@tailwindcss/typography`    | 4.3.5           |
| 语言   | TypeScript（严格模式）                        | 6.0.3           |
| 内容   | Markdown / MDX + `astro:content`              | -               |
| 搜索   | Pagefind                                      | 1.6.0           |
| 代码块 | `astro-expressive-code`                       | 0.44.4          |
| PWA    | `@vite-pwa/astro`                             | 2.0.5           |
| 图标   | `@lucide/astro`                               | 1.88.0          |
| 字体   | Geist / Geist Mono / Newsreader（本地自托管） | -               |
| 格式化 | Biome（JS/TS/CSS/JSON）+ Prettier（`.astro`） | 2.6.10 / 3.10.2 |
| 包管理 | pnpm                                          | 12.26.0         |
| 部署   | GitHub Pages（GitHub Actions）                | -               |

> TypeScript 使用 6.0.3 而不是 7：`@astrojs/check` 当前 peer 范围是 `^5 || ^6`。等它支持 7 后再升级，不要为了“版本最新”让 `astro check` 失效。

## 本地开发

要求 Node.js >= 26.14.0（开发机为 Node 26）。

```bash
pnpm install
pnpm dev        # http://localhost:4321
pnpm build      # 静态输出到 dist/
pnpm preview    # 预览 dist/
pnpm check      # astro check，检查 .astro 和 TS
pnpm lint       # biome check + prettier --check "**/*.astro"
pnpm format     # biome check --write + prettier --write "**/*.astro"
```

如果本机没有可用的 pnpm（Node 25 起不再随附 Corepack，`corepack pnpm` 会失败），可以：

```bash
npx --yes pnpm@12.26.0 install
npx --yes pnpm@12.26.0 dev
```

或者安装全局 pnpm：

```bash
npm install -g pnpm@12.26.0
```

## 目录结构

```text
src/
  assets/fonts/        # 自托管字体与 OFL 许可证
  components/          # Header / Footer / SEO / 卡片 / TOC / ui
  content/
    notes/             # 笔记（.md / .mdx）
    projects/          # 项目（.md / .mdx）
  content.config.ts    # Content Collections 的 schema
  data/site.ts         # 站点文案、导航、作者信息
  layouts/BaseLayout.astro
  pages/
    index.astro
    notes/             # 列表 + [...slug] 详情
    projects/          # 列表 + [...slug] 详情
    tags/              # 标签索引 + [tag] 详情
    404.astro
    rss.xml.ts
    robots.txt.ts
  styles/global.css    # 设计 token、prose、动画
  utils/               # 内容查询、日期、阅读时长、URL
public/                # favicon、og.png、CNAME、.nojekyll
scripts/og.html        # 社交分享图的源文件
```

## 写作

在 `src/content/notes/` 或 `src/content/projects/` 新建 `.md` / `.mdx` 文件即可。

笔记 frontmatter：

```yaml
---
title: "标题"
description: "一句话摘要"
date: 2026-11-27
tags: ["Astro", "工程化"]
draft: false
featured: false
---
```

项目 frontmatter：

```yaml
---
title: "项目名"
description: "一句话摘要"
date: 2026-11-27
tags: ["Astro"]
status: "持续迭代"
href: "https://example.com" # 可选
repo: "https://github.com/..." # 可选
featured: true
order: 0
draft: false
---
```

- `draft: true` 在开发环境可见，生产构建会被过滤。
- 标签页、RSS、sitemap、上一页/下一页都会自动更新。
- 文章标题会自动生成锚点，`render()` 返回的 headings 会用于右侧目录。

## 部署

`.github/workflows/deploy.yml` 在 push 到 `main` 后：

1. 安装依赖、运行 lint 和 `astro check`
2. 用 `actions/configure-pages` 获取 `origin` 和 `base_path`
3. 以 `SITE_URL` / `BASE_PATH` 构建，输出 `dist/`
4. 上传并部署到 GitHub Pages

在 GitHub 仓库的 **Settings → Pages → Source** 选择 **GitHub Actions**。

### 自定义域名 `luoshengming.cn`

`luoshengming.cn` 已绑定到本仓库的 GitHub Pages，HTTPS 已强制开启，证书覆盖 `luoshengming.cn` 和 `www.luoshengming.cn`。`public/CNAME` 固定为 `luoshengming.cn`，**不要删除**。

当前 DNS 状态：

- `@` 已指向 GitHub Pages，`https://luoshengming.cn/` 正常。
- `www` 目前仍是 A 记录，访问会 404。需要在百度云解析把 `www` 改成 CNAME → `luoshengming.github.io`（不要带仓库路径）；改完后 GitHub Pages 会自动把 `www` 301 到 apex。

顶级域名（apex）当前/推荐记录：

| 类型  | 主机记录 | 值                       |
| ----- | -------- | ------------------------ |
| A     | `@`      | `185.199.108.153`        |
| A     | `@`      | `185.199.109.153`        |
| A     | `@`      | `185.199.110.153`        |
| A     | `@`      | `185.199.111.153`        |
| AAAA  | `@`      | `2606:50c0:8000::153`    |
| AAAA  | `@`      | `2606:50c0:8001::153`    |
| AAAA  | `@`      | `2606:50c0:8002::153`    |
| AAAA  | `@`      | `2606:50c0:8003::153`    |
| CNAME | `www`    | `luoshengming.github.io` |

如果 DNS 服务商支持 apex CNAME / ALIAS / CNAME 展平，也可以把 `@` 设为 `luoshengming.github.io`，但仍建议 `www` 单独 CNAME 到 `luoshengming.github.io`。

工作流会自动从 `configure-pages` 读取 `origin` / `base_path`：自定义域名生效后 `origin` 为 `https://luoshengming.cn`，`base_path` 为空，站内链接自动从 `/personal-site-astro/...` 切到根路径，不需要改代码。`https://luoshengming.github.io/personal-site-astro/` 会重定向到自定义域名。

> `.cn` 域名需要在注册商完成实名认证。GitHub Pages 托管在境外，不需要 ICP 备案；但中国大陆访问 GitHub Pages 的稳定性取决于网络环境。

## 设计约定

- 浅色优先的“纸页”风格，深色模式完整可用；颜色 token 在 `src/styles/global.css`。
- 标题使用 Newsreader（中文回退宋体），正文 Geist + 系统中文字体，标签/元信息使用 Geist Mono。
- 页面默认不加载框架 JS；只有主题切换和 Astro 内置 prefetch 是一点点脚本。
- 滚动入场使用 CSS `animation-timeline: view()`，不支持的浏览器直接显示内容；不依赖 JS。
- 移动端菜单使用原生 `<details>`，没有 JS 也能打开。
- 所有页面都有 `<title>`、canonical、OG/Twitter、JSON-LD；新增页面请走 `BaseLayout` + `SEO`。
- 每个页面只允许一个 `<h1>`；列表页使用 `SectionHeading as="h1"`。
- 必须尊重 `prefers-reduced-motion`；主题切换必须无 FOUC。

## 社交分享图

`public/og.png` 是 1200×630 的静态图，源文件在 `scripts/og.html`。修改设计后用 Chrome 以 1200×630 视口截图覆盖即可。当前图片已经提交，构建不需要额外依赖。

## 与 `.com` 站点的关系

- `.com`：Next.js 16 + React 19，应用生态更完整，作为对照基线。
- `.cn`：Astro 7，内容优先、默认零 JS，作为更轻的静态方案。
- 两个站点共享同一套个人叙事和内容字段；改内容时尽量同步两边。
- 不要把服务端能力引入这个仓库：这里只有静态输出。
