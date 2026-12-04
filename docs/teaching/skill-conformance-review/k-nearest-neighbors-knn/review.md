# K-Nearest Neighbors (KNN) — skill-conformance review

Reviewed: 2026-11-28, source as of commit 3f426dcd plus working tree. The lesson files are unmodified in the working tree:
- `src/learn/data/topics/k-nearest-neighbors-knn.jsx`;
- `src/learn/components/lesson-labs/knn-reading-flow/*`;
- `src/learn/data/knn-examples.js`.

The shared `LessonElements.jsx` is modified by the LessonTable work, which is not counted here.

Reviewer: independent.
Verdict: material improvements

This is a clear, well-sequenced lesson whose drawings carry the mechanism. In order:
- the eight-case anatomy, a coordinate-leg distance trace, then the retrieval map with its k-row cutoff circle;
- L1/L2/L∞ contour shapes, a units lab and raw versus normalized cosine arrows;
- influence → class-share bars, exact-match duplicates, the 1-D local-mean plot, Voronoi bisectors and the local affine line;
- estimator and partition-tie pictures, then evidence and Wine evaluation panels;
- the median KD-tree with a step trace, the BallTree bound, a heap, cost rectangles, HNSW levels and candidate recall;
- the cube-volume curve, PCA nuisance axes, a sixteen-outcome risk mosaic, a date-line arc, joint targets, a learned metric and the radius lab.

Correctness is strong. Every value I recomputed with Python `-B` agrees:
- C1's distance √0.02 = 0.141421;
- the Gaussian weights (0.001745, 0.035058, 0.259044, 0.704153) with constant mean 7.408612;
- the local affine intercept and slope 11.182330 and 4.522698;
- the moved-query constant 2.800869;
- cube sides 0.630957 and 0.954993;
- 0.2⁵ = 0.00032 and n = 31,250;
- 3-label majority risk 0.2624 (0.1792 + 0.0832);
- the date-line distance 33.358 km;
- the practice solutions (√29, 13 and 16, 2/3, 0.42, 512,000,000 bytes).

The scaled-down practice, layout and wording problems are below.

Evidence: rendered page at http://localhost:4796/learn/topic/k-nearest-neighbors-knn. The Edge persistent profile had `default_font_size` 32, and computed `html` was 32px at 1280×900, 390×844 and 768×1024. Scripts are in `scratchpad/review/cml/`. The batch-12 reviewer's later copies of `capture.cjs`, `minfont3.cjs` and `textwide2.cjs` were checked: they use the same port 4796, the same profile and identical logic.
- **Stats** (`stats.cjs`, output in `knn/cap/report.json` and `knn/cap/text.txt`): 36 figures, 44 SVGs, no console errors.
- **No page overflow** (`textwide2.cjs`, 390, disclosures open): no text lies past the viewport.
- **Lab sweep** (`lightsweep.cjs ".knn-reading-flow .knf-figure" 390`; output in `knn/sweep.out` and `knn/sweep/`):
  - all 36 figure roots and 138 states, covering every select option, every action button and one ± step on each numeric field;
  - no console errors.
  - The literal "undefined" and "null" hits are intended labels: "undefined direction", "2×U null", "Affine null" and "all-A null".
  - Limit: numeric fields have no `min`/`max` attributes, so they were not driven to their stated domain ends.
- **Narrow bar** (`minfont3.cjs`, 390): minimum label sizes are 28.8–30.4 px. None is below 12 px.
- **Close-ups** (`svgmap.cjs`, 1280): the stored-cases map in its ranking state (`retrieval-map-amber-class-and-cutoff-1280-32px.png`) and the risk mosaic.
- **JSX:** `find-jsx-comma-text.mjs` on the topic and all `knn-reading-flow` files is clean.
- **Not counted:** shared fixed 12 px code blocks that scroll, the LessonTable stacking, and the KaTeX display regions that pan (4 at 1280, 6 at 390).

