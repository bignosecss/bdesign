import { parse } from "parse5";

const SKIP_TEXT_TAGS = new Set(["script", "style", "noscript", "template", "svg", "head"]);
const BLOCK_TAGS = new Set([
  "address",
  "article",
  "aside",
  "blockquote",
  "br",
  "button",
  "dd",
  "details",
  "dialog",
  "div",
  "dl",
  "dt",
  "fieldset",
  "figcaption",
  "figure",
  "footer",
  "form",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "header",
  "hr",
  "li",
  "main",
  "nav",
  "ol",
  "p",
  "pre",
  "section",
  "summary",
  "table",
  "tbody",
  "td",
  "tfoot",
  "th",
  "thead",
  "tr",
  "ul",
]);
const NOT_FOUND_PATTERN =
  /页面不存在|页面未找到|找不到请求的页面|not found|page not found|\b404\b/i;

function getAttr(node, name) {
  const attrs = node.attrs ?? [];
  const found = attrs.find((attr) => attr.name.toLowerCase() === name);
  return found ? found.value : undefined;
}

function hasAttr(node, name) {
  return (node.attrs ?? []).some((attr) => attr.name.toLowerCase() === name);
}

function relTokens(node) {
  return (getAttr(node, "rel") ?? "").toLowerCase().split(/\s+/).filter(Boolean);
}

function normalizedText(value) {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .trim();
}

function collectText(node, parts, inBody) {
  if (!node) return;
  const name = node.nodeName;
  if (name === "#text") {
    parts.push(node.value ?? "");
    return;
  }
  if (name === "#comment" || name === "#documentType" || name === "#document") {
    for (const child of node.childNodes ?? []) collectText(child, parts, inBody);
    return;
  }
  if (SKIP_TEXT_TAGS.has(name)) return;
  if (!inBody && name === "body") {
    for (const child of node.childNodes ?? []) collectText(child, parts, true);
    return;
  }
  if (hasAttr(node, "hidden")) return;
  if ((getAttr(node, "aria-hidden") ?? "").toLowerCase() === "true") return;
  if (BLOCK_TAGS.has(name)) parts.push(" ");
  for (const child of node.childNodes ?? []) collectText(child, parts, inBody);
  if (BLOCK_TAGS.has(name)) parts.push(" ");
}

/** True when a robots meta/X-Robots-Tag directive string carries noindex. */
export function hasNoindexDirective(value) {
  if (!value) return false;
  const tokens = String(value)
    .toLowerCase()
    .split(/[\s,]+/)
    .filter(Boolean);
  return tokens.includes("noindex") || tokens.includes("none");
}

/** Heuristic for a 200 response that renders not-found copy (soft 404). */
export function looksLikeNotFoundPage({ title, rawText }) {
  return (
    NOT_FOUND_PATTERN.test(String(title ?? "")) ||
    NOT_FOUND_PATTERN.test(String(rawText ?? "").slice(0, 600))
  );
}

/**
 * Extract crawler-visible signals from raw HTML without executing JavaScript.
 * Missing values are null; JSON-LD blocks are returned raw for schema parsing.
 */
export function extractPageSignals(html) {
  const empty = {
    title: null,
    description: null,
    canonicalHrefs: [],
    og: { title: null, description: null, image: null },
    metaRobots: null,
    noindex: false,
    htmlLang: null,
    hreflangs: [],
    markdownAlternates: [],
    jsonLdBlocks: [],
    rawText: "",
    rawTextLength: 0,
    looksNotFound: false,
  };
  if (typeof html !== "string" || html.length === 0) return empty;

  const document = parse(html);
  const result = { ...empty, og: { ...empty.og } };
  let titleText = null;
  let sawBody = false;

  const visit = (node) => {
    if (!node) return;
    const name = node.nodeName;
    if (name === "body") sawBody = true;

    if (name === "html") {
      const lang = normalizedText(getAttr(node, "lang"));
      if (lang) result.htmlLang = lang;
    } else if (name === "title" && titleText === null) {
      const text = normalizedText(
        (node.childNodes ?? []).map((child) => child.value ?? "").join(""),
      );
      if (text) titleText = text;
    } else if (name === "meta") {
      const metaName = (getAttr(node, "name") ?? "").toLowerCase();
      const property = (getAttr(node, "property") ?? "").toLowerCase();
      const content = normalizedText(getAttr(node, "content"));
      if (metaName === "description" && result.description === null && content) {
        result.description = content;
      } else if (metaName === "robots" && content) {
        result.metaRobots = result.metaRobots ? `${result.metaRobots}, ${content}` : content;
      }
      if (property === "og:title" && result.og.title === null && content) result.og.title = content;
      if (property === "og:description" && result.og.description === null && content) {
        result.og.description = content;
      }
      if (property === "og:image" && result.og.image === null && content) result.og.image = content;
    } else if (name === "link") {
      const rels = relTokens(node);
      const href = getAttr(node, "href");
      if (rels.includes("canonical")) {
        result.canonicalHrefs.push(href ?? "");
      }
      if (rels.includes("alternate")) {
        const hreflang = getAttr(node, "hreflang");
        if (hreflang !== undefined) {
          result.hreflangs.push({ hreflang: hreflang, href: href ?? null });
        }
        const type = (getAttr(node, "type") ?? "").toLowerCase();
        if (type === "text/markdown") {
          result.markdownAlternates.push(href ?? "");
        }
      }
    } else if (name === "script") {
      const type = (getAttr(node, "type") ?? "").toLowerCase().trim();
      if (type === "application/ld+json") {
        const raw = (node.childNodes ?? []).map((child) => child.value ?? "").join("");
        result.jsonLdBlocks.push(raw);
      }
    }

    for (const child of node.childNodes ?? []) visit(child);
  };
  visit(document);

  const parts = [];
  if (sawBody) {
    collectText(document, parts, false);
  } else {
    const collectWithoutBody = (node) => {
      if (!node) return;
      if (node.nodeName === "#text") {
        parts.push(node.value ?? "");
        return;
      }
      if (node.nodeName === "#document" || node.nodeName === "#documentType") {
        for (const child of node.childNodes ?? []) collectWithoutBody(child);
        return;
      }
      if (SKIP_TEXT_TAGS.has(node.nodeName)) return;
      if (hasAttr(node, "hidden")) return;
      if ((getAttr(node, "aria-hidden") ?? "").toLowerCase() === "true") return;
      if (BLOCK_TAGS.has(node.nodeName)) parts.push(" ");
      for (const child of node.childNodes ?? []) collectWithoutBody(child);
      if (BLOCK_TAGS.has(node.nodeName)) parts.push(" ");
    };
    collectWithoutBody(document);
  }
  const rawText = normalizedText(parts.join(""));
  result.title = titleText;
  result.rawText = rawText;
  result.rawTextLength = rawText.length;
  result.noindex = hasNoindexDirective(result.metaRobots) || false;
  result.looksNotFound = looksLikeNotFoundPage({ title: result.title, rawText });
  return result;
}

/** Resolve a page-relative or absolute href against a logical page URL. */
export function resolveHref(href, baseUrl) {
  if (typeof href !== "string" || href.trim() === "") return null;
  try {
    return new URL(href.trim(), baseUrl).href;
  } catch {
    return null;
  }
}
