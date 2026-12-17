#!/usr/bin/env node
/* global Buffer, WebSocket */
// Renders the exports in docs/architecture/exports/ from drawing.mjs:
//   bdesign-architecture.svg                  static final state, follows prefers-color-scheme
//   bdesign-architecture-{light,dark}.png     static 1440x929 @1x and @2x
//   bdesign-architecture-{light,dark}.mp4     10 s loop, 1440x1080, 30 fps, H.264, +faststart
//   bdesign-architecture-loop-{light,dark}.gif  the same loop for the README, 960x620, 12.5 fps
//
// Needs node 22+, Google Chrome (headless) and ffmpeg. No npm dependencies.
// Usage: node docs/architecture/render.mjs [--stills-only]
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as sleep } from "node:timers/promises";
import { DURATION, FPS, HEIGHT, HOLD_TIME, TOKENS, WIDTH, svgForFrame } from "./drawing.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "exports");
const CHROME =
  process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const FFMPEG = process.env.FFMPEG_PATH || "/opt/homebrew/bin/ffmpeg";
const STILLS_ONLY = process.argv.includes("--stills-only");
const FRAME_H = 1080;
const FRAME_TOP = Math.floor((FRAME_H - HEIGHT) / 2); // whole-pixel letterbox in the 1440x1080 frame

function run(cmd, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: ["ignore", "ignore", "pipe"] });
    let err = "";
    child.stderr.on("data", (chunk) => (err += chunk));
    child.on("error", reject);
    child.on("close", (code) =>
      code === 0 ? resolve() : reject(new Error(`${cmd} exited ${code}\n${err.slice(-800)}`)),
    );
  });
}

async function launchChrome() {
  const profile = mkdtempSync(join(tmpdir(), "bd-arch-profile-"));
  const chrome = spawn(
    CHROME,
    [
      "--headless=new",
      "--remote-debugging-port=0",
      `--user-data-dir=${profile}`,
      "--no-first-run",
      "--no-default-browser-check",
      "--hide-scrollbars",
      "--disable-gpu",
      "--force-device-scale-factor=1",
      `--window-size=${WIDTH},${FRAME_H}`,
      "about:blank",
    ],
    { stdio: "ignore" },
  );
  const portFile = join(profile, "DevToolsActivePort");
  let port = 0;
  for (let i = 0; i < 200 && !port; i++) {
    if (existsSync(portFile)) port = Number(readFileSync(portFile, "utf8").split("\n")[0]) || 0;
    if (!port) await sleep(50);
  }
  const cleanup = () => {
    chrome.kill("SIGKILL");
    try {
      rmSync(profile, { recursive: true, force: true });
    } catch {
      /* best effort */
    }
  };
  if (!port) {
    cleanup();
    throw new Error("Chrome did not open a DevTools port");
  }
  let target;
  try {
    target = await (
      await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })
    ).json();
  } catch (error) {
    cleanup();
    throw error;
  }
  let ws;
  try {
    ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      ws.addEventListener("open", resolve, { once: true });
      ws.addEventListener("error", reject, { once: true });
    });
  } catch (error) {
    cleanup();
    throw error;
  }
  let id = 0;
  const pending = new Map();
  ws.addEventListener("message", (event) => {
    const msg = JSON.parse(event.data);
    const job = msg.id && pending.get(msg.id);
    if (!job) return;
    pending.delete(msg.id);
    if (msg.error) job.reject(new Error(msg.error.message));
    else job.resolve(msg.result);
  });
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const i = ++id;
      pending.set(i, { resolve, reject });
      ws.send(JSON.stringify({ id: i, method, params }));
    });
  const close = () => {
    try {
      ws.close();
    } catch {
      /* already closed */
    }
    cleanup();
  };
  await send("Page.enable");
  await send("Runtime.evaluate", {
    expression:
      'document.body.style.cssText="margin:0;padding:0;overflow:hidden"; document.documentElement.style.overflow="hidden"; document.body.innerHTML = \'<div id="stage" style="position:absolute;left:0;top:0;line-height:0"></div>\'; 1',
  });
  await sleep(200);
  return { send, close };
}

