import assert from "node:assert/strict";
import { test } from "node:test";
import {
  createSearchEngine,
  expandAliases,
  highlightParts,
  pagesInCategory,
  simplifyQuery,
  tokenize,
} from "./search.ts";

/** @type {import("./search.ts").SearchPage[]} */
const PAGES = [
  {
    url: "/docs/components/button/",
    title: "Button",
    category: "Components",
    kind: "component",
    slug: "button",
    description: "Triggers an action; use a link for navigation.",
  },
  {
    url: "/docs/components/dialog/",
    title: "Dialog",
    category: "Components",
    kind: "component",
    slug: "dialog",
    description:
      "Modal dialog whose focus trap, Escape, scroll lock and aria-modal come from the base component.",
  },
  {
    url: "/docs/components/toast/",
    title: "Toast",
    category: "Components",
    kind: "component",
    slug: "toast",
    description: "Non-blocking notification.",
  },
  {
    url: "/docs/components/card/",
    title: "Card",
    category: "Components",
    kind: "component",
    slug: "card",
    description: "Groups related content.",
  },
  {
    url: "/docs/components/prompt-input/",
    title: "PromptInput",
    category: "Components",
    kind: "component",
    slug: "prompt-input",
    description: "Agent composer.",
  },
  {
    url: "/docs/components/",
    title: "Components",
    category: "Components",
    kind: "index",
    slug: "components",
    description: "Browse all components.",
  },
  {
    url: "/docs/foundations/radius/",
    title: "Radius",
    category: "Foundations",
    kind: "foundation",
    slug: "radius",
    description: "Radius steps and nesting rules.",
  },
  {
    url: "/docs/resources/changelog/",
    title: "Changelog",
    category: "Resources",
    kind: "resource",
    slug: "changelog",
    description: "Every release, what changed.",
  },
  {
    url: "/docs/getting-started/",
    title: "Getting started",
    category: "Guides",
    kind: "guide",
    slug: "getting-started",
    description: "Install bdesign.",
  },
  {
    url: "/docs/",
    title: "Introduction",
    category: "Guides",
    kind: "index",
    slug: "docs",
    description: "bdesign is a small design system.",
  },
];

/** @type {Record<string, string>} */
const CONTENT = {
  "/docs/components/button/":
    "Button. Triggers an action; use a link for navigation. Example. Installation. pnpm dlx shadcn@latest add @bdesign/button. Props. variant, size, render.",
  "/docs/components/dialog/":
    "Dialog. Modal dialog whose focus trap, Escape, scroll lock and aria-modal come from the base component. Props. trap-focus keeps focus trapped inside the dialog. Accessibility. Focus returns to the trigger.",
  "/docs/components/toast/":
    "Toast. Non-blocking short notification; limit 3 toasts, closes the oldest on overflow.",
  "/docs/components/card/": "Card. Groups related content. Tokens. --card-radius.",
  "/docs/components/prompt-input/":
    "PromptInput. Agent composer with queued follow-ups and attachments.",
  "/docs/components/": "Components. Example docs pages. Browse all components.",
  "/docs/foundations/radius/": "Radius. Radius steps named by size and their nesting rules.",
  "/docs/resources/changelog/":
    "Changelog. v0.7.0 Role names for agent chat. Reduced motion and motion easing changes.",
  "/docs/getting-started/": "Getting started. Install bdesign with the shadcn CLI or npm.",
  "/docs/": "Introduction. One DESIGN.md holds the values and rules.",
};

/** @type {import("./search.ts").SearchPage[]} */
const ZH_PAGES = [
  {
    url: "/zh/docs/components/dialog/",
    title: "Dialog",
    category: "Components",
    kind: "component",
    slug: "dialog",
    description: "模态对话框：焦点陷阱、Escape、滚动锁定与 aria-modal 由底座负责。",
  },
  {
    url: "/zh/docs/foundations/radius/",
    title: "圆角",
    category: "Foundations",
    kind: "foundation",
    slug: "radius",
    description: "按尺寸命名的圆角档位与嵌套规则。",
  },
  {
    url: "/zh/docs/components/toast/",
    title: "Toast",
    category: "Components",
    kind: "component",
    slug: "toast",
    description: "非阻塞短通知。",
  },
];

