# @pterosaurscannotfly/bdesign

Semantic design tokens for bdesign, generated from [`DESIGN.md`](../../DESIGN.md).

The package ships `styles.css`, `tailwind.css`, `tokens.json` and `tokens.d.ts`. See the
[documentation](https://bdesign.bignose.xyz/) for token roles and usage.

Install from npm; it is also installed automatically as a dependency of
`@pterosaurscannotfly/bdesign-react` and by the shadcn CLI registry items:

```bash
pnpm add @pterosaurscannotfly/bdesign
```

```ts
import "@pterosaurscannotfly/bdesign/styles.css";
import tokens from "@pterosaurscannotfly/bdesign/tokens.json";
```

Every semantic role is a CSS custom property on `:root` for light mode; adding the `dark` class to
the root `<html>` element switches the roles to their dark values. Component tokens reference role
variables and follow when `dark` is on that root element.

Tailwind users can import `@pterosaurscannotfly/bdesign/tailwind.css` after `@import "tailwindcss"`.

The package is published to npm from the
[bdesign repository](https://github.com/bignosecss/bdesign) and shares its version with
`@pterosaurscannotfly/bdesign-react` through Changesets. It is the single token source for both the compiled
React package and the `@bdesign` shadcn registry, which imports its CSS instead of copying a
snapshot.
