"use client";

import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "../../lib/cn";

/* -------------------------------------------------------------------------- */
/* Chat                                                                       */
/* -------------------------------------------------------------------------- */

export type ChatProps = HTMLAttributes<HTMLDivElement>;

/** Layout root for a conversation: a column with a message list and composer. */
export const Chat = forwardRef<HTMLDivElement, ChatProps>(function Chat(
  { className, ...props },
  ref,
) {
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
});
