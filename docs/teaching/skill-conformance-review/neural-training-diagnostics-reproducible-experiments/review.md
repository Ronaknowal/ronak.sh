# Neural Training Diagnostics & Reproducible Experiments — skill-conformance review

Reviewed: 2026-12-05, source as of commit eca8a984 plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed: `src/learn/data/topics/neural-training-diagnostics-reproducible-experiments.jsx` ("the topic file"; bare line numbers refer to it), `src/learn/components/lesson-labs/DiagnosticsFlowState.jsx`, `DiagnosticsFlowViews.jsx`, `DiagnosticsFlowFigures.jsx`, `DiagnosticsFlowMechanisms.jsx`, `DiagnosticsFlowProcess.jsx`, `DiagnosticsFlowRecorded.jsx`, `diagnostics-reading-flow.css`, and `public/learn-assets/neural-training-diagnostics-reproducible-experiments/`. None is modified in the working tree.

Build checked: `dist-review138` on http://localhost:4794, started 2026-12-05 08:20:48, newer than every topic source. Viewed at 1280×900, 768×1024 and 390×844 in an Edge persistent profile with a real 32 px default font (computed html font size 32px at every width).

Ledger: revision 4, content and implementation complete (6 October 2026). Recorded content hashes no longer match 18 shared files changed since (including `diagnostics-reading-flow.css`, `RemoteCodeBlock.jsx`, `lesson-flow.css` and several other topics); the lesson's own topic and lab files match.

Classification: **reading-flow rework.** The diagnostic method, the Wine experiment and every number I recomputed are sound. But all 46 drawings scroll sideways at every width, five shared cases drive most lab views so 34 of 39 working controls are more than a screen from what they change, and the case file's answers are in the body, the labs and a programme shown on the page. Recomposing the drawings and regrouping the labs touches most of the page; the practice and text repairs are targeted within it.

## Programme reruns

Python 3.12.8, NumPy 2.4.4, torch 2.6.0+cu124, scratch copies, offline variables set; nothing installed or downloaded.
- `calculations.py`: loss .3125, gradient .75, finite differences 0.75000000000000 (h .01), 0.74999999999992 (1e−4), 0.74999999999381 (1e−6); BatchNorm mode probe outputs ±0.999995 / (0.999995, 2.999985), running mean .2 and variance 1.1 — as on the page.
- `wine_diagnostics.py`: all eight runs match the page exactly (tiny 0.000794, omitted 1.062082 and 6/12; clean validation 0.019079/0.011259/0.031687, shuffled 2.476567/2.526364/2.575072 with 11/15/14 of 36; quantiles .084979/.403426/.779463 and mean slopes .759643/.012283).
- `checkpoint_replay.py`: full restore is an exact null; each omission diverges. The final distances differ from the page's table under my torch 2.6 (optimizer buffers 0.029925 versus 0.030062, RNG 0.005836 versus 0.008615, order 0.008116 versus 0.008778, scheduler 0.025904 versus 0.023765). The page labels its values with the recorded torch 2.14 environment and says they do not rank harm, so this is an environment difference, not an error.
- Recomputed independently: §1 (−5/3, 5/6, 1/6, 67/108, A=14/3, w*=5/14, 3/7); alcohol scaling 1.3080909637; neuron −1.25 → tanh −0.848284; Jacobian rows (2,3),(2,1), Ju=(−1,1), vᵀJ=(2,5), −3; shuffled mean accuracy 0.370370 and SD 0.057824; restart 1.2/1.48/1.38; mid-group −5/3, 1/6, .1, 7/30; variance .4+.6/k; floating-point groupings; every case-file answer.

## Material findings

