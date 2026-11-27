import { type CollectionEntry, getCollection } from "astro:content";

export type Note = CollectionEntry<"notes">;
export type Project = CollectionEntry<"projects">;

export async function getPublishedNotes(): Promise<Note[]> {
  const notes = await getCollection(
    "notes",
    ({ data }) => import.meta.env.DEV || !data.draft,
  );

  return notes.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export async function getPublishedProjects(): Promise<Project[]> {
  const projects = await getCollection(
    "projects",
    ({ data }) => import.meta.env.DEV || !data.draft,
  );

  return projects.sort((a, b) => {
    if (a.data.order !== b.data.order) {
      return a.data.order - b.data.order;
    }

    return b.data.date.getTime() - a.data.date.getTime();
  });
}

export type TagSummary = {
  name: string;
  count: number;
};

export function collectTags(notes: Note[], projects: Project[]): TagSummary[] {
  const counts = new Map<string, number>();

  for (const entry of [...notes, ...projects]) {
    for (const tag of entry.data.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }

  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => a.name.localeCompare(b.name, "zh-CN"));
}
