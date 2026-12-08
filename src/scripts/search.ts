import { element } from "@/utils/dom";
import { withBase } from "@/utils/url";

type ResultData = {
  url: string;
  excerpt: string;
  meta: Record<string, string | undefined>;
  sub_results: { title: string; url: string }[];
};
type Hit = { score: number; data(): Promise<ResultData> };
type SearchIndex = {
  options(options: {
    baseUrl: string;
    excerptLength: number;
    ranking: { metaWeights: Record<string, number> };
  }): Promise<void>;
  search(
    query: string,
    options: { filters?: { kind: string } },
  ): Promise<{ results: Hit[] }>;
};
const form = element<HTMLFormElement>(document, "#garden-search-form");
const input = element<HTMLInputElement>(form, "#garden-query");
const clear = element<HTMLButtonElement>(form, "#clear-query");
const panel = element(document, "#search-matches");
const browse = element(document, "#search-browse");
const scopes = Array.from(
  panel.querySelectorAll<HTMLInputElement>("input[name=kind]"),
);
const status = element(panel, "#search-status");
const list = element(panel, "#search-results");
const more = element<HTMLButtonElement>(panel, "#search-more");
const retry = element<HTMLButtonElement>(panel, "#search-retry");
const template = element<HTMLTemplateElement>(document, "#search-hit");
const recent = element(document, "#recent-searches");
const terms = element(document, "#recent-terms");
const historyKey = `garden:${import.meta.env.BASE_URL}:search-history`;
let recentTerms: string[] = [];
try {
  const stored: unknown = JSON.parse(
    sessionStorage.getItem(historyKey) ?? "[]",
  );
  if (Array.isArray(stored))
    recentTerms = stored
      .filter(
        (term): term is string =>
          typeof term === "string" &&
          term.length > 0 &&
          term.length <= input.maxLength,
      )
      .slice(0, 5);
} catch {
  /* Search also works when tab storage is unavailable. */
}

let index: Promise<SearchIndex> | undefined;
let generation = 0;
let debounce: number | undefined;
let hits: Hit[] = [];
let displayed = 0;
const batchSize = 8;

function renderHistory() {
  terms.replaceChildren();
  for (const term of recentTerms) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = term;
    button.className = "recent-term";
    button.addEventListener("click", () => {
      input.value = term;
      input.focus();
      schedule();
    });
    terms.append(button);
  }
  recent.hidden = !recentTerms.length || Boolean(input.value.trim());
}
function saveHistory(entries: string[]) {
  recentTerms = entries;
  try {
    sessionStorage.setItem(historyKey, JSON.stringify(entries));
  } catch {
    /* Keep history on this page. */
  }
  renderHistory();
}
function rememberQuery() {
  const term = input.value.trim();
  if (term)
    saveHistory(
      [term, ...recentTerms.filter((entry) => entry !== term)].slice(0, 5),
    );
}

function loadIndex(): Promise<SearchIndex> {
  if (!index) {
    const path = withBase("/pagefind/pagefind.js");
    index = import(/* @vite-ignore */ path).then(async (api: SearchIndex) => {
      await api.options({
        baseUrl: withBase("/"),
        excerptLength: 28,
        ranking: {
          metaWeights: {
            title: 5,
            description: 1,
            image: 0,
            image_alt: 0,
            kind: 0,
            date: 0,
          },
        },
      });
      return api;
    });
  }
  return index;
}

function markedText(excerpt: string): DocumentFragment {
  // Pagefind escapes the text and only emits <mark> for highlights. Parse it inertly,
  // keep text and marks, and never copy other elements or attributes into the page.
  const template = document.createElement("template");
  template.innerHTML = excerpt;
  const fragment = document.createDocumentFragment();
  const copy = (source: Node, target: Node) => {
    for (const child of source.childNodes) {
      if (child.nodeType === Node.TEXT_NODE) {
        target.appendChild(document.createTextNode(child.textContent ?? ""));
      } else if (child instanceof HTMLElement && child.tagName === "MARK") {
        const mark = document.createElement("mark");
        copy(child, mark);
        target.appendChild(mark);
      } else {
        copy(child, target);
      }
    }
  };
  copy(template.content, fragment);
  return fragment;
}

