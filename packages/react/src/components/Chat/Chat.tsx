"use client";

import type { ComponentProps } from "react";
import { cn } from "../../lib/cn";

/* -------------------------------------------------------------------------- */
/* Chat                                                                       */
/* -------------------------------------------------------------------------- */

export type ChatProps = ComponentProps<"div">;

/** Layout root for a conversation: a column with a message list and composer. */
export function Chat({ className, ref, ...props }: ChatProps) {
  return (
    <div
      ref={ref}
      className={cn(
        "flex min-h-0 flex-col gap-3 font-sans text-body-md text-content-primary",
        className,
      )}
      {...props}
    />
  );
}
