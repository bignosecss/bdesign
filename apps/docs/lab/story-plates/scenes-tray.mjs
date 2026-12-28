// Top-down parts-tray plates (Mode C): knolled flat parts, uniform strokes and
// simple pictogram tiles. Pure: (step, k, rng) -> SVG string.

import { t, ln, path, rect, circle, arrowHead, r2, TOKEN_SWATCHES } from "./kit.mjs";

function arrowBus(k, x1, y, x2, bottomY, xs) {
  let out = ln(k, x1, y, x2, y, { opacity: 0.7, w: 1.5, cap: "round" });
  for (const x of xs) {
    out += ln(k, x, y, x, bottomY - 10, { opacity: 0.7, w: 1.5, cap: "round" });
    out += arrowHead(k, x, bottomY - 4, 90, 7, "var(--content-primary)", 0.75);
  }
  return out;
}

function source(k, rng) {
  const ac = k.accent;
  const cw = 280 * (0.86 + 0.14 * ac);
  const ch = 176;
  const cx = 400;
  const cy = 230;
  let out = "";
  // Master card.
  out += rect(k, cx - cw / 2, cy - ch / 2, cw, ch, {
    rx: 18,
    fill: "var(--accent-base)",
  });
  out += path(
    k,
    `M${r2(cx + cw / 2 - 36)} ${cy - ch / 2}L${r2(cx + cw / 2)} ${cy - ch / 2 + 36}L${r2(
      cx + cw / 2 - 36,
    )} ${cy - ch / 2 + 36}Z`,
    { fill: "var(--accent-foreground)", opacity: 0.18, stroke: null },
  );
  out += t(k, cx, cy + 4, "DESIGN.md", {
    sans: true,
    size: 27,
    weight: 700,
    fill: "var(--accent-foreground)",
    anchor: "middle",
  });
  for (const [i, w] of [54, 40, 48].entries()) {
    const ww = w * (0.82 + rng() * 0.36);
    out += rect(k, cx - cw / 2 + 28, cy + 26 + i * 12, ww, 5, {
      rx: 2.5,
      fill: "var(--accent-foreground)",
      opacity: 0.38,
    });
  }

  // Four outputs in a row with equal spacing.
  const files = ["styles.css", "tailwind.css", "tokens.json", "tokens.d.ts"];
  const cardW = 132;
  const cardH = 96;
  const gap = 18;
  const total = 4 * cardW + 3 * gap;
  const x0 = (800 - total) / 2;
  const cardY = 472;
  const xs = files.map((_, i) => x0 + i * (cardW + gap) + cardW / 2);
  out += arrowBus(k, xs[0], 382, xs[xs.length - 1], cardY, xs);
  out += ln(k, cx, cy + ch / 2, cx, 382, { opacity: 0.7, w: 1.5, cap: "round" });
  out += circle(k, cx, cy + ch / 2, 4.2, { fill: "var(--accent-text)" });
  for (let i = 0; i < files.length; i += 1) {
    const x = x0 + i * (cardW + gap);
    out += circle(k, xs[i], 382, 3, {
      fill: "var(--surface-page)",
      stroke: "var(--content-primary)",
      w: 1.2,
    });
    out += rect(k, x, cardY, cardW, cardH, {
      rx: 14,
      fill: "var(--surface-default)",
      stroke: "var(--content-primary)",
      w: 1.6,
    });
    out += rect(k, x + 16, cardY + 16, 8, 8, {
      rx: 1.5,
      fill: "var(--accent-text)",
    });
    out += t(k, x + cardW - 16, cardY + 28, `0${i + 1}`, {
      size: 10,
      fill: "var(--content-tertiary)",
      anchor: "end",
    });
    out += t(k, xs[i], cardY + 62, files[i], {
      size: 11,
      fill: "var(--content-primary)",
      anchor: "middle",
      weight: 500,
    });
    out += ln(k, x + 22, cardY + 74, x + cardW - 22, cardY + 74, {
      stroke: "var(--border-default)",
      w: 1,
    });
  }
  return out;
}

