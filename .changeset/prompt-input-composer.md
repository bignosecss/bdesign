---
"@pterosaurscannotfly/bdesign": minor
"@pterosaurscannotfly/bdesign-react": minor
---

Redesign `PromptInput` as a single rounded composer shell (`rounded-2xl`, `border-border-control`,
`surface-default`) around a native auto-growing `<textarea>`: text is 16/24 below `sm` and 14/20
from `sm`, height is 56px on mobile / 48px on desktop up to a 208px cap with internal scroll,
`field-sizing-content` grows the field with a `scrollHeight` fallback for older browsers, and the
focus ring sits on the shell. Attachments stay as compact removable Chips inside the shell above
the textarea, and attachments alone are now sendable; the remove target reaches 24px on coarse
pointers. The footer pins one 40px filled `IconButton` on the right and swaps Send for Stop while
generating; the button disables on empty drafts, keeps textarea focus after pointer activation,
and restores focus with `preventScroll` after submit. Enter submits sendable drafts when idle and
not composing, Shift+Enter inserts a newline, Cmd/Ctrl+Enter submits only while idle, and IME,
touch keyboards and Escape are not hijacked.

Add optional `toolbar`, `error`, `disabled` and `keyboardHint` props (with an English default
hint wired through `aria-describedby`); errors render below the shell with `role="alert"` and set
`aria-invalid` and `border-error-base`, while disabled marks the shell `data-disabled` and fades
it to `opacity-50`. Docs metadata, en/zh overlays, accessibility notes, composer vocabulary,
demos, e2e coverage and the Chat visual baselines follow the new shell.
