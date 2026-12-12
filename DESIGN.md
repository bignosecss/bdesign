# bdesign — Design System Specification

> **This file is the single source of truth.** `packages/tokens` compiles it into
> `styles.css`, `tailwind.css`, `tokens.json` and `tokens.d.ts`. Hand-editing a generated file
> is a bug; `pnpm check` fails when a generated file drifts from this document.
>
> Section order follows the Google DESIGN.md alpha specification. Sections marked
> `omitted` are intentionally empty for v0.1 and will be filled when there is something
> real to say.

## 1. Overview

bdesign is a small, opinionated design system with four qualities:

1. **One source of truth.** Values, usage rules and rationale live together in this file.
2. **Semantic by construction.** Components expose roles (`variant`, `size`, `tone`, `state`),
   never styling knobs. Every color is consumed through a semantic or component token.
3. **Verifiable.** A single `pnpm check` validates structure, light/dark parity, WCAG contrast,
   prose coverage and generated-file freshness. Style rules are enforced by a checker, not by
   review memory.
4. **Dogfooded.** The documentation site is built with bdesign components and tokens. If the
   system cannot build its own docs, it is not finished.

**Token model.** Three layers:

```text
Primitives (brand constants, OKLCH output)
    ↓
Semantic roles (surface / content / border / accent / focus / feedback, same names in light & dark)
    ↓
Component tokens (button.*, card.*, input.*)
```

Components may only reference semantic or component tokens. A component that reads a
primitive (`--primitive-brand-pink`) or a raw value (`#ffcbf1`, `rgb(...)`, `oklch(...)`) is a bug.

**Color authoring note (v0.1).** Semantic colors are authored as the exact sRGB hex values that
`anran-workbuddy` ships today, so this release is pixel-identical. `build.mjs` converts them to
OKLCH on output and asserts that each value round-trips back to the original hex exactly. A
hand-authored OKLCH ramp is deferred to v0.2; see `DECISIONS.md` (D8).

**Scope for v0.1.** light/dark only. No multi-brand editor. No business components
(`IssueSection`, `MissingSection` stay in the app).

## 2. Colors

### 2.1 Layer 1 — Primitives

Primitives are the only literal color values in the system. Everything else references them or
another semantic role. The v0.1 set is deliberately small: only colors that are genuinely
reused across roles are promoted.

- **`brand.pink`** — the brand fill (`#ffcbf1`). Use: `accent` and `accent.*` roles. Avoid: direct use in components.
- **`brand.on-pink`** — ink for the pink fill (`#201a1b`). Use: `accent.foreground`. Avoid: as body text color.
- **`brand.plum`** — deep plum used for text and focus (`#8c4382`). Use: light-mode `accent.text` / `focus.ring`.
- **`brand.plum-light`** — light plum for dark mode (`#ffabee`). Use: dark-mode `accent.text` / `focus.ring`.

### 2.2 Layer 2 — Semantic roles

The same role names exist in **both** light and dark. A missing role in either mode fails
`pnpm check`. Every role below is documented with Use / Avoid / Why; that prose is also
validated for coverage.

**Surfaces**

- **`surface.page`** — the page background. Use: `body`, full-bleed page containers. Avoid: laying it inside a card. Why: it sits only two steps above `surface.default`; stacking them flattens the page.
- **`surface.default`** — the default content surface. Use: cards, dialogs, input wells. Avoid: the page root. Why: slightly dimmer than `surface.page` so content surfaces read as raised.
- **`surface.raised`** — one step up. Use: secondary containers, hovered rows. Avoid: long-form reading areas. Why: shares a value with `surface.subtle` but means "higher", not "quieter".
- **`surface.raised-high`** — two steps up. Use: nested containers, menus. Avoid: large backgrounds. Why: each step is small; large areas of it look muddy.
- **`surface.raised-highest`** — three steps up. Use: topmost surfaces, selected rows. Avoid: treating it as an alias for `surface.muted`. Why: this is elevation; `muted` is de-emphasis.
- **`surface.muted`** — de-emphasized surface. Use: muted badges, disabled regions, empty states. Avoid: primary content cards. Why: it visually recedes; putting real content on it fights the hierarchy.
- **`surface.subtle`** — secondary surface. Use: zebra rows, block separators. Avoid: containers that need a strong edge. Why: it is quiet by design and does not replace `border.default`.

