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

See the [documentation](https://bignosecss.github.io/bdesign/) for every component, its props and
accessibility notes.

The package is released from the
[bdesign repository](https://github.com/bignosecss/bdesign) and is not yet published to npm.
