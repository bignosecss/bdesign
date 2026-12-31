import {
  Button,
  IconButton,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  SidebarFooter,
  SidebarHeader,
  SidebarItem,
  SidebarList,
  SidebarPanel,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@pterosaurscannotfly/bdesign-react";
import { useState } from "react";
import type { Copy } from "../i18n/messages";
import type { Conversation } from "../model/types";
import {
  CloseIcon,
  EditIcon,
  GearIcon,
  MoreIcon,
  PanelLeftIcon,
  SearchIcon,
  TrashIcon,
} from "./icons";

export type SidebarProps = {
  copy: Copy;
  conversations: Conversation[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onNewChat: () => void;
  onSearch: () => void;
  onRename: (id: string, title: string) => void;
  onDelete: (id: string) => void;
  onOpenSettings: () => void;
  onCollapse?: () => void;
  onClose?: () => void;
};

/** Conversation rail shared by the desktop aside and the mobile navigation dialog. */
export function ConversationSidebar({
  copy,
  conversations,
  activeId,
  onSelect,
  onNewChat,
  onSearch,
  onRename,
  onDelete,
  onOpenSettings,
  onCollapse,
  onClose,
}: SidebarProps) {
  const [renamingId, setRenamingId] = useState<string | null>(null);

  const finishRename = (id: string, nextTitle: string) => {
    const current = conversations.find((conversation) => conversation.id === id);
    if (nextTitle && current && nextTitle !== current.title) onRename(id, nextTitle);
    setRenamingId(null);
  };

  return (
    <SidebarPanel>
      <SidebarHeader>
        <span className="min-w-0 flex-1 truncate text-headline-md text-content-primary">
          {copy.brand}
        </span>
        <div className="flex shrink-0 items-center">
          <Tooltip>
            <TooltipTrigger
              render={
                <IconButton label={copy.search.open} variant="ghost" size="sm" onClick={onSearch} />
              }
            >
              <SearchIcon />
            </TooltipTrigger>
            <TooltipContent>{copy.search.open}</TooltipContent>
          </Tooltip>
          {onClose ? (
            <IconButton
              label={copy.closeConversations}
              variant="ghost"
              size="sm"
              className="text-content-navigation hover:text-content-primary focus-visible:text-content-primary"
              onClick={onClose}
            >
              <CloseIcon />
            </IconButton>
          ) : onCollapse ? (
            <Tooltip>
              <TooltipTrigger
                render={
                  <IconButton
                    label={copy.collapseSidebar}
                    variant="ghost"
                    size="sm"
                    className="text-content-navigation hover:text-content-primary focus-visible:text-content-primary"
                    data-sidebar-collapse=""
                    onClick={onCollapse}
                  />
                }
              >
                <PanelLeftIcon />
              </TooltipTrigger>
              <TooltipContent>{copy.collapseSidebar}</TooltipContent>
            </Tooltip>
          ) : null}
        </div>
      </SidebarHeader>

      <div className="px-3 pb-1">
        <Button
          variant="ghost"
          size="sm"
          className="h-10 w-full justify-start gap-2.5 px-2 text-body-md text-content-navigation hover:text-content-primary focus-visible:text-content-primary active:text-content-primary"
          onClick={() => {
            setRenamingId(null);
            onNewChat();
          }}
        >
          <EditIcon className="size-4" />
          {copy.newChat}
        </Button>
      </div>

      <SidebarList label={copy.conversations}>
        <p className="px-3 pb-1 pt-3 text-body-sm text-content-navigation">{copy.recent}</p>
        {conversations.length === 0 ? (
          <p className="px-3 py-2 text-body-sm text-content-secondary">{copy.emptyConversations}</p>
        ) : (
          <ul className="flex flex-col gap-0.5">
            {conversations.map((conversation) => {
              const active = conversation.id === activeId;
              return (
                <SidebarItem
                  key={conversation.id}
                  itemId={conversation.id}
                  title={conversation.title}
                  active={active}
                  onSelect={() => onSelect(conversation.id)}
                  onStartRename={() => setRenamingId(conversation.id)}
                  editing={renamingId === conversation.id}
                  onRename={(nextTitle) => finishRename(conversation.id, nextTitle)}
                  onCancelRename={() => setRenamingId(null)}
                  renameLabel={copy.renameLabel}
                  renamePlaceholder={copy.renamePlaceholder}
                  actions={
                    <Menu>
                      <MenuTrigger
                        render={
                          <IconButton
                            label={copy.moreActions(conversation.title)}
                            variant="ghost"
                            size="sm"
                            className="size-8 pointer-coarse:size-11 text-content-navigation hover:text-content-primary focus-visible:text-content-primary"
                          />
                        }
                      >
                        <MoreIcon />
                      </MenuTrigger>
                      <MenuContent side="bottom" align="end" sideOffset={4} collisionPadding={8}>
                        <MenuItem onClick={() => setRenamingId(conversation.id)}>
                          <EditIcon />
                          {copy.rename}
                        </MenuItem>
                        <MenuItem onClick={() => onDelete(conversation.id)}>
                          <TrashIcon />
                          {copy.delete}
                        </MenuItem>
                      </MenuContent>
                    </Menu>
                  }
                />
              );
            })}
          </ul>
        )}
      </SidebarList>

      <SidebarFooter>
        <Button
          variant="ghost"
          size="sm"
          className="h-10 w-full justify-start gap-2.5 px-2 text-body-md text-content-navigation hover:text-content-primary focus-visible:text-content-primary"
          onClick={() => {
            setRenamingId(null);
            onOpenSettings();
          }}
        >
          <GearIcon className="size-4" />
          {copy.settings.open}
        </Button>
      </SidebarFooter>
    </SidebarPanel>
  );
}
