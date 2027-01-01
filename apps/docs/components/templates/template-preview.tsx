"use client";

import { useTheme } from "next-themes";
import { useCallback, useEffect, useRef } from "react";
import { cn } from "@/lib/cn";
import type { Locale } from "@/lib/i18n";

type OriginLike = { isSameOrigin(other: unknown): boolean };
type OriginConstructor = { from(input: unknown): OriginLike };

/** Accept messages only from the same-origin preview iframe on its own origin. */
function isTrustedIframeMessage(event: MessageEvent, frame: HTMLIFrameElement | null): boolean {
  if (!frame || event.source !== frame.contentWindow) return false;
  if (!event.origin || event.origin === "null") return false;
  const OriginCtor = (globalThis as { Origin?: OriginConstructor }).Origin;
  if (OriginCtor) {
    try {
      return OriginCtor.from(event).isSameOrigin(OriginCtor.from(window.location.href));
    } catch {
      return false;
    }
  }
  try {
    return new URL(event.origin).origin === new URL(window.location.href).origin;
  } catch {
    return false;
  }
}

/**
 * Embeds a built template app in an iframe and forwards the docs theme and
 * locale. The app receives the locale through the initial query string and
 * every update through same-origin postMessage; it posts `bdesign-template-ready`
 * once mounted, which triggers the same synchronization.
 */
export function TemplatePreview({
  locale,
  src,
  title,
  className,
  onReady,
}: {
  locale: Locale;
  src: string;
  title: string;
  className?: string;
  onReady?: () => void;
}) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;
  const { resolvedTheme } = useTheme();
  const theme = resolvedTheme === "dark" ? "dark" : "light";

  const postToFrame = useCallback((message: Record<string, unknown>) => {
    const target = frameRef.current?.contentWindow;
    if (!target) return;
    target.postMessage(message, window.location.origin);
  }, []);

  const syncFrame = useCallback(() => {
    postToFrame({ type: "bdesign-template-theme", theme });
    postToFrame({ type: "bdesign-template-locale", locale });
  }, [locale, postToFrame, theme]);

  const notifyReady = useCallback(() => {
    onReadyRef.current?.();
  }, []);

  const handleLoad = useCallback(() => {
    syncFrame();
    notifyReady();
  }, [notifyReady, syncFrame]);

  useEffect(() => {
    syncFrame();
  }, [syncFrame]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (!isTrustedIframeMessage(event, frameRef.current)) return;
      const data = event.data as { type?: unknown } | null;
      if (data?.type === "bdesign-template-ready") {
        syncFrame();
        notifyReady();
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [notifyReady, syncFrame]);

  return (
    <iframe
      ref={frameRef}
      src={src}
      title={title}
      className={cn("h-full w-full border-0 bg-surface-page", className)}
      onLoad={handleLoad}
    />
  );
}
