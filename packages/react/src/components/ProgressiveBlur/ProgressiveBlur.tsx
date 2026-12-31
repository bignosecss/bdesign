"use client";

import type { ComponentProps } from "react";
import { cn } from "../../lib/cn";

export type ProgressiveBlurProps = Omit<ComponentProps<"div">, "children"> & {
  /** Which edge of the positioned parent receives the blur. Defaults to "top". */
  edge?: "top" | "bottom";
};

/** Number of stacked blur bands; the radius grows toward the edge. */
const LAYERS = [0, 1, 2, 3, 4] as const;

/**
 * Decorative edge blur: five masked backdrop-filter bands (0.5px to 8px) plus a
 * page-colored scrim, so scrolling content softens toward a header or footer
 * instead of clipping at a hard line. Place inside a relative container; the
 * element is absolutely positioned and ignores pointer events.
 */
export function ProgressiveBlur({ edge = "top", className, ...props }: ProgressiveBlurProps) {
  return (
    <div
      aria-hidden="true"
      data-part="progressive-blur"
      data-edge={edge}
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
