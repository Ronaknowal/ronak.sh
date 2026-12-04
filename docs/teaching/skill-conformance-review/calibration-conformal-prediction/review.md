# Calibration & Conformal Prediction — skill-conformance review

Reviewed: 2026-12-02, source as of commit 3f426dcd plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed (all unmodified in the working tree):
- `src/learn/data/topics/calibration-conformal-prediction.jsx` (2026-09-28 00:46);
- `src/learn/components/lesson-labs/CalibrationLabs.jsx`, `CalibrationFigures.jsx`, `CalibrationShared.jsx`, `CalibrationIntuitionFigures.jsx`, `calibration-labs.css`, `calibration-intuition.css` (2026-09-24 to 2026-09-26);
- `src/learn/data/calibration-examples.js`, `calibration-models.js`, `calibration-data.js`; downloads in `public/learn-assets/calibration/`.

Build checked: `dist-review11` on http://localhost:4798. `index.html` is dated 2026-11-28 13:04; every topic source and lab component is older (newest 2026-09-28), so the rendered page is current and the source was judged as rendered.

Ledger: revision 5, both phases complete on 2026-09-26 under the concept-intuition standard (record `docs/teaching/concept-intuition/calibration-conformal-prediction/review.md`). `nextAction` says implemented and reviewed, user acceptance separate; `scope.json` marks it `implementation-stale`. `docs/teaching/CALIBRATION-INDEPENDENT-REVIEW.md` and `CLASSICAL-FINAL-PAC-CALIBRATION-AUDIT.md` are closed earlier reviews; `docs/teaching/drafts/calibration-conformal-prediction/` holds the revision-1 packet. No unfinished plan or redesign exists in `docs/teaching/`.

Classification: **older revision that needs a reading-flow rework.**
- Four framed "Investigation N —" lab cards (`.cal-investigation`) with item editors and preset walls, one preset labelled "Practice 2".
- A "Try it first … Show explanation" checkpoint gate in §4.
- Fixed-px SVG text (9.5–12 px) and sage-green semantic colours.
- The mathematics, the exact rank and the measured experiments are sound; presentation, labs and practice need rework.

Evidence: `scratchpad/review/cml19/cal/` (capture, scan, near, textclip, minfont, labelcheck, selects), `scratchpad/review/cml19/rerun-report.json`, `scratchpad/review/cml19/rerun2.py`. Screenshot in this folder: `temperature-bars-label-crossed-390-32px.png`.

## Material findings

1. [D] Practice leaks, and a lab preset named after a practice task.
   - **Practice 2** (scores 1…6, labels 0,1,0,1,0,1): `MonotoneLab` has the preset "Practice 2: scores 1…6 with labels 0, 1, 0, 1, 0, 1", and the solution says "Investigation 2 has this fixture as a preset".
   - **Practice 5** (CQR base [10, 20], scores −5…−1, α = .4): §6 already works the same base interval with threshold −2 ("For base endpoints 10 and 20 … A threshold −2 keeps it exactly at the new lower boundary 12"), which is the answer q = −2, [12, 18]. The solution also points to "Investigation 4's CQR branch has a preset that makes exactly that happen".
   - **Practice 1**: "Figure 1 has this exact pair as its second setting" — the answer is drawn in the §1 figure.
   - **Practice 6**: answered by the §4 checkpoint and "Figure 5 is the four-lane version of exactly this argument".
   - **Practice 8**: answered by §7's training-prior paragraph ("coverage is perfect and the sets convey no class distinction").
   - **Practice 3** (integers 1–14) is reachable in `RankLab`'s card editor at α = .2 and .02 ("Ask for 95% coverage instead" preset shows the infinity case for nine cards).
   - Fix: remove practice fixtures and practice labels from labs, figures and solutions; give 1, 2, 3, 5 setups outside the labs' reachable states and different from the body's worked numbers; rewrite 6 and 8 as transfer tasks on situations the body does not discuss.
2. [C] Lab structure: four framed cards, preset walls and editors far from their drawings.
   - `.cal-investigation` has a border, background, H3 title, role banner and Reset.
   - Presets: 6 in Investigation 1 (including "Original ten cards with forecasts .4 and .6"), 5 in 2, 7 in 3 (including "Back to the nine cards this lab opened with"), more in 4.
   - At a 32 px default font, 129 of 133 controls at 390 px and 120 at 1280 px are more than one screen from a drawing (`cal/runall.out`); lab heights 13,814–19,377 px at 390 px; max control distance 18,828 px (Investigation 4).
   - Investigation 4 also offers "CQR base interval 10 …" and "CQR scores −2, −1, 0 …" presets next to Practice 5's setup.
   - Fix: one question per local investigation directly under its drawing, unframed: drag one card's forecast across a bin boundary (1); step one PAV merge (2); move the unseen card's rank (3); change one local scale (4). Drop the item editors, preset walls and the comparison tables duplicating the drawing.
