---
"@pterosaurscannotfly/bdesign": minor
"@pterosaurscannotfly/bdesign-react": minor
---

Add the semantic color token `content.navigation` (`--content-navigation`, Tailwind
`text-content-navigation`) for resting navigation and tab-like interactive labels. It meets WCAG AA on
every light and dark surface (`surface.page`, `surface.default`, `surface.raised`,
`surface.raised-high`, `surface.raised-highest`, `surface.muted`), with hover and active states
moving to `content.primary`. The docs table of contents uses it for resting navigation labels, and
the docs color foundation contrast matrix and token tests cover the new role in both modes.
