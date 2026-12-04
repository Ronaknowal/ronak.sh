# Transfer Learning & Fine-Tuning — skill-conformance review

Reviewed: 2026-12-03, source as of commit 3f426dcd plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed (all unmodified since 2026-10-04):
- `src/learn/data/topics/transfer-learning-fine-tuning-strategies.jsx` (2026-10-04 14:06);
- `src/learn/components/lesson-labs/` `TransferLearningLabs.jsx` (10-04 19:18), `TransferBuildupFigures.jsx`, `TransferIntuitionFigures.jsx` (10-04 14:06), `MechanismProgram.jsx` (09-28), `LessonElements.jsx` (11-27);
- `src/learn/data/transfer-learning-mechanism-program.js` (09-24); `src/learn/assets/transfer-learning/` (`transfer-experiments.py`, `feature-inspection.py`, `digits-400.csv`, `data-provenance.md`); `public/learn-assets/transfer-learning/lora-mechanism-bridge.py`.

Build checked: `dist-review11` on http://localhost:4798. `index.html` is dated 2026-11-28 13:04; every topic source is older, so the rendered page is current and the source was judged as rendered.

Ledger: revision 8, content and implementation complete 2026-10-04; record `docs/teaching/deep-learning-beginner/transfer-learning-fine-tuning-strategies/reading-flow-revision.md` with "Review closure (2026-10-04)" and the reviewer's closure confirmation ("Updated verdict" accepted; declines L3 and V2 — the box diagram of the network "rated readable … Redrawing it is optional" — accepted). `nextAction`: implemented, reviewed, integrated. `scope.json`: "current-but-pre-skill-update". **No unfinished plan or redesign.** The "Proposed shared changes (not made)" are styling notes. The accepted V2 decline is exactly what the current bar no longer accepts (finding 1).

