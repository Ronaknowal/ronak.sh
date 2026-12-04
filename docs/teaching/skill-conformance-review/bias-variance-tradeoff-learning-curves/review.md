# Bias–Variance Tradeoff & Learning Curves — skill-conformance review

Reviewed: 2026-12-02, source as of commit 3f426dcd plus working tree. The lesson files are unmodified in the working tree:
- `src/learn/data/topics/bias-variance-tradeoff-learning-curves.jsx`;
- `src/learn/components/lesson-labs/BiasVariance{Figures,Labs,Shared}.jsx`, `bias-variance-labs.css`;
- `src/learn/data/bias-variance-{data,models,examples}.js`.

Reviewer: independent.
Verdict: material improvements

The ledger records revision 3 (concept-intuition, 26 September 2026) with both phases complete; it predates the current skill and the Classical ML visual vocabulary. The teaching is accurate and the page has many real drawings (prediction rulers, the finite training worlds with every fitted curve, the fold-size bars, the measured airfoil learning curves, the projection sketch, the Brier/zero-one comparison and the ridgeless risk curve). The problems are the same generation's layout: two large preset labs in card frames with controls far above their drawings, green as a meaning colour, tables that scroll at 768 and 1280, author/process wording, and two practice answers on the page.

Evidence: http://localhost:4798/learn/topic/bias-variance-tradeoff-learning-curves (`dist-review11`, a production build of the current source). The Edge persistent profile has `default_font_size` 32, and computed `html` is 32px at 390, 768 and 1280. Scripts and outputs are in `scratchpad/review/cml16/` (`bv/`): `capture2.cjs`, `scan16.cjs`, `ctrldiffg.cjs` (results in `control-distance.txt` here), `textclip.cjs`, `labelcheck16.cjs` (390 sweep: 48 + 74 lab states, every select option, typed extremes), `words.py`, `ovf.cjs`. No console errors.

Numbers I recomputed with Python -B agree: practice 1 variance 14/3 and error 20/3, always-4 error 3; practice 2 23/32 = 0.71875 and 55/32; practice 6 (n=10, p=3, σ²=2) training MSE 1.4, fresh MSE 2.6, gap 1.2, prediction variance 0.6; practice 7 Brier 0.22 / 0.26 and zero-one 0.3 / 0.5; the ridgeless table row γ = 0.9 gives 0.46 + 0.04 = 0.50.

## Material findings
1. [D] Practice answers are on the page for 3 of 8 tasks.
   - Task 2 (σ = 1 at x = 0.5): the finite-worlds lab preset "Louder noise: σ = 1" is exactly this case, and the solution says so ("The investigation's 'Louder noise' setup is exactly this case").
   - Task 7 (P(Y=1) = 0.7, A always 0.6, B 0.4 or 0.8): Figure 6 and its table use the same procedures and print Brier 0.22 / 0.26 and zero-one 0.3 / 0.5.
   - Task 8 (γ = 0.75 and 0.9): the Figure 7 table prints the γ = 0.90 row (0.01, 0.45, 0.46, 0.50).

   Tasks 1, 3, 5 and 6 use changed operands; task 4 is an open project. Fix: change task 7 to P(Y=1) = 0.6 with B = 0.3 or 0.9, task 8 to γ = 0.6 and 1.25, task 2 to a different σ and probe, and remove the practice-equivalent preset.
2. [C] The two labs are preset dashboards in card frames, with controls far from their drawings (`control-distance.txt`).
   - Each lab is a bordered `section.bv-investigation` with its own `<h3>` title and Reset header; figures are stacks of bordered `div.bv-panel` cards (23 on the page).
   - "Move one prediction; watch which term moves" has 5 fields and 9 preset buttons; "Enumerate every possible tiny training set" has 7 fields/selects and 9 presets and is 52,955 px tall at 390.
   - At 390 (844 screen) 28 of the 28 controls that change a drawing are more than one screen from it (975–6,842 px); at 1280 (900 screen) 24 are (1,050–3,123 px). Every control sits above the drawing, separated by the preset wall and range text.

   Fix: drawing first, one to three controls under it (three predictions on the ruler; curvature, noise and probe for the worlds), presets moved into the prose as worked cases.
