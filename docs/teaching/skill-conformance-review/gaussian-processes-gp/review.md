# Gaussian Processes (GP) — skill-conformance review

Reviewed: 2026-12-02, source as of commit 3f426dcd plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed (all unmodified in the working tree, last changed 2026-09-24 to 2026-09-28):
- `src/learn/data/topics/gaussian-processes-gp.jsx`;
- `src/learn/components/lesson-labs/GaussianProcessFigures.jsx`, `GaussianProcessLabs.jsx`, `GaussianProcessIntuition.jsx`, `gaussian-process.css`, `gaussian-process-intuition.css`;
- `src/learn/data/gaussian-process-examples.js`; downloads in `public/learn/examples/gaussian-processes-gp/`.

Build checked: `dist-review11` served on http://localhost:4798. Its `index.html` is dated 2026-11-28 13:04; every topic source file is older (newest 2026-09-28 01:18), and `LessonElements.jsx` (2026-11-27) also predates the build. The rendered page is the current source.

Ledger: revision 5, both phases complete on 2026-09-26 under the older concept-intuition standard (record `docs/teaching/concept-intuition/gaussian-processes-gp/review.md`). `nextAction` says the revision is implemented and reviewed; `scope.json` marks it `implementation-stale`. No unfinished plan or redesign exists for this topic in `docs/teaching/` (no `classical-ml-reading-flow/gaussian-processes-gp/` folder; `CLASSICAL-ML-DEEP-LEARNING-CONTENT.md` lists only the consumed content packet).

Classification: **older revision that needs a reading-flow rework**, not targeted fixes. All four investigations are framed `section.gp-lab` cards with their own `<h3>` headings, saved-baseline comparison tables, a display-mode select and controls placed above the drawings.

## Material findings

1. [C] `GaussianProcessLabs.jsx` (all three labs), `gaussian-process.css:5` — the labs are framed cards with lab headings, and their controls are far from the drawings they change.
   - Each lab is a bordered, filled box (`.gp-figure, .gp-lab { border; background; border-radius }`) with an `<h3>` title and an instruction paragraph about a "saved baseline".
   - The conditioning lab has an observation editor for up to 12 readings, each with two sliders, two number fields and a remove button. Add target, length, noise and a kernel select. Its probe sibling has 31 controls.
   - `ctrlnear.cjs` at a real 32 px default font: 54 of 63 controls (390 px) and 51 of 63 (1280 px) are more than one screen from their drawing. Example: the forecast lab's controls are up to 16,216 px from the chart they drive at 390 px.
   - Evidence: `scratchpad/review/cml18/gp/runall.out`.
   - Fix: rebuild each investigation inline under its figure with one to three taught controls:
     - one-reading lab: ρ and y only, under the slice figure;
     - posterior lab: draggable points on the chart plus ℓ, below the chart;
     - probe lab: one candidate position, below its picture.
     Drop the saved-baseline tables and lab headings.
2. [C] `GaussianForecastLab` — a display-mode dashboard that is 55,163 px tall at 390 px (29,483 px at 1280).
   - An "Experiment mode" select switches between a reported protocol and an exploration.
   - The reported mode repeats three full forecast panels. Each has a band chart, a residual chart and a 24-row monthly table, and the panels duplicate `HistoricalForecastFigure` directly above.
   - Evidence: `gp/cap/w390-26-Historical_CO2_forecast_investigation.png`.
   - Fix: keep one figure for the reported protocol (development and test, one residual strip, tables behind a single disclosure). Keep a single cutoff slider for the exploration, under its chart.
3. [A] `GaussianProcessLabs.jsx:145` — the exploration's live sentence is static and often false.
   - It reads "The first target has not changed. The same observed prefix and kernel give the same marginal prediction at that target." It renders unconditionally for every family, cutoff and horizon.
   - After the cutoff changes, the prefix and the first target both change.
   - Fix: compute the comparison against the previous state and state what actually changed, or remove the sentence.
4. [D] Practice leaks: several answers and setups are on the page or reachable in a lab.
   - **A** (cross-covariance 0.4, noise 1, reading −3) is reachable in the one-reading lab: ρ ∈ [−0.95, 0.95], value ∈ [−4, 4], noise ∈ [0.01, 2]. The lab also prints the answer formula "Mean = ρ × reading / (1 + noise)". Its zero-covariance part is answered in §2 ("At ρ = 0, the reading changes neither…").
   - **C** is answered by §2 ("if the reading changes from 2 to −2 … its variance stays 0.8"), by the sentence after the program ("changing only measured values preserves covariance") and by the lab note ("values change the weights and mean but not the covariance subtraction").
   - **D**: the correction and next study are printed in §6. The text says "its test uncertainty is much less reliable" and "A useful next development study would test additional earlier forecast origins". The lab feedback repeats "Point error and interval behavior answer different questions … only 13/24".
   - **E** is the `LocallyPeriodicKernelFigure`: "period one day", periodic × RBF with a two-day decay, and "same-hour covariance after 2, 4 and 6 days". That is the exercise's own sensor scenario and answer.
   - **B** reuses §1's variance-of-a-difference argument almost verbatim. This is a minor overlap.
   - Fix:
     - give A an asymmetric-noise or two-target variant outside the lab ranges;
     - replace C with a case where a hyperparameter refit is hidden in the setup;
     - make D about a different diagnostic, such as a horizon-dependent residual pattern;
     - recast the figure's example (e.g. weekly cycle in hours) or move E to a different structure (changepoint or multi-output).
