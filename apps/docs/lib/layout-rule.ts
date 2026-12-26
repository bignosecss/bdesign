import tokens from "@pterosaurscannotfly/bdesign/tokens.json";
import { getFoundations } from "./content/pages";
import { formatMessage, type Locale } from "./i18n";

const spacing = tokens.spacing as unknown as Record<string, string>;

/**
 * The DESIGN.md layout rule as one paragraph, localized and filled from the
 * generated spacing tokens so the docs copy cannot drift from tokens.json.
 */
export function getLayoutRule(locale: Locale): string {
  return formatMessage(getFoundations(locale).layoutRule, {
    pageGutter: spacing["page-gutter"] ?? "",
    pageBlock: spacing["page-block"] ?? "",
    contentMaxWidth: spacing["content-max-width"] ?? "",
    measureProse: spacing["measure-prose"] ?? "",
    measureProseCjk: spacing["measure-prose-cjk"] ?? "",
  });
}
