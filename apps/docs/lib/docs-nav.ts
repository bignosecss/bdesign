import { chatCategories, chatTerms } from "./chat-vocabulary";
import { docStartPages, foundations, patterns, resources } from "./nav";
import { registry } from "./registry";

export type TocItem = { id: string; label: string };
export type Crumb = { label: string; href?: string };
export type PagerEntry = { href: string; title: string };
export type SidebarLink = { href: string; title: string };
export type SidebarGroup = { title: string; items: SidebarLink[] };
export type TocTreeNode = {
  id?: string;
  href?: string;
  label: string;
  active?: boolean;
  children?: TocTreeNode[];
};

/** Stable heading ids shared by component pages and the table of contents. */
export const componentSectionIds = {
  whenToUse: "when-to-use",
  whenNotToUse: "when-not-to-use",
  examples: "examples",
  variants: "variants",
  sizes: "sizes",
  tones: "tones",
  states: "states",
  parts: "parts",
  props: "props",
  tokens: "tokens",
  accessibility: "accessibility",
  doDont: "do-dont",
} as const;

export function normalizePath(pathname: string): string {
  const trimmed = pathname.replace(/\/+$/, "");
  return trimmed === "" ? "/" : trimmed;
}

const FOUNDATION_TOC: Record<string, TocItem[]> = {
  color: [
    { id: "palette", label: "Palette" },
    { id: "contrast-light", label: "对比度矩阵 · 浅色" },
    { id: "contrast-dark", label: "对比度矩阵 · 深色" },
  ],
  typography: [
    { id: "type-scale", label: "Type scale" },
    { id: "font-stack", label: "字体栈" },
  ],
  spacing: [
    { id: "scale", label: "Scale" },
    { id: "layout", label: "页面布局" },
  ],
};

const STATIC_TOC: Record<string, TocItem[]> = {
  "/docs": [
    { id: "principles", label: "四个原则" },
    { id: "live-demo", label: "正在运行的组件" },
    { id: "how-it-works", label: "运作方式" },
    { id: "quality", label: "质量从哪里来" },
    { id: "start", label: "从哪里开始" },
  ],
  "/docs/getting-started": [
    { id: "requirements", label: "环境要求" },
    { id: "install", label: "从仓库打包安装" },
    { id: "usage", label: "样式与组件" },
    { id: "tailwind", label: "Tailwind（可选）" },
    { id: "local-dev", label: "本地开发" },
    { id: "verify", label: "验证命令" },
  ],
  "/docs/patterns/ai-chat": [
    { id: "moments", label: "四个瞬间" },
    { id: "question", label: "提问卡片：AskUserQuestion" },
    { id: "recording-question", label: "录屏：提问卡片" },
    { id: "recording-minimap", label: "录屏：消息小地图" },
    { id: "vocabulary", label: "词汇表" },
  ],
  "/docs/resources/design-md": [
    { id: "token-overview", label: "Token 概览" },
    { id: "layout", label: "布局规则" },
    { id: "pipeline", label: "生成管线" },
  ],
};

/** Ordered docs pages used by the previous/next pager. */
export const docPages: PagerEntry[] = [
  ...docStartPages.map((page) => ({ href: page.href, title: page.title })),
  { href: "/docs/foundations", title: "基础概览" },
  ...foundations.map((page) => ({ href: `/docs/foundations/${page.slug}`, title: page.title })),
  { href: "/docs/components", title: "全部组件" },
  ...registry.map((entry) => ({ href: `/docs/components/${entry.slug}`, title: entry.name })),
  ...patterns.map((pattern) => ({ href: pattern.href, title: pattern.title })),
  ...resources.map((resource) => ({ href: resource.href, title: resource.title })),
];

const byTitle = (a: { title: string }, b: { title: string }) =>
  a.title.localeCompare(b.title, "en");

const componentEntries = registry.filter((entry) => entry.category !== "Conversation");
const aiEntries = registry.filter((entry) => entry.category === "Conversation");
const aiChatPattern = patterns.find((pattern) => pattern.href === "/docs/patterns/ai-chat");
const guidePatterns = patterns.filter((pattern) => pattern.href !== "/docs/patterns/ai-chat");

const entryLinks = (entries: typeof registry): SidebarLink[] =>
  entries
    .map((entry) => ({ href: `/docs/components/${entry.slug}`, title: entry.name }))
    .sort(byTitle);

/** Anchors a vocabulary category to the first term card of that group on the page. */
function firstTermId(categoryId: string): string | undefined {
  return chatTerms.find((term) => term.category === categoryId)?.id;
}

const aiElementCategories: SidebarLink[] = chatCategories.flatMap((category) => {
  const id = firstTermId(category.id);
  return id ? [{ href: "/docs/patterns/ai-chat#" + id, title: category.label }] : [];
});

/**
 * Flat sidebar sections: 开始, 组件, AI 元素, 资源. Component and AI-element lists are flat
 * (no category subheads); guide pages live inside the list they belong to, the AI chat
 * vocabulary's eight categories are flat anchor items under AI 元素, and 基础 is one item
 * whose page hierarchy lives in the right-hand TOC.
 */
