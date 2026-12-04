# Rademacher Complexity & Generalization Bounds — skill-conformance review

Reviewed: 2026-12-02, source as of commit 3f426dcd plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed (all unmodified in the working tree):
- `src/learn/data/topics/rademacher-complexity-generalization-bounds.jsx` (2026-09-28 00:46);
- `src/learn/components/lesson-labs/RademacherLabs.jsx`, `RademacherFigures.jsx`, `RademacherShared.jsx`, `RademacherIntuitionFigures.jsx`, `rademacher-labs.css`, `rademacher-intuition.css` (2026-09-24 to 2026-09-26);
- `src/learn/data/rademacher-examples.js`, `rademacher-models.js`, `rademacher-data.js`; downloads in `public/learn-assets/rademacher/`.

Build checked: `dist-review11` on http://localhost:4798. `index.html` is dated 2026-11-28 13:04; every topic source and lab component is older (newest 2026-09-28), so the rendered page is current and the source was judged as rendered.

Ledger: revision 3, both phases complete on 2026-09-26 under the concept-intuition standard (record `docs/teaching/concept-intuition/rademacher-complexity-generalization-bounds/review.md`). `nextAction` says implemented and reviewed, user acceptance separate; `scope.json` marks it `implementation-stale`. `docs/teaching/CLASSICAL-FINAL-RADEMACHER-FORMULATION-AUDIT.md` is the closed revision-1 audit. No unfinished plan or redesign exists in `docs/teaching/`.

Classification: **older revision that needs a reading-flow rework.**
- Four framed "Investigation N —" lab cards (`.rad-investigation`) with preset walls; two presets are practice tasks ("Two inputs, three thresholds", "Practice 3: …").
- Fixed-px SVG text (9–13 px) and sage-green semantic colours.
- The mathematics is careful and correct; presentation, labs and practice need rework.

Evidence: `scratchpad/review/cml19/rad/` (capture, scan, near, textclip, minfont, labelcheck, selects), `scratchpad/review/cml19/rerun-report.json`. Screenshot in this folder: `ramp-figure-raw-subscript-small-text-390-32px.png`.

## Material findings

1. [D] Practice answers are reachable in labs or printed in the body.
   - **Practice 1** (inputs 2 and 5, three threshold rows): `BestResponseLab` has the preset "Two inputs, three thresholds" with exactly those rows and prints the complexity; its "Add a row" control adds the (+1, −1) row the question asks about.
   - **Practice 3** ((3, 0), (0, 4), B = 2): `SignedGeometryLab` has the preset "Practice 3: (3, 0), (0, 4) with B = 2".
   - **Practice 2** (absolute value on the singleton): §2 computes it ("Inserting an absolute value gives E|σ₁+σ₂+σ₃|/3 = 0.5 … exactly the two-constant class").
   - **Practice 6** (singleton class defined after fitting): §3 states the answer ("It does not let us inspect the data, invent an unrestricted new class containing only our chosen model, and claim its singleton complexity is zero").
   - **Practice 7** (B = 4 bound above 1): §8 answers it ("Every candidate bound expression exceeds 1 … an upper bound is not a prediction of the assessment error"), and the intro previews it.
   - **Practice 8** (random-label .35 as an upper bound): §7 answers it ("A fitted neural network that achieves correlation .3 proves that the supremum is at least .3 … Repeating imperfect optimization many times does not repair the inequality direction").
   - **Practice 4**'s duplicate-row point is the §2 property table row "Duplicate a prediction vector — exactly unchanged".
   - Fix: delete the two presets; rewrite 1–3 with setups the labs cannot reach and the body does not compute; rewrite 6–8 as transfer tasks on situations the body does not discuss (e.g. a class chosen by cross-validation, a different vacuous report, a Gaussian-complexity estimate).
2. [C] Lab structure: four framed cards with preset walls and many controls.
   - `.rad-investigation` has a border, background, H3 title, role banner and Reset.
   - Presets: 5 in Investigation 1, 5 in Investigation 2, plus row-editing buttons; Investigation 3 has coefficient, budget, ρ, δ, K and an observation editor (questions taught in different sections); Investigation 4 is a budget sweep.
   - Investigations 1, 3 and 4 contain no drawing at all (tables, fields and readouts): 33, 24 and 17 controls, none within one screen of a drawing; Investigation 2 has 14 of 21 controls more than one screen from its vector drawing at 390 px (max 5,302 px). Lab heights at 390 px: 13,566, 11,634, 11,692 and 15,453 px (`rad/runall.out`).
   - Several static figures also carry their own controls (e.g. the margin-threshold field inside figure 12), so the page has 13 interactive regions.
   - Fix: one question per local investigation under its drawing: flip one sign and watch the best row change (1); rotate one vector (2); move ρ on the margin strip (3); step the budget (4). Remove the preset walls and practice presets.
