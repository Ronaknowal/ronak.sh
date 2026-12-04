# t-SNE & UMAP: Manifold Learning — skill-conformance review

Reviewed: 2026-11-30, source as of commit 3f426dcd plus working tree. The lesson files are unmodified in the working tree:
- `src/learn/data/topics/t-sne-umap-manifold-learning.jsx`;
- `src/learn/components/lesson-labs/manifold-reading-flow/*`.

Reviewer: independent.
Verdict: material improvements

The lesson has 13 sections, 158 figures, 272 SVGs, 12 live investigations and 19 practice tasks. It starts from a real object and keeps it in view:
- source digit 30's 8×8 counts → the 64-feature row → a saved PCA row;
- identity-joined input and map neighbour strips;
- the U-shaped graph with radius edits and a Dijkstra trace;
- six "what is carried" panels (PCA, MDS, Isomap, LLE, t-SNE, UMAP);
- retention versus trustworthiness/continuity;
- Gaussian rows with entropy and perplexity, and symmetric P;
- crowding, the Student-t map kernel, the force and a full step;
- UMAP directed memberships, fuzzy union, the ideal pair loss and sampled events;
- the saved real maps (PCA and t-SNE at three perplexities/two seeds, plus UMAP);
- fixed-map and pipeline evaluation;
- deeper MDS, LLE, Laplacian, diffusion, tangent and Rips branches.

Numbers I recomputed agree:
- Gaussian row .805512/.179734/.014753, with perplexities 1.017464/1.724422/2.786447;
- p_AB = (.6558873+.6041177)/8 = .1575006;
- the U-graph route lengths 6, 4.828427, 2;
- the MDS line Gram eigenvalues 38/3 and 4.5/0/−5/6;
- the affine weights −1/3, 4/3 → 10;
- practice 2 (1.75 bits → 3.363586; √8), practice 4 (√(8/17), √(2/23)) and practice 11 (5/16, 5/24).

Evidence: http://localhost:4798/learn/topic/t-sne-umap-manifold-learning, a production build of the current source. The Edge persistent profile has `default_font_size` 32, and computed `html` is 32px at all three layouts. Scripts and outputs are in `scratchpad/review/cml14/` (`ts/`).
- **Capture and scan:** `ts/cap/report-<w>.json`, 274 shots at 390 and contact sheets `ts/sheet390-*.png`; `ts/scan-390.txt`; `ts/minfont-390.txt`.
- **`ctrlgap.cjs`:** `control-gap-*.txt` in this folder.
- **`sweep.cjs`:** all 12 labs and 216 states at 390, with every select option and min/max/±10⁶/0/−10⁻⁶ on every number entry (`ts/sweep/`).
- **`runon.py`:** `ts/runon.txt`.
- **Not counted (shared follow-ups):** NeuralTable inline code, MathBlock equations panning at 390 (12 of them), and the LessonTable 40rem threshold.

## Material findings
1. [E] The page overflows at 390, and drawings and tables scroll sideways.
   - **Page overflow:** at 390×844 `scrollWidth` is 468, so the whole page pans by 78 px. Two things cause it:
     - the "Audit actual saved maps" controls: the "Existing source ID" label, the k 5/10/20 choice, the saved-map select (its option names run together, "pcatsne-p5-s7tsne-p5-s19…") and the "Class viewing overlay" label;
     - the allocation-count drawing ("Sparse graph (sourceID, neighborID, weight) n×k edges …", right edge 467).
   - **Drawings:** the two pipeline-topology drawings ("All measured X 300×64 split before fitting…", "Z_train 225×10 …") are 1664 px and scroll at every width (1664/760 at 1280).
   - **Tables:** the topic's `manifold-table` scrolls in 22 places at 1280, 35 at 768 and 85 at 390. Examples:
     - "Every row operation; underflow is numerical…" (1360 px, three times);
     - "Separate recorded source-ID convention…" (1291);
     - "Recorded source-ID tie convention…" (1256).

   Fix:
   - Let the audit controls wrap; give the select readable option labels such as "t-SNE, perplexity 5, seed 7".
   - Recompose the topology and allocation drawings as vertical stacks at narrow widths.
   - Wrap or transpose the wide tables.
