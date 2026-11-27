import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { site } from "@/data/site";
import { getPublishedNotes } from "@/utils/content";
import { absoluteUrl } from "@/utils/url";

export async function GET(context: APIContext) {
  const notes = await getPublishedNotes();
  const origin = context.site ?? new URL(site.url);

  return rss({
    title: site.title,
    description: site.description,
    site: new URL(absoluteUrl("/", origin)),
    items: notes.map((note) => ({
      title: note.data.title,
      pubDate: note.data.date,
      description: note.data.description,
      link: absoluteUrl(`/notes/${note.id}/`, origin),
      categories: note.data.tags,
    })),
    customData: "<language>zh-CN</language>",
  });
}
