# Multivariate Calculus & Gradients — skill-conformance review

Reviewed: 2026-10-18, source as of commit 189457cd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements

Evidence: production build at http://localhost:4795/learn/topic/multivariate-calculus-gradients.
- All 49 figures were captured at three settings: 1280×900, 390×844, and 768×1024 with `html{font-size:200%}`.
- All 8 `[data-mvc-lab]` regions were captured at desktop width.
- Overflow probes: `ovf*.cjs` and `eq*.cjs`, in the scratch folder `conformance/batch02/multivariate-calculus-gradients/`.
- Numbers were recomputed by hand and with Python, listed under Verified clean.

## Material findings
1. **[E] Display equations are cut off at 768 px with 200% text, and the reader cannot recover them.**
   - Nine of the lesson's KaTeX displays are wider than the 411 px column (scrollWidth 456–554 px). Examples: the partial-derivative limits at line 50, the expansion at line 57, the Taylor model at line 146 and the steepest-direction result at line 107.
   - None of them sits inside a horizontal scroll container. `body` has `overflow-x:hidden`, so the right side of each fraction is simply removed. The screenshot `tab200-eq.png` shows "f(x+h,y)−f(x" cut at the column edge. The document's scrollWidth is 873 against a 768 viewport, but the page cannot be scrolled.
   - Other lessons wrap displays in a scroller (Tensor uses `.ef-equation-scroll`), so the same failure is avoidable here.
   - Fix: wrap `MathBlock` in an `overflow-x:auto` container. Better, break the long lines further at narrow widths, for example putting the limit fraction and "=2x" on separate rows.
2. **[C] Lab controls sit far below the visual they change.** All eight labs put their controls in one row at the bottom, after several tables. The labs are 1,010–1,709 px tall at desktop.
   - Example: in the descent lab C38 (`lab-L07.png`), the η and iteration sliders are about 1,200 px below the trajectory plot. You cannot move η and watch the path at the same time.
   - In C38, the trajectory axes also "adapt together". At η=0.6 the y-coordinate growth is absorbed by rescaling, which the skill forbids ("an input change must not silently erase a magnitude change through automatic rescaling").
   - Fix: put each lab's control row directly under its primary drawing. Move the "Full update trace" and factor tables below the controls, or into the text equivalent. Give C38 a fixed domain (for example ±6) with a clipped-path marker when the iterate leaves it.
3. **[D] Practice "Repair a smoothness argument" is answered in the body.** At lines 231–232, the exercise asks the learner to refute the claim "with the lab's function". The body (line 81, figure F14 caption "every nonzero nearby value is 1/2") and the checkpoint already contain the whole refutation, including the parabola value 1/2. Fix: use a new function, such as h(x,y)=x³y/(x⁶+y²) along y=x³, or xy²/(x²+y⁴) along x=y². The learner then has to find the bad path and its constant value themselves.

## Diagram and illustration gaps
1. **Material: the tangent plane touching the graph, with the remainder gap.**
   - Current state: in C09 (F09) and C10 (F10), the affine plane z=3+2(x−1)+4(y−1) is drawn as unbounded dashed parallel lines over the whole ±2 domain. Because its slope is steep, most of the lines fall far below the input plane (`F09zoom.png`). Neither the point of tangency nor the remainder can be seen in the 3-D view. Only the 1-D slice plot below the surface carries the remainder.
   - Blueprint outcome 2 ("tangent-plane prediction and its remainder") needs the canonical picture.
   - Proposed drawing: a bounded translucent amber patch for x,y∈[0.6,1.4], touching the bowl at (1,1,3).
     - Draw its two edges through the point along the slice tangents (1,0,2) and (0,1,4), labelled "x-slice tangent" and "y-slice tangent".
     - At the displaced input (1.1,0.95), draw a vertical dotted segment from the patch, at affine height 3, up to the surface, at 3.015. Label it "remainder 0.015".
     - Reuse the same camera as C01–C03.
