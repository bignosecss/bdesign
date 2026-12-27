"use client";

import { Heading } from "@bdesign-react/Heading";
import { Text } from "@bdesign-react/Text";
import { useCallback, useEffect, useState } from "react";
import { BrowseGallery } from "./browse-gallery";
import { DirectionPicker } from "./direction-picker";
import { QuietGallery } from "./quiet-gallery";
import { Showroom } from "./showroom";
import type { ShowcaseLayout } from "./tile";
import type { TokenSwatch, TypeSpecimen } from "./token-card";

function isDirection(value: string | null): value is ShowcaseLayout {
  return value === "a" || value === "b" || value === "c";
}

function directionFromLocation(): ShowcaseLayout {
  const value = new URLSearchParams(window.location.search).get("direction");
  return isDirection(value) ? value : "a";
}

/**
 * Landing page showcase island. Composes only bdesign components and the
 * token data passed from the server, so the landing page never imports the
 * docs demo map or any component demo module.
 *
 * Prototype: the direction picker switches between three live layout
 * directions (A quiet gallery, B browse gallery, C showroom) and mirrors the
 * choice into `?direction=a|b|c` with history.replaceState so each direction
 * is linkable. The picker and the two unused directions are removed once a
 * direction is chosen.
 */
export function LiveShowcase({
  title,
  lead,
  swatches,
  typeScale,
}: {
  title: string;
  lead: string;
  swatches: TokenSwatch[];
  typeScale: TypeSpecimen[];
}) {
  const [direction, setDirection] = useState<ShowcaseLayout>("a");

  useEffect(() => {
    const syncFromUrl = () => setDirection(directionFromLocation());
    syncFromUrl();
    window.addEventListener("popstate", syncFromUrl);
    return () => window.removeEventListener("popstate", syncFromUrl);
  }, []);

  const selectDirection = useCallback((next: ShowcaseLayout) => {
    setDirection(next);
    const url = new URL(window.location.href);
    url.searchParams.set("direction", next);
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }, []);

  return (
    <div className="mx-auto flex w-full max-w-[76rem] flex-col gap-8">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
        <div className="flex min-w-0 flex-col gap-3">
          <Heading level={2} size="xl" id="showcase-title">
            {title}
          </Heading>
          <Text as="p" size="body-lg" tone="secondary" className="bd-measure-prose">
            {lead}
          </Text>
        </div>
        <DirectionPicker direction={direction} onSelect={selectDirection} />
      </div>

      {direction === "a" ? <QuietGallery swatches={swatches} typeScale={typeScale} /> : null}
      {direction === "b" ? <BrowseGallery swatches={swatches} typeScale={typeScale} /> : null}
      {direction === "c" ? <Showroom swatches={swatches} typeScale={typeScale} /> : null}
    </div>
  );
}