5. [B] Author and revision language reaches learners.
   - "The retained author run used Python 3.12.14" (jsx:195).
   - "The retained provenance records the download" (jsx:175).
   - Table captions "Fixed historical evaluations" (jsx:197) and "Historical forecast details (ppm)" (`GaussianProcessFigures.jsx:135`).
   - "In the supplied implementation" (jsx:233) and "using the supplied experiment" (jsx:237).
   - "Reported train/development/test protocol" and "already-used historical test" in the forecast lab.
   - Fix: describe the run and data plainly ("Run with Python 3.12.14 …", "Monthly forecast details (ppm)", "the program above").
6. [E] Narrow layout at a real 32 px default font, 390 px.
   - The page overflows by 42 px.
   - `textclip.cjs` finds "Observation"/"contribution" spans in `.gp-vector` (ObservationMatrixFigure), the "GaussianProcessRegressor" link and the inducing formula paragraph running past the viewport. Evidence: `gp/textclip-390.txt`.
   - The three covariance tables in `KernelGeometryFigure` scroll sideways (scrollWidth 576 in a 324 px box).
   - Fix:
     - let `.gp-vector` cells wrap at word boundaries;
     - allow the long link to break;
     - recompose the 6×6 covariance table for narrow columns, e.g. as a heat-map drawing with row/column labels and only selected values printed.
7. [E] `GaussianEvidenceDirectionsFigure` (`GaussianProcessIntuition.jsx:32-36`) — lines run through labels.
   - The y₂ axis runs through the "0" tick label.
   - The ellipse passes through the "1" and "−1" tick labels in both panels (labelcheck-fill, 390 and 1280).
   - Evidence: `evidence-directions-labels-390-32px.png`.
   - Fix: offset tick labels outside the ellipse and axis strokes (or give them a halo), and move "0" off the axis.
8. [E] Forecast exploration — duplicate tick labels overlap.
   - At horizon 1 and at the minimum cutoff, the x ticks print the same rounded year twice ("1998"|"1998", "1996"|"1996") and overlap.
   - Fix: derive ticks from distinct months or format to months for short horizons.
9. [E] Drawing text is fixed in SVG user units and shrinks with the drawing.
   - At 390 px the chart labels are 12.1–14.2 px against 23 px prose.
   - At 768 px the probe connection pictures fall to 11.6 px (6 of 22 labels under 12 px; `gp/minfont.txt`).
   - Fix: recompose the probe figure for narrow and enlarged-text layouts (HTML labels or larger viewBox text) so labels stay ≥ 12 px.

## Diagram and illustration gaps

1. The basic GP object, prior samples → posterior samples. The posterior mean and band first appear inside an editable lab in §3; no figure shows sampled functions before and after conditioning.
   - Proposed drawing, placed before §3's equations: two stacked panels on one axis with the same RBF ℓ = 1.
     - Upper panel: five prior function draws with a ±2σ prior band.
     - Lower panel: five posterior draws pinned near the two observations (0, 1) and (2, −1), with the latent band and dashed new-observation limits.
     - Label the observations, the midpoint x = 1 (mean 0, variance 0.469) and x = 4 (variance 0.985).
2. Conditioning a block Gaussian (§3). The shapes of C, K_X*, K_** and the Schur complement are prose ("Track the shapes"). `ObservationMatrixFigure` is two tables and bordered text, not a drawing.
   - Proposed drawing: a partitioned (n+q)×(n+q) covariance matrix with n = 2 and q = 4 shaded blocks, each labelled with its shape. Arrows from the K_*X block and the y residual into μ*, and from the K_** block minus V^TV into Σ*. Print the numeric 2×2 C and the midpoint row.
3. Kernel families (§4 table): Matérn 3/2 and 5/2, periodic, linear and rational quadratic appear only as formulas.
   - Proposed drawing: one row per kernel. Left: k(r) against r on a shared axis. Right: one prior sample from the same base normals. This shows roughness, periodic recurrence and the linear kernel's growing variance.