2. **Material: the gradient field over contours, and descent on the contour map.**
   - Current state: F17 draws the gradient arrow (6,−8) and the contour ellipses in two separate panels. The arrow is not placed at (3,−2) on its level curve.
   - The descent lab C38 draws the trajectory on bare axes with no level curves. The prose about larger y corrections and y oscillation at η=0.49 therefore has no geometric support.
   - Proposed drawing:
     - One contour map of x²+2y² at levels 1, 3, 9, 17. Draw short gradient arrows at 8–12 grid points, each perpendicular to its contour. Highlight the arrow at (3,−2) in amber with its value (6,−8).
     - Reuse this map as the background of C38.
     - Preset the trajectories so they read on the contours: η=0.1 converges smoothly, η=0.49 zig-zags across the narrow y direction, and η=0.6 escapes.
3. **Minor: the Lagrange tangency picture.** F27/F28 show the objective lines and the circle. Adding the parallel ∇f and ∇c arrows at the maximiser, labelled "∇f=λ∇c, λ=1.118", would tie the drawing to the displayed equation at line 135.

## Minor findings
1. **[E] F03 contour panel clipping:** the right-hand contour panel clips the ellipse x²+2y²=3 at its right edge on desktop. The x-range label shows −2…0 only. Widen the panel or reduce its scale.
2. **[C] Figure headings and repeated tables:** every figure has a bold heading inside the figure (for example "From two input coordinates to one graph height"), plus "arrow coordinates" tables that repeat the drawing. Replace the headings with lead sentences, and move the coordinate tables into the text equivalent (skill: no figure titles; drop tables that repeat the drawing).
3. **[E] Missing spaces** in prose and figure text:
   - Prose: line 26 "sections1–8", line 114 "rate is√8", line 216 "bottom(t,0)", "field(2x,4y)", "field(−y,x)", line 248 "tangent(0,1)", "is(1,0,1)", line 250 "Velocity(−1,2)", "from(0,0) to(2,1)", line 254 "section4".
   - Figure text: F20 "speed0 … exactly0", F21 "between−10 and10", F15 "rates1+.5 and4/3", F14 "is1/2", F39 heading "between−1 and1".
4. **[B] Lab C20 (line 103)** has no lead sentence stating its question or controls; the previous paragraph ends on zero speed. Add one sentence before it.
5. **[C] Practice programme framing:** the "Implement and check the changed quadratic tasks" programme prints six-step trajectories for the practice quadratic. The prose invites the learner to compare before running it, which is acceptable. Still, keep it after the solutions' disclosure or say explicitly that its output contains the answers.

## Verified clean
- **Foundational visual coverage:** the basic object is drawn well before any behaviour plots. C01–C03 show the oblique 3-D bowl with its input-plane projection, the two frozen-coordinate slice planes and a horizontal level cut projected to the contour. C26 contrasts the graph normal with the level normal in 2-D. The axes use amber for x and cyan for y consistently, and there is no green or olive.
- **Correctness (recomputed):**
  - Secants 2.1/2.05/1.9 and 3.9; Δf=0.015 for δ=(0.1,−0.05), with remainders 0.00375 and 0.0009375.
  - Directional rate 22/5. Steepest √20≈4.472. Rates −2.8 per distance and −14 per time.
  - Weighted steepest direction (2,1)/√8 with rate √8. Non-additive ray rates 1, 1/2 and 4/3. Chain rule 6t.
  - Circle extremes ±(2,1)/√5 with value ±√5 and λ=√5/2≈1.118. Hessian eigenvalues 3±√5.
  - Descent (2.4,−1.2) with loss 8.64, and the factor table.
  - Power: 20.001961 W and 0.004 W/mV. 0.5⁴⁰≈9.095×10⁻¹³ and 2⁴⁰≈1.100×10¹².
  - Gradient (−1.317642,1.44); JVP −4.075284 and −1.822523. Loop integrals 0 and 2.
  - Practice: −0.029, rate 0.6, interval η<1/3, ±(6/5,−8/5) with λ=±5/4, 0.039498 W, √10, graph normal (1,0,1).
