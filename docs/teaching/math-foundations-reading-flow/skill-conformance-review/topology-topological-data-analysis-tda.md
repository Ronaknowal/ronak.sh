# Topology & Topological Data Analysis (TDA) — skill-conformance review

Reviewed: 2026-10-19, source as of commit 189457cd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements (the teaching and drawings are of reference quality; the fixes are to practice and one lab drawing)

Evidence: rendered page at http://localhost:4795/learn/topic/topology-topological-data-analysis-tda (`TopologyReadingLesson.jsx`, `TopologyReadingDrawings.jsx`, `TopologyApplicationDrawings.jsx`, `TopologyReadingLabs.jsx`).
- All 36 top-level figures/labs were captured at 1280×900, 390×844 and 768×1024 with `html{font-size:200%}` and inspected.
- The diagram-matching lab was re-captured under each preset with the sticky header made static.
- Further checks: reading-order text extraction, an SVG overlap/out-of-box scan, a raw-notation scan, an internal-scroll count and a console-error check at three layouts.
- Python `-B` recomputed:
  - the Čech/Rips factor 2/√3 = 1.154701, √101 = 10.05 and √101/2 = 5.02;
  - the landscape levels (1.5, 0.5) at ε = 1.5 and (1, 1) at ε = 2;
  - the persistence-image pixel 0.227767 per bar and the window mass 1.443642;
  - the square and rectangle bars [2, 2√2) and [3, √10).

  All agree with the page.

Scratch: `conformance/batch10/tda/`.

## Material findings
1. [D] Six of the thirteen practice tasks can be answered from the page or a lab state (failure mode 15):
   - **Task 2** (square with diagonal, select {0,1}+{1,2}+{0,2}, then add face {0,1,2}). The section 3 chain lab offers "Square with a diagonal", clickable edges and a "Face {0,1,2} absent/filled" toggle, and prints the chain boundary, the class status and β₀/β₁. The in-body Check below the section 3 program asks the same perimeter-plus-diagonal question with its answer in a disclosure.
   - **Task 7** (three 3×3 images at threshold 1). Every pixel of the section 7 cubical lab toggles between 1 and 3, so all three images can be built. At threshold 1 it prints "V, E, F, χ, β₀, β₁" for each.
   - **Task 8** (delay at τ = π/6, reversal, rescaling one coordinate). The τ = π/6 panel is labelled "determinant ½" and the matrix A with det A = sin τ is displayed. The body also states that "reversing the sequence only relabels the distance matrix" and that "Rescaling just one coordinate can change the values unevenly".
   - **Task 10** (Mapper point 9). The default Mapper readout lists "node 2 (I₂): 8, 9 … node 4 (I₃): 9, 10". The body already gives "Five intervals give eight nodes and four edges at θ = 0.6".
   - **Task 13** (digit image 8 at ink 12 and 9). The section 7 digit figure draws image 8's H₁ bars [13 → 1) and [10 → 0), from which both counts can be read directly.
   - **Task 4** (why the last triangle edge reduces to zero yet β₁ = 0). This is the paragraph after the reduction lab ("In the triangle, the last edge column reduces to zero … the face later pairs with that creator").

   Fix: move each task to an object the page does not show. For example:
   - Task 2: a pentagon with two chords.
   - Task 7: 4×4 images, or a threshold of 2 with three values; alternatively restrict the lab to its four presets.
   - Task 8: τ = π/3 or s(t) = sin 2t.
   - Task 10: a different lens (the y-coordinate) or θ = 1.2.
   - Task 13: an image the lesson does not draw, such as image 6 with its rows given.
   - Task 4: a boundary matrix in a different filtration order, for example edges entering after a face, to diagnose.
