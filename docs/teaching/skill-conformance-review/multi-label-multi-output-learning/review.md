# Multi-Label & Multi-Output Learning — skill-conformance review

Reviewed: 2026-11-28, source as of commit 3f426dcd plus working tree. The topic's files are unmodified in the working tree (last topic commit f5f36926):
- `src/learn/data/topics/multi-label-multi-output-learning.jsx`;
- the 27 `MultiLabelReadingFlow*.jsx` components and `multilabel-reading-flow.css`.

Rendered on the shared production build at http://localhost:4796. The Edge persistent profile was set to a real 32 px default font, and the computed `html` font size was confirmed at 32px. Layouts: 1280×900, 390×844 and 768×1024.

Reviewer: independent.
Verdict: material improvements

## Summary

The content is specialist-grade and correct where checked:
- the output sockets and vocabulary matrix;
- observation masks with per-output denominators;
- micro, macro and samples F1, Jaccard, and LRAP with tied ranks;
- the Bayes action per loss;
- the GFM cardinality gains;
- the chain anatomy with true-versus-served ports;
- the exact probability tree with a greedy-versus-MAP contrast;
- the context mixture;
- marginal versus joint entropy;
- log-linear pair features;
- strict prefix cross-fitting;
- ECC member laws;
- powerset and RAkEL coverage;
- ML-kNN histograms;
- the shared stump and unit scale;
- group proximal steps;
- the linear-chain cancellation proof with its premises;
- reduced rank and compression.

There are 68 figures, and nearly every concept has a real drawing: grids, trees, wires and plots.

The rendered presentation defeats them. Almost every drawing is a fixed-size SVG 1,472–2,180 px wide inside a 760 px column, so even at 1280 the reader sees about a third of each drawing and must pan. Raw `_`/`{}` notation is pervasive in prose and SVG labels. Several practice tasks are reachable as lab states.

## Material findings

1. **[E/C] Drawings scroll sideways at every width, including desktop.**
   - Location: `multilabel-reading-flow.css:39–49` (`.mlf-canvas-scroll{overflow-x:auto}`) together with the fixed-width `.mlf-canvas` SVGs, whose text is 18px or 16px at a 1:1 scale.
   - `scan.cjs` found 83 `mlf-canvas-scroll` drawings scrolling at 1280 (typically 1472 px in a 760 px box; four at 2160, four at 2080), 85 at 768 and 86 at 390 (1472/350).
   - The page prints "Pan horizontally to read the complete drawing" 83 times.

   Effect: in reading order, the right two-thirds of each picture is out of view. Examples:
   - In the chain anatomy at 1280, the C stage's weights, the restore map and the serving output are off-screen (`w1280-chain-anatomy-cut-off-raw-subscripts.png`).
   - The reduced-rank figure cuts Q, Z and the fitted matrices mid-cell, and cuts its in-SVG sentences mid-word ("Raw response energy: U0 = 8, U1 = 402. Pr…") (`w1280-reduced-rank-drawing-cut-off.png`).

   `minfont3` reports no label under 12 px at 390 (minimum 28 px), but only because nothing shrinks: legibility is bought by panning.

   Fix:
   - Recompose each canvas to fit the reading column: stack the panels vertically (input → operation → output), size the viewBox to about 720 units, and move the sentence-length SVG text (energies, notes, provenance) into the HTML caption.
   - At 390, stack further rather than pan. Treat this as the topic's first repair; it affects every section.