- **Necessary conditions are retained:** differentiability for Dᵤf=∇fᵀu; continuous partials on a neighbourhood as sufficient, not necessary; ∇c≠0 for multipliers, with the singular counterexample; C² for a symmetric Hessian; semidefinite cases inconclusive; η-interval only for the quadratic; C¹ and a piecewise C¹ path for path independence.
- **Coverage:** all eight blueprint outcomes have a section. The labs carry no prediction gates and no card chrome (border 0, transparent).
- **Rendering at other sizes:** no figure overlaps were found at desktop. Phone (390) shows inner figure scrollers only; page overflow is 0.

## Corrections (2026-10-19, author)

Scope: this topic's files only. Changed: `src/learn/data/topics/multivariate-calculus-gradients.jsx`, `src/learn/components/lesson-labs/MultivariateCalculusDrawings.jsx`, `MultivariateCalculusFigures.jsx`, `MultivariateCalculusFlowLabs.jsx`, `multivariate-calculus-flow.css`, `src/learn/data/multivariate-calculus-flow-models.js`. Check scripts and receipts are in the local topic folder `docs/teaching/math-foundations-reading-flow/multivariate-calculus-gradients/`: `check-conformance-corrections.cjs` (browser: equations, control placement, full-range lab sweeps, static-figure bounds/overlaps, rendered-text notation scan, screenshots) with `conformance-corrections-receipt-2026-10-19.json`; `check-practice-leaks.cjs` with `practice-leaks-receipt-2026-10-19.json`; `check-correction-numbers.py` (every added or changed number). Builds went to a private `dist-fix-multivar` served on port 5867, checked at 1280×900, 390×844 and 768×1024 with 200% root text.

