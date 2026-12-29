"use client";

import { Button } from "../Button/Button";
import { ToastProvider, useToast } from "./Toast";

function ToastTrigger() {
  const toast = useToast();
  return (
    <div className="flex flex-wrap gap-3">
      <Button
        variant="tonal"
        onClick={() => toast.add({ title: "Saved", description: "Project settings updated." })}
      >
        Show notification
      </Button>
      <Button
        variant="text"
        onClick={() =>
          toast.add({
            title: "Sync failed",
            description: "The network is unavailable; it will retry automatically.",
            type: "error",
          })
        }
      >
        Show error notification
      </Button>
      <Button
        variant="outlined"
        onClick={() => {
          for (let index = 1; index <= 5; index += 1) {
            toast.add({
              title: `Notification ${index}`,
              description: "Triggered in a row; at most 3 show at once.",
            });
          }
        }}
      >
        Show 5 in a row
      </Button>
    </div>
  );
}

export const Basic = () => (
  <ToastProvider>
    <ToastTrigger />
  </ToastProvider>
);
