// bdesign — architecture diagram, drawn as an isometric technical drawing (SVG).
//
// Every point comes from k.iso(x, y, z) via the bundled kernel in ./isometric.mjs.
// svgForFrame(t) is a pure function of time t in seconds, 0 <= t <= 10 (one seamless loop).
// Colours are a snapshot of bdesign's DESIGN.md roles (light + dark).
import { createIso, depthSort, fit } from "./isometric.mjs";

export const WIDTH = 1440;
export const PADDING = 44;
export const LABEL_ROW = 96;
export const DURATION = 10;
export const FPS = 30;
export const HOLD_TIME = 5.7; // a moment in the loop where every part is at its final state

export const TOKENS = {
  light: {
    page: "#fafdfd",
    surface: "#f8fafa",
    ink: "#191c1d",
    accent: "#8c4382",
    top: "#f8fafa",
    left: "#f1f2f2",
    right: "#e8eaea",
    edge: "#b1b3b3",
    etch: "#d4d6d6",
    name: "#697274", // content.tertiary (on the page)
    file: "#697274", // content.tertiary (on a top face)
  },
  dark: {
    page: "#101415",
    surface: "#101415",
    ink: "#e1e3e3",
    accent: "#ffabee",
    top: "#323536", // raised-highest: lightest face
    left: "#272b2b", // raised-high
    right: "#1d2021", // raised
    edge: "#747778",
    etch: "#4a4e4f",
    name: "#8d9698", // content.tertiary (on the page)
    file: "#bfc8ca", // content.secondary: content.tertiary drops below AA on raised faces
  },
};

/* ---------------------------------------------------------------------------------------------
 * Parts (world units). x runs to the lower right, y to the lower left, z up.
 * ------------------------------------------------------------------------------------------- */
const doc = { x: 0, y: 0, z: 0, w: 46, d: 36, h: 4, r: 2 }; // DESIGN.md — single source of truth
const mach = { x: 56, y: 4, z: 0, w: 24, d: 26, h: 18, r: 2 }; // tokens · build.mjs
const tray = { x: 86.5, y: -1.5, z: 0, w: 25, d: 33, h: 1.6, r: 1 }; // output tray under the generated files
const TRAY_TOP = tray.z + tray.h;
const PLATE_NAMES = ["styles.css", "tailwind.css", "tokens.json", "tokens.d.ts"];
const plates = PLATE_NAMES.map((name, i) => ({
  name,
  box: { x: 88, y: i * 8, z: TRAY_TOP, w: 22, d: 6, h: 1.8, r: 0.6 },
}));
const kioskBase = { x: 2, y: 50, z: 0, w: 12, d: 12, h: 3, r: 1 };
const kioskMast = { x: 5, y: 53, z: 3, w: 6, d: 6, h: 20, r: 1 };
const kioskPost = { x: 7.2, y: 55.2, z: 23, w: 1.6, d: 1.6, h: 3.4, r: 0.8 }; // check.mjs
const shelf = { x: 122, y: 2, z: 0, w: 66, d: 36, h: 3, r: 2 }; // bdesign-react platform
const SHELF_TOP = shelf.z + shelf.h;
const colX = [128, 146.75, 165.5];
const rowY = [5, 15.5, 26];
// Reading order: left to right, top row before bottom row.
const tileOrder = ["button", "card", "dialog", "field", "text", "tabs", "badge", "chip", "avatar"];
const tiles = {
  button: { x: colX[0], y: rowY[0], z: SHELF_TOP, w: 16.5, d: 9, h: 4.5, r: 1.4 },
  card: { x: colX[1], y: rowY[0], z: SHELF_TOP, w: 16.5, d: 9, h: 7.5, r: 1.2 },
  dialog: { x: colX[2], y: rowY[0], z: SHELF_TOP, w: 16.5, d: 9, h: 10.5, r: 1.5 },
  field: { x: colX[0], y: rowY[1], z: SHELF_TOP, w: 16.5, d: 9, h: 5.5, r: 1.2 },
  text: { x: colX[1], y: rowY[1], z: SHELF_TOP, w: 16.5, d: 9, h: 3.4, r: 1.2 },
  tabs: { x: colX[2], y: rowY[1], z: SHELF_TOP, w: 16.5, d: 9, h: 4.8, r: 1.2 },
  badge: { x: 130, y: 27.5, z: SHELF_TOP, w: 12.5, d: 6, h: 3.8, r: 2.0 },
  chip: { x: colX[1], y: rowY[2], z: SHELF_TOP, w: 16.5, d: 9, h: 3.8, r: 1.2 },
  avatar: { x: 169.6, y: 26.1, z: SHELF_TOP, w: 8.8, d: 8.8, h: 5.2, r: 4.4 }, // cylinder via r = w/2
};
const changesets = { x: 128, y: -22, z: 0, w: 12, d: 12, h: 5.5, r: 1.2 };
const pkgA = { x: 150, y: -22, z: 0, w: 11, d: 9, h: 2.8, r: 0.8 };
const pkgB = { x: 150, y: -11, z: 0, w: 11, d: 9, h: 2.8, r: 0.8 };
const docs = { x: 200, y: 2, z: 0, w: 44, d: 34, h: 22, r: 1.5 }; // apps/docs

