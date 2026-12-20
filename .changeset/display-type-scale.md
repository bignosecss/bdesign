---
"@bignosecss/bdesign": minor
"@bignosecss/bdesign-react": minor
---

Add `display-lg` (48/56) and `headline-xl` (32/40) typography tokens and the `decoration.grid` color role to `DESIGN.md`, generated into `styles.css`, `tailwind.css`, `tokens.json` and `tokens.d.ts`. `Heading` exposes the type steps as `size="display"` and `size="xl"`; existing sizes keep their values and defaults. The React `cn` helper now registers every generated typography utility in the font-size group so a text color class no longer drops a heading or body size. The docs site adds a shared header and footer with a geometric wordmark, version pill, search capsule, GitHub link and mobile navigation dialog.
