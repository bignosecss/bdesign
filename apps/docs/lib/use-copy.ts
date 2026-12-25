"use client";

import { useEffect, useRef, useState } from "react";
import { getUi } from "@/lib/content/ui";

export type CopyState = "idle" | "copied" | "failed";

/** Page-wide last message; VoiceOver skips identical consecutive live-region text. */
let lastAnnouncement = "";

function currentCopyLabels() {
  const lang = typeof document === "undefined" ? "en" : document.documentElement.lang;
  const ui = getUi(lang === "zh-CN" ? "zh-CN" : "en");
  return ui.copy;
}

/**
 * Shared in-place copy feedback for CopyButton and CopyPage: reports the
 * localized copied/failed message into a status region, restarts the reset
 * timer on repeated clicks, and returns to idle after `timeout` ms for a copy
 * and `failureTimeout` ms for a failure.
 */
export function useCopyState(timeout = 2000, failureTimeout = timeout) {
  const [state, setState] = useState<CopyState>("idle");
  const [announcement, setAnnouncement] = useState("");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function report(ok: boolean) {
    const labels = currentCopyLabels();
    let message = ok ? labels.copied : labels.copyFailed;
    if (message === lastAnnouncement) message += "\u00A0";
    lastAnnouncement = message;
    setState(ok ? "copied" : "failed");
    setAnnouncement(message);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(
      () => {
        setState("idle");
        setAnnouncement("");
      },
      ok ? timeout : failureTimeout,
    );
  }

  return { state, announcement, report };
}
