import { expect, test } from "@playwright/test";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parse } from "parse5";
import {
  absoluteLocaleUrl,
  alternatesFor,
  alternateOgLocaleByLocale,
  htmlLangByLocale,
  markdownPathFor,
  markdownUrlFor,
  ogLocaleByLocale,
} from "../lib/i18n";
import { siteUrl } from "../lib/site";
import { EN, LOGICAL_ROUTES, routeContent, routeIn } from "./helpers";

type HtmlNode = {
  tagName?: string;
  attrs?: Array<{ name: string; value: string }>;
  childNodes?: HtmlNode[];
  value?: string;
};

type Locale = "en" | "zh-CN";

function parseHtml(html: string): HtmlNode {
  return parse(html) as unknown as HtmlNode;
}

function walk(node: HtmlNode, visit: (node: HtmlNode) => void) {
  visit(node);
  for (const child of node.childNodes ?? []) walk(child, visit);
}

function findAll(root: HtmlNode, tagName: string): HtmlNode[] {
  const out: HtmlNode[] = [];
  walk(root, (node) => {
    if (node.tagName === tagName) out.push(node);
  });
  return out;
}

function attr(node: HtmlNode | undefined, name: string): string | undefined {
  return node?.attrs?.find((item) => item.name.toLowerCase() === name.toLowerCase())?.value;
}

function textContent(node: HtmlNode | undefined): string {
  let out = "";
  if (!node) return out;
  walk(node, (current) => {
    if (typeof current.value === "string") out += current.value;
  });
  return out;
}

function relTokens(node: HtmlNode): string[] {
  return (attr(node, "rel") ?? "").split(/\s+/).filter(Boolean);
}

/** Representative routes covering every page kind in both locales. */
const HEAD_ROUTES = [
  "/",
  "/docs",
  "/docs/getting-started",
  "/docs/foundations/color",
  "/docs/components/button",
  "/docs/components/message",
  "/docs/components/questionnaire",
  "/docs/patterns/forms",
  "/docs/resources/design-md",
  "/docs/components/chat",
] as const;

const LOCALES: readonly Locale[] = ["en", "zh-CN"];

const TEMPLATE_ROUTES = new Set(["/templates", "/templates/ai-chat"]);
const MARKDOWN_ROUTES = LOGICAL_ROUTES.filter((logical) => !TEMPLATE_ROUTES.has(logical));