**Content**

- **`content.primary`** — primary text. Use: headings, body copy, actionable labels. Avoid: secondary metadata. Why: it keeps ≥ 12:1 on every light surface, so it never has to be re-checked.
- **`content.secondary`** — supporting text. Use: descriptions, metadata, input placeholders. Avoid: long-form paragraphs. Why: one step below primary but still ≥ 7:1 on page/default.
- **`content.tertiary`** — skippable information. Use: table units, timestamps, disabled labels. Avoid: `surface.raised*` — it measures ~3.8:1 there, below AA; use `content.secondary`. Why: it trades legibility for hierarchy; it is not "lighter body text".

**Borders**

- **`border.default`** — decorative divider. Use: card outlines, separators. Avoid: form-control boundaries. Why: it is decorative and does not carry the 3:1 non-text contrast requirement.
- **`border.strong`** — emphasized edge. Use: containers that need a visible boundary, outlined buttons. Avoid: hairline dividers. Why: doubling the default border is a statement, not a default.
- **`border.control`** — form control boundary. Use: inputs, textareas, selects. Avoid: decoration. Why: it keeps ≥ 4:1 against `surface.default`, satisfying non-text contrast.

**Accent (brand pink family)**

- **`accent`** — brand fill. Use: filled buttons, selected indicators. Avoid: large backgrounds and text. Why: a saturated fill is legible as a shape, not as a text color; text uses `accent.text`.
- **`accent.foreground`** — ink on `accent`. Use: labels on filled buttons. Avoid: any other background. Why: it reaches 12:1 on the pink fill.
- **`accent.container`** — light pink container. Use: selected chips, tinted callouts. Avoid: whole page backgrounds. Why: it is a highlight, not a surface scale.
- **`accent.container-foreground`** — ink on `accent.container`. Use: labels inside tinted callouts. Avoid: on plain surfaces.
- **`accent.muted`** — desaturated plum fill. Use: strong tonal emphasis, active states. Avoid: large fills. Why: it is the quiet sibling of `accent` for cases that should not shout.
- **`accent.muted-foreground`** — ink on `accent.muted`. Use: labels on tonal fills.
- **`accent.muted-container`** — tonal button / selected chip background. Use: `tonal` buttons, selected chips. Avoid: filled primary actions. Why: this is the default secondary emphasis.
- **`accent.muted-container-foreground`** — ink on `accent.muted-container`. Use: tonal labels.
- **`accent.text`** — text-role accent. Use: text buttons, links, inline emphasis. Avoid: fills. Why: it shares a value with `focus.ring` but exists separately so that a focus-ring change cannot silently recolor text.

**Focus and overlay**

- **`focus.ring`** — keyboard focus ring. Use: `:focus-visible` outlines only. Avoid: text color; use `accent.text`. Why: same value as `accent.text` today, different responsibility; they must be free to diverge later.
- **`scrim`** — modal backdrop. Use: Dialog/Drawer backdrops. Avoid: page gradients. Why: it replaces the raw `bg-black/40` that used to live in `Modal`, at the same computed color.

**Feedback**

- **`success`** / **`success.foreground`** / **`success.container`** / **`success.container-foreground`** — positive state. Use: saved/confirmed states and their containers. Avoid: generic decoration. Why: semantic feedback colors must stay distinguishable from the brand pink.
- **`warning`** / **`warning.foreground`** / **`warning.container`** / **`warning.container-foreground`** — caution state. Use: non-blocking warnings. Avoid: destructive confirmations; use `error`.
- **`info`** / **`info.foreground`** / **`info.container`** / **`info.container-foreground`** — informational state. Use: neutral notices. Avoid: success or warning meaning.
- **`error`** / **`error.foreground`** / **`error.container`** / **`error.container-foreground`** — failure state. Use: destructive actions and validation errors. Avoid: decoration.
- **`tertiary`** / **`tertiary.foreground`** / **`tertiary.container`** / **`tertiary.container-foreground`** — reserved brand accent (apricot). Use: nothing yet. Avoid: new usage without a design review. Why: it is carried over from the previous palette so values do not drift, but v0.1 ships no component that consumes it.

