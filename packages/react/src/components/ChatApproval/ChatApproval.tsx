"use client";

import { useId } from "react";
import { cn } from "../../lib/cn";
import { Button } from "../Button/Button";
import { Card } from "../Card/Card";
import { Text } from "../Text/Text";

export type ChatApprovalProps = {
  /** Inline permission question rendered as the card heading. Required. */
  title: string;
  /** Supporting consequence text shown under the title. */
  description?: string;
  /** Current approval state; idle renders the actions, approved/denied render the status line. */
  result?: "idle" | "approved" | "denied";
  /** Called when the user chooses the allow action. */
  onAllow: () => void;
  /** Called when the user chooses the deny action. */
  onDeny: () => void;
  /** Label of the allow action. Defaults to "Allow". */
  allowLabel?: string;
  /** Label of the deny action. Defaults to "Deny". */
  denyLabel?: string;
  /** Status text announced after approval. Defaults to "Approved — the action is live". */
  approvedText?: string;
  /** Status text announced after denial. Defaults to "Denied — nothing happened". */
  deniedText?: string;
  /** Extra classes merged onto the card root. */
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
