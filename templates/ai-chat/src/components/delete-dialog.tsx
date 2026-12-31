import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  IconButton,
} from "@pterosaurscannotfly/bdesign-react";
import { useRef } from "react";
import type { Copy } from "../i18n/messages";
import { CloseIcon } from "./icons";

export type DeleteConversationDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  copy: Copy;
  title: string;
  onConfirm: () => void;
};

/** Confirmation before permanently deleting a conversation. */
export function DeleteConversationDialog({
  open,
  onOpenChange,
  copy,
  title,
  onConfirm,
}: DeleteConversationDialogProps) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent initialFocus={cancelRef} className="w-[min(28rem,calc(100vw-2rem))] p-5">
        <div className="flex items-start justify-between gap-3">
          <DialogTitle className="min-w-0 text-balance">{copy.deleteDialog.title}</DialogTitle>
          <IconButton
            label={copy.deleteDialog.close}
            variant="ghost"
            size="sm"
            className="-me-3 -mt-2"
            onClick={() => onOpenChange(false)}
          >
            <CloseIcon />
          </IconButton>
        </div>
        <DialogDescription className="mt-2 text-body-md text-content-secondary wrap-anywhere">
          {copy.deleteDialog.description(title)}
        </DialogDescription>
        <div className="mt-6 flex flex-wrap items-center justify-end gap-2">
          <Button
            ref={cancelRef}
            variant="ghost"
            size="sm"
            className="h-10 bg-surface-raised px-4 text-label-md text-content-primary"
            onClick={() => onOpenChange(false)}
          >
            {copy.cancel}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-10 bg-error-container px-4 text-label-md text-error-container-foreground [--overlay-color:var(--error-container-foreground)]"
            onClick={onConfirm}
          >
            {copy.deleteDialog.confirm}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