/** @type {Record<string, string>} */
const ZH_CONTENT = {
  "/zh/docs/components/dialog/":
    "Dialog. 模态对话框：焦点陷阱、Escape、滚动锁定与 aria-modal。Props. 焦点陷阱会把 focus 留在对话框内。",
  "/zh/docs/foundations/radius/": "圆角. 按尺寸命名的圆角档位与嵌套规则。",
  "/zh/docs/components/toast/": "Toast. 非阻塞短通知。",
};

function createFakePagefind({ pages, content, sections = {} }) {
  /** @type {Map<string, import("./search.ts").PagefindResultData>} */
  const dataByUrl = new Map();
  for (const page of pages) {
    dataByUrl.set(page.url, {
      url: page.url,
      content: content[page.url] ?? `${page.title}. ${page.description}`,
      meta: {
        title: page.title,
        category: page.category,
        kind: page.kind,
      },
      sub_results: [
        { url: page.url, title: page.title },
        ...(sections[page.url] ?? []).map((section) => ({
          url: `${page.url}#${section.id}`,
          title: section.title,
          plain_excerpt: section.excerpt,
          locations: [1],
          weighted_locations: [{ balanced_score: 4 }],
        })),
      ],
    });
  }
  const ids = new Map([...dataByUrl.keys()].map((url, index) => [url, `id-${index}`]));
  return {
    options: () => null,
    init: () => null,
    /** @param {string} term */
    search: async (term) => {
      const terms = tokenize(term);
      if (terms.length === 0) return { results: [] };
      const matches = [];
      for (const [url, data] of dataByUrl) {
        const haystack = `${data.meta?.title ?? ""} ${data.content ?? ""}`.toLowerCase();
        let score = 0;
        for (const token of terms) {
          let count = haystack.split(token).length - 1;
          // Pagefind segments CJK runs; mirror that for run-level test queries.
          if (count === 0 && /[\u4e00-\u9fff]/.test(token) && [...token].length >= 3) {
            const chars = [...token];
            const grams = chars.slice(0, -1).map((char, index) => `${char}${chars[index + 1]}`);
            count = grams.filter((gram) => haystack.includes(gram)).length;
          }
          if (count > 0)
            score += count + ((data.meta?.title ?? "").toLowerCase().includes(token) ? 5 : 0);
        }
        if (score === 0) continue;
        matches.push({
          id: ids.get(url) ?? url,
          score,
          data: async () => data,
        });
      }
      matches.sort((a, b) => b.score - a.score);
      return { results: matches };
    },
  };
}

/** @param {{ pages: any[], content: Record<string, string>, sections?: Record<string, Array<{ id: string; title: string; excerpt: string }>> }} fixture */
function engineFor(fixture) {
  return createSearchEngine({ pf: createFakePagefind(fixture), pages: fixture.pages });
}

test("alias expansion handles Chinese nouns and English synonyms", () => {
  assert.equal(expandAliases("弹窗"), "dialog");
  assert.equal(expandAliases("图标按钮"), "icon button");
  assert.equal(expandAliases("圆角嵌套"), "radius nesting");
  assert.equal(expandAliases("toast notification"), "toast");
  assert.equal(expandAliases("text area multiline"), "textarea multiline");
  assert.equal(expandAliases("command palette"), "menu");
  assert.equal(simplifyQuery("button component"), "button");
  assert.equal(simplifyQuery("feedback pattern"), "feedback");
});

test("pagesInCategory excludes category indexes but keeps the Guides introduction", () => {
  const components = pagesInCategory(PAGES, "Components");
  assert.deepEqual(
    components.map((page) => page.title),
    ["Button", "Card", "Dialog", "PromptInput", "Toast"],
  );
  assert.ok(pagesInCategory(PAGES, "Guides").some((page) => page.url === "/docs/"));
});

