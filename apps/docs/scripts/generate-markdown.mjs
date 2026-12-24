#!/usr/bin/env node
/**
 * Build-time Markdown endpoints for the docs site.
 *
 * Reads the exported HTML under out/, extracts every `[data-reading-column]`
 * page and converts its HTML to Markdown with front matter (title, description,
 * url). Writes `<pathname>.md` beside the page tree (`/docs/` becomes
 * `out/docs.md`, `/docs/components/button/` becomes
 * `out/docs/components/button.md`) and `out/llms.txt` listing every docs page
 * with an absolute .md URL plus the /r registry catalog.
 *
 * Fails when out/docs is missing, no docs routes are found, a reading column
 * converts to empty Markdown, or the canonical site origin cannot be read from
 * lib/site.ts.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { parse } from "parse5";

function canonicalOrigin() {
  const source = readFileSync(new URL("../lib/site.ts", import.meta.url), "utf8");
  const match = source.match(/siteUrl\s*=\s*"([^"]+)"/);
  if (!match) throw new Error("generate-markdown: lib/site.ts has no siteUrl string");
  return match[1].replace(/\/+$/, "");
}

const SKIP_TAGS = new Set([
  "script",
  "style",
  "svg",
  "noscript",
  "template",
  "button",
  "input",
  "textarea",
  "select",
  "option",
  "nav",
]);

const BLOCK_TAGS = new Set([
  "address",
  "article",
  "aside",
  "blockquote",
  "details",
  "dialog",
  "div",
  "dl",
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

const NO_SPACE_BEFORE = /^[，。、；：！？）】」』”’.,;:!?)]/;
const NO_SPACE_AFTER = /(?:[（【「『“‘(]|\[)$/;

function attr(node, name) {
  return (node.attrs ?? []).find((item) => item.name === name)?.value;
}

function hasAttr(node, name) {
  return (node.attrs ?? []).some((item) => item.name === name);
}

function classList(node) {
  return (attr(node, "class") ?? "").split(/\s+/).filter(Boolean);
}

function rawText(node) {
  if (node.nodeName === "#text") return node.value ?? "";
  return (node.childNodes ?? []).map(rawText).join("");
}

function shouldSkip(node) {
  if (node.nodeName === "#text") return false;
  if (SKIP_TAGS.has(node.nodeName)) return true;
  if (hasAttr(node, "data-md-ignore") || hasAttr(node, "data-pagefind-ignore")) return true;
  if (attr(node, "aria-hidden") === "true") return true;
  if (classList(node).includes("sr-only")) return true;
  // Vocabulary demo stages render runtime DOM, not documentation prose.
  if (hasAttr(node, "data-demo")) return true;
  return false;
}

function isBlock(node) {
  if (node.nodeName === "#text") return false;
  if (BLOCK_TAGS.has(node.nodeName)) return true;
  if (node.nodeName === "code" && hasAttr(node, "data-md-lang")) return true;
  return classList(node).some((name) => name === "block" || name === "flex" || name === "grid");
}

function findFirst(node, predicate) {
  if (predicate(node)) return node;
  for (const child of node.childNodes ?? []) {
    const found = findFirst(child, predicate);
    if (found) return found;
  }
  return null;
}

function normalizeLang(value) {
  const lang = (value ?? "").toLowerCase();
  const map = {
    tsx: "tsx",
    typescript: "tsx",
    ts: "tsx",
    jsx: "tsx",
    bash: "bash",
    sh: "bash",
    shell: "bash",
    css: "css",
    json: "json",
    markdown: "markdown",
    md: "markdown",
  };
  return map[lang] ?? (lang || "text");
}

function fence(code, lang) {
  const runs = [...code.matchAll(/`{3,}/g)].map((match) => match[0].length);
  const length = Math.max(3, ...runs.map((value) => value + 1));
  const ticks = "`".repeat(length);
  return `${ticks}${lang}\n${code}\n${ticks}`;
}

function resolveUrl(href) {
  if (href.startsWith("/")) return `${canonicalOrigin()}${href}`;
  return href;
}

function inlineCode(text) {
  if (!text) return "";
  if (text.includes("`")) return `\`\` ${text} \`\``;
  return `\`${text}\``;
}

function escapeText(value) {
  // Raw "<" starts an HTML tag in Markdown renderers; escape it in prose while
  // leaving fenced and inline code untouched.
  return value.replace(/</g, "\\<");
}

function needsSeparator(out, piece) {
  if (!out || !piece) return false;
  if (/\s$/.test(out) || /^\s/.test(piece)) return false;
  if (NO_SPACE_BEFORE.test(piece)) return false;
  if (NO_SPACE_AFTER.test(out)) return false;
  return true;
}

function renderInlineNodes(nodes) {
  let out = "";
  for (const node of nodes ?? []) {
    if (node.nodeName === "#text") {
      const value = escapeText((node.value ?? "").replace(/\s+/g, " "));
      if (value.trim() === "") {
        if (out && !/\s$/.test(out)) out += " ";
        continue;
      }
      out += value;
      continue;
    }
    if (shouldSkip(node)) continue;
    if (node.nodeName === "br") {
      if (out && !/\s$/.test(out)) out += " ";
      continue;
    }
    if (hasAttr(node, "data-demo-preview")) continue;
    const piece = renderInline(node);
    if (!piece) continue;
    if (needsSeparator(out, piece)) out += " ";
    out += piece;
  }
  return out;
}

function renderInline(node) {
  if (node.nodeName === "#text") return escapeText((node.value ?? "").replace(/\s+/g, " "));
  if (shouldSkip(node)) return "";
  const tag = node.nodeName;
  if (tag === "br") return " ";
  if (tag === "code") {
    const text = rawText(node).replace(/\s+/g, " ").trim();
    return inlineCode(text);
  }
  if (tag === "strong" || tag === "b") {
    const inner = renderInlineNodes(node.childNodes ?? []).trim();
    return inner ? `**${inner}**` : "";
  }
  if (tag === "em" || tag === "i") {
    const inner = renderInlineNodes(node.childNodes ?? []).trim();
    return inner ? `*${inner}*` : "";
  }
  if (tag === "a") {
    const inner = renderInlineNodes(node.childNodes ?? []).trim();
    const href = attr(node, "href");
    if (!inner) return "";
    return href ? `[${inner}](${resolveUrl(href)})` : inner;
  }
  if (tag === "img") {
    const src = attr(node, "src");
    if (!src) return "";
    return `![${attr(node, "alt") ?? ""}](${resolveUrl(src)})`;
  }
  if (tag === "kbd") {
    const text = rawText(node).replace(/\s+/g, " ").trim();
    return inlineCode(text);
  }
  return renderInlineNodes(node.childNodes ?? []);
}

function renderPre(node) {
  let lang = attr(node, "data-md-lang") ?? attr(node, "data-language");
  const codeNode = findFirst(node, (child) => child.nodeName === "code");
  if (codeNode) {
    lang ??= attr(codeNode, "data-md-lang") ?? attr(codeNode, "data-language");
    if (!lang) {
      const cls = attr(codeNode, "class") ?? "";
      const match = cls.match(/language-([\w-]+)/);
      if (match) lang = match[1];
    }
  }
  let code = codeNode ? rawText(codeNode) : rawText(node);
  code = code.replace(/^\n+/, "").replace(/\n+$/, "");
  return fence(code, normalizeLang(lang ?? "text"));
}

function renderDemo(node) {
  const name = attr(node, "data-demo-preview") ?? "Demo";
  const codeNode = findFirst(node, (child) => hasAttr(child, "data-md-code"));
  let code = codeNode ? rawText(codeNode) : "";
  if (!code) {
    const fallback = findFirst(
      node,
      (child) => child.nodeName === "pre" && !hasAttr(child, "data-md-language"),
    );
    if (fallback) code = rawText(fallback);
  }
  code = code.replace(/^\n+/, "").replace(/\n+$/, "");
  let lang = codeNode ? attr(codeNode, "data-md-lang") : undefined;
  if (!lang && codeNode) {
    const codeEl = findFirst(codeNode, (child) => child.nodeName === "code");
    const match = (attr(codeEl ?? {}, "class") ?? "").match(/language-([\w-]+)/);
    if (match) lang = match[1];
  }
  return `### ${name}\n\n${fence(code, normalizeLang(lang ?? "tsx"))}`;
}

function renderTable(table) {
  const rows = [];
  const collect = (node) => {
    for (const child of node.childNodes ?? []) {
      if (child.nodeName === "tr") rows.push(child);
      else if (
        child.nodeName === "thead" ||
        child.nodeName === "tbody" ||
        child.nodeName === "tfoot"
      ) {
        collect(child);
      }
    }
  };
  collect(table);
  if (rows.length === 0) return "";

  const cellText = (cell) =>
    renderInlineNodes(cell.childNodes ?? [])
      .replace(/\s+/g, " ")
      .trim()
      .replace(/\|/g, "\\|");

  const cellsOf = (row) =>
    (row.childNodes ?? [])
      .filter((child) => child.nodeName === "th" || child.nodeName === "td")
      .map(cellText);

  const columns = Math.max(...rows.map((row) => cellsOf(row).length));
  if (columns === 0) return "";
  const header = cellsOf(rows[0]);
  while (header.length < columns) header.push("");
  const lines = [
    `| ${header.join(" | ")} |`,
    `| ${Array.from({ length: columns }, () => "---").join(" | ")} |`,
  ];
  for (const row of rows.slice(1)) {
    const cells = cellsOf(row);
    while (cells.length < columns) cells.push("");
    lines.push(`| ${cells.join(" | ")} |`);
  }
  return lines.join("\n");
}

function collectDefinitionPairs(node, out) {
  let term = null;
  const walk = (current) => {
    for (const child of current.childNodes ?? []) {
      if (child.nodeName === "dt") {
        term = renderInlineNodes(child.childNodes ?? [])
          .replace(/\s+/g, " ")
          .trim();
      } else if (child.nodeName === "dd") {
        const description = renderInlineNodes(child.childNodes ?? [])
          .replace(/\s+/g, " ")
          .trim();
        out.push(`- **${term ?? ""}**: ${description}`);
        term = null;
      } else if (child.nodeName === "div" || child.nodeName === "section") {
        walk(child);
      }
    }
  };
  walk(node);
  return out;
}

function renderListItem(child, marker) {
  const blocks = renderChildren(child.childNodes ?? []);
  if (blocks.length === 0) return "";
  const content = blocks.join("\n");
  const indent = " ".repeat(marker.length);
  const lines = content.split("\n");
  return lines
    .map((line, index) => {
      if (index === 0) return `${marker}${line}`;
      return line ? `${indent}${line}` : "";
    })
    .join("\n");
}

function renderList(node, ordered) {
  const items = [];
  let index = 0;
  for (const child of node.childNodes ?? []) {
    if (child.nodeName !== "li") continue;
    if (shouldSkip(child)) continue;
    index += 1;
    const marker = ordered ? `${index}. ` : "- ";
    const item = renderListItem(child, marker);
    if (item) items.push(item);
  }
  return items.join("\n");
}

function renderBlock(node) {
  const tag = node.nodeName;
  if (/^h[1-6]$/.test(tag)) {
    const level = Number(tag.slice(1));
    const text = renderInlineNodes(node.childNodes ?? [])
      .replace(/\s+/g, " ")
      .trim();
    return text ? `${"#".repeat(level)} ${text}` : "";
  }
  if (tag === "p") {
    return renderInlineNodes(node.childNodes ?? []).trim();
  }
  if (tag === "pre") return renderPre(node);
  if (tag === "code" && hasAttr(node, "data-md-lang")) {
    const code = rawText(node).replace(/^\n+/, "").replace(/\n+$/, "");
    return fence(code, normalizeLang(attr(node, "data-md-lang")));
  }
  if (tag === "table") return renderTable(node);
  if (tag === "ul" || tag === "ol") return renderList(node, tag === "ol");
  if (tag === "dl") return collectDefinitionPairs(node, []).join("\n");
  if (tag === "a") {
    const inner = renderInlineNodes(node.childNodes ?? [])
      .replace(/\s+/g, " ")
      .trim();
    const href = attr(node, "href");
    if (!inner) return "";
    return href ? `[${inner}](${resolveUrl(href)})` : inner;
  }
  if (tag === "hr") return "";
  const blocks = renderChildren(node.childNodes ?? []);
  const label = attr(node, "data-md-label");
  if (label) blocks.unshift(`**${label}**`);
  return blocks.join("\n\n");
}

function renderChildren(nodes) {
  const blocks = [];
  let inline = "";
  const flush = () => {
    const text = inline.replace(/ {2,}/g, " ").trim();
    if (text) blocks.push(text);
    inline = "";
  };

  for (const node of nodes ?? []) {
    if (node.nodeName === "#text") {
      const value = escapeText((node.value ?? "").replace(/\s+/g, " "));
      if (value.trim() === "") {
        if (inline && !/\s$/.test(inline)) inline += " ";
        continue;
      }
      inline += value;
      continue;
    }
    if (shouldSkip(node)) continue;
    if (hasAttr(node, "data-demo-preview")) {
      flush();
      const demo = renderDemo(node);
      if (demo) blocks.push(demo);
      continue;
    }
    if (node.nodeName === "br") {
      if (inline && !/\s$/.test(inline)) inline += " ";
      continue;
    }
    if (isBlock(node)) {
      flush();
      const rendered = renderBlock(node);
      if (rendered.trim()) blocks.push(rendered.trim());
      continue;
    }
    const piece = renderInline(node);
    if (!piece) continue;
    if (needsSeparator(inline, piece)) inline += " ";
    inline += piece;
  }
  flush();
  return blocks.filter((block) => block.trim().length > 0);
}

function demoBodyToMarkdown(readingColumn) {
  return renderChildren(readingColumn.childNodes ?? [])
    .join("\n\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function yamlString(value) {
  return JSON.stringify(value ?? "");
}

function extractMetadata(document) {
  const titleNode = findFirst(document, (node) => node.nodeName === "title");
  const title = rawText(titleNode ?? {})
    .trim()
    .replace(/\s+·\s+bdesign$/, "");
  const descriptionNode = findFirst(
    document,
    (node) => node.nodeName === "meta" && attr(node, "name") === "description",
  );
  const description = (descriptionNode && attr(descriptionNode, "content")) ?? "";
  return { title, description };
}

function walkHtmlFiles(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir).sort()) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walkHtmlFiles(path, out);
    else if (name === "index.html") out.push(path);
  }
  return out;
}

/** Docs routes whose exported page contains the reading column. */
export function discoverDocsRoutes(outDir) {
  const docsDir = join(outDir, "docs");
  const routes = [];
  for (const htmlPath of walkHtmlFiles(docsDir)) {
    const html = readFileSync(htmlPath, "utf8");
    if (!html.includes("data-reading-column")) continue;
    const relDir = relative(outDir, dirname(htmlPath)).split(sep).join("/");
    if (!relDir) continue;
    routes.push({ route: `/${relDir}`, htmlPath });
  }
  routes.sort((a, b) => {
    if (a.route === "/docs") return -1;
    if (b.route === "/docs") return 1;
    return a.route.localeCompare(b.route, "en");
  });
  return routes;
}

