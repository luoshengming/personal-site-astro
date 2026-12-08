import rss from "@astrojs/rss";
import { site } from "@/data/site";
import type { Note } from "@/utils/content";
import { absoluteUrl } from "@/utils/url";

export function noteFeed(
  notes: Note[],
  title: string,
  description: string,
  path: string,
  origin: URL,
) {
  return rss({
    title,
    description,
    site: absoluteUrl(path, origin),
    items: notes.map((note) => ({
      title: note.data.title,
      pubDate: note.data.date,
      description: note.data.description,
      link: absoluteUrl(`/notes/${note.id}/`, origin),
      categories: note.data.tags,
    })),
    customData: `<language>${site.locale}</language>`,
  });
}
