/**
 * Search indexing helpers for the static docs export.
 *
 * Pagefind indexes a temporary copy of the built HTML so the deployed DOM stays
 * untouched (generated ids and injected metadata must never change hydration).
 * The copy adds:
 *   - `category` / `kind` metadata for grouping and browse counts
 *   - weights for the H1, the page lead and H2 headings
 *   - no generated Base UI ids (they are not stable anchors)
 *
 * Noisy UI chrome is excluded with Pagefind's `--exclude-selectors` instead of
 * rewriting the source components; see SEARCH_EXCLUDE_SELECTORS.
 */
import * as parse5 from "parse5";
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";

export const SEARCH_EXCLUDE_SELECTORS = [
  "[hidden]",
  '[data-install-panel="manual"]',
  '[role="tablist"]',
  '[role="tab"]',
  "[data-demo-preview]",
  "[data-demo]",
  "[data-registry-list]",
  "[data-registry-detail]",
  "button",
  "select",
  "svg",
].join(", ");

export const SEARCH_PAGES_FILES = {
  en: "search-pages-en.json",
  zh: "search-pages-zh.json",
};

const GENERATED_ID = /^(?:base-ui-|radix-|headlessui-|_R_|_r_)|[-_:]_[Rr]_/;

/** URL of a built HTML file, e.g. `docs/components/button/index.html` -> `/docs/components/button/`. */
export function urlForHtml(relativePath) {
  const posix = relativePath.split(sep).join("/");
  const withoutIndex = posix.endsWith("index.html") ? posix.slice(0, -"index.html".length) : posix;
  return `/${withoutIndex}`;
}

/**
 * Category and kind for a page URL. `/zh` is stripped first so both locales use
 * the same classification.
 * @param {string} url
 */
export function classifySearchPath(url) {
  const logical = url.replace(/^\/zh(?=\/)/, "");
  if (logical.startsWith("/docs/components/")) {
    return {
      category: "Components",
      kind: logical === "/docs/components/" ? "index" : "component",
    };
  }
  if (logical.startsWith("/docs/foundations/")) {
    return {
      category: "Foundations",
      kind: logical === "/docs/foundations/" ? "index" : "foundation",
    };
  }
  if (logical.startsWith("/docs/patterns/")) {
    if (logical === "/docs/patterns/" || logical === "/docs/patterns/ai/") {
      return { category: "Patterns", kind: "index" };
    }
    return {
      category: "Patterns",
      kind: logical.startsWith("/docs/patterns/ai/") ? "ai-pattern" : "pattern",
    };
  }
  if (logical.startsWith("/docs/resources/")) {
    return { category: "Resources", kind: "resource" };
  }
  if (logical === "/docs/getting-started/") {
    return { category: "Guides", kind: "guide" };
  }
  return { category: "Guides", kind: "index" };
}

function textContent(node) {
  if (!node) return "";
  if (node.nodeName === "#text") return node.value ?? "";
  let text = "";
  for (const child of node.childNodes ?? []) text += textContent(child);
  return text;
}

const attr = (node, name) => node.attrs?.find((entry) => entry.name === name)?.value;
const setAttr = (node, name, value) => {
  const existing = node.attrs?.find((entry) => entry.name === name);
  if (existing) existing.value = value;
  else node.attrs?.push({ name, value });
};
const removeAttr = (node, name) => {
  if (node.attrs) node.attrs = node.attrs.filter((entry) => entry.name !== name);
};

function visit(node, callback) {
  if (!node) return;
  callback(node);
  for (const child of node.childNodes ?? []) visit(child, callback);
}

/**
 * Parse one built HTML document and return its Pagefind copy plus the page
 * record used by the client (typo correction, browse pages, recents).
 *
 * Documents without `data-pagefind-body` (home, 404) are returned unchanged and
 * produce no page record.
 * @param {string} html
 * @param {string} url
 */
