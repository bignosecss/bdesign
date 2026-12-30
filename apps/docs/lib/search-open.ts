/**
 * Opens the docs search dialog from any trigger outside the header.
 * The dialog owns its open state; triggers announce the request on this window event and pass
 * themselves so focus returns to the trigger that opened the panel.
 */
export const SEARCH_OPEN_EVENT = "bdesign:open-search";

export type SearchOpenDetail = {
  trigger: HTMLElement | null;
};

/** Ask the mounted search dialog to open. No-op without a window (server render). */
export function openSearch(trigger: HTMLElement | null = null): void {
  if (typeof window === "undefined") return;
  const detail: SearchOpenDetail = { trigger };
  window.dispatchEvent(new CustomEvent<SearchOpenDetail>(SEARCH_OPEN_EVENT, { detail }));
}