3. [C] Green carries meaning: `#8eb9a5` draws the average-prediction line in the worlds plots (27 strokes), the variance segment of the waterfall bar, the projection line and the route border; `#4f6a5d` draws every individual world curve. The lab text says "Dashed green line m: the average of the three predictions" and "you can see gold through the gaps in the green dashes". Fix: vocabulary colours with direct labels; rewrite both sentences.
4. [E] Tables scroll sideways at 768 and 1280: 16 at 768 and 17 at 1280, for example "Five folds per fitted size" 2223/745 px, "Recorded mean training MSE" 1759/745, "Both designs at these settings" 1619/692, the expansion table 1416/705. In Figure 1 the expansion card cuts "zero: a…" and "squarec…" at the right edge. (At 390 the tables become cards and fit.) Fix: wrap cells and use the card layout whenever a table does not fit, at every width.
5. [E] Labels collide with lines and leave their box (labelcheck at 390).
   - Grid lines through annotations: "tree better from 240" (Figure 3), "lowest observed" (boosting trajectory), "0.35" and "0.65" (zero-one plot), "noise 0.04" and "0.58" (both risk-curve panels).
   - In the prediction-ruler lab the "f" and "m" labels overlap whenever the bias is zero, which is the baseline state (8, 10, 12 with f = 10) and every typed state with m = f.
   - In the worlds lab the lowest y-tick ("−0.694" or "−0.915") is drawn outside the SVG for the constant/quadratic and line/quadratic degree choices.
   - SVG text is small at 390: 85 labels between 9.6 and 11.9 px (the rulers' ticks and "D1 8", "m − f = 0" at 9.6 px).

   Fix: stack f and m on two label rows with leaders, keep tick labels inside the plot box, move annotations off grid lines, and recompose at 390.
6. [E] Raw notation in learner text: Figure 1's deviation table prints "f̄(x) − f̂_D(x)" with a literal underscore. Fix: a real subscript D.
7. [B] Author and revision words reach learners.
   - "Author calculations used NumPy 2.3.5 and scikit-learn 1.9.1"; "The larger retained author calculation checks this identity on 61 probe positions".
   - "its notation differs from this manuscript's signed bias" (Further learning).
   - "supplied" attached to the data and runs: "The supplied Airfoil Self-Noise data", "this supplied collection", "rows retained in the supplied file", "The supplied collection, split once", practice 4 "Using only the supplied 1,200-row development pool".
   - "recorded" attached to outputs: "The recorded mean validation MSE", "These are the recorded values", the table "Recorded mean training MSE", "all 120 recorded rounds", the select "Inspect one recorded round", "an explanatory trace through recorded values", the readiness row "Read the recorded airfoil curves".
   - Practice 4: "Keep the original feature set".
   - Lab readouts print "draft: [8, 10, 12], f = 10, σ = 1" and "draft: c = 1, σ = 0.5, …", process words for the field state.

   Fix: describe the measured results and the data; name the programme by what it computes.

## Diagram and illustration gaps
1. **Figure 1, the three-deviation identity** — a small number line with four dots and three brackets (about 300 px wide at 1280, labels at 9.6 px at 390), then two text tables carrying the expansion. Proposed drawing: one large ruler per training draw (three draws), each with f, f̄, f̂_D and a fresh Y, the three signed deviations as coloured arrows, and a 3×3 grid of products where the six cross cells are drawn crossed out with their zero-mean reason; this replaces the "Squaring the sum" text table.
2. **"Irreducible" is relative to what you measure** — two tiny bars (1.25 and 0.25). Proposed drawing: the Y = X + Z + ε scatter at one X, coloured by Z = ±1, with the conditional means for "X only" and "X and Z" and the remaining spread bracketed.

## Minor findings
1. At 390 the lab's Reset button sticks out 3 px past the viewport (scrollWidth 393).
2. The lab notes ("Every valid edit recomputes …") repeat the shared contract; one short lead per lab is enough.
3. The schematic Figure 1 and the measured Figure 3 sit in the same visual style; the "not measured" caveat is in the caption only.

## Verified clean
- Computed html font 32px at 390, 768 and 1280; no console or page errors in capture, scans or sweep. No `NaN`, `Infinity` or `null` values in any lab state; the "undefined" hits are the explanatory "γ = 1, undefined" boundary.
- No internal IDs; no letter/digit or letter/minus run-ons; no clipped words at 768 (at 390 only the visually hidden card headers are clipped).
- No drawing scrolls sideways at any width.
- The comma-expression scan is clean for the topic and its three component files.
- The decomposition, finite-world enumeration, optimism identity, Brier/zero-one example and ridgeless risk formula recompute and are carefully qualified (fixed design, independence of fresh noise, asymptotic regime).
- Not counted (shared follow-ups): MathBlock panning at 390 and code-block `pre` scrolling.


## Corrections

Fixer, 2026-12-02. Files changed: `src/learn/data/topics/bias-variance-tradeoff-learning-curves.jsx`, `src/learn/components/lesson-labs/BiasVariance{Figures,Labs,Shared}.jsx`, `bias-variance-labs.css`, `public/learn-assets/bias-variance/ATTRIBUTION.txt`. Data, model and example modules are unchanged. Checked on a production build (`dist-fix-bv`, port 7022) with an Edge profile whose default font is 32 px (computed `html` 32px at 390, 768 and 1280). Evidence in this folder: `fix-results.json` (label sweep, control distance, drawing-to-controls gap, clipped text, text scans, leak check), `practice-leak-check.cjs`, and two screenshots of the redrawn Figures 1 and 2 at 1280/32 px.

### Material findings
1. **Leaked practice (D).** All eight tasks rechecked against the body, captions, drawing labels, aria descriptions, programme output and both labs' full control ranges.
   - Task 1 now has unequal probabilities (2, 6, 10 with probabilities ½, ¼, ¼; f = 5; noise variance 3; compare "always 6"): answer 0 + 11 + 3 = 14 against 4. The ruler lab has three equally likely dots with f = 10 and σ = 1 fixed, so it cannot reach this.
   - Task 2 is a spring loaded at 0, 1 and 3 kg, quadratic fit predicting at 2 kg, noise ±0.6: weights −1/3, 1, 1/3, variance 0.44, error 0.80. The worlds lab's design is fixed at −1, 0, 1, and the unequal spacing is not a translation of it. The "Louder noise" preset no longer exists.
   - Task 7 is a rain alarm with P(rain) = 0.6, A always 0.62, B 0.2 once in four and 0.76 otherwise: Brier 0.2404 / 0.2992, zero-one 0.4 / 0.45 (B's zero-one is no longer the 0.5 printed for Figure 7's B).
   - Task 8 uses p = 500 and n = 350, 480, 625 (γ = 0.7, 0.96, 1.25): 0.4333, 1.04, 0.20; none is a row of the Figure 8 table.
   - Task 6's fresh-input sentence reworded; tasks 3–6 otherwise unchanged (different operands, open projects). Every number recomputed with Python -B (`fix-bv/practice_compute.py`) and printed from the model functions.
   - `practice-leak-check.cjs` searches the rendered learner text outside the practice section (with every `details` opened, SVG text and aria labels included) for each task's answer values and setup phrases, and records why each lab cannot reach the task. Result: the only matches are coincidences (a "round 14" select option, the "11." section number, the fold size 480, and KaTeX's flattened text of γ − 1 over .04); no answer or setup phrase appears outside the practice section.
