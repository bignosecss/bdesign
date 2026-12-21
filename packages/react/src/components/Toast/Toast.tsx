"use client";

import { Toast as Primitive } from "@base-ui-components/react/toast";
import { forwardRef, useEffect, type ComponentProps, type ReactNode } from "react";
import { cn } from "../../lib/cn";

export type ToastProviderProps = {
  children?: ReactNode;
  /** Default auto-dismiss delay in ms. 0 keeps the toast until closed. */
  timeout?: number;
  /**
   * Maximum number of toasts shown at once. Adding another closes the oldest toast; replaced
   * toasts still run their `onClose` and `onRemove` callbacks, and a changed value applies on the
   * next toast added or closed.
   */
  limit?: number;
};

function ToastList() {
  const { toasts, close } = Primitive.useToastManager();

  // Base UI marks over-limit toasts `limited` and keeps them mounted but inert; close them so
  // `limit` caps the visible, interactive toasts. `close` leaves `limited` on the ending toast,
  // so the guard prevents closing it again while it unmounts. StrictMode's double
  // `recalculateHeight` can reset `ending` to undefined; re-closing converges, so there is no
  // "already closing" ref guard, which would strand the hidden toast. `close` also runs Base
  // UI's viewport focus management, which can move focus off a toast evicted while focused.
  useEffect(() => {
    for (const toast of toasts) {
      if (toast.limited && toast.transitionStatus !== "ending") close(toast.id);
    }
  }, [toasts, close]);

  return toasts.map((toast) => (
    <Primitive.Root
      key={toast.id}
      toast={toast}
      className={cn(
        "rounded-lg border border-border-default bg-surface-default p-3 shadow-overlay",
        "data-[limited]:hidden",
        "translate-y-0 transition-[opacity,translate] duration-150 motion-reduce:transition-none",
        "data-[starting-style]:translate-y-2 data-[starting-style]:opacity-0",
        "data-[ending-style]:translate-y-2 data-[ending-style]:opacity-0",
        "motion-reduce:data-[starting-style]:translate-y-0 motion-reduce:data-[starting-style]:opacity-100",
      )}
    >
      <Primitive.Content className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <Primitive.Title className="text-label-md text-content-primary" />
          <Primitive.Description className="mt-0.5 text-body-sm text-content-secondary" />
        </div>
        <Primitive.Close
          aria-label="关闭通知"
          className="inline-flex size-6 shrink-0 items-center justify-center rounded-full text-content-secondary outline-none hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
        >
          <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3">
            <path
              d="M4 4l8 8M12 4l-8 8"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </Primitive.Close>
      </Primitive.Content>
    </Primitive.Root>
  ));
}

/** Place once near the app root. Renders the live region and the viewport. */
function Provider({ children, timeout = 5000, limit = 3 }: ToastProviderProps) {
  return (
    <Primitive.Provider timeout={timeout} limit={limit}>
      <Primitive.Portal>
        <Primitive.Viewport className="fixed right-4 bottom-4 z-50 flex w-[min(20rem,calc(100vw-2rem))] flex-col gap-2 outline-none">
          <ToastList />
        </Primitive.Viewport>
      </Primitive.Portal>
      {children}
    </Primitive.Provider>
  );
}

const Action = forwardRef<HTMLButtonElement, ComponentProps<typeof Primitive.Action>>(
  function Action({ className, ...props }, ref) {
    return (
      <Primitive.Action
        ref={ref}
        className={cn("text-label-sm text-accent-text", className as string)}
        {...props}
      />
    );
  },
);

export const Toast = {
  Provider,
  Action,
  useToast: Primitive.useToastManager,
};
