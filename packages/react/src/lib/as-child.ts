import { Children, isValidElement, type ReactElement, type ReactNode } from "react";

/**
 * Turn `asChild` + a single child into Base UI's `render` prop.
 * Base UI merges its own props and ref into the element, which is the same contract
 * bdesign's own `asChild` follows.
 */
export function asChildRender(
  asChild: boolean | undefined,
  children: ReactNode,
): ReactElement<Record<string, unknown>> | null {
  if (!asChild) return null;
  const child = Children.only(children);
  return isValidElement(child) ? (child as ReactElement<Record<string, unknown>>) : null;
}
