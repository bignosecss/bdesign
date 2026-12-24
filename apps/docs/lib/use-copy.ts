"use client";

import { useEffect, useRef, useState } from "react";

export type CopyState = "idle" | "copied" | "failed";

/** Page-wide last message; VoiceOver skips identical consecutive live-region text. */
let lastAnnouncement = "";

/**
 * Shared in-place copy feedback for CopyButton and CopyPage: reports "已复制" or
 * "复制失败" into a status region, restarts the reset timer on repeated clicks, and
 * returns to idle after `timeout` ms.
 */
export function useCopyState(timeout = 2000) {
  const [state, setState] = useState<CopyState>("idle");
  const [announcement, setAnnouncement] = useState("");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function report(ok: boolean) {
    let message = ok ? "已复制" : "复制失败";
    if (message === lastAnnouncement) message += "\u00A0";
    lastAnnouncement = message;
    setState(ok ? "copied" : "failed");
    setAnnouncement(message);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setState("idle");
      setAnnouncement("");
    }, timeout);
  }

  return { state, announcement, report };
}
