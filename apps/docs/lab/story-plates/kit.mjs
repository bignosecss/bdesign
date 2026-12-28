// Shared drawing kit for the story plates: seeded PRNG, SVG primitives, the
// axonometric projection and the proof-sheet chrome. Pure string builders.

export const W = 800;
export const SHEET = 22;
export const TRIM = 58;

export const r2 = (v) => Math.round(v * 100) / 100;

export const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function mulberry32(a) {
  let t = a >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) | 0;
    let x = Math.imul(t ^ (t >>> 15), 1 | t);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

export function rngFor(seed, step, salt = 0) {
  const h = ((seed + 17) * 2654435761) ^ ((step + 1) * 40503) ^ ((salt + 1) * 97);
  return mulberry32(h >>> 0);
}

// Text: mono identifiers by default, optional sans for display words.
export function t(k, x, y, s, o = {}) {
  const size = r2((o.size ?? 12) * k.labels);
  return `<text x="${r2(x)}" y="${r2(y)}" class="${o.sans ? "bd-plate-sans" : "bd-plate-mono"}" font-size="${size}" fill="${
    o.fill ?? "var(--content-secondary)"
  }" text-anchor="${o.anchor ?? "start"}"${o.weight ? ` font-weight="${o.weight}"` : ""}${
    o.opacity != null ? ` opacity="${o.opacity}"` : ""
  }${o.ls ? ` letter-spacing="${o.ls}"` : ""}>${esc(s)}</text>`;
}

export function ln(k, x1, y1, x2, y2, o = {}) {
  const w = r2((o.w ?? 1) * (o.raw ? 1 : k.stroke));
  return `<line x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}" stroke="${
    o.stroke ?? "var(--content-primary)"
  }" stroke-width="${w}"${o.opacity != null ? ` opacity="${o.opacity}"` : ""}${
    o.cap ? ` stroke-linecap="${o.cap}"` : ""
  }${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}/>`;
}

export function path(k, d, o = {}) {
  const w = r2((o.w ?? 1.2) * (o.raw ? 1 : k.stroke));
  return `<path d="${d}" fill="${o.fill ?? "none"}"${
    o.stroke === null ? "" : ` stroke="${o.stroke ?? "var(--content-primary)"}" stroke-width="${w}"`
  }${o.opacity != null ? ` opacity="${o.opacity}"` : ""}${o.cap ? ` stroke-linecap="${o.cap}"` : ""}${
    o.join ? ` stroke-linejoin="${o.join}"` : ""
  }${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}${o.dashOffset ? ` stroke-dashoffset="${o.dashOffset}"` : ""}/>`;
}

export function rect(k, x, y, w, h, o = {}) {
  return `<rect x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}"${
    o.rx != null ? ` rx="${r2(o.rx)}"` : ""
  } fill="${o.fill ?? "none"}"${
    o.stroke ? ` stroke="${o.stroke}" stroke-width="${r2((o.w ?? 1) * k.stroke)}"` : ""
  }${o.opacity != null ? ` opacity="${o.opacity}"` : ""}${
    o.dash ? ` stroke-dasharray="${o.dash}"` : ""
  }/>`;
}

export function circle(k, cx, cy, r, o = {}) {
  return `<circle cx="${r2(cx)}" cy="${r2(cy)}" r="${r2(r)}" fill="${o.fill ?? "none"}"${
    o.stroke ? ` stroke="${o.stroke}" stroke-width="${r2((o.w ?? 1.2) * k.stroke)}"` : ""
  }${o.opacity != null ? ` opacity="${o.opacity}"` : ""}${
    o.dash ? ` stroke-dasharray="${o.dash}"` : ""
  }/>`;
}

