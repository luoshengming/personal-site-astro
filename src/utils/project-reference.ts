type NoteWithProject = {
  id: string;
  data: { project?: { id: string } };
};

/** Fail the build on a typo instead of silently dropping the note's project link. */
export function assertNoteProjects(
  notes: readonly NoteWithProject[],
  projectIds: Iterable<string>,
): void {
  const known = new Set(projectIds);
  for (const note of notes) {
    const project = note.data.project?.id;
    if (project && !known.has(project))
      throw new Error(`Unknown project "${project}" in ${note.id}`);
  }
}