const allBoxes = [
  doc,
  mach,
  tray,
  ...plates.map((p) => p.box),
  kioskBase,
  kioskMast,
  kioskPost,
  shelf,
  ...tileOrder.map((n) => tiles[n]),
  changesets,
  pkgA,
  pkgB,
  docs,
];

/* ---------------------------------------------------------------------------------------------
 * Frame and projection: fit() over every box at its raised position, plus a band above for labels.
 * ------------------------------------------------------------------------------------------- */
const frame = fit(allBoxes, { width: WIDTH, pad: PADDING });
export const HEIGHT = frame.height + LABEL_ROW;
const k = createIso({ scale: frame.scale, origin: [frame.origin[0], frame.origin[1] + LABEL_ROW] });

/* ---------------------------------------------------------------------------------------------
 * Timing (seconds inside the 10 s loop).
 * ------------------------------------------------------------------------------------------- */
const T = {
  pipSource: [0.5, 1.0], // DESIGN.md → build machine
  fan: [1.0, 2.4],
  machineLight: 1.15,
  pipBuild: [1.3, 1.7], // machine → generated files
  platesRise: 1.6,
  plateStagger: 0.03,
  plateDur: 0.4,
  tetherPip: [1.5, 2.3], // check.mjs → bus
  kioskLights: [1.75, 1.9, 2.05, 2.2], // lint · contrast · parity · freshness
  pipBus: [2.4, 2.7], // files → react shelf
  tilesRise: 2.7,
  tileStagger: 0.03,
  tileDur: 0.4,
  pipDocs: [3.5, 3.9], // shelf → docs
  docsHeading: 3.85,
  docsLine1: 4.0,
  docsLine2: 4.12,
  docsCard: 4.25,
  docsButton: 4.4,
  docsPages: 4.5,
  pipRelease: [4.65, 5.0], // shelf → Changesets
  pipPkgA: [5.05, 5.32],
  pipPkgB: [5.08, 5.35],
  packagesOn: 5.35,
  reset: 7.7,
  tilesSink: 7.9,
  tileSinkStagger: 0.03,
  tileSinkDur: 0.32,
  platesSink: 8.58,
  plateSinkStagger: 0.03,
  plateSinkDur: 0.32,
};

const TONE_FADE = 0.3; // seconds for a light or accent tone to fade in or out
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => {
  const v = clamp01(x);
  return v * v * (3 - 2 * v);
};
const ramp = (t, t0, dur) => smooth((t - t0) / dur);
// On during [t0, t1): fades in over fadeIn, fades out over fadeOut from t1.
const win = (t, t0, t1, fadeIn, fadeOut) => ramp(t, t0, fadeIn) * (1 - ramp(t, t1, fadeOut));
const mix = (a, pct, b) => `color-mix(in oklab, ${a} ${pct.toFixed(1)}%, ${b})`;

/** Seat of each generated plate (reading order), 0 flush in the tray .. 1 risen. */
export function plateSeats(t) {
  return plates.map(
    (_, i) =>
      ramp(t, T.platesRise + i * T.plateStagger, T.plateDur) *
      (1 - ramp(t, T.platesSink + i * T.plateSinkStagger, T.plateSinkDur)),
  );
}

/** Seat of each component tile in reading order, 0 flush in its slot .. 1 risen. */
export function tileSeats(t) {
  return tileOrder.map(
    (_, i) =>
      ramp(t, T.tilesRise + i * T.tileStagger, T.tileDur) *
      (1 - ramp(t, T.tilesSink + (tileOrder.length - 1 - i) * T.tileSinkStagger, T.tileSinkDur)),
  );
}

/* ---------------------------------------------------------------------------------------------
 * Painting helpers.
 * ------------------------------------------------------------------------------------------- */
