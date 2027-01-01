# Consuming inklot

There are two ways to bring inklot into a project. Pick by how the project ships
CSS today.

## Copy the built file (vanilla, or any framework)

Copy `dist/inklot.css` into the project and link it. This is the whole system:
tokens and component classes. It has no build step and no dependencies.

For tokens without the component classes, copy `dist/inklot-tokens.css` instead,
then write your own component CSS against the `--ink-sys-*` roles.

A copy is a snapshot. When inklot changes, copy the file again. To keep a
project in step with inklot over time, see "Track the source" below.

## Import through Tailwind v4

Make `src/tailwind.css` the project's CSS entry:

```css
@import "inklot/src/tailwind.css";
```

It loads the three token layers and then maps Tailwind theme keys to the
semantic tokens, so utilities resolve to inklot values across both themes and
both modes. Write utilities (`bg-surface`, `text-mid`, `border-line`,
`text-seal`, `font-serif`) and add the `.ink-*` classes for the double-line
frame and the diamond divider, which utilities cannot express cleanly.

### The Tailwind v4 font gotcha

Tailwind v4 `@theme inline` inlines a token into the generated utility only. It
does not publish a queryable `--font-serif` custom property on `:root`. So
custom CSS that reads `var(--font-serif)` gets an empty value at runtime.

Read the font stack through the reference token that the layers do define:
`var(--ink-ref-font-serif)` or `var(--ink-ref-font-sans)`. In a project that
loads fonts with `next/font`, override those two reference tokens in your own
`:root` with the `next/font` variables:

```css
:root {
  --ink-ref-font-serif: var(--font-noto-serif-tc), serif;
  --ink-ref-font-sans:  var(--font-noto-sans-tc), sans-serif;
}
```

## Track the source

Copying loses the link to upstream. Two ways keep it:

- A package dependency. Point the project at the inklot repository (a git
  dependency, or a published package once it exists). An update is a version
  bump.
- A sync step. A script copies `dist/` and `manifest/` from a pinned inklot
  commit into the project on demand, and records the commit. This suits a
  monorepo where several projects read one checkout.

A package gives a stable version and a clear update. A sync step gives one
source of truth across sibling projects. Pick the package for an independent
project, the sync step for a set of projects maintained together.

## Dark mode

inklot reads `data-mode="dark"` or the class `dark` on the root element. Set it
before first paint to avoid a flash. In a React or Next.js app, an inline script
in `<head>` that reads the stored choice and sets the attribute does this, and
the root element needs `suppressHydrationWarning` so React does not clear it. A
toggle that only sets the attribute, and reads its icon from CSS, avoids a
hydration mismatch.
