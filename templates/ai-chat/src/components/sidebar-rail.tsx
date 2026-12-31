import {
  IconButton,
  SidebarRail,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@pterosaurscannotfly/bdesign-react";
import type { Copy } from "../i18n/messages";
import { EditIcon, GearIcon, LogoIcon, PanelLeftIcon, SearchIcon } from "./icons";

export type SidebarRailProps = {
  copy: Copy;
  onExpandSidebar: () => void;
  onNewChat: () => void;
  onSearch: () => void;
  onOpenSettings: () => void;
};

/** Icon-only sidebar shown while the conversation panel is collapsed. */
export function ConversationRail({
  copy,
  onExpandSidebar,
  onNewChat,
  onSearch,
  onOpenSettings,
}: SidebarRailProps) {
  return (
    <SidebarRail>
      <div className="flex flex-col items-center gap-2">
        <Tooltip>
          <TooltipTrigger
            render={
              <IconButton
                label={copy.expandSidebar}
                variant="ghost"
                size="sm"
                className="group"
                data-sidebar-expand=""
                onClick={onExpandSidebar}
              />
            }
          >
            <span className="grid size-5 place-items-center">
              <span
                data-rail-logo="mark"
                className="col-start-1 row-start-1 flex items-center justify-center text-accent-text transition-[opacity,scale] duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] group-hover:scale-90 group-hover:opacity-0 group-focus-visible:scale-90 group-focus-visible:opacity-0 motion-reduce:transition-none"
              >
                <LogoIcon className="size-5" />
              </span>
              <span
                data-rail-logo="toggle"
                className="col-start-1 row-start-1 flex scale-90 items-center justify-center text-content-primary opacity-0 transition-[opacity,scale] duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100 motion-reduce:transition-none"
              >
                <PanelLeftIcon className="size-4" />
              </span>
            </span>
          </TooltipTrigger>
          <TooltipContent side="right" align="center" sideOffset={8}>
            {copy.expandSidebar}
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger
            render={
              <IconButton
                label={copy.newChat}
                variant="ghost"
                size="sm"
                className="text-content-navigation hover:text-content-primary focus-visible:text-content-primary"
                onClick={onNewChat}
              />
            }
          >
            <EditIcon />
          </TooltipTrigger>
          <TooltipContent side="right" align="center" sideOffset={8}>
            {copy.newChat}
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger
            render={
              <IconButton
                label={copy.search.open}
                variant="ghost"
                size="sm"
                className="text-content-navigation hover:text-content-primary focus-visible:text-content-primary"
                onClick={onSearch}
              />
            }
          >
            <SearchIcon />
          </TooltipTrigger>
          <TooltipContent side="right" align="center" sideOffset={8}>
            {copy.search.open}
          </TooltipContent>
        </Tooltip>
      </div>
      <Tooltip>
        <TooltipTrigger
          render={
            <IconButton
              label={copy.settings.open}
              variant="ghost"
              size="sm"
              className="text-content-navigation hover:text-content-primary focus-visible:text-content-primary"
              onClick={onOpenSettings}
            />
          }
        >
          <GearIcon />
        </TooltipTrigger>
        <TooltipContent side="right" align="center" sideOffset={8}>
          {copy.settings.open}
        </TooltipContent>
      </Tooltip>
    </SidebarRail>
  );
}
