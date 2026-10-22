# Second-Order Methods (L-BFGS, K-FAC, Shampoo, Natural Gradient) — skill-conformance review

Reviewed: 2026-10-18, source as of commit 189457cd plus working tree (topic file and SecondOrder* components unchanged from the commit). Reviewer: independent.
Verdict: material improvements

The lesson is close to conforming. Its mathematics is correct. It has 67 drawn mechanisms that open each idea with a picture, a reading order that runs picture → walk-through → equation → code, and real Iris data. The remaining problems are concentrated in the practice/body boundary and in the K-FAC section, where tables stand in for the drawings.

Evidence: topic file `src/learn/data/topics/second-order-methods-l-bfgs-k-fac-shampoo-natural-gradient.jsx` (863 lines) and the six `SecondOrder*Drawings.jsx` and `SecondOrderReadingPrimitives.jsx` files were read. I also read the inventory blueprint (8 outcomes, 9 misconceptions) and the topic records `reading-flow-revision.md` and `runtime-root-final-acceptance-r14.md`. I took per-figure screenshots of all 67 `[data-mechanism]` figures at 1280×900, 390×844 and 768×1024 with 200% root text, plus full-page tiles. The files are in scratchpad `conformance/batch03/sofig/` and `so/`, and I inspected them as contact sheets `sheet-desk-01..12` and the crops `sel/p1.png` and `sel/t1.png`. The numeric spot-check is `conformance/batch03/so_check.py`, run with `python -B`.

## Material findings

1. [D] Practice answers are printed in the body before the practice section.
   - Practice 2 (§8, line 689): the body already gives every requested value. Line 125 and the S11 table give raw-Newton d_x = −12/55, new x = −1/55, and loss .2304 → .249835 from (.2,0). Line 131 gives the damping threshold .88.
   - Practice 9 (line 799): the S55 table "Unit-rate proposals in the same original loss" prints all four requested losses: 2.25, 0, .25, 2.25. Lines 559 and 571 derive G, the Newton displacement −W and the polar proposal I.
   - Practice 7 (line 759): S67 and line 665 print the exact changed-fit results: L-BFGS 15 evaluations, MSE 4.71e-5, GD exhausting its 1,000-evaluation budget.
   - Fix:
     - Practice 2: change it to a different start, for example (.3,0), where H₁₁ = −.73 and the gradient is −.273, and ask for the same quantities.
     - Practice 9: change the fixture, for example W = [[1,.5],[0,1]] with H = diag(1,3,3,1).
     - S67: either redraw it as a call-structure figure with no numbers and keep the numbers in the practice solution, or change the practice data (a, r, b) so that the body figure is a worked example and not the answer.

2. [B/C] The S44 K-FAC lab (line 451) uses an idea before the lesson teaches it. Its direction table includes a "Both factors +√λI" column, which is factor damping. Factor damping is only introduced afterwards in "Deeper: factor damping and omitted blocks" (lines 473–483), where line 483 says retroactively "The lab labels this third direction as factor-damped". This is skill failure mode 2/4: a term or control used before it is taught. Fix: drop the √λ column from S44. Show the factor-damped direction in S46, which is the first point where the expansion is drawn, or move S46 before S44.

3. [C/E] The K-FAC expectation (S41, line 431) is a wall of tables, not a drawing. For each input, S41 stacks eight outcome branches, each with a 4×1 score vector and a 4×4 outer-product table. It renders 8,006 px tall at 1280 px and is longer still at 390 px and at 768 px with 200% text. S43 (3,241 px) and S46 repeat the pattern with six to eight 4×4 tables. The reader has to scroll through dozens of equally weighted grids to reach the one idea, "mass-weighted sum of outer products". This is skill failure mode 15 and the review checklist's "repeated wall of equally weighted boxes". Fix: keep the probability tree, and trace one branch fully (score vector → 4×4 outer product → × mass). Show the other seven branches as small heat-map thumbnails, about 60 px each with the same signed scale, that feed a "+" into the summed S(a)-block matrix. Keep the exact tables in one accessible collapsed data table below the figure.

## Diagram and illustration gaps