3. [B] A reveal gate in the body. The §4 `Checkpoint` ("Try it first … Show explanation") hides the explanation of fold-level vocabulary leakage behind a disclosure; teaching explanations must be visible and the reading flow has no check gates. Fix: state the leak and its two repairs in prose under the label-roles figure.
4. [E] Narrow layout and text size at a real 32 px default font.
   - Page overflow: scrollWidth 562 at 390 px (172 extra) and 55 px extra at 768 px. In Investigation 1 the card editor runs off the viewport (123 clipped words: "card B bin 1", "forecast for class 1", outcome options; `cal/textclip-390.txt`), and every lab's Reset sits at x = 415.
   - Tables scroll sideways at 390 px: PAV blocks (393 in 295), rank quantities (310 in 295), interval queries (324 in 295), probability-layers (352 in 348).
   - SVG text is 9.4–9.5 px in every figure at 390 and 768 px (`cal/minfont.txt`: e.g. 15 of 15 labels in the temperature figure, 17 of 18 in the measured figure); `calibration-labs.css` sets 9.5/10/12 px.
   - Temperature figure: the bar-segment boundary runs through "B 0.292" and "B 0.231", and "C 0.227" crowds the right edge (`temperature-bars-label-crossed-390-32px.png`; capture `issues`: line-through-text at 390 and 768).
   - Reliability lab: after "The boundary fixture" or "Make every outcome 1", the plot's axis line runs through the tick label "1" (`labelcheck-fill-cal-390/1280.json`).
   - Lab selects clip their option text at all three widths: 13 options, e.g. "how many held-out cards a full rotation covers" (652 px text in 228–268 px), "absolute residual — one width for everyone", "conformalized quantile regression" (`cal/selects.out`).
   - Fix: recompose figures for the narrow column with ≥12 px labels; move segment labels off the boundaries; stack or narrow the tables; shorten select options; let the card editor wrap.
5. [E] Run-on text: "Predictions of 10 with scale 1and 20 with scale 3" (§6, jsx:546–547: the line ends in `{num(...)}` and the next starts "and"). Fix: add `{' '}`.
6. [C] Colour: sage green carries meaning. `calibration-labs.css` uses `#8eb9a5` for above-diagonal dots, raw marks, rank-rail marks, covered area (`#3d5a4c`), bar fills and calibration-kind tags (`#a9d4c0`), plus green role/verdict/history rules. Fix: re-map to the module palette with the same semantics.
7. [B] Author and revision language.
   - "both programs reproduce this lesson's recorded results byte for byte; that equality is rechecked whenever the page's verifiers run" (jsx:614–615); "install the pinned versions"; "Our retained 480-row subset"; "the small program retains this boundary fixture"; "The boundary fixture has forecasts 0, .5 and 1"; "every practice fixture on this page" (jsx:1094); "Documentation inspected; the library is not installed" (jsx:1079); preset labels "Original ten cards …", "Back to the ten original …", "Back to the six original …", "Back to the nine original …", "Back to the nine cards this lab opened with"; and a "Use current values as …" apply button in every lab.
   - Intro: "The investigations update their calculations and visual explanations as you change valid inputs."
   - Fix: plain wording ("Running both programs with these versions prints …", "this 480-row subset", "the boundary example").
8. [A/D] The complete experiment cannot run on the scikit-learn most learners have. `uncertainty_experiments.py` calls `CalibratedClassifierCV(..., method="temperature")`, added in scikit-learn 1.8; on 1.7.2 it stops with `InvalidParameterError` before printing anything. The page states the 1.9.1 pin, but does not say that 1.8+ is required. Fix: state "requires scikit-learn ≥ 1.8 (temperature calibration)" beside the install line, or guard the temperature row.

## Diagram and illustration gaps

1. The split-conformal rank argument (§5, "Why n+1 appears") — currently prose. Proposed drawing: n = 9 calibration cards on a score axis plus one hollow "unseen" card placed in each of the 10 rank slots, the k = 8 slot boundary marked, and "8 of 10 slots covered" — the picture behind k/(n+1).
2. Data roles for the classification experiment exist (`LabelRolesFigure`); the regression experiment's three roles and the frequency slices (§7) are prose. Proposed drawing: a 3-lane strip (fit / conformal / assessment) for the airfoil rows with the two frequency slices shaded and their coverage counts.
3. Class-conditional sets (§8) — currently a table. Proposed drawing: three candidate classes, each with its own threshold tick on a shared score axis and the candidate score dot, A failing and B, C passing.

## Minor findings