const P = (cls, d, extra = "") => `<path class="${cls}" d="${d}"${extra}/>`;
const solid = (f, extra = "") =>
  P("left", f.left) + P("right", f.right) + P("edges", f.edges) + P("top", f.top) + extra;
const topQuad = (x, y, w, d, z) => k.quad(x, y, w, d, z);
const fillEtch = (q) => P("etch-fill", q);
const outlineEtch = (q) => P("etch", q);
const A = (q, extra = "") => P("accent-fill", q, extra);
const line = (x1, y1, z1, x2, y2, z2, cls = "etch") =>
  P(cls, k.seg(k.iso(x1, y1, z1), k.iso(x2, y2, z2)));
const onLeft = (y, x0, x1, z0, z1) =>
  k.face([
    [x0, y, z1],
    [x1, y, z1],
    [x1, y, z0],
    [x0, y, z0],
  ]);
const onRight = (x, y0, y1, z0, z1) =>
  k.face([
    [x, y0, z1],
    [x, y1, z1],
    [x, y1, z0],
    [x, y0, z0],
  ]);
// Opacity wrapper: omit the group entirely at 0 so the idle frame carries no accent or detail.
const fade = (o, body) => (o > 0.002 ? `<g opacity="${o.toFixed(3)}">${body}</g>` : "");

/* ---------------------------------------------------------------------------------------------
 * Ground connectors and moving flow pips (drawn before the solids so the solids hide their ends).
 * ------------------------------------------------------------------------------------------- */
const ZC = 0.35;
const cable = (pts, cls = "cable") =>
  P(
    cls,
    k.pathOf(
      pts.map(([x, y]) => k.iso(x, y, ZC)),
      false,
    ),
  );

const ROUTES = {
  source: [
    [46, 20],
    [51.5, 20],
    [51.5, 16],
    [56, 16],
  ],
  build: [
    [80, 18],
    [86, 18],
    [86, 11.25],
    [88, 11.25],
  ],
  bus: [
    [110, 19.25],
    [122, 19.25],
  ],
  docs: [
    [188, 19],
    [194, 19],
    [194, 18],
    [200, 18],
  ],
  release: [
    [134, 2],
    [134, -10],
  ],
  pkgA: [
    [140, -16],
    [145, -16],
    [145, -17.5],
    [150, -17.5],
  ],
  pkgB: [
    [140, -16],
    [145, -16],
    [145, -6.5],
    [150, -6.5],
  ],
  tether: [
    [14, 56],
    [114.5, 56],
    [114.5, 28.2],
  ],
};

/** Point at fraction u along a polyline of ground points (square turns in world space). */
function along(route, u) {
  const lens = [];
  let total = 0;
  for (let i = 1; i < route.length; i++) {
    const l = Math.hypot(route[i][0] - route[i - 1][0], route[i][1] - route[i - 1][1]);
    lens.push(l);
    total += l;
  }
  let d = clamp01(u) * total;
  for (let i = 0; i < lens.length; i++) {
    if (d <= lens[i] || i === lens.length - 1) {
      const [ax, ay] = route[i];
      const [bx, by] = route[i + 1];
      const f = lens[i] ? clamp01(d / lens[i]) : 1;
      return [ax + (bx - ax) * f, ay + (by - ay) * f];
    }
    d -= lens[i];
  }
  return route[route.length - 1];
}

const pipAt = ([x, y]) => A(topQuad(x - 0.9, y - 0.9, 1.8, 1.8, 0.4));

// Flow markers: while travelling, a pip slides from its source to its destination along the
// connector; once delivered it parks mid-route as a flow marker until the reset.
const PIPS = [
  { route: "source", span: T.pipSource, park: 0.45 },
  { route: "build", span: T.pipBuild, park: 0.55 },
  { route: "bus", span: T.pipBus, park: 0.68 },
  { route: "docs", span: T.pipDocs, park: 0.42 },
  { route: "release", span: T.pipRelease, park: 0.5 },
  { route: "pkgA", span: T.pipPkgA, park: 0.6 },
  { route: "pkgB", span: T.pipPkgB, park: 0.55 },
  { route: "tether", span: T.tetherPip, park: null }, // the check signal passes through and is gone
];