2. [C] The diagram-matching lab (section 6, `TopologyReadingLabs.jsx`, figure L4/SVG 31) cannot show the geometry it asks the learner to use:
   - The axes carry no tick values, so coordinates and costs cannot be read off the drawing.
   - Under "Greedy trap" all four points sit pinned against the top edge of the plot, with the labels A0/B1/B0/A1 overlapping each other and the matching arcs.
   - Under "Two copies vs one" the two identical A points are drawn at different heights ("drawn one above the other"), so the drawing displaces a multiset duplicate that the text insists sits at one location.
   - The diagonal is far from every point, so the to-diagonal option is hard to see.

   Compare the static anatomy figure just above it, which has ticks, cost squares and an enlarged region of interest. Fix:
   - Use the same windowed, ticked axes per preset: for the greedy trap, a window around the actual points with the diagonal segment in view.
   - Draw duplicates as one mark with "×2", as the persistence-diagram anatomy figure does with "×3".
   - Offset labels clear of the arcs.
   - Draw the L∞ cost square of the selected pair, as the anatomy figure does.

## Diagram and illustration gaps
None material. The basic objects are all drawn where they are introduced:
- point-tracked homeomorphism vs collapse, relative openness and disk contraction vs the circle;
- simplices and the face rule, Rips at two scales with the failing diagonal, and Čech vs Rips with balls;
- ∂ tallies on a cycle and a path, ∂₁ beside the signed incidence matrix, the clickable chain lab and homologous loops on an annulus strip, and Betti numbers for the four complexes;
- a barcode with aligned snapshots, an inclusion killing one class while another is born, the persistence module, diagram anatomy and the merge tree with ties;
- the boundary reduction stepper, matching anatomy, the interleaving ladder and the outlier;
- cubical cell entry values, the pixel lab, the elder rule, real digits with class shares, the delay map at three τ, tents and landscapes, persistence-image pixels and the evaluation dot plot;
- the four Mapper stages with a traced point, the overlap effect, the RP² chain complex over 𝔽₂ against ℝ, and the torus against S¹∨S¹∨S².

Minor, optional additions:
1. Section 6, "Deeper: stability without a pairing". The Gromov–Hausdorff correspondence for the outlier is prose only. One drawing would show the square plus (11, 0) beside the square, with correspondence lines (each corner to itself, (11, 0) to its best corner), the worst-distorted pair highlighted, and its distortion √145 − 2√2 ≈ 9.21 labelled.
2. Section 6, "Deeper: a filtration that discounts outliers". Draw the DTM-Rips H₀ bars beside the Rips bars already in the outlier figure (outlier lifetime 10.05 → 4.36, square H₁ shifted to [4.83, 5.66)), so that "reduces, does not remove" is visible.

## Minor findings
1. [C] Mapper cover intervals and nodes use lavender, rose and coral identity hues (stages 2–4 and the Mapper lab), but no caption names the mapping and `visual-vocabulary.md` records no TDA hues. State in the stage caption that each band's hue follows its interval I₁–I₄ into its clusters and nodes, and record the mapping in the vocabulary.
2. [E] At 768 px with 200% text, the I₁–I₄ labels of the Mapper stage-2 bands fall outside their SVG and are clipped (scan flagged four out-of-box texts). Nine display equations, and one table at 390 px, scroll horizontally inside their wrappers. There is no page-level overflow.
3. [D] Task 1's second part, "[0, 1/3) open in [0, 1]?", is the section 1 relative-openness figure with r = 1/3. Task 6 (0.03 → 0.06) applies the stated 2δ directly. Both are acceptable as warm-ups but give no transfer.
4. [B] Several "Before running" prompts ask the learner to "Predict …" (sections 3, 7, 8, 9 and 11). These are reading prompts before code, not lab prediction gates, so they are allowed. Rephrasing them as plain questions would keep clear of the no-prediction-feature rule's spirit.

## Verified clean
- Coverage: all eight blueprint outcomes are taught with traced cases. These include:
  - homeomorphism vs homotopy equivalence vs metric distortion;
  - Rips, Čech/nerve and cubical with explicit conventions (diameter ≤ ε, closed pixels, 8-connectivity);
  - 𝔽₂ cycles/boundaries/Betti numbers by rank–nullity, and the full boundary reduction with tie handling;
  - bottleneck and Wasserstein matching with diagonal copies; the correctly scoped stability statement, the outlier counterexample and the GH version;
  - landscapes and persistence images, including GUDHI's sampled-vs-integrated difference;
  - a train/validation/test experiment with a geometric baseline and stress tests; Mapper from actual memberships;
  - field dependence (RP²) and equal Betti numbers for inequivalent spaces.
