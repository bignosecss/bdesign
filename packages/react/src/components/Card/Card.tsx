"use client";

import type { ComponentProps } from "react";
import { cn } from "../../lib/cn";

/** A content container. Structure is expressed with the compound parts below. */
export function Card({ className, ref, ...props }: ComponentProps<"div">) {
  return (
    <div
      ref={ref}
      className={cn(
        "rounded-lg border border-border-default bg-card-bg font-sans text-card-fg",
        className,
      )}
      {...props}
    />
  );
}

export function CardHeader({ className, ref, ...props }: ComponentProps<"div">) {
  return <div ref={ref} className={cn("flex flex-col gap-1 p-5", className)} {...props} />;
}

export function CardTitle({ className, ref, ...props }: ComponentProps<"h3">) {
  return (
    <h3 ref={ref} className={cn("text-headline-sm text-content-primary", className)} {...props} />
  );
}

export function CardDescription({ className, ref, ...props }: ComponentProps<"p">) {
  return (
    <p ref={ref} className={cn("text-body-sm text-content-secondary", className)} {...props} />
  );
}

export function CardContent({ className, ref, ...props }: ComponentProps<"div">) {
  return <div ref={ref} className={cn("p-5 pt-0 text-body-md", className)} {...props} />;
}

export function CardFooter({ className, ref, ...props }: ComponentProps<"div">) {
  return <div ref={ref} className={cn("flex items-center gap-2 p-5 pt-0", className)} {...props} />;
}