function resultItem(data: ResultData): DocumentFragment {
  const fragment = template.content.cloneNode(true) as DocumentFragment;
  const title = element<HTMLAnchorElement>(fragment, ".hit-title");
  title.href = data.url;
  title.textContent = data.meta.title ?? data.url;
  const kind = scopes.find((radio) => radio.value === data.meta.kind);
  const label = kind?.labels?.[0]?.textContent?.trim();
  element(fragment, ".hit-meta").textContent = [label, data.meta.date]
    .filter(Boolean)
    .join(" · ");
  element(fragment, ".hit-excerpt").append(
    markedText(data.excerpt || data.meta.description || ""),
  );
  if (data.meta.image) {
    const image = element<HTMLImageElement>(fragment, ".hit-image");
    image.addEventListener(
      "error",
      () => {
        image.hidden = true;
      },
      { once: true },
    );
    image.src = data.meta.image;
    image.hidden = false;
  }
  const section = data.sub_results.find(
    (result) => result.url.includes("#") && result.title !== data.meta.title,
  );
  if (section) {
    const link = element<HTMLAnchorElement>(fragment, ".hit-section");
    link.href = section.url;
    element(link, "span").textContent = `跳到「${section.title}」`;
    link.hidden = false;
  }
  return fragment;
}

async function showBatch(id: number) {
  const next = await Promise.all(
    hits.slice(displayed, displayed + batchSize).map((hit) => hit.data()),
  );
  if (generation !== id) return;
  const previous = displayed;
  for (const data of next) list.append(resultItem(data));
  displayed += next.length;
  more.hidden = displayed >= hits.length;
  more.disabled = false;
  if (previous) list.children[previous]?.querySelector("a")?.focus();
}

function showError(id: number) {
  if (id !== generation) return;
  index = undefined;
  status.textContent = "搜索索引暂时无法读取。可以重试，或从下方目录继续浏览。";
  retry.hidden = false;
  more.hidden = true;
  browse.hidden = false;
}

function selectedScope(): string {
  return scopes.find((radio) => radio.checked)?.value ?? "all";
}

function schedule(delay = 0) {
  const id = ++generation;
  window.clearTimeout(debounce);
  const term = input.value.trim();
  const scope = selectedScope();
  const url = new URL(location.href);
  if (term) url.searchParams.set("q", term);
  else url.searchParams.delete("q");
  if (term && scope !== "all") url.searchParams.set("scope", scope);
  else url.searchParams.delete("scope");
  if (url.href !== location.href) history.replaceState(history.state, "", url);
  clear.hidden = !input.value;
  recent.hidden = Boolean(term) || !recentTerms.length;
  panel.hidden = !term;
  browse.hidden = Boolean(term);
  more.hidden = true;
  retry.hidden = true;
  list.replaceChildren();
  hits = [];
  displayed = 0;
  if (!term) {
    scopes[0].checked = true;
    status.textContent = "";
    return;
  }
  status.textContent = "正在查找…";
  debounce = window.setTimeout(async () => {
    try {
      const api = await loadIndex();
      if (id !== generation) return;
      const result = await api.search(
        term,
        scope === "all" ? {} : { filters: { kind: scope } },
      );
      if (id !== generation) return;
      // Pagefind includes zero-score metadata-only matches, e.g. “Astro” in a generated cover URL.
      hits = result.results.filter((hit) => hit.score > 0);
      await showBatch(id);
      if (id !== generation) return;
      status.textContent = hits.length
        ? `找到 ${hits.length} 条结果`
        : "没有找到匹配内容。试试更短的关键词，或换一个搜索范围。";
      browse.hidden = hits.length > 0;
    } catch {
      showError(id);
    }
  }, delay);
}

function restoreQuery() {
  const params = new URLSearchParams(location.search);
  input.value = (params.get("q") ?? "").slice(0, input.maxLength);
  const scope =
    scopes.find((radio) => radio.value === params.get("scope")) ?? scopes[0];
  scope.checked = true;
  schedule();
}

form.hidden = false;
renderHistory();
restoreQuery();
if (location.hash === "#garden-query") input.focus();
window.addEventListener("popstate", restoreQuery);
input.addEventListener("input", (event) => {
  if (!(event instanceof InputEvent && event.isComposing)) schedule(140);
});
input.addEventListener("compositionstart", () => {
  generation++;
  window.clearTimeout(debounce);
});
input.addEventListener("compositionend", () => schedule(140));
form.addEventListener("submit", (event) => {
  event.preventDefault();
  rememberQuery();
  schedule();
});
list.addEventListener("click", (event) => {
  if (event.target instanceof Element && event.target.closest("a"))
    rememberQuery();
});
element(recent, "#forget-searches").addEventListener("click", () => {
  saveHistory([]);
  input.focus();
});
clear.addEventListener("click", () => {
  input.value = "";
  input.focus();
  schedule();
});
input.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !event.isComposing && input.value) {
    event.preventDefault();
    clear.click();
  }
});
for (const radio of scopes) radio.addEventListener("change", () => schedule());
more.addEventListener("click", () => {
  const id = generation;
  more.disabled = true;
  showBatch(id).catch(() => showError(id));
});
retry.addEventListener("click", () => location.reload());
