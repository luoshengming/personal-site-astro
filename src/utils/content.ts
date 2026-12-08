import { type CollectionEntry, getCollection } from "astro:content";

export type Note = CollectionEntry<"notes">;
export type Project = CollectionEntry<"projects">;
export type NoteSeries = CollectionEntry<"series"> & { notes: Note[] };

export async function getNoteSeries(notes: Note[]): Promise<NoteSeries[]> {
  const entries = await getCollection("series");
  const groups = new Map(
    entries.map((entry) => [entry.id, { ...entry, notes: [] as Note[] }]),
  );
  // The archive is newest first. A series reads from its first installment.
  for (const note of notes.toReversed()) {
    if (!note.data.series) continue;
    const group = groups.get(note.data.series.id);
    if (!group)
      throw new Error(`Unknown series "${note.data.series.id}" in ${note.id}`);
    group.notes.push(note);
  }
  return [...groups.values()].filter((group) => group.notes.length > 0);
}

export async function getPublishedNotes(): Promise<Note[]> {
  const notes = await getCollection(
    "notes",
    ({ data }) => import.meta.env.DEV || !data.draft,
  );

  return notes.sort(
    (a, b) =>
      b.data.date.getTime() - a.data.date.getTime() ||
      b.id.localeCompare(a.id, "en"),
  );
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

export async function getAllProjectIds(): Promise<Set<string>> {
  return new Set(
    (await getCollection("projects")).map((project) => project.id),
  );
}

export type TagSummary = {
  name: string;
  count: number;
};

export function collectTags(notes: Note[], projects: Project[]): TagSummary[] {
  const counts = new Map<string, number>();

  for (const entry of [...notes, ...projects]) {
    for (const tag of new Set(entry.data.tags)) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }

  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => a.name.localeCompare(b.name, "zh-CN"));
}