function roles(k, rng) {
  const names = ["variant", "size", "tone", "state"];
  const xs = [214, 338, 462, 586];
  const cy = 214;
  const compY = 382;
  let out = "";

  // Component body.
  out += rect(k, 180, compY, 440, 138, {
    rx: 22,
    fill: "var(--accent-base)",
  });
  out += t(k, 400, compY + 82, "Button", {
    sans: true,
    size: 34,
    weight: 700,
    fill: "var(--accent-foreground)",
    anchor: "middle",
  });
  out += ln(k, 366, compY + 96, 434, compY + 96, {
    stroke: "var(--accent-foreground)",
    opacity: 0.38,
    w: 1.4,
    cap: "round",
  });

  // Four role dials feeding the top edge.
  const angles = [-56, -24, 18, 52].map((a) => a + (rng() - 0.5) * 26);
  for (let i = 0; i < 4; i += 1) {
    const x = xs[i];
    out += t(k, x, 150, names[i], {
      size: 12,
      weight: 600,
      fill: "var(--content-primary)",
      anchor: "middle",
    });
    out += circle(k, x, cy, 34, {
      fill: "var(--surface-default)",
      stroke: "var(--content-primary)",
      w: 1.8,
    });
    out += circle(k, x, cy, 22, {
      fill: "var(--surface-raised)",
      stroke: "var(--content-primary)",
      w: 1.1,
    });
    const a = (angles[i] * Math.PI) / 180;
    out += ln(
      k,
      x + Math.cos(a) * 10,
      cy + Math.sin(a) * 10,
      x + Math.cos(a) * 28,
      cy + Math.sin(a) * 28,
      {
        w: 2.2,
        cap: "round",
      },
    );
    out += circle(k, x, cy, 3, { fill: "var(--accent-text)" });
    out += ln(k, x, cy + 34, x, compY - 2, { opacity: 0.6, w: 1.4 });
    out += circle(k, x, compY, 3, { fill: "var(--accent-text)" });
  }

  // Token swatch strip feeding the bottom edge.
  const sw = 34;
  const gap = 13;
  const count = 5;
  const total = count * sw + (count - 1) * gap;
  const sx = 400 - total / 2;
  const sy = 594;
  out += t(k, sx, sy - 12, "tokens", {
    size: 10.5,
    fill: "var(--content-tertiary)",
  });
  for (let i = 0; i < count; i += 1) {
    out += rect(k, sx + i * (sw + gap), sy, sw, sw, {
      rx: 7,
      fill: TOKEN_SWATCHES[i],
      stroke: "var(--border-default)",
      w: 0.9,
    });
  }
  out += ln(k, 400, compY + 138, 400, sy - 2, { opacity: 0.6, w: 1.4 });
  out += circle(k, 400, compY + 138, 3.2, { fill: "var(--accent-text)" });
  out += t(k, 412, 558, "color", { size: 10.5, fill: "var(--content-tertiary)" });
  return out;
}

function verify(k, rng) {
  const tiles = [
    { label: "structure", x: 137, y: 144 },
    { label: "contrast", x: 413, y: 144 },
    { label: "parity", x: 137, y: 374 },
    { label: "freshness", x: 413, y: 374 },
  ];
  const tw = 250;
  const th = 206;
  let out = "";
  for (let i = 0; i < tiles.length; i += 1) {
    const { label, x, y } = tiles[i];
    const cx = x + tw / 2;
    const cy = y + th / 2 - 8;
    out += rect(k, x, y, tw, th, {
      rx: 18,
      fill: "var(--surface-default)",
      stroke: "var(--content-primary)",
      w: 2,
    });
    out += t(k, x + 22, y + 32, `0${i + 1}`, {
      size: 10,
      fill: "var(--content-tertiary)",
    });
    out += circle(k, x + tw - 26, y + 26, 6 * (0.7 + k.accent * 0.3), {
      fill: "var(--accent-base)",
    });
    const jx = (rng() - 0.5) * 8;
    const jy = (rng() - 0.5) * 8;
    out += path(
      k,
      `M${r2(cx - 52 + jx)} ${r2(cy + 2 + jy)}L${r2(cx - 14 + jx)} ${r2(cy + 40 + jy)}L${r2(cx + 50 + jx)} ${r2(cy - 28 + jy)}`,
      {
        stroke: "var(--content-primary)",
        w: 22 * Math.min(1.15, 0.75 + k.stroke * 0.25),
        cap: "square",
        join: "miter",
        raw: true,
      },
    );
    out += t(k, x + 22, y + th - 24, label, {
      size: 13,
      weight: 600,
      fill: "var(--content-primary)",
    });
  }
  // Command pill.
  const pw = 186;
  out += rect(k, 400 - pw / 2, 628, pw, 38, {
    rx: 19,
    fill: "var(--surface-default)",
    stroke: "var(--content-primary)",
    w: 1.8,
  });
  out += t(k, 400 - pw / 2 + 22, 652, "$", {
    size: 12.5,
    fill: "var(--accent-text)",
    weight: 600,
  });
  out += t(k, 400 - pw / 2 + 38, 652, "pnpm check", {
    size: 12.5,
    fill: "var(--content-primary)",
    weight: 600,
  });
  return out;
}

