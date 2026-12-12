"use client";

import {
  Children,
  cloneElement,
  forwardRef,
  isValidElement,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import { cn } from "./cn";

type UnknownProps = Record<string, unknown>;

function composeRefs(...refs: Array<Ref<unknown> | undefined>) {
  return (node: unknown) => {
    for (const ref of refs) {
      if (typeof ref === "function") ref(node);
      else if (ref && typeof ref === "object") {
        (ref as { current: unknown }).current = node;
      }
    }
  };
}

function mergeProps(slotProps: UnknownProps, childProps: UnknownProps): UnknownProps {
  const merged: UnknownProps = { ...childProps };

  for (const [key, value] of Object.entries(slotProps)) {
    if (value === undefined) continue;
    if (key === "className") {
      merged.className = cn(childProps.className as string, value as string);
    } else if (key === "style") {
      merged.style = { ...(childProps.style as object), ...(value as object) };
    } else if (key.startsWith("on") && typeof value === "function") {
      const childHandler = childProps[key];
      merged[key] = (...args: unknown[]) => {
        (childHandler as ((...a: unknown[]) => void) | undefined)?.(...args);
        (value as (...a: unknown[]) => void)(...args);
      };
    } else {
      merged[key] = value;
    }
  }

  return merged;
}

/**
 * Minimal asChild primitive: renders the single child element with the slot's props
 * merged in. Kept in-house so bdesign does not expose another library's API.
 */
export const Slot = forwardRef<HTMLElement, { children?: ReactNode } & HTMLAttributes<HTMLElement>>(
  function Slot({ children, ...slotProps }, ref) {
    const child = Children.only(children);
    if (!isValidElement(child)) return null;
    const element = child as ReactElement<UnknownProps>;
    const childRef = (element.props as { ref?: Ref<unknown> }).ref;
    return cloneElement(element, {
      ...mergeProps(slotProps as UnknownProps, element.props as UnknownProps),
      ref: composeRefs(ref as Ref<unknown>, childRef),
    });
  },
);
