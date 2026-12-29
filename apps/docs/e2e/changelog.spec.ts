import { expect, test } from "@playwright/test";
import enChangelog from "../content/en/changelog.json" with { type: "json" };
import zhChangelog from "../content/zh-CN/changelog.json" with { type: "json" };
import { routeIn, routeLabel } from "./helpers";

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const changelogByLocale = {
  en: enChangelog,
  "zh-CN": zhChangelog,
} as const;

for (const locale of ["en", "zh-CN"] as const) {
  test(`${locale} changelog renders the revision ledger`, async ({ page }) => {
    const content = changelogByLocale[locale];
    const releases = content.releases;
    await page.goto(routeIn(locale, "/docs/resources/changelog"), { waitUntil: "networkidle" });

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: routeLabel(locale, "/docs/resources/changelog"),
      }),
    ).toBeVisible();

    const sections = page.locator("article section[id^='release-']");
    await expect(sections).toHaveCount(releases.length);
    expect(await sections.evaluateAll((items) => items.map((item) => item.id))).toEqual(
      releases.map((release) => `release-${release.version.replaceAll(".", "-")}`),
    );

    const first = releases[0]!;
    const firstSection = page.locator(`#release-${first.version.replaceAll(".", "-")}`);
    await expect(firstSection.getByRole("heading", { level: 2, name: first.title })).toBeVisible();
    await expect(firstSection.locator("time")).toHaveAttribute("datetime", first.date);
    await expect(firstSection).toContainText(content.labels.latest);
    await expect(firstSection).toContainText(content.labels.migration);
    await expect(
      firstSection.getByRole("heading", { level: 3, name: content.labels.upgrade }),
    ).toBeVisible();
    await expect(firstSection.locator("h3")).toHaveText([
      content.labels.upgrade,
      ...first.groups.map((group) => group.label),
    ]);
    await expect(firstSection).toContainText("DialogTrigger");
    await expect(firstSection).toContainText("useToast");

    const firstEntry = first.groups[0]!.items[0]!;
    const firstHref = "href" in firstEntry ? firstEntry.href : null;
    if (typeof firstHref !== "string") throw new Error("first changelog entry must have an href");
    await expect(firstSection.getByRole("link", { name: firstEntry.object })).toHaveAttribute(
      "href",
      routeIn(locale, firstHref),
    );
    const source = firstSection.getByRole("link", {
      name: new RegExp(
        `^${escapeRegex(first.source.label)}\\s*${escapeRegex(content.labels.newTabSuffix.trim())}$`,
      ),
    });
    await expect(source).toHaveAttribute("href", first.source.href);
    await expect(source).toHaveAttribute("target", "_blank");
    await expect(source).toHaveAttribute("rel", "noreferrer");

    const article = page.locator("article");
    await expect(article.locator("pre")).toHaveCount(0);
    await expect(article).not.toContainText("Minor Changes");
    await expect(article).not.toContainText("Patch Changes");
  });
}
