#!/usr/bin/env node
/* Build the drop-in CSS bundles from the src layers.
   - dist/inklot.css        : 01 + 02 + 03 (tokens + components), for vanilla HTML
   - dist/inklot-tokens.css : 01 + 02 only, for projects that bring their own CSS
   No dependencies. Run: node tools/build.mjs */

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(root, p), "utf8");

const ref = read("src/01-reference.css");
const sys = read("src/02-semantic.css");
const comp = read("src/03-component.css");

const banner = (what) =>
  `/* inklot — ${what}. Built from src/ by tools/build.mjs. Do not edit by hand. */\n\n`;

mkdirSync(join(root, "dist"), { recursive: true });

writeFileSync(
  join(root, "dist/inklot.css"),
  banner("full bundle (tokens + components)") + [ref, sys, comp].join("\n") + "\n"
);
writeFileSync(
  join(root, "dist/inklot-tokens.css"),
  banner("tokens only (reference + semantic)") + [ref, sys].join("\n") + "\n"
);

console.log("built dist/inklot.css and dist/inklot-tokens.css");
