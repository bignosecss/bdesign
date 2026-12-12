"use client";

import { Tabs as Primitive } from "@base-ui-components/react/tabs";
import { createContext, forwardRef, useContext, type ComponentProps } from "react";
import { cn } from "../../lib/cn";

type TabsVariant = "filled" | "underlined";

const VariantContext = createContext<TabsVariant>("filled");

export type TabsRootProps = ComponentProps<typeof Primitive.Root> & {
  /** Visual treatment of the tab list. */
  variant?: TabsVariant;
};

const Root = forwardRef<HTMLDivElement, TabsRootProps>(function Root(
  { variant = "filled", className, ...props },
  ref,
) {
  return (
    <VariantContext.Provider value={variant}>
      <Primitive.Root ref={ref} className={className as string} {...props} />
    </VariantContext.Provider>
  );
});

const LIST_CLASSES: Record<TabsVariant, string> = {
  filled: "inline-flex items-center gap-1 rounded-full bg-surface-muted p-1",
  underlined: "flex gap-4 border-b border-border-default",
};

const TAB_CLASSES: Record<TabsVariant, string> = {
  filled:
    "rounded-full px-3 py-1 text-label-md text-content-secondary outline-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring data-[active]:bg-surface-default data-[active]:text-content-primary data-[active]:shadow-sm data-[disabled]:opacity-50",
  underlined:
    "border-b-2 border-transparent px-1 py-2 text-label-md text-content-secondary outline-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring data-[active]:border-accent-base data-[active]:text-content-primary data-[disabled]:opacity-50",
};

const List = forwardRef<HTMLDivElement, ComponentProps<typeof Primitive.List>>(function List(
  { className, ...props },
  ref,
) {
  const variant = useContext(VariantContext);
  return (
    <Primitive.List
      ref={ref}
      className={cn(LIST_CLASSES[variant], className as string)}
      {...props}
    />
  );
});

const Tab = forwardRef<HTMLButtonElement, ComponentProps<typeof Primitive.Tab>>(function Tab(
  { className, ...props },
  ref,
) {
  const variant = useContext(VariantContext);
  return (
    <Primitive.Tab ref={ref} className={cn(TAB_CLASSES[variant], className as string)} {...props} />
  );
});

const Panel = forwardRef<HTMLDivElement, ComponentProps<typeof Primitive.Panel>>(function Panel(
  { className, ...props },
  ref,
) {
  return (
    <Primitive.Panel
      ref={ref}
      className={cn("pt-4 text-body-md text-content-primary outline-none", className as string)}
      {...props}
    />
  );
});

const Indicator = forwardRef<HTMLDivElement, ComponentProps<typeof Primitive.Indicator>>(
  function Indicator({ className, ...props }, ref) {
    return <Primitive.Indicator ref={ref} className={className as string} {...props} />;
  },
);

export const Tabs = Object.assign(Root, { List, Tab, Panel, Indicator });

export { List as TabsList, Root as TabsRoot, Tab as TabsTab };