2. **[E] Raw notation in rendered prose and SVG labels.**
   - The rendered text contains TeX-like source. For example, section 7 prints "P(y|x)=Π_j P(y_{π_j}|x,y_{π_1},…,y_{π_{j−1}})", braces included.
   - Underscore subscripts appear throughout, about 200 distinct tokens outside code: "|Y_i|", "n⁻¹Σ_i|Y_i|", "M_ij", "n_j", "Σ_j[n_j⁻¹Σ_i M_ij ℓ_ij]", "λ_AB", "B_prev", "XᵀY_prev", "β_x", "W_next=prox_{ηα}(…)", "mean_j RMSE_j/s_j".
   - SVG labels: the chain anatomy prints "w_A,x", "c_B,A" and "c_C,A"; the reduced-rank figures print "Z_rank" and "W_rank". The lab control is named "Pair interaction λ_AB".

   Fix: render these through the `Math` component (the file already imports `InlineMath`), or write Unicode subscripts/italic HTML (`w<sub>A,x</sub>`). In SVG, use `<tspan baseline-shift="sub">`.
3. **[E] Labels overlap other labels and lines in the chain anatomy.** In both the training and the serving panels:
   - "× c_C,A" is written over "X: d original features";
   - "× c_B,A" sits on "X · weights w_C,x";
   - the "hat A" and "hat B" labels have the served-port wire running through them.

   Fix: give the weight labels their own row above the wire and set the port labels below the circles.
4. **[D] Practice answers are reachable in labs or printed in the body.**
   - **C** (counts [4,1,2,3]): the connected joint-count editor ("Selected joint count", 0–50) reaches exactly that law. It prints the marginal action, the MAP, and both greedy paths, which are the solution.
   - **E** (mixture share .25, rates .1/.9): the context lab's share slider (step .05) reaches .25 with the default rates. It prints the pooled joint .21, marginal .3 and P(B=1|A=1)=.7.
   - **G** (p=.2, c=4): this is the weighting lab's *default* state, and the body sentence "Original p=0.2 has odds 0.25. Weight c=4 gives odds 1, hence q=0.5" states the answer.
   - **I** (energy ÷10): the shared-split lab's continuous divisor (0.1–1000) reaches 10 and prints the winning cut and its totals.
   - **J** (row (−3,4), λ=1): the feature-row lab's U0, U1 and λ controls (steps .5/.5/.25) reach it exactly and print G=(−2.4,3.2) and S=(−2,3).

   Fix: move each task's inputs outside the lab's reachable set (for example share .3 with rates .2/.7, p=.15 with c=3, divisor 20, row (−1.5, 2.2) with λ=.8), or change the lab defaults and ranges. Remove the p=.2/c=4 sentence or change the task.

## Diagram and illustration gaps

No core concept lacks a drawing. Each mechanism named in the summary has its own picture, placed before its walkthrough.

The gap is presentation (finding 1): the drawings exist but cannot be seen whole. The canonical pictures to make visible without panning first are:
- the chain anatomy;
- the probability tree / MAP comparison;
- the observation-mask gate;
- the RAkEL coverage figure.

## Minor findings

1. **[E] Mid-word breaking is enabled.** `multilabel-reading-flow.css:12–14` sets `overflow-wrap:anywhere` on every `p`, `figcaption`, `li` and `legend`. The skill forbids this because it allows mid-word breaks. Prefer `overflow-wrap:break-word` and let long code tokens break only when they cannot fit.
2. **[C] Topic-owned heading overrides.** `multilabel-reading-flow.css:15–20` forces `h2{1.375rem !important}` and `h3{1.25rem !important}`, overriding the shared reader's heading scale. This is topic-owned styling against the common reader.
3. **[B] Spacing typo.** "The safe step .5 is at most1/L=1" (section 13 hand-update readout).
4. **[E] SVG text outside its own drawing.** "bias input 1 → −0.5" (head anatomy), "Original-input bypass weights are zero…", "Independent within context; the mixture need not factorize" and "Identity follows the wire…" extend outside their SVG bounds. These are sentence-length strings inside SVG; move them to captions.
5. **[D] Practice F is close to the body example.** Its tie-at-.8 setup ("scores [.8,.8,.2]") mirrors the body's six-row tie demonstration ("A cutoff just above .8 excludes both equal .8 scores together"). The numbers differ, but the decisive phrase is pre-answered.

## Verified clean

