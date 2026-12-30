"use client";

import { Button } from "@bdesign-react/Button";
import { Heading } from "@bdesign-react/Heading";
import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { getUi } from "@/lib/content/ui";
import { localePath, type Locale } from "@/lib/i18n";
import { openSearch } from "@/lib/search-open";
import { getNotFoundStops } from "./not-found-data";
import styles from "./not-found.module.css";
import { NotFoundSearchTrigger } from "./search-trigger";

/**
 * Drift 404: one tile of a 3 by 3 grid has slipped out of its slot. Activating the tile (click,
 * Enter or Space) puts it back or lets it slip out again; the eyes follow a fine pointer while
 * the tile is out. The tile keeps container radius as an illustration surface (`data-shape`).
 */
export function DriftNotFound({ locale }: { locale: Locale }) {
  const copy = getUi(locale).notFound;
  const stops = getNotFoundStops(locale);
  const [home, setHome] = useState(false);
  const tileRef = useRef<HTMLButtonElement>(null);

  const resetEyes = () => {
    const tile = tileRef.current;
    if (!tile) return;
    tile.style.removeProperty("--ex");
    tile.style.removeProperty("--ey");
  };

  useEffect(() => {
    if (home) resetEyes();
  }, [home]);

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (home || event.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tile = tileRef.current;
    if (!tile) return;
    const rect = tile.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const half = Math.max(rect.width, 1);
    const ex = Math.max(-2.4, Math.min(2.4, ((event.clientX - cx) / half) * 5));
    const ey = Math.max(-2, Math.min(2, ((event.clientY - cy) / half) * 4));
    tile.style.setProperty("--ex", `${ex.toFixed(1)}px`);
    tile.style.setProperty("--ey", `${ey.toFixed(1)}px`);
  };

  return (
    <main
      id="content"
      tabIndex={-1}
      className="mx-auto flex w-full max-w-[76rem] flex-1 items-center px-5 pt-5 pb-14 sm:pt-7"
    >
      <div className="grid w-full items-center gap-8 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] lg:gap-14">
        <div
          className={`${styles.driftArt} order-1 min-w-0`}
          onPointerMove={handlePointerMove}
          onPointerLeave={resetEyes}
        >
          <div className={styles.driftStage} role="group" aria-label={copy.drift.artAria}>
            <div className={styles.driftBoard} data-home={home ? "true" : "false"}>
              <div className={styles.driftGrid} aria-hidden="true">
                {Array.from({ length: 9 }, (_, index) => (
                  <div
                    key={index}
                    className={
                      index === 4
                        ? `${styles.driftCell} ${styles.driftCellEmpty}`
                        : styles.driftCell
                    }
                  />
                ))}
              </div>
              <div className={styles.driftShadow} aria-hidden="true" />
              <button
                ref={tileRef}
                type="button"
                data-shape="surface"
                className={styles.driftTile}
                aria-pressed={home}
                aria-label={home ? copy.drift.tileHome : copy.drift.tileOut}
                onClick={() => setHome((current) => !current)}
              >
                <span className={`${styles.driftEye} ${styles.driftEyeLeft}`} aria-hidden="true" />
                <span className={`${styles.driftEye} ${styles.driftEyeRight}`} aria-hidden="true" />
                <span className={styles.driftMouth} aria-hidden="true" />
              </button>
            </div>
            <p className={styles.driftCap} aria-live="polite">
              {home ? copy.drift.capHome : copy.drift.capOut}
            </p>
          </div>
        </div>

        <div className="order-2 min-w-0 lg:max-w-[32rem]">
          <p className="flex items-center gap-2 text-label-sm text-content-secondary">
            <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-accent-text" />
            {copy.status}
          </p>
          <Heading level={1} size="xl" className="mt-5 text-balance sm:text-display-lg">
            {copy.drift.heading}
          </Heading>
          <p className="bd-measure-prose mt-4 text-body-lg text-content-secondary text-pretty">
            {copy.drift.body}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-2">
            <Button variant="filled" size="md" render={<Link href={localePath(locale, "/docs")} />}>
              {copy.drift.back}
            </Button>
            <Button variant="tonal" size="md" onClick={(event) => openSearch(event.currentTarget)}>
              {copy.drift.search}
            </Button>
          </div>
          <div className="mt-5">
            <NotFoundSearchTrigger locale={locale} />
          </div>
          <nav
            aria-label={copy.drift.stops}
            className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-0"
          >
            <span className="text-body-sm text-content-secondary">{copy.drift.stops}</span>
            <ul className="flex flex-wrap items-center gap-x-3">
              {stops.map((stop, index) => (
                <li key={stop.path} className="flex items-center gap-3">
                  {index > 0 ? (
                    <span aria-hidden="true" className="text-content-tertiary">
                      ·
                    </span>
                  ) : null}
                  <Link href={stop.href} className={styles.stopLink}>
                    {stop.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </main>
  );
}
