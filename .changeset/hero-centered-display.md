---
"@pterosaurscannotfly/bdesign": minor
"@pterosaurscannotfly/bdesign-react": patch
---

Widen the landing hero display role and center the docs home hero:

- `typography.display-lg` is now 64/68 at 700 with Latin-only −0.03em tracking; the React stylesheet
  resets it under `:lang(zh)` so CJK tracking stays 0.
- The docs home hero centers its version link, display title, one-sentence description and
  primary/secondary actions over the paper grid, using `text-headline-xl` below `sm` and
  `text-display-lg` from `sm`.
- Foundations typography rows stack label, metrics and sample so large samples never overflow
  narrow viewports; Heading size copy, tokens and landing visual baselines follow the new role.
