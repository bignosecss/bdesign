/* eslint-disable no-undef */
// Temporary CI diagnostic: report text widths that sit near wrap boundaries.
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(join(process.cwd(), "apps/docs/package.json"));
const { chromium } = require("@playwright/test");
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const server = spawn(process.execPath, [join(root, "scripts/serve.mjs")], { stdio: "ignore" });
await new Promise((resolve) => setTimeout(resolve, 1000));

const probe = async (browser, url, viewport, needles) => {
  const page = await browser.newPage({ viewport, reducedMotion: "reduce", colorScheme: "light" });
  await page.goto(url, { waitUntil: "networkidle" });
  const rows = await page.evaluate((list) => {
    const depth = (el) => {
      let d = 0;
      let node = el;
      while (node.parentElement) {
        d += 1;
        node = node.parentElement;
      }
      return d;
    };
    return list.map((needle) => {
      const candidates = [...document.querySelectorAll("main *")].filter(
        (el) =>
          el.textContent.includes(needle) &&
          el.getClientRects().length > 0 &&
          !el.querySelector("pre"),
      );
      candidates.sort((a, b) => depth(b) - depth(a));
      const el = candidates[0];
      if (!el) return { needle, found: false };
      const cs = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      const clone = el.cloneNode(true);
      clone.style.cssText =
        "position:absolute;visibility:hidden;white-space:nowrap;width:auto;max-width:none";
      el.parentElement.appendChild(clone);
      const nowrap = clone.getBoundingClientRect().width;
      clone.remove();
      return {
        needle,
        fontSize: cs.fontSize,
        lineHeight: cs.lineHeight,
        boxWidth: Math.round(rect.width * 10) / 10,
        boxHeight: Math.round(rect.height * 10) / 10,
        lines: Math.round(rect.height / parseFloat(cs.lineHeight)),
        nowrapWidth: Math.round(nowrap * 10) / 10,
      };
    });
  }, needles);
  await page.close();
  return rows;
};

try {
  const browser = await chromium.launch({ channel: "chrome" });
  const mobile = await probe(
    browser,
    "http://127.0.0.1:4173/bdesign/",
    { width: 375, height: 812 },
    ["bdesign 把颜色", "语义角色（明/暗各一套）", "DESIGN.md 是唯一事实源", "把网络分块翻译成"],
  );
  const skeleton = await probe(
    browser,
    "http://127.0.0.1:4173/bdesign/docs/components/skeleton/",
    { width: 1280, height: 900 },
    ["空状态而不是加载状态", "radius: 只能使用"],
  );
  const ua = await (await browser.newPage()).evaluate(() => navigator.userAgent);
  console.log("DIAG_SPOTS " + JSON.stringify({ ua, mobile, skeleton }));
  await browser.close();
} finally {
  server.kill();
}
