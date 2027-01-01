# Architecture

inklot has three token layers. A value flows down the layers. A component reads
the top layer and never the bottom one. This is what lets a theme or a mode swap
without any component changing.

## The three layers

Reference (`--ink-ref-*`), in `src/01-reference.css`. The raw palette and the
scales: brand colors, the status ramp, the type scale, border widths, radius,
and easing. A theme is a set of reference color values. A mode (light or dark)
overrides those values. The reference layer is the palette behind the other two
layers, so a component does not read it for color.

Semantic (`--ink-sys-*`), in `src/02-semantic.css`. Roles, not colors:
`surface`, `text`, `text-mid`, `border`, `accent-emphasis`, `status-bad-fg`, and
so on. Each role points at a reference token. The mapping is fixed. Themes and
modes change the reference values under it, not this file. Semantic tokens are
the stable layer, so a component binds here first.

Component (`--ink-comp-*` and `.ink-*`), in `src/03-component.css`. A thin set of
classes that bind semantic tokens. Component tokens hold structural values only,
such as padding and outline offset, never color. This layer is optional: a
project can load reference and semantic alone and style with its own CSS or the
Tailwind adapter.

## The binding rule

A component binds a semantic token (`--ink-sys-*`). It binds a component token
(`--ink-comp-*`) only for a structural value that no semantic token holds. It
does not bind a reference token for color or structure, because the reference
layer is the palette and binding it skips the theme and mode swap.

Typography is the one exception. `font-family` binds the type-scale reference
tokens (`--ink-ref-font-serif`, `--ink-ref-font-sans`) by design, and the type
sizes, weights, tracking and leading reference tokens are bound directly too.
These are shared across every theme, so there is no semantic layer above them.

`tools/check-binding.mjs` enforces the color half of this rule.

## Themes and modes

Theme and mode are two attributes on the root element. They are independent.

```html
<html data-theme="misty" data-mode="light">  <!-- default -->
<html data-theme="warm"  data-mode="dark">
```

`misty` is the default theme and needs no attribute. `data-mode="dark"` and the
class `dark` are equivalent, so a toggle that sets `<html class="dark">` works
without change. Each of the four combinations (two themes by two modes) sets its
own reference color values. The semantic and component layers do not change.

## Gates

Three checks run with plain Node and no dependencies. They read the real source
files, so a gate cannot drift from the tokens.

`check-contrast.mjs` reads the reference palette and checks every text token
against its surfaces in all four palettes. The required tokens must reach WCAG AA
(4.5:1). Two tokens are knowingly below AA and report as warnings, not failures:
`text-faint` (hints) and `accent` (focus ring and decoration, never text). This
carries forward a documented decision from the v3 palette.

If a component binds a reference color token, `check-binding.mjs` fails.

If `manifest/components.json` and the component CSS disagree on which classes
exist, `check-manifest.mjs` fails. The manifest records, for each component, the
semantic tokens it binds, so the set of classes cannot grow or be renamed without
a matching manifest record.

## Why not a third-party component library

The value here is the visual identity, which generic libraries do not carry and
often fight, because they default to rounded corners and filled cards. The
component layer is a thin set of the signature shapes that recur across the
source projects. For a heavy interactive widget that neither source project has,
style a headless library or a native element with the inklot tokens instead of
adding it here. The tokens make any such widget match.
