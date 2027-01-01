---
version: alpha
name: bdesign
description: A small, verifiable design system for product interfaces, built around semantic tokens and components.
---

# bdesign — Design System Specification

> **This file is the single source of truth.** `packages/tokens` compiles it into `styles.css`,
> `tailwind.css`, `tokens.json` and `tokens.d.ts`. Hand-editing a generated file is a bug;
> `pnpm check` fails when a generated file drifts from this document.
>
> The format follows the open DESIGN.md specification: markdown prose plus YAML design tokens in
> the front matter and in fenced blocks inside their sections. Tokens are normative; prose
> explains how to apply them.

## Overview

bdesign is a small, opinionated design system for product interfaces. It should feel **calm,
precise and warm**: calm because most of the interface is neutral, precise because spacing and
type follow a single scale, and warm because one brand pink carries every primary action.

It reads like a proof sheet bound into a technical manual: numbered stages, hairline rules, mono
captions, and one pink mark where the action is.

The audience is people doing focused work — reviewing projects, triaging tasks, reading status —
often for long stretches. The interface should recede behind the work, never compete with it.

Four principles:

1. **One source of truth.** Values, usage rules and rationale live together in this file.
2. **Semantic by construction.** Components expose roles (`variant`, `size`, `tone`, `state`),
   never styling knobs. Every color is consumed through a semantic or component token.
3. **Verifiable.** One `pnpm check` validates structure, light/dark parity, WCAG contrast, prose
   coverage and generated-file freshness.
4. **Dogfooded.** The documentation site is built with bdesign components and tokens. If the
   system cannot build its own docs, it is not finished.

**Token model.** Mode-agnostic brand colors sit at the top of `colors`; adaptive surface, text,
border and accent roles live under `light` and `dark` with identical names; component tokens map
roles to the specific parts of a component. Components may only reference semantic or component
tokens.

## Colors

The palette is built from one saturated brand pink, a deep plum for text and focus, and a neutral
gray scale for everything structural.

