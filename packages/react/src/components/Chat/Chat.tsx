"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ComponentProps,
  type ReactNode,
} from "react";
import { cn } from "../../lib/cn";

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/* -------------------------------------------------------------------------- */
/* Chat                                                                       */
/* -------------------------------------------------------------------------- */

export type ChatProps = ComponentProps<"div"> & {
  /**
   * Composer rendered by `Chat`. With the default `"stacked"` placement it follows the
   * children in the column; with `"overlay"` it sits above the transcript at the bottom edge.
   */
  composer?: ReactNode;
  /**
   * How `composer` is placed. `"stacked"` keeps the original column layout; `"overlay"`
   * anchors the composer above the transcript and publishes its height as
   * `--chat-composer-inset` on the root once measured; until then, including the server
   * render, the composer stays in normal flow. Defaults to `"stacked"`.
   */
  composerPlacement?: "stacked" | "overlay";
};

/**
 * Layout root for a conversation. Children stay in normal flow; an optional composer can be
 * stacked after them or overlaid at the bottom edge. In overlay placement the composer sits in
 * normal flow until a layout effect measures its height, then moves over the transcript and
 * exposes that height as `--chat-composer-inset` for message scrollers; `ResizeObserver` keeps
 * the inset current afterwards.
 */
export function Chat({
  className,
  composer,
  composerPlacement = "stacked",
  style,
  children,
  ref,
  ...props
}: ChatProps) {
  const laneRef = useRef<HTMLDivElement>(null);
  const [composerInset, setComposerInset] = useState(0);
  const hasComposer = composer !== undefined && composer !== null;
  const overlay = composerPlacement === "overlay";
  // Until the lane height is known (server render and the first client render), the lane stays
  // in normal flow; an unmeasured overlay would sit on top of the transcript with no inset.
  const overlayActive = overlay && composerInset > 0;

  useIsomorphicLayoutEffect(() => {
    if (!overlay || !hasComposer) {
      setComposerInset((current) => (current === 0 ? current : 0));
      return;
    }

    const lane = laneRef.current;
    if (!lane) return;

    const measure = () => {
      const height = lane.getBoundingClientRect().height;
      const next = Number.isFinite(height) ? Math.max(0, Math.round(height)) : 0;
      setComposerInset((current) => (current === next ? current : next));
    };

    measure();
    if (typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver(measure);
    observer.observe(lane);
    return () => observer.disconnect();
  }, [overlay, hasComposer]);

  const rootStyle = overlay
    ? ({ ...style, "--chat-composer-inset": `${composerInset}px` } as CSSProperties)
    : style;

  return (
    <div
      ref={ref}
      style={rootStyle}
      className={cn(
        "flex min-h-0 flex-col gap-3 font-sans text-body-md text-content-primary",
        overlay && "relative",
        className,
      )}
      {...props}
    >
      {children}
      {hasComposer ? (
        overlay ? (
          <div
            ref={laneRef}
            data-part="composer-lane"
            className={cn(
              "pointer-events-none",
              overlayActive && "absolute inset-x-0 bottom-0 z-20",
            )}
          >
            <div className="pointer-events-auto">{composer}</div>
          </div>
        ) : (
          composer
        )
      ) : null}
    </div>
  );
}
