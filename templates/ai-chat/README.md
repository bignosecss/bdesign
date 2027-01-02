# AI Chat template

A self-contained AI chat workspace built entirely from `bdesign-react`. It is a
scripted demo: replies stream locally from `src/data/mock-replies.ts`, so it runs offline with no API
key, no backend and no network request.

## Features

- Multiple conversations with rename, delete, reset and `localStorage` persistence.
- Streaming scripted answers (stop, regenerate, queued follow-ups with edit/remove, mock attachments).
- Rich assistant turns: a turn-level `WorkLog` groups flat text-only reasoning and tool rows (open
  while working, auto-collapsed to one quiet line on completion unless manually toggled or focus is
  inside, forced open and static for errors or stopped work, expanded on demand), followed by cited
  sources, Markdown, KaTeX math, Mermaid diagrams and Shiki-highlighted fenced code. Completion
  marks stay muted instead of green checks.
- `MessageRail` minimap on fine pointers: preview and jump between user turns; jumps and active
  ticks use the transcript's measured top inset (72px, below the 56px overlay header) and streaming
  answers use blur-in without a trailing caret.
- Icon-only message actions with `Tooltip` hints (copy with copied state, regenerate) that sit 8px
  below the body, align optically with the text edge on fine pointers and leave 16px clearance above
  the composer shell; the composer options button also carries a `Tooltip`.
- Minimal borderless sidebar with low-contrast surfaces, raised New chat and hover states, a
  scroll-driven edge fade on long conversation lists, a resizable edge handle (pointer and
  keyboard), and an icon-only collapsed state with clip and FLIP translate motion. The header shows
  the wordmark while expanded; the collapsed mark swaps to the expand control on hover.
- Conversation titles use a soft right-edge fade instead of an ellipsis; long names scroll as a
  hover/focus marquee with overlaid actions so the full title stays readable without reflow.
  Resting sidebar labels use `content.navigation` so they stay quieter than the transcript and
  composer, then move to `content.primary` on hover, focus or selection.
- In-place rename keeps the row geometry and typography, selects the full title on entry, commits
  with Enter or blur and cancels with Escape; double-click a row or press F2 to start. Delete opens
  a confirmation dialog with Cancel focused by default before removing a conversation.
- The transcript scrolls under the header through a progressive top blur: five masked
  `backdrop-filter` bands (0.5px to 8px) plus a page-colored scrim, so content softens toward the
  top edge instead of clipping at a hard line.
- The composer uses the soft `PromptInput` shell: 24px radius, airy padding, `surface.default`
  input well, and one leading `+` menu for attachments; the model/effort picker stays outside as
  a quiet `ModelSelector` before send. Toolbar controls rest as ghost buttons and only show their
  state layer on hover or focus; the disabled send uses a neutral surface. The textarea grows
  immediately with content and switches to a stacked layout (text above, actions below) once the
  text wraps at the single-row width or a newline is added; that wrap decision is measured against
  the stable single-row width, never the current layout width. It shows five lines before scrolling
  internally with a thin scrollbar whose top edge fades over 1.5rem while scrolled (the bottom
  stays crisp), and long unbroken tokens wrap instead of scrolling horizontally. The shell shares
  the transcript text column's left and right edges at every breakpoint, including the rail
  gutters, so transcript content scrolling behind it is fully covered. The overlay lane stays
  transparent above the shell so transcript content only meets the composer's rounded surface,
  with only the strip below the shell opaque and pointer events limited to the shell itself.
- `New chat`, `Settings` and conversation titles share the same `body-md` 14/20 400 typography;
  hierarchy comes from the raised `New chat` surface, icons and the navigation-to-primary ink
  transition instead of a larger font size.
- Searchable conversation history (`⌘K` / `Ctrl+K` or the sidebar search button): recent chats at
  rest, title and message-text matches with highlighted excerpts and dates, keyboard navigation,
  clear, empty and no-result states.
