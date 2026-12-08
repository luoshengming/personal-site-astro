import type { InferGetStaticPropsType } from "astro";
import { site } from "@/data/site";
import { getNoteSeries, getPublishedNotes } from "@/utils/content";
import { noteFeed } from "@/utils/feed";

export async function getStaticPaths() {
  const series = await getNoteSeries(await getPublishedNotes());
  return series.map((group) => ({
    params: { series: group.id },
    props: { group },
  }));
}

export function GET({
  props: { group },
  site: origin,
}: {
  props: InferGetStaticPropsType<typeof getStaticPaths>;
  site?: URL;
}) {
  return noteFeed(
    group.notes.toReversed(),
    group.data.title,
    group.data.description,
    `/notes/series/${group.id}/`,
    origin ?? new URL(site.url),
  );
}
