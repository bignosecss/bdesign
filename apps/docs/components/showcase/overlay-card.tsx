"use client";

import { Button } from "@bdesign-react/Button";
import { Dialog } from "@bdesign-react/Dialog";
import { Menu } from "@bdesign-react/Menu";
import { Toast } from "@bdesign-react/Toast";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { getShowcase } from "@/lib/content/showcase";
import { formatMessage, localePath } from "@/lib/i18n";
import { useLocale } from "@/lib/use-locale";
import { ShowcaseTile, useShowcaseLayout } from "./tile";

function ToastButton({
  label,
  toastCopy,
}: {
  label: string;
  toastCopy: { title: string; description: string };
}) {
  const toast = Toast.useToast();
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
  const layout = useShowcaseLayout();
  const [last, setLast] = useState(copy.initial);

  return (
    <ShowcaseTile
      slot="overlay"
      label={copy.label}
      href={localePath(locale, "/docs/components/dialog")}
      linkLabel={copy.linkLabel}
    >
      <Toast.Provider>
        <div
          className={cn(
            "flex min-h-0 flex-1 flex-col justify-center gap-5",
            layout === "c" && "mx-auto w-full max-w-md",
          )}
        >
          <div className="flex flex-wrap items-center gap-2">
            <Dialog>
              <Dialog.Trigger render={<Button variant="filled" size="sm" />}>
                {copy.dialog.trigger}
              </Dialog.Trigger>
              <Dialog.Content>
                <Dialog.Title>{copy.dialog.title}</Dialog.Title>
                <Dialog.Description>{copy.dialog.description}</Dialog.Description>
                <Dialog.Footer>
                  <Dialog.Close render={<Button variant="text" />}>
                    {copy.dialog.close}
                  </Dialog.Close>
                </Dialog.Footer>
              </Dialog.Content>
            </Dialog>
            <ToastButton label={copy.toastButton} toastCopy={copy.toast} />
            <Menu>
              <Menu.Trigger render={<Button variant="ghost" size="sm" />}>
                {copy.menu.trigger}
              </Menu.Trigger>
              <Menu.Content>
                <Menu.Item onClick={() => setLast(copy.menu.rename)}>{copy.menu.rename}</Menu.Item>
                <Menu.Item onClick={() => setLast(copy.menu.copyLink)}>
                  {copy.menu.copyLink}
                </Menu.Item>
                <Menu.Separator />
                <Menu.Item onClick={() => setLast(copy.menu.remove)}>{copy.menu.remove}</Menu.Item>
              </Menu.Content>
            </Menu>
          </div>

          <p className="min-h-4 text-body-sm text-content-secondary">
            {formatMessage(copy.lastSelected, { value: last })}
          </p>
        </div>
      </Toast.Provider>
    </ShowcaseTile>
  );
}
