"use client";

import { IconButton } from "../IconButton/IconButton";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./Tooltip";

const CopyIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" className="size-4">
    <rect x="5.5" y="5.5" width="7" height="8" rx="1.5" strokeWidth="1.25" />
    <path
      d="M10.5 3.5v-.5A1.5 1.5 0 0 0 9 1.5H4A1.5 1.5 0 0 0 2.5 3v6A1.5 1.5 0 0 0 4 10.5h.5"
      strokeWidth="1.25"
      strokeLinecap="round"
    />
  </svg>
);

const RefreshIcon = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    className="size-4"
  >
    <path d="M13 8a5 5 0 1 1-1.5-3.5M13 2.5v2.7h-2.7" />
  </svg>
);

export const Basic = () => (
  <div className="flex items-center gap-3">
    <Tooltip>
      <TooltipTrigger render={<IconButton label="复制" variant="ghost" size="sm" />}>
        <CopyIcon />
      </TooltipTrigger>
      <TooltipContent>复制</TooltipContent>
    </Tooltip>
    <span className="text-body-sm text-content-secondary">悬停或聚焦图标查看提示</span>
  </div>
);

export const Group = () => (
  <TooltipProvider>
    <div className="flex items-center gap-1">
      <Tooltip>
        <TooltipTrigger render={<IconButton label="复制" variant="ghost" size="sm" />}>
          <CopyIcon />
        </TooltipTrigger>
        <TooltipContent>复制</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger render={<IconButton label="重新生成" variant="ghost" size="sm" />}>
          <RefreshIcon />
        </TooltipTrigger>
        <TooltipContent>重新生成</TooltipContent>
      </Tooltip>
    </div>
  </TooltipProvider>
);