export function arrowHead(
  k,
  x,
  y,
  angleDeg,
  size,
  color = "var(--content-primary)",
  opacity = 0.7,
) {
  const a = (angleDeg * Math.PI) / 180;
  const s = size;
  const p1 = [x - s * Math.cos(a - 0.45), y - s * Math.sin(a - 0.45)];
  const p2 = [x - s * Math.cos(a + 0.45), y - s * Math.sin(a + 0.45)];
  return `<path d="M${r2(x)} ${r2(y)}L${r2(p1[0])} ${r2(p1[1])}M${r2(x)} ${r2(y)}L${r2(
    p2[0],
  )} ${r2(p2[1])}" fill="none" stroke="${color}" stroke-width="${r2(1.3 * k.stroke)}" opacity="${opacity}" stroke-linecap="round"/>`;
}

// Axonometric projection, matching docs/architecture: x runs lower-right,
// y runs lower-left, z straight up. Viewer looks down from +x,+y,+z.
export function iso(ox, oy, s = 1) {
  const c = Math.cos(Math.PI / 6);
  const n = 0.5;
  const P = (x, y, z = 0) => [ox + (x - y) * c * s, oy + (x + y) * n * s - z * s];
  const pl = (pts) => pts.map(([x, y]) => `${r2(x)},${r2(y)}`).join(" ");
  return {
    P,
    pl,
    s,
    ox,
    oy,
    topPlane: (b) => {
      const [px, py] = P(b.x, b.y, (b.z ?? 0) + b.h);
      return `matrix(${r2(c * s)} ${r2(n * s)} ${r2(-c * s)} ${r2(n * s)} ${r2(px)} ${r2(py)})`;
    },
    frontPlane: (b) => {
      const [px, py] = P(b.x, b.y + b.d, (b.z ?? 0) + b.h);
      return `matrix(${r2(c * s)} ${r2(n * s)} 0 ${r2(s)} ${r2(px)} ${r2(py)})`;
    },
    rightPlane: (b) => {
      const [px, py] = P(b.x + b.w, b.y, (b.z ?? 0) + b.h);
      return `matrix(${r2(-c * s)} ${r2(n * s)} 0 ${r2(s)} ${r2(px)} ${r2(py)})`;
    },
  };
}

export function isoBox(k, I, b, kind = "neutral") {
  const { P, pl } = I;
  const { x, y, w, d, h } = b;
  const z = b.z ?? 0;
  const top = [P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)];
  const left = [P(x, y + d, z + h), P(x + w, y + d, z + h), P(x + w, y + d, z), P(x, y + d, z)];
  const right = [P(x + w, y, z + h), P(x + w, y + d, z + h), P(x + w, y + d, z), P(x + w, y, z)];
  const hero = kind === "hero";
  const fillTop = hero ? "var(--plate-hero-top)" : "var(--plate-top)";
  const fillLeft = hero ? "var(--plate-hero-left)" : "var(--plate-left)";
  const fillRight = hero ? "var(--plate-hero-right)" : "var(--plate-right)";
  const edge = hero ? "var(--plate-hero-edge)" : "var(--plate-edge)";
  return `<g stroke="${edge}" stroke-width="${r2(1.2 * k.stroke)}" stroke-linejoin="round"><polygon points="${pl(
    left,
  )}" fill="${fillLeft}"/><polygon points="${pl(right)}" fill="${fillRight}"/><polygon points="${pl(
    top,
  )}" fill="${fillTop}"/></g>`;
}

export function sheetBack(k) {
  if (k.grid <= 0.01) return "";
  const lines = [];
  for (let p = 50; p < W; p += 50) lines.push(`M${p} 0V${W}M0 ${p}H${W}`);
  return `<g opacity="${r2(k.grid)}"><path d="${lines.join(
    "",
  )}" fill="none" stroke="var(--decoration-grid)" stroke-width="1"/></g>`;
}