1. Kronecker block anatomy (§5, S42, line 437). The prose says "Every entry of aaᵀ expands into a complete 2 × 2 scaled copy of S(a)" and "The Kronecker form makes the block anatomy visible". S42 shows this only as separate 2×2 and 4×4 number tables with coordinate labels. Nothing draws the canonical Kronecker picture.
   - Proposed drawing: a 2×2 outer grid for aaᵀ, with cells labelled a₁a₁, a₁a₂, a₂a₁, a₂a₂, rows and columns coloured cyan circle a₁ / amber square a₂. Each outer cell is drawn enlarged as a framed 2×2 sub-grid holding a_ia_j·S(a), with sub-rows and sub-columns marked by the lavender diamond z₁ and rose triangle z₂.
   - One sub-cell, for example the (z₁,a₁)×(z₂,a₂) entry, is outlined. A leader line runs from it to the matching entry of the flat 4×4 matrix, whose row and column headers are (z₁,a₁), (z₂,a₁), (z₁,a₂), (z₂,a₂).
   - Place it immediately before line 439. The same layout then gives a natural "two separate averages" view for S43: A drawn on the outer grid and S drawn in each tile, both averaged before nesting.

2. The four title methods are never placed side by side (§7 opening, line 613). Line 613 lists what extra information each method uses: the Hessian, the secant history, the Fisher expectation, Kronecker factors, row/column accumulators and the polar transform. This list is prose only. The lesson never draws the composition view of the system, so the reader cannot see each method as "one gradient g in → a different matrix applied → a direction out" in one picture.
   - Proposed drawing: one gradient vector g at the left, shown as the same cyan arrow, branching to six parallel lanes:
     - Newton: H, a dense d×d grid.
     - L-BFGS: m paired (s, y) arrow slots and the two-loop.
     - Natural gradient: F = E[score scoreᵀ].
     - K-FAC: A ⊗ S, two small grids.
     - Shampoo: L^{-1/4} · G · R^{-1/4}, a sandwich of three grids.
     - Muon: the polar transform UVᵀ, a circle mapped to a circle.
   - Each lane is labelled with what it stores (d², 2md, m²+n²…) and ends in the output direction arrow.
   - Place it at the start of §7, before S62. It would also serve as the reading-route map promised in the opening.

## Minor findings

1. [C] The labs pair every slider with a duplicate "Enter …" number field: S07, S14, S22, S32, S44, S53 and S60. S07 has four sliders, four number fields, Reset, and a 25-row state table under the drawing that repeats the drawn path. The skill says to drop duplicate numeric and slider inputs and to drop tables that repeat the drawing. Fix: keep the sliders with live value readouts. Move the full state table to an optional data disclosure.
2. [C] In S38, cyan and amber mean the input identities a₁/a₂ in the network drawing, and failure/success in the two Bernoulli bars of the same figure. Line 415 states the identity mapping but does not explain that the bars use a different one. Fix: draw the outcome bars with neutral/patterned fills, or add a one-line local note.
3. [E] At 390 px and at 768 px with 200% text, every 4×4 matrix, and the S22, S33, S34 and S67 tables, become horizontal scroll regions. For example, the S67 table is 1,322/411 px and the S44 matrices are 960/411 px at 200%. The 4×4 K-FAC matrices show only two or three columns without a visible scroll cue. This is a recorded deliberate decision ("dense matrices intentionally retain local scrolling", r14), and there is no page-level overflow (`scrollWidth = clientWidth` at all three layouts). Still, consider stacking the matrix legend and abbreviating the headers.
4. [B] Line 381, inside §4, says "Section 4's probability-coordinate loss had different derivatives". This is a self-reference to the current section. It should read "The scalar Bernoulli loss above".
5. [A] The condition at line 131 is circular: "λ > −λ_min(H), together with positive definiteness of all shifted directions". The first clause already implies the second. Fix: "λ > −λ_min(H) makes every shifted eigenvalue positive, so H + λI is positive definite."
6. [C] S33 asks the reader to "Hover a group for its original IDs". That is a hover-only instruction. The table below it supplies the same data, so a short note pointing to the table is enough.

## Verified clean

