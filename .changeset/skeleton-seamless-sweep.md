---
"@bignosecss/bdesign": patch
"@bignosecss/bdesign-react": patch
---

Make the Skeleton sweep loop seamless: the `skeleton` motion token now uses `linear` timing,
the band is a narrower symmetric `surface.muted` sweep over a 300% gradient tile, and the
keyframes travel exactly one tile per loop. Previously `ease-in-out` timing and a 200%
background-position travel made the second pass stall mid-bar and snap off at the loop seam.
