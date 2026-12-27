"use client";

import { Button } from "@bdesign-react/Button";
import { Chip } from "@bdesign-react/Chip";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { getShowcase } from "@/lib/content/showcase";
import { formatMessage, localePath } from "@/lib/i18n";
import { useLocale } from "@/lib/use-locale";
import { ShowcaseTile, useShowcaseLayout } from "./tile";

export function ActionCard() {
  const locale = useLocale();
  const copy = getShowcase(locale).action;
  const layout = useShowcaseLayout();
  const [filter, setFilter] = useState<string>(copy.filters[0] ?? "");
  const [lastAction, setLastAction] = useState(copy.status.idle);

  return (
    <ShowcaseTile
      slot="action"
      label={copy.label}
      href={localePath(locale, "/docs/components/button")}
      linkLabel={copy.linkLabel}
    >
      <div
        className={cn(
          "flex min-h-0 flex-1 flex-col justify-center gap-5",
          layout === "c" && "mx-auto w-full max-w-sm",
        )}
      >
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="filled" size="sm" onClick={() => setLastAction(copy.status.draft)}>
            {copy.buttons.draft}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setLastAction(copy.status.export)}>
            {copy.buttons.export}
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          {copy.filters.map((item) => (
            <Chip key={item} selected={filter === item} onClick={() => setFilter(item)}>
              {item}
            </Chip>
          ))}
        </div>

        <p role="status" aria-live="polite" className="min-h-4 text-body-sm text-content-secondary">
          {formatMessage(copy.statusLine, { action: lastAction, filter })}
        </p>
      </div>
    </ShowcaseTile>
  );
}
