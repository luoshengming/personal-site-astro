export const site = {
  name: "luoshengming",
  title: "luoshengming 的数字花园 · 构建与阅读手记",
  description: "luoshengming 的个人博客。建站笔记、读书摘记和正在做的项目。",
  url: "https://luoshengming.cn",
  locale: "zh-CN",
  author: {
    name: "luoshengming",
    github: "https://github.com/luoshengming",
    site: "https://luoshengming.com",
  },
  nav: [
    { label: "笔记", href: "/notes/" },
    { label: "项目", href: "/projects/" },
    { label: "关于", href: "/#about" },
  ],
  about: {
    title: "关于我",
    description:
      "我是 luoshengming。这个博客用 Astro 写，我还维护着一个 Next.js 版本。两个站的代码都是公开的。",
  },
  seo: {
    image: "/og.png",
    themeColor: { light: "#fcfbf9", dark: "#0a0d09" },
  },
} as const;