- **Python -B recomputation:**
  - micro/macro/samples F1 .769231/.766667/.75;
  - micro/macro Jaccard .625/.666667;
  - LRAP .583333, ranking loss .5 and coverage 3 for scores (.8,.8,.3,.1);
  - Hamming risks .55/.4/.6/.45;
  - mixture joint .41 and conditional .82;
  - practice E (.21) and practice B's counts.
- **Correctness of the conditions:** the masked-loss weighting caveat (a mask does not correct selection), GFM needing cardinality moments rather than marginals, chain-rule factorization not implying causation, the context-mixture association, the linear-chain cancellation premises and the ridge caveat, and C=1/(n_jλ) per supported column.
- **Reading flow:** questions and leads precede each figure, and no figure has card chrome (`.mlf-figure` has no border or background). Colour roles are declared and kept: amber/blue/violet for A/B/C, with hatched cells for unknown.
- **Rendering:** no page-level overflow at any width. No console errors. The "null" and "undefined" hits are either the JSON of recorded hyperparameters (`"max_depth":null`) or the mathematical word.
- **JSX:** `node scripts/find-jsx-comma-text.mjs` on the topic and its 27 component files reported nothing.
- **Code:** scratch and library routes are paired throughout (Newton heads versus LogisticRegression, ClassifierChain, MultiOutputRegressor, NearestNeighbors for ML-kNN, and so on), with recorded outputs.
- **Shared items excluded per brief:** shared code blocks; `neural-table-scroll` LessonTable stacking.

## Corrections

Author fix, 2026-11-28, on the working tree above (not an independent review). Built to a private dist and served on its own port. Checked with an Edge profile whose real default font is 32 px (computed `html` 32px) at 1280×1000, 768×1000 and 390×1000. Evidence is in this folder: `fix-scan.json` (per-drawing scan at all three widths), `fix-sweep-390.json` (402 lab states at 390: every range control at minimum, midpoint and maximum through its exact-value box, and every select option), `practice-leak-check.json` with its script `practice_leak_check.py`, and the screenshots `fix-chain-anatomy-1280.png`, `fix-chain-anatomy-390.png`, `fix-reduced-rank-1280.png` and `fix-practice-G-768.png` (rendered practice solution).

### Material findings

1. **Drawings scroll sideways.** Fixed for all 86 drawing instances.
   - `MultiLabelCanvas` (in `MultiLabelReadingFlowControls.jsx`) no longer sits in a scroll box. Every drawing is sized to the column (`max-width: 100%`).
   - The canvas measures its own marks in a hidden copy of the drawing on every render, so lab states are re-measured. If shrinking the whole drawing to the column would put any label (including subscripts) under 12 CSS px, it is redrawn as stacked bands, read top to bottom.
   - Band edges fall in empty columns of the drawing, never through a label, node or box. Fourteen dense drawings now carry hand-placed band edges or band rectangles (`cuts` / `bands` props) so that each band is one stage, for example:
     - chain anatomy: inputs and ports → Σ and logit → σ and output;
     - the reduced-rank and OLS matrix figures: one matrix per band;
     - the context mixture: low grid, high grid, then the pooled grid.
   - Sentence-length SVG text is no longer drawn. It is read as HTML, in one of two ways:
     - about 30 strings were moved into the figure's prose by hand (energies, provenance notes, "left/right" legends, the head-anatomy bias line);
     - any remaining line wider than a band becomes an HTML note above or below the drawing.
   - Result:
     - the page prints "Pan horizontally … drawing" 0 times (it was 83);
     - no drawing has a label cut by a band edge or by the drawing edge at 1280, 768 or 390 (`fix-scan.json`);
     - the smallest drawing label is 12.1 px at 390, 12.3 px at 768 and 12.5 px at 1280; bands of one drawing share a single scale;
     - no page-level overflow.
   - The only remaining "Pan horizontally" cues belong to wide topic tables (`mlf-table-scroll`: 52 at 1280, 60 at 390). The review did not raise these; they are recorded as open below.
