# End-to-End Supervised Learning & Error Analysis — skill-conformance review

Reviewed: 2026-12-02, source as of commit 3f426dcd plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed (all unmodified in the working tree):
- `src/learn/data/topics/end-to-end-supervised-learning-error-analysis.jsx` (2026-09-28 00:46);
- `src/learn/components/lesson-labs/EndToEndLabs.jsx`, `EndToEndFigures.jsx`, `EndToEndShared.jsx`, `EndToEndIntuitionFigures.jsx`, `endtoend-labs.css`, `endtoend-intuition.css` (2026-09-24 to 2026-09-28);
- `src/learn/data/endtoend-examples.js`, `endtoend-models.js`, `endtoend-data.js` (2026-09-24); downloads in `public/learn-assets/end-to-end/`.

Build checked: `dist-review11` on http://localhost:4798. `index.html` is dated 2026-11-28 13:04; every topic source and lab component is older (newest 2026-09-28), so the rendered page is current and the source was judged as rendered.

Ledger: revision 3, both phases complete on 2026-09-26 under the concept-intuition standard (record `docs/teaching/concept-intuition/end-to-end-supervised-learning-error-analysis/review.md`); `nextAction` says implemented and reviewed, user acceptance separate. `docs/teaching/CLASSICAL-FINAL-TIMESERIES-ENDTOEND-AUDIT.md` and `END-TO-END-INDEPENDENT-REVIEW.md` are closed earlier reviews; `docs/teaching/drafts/end-to-end-supervised-learning-error-analysis/` holds the revision-1 packet. No unfinished plan or redesign for this lesson exists in `docs/teaching/`.

Classification: **older revision that needs a reading-flow rework**, not targeted fixes.
- Three framed "Investigation B/D/C ·" cards (`.ete-investigation`) with preset rows; Investigation D has no drawing at all.
- A reveal gate: the held-out output, held-out report, compact final report and the Wilson paragraph stay sealed until the learner presses "Open the frozen model's held-out report".
- Fixed-px SVG text (9–11 px) and sage green as a class/role colour.
- The study, its numbers and its programme are sound.

Programme rerun (Python 3.12.8, NumPy 2.4.4, scikit-learn 1.7.2; the page pins NumPy 2.3.5, scikit-learn 1.9.1):
- `wine_study.py` (displayed code = downloaded file, LF-normalised): stdout equals the page's two shown halves (development output + held-out output, joined at the newline the page splits on) byte for byte apart from the final newline. The stored `stdoutSha256` matches the rerun's stdout without its final newline.
- So programme wording may be edited here and rerun.

Evidence: `scratchpad/review/cml20/ete/` (capture at 390/768/1280, scan, near, textclip, minfont, labelcheck, selects), `scratchpad/review/cml20/rerun-report.json`, `run/ee-*`. Screenshot in this folder: `recall-figure-gridline-through-labels-1280-32px.png`.

## Material findings