2. **Preset dashboards and far controls (C).** Both labs are rewritten on the shared inline `Investigation` wrapper (visually hidden kicker and title, a lead question in the prose before each). No card frame, no h3, no presets, no draft/apply state, no comparison baseline. Each reads key → drawing → controls → live readout → tables:
   - prediction ruler: three controls (D1, D2, D3; slider plus typed value), f = 10 and σ = 1 fixed; the ruler, outcome lane, bias bracket and decomposition bar are one drawing.
   - finite worlds: three controls (curvature, noise, probe); all three degrees are drawn at once with all eight fitted curves, and a bar per degree shows bias² + variance + noise. Design and degree selectors are gone; the five-input comparison stays as the checkpoint in prose, with values computed by the model.
   - The former preset cases are worked in the prose (procedure B as 9, 9, 9; curvature 0; noise 0).
   - `ctrldiffg` (every control operated, drawing markup diffed): at 390, 0 of 17 controls over one screen (largest 538 px); at 1280, 0 (largest 433 px). The one "changed no drawing" control is a table's "Show all 20" button. The fold toggle and the round selector sit directly under the drawing they change, each in its own figure, so `ctrlgap2` measures them against that drawing.
3. **Green (C).** All green/olive removed (`#8eb9a5`, `#4f6a5d`, `#9fb0a8`, the green-tinted greys and focus ring). A declared role palette is in `BiasVarianceShared.jsx`: truth light neutral, average prediction blue dashed, individual fits violet, fresh outcomes rose, probe/focus amber; the three terms take the colour of their cause (bias blue, variance violet, noise rose) in the ruler, the worlds lab and Figure 1. The two sentences about "dashed green line" are replaced by a walkthrough naming the new marks. A rendered-colour scan finds no green-dominant colour in the lesson.
4. **Scrolling tables (E).** All topic tables use a new `Table` in `BiasVarianceShared.jsx`: cells wrap, a table that still does not fit becomes labelled cards, and tables over 14 rows show 12 rows, a count and a show-all button (the 20-row fold table). No element in the lesson scrolls sideways at 390, 768 or 1280 apart from code blocks and display maths (shared follow-ups); `scrollWidth` equals the viewport at all three.
5. **Label collisions (E).** Every drawing is laid out in CSS pixels at its measured width with labels at max(13 px, min(0.75 rem, width/24)); there are no gridlines inside plots and annotations sit in margin rows. In the ruler, f is labelled above the lanes and m below them, so they never share a row; tick labels are placed outside the plot box and the lowest one is kept above the x labels. `labelcheck` (stroke through label, overlap, outside, under 12 px, literals) over every SVG and every lab state including slider ends, combined extremes and typed extremes: 0 issues at 390, 768 and 1280. `minfont` at 390/32: smallest label 12.0 px (the subscript D), every other label 14.6 px.
6. **Raw notation (E).** f̂_D is drawn with a real subscript (SVG `tspan`, HTML `sub`), and f̄ with a real overline (the combining macron sat off the letter). Rendered-text scan finds no raw `_`, `^` or TeX outside file names and KaTeX braces.
7. **Process wording (B).** Removed or rewritten: "Author calculations…" (now "The printed output comes from NumPy 2.3.5 and scikit-learn 1.9.1"), the "retained author calculation" sentence, "this manuscript's" (now "this lesson's"), every "supplied" and "recorded", "original feature set", the draft/applied readouts, "The full slide sequence was read; the video itself was not watched", "Documentation reviewed", and the revision words new/earlier/unchanged/retained/preserved where they described the authoring. `ATTRIBUTION.txt` no longer says "unchanged member" or explains why the lesson serves its own copy. The rendered scan for new, original, earlier, unchanged, retained, preserved, witness, supplied, accepted, recorded, author, manuscript, fixture, draft and preset returns nothing.

