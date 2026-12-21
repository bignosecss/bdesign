---
"@bignosecss/bdesign": minor
---

Replace `spacing.page-max-width` with `spacing.content-max-width` (`48rem`) in `DESIGN.md` and the generated token outputs. The docs site now uses a full-bleed shell with a centered reading column and a scoped breakout for wide content. Consumers of `--spacing-page-max-width` must switch to `--spacing-content-max-width`.
