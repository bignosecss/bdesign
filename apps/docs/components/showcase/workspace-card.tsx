"use client";

import { Avatar } from "@bdesign-react/Avatar";
import { Badge } from "@bdesign-react/Badge";
import { Button } from "@bdesign-react/Button";
import { Dot } from "@bdesign-react/Dot";
import { HoverCard, HoverCardTrigger, HoverCardContent } from "@bdesign-react/HoverCard";
import { IconButton } from "@bdesign-react/IconButton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@bdesign-react/Tooltip";
import { useState, type ReactNode } from "react";
import { getShowcase } from "@/lib/content/showcase";
import { localePath } from "@/lib/i18n";
import { useLocale } from "@/lib/use-locale";
import { ShowcaseTile } from "./tile";

function CheckIcon({ done }: { done: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4">
      {done ? (
        <path
          d="M3.5 8.5l3 3 6-6.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        <rect
          x="3.25"
          y="3.25"
          width="9.5"
          height="9.5"
          rx="2"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      )}
    </svg>
  );
}

function MemberRow({
  name,
  fallback,
  statusLabel,
  statusTone,
  note,
  role,
  action,
}: {
  name: string;
  fallback: string;
  statusLabel: string;
  statusTone: "success" | "warning";
  note: string;
  role: string;
  action?: ReactNode;
}) {
  return (
    <div
      data-workspace-member=""
      className="flex items-center justify-between gap-2 rounded-lg bg-surface-default p-2"
    >
      <HoverCard>
        <HoverCardTrigger
          render={
            <Button
              variant="ghost"
              size="sm"
              className="h-auto min-h-11 min-w-0 flex-1 justify-start gap-2 whitespace-normal px-1.5 py-1 text-left"
            />
          }
        >
          <Avatar alt={name} fallback={fallback} size="sm" />
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-label-md text-content-primary">{name}</span>
            <span className="flex items-center gap-1.5 text-body-sm text-content-secondary">
              <Dot tone={statusTone} size="sm" />
              {statusLabel}
            </span>
          </span>
        </HoverCardTrigger>
        <HoverCardContent className="w-64 p-3">
          <p className="text-label-md text-content-primary">{name}</p>
          <p className="mt-1 text-body-sm text-content-secondary">{note}</p>
          <div className="mt-2">
            <Badge tone="accent" size="sm">
              {role}
            </Badge>
          </div>
        </HoverCardContent>
      </HoverCard>
      {action}
    </div>
  );
}

export function WorkspaceCard() {
  const locale = useLocale();
  const copy = getShowcase(locale).workspace;
  const [done, setDone] = useState(false);

  return (
    <ShowcaseTile
      slot="workspace"
      label={copy.label}
      href={localePath(locale, "/docs/components/avatar")}
      linkLabel={copy.linkLabel}
    >
      <div className="flex flex-1 flex-col justify-center gap-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1">
            <p className="truncate text-headline-sm text-content-primary">{copy.taskTitle}</p>
            <p className="text-body-sm text-content-secondary">{copy.taskMeta}</p>
          </div>
          <Badge tone={done ? "success" : "warning"}>
            {done ? copy.statusDone : copy.statusOpen}
          </Badge>
        </div>
        <div className="flex flex-col gap-2">
          {copy.members.map((member, index) => (
            <MemberRow
              key={member.id}
              name={member.name}
              fallback={member.fallback}
              statusLabel={member.statusLabel}
              statusTone={member.statusTone}
              note={member.note}
              role={member.role}
              action={
                index === 0 ? (
                  <Tooltip>
                    <TooltipTrigger
                      render={
                        <IconButton
                          label={done ? copy.reopenLabel : copy.markDoneLabel}
                          variant={done ? "tonal" : "outlined"}
                          size="sm"
                          aria-pressed={done}
                          onClick={() => setDone((value) => !value)}
                        />
                      }
                    >
                      <CheckIcon done={done} />
                    </TooltipTrigger>
                    <TooltipContent>{done ? copy.reopenLabel : copy.markDoneLabel}</TooltipContent>
                  </Tooltip>
                ) : null
              }
            />
          ))}
        </div>
        <p role="status" aria-live="polite" className="text-body-sm text-content-secondary">
          {done ? copy.statusDoneLine : copy.statusOpenLine}
        </p>
      </div>
    </ShowcaseTile>
  );
}
