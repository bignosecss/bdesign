import { createHighlighter, type Highlighter } from "shiki";

let highlighterPromise: Promise<Highlighter> | undefined;

function getHighlighter() {
  highlighterPromise ??= createHighlighter({
    themes: ["github-light", "github-dark"],
    langs: ["tsx", "css", "bash", "json"],
  });
  return highlighterPromise;
}

/** Build-time syntax highlighting. Dual themes are emitted as CSS variables. */
export async function highlight(code: string, lang: "tsx" | "css" | "bash" | "json" = "tsx") {
  const highlighter = await getHighlighter();
  return highlighter.codeToHtml(code, {
    lang,
    themes: { light: "github-light", dark: "github-dark" },
    defaultColor: false,
  });
}