- Coverage: all eight blueprint outcomes are taught, each with a worked fixture and a programme. All nine listed misconceptions are met explicitly:
  - Newton is not always descent (S11, line 125).
  - Damping is not step acceptance (S13, line 159).
  - Secant pairs store gradient changes (S21).
  - True Fisher differs from empirical Fisher (S27, line 303).
  - Finite coordinate updates differ (S31).
  - K-FAC is not an exact identity (S43).
  - Matrix powers are not entrywise (S50).
  - Evaluation counts are not wall-clock time (S67, line 667).
- Numbers recomputed with `so_check.py`, all matching:
  - double-well loss .3554, g = (−.192,.5), H₁₁ = −.88, d_x = −12/55, loss .249835; damped d = (.6, −.227273); Armijo trials 128.65 / 10.50 / .861 / .1162 against thresholds of about .2272, with .125 accepted.
  - BFGS M = [[5/16, −1/4], [−1/4, 1]] and My = s; Practice 3 M = [[.75, −.5], [−.5, 1]] with Mg = (−.25, 1.5).
  - Fisher 6.25 and empirical Fisher 20.3125; logit endpoint .389647; natural-gradient scale c = .894427 and d = (−.2236, −.8944).
  - CG: Hp₀ = (−13, −5), α₀ = 5/22, d₁ = (−15/22, −5/22), β₀ = 1/484, and the Newton solution (−5/7, −1/7).
  - Shampoo D = [[.631578, .729922], [−.533234, .631578]], final L = [[10.35, 4.5], [4.5, 7.35]].
  - Muon five-step gains .753033 and 1.133706; Practice 8 value .701.
  - K-FAC logits (1.3, −1), A = [[1, .5], [.5, 2.5]], Frobenius error .105332; Practice 5 values .445 and .5125.
  - Memory 800 MB and 1.6 MB; Practice 6 values; Practice 9 losses; Practice 1 d = (−2, −3).
  - S05/S06 rotated Hessian entries 150.5, 85.736515 and 51.5; S19 contributions 1/16 + 1/4 = 5/16; S15 model change −.1875; S28 KL(.1) = .025732; S54 mode-0 Gram [[30, 70], [70, 174]].
- Foundational visuals:
  - Quadratic anatomy: point, contours, slices and Hessian columns (S01–S04).
  - Taylor model built term by term (S08).
  - Secant pair arrows in two spaces (S16–S17).
  - BFGS two-branch action (S18).
  - L-BFGS paired memory lanes and two-loop ledger (S21–S22).
  - Bernoulli tree and score bars (S26–S27).
  - Fisher-budget ellipse whitened to a circle (S29).
  - Layer anatomy with weighted edges (S38).
  - Column-stacking map (S40).
  - Row and column contractions (S48).
  - Eigenbasis inverse-root action on a circle (S50).
  - Signed-contribution paths into D₂₁ (S52).
  - Exploded tensor cube with unfoldings (S54).
  - SVD/polar action on plus and minus directions (S56–S60).
  - Dense-vs-pairs storage (S62).
  - HVP/CG traced iterates (S64–S65).
  - Residual-vs-error (S66).
- Reading flow: a question sentence comes before each figure, the walk-through after it, and the equation and code after that. There are no card frames or figure banners. Sections are bridged at their starts and ends (for example lines 91, 171, 285, 405 and 491). Deeper branches are marked with H3 "Deeper:" headings, and the opening route states the first-pass path.
- Colour: there is no green/olive decoration. Amber squares and cyan circles keep success/failure and virginica/versicolor identities across S26, S33, S35 and S37. Input/output identity hues are declared at line 415. Matrix fill is a declared signed rose/cyan scale, separate from identity, under every matrix. Selection is an outline that keeps identity.
- Labs show their current result immediately, have no prediction gates, and offer Reset. Their controls act on the model's entities: curvature/angle/rate, initial x/damping, pair budget/reversal, p/fraction, layer strength/damping, history/ε/rotation, minus stretch/iteration.
- Code: scratch and library routes are both present: numpy.linalg.solve/eigh, PyTorch LBFGS closure, autograd HVP, torch.optim.Muon compared against an explicit reference. Recorded outputs are shown. The download filenames match the displayed blocks.
- Rendering: there are no page errors and no page-level horizontal overflow at 1280, 390 or 768 px with 200% text. No SVG text falls outside its SVG in any of the 67 figures at any layout (figshots `svgOut` is empty). The header, "Skip to content" and nav strips visible in some element screenshots are capture artifacts of the sticky header, not lesson defects.

