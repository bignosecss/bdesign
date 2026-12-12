---
"@bignosecss/bdesign": patch
"@bignosecss/bdesign-react": patch
---

Fix janky overlay enter and exit animations.

Tailwind v4 compiles `scale-*` and `translate-*` to the individual `scale` and
`translate` CSS properties, but Menu, Select, Dialog and Toast transitioned
`transform` instead. The geometry therefore snapped into place in a single
frame while only opacity faded. Transition the properties that actually change
so overlays scale and slide smoothly on enter and exit.
