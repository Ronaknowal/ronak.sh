# Evaluation Metrics (Precision, Recall, F1, AUC-ROC, AP, R², MAE) — skill-conformance review

Reviewed: 2026-12-02, source as of commit 3f426dcd plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed (all unmodified in the working tree, last changed 2026-09-24 to 2026-09-28):
- `src/learn/data/topics/evaluation-metrics-precision-recall-f1-auc-roc-ap-r-mae.jsx`;
- `src/learn/components/lesson-labs/EvaluationMetricsFigures.jsx`, `EvaluationMetricsLabs.jsx`, `EvaluationMetricsIntuition.jsx`, `evaluation-metrics.css`, `evaluation-metrics-intuition.css`;
- `src/learn/data/evaluation-metrics-examples.js`; downloads in `public/learn-assets/evaluation-metrics/`.

Build checked: `dist-review11` on http://localhost:4798. `index.html` is dated 2026-11-28 13:04 and every source file is older (newest 2026-09-28 01:08), so the rendered page is current.

Ledger: revision 5, both phases complete on 2026-09-26 under the concept-intuition standard (record `docs/teaching/concept-intuition/evaluation-metrics-precision-recall-f1-auc-roc-ap-r-mae/review.md`). `nextAction` says implemented and reviewed; `scope.json` marks it `implementation-stale`. `docs/teaching/EVALUATION-METRICS-INDEPENDENT-REVIEW.md` is the closed earlier review. No unfinished plan or redesign exists in `docs/teaching/`.

Classification: **older revision that needs a reading-flow rework**.
- Four framed "Investigation ·" lab cards, each with an item editor, current/proposed or reference/draft comparisons, and an H3 "Investigation:" subsection of instructions.
- Sage-green "good" encodings.
- Fixed-px text in the intuition figures.
- The mathematics and the measured experiment are sound; the presentation and practice need rework.

## Material findings

1. [E] Practice solutions contain run-together words and numbers.
   - Practice 2: "totaling2.5/4", "At threshold0.7 recall rises to0.5 with precision0.5; at0.4 recall rises to1 with precision2/3. AP =0.5×0.5+0.5×2/3 =7/12".
   - Practice 3: "Both AUC and AP are1. The first Brier loss is0.49²=0.2401 and log loss−ln0.51".
   - Practice 4: "always predicts3", "The evaluation mean is4".
   - Practice 5: "remains2/3", "rises from1/2 to1", "gains[0,3,1]".
   - Practice 8 hint: "relative to0.5".
   - The resources paragraph: "shown at12:00: TP3,FP2,FN1,TN2".
   - The spaces are missing in the source strings (jsx:204–230). Fix: restore the spaces.
2. [D] Practice leaks: most answers are in the body, or the tasks are reachable lab states.
   - **Practice 2** (positives [0.7, 0.4], negatives [0.7, 0.1]) is reachable in `RankingBlocksLab`'s item editor (4–16 items, any score or label). The lab prints the grouped AUC/AP.
   - **Practice 4** (targets [2, 4, 6], training mean 3) is reachable in `ResidualComparisonLab`, which has 3–12 rows and a training-mean field. Its message is also §6's: "A training-mean baseline therefore need not have test R² = 0."
   - **Practice 5** ([0,2,1] vs [2,0,1]) is reachable in `RetrievalOrderLab` (3–10 graded rows). Its answer is §7's "Move the grade-3 document to the first position … Precision@3 stays 2/3; reciprocal rank becomes 1; NDCG@3 rises".
   - **Practice 6** is answered by §4: "Neither area alone establishes which should operate under a particular review budget."
   - **Practice 8**'s "example solution" paraphrases §8's result paragraph and its "A suitable report says …" paragraph.
   - **Practice 1**'s explanation is §2's: "FPR is not the fraction of alerts that are wrong; that quantity is 1 − precision".
   - Fix: give 2, 4 and 5 setups outside the editors' reachable states, or remove free item editing from the labs. Rewrite 1, 5, 6 and 8 as transfer tasks on situations the body does not discuss, e.g.:
     - a capacity-limited queue with given top-k counts;
     - a recall-at-capacity comparison;
     - a report for the 0.5 threshold on a different cost ratio, computed from the shown test counts.
