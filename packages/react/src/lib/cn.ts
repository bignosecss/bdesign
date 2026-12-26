import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * Tailwind's `text-*` namespace is shared by font size and text color, so the
 * merger cannot tell `text-body-md` from `text-content-primary` on its own.
 * Register bdesign's type scale explicitly; every other text utility falls back
 * to the color group.
 */
const FONT_SIZE_UTILITIES = [
  "display-lg",
  "headline-xl",
  "headline-lg",
  "headline-md",
  "headline-sm",
  "body-lg",
  "body-md",
  "body-sm",
  "label-md",
  "label-sm",
  "caption",
  "code",
];

const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [{ text: FONT_SIZE_UTILITIES }],
    },
    // `truncate` sets white-space: nowrap, but Tailwind emits `text-pretty`
    // after it and the `text-wrap` shorthand would reset wrapping. A caller's
    // truncate must drop the default text-pretty instead of leaving both.
    conflictingClassGroups: {
      truncate: ["text-wrap"],
    },
  },
});

/** Merge conditional classes and resolve Tailwind conflicts in favour of the caller. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
