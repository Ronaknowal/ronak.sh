# Tensor Algebra & Einsum Notation — skill-conformance review

Reviewed: 2026-10-18, source as of commit 189457cd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements

Evidence: production build at http://localhost:4795/learn/topic/tensor-algebra-einsum-notation; 48 figures captured at 1280×900, 390×844 and 768×1024 with `html{font-size:200%}`, plus all 10 `[data-lab]` regions at desktop (scratch `conformance/batch02/tensor-algebra-einsum-notation/`, `capture.json`). Numbers recomputed with `python -B` (`t1.py`).

## Material findings
1. [D] `src/learn/data/topics/tensor-algebra-einsum-notation.jsx:243-244`, `:259-260`, `:262-263`. Three practice questions have answers that are already printed in the body.
   - "Repair a valid all-pairs mistake" reuses the §4 fixture exactly: X=[[1,0],[0,1]], Y=[[2,5],[7,11]]. Line 83 and figures F13/F14 already print both [2,11] and [[2,7],[5,11]].
   - "Repair an unfolding convention" asks for row 0, the value at row 0/column 6, and why plain reshape fails. Line 110 and the F21 caption already give row 0 [0,1,2,3,12,13,14,15], "value14 at row0,column6" and `X.transpose(1,0,2).reshape(3,8)`.
   - "Modify the scratch sum" reuses the §2 non-square fixture. C, the (1,1) products −1,0,−2 and −3 are already in lines 51 and 76 and in F12.
   Fix: give each exercise a new tensor or fixture, for example Y with different values, X shaped (3,2,2) unfolded along d, and a new A,B. Keep the solutions as they are.
2. [E/C] Figures F02–F48 (`.ef-scene-scroll` scenes 390–1700 px wide). The traced sum-of-products drawing is the lesson's core operation, and its fixed-width scenes become inner horizontal scrollers. This happens at 390 px in 40 of 48 figures and at 768 px with 200% text in all 48. Example: at 768/200%, the F03 drawing for C₀₁=1·6+2·8 cuts off after "1 × 6". The products 6 and 16 and the Σ=22 node are out of view (`tab200-F03.png`). At 390 px, the Σ=56 node in F02 is clipped at the right edge (`phone-F02.png`). Page-level overflow is 0, so earlier overflow checks missed this. Fix: recompose the product chain for narrow widths. Stack each product row with its result below it and the Σ node underneath, or let the scene scale through its viewBox down to the content width with a minimum text size. Do not rely on sideways scrolling inside a figure.
3. [C] Attention lab (`data-lab="attention-contraction"`, `lab-L06.png`). The lab is about 2,980 px tall at desktop. Its query, mask and √D controls sit in one row at the bottom, roughly 2,000 px below the score trees and the weight table they change. A learner who toggles "Allow key1" cannot see the scores, weights or bars respond. Fix: split it into two parts.
   - A static score figure (F30 already shows this).
   - A compact live view with the three toggles directly under the weight bars and the value-space picture (see finding 4). Drop the batch selector unless the prose uses batch 1.
4. [C] Normalized retrieval in value space (F33, repeated inside the attention lab). The axes run −1…11 by −1…7, so the context [2,1] and its two contributions draw as an arrow about 40 px long in a corner. The three value vectors V=[2,0],[0,4],[2,2] are not plotted at all. The claim "the output is a weighted average in value space" therefore has no visible support. Fix:
   - Use the domain −0.5…4.5 on both axes, at equal scale.
   - Plot v₀, v₁ and v₂ as labelled points, with v₁ hollow and marked "blocked, weight 0".
   - Draw the v₀–v₂ segment with the context [2,1] at its midpoint, and keep the head-to-tail contributions.
   - When key 1 is enabled in the lab, show the context moving inside the triangle.