Classification: **needs a reading-flow rework of its pictures, not only targeted fixes.** The argument is unusually honest and well evidenced (negative transfer measured and explained, specialization tested before training), and the numbers reproduce. But the basic object — the copied network split into backbone and head — and almost every mechanism (strategies, freeze switches, BatchNorm policy, frozen-gradient routes, LoRA's place in a layer, the adapter detour) are drawn as stacked text cards joined by arrows. The few real plots (nearest-mean toy, low-rank direction, evidence curves, schedule) are small, with lines over labels and labels under 12 px. Redrawing the network and the mechanism figures changes the reading flow of sections 1, 2, 4 and 5.

Programme reruns (Python 3.12.8, NumPy 2.4.4, scikit-learn 1.7.2, torch 2.6.0+cu124; nothing installed; the page names Python 3.12.14, NumPy 2.3.5, PyTorch 2.14.0+cpu):
- `lora-mechanism-bridge.py` (shown under "Recorded output from the tested CPU environment"): runs; stdout **byte-identical** to the shown block after normalising Windows CRLF line endings.
- `transfer-experiments.py` (code displayed; output not displayed): runs in 26 s; prints all 18 seed/method rows and the selected test result; every value in both results tables, the strategy-map readouts, the budget lab and the prose (0.123143/58 … 3.353089/39; seeds 2–3; selected scratch 77/100, CE 0.757101) reproduces exactly.
- `feature-inspection.py` (code displayed): runs; stdout **byte-identical** (after CRLF) to `docs/teaching/deep-learning-beginner/transfer-learning-fine-tuning-strategies/feature-inspection-output.txt`; random-backbone probes 58/51/52 vs learned 44/42/46 and nearest-mean counts 57/50/51 vs 37/41/43 match the prose and figures.
- The parameter-group fragment is not standalone (it needs `model`); it is presented as an excerpt "equivalent to how the experiment builds its discriminative candidate", which is accurate.
- No shown output is hand-written; none is re-serialised.

Evidence: `scratchpad/review/dl0407/tl/` (`cap/` screenshots and `report.json` at 1280/390/768 with a real 32 px default font, html font-size 32px; `scan.json`, `runall.out`, `labelcheck-*.txt`, `minfont.txt`), `scratchpad/review/dl0407/run/tl/` (stdout of the three programmes, `lora-lf.txt`, `lora-shown-nl.txt`), `scratchpad/review/dl0407/recompute.out`. Screenshots in this folder: `network-figure-text-cards-1280-32px.png`, `nearest-mean-lines-over-labels-1280-32px.png`, `evidence-lab-small-plot-scrolling-table-1280-32px.png`.

## Material findings

1. [C] **The basic object and most mechanisms are text cards, not drawings** (failure modes 3 and 15). `TransferNetworkFigure` — the lesson's first picture, cited as "of the kind drawn in the perceptron lesson's network figure" — is a column of bordered cards ("Lower layer ○ ○ ○ … 32 tanh neurons W 32 × 64 · b 32") with two head cards of "score for 0 … 4"; no neuron, wire or weight matrix is drawn. The same pattern carries `TransferStrategyMap` (both stages), `BatchNormPolicyFigure` (bullet lists in boxes), `TransferRunningStatsLab`, `TransferFreezeSwitchesLab`, `FrozenGradientFigure` (three stacked step lists), `LoraLocationFigure` ("Route 1 of 2 · frozen / Base route / W x + b …"), `TransferLoraLab`, `AdapterCorrectionFigure` and `TransferCheckpointLab`. Evidence: `network-figure-text-cards-1280-32px.png`; `cap/w1280-13…`, `w1280-14…`, `w1280-17…`, `w1280-22…`, `w1280-25…`. Fix: see diagram gaps 1–5.
2. [D] **Practice answers are printed or reachable.**
   - **Practice 4** (LoRA with x = [1, 3]; then an input whose update vanishes): `TransferLoraLab` offers x = (1, 3) and prints ∂L/∂B = (−2, −6)ᵀ, the next B and loss, and after one step the output (0.6, 1.8) and loss 1.8; it also offers (1, 1). The prose under the lab states both cases ("choose x = [1, 3]: the measurement becomes −2 … Choose x = [1, 1]: the measurement is 0, so neither factor receives a gradient").
   - **Practice 3** (frozen probe whose features still change; when caching is invalid): §2 "a 'frozen' pretrained backbone left in training mode silently keeps rewriting its running statistics … dropout randomizes its output" and §8 "Random image augmentation creates different inputs, and adapting BatchNorm statistics changes the feature function; either makes a stale cache wrong" are the solution.
   - **Practice 1** (old [cat, dog, horse] head reused because shapes match): §1 "Both heads have five outputs, but a matching shape does not give the old scores new meanings" and §8's "numbers alone do not say what they mean … output-label order" give the answer and the saved items.
   - **Practice 7** (collapse to the first coordinate): `ProbeInformationFigure` panel B is the same construction ("keep only the first coordinate … Both cases now share one value") and §1's paragraph states the conclusion ("Only identical codes are impossible to separate … a flexible enough head"), which the solution repeats.
   - Fix: give practice 4 a different A (e.g. A = [2, 1]) and target, and remove the (1, 3)/(1, 1) wording from the prose or the options from the lab; set practice 3 in a setting the page does not discuss (e.g. a probe whose cache was built with a different tokenizer/normalization constant); practice 1 on a regression-to-classification change; practice 7 with a projection that keeps the sum of coordinates, so the learner must find the collapsing direction.
3. [E] **Tables scroll sideways.** The evidence lab's "Exact saved values" table is 776 px wide and scrolls at 390, 768 and 1280 (its last header "Validation correct / 60" is cut at 1280); the feature-test table (435/350) and the LoRA-shapes table (585/350 at 390; 745/691 at 768) scroll. Evidence: `cap/report-*.json`, `evidence-lab-small-plot-scrolling-table-1280-32px.png`. Fix: show the five saved steps as rows of a two-column card or put train and validation in separate short tables; transpose the LoRA-shapes table to one row per symbol.
4. [E] **Small plots, labels below 12 px and lines through labels.** Nearest-mean toy (`NearestMeanToyFigure`): "P avg", "Q avg", "new", "2.00", "4.47" are 11 px at 390 and 768 (below the narrow bar) and the distance lines run through "P avg", "Q avg", "2.00", "4.47" and the × marks. Low-rank direction figure: the dashed line through b crosses "(0, 0)", "(−2, −4)" and "line through b". Evidence plot: the x-axis title "full-batch updates" lies outside the drawing at every control state; series labels are 12 px and at 1280 the plot fills a fraction of the column with ~6 px apparent labels. Schedule: the polyline runs through "peak at t = 10". Probe panel A and the toy plot render as thumbnails at 1280 (`cap/w1280-07…`, `w1280-12…`, `w1280-20…`, `w1280-29…`, `w1280-33…`). Fix: scale these SVGs to the column with root-relative label sizes, offset labels from the lines (place distance values beside the midpoint, perpendicular to the segment), and keep axis titles inside the viewBox.
5. [C] **Lab controls more than one screen from what they change (390 px).** Reuse lab: controls 1,021 px below the drawing; checkpoint lab: 1,080 px; strategy map (2,376 px tall), running-stats lab (2,354), freeze lab (1,768), LoRA lab (2,039), measured-strategies map (2,910) and budget lab (2,219) have their controls under very tall card stacks with no drawing (`scan.json`: 32 controls over one screen). Fix: with the redrawn compact diagrams (gaps 1–3), put each control row directly under the part it changes.
6. [B] **Author and process language reaches the learner.** Resources: "The text was read for this revision; its code needs downloaded weights and data", "documentation served as 2.14 in the author review", "The author verified the official title, description and syllabus association, not the full recording." Programme/output words: "The recorded run used Python 3.12.14", "reproduce the main experiment's recorded values exactly", "in our saved fixture", "Browser labs on this page use its saved observations", "the same saved seed-1 records", "the recorded state-dictionary round trip", "Recorded output from the tested CPU environment" (shared `MechanismProgram` caption), "Backpropagation owns the general autodiff engine". The linked `data-provenance.md`: "byte-identical copy of the Perceptrons packet's licensed extract", "This packet uses", "Actual author execution", "recorded in the complete program and manuscript", "a bounded author probe", "retained". Fix: describe the resources by what they teach; describe programmes and outputs by their content ("Output of lora-mechanism-bridge.py", "the seed-1 results"); rewrite the provenance file for learners.

## Diagram and illustration gaps

1. **The copied network, split into backbone and head** — currently text cards. Proposed drawing: the vocabulary network at small scale, left to right: 64 cyan input nodes (drawn as a compressed column with "…"), 32 and 16 violet tanh neurons with amber weight bundles labelled W 32×64 and W 16×32, a dashed outline around both layers labelled "backbone g_ψ", then two alternative head blocks (source 0–4 grey "kept aside", target 5–9 amber dashed "new, random"), the feature vector h marked between them.
2. **Strategies as states of that network** — currently cards. Proposed drawing: the same network four (later six) times in small multiples: grey filled = frozen, amber = trains from copied weights, amber dashed = random start, with the trainable count under each.
3. **Three meanings of "frozen"** — currently three lists. Proposed drawing: one BatchNorm layer drawn with its weight γ/β, its running-mean/variance buffers and the optimizer as a separate box; three switches drawn on the arrows they cut (gradient arrow, optimizer-membership arrow, buffer-write arrow in train mode).
4. **LoRA inside one layer** — currently "Route 1 / Route 2" cards. Proposed drawing: the frozen W as a 32×64 grey rectangle to scale, A as a thin 2×64 amber strip and B as a 32×2 amber strip, x entering both routes, ⊕ before tanh, shapes printed on the edges; the outer-product grid figure is good and can sit beside it.
5. **Adapter detour and frozen-gradient routes** — currently stacked cards. Proposed drawing: h → down-projection (wide-to-narrow trapezoid, D) → tanh → up-projection (narrow-to-wide, U) → ⊕ with the skip carrying h; orange dashed backward arrows showing the gradient crossing the frozen layer to u.
6. **Specialization in the feature space** — the 16-number codes are shown as one image's strip and count tables only. Proposed drawing: a two-dimensional projection (e.g. first two principal components fitted on target training codes) of the 60 validation codes for the random and the learned backbone side by side, 5s and 9s highlighted with their class means, so the learner sees fives and nines landing on top of each other.

## Minor findings

1. [D] Practice 2 (cap rule) mirrors the budget lab's procedure closely ("At 400, LoRA wins; at 250, the probe beats the eligible adapter"); its changed numbers keep it a transfer exercise, but consider a rule with a second constraint (e.g. retention ≥ 48/50).
2. [E] The digit specimen (`w1280-04…`) is drawn very large at 1280 (an 8×8 image filling the column); cap its width.
3. [C] The co-adaptation sketch uses solid amber, dashed amber and grey squares with a separate key list; label the three states on the rows themselves.
4. [B] The first-pass route names "sections 1–5 … 7 … practice 1–3 and 7"; practice 3 belongs to §2/§8 content that the route marks as first pass, fine, but practice 7's figure (panel B) is in §1 — keep the route list in sync after re-numbering.
5. Shared shell colours (`Foundation` badge, "published" status, "Mark as complete") are green (`rgb(74, 222, 128)`, `rgb(116, 201, 140)`); not lesson-owned, noted for the site owner.

## Verified clean

- Freshness: all sources older than `dist-review11`; html font size 32px at all widths; no page overflow; no console errors; no raw `_`/`^`/TeX or undefined/null/NaN in rendered text; "Not applicable" cells are explained.
- `node scripts/find-jsx-comma-text.mjs` and the JSX line-break run-on scan: no findings (only JSX-prop false positives).
- Recomputed with Python -B: parameter counts 2,693, 85, 288 (192 + 96), 373, 2,981, adapter 148/233, 2,796 bytes; 4×6 rank-2/3 counts; rank break-even r = 22 (22 × 96 = 2,112 > 2,048); LoRA worked step (loss 2.5 → 2.025, B = [−0.2, −0.1]ᵀ, output [1.8, 0.9]); practice 4 (∇B = [−2, −6], output [0.6, 1.8], loss 1.8); adapter trace (tanh(−1) = −0.761594, correction (−0.380797, 0.190399), h′ = (0.619203, 2.190399)); nearest-mean distances 2 and 4.47; schedule ends 0.0003125; practice 5 (262,144; 10,240; 3.90625 %; 3,145,728 and 122,880 bytes); 14 GB and 3.5 GB; [.5, 3] ⊙ [2, −1] = [1, −3]; practice 7 distances.
- KaTeX displays scroll at 390/768/1280 (shared follow-up, not blocking).

## Corrections

Fixer pass, 2026-12-03. Reading-flow rework of the core pictures. New lesson-owned folder `src/learn/components/lesson-labs/transfer-reading-flow/` (`TransferShared.jsx`, `TransferNetworkDrawings.jsx`, `TransferMechanismDrawings.jsx`, `TransferReadingLabs.jsx`, `transfer-reader.css`). Every drawing is laid out in CSS pixels at its measured width, with labels between 13 px and 0.75 rem and a dark halo. `TransferIntuitionFigures.jsx` and `transfer-intuition.css` are removed because their three figures were redrawn. `TransferBuildupFigures.jsx`, `TransferLearningLabs.jsx` and their CSS now hold only what is still used. No shared component, shared CSS, ledger, registry or programme file was edited.

### Material findings

1. **Text cards instead of drawings.** Redrawn as real drawings; see diagram gaps 1–5. `TransferReuseLab`, `TransferRunningStatsLab`, `TransferFreezeSwitchesLab`, `TransferLoraLab`, `TransferBudgetRuleLab`, `TransferCheckpointLab` and the evidence plot are now SVG drawings with live values; their controls sit directly under them.
2. **Practice leaks.**
   - Practice 4 now uses A = [2, 1], target [1, 0], x = [1, 2] and step 0.05. The answers are ∇B = [0, 8]ᵀ, B = [0, −0.4]ᵀ, output [1, 0.4] and loss 0.08. B's first entry stays fixed because that output's error is zero. Two inputs give no first-step gradient: x = [1, −2] (Ax = 0) and x = [1, 0] (zero error). The lab now offers only x = (2, 1) and (0, 2), and the prose no longer describes the (1, 3) and (1, 1) cases. An exhaustive replay of the lab (2 inputs × 2 starts × 21 steps) never reaches the practice values.
   - Practice 3 is now a tokenizer upgrade that makes a cache of text features stale while no weight changes. The §8 cache paragraph no longer lists invalidation causes or cache-key fields.
   - Practice 1 is now a one-output price regression head cut at thresholds into condition grades. Its solution covers a new head, cross-entropy and recording class order and softmax.
   - Practice 7 now collapses to the sum of the two coordinates. The learner finds the discarded direction (1, −1) and means that become identical. Its solution no longer restates the §1 panel-B conclusion.
   - Leak scan of every answer and setup token against body prose, drawing labels, programme outputs and every collected lab state: only coincidental substrings remain, such as "47" inside 4.47 and unrelated loss decimals.
3. **Scrolling tables.** All topic tables now use a lesson `Table` that wraps first and becomes labelled cards when it still does not fit. This covers the evidence trace, the feature-test and confusion tables, source votes, LoRA shapes (now transposed to one row per symbol), the partitions, strategies, seed-1, seed-sensitivity and PEFT tables. At 390, 768 and 1280 the only remaining horizontal scrolling regions are code/output `pre` blocks and KaTeX displays (known shared follow-ups).
4. **Small plots and lines through labels.** The nearest-mean toy, low-rank direction, schedule, probe panels and evidence plot are redrawn at column width. Grid lines are removed and labels are placed against sampled strokes and points. The evidence axis titles are inside the drawing. The label checker (labelcheck-fill CHECK: size, outside, overlap, stroke-through, fill-over) reports 0 page issues and 0 lab-state issues at 390 and 1280. At 768 it reported one panel-B overlap, fixed by spacing those labels and rechecked on the final build. The smallest drawing label is 13.46 px at 390, 24 px at 768 and 13.77 px at 1280.
5. **Controls far from what they change.** The strategy maps are now static small-multiple drawings with no controls. Every lab reads drawing, then controls, then readout. At 390 px the largest gap from a lab's drawing to its farthest control is 682 px (evidence lab, where the method buttons wrap), under one 844 px screen.
6. **Author and process language.** The resources no longer say "read for this revision", "author review" or "author verified". The prose no longer says "recorded run", "recorded values", "saved fixture", "saved observations", "Backpropagation owns", "saved seed-1 records" or "input/output fixture". The shared `MechanismProgram` caption is no longer used: the LoRA program renders through `RemoteCodeBlock` plus an output block with the file name and the verified rerun versions stated. `data-provenance.md` is rewritten for learners.

### Diagram gaps

1. **Copied network:** drawn as neurons. Cyan input column (with dots for hidden units) → violet 32 and 16 tanh columns with amber weight lines → dotted backbone outline g<sub>ψ</sub>. Two five-output heads read h: the old head on grey wires (0–4) and the new head on dashed amber wires (5–9). Weight shapes sit under each bundle.
2. **Strategies:** small multiples of the same network, one strip per strategy. Grey frozen, solid amber trains from copied weights, dashed amber random or new. Trainable counts sit under each band; the §7 version adds an adapter slot and dashed LoRA factor strips.
3. **Three meanings of frozen:** `SwitchDrawing`, one layer with its stored μ/σ², its γ/β and a separate optimizer. Switches ① gradient (orange dashed), ② optimizer step and ③ buffer write each sit on the arrow they cut, marked × when off. It is used for the backbone/head policy and drives both state labs with live values.
4. **LoRA inside one layer:** drawn to scale. W is a 32 × 64 grey rectangle, A a 2 × 64 strip and B a 32 × 2 strip. The shared x feeds both routes, Wx and s·B(Ax) meet at ⊕ before tanh, and the shapes table follows. The LoRA lab draws the same two routes with live values and orange backward arrows.
5. **Adapter and frozen-gradient routes:** the adapter is drawn as h → D trapezoid → tanh → U trapezoid → ⊕ with a grey skip line and values beside each part. The frozen-gradient figure has two drawings: a gradient crossing frozen W to u, and a probe whose backward pass stops at the head (×).
6. **Specialization in feature space:** new `FeatureMapFigure` from the new learner-facing programme `src/learn/assets/transfer-learning/feature-map.py`. It projects the 60 seed-1 validation codes of the random and learned backbones onto two principal components fitted on the 40 target training codes. Fives and nines are highlighted with their training means. Its nearest-mean counts (57, 37) equal `feature-inspection.py`'s, so it rebuilds the same models. The caption numbers are recomputed from its JSON: 66 % and 77 % of variance shown; 0 fives nearer the 9 mean (random) against 4 (learned).

### Minor findings

1. Practice 2 now adds a retention condition (≥ 47/50), which excludes LoRA (45/50) and scratch (no old-task measurement), so the adapter is selected. The budget-lab prose no longer lists cap outcomes.
2. The digit image is capped at 13 px per pixel inside the reuse and checkpoint drawings.
3. The co-adaptation rows are drawn with group labels under the squares ("copied, locked", "new, retrained", "copied, fine-tuned").
4. The first-pass route still names practice 1–3 and 7; all four remain first-pass material.
5. The shell's green badges are not lesson-owned; left for the site owner.

### Programmes

All three programmes were rerun here (Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0+cu124 on CPU, `-B`). None was edited.
- `lora-mechanism-bridge.py`: stdout equals the shown output after CRLF normalisation.
- `transfer-experiments.py`: `calculated-inputs.json` is identical to `transfer-learning-experiment.json` in all 21 run rows and the selection.
- `feature-inspection.py`: its JSON seeds equal `transfer-learning-features.json`, and its stdout is byte-identical to `feature-inspection-output.txt`.

The page now also shows the verbatim stdout of `transfer-experiments.py`, `feature-inspection.py` and `feature-map.py`, taken from those runs (`src/learn/data/transfer-learning-program-outputs.js`), with versions stated. `feature-map.json` is copied verbatim to `src/learn/data/transfer-learning-feature-map.json`.

### Evidence and open items

Scratchpad `fix-dl05/`:
- `check.cjs` with `c390.json`, `c768.json` and `c1280.json`: 32 px default font, every lab swept as a grid of choices × slider points × up to 20 step presses.
- `leaks.cjs` and `leaks.txt`, `lorascan.mjs`, `textscan.cjs`.
- `shots390/` and `shots1280/`.
- `run/`: programme stdout and JSON.

Still open:
- `scripts/verify-transfer-*.mjs` and `scripts/verify-transfer-learning-browser.cjs` assert the previous markup and need updating by their owner.
- Shared follow-ups (code and KaTeX horizontal scroll) are unchanged.

## Closure

Closure review, 2026-12-03, independent of the fixer. Build `dist-review94` on http://localhost:4796 (build started 06:22:13). Every topic source is older: the newest is the topic file and `TransferNetworkDrawings.jsx` at 03:39:54. The bundle contains the fixed text. Real 32 px default font (Edge persistent profile), html font-size 32px at 390, 768 and 1280.

**Verdict: not accepted. One material defect remains, and there are two minor items.**

### Remaining defects

1. **Material: wrong number in practice 4's worked solution.** The solution says x = [1, −2]ᵀ gives Ax = 0 "so the correction route carries nothing although the loss is 2.5". With t = [1, 0]ᵀ and B = 0, y = [1, −2]ᵀ and the error is [0, −2]ᵀ, so the loss is (0² + 2²)/2 = **2**. The value 2.5 is the loss for a zero target. Fix: change "2.5" to "2" in `src/learn/data/topics/transfer-learning-fine-tuning-strategies.jsx` (practice 4 worked solution). Recomputed with Python -B and NumPy.
2. **Minor: the feature-map programme's versions are not stated honestly.** The docstring of `feature-map.py` says "Run with Python 3.12, torch 2.14 and NumPy 2.3.5", and the page introduces its output block with "It prints:" and no versions. The only run, which `feature-map.json` itself records, used PyTorch 2.6.0+cu124 and NumPy 2.4.4. Fix: write "With Python 3.12.8, NumPy 2.4.4 and PyTorch 2.6.0 it prints:", as the page already does for the other two blocks. Either drop the 2.14 claim from the docstring or say that the main experiment's results came from 2.14.
3. **Minor, outside `src`:** `scripts/verify-transfer-beginner.mjs`, `verify-transfer-flow.mjs`, `verify-transfer-foundations.mjs` and `verify-transfer-intuition.mjs` still read the deleted `TransferIntuitionFigures.jsx` and `transfer-intuition.css`. The fixer recorded this as open. Nothing in `src/` imports either file (grep of all of `src`).

### Verified closed

- **Programmes.** `lora-mechanism-bridge.py`, `transfer-experiments.py` and `feature-inspection.py` have no diff against HEAD; only `data-provenance.md` changed in the assets folder. All four programmes were rerun here (Python 3.12.8, NumPy 2.4.4, torch 2.6.0+cu124, `-B`, in a scratch copy). After CRLF normalisation, stdout is byte-identical to `transfer-learning-program-outputs.js` for experiments (608 chars), inspection (588) and featureMap (275), and to the LoRA module output. The `calculated-inputs.json` from transfer-experiments.py equals `transfer-learning-experiment.json` in splits, mechanisms, all runs and the selection; only the versions field differs. The feature-inspection stdout equals `feature-inspection-output.txt`. The new `feature-map.json` is byte-identical to `src/learn/data/transfer-learning-feature-map.json`. Its nearest-mean counts, 57 and 37, equal feature-inspection.py's seed-1 values. The page's version statements for experiments, inspection and LoRA are accurate.
- **Feature-map caption.** 66 % and 77 % match 0.6617 and 0.772. In the 2-D map, 0 fives (random) and 4 fives (learned) lie nearer the 9 mean; in 16-D, learned 5→9 is 4. Plot extent 6.86 against 0.67, about ten times, as stated.
- **New drawings.** Network: 64 → 32 → 16 tanh, W 32×64, W 16×32, W 5×16, old head 0–4 on grey wires, new head 5–9 dashed. Strategy strips: 2,080/528/85; partial 613; LoRA 373 of 2,981 (192 + 96); adapter 233 of 2,841. LoRA to scale: W 64u×32u, A 64u×2u, B 2u×32u; x feeds both routes; Wx and s·B(Ax) meet at ⊕ before tanh. Adapter h′ = (0.619203, 2.190399). Low-rank direction: (2,1)→(1,2), (0,2)→(−2,−4), (3,3)→0. Schedule 0.0003125 / 0.01. All are exact.
- **Practices.** P4 recomputed: ∇B = [0, 8]ᵀ, B = [0, −0.4]ᵀ, output [1, 0.4], loss 0.08, x = [1, 0] gives zero error; defect 1 is the only error. P2: the adapter is selected (probe and adapter eligible; LoRA 45 < 47). P5: 262,144; 10,240; 3.90625 %; 3,145,728 and 122,880 bytes. P7: means (1, 2) and (5, 3); distances 1.41 and 3; sums 3, 8 and 5; (1, 4) and (4, 1). All solutions were read.
- **Leaks.** Every lab state was swept and its text and SVG text were scanned against the practice answer and setup tokens. Sweep: LoRA 2 inputs × 2 starts × 21 steps (all 84) plus resets; checkpoint 2 × 2 × 100 rows; evidence 6 × 3; freeze 3 × 11; running stats both modes × 20 passes plus mode switches; count sliders every step; budget cap sampled every 25. No practice answer appears. The remaining hits are coincidental (4.47, 0.082299, 1.6079…) or taught mechanisms in other numbers (x = (3, 3) measures 0 for a = [1, −1]; the lab's x = (0, 2) gives ∂L/∂Bᵀ = (0, −4)). These leave the transfer to the learner.
- **Layout.** Label checker (labelcheck-fill CHECK: size, outside, overlap, stroke-through, fill-over) on 55 page SVGs and every swept lab state: 0 issues at 390, 768 and 1280. Smallest label: 13.46 px at 390, 24.0 at 768, 13.75 at 1280. No page overflow. All 11 tables become cards at 390, and none scrolls at 768 or 1280. The only sideways scrollers are code/output `pre` blocks and four KaTeX displays (shared follow-up). Controls: 33, none more than one screen from its drawing; the worst is 682 px at 390 (evidence lab), 435 at 768 and 1280. No console errors.
- **Text.** `find-jsx-comma-text.mjs` reports 0 hits on all seven topic .jsx files. The JSX line-break run-on scan reports 0. A rendered run-on regex found only code identifiers. No control bytes in the sources, outputs, provenance file, feature-map.py or CSS. No revision or process words in the page, lab states, `data-provenance.md`, the programmes or the output names. Hits are plain meaning only: "projected" (PCA), "saved weights", "historical UCI test partition" (dataset fact; "original" would read better).
- Screenshots were checked at 390 and 1280: network, LoRA to scale, LoRA lab, strategy strips, feature map.

Evidence: `scratchpad/closure/dl05/` — `run/` (stdout and JSON of the four reruns), `cmpout.mjs`, `fmcheck.py`, `sweep.cjs` with `sweep-{390,768,1280}.json`/`.log`, `leaks.py`, `exact.py`, `leaks-390.txt`, `exact-390.txt`, `words.py`, `words-390.txt`, `runon.py`, `shots390/`, `shots1280/`.

### Coordinator follow-up (2026-12-03)

- Material 1 fixed: practice 4's solution now says the loss for x = [1, −2]ᵀ is 2 (output [1, −2]ᵀ, error [0, −2]ᵀ, (0² + 2²)/2 = 2).
- Minor 2 fixed:
  - The feature-map output block is now introduced with "With Python 3.12.8, NumPy 2.4.4 and PyTorch 2.6.0 it prints:".
  - The feature-map.py docstring now names the versions it ran with (Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0) and says feature-map.json records them; the JSON's versions field is torch 2.6.0+cu124 and numpy 2.4.4.
  - Only the docstring changed: an AST comparison shows the rest of the module is identical, so the published output stands.
  - No hash of feature-map.py is pinned anywhere.
- Minor 3: the four scripts/verify-transfer-*.mjs verifiers that still read the deleted files are recorded as a shared follow-up (stale verifiers).
- The JSX comma scan is clean, and the edited files contain no control bytes.

### Coordinator verification (2026-12-03)

dist-review96 was built from a start at 07:35:29, after the coordinator follow-up edits. Its bundle contains "although the loss is 2;" and "With Python 3.12.8, NumPy 2.4.4 and PyTorch 2.6.0 it prints:". figure-reader reports 18 figures and 55 SVGs, with 0 empty drawings, 0 overflow and no errors at 1280 and 390 with a 16 px font and at 768 with a real 32 px font. The closure's only material item and both lesson-owned minor items are closed, so the topic closes. The remaining verifier references to the deleted files are shared follow-ups.
