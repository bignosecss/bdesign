import ts from "typescript";
import { attribute, classNames, parseTsx, stringAttribute, tsNodeLoc } from "../lib/jsx.mjs";

const DEMO_PREVIEW = /(?:^|\/)apps\/docs\/components\/demo-preview\.tsx$/;
const REQUIRED_CLASSES = ["flex", "w-full", "min-w-0", "justify-center", "[&>*]:min-w-0"];

function previewSlots(root, sf) {
  const found = [];
  const visit = (node) => {
    if (ts.isJsxElement(node)) {
      const opening = node.openingElement;
      if (
        opening.tagName.getText(sf) === "TabsContent" &&
        stringAttribute(opening, "value") === "preview"
      ) {
        const wrappers = [];
        for (const child of node.children ?? []) {
          if (!ts.isJsxElement(child) && !ts.isJsxSelfClosingElement(child)) continue;
          const open = ts.isJsxElement(child) ? child.openingElement : child;
          if (attribute(open, "key")) wrappers.push(open);
        }
        found.push({ preview: opening, wrappers });
        return;
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(root);
  return found;
}

/**
 * The shared preview slot must give demos a definite width so `w-full` /
 * `max-w-*` layouts fill the frame. Without the flex w-full wrapper every demo
 * shrinks to its content width (the original AI Patterns "phone UI on desktop"
 * defect).
 */
export default {
  meta: {
    type: "problem",
    docs: {
      description:
        "Require DemoPreview's preview slot wrapper to span the panel width with flex centering and min-width:0 children.",
    },
    schema: [],
    messages: {
      missing:
        "bdesign/demo-preview-slot: preview TabsContent has no keyed content wrapper — keep the full-width slot wrapper so demos with w-full/max-w receive a definite width instead of shrinking to content.",
      incomplete:
        'bdesign/demo-preview-slot: preview slot wrapper is missing "{{missing}}" — the slot must stay `flex w-full min-w-0 justify-center [&>*]:min-w-0` so wide demos fill the panel and small demos stay centered.',
    },
  },
  create(context) {
    const filename = context.filename ?? context.getFilename?.() ?? "";
    if (!DEMO_PREVIEW.test(filename.replace(/\\/g, "/"))) return {};
    return {
      Program() {
        const sourceCode = context.sourceCode;
        const source = sourceCode.getText();
        const sf = parseTsx(filename, source);
        for (const { preview, wrappers } of previewSlots(sf, sf)) {
          if (wrappers.length === 0) {
            context.report({
              loc: tsNodeLoc(sf, preview, sourceCode),
              messageId: "missing",
            });
            continue;
          }
          for (const wrapper of wrappers) {
            const tokens = new Set(classNames(wrapper));
            const missing = REQUIRED_CLASSES.filter((token) => !tokens.has(token));
            if (missing.length > 0) {
              context.report({
                loc: tsNodeLoc(sf, wrapper, sourceCode),
                messageId: "incomplete",
                data: { missing: missing.join(", ") },
              });
            }
          }
        }
      },
    };
  },
};
