/* global document, window, fetch, navigator */
// Lab UI for the story plates generator. State lives in one config object;
// every render is a pure call into plates.mjs.

import { MODES, STEPS, KNOBS, defaultConfig, normalizeConfig, renderPlate } from "./plates.mjs";

const STORE_KEY = "bdesign:story-plates:config";
const THEME_KEY = "bdesign:story-plates:theme";

const $ = (id) => document.getElementById(id);

function readStore(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStore(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* storage can be unavailable in private windows */
  }
}

function loadConfig() {
  const raw = readStore(STORE_KEY);
  if (raw) {
    try {
      return normalizeConfig(JSON.parse(raw));
    } catch {
      /* fall through to default */
    }
  }
  return defaultConfig({ seed: 4821 });
}

const state = {
  config: loadConfig(),
  step: 0,
  theme: readStore(THEME_KEY) || "auto",
  saved: [],
};

const stage = $("stage");
const plate = $("plate");
const seedBtn = $("seed-btn");
const stepsEl = $("steps");
const modesEl = $("modes");
const knobsEl = $("knobs");
const stripEl = $("strip");
const savedEl = $("saved");
const statusEl = $("status");

const knobInputs = new Map();
const knobOutputs = new Map();
const modeButtons = new Map();
const stepButtons = new Map();

/* Theme: auto follows the system and listens for changes. */
const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");
function applyTheme() {
  const dark = state.theme === "dark" || (state.theme === "auto" && darkQuery.matches);
  document.documentElement.classList.toggle("dark", dark);
  for (const btn of document.querySelectorAll("[data-theme]")) {
    btn.setAttribute("aria-pressed", String(btn.dataset.theme === state.theme));
  }
}
darkQuery.addEventListener("change", () => {
  if (state.theme === "auto") applyTheme();
});
for (const btn of document.querySelectorAll("[data-theme]")) {
  btn.addEventListener("click", () => {
    state.theme = btn.dataset.theme;
    writeStore(THEME_KEY, state.theme);
    applyTheme();
  });
}

/* Build static controls once. */
function buildSteps() {
  STEPS.forEach((step, index) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.setAttribute("role", "tab");
    btn.textContent = `${step.num} ${step.id[0].toUpperCase()}${step.id.slice(1)}`;
    btn.title = step.title;
    btn.addEventListener("click", () => {
      state.step = index;
      render();
    });
    stepsEl.append(btn);
    stepButtons.set(index, btn);
  });
}

function buildModes() {
  MODES.forEach((mode) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "mode";
    btn.setAttribute("role", "tab");
    const label = document.createElement("span");
    label.className = "mode-label";
    label.textContent = mode.label;
    const blurb = document.createElement("span");
    blurb.className = "mode-blurb";
    blurb.textContent = mode.blurb;
    btn.append(label, blurb);
    btn.addEventListener("click", () => {
      state.config = normalizeConfig({ ...state.config, mode: mode.id });
      commit();
    });
    modesEl.append(btn);
    modeButtons.set(mode.id, btn);
  });
}

function formatValue(def, value) {
  const rounded = Number(value.toFixed(2));
  return def.step < 0.1 ? rounded.toFixed(2) : String(rounded);
}

function buildKnobs() {
  for (const def of KNOBS) {
    const wrap = document.createElement("div");
    wrap.className = "knob";
    const head = document.createElement("div");
    head.className = "knob-head";
    const label = document.createElement("label");
    const inputId = `knob-${def.id}`;
    label.htmlFor = inputId;
    label.textContent = def.label;
    const output = document.createElement("output");
    output.htmlFor = inputId;
    head.append(label, output);

    const input = document.createElement("input");
    input.type = "range";
    input.id = inputId;
    input.min = String(def.min);
    input.max = String(def.max);
    input.step = String(def.step);
    input.addEventListener("input", () => {
      state.config = normalizeConfig({
        ...state.config,
        knobs: { ...state.config.knobs, [def.id]: Number(input.value) },
      });
      syncKnobs();
      renderPlateOnly();
      persist();
    });

    wrap.append(head, input);
    knobsEl.append(wrap);
    knobInputs.set(def.id, input);
    knobOutputs.set(def.id, output);
  }
}

function syncKnobs() {
  for (const def of KNOBS) {
    const value = state.config.knobs[def.id];
    const input = knobInputs.get(def.id);
    const output = knobOutputs.get(def.id);
    input.value = String(value);
    const pct = ((value - def.min) / (def.max - def.min)) * 100;
    input.style.setProperty("--fill", `${pct.toFixed(1)}%`);
    output.textContent = formatValue(def, value);
    input.setAttribute("aria-valuetext", output.textContent);
  }
}