### 2.3 Layer 3 — Component tokens

Component tokens exist so that a component never has to know which semantic role it uses.
They are mode-agnostic definitions that read semantic roles; switching modes switches them.

- `button.primary.*` → `accent`, `accent.foreground`
- `button.secondary.*` → `accent.muted-container`, `accent.muted-container-foreground`
- `button.ghost.*` → transparent / `content.primary`
- `card.*` → `surface.default`, `content.primary`, `border.default`, `radius.lg`
- `input.*` → `surface.default`, `content.primary`, `border.control`, `content.secondary`, `focus.ring`

### 2.4 Legacy aliases

Every pre-existing CSS variable keeps working. Aliases are emitted once in `:root` and resolve
through their semantic role, so `.dark` re-points them automatically.

```yaml
colors:
  primitives:
    brand:
      pink: "#ffcbf1"
      on-pink: "#201a1b"
      plum: "#8c4382"
      plum-light: "#ffabee"

  light:
    surface:
      page: "#fafdfd"
      default: "#f8fafa"
      raised: "#eceeef"
      raised-high: "#e6e8e9"
      raised-highest: "#e1e3e3"
      muted: "#e1e3e3"
      subtle: "#eceeef"
    content:
      primary: "#191c1d"
      secondary: "#3f484a"
      tertiary: "#697274"
    border:
      default: "#bfc8ca"
      strong: "#6f797a"
      control: "#6f797a"
    accent:
      DEFAULT: "{colors.primitives.brand.pink}"
      foreground: "{colors.primitives.brand.on-pink}"
      container: "#ffd7f3"
      container-foreground: "#390035"
      muted: "#6e5868"
      muted-foreground: "#ffffff"
      muted-container: "#f8daee"
      muted-container-foreground: "#271624"
      text: "{colors.primitives.brand.plum}"
    focus:
      ring: "{colors.primitives.brand.plum}"
    scrim: "rgb(0 0 0 / 0.4)"
    success:
      DEFAULT: "#3f6b4a"
      foreground: "#ffffff"
      container: "#c5e8cb"
      container-foreground: "#123b1e"
    warning:
      DEFAULT: "#805500"
      foreground: "#ffffff"
      container: "#ffe0a3"
      container-foreground: "#3a2800"
    info:
      DEFAULT: "#486477"
      foreground: "#ffffff"
      container: "#cbe7fa"
      container-foreground: "#102f40"
    error:
      DEFAULT: "#ba1a1a"
      foreground: "#ffffff"
      container: "#ffdad6"
      container-foreground: "#410002"
    tertiary:
      DEFAULT: "#815343"
      foreground: "#ffffff"
      container: "#ffdbd0"
      container-foreground: "#321207"

  dark:
    surface:
      page: "#101415"
      default: "#101415"
      raised: "#1d2021"
      raised-high: "#272b2b"
      raised-highest: "#323536"
      muted: "#323536"
      subtle: "#1d2021"
    content:
      primary: "#e1e3e3"
      secondary: "#bfc8ca"
      tertiary: "#8d9698"
    border:
      default: "#3f484a"
      strong: "#899294"
      control: "#899294"
    accent:
      DEFAULT: "{colors.primitives.brand.pink}"
      foreground: "{colors.primitives.brand.on-pink}"
      container: "#712b68"
      container-foreground: "#ffd7f3"
      muted: "#dbbed1"
      muted-foreground: "#3e2a39"
      muted-container: "#554050"
      muted-container-foreground: "#f8daee"
      text: "{colors.primitives.brand.plum-light}"
    focus:
      ring: "{colors.primitives.brand.plum-light}"
    scrim: "rgb(0 0 0 / 0.4)"
    success:
      DEFAULT: "#a9d5ae"
      foreground: "#17351d"
      container: "#28512e"
      container-foreground: "#c5e8cb"
    warning:
      DEFAULT: "#ebc172"
      foreground: "#3a2800"
      container: "#5a4300"
      container-foreground: "#ffe0a3"
    info:
      DEFAULT: "#a9cce2"
      foreground: "#123142"
      container: "#294a5c"
      container-foreground: "#cbe7fa"
    error:
      DEFAULT: "#ffb4ab"
      foreground: "#690005"
      container: "#93000a"
      container-foreground: "#ffb4ab"
    tertiary:
      DEFAULT: "#f5b9a5"
      foreground: "#4c2619"
      container: "#663c2d"
      container-foreground: "#ffdbd0"

aliases:
  "--background": "{colors.surface.page}"
  "--foreground": "{colors.content.primary}"
  "--surface": "{colors.surface.default}"
  "--surface-foreground": "{colors.content.primary}"
  "--surface-container": "{colors.surface.raised}"
  "--surface-container-foreground": "{colors.content.primary}"
  "--surface-container-high": "{colors.surface.raised-high}"
  "--surface-container-high-foreground": "{colors.content.primary}"
  "--surface-container-highest": "{colors.surface.raised-highest}"
  "--surface-container-highest-foreground": "{colors.content.primary}"
  "--primary": "{colors.accent}"
  "--primary-foreground": "{colors.accent.foreground}"
  "--primary-container": "{colors.accent.container}"
  "--primary-container-foreground": "{colors.accent.container-foreground}"
  "--secondary": "{colors.accent.muted}"
  "--secondary-foreground": "{colors.accent.muted-foreground}"
  "--secondary-container": "{colors.accent.muted-container}"
  "--secondary-container-foreground": "{colors.accent.muted-container-foreground}"
  "--muted": "{colors.surface.muted}"
  "--muted-foreground": "{colors.content.secondary}"
  "--subtle": "{colors.surface.subtle}"
  "--subtle-foreground": "{colors.content.secondary}"
  "--border": "{colors.border.default}"
  "--input": "{colors.border.control}"
  "--ring": "{colors.focus.ring}"
  "--radius": "0.75rem"
```