2. [C/E] All 12 investigations put their controls more than one screen below the drawing they change, at both 390 and 1280 (`control-gap-*.txt`).

   | Lab | Screens at 390 | Gap |
   | --- | --- | --- |
   | Change Gaussian width | 5.57 | 4517 px |
   | Edit one candidate distance | 5.51 | 4466 px |
   | U-graph radius | 3.16 | — |
   | Move D | 3.16 | — |
   | Endpoints | 3.1 | — |
   | t-SNE step | 2.64 | — |
   | Audit saved maps | 2.44 (16.15 from the map to its control) | — |
   | Normalized map | 2.1 | — |
   | Memberships | 2.08 | — |
   | Pair loss | 1.73 | — |
   | Graph energy | 1.46 | — |
   | Affine recipe | 1.39 | — |

   - **Gaussian-width labs:** the operation chains are repeated for B, C and D, plus tables, between the drawing and the control.
   - **Saved-map audit:** the map is followed by twenty full-width digit images before its Source ID and map selectors. At 390 the 300-point map itself shrinks to about 150 px, so the focus ring and neighbour links are not readable.

   Fix:
   - Put each control under its drawing.
   - For the audit, put the selectors directly under a larger map. Show the neighbour digits as a compact two-row strip of thumbnails (about 4 per row at 390) with ID badges.
3. [D] Practice answers are on the page. That is 9 of 19 tasks.
   - **Task 7:** §1 prints source 30's PCA common/missing/introduced lists and the t-SNE30 list. The audit lab reaches both maps at k=10.
   - **Task 9:** §1 says "With eigenvalues (9,1), differences (2,0) and (0,1) have ordinary lengths 2 and 1, but whitened lengths 2/3 and 1. The nearest choice switches."
   - **Task 10:** §4 says "If two candidates tie for the nearest distance … lower perplexity limit is 2 … Target 1.5 is then infeasible."
   - **Task 11:** §5 works the same Y=(0,1,3) → (0,1,2) example: "A and B stay fixed, so their unnormalized kernel remains 1/2 …".
   - **Task 13:** §9's table "non-Euclidean spectrum 4.5, 0, −5/6; clipping changes the requested distances" is the AB1/BC1/AC3 table.
   - **Task 14:** §9 shows "(−1/3)(−2) + (4/3)(7) = 10".
   - **Task 16:** §9 shows "one step gives (0,1,0), then (.5,0,.5)".
   - **Task 17:** §9's table shows "radius² 5.5/1.5 = 11/3" and the doubled 44/3.
   - **Task 19:** §9's allocation table shows "100,000 | 80,000,000,000 | 80 GB".

   Fix: change these tasks' operands; for Task 7 choose a source ID the page never prints.
4. [B] Process, revision and research-history wording reaches learners. Examples:
   - "Historical T/C retain their library sorting and numerical convention";
   - "Recorded source-ID tie convention: already-executed collection audit, separate from historical metrics";
   - "Recorded deterministic source; deterministic main executed; ordinary fits source-only" (repeated under several programs);
   - "The recorded deterministic stream below belongs to the preceding solver version …";
   - "unchanged historical main stream of exact predecessor; all searches converged; not current-main execution";
   - "No new embedding was fitted to produce this stream";
   - "Fitted parameter values, split-ID arrays and individual predictions were not retained";
   - "Isomap's original Science article and several original Laplacian/Hessian/LTSA proofs were identified but not fully accessed in this source scope";
   - "Complete original-paper access failed in the retained research scope";
   - "Book PDF access was not established here";
   - "Previously discovered video metadata is retained in the research history";
   - "Some extracted mathematical glyphs in the retrieved document were garbled".

   Internal IDs also reach learners: "D11" and "D34" in text, and every drawing's accessible name ("Mechanism D01" …).

   Fix: keep provenance in SETUP and the file index, describe outputs by version, and use content-based accessible names.
5. [E] Letter/digit run-ons from missing spaces are pervasive: the scan finds about 400 candidates (`ts/runon.txt`). Examples:
   - "divide every count by16", "cell(0,2) is feature2:10/16", "source ID30 through all64 measured cells";
   - "source306 … ID306 … position306", "feature values0, .625", "stays30";
   - "Ambient3", "Intrinsic2 local(u,v)", "Radius1 can connect", "At1, their route is 6. At1.5";
   - "coordinate0", "lengths2,3,5", "is7/9", "weights2/3", "endpoints0 and6", "query2", "use2+20";
   - "Input distance2", "separation1", "rank1", "distance0", "and2.786447", "each1/2", "positions0,1,3,7", "radius√3", "original3D";
   - "eigenvalue4.5", "(−1.5,0,1.5)", "AC3", "from1 to1.5", "fitted5-NN, with71/75", "The300 measured rows split225/75";
   - "input64 → weight matrix64×16", "seed 7 and19", "negative4 then5", "both0 and1", "inspected1.9.1", "Hinton,2008", "AppendixA", "use0.5.12".

## Diagram and illustration gaps
None material. The basic object (the image row) is drawn before the maps, and so are each method's carried object, the t-SNE and UMAP mechanisms, and the real-data audit. The narrow-layout problems are rendering findings 1–2.

Minor gap: a side-by-side small-multiple view of the saved maps. It would show PCA, t-SNE p5/p30/p80 and UMAP, all with source 30 and its ten input neighbours highlighted. The map selector currently shows one at a time, so comparing "same records, different maps" needs memory.

