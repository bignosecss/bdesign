import { rawColorMatches } from "../lib/color.mjs";
import { locFromRange, maskComments } from "../lib/source.mjs";

/** Reject raw colors in source; components consume semantic or component tokens. */
export default {
  meta: {
    type: "problem",
    docs: {
      description:
        "Reject raw colors (#hex, rgb(), hsl(), oklch()) in TS/TSX source; use semantic or component tokens (DESIGN.md).",
    },
    schema: [],
    messages: {
      color:
        'bdesign/no-raw-color: raw color "{{color}}" — DESIGN.md Colors: consume colors through semantic or component tokens, never raw colors (#hex, rgb(), hsl(), oklch()) in app or component source; replace it with the semantic token for that role.',
    },
  },
  create(context) {
    return {
      Program() {
        const sourceCode = context.sourceCode;
        const code = maskComments(sourceCode);
        for (const hit of rawColorMatches(code)) {
          context.report({
            loc: locFromRange(sourceCode, hit.index, hit.index + hit.match.length),
            messageId: "color",
            data: { color: hit.match },
          });
        }
      },
    };
  },
};
