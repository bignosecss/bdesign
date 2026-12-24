---
"@bignosecss/bdesign-react": minor
---

Replace the Radix-style `asChild` API and local composition helpers with Base UI's native `render`
prop, and upgrade from `@base-ui-components/react` to `@base-ui/react` `^1.10.0`. Dialog, Menu and
HoverCard triggers now accept `render` directly; `Button` and `IconButton` support both element and
function `render` targets and merge props, classes, styles, events and refs into the rendered
element. References are now ordinary React 19 props, so `forwardRef` wrappers are removed.

This is a breaking API change. Replace `<Button asChild><Link href="/settings">设置</Link></Button>`
with `<Button render={<Link href="/settings" />}>设置</Button>`, and apply the same translation to
`IconButton`, `Dialog.Trigger`, `Dialog.Close`, `Menu.Trigger` and `HoverCard.Trigger`. Consumers
must use React and React DOM 19 or newer.
