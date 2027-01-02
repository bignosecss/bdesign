# Decisions

Status: active. Last reviewed: 2027-01-02. Revisit a record when the code contradicts it or its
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

## D4 — Next.js App Router, static export, nginx serving

- **Choice:** `output: "export"` at the root, Pagefind for search, static files served by nginx on
  `seoul-derp`.
- **Reason:** portable static output with no Node runtime in production.
- **Cost:** no server-side search or dynamic API; deployment is a static upload.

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

- **Choice:** `@pterosaurscannotfly/bdesign` and `@pterosaurscannotfly/bdesign-react` share a version.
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

## D17 — Visual baselines are macOS, keyed by macOS major version (superseded by D53)

**Superseded by D53 (2026-12-31).** Baselines now run on pinned Linux Chromium; retained as history.

Playwright screenshots depend on font rendering. The `visual` CI job runs on `macos-latest` and
uses the system Chrome channel, matching how the committed baselines were produced.

macOS 26 and 27 ship slightly different system font metrics (PingFang SC and SF Pro advance
widths differ by 1–2%), so a line sitting at a wrap boundary can break one character earlier or
later on the CI runner than on a newer developer Mac — seen on the skeleton page and the mobile
landing page. `playwright.config.ts` therefore includes the macOS major version in the snapshot
path (`*-chrome-darwin26.png`, `*-chrome-darwin27.png`): the runner compares against the set
generated on the runner, and each developer machine compares against its own set. Regenerate your
machine's set with `--update-snapshots=all`; when `macos-latest` moves to a new major, generate
that set on the runner once.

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

## D19 — Canonical docs site is `bdesign.bignose.xyz` on `seoul-derp`

The static export is served at <https://bdesign.bignose.xyz/> from `seoul-derp` (nginx static
root `/var/www/bdesign`, Let's Encrypt via `acme.sh` webroot `/var/www/letsencrypt`, systemd
`nginx`). The build runs at the root, so metadata, sitemap, Pagefind and redirects resolve at the
apex. GitHub Pages is not used. `pnpm deploy:docs` builds the export, streams it over SSH into a
staging directory under `/var/www`, swaps it into `/var/www/bdesign` and checks the live URL.

## D20 — No Turborepo (yet)

**Choice.** pnpm workspaces and package scripts are the only build orchestration; there is no task
runner. Layout primitives such as `Box`/`Stack`/`Inline` stay out of scope (see `DESIGN.md` Layout).

**Reason.** Three workspace packages and a fast `pnpm build` do not justify another tool.

**Revisit trigger.** Add a task runner only if `pnpm build` becomes slow enough to disrupt the edit
loop, or a third consumer package needs shared pipelines.

## D21 — Two route-group shells and the `/docs` namespace

- **Choice:** `app/(marketing)/` renders the `/` landing page with its own header, `<main>` and
  footer; `app/(docs)/docs/` renders every documentation page under `/docs/*` with the shared
  header, grouped sidebar, breadcrumb, TOC, pager and footer. The root layout keeps only
  `<html>`, `<body>`, the skip link and `Providers`.
- **Alternative:** one root layout that switches chrome with `usePathname()`.
- **Reason:** the two shells have different layouts and navigation, and route groups keep that
  decision in the file tree instead of runtime conditionals. `/` is marketing; docs are one
  clearly namespaced tree.
- **Cost:** documentation URLs moved from `/components/*`, `/foundations/*`, `/patterns/*` and
  `/resources/*` to `/docs/*`; legacy URLs are covered by D22. The landing page and docs pages
  share header/footer components, so both shells stay consistent.

## D22 — Legacy URLs are static redirect pages

- **Choice:** `apps/docs/scripts/postbuild.mjs` scans the exported `/docs` sections and writes
  `index.html` files under `out/components/`, `out/foundations/`, `out/patterns/` and
  `out/resources/` with a meta refresh, a canonical link on `https://bdesign.bignose.xyz` and a
  visible fallback link to the docs target.
- **Alternative:** Next redirects in `next.config.ts`.
- **Reason:** static export has no server-side redirects. Deriving the pages from the exported
  `/docs` tree covers every generated component/foundation/pattern/resource route without a second
  hand-maintained list.
- **Cost:** redirect pages are plain HTML (no app shell, `noindex`). `redirects.spec.ts` covers one
  URL per section plus browser navigation; the static server serves `out/404.html` with status 404
  for unknown paths.

## D23 — Display type scale, `Heading` sizes and font-size-aware `cn`

- **Choice:** `DESIGN.md` adds `display-lg` (48/56, 700) and `headline-xl` (32/40, 700) to the
  typography tokens; `Heading` exposes them as `size="display"` and `size="xl"` while keeping the
  existing `lg`/`md`/`sm` values and the default. `packages/react/src/lib/cn.ts` lists every
  generated typography utility (`display-lg`, `headline-xl`, `headline-lg`, `headline-md`,
  `headline-sm`, `body-*`, `label-*`, `caption`, `code`) in the `font-size` group.
- **Reason:** the landing hero and large section headings need a type step above `headline-lg`
  without a one-off size; the tokens remain the only source. `tailwind-merge` shares the `text-*`
  prefix between font size and text color, so without registration it treated custom typography
  utilities as colors and later color classes dropped the size (for example `Dialog.Title` and
  `Text` with an explicit tone).
- **Cost:** one minor changeset lists both published packages (tokens and React). Restoring the
  dropped sizes changed rendered typography in existing components, so the visual baselines were
  regenerated. A unit test pins size/color coexistence and in-group conflict resolution.

## D24 — Pagefind indexes the docs body only

- **Choice:** the docs shell wraps the routed page content in `data-pagefind-body`; header, footer,
  sidebar, TOC, breadcrumbs, pager and mobile drawers carry `data-pagefind-ignore`. Marketing
  pages never render `data-pagefind-body`, so landing copy is not indexed. The Pagefind UI option
  `baseUrl` is not passed; `bundlePath` is left to its default detection from the loaded
  `pagefind-ui.js`.
- **Reason:** search should return documentation, not marketing prose or repeated chrome, and
  result links must point at `/bdesign/docs/...`. In `pagefind@1.6.0` the UI option is
  `bundlePath`, not `baseUrl`; the unknown `baseUrl` value was forwarded to the core search and
  prefixed result URLs with `/bdesign/pagefind/` a second time.
- **Cost:** the body scope is an explicit attribute on the docs shell; `check-docs.mjs` requires
  the scope marker in the docs shell, forbids it under `(marketing)`, and requires
  `data-pagefind-ignore` on header, footer and sidebar. E2E verifies docs search results resolve,
  landing-only copy returns zero results and search works from the marketing shell.

## D25 — DemoPreview and a shared CopyButton

- **Choice:** `DemoRenderer` renders each demo inside `DemoPreview`: 预览 / 代码 `Tabs` (both
  panels `keepMounted`; the code panel takes the measured preview height, at least `min-h-64`, and
  scrolls internally), copyable highlighted source and a reset button that remounts the demo
  subtree by changing its `key`. Pattern pages render demos from
  `apps/docs/components/pattern-demos/*.demo.tsx` through the same frame; `gen-registry.mjs` writes
  their source snippets to the generated `lib/pattern-registry.ts`, so the code tab cannot drift
  from the preview. Code, import-snippet and demo copy actions use `CopyButton`, which writes with
  the Async Clipboard API and reports success or failure in a visible `role="status"` bubble
  outside the button, swaps its icon, restarts its timer on repeat clicks and never disables the
  control. The landing token swatches use their own buttons with the same `role="status"` feedback,
  2 s reset and repeated-announcement guard.
- **Reason:** the live example is the primary documentation, and switching to code or resetting
  state should not collapse the frame or lose keyboard focus. One copy button plus the same status
  contract on the token swatches keeps the accessible feedback consistent; demo sources still come
  from `*.demo.tsx` through the generated registry and demo map.
- **Cost:** both tab panels stay mounted, and every preview header carries tabs, copy and reset
  controls; accessible names include the demo name (`复制代码：Filled`, `重置 Filled 示例`) because
  a docs page shows several demos. Standalone `CodeBlock` copy buttons use the same
  `复制代码：<title>` form, and Getting Started gives each bash block a step-specific title
  (`bash · 打包 tarball`, `bash · 安装 tarball`, `bash · 本地开发`) so no two copy buttons on a
  page share a name. `demo-preview.spec.ts` covers tab switching, keyboard
  activation, stable height (including a long demo), clipboard content, import-snippet copy and
  reset.

## D26 — Shared nav stays lightweight; docs navigation derives from the registry

- **Choice:** `apps/docs/lib/nav.ts` holds header, mobile menu and footer links plus the
  foundations, patterns and resources lists, and imports no generated data.
  `apps/docs/lib/docs-nav.ts` derives the grouped sidebar, breadcrumbs, per-page TOC, previous/next
  pager and sitemap routes from that file plus the generated registry.