3. [B] Author and revision language.
   - "The author run used Python 3.12.14, NumPy 2.3.5, SciPy 1.18.1 and scikit-learn 1.9.1" (jsx:672).
   - "the tables in figures 15 and 16 are recomputed in your browser from the served rows and the recorded coefficients, and reproduce the program's own numbers exactly; they are not a second experiment" (jsx:1024–1026).
   - "The retained 480-row subset" (jsx:626); "The CSV's historical split labels" (jsx:634); "The supplied selection rule" (Practice 7 solution).
   - Intro: "Every investigation updates its topic-specific results from valid control changes, with no expected-answer input."
   - Fix: plain wording ("We ran it with …", "the 480-row subset", "the file's old split column", "the declared selection rule").
4. [C] Colour: sage green carries meaning. `rademacher-labs.css` uses `#8eb9a5` for curves, intervals, bar fills, "exact" role rules and verdict/history rules. Fix: re-map to the module palette.
5. [A] The real-data programme's shown output does not reproduce here. `bounded_norm_experiment.py` on Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2, scikit-learn 1.7.2 prints 117 lines whose last digits differ in 5+ floats (e.g. `"empirical_ramp": 0.8433365051907172` shown vs `…173`; `"raw_upper": 1.1986681743048815` vs `…813`), and `experiment-results.json` differs likewise. The page says small differences are possible, which is honest; but the shown block is therefore not reproducible byte for byte outside the stated environment, and wording edits to it require that environment. Fix: none required for correctness; print rounded values (e.g. 6 decimals) so the output is stable across SciPy versions.

