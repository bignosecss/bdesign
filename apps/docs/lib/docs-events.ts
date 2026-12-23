/** Asks the AI chat vocabulary grid to reveal (clear filter) and scroll to a term card. */
export const ANCHOR_JUMP_EVENT = "bd:anchor-jump";

/** Fired after an in-page hash replacement so client chrome can resync its active item. */
export const HASH_CHANGE_EVENT = "bd:hashchange";

/** Replace the URL hash without a navigation and notify hash-aware chrome. */
export function replaceHash(id: string) {
  window.history.replaceState(null, "", `#${id}`);
  window.dispatchEvent(new Event(HASH_CHANGE_EVENT));
}
