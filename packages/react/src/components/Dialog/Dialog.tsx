"use client";

import { Dialog as Primitive } from "@base-ui/react/dialog";
import type { ComponentProps } from "react";
import { cn } from "../../lib/cn";

export type DialogProps = ComponentProps<typeof Primitive.Root>;
export type DialogTriggerProps = ComponentProps<typeof Primitive.Trigger>;
export type DialogBackdropProps = ComponentProps<typeof Primitive.Backdrop>;
export type DialogContentProps = ComponentProps<typeof Primitive.Popup>;
export type DialogTitleProps = ComponentProps<typeof Primitive.Title>;
export type DialogDescriptionProps = ComponentProps<typeof Primitive.Description>;
export type DialogCloseProps = ComponentProps<typeof Primitive.Close>;
export type DialogFooterProps = ComponentProps<"div">;

function Dialog(props: DialogProps) {
  return <Primitive.Root {...props} />;
}

function DialogTrigger({ ref, ...props }: DialogTriggerProps) {
  return <Primitive.Trigger ref={ref} {...props} />;
}

function DialogBackdrop({ className, ref, ...props }: DialogBackdropProps) {
  return (
    <Primitive.Backdrop
      ref={ref}
      className={cn(
        "fixed inset-0 z-40 bg-scrim transition-opacity duration-150 motion-reduce:transition-none",
        "data-[starting-style]:opacity-0 data-[ending-style]:opacity-0",
        "motion-reduce:data-[starting-style]:opacity-100",
        className as string,
      )}
      {...props}
    />
  );
}

function DialogContent({ className, children, ref, ...props }: DialogContentProps) {
  return (
    <Primitive.Portal>
      <DialogBackdrop />
      <Primitive.Popup
        ref={ref}
        className={cn(
          "fixed left-1/2 top-1/2 z-50 w-[min(28rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2",
          "rounded-lg border border-border-default bg-surface-default p-5 shadow-overlay outline-none",
          "scale-100 transition-[opacity,scale] duration-150 motion-reduce:transition-none",
          "data-[starting-style]:scale-95 data-[starting-style]:opacity-0",
          "data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
          "motion-reduce:data-[starting-style]:scale-100 motion-reduce:data-[starting-style]:opacity-100",
          className as string,
        )}
        {...props}
      >
        {children}
      </Primitive.Popup>
    </Primitive.Portal>
  );
}

function DialogTitle({ className, ref, ...props }: DialogTitleProps) {
  return (
    <Primitive.Title
      ref={ref}
      className={cn("text-headline-md text-content-primary", className as string)}
      {...props}
    />
  );
}

function DialogDescription({ className, ref, ...props }: DialogDescriptionProps) {
  return (
    <Primitive.Description
      ref={ref}
      className={cn("mt-1 text-body-sm text-content-secondary", className as string)}
      {...props}
    />
  );
}

function DialogClose({ ref, ...props }: DialogCloseProps) {
  return <Primitive.Close ref={ref} {...props} />;
}

function DialogFooter({ className, ref, ...props }: DialogFooterProps) {
  return (
    <div
      ref={ref}
      className={cn("mt-5 flex items-center justify-end gap-2", className)}
      {...props}
    />
  );
}

export {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
};