## Material findings
1. [E] Drawings and topic tables scroll sideways at desktop width. The earlier LessonTable review raised the tables; this confirms them as a topic finding.
   - **Tables.** `reading-flow.css` sets `white-space: nowrap` on every `th`/`td` (`.knn-reading-flow th, .knn-reading-flow td`). It also gives `.knf-matrix` cells `nowrap` and `.knf-outcome-mosaic` a fixed `min-width: 26.25rem` (840 px at 32 px). As a result, 18 topic tables scroll at 1280, 20 at 768 and 55 at 390. Examples at 1280:
     - "Actual coordinate reduction" (units lab): 1265 px;
     - the distance rank row: 1430 px in a 680 px region;
     - "All16 reference/query outcomes": 1418 px;
     - "13 raw coordinates → actual142-row refitted scaler": 1349 px;
     - the A/B/C label strip: 1316 px;
     - the KD-tree "Current frame" table: 1178 px;
     - "Retrieve before combining targets": 911 px.
   - **Drawings.** `Scene` (`DrawingParts.jsx:81–83`) sets the SVG width to `width/16` rem, and `.knf-scene svg` has `max-width: none`. So 25 of 44 drawing surfaces scroll at 1280: every 840 px stored-cases map, the KD-tree at 1200 px, the BallTree at 960 px and the nuisance axes at 1000 px. 30 scroll at 768 and 37 at 390.
   - The opening map, which every early section reuses, scrolls 80 px at desktop width, so its right column (x ≈ 6, the B rows) starts off-screen.

   Fix:
   - Drop `nowrap` from prose and header cells, and keep it only on numeric cells.
   - Recompose the rank row, label strip and outcome mosaic to wrap into rows at narrow widths.
   - Cap `Scene` at `max-width: 100%` with a label size that stays at 12 px or more at 390. The 0–6 map then fits 760 px at desktop.
   - Lay the KD-tree out by measured width.
2. [D] Practice answers are already in the body (failure mode 16):
   - **Practice 13** ("x=(−1,0,1), y=(−1,2,5), Gaussian h=1. Compare q=0 and q=0.5 … What if every stored x equals 1?"). §3 says: "For the affine data x=(−1,0,1), y=(−1,2,5), symmetric weights at q=0 make both estimates exactly 2 … Move q to 0.5. The constant becomes 2.800869 while the local line reproduces 3.5. If all x values repeat … The line is unavailable". The `AffineLab` "Affine" and "Repeated x" presets show both.
   - **Practice 14** ("At q=(3.1,2.9), compare radius 0.1, radius 0.2 and fixed k5"). §11 says: "At q=(3.1,2.9), radius 0.1 selects nobody; radius 0.2 selects both C rows and predicts C". Fixed k = 5 with uniform voting choosing A is the default `RetrievalLab`/`ClassificationLab` state (A = 0.6). `RadiusLab` reaches all three.
   - **Practice 11** (a large noise coordinate versus a tiny label coordinate under PCA). This is the §8 counterexample: "nearly all coordinate variance lies in noise, while a tiny second coordinate determines the label. Keeping one component collapses opposite-label rows."
   - **Practice 4** reuses §3's distances 1 and 3 with masses 1 and 1/3 and shares 3/4 and 1/4. Only the targets change.

   Fix:
   - **13:** use y = (0, 1, 4) (curved) at q = 0.25, or h = 0.5.
   - **14:** a different query, e.g. q = (4.5, 4.5) with radii 0.5 and 1.
   - **11:** ask for a three-feature case where the label lies on the second-largest component.
   - **4:** distances 2 and 4.
