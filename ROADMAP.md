# Roadmap

Order is rough. Nothing here is committed to a date.

## Next: a public tool in a public repository (placeholder)

The plan is to publish inklot as a public, reusable tool. This is a placeholder.
It is not started, and it needs a decision before any of it runs.

- [ ] Decide the license and the public name (the working name is `inklot`).
- [ ] Create the public repository. Before it goes public, make sure no internal
      names, private paths, or personal data are in the history.
- [ ] Publish as an installable package, so a project adds it with a version.
- [ ] Add a short landing page that renders the specimen, so the system is
      visible without a checkout.
- [ ] Write a one-page getting-started for a brand-new project.

## Migrate the source projects

inklot was extracted from two projects. Migration of each is a separate step,
tracked privately. The pattern is the same in every case: replace the project's
own `:root` palette or hand-written tokens with `dist/inklot.css` or the
Tailwind adapter, pick a theme, then map the project's classes to `.ink-*`.

After each migration, run the project's own visual check before and after, so
the change is visual-neutral.

A few component values were rounded to the shared scale and are not byte-identical
to the source projects. Align these during migration, or accept them as the new
baseline: `.ink-title` tracking (source .06/.08em, inklot .1em), `.ink-lede` size
and tracking (source .78rem/.08em, inklot .8rem/.1em), and the divider diamond
opacity (source .5, inklot .6). The prose `h3` and `strong` weights were already
aligned to the source (600).

## System work

- [ ] Add a status-ramp contrast check. The current contrast gate covers the
      brand hex tokens. The oklch status ramp is not checked yet.
- [ ] Extend the manifest check to the `tokens` list, not just the class set.
- [ ] Add a computed-style snapshot and compare step, so a token change can be
      diffed against a baseline across a set of views.
- [ ] Grow the component set only from real repeated use, not up front.