4. Marginal-likelihood trade-off (§5). The three log evidences (−2.861, −2.952, −4.023) are prose.
   - Proposed drawing: log p(y|ℓ) against ℓ ∈ [0.1, 4], split into the data-fit term −½rᵀC⁻¹r and the complexity term −½log|C|, with the three candidate lengths marked. This explains why the short scale wins here.
5. Expected improvement (§8): prose and formula only.
   - Proposed drawing: predictive densities for candidates A (μ 0.8, s 0.1) and B (μ 1, s 0.5) on one axis. Draw the incumbent line b = 1, shade the improvement region left of b, and label each EI.
6. GP classification (§9): the latent-to-probability averaging is prose ("sigmoid(1) ≈ .7311 versus .6108").
   - Proposed drawing: the sigmoid curve with the two latent values −1 and 3, their images 0.269 and 0.953, the average 0.611 and sigmoid(mean) 0.731 marked on the probability axis.

## Minor findings

1. The VectorFunctionFigure (`GaussianProcessFigures.jsx:59-61`) puts a select ("Draw 1/2/3") into a figure before any explanation of what changing the draw shows. A short sentence or three small multiples would serve better.
2. Figures open with a bold `figcaption` headline above the drawing and a second caption below. The page reads as captioned cards rather than inline drawings.
3. `ConditioningSliceFigure`'s y-axis numbers sit at x = 28, far from the tick marks at x ≈ 200 (`w390-04-…png`). Put them beside the ticks.
4. "First pass: follow sections 1–7" places practice (§7) before the deeper §8–9. The deeper branches then carry their own practice ("Transfer check", "Connection check") after the practice section. Consider moving practice after §9, or labelling §8–9 explicitly as optional after practice.
5. The equation regions scroll sideways at 390 px. This is the known shared KaTeX follow-up, noted not blocking.

## Verified clean

- Numbers recomputed with Python -B (`scratchpad/review/cml18/recompute.py`):
  - slice 0.8/0.8, intervals [−0.953, 2.553] and [−1.208, 2.808];
  - two-observation table for ℓ = 0.3, 1, 3, including midpoint variances 0.999976/0.468895/0.127300 and means at 4 of ≈0/−0.121112/−0.867255;
  - log marginal likelihoods −2.861021/−2.952256/−4.022773;
  - probe reductions 0.305834/0.001888;
  - EI 0.200849/0.199471 and transfer 0.000849/0.079788;
  - sigmoid .7311/.6108; practice A −0.6/0.92/1.92;
  - locally periodic covariances .6065/.1353/.0111; inducing trace 1.264241 → 2.528482.
- Programme outputs are verbatim real runs. `gp_conditioning.py` and `co2_gp.py` reproduce the displayed output exactly (`scratchpad/review/cml18/runex.sh`, run directory `run/gp0`, `run/gp1`), with local scikit-learn 1.7.2.
- `node scripts/find-jsx-comma-text.mjs` on all topic and lab `.jsx` files: no findings.
- Rendering basics:
  - html computed font size 32 px at all three widths;
  - no console errors;
  - no raw TeX or literal undefined/NaN/Infinity (the "null" hits are the prose phrase "valid null case");
  - no page overflow at 768 or 1280.
- Library and theory claims checked against the cited sources: alpha versus WhiteKernel semantics, the Matérn differentiability rule ν > j, the KRR σ² = nλ correspondence, and Titsias's bound form.
- Colour: no green or olive in lesson content. The scan's green hits are site chrome only. Cyan and violet series and the amber target diamond are used consistently.

## Corrections

Fixer, 2026-12-02. Reading-flow rework. The lesson now renders only new topic-local files: `src/learn/components/lesson-labs/gaussian-process-reading-flow/` (`GpShared.jsx`, `GpFigures.jsx`, `GpLabs.jsx`, `gp-reading-flow.css`) and `src/learn/data/gaussian-process-flow.js`. The topic entry is rewritten around them. `gaussian-process-model.js`, `gaussian-process-data.js` and `gaussian-process-examples.js` are reused unedited. The old `GaussianProcessFigures.jsx`, `GaussianProcessLabs.jsx`, `GaussianProcessIntuition.jsx` and their CSS files are no longer imported. They are left in place unedited because `scripts/verify-gaussian-process-browser.cjs` and `scripts/verify-classical-control-followup-browser.cjs` pin them; retiring them is a follow-up for the ledger owner. Neither programme was edited: both state environments (numpy 2.3.5/scipy 1.18.1, scikit-learn 1.9.1) that differ from this machine.

All drawings are laid out in CSS pixels at the measured column width. Labels are at least 13 px (subscripts at least 12 px), scale with the reader's font and have a dark halo. Every table uses a topic `Table` that wraps first, then turns into labelled cards, and shows a bounded excerpt past 14 rows. Colours: observations neutral, mean and latent band blue, new-observation limits cyan dashed, samples violet, target amber diamond, candidate peach square; data-fit rose, complexity peach. No green or olive is used.