3. [E] Run-together text in practice, captions and readouts. About 40 places lost a space before a number or ID, which makes several statements hard to parse (rendered `text.txt`):
   - "Divide the second coordinate by5", "At query0", "with both exact labelsA", "Current best distance is2.0 … plane is1.8 … Repeat for2.1 and2.0";
   - "classA … forA", "Targets10 and22 lie at distances1 and3", "seed37, noise0.4";
   - "Radius0.1 has no support … predictsC … predictsA";
   - "Distances at original positions0…4 are(2,1,1,1,3), k2 … choose1,2";
   - "Each coordinate uses4 bytes";
   - figure captions "All16 Wine validation candidates", "actual142-row refitted scaler" and "All16 reference/query outcomes";
   - §3 "selects x=2,3 and1" and "targets 25,16 and9".

   These strings are literal in the source (`Practice` `question`/`hint` attributes and JSX text). Fix: restore the spaces; a regex such as `[a-zA-Z][0-9]` after a word catches most of them.

## Diagram and illustration gaps
None material. Every blueprint visual (neighbour map and contours, contribution bars, direction vectors, local-mean plot, KD branch trace, candidate-ID comparison, cube-volume curve) is drawn at its point of use, and the stored case → distance → rank → vote chain is drawn before any abstraction. Nice-to-have:
1. **Full-pipeline composition** (§5, before `EvidenceFigure`). Training rows → training-fitted scaler → stored scaled cases; validation rows pass through the same scaler → retrieval → selected k/weights; then the refit on development rows and the single test pass. The lesson states this ownership repeatedly in prose. One drawing with arrows labelled by what travels (rows, scaler state, k) would make the leakage boundary visible.

## Minor findings
1. [C] Amber carries two meanings in the core map (`retrieval-map-amber-class-and-cutoff-1280-32px.png`):
   - class A's identity (`.knf-class-A` fill `--knf-amber`);
   - the k-row cutoff circle and "selected" emphasis (`.knf-contour` stroke amber).

   The module vocabulary reserves amber for focus or action unless a local binding is declared. Unselected B rows are dimmed to near-black, so B1–B3 and their labels are barely visible. The circle also passes through the A1 and A3 labels, and grid lines cross several labels. Fix: give class A a different hue (e.g. peach or rose), keep amber for the cutoff, dim unselected rows less, and offset labels from the circle.
2. [B] Process wording in §9: "In the original printed line '…' … The original output is retained with that event made explicit." Captions also say "Original eight measured validation losses" and "Original measured synthetic candidates", and §3 has "The published weighted least-squares derivation". Describe the subject instead of the revision.
3. [E] Plain-letter indices read as words: "coordinate xj by (xj−μj)/sj", "mass wi", "weights ai", "Uniform weighting uses wi=1". The ∑ tables show "q_d" and "p_C" as raw underscores. Use subscripts.
4. [E] In the `AffineLab` "Repeated x" preset, the point labels "1,1" and "1,2" overlap (sweep L13). Offset them vertically when x coincides.

## Verified clean
- No card chrome: `knf-figure` has no border or background, and its caption follows the drawing.
- Controls sit under the drawings with live readouts. There are no prediction gates.
- No console errors in 138 lab states. No page overflow at any width. All labels are at least 28.8 px at 390.
- `find-jsx-comma-text.mjs` is clean.
- Cover–Hart and the multiclass bound are stated with their convergence conditions and the Jensen step, and universal consistency is stated with its k → ∞, k/n → 0 conditions. The local rate argument names its smoothness, density and symmetry assumptions.
- The Wine study selects by validation log loss with declared tie order, refits on 142 development rows and reports one test pass against a prior baseline. Provenance is stated.

## Corrections

Fixed 2026-11-28 by the topic author (not an independent review). Files changed: the topic entry, `knn-reading-flow/{DrawingParts,CoreDrawings,SearchDrawings,TheoryDrawings}.jsx`, `knn-reading-flow/reading-flow.css`, and two example questions in `src/learn/data/knn-examples.js`. No shared component, ledger or public programme was edited. Evidence is in `practice-check.py` and `fix-evidence.json` in this folder.

