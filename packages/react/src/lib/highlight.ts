/**
 * Lazy Shiki syntax highlighting shared by CodeBlock and Markdown.
 *
 * The highlighter is created on first use and cached for the page lifetime so
 * the base component bundle never pulls in grammars or the regex engine.
 * The CSS-variables theme emits `var(--shiki-*)` colors that rich-content.css
 * maps onto semantic bdesign tokens, so light and dark themes switch without
 * re-tokenizing. Any load or grammar failure resolves to null and callers
 * render plain code instead.
 */
import type { HighlighterCore } from "shiki/core";

export type HighlightToken = {
  content: string;
  color?: string;
};

export type HighlightedLines = HighlightToken[][];

const THEME_NAME = "bdesign-tokens";
const PLAIN_LANGUAGES = new Set(["", "text", "txt", "plain", "plaintext"]);

let highlighterPromise: Promise<HighlighterCore | null> | null = null;

async function createHighlighter(): Promise<HighlighterCore | null> {
  try {
    const [
      { createHighlighterCore, createCssVariablesTheme },
      { createJavaScriptRegexEngine },
      ...languageModules
    ] = await Promise.all([
      import("shiki/core"),
      import("shiki/engine/javascript"),
      import("shiki/dist/langs/typescript.mjs"),
      import("shiki/dist/langs/tsx.mjs"),
      import("shiki/dist/langs/javascript.mjs"),
      import("shiki/dist/langs/jsx.mjs"),
      import("shiki/dist/langs/json.mjs"),
      import("shiki/dist/langs/bash.mjs"),
      import("shiki/dist/langs/css.mjs"),
      import("shiki/dist/langs/html.mjs"),
      import("shiki/dist/langs/markdown.mjs"),
      import("shiki/dist/langs/python.mjs"),
      import("shiki/dist/langs/yaml.mjs"),
      import("shiki/dist/langs/diff.mjs"),
      import("shiki/dist/langs/sql.mjs"),
      import("shiki/dist/langs/rust.mjs"),
      import("shiki/dist/langs/go.mjs"),
    ]);
    const theme = createCssVariablesTheme({
      name: THEME_NAME,
      variablePrefix: "--shiki-",
    });
    return await createHighlighterCore({
      themes: [theme],
      langs: languageModules.map((module) => module.default),
      engine: createJavaScriptRegexEngine(),
    });
  } catch {
    return null;
  }
}

function getHighlighter(): Promise<HighlighterCore | null> {
  highlighterPromise ??= createHighlighter();
  return highlighterPromise;
}

/** True for labels that intentionally render without token colors. */
export function isPlainLanguage(language: string): boolean {
  return PLAIN_LANGUAGES.has(language.trim().toLowerCase());
}

/**
 * Tokenize code with the lazy Shiki highlighter. Resolves to null for plain
 * labels, unknown languages, or any highlighter failure so callers can keep
 * the plain code rendering.
 */
export async function highlightCode(
  code: string,
  language: string,
): Promise<HighlightedLines | null> {
  const normalized = language.trim().toLowerCase();
  if (isPlainLanguage(normalized) || !code) return null;
  const highlighter = await getHighlighter();
  if (!highlighter) return null;
  try {
    const { tokens } = highlighter.codeToTokens(code, {
      lang: normalized,
      theme: THEME_NAME,
    });
    return tokens.map((line) =>
      line.map((token) => ({ content: token.content, color: token.color })),
    );
  } catch {
    return null;
  }
}