## Corrections

Author corrections, 2026-10-19. This is author self-review, not independent review. Topic folder evidence (local-only): `conformance-leak-check.py`, `conformance-render-check.cjs` and its output in `conformance-corrections-r1/` (render report, rendered body text, 36 screenshots of S07, S22, S33, S38, S41–S44, S46, S60, S61A and S67 at 1280 px, 390 px and 768 px with 200% text). The ledger proposal is `ledger-row-proposal.json` (revision 5).

### Material findings

1. Practice leaks.
   - Practice 2 now uses a new objective and start: the wider double well f = ¼x⁴ − x² + y² at (.5,0). The answers are g = −.875, curvature −1.25, d = −.7, gᵀd = .6125, loss −.234375 → −.0396, and λ > 1.25. The hint gives the derivative formulas, not the values. Lab S14 uses the original well; a sweep of every reachable state (x step .05, λ step .01) never gives d = −.7 with slope .6125.
   - Practice 9 now uses a new non-symmetric object: W = [[1,.5],[0,1]] with H = diag(1,3,3,1). Then G = [[1,1.5],[0,1]], whose singular values are 2 and .5. Its polar factor is the rotation [[.8,.6],[−.6,.8]]. The losses are 1.375 → Newton 0, polar .595 and sign .375. S55 stays as the body's worked example.
   - Practice 7 / S67: S67 is redrawn as a number-free call-structure figure. It shows evaluation dots in L-BFGS iteration brackets inside one optimizer call, beside one evaluation per gradient update, with a counted final check, and its caption labels the trial pattern as illustrative. The prose before and after S67 no longer gives the 15 / 1,000 / MSE results; it sends the reader to task 7.
   - Also found and fixed: practice 8 leaked through lab reach. S60 at smaller stretch 0, iteration 1, showed the old answer .701 for any rank-one input. The task now uses M = diag(4,0,3), normalized to (.8,0,.6). One iteration gives .976482 and 1.193269: rank two, with the two magnitudes crossing. The code modification is now the 2×3 case. A sweep of S60's reachable grid never reaches the pair (.8,.6) or its iterate.
   - Check: `conformance-leak-check.py` searches every practice answer and setup phrase in the rendered body text (details opened, aria labels included) and in all body programme outputs, and it sweeps S14, S60, S32, S53, S07 and S44. Result: ALL CHECKS PASSED. Two numeric coincidences in unrelated objects are recorded in the script: .948683 = 3/√10 is a Muon gain, and .5625 is one entry of an S61 state matrix.
2. S44 used factor damping before it was taught. The √λ column and both entry-selector controls are removed. The lab now has strength, damping and view. It outlines the largest exact/factored difference automatically, and its direction table compares Exact + λI with Factored + λI. The factor-damped direction now first appears in S46, as a three-column table under the expansion. The text before the example-11 programme also says that its fifth printed line checks factor damping, which the next subsection draws.
3. The S41 wall of tables is replaced:
   - S41 keeps the probability tree. It traces outcome 10 completely (score vector → 4×4 outer product → × mass 0.574491). Each input's four mass-weighted branches are shown as signed heat-map thumbnails feeding "+" into the input block (aaᵀ) ⊗ S(a), and then the .5/.5 average gives F. Thumbnails in each row share one stated scale. The exact numbers are in an "Exact values" disclosure.
   - S43 and S46 are recomposed the same way. S43 has a paired row and a 4-term factored row, with the cross pairs dashed. S46 shows the four terms against two terms.
   - Rendered heights at 1280 px: S41 8,006 → 2,675 px, S43 3,241 → 1,711 px, S46 2,637 → 1,452 px. At 768 px with 200% text, S41 is 8,461 px. Most of that is the two probability trees and the traced 4×4 table, and the thumbnails pack about two per row there.

### Diagram gaps