## 3. Typography

The stack matches the app's current `globals.css`. It leads with the system UI font and names
Chinese fallbacks before the generic families, so CJK text renders with PingFang on macOS and
YaHei on Windows rather than a serif default.

Rules:

- Headings use weights 700 only; never 600 "almost bold" for a heading.
- Body text is the default. `body-md` (14/20) is the app's working size; `body-lg` is for
  reading surfaces.
- Labels are 500/600 and short. A label longer than one line is body copy with the wrong style.
- `caption` exists for exactly one legacy use (`text-[11px]`); do not grow a 10px tier.

```yaml
typography:
  family:
    sans: '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", Roboto, Helvetica, Arial, sans-serif'
    mono: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace'
  scale:
    heading-lg:
      fontSize: 24px
      lineHeight: 32px
      fontWeight: 700
    heading-md:
      fontSize: 18px
      lineHeight: 28px
      fontWeight: 700
    heading-sm:
      fontSize: 16px
      lineHeight: 24px
      fontWeight: 700
    body-lg:
      fontSize: 16px
      lineHeight: 24px
      fontWeight: 400
    body-md:
      fontSize: 14px
      lineHeight: 20px
      fontWeight: 400
    body-sm:
      fontSize: 12px
      lineHeight: 16px
      fontWeight: 400
    label-md:
      fontSize: 14px
      lineHeight: 20px
      fontWeight: 500
    label-sm:
      fontSize: 12px
      lineHeight: 16px
      fontWeight: 600
    caption:
      fontSize: 11px
      lineHeight: 1.333
      fontWeight: 600
```

## 4. Layout

A 4px base grid. The scale only lists steps that are actually used; `0.5` exists because
Tailwind's `gap-0.5` is common in dense rows.

