---
version: alpha
name: Remote Jobs for Devs
description: A developer tool for comparing remote job platforms. Dense, layered, one violet accent.
colors:
  primary: "#7C3AED"
  primary-hover: "#6D28D9"
  on-primary: "#FFFFFF"
  canvas: "#FFFFFF"
  panel: "#F8FAFC"
  field: "#FFFFFF"
  raised: "#F1F5F9"
  selected: "#F5F3FF"
  ink: "#0F172A"
  ink-muted: "#475569"
  ink-faint: "#566378"
  line: "#DBE2EA"
  control: "#76859A"
  accent: "#5B21B6"
  tint: "#EDE9FE"
  tint-edge: "#B9A5F0"
  canvas-dark: "#10141A"
  panel-dark: "#181C22"
  field-dark: "#0A0E14"
  raised-dark: "#262A31"
  selected-dark: "#1F1A39"
  ink-dark: "#DFE2EB"
  ink-muted-dark: "#CCC3D8"
  ink-faint-dark: "#A39BB0"
  line-dark: "#3A3646"
  control-dark: "#7D768A"
  accent-dark: "#D2BBFF"
  tint-dark: "#291F4A"
  tint-edge-dark: "#6A5599"
typography:
  title-lg:
    fontFamily: Inter
    fontSize: 1.5rem
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: -0.02em
  title-md:
    fontFamily: Inter
    fontSize: 1.125rem
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: -0.015em
  body-md:
    fontFamily: Inter
    fontSize: 0.875rem
    fontWeight: 400
    lineHeight: 1.45
  body-sm:
    fontFamily: Inter
    fontSize: 0.8125rem
    fontWeight: 400
    lineHeight: 1.4
  code-sm:
    fontFamily: JetBrains Mono
    fontSize: 0.75rem
    fontWeight: 500
    lineHeight: 1.35
rounded:
  sm: 0.125rem
  md: 0.25rem
spacing:
  xs: 0.25rem
  sm: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    padding: 0.625rem
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
    textColor: "{colors.on-primary}"
  badge-worldwide:
    backgroundColor: "{colors.tint}"
    textColor: "{colors.accent}"
    typography: "{typography.code-sm}"
    rounded: "{rounded.sm}"
    padding: 0.25rem
  badge-worldwide-dark:
    backgroundColor: "{colors.tint-dark}"
    textColor: "{colors.accent-dark}"
  badge-neutral:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.ink-muted}"
    typography: "{typography.code-sm}"
    rounded: "{rounded.sm}"
    padding: 0.25rem
  badge-neutral-dark:
    backgroundColor: "{colors.raised-dark}"
    textColor: "{colors.ink-muted-dark}"
  platform-row:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    padding: 0.75rem
  platform-row-dark:
    backgroundColor: "{colors.canvas-dark}"
    textColor: "{colors.ink-dark}"
  platform-row-selected:
    backgroundColor: "{colors.selected}"
    textColor: "{colors.ink}"
  platform-row-selected-dark:
    backgroundColor: "{colors.selected-dark}"
    textColor: "{colors.ink-dark}"
  detail-panel:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    padding: 1.5rem
  detail-panel-dark:
    backgroundColor: "{colors.panel-dark}"
    textColor: "{colors.ink-dark}"
  row-meta:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink-faint}"
  row-meta-dark:
    backgroundColor: "{colors.canvas-dark}"
    textColor: "{colors.ink-faint-dark}"
  search-field:
    backgroundColor: "{colors.field}"
    textColor: "{colors.ink}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    padding: 0.5rem
  search-field-dark:
    backgroundColor: "{colors.field-dark}"
    textColor: "{colors.ink-dark}"
---

# Remote Jobs for Devs

## Overview

The reference is a well-made issue tracker: filters on the left, a list you can
run your eye down, and the selected item on the right. The reader is a developer,
anywhere in the world, deciding which platforms deserve the next hour of a job
search.

The question every row answers first is "can I apply from where I live?". The
approved screens are in the Stitch project, direction B, worldwide version.

## Colors

- **Primary** is violet. It marks what is chosen or worth choosing: the selected
  row, active controls, the "Worldwide" badge, and the button to the platform.
- **Accent, tint, tint-edge** are the same violet as text, background, and border.
- **Canvas, panel, field, raised** are the layers, told apart by tone and by a one
  pixel **line**. **Control** draws the edges of inputs at 3:1 or better.
- **Ink, ink-muted, ink-faint** are the three text strengths. All pass WCAG AA on
  every layer.
- The `-dark` tokens are the same roles for the dark theme. The page follows the
  operating system until the reader picks a theme with the button in the header.

Who can apply is always written out and paired with an icon:

| Answer             | Icon     | Badge                     |
| ------------------ | -------- | ------------------------- |
| Worldwide          | Globe    | Violet tint               |
| Depends on the job | Info     | Neutral fill              |
| One area only      | Map pin  | Neutral outline           |
| Not confirmed      | Question | Dashed outline, no source |

## Typography

Inter for everything, JetBrains Mono for badges, counts, monograms, and sources.
Both are self-hosted under the SIL Open Font License, with system fallbacks.

Labels use sentence case. Body text is 14 pixels on wide screens and the search
field is 16 on phones, so the browser does not zoom in.

## Layout

- From 64rem wide and 36rem tall, the page fills the window: header, a one-line
  introduction, columns, footer. Filters are 15rem and the list takes the rest.
  Opening a row adds a third column for its details: half of the window, or less
  when the list would drop below 26.5rem. Each column scrolls alone.
- Below that, everything is one column. Search and region stay at the top while
  the list scrolls, the other filters open from a button, and details open inside
  the row.

## Elevation & Depth

Tone and lines only. No shadows, except under the menu on small screens, which
floats over the page.

## Shapes

Corners are 2 to 4 pixels.

## Motion

None beyond colour transitions on hover. Filtering and selection are instant.

## Components

- **Platform row:** a native disclosure. Icon, name, description, type, cost,
  and the badge. Opening one closes the others.
  Its description stays on one line on wide screens, so rows never move.
- **Details:** closed until the reader picks a row. On wide screens: name,
  description, the button to the platform, the evidence with its source and date,
  then the facts in two or four columns. The close button, Escape, or the row itself
  closes them. On small screens the evidence comes first and the button last.
- **Filter option:** a native checkbox with the number of results it would leave.
- **Search field:** Ctrl K, or Command K, moves the focus to it. Single-key
  shortcuts are out because they clash with speech input (WCAG 2.1.4).

### Brand

The symbol is a door open between code brackets. In the header it is 24 px next to the name. The brackets take the text colour and the door is always violet. The favicon is a separate drawing, fitted to a 16 px grid, in white on violet: do not scale the symbol down to replace it. The files are in `docs/brand`, with the name drawn as shapes, and in `public`.

## Do's and Don'ts

- Do keep violet for selection, active controls, "Worldwide", and the main button.
- Do show the source next to every confirmed answer.
- Do keep normal text at WCAG AA or better in both themes.
- Do show each platform's own icon next to its name, served from this site, and
  its initials when there is none.
- Don't draw platform logos anywhere else, or in a way that suggests a
  partnership.
- Don't say who can apply with colour alone.
- Don't add cards, gradients, or entry animations.
- Don't hand-edit `src/app/design-tokens.css`; run `pnpm design:tokens`.
