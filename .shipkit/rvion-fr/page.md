---
name: Garden office
years: 2026
kind: tool
blurb: A parametric construction file for a small garden office in sandwich panels: one params file drives the plans, the panel cuts, the shopping list, the build guide and a 3D model, published as a static site.
tags: TypeScript, Three.js, SVG, esbuild, Node.js
topics: parametric, geometry, codegen, publishing
accent: #d4a27f
link-github: https://github.com/rvion/screenplay
link-live: https://rvion.github.io/screenplay/
---

This project designs a real five-walled garden office, to be built by hand
from self-supporting 60 mm sandwich panels on an existing concrete slab. Every
dimension lives in one `params.json`; pure TypeScript turns it into dimensioned
SVG plans, the panel cutting list, the materials to buy, a step-by-step build
guide and a Three.js model. The result is a static site on GitHub Pages that
also works offline from `file://`. The site and the documents are in French.

## Interesting technical things

- **One source of numbers.** `compute.ts` and `chantier.ts` are pure, so the
  same code runs in the browser (live recompute when a value changes), in a
  Node CLI that emits the committed SVGs and the full Markdown document, and
  in the tests. No dimension is typed by hand anywhere else.
- **Fitting a shape to an odd slab.** The measured slab ends in a point along
  the property walls. The code clips and insets polygons, finds the largest
  k-gon whose corners are corners of the usable zone (area is linear along an
  edge, so it enumerates vertex subsets), and the largest inscribed rectangle
  at any angle by scanning bands in a rotated frame. Thirteen candidate shapes
  were studied on the slab before one was frozen.
- **Offcut packing for the timber.** The tapered timber pieces go from one
  height to another along their length. Two pieces share one length of timber when
  one, flipped, nests against the other's diagonal cut within the section;
  the pairs are then placed first-fit into stock lengths, with the waste per
  bar reported.
- **A planning rule as a guard.** Under the French urban code (R*420-1), roof
  overhangs do not count toward the 5 m² footprint threshold unless posts
  carry them. A test feeds the forbidden reading (counting the overhangs) and
  checks that the verdict flips, then checks the legitimate cases hold.
- **The 3D scene is tested by measurement.** The test bundles the viewer with
  the real three.js under Node, with no WebGL, builds the scene and checks
  bounding boxes, so a wall facing the wrong way, an upside-down roof or a
  NaN fails without any render. A golden snapshot of the whole computed
  model catches unintended changes in any number.

## Status

The chosen shape is frozen: 4.95 m² of walls on an 8.51 m² slab, under the
threshold that needs no permit. The site, plans and build guide are live.
Earlier versions and the thirteen studied shapes stay archived in `etudes/`.
