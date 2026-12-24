# @bignosecss/bdesign-react

Role-based React components for bdesign, built on Base UI. Components expose `variant`, `size`,
`tone` and `state` roles instead of raw color or spacing props. React and React DOM 19 or later are
required.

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

See the [documentation](https://bdesign.bignose.xyz/) for every component, its props and
accessibility notes.

## Composition

Pass `render` to replace a component's default element while keeping its props, classes, events
and refs merged into the result. `ref` is a normal React 19 prop throughout the package.

```tsx
import { Button, Dialog } from "@bignosecss/bdesign-react";

export function SettingsDialogTrigger() {
  return (
    <Dialog>
      <Dialog.Trigger render={<Button variant="tonal" />}>打开设置</Dialog.Trigger>
      <Button render={<a href="/settings" />} variant="text">
        设置
      </Button>
    </Dialog>
  );
}
```

`Button` and `IconButton` also accept a function that receives the merged element props and state.
Base UI wrappers forward the same element-or-function `render` prop to their primitives.

The package is released from the
[bdesign repository](https://github.com/bignosecss/bdesign) and is not yet published to npm.