### Material findings
1. **Scrolling tables and drawings — fixed.**
   - **Tables.** The topic's `th, td { white-space: nowrap }` and the table, matrix-cell and mosaic rules are gone. The root `overflow-wrap: anywhere` is now `break-word`, so words no longer split mid-word. The topic `Table` now renders the shared `LessonTable`. Its tables stay tables where they fit and stack into labelled rows in narrow columns.
   - **Matrices.** `Matrix` rows are now wrapping rows of equal-width cells. The cell width comes from the widest short entry, so the distance rank row and the A/B/C label strip wrap onto further aligned lines instead of scrolling. Long text cells wrap normally.
   - **Outcome mosaic.** It is now a 420-unit SVG that scales with the column; the narrow column's text sits inside it on three lines.
   - **Drawings.** `Scene` drops its scroll region and uses `max-width: 100%; height: auto`. The BallTree drawing is recomposed from 480 to 420 units wide and the nuisance axes from 500 to 440, keeping labels at 12 px or more at 390/32. The KD-tree keeps its branching 600-unit layout in containers wider than 460 px. Narrower containers switch, through a container query, to an indented outline (300 units), with lower/higher marked on each child.
   - **Result.** At 1280, 768 and 390 with a 32 px default font, no topic table, matrix or drawing scrolls sideways. The only sideways scrollers left are the shared code blocks and KaTeX displays (not counted in the review). There is no page overflow and there are no console errors.
2. **Practice answers already in the body — fixed.** Every leaked task now has new numbers and a new context. Two more leaks that the review did not list were found and fixed the same way:
   - **Practice 1** was the line fixture in the D09 live sentence. It now uses a query at 5 with M/N/P pass/fail rows, and adds a k = 3 step.
   - **Practice 3** was the default state of the duplicate lab. It now uses four rows at distances (0, 0.5, 0, 0) with classes C/A/C/B.
   - **Practice 6** was the "all-A null" matrix in the candidate lab. It now asks for recall@4 with IDs [11, 3, 8, 5] and [3, 8, 14, 20].
   - **Practice 10** reused the body's 512,000,000 bytes. It now uses 3 million float64 rows with 96 coordinates.
   - **Practice 15** was the D14 selection fixture verbatim. It now uses positions 0…5 with distances (4, 2, 1, 2, 2, 5) and k = 3.

   The review's four:
   - **Practice 13** now uses greenhouse readings x = (0, 2, 4), y = (1, 2, 7), h = 1.5, q = 2 and q = 3, with repeated x = 3. Its values were recomputed with NumPy and checked against sklearn `LinearRegression`. No affine-lab fixture has these data.
   - **Practice 14** now uses four rows on one coordinate (X at 0, 0.2 and 0.4; Y at 2.6), a query at 1.6, radius 0.5, radius 1.1 and k = 3. The radius lab only uses the eight 2-D cases, so no lab state reaches it.
   - **Practice 11** now has three uncorrelated features with variances 64, 4 and 0.25. The label lies on the second component, and a 90% variance rule drops it (93.77% for one component, 99.63% for two).
   - **Practice 4** now has pump lifetimes 12 and 30 at distances 2 and 4 (shares 2/3 and 1/3; predictions 21 and 18).

   `practice-check.py` recomputes every new value and scans the answer and setup phrases. It scans the rendered page text outside the practice section and the programmes' expected output; both are clean.
3. **Run-together text — fixed.**
   - **Source.** Every listed case was fixed, and so was every other run-on a regex scan of the topic and drawing files found. Examples: "Radius 0.1", "Targets 10 and 22", "at query 0", "is 2.0", "All 16", "refitted 142-row scaler", "seed 37, noise 0.4", "sections 1–5", "CC BY 4.0", "DOI 10.24432", the D11/D14/D15/D19/D26/D27/D29/D30/D31 captions and labels, and two example questions ("explaining 99%", "longitude 179.8°").
   - **Rendered text.** A scan of the rendered text for a letter run directly followed by a digit finds only identifiers: 1NN, CS4780, float32, atan2, the row IDs copy1/near1, and the version strings in docstrings of the downloadable programmes. The docstrings are left unchanged so the displayed code still matches the public files and their recorded hashes.
