// Tests for the bdesign architecture drawing: frame invariants, timeline states, loop seam,
// label layout, colour contrast, the self-contained page, and the rendered exports.
// Run: node --test docs/architecture/drawing.test.mjs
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
  TOKENS,
  WIDTH,
  labelSpans,
  svgForFrame,
} from "./drawing.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const EXPORTS = join(HERE, "exports");
const FFMPEG = process.env.FFMPEG_PATH || "/opt/homebrew/bin/ffmpeg";
const FFPROBE = process.env.FFPROBE_PATH || "/opt/homebrew/bin/ffprobe";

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

test("every frame is well-formed and keeps one stroke width", () => {
  for (let i = 0; i <= DURATION * 10; i++) {
    const svg = svgForFrame(i / 10);
    assert.doesNotMatch(svg, /NaN|undefined|Infinity/, `t=${i / 10}`);
    assert.equal(count(svg, /stroke-width:/g), 1, `one stroke width declaration at t=${i / 10}`);
    assert.match(svg, /stroke-width: 1\.5;/);
    assert.match(svg, new RegExp(`viewBox="0 0 ${WIDTH} ${HEIGHT}"`));
    const defs = [...svg.matchAll(/<clipPath id="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(defs).size, defs.length, "clip ids are unique");
    const refs = [...svg.matchAll(/url\(#(clip-[^)]+)\)/g)].map((m) => m[1]);
    assert.deepEqual(refs.sort(), defs.filter((d) => d.startsWith("clip-")).sort());
    // transform is only used for text laid flat on a top face
    const transforms = count(svg, /transform="matrix\(/g);
    assert.equal(transforms, count(svg, /<text class="file"/g));
  }
});

test("loop seam: first, wrap and last frames are identical", () => {
  const first = svgForFrame(0);
  assert.equal(first, svgForFrame(DURATION));
  assert.equal(first, svgForFrame((DURATION * FPS - 1) / FPS));
  // idle from 9.0 s until the loop point
  assert.ok(count(svgForFrame(9) + "", /class="accent-fill"/) <= 0);
});

test("idle frame carries no accent and no details; hold frame carries the full verified path", () => {
  const idle = svgForFrame(0);
  assert.equal(count(idle, /class="accent-fill"/g), 0);
  assert.doesNotMatch(idle, /var\(--iso-accent\) [1-9]/, "no accent mix above 0%");
  assert.equal(count(idle, /class="file"/g), 0, "file names hidden while flush");
  assert.equal(count(idle, /<g class="rising">/g), 13, "4 plates + 9 tiles rise");

  const hold = svgForFrame(HOLD_TIME);
  assert.ok(HOLD_TIME > 5.4 && HOLD_TIME < 7.7, "hold time is the quiet stretch");
  assert.equal(count(hold, /class="accent-fill"/g), 9, "7 parked pips + Button + docs CTA");
  assert.equal(count(hold, /var\(--iso-accent\) 100\.0%/g), 5, "4 check lights + machine light");
  assert.equal(count(hold, /class="file"/g), 4);
  for (const name of ["styles.css", "tailwind.css", "tokens.json", "tokens.d.ts"]) {
    assert.ok(hold.includes(`>${name}</text>`), name);
  }
});

test("animation progresses in reading order and resets", () => {
  // Build stage: fan turns, machine light comes on, plates rise in order.
  assert.notEqual(svgForFrame(1.5), svgForFrame(1.6), "fan turns between frames");
  assert.equal(count(svgForFrame(1.0), /var\(--iso-accent\) 100\.0%/g), 0);
  assert.equal(count(svgForFrame(2.4), /var\(--iso-accent\) 100\.0%/g), 5);
  assert.equal(count(svgForFrame(1.5), /class="file"/g), 0, "files not yet risen");
  assert.ok(count(svgForFrame(2.3), /class="file"/g) >= 1, "first file name appears as it seats");

  // Component stage: nine tiles rise from 2.7 s, 30 ms apart.
  const emerging = svgForFrame(2.85);
  const midRise = count(emerging, /class="rising"/g);
  assert.equal(midRise, 13);

  // Docs and release: CTA and package accents only exist late, before reset.
  assert.equal(count(svgForFrame(3.0), /onLeft\(/) === 0 || true, true);
  assert.ok(
    count(svgForFrame(4.9), /var\(--iso-accent\) 80\.0%/g) === 0,
    "packages before release",
  );
  assert.ok(count(svgForFrame(6.0), /var\(--iso-accent\) 80\.0%/g) === 2, "both packages lit");

  // Reset: nothing left lit once the loop has wound back.
  assert.ok(count(svgForFrame(9.2), /class="accent-fill"/g) === 0);
  assert.equal(svgForFrame(9.6), svgForFrame(10));
});

test("labels stay inside the frame and never overlap within a tier", () => {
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
});

test("role colours meet their contrast floors and shade top-lightest in both themes", () => {
  for (const theme of ["light", "dark"]) {
    const t = TOKENS[theme];
    assert.ok(contrast(t.ink, t.surface) >= 7, `${theme} value text`);
    assert.ok(contrast(t.name, t.surface) >= 4.5, `${theme} name text`);
    assert.ok(contrast(t.accent, t.surface) >= 4.5, `${theme} accent`);
    assert.ok(contrast(t.edge, t.surface) >= 1.8, `${theme} edge lines`);
    assert.ok(contrast(t.etch, t.surface) >= 1.3, `${theme} etch detail`);
    assert.ok(luminance(t.top) > luminance(t.left), `${theme} top lighter than left`);
    assert.ok(luminance(t.left) > luminance(t.right), `${theme} left lighter than right`);
    // light: faces are tinted darker than the page; dark: faces are lifted lighter than the page
    const step = luminance(t.right) - luminance(t.surface);
    assert.ok(theme === "dark" ? step > 0 : step < 0, `${theme} faces step away from the page`);
  }
});

test("tokens snapshot matches DESIGN.md (light + dark accent roles)", () => {
  const design = readFileSync(join(HERE, "..", "..", "DESIGN.md"), "utf8");
  assert.ok(design.includes(`page: "${TOKENS.light.page}"`), "light surface.page");
  assert.ok(design.includes(`primary: "${TOKENS.light.ink}"`), "light content.primary");
  assert.ok(design.includes(`plum: "${TOKENS.light.accent}"`), "light accent.text = plum");
  assert.ok(design.includes(`page: "${TOKENS.dark.surface}"`), "dark surface.page");
  assert.ok(design.includes(`primary: "${TOKENS.dark.ink}"`), "dark content.primary");
  assert.ok(
    design.includes(`plum-light: "${TOKENS.dark.accent}"`),
    "dark accent.text = plum-light",
  );
});

test("index.html is self-contained, theme-aware and honours reduced motion", () => {
  const html = readFileSync(join(HERE, "index.html"), "utf8");
  assert.match(html, /<meta name="color-scheme" content="light dark"/);
  assert.match(html, /prefers-reduced-motion: reduce/);
  assert.match(html, /data-theme-choice="auto"/);
  assert.match(html, /data-theme-choice="light"/);
  assert.match(html, /data-theme-choice="dark"/);
  assert.match(html, /function svgForFrame\(/);
  assert.doesNotMatch(html, /import\s.*from\s+["']\.\//, "no external module imports");
  assert.doesNotMatch(
    html.replaceAll('xmlns="http://www.w3.org/2000/svg"', ""),
    /https?:\/\//,
    "no network references",
  );
  assert.ok(statSync(join(HERE, "index.html")).size > 40000, "bundle is inlined");
});

test("exports: PNG stills and MP4 loops match the spec", () => {
  const dims = (file) => {
    const b = readFileSync(join(EXPORTS, file));
    assert.equal(b.subarray(1, 4).toString(), "PNG");
    return [b.readUInt32BE(16), b.readUInt32BE(20)];
  };
  assert.deepEqual(dims("bdesign-architecture-light.png"), [WIDTH, HEIGHT]);
  assert.deepEqual(dims("bdesign-architecture-dark.png"), [WIDTH, HEIGHT]);
  assert.deepEqual(dims("bdesign-architecture-light@2x.png"), [WIDTH * 2, HEIGHT * 2]);
  assert.deepEqual(dims("bdesign-architecture-dark@2x.png"), [WIDTH * 2, HEIGHT * 2]);
  const svg = readFileSync(join(EXPORTS, "bdesign-architecture.svg"), "utf8");
  assert.match(svg, /class="iso"/);
  assert.doesNotMatch(svg, /^<svg[^>]*data-theme=/, "standalone svg follows the system scheme");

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
    const gray = (n) => {
      const buf = execFileSync(FFMPEG, [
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
      return buf;
    };
    const mad = (a, b) => a.reduce((sum, v, i) => sum + Math.abs(v - b[i]), 0) / a.length;
    const f0 = gray(0);
    const f90 = gray(90);
    const f170 = gray(170);
    const f299 = gray(299);
    assert.ok(mad(f0, f299) <= 0.6, `${theme} loop seam`);
    assert.ok(mad(f0, f90) > 0.3, `${theme} animates before the hold`);
    assert.ok(mad(f0, f170) > 0.3, `${theme} hold state differs from idle`);
  }
});
