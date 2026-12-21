import tokens from "@bignosecss/bdesign/tokens.json";

const spacing = tokens.spacing as unknown as Record<string, string>;

/**
 * The DESIGN.md layout rule as one paragraph. Values are read from the generated
 * spacing tokens so the docs copy cannot drift from tokens.json.
 */
export const layoutRule =
  `站点外壳全幅铺满视口、不设最大宽度，左右内边距为 ${spacing["page-gutter"]}（spacing.page-gutter）；` +
  `文档页外壳上下内边距为 ${spacing["page-block"]}（spacing.page-block）。` +
  `文档正文位于居中的阅读列，宽度上限 ${spacing["content-max-width"]}（spacing.content-max-width）；` +
  `live demo、代码块、表格、卡片网格和图表等宽内容可以突破阅读列，铺满侧栏与本页目录之间的宽度。`;