## Minor findings
1. At 390 the opening anatomy drawing (Mechanism D01) prints 22 labels at 11.7 px, below the 12 px floor. Examples are the f0…f63 column tags and the cell counts. All other drawings stay ≥12 px.
2. Label overlaps: "B | d=1" and "B | 1" in the U graph; "N4 | radius√3" in the cube/ring drawing; "T0 | query" and "query | T1 ×0.14" in the fixed-reference drawing. The scan also finds 72–74 stroke-through-label hits per width, mostly axis and edge lines through single-letter vertex labels.
3. The 13 "Exact …" number entries have no `min`/`max` attributes. Their ranges are stated in the label ("Exact Radius ε [0.5, 2.5]"). Typed ±10⁶, 0 and −10⁻⁶ produced no invalid readout.

## Verified clean
- Computed html is 32px at 1280/768/390, with no page-level overflow at 1280 and 768.
- No console errors at any layout or in the sweep, and no literal undefined/NaN/Infinity in any reached state. The "null/undefined/Infinity" text hits are intended prose ("null directions", "division undefined: choose policy", "Infinity is a refusal").
- No raw `_`/`^`/TeX in learner text.
- `node scripts/find-jsx-comma-text.mjs` on the topic and all `manifold-reading-flow` .jsx files: clean.
- Colour and identity:
  - the C/M/N membership encoding (neutral common, pink dashed input-only, blue diamond map-only) is declared once and kept across the audit strips and maps;
  - class colour is an optional overlay that never replaces membership outlines;
  - amber marks focus;
  - there is no green/olive.
- Saved maps are joined to the CSV by source ID with a hash check. The train-fitted pipeline evaluation keeps fit/transform roles separate.

## Corrections

Author fix, 2026-12-01, on the working tree (lesson files listed in the ledger proposal). Checked on a production build served at port 7016 with the Edge profile's default font at 32 px (computed `html` 32px at 390, 768 and 1280). Evidence: `fix-evidence/results.json` (page, control, label and sweep measurements), `fix-evidence/saved-map-audit-390-32px.png` and `fix-evidence/train-only-topology-390-32px.png`; scripts in the session scratchpad `fix-tsne/` (probe, ctrldiff, fastmin, sweep).