- Real data is used: 1,797 scikit-learn digits, with the scratch cubical reducer matching GUDHI on all images and the cutoff sensitivity reported.
- Figures are real drawings placed before their walk-throughs, without card chrome. The colour is consistent: amber marks the selected/current class, dashed cyan the comparison or second diagram, and hatching and shape carry sign and identity. Nothing is green or olive.
- Labs show live results, have no prediction gates and keep controls under the drawing. The reduction stepper advances the actual algorithm.
- Scratch and library routes are taught: the 𝔽₂ reducer against GUDHI RipsComplex/SimplexTree with a contract table, DTM-Rips, CubicalComplex, PersistenceImage and the ripser.py translation.
- All 13 practice tasks have hints and explained solutions.
- No raw TeX in learner text (set braces such as {0,1} are intended notation), no SVG overlaps at desktop or 390 px, no page-level overflow and no console errors.

## Corrections

Author: topic fixer, 2026-10-20, working tree after commit 189457cd. Not yet confirmed by the reviewer.

Changed files: `src/learn/components/lesson-labs/TopologyReadingLesson.jsx`, `TopologyReadingLabs.jsx`, `TopologyReadingDrawings.jsx`, `TopologyApplicationDrawings.jsx` and `topology-reading.css`, plus `src/learn/data/topology-tda-examples.js` (question wording only; code and expected output unchanged). Stable IDs, anchors and URLs are unchanged. One drawing was added, T17b.

The check scripts are in the local topic folder `docs/teaching/math-foundations-reading-flow/topology-topological-data-analysis-tda/`:
- `check-practice-r6.py` (205 checks) recomputes every new task number with code independent of the lesson's JS models, using scikit-learn for task 13. It confirms each stated string and scans the body, drawings, labs, programme questions and expected outputs and the recorded library outputs for each task's answer and setup phrases. Output: `check-practice-r6.stdout.txt`.
- `check-lab-reach-r6.mjs` (30 checks) enumerates the reachable lab states with the lesson's models: 80 L1 states, all 4,096 L5 image/threshold states including the "Two basins" fixed 2, the 6 L7 states, the L2 presets and the L3 filtrations. None reproduces a rewritten task. Output: `check-lab-reach-r6.stdout.txt`.
- `check-gh-r6.py` brute-forces every correspondence for the outlier. Output: `check-gh-r6.stdout.txt`.
- `browser-check-r6.cjs` extends the r5 browser check. It sweeps L4 through every preset × selected point × target, lists scrolling equations and tables, scans the rendered text with every disclosure open (code and KaTeX excluded) and runs a stale-build guard. Results: `browser-check-r6.results.json`.
- `make-ledger-proposal-r6.py` writes `ledger-row-proposal.json`.

`check-content-r5.mjs` (the frozen r5 receipt) now passes 139 of 146 checks. The 7 failures are exactly the strings of the replaced tasks 7, 10 and 13, which were deliberately removed.

