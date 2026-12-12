"use client";

import { Dialog as Primitive } from "@base-ui-components/react/dialog";
import { forwardRef, type ComponentProps, type HTMLAttributes } from "react";
import { asChildRender } from "../../lib/as-child";
import { cn } from "../../lib/cn";

const Root = Primitive.Root;

export type DialogTriggerProps = ComponentProps<typeof Primitive.Trigger> & { asChild?: boolean };

const Trigger = forwardRef<HTMLButtonElement, DialogTriggerProps>(function Trigger(
  { asChild, children, ...props },
  ref,
) {
  const render = asChildRender(asChild, children);
  if (render) return <Primitive.Trigger ref={ref} render={render} {...props} />;
  return (
    <Primitive.Trigger ref={ref} {...props}>
      {children}
    </Primitive.Trigger>
  );
});

const Backdrop = forwardRef<HTMLDivElement, ComponentProps<typeof Primitive.Backdrop>>(
  function Backdrop({ className, ...props }, ref) {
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
  },
);

export type DialogContentProps = ComponentProps<typeof Primitive.Popup>;

const Content = forwardRef<HTMLDivElement, DialogContentProps>(function Content(
  { className, children, ...props },
  ref,
) {
  return (
    <Primitive.Portal>
      <Backdrop />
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
});

const Title = forwardRef<HTMLHeadingElement, ComponentProps<typeof Primitive.Title>>(function Title(
  { className, ...props },
  ref,
) {
  return (
    <Primitive.Title
      ref={ref}
      className={cn("text-headline-md text-content-primary", className as string)}
      {...props}
    />
  );
});

const Description = forwardRef<HTMLParagraphElement, ComponentProps<typeof Primitive.Description>>(
  function Description({ className, ...props }, ref) {
    return (
      <Primitive.Description
        ref={ref}
        className={cn("mt-1 text-body-sm text-content-secondary", className as string)}
        {...props}
      />
    );
  },
);

export type DialogCloseProps = ComponentProps<typeof Primitive.Close> & { asChild?: boolean };

const Close = forwardRef<HTMLButtonElement, DialogCloseProps>(function Close(
  { asChild, children, ...props },
  ref,
) {
  const render = asChildRender(asChild, children);
  if (render) return <Primitive.Close ref={ref} render={render} {...props} />;
  return (
    <Primitive.Close ref={ref} {...props}>
      {children}
    </Primitive.Close>
  );
});

const Footer = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function Footer(
  { className, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cn("mt-5 flex items-center justify-end gap-2", className)}
      {...props}
    />
  );
});

export const Dialog = Object.assign(Root, {
  Trigger,
  Content,
  Title,
  Description,
  Close,
  Footer,
});

export { Backdrop as DialogBackdrop, Content as DialogContent, Root as DialogRoot };