1. Kronecker block anatomy: S42 is redrawn as the canonical picture, in place before the "Every entry…" walk-through.
   - The drawing has three parts. The aaᵀ grid comes first (a₁ cyan / a₂ amber). A dashed leader runs from the outlined cell a₂a₁ = −1 to its framed block a₂a₁·S(a), where z₁/z₂ (lavender/rose) label the sub-rows and sub-columns. A second leader runs from the outlined entry a₂a₁S₂₂ ≈ −.197 to the flat 4×4 matrix with its two-level headers.
   - The drawing is measured, so labels stay at text size. Wide containers lay it out side by side; narrow ones stack it.
   - The prose walks through the leaders, and the check script recomputes the traced value (.196612).
2. Method composition: a new figure, S61A, opens §7 before S62. It has a cyan gradient trunk and six lanes: Newton (dense grid), L-BFGS (three (s,y) slots plus the two-loop arc), natural gradient (an averaged stack becoming one grid), K-FAC (A ⊗ S), Shampoo (L · G · R sandwich) and Muon (an ellipse becoming a circle). Each lane states what it stores and ends in an amber "→ d". The §7 opening prose now introduces it and walks the lanes.

### Minor findings

1. Duplicate inputs: `NumericControl` no longer renders the "Enter …" text field. Each slider shows a live value in its label, so all labs (S07, S14, S22, S32, S44, S53, S60) are affected. The S07 25-row table, the S22 operation ledger and the S60 six-state table are now in "Exact values" disclosures.
2. In S38 and the S41 trees, outcome bars and leaves now use solid pale / hatched (bars) and filled square / hollow circle (tree leaves). A local sentence explains that cyan and amber name the inputs in this section.
3. 4×4 scroll: the matrix corner header is visually hidden, and the cell minimum width is reduced. Most of the 4×4 numeric walls are gone (point 3 above). Remaining 4×4 numeric tables still scroll inside their own region at 390 px and at 768 px with 200% text, as the r14 record already decided. There is no page-level overflow at any layout (scrollWidth = clientWidth). The S42 drawing scales its labels to about 66% of prose size at 768 px with 200% text rather than scrolling.
4. Line 381 now reads "The scalar Bernoulli loss above, written in probability coordinates…".
5. Line 131 now reads "The condition λ > −λ_min(H) makes every shifted eigenvalue positive, so H + λI is positive definite."
6. S33: the hover instruction is replaced by a pointer to the table.

### Notation and rendering

- 70 raw underscore subscripts in prose are now real `<sub>` elements. Code, TeX and link targets are excluded.
- Component labels use Unicode subscripts (w₁₁, (z₁,a₁), r₁, c₁, g₁₁, d₁).
- The S09 set literal "{1,4,25,100}" is now written in words, and the S65 "r_new" label is now "(next r)".
- Rendered scan: the only remaining hits are four download filenames containing underscores. Page errors: 0. Mechanisms: 68.

Checks run: `python -B conformance-leak-check.py <body-text>` (pass), `node conformance-render-check.cjs` at three layouts, a Node sweep of S44's 2,100 reachable states (all directions finite), and a production build to a private directory (exit 0). The private build and its server were removed afterwards.

## Closure

Reviewer: independent (batch03 reviewer), 2026-10-19. I checked the working-tree source against the production build at http://localhost:4795, which was briefly unreachable during this check; I took the screenshots below after it came back. Evidence is in scratchpad `conformance/batch03/closure/`:
- `so/{desk,phone,tab200}-S*.png`: element shots of S07, S14, S33, S38, S41, S42, S43, S44, S46, S55, S60, S61A and S67. The desktop shots were taken with every disclosure open.
- `so-closed-S41/S43.png`, `so-ph-*.png` and `soh.cjs`: heights with disclosures closed.
- `so/text-open.txt`, `sop.py` and `so/report.json`.

Verdict: **not accepted.** The new S42 drawing introduces one colour conflict (finding 1 below). Everything else is closed.

### Still open (material, C)

**S42 Kronecker anatomy, and the signed fills around it.** Cyan does two jobs in the same figure:
- It is the identity hue of input a₁. The outer labels are drawn as "a₁ (cyan), a₂ (amber)", and the S38 sentence says that in this section cyan and amber name the inputs.
- It is also the fill for a positive entry, following the lesson-wide rule "rose negative, cyan positive".

