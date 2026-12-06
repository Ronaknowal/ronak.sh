# Dropout, DropPath & Stochastic Depth — skill-conformance review

Reviewed: 2026-12-03, source as of commit 3f426dcd plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed (all unmodified since 2026-10-04):
- `src/learn/data/topics/dropout-droppath-stochastic-depth.jsx` (2026-10-04 13:53);
- `src/learn/components/lesson-labs/` `DropoutLabs.jsx`, `DropoutStructureFigures.jsx` (10-04 13:51), `DropoutNoiseIntuition.jsx` (10-03), `NeuralLessonElements.jsx` (09-24), `LessonElements.jsx` (11-27);
- `public/learn-assets/dropout-droppath-stochastic-depth/` (`dropout-experiments.py`, `dropout-library-checks.py`, `calculated-inputs.json`, `data-provenance.md`, `digits-400.csv`; all 09-24).

Build checked: `dist-review11` on http://localhost:4798. `index.html` is dated 2026-11-28 13:04; every topic source is older, so the rendered page is the current source and the source was judged as rendered.

Ledger: revision 6, content and implementation complete 2026-10-04; record `docs/teaching/deep-learning-beginner/dropout-droppath-stochastic-depth/reading-flow-revision.md` with `reading-flow-review.md` and its closure (three moderate and twelve minor findings closed). `scope.json`: "current-but-pre-skill-update". **One unfinished item is recorded:** the closure marks F-B4 "partly closed" (§7 discusses misclassified source 299 but the MC lab cannot show it; "revisit when the experiment evidence is next regenerated"), and `docs/teaching/deep-learning-beginner/reading-flow.md` "Remaining findings" still lists "Dropout: §7's source-299 digit needs a rerun of the measurement program". The record's "Open concerns" (SVG text does not grow; the §6 plot uses a legend instead of direct labels) are still visible (finding 5). No redesign is planned.

Classification: **targeted fixes, not a whole reading-flow rework.** §1–§4's network, gradient, thinned-network, geometry and branch drawings are real anatomy and follow the vocabulary. The repairs are: redraw three core figures that are still formatted text (expectation, ReLU fork, variance shift and the BatchNorm mode lab), recompose the stochastic-depth lab so its controls sit within a screen of its blocks, fix the measured-runs plot, replace leaked practice tasks and remove revision language.

Programme reruns (Python 3.12.8, NumPy 2.4.4, scikit-learn 1.7.2, torch 2.6.0+cu124, torchvision 0.21.0; nothing installed; the page names Python 3.12.14, PyTorch 2.14.0 CPU, NumPy 2.3.5, scikit-learn 1.9.1):
- Library snippet (§ "Use the mask contract", four scopes with `stochastic_depth`): runs, all `assert_close` pass. No output is shown on the page, so nothing to compare.
- `dropout-library-checks.py`: runs, `"passed": true`; locked-feature output `[[2,0],[6,0]]` and gradient `[[2,0],[2,0]]` equal the "Independent modification" solution. No output shown on the page.
- `dropout-experiments.py`: runs (126 s). Its stdout is not shown on the page; its written `calculated-inputs.json` feeds the tables and labs. **Only the unmasked baselines reproduce here** (MLP seed 1 CE 0.088034 / 118, residual 0.136714 / 117, MLP seed 2 0.071144). Every masked configuration differs because torch 2.6's dropout random stream differs from 2.14's: e.g. seed-1 element 0.2 gives 0.078873 / 118 here against the page's 0.090138 / 118, element 0.5 gives 0.092866 / 117 against 0.111671 / 116, residual row 0.2 gives 0.155672 / 116 against 0.150095 / 117. The written JSON differs from the published one in 6,159 numbers plus the four version strings. Nothing on the page is hand-written stdout; the masked results simply cannot be verified in this environment (they would need torch 2.14). Note for the author: here element 0.2 *improves* seed-1 validation CE, so §6's "masking is not clearly needed" depends on the mask stream; the page's narrow wording survives, but say that the masked results are sensitive to the random draw.
- No shown programme output on this page is hand-written or re-serialised.

Recomputed with Python -B (all correct): the four mask probabilities at p = 0.25 (0.0625, 0.1875, 0.1875, 0.5625), variances [1/3, 4/3], bug mean [0.5625, 1.125], mask losses 0.5/4.5/0.5/0.5 (mean 1.5), BatchNorm variance 6 vs unbiased 8 and evaluation ±0.353553, MC values ≈[−0.707, 0, −0.707, 1.414], LayerNorm reversal, E[A] = 2.75 and 3, practice 6 (rates 0…0.4, 4.8), practice 2 (output −2, gradient [0,4], weights [0.5,0.6], new loss 0.72), entropies ln 2 = 0.693147, 0.325083 and D = 0.368064. Script: `scratchpad/review/dl0811/recompute.py` (output `recompute.out`).

Evidence: `scratchpad/review/dl0811/drop/` (`cap/` screenshots and `report-*.json` at 1280/390/768 with a real 32 px default font, html font-size confirmed 32px; `scan.json`, `runall.out` with minfont and labelcheck), `scratchpad/review/dl0811/run/drop/` (stdout/stderr of every programme and snippet). Screenshots in this folder: `variance-shift-text-boxes-1280-32px.png`, `depth-lab-controls-3100px-below-1280-32px.png`, `measured-runs-legend-overlap-1280-32px.png`.

## Material findings

1. [D] **Practice answers and setup are printed or reachable before the practice.**
   - **Practice 3 (mask axes for [N,T,D]):** the "Independent modification" just before §6 asks for "a `locked_features` case for a sequence `[N,T,D]`, with independent bits shaped `[N,1,D]`" — the whole answer ([3,1,4]) with the same wording ("hide a feature consistently over all time positions").
   - **Practice 4 (no_grad + BatchNorm):** §5 says `no_grad()` "does not turn dropout off or stop BatchNorm running-statistic updates", the mode lab has a "Training inside no_grad" situation whose readout states the buffers are written, and the prose after it says "which is the trap in practice 4"; §7 then gives the MC repair ("selectively enable its dropout modules, and keep BatchNorm in evaluation mode").
   - **Practice 7 (confident wrong MC passes):** §7 states "A stable wrong answer can also have low disagreement."
   - **Practice 1 (scaling bug):** the expectation lab at p = 0.25 with "multiplied by q (a bug)" shows the 0.75 × 0.75 = 0.5625 factor, and the prose says "That is the bug practice 1 asks you to repair".
   - **Practice 5 (gap versus validation loss):** §6's Investigate paragraph asks "why a smaller training–validation gap alone does not decide the winner", the practice's conclusion.
   - Fix: replace with transfer cases the page does not settle, e.g. practice 3 on an [N,C,H,W] tensor where one bit must cover a whole row of a channel; practice 4 on a model with a GroupNorm and a stateful EMA teacher; practice 7 on two classes where passes disagree but the mean is confidently right; practice 1 with an evaluation-time multiplication; practice 5 with three models where the smallest gap also has the best validation loss. Remove "the bug practice 1 asks you to repair" and "the trap in practice 4".
