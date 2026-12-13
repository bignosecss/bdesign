---
"@bignosecss/bdesign": minor
---

Add motion tokens for agent chat interfaces: `stream-in`, `swap-out`, `swap-in`,
`panel` and `spin`. `stream-in` is a 600ms block-level opacity fade with
`ease-out`, matching how T3 Code reveals a newly inserted markdown block. The
tokens are documented in DESIGN.md and generated into `styles.css`,
`tailwind.css`, `tokens.json` and `tokens.d.ts`.
