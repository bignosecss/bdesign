// Axonometric plates (Mode A drawing): the same four subjects used by the
// "draftproof" and "drafting" modes. Each scene is pure: (k, rng) -> SVG string.

import { iso, isoBox, t, ln, path, rect, circle, arrowHead, r2, TOKEN_SWATCHES } from "./kit.mjs";

function source(k, rng) {
  const ac = k.accent;
  const I = iso(320, 255, 1);
  const { P } = I;
  const master = { x: 0, y: 0, z: 0, w: 120 * ac, d: 88 * ac, h: 18 };
  const pw = 96;
  const pd = 58;
  const ph = 7;
  const plates = [
    { x: 200, y: -40, name: "styles.css" },
    { x: 200, y: 32, name: "tailwind.css" },
    { x: 304, y: -40, name: "tokens.json" },
    { x: 304, y: 32, name: "tokens.d.ts" },
  ];

  let out = isoBox(k, I, master, "hero");
  for (const p of plates) {
    out += isoBox(k, I, { x: p.x, y: p.y, z: 0, w: pw, d: pd, h: ph }, "neutral");
  }
  // Labels printed on the master and on each derived plate (plane transforms).
  const mp = master;
  out += `<g transform="${I.topPlane(mp)}">${t(k, mp.w / 2, mp.d / 2 + 5, "DESIGN.md", {
    size: Math.min(17, 11 + mp.w * 0.05),
    weight: 600,
    fill: "var(--accent-foreground)",
    anchor: "middle",
  })}${ln(k, mp.w * 0.24, mp.d / 2 + 12, mp.w * 0.76, mp.d / 2 + 12, {
    stroke: "var(--accent-foreground)",
    opacity: 0.45,
    w: 1,
  })}</g>`;

  for (const p of plates) {
    out += `<g transform="${I.topPlane({ x: p.x, y: p.y, z: 0, w: pw, d: pd, h: ph })}">${t(
      k,
      pw / 2,
      pd / 2 + 4,
      p.name,
      {
        size: 10.5,
        fill: "var(--content-secondary)",
        anchor: "middle",
      },
    )}${ln(k, 12, 12, 22, 12, { stroke: "var(--accent-text)", w: 1.4 })}${ln(k, 12, 12, 12, 22, {
      stroke: "var(--accent-text)",
      w: 1.4,
    })}</g>`;
  }

  // One fan of four distribution lines: the single source feeding four outputs.
  const hub = P(master.w, master.d, 5);
  out += circle(k, hub[0], hub[1], 3.6 * Math.min(1.25, ac), {
    fill: "var(--accent-text)",
  });
  for (const p of plates) {
    const cx = p.x + pw / 2;
    const cy = p.y + pd / 2;
    const target = P(cx - 6, cy + 1, ph);
    const dx = target[0] - hub[0];
    const dy = target[1] - hub[1];
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const end = [target[0] - ux * 76, target[1] - uy * 76];
    out += ln(k, hub[0], hub[1], end[0], end[1], {
      opacity: 0.45,
      w: 1.1,
      cap: "round",
    });
    out += arrowHead(
      k,
      end[0],
      end[1],
      (Math.atan2(uy, ux) * 180) / Math.PI,
      7,
      "var(--content-primary)",
      0.6,
    );
  }

  // A quiet registration tick row along the bottom of the drawing.
  const tickN = Math.max(3, Math.round(3 + (k.density - 0.5) * 4));
  for (let i = 0; i < tickN; i += 1) {
    const x = 262 + i * 32 + (rng() - 0.5) * 2;
    out += ln(k, x, 616, x, 616 + 8 + rng() * 6, {
      stroke: "var(--content-tertiary)",
      opacity: 0.5,
      w: 1,
    });
  }
  return out;
}

