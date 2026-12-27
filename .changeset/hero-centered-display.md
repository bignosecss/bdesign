---
"@pterosaurscannotfly/bdesign": minor
"@pterosaurscannotfly/bdesign-react": patch
---

Widen the landing hero display role and refine the docs home hero and primary navigation:

- `typography.display-lg` is now 64/68 at 700 with Latin-only −0.03em tracking; the React stylesheet
  resets it under `:lang(zh)` so CJK tracking stays 0.
- The docs home hero drops the paper grid for a clean canvas: a filled pill eyebrow, an ink-only
  single-line title, a one-sentence description and the filled/tonal action pair, using
  `text-headline-xl` below `sm` and `text-display-lg` from `sm`.
- Desktop primary navigation follows `content.navigation` at rest and `content.primary` on
  hover/active with no hover fill.
- Foundations typography rows stack label, metrics and sample so large samples never overflow
  narrow viewports; Heading size copy, tokens and landing visual baselines follow the new role.