- **Primary (#FFCBF1):** The brand pink. It is a fill, not a text color: the single most
  important action on a screen, a selected indicator, or a tinted callout. On a page it should
  read as one confident gesture, never as a background.
- **On Primary (#201A1B):** Near-black ink tuned for the pink fill. It reaches 12:1 on
  `primary` and is never used as body text elsewhere.
- **Plum (#8C4382):** A deep, desaturated plum for text-role accents and the light-mode focus
  ring. It is legible on every light surface, which is why links and text buttons use it.
- **Plum Light (#FFABEE):** The dark-mode counterpart of plum. It keeps the same hue family and
  restores contrast against near-black surfaces.
- **Neutral:** Zero-chroma gray surfaces and ink; every neutral role is a pure gray with equal red,
  green and blue channels. Surfaces step from `#FFFFFF` to `#E2E2E2` in light mode and from
  `#101010` to `#333333` in dark mode. Steps are small on purpose: hierarchy should be felt, not
  announced.

**Usage rules**

- Use `accent.base` for fills and `accent.text` for text. They are different jobs, even when a
  value happens to be similar.
- Use `content.primary` for text that the user acts on, `content.secondary` for explanation,
  `content.navigation` for resting navigation and tab-like labels, and `content.tertiary` only for
  information the user can safely skip.
- Use `success.base` for explicit confirmed outcomes such as an approved action, never as a default
  completion check: quiet agent completion and checklist marks use `content.tertiary`.
- Never put `content.tertiary` on a raised surface: in light mode it drops below AA on every raised
  step and `surface.muted`, and in dark mode on `surface.raised-highest` and `surface.muted`.
- Borders are split by job: `border.default` for decoration, `border.control` for form controls,
  `border.strong` when the edge must be visible.
- Decorative grids use `decoration.grid`, a faint echo of `border.default`; never use it for
  content, controls or data marks.

### Design Tokens

```yaml
colors:
  brand:
    primary: "#ffcbf1"
    on-primary: "#201a1b"
    plum: "#8c4382"
    plum-light: "#ffabee"
  light:
    surface:
      page: "#ffffff"
      default: "#f8f8f8"
      raised: "#ededed"
      raised-high: "#e7e7e7"
      raised-highest: "#e2e2e2"
      muted: "#e2e2e2"
    content:
      primary: "#1a1a1a"
      secondary: "#454545"
      navigation: "#5f5f5f"
      tertiary: "#6e6e6e"
    border:
      default: "#c4c4c4"
      strong: "#767676"
      control: "#767676"
    decoration:
      grid: "#ececec"
    accent:
      base: "{colors.brand.primary}"
      foreground: "{colors.brand.on-primary}"
      container: "#ffd7f3"
      container-foreground: "#390035"
      muted-container: "#f8daee"
      muted-container-foreground: "#271624"
      text: "{colors.brand.plum}"
    focus:
      ring: "{colors.brand.plum}"
    scrim: "rgb(0 0 0 / 0.4)"
    success:
      base: "#3f6b4a"
      foreground: "#ffffff"
      container: "#c5e8cb"
      container-foreground: "#123b1e"
    warning:
      base: "#805500"
      foreground: "#ffffff"
      container: "#ffe0a3"
      container-foreground: "#3a2800"
    info:
      base: "#486477"
      foreground: "#ffffff"
      container: "#cbe7fa"
      container-foreground: "#102f40"
    error:
      base: "#ba1a1a"
      foreground: "#ffffff"
      container: "#ffdad6"
      container-foreground: "#410002"
  dark:
    surface:
      page: "#101010"
      default: "#101010"
      raised: "#1e1e1e"
      raised-high: "#292929"
      raised-highest: "#333333"
      muted: "#333333"
    content:
      primary: "#e6e6e6"
      secondary: "#c2c2c2"
      navigation: "#9e9e9e"
      tertiary: "#949494"
    border:
      default: "#3f3f3f"
      strong: "#8c8c8c"
      control: "#8c8c8c"
    decoration:
      grid: "#1f1f1f"
    accent:
      base: "{colors.brand.primary}"
      foreground: "{colors.brand.on-primary}"
      container: "#712b68"
      container-foreground: "#ffd7f3"
      muted-container: "#554050"
      muted-container-foreground: "#f8daee"
      text: "{colors.brand.plum-light}"
    focus:
      ring: "{colors.brand.plum-light}"
    scrim: "rgb(0 0 0 / 0.4)"
    success:
      base: "#a9d5ae"
      foreground: "#17351d"
      container: "#28512e"
      container-foreground: "#c5e8cb"
    warning:
      base: "#ebc172"
      foreground: "#3a2800"
      container: "#5a4300"
      container-foreground: "#ffe0a3"
    info:
      base: "#a9cce2"
      foreground: "#123142"
      container: "#294a5c"
      container-foreground: "#cbe7fa"
    error:
      base: "#ffb4ab"
      foreground: "#690005"
      container: "#93000a"
      container-foreground: "#ffb4ab"
```

**Semantic roles**

- **`surface.page`** — the page background. Use: `body` and full-bleed containers. Avoid: placing it inside a card. Why: it sits only one step above `surface.default` (and shares its dark-mode value), so stacking them flattens the page.
- **`surface.default`** — the default content surface. Use: cards, dialogs, input wells. Avoid: the page root. Why: in light mode it is slightly dimmer than `surface.page`; in dark mode it matches `surface.page`, so cards read as raised through `border.default` and floating layers through `elevation-overlay`.
- **`surface.raised`** — one step up. Use: secondary containers, hovered rows. Avoid: long-form reading areas.
- **`surface.raised-high`** — two steps up. Use: nested containers; no shipped component consumes it yet. Avoid: large backgrounds; the step is small.
- **`surface.raised-highest`** — three steps up. Use: the strongest surface step where a design needs a fourth level; no shipped component consumes it yet. Avoid: treating it as de-emphasis; that is `surface.muted`.
- **`surface.muted`** — de-emphasized surface. Use: muted badges, disabled regions, empty states. Avoid: primary content cards.
- **`content.primary`** — primary text. Use: headings, body copy, actionable labels. Avoid: supporting metadata. Why: it stays at ≥ 13:1 in light and ≥ 9.5:1 in dark on every surface, so it never needs re-checking.
- **`content.secondary`** — supporting text. Use: descriptions, metadata, input placeholders. Avoid: long-form paragraphs.
- **`content.navigation`** — resting navigation text. Use: resting navigation and tab-like interactive labels, such as top-level docs table-of-contents labels; hover and active states move to `content.primary`, while deeper nested anchors may step down to `content.tertiary`. Avoid: body copy, explanatory text, static metadata (use `content.primary`, `content.secondary` or `content.tertiary`). Why: it reaches WCAG AA on every surface in both modes — at least 4.92:1 in light and 4.71:1 in dark — so navigation labels can sit on `surface.page`, `surface.default`, `surface.raised*` or `surface.muted` without the contrast failures of `content.tertiary`.
- **`content.tertiary`** — skippable information. Use: table units, timestamps, disabled labels. Avoid: `surface.raised*`; in light mode contrast falls below AA on every raised step and `surface.muted`, and in dark mode on `surface.raised-highest` and `surface.muted`. Why: it trades legibility for hierarchy, and only on page/default.
- **`border.default`** — decorative divider. Use: card outlines, separators. Avoid: form-control boundaries. Why: it is decorative and does not carry the 3:1 non-text requirement.
- **`border.strong`** — emphasized edge. Use: containers that need a visible boundary, outlined buttons. Avoid: hairline dividers.
- **`border.control`** — form control boundary. Use: inputs, textareas, selects. Why: it keeps ≥ 4:1 against `surface.default`.
- **`decoration.grid`** — decorative paper-grid line. Use: the landing hero and 404 backdrop grid. Avoid: content surfaces, controls or data marks. Why: it is `border.default` mixed 32% over `surface.page`, so it stays fainter than every real border.
- **`accent.base`** — brand fill. Use: filled buttons, selected indicators. Avoid: page or section backgrounds and text. Why: a saturated fill is legible as a shape, not as a text color.
- **`accent.foreground`** — ink on `accent.base`. Use: labels on filled buttons. Avoid: any other background.
- **`accent.container`** — accent-tinted container. Use: selected chips, tinted callouts. Avoid: whole page backgrounds.
- **`accent.container-foreground`** — ink on `accent.container`. Use: labels inside tinted callouts.
- **`accent.muted-container`** — tonal fill. Use: `tonal` buttons, removable-chip hover. Avoid: the single primary action. Why: this is the default secondary emphasis.
- **`accent.muted-container-foreground`** — ink on `accent.muted-container`. Use: tonal labels.
- **`accent.text`** — text-role accent. Use: text buttons, links, inline emphasis. Avoid: fills. Why: it shares a value with `focus.ring` but exists separately so a focus change cannot silently recolor text.
- **`focus.ring`** — keyboard focus ring. Use: `:focus-visible` outlines only. Avoid: text color. Why: same value as `accent.text` today, but a different responsibility.
- **`scrim`** — modal backdrop. Use: Dialog backdrops. Avoid: page gradients.
- **`success.base`** / **`success.foreground`** / **`success.container`** / **`success.container-foreground`** — positive state. Use: saved and confirmed states. Avoid: generic decoration.
- **`warning.base`** / **`warning.foreground`** / **`warning.container`** / **`warning.container-foreground`** — caution state. Use: non-blocking warnings. Avoid: destructive confirmations; use `error`.
- **`info.base`** / **`info.foreground`** / **`info.container`** / **`info.container-foreground`** — informational state. Use: neutral notices. Avoid: success or warning meaning.
- **`error.base`** / **`error.foreground`** / **`error.container`** / **`error.container-foreground`** — failure state. Use: destructive actions and validation errors.

## Typography

The stack leads with the system UI font and names Chinese fallbacks before the generic families,
so CJK text renders with PingFang on macOS and YaHei on Windows instead of a serif default.
Consume type through role utilities (`text-display-lg` through `text-code`); raw weight
(`font-semibold`), `leading-*`, `tracking-*` and raw size (`text-sm`) utilities are rejected by
`pnpm lint` in TS/TSX source and `pnpm check` in CSS. Line-heights are unitless ratios, not pixel values: each role keeps its
line-height proportion if a consumer scales the font size, and the ratio reproduces the same
rendered line-height at the role's authored size (for example `display-lg` 64 × 1.0625 = 68).
Tracking is script-specific: an optional `letterSpacing` em value is intended for Latin type and
must be scoped to Latin when used; never apply it to CJK text. Only `display-lg` ships one
(−0.03em); the React stylesheet and the docs site reset it under `:lang(zh)`, and all other roles
and CJK tracking stay 0. The docs site sets `text-autospace: normal` on `body` as progressive
enhancement, so browsers that implement CSS Text 4 add automatic spacing between CJK and Latin
or numeric runs without manual spaces; browsers without support ignore the declaration and remain
readable.

**Roles**

- **`display-lg`** (64/68, 700, Latin tracking −0.03em) — the landing-page hero title. Use: the
  single hero headline on a landing page. Avoid: dense UI, cards, body copy and section titles.
- **`headline-xl`** (32/40, 700) — the largest page or section title below the display size. Use:
  page titles and major section headings. Avoid: card titles, labels and dense UI.
- **`headline-lg`** (24/32, 700) — a page or large section title. Use: page heads and top-level
  section titles. Avoid: card titles, dense rows and body copy.
- **`headline-md`** (18/28, 700) — the default section title. Use: standard section headings and
  subsections. Avoid: card titles in dense grids and body copy.
- **`headline-sm`** (16/24, 700) — a card or subsection title. Use: card titles, dialog titles and
  compact subsections. Avoid: page titles and long paragraphs.
- **`body-lg`** (16/24, 400) — reading-size body copy. Use: reading surfaces, lead paragraphs and
  long-form text. Avoid: dense controls, labels and tables.
- **`body-md`** (14/20, 400) — the default body size. Use: working interface copy, paragraphs and
  descriptions. Avoid: hero copy and labels that need 500–600 weight.
- **`body-sm`** (12/16, 400) — dense secondary text. Use: dense metadata, helper text and secondary
  paragraphs. Avoid: primary reading copy and long-form prose.
- **`label-lg`** (16/24, 500) — large action label. Use: page-header and dialog primary actions such
  as `Button` `lg`. Avoid: body copy and multi-line labels.
- **`label-md`** (14/20, 500) — form and compact action labels. Use: form labels, buttons and
  compact controls. Avoid: paragraphs and two-line labels; use body copy instead.
- **`label-sm`** (12/16, 600) — small inline labels. Use: chips, badges, dense inline labels and
  tabular tags. Avoid: form labels that need reading weight and body copy.
- **`caption`** (11/1.333, 600) — one small step below `body-sm`. Use: dense metadata such as table
  units and timestamps. Avoid: body copy and labels that carry an action.
- **`code`** (13/1.5, 400) — the only monospace level. Use: token names, code blocks and tabular
  identifiers. Avoid: body copy and headings.

**Descenders and clipping**

System UI fonts reach an ascent + descent of up to 1.4em (PingFang SC 1.4, Segoe UI 1.33,
SF Pro 1.19), so a role whose line-height ratio is below 1.4 can let glyph ink extend up to
`(1.4 − ratio) / 2 × font-size` above and below its line box; `display-lg` (1.0625) can
overflow by about 0.17em on each side. Never clip that band: `truncate`, `line-clamp-*` and
clipping boxes (`overflow: hidden | clip | auto | scroll`) may wrap a tight-leading role only
when their padding clears the band on both sides — at least `(1.4 − ratio) / 2 × font-size`
(0.17em when set on the text itself; 10.8px for `display-lg`) — and content below reserves
the same bottom clearance so descenders never touch it. Prefer wrapping (`wrap-anywhere`) when
a tight-leading sample or label cannot fit horizontally; if it must truncate, keep the same
padding clearance. The rendered typography gate (`pnpm test:e2e`,
`apps/docs/e2e/typography-overflow.spec.ts`) measures this band for every text fragment on
every sitemap page and fails any clipping box that cuts it by more than 0.5px.

**Choreography**

- **Headlines:** 700 only. Never 600 "almost bold" for a headline; the jump from body to heading
  should be unmistakable. `display-*` and `headline-*` roles are 700; `body-*` roles are 400.
- **Labels:** 500–600 and short. A label that needs two lines is body copy with the wrong style.

### Design Tokens

```yaml
typography:
  display-lg:
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", Roboto, Helvetica, Arial, sans-serif'
    fontSize: 64px
    fontWeight: 700
    lineHeight: 1.0625
    letterSpacing: -0.03em
  headline-xl:
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", Roboto, Helvetica, Arial, sans-serif'
    fontSize: 32px
    fontWeight: 700
    lineHeight: 1.25
  headline-lg:
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", Roboto, Helvetica, Arial, sans-serif'
    fontSize: 24px
    fontWeight: 700
    lineHeight: 1.3333
  headline-md:
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", Roboto, Helvetica, Arial, sans-serif'
    fontSize: 18px
    fontWeight: 700
    lineHeight: 1.5556
  headline-sm:
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", Roboto, Helvetica, Arial, sans-serif'
    fontSize: 16px
    fontWeight: 700
    lineHeight: 1.5
  body-lg:
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", Roboto, Helvetica, Arial, sans-serif'
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
  body-md:
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", Roboto, Helvetica, Arial, sans-serif'
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.4286
  body-sm:
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", Roboto, Helvetica, Arial, sans-serif'
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.3333
  label-lg:
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", Roboto, Helvetica, Arial, sans-serif'
    fontSize: 16px
    fontWeight: 500
    lineHeight: 1.5
  label-md:
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", Roboto, Helvetica, Arial, sans-serif'
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.4286
  label-sm:
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", Roboto, Helvetica, Arial, sans-serif'
    fontSize: 12px
    fontWeight: 600
    lineHeight: 1.3333
  caption:
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", Roboto, Helvetica, Arial, sans-serif'
    fontSize: 11px
    fontWeight: 600
    lineHeight: 1.333
  code:
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace'
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.5
```

## Layout

A 4px base grid. The scale is intentionally short: if a layout needs a value that is not on the
scale, the layout is probably wrong, not the scale.

The site shell is full-bleed with no maximum width and a **20px** inline gutter; the docs shell
adds **24px** block padding. Every docs section — prose, code blocks, tables, card grids, live
demos and figures — aligns to one centered reading column capped at **48rem**; content wider than
the column scrolls horizontally inside its own container. Nested grids handle their own columns.
Layout primitives (`Stack`, `Inline`) are out of scope until the same pattern has been
hand-written three times.

The reading column (`content-max-width`, 48rem) is the layout bound, not a line-length target.
Running prose inside that column is capped per block by a language-aware measure: `measure-prose`
(65ch) for Latin scripts and `measure-prose-cjk` (40ic) for Chinese text. The `ch` unit is the
advance width of the current font's "0" and `ic` is the advance width of an ideographic character,
so 65ch stays near 80 Latin characters and 40ic stays near 40 CJK characters as font, size or zoom
changes. Cards, dialogs, demos, tables, code blocks and media keep their own layout widths and are
bounded only by the reading column; a prose block selects `measure-prose-cjk` when its element's
language is Chinese (for example under `:lang(zh)`), and headings keep their layout container
rather than the prose measure.

Overlay conversation geometry uses one **transcript top inset** — scrollport top padding plus
content column top padding — so jumps, active locators and the natural first row share the same
clearance. In the AI Chat template that is 8px (`MessageScroller` `p-2`) + 64px (`pt-16`) = **72px**,
which keeps a target 16px below the 56px overlay header; the 88px (5.5rem) `ProgressiveBlur` softens
content passing behind that header but never replaces spacing. Above an overlay composer shell keep
**16px** clearance: the same 8px scroll padding + `ComposerLane`'s default 8px top padding; never
zero the lane's top padding or add a blank band. Message actions sit **8px** below the body in a
fixed 28px row; 28px icon-only actions pull 6px toward the text edge on fine pointers (`-ms-1.5`) to
optically align their glyphs, and reset on coarse pointers where targets grow to 44px.

### Design Tokens

```yaml
spacing:
  unit: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  "2xl": 40px
  page-gutter: 20px
  page-block: 24px
  content-max-width: 48rem
  measure-prose: 65ch
  measure-prose-cjk: 40ic
```

## Elevation & Depth

There are two ways to separate a surface from what is behind it, and they are not interchangeable:

1. **A surface step** (`surface.default` → `surface.raised`) for persistent hierarchy inside a page.
2. **A shadow** for something that floats above the page and can be dismissed — dialogs, menus,
   popovers, toasts.

A card uses `surface.default` plus `border.default`, never a shadow. Floating layers use
`surface.default` plus `elevation-overlay`. Shadows are neutral black at low alpha so they never
tint the surface underneath, in either mode.

`elevation-sm` is the subtle lift used by a selected tab. `elevation-overlay` is the larger lift
used by every dismissible overlay. Both are component tokens defined in the Components section;
this section defines when to use them.

**Surface ownership**

A frame owns the surface beneath its panes, and nesting never repeats a surface:

- **One frame, one surface.** The frame decides the background. A pane inside it either stays
  transparent and inherits that surface, or fills its entire area with one surface — including any
  space left open by `min-height` — instead of painting a different surface only behind its
  content. A code or preview panel that needs its own surface must cover the whole panel, not just
  the content height.
- **Nested groups step down one level.** A row or selected item on `surface.raised` uses
  `surface.default` or `surface.page`, never `surface.raised` inside `surface.raised`.
- **Surface roles** are defined under Colors; the docs gate in
  `apps/docs/e2e/surface-ownership.spec.ts` enforces these rules in light and dark mode.

## Shapes

Radii are size-specific, not role-specific. Controls that are fully round (`Button`, `Chip`,
`Avatar`) use `full`. Containers use `lg`. A nested radius is the outer radius minus the inner
padding: a media block inside a card with 8px padding uses `sm`.

`lg` and `xl` share 12px intentionally; they are different names for the same visual step so that
component code can talk about "large" and "extra large" without introducing a fourth size.

`Button` and `IconButton` own their radius: callers never pass `rounded-*` overrides. Raw
`<button>` action controls use `rounded-full`; only clickable surface tiles (for example swatch
tiles) may use container or nested radius and mark themselves `data-shape="surface"`. `pnpm lint`
enforces both.

### Design Tokens

```yaml
rounded:
  sm: 8px
  md: 10px
  lg: 12px
  xl: 12px
  "2xl": 16px
  "3xl": 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion carries state, not decoration.

- **State changes** land in 150ms with a symmetric curve. Anything slower than 200ms on a hover
  feels broken.
- **Arrival** is the one-shot "this just landed" highlight. It fires once, never loops, and is
  the only non-looping motion allowed to last longer than a second.
- **Stream-in** is for content that arrives in chunks from a network. It is block-level: new blocks
  start at opacity 0 and resolve in 600ms with `ease-out`; apply it to the inserted block, never to
  every token. It may repeat for as long as the stream lasts, but only on content that just
  arrived.
- **Blur-in** is for streamed plain text at word or grapheme granularity, layered on block-level
  stream-in: only newly arrived words or graphemes start at `opacity: 0; filter: blur(4px)` and
  resolve to `opacity: 1; filter: blur(0)` over the `blur-in` duration (150ms, `ease-out`).
  Previously arrived words never replay. Stagger newly arrived units 40ms apart, with a schedule
  backlog cap of 320ms so fast streams stay caught up instead of queueing unbounded delays. CJK text
  splits per grapheme (`Intl.Segmenter` when available); `pre`, fenced code, tables, `svg` and
  `math` are skipped and keep block-level stream-in. Under reduced motion there is no blur and no
  fade: text appears at full opacity.
- **Phase swap** replaces one state with another: the old state exits in 280ms and the new one
  enters in 320ms with a short overlap. Exit faster than enter, or the change feels stuck.
- **Panel** is a surface that changes the layout beside it. Move the panel with `translate` and
  use FLIP or View Transitions for the reflow; never animate `width`, `height`, `top` or `left`.
- **Activity loops** (`spin`) mark work with no known duration. A loop may run only while the
  work is real, and it must be paired with a status word; a bare spinner is not a status.
- **Shimmer** is a slow linear highlight over a status word: a constant dim base stays visible for
  the whole loop, and one fixed-width `content.primary` highlight band sweeps across the full word
  (never a 200% background that leaves the text most of the cycle). The dim stop is mixed from
  `content.secondary` toward transparent (never `content.tertiary`) and stays at or above 4.5:1 on
  `surface.muted`. It uses `motion.shimmer` (1800ms, linear) and may loop only while the work is
  real. Under reduced motion the word is a static `content.secondary` label.
- **Skeleton** is a placeholder sweep for a structure whose shape is already known: a narrow
  band moves linearly across a repeating gradient tile so each loop ends where the next begins.
  It is decorative (`aria-hidden`) and becomes a static `surface.muted` block under reduced
  motion.
- **Typing dots** are the short-wait loop: three dots rise in sequence, 150ms apart. The same
  loop drives the single status dot. Under reduced motion the dots are static.
- **Caret blink** belongs only to explicit caret presentations, such as the `StreamingText`
  `caret` variant and `Reasoning` while thinking. It uses a stepped blink, appears only while
  text is streaming, and stays visible but still under reduced motion. Streamed `Markdown`
  answers and `StreamingText` `blur-in` never render a trailing caret and expose no caret prop;
  blur-in is the streaming answer presentation. AI surfaces — AI Pattern demos and templates —
  keep blur-in and never render a caret; `pnpm lint` rejects typewriter/caret variants, stale
  `caret` attributes and streaming `Reasoning`/`Terminal` in `ai-*.demo*.tsx` and
  `templates/*/src`.
- **Typewriter** reveals short copy one character at a time at a fixed cadence. It is an aesthetic
  choice for short non-AI intros, never for long answers and never for AI or assistant answers;
  under reduced motion the full text appears at once.
- **Markdown flash** is a one-shot highlight when a markdown token (bold, link, code) commits at a
  safe boundary. It never loops; under reduced motion the committed token keeps a static
  `accent.container` background instead.
- **Row in** is how a new timeline or transcript row arrives: opacity and `translate` only, never
  height. The row is already in the layout when it animates. Disclosure bodies follow the same rule:
  expansion changes layout immediately and animates only opacity and translate; never transition
  height.
- **Shake** is a one-shot error signal. It fires once per failure; under reduced motion the error
  text and retry action carry the information without movement.
- **What does not move:** page layout, lists reordering without a clear cause, and layout
  properties animated directly. Animate `transform` and `opacity`; animate color or border-color
  when the color change is the point.
- **Reduced motion:** under `prefers-reduced-motion: reduce`, remove transforms, filters, fades and
  loops but keep the information. Streamed text appears at full opacity, the phase swap becomes an
  instant replacement, and the activity loop becomes a static status word. Markdown commits keep a
  static highlight, and the caret stays still.

### Design Tokens

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.4, 0, 0.2, 1)
  arrival:
    duration: 2200ms
    delay: 0ms
    timingFunction: ease-out
  stream-in:
    duration: 600ms
    delay: 0ms
    timingFunction: ease-out
  blur-in:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  swap-out:
    duration: 280ms
    delay: 0ms
    timingFunction: ease-out
  swap-in:
    duration: 320ms
    delay: 0ms
    timingFunction: cubic-bezier(0.32, 0.72, 0, 1)
  panel:
    duration: 380ms
    delay: 0ms
    timingFunction: cubic-bezier(0.32, 0.72, 0, 1)
  spin:
    duration: 800ms
    delay: 0ms
    timingFunction: linear
  shimmer:
    duration: 1800ms
    delay: 0ms
    timingFunction: linear
  skeleton:
    duration: 1400ms
    delay: 0ms
    timingFunction: linear
  typing-dots:
    duration: 1200ms
    delay: 150ms
    timingFunction: ease-in-out
  caret-blink:
    duration: 1000ms
    delay: 0ms
    timingFunction: steps(1, end)
  typewriter:
    duration: 45ms
    delay: 0ms
    timingFunction: steps(1, end)
  markdown-flash:
    duration: 700ms
    delay: 0ms
    timingFunction: ease-out
  row-in:
    duration: 300ms
    delay: 0ms
    timingFunction: cubic-bezier(0.4, 0, 0.2, 1)
  shake:
    duration: 300ms
    delay: 0ms
    timingFunction: ease-in-out
```

## Voice & Content Strategy

- **Tone of voice:** Precise, calm and matter-of-fact. Interfaces state what happened and what can
  be done next. Avoid exclamation marks, marketing adjectives, and "oops" style apologies.
- **Capitalization:** Sentence case for headings, buttons, form labels and menu items. Proper nouns
  keep their own casing. Chinese copy has no casing rule, so punctuation carries the tone: use the
  full-width Chinese comma and period, and no terminal period on labels or buttons.
- **Terminology:** Use "项目" for a project, "任务" for a task, "成员" for a member, and "设置" for
  settings. Do not alternate with "工作区", "待办" or "用户" for the same concept. One word per
  concept, everywhere.
- **Button and action labels:** Use a verb phrase naming the outcome — "保存", "创建项目",
  "删除成员" — never "确定", "提交" or "好的". Destructive labels name the object: "删除项目",
  not "删除".
- **Empty, loading and error states:** Empty states say what belongs in the space and offer the
  action that creates it. Error messages say what failed and what to do next; they never blame the
  user. Loading states name the work ("正在同步项目…"), not a bare spinner.
- **Numbers, dates and units:** Dates in tables use `YYYY-MM-DD`. Activity feeds use relative time
  ("3&nbsp;分钟前") up to seven days, then an absolute date. Value–unit pairs in rendered UI copy use a
  non-breaking space (U+00A0, e.g. `128&nbsp;GB` in HTML or JSX, `\u00a0` in JSON and strings) for
  time and duration (`3&nbsp;minutes`, `12&nbsp;seconds`), rate (`60&nbsp;fps`), data
  (`128&nbsp;GB`) and character limits (`24&nbsp;characters`) so the pair never wraps. Counts of
  steps, items and other generic counters (for example `3 steps`, `3 步`, `25 sources`) keep
  ordinary spaces, as do code examples and compact identifier-style notation (`600ms`, `48rem`).
  Percentages have no space (`12%`).

## Components

Components expose roles. They never accept `color`, `padding`, `fontSize` or a raw style override
as a prop. The full API contract lives next to each implementation in `*.meta.json`; this section
defines the shared color contract and the selection tree.

Each `meta.json` lists the **complete** variant, size and tone sets, plus the default. An unlisted
value is a bug: `pnpm check` fails when the component source and the metadata disagree in either
direction.

**Selection tree**

```text
Need to start an action?
├─ Icon only, tight space ........................ IconButton
└─ Has a label .................................. Button
   ├─ The one most important action on screen .... variant="filled"
   ├─ Secondary action (default) ................. variant="tonal"
   ├─ Low emphasis, e.g. cancel .................. variant="text"
   ├─ Needs a visible boundary ................... variant="outlined"
   └─ Inside a toolbar or menu ................... variant="ghost"

Need to show status?
├─ Short, inline, one word ...................... Badge
├─ Interactive, removable, filter-like .......... Chip
└─ Identity ..................................... Avatar
```

**Agent work rows**

Agent reasoning, tool, source, plan and task rows read as quiet text rows, not cards: text-only by
default, with an optional icon only when it carries real semantic meaning (a tool, source or
subagent glyph) — never a sparkle, brain, spinner, alert or completion check as decoration. Rows use
`body-md` 14/20 at rest in `content.secondary`, with no card surface, circular base, vertical rail,
left hairline or full-row hover fill; hover, focus and open brighten the title to `content.primary`.
Running titles carry the shimmer sweep; completed rows settle without a green check, and errors use
`error.base`. Screen-reader status words stay present as `sr-only` suffixes. Expanded detail aligns
under the row title (`pl-0` without an icon, `pl-6` with one) and never draws a left border.

`WorkLog` wraps one turn's reasoning and tool rows behind a text-only summary: open while running,
auto-collapsing on `running → done` unless the user toggled it or focus is inside the body; `error`
and `stopped` stay open with a static, non-collapsible header. Child rows indent **16px** with a
**4px** rhythm, child details align to their own titles, and the answer returns to the outer column
edge. The header carries no leading icon; an optional non-ticking live announcement names state
changes without per-second timers or reasoning text.

**Conversation surfaces**

`MessageScroller` reserves exactly `--chat-composer-inset` at its bottom (no extra blank band) and
keeps stick-to-bottom engaged when content, viewport or composer inset resizes. `ComposerLane` stays
transparent and `pointer-events: none` above the composer shell so transcript content passes behind
the rounded surface; only its 12px bottom strip is `surface.page`, and its default 8px top padding
composes with the scroller's 8px padding for 16px clearance above the shell. `ProgressiveBlur` is a
5.5rem top softening layer, not a mask or a spacing hack. `MessageRail` is a 48px minimap hidden on
coarse pointers; the caller owns jump positioning, and both the jump target and active tick use the
transcript top inset so neither lands under an overlay header. `PromptInput` stacks multiline once
text wraps at the stable single-row width, caps at five visible lines with a top-only 1.5rem fade,
and keeps the send/stop icon labels stable. `Message` actions reveal on hover or focus without
shifting the row, use an 8px top gap, and align 28px icon targets optically with the text edge.

**Shared color contract**

| Component            | Fill                     | Ink                                 | Border           |
| -------------------- | ------------------------ | ----------------------------------- | ---------------- |
| `Button` filled      | `accent.base`            | `accent.foreground`                 | none             |
| `Button` tonal       | `accent.muted-container` | `accent.muted-container-foreground` | none             |
| `Button` text        | transparent              | `accent.text`                       | none             |
| `Button` outlined    | transparent              | `accent.text`                       | `border.strong`  |
| `Button` ghost       | transparent              | `content.primary`                   | none             |
| `Card`               | `surface.default`        | `content.primary`                   | `border.default` |
| `Input` / `Textarea` | `surface.default`        | `content.primary`                   | `border.control` |

**Correct / incorrect**

```tsx
// Correct: role, not style
<Button variant="filled" size="md">保存</Button>

// Incorrect: styling as API
<Button bg="#ffcbf1" paddingX={24} fontSize={14}>保存</Button>
```

**Limits** (also machine-readable in each `meta.json`): one `filled` Button per view;
`filledPerView` is advisory, `labelChars` is a soft limit. Icon-only actions must use
`IconButton` with an accessible label. `Button` also ships an `xs` size for inline controls
such as citations and dense message toolbars; it is not for primary actions. `xs` is 28px high
and is an explicit inline exception to the 48px primary target; it still meets WCAG 2.5.8's
24px minimum. Never use `xs` for the main action on a view.

### Design Tokens

```yaml
components:
  button-primary:
    backgroundColor: "{colors.light.accent.base}"
    textColor: "{colors.light.accent.foreground}"
    rounded: "{rounded.full}"
  button-secondary:
    backgroundColor: "{colors.light.accent.muted-container}"
    textColor: "{colors.light.accent.muted-container-foreground}"
    rounded: "{rounded.full}"
  card:
    backgroundColor: "{colors.light.surface.default}"
    textColor: "{colors.light.content.primary}"
    rounded: "{rounded.lg}"
  input:
    backgroundColor: "{colors.light.surface.default}"
    textColor: "{colors.light.content.primary}"
    rounded: "{rounded.md}"
  elevation-sm:
    boxShadow: "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)"
  elevation-overlay:
    boxShadow: "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)"
```

## Do's and Don'ts

**Do**

- Use a semantic token or a component token. If neither fits, the system is missing a token — add
  it here before adding a raw value.
- Use `accent.text` for text and `accent.base` for fills.
- Use `border.control` on inputs and `border.default` for decoration.
- Use `content.navigation` for navigation labels at rest, and move them to `content.primary` on
  hover or when active.
- Use a surface step for hierarchy inside a page and `elevation-overlay` for floating layers.
- Put the single most important action in `filled`; everything else defaults to `tonal`.
- Keep agent work rows quiet and text-first; align expanded detail under its title and fold finished
  work behind `WorkLog` unless a decision or failure must stay visible.
- Derive overlay header clearance and composer clearance from layout (transcript top inset and lane
  padding) rather than hardcoded jumps.

**Don't**

- Don't use `accent.base` as a text color. Use `accent.text`.
- Don't put `content.tertiary` on a raised surface; contrast falls below AA in light mode on every raised step and in dark mode on `surface.raised-highest` and `surface.muted`.
- Don't use `content.navigation` for body copy, explanatory text or static metadata; it is only
  for resting navigation labels.
- Don't add a second `filled` button to the same view.
- Don't animate `height`, `width` or `top`.
- Don't add default status glyphs, green completion checks, sparkles, cards, vertical rails or
  full-row hover fills to quiet agent rows.
- Don't paint the overlay composer lane above the shell, zero its top padding, or let rail targets
  land under the overlay header or top blur.
- Don't repeat a parent surface inside a frame or paint a different surface only behind content;
  let each frame own one surface and step nested groups down a level (see Elevation & Depth).
- Don't import from `@base-ui/react` in application code; import bdesign's wrapped components
  instead.
- Don't hand-edit generated CSS or JSON. Edit this file and rebuild.

## Appendix — Token naming

Canonical names are the only names. There is no alias layer: a consumer that wants a role uses the
role name, and a token that no component uses is not part of the system.

| Group      | Tokens                                                                                                                                                                                            |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Palette    | `brand.primary`, `brand.on-primary`, `brand.plum`, `brand.plum-light`                                                                                                                             |
| Surface    | `surface.page`, `surface.default`, `surface.raised`, `surface.raised-high`, `surface.raised-highest`, `surface.muted`                                                                             |
| Content    | `content.primary`, `content.secondary`, `content.navigation`, `content.tertiary`                                                                                                                  |
| Border     | `border.default`, `border.strong`, `border.control`                                                                                                                                               |
| Decoration | `decoration.grid`                                                                                                                                                                                 |
| Accent     | `accent.base`, `accent.foreground`, `accent.container`, `accent.container-foreground`, `accent.muted-container`, `accent.muted-container-foreground`, `accent.text`                               |
| Focus      | `focus.ring`, `scrim`                                                                                                                                                                             |
| Feedback   | `success.*`, `warning.*`, `info.*`, `error.*` (`base`, `foreground`, `container`, `container-foreground`)                                                                                         |
| Typography | `display-lg`, `headline-xl`, `headline-lg`, `headline-md`, `headline-sm`, `body-lg`, `body-md`, `body-sm`, `label-lg`, `label-md`, `label-sm`, `caption`, `code`                                  |
| Spacing    | `unit`, `xs`, `sm`, `md`, `lg`, `xl`, `2xl`, `page-gutter`, `page-block`, `content-max-width`, `measure-prose`, `measure-prose-cjk`                                                               |
| Rounded    | `sm`, `md`, `lg`, `xl`, `2xl`, `3xl`, `full`                                                                                                                                                      |
| Motion     | `state-change`, `arrival`, `stream-in`, `blur-in`, `swap-out`, `swap-in`, `panel`, `spin`, `shimmer`, `skeleton`, `typing-dots`, `caret-blink`, `typewriter`, `markdown-flash`, `row-in`, `shake` |
| Components | `button-primary`, `button-secondary`, `card`, `input`, `elevation-sm`, `elevation-overlay`                                                                                                        |
