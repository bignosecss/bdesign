import { colorTransitionConflicts, transformTransitionMatches } from "../lib/tailwind.mjs";
import { findClassTokenIndex, locFromRange, maskComments } from "../lib/source.mjs";

/** Enforce Tailwind v4 transition-property correctness in class expressions. */
export default {
  meta: {
    type: "problem",
    docs: {
      description:
        "Reject transition-[...,transform] and transition-colors paired with state utilities.",
    },
    schema: [],
    messages: {
      transform:
        'bdesign/transition-property: "{{token}}" transitions transform — Tailwind v4 compiles scale/translate/rotate to independent properties and never emits transform, so this animates nothing (DESIGN.md Motion & Micro-interaction); name the property that changes instead, e.g. transition-[opacity,scale] or transition-[opacity,translate].',
      colors:
        'bdesign/transition-property: transition-colors is combined with state utility "{{token}}" — transition-colors animates color properties only, so opacity/translate/scale/rotate state changes snap (DESIGN.md Motion & Micro-interaction); use the property-specific transition (e.g. transition-[opacity,scale] or transition-[opacity,translate]) or add the matching transition property.',
    },
  },
  create(context) {
    return {
      Program() {
        const sourceCode = context.sourceCode;
        const code = maskComments(sourceCode);
        for (const hit of transformTransitionMatches(code)) {
          context.report({
            loc: locFromRange(sourceCode, hit.index, hit.index + hit.match.length),
            messageId: "transform",
            data: { token: hit.match },
          });
        }
        for (const token of new Set(colorTransitionConflicts(code))) {
          const index = findClassTokenIndex(code, token);
          const start = index === -1 ? 0 : index;
          context.report({
            loc: locFromRange(sourceCode, start, start + token.length),
            messageId: "colors",
            data: { token },
          });
        }
      },
    };
  },
};
