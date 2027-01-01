import { expect, test } from "@playwright/test";
import { registry } from "../lib/registry";
import { chatComponentSlug, fill, routeContent, routeIn, routesFor, uiFor } from "./helpers";
import {
  expectReaderSurfaces,
  readReaderSurfaces,
  readSurfacePalette,
  surfaceRolesOf,
  waitForScheme,
} from "./surfaces";

const en = uiFor("en");
const zh = uiFor("zh-CN");
const enRoutes = routesFor("en");
const zhRoutes = routesFor("zh-CN");

const TOAST_ROOT = 'div[role="dialog"][aria-labelledby].shadow-overlay';

const CONVERSATION_COMPONENTS = registry
  .filter((entry) => entry.category === "Conversation")
  .map((entry) => entry.name)
  .sort((a, b) => a.localeCompare(b, "en"));

test.describe("docs information architecture", () => {
  test("getting started shows consumer quick start, sidebar, breadcrumb, TOC and pager", async ({
    page,
  }) => {
    await page.goto("/docs/getting-started/", { waitUntil: "networkidle" });

    await expect(page.getByRole("banner")).toHaveAttribute("data-pagefind-ignore", "true");
    await expect(page.locator("main [data-pagefind-body]")).toHaveCount(1);
    await expect(page.getByRole("contentinfo")).toHaveAttribute("data-pagefind-ignore", "true");

    const breadcrumb = page.getByRole("navigation", { name: en.breadcrumbs.aria });
    await expect(breadcrumb.getByRole("link", { name: "Documentation" })).toHaveAttribute(
      "href",
      "/docs/",
    );
    await expect(breadcrumb.getByRole("link", { name: "Getting started" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    const sidebar = page.getByRole("navigation", { name: en.sidebar.navAria, exact: true });
    await expect(sidebar).toBeVisible();
    await expect(sidebar.getByRole("link", { name: "Getting started" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(await sidebar.locator("section > p").allInnerTexts()).toEqual(
      enRoutes.sidebar.map((entry) => entry.label),
    );
    await expect(sidebar.getByText("Patterns", { exact: true })).toHaveCount(0);
    await expect(sidebar.getByRole("link", { name: "Foundations", exact: true })).toHaveAttribute(
      "href",
      "/docs/foundations/",
    );
    await expect(sidebar.getByRole("link", { name: "Button", exact: true })).toHaveAttribute(
      "href",
      "/docs/components/button/",
    );
    const components = sidebar.getByRole("list", { name: "Components" });
    await expect(components.getByRole("link", { name: "Forms", exact: true })).toHaveAttribute(
      "href",
      "/docs/patterns/forms/",
    );
    await expect(components.getByRole("link", { name: "Feedback", exact: true })).toHaveAttribute(
      "href",
      "/docs/patterns/feedback/",
    );
    const aiElements = sidebar.getByRole("list", { name: "AI Elements" });
    await expect(aiElements.getByRole("link")).toHaveCount(34);
    expect(await aiElements.getByRole("link").allInnerTexts()).toEqual(CONVERSATION_COMPONENTS);
    for (const name of CONVERSATION_COMPONENTS) {
      const link = aiElements.getByRole("link", { name, exact: true });
      const href = `/docs/components/${chatComponentSlug(name)}/`;
      await expect(link).toHaveAttribute("href", href);
      expect(href).not.toContain("#");
      await expect(components.getByRole("link", { name, exact: true })).toHaveCount(0);
    }
    const aiPatterns = sidebar.getByRole("list", { name: "AI Patterns" });
    await expect(aiPatterns.getByRole("link")).toHaveCount(19);
    expect(await aiPatterns.getByRole("link").allInnerTexts()).toEqual([
      "Research and answer",
      "Permission before action",
      "Clarify before acting",
      "Long task with artifact",
      "Failure and retry",
      "Long conversation",
      "Basic answer",
      "Coding agent",
      "Composer",
      "Queue",
      "Subagent",
      "Context",
      "File changes",
      "Test results",
      "Suggestion",
      "Stack trace",
      "Checkpoint",
      "Task",
      "Permission mode",
    ]);
    for (const [label, href] of [
      ["Research and answer", "/docs/patterns/ai/research-answer/"],
      ["Permission before action", "/docs/patterns/ai/permission/"],
      ["Clarify before acting", "/docs/patterns/ai/clarify/"],
      ["Long task with artifact", "/docs/patterns/ai/long-task/"],
      ["Failure and retry", "/docs/patterns/ai/failure-retry/"],
      ["Long conversation", "/docs/patterns/ai/long-conversation/"],
      ["Basic answer", "/docs/patterns/ai/basic-answer/"],
      ["Coding agent", "/docs/patterns/ai/coding-agent/"],
      ["Composer", "/docs/patterns/ai/composer/"],
      ["Queue", "/docs/patterns/ai/queue/"],
      ["Subagent", "/docs/patterns/ai/subagent/"],
      ["Context", "/docs/patterns/ai/context/"],
      ["File changes", "/docs/patterns/ai/file-changes/"],
      ["Test results", "/docs/patterns/ai/test-results/"],
      ["Suggestion", "/docs/patterns/ai/suggestion/"],
      ["Stack trace", "/docs/patterns/ai/stack-trace/"],
      ["Checkpoint", "/docs/patterns/ai/checkpoint/"],
      ["Task", "/docs/patterns/ai/task/"],
      ["Permission mode", "/docs/patterns/ai/permission-mode/"],
    ] as const) {
      await expect(aiPatterns.getByRole("link", { name: label, exact: true })).toHaveAttribute(
        "href",
        href,
      );
    }

    const toc = page.getByRole("navigation", { name: en.toc.navAria });
    await expect(toc).toBeVisible();
    await expect(toc.getByRole("link", { name: "Before you start" })).toHaveAttribute(
      "href",
      "#before",
    );
    await expect(toc.getByRole("link", { name: "Install with the shadcn CLI" })).toHaveAttribute(
      "href",
      "#cli-install",
    );
    await expect(toc.getByRole("link", { name: "Install from npm" })).toHaveAttribute(
      "href",
      "#install",
    );
    await expect(toc.getByRole("link", { name: "Optional" })).toHaveAttribute("href", "#optional");
    await expect(toc.getByRole("link", { name: "Next steps" })).toHaveAttribute(
      "href",
      "#next-steps",
    );
    expect(await toc.getByRole("link").allTextContents()).toEqual([
      "Before you start",
      "Install with the shadcn CLI",
      "Install from npm",
      "Optional",
      "Next steps",
    ]);
    expect(
      await toc
        .getByRole("link")
        .evaluateAll((links) => links.map((link) => link.getAttribute("href"))),
    ).toEqual(["#before", "#cli-install", "#install", "#optional", "#next-steps"]);

    const resourcesList = sidebar.getByRole("list", { name: "Resources" });
    await expect(
      resourcesList.getByRole("link", { name: "CLI registry", exact: true }),
    ).toHaveAttribute("href", "/docs/resources/registry/");
    await expect(
      resourcesList.getByRole("link", { name: "DESIGN.md", exact: true }),
    ).toHaveAttribute("href", "/docs/resources/design-md/");

    const pager = page.getByRole("navigation", { name: en.pager.navAria });
    await expect(pager.getByRole("link", { name: /Previous/ })).toHaveAttribute("href", "/docs/");
    await expect(pager.getByRole("link", { name: /Next/ })).toHaveAttribute(
      "href",
      "/docs/foundations/",
    );

    await expect(page.getByRole("heading", { level: 1, name: "Getting started" })).toBeVisible();
    await expect(page.getByText(/v\d+\.\d+\.\d+/).first()).toBeVisible();

    const before = page.locator("section#before");
    await expect(before.getByRole("heading", { level: 2, name: "Before you start" })).toBeVisible();
    await expect(before).toContainText(
      "React and React DOM 19 or later are required on both paths.",
    );
    await expect(before).toContainText("Tailwind v4 and an initialized shadcn project");
    await expect(before).toContainText("No Tailwind. styles.css includes the tokens.");

    const main = page.locator("main");
    await expect(main).toContainText(
      "Source distribution is the primary channel. Use the npm package when the project does not use Tailwind or needs versioned compiled CSS.",
    );

    const tabs = page.getByRole("tablist", { name: "Installation paths" });
    await expect(tabs).toBeVisible();
    const cliTab = tabs.getByRole("tab", { name: "CLI source" });
    const npmTab = tabs.getByRole("tab", { name: "npm package" });
    await expect(cliTab).toHaveAttribute("aria-selected", "true");
    await expect(npmTab).toHaveAttribute("aria-selected", "false");

    const cliPanel = page.getByRole("tabpanel");
    await expect(cliPanel).toHaveCount(1);
    await expect(
      cliPanel.getByRole("heading", { level: 2, name: "Install with the shadcn CLI" }),
    ).toBeVisible();
    await expect(cliPanel).toContainText("Requires Tailwind v4 and an initialized shadcn project.");
    await expect(cliPanel).toContainText("@bdesign/<slug>");
    await expect(cliPanel).toContainText("The code is yours to edit");
    await expect(
      cliPanel.getByRole("heading", { level: 3, name: "Configure the @bdesign namespace" }),
    ).toBeVisible();
    await expect(
      cliPanel.getByRole("heading", { level: 3, name: "Add a component" }),
    ).toBeVisible();
    await expect(
      cliPanel.getByRole("heading", { level: 3, name: "Import and render" }),
    ).toBeVisible();
    await expect(cliPanel.getByRole("heading", { level: 3, name: "Verify" })).toBeVisible();
    await expect(cliPanel).toContainText('"@bdesign": "https://bdesign.bignose.xyz/r/{name}.json"');
    await expect(cliPanel).toContainText(
      "pnpm dlx shadcn@latest registry add @bdesign=https://bdesign.bignose.xyz/r/{name}.json",
    );
    await expect(cliPanel).toContainText("pnpm dlx shadcn@latest add @bdesign/button");
    await expect(cliPanel).toContainText("https://bdesign.bignose.xyz/r/registry.json");
    await expect(cliPanel).toContainText("Tokens themselves are never copied.");
    await expect(cliPanel).toContainText("Import the component from the copied file.");
    await expect(cliPanel.getByRole("link", { name: "CLI registry" })).toHaveAttribute(
      "href",
      "/docs/resources/registry/",
    );
    await expect(cliPanel).toContainText(
      "It appears as a filled Button in brand pink. Plain unstyled markup means the token CSS was not imported.",
    );
    await expect(cliPanel).not.toContainText("@/lib/*");
    await expect(cliPanel).not.toContainText("md-state");
    await expect(cliPanel).not.toContainText("Chat shared styles");
    await expect(cliPanel).not.toContainText("Tokens always come from the npm package");
    await expect(cliPanel).not.toContainText("each component page");
    await expect(cliPanel).not.toContainText("two channels can be mixed");
    await expect(cliPanel).not.toContainText("token CSS snapshot");
    await expect(cliPanel).not.toContainText("authoritative configuration");
    await expect(cliPanel).not.toContainText("Node.js ≥ 22");
    await expect(cliPanel).not.toContainText("pnpm 12");

    await npmTab.click();
    await expect(npmTab).toHaveAttribute("aria-selected", "true");
    await expect(cliTab).toHaveAttribute("aria-selected", "false");
    const npmPanel = page.getByRole("tabpanel");
    await expect(npmPanel).toHaveCount(1);
    await expect(
      npmPanel.getByRole("heading", { level: 2, name: "Install from npm" }),
    ).toBeVisible();
    await expect(npmPanel).toContainText("Requires React 19 or later.");
    await expect(npmPanel).toContainText("For apps without Tailwind");
    await expect(npmPanel).toContainText("React and React DOM 19 or later are peer dependencies.");
    await expect(
      npmPanel.getByRole("heading", { level: 3, name: "Install the package" }),
    ).toBeVisible();
    await expect(
      npmPanel.getByRole("heading", { level: 3, name: "Import styles and render" }),
    ).toBeVisible();
    await expect(npmPanel.getByRole("heading", { level: 3, name: "Verify" })).toBeVisible();
    await expect(npmPanel).toContainText("pnpm add @pterosaurscannotfly/bdesign-react");
    await expect(npmPanel).toContainText("@pterosaurscannotfly/bdesign");
    await expect(npmPanel).toContainText("It includes the tokens; Tailwind is not required.");
    await expect(npmPanel).toContainText("@pterosaurscannotfly/bdesign-react/styles.css");
    await expect(npmPanel).toContainText("SaveForm.tsx");
    await expect(npmPanel).toContainText("The Save Button appears in brand pink");
    await expect(npmPanel).toContainText("with the Input styled by the same tokens");

    const optional = page.locator("section#optional");
    await expect(optional.getByRole("heading", { level: 2, name: "Optional" })).toBeVisible();
    await expect(
      optional.getByRole("heading", { level: 3, name: "Tailwind bridge" }),
    ).toBeVisible();
    await expect(optional).toContainText("@pterosaurscannotfly/bdesign/tailwind.css");
    await expect(optional).toContainText("DESIGN.md");
    await expect(optional).toContainText("The shadcn CLI injects it automatically");
    await expect(optional.getByRole("heading", { level: 3, name: "Dark mode" })).toBeVisible();
    await expect(optional).toContainText('class="dark"');
    await expect(optional).toContainText("switch the token roles to their dark values");

    const nextSteps = page.locator("section#next-steps");
    await expect(nextSteps.getByRole("heading", { level: 2, name: "Next steps" })).toBeVisible();
    const nextLinks = nextSteps.getByRole("link");
    await expect(nextLinks).toHaveCount(4);
    expect(
      await nextLinks.evaluateAll((links) => links.map((link) => link.getAttribute("href"))),
    ).toEqual([
      "/docs/components/",
      "/docs/foundations/",
      "/docs/resources/design-md/",
      "/docs/resources/registry/",
    ]);
    await expect(nextLinks.nth(0)).toContainText("Components");
    await expect(nextLinks.nth(1)).toContainText("Foundations");
    await expect(nextLinks.nth(2)).toContainText("DESIGN.md spec");
    await expect(nextLinks.nth(3)).toContainText("CLI registry");
    await expect(nextSteps.getByRole("link", { name: "README" })).toHaveCount(0);
    await expect(nextSteps.getByRole("link", { name: "AGENTS.md command table" })).toHaveCount(0);

    await expect(main).not.toContainText("Node.js ≥ 22");
    await expect(main).not.toContainText("Node >= 22");
    await expect(main).not.toContainText("pnpm 12");
    await expect(main).not.toContainText("Chrome");
    await expect(main).not.toContainText("ffmpeg");
    await expect(main).not.toContainText("Requirements");
    await expect(main).not.toContainText("Local development");
    await expect(main).not.toContainText("Verification commands");
    await expect(main).not.toContainText("not yet published");
    await expect(main).not.toContainText("tarball");

    const copyLabels = await page
      .locator("main button[aria-label^='Copy code: ']")
      .evaluateAll((buttons) => buttons.map((button) => button.getAttribute("aria-label")));
    expect(copyLabels).toEqual([
      "Copy code: components.json · Configure the @bdesign namespace",
      "Copy code: Terminal · Configure the @bdesign namespace",
      "Copy code: Terminal · Add a component",
      "Copy code: SaveButton.tsx · Import and render",
      "Copy code: Terminal · Install the package",
      "Copy code: SaveForm.tsx · Import styles and render",
      "Copy code: app.css · Tailwind bridge",
    ]);
    expect(new Set(copyLabels).size).toBe(copyLabels.length);

    await page.goto("/docs/getting-started/#install", { waitUntil: "networkidle" });
    await expect(page.getByRole("tab", { name: "npm package" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(page.locator("#install")).toBeInViewport();

    await page.goto("/docs/getting-started/", { waitUntil: "networkidle" });
    const pageToc = page.getByRole("navigation", { name: en.toc.navAria });
    await pageToc.getByRole("link", { name: "Install from npm" }).click();
    await expect(page).toHaveURL(/#install$/);
    await expect(page.getByRole("tab", { name: "npm package" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(page.locator("#install")).toBeInViewport();

    await pageToc.getByRole("link", { name: "Install with the shadcn CLI" }).click();
    await expect(page).toHaveURL(/#cli-install$/);
    await expect(page.getByRole("tab", { name: "CLI source" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(page.locator("#cli-install")).toBeInViewport();

    await pageToc.getByRole("link", { name: "Optional" }).click();
    await expect(page).toHaveURL(/#optional$/);
    await expect(page.locator("#optional")).toBeInViewport();

    await pageToc.getByRole("link", { name: "Next steps" }).click();
    await expect(page).toHaveURL(/#next-steps$/);
    await expect(page.locator("#next-steps")).toBeInViewport();
  });

  test(
    "component page shows breadcrumb, TOC anchors and previous/next pager",
    { tag: "@smoke" },
    async ({ page }) => {
      await page.goto("/docs/components/button/", { waitUntil: "networkidle" });

      const headerNav = page
        .getByRole("banner")
        .getByRole("navigation", { name: en.header.navAria });
      await expect(headerNav.getByRole("link", { name: "Components" })).toHaveAttribute(
        "aria-current",
        "true",
      );
      await expect(headerNav.getByRole("link", { name: "Documentation" })).not.toHaveAttribute(
        "aria-current",
        /.+/,
      );

      const breadcrumb = page.getByRole("navigation", { name: en.breadcrumbs.aria });
      await expect(breadcrumb.getByRole("link", { name: "Documentation" })).toHaveAttribute(
        "href",
        "/docs/",
      );
      await expect(breadcrumb.getByRole("link", { name: "Components" })).toHaveAttribute(
        "href",
        "/docs/components/",
      );
      await expect(breadcrumb.getByRole("link", { name: "Button" })).toHaveAttribute(
        "aria-current",
        "page",
      );

      await expect(page.getByRole("complementary", { name: en.sidebar.asideAria })).toBeVisible();
      await expect(page.getByRole("complementary", { name: en.toc.title })).toBeVisible();

      const landmarkNames = await page.evaluate(() =>
        [...document.querySelectorAll("aside[aria-label], nav[aria-label]")]
          .filter((element) => element.getClientRects().length > 0)
          .map((element) => element.getAttribute("aria-label")),
      );
      expect(new Set(landmarkNames).size).toBe(landmarkNames.length);

      const toc = page.getByRole("navigation", { name: en.toc.navAria });
      const buttonTocLabels = [
        "Installation",
        "Usage",
        "Examples",
        "When to use",
        "When not to use",
        "Variants",
        "Sizes",
        "Props",
        "Tokens used",
        "Accessibility",
        "Do / Don't",
      ];
      for (const label of buttonTocLabels) {
        await expect(toc.getByRole("link", { name: label, exact: true })).toBeVisible();
      }
      expect(await toc.getByRole("link").allTextContents()).toEqual(buttonTocLabels);
      await expect(toc.getByRole("link", { name: "Installation", exact: true })).toHaveAttribute(
        "href",
        "#installation",
      );
      await expect(toc.getByRole("link", { name: "Usage", exact: true })).toHaveAttribute(
        "href",
        "#usage",
      );
      await expect(toc.getByRole("link", { name: "Tones", exact: true })).toHaveCount(0);
      await expect(toc.getByRole("link", { name: "Props" })).toHaveAttribute("href", "#props");
      await expect(page.locator("#props")).toBeVisible();
      await expect(page.locator("#installation")).toBeVisible();
      await expect(page.locator("#install")).toHaveCount(0);

      const pager = page.getByRole("navigation", { name: en.pager.navAria });
      await expect(pager.getByRole("link", { name: /Previous/ })).toHaveAttribute(
        "href",
        "/docs/components/text/",
      );
      await expect(pager.getByRole("link", { name: /Next/ })).toHaveAttribute(
        "href",
        "/docs/components/icon-button/",
      );

      await toc.getByRole("link", { name: "Tokens used" }).click();
      await expect(page).toHaveURL(/#tokens$/);
      await expect(page.locator("#tokens")).toBeInViewport();
    },
  );

  test("component page Installation switches CLI/Manual, package managers, files and styles", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/docs/components/button/", { waitUntil: "networkidle" });

    const installation = page.locator("[data-installation]");
    await expect(
      installation.getByRole("heading", { level: 2, name: "Installation" }),
    ).toBeVisible();
    const cliTab = installation.getByRole("tab", { name: "CLI", exact: true });
    const manualTab = installation.getByRole("tab", { name: "Manual", exact: true });
    await expect(cliTab).toHaveAttribute("aria-selected", "true");
    await expect(manualTab).toHaveAttribute("aria-selected", "false");

    const cliPanel = installation.locator('[data-install-panel="cli"]');
    const manualPanel = installation.locator('[data-install-panel="manual"]');
    await expect(cliPanel).toBeVisible();
    await expect(manualPanel).toBeHidden();
    await expect(cliPanel.locator('[data-install-command="cli"]')).toHaveText(
      "pnpm dlx shadcn@latest add @bdesign/button",
    );

    const managers = installation.getByRole("group", { name: "Package manager" });
    await expect(managers.getByRole("button", { name: "pnpm", exact: true })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    for (const [manager, command] of [
      ["npm", "npx shadcn@latest add @bdesign/button"],
      ["yarn", "yarn dlx shadcn@latest add @bdesign/button"],
      ["bun", "bunx --bun shadcn@latest add @bdesign/button"],
      ["pnpm", "pnpm dlx shadcn@latest add @bdesign/button"],
    ] as const) {
      await managers.getByRole("button", { name: manager, exact: true }).click();
      await expect(managers.getByRole("button", { name: manager, exact: true })).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      await expect(cliPanel.locator('[data-install-command="cli"]')).toHaveText(command);
    }

    const cliRow = installation.locator('[data-command-row="cli"]');
    await cliRow.getByRole("button", { name: "Copy CLI install command: Button" }).click();
    await expect(cliRow.getByRole("status")).toHaveText("Copied");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      "pnpm dlx shadcn@latest add @bdesign/button",
    );

    await manualTab.click();
    await expect(manualTab).toHaveAttribute("aria-selected", "true");
    await expect(cliTab).toHaveAttribute("aria-selected", "false");
    await expect(manualPanel).toBeVisible();
    await expect(cliPanel).toBeHidden();

    const depsRow = installation.locator('[data-command-row="deps"]');
    const depsCommand = await depsRow.locator('[data-install-command="deps"]').textContent();
    expect(depsCommand).toBe(
      "pnpm add @base-ui/react @pterosaurscannotfly/bdesign class-variance-authority clsx tailwind-merge",
    );
    await depsRow.getByRole("button", { name: "Copy dependency install command: Button" }).click();
    await expect(depsRow.getByRole("status")).toHaveText("Copied");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(depsCommand);

    const dependencyList =
      "@base-ui/react @pterosaurscannotfly/bdesign class-variance-authority clsx tailwind-merge";
    await managers.getByRole("button", { name: "npm", exact: true }).click();
    await expect(depsRow.locator('[data-install-command="deps"]')).toHaveText(
      `npm install ${dependencyList}`,
    );
    await managers.getByRole("button", { name: "yarn", exact: true }).click();
    await expect(depsRow.locator('[data-install-command="deps"]')).toHaveText(
      `yarn add ${dependencyList}`,
    );
    await managers.getByRole("button", { name: "bun", exact: true }).click();
    await expect(depsRow.locator('[data-install-command="deps"]')).toHaveText(
      `bun add ${dependencyList}`,
    );
    await managers.getByRole("button", { name: "pnpm", exact: true }).click();

    const fileCards = manualPanel.locator("[data-install-file]");
    await expect(fileCards).toHaveCount(2);
    expect(
      await fileCards.evaluateAll((cards) =>
        cards.map((card) => card.getAttribute("data-install-file")),
      ),
    ).toEqual(["lib/cn.ts", "components/ui/button.tsx"]);

    const rootCard = manualPanel.locator('[data-install-file="components/ui/button.tsx"]');
    const toggle = rootCard.getByRole("button", {
      name: "Expand: components/ui/button.tsx",
    });
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    const code = rootCard.locator("[data-install-code]");
    const collapsedHeight = (await code.boundingBox())?.height ?? 0;
    expect(collapsedHeight).toBeGreaterThan(0);
    expect(collapsedHeight).toBeLessThanOrEqual(160);
    await toggle.click();
    const collapseToggle = rootCard.getByRole("button", {
      name: "Collapse: components/ui/button.tsx",
    });
    await expect(collapseToggle).toHaveAttribute("aria-expanded", "true");
    const expandedHeight = (await code.boundingBox())?.height ?? 0;
    expect(expandedHeight).toBeGreaterThan(collapsedHeight);
    await expect(code).toContainText("export function Button");
    await rootCard
      .getByRole("button", { name: "Copy source code: components/ui/button.tsx" })
      .click();
    await expect(rootCard.getByRole("status")).toHaveText("Copied");
    const copiedSource = await page.evaluate(() => navigator.clipboard.readText());
    expect(copiedSource).toContain('"use client";');
    expect(copiedSource).toContain('from "@/lib/cn"');

    const styleCards = manualPanel.locator("[data-install-style]");
    await expect(styleCards).toHaveCount(1);
    const appCss = manualPanel.locator('[data-install-style="app.css"]');
    await expect(appCss).toContainText('@import "@pterosaurscannotfly/bdesign/tailwind.css";');
    await expect(appCss).toContainText('@import "@pterosaurscannotfly/bdesign/styles.css";');
    await expect(appCss).toContainText(".md-state");
    await expect(manualPanel.locator('[data-install-style="chat.css"]')).toHaveCount(0);
    await appCss.getByRole("button", { name: "Copy styles: app.css" }).click();
    await expect(appCss.getByRole("status")).toHaveText("Copied");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(".md-state");

    // The approved redesign removed the component-page npm alternative; the
    // npm path lives on Getting Started and the CLI registry page.
    await expect(installation.locator("[data-npm-alternative]")).toHaveCount(0);

    const usageSection = page.locator("section").filter({ has: page.locator("#usage") });
    await expect(usageSection.getByRole("heading", { level: 2, name: "Usage" })).toBeVisible();
    const usageSnippet = usageSection.locator("[data-usage-snippet]");
    await expect(usageSnippet).toContainText('import { Button } from "@/components/ui/button";');
    await usageSnippet.getByRole("button", { name: "Copy usage import statement" }).click();
    await expect(usageSnippet.getByRole("status")).toHaveText("Copied");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      'import { Button } from "@/components/ui/button";',
    );
  });

  test("chat component Manual installation includes transitive files and chat styles", async ({
    page,
  }) => {
    await page.goto("/docs/components/message/", { waitUntil: "networkidle" });
    const installation = page.locator("[data-installation]");
    await installation.getByRole("tab", { name: "Manual", exact: true }).click();
    const manualPanel = installation.locator('[data-install-panel="manual"]');
    await expect(manualPanel).toBeVisible();

    expect(
      await manualPanel
        .locator("[data-install-file]")
        .evaluateAll((cards) => cards.map((card) => card.getAttribute("data-install-file"))),
    ).toEqual([
      "lib/cn.ts",
      "components/ui/button.tsx",
      "lib/chat-shared.tsx",
      "components/ui/text.tsx",
      "components/ui/message.tsx",
    ]);
    expect(
      await manualPanel
        .locator("[data-install-style]")
        .evaluateAll((cards) => cards.map((card) => card.getAttribute("data-install-style"))),
    ).toEqual(["app.css", "chat.css"]);
    const appCss = manualPanel.locator('[data-install-style="app.css"]');
    await expect(appCss).toContainText(".md-state");
    await expect(appCss).toContainText('@import "./chat.css";');
    const chatCss = manualPanel.locator('[data-install-style="chat.css"]');
    await expect(chatCss).toContainText("chat-shimmer");
    await expect(chatCss).toContainText(".bds-chat-shimmer-text");
    await expect(chatCss).toContainText("prefers-reduced-motion");
    await expect(chatCss).toContainText("forced-colors");
    // Manual is commands and files only; the import link is visible in app.css.
    await expect(manualPanel.locator("p")).toHaveCount(0);
  });

  test("CLI registry page installs entries through the workbench", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/docs/resources/registry/", { waitUntil: "networkidle" });

    await expect(page.getByRole("heading", { level: 1, name: "CLI registry" })).toBeVisible();
    const main = page.getByRole("main");
    await expect(main).toContainText('"@bdesign": "https://bdesign.bignose.xyz/r/{name}.json"');
    await expect(main).toContainText("pnpm dlx shadcn@latest add @bdesign/button");
    await expect(main).toContainText(
      "Source is written to your aliases and is yours to edit. Tokens stay a dependency of @pterosaurscannotfly/bdesign.",
    );

    const gettingStarted = main.getByRole("link", {
      name: "Getting started · CLI install",
    });
    await expect(gettingStarted).toHaveAttribute("href", "/docs/getting-started/#cli-install");
    const npmInstall = main.getByRole("link", { name: "install from npm" });
    await expect(npmInstall).toHaveAttribute("href", "/docs/getting-started/#install");
    const catalog = main.getByRole("link", { name: "registry.json" });
    await expect(catalog).toHaveAttribute("href", "https://bdesign.bignose.xyz/r/registry.json");

    const sidebar = page.getByRole("navigation", { name: en.sidebar.navAria, exact: true });
    await expect(sidebar.getByRole("link", { name: "CLI registry", exact: true })).toHaveAttribute(
      "aria-current",
      "page",
    );

    const breadcrumb = page.getByRole("navigation", { name: en.breadcrumbs.aria });
    await expect(breadcrumb.getByRole("link", { name: "CLI registry" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    const toc = page.getByRole("navigation", { name: en.toc.navAria });
    await expect(toc.getByRole("link", { name: "Installation" })).toHaveAttribute("href", "#cli");
    await expect(toc.getByRole("link", { name: "Component commands" })).toHaveAttribute(
      "href",
      "#components",
    );
    await expect(page.locator("#cli")).toBeVisible();
    await expect(page.locator("#components")).toBeVisible();

    const entries = main.locator("[data-registry-entry]");
    await expect(entries).toHaveCount(58);
    const detail = main.locator("[data-registry-detail]");
    await expect(detail).toHaveAttribute("data-registry-detail", "button");
    await expect(detail.getByRole("heading", { level: 3, name: "Button" })).toBeVisible();
    await expect(detail).toContainText("Triggers an action; use a link for navigation.");
    await expect(detail).toContainText("filled (default)");
    await expect(detail.locator("[data-registry-command]")).toHaveText(
      "pnpm dlx shadcn@latest add @bdesign/button",
    );

    const copyButton = detail.getByRole("button", { name: "Copy install command: Button" });
    await copyButton.click();
    await expect(detail.getByRole("status").filter({ hasText: "Copied" })).toHaveText("Copied");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      "pnpm dlx shadcn@latest add @bdesign/button",
    );

    const managerSwitch = detail.getByRole("group", { name: "Package manager" });
    await managerSwitch.getByRole("button", { name: "npm", exact: true }).click();
    await expect(detail.locator("[data-registry-command]")).toHaveText(
      "npx shadcn@latest add @bdesign/button",
    );

    const kebab = main.locator('[data-registry-entry="questionnaire"]');
    await expect(kebab).toContainText("Questionnaire");
    await kebab.click();
    await expect(detail).toHaveAttribute("data-registry-detail", "questionnaire");
    await expect(detail.getByRole("heading", { level: 3, name: "Questionnaire" })).toBeVisible();
    await expect(detail).toContainText("questionnaire");
    await expect(detail.locator("[data-registry-command]")).toHaveText(
      "npx shadcn@latest add @bdesign/questionnaire",
    );
    await expect(detail.getByRole("link", { name: "Open Questionnaire docs" })).toHaveAttribute(
      "href",
      "/docs/components/questionnaire/",
    );

    const filter = main.getByLabel("Filter");
    await filter.fill("chat");
    await expect(main.locator("[data-registry-entry]")).toHaveCount(1);
    await expect(main.locator('[data-registry-entry="chat"]')).toBeVisible();
    await expect(detail).toHaveAttribute("data-registry-detail", "chat");
    await filter.fill("zzz");
    await expect(main.locator("[data-registry-entry]")).toHaveCount(0);
    await expect(main).toContainText("No component matches “zzz”.");
    await filter.fill("");

    await page.setViewportSize({ width: 390, height: 844 });
    const mobileSelect = main.getByLabel("Component", { exact: true });
    await expect(mobileSelect).toBeVisible();
    await expect(main.locator("[data-registry-entry]").first()).toBeHidden();
    await mobileSelect.selectOption("message-scroller");
    await expect(detail).toHaveAttribute("data-registry-detail", "message-scroller");
    await expect(detail.getByRole("heading", { level: 3, name: "MessageScroller" })).toBeVisible();
    await expect(detail.getByRole("link", { name: "Open MessageScroller docs" })).toHaveAttribute(
      "href",
      "/docs/components/message-scroller/",
    );

    await page.setViewportSize({ width: 1280, height: 900 });
    await gettingStarted.click();
    await expect(page).toHaveURL(/\/docs\/getting-started\/#cli-install$/);
    await expect(page.locator("#cli-install")).toBeInViewport();
  });

  test("TOC anchors push history entries so Back returns through anchors", async ({ page }) => {
    await page.goto("/docs/components/button/", { waitUntil: "networkidle" });
    const toc = page.getByRole("navigation", { name: en.toc.navAria });
    await toc.getByRole("link", { name: "Tokens used" }).click();
    await expect(page).toHaveURL(/#tokens$/);
    await toc.getByRole("link", { name: "Props" }).click();
    await expect(page).toHaveURL(/#props$/);
    await page.goBack();
    await expect(page).toHaveURL(/#tokens$/);
    await page.goBack();
    await expect(page).not.toHaveURL(/#/);
  });

  test("docs introduction draws the pipeline and keeps live components and start links", async ({
    page,
  }) => {
    await page.goto("/docs/", { waitUntil: "networkidle" });

    await expect(page.getByRole("heading", { level: 1, name: "Introduction" })).toBeVisible();
    const toc = page.getByRole("navigation", { name: en.toc.navAria });
    await expect(toc.getByRole("link")).toHaveCount(3);
    for (const [label, href] of [
      ["How it works", "#how-it-works"],
      ["Live components", "#live-components"],
      ["Where to start", "#where-to-start"],
    ] as const) {
      await expect(toc.getByRole("link", { name: label })).toHaveAttribute("href", href);
    }

    const main = page.getByRole("main");
    await expect(main).toContainText(
      "bdesign is a small design system for product interfaces. Every value and rule lives in one DESIGN.md; components expose roles instead of styles; one command verifies that nothing has drifted.",
    );
    for (const expected of [
      "One file holds the values and rules. Everything else is generated from it and checked.",
      "Verifies structure, contrast, light/dark parity, and freshness. Any mismatch fails the build.",
      "This page is built with bdesign: Field, Toast, and Tabs below are the shipped components, rendered with the tokens on this page. Nothing here is a screenshot.",
    ]) {
      await expect(main).toContainText(expected);
    }
    const plate = main.locator("figure");
    for (const label of ["DESIGN.md", "tokens.d.ts", "bdesign-react", "pnpm check"]) {
      await expect(plate).toContainText(label);
    }
    for (const removed of [
      "Four principles",
      "Where quality comes from",
      "full-bleed shell",
      "breakout",
      "Explore the bdesign design system",
    ]) {
      await expect(main).not.toContainText(removed);
    }
    await expect(main.locator("[data-arch-media]")).toHaveCount(0);
    for (const href of [
      "/docs/getting-started/",
      "/docs/foundations/",
      "/docs/components/",
      "/docs/components/chat/",
      "/docs/resources/design-md/",
      "/docs/resources/registry/",
    ]) {
      await expect(main.locator(`a[href="${href}"]`).first()).toBeVisible();
    }
    await expect(main).toContainText("/docs/resources/registry");

    await page.getByLabel("Project name").fill("Mobile redesign");
    await expect(page.getByLabel("Project name")).toHaveValue("Mobile redesign");
    await page.getByRole("button", { name: "Show notification" }).click();
    await expect(page.getByText("Saved", { exact: true })).toBeVisible();
    await page.locator(TOAST_ROOT).filter({ hasText: "Saved" }).locator("button").first().click();
    await page.getByRole("tab", { name: "Weekly reports" }).click();
    await expect(
      page.getByText("12 items completed this week, 3 more than last week."),
    ).toBeVisible();
  });

  test("spacing foundation documents layout tokens and the single reading column", async ({
    page,
  }) => {
    await page.goto("/docs/foundations/spacing/", { waitUntil: "networkidle" });

    await expect(page.getByRole("heading", { level: 2, name: "Page layout" })).toBeVisible();
    const toc = page.getByRole("navigation", { name: en.toc.navAria });
    await expect(toc.getByRole("link", { name: "Page layout" })).toHaveAttribute("href", "#layout");

    const section = page.locator("section").filter({ has: page.locator("#layout") });
    await expect(section).toHaveCount(1);
    const scale = page.locator("section").filter({ has: page.locator("#scale") });
    await expect(scale).not.toContainText("measure-prose");
    for (const text of [
      "no maximum width",
      "spacing.page-gutter",
      "20px",
      "spacing.page-block",
      "24px",
      "spacing.content-max-width",
      "48rem",
      "spacing.measure-prose",
      "65ch",
      "spacing.measure-prose-cjk",
      "40ic",
      "reading column",
      "scroll horizontally",
      "aligns to this column",
    ]) {
      await expect(section, text).toContainText(text);
    }
    await expect(section).not.toContainText("breakout");
  });

  test("elevation foundation stages each shadow so it stays legible in dark mode", async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/docs/foundations/elevation/", { waitUntil: "networkidle" });
    await page.waitForFunction(() => document.documentElement.classList.contains("dark"));

    const styles = await page.evaluate(() => {
      const read = (token: string) => {
        const item = [...document.querySelectorAll("main li")].find((li) =>
          li.textContent?.includes(token),
        );
        const frame = item?.querySelector<HTMLElement>('[aria-hidden="true"]');
        const surface = frame?.querySelector<HTMLElement>("span");
        if (!frame || !surface) return null;
        const frameStyle = getComputedStyle(frame);
        const surfaceStyle = getComputedStyle(surface);
        return {
          frame: frameStyle.backgroundColor,
          surface: surfaceStyle.backgroundColor,
          border: surfaceStyle.borderTopColor,
          borderWidth: surfaceStyle.borderTopWidth,
          shadow: surfaceStyle.boxShadow,
        };
      };
      return {
        page: getComputedStyle(document.body).backgroundColor,
        sm: read("--elevation-sm-shadow"),
        overlay: read("--elevation-overlay-shadow"),
      };
    });

    // surface.default matches surface.page in dark mode, so a bare swatch has no visible edge.
    expect(styles.sm?.surface).toBe(styles.page);
    expect(styles.overlay?.surface).toBe(styles.page);

    // elevation-sm reads through the muted surface step, like a selected tab.
    expect(styles.sm?.frame).not.toBe(styles.page);
    expect(styles.sm?.frame).not.toBe(styles.sm?.surface);
    expect(styles.sm?.shadow).not.toBe("none");

    // elevation-overlay pairs its shadow with border.default.
    expect(styles.overlay?.borderWidth).toBe("1px");
    expect(styles.overlay?.border).not.toBe(styles.page);
    expect(styles.overlay?.shadow).not.toBe("none");
  });

  test("DESIGN.md resource reads the source, compiled facts and checks", async ({
    page,
    context,
    request,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/docs/resources/design-md/", { waitUntil: "networkidle" });

    await expect(page.getByRole("heading", { level: 1, name: "DESIGN.md" })).toBeVisible();
    const main = page.getByRole("main");
    await expect(main).toContainText(
      "It reads like a proof sheet bound into a technical manual: numbered stages, hairline rules, mono captions, and one pink mark where the action is.",
    );

    const toc = page.getByRole("navigation", { name: en.toc.navAria });
    expect(await toc.getByRole("link").allTextContents()).toEqual([
      "The ten sections",
      "What it compiles to",
      "How it is checked",
      "Use it with agents",
    ]);
    await expect(toc.getByRole("link", { name: "How it is checked" })).toHaveAttribute(
      "href",
      "#checked",
    );

    const sections = page.locator("section").filter({ has: page.locator("#sections") });
    await expect(sections).toHaveCount(1);
    const reader = sections.getByRole("navigation", { name: "Sections of DESIGN.md" });
    for (const label of [
      "Overview",
      "Colors",
      "Typography",
      "Layout",
      "Elevation",
      "Shapes",
      "Motion",
      "Voice",
      "Components",
      "Do's and Don'ts",
      "Appendix",
    ]) {
      const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      await expect(reader.getByRole("button", { name: new RegExp(`^${escaped}`) })).toBeVisible();
    }
    const overview = reader.getByRole("button", { name: /^Overview$/ });
    const colors = reader.getByRole("button", { name: /^Colors/ });
    await expect(overview).toHaveAttribute("aria-pressed", "true");
    const source = page.locator("#design-md-section-source");
    await expect(source).toContainText(
      "bdesign is a small, opinionated design system for product interfaces.",
    );
    await colors.click();
    await expect(colors).toHaveAttribute("aria-pressed", "true");
    await expect(overview).toHaveAttribute("aria-pressed", "false");
    await expect(source).toContainText("The palette is built from one saturated brand pink");
    // The selected reader section steps down from the raised frame instead of matching it.
    const mdReader = page.locator("[data-md-reader]");
    await expect(mdReader).toHaveCount(1);
    const palette = await readSurfacePalette(page);
    await expect
      .poll(
        async () => {
          const report = await readReaderSurfaces(mdReader);
          const selectedRoles = surfaceRolesOf(report.selected ?? "", palette);
          return (
            report.selected !== null &&
            report.selected !== report.frame &&
            selectedRoles.some((role) => role === "default" || role === "page")
          );
        },
        { message: "light: selected reader section settles on a lower surface" },
      )
      .toBe(true);
    expectReaderSurfaces(await readReaderSurfaces(mdReader), palette, "light reader");

    // Dark mode: the frame stays surface.raised and the selection stays surface.default/page.
    await page.emulateMedia({ colorScheme: "dark" });
    await waitForScheme(page, "dark");
    const darkPalette = await readSurfacePalette(page);
    expectReaderSurfaces(await readReaderSurfaces(mdReader), darkPalette, "dark reader");
    await page.emulateMedia({ colorScheme: "light" });
    await waitForScheme(page, "light");

    await expect(sections).toContainText("YAML tokens");
    await expect(sections).toContainText("Appendix — Token naming sits outside the ten");

    const compiles = page.locator("section").filter({ has: page.locator("#compiles") });
    await expect(compiles).toContainText("Palette colors");
    await expect(compiles).toContainText("Motion tokens");

    const checked = page.locator("section").filter({ has: page.locator("#checked") });
    for (const text of [
      "no maximum width",
      "spacing.page-gutter",
      "20px",
      "spacing.page-block",
      "24px",
      "spacing.content-max-width",
      "48rem",
      "reading column",
      "scroll horizontally",
    ]) {
      await expect(checked, text).toContainText(text);
    }
    await expect(checked).not.toContainText("breakout");
    await expect(checked.getByRole("link", { name: "Spacing tokens and values" })).toHaveAttribute(
      "href",
      "/docs/foundations/spacing/",
    );

    const raw = await request.get("/design.md");
    expect(raw.status()).toBe(200);
    const rawText = await raw.text();
    await expect(main.getByRole("link", { name: /Read raw DESIGN\.md/ })).toHaveAttribute(
      "href",
      "/design.md",
    );
    await main.getByRole("button", { name: "Copy DESIGN.md", exact: true }).click();
    await expect(main.getByRole("button", { name: "Copied", exact: true })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(rawText);

    const markdown = await request.get("/docs/resources/design-md.md");
    expect(markdown.status()).toBe(200);
    expect(await markdown.text()).toContain("a proof sheet bound into a technical manual");

    const agents = page.locator("section").filter({ has: page.locator("#agents") });
    await expect(agents).toContainText("/docs/resources/design-md.md");
  });

  test("English search indexes docs content only and result links resolve", async ({ page }) => {
    await page.goto("/docs/", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: en.search.triggerLabel }).click();
    const dialog = page.getByRole("dialog", { name: en.search.title });
    const input = dialog.getByRole("combobox", { name: en.search.title });
    await expect(input).toBeVisible();
    await expect(input).toBeFocused();
    await expect(input).toHaveAttribute("placeholder", en.search.placeholder);
    const pages = dialog.locator('[role="option"][data-search-option="page"]');

    // The landing page has no indexed body. The query matches the docs
    // introduction, but the landing URL and the Chinese index must never appear.
    await input.fill("How it works");
    await expect.poll(async () => pages.count(), { timeout: 10_000 }).toBeGreaterThan(0);
    await expect(dialog.getByRole("status")).toHaveText(/\d+ results?/);
    const hrefs = await pages.evaluateAll((items) =>
      items.map((item) => item.getAttribute("data-url") ?? ""),
    );
    expect(hrefs).toContain("/docs/");
    for (const href of hrefs) {
      expect(href === "/" || href.startsWith("/?") || href.startsWith("/zh/"), href).toBe(false);
      expect(href.startsWith("/docs/"), href).toBe(true);
    }

    await input.fill("qxzjvkwp");
    await expect.poll(async () => pages.count(), { timeout: 10_000 }).toBe(0);
    await expect(dialog.getByText(fill(en.search.zeroTitle, { query: "qxzjvkwp" }))).toBeVisible();
    await expect(dialog.getByRole("status")).toHaveText(en.search.noResultsCount);

    await input.fill("use a link for navigation");
    const buttonResult = dialog.locator(
      '[role="option"][data-search-option="page"][data-url="/docs/components/button/"]',
    );
    await expect(buttonResult).toBeVisible({ timeout: 10_000 });
    const box = await dialog.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.y).toBeGreaterThanOrEqual(0);
    expect(box!.y + box!.height).toBeLessThanOrEqual(900 + 1);
    await buttonResult.click();
    await expect(page).toHaveURL(/\/docs\/components\/button\/$/);
  });

  test("English search works from the marketing shell", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: en.search.triggerLabel }).click();
    const dialog = page.getByRole("dialog", { name: en.search.title });
    const input = dialog.getByRole("combobox", { name: en.search.title });
    await expect(input).toBeVisible();
    await input.fill("use a link for navigation");
    await expect(
      dialog.locator(
        '[role="option"][data-search-option="page"][data-url="/docs/components/button/"]',
      ),
    ).toBeVisible({ timeout: 10_000 });
  });

  test("Chinese search uses the Chinese index and localized UI", async ({ page }) => {
    await page.goto("/zh/docs/", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: zh.search.triggerLabel }).click();
    const dialog = page.getByRole("dialog", { name: zh.search.title });
    const input = dialog.getByRole("combobox", { name: zh.search.title });
    await expect(input).toBeVisible();
    await expect(input).toBeFocused();
    await expect(input).toHaveAttribute("placeholder", zh.search.placeholder);
    const pages = dialog.locator('[role="option"][data-search-option="page"]');

    await input.fill("按你要做的事选择入口");
    await expect.poll(async () => pages.count(), { timeout: 10_000 }).toBeGreaterThan(0);
    await expect(dialog.getByRole("status")).toHaveText(/\d+ 条结果/);
    const zhHrefs = await pages.evaluateAll((items) =>
      items.map((item) => item.getAttribute("data-url") ?? ""),
    );
    expect(zhHrefs).toContain("/zh/docs/");
    for (const href of zhHrefs) {
      expect(href.startsWith("/zh/"), href).toBe(true);
      expect(href === "/zh/" || href.startsWith("/zh/?"), href).toBe(false);
    }

    await input.fill("导航请用链接");
    const buttonResult = dialog.locator(
      '[role="option"][data-search-option="page"][data-url="/zh/docs/components/button/"]',
    );
    await expect(buttonResult).toBeVisible({ timeout: 10_000 });

    await input.fill("qxzjvkwp");
    await expect.poll(async () => pages.count(), { timeout: 10_000 }).toBe(0);
    await expect(dialog.getByText(fill(zh.search.zeroTitle, { query: "qxzjvkwp" }))).toBeVisible();

    await input.fill("导航请用链接");
    await expect(buttonResult).toBeVisible({ timeout: 10_000 });
    await buttonResult.click();
    await expect(page).toHaveURL(/\/zh\/docs\/components\/button\/$/);
  });

  test("Chinese search works from the Chinese marketing shell", async ({ page }) => {
    await page.goto("/zh/", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: zh.search.triggerLabel }).click();
    const dialog = page.getByRole("dialog", { name: zh.search.title });
    const input = dialog.getByRole("combobox", { name: zh.search.title });
    await expect(input).toBeVisible();
    await input.fill("导航请用链接");
    await expect(
      dialog.locator(
        '[role="option"][data-search-option="page"][data-url="/zh/docs/components/button/"]',
      ),
    ).toBeVisible({ timeout: 10_000 });
  });

  test("component token chips link to the matching foundation", async ({ page }) => {
    await page.goto("/docs/components/card/", { waitUntil: "networkidle" });
    await expect(
      page.locator('main a[href="/docs/foundations/radius/"]').filter({ hasText: "--card-radius" }),
    ).toBeVisible();
  });

  test("foundations use one sidebar item and a hierarchical TOC", async ({ page }) => {
    await page.goto("/docs/foundations/color/", { waitUntil: "networkidle" });

    const headerNav = page.getByRole("banner").getByRole("navigation", { name: en.header.navAria });
    await expect(headerNav.getByRole("link", { name: "Foundations" })).toHaveAttribute(
      "aria-current",
      "true",
    );

    const sidebar = page.getByRole("navigation", { name: en.sidebar.navAria, exact: true });
    await expect(sidebar.getByRole("link", { name: "Foundations", exact: true })).toHaveAttribute(
      "aria-current",
      "true",
    );
    await expect(sidebar.getByRole("link", { name: "Color", exact: true })).toHaveCount(0);

    const toc = page.getByRole("navigation", { name: en.toc.navAria });
    await expect(toc.getByRole("link", { name: "Foundations", exact: true })).toHaveAttribute(
      "href",
      "/docs/foundations/",
    );
    for (const label of ["Color", "Typography", "Spacing", "Radius", "Elevation", "Motion"]) {
      await expect(toc.getByRole("link", { name: label, exact: true })).toBeVisible();
    }
    await expect(toc.getByRole("link", { name: "Color", exact: true })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(toc.getByRole("link", { name: "Palette" })).toHaveAttribute("href", "#palette");
    await toc.getByRole("link", { name: "Palette" }).click();
    await expect(page).toHaveURL(/#palette$/);
    await expect(page.locator("#palette")).toBeInViewport();
  });

  test("AI element pages highlight Components in the header", async ({ page }) => {
    await page.goto("/docs/components/chat/", { waitUntil: "networkidle" });

    const headerNav = page.getByRole("banner").getByRole("navigation", { name: en.header.navAria });
    await expect(headerNav.getByRole("link", { name: "Components" })).toHaveAttribute(
      "aria-current",
      "true",
    );
    await expect(headerNav.getByRole("link", { name: "Documentation" })).not.toHaveAttribute(
      "aria-current",
      /.+/,
    );

    const breadcrumb = page.getByRole("navigation", { name: en.breadcrumbs.aria });
    await expect(breadcrumb.getByRole("link", { name: "Components" })).toHaveAttribute(
      "href",
      "/docs/components/",
    );
    await expect(breadcrumb.getByRole("link", { name: "Chat", exact: true })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  test("Components nav stays active across catalog, AI patterns and pattern guides", async ({
    page,
  }) => {
    const cases = [
      {
        path: "/docs/components/",
        breadcrumbs: ["Documentation", "Components"],
        current: "Components",
      },
      {
        path: "/docs/patterns/ai/research-answer/",
        breadcrumbs: ["Documentation", "Components", "AI Patterns", "Research and answer"],
        current: "Research and answer",
      },
      {
        path: "/docs/patterns/forms/",
        breadcrumbs: ["Documentation", "Components", "Forms"],
        current: "Forms",
      },
      {
        path: "/docs/patterns/feedback/",
        breadcrumbs: ["Documentation", "Components", "Feedback"],
        current: "Feedback",
      },
    ] as const;

    for (const { path, breadcrumbs, current } of cases) {
      await page.goto(path, { waitUntil: "networkidle" });

      const headerNav = page
        .getByRole("banner")
        .getByRole("navigation", { name: en.header.navAria });
      await expect(headerNav.getByRole("link", { name: "Components" })).toHaveAttribute(
        "aria-current",
        path === "/docs/components/" ? "page" : "true",
      );
      await expect(headerNav.getByRole("link", { name: "Documentation" })).not.toHaveAttribute(
        "aria-current",
        /.+/,
      );
      await expect(headerNav.getByRole("link", { name: "Foundations" })).not.toHaveAttribute(
        "aria-current",
        /.+/,
      );

      const breadcrumb = page.getByRole("navigation", { name: en.breadcrumbs.aria });
      await expect(breadcrumb.locator("li")).toHaveCount(breadcrumbs.length);
      for (const [index, label] of breadcrumbs.entries()) {
        const link = breadcrumb.getByRole("link").nth(index);
        await expect(link).toHaveText(label);
        if (index === breadcrumbs.length - 1) {
          await expect(link).toHaveAttribute("aria-current", "page");
        } else {
          await expect(link).not.toHaveAttribute("aria-current", /.+/);
        }
        if (label === "AI Patterns") {
          await expect(link).toHaveAttribute("href", "/docs/components/");
        }
      }
      await expect(breadcrumb.getByRole("link").last()).toHaveText(current);
    }
  });

  test("PromptInput is documented as its own Conversation component", async ({ page }) => {
    await page.goto("/docs/components/prompt-input/", { waitUntil: "networkidle" });

    const headerNav = page.getByRole("banner").getByRole("navigation", { name: en.header.navAria });
    await expect(headerNav.getByRole("link", { name: "Components" })).toHaveAttribute(
      "aria-current",
      "true",
    );

    const sidebar = page.getByRole("navigation", { name: en.sidebar.navAria, exact: true });
    await expect(sidebar.getByRole("link", { name: "PromptInput", exact: true })).toHaveAttribute(
      "aria-current",
      "page",
    );

    await expect(page.getByRole("heading", { level: 1, name: "PromptInput" })).toBeVisible();
    await expect(page.locator("main table")).toContainText("onValueChange");
    await expect(page.locator("main table")).toContainText("attachments");
    await expect(page.getByRole("button", { name: "Send" }).first()).toBeVisible();
    await expect(page.getByRole("button", { name: "Stop generating" }).first()).toBeVisible();
  });

  test("AI Elements lists 34 flat Conversation component pages", async ({ page }) => {
    await page.goto("/docs/components/streaming-text/", { waitUntil: "networkidle" });

    const sidebar = page.getByRole("navigation", { name: en.sidebar.navAria, exact: true });
    const aiElements = sidebar.getByRole("list", { name: "AI Elements" });
    const links = aiElements.getByRole("link");
    await expect(links).toHaveCount(34);
    expect(await links.allInnerTexts()).toEqual(CONVERSATION_COMPONENTS);
    const hrefs = await links.evaluateAll((items) =>
      items.map((item) => item.getAttribute("href")),
    );
    expect(hrefs).toEqual(
      CONVERSATION_COMPONENTS.map((name) => `/docs/components/${chatComponentSlug(name)}/`),
    );
    for (const href of hrefs) expect(href).not.toContain("#");
    await expect(
      aiElements.getByRole("link", { name: "StreamingText", exact: true }),
    ).toHaveAttribute("aria-current", "page");

    const breadcrumb = page.getByRole("navigation", { name: en.breadcrumbs.aria });
    await expect(breadcrumb.locator("li")).toHaveCount(3);
    await expect(breadcrumb.getByRole("link", { name: "Components" })).toHaveAttribute(
      "href",
      "/docs/components/",
    );
    await expect(
      breadcrumb.getByRole("link", { name: "StreamingText", exact: true }),
    ).toHaveAttribute("aria-current", "page");

    const toc = page.getByRole("navigation", { name: en.toc.navAria });
    await expect(toc.getByRole("link", { name: "Vocabulary", exact: true })).toHaveAttribute(
      "href",
      "#vocabulary",
    );
  });

  test("conversation component pages highlight Components and their main links resolve", async ({
    page,
    request,
  }) => {
    test.setTimeout(180_000);
    const hrefs = new Set<string>();

    for (const component of CONVERSATION_COMPONENTS) {
      await page.goto(`/docs/components/${chatComponentSlug(component)}/`, {
        waitUntil: "networkidle",
      });
      await expect(page.getByRole("heading", { level: 1, name: component })).toBeVisible();
      const headerNav = page
        .getByRole("banner")
        .getByRole("navigation", { name: en.header.navAria });
      await expect(headerNav.getByRole("link", { name: "Components" })).toHaveAttribute(
        "aria-current",
        "true",
      );
      await expect(headerNav.getByRole("link", { name: "Documentation" })).not.toHaveAttribute(
        "aria-current",
        /.+/,
      );
      const breadcrumb = page.getByRole("navigation", { name: en.breadcrumbs.aria });
      await expect(breadcrumb.getByRole("link", { name: "Components" })).toHaveAttribute(
        "href",
        "/docs/components/",
      );
      await expect(breadcrumb.getByRole("link", { name: component, exact: true })).toHaveAttribute(
        "aria-current",
        "page",
      );
    }

    for (const component of ["StreamingText", "Skeleton", "Progress", ...CONVERSATION_COMPONENTS]) {
      await page.goto(`/docs/components/${chatComponentSlug(component)}/`, {
        waitUntil: "networkidle",
      });
      const pageHrefs = await page
        .locator('main a[href^="/"]')
        .evaluateAll((links) => links.map((link) => link.getAttribute("href") ?? ""));
      for (const href of pageHrefs) {
        const clean = href.split("#")[0] ?? "";
        if (clean.length > 0) hrefs.add(clean);
      }
    }

    expect(hrefs.size).toBeGreaterThan(5);
    for (const href of hrefs) {
      const response = await request.get(href);
      expect(response.status(), href).toBe(200);
    }

    await page.goto("/docs/components/streaming-text/", { waitUntil: "networkidle" });
    const motionChip = page
      .locator('main a[href="/docs/foundations/motion/"]')
      .filter({ hasText: "--motion-stream-in" });
    await expect(motionChip.first()).toBeVisible();
    const componentChip = page
      .locator('main a[href="/docs/components/streaming-text/"]')
      .filter({ hasText: "StreamingText" });
    await expect(componentChip.first()).toBeVisible();
    const related = page.locator('article[data-term="streaming-blur-in"] a', {
      hasText: "Streaming caret",
    });
    await expect(related).toHaveAttribute(
      "href",
      "/docs/components/streaming-text/#streaming-caret",
    );
  });

  test("feedback pattern demo states each status once", async ({ page }) => {
    await page.goto("/docs/patterns/feedback/", { waitUntil: "networkidle" });

    const list = page.locator("main ul").first();
    await expect(list).toContainText("Mobile redesign");
    await expect(list.getByRole("img", { name: "In progress" })).toHaveCount(0);
    await expect(list.locator('[aria-hidden="true"]').first()).toBeVisible();
    await expect(list.getByText("In progress", { exact: true })).toHaveCount(1);
  });

  test("Dot inline demo leaves the decorative dot unlabelled", async ({ page }) => {
    await page.goto("/docs/components/dot/", { waitUntil: "networkidle" });

    const previews = page.locator('main [data-demo-preview] [role="tabpanel"]:not([hidden])');
    await expect(previews).toHaveCount(3);
    const inline = previews.filter({ hasText: "Waiting for review" });
    await expect(inline.getByRole("img", { name: "Waiting for review" })).toHaveCount(0);
    await expect(inline.locator('span[aria-hidden="true"].rounded-full')).toHaveCount(1);
    await expect(inline.getByText("Waiting for review", { exact: true })).toHaveCount(1);
    await expect(previews.getByRole("img", { name: "Online" })).toBeVisible();
  });
});

test.describe("docs sidebar scroll persistence", () => {
  test.use({ viewport: { width: 1440, height: 1000 } });

  async function readSidebarState(nav: Element): Promise<{
    scrollTop: number;
    navTop: number;
    navBottom: number;
    activeTop: number;
    activeBottom: number;
  } | null> {
    const active = nav.querySelector<HTMLElement>('a[aria-current="page"], a[aria-current="true"]');
    if (!active) return null;
    const navRect = nav.getBoundingClientRect();
    const activeRect = active.getBoundingClientRect();
    return {
      scrollTop: nav.scrollTop,
      navTop: navRect.top,
      navBottom: navRect.bottom,
      activeTop: activeRect.top,
      activeBottom: activeRect.bottom,
    };
  }

  test("scrolled sidebar keeps its position and reveals the active link after navigation", async ({
    page,
  }) => {
    await page.goto("/docs/patterns/ai/composer/", { waitUntil: "networkidle" });
    const sidebar = page.getByRole("navigation", { name: en.sidebar.navAria, exact: true });
    const codingAgent = sidebar.getByRole("link", { name: "Coding agent", exact: true });

    const beforeTop = await sidebar.evaluate((nav) => {
      const target = nav.querySelector<HTMLElement>('a[href="/docs/patterns/ai/coding-agent/"]');
      if (!target) return 0;
      const navRect = nav.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      // Park the destination link mid-viewport so the click never needs to
      // auto-scroll the sidebar before navigation.
      const next = nav.scrollTop + (targetRect.top - navRect.top) - nav.clientHeight / 2;
      nav.scrollTop = Math.max(0, Math.round(next));
      return nav.scrollTop;
    });
    expect(beforeTop).toBeGreaterThan(0);
    await expect
      .poll(() => page.evaluate(() => window.sessionStorage.getItem("bds:docs-sidebar-scroll:en")))
      .toBe(String(beforeTop));

    await codingAgent.click();
    await expect(page).toHaveURL(/\/docs\/patterns\/ai\/coding-agent\/$/);

    const active = sidebar.getByRole("link", { name: "Coding agent", exact: true });
    await expect(active).toHaveAttribute("aria-current", "page");

    const after = await sidebar.evaluate(readSidebarState);
    expect(after).not.toBeNull();
    expect(after!.scrollTop).toBeGreaterThan(0);
    // Restoring keeps the saved offset; only the 8px nearest-reveal margin can shift it.
    expect(Math.abs(after!.scrollTop - beforeTop)).toBeLessThanOrEqual(8);
    expect(after!.activeTop).toBeGreaterThanOrEqual(after!.navTop + 8 - 1);
    expect(after!.activeBottom).toBeLessThanOrEqual(after!.navBottom - 8 + 1);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });

  test("cold deep link scrolls the sidebar just enough to show the active link", async ({
    page,
  }) => {
    await page.goto("/docs/patterns/ai/composer/", { waitUntil: "networkidle" });
    const sidebar = page.getByRole("navigation", { name: en.sidebar.navAria, exact: true });
    const active = sidebar.getByRole("link", { name: "Composer", exact: true });
    await expect(active).toHaveAttribute("aria-current", "page");

    const after = await sidebar.evaluate(readSidebarState);
    expect(after).not.toBeNull();
    expect(after!.scrollTop).toBeGreaterThan(0);
    // Composer starts below the nav viewport, so the nearest reveal aligns its bottom 8px inside.
    expect(Math.abs(after!.activeBottom - (after!.navBottom - 8))).toBeLessThanOrEqual(1);
    expect(after!.activeTop).toBeGreaterThanOrEqual(after!.navTop + 8 - 1);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });
});

test.describe("Chinese docs structure", () => {
  test("Chinese getting started mirrors the English docs shell", async ({ page }) => {
    await page.goto(routeIn("zh-CN", "/docs/getting-started"), { waitUntil: "networkidle" });

    await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
    await expect(page.getByRole("banner")).toHaveAttribute("data-pagefind-ignore", "true");
    await expect(page.locator("main [data-pagefind-body]")).toHaveCount(1);
    await expect(page.getByRole("contentinfo")).toHaveAttribute("data-pagefind-ignore", "true");

    const headerNav = page.getByRole("banner").getByRole("navigation", { name: zh.header.navAria });
    for (const item of zhRoutes.primaryNav) {
      await expect(headerNav.getByRole("link", { name: item.label, exact: true })).toHaveAttribute(
        "href",
        `/zh${item.href}`,
      );
    }

    const breadcrumb = page.getByRole("navigation", { name: zh.breadcrumbs.aria });
    await expect(breadcrumb.getByRole("link", { name: "文档" })).toHaveAttribute(
      "href",
      "/zh/docs/",
    );
    await expect(breadcrumb.getByRole("link", { name: "快速开始" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    const sidebar = page.getByRole("navigation", { name: zh.sidebar.navAria, exact: true });
    await expect(sidebar).toBeVisible();
    await expect(sidebar.getByRole("link", { name: "快速开始" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(await sidebar.locator("section > p").allInnerTexts()).toEqual(
      zhRoutes.sidebar.map((entry) => entry.label),
    );
    await expect(sidebar.getByRole("link", { name: "基础", exact: true })).toHaveAttribute(
      "href",
      "/zh/docs/foundations/",
    );
    await expect(sidebar.getByRole("link", { name: "Button", exact: true })).toHaveAttribute(
      "href",
      "/zh/docs/components/button/",
    );
    const components = sidebar.getByRole("list", { name: "组件" });
    await expect(components.getByRole("link", { name: "表单", exact: true })).toHaveAttribute(
      "href",
      "/zh/docs/patterns/forms/",
    );
    await expect(components.getByRole("link", { name: "反馈", exact: true })).toHaveAttribute(
      "href",
      "/zh/docs/patterns/feedback/",
    );
    const aiElements = sidebar.getByRole("list", { name: "AI 元素" });
    await expect(aiElements.getByRole("link")).toHaveCount(34);
    expect(await aiElements.getByRole("link").allInnerTexts()).toEqual(CONVERSATION_COMPONENTS);
    const aiPatterns = sidebar.getByRole("list", { name: "AI 场景" });
    await expect(aiPatterns.getByRole("link")).toHaveCount(19);
    await expect(aiPatterns.getByRole("link", { name: "执行前授权", exact: true })).toHaveAttribute(
      "href",
      "/zh/docs/patterns/ai/permission/",
    );

    const resourcesList = sidebar.getByRole("list", { name: "资源" });
    await expect(
      resourcesList.getByRole("link", { name: "CLI 注册表", exact: true }),
    ).toHaveAttribute("href", "/zh/docs/resources/registry/");
    await expect(
      resourcesList.getByRole("link", { name: "DESIGN.md", exact: true }),
    ).toHaveAttribute("href", "/zh/docs/resources/design-md/");

    const toc = page.getByRole("navigation", { name: zh.toc.navAria });
    const tocLabels = routeContent("zh-CN", "/docs/getting-started").toc?.map((item) => item.label);
    expect(await toc.getByRole("link").allTextContents()).toEqual(tocLabels);
    expect(
      await toc
        .getByRole("link")
        .evaluateAll((links) => links.map((link) => link.getAttribute("href"))),
    ).toEqual(["#before", "#cli-install", "#install", "#optional", "#next-steps"]);
    await expect(toc.getByRole("link", { name: "开始之前" })).toHaveAttribute("href", "#before");
    await expect(toc.getByRole("link", { name: "通过 shadcn CLI 安装" })).toHaveAttribute(
      "href",
      "#cli-install",
    );
    await expect(toc.getByRole("link", { name: "可选" })).toHaveAttribute("href", "#optional");
    await expect(toc.getByRole("link", { name: "下一步" })).toHaveAttribute("href", "#next-steps");

    const pager = page.getByRole("navigation", { name: zh.pager.navAria });
    await expect(pager.getByRole("link", { name: /上一页/ })).toHaveAttribute("href", "/zh/docs/");
    await expect(pager.getByRole("link", { name: /下一页/ })).toHaveAttribute(
      "href",
      "/zh/docs/foundations/",
    );

    await expect(page.getByRole("heading", { level: 1, name: "快速开始" })).toBeVisible();

    const before = page.locator("section#before");
    await expect(before.getByRole("heading", { level: 2, name: "开始之前" })).toBeVisible();
    await expect(before).toContainText("两条路径都需要 React 与 React DOM 19 或更高版本。");
    await expect(before).toContainText("还需要 Tailwind v4 与已初始化的 shadcn 项目");
    await expect(before).toContainText("不需要 Tailwind；styles.css 已包含 token。");

    const main = page.getByRole("main");
    await expect(main).toContainText(
      "源码分发是主渠道。项目不使用 Tailwind，或需要版本化的编译 CSS 时，使用 npm 包。",
    );

    const tabs = page.getByRole("tablist", { name: "安装路径" });
    await expect(tabs).toBeVisible();
    const cliTab = tabs.getByRole("tab", { name: "CLI 源码" });
    const npmTab = tabs.getByRole("tab", { name: "npm 包" });
    await expect(cliTab).toHaveAttribute("aria-selected", "true");
    await expect(npmTab).toHaveAttribute("aria-selected", "false");

    const cliPanel = page.getByRole("tabpanel");
    await expect(cliPanel).toHaveCount(1);
    await expect(
      cliPanel.getByRole("heading", { level: 2, name: "通过 shadcn CLI 安装" }),
    ).toBeVisible();
    await expect(cliPanel).toContainText("需要 Tailwind v4 与已初始化的 shadcn 项目。");
    await expect(cliPanel).toContainText("@bdesign/<slug>");
    await expect(
      cliPanel.getByRole("heading", { level: 3, name: "配置 @bdesign 命名空间" }),
    ).toBeVisible();
    await expect(cliPanel.getByRole("heading", { level: 3, name: "添加组件" })).toBeVisible();
    await expect(cliPanel.getByRole("heading", { level: 3, name: "导入并渲染" })).toBeVisible();
    await expect(cliPanel.getByRole("heading", { level: 3, name: "验证" })).toBeVisible();
    await expect(cliPanel).toContainText('"@bdesign": "https://bdesign.bignose.xyz/r/{name}.json"');
    await expect(cliPanel).toContainText(
      "pnpm dlx shadcn@latest registry add @bdesign=https://bdesign.bignose.xyz/r/{name}.json",
    );
    await expect(cliPanel).toContainText("pnpm dlx shadcn@latest add @bdesign/button");
    await expect(cliPanel).toContainText("https://bdesign.bignose.xyz/r/registry.json");
    await expect(cliPanel).toContainText("token 本身不会复制。");
    await expect(cliPanel).toContainText("从复制后的文件导入组件。");
    await expect(cliPanel.getByRole("link", { name: "CLI 注册表" })).toHaveAttribute(
      "href",
      "/zh/docs/resources/registry/",
    );
    await expect(cliPanel).toContainText(
      "出现品牌粉色的实心 Button，即说明 token 样式已加载；如果只是无样式的普通按钮，说明 token CSS 还没有导入。",
    );
    await expect(cliPanel).not.toContainText("@/lib/*");
    await expect(cliPanel).not.toContainText("md-state");
    await expect(cliPanel).not.toContainText("Chat 共享样式");
    await expect(cliPanel).not.toContainText("token 始终来自 npm 包");
    await expect(cliPanel).not.toContainText("每个组件页");
    await expect(cliPanel).not.toContainText("两条渠道可以混用");
    await expect(cliPanel).not.toContainText("token CSS 快照");
    await expect(cliPanel).not.toContainText("权威配置");

    await npmTab.click();
    await expect(npmTab).toHaveAttribute("aria-selected", "true");
    await expect(cliTab).toHaveAttribute("aria-selected", "false");
    const npmPanel = page.getByRole("tabpanel");
    await expect(npmPanel).toHaveCount(1);
    await expect(npmPanel.getByRole("heading", { level: 2, name: "通过 npm 安装" })).toBeVisible();
    await expect(npmPanel).toContainText("需要 React 19 或更高版本。");
    await expect(npmPanel).toContainText("适用于不使用 Tailwind 或偏好版本化编译 CSS 的应用。");
    await expect(npmPanel).toContainText("React 与 React DOM 19 或更高版本是 peer 依赖。");
    await expect(npmPanel.getByRole("heading", { level: 3, name: "安装包" })).toBeVisible();
    await expect(npmPanel.getByRole("heading", { level: 3, name: "导入样式并渲染" })).toBeVisible();
    await expect(npmPanel.getByRole("heading", { level: 3, name: "验证" })).toBeVisible();
    await expect(npmPanel).toContainText("pnpm add @pterosaurscannotfly/bdesign-react");
    await expect(npmPanel).toContainText("@pterosaurscannotfly/bdesign");
    await expect(npmPanel).toContainText("它已包含 token，不需要 Tailwind。");
    await expect(npmPanel).toContainText("@pterosaurscannotfly/bdesign-react/styles.css");
    await expect(npmPanel).toContainText("SaveForm.tsx");
    await expect(npmPanel).toContainText("Button 显示为品牌粉色");

    const optional = page.locator("section#optional");
    await expect(optional.getByRole("heading", { level: 2, name: "可选" })).toBeVisible();
    await expect(optional.getByRole("heading", { level: 3, name: "Tailwind 桥接" })).toBeVisible();
    await expect(optional).toContainText("@pterosaurscannotfly/bdesign/tailwind.css");
    await expect(optional).toContainText("DESIGN.md");
    await expect(optional).toContainText("shadcn CLI 会自动注入");
    await expect(optional.getByRole("heading", { level: 3, name: "深色模式" })).toBeVisible();
    await expect(optional).toContainText('class="dark"');
    await expect(optional).toContainText("token 角色切换为深色值");

    const nextSteps = page.locator("section#next-steps");
    await expect(nextSteps.getByRole("heading", { level: 2, name: "下一步" })).toBeVisible();
    const nextLinks = nextSteps.getByRole("link");
    await expect(nextLinks).toHaveCount(4);
    expect(
      await nextLinks.evaluateAll((links) => links.map((link) => link.getAttribute("href"))),
    ).toEqual([
      "/zh/docs/components/",
      "/zh/docs/foundations/",
      "/zh/docs/resources/design-md/",
      "/zh/docs/resources/registry/",
    ]);
    await expect(nextLinks.nth(0)).toContainText("组件");
    await expect(nextLinks.nth(1)).toContainText("基础");
    await expect(nextLinks.nth(2)).toContainText("DESIGN.md 规范");
    await expect(nextLinks.nth(3)).toContainText("CLI 注册表");
    await expect(nextSteps.getByRole("link", { name: "README" })).toHaveCount(0);

    await expect(main).not.toContainText("Node.js ≥ 22");
    await expect(main).not.toContainText("Node >= 22");
    await expect(main).not.toContainText("pnpm 12");
    await expect(main).not.toContainText("Chrome");
    await expect(main).not.toContainText("ffmpeg");
    await expect(main).not.toContainText("环境要求");
    await expect(main).not.toContainText("本地开发");
    await expect(main).not.toContainText("验证命令");
    await expect(main).not.toContainText("暂未发布");
    await expect(main).not.toContainText("tarball");

    const copyLabels = await page
      .locator("main button[aria-label^='复制代码：']")
      .evaluateAll((buttons) => buttons.map((button) => button.getAttribute("aria-label")));
    expect(copyLabels).toEqual([
      "复制代码：components.json · 配置 @bdesign 命名空间",
      "复制代码：Terminal · 配置 @bdesign 命名空间",
      "复制代码：Terminal · 添加组件",
      "复制代码：SaveButton.tsx · 导入并渲染",
      "复制代码：Terminal · 安装包",
      "复制代码：SaveForm.tsx · 导入样式并渲染",
      "复制代码：app.css · Tailwind 桥接",
    ]);
    expect(new Set(copyLabels).size).toBe(copyLabels.length);

    await page.goto(routeIn("zh-CN", "/docs/getting-started") + "#install", {
      waitUntil: "networkidle",
    });
    await expect(page.getByRole("tab", { name: "npm 包" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(page.locator("#install")).toBeInViewport();

    await page.goto(routeIn("zh-CN", "/docs/getting-started"), { waitUntil: "networkidle" });
    const pageToc = page.getByRole("navigation", { name: zh.toc.navAria });
    await pageToc.getByRole("link", { name: "通过 npm 安装" }).click();
    await expect(page).toHaveURL(/#install$/);
    await expect(page.getByRole("tab", { name: "npm 包" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(page.locator("#install")).toBeInViewport();

    await pageToc.getByRole("link", { name: "通过 shadcn CLI 安装" }).click();
    await expect(page).toHaveURL(/#cli-install$/);
    await expect(page.getByRole("tab", { name: "CLI 源码" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(page.locator("#cli-install")).toBeInViewport();

    await pageToc.getByRole("link", { name: "可选" }).click();
    await expect(page).toHaveURL(/#optional$/);
    await expect(page.locator("#optional")).toBeInViewport();

    await pageToc.getByRole("link", { name: "下一步" }).click();
    await expect(page).toHaveURL(/#next-steps$/);
    await expect(page.locator("#next-steps")).toBeInViewport();
  });

  test("Chinese CLI registry carries the CLI install details", async ({ page }) => {
    await page.goto(routeIn("zh-CN", "/docs/resources/registry"), { waitUntil: "networkidle" });
    const main = page.getByRole("main");
    await expect(main.getByRole("heading", { level: 2, name: "安装方式" })).toBeVisible();
    await expect(main).toContainText('"@bdesign": "https://bdesign.bignose.xyz/r/{name}.json"');
    await expect(main).toContainText("token 仍是 @pterosaurscannotfly/bdesign 的依赖。");
    const setup = main.getByRole("link", { name: "快速开始 · 通过 shadcn CLI 安装" });
    await expect(setup).toHaveAttribute("href", "/zh/docs/getting-started/#cli-install");
    await expect(main.getByRole("heading", { level: 2, name: "组件命令" })).toBeVisible();
    await expect(main.getByLabel("筛选")).toBeVisible();
    await expect(main.locator("[data-registry-entry]")).toHaveCount(58);
    const detail = main.locator("[data-registry-detail]");
    await expect(detail).toHaveAttribute("data-registry-detail", "button");
    await expect(detail.locator("[data-registry-command]")).toHaveText(
      "pnpm dlx shadcn@latest add @bdesign/button",
    );
    await expect(detail).toContainText("（默认）");
    await expect(main.getByRole("button", { name: "复制安装命令：Button" })).toBeVisible();
    await expect(detail.getByRole("link", { name: "打开 Button 文档" })).toHaveAttribute(
      "href",
      "/zh/docs/components/button/",
    );
  });

  test("Chinese component page mirrors the English docs shell", async ({ page }) => {
    await page.goto(routeIn("zh-CN", "/docs/components/button"), { waitUntil: "networkidle" });

    const headerNav = page.getByRole("banner").getByRole("navigation", { name: zh.header.navAria });
    await expect(headerNav.getByRole("link", { name: "组件" })).toHaveAttribute(
      "aria-current",
      "true",
    );
    await expect(page.getByRole("main")).toContainText(
      routeContent("zh-CN", "/docs/components/button").description,
    );

    const breadcrumb = page.getByRole("navigation", { name: zh.breadcrumbs.aria });
    await expect(breadcrumb.getByRole("link", { name: "文档" })).toHaveAttribute(
      "href",
      "/zh/docs/",
    );
    await expect(breadcrumb.getByRole("link", { name: "组件" })).toHaveAttribute(
      "href",
      "/zh/docs/components/",
    );
    await expect(breadcrumb.getByRole("link", { name: "Button" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    await expect(page.getByRole("complementary", { name: zh.sidebar.asideAria })).toBeVisible();
    await expect(page.getByRole("complementary", { name: zh.toc.title })).toBeVisible();

    const toc = page.getByRole("navigation", { name: zh.toc.navAria });
    expect(await toc.getByRole("link").allTextContents()).toEqual([
      "安装",
      "使用",
      "示例",
      "什么时候用",
      "什么时候不用",
      "Variants",
      "Sizes",
      "Props",
      "使用的 token",
      "无障碍",
      "Do / Don't",
    ]);
    await expect(toc.getByRole("link", { name: "安装", exact: true })).toHaveAttribute(
      "href",
      "#installation",
    );
    await expect(toc.getByRole("link", { name: "使用的 token" })).toHaveAttribute(
      "href",
      "#tokens",
    );
    await toc.getByRole("link", { name: "使用的 token" }).click();
    await expect(page).toHaveURL(/#tokens$/);
    await expect(page.locator("#tokens")).toBeInViewport();

    const pager = page.getByRole("navigation", { name: zh.pager.navAria });
    await expect(pager.getByRole("link", { name: /上一页/ })).toHaveAttribute(
      "href",
      "/zh/docs/components/text/",
    );
    await expect(pager.getByRole("link", { name: /下一页/ })).toHaveAttribute(
      "href",
      "/zh/docs/components/icon-button/",
    );

    await expect(page.getByRole("heading", { level: 1, name: "Button" })).toBeVisible();
    const copyGroup = page.locator("[data-copy-page]");
    await expect(copyGroup).toHaveAttribute("role", "group");
    await expect(copyGroup).toHaveAccessibleName(zh.copyPage.groupAria);
    await expect(
      copyGroup.getByRole("button", { name: zh.copyPage.button, exact: true }),
    ).toBeVisible();
    await expect(
      copyGroup.getByRole("button", { name: zh.copyPage.moreAria, exact: true }),
    ).toBeVisible();
    const installation = page.locator("[data-installation]");
    await expect(installation.getByRole("heading", { level: 2, name: "安装" })).toBeVisible();
    await expect(
      installation.getByRole("tablist", { name: zh.installation.tabsAria }),
    ).toBeVisible();
    await expect(installation.getByRole("tab", { name: "Manual", exact: true })).toBeVisible();
    await expect(
      page.locator("[data-usage-snippet]").getByRole("button", { name: zh.docs.usageCopyAria }),
    ).toBeVisible();
  });
});

test.describe("mobile docs directory", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("opens as a dialog, closes with Escape and navigates", async ({ page }) => {
    await page.goto("/docs/components/button/", { waitUntil: "networkidle" });

    await expect(
      page.getByRole("navigation", { name: en.sidebar.navAria, exact: true }),
    ).toBeHidden();
    const trigger = page.getByRole("button", { name: en.mobileDocsDirectory.trigger });
    await expect(trigger).toBeVisible();
    await trigger.click();

    const dialog = page.getByRole("dialog", { name: en.mobileDocsDirectory.title });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("link", { name: "Button", exact: true })).toHaveAttribute(
      "aria-current",
      "page",
    );

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    await trigger.click();
    await dialog.getByRole("link", { name: "Getting started", exact: true }).click();
    await expect(page).toHaveURL(/\/docs\/getting-started\/$/);
    await expect(dialog).toBeHidden();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
