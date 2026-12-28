"use client";

import { getUi } from "@/lib/content/ui";
import { cn } from "@/lib/cn";
import { packageManagers, type PackageManager } from "@/lib/install";
import { useLocale } from "@/lib/use-locale";

const stateTransition =
  "transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none";
const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

/**
 * Package-manager choice shared by component installation and the registry
 * workbench. Pressed toggle buttons rather than tabs: all four change one
 * command in place instead of switching panels, so `aria-pressed` carries the
 * state.
 */
export function PackageManagerSwitch({
  value,
  onChange,
}: {
  value: PackageManager;
  onChange: (next: PackageManager) => void;
}) {
  const ui = getUi(useLocale());
  return (
    <div
      role="group"
      aria-label={ui.installation.packageManagerAria}
      className="inline-flex items-center gap-0.5 rounded-full bg-surface-raised p-1"
    >
      {packageManagers.map((manager) => {
        const active = manager === value;
        return (
          <button
            key={manager}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(manager)}
            className={cn(
              "inline-flex h-6 items-center rounded-full px-2 font-mono text-caption whitespace-nowrap",
              stateTransition,
              focusRing,
              active
                ? "bg-surface-page text-content-primary shadow-sm"
                : "text-content-secondary hover:text-content-primary",
            )}
          >
            {manager}
          </button>
        );
      })}
    </div>
  );
}