test("typo query resolves to the page whose title was intended", async () => {
  const engine = engineFor({ pages: PAGES, content: CONTENT });
  const response = await engine.search("buton");
  assert.equal(response.fuzzy, "button");
  assert.equal(response.results[0]?.url, "/docs/components/button/");

  // A character swap at the end still corrects for Latin words.
  const endTypo = await engine.search("buttom");
  assert.equal(endTypo.fuzzy, "button");
  assert.equal(endTypo.results[0]?.url, "/docs/components/button/");
});

test("natural-language query with a generic trailing noun ranks the exact page first", async () => {
  const engine = engineFor({ pages: PAGES, content: CONTENT });
  const response = await engine.search("button component");
  assert.equal(response.simplified, "button");
  assert.equal(response.results[0]?.url, "/docs/components/button/");
});

test("Chinese alias query finds the English-titled component page", async () => {
  const engine = engineFor({ pages: ZH_PAGES, content: ZH_CONTENT });
  const response = await engine.search("弹窗");
  assert.equal(response.results[0]?.url, "/zh/docs/components/dialog/");
});

test("Chinese foundation query stays on the page with the Chinese title", async () => {
  const engine = engineFor({ pages: ZH_PAGES, content: ZH_CONTENT });
  const response = await engine.search("圆角");
  assert.equal(response.results[0]?.url, "/zh/docs/foundations/radius/");
});

test("version queries resolve to the changelog instead of concept pages", async () => {
  const engine = engineFor({ pages: PAGES, content: CONTENT });
  const response = await engine.search("0.7.0");
  assert.equal(response.results[0]?.url, "/docs/resources/changelog/");
});

test("matching sections become anchor sub-results with clean snippets", async () => {
  const engine = engineFor({
    pages: PAGES,
    content: CONTENT,
    sections: {
      "/docs/components/dialog/": [
        {
          id: "props",
          title: "Props",
          excerpt: "trap-focus keeps focus trapped inside the dialog.",
        },
        { id: "accessibility", title: "Accessibility", excerpt: "Focus returns to the trigger." },
      ],
    },
  });
  const response = await engine.search("dialog focus trap");
  const dialog = response.results[0];
  assert.equal(dialog?.url, "/docs/components/dialog/");
  assert.equal(dialog?.sections[0]?.url, "/docs/components/dialog/#props");
  assert.ok(dialog?.snippet.startsWith("Modal dialog"));
  assert.ok(
    !dialog?.snippet.includes("&lt;"),
    "snippets stay plain text until the UI highlights them",
  );
});

test("case-fold normalization keeps snippet slices on word boundaries", async () => {
  // Each İ grows by one code unit when lowercased, so the old lowercased-index
  // calculation put the button match at 65 instead of 61 and the snippet window
  // started inside "klmnop". Matching the original text starts at index 13
  // (a space) and keeps the whole word.
  const content = "İİİİ abcdefgh klmnop " + "q".repeat(39) + " button semantic action.";
  const engine = engineFor({
    pages: [PAGES[0]],
    content: { "/docs/components/button/": content },
  });
  const response = await engine.search("button");
  const snippet = response.results[0]?.snippet ?? "";
  assert.ok(snippet.includes("klmnop"), "snippet begins at the original-text offset");
  assert.ok(snippet.includes("button semantic action"));
});

test("highlightParts matches words and CJK terms without breaking words", () => {
  assert.deepEqual(highlightParts("Modal dialog, dialogs and Dialog.", ["dialog"]), [
    { text: "Modal ", match: false },
    { text: "dialog", match: true },
    { text: ", dialogs and ", match: false },
    { text: "Dialog", match: true },
    { text: ".", match: false },
  ]);
  assert.deepEqual(highlightParts("对话框里的焦点陷阱", ["对话框", "焦点陷阱"]), [
    { text: "对话框", match: true },
    { text: "里的", match: false },
    { text: "焦点陷阱", match: true },
  ]);
  assert.deepEqual(highlightParts("nothing here", []), [{ text: "nothing here", match: false }]);
});

