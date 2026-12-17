# Decisions

Status: active. Last reviewed: 2026-12-17. Revisit a record when the code contradicts it or its
recorded cost stops being acceptable; supersede with a new dated entry instead of rewriting history.

This file records implementation decisions that are not obvious from `DESIGN.md`, the code or git
history.

## D1 — Two published packages plus a docs app

- **Choice:** `packages/tokens`, `packages/react`, `apps/docs`.
- **Alternative:** a single package that exports tokens and React.
- **Reason:** the token layer must be usable outside React; the component layer can then evolve
  independently; docs is a consumer, not a library.
- **Cost:** one more workspace; solved by releasing both packages at one version.

## D2 — Tailwind authoring, compiled distribution

- **Choice:** write components with `cva` + Tailwind v4 and compile `dist/styles.css` at build time.
- **Reason:** fast authoring, and consumers do not need a Tailwind setup.
- **Cost:** an extra CSS build step. Components can still take a `className` for local overrides.

## D3 — Base UI for complex components

- **Choice:** `@base-ui-components/react` for Dialog, Menu, Tabs, Select and Toast, wrapped in
  bdesign's own API.
- **Reason:** focus management, roving tabindex, typeahead and live regions are expensive to get
  right and cheap to build on.
- **Cost:** a third-party dependency. Consumers never import it directly.

## D4 — Next.js App Router, static export, GitHub Pages

- **Choice:** `output: "export"`, `basePath: "/bdesign"`, Pagefind for search, GitHub Pages for
  hosting.
- **Reason:** portable static output, no server, zero-cost hosting.
- **Cost:** no server-side search or dynamic API; the project page needs a base path.

## D5 — Registry and metadata drive the docs

- **Choice:** component pages are generated from `meta.json`, demo sources and TypeScript types.
- **Reason:** documentation cannot drift from the implementation; adding a component means adding
  one directory.
- **Cost:** a registry generator and a component contract checker.

## D6 — DESIGN.md is the only token source

- **Choice:** `DESIGN.md` holds markdown prose and YAML tokens; the build emits CSS, JSON and
  types.
- **Reason:** values, usage and rationale live together, so an agent cannot pick a token without
  seeing when not to use it.
- **Cost:** a custom generator. The output is deterministic and checked.

## D7 — Changesets fixed group

- **Choice:** `@bignosecss/bdesign` and `@bignosecss/bdesign-react` share a version.
- **Reason:** tokens and components must be upgraded together.
- **Cost:** a change in either package bumps both.

## D8 — sRGB hex authored, OKLCH emitted

**Choice.** `DESIGN.md` authors colors as hex, which the DESIGN.md specification recommends as the
default. `build.mjs` emits OKLCH and asserts every value round-trips to the authored hex exactly.

**Reason.** The authored values stay reviewable and portable; the stylesheet gets wide-gamut
OKLCH. Round-tripping is checked rather than assumed.

## D9 — Freshness is checked without git

**Choice.** `check.mjs` regenerates every file in memory and compares it with disk, instead of
running `git diff --exit-code`.

**Reason.** The gate works in any checkout, including a tarball or CI without a full history.

## D10 — `content.tertiary` is restricted to page/default

**Choice.** Light `#697274`, dark `#8d9698`; the checker only tests it on `surface.page` and
`surface.default`.

**Reason.** In light mode it falls below 4.5:1 on every raised step (3.83–4.24:1); in dark mode it
falls below 4.5:1 on `surface.raised-highest` and `surface.muted` (4.09:1). The role stays useful
for timestamps and table units without shipping an inaccessible token.

## D11 — Generated files are committed

**Choice.** `packages/tokens/src/*` is committed; Prettier and ESLint skip it.

**Reason.** Consumers on a git tag must not need the token toolchain, and formatting a generated
file would break the freshness check for an unrelated reason.

## D12 — Scalar Tailwind theme values are inlined literally

**Choice.** Colors map through `var()` so light/dark switching works; radius, type, shadow and
easing are emitted as literal values in the Tailwind bridge.

**Reason.** It avoids a self-referential `--radius-sm: var(--radius-sm)` in `@theme inline`.

## D13 — `asChild` is translated to Base UI's `render`

Base UI does not use Radix's `asChild`; it exposes a `render` prop that merges props and ref into
an element. bdesign keeps `asChild` on its own wrappers and translates it in
`src/lib/as-child.ts`, so consumers see one composition API.

