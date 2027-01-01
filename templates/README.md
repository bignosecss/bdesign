# Templates

Standalone example apps built with `@pterosaurscannotfly/bdesign-react`. Each template is its own
pnpm workspace project under `templates/<slug>`, builds to a static bundle and is embedded in the
docs site so it can be previewed and tried without leaving `bdesign.bignose.xyz`.

## Conventions

- A template imports the published package entry (`@pterosaurscannotfly/bdesign-react` and
  `@pterosaurscannotfly/bdesign/tailwind.css`), never the docs `@bdesign-react/*` source aliases.
  That is what validates exports, types, compiled styles and dependency metadata.
- Each template owns its `package.json`, `tsconfig.json`, build config, `styles.css`, tests and
  `README.md`; it does not import anything from `apps/docs`.
- Each template keeps copy in its own small i18n module (no docs content JSON) and exposes theme
  and locale through URL query parameters and same-origin `postMessage`, so it also runs standalone.
- The template README explains how to copy the directory into a consumer project and replace
  `workspace:*` dependency ranges with published versions.

## Docs preview

`apps/docs/scripts/embed-templates.mjs` runs after the docs postbuild gates: it builds every
`templates/<slug>` package and copies its `dist/` to `apps/docs/out/templates/<slug>/app/`, so the
template ships in the same static deployment without entering Pagefind, Markdown endpoints or docs
route checks. A docs page under `apps/docs/app/(en)/templates/<slug>/` embeds
`/templates/<slug>/app/` in an iframe and forwards theme and locale changes.

The `/templates/` index lists each template as a card linking to its preview page. Card thumbnails
live in `apps/docs/public/templates/<slug>/<locale>/` as `light.png` and `dark.png` (1440×900, light
and dark variants of the running template with `?lang=<locale>&theme=<light|dark>`); the card swaps
them with the docs theme.

Adding a template means adding `templates/<slug>/`, its docs routes in
`content/{en,zh-CN}/routes.json`, content, thumbnails for every docs locale, and a preview page.
Template typecheck and unit tests are wired into `pnpm check`, `pnpm test` and `pnpm verify:fast`;
the bundle is built and embedded during `pnpm docs:build` by `embed-templates.mjs`.

## Templates

- [`ai-chat`](ai-chat/README.md) — scripted AI chat workspace.