1. [E] **Every drawing scrolls sideways at every width.** `Scene` (DiagnosticsFlowFigures.jsx:14) sizes each SVG to `width/16` rem and the CSS sets `max-width: none`, so with a 32 px font the drawings are 920–1,840 px wide in a 760 px (1280) or 350 px (390) column: 46 of 46 drawings scroll at all three widths, plus 16–22 tables and 4–8 equations. Each opens with "If needed, focus the drawing and use arrow keys or swipe…". At 390 the Wine loss plots show only the first few updates of each curve and cut off the axis title and series labels; the run-on readout "Selected filewine-seed-7.json, completed update400; all401 records" sits below (`wine-loss-390.png`). Fix: scale drawings to the column with labels at 12 px or more, recompose the wide ones into stacked panels, and turn wide tables into stacked cards.
2. [C] **Controls sit far from what they change.** Five shared cases (scalar, mode, pairs, restart, variance) drive 19 views, and several labs stack two tall drawings above their controls. Measured at 390 with a 32 px font, gap from each control to the nearest edge of each thing it changes: 34 of the 39 controls that produced a change exceed one screen (844 px); 20 are far even from a view in their own lab. Examples: "Reset measured views" 5,105 px; "Next scalar step" 2,972 px; "Pair every A with itself" 2,187 px; "Preferred direction" 1,841 px; "Loss axis scale" 1,697 px; the paired-seed checkboxes 1,010–1,610 px. Shared-case copies elsewhere are up to 18,434 px away ("BatchNorm input 1"). Fix: one state per question, controls directly under the panel they change, tall drawings split so each control sits under its own panel.
3. [D] **Case-file answers are printed, reachable or computed on the page.**
   - Changed-score practice (366–377): line 348 works exactly the same differences "−.03,.01,.05, mean .01 … SD .04"; `calculations.py` (shown in full on the page) computes `paired_practice` with mean 1/100 and variance 1/625; the editable pairs lab accepts the values.
   - Case A (512–524): the §1 scalar labs accept x=[2,3], y=[1,2], w=.25, rate .2 (ranges −5..5, −3..3, 0..0.5; rows can be removed) and print gradient −2.375 and next weight .725; `calculations.py` asserts `scalar_step([2,3],[1,2],1/4,1/5) == 29/40`.
   - Case D (558–572): the §8 restart lab accepts target 4, weight 2, rate .25, momentum .75 and one prefix step, printing 3.25 and 2.875; `calculations.py` computes `restart_practice` 13/4 and 23/8 under the comment "Independently changed practice".
   - Case B (526–540) is the Wine shuffled-label scenario of §6–§7 (three classes, all training labels fitted, validation near one third) and the §7 record (330) states the decision: "inspect label provenance before expanding the model".
   - Case C (542–556) is §5 restated, including why a linear-only model hides the defect (252–256).
   Fix: new numbers and settings outside lab ranges, new scenarios for B and C, and no practice values in shown or downloadable programmes (`experiment-protocol.md` also says the programmes "exercise the exact closed practice values").
4. [E/B] **Raw markup and run-ons in learner text.** Raw asterisks: "*pre-activation*", "*activation*" (152), "*before*", "*after*" (268), "*supplied training labels*" (290), "*Deep Learning*" and "*Accounting for Variance…*" in link text (630, 636). Run-ons: "wafter=1/6" (44), "t1<…<tn" (128), "At z 0, tanh 0=0" (164), "inputs,32" (92), "selects−log" (96, 266), "gives(2×2…" (266), "by2h" (214), "γ1/β0" (226), "repeatcount" (604); in lab readouts "row5", "same72", "seed7", "update400", "all401", "seeds3", "All12", "update6", "update7", "binary64". Every code block's download name is `neural-training-diagnostics-reproducible-experiments-example-NN.{py,txt}` (five blocks), which the brief forbids. Fix: `InlineMath`/emphasis elements, spaces, and learner-facing file names.

## Diagram and illustration gaps

None of the core ideas lacks a picture: the scalar row circuit and its reductions, called versus omitted steps, the loss parabola, split roles, the scaler, network shapes and one neuron, the tiny runs, ReLU interpolation, dependency/slot/identity paths, tanh slope and quantiles, the finite difference and Jacobian contractions, BatchNorm arithmetic, saved buffers, graph recording, aggregation, the Wine curves and final rows, paired differences and spread, shared variance, momentum checkpoints, the CPU process boundary and its omissions, RNG streams, the unfinished group, floating-point groupings and the state inventory are all drawn. They need to fit the column (finding 1).

## Minor findings

1. The §5 mode table drawing stacks its row labels ("Training / batch + graph enabled ← current", "Evaluation / saved + no_grad"…) on the column headings "same inputs" / "numeric forward outputs" (5 overlaps at every width).
2. With restart initial weight 0 the label "Signed movement ηv′=1.0000e−7; after−before…" runs past the right edge of its drawing.
3. At 390, 13 of 34 select options clip (room 281 px: "Evaluation: saved statistics" 421, "Supplied-training accuracy" 422, "Original-target errors first" 399); none at 768 or 1280.
4. The §3 "Explanation after trying" fixture (x=[1,2], y=[1,0], w=.5, gradient .75) is the same fixture §4 then works; acceptable as an in-body check, but a different one would make §4's reuse a real second case.
5. Process wording: "The supplied program has all imports" (314), "The new scratch functions" (216), "Neither new main fits Wine" (500), "the new fixed-state probes" (638); `data-provenance.md` lists `author-verification.json`.
6. PyTorch links mix 2.9 (230, 242, 420, 476, 636) and 2.14 documentation while the recorded environment is 2.14.
7. The lab readout text under the Wine plots is noticeably smaller than the prose.

## Verified clean

