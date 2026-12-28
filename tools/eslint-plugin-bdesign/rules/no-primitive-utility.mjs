import { primitiveUtilityMatches } from "../lib/tailwind.mjs";
import { locFromRange, maskComments } from "../lib/source.mjs";

/** Reject `*-primitive-*` utilities in source; components consume semantic or component tokens. */
export default {
  meta: {
    type: "problem",
    docs: {
      description:
        "Reject primitive *-primitive-* utilities; use semantic or component tokens (DESIGN.md).",
    },
    schema: [],
    messages: {
      primitive:
        'bdesign/no-primitive-utility: primitive utility "{{utility}}" — DESIGN.md Colors / Design Tokens: components may only reference semantic or component tokens; replace it with the semantic or component token utility for that role.',
    },
  },
  create(context) {
    return {
      Program() {
        const sourceCode = context.sourceCode;
        const code = maskComments(sourceCode);
        for (const hit of primitiveUtilityMatches(code)) {
          context.report({
            loc: locFromRange(sourceCode, hit.index, hit.index + hit.match.length),
            messageId: "primitive",
            data: { utility: hit.match },
          });
        }
      },
    };
  },
};
