# Differential Geometry & Riemannian Manifolds — skill-conformance review

Reviewed: 2026-10-19, source as of commit 189457cd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: minor improvements (the basic objects and every core idea are drawn; the remaining issues are small)

Evidence: rendered page at http://localhost:4795/learn/topic/differential-geometry-riemannian-manifolds.
- **Drawings:** all 37 drawings and labs (29 static, 8 `section.flow-lab`) were captured at 1280×900, 390×844 and 768×1024 with `html{font-size:200%}` and inspected as contact sheets. The eight labs were also captured with their controls and readouts.
- **Automated checks:** SVG out-of-box and overlap scan, raw-notation scan and console errors at all three layouts.
- **Numbers:** Python `-B` recomputed these against the page, and all match:
  - √3 = 1.732051 (§2);
  - ξ = (3, −1) → (2, −1) (§3);
  - practice 3: G = [[1, 2], [2, 13]], ξ = (2.222222, −0.111111), physical (2, −1/9);
  - the chord mean 26.565051°;
  - practice 4: 6.446928 and 0.148453;
  - practice 7: 7.853982;
  - practice 9: 2.598001;
  - practice 10: π/3;
  - practice 13: the Poincaré distance 2.960588;
  - practice 5: Exp in practice 5 = (0, −1, 0);
  - practice 1: the 310° tangent (0.766044, 0.642788);
  - the arithmetic-midpoint determinant 1.421875 (C29).
- **Leaks:** practice values were checked against lab ranges. L1 moves in 15° steps, so 310° is unreachable. The wedge lab moves in 15° steps, so 50° is unreachable. The polar lab's b runs from 0.25 to 1.75, so b = 2 is unreachable. The metric lab's shear reaches only 1.5 and its cost only 2.5.
- **Scratch:** `conformance/batch11/dg/` and `dg_check.py`.

## Material findings
None.

## Diagram and illustration gaps
None material. Foundational coverage, checked against Boumal and Lee:
- valid states off the sphere (fig00);
- the manifold test (X-crossing, fig01);
- two overlapping charts as a lab, with the transition map (L1, fig03) and the pole seam (fig04);
- tangent space from a curve (fig05) and coordinate basis vectors (fig06);
- the differential as level lines crossed (fig07) and metric ellipses (fig08);
- covector/metric pairing in a sheared grid (fig09, L2) and the projection gradient (fig11);
- arc versus chord (L3), the area cell (fig13) and equal-area sampling (fig14);
- the Exp map's collapse at π (fig15), the Log domain (fig16), Exp versus retraction (L4) and its order (fig18);
- tangent versus normal acceleration (fig19) and the moving polar frame (fig20);
- route-dependent transport (fig22) and the loop transport lab (L6);
- angle excess (fig24), flattening (fig25), Gauss–Bonnet (fig26) and Jacobi rings (L7);
- the applied geometries (figs 28–32), the step-size failure (fig33), the gradient check (fig34), vector transport (fig35) and the Stiefel gradient (fig36).

Nice-to-have additions are listed under minor findings 3–4.

## Minor findings
1. [B] `differential-geometry-riemannian-manifolds.jsx:242` (Deeper: orthogonality constraints) is one run-on sentence. It joins the tangent condition, the embedded-metric projection, the canonical-metric remark and the definition of sym(A) with commas, and it uses sym before defining it. Fix: split it into four sentences. Define sym(A) = (A + Aᵀ)/2 first, then give the embedded-metric gradient Z − X sym(XᵀZ), then note that the canonical metric gives a different formula.
2. [E] At 768 px with 200 % text, SVG labels are small relative to prose, often a third or less. Examples: the fig08 axis ticks and polar-angle label, the fig29 “det at t = 0.5” labels, the fig26 torus labels and the fig09/L2 grid labels. These follow the drawings' fixed viewBox scaling (skill: “plan label size for text zoom”). They stay legible. Fix: raise label font size or cap drawing width at narrow layouts for the label-dense figures (fig08, fig26, fig29, fig30).
3. [C] The polar lab (L5, `PolarLab`) draws only the line, the point and its basis. Its key claim, that the radial coordinate acceleration r″ = b²/r³ is cancelled by the connection term −r(ψ′)², exists only in the readout. Proposed addition: at the selected point, draw r″ as a pale arrow along ∂r and the correction as an equal and opposite amber dashed arrow, so the cancellation is seen as well as read.
4. [C] The Riemann curvature operator (§7, “Transport around a tiny loop, first in one direction and then another”) has no picture of its own. L6 and the angle-excess drawings show holonomy on a large loop and a small triangle, which carries the idea, but the commutator definition is prose. Optional addition: a small coordinate parallelogram with sides X and Y. Transport Z along X-then-Y (amber) and along Y-then-X (cyan dashed), and label the gap between the two arrival arrows as ≈ Rm(X, Y)Z · area.
5. [E] Interior label crossings: in fig07 the label “v = (3, 2): crosses 4 lines” sits across the level lines. In L2/fig10 “velocity (3, 2)” and “gradient” are crossed by grid lines. In fig33 the right-hand sphere's “min” is overdrawn by the cyan path. All are legible. Fix: give these labels a background halo (paint-order stroke) or offset them.