- No page-level horizontal overflow at 390, 768 or 1280; no console errors at load or across the sweep of all labs at 390 (every select option, number field at both ends, every button); no literal undefined/NaN/Infinity (the word "null" appears only as the lesson's term "movement null").
- `node scripts/find-jsx-comma-text.mjs` on the topic and its lab files prints nothing.
- Every number under "Programme reruns" matches the page except the environment-labelled checkpoint distances.
- Colour follows the module vocabulary (cyan supplied, amber learned, violet computed, orange dashed derivatives; named series in plots); no green. Figures precede their walk-throughs; labs open live with no prediction gate. No SVG mark outside its drawing in any swept state apart from minor 2.

Evidence kept here: `wine-loss-390.png` (the §6 loss lab at 390, first sight). Measurements and logs are in the session scratchpad under `review/b3tm/nd/`.

## Corrections

Fixer, 2026-12-05 (reading-flow rework of drawings and labs). Files changed: the topic file; `DiagnosticsFlowFigures.jsx`, `DiagnosticsFlowMechanisms.jsx`, `DiagnosticsFlowProcess.jsx`, `DiagnosticsFlowRecorded.jsx`, `DiagnosticsFlowState.jsx`, `DiagnosticsFlowViews.jsx`, `diagnostics-reading-flow.css`; public `calculations.py`, `calculation-results.json`, `diagnostic-measurements.py`, `data-provenance.md`. Added `practice-leak-check.py` here. No shared component, stylesheet or data model was edited (`diagnostics-reading-models.js`, `training-diagnostics-*.js` unchanged).

### Material findings

1. **Drawings scroll sideways — fixed.** `DiagnosticScene` now sizes every SVG to the column (`width: 100%`, `max-width: width/16 rem`) with no scroll wrapper and no "focus the drawing" hint. Every drawing was recomposed to at most 460 units wide with 17-unit labels and a dark halo, so labels render at 12.9 px in the 349 px column at 390 px with a 32 px font. Wide drawings were stacked: split roles, network (now two drawings: architecture, then the constructed neuron), dependency/slot/identity, quantiles (one lane per percentile so the coincident values near 1 stay apart), the four mode/graph paths (now four stacked blocks — this also closes minor 1), the update timeline, both Jacobian drawings, the final-row drawing (features as a 4-column grid), the CPU boundary, the omission comparison, the RNG streams, the state inventory, the shared-variance drawing, and the pair and spread drawings (spread uses a 3-column grid above four pairs). Plots are 460 wide with series named in a wrapping HTML key under the plot instead of a 220-unit right gutter. Momentum operations are drawn as compact cell chains, the two continuation branches side by side. Tables use a new `DiagnosticTable`: cells wrap, then each row becomes a labelled card when the table still does not fit, and the 72-row final-prediction table shows 12 rows with a "Show all" button. Long display equations are split into `gathered`/`aligned` lines. Measured (scratchpad `fix-dl42/chk/page-*.json`): 0 sideways scrollers, 0 page overflow, 0 KaTeX displays scrolling, 0 clipped select options and no SVG text under 12 px at 390, 768 and 1280 with a 32 px font; smallest label in every drawing 12.9 px at 390.
2. **Controls far from what they change — fixed.** The five shared cases are gone: `DiagnosticsFlowState.jsx` now exports hooks and every lab owns its state, so no control changes another section's figure. Each lab reads drawing → controls (the ones that change the most views first) → readout → tables. Changes per lab: the §1 movement lab now holds the pin/restore controls (the pinned copy is a second readout line rather than a separate lab and table); the §1 rate plot has its own rate control; the §5 buffer, graph and linear labs each have their own mode control; the Wine loss lab puts its axis, update and seed controls between the clean and shuffled plots; the accuracy lab has its own seed; the final-row lab uses one combined "CSV row" select (training and validation rows) instead of role + row, and the 72-row table of every final row is now its own lab with its own run and sort controls directly above it; the recorded pairs lab and the editable pairs lab draw the spread directly under their controls (the two separate spread labs are merged in); in the editable lab the unit and direction declarations sit just above the pair drawing; the momentum continuation lab and the CPU omission lab dropped their duplicate step-number fields (Previous/Next remain; the update is printed in the drawing), and the seven-update omission table is now its own small lab with its own treatment control. The spread drawing was recomposed as a compact chain (about half its former height) and plot keys sit above their plots. Number fields pair up two per line at narrow widths. Final measurement with `ctrlgap.cjs` (all 80 controls, gap to the nearest edge of each thing it changes, 32 px default font): 0 controls over one viewport at 390, 768 and 1280 (the review measured 34 of 39 over at 390). The first measurements of this rework also exposed controls that remounted (keyed number fields) and were skipped; the keys were removed so every control is measured.
3. **Practice answers on the page — fixed.** New setups, recomputed, and checked by `practice-leak-check.py` (36 checks, PASS) against the body outside the practice blocks, all lab and drawing sources, and the downloadable programmes and records, plus lab ranges:
   - Changed-score practice: paired validation perplexities A [212, 198, 225, 240], B [205, 201, 214, 229]; differences [−7, 3, −11, −11], mean −6.5, squares sum 131, variance 43.67, SD 6.61. The editable pairs lab accepts scores up to 100 only, so the setup cannot be entered.
   - Case A: x = [6, 1], y = [2, 4], w = 0.5, rate 0.02; gradient 1.25, next weight 0.475. Every scalar lab limits x to [−5, 5].
   - Case B: a new scenario (ReLU house-price regression with unscaled targets whose hidden units die after one huge update; separate this from a skipped step and a detached layer). Case C: a new scenario (frozen fine-tuned backbone whose BatchNorm buffers drift in training mode although no parameter changes). Neither restates sections 5–7.
   - Case D: L = (w − 6)²/2, w₀ = 2, η = 0.25, μ = 0.6; w₁ = 3, v₁ = −4; full state v₂ = −5.4, w₂ = 4.35; reset w₂ = 3.75. The checkpoint lab's target is limited to [−5, 5] and the continuation lab fixes it at 3.
   - `calculations.py` no longer computes the Case A, Case D or paired-practice answers (and its "Author" docstring is gone). It was rerun here (Python 3.12.8, NumPy 2.4.4, torch 2.6.0+cu124): `calculation-results.json` is byte-for-byte the stored record minus the three removed entries, so no recorded value changed. `diagnostic-measurements.py` printed the retired practice pairs; it now prints the lab's starting pairs and was rerun (NumPy only).
   - The §3 "Explanation after trying" uses x = [1, 3], y = [2, 0] (gradient 1.5, weight 0.35) instead of the §4 example — this closes minor 4.
   - `experiment-protocol.md` still says the programmes exercise "the exact closed practice values". It is not edited because `wine-results.json` records its SHA-256 as the pre-registered protocol; `data-provenance.md` now says the protocol is kept exactly as written for that reason. A reviewer may decide whether that sentence needs a note.
4. **Raw markup and run-ons — fixed.** Asterisks replaced with `<em>` (pre-activation/activation, before/after, the training-label phrase, both titles in the resource lists); run-ons fixed (`w_after` as typeset math, `t_1 < … < t_n`, "At z = 0, tanh 0 = 0", "13 inputs, 32", "selects the −log", "gives (2×2 + 1×8)/3", "by 2h", "γ = 1 and β = 0", "repeat count") and every lab string, title and description rewritten with spaces ("row 5", "seed 7", "update 400", "all 401", "binary64: …"). All five code blocks have learner-facing names: `finite_difference_check.py`, `finite_difference_check-output.txt`, `run_wine_diagnostics.sh`, `wine_update_excerpt.py`, `run_checkpoint_replay.sh`. The finite-difference program was rerun here and printed exactly the shown output.

### Minor findings

1. Mode-table label overlap: fixed by the stacked four-block drawing (labels above their own cells).
2. Restart label overflow: the momentum drawing now prints one short "name = value" per cell; the longest reachable value (e.g. `ηv′ = −1.2346e−7`) fits its 205-unit cell.
3. Select options clipping at 390: selects take a full row and shorter option texts; 0 clipped options at all widths.
4. §3 explanation repeats §4's example: changed (see finding 3).
5. Process wording: "supplied program", "new scratch functions", "Neither new main", "new fixed-state probes" and the remaining author-style "supplied/retained/original/earlier" uses were rewritten; "supplied target" is now "the targets used in training" and "original target" "true target" throughout prose, drawings and tables. `data-provenance.md` was rewritten for learners (no `author-verification.json`, no repo paths, spaced numbers, a file table, the environment, and the PyTorch-version note on checkpoint distances).
6. PyTorch 2.9 links: all six now point to 2.14 documentation.
7. Small readout text under the Wine plots: readouts are 1em; the per-update values are a wrapping table.

### Checkpoint distances

Kept as recorded under PyTorch 2.14.0+cpu. The table caption and the following paragraph now name that environment and say that other versions reproduce the exact full-restore null and a divergence for every omission but give different final distances (the review's torch 2.6 rerun shows this).

### Removed on purpose

- The "If needed, focus the drawing and use arrow keys or swipe…" hint above every drawing (nothing scrolls now).
- The separate pinned-baseline lab and its two tables: the pinned copy is now a readout line in the movement lab (same values: rows, w, η, gradient, next w). The two separate spread labs are merged into the pairs labs (drawings unchanged in content).
- The duplicate "inspected update" / "continued update" number fields beside Previous/Next buttons.
- Old Cases B and C (replaced by new scenarios; their mechanisms remain taught in sections 5–7).
- Sentences that described the old shared-case wiring ("Treatment/role/row controls operate this final-row view…", "the current shared trace exposes…").

### Verification (final build, Edge with a 32 px default font)

- Page check at 390, 768 and 1280: no sideways scrollers, no page overflow, no scrolling equations, no clipped select option, no SVG text under 12 px, no console errors.
- Label/stroke check (`labelcheck.cjs`) at 390 and 768 across every lab state it drives: 0 issues. Fill-over-label, box-edge and arrow-through-text checks at 390: 0. Text-clip check at 390 with every disclosure open: 0. Word-break check: no broken words. Smallest drawing label 12.9 px at 390.
- `node scripts/find-jsx-comma-text.mjs` on the topic and lab files: no output. `practice-leak-check.py`: PASS (36 checks).
- Evidence kept outside the repo (session scratchpad `fix-dl42/`): `chk/gap-*.json`, `chk/page-*.json`, `chk/labelcheck-*.json`, `all6.out`, and screenshots of the movement, dependency, mode, Wine loss, final-row, pairs, continuation and omission labs at 390.

### Still open

- `experiment-protocol.md` keeps its sentence about exercising "the exact closed practice values" (hash-pinned in `wine-results.json`; see finding 3).
- The packet copies under `docs/teaching/drafts/neural-training-diagnostics-reproducible-experiments/` were not edited (outside this fixer's file scope), so the old verifier `scripts/check-training-diagnostics-models.mjs`, which requires public and draft copies to be identical, will now report `calculations.py`, `calculation-results.json` and `data-provenance.md` as different. The coordinator should decide whether to sync the drafts or retire that verifier.
- `diagnostic-library-bridge.py` was not rerun (no torch/teaching-autodiff change was made to it).

## Closure (round 1), 2026-12-06

Reviewer: independent closure reviewer (did not write the fixes). Build: `dist-review149` on http://localhost:4797, build started 00:57:49 on 6 December. Every topic source is older: topic file 5 Dec 15:27, lab files and CSS 5 Dec 13:25–23:55, public assets 5 Dec 13:33 or earlier, shared `Code.jsx`, `LessonCodeDownloads.jsx`, `FileName.jsx` and `learning-base.css` 4 Dec. Edge persistent profiles with a real 32 px default font (computed html font size 32px) at 390×844, 768×1024 and 1280×900, plus one pass at 1280 with the normal 16 px font. Every lab was scrolled into view so the recorded Wine files and remote programs loaded before measuring.

**Verdict: not accepted. Four blocking defects, listed below.** Most of the rework holds: nothing scrolls sideways, every drawing is at most 460 units wide, labels are 12.93 px or larger at 390, tables become cards, every lab owns its own state, the new practices are correct and do not leak, and the programs reproduce their stored outputs.

### Blocking defects

1. **Two KaTeX strings in the topic file lost their backslashes (new in this fix).** Both are single-backslash TeX inside JS string literals:
   - Line 43, `w_{\text{after}}=1/6`: `\t` becomes a tab, so the page shows *w* with subscript "extafter" (`math0.png`).
   - Line 125, `t_1<\dots<t_n`: `\d` becomes `d`, so the page shows "t₁ < dots < tₙ" (`math1.png`).
   Fix: change both to `\\text` and `\\dots`. Then rescan the rendered KaTeX text.
2. **`experiment-protocol.md` must be revised, and `wine-results.json` regenerated by a rerun.** Learners see this file: §6 tells them to download it, the downloads list links it, and `wine_diagnostics.py` hashes it. It is headed "# Author calculation protocol". It says the programs "exercise the exact closed practice values", which is now false because no program computes any practice. It also uses "Retain" and "supplied-target and original-target". The bar treats revision and author words in linked documents as material.
   The hash can be regenerated by a rerun, so leaving the file unchanged is not necessary. I reran `wine_diagnostics.py` offline in a scratch copy (Python 3.12.8, NumPy 2.4.4, torch 2.6.0+cu124). `input_sha256`, `training_mean`, `training_scale`, `activation_probe` and all eight `runs` are identical to the stored `wine-results.json`; only `environment` differs. The per-seed and pairs extracts contain no hash or environment, so they do not change.
   Fix: reword the protocol without its process words or the practice clause, rerun `wine_diagnostics.py`, and replace `wine-results.json` with the actual output. Then update the environment statements: the §6 sentence "The programs were actually run with Python 3.12.14, NumPy 2.3.5 and PyTorch 2.14.0+cpu…" and the `data-provenance.md` Environment section. They must name the Wine rerun's environment and keep PyTorch 2.14.0+cpu for the checkpoint results. Alternatively, rerun under the original 2.14 environment if it is available.
3. **The Wine loss lab's update and seed controls are more than one screen from the table they change.** The per-update table ("wine-seed-7.json, after update N") sits below the second plot. With a 32 px font, the gap from "Completed update" to the table is 911 px at 390 (limit 844) and 1,018 px at 1280 (limit 900). The gap from "Initialization seed" is 993 px at 1280. Both are within the limit at 768 (969/945 of 1024).
   The fixer's `ctrlgap.cjs` missed these because it typed 200.1 into an integer field; the field rejected the value, so nothing changed. Fix: move the per-update table (or a compact per-update readout) directly under the controls, before the second plot, or otherwise bring it within one viewport. Then re-measure with a value the field accepts.
4. **Words split mid-word at 390 (new in this fix).** The two-fields-per-line number layout splits "BatchNor|m input 1" and "BatchNor|m input 2" (§5 inputs lab) and "Momentu|m μ" (both §8 restart labs). The "Observations and the questions they raise" cards split "inspection/intervent|ion", because card `dd` cells inherit `overflow-wrap: anywhere`.
   Fix: give number-field labels `overflow-wrap: normal` or a full row when the label is long, and add a break opportunity after "/" (or reword) in the card text.

### Practices: recomputed and checked for leaks

- Changed-score practice: differences [−7, 3, −11, −11], mean −6.5, squared deviations sum to 131, variance 43.67, SD 6.61. Correct.
- Case A: residuals 1 and −3.5, gradient 1.25, next weight 0.475. Correct.
- Case D: v₁ = −4, w₁ = 3, g₁ = −3; with full state v₂ = −5.4 and w₂ = 4.35; with velocity reset w₂ = 3.75; with μ = 0 the two agree. Correct, and the convention matches the page's v = μv + g.
- ReLU transfer: c₁ = −3, c₂ = 13. Variance transfer: 0.3.
- The §3 explanation: gradient 1.5, weight 0.35.
- Case B is a new scenario and is technically sound: a huge first step kills every ReLU unit, giving equal outputs on every row and exact zero hidden gradients. A detached layer instead leaves gradients as `None` with some units still active. The diagnostic separates the two.
- Case C is a sound transfer of §5: BatchNorm running statistics are buffers and update in training mode even when `requires_grad=False`. The fix and the buffer-level check are correct.
- Neither Case B nor Case C restates sections 5–7. The body never mentions house prices, dead units, freezing or fine-tuning.
- `practice-leak-check.py` passes (36 checks). I checked independently:
  - The scalar labs limit x to ±5, and NeuralNumber rejects values outside that range rather than clamping them.
  - The restart target is limited to ±5 or fixed at 3.
  - Pair scores are limited to 100 or less.
  - The variance lab's private variance is fixed at 0.6.
  - No control combination enters any practice setup.
  - The retired answers 29/40, 13/4, 23/8, 1/625, −2.375, 0.725, 3.25 and 2.875 are gone from the topic, labs, programs and records.

### Programs rerun offline

All runs used scratch copies with the offline variables set; nothing was downloaded.
- `calculations.py` wrote a `calculation-results.json` byte-identical to the stored file, which is the HEAD record minus `paired_practice`, `independent_case_a` and `restart_practice`.
- `diagnostic-measurements.py` prints the lab's starting pairs (mean −0.033333, SD 0.076376). It prints no practice answer.
- The shown `finite_difference_check.py` prints exactly the four shown output lines.
- `wine_diagnostics.py`: see blocking item 2.
- `diagnostic-library-bridge.py` and `checkpoint_replay.py` are unchanged, so I did not rerun them.

### Labs, drawings and tables

- `gap.cjs` operated all 79 controls at 390, 768 and 1280. It drove each control to its other end, or chose another option, and diffed every drawing, table, key and readout on the page.
  - No control changed anything outside its own lab, so every lab now owns its state.
  - The pin and restore controls work inside the §1 movement lab.
  - The spread drawings change with their pairs labs.
  - The combined "CSV row" selector and the selects above the editable pairs drawing work.
  - The only gaps over a viewport are those in blocking item 3. The largest other gaps are about 800 px at 390.
- `page.cjs`, 32 px font at all three widths:
  - Page overflow is 0 on direct load.
  - The only sideways scrollers are `pre` code blocks (a known shared follow-up).
  - All 45 drawings have a viewBox of 460 or less, and no text falls outside its viewBox.
  - The smallest label is 12.93 px at 390, 25.6 px at 768 and 28.1 px at 1280.
  - All 18 tables are cards at 390 (10 at 768, 7 at 1280) and none overflows. The 72-row table shows 12 rows with "Show all".
  - No select option is clipped. Select text shrinks to 16.1 px at 390; see minor items.
  - There are no console errors, no raw TeX or asterisks outside code, and no "example-NN" names. The five code blocks have learner-facing names.
- At 1280 with the 16 px font, tables render as styled tables, drawings and labs are styled, and nothing overflows. The CSS braces balance (`diagnostics-reading-flow.css` 40/40, `neural-lesson-elements.css` 44/44).
- I looked at every lab and table at 390, and at a selection at 1280 with the 16 px font. I checked these values against the maths and found them correct:
  - row circuit; means; called and omitted update; rate parabola (current 0, next 0.1667, optimum 0.3571)
  - scaler: 1.308091
  - ReLU interpolation, including the peak at t = 1 and f(2) = −1
  - tanh slope: 0.070651 × 3 = 0.211952
  - finite difference: 0.015/0.02 = 0.75
  - Jacobian contractions: −3, (2, 5)
  - BatchNorm in four modes: 0.2/1.1 and 0.999995/2.999985
  - linear map: 3, 7
  - aggregation: 4 against 5
  - Wine curves and row (−ln 0.861313 = 0.149298); the 72-row table (50 wrong on true targets)
  - recorded and editable pairs and their spreads
  - momentum checkpoint: 1.48/1.38; group continuation: −5/3, −1, −7/3
  - floating-point groupings; CPU, RNG and state drawings
- `node scripts/find-jsx-comma-text.mjs` prints nothing for the topic and lab files. No JSX line-break run-ons were found.
- Ledger: all 27 SHA-256 hashes in `ledger-row-proposal.json` match the current raw bytes.

### Compared with HEAD

The word diff of the topic file shows no lost correct content. Removed passages are:
- the old Cases B and C and their answers
- the retired practice values
- the shared-case wiring sentences
- the "focus the drawing" hint
- the pinned and spread lab mounts, which were merged into the movement and pairs labs

The training-row-5 / validation-row-120 paragraph and every recorded table value are still present.

### Minor (not blocking)

- Prose splits mid-word at 390 with a 32 px font where no break point exists: ".0007944487170047379", "activation/logits/objective", "step→scheduler→clear", "gradients/denominator", and the "wine_diagnostics.py" and "checkpoint_replay.py" titles of the remote code blocks.
- Programming uses of "fixture" and "supplied" remain: `calculations.py` has `fixtures` and `scalar_fault_fixtures` / `paired_fresh_loss_fixture`, and `wine_diagnostics.py` and its excerpt have `supplied_targets` / `train_supplied`. These are plain programming names, but the bar lists both words.
- Select text is set to `min(1em, 4.6cqi)`, which renders at 16.1 px in a 32 px page at 390. It is legible but half the body size.
- The §1 rate plot's y ticks read 5.075 and 2.5375. Round ticks would read more easily.
- The Case B stem already says the loss "creeps down … as fast as the output bias moves", which implies that the step runs. Consider dropping that clause so the separating check carries the inference.
- Still open from the fixer and known: the stale `docs/teaching/drafts` copies and `scripts/check-training-diagnostics-models.mjs`.

Evidence (session scratchpad `closure/ntd149/`):
- page checks: `page-390.json`, `page-768.json`, `page-1280.json`, `page-1280-16.json`
- control gaps: `gap-390.json`, `gap-768.json`, `gap-1280.json` and their `.out` files
- `math0.png` and `math1.png` (the damaged TeX)
- lab screenshots: `shots2/`, and the montages in `mont2/` (390) and `mont16/` (1280, 16 px)
- program reruns: `run/` (`wine-results.json`, `calculation-results.json`, `fd.py`)
- scripts: `page.cjs`, `gap.cjs`, `probe.cjs`, `probe2.cjs`, `shots.cjs`, `bs.py`


## Corrections (closure round 1)

Fixer: small-fix agent, 6 December 2026. Build `dist-fix-dl42` on port 7113 (vite build + preview, strict port); Edge persistent profile with a 32 px default font at 390×844, 768×1024 and 1280×900. Evidence: session scratchpad `fix-dl42r1/` (`gap-*.json`, `gapsum2.txt`, `page-*.json`, `wine-1280.png`, `bn-390.png`, `mom-390.png`, `rate-390.png`, `run/`).

1. **TeX backslashes.** `w_{\\text{after}}` and `t_1<\\dots<t_n` now use doubled backslashes (edited by Python script). The rendered KaTeX reads w<sub>after</sub> = 1/6 and t₁ < ⋯ < tₙ; `ctl2.mjs` reports no hit for this topic.
2. **Experiment plan and Wine rerun.** `experiment-protocol.md` is now headed "Experiment plan for the Wine and checkpoint runs" and is written in learner terms: no "Author", "Retain" or "supplied-target/original-target" (now "against the shuffled labels the model was trained on, and against the true labels"), and the false practice-values clause is replaced by a plain statement that every number comes from a program or shown exact arithmetic and that the figures illustrate the results. `wine_diagnostics.py` was rerun offline in a scratch copy (Python 3.12.8, NumPy 2.4.4, torch 2.6.0+cu124) and its output copied verbatim over `wine-results.json`: `training_mean`, `training_scale`, `activation_probe` and all eight `runs` are identical; only `environment` and the protocol hash changed. The §6 environment sentence and the `data-provenance.md` Environment section now name the 3.12.8 / 2.4.4 / 2.6.0+cu124 Wine rerun, note that the earlier 2.14.0+cpu run gave identical numbers, and keep PyTorch 2.14.0+cpu for the checkpoint results. The provenance file table no longer says the plan is "kept exactly as written". The closing sources sentence was adjusted to match. The optional "fixture"/"supplied" identifier renames were not made: `supplied_target(s)`/`train_supplied` are JSON keys read by the labs and extracts.
3. **Wine loss lab distance.** The lab now runs: shared key (static; the selected point is named "validation loss at the selected update"), clean plot, loss-axis / completed-update / seed controls, shuffled plot (no second key; `DiagnosticPlot` gained an optional `keyed` prop, default true), then one readout with every per-update value for both treatments (it replaces the 7-column per-update table, which at 390 became 1,880 px of cards). Re-measured with `gap.cjs` (which enters the valid integer 0 into "Completed update"): largest gaps 596 (390), 835 (768), 883 (1280); "Initialization seed" 427 / 666 / 714. No control anywhere on the page is over a viewport (see `gapsum2.txt`). The prose after the lab describes the new arrangement.
4. **Mid-word splits.** Number fields in diagnostics control rows now use `overflow-wrap: normal` and `min-width: min-content`, so "BatchNorm input 2" and "Momentum μ" wrap at spaces or move to their own row instead of splitting; the observation card says "inspection or intervention". The whole-page split sweep at 390 now finds only the four known prose minors (".0007944487170047379", "activation/logits/objective", "step→scheduler→clear", "gradients/denominator"); none at 768 or 1280. Page overflow 0, no element wider than its column, smallest SVG label 12.93 px at 390, no console errors.

Minors: the §1 rate plot y ticks are now round (0, 2.5, 5 for the starting case); the Case B stem no longer says the loss "creeps down … as fast as the output bias moves" (`practice-leak-check.py` still passes, 36 checks). Hashes in `ledger-row-proposal.json` refreshed from raw bytes.

## Closure recheck (round 2), 2026-12-06

Reviewer: independent closure reviewer (did not write the fixes). Build `dist-review155` on http://localhost:4795, build started 04:28:56. Every topic source is older: the newest are the topic file and lab files at 02:29:55, the CSS at 02:42:11, and `experiment-protocol.md`, `wine-results.json` and `data-provenance.md` at 01:44–01:46. Scope: the round-1 blocking items, the fixer's "Corrections (closure round 1)", and regressions. Edge persistent profile with a real 32 px default font at 390×844, 768×1024 and 1280×900, plus 1280 with the normal 16 px font.

**Verdict: ACCEPT.** All four round-1 blocking items are closed and no regression was found.

1. **TeX.** The rendered KaTeX reads "w after = 1/6" (subscript "after") and "t₁ < ⋯ < tₙ". No rendered KaTeX shows "extafter", "imes" or "rac" damage. `ctl2.mjs`, run from the repo root, scanned 2,540 files and found 14 hits, none of them in this topic.
2. **Plan, rerun and environment.**
   - `experiment-protocol.md` no longer contains "Author", "Retain", "supplied/original-target" or the practice-values clause.
   - I reran `wine_diagnostics.py` offline in a scratch copy (Python 3.12.8, NumPy 2.4.4, torch 2.6.0+cu124). Its `wine-results.json` is byte-identical to the stored file.
   - The stored `experiment-protocol.md` hash equals the SHA-256 of the served protocol file, and the served copies of all three files match the repo.
   - The HEAD diff of `wine-results.json` changes only `environment` and the protocol hash.
   - The §6 sentence and the `data-provenance.md` Environment section agree: the Wine rerun used 3.12.8 / 2.4.4 / 2.6.0+cu124, the earlier 2.14.0+cpu run gave identical numbers, and the checkpoint results come from 2.14.0+cpu.
3. **Wine loss lab.**
   - **Nothing lost against HEAD.** The new readout gives all six per-update values for both treatments, plus the file name and update: training loss and accuracy on the targets used, training loss and accuracy on the true targets, and validation loss and accuracy. These are exactly the old 7-column table's values. The seed-3, update-1 readout matches `wine-seed-3.json` trace[1].
   - **Gaps with valid integer inputs.** I entered update values 0, 1, 57, 200, 399 and 400 for each of seeds 3, 7 and 19, and checked that the readout applied each value.
     - Maximum gap from "Completed update" to the readout: 596 at 390, 835 at 768 and 883 at 1280 (limits 844, 1024 and 900).
     - Maximum gap from "Initialization seed": 427, 666 and 714.
   - **The rest of the page.** The full `gap.cjs` sweep at all three widths operated 78 controls. No control exceeds a viewport, and no control changes anything outside its own lab. The non-changing controls are the same 11 as in round 1 (resets already in their initial state, plus the movement-lab row select and pin restore, and the pairs-lab pair select).
4. **Mid-word splits.**
   - "BatchNorm input 1/2", "Momentum μ" (both labs) and "inspection or intervention" each render with every word on a single line at 390, and I confirmed this by looking at screenshots.
   - The whole-page sweep at 390 finds only the four known prose minors. There are none at 768, at 1280, or at 1280 with the 16 px font.

Other listed items:
- The rate plot's y ticks read 0, 2.5 and 5. The current (0), next (0.166667) and optimum (0.357143) markers sit on their coordinates.
- The Case B stem no longer says the loss creeps down.
- `practice-leak-check.py` passes (36 checks). `find-jsx-comma-text.mjs` prints nothing.

Regression checks: page overflow is 0 on direct load at every width. The only sideways scrollers are code blocks. The 45 drawings have viewBoxes of 460 or less and no text outside them; the smallest label is 12.93 px at 390. The 17 tables do not overflow. No select option is clipped, and there are no console errors. CSS braces balance (`diagnostics-reading-flow.css` 41/41).

Ledger: all 27 SHA-256 hashes in `ledger-row-proposal.json` match the raw bytes. `previousRevisions` holds revisions 1–4:
- Entries 1–3 equal the current row's `previousRevisions` in `lesson-delivery-progress.json`.
- Entry 4 equals the current row (revision 4) with its `previousRevisions` removed.
- The current ledger row is unchanged from HEAD.

Minor (not blocking):
- The Case B title "a loss that stops falling after one update" is slightly at odds with its own mechanism. With every ReLU dead, the output bias still trains, so the loss keeps falling slowly toward the target variance. A title such as "identical predictions after one update" would be exact.
- `data-provenance.md` says the results were "recorded" with the named environment. This is plain usage, so I did not raise it.
- The 883 px gap at 1280 is within the limit but has only 17 px of margin.
- The round-1 minors still open are the prose splits, the select font, the programme identifier names, and the stale drafts.

Evidence (session scratchpad `closure/ntd155/`):
- `wine-{390,768,1280}.json` and `.png` (Wine loss lab)
- `gap-*.json` and `gap-*.out` (control gaps)
- `page-*.json` (page checks)
- `check-390.json`, `ck-390-*.png` and `rate-390.png` (TeX, labels, rate ticks)
- `ctl2.out` (TeX scan)
- `run/` (Wine rerun)
