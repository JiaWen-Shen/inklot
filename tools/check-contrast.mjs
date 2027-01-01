#!/usr/bin/env node
/* Gate: every text token must reach WCAG AA (4.5:1) on its surfaces, in both
   themes and both modes. Reads the real values from src/01-reference.css so the
   gate cannot drift from the tokens. Two tokens are knowingly below AA and are
   reported as warnings, not failures: text-faint (3.3:1, hints only) and accent
   (2.5:1, focus ring and decoration, never text). See docs/architecture.md.

   No dependencies. Run: node tools/check-contrast.mjs   (exit 1 on any failure)
   Only brand hex tokens are checked; the status ramp is validated separately. */

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const css = readFileSync(join(root, "src/01-reference.css"), "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, ""); // strip comments so they do not leak into selectors

// --- tiny block-aware parser: selector -> { token: hex } ---------------------
const blocks = [];
for (const m of css.matchAll(/([^{}]+)\{([^{}]+)\}/g)) {
  const selector = m[1].trim().replace(/\s+/g, " ");
  const decls = {};
  for (const d of m[2].matchAll(/--ink-ref-([a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{3,8})\s*;/g)) {
    decls[d[1]] = d[2];
  }
  blocks.push({ selector, decls });
}

const base = blocks.find((b) => b.selector === ":root")?.decls ?? {};
const find = (test) => blocks.find((b) => test(b.selector))?.decls ?? {};
const mistyDark = find((s) => /dark|data-mode/.test(s) && !/warm/.test(s));
const warmLight = find((s) => /warm/.test(s) && !/dark|data-mode/.test(s));
const warmDark = find((s) => /warm/.test(s) && /dark|data-mode/.test(s));

const palettes = {
  "misty / light": { ...base },
  "misty / dark": { ...base, ...mistyDark },
  "warm / light": { ...base, ...warmLight },
  "warm / dark": { ...base, ...warmLight, ...warmDark },
};

// --- WCAG contrast -----------------------------------------------------------
function toRgb(hex) {
  let h = hex.slice(1);
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
}
function lum([r, g, b]) {
  const f = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const [R, G, B] = [f(r), f(g), f(b)];
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}
function contrast(a, b) {
  const [l1, l2] = [lum(toRgb(a)), lum(toRgb(b))].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

// token -> surfaces it sits on; required = must hit AA, else warn only
const checks = [
  { fg: "ink", on: ["bg", "surface"], required: true },
  { fg: "ink-body", on: ["bg", "surface"], required: true },
  { fg: "ink-mid", on: ["bg", "surface"], required: true },
  { fg: "seal", on: ["bg", "surface"], required: true },
  { fg: "on-ink", on: ["ink"], required: true },
  { fg: "ink-faint", on: ["bg", "surface"], required: false },
  { fg: "accent", on: ["bg", "surface"], required: false },
];

let failures = 0;
let warnings = 0;
for (const [name, p] of Object.entries(palettes)) {
  console.log(`\n${name}`);
  for (const { fg, on, required } of checks) {
    for (const bgTok of on) {
      if (!p[fg] || !p[bgTok]) { console.log(`  ?  ${fg} on ${bgTok}: token missing`); continue; }
      const ratio = contrast(p[fg], p[bgTok]);
      const pass = ratio >= 4.5;
      const tag = pass ? "ok " : required ? "FAIL" : "warn";
      if (!pass && required) failures++;
      if (!pass && !required) warnings++;
      console.log(`  ${tag} ${fg} on ${bgTok}: ${ratio.toFixed(2)}:1`);
    }
  }
}

console.log(`\n${failures} failure(s), ${warnings} known-below-AA warning(s).`);
process.exit(failures ? 1 : 0);