### Diagram gaps
1. **Figure 1, the three-deviation identity.** Replaced by three rulers, one per training draw of a constructed example (f = 10, predictions 9, 11, 13 so f̄ = 11, fresh outcomes 9 or 11). Each ruler chains three coloured arrows tip to tail (f̄ − f̂_D violet, f − f̄ blue, Y − f rose) with signed values, plus the whole error Y − f̂_D; the points are labelled below the axis with spread labels and short leaders. Under it the nine products are drawn as a grid (a list at narrow widths): the diagonal kept with its averages 1, 1 and 8/3, the cross products crossed out with their zero-mean reason. This replaces the "Squaring the sum" text table; the prose walks through the drawing.
2. **"Irreducible" is relative to what you measure.** New Figure 2: eighteen constructed outcomes at one X drawn as Y − X, nine with Z = −1 (cyan circles) and nine with Z = +1 (peach triangles), at normal quantiles of the noise. Given X alone they share one mean and a bracketed spread of variance 1.25; given X and Z each group has its own mean and variance 0.25. Placed before the walkthrough with a lead question.

### Minor findings
1. The lab Reset no longer sits in a header; page `scrollWidth` is 390 at 390.
2. The repeated "Every valid edit recomputes…" notes are gone; one lead sentence per lab.
3. Figure 1 now says "constructed example" in its caption and draws actual constructed values; Figures 4–5 call themselves measured.

