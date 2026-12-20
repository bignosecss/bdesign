// Temporary CI diagnostic: report platform fonts and text measurements used by Chrome.
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(join(process.cwd(), "apps/docs/package.json"));
const { chromium } = require("@playwright/test");
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const server = spawn(process.execPath, [join(root, "scripts/serve.mjs")], { stdio: "ignore" });
await new Promise((resolve) => setTimeout(resolve, 1000));

try {
  const browser = await chromium.launch({ channel: "chrome" });
  const page = await browser.newPage({
    viewport: { width: 375, height: 812 },
    reducedMotion: "reduce",
    colorScheme: "light",
  });
  await page.goto("http://127.0.0.1:4173/bdesign/", { waitUntil: "networkidle" });
  const info = await page.evaluate(() => {
    const measure = (text, font) => {
      const canvas = document.createElement("canvas").getContext("2d");
      canvas.font = font;
      return Math.round(canvas.measureText(text).width * 100) / 100;
    };
    const hero = [...document.querySelectorAll("main span")].find((el) =>
      el.textContent.trim().startsWith("bdesign 把颜色"),
    );
    const stats = [...document.querySelectorAll("main dt")].find(
      (el) => el.textContent.trim() === "语义角色（明/暗各一套）",
    );
    if (hero) hero.dataset.diag = "hero";
    if (stats) stats.dataset.diag = "stats";
    const describe = (el) => {
      if (!el) return null;
      const cs = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      return {
        fontFamily: cs.fontFamily,
        fontSize: cs.fontSize,
        fontWeight: cs.fontWeight,
        lineHeight: cs.lineHeight,
        width: Math.round(rect.width * 100) / 100,
        height: Math.round(rect.height * 100) / 100,
      };
    };
    return {
      ua: navigator.userAgent,
      hero: describe(hero),
      stats: describe(stats),
      widths: {
        statsApple: measure("语义角色（明/暗各一套）", "16px -apple-system"),
        statsPingFang: measure("语义角色（明/暗各一套）", "16px 'PingFang SC'"),
        statsHelvetica: measure("语义角色（明/暗各一套）", "16px 'Helvetica Neue'"),
        lineApple: measure("动效收进 DESIGN.md 一个事实源，把组件收成", "18px -apple-system"),
        linePingFang: measure("动效收进 DESIGN.md 一个事实源，把组件收成", "18px 'PingFang SC'"),
        lineHelvetica: measure(
          "动效收进 DESIGN.md 一个事实源，把组件收成",
          "18px 'Helvetica Neue'",
        ),
        latinApple: measure("DESIGN.md", "18px -apple-system"),
        latinHelvetica: measure("DESIGN.md", "18px 'Helvetica Neue'"),
        cjkApple: measure("动效收进", "18px -apple-system"),
        cjkPingFang: measure("动效收进", "18px 'PingFang SC'"),
      },
    };
  });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("DOM.enable");
  await cdp.send("CSS.enable");
  const { root: documentRoot } = await cdp.send("DOM.getDocument", { depth: -1 });
  const fonts = {};
  for (const name of ["hero", "stats"]) {
    const { nodeId } = await cdp.send("DOM.querySelector", {
      nodeId: documentRoot.nodeId,
      selector: `[data-diag="${name}"]`,
    });
    const platform = await cdp.send("CSS.getPlatformFontsForNode", { nodeId });
    fonts[name] = platform.fonts;
  }
  console.log("DIAG_FONTS " + JSON.stringify({ info, fonts }));
  await browser.close();
} finally {
  server.kill();
}