test("CJK phrase queries match adjacent bigrams when the exact phrase is not contiguous", async () => {
  const engine = engineFor({
    pages: [
      {
        url: "/zh/docs/components/chat/",
        title: "Chat",
        category: "Components",
        kind: "component",
        slug: "chat",
        description: "Agent 对话的布局根。",
      },
      {
        url: "/zh/docs/components/message/",
        title: "Message",
        category: "Components",
        kind: "component",
        slug: "message",
        description: "一条对话消息。",
      },
    ],
    content: {
      "/zh/docs/components/chat/":
        "Chat. Agent 对话的布局根：把消息列表、输入区与产物面板排成一列。",
      "/zh/docs/components/message/": "Message. 一条对话消息，不包含布局根。",
    },
  });
  const response = await engine.search("对话布局");
  assert.equal(response.results[0]?.url, "/zh/docs/components/chat/");
  const nonsense = await engine.search("天马行空");
  assert.equal(nonsense.results.length, 0);
});

test("stopword-only and single-character queries still search", async () => {
  const en = engineFor({ pages: PAGES, content: CONTENT });
  for (const query of ["how to use", "use", "example", "docs"]) {
    const response = await en.search(query);
    assert.ok(response.results.length > 0, `expected results for ${query}`);
  }
  const zh = engineFor({ pages: ZH_PAGES, content: ZH_CONTENT });
  const single = await zh.search("圆");
  assert.ok(single.results.length > 0, "expected results for a single Han character");
  assert.equal(single.results[0]?.url, "/zh/docs/foundations/radius/");
});

test("CJK typo correction does not rewrite valid short words or different first characters", async () => {
  const en = engineFor({ pages: PAGES, content: CONTENT });
  assert.equal((await en.search("浅色模式")).fuzzy, null);
  assert.equal((await en.search("表格")).fuzzy, null);
  const zh = engineFor({ pages: ZH_PAGES, content: ZH_CONTENT });
  assert.equal((await zh.search("对化框")).fuzzy, "对话框");
});

test("section snippets decode HTML entities", async () => {
  const engine = engineFor({
    pages: PAGES,
    content: CONTENT,
    sections: {
      "/docs/components/dialog/": [
        {
          id: "props",
          title: "Props",
          excerpt: "Dialog focus trap uses &lt;Dialog&gt; &amp; &quot;Save&quot;.",
        },
      ],
    },
  });
  const response = await engine.search("dialog focus trap");
  assert.equal(
    response.results[0]?.sections[0]?.snippet,
    'Dialog focus trap uses <Dialog> & "Save".',
  );
});

test("search and fragment failures reject instead of resolving as zero results", async () => {
  const failingSearch = {
    options: () => null,
    init: () => null,
    search: async () => {
      throw new Error("offline");
    },
  };
  const searchEngine = createSearchEngine({ pf: failingSearch, pages: PAGES });
  await assert.rejects(searchEngine.search("button"), /Search is unavailable/);

  const failingData = {
    options: () => null,
    init: () => null,
    search: async () => ({
      results: [
        {
          id: "button",
          score: 1,
          data: async () => {
            throw new Error("fragment missing");
          },
        },
      ],
    }),
  };
  const dataEngine = createSearchEngine({ pf: failingData, pages: PAGES });
  await assert.rejects(dataEngine.search("button"), /could not be loaded/);

  const partialData = {
    options: () => null,
    init: () => null,
    search: async () => ({
      results: [
        {
          id: "card",
          score: 2,
          data: async () => ({
            url: "/docs/components/card/",
            content: CONTENT["/docs/components/card/"],
            meta: { title: "Card", category: "Components", kind: "component" },
            sub_results: [{ url: "/docs/components/card/", title: "Card" }],
          }),
        },
        {
          id: "button",
          score: 1,
          data: async () => {
            throw new Error("fragment missing");
          },
        },
      ],
    }),
  };
  const partialEngine = createSearchEngine({ pf: partialData, pages: PAGES });
  await assert.rejects(partialEngine.search("card button"), /could not be loaded/);
});

test("result groups preserve the ranking order", async () => {
  const engine = engineFor({ pages: PAGES, content: CONTENT });
  const response = await engine.search("dialog");
  const flattened = response.groups.flatMap((group) => group.results.map((result) => result.url));
  assert.deepEqual(
    flattened,
    response.results.map((result) => result.url),
  );
});
