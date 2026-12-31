import {
  ComposerLane,
  IconButton,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  ModelSelector,
  PromptInput,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  type PromptInputAttachment,
  type PromptInputQueuedItem,
} from "@pterosaurscannotfly/bdesign-react";
import type { Copy } from "../i18n/messages";
import { PaperclipIcon, PlusIcon } from "./icons";

export type ComposerProps = {
  copy: Copy;
  value: string;
  onValueChange: (value: string) => void;
  attachments: PromptInputAttachment[];
  onRemoveAttachment: (id: string) => void;
  onAttach: () => void;
  onSubmit: () => void;
  onStop: () => void;
  generating: boolean;
  queued: readonly PromptInputQueuedItem[];
  onQueueAdd: () => void;
  onQueueEdit: (id: string) => void;
  onQueueRemove: (id: string) => void;
  model: string;
  effort: string;
  onModelChange: (id: string) => void;
  onEffortChange: (id: string) => void;
};

/**
 * Bottom composer lane: PromptInput with one leading "+" menu for attachments,
 * while the model/effort picker stays outside as a quiet toolbar control.
 */
export function Composer({
  copy,
  value,
  onValueChange,
  attachments,
  onRemoveAttachment,
  onAttach,
  onSubmit,
  onStop,
  generating,
  queued,
  onQueueAdd,
  onQueueEdit,
  onQueueRemove,
  model,
  effort,
  onModelChange,
  onEffortChange,
}: ComposerProps) {
  const allAttached = attachments.length >= copy.attachments.names.length;

  return (
    // Match the transcript text column at every width: MessageScroller p-2 (8px)
    // + column px-1 (4px) = 12px inset; fine-pointer rail gutters add 3rem on the
    // left and, from sm, the right. The shell therefore caps at 768 - 8 = 760px.
    // Keep ComposerLane's default top padding: with MessageScroller's p-2 bottom
    // gutter it gives the transcript 16px of clearance above the shell.
    <ComposerLane className="mx-auto w-full max-w-[49rem] pointer-fine:max-w-[55rem] pointer-fine:pl-[3.75rem] pointer-fine:sm:pr-[3.75rem]">
      <PromptInput
        label={copy.composer.label}
        value={value}
        onValueChange={onValueChange}
        onSubmit={onSubmit}
        onStop={onStop}
        state={generating ? "generating" : "idle"}
        attachments={attachments}
        onRemoveAttachment={onRemoveAttachment}
        queued={queued}
        onQueueAdd={onQueueAdd}
        onQueueEdit={onQueueEdit}
        onQueueRemove={onQueueRemove}
        placeholder={copy.composer.placeholder}
        submitLabel={copy.composer.submit}
        stopLabel={copy.composer.stop}
        keyboardHint={copy.composer.hint}
        queueLabel={copy.composer.queueLabel}
        editLabel={copy.composer.editQueued}
        removeLabel={copy.composer.removeQueued}
        queuedAddLabel={copy.composer.queuedAdd}
        leading={
          <Menu>
            <Tooltip>
              <TooltipTrigger
                render={
                  <MenuTrigger
                    render={
                      <IconButton
                        label={copy.composer.options}
                        variant="ghost"
                        size="sm"
                        className="text-content-navigation hover:text-content-primary focus-visible:text-content-primary"
                      />
                    }
                  >
                    <PlusIcon />
                  </MenuTrigger>
                }
              />
              <TooltipContent>{copy.composer.options}</TooltipContent>
            </Tooltip>
            <MenuContent
              side="top"
              align="start"
              sideOffset={8}
              collisionPadding={12}
              aria-label={copy.composer.options}
              className="min-w-48"
            >
              <MenuItem
                disabled={allAttached}
                onClick={onAttach}
                className="gap-2.5 py-2 text-body-md"
              >
                <PaperclipIcon className="size-4 text-content-secondary" />
                {copy.composer.attach}
              </MenuItem>
            </MenuContent>
          </Menu>
        }
        toolbarEnd={
          <ModelSelector
            label={copy.composer.modelLabel}
            models={copy.models}
            model={model}
            onModelChange={onModelChange}
            efforts={copy.efforts}
            effort={effort}
            onEffortChange={onEffortChange}
            modelLabel={copy.composer.modelGroup}
            effortLabel={copy.composer.effortGroup}
          />
        }
      />
    </ComposerLane>
  );
}