2. **Raw notation.**
   - A topic-owned notation walker renders `x_j`, `x_ij` and `x_{…}` as real subscripts: `<sub>` in HTML, and a shifted `<tspan>` of at least 16 px in SVG. It covers prose (a local `Prose` wrapper in the topic entry), figures, tables, readouts and control legends. Code, options and lowercase identifiers such as `zero_division` are left as written.
   - Split JSX labels were rewritten as single strings. These include `w_{A,x}`, `c_{C,A}`, `b_A`, `z_A`, `C_A`, `W_A` and `s_A`.
   - The served-port labels `hat A` and `OR_hat` became `ŷ_A` and "pred. OR".
   - Several identifiers were put in `<code>`: `zero_division=0`, `chain_method='predict'`, `order_`, `classes_` and `root_mean_squared_error`.
   - The `observed_value` formula was reworded.
   - The rendered-text scan now finds only:
     - set braces;
     - file names;
     - the recorded JSON hyperparameters the review accepted;
     - the SVG feature label `sign_in`, which is the feature's literal name.
3. **Chain anatomy overlaps.**
   - Ports are 109 apart. The weight label `× c_{s,id}` sits to the right of each port circle, and the port name (`y_A` in training, `ŷ_A` in serving) sits beneath it.
   - Served wires enter each port from below, clear of both labels, and the serving lanes moved right of the output labels.
   - The scan finds no label crossed by a line and no label overlap in either panel at any width (screenshots `fix-chain-anatomy-1280.png`, `fix-chain-anatomy-390.png`).
4. **Practice answers reachable.** Each task was rewritten with new numbers and a new object. Hints and solutions were recomputed, and `practice_leak_check.py` reports no failures.
   - **C:** a router law with masses .385/.065/.255/.295. It needs counts 77:13:51:59, so it is outside the 0–50 count editor. The answers are: marginal 10, mode 00, greedy AB 11, greedy BA 00, Hamming answer 10, subset answer 00.
   - **E:** unequal per-label rates inside each context, which the context lab cannot represent because it uses one rate for both labels. The answers are P(A)=.40, P(B)=.50, joint .26, P(B|A)=.65 and covariance .06.
   - **G:** weights 6 and 2, an observed q=.6, and costs 3/2. The task inverts a weight ratio and applies a cost decision; the lab prints neither. The answers are p=1/3, cutoff .4, decide 0, and treating q as p reverses the decision. The default lab state and the body example (p=.2, c=4) no longer answer any task.
   - **I:** a five-row Wh→kWh task. Both partition labs hold four rows. The raw winner is 2.5; the kWh winner is 1.5.
   - **J:** a three-output row (2,−1,2) with λ=1.2. The feature-row lab has two outputs. Grouped gives (1.2,−.6,1.2); separate gives (.8,0,.8).

### Diagram gaps

The four canonical pictures are visible whole without panning at every width:
- the chain anatomy;
- the probability tree and MAP comparison;
- the observation-mask gate;
- the RAkEL coverage figure.

### Minor findings

1. `overflow-wrap: anywhere` was replaced by `break-word`.
2. The `h2`/`h3 !important` overrides were removed.
3. "at most1/L" now reads "at most 1/L".
4. The SVG sentences outside their bounds were moved to HTML: the bias line (the head pullback was redrawn at 720 wide), the bypass-weight note, the mixture note and the identity note. Drawings also crop to their measured marks.
5. Practice F now uses a three-way tie and asks for the best cutoff. Its answer, the lowest cutoff predicting everything, is not stated in the body.

Other label and line defects found by the new stroke check were also fixed:
- the D01 "one input row" label;
- the D04 vocabulary labels;
- the D08 point labels;
- the D11 weight labels;
- the D19 formula;
- the D24 edge labels;
- the D25 Σ wires;
- the D26 split label;
- the D33 constructor group names;
- the D37 kernel labels;
- the D45 μ wire;
- the D49 norm/factor rows;
- the D51 matrix titles;
- the D59 observe wire;
- the role labels on the energy error bars, which now have a halo;
- the restricted-chain corner labels.