So in the aaᵀ grid the a₂a₂ = 1 cell, and every positive block entry, wear a₁'s hue. A reader following a₁ into the blocks, which is the job this figure exists to support, gets a false correspondence. This is the same defect as Duality D52, which that topic corrected. Fix: in §5's K-FAC figures (S41–S46), carry sign with a neutral magnitude shade plus a dashed outline for negative entries, as D52 now does, and keep cyan and amber only on the a₁/a₂ labels. Alternatively, give the inputs non-cyan identity marks there. State the encoding locally.

### Verified closed

Material findings:
1. **Practice leaks.** I recomputed each with `sop.py`:
   - P2: g = −.875, curvature −1.25, d = −.7, gᵀd = .6125, loss −.234375 → −.0396, λ > 1.25.
   - P8: φ(.8) = .976482 and φ(.6) = 1.193269.
   - P9: G = [[1,1.5],[0,1]], singular values 2 and .5, polar factor [[.8,.6],[−.6,.8]], losses 1.375 / 0 / .595 / .375.

   A needle search of the rendered text (disclosures open) finds these answers only inside the practice solutions. The other hits are coincidental: 1.875, the .948683 Muon gain, the α ≤ .1875 bound, 1.5625, and "1,000× magnification". S67 now draws the call structure without numbers. The 15-evaluation, 1,000-evaluation-budget and .0000471/.0000478 results appear only in task 7's acceptance disclosure.
2. **S44.** The √λ column and the entry selectors are gone. The lab has three controls (strength, damping, view) and an "Exact + λI / Factored + λI" table. The factor-damped direction first appears after the "Deeper: factor damping and omitted blocks" heading (rendered line 4311). S46 carries the three-column table.
3. **Table walls.** With disclosures closed, the desktop heights are S41 2,675 px, S43 1,711 px and S46 1,452 px.
   - S41 traces outcome 10 fully, then shows signed thumbnails feeding "+" into each input block and the .5/.5 average.
   - I recomputed entries of the exact Fisher F: .207907 = .5(.168298 + .247516) and .526125 = .5(.196612 + 4 × .21391).
   - At 768 px with 200% text, S41 is still 8,461 px, mostly the two trees plus the traced table. That is acceptable at that zoom.

Diagram gaps:
1. **S42** draws the canonical nested picture: the aaᵀ grid, then the framed aᵢaⱼ·S blocks, then the flat 4 × 4. The outlined −1 cell leads to block a₂a₁, and its −.197 entry leads to the matching flat cell. It is legible at all three layouts, apart from the colour conflict above.
2. **S61A** opens §7 with six lanes. Each lane states what it stores and ends in "→ d". It is legible at 390 px.

Minor findings:
1. The labs now have sliders with live values and no duplicate number fields (S07 inspected at 390 px). The tables are in "Exact values" disclosures.
2. S38 outcome bars are pale/hatched, with the local sentence (rendered line 3596).
3. The 4×4 tables still scroll locally; this is the accepted r14 decision.
4. "The scalar Bernoulli loss above" is present.
5. The damping condition at line 131 is rewritten correctly (rendered line 788).
6. No hover instruction remains.

Regressions: none other than the S42 colour conflict. There is no page overflow, no SVG text outside its box and no page errors at 1280, 390 or 768 with 200% text. 68 mechanisms render.

### Reviewer closure item: identity hues reused for cell values (2026-10-19)

In S42, cyan meant both input a₁ and a positive cell value. Every matrix in §5 (S38–S47, through a local `Matrix` wrapper using the new `neutral` option of the shared primitive) now shades each cell by size alone in pale neutral. A dashed inner border marks a negative entry, and zero cells are empty. The S42 Kronecker drawing and all `HeatThumb` thumbnails (S41, S43, S46) follow the same rule: the thumbnails mark a negative entry with a dashed inner square. Hues (cyan a₁, amber a₂, lavender z₁, rose z₂) now name identities only. The scale notes and the §5 identity sentence (formerly "Matrix-cell fill … encodes signed magnitude") say this. Matrices outside §5 keep the declared rose/cyan sign scale, where those hues are not identities. I checked screenshots in `conformance-corrections-r2/`: S42 at 1280 px, 390 px and 768 px with 200% text, and S46 at 390 px. A re-run of the render check gave 0 errors, 68 mechanisms and no page overflow, and the rendered page shows the new identity sentence. The leak check passes.

