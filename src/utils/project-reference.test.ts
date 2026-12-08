import { describe, expect, it } from "vitest";
import { assertNoteProjects } from "./project-reference";

function note(id: string, project?: string) {
  return { id, data: project ? { project: { id: project } } : {} };
}

describe("assertNoteProjects", () => {
  it("accepts known and absent references", () => {
    expect(() =>
      assertNoteProjects(
        [note("with-project", "astro-garden"), note("without-project")],
        ["astro-garden"],
      ),
    ).not.toThrow();
  });

  it("fails the build with the note id on an unknown reference", () => {
    expect(() =>
      assertNoteProjects([note("broken-note", "typo")], ["astro-garden"]),
    ).toThrow('Unknown project "typo" in broken-note');
  });
});
