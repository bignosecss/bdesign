---
"@bignosecss/bdesign": patch
"@bignosecss/bdesign-react": patch
---

Make `Toast.Provider`'s `limit` prop cap visible, interactive toasts for every toast type: adding
more than `limit` toasts closes the oldest ones instead of leaving them rendered but inert, and
replaced toasts still run their `onClose` and `onRemove` callbacks. The Basic demo gains a
`连续显示 5 条` button, and unit and Playwright tests cover oldest-first replacement, close-button
hover and pre-effect hiding.
