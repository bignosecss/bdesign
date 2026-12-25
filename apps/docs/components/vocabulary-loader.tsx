"use client";

import dynamic from "next/dynamic";
import { useMemo } from "react";

/**
 * Loads the vocabulary grid (and its chat demo modules) as its own lazy chunk.
 * Component pages without vocabulary terms never download that chunk, while
 * vocabulary pages still render it during SSR and hydrate it.
 */
export function VocabularyLoader({ component }: { component: string }) {
  const VocabularySection = useMemo(
    () =>
      dynamic(() =>
        import("./ai-chat/vocabulary-grid").then((module) => ({
          default: module.VocabularySection,
        })),
      ),
    [],
  );
  return <VocabularySection component={component} />;
}