- **Reason:** the landing page and header should not download the generated registry (about
  114 KB including demo source strings) just to know where links go. Docs-only pages need the
  registry-derived tree, so keeping it behind `docs-nav.ts` keeps the shared shell small while
  leaving one navigation source.
- **Cost:** two modules instead of one; `docs.spec.ts` and `check-docs.mjs` cover the resulting
  links and routes. The landing showcase and the docs introduction import only selected demo
  modules (or local islands made of bdesign components), never the generated demo map.

## D27 — Architecture media is synced from its committed exports

- **Choice:** `apps/docs/scripts/sync-architecture.mjs` copies the light/dark loop GIFs and static
  PNG stills from `docs/architecture/exports/` into git-ignored
  `apps/docs/public/media/architecture/`; it runs in `predev` and `prebuild` and fails when an
  export is missing. The shared `ArchitectureFigure` renders all four images lazily and lets CSS
  pick light/dark (`html.dark`) and motion/reduced-motion (`prefers-reduced-motion: reduce` shows
  the still PNG).
- **Reason:** the architecture exports stay the single committed source, while the docs app needs
  them under its public path for dev and static export. A CSS swap avoids shipping a script for a
  purely presentational choice and honours the user's reduced-motion setting without an animated
  GIF.
- **Cost:** generated copies live under `public/` and are not committed; the images are lazy and the
  displayed variant loads once the figure scrolls into view. `landing.spec.ts` checks the
  still/motion swap and theme switch, and `visual.spec.ts` scrolls the page before capturing lazy
  media.

## D28 — Full-bleed shell, 48rem reading column and breakout

- **Choice:** `DESIGN.md` replaces `spacing.page-max-width` (72rem) with `spacing.content-max-width`
  (48rem). The docs, marketing, 404, header and footer shells fill the viewport with `page-gutter`
  inline padding. Docs content sits in a centered reading column capped at 48rem inside the article
  area between the sidebar and TOC; breadcrumbs and the pager align to that column. A single
  `.bd-breakout` class, scoped under `.bd-reading-area` with `container-type: inline-size`, uses
  `100cqi` and `margin-inline: calc(50% - 50cqi)` so wide content spans the article area while
  staying centered on the reading column. A breakout element must sit in a full-width block
  inside the reading column, because `margin-inline` resolves against its containing block. It
  applies to `DemoPreview`, docs `CodeBlock`, `PropTable`, `ArchitectureFigure`, foundations data
  rows, contrast tables and color swatch grids, wide card grids and the AI chat vocabulary filter
  bar and card grid.
- **Reason:** a full-bleed shell keeps the sidebar and TOC pinned to the viewport edges without
  stretching prose, while container-query units let breakout content track the article area at every
  width where the navigation columns appear or hide. Scoping the utility under the docs reading area
  keeps the landing page's reused `CodeBlock` and `ArchitectureFigure` inside their existing layouts.
- **Cost:** `--spacing-page-max-width` is removed, which is breaking for consumers and ships as a
  minor change under the 0.x convention. The Do/Don't grid on component pages breaks out so its two
  examples share the article area, while the child code blocks opt out with `breakout={false}` so
  neither one individually spans the grid. The docs shell keeps `data-pagefind-body` on the reading
  column and `data-pagefind-ignore` on chrome, so search scope is unchanged. E2E checks full-bleed
  widths, navigation visibility, the 48rem column and breakout centering and containment across
  768–1920, and horizontal overflow at 360, 375 and 1920.

## D29 — Demo previews stay in the reading column

- **Choice:** `DemoPreview` no longer carries `.bd-breakout`; live-demo frames, including those on
  pattern pages, sit in the 48rem reading column with the section heading and surrounding copy.
  D28's breakout applies to `CodeBlock`, `PropTable`, the Do/Don't grid, `ArchitectureFigure`,
  wide tables and card grids, and the AI chat vocabulary bar and grid.
- **Reason:** the demo frame is a bordered section of the page, not wide content. Breaking it out
  made a small demo card wider than its own heading and every neighbouring section whenever the
  article area exceeded 48rem.
- **Cost:** wide demos are constrained to 48rem, and the frame's `overflow-hidden` clips content
  wider than the reading column; the code panel still scrolls internally. E2E checks the frame
  against the reading column and keeps the breakout contract on a `.bd-breakout` element.

## D30 — One reading column width for every docs section

- **Choice:** remove the `.bd-breakout` utility, its reading-area container query and every opt-in:
  `CodeBlock` loses its `breakout` prop, `PropTable`, `ArchitectureFigure`, `DemoPreview`, docs
  card grids, foundations data rows, color swatch grids, contrast tables, the typography scale,
  the motion list and the AI chat vocabulary bar and grid all fill the centered 48rem reading
  column. Tables and code scroll horizontally inside their own containers.
- **Reason:** D28's per-section opt-in left two content widths inside the same reading area, so
  cards, code blocks, tables, the type scale and motion rows were wider than the heading and prose
  around them. Removing the utility fixes the pattern instead of one instance.
- **Cost:** wide content no longer gains the extra width between the sidebar and TOC; at 1920px
  the reading column stays 768px. `check-docs.mjs` rejects `bd-breakout` in docs sources and CSS,
  and the e2e layout gate checks every visible element inside the reading column across viewports
  and key pages for containment and a single width.

## D31 — Flat docs shell: line-free chrome, flat lists and per-row hover

- **Choice:** the header, sidebar and TOC rely on surface steps and type instead of rules: no
  header border, no TOC rule, chevron breadcrumbs and tinted pills only for active and hovered
  rows. The header bar turns translucent with a blur only while stuck (scroll-state query, solid
  fallback). The sidebar is flat: 开始 (介绍, 快速开始, 基础), 组件 (registry components
  alphabetical, then 表单 and 反馈), AI 元素 (AI 对话界面, then the Conversation components) and
  资源. 基础 is one sidebar item; its six pages and the active page's sections move into the
  right-hand TOC tree. The header primary nav becomes 文档 / 组件 / AI 元素 / 基础; the 模式 group
  is removed. Sidebar rows use `body-sm` (12px) instead of the previous 14px `label-md`, and each
  row owns its hover pill (150ms color fade, active pill persists) with no sliding indicator.
- **Alternative:** floating header/sidebar panels, an editorial-sized index, a filter-first
  sidebar, a tinted rail, and a shared highlight pill that slides between rows with a trailing
  layer.
- **Reason:** the shell had borders on almost every edge and a nested category tree. Flat lists
  match how readers scan component docs, and per-row highlights avoid the geometry lag,
  cross-row smearing and colour morph of a moving pill.
- **Cost:** the header still occupies 56px while reading; the foundations hierarchy exists only
  in the right rail (hidden below `xl`, where the mobile directory shows just 基础); primary-nav
  matching needs explicit exclusions so AI element pages do not also light up 组件; the landing
  and intro copy stop saying 模式, and the visual baselines change.

## D32 — The AI chat vocabulary stays one page; its categories live in the TOC

- **Choice:** `AI 对话界面` remains the first, single entry under `AI 元素`; its 21 vocabulary
  terms and 8 categories are not split into flat sidebar items. The right-hand TOC renders a
  tree for `/docs/patterns/ai-chat`: the page's five sections, then `词汇表 → 8 category anchors`
  pointing at each category's first term card. `getTocTree` owns both the foundations tree and
  this AI chat tree, and `TableOfContents` renders arbitrary trees recursively.
- **Alternative:** promoting the vocabulary terms to sidebar rows, or adding 21 term pages.
- **Reason:** the terms are motion vocabulary and live demos implemented by the existing `Chat`
  family, not reusable component APIs with their own props/tests; flat sidebar items would
  either duplicate the TOC with anchors or create empty pages. Only real `Conversation`
  components (`AskUserQuestion`, `Chat`, `ChatMessageRail`) belong as flat `AI 元素` entries,
  and new ones arrive through the registry.
- **Cost:** the six category jumps in the TOC point at their first term card (the page's grid
  has no category headings to anchor to), and the TOC scroll-spy threshold has to include each
  anchor's `scroll-margin-top` so clicking a term card marks its category active.

## D33 — ChatComposer is a standalone Conversation component

- **Choice:** `ChatComposer` moves out of the `Chat` family into its own
  `packages/react/src/components/ChatComposer/` directory with its own `meta.json`, demos, tests
  and docs page (`category: "Conversation"`, `since: 0.4.0`). `Chat` keeps the remaining parts
  and its example still composes `ChatComposer` alongside it; both stay exported from the
  package entry point.
- **Alternative:** keeping every part in the `Chat` family page or splitting all 10+ parts at
  once.
- **Reason:** the composer is a controlled input with attachments and a generating/idle send
  toggle, used and searched on its own; the family page's generated props table only covered the
  `Chat` root, so the composer's props and accessibility notes were invisible. The other parts
  share the conversation state and stay in the family until they have standalone use.