### Still open

- Three drawings still register as "line under label" in the geometric scan, and all three are intentional:
  - in the RAkEL witness (D33), wires end under the opaque bit circles, which are painted over them;
  - in the C⇒A cube (D40/D41), illegal vertices are deliberately struck through.
- Wide topic tables still scroll inside their own region at 1280, 768 and 390. Stacking them is a separate table task.
- Lab-extreme states with a line touching a label, from the 402-state sweep:
  - D48 G/S markers when z or λ is at an end of its range;
  - D53 "residual" at z1=−2;
  - D18 "÷2" in the macro view;
  - one D59 cell label at ρ=−0.9, cut at the band edge.

  These are cosmetic. The default and intermediate states are clean.
- The NeuralTable 14 px inline-code issue is the known shared follow-up and was not touched.
- Both are author checks, not an independent review: the scan and sweep scripts are in the fixer's scratchpad, and only their JSON results are kept here.

## Closure

Closure review, 2026-11-28, by an independent closure reviewer (not the original reviewer, and not the fixer), against http://localhost:4799 (dist-review8, built 11:37; the last source edit was at 09:31).

**Verdict: NOT CLOSED.** One material item remains: the topic tables still scroll sideways. Everything else is closed or minor.

### Method

- **Browser.** Edge persistent profile with a real 32 px default font; computed `html` was 32 px at 1280×900, 768×1024 and 390×844.
- **Rendered-page scan** (`stats.cjs`). No page overflow at any width. No console errors.
- **Narrow bar** (`minfont3.cjs`). The smallest drawing label is 12.1 px at 390, 12.3 px at 768 and 12.5 px at 1280. Nothing is under 12 px.
- **Text past the viewport** (`textwide2.cjs`, 390, disclosures open): none.
- **Band check** (`bandcheck.cjs`, my own, on visible SVG bands only, at all three widths): 0 labels cut by a band edge, across 86 visible drawings including the hand-cut dense ones.
- **Lab sweep** (`lightsweep.cjs`, 390): 68 roots and 874 states, covering every select option, every range at both ends and every button.
- **Close-ups at 1280:** chain anatomy (D20), D09, D37, D51, D53 and D63. **At 390:** D21, D25, and D55 at its defaults and at L = 50.
- **Practice.** I read every solution and recomputed C, E, G, I and J by hand. `practice_leak_check.py` re-run: failures none. My own phrase scan of the rendered body found only unrelated coincidental digit runs inside recorded numeric arrays.
- **JSX.** `find-jsx-comma-text.mjs` is clean.

### Closed

1. **Drawings scroll sideways.** Closed: no `mlf-canvas` region scrolls at any width, and the "Pan horizontally … drawing" cue is gone.
   - The band layout keeps one scale per drawing, and no band edge cuts a label, node or box.
   - **Chain anatomy** (`closure-chain-anatomy-bands-and-table-scroll-1280-32px.png`). It reads as stacked stage bands. The weight labels `× c<sub>B,A</sub>` sit above the port names `y<sub>A</sub>`/`ŷ<sub>A</sub>`. The bounding boxes meet within about 2 px (bandcheck) but do not visibly overlap, and no wire crosses a label.
2. **Raw notation.** Closed. In rendered text, `_` appears only in code identifiers, file names and recorded JSON hyperparameters. Braces appear only as set notation. SVG and readout subscripts render.
3. **Chain anatomy overlaps.** Closed (see 1).
4. **Practice leaks.** Closed. My recomputations agree:
   - **C:** marginals .55/.36, action 10, mode 00, greedy AB 11 (.536), greedy BA 00 (.398), Hamming 10 (.405), subset 00 (.615).
   - **E:** .40, .50, .26, .65, covariance .06.
   - **G:** odds 1.5/3, p = 1/3, cutoff .4, decision 0.
   - **I:** SSE 3/0/8/3/4 and 3600/2400/0/2700. The raw winner is 2.5 and the kWh winner is 1.5.
   - **J:** norm 3, (1.2, −.6, 1.2) and (.8, 0, .8).
   - **F:** 2/3, 2/5, 0.

   None of these is reachable in a lab: the count editor is capped at 50, the context lab uses a single rate, the partition labs hold four rows and the feature-row lab has two outputs.