1. [B/C] Reveal gate over teaching content. `HeldOutOnly` (EndToEndShared.jsx:97–105) seals five places until the learner clicks "Open the frozen model's held-out report" in Investigation D: the last four lines of the programme's output (`StudyHeldOutOutput`), the §6 held-out confusion matrix and interpretation, the compact final report Callout, and §8's Wilson interval paragraph (k = 35, n = 36). The programme's shown output is split in two for the same reason. Explanations must be visible; there are no reveal gates, even well-motivated ones. Fix: show the held-out output with the programme and the report in §6 in reading order, introduced as "the study then opens the test set once"; keep the freeze discipline in the prose and in the experiment record, not in page mechanics. Remove `HeldOutProvider`/`HeldOutOnly` and the "earned" state.
2. [C] Lab structure: framed cards, preset rows, a drawing-less lab and controls far from their drawings.
   - `.ete-investigation` has a border, an H3 title, a header Reset, a role banner and a note; the cards are ordered B, D, C on the page.
   - Investigation B has four presets ("The cutoff the lesson used, lower side", …, "Compare a candidate with itself"); C has four ("The stricter rule the text proposes", …) and ten per-case score fields; every lab has "Use current values as comparison baseline".
   - Investigation D (candidate checkboxes, measure select, score table) has no drawing; its result is a sentence and a table.
   - At a 32 px default font, 29 of 39 controls at 390 px and 18 at 1280 px are more than one screen from a drawing (`ete/runall.out`); lab heights 10,287–13,764 px at 390 px; maximum control distance 6,085 px (Investigation C's score fields).
   - Investigation B's question still asks the learner to "say whether the candidate will make fewer, the same number of, or more errors there than the reference does" — a prediction prompt with no input.
   - Fix: unframed local investigations with one to three controls under their drawing: B = cutoff and side under the scatter; C = threshold (and one cost) under the confidence rail; replace D with a drawn selection (the three candidates' bars with the declared measure's winner marked, measure switch underneath). Drop presets, score editors and the prediction wording.
3. [D] Practice answers are on the page.
   - **Practice 4** (cultivar-1 support and errors for both linear models): Figure D labels cultivar 1 "13/14" and "14/14", §5 says "every validation specimen of cultivars 1 and 2 is correct", and the per-cultivar table and confusion matrix give the same counts — the full answer (14; 1 and 0 wrong).
   - **Practice 3** (team opens test predictions, adds a feature, reports on the same rows): §2 states the same scenario and answer — "If a researcher reads test errors, adds a feature to repair them, and reports the improved score on those same rows, the test has become development data … Use a new holdout or a nested outer evaluation".
   - **Practice 5**'s solution points to Investigation C's reachable states ("at the ten-case fixture's default costs … with a wrong answer priced at 2 … the opposite direction"), and the preset "Make a wrong answer as cheap as a deferral" sets them.
   - Fix: change P4 to a slice the page does not tabulate (e.g. specimens with alcohol ≥ 13.5, compared for forest_two vs linear_three) and give the expected counts only in the solution; rewrite P3 on a different leak route (e.g. a threshold tuned on the test set); remove the investigation references from solutions.
4. [E] Drawings are fixed-px SVGs with 9–11 px text, and lines cross labels.
   - `endtoend-labs.css:46–54` sets 11 px, 9 px, 9.5 px and 9 px axis titles; at 390 px with a 32 px default font the figure labels are below 12 px (`ete/minfont.txt`).
   - Figure D: the y = 1 gridline runs through the "13/14" and "14/14" bar labels and the 0.75 gridline through "8/12" and "7/10" at every width (capture `issues` line-through-text; `recall-figure-gridline-through-labels-1280-32px.png`).
   - Fix: recompose for the column with ≥ 12 px labels; place the fraction labels above the plot frame or inside the bars clear of gridlines.
5. [E] Tables scroll sideways at 768 and 1280 px with a 32 px default font: 10 tables at 768, 8 at 1280 — the information-lane table (812 in 691), the four-candidate table (1190 in 691–760), the training/validation table (956), the per-cultivar table (1000), the slice tables (904, 954), Investigation D's score table (1368 in 625–694) and the experiment record (762) (`ete/cap/report-768/1280.json`). Lab selects clip their options at every width ("Validation balanced accuracy — the declared one", "at or above the cutoff (≥)", "linear_three") (`ete/selects.out`). Fix: fewer, shorter columns or stacked rows; shorter option text.
6. [C] Colour: sage green carries meaning. `#8eb9a5` is cultivar 0 in the scatter, the training lane and its "fits" arrow, the repaired links and repaired cells in Figure C, the linear_two bars in Figure D and every axis title (16 green paint hits, `ete/scan.json`). Figures C and D have no in-drawing legend saying which colour is which model. Fix: re-map to the module palette with labels on the series.
7. [B] Author and process language reaches the learner: "The written page and its exercises were reviewed; no video was watched", "the 1.9.1 documentation was inspected", "The abstract and its stated reporting scope were reviewed", "The arithmetic here is calculated independently" (Sources); "the supplied extraction", "In our supplied file", "The lesson supplies all rows"; "A constructed teaching fixture" (Investigation C banner), "every case score to its original value". Internal programme keys are used as learner-facing names in tables, figure captions and selects ("linear_two", "forest_two", "linear_three", "before · linear_two"). Fix: plain descriptive names ("two-feature linear", "two-feature forest", "three-feature linear"), keep the keys only inside the programme, and drop the review-process notes.

## Diagram and illustration gaps

1. Fitting a scaler on training rows and applying it to a later specimen (§2, "Learning a coordinate system and applying that coordinate system are different operations") — currently the formula and a "mean and scale" box inside Figure A. Proposed drawing: one alcohol number line with the 106 training values as ticks, μ_train and ±s_train marked; a validation specimen x mapped to z by the same μ and s; a crossed-out second ruler showing "validation mean refitted" as the wrong operation.
2. The defer-or-answer decision (§8, "Prefer it when p ≥ 1 − d/C") — currently prose and a formula after Investigation C. Proposed drawing: expected cost against p for the automatic answer, the line C(1 − p), and the flat defer cost d, crossing at p = 1 − d/C; shown for C = 10, d = 2 (crossing 0.8) and C = 2, d = 2 (crossing 0), matching the lab's two cost settings.

## Minor findings

1. Investigation order on the page is B, D, C; the route text says "work investigation B before reading the paragraph after it". Name them by page order.
2. The paired-resample table (§8, cases A–D) and the selection-optimism table (four noise outcomes) would read better as small drawings (two aligned columns carried together into the resample; four outcome cells with the selected maximum ringed); nice to have.
3. The scatter's cutoff line runs through specimens sitting at colour intensity ≈ 4 and the error rings overlap at the default cutoff; the caption already admits the compact scale. A larger plot with the ring legend inside the drawing would fix both.

## Verified clean

- Coverage: all blueprint outcomes are taught (contract, four score roles, scaler leakage and human leakage, training-only pipeline, baselines as doubts, accuracy/balanced accuracy/log loss, one-factor comparisons, paired repairs 4 vs 1, slice regression, label vs feature partitions, declared selection with tie rule, refusal for undeclared selections, frozen held-out read, refitting on all development rows, matched report, Wilson as a scale check).
- Numbers recomputed with Python -B and the rerun: split 106/36/36; balanced accuracies 0.333, 0.793, 0.821, 0.889; paired forest 1/0 and three-feature 4/1; slices 2/17 → 3/17 and 5/19 → 1/19; held-out 35/36 accuracy 0.972, balanced 0.967; Wilson [0.858, 0.995]; −log 0.8 = 0.223, −log 0.2 = 1.609; Practice 1 (0.75, 32/45 ≈ 0.711111); Practice 5 costs 100 and 100; unit example (12 000 − 10)/2 = 5995.
- `node scripts/find-jsx-comma-text.mjs` on the topic and its four lab/figure files: no hits. No JSX run-ons found in the rendered text.
- Rendered text: no raw `_`, `^` or TeX; the one "null" is the prose "it is the null case". No page overflow and no console errors at 390, 768 or 1280 px.
- All six practice solutions were opened and read; they are correct.

## Corrections

Fixed 2026-12-02 by the topic author against this record. Files: the topic entry, `EndToEndShared.jsx`, `EndToEndFigures.jsx`, `EndToEndLabs.jsx`, `EndToEndIntuitionFigures.jsx`, `endtoend-labs.css` (rewritten); `src/learn/data/endtoend-scaler.js` (new: the 106 training alcohol values); `endtoend-intuition.css` (deleted, no longer imported); `public/learn-assets/end-to-end/ATTRIBUTION.txt` (reworded). `wine_study.py`, `wine.csv`, `endtoend-data.js`, `endtoend-models.js` and `endtoend-examples.js` are byte-unchanged, so no programme was rerun and no output was edited. Evidence: `fix-results.json` and `practice-leak-check.cjs` in this folder.

Material findings
1. Reveal gate: removed `HeldOutProvider`, `HeldOutOnly`, `useHeldOut`, the "earned" state and the "Open the frozen model's held-out report" button. §4 now shows the program's whole stdout in one block (`wine-study-output.txt`, the two stored halves joined at the newline they were split on), introduced as "Only then does the study open the test set, once". §6 states the frozen selection, then shows the held-out confusion matrix, its interpretation, the refit paragraph and the compact final report in reading order; §8's Wilson paragraph (k = 35, n = 36) is always visible. The freeze discipline lives in the prose and the experiment record.
2. Lab structure: the three framed `.ete-investigation` cards are gone. Labs use the shared inline `Investigation` wrapper, each with a lead question in the prose before it, drawing → controls → live readout → table: (a) §4 "Which candidate does each measure choose?" replaces Investigation D with a drawn selection (horizontal bars for all four candidates, the selected eligible candidate outlined in amber, one three-way measure switch); (b) §5 colour-slice explorer: scatter, then one cutoff slider (typed twin) and a below/at-or-above switch; the comparison is fixed to the two linear models; (c) §8 acceptance lab: confidence rail, then threshold and wrong-answer-cost sliders (deferral cost fixed at 2). No presets, score editors, checkboxes, "comparison baseline" buttons, prediction wording, specimen inspector or flavanoid strip remain. Drawing-to-controls gap is 38 px in every swept state at 390, 768 and 1280 px with a 32 px font.
3. Practice leaks: P3 is now a different leak route (a spam filter's decision threshold chosen on test F1 across 50 thresholds). P4 now asks for a slice the page never shows, flavanoids ≥ 2, comparing the two-feature forest with the three-feature linear model; recomputed with Python -B from wine.csv and the study's splits: 19 specimens, forest 3 wrong, three-feature 4 wrong (and below 2: forest 3, three-feature 0). The answer appears only in the solution. P5's solution no longer refers to any lab state. `practice-leak-check.cjs` sweeps every lab state (39 states) for the P3/P4/P5 setup phrases and answers outside the practice section: no hits.
4. Drawings: every drawing is laid out in CSS pixels at its measured column width with labels ≥ 13 px (smallest rendered label 14.6 px at 390/32, 24 px at 768 and 1280), dark halo on every label, no gridlines through the plot. The recall drawing is now horizontal bars per cultivar with the fraction and model name at each bar end. Label/stroke/fill checker (the bias-variance `labelcheck-fill` CHECK) reports 0 issues on all 11 drawings and across every lab state at all three widths.
5. Tables: a wrap-then-cards `Table` with a bounded excerpt replaces the scrolling table; no table, drawing or page scrolls sideways at 390, 768 or 1280 px with a 32 px font. All selects were replaced by labelled buttons, so no option text can clip; no button clips its text.
6. Colour: sage green removed everywhere. Declared mapping: cultivar 0/1/2 blue circle / rose square / violet triangle; two-feature linear cyan; three-feature linear peach; other candidates neutral and named; amber for the cutoff, threshold, selected candidate and the counterexample route. The paired strip and recall drawing name each series inside the drawing.
7. Author/process language: the Sources process notes, "supplied", "In our supplied file", "The lesson supplies all rows", the constructed-fixture banner and "original value" are gone; `data-constructed-fixture` attributes removed. Learner-facing names are "majority baseline", "two-feature linear", "two-feature forest" and "three-feature linear"; the program keys appear only in code and in one sentence that maps them to those names for reading the output. ATTRIBUTION.txt no longer carries research-turn notes, a repository path or cross-lesson asset notes. Rendered-prose scan finds none of: supplied, retained, preserved, witness, unchanged, accepted, original, earlier, fixture.

Diagram gaps
1. Scaler: §2 now draws one alcohol ruler read three ways: the 106 training values as ticks with μ_train = 12.9708 and ± s_train = 0.8269 (computed in the browser from the drawn values; Python agrees), validation specimen 75 (x = 11.96) at z = −1.2224 on the training scale, and a dashed, marked-wrong ruler refitted on the 36 validation values (13.0003, 0.7079) giving z = −1.4696. Figure first, then the walkthrough and the formula.
2. Defer-or-answer: §8 draws expected cost against p for C = 10 and C = 2 with the flat d = 2 line, crossings marked at p = 0.8 and p = 0. The prose before the acceptance lab now uses computed ledgers (threshold 0.6: 8 answered, 1 wrong, coverage 0.8, conditional error 0.125, cost 14; threshold 0.8: 4 answered, 0 wrong, cost 12; with C = 2: 6 → 12).

Minor findings
1. Labs are no longer lettered; the route names them by place ("the information-lane drawing in section 2", "the colour-slice explorer in section 5").
2. Paired-resample table and selection-optimism table are now drawings (two aligned grids, stacked at narrow widths; four noise rows with the maximum ringed).
3. The scatter is laid out at column width (up to 680 px) with its cultivar/ring/cutoff key inside the drawing; the "compact scale" caveat was dropped.

Still open (shared, not this topic's files): at 390 px with a 32 px font the Wilson display formula pans inside its own KaTeX scroller (MathBlock panning follow-up). The historical `scripts/verify-endtoend-*` verifiers assert the removed gate and lab markup and will fail against the reworked page; they are not part of CI and were not edited.

## Closure

Closed 2026-12-02 by an independent closure reviewer (not the fixer). Verdict: **ACCEPT**.

Build checked: `dist-review60` on http://localhost:4797 (build started 18:24:38). Every topic source is older: newest is `EndToEndFigures.jsx` 18:13:14; `endtoend-labs.css` 18:12:52, `EndToEndLabs.jsx` 18:04:33, topic entry and `EndToEndIntuitionFigures.jsx` 17:55:33, `ATTRIBUTION.txt` 17:47:56, `endtoend-scaler.js` 17:39:11. The served topic chunk contains the new scaler caption and no "Open the frozen model" text. Browser: Edge persistent profile with a real 32 px default font (root font 32 px confirmed), 390, 768 and 1280 px.

Evidence: `scratchpad/closure/e2e/`, including `verify.py`/`verify.out`, `rerun-stdout.txt`, `audit.cjs` and `check.js` (the bias-variance `labelcheck-fill` CHECK), `audit-{390,768,1280}.json`, `audit-390-full.json`, `text-*.txt`, `runon-src.cjs`/`.out` and `shots/`.

What was checked
- Reveal gate (M1): gone. No gate button or "earned" state is in the bundle. §4 shows one output block. A local rerun of `wine_study.py` (Python 3.12.8, `python -B`) gives stdout equal byte for byte to `developmentOutput + "\n" + heldOutOutput` plus the final newline, and its SHA-256 matches the stored `stdoutSha256`. The displayed code equals the served file. The rendered block matches the rerun line for line, so nothing was hand-edited. The "last four lines, after selected" claim is correct. The §6 confusion matrix, refit paragraph, compact report and §8 Wilson paragraph all render in reading order.
- Practice answers (M3), recomputed with Python -B from wine.csv and the study's splits:
  - P4 (flavanoids ≥ 2): 19 specimens; the forest gets 3 wrong and the three-feature linear model 4. Below 2: forest 3, three-feature 0.
  - P5: coverage 0.75 / 0.50, conditional error 0.10 / 0.05, cost 100 / 100.
  - P1: 0.75 and 32/45.
  - P3 is now a spam-filter threshold tuned on test F1 over 50 thresholds. That scenario and its answer appear only in the practice section.
  - Leak sweep, with practice removed from the text. Patterns: P3/P4/P5 setup phrases and answers, "Practice N". States: every lab state, including the colour cutoff at every 0.01 step from 0 to 14 × both sides (2,802 states), threshold at every step × wrong-answer cost 0/10/20, every cost at thresholds 0.5/0.8/1.01, typed extremes, and all three measures. Result: no hits. The slice lab shows only colour slices and the two linear models, so the P4 forest/flavanoid counts cannot be reached.
  - All six solutions were opened and read; they are correct.
- Drawn statistics:
  - Scaler ruler: the 106 ticks equal the training alcohol values from the seeded split. μ = 12.9708 and s = 0.8269 (StandardScaler agrees). The first validation row is specimen 75, x = 11.96, z = −1.2224. Refit on the 36 validation values: 13.0003 and 0.7079, z = −1.4696.
  - Defer cost: crossings at p = 1 − 2/10 = 0.8 and 1 − 2/2 = 0. The C = 10 line enters at p = 0.6.
  - Acceptance prose: threshold 0.6 gives 8 answered, 1 wrong, coverage 0.8, 0.125, cost 14. Threshold 0.8 gives 4/0, cost 12. With C = 2, cost goes from 6 to 12. Lab readouts at the extremes are correct, including 1.01 with "— (nothing answered)".
  - Paired resample: 1/4 and A, B, B, D give 3/4. Selection optimism: .55.
  - Wilson: 10/10 lower bound 0.7225; 35/36 gives [0.858, 0.995].
  - Candidate bars: match the program output. Recall: 9/12 → 8/12, cultivars 1 and 2 at 14/14 and 10/10. Colour slice at 4: 17 below (2 → 3 wrong) and 19 at or above (5 → 1 wrong), matching the output.
- Labels and drawings (M4, M5, minors): the label/stroke/fill/overlap/outside/size CHECK finds 0 issues on all 14 page SVGs at every width and in every swept lab state, including the full 0.01-step cutoff sweep at 390 px.
  - Smallest drawing label: 14.6 px at 390/32 and 24 px at 768 and 1280.
  - No page overflow, no table or drawing scrolls sideways, no console errors or warnings.
  - Control gap below its drawing (edge to edge, per control): at most 533 px at 390 (viewport 844), 384 at 768 and 279 at 1280.
- Names and wording (M7): program keys appear only in code, in the output and in the one mapping sentence in §4, plus the P4 hint's code. A scan of the rendered prose, captions, aria text, Sources and ATTRIBUTION.txt finds no revision or author words. The only matches are plain uses: "recorded cultivar/outcome" (data), "historical collection/context", and "the authors" (the Model Cards paper).
- Colour (M6): no green or olive in the palette or CSS. Cyan #7cc4d0 is hue 189°.
- JSX: `find-jsx-comma-text.mjs` on all five topic files finds no hits. The line-break run-on scan of the source turns up only attribute and array false positives. Rendered prose shows no run-on words or numbers. No raw `_`, `^` or TeX in prose, and no literal undefined/null/NaN/Infinity.

Remaining (none block closure)
- Shared follow-ups, as recorded: code blocks pan inside their own scrollers at every width; the Wilson KaTeX display pans at 390/32; the stale `scripts/verify-endtoend-*` verifiers.
- Minor, not learner-facing: the header comment in `src/learn/data/endtoend-examples.js` (byte-unchanged) still says the page shows `heldOutOutput` "only after the learner has committed the decision". Update that comment when the file is next regenerated.
- Minor: at 390 px the scatter is compact. At cutoff 4 the error rings on the three cultivar-0 specimens near (13, 4) overlap one another. The CHECK is clean and the table below lists the IDs. Acceptable.