- **Cost:** `Chat`'s demo list loses the two composer demos, the sidebar `AI 元素` list grows by
  one entry, and `Chat.meta.json` no longer documents composer variants — they live in
  `ChatComposer.meta.json`.

## D34 — AI vocabulary categories move from the TOC tree into the flat AI 元素 sidebar

- **Choice:** the eight AI chat vocabulary categories (`Streaming`, `Status`, `Agents`, `Loading`,
  `Conversation`, `Composer`, `Errors`, `Layout`) are flat items in the sidebar's `AI 元素`
  group, between `AI 对话界面` and the Conversation component pages. Each links to the first
  term card of its category (`/docs/patterns/ai-chat#streaming-blur-in`). The right-hand TOC for
  the AI chat guide goes back to its five page sections. Clicking a category on the same page
  replaces the hash, asks the vocabulary grid to clear any filter hiding the target, and scrolls
  to the card; arriving from another page lands on the card after mount. Sidebar hash links mark
  the category active with `aria-current="location"` while the page link stays active for plain
  visits and other section hashes.
- **Alternative:** keeping the categories as children of `词汇表` in the right-hand TOC (D32), or
  nesting them under `AI 对话界面` in the sidebar.
- **Reason:** the user wants the categories reachable from the primary navigation as first-class
  flat rows; D32's TOC tree duplicated that list in the right rail and the filtered grid could
  make its targets absent. Supersedes the AI chat part of D32; the foundations TOC tree stays.
- **Cost:** sidebar `AI 元素` grows to 13 rows; hash links need `HASH_CHANGE_EVENT` resync so
  sidebar active state, `replaceHash` calls and category clicks agree; the vocabulary grid now
  responds to `bd:anchor-jump` and scrolls to an initial hash.

## D35 — Conversation components are standalone AI elements; the AI chat page is removed

- **Choice:** the `Chat` family is split into standalone components with their own metadata,
  demos, tests and docs pages: `ChatMessageList`, `ChatMessage`, `ChatCitation`, `ChatToolCall`,
  `ChatToolTimeline`, `ChatApproval`, `ChatStatus`, `ChatStreamingText` and `ChatArtifactPanel`
  join `Chat`, `ChatComposer`, `ChatMessageRail` and `AskUserQuestion` as the 13 flat,
  alphabetical `Conversation` entries under sidebar `AI 元素`; every slug is a real
  `/docs/components/<slug>/` route with no hash links. Public named exports from
  `@pterosaurscannotfly/bdesign-react` are unchanged. `/docs/patterns/ai-chat` and its navigation, TOC
  and demo registry entries are deleted; its 21 motion-vocabulary terms move to their owning
  component docs (each page renders a docs-only vocabulary section backed by the shared
  playback implementation) and its two recordings move to `AskUserQuestion` and
  `ChatMessageRail`, with `QuestionPromptDemo` on the AskUserQuestion page. The header and
  footer `AI 元素` link points at `/docs/components/chat` and matches all 13 Conversation
  routes; `组件` excludes them and keeps `表单`/`反馈`. Static postbuild redirects send
  `/docs/patterns/ai-chat/` and `/patterns/ai-chat/` to `/docs/components/chat/`.
- **Alternative:** keeping the single `/docs/patterns/ai-chat` guide and its hash category rows
  (D32/D34), or adding 21 separate term pages.
- **Reason:** the vocabulary's demos are implemented by real components, and the family page's
  generated props table only documented the `Chat` root, so every part except the composer was
  invisible as an API. Flat real routes make each part searchable, testable and independently
  documented while preserving the vocabulary demos, metadata and recordings on the pages that
  own them.