Diagram gaps and minors 1–5 are closed.

### Open items judged

- **D33, D40/D41 by design.** Acceptable. Wires ending under opaque bit circles, and struck-through illegal vertices, are deliberate encodings.
- **Lab-extreme collisions** (D48, D53, D18, D59). Minor. They are cosmetic, appear only at extreme values, and the default and intermediate states are clean. They should still be fixed: offset the G/S labels, move "residual" and "÷2", and re-cut the D59 band.
- **New minor: D55 at L = 50.** The HTML note "2ᴸ=1125899906842624 occupied categories ≤min(n,2ᴸ)=100" is clipped at the column edge at 390 (`closure-d55-L50-note-clipped-390-32px.png`). Fix: format the number as 2⁵⁰ ≈ 1.13 × 10¹⁵, or allow breaking.
- **The sweep's "undefined" literals** are explanatory text ("undefined: A=1 has zero mass", "undefined empty-set score"). Acceptable.

### Remaining material item

**Topic tables still scroll sideways.** The `mlf-table-scroll` region (`MultiLabelReadingFlowControls.jsx:123`) scrolls in 52 tables at 1280, 55 at 768 and 60 at 390, up to 4886 px wide. Columns are hidden at desktop width; for example, the chain restore table's "Stage …" column is cut at 1280.

This is topic-owned, and the closure brief counts tables scrolling sideways as a defect. The KNN and GBT fixes treated the same issue as material.

Fix: render these tables through the shared `LessonTable` (or a wrapping or card fallback, as done for GBT/KNN) so no topic table scrolls at any width.

### Evidence

Scratch output is in `scratchpad/closure/mlm/`:
- `cap/report.json`;
- `minfont.txt` and `textwide.txt`;
- `bandcheck.json`;
- `sweep.out` and `sweep/sweep-390.json`;
- `shots/` and `idx/`.

Two screenshots are kept in this folder.

### Corrections (closure round 2)

Author fix, 2026-11-28. Rebuilt to a private dist on port 7002, with an Edge profile whose real default font is 32 px, at 1280×1000, 768×1000 and 390×1000. Evidence in this folder:
- `fix2-tables.json` (every table and the drawing-to-controls gaps);
- `fix2-scan.json`;
- `fix2-sweep.json` (the full 402-state sweep at 390, plus a sweep of D48, D53, D18, D59 and D55 at all three widths after the last edit);
- the screenshots `fix2-restore-table-1280.png` and `fix2-stacked-table-390.png`.

**Topic tables no longer scroll.** `MultiLabelTable` in `MultiLabelReadingFlowControls.jsx` no longer uses a scroll region, and neither do the two hand-built grids.
- **Wrapping and cards.** Cells wrap at full column width. After layout, and again whenever the column width changes, the table compares its natural width with the column. If it is still wider, every row becomes a labelled card ("header: value"). Each cell's header label is written in from the table's own header row, and the header row stays available to screen readers.
- **Long tables.** Record tables with more than 10 rows show the first 6. Below them, a sentence gives the full count ("Showing the first 6 of N rows") next to a "Show all N rows" button.
- **Converted tables.** The prediction-editor grid (D07) and the observation-mask grid (D06) are now fitted tables. The three `NeuralTable` uses in the topic entry now use a topic-owned `TopicTable`, which renders through `MultiLabelTable`.
- **Results across 63 tables:**
  - no table is wider than its column at 1280, 768 or 390;
  - 36, 40 and 63 tables read as cards at the three widths, and 11 long tables show excerpts;
  - no "Pan horizontally" cue remains;
  - the chain restore table shows its "Read from stage" and "Stage prefix" columns whole at 1280;
  - the only remaining horizontal scroll regions are the two shared `lesson-code` blocks.