## Diagram and illustration gaps
1. **Contraction-order temporaries (core idea of §7, material).** F35 currently draws A, B and C as identical "representative" 4×4 cell grids, and draws the temporaries only as labelled boxes. The point of the section is that the first temporary has 10 versus 1,200 entries, and that difference is never visible. Proposed drawing: rectangles drawn to scale.
   - Show A 5×40 (thin and wide), B 40×2 (tall and narrow) and C 2×30.
   - Under (AB)C, draw the AB temporary as a 5×2 rectangle. Under A(BC), draw BC as a 40×30 rectangle.
   - Use the same cell size throughout, so the 1,200-entry temporary visibly dwarfs the 10-entry one. Label each rectangle with its multiplication count (400 and 2,400 for the first step).
   - Place it directly above the existing count tables. The lab can reuse the same drawing at its current a,b,c,d.
2. **Order-three tensor as a block, with fiber and slice (recommended, not counted as material).** The real object is shown in F01, but only as two successive 3×4 slices. The field's canonical picture is an isometric 2×3×4 block, as in Kolda & Bader Fig. 2.1–2.2, which the lesson cites. Proposed drawing:
   - An isometric block with axes b, n and d labelled with their lengths.
   - Slice b=1 shaded as a slab, and fiber X[1,0,:]=[12,13,14,15] drawn as an amber rod through it.
   - Cell 14 outlined.
   - Place it beside TensorAddressLab, before the fiber/slice prose at line 27, so the slice view reads as "the block cut into slabs".
3. **Covector level lines (F40, minor).** Lines ℓ=−6, 0 and 6 are drawn, but the line ℓ=4 through the vector's tip is missing, even though the prose's measurement equals 4. Add the ℓ=4 line through v=[3,2] in amber dashes. Count the stripes crossed between 0 and v in both coordinate grids, so that "measurement preserved" can be seen.

## Minor findings
1. [E] Spaces are missing throughout the figure text, captions and practice solutions. The defect is in the source, for example `EinsumFigures.jsx:88`: "fixes(1,1)", "accumulates−3", "k to0", "then1, then2", "Store−3". Other examples: F14 "arecase0,case1", F25 "divided by2", and practice "gives[2,3]", "Means are[1,2]", "A is(2,20)", "Left-first:2×20…". Fix: restore the spaces by a reviewed find/replace.
2. [C] F12, the "Output traversal" panel, is sentences in bordered boxes joined by an arrow (failure mode 15). The figure's real drawing above it (grids plus the product tree) already carries the operation. Replace the boxes with a 2×2 output grid whose cells are visited in numbered order, with (1,1) highlighted.
3. [E] F21: at desktop, the 12-column b-mode unfolding scrolls inside its figure (850/760 px), so column 11 is hidden. Reduce the cell size for this grid.
4. [C] F39 and F40 identify basis and component arrows through a colour-bar legend under the plot. Label the arrows on the drawing ("e′₀", "e′₁", "1·e′₀", "2·e′₁", "v").
5. [B] Line 22 (file dependencies and versions) sits before §1 and delays the opening question. It belongs in the shared opening's example instructions.

## Verified clean
- Correctness. Recomputed all of the following, and all match:
  - X[0,0,:]W=[8,−1], X[1,0,:]W=[56,−1]; AB=[[19,22],[43,50]]; outer [[3,4],[6,8]]; elementwise [[5,12],[21,32]].
  - Ellipsis output rows [5,14,23,32]/[14,50,86,122] with sum 346.
  - Covariance [[4,2],[2,4]] and Gram [[35,22],[22,20]].
  - Scaled scores 0.707107; context [2,1]; linear route [2.828427,1.414214] versus softmax route [1.604448,1.593327].
  - v′=[1,2], f′=[2,1], A′=[[2,2],[0,1]], G′=[[1,1],[1,2]], outer-product law [[-3,−6],[2,4]].
  - Bilinear 5−2i versus Hermitian 15.
  - Practice values: [1,9]; 144 versus 400; [[1,5],[−6,0]]; v′=[3,1], f′=[1,3].
