// Tests for the bdesign architecture drawing: frame invariants, timeline states, loop seam,
// seat order, label layout and leader clearance, colour contrast, the self-contained page and
// the rendered exports. Run: node --test docs/architecture/drawing.test.mjs
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  DURATION,
  FPS,
  HEIGHT,
  HOLD_TIME,
  SVG_DESC,
  SVG_TITLE,
  TOKENS,
  WIDTH,
  labelSpans,
  plateSeats,
  svgForFrame,
  tileSeats,
} from "./drawing.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, "..", "..");
const EXPORTS = join(HERE, "exports");
const FFMPEG =
  process.env.FFMPEG_PATH ||
  (existsSync("/opt/homebrew/bin/ffmpeg") ? "/opt/homebrew/bin/ffmpeg" : "ffmpeg");
const FFPROBE =
  process.env.FFPROBE_PATH ||
  (existsSync("/opt/homebrew/bin/ffprobe") ? "/opt/homebrew/bin/ffprobe" : "ffprobe");
const DESIGN = readFileSync(join(REPO, "DESIGN.md"), "utf8");
// Only the fenced YAML token blocks count as the source of truth (prose may quote hexes too).
const YAML = (DESIGN.match(/```yaml[\s\S]*?```/g) || []).join("\n");

const count = (s, re) => (s.match(re) || []).length;