| Finding | Resolution | Check |
| --- | --- | --- |
| Material 1, task 2 | Moved to a pentagon with chords {0,2} and {0,3}. Adding {0,2,3} leaves the selected 4-cycle nonzero (homologous to 0–1–2): β₁ goes 3 → 2 → 1. The programme reference is now `betti_numbers(closure(facets))` → (1, 2, 0). L1 has at most four vertices. | `check-practice-r6.py` (F₂ ranks); `check-lab-reach-r6.mjs` L1 |
| Material 1, task 4 | Replaced by a full reduction of a new filtration on the square with one diagonal (values 0/1/2/3): bars [0, 1)×3, [0, ∞), H₁ [1, 3), and a zero-length [2, 2). The task then diagnoses a file that puts face {0,2,3} at 1.5, before its edge; repaired, the bar is [1, 2). | own reducer in `check-practice-r6.py`; L3 filtrations differ (`check-lab-reach-r6.mjs`) |
| Material 1, task 7 | Two 4 × 4 images: a 12-pixel ring, (24, 36, 12), χ = 0, (1, 1); and two diagonal raised pixels, (25, 40, 14), χ = −1, (1, 2), with bars [1, 2) and [1, 3). GUDHI's vertices convention gives (1, 1). L5 is 3 × 3, so none of these is reachable. | closed-pixel and vertex constructions in `check-practice-r6.py`; all 4,096 L5 states |
| Material 1, task 8 | s(t) = cos 2t: A = [[1, 0], [cos 2τ, sin 2τ]], det √3/2 at π/6. The curve collapses at τ = 0, π/2, π, so π/2 now erases the loop. Samples kπ/8 give 8 distinct points, and repetition leaves the positive bars unchanged. The reversal and rescaling questions were dropped. | identity, Rips bars of 16 vs 8 points |
| Material 1, task 10 | Overlap 0.6 (L7 fixes 0.4) with five intervals: intervals, clusters, point 3 in three clusters, 10 edges and 3 graph cycles; the nerve has two triangles, so β₁ = 1. No L7 state puts a point in three nodes. | independent Mapper and nerve homology; L7 sweep |
| Material 1, task 13 | Image 9 (a 9, not drawn, not in programme output): bars [12 → 10), [12 → 1), [3 → 0); 2, 1 and 2 classes at ink 12, 9 and 2; one long loop. The hole-row claim is now computed: for all 167 6s the long hole is in the lower half, and for 146 of 147 9s in the upper half. | own superlevel cubical reducer on scikit-learn digits |
| Material 2, L4 | Redrawn. Each preset has its own ticked window at equal x/y scale with the diagonal segment in view. The greedy trap uses A (2, 6), (4, 7.5) and B (3, 6.5), (0, 7.5); its costs are unchanged (first-to-first 1 and 4, swap 2 and 1, optimum 2), so the prose still holds, and the diagonal is now a competitive option (1.75). Duplicates are one mark labelled ×2, with A0 and A1 as separate label buttons. Labels are offset clear of all segments. The selected pair's L∞ cost square (half-width = cost) is drawn, clipped to the plot and not intercepting clicks. Straight segments replace arcs. | `browser-check-r6.cjs`: 12 states × 3 layouts, 0 overlaps or clipped labels; screenshots looked at (greedy default/swap/diagonal, nearby, copies at 390 and 768/200%) |
| Minor 1, Mapper hues | The T23 and T24b captions and the L7 lead-in now name the mapping: I₁ blue, I₂ violet, I₃ orchid, I₄ coral, I₅ bronze, with amber for the traced point only. `visual-vocabulary.md` was not edited; the proposed line is in the fixer's report. | stale-build guard finds "I₂ violet" |
| Minor 2, 768/200% | The T23 panels are now 140 units tall, and the I₁–I₄ labels sit inside the SVG. Eight long displays get a narrow line-breaking that is shown only when the column is under 15rem, through a container query in `topology-reading.css`. The GUDHI contract table's setting names are `Code` and wrap. | 0 equations scroll at 1280, 390 and 768/200% (measured); 0 tables scroll; 0 clipped SVG text |
| Minor 3, tasks 1 and 6 | Task 1: annulus vs circle (radial homotopy; two-point removal rules out a homeomorphism) and X = [0, 1] ∪ [2, 3] (clopen, so disconnected). Task 6: rounding to a 0.1 grid gives a bound of 0.1√2 ≈ 0.141421 (Euclidean) and 0.1 (L∞); deletion breaks the premise. | `check-practice-r6.py` |
| Minor 4, "Predict…" | All seven programme questions are reworded as plain questions. | 0 "predict" in `topology-tda-examples.js` |
| Optional addition 1, GH drawing | Not drawn. The suggested correspondence (each corner to itself, (11, 0) to its nearest corner) has distortion √101 ≈ 10.05, not 9.21; the optimal correspondences scramble the corners, and their picture would need its own walkthrough. A sentence now states the natural correspondence's distortion and why it is larger. | `check-gh-r6.py`: 10.049876 and 9.213167 |
| Optional addition 2, DTM bars | Added as drawing T17b, before its walkthrough: ordinary Rips and DTM-Rips (k = 2) barcodes on one ε axis, with the outlier amber (lifetime 10.05 → 4.36) and the square's H₁ at [4.83, 5.66). Values come from the recorded GUDHI output. | browser check T17b at 3 layouts |