function registrySection(outDir, origin) {
  const lines = [`- [Registry catalog](${origin}/r/registry.json)`];
  const registryDir = join(outDir, "r");
  if (!existsSync(registryDir)) return lines;
  let names = new Map();
  try {
    const catalog = JSON.parse(readFileSync(join(registryDir, "registry.json"), "utf8"));
    for (const item of catalog.items ?? []) {
      if (typeof item?.name === "string")
        names.set(item.name.replace(/^@bdesign\//, ""), item.title ?? item.name);
    }
  } catch {
    names = new Map();
  }
  for (const file of readdirSync(registryDir).sort()) {
    if (!file.endsWith(".json") || file === "registry.json") continue;
    const slug = file.replace(/\.json$/, "");
    lines.push(`- [${names.get(slug) ?? slug}](${origin}/r/${file})`);
  }
  return lines;
}

/**
 * Convert the exported docs pages into `<route>.md` files and `out/llms.txt`.
 * Returns the route list and output paths. Throws on missing export or empty output.
 */
export function generateDocsMarkdown(outDir) {
  const origin = canonicalOrigin();
  const routes = discoverDocsRoutes(outDir);
  if (routes.length === 0) {
    throw new Error("generate-markdown: no docs routes with data-reading-column under out/docs");
  }

  const entries = [];
  for (const { route, htmlPath } of routes) {
    const html = readFileSync(htmlPath, "utf8");
    const document = parse(html);
    const readingColumn = findFirst(document, (node) => hasAttr(node, "data-reading-column"));
    if (!readingColumn) throw new Error(`generate-markdown: ${route} has no reading column`);
    const body = demoBodyToMarkdown(readingColumn);
    if (!body) throw new Error(`generate-markdown: ${route} converted to empty Markdown`);
    const meta = extractMetadata(document);
    const url = `${origin}${route === "/" ? "" : route}/`;
    const markdown = [
      "---",
      `title: ${yamlString(meta.title || route)}`,
      `description: ${yamlString(meta.description)}`,
      `url: ${yamlString(url)}`,
      "---",
      "",
      body,
      "",
    ].join("\n");
    const mdPath = join(outDir, `${route.slice(1)}.md`);
    mkdirSync(dirname(mdPath), { recursive: true });
    writeFileSync(mdPath, markdown);
    entries.push({
      route,
      title: meta.title || route,
      description: meta.description.replace(/\s+/g, " ").trim(),
      mdUrl: `${origin}${route}.md`,
      mdPath,
    });
  }

  const llms = [
    "# bdesign",
    "",
    "> bdesign 文档站点：DESIGN.md 唯一事实源、语义组件、AI 元素与资源说明。",
    "",
    "## Docs",
    "",
    ...entries.map((entry) => {
      const title = entry.title.replace(/[[\]]/g, "\\$&");
      return entry.description
        ? `- [${title}](${entry.mdUrl}): ${entry.description}`
        : `- [${title}](${entry.mdUrl})`;
    }),
    "",
    "## Registry",
    "",
    ...registrySection(outDir, origin),
    "",
  ].join("\n");
  const llmsPath = join(outDir, "llms.txt");
  writeFileSync(llmsPath, llms);
  return { entries, llmsPath, origin };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const outDir = join(process.cwd(), "out");
    const result = generateDocsMarkdown(outDir);
    console.log(
      `docs: wrote ${result.entries.length} Markdown page(s) and out/llms.txt (${result.origin})`,
    );
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