Material findings:
1. Labs were framed cards with headings, and controls sat far from their drawings. All four labs now use the shared inline `Investigation` (kicker and title visually hidden), with a lead question in the prose before each lab. Each lab reads: drawing, one compact control row, live readout. The saved-baseline tables, observation editor, kernel selects, presets and lab headings are gone.
   - One-reading lab (`SliceLab`): ρ and y₀ only, under the joint-density slice and the density drawing.
   - Posterior lab (`PosteriorLab`): the two readings are draggable with pointer or keyboard (arrow keys, Shift for larger steps), with an ℓ slider below.
   - Probe lab (`ProbeLab`): one candidate position z, below the posterior picture and the Δ(z) curve.
   - Measured at 32 px default font: drawing-to-controls gap is 19 px in every lab at 390, 768 and 1280. The largest per-control distance to the drawing the control actually changes (drawing-markup diff) is 0.43 screen.
2. Forecast dashboard (55,163 px at 390). Replaced by one static `ReportedForecastFigure`: the 1990–99 series with the development and test forecasts, one residual strip, and both 24-row monthly tables behind a single disclosure (bounded excerpts). The exploration (`ForecastLab`) keeps a single slider, "months observed" (72–96), under its chart. The horizon is fixed at 24 and the family at trend + periodic + RBF with the kernel settings frozen from the 1990–95 fit. The whole lesson is now 181,249 px tall at 390 px.
3. Static false sentence. Removed. The readout now compares the current origin with the previous one: months added or removed, the shift of the forecast window, and the change in MAE and coverage. At 72 months the frozen exploration reproduces the development forecast to within 5 × 10⁻¹³.
4. Practice leaks.
   - A is now unequal latent variances (4 and 2), covariance 1.2, reading noise 1, reading 6, and a second instrument with noise 0.5, plus the exact-reading variant. Answers: 1.44 / 1.712 / 2.212; 1.8 / 1.64. These are unreachable in the lab, which fixes unit variances and noise 0.25 and limits y₀ to ±3. The lab readout no longer prints a formula with "1 + noise".
   - C is now a refit hidden in `GaussianProcessRegressor.fit`. Values come from a real run with scikit-learn 1.7.2 (`practice-c-refit-check.py/.out`): variance at x = 6 goes from 0.2468 to 1.1367 after refitting, and to 0.2385 with the first kernel held fixed.
   - D is now a weekly residual rhythm in a daily electricity forecast whose high coverage comes from wide limits.
   - E is now a known-change-point (dam) kernel built from s(x)k(x,z)s(z) terms.
   - The locally periodic figure is recast to monthly data with a one-year period and a 3-year decay: 0.6065, 0.1353 and 0.0111 at 3, 6 and 9 years.
   - The §6 sentences about further forecast origins and "less reliable" were rewritten. `practice-leak-check.cjs/.out` finds no answer or setup phrase outside section 7; its three hits are unrelated strings (a draw value −0.8, `optimizer=None` in the library check, k(x,z)=1+xz).
   - B was kept: it applies the §1 variance-of-a-combination test to a new kernel, which is the intended transfer. The §1 example now states its weights a = (1, −1) explicitly.
5. Author/process language.
   - "The retained author run" is now "The printed output comes from a run with Python 3.12.14 …".
   - "The retained provenance" is now "The downloadable README records …".
   - The table caption is now "Development and test scores".
   - The monthly-table summary reads "Monthly values for both forecast periods (ppm)".
   - "supplied implementation/experiment" is gone with the old C and D. "Reported protocol" and "already-used historical test" are gone with the old lab.
   - Other revision-sense words were removed ("original prior", "preserve", "retain", "supplies", "earlier decision"). The remaining hits of "new" are subject uses such as "new reading" and "new-observation".
   - The linked README (`public/learn/examples/gaussian-processes-gp/README.md`) is rewritten without author or phase notes and repo-only file names. Its packet copy `docs/teaching/drafts/gaussian-processes-gp/data-provenance.md` is kept byte-identical.
   - The library comparison block now has the file name `gp_library_check.py`.
6. Narrow layout. At 390, 768 and 1280 with a 32 px font: no page overflow, no clipped words with all disclosures closed or open, and no sideways scroller outside equations. Links and inline code break with `overflow-wrap: anywhere`. The 6×6 covariance tables are replaced by `CovarianceHeatmap` drawings, which have row and column labels and print only the x = 0 row.
7. Evidence-direction ticks. Rebuilt (`EvidenceDirectionsFigure`) with axes along the box edges and tick labels outside the plot, so no ellipse or axis passes through a label. The diagonals and the observed vector are named in an HTML key.
8. Duplicate year ticks. Ticks are now distinct integer years, every year when space allows and even years otherwise. The forecast window is fixed at 1994–2000. No horizon control remains.
9. Fixed SVG text. All drawings are re-laid at measured width. Smallest SVG label: 12 px at 390 (a subscript), 20.9 px at 768 and 22.9 px at 1280. Label checks (stroke, fill, overlap, outside) find 0 issues at default and across every lab state swept. The slice lab was swept on a 5 × 5 grid plus ρ = 0; the other labs at five slider positions; the posterior lab also through 12 keyboard drag states and one pointer drag.