- **Cost:** the docs app grows nine component directories and a docs-only vocabulary section per
  owning page; the sidebar `AI 元素` list is 13 component rows and no longer mirrors the eight
  vocabulary categories; the AI chat guide's "four moments" framing disappears and its terms are
  spread across component pages. `Chat.meta.json` shrinks to the layout root only, and each new
  component documents its own variants, states, limits, tokens and example. Supersedes the AI
  chat parts of D32 and D34 (the prototype's D31 and D33), plus the `AI 元素` sidebar-list half
  of D31 (the prototype's D30, renumbered because PR #23 already holds D30): D31 still listed
  `AI 对话界面` before the Conversation components, while the sidebar now lists the 13
  Conversation components flat without it. D31's flat-shell chrome choices stand.

## D36 — Native Base UI composition and React 19 ref props (2026-12-24)

- **Choice:** `@base-ui/react` `^1.10.0` is the only Base UI dependency. Dialog, Menu, HoverCard
  and Toast wrappers expose Base UI's native `render` prop directly, while `Button` and
  `IconButton` implement their own `render` support with `@base-ui/react/use-render`. Public
  components accept React 19's `ref` as a normal prop with no wrapper component. The Radix-style
  `asChild` prop, local `Slot` implementation and translation helper are removed without an alias.
  The component gate rejects legacy composition references in active source, docs, tests,
  generated files and the lockfile, and verifies that `@base-ui/react` is declared. Supersedes D13
  and D3's package choice.
- **Alternative:** keep `asChild` as a compatibility alias or translation layer, or remain on the
  renamed `@base-ui-components/react` release candidate.
- **Reason:** Base UI 1.x is the stable package and natively merges element or function render
  targets into its triggers and controls. Keeping a Radix-style translation layer duplicated the
  merge contract and hid the props Base UI already supports; React 19 ref-as-prop removes
  `forwardRef` wrappers while keeping DOM refs on the rendered element.
- **Cost:** this is a breaking public API migration: consumers replace `<Component asChild>` with
  `render={<Element />}` (or a function on Base UI wrappers and `Button`/`IconButton`), pass refs
  as normal props, and must use React 19. The static gate forbids reintroducing the removed tokens
  in active files, and the composition contract tests cover prop, class, style, event, state and
  ref merging plus accessibility.

## D37 — Compiled npm packages plus a shadcn source-copy registry (2026-12-24)

- **Choice:** ship two complementary channels with a shared version. The compiled npm packages keep
  their names, `@pterosaurscannotfly/bdesign` (tokens) and `@pterosaurscannotfly/bdesign-react` (components), and
  `pnpm add @pterosaurscannotfly/bdesign-react` installs tokens as a dependency. In parallel, a
  shadcn-compatible source-copy registry is published as static JSON from the docs site under the
  `@bdesign` namespace, with item URL template `https://bdesign.bignose.xyz/r/{name}.json` and
  catalog `https://bdesign.bignose.xyz/r/registry.json`. Consumers configure
  `"registries": { "@bdesign": "https://bdesign.bignose.xyz/r/{name}.json" }` in `components.json`
  (authoritative) or run
  `pnpm dlx shadcn@latest registry add @bdesign=https://bdesign.bignose.xyz/r/{name}.json`, then
  `pnpm dlx shadcn@latest add @bdesign/<slug>`. The namespace is a `components.json` alias, not an
  npm scope. Entries are generated from component source, `meta.json` and package manifests into
  git-ignored `apps/docs/public/r/` during `predev` and `prebuild`; `docs:build` exports them to
  `out/r/`. Dependencies are declared by bare package names without versions, following the
  official shadcn registry convention. The `base` item injects
  `@import "@pterosaurscannotfly/bdesign/tailwind.css"` and `@import "@pterosaurscannotfly/bdesign/styles.css"`
  through the official `css`/`@import` mechanism, and the shared chat styles are transformed from
  the source CSS with PostCSS into `cssVars.theme` plus `@keyframes`, component and media rules.
  Tokens stay a single npm dependency and are never copied as a CSS snapshot. Copied source lands
  in the consumer's `components.json` aliases (defaults `@/components/ui/<slug>.tsx` and
  `@/lib/*.ts(x)`) and is owned and edited by the consumer.
- **Alternative:** renaming the npm packages into the `@bdesign` scope; copying token CSS snapshots
  into registry items; writing a bdesign CLI; versioned registry paths such as
  `/r/v<version>/<name>.json`; committing generated registry JSON to git.
- **Reason:** the compiled package serves React 19 apps with no Tailwind setup or with a preference
  for versioned compiled CSS, while the shadcn CLI channel serves Tailwind v4 projects that want
  editable source per component. Keeping the npm names avoids breaking existing imports and keeps
  package identity separate from the `components.json` alias. Importing tokens from npm in both
  channels keeps `DESIGN.md`'s generated CSS as the only token source. Bare-name dependencies let
  the CLI skip dependencies already declared, keep entries independent of release versions and
  avoid hand-maintained duplicate version strings; the catalog remains one static file on the
  existing docs host.
- **Cost:** the registry must stay in parity with component directories, metadata and package
  manifests; `pnpm check` enforces entry schema, the dependency graph and style mappings in memory,
  `pnpm test` runs the official CLI against the generated registry as a hermetic smoke test,
  `pnpm build` verifies the packed package artifacts, and the docs `postbuild` compares `out/r/`
  byte-for-byte with freshly generated output. `apps/docs/public/r/` is generated and not
  committed, so every dev/build run regenerates it. Because dependencies are unversioned, a
  consumer's copied source installs the latest `@pterosaurscannotfly/bdesign` available from npm and is
  updated by re-running `shadcn add`; the registry has no per-version paths. **Revisit trigger:**
  add versioned registry paths or pinned dependency versions if consumers need reproducible source
  copies or offline installs, or if source copies drift from published tokens across versions; add
  a custom CLI only if the official shadcn CLI stops supporting this distribution shape.

## D38 — Docs page-header actions use bdesign Button and IconButton roles (2026-12-25)

- **Choice:** the docs page-header Copy Page control composes `Button variant="tonal" size="md"`
  and a `Menu.Trigger` rendered as `IconButton variant="tonal" size="md"` inside a tonal pill,
  separated by a 1px `border.default` divider. Its visible label is its accessible name
  (复制页面, 已复制 or 复制失败); failure stays visible for 4 s, keeps the button enabled so the
  next click retries, and carries `aria-description="再次点击重试"`. Concurrent clicks share one
  in-flight Markdown request and the response is cached. The previous and next arrows are
  `IconButton variant="ghost" size="md"` targets rendered as Next links, using
  `content.navigation` at rest and `content.primary` on hover. Menu items use the default
  `Menu.Item` styling, and links that open a new tab name that outcome in visually hidden text.
- **Alternative:** keep hand-written 36px rounded-md buttons, a 32px icon trigger and custom menu
  item overrides.
- **Reason:** page-header controls are Button and IconButton roles, and the 48px `md` target meets
  the Button touch-target limit while aligning every header action. Tonal separates the copy
  action from ghost navigation arrows, and composing the library components keeps their paint
  radius, state layers, focus rings and reduced-motion behavior. Visible state labels and
  accessible new-tab wording carry the outcome without relying on color or icon shape.
- **Cost:** the joined split pill needs a wrapper tinted with `button-secondary-bg` and a separate
  divider so each half keeps its full pill radius and focus ring; the copy control is wider than
  before, and the menu rows keep the default Menu height (28px) rather than a taller docs-only
  override.

## D39 — Conversation components use role names, not a Chat prefix (2026-12-25)

- **Choice:** rename the 12 non-root Conversation components to generic role names —
  `AskUserQuestion` → `Questionnaire`, `ChatApproval` → `Confirmation`,
  `ChatArtifactPanel` → `ArtifactPanel`, `ChatCitation` → `InlineCitation`,
  `ChatComposer` → `PromptInput`, `ChatMessage` → `Message`,
  `ChatMessageList` → `MessageScroller`, `ChatMessageRail` → `MessageRail`,
  `ChatStatus` → `StatusIndicator`, `ChatStreamingText` → `StreamingText`,
  `ChatToolCall` → `ToolCall` and `ChatToolTimeline` → `ToolTimeline`; `Chat` keeps its name.
  Props, item and handle types drop the prefix with their components. Docs slugs, shadcn registry
  item names, README links, demos, metadata and tests follow the component names, while internal
  `bds-chat-*` CSS classes, `chat.css`, `chat-shared`, the `chat-styles` registry item and the
  vocabulary helper names stay unchanged. Old component pages redirect in one hop within their
  locale; legacy `/components/<old>/` aliases redirect to the new Chinese page.
- **Alternative:** keep the old names as deprecated aliases; rename only display copy; or also
  rename the internal chat CSS and shared library modules in the same change.
- **Reason:** the AI Elements are reusable conversation primitives, not a sub-component family of
  `Chat`; generic role names match the vocabulary consumers already know from current AI Elements
  libraries and keep searchable docs and copyable registry paths readable. Keeping `Chat` preserves
  the shell and its existing `/docs/components/chat/` links and redirects. Leaving internal chat
  infrastructure names alone keeps the behavior and stylesheet blast radius separate from the
  public API rename.
- **Cost:** this is a breaking public API and URL migration for consumers: old named exports and
  old component URLs are removed rather than aliased, and the docs, metadata, registry JSON,
  redirect fixture and visual baselines change together. The generated redirect manifest grows to
  cover both locale variants of every renamed page plus the legacy aliases, and the SEO fixture
  target URL set follows the new slugs while the frozen current production set stays historical.

## D40 — Compact single-line hero on a 64px display role (2026-12-27)

- **Choice:** `DESIGN.md` raises `display-lg` from 48/56 to 64/68 at 700 and adds a Latin-only
  −0.03em `letterSpacing`; the React stylesheet and the docs reset it under `:lang(zh)` so CJK
  tracking stays 0. The home hero (`home-view.tsx`) uses a clean canvas with no paper grid, a
  filled pill eyebrow, an ink-only single-line title (`max-w-[20em]`; `text-headline-xl` below
  `sm`, `text-display-lg` from `sm`), a one-sentence description and the filled/tonal action pair
  (`pt-14 pb-10 sm:pt-20 sm:pb-12`). Desktop primary navigation uses `content.navigation` at rest
  and `content.primary` on hover/active with no hover fill. Foundations typography rows stack
  label, metrics and sample so a 64px sample cannot overflow narrow viewports.
- **Alternative:** keep the left-aligned 48px hero or the centered two-line hero over the paper
  grid; use a warm radial wash, omit the eyebrow, switch the secondary action to `outlined`, or
  raise the desktop preset to 72/80px.
- **Reason:** a second prototype round compared five centered variants and four title presets
  against the cleaner reference heroes (plain canvas, pill eyebrow, single-line display type):
  removing the 40px grid and treating the version/spec link as one quiet pill cut the visual noise
  most, and the single-line 64px title keeps the hero compact so the real `Live components`
  showcase enters the viewport earlier. The navigation fix follows DESIGN.md's
  `content.navigation` → `content.primary` rule instead of adding a filled hover tab.
- **Cost:** the hero loses the paper-grid signature and the plum accent inside the title;
  `display-lg` consumers see a larger title (including the 404 heading and typography specimen);
  tracking is Latin-only and must stay scoped under `:lang(zh)`; landing visual baselines and the
  Heading size copy are regenerated.

## D41 — Docs introduction follows the Plate direction (2026-12-28)

- **Choice:** the `/docs` introduction is a Plate. It opens with a definition lead, explains the
  system with a grid-paper pipeline plate (`DESIGN.md` → generated outputs → `bdesign-react` roles,
  then a tinted `pnpm check` bar), shows Field, Toast and Tabs in one ruled live specimen strip,
  and ends with an annotated route index that prints each destination's real localized path. Copy
  lives in `content/{en,zh-CN}/docs.json`; the route description and TOC live in `routes.json`.
  `PageHeader` accepts rich description content so the lead keeps inline code. Colors, type,
  spacing and surfaces use bdesign tokens and `bd-paper-grid`; live demos stay real `LazyDemo`
  modules.
- **Alternative:** the prose-first Manual direction; the action-first Workbench direction; keeping
  the old live cards and link grid; adding a branded hero or icon cards.
- **Reason:** three prototype directions were compared behind one picker. Plate explains the one
  non-obvious claim (one file generates and verifies the system) in a single drawing, continues
  the landing page's drafting-plate language, and keeps live proof and routes without turning the
  page into a directory or repeating the landing hero's calls to action. Manual hid the
  differentiator inside prose; Workbench repeated those hero actions and compressed the
  explanation into a fact list.
- **Cost:** the page is longer than the previous two-section intro; the pipeline plate is a
  docs-maintained graphic whose labels must track the generated outputs and check copy; the
  route index sizes its path column to the longest localized path so long `/zh/docs/...` paths
  stay on one line; the Markdown endpoint and e2e assertions change with the copy; both locales
  must keep the plate notes in sync.

## D42 — Getting started is a guided path switch with observable verification (2026-12-28)

- **Choice:** `/docs/getting-started` opens with the runtime and per-path requirements, then a
  filled segmented `Tabs` switch between **CLI source** and **npm package** that shows one path at
  a time. Each path is a numbered step list ending in a raised **Verify** card that states what the
  rendered component looks like and what plain markup means. Tailwind bridge and dark mode sit
  under one **Optional** section, followed by four next-step link cards. Both panels stay mounted
  so the static Markdown endpoint contains both paths, but only the active panel carries its
  `#cli-install` or `#install` anchor; TOC and hash clicks switch tabs before scrolling. Code block
  titles are file names or `Terminal`; copy-button accessible names append the step label so every
  copy control is unique. The package version appears once in the npm intro.
- **Alternative:** keep both paths stacked on one page (Baseline), use a single-column drafting
  sheet with hairlines and a title block (Plate), or put a comparison table above side-rail steps
  (Ledger). The research round also considered package-manager tabs and a persistent checklist.
- **Reason:** a prototype comparison of Baseline, Plate, Ledger and Guided was settled on Guided:
  the segmented switch shortens the page from 3749px to 2694px at 1280px, keeps the facts that
  decide the path visible in one place, and ends each path with the system's own verifiable
  outcome. Keeping both panels mounted preserves the Markdown, Pagefind and copy-page output.
- **Cost:** the inactive path is not in the default view or in-page find until switched; deep
  links to `#install` activate the npm tab only after hydration, and the route TOC ids must stay
  `before`, `cli-install`, `install`, `optional`, `next-steps`. Changing copy now touches two path
  JSON objects and the TOC labels together.

## D43 — CLI registry page is a two-pane workbench; items carry categories and contract meta (2026-12-28)

- **Choice:** `/docs/resources/registry/` renders a compact install block followed by a two-pane
  workbench: a grouped, filterable component list (Components then AI Elements) beside the selected
  entry's one-line description, role spec with named defaults, package-manager switch, install
  command and docs link. The detail pane sticks at `md+`; below `md` a native select replaces the
  list. Filtering auto-selects the first match when it hides the current entry. The client island
  owns only selection, filter and package-manager state; entries come from the server projection
  `buildRegistryEntries(locale)`. `registry:ui` items now take `description` from the English
  overlay's new `registryDescription` (at most 80 characters), `categories: [slugify(meta.category)]`
  and a `meta` object (`since`, `status`, optional `defaults` and role-name arrays, English
  `whenNotToUse`, `links.docs`); the top-level `docs` URL is removed. Installation copy is
  shortened to the namespace snippet, one add example and links to Getting started, npm and
  `registry.json`; the package-manager switch and `addCommand` are shared with component pages.
- **Alternative:** a flat grouped ledger (Sheet) or a numbered editorial proof sheet (Plates); keep
  the old long install notes and flat 52-row command list; keep the docs URL in top-level `docs`;
  reuse the longer component-page descriptions in the registry.
- **Reason:** three prototypes tested the catalog: Sheet was fastest to scan but 9.7kpx tall and
  characterless, Plates matched the home drafting language but topped 11kpx, and Workbench keeps one
  entry's roles and command in focus while the filter covers all 52. The shadcn CLI renders only
  `description` in list/search output and truncates it at 80 characters, so the registry needs its
  own short line rather than the longer page intro; `categories` and `meta` follow the registry
  schema and make each item self-describing without a URL in a Markdown-typed field.
- **Cost:** each component now has two English descriptions (page intro and `registryDescription`)
  whose length limit is enforced by the generator; the workbench is a client island with filter and
  selection state; the registry page's visible copy and e2e assertions change, and the old
  all-commands-on-one-page test is replaced by selection, filter, copy, package-manager and mobile
  select checks.

## D44 — Changelog renders as a bilingual revision ledger (2026-12-28)

- **Choice:** the docs Changelog is a revision ledger rather than a raw `CHANGELOG.md` dump. Each
  release renders from `apps/docs/content/{en,zh-CN}/changelog.json` with a version and date in a
  left metadata column, a title, a short lead, an optional `需要迁移` tag and upgrade list, non-empty
  `Added` / `Changed` / `Fixed` groups, and source and compare links. Entries lead with the changed
  component or token name, linked to its docs page, then a one-sentence description. The latest
  release gets one `accent.base` square and a `最新` label; every release has a stable
  `#release-x-y-z` anchor. `CHANGELOG.md` stays Changesets-owned and generated; the page uses
  reader-facing categories and localized copy, and `pnpm check` requires its release versions to
  match `CHANGELOG.md` in order and its internal links to resolve.
- **Alternative:** keep the raw Markdown `<pre>` and add light typography; auto-convert Changesets
  `Minor Changes` / `Patch Changes` buckets into cards; use the prototype's accordion index or
  editorial plate layout; add search, filters or RSS for the current release count.
- **Reason:** the Changelog is read to answer two questions first: what changed in my version, and
  what must I change before upgrading. A left revision rail, a migration block and object-first
  entries match that scan order and the drafting-plate language of the landing page. Changesets
  groups by semantic-version bump, not reader intent, and its generated English file cannot serve
  the Chinese page; keeping the public record generated while curating a bilingual display layer
  preserves both the release pipeline and the voice rules in `DESIGN.md`. The ledger direction won
  the three-way prototype review against the editorial plate and the accordion index.
- **Cost:** every release now needs a title, lead, optional migration list and grouped entries in
  both locales, and the page gate fails when `CHANGELOG.md` gains a version that the content files
  do not list. Dates and source/compare URLs are curated rather than read from git, so `0.5.0` and
  `0.5.1` link to their `CHANGELOG.md` anchors because they have no `v0.5.x` tags. Search, filters,
  RSS and embedded demos remain out of scope until the release volume justifies them.

## D45 — Demo preview is one framed panel with Preview / Code tabs above it (2026-12-28)

- **Choice:** `DemoPreview` stacks an H3 title, a text-only Preview / Code tab row and one
  bordered frame: the preview stage is centred with `min-h-48` (192px), `pt-16 pb-8` and its actions
  floating in the top-right corner; the copy action is a `ghost` toolbar `Button` with its
  icon and label swapped in place (stacked labels hold the width) and reset is an icon-only
  `IconButton` (a labelled text `Button` when pattern stages pass a replay label). The
  code view shares the frame: a 44px header carries a `TS` badge, the demo's repository path and a
  copy `IconButton`, and the source renders on `surface.default` with CSS-counter line numbers and a
  288px scroll cap. Both panels stay mounted so preview state survives a tab switch. `data-md-code`
  sits on the code-only scroll region, and `data-demo-code` scopes the numbered-source CSS.
  Examples sit 40px apart. `DemoRenderer`, `PatternView` and `AiPatternView` pass the repository path
  derived from the component or pattern file naming convention.
- **Alternative:** prototype directions rejected: Peek (3-line code peek under the stage), Footer
  (44px disclosure bar with no code preview), Open (code always visible below the preview), Split
  (two-column desktop with code beside the preview) and Bare (frameless stage with ghost icon
  controls and a separate code panel); keep the old in-card header with underlined tabs, a measured
  equal-height code panel and a text `Copy code` / `Reset` row.
- **Reason:** the chosen direction mirrors the reference docs pattern and won the prototype review:
  one border frames the work, tabs read as view labels rather than toolbar chrome, actions stay
  inside the frame without a header bar, and the code view reads like a file with its path and line
  numbers. The preview actions are toolbar chrome, so both use `ghost`; a `tonal` or `filled`
  action would fill every example with accent color and compete with the demo itself. The centred
  minimum-height stage fits small buttons and taller form demos without a 384px empty canvas, and
  keeping panels mounted preserves input state across tabs.
- **Cost:** switching to Code can grow the frame when source exceeds the 192px minimum (long demos
  scroll inside 288px), pushing following content down; every example shows the reset icon even
  when its demo is stateless; the tab row adds 40px per example; the two preview copy controls use
  `useCopyState` directly instead of rendering the shared `CopyButton`; line numbers are generated
  content, not selectable text; and renaming a demo file requires updating the path convention in
  the three callers.

## D46 — Docs search is a bdesign index panel over a cleaned static Pagefind index (2026-12-28)

- **Choice:** the docs header opens a custom search panel (not Pagefind's legacy UI) built on Base UI
  `Dialog`, `Button`, `IconButton` and bdesign tokens: 40rem input-first palette, sr-only dialog
  title, no visible count header. Before typing it shows up to three recently opened pages, four
  jump links and five browse categories; typing shows up to ten ranked pages grouped consecutively
  by category, each with up to two in-page `#anchor` options, clean case-preserving snippets and
  `accent.container` highlights. The input is an APG combobox (`aria-expanded`, `aria-controls`,
  `aria-activedescendant`) with focus staying in the input, arrow-key selection (Home/End keep
  native caret movement), Enter to open, Escape returning focus to the trigger, and a client-side
  `router.push`. `postbuild.mjs` indexes a
  temporary copy of the built HTML with `--exclude-selectors` for hidden panels, demo previews and
  workbench demos (`[data-demo]`), registry workbench rows, selects and UI buttons, adds
  `category`/`kind` metadata and H1/lead/H2 weights, and removes generated Base UI ids from every
  element including headings; the deployed DOM is untouched. A pure query layer adds
  bilingual aliases, Levenshtein-1 typo correction, multi-query fallback, title/slug/heading/body
  re-ranking, CJK bigram coverage and plain-text snippets over Pagefind's JS API. Search page
  records live in `out/search-pages-{en,zh}.json`. This supersedes the PagefindUI/bundlePath detail
  in D24; the rest of D24 stands.
- **Alternative:** keep PagefindUI with `processResult`/`processTerm`; migrate to Pagefind's
  Component UI; switch to Orama, FlexSearch or a hosted Meilisearch/Algolia index; show a full-site
  index or blank prompt before typing; add thumbnail preview cards (prototype B). The research
  round measured 60 bilingual queries plus 20 held-out queries and compared four reference sites.
- **Reason:** the default UI returned wrong-but-nonempty results for 31.7% of queries, could not be
  navigated with arrow keys, put 18 Tabs between the input and a fifth-ranked result, reloaded the
  page on click, leaked code/hidden tabs/registry rows into the index and left axe `label-title-only`.
  Cleaning the index alone barely moved ranking; ad-hoc runs of the 60-query set and the 20-query
  held-out set reached 100% Top-1 after CJK bigram coverage (the query sets and run scripts are not
  tracked in the repo). The custom panel measured 2.4–3× faster to first result (70ms debounce and a
  warmed index vs 300ms), and an ad-hoc axe-core scan reported zero violations on home, results,
  zero, error, category and mobile states (no axe dependency was added to the docs app). Thumbnail
  prototype B gave no task-speed gain and added 16px per mobile row.
- **Cost:** `search-aliases.ts` and the ranking weights need maintenance and unit/e2e coverage; the
  postbuild step now writes a temporary search copy and two page catalogs; recents are stored in
  `localStorage`; CJK phrase matching uses a bigram heuristic instead of a full segmenter; search
  results open in the current tab (options are not native links). No new runtime dependency or
  hosted service was added.

## D47 — Copy actions share one compact contract (2026-12-28)

- **Choice:** one shared copy core lives in `packages/react/src/lib/copy-button.tsx` (shipped as a
  `registry:lib` item): it owns the only `navigator.clipboard` writer (`copyText`), the shared
  `useCopyFeedback` timer/announcement hook, the compact 28px action classes, the copy/check/error
  glyphs, stacked idle/copied/failed labels, `data-copy-state` / `data-copy-size="compact"` and the
  `CopyButton` component. `CodeBlock` and `Terminal` import it directly. The docs
  `apps/docs/components/copy-button.tsx` is a localization adapter over that core (localized labels
  and aria templates); `apps/docs/lib/use-copy.ts` wraps the shared feedback hook; `CopyPage`,
  `DesignMdCopy` and the home token swatches use that hook and `copyText`; the preview frame,
  `CodeBlock` copy action and pattern answer/stack-trace actions render the shared `CopyButton`.
  Page-level `CopyPage` / `DesignMdCopy` keep their `Button` roles (`tonal` / `filled` `md`, 48px)
  and role ink, with the same glyphs, labels, failure visibility, timers and status contract.
  Coarse pointers grow compact targets to 44px. `scripts/check-copy-contract.mjs` (in `pnpm check`)
  rejects clipboard writes, deprecated copy `execCommand`, `data-copy-size="compact"` or
  `data-copy-state` without the shared hook outside the core,
  `apps/docs/e2e/copy-consistency.spec.ts` checks computed metrics/colors/failure/width across the
  docs, preview, package component and page-level scenarios, and `docs/README.md` maps the task to
  this record and core. `DESIGN.md` is unchanged: it already defines the color roles; copy is docs
  chrome plus component-local states, not a design-system primitive. This supersedes D45's bespoke
  preview copy controls and D25's fixed-width label heuristic.
- **Alternative:** record copy actions in `DESIGN.md` (removed after review: it is docs chrome, not
  a primitive or token source); keep separate docs and package implementations with matching class
  strings; forbid `Button`/class names with a generic lint rule instead of one shared core plus a
  focused contract gate; unify copied ink on `success.base`; or recolor `tonal` / `filled` copy
  buttons with `accent.text`.
- **Reason:** a scan found ten independent copy implementations with four feedback colors (accent,
  none, icon-only check, role ink), two failure presentations (hidden aria label vs visible failed
  label), three sizes (28px compact, 40px preview `Button`, 48px page `Button`), fixed-width slack
  driven by label character count and duplicated clipboard/timer/announcement code. The D45 preview
  redesign added a bespoke pill and then removed its success color during the ghost correction,
  which surfaced the drift. The existing `CodeBlock` / `Terminal` metadata contract was the widest
  implementation base, so the system standardizes on its compact metrics and `accent.text` success /
  `error.base` failure inks; `Button`-role page actions keep their role ink so contrast stays inside
  the shared Button color contract, and `success.*` stays for outcome states rather than copy
  chrome. Single implementation plus an executable static gate and browser contract test remove the
  drift surface that prose alone could not protect; gate errors name the shared core so an agent can
  repair mechanically.
- **Cost:** every copy confirmation on compact inline controls is accent pink, not green; page-level
  copy buttons still do not recolor on success (icon and label swap only); compact targets render
  28px tall and only grow to 44px on coarse pointers; package `CodeBlock` / `Terminal` aria-labels
  now prefix the state (`Copied: Copy code`) instead of switching to the bare state label, so their
  unit and e2e assertions update; docs imports the package-internal core through a workspace-relative
  path (`apps/docs/components/copy-button.tsx`), so moving the package core file moves that import;
  the registry now ships four `registry:lib` items; and any future copy surface must extend the
  shared core instead of hand-building compact markup, otherwise `pnpm check` fails.

## D48 — Flat named component exports, no namespace objects (2026-12-29)

- **Choice:** `@pterosaurscannotfly/bdesign-react` exposes every multi-part component as flat named
  exports only: the root is the bare component name and each part is `NamePart`, with shadcn-style
  part names. Dialog exports `Dialog`, `DialogTrigger`, `DialogBackdrop`, `DialogContent`,
  `DialogTitle`, `DialogDescription`, `DialogClose` and `DialogFooter`; Menu exports `Menu`,
  `MenuTrigger`, `MenuContent`, `MenuItem`, `MenuGroup`, `MenuGroupLabel`, `MenuRadioGroup`,
  `MenuRadioItem`, `MenuRadioItemIndicator` and `MenuSeparator`; Select exports `Select`,
  `SelectTrigger`, `SelectContent`, `SelectItem`, `SelectItemText`, `SelectItemIndicator`,
  `SelectGroup` and `SelectGroupLabel`; HoverCard exports `HoverCard`, `HoverCardTrigger` and
  `HoverCardContent`; Tabs exports `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent` and
  `TabsIndicator`; Toast exports `ToastProvider`, `ToastAction` and `useToast`. Every part is
  re-exported from the component `index.ts` and the package root. Props types follow the flat
  names (`TabsProps`, `HoverCardProps`, `DialogTriggerProps`, `ToastProviderProps`, …). This is a
  hard cut: namespace objects (`Object.assign`/object-literal component namespaces) and the old
  aliases (`DialogRoot`, `MenuRoot`, `SelectRoot`, `HoverCardRoot`, `TabsRoot`, `TabsTab`, and the
  old dotted names such as `Dialog.Trigger` and `Toast.useToast`) are removed without compatibility
  aliases. `meta.parts` records the flat public part names. Deterministic enforcement lives in
  `packages/react/scripts/check-components.mjs` (TypeScript AST export analysis plus active-file
  legacy scan, with explicit historical-file exemptions), the repo-local
  `bdesign/no-legacy-namespace-api` ESLint rule, and the docs/registry checks in
  `apps/docs/scripts/check-docs.mjs`; negative fixture tests prove each gate fails on injected
  violations. An explicitly run agent eval (`pnpm eval:api-shape`) grades candidate worktrees and
  self-tests against a legacy-API candidate; it stays outside CI because it does not require a
  model call.
- **Alternative:** keep the Base UI-style namespace objects and add flat aliases beside them;
  offer deprecation warnings or a codemod-only compatibility layer; keep namespace construction
  but hide it behind a proxy; or rely on documentation and agent discipline without a static gate.
- **Reason:** D37 ships two channels from the same component directories: the compiled npm package
  and the shadcn source-copy registry. Shadcn consumers and agents already expect flat named part
  imports, so namespaces forced a translation layer between the two channels and leaked Base UI's
  namespace shape into bdesign's public API. Flat named exports make both channels identical,
  tree-shake cleanly, and let an agent copy a usage example without learning a component-specific
  namespace. Hard removal matches D36's precedent for `render`/`asChild`: a compatibility alias
  would keep two names for every part, keep generated examples ambiguous, and make the gate unable
  to tell old API from new. This supersedes D14 (the Toast hook no longer lives on a namespace) and
  D3's namespace-shaped wrapper surface; D36 keeps `render` composition and React 19 ref-as-prop,
  and D37's dual distribution model is the motivation. Visuals, accessibility and Base UI behavior
  are unchanged.
- **Cost:** this is a breaking public API migration. Consumers replace every namespace member
  (`Dialog.Trigger` → `DialogTrigger`, `Menu.Item` → `MenuItem`, `Tabs.Tab` → `TabsTrigger`,
  `Toast.useToast()` → `useToast()`, `Toast.Provider` → `ToastProvider`, …) and the removed aliases
  (`DialogRoot` → `Dialog`, `TabsRootProps` → `TabsProps`, `HoverCardRootProps` → `HoverCardProps`)
  with flat imports; there is no deprecated alias layer. All existing source, demos, tests, meta
  examples, bilingual docs content, READMEs and generated registry output move together. The
  `check-components` gate, ESLint rule and docs check reject namespace construction or legacy
  syntax in active files; historical records (`DECISIONS.md`, `CHANGELOG.md`, changesets and
  `content/{en,zh-CN}/changelog.json`) are exempt so release history stays accurate. `meta.parts`
  for Tabs is added and Dialog/HoverCard/Select/Menu/Toast part lists are completed or flattened,
  so docs overlays must stay in sync. The agent eval is an explicit command, not a CI dependency,
  so it depends on a human or foreman running it against the target agent worktree.

## D49 — Header theme control is a click Menu with radio rows (2026-12-29)

- **Choice:** the docs header theme control (`apps/docs/components/theme-toggle.tsx`) is a Base UI
  `Menu`: `MenuTrigger` renders the existing `IconButton` (`variant="ghost"`, `size="sm"`),
  `MenuContent` opens below the trigger (`side="bottom"`, `align="end"`, `sideOffset={8}`,
  `collisionPadding={8}`), and the body is `MenuGroup` with `MenuGroupLabel` for the title plus
  `MenuRadioGroup`, `MenuRadioItem` and `MenuRadioItemIndicator` for System, Light and Dark. It
  inherits the Menu geometry — 176px minimum width, 28px `body-sm` rows, `surface-muted`
  highlight — and marks the checked row with `text-accent-text` and the 14px indicator, matching
  the header language menu. The trigger keeps `aria-haspopup="menu"`, `aria-expanded` and the
  `Theme: {mode}` accessible name. The menu opens only on click, Enter, Space, ArrowDown or
  ArrowUp (never hover); arrow keys move focus and highlight without changing the mode; Enter or
  Space selects immediately; Escape closes back to the trigger; and the selected row stays open
  (`closeOnClick` default `false`). `theme-toggle.spec.ts` asserts the no-hover contract, the
  keyboard path and that the theme panel width and row metrics equal the language menu's.
- **Alternative:** keep the HoverCard and resize its hand-written radio rows to 28px; keep
  hover-to-open on the HoverCard; use `Select` or an inline segmented radio group; keep a fixed
  `w-56` panel and 40px `label-md` rows as a docs-only override.
- **Reason:** the HoverCard version used a fixed 224px panel, 40px `label-md` rows and an
  `accent.container` selected fill, while the sibling language menu rendered 176px, 28px
  `body-sm` rows with accent text and a check — two overlay contracts in one header. D38 already
  fixes menu rows at the default 28px rather than a taller docs-only override, and `Menu` already
  ships radio parts used by `ModelSelector`. A click-opened menu also matches how theme pickers
  work across docs sites and removes the accidental hover-open between the language and GitHub
  controls, while native `menuitemradio` semantics and APG menu-button keyboard behavior replace
  the custom hover-card keyboard layer.
- **Cost:** the theme control no longer opens on hover or focus, and arrow keys no longer change
  the mode as they move (Enter or Space selects); the custom `CheckIcon` and manual radio
  `onKeyDown` handler are deleted, so `theme-toggle.spec.ts` is rewritten around `menu`, `group`
  and `menuitemradio` roles; the panel is about 60px taller than the language menu because it
  carries the group title and a third option.

## D50 — Docs search becomes a compact centered command dialog (2026-12-29)

- **Choice:** kept D46's Pagefind index, ranking, recents, APG combobox and category
  filtering, and replaced the 40rem numbered index panel with a 32rem centered command
  dialog: 56px header with search icon, 40px field (clear/back inside, focus ring around
  the field only) and one X close; 44px desktop / 48px mobile rows with icon, title and
  metadata on the right; results omit snippets and highlight marks; group headings are
  plain muted labels without numbers or counts; section rows show the parent page title;
  Browse is a two-column category grid (one column on narrow screens) with icons and counts
  instead of pills; selected rows and categories use only `surface-raised`, with no left
  accent bar and no `accent-text` fill; the visible footer hints and count are removed and
  the result count remains an `sr-only` live status. References are shadcn/ui and Magic UI
  (512px command dialogs, neutral selected rows, single close control) and DaisyUI (compact
  category directory); the panel is vertically centered with scale 0.98 from 0.985.
- **Alternative:** keep the 40rem panel and remove only the left accent bar; keep the
  numbered/counted group headers, snippets, pill categories and keyboard-hint footer;
  adopt a wide DaisyUI-style two-line ledger with a filled brand-pink selected row; or
  move recents/search into a right drawer.
- **Reason:** the left accent bar filled with `accent.text` and duplicated the selected
  surface, breaking DESIGN.md's fill/text split and one-pink-mark rule; the wider redesign
  prototypes lost the existing panel's keyboard familiarity. This direction deletes the
  offending marker, unifies selection on one neutral surface, removes duplicate chrome
  (header Esc keycap, footer hints) and matches the compact command pattern people know
  from shadcn/ui and Magic UI while keeping bdesign's tokens and icons.
- **Cost:** result rows lose snippets and query-term marks, so ambiguous titles rely on the
  parent path or page title; no visible result count or keyboard legend remains (the live
  status is screen-reader only); category links drop from a compact pill row to a grid of
  44px rows; wrapping long titles has less room at 32rem; the search dialog copy drops the
  now-unused `hints` strings; the prototype lab surface is deleted after promotion.

## D51 — Page-level copy buttons extend the shared CopyButton with one 8px gap (2026-12-29)

- **Choice:** extend `CopyButton` in `packages/react/src/lib/copy-button.tsx` with a
  `size="button"` page-level tier that renders `Button` (`tonal` or `filled`, `md`) through
  stacked complete icon + label groups; `data-copy-size` switches between `compact` and
  `button`. Both tiers share one `copyActionGapClass` (`gap-2`, 8px) on each content group, so
  compact controls grow from a 6px to an 8px icon-to-label gap and every state keeps its icon
  and label adjacent (reserved width sits outside the visible group); the compact tier keeps a
  stable label with natural width per D52.
  `labels.ariaLabel` is optional: page-level controls omit the override and let their visible
  label name them, while compact controls keep state-aware aria templates. `text` accepts an
  async loader so `CopyPageButton` fetches Markdown through the same component, and page-level
  callers can pass `failedClassName` and `failedAriaDescription` for failure ink and retry
  hints. `CopyPageButton` and `DesignMdCopyButton` render the shared core and drop the
  `min-w-36` / `min-w-48` width heuristics. `scripts/check-copy-contract.mjs` rejects any
  `data-copy-state` or `data-copy-size` outside the shared core, and `copy-consistency.spec.ts`
  asserts the rendered 8px icon-to-label distance on both tiers plus stable page-level width on
  failure under widened font metrics.
- **Alternative:** keep page-level buttons hand-composed over `Button` and enlarge `min-w-*`;
  keep compact at 6px and override page-level buttons to 6px; derive gap from a new size tier
  token; expose the stacked content groups as a separate exported component instead of one
  `CopyButton`.
- **Reason:** the two visual tiers used separate hardcoded gaps (compact 6px, `Button` 8px) and
  the contract test asserted both values, so the inconsistency was locked in rather than
  caught; 8px is the 4px-grid `sm` step and matches every `Button` size, while 6px is off-scale.
  Page-level width was reserved with magic `min-w-*` values that depended on font metrics and
  the idle label; the failed label (`Copy failed`) is wider than `Copy page`, so on macOS metrics
  it overflowed 144px and shifted the button (the earlier `min-w-32` → `min-w-36` change was the
  same symptom patched by a larger number). Page-level buttons stack complete content groups so
  width stays independent of state, locale and font; stacking label-only cells left the widest
  hidden label as slack between icon and visible label (a `Copy` button measured 25px instead of
  8px), so the tests assert the rendered distance rather than only the computed `gap`, and the
  compact tier drops the reserved width entirely per D52.
- **Cost:** page-level copy buttons carry three hidden complete content groups in the DOM and
  center the visible group inside the fixed cell width; D47's hand-composed page-level buttons
  are superseded; the registry `copy-button` lib item now depends on `button`, so installing it
  also installs Button; page-level failure-width assertions and the span lookup in
  `redesign.spec.ts` move with the markup.

## D52 — Compact copy keeps its label and reports state with glyph and ink (2026-12-29)

- **Choice:** the compact `CopyButton` tier (28px inline) renders `labels.copy` in every state
  (`Copy`, `Copy code`, `复制`, …) and swaps only the glyph and ink: copied `accent.text` with a
  check glyph, failed `error.base` with an error glyph. State-aware `aria-label` and the
  `role="status"` announcement still report `Copied` / `Copy failed`; `data-copy-label` marks the
  visible label. The pill keeps natural width with the real 8px padding and 8px icon-to-label
  gap, with no hidden stacked cells or reserved slack. Page-level `size="button"` keeps the
  visible copied/failed labels and full-group stacking from D51.
- **Alternative:** keep the visible `Copy failed` label on compact while reserving its width
  (leaves 25.34px side padding on `Copy` versus the 8px design), let compact width grow on
  failure (about 44px shift), shorten compact-only labels (`Copy` / `Copied` / `Failed`) and
  reserve matched width, or make compact icon-only.
- **Reason:** D51's full-group stack fixed the inter-element gap, but a 28px pill fixed to the
  longest label (`Copy failed`) still gave `Copy` 25.34px side padding while `Copy code` had
  9.67px. Industry compact copy controls keep the label stable and swap the glyph/ink or go
  icon-only, which keeps true 8px padding, natural width and no layout shift. Error glyph, error
  ink and the live-region/accessible-name state still expose failure visibly and to assistive
  tech; only page-level buttons have room for full state labels.
- **Cost:** compact failure no longer shows `Copy failed` as visible text (only the error glyph
  and ink plus the announcement); component and e2e assertions that expected visible
  `Copied`/`Copy failed` on compact move to accessible-name, status and label-stability
  assertions; D47's visible failed-label requirement now applies to page-level only; a
  `data-copy-label` hook is added so geometry tests measure the real label.

## D53 — Visual baselines are Linux Chromium with pinned fonts (2026-12-31)

- **Choice:** Playwright runs bundled Chromium on Ubuntu 24.04 with `fonts-noto-cjk`,
  `fonts-liberation`, `fonts-dejavu-core`, `fonts-dejavu-mono` and `fonts-urw-base35`; committed
  baselines use `*-chromium.png`, keyed only by project name. Regenerate them with
  `pnpm build && pnpm docs:build`, then inside that environment run
  `pnpm --filter @pterosaurscannotfly/docs exec playwright test e2e/visual.spec.ts --update-snapshots`;
  CI's `visual` job uses the same image, browser and fonts.
- **Alternative:** keep macOS `system Chrome` baselines keyed by macOS major version (D17); or
  commit per-OS baseline sets across platforms.
- **Reason:** the visual CI job and baseline generation are pinned to one Linux environment, so
  font metrics match between author and runner; OS-keyed macOS sets added maintenance without
  matching CI.
- **Cost:** contributors on macOS or Windows cannot regenerate committed baselines with identical
  glyph metrics locally; they need the pinned Linux environment or CI artifacts.

## D54 — Published packages move to unscoped `bdesign-tokens` and `bdesign-react` (2027-01-01)

- **Choice:** the published npm packages are `bdesign-tokens` (tokens) and `bdesign-react`
  (components), replacing `@pterosaurscannotfly/bdesign` and
  `@pterosaurscannotfly/bdesign-react` and superseding the package-name part of D37. The private
  workspace packages follow as `bdesign-docs` and `bdesign-template-ai-chat`. The `@bdesign`
  shadcn registry alias is a `components.json` namespace, not an npm scope, and stays unchanged
  (`shadcn add @bdesign/<slug>`). The old npm packages stay at their last published versions
  and are deprecated after the first new-name publish.
- **Alternative:** keep the long personal scope; publish under the personal `@bignosecss/*`
  scope; take a different npm organization name such as `@bdesign-ui/*`; use unscoped `bdesign`
  for the tokens package.
- **Reason:** npm rejects `bdesign` as an organization name (an existing npm user or
  organization owns it), so the planned `@bdesign` scope is unavailable. `bdesign-tokens` and
  `bdesign-react` are free unscoped names that need no organization and keep the brand, and
  the old names had no known external dependents at rename time. `bdesign` alone was avoided
  because it collides with the private workspace root package name and may be held by the same
  npm user that blocked the organization name.
- **Cost:** no npm scope groups the two packages in registry listings; anyone who already
  installed the old names gets no automatic redirect; docs, tests, example snippets and
  registry output had to move together, and a future rename would face the same sweep.

## D55 — Landing adds an install command and a live AI Chat template window (2027-01-01)

- **Choice:** the home hero keeps its centered Source Serif 4 title, pill and action pair, and
  adds one quiet mono command chip (`pnpm add bdesign-react`) with the shared `CopyButton` and
  a `copy-install` analytics event. Directly below the hero, a full-width, borderless Live
  template window owns the single surface. It first shows the theme-aware AI Chat screenshot
  as a link to `/templates/ai-chat/`; when an IntersectionObserver sees the window approach
  (`rootMargin: 0px 0px -30% 0px`, `threshold: 0.35`, viewport ≥ 768px — smaller screens keep
  the poster link because the app is cramped in a 16:10 window), the same-origin
  `components/templates/template-preview.tsx` iframe mounts with the locale query, syncs the
  docs theme through the existing postMessage protocol and fades in over the poster. At
  ≥ 900px with no reduced-motion preference, `.home-template-reveal` settles from 0.92 to 1
  with a view-timeline on scroll entry; otherwise it is static full size. The template gallery
  shots stay in `lib/template-media.ts` and are recaptured with the current zero-chroma
  surface tokens; the `Live components` showcase heading and the template caption row are
  gone.
- **Alternative:** a static screenshot only (the Quiet prototype); flow-scroll `Widen` or
  pinned `Hold` scroll variants; keep the bordered/padded frame or caption row; embed the
  iframe eagerly or use a separate video asset.
- **Reason:** Live keeps width consistent with the rest of the page and shows the real
  workspace — streaming replies, WorkLog, tool rows and composer — instead of a frozen image,
  while lazy loading and the poster keep the initial landing light. Letting the screenshot own
  the surface (with zero-chroma captures) removes the old tint seam and border noise, and the
  shared `TemplatePreview` reuses the theme/locale sync and trusted-message checks already
  tested on the template page.
- **Cost:** the template app bundle and iframe load on approach; template app changes must keep
  the `bdesign-template-*` protocol; the poster and iframe both render template UI, so visual
  baselines depend on the live app; screenshots still need recapturing when tokens or the
  template change; removing the showcase heading drops a Markdown heading from the home
  endpoint.

## D56 — Landing showcase swaps the prompt composer for a change review workbench (2027-01-01)

- **Choice:** the `Live components` showcase keeps its two-column bento, `ShowcaseTile`
  chrome and six existing cards, and replaces the `Prompt composer` card with a
  `ChangeReviewCard` (slot `change-review`) built from `FileTree`, `Diff`, `TestResults`,
  `Badge` and `Button`. Selecting a changed file swaps the unified diff; `Rerun` moves the
  four checks from one failure through `Checking` to `Checks passed`. The card keeps the
  original 30rem content height on desktop, stacks file tree, diff and checks on narrow
  screens, and localizes every label, status and test string through `showcase.json`
  (en and zh-CN). The prompt composer showcase card and its content block are removed.
- **Alternative:** keep the prompt composer card; replace the whole showcase with a Role
  Console concept; tabbed (`Focus`) or inline-accordion (`Stack`) change review layouts; a
  layout-only polish of the original seven cards.
- **Reason:** the live AI Chat template directly above already demonstrates the chat
  transcript, suggestions, model selector and composer, so the old card repeated the
  largest idea on the page. A file tree, unified diff and test results show a different
  slice of bdesign's conversation and agent components with one compact, playable scene,
  and the six remaining cards keep the original showcase rhythm intact.
- **Cost:** the prompt composer is no longer demonstrated on the landing page (the template
  and docs still cover it); the file tree, diff and test list add localized content that
  must stay in sync across en and zh-CN; the stacked mobile card is taller than the fixed
  desktop slot, and the diff pane scrolls horizontally on narrow screens; visual baselines
  and landing e2e assertions move to the new card.

## D57 — Product positioning and promotion strategy live in `docs/product.md` (2027-01-02)

- **Choice:** durable product positioning, audience, naming and distribution constraints, style
  guardrails and the Phase 0–2 promotion strategy live in [`docs/product.md`](docs/product.md),
  linked from [`docs/README.md`](docs/README.md) and both root READMEs. Phase progress, status
  notes and one-off evidence stay in git history and issues. Harness-level agent memory is not a
  source of truth for project strategy.
- **Alternative:** keep strategy only in chat threads and per-harness agent memory; put it in
  README marketing copy only; track phase status in a repo roadmap document.
- **Reason:** strategy agreed in a conversation thread was invisible to new threads, other
  harnesses and other models once the thread ended. Repository files are shared across tools;
  agent memory is provider- and harness-specific. README sells the consumer contract, and a status
  checklist in docs would rot.
- **Cost:** `docs/product.md` must be deliberately updated when positioning or strategy changes;
  it carries no progress markers, so day-to-day status still needs issues or git history.
