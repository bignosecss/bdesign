import ts from "typescript";
import { attribute, parseTsx, tsNodeLoc } from "../lib/jsx.mjs";

const DOCS_COMPONENT = /(?:^|\/)apps\/docs\/components\/.*\.tsx$/;
const SHARED_LANE = "ComposerLane";

function unwrapExpression(node) {
  let current = node;
  while (current && ts.isParenthesizedExpression(current)) current = current.expression;
  return current;
}

/**
 * Docs Chat overlay composers must use the shared ComposerLane: the lane stays
 * transparent above the composer shell so transcript text is clipped by the
 * shell border itself, never by an opaque wrapper padding above it.
 */
export default {
  meta: {
    type: "problem",
    docs: {
      description:
        "Require docs Chat overlay composers to wrap their content in the shared ComposerLane (transparent above the composer shell).",
    },
    schema: [],
    messages: {
      notLane:
        "bdesign/composer-lane: docs Chat composer must render <ComposerLane> directly — the shared lane keeps the area above the composer shell transparent so transcript text is clipped by the shell border, not by an opaque padding band; wrap PromptInput in ComposerLane and use its rail props for gutters.",
    },
  },
  create(context) {
    const filename = context.filename ?? context.getFilename?.() ?? "";
    const normalized = filename.replace(/\\/g, "/");
    if (!DOCS_COMPONENT.test(normalized) || normalized.endsWith(".test.tsx")) return {};
    return {
      Program() {
        const sourceCode = context.sourceCode;
        const source = sourceCode.getText();
        const sf = parseTsx(filename, source);
        const visit = (node) => {
          if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
            const tag = node.tagName.getText(sf);
            if (tag === "Chat") {
              const composer = attribute(node, "composer");
              if (composer?.initializer) {
                const raw = ts.isJsxExpression(composer.initializer)
                  ? unwrapExpression(composer.initializer.expression)
                  : null;
                let laneTag = null;
                if (raw && ts.isJsxElement(raw)) {
                  laneTag = raw.openingElement.tagName.getText(sf);
                } else if (raw && ts.isJsxSelfClosingElement(raw)) {
                  laneTag = raw.tagName.getText(sf);
                }
                if (laneTag !== SHARED_LANE) {
                  context.report({
                    loc: tsNodeLoc(sf, raw ?? composer, sourceCode),
                    messageId: "notLane",
                  });
                }
              }
            }
          }
          ts.forEachChild(node, visit);
        };
        visit(sf);
      },
    };
  },
};