function persist() {
  writeStore(STORE_KEY, JSON.stringify(state.config));
}

function syncStepsAndModes() {
  for (const [index, btn] of stepButtons) {
    btn.setAttribute("aria-selected", String(index === state.step));
    btn.tabIndex = index === state.step ? 0 : -1;
  }
  for (const [id, btn] of modeButtons) {
    btn.setAttribute("aria-selected", String(id === state.config.mode));
  }
}

function renderPlateOnly() {
  plate.innerHTML = renderPlate(state.config, state.step);
  stepButtons.forEach((btn, index) => {
    btn.setAttribute("aria-selected", String(index === state.step));
  });
}

function renderStrip() {
  stripEl.replaceChildren();
  MODES.forEach((mode) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "thumb";
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", String(mode.id === state.config.mode));
    const art = document.createElement("span");
    art.className = "thumb-art";
    art.innerHTML = renderPlate({ ...state.config, mode: mode.id }, state.step);
    const label = document.createElement("span");
    label.className = "thumb-label";
    label.textContent = mode.label;
    btn.append(art, label);
    btn.addEventListener("click", () => {
      state.config = normalizeConfig({ ...state.config, mode: mode.id });
      commit();
    });
    stripEl.append(btn);
  });
}

function renderSaved() {
  savedEl.replaceChildren();
  if (state.saved.length === 0) {
    const p = document.createElement("p");
    p.className = "saved-empty";
    p.textContent = "No saved configs yet — hit Save config to write one.";
    savedEl.append(p);
    return;
  }
  for (const item of state.saved) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "saved-item";
    const cfg = item.config;
    const isCurrent =
      cfg.mode === state.config.mode &&
      cfg.seed === state.config.seed &&
      KNOBS.every((d) => cfg.knobs[d.id] === state.config.knobs[d.id]);
    btn.setAttribute("aria-current", String(isCurrent));
    const name = document.createElement("span");
    name.className = "saved-name";
    name.textContent = item.name;
    const meta = document.createElement("span");
    meta.className = "saved-meta";
    meta.textContent = `${cfg.mode} · seed ${cfg.seed}`;
    btn.append(name, meta);
    btn.title = item.path;
    btn.addEventListener("click", () => {
      state.config = normalizeConfig(cfg);
      commit();
      setStatus(`Applied ${item.name}`);
    });
    savedEl.append(btn);
  }
}

function setStatus(message) {
  statusEl.textContent = message;
}

function render() {
  persist();
  syncStepsAndModes();
  syncKnobs();
  renderPlateOnly();
  seedBtn.textContent = String(state.config.seed);
  renderStrip();
  renderSaved();
}

function commit() {
  render();
}

async function fetchSaved() {
  try {
    const res = await fetch("/api/configs");
    if (!res.ok) return;
    const data = await res.json();
    state.saved = Array.isArray(data) ? data : [];
    renderSaved();
  } catch {
    /* server not running: saved rail stays local/empty */
  }
}

function newSeed() {
  state.config = normalizeConfig({
    ...state.config,
    seed: 1 + Math.floor(Math.random() * 999998),
  });
  render();
  setStatus(`New seed ${state.config.seed}`);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

async function saveConfig() {
  const name = `${state.config.mode}-${state.config.seed}`;
  const payload = { ...state.config, name };
  const json = JSON.stringify(payload, null, 2);
  const copied = await copyText(json);
  try {
    const res = await fetch("/api/save", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: json,
    });
    if (!res.ok) throw new Error(`save failed (${res.status})`);
    const data = await res.json();
    setStatus(`Saved ${data.path}${copied ? " · copied to clipboard" : ""}`);
    await fetchSaved();
  } catch {
    setStatus(
      copied ? "Copied config JSON (server unavailable)" : "Save failed: server unavailable",
    );
  }
}

async function copyConfig() {
  const json = JSON.stringify(state.config, null, 2);
  const copied = await copyText(json);
  setStatus(copied ? "Copied config JSON" : "Copy failed");
}

stage.addEventListener("click", newSeed);
seedBtn.addEventListener("click", newSeed);
$("reseed-btn").addEventListener("click", newSeed);
$("save-btn").addEventListener("click", saveConfig);
$("copy-btn").addEventListener("click", copyConfig);

buildSteps();
buildModes();
buildKnobs();
applyTheme();
render();
fetchSaved();
