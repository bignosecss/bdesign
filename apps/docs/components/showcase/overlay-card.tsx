"use client";

import { Button } from "@bdesign-react/Button";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
  DialogFooter,
} from "@bdesign-react/Dialog";
import { Menu, MenuTrigger, MenuContent, MenuItem, MenuSeparator } from "@bdesign-react/Menu";
import { ToastProvider, useToast } from "@bdesign-react/Toast";
import { useState } from "react";
import { getShowcase } from "@/lib/content/showcase";
import { formatMessage, localePath } from "@/lib/i18n";
import { useLocale } from "@/lib/use-locale";
import { ShowcaseTile } from "./tile";

function ToastButton({
  label,
  toastCopy,
}: {
  label: string;
  toastCopy: { title: string; description: string };
}) {
  const toast = useToast();
  return (
    <Button
      variant="outlined"
      size="sm"
      onClick={() => toast.add({ title: toastCopy.title, description: toastCopy.description })}
    >
      {label}
    </Button>
  );
}

export function OverlayCard() {
  const locale = useLocale();
  const copy = getShowcase(locale).overlay;
  const [last, setLast] = useState(copy.initial);

  return (
    <ShowcaseTile
      slot="overlay"
      label={copy.label}
      href={localePath(locale, "/docs/components/dialog")}
      linkLabel={copy.linkLabel}
    >
      <ToastProvider>
        <div className="flex min-h-0 flex-1 flex-col justify-center gap-5">
          <div className="flex flex-wrap items-center gap-2">
            <Dialog>
              <DialogTrigger render={<Button variant="filled" size="sm" />}>
                {copy.dialog.trigger}
              </DialogTrigger>
              <DialogContent>
                <DialogTitle>{copy.dialog.title}</DialogTitle>
                <DialogDescription>{copy.dialog.description}</DialogDescription>
                <DialogFooter>
                  <DialogClose render={<Button variant="text" />}>{copy.dialog.close}</DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            <ToastButton label={copy.toastButton} toastCopy={copy.toast} />
            <Menu>
              <MenuTrigger render={<Button variant="ghost" size="sm" />}>
                {copy.menu.trigger}
              </MenuTrigger>
              <MenuContent>
                <MenuItem onClick={() => setLast(copy.menu.rename)}>{copy.menu.rename}</MenuItem>
                <MenuItem onClick={() => setLast(copy.menu.copyLink)}>
                  {copy.menu.copyLink}
                </MenuItem>
                <MenuSeparator />
                <MenuItem onClick={() => setLast(copy.menu.remove)}>{copy.menu.remove}</MenuItem>
              </MenuContent>
            </Menu>
          </div>

          <p className="min-h-4 text-body-sm text-content-secondary">
            {formatMessage(copy.lastSelected, { value: last })}
          </p>
        </div>
      </ToastProvider>
    </ShowcaseTile>
  );
}