## Verified clean
- **Outcomes:** all eleven blueprint outcomes are taught in order with worked numbers: charts and seams, tangent vectors and differentials, the induced metric, the metric gradient and projection, length/area/distance (with local and global qualifications and Hopf–Rinow hypotheses), Exp/Log/retraction with the antipode, Levi-Civita derivation and polar straight line, transport, warped-metric curvature and Theorema Egregium, applications (means, SPD, Fisher incompleteness, Poincaré) and a checked Rayleigh optimization with Hessian classification.
- **Conditions:** the necessary conditions are present:
  - regular level set; positive definite;
  - transport closed form only on non-antipodal shorter arcs;
  - Gauss–Bonnet for compact boundaryless surfaces;
  - Bonnabel's step-size and compactness hypotheses;
  - the geomstats/NumPy 2.4 caveat dated.
- **Reading flow:**
  - the shared opening has a summary, prerequisites with section-level links and a first-pass route that names “Deeper” subsections;
  - figures sit before their walkthroughs, without card chrome;
  - each section opens with a bridge from the previous one (for example §6 starts from §5's ambient test);
  - one running example (circle/sphere, f = 2x − y) carries §§1–5.
- **Colour:** lavender and rose name the θ/φ (and chart) identities and are stated in captions. Amber is the selected result and cyan dashed the comparison, used consistently across fig09, fig11, fig16, fig22, fig28 and fig29, as the module vocabulary requires. No green or olive appears.
- **Labs:** L1–L8 show results immediately, with no prediction gate. Each has one or two sliders plus Reset under the drawing and a live readout.
- **Rendering:** page width equals the viewport at all layouts, with no console errors. The raw-text scan hits only programme file names. Sub- and superscripts render as glyphs.
- **Practice:** 13 tasks with hints and explained solutions. They change numbers and contexts; one includes a library confirmation (geoopt).

## Corrections (2026-10-21, topic author)

Lesson files changed: the topic entry, `differential-geometry-reading-models.js`, `DifferentialGeometryReadingPrimitives.jsx`, `DifferentialGeometryFoundationDrawings.jsx`, `DifferentialGeometryCurvatureDrawings.jsx`, `DifferentialGeometryReadingLabs.jsx` and `differential-geometry-reading.css`. Stable IDs, anchors and URLs are unchanged.

| Finding | Resolution | Check |
|---|---|---|
| Minor 1 (Deeper: orthogonality constraints run-on) | Split into separate sentences: tangent condition; definition of sym(A) = (A + Aᵀ)/2; the embedded-metric gradient Z − X sym(XᵀZ), reducing to (I − xxᵀ)Z for one column; the canonical metric gives a different formula. | Read at all three layouts. |
| Minor 2 (labels small at 768 px, 200 % text) | Labels now respond to root text size. Each drawing measures its painted width and the root font size (a 1rem probe observed by ResizeObserver) and sets `--dgr-ls`, so an 11-unit label paints at ≥ 0.62 of the root size (capped at 1.7×). Axis ticks and stacked lines use em offsets so spacing grows with the labels. Label-dense figures recompose in compact layouts: DG21 (flat triangle moves below the sphere), DG23 (torus below the sphere), DG32 (grids stack), DG17 (repeated "r =" dropped). Sentence-length notes inside lab SVGs (L1, L2, L4, L5, L7, L8) became wrapping keys under the drawing. Long numeric labels that repeated captions were shortened. Captions of the recomposed figures name panels ("Sphere:", "Torus:", "First grid:") instead of Left/Right. | `browser-check-r4.cjs`: smallest label/root ratio 1.04 desktop, 0.67 at 390 px, 0.62 at 768 px with 200 % text; no label outside its drawing or overlapping another at any layout. |
| Minor 3 (L5 polar lab draws no cancellation) | L5 now draws, at the selected point, r″ along ∂<sub>r</sub> (pale arrow) and the connection term −r(ψ′)² drawn back from its tip (cyan dashed, offset sideways), closing at the point. r″ varies by a factor ≈ 500 over the controls, so both arrows share one length per state (20–60 units, increasing with r″), stated in the key; the readout gives the values. | `check-corrections-r4.py`: cancellation exact and arrows inside the drawing over the full t × b grid; browser sweep of 453 lab states per layout with no mark outside a drawing. |
| Minor 4 (no picture of Rm in §7) | New DG33 before the definition: a coordinate cell θ ∈ [50°, 80°], φ ∈ [0°, 40°] with sides X (amber) and Y (cyan dashed); Z carried p → q in both orders; the dotted gap labelled "gap ≈ Rm(X, Y)Z". New bridge prose explains why the orders disagree and that the gap shrinks with the area. Model `cellTransport` gives the values. | `check-corrections-r4.py` integrates the transport ODE independently: arrivals 53.0541° and 34.2885°, difference 18.7656° = area 0.327521 (K = 1), gap 0.326059 vs ‖Rm(X, Y)Z‖ 0.280021, ratio 1.10 / 1.05 at half / quarter size, and the sign of (Y then X) − (X then Y) along +Rm. |
| Minor 5 (interior label crossings) | Label halo is now 0.42 em (paint-order stroke), so lines behind labels are erased at every label scale. DG08, the review's fig07 ("v = (3, 2)"), moved off the level lines and shortened; L2 "velocity (3, 2)" and "gradient" carry the halo, "unit ellipse" moved above the ellipse; DG29 reference points and labels are painted after the traces and "min" sits below its point. | Contact sheets looked at (below). |
| Notation | ∂<sub>r</sub>, ∂<sub>ψ</sub>, ∂<sub>θ</sub>F, ∂<sub>φ</sub>F now use real subscripts in the DG06 caption and labels, the DG17 caption and the L5 key. | Raw-notation and literal undefined/null/NaN/Infinity scans: none at any layout. |
| Practice leaks | None found by the review; rechecked after the changes. The new DG33 and L5 values do not appear in any practice solution, and no practice-solution decimal appears in body, captions, labels or lab readouts. | `check-corrections-r4.py` leak section. |

Checks: `docs/teaching/math-foundations-reading-flow/differential-geometry-riemannian-manifolds/check-corrections-r4.py` (passes, 0 failures) and `browser-check-r4.cjs` (production build served locally, 1280×900, 390×844, 768×1024 with 200 % text: 38 drawings, 0 console errors, 0 page overflow, 0 issues, all labs change and reset). Screenshots looked at: DG06, DG07, DG21, DG23, DG29, DG33, L2, L5 (rest and t = 2) under `runtime-fix-r4/` in the topic folder (local).

Still open: at 768 px the shared 280 px sidebar keeps the column near 411 px, so the drawings themselves stay small; that is a shared `learning-base.css` change outside this topic. In DG29's step-0.4 panel the cyan trace still passes close to "min", which stays legible through its halo.

### Follow-up after closure (2026-10-21, topic author)

| Closure finding | Resolution | Check |
|---|---|---|
| Material 1 (L4: start and Exp labels collide) | `StepLab` now takes the direction of travel from the sign of the z-component of point × tangent step. When Exp lands within 46 units of the start, "start" turns 18° against the travel and "Exp" 18° with it, so they always part. "normalized" moves 10 units further inward in that case, because at 768 px with 200% text the turned "Exp" otherwise touched it (4 states). | `check-lab-grid-r5.cjs`, every step of both sliders, 775 L4 states per layout (2,331 lab states in all): 0 overlaps, 0 out-of-box marks at 1280, 390 and 768@200%. Screenshots looked at: −105°/1 (1280, 390), 60°/0.3 (1280), −90°/0.35, −90°/0.4 and 105°/0.05 (768@200%). |
| Minor 1 (display equations scroll in their boxes) | New topic-local `FlowEquation` (in `DifferentialGeometryReadingPrimitives.jsx`). It measures the wide and the re-broken narrow form at natural width off-screen, then shows the wide form if it fits. Otherwise it shows the narrow form, and shrinks the type to no less than 0.75 only if the chosen form is still slightly too wide. Fifteen equations use it; the narrow forms only break lines (same symbols, no new notation). | `check-equations-r5.cjs`: 0 of 17 displays scroll and page overflow is 0 at 1280, 390 and 768@200%. All 15 equations were looked at, in both narrow layouts. |

Reruns: `check-corrections-r4.py` (0 failures) and `browser-check-r4.cjs` (38 drawings per layout, 0 errors, 0 overflow, 453 lab states, 0 issues; smallest label/root 1.04 / 0.67 / 0.62). `find-jsx-comma-text.mjs` on the changed .jsx: no hits. `ledger-row-proposal.json` keeps revision 4, with the hashes of the four changed files refreshed.

### Second follow-up after the closure recheck (2026-10-21, topic author)

- **L4 labels against dots, the arrow and the circle (material at 768@200%), plus the cosmetic contacts at 1280 and 390:** fixed.
  - What changed: `StepLab` no longer uses fixed radial offsets (the old `RadialLabel` was removed). It reads the drawing's label scale (`labelScale`, now exported from the primitives) and measures each label's box with `getBBox` after every render. It then places "Exp", "start" and "normalized" in that order.
  - How a label is placed: it tries positions around its preferred direction (outward for "start" and "Exp", inward for "normalized") at growing distances. It keeps the first position whose box clears all three dots, the step arrow (shaft and head), the circle, the dashed radius, the labels already placed and the drawing edge, each with a 3-unit margin. "normalized" alone may sit across its own dashed radius, whose label halo erases it.
- **Check:** `check-l4-contacts-r6.cjs` is the reviewer's `l4r6c.cjs` pointed at this build. It ran 775 states per layout and tested labels against labels, dots, lines, the arrowhead polygon, the circle and the drawing box.
  - Results: 0 problems at 1280, 390 and 768@200%, with 0 console errors. That includes 0 dot centres under a label, 0 arrow or arrowhead contacts and 0 circle contacts.
  - Screenshots looked at:
    - 1280: −180/0.35, −60/0.6 and 0/0.4;
    - 390: −135/0.85 and 0/0;
    - 768@200%: 0/1.15, −45/0.25, −150/0.7, −135/1.05, −105/1, 0/0 and 90/1.5.
- **Reruns:**
  - `browser-check-r4.cjs`: 38 drawings, 453 lab states, 0 issues per layout.
  - `check-corrections-r4.py`: 0 failures.
  - `check-lab-grid-r5.cjs`: 2,331 lab states per layout, 0 problems.
  - `check-equations-r5.cjs`: 0 of 17 displays scroll.
  - `find-jsx-comma-text.mjs`: no hits.
- **Ledger:** `ledger-row-proposal.json` keeps revision 4. Its hashes for the primitives and labs files are refreshed.

## Closure

Checked: 2026-10-21 by an independent closure reviewer, against the production build at http://localhost:4795.

Verdict: **remaining defect.** One defect is material: a label regression in L4 introduced by the correction round. Every original finding is closed.

What was checked:
- Regression scan at 1280, 390 and 768 with 200% text, with all disclosures open (`dg/scan.txt`):
  - 0 SVG overlaps or out-of-box labels;
  - 0 console errors and 0 page overflow;
  - no `undefined`, `null`, `NaN` or `Infinity`;
  - the raw-notation hits are only programme file names.
- `find-jsx-comma-text.mjs` and a scan for single-element containers on all DG sources: 0 hits.
- Full-grid lab sweep (`dg/grid.cjs`) at each layout, 2,331 states per layout:
  - every step of both sliders in L2, L4, L5 and L6;
  - both ends of each slider in L1, L3, L7 and L8.
- Generic min/¼/½/max sweep (`dg/sweep-*.txt`).
- Screenshots looked at: `dg/grid/DG33-*.png`, `dg/grid/L5-*` at the four t × b corners, and `dg/grid/prob-*`.
- All 13 practice solutions were read in the rendered page (`dg/open.txt`, lines 2650–2783). Practice 6 (r″ = 0.5 at b = 2), 9 (2.598001) and 12 (excess π/4, area π) were rechecked.

Findings from the original review:
- **Minor 1 (Stiefel run-on): closed.** The text now has four sentences, and sym(A) is defined before it is used.
- **Minor 2 (label size): closed for this topic.** Labels scale with root text, and the recomposed figures read correctly. The remaining smallness at 768 px is the shared sidebar.
- **Minor 3 (L5 cancellation): closed.**
  - The pale r″ arrow and the cyan dashed −r(ψ′)² arrow close at the point in every state, and stay inside the drawing at all four corners and all 287 grid states.
  - Readouts were recomputed: (−2, 0.25) gives r = 2.0156 and r″ = 0.007633; (2, 1.75) gives r = 2.6575, r″ = 0.163169 and ψ″ = 0.14034. Totals are 0.
  - At small r″ the arrows are only 20 units long and partly under the dot (`L5-1280--2_0.25.png`). The key says the arrows are not to scale, so this is acceptable.
- **Minor 4 (Rm picture): closed.** DG33 sits before the definition. An independent RK4 integration of V′ = −⟨V, γ′⟩γ on the embedded sphere (`dg/dg33.py`) reproduces:
  - the arrivals 53.0541° and 34.2885°, and the difference 18.7656° = area 0.327521 rad;
  - gap 0.326059 and ‖Rm(X, Y)Z‖ 0.280021;
  - ratios 1.10 at half size and 1.05 at a quarter;
  - the gap is aligned with +Rm (cosine 0.96).

  Labels are clear at all three layouts. The DG33 values appear in no practice task.
- **Minor 5 (label crossings): closed.**
- **Practice leaks:** none. b = 2 is outside L5's 0.25–1.75, the 50° wedge is off L6's 15° grid, and the DG33 cell does not match practice 7.

### Material (blocks closure)
1. **L4 (`lab-sphere-step`): the start and Exp labels collide, and "start" is drawn beside the endpoints, away from the start dot.**
   - Where: `DifferentialGeometryReadingLabs.jsx`, StepLab, around lines 158 and 170–171.
   - Cause: the correction raised the near-start threshold from 30 to 46 units and the turns from ±14° to ±18°. The turn sign is fixed, so when the step runs clockwise the turned labels move towards each other.
   - Reachable states: 6 of 775 at 1280 and at 390, for example start −105° with step 0.95–1.1 (`prob-1280-lab-sphere-step--105_1.png`). At 768 px with 200% text it happens in 24 states, from −105° to 105° with steps 0.05–1.1, including −90°/0.4 (`prob-768z-…`).
   - Required fix: take the sign of each turn from the direction of travel, for example the sign of the cross product of the point and the Exp endpoint, so that "start" always turns away from Exp. Alternatively, place both labels by their actual separation in painted units. Then rerun the L4 grid at all three layouts with 0 overlaps.

### Minor
1. At 390 px, 10 display equations scroll inside their KaTeX wrappers; at 768 px with 200% text, 15 do. The page itself does not overflow. This was not raised originally and is not a regression. The Topology lesson fixed the same thing with a container-query line break, if you want to follow it.

Scratch: `conformance/closure/dg/`.

### Closure recheck (2026-10-21, independent reviewer)

Against the production build at http://localhost:4795, at 1280, 390 and 768 px with 200% text. Scratch: `conformance/closure/dg/` (`l4r6b.cjs` → `r6b.txt`, `r6b/*.png`; `l4r6c.cjs` → `r6c.txt`, `r6c/*.png`; `eqvis.cjs`).

Verdict: **remaining defect (material, 768@200% only).** The start/Exp collision is closed and the display equations no longer scroll. But in the L4 grid at 768 px with 200% text, labels still cover dots and a line runs through a label.

- **L4 start/Exp collision: closed.** The L4 grid ran every step of both sliders: start −180…180 by 15, step 0…1.5 by 0.05, which is 775 states per layout. Text-on-text overlaps were 0 and out-of-box labels were 0 at all three layouts, with 0 console errors. The states the earlier closure flagged now part correctly: −105/1, −90/0.4, 105/0.05 and 45/0.65 (`r6b/L4-*-sample-*.png`).
- **L4 labels against dots and the path.** This check sampled the step arrow, the dashed radius and the circle through each label box, and tested each dot against each label box.
  - **1280 and 390:** clean, apart from cosmetic contacts. The arrowhead touches the top of "Exp" in 32–33 states, for example −180/0.35 (`r6/L4-1280--180_0.35.png`). "normalized" grazes the cyan open circle at −60/0.6 at 1280.
  - **768 px with 200% text (material).** Labels touch dots in 190 of the 775 states.
    - In 7 states a dot's centre lies inside a label box, so the dot is hidden: −180/1.15, −135/0.75, −45/0.25, −45/0.65, −45/1.05, 0/1.15 and 180/1.15.
    - At 0/1.15 the amber Exp endpoint is hidden under "normalized" and "Exp" (`r6c/L4-768z-0_1.15.png`).
    - At −45/0.25 the start dot and the start of the arrow are under "normalized" (`r6c/L4-768z--45_0.25.png`).
    - "Exp" clips its own dot in 117 states.
    - The step arrow runs through "normalized" or "start" in 24 states, for example −150/0.7 and −135/1.05 (`r6b/L4-768z--150_0.7.png`, `r6b/L4-768z--135_1.05.png`).
    - "normalized" sits on the circle in 151 states.

    The cause is that the label offsets are fixed in drawing units (r + 16 outward, r − 32 inward), while at this layout the labels are drawn about 1.7 times larger.
  - **Required fix** (`DifferentialGeometryReadingLabs.jsx`, StepLab): make the radial offsets grow with the label scale (`--dgr-ls`), or place the labels by their measured boxes. Push "normalized" inward along its radius until its box clears every dot and the step arrow. Then rerun the 775-state grid at 768@200%, with no dot centre under a label and no arrow through a label.
- **Display equations (minor): closed.** 17 display equations are visible at each layout, and none has scrollWidth greater than clientWidth at 1280, 390 or 768@200%. Page overflow is 0. The katex-display spans that report a 2 px overflow are FlowEquation's hidden measuring copies; they have empty innerText and are not visible. Type is shrunk to no less than 32/39 at 768@200%.


### Closure recheck 2 (2026-10-21, independent closure reviewer)

Against the production build at http://localhost:4795, at 1280, 390 and 768 px with 200% text. Scratch: `conformance/closure/dg/` (`l4r7.cjs`, `r7.txt`, `r7/*.png`, `r7-sheet.png`, and a rerun of `eqvis.cjs`).

Verdict: **closed (ACCEPT).**

- **L4 labels at 768@200% (material): closed.**
  - The full grid ran at each layout: start −180…180 by 15° and step 0…1.5 by 0.05, which is 775 states.
  - It tested labels against labels, dot discs and centres, the step arrow and arrowhead, the circle and the drawing box. Result: 0 problems and 0 console errors at 1280, 390 and 768@200%.
  - The only line contact is "normalized" across its own dashed radius, which the halo erases by design. It is visually clean.
  - The 15 previously flagged states were looked at, at each layout (`r7-sheet.png` for 768@200%): −180/1.15, −135/0.75, −45/0.25, −45/0.65, −45/1.05, 0/1.15, 180/1.15, −150/0.7, −135/1.05, −105/1, −90/0.4, 0/0, −180/0.35, 90/1.5 and −60/0.6. Every dot is visible, and every label sits clear of the arrow and of the other labels.
- **Display equations:** 17 are visible at each layout, none scrolls, and page overflow is 0 (`eqvis.cjs`). The raw scroll hits come only from the hidden measuring copies.

No remaining items.
