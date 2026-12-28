import ts from "typescript";
import { attribute, explicitFalse, parseTsx, stringAttribute, tsNodeLoc } from "../lib/jsx.mjs";

const PATTERN_DEMO = /(?:^|\/)apps\/docs\/components\/pattern-demos\/ai-.*\.demo(?:\.en)?\.tsx$/;

/** AI Pattern demos keep blur-in without typewriter/caret streaming variants or trailing carets. */
export default {
  meta: {
    type: "problem",
    docs: {
      description:
        "Reject typewriter/caret streaming variants and streaming carets in AI Pattern demos (DESIGN.md Motion & Micro-interaction).",
    },
    schema: [],
    messages: {
      variant:
        'bdesign/ai-pattern-streaming: AI Pattern demo uses StreamingText variant="{{variant}}" — DESIGN.md Motion & Micro-interaction: patterns never use typewriter or caret presentation; keep blur-in.',
      missingCaret:
        "bdesign/ai-pattern-streaming: AI Pattern demo streams {{tag}} without caret={false} — DESIGN.md Motion & Micro-interaction: patterns keep blur-in but never render a trailing caret; pass caret={false}.",
      reasoning:
        "bdesign/ai-pattern-streaming: AI Pattern demo uses Reasoning without streaming={false} — DESIGN.md Motion & Micro-interaction: patterns never render a streaming caret; pass streaming={false}.",
      terminal:
        "bdesign/ai-pattern-streaming: AI Pattern demo streams Terminal output with a caret — DESIGN.md Motion & Micro-interaction: patterns never render a streaming caret; remove streaming or pass streaming={false}.",
    },
  },
  create(context) {
    const filename = context.filename ?? context.getFilename?.() ?? "";
    if (!PATTERN_DEMO.test(filename.replace(/\\/g, "/"))) return {};
    return {
      Program() {
        const sourceCode = context.sourceCode;
        const source = sourceCode.getText();
        const sf = parseTsx(filename, source);
        const report = (node, messageId, data) => {
          context.report({ loc: tsNodeLoc(sf, node, sourceCode), messageId, data });
        };

        const visit = (node) => {
          if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
            const tag = node.tagName.getText(sf);
            if (tag === "StreamingText") {
              const variant = stringAttribute(node, "variant");
              if (variant === "typewriter" || variant === "caret") {
                report(node, "variant", { variant });
              }
            }
            if (
              (tag === "Markdown" || tag === "StreamingText") &&
              attribute(node, "streaming") &&
              !explicitFalse(attribute(node, "streaming")) &&
              !explicitFalse(attribute(node, "caret"))
            ) {
              report(node, "missingCaret", { tag });
            }
            if (tag === "Reasoning" && !explicitFalse(attribute(node, "streaming"))) {
              report(node, "reasoning");
            }
            if (
              tag === "Terminal" &&
              attribute(node, "streaming") &&
              !explicitFalse(attribute(node, "streaming"))
            ) {
              report(node, "terminal");
            }
          }
          ts.forEachChild(node, visit);
        };
        visit(sf);
      },
    };
  },
};