1. `ConditioningForkFigure` puts a heading-size title ("Class-1 probability against the class-1 rate") inside the figure, larger than the H3 above it at 390 px.

## Verified clean

- Programme reruns on Python 3.12.8, NumPy 2.4.4, scikit-learn 1.7.2 (SciPy 1.16.2):
  - `reliability_bins.py`, `monotone_map.py`, `conformal_rank.py`: stdout identical to the shown output (shown blocks omit the final newline); displayed code identical to the downloads.
  - `calibration_calculations.py`: stdout identical; its written `checked-results.json` differs from the repository copy in one float's last digit (`"b": -0.13385088648078605` vs `…602`), so the file is not byte-identical here.
  - `uncertainty_experiments.py`: does not run on scikit-learn 1.7.2 (finding 8); not reproduced.
- Spot recomputations: ECE 0.2 and 0 for the two binnings; k = ⌈10×.8⌉ = 8, q = .6; k = 10 → ∞ at α = .05; practice ranks 12 and 15 (→ ∞); CQR practice k = 4, q = −2.
- `node scripts/find-jsx-comma-text.mjs`: no findings. No console errors. Rendered "undefined"/"Infinity" occurrences are explained prose ("AUC itself is undefined", "Infinity is not a score just past the last mark").
- Coverage of the blueprint outcomes (two calibration meanings, reliability diagram with counts, ECE fragility, sigmoid/isotonic/temperature, label roles, exact rank, CQR, marginal vs conditional coverage, APS, jackknife+, weighted conformal, risk control) is present and correct.

## Corrections

Fixed 2026-12-02 by the topic author (not an independent review). Build `dist-fix-cal`, served on http://localhost:7034; checks with a real 32 px default font (Edge persistent profile) at 390, 768 and 1280 px. Evidence: `scratchpad/fix-cal/` (`check.cjs` and `check-<width>-profile32.json`, `text.cjs` and `page-text.txt`, `shots/`, `reliability_bins.stdout.txt`, `run/`).

Reading-flow rework. The four `.cal-investigation` cards, every preset wall, item editor, comparison baseline button and per-lab tables duplicating the drawings are gone. Every lab now uses the shared inline `Investigation` wrapper (title visually hidden), has its question as a lead sentence in the prose before it, and reads drawing → one to three controls → live readout. The topic keeps its own drawing kit (`CalibrationShared.jsx`): every drawing is laid out in CSS pixels at the measured column width with labels of 13 px or more that grow with the reader's font, all with a dark halo; tables wrap, then become labelled cards, and tables over 14 rows show a bounded excerpt.

### Material findings