export const sidebarGroups: SidebarGroup[] = [
  {
    title: "开始",
    items: [
      ...docStartPages.map((page) => ({ href: page.href, title: page.title })),
      { href: "/docs/foundations", title: "基础" },
    ],
  },
  {
    title: "组件",
    items: [
      ...entryLinks(componentEntries),
      ...guidePatterns.map((pattern) => ({ href: pattern.href, title: pattern.title })),
    ],
  },
  {
    title: "AI 元素",
    items: [
      ...(aiChatPattern ? [{ href: aiChatPattern.href, title: aiChatPattern.title }] : []),
      ...aiElementCategories,
      ...entryLinks(aiEntries),
    ],
  },
  {
    title: "资源",
    items: resources.map((resource) => ({ href: resource.href, title: resource.title })),
  },
];

/** Exact link match, plus 基础 staying active on every foundation subpage. */
export function isSidebarLinkActive(href: string, pathname: string): boolean {
  const path = normalizePath(pathname);
  if (path === href) return true;
  return href === "/docs/foundations" && path.startsWith("/docs/foundations/");
}

/** Breadcrumb trail for the current docs pathname. */
export function getBreadcrumbs(pathname: string): Crumb[] {
  const path = normalizePath(pathname);
  if (path === "/docs") return [{ label: "文档" }];

  const root: Crumb = { label: "文档", href: "/docs" };
  const parts = path.split("/").filter(Boolean);

  if (parts[1] === "getting-started") {
    const page = docStartPages.find((item) => item.href === path);
    return [root, { label: page?.title ?? "快速开始" }];
  }

  if (parts[1] === "foundations") {
    const slug = parts[2];
    const page = slug ? foundations.find((item) => item.slug === slug) : undefined;
    if (!slug) return [root, { label: "基础" }];
    return [root, { label: "基础", href: "/docs/foundations" }, { label: page?.title ?? slug }];
  }

  if (parts[1] === "components") {
    const slug = parts[2];
    const entry = slug ? registry.find((item) => item.slug === slug) : undefined;
    if (!slug) return [root, { label: "组件" }];
    return [root, { label: "组件", href: "/docs/components" }, { label: entry?.name ?? slug }];
  }

  if (parts[1] === "patterns") {
    const page = patterns.find((item) => item.href === path);
    const parent =
      path === "/docs/patterns/ai-chat"
        ? { label: "AI 元素" }
        : { label: "组件", href: "/docs/components" };
    return [root, parent, { label: page?.title ?? parts[2] ?? "文档" }];
  }

  if (parts[1] === "resources") {
    const page = resources.find((item) => item.href === path);
    return [root, { label: "资源" }, { label: page?.title ?? parts[2] ?? "资源" }];
  }

  return [root];
}

/** Table of contents for the current docs pathname; empty when the page has no sections. */
export function getToc(pathname: string): TocItem[] {
  const path = normalizePath(pathname);
  if (STATIC_TOC[path]) return STATIC_TOC[path];
  if (path.startsWith("/docs/foundations/")) {
    return FOUNDATION_TOC[path.slice("/docs/foundations/".length)] ?? [];
  }
  if (path.startsWith("/docs/components/")) {
    const slug = path.slice("/docs/components/".length);
    const entry = registry.find((item) => item.slug === slug);
    if (!entry) return [];
    const meta = entry.meta as Record<string, Record<string, string> | undefined>;
    const has = (key: string) => Object.keys(meta[key] ?? {}).length > 0;
    const ids = componentSectionIds;
    const items: TocItem[] = [
      { id: ids.examples, label: "示例" },
      { id: ids.whenToUse, label: "什么时候用" },
      { id: ids.whenNotToUse, label: "什么时候不用" },
    ];
    if (has("variants")) items.push({ id: ids.variants, label: "Variants" });
    if (has("sizes")) items.push({ id: ids.sizes, label: "Sizes" });
    if (has("tones")) items.push({ id: ids.tones, label: "Tones" });
    if (has("states")) items.push({ id: ids.states, label: "States" });
    if (has("parts")) items.push({ id: ids.parts, label: "Parts" });
    items.push(
      { id: ids.props, label: "Props" },
      { id: ids.tokens, label: "使用的 token" },
      { id: ids.accessibility, label: "无障碍" },
      { id: ids.doDont, label: "Do / Don't" },
    );
    return items;
  }
  return [];
}

/**
 * Right-hand TOC tree for foundations: 基础 → six pages → the active page's sections.
 * Every other route (including the AI chat guide, whose vocabulary categories live in
 * the sidebar) uses the flat page-section TOC. */
export function getTocTree(pathname: string): TocTreeNode[] | null {
  const path = normalizePath(pathname);
  if (path === "/docs/foundations" || path.startsWith("/docs/foundations/")) {
    const sections = path === "/docs/foundations" ? [] : getToc(path);
    return [
      {
        href: "/docs/foundations",
        label: "基础",
        active: path === "/docs/foundations",
        children: foundations.map((foundation) => {
          const href = `/docs/foundations/${foundation.slug}`;
          const active = path === href;
          return {
            href,
            label: foundation.title,
            active,
            children:
              active && sections.length > 0
                ? sections.map((section) => ({ id: section.id, label: section.label }))
                : undefined,
          };
        }),
      },
    ];
  }
  return null;
}

/** Previous and next docs pages for the pager. */
export function getPager(pathname: string): { prev?: PagerEntry; next?: PagerEntry } {
  const path = normalizePath(pathname);
  const index = docPages.findIndex((page) => page.href === path);
  if (index === -1) return {};
  return {
    prev: index > 0 ? docPages[index - 1] : undefined,
    next: index < docPages.length - 1 ? docPages[index + 1] : undefined,
  };
}
