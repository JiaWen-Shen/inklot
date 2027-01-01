# CLAUDE.md

Guidance for Claude Code in this repository.

## What this is

inklot is a reusable design system for editorial, oriental-divination web tools.
It ships one visual language as three layers of CSS custom properties. It has no
runtime dependencies. The tools run on plain Node.

It was extracted from two sibling projects that already shared the language:
`fortune-stick-web` (聖籤解視覺系統 v3, the `misty` theme) and `ziwei-chart-web`
(the `warm` theme). This repository does not change those projects. See
`ROADMAP.md` for the migration plan, which needs the owner's go-ahead.

## Layout

- `src/01-reference.css`: raw palette and scales (`--ink-ref-*`). A theme is a
  set of color values here. A mode (light or dark) overrides them.
- `src/02-semantic.css`: roles (`--ink-sys-*`) that map to reference tokens.
  This is the stable layer. Components bind here.
- `src/03-component.css`: signature classes (`.ink-*`) and structural component
  tokens (`--ink-comp-*`).
- `src/tailwind.css`: the Tailwind v4 adapter.
- `dist/`: built bundles. Do not edit by hand. Run `node tools/build.mjs`.
- `manifest/components.json`: every `.ink-*` class and the tokens it binds.
- `tools/`: the build script and three gates.
- `specimen/index.html`: shows every component in both themes and both modes.

## Rules when editing

- Edit `src/`, never `dist/`. After any `src/` change, run `node tools/build.mjs`.
- A component binds a semantic token (`--ink-sys-*`). It does not bind a
  reference color token. Typography is the exception: `font-family` and the
  type-scale tokens bind `--ink-ref-*` by design. See `docs/architecture.md`.
- Add or rename a `.ink-*` class, then update `manifest/components.json` in the
  same change, or `check-manifest.mjs` fails.
- Keep the component set small. Add a component only from real repeated use.

## Checks

Run `npm run check` before calling a change done. It runs all three gates:

- `check-contrast.mjs`: every text token reaches WCAG AA (4.5:1) on its
  surfaces in all four palettes. `text-faint` and `accent` are knowingly below
  AA and warn only.
- `check-binding.mjs`: no component binds a reference color token.
- `check-manifest.mjs`: the manifest and the component CSS agree on the classes.

## Preview

Open `specimen/index.html` in a browser (`open specimen/index.html`). Switch the
theme and mode with the controls at the top to check every combination. The
fonts load from Google Fonts, so the preview needs a network connection.

## Publishing

The plan is for this repository to go public later (see `ROADMAP.md`). Keep
internal names, private paths, and personal data out of the code and the
history. Do not create a remote, commit, or push without showing the diff first.