Diagram gaps:
1. Added `PriorPosteriorFigure` before the §3 equations: five prior draws in the prior band, then the same base normals conditioned on (0, 1) and (2, −1), with the latent band, dashed new-observation limits and guides at x = 1 (mean 0, variance 0.468895) and x = 4 (0.985182).
2. Added `BlockCovarianceFigure`: the partitioned 6×6 covariance with blocks C, K_X*, K_*X and K_** labelled with their shapes, and the x* = 1 row and entry outlined. Three traced lanes show α = C⁻¹r with the numeric C; the mean as the K_*X row times α = 0; and the variance as 1 − 0.531 = 0.469. This replaces `ObservationMatrixFigure`.
3. Added `KernelFamiliesFigure`: covariance with f(1) for RBF, Matérn 3/2 and 5/2, periodic (p = 2), linear and rational quadratic, plus one prior draw per kernel from the same normals. A common reference point is used instead of k(r) because the linear kernel is not stationary; this is stated in the prose.
4. Added `EvidenceCurveFigure`: log p(y|ℓ), the data-fit term and the complexity term over ℓ ∈ [0.1, 4], with candidates 0.3, 1 and 3 marked.
5. Added `ExpectedImprovementFigure`: A (0.8, 0.1) and B (1, 0.5) densities, the incumbent b = 1 and the shaded improvement regions; the EI values are in the caption.
6. Added `SigmoidAveragingFigure`: latent −1 and 3 map to 0.2689 and 0.9526; the chord midpoint is 0.6108 and sigmoid(1) is 0.7311.

Minor findings:
1. Replaced the draw select with `VectorDrawsFigure`, which shows three draws as rows of cells and then as joined plots.
2. Removed bold figcaption headlines; each figure is introduced by a lead sentence in the prose.
3. Slice y-axis numbers now sit beside their ticks via the shared axes.
4. The route note now reads sections 1–6, then the section 7 practice, with sections 8–9 labelled optional branches to read after the practice.
5. Equation scrolling is left as the known shared KaTeX follow-up.

Also: `node scripts/find-jsx-comma-text.mjs` reports no findings on the changed `.jsx` files. No console errors at any width. There are no `<select>` elements left to width-check.

Numbers: `fix-recompute.py/.out` recomputes every stated value with Python -B. The JS model functions match it to 6 decimals.

Evidence:
- `fix-results.json` holds the measurements per width.
- `fix-check.cjs` with `fix-check-fn.cjs` is the sweep tool.
- Screenshots: `fix-blocks-768-32px.png`, `fix-one-reading-lab-1280-32px.png`, `fix-forecast-lab-390-32px.png`.

## Closure

Closure reviewer (independent), 2026-12-02. Verdict: **not accepted — two material defects remain**. Everything else in the Corrections section was verified.

Build: `dist-review51` on http://localhost:4797 (build started 08:25:20). Every topic source is older than the build: the newest are `GpFigures.jsx`, `GpLabs.jsx` and `GpShared.jsx` at 07:55:37, the topic entry at 07:27:40 and the README at 07:27:53. The built chunk contains the current text. Evidence folder: `scratchpad/closure/gp/` (session scratchpad).

### Remaining defects

1. **Material — the §8 prose misstates the drawn Δ(z) curve** (`src/learn/data/topics/gaussian-processes-gp.jsx:295`).
   - The text says: "the reduction curve dips to about 0.027 at the existing readings, x = 0 and 2: a reading there mostly repeats what the model already knows, so its posterior covariance with the target is small."
   - Recomputed (`probe.out`, `numbers.out`): the curve is 0.0267 at x = 0 and 2, but it is still falling there.
   - Its minima are exactly 0 at z ≈ −0.2465 and 2.2465, where the posterior covariance with the target changes sign.
   - Beyond those points it rises again, to 0.0191 at z = −1 and z = 3, where that covariance is negative.
   - The 390 px screenshot (`shots/390-12-gp-next-measurement.png`) shows the dips beside the readings, not at them.
   - Required fix: describe the curve as drawn. For example: "it falls to 0.027 at the existing readings and to exactly zero just outside them (z ≈ −0.25 and 2.25), where the posterior covariance with the target changes sign; beyond them it rises slightly because that covariance is negative." Tie this to the existing sentence "With zero target-candidate covariance, the reduction is exactly zero."