4. **Numeric inputs without min/max — fixed.** `Numeric` now sets `min`/`max` on the input and disables −/+ at the ends. The light sweep filled every numeric field with its min and max and clicked every button: 36 figure roots, with 173 states at 390, 175 at 768 and 175 at 1280. It found no element outside its drawing, no SVG label overlap, no console error and no literal other than the intended labels ("undefined direction", "2×U null", "Affine null", "all-A null"). The smallest drawing label at 390/32 is 12.7 px, and no label anywhere is below 12 px.

### Diagram gap (nice-to-have)
- **Full-pipeline composition — not added.** D15 (`EvaluationFigure`, §5) already draws this ownership chain with real IDs and shapes: training pool → fitted mean/scale and references; validation pool → same transform → 16 losses → winner; freeze; refit on 142 rows; reserved test once; test → selection marked forbidden. A second, synthetic drawing of the same chain a few paragraphs earlier would repeat it rather than add a picture.

### Minor findings
1. **Amber with two meanings — fixed.** Class A is now rose (`--knf-rose`) in the map marks, legend, duplicate line, Voronoi cells, IVF points and nuisance drawing. Amber is kept for the cutoff contour, focus and selection.
   - The legend names the dashed amber cutoff. Unselected rows are dimmed to 0.55 opacity instead of 0.3.
   - The map's interior grid lines are replaced by a frame with tick marks, so no grid line crosses a label.
   - All drawing labels get a dark halo (`paint-order: stroke`), so the moving cutoff circle cannot hide a label it passes.
   - The A1 label sits below its mark, outside the default k = 5 circle.
2. **Process wording — fixed.**
   - The §9 posterior-risk note no longer says "original … retained".
   - The validation figure and table are "Eight measured validation losses" and "Measured synthetic candidates", with a caption naming seed 19 and noise 0.28.
   - The Wine caption says "Saved Wine run".
   - The nuisance note refers to the program's 4,000 draws.
   - "Uniform original decision" is now "Uniform decision", and "The supplied demonstration L" is now "The demonstration transform L".
   - The §3 link now reads "the weighted least-squares derivation in Linear & Logistic Regression".
3. **Plain-letter indices — fixed.**
   - Prose uses real subscripts: x<sub>j</sub>, μ<sub>j</sub>, s<sub>j</sub>, w<sub>i</sub>, a<sub>i</sub>, d<sub>i</sub>, y<sub>i</sub>, p<sub>c</sub>.
   - The q_d, row_n, q_b and p_C cells render with `<sub>`, and SVG labels use a subscript `tspan` (Y<sub>q</sub> in D26).
   - Raw `^` exponents in §8, §9, D24 and D28 are now `<sup>`, including the lab readout that used to render "10^6".
   - The rendered-text scan finds no raw `_`, `^` or TeX outside code blocks and KaTeX.
4. **Affine "Repeated x" labels overlapping — fixed.** When x values repeat, labels alternate left and right of their weight-sized marks at the mark's height. The sweep's "Repeated x" state reports no overlap.

### Other changes
- **Label and stroke fixes from the closure scripts** (wordbreak, boxedge and arrowtext, run at 390, 768 and 1280):
  - Heap and HNSW edges now stop at node circles instead of crossing their labels.
  - The nuisance +10 label sits clear of its dashed drop line.
  - The C2 map label moved above the mark, clear of the x₂ split line.
  - The local affine line is cut to the plot box, so its geometry ends where the plot ends.
  - Repeated-x point labels move off the dashed constant line.
  - The affine readout lines are spaced further apart.
  - QR entries that are floating-point residue of an exact zero (below 10⁻¹² σmax) show as ≈0 with that meaning in the label, instead of overflowing as −5.551115e−17.
  - Matrix cells are sized so short IDs such as copy1 no longer break.
  - What remains: wordbreak reports only breaks at hyphens, long formula or exponent tokens, one long Wine feature name and the rotated axis label. Arrowtext reports only table text against the hidden alternate KD-tree layout and the rotated axis label. The 390 and 768 screenshots confirm that no stroke crosses text.
