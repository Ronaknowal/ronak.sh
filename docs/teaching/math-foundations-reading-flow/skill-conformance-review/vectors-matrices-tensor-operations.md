# Vectors, Matrices & Tensor Operations — skill-conformance review

Reviewed: 2026-10-18, source as of commit 189457cd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements

Evidence: rendered page at http://localhost:4795/learn/topic/vectors-matrices-tensor-operations, desktop 1280×900 (28 tiles), 390×844 (24 tiles) and 768×1024 with `html{font-size:200%}` (61 tiles), plus per-SVG element captures and a text-box overlap/overflow scan (scratch `conformance/batch01/vec/`). Python `-B` recomputation of every practice answer and the worked numbers (`conformance/batch01/v1.py`).

## Material findings
1. [C] `VectorTensorLabs.jsx:37` `ProjectionGeometryFigure` (section 3, first picture of projection) — the claimed feature is not perceptible. The figure uses domain [-5,5] in a 340 px plane; v=(3,2) and p=(3.2,1.6) end about 8 px apart, the dotted remainder (-0.2,0.4) is invisible at desktop and phone, and the line through u is not drawn (only the u arrow). The caption says "the dotted connector from p to v is perpendicular to it", which a reader cannot see. Evidence: `vec/desk-fig03.png`, `vec/tiles/desk-t04.png`. Fix: draw the static figure on a zoomed first-quadrant frame (for example x∈[-0.5,4], y∈[-0.5,3]) with the full line through u extended across the frame (pale, dashed), a right-angle mark at p, and labels p=(3.2,1.6), r=v−p; keep the lab's fixed [-5,5] for comparisons but give it the same line and right-angle mark, and enlarge the plane (or start the lab at a fixture such as v=(1,3), whose remainder (-1,2) is long).
2. [C] `VectorTensorLabs.jsx:55` `LinearMapLab` (section 4, the topic's core "columns are basis images" picture) — on fixed [-7,7] axes the unit square, its sheared image, e₁/e₂ and the dotted head-to-tail column segments occupy roughly a 40 px area; tick label "2" overlaps the e₁ and c₁ labels at all three layouts (text-box scan: "2 | e₁", "2 | e₂", "2 | c₁"). The matrix grid below is uniformly grey, so column 1 (pale c₁ arrow) and column 2 (cyan c₂ arrow) are not tied to their matrix columns, contrary to the module vocabulary (operand ↔ matching matrix column). Evidence: `vec/desk-fig06.png`, `vec/phone-fig06.png`. Fix: use a domain that fits the presets (for example [-3,4]) or auto-select among two fixed frames with the domain shown; suppress tick labels where a vector label sits; outline/tint matrix column 1 pale and column 2 cyan-dashed to match c₁/c₂, and label the column-sum segments "2c₁" and "1c₂".
3. [C] Section 9 "Leading batch axes preserve separate examples" (`vectors-matrices-tensor-operations.jsx:174-175`) — batched matmul (B,L,H)@(H,V)→(B,L,V) and batch-shape broadcasting (5,1,2,3)@(7,3,4) are prose only, and the lesson never draws a three-axis array as an object (section 7 shows two side-by-side session slices only). Skill failure mode 15 asks that the real tensor object be drawn at least once. Fix: see diagram gap 1.
4. [B] `vectors-matrices-tensor-operations.jsx:168` "The original lesson's model has four observations…" and the code title "Retained example: four observations through an affine layer" (vector-tensor-examples `affine`) — authoring/process language reaches the learner (failure mode 12). Fix: "Extend the traced observation to a batch of four observations, three features and two scores…" and retitle the program "Four observations through an affine layer".

## Diagram and illustration gaps
1. Batched contraction over a leading axis — currently prose. Proposed drawing: two stacked 2×3 slabs (batch b=0 front, b=1 offset behind; rows token, columns hidden) beside one shared 3×2 W grid, with one tracked row (b=1, token 0) outlined amber, its three hidden cells joined to W's column 0 and arriving at output cell (1,0,0) of a stacked 2×2×2 result; axis labels "batch · token · hidden" → "batch · token · score", "H contracted" on the hidden axis. Place directly before "Embeddings (batch,token,hidden)=(2,2,3)…".
2. Projection right angle and the line through u — see material finding 1 (a zoomed redraw, not a new figure).
3. (minor) Composition column picture: `CompositionFigure` traces only x=(1,1); the following sentence "Column j of AB is A applied to column j of B" has no picture. Add a third mini-row showing e₁ → Be₁ → A(Be₁) labelled "column 1 of AB".

## Minor findings
1. [B] `VectorTensorLabs.jsx:93` figure label "C-order reshape" uses a term never taught; prose says "row-wise". Use "Row-wise reshape (3,2)".
2. [C] `VectorTensorLabs.jsx:34` the combined label "v=(−1,2) / u+v" sits at a shared tip; label u+v on the amber arrow's midpoint and v on the dashed arrow's midpoint.
3. [D] Practice "Repair a measurement pipeline" reuses the body fixture; time means, `keepdims=True` repair and zero-centred check are printed in example 09 output and section 7 prose. Only the misaligned (2,3) diagnosis is new. Change the fixture (for example a 2×3×2 ramp) so values must be recomputed.
4. [D] Example 07 (null-space offset) also carries the complex conjugate check from section 6; move the two complex lines to their own short example under "Transpose and conjugate transpose".
5. [E] At 768 px with 200% text the reading column is about 410 px wide starting near x=320 (site layout, shared by all topics), forcing the matrix-product lab into a long single column. Site-level, not lesson-level.

## Verified clean
- Coverage: all six blueprint outcomes taught in order (units/conventions §1, sums/norms/dot/projection §2–3, column images and rows §4, products and composition §5–6, rank and solvability §6, reductions/reindex/broadcast §7–8).
- Numbers recompute: u+v, 2u−v=(−1,5) √26, projection α=8/5, p=(3.2,1.6), r=(−0.2,0.4); resources [[11,8],[15,12],[13,10]]; practice answers [[4.5,2],[−5.5,2]], session means [[3,4,5],[6,7,8]], α=−1/2, r=(−7/2,7/2), [22,16]/[23,16]/[24,16]/[26,20], X@Rᵀ=[[1,0,1,2],[0,2,0,2]], affine 1.31/1.98.
- Conditions present: projection requires u≠0; cosine undefined at zero; orthonormal frame for the angle formula; associativity "in exact arithmetic"; conjugate transpose for complex inner product.
- Good drawings in reading order: shape anatomy (displacement, matrix and tensor slices with one tracked value), head-to-tail addition, basis/length triangle, rank-loss input/output planes with lost direction, transpose vs reshape tracked value, wrong/right broadcast grids, affine contribution graph. Matrix product lab is live, steps advance real contributions, no prediction gate.
- No page-level horizontal overflow at 390/768/1280; no console errors; no raw TeX in learner text; no green/olive marks; figures have no card chrome.
- Scratch (`vector_tensor_scratch.py`) and NumPy routes both present and explained; practice has hints and solutions in disclosures.

## Corrections

Author: topic author, 2026-10-19 (not independent; reviewer confirmation pending). Files: `src/learn/data/topics/vectors-matrices-tensor-operations.jsx`, `src/learn/components/lesson-labs/VectorTensorLabs.jsx`, `VectorTensorFigures.jsx`, `vector-tensor-labs.css`, `src/learn/data/vector-tensor-examples.js`. Models and the scratch programme are unchanged.

Checks (scripts in the local topic folder `docs/teaching/math-foundations-reading-flow/vectors-matrices-tensor-operations/`):
- `check-conformance-fixes.cjs` — private production build served on 127.0.0.1:5861; 1280×900, 390×844 and 768×1024 with `html{font-size:200%}`. Stale-build guard on new text; page overflow 0 at all three; rendered-text scan for raw `_`, `^`, `{}`, TeX outside code/KaTeX: 0 hits; SVG audit of every figure (text inside viewBox, no label-box overlaps, lines inside): 0 problems. Sweeps: projection lab 867 states (3 directions × v on a 0.5 grid over [−4,4]²) and linear-map lab 2023 states (7 presets × x on the full 0.25 grid over [−2,2]²) at desktop and zoom: 0 problems, readouts finite. Result `conformance-fixes-browser.json`.
- `check-practice-leaks.py` — every practice answer and distinctive setup searched in the rendered body (practice and disclosures removed) and every programme's printed output (floats normalised), plus reachable projection/linear-map/reduction lab states; recomputes every new number. 0 hits; self-test confirms the retired leak `[[3,4,5],[6,7,8]]` is detectable. Result `conformance-fixes-leaks.json`.
- `node scripts/verify-vector-tensor.mjs` (Python 3.12.8, NumPy 2.4.4): 11 programmes match displayed stdout; model oracle passes.
- Screenshots looked at (desktop, phone, zoom): combination, projection figure, projection lab (default, near-coincident, extreme), linear-map lab (default, identity, stretch extreme), composition, reindex, batched contraction.

| Finding | Resolution | Check |
|---|---|---|
| M1 projection figure imperceptible | `ProjectionGeometryFigure` redrawn on a zoomed equal-scale frame x∈[−0.5,4], y∈[−0.5,2.5] (72 px/unit; r is 32 px long): pale dashed line through u across the frame, right-angle mark at p, labels u=(2,1), p=(3.2,1.6), v=(3,2), r=v−p. Lab keeps fixed [−5,5] but is enlarged (34 px/unit), draws the same line and right-angle mark, labels r, and starts at v=(1,3) (α=1, p=u, r=(−1,2)); prose names the new start. `CoordinatePlane` gained greedy label placement that avoids other labels, endpoints, axis letters and origin, and drops tick labels under labels. | browser audit + sweep; screenshots |
| M2 linear-map lab tiny, tick overlaps, matrix not tied to columns | Sliders narrowed to [−2,2]; two fixed shared frames, [−3,4] whenever every mark fits (1907/2023 states) else [−5,5], named above both panels. Matrix column 1 solid pale and column 2 dashed cyan with headers "column 1 = c₁", "column 2 = c₂"; dotted pale/cyan column-sum segments labelled e.g. "2c₁", "1c₂" (omitted when too short; the readout always states them). | sweep 2023 states × 2 layouts, 0 overlaps |
| M3 / gap 1 batched contraction prose-only | New `BatchedContractionFigure` before "Embeddings (batch,token,hidden)…": two stacked X slabs (b=0 front, b=1 behind; token rows, hidden columns; values from the tokens programme), shared W with dashed cyan column 0, routes from the amber row (b=1,t0)=6,7,8 into W rows, amber arrow to output cell (1,0,0)=14 in a stacked (2,2,2) result; axis lines "batch · token · hidden" → "batch · token · score", "hidden: contracted". Narrow columns get three stacked panels (row strip beside W) that scale with the column: labels 22 px at 768/200 %, 20 px at 390. | audit; screenshots; 14 recomputed |
| M4 process language | "Extend the traced observation to a batch of four observations…"; programme retitled "Four observations through an affine layer". | stale-build guard asserts absence |
| Gap 2 | Same as M1. | — |
| Gap 3 composition column | Third chain e₁ → S e₁=(2,0) → R(S e₁)=(0,2), "column 1 of the product RS"; caption "All nine plots"; lead sentence added. | RS[:,0]=(0,2) recomputed |
| m1 C-order | "Row-wise reshape (3,2)" (label and aria). | guard |
| m2 combined tip label | Labels at midpoints: "v=(−1,2)" on dashed v, "u+v=(1,3)" on amber arrow. | screenshot |
| m3 practice leak | "Repair a measurement pipeline" now uses a new greenhouse log G (day, hour, sensor), shape (2,2,2): hour means [[4,12],[10,3]], repair shape (2,1,2), wrong subtraction gives day 0 hour means [−3,4.5]. Also fixed a leak the review did not list: "Extend the scratch pipeline" asked for the ramp session mean printed by the reduction programme; it now uses new readings [[[1,4,2],[0,3,5]],[[5,2,6],[2,1,3]]] (session means [[3,3,4],[1,2,4]], time means [[0.5,3.5,3.5],[3.5,1.5,4.5]]). | leak scan 0 hits |
| m4 complex lines in null-space programme | Moved to new programme `conjugate` under "Transpose and conjugate transpose"; null-space prose no longer mentions them. | verifier 11/11 |
| m5 site reading column at 768/200 % | Not lesson-owned; left open for the site layout (shared CSS). | — |

Open: m5 (shared layout). The matrix-product lab accepts any typed matrix, so a learner can type the resource-order practice inputs; that is a calculator, not a pre-set leak. Coordinates in the linear-map and projection lab SVGs use 15 px labels at scale ≈1, so at 768/200 % they are about half the prose size, as in the lesson's other plane figures.


## Closure

Reviewer: independent, 2026-10-19. Source: working tree on 189457cd (uncommitted fix pass), rendered from the fresh production build at http://localhost:4795.

Evidence (scratch `conformance/batch01/closure/vec/`):
- Per-figure captures at 1280, 390 and 768@200% for the combination, projection figure, projection lab, linear-map input/output, composition and batched contraction (`figs/`).
- Linear-map lab: every preset (identity, shear, reflect, rotate, stretch, collapse, zero) at x=(2,2), at 1280 and 768@200% (`figs/*-map-*.png`).
- Rendered-text scan at all three layouts: raw notation, empty headings, duplicates, SVG text overlap or out-of-box text, overflow, page errors, and 19 practice-answer strings.
- Python `-B` recomputation of the new numbers:
  - Greenhouse hour means [[4,12],[10,3]].
  - Centred values: day 0 [[−1,−2],[1,2]], day 1 [[−2,−2],[2,2]].
  - Wrong-broadcast day 0 [[−1,−2],[−5,11]], with hour means [−3,4.5].
  - New scratch readings: session means [[3,3,4],[1,2,4]]; time means [[0.5,3.5,3.5],[3.5,1.5,4.5]].
  - Batched cell (1,0,0) = 6·1+7·0+8·1 = 14; output slabs [[2,−1],[8,−1]] and [14,−1] match the tokens programme.
  - RS e₁ = (0,2).
  - Projection lab start v=(1,3): α=1, p=(2,1), r=(−1,2); v=(−1,2) gives p=0.

| Finding | Status | Evidence |
| --- | --- | --- |
| M1 projection figure | Closed | Zoomed equal-scale frame. The dashed line through u, the right-angle mark, a visible r=v−p and labelled u, p and v all render (`figs/desk-Zoomed_first_quadrant.png`). The lab draws the same line and mark at a larger scale, starting at v=(1,3) (`figs/desk-v_1.png`). |
| M2 linear-map lab | Closed | Frames are [−3,4] or [−5,5], named above both panels. Matrix column 1 is solid pale and column 2 dashed cyan, with headers "column 1 = c₁ / column 2 = c₂". Column-sum segments are labelled. The scan found 0 tick/label collisions. |
| M3 / gap 1 batched contraction | Closed | `BatchedContractionFigure` shows stacked X slabs, the shared W with dashed column 0, the traced row (b=1,t0)=6,7,8 → 14 at (1,0,0), and axis annotations. It becomes three stacked panels at 390 and 768@200% (`figs/*two_stacked_slabs.png`). Numbers verified. |
| M4 process language | Closed | Rewritten sentence; programme renamed "Four observations through an affine layer". |
| Gap 2 | Closed | Same as M1. |
| Gap 3 composition column | Closed | Third chain e₁ → (2,0) → (0,2), captioned as column 1 of RS (`figs/desk-start_1_1.png`). |
| m1 C-order | Closed | "Row-wise reshape (3,2)". |
| m2 combined tip label | Closed | Midpoint labels "v=(−1,2)" and "u+v=(1,3)" (`figs/desk-Move_2_1_.png`). |
| m3 practice reuse | Closed | New greenhouse fixture and new scratch-pipeline readings. The scan found none of the answer strings in the body: hour means, [−3,4.5], session/time means, [[4.5,2],[−5.5,2]], [22,16]/[23,16]/[26,20], X·Rᵀ, (3−2t,t), (−7/2,7/2), or the retired [[3,4,5],[6,7,8]]. The only hits, "(−1,5)" and "√26", are inside the section-2 exercise's own solution disclosure. |
| m4 complex lines | Closed | Separate `conjugate` programme under "Transpose and conjugate transpose". |
| m5 site reading column at 768/200% | Open, coordinator-owned | Shared layout, not lesson source. |

Matrix-product lab as a possible leak: I agree with the author. The lab starts on the body fixture. The practice's [4,2] order and changed recipe have to be typed in by the learner, so it is a calculator used after the learner chose the setup. No default or preset state shows the answers, and it cannot answer the label-order explanation. Not a leak.

Regression scan at 1280/390/768@200%:
- 0 raw notation, 0 empty headings, 0 duplicate paragraphs or sentences.
- 0 SVG text overlaps or out-of-box text.
- No page overflow, no page errors.

The faint red/blue fringes on tick numerals in screenshots are ClearType sub-pixel antialiasing. The CSS fill is pale #b3a88f.

New minor finding:
1. [C] In the linear-map lab at the shear preset with x=(2,2) on the [−5,5] frame, the "c₂" and "2c₁" labels sit close together near the origin (`figs/desk-map-shear.png`). They are legible and do not overlap.

Verdict after corrections: accepted. All material findings and diagram gaps are closed. m5 stays open as a shared site-layout item.
