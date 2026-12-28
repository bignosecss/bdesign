// Home principles story plates — the "drafting" direction: axonometric
// drawings on a bare proof-sheet plate. renderPlate(config, step) is pure:
// the same config and step always produce the same SVG string.

import { rngFor, sheetBack, r2, t } from "./kit.mjs";
import { isoScene } from "./scenes.mjs";

const STEPS = [{ num: "01" }, { num: "02" }, { num: "03" }, { num: "04" }];

const KNOBS = [
  { id: "stroke", label: "Line weight", min: 0.6, max: 1.8, step: 0.05, def: 1 },
  { id: "grid", label: "Paper grid", min: 0, max: 1, step: 0.05, def: 0.55 },
  { id: "density", label: "Detail density", min: 0.5, max: 1.5, step: 0.05, def: 1 },
  { id: "accent", label: "Accent gesture", min: 0.6, max: 1.2, step: 0.02, def: 1 },
  { id: "jitter", label: "Misregistration", min: 0, max: 3, step: 0.1, def: 1 },
  { id: "marks", label: "Plate marks", min: 0, max: 1, step: 0.05, def: 1 },
  { id: "labels", label: "Label size", min: 0.8, max: 1.25, step: 0.02, def: 1 },
];

/**
 * Clamp and round a saved plate config so an edited keeper.json cannot drift
 * out of the tested knob ranges.
 */
export function normalizeConfig(raw = {}) {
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
  return { version: 1, seed, knobs };
}

function plateChrome(k, step) {
  return t(k, 46, 44, `PLATE ${step.num} / 04`, {
    size: 10.5,
    fill: "var(--content-tertiary)",
    ls: 1.4,
    opacity: 0.85,
  });
}

/**
 * Render one plate: an 800×800 transparent SVG holding the paper grid, the
 * axonometric scene and the plate label. The drawing sits on the story's own
 * framed stage, so the plate paints no background or border of its own.
 * `step` is 0–3.
 */
export function renderPlate(rawConfig, step = 0) {
  const config = normalizeConfig(rawConfig);
  const stepIdx = Math.min(STEPS.length - 1, Math.max(0, Math.trunc(Number(step) || 0)));
  const stepObj = STEPS[stepIdx] ?? STEPS[0];
  const k = { ...config.knobs };
  // Salts match the lab's drafting mode so the keeper config renders
  // identically to the preview it was chosen from.
  const rng = rngFor(config.seed, stepIdx, 1);
  const body = isoScene(stepIdx, k, rng);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">${sheetBack(
    k,
  )}${body}${plateChrome(k, stepObj)}</svg>`;
}
