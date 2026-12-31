"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CodeBlock, type CodeBlockLabels } from "../components/CodeBlock/CodeBlock";
import { cn } from "./cn";

export type MermaidDiagramProps = {
  /** Mermaid diagram source. Required. */
  code: string;
  /**
   * Streaming guard: the fenced block is still open, so keep the source as a
   * plain code block and skip Mermaid rendering until the fence closes.
   */
  pending?: boolean;
  /** Accessible name of the rendered figure. Defaults to "Mermaid diagram". */
  label?: string;
  /** Error text shown under the source fallback. Defaults to "Could not render diagram." */
  errorLabel?: string;
  /** Labels forwarded to the source fallback CodeBlock. */
  codeLabels?: CodeBlockLabels;
  className?: string;
};

type DiagramState = { status: "loading" } | { status: "ready"; svg: string } | { status: "error" };

const TOKEN_VARIABLES = {
  background: "--surface-default",
  primaryColor: "--accent-container",
  primaryTextColor: "--content-primary",
  primaryBorderColor: "--border-strong",
  lineColor: "--border-strong",
  secondaryColor: "--surface-raised-high",
  tertiaryColor: "--surface-raised",
  mainBkg: "--accent-container",
  nodeBorder: "--border-strong",
  nodeTextColor: "--content-primary",
  clusterBkg: "--surface-raised",
  clusterBorder: "--border-default",
  titleColor: "--content-primary",
  edgeLabelBackground: "--surface-default",
  textColor: "--content-primary",
  labelColor: "--content-primary",
} as const;

function oklchToHex(value: string): string | null {
  const match = /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)(?:deg)?\s*\)$/i.exec(value.trim());
  if (!match) return null;
  const lightness = match[2] ? Number(match[1]) / 100 : Number(match[1]);
  const chroma = Number(match[3]);
  const hue = (Number(match[4]) * Math.PI) / 180;
  const a = chroma * Math.cos(hue);
  const b = chroma * Math.sin(hue);
  const lRoot = lightness + 0.3963377774 * a + 0.2158037573 * b;
  const mRoot = lightness - 0.1055613458 * a - 0.0638541728 * b;
  const sRoot = lightness - 0.0894841775 * a - 1.291485548 * b;
  const l = lRoot ** 3;
  const m = mRoot ** 3;
  const s = sRoot ** 3;
  const linear = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  const channels = linear.map((channel) => {
    const clamped = Math.min(1, Math.max(0, channel));
    const encoded = clamped <= 0.0031308 ? 12.92 * clamped : 1.055 * clamped ** (1 / 2.4) - 0.055;
    return Math.round(Math.min(1, Math.max(0, encoded)) * 255)
      .toString(16)
      .padStart(2, "0");
  });
  return `#${channels.join("")}`;
}

/** Resolve a semantic token on the diagram element to a color Mermaid can parse. */
function tokenColor(styles: CSSStyleDeclaration, variable: string): string | undefined {
  const value = styles.getPropertyValue(variable).trim();
  if (!value) return undefined;
  return oklchToHex(value) ?? value;
}

/**
 * Client-only Mermaid renderer used by Markdown for `mermaid` fences. Mermaid
 * is imported on first use; while loading or after a parse error the diagram
 * source renders through CodeBlock so the answer never loses content. SVG
 * colors come from semantic tokens on the diagram element and re-render when
 * the document theme class (or inline color-scheme) changes.
 */
export function MermaidDiagram({
  code,
  pending = false,
  label = "Mermaid diagram",
  errorLabel = "Could not render diagram.",
  codeLabels,
  className,
}: MermaidDiagramProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<DiagramState>({ status: "loading" });
  const [themeVersion, setThemeVersion] = useState(0);
  const rawId = useId();
  const renderId = `bdesign-mermaid-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  useEffect(() => {
    const root = document.documentElement;
    const observer = new MutationObserver(() => setThemeVersion((version) => version + 1));
    observer.observe(root, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (pending) {
      setState((current) => (current.status === "loading" ? current : { status: "loading" }));
      return;
    }
    let cancelled = false;
    setState((current) => (current.status === "loading" ? current : { status: "loading" }));
    const element = rootRef.current;
    if (!element) return;

    void (async () => {
      try {
        const { default: mermaid } = await import("mermaid");
        if (cancelled) return;
        const styles = getComputedStyle(element);
        const themeVariables: Record<string, string | boolean> = {
          darkMode: document.documentElement.classList.contains("dark"),
        };
        for (const [key, variable] of Object.entries(TOKEN_VARIABLES)) {
          const color = tokenColor(styles, variable);
          if (color) themeVariables[key] = color;
        }
        const fontFamily = styles.getPropertyValue("--font-sans").trim();
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          suppressErrorRendering: true,
          theme: "base",
          fontFamily: fontFamily || undefined,
          themeVariables,
        });
        const { svg } = await mermaid.render(renderId, code);
        if (!cancelled) setState({ status: "ready", svg });
      } catch {
        if (!cancelled) setState({ status: "error" });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [code, pending, renderId, themeVersion]);

  const showDiagram = !pending && state.status === "ready";
  const showError = !pending && state.status === "error";

  return (
    <div
      ref={rootRef}
      data-markdown-diagram=""
      data-markdown-pending={pending ? "code" : undefined}
      className={cn("min-w-0", className)}
    >
      {showDiagram ? (
        <figure
          role="img"
          aria-label={label}
          className="m-0 w-full min-w-0"
          // Mermaid's strict security level sanitizes labels before this SVG is produced.
          dangerouslySetInnerHTML={{ __html: state.svg }}
        />
      ) : (
        <div className="flex w-full min-w-0 flex-col gap-2">
          <CodeBlock code={code} language="mermaid" labels={codeLabels} highlight={false} />
          {showError ? (
            <p role="alert" className="text-caption text-error-base">
              {errorLabel}
            </p>
          ) : null}
        </div>
      )}
    </div>
  );
}
