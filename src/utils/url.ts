import { site } from "@/data/site";

const base = import.meta.env.BASE_URL;

export function withBase(path: string): string {
  if (/^(?:[a-z]+:)?\/\//.test(path) || path.startsWith("#")) {
    return path;
  }

  const normalized = path.replace(/^\/+/, "");

  if (!normalized) {
    return base;
  }

  return `${base}${normalized}`;
}

export function absoluteUrl(
  path: string,
  origin: URL | string | undefined = site.url,
): string {
  return new URL(withBase(path), origin).toString();
}

export const topicDirectory = "/search/#topics";

export function topicUrl(tag: string): string {
  return withBase(`/tags/${encodeURIComponent(tag)}/`);
}
