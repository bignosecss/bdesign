export const foundations = [
  { slug: "color", title: "颜色", hint: "palette、语义角色、对比度" },
  { slug: "typography", title: "字体", hint: "字体栈与 type scale" },
  { slug: "spacing", title: "间距", hint: "4px 基础与页面布局" },
  { slug: "radius", title: "圆角", hint: "尺寸与嵌套规则" },
  { slug: "elevation", title: "层级", hint: "表面分档与阴影" },
  { slug: "motion", title: "动效", hint: "时长、缓动、减少动态" },
] as const;

export const patterns = [
  {
    href: "/docs/patterns/ai-chat",
    title: "AI 对话界面",
    hint: "21 个 agent chat 动效 term 与 live demo",
  },
] as const;

export const resources = [
  { href: "/docs/resources/design-md", title: "DESIGN.md" },
  { href: "/docs/resources/changelog", title: "更新日志" },
] as const;