- Each lab now has a one-sentence lead question in the prose just before it: retrieval, contours, units, classification, exact matches, regression, KD search, candidates, volume and radius.
- KD-tree labels and the trace table use x₁/x₂. The root partition table says lower x₁ / higher x₁ instead of left/right, so the wording also holds when panels stack.
- `find-jsx-comma-text.mjs` is clean on all changed `.jsx` files.

### Still open
- The shared `LessonTable` stacks the eight-row rank table even at 1280 px with a 32 px font, because its 40 rem threshold exceeds the 760 px column. The page is long there but nothing scrolls. This is shared reader behaviour and was not changed here.

## Closure

Closure review, 2026-11-28, by the original independent reviewer, against http://localhost:4799 (dist-review8, built 11:37; the last source edit was at 11:32).

**Verdict: ACCEPT.** Nothing remains that blocks closure. There is one minor rendering item and one shared item.

### Method

- **Browser.** Edge persistent profile with a real 32 px default font; computed `html` was 32 px at 1280×900, 768×1024 and 390×844.
- **Rendered-page scan** (`stats.cjs`). No topic table, matrix or drawing scrolls sideways at any width. Only the shared KaTeX displays pan (4 at 1280, 6 at 768 and 390). No page overflow. No console errors.
- **Text past the viewport** (`textwide2.cjs`, 390, disclosures open): none.
- **Narrow bar** (`minfont3.cjs`). The smallest drawing label is 12.7 px at 390, 18.4 px at 768 and 20.3 px at 1280.
- **Label check** (`bandcheck.cjs`, 390 and 1280). No label is cut by a drawing edge and no two labels overlap. The only stroke-through hits are the D26 subscript items under Minor.
- **Lab sweep** (`lightsweep.cjs`, 390). All 36 roots and 173 states. Every select option and button was exercised, and every `input[type=number]`, which now carries `min`/`max`, was driven to both ends. That closes my earlier coverage gap.
  - No overlaps, no marks outside a drawing and no scrolling.
  - The only literals are the intended labels ("undefined direction", "2×U null", "Affine null", "all-A null").
- **Close-ups.** The KD-tree in both layouts: branching at 1280 (`closure-kd-branching-and-rose-class-1280-32px.png`) and the indented outline at 390 (`closure-kd-outline-390-32px.png`), both correct with lower/higher x₁/x₂ labels. Also the D26 risk drawing.
- **JSX.** `find-jsx-comma-text.mjs` is clean. The rendered text has no raw `_` or `^` outside code blocks.

### Findings

1. **Scrolling.** Closed (see Method).
2. **Practice.** Closed. I read every solution and recomputed the rewritten answers with Python `-B`:
   - **4:** pump shares 2/3 and 1/3 → 18; uniform 21.
   - **3:** C 2/3, B 1/3, then C 1/2, A 1/4, B 1/4.
   - **10:** 2,304,000,000 bytes (2.15 GiB) and 288,000,000 differences.
   - **11:** 93.77% and 99.63%.
   - **13:** weights (0.225610, 0.548780, 0.225610) → 2.902440; at q = 3, constant 4.227274 and line 4.683206 (slope 1.950383); repeated-x constant 10/3.
   - **14:** distances 1.0/1.2/1.4/1.6, so radius 1.1 → Y and k = 3 → X.
   - **15:** cutoff 2, positions 2, 1, 3.
   - **1:** k = 3 → fail 2:1.

   `practice-check.py` re-run: 0 failures. None of the new setups matches a lab fixture.
3. **Run-together text.** Closed. The listed cases render with spaces.

### Diagram gap

The pipeline drawing was not added, and that is acceptable. D15 (`EvaluationFigure`) already draws the ownership chain, so the gap was nice-to-have.

### Minor findings

Closed:
- Class A is now rose, and amber is reserved for the cutoff and focus.
- Process wording is removed.
- Indices render as subscripts.
- Repeated-x labels no longer overlap.

### Remaining (minor, not blocking)

