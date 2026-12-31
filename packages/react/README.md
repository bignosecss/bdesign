# @pterosaurscannotfly/bdesign-react

Role-based React components for bdesign, built on Base UI. Components expose `variant`, `size`,
`tone` and `state` roles instead of raw color or spacing props. React and React DOM 19 or later are
required.

Install the compiled package from npm; `@pterosaurscannotfly/bdesign` (tokens) installs as its dependency:

```bash
pnpm add @pterosaurscannotfly/bdesign-react
```

```tsx
import "@pterosaurscannotfly/bdesign-react/styles.css";
import { Button, Field, Input } from "@pterosaurscannotfly/bdesign-react";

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
required. `CodeBlock` highlights code on demand with Shiki, and `Markdown` renders KaTeX math and
Mermaid diagrams; unclosed streaming math blocks and fences stay as pending plain text/code until
the closing delimiter arrives, so partial chunks never make the rich renderers flicker. Their
styles, fonts and token colors ship in `styles.css` and use semantic tokens.

## Composition

Pass `render` to replace a component's default element while keeping its props, classes, events
and refs merged into the result. `ref` is a normal React 19 prop throughout the package.

```tsx
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from "@pterosaurscannotfly/bdesign-react";

export function SettingsDialog() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="tonal" />}>打开设置</DialogTrigger>
      <DialogContent>
        <DialogTitle>设置</DialogTitle>
        <DialogDescription>选择要更新的项目。</DialogDescription>
        <DialogFooter>
          <Button render={<a href="/settings" />} variant="text">
            设置
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

`Button` and `IconButton` also accept a function that receives the merged element props and state.
Base UI wrappers forward the same element-or-function `render` prop to their primitives.

## API shape

Components use flat named exports only: the root is the bare component name and each part is
`NamePart` (`Dialog`, `DialogTrigger`, `DialogContent`, `Menu`, `MenuTrigger`, `MenuItem`, …).
Hooks are flat named exports too (`useToast`). Dotted namespace objects and legacy `*Root`
aliases were removed without compatibility aliases in D48.

## Source via the shadcn CLI

Projects with React 19, Tailwind v4 and an initialized shadcn setup can copy component source into
their own tree instead. Configure the `@bdesign` namespace in `components.json` (or run
`pnpm dlx shadcn@latest registry add @bdesign=https://bdesign.bignose.xyz/r/{name}.json`), then add
a component by slug:

```bash
pnpm dlx shadcn@latest add @bdesign/button
```

The CLI installs `@pterosaurscannotfly/bdesign`, injects the token CSS imports and shared styles into your
CSS, and writes editable source into your `components.json` aliases (default
`@/components/ui/<slug>.tsx`). Tokens stay an npm dependency and are never copied.

See the [documentation](https://bdesign.bignose.xyz/) for every component, its props and
accessibility notes, and [Getting Started](https://bdesign.bignose.xyz/docs/getting-started/#cli-install)
for the registry prerequisites. The package is published to npm from the
[bdesign repository](https://github.com/bignosecss/bdesign) and shares its version with
`@pterosaurscannotfly/bdesign` through Changesets.