for (const logical of HEAD_ROUTES) {
  for (const locale of LOCALES) {
    const path = routeIn(locale, logical);

    test(`${path} has a complete localized head and JSON-LD`, async ({ request }) => {
      const response = await request.get(path);
      expect(response.status()).toBe(200);
      expect(response.headers()["content-type"]).toContain("text/html");
      const html = await response.text();
      const doc = parseHtml(html);

      expect(attr(findAll(doc, "html")[0], "lang")).toBe(htmlLangByLocale[locale]);

      const head = findAll(doc, "head")[0];
      expect(head).toBeDefined();
      const title = textContent(findAll(head!, "title")[0]).trim();
      expect(title.length).toBeGreaterThan(0);
      expect(title).toContain("bdesign");

      const metas = findAll(head!, "meta");
      const metaContent = (key: "name" | "property", value: string) =>
        attr(
          metas.find((meta) => attr(meta, key) === value),
          "content",
        );
      const description = metaContent("name", "description");
      expect(description?.length ?? 0).toBeGreaterThan(0);
      expect(
        metas.some(
          (meta) =>
            attr(meta, "name") === "robots" && /\bnoindex\b/i.test(attr(meta, "content") ?? ""),
        ),
      ).toBe(false);

      const links = findAll(head!, "link");
      const canonical = links.filter((link) => relTokens(link).includes("canonical"));
      expect(canonical).toHaveLength(1);
      const canonicalHref = attr(canonical[0], "href");
      const expectedCanonical = absoluteLocaleUrl(locale, logical);
      expect(canonicalHref).toBe(expectedCanonical);

      const alternates = links.filter(
        (link) => relTokens(link).includes("alternate") && attr(link, "hreflang") !== undefined,
      );
      expect(alternates).toHaveLength(3);
      const byLanguage = Object.fromEntries(
        alternates.map((link) => [attr(link, "hreflang"), attr(link, "href")]),
      );
      const expectedAlternates = alternatesFor(logical);
      expect(byLanguage).toEqual(expectedAlternates);
      expect(byLanguage["x-default"]).toBe(expectedAlternates.en);

      const markdownAlternates = links.filter(
        (link) => relTokens(link).includes("alternate") && attr(link, "type") === "text/markdown",
      );
      expect(markdownAlternates).toHaveLength(1);
      const markdownHref = attr(markdownAlternates[0], "href");
      expect(markdownHref).toBe(markdownUrlFor(locale, logical));
      const markdownResponse = await request.get(new URL(markdownHref ?? "").pathname);
      expect(markdownResponse.status()).toBe(200);
      expect(markdownResponse.headers()["content-type"]).toContain("text/markdown");

      expect(metaContent("property", "og:title")?.length ?? 0).toBeGreaterThan(0);
      expect(metaContent("property", "og:description")).toBe(description);
      expect(metaContent("property", "og:url")).toBe(expectedCanonical);
      expect(metaContent("property", "og:site_name")).toBe("bdesign");
      expect(metaContent("property", "og:image")).toBe(`${siteUrl}/og-image.png`);
      expect(metaContent("property", "og:locale")).toBe(ogLocaleByLocale[locale]);
      expect(metaContent("property", "og:locale:alternate")).toBe(
        alternateOgLocaleByLocale[locale],
      );
      expect(metaContent("name", "twitter:card")).toBe("summary_large_image");

      const jsonLdScripts = findAll(doc, "script").filter(
        (script) => attr(script, "type") === "application/ld+json",
      );
      expect(jsonLdScripts).toHaveLength(1);
      const graph = JSON.parse(textContent(jsonLdScripts[0])) as {
        "@context": string;
        "@graph": Array<Record<string, unknown>>;
      };
      expect(graph["@context"]).toBe("https://schema.org");
      const nodes = graph["@graph"];
      const website = nodes.find((node) => node["@type"] === "WebSite");
      expect(website?.url).toBe(`${siteUrl}/`);
      expect(website?.inLanguage).toBe(htmlLangByLocale[locale]);
      const pageNode = nodes.find(
        (node) => node["@type"] === (logical === "/" ? "WebPage" : "TechArticle"),
      );
      expect(pageNode?.url).toBe(expectedCanonical);
      expect(pageNode?.inLanguage).toBe(htmlLangByLocale[locale]);

      if (
        logical === "/docs/components/button" ||
        logical === "/docs/components/message" ||
        logical === "/docs/components/questionnaire"
      ) {
        const breadcrumbs = nodes.find((node) => node["@type"] === "BreadcrumbList");
        const names = (breadcrumbs?.itemListElement as Array<{ name: string }> | undefined)?.map(
          (item) => item.name,
        );
        const label = logical.split("/").pop();
        const expectedLabel =
          label === "button" ? "Button" : label === "message" ? "Message" : "Questionnaire";
        const section = ["Components"];
        const zhSection = ["组件"];
        expect(names).toEqual(
          locale === "en"
            ? ["Documentation", ...section, expectedLabel]
            : ["文档", ...zhSection, expectedLabel],
        );
      }

      const main = findAll(doc, "main")[0];
      expect(main, "rendered main landmark").toBeDefined();
      expect(textContent(main).trim().length).toBeGreaterThan(50);
    });
  }
}