`layout.page.*` describes the app shell: `max-width: 72rem`, `gutter: 20px`,
`block: 24px`. These come from the existing `max-w-6xl px-5 py-6` container and are the only
layout constants in v0.1. Layout primitives (`Stack`, `Inline`) are explicitly out of scope
until the same pattern has been hand-written three times.

```yaml
spacing:
  scale:
    "0.5": 2px
    "1": 4px
    "1.5": 6px
    "2": 8px
    "2.5": 10px
    "3": 12px
    "4": 16px
    "5": 20px
    "6": 24px
    "8": 32px
    "9": 36px
    "10": 40px
  layout:
    page:
      max-width: 72rem
      gutter: 20px
      block: 24px
```

## 5. Elevation & Depth

There are two ways to separate a surface from what is behind it, and they are not
interchangeable:

1. **A surface step** (`surface.default` → `surface.raised`) for persistent hierarchy inside a page.
2. **A shadow** for something that floats above the page and can be dismissed — dialogs, menus, popovers.

A card on a page uses `surface.default` plus `border.default`, not a shadow. A dialog uses
`surface.default` plus `shadow.overlay`. Shadows are neutral black at low alpha so they do not
tint the surface under dark mode.

`overlay` is the elevation formerly hard-coded as `shadow-xl` on `Modal`. `sm` is the default
"shadow" alias.

```yaml
shadow:
  xs: "0 1px 2px 0 rgb(0 0 0 / 0.05)"
  sm: "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)"
  md: "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)"
  lg: "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)"
  xl: "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)"
  overlay: "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)"
```

## 6. Shapes

Radii are size-specific, not role-specific. `lg` and `xl` intentionally share 12px: the app
overrides `--radius-lg` to the same value as `--radius-xl`, and v0.1 preserves that pixel
result rather than "fixing" it quietly. Round controls (buttons, chips, avatars) use `full`.

Nested radii: an inner radius should be the outer radius minus the inner padding. `Card` uses
`lg`; a media block inside a card with 8px padding uses `sm`.

```yaml
radius:
  sm: 8px
  md: 10px
  lg: 12px
  xl: 12px
  "2xl": 16px
  "3xl": 24px
  full: 9999px
```

## 7. Motion & Micro-interaction

Motion carries state, not decoration.

- **State change** (`150ms`, `cubic-bezier(0.4, 0, 0.2, 1)`) for hover/focus/press layers and
  color transitions. Anything slower than 200ms on a hover feels broken.
- **Arrival** (`2200ms`, `ease-out`) is the one-shot "this just landed" highlight. It fires
  once, never loops.
- **Reduced motion.** Under `prefers-reduced-motion: reduce`, remove transforms and fades but
  keep the information. The arrival highlight becomes a static tint; it does not disappear.
- **Never animate layout properties** (`height`, `width`, `top`, `left`). Animate `transform`
  and `opacity`; animate color/border-color where the change is the point.

```yaml
motion:
  duration:
    state-change: 150ms
    arrival: 2200ms
  easing:
    state-change: "cubic-bezier(0.4, 0, 0.2, 1)"
    arrival: "ease-out"
```

## 8. Components

Components expose roles. They never accept `color`, `padding`, `fontSize` or a raw style
override as a prop. The full API contract lives next to each implementation in
`*.meta.json`; this section defines the shared color contract and the selection tree.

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

**Shared color contract**

| Component            | Fill                     | Ink                                 | Border           |
| -------------------- | ------------------------ | ----------------------------------- | ---------------- |
| `Button` filled      | `accent`                 | `accent.foreground`                 | none             |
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
`IconButton` with an accessible label.

```yaml
components:
  button:
    primary:
      bg: "{colors.accent}"
      fg: "{colors.accent.foreground}"
    secondary:
      bg: "{colors.accent.muted-container}"
      fg: "{colors.accent.muted-container-foreground}"
    ghost:
      bg: "transparent"
      fg: "{colors.content.primary}"
  card:
    bg: "{colors.surface.default}"
    fg: "{colors.content.primary}"
    border: "{colors.border.default}"
    radius: "var(--radius-lg)"
  input:
    bg: "{colors.surface.default}"
    fg: "{colors.content.primary}"
    border: "{colors.border.control}"
    placeholder: "{colors.content.secondary}"
    focus-ring: "{colors.focus.ring}"
```