| Finding | Resolution | Check |
| --- | --- | --- |
| M1 equations clipped at 768/200% | Every display is wrapped in a focusable `overflow-x:auto` region (`Display` in the topic file, `.mvc-equation` CSS). The ten displays were also re-broken (Δ-notation numerators, "=2x" and Taylor terms on their own rows), so none needs to scroll. | Receipt: 0 displays outside a scroller and 0 needing scroll at all three settings; document scrollWidth equals the viewport. |
| M2 controls far below the drawing; C38 auto-rescaling | Each lab passes its control row and readout into the figure, which places them directly under the primary drawing; secondary curves, product strips and tables follow the controls. Duplicate tables were dropped (arrow coordinates, selected coordinates, products, AD rows, lab-state tables). C38 now uses the fixed ±6 contour map with clipping and a rose "leaves the map at n = k" marker; η step 0.01 so 0.49 is reachable; the loss axis starts at 0. | Receipt `controlGap`: 11 px desktop/phone, 22 px at 200% for all eight labs. Sweep: 674 control states, 0 marks outside a drawing, 0 label overlaps, finite readouts. Screenshots of C38 at η = 0.1, 0.49, 0.6. |
| M3 smoothness practice answered in the body | New object and context: a sensor score k(x,y)=4xy²/(x²+y⁴), with a teammate's report to refute. The constant is 2 along x=y² (4m/(1+m²) along x=my²). Hint and solution were rewritten. | `check-correction-numbers.py`; leak check shows no task phrase in the body, captions, SVG text, text equivalents, lab extremes or programme outputs. |
| Gap 1 tangent plane and remainder | C09 is a close-up with the same camera (x,y ∈ [0.5,1.5]). It shows a bounded amber patch for x,y ∈ [0.6,1.4] touching at (1,1,3), with labelled x-slice (amber) and y-slice (cyan, dashed) tangent edges. Lab C10 adds the moved input and a dotted remainder segment, defaulting to s=4 (remainder 0.24, about 14 px). At s=1 (0.015) the prose points to the magnified side view. | Screenshots C09, C10 s=4 and s=1 at all settings; numbers in `check-correction-numbers.py`. |
| Gap 2 gradient field on contours; descent on contours | C17 keeps the component assembly and adds a contour map of x²+2y² at levels 1, 3, 9 and 17. It has ten gradient arrows (×0.2), each perpendicular to its level curve, and the amber ∇f=(6,−8) at (3,−2) on level 17. The same map is the C38 background. A prose paragraph after C38 reads η = 0.1, 0.49 and 0.6 on it. | Screenshots C17, C38 (three η) at all settings. The η = 0.6 path leaves at n = 4 (y₄ = −7.6832), checked in the script. |
| Gap 3 Lagrange tangency | C27 tags ∇f (amber), ∇c (violet) and the tangent at the maximizer, with "∇f = λ∇c" and "λ ≈ 1.118". In the moving lab C28, a legend under the controls replaces the tags, because moving tags collided in the sweep. | Static-figure scan clean; C27 screenshot. |
| m1 F03 clipping | C03 (and C26) panels are stacked instead of using the half-width pair. | Screenshots C03 and C26. |
| m2 figure headings and repeated tables | Visible figure titles were removed (they remain the accessible name). A lead sentence before each figure now introduces it (about 35 added, with duplicates checked against the following prose). Coordinate tables moved into each SVG's `<desc>` text equivalent, and arrows got short on-drawing tags. | Diff reread in page order; static-figure overlap scan. |
| m3 missing spaces | All listed prose and figure strings were fixed, plus other glued strings found (10V, 4W/V, h=1e−4, status[[0,0]], 2 xy). `fmt` now prints a real minus and a×10ⁿ, never e-notation. Raw `fₓ/fᵧ/λmax` are now real `<sub>`. | Rendered-text scan: 0 raw `_ ^ { } \` and 0 glued word–number pairs at all settings. |
| m4 C20 lead | One sentence states the lab's question and its two controls. | Read in page. |
| m5 practice programme | The programme now sits in a disclosure whose summary says its output contains the answers to exercises 1 and 4. C48 and C49 (normals and x²−y⁴ cuts), which drew practice answers, moved into those exercises' solutions. | Leak check. Remaining string coincidences are listed with reasons in the receipt. |

Other changes: drawings now shrink to the column, never below 65% of their pixel width or 45% of their rem width. Smallest label: 10.4 px at 390 px and 14.4 px at 768 px with 200% text (it was 32 px, but most drawings needed sideways scrolling). At 390 px every 2D plane, curve and contour map fits. At 768 px with 200% text the planes fit, while curves and the contour maps keep a short internal scroll of about 30–60 px; the C38 map screenshot shows the trajectory fully visible. Still scrolling at both narrow settings (recorded, not redesigned): the 3D surfaces (C01–C03, C05, C09/C10, C26, C33, C48), the product strips (C08, C18–C20, C23–C25, C30, C31, C40, C41, C45) and the AD graph (C43/C44). The receipt lists every scrolling drawing per setting.

Not independently reviewed. Next: the reviewer confirms these corrections.

## Closure

Independent closure review, 2026-10-19, read-only. Source is commit 189457cd plus the working tree, checked against the current build at http://localhost:4795.

Evidence:
- All 49 figures captured at 1280×900, at 390×844, and at 768×1024 with `html{font-size:200%}`, in the scratch folder `conformance/batch02/closure/multivariate-calculus-gradients/`.
- Display-equation and unscrollable-overflow probes (`eq.cjs`, `ovf4.cjs`).
- A rendered-text leak and duplicate scan.

**Verdict: accepted.** All three material findings and both material diagram gaps are closed. One recomposition follow-up is recommended (residual 1), but it does not block acceptance.

**Material findings**
- **M1 (equations): closed.** At 768 px with 200% text:
  - no display is wider than its container;
  - nothing is clipped by `body{overflow-x:hidden}`;
  - the document is no wider than the viewport.
- **M2 (lab controls): closed.** Controls now sit directly under the primary drawing in every lab. In C38, the fixed ±6 contour map holds the trajectory and the loss axis starts at 0. The η=0.1 screenshot at 768/200% shows the path on the level curves.
- **M3 (practice leak): closed.** New object k(x,y)=4xy²/(x²+y⁴). Recomputed by hand:
  - axes: k=0;
  - line y=cx: 4c²x/(1+c⁴x²)→0;
  - curve x=y²: 4y⁴/(2y⁴)=2;
  - curve x=my²: 4m/(1+m²).

  None of k, x=y², 4m/(1+m²) or any other practice answer appears in the rendered body. The only hit for "1/3" is inside a programme's source. C48 and C49 now sit inside the solutions of the normals and x²−y⁴ exercises.

**Diagram gaps**
- **G1: closed.** C09 shows a bounded amber tangent patch at (1,1,3) with both slice-tangent edges. C10 at s=4 draws the dotted remainder 0.24 between the plane and the surface. Readout: δ=(0.4,−0.2), height 3.24 against 3, remainder 0.24, normalized 0.536656. These agree with 0.4²+2·0.2²=0.24 and 0.24/√0.2=0.5367.
- **G2: closed.** C17 draws the contour field with perpendicular arrows. C38 uses the same map.
- **G3 (minor): closed** in C27.

**Minor findings: all closed.** Sentence scan finds no duplicated sentences, no empty headings and no glued words or digits. The rendered-text scan finds no raw notation; the hits are only programme filenames.

**Shrink-to-fit trade-off (coordinator's question)**
- **2-D planes, curves and contour maps:** acceptable. Labels of about 10.4 px at 390 px and 14.4 px at 768/200% stay legible in the screenshots. This falls under the known shared narrow-column item.
- **3-D surfaces: recompose.** The surfaces themselves scale acceptably, but their margin callout column does not survive.
  - At 390 px and at 768/200%, the right-hand callouts are cut off at the scroller edge: "x-slice tang…", "y-slice tang…", "remainder 0…", "contact (1,…". See `phone-F10.png`, `tab200-F10.png` and `phone-F02.png`.
  - In C09/C10 those callouts are the only on-drawing names for the G1 tangent edges and the remainder.
  - Fix: at narrow widths, replace the callout column with short direct tags on the edges, or with a stacked legend below the drawing.
- **AD graph (C43/C44): recompose.** At 390 px the right-hand nodes and the output node (x²×y, then sum) are off-screen.
  - Fix: stack the graph vertically at narrow widths, inputs at the top and output at the bottom.
- **Product strips:** a horizontal scroll inside the strip is acceptable. The sum is restated in the caption ("0.2 − 0.2 = 0").

**Residual (recommended, not blocking)**
1. Recompose the 3-D callouts and the AD graph for narrow widths, as described above. Desktop is unaffected, and the prose and readouts name each value, so a learner is not blocked.

### Narrow-width follow-up (2026-10-19, author, after reviewer closure)

- **Clipped 3D callout labels (C01–C03, C05, C09/C10, C26, C33–C35, C48).** Each callout now ends in a numbered marker beside the drawing. Its words are in a reflowing numbered key below the drawing, so no label text is cut at any width. The SVG canvas is about 160 user units narrower. In labs C05 and C10 the key follows the control row, so the controls stay directly under the drawing. Result: no surface scrolls internally at 390 px. At 768 px with 200% text the surfaces still have a short internal scroll, and every label stays readable in the key.
- **AD graph off-screen at 390 px (C43/C44).** A stacked layout (x on top, then y, x × x and sin(x), then x² × y, then the sum) is used when the figure is narrower than 640 px (container query). The wide layout is unchanged on desktop.
- **Checks.** A rerun of `check-conformance-corrections.cjs` now skips hidden SVGs. All three settings were rechecked: 674 lab states and all static figures with 0 out-of-bounds marks and 0 label overlaps, control gap 11 px (22 px at 200%), equations unchanged. The leak check rerun is clean. I looked at screenshots of C02, C09, C10, C43 and C44 at 1280, 390 and 768@200%.

**Closure addendum (2026-10-19, follow-up confirmed).** Fresh build, checked at 1280 px, at 390 px, and at 768 px with 200% text. Screenshots are in the scratch folder `conformance/batch02/closure/q/`.
- **3-D surfaces (C02, C09, C10):** callouts are now numbered markers with a numbered key below each drawing. C10 has keys 1–6. Nothing is clipped at either narrow layout.
- **AD graph (C43/C44):** stacks vertically below 640 px. At 390 px all nodes are visible, down to the "product + sine" output (−0.075961, tangent −4.075284).
- **Residual 1:** closed.