test.describe("crawl and machine-readable endpoints", () => {
  test("robots.txt allows crawling and points at the sitemap", async ({ request }) => {
    const response = await request.get("/robots.txt");
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("text/plain");
    const body = await response.text();
    expect(body).toContain("User-Agent: *");
    expect(body).toContain("Allow: /");
    expect(body).toContain(`Sitemap: ${siteUrl}/sitemap.xml`);
  });

  test(
    "sitemap.xml lists exactly the 188 indexable URLs with en/zh-CN/x-default alternates",
    { tag: "@smoke" },
    async ({ request }) => {
      const response = await request.get("/sitemap.xml");
      expect(response.status()).toBe(200);
      expect(response.headers()["content-type"]).toContain("application/xml");
      const xml = await response.text();
      const blocks = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((match) => match[1] ?? "");
      expect(blocks).toHaveLength(LOGICAL_ROUTES.length * 2);
      expect(blocks).toHaveLength(188);

      const byLoc = new Map<string, string>();
      for (const block of blocks) {
        const loc = /<loc>([^<]+)<\/loc>/.exec(block)?.[1];
        expect(loc).toBeDefined();
        if (!loc) continue;
        expect(byLoc.has(loc)).toBe(false);
        byLoc.set(loc, block);
        expect(block).toContain("<lastmod>");
      }

      for (const logical of LOGICAL_ROUTES) {
        for (const locale of LOCALES) {
          const url = absoluteLocaleUrl(locale, logical);
          const block = byLoc.get(url);
          expect(block, url).toBeDefined();
          if (!block) continue;
          const expected = alternatesFor(logical);
          for (const [hreflang, href] of Object.entries(expected)) {
            expect(block, `${url} ${hreflang}`).toContain(
              `<xhtml:link rel="alternate" hreflang="${hreflang}" href="${href}" />`,
            );
          }
          const links = [...block.matchAll(/<xhtml:link /g)];
          expect(links, url).toHaveLength(3);
        }
      }
      expect(byLoc.size).toBe(188);
    },
  );

  test("llms.txt and llms-full.txt expose every Markdown endpoint in both locales", async ({
    request,
  }) => {
    for (const [locale, path] of [
      ["en", "/llms.txt"],
      ["zh-CN", "/zh/llms.txt"],
    ] as const) {
      const response = await request.get(path);
      expect(response.status(), path).toBe(200);
      expect(response.headers()["content-type"]).toContain("text/plain");
      const text = await response.text();
      expect(text).toContain(`${siteUrl}/r/registry.json`);
      expect(text).toContain(`${siteUrl}/design.md`);
      expect(text).toContain(
        locale === "en" ? `${siteUrl}/llms-full.txt` : `${siteUrl}/zh/llms-full.txt`,
      );
      expect(text).toContain(locale === "en" ? `${siteUrl}/zh/llms.txt` : `${siteUrl}/llms.txt`);
      for (const logical of MARKDOWN_ROUTES) {
        expect(text, `${path} ${logical}`).toContain(markdownUrlFor(locale, logical));
      }
      if (locale === "zh-CN") {
        expect(text).toContain("# bdesign");
        expect(text).toMatch(/[\u4e00-\u9fff]/);
      }

      const fullPath = locale === "en" ? "/llms-full.txt" : "/zh/llms-full.txt";
      const fullResponse = await request.get(fullPath);
      expect(fullResponse.status(), fullPath).toBe(200);
      expect(fullResponse.headers()["content-type"]).toContain("text/plain");
      const fullText = await fullResponse.text();
      for (const logical of MARKDOWN_ROUTES) {
        expect(fullText, `${fullPath} ${logical}`).toContain(
          `<!-- source: ${markdownUrlFor(locale, logical)} -->`,
        );
      }
    }
  });

  test("raw DESIGN.md is served at /design.md", async ({ request }) => {
    const candidates = ["../../DESIGN.md", "DESIGN.md"].map((candidate) =>
      resolve(process.cwd(), candidate),
    );
    const designPath = candidates.find((candidate) => existsSync(candidate));
    expect(designPath, "repository DESIGN.md").toBeDefined();
    const expected = readFileSync(designPath ?? "", "utf8");
    expect(expected.trim().length).toBeGreaterThan(1000);

    const response = await request.get("/design.md");
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("text/markdown");
    expect(await response.text()).toBe(expected);
  });

  test("every route has a Markdown endpoint with localized front matter and body", async ({
    request,
  }) => {
    for (const logical of MARKDOWN_ROUTES) {
      for (const locale of LOCALES) {
        const mdPath = markdownPathFor(locale, logical);
        const response = await request.get(mdPath);
        expect(response.status(), mdPath).toBe(200);
        expect(response.headers()["content-type"], mdPath).toContain("text/markdown");
        const text = await response.text();
        expect(text.startsWith("---\n"), mdPath).toBe(true);
        const closing = text.indexOf("\n---", 4);
        expect(closing, mdPath).toBeGreaterThan(0);
        const frontMatter = text.slice(4, closing);
        expect(frontMatter, mdPath).toMatch(/^title: ".+"$/m);
        expect(frontMatter, mdPath).toMatch(/^description: ".+"$/m);
        expect(frontMatter, mdPath).toMatch(/^version: ".+"$/m);
        expect(frontMatter, mdPath).toContain(`url: "${absoluteLocaleUrl(locale, logical)}"`);
        expect(frontMatter, mdPath).toContain(`canonical: "${absoluteLocaleUrl(locale, logical)}"`);
        expect(frontMatter, mdPath).toContain(`lang: "${locale}"`);
        expect(frontMatter, mdPath).toContain(`en: "${markdownUrlFor("en", logical)}"`);
        expect(frontMatter, mdPath).toContain(`"zh-CN": "${markdownUrlFor("zh-CN", logical)}"`);
        expect(text.slice(closing + 4).trim().length, mdPath).toBeGreaterThan(20);
      }
    }

    const enButton = await (await request.get("/docs/components/button.md")).text();
    const zhButton = await (await request.get("/zh/docs/components/button.md")).text();
    expect(enButton).toContain("## Installation");
    expect(enButton).toContain("1. Install dependencies");
    expect(enButton).not.toContain("## 安装");
    expect(zhButton).toContain("## 安装");
    expect(zhButton).toContain("1. 安装依赖");
    const enBody = enButton.slice(enButton.indexOf("\n---", 4) + 4);
    const zhBody = zhButton.slice(zhButton.indexOf("\n---", 4) + 4);
    expect(enBody).not.toBe(zhBody);
  });

  test("unknown paths return 404 with noindex and usable recovery links in both languages", async ({
    request,
  }) => {
    const recovery: Array<[string, string]> = [
      ["/docs/", EN.notFound.drift.back],
      ["/docs/foundations/color/", routeContent("en", "/docs/foundations/color").title],
      ["/docs/foundations/typography/", routeContent("en", "/docs/foundations/typography").title],
      ["/docs/components/button/", routeContent("en", "/docs/components/button").title],
    ];
    for (const [href] of recovery) {
      expect((await request.get(href)).status(), href).toBe(200);
    }

    for (const path of ["/does-not-exist/", "/docs/components/not-a-component/", "/zh/not-real/"]) {
      const response = await request.get(path);
      expect(response.status(), path).toBe(404);
      const html = await response.text();
      const doc = parseHtml(html);
      const metas = findAll(doc, "meta");
      expect(
        metas.some(
          (meta) =>
            attr(meta, "name") === "robots" && /\bnoindex\b/i.test(attr(meta, "content") ?? ""),
        ),
        `${path} noindex`,
      ).toBe(true);
      expect(
        findAll(doc, "link").filter((link) => relTokens(link).includes("canonical")),
        `${path} canonical`,
      ).toHaveLength(0);

      const anchors = findAll(doc, "a").map((anchor) => ({
        href: attr(anchor, "href"),
        text: textContent(anchor).trim(),
      }));
      for (const [href, label] of recovery) {
        const match = anchors.find((anchor) => anchor.href === href && anchor.text.includes(label));
        expect(match, `${path} recovery link ${href} (${label})`).toBeDefined();
      }

      const text = textContent(doc);
      expect(text).toContain(EN.notFound.drift.heading);
      expect(attr(findAll(doc, "html")[0], "lang")).toBe("en");
    }
  });
});

test.describe("localized metadata examples", () => {
  test("English and Chinese mirrors carry locale-specific titles and Open Graph tags", async ({
    request,
  }) => {
    const enButton = await (await request.get("/docs/components/button/")).text();
    const zhButton = await (await request.get("/zh/docs/components/button/")).text();
    const enDoc = parseHtml(enButton);
    const zhDoc = parseHtml(zhButton);
    const enTitle = textContent(findAll(enDoc, "title")[0]);
    const zhTitle = textContent(findAll(zhDoc, "title")[0]);
    expect(enTitle).toBe("Button · bdesign");
    expect(zhTitle).toBe(`${routeContent("zh-CN", "/docs/components/button").title} · bdesign`);
    expect(zhTitle).not.toBe(enTitle);

    const enOgLocale = attr(
      findAll(enDoc, "meta").find((meta) => attr(meta, "property") === "og:locale"),
      "content",
    );
    const zhOgLocale = attr(
      findAll(zhDoc, "meta").find((meta) => attr(meta, "property") === "og:locale"),
      "content",
    );
    expect(enOgLocale).toBe("en_US");
    expect(zhOgLocale).toBe("zh_CN");
  });
});
