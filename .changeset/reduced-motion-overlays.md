---
"@bignosecss/bdesign": patch
"@bignosecss/bdesign-react": patch
---

Honour `prefers-reduced-motion: reduce` in Menu, Select, Dialog and Toast.

Under reduced motion the overlays now skip their scale/translate/opacity transitions and render
the final state immediately. Normal motion is unchanged. Playwright now samples computed styles
every frame so both behaviours stay covered.
