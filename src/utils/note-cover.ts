import mountainValley from "@/assets/covers/mountain-valley.webp";
import type { Note } from "@/utils/content";

export type NoteCover = NonNullable<Note["data"]["cover"]>;

const defaultCover: NoteCover = {
  src: mountainValley,
  alt: "落日下的群峰与松林，溪流沿着山谷蜿蜒而下",
};

export function getNoteCover(note?: Note): NoteCover {
  return note?.data.cover ?? defaultCover;
}
