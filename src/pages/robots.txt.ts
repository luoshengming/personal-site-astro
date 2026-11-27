import type { APIContext } from "astro";
import { site } from "@/data/site";
import { absoluteUrl } from "@/utils/url";

export function GET(context: APIContext) {
  const origin = context.site ?? new URL(site.url);
  const sitemap = absoluteUrl("/sitemap-index.xml", origin);

  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${sitemap}\n`, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}