export function transformSearchHtml(html, url) {
  const document = parse5.parse(html);
  let bodyRoot = null;
  visit(document, (node) => {
    if (!bodyRoot && attr(node, "data-pagefind-body") !== undefined) bodyRoot = node;
  });
  if (!bodyRoot) return { html, page: null };

  const titleNode = (() => {
    let found = null;
    visit(bodyRoot, (node) => {
      if (!found && node.tagName === "h1") found = node;
    });
    return found;
  })();
  const title = textContent(titleNode).replace(/\s+/g, " ").trim();
  const description = (() => {
    let value = "";
    visit(document, (node) => {
      if (!value && node.tagName === "meta" && attr(node, "name") === "description") {
        value = attr(node, "content") ?? "";
      }
    });
    return value.replace(/\s+/g, " ").trim();
  })();

  let weightDone = { h1: false, h2: 0, lead: false };
  const removeIds = [];
  visit(bodyRoot, (node) => {
    if (node.tagName === "h1" && !weightDone.h1) {
      setAttr(node, "data-pagefind-weight", "10");
      weightDone.h1 = true;
    } else if (node.tagName === "h2") {
      setAttr(node, "data-pagefind-weight", "7");
      weightDone.h2 += 1;
    } else if (node.tagName === "p" && !weightDone.lead) {
      // The first paragraph inside the page header is the lead shown under the H1.
      const inHeader = (function hasHeaderAncestor(current) {
        let parent = current.parentNode;
        while (parent) {
          if (parent.tagName === "header") return true;
          parent = parent.parentNode;
        }
        return false;
      })(node);
      if (inHeader) {
        setAttr(node, "data-pagefind-weight", "3");
        weightDone.lead = true;
      }
    }
    const id = attr(node, "id");
    if (id && GENERATED_ID.test(id)) {
      removeIds.push(node);
    }
  });
  for (const node of removeIds) removeAttr(node, "id");

  const { category, kind } = classifySearchPath(url);
  for (const [key, value] of [
    ["category", category],
    ["kind", kind],
  ]) {
    bodyRoot.childNodes.push({
      nodeName: "span",
      tagName: "span",
      attrs: [
        { name: "data-pagefind-meta", value: `${key}:${value}` },
        { name: "data-pagefind-ignore", value: "true" },
      ],
      namespaceURI: "http://www.w3.org/1999/xhtml",
      childNodes: [],
      parentNode: bodyRoot,
    });
  }

  const slug = url.replace(/\/$/, "").split("/").filter(Boolean).pop() ?? "home";
  return {
    html: parse5.serialize(document),
    page: { url, title, category, kind, slug, description },
  };
}

function htmlFiles(dir, out = []) {
  for (const name of readdirSync(dir).sort()) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) htmlFiles(path, out);
    else if (path.endsWith(".html")) out.push(path);
  }
  return out;
}

/**
 * Write transformed HTML into `siteDir` (a temp directory) and return the
 * per-locale page records for `search-pages-{en,zh}.json`.
 * @param {{ outDir: string, siteDir: string }} options
 */
export function buildSearchSite({ outDir, siteDir }) {
  const pages = { en: [], zh: [] };
  for (const file of htmlFiles(outDir)) {
    const rel = relative(outDir, file);
    const url = urlForHtml(rel);
    const dest = join(siteDir, rel);
    mkdirSync(dirname(dest), { recursive: true });
    const source = readFileSync(file, "utf8");
    const { html, page } = transformSearchHtml(source, url);
    writeFileSync(dest, html);
    if (page) {
      const locale = url.startsWith("/zh/") ? "zh" : "en";
      pages[locale].push(page);
    }
  }
  const byUrl = (a, b) => (a.url < b.url ? -1 : a.url > b.url ? 1 : 0);
  pages.en.sort(byUrl);
  pages.zh.sort(byUrl);
  return pages;
}

/** Expected page count per locale (matches Pagefind's 87 + 87). */
export const SEARCH_PAGE_COUNT_PER_LOCALE = 87;
