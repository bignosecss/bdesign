"use client";

import { useId } from "react";
import { cn } from "../../lib/cn";
import { Button } from "../Button/Button";
import { Card } from "../Card/Card";
import { Text } from "../Text/Text";

export type ChatApprovalProps = {
  title: string;
  description?: string;
  result?: "idle" | "approved" | "denied";
  onAllow: () => void;
  onDeny: () => void;
  allowLabel?: string;
  denyLabel?: string;
  approvedText?: string;
  deniedText?: string;
  className?: string;
};

const APPROVAL_RESULT_CLASSES: Record<NonNullable<ChatApprovalProps["result"]>, string> = {
  idle: "",
  approved: "text-success-base",
  denied: "text-error-base",
};

/** An inline permission request with two equal actions and a status result. */
export function ChatApproval({
  title,
  description,
  result = "idle",
  onAllow,
  onDeny,
  allowLabel = "Allow",
  denyLabel = "Deny",
  approvedText = "Approved — the action is live",
  deniedText = "Denied — nothing happened",
  className,
}: ChatApprovalProps) {
  const titleId = useId();

  return (
    <Card
      data-result={result}
      role="group"
      aria-labelledby={titleId}
      className={cn("w-full max-w-80 p-3 motion-safe:animate-chat-row-in", className)}
    >
      <Text as="h3" id={titleId} size="body-sm" className="font-semibold text-content-primary">
        {title}
      </Text>
      {description ? (
        <Text as="p" size="caption" tone="secondary" className="mt-1">
          {description}
        </Text>
      ) : null}

      {result === "idle" ? (
        <div className="mt-3 flex gap-2">
          <Button variant="tonal" size="sm" className="flex-1" onClick={onAllow}>
            {allowLabel}
          </Button>
          <Button variant="tonal" size="sm" className="flex-1" onClick={onDeny}>
            {denyLabel}
          </Button>
        </div>
      ) : (
        <p
          role="status"
          className={cn(
            "mt-3 flex items-center gap-1 text-caption",
            APPROVAL_RESULT_CLASSES[result],
          )}
        >
          <span aria-hidden="true">{result === "approved" ? "✓" : "✕"}</span>
          {result === "approved" ? approvedText : deniedText}
        </p>
      )}
    </Card>
  );
}
