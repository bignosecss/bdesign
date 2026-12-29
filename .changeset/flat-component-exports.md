---
"@pterosaurscannotfly/bdesign-react": minor
---

Replace namespace component exports with flat named exports (DECISIONS D48), with no compatibility aliases:

- Dialog: `Dialog` (root), `DialogTrigger`, `DialogBackdrop`, `DialogContent`, `DialogTitle`, `DialogDescription`, `DialogClose`, `DialogFooter`; removed `DialogRoot` and `Dialog.*`.
- Menu: `Menu` (root), `MenuTrigger`, `MenuContent`, `MenuItem`, `MenuGroup`, `MenuGroupLabel`, `MenuRadioGroup`, `MenuRadioItem`, `MenuRadioItemIndicator`, `MenuSeparator`; removed `MenuRoot` and `Menu.*`.
- Select: `Select` (root), `SelectTrigger`, `SelectContent`, `SelectItem`, `SelectItemText`, `SelectItemIndicator`, `SelectGroup`, `SelectGroupLabel`; removed `SelectRoot` and `Select.*`.
- HoverCard: `HoverCard` (root), `HoverCardTrigger`, `HoverCardContent`; removed `HoverCardRoot`, `HoverCardRootProps` (`HoverCardProps` replaces it) and `HoverCard.*`.
- Tabs: `Tabs` (root), `TabsList`, `TabsTrigger`, `TabsContent`, `TabsIndicator`; removed `TabsRoot`, `TabsTab`, `TabsRootProps` (`TabsProps` replaces it) and `Tabs.*`.
- Toast: `ToastProvider`, `ToastAction`, `useToast`; removed the `Toast` namespace (`Toast.Provider`, `Toast.Action`, `Toast.useToast`) and retyped props as `ToastProviderProps` / `ToastActionProps`.

Part props types follow the flat names; `meta.parts`, docs content, demos, tests, README examples and generated docs/registry files were migrated. `check-components`, the `bdesign/no-legacy-namespace-api` ESLint rule and docs/registry checks now reject namespace construction and legacy usage in active files.
