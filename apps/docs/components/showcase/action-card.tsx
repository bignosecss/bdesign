"use client";

import { Button } from "@bdesign-react/Button";
import { Chip } from "@bdesign-react/Chip";
import { IconButton } from "@bdesign-react/IconButton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@bdesign-react/Tooltip";
import { useState } from "react";
import { getShowcase } from "@/lib/content/showcase";
import { formatMessage, localePath } from "@/lib/i18n";
import { useLocale } from "@/lib/use-locale";
import { ShowcaseTile } from "./tile";

function PinIcon({ pinned }: { pinned: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4">
      <path
        d="M4.25 2.75h7.5a.75.75 0 0 1 .75.75v10L8 11.2l-4.5 2.3v-10a.75.75 0 0 1 .75-.75Z"
        fill={pinned ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ActionCard() {
  const locale = useLocale();
  const copy = getShowcase(locale).action;
  const [filter, setFilter] = useState<string>(copy.filters[0] ?? "");
  const [lastAction, setLastAction] = useState(copy.status.idle);
  const [pinned, setPinned] = useState(false);

  return (
    <ShowcaseTile
      slot="action"
      label={copy.label}
      href={localePath(locale, "/docs/components/button")}
      linkLabel={copy.linkLabel}
      className="min-h-[11rem]"
    >
      <div className="flex min-h-0 flex-1 flex-col justify-center gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="filled" size="sm" onClick={() => setLastAction(copy.status.draft)}>
              {copy.buttons.draft}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setLastAction(copy.status.export)}>
              {copy.buttons.export}
            </Button>
            <Tooltip>
              <TooltipTrigger
                render={
                  <IconButton
                    label={pinned ? copy.pin.unpin : copy.pin.pin}
                    variant={pinned ? "tonal" : "outlined"}
                    size="sm"
                    aria-pressed={pinned}
                    onClick={() => setPinned((value) => !value)}
                  />
                }
              >
                <PinIcon pinned={pinned} />
              </TooltipTrigger>
              <TooltipContent>{pinned ? copy.pin.unpin : copy.pin.pin}</TooltipContent>
            </Tooltip>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {copy.filters.map((item) => (
              <Chip key={item} selected={filter === item} onClick={() => setFilter(item)}>
                {item}
              </Chip>
            ))}
          </div>
        </div>

        <p role="status" aria-live="polite" className="min-h-4 text-body-sm text-content-secondary">
          {formatMessage(copy.statusLine, { action: lastAction, filter })}
        </p>
      </div>
    </ShowcaseTile>
  );
}
