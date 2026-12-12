"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "../../lib/cn";

export const avatarVariants = cva(
  "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent-container font-sans font-medium text-accent-container-foreground",
  {
    variants: {
      size: {
        sm: "size-8 text-label-sm",
        md: "size-10 text-label-md",
        lg: "size-12 text-body-md",
      },
    },
    defaultVariants: { size: "md" },
  },
);

export type AvatarProps = HTMLAttributes<HTMLSpanElement> &
  VariantProps<typeof avatarVariants> & {
    src?: string;
    /** Accessible name for the person or entity. Required. */
    alt: string;
    /** 1-2 characters shown when there is no image. */
    fallback: string;
  };

/** Identity. Falls back to initials when no image is available. */
export const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(function Avatar(
  { src, alt, fallback, size, className, ...props },
  ref,
) {
  return (
    <span ref={ref} className={cn(avatarVariants({ size }), className)} {...props}>
      {src ? (
        <img src={src} alt={alt} className="size-full object-cover" />
      ) : (
        <span role="img" aria-label={alt}>
          {fallback}
        </span>
      )}
    </span>
  );
});
