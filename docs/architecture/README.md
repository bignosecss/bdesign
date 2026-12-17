# bdesign — Architecture

An isometric technical drawing of how bdesign works, drawn with the
`isometric-technical-drawing` skill (every point comes from `k.iso(x, y, z)` in
[`isometric.js`](./isometric.js), the skill's projection kernel, copied unchanged).

- **[`index.html`](./index.html)** — self-contained page (no network, inline module) that plays the
  10 s loop, follows `prefers-color-scheme`, has an Auto / Light / Dark override and a Pause
  control, and shows the final state immediately under `prefers-reduced-motion: reduce`.
- **[`exports/`](./exports)** — `bdesign-architecture.svg` (static final state; follows the system
  scheme), `bdesign-architecture-{light,dark}.png` (@1x + @2x), and
  `bdesign-architecture-{light,dark}.mp4` (1440×1080, 30 fps, 10 s, H.264, +faststart).

## What the drawing says

| Part in the drawing                                                                                                                 | In bdesign                                                                                        |
| ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Document plate `DESIGN.md`                                                                                                          | single source of truth (tokens + prose in one file)                                               |
| Machine `tokens · build.mjs` (fan turns, status light on)                                                                           | `packages/tokens` build — compiles DESIGN.md into generated files                                 |
| 4 plates rising out of the output tray: `styles.css` `tailwind.css` `tokens.json` `tokens.d.ts`                                     | generated outputs (`packages/tokens/src`) — never hand-edited                                     |
| Kiosk `check.mjs`, 4 lights (lint · contrast · parity · freshness), dashed tether to the bus                                        | `pnpm check` — validates the source and the generated outputs                                     |
| Shelf with 9 tiles rising in reading order: `Button` (accent), `Card`, `Dialog`, `Field`, `Text`, `Tabs`, `Badge`, `Chip`, `Avatar` | `packages/react` `@bignosecss/bdesign-react` — semantic components (each with meta / demo / test) |
| `Changesets` block + 2 packages behind the shelf                                                                                    | fixed-group release of `@bignosecss/bdesign` + `@bignosecss/bdesign-react` to npm                 |
| Block `apps/docs · dogfooded` (browser screen fills, exported pages appear)                                                         | `apps/docs` — Next.js App Router + MDX, static export, built with bdesign itself                  |

Accent marks the verified path only: the check lights, the machine's status light, the flow pips on
the connectors, the one primary `Button`, and the docs screen's primary action.

## Animation (10 s loop, 30 fps)

| Time     | Beat                                                                                                                 |
| -------- | -------------------------------------------------------------------------------------------------------------------- |
| 0.0–0.5  | Idle: parts flush in their slots, lights off, no accent                                                              |
| 0.5–1.0  | Flow pip: DESIGN.md → build machine                                                                                  |
| 1.0–2.4  | Fan turns; status light on at 1.15; pip → files; the 4 plates rise 30 ms apart from 1.6 s, names appear as they seat |
| 1.5–2.3  | Check signal runs along the tether; 4 check lights on at 1.75 / 1.9 / 2.05 / 2.2                                     |
| 2.4–2.7  | Flow pip: files → component shelf                                                                                    |
| 2.7–3.4  | 9 component tiles rise out of their slots, 30 ms apart, in reading order; Button wears the accent as it seats        |
| 3.5–4.6  | Flow pip: shelf → docs; the docs screen fills (heading, lines, card, primary button, exported pages)                 |
| 4.65–5.4 | Flow pip: shelf → Changesets → both packages (published, accent outline)                                             |
| 5.4–7.7  | Hold: the complete static drawing                                                                                    |
| 7.7–9.0  | Reset: pips and lights off at once; tiles sink in reverse order from 7.9 s, plates from 8.58 s; idle from 9.0 s      |
| 9.0–10.0 | Idle hold — identical to frame 0, so the loop is seamless                                                            |

Motion follows the skill's `references/motion.md`: one mounted drawing, parts move along world
axes, lights come on when a part seats, no bounce or overshoot, and reduced motion jumps straight
to the final state.

## Colour

Colours are a snapshot of `DESIGN.md` roles; `drawing.mjs` exports them as `TOKENS` and the test
suite checks them against `DESIGN.md`, their WCAG contrast floors and the top-lightest face order.

| Role               | Light                                                  | Dark                                             |
| ------------------ | ------------------------------------------------------ | ------------------------------------------------ |
| page               | `#fafdfd` surface.page                                 | `#101415` surface.page                           |
| surface / top face | `#f8fafa` surface.default                              | `#101415` page → top `#313536` lifted toward ink |
| left / right faces | `#f1f2f2` / `#e8eaea`                                  | `#272b2c` / `#1c2021`                            |
| edge / etch        | `#b1b3b3` / `#d4d6d6`                                  | `#747778` / `#4a4e4f`                            |
| ink / name         | `#191c1d` content.primary / `#697274` content.tertiary | `#e1e3e3` / `#8d9698`                            |
| accent             | `#8c4382` accent.text (plum)                           | `#ffabee` accent.text (plum-light)               |

## Regenerate

```sh
node docs/architecture/build-page.mjs               # rebuild index.html (inlines kernel + drawing)
node docs/architecture/render.mjs                   # SVG, PNG stills, both MP4 loops (~50 s)
node --test docs/architecture/drawing.test.mjs      # frames, timeline, contrast, exports
```

`render.mjs` needs `node` 22+, local Google Chrome (override with `CHROME_PATH`) and `ffmpeg`
(`FFMPEG_PATH`, `FFPROBE_PATH`). No npm dependencies.