function pipsAt(t) {
  if (t >= T.reset) return "";
  let out = "";
  for (const pip of PIPS) {
    const [t0, t1] = pip.span;
    const route = ROUTES[pip.route];
    if (t < t0) continue;
    if (t < t1) {
      out += pipAt(along(route, smooth((t - t0) / (t1 - t0))));
    } else if (pip.park !== null) {
      out += pipAt(along(route, pip.park));
    }
  }
  return out;
}

function connectorsAt() {
  return [
    cable(ROUTES.source),
    cable([
      [80, 18],
      [86, 18],
    ]),
    cable([
      [86, 3.25],
      [86, 27.25],
    ]),
    ...[3.25, 11.25, 19.25, 27.25].flatMap((y) => [
      cable([
        [86, y],
        [88, y],
      ]),
      cable([
        [110, y],
        [114.5, y],
      ]),
    ]),
    cable([
      [114.5, 3.25],
      [114.5, 27.25],
    ]),
    cable([
      [114.5, 19.25],
      [122, 19.25],
    ]),
    cable(ROUTES.tether, "cable cable-dash"),
    cable(ROUTES.docs),
    cable(ROUTES.release),
    cable([
      [145, -16],
      [145, -17.5],
      [150, -17.5],
    ]),
    cable([
      [145, -16],
      [145, -6.5],
      [150, -6.5],
    ]),
  ].join("\n");
}

/* ---------------------------------------------------------------------------------------------
 * Rising parts: a part rises out of the surface under it (k.rising) and sinks back on reset.
 * ------------------------------------------------------------------------------------------- */
const DEFS = [];

function rising(id, box, seat, detail = "") {
  const p = k.rising(box);
  DEFS.push(`<clipPath id="${id}"><path d="${p.silhouette}"/></clipPath>`);
  const sunk = 1 - clamp01(seat);
  const flush = sunk > 0.999;
  const reveal = clamp01((seat - 0.55) / 0.35); // details and names appear as the part seats
  const faces = flush
    ? P("top", p.top)
    : P("left", p.left) + P("right", p.right) + P("edges", p.edges) + P("top", p.top);
  const details = reveal > 0.002 ? `<g opacity="${reveal.toFixed(3)}">${detail}</g>` : "";
  return (
    `<g class="rising">` +
    `<g clip-path="url(#${id})"><g transform="translate(0 ${(p.drop * sunk).toFixed(2)})">${faces}${details}</g></g>` +
    P("edges", p.base) +
    `</g>`
  );
}

/* ---------------------------------------------------------------------------------------------
 * Static solids with details that depend on time.
 * ------------------------------------------------------------------------------------------- */
function docItem() {
  const f = k.slab(doc);
  const z = doc.z + doc.h;
  const detail = [
    fillEtch(topQuad(5, 6.5, 20, 2.6, z)),
    fillEtch(topQuad(5, 11.2, 12.5, 1.1, z)),
    outlineEtch(topQuad(35.5, 6.5, 6.5, 2.6, z)),
    fillEtch(topQuad(5, 16.4, 30, 1.0, z)),
    fillEtch(topQuad(5, 19.0, 34, 1.0, z)),
    fillEtch(topQuad(5, 21.6, 26, 1.0, z)),
    fillEtch(topQuad(5, 24.2, 32, 1.0, z)),
    fillEtch(topQuad(5, 26.8, 22, 1.0, z)),
    fillEtch(topQuad(5, 29.4, 15, 1.0, z)),
    outlineEtch(topQuad(35.5, 16.4, 6.2, 2.4, z)),
    outlineEtch(topQuad(35.5, 20.0, 6.2, 2.4, z)),
    outlineEtch(topQuad(35.5, 23.6, 6.2, 2.4, z)),
    ...[6, 23, 40].map((x) => line(x, 36, 1.1, x, 36, 2.9)),
  ].join("");
  return { box: doc, svg: solid(f, detail) };
}

