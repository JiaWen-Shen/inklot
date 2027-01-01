# inklot

A small, reusable design system for editorial, oriental-divination web tools. It
holds one visual language as layered CSS custom properties, so a new project can
drop in one file and look consistent from the first screen.

The language is a serif-and-sans Traditional Chinese pairing, wide letter
spacing, light weights, a shu-red (朱) seal accent, square borders with no fill,
and a neutral gray background. It comes from two projects that already share it:
`fortune-stick-web` (聖籤解視覺系統 v3) and `ziwei-chart-web`.

## What you get

- Three token layers: reference, semantic, component. See `docs/architecture.md`.
- Two themes: `misty` (default, the v3 palette) and `warm` (the ziwei palette).
  Both are deliberate, peer palettes. Light and dark mode for each.
- A thin set of signature component classes (`.ink-*`) that generic component
  libraries do not carry: the double-line frame, the shu kicker, the diamond
  divider, a native `<details>` accordion, status pills, long-form prose.
- A Tailwind v4 adapter, so a Tailwind project keeps its utilities and they
  resolve to inklot tokens.
- Three gates that run with plain Node, no dependencies: a contrast gate, a
  reference-binding gate, and a component-manifest gate.
- A specimen page that shows every component in both themes and both modes.

## Install

This package has no runtime dependencies. Copy the folder into your project, or
add it from its repository.

## Use it: vanilla HTML

Load the built bundle and opt a page in with `ink-page`:

```html
<html data-theme="misty">
  <head><link rel="stylesheet" href="inklot/dist/inklot.css"></head>
  <body class="ink-page">
    <div class="ink-kicker">甲子 · 屬木</div>
    <h1 class="ink-title">第二十三籤</h1>
  </body>
</html>
```

Switch theme and mode with two attributes on `<html>`:

```html
<html data-theme="warm" data-mode="dark">
```

`data-mode="dark"` and the class `dark` both work, so an existing dark-mode
toggle that sets `<html class="dark">` needs no change.

The fonts are yours to load. inklot names the stacks but does not fetch them.
Add Noto Serif TC and Noto Sans TC (or your own). If the fonts do not show,
override the two font reference tokens in your own `:root`:

```css
:root {
  --ink-ref-font-serif: "Noto Serif TC", serif;
  --ink-ref-font-sans:  "Noto Sans TC", sans-serif;
}
```

## Use it: Tailwind v4

Make `src/tailwind.css` your CSS entry. It loads the token layers and maps
Tailwind theme keys to the semantic tokens.

```css
@import "inklot/src/tailwind.css";
```

Then write utilities (`bg-surface`, `text-mid`, `border-line`, `text-seal`,
`font-serif`) plus the `.ink-*` classes for the few shapes utilities cannot
express. See `docs/consume.md` for the known Tailwind v4 font gotcha.

## Tokens only

If you bring your own component CSS, load `dist/inklot-tokens.css` (reference +
semantic, no component classes) and style with the `--ink-sys-*` roles.

## Build and check

```sh
node tools/build.mjs           # rebuild dist/ from src/
node tools/check-contrast.mjs  # every text token hits AA in all 4 palettes
node tools/check-binding.mjs   # no component binds a reference color token
node tools/check-manifest.mjs  # manifest and component CSS agree
```

`npm run check` runs all three gates.

## Layout

```
src/        01-reference.css  02-semantic.css  03-component.css  tailwind.css
dist/       inklot.css  inklot-tokens.css            (built, do not edit)
manifest/   components.json                          (class -> tokens)
tools/      build.mjs  check-contrast.mjs  check-binding.mjs  check-manifest.mjs
specimen/   index.html                               (open to preview)
docs/       architecture.md  consume.md
```

## License

MIT. See `LICENSE`.
