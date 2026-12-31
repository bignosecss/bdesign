/**
 * Docs-side helpers for anchoring a conversation rail to the scrolled transcript.
 *
 * The template app owns its own layout-derived inset; docs demos and the landing showcase
 * share these helpers so every example uses the same rule: reserve the scrollport and column
 * top padding, pin the target to that inset, and resolve the active turn against the same value.
 */
export const RAIL_STICK_THRESHOLD_PX = 40;

/** Scrollport top padding + content column top padding: the transcript's resting top inset. */
export function transcriptTopInset(region: HTMLElement, column: HTMLElement): number {
  const read = (value: string) => {
    const parsed = Number.parseFloat(value);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  };
  return read(getComputedStyle(region).paddingTop) + read(getComputedStyle(column).paddingTop);
}

/** Scroll `target` to the transcript top inset inside `region`. */
export function jumpToRailTarget(
  region: HTMLElement,
  target: HTMLElement,
  topInset: number,
  behavior: ScrollBehavior,
): void {
  const top =
    target.getBoundingClientRect().top -
    region.getBoundingClientRect().top +
    region.scrollTop -
    topInset;
  region.scrollTo({ top, behavior });
}

/** Index of the active user turn for a rail, using the transcript top inset. */
export function resolveRailActiveIndex(
  anchorTops: readonly number[],
  regionTop: number,
  remainingScroll: number,
  topInset: number,
  stickThreshold = RAIL_STICK_THRESHOLD_PX,
): number {
  if (anchorTops.length === 0) return 0;
  if (remainingScroll <= stickThreshold) return anchorTops.length - 1;
  let active = 0;
  anchorTops.forEach((top, index) => {
    if (top <= regionTop + topInset) active = index;
  });
  return active;
}