function machineItem(t) {
  const f = k.slab(mach);
  const domY = mach.y + mach.d; // 30
  const domX = mach.x + mach.w; // 80
  const vents = [3, 9.4]
    .flatMap((z0) =>
      Array.from({ length: 8 }, (_, i) => {
        const x = 60 + i * 2.2;
        return line(x, domY, z0, x, domY, z0 + (z0 < 5 ? 5 : 3.2));
      }),
    )
    .join("");
  // The fan turns while the tokens build runs; two full turns land back on the static drawing.
  const theta = 2 * Math.PI * 2 * smooth((t - T.fan[0]) / (T.fan[1] - T.fan[0]));
  const cx = domX;
  const cy = 16;
  const cz = 9;
  const r = 4.8;
  const spoke = (phi) =>
    line(
      cx,
      cy - r * Math.cos(phi),
      cz - r * Math.sin(phi),
      cx,
      cy + r * Math.cos(phi),
      cz + r * Math.sin(phi),
    );
  const light = win(t, T.machineLight, T.reset, TONE_FADE, TONE_FADE);
  const detail = [
    vents,
    outlineEtch(onLeft(domY, 60, 72, 14.4, 16.8)),
    P("etch", k.ring("x", [domX, cy, cz], 5.0)),
    P("etch", k.ring("x", [domX, cy, cz], 1.7)),
    spoke(theta),
    spoke(theta + Math.PI / 2),
    line(domX, 8, 2.4, domX, 24, 2.4),
    outlineEtch(topQuad(60, 9, 16, 12, 18)),
    fillEtch(topQuad(62.4, 11.4, 4.6, 3.0, 18)),
    outlineEtch(topQuad(69.2, 11.4, 4.6, 3.0, 18)),
    line(62.4, 16.6, 18, 74.6, 16.6, 18),
    line(62.4, 18.6, 18, 70, 18.6, 18),
    P(
      "light",
      onLeft(domY, 73.5, 76.5, 14.6, 17.0),
      ` style="fill:${mix("var(--iso-accent)", light * 100, "var(--iso-etch)")}"`,
    ),
  ].join("");
  return { box: mach, svg: solid(f, detail) };
}

function trayItem() {
  const f = k.slab(tray);
  return { box: tray, svg: solid(f) };
}

function plateItem(t, i) {
  const { box, name } = plates[i];
  const seat = plateSeats(t)[i];
  const z = box.z + box.h;
  const text = `<text class="file" font-size="2.2" transform="${k.onPlane("top", [box.x + 2.0, box.y + 4.1, z])}">${name}</text>`;
  const detail = P("etch", k.quad(box.x + box.w - 2.8, box.y + 1.8, 1.0, 2.4, z)) + text;
  return { box, svg: rising(`clip-plate-${i}`, box, seat, detail) };
}

function kioskItems(t) {
  const base = k.slab(kioskBase);
  const baseDetail = outlineEtch(topQuad(3.6, 51.6, 8.8, 8.8, 3));
  const mast = k.slab(kioskMast);
  const domY = kioskMast.y + kioskMast.d; // 59
  const domX = kioskMast.x + kioskMast.w; // 11
  const lights = [5.15, 6.65, 8.15, 9.65]
    .map((x, i) => {
      const on = win(t, T.kioskLights[i], T.reset, TONE_FADE, TONE_FADE);
      return P(
        "light",
        onLeft(domY, x, x + 1.2, 16.4, 18.6),
        ` style="fill:${mix("var(--iso-accent)", on * 100, "var(--iso-etch)")}"`,
      );
    })
    .join("");
  const detail = [
    lights,
    outlineEtch(onLeft(domY, 6, 10, 8.5, 12.5)),
    line(6.8, domY, 11.2, 9.2, domY, 11.2),
    line(6.8, domY, 9.8, 8.4, domY, 9.8),
    P("etch", k.ring("x", [domX, 56, 10], 2.8)),
    line(6, domY, 14.6, 10, domY, 14.6),
  ].join("");
  return [
    { box: kioskBase, svg: solid(base, baseDetail) },
    { box: kioskMast, svg: solid(mast, detail) },
    { box: kioskPost, svg: solid(k.slab(kioskPost)) },
  ];
}

function shelfItem() {
  const f = k.slab(shelf);
  const domY = shelf.y + shelf.d; // 38
  const domX = shelf.x + shelf.w; // 188
  const detail = [
    line(128, domY, 2.0, 151, domY, 2.0),
    ...[170, 173.5, 177].map((x) => line(x, domY, 0.9, x, domY, 2.1)),
    line(domX, 8, 1.9, domX, 30, 1.9),
    line(domX, 8, 1.2, domX, 26, 1.2),
  ].join("");
  return { box: shelf, svg: solid(f, detail) };
}