### Verification (dist-fix-bv, 32 px default font)
- `labelcheck` 390/768/1280: page 72 SVGs, 233 labels, 0 issues; ruler lab 31 states, worlds lab 31, learning-curve figure 5, trajectory figure 123: 0 issues each; no console or page errors.
- `ctrldiffg`: 0 of 17 controls over one screen at 390 and at 1280. `ctrlgap2` (first drawing in each lab or figure to its control row): at most 0.33 screen at 390 and 0.17 at 1280.
- `textclip` 390/768/1280 with details open: the only clipped words are the visually hidden lab titles of the shared wrapper.
- The only `<select>` ("round 120") fits its inner width at all three widths.
- `node scripts/find-jsx-comma-text.mjs` on the four changed .jsx files: clean.
- Still open (shared, not changed here): KaTeX display blocks and code `pre` scroll sideways at 390.

## Closure

Closure reviewer (independent), 2026-12-02. Verdict: **not closed; three material defects remain.** Everything else in the Corrections holds.

Server: http://localhost:4796 (`dist-review35`, built 01:55, after the last source edit at 01:45). Edge persistent profile with `default_font_size` 32; computed `html` 32px at 390, 768 and 1280. Evidence: `scratchpad/closure/bv/` (`probe-*.json`, `text-*.txt`, `labelcheck.out` and `labelcheck-*.json`, `ctrl.out` and `ctrl-*.json`, `fillover.out`, `textclip-*.out`, `selclip.out`, `leakcheck.out`, `calc.py`, `finite_worlds.run.txt`, `verify_examples.run.txt`, `svg390/`, `shots2/`, `crop-ruler-1280.png`, `bar-over-label-1280.png`).

### Material
1. **The decomposition bar covers the "squared bias" label at 768 and 1280** (prediction-ruler investigation, every state). The first legend row's baseline sits only 12 px below the 0.9·fs bar. At 390 (fs 14.6) the label clears, but at fs 24 the bar overlaps the top 5.2 px of "squared bias (m − f)² …" (`fillover.out`, `bar-over-label-1280.png`). `labelcheck` misses this because it tests only stroked marks. Required fix: put the first row at least one full ascent (about 0.85·fs) below the bar, i.e. baseline at `y + barH + 6 + 0.85·fs`, and grow `decompositionRows` to match.
2. **An internal ID is shown as a file name.** The appended block's code header and the downloads list print `bias-variance-tradeoff-learning-curves-example-05.py`, which is the lesson ID plus an index. The prose says the block is appended to `airfoil_learning_curve.py`. Required fix: give `settingAndTrajectory` a learner-facing name (for example the header "appended to airfoil_learning_curve.py", with a download such as `airfoil_setting_and_trajectory.py`) so the slug never appears.
3. **Figure 2's stated variances are not those of the drawn points.** The nine noise values are Φ⁻¹((i − ½)/9)·0.5, and their population variance is 0.2167, not 0.25. So the eighteen drawn outcomes have variance 1.2167 given X and 0.2167 within each Z group. The caption says "The same eighteen constructed outcomes … spread with variance 1.25 … the spread left inside each group is 0.25", and the drawing labels say the same (`calc.py`). Required fix: scale the nine values by √(0.25/0.21667) ≈ 1.0742 so that the drawn sample has variance exactly 0.25 (then 1.25 holds too). Alternatively, label and caption the drawing as quantiles of a variance-0.25 noise and state the model variances separately.