2. [C] **Three core ideas are shown as formatted text, not drawings** (failure mode 15). `DropoutExpectationLab` is four text rows "Mask [0,1] / h̃ = [0,4] / probability bar"; `ReluForkFigure` is a four-row table; `VarianceShiftFigure` and `DropoutModeLab` are columns of sentence boxes joined by ↓ ("dropout × m/q · each value dropped to 0 or kept and doubled", "BatchNorm · divides by the stored noisy spread"). The averaging argument, Jensen's gap and the variance shift are never seen on axes. Evidence: `variance-shift-text-boxes-1280-32px.png`, `cap/w1280-09…`, `w1280-10…`, `w1280-16…`. Fix: diagram gaps 1–3.
3. [C/E] **The stochastic-depth lab's controls are three screens below its blocks.** At 1280 px with 32 px text the lab is one stacked column 3,105 px tall (3,566 px at 390): H₀, four block cards, Output, then the readout, the p_max slider and the schedule choice. Moving p_max changes every block's rate label from 2,900 px away. The BatchNorm mode lab (1,167 / 1,901 px) and the MC lab (1,284 / 1,631 px) also put their only controls more than a screen below the first element they change. Evidence: `depth-lab-controls-3100px-below-1280-32px.png`, `scan.json`. Fix: draw the four blocks as one horizontal residual chain (H₀ → ⊕ → ⊕ → ⊕ → ⊕ with skip rails, rate under each branch) that fits one screen, wrapping to two rows of two at 390; put the slider and schedule directly under it. In the mode lab show one situation at a time beside a persistent buffer store.
4. [E] **Tables scroll sideways at 390 px.** The mask-shape table (360/350), the measured-lab results table (400/350) and the seed-1 final-results table (400/350). Fix: two-column card layout below 40 em, or drop the redundant "Family" column and abbreviate "Mask configuration".
5. [C] **The measured-runs plot breaks the plot vocabulary and cannot show its point.** Four series (baseline/variant × train/validation) are named only in a separate legend; white and amber curves overlap almost everywhere after step 25; the y axis has only 0 and 1.25; axis titles are 13 px. This is the record's own open concern. Evidence: `measured-runs-legend-overlap-1280-32px.png`. Fix: label each curve at its end, use a log loss axis (as the Convolution lesson's runs plot does) so 0.088 and 0.090 separate, and drop the training pair to a toggle.
6. [E] **A line runs through a weight label in every state.** In the §1 network and gradient drawings the dashed m₂ → ŷ arrow crosses "×−0.5" at all mask/mode states (labelcheck at 390 and 1280); at 1280 the gradient drawing's "−12" label is crossed for mask [0,1]. Fix: move the weight label beside the arrow's midpoint on the side away from the stroke, with a background pad.
7. [B] **Revision and author words attached to programmes, runs, files and outputs.** Page: "The recorded run used Python 3.12.14…", "from the same recorded runs", "all nine recorded configurations", lab title "Recorded loss, baseline against the selected…", readouts "in this recorded run", "recorded passes"; "the supplied implementation explicitly returns zeros"; "The supplied `mc_measure` function"; "`fixtures` keeps masks fixed"; "Record the installed version when executing this newly prepared example"; "Our state probe verifies". Files: `dropout-experiments.py` defines `fixtures()`; the `dropout-library-checks.py` docstring says "The website's retained verification uses PyTorch 2.14"; the linked `data-provenance.md` opens "Research/write packet originally prepared 2026-09-12 … checks and visual closure remain pending at this author checkpoint" and has sections "Original content-first retention checkpoint" and "Implementation author checkpoint … matched the retained record exactly". Fix: describe the subject ("Results after 400 updates", "the program returns zeros", "the `mc_measure` function", "the check below confirms"), rename `fixtures()` (e.g. `worked_examples()`), and rewrite the provenance file for learners (data source, split, what each file contains).
8. [A] **The §7 example the text relies on cannot be inspected (recorded unfinished item).** The prose describes misclassified source 299 (entropy 1.216163, disagreement 0.493401), but the lab offers only three correctly classified, low-disagreement digits. A reader cannot see the case that motivates disagreement. Fix: rerun the measurement with source 299 among the saved specimens (the record's own plan), or drop the 299 numbers and choose a saved specimen that shows high disagreement.

9. [E] **Raw underscore subscripts in lab text.** The stochastic-depth lab's slider is labelled "Last block's drop rate p_max" and its schedule button reads "p_l = p_max · l / L", while the prose writes p_max and p_l as typeset subscripts. Fix: use Unicode or styled subscripts ("p_max" → "pₘₐₓ" or `<sub>`), matching the equations.

## Diagram and illustration gaps

1. **Why divide by q (§2)** — currently four text rows with probability bars. Proposed drawing: the (h̃₁, h̃₂) plane with the four outcomes (0,0), (0,4), (2,0), (2,4) as violet dots sized by probability, the unmasked h = (1,2) as a white-outlined cross at the probability-weighted mean, and the "multiplied by q" bug drawn as a second, shrunken set whose mean cross lands at (0.5625, 1.125) at p = 0.25. The p slider moves dot sizes and positions together.
2. **Preserved means but not preserved ReLU outputs (§2)** — currently a table. Proposed drawing: the ReLU curve with the four masked sums −2, 0, 0, 2 marked on the x-axis (each p = 0.25) and their images 0, 0, 0, 2 on the y-axis; mark E[Z] = 0 → ReLU = 0 and E[ReLU(Z)] = 0.5 as two labelled ticks so the gap is visible.
3. **Variance shift and BatchNorm's buffers (§5)** — currently sentence boxes. Proposed drawing: two dot plots on one axis: clean X at 1 and 3 (σ = 1) and masked X̃ at 0, 2, 6 with probabilities 0.5, 0.25, 0.25 (σ = √6), each with a ±σ bracket; then the BatchNorm buffer store (amber outline, "mean 2, variance 8") with a dashed write arrow from the training path and a read-only arrow to evaluation, mapping 1 and 3 to ±0.354 on an output axis marked ±1. The mode lab's three situations reuse this drawing, highlighting the write arrow only where buffers change.
4. **Stochastic-depth stack (§4)** — see finding 3: one horizontal chain of four residual blocks with skip rails and gated branches, dropped branches dashed and marked ×.

## Minor findings

1. [E] The MC lab's class bars print "0" for probabilities that are positive (softmax outputs are never exactly 0; e.g. digit 0 for source 251). Print "<0.0001".
2. [C] `LocalNoiseFigure` (§8, optional) is two text columns; a small drawing of two weight distributions feeding one N(0, 0.08) activation would carry it.
3. [E] SVG drawing labels in §1–§4 render at 12.7–14 px at 768 and 1280 while prose is 32 px (minfont): the drawings read as thumbnails at large text. Scale label size with root text.
4. [E] KaTeX displays and code blocks scroll sideways at 390 and 768 (known shared follow-up; not blocking).
5. [B] Links to PyTorch 2.14 documentation and "Torchvision 0.29" describe library versions newer than the local check (torch 2.6); statements match the cited documents but were not rerun at those versions.

## Verified clean

- No page overflow, no console errors, no raw `_`/`^`/TeX and no literal undefined/null/NaN/Infinity at 390/768/1280 with a 32 px default font (html font-size 32px confirmed).
- `node scripts/find-jsx-comma-text.mjs` reports nothing for the four topic files; the JSX run-on scan finds only attribute lines (no rendered run-ons).
- Every drawing label is ≥ 12 CSS px at 390 (minimum 12.0, the MC passes figure; most 16–32 px). No text clipped (`textclip` 0 at 390 and 768).
- Green on the page comes only from the shared "published"/"Mark as complete" chrome, not the lesson.
- §1 network and gradient drawings, the thinned-network panels, the geometry lab, the branch drawing and the DropBlock/DropConnect figures are real drawings in the module vocabulary (cyan inputs, amber weights, violet computed values, dashed × for dropped).
- Every practice solution was opened and read; all arithmetic is correct.
- No left/right wording for stacked panels (closure F-3 holds).


## Corrections

Fixed 2026-12-03 by the topic author (targeted fixes; structure and the §1–§4 anatomy drawings kept). Verified on a build of the working tree (`dist-fix-dl08`, port 7065) at 390, 768 and 1280 px with a real 32 px default font; evidence in `scratchpad/fix-dl08/` (`check-<width>.out`, `report-<width>.json`, `labelcheck-ind-<width>.out`, `ctrldist-<width>.out`, `lab-*.png`, `fig-*.png`, `prog/`). Every lab was swept over its full control grid (every slider step × every choice, block flips in the depth lab); page overflow 0, no console errors, no mid-word splits, no literal undefined/NaN at all three widths.

New and changed files: `DropoutDrawings.jsx` and `dropout-drawings.css` (new drawings, responsive table), `DropoutLabs.jsx`, `DropoutStructureFigures.jsx`, `DropoutNoiseIntuition.jsx`, the topic entry, `src/learn/data/dropout-mc-summaries.json` (new, generated by `make-mc-summaries.py` in this folder), `dropout-experiments.py`, `dropout-library-checks.py`, `data-provenance.md`. Planning records: `docs/teaching/deep-learning-beginner/reading-flow.md` and `.../dropout-droppath-stochastic-depth/reading-flow-review.md`.

### Material findings

1. **Practice leaks: fixed.** Practices 1, 3, 4, 5 and 7 have new setups and recomputed answers (Python -B). Checking every practice, not only the flagged ones, found two more whose answer numbers coincide with values the page shows, so they were changed as well:
   - P1 is now an evaluation-time bug: inverted dropout at p = 0.2, evaluation multiplies h = 5 by 0.8 → 4 instead of 5; training average 0.8 × 6.25 = 5.
   - P3 masks whole rows of each feature map in [4, 3, 6, 6]: [4, 3, 6, 1], 72 bits.
   - P4 is a student/teacher setup with dropout, GroupNorm and an EMA teacher updated inside validation: 2 − 0.99¹⁰ ≈ 1.095618.
   - P5 uses four hypothetical models where the smallest gap among A–C coincides with the best validation loss (B, 0.16/0.22), then D (0.40/0.41) shows the gap is not the criterion.
   - P2 (h̃ = [0, 4], output −2 also appear in the §1 network lab; loss 0.72 in §2) now uses h = [1, 3], w = [0.4, 0.1], mask [0, 1], learning rate 0.02: masked input [0, 6], output 0.6, loss 0.18, gradient [0, 3.6], new weights [0.4, 0.028], new output 0.168, loss 0.014112.
   - P6 (rates 0.08/0.24 appear elsewhere) now ends at 0.35: rates [0, 0.07, 0.14, 0.21, 0.28, 0.35], sum 1.05, expected active 4.95, 17.5% fewer contributions.
   - P7 is a correctly classified two-class input with positive disagreement: mean [0.205, 0.795], H(mean) 0.507256, mean entropy 0.278674, D 0.228582.
   - Removed "That is the bug practice 1 asks you to repair", "which is the trap in practice 4", and §6's "explain why a smaller training–validation gap alone does not decide the winner". The [N,1,D] "Independent modification" no longer answers a practice.
   - Leak check: `check.cjs` searches the body text before §9 and every reachable lab state (all controls, full grid; readouts, SVG text and aria labels) for the answer tokens (6.25, 1.095618, 0.507256, 0.278674, 0.228582, 0.167944, 0.610864, [4, 3, 6, 1], 72 bits, 0.795, teacher, moving-average, the P5 and P7 setups, and every P2 and P6 answer value), including drawing labels as body text: no answer value appears at 390, 768 or 1280. The only token hits are unrelated quantities that happen to share digits (an MC average entropy 0.0238, entropy 0.07, "Torchvision 0.21", the expectation slider at p = 0.35 — a P6 given, not an answer — and the depth gate "×1.05").
2. **Formatted text instead of drawings: fixed.**
   - `ExpectationPlane`: the four outcomes as violet dots in the (h̃₁, h̃₂) plane, area ∝ probability, a white ring at h = (1, 2) and a white cross at the probability-weighted mean; the "multiplied by q" set is drawn dashed and its cross falls short of the ring. The p slider now runs 0–0.5 so every state shares one scale (the p = 1 boundary stays in the prose).
   - `ReluForkDrawing`: the ReLU curve with the masked sums −2, 0, 0, 2 as sized dots on a Z row, dashed lines up to the curve, the outputs on the ReLU(Z) axis and a "mean 0.5" tick.
   - `VarianceShiftDrawing`: clean X (1, 3) and masked X̃ (0, 2, 6) as dot plots on one axis with ±σ brackets (σ = 1 and √6 ≈ 2.45).
   - `ModeDrawing` (the BatchNorm mode lab): batch cells → dropout gate → reaching cells (dropped cells dashed ×) → BatchNorm box with a separate stored-buffer box, a solid white write or read arrow only where it happens, and the outputs on an axis marked ±1.
3. **Stochastic-depth lab: fixed.** `DepthChain` draws one residual chain H₀ → four blocks (branch above the skip rail, F box, gate showing ×1/(1 − pₗ), ⊕ drawn as strokes, rate and state under each block) → output; two rows of two blocks in a narrow column. Blocks are keyboard-operable SVG buttons. Slider and schedule sit directly under it. Drawing height 373 px; the last control's top lies 713 px below the drawing's top at 390/32 px (one screen 844). The mode and MC labs likewise have their drawing directly above their controls (every lab's drawing-to-control gap is under one screen).
4. **Tables scroll at 390: fixed.** The two topic tables now use `DropoutTable` (cells wrap; below 34 rem each row becomes a labelled card); the third, the saved-fits final values, is now part of that lab's readout (finding 5). The seed-1 table merges Family and configuration into one column. No topic table or drawing scrolls at any width (only the shared code blocks).
5. **Measured-runs plot: fixed.** `MeasuredPlot` replaces `NeuralPlot`: log CE axis, square-root update axis, curves labelled at their ends with values (labels fanned with leaders when close), training curves behind a "Training curves" toggle, and a lower panel plotting variant − baseline validation CE at each checkpoint so a 0.002 difference is visible. Order is drawing, controls, readout; the former two-row final-values table is folded into the readout (validation CE, correct count and training CE for both runs) so every value the controls change sits within one screen of them.
6. **Line through "×−0.5": fixed.** Weight and gradient labels in the §1 network/gradient drawings and the thinned-network panels are placed beside the arrow midpoint, pushed along the normal until the text box clears the stroke. `check.cjs` finds no stroke through any label in any state (0 issues in every state at 390, 768 and 1280, in my full-grid check and in the independent closure labelcheck).
7. **Revision and author words: fixed.** Page: "recorded run/runs/configurations/passes", "supplied implementation/function/tensor/correction", "fixtures", "Record the installed version … newly prepared example", "Our state probe verifies" all rewritten to describe the subject; "retained"/"original" uses also reworded (DropBlock caption, Huang et al.'s schedule, Srivastava et al.'s paper). Programmes: `fixtures()` renamed `worked_examples()` (the excerpt boundary follows); the renamed programme's stdout and `calculated-inputs.json` are byte-identical to the reviewer's run of the old programme in the same environment (torch 2.6.0), so behaviour is unchanged. `dropout-library-checks.py` docstring reworded (string only; rerun passes, stdout identical). `data-provenance.md` rewritten for learners: files, data and licence, split, models, MC, worked examples, software versions and the version sensitivity of masked results. Rendered-text scan for recorded/supplied/fixture/retained/witness/accepted/state probe: none at any width.
8. **Source 299: fixed without a rerun.** The published `calculated-inputs.json` already holds every validation row's mean probabilities, standard deviation, entropy and disagreement. `MonteCarloSummaryFigure` draws source 299 (true 1, mean picks 6, D = 0.493401) beside source 251 (D = 0.020239): mean bars with ±1 SD whiskers, from `dropout-mc-summaries.json` (copied unchanged by `make-mc-summaries.py`). Per-pass draws were never saved for 299, so the T-prefix lab keeps its three digits and its lead says so. The unfinished item is closed in `reading-flow.md` and in a dated follow-up appended to `reading-flow-review.md`.
9. **Raw p_max / p_l: fixed.** Slider "Last block's drop rate pₘₐₓ"; schedule button "pₗ = pₘₐₓ · l / L"; block labels p₁…p₄.

**Programmes.** `dropout-experiments.py` was rerun here (Python 3.12.8, torch 2.6.0+cu124, NumPy 2.4.4, scikit-learn 1.7.2; 164 s). All nine unmasked baselines reproduce exactly; all 18 masked fits differ. I kept the published PyTorch 2.14 numbers and labelled them: §6 states the run's environment and that a PyTorch 2.6 rerun reproduces the baselines but not the masked results; after the cross-seed paragraph it quotes two real local values (seed-1 element 0.2: 0.078873 vs 0.090138; residual batch 0.2: 0.133029 vs baseline 0.136714, so both beat their baselines under 2.6) and says differences this small can change sign with the draw. The seed-1 table caption, the §7 MC paragraph and the MC summary caption name the PyTorch 2.14 run. No output was hand-edited. The library snippet was run here (passes; it now says it runs with PyTorch 2.6 / Torchvision 0.21). The BatchNorm no_grad claim was run (num_batches_tracked 1, running var 8, eval ±0.353553).

### Diagram gaps

1–3: closed by `ExpectationPlane`, `ReluForkDrawing`, `VarianceShiftDrawing` + `ModeDrawing` (finding 2). 4: closed by `DepthChain` (finding 3).

### Minor findings

1. MC bars print "<0.0001" for positive values below 10⁻⁴ (lab and summary figure): fixed.
2. `LocalNoiseFigure`: a drawing added above the two text panels (inputs 1 and 2, amber weight densities N(0.5, 0.04) and N(−0.25, 0.01), Σ, violet N(0, 0.08)): fixed.
3. SVG label size: the new drawings use 360–384-unit viewBoxes capped in rem (24–26 rem), so their labels grow with root text (≈ 14–30 px at 32 px root). The §1–§4 drawings kept their geometry; smallest label at 390/32 px is 12 px (≥ 12). Not further changed: those drawings were judged sound and the remaining gap is shared with the module.
4. KaTeX displays and code blocks still scroll sideways (shared components; not topic files).
5. PyTorch 2.14 / Torchvision 0.29 documentation links kept: the statements match those documents; the page now says which runs used 2.14 and that the snippet and library checks also pass with 2.6 / 0.21.

### Also fixed

- Rules appended to the brief after the first pass: both code blocks have learner-facing file names (`library-dropout-shapes.py`, `run-dropout-experiments.sh`) instead of the generated `<lesson>-example-NN`; the restored shared stylesheet's `overflow-wrap: anywhere` split words mid-word in the card tables and inline code, so the lesson root, table cells and inline code now use `break-word` (topic CSS); the BatchNorm buffer arrows use fixed-size heads and their "writes"/"reads" labels were moved off the heads (the checker now treats arrowheads as obstacles); the mask-geometry cells show the bit number as a small chip with a one-line key, so the four grids fit within a screen of the mask choice (measured from each control to every element it changes — drawings, readouts and tables — the largest gap is 830 px at 390 (screen 844) and 696 px at 1280 (screen 900); previously 1,350 px for the mask choice and 1,958 px for the saved-fits table). No programme computes or stores a practice answer; no TeX string has single-backslash damage or control bytes; no "older/newer" version wording.

- Missing spaces "p1", "p0.5", "p0 and p1" in the Independent modification and its solution → "p = 1" etc. KaTeX "[0,1/6,1/3,1/2]" now spaced.
- A regression of my own caught in the browser: removing the `NeuralTable` import also dropped `neural-lesson-elements.css`, which blanked every digit image; `DropoutLabs.jsx` now imports that stylesheet directly.
- Every lab has its question as a lead sentence in the prose before it.

## Closure

Closure review round 1, 2026-12-03, independent reviewer. **Verdict: not accepted — one material defect remains (geometry-lab control distance); everything else is closed.**

Build: `dist-review101` on http://localhost:4797 (build started 21:30:09 on 2026-12-03). Every topic source is older (latest: topic entry 21:01:48, `dropout-labs.css` 20:48, `DropoutLabs.jsx` 20:40; programmes and provenance 03:46–06:32). All checks used Edge with a real 32 px default font (html font-size 32px confirmed) on a direct load of the topic URL. Evidence: `scratchpad/closure/dl08/` (`page-<w>.out/json`, `sweep-<w>.out/json`, `labtext-<w>.txt`, `leak-body.out`, `leak-labs.out`, `ctrl-<w>.json`, `ctrl-390.out`, `ctrl-768-1280.out`, `tables.out`, `textclip.out`, `modezoom.out`, `probe.out`, `recompute.out`, `shots/`).

What was checked:
- **Practice answers recomputed (Python -B, `recompute.py`):** P1 6.25 / 5 / 4; P2 masked [0, 6], output 0.78, loss 0.3042, gradient [0, 4.68], weights [0.4, 0.0364], new output 0.2184, loss 0.0238493; P3 [4, 3, 6, 1], 72 bits; P4 2 − 0.99¹⁰ = 1.095618; P5 gaps 0.29/0.06/0.11/0.01; P6 rates 0…0.35 step 0.07, sum 1.05, 4.95 active, 17.5%; P7 mean [0.205, 0.795], H 0.507256, pass entropies 0.167944 / 0.610864, mean entropy 0.278674, D 0.228582. All correct. Every hint and solution opened and read.
- **Own leak check** of every practice (answer values and distinctive setup phrases) against the body text, SVG text and aria labels at default, and against all 1,082 reachable lab states at 390, 768 and 1280 (every slider step × every choice; every geometry bit in every mode; all 16 depth-block patterns at every pₘₐₓ step and both schedules; every measured-lab family/masking/seed/curve combination; every MC digit × T). Downloads (`dropout-experiments.py`, `dropout-library-checks.py`, `data-provenance.md`) read in full. No answer leaks. The accepted coincidences are unrelated and give nothing away: MC entropies 0.0238/0.07 and probabilities 0.21/0.99, "Torchvision 0.21", the expectation slider at p = 0.35 (a P6 given), the depth gate ×1.05 = 1/(1 − 0.05) (not a sum of rates), T = 72 on the MC slider, and the depth lab's four-block zero-first rates at pₘₐₓ = 0.35 (P6 needs six blocks). "Zero-first", GroupNorm-has-no-running-buffers and "no_grad does not turn dropout off" are taught concepts that P4/P6 transfer, not their answers. No programme computes a practice answer (`worked_examples()` covers §1–§5 quantities and lengths 1/4/12 at 0.2/0.5 only).
- **Findings 1–9 and diagram gaps 1–4:** closed as described in Corrections; drawings inspected at scale 2 with site chrome hidden (`shots/z-390-*`, `modezoom-*`). Expectation plane, ReLU fork, variance shift (σ = 1 and √6 brackets), BatchNorm mode drawing (training outputs −0.816/0/−0.816/1.633, buffers 0→2 and 1→8; evaluation ±0.354), depth chain, measured plot (residual batch 0.5: 0.1671 − 0.1367 = +0.0304 matches the table) and the MC summary (source 299: mean picks 6, H 1.216163, D 0.493401; source 251: H 0.061497, D 0.020239; both equal `calculated-inputs.json`) are correct.
- **BatchNorm arrows:** fixed-size heads; head-to-label distance (full text boxes) ≥ 2.5 px at 390 and ≥ 5 px at 1280 in all three situations; no glyph core touched. The sweep's arrowhead-obstacle check (every marker-end line, every state, three widths) reports nothing.
- **Mask-geometry lab:** chips show the correct bit number in every mode (element 1–16, channel 1–4, example 1–2, batch 1); dropped cells show ×v → 0; the key is legible; readout shape/bit count/dropped count correct in all 27 states.
- **Saved-fits lab:** final values in the readout match the seed-1 table.
- **Labels/strokes/fills:** labelcheck-fill plus arrowhead check: 0 issues in all 1,082 states at 390, 768 and 1280. Smallest drawing label at 390: 12.03 px (MC passes figure); new drawings 12.6–30 px.
- **Overflow (direct load):** page overflow 0 at 390/768/1280; no drawing or table scrolls (the two "wider" SVGs at 390 are KaTeX glyphs inside scrolling equations). Tables are labelled cards at all three widths. `textclip`: only the screen-reader-only `thead` is clipped (intended). No mid-word splits outside that hidden `thead` (character-level line check); breaks occur only at hyphens, dashes and dots.
- **Regressions:** `find-jsx-comma-text.mjs` clean on all five topic files; no JSX line-break run-ons (source scan, both patterns); no control bytes in source (the ZWSPs in page text are KaTeX struts); no single-backslash TeX in JS strings; no raw `_`/`^`/TeX outside code; no literal undefined/null/NaN/Infinity; no console errors; no "older/newer" version wording; no internal example IDs. Process-word scan: only plain meanings ("new output", "historical convention", "preserved means", "fixed input").
- **Code blocks:** named `library-dropout-shapes.py` and `run-dropout-experiments.sh`; the shown library snippet reruns here (torch 2.6.0, exit 0). No programme output is shown on the page.
- **render-dropout-lesson.mjs:** `end="def fixtures"` (line 20) does not reach learners: the script lives in `scripts/`, is not served, downloaded, shown or excerpted, and the lesson's own excerpt ends at `def worked_examples`. It is a stale authoring tool (rerunning it would regenerate the topic from the draft manuscript and discard the fixes). Not blocking; if kept, change line 20 to `end="def worked_examples"` or mark the script as superseded.
- **Ledger:** all 19 raw-byte SHA-256 hashes in `ledger-row-proposal.json` recomputed and match.

### Remaining defects

1. **Material — mask-geometry lab controls are more than one screen from what they change.** At 390 px the two examples' grids span 874 px, then four stacked mode buttons, then a 533 px readout. Selecting an Example 1 cell changes the readout's "k of 16 values are dropped" 1,148 px below it (cells 1–8: 905–1,148 px; screen 844); the "Channel" mode button is 890 px below the first cells it changes. At 1280 px cells 1–2 are 929 px from the readout (screen 900). Fix: put the live status ("mask shape …, k of 16 dropped") in the key line directly above the grids and keep the readout for the static explanation, and compact the 390 layout (e.g. the four mode buttons in a wrapping row or the choice above the grids) so every cell and every mode button is within one screen of every element it changes at 390 and 1280. Re-measure with `scratchpad/closure/dl08/ctrl.cjs`.

### Minor (not blocking)

2. Saved-fits readout is 1,066 px tall at 390 (380 characters): the variant's final values end more than a screen below the family/masking buttons. Move the static sentence ("Solid lines are validation…; segments join six measured checkpoints") to the prose, and keep the readout to the difference plus correct counts (validation CEs are already labelled at the curve ends).
3. BatchNorm mode drawing, training situations: the collision-avoidance stagger lifts the "0" output label about 100 drawing units above its dot, where it reads as detached; place it beside the dot or join it with a short leader.
4. Measured plot end label prints "none 0.088" beside "element 0.2 0.0901": keep four decimals ("0.0880").
5. Open items judged acceptable: §1–§4 drawings and the new depth chain's wide variant keep fixed-size labels (12.7–14 px at 768/1280 against 32 px text); they meet the 12 px floor at 390 (shared follow-up). KaTeX displays and code blocks still scroll at 390/768 (known shared follow-up).

## Corrections (closure round 2)

Fixed 2026-12-03 by the topic author. Verified on a fresh build of the working tree (`dist-fix-dl08`, port 7065), Edge with a real 32 px default font, direct load, at 390, 768 and 1280 px. Evidence: `scratchpad/fix-dl08/` (`check-<w>.out`, `labelcheck-ind-<w>.out`, `ctrldist-<w>.out`, `ctrl-review-<w>.out` from the closure reviewer's `ctrl.cjs` pointed at port 7065, `lab-*.png`).

1. **Material — mask-geometry lab control distance: fixed.** The live status sentence now sits directly above the grids: mask shape, bit count, what one bit covers and "k of 16 values are dropped". The separate readout under the controls is gone; the cell key is part of that sentence. The four maps are now four compact rows, "Example e, channel c", with four cells each. A cell shows its bit-number chip and its output; a dropped cell is dashed and shows "× 0". The inputs (1–16 in reading order) are stated in the prose under the lab, and each cell's aria-label keeps input, bit and output. The mode choice stays directly under the rows as a wrapping row. Re-measured with the reviewer's `ctrl.cjs`, covering every cell in every mode, every mode button and every other control on the page: farGap > screen = 0 at all three widths (60 controls, 58 change something). For the geometry lab: the 17 cell clicks have a largest gap of 732 px at 390 (screen 844) and 562 px at 768 and 1280; the three mode buttons, 816 px at 390 and 647 px at 768/1280. The page's largest gap is the existing MC slider, 824 px at 390. My own `ctrldist.cjs` agrees: worst 816 px at 390, 647 px at 1280.
2. **Saved-fits readout: fixed.** The static sentence ("Solid lines are validation; the toggle adds training as dashed lines; segments join the six measured checkpoints") moved into the prose before the lab. That prose also no longer mentions a table, which round 1 had removed. The readout now holds only the variant − baseline difference and the two correct counts. The validation CEs are at the curve ends. It is 480 px tall at 390 (was 1,066).
3. **BatchNorm output label: fixed.** When an output's label would crowd its left neighbour's, it now sits beside its own top dot (to the right, at the dot's height) instead of being lifted about 100 units above it. This affects "0" in the training situations and "0.354" in evaluation.
4. **Measured-plot end labels: fixed.** They now always show four decimals (`toFixed(4)`), e.g. "none 0.0880".
5. **`scripts/render-dropout-lesson.mjs` line 20: fixed.** It now reads `end="def worked_examples"`, matching the programme (`def worked_examples():` at line 37) and the lesson's excerpt. CRLF endings kept. The script is still a stale authoring tool and is not run.

Rechecked after these changes: full-grid sweep at three widths, with the label/stroke/fill/arrowhead collision check, leak check of all seven practices against body, drawing labels and every lab state, mid-word splits, overflow and console errors: 0 collision issues in every lab state, page overflow 0, no mid-word splits, no console errors, no revision words or literal undefined/NaN. No practice answer appears; the only token hits are the coincidences round 1 already accepted (0.0238, 0.07, 0.21, 0.35, 1.05). Closure label checker: 0 issues at 390, 768 and 1280.

Limit, stated plainly: at 390 the union of a cell and the status sentence (`farSpan`) is still up to 1,049 px, because that sentence is about 210 px tall. The empty space between them (`farGap`) is at most 732 px. So the cell and the end of the sentence, which holds the "k of 16 dropped" count, fit on one screen, but the sentence's first line may not. If the stricter span criterion is required, the next step is a shorter status sentence.

## Closure recheck (round 2)

2026-12-03, independent reviewer. **Verdict: not accepted. Two material defects remain: the geometry lab's mode buttons are too far from the status sentence at 390, and the saved-fits readout runs numbers together. Everything else is closed.**

Build: `dist-review105` on http://localhost:4797 (build started 22:44:26). Every topic source is older: topic entry and `DropoutLabs.jsx` 22:14, `DropoutDrawings.jsx` 22:14, `dropout-labs.css` 22:25, `render-dropout-lesson.mjs` 22:15, data and programmes 03:46–07:38. All checks used Edge with a real 32 px default font (html 32px confirmed) on a direct load of the topic URL, at 390, 768 and 1280. Evidence: `scratchpad/closure/dl08r2/` (`ctrl-<w>.out/json`, `page-<w>.out/json`, `sweep-<w>.out/json`, `labtext-<w>.txt`, `leak.out`, `leak-1280.out`, `geomcheck.py`, `fits.py`, `shots-<w>.json`, `shots/`, `textclip-390.json`, `srcscan.py`, `hashes.out`).

What was checked:
- **Mask-geometry lab: correctness and labels.** `geomcheck.py` checked all 27 reachable states at each width. In every state the mask shape, the bit count and its meaning are correct. Each cell's bit number follows the mode (element i, channel ⌊i/4⌋, example ⌊i/8⌋, batch 0). A kept cell shows 2 × input, and a dropped cell is dashed and shows "× 0". All cells that share a bit agree, and "k of 16" equals the number of dropped cells. The opening state ([1, 0, 0, 1], channel) matches the prose under the lab: [[2,4],[6,8]] and [[26,28],[30,32]]. Each cell's aria-label gives example, channel, value, bit and output. The status line is `aria-live="polite"`. The cells are legible at 390 (80 × 74 px). The sentence about inputs 1–16 in the prose under the lab reads well. It repeats the "filled with 1–16 in order" of the lead, which does no harm.
- **Mask-geometry lab: distances.** `ctrl.cjs` now counts the status sentence's `<strong>` parts as targets, and it measures every cell and every mode button against the status sentence's first line and against its "k of 16" count.
  - Cells pass at every width. At 390 the worst cell (row 4) spans 730 px from the top of the status sentence (625 px to the count). That is under the screen (844), and also under the screen less the 56 px sticky header. So after any cell click the whole sentence, including its first line, is on screen with the cell. The fixer's "1,049 px" was a mode button, not a cell. The cells do not need a shorter sentence.
  - At 768 and 1280 the mode buttons are within one screen too: worst 859 px at 768 (screen 1024) and 824 px at 1280 (screen 900).
  - The mode buttons fail at 390 (defect 1 below).
- **Saved-fits lab.** The static sentence is in the prose before the lab, and that prose no longer mentions a table. The readout is 480 px at 390 (213 px at 1280). Each control's gap to what it changes is within one screen at all widths. `fits.py` checked all 21 variant × seed states against `calculated-inputs.json`: the difference (six decimals, trailing zeros dropped) and both correct counts match.
- **BatchNorm output label.** In both training situations "0" sits beside its dot, 3.9 px away at 390 and 7.1 px at 1280. In evaluation "0.354" sits beside its dot. The sweep's arrowhead-obstacle check reports nothing.
- **Measured-plot end labels:** four decimals in every state ("none 0.0880", "none 0.0711", …).
- **`scripts/render-dropout-lesson.mjs` line 20** reads `end="def worked_examples"`. This matches the programme (`def worked_examples():` at line 37) and the topic's own excerpt. CRLF line endings are kept.
- **Regressions.**
  - Full sweep: 1,082 states at each width with labelcheck-fill and the arrowhead check gives 0 issues and no console errors.
  - Leak check of all seven practices against the body text, drawing labels and aria labels, every lab state at all three widths, both programmes and `data-provenance.md`. No answer or setup leaks. The only hits are the coincidences accepted in round 1: 0.0238 and 0.07 MC entropies, a 0.99 class bar, 0.21 and the 0.35/1.05 depth-lab states, "Torchvision 0.21/0.29", T = 72 and "zero-first".
  - On a direct load, page overflow is 0 at all widths. No drawing or table scrolls. Only KaTeX displays and code blocks do, which is the known shared follow-up. At 390 the two "wider" SVGs are KaTeX glyphs.
  - No mid-word splits: breaks fall only at hyphens, dashes and dots, apart from the screen-reader-only `thead`. `textclip` flags only that hidden `thead`.
  - The smallest drawing label is 12.03 px at 390.
  - `find-jsx-comma-text.mjs` is clean on all five topic files. The source scan finds no JSX line-break run-ons (both patterns), no control bytes (the ZWSPs are KaTeX struts), no single-backslash TeX in JS strings and no "older/newer" wording.
  - Process-word scan: only plain meanings ("new output", "historical convention", "fixed input", "preserved").
  - No raw `_` outside code identifiers, no literal undefined/null/NaN/Infinity and no internal example IDs.
- **Ledger:** `ledger-row-proposal.json` is revision 7. All 19 raw-byte SHA-256 hashes were recomputed and match (`hashes.out`).

### Remaining defects

1. **Material: at 390 the geometry lab's mode buttons are more than one screen from the status sentence they change.** The buttons stack in a column under the rows, about 85 px each. The status sentence above the rows is 210–245 px tall. Measured from the button to the sentence's first line (new mask shape and bit count) and to the "k of 16" count:

   | Button | Gap to first line | Span to "k of 16" |
   | --- | --- | --- |
   | Element | 737 px | 774 px |
   | Channel | 857 px | 859 px |
   | Example | 942 px | 944 px |
   | Whole batch | 991 px | 1,028 px |

   The screen is 844 px, or about 788 px below the sticky header. Clicking "Whole batch" with the button in view leaves the whole status sentence above the viewport (`shots/geom-vp-390-mode3.png`).
   - Required fix: move "One bit covers" so that it sits directly above or below the status sentence, in a 2 × 2 grid at narrow widths, and shorten the sentence. Drop "so one bit covers …", which repeats the pressed button. Move "Each cell: its bit, then its output" to the prose.
   - Goal: every mode button within one screen of the sentence's first line and of every row at 390, with cells kept within one screen. Re-measure with `scratchpad/closure/dl08r2/ctrl.cjs`, which includes the `<strong>` targets.
2. **Material: run-on numbers in the saved-fits lab.**
   - The readout prints "…no masking 118 / 120, element 0.2 118 / 120." (likewise "row 0.5 116 / 120" and "batch 0.2 117 / 120"). The variant's rate runs straight into its count.
   - The plot's end label does the same: "element 0.2 0.0901". At 390 it reads as one number.
   - Fix: separate them, e.g. "element 0.2: 118 / 120" and "element 0.2: 0.0901", "none: 0.0880". Alternatively use "element p = 0.2".

### Minor

3. The status key says "Each cell: its bit, then its output", but the chip shows the bit's number, not its value. Say "its bit number" (the prose under the lab already says "the number of the bit it uses"). This becomes moot if the key moves to the prose under defect 1.

## Corrections (closure round 3)

Fixed 2026-12-04 by the topic author. Verified on a fresh build (`dist-fix-dl08`, port 7065), Edge with a real 32 px default font, direct load, at 390, 768 and 1280 px. Evidence: `scratchpad/fix-dl08/` (`ctrl-r2-<w>.out` and `ctrl-<w>.json` from the reviewer's `closure/dl08r2/ctrl.cjs` pointed at port 7065, `check-<w>.out`, `numrunon-<w>.json`, `labelcheck-ind-<w>.out`, `lab-390-dropout-geometry.png`).

1. **Material: geometry mode buttons too far from the status sentence. Fixed.**
   - The "One bit covers" choice now sits directly above the status sentence, as a 2 × 2 grid of buttons at every width. The rows follow directly below the sentence.
   - The sentence is shortened to "Mask shape [...]: n independent bits; k of 16 values dropped."
   - Removed from the sentence: "so one bit covers …", which repeated the pressed button, and the cell key. The prose under the lab already says each cell shows the number of the bit it uses and its output.
   - The rows were tightened slightly.
   - The narrower buttons first split "Element", "Channel" and "Example" mid-word at 390. They now have smaller side padding and no mid-word breaking, and the mid-word scan finds no splits.
   - Re-measured with the reviewer's `ctrl.cjs`, against the sentence's first line, against its "k of 16" count and against every row.
     - At 390 the mode buttons sit next to the sentence: at most 272 px to the count. The largest span is 746 px, button to the farthest row, which is under the 788 px usable below the sticky header.
     - Cells are at most 544 px to the sentence's first line and 509 px to the count.
     - At 768 and 1280 the largest geometry span is 682 px.
     - No control on the page has a gap of more than one screen at any width.
2. **Material: run-on numbers in the saved-fits lab. Fixed.**
   - The readout now reads "Validation correct after 400 updates: no masking: 118 / 120; element 0.2: 118 / 120."
   - The plot's end labels read "none: 0.0880" and "element 0.2: 0.0901".
   - `check.cjs` now collects every digit-space-digit sequence in the body and in every lab state (`numrunon-<w>.json`). What remains are separate SVG labels, such as tick values and mask gates, joined by the text extraction. None is a run-on in rendered text.
3. **Minor: "its bit" key. Resolved by item 1.** The key is gone from the status sentence, and the prose names "the number of the bit it uses".

Rechecked after these changes, at all three widths:
- Full-grid sweep with the label, stroke, fill and arrowhead checks: 0 issues in every lab state.
- Closure label checker: 0 issues.
- Page overflow 0, no mid-word splits, no console errors.
- Practice leak check: only the coincidences already accepted (0.0238, 0.07, 0.21, 0.35, 1.05).

## Closure recheck (round 3)

2026-12-04, independent reviewer. **Verdict: not accepted.** Both round 2 defects are fixed. The geometry lab passes the farthest-edge bar in every mode at every width, and the saved-fits run-ons are gone. But the round 3 bar measures every control on the page to the farthest edge of every part it changes. Measured that way, five other labs still fail, on the usable screen of 787 / 967 / 843 px.

**Build.** `dist-review109` on http://localhost:4799 (build started 00:15:38 on 2026-12-04). Every topic source is older: `dropout-labs.css` 23:45:51, `DropoutLabs.jsx` 23:18:16, `DropoutDrawings.jsx` 23:18:08, topic entry 22:14:22 (all on 2026-12-03); programmes, provenance and data are older still.

**Method.** Edge with a real 32 px default font (html 32px confirmed), direct load of the topic URL, at 390, 768 and 1280.

**Evidence** is in `scratchpad/closure/dl08r3/`:
- `geo-<w>.out/json` and `geocheck.py/.out`;
- `ctrl-<w>.out/json` (round 2 tool, threshold now viewport − 57) and `ctrl2-<w>.out/json` with `ctrl2-summary.out`;
- `sweep-<w>.out/json`, `labtext-<w>.txt`, `page-<w>.out/json`;
- `runon.py`, `fits.py`, `fits-<w>.out`, `leak.out`, `recompute.out`, `hashes.out`;
- `shots/`.

`ctrl2.cjs` diffs every element in a lab by its own tag, attributes (aria attributes ignored) and direct text, outside the control row. For each control it takes the largest span from the control to the farthest edge of any changed element, above or below.

### What was checked

**1. Mask-geometry lab: closed.**
- Layout at all three widths: the "One bit covers" choice is a 2 × 2 grid, the status sentence sits 16 px below it, and the rows start 10 px under the sentence.
- The sentence reads "Mask shape [2, 2, 1, 1]: 4 independent bits; 8 of 16 values dropped." All eight distinct forms are correct, including "1 independent bit".
- Button text:
  - At 390, "Element", "Channel" and "Example" fit on one line. "Whole batch" breaks between its two words.
  - At 768 and 1280, all four buttons fit on one line.
  - No button splits mid-word.
- Distances (`geo.cjs`): every mode button and all 16 cells in each of the 4 modes, 68 controls per width, measured to the farthest edge of every changed cell, row and sentence part, in both directions.
  - At 390 the worst is 746 px (Element, Channel and Whole batch to the last row; limit 787).
  - At 768 and 1280 the worst is 682 px.
  - The worst cell is 544 px at 390 and 509 px at 768 and 1280.
  - Nothing exceeds the limit.
- Correctness (`geocheck.py`): all 27 reachable states are correct at each width. Each chip number follows the mode. A kept cell shows 2 × input, a dropped cell shows "× 0" with a dashed border, and cells that share a bit agree. "k of 16" equals the dropped count. Every aria-label is exact.
- The prose under the lab explains the cells ("the number of the bit it uses and its output; the inputs are 1 to 16 in reading order"). Its opening and Example-mode walk-through match the lab.

**2. Saved-fits run-ons: closed.**
- The readout reads "Validation correct after 400 updates: no masking: 118 / 120; element 0.2: 118 / 120." End labels read "none: 0.0880" and "element 0.2: 0.0901". Every end label has four decimals.
- `fits.py`, updated for the colon format, checked all 21 variant × seed states at each width against `calculated-inputs.json`. Gaps and both correct counts match. Four gaps drop a trailing zero (0.03043, −0.00414, 0.00127, 0.02419), as before.
- `runon.py` checked every HTML line and every separate SVG label in all 1,082 states at each width, plus the body. The only number run against another number is "dropout: bits 0 1 0 1, × 2" in the BatchNorm mode drawing (minor 2).

**3. Regressions.**
- Sweep (1,082 states at each width, labelcheck-fill plus arrowheads as obstacles): 0 issues and no console errors.
- Direct-load overflow is 0 at every width. Only KaTeX displays and code blocks scroll (the known shared follow-up). The two "wider" SVGs at 390 are KaTeX glyphs.
- No mid-word splits: breaks fall at hyphens or in the screen-reader-only table `thead`.
- Smallest drawing label at 390: 13.6 px.
- `find-jsx-comma-text.mjs` is clean on all five files. The source scan finds no JSX line-break run-ons (both patterns), no control bytes (the 8203s in page text are KaTeX struts), no single-backslash TeX in JS strings and no "older/newer" wording.
- Process words have only plain meanings ("new handwriting style", "historical convention", "original" for the pₗ = pₘₐₓ · l / L schedule and the unmasked attention). There is no literal undefined/null/NaN.
- Leak check of all seven practices against the body, SVG text and every lab state at all three widths. The only hits are the coincidences already accepted: 0.21, 0.35, 1.05 and "zero-first" in the depth lab; 72; 0.99; 0.07; "GroupNorm" in the body; and "average entropy 0.02" in the MC readout. That 0.02 is the source-149 entropy; P2's 0.02 is a learning rate and is unrelated. The practice text is unchanged from round 2.
- Every solution was read again. `recompute.py` reproduces P1–P7.

**4. Ledger.** `ledger-row-proposal.json` is revision 7. All 19 raw-byte SHA-256 hashes were recomputed and match.

### Remaining defects

1. **Material: lab controls more than one screen from the farthest part they change.**
   - The geometry lab passes. Five other labs fail with `ctrl2.cjs` (per-element diff, farthest edge, both directions). Counts are failing controls out of the lab's controls.
     - **Saved fits:** 9/9 at 390, 5/9 at 768 and 7/9 at 1280. "Training curves: shown" reaches 1,213 px at 1280 and 1,199 px at 768 up to the first dots at the top of the 788 px plot. Seed buttons reach 1,102 px at 1280. At 390, "MLP" spans 1,208 px down to the end of the 480 px readout.
     - **MC lab:** 4/4 at 390 and 2/4 at 1280. The source buttons reach the digit image above: 912 px at 1280 and 1,046 px at 390. At 1280 the digit and the class bars stack because the shared `flow-columns-2` breakpoint is 40rem, which is 1,280 px with 32 px text. That is the breakpoint failure in the 2026-12-04 note.
     - **Expectation lab:** 1/3 at 1280. "divided by q (inverted)" is 852 px from the top outcome dot of the 729 px plot.
     - **Depth lab:** 3/7 at 390. Block 2 spans 1,462 px and block 3 1,294 px from the block in the drawing to the end of the 693 px readout. The pₘₐₓ slider spans 1,010 px.
     - **Network and gradient labs** at 390: network "Evaluation" spans 922 px up to the h₁ value; gradient mask [1, 0] spans 844 px.
   - Required fix:
     - Saved fits and expectation: put the controls beside the plot or directly above it, or shorten the plot.
     - MC lab: lay the digit beside its class bars at 768 and 1280 with 32 px text, using breakpoints measured against the real column, not rem.
     - Depth lab: shorten the readout to the changing values, or move its static explanation to the prose.
     - Network and gradient labs at 390: reduce the gap between the controls and the drawing or readout.
   - Then re-measure every control with `ctrl2.cjs` at 390, 768 and 1280. Every control must be within 787 / 967 / 843 px of the farthest edge of every element it changes.
2. **Minor: "bits 0 1 0 1" in the BatchNorm mode drawing.** The label "dropout: bits 0 1 0 1, × 2" runs four numbers together. Write it as "bits [0, 1, 0, 1]".
3. **Minor: uneven button heights at 390.** In the geometry 2 × 2 grid at 390, "Example" is 72 px tall beside the two-line "Whole batch" at 101 px. Stretch both buttons in the row to the same height.
4. **Minor (shared, noted):** `dd-table` (34rem) and `dx-thinned--four` (44rem) also switch on rem with 32 px text. The tables are labelled cards and the thinned networks sit in a 2 × 2 grid at every width. Both read correctly; this is not blocking.

## Corrections (closure round 4)

Fixed 2026-12-04 by the topic author. The round-3 "farthest edge" rule was withdrawn, so the height-only redesign started for it was undone, and useful content removed earlier only to save height was restored. The control-distance rule used here is the single one at the end of `fix-brief.md`: the gap from each control to the nearest edge of each thing it changes must be under one viewport height.

### Labs changed since round 3

- **Mask geometry.** Each example/channel map is a 2 × 2 grid again, matching the [H, W] maps in the prose, and every cell shows input → output beside its bit number. The maps pair up when the column has room. The two buttons in each row of "One bit covers" have equal heights. The prose under the lab matches.
- **Saved fits.** The final-values table (training CE, validation CE, correct counts) is back, and the prose refers to it again. "Training curves", which changes only the plot, now sits directly above the plot. The readout gives the validation difference only.
- **Monte Carlo.** The digit sits beside its class bars whenever both fit, which now includes 768 and 1280 with 32 px text. They stack at 390.
- **BatchNorm modes.** The gate reads "dropout: bits [0, 1, 0, 1], × 2".

Undone, so unchanged from round 3: the smaller buttons and readouts on every lab, the smaller saved-fits and expectation plots, and the shortened stochastic-depth readout.

### Checks on the final build

Edge, 32 px default font, direct load, at 390, 768 and 1280:

- Control gaps: none reaches one screen. Largest 824 px at 390 (844), 690 px at 768 (1024) and 690 px at 1280 (900). Clickable cells, blocks, mode buttons and the restored table are included.
- 479 lab states per width: no label, stroke, fill or arrowhead collisions. The closure label checker reports 0 issues.
- Page overflow 0, no mid-word splits, no console errors. KaTeX displays and code blocks still scroll (shared).
- Leak check of all seven practices: only the coincidences accepted earlier (0.0238, 0.07, 0.21, 0.35, 1.05).

## Closure recheck (round 4)

2026-12-04, independent reviewer. Verdict: **ACCEPT**. No blocking defect. The far-edge defects in the round 3 recheck are withdrawn.

Build: `dist-review112` on http://localhost:4796 (build started 12:30:08). Every topic source is older; the latest is `DropoutLabs.jsx` at 12:06:09. Edge, 32 px default font, 390, 768 and 1280. Evidence: `scratchpad/closure/r112a/` (`gapT.cjs`, `gapT-dropout-*.json`, `sweep8.cjs`, `sweep8.out`, `vals8.py`, `leak8.py`, `hashes.py`, `shots/c-*.png`).

- **Mask geometry.** All 27 states per width are correct: bit numbers, "input → output", dropped counts and mask shapes. No cell overflows. Example and Whole batch buttons have equal heights at 390. The prose matches.
- **Saved fits.** The final-values table is back. All 21 variant × seed combinations match `calculated-inputs.json` (validation difference, training CE, validation CE, correct counts). The prose points to the table and to the choice above the plot.
- **Monte Carlo.** All 300 states per width were recomputed from the saved passes: class probabilities, chosen digit, both entropies and D are correct. The digit is beside its bars at 1280 and above them at 390 and 768.
- **BatchNorm modes.** The gate reads "bits [0, 1, 0, 1], × 2". The opening state was recomputed and is correct.
- **Control gaps** (nearest edge of each changed drawing, readout or table): largest 839 px at 390 (844), 614 px at 768 (1024) and 475 px at 1280 (900).
- **Regressions.** 1,082 lab states per width: 0 label, line, fill or arrowhead issues. Page overflow on direct load is 0 and there are no console errors. The leak check of all seven practices finds the same coincidences, in the same numbers, as round 3. `find-jsx-comma-text.mjs` is clean.
- **Ledger.** All 19 hashes match.

Minor, not blocking:

1. Mask geometry: dropped cells read "× 5 → 0", which can be taken as "times 5". Drop the "×" (the dashed, dimmed cell already marks it) or put it in the corner, as the BatchNorm drawing does.
2. Monte Carlo: the class bars have no heading saying they are mean probabilities. The sentence above the lab and the readout imply it.
3. Monte Carlo at 768: the digit still stacks above its bars, although the round 4 corrections say it sits beside them there. The lab reads correctly and the control gaps pass. Lower the bars' 13rem basis if the side-by-side layout is wanted.

## Coordinator follow-up (2026-12-04)

Mask-geometry cells read "5 → 0" for a dropped value, without the "×" that could be read as "times 5"; dropped cells keep their dashed border. The Monte Carlo bars have a heading. Checked on dist-review114 at 390, 768 and 1280 with a 32 px default font: no overflow or errors, and the digit buttons are at most 836 px from the digit at 390 (limit 844). The heading was then shortened from "Mean probability of each digit" to "Mean probability", which only reduces that gap.
