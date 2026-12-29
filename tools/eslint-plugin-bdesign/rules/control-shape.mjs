import ts from "typescript";
import { classNames, parseTsx, radiusBase, stringAttribute, tsNodeLoc } from "../lib/jsx.mjs";

function isScannedTsx(filename) {
  const normalized = filename.replace(/\\/g, "/");
  if (!normalized.endsWith(".tsx") || normalized.endsWith(".test.tsx")) return false;
  return /(?:^|\/)(?:packages\/react\/src|apps\/docs\/app|apps\/docs\/components)\//.test(
    normalized,
  );
}

/** Button/IconButton own full shape; raw buttons are full-radius action controls. */
export default {
  meta: {
    type: "problem",
    docs: {
      description:
        "Reject rounded-* overrides on Button/IconButton and non-full radius on raw <button> elements (DESIGN.md Shapes).",
    },
    schema: [],
    messages: {
      override:
        'bdesign/control-shape: {{tag}} cannot override control shape with "{{radius}}" — DESIGN.md Shapes: controls own full radius; remove rounded-* and use the component default.',
      rawButton:
        'bdesign/control-shape: raw <button> uses "{{radius}}" — DESIGN.md Shapes: action buttons use full radius; use Button/IconButton or rounded-full, or mark a clickable surface tile data-shape="surface".',
    },
  },
  create(context) {
    const filename = context.filename ?? context.getFilename?.() ?? "";
    if (!isScannedTsx(filename)) return {};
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
            const radii = classNames(node).map(radiusBase).filter(Boolean);
            if (tag === "Button" || tag === "IconButton") {
              for (const radius of radii) {
                report(node, "override", { tag, radius });
              }
            } else if (tag === "button" && stringAttribute(node, "data-shape") !== "surface") {
              for (const radius of radii) {
                if (radius !== "rounded-full") {
                  report(node, "rawButton", { radius });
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
