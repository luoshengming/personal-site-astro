export const site = {
  name: "luoshengming",
  title: "luoshengming · 数字花园",
  description: "luoshengming 的数字花园：关于构建、阅读与长期主义的笔记。",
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
    { label: "标签", href: "/tags/" },
    { label: "关于", href: "/#about" },
  ],
  hero: {
    eyebrow: "Digital garden · 2026",
    title: ["把时间花在", "会生长的东西上。"],
    description:
      "这里是 luoshengming 的数字花园。记录正在构建的项目、正在读的书，以及那些需要时间才能想明白的事。",
    primaryCta: { label: "读最近的笔记", href: "/notes/" },
    secondaryCta: {
      label: "GitHub",
      href: "https://github.com/luoshengming",
    },
  },
  now: {
    title: "此刻",
    updated: "2026-11-27",
    items: [
      "用 Astro 7 重建个人站，研究静态站点的性能上限。",
      "在 Vibe Coding 里探索人与 AI 协作构建应用的边界。",
      "重读《纳瓦尔宝典》，练习把复杂问题写简单。",
    ],
  },
  about: {
    title: "关于",
    lead: "写代码，也写字。相信复利，喜欢把复杂的事情做简单。",
    paragraphs: [
      "我是 luoshengming，一名开发者。这个站点是我在互联网上的一块自留地，用来存放正在做的项目、正在读的东西，以及还没想清楚的念头。",
      "我关心的是：好的产品如何从一行行代码里长出来，人如何与 AI 一起把想法更快地变成现实，以及怎样在快速变化的技术里保持长期主义。",
    ],
    principles: [
      {
        title: "保持好奇",
        description: "对新技术保持敏感，对旧问题保持耐心。",
      },
      {
        title: "持续构建",
        description: "比起讨论，更相信亲手做出来的东西。",
      },
      {
        title: "长期主义",
        description: "做有时间复利的事，允许答案慢慢出现。",
      },
    ],
  },
  footer: {
    note: "用 Astro 7 与 Tailwind CSS 4 构建，托管在 GitHub Pages。",
  },
  seo: {
    image: "/og.png",
  },
} as const;
