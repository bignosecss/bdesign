import ts from "typescript";
import { locFromRange } from "../lib/source.mjs";

export const STYLE_PROPS = new Set([
  "background",
  "backgroundColor",
  "borderRadius",
  "color",
  "fontFamily",
  "fontSize",
  "fontWeight",
  "gap",
  "letterSpacing",
  "lineHeight",
  "margin",
  "marginBottom",
  "marginLeft",
  "marginRight",
  "marginTop",
  "marginX",
  "marginY",
  "padding",
  "paddingBottom",
  "paddingLeft",
  "paddingRight",
  "paddingTop",
  "paddingX",
  "paddingY",
]);

function isComponentSource(filename) {
  const normalized = filename.replace(/\\/g, "/");
  const match = normalized.match(
    /(?:^|\/)packages\/react\/src\/components\/([^/]+)\/([^/]+)\.tsx$/,
  );
  return Boolean(match && match[1] === match[2]);
}

/** Style props declared directly on `*Props` types (intersection members included). */
export function declaredStyleProps(file, source) {
  const sf = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const found = [];

  const collect = (type, out) => {
    if (ts.isParenthesizedTypeNode(type)) collect(type.type, out);
    else if (ts.isIntersectionTypeNode(type)) for (const part of type.types) collect(part, out);
    else if (ts.isTypeLiteralNode(type)) {
      for (const member of type.members) {
        if (!ts.isPropertySignature(member)) continue;
        const name =
          ts.isIdentifier(member.name) || ts.isStringLiteral(member.name) ? member.name.text : null;
        if (name && STYLE_PROPS.has(name)) {
          out.push({ name, start: member.getStart(sf), end: member.getEnd() });
        }
      }
    }
  };

  for (const statement of sf.statements) {
    if (!(ts.isTypeAliasDeclaration(statement) || ts.isInterfaceDeclaration(statement))) continue;
    if (!statement.name.text.endsWith("Props")) continue;
    if (ts.isTypeAliasDeclaration(statement)) collect(statement.type, found);
    else {
      for (const member of statement.members) {
        if (
          ts.isPropertySignature(member) &&
          ts.isIdentifier(member.name) &&
          STYLE_PROPS.has(member.name.text)
        ) {
          found.push({
            name: member.name.text,
            start: member.getStart(sf),
            end: member.getEnd(),
          });
        }
      }
    }
  }
  return found;
}

/** Components expose roles (variant/size/tone/state), never style props on their *Props types. */
export default {
  meta: {
    type: "problem",
    docs: {
      description:
        "Reject style props declared directly on component *Props types; expose a role instead (DESIGN.md).",
    },
    schema: [],
    messages: {
      styleProp:
        'bdesign/no-style-props: style prop "{{prop}}" declared on *Props — DESIGN.md Components: components expose roles (variant, size, tone, state) and never accept style props such as color, padding or fontSize; remove "{{prop}}" and expose a role instead.',
    },
  },
  create(context) {
    const filename = context.filename ?? context.getFilename?.() ?? "";
    if (!isComponentSource(filename)) return {};
    return {
      Program() {
        const sourceCode = context.sourceCode;
        for (const prop of declaredStyleProps(filename, sourceCode.getText())) {
          context.report({
            loc: locFromRange(sourceCode, prop.start, prop.end),
            messageId: "styleProp",
            data: { prop: prop.name },
          });
        }
      },
    };
  },
};
