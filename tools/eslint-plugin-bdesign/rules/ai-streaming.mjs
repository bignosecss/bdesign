import ts from "typescript";
import { attribute, explicitFalse, parseTsx, stringAttribute, tsNodeLoc } from "../lib/jsx.mjs";

const AI_SURFACE =
  /(?:^|\/)(?:apps\/docs\/components\/pattern-demos\/ai-.*\.demo(?:\.en)?\.tsx|templates\/[^/]+\/src\/.*\.tsx)$/;

/**
 * AI streaming surfaces (pattern demos and templates) keep blur-in and never
 * render a trailing caret or use typewriter/caret streaming presentations.
 */
export default {
  meta: {
    type: "problem",
    docs: {
      description:
        "Reject typewriter/caret streaming variants and trailing carets in AI streaming surfaces (DESIGN.md Motion & Micro-interaction).",
    },
    schema: [],
    messages: {
      variant:
        'bdesign/ai-streaming: AI surface uses StreamingText variant="{{variant}}" — DESIGN.md Motion & Micro-interaction: AI answers keep blur-in and never use typewriter or caret presentation.',
      caret:
        "bdesign/ai-streaming: AI surface passes caret to {{tag}} — DESIGN.md Motion & Micro-interaction: streaming answers keep blur-in and never render a trailing caret; the caret prop is removed, so delete it.",
      reasoning:
        "bdesign/ai-streaming: AI surface uses Reasoning without streaming={false} — DESIGN.md Motion & Micro-interaction: AI surfaces never render a streaming caret; pass streaming={false}.",
      terminal:
        "bdesign/ai-streaming: AI surface streams Terminal output with a caret — DESIGN.md Motion & Micro-interaction: AI surfaces never render a streaming caret; remove streaming or pass streaming={false}.",
    },
  },
  create(context) {
    const filename = context.filename ?? context.getFilename?.() ?? "";
    if (!AI_SURFACE.test(filename.replace(/\\/g, "/"))) return {};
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
            if ((tag === "Markdown" || tag === "StreamingText") && attribute(node, "caret")) {
              report(node, "caret", { tag });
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