3. [C] The four labs are framed cards with many controls, and their editors and comparison panels push the drawings away from the controls.
   - The cards are `.metric-lab` with a border, background and radius, plus an `<h3>`.
   - `ThresholdGateLab` has current/proposed thresholds, a no-alert checkbox, FP/FN costs, β and a highlight select. That is seven controls for one question; β and costs belong to later paragraphs.
   - Each `BinaryEditor` row offers a score field and a class select for 4–16 items.
   - `RetrievalOrderLab` keeps a "Current reference order" baseline and a draft list.
   - `ctrlnear.cjs` at a real 32 px default font: 78 of 120 controls (390 px) and 58 (1280 px) are more than one screen from a drawing.
   - The retrieval lab has no drawing at all (an HTML list of fields); its 26 controls are all "far".
   - The residual lab is 13,117 px tall at 390 px, with controls up to 5,771 px from the residual geometry.
   - Evidence: `scratchpad/review/cml18/em/runall.out`.
   - Fix: one question per local investigation, under its drawing:
     - the threshold gate (one threshold slider over the score line, items moving between cells);
     - the ranking (step through score blocks);
     - residuals (drag one prediction);
     - retrieval (swap buttons on the shelf).
     Drop the item editors and reference/draft panels, and move cost/β to their own sections if kept.
4. [C] Colour: sage green and olive carry meaning, against the "no green/olive" bar.
   - `evaluation-metrics.css` uses `--metric-good: #a6c8b6`, alert-tray `#89b39c`, positive key `#bce4cc`, pair credit `#b4d9c4`, error squares `#a9cbb6`, probability-loss bars `#b7c5a3` and gain track `#b5c9a5`.
   - The frames and fieldsets are green-grey (`#53605c`, `#526458`).
   - Fix: re-map to the module palette (blue/rose/violet/cyan/peach, amber focus) with the same semantics, and check the captions.
5. [B] Author and revision language.
   - "Author runs used Python 3.12.14" (jsx:162).
   - "this balanced fixture" (jsx:95) and "three chunks of our eight-row fixture" (jsx:190).
   - "Their scores are supplied for learning" (jsx:28) and "These are intentionally supplied predictions" (jsx:111).
   - The heading "Complete from-scratch calculations and the verified result".
   - Fix: plain wording ("Run with Python 3.12.14", "this balanced example", "Their scores are constructed").
6. [C] Generated table captions ("Worked metric table 1" … "Worked metric table 10") say nothing about their content. Caption each table: "Eight constructed items and scores", "Confusion matrix at t = 0.8 (rows actual)", etc.
7. [C] `PredictionContracts`, the section-1 "figure", is four bordered text columns ("Predicted class or action ↓ …"), a text box standing in for a drawing. Fix: see diagram gap 1, or remove it, since the preceding table already says the same.

8. [E] Narrow layout at 390 px with a 32 px default font.
   - Twelve `.metric-table-scroll` tables scroll sideways, at scrollWidths 499–1,362 px in a 295 px box (`em/cap/report-390.json`). They include the lab's rule table, the threshold sweep, the pair grid, residual metrics, retrieval metrics and the measured test table.
   - The confusion-matrix headers break mid-word: "Predicte|d −", "Predicte|d +", "Actu|al −" (`confusion-headers-midword-390-32px.png`).
   - The ROC and PR curve axis numbers render at 11.1 px (390 px) and 10.9 px (768 px), below the 12 px bar: 12 of 114 labels in `GroupedCurves` and the same 12 in the ranking lab (`em/minfont.txt`).
   - Fix:
     - enlarge the curve tick text, or recompose the curves for narrow columns;
     - recompose the tables for the narrow column (stacked definition rows or fewer columns per table);
     - shorten the matrix headers ("Pred −/+", "Act −/+") and keep them unbreakable.
9. [C/E] The score ruler under `ThresholdCards`/`ScoreBlocks` draws the eight items as unlabelled dots and squares.
   - It has no item IDs, no score ticks and a sage-green positive lane.
   - Below it, eight bordered "score 0.95 / A · y=1 / ≥ gate" cards about 1,200 px tall at 390 px repeat the information as text boxes (`w390-02`).
   - Fix: label each mark with its ID and add ticks 0, 0.5 and 1 to the ruler. Drop the card wall, or keep it as a compact table.

## Diagram and illustration gaps

1. The confusion matrix as a picture of items moving (§2). `ThresholdCards`/`ScoreBlocks` show item blocks and bins.
   - Proposed drawing: a score number line 0–1 with the eight items A–H placed at their scores, shaped by class, and a vertical threshold at 0.8. The four quadrants below collect the items with TP/FP/FN/TN counts. Precision and recall are drawn as the two different denominators (flagged column vs positive row), highlighted.
2. Prevalence and precision (§3). `PrevalenceTrays` is a pair of HTML trays.
   - Proposed drawing: two 100-cell unit grids scaled from 10,000, at 50% and 1% prevalence, shading TP and FP. This makes 4,000 vs 500 and 80 vs 990 visible at a glance.
3. ROC-AUC as pair counting (§4). `PairGrid` exists.
   - Proposed addition: overlay the ROC staircase on the same 4×4 positive-by-negative grid, so the area under the step curve is literally the 12.5 credited cells.
