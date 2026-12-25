"use client";

import { Badge } from "@bdesign-react/Badge";
import { Button } from "@bdesign-react/Button";
import { Chip } from "@bdesign-react/Chip";
import { Text } from "@bdesign-react/Text";
import { useState } from "react";
import { getShowcase } from "@/lib/content/showcase";
import { formatMessage, localePath } from "@/lib/i18n";
import { useLocale } from "@/lib/use-locale";
import { ShowcaseCard } from "./card-shell";

export function ActionCard({ className }: { className?: string }) {
  const locale = useLocale();
  const copy = getShowcase(locale).action;
  const [filter, setFilter] = useState<string>(copy.filters[0] ?? "");
  const [lastAction, setLastAction] = useState(copy.status.idle);

  return (
    <ShowcaseCard
      slot="action"
      label={copy.label}
      hint={copy.hint}
      href={localePath(locale, "/docs/components/button")}
      linkLabel={copy.linkLabel}
      className={className}
    >
      <div className="flex flex-wrap gap-2">
        <Badge tone="success">{copy.badges.success}</Badge>
        <Badge tone="info">{copy.badges.info}</Badge>
        <Badge tone="warning">{copy.badges.warning}</Badge>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="tonal" size="sm" onClick={() => setLastAction(copy.status.draft)}>
          {copy.buttons.draft}
        </Button>
        <Button variant="outlined" size="sm" onClick={() => setLastAction(copy.status.export)}>
          {copy.buttons.export}
        </Button>
        <Button variant="text" size="sm" onClick={() => setLastAction(copy.status.cancel)}>
          {copy.buttons.cancel}
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setLastAction(copy.status.more)}>
          {copy.buttons.more}
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {copy.filters.map((item) => (
          <Chip key={item} selected={filter === item} onClick={() => setFilter(item)}>
            {item}
          </Chip>
        ))}
      </div>

      <Text
        as="p"
        size="body-sm"
        tone="secondary"
        role="status"
        aria-live="polite"
        className="mt-auto"
      >
        {formatMessage(copy.statusLine, { action: lastAction, filter })}
      </Text>
    </ShowcaseCard>
  );
}