- Necessary conditions are stated: equal lengths for local ii, N>1 for covariance, at least one allowed key, positive semidefiniteness via aᵀCa with N>1, and the cost-count limits.
- Coverage: all five blueprint outcomes are taught. Every listed misconception has a home, for example line 47 on repeated letters, line 85 on batch identity and line 214 on statistical versus tensor "covariant".
- Figures are real drawings: cell grids with indices, product trees, scatter and offset plots, and basis geometry. Amber marks the first operand and cyan the second, consistently across §§1–8. There is no green or olive. Labs have no card chrome (border 0, transparent background) and no prediction gates, and the rules inspector and order lab act on learner-entered entities.
- No console errors and no page-level horizontal overflow at any of the three layouts. TeX scan hits are KaTeX annotation nodes, not raw learner text.

## Corrections

Author: topic author, 2026-10-19 (improve mode, scoped to this record). This section is an author record, not independent confirmation. Files changed: `src/learn/data/topics/tensor-algebra-einsum-notation.jsx`, `src/learn/components/lesson-labs/EinsumDrawings.jsx`, `EinsumFigures.jsx`, `EinsumFlowLabs.jsx`, `einsum-flow.css`. Models, examples and programmes are unchanged.

Checks (scripts are in the local topic folder `docs/teaching/math-foundations-reading-flow/tensor-algebra-einsum-notation/`):
- `check-practice-leaks-conformance.mjs`: 43 answer and setup needles for all 8 practice tasks, searched in the lesson body, the figure, lab and drawing source, both example files, the models and every programme in `public/learn-code/tensor-algebra-einsum-notation/`. Practice answers are also compared numerically with 74 reachable lab states: attention masks and scaling, the basis labs, rules-inspector presets and the batch lab. Result: 0 failures.
- `check-conformance-browser.cjs` was run against a private production build on port 5865, at 1280 px, 390 px and 768 px with 200% root text. The output is in `conformance-corrections/browser-check.json`, with screenshots in the same folder. It measures the effective SVG text size, labels outside or overlapping their drawing, marks outside their drawing, drawings that scroll, page overflow, raw `_ ^ { } \` in rendered learner text and missing-space patterns in rendered text. It also sweeps the controls: all 8 attention masks × scaling, 9 order-lab length sets including 1,1,1,1, 100,100,100,100, 1,100,100,1 and 100,1,1,100, 4 bases × 4 vectors in each of the three basis labs, and 3 tensor addresses.
  - Default layouts: page overflow 0, drawing scrollers 0, overlaps 0 and space suspects 0 at all three layouts. Minimum effective SVG text is 14 px at 1280, 10.7 px at 390 and 12.6 px at 768/200%.
  - Sweeps: 0 states with overlaps, marks outside the drawing or non-finite readouts.
  - Raw-notation hits are only programme filenames, link text (`einsum_path`, `opt_einsum`) and the `np.shares_memory` table cell. All are code identifiers.
  - Only HTML number tables still scroll sideways, at 390 and 768/200%.
- Screenshots inspected: the tensor block at all three layouts, axis-contract (F03) at 768/200%, scratch-loop, the stacked unfolding at 390, normalized retrieval at 1280 and 390, the attention lab with masks 5 and 7 at 1280 and 390, the order lab at 5,40,2,30 and at the extremes, and the functional lab with the shear default and rotation [−1,2] at 390.
- The production build used a private Vite config. At the time, another writer's in-progress `MultivariateCalculusFigures.jsx` did not parse, so the config shimmed that file at load time. That file was not edited.

Material findings:
1. Practice leaks are resolved with new numbers and new contexts:
   - All-pairs: shops, stock S, prices P, `sp,tp->st`. Answer [6,15] and [[6,9],[12,15]].
   - Unfolding: sensor log R = arange(1,13) with shape (3,2,2), c-mode. Row 1 is [2,4,6,8,10,12], entry 10 versus 11.
   - Scratch sum: new A and B with C = [[5,5],[−5,1]], weights [3,1,−2], weighted [[0,10],[6,8]], traced cell (1,0).

   Three other tasks also changed:
   - Task 1 got new numbers, because [2,3] was on the page.
   - The masked retrieval now uses values [5,−1] and [1,7], with context [3,3]; the old [2,2] was reachable in the lab.
   - The order task now uses lengths 3, 200, 4, 150. The 200 and 150 are outside the lab's 1–100 range. Counts: 4,200 versus 210,000.

   All numbers were recomputed with NumPy. Leak check: 0 failures.
2. Fixed-width scenes: `Scene` now scales through its viewBox (`max-width:100%`, rem width) and is no longer a scroll region. Wide grids are recomposed: the b-mode and n-mode unfoldings are stacked column blocks below 40rem (`SplitMatrix`), and the Iris units grids are shown to three decimals. Check: 0 drawing scrollers, and the F03 product tree is fully visible at 768/200%.
3. Attention lab: the lab now has the weight bars, the value plane, the three key toggles and √D directly under them, then a one-line readout. The batch and query selectors, the score trees and the tables are removed. The static score figure F30 is unchanged. Prose now walks the default, then key 1 (weights 0.401/0.198/0.401, context [1.604,1.593]) and unscaled (0.422/0.155/0.422, context [1.689,1.466]). Check: mask/scale sweep with 0 issues.
4. Value space: the plane uses domain −0.5…4.5 on both axes at equal scale. The drawing now shows:
   - v₀, v₁ and v₂ as labelled points, with v₁ hollow and marked "blocked, weight 0".
   - The v₀–v₂ segment, and a dotted triangle.
   - Head-to-tail contributions labelled on the drawing.

   The same `ValueSpace` drawing is used in F33, which now comes before the lab, and in the lab, where the context moves inside the triangle. Check: screenshots and sweep.

Diagram gaps:
1. Contraction order (material): a new `ScaleOrder` drawing in the lab shows A, B, C, AB and BC at one cell size. Each rectangle is labelled with its shape, entry count and first-step multiplications (400 / 2,400). It sits above the count trees, and the representative grids were removed. Check: order sweep and screenshots.
2. Order-three block: a new `TensorBlockFigure` (oblique 2×3×4 block) sits before the fiber/slice prose and the address lab. It has the b, n and d edges with their lengths, the shaded b=1 slab with dashed hidden edges, the fiber [12,13,14,15] as an amber rod and cell 14 outlined. The prose was reordered as figure → walk-through → lab.
3. Covector lines: integer level lines of ℓ are drawn faint. ℓ=0 is labelled, and the line through the tip of v is amber dashed (ℓ=4 by default). A dotted old-axis path is added. The readout and prose count stripes along both paths: 6−2=4 and 2+2=4.

Minor findings:
1. Missing spaces: fixed in figure, lab and practice text by a reviewed find/replace, with code-identifier edits rejected. Template labels were fixed by hand (row 0, key 0, body 0; mass 2 kg, Fiber (b=…, n=…)), and k/v node labels now use subscripts. Check: the rendered missing-space scan reports 0.
2. F12: the bordered-sentence panel is replaced by `VisitGrid`, a 2×2 output grid with visit order 1–4 and the cell (1,1) outlined.
3. F21: fixed by finding 2. The desktop grid uses 44-unit cells, so no scaling is needed at 760 px.
4. F39/F40: the labels e′₀, e′₁, c·e′₀, c·e′₁, v and ℓ now sit on the drawing, placed by a collision-avoiding placer. The colour-bar legend is replaced by a text readout. The metric table headers now use subscripts (v′ᵢ, G′ᵢⱼ).
5. The file and version note moved from before §1 to just before the first program in §2. Putting it in the shared opening would need a shared `LessonOrientation` change, for example an `exampleNote` prop. That is outside this topic's files.

Left open:
- Minimum SVG text at 768/200% is 12.6 px, in the tensor block. Drawings scale to the reading column rather than to root text.
- Independent reviewer confirmation is pending.

Ledger: `ledger-row-proposal.json` (revision 4) was written by `write-ledger-row-proposal-conformance.mjs`.

## Closure

Independent closure review on 2026-10-19 (read-only). Source: commit 189457cd plus the working tree. Rendered page: the fresh build at http://localhost:4795.

Evidence:
- All 49 figures were re-captured at 1280×900, at 390×844, and at 768×1024 with `html{font-size:200%}`. Scratch folder: `conformance/batch02/closure/tensor-algebra-einsum-notation/`.
- Rendered-text leak search with `text.cjs`.
- Recomputation with `python -B` (`tp.py`).

**Verdict: accepted.** All four material findings and both diagram gaps are closed.

**Material findings**
- **M1 (practice leaks): closed.** Recomputed answers:
  - weighted total [3,15] and diagonal [4,3];
  - shops [6,15] versus all-pairs [[6,9],[12,15]];
  - order counts 4,200 versus 210,000;
  - masked context [3,3];
  - c-mode row 1 is [2,4,6,8,10,12], entry 10 versus 11 for plain reshape, and the reconstruction round-trips;
  - C=[[5,5],[−5,1]], weighted [[0,10],[6,8]], and cell (1,0) contributions 3, −3, 6.

  Searching the rendered body found none of these values outside coincidental address-table entries.

  The answers are also unreachable from the labs:
  - The attention lab's V is fixed, so [3,3] cannot appear.
  - The order lab's 1–100 range excludes 200 and 150.
- **M2 (fixed-width scenes): closed.** The geometry scan finds no drawing scrollers, no overlaps and no page overflow at any layout. Only HTML tables scroll: 6 at 390 px and 15 at 768 px with 200% text.
  - At 768 px with 200% text, the F04 product tree shows both products and Σ=22 in full (`tab200-F04.png`).
  - The unfoldings stack into column blocks at 390 px.
- **M3 (attention lab): closed.** The weight bars, value plane, key toggles and √D sit together, with the controls directly under the drawing at both desktop and 390 px. The prose values for key 1 and the unscaled case are correct: 0.401/0.198/0.401 with context [1.604,1.593], and 0.422/0.155/0.422 with context [1.689,1.466].
- **M4 (value space): closed.** It is drawn on −0.5…4.5 at equal scale. The points v₀, v₂ and a hollow "blocked" v₁ are plotted, along with the v₀–v₂ segment, the triangle, the head-to-tail ½v₀ + ½v₂, and the context [2,1] at the midpoint.

**Diagram gaps**
- **G1 (`ScaleOrder`): closed.** The rectangles share one cell size, so A 5×40, B 40×2, C 2×30, AB 5×2 (10 entries) and BC 40×30 (1,200 entries) are visibly proportional. They carry the labels 400 and 2,400 mult.
- **G2 (tensor block): closed.**
  - The oblique 2×3×4 block has its b, n and d edges, with the shaded b=1 slab.
  - The fiber [12,13,14,15] appears as an amber rod, with cell 14 outlined.
  - The block sits before the fiber/slice prose.
- **G3 (covector lines): closed.** ℓ=4 passes through v=[3,2]. The step counts are 6−2=4 (old basis) and 2+2=4 (new basis).

**Minor findings: closed.**
- The rendered-text scan of the body finds no glued word+digit cases. Remaining hits are only code and filename identifiers, such as `int8`.
- The F12 scratch loop is now `VisitGrid`: four visits, with (1,1) giving −1+0−2=−3.
- The F39/F40 labels sit on the drawing.
- The file note has moved into §2.
- No empty headings. The only repeated sentence is the per-programme instruction "Save explicit_einsum_scratch.py alongside this file", which is acceptable.

**Residual (not blocking).** Small SVG labels in the tensor block and basis plots at 390 px and at 768/200% belong to the known shared open item. At 390 px the "e′₀"/"1·e′₀" labels sit close together but stay legible.