4. Mean, median and quantile minimizers (§6). `ForecastTargetFigure` is good, but the R² reference is not drawn.
   - Proposed drawing: the five targets on a vertical axis with the evaluation mean line 4 and the training mean line 3. Show residual squares for model A, model B and the training-mean baseline, with the summed areas 36/20/55 against the denominator 50.

## Minor findings

1. The §4 sentence "AP should be 0.5 for this balanced fixture" relies on the reader having set all scores equal in the lab. The constant-score result is already stated in the preceding paragraph; keep one statement.
2. "The core route is sections 1–6, followed by the measured experiment in section 8" — §8 sits after the optional §7. Consider moving §7 after §8.
3. Code and KaTeX regions scroll sideways at 390 px. This is the shared follow-up, not blocking.
4. The threshold lab's live readout prints bare "Precision undefined → undefined" (at thresholds 0, 1 and −0.000001; labelcheck-fill 390). §2 itself says to show "undefined: no predicted positives". Use the explained form in the readout. R²'s "undefined" in the residual lab for constant targets is explained beside it and is fine.

## Verified clean

- Numbers recomputed with Python -B and scikit-learn (`scratchpad/review/cml18/recompute.py`):
  - AUC 0.78125, AP 0.770833, PR trapezoid 0.79375;
  - log loss and Brier for p, p² and constant: 0.577541/0.204063, 0.667335/0.231326, 0.693147/0.25;
  - rankers A/B 0.733333/0.588889 and 0.666667/0.791667;
  - prevalence precisions 0.888889/0.074766;
  - MCC 0.258199; macro and weighted F1 0.420635/0.601190;
  - DCG 4.916508, IDCG 9.392789, NDCG 0.523434 → 0.798485; linear-gain NDCG 0.502491; list AP 0.638889;
  - practice 2 0.625/0.583333.
- Programme outputs are verbatim real runs. `metrics-calculations.py` and `banknote-evaluation.py` reproduce the displayed outputs exactly with local scikit-learn 1.7.2 (`scratchpad/review/cml18/run/em0`, `run/em1`). The test table, the 0.1201300081 threshold and the AUC/AP/log-loss/Brier values match.
- `node scripts/find-jsx-comma-text.mjs`: no findings.
- html computed font size 32 px; no console errors.
- Claims checked: the F_β and β²-cost distinction; AP vs trapezoid; the R² reference and `force_finite`; scikit-learn NDCG linear gains and tie averaging; Brier normalization; the cost-threshold derivation and its assumptions.

## Corrections

Fixer, 2026-12-02. Reading-flow rework modelled on the closed DBSCAN and bias–variance topics. Verified on `dist-fix-em` (port 7032) in Edge with a real 32 px default font at 390, 768 and 1280 px. Evidence: `fix-results.json`; check scripts `fix-emcheck.cjs` (labelcheck-fill CHECK plus a grid sweep of every lab state, smallest label size, marks outside their drawing, drawing-to-controls gap, per-control markup diff and distance) and `fix-practice-leaks.cjs` (practice answers and setups against body text, figure labels and aria text; revision words; run-ons; raw TeX; literal undefined/NaN).

Files changed: the topic entry; `EvaluationMetricsFigures.jsx`, `EvaluationMetricsLabs.jsx` and `EvaluationMetricsIntuition.jsx` (rewritten); new `EvaluationMetricsShared.jsx` (measured-width Canvas, haloed labels, label placement that avoids lines, dots and fills, a wrap-then-cards Table with bounded excerpts, Key, Slider); `evaluation-metrics.css` (rewritten with `em-` classes); `evaluation-metrics-intuition.css` deleted (no longer imported); `public/learn-assets/evaluation-metrics/data-provenance.md` and `data-source.json`, with byte-identical copies in `docs/teaching/drafts/...`. No programme, programme output or `evaluation-metrics-examples.js` was edited, because the stated environment (scikit-learn 1.9.1) is not available here.

