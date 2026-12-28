# Story plates lab

Generator for the four illustrations on the right side of the home page
[principles story](../../components/principles-story.tsx). The visual language is
"a proof sheet bound like a technical manual": a proof-sheet frame (B) around an
axonometric drawing (A). Four other directions sit beside it as prototypes.

## Run

```sh
node apps/docs/lab/story-plates/server.mjs
# or: pnpm --filter @pterosaurscannotfly/docs lab:story-plates
```

Open <http://127.0.0.1:4317/lab/story-plates/>. The server binds to localhost,
serves the compiled token stylesheet from `packages/tokens/src/styles.css`, and
exposes a dev-only `POST /api/save` endpoint. Nothing in production imports the
lab or the server; the Next.js route tree stays unchanged.

## Use

- Click the stage (or **New variation**) for a new seed.
- **Direction** switches between the five modes; the thumbnail strip compares
  all five at once for the current principle step.
- **Knobs** re-render live; **Proof marks** fades the print furniture and
  **Paper grid** fades the worksheet grid.
- **Save config** writes the full config (mode, seed, knobs) to
  `apps/docs/lab/story-plates/saved/<name>.json` and copies the same JSON to the
  clipboard. The **Saved** rail re-applies any saved config on click. The
  current config also persists in `localStorage` between reloads.
- **Auto / Light / Dark** previews the tokens' light and dark themes.

## Files

| File                              | Role                                                                                             |
| --------------------------------- | ------------------------------------------------------------------------------------------------ |
| `plates.mjs`                      | Entry point: `normalizeConfig`, `renderPlate(config, step)` — pure config → SVG string           |
| `kit.mjs`                         | Seeded PRNG (`mulberry32`), SVG primitives, axonometric projection, proof-sheet chrome           |
| `scenes-iso.mjs`                  | Mode A drawing: source, roles, verify, docs                                                      |
| `scenes-proof.mjs`                | Mode B drawing: flat proof and specimen sheets                                                   |
| `scenes-tray.mjs`                 | Mode C: top-down parts tray and pictogram tiles                                                  |
| `scenes-poster.mjs`               | Mode D: Swiss poster compositions                                                                |
| `lab.js`, `lab.css`, `index.html` | The lab UI (no build step)                                                                       |
| `server.mjs`                      | Local static server + save API                                                                   |
| `saved/`                          | Config JSON written by **Save config** (ignored content; the keeper is copied into the docs app) |

## Promoted keeper

The **Drafting** direction is now live on the home page:

- config: [`apps/docs/components/story-plates/keeper.json`](../../components/story-plates/keeper.json)
- renderer: [`apps/docs/components/story-plates/plates.mjs`](../../components/story-plates/plates.mjs)
- wiring: [`apps/docs/components/principles-story.tsx`](../../components/principles-story.tsx)

Change `keeper.json` (or copy a newer saved config over it) to re-render all
four plates; knobs are clamped to the tested ranges in `plates.mjs`. Keep the
SVG on semantic tokens so light and dark both follow `DESIGN.md`. The lab route
stays for trying other seeds and directions.