### Material findings
1. **Page overflow, wide drawings and tables — fixed.**
   - The topic table (`Table` in `ManifoldDrawing.jsx`) no longer scrolls. Cells wrap; when the wrapped columns still do not fit, each row becomes a card whose cells carry their column heading (measured on resize). Tables longer than 12 rows show the first 8 rows, the row count and a show-all button (the 64-feature table, the 90-score table and two others). Short teaching tables stay whole. Result: 0 scrolling elements at 390, 768 and 1280 (80, 21 and 13 tables become cards respectively).
   - The audit controls wrap inside the column, and the saved-map select uses readable names ("t-SNE, perplexity 30, seed 7", "UMAP, 15 neighbors, minimum distance .1, seed 7").
   - The allocation drawing's boxes now wrap: the sparse-graph label reads "(source ID, neighbor ID, weight)" and the d entries use real subscripts.
   - The two pipeline-topology drawings are recomposed: a wide composition shows when the column is at least 640 px, and a vertical stack (360-unit viewBox, smallest label 14 px at 390) otherwise, chosen by a container query. Array names use real subscripts (X<sub>train</sub>, μ<sub>train</sub> …).
   - Long unbreakable table captions (the B = −½JD²J and P = (conditional + transpose)/8 captions) were spaced out.
   - Result at 390: `scrollWidth` 390, no lesson text rect past the viewport (KaTeX's hidden MathML and the shared MathBlock delimiter excluded).
2. **Controls far from drawings — fixed.** Every lab now reads drawing → controls → readout → tables and secondary drawings. The Gaussian labs show the ruler and selection lanes, then the controls; the operation chains, interval and table follow the readout. The audit map uses a taller fitted plot (all 300 points fill the box), the selectors sit directly under it, and the neighbor images are a compact thumbnail grid (3 per row at 390) after the readout and score tables. The exact-entry control is now one line (name, entry, range) above its slider; at narrow widths buttons share a row. The candidate and point selectors ring the selected lane or point, so they change the drawing they act on. Measured with the reviewers' per-control diff (`ctrldiff.cjs`, adapted): 57 controls, 0 more than one screen from the drawing they change at 390 (largest 761 px of 844) and at 1280 (largest 512 px of 900). Remaining "changed no drawing" entries are the already-selected choice button, the learning rate (it acts on the next Step) and Reset in its default state. First-picture-to-controls gaps (`ctrlgap` method): ≤ 0.96 screens at 390, ≤ 0.91 at 768, ≤ 0.89 at 1280. The class-colour overlay checkbox was removed from the audit lab: the neighbor question does not need it.
3. **Practice leaks — fixed.** New numbers and contexts for tasks 7 (an audio collection, clip 417 at k = 8), 9 (eigenvalues (16, 4), candidates (3, 0) and (0, 2.5)), 10 (four candidates (2, 2, 2, 5); targets 2.5 and 3.5, σ ≈ 2.465222 found by bisection), 11 (E, F, H at 0, 2, 5 → 0, 2, 3; Q<sub>EF</sub> 13/44 → 1/8), 13 (ST = 2, TU = 3, SU = 6; eigenvalues (49 ± 2√889)/6 and 0), 14 (query 5, neighbors 1 and 3 → weights −1, 2; mapped 16), 16 (four-stop line from B: (.5, 0, .5, 0) then (0, .75, 0, .25)), 17 (distances 2 and 4, weights 1 and .25: 6.4, tripled 57.6, ln 9) and 19 (40,000 records: 12.8 GB, 320 GB float32 offset tensor, 14.4 MB sparse graph). Tasks 12, 15 and 18 had the same kind of leak (the §6 δ/16 schedule, the §9 chain (0, 1, 3) and the D42 unit square) and were rewritten too (weight .2 every five slots; chain (2, 0, 3, 7) with three components; a 2 × 1 rectangle, loop on [2, √5)). Every number was recomputed in Python (`scratchpad/fix-tsne/calc.py`). Lab reach is argued in `check_practice_leaks.py`, which also searches the body, every topic drawing/lab file and every public program and output for each task's operands and answers: 0 hits. Solutions were opened and read in the rendered page.
4. **Process and history wording — fixed.** All "Recorded deterministic …", "unchanged historical …", "retained stream, not executed", "source-only", "predecessor" labels now say what the file is ("Complete program …", "What its main block prints", "Complete program that fitted the saved results"). The current `gaussian_rows.py` and `classical_geometry.py` were run and print exactly the published outputs, so their outputs are described plainly. The references no longer report access failures, garbled glyphs, PDF access or video metadata; each says what the source covers. "Historical T/C" became "library T and C"; the setup table's role column says what each output shows. Internal IDs left learner text ("from D34" → "from the three-point line above"), and every drawing's accessible name now describes it (`figureNames` in `ManifoldFigures.jsx`); no "Mechanism Dnn" names remain.
5. **Run-ons — fixed.** A scripted pass over the topic and all `manifold-reading-flow` files inserted the missing spaces (word–digit, comma lists, signs, parentheses), with fixture positions rewritten as "A at 0" and pair lengths as "AB = 2"; the remaining cases were edited by hand. The rendered-text scan (the reviewer's patterns) now finds only file names, `float64`/`int64`, "Stress-1", KaTeX formulas and sub-scripted d<sub>i,0</sub>.

### Minor findings
1. D01 labels raised to 14 px; the smallest rendered drawing label at 390/32 is now 12.6 px (none below 12).
2. Label overlaps: "B | d = 1" (B's name moved above-left), "N4 | radius √3" (N4's name moved below-left), "T0 | query" and "query | T1 × .14" (query names moved). SVG text–text overlaps: 0 at 390. Strokes through labels: 43 remain at 390 by my sampler, almost all axis or edge lines through single-letter vertex labels (A, B, N0 …); the directed-neighbor stems no longer cut their labels. Not chased further.
3. Exact entries: kept as text inputs (typing "−" and partial values must not be rejected mid-edit); the accessible name now states the range, the range is printed beside the entry, and out-of-range input leaves the last valid state with a message.

### Diagram gap
The saved-map comparison is now a small multiple: PCA, t-SNE at perplexities 5, 30 and 80 and UMAP, each with source 30 amber and its same ten input neighbors ringed (neutral if kept among its ten map neighbors in that map, pink dashed if not), with the kept count in each caption.

### Also changed
Every lab has a lead question in the prose just before it. Remaining raw `_` labels in drawings (u_A, d_AB, P_walk, D_g, F_x …) were rewritten with plain words or Unicode sub/superscripts. Literal "undefined"/"Infinity" prose was reworded. `node scripts/find-jsx-comma-text.mjs` on all changed .jsx files: clean. No console errors. Lab sweep at 390/32 (every select option, slider ends, typed min/max/0/−10⁻⁶, each button; reviewer's `sweep.cjs`): 12 labs, 194 states, no marks outside drawings, no label overlaps, no literal undefined/NaN/Infinity, no console errors. One coincident-label case it found (D dragged onto A in the move-D lab) is fixed: a label whose mark sits on an earlier labelled mark drops a line.

### Not fixed (shared)
NeuralTable inline code size and MathBlock equations scrolling inside their own box are shared follow-ups. The shared NeuralTable is not used by this topic (its `Table` is topic-owned).

### Corrections (labels)
Requested follow-up: no line may run through any drawing label, single-letter vertex names included.
- **Placement.** New topic file `label-placement.js`; `useClearLabels` runs on every drawing section and every lab. After each render and after any DOM change inside the host (lab updates, typed and dragged values, Step, font load, resize), it samples every stroked line, path, polyline, polygon, rect, circle and ellipse in each SVG. Every label that a stroke crosses is moved to the nearest offset (a spiral up to 54 drawing units from its anchor) where no stroke crosses its glyph box, no other label's box overlaps it, and it stays inside the drawing. Offsets are drawing units, so placement is the same at every rendered size, and they are reset before each pass, so labels follow their marks through every lab state.
- **Halo.** Every drawing label also gets a dark halo painted under its fill (`paint-order: stroke`).
- **Manual moves.**
  - The openTSNE drawing's "Returned reference embedding stays fixed" label had no clear position, so the sentence moved into its paragraph.
  - The wide pipeline drawing's split arrow now starts below "300 × 64".
  - The vertical pipeline drawing's rows were re-spaced after the subscripts were enlarged to 15 units, so they are at least 12 px at 768. The wide composition now needs a 720 px column.
  - The cube/ring brackets read "radius √3".
- **Check.** I used my own sampler (`fastmin.cjs`; it uses the same glyph box as the reviewers' check and samples every 2 px along each stroke). I extended the reviewers' `sweep.cjs` with the same stroke-through-label test, then ran both:
  - **Drawings and labs, default state:** 57 checked at each of 390, 768 and 1280. Lines through labels 0, label overlaps 0, labels under 12 px 0. Smallest label: 12.6 px at 390, 21.7 at 768, 13.7 at 1280.
  - **Lab sweep:** every select option, slider ends, typed minimum, maximum, 0 and −10⁻⁶, and each button (Step up to 25 times). 217, 192 and 192 states at the three widths. Lines through labels 0, text overlaps 0, marks outside drawings 0, literals 0, console errors 0.
- **Rechecked after the change.** Page and control results are unchanged:
  - no horizontal scrolling at any width;
  - lab gaps at most 0.96 screens;
  - per-control distance at most 761 of 844 px at 390 and 512 of 900 px at 1280.
- **Evidence.** `fix-evidence/results.json` (now with `labels-*` and `labSweep-*` for all three widths) and a refreshed `fix-evidence/train-only-topology-390-32px.png`.

## Closure

Independent closure review, 2026-12-01. Reviewed on http://localhost:4796/learn/topic/t-sne-umap-manifold-learning (`dist-review25`, assets built 21:32, after the last lesson-file change at 21:20; all 65 ledger-proposal hashes match the working tree). Edge persistent profile with `default_font_size` 32; computed `html` is 32px at every width checked. Scripts and outputs are in the session scratchpad `closure/tsne/`.

Verdict: **not accepted.** Layout, tables, controls, practice and inputs are closed. Three material items remain: lines through labels, revision wording, and run-ons.

### Closed
- **Overflow and layout** (`layout.cjs`, `layout-*.json`): `scrollWidth` equals the viewport at 320, 390, 768, 800, 1024 and 1280, and no element extends past the viewport. The only sideways scrollers are code `pre` blocks and the shared MathBlock equations. The pipeline drawings use the 360-unit vertical stack at column widths of 691 px and below, and the 832-unit composition at 720 px and above.
- **Tables:** none overflows its container. At 390, 80 of 104 tables are cards (21 at 768, 13 at 1280). All four tables over 12 rows (64, 13, 30 and 15 rows) show 8 rows with a "Show all" button. `textclip.cjs` finds no clipped words at 390, 768 or 1280. Its only hits are the visually hidden `thead` of card tables (470, 155 and 102).
- **Control distance** (`ctrldiffg.cjs`, selectors `section.flow-lab` / `select,input,button` / `svg, .manifold-bars, .manifold-interval`; `ctrl-*-bars.json`): 57 controls, none over one screen at 390, 768 or 1280. Largest distances are 761, 569 and 512 px. Five controls changed no drawing (an already-selected choice, the learning rate and Reset in default state), as recorded.
- **Saved-map audit:** at 390 the map fills the column (350×700) and the selectors start 48 px below it. The readout and both score tables come next, then the thumbnail grid.
- **Practice:** `check_practice_leaks.py` reports 0 hits. I read every solution. I recomputed tasks 7, 9, 10 (σ 2.465222), 11, 13 (eigenvalues, coordinates and lengths), 14, 15, 16, 17, 18 and 19 in Python (`calc.py`), and all agree. Clip 417 / 2,000 / k = 8 cannot be reached in the audit lab (300 IDs; k is 5, 10 or 20).
- **Program outputs:** `gaussian_rows.py` and `classical_geometry.py`, run from `public/learn-assets/manifold-learning`, produce output byte-identical to `outputs/*.txt`. The references no longer mention access failures, garbled glyphs, PDF access or video metadata, and no "Mechanism Dnn" accessible names remain.
- **Five-panel figure:** PCA and t-SNE at perplexities 5, 30 and 80 (seed 7), plus UMAP. Captions read 6, 6, 5, 5 and 6 of 10 kept, consistent with the audit lab's p30 readout of 5/10.
- **Inputs** (`inputs.cjs`, `inputs-390.txt`, `inputs-source-390.txt`): I typed 999, −999, abc, "−", 1e309 and an empty value into all 14 exact-entry boxes. Each shows "Enter a finite … from a to b. The last valid state remains visible." Source ID 9999, −1, 30.5 and 417 show "Enter an existing integer source ID." No NaN, undefined or Infinity appeared in any state.
- **Label sweep** (`labelcheck.cjs`): about 260 states per width across 12 labs (every select option, slider ends, all sliders at max and at min, typed extremes, buttons with Step ×25). No console errors, no labels under 12 px, no text–text overlaps, no literals.

### Material (blocks closure)
1. **Lines and marks still run through labels.**
   - **The bug:** `label-placement.js` samples strokes every 2 drawing units and ignores stroke width. It trims 22%/18% off the glyph box and leaves a label in place when no offset clears. Narrow labels ("i", "1") fall between samples, and grazes on the glyph edge are not seen. `labelcheck.cjs` (core glyph band plus half the stroke width, 0.5 px sampling) finds 21, 26 and 26 page-level hits at 390, 768 and 1280.
   - **Confirmed in screenshots** (`shots/`):
     - "Same physical pair, distance 2" (lab and static figure): the i→j arrow runs through "i" at all three widths (`w390-_Same_physical_pair-0.png`).
     - "A→B 1; B→A or C .5 each; C→B 1": the top arrow runs through "A" and "B" (`w768-_A_B_1_B_A-0.png`).
     - Planar ring: the length bracket runs into "N0", and the N6–N7 edge cuts the foot of "6" (`z-ring-n0.png`, `z-ring-n6.png`).
     - Orthographic cube: the N3–N7 edge touches "N" of N3 (`z-cube-n3.png`).
     - Constructed joint graph: the B–C edge touches "B" (`w1280-_Constructed_joint_graph-0.png`).
     - "Same shared IDs … rotated 90°": the vertical edge runs through the "1" of "shared1" (`w1280-_Same_shared_IDs-0.png`).
     - openTSNE reference figure: the pink dashed arrow crosses "T3" (`w1280-_Optional_openTSNE-0.png`).
     - Orthographic patch: an arrowhead covers the foot of "3" (`z-patch.png`).
     - Monotone disparities: the segment grazes the "d" of "d1→δ1" (`z-mono.png`).
     - Audit map, t-SNE p5/p80 at 768: the map-only diamond touches "30" (`w768-_t_SNE_perplexity_5_seed_7-1.png`).
   - **Fix required:**
     - Test segment–box intersection instead of point samples, inflating the box by half the stroke width plus 1 px.
     - Include marker and arrowhead polygons.
     - When no offset clears, fall back to a wider search or a fixed manual position.
     - Re-verify with an independent checker at 390, 768 and 1280 across lab extremes.
2. **Revision and process words still attached to programs or runs.**
   - Five output files are published and shown as `retained-inspect_digits.txt`, `retained-inspect_umap.txt`, `retained-compare_transforms.txt`, `retained-tiny_tsne.txt` and `retained-umap-mechanism.txt`, with matching "Download retained-…" names.
   - The setup tree reads "ten deterministic and five retained streams".
   - Practice 8 reads "Verify with a newly modified programme …, retaining its own output rather than replacing the k4 stream".
   - The densMAP table still reads "complete source-only call" and "The densMAP call is source-only", although Correction 4 says "source-only" was removed.
   - "supplied" is attached to runs: "Run it with the supplied data directory", the "supplied initial state" panel titles and "the actual six supplied coordinates".
   - Fix: rename the output files (for example `inspect_digits-output.txt`) and update links, the file index and hashes. Describe these outputs and states by what they contain.
3. **Letter/digit and letter/minus run-ons remain.**
   - Drawing labels "ID0"–"ID7" (ANN proposal and sampled-event drawings).
   - "shared0"–"shared2" (centered-patch drawings).
   - The bar label "ID−1 absent: 0".
   - The densMAP table cell "radius²44/3", which reads as radius to the power 244.
   - Fix: "ID 0", "shared 0", "ID −1", "radius² = 44/3".

### Minor
- At 390 the σ slider in "Edit one candidate distance" is 884 px from the selection-lane drawing it also changes. It is within one screen of the bar chart it changes, so the bar passes with bar charts counted as drawings; with SVG-only counting it does not (`ctrl-390.json`).
- **Five-panel figure:**
  - At 1280 the UMAP panel spans the full column (760×781) while the other four are 356 px. Use a consistent size.
  - In the small panels source 30's ten rings overlap into one blob, so the C/M marks cannot be read there.
- Exact-entry boxes do not set `aria-invalid` when showing the range message.
- "ABC,ABD,ACD,BCD all filled" needs spaces after the commas. The "D" label in the abstract 3-simplex touches the top edge.
- At 768 the vertical pipeline stack is 1229 px tall, taller than one screen.
- Code-block download names such as "t-sne-umap-manifold-learning-example-67.txt" are a shared-component convention, not counted.

### Corrections (closure round 2)
1. **Lines through labels.** Rewrote `label-placement.js`.
   - **Geometry:** every stroked line, path, polyline, polygon, rect, circle and ellipse becomes screen-space segments, sampled at no more than 0.75 drawing units along curves, each with its half stroke width. Marker arrowheads become discs at the marked ends, sized from the marker box.
   - **Test:** each label's glyph band is the text box minus a fifth at the top and bottom. Inflated by the half stroke width plus 1 px, it is tested exactly against every segment by segment–rectangle clipping, and against every arrowhead disc.
   - **Search:** a crossed label tries the nearest offsets first, up to 60 drawing units. The fallback is a wider ring, up to 160 units. Every candidate must also stay clear of other labels' full boxes and inside the drawing.
   - **Verified** with the reviewer's own `labelcheck.cjs` (copied, port changed to 7016) at 390, 768 and 1280. Each run covers the page's 281 SVGs and 1,596 labels, then every lab through select options, slider ends, all sliders at max and min, typed extremes (±10⁶, 0, −10⁻⁶, 1e309, abc, empty, "−", "1.") and buttons with Step ×25.
   - **Result:** 0 page issues and 0 lab issues at every width, across 258, 253 and 254 lab states, with no console errors (`fix-evidence/labelcheck-*.json`).
2. **Revision and process words.**
   - **Renamed outputs:** the five fitting-run outputs are now `inspect_digits-output.txt`, `inspect_umap-output.txt`, `compare_transforms-output.txt`, `tiny_tsne-output.txt` and `umap-mechanism-output.txt`. The files, the code-block links and the file index were all updated.
   - **File-index roles:** these also become the download titles. They now say what each file contains, for example "Printed output of inspect_digits.py" or "300 digit records: source ID, label and 64 block counts".
   - **Setup tree:** reads "fifteen printed outputs, one per program".
   - **Practice 8:** now asks you to edit a copy, run it and keep that output beside it, leaving the published k = 4 output as it is.
   - **densMAP:** "source-only" became "there for you to run" in both places.
   - **"supplied":** reworded everywhere it appeared: "the data directory that holds the CSV and JSON files", "Starting coordinates", "Six declared starting coordinates", "the included files", "given length", and others.
   - **Process senses of "retained" and "newly":** reworded. "Retention fraction" and "kept eigenvalue" replace the earlier mathematical uses.
   - **Scan:** a scan of rendered text, link text and hrefs, download names, aria labels and SVG text (`words.cjs`) now finds these words only in ordinary senses: "original IDs", "original t-SNE paper", "projected lengths" in the cube, the stable heading anchor "recorded cells", "predecessor" in the Dijkstra table, and "newly introduced IDs".
3. **Run-ons:** "ID 0"–"ID 7" (ANN proposal, six-scalar ruler and support lanes), "shared 0"–"shared 2", "ID −1 absent", "radius² = 44/3" and "5.5/1.5 = 11/3".

**Minor findings**
- **σ slider:** the drawing caption above the lanes was cut to "Arrow width = selection probability." The σ slider in the candidate-distance lab is now 738 px from the selection lanes at 390, SVG-only counting. With SVG-only counting at 390, no control is more than one screen from its drawing: the largest is 826 of 844, after shortening the union and chain-energy captions. With bars counted, no control is over one screen at 390, 768 or 1280.
- **Five-map figure:**
  - All five panels are the same width, at most 340 px.
  - Each whole map draws a dashed box around source 30's neighbourhood and is followed by an enlarged view of that box. There the ten rings (neutral = kept, pink dashed = lost) and the amber source are distinguishable (`fix-evidence/five-map-panels-1280-32px.png`).
  - The enlarged view's caption carries the kept count.
- **Exact-entry boxes:** they set `aria-invalid` while the range message shows.
- **Simplex:** "ABC, ABD, ACD, BCD all filled" now has spaces after the commas, and the simplex "D" was moved down from the top edge.
- **Vertical pipeline stack:** capped at 420 px wide, so it is about 750 px tall at 768 instead of 1229.

**Rechecked after this round**
- No horizontal scrolling or clipped text at 390, 768 and 1280.
- Practice leak check: 0 hits.
- `find-jsx-comma-text.mjs`: clean.
- Ledger hashes refreshed.

### Closure recheck (round 2), 2026-12-01

Rechecked on http://localhost:4794/learn/topic/t-sne-umap-manifold-learning (`dist-review31`, assets built 23:28, after the last lesson-file change at 23:08; all 65 ledger-proposal hashes match the working tree). Same 32 px default-font Edge profile and the same scripts as the first closure, now pointed at 4794. Outputs are in the session scratchpad `closure/tsne/r2/`; the first-round outputs are in `closure/tsne/r1/`.

Verdict: **ACCEPT.** All three material items and all minor items from the first closure are closed, with no regressions.

- **Labels** (`labelcheck.cjs`; `r2/labelcheck-*.json`):
  - **Default page state:** 281 SVGs and 1,596 labels at each width. Stroke-through-label hits, overlaps, sub-12 px labels and labels outside their drawing are 0 at 390, 768 and 1280.
  - **Lab sweep:** 12 labs, with 260, 254 and 253 states (every select option, slider ends, all sliders at max and at min, typed extremes, buttons with Step ×25). Issues 0, console errors 0.
  - **Screenshots:** I re-shot the drawings I flagged in round 1 (`r2/shots/sheet390.png`). The labels "i", "A", "B", "N0", "N6", "shared 1", "T3", "3" and "D" now sit clear of every line and arrowhead, beside their marks.
- **Wording:**
  - The five outputs are served as `inspect_digits-output.txt`, `inspect_umap-output.txt`, `compare_transforms-output.txt`, `tiny_tsne-output.txt` and `umap-mechanism-output.txt` (HTTP 200, text/plain) and are linked with those download names. No rendered text, link text, href, download name, accessible name or SVG label contains "retained-", "source-only", "supplied" or "stream".
  - The setup tree reads "fifteen printed outputs, one per program". Practice 8 reads "edit a copy of the program, run it, and keep that output beside your edited copy; the published output for k = 4 stays as it is". The densMAP table reads "complete call for you to run".
  - The remaining hits for new, original, unchanged, predecessor and retained are ordinary-sense uses. Examples: "new (N)" membership, "original IDs", "original t-SNE paper", Dijkstra "predecessor", "unchanged AB weight", and the metric name "retained fraction".
  - The file index keeps authoring source paths with "retained-" in its `source.path` metadata. They are not rendered.
- **Run-ons:** "ID 0"–"ID 7", "shared 0"–"shared 2", "ID −1 absent: 0", "radius² = 44/3" and "ABC, ABD, ACD, BCD all filled" are all present. The rendered-text scan finds no remaining letter/digit or letter/minus runs except file and type names (`float64`, `int64`, "Stress-1"). "dn−1,0" is a `<sub>` subscript.
- **Minors:**
  - **σ slider:** 738 px from the selection lanes at 390, counting SVG drawings only.
  - **Control distance, SVG only at 390:** no control over one screen; largest 826 of 844 (Reset).
  - **Control distance, with bar charts counted:** 0 over one screen at 390, 768 and 1280 (`r2/ctrl-*.json`).
  - **Five-map figure:** ten equal panels of 340×349 at 1280 and 390, each whole map followed by its enlarged neighbourhood view. Rings and the amber source are distinguishable (`r2/panels-1280.png`).
  - **Kept counts:** I recomputed 6/6/5/5/6 from `digits-300.csv` and the saved coordinates (pixel counts ÷16, ties broken by ID).
  - **`aria-invalid`:** set to "true" for all 14 exact-entry boxes on out-of-range and malformed input, and cleared on valid input.
  - **Vertical pipeline stack at 768:** 420×747 and 420×595.
- **Regressions:**
  - **Overflow:** `scrollWidth` equals the viewport at 390, 768 and 1280, with nothing past the viewport.
  - **Tables:** none overflows; 80, 21 and 13 become cards at 390, 768 and 1280. The four long tables still show 8-row excerpts.
  - **Clipped text:** `textclip.cjs` finds none; its only hits are the hidden headers of card tables.
  - **Practice leaks:** `check_practice_leaks.py` reports 0 hits.
  - **JSX check:** `find-jsx-comma-text.mjs` is clean.
  - **Inputs:** no NaN, undefined or Infinity in any typed state (`r2/inputs-*.txt`).
- **Remaining (minor, not blocking):** the Source ID box shows its "Enter an existing integer source ID" message without setting `aria-invalid`.
