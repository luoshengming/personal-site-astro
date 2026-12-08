import { defineCollection, reference } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { publicationDates } from "./utils/publication-dates";

const notes = defineCollection({
  loader: glob({ base: "./src/content/notes", pattern: "**/*.{md,mdx}" }),
  schema: ({ image }) =>
    publicationDates.safeExtend({
      title: z.string(),
      description: z.string(),
      cover: z
        .object({ src: image(), alt: z.string().trim().min(1) })
        .optional(),
      series: reference("series").optional(),
      project: reference("projects").optional(),
      tags: z.array(z.string()).default([]),
      draft: z.boolean().default(false),
      featured: z.boolean().default(false),
    }),
});

const projects = defineCollection({
  loader: glob({
    base: "./src/content/projects",
    pattern: "**/*.{md,mdx}",
  }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    status: z.enum(["持续迭代", "维护中", "构建中"]).default("持续迭代"),
    href: z.union([z.url(), z.string().regex(/^\/(?!\/)/)]).optional(),
    repo: z.url().optional(),
    order: z.number().default(0),
    draft: z.boolean().default(false),
  }),
});

const series = defineCollection({
  loader: glob({ base: "./src/content/series", pattern: "*.json" }),
  schema: z.object({
    title: z.string().trim().min(1),
    description: z.string().trim().min(1),
  }),
});

export const collections = { notes, projects, series };
