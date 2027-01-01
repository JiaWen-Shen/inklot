#!/usr/bin/env node
/* Gate: a component must not bind a reference color token. Color comes from
   semantic tokens (--ink-sys-*). Reference tokens (--ink-ref-*) are the palette
   behind the layers; binding them in a component skips the theme and mode
   swap. Typography is the one exception: font-family may bind
   --ink-ref-font-*, which is by design. Structural reference tokens (border
   width, radius, easing, tracking, sizes, weights, leading) are allowed.

   No dependencies. Run: node tools/check-binding.mjs   (exit 1 on any failure) */

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const css = readFileSync(join(root, "src/03-component.css"), "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "");

// reference tokens that carry color; binding any of these from a component fails
const COLOR_REF = /--ink-ref-(ink|ink-body|ink-mid|ink-faint|on-ink|bg|surface|line|accent|seal|decor|rule|rule-strong|status-[a-z]+-[a-z]+)\b/;

const violations = [];
const lines = css.split("\n");
lines.forEach((line, i) => {
  const decl = line.trim();
  if (!decl || !decl.includes(":")) return;
  const isFont = /font-family/.test(decl) || /--ink-comp-/.test(decl.split(":")[0]);
  if (isFont) return; // font-family may bind the type-scale reference tokens
  if (COLOR_REF.test(decl)) {
    violations.push({ line: i + 1, text: decl.replace(/\s+/g, " ") });
  }
});

if (violations.length === 0) {
  console.log("ok  no component binds a reference color token.");
  process.exit(0);
}
console.log(`FAIL  ${violations.length} component binding(s) use a reference color token:`);
for (const v of violations) console.log(`  src/03-component.css:${v.line}  ${v.text}`);
process.exit(1);
