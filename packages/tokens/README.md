# @bignosecss/bdesign

Semantic design tokens for bdesign, generated from [`DESIGN.md`](../../DESIGN.md).

The package ships `styles.css`, `tailwind.css`, `tokens.json` and `tokens.d.ts`. See the
[documentation](https://bignosecss.github.io/bdesign/) for token roles and usage.

```ts
import "@bignosecss/bdesign/styles.css";
import tokens from "@bignosecss/bdesign/tokens.json";
```

Every semantic role is a CSS custom property on `:root` for light mode; adding the `dark` class to
the root `<html>` element switches the roles to their dark values. Component tokens reference role
variables and follow when `dark` is on that root element.

Tailwind users can import `@bignosecss/bdesign/tailwind.css` after `@import "tailwindcss"`.

The package is released from the
[bdesign repository](https://github.com/bignosecss/bdesign) and is not yet published to npm.