2. **Material — a revision word in a programme title.**
   - Location: `src/learn/data/gaussian-process-examples.js`, the `co2_gp.py` entry, `title: 'A fixed historical forecast'`.
   - The title is visible to learners. It is the heading of the code block and appears in the downloads list: three occurrences in the page text.
   - Finding 5 already retitled "Fixed historical evaluations" for the same reason.
   - This is a title field, not programme code, so it can change without editing the programme.
   - Required fix: give it a plain title, e.g. "Forecast monthly CO₂ and score it". The programme code and both outputs contain no revision wording.

### Minor

- At 390 px the two 24-row monthly tables, inside the closed "Monthly values…" disclosure, render as cards. Their 12-row excerpts are 7,513 and 6,967 px tall; at 768 and 1,280 px each is 5,457 px. Behind a disclosure this is acceptable. A narrow column set would cut the height sharply: month, actual, mean, actual − mean and inside, leaving out the SDs that are already drawn.
- Practice C's solution quotes kernels "with scikit-learn 1.7.2", but §6 tells learners to install 1.9.1. Say in the setup that the quoted values come from 1.7.2, so a learner on another version expects small differences.

### What was checked

**Numbers.** `numbers.mjs/.out` runs against the shipped JS modules; `probe.out` uses Python -B.
- Data and the reported forecast:
  - The CSV matches the data module: 120 rows, 0 mismatches.
  - Development: MAE 0.320601, RMSE 0.416399, coverage 24/24. Residuals run from −0.495 to 1.217, which matches "about −0.5 and +1.2".
  - Test: MAE 1.233775, RMSE 1.312967, coverage 13/24. Every residual is positive, and 11 leave the limits, as stated.
  - Seasonal-naive MAE: 3.813333.
- Forecast lab, every observed-month count from 72 to 96:
  - From March to November 1997 the months inside the limits are 7, 8, 6, 4, 3, 2, 1, 1 and 6. "At most 8 … as few as 1" holds.
  - The lab at 72 months matches the development forecast to 5.1 × 10⁻¹³.
  - Every plotted value stays inside the fixed 355–373 range.
- Prior and posterior draws: posterior mean 0 and variance 0.468895 at x = 1; variance 0.985182 at x = 4. The draws span −2.66 to 2.57, inside the axis.
- Evidence terms at ℓ = 0.1, 0.3, 1, 3 and 4, including −4.437078. The total is monotone over the plotted grid.
- EI 0.200849 and 0.199471, with Φ(2) = 0.97725.
- Sigmoid values 0.2689, 0.9526, 0.6108 and 0.7311.
- Probe: peak 0.305834 at z = 1; 0.001888 at z = 4.
- Vector draws: draw 2 goes from 0.667 to −0.893. The periodic draw repeats every 2 units; the difference is 1e-4, from jitter.
- Locally periodic covariances 0.6065, 0.1353 and 0.0111. Inducing trace 1.264241, giving 2.528482.
- Lab readouts recomputed at sampled states all match.

**Practice.**
- A: 1.44, 1.712 and 2.212, then 1.8 and 1.64, recomputed. These are unreachable in the slice lab, which fixes unit variances and noise 0.25 and limits y₀ to [−3, 3].
- C: `pc.py/.out` reruns the fixer's script with scikit-learn 1.7.2. It reproduces 0.2468 → 1.1367 and the fixed-kernel 0.2385, with kernels 1.8²·RBF(5.03) and 1.08²·RBF(0.984). Five optimizer restarts reach the same optimum.
- D and E: the setups are coherent.
- Leak scan (`scan-1280.out`): the body outside §7 has no week, seven-day, electricity, dam, change-point, river or s(x) material, and none of the A or C numbers. The only near-hit is §3's general statement that refits do not inherit the variance guarantee. That is the principle being taught, not the answer.
- B: the reason for keeping it holds. §1 uses a = (1, −1) to show a matrix is invalid because the combination has negative variance. B applies the same test and reaches a different conclusion: zero variance, so the two values are forced equal and jitter does not fix the modelling problem.
- No lab state reaches any practice answer. All practice solutions were opened and read.

**Programmes.**
- Both programmes are unedited: byte-equal apart from CRLF line endings.
- Both rerun locally (numpy 2.4.4, scipy 1.16.2, scikit-learn 1.7.2) and reproduce the displayed outputs verbatim (`run/`).
- The code and outputs contain no revision words.
- The linked README is byte-identical to its packet copy and has no author or phase wording; "historical" there is the plain data sense.
- Code-block file names are `gp_conditioning.py`, `gp_library_check.py` and `co2_gp.py`, plus `-output.txt` downloads. No internal IDs appear.