function luminance(hex) {
  const v = hex
    .replace("#", "")
    .match(/../g)
    .map((h) => parseInt(h, 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
}
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

test("every frame is well-formed, accessible and keeps one stroke width", () => {
  for (let i = 0; i <= DURATION * 10; i++) {
    const svg = svgForFrame(i / 10);
    assert.doesNotMatch(svg, /NaN|undefined|Infinity/, `t=${i / 10}`);
    assert.equal(count(svg, /stroke-width:/g), 1, `one stroke width declaration at t=${i / 10}`);
    assert.match(svg, /stroke-width: 1\.5;/);
    assert.match(svg, new RegExp(`viewBox="0 0 ${WIDTH} ${HEIGHT}"`));
    assert.match(svg, /^<svg[^>]*role="img"[^>]*aria-labelledby="arch-title arch-desc"/);
    assert.ok(svg.includes(`<title id="arch-title">${SVG_TITLE}</title>`));
    assert.ok(svg.includes(`<desc id="arch-desc">${SVG_DESC}</desc>`));
    assert.match(svg, /\.iso \{ [^}]*color-scheme: light dark/);
    // every rule in the SVG stylesheet is scoped under .iso so it cannot leak into a host page
    const style = svg.slice(svg.indexOf("<style>") + 7, svg.indexOf("</style>"));
    for (const selector of style.match(/^ {2}[^{@\n][^{]*\{/gm) || []) {
      assert.match(selector, /^ {2}\.iso[ .[{:]/, `scoped selector: ${selector.trim()}`);
    }
    const defs = [...svg.matchAll(/<clipPath id="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(defs).size, defs.length, "clip ids are unique");
    const refs = [...svg.matchAll(/url\(#(clip-[^)]+)\)/g)].map((m) => m[1]);
    assert.deepEqual(refs.sort(), defs.filter((d) => d.startsWith("clip-")).sort());
    // transform is only used for text laid flat on a top face
    assert.equal(count(svg, /transform="matrix\(/g), count(svg, /<text class="file"/g));
  }
});

test("loop seam: first, wrap and last frames are identical", () => {
  const first = svgForFrame(0);
  assert.equal(first, svgForFrame(DURATION));
  assert.equal(first, svgForFrame((DURATION * FPS - 1) / FPS));
  assert.equal(first, svgForFrame(9.6));
});

test("idle frame carries no accent and no details; hold frame carries the full verified path", () => {
  const idle = svgForFrame(0);
  const idleBody = idle.slice(idle.indexOf("</style>"));
  assert.equal(count(idle, /class="accent-fill"/g), 0);
  assert.equal(count(idle, /class="accent-soft"/g), 0);
  assert.doesNotMatch(idleBody, /var\(--iso-accent\) [1-9]/, "no accent mix above 0%");
  assert.equal(count(idle, /class="file"/g), 0, "file names hidden while flush");
  assert.equal(count(idle, /<g class="rising">/g), 13, "4 plates + 9 tiles rise");

  const hold = svgForFrame(HOLD_TIME);
  assert.ok(HOLD_TIME > 5.4 && HOLD_TIME < 7.7, "hold time is the quiet stretch");
  assert.equal(count(hold, /class="accent-fill"/g), 7, "7 parked flow pips are small lights");
  assert.equal(count(hold, /class="accent-soft"/g), 2, "Button + docs CTA are accent mixes");
  assert.equal(count(hold, /var\(--iso-accent\) 100\.0%/g), 5, "4 check lights + machine light");
  assert.equal(count(hold, /class="file"/g), 4);
  for (const name of ["styles.css", "tailwind.css", "tokens.json", "tokens.d.ts"]) {
    assert.ok(hold.includes(`>${name}</text>`), name);
  }
});

test("animation progresses in reading order, staggers 30 ms and resets in reverse", () => {
  // Build stage: fan turns, machine light comes on, plates rise in order.
  assert.notEqual(svgForFrame(1.5), svgForFrame(1.6), "fan turns between frames");
  assert.equal(count(svgForFrame(1.0), /var\(--iso-accent\) 100\.0%/g), 0);
  assert.equal(count(svgForFrame(2.4), /var\(--iso-accent\) 100\.0%/g), 4, "three checks done");
  assert.equal(count(svgForFrame(2.55), /var\(--iso-accent\) 100\.0%/g), 5, "four checks done");
  const plates = plateSeats(1.65); // 50 ms after the first plate starts
  assert.ok(plates[0] > plates[1] && plates[1] > 0, "plates rise left to right");
  assert.ok(
    plates.slice(2).every((s) => s === 0),
    "30 ms apart: the third has not started",
  );
  assert.equal(count(svgForFrame(1.5), /class="file"/g), 0, "file names hidden until seated");
  assert.ok(count(svgForFrame(2.3), /class="file"/g) >= 1, "names appear as plates seat");

  // Component stage: nine tiles rise from 2.7 s, 30 ms apart, in reading order.
  const tiles = tileSeats(2.74);
  assert.ok(tiles[0] > tiles[1] && tiles[1] > 0, "tiles rise in reading order");
  assert.ok(
    tiles.slice(2).every((s) => s === 0),
    "30 ms apart: the third has not started",
  );
  assert.ok(tileSeats(HOLD_TIME).every((s) => s === 1));

  // Reset: last tile sinks first, then reverse reading order; holdings stay until reset.
  const sink = tileSeats(7.94);
  assert.ok(sink[8] < sink[7] && sink[7] < 0.999 && sink[0] === 1, "tiles sink in reverse");

  // Release: packages stay grey until the pip arrives, lit in the hold.
  assert.equal(count(svgForFrame(4.9), /var\(--iso-accent\) 80\.0%/g), 0);
  assert.equal(count(svgForFrame(6.0), /var\(--iso-accent\) 80\.0%/g), 2);

  // After the reset nothing accent-coloured is left.
  assert.equal(count(svgForFrame(9.2), /class="accent-fill"/g), 0);
  assert.equal(count(svgForFrame(9.2), /class="accent-soft"/g), 0);
});

test("labels fit the frame, never overlap, and no leader crosses another label", () => {
  const spans = labelSpans();
  for (const s of spans) {
    assert.ok(s.left >= 12 && s.right <= WIDTH - 12, `${s.name} inside frame`);
  }
  for (const tier of ["A", "B"]) {
    const row = spans.filter((s) => s.tier === tier).sort((a, b) => a.ax - b.ax);
    for (let i = 1; i < row.length; i++) {
      assert.ok(row[i].left >= row[i - 1].right + 6, `${row[i - 1].name} | ${row[i].name}`);
    }
  }
  // A tier-A leader stops above row A; a tier-B leader passes through rows B and A.
  for (const leader of spans) {
    const rows = leader.tier === "A" ? ["A"] : ["A", "B"];
    for (const other of spans) {
      if (other === leader || !rows.includes(other.tier)) continue;
      assert.ok(
        leader.ax <= other.left - 4 || leader.ax >= other.right + 4,
        `${leader.name} leader (x=${leader.ax.toFixed(1)}) crosses ${other.name} text [${other.left.toFixed(0)}, ${other.right.toFixed(0)}]`,
      );
    }
  }
});

test("annotations name the @bdesign source registry and pnpm publish", () => {
  const svg = svgForFrame(HOLD_TIME);
  assert.ok(svg.includes("fixed group → pnpm publish"), "Changesets label names pnpm publish");
  assert.ok(svg.includes("static export · /r registry"), "apps/docs label names the /r registry");
  assert.doesNotMatch(svg, /(?<!p)npm publish/, "no bare npm publish wording in the drawing");
  assert.match(SVG_DESC, /Base UI native render/);
  assert.match(SVG_DESC, /@bdesign shadcn source registry under \/r\/\*\.json/);
  assert.match(SVG_DESC, /pnpm publish/);
  assert.doesNotMatch(SVG_DESC, /(?<!p)npm publish/, "no bare npm publish in SVG_DESC");
  const html = readFileSync(join(HERE, "index.html"), "utf8");
  assert.match(html, /apps\/docs · dogfooded static export \+ @bdesign \/r registry/);
  assert.match(html, /Changesets →\s+pnpm publish/);
  assert.doesNotMatch(html, /(?<!p)npm publish/, "no bare npm publish in the page");
});

test("role colours meet their contrast floors and shade top-lightest in both themes", () => {
  for (const theme of ["light", "dark"]) {
    const t = TOKENS[theme];
    assert.ok(contrast(t.ink, t.surface) >= 7, `${theme} value text`);
    assert.ok(contrast(t.name, t.surface) >= 4.5, `${theme} name text on the page`);
    assert.ok(contrast(t.file, t.top) >= 4.5, `${theme} file name on a top face`);
    assert.ok(contrast(t.accent, t.surface) >= 4.5, `${theme} accent`);
    assert.ok(contrast(t.edge, t.surface) >= 1.8, `${theme} edge lines`);
    assert.ok(contrast(t.etch, t.surface) >= 1.3, `${theme} etch detail`);
    assert.ok(luminance(t.top) > luminance(t.left), `${theme} top lighter than left`);
    assert.ok(luminance(t.left) > luminance(t.right), `${theme} left lighter than right`);
    // light: faces are tinted darker than the page; dark: faces are lifted lighter than the page
    const step = luminance(t.right) - luminance(t.surface);
    assert.ok(theme === "dark" ? step > 0 : step < 0, `${theme} faces step away from the page`);
    // accent text on its own face mix keeps a readable edge
    assert.ok(contrast(t.accent, t.top) >= 3, `${theme} accent stroke on top face`);
  }
});

test("tokens come from DESIGN.md", () => {
  // Literal token roles must be DESIGN.md values; face tones and line tones are derived mixes,
  // checked by the contrast and top-lightest assertions above.
  const literal = ["page", "surface", "ink", "accent", "name", "file"];
  const derived = ["top", "left", "right", "edge", "etch"];
  for (const theme of ["light", "dark"]) {
    for (const key of literal) {
      assert.ok(YAML.includes(TOKENS[theme][key]), `${theme}.${key} = ${TOKENS[theme][key]}`);
    }
    for (const key of derived) {
      assert.match(TOKENS[theme][key], /^#[0-9a-f]{6}$/);
    }
  }
});

test("index.html is self-contained, theme-aware, motion-aware and fresh", () => {
  const html = readFileSync(join(HERE, "index.html"), "utf8");
  assert.match(html, /<meta name="color-scheme" content="light dark"/);
  assert.match(html, /prefers-reduced-motion: reduce/);
  assert.match(html, /data-theme-choice="auto"/);
  assert.match(html, /data-theme-choice="light"/);
  assert.match(html, /data-theme-choice="dark"/);
  assert.match(html, /id="play" hidden/);
  assert.ok(html.includes(SVG_DESC), "the drawing's description is in the page");
  assert.match(html, /function svgForFrame\(/);
  assert.doesNotMatch(html, /import\s.*from\s+["']\.\//, "no external module imports");
  const withoutXmlns = html.replaceAll('xmlns="http://www.w3.org/2000/svg"', "");
  assert.doesNotMatch(withoutXmlns, /https?:\/\//, "no network references");
  // the page's token snapshot is a snapshot of DESIGN.md
  const root = html.slice(html.indexOf(":root {"), html.indexOf("}", html.indexOf(":root {")));
  const hexes = [...new Set(root.match(/#[0-9a-f]{6}/g) || [])];
  assert.ok(hexes.length >= 10, "snapshot has light and dark values");
  for (const hex of hexes) assert.ok(YAML.includes(hex), `${hex} is in DESIGN.md token blocks`);
  // index.html is not stale: rebuilding from sources gives the committed bytes
  execFileSync(process.execPath, [join(HERE, "build-page.mjs"), "--check"], { stdio: "pipe" });
});

test("exports: PNG stills, standalone SVG and MP4 loops match the spec", () => {
  const dims = (file) => {
    const b = readFileSync(join(EXPORTS, file));
    assert.equal(b.subarray(1, 4).toString(), "PNG");
    return [b.readUInt32BE(16), b.readUInt32BE(20)];
  };
  assert.deepEqual(dims("bdesign-architecture-light.png"), [WIDTH, HEIGHT]);
  assert.deepEqual(dims("bdesign-architecture-dark.png"), [WIDTH, HEIGHT]);
  assert.deepEqual(dims("bdesign-architecture-light@2x.png"), [WIDTH * 2, HEIGHT * 2]);
  assert.deepEqual(dims("bdesign-architecture-dark@2x.png"), [WIDTH * 2, HEIGHT * 2]);
  const gifDims = (file) => {
    const b = readFileSync(join(EXPORTS, file));
    assert.equal(b.subarray(0, 6).toString(), "GIF89a");
    return [b.readUInt16LE(6), b.readUInt16LE(8)];
  };
  assert.deepEqual(gifDims("bdesign-architecture-loop-light.gif"), [960, 620]);
  assert.deepEqual(gifDims("bdesign-architecture-loop-dark.gif"), [960, 620]);
  const svg = readFileSync(join(EXPORTS, "bdesign-architecture.svg"), "utf8");
  assert.match(svg, /class="iso"/);
  assert.match(svg, /^<svg[^>]*role="img"/);
  assert.ok(svg.includes(SVG_DESC));
  assert.doesNotMatch(svg, /^<svg[^>]*data-theme=/, "standalone svg follows the system scheme");
  assert.equal(svg.trim(), svgForFrame(HOLD_TIME).trim(), "exported svg is the hold frame");

  for (const theme of ["light", "dark"]) {
    const mp4 = join(EXPORTS, `bdesign-architecture-${theme}.mp4`);
    assert.ok(existsSync(mp4), `missing ${theme} mp4`);
    const probe = JSON.parse(
      execFileSync(FFPROBE, [
        "-v",
        "error",
        "-select_streams",
        "v:0",
        "-count_frames",
        "-show_entries",
        "stream=codec_name,width,height,pix_fmt,r_frame_rate,nb_read_frames:format=duration",
        "-of",
        "json",
        mp4,
      ]).toString(),
    );
    const s = probe.streams[0];
    assert.equal(s.codec_name, "h264");
    assert.equal(s.width, WIDTH);
    assert.equal(s.height, 1080);
    assert.equal(s.pix_fmt, "yuv420p");
    assert.equal(s.r_frame_rate, "30/1");
    assert.equal(Number(s.nb_read_frames), DURATION * FPS);
    assert.ok(Math.abs(Number(probe.format.duration) - DURATION) <= 0.02);
    // first and last frames are the same idle drawing (loop), and the middle differs
    const gray = (n) =>
      execFileSync(FFMPEG, [
        "-v",
        "error",
        "-i",
        mp4,
        "-vf",
        `select=eq(n\\,${n}),scale=180:135`,
        "-fps_mode",
        "passthrough",
        "-frames:v",
        "1",
        "-f",
        "rawvideo",
        "-pix_fmt",
        "gray",
        "-",
      ]);
    const mad = (a, b) => a.reduce((sum, v, i) => sum + Math.abs(v - b[i]), 0) / a.length;
    const f0 = gray(0);
    const f90 = gray(90);
    const f170 = gray(170);
    const f299 = gray(299);
    assert.ok(mad(f0, f299) <= 0.6, `${theme} loop seam`);
    assert.ok(mad(f0, f90) > 0.3, `${theme} animates before the hold`);
    assert.ok(mad(f0, f170) > 0.3, `${theme} hold state differs from idle`);
    const gifProbe = JSON.parse(
      execFileSync(FFPROBE, [
        "-v",
        "error",
        "-count_frames",
        "-show_entries",
        "stream=width,height,nb_read_frames:format=duration",
        "-of",
        "json",
        join(EXPORTS, `bdesign-architecture-loop-${theme}.gif`),
      ]).toString(),
    );
    assert.equal(Number(gifProbe.streams[0].width), 960);
    assert.equal(Number(gifProbe.streams[0].height), 620);
    assert.equal(Number(gifProbe.streams[0].nb_read_frames), 125);
    assert.ok(Math.abs(Number(gifProbe.format.duration) - DURATION) <= 0.02);
  }
  assert.ok(statSync(join(HERE, "index.html")).size > 40000, "bundle is inlined");
});