Browser evidence: production build `dist-fix-topology` served on 127.0.0.1:5900 and checked at 1280×900, 390×844 and 768×1024 with 200% root text.
- All 29 figures and 8 labs show 0 SVG text overlaps or out-of-box labels.
- 21 of 21 lab interactions pass at each layout, and the L4 sweep finds 0 problems.
- No console errors and 0 page overflow.
- The rendered-text scan finds 0 `_`, `^`, TeX, `undefined`, `null`, `NaN` or `Infinity`.

The remaining internal scrollers are the code blocks (the shared code component) and the L3 boundary matrix's own labelled, keyboard-scrollable region, which was intended. Screenshots are in the session scratchpad `topo/r1`–`r3`. Afterwards the server was stopped, port 5900 was confirmed free on both addresses and the dist directory was deleted.

Open:
- The shared reader still keeps a 280 px sidebar at 768 px, so the column is 411 px. The equation fix is topic-local; the shared breakpoint remains the coordinator's item.
- The visual-vocabulary line needs to be added by the coordinator.

## Closure

Checked: 2026-10-21 by an independent closure reviewer, against the production build at http://localhost:4795.

How it was checked:
- All 37 top-level figures/labs were captured at 1280×900, 390×844 and 768×1024 with 200% root text and inspected on contact sheets.
- SVG overlap/out-of-box scan, internal-scroll count, raw-notation scan, `undefined/null/NaN/Infinity` scan and console/page-error check at all three layouts. Text extraction was run with every disclosure opened.
- Range sweep at the three layouts: min, ¼, ½ and max under every choice button, 48 states per layout. Pairwise button-click sweep with steppers run to the end, 165 states per layout. All three L4 presets were captured at each layout.
- Python `-B` recomputed the practice solutions, the GH claim and the DTM values with independent code (`practice_check.py`, `digits_rows.py`, `gh.py`, `gh7.py`). A leak search ran over the body text (everything before section 13).
- A source scan (`jsxcomma.py`) looked for brace set literals in JSX text.

Scratch: `conformance/closure/tda/` (`scan.txt`, `open.txt`, `body.txt`, `shots/`, `sheet-*.png`, `sweep-*.txt`, `clicks-*.txt`, `l4-*.png`, `l4-sheet.png`, `sol-2.png`, `sol-4.png`, `sol-10.png`, `z-L4-T17b-T23.png`).

Verdict: **remaining defects.** One is material and was introduced by the practice rewrite.

### Material (blocks closure)
1. **The explained solutions of tasks 2, 4 and 10 render set notation as single numbers.**
   - Cause: the solutions are JSX children of `<Practice>`, not string props. Every `{0,1}`, `{0,2,3}` or `{4, 5, 6, 7, 8}` in them is therefore evaluated as a JavaScript comma expression and prints only its last element.
   - Where: `TopologyReadingLesson.jsx` lines 383 (task 2), 385 (task 4) and 391 (task 10). The prompts and hints are string props and render correctly.
   - What the learner sees (`sol-2.png`, `sol-4.png`, `sol-10.png`):
     - Task 2: "The selected chain equals (1 + 2 + 2) + (2 + 3 + 3) … Adding the face 3 makes the second loop a boundary … Adding the face 2 as well makes the chain the boundary of 2 + 3".
     - Task 4: "Column 7, 3, has 1s in rows 2 and 3 … the side 3 creates an H₁ class … Column 9, 2, … the face ends the class created by 3 … The value 1.5 places 3 before its own edge 2".
     - Task 10: "Their clusters are 8; 4 and 9; 3 and 9; 3 and 10; and 11 … it belongs to 4, 3 and 3".
   - These solutions are unreadable and, as printed, wrong.
   - The repository's checks missed it because they test source strings and the rendered body, not the opened solutions. No other lesson in this round has the pattern: the same scan of the RKHS, Itô and numerical-methods sources is clean.
   - Required fix: write each set as a string, e.g. `{'{0,1}'}`, or move the solution into a string prop. Then check the rendered, opened solutions for the literal set strings.

   The mathematics in the source is correct. Recomputed:
   - Task 2: β = (1,3,0) → (1,2,0) → (1,1,0).
   - Task 4: the reduction gives [0,1)×3, [0,∞), H₁ [1,3) and [2,2); the repair gives [1,2).
   - Task 10: clusters {4–8}, {3,4}/{8,9}, {3}/{9}, {2,3}/{9,10}, {0,1,2,10,11}; 8 nodes, 10 edges, 3 graph cycles, two nerve triangles, β₁ = 1.