**Rendering** at 390, 768 and 1280 px with a real 32 px default font. Tool: `gpcheck.cjs`; results in `gpcheck-{390,768,1280}.out/.json` and `shots/`.
- Root font size is 32 px at all widths. There is no page overflow with disclosures closed or open, no clipped words and no console errors.
- The only sideways scrollers are `<pre>` code blocks and `.gpf-equation` regions, the known shared follow-up.
- All 40 SVGs pass the label checks: size, outside the drawing, overlap, stroke through a label, fill over a label. They pass at default, with disclosures open, and in every lab state swept:
  - slice lab, 38 states: a 5 × 5 grid plus special cases and typed extremes;
  - posterior lab, 24 states: both ends of ℓ crossed with 4 keyboard-drag layouts, plus a pointer drag;
  - forecast lab: all 25 month counts;
  - probe lab: 17 states.
- Text sizes:
  - At 390 px the smallest SVG text is exactly 12.0 px: the six K subscripts. All other labels are 14.6 px.
  - At 768 and 1280 px the smallest SVG text is 20.9 and 23.0 px.
  - No HTML text is below 15.7 px (KaTeX `mtight`).
- No literal undefined/NaN/Infinity and no raw TeX appear.
- No JSX line-break run-ons: `find-jsx-comma-text.mjs` reports none, and the source and rendered-text scans are clean.
- No `<select>` remains, and nothing is green or olive.

**Controls.** Every control is within 0.43 screen of the nearest drawing it changes, at every width. The gap from the forecast slider to its chart is 0.16 screen at 390 px.

**Page height.** The 181,249 px at 390 px comes from 32 px prose in a 348 px column. The §9 sigmoid paragraph alone is 2,737 px, the practice section 8,595 px and the references section 7,924 px. No drawing is unreasonably tall: the tallest is the three-row length-scale figure at 3,330 px. The tallest tables are the monthly-value cards noted above, hidden behind the disclosure.

**Known shared follow-up.** The old unused `GaussianProcess*.jsx` files are still pinned by the stale verifiers.

## Corrections (closure round 2)

Fixer, 2026-12-02.

1. **Material, Δ(z) prose in §8.** The paragraph now describes the curve as drawn. Starting from the peak 0.305834 at z = 1, Δ(z) falls to about 0.027 at the readings x = 0 and 2. It touches exactly zero at z ≈ −0.25 and 2.25, where the posterior covariance with the target changes sign. This is now the sentence that carries "with zero target-candidate covariance the reduction is exactly zero". Beyond those points the covariance is negative, so the curve rises to a bump of about 0.020 near z ≈ −0.86 and 2.86, then fades: 0.0191 at z = −1 and 3, and 0.001888 at z = 4. All values are recomputed with Python -B in `fix-recompute.py/.out` (closure-round-2 block): zeros at −0.2465 and 2.2465, bump 0.020284 at −0.856, covariance −0.135081 at z = −1.
2. **Material, programme title.** The `co2_gp.py` entry in `src/learn/data/gaussian-process-examples.js` is now titled "Forecast monthly CO₂ and score it". The same string was changed in its generator, `scripts/prepare-gaussian-process-data.py`, so `--check` stays consistent. Programme code and outputs are untouched.
3. **Minor, tall monthly tables.** The tables now have five columns: month (e.g. "Jan 1996"), actual, mean, actual − mean, and whether the month is inside the 95% limits. The SDs, which are drawn, were removed. When those five columns do not fit, the topic `Table` falls back to a narrow three-column view (month, error, in 95%?) with tighter cell padding. Its caption explains the shortened headings and notes that actual and mean are in the drawing. Cards remain the last resort.
   - Re-measured with the disclosure open (`fix-round2-tables.out`): at 390 the 12-row excerpts are 2,483 and 2,433 px, down from 7,513 and 6,967, as narrow tables with no card fallback.
   - At 768 they are 1,419 px each (narrow view); at 1280 they are 2,006 and 1,957 px (five columns).
   - There is no overflow at any width.
4. **Minor, scikit-learn version in Practice C.** The setup now says the quoted values come from scikit-learn 1.7.2 and another version may print slightly different numbers.

**Re-verification (32 px default font, build `dist-fix-gp` on :7029, `fix-round2-sweeps.out`):**
- At 390, 768 and 1280: 40 drawings with 0 label issues, no page overflow, no clipped text and no sideways scrollers. Smallest label is 12, 20.9 and 22.9 px respectively. No console errors.
- All four labs show 0 issues. The probe lab is now swept at 10 states, adding z = −0.25, 2.25, −0.85 and 2.85.
- Drawing-to-controls gap is 19 px everywhere; the largest control distance is 0.43 screen.
- `find-jsx-comma-text` reports no findings.
- `ledger-row-proposal.json` hashes are regenerated.
- The server is stopped and `dist-fix-gp` deleted.

