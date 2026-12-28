// Story plates: pure config -> SVG renderer for the four home principles.
//
// renderPlate(config, step) is deterministic: every random-looking offset comes
// from the seeded PRNG in kit.mjs. The same config plus step always renders the
// same SVG, so saving a config saves the exact plate.

import { r2, rngFor, sheetBack, proofChrome, W } from "./kit.mjs";
import { isoScene } from "./scenes-iso.mjs";
import { proofScene } from "./scenes-proof.mjs";
import { trayScene } from "./scenes-tray.mjs";
import { posterScene } from "./scenes-poster.mjs";

export const STEPS = [
  {
    id: "source",
    num: "01",
    fig: "FIG. 01 — SOURCE",
    title: "Single source of truth",
    note: "tokens · JSON · types",
  },
  {
    id: "roles",
    num: "02",
    fig: "FIG. 02 — ROLES",
    title: "Semantic components",
    note: "variant · size · tone · state",
  },
  {
    id: "verify",
    num: "03",
    fig: "FIG. 03 — VERIFY",
    title: "Verifiable",
    note: "pnpm check",
  },
  {
    id: "docs",
    num: "04",
    fig: "FIG. 04 — DOCS",
    title: "Self-documenting",
    note: "apps/docs",
  },
];

export const MODES = [
  {
    id: "draftproof",
    label: "Drafting proof",
    blurb: "Proof-sheet frame + axonometric drawings",
  },
  {
    id: "drafting",
    label: "Drafting",
    blurb: "Axonometric drawings on a bare plate",
  },
  {
    id: "proof",
    label: "Proof sheet",
    blurb: "Flat print proof and specimen sheet",
  },
  {
    id: "tray",
    label: "Parts tray",
    blurb: "Top-down knolling and pictogram tiles",
  },
  {
    id: "poster",
    label: "Swiss poster",
    blurb: "Type as image on a strict grid",
  },
];

export const KNOBS = [
  { id: "stroke", label: "Line weight", min: 0.6, max: 1.8, step: 0.05, def: 1 },
  { id: "grid", label: "Paper grid", min: 0, max: 1, step: 0.05, def: 0.55 },
  { id: "density", label: "Detail density", min: 0.5, max: 1.5, step: 0.05, def: 1 },
  { id: "accent", label: "Accent gesture", min: 0.6, max: 1.2, step: 0.02, def: 1 },
  { id: "jitter", label: "Misregistration", min: 0, max: 3, step: 0.1, def: 1 },
  { id: "marks", label: "Proof marks", min: 0, max: 1, step: 0.05, def: 1 },
  { id: "labels", label: "Label size", min: 0.8, max: 1.25, step: 0.02, def: 1 },
];

export function defaultKnobs() {
  return Object.fromEntries(KNOBS.map((d) => [d.id, d.def]));
}

export function defaultConfig(overrides = {}) {
  return normalizeConfig({ mode: "draftproof", seed: 1024, knobs: defaultKnobs(), ...overrides });
}

export function normalizeConfig(raw = {}) {
  const mode = MODES.some((m) => m.id === raw.mode) ? raw.mode : "draftproof";
  const seedNum = Number(raw.seed);
  const seed = Number.isFinite(seedNum) ? Math.abs(Math.trunc(seedNum)) % 1000000 : 1024;
  const knobs = {};
  for (const def of KNOBS) {
    const value = Number(raw?.knobs?.[def.id]);
    const clamped = Number.isFinite(value)
      ? Math.min(def.max, Math.max(def.min, Math.round(value / def.step) * def.step))
      : def.def;
    knobs[def.id] = r2(clamped);
  }
  const out = { version: 1, mode, seed, knobs };
  if (typeof raw?.name === "string" && raw.name.trim()) out.name = raw.name.trim().slice(0, 64);
  return out;
}

export function resolveStep(step) {
  if (typeof step === "number") {
    return Math.min(STEPS.length - 1, Math.max(0, Math.trunc(step)));
  }
  const index = STEPS.findIndex((s) => s.id === step);
  return index === -1 ? 0 : index;
}

function sceneFor(mode, step, k, rng) {
  switch (mode) {
    case "proof":
      return proofScene(step, k, rng);
    case "tray":
      return trayScene(step, k, rng);
    case "poster":
      return posterScene(step, k, rng);
    case "drafting":
      return isoScene(step, k, rng);
    default:
      return isoScene(step, k, rng);
  }
}

function chromeFor(mode, stepObj, k, rng) {
  if (mode === "proof" || mode === "draftproof") {
    return proofChrome(k, stepObj, rng, "proof");
  }
  if (mode === "poster") {
    return proofChrome(k, stepObj, rng, "poster");
  }
  return proofChrome(k, stepObj, rng, "plain");
}

/**
 * Render one plate. `step` is an index 0–3 or a step id. Returns an SVG string
 * with a fixed 800×800 viewBox; the sheet sits inside the stage surface.
 */
export function renderPlate(rawConfig, step = 0) {
  const config = normalizeConfig(rawConfig);
  const stepIdx = resolveStep(step);
  const stepObj = STEPS[stepIdx];
  const k = { ...config.knobs };
  const modeIdx = Math.max(
    0,
    MODES.findIndex((m) => m.id === config.mode),
  );
  const rng = rngFor(config.seed, stepIdx, modeIdx);
  const chromeRng = rngFor(config.seed, stepIdx, 91 + modeIdx);

  const body = sceneFor(config.mode, stepIdx, k, rng);
  const chrome = chromeFor(config.mode, stepObj, k, chromeRng);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${W}" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${stepObj.title} — ${stepObj.note}">${sheetBack(
    k,
  )}${body}${chrome}</svg>`;
}