function tileDetail(name, b) {
  const z = b.z + b.h;
  const domY = b.y + b.d;
  switch (name) {
    case "button":
      return P("accent-soft", topQuad(b.x + 3.5, b.y + 2.7, 9.5, 3.6, z));
    case "card":
      return [
        fillEtch(topQuad(b.x + 2.2, b.y + 1.9, 7.2, 1.4, z)),
        fillEtch(topQuad(b.x + 2.2, b.y + 4.4, 11.8, 0.9, z)),
        fillEtch(topQuad(b.x + 2.2, b.y + 6.6, 8.6, 0.9, z)),
        line(b.x + 2.2, domY, 6.2, b.x + 14.4, domY, 6.2),
      ].join("");
    case "dialog":
      return [
        fillEtch(topQuad(b.x + 2.2, b.y + 2.2, 6.5, 1.4, z)),
        line(b.x + 12.2, b.y + 2.2, z, b.x + 14.2, b.y + 4.2, z),
        line(b.x + 14.2, b.y + 2.2, z, b.x + 12.2, b.y + 4.2, z),
        outlineEtch(onLeft(domY, b.x + 2.3, b.x + 14.3, b.z + 2, b.z + b.h - 2.2)),
        line(b.x + 3.5, domY, b.z + 5.6, b.x + 11.5, domY, b.z + 5.6),
        line(b.x + 3.5, domY, b.z + 4.0, b.x + 8.5, domY, b.z + 4.0),
      ].join("");
    case "field":
      return [
        fillEtch(topQuad(b.x + 2.2, b.y + 1.7, 6, 0.9, z)),
        outlineEtch(topQuad(b.x + 2.2, b.y + 3.6, 12.4, 3.6, z)),
        line(b.x + 3.6, b.y + 4.8, z, b.x + 3.6, b.y + 6.2, z),
      ].join("");
    case "text":
      return [
        fillEtch(topQuad(b.x + 2.2, b.y + 2.1, 11.6, 0.9, z)),
        fillEtch(topQuad(b.x + 2.2, b.y + 4.4, 8.8, 0.9, z)),
        fillEtch(topQuad(b.x + 2.2, b.y + 6.7, 5.6, 0.9, z)),
      ].join("");
    case "tabs":
      return [
        outlineEtch(topQuad(b.x + 2.1, b.y + 1.6, 4.3, 2.7, z)),
        outlineEtch(topQuad(b.x + 7.0, b.y + 1.6, 4.3, 2.7, z)),
        outlineEtch(topQuad(b.x + 11.9, b.y + 1.6, 4.3, 2.7, z)),
        fillEtch(topQuad(b.x + 2.1, b.y + 5.0, 14.1, 0.8, z)),
      ].join("");
    case "badge":
      return [
        fillEtch(topQuad(b.x + 2.4, b.y + 2.1, 2.0, 1.5, z)),
        fillEtch(topQuad(b.x + 5.4, b.y + 2.3, 4.6, 1.0, z)),
      ].join("");
    case "chip":
      return [
        P("etch", k.ring("z", [b.x + 4.2, b.y + 4.5, z], 1.7)),
        fillEtch(topQuad(b.x + 7.0, b.y + 4.0, 6.4, 1.0, z)),
      ].join("");
    case "avatar":
      return P("etch", k.ring("z", [b.x + b.w / 2, b.y + b.d / 2, z], 2.3));
    default:
      return "";
  }
}

function tileItem(t, name, i) {
  const box = tiles[name];
  const seat = tileSeats(t)[i];
  return { box, svg: rising(`clip-tile-${name}`, box, seat, tileDetail(name, box)) };
}

function releaseItems(t) {
  const cf = k.slab(changesets);
  const z = changesets.z + changesets.h;
  const domY = changesets.y + changesets.d; // -10
  const cDetail = [
    fillEtch(topQuad(130, -20.2, 8, 1.0, z)),
    fillEtch(topQuad(130, -18.0, 6, 1.0, z)),
    fillEtch(topQuad(130, -15.8, 4.5, 1.0, z)),
    ...[130.5, 133.5, 136.5].map((x) => line(x, domY, 1.2, x, domY, 4.2)),
  ].join("");
  const out = [{ box: changesets, svg: solid(cf, cDetail) }];
  const on = win(t, T.packagesOn, T.reset, TONE_FADE, TONE_FADE);
  const strokeStyle = ` style="stroke:${mix("var(--iso-accent)", on * 80, "var(--iso-etch)")}"`;
  for (const pkg of [pkgA, pkgB]) {
    const f = k.slab(pkg);
    const pz = pkg.z + pkg.h;
    const detail = [
      P("etch", topQuad(pkg.x + 2, pkg.y + 2, 3.2, 3.2, pz), strokeStyle),
      P(
        "etch-fill",
        topQuad(pkg.x + 6.4, pkg.y + 2.4, 3.2, 0.8, pz),
        ` style="fill:${mix("var(--iso-accent)", on * 70, "var(--iso-etch)")}"`,
      ),
      P(
        "etch-fill",
        topQuad(pkg.x + 6.4, pkg.y + 4.3, 2.4, 0.8, pz),
        ` style="fill:${mix("var(--iso-accent)", on * 70, "var(--iso-etch)")}"`,
      ),
    ].join("");
    out.push({ box: pkg, svg: solid(f, detail) });
  }
  return out;
}