## Closure recheck (2026-12-02)

Independent closure reviewer. Verdict: **ACCEPT**. The two material defects and two minor findings from the Closure section are closed, and the regression pass found nothing new.

Build: `dist-review53` on http://localhost:4797 (build started 08:53:43). Every topic source is older: the topic entry, `gaussian-process-examples.js` and the generator at 08:40:11; `GpFigures.jsx`, `GpShared.jsx` and `gp-reading-flow.css` at 08:48:48; `GpLabs.jsx` at 07:55:37. Evidence folder: `scratchpad/closure/gp2/` (session scratchpad).

### Closure items

1. **§8 Δ(z) prose (material): closed.**
   - `delta.py/.out` (Python -B, readings (0, 1) and (2, −1), RBF length 1, noise 0.25, target x = 1) gives: peak 0.305834 at z = 1; 0.026659 at z = 0 and 2; zeros of the target covariance at −0.246523 and 2.246523; bumps 0.020284 at −0.856 and 2.856; 0.019141 at z = −1 and 3 (covariance −0.135081); 0.001888 at z = 4. Every number in the paragraph agrees.
   - `probe2.cjs/.out` inverts the drawn polyline and the candidate marker at 390, 768 and 1280. The drawn curve has a maximum of 0.30584 at 1, minima of 0 at the −0.25 and 2.25 grid points, side maxima of 0.0203 at −0.875 and 2.875 (grid step 1/16), and 0.0267, 0.0191 and 0.0019 at 0/2, −1/3 and 4. The marker values match the Python ones to 6 decimals. The 390 screenshot `shots/390-probe-z-0.25.png` shows the curve touching zero beside the readings. The prose now describes what is drawn.
2. **co2_gp.py title (material): closed.** The rendered page shows "Forecast monthly CO₂ and score it" three times (code-block heading, save line, downloads list) at every width, and "fixed historical" no longer appears. `git diff scripts/prepare-gaussian-process-data.py` is a single line changing only that title string. The programme code and expected output in `gaussian-process-examples.js` are unchanged.
3. **Monthly tables (minor): closed.**
   - 1280 px: five-column table (month, actual, mean, actual − mean, inside 95% limits). The 12-row excerpts are 2,006 and 1,957 px.
   - 768 and 390 px: three-column narrow view (month, error, in 95%?), whose caption explains the shortened headings and that actual and mean are drawn. The excerpts are 1,419 px at 768 and 2,483/2,433 px at 390.
   - No table scrolls sideways (scrollWidth equals clientWidth), and the page does not overflow.
   - `tablecheck.py/.out` checks all 24 rows of each table at each width. The actual values equal the CSV, actual − mean agrees within rounding, and the narrow views match the full table. The 2-dp errors give MAE 0.321 and 1.234, with 24/24 and 13/24 months inside the limits, consistent with the reported results.
   - Months wrap onto two lines ("Jan / 1996"), and the table reads correctly (`shots/{390,1280}-table*.png`).
4. **Practice C version (minor): closed.** The setup says: "(The quoted values come from scikit-learn 1.7.2; another version may print slightly different numbers.)"

### Regression pass

`gpcheck.cjs` at 390, 768 and 1280 with a real 32 px default font; the probe sweep adds z = −1, −0.85, 2.85 and 4. Results are in `gpcheck-*.out/.json`.
- **Drawings and labs:** all 40 SVGs and all four labs pass the label checks (size, outside, overlap, stroke and fill over labels) in every state: 38, 24, 32 and 21 states. The smallest label is 12.0 px at 390 (the K subscripts), 20.9 px at 768 and 22.95 px at 1280.
- **Layout and text:** no page overflow with disclosures closed or open, no clipped words and no console errors. The only sideways scrollers are `<pre>` code blocks and KaTeX/equation regions (known shared follow-up).
- **Controls:** every control is within 0.43 screen of the drawing it changes.
- **Source and text scans:** `find-jsx-comma-text.mjs` reports no findings, and the closing-tag/next-line run-on scan of the topic and its three component files is clean. There is no literal undefined/NaN/Infinity.
- **Practice and wording:** the practice-leak scan outside §7 is clean. "new" appears only in its statistical sense, and "historical" only for the data.

### Optional (not blocking)

- The monthly tables print values with trailing zeros dropped ("365", "0.1", "0.9", "0"), while neighbouring cells have two decimals. Formatting to a fixed 2 dp would read more evenly.
All 12 content hashes in the proposal were LF-normalised; each was checked to equal the LF hash of the current file, then rehashed as raw working-copy bytes on apply (ledger convention). Figure-reader on dist-review53: 12 figures, 96 SVGs, 0 overflow, 0 empty, no errors at 1280/390/768.
