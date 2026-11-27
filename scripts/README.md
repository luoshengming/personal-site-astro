# scripts

## og.html

`og.png` 的源文件。修改后重新生成 1200×630 的分享图：

1. 用 Chrome 打开 `scripts/og.html`
2. 把视口设为 1200×630
3. 截图并覆盖 `public/og.png`

如果使用 Playwright/Puppeteer，等价于：

```js
await page.setViewport({ width: 1200, height: 630 });
await page.goto("file:///path/to/scripts/og.html");
await page.screenshot({ path: "public/og.png" });
```

生成图已经提交，构建流程不需要 Chrome 或截图依赖。

## 字体

`src/assets/fonts/` 里的 woff2 来自 Fontsource：

- `@fontsource-variable/geist`
- `@fontsource-variable/geist-mono`
- `@fontsource-variable/newsreader`

字体许可证见同目录的 `LICENSE-*.txt`。Astro 通过 `fontProviders.local()` 在构建时复制并生成 `@font-face`。