function docsItem(t) {
  const f = k.slab(docs);
  const domY = docs.y + docs.d; // 36 (left face)
  const domX = docs.x + docs.w; // 244 (right face)
  const z = docs.z + docs.h; // 22
  const o = (t0) => win(t, t0, T.reset, TONE_FADE, TONE_FADE);
  const detail = [
    outlineEtch(onLeft(domY, 204, 240, 5, 19)),
    line(204, domY, 16.4, 240, domY, 16.4),
    line(212, domY, 16.4, 212, domY, 5),
    ...[14.2, 12.2, 10.2, 8.2].map((zz) => line(205.6, domY, zz, 210, domY, zz)),
    fade(o(T.docsHeading), fillEtch(onLeft(domY, 215.5, 232, 13.2, 14.6))),
    fade(o(T.docsLine1), line(215.5, domY, 11.6, 236, domY, 11.6)),
    fade(o(T.docsLine2), line(215.5, domY, 10.2, 231, domY, 10.2)),
    fade(o(T.docsCard), outlineEtch(onLeft(domY, 215.5, 227.5, 6.2, 9.0))),
    fade(o(T.docsButton), P("accent-soft", onLeft(domY, 230.5, 237.5, 6.9, 9.1))),
    fade(
      o(T.docsPages),
      outlineEtch(onRight(domX, 8, 20, 5, 17)) +
        outlineEtch(onRight(domX, 10.5, 22.5, 6.5, 18.5)) +
        line(domX, 12, 15.2, domX, 18, 15.2) +
        line(domX, 12, 13.2, domX, 16.6, 13.2),
    ),
    ...Array.from({ length: 6 }, (_, i) => line(domX, 7 + i * 1.7, 1.4, domX, 7 + i * 1.7, 3.4)),
    fillEtch(topQuad(204, 6, 12, 1.4, z)),
    fillEtch(topQuad(204, 9, 20, 1.0, z)),
    fillEtch(topQuad(204, 11.4, 15, 1.0, z)),
  ].join("");
  return { box: docs, svg: solid(f, detail) };
}

/* ---------------------------------------------------------------------------------------------
 * Labels: straight vertical leaders to a row above; two tiers so no label collides.
 * ------------------------------------------------------------------------------------------- */
// `w` is the widest text line (name or value) measured in headless Chrome with the page font
// (macOS SF Pro) plus ~4 px of slack; the tests use it to prove no label or leader collides.
const LABELS = [
  { at: [12, 8, 4], name: "DESIGN.md", value: "single source of truth", tier: "A", w: 148 },
  { at: [62, 10, 18], name: "tokens · build.mjs", value: "CSS · JSON · d.ts", tier: "A", w: 120 },
  {
    at: [88.9, 4.5, TRAY_TOP + 1.8],
    name: "generated files",
    value: "never hand-edited",
    tier: "A",
    w: 128,
  },
  {
    at: [131.0, 13.4, SHELF_TOP + 4.5],
    name: "bdesign-react",
    value: "semantic components",
    tier: "A",
    w: 152,
  },
  {
    at: [212, 8, 22],
    name: "apps/docs · dogfooded",
    value: "static export · /r registry",
    tier: "A",
    w: 182,
  },
  {
    at: [8, 56, 23],
    name: "check.mjs",
    value: "lint · contrast · parity · freshness",
    tier: "B",
    w: 222,
  },
  {
    at: [139.2, -19.9, 5.5],
    name: "Changesets",
    value: "fixed group → pnpm publish",
    tier: "B",
    w: 200,
  },
];

