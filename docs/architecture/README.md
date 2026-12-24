# bdesign — Architecture

An isometric technical drawing of how bdesign works. Every point comes from `k.iso(x, y, z)` in
[`isometric.mjs`](./isometric.mjs), a vendored copy of the isometric projection kernel
(Prettier-formatted; behaviour unchanged).

- **[`index.html`](./index.html)** — self-contained page (no network, inline module) that plays the
  10 s loop, follows `prefers-color-scheme`, has an Auto / Light / Dark override and a Pause
  control, and shows the final state immediately under `prefers-reduced-motion: reduce`.
- **[`exports/`](./exports)** — `bdesign-architecture.svg` (static final state; follows the system
  scheme and `color-scheme`), `bdesign-architecture-{light,dark}.png` (@1x + @2x),
  `bdesign-architecture-{light,dark}.mp4` (1440×1080, 30 fps, 10 s, H.264, +faststart), and
  `bdesign-architecture-loop-{light,dark}.gif` (960×620, 12.5 fps, 96 colours; the README loop).

## What the drawing says

| Part in the drawing                                                                                                                                        | In bdesign                                                                                                                                       |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Document plate `DESIGN.md`                                                                                                                                 | single source of truth (tokens + prose in one file)                                                                                              |
| Machine `tokens · build.mjs` (fan turns, status light on)                                                                                                  | `packages/tokens` build — compiles DESIGN.md into generated files                                                                                |
| 4 plates rising out of the output tray: `styles.css` `tailwind.css` `tokens.json` `tokens.d.ts`                                                            | generated outputs (`packages/tokens/src`) — never hand-edited                                                                                    |
| Kiosk `check.mjs`, 4 lights (lint · contrast · parity · freshness), dashed tether to the bus                                                               | `pnpm check` — validates the source and the generated outputs                                                                                    |
| Shelf with 9 representative tiles of 33 components rising in reading order: `Button`, `Card`, `Dialog`, `Field`, `Text`, `Tabs`, `Badge`, `Chip`, `Avatar` | `packages/react` `@pterosaurscannotfly/bdesign-react` — Base UI semantic components composed with native `render` (each with meta / demo / test) |
| `Changesets` block + 2 packages behind the shelf                                                                                                           | fixed-group release of `@pterosaurscannotfly/bdesign` + `@pterosaurscannotfly/bdesign-react` to npm with `pnpm publish`                          |
| Block `apps/docs · dogfooded` (`static export · /r registry`; browser screen fills, exported pages appear)                                                 | `apps/docs` — Next.js App Router, static export, built with bdesign itself, hosting the `@bdesign` shadcn source registry at `/r/*.json`         |

Accent (plum in light, plum-light in dark) marks data-driven details only: the small solid lights
(4 check lights, the machine's status light, the parked flow pips), the `Button` and the docs
primary control as accent mixes with an accent outline, and the two package manifests tinted
toward accent when published.

## Animation (10 s loop, 30 fps)

| Time      | Beat                                                                                                                                      |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| 0.0–0.5   | Idle: parts flush in their slots, lights off, no accent                                                                                   |
| 0.5–1.0   | Flow pip: DESIGN.md → build machine                                                                                                       |
| 1.0–2.4   | Fan turns; status light on at 1.15; pip → files; the 4 plates rise 30 ms apart from 1.6 s, names appear as they seat                      |
| 1.5–2.3   | Check signal runs along the tether; 4 check lights on at 1.75 / 1.9 / 2.05 / 2.2                                                          |
| 2.4–2.7   | Flow pip: files → component shelf                                                                                                         |
| 2.7–3.4   | 9 representative component tiles rise out of their slots, 30 ms apart, in reading order; Button wears the accent as it seats              |
| 3.5–4.8   | Flow pip: shelf → docs; the docs screen fills (heading, lines, card, primary button, exported pages) and exposes /r/*.json registry items |
| 4.65–5.35 | Flow pip: shelf → Changesets → both packages (last arrives 5.35)                                                                          |
| 5.35–7.7  | Packages tint to accent (5.35–5.65), then hold: the complete static drawing (exports use the frame at 5.7 s)                              |
| 7.7–9.0   | Reset: pips vanish at 7.7; lights and tones fade over 0.3 s; tiles sink in reverse order from 7.9 s, plates from 8.58 s; idle from 9.0 s  |
| 9.0–10.0  | Idle hold — identical to frame 0, so the loop is seamless                                                                                 |

Motion: one mounted drawing, parts move along world axes, lights come on when a part seats, no
bounce or overshoot, 0.4 s rises, 0.3 s tone fades for lights and screen details, plate/tile details
fade in as each part seats, and reduced motion jumps straight to the final state.

## Colour

Colours are a snapshot of `DESIGN.md` roles; `drawing.mjs` exports them as `TOKENS`. The test
suite checks every literal against the fenced YAML token blocks of `DESIGN.md`, the contrast
floors and the top-lightest face order (face tones in light are mixes of surface and ink, in dark they are the surface ladder).

| Role                      | Light                                   | Dark                                     |
| ------------------------- | --------------------------------------- | ---------------------------------------- |
| page                      | `#fafdfd` surface.page                  | `#101415` surface.page                   |
| top face                  | `#f8fafa` surface.default               | `#323536` raised-highest                 |
| left / right faces        | `#f1f2f2` / `#e8eaea` (3 % / 7 % ink)   | `#272b2b` raised-high / `#1d2021` raised |
| edge / etch               | `#b1b3b3` / `#d4d6d6` (32 % / 16 % ink) | `#747778` / `#4a4e4f`                    |
| value text (ink)          | `#191c1d` content.primary               | `#e1e3e3` content.primary                |
| label name (on the page)  | `#697274` content.tertiary              | `#8d9698` content.tertiary               |
| file name (on a top face) | `#697274` content.tertiary              | `#bfc8ca` content.secondary              |
| accent                    | `#8c4382` accent.text (plum)            | `#ffabee` accent.text (plum-light)       |

Dark file names use `content.secondary` because `DESIGN.md` forbids `content.tertiary` on raised
surfaces (it drops below AA there).

## Regenerate

```sh
node docs/architecture/build-page.mjs              # rebuild index.html (inlines kernel + drawing)
node docs/architecture/build-page.mjs --check      # fail if index.html is stale
node docs/architecture/render.mjs                  # SVG, PNG stills, both MP4 loops (~50 s)
node docs/architecture/render.mjs --stills-only    # skip the MP4 + GIF encodes
node --test docs/architecture/drawing.test.mjs     # or: pnpm test:architecture
```

`render.mjs` needs `node` 22+, local Google Chrome (override with `CHROME_PATH`) and `ffmpeg` /
`ffprobe` (`FFMPEG_PATH`, `FFPROBE_PATH`; the tests use `FFPROBE_PATH` and `FFMPEG_PATH` too). No
npm dependencies.
