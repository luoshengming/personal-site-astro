import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { expect, it } from "vitest";
import { site } from "@/data/site";
import NoteByline from "./NoteByline.astro";
import SEO from "./SEO.astro";

const date = new Date("2026-11-27");
const title = "示例笔记";
const description = "用于验证日期与署名的静态输出。";

it.each([undefined, new Date("2026-12-01")])(
  "renders the same publication record for readers and crawlers (revision %s)",
  async (updated) => {
    const container = await AstroContainer.create();
    const byline = await container.renderToString(NoteByline, {
      props: { date, updated, minutes: 3 },
    });
    const head = await container.renderToString(SEO, {
      props: {
        title,
        description,
        type: "article",
        publishedTime: date,
        modifiedTime: updated,
      },
    });
    const structured = JSON.parse(
      head.match(
        /<script type="application\/ld\+json">([^<]+)<\/script>/,
      )?.[1] ?? "null",
    );
    expect(byline).toContain(site.author.name);
    expect(byline).toContain(date.toISOString());
    expect(structured).toMatchObject({
      "@type": "BlogPosting",
      description,
      datePublished: date.toISOString(),
      author: { name: site.author.name },
    });
    if (updated) {
      expect(byline).toContain("修订于");
      expect(byline).toContain(updated.toISOString());
      expect(structured.dateModified).toBe(updated.toISOString());
      expect(head).toContain(
        `property="article:modified_time" content="${updated.toISOString()}"`,
      );
    } else {
      expect(byline).not.toContain("修订于");
      expect(structured).not.toHaveProperty("dateModified");
      expect(head).not.toContain("article:modified_time");
    }
  },
);
