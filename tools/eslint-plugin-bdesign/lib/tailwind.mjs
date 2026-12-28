/**
 * Tailwind utility classifiers shared by the bdesign ESLint plugin and
 * `scripts/check-context.mjs` (which keeps the `.css` scans). Pure functions
 * over source or class text; no ESLint or filesystem imports.
 */

/* Tailwind v4 motion rules ------------------------------------------------- */
export const PRIMITIVE_UTILITY = /\b(?:bg|text|border|ring|outline|fill|stroke)-primitive-/;
export const TRANSITION_ARBITRARY = /transition-\[([^\]]*)\]/g;
export const stripComments = (code) =>
  code.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");

export function primitiveUtilityMatches(code) {
  const pattern = /\b(?:bg|text|border|ring|outline|fill|stroke)-primitive-[A-Za-z0-9_-]*/g;
  return [...code.matchAll(pattern)].map((match) => ({ match: match[0], index: match.index }));
}

export function transformTransitionMatches(code) {
  const pattern = /transition-\[([^\]]*)\]/g;
  const matches = [];
  for (const match of code.matchAll(pattern)) {
    if (match[1].split(/[\s,_]+/).includes("transform")) {
      matches.push({ match: match[0], index: match.index });
    }
  }
  return matches;
}

/* Color-only transition conflicts -----------------------------------------
 * `transition-colors` animates color properties only; pairing it with
 * opacity/translate/scale/rotate state utilities leaves the state change
 * snapping. The scan follows constants and cn()/className expressions so a
 * shared transition constant cannot hide the mismatch. */
const CLASS_CALLS = new Set(["cn", "clsx", "classnames", "twJoin", "twMerge"]);
const STATE_UTILITY = /^(?:opacity|translate|scale|rotate)(?:-|$)/;

