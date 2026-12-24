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
  const html = await highlighter.codeToHtml(code, {
    lang,
    themes: { light: "github-light", dark: "github-dark" },
    defaultColor: false,
  });
  // Shiki omits the language class, so keep it on the pre for the Markdown converter.
  const tagged = html.replace('<pre class="shiki', `<pre data-md-lang="${lang}" class="shiki`);
  if (!tagged.includes(`data-md-lang="${lang}"`)) {
    throw new Error(`highlight: unexpected Shiki markup for ${lang}`);
  }
  return tagged;
}
