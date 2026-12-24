# @bignosecss/bdesign-react

Role-based React components for bdesign, built on Base UI. Components expose `variant`, `size`,
`tone` and `state` roles instead of raw color or spacing props. React and React DOM 19 or later are
required.

Install the compiled package from npm; `@bignosecss/bdesign` (tokens) installs as its dependency:

```bash
pnpm add @bignosecss/bdesign-react
```

```tsx
import "@bignosecss/bdesign-react/styles.css";
import { Button, Field, Input } from "@bignosecss/bdesign-react";

export function SaveForm() {
  return (
    <form>
      <Field label="Project name">
        <Input placeholder="Mobile redesign" />
      </Field>
      <Button variant="filled">Save</Button>
    </form>
  );
}
```

The compiled `styles.css` includes the token layer and component utilities, so Tailwind is not
required.

## Source via the shadcn CLI

Projects with React 19, Tailwind v4 and an initialized shadcn setup can copy component source into
their own tree instead. Configure the `@bdesign` namespace in `components.json` (or run
`pnpm dlx shadcn@latest registry add @bdesign=https://bdesign.bignose.xyz/r/{name}.json`), then add
a component by slug:

```bash
pnpm dlx shadcn@latest add @bdesign/button
```

The CLI installs `@bignosecss/bdesign`, injects the token CSS imports and shared styles into your
CSS, and writes editable source into your `components.json` aliases (default
`@/components/ui/<slug>.tsx`). Tokens stay an npm dependency and are never copied.

See the [documentation](https://bdesign.bignose.xyz/) for every component, its props and
accessibility notes, and [Getting Started](https://bdesign.bignose.xyz/docs/getting-started/#cli-install)
for the registry prerequisites. The package is published to npm from the
[bdesign repository](https://github.com/bignosecss/bdesign) and shares its version with
`@bignosecss/bdesign` through Changesets.