function matchingBracket(source, open) {
  const pairs = { "(": ")", "[": "]", "{": "}" };
  const close = pairs[source[open]];
  if (!close) return -1;
  let depth = 0;
  let quote = null;
  for (let i = open; i < source.length; i += 1) {
    const ch = source[i];
    if (quote) {
      if (ch === "\\") i += 1;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") quote = ch;
    else if (ch === source[open]) depth += 1;
    else if (ch === close) {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function splitTopLevel(source, delimiterLength) {
  const parts = [];
  let depth = 0;
  let quote = null;
  let start = 0;
  for (let i = 0; i < source.length; i += 1) {
    const ch = source[i];
    if (quote) {
      if (ch === "\\") i += 1;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      quote = ch;
      continue;
    }
    if (ch === "(" || ch === "[" || ch === "{") depth += 1;
    else if (ch === ")" || ch === "]" || ch === "}") depth -= 1;
    else if (depth === 0) {
      const length = delimiterLength(source, i);
      if (length > 0) {
        parts.push(source.slice(start, i));
        i += length - 1;
        start = i + 1;
      }
    }
  }
  parts.push(source.slice(start));
  return parts;
}

function findTopLevelTernary(source) {
  let depth = 0;
  let quote = null;
  let question = -1;
  let pending = 0;
  for (let i = 0; i < source.length; i += 1) {
    const ch = source[i];
    if (quote) {
      if (ch === "\\") i += 1;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      quote = ch;
      continue;
    }
    if (ch === "(" || ch === "[" || ch === "{") {
      depth += 1;
      continue;
    }
    if (ch === ")" || ch === "]" || ch === "}") {
      depth -= 1;
      continue;
    }
    if (depth !== 0) continue;
    if (ch === "?") {
      if (source[i + 1] === "?") {
        i += 1;
        continue;
      }
      if (source[i + 1] === ".") continue;
      if (question === -1) question = i;
      pending += 1;
    } else if (ch === ":" && question !== -1) {
      pending -= 1;
      if (pending === 0) return { question, colon: i };
    }
  }
  return null;
}

function readString(source, start) {
  const quote = source[start];
  let value = "";
  let i = start + 1;
  while (i < source.length) {
    const ch = source[i];
    if (ch === "\\") {
      value += source[i + 1] ?? "";
      i += 2;
      continue;
    }
    if (ch === quote) return { value, end: i + 1 };
    value += ch;
    i += 1;
  }
  return { value, end: i };
}

function readTemplate(source, start) {
  const parts = [];
  let buffer = "";
  let i = start + 1;
  while (i < source.length) {
    const ch = source[i];
    if (ch === "\\") {
      buffer += source[i + 1] ?? "";
      i += 2;
      continue;
    }
    if (ch === "`") {
      if (buffer) parts.push({ text: buffer });
      return { parts, end: i + 1 };
    }
    if (ch === "$" && source[i + 1] === "{") {
      if (buffer) parts.push({ text: buffer });
      buffer = "";
      const close = matchingBracket(source, i + 1);
      if (close === -1) return { parts, end: source.length };
      parts.push({ expression: source.slice(i + 2, close) });
      i = close + 1;
      continue;
    }
    buffer += ch;
    i += 1;
  }
  if (buffer) parts.push({ text: buffer });
  return { parts, end: i };
}

function readClassConstants(code) {
  const constants = new Map();
  const pattern =
    /\bconst\s+([A-Za-z_$][\w$]*)\s*(?::\s*string\s*)?=\s*(?:"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'|`((?:[^`\\]|\\.)*)`)/g;
  let match;
  while ((match = pattern.exec(code))) {
    const value = match[2] ?? match[3] ?? match[4] ?? "";
    constants.set(match[1], value.replace(/\\(.)/g, "$1"));
  }
  for (let pass = 0; pass < 4; pass += 1) {
    let changed = false;
    for (const [name, value] of constants) {
      const expanded = value.replace(/\$\{([A-Za-z_$][\w$]*)\}/g, (whole, ref) =>
        ref === name ? whole : (constants.get(ref) ?? whole),
      );
      if (expanded !== value) {
        constants.set(name, expanded);
        changed = true;
      }
    }
    if (!changed) break;
  }
  return constants;
}

function disabledCondition(condition) {
  const text = condition.trim();
  if (!/disabled/i.test(text)) return false;
  if (/^!/.test(text)) return false;
  return !/===?\s*false\b|\bfalse\s*===?/.test(text);
}

function classTokens(source, constants, disabled = false) {
  const text = source.trim();
  if (!text) return [];
  const ternary = findTopLevelTernary(text);
  if (ternary) {
    const condition = text.slice(0, ternary.question);
    return [
      ...classTokens(
        text.slice(ternary.question + 1, ternary.colon),
        constants,
        disabled || disabledCondition(condition),
      ),
      ...classTokens(text.slice(ternary.colon + 1), constants, disabled),
    ];
  }
  const andParts = splitTopLevel(text, (s, i) => (s.startsWith("&&", i) ? 2 : 0));
  if (andParts.length > 1) {
    let gated = disabled;
    const tokens = [];
    for (let index = 0; index < andParts.length; index += 1) {
      tokens.push(...classTokens(andParts[index], constants, gated));
      if (index < andParts.length - 1 && disabledCondition(andParts[index])) gated = true;
    }
    return tokens;
  }
  const orParts = splitTopLevel(text, (s, i) => (s.startsWith("||", i) ? 2 : 0));
  if (orParts.length > 1) {
    return orParts.flatMap((part) => classTokens(part, constants, disabled));
  }

  const tokens = [];
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    if (ch === '"' || ch === "'") {
      const { value, end } = readString(text, i);
      if (!disabled) tokens.push(...value.split(/\s+/).filter(Boolean));
      i = end;
    } else if (ch === "`") {
      const { parts, end } = readTemplate(text, i);
      for (const part of parts) {
        if (part.text !== undefined) {
          if (!disabled) tokens.push(...part.text.split(/\s+/).filter(Boolean));
        } else {
          tokens.push(...classTokens(part.expression, constants, disabled));
        }
      }
      i = end;
    } else if (ch === "(") {
      const close = matchingBracket(text, i);
      if (close === -1) i += 1;
      else {
        tokens.push(...classTokens(text.slice(i + 1, close), constants, disabled));
        i = close + 1;
      }
    } else if (/[A-Za-z_$]/.test(ch)) {
      let end = i + 1;
      while (end < text.length && /[\w$]/.test(text[end])) end += 1;
      const name = text.slice(i, end);
      let before = i - 1;
      while (before >= 0 && /\s/.test(text[before])) before -= 1;
      const isProperty = before >= 0 && text[before] === ".";
      let next = end;
      while (next < text.length && /\s/.test(text[next])) next += 1;
      if (!isProperty && CLASS_CALLS.has(name) && text[next] === "(") {
        const close = matchingBracket(text, next);
        if (close === -1) i = end;
        else {
          const args = splitTopLevel(text.slice(next + 1, close), (s, k) => (s[k] === "," ? 1 : 0));
          for (const arg of args) tokens.push(...classTokens(arg, constants, disabled));
          i = close + 1;
        }
      } else {
        const constant = constants.get(name);
        if (!isProperty && constant !== undefined && !disabled) {
          tokens.push(...constant.split(/\s+/).filter(Boolean));
        }
        i = end;
      }
    } else {
      i += 1;
    }
  }
  return tokens;
}

export function splitVariants(token) {
  const variants = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < token.length; i += 1) {
    const ch = token[i];
    if (ch === "[" || ch === "(") depth += 1;
    else if (ch === "]" || ch === ")") depth = Math.max(0, depth - 1);
    else if (ch === ":" && depth === 0) {
      variants.push(token.slice(start, i));
      start = i + 1;
    }
  }
  return { variants, base: token.slice(start) };
}

function transitionColorConflict(tokens) {
  if (!tokens.some((token) => splitVariants(token).base === "transition-colors")) return null;
  for (const token of tokens) {
    const { variants, base } = splitVariants(token);
    if (!STATE_UTILITY.test(base.replace(/^-/, ""))) continue;
    if (variants.some((variant) => /disabled/i.test(variant))) continue;
    return token;
  }
  return null;
}

export function colorTransitionConflicts(code) {
  const constants = readClassConstants(code);
  const groups = [];
  const callPattern = new RegExp(`\\b(?:${[...CLASS_CALLS].join("|")})\\s*\\(`, "g");
  let match;
  while ((match = callPattern.exec(code))) {
    const open = match.index + match[0].length - 1;
    const close = matchingBracket(code, open);
    if (close === -1) continue;
    const args = splitTopLevel(code.slice(open + 1, close), (s, i) => (s[i] === "," ? 1 : 0));
    groups.push(args.flatMap((arg) => classTokens(arg, constants)));
  }
  const attrPattern = /\bclassName\s*=\s*/g;
  while ((match = attrPattern.exec(code))) {
    let i = attrPattern.lastIndex;
    while (i < code.length && /\s/.test(code[i])) i += 1;
    if (code[i] === '"' || code[i] === "'") {
      const { value, end } = readString(code, i);
      groups.push(value.split(/\s+/).filter(Boolean));
      attrPattern.lastIndex = end;
    } else if (code[i] === "{") {
      const close = matchingBracket(code, i);
      if (close !== -1) {
        groups.push(classTokens(code.slice(i + 1, close), constants));
        attrPattern.lastIndex = close + 1;
      }
    }
  }
  return groups.map(transitionColorConflict).filter(Boolean);
}

/* Raw typography utilities ------------------------------------------------ *
 * `DESIGN.md` Typography is consumed through role utilities (`text-<role>`)
 * plus `font-sans` / `font-mono` for family choice. Named or arbitrary font
 * weights/families, leading, tracking, raw font sizes, arbitrary text lengths,
 * line-height modifiers on role utilities (`text-body-md/6`) and raw
 * typography arbitrary properties (`[font:...]` included) are rejected.
 * Exceptions: `leading-trim` is a text-box CSS property rather than a
 * line-height utility; color opacity utilities such as
 * `text-content-primary/80` are color, not size; and arbitrary text values
 * that are explicitly colors (`text-[color:...]`, `text-(color:...)`, raw
 * color literals) belong to the color contract, not size. Untyped arbitrary
 * text values such as `text-[var(--size)]` and `text-(--size)` are rejected
 * as sizes; write colors with an explicit `color:` hint. */
export const TYPOGRAPHY_ROLES = [
  "display-lg",
  "headline-xl",
  "headline-lg",
  "headline-md",
  "headline-sm",
  "body-lg",
  "body-md",
  "body-sm",
  "label-lg",
  "label-md",
  "label-sm",
  "caption",
  "code",
];
const RAW_FONT_UTILITY =
  /^(?:font-(?:thin|extralight|light|normal|medium|semibold|bold|extrabold|black)|font-\[.+\]|font-\(.+\))$/;
const RAW_TEXT_SIZE = /^text-(?:xs|sm|base|lg|xl|[2-9]xl)(?:\/\S+)?$/;
const ARBITRARY_TEXT_VALUE = /^text-\[([^\]]+)\](?:\/\S+)?$/;
const ARBITRARY_TEXT_PAREN = /^text-\((.+)\)(?:\/\S+)?$/;
const ROLE_TEXT_LINE_HEIGHT = new RegExp(`^text-(?:${TYPOGRAPHY_ROLES.join("|")})/\\S+$`);
const ARBITRARY_COLOR = /^(?:color:|#|(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb|color|color-mix)\()/i;
const RAW_TYPOGRAPHY_PROPERTY =
  /^\[(?:font|font-weight|font-family|font-size|line-height|letter-spacing):[^\]]+\]$/;

export function isRawTypography(base) {
  if (RAW_FONT_UTILITY.test(base)) return true;
  if (/^leading-.+$/.test(base) && base !== "leading-trim") return true;
  if (/^tracking-.+$/.test(base)) return true;
  if (RAW_TEXT_SIZE.test(base) || ROLE_TEXT_LINE_HEIGHT.test(base)) return true;
  const arbitraryText = base.match(ARBITRARY_TEXT_VALUE);
  if (arbitraryText && !ARBITRARY_COLOR.test(arbitraryText[1])) return true;
  const arbitraryParen = base.match(ARBITRARY_TEXT_PAREN);
  if (arbitraryParen && !ARBITRARY_COLOR.test(arbitraryParen[1])) return true;
  return RAW_TYPOGRAPHY_PROPERTY.test(base);
}

/**
 * Scan class-like text and return raw typography utility hits with positions.
 * `baseLine` is 1-based; `baseColumn` is the 0-based column where the first
 * line of `text` starts in the source. `seen` dedupes token hits per line
 * across calls (the ESLint rule shares one set for the file, matching the
 * previous checker's whole-file behaviour).
 */
export function extractRawTypographyTokens(text, baseLine = 1, baseColumn = 0, seen = new Set()) {
  const hits = [];
  const lines = text.split(/\r?\n/);
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const lineNo = baseLine + index;
    const columnOffset = index === 0 ? baseColumn : 0;
    for (const match of line.matchAll(/[^\s"'`]+/g)) {
      const piece = match[0];
      const leading = piece.match(/^[.(]+/)?.[0].length ?? 0;
      const token = piece.slice(leading).replace(/[,;:{}]+$/, "");
      if (!token) continue;
      const key = `${lineNo}:${token}`;
      if (seen.has(key)) continue;
      const base = splitVariants(token).base.replace(/^!|!$/g, "");
      if (!isRawTypography(base)) continue;
      seen.add(key);
      const start = match.index + leading;
      hits.push({
        token,
        line: lineNo,
        column: columnOffset + start,
        endColumn: columnOffset + start + token.length,
      });
    }
  }
  return hits;
}

/* Inline style object literals -------------------------------------------- */
export const INLINE_TYPOGRAPHY_KEYS = new Set([
  "font",
  "fontFamily",
  "fontSize",
  "fontWeight",
  "lineHeight",
  "letterSpacing",
]);
export const CSS_WIDE_KEYWORD = /^(?:inherit|initial|unset|revert|revert-layer)$/i;
export const CSS_VAR_VALUE = /^var\(/i;
