# luoshengming.cn

`luoshengming.cn` 上的数字花园。纯静态 Astro 站点，目标是**内容优先、默认零 JS、长期可维护**；与 `luoshengming.com` 的 Next.js 版本共享同一套内容、视觉与交互契约。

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
| 图标   | `@lucide/astro`                               | 1.89.0          |
| 字体   | Geist / Geist Mono / Newsreader（本地自托管） | -               |
| 格式化 | Biome（JS/TS/CSS/JSON）+ Prettier（`.astro`） | 2.6.10 / 3.10.2 |
| 包管理 | pnpm                                          | 12.26.0         |
| 部署   | GitHub Pages（GitHub Actions）                | -               |

> 版本以 `package.json` 为准。

> TypeScript 使用 6.0.3 而不是 7：`@astrojs/check` 当前 peer 范围是 `^5 || ^6`。等它支持 7 后再升级，不要为了“版本最新”让 `astro check` 失效。

## 本地开发

要求 Node.js >= 26.14.0（开发机为 Node 26）。

```bash
pnpm install
pnpm dev        # http://localhost:4321
pnpm build      # 静态输出到 dist/
pnpm preview    # 预览 dist/
pnpm test       # Vitest 单测
pnpm test:e2e   # 构建后用独立预览端口运行 Playwright，包括封面与离线回访
pnpm knip       # 未使用文件 / 依赖检查
pnpm check      # astro check，检查 .astro 和 TS
pnpm lint       # Biome 检查，Prettier 校验 Astro 模板与 Markdown 笔记
pnpm format     # 按同一组规则格式化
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
  assets/covers/       # 笔记封面原图
  components/          # Header / Footer / SEO / 卡片 / TOC / ui
  content/
    notes/             # 笔记（.md / .mdx）
    projects/          # 项目（.md / .mdx）
    series/            # 专栏名称、简介（.json）
  content.config.ts    # Content Collections 的 schema
  data/site.ts         # 站点文案、导航、作者信息
  layouts/BaseLayout.astro
  layouts/ReadingLayout.astro
  pages/
    index.astro
    notes/             # 列表 + [...slug] 详情
    projects/          # 列表 + [...slug] 详情
    tags/              # [tag] 主题合集；原总目录转到 /search/#topics
    404.astro
    rss.xml.ts
    robots.txt.ts
  styles/global.css    # 设计 token、prose、动画
  utils/               # 内容查询、日期、阅读时长、URL
public/                # favicon、og.png、CNAME、.nojekyll
toolkit/og.html        # 社交分享图的源文件
```

## 写作

在 `src/content/notes/` 或 `src/content/projects/` 新建 `.md` / `.mdx` 文件即可。

笔记 frontmatter：

```yaml
---
title: '标题'
description: '一句话摘要'
date: 2026-11-27
tags: ['Astro', '工程化']
series: building-the-garden # 可选，引用 src/content/series/ 下的文件名（不含扩展名）
project: astro-garden # 可选，文章实际讨论的项目 ID
updated: 2026-12-02 # 可选，实质修订的日期
cover:
  src: '../../assets/covers/mountain-valley.webp'
  alt: '松林间的溪流通往远处的群峰'
draft: false
featured: false
---
```

项目 frontmatter：

```yaml
---
title: '项目名'
description: '一句话摘要'
date: 2026-11-27
tags: ['Astro']
status: '持续迭代'
href: 'https://example.com' # 可选，外部 URL 或 / 开头的站内路径
repo: 'https://github.com/...' # 可选
order: 0
draft: false
---
```

- `draft: true` 在开发环境可见，生产构建会被过滤。
- 定稿的新笔记都配一幅与文章内容对应的木刻封面；纯文本草稿可暂不设置 `cover`，用户确认定稿后再补齐。`cover.src` 相对于笔记文件，`cover.alt` 描述实际画面。首页、列表、正文和分享卡会从这幅图生成各自的尺寸。旧笔记缺少 `cover` 时仍显示山谷图。
- 笔记和项目归档从各条内容的第一个标签提取常用入口。「搜索 → 浏览主题」汇集全部公开标签；每个 `/tags/<tag>/` 合集自动收录同主题的笔记和项目。原 `/tags/` 书签可直接打开完整主题目录。
- 主题合集、RSS、sitemap、上一页/下一页都会自动更新。
- `/subscribe/` 汇集全站和各专栏的正式订阅地址，便于复制到阅读器。原始 XML 和页面的 RSS 自动发现链接使用相同的订阅源。
- 专栏按发表时间从早到晚顺读。新建专栏时，在 `src/content/series/` 添加含 `title` 和 `description` 的 JSON，然后在成员笔记里填写 `series`。第一篇的木刻图也是专栏封面。有公开文章后，笔记档案会展示专栏入口，同时生成目录、篇间导航和独立 RSS。
- 作者取自 `src/data/site.ts`。保留原始 `date`；正文实质修订时填写 `updated`，构建会检查时间顺序。读者看到的修订日期和分享元数据使用同一个字段。
- 文章章节标题会自动生成锚点，桌面和手机目录随阅读位置标记当前章节。笔记若直接讨论某个项目，填写 `project` 后文末会链接到对应项目页。