### Findings from the original review
- **Practice leaks (material 1): closed in content.** Tasks 1, 2, 4, 7, 8, 10 and 13 now use objects the page does not show. None of the 30 answer/setup phrases tested (pentagon, (24,36,12), (25,40,14), cos 2t, √3/2, five intervals at 0.6, image 9, [12 → 10), 167/146, √37, 0.141421, …) appears in the body. The labs cannot reach the tasks: L1 has at most four vertices, L5 is 3×3, L7 fixes overlap 0.4 with θ ∈ {0.6, 1.8}, and the L4 presets differ from task 5. Independent recomputation agrees with every solution:
  - Task 3: [0,3)×2, [0,4), H₁ [4,5).
  - Task 7: ring (24,36,12), χ = 0, (1,1); diagonal pair (25,40,14), χ = −1, (1,2), bars [1,2) and [1,3).
  - Task 9: λ values; pixel 0.010842 + 0.075074 = 0.085916; window 1.475899.
  - Task 13: image 9 superlevel H₁ [12→10), [12→1), [3→0), and image 6 [13→11). Over the dataset, using the longest bar's killing pixel: 167/167 6s lower half and 146/147 9s upper half, as stated.
  - Task 14: √37/2 = 3.041381; brute-force optimum distortion 5.233831.
- **L4 matching lab (material 2): closed.** Each preset has a ticked, equal-scale window with the diagonal in view. The greedy trap reads A0 (2,6) → B0 at cost 1, individual costs 1 and 4, best 2; diagonal options 1.75. The duplicate is one mark "×2" with A0/A1 labels, and the leftover copy goes to (2.5, 2.5) at cost 1.5. The L∞ cost square is drawn. Labels are clear at 1280, 390 and 768/200% (`l4-sheet.png`).
- **Mapper hues (minor 1): closed.** The T23/T24b captions and the L7 lead name I₁ blue, I₂ violet, I₃ orchid, I₄ coral, I₅ bronze. The vocabulary line is the coordinator's item.
- **768/200% clipping and equation scrolling (minor 2): closed.** The I₁–I₄ labels are inside the SVG. 0 scrolling equations or tables, and 0 out-of-box SVG text at all layouts.
- **Weak tasks 1 and 6 (minor 3): closed.** They are now the annulus homotopy with two-point removal and a clopen piece of [0,1] ∪ [2,3], and the 0.1 rounding grid (0.1√2 ≈ 0.141421 Euclidean, 0.1 L∞).
- **"Predict…" prompts (minor 4): closed.**
- **Optional GH drawing: correctly declined.** The fixer's claim checks out. With the square at (±1, ±1) and the outlier (11, 0), the suggested correspondence (each corner to itself, the outlier to its nearest corner) has distortion √101 ≈ 10.0499. That comes from the pair (outlier, nearest corner), whose distance √101 maps to 0. The 9.21 = √145 − 2√2 in the original review is only the far-corner pair's term. A brute force over all 2²⁰ relations gives an optimum of 9.213167, attained by a scrambled correspondence (`gh.py`). The page's sentence now states both values correctly.
- **Optional DTM drawing (T17b): added and correct.** Corner DTM 2√2 = 2.83, outlier 14.21, edges 4.83 and 5.66, and outlier death 18.57 (lifetime 4.36) were recomputed by hand from the p = 1 weighted-Rips rule.

### Regression check
- No page overflow, internal scrolling, console errors or `undefined/null/NaN/Infinity` at any layout. The raw scan finds only intended set braces in body strings.
- The range and button sweeps (48 + 165 states per layout) report 0 overlaps, 0 out-of-box marks and 0 bad readouts.

