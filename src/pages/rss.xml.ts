import type { APIContext } from 'astro';
import { site } from '@/data/site';
import { getPublishedNotes } from '@/utils/content';
import { noteFeed } from '@/utils/feed';

export async function GET(context: APIContext) {
  return noteFeed(
    await getPublishedNotes(),
    site.title,
    site.description,
    '/',
    context.site ?? new URL(site.url),
  );
}