### Closure, round 2 (2026-10-19)

Checked against the current build. Evidence: scratchpad `closure/so2/`, which has shots of S11, S38, S41, S42, S44, S46, S48, S53 and S55 at all three layouts, plus the rendered text. Verdict: **still not accepted.** The two encodings need unifying wherever identity hues appear.

§5 is fixed:
- The §5 opening sentence (rendered line 3600) declares the encoding: cells are shaded by size, and a dashed border marks a negative entry.
- The cells in S38–S47, the S42 Kronecker drawing and the S41/S43/S46 thumbnails all follow it. Each figure carries the legend "Hues name identities only".
- In S42, the a₁/a₂ and z₁/z₂ hues now appear only on the labels. The traced −1 and −.197 cells are dashed.

Two scales in one lesson would be acceptable on their own, if each is declared locally. Every figure does carry its own legend line. But §6 reproduces the same conflict §5 just removed. In S48, rows r₁/r₂ are a cyan circle and an amber square, and columns c₁/c₂ are a lavender diamond and a rose square. Directly below, the GGᵀ and GᵀG cells use the rose/cyan sign scale, so every positive entry is cyan, the hue of row r₁. A reader tracking r₁ through GGᵀ meets the same false correspondence as in the old S42.

Fix, either of:
- **(a) Preferred:** use the size shade plus dashed negative everywhere, which removes the problem lesson-wide.
- **(b)** Keep rose/cyan sign fills only in figures with no hue-coded identity labels, and switch S48 and any other §6–§7 figure with coloured row/column or vector identities to the §5 encoding. Add one sentence at the start of §6 stating which encoding the section uses.

After the change, screen every figure that has both identity-coloured labels or marks and signed cells.

### Reviewer round 2: identity hues in cell values across the whole lesson (2026-10-20)

`Matrix` in `SecondOrderReadingPrimitives.jsx` now uses neutral shading by default: cells are shaded by size alone, a dashed inner border marks a negative entry, and each figure's local scale note says so. Every matrix table in the lesson therefore follows the same rule. The figures changed by this default are S03, S05, S06, S16, S17, S18, S24, S29, S34, S35, S37, S39–S55, S57, S60, S61, S64 and S66. S48 was the reported case: its rows r₁/r₂ are cyan/amber, and its cells are now neutral. S34's 80-row sample grid previously tinted the length and width columns cyan and amber, the versicolor/virginica hues; it now uses neutral size shading. The S41/S43/S46 thumbnails and the S42 drawing were already neutral. No sign-scale (rose/cyan) cell fill remains anywhere in the lesson, so no figure needs a separate sign legend. The remaining hue uses are identities, each with its own key: classes, inputs/outputs, rows/columns, slices and methods. The §5 identity sentence now says the rule holds everywhere in the lesson. I checked screenshots in `conformance-corrections-r3/` for S05, S24, S34, S42, S48, S53, S55, S61, S64 and S66 at 1280 px, 390 px and 768 px with 200% text. The single build passed with 0 page errors, 68 mechanisms and no page overflow; the new sentence renders, and the leak check passes.

### Closure, round 3 (2026-10-20)

Verdict: **accepted.** Evidence: `closure/r3.cjs`, with `r3-S34.png`, `r3-S48.png` and `r3-S60.png`.

The rendered page contains no "Signed cell fill" legend. All 127 matrix legends read "Cell shading grows with size … dashed inner border marks a negative entry. Hues name identities only."

A paint scan over every table cell and every matrix rect inside a mechanism found no cell coloured with a saturated hue, which means no sign-scale colour remains.

In the screenshots, hue appears only on identity labels and marks: the S48 GGᵀ/GᵀG cells are neutral, the S34 table has no column tint, and the S60 matrices are neutral. The S48 identity conflict is therefore resolved, and one encoding now runs through the whole lesson.
