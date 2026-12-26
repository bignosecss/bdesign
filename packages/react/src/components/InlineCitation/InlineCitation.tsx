"use client";

import { PreviewCard as PreviewCardPrimitive } from "@base-ui/react/preview-card";
import type { ReactNode } from "react";
import { cn } from "../../lib/cn";
import { Button } from "../Button/Button";

export type InlineCitationProps = {
  /** Accessible name, e.g. "Source 1: wrenfield.com". Required. */
  label: string;
  /** Source domain shown on the first line of the source card. */
  domain: string;
  /** Source title shown on the second line of the source card. */
  title: string;
  /** Visible pill content, typically a short citation number or label. */
  children: ReactNode;
  /** Controlled open state of the source card. */
  open?: boolean;
  /** Called when hover or focus requests the source card to open or close. */
  onOpenChange?: (open: boolean) => void;
  /** Extra classes merged onto the inline citation trigger. */
  className?: string;
};

/**
 * A quiet inline citation trigger. Hover or focus opens a source card with the
 * overlay elevation; the enter/exit motion uses the state-change token.
 */
export function InlineCitation({
  label,
  domain,
  title,
  children,
  open,
  onOpenChange,
  className,
}: InlineCitationProps) {
  return (
    <PreviewCardPrimitive.Root
      open={open}
      onOpenChange={onOpenChange ? (next: boolean) => onOpenChange(next) : undefined}
    >
      <PreviewCardPrimitive.Trigger
        render={
          <Button
            variant="text"
            size="xs"
            aria-label={label}
            className={cn("rounded-sm px-1.5 align-middle", className)}
          >
            {children}
          </Button>
        }
      />
      <PreviewCardPrimitive.Portal>
        <PreviewCardPrimitive.Positioner
          side="bottom"
          align="start"
          sideOffset={8}
          className="z-50"
        >
          <PreviewCardPrimitive.Popup
            role="tooltip"
            data-inline-citation-card=""
            className={cn(
              "max-w-64 origin-[var(--transform-origin)] rounded-md border border-border-default bg-surface-default p-3 shadow-overlay",
              "transition-[opacity,scale,translate] duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none",
              "data-[starting-style]:-translate-y-1 data-[starting-style]:scale-95 data-[starting-style]:opacity-0",
              "data-[ending-style]:-translate-y-1 data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
              "motion-reduce:data-[starting-style]:translate-y-0 motion-reduce:data-[starting-style]:scale-100 motion-reduce:data-[starting-style]:opacity-100",
              "motion-reduce:data-[ending-style]:translate-y-0 motion-reduce:data-[ending-style]:scale-100 motion-reduce:data-[ending-style]:opacity-100",
            )}
          >
            <span className="block text-caption text-content-secondary">{domain}</span>
            <span className="mt-1 block text-label-sm text-content-primary">{title}</span>
          </PreviewCardPrimitive.Popup>
        </PreviewCardPrimitive.Positioner>
      </PreviewCardPrimitive.Portal>
    </PreviewCardPrimitive.Root>
  );
}