- **Drawing-to-controls gap.** In nine figures a table sat between the drawing and its controls: D08, D10, D11, D21, D23, D25, D25a, D26 and D28. Those tables now follow the readout. Every figure's drawing-to-controls gap is now under one screen at every width; the largest are 0.88, 0.49 and 0.49 screens at 390, 768 and 1280.

**Minors.**
- **D48:** coinciding points share one label ("G = S", "Z = G = S"). The G label moves above its point when the point lies on the horizontal axis, and the labels have a dark halo.
- **D53 "residual"** and **D18 "÷2":** both have a halo.
- **D59:** the B matrix moved right, with band edges at 412 and 750 so that no band cuts a cell.
- **D55:** 2ᴸ is exact up to L=20, then written as a power. At L=50 it reads "2⁵⁰ ≈ 1.13 × 10¹⁵", and no text extends past the column at 390.
- The targeted sweep of D48, D53, D18, D59 and D55 (36 states per width) finds 0 issues at 390, 768 and 1280. The full sweep's only remaining flags are the intentional D33/D40/D41 encodings accepted in Closure.

**Still open.** Only those accepted D33/D40/D41 encodings, plus the shared `lesson-code` block scrolling, which is out of topic scope.

`ledger-row-proposal.json` was regenerated with fresh hashes. It stays at revision 5, with the same record, `previousRevisions` and next action.

## Closure recheck (2026-11-28)

Recheck of "Corrections (closure round 2)" against http://localhost:4799 (dist-review10, built 12:42). Edge persistent profile with a real 32 px default font at 1280×900, 768×1024 and 390×844.

**Verdict: ACCEPT.** The material table item is closed, and no regressions were found.

- **Tables.**
  - All 63 topic tables fit their column at 1280, 768 and 390; `gap.cjs` counts 0 tables wider than their container.
  - No non-code element scrolls sideways at any width. The only scrollers are the shared `lesson-code` `PRE` blocks.
  - All 11 "Show all N rows" excerpts expand cleanly at every width. After expansion there are still no table scrollers and no page overflow.
  - The chain restore table shows "Read from stage" and "Stage prefix" whole at 1280.
- **Controls near drawings.** Close-ups of D20, D49 and D64 at 1280 confirm that controls follow directly after the drawing's last band and its readout or table, well within one screen.
  - My first automated gap measure overstated the gaps because it counted only part of each drawing's bands. I used the close-ups instead.
  - **Observation (not blocking):** D64's 16-feature assembly restacks into about 10 screens of bands at 1280. Its controls follow the last band, but the input row and controls cannot be seen together. Consider cropping to the non-zero features, or a compact summary band.
- **Minors.**
  - **D55 at L = 50** now reads "2ᴸ = 2⁵⁰ ≈ 1.13 × 10¹⁵" inside the column at 390 (`recheck-d55-L50-390-32px.png`).
  - The full 390 sweep covers 68 roots and 883 states. It shows no element outside a figure, no table scroll and no new SVG overlap compared with the previous closure sweep; 3 earlier overlap flags have gone.
  - That sweep covers D48, D53, D18 and D59 at their range ends. The only literals are the intended explanatory "undefined"/"null" text.
- **Drawings regression.** The visible-band check (`bandcheck.cjs`) at all three widths finds 0 labels cut by a band edge. Its overlap and stroke flags are identical to the accepted closure state (title/header near-touches and the accepted D33/D40/D41 encodings). The smallest label is 12.1 px at 390.
- **Practice regression.** `practice_leak_check.py` reports failures none, and `find-jsx-comma-text.mjs` is clean.
- **Evidence:** `scratchpad/closure/mlm/r2/` (`gap.out`, `stats.out`, `bandcheck.json`, `sweep/`), `gap.json` and `r2shots/`.
