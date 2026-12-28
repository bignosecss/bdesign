/** ESLint source helpers shared by the bdesign rules. */

/** Replace comment text with spaces so offsets and line numbers stay intact. */
export function maskComments(sourceCode) {
  const text = sourceCode.getText();
  const chars = text.split("");
  for (const comment of sourceCode.getAllComments()) {
    const start = comment.range?.[0] ?? sourceCode.getIndexFromLoc(comment.loc.start);
    const end = comment.range?.[1] ?? sourceCode.getIndexFromLoc(comment.loc.end);
    for (let index = start; index < end; index += 1) {
      if (chars[index] !== "\n" && chars[index] !== "\r") chars[index] = " ";
    }
  }
  return chars.join("");
}

/** ESLint `loc` descriptor for a source index range. */
export function locFromRange(sourceCode, start, end) {
  return {
    start: sourceCode.getLocFromIndex(start),
    end: sourceCode.getLocFromIndex(end),
  };
}

/** Find a class token in code, preferring token boundaries over substring matches. */
export function findClassTokenIndex(code, token) {
  let from = 0;
  while (from <= code.length) {
    const index = code.indexOf(token, from);
    if (index === -1) return -1;
    const before = index === 0 ? "" : code[index - 1];
    const after = index + token.length >= code.length ? "" : code[index + token.length];
    const boundaryBefore = index === 0 || /[\s"'`({,=}]/.test(before);
    const boundaryAfter = index + token.length === code.length || /[\s"'`)};$]/.test(after);
    if (boundaryBefore && boundaryAfter) return index;
    from = index + 1;
  }
  return -1;
}