### Minor
- The finite-worlds drawing is one 959 px SVG at 390 (three plots and the bars). `ctrldiffg` passes (largest 433 px, measured to the SVG). However, the probe slider is about 1.1 screens from the bottom of the top "constant" panel. Consider splitting it into per-degree SVGs or moving the controls between the plots and the bars.
- The cyan used for Z = −1 and the monitoring trace (#7cc4d0) is blue-dominant, not green, and is acceptable. No green or olive was found in the rendered-colour scan.

### Verified closed
- Practice: tasks 1, 2, 7 and 8 recomputed with Python -B and they agree: 1 gives 0 + 11 + 3 = 14 against 4; 2 gives weights −1/3, 1, 1/3, variance 0.44 and error 0.80; 7 gives Brier 0.2404 / 0.2992 and zero-one 0.4 / 0.45; 8 gives 0.4333, 1.04 and 0.20. Task 6 gives 1.4, 2.6, 1.2 and 0.6. `practice-leak-check.cjs` finds only the coincidences the fixer listed. No lab reaches a task. The ruler is fixed at three equally likely dots with f = 10 and σ = 1. The worlds design is fixed at −1, 0, 1, and over every reachable probe with σ = 0.6 the quadratic variance is 0.435 or 0.4496, never 0.44. Figures 7 and 8 have no controls, and no ridgeless table row is 0.7, 0.96 or 1.25. Every solution was read.
- Labs: inline `Investigation` with three controls each, no presets or apply step. `ctrldiffg` at 390 and 1280: 17 controls, none over one screen, largest 538 px. The only control that changes no drawing is the table's "Show all 20". The learning-curve and validation/trajectory figures are each split in two.
- Labels: `labelcheck` at 390, 768 and 1280 (72 SVGs, 233 labels; ruler 31 states, worlds 31, folds 5, trajectory 123, including slider ends, combined extremes and typed extremes) found 0 issues and no console errors. Smallest label at 390 is 12.0 px (subscript D); at 768 and 1280 it is 19.2 px. Ruler: f sits above the lanes and m below, and the ticks are outside the plot.
- Figure 1: three rulers with correct arrow chains (+2/−1/+1 → +2; 0/−1/−1 → −2; −2/−1/+1 → −2) and the products list. The diagonal averages are 1, 1 and 8/3, and the cross terms are 0 over all six pairs.
- Tables: the topic Table wraps and falls back to cards (22 card sets at 390). The fold table shows "Showing 12 of 20 rows" with Show all. After expanding, no table wrap overflows and page `scrollWidth` equals the viewport at all three widths. Only KaTeX display blocks and code `pre` scroll (shared follow-up). The round select's longest option fits at every width.
- Text: `textclip` finds only the visually hidden lab kicker and titles. There are no letter/digit or letter/minus run-ons (the hits are the SHA-256 digest, the DOI and code). The word scan for the revision/author list returns nothing. f̂_D renders with a real subscript and f̄ with a real overline, and no raw `_`, `^` or TeX appears outside code. `find-jsx-comma-text.mjs` is clean on all four .jsx files.
- `ATTRIBUTION.txt`: the process wording is gone, the served file matches the source, and the .dat SHA-256 matches.
- Programme output: `bias_variance_worlds.py` reproduces its printed output verbatim (NumPy 2.4.4). The airfoil programmes match the committed native evidence (NumPy 2.3.5, scikit-learn 1.9.1) byte for byte. Under scikit-learn 1.7.2 here, only the leaf-1 tree rows differ, so full re-execution on 1.9.1 was not possible in this environment.

### Corrections (closure round 2)

Fixer, 2026-12-02. Rebuilt to `dist-fix-bv` (port 7022, 32 px default font). Evidence in this folder: `fix-results-round2.json`, `labelcheck-fill.cjs` (the label sweep with a fill-over-label test added), `figure2-variance-check.py`.

1. **Decomposition bar over the "squared bias" label.** In the prediction-ruler drawing the first legend row's baseline is now `y + barH + 6 + 0.85·fs` (swatches move with it), and `decompositionRows` grows to `barH + 6 + 0.85·fs + 3·1.5·fs + 0.35·fs + 4`. The Figure 3 bar labels sit 0.4·fs above their bars instead of 6 px. The sweep now also tests every filled rect, circle, path and polygon against each label's core glyph band, skipping only a box that fully contains its own label. It covers every SVG and every lab state (slider ends, combined extremes, typed extremes, buttons) at 390, 768 and 1280: 0 issues, with no console errors. To show the test catches the round-1 defect, I moved the label back to 12 px under the bar at 1280; it then reports `fill rect over "squared bias (m − f)² 0" (329.2×5.8)`.
2. **Lesson ID as a file name.** `settingAndTrajectory` in `bias-variance-examples.js` now has `file: "airfoil_setting_and_trajectory.py"`; its code and expected output are unchanged. In the topic, an appended block no longer renders as a standalone program. It says "Append these lines to the end of `airfoil_learning_curve.py` and run that file again; the download holds only the appended lines." Its code and output blocks are named `airfoil_setting_and_trajectory.py` and `airfoil_setting_and_trajectory-output.txt`. The rendered code headers and download names are now `bias_variance_worlds`, `airfoil_learning_curve` and `airfoil_setting_and_trajectory`, each with its output file; the page text no longer contains "learning-curves-example".
3. **Figure 2 variances.** The nine normal quantiles are now rescaled in code by 0.5/√(mean of squares), a factor of 0.536997 instead of 0.5 (×1.0740). The drawn sample therefore has population variance exactly 0.25. `python -B figure2-variance-check.py` checks the quantiles against Φ⁻¹((i − ½)/9). It prints variance 1.25 for the eighteen outcomes given X, and 0.25 within each of Z = −1 and Z = +1. The brackets (±1 sd) and labels did not need to change.

Minor:
- The finite-worlds drawing is now one SVG per degree in a grid that stacks at narrow widths, plus a separate bar drawing.
- The order is now key → three plots → controls → expected-error bars → readout → tables.
- With panels sized to max(130, min(230, 0.5·width)), `ctrlgap2` puts the controls 0.72 screen below the top "constant" panel at 390 and 0.92 at 1280.
- `ctrldiffg`: 0 of 17 controls over one screen at 390 and 1280.
- The text scans are clean at all three widths:
  - no revision or process words;
  - no sideways scrollers, apart from the shared KaTeX and code follow-ups;
  - no green;
  - `scrollWidth` equals the viewport;
  - the only clipped words are the visually hidden lab titles.
- `find-jsx-comma-text.mjs` is clean.

## Closure recheck (round 2), 2026-12-02

Closure reviewer (independent). Verdict: **ACCEPT.** The three round-1 material defects are closed, and there are no regressions. One minor item remains, recorded below for the coordinator's judgement.

Server: http://localhost:4797 (`dist-review39`, built 03:47, after the last source edit at 03:33). Same 32 px Edge profile; computed `html` 32px at 390, 768 and 1280. Evidence: `scratchpad/closure/bv/r2/`, which holds:
- `chain.out` and `chain2.out` (all runs, in order);
- `probe-*.json` and `text-*.txt`;
- `fillover-*.json`;
- `labelcheck-*.json` and `labelcheckfill-*.json`;
- `ctrl-*.json` and `farthest-*.json`;
- `textclip-*.out`;
- `fig2dom.cjs`;
- `svg390/`, `svg1280/`, `r2-sheet-ruler-folds.png` and `r2-sheet-fig2-worlds-390.png`.

### Round-1 material items
1. **Legend under the decomposition bar: closed.**
   - My fill-over-label check finds 0 overlaps at 390, 768 and 1280, at default and with every slider at both ends. It now skips only a box that fully contains its own label.
   - The same fill test inside the full label sweep (`labelcheckfill.cjs`) finds 0 issues. That sweep covers 75 SVGs and 233 labels; ruler, worlds, folds and trajectory in 31, 31, 5 and 123 states; and slider ends, combined extremes, typed extremes and buttons.
   - In the screenshots the first row clears the bar at 1280 and at 390. Figure 3's bar labels clear their bars.
2. **Lesson ID as a file name: closed.**
   - "learning-curves-example" appears nowhere in the rendered text at any width.
   - The appended block's code header, output header and download are `airfoil_setting_and_trajectory.py` and `airfoil_setting_and_trajectory-output.txt`.
   - The note "Append these lines to the end of airfoil_learning_curve.py and run that file again; the download holds only the appended lines" is accurate. The section prose ("Append the following to the same program, saved as airfoil_learning_curve.py") agrees with it.
   - Code and expected output are unchanged and still match `docs/teaching/evidence/bias-variance-native.json` byte for byte.
3. **Figure 2 variances: closed.**
   - `figure2-variance-check.py` prints a scale of 0.536997, 1.25 given X, and 0.25 for each Z group.
   - Independently, `fig2dom.cjs` read the drawn marks back through the axis ticks. At 390 it gives 18 points with mean 0 and variance 1.25, and two groups of 9 with means −1 and +1, each with variance 0.25. At 1280 the groups also come out at 0.25.

### Regressions
None found:
- `labelcheck` at all widths and lab states: 0 issues, no console errors.
- Smallest label is 12.0 px at 390 (subscript D) and 19.2 px at 768 and 1280.
- Page `scrollWidth` equals the viewport at every width. The only sideways scrollers are the shared KaTeX and code `pre` blocks. After "Show all 20", no table wrap overflows; there are 22 card sets at 390.
- `textclip`: only the visually hidden lab kicker and titles.
- The round dropdown's longest option fits at every width.
- Word scan (revision/author list), run-ons, raw notation, green: clean.
- `practice-leak-check.cjs`: only the known coincidences (a round-14 option, the section number 11, fold size 480, KaTeX's ".04/γ−1"). No lab can reach tasks 1, 2, 7 or 8.
- `ctrldiffg` (nearest changed drawing) at 390, 768 and 1280: 0 of 17 controls over one screen. The only control that changes no drawing is "Show all 20".

### Minor, open
- **Finite-worlds drawing, distance to the farthest panel.**
  - The split into one SVG per degree plus a bar drawing is in place. At 768 and 1280 the 764 px column stacks the three panels, each 334 px tall.
  - Each slider changes all four SVGs, and `farthest.cjs` measures each slider to the farthest one, the "constant" panel at the top:
    - curvature: 677 px at 390, 843 px at 768 and 1280;
    - noise: 850 px at 390 (screen 844), 1,016 px at 768 and 1280 (screen 1024 and 900);
    - probe: 1,023 px at 390, 1,189 px at 768 and 1280.
  - Every slider is within one screen of the nearest panel and of the bars. However, the probe slider at all three widths, and the noise slider at 390 and 1280, cannot be seen together with the constant panel.
  - Suggested fix: lay the three panels out in a row (or two plus one) when the column allows, or cap the panel plot height near 160 px at a 32 px font.
- **Verifier drift.** `scripts/verify-bias-variance-examples.py` does not give `settingAndTrajectory` a `file`. Running it with `--write` would drop the new `"file": "airfoil_setting_and_trajectory.py"` from `bias-variance-examples.js`. Add the file name to the verifier's `PROGRAMS` entry.
