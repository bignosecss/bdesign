/**
 * Raw color classifier shared by the bdesign ESLint plugin and the docs CSS
 * scan. Source and CSS must consume semantic or component tokens instead of
 * literal colors (DESIGN.md Colors).
 */
export const RAW_COLOR = /(#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(|\boklch\()/i;

/** Return every raw color match with its source index. */
export function rawColorMatches(code) {
  const pattern = new RegExp(RAW_COLOR.source, "gi");
  return [...code.matchAll(pattern)].map((match) => ({
    match: match[0],
    index: match.index ?? 0,
  }));
}