## 搜索

搜索页使用 Pagefind 的分片全文索引，输入关键词时才加载引擎。输入中文或英文可查标题、正文与标签，按笔记、项目、专栏筛选，也可从结果直接跳到命中章节。全站支持 `⌘K` / `Ctrl+K` 打开搜索。搜索 URL 保留关键词和范围，可收藏或分享。

按回车确认的词和打开过结果的词会出现在当前标签页的「最近搜索」中，最多五个，可清除。安装好离线缓存后也能查此前没有搜过的关键词。禁用脚本时仍可从笔记、项目和主题入口阅读。开发模式使用最近一次 `pnpm build` 生成的索引。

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
- `www` 使用 CNAME → `luoshengming.github.io`；GitHub Pages 自动把 `www` 301 到 apex。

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

- 首页地图随外观切换日夜。最近更新按修订或发表时间排列，项目详情从笔记的 `project` 引用生成「项目手记」。
- 打开 `/observatory/` 可以对照两站的封面、目录和离线阅读实现。文章页的「在另一站阅读本文」指向相同路径的公开版本。
- 读到笔记第二个目录项后，本机会记住最近阅读的章节。可从首页续读或清除位置，两个域名分别保存。
- 首页展示最新的精选笔记及其封面，没有精选时展示最新笔记。近期笔记与项目来自内容集合。关于我区域的植物图版位于 `public/plates/`。
- 暖纸与深色两套主题共用语义 token。带目录的文章与项目在宽屏使用双栏：正文与页标题左对齐，目录常驻右侧；窄屏使用折叠目录。导航支持系统降低透明度和增强对比度偏好。
- 阅读界面遵循 Apple 的清晰层级、系统交互和辅助功能惯例。木刻封面与标题标识内容，工具靠近它所操作的正文。字号菜单展示三档文字大小，用勾选标出当前字号，支持方向键切换。分享优先唤起系统面板，受限时可复制链接。书签与字号保存在当前浏览器。
- 标题使用 Newsreader（中文回退宋体），正文在 Apple 设备上优先使用系统字体，其他平台使用 Geist 与系统中文字体，标签/元信息使用 Geist Mono。
- 正文、图版切换和移动端菜单可在禁用 JavaScript 时使用。全文搜索由 Pagefind 提供，主题切换和菜单收起使用原生脚本。
- 移动端菜单使用原生 `<details>`，没有 JS 也能打开。
- 所有页面都有 `<title>`、canonical、OG/Twitter、JSON-LD；新增页面请走 `BaseLayout` + `SEO`。
- 每个页面只允许一个 `<h1>`；列表页使用 `SectionHeading as="h1"`。
- 必须尊重 `prefers-reduced-motion`；主题切换必须无 FOUC。

## 社交分享图

笔记的分享卡使用该篇封面，有笔记的主题合集使用首篇封面。Astro 在构建时按原图尺寸生成接近 40∶21 的 JPEG，并将实际宽高写入 Open Graph。其余页面使用 `public/og.png`。这张站点分享图的源文件在 `toolkit/og.html`，可用 Chrome 以 1200×630 视口重新截图。

## 与 `.com` 站点的关系

- `.com`：Next.js 16 + React 19，数字花园的 Next.js 实现，与 `.cn` 共享内容、视觉与交互契约。
- `.cn`：Astro 7，内容优先、默认零 JS，是数字花园的内容与阅读基准。
- 两个站点共享同一套个人叙事和内容字段；改内容时尽量同步两边。
- 不要把服务端能力引入这个仓库：这里只有静态输出。
