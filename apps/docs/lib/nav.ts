export const docsRoot = "/docs";
export const quickStartHref = "/docs/getting-started";
export const githubUrl = "https://github.com/bignosecss/bdesign";
export const licenseUrl = "https://github.com/bignosecss/bdesign/blob/main/LICENSE";

export type NavMatch = { exact?: string[]; prefixes?: string[]; exclude?: string[] };

export type PrimaryNavItem = NavMatch & { href: string; label: string };

/** Conversation components that live under AI 元素 and stay out of 组件. */
const conversationPaths = [
  "/docs/components/ask-user-question",
  "/docs/components/chat",
  "/docs/components/chat-artifact-panel",
  "/docs/components/chat-approval",
  "/docs/components/chat-citation",
  "/docs/components/chat-composer",
  "/docs/components/chat-message",
  "/docs/components/chat-message-list",
  "/docs/components/chat-message-rail",
  "/docs/components/chat-status",
  "/docs/components/chat-streaming-text",
  "/docs/components/chat-tool-call",
  "/docs/components/chat-tool-timeline",
];

/** Main navigation shared by the header, mobile menu and footer. */
export const primaryNav: PrimaryNavItem[] = [
  { href: "/docs", label: "文档", exact: ["/docs", "/docs/getting-started"] },
  {
    href: "/docs/components",
    label: "组件",
    prefixes: ["/docs/components", "/docs/patterns/forms", "/docs/patterns/feedback"],
    exclude: conversationPaths,
  },
  {
    href: "/docs/components/chat",
    label: "AI 元素",
    prefixes: conversationPaths,
  },
  { href: "/docs/foundations", label: "基础", prefixes: ["/docs/foundations"] },
];

function trimPath(pathname: string): string {
  return pathname.replace(/\/+$/, "") || "/";
}

/** True when a pathname belongs to a nav item; trailing slashes are ignored. */
export function matchesPath(pathname: string, match: NavMatch): boolean {
  const path = trimPath(pathname);
  if (match.exclude?.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))) {
    return false;
  }
  if (match.exact?.includes(path)) return true;
  return Boolean(
    match.prefixes?.some((prefix) => path === prefix || path.startsWith(`${prefix}/`)),
  );
}

/**
 * `aria-current` for a primary-nav item: `page` only when the pathname is the item's
 * own route, `true` when it is a descendant of that section.
 */
export function ariaCurrentFor(
  pathname: string,
  item: PrimaryNavItem,
): "page" | "true" | undefined {
  if (!matchesPath(pathname, item)) return undefined;
  return trimPath(pathname) === trimPath(item.href) ? "page" : "true";
}

export const docStartPages = [
  { href: "/docs", title: "介绍" },
  { href: "/docs/getting-started", title: "快速开始" },
] as const;

export const foundations = [
  { slug: "color", title: "颜色", hint: "palette、语义角色、对比度" },
  { slug: "typography", title: "字体", hint: "字体栈与 type scale" },
  { slug: "spacing", title: "间距", hint: "4px 网格、全幅外壳与 48rem 阅读列" },
  { slug: "radius", title: "圆角", hint: "尺寸与嵌套规则" },
  { slug: "elevation", title: "层级", hint: "表面分档与阴影" },
  { slug: "motion", title: "动效", hint: "时长、缓动、减少动态" },
] as const;

export const patterns = [
  {
    href: "/docs/patterns/forms",
    title: "表单",
    hint: "Field 组装标签、说明与错误",
  },
  {
    href: "/docs/patterns/feedback",
    title: "反馈",
    hint: "Badge、Dot 与状态颜色",
  },
] as const;

export const resources = [
  { href: "/docs/resources/design-md", title: "DESIGN.md" },
  { href: "/docs/resources/registry", title: "CLI 注册表" },
  { href: "/docs/resources/changelog", title: "更新日志" },
] as const;

export const footerNav = [
  {
    title: "文档",
    items: [
      { href: "/docs", label: "介绍" },
      { href: "/docs/getting-started", label: "快速开始" },
      { href: "/docs/foundations", label: "基础" },
      { href: "/docs/components", label: "组件" },
      { href: "/docs/components/chat", label: "AI 元素" },
    ],
  },
  {
    title: "资源",
    items: [
      { href: "/docs/resources/design-md", label: "DESIGN.md" },
      { href: "/docs/resources/registry", label: "CLI 注册表" },
      { href: "/docs/resources/changelog", label: "更新日志" },
    ],
  },
] as const;