### Minor
1. The F20 interleaving ladder's accessible name reads "K^f and K^g … of size eta" (raw caret). Use "the f-filtration and the g-filtration … of size η".
2. At 768 px with 200% text, the L4, T17b and T23 SVG labels paint at about 11–12 px against 32 px prose (`z-L4-T17b-T23.png`). They are readable, and this was not raised in the original review, but it is the same label-size issue fixed in Functional Analysis. Consider the same `clamp()` label sizing.

## Closure recheck (2026-10-21)

Checked by an independent closure reviewer against the production build at http://localhost:4795, after the coordinator rewrote the JSX set literals as strings and fixed the F20 accessible name.

Verdict: **ACCEPT.** The material defect is closed. One minor notation slip remains (below) and should be fixed before commit.

What was checked:
- `node scripts/find-jsx-comma-text.mjs` on all `Topology*.jsx` files: 0 hits.
- All 14 practice solutions were opened in the rendered page and read in full (`r2/open.txt`, lines 2759–2929). Screenshots `r2/sol-2.png`, `r2/sol-4.png` and `r2/sol-10.png`.
  - Task 2 now reads ({0,1} + {1,2} + {0,2}) + ({0,2} + {2,3} + {0,3}), and the faces {0,2,3} and {0,1,2} print correctly.
  - Task 4 prints every cell ({2,3}, {0,1,2}, {0,2,3}, {0,2}). The column reduction was re-traced by hand: column 7 cancels via 5, 6 and 4; column 8 via 6 and 4; column 9 pivots on 8, giving [2, 2); column 10 adds 9 and pivots on 7, giving H₁ [1, 3).
  - Task 10 prints {4, 5, 6, 7, 8}, {3, 4}, {8, 9}, {2, 3}, {9, 10} and {0, 1, 2, 10, 11}.
  - The other solutions have no damaged notation.
- The F20 (T16) accessible name now reads "Two rows of nested complexes, Kᶠ and Kᵍ, joined by slanted shift arrows of size η". No accessible name in `main` contains `_`, `^` or a backslash.
- Regression scan at 1280, 390 and 768 with 200% text (`r2/scan.txt`):
  - 0 SVG overlaps or out-of-box labels, 0 internal scrollers, 0 page overflow, 0 console errors;
  - no `undefined`, `null`, `NaN` or `Infinity`;
  - the raw-notation hits are only intended set braces and file names.

Remaining:
1. Minor, notation. The parser check cannot see a single-element set. In `TopologyReadingLesson.jsx:391` (task 10 solution), `{3}` and `{9}` are JSX numeric expressions, so the page prints "…; 3 and 9; …" and "it belongs to {3, 4}, 3 and {2, 3}". Write them as `{'{3}'}` and `{'{9}'}`. A scratch scan for numeric-literal containers (`closure/jsx-singleton.mjs`) finds no other case in the topic files. Consider adding that case to `scripts/find-jsx-comma-text.mjs`.
2. Deferred, shared. SVG labels at 768 px with 200% text remain small, because of the shared 280 px sidebar.

Scratch: `conformance/closure/tda/r2/`.


Closure follow-up (2026-10-21, independent reviewer, production build at http://localhost:4795). Verdict: **CONFIRMED.**
- The task 10 solution was opened and read on the rendered page (`conformance/closure/tda/page2.txt`, lines 2871–2881). It now reads "{4, 5, 6, 7, 8}; {3, 4} and {8, 9}; {3} and {9}; {2, 3} and {9, 10}; and {0, 1, 2, 10, 11}" and "it belongs to {3, 4}, {3} and {2, 3}". The source is `TopologyReadingLesson.jsx:391` (`{'{3}'}`, `{'{9}'}`). Cross-check: only the antipodal points 3 and 9 (x = 0) fall in the middle interval [−0.385, 0.385], and they are not neighbours, so the two singletons are correct.
- `node scripts/find-jsx-comma-text.mjs` on `src/learn/components/lesson-labs/Topology*.jsx` and the topic file: 0 hits, exit 0. The script now also checks numeric-literal containers.
- Regression scan at 1280, 390 and 768/200%: 0 SVG overlaps or out-of-box labels, no scrollers, no page overflow, no bad words and no console errors.
