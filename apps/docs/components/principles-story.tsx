import type { HomeContent } from "@/content/types";
import { PrinciplesStoryProgress } from "./principles-story-progress";
import "./principles-story.css";

const STEPS = ["source", "roles", "verify", "docs"] as const;
const NUMBERS = ["01", "02", "03", "04"] as const;

const PLACEHOLDERS = {
  source: { mark: "DESIGN.md", note: "tokens · JSON · types" },
  roles: { mark: "variant", note: "size · tone · state" },
  verify: { mark: "pnpm check", note: "structure · contrast · parity" },
  docs: { mark: "bdesign", note: "components + tokens" },
} as const;

/**
 * Placeholder art slot for one principle. Replace the `bd-placeholder` body with
 * the final asset component when the four illustrations are ready; the stage
 * frame and scroll choreography stay. Decorative, aria-hidden by its wrapper.
 */
function AssetPlaceholder({ slot }: { slot: (typeof STEPS)[number] }) {
  const asset = PLACEHOLDERS[slot];
  return (
    <div className="bd-placeholder" data-placeholder="asset">
      <div className="bd-placeholder__card">
        <span className="bd-placeholder__note font-mono text-caption">{asset.note}</span>
        <span className="bd-placeholder__mark text-headline-xl">{asset.mark}</span>
      </div>
    </div>
  );
}

/**
 * Home principles as a pinned scroll story. On large viewports with scroll-driven
 * animations, the section pins for four scroll steps: the rail scrubs with scroll
 * while crossing each step switches the numeral, copy, and stage with timed
 * transitions. Everywhere else — small screens, reduced motion, browsers without
 * named view timelines — the same list renders as a static sequence.
 */
export function PrinciplesStory({ content }: { content: HomeContent["principles"] }) {
  const total = String(content.items.length).padStart(2, "0");

  return (
    <section
      id="principles"
      aria-labelledby="principles-title"
      className="bd-story"
      data-active-step="1"
    >
      <div className="bd-story__track">
        <div className="bd-story__pin">
          <div className="bd-story__body">
            <div className="bd-story__stage" aria-hidden="true" />
            <div className="bd-story__left">
              <h2
                id="principles-title"
                className="bd-story__label font-mono text-code text-content-tertiary"
              >
                {content.title}
              </h2>

              <div className="bd-story__big" aria-hidden="true">
                <span className="bd-story__num-window text-display-lg">
                  <span className="bd-story__nums">
                    {content.items.map((item, index) => (
                      <span key={item.title} className="bd-story__num">
                        {NUMBERS[index] ?? String(index + 1).padStart(2, "0")}
                      </span>
                    ))}
                  </span>
                </span>
                <span className="bd-story__total font-mono text-code text-content-tertiary">
                  / {total}
                </span>
              </div>

              <ol className="bd-story__steps">
                {content.items.map((item, index) => {
                  const slot = STEPS[index] ?? "source";
                  return (
                    <li key={item.title} className="bd-step" data-step={index + 1} data-tone={slot}>
                      <div className="bd-step__copy">
                        <div className="bd-step__index" aria-hidden="true">
                          <span className="bd-step__num text-display-lg">
                            {NUMBERS[index] ?? String(index + 1).padStart(2, "0")}
                          </span>
                          <span className="bd-step__total font-mono text-code text-content-tertiary">
                            / {total}
                          </span>
                        </div>
                        <h3 className="bd-step__title text-headline-xl text-content-primary">
                          {item.title}
                        </h3>
                        <p className="bd-step__text text-body-lg text-content-secondary">
                          {item.body}
                        </p>
                      </div>

                      <div
                        className="bd-step__visual"
                        aria-hidden="true"
                        data-asset-slot={slot}
                        data-step={index + 1}
                      >
                        <div className="bd-step__content">
                          <AssetPlaceholder slot={slot} />
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>

              <div className="bd-story__foot">
                <div className="bd-story__rail" aria-hidden="true">
                  {content.items.map((item) => (
                    <span key={item.title} className="bd-story__seg">
                      <span className="bd-story__segfill" />
                    </span>
                  ))}
                </div>
                <p className="bd-story__hint font-mono text-code text-content-tertiary">
                  {content.scrollHint}
                  <span aria-hidden="true" className="bd-story__arrow">
                    <svg viewBox="0 0 12 12" className="size-3" fill="none" focusable="false">
                      <path
                        d="M6 1.75v8.5M2.6 7.2 6 10.5l3.4-3.3"
                        stroke="currentColor"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <PrinciplesStoryProgress steps={content.items.length} />
    </section>
  );
}
