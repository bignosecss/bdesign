import {
  CSS_VAR_VALUE,
  CSS_WIDE_KEYWORD,
  INLINE_TYPOGRAPHY_KEYS,
  extractRawTypographyTokens,
} from "../lib/tailwind.mjs";

function objectPropertyKey(property) {
  const { key } = property;
  if (property.computed) {
    if (key.type === "Literal" && typeof key.value === "string") return key.value;
    if (key.type === "TemplateLiteral" && key.expressions.length === 0) {
      return key.quasis[0]?.value.cooked ?? key.quasis[0]?.value.raw ?? null;
    }
    return null;
  }
  if (key.type === "Identifier") return key.name;
  if (key.type === "Literal" && typeof key.value === "string") return key.value;
  if (key.type === "TemplateLiteral" && key.expressions.length === 0) {
    return key.quasis[0]?.value.cooked ?? key.quasis[0]?.value.raw ?? null;
  }
  return null;
}

function inlineLiteralText(node, sourceCode) {
  if (node.type === "Literal") {
    if (typeof node.value === "string") return { literal: node.value };
    if (typeof node.value === "number") {
      return { literal: node.raw ?? String(node.value) };
    }
    return null;
  }
  if (node.type === "TemplateLiteral" && node.expressions.length === 0) {
    const quasi = node.quasis[0];
    const text = quasi?.value.cooked ?? quasi?.value.raw ?? "";
    return { literal: text };
  }
  if (
    node.type === "UnaryExpression" &&
    (node.operator === "-" || node.operator === "+") &&
    node.argument.type === "Literal" &&
    typeof node.argument.value === "number"
  ) {
    const text = sourceCode.getText(node);
    return { literal: text };
  }
  return null;
}

/** Reject raw typography utilities in string/template literals and literal inline style values. */
export default {
  meta: {
    type: "problem",
    docs: {
      description:
        "Reject raw typography utilities and literal inline style typography declarations.",
    },
    schema: [],
    messages: {
      utility:
        'bdesign/no-raw-typography: raw typography utility "{{token}}" — DESIGN.md Typography is consumed through role utilities only (no raw font size, weight, leading or tracking); replace it with a bdesign role utility (text-<role>) such as text-body-md, or use font-sans/font-mono for family choice.',
      inlineStyle:
        'bdesign/no-raw-typography: raw inline typography style "{{key}}: {{literal}}" — DESIGN.md Typography is consumed through role tokens, not literal values; use a role variable (var(--text-<role>...)) or a CSS-wide keyword such as inherit.',
    },
  },
  create(context) {
    const sourceCode = context.sourceCode;
    const seen = new Set();

    const scanText = (text, line, column) => {
      for (const hit of extractRawTypographyTokens(text, line, column, seen)) {
        context.report({
          loc: {
            start: { line: hit.line, column: hit.column },
            end: { line: hit.line, column: hit.endColumn },
          },
          messageId: "utility",
          data: { token: hit.token },
        });
      }
    };

    return {
      Literal(node) {
        if (typeof node.value !== "string") return;
        const raw = node.raw ?? "";
        const quoteOffset = raw.startsWith('"') || raw.startsWith("'") ? 1 : 0;
        scanText(node.value, node.loc.start.line, node.loc.start.column + quoteOffset);
      },
      TemplateElement(node) {
        const text = node.value.cooked ?? node.value.raw ?? "";
        scanText(text, node.loc.start.line, node.loc.start.column + 1);
      },
      ObjectExpression(node) {
        for (const property of node.properties) {
          if (
            property.type !== "Property" ||
            property.kind !== "init" ||
            property.method ||
            property.shorthand
          ) {
            continue;
          }
          const key = objectPropertyKey(property);
          if (!key || !INLINE_TYPOGRAPHY_KEYS.has(key)) continue;
          const value = inlineLiteralText(property.value, sourceCode);
          if (!value) continue;
          const normalized = value.literal.replace(/\s+/g, " ").trim();
          if (!normalized) continue;
          if (CSS_WIDE_KEYWORD.test(normalized) || CSS_VAR_VALUE.test(normalized)) continue;
          context.report({
            node: property,
            messageId: "inlineStyle",
            data: { key, literal: value.literal },
          });
        }
      },
    };
  },
};
