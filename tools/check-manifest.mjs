#!/usr/bin/env node
/* Gate: the component manifest and the component CSS must agree. Every .ink-*
   class defined in src/03-component.css must appear in manifest/components.json,
   and every class the manifest lists must exist in the CSS. This closes the gap
   where a class ships without a manifest record, so engineering can read what
   each component uses.

   No dependencies. Run: node tools/check-manifest.mjs   (exit 1 on mismatch) */

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const css = readFileSync(join(root, "src/03-component.css"), "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "");
const manifest = JSON.parse(readFileSync(join(root, "manifest/components.json"), "utf8"));

// classes defined in CSS (class immediately followed by a combinator, space,
// pseudo, comma or brace — so ink-btn--ghost and ink-btn are both captured)
const inCss = new Set();
for (const m of css.matchAll(/\.(ink-[a-z0-9_-]+)/g)) {
  inCss.add(m[1]);
}

const inManifest = new Set();
for (const c of manifest.components) for (const cls of c.classes) inManifest.add(cls);

const missingFromManifest = [...inCss].filter((c) => !inManifest.has(c)).sort();
const missingFromCss = [...inManifest].filter((c) => !inCss.has(c)).sort();

if (missingFromManifest.length === 0 && missingFromCss.length === 0) {
  console.log(`ok  manifest and CSS agree on ${inCss.size} classes.`);
  process.exit(0);
}
if (missingFromManifest.length)
  console.log("FAIL  in CSS but not in manifest:\n  " + missingFromManifest.join("\n  "));
if (missingFromCss.length)
  console.log("FAIL  in manifest but not in CSS:\n  " + missingFromCss.join("\n  "));
process.exit(1);