function roles(k, rng) {
  const ac = k.accent;
  const I = iso(383, 392, 1);
  const { P } = I;
  const w = 150 * ac;
  const d = 110 * ac;
  const h = 46;
  const box = { x: 0, y: 0, z: 0, w, d, h };

  let out = isoBox(k, I, box, "hero");
  out += `<g transform="${I.topPlane(box)}">${t(k, w / 2, d / 2 + 9, "Button", {
    size: Math.min(27, 18 + w * 0.055),
    sans: true,
    weight: 700,
    fill: "var(--accent-foreground)",
    anchor: "middle",
  })}${ln(k, w * 0.34, d / 2 + 18, w * 0.66, d / 2 + 18, {
    stroke: "var(--accent-foreground)",
    opacity: 0.4,
    w: 1.2,
  })}</g>`;

  // Four role labels with vertical pins landing on the top face.
  const roleNames = ["variant", "size", "tone", "state"];
  const pinU = [14, 58, 104, 144];
  const pinV = [92, 68, 42, 10];
  for (let i = 0; i < 4; i += 1) {
    const u = (pinU[i] / 150) * w;
    const v = (pinV[i] / 110) * d;
    const [px, py] = P(u, v, h);
    const lx = px + (rng() - 0.5) * 0.01;
    out += t(k, lx, 178, roleNames[i], {
      size: 11.5,
      weight: 600,
      fill: "var(--content-primary)",
      anchor: "middle",
    });
    out += ln(k, lx, 190, px, py, { opacity: 0.42, w: 1.05, cap: "round" });
    out += circle(k, lx, 190, 3.6, {
      fill: "var(--surface-page)",
      stroke: "var(--content-secondary)",
      w: 1.2,
    });
    out += circle(k, px, py, 3, { fill: "var(--accent-text)" });
  }

  // Token strip wired into the component: colour arrives as a token, not a style.
  const sw = 26;
  const gap = 8;
  const count = 5;
  const stripW = count * sw + (count - 1) * gap;
  const sx = 400 - stripW / 2;
  const sy = 598;
  const wireX = 400;
  const bottom = P(w, d, 0);
  const midY = Math.min(bottom[1] + 24, sy - 18);
  const turn = wireX >= bottom[0] ? 10 : -10;
  out += path(
    k,
    `M${r2(bottom[0])} ${r2(bottom[1])}V${r2(midY)}Q${r2(bottom[0])} ${r2(
      midY + 8,
    )} ${r2(bottom[0] + turn)} ${r2(midY + 8)}H${wireX}V${sy}`,
    { opacity: 0.5, w: 1.2, cap: "round" },
  );
  out += circle(k, bottom[0], bottom[1], 4, { fill: "var(--accent-text)" });
  out += t(k, wireX + 10, midY + 2, "color", {
    size: 10.5,
    fill: "var(--content-tertiary)",
  });
  out += t(k, sx, sy - 12, "tokens", {
    size: 10.5,
    fill: "var(--content-tertiary)",
  });
  for (let i = 0; i < count; i += 1) {
    out += rect(k, sx + i * (sw + gap), sy, sw, sw, {
      rx: 5,
      fill: TOKEN_SWATCHES[i],
      stroke: "var(--border-default)",
      w: 0.8,
    });
  }
  // Small value ticks beside the strip.
  const ticks = Math.max(4, Math.round(5 + (k.density - 1) * 4));
  for (let i = 0; i < ticks; i += 1) {
    const ty = sy + 4 + i * (18 / Math.max(1, ticks - 1));
    out += ln(k, sx + stripW + 16, ty, sx + stripW + 28, ty, {
      stroke: "var(--content-tertiary)",
      opacity: 0.45,
      w: 1,
    });
  }
  return out;
}

function verify(k, rng) {
  const ac = k.accent;
  const w = 170 * ac;
  const h = 40;
  const oy = 420 - (w - h) / 2;
  const I = iso(400, oy, 1);
  const { P } = I;
  const box = { x: 0, y: 0, z: 0, w, d: w, h };
  let out = isoBox(k, I, box, "hero");
  // A check that reads upright on screen, inverse-projected onto the top plane.
  const sc = w / 170;
  const inv = (dx, dy) => [w / 2 + dx / 1.732 + dy, w / 2 - dx / 1.732 + dy];
  const cA = inv(-52 * sc, 0);
  const cB = inv(-16 * sc, 36 * sc);
  const cC = inv(54 * sc, -34 * sc);
  out += `<g transform="${I.topPlane(box)}">${rect(k, 16, 16, w - 32, w - 32, {
    rx: 10,
    stroke: "var(--accent-foreground)",
    w: 1.5,
    opacity: 0.35,
  })}${path(k, `M${r2(cA[0])} ${r2(cA[1])}L${r2(cB[0])} ${r2(cB[1])}L${r2(cC[0])} ${r2(cC[1])}`, {
    stroke: "var(--accent-foreground)",
    w: Math.max(9, 14 * sc),
    cap: "round",
    join: "round",
    raw: true,
  })}</g>`;

  const top = P(0, 0, h);
  const right = P(w, 0, h);
  const left = P(0, w, h);
  const bottomC = P(w, w, h);
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const edges = [
    { p: mid(top, left), label: "structure", side: "left" },
    { p: mid(top, right), label: "contrast", side: "right" },
    { p: mid(left, bottomC), label: "parity", side: "left" },
    { p: mid(right, bottomC), label: "freshness", side: "right" },
  ];
  for (const e of edges) {
    const [ex, ey] = e.p;
    const isLeft = e.side === "left";
    const lx = isLeft ? 272 : 528;
    const from = isLeft ? lx + 8 : lx - 8;
    out += ln(k, from, ey, ex, ey, { opacity: 0.5, w: 1.05 });
    out += circle(k, ex, ey, 3, { fill: "var(--accent-text)" });
    out += t(k, lx, ey + 4, e.label, {
      size: 11.5,
      fill: "var(--content-primary)",
      anchor: isLeft ? "end" : "start",
    });
  }

  // Command tag under the block.
  const pillW = 176;
  const py = 604;
  out += rect(k, 400 - pillW / 2, py, pillW, 38, {
    rx: 19,
    fill: "var(--surface-default)",
    stroke: "var(--border-strong)",
    w: 1.2,
  });
  out += t(k, 400 - pillW / 2 + 24, py + 24, "$", {
    size: 12.5,
    fill: "var(--accent-text)",
    weight: 600,
  });
  out += t(k, 400 - pillW / 2 + 42, py + 24, "pnpm check", {
    size: 12.5,
    fill: "var(--content-primary)",
    weight: 600,
  });

  // Ruler ticks at the bottom edge, quiet drafting detail.
  const n = Math.max(6, Math.round(8 + (k.density - 1) * 6));
  for (let i = 0; i < n; i += 1) {
    const x = 200 + (i * 400) / (n - 1) + (rng() - 0.5) * 0.8;
    const tall = i % 2 === 0 ? 10 : 5;
    out += ln(k, x, 674 - tall, x, 674, {
      stroke: "var(--content-tertiary)",
      opacity: 0.45,
      w: 1,
    });
  }
  return out;
}