function docs(k, rng) {
  let out = "";
  // Page being assembled.
  out += rect(k, 96, 132, 336, 470, {
    rx: 18,
    fill: "var(--surface-default)",
    stroke: "var(--content-primary)",
    w: 2,
  });
  out += t(k, 120, 164, "bdesign", {
    sans: true,
    size: 13,
    weight: 700,
    fill: "var(--content-primary)",
  });
  for (const [x, w] of [
    [206, 20],
    [232, 26],
    [264, 22],
  ]) {
    out += rect(k, x, 157, w, 4.5, {
      rx: 2.25,
      fill: "var(--content-secondary)",
      opacity: 0.45,
    });
  }
  out += circle(k, 404, 160, 5, { stroke: "var(--border-strong)", w: 1.2 });
  out += ln(k, 116, 180, 412, 180, { stroke: "var(--border-default)", w: 1 });

  out += rect(k, 120, 208, 196, 12, { rx: 6, fill: "var(--content-primary)" });
  out += rect(k, 120, 228, 140, 12, { rx: 6, fill: "var(--content-primary)" });
  out += rect(k, 120, 258, 170, 5, {
    rx: 2.5,
    fill: "var(--content-secondary)",
    opacity: 0.32,
  });
  out += rect(k, 120, 270, 124, 5, {
    rx: 2.5,
    fill: "var(--content-secondary)",
    opacity: 0.32,
  });
  const bw = 118 * (0.85 + 0.15 * k.accent);
  out += rect(k, 120, 294, bw, 36, { rx: 18, fill: "var(--accent-base)" });
  out += t(k, 120 + bw / 2, 317, "Get started", {
    sans: true,
    size: 12,
    weight: 500,
    fill: "var(--accent-foreground)",
    anchor: "middle",
  });
  out += rect(k, 120 + bw + 10, 294, 86, 36, {
    rx: 18,
    fill: "var(--surface-raised)",
    stroke: "var(--border-default)",
    w: 1,
  });

  out += rect(k, 120, 362, 138, 96, {
    rx: 10,
    fill: "var(--surface-page)",
    stroke: "var(--border-default)",
    w: 1.2,
  });
  out += rect(k, 134, 378, 50, 6, { rx: 3, fill: "var(--content-primary)", opacity: 0.8 });
  out += rect(k, 134, 394, 90, 4, { rx: 2, fill: "var(--content-secondary)", opacity: 0.35 });
  out += rect(k, 134, 404, 64, 4, { rx: 2, fill: "var(--content-secondary)", opacity: 0.35 });
  out += rect(k, 134, 426, 40, 14, { rx: 7, stroke: "var(--border-strong)", w: 1.1 });

  out += rect(k, 278, 374, 84, 28, {
    rx: 14,
    fill: "var(--surface-page)",
    stroke: "var(--content-secondary)",
    w: 1.2,
  });
  out += circle(k, 294, 388, 4, { fill: "var(--accent-text)" });
  out += t(k, 304, 392, "Badge", { size: 9.5, fill: "var(--content-primary)", weight: 600 });

  out += t(k, 120, 478, "tokens", { size: 9.5, fill: "var(--content-tertiary)" });
  for (let i = 0; i < 5; i += 1) {
    out += rect(k, 120 + i * 30, 488, 22, 22, {
      rx: 5,
      fill: TOKEN_SWATCHES[i],
      stroke: "var(--border-default)",
      w: 0.8,
    });
  }
  out += ln(k, 116, 540, 412, 540, { stroke: "var(--border-default)", w: 1 });
  out += t(k, 120, 562, "apps/docs", { size: 9.5, fill: "var(--content-tertiary)" });
  out += t(k, 408, 562, "bdesign", {
    size: 9.5,
    fill: "var(--content-tertiary)",
    anchor: "end",
  });

  // Parts tray slots.
  const parts = [
    { label: "Button", kind: "pill", cy: 192 },
    { label: "Card", kind: "card", cy: 296 },
    { label: "Badge", kind: "chip", cy: 400 },
    { label: "tokens", kind: "dots", cy: 504 },
  ];
  const sx = 470;
  const sw = 234;
  const sh = 84;
  const ys = [150, 254, 358, 462];
  for (let i = 0; i < parts.length; i += 1) {
    const p = parts[i];
    const y = ys[i];
    out += rect(k, sx, y, sw, sh, {
      rx: 14,
      fill: "var(--surface-raised)",
      stroke: "var(--border-strong)",
      w: 1.1,
      opacity: 0.75,
    });
    out += t(k, sx + sw - 16, y + 22, `0${i + 1}`, {
      size: 9.5,
      fill: "var(--content-tertiary)",
      anchor: "end",
    });
    const px = sx + 20;
    if (p.kind === "pill") {
      out += rect(k, px, y + 28, 76, 28, {
        rx: 14,
        fill: "var(--surface-page)",
        stroke: "var(--content-primary)",
        w: 1.6,
      });
    } else if (p.kind === "card") {
      out += rect(k, px, y + 20, 60, 44, {
        rx: 6,
        fill: "var(--surface-page)",
        stroke: "var(--content-primary)",
        w: 1.6,
      });
    } else if (p.kind === "chip") {
      out += rect(k, px, y + 28, 66, 28, {
        rx: 14,
        fill: "var(--surface-page)",
        stroke: "var(--content-primary)",
        w: 1.6,
      });
      out += circle(k, px + 14, y + 42, 3.4, { fill: "var(--accent-text)" });
    } else {
      for (let j = 0; j < 3; j += 1) {
        out += circle(k, px + 12 + j * 20, y + 42, 7, {
          fill: ["var(--content-primary)", "var(--accent-text)", "var(--accent-base)"][j],
        });
      }
    }
    out += t(k, sx + 112, y + 47, p.label, {
      size: 12,
      weight: 600,
      fill: "var(--content-primary)",
    });

    // Dashed assembly line into the page.
    const targets = [
      [r2(120 + bw), 312],
      [258, 410],
      [362, 388],
      [266, 499],
    ];
    const [tx, ty] = targets[i];
    const startX = sx - 2;
    const wig = (rng() - 0.5) * 22;
    out += path(
      k,
      `M${startX} ${p.cy}C${r2(startX - 44)} ${p.cy} ${r2(tx + 64 + wig)} ${r2(ty + wig)} ${tx + 4} ${ty}`,
      {
        stroke: "var(--content-secondary)",
        opacity: 0.6,
        w: 1.2,
        dash: "5 5",
        cap: "round",
      },
    );
    out += circle(k, tx, ty, 3, { fill: "var(--accent-text)" });
  }
  return out;
}

export function trayScene(step, k, rng) {
  switch (step) {
    case 0:
      return `<g transform="translate(0 26)">${source(k, rng)}</g>`;
    case 1:
      return roles(k, rng);
    case 2:
      return verify(k, rng);
    default:
      return `<g transform="translate(0 18)">${docs(k, rng)}</g>`;
  }
}