Verified parts in `@base-ui-components/react@1.0.0-rc.0`:

- `Dialog.{Root,Trigger,Portal,Backdrop,Popup,Title,Description,Close}`
- `Menu.{Root,Trigger,Portal,Positioner,Popup,Item,Group,GroupLabel,Separator}`
- `Tabs.{Root,List,Tab,Panel,Indicator}`
- `Select.{Root,Trigger,Value,Icon,Portal,Positioner,Popup,Item,ItemText,ItemIndicator,Group,
GroupLabel}`
- `Toast.{Provider,Root,Title,Description,Close,Action}`

## D14 — Toast's hook lives on the namespace

`useToastManager` is exported by `@base-ui-components/react/toast` only as a property of the
`Toast` namespace, not as a named export of the subpath. `Toast.useToast` is therefore
`Primitive.useToastManager`. A named import would type-check against the `.d.ts` and be
`undefined` at runtime.

## D15 — Field uses context, not `cloneElement`

**Context.** Cloning the child control works in a client tree but fails during React Server
Component prerender, where a client component receives the child as a client reference without
`props`.

**Choice.** `Field` provides `{id, describedBy, invalid, required}` through `FieldContext`; `Input`
and `Textarea` read it with `useFieldControl()`.

**Consequence.** `Field` owns the control id. A consumer that sets `id` on the control must pass the
same id to `Field`.

## D16 — Select values are strings

`Select.Value` receives the selected value. bdesign renders `String(value)` (or the placeholder),
so option values must be strings. This is recorded in `Select.meta.json`.

## D17 — Visual baselines are macOS

Playwright screenshots depend on font rendering. The `visual` CI job runs on `macos-latest` and
uses the system Chrome channel, matching how the committed baselines were produced.

## D18 — The token schema follows the DESIGN.md specification

**Choice.** `DESIGN.md` uses the exact schema keys: `colors`, `typography`, `spacing`, `rounded`,
`motion`, `components`, plus `version`, `name`, `description` and `omitted`. Unknown top-level keys
are rejected by `parseDesign`. `radius` is therefore `rounded`, and the motion tokens are
purpose-named objects with `duration`, `delay` and `timingFunction`.

**No alias layer.** Every token has one canonical name. No legacy aliases are emitted, and the
docs have no migration page.

**Elevation.** The specification has no shadow token type. `elevation-sm` and `elevation-overlay`
are component tokens with a `boxShadow` value; the specification accepts unknown component
properties with a warning. Components consume them through `--elevation-*-shadow`, and the
Tailwind bridge exposes `shadow-sm` and `shadow-overlay`.

**Mode-scoped component references.** A component token has one definition, but its color differs
by mode. Component references therefore point at the light schema path
(`{colors.light.accent.base}`); the generated CSS points at the mode-agnostic role variable
(`var(--accent-base)`), so the same component token resolves correctly in light and dark.

**Official linter.** `@google/design.md@0.5.0` runs in `pnpm check` through
`scripts/lint-design.mjs`. Errors fail the gate; warnings do not. The two warning rules are
`orphaned-tokens` (the alpha rule does not understand mode groups, so it reports dark roles and
roles not referenced by a component) and `broken-ref` for the documented `boxShadow` extension.
Treat a new warning rule or a jump in count as a prompt to inspect the lint summary; do not record
the running count here, because it changes with `DESIGN.md`. `pnpm check` also runs the project's
own stricter checks (parity, contrast, prose coverage, freshness).

**Voice & Content Strategy.** Written rather than omitted: tone, capitalization, terminology,
button labels, empty/error states, and date/number conventions.

## D19 — GitHub Pages is enabled on the public repository

The repository is public, which allows Pages without a paid plan. Pages is configured with
`build_type: workflow`; `.github/workflows/pages.yml` builds the static export and deploys it. The
site is served at <https://bignosecss.github.io/bdesign/>.

## D20 — No Turborepo (yet)

**Choice.** pnpm workspaces and package scripts are the only build orchestration; there is no task
runner. Layout primitives such as `Box`/`Stack`/`Inline` stay out of scope (see `DESIGN.md` Layout).

**Reason.** Three workspace packages and a fast `pnpm build` do not justify another tool.

**Revisit trigger.** Add a task runner only if `pnpm build` becomes slow enough to disrupt the edit
loop, or a third consumer package needs shared pipelines.
