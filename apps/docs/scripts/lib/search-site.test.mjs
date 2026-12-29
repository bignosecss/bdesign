import assert from "node:assert/strict";
import { test } from "node:test";
import {
  classifySearchPath,
  SEARCH_EXCLUDE_SELECTORS,
  transformSearchHtml,
  urlForHtml,
} from "./search-site.mjs";

test("urlForHtml maps built HTML files to trailing-slash URLs", () => {
  assert.equal(urlForHtml("index.html"), "/");
  assert.equal(urlForHtml("docs/components/button/index.html"), "/docs/components/button/");
  assert.equal(urlForHtml("zh/docs/components/button/index.html"), "/zh/docs/components/button/");
  assert.equal(urlForHtml("404.html"), "/404.html");
});

test("classifySearchPath separates docs categories and index pages", () => {
  assert.deepEqual(classifySearchPath("/docs/components/button/"), {
    category: "Components",
    kind: "component",
  });
  assert.deepEqual(classifySearchPath("/docs/components/"), {
    category: "Components",
    kind: "index",
  });
  assert.deepEqual(classifySearchPath("/zh/docs/foundations/radius/"), {
    category: "Foundations",
    kind: "foundation",
  });
  assert.deepEqual(classifySearchPath("/docs/patterns/ai/"), {
    category: "Patterns",
    kind: "index",
  });
  assert.deepEqual(classifySearchPath("/docs/patterns/ai/permission/"), {
    category: "Patterns",
    kind: "ai-pattern",
  });
  assert.deepEqual(classifySearchPath("/docs/patterns/forms/"), {
    category: "Patterns",
    kind: "pattern",
  });
  assert.deepEqual(classifySearchPath("/docs/resources/changelog/"), {
    category: "Resources",
    kind: "resource",
  });
  assert.deepEqual(classifySearchPath("/docs/getting-started/"), {
    category: "Guides",
    kind: "guide",
  });
  assert.deepEqual(classifySearchPath("/zh/docs/"), { category: "Guides", kind: "index" });
});

test("transformSearchHtml adds weights, metadata and strips generated ids in the copy only", () => {
  const html = `<!doctype html><html lang="en"><head><meta name="description" content="Triggers an action."></head><body>
    <header data-pagefind-ignore="true"><button id="base-ui-keep">ignored</button></header>
    <div data-pagefind-body>
      <article>
        <header><h1>Button</h1><p>Triggers an action; use a link for navigation.</p></header>
        <section><h2 id="usage">Usage</h2><h2 id="compare-base-ui-and-radix">Compare</h2><h3 id="_R_heading">Generated heading</h3><p id="field-_R_prefixed-description">Body.</p><button id="base-ui-_R_1">Copy</button><div id="_R_2abc"></div></section>
      </article>
    </div>
  </body></html>`;
  const { html: out, page } = transformSearchHtml(html, "/docs/components/button/");
  assert.ok(out.includes('data-pagefind-weight="10"'));
  assert.ok(out.includes('data-pagefind-weight="3"'));
  assert.ok(out.includes('data-pagefind-weight="7"'));
  assert.ok(out.includes('data-pagefind-meta="category:Components"'));
  assert.ok(out.includes('data-pagefind-meta="kind:component"'));
  assert.ok(out.includes('id="usage"'), "authored heading anchors survive");
  assert.ok(
    out.includes('id="compare-base-ui-and-radix"'),
    "authored ids mentioning library names survive",
  );
  assert.ok(!out.includes('id="base-ui-_R_1"'));
  assert.ok(!out.includes('id="_R_2abc"'));
  assert.ok(!out.includes('id="_R_heading"'), "generated heading ids are removed too");
  assert.ok(
    !out.includes('id="field-_R_prefixed-description"'),
    "prefixed generated ids are removed",
  );
  assert.ok(out.includes('id="base-ui-keep"'), "ids outside the indexed root are left alone");
  assert.ok(html.includes('id="base-ui-_R_1"'), "the source string is not mutated");
  assert.deepEqual(page, {
    url: "/docs/components/button/",
    title: "Button",
    category: "Components",
    kind: "component",
    slug: "button",
    description: "Triggers an action.",
  });
});

test("transformSearchHtml leaves pages without data-pagefind-body unchanged", () => {
  const html = '<!doctype html><html lang="en"><body><main><h1>Home</h1></main></body></html>';
  assert.deepEqual(transformSearchHtml(html, "/"), { html, page: null });
});

test("exclude selectors remove hidden panels, workbench lists and UI buttons", () => {
  for (const selector of [
    "[hidden]",
    "[data-demo-preview]",
    "[data-demo]",
    "[data-registry-list]",
    "[data-registry-detail]",
    "button",
    "select",
  ]) {
    assert.ok(SEARCH_EXCLUDE_SELECTORS.includes(selector), selector);
  }
});