function labelSvg() {
  return LABELS.map(({ at, name, value, tier }) => {
    const [ax, ay] = k.iso(...at);
    const ty = tier === "B" ? 20 : 60;
    const vy = tier === "B" ? 38 : 80;
    const leadTop = tier === "B" ? 42 : 84;
    const end = ax > 1150;
    const tx = ax + (end ? -8 : 8);
    const anchor = end ? "end" : "start";
    const fx = (n) => n.toFixed(1);
    return [
      P("leader", `M${fx(ax)} ${fx(ay)}L${fx(ax)} ${leadTop}`),
      `<circle class="anchor" cx="${fx(ax)}" cy="${fx(ay)}" r="3.2"/>`,
      `<text class="name" x="${fx(tx)}" y="${ty}" text-anchor="${anchor}">${name}</text>`,
      `<text class="value" x="${fx(tx)}" y="${vy}" text-anchor="${anchor}">${value}</text>`,
    ].join("\n");
  }).join("\n");
}

/** Rendered label boxes (anchor x, text span), used by the overlap and leader tests. */
export function labelSpans() {
  return LABELS.map(({ at, name, tier, w }) => {
    const [ax] = k.iso(...at);
    const end = ax > 1150;
    const [left, right] = end ? [ax - 8 - w, ax - 8] : [ax + 8, ax + 8 + w];
    return { tier, name, ax, left, right };
  });
}

/* ---------------------------------------------------------------------------------------------
 * One frame.
 * ------------------------------------------------------------------------------------------- */
const vars = (t) =>
  `--iso-page:${t.page};--iso-surface:${t.surface};--iso-ink:${t.ink};--iso-accent:${t.accent};` +
  `--iso-top:${t.top};--iso-left:${t.left};--iso-right:${t.right};--iso-edge:${t.edge};` +
  `--iso-etch:${t.etch};--iso-name:${t.name};--iso-file:${t.file};`;

export const SVG_TITLE = "bdesign — architecture";
export const SVG_DESC =
  "Isometric architecture diagram of bdesign. DESIGN.md is the single source of truth; tokens build.mjs compiles it into styles.css, tailwind.css, tokens.json and tokens.d.ts; check.mjs verifies lint, contrast, parity and freshness; bdesign-react provides semantic components using the Base UI native render prop; apps/docs is the dogfooded Next.js static export and hosts the @bdesign shadcn source registry under /r/*.json; Changesets releases both packages together with pnpm publish in a fixed group.";

export function svgForFrame(t, { theme } = {}) {
  DEFS.length = 0;
  const items = [
    docItem(),
    machineItem(t),
    trayItem(),
    ...plates.map((_, i) => plateItem(t, i)),
    ...kioskItems(t),
    shelfItem(),
    ...tileOrder.map((n, i) => tileItem(t, n, i)),
    ...releaseItems(t),
    docsItem(t),
  ];
  const sorted = depthSort(items, (item) => item.box);
  const themeAttr = theme === "dark" || theme === "light" ? ` data-theme="${theme}"` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" class="iso"${themeAttr} role="img" aria-labelledby="arch-title arch-desc" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}">
<title id="arch-title">${SVG_TITLE}</title>
<desc id="arch-desc">${SVG_DESC}</desc>
<style>
  .iso { ${vars(TOKENS.light)} color-scheme: light dark; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: miter; font-family: system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif; }
  @media (prefers-color-scheme: dark) { .iso:not([data-theme="light"]) { ${vars(TOKENS.dark)} } }
  .iso[data-theme="dark"] { ${vars(TOKENS.dark)} }
  .iso .top { fill: var(--iso-top); stroke: var(--iso-edge); }
  .iso .left { fill: var(--iso-left); }
  .iso .right { fill: var(--iso-right); }
  .iso .edges, .iso .cable, .iso .leader { fill: none; stroke: var(--iso-edge); }
  .iso .cable-dash { stroke-dasharray: 3 3; }
  .iso .etch { fill: none; stroke: var(--iso-etch); }
  .iso .etch-fill { fill: var(--iso-etch); stroke: none; }
  .iso .accent-fill { fill: var(--iso-accent); stroke: none; }
  .iso .accent-soft { fill: color-mix(in oklab, var(--iso-accent) 55%, var(--iso-top)); stroke: var(--iso-accent); }
  .iso .anchor { fill: var(--iso-surface); stroke: var(--iso-edge); }
  .iso .name { fill: var(--iso-name); font-size: 11px; letter-spacing: 0.04em; }
  .iso .value { fill: var(--iso-ink); font-size: 14px; font-weight: 600; }
  .iso .file { fill: var(--iso-file); }
</style>
<defs>
${DEFS.join("\n")}
</defs>
<g class="connectors">
${connectorsAt()}
${pipsAt(t)}
</g>
<g class="solids">
${sorted.map((i) => i.svg).join("\n")}
</g>
<g class="labels">
${labelSvg()}
</g>
</svg>
`;
}