## 9. Do's and Don'ts

**Do**

- Use a semantic token or a component token. If neither fits, the system is missing a token —
  add it here before adding a raw value.
- Use `accent.text` for text and `accent` for fills.
- Use `border.control` on inputs and `border.default` for decoration.
- Use `surface.raised` for hierarchy inside a page and `shadow.overlay` for floating layers.
- Put the single most important action in `filled`; everything else defaults to `tonal`.

**Don't**

- Don't use `text-primary` (the legacy pink fill) as text. Use `accent.text`.
- Don't put `content.tertiary` on `surface.raised*`; contrast falls below AA.
- Don't add a second `filled` button to the same view.
- Don't animate `height`, `width` or `top`.
- Don't import from `@base-ui-components/react` in application code; import bdesign's wrapped
  components instead.
- Don't hand-edit generated CSS/JSON. Edit `DESIGN.md` and rebuild.

## 10. Voice & Content

`omitted` — Chinese product copy is not standardized yet. Inventing rules now would produce
rules nobody follows. This section stays empty until there is a real content style guide.

## Appendix A — Naming and migration

Canonical names are the ones used by bdesign components and documentation. Legacy names remain
as aliases for the app's existing classes.

| Canonical                                     | Legacy alias                                | Notes                   |
| --------------------------------------------- | ------------------------------------------- | ----------------------- |
| `surface.page`                                | `--background`                              | page background         |
| `surface.default`                             | `--surface`                                 | card / dialog surface   |
| `surface.raised`                              | `--surface-container`                       | +1 elevation            |
| `surface.raised-high`                         | `--surface-container-high`                  | +2                      |
| `surface.raised-highest`                      | `--surface-container-highest`               | +3                      |
| `surface.muted`                               | `--muted`                                   | de-emphasized surface   |
| `surface.subtle`                              | `--subtle`                                  | secondary surface       |
| `content.primary`                             | `--foreground`, `--surface-foreground`      | primary text            |
| `content.secondary`                           | `--muted-foreground`, `--subtle-foreground` | supporting text         |
| `content.tertiary`                            | —                                           | new in v0.1             |
| `border.default`                              | `--border`                                  | decorative divider      |
| `border.strong`                               | `--border-strong`                           | emphasized edge         |
| `border.control`                              | `--input`                                   | form control boundary   |
| `accent`                                      | `--primary`                                 | brand fill              |
| `accent.foreground`                           | `--primary-foreground`                      | ink on fill             |
| `accent.container`                            | `--primary-container`                       | tinted container        |
| `accent.container-foreground`                 | `--primary-container-foreground`            | ink on tinted container |
| `accent.muted`                                | `--secondary`                               | desaturated plum        |
| `accent.muted-foreground`                     | `--secondary-foreground`                    |                         |
| `accent.muted-container`                      | `--secondary-container`                     | tonal fill              |
| `accent.muted-container-foreground`           | `--secondary-container-foreground`          |                         |
| `accent.text`                                 | `--ring` (text use)                         | text-role accent        |
| `focus.ring`                                  | `--ring` (focus use)                        | focus ring only         |
| `scrim`                                       | —                                           | replaces `bg-black/40`  |
| `success.*`, `warning.*`, `info.*`, `error.*` | same names                                  | values preserved        |
| `tertiary.*`                                  | same names                                  | reserved                |

**Known migration notes**

1. `--ring` maps to `focus.ring`. Text that previously used `text-ring` should move to
   `accent.text`; the values are identical today, so this is a rename, not a visual change.
2. `text-primary` was always a bug when used as text (~1.4:1 on the page surface). It is not
   aliased to a text role; use `accent.text`.
3. `--radius-lg` and `--radius-xl` share 12px by design in v0.1. Do not "fix" one of them
   without a visual review.
4. `content.tertiary` is new and unused by components in v0.1. Its light value is `#697274`
   (darker than the planned `#7a8385`) so that it clears 4.5:1 on page/default surfaces.