function docs(k, rng) {
  const ac = k.accent;
  const w = 300;
  const d = 30;
  const h = 170;
  const z = 56;
  const I = iso(283, 431, 1);
  const { P } = I;
  const base = { x: 60, y: -8, z: 0, w: 200, d: 64, h: 10 };
  const neck = { x: 118, y: 10, z: 10, w: 64, d: 16, h: 46 };
  const body = { x: 0, y: 0, z, w, d, h };

  let out = "";
  out += isoBox(k, I, base);
  out += isoBox(k, I, neck);
  out += isoBox(k, I, body);
  // Vent etch on the top face.
  out += `<g transform="${I.topPlane(body)}">${ln(k, 24, 15, 84, 15, {
    stroke: "var(--content-primary)",
    opacity: 0.25,
    w: 1,
  })}${ln(k, 24, 21, 70, 21, {
    stroke: "var(--content-primary)",
    opacity: 0.2,
    w: 1,
  })}</g>`;

  // The docs home rendered on the monitor face.
  const btnW = Math.round(78 * Math.min(1.1, ac));
  const btnText = ac < 0.82 ? "Start" : "Get started";
  const secX = 24 + btnW + 8;
  const secW = Math.max(48, 180 - 8 - secX);
  out += `<g transform="${I.frontPlane(body)}">
    ${rect(k, 12, 11, w - 24, h - 22, { rx: 7, fill: "var(--surface-raised)", stroke: "var(--plate-edge)", w: 1.2 })}
    ${t(k, 24, 29, "bdesign", { size: 10.5, sans: true, weight: 700, fill: "var(--content-primary)" })}
    ${ln(k, 84, 25, 100, 25, { stroke: "var(--content-secondary)", opacity: 0.6, w: 2, cap: "round" })}
    ${ln(k, 108, 25, 130, 25, { stroke: "var(--content-secondary)", opacity: 0.6, w: 2, cap: "round" })}
    ${ln(k, 138, 25, 156, 25, { stroke: "var(--content-secondary)", opacity: 0.6, w: 2, cap: "round" })}
    ${rect(k, 218, 18, 60, 13, { rx: 6.5, fill: "var(--surface-default)", stroke: "var(--border-default)", w: 0.9 })}
    ${circle(k, 226, 24.5, 2.4, { stroke: "var(--content-tertiary)", w: 1 })}
    ${ln(k, 12, 37, w - 12, 37, { stroke: "var(--border-default)", opacity: 0.8, w: 1 })}
    ${t(k, 24, 63, "A design system", { size: 14.5, sans: true, weight: 700, fill: "var(--content-primary)" })}
    ${t(k, 24, 81, "that verifies itself", { size: 14.5, sans: true, weight: 700, fill: "var(--content-primary)" })}
    ${rect(k, 24, 92, 112, 4, { rx: 2, fill: "var(--content-secondary)", opacity: 0.35 })}
    ${rect(k, 24, 100, 82, 4, { rx: 2, fill: "var(--content-secondary)", opacity: 0.35 })}
    ${rect(k, 24, 118, btnW, 19, { rx: 9.5, fill: "var(--accent-base)" })}
    ${t(k, 24 + btnW / 2, 131.5, btnText, {
      size: 8,
      sans: true,
      weight: 500,
      fill: "var(--accent-foreground)",
      anchor: "middle",
    })}
    ${rect(k, secX, 118, secW, 19, { rx: 9.5, fill: "var(--surface-default)", stroke: "var(--border-default)", w: 1 })}
    ${t(k, secX + secW / 2, 131.5, "Components", { size: 6.8, sans: true, fill: "var(--content-secondary)", anchor: "middle" })}
    ${rect(k, 180, 48, 98, 84, { rx: 6, fill: "var(--surface-default)", stroke: "var(--border-default)", w: 1 })}
    ${rect(k, 192, 60, 42, 5, { rx: 2.5, fill: "var(--content-primary)", opacity: 0.8 })}
    ${rect(k, 192, 73, 72, 3, { rx: 1.5, fill: "var(--content-secondary)", opacity: 0.35 })}
    ${rect(k, 192, 80, 58, 3, { rx: 1.5, fill: "var(--content-secondary)", opacity: 0.35 })}
    ${rect(k, 192, 96, 48, 15, { rx: 7.5, fill: "var(--surface-raised)", stroke: "var(--border-default)", w: 0.8 })}
    ${rect(k, 248, 96, 16, 15, { rx: 4, fill: "var(--surface-raised)", stroke: "var(--border-default)", w: 0.8 })}
    ${[0, 1, 2, 3, 4]
      .map((i) =>
        rect(k, 24 + i * 13, 144, 8, 8, {
          rx: 1.5,
          fill: [
            "var(--content-primary)",
            "var(--accent-container)",
            "var(--accent-text)",
            "var(--surface-raised)",
            "var(--border-default)",
          ][i],
          stroke: "var(--border-default)",
          w: 0.6,
        }),
      )
      .join("")}
    ${circle(k, w - 26, h - 8, 2.2, { fill: "var(--accent-text)" })}
  </g>`;

  // Callout naming the site the plate is drawn from.
  const anchorPt = P(4, d, z + 148);
  out += ln(k, 192, 300, anchorPt[0], anchorPt[1], { opacity: 0.42, w: 1.05 });
  out += circle(k, anchorPt[0], anchorPt[1], 3, { fill: "var(--accent-text)" });
  out += t(k, 184, 304, "apps/docs", {
    size: 11.5,
    fill: "var(--content-primary)",
    anchor: "end",
  });

  // Token strip on the floor: the same tokens the screen consumes.
  const sw = 20;
  const gap = 6;
  const sx = 130;
  const sy = 604;
  for (let i = 0; i < 5; i += 1) {
    out += rect(k, sx + i * (sw + gap), sy, sw, sw, {
      rx: 4,
      fill: TOKEN_SWATCHES[i],
      stroke: "var(--border-default)",
      w: 0.8,
    });
  }
  out += t(k, sx, sy - 10, "tokens", {
    size: 10.5,
    fill: "var(--content-tertiary)",
  });
  const wireFrom = [sx + 5 * sw + 4 * gap, sy + sw / 2];
  const wireTo = P(120, 20, 10);
  out += path(
    k,
    `M${r2(wireFrom[0])} ${r2(wireFrom[1])}H${r2(wireTo[0] - 28)}Q${r2(wireTo[0])} ${r2(
      wireFrom[1],
    )} ${r2(wireTo[0])} ${r2(wireTo[1])}`,
    { opacity: 0.4, w: 1.05, stroke: "var(--content-primary)" },
  );
  out += circle(k, wireTo[0], wireTo[1], 2.8, { fill: "var(--accent-text)" });

  // Two mounting ticks under the base, a quiet drafting beat.
  for (let i = 0; i < 2; i += 1) {
    const x = 372 + i * (24 + rng() * 2);
    out += ln(k, x, 632, x, 648, {
      stroke: "var(--content-tertiary)",
      opacity: 0.45,
      w: 1,
    });
  }
  return out;
}

// Scale each scene into the plate so the drawing fills the stage instead of
// floating small in the middle.
const FRAMING = [
  { s: 1.22, tx: 400, ty: 425, cx: 445, cy: 420 },
  { s: 1.28, tx: 400, ty: 400, cx: 400, cy: 395 },
  { s: 1.18, tx: 400, ty: 455, cx: 400, cy: 455 },
  { s: 1.14, tx: 400, ty: 420, cx: 400, cy: 420 },
];

export function isoScene(step, k, rng) {
  let body;
  switch (step) {
    case 0:
      body = source(k, rng);
      break;
    case 1:
      body = roles(k, rng);
      break;
    case 2:
      body = verify(k, rng);
      break;
    default:
      body = docs(k, rng);
  }
  const f = FRAMING[step] ?? FRAMING[0];
  return `<g transform="translate(${f.tx} ${f.ty}) scale(${f.s}) translate(${-f.cx} ${-f.cy})">${body}</g>`;
}
