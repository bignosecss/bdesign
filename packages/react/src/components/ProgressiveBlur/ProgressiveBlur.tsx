"use client";

import type { ComponentProps } from "react";
import { cn } from "../../lib/cn";

export type ProgressiveBlurProps = Omit<ComponentProps<"div">, "children"> & {
  /** Which edge of the container receives the blur. Defaults to "top". */
  edge?: "top" | "bottom";
  /**
   * `"overlay"` (default) positions the layer absolutely inside a positioned
   * container. `"sticky"` keeps it in a scroll container's flow as a sticky
   * child (first child for a top edge, last child for a bottom edge): it pins
   * to the scrollport edge, cancels its own height with a negative block margin
   * and stops at the scroller's content box, so the native scrollbar stays
   * uncovered.
   */
  placement?: "overlay" | "sticky";
};

/** Number of stacked blur bands; the radius grows toward the edge. */
const LAYERS = [0, 1, 2, 3, 4] as const;

/**
 * Decorative edge blur: five masked backdrop-filter bands (0.5px to 8px) plus a
 * page-colored scrim, so scrolling content softens toward a header or footer
 * instead of clipping at a hard line. Ignores pointer events. With the default
 * `placement="overlay"` it is absolutely positioned inside a positioned
 * container; with `placement="sticky"` it is rendered inside the scroll
 * container so it cannot cover the native scrollbar.
 */
export function ProgressiveBlur({
  edge = "top",
  placement = "overlay",
  className,
  ...props
}: ProgressiveBlurProps) {
  return (
    <div
      aria-hidden="true"
      data-part="progressive-blur"
      data-edge={edge}
      data-placement={placement}
      className={cn("bds-progressive-blur", className)}
      {...props}
    >
      {LAYERS.map((layer) => (
        <span
          key={layer}
          data-part="progressive-blur-layer"
          className="bds-progressive-blur-layer"
        />
      ))}
      <span data-part="progressive-blur-scrim" className="bds-progressive-blur-scrim" />
    </div>
  );
}