async function capture(cdp, theme, t, { width, height, dsf, top }) {
  await cdp.send("Emulation.setDeviceMetricsOverride", {
    width,
    height,
    deviceScaleFactor: dsf,
    mobile: false,
  });
  const bg = TOKENS[theme].page;
  const html = svgForFrame(t, { theme });
  const expression = `(() => {
    const s = document.getElementById("stage");
    document.documentElement.style.background = ${JSON.stringify(bg)};
    document.body.style.background = ${JSON.stringify(bg)};
    s.style.top = ${JSON.stringify(`${top}px`)};
    s.style.width = ${JSON.stringify(`${width}px`)};
    s.innerHTML = ${JSON.stringify(html)};
    return s.childElementCount;
  })()`;
  const res = await cdp.send("Runtime.evaluate", { expression, returnByValue: true });
  if (res.exceptionDetails) throw new Error(`page error: ${res.exceptionDetails.text}`);
  const { data } = await cdp.send("Page.captureScreenshot", { format: "png" });
  return Buffer.from(data, "base64");
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const svgPath = join(OUT, "bdesign-architecture.svg");
  writeFileSync(svgPath, `${svgForFrame(HOLD_TIME)}\n`);
  console.log(`svg   ${svgPath} (${WIDTH}x${HEIGHT})`);

  const cdp = await launchChrome();
  try {
    // Warm up fonts before the first capture.
    await capture(cdp, "light", HOLD_TIME, { width: WIDTH, height: HEIGHT, dsf: 1, top: 0 });
    await sleep(250);

    for (const theme of ["light", "dark"]) {
      for (const dsf of [1, 2]) {
        const name = `bdesign-architecture-${theme}${dsf === 2 ? "@2x" : ""}.png`;
        const png = await capture(cdp, theme, HOLD_TIME, {
          width: WIDTH,
          height: HEIGHT,
          dsf,
          top: 0,
        });
        writeFileSync(join(OUT, name), png);
        console.log(`png   ${name} (${WIDTH * dsf}x${HEIGHT * dsf})`);
      }
    }

    if (!STILLS_ONLY) {
      const frames = DURATION * FPS;
      for (const theme of ["light", "dark"]) {
        const dir = mkdtempSync(join(tmpdir(), `bd-arch-${theme}-`));
        try {
          for (let i = 0; i < frames; i++) {
            const png = await capture(cdp, theme, i / FPS, {
              width: WIDTH,
              height: FRAME_H,
              dsf: 1,
              top: FRAME_TOP,
            });
            writeFileSync(join(dir, `f_${String(i).padStart(4, "0")}.png`), png);
          }
          await run(FFMPEG, [
            "-y",
            "-v",
            "error",
            "-framerate",
            String(FPS),
            "-i",
            join(dir, "f_%04d.png"),
            "-c:v",
            "libx264",
            "-preset",
            "medium",
            "-crf",
            "16",
            "-pix_fmt",
            "yuv420p",
            "-movflags",
            "+faststart",
            join(OUT, `bdesign-architecture-${theme}.mp4`),
          ]);
        } finally {
          rmSync(dir, { recursive: true, force: true });
        }
        console.log(`mp4   bdesign-architecture-${theme}.mp4 (${frames} frames)`);
        // README loop: 960x620, 12.5 fps (8 cs per frame = exact 10 s), 96 colours.
        await run(FFMPEG, [
          "-y",
          "-v",
          "error",
          "-i",
          join(OUT, `bdesign-architecture-${theme}.mp4`),
          "-vf",
          `crop=${WIDTH}:${HEIGHT}:0:${FRAME_TOP},fps=25/2,scale=960:620:flags=lanczos,split[a][b];[a]palettegen=max_colors=96:stats_mode=diff[p];[b][p]paletteuse=dither=sierra2_4a:diff_mode=rectangle`,
          "-loop",
          "0",
          join(OUT, `bdesign-architecture-loop-${theme}.gif`),
        ]);
        console.log(`gif   bdesign-architecture-loop-${theme}.gif (960x620)`);
      }
    }
  } finally {
    cdp.close();
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
