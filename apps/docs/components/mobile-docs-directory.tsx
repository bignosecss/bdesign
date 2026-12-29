"use client";

import { Button } from "@bdesign-react/Button";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogClose,
} from "@bdesign-react/Dialog";
import { IconButton } from "@bdesign-react/IconButton";
import { useState } from "react";
import { getUi } from "@/lib/content/ui";
import { useLocale } from "@/lib/use-locale";
import { DocsSidebarGroups, type SidebarGroup } from "./docs-sidebar-groups";

/** Below lg the sidebar becomes a docs-directory Dialog drawer opened from the content header. */
export function MobileDocsDirectory({
  groups,
  pathname,
}: {
  groups: SidebarGroup[];
  pathname: string;
}) {
  const [open, setOpen] = useState(false);
  const ui = getUi(useLocale());

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            variant="ghost"
            size="sm"
            className="h-8 bg-surface-raised px-2.5 hover:bg-surface-raised-high lg:hidden"
          />
        }
      >
        <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5">
          <path
            d="M2.5 4h11M2.5 8h11M2.5 12h11"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
        {ui.mobileDocsDirectory.trigger}
      </DialogTrigger>
      <DialogContent
        data-pagefind-ignore
        className="left-0 top-0 h-dvh w-[min(20rem,85vw)] translate-x-0 translate-y-0 overflow-y-auto rounded-none rounded-r-lg p-5"
      >
        <div className="flex items-start justify-between gap-3">
          <DialogTitle>{ui.mobileDocsDirectory.title}</DialogTitle>
          <DialogClose
            render={<IconButton label={ui.mobileDocsDirectory.close} variant="ghost" size="sm" />}
          >
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4">
              <path
                d="M4 4l8 8M12 4l-8 8"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </DialogClose>
        </div>
        <nav aria-label={ui.mobileDocsDirectory.navAria} className="mt-5 flex flex-col gap-6">
          <DocsSidebarGroups
            groups={groups}
            pathname={pathname}
            touch
            onNavigate={() => setOpen(false)}
          />
        </nav>
      </DialogContent>
    </Dialog>
  );
}