6. [E] Raw notation and internal names in rendered text.
   - "The ramp φ_ρ with ρ = 0.5 …" (figure 12's description, `RademacherFigures.jsx:634`), the table heading "ramp φ_ρ(m)" (`RademacherLabs.jsx:549`) and the convention option "E_σ max_f (1/n) Σ σᵢ f(xᵢ) …" print raw underscores.
   - The three code excerpts are labelled `rademacher-complexity-generalization-bounds-example-03.py`, `-04.py`, `-05.py`.
   - Fix: write φ<sub>ρ</sub>/E<sub>σ</sub> with KaTeX or Unicode-free wording ("the ramp loss at threshold ρ"); name the excerpts by their source file (`complexity_calculations.py`, `bounded_norm_experiment.py`).
7. [E] Figure 12 (ramp) at 390 px with a 32 px default font: axis and point labels render about 6–7 px; "φ(m)" collides with the "1" tick; a margin-threshold field sits inside the figure, and the per-margin cards below stack into a 3,500 px column (`ramp-figure-raw-subscript-small-text-390-32px.png`). Capture also flags a line through "w*" (supporting-point figure) and "probability" (sigmoid figure), and curves crossing the "solid: logistic"/"dashed: hinge" legend labels (`rad/cap/report-390.json`).

8. [E] Narrow layout at a real 32 px default font.
   - Page overflow at 390 px (116 px extra); each lab's Reset sits outside the viewport.
   - Six tables scroll sideways at 390 px: the row-editor table (308 in 295), class comparison (352 in 348), the three-lane table (420 in 348), the kernel σᵀKσ table (352 in 348), the data-roles table (365 in 348) and the budget sweep (310 in 295).
   - SVG text is 9–10 px in most figures (`rad/minfont.txt`: 14 of 25 labels in the ghost-sample figure, 15 of 20 in the loss-slopes figure); `rademacher-labs.css` sets 9/10/12/13 px.
   - The sign selects (+1/−1) clip their option at 390 px (32 px text in 20 px), and the convention select clips "Absolute value inside the supremum — a different measurement" at all widths (`rad/selects.out`).
   - Investigation 2: when the signed sum is zero, the arrow is drawn through its own "v = 0" label (label check, all three states at 390 and 1280 px).
   - Fix: recompose figures and tables for the narrow column with ≥12 px labels; move the "v = 0" label off the arrow; replace the sign selects with toggle buttons; shorten the convention options.

## Diagram and illustration gaps

1. Loss class from a predictor class (§3) — currently formulas and a predictor-versus-loss figure of values. Proposed drawing: the three inputs with labels y, the threshold prediction rows above and the induced mistake rows (0/1) below, joined by arrows labelled "(1 − y·h)/2", making the ½ identity visible.
2. McDiarmid / bounded-differences step (§4) — prose only. Proposed drawing: a sample of n cells with one cell swapped, the empirical average moving by at most 1/n on a number line, and the resulting deviation term.
3. Massart and Sauer inside their ranges (§5, finite classes) — prose and formulas. Proposed drawing: a small bar chart of the exact complexity vs Massart's √(2 ln M / n) for M = 2, 4, 8 on the three-point sample.

## Minor findings

1. The Excerpt helper renders an H3 per code excerpt ("The whole calculation, in twelve lines"), adding three headings to §7–8 that are code titles, not sections.

## Verified clean

- Programme reruns: `complexity_calculations.py` prints the shown JSON byte for byte (shown block omits the final newline) and writes a `checked-results.json` identical to the repository copy. The three excerpts are verbatim substrings of the downloads; download SHA-256s match after CRLF normalisation.
- Spot recomputations with Python -B: thresholds on (−1, 0, 1) give 2/3; absolute singleton 0.5 = constants class 0.5; practice 1 maxima 1, 1, 0, 1 → 0.75; practice 3 complexity 5 and energy bound 5; Massart √(2 ln 8/200) = 0.14420.
- `node scripts/find-jsx-comma-text.mjs` flags only `{80}` at jsx:1024, which is an intended number, not a set.
- Coverage of the blueprint outcomes (exact enumeration, convention, nulls, empirical/expected/bound, loss class and ½ identity, simultaneity, ghost-sample factor 2, norm-ball best response, energy bound, kernels, Massart/Sauer, ℓ1, margins and contraction, Monte Carlo direction, real budget sweep) is present and correct.

## Corrections

Fixer, 2026-12-02. Reading-flow rework of the whole presentation layer; the mathematics, programmes and data were kept. Built to `dist-fix-rad`, served on port 7035, checked with a real 32 px default font (Edge persistent profile) at 390, 768 and 1280 px. Evidence: `scratchpad/fix-rad/` (`check.cjs`, `check-390.json`, `check-768.json`, `check-1280.json`, `run390.out`, `run768.out`, `run1280.out`, `shots/`, `run/` programme rerun) and, in this folder, `practice-leak-check.cjs` with its result `practice-leak-check.json`.

Files. The six old presentation files (`RademacherShared.jsx`, `RademacherLabs.jsx`, `RademacherFigures.jsx`, `RademacherIntuitionFigures.jsx`, `rademacher-labs.css`, `rademacher-intuition.css`) are deleted and replaced by `src/learn/components/lesson-labs/rademacher-reading-flow/` (`RademacherKit.jsx`, `RademacherFigures.jsx`, `RademacherLabs.jsx`, `rademacher-reader.css`), modelled on the bias–variance rebuild: drawings laid out at the measured column width and never stretched (an explicit `width: auto` overrides the shared `.lesson-lab svg { width: 100% }`), labels ≥ 13 px that grow with the reader's font, every label with a dark halo, tables that wrap and then become labelled cards with bounded excerpts, inline labs on the shared `Investigation` wrapper. The topic entry was rewritten around them. `scripts/verify-rademacher-models.mjs` had its source list pointed at the new files and passes (327 grouped checks).

### Material findings

1. [D] Practice leaks — fixed. Both practice presets are gone with the preset walls. Practice 1–4 and 6–8 have new setups and contexts that no lab can reach and the body does not compute: (1) positive thresholds on the repeated inputs 1, 4, 4 (7/12); (2) translating an absolute-value, 2/n convention for the threshold class (5/3); (3) three planar inputs (1, 0), (1, 0), (0, 2) with B = 3 (√2 + 1, √6, 2√3); (4) symmetrising six rules on 150 observations by adding negations; (6) a bound reported after 40-value bandwidth cross-validation with the radius set from the fitted norm; (7) a 0.62 bound against a 0.71 error on 100 assessment rows; (8) a 500-draw Gaussian-complexity estimate inserted into the Rademacher theorem. Practice 5 keeps its task but has new margins and threshold ([−.05, .3, .45, .9], ρ = .8; mean 0.515625, chosen so no ρ the margin lab can reach shows that mean). The §3 sentence that answered the old practice 6 was rewritten to state what "simultaneously" covers without the singleton scenario; §7's random-label paragraph now explains the lower-estimate direction generically rather than with the .3/.9 network case. `practice-leak-check.cjs` scans the body outside the practice section, every drawing's text and label, and every lab state (all 313 states: every slider step × every toggle combination × every choice): result in `practice-leak-check.json`. Its 12 hits are all coincidental numerals in unrelated contexts, not setups or answers: a Monte Carlo estimate 0.4375 and the chaining value .625 (practice 5's per-margin losses are 1, .625, .4375, 0 on different margins), the margin lab at ρ = 0.8 (different margins, losses 1, .875, .5, 0) and convex-mixture coordinates 0.71, 0.62, 0.21.
2. [C] Lab structure — fixed. The four framed investigations with preset walls, row editors, typed-number grids, staged "use as baseline" results and the assessment-report button are replaced by seven inline labs, each drawing → one to three controls → live sentence, with its question in the prose just before it: slide the cutoff (1 slider); flip one sign and watch the best row change (3 sign toggles); swap a ghost pair (3 toggles); rotate x₂ and flip signs on the norm ball (1 slider, 2 toggles); move ρ on the margin strip with the three-term bar (1 slider); step the budget and ρ through the real sweep with the margin histogram (2 choice groups); move the convex-mixture weight (1 slider). Controls that used to sit inside static figures (figure 1, 2, 6, 7, 9, 12, 15, 16, 17) are gone; those figures are now static drawings. Per-control measurement at 390, 768 and 1280 with a 32 px font: every control changes its own lab's drawing (no-change list empty) and the largest drawing-to-control gap is 469 px at 390 (< one 844 px screen); see `run*.out`.
3. [B] Author and revision language — fixed. "The author run used …" → "We ran it with …"; the "recomputed in your browser … not a second experiment" sentence is rewritten as a plain provenance statement; "retained 480-row subset" → "480-row subset … keeps each row's source row ID"; "historical split labels" → "the file's old split column"; "supplied selection rule" left with the old practice 7; the intro's investigation sentence is deleted; "original correlation/separation", "came earlier", "unchanged copy" reworded. `ATTRIBUTION.txt` loses "original file", "retained", "earlier lesson", "historical" and "the content packet's own programs". The rendered-prose scan for the closure word list now finds only mathematical uses ("new observation", "exactly unchanged" in the properties table).
4. [C] Sage green — fixed. The lesson's CSS no longer contains `#8eb9a5` or any green/olive; the palette is the module's blue, violet, rose, cyan, peach and amber focus, declared in `RademacherKit.jsx` (sign +1 blue / −1 rose dashed, class rows violet, best row and best coefficient amber, bound terms blue/violet/rose, data roles cyan/blue/violet/peach).
5. [A] `bounded_norm_experiment.py` does not reproduce byte for byte here — not changed, by instruction: its code and shown output are untouched (no rounding edit), and the page states the run environment and that last digits can differ. `complexity_calculations.py` (which does reproduce) had two output keys renamed (`scalar_margin_fixture` → `scalar_margin_example`, `practice` → `further_examples`, since its results file no longer holds this page's practice answers); rerun for real on Python 3.12.8 / NumPy 2.4.4: stdout identical to the shown block (plus final newline) and `checked-results.json` identical to the updated packet copy (`scratchpad/fix-rad/run/`). Old LF pin `fd1f1c8a…` confirmed against the unedited file; new LF pin `1c135ec0…` written to `rademacher-examples.js` (three places); served and packet copies are byte-identical; the two verifiers that read those keys were updated.
6. [E] Raw notation and internal names — fixed. φ_ρ, E_σ and the convention select are gone with the old figures and labs; SVG subscripts use real subscript characters; the three excerpts are shown as `finite_complexity.py`, `threshold_values.py` and `fit_ball.py`, each introduced by a sentence naming its programme.
7. [E] Ramp figure at 390/32 — fixed. The ramp is now the drawing of the ρ lab, laid out at column width (smallest label 14.6 px at 390/32), with the ρ field replaced by a slider under the drawing and no per-margin cards. Label checks report no line through "w*" (the ball figure is now the ball lab), the sigmoid axis title or any legend (legends moved to HTML keys).
8. [E] Narrow layout — fixed. At 390/32 (and likewise at 768 and 1280): no page overflow (scrollWidth 390), no sideways-scrolling table or drawing (every topic table is the wrap-then-cards table), no clipped text, no selects (sign and choice controls are toggle buttons), smallest drawing label 14.6 px at 390, 19.2 px at 768 and 1280, across all 21 drawings and all 61 grid states (no label overlap, stroke or fill through a label, or label outside its drawing; no literal undefined/NaN/null; no console errors), and the "v = 0" case no longer draws an arrow (the zero-sum label sits above the ball, clear of the axis arrows). Remaining: 20 KaTeX display blocks scroll sideways at 390/32 — the shared MathBlock panning follow-up, left alone as instructed.

### Diagram gaps

1. Loss class — drawn (`LossClassFigure`, §3): labels y above the three inputs, the four prediction rows, and the induced mistake rows joined by an arrow labelled (1 − y·h)/2, with complexities 2/3 and 1/3; side by side when wide, stacked when narrow.
2. Bounded differences — drawn (`BoundedDifferencesFigure`, §4): a sample of eight [0, 1] losses with observation 2 replaced, the two averages on a number line (0.5 → 0.3875) and the 1/n = 0.125 bracket, placed before the McDiarmid paragraph.
3. Massart and Sauer — drawn (`MassartFigure`, §5): exact complexity against √(2 ln M / n) for M = 2, 4, 8 on the three-point sample (0.5 vs 0.680, 2/3 vs 0.961, 1 vs 1.177) with the ceiling 1 dashed.

Also redrawn, not only restyled: the three-term risk statement (formatted-text strip and table → a drawing of the population, the sample drawn once, loss cells and sign patterns feeding each term), the best-response matrix (a grid that splits into blocks of four patterns when narrow), the nested classes (bars on one scale), the kernel figure (vectors, Gram cells and per-pattern bars with average and trace lines), data roles (proportional strip with the frozen-transform arrow), bound components and chaining.

### Minor findings

1. Excerpt H3 headings — fixed: excerpts have no headings; each is introduced by a lead sentence and carries its title in the code header.

### Still open

- `bounded_norm_experiment.py` keeps the string `'KKT stationarity residual exceeds author tolerance'` inside `fit_ball` (shown in the excerpt) and a code comment "retained CSV schema": both are code, and the programme cannot be rerun here, so they were not edited.
- The older topic verifiers `scripts/verify-rademacher-browser.cjs`, `falsify-rademacher.mjs`, `verify-rademacher-sources.py` and `verify-rademacher-formulation-audit.cjs` test the deleted presentation (class names, presets, staged results) and need retiring or rewriting; `verify-rademacher-data.py` and `verify-rademacher-examples.py` were not rerun (the latter needs the experiment environment).
- KaTeX display panning at 390/32 (shared).

## Closure

Closure reviewer (independent), 2026-12-02. **Verdict: not accepted — three material defects and one required programme wording edit remain; everything else is closed.**

Build checked: `dist-review57` on http://localhost:4794 (build started 17:42:32). Every topic source is older: topic entry 10:37, `rademacher-reading-flow/` 10:39–17:28, `rademacher-examples.js` 10:26, downloads 10:25–10:26. Real 32 px default font (fresh Edge persistent profile), 390 × 844, 768 × 1024 and 1280 × 900. Evidence: `scratchpad/closure/rad/` (`check.cjs` with `check-{390,768,1280}.json` and `run*.out`; `prose.cjs`/`prose-1280.txt`; `states-1280.txt`, the text of all 313 lab states; `svgtext-1280.txt`; `practice.py`; `scan.py`; `run/` programme rerun; `astcheck.py`; `shots/`).

### What was checked and is closed

- Original material findings 1–8, the three diagram gaps and the minor finding are closed as the Corrections describe, except the items listed under "Remaining".
- Practice answers, recomputed with `python -B` (`practice.py`): 1 → rows (−,−,−), (−,+,+), (+,+,+), 7/12; 2 → 5/3 (and 5/6 for both orientations); 3 → √2 + 1 = 2.4142, √6 = 2.4495, 2√3 = 3.4641; 4 → 0.1546 and 0.1820; 5 → [1, .625, .4375, 0], mean 0.515625; 7 → 0.71 − √(ln 20/200) = 0.5876; 8 → 2√(π/2)·0.21 = 0.5264. All of these match the page. **Practice 6 does not** (see below).
- Practice leaks: none. Every slider step, toggle mask and choice in all seven labs (313 states) was driven, and the state text, the drawing text and the body outside §10 were scanned for the setup and answer tokens of all eight practice questions. The only hits are unrelated numerals: hull coordinates 0.62/0.71/0.21; the margin lab's mean of 0.583 at ρ = 0.75; ρ = 0.8 on different margins; the cutoff −0.05. The ball lab's complexity (cos θ/2 + sin θ/2)/2 does not equal 7/12 or 0.515625 at any integer angle. Every practice solution was opened and read.
- Drawn statistics are exact. Loss class: mistake rows 101/100/110/010 for y = (+1, −1, +1), complexities 2/3 and 1/3. Bounded differences: 0.5 → 0.3875, a move of 0.1125, within 1/n = 0.125. Massart: exact 1/2, 2/3, 1 against 0.6798, 0.9614, 1.1774. The budget lab's ten states (5 B × 2 ρ) match the programme's shown output in training and validation errors, `empirical_ramp` (4 dp) and `raw_upper` (3 dp), and the histogram counts sum to 240.
- `complexity_calculations.py` was rerun here (Python 3.12.8, NumPy 2.4.4). Stdout equals the shown block plus a final newline, after CRLF normalisation. The `checked-results.json` it writes is byte-identical to the packet copy, which has the keys `scalar_margin_example` and `further_examples`; neither old key appears in the programme. The LF SHA-256 is `1c135ec0…`, which matches all three pins in `rademacher-examples.js`, and the old pin `fd1f1c8a…` matches HEAD. The served, public and packet copies are byte-identical, and so are the served `bounded_norm_experiment.py`, `ATTRIBUTION.txt` and CSV. All three excerpts are verbatim substrings of their LF-normalised downloads.
- Layout at 390/768/1280:
  - scrollWidth equals the viewport and no drawing or table scrolls sideways (KaTeX displays scroll sideways; that is the shared follow-up);
  - no clipped visible text (the only flagged strings are the visually hidden lab titles);
  - no console errors and no literal undefined/NaN/null;
  - smallest drawing label 14.6 px at 390 and 19.2 px at 768 and 1280;
  - the label check across all 56 static drawings is clean (stroke through a label, fill over a label, overlap, outside the drawing, under 12 px);
  - largest control-to-drawing gap is 469 px at 390 (budget lab), within one screen;
  - out-of-range typed values give inline messages.
- `find-jsx-comma-text.mjs`: no hits on the topic or the three lab files. A source scan for line-break run-ons (closing inline tag then word, word then inline tag or expression, expression then word) finds none; each candidate carries an explicit space. Rendered prose has no raw `_`, `^` or TeX. The code blocks are named `complexity_calculations.py`, `bounded_norm_experiment.py`, `finite_complexity.py`, `threshold_values.py` and `fit_ball.py`. The palette has no green or olive.

### Remaining

1. **Material — practice 6 states wrong numbers.** The page says 3√(ln 40/4000) ≈ 0.129 and 3√(ln 8000/4000) ≈ 0.201. The correct values are 0.0911 and 0.1422; the page's numbers are the /2000 values. The body's term 3√(ln(2K/δ)/(2n)) with n = 2,000 gives /4000, so the expressions are right and the decimals are wrong. Fix: print 0.091 and 0.142, preferably computed in the JSX from the formula (topic jsx:1002).
2. **Material — ball lab (`BallLab`, `RademacherLabs.jsx:214–291`): labels collide with each other, the v arrow and the ball circle at reachable states, at all three widths** (40/41/40 issues at 1280/390/768; `check-*.json`, `shots/ball-*-390.png`):
   - "x₁" overlaps "x₂" at 5–10° and again near 170–175°;
   - the v arrow runs through "x₁"/"−x₁" at 10–25° and through "x₂"/"−x₂" at 145–175°;
   - the ball circle runs through "v" at 55–65° and 120–125°, and through "−x₂" at 30–40°.

   The fixer's grid sampled only 0/45/90/135/180°. Fix: collision-aware placement for the tip labels and the v label, so they avoid the v segment, the other arrows and the unit circle. Verify at every integer angle 0–180 (the number field accepts any integer) × the 4 sign patterns × 390/768/1280 with the 32 px font.
3. **Material (closure word list) — "recorded" attached to runs.** The Monte Carlo figure's description reads "Four recorded runs with seed 131 …" (`RademacherFigures.jsx:538`). Fix: "Four runs with seed …".
4. **Material (closure word list), safe to edit — `bounded_norm_experiment.py`.** It contains the literal `'KKT stationarity residual exceeds author tolerance'` (line 39, shown in the `fit_ball.py` excerpt) and the comment `# Inspect the retained CSV schema rather than infer class semantics.` (line 58, in the download).
   - **Judgement: I agree with the reasoning.** The literal is evaluated only on the `raise` path when the residual exceeds 1e-5. The shown run printed its complete output, so that path was not taken. The programme does not read, hash or print its own source (only `Path(__file__).parent` for the CSV), and a comment is not part of the AST. Neither edit can change stdout or `experiment-results.json`, so no rerun is needed.
   - **Required replacement:** `raise RuntimeError('KKT stationarity residual exceeds tolerance')` and `# Inspect the CSV schema rather than infer class semantics.`
   - **Where:** the `public/learn-assets/rademacher/` copy and the packet copy in `docs/teaching/drafts/…/`, which must stay byte-identical; the `fitBall` excerpt code string in `rademacher-examples.js`; and both `ec054516…` pins there (`runExperiment.programSha256` and `fitBall.sourceSha256`), replaced by the new LF-normalised SHA-256.
   - **Verify:**
     - `python -B scratchpad/closure/rad/astcheck.py <old> <new>` prints `AST identical apart from that literal True`. A demo edit already passes.
     - The `diff` shows exactly those two lines.
     - The excerpt is a verbatim substring of the new LF-normalised file.
     - Served, public and packet copies are byte-identical after the rebuild.
     - The shown output block is unchanged.
5. Minor, not blocking: the header comment of `rademacher-examples.js` still says "GENERATED by scripts/verify-rademacher-examples.py. Do not edit by hand" and names the original run environment. The pins in that file are now hand-maintained, so this belongs to the known stale `verify-rademacher-*`/`falsify-rademacher` follow-up, as does the KaTeX display panning.

## Corrections (closure round 2)

Fixer, 2026-12-02. Rebuilt to `dist-fix-rad` and served on 7035; checked with a real 32 px default font at 390, 768 and 1280. Evidence is in `scratchpad/fix-rad/`: `ballsweep.cjs` and `ballsweep-{390,768,1280}.json`, `check-*.json` and `run*.out`, `r2/old.py` (the programme before the edit), and `practice-leak-check.json` in this folder.

1. Practice 6 numbers — fixed. Both values are now computed in the JSX from 3√(ln(2K/δ)/(2n)) with n = 2,000. K = 1 gives 3√(ln 40/4000) ≈ 0.091 and K = 200 gives 3√(ln 8000/4000) ≈ 0.142, checked with `python -B` (0.09110, 0.14220). The sentence now names the reported K = 1 as the starting value. I read the rest of the solution again: δ/200 = δ/(40 × 5), and ln(2·200/.05) = ln 8000.
2. Ball lab label collisions — fixed. The labels are now placed by checking for collisions. The v label is placed first, then x₁ and x₂ (or a single "x₁ = x₂" label when the two tips coincide). Each label tries positions around its anchor, nearest first, and takes the first box that clears all of these:
   - the input arrows and the v arrow, with their heads;
   - the unit circle;
   - the origin dot and the w* dot;
   - the drawing edge;
   - labels already placed.

   The angle slider now steps by 1°. Sweep with the label/stroke/fill/size/outside checker: every integer angle 0–180 × all 4 sign patterns at 390, 768 and 1280. That is 724 states per width with 0 issues; the smallest label is 14.6 px at 390 and 19.2 px at 768 and 1280, and there are no page errors.
3. "Four recorded runs" — fixed to "Four runs with seed 131 …". I rescanned every aria-label and description string in the three lab files: no closure-list words remain, apart from a variable name.
4. `bounded_norm_experiment.py` — edited as specified:
   - Line 39 now reads `raise RuntimeError('KKT stationarity residual exceeds tolerance')`.
   - Line 58 now reads `# Inspect the CSV schema rather than infer class semantics.`
   - The public and packet copies are byte-identical.
   - `astcheck.py old new` prints "AST identical apart from that literal True", and `diff` shows exactly those two lines.
   - The `fitBall` excerpt string in `rademacher-examples.js` is updated and is a verbatim substring of the new LF file.
   - Both pins (`runExperiment.programSha256` and `fitBall.sourceSha256`) are changed from `ec054516…` to `42e60981767767b3b57debd1b31a673175df07086b80a609c297404ec48d719c`. No file under `scripts/` held that pin.
   - The shown output block is unchanged; no `expected` line changed. No rerun was needed, as the closure reviewer agreed.
5. The header comment of `rademacher-examples.js` was left as it is. It belongs to the follow-up on the stale verifiers.

I regenerated `ledger-row-proposal.json` with SHA-256 hashes of the raw on-disk bytes.

Sweeps after this round:
- **`check.cjs` at 390, 768 and 1280:** 21 drawings and every lab grid state are clean, with no console errors. The smallest label is 14.6 px at 390 and 19.2 px at 768 and 1280.
- **Practice-leak check over 889 lab states:** the ball slider now steps by 1°, which is why there are more states. It reports 36 hits, all coincidental numerals in unrelated contexts. The new ones are signed-sum coordinates in the ball lab, such as v = (−0.191, 0.588) at 36° (0.588 = sin 36°) and 0.201 at other angles. The rest are the hits already listed: a Monte Carlo estimate, the chaining values, ρ = 0.8 on the margin lab's different margins, and hull coordinates. None of them is a practice setup or answer.

## Closure recheck (2026-12-02)

Closure reviewer (independent). **Verdict: not accepted. One material defect remains: the word "recorded" in a visible table caption. Every item from the Closure section is closed.**

Build checked: `dist-review59` on http://localhost:4794 (build started 18:20:45, `index.html` 18:23). Every topic source is older: the topic entry is from 18:03:12, the four `rademacher-reading-flow/` files from 10:39 to 18:03:04, `rademacher-examples.js` and both programme copies from 18:03:34. The checks used a fresh Edge persistent profile with a real 32 px default font (root 32 px confirmed) at 390 × 844, 768 × 1024 and 1280 × 900. Evidence is in `scratchpad/closure/rad2/`:
- `ballsweep.cjs`, `ballsweep-{390,768,1280}.json`;
- `check.cjs`, `check-*.json`, `run*.out`, `text-*.txt`, `states-1280.txt`, `code-1280.txt`;
- `shots.cjs`, `shots/`, `aria-390.txt`;
- `leak.py`/`leak.out`, `scan.py`/`scan.out`, `p6.py`, `excerpt.mjs`, `old.py` (HEAD copy).

### Closure items

1. **Practice 6: closed.** The page renders "3√(ln 40/4000) ≈ 0.091 (the reported K = 1) to 3√(ln 8000/4000) ≈ 0.142". Both values are computed in the JSX (topic jsx:1002–1003). `python -B` gives 0.09110 and 0.14220. I reread the whole solution: δ/200 = δ/(40 × 5), 2·200/.05 = 8000, and the body's term 3√(ln(2K/δ)/(2n)) at n = 2,000 gives the /4000. The rest of the solution is correct. Practices 1–5, 7 and 8 were also recomputed with `../rad/practice.py`, and all of them still match the page.
2. **Ball lab: closed.** The sweep (`ballsweep.cjs`) set each sign pattern by clicking one button at a time and confirmed it from `aria-pressed`, and confirmed each angle from the readout (0 mismatches). It covered every integer angle 0–180 × 4 sign patterns × 390/768/1280, which is 724 states per width.
   - **labelcheck-fill CHECK:** 0 issues. It covers stroke through a label (arrows, arrowheads, the circle), fill over a label (dots, arrowheads), label/label overlap, outside the drawing and under 12 px.
   - **Strict geometric check:** I also checked each label's full text box, with no inset, against every stroke, the circle, the dots and the arrowheads. Nothing intersects. The smallest clearance is 0.16 px (circle to "v" at 123°, both signs −1, at 768/1280) and 0.71 px at 390. No fill box overlaps a label (the only flags were the bounding boxes of diagonal `<line>` elements, which are not fills).
   - **Size and errors:** the smallest label is 14.6 px at 390 and 19.2 px at 768/1280. No page overflow and no console errors.
   - **Typed values:** 0, 180, −0, 1e2 and 180.0 are accepted. −1, 181, ±1000000 and an empty field give inline messages and keep the last valid state. 90.5 gives "Use at most 0 decimal places.", which is awkward wording but not a defect.
   - **Screenshots:** the previous failures (8°, 15°, 160°, 172°, 60° with σ₁ = −1, 35° with σ₂ = −1) and the ends (0° and 180°, including v = 0 and the "x₁ = x₂" label) are clean, and so are the four tightest states at each width (`shots/`).
3. **"Four recorded runs": closed.** The figure description now reads "Four runs with seed 131 at 16, 64, 256, 1024 sign draws". None of the closure words appear in any aria-label, figcaption or caption attribute (87 strings, `aria-390.txt`).
4. **`bounded_norm_experiment.py`: closed.**
   - `python -B ../rad/astcheck.py old.py <new>` reports one old-constant occurrence and prints `AST identical apart from that literal True`.
   - `git diff` (and `diff --strip-trailing-cr` against the HEAD blob) shows only lines 39 and 58, with the required text. The CRLF on disk is the `core.autocrlf` checkout.
   - The public, packet, served and `dist-review59` copies are byte-identical.
   - The LF SHA-256 is `42e60981…d719c`, which equals both pins (`runExperiment.programSha256` and `fitBall.sourceSha256`). The HEAD LF hash is `ec054516…`, the old pin.
   - The `fitBall` excerpt is a verbatim substring of the new LF file. Its only change from HEAD is the literal.
   - The diff of `rademacher-examples.js` is six pin/code lines, and no `expected` or output line changed. The rendered code shows the new literal.

### Regression pass (390/768/1280, 32 px)

- **Layout:** scrollWidth equals the viewport, and no drawing or table scrolls sideways; only KaTeX displays and code blocks do, which is the shared follow-up. The only clipped text is the visually hidden lab titles. There are no console errors and no literal undefined/NaN/null.
- **Drawings and labs:** all 56 static drawings and all 889 lab states per width are clean under the label/stroke/fill/overlap/outside/size check. The smallest label is 14.6 px at 390. The largest control-to-drawing gap is 469 px (budget lab at 390), within one screen.
- **JSX:** `find-jsx-comma-text.mjs` finds nothing on the topic and the four lab files. The rendered run-on scan finds only the shared download list's adjacent block spans, which is a false positive. The text scan finds no raw `_`, `^` or TeX in prose.
- **Practice leaks** (`leak.out`): every hit in the lab states and in the body before §10 is a coincidental numeral in an unrelated context, for example 0.1822 as a ball-lab pattern score at 21°, or 0.4375 as a Monte Carlo estimate. The body's 5/6 for thresholds in either orientation (§2) is the worked intermediate that practice 2 builds on; the answer 5/3 does not appear. This is unchanged since the last closure and not counted as a leak.

### Remaining

1. **Material (closure word list): "recorded" attached to a run's output.** The Monte Carlo table caption renders "The recorded sequence, seed 131, η = .05 for each row separately" (topic jsx:650, `caption={`The recorded sequence, seed ${…}`). It was already present in the previous closure build and was missed there. **Fix:** "The sequence with seed 131, η = .05 for each row separately". Then rebuild.
2. Minor, not blocking: source-only comments still use "recorded", "manuscript" and "fixture". They are in `RademacherFigures.jsx:14`, the header of `rademacher-data.js`, the comments in `rademacher-models.js`, and the "manuscript bash fence" `origin` fields and header of `rademacher-examples.js`. None is rendered or linked. They belong to the stale-verifier follow-up, together with the "GENERATED … Do not edit by hand" header.

### Coordinator follow-up (2026-12-02): Monte Carlo caption

The recheck's material item is fixed. At topic jsx:650 the table caption now reads "The sequence with seed 131, η = .05 for each row separately" (was "The recorded sequence, seed 131, …"). A scan of the topic entry finds no other closure-list word in rendered text; the remaining hits are identifiers (`recordedMonteCarlo`, `retainedRows`) that never render. The unrendered comments and data fields from minor 2 stay with the shared follow-up for the stale verify-rademacher-* scripts.
Rebuilt as dist-review63: the bundle contains "The sequence with seed" and no "The recorded sequence"; figure-reader reports 13 figures and 121 SVGs, 0 overflow, 0 empty drawings and no errors at 1280/390/768.