export function colorBar(k, x, y, width, height, rng) {
  const palette = [
    "var(--content-primary)",
    "var(--accent-base)",
    "var(--accent-container)",
    "var(--accent-text)",
    "var(--surface-raised)",
    "var(--border-default)",
    "var(--decoration-grid)",
    "var(--surface-page)",
  ];
  const count = Math.max(4, Math.round(6 + (k.density - 1) * 4));
  const gap = 2;
  const chip = (width - (count - 1) * gap) / count;
  const shift = Math.floor(rng() * palette.length);
  let out = "";
  for (let i = 0; i < count; i += 1) {
    const fill = palette[(i + shift) % palette.length];
    const cx = x + i * (chip + gap);
    out += `<rect x="${r2(cx)}" y="${r2(y)}" width="${r2(chip)}" height="${r2(
      height,
    )}" rx="1.5" fill="${fill}" stroke="var(--border-default)" stroke-width="0.7" opacity="0.95"/>`;
  }
  return out;
}

export function registrationMark(k, x, y, r, rng, jitter) {
  const dx = (rng() - 0.5) * 2 * jitter;
  const dy = (rng() - 0.5) * 2 * jitter;
  return `<g stroke="var(--accent-text)" fill="none" stroke-width="${r2(
    1.25 * k.stroke,
  )}" stroke-linecap="round"><circle cx="${r2(x + dx)}" cy="${r2(y + dy)}" r="${r2(
    r,
  )}"/><path d="M${r2(x + dx - r * 2)} ${r2(y + dy)}H${r2(x + dx + r * 2)}M${r2(x + dx)} ${r2(
    y + dy - r * 2,
  )}V${r2(y + dy + r * 2)}"/><circle cx="${r2(x + dx)}" cy="${r2(y + dy)}" r="1.6" fill="var(--accent-text)" stroke="none"/></g>`;
}

export function cropMarks(k, opacity) {
  if (opacity <= 0.01) return "";
  const marks = [
    "M34 58H50M58 34V50",
    "M750 58H766M742 34V50",
    "M34 742H50M58 750V766",
    "M750 742H766M742 750V766",
  ];
  return `<path d="${marks.join("")}" fill="none" stroke="var(--content-secondary)" stroke-width="${r2(
    1.1 * k.stroke,
  )}" opacity="${r2(opacity * 0.62)}"/>`;
}

export function proofChrome(k, step, rng, variant) {
  const s = step;
  const marks = k.marks;
  const jitter = Math.hypot(k.jitter, 0.2);
  let out = cropMarks(k, variant === "proof" ? marks : 0);

  const labelOpacity = variant === "proof" ? Math.max(0.5, marks) : 0.85;
  if (variant === "plain") {
    out += t(k, 46, 44, `PLATE ${s.num} / 04`, {
      size: 10.5,
      fill: "var(--content-tertiary)",
      ls: 1.4,
      opacity: 0.85,
    });
  }
  if (variant === "proof") {
    out += t(k, 72, 46, `PLATE ${s.num} / 04`, {
      size: 10.5,
      fill: "var(--content-tertiary)",
      ls: 1.4,
      opacity: labelOpacity,
    });
  }
  if (variant === "proof") {
    out += t(k, 730, 46, "bdesign", {
      size: 10.5,
      fill: "var(--content-tertiary)",
      anchor: "end",
      ls: 1.2,
      opacity: Math.max(0.45, marks),
    });
    out += registrationMark(k, 760, 40, 5.5, rng, k.jitter * 0.6);
    if (marks > 0.02) {
      out += `<g opacity="${r2(marks)}">${colorBar(k, 620, 755, 100, 11, rng)}</g>`;
    }
    out += t(k, 72, 766, s.fig, {
      size: 10.5,
      fill: "var(--content-tertiary)",
      ls: 1.2,
      opacity: Math.max(0.45, marks),
    });
  } else if (variant === "poster") {
    out += t(k, 72, 46, `PLATE ${s.num} / 04`, {
      size: 10.5,
      fill: "var(--content-tertiary)",
      ls: 1.4,
      opacity: 0.85,
    });
    out += registrationMark(k, 760, 38, 5, rng, k.jitter * 0.5);
  }
  void jitter;
  return out;
}

export const TOKEN_SWATCHES = [
  "var(--content-primary)",
  "var(--accent-base)",
  "var(--accent-container)",
  "var(--accent-text)",
  "var(--surface-raised)",
  "var(--border-default)",
];