- Row-based settings dialog for appearance (System by default, plus Light and Dark), language and
  demo reset with neutral segmented radio controls, a single storage note and no redundant Done
  button; English and Simplified Chinese, live system color-scheme tracking, responsive sidebar
  with a mobile dialog.
- Embed protocol for the docs preview: `?lang=en|zh-CN` and `?theme=light|dark` query parameters,
  plus same-origin `postMessage` messages `bdesign-template-theme`, `bdesign-template-locale` and
  the outgoing `bdesign-template-ready` handshake.

## Copy this template

1. Copy the `templates/ai-chat` directory into your project.
2. In `package.json`, replace the two `workspace:*` ranges with published versions, for example
   `"bdesign-tokens": "^0.9.0"` and
   `"bdesign-react": "^0.9.0"` (both are required because `src/styles.css`
   imports the token stylesheet directly).
3. Run `pnpm install`, then `pnpm dev`, `pnpm build` or `pnpm test`.

## Commands

| Command        | Purpose                                                   |
| -------------- | --------------------------------------------------------- |
| `pnpm dev`     | Vite dev server for the template app                      |
| `pnpm build`   | Type-check and build the static bundle into `dist/`       |
| `pnpm preview` | Serve the built `dist/` locally                           |
| `pnpm check`   | TypeScript type check                                     |
| `pnpm test`    | Vitest unit tests for state, scheduler, prefs and replies |

In the repository, build `bdesign-react` first (`pnpm build` at the repo root,
or use `pnpm template:dev`), because the template resolves the package through its `dist` exports.

## Layout

```text
src/
  app.tsx                 app root: reducer state, streaming orchestration, embed bridge
  components/             sidebar, search/settings/delete dialogs, composer, chat transcript, icons
  data/                   scripted replies and seed conversations
  i18n/messages.ts        bilingual copy owned by the template
  model/                  types, reducer, localStorage, streaming scheduler, preferences, search
  styles.css              Tailwind entry and base page styles
```

## Styling notes

`src/styles.css` declares `@layer theme, base, components, utilities;` before importing the compiled
package stylesheet and Tailwind. Without the explicit layer order, Tailwind's preflight (`base`)
would land after `utilities` and override component padding and spacing utilities.

- The transcript scrolls inside a named, focusable region that spans the chat pane to the viewport edge;
  horizontal gutters live on the scrolled content instead of the scroll container, so the native scrollbar
  sits at the window edge like a page scrollbar. The top `ProgressiveBlur` is a sticky child of that scroll
  region, so it pins to the scrollport edge and stops at the scroller's content box instead of covering the
  native scrollbar.
  The theme is the `dark` class on `<html>`; `index.html` applies it before first paint from the
  query string, `localStorage`, or `prefers-color-scheme`. Reply content colors, KaTeX fonts and
  Mermaid theme variables all resolve from bdesign semantic tokens. The sidebar fade is a
  scroll-driven `mask-image` animation (with `@property` length interpolation); browsers without
  scroll-driven animations keep the native thin scrollbar as the scrolling affordance.

## Components used

`Chat`, `ComposerLane`, `MessageScroller`, `MessageRail`, `Message`, `Bubble`, `PromptInput`, `ModelSelector`,
`Markdown`, `Reasoning`, `WorkLog`, `ToolCall`, `Sources`, `Suggestion`, `Dialog` (`DialogContent`,
`DialogTitle`, `DialogDescription`), `Menu` (`MenuContent`, `MenuItem`, `MenuTrigger`), `Sidebar`
(`SidebarPanel`, `SidebarHeader`, `SidebarList`, `SidebarItem`, `SidebarFooter`, `SidebarRail`),
`SegmentedControl`, `ProgressiveBlur`, `Tooltip` (`TooltipProvider`, `TooltipContent`, `TooltipTrigger`),
`Button`, `IconButton`, `Badge` and `ToastProvider`.