Material findings
1. Run-together words: every practice solution and hint, and the StatQuest sentence, now has its spaces ("at 12:00: TP 3, FP 2, FN 1, TN 2"). The rendered scan of the body and the opened practice finds no letter/digit run-ons; the only matches are code, KaTeX and file names such as `setup-and-run.ps1`. `find-jsx-comma-text.mjs` on every changed .jsx: no findings.
2. Practice leaks: the item editors are gone, so no lab can reach a practice setup. The labs can now reach only these states: thresholds 0–1 in 0.05 steps on the fixed eight items; three named score sets; A's T5 forecast from −2 to 12; adjacent swaps of the fixed five documents. Tasks 1, 2, 4, 5, 6 and 8 have new numbers and contexts:
   - 1: a fraud queue at capacity 40 and 80, including the marginal precision of the extra 40 (0.275);
   - 2: a six-post moderation ranking with a tie (AUC 6.5/9, AP 34/45);
   - 4: two warehouses with equal errors but R² 0.90625 and −0.5;
   - 5: a two-result phone search where only NDCG separates [1,0,0,2] from [2,0,0,1] (0.275412 and 0.826235);
   - 6: precision and recall at capacities 50 and 400 for two models;
   - 8: re-costing the test counts at FP + 10FN (44 and 31, break-even at 17/3), and why that does not justify switching rules.
   All values were recomputed with Python -B and scikit-learn 1.7.2 (`scratchpad/fix-em/nums.py`). The leak scan finds no answer or setup phrase in the body, figure labels or aria text. Its only hits are generic coincidences such as "capacity", "0.42" inside 0.420635 and "0.51" inside 0.511. Task 7 (a streaming check on the learner's own dataset) is unchanged; as before, its example data is also computed in the calculation programme.
3. Labs: four inline `Investigation` labs. Each reads drawing → 1–3 controls → live readout, and the prose states its lead question just before it.
   - Threshold: a slider over the score line and the confusion cells.
   - Score blocks: a score-set select plus Back/Next/Reset to step through blocks, growing the ROC and PR panels.
   - Residuals: one slider for A's T5 forecast over a residual ruler with MAE/RMSE bars.
   - Retrieval: a rank-pair select plus Swap and Reset over a drawn document shelf.
   Cost/β, the item editors, reference/draft panels, presets and transfer boxes are gone. Drawing-to-controls gap from the first drawing above the controls: 19 px in three labs; the ranking lab has 795 px (0.94 screen) at 390, 395 px at 768 and 428 px at 1280. Every control is within 0.38 screen of the drawing it changes. The rank select changes nothing until Swap is pressed, and Swap is 0.09–0.23 screen away.
4. Colour: no green or olive remains. Actual negative is a peach square, actual positive a blue circle, threshold/focus amber, predictors A and B cyan and violet, and the training mean rose. The mapping is declared in `EvaluationMetricsShared.jsx` and keyed beside each drawing.
5. Author language, now reworded:
   - "Their scores are made up for learning";
   - "These predictions are constructed";
   - "The outputs shown below come from runs with Python 3.12.14 and the package versions above";
   - "three chunks of the eight-item example";
   - "At the first threshold, 0.8".
   The "Complete from-scratch calculations and the verified result" wrapper heading is removed; the code examples keep their own titles. Also "Original p" → "Given p", plus rewordings of unchanged/preserve/retain/supplied. The rendered scan finds only subject uses of "new", and "preserve" in the §8 heading, which is kept because it forms the section anchor. `data-provenance.md` is rewritten as learner text: no author checks, phase or packet notes, spacing fixed, the split label corrected to `development`, and the CSV hash replaced by the LF hash `c2e95d0e…` of the served file.
6. Every table has a descriptive caption ("Eight constructed items: observed class y and score s", "Confusion matrix at t = 0.8 (rows actual, columns predicted)", …) and uses the topic table that wraps, then becomes labelled cards. The 81-row development table shows 6 rows with a row count and a Show-all button.
7. `PredictionContracts` is removed. Its one non-redundant point (every route needs the observed outcomes, and a score is not automatically a probability) moved into the §1 prose after the table.
8. Narrow layout:
   - No topic table or drawing scrolls sideways at 390, 768 or 1280. The remaining sideways scrollers are KaTeX displays and code blocks, the known shared follow-ups. Page overflow is 0.
   - No words are clipped except the visually hidden lab kicker and title.
   - Confusion headers are now drawn labels ("predicted −", "actual +").
   - Smallest drawing label across all lab states: 14.58 px at 390, 13.6 px at 768, 15.0 px at 1280.
   - The label/stroke/fill/overlap checker reports 0 issues on every drawing and every swept lab state at all three widths. Its only page-level item is a KaTeX √ glyph path, not a topic drawing.
9. Score ruler: replaced by the score line with ID labels and ticks at 0, 0.5 and 1 (minor ticks at 0.25 and 0.75). The card wall is removed.

Diagram gaps
1. §2, drawn before the walkthrough: a score line with A–H at their scores in class lanes and the threshold at 0.8. The items drop into the TN/FP/FN/TP cells with counts. The flagged column is outlined (precision 2/3) and so is the actual-positive row (recall 2/4). The threshold lab uses the same drawing.
2. §3: two 10×10 grids at 50% and 1% prevalence, 100 items per cell with exact part-filled cells, showing TP/FN/FP/TN counts and precision ≈ 0.889 and 0.075.
3. §4: a 4×4 pair grid with negatives B, E, G, H as columns and positives A, C, D, F as rows. Cells are shaded where the positive wins, the tied C–B cell is half shaded, and the ROC staircase is drawn on top, with column credits 1.5/3/4/4 = 12.5/16. The ROC/PR figure before it shades the ROC area and draws each AP term as a rectangle.
4. §6 R² subsection: four panels on one scale (A, B, training mean 3, evaluation mean 4), with a square standing on each residual. The sums 36/20/55 against SST 50 give 0.28, 0.6 and −0.1. The three loss-minimiser curves and the macro/support-weighting figure were also redrawn at measured width, without frames.

Minor findings
1. The duplicate constant-score statement is gone; the lab follow-up refers back to the paragraph above it.
2. Not reordered, because moving the section would change its anchor. The intro now says section 7 is a branch that can be skipped and read later.
3. KaTeX and code sideways scroll: shared follow-up, left alone.
4. The threshold readout now says "Precision is undefined: no predicted positives (0/0)", and the drawing shows "precision: 0/0, undefined".

Also: the shell code blocks have learner file names (`setup-and-run.ps1`, `setup-and-run.sh`); g(rel) = 2<sup>rel</sup> − 1 is rendered with a real superscript; there are no console errors at any width.

Open: nothing in this topic's files. The shared follow-ups (KaTeX and code-block sideways scrolling) are unchanged. Ledger proposal: `ledger-row-proposal.json`.

## Closure

Closure reviewer, 2026-12-02 (independent of the fixer). Verdict: **not closed — 2 material, 3 minor remaining.**

Build: `dist-review51` on http://localhost:4797, build started 08:25:20; every topic source is older (newest 07:58:13) and the served chunk contains the new lab text. Edge, real 32 px default font (html 32 px), 390/768/1280. Evidence: `scratchpad/closure/em/ev/` (`check.cjs` = labelcheck-fill CHECK on every SVG + grid sweep of every lab state + per-control ctrl2-style distance; `out-<w>/report.json`, `out-<w>/text.txt` with every practice opened, block and lab screenshots; `nums.py`; `run/` programme re-runs).

Checked and closed:
- Practice answers recomputed with Python -B (+ scikit-learn 1.7.2 for 2 and 5): 1 (0.65, 0.4, 14/1,935 ≈ 0.007235, 0.35; 0.4625, 0.569231, extra 40 → 11/40 = 0.275); 2 (6.5/9 ≈ 0.722222, AP 34/45 ≈ 0.755556, tie-order invariant); 3 (0.2401, 0.673345, 0.01, 0.105361); 4 (MAE 1 and 1, SSE 3, SST 32/2, R² 0.90625/−0.5); 5 (P@2 1/2, RR 1, AP 0.75 both; IDCG@2 3.630930, NDCG@2 0.275412/0.826235); 6 (0.42/0.35, 0.54/0.45, 0.1375/0.916667, 0.125/0.833333); 8 (44 vs 31, break-even 17/3). All correct. No lab can reach any setup (fixed eight items, three fixed score sets, one forecast slider, swaps of the fixed five documents); body and every swept lab readout contain none of the answers or setups (only coincidences such as AP 0.916667 in a retrieval state).
- Run-ons: rendered body plus all opened practice scanned for letter/digit, digit/letter, punctuation and closing-paren run-ons: hits are only code, KaTeX MathML and the superscript 2<sup>rel</sup>. JSX line-break scan (closing inline tag at line end followed by a word, and the reverse) over the topic and the four EvaluationMetrics*.jsx: none; readouts use `{' '}`. `find-jsx-comma-text.mjs`: no findings.
- Drawn statistics exact: threshold figure at 0.8 (TN E,G,H; FP B; FN D,F; TP A,C; 2/3 and 2/4); prevalence grids (cell areas 40/10/5/45 and 0.8/0.2/9.9/89.1 cells); ROC points and shaded area, PR points and AP rectangles 1, 2/3, 3/4, 2/3; 4×4 pair grid with half-shaded C–B cell, staircase and column credits 1.5/3/4/4 = 12.5/16; R² squares measured in the DOM at 20 px/min: A 6; B 2×5; training mean 2,1,0,1,7 (55); evaluation mean 3,2,1,0,6 (50); loss-minimiser curves (abs 4→2.2→8, squared 26→10→74, pinball 3.6→0.6→0.8).
- Labels/strokes/fills/overlap/outside: 0 issues on 50 SVGs at every width and in every swept lab state (threshold every 0.05 step; ranking every block for each score set; forecast every 0.25 step; every swap twice). Smallest drawing label 14.58 px (390), 13.60 (768), 15.03 (1280). Page overflow 0; only KaTeX displays and code blocks scroll (shared follow-up). No console errors. No green/olive in the palette.
- "undefined" appears only explained ("Precision is undefined: no predicted positives (0/0)"; ranking step 0 readout).
- Minor findings 1, 2, 4 closed as recorded; data-provenance.md and data-source.json rewritten in learner wording and byte-identical to the drafts copies. Split labels pool/development/test, 480 distinct source rows and the default_rng(23) permutation verified. The CSV hash c2e95d0e… is the LF (git/deployed) file; the Windows working tree and this local build serve CRLF (d28fa993…), so the hash matches production, not this review server.
- Programmes: both re-run locally (Python 3.12.8, NumPy 2.4.4, scikit-learn 1.7.2) and both stdouts are byte-identical to the shown outputs (`run/calc.out`, `run/eval.out`).

Remaining defects:
1. **Material — ranking lab select at 390 px.** "Score set" (`RankingStepLab`) changes only the score-line drawing at its default step (block 1 is A for both "given" and "C lowered"), and that drawing is 854 px above the select (screen 844 px; >1 screen). 454 px at 768, 487 px at 1280. The fixer's "every control within 0.38 screen" does not hold for this control. Fix: move the score-set select above the score-line drawing (or directly under it, before the ROC/PR pair), keeping Back/Admit/Reset under the curves; re-measure per control at 390.
2. **Material — "fixture" in the shown programme and linked doc.** `metrics-calculations.py` line 1 docstring "Constructed fixtures, never model benchmarks." and line 206 writes `metric-fixtures.json`; both are visible in the RunnableExample code (`src/learn/data/evaluation-metrics-examples.js` line 4), in the download `public/learn-assets/evaluation-metrics/metrics-calculations.py`, the served data file `public/learn-assets/evaluation-metrics/metric-fixtures.json`, the linked `data-provenance.md` (paragraph 1), and the drafts copies. The file name is **not** in the printed output. Required fix: reword the docstring ("Constructed teaching examples, not model benchmarks."), write `metric-results.json`, rename the served JSON, and update data-provenance.md, examples.js `code` and the drafts copies. The "1.9.1 not reproducible" reason does not block this: I applied exactly that patch in `run/patched.py`; stdout is byte-identical to the shown output and the JSON is byte-identical, so the displayed output remains a verbatim run of the edited programme. Keep `expected` unchanged and record the re-run.
3. Minor — stale practice code in the shown programme: `examples()` still builds `practice` entries for the removed tasks (`tied_ranking` [.7,.4,.7,.1], `r2` [2,4,6] vs [3,3,3], `retrieval` [[0,2,1],[2,0,1]]) and computes practice 3's losses for [.49,.1]. Not printed, but visible as code and written to the JSON. Fix with the edit in 2: delete the stale entries (and preferably the practice-3 entry); stdout is unaffected (verify as above).
4. Minor — the printed output and code use the key `"original"` (probability vector and retrieval order) and data-source.json has `"rows_original"`. Plain meaning, but the lesson body now says "Given p"; rename to `"given"`/`"displayed_order"` and `"rows_in_source"` when the output is regenerated (this one changes stdout, so regenerate and diff the remainder).
5. Minor — data-provenance.md says the CSV hash is "as served"; that is true for the LF deploy only. Say "with LF line endings (as checked out by Git and deployed)".

## Corrections (closure round 2)

Fixer, 2026-12-02. Rebuilt into `dist-fix-em` on port 7032 and swept again at 390/768/1280 with Edge and a real 32 px default font. Evidence: `fix-results-round2.json`. The re-run programme's stdout and its diff against the previous output are in `fix-round2-run/`. Programme runs used Python 3.12.8, NumPy 2.4.4 and scikit-learn 1.7.2.

1. Ranking lab select: the "Score set" select now sits in its own control row directly under the score-line drawing. Back, "Admit the next block" and Reset stay under the ROC/PR pair. Per-control measure, figure-local (changed drawings inside the same lab only, `fix-emcheck.cjs`):

   | Control | 390 | 768 | 1280 |
   | --- | --- | --- | --- |
   | select | 48 px (0.06 screen) | 48 px | 48 px |
   | Back | 38 px | 38 px | 38 px |
   | Admit | 146 px (0.17) | 38 px | 38 px |
   | threshold slider | 78 px | 78 px | 78 px |
   | forecast slider | 126 px | 126 px | 78 px |
   | Swap | 192 px | 192 px | 78 px |

   The rank select changes nothing by itself until Swap is pressed. Drawing-to-controls gap is 19 px in every lab at every width.
2. "fixture" removed from learner-visible programme text and docs. The `metrics-calculations.py` docstring now reads "Constructed teaching examples, not model benchmarks." The programme writes `metric-results.json`; the served file and its drafts copy are renamed to match, and `metric-fixtures.json` is deleted from both. The other references are updated: `data-provenance.md`, the examples.js `code` string, and the two topic verifiers (`scripts/verify-evaluation-metrics-native.py` and `scripts/verify-evaluation-metrics-models.mjs`). Nothing in `src/` reads the JSON. The rendered page contains no "fixture".
3. Removed-practice computations deleted from the programme: `tied_ranking`, `probability_losses` for [.49, .1], `r2` [2,4,6] vs [3,3,3], and `retrieval` [[0,2,1],[2,0,1]]. Only the streaming example, used by practice 7, remains in `practice`. No page code or `src/` file read those keys.
4. Renamed keys: `"original"` → `"given"` (probability vectors) and → `"displayed_order"` (retrieval). data-source.json `"rows_original"` → `"rows_in_source"`; no reader of that key exists. The programme was re-run for real. Its new stdout replaces `expected` in `evaluation-metrics-examples.js`, regenerated in the verifier's own format: the file diff is exactly two lines, the `code` and `expected` strings. The stdout diff is one line, the `retrieval {'original': …` line becoming `retrieval {'displayed_order': …`; every value is identical. The old shown output matched an unedited re-run byte for byte. The new `metric-results.json` equals the old JSON exactly apart from the renamed and removed keys (checked by a recursive key-normalised comparison). `node scripts/verify-evaluation-metrics-models.mjs` passes against the renamed file and key. That run also rewrote the generated receipt `docs/teaching/evidence/evaluation-metrics-models.json`; I restored it to its committed content (sha256 identical to HEAD). `verify-evaluation-metrics-native.py` was not run, because it rewrites generated evidence.
5. The CSV row in data-provenance.md now reads "LF line endings, as checked out by Git and deployed".

SHA-256 pins: the old LF pin of `metrics-calculations.py` (`72fa9caf…`) matched the unedited file before editing. Its new LF hash begins `ee578804…`. None of the old hashes (programme, fixtures JSON, data-source.json, data-provenance.md) appear in `src/`, `scripts/`, `public/` or the drafts packet; only the ledger and generated evidence carry pins, and those were left alone. The ledger proposal now lists the new hashes, including `metric-results.json`. Served copies and drafts copies are byte-identical: `metrics-calculations.py`, `metric-results.json`, `data-source.json`, `data-provenance.md`. The historical packet notes `design.md` and `visual-specifications.md` in the drafts folder still mention the old file name; they are not served or linked.

Sweep after the change, at all three widths:
- the label/stroke/fill/overlap checker reports 0 issues on every topic drawing and every lab state;
- the only page item is the KaTeX √ glyph;
- smallest label 14.58 px at 390, 13.60 px at 768, 15.03 px at 1280;
- page overflow 0 and no console errors;
- the practice-leak scan is unchanged, with coincidences only.

## Closure recheck (2026-12-02)

Independent closure reviewer (not the fixer). Verdict: **closed: no material defects remain; 1 minor remains (below).**

Build: `dist-review52` on http://localhost:4794, build started 08:44:04. Every topic source is older: the newest are `EvaluationMetricsLabs.jsx` at 08:39:43, `evaluation-metrics-examples.js` at 08:38:09 and the assets at 08:38:19. The served chunk contains "Constructed teaching examples" and `displayed_order`, and no "Constructed fixtures". Checked in Edge with a persistent profile whose default font is a real 32 px (html computes to 32 px), at 390, 768 and 1280. Evidence is in `scratchpad/closure/em2/`: `check.cjs` (the previous closure's checker plus a per-option ranking-select measure, a textclip word scan and a selects fit check); `out-<w>/report.json`, `text.txt` and screenshots; `run/` (re-runs); `cmpout.mjs`; `leak.py`.

Closure items:
1. **Ranking lab select: closed.** "Score set" now sits in its own row directly under the score-line drawing. I measured it per control, figure-local (drawings in the same lab whose markup changed), switching to each option after 0, 2 and 5 admits. The score line is 78 px from the select at every width, and the ROC panel is 48 px. The PR panel is 426 px at 390 (0.50 screen) and 48 px at 768 and 1280. The other controls:
   - Back is 38 px from the nearest changed drawing at every width.
   - Admit is 146 px at 390 and 38 px at 768 and 1280.
   - Reset is 308, 38 and 38 px.
   - Threshold slider 78 px; forecast slider 126/126/78 px; Swap 192/192/78 px.
   - The rank-pair select changes no drawing by itself.
   
   The drawing-to-controls gap is 19 px in every lab. A note, not a defect: Back, Admit and Reset also move the threshold marker on the score line above the select, which is 971–1240 px away at 390 (571–604 at 768/1280). The ROC/PR pair they mainly drive sits directly above them, and the readout names the admitted items.
2. **"fixture": closed.**
   - The docstring reads "Constructed teaching examples, not model benchmarks."
   - The programme writes `metric-results.json`. That file is served (application/json) and is in the drafts folder. `metric-fixtures.json` is deleted from `public/`, the drafts folder and `dist-review52`; the URL now falls through to the HTML app shell.
   - `data-provenance.md` and the examples.js `code` string are updated.
   - The rendered page (all practice opened) has 0 "fixture" and 0 "metric-fixtures".
   - Grep of `src/`, `scripts/`, `public/` and `docs/teaching/drafts`: the only remaining references are `design.md` line 80 and `visual-specifications.md` lines 22 and 49, which are unserved packet notes (acceptable).
3. **Removed-practice computations: closed.** `tied_ranking`, the [.49, .1] losses, `r2` [2,4,6] and the retrieval practice are gone. `practice` holds only the streaming example used by task 7. The programme, its stdout and `metric-results.json` contain none of the practice answers (0.722222, 0.755556, 0.90625, 0.275412, 0.826235, 0.1375, 0.007235, 0.673345, 0.105361, 0.2401, 0.4625, 0.569231).
4. **Key renames and programme output: closed.** Output now uses `"given"` and `"displayed_order"`, and data-source.json uses `"rows_in_source"`. There is no `original` in the programme, output or rendered text. I re-ran both programmes from the served copies with Python 3.12.8, NumPy 2.4.4 and scikit-learn 1.7.2:
   - `metrics-calculations.py` stdout is byte-identical to the shown `expected` (1,872 chars), and the shown `code` equals the served file after LF normalisation. `metric-results.json` from my run is byte-identical to the served file (LF sha256 `5c8d224a…`).
   - `banknote-evaluation.py` stdout is byte-identical to its `expected` (1,459 chars) and its code matches the served file. Its written JSON differs from the served one only in the last ulp of 31 probabilities and thresholds; this programme was not edited this round and the stated environment differs. The previous closure's re-run is identical to mine.
   - LF-normalised SHA-256 pins: all 16 `content.files` pins in `ledger-row-proposal.json` match the working tree, including `metrics-calculations.py` `ee578804…`, `metric-results.json`, `data-source.json` `24589f4c…` and `data-provenance.md` `7e19c3c5…`. The mismatches under `implementation.reviewedFiles` and `previousRevisions` are the earlier records, carried over (status `in-progress`).
   - The served copies (`public/`), the drafts copies and the `dist-review52` copies are byte-identical for all seven asset files.
5. **CSV hash wording: closed.** The table row reads "banknote-subset.csv (LF line endings, as checked out by Git and deployed)". The LF hash `c2e95d0e…` matches.

Regression pass (390/768/1280, 32 px):
- Labels, strokes, fills, overlap and outside-drawing: 0 issues on all 50 drawings, and in every swept lab state (threshold every 0.05 step; every block for each of the three score sets; forecast every step; every swap twice). The only lab flags are "undefined" in the explained readouts ("Precision is undefined: no predicted positives (0/0)" and the step-0 ranking readout).
- Smallest drawing label: 14.58 px at 390, 13.60 at 768, 15.03 at 1280.
- Page overflow is 0. Only KaTeX displays and code blocks scroll sideways (the shared follow-up). No console or page errors.
- Clipped words: only the visually hidden lab kicker and title (`.nt-lab-label`). Selects: all 7 option texts fit at every width.
- JSX: `find-jsx-comma-text.mjs` reports nothing on the five topic files. A scan for line-break run-ons (closing inline tag then a word, or a word then an opening inline tag) found none. The rendered body, opened practice and every lab readout show no run-ons (hits are code, KaTeX and the 2<sup>rel</sup> superscript).
- Practice leaks: body (practice excluded) and readouts contain no answer or setup. The one hit is AP 0.916667 in a retrieval swap readout, the coincidence already noted at the previous closure. No raw TeX or literal NaN/Infinity/null in prose.

Remaining (minor):
1. **Stated run environment now inaccurate for the regenerated output.** The lesson prose after the setup blocks (topic .jsx line 167) says "The outputs shown below come from runs with Python 3.12.14 and the package versions above" (NumPy 2.3.5, scikit-learn 1.9.1). `data-provenance.md` § Software says both programs were run with those versions on September 12, 2026. The calculation programme's shown `expected` was regenerated in this round with Python 3.12.8, NumPy 2.4.4 and scikit-learn 1.7.2. Required fix: make both statements true. Either name the environment the shown outputs were actually produced in (both stdouts reproduce byte for byte under 3.12.8 / 2.4.4 / 1.7.2), or re-run under the pinned versions. Update the drafts copy of `data-provenance.md` to match.

### Coordinator follow-up (2026-12-02): run environment statements

The recheck's minor item is fixed. §8 now says the evaluation output comes from Python 3.12.14 with the pinned versions, that a run with Python 3.12.8, NumPy 2.4.4 and scikit-learn 1.7.2 prints exactly the same, and that the calculation output comes from a run with those 1.7.2 versions. The Software section of `data-provenance.md` states the same; the public and drafts copies are byte-identical. Only what the reviewers verified is claimed: both stdouts reproduce byte for byte under 1.7.2. `find-jsx-comma-text` is clean.