1. **Practice leaks.** Practice 1 now has unequal group shares (¼ at .1 with rate .25, ¾ at .9 with rate .95; the confidence point sits on the diagonal at .9, the class-1 points are +.15 and +.05). Practice 2 uses seven fraud scores 1–7 with labels 0,1,1,0,0,1,1 (three merges including a look-back; fit 0, ½, ½, ½, ½, 1, 1). Practice 3 uses nineteen residuals 0.5…9.5 mm at α = .1 (k = 18, q = 9) and α = .04 (k = 20, ∞), contrasted with α = .05 (q = 9.5). Practice 5 uses a delivery-time interval [40, 64] with scores −6, −3, −1, 2, 4 at α = .5 (q = −1, [41, 63]) and α = .2 (q = 4, [36, 68]). Practice 6 is a transfer task the body does not discuss (filtering misclassified examples out of the conformal calibration set). Practice 8 is a quantitative transfer (two triage systems, cost per miss c; tie at c = 13). All "Figure N has this…", "Investigation N has this fixture/preset", "Figure 5 is…" and "training-prior row" pointers are gone; no lab can reach any practice setup (the rank lab has the nine body scores only, the PAV lab three fixed datasets, the interval lab no CQR branch, the §1 figure is static). All practice numbers are computed in the topic file from the model functions.
2. **Lab structure.** Four focused labs as the review proposed, plus two small labs for figures that kept a control: reliability (choose a card, move its forecast, bin count; plot then card strip directly above the controls), PAV (dataset select and Back / Merge the next violation / Reset), rank (α and the unseen score's place among the n + 1 slots, also closing diagram gap 1), local scale (one slider for the hard case's u), temperature (threshold slider) and APS (cutoff slider). Measured figures keep one procedure select each. Drawing-to-control distance with a 32 px font, measured figure-local by diffing each drawing's markup after operating the control: at most 461 px at 390 (screen 844; the PAV Reset), 424 px at 768 and 1280 (the bins select under the card strip); every other control 78–308 px. All six labs and both measured figures: 0 label/stroke/fill/outside issues over the full grid sweep at all three widths.
3. **Reveal gate.** The §4 `Checkpoint` is removed; the TF-IDF leak and its two repairs are a visible paragraph under the label-roles drawing, followed by the ensemble=False/True table that used to sit inside the figure.
4. **Narrow layout and text size.** No page overflow at 390/768/1280 (32 px), no clipped words, no sideways-scrolling topic table (three tables switch to cards at 390). Smallest SVG text: 14.6 px at 390, 18.3 px at 768/1280. The temperature labels now sit on their own line above each bar; the bar boundaries no longer cross text. Reliability point labels are placed by a collision test against the diagonal, points, gap segments, ticks and other labels. Selects shortened ("one bin / two bins / four bins", "six scores / eight scores / four, two tied", "constant / ridge / raw quantiles / CQR"); every option fits at all three widths. The card editor is replaced by a card select and one slider. Remaining scrollers at 390 are three KaTeX display blocks (the shared MathBlock panning follow-up, not touched).
5. **Run-on** "scale 1and 20": fixed (`{' '}`); a rendered-text scan for letter/digit and sign run-ons is clean.
6. **Colour.** No green or olive remains. Mapping declared in `CalibrationShared.jsx`: class/outcome 1 and covered = blue, class/outcome 0 and missed = rose, calibration scores = violet, conformal-calibration role = cyan, assessment role = peach, threshold = light neutral, learner focus and the unseen score = amber; every colour also has a fill/hollow shape or label.
7. **Author/revision language.** Removed from the prose and labs ("byte for byte … verifiers", "pinned versions", "retained 480-row subset", "retains this boundary fixture", "every practice fixture", "Documentation inspected; the library is not installed", the Original/Back-to presets, "Use current values as…", the intro sentence about investigations). `reliability_bins.py` printed "boundary fixture"; its print line now says "boundary example" and it was rerun here (Python 3.12.8, NumPy 2.4.4): stdout is identical to the shown output except that word (`reliability_bins.stdout.txt`); `calibration-examples.js` code/expected and the provenance pin (LF bytes, old pin c3359a95… confirmed against the unedited file, new 4d1247a5…) were updated to match. `ATTRIBUTION.txt` (linked from the page) was rewritten without packet/verifier/legacy wording; its provenance pin updated (2dbdba9b…, 6995 LF bytes). `calibration_calculations.py` and `uncertainty_experiments.py` were not edited (their packet pins in `scripts/verify-calibration-examples.py` would break; the first's docstring word "fixtures" and JSON key `boundary_fixture` remain as plain program text).
8. **scikit-learn ≥ 1.8.** §7 now states the requirement in bold before the install block ("needs scikit-learn 1.8 or later, because it calls `CalibratedClassifierCV(..., method="temperature")`; on 1.7 it stops with an InvalidParameterError"), verified here by running a scratch copy on scikit-learn 1.7.2; §4 says the temperature method exists since 1.8. ATTRIBUTION.txt says the same. The program itself was not edited.

### Diagram gaps

1. **Rank slots (§5).** `RankLab` draws the nine calibration scores, the ten places the unseen score can take (filled blue up to k, rose above), the q mark and the amber unseen score; the readout states k/(n+1). It sits before the "Why n+1" walkthrough.
2. **Regression roles and slices (§7).** `RegressionRolesFigure`: the 480 airfoil rows as three lanes (fit 240, conformal 120, assessment 120) with the two frequency slices drawn under the assessment lane, covered/missed by ridge (54 of 66 below 2000 Hz, 54 of 54 from 2000 Hz). The classification `LabelRolesFigure` was redrawn in the same lane form.
3. **Class-conditional sets (§8).** `ClassThresholdFigure`: three lanes on one score axis, each with its own threshold tick (.3, .8, .95) and the candidate's score (.4, .7, .9); A dropped, B and C kept. The table was removed.

### Minor finding

1. The heading-size title inside the conditioning figure is replaced by plain panel titles at body size; the figure is now two measured reliability plots without controls.

### Other changes

- New drawings for content that was a table or HTML bars: resolution (three probability lanes with the quarantine threshold, then cost and Brier bars on their own scales), score sets (nine scores + three candidates' class scores, replacing the table), CQR as two constraints (replacing the old residual-geometry figure, whose CQR mode drew the old Practice 5 answer), group mosaic, measured classification (reliability + conformal score rail), measured intervals (120 intervals + width against log frequency), pinball and jackknife+ (redrawn in the kit). `calibration-intuition.css` removed.
- The two standalone `<Code>` command lines became a `CodeBlock` named `setup-and-run-windows.ps1`; the expected summary is a `CodeBlock` named `calibration_calculations-output.txt`.
- Long numbers in inline maths rounded (temperature probabilities to 3 places, fitted a, b, T and log loss to 4, the tied PAV fit as ⅓, ⅓, 1).
- `calibration-models.js` unchanged.

### Checks run

- `check.cjs` at 390/768/1280 (32 px): per-SVG small text, label outside, label/label overlap, stroke through label (glyph core band), fill over label, marks outside the SVG and literal undefined/NaN/Infinity/null, at default and over a grid of every select option × each slider at 0, ¼, ½, ¾, 1, both slider extremes together, every button, and every PAV merge of every dataset; per-control figure-local distance; page overflow, clipped words (KaTeX MathML excluded), selects, table mode.
- Rendered-text scan (`text.cjs`, `text-scan.txt`): only subject uses remain ("new" is the KaTeX subscript in Y_new; "Investigation" is the shared wrapper's visually hidden kicker); "undefined" appears once in "AUC itself is undefined". `text.cjs`: rendered text with all disclosures open, scanned for revision/author words, raw TeX, run-ons and literals; screenshots of every drawing at 390/32 px in `shots/`.
- `node scripts/find-jsx-comma-text.mjs` on all five changed .jsx files: no findings. No console errors.

### Still open

- `scripts/verify-calibration-browser.cjs`, `falsify-calibration.mjs` and `verify-calibration-examples.py` target the old lab markup and the old reliability driver text; they are frozen to the earlier revision (the examples verifier also requires NumPy 2.3.5 / SciPy 1.18.1 / scikit-learn 1.9.1, not installed here) and were not edited.
- MathBlock panning (three display equations scroll at 390/32 px) is the known shared follow-up.
- Build note: two of the six builds were started with under 2.5 GB free RAM (1.8 and 1.6 GB) because the check was read but not waited on; both completed without error.

## Closure

Closure review 2026-12-02 (independent; did not write the fixes). Server http://localhost:4794 (`dist-review57`, build started 17:42:32); every topic source is older (newest `CalibrationShared.jsx` 17:33:49), so the page was judged as built. Real 32 px default font (persistent Edge profile) at 390, 768 and 1280 px. Evidence: `scratchpad/closure/cal/` (`sweep.cjs` with `sweep-<w>.out/.json` and `states-<w>.json`; `text.cjs`, `page-text.txt`, `svgs.txt`, `shots/`; `practice.py`; `leak.py` / `leak-390.txt`; `jsxbreak.py`; `pins.py`; `cmp.mjs`, `cmphead.mjs`; programme stdouts `*.stdout.txt`; `reg.py`, `airfoil-partial.stdout.txt`; `rename/` trial).

Verdict: **not accepted — two material closure-bar items (revision words in the programmes) and three minor items remain.** Everything else in the review is closed.

### Checked and closed

- **Practice (finding 1).** Recomputed with `python -B` (`practice.py`): P1 confidence .9 for both groups, correctness .75 and .95, pooled .25×.75+.75×.95 = .9, class-1 gaps +.15 and +.05; P2 PAV on 0,1,1,0,0,1,1 gives 0, ½, ½, ½, ½, 1, 1 after three merges (the 2/3 look-back step as described); P3 k = 18, q = 9 (α .1), k = 20 → ∞ (α .04), k = 19, q = 9.5 (α .05); P4 {A, B} at .65, {A} at .6; P5 k = 3, q = −1, [41, 63] and k = 5, q = 4, [36, 68]; P8 A 240 / B 310 at c = 20, A 165 / B 85 at c = 5, tie at c = 13 (rendered as 85 and 13, no float tails). P6 (filtering misclassified calibration examples) is not discussed in the body. Every solution opened and read. No lab state reaches a setup: the reliability lab (10 cards × 3 bin choices × every 0.05 forecast stop, 630 readouts, each self-consistent), PAV (three fixed datasets × every merge, Back), rank lab (nine body scores only; α × place 5×5 grid), local scale, temperature threshold and APS cutoff were swept and scanned for the practice numbers (`leak-390.txt`: only incidental matches such as ".85" thresholds). No "Practice N" presets, no figure/investigation pointers, no graded gates; practice solutions use the standard disclosure.
- **Labs (finding 2).** Six inline labs plus two measured-figure selects. Figure-local control distance (drawing changed by the control): max 461 px at 390 (PAV Reset; screen 844), 424 px at 768/1280; control-to-drawing span at most 864 px at 1280 (screen 900). No item editors or preset walls.
- **Gate (finding 3).** Checkpoint gone; the TF-IDF leak paragraph is visible prose under the lanes drawing.
- **Narrow layout (finding 4).** scrollWidth equals viewport at all widths; no clipped words; no clipped select options; no sideways tables (cards at 390). Only `pre` code blocks and three KaTeX displays at 390 scroll (shared follow-ups). 46 SVGs, 331 labels: smallest 14.6 px at 390, 24 px at 768, 25.3 px at 1280. Label size/outside/overlap/stroke-through/fill-over checks: 0 issues at default and over the full grid sweep at all three widths. No console errors.
- **Run-ons (finding 5).** "scale 1and" fixed; rendered-text run-on scan clean (only code identifiers and KaTeX); JSX line-break scan of the five .jsx files clean; `find-jsx-comma-text.mjs` clean.
- **Colour (finding 6).** No hue in 60–175° with saturation > .12 in any topic colour; cyan is #7cc4d0 (hue 189°).
- **Diagram gaps.** Rank places (n = 9; every α step 0.05–0.5 matches ⌈10(1−α)⌉ and the k-th score, including ∞ at .05); airfoil strip lanes 240/120/120 and ridge 54/66 and 54/54, independently reproduced by running `regression_experiment()` locally (`reg.py`); class thresholds .4 > .3 dropped, .7 ≤ .8 and .9 ≤ .95 kept, set {B, C}. Also checked: score-set figure (q = .6 rank 8; {A}, {A, B} at equality, empty), local-scale intervals ([8, 12], [4, 16], [14, 26]), CQR ([12, 18]; −1 out, −2 kept, 2 out), resolution (costs 16/14, Brier .16/.15), mosaic .9, temperature softmaxes, PAV readouts at every step.
- **Minor finding 1.** No heading-size title inside the conditioning figure.
- **Programmes.** Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2, scikit-learn 1.7.2. `reliability_bins.py` rerun here: stdout equals the shown output verbatim ("boundary example: counts [1, 2], ECE 0.166667"; the shown block omits the final newline). LF pins verified for all six programme/attribution files (`pins.py`); old pins c3359a95… and 064372ff… confirmed against HEAD. `monotone_map.py`, `conformal_rank.py`, `calibration_calculations.py` stdout identical; displayed code identical to downloads. Against HEAD, only `reliability.code` and `reliability.expected` changed in `calibration-examples.js`; `uncertainty_experiments.py`, `calibration_calculations.py` and their code/expected are unchanged. The page states the scikit-learn ≥ 1.8 requirement in bold before the install block (§7) and in §4; ATTRIBUTION.txt says the same. ATTRIBUTION.txt wording is clean (no packet/verifier/legacy wording) and its pin matches.

### Remaining defects

Material (closure bar: revision words attached to programmes):

1. `uncertainty_experiments.py` line 43, shown on the page in §7: `# First 320 legacy 'pool' rows are split without inspecting their outcomes.` Fix: comment-only edit, e.g. `# The first 320 rows (split value 'pool') are divided by position without inspecting their outcomes.`; check `ast.dump` is identical (verified for that wording); update the LF bytes/SHA-256 in `calibration-data.js`, the §3 bytes/SHA line in `ATTRIBUTION.txt`, then ATTRIBUTION's own pin, and `calibrationExamples.experiments.code`. Output unchanged; no rerun needed for an AST-identical edit.
2. `calibration_calculations.py` (linked download): docstring "All fixtures are constructed" and JSON key `"boundary_fixture"` (in the code and in the `checked-results.json` the learner's run writes; not in the shown stdout). Fix: docstring → "All examples are constructed" and key → `"boundary_example"` (both same length, so bytes stay 11811), then a real rerun here. A scratch trial (`scratchpad/closure/cal/rename/`) gives stdout byte-identical to the shown output and a JSON that differs from `docs/teaching/drafts/calibration-conformal-prediction/checked-results.json` only in that key and the known last digit of `b`. Re-pin the SHA in `calibration-data.js`, ATTRIBUTION §3 and ATTRIBUTION's own pin, and `calibrationExamples.calculations.code`. The drafts record and `verify-calibration-data.py` / `verify-calibration-models.mjs` read the drafts JSON and can stay as they are.

Minor:

3. `calibration_calculations.py` still has a `"practice"` key holding the removed practice setups: rank n = 14 at α .2, PAV 1…6 with labels 0,1,0,1,0,1, CQR scores −2…3 and −5…−1. They are no longer the page's practice tasks. Rename it, e.g. `"further_checks"`, in the same rerun as item 2.
4. The readiness table maps practice 6 to "Trace four label roles … Section 4, the four lanes". The new practice 6 tests filtering the conformal calibration set, which is about exchangeability (§5). Move the pointer or drop it.
5. Version note (pre-existing, not part of this fix): on scikit-learn 1.7.2 the airfoil raw-quantile and CQR mean widths are 14.381674 and 15.914376, against the shown 1.9.1 values 14.353792 and 15.886494. Constant and ridge match exactly. "A different library version can move the last digits of a fitted optimum" understates this for the gradient-boosting quantile models; consider "can change fitted quantile models' widths in the second decimal".

Known shared follow-ups (not blocking): stale `verify-calibration-browser.cjs`, `falsify-calibration.mjs` and `verify-calibration-examples.py`; MathBlock panning (three KaTeX displays at 390); code-block horizontal scroll.

## Corrections (closure round 2)

Fixed 2026-12-02 by the topic author. Scripts and records are in `scratchpad/fix-cal/`: `round2.py` (programme edits, rerun and re-pins), `round2.json` (old and new pins, AST check, rerun stdout), `run2/` (the rerun's stdout and `checked-results.json`), `round2b.py` and `round2c.py` (prose and ATTRIBUTION), and `round2-checks.txt` (sweeps and text scan).

1. **`uncertainty_experiments.py` line 43.** Only the comment changed, to `# The first 320 rows (split value 'pool') are divided by position without inspecting their outcomes.` `ast.dump` of the old and new source is identical, so the programme was not rerun. The served copy and the packet copy (`docs/teaching/drafts/...`) are byte-identical. Pins (LF bytes): `92463e8a…`, 8740 bytes → `a7913ea9…`, 8765 bytes. These were updated in `calibration-data.js` and in ATTRIBUTION §3. `calibrationExamples.experiments.code` now equals the served file.
2. **`calibration_calculations.py`.**
   - The docstring now says "All examples are constructed", the key `boundary_fixture` is renamed `boundary_example`, and the key `practice` is renamed `further_checks` (minor 3).
   - Real rerun here (Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2, scikit-learn 1.7.2): stdout is byte-identical to the shown output.
   - The written `checked-results.json` differs from the packet's only in the two renamed keys and the known last digit of `sigmoid.b` (…602 vs …605).
   - The page does not read either key: it reads `calibration-data.js`, not this JSON.
   - Served and packet copies are byte-identical. Pins: `c2884d2a…`, 11811 bytes → `89c328dc…`, 11817 bytes, updated in `calibration-data.js` and ATTRIBUTION §3. `calibrationExamples.calculations.code` now equals the served file.
   - The packet's `checked-results.json` was left alone; `verify-calibration-data.py` and `verify-calibration-models.mjs` read its old keys.
   - The old programme pins are still hard-coded in `scripts/verify-calibration-examples.py` (`PACKET_CALCULATIONS_SHA`, `PACKET_EXPERIMENTS_SHA`). They also appear in older evidence JSON under `docs/teaching/evidence/`, which are frozen records. Those scripts and records were not edited.
   - ATTRIBUTION's own pin in `calibration-data.js` is now `2cfe5e10…`, 7157 LF bytes; this includes the wording change in item 5.
3. **`practice` key.** Renamed in item 2.
4. **Readiness table.** The practice 6 pointer moved from the four-lanes row to the row "Explain the n+1 by the combined rank of the unseen example, and what breaks exchangeability with it" (Section 5, the ten places).
5. **Library-version wording.**
   - §7 now reads: "Other library versions can change fitted models: on scikit-learn 1.7.2 the gradient-boosted quantile intervals come out about 0.03 dB wider on average (raw 14.381674 and CQR 15.914376 dB against the 14.353792 and 15.886494 shown here), while the constant and ridge rows match exactly."
   - These 1.7.2 figures are the closure reviewer's partial rerun of the regression experiment, quoted as given.
   - ATTRIBUTION.txt says the same in short form.

The rebuilt `dist-fix-cal` (preview on 7034) was checked again at 390, 768 and 1280 px with a 32 px font, and the rendered text was scanned again; results are in `round2-checks.txt`.
- Result: 0 label/stroke/fill/outside issues and 0 console errors over the full lab grid at 390, 768 and 1280 px; no overflow or clipped text; smallest SVG label 14.6 px at 390; rendered text scan clean (only the KaTeX subscript "new" and the shared wrapper's hidden kicker).

### Coordinator follow-up (2026-12-02): verifier pins

`scripts/verify-calibration-examples.py` now pins the new LF-normalised hashes PACKET_CALCULATIONS_SHA 89c328dc… and PACKET_EXPERIMENTS_SHA a7913ea9…, matching the edited packet files. Its oracle still reads `boundary_fixture` from the unchanged packet `checked-results.json`, which is consistent. Generated evidence JSONs under docs/teaching/evidence keep the old pins (shared follow-up).

## Closure recheck (2026-12-02)

Independent closure recheck (did not write the fixes). Server http://localhost:4794 (`dist-review59`, build started 18:20:45); every topic source is older (topic .jsx 18:07:28, `calibration-data.js` 18:07:46, `calibration-examples.js` 18:06:44, the two edited programmes 18:05:50; `scripts/verify-calibration-examples.py` 18:20:36 is not part of the build). Served `learn-assets/calibration/*` files are byte-identical to `public/`. Real 32 px default font (persistent Edge profile) at 390, 768 and 1280 px. Evidence: `scratchpad/closure/cal2/` (`pins2.py`/`pins2.out`, `cmp2.mjs`/`cmp2.out`, `run/` with the rerun's `checked-results.json`, `calibration_calculations.stdout.txt`, `airfoil-rerun.stdout.txt`, `sweep.cjs` with `sweep-<w>.out/.json` and `states-<w>.json`, `leak-390.txt`, `text.cjs` with `page-text.txt`, `svgs.txt`, `shots/`, `textclip.cjs`/`textclip-390-open.out`, `jsxbreak.out`, `HEAD-*.py`).

Verdict: **ACCEPT.** All five closure items are closed and the regression pass is clean.

1. **`uncertainty_experiments.py`.** The only diff against `git show HEAD:` is the line-43 comment; `ast.dump` of the HEAD and current sources is identical. LF pin `a7913ea9…`, 8765 bytes, matches the file and appears in `calibration-data.js`, ATTRIBUTION §3 and `scripts/verify-calibration-examples.py` (`PACKET_EXPERIMENTS_SHA`); the old pin `92463e8a…` is gone from all three. Served, packet and dist copies are byte-identical; `calibrationExamples.experiments.code` equals the served file. No revision words remain in any served programme or ATTRIBUTION ("without inspecting their outcomes" is plain meaning).
2. **`calibration_calculations.py`.** Diff against HEAD: docstring "All examples are constructed", `boundary_example`, `further_checks`; nothing else. Rerun here from a copy of the served files (Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2, scikit-learn 1.7.2): stdout equals the shown `calibration_calculations-output.txt` (the shown block omits only the final newline), stderr empty. The written JSON has no `fixture`/`practice` keys and differs from the packet `checked-results.json` only in the two renamed keys and `sigmoid.b` (…602 vs …605, the known last digit). LF pin `89c328dc…`, 11817 bytes, matches and appears in `calibration-data.js`, ATTRIBUTION §3 and the verifier (`PACKET_CALCULATIONS_SHA`); old `c2884d2a…` gone. Served/packet/dist byte-identical; shown code equals the file. All eight pins in `calibration-data.js` match (programmes and ATTRIBUTION LF-normalised; the two CSVs by raw bytes, unchanged).
3. **Readiness table.** Practice 6 now points to "Explain the n+1 … what breaks exchangeability" (Section 5, the ten places); the four-lanes row no longer cites it.
4. **Version wording (§7 and ATTRIBUTION).** Local rerun of `regression_experiment()` gives constant 100/18.991917, ridge 108/16.370437, raw quantiles 93/14.381674, CQR 103/15.914376: the quoted 1.7.2 numbers are exact, constant and ridge equal the shown 1.9.1 rows, and both quantile methods are 0.027882 dB wider ("about 0.03 dB"). ATTRIBUTION's short form says the same.
5. **ATTRIBUTION's own pin.** `2cfe5e10…`, 7157 LF bytes, matches the served file.

Regression pass (390/768/1280, 32 px): page scrollWidth equals the viewport; only `pre` code blocks (all widths) and three KaTeX displays (390) scroll — shared follow-ups. No clipped visible words (the only hits are the shared wrapper's visually hidden `nt-lab-label` titles); no clipped select options. 46 SVGs, 331 labels; smallest 14.6 px at 390, 24 px at 768, 25.3 px at 1280. Label size/outside/overlap/stroke-through/fill-over and literal checks: 0 issues at default and over **every reachable value** of every label-moving control (sweep upgraded from quarter points to every slider step): reliability lab 10 cards × 3 bin choices × 21 forecast stops (631 states), PAV 3 datasets × every merge + Back (13), temperature threshold every step (11), rank lab every α × every place (101), local scale every step (20), APS cutoff every step (16), both measured-figure selects. Figure-local control distance at most 461 px at 390, 424 px at 768/1280 (screen 844/1024/900). No console errors. `find-jsx-comma-text.mjs` and the JSX line-break scan of the topic and the four Calibration*.jsx files: clean. Rendered text (all disclosures open): no revision words in programme context ("recorded outcomes/talks" are plain meaning), no raw TeX, no literals except "AUC itself is undefined" (explained), run-on hits only in code, hashes and KaTeX MathML. Practice: all eight solutions read; numbers recomputed (`practice.py`), P8 renders 85 and 13 without float tails; the full-step lab states contain no practice setups (hits are incidental slider values such as cutoff .65 on the lab's .5/.3/.2 classes, unlike practice 4's [.5, .35, .15]).

Remaining: none blocking. Known shared follow-ups unchanged: MathBlock panning at 390, code-block sideways scroll, stale `verify-calibration-browser.cjs` / `falsify-calibration.mjs`, and generated evidence JSONs under `docs/teaching/evidence/` that keep the old programme pins.