- **D26 subscript rendering.** In the risk tree, the subscript `tspan` in "Y<sub>q</sub>=0", "Y<sub>q</sub>=1" and "P(Y<sub>q</sub>)=0.2/0.8" is dropped and spaced wide, so it reads "Y q =0". The vertical connector below "P(Y<sub>q</sub>)" runs through the subscript (`closure-d26-subscript-gap-1280-32px.png`; bandcheck stroke hits at 390 and 1280).
  - Fix: use a smaller shift (e.g. `dy="0.25em"`, font-size 70%) with no extra advance, and restore the baseline with a following `tspan`. Alternatively, label the node "query = 0".
  - Start the connector below the label box.

### Shared item, recorded as shared

The shared `LessonTable` threshold (40 rem) is wider than the 760 px column at 32 px. So the eight-row rank table, and the 16-row reference/query outcome table in D26, stack into long per-row cards even at 1280. Nothing scrolls and the content is complete, but the 16-outcome table becomes about 7,000 px of cards.

This belongs to the shared reader. Record it for the LessonTable owner (e.g. measure the table's actual minimum width instead of a fixed rem threshold). It does not block this topic.

### Evidence

Scratch output is in `scratchpad/closure/knn/`:
- `cap/report.json`;
- `minfont.txt` and `textwide.txt`;
- `bandcheck.json`;
- `sweep.out` and `sweep/sweep-390.json`;
- `shots/`.

Three screenshots are kept in this folder. My Edge processes are closed.

### Corrections (closure minors)

1. **D26 subscripts and connectors: fixed.** `Sub` (`DrawingParts.jsx`) used `baseline-shift: sub` at full size, which spread "Y q =0" apart. It now renders the subscript as a 15-unit `tspan` shifted down 3 units, then puts the rest of the label back on the baseline in a second `tspan` (`dy` −3), with no added spacing. The result reads Y<sub>q</sub>=0 and P(Y<sub>q</sub>)=0.2. The connector under each P(Y<sub>q</sub>) label now starts at y = 228 instead of 222, below the subscript's descent and halo, and still ends above the branch product.
   - **Check** (`d26.cjs`, real 32 px default font, rebuilt `dist-fix-knn` on port 7005; results in `fix-evidence.json` under `closureMinorD26`):
     - At 390, 768 and 1280, D26 has no label overlapping another and no stroke through a label.
     - The smallest D26 text, the subscript, is 12.5 px at 390, 24.7 px at 768 and 27.1 px at 1280. `minfont3` at 390 reports no label below 12 px anywhere.
     - The 390 light sweep still covers 36 roots and 173 states, with no new issues.
   - **Screenshot:** `closure-minor-D26-subscript-390-32px.png`. I also looked at 768 and 1280.
2. **Shared `LessonTable` stacking** (the rank table and D26's 16-outcome table become long cards at 1280/32): not changed. As the closure notes, it belongs to the shared reader.

`ledger-row-proposal.json` hashes were refreshed for `DrawingParts.jsx` and `TheoryDrawings.jsx`, with the same revision (5).

## Closure recheck (2026-11-28)

Recheck of "Corrections (closure minors)" for D26 against http://localhost:4799 (dist-review10, built 12:42), with a real 32 px default font.

**Verdict: ACCEPT.**

- **Subscripts.** Y<sub>q</sub>=0, Y<sub>q</sub>=1 and P(Y<sub>q</sub>)=0.2/0.8 render tight, with no gap, at 390, 768 and 1280 (`recheck-d26-subscripts-1280-32px.png`; the 390 and 768 captures are in scratch).
- **Connectors.** Each connector now starts below its label.
- **Label check.** `bandcheck.cjs` at 390, 768 and 1280 reports 0 label overlaps, 0 strokes through a label and 0 cut labels across all 38 drawings.
- **Narrow bar.** `minfont3.cjs` at 390 puts the smallest text, the q subscript, at 12.5 px. No label is under 12 px.
- **Shared item.** The `LessonTable` stacking remains as recorded in the Closure.
- **Evidence:** `scratchpad/closure/knn/r2/`.
