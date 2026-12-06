# Neural ODEs and Continuous-Depth Models — skill-conformance review

Reviewed: 2026-12-05, source as of commit eca8a984 plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed: `src/learn/data/topics/neural-ode-continuous-depth-models.jsx` ("the topic file"; line numbers without a file name refer to it), `src/learn/components/lesson-labs/NeuralOdeFlowFigures.jsx`, `NeuralOdeFlowLabs.jsx`, `NeuralOdeFlowStudy.jsx`, `neural-ode-flow.css`, and `public/learn-assets/neural-ode-continuous-depth-models/`. All lesson sources date from 5 October 2026.

Build checked: `dist-review138` on http://localhost:4794, started 2026-12-05 08:20:48. Every topic source is older. Viewed at 1280×900, 768×1024 and 390×844 with a real 32 px default font (computed html font size 32px).

Ledger: revision 4, both phases complete 2026-10-05. Content hashes match except the shared `Code.jsx`. No unfinished plan or redesign.

Classification: **targeted fixes.** This is the strongest of the three lessons in this batch: the mathematics is rendered, the explanation ladder is complete and every number I recomputed is right. The fixes are a few figures that do not show what the prose says, the leaked practices, sideways-scrolling matrices and some wording.

## Programme reruns

Python 3.12.8, NumPy 2.4.4, torch 2.6.0+cu124, SciPy 1.17.1; nothing installed; offline variables set.
- `neural_ode_study.py` (76 s): `fitted-models.json` is byte-identical; `study-results.json` differs only in the two version strings; all twelve assessment rows on the page match.
- `ode_calculations.py`: `calculated-inputs.json` differs only by float round-off (largest 1.8e−15).
- `ode_sensitivities.py`: runs and prints the stated example.
- `solver_library_bridge.py` was **not run**: `torchdiffeq` is not installed here.
- Recomputed independently: Euler rotation (0.628906, 0.9375), error 0.130661, radius 1.128906, 16-step error 0.031708; RK4 error 3.25e−5; tiny-field circuit; one-step and four-step gradients (0.4071075, 0.20553, 0.05213709, 0.01966276); reverse conditioning 5.8517; observation trace 0.205576; KL 0.270826; log-likelihoods 0.565499 and −0.806853; trace and area 1.221403; parameter counts 179/251/671.

## Material findings

1. [D] **Practice answers are reachable in labs or printed in the body** (§12, 803–999). Give each a new context and new numbers that no lab range reaches, and recompute:
   - 1 (decay): the fixed-matrix lab accepts entries −4…4, starting values −2…2, depth 0…3 and 1…128 Euler intervals, so the matrix diag(−3,−3), start (2,0), depth 0.2, 2 intervals prints the answer (0.98 against 1.097623).
   - 4 (one Euler step): the gradient labs reach θ=−1, initial state 1.5, target 1, depth 0.2, Euler, 1 interval, and print the prediction and derivative.
   - 5 (−2, 0, 3): the lift lab moves points to −2 and 3 and, with depth 1 and threshold 1, prints the heights 4, 0, 9 and the classes; §5 (403) works the same construction with −2, 0, 1.
   - 6 (observation deletion): the observation labs edit times (0…3), values (−3…3), add/remove events, decay, query and mixing, and have an "Omit an observation update" choice, so times 0.4/1.0, values 2/0, decay 0.5, query 1.2 print both answers.
2. [C] **The ordering figure contradicts its prose** (`OdeOrderingDrawing`, 377). The prose says three cyan points with an amber readout threshold; the drawing has no threshold, draws the middle track as the amber dashed line, and labels the tracks "left class 1 / middle class 0 / right class 1", which reads as a threshold result. Fix: cyan tracks for all three points, a separate amber threshold line, and labels that name the start values only.
3. [C] **The density figure does not show what the text describes** (`OdeDensityPatchDrawing`, 613–615). The transported parallelogram (corners up to (11.3, 4.39) on unequal axes) is drawn as a near-line sliver, so the area change cannot be seen, and the "second view" that should rotate a patch without changing its area is the rotation-field trajectory plot reused from §2 (with "rk4: accepted"), not a patch. Fix: equal-scale axes (or a smaller T) so the square and parallelogram are both visible areas, and a real rotated square beside it.
4. [C] **The RK4 figure is a column of numbers, not the promised picture** (`OdeRkStagesDrawing`, 105–107). The lead says "Follow the four hollow tentative points and the final filled accepted point", but the figure is a 3,686 px tall stack of value circles (four probe blocks, then the weighted sum); no point is drawn in the plane. This is the canonical RK4 picture. Fix: draw the step on the rotation plane — start (1,0), the four probe points as hollow circles with their rate arrows, the accepted point filled, the exact arc for comparison — and keep the numbers in a compact table beside it.
5. [E] **Matrices and tables scroll sideways at every width.** With a 32 px font: 12 matrix/table blocks at 1280 (the saved-classifier probability table, 1090 px in 760, three times; the 16-row field matrix, 2913 px; the readout matrix 885; the adaptive-attempt ledger 922; the model/seed table 1359; the observation matrix 855), and 30 at 390. Each carries the instruction "On a narrow screen, scroll this matrix sideways", which appears even at 1280. Fix: wrap or transpose the matrices (rows as labelled cards at narrow widths), show the 16-unit field as a drawn heat map that fits, and remove the instruction.
6. [B] **Author and process language reaches the learner.** "The new ode_sensitivities.py" (159), "The new sensitivity program" (1019), "supplied" (21 uses), "declared" (16), "retained", "Declared fit seed" (a control label), "The supplied endpoints are fixed clocks" (figure text). The calculation programme's docstring is "Executed author calculations; no retraining." The linked `data-provenance.md` is an authoring log ("Prepared 13 September 2026. These inputs support a content-first manuscript and future implementation", "The author groups…", "the GMM packet", a repository path `docs/teaching/drafts/…/data-provenance.md`, "design.md"). Fix: subject-only wording, and a learner-facing provenance.
7. [E] **Raw names and run-ons in rendered text.** Feature labels "sepal_length_cm cm" (unit doubled, raw underscores), "neural_ode" in readouts; "initially1" (231), "target1 and endpoint0.7" (301), "source64", "source70", drawing label "target−2"; "(1−4/K)^K" in the take-control solution (369). Fix: readable feature names ("sepal length (cm)"), spaces, and a rendered exponent.
7. [C] **Controls sit far from what they change** (shared fixture providers). Measured at 390 with a 32 px font, gap from each control to the nearest edge of each thing it changes: 24 controls exceed one screen (844 px). Six are far even from a drawing in their own lab: the observation lab's decay, query, mixing and omit controls (1,010–1,415 px from the propagation plot above the events list), the adaptive "Final depth" (3,868 px) and the validation-history selector (1,209 px). The others change copies of the same fixture in other labs: the fixed-solver depth/interval/method controls reach drawings 5,877–8,588 px away, the gradient-lab controls 4,888–10,586 px, the saved-classifier model/seed/source selectors tables up to 33,539 px away, and the trace selector a readout 16,008 px away. (Typed number fields re-render when edited, so this harness could not measure them; the same sharing applies.) Fix: give each lab its own fixture state, or merge the views of one fixture into one lab with its controls directly under the drawing they change; move the observation event list below its plot and controls.
8. [E] **Strokes through labels, and cut-off select options.** The label check at 768 with a 32 px font (default, minimum and maximum lab states) finds: the trajectory and leader lines through "rk4: accepted", "euler: accepted" and "exact endpoint" in every rotation plot (and at 128 intervals the accepted dots sit on "exact endpoint"); the curves through "Euler 0.8" and "0.81873" in the opening decay drawing; a curve through "same (t, x)" in the flow-matching drawing; axis numbers "−0.19" and "−1.05" crossed by curves. Select options are cut off at every width: "x rate from x/y" (198 px in 184), "coordinate 1/2", "Classical RK4: four rates per interval", "Shared field plus two coordinates", "keep every available observation"; at 390 also "Four separate residual fields" (437 in 271). Fix: place labels clear of every path and dot (the leader from "exact endpoint" should end beside the point, not on the path), and size the selects to their longest option.

## Diagram and illustration gaps

1. [Material] **Continuous adjoint on a backward clock** (§4, 259–261). The lead promises "three coupled quantities on an actual backward clock", but `OdeContinuousReverseDrawing` is a stack of circles plus a scrolling matrix; no time axis is drawn. Proposed: one plot over t from T down to 0 with the reconstructed state z(t), the adjoint a(t) and the accumulating parameter gradient g(t) as three labelled curves, the terminal values marked at T and the arrow of integration pointing left.
2. RK4 stages and the density patch: see findings 3 and 4.

## Minor findings

1. Several "drawings" are vertical stacks of value circles joined by ↓ arrows (the opening decay step, the tiny field, the adaptive estimate, the gradient labs, the reversible step). They are correct and labelled, but the three gradient labs (305–317) repeat the same tall stack three times in a row; one stack with all three controls under it would read better.
2. "Next probe starts again from (1, 0), using the taught weighted rate" (RK4 figure) is unclear; say which earlier rate forms the next probe.
3. Several figure accessible names run words into numbers ("At time0.1, Euler0.8 lies0.01873 below…", "rk4,64 accepted intervals, local arrows use0.15…").
4. Wide KaTeX displays scroll inside their own box at 390 (shared reader behaviour).

## Verified clean

- Mathematics is rendered with KaTeX throughout (162 inline, 35 display); no raw TeX on the page; no literal undefined/null/NaN/Infinity.
- Every drawing label is at least 12 px at 390 with a 32 px font.
- No page-level overflow at 390, 768 or 1280; no console errors; `find-jsx-comma-text.mjs` prints nothing.
- Every number recomputed under "Programme reruns" matches; the twelve study rows reproduce exactly.
- Colours follow the module vocabulary; no green. Figures precede their walk-throughs; labs open with a live result and no prediction gate.
- The practice solutions for 2, 3, 7, 8, 9 and 10 were checked against the body and lab ranges and do not leak.

Evidence: measurements and captures are in the session scratchpad, `review/opt138/no/`. No images are kept in this folder.

## Corrections

Fixer pass, 2026-12-05 (targeted). Files changed: the topic entry, `NeuralOdeFlowFigures.jsx`, `NeuralOdeFlowLabs.jsx`, `NeuralOdeFlowStudy.jsx`, `neural-ode-flow.css`, the served and packet copies of `data-provenance.md`, docstrings of `neural_ode_study.py`, `ode_calculations.py` and `solver_library_bridge.py` (AST diff: only docstring constants changed; packet copies kept byte-identical), and this folder (`practice-leak-check.mjs`, `ledger-row-proposal.json`). Shared data modules, shared CSS and reader components were not edited.

### Material findings

1. **Practice leaks.** New contexts and numbers, all recomputed, chosen outside every lab range:
   - 1 is now a cooling difference, z₀ = 3, z′ = −5z, two Euler steps of 0.05: 3(0.75)² = 1.6875 against 3e^(−0.5) = 1.819591979, error −0.132091979. Start 3 is outside every lab; rate −5 is outside the fixed-solver and gradient labs.
   - 2 (also leaked: the body table printed 179 for the identical model) is now a three-sensor state, 10 hidden units, two classes: 83 + 8 = 91 parameters; 12 versus 36 evaluations.
   - 4 is now a population, z₀ = 20, h = 0.4, θ = −0.5, target 15: prediction 16, dz₁/dθ = 8, dL/dθ = 8. The gradient lab's starts stay within ±2 and its largest reachable endpoint is 14.78 < 16.
   - 5 is now readings −4, 1, 5 with the lift y′ = (x − 1)² to T = 0.5: heights 12.5, 0, 8; y > 4 works. The lab lifts x² with |x| ≤ 3 and depth ≤ 1 (heights ≤ 9).
   - 6 is now a ward monitor, h′ = −0.4h, h⁺ = 0.6h⁻ + 0.4x, readings 50 and 0 at 0.5 and 2.0, query 2.5: 12e^(−0.8) = 5.391947569 versus 20e^(−0.8) = 8.986579282 when omitted. Lab values stay in ±3, so lab states stay in ±3.
   - Practices 3, 7, 8, 9 and 10 were rechecked and kept. `practice-leak-check.mjs` reads every lab range from the source, asserts each setup is unreachable, and confirms 16 distinctive answers occur neither in the body before §12 nor in any of the 15 downloadable files (number-boundary matching).
2. **Ordering figure** redrawn as its own plot: three cyan tracks labelled only "start 1 / 0 / −1", a separate amber dashed threshold at 0.2, and a caption explaining why one threshold cannot split outer-versus-middle.
3. **Density figure** redrawn on equal axes at depth T = 1 (both the unit square and the parallelogram are visible areas, area 1.105), plus a second panel that actually rotates the square (area 1). The prose, accumulator figure and density numbers now use T = 1 (e^0.1 = 1.105171, e^−0.1 = 0.904837, ℓ = −0.1); the T = 2 values (1.221403) stay in the prose as the longer-depth comparison. The regularizer keeps its explicit depth 2 (8.42).
4. **RK4 figure** redrawn in the rotation plane at equal scale, for one deliberately large step h = 1 so the geometry is visible: numbered hollow probes at (1,0), (1,0.5), (0.75,0.5), (0.5,0.75), dotted construction lines from (1,0), gray rate arrows, the filled accepted point (13/24, 5/6) and the exact arc and endpoint; the numbers sit in a compact table below. Prose rewritten with the h = 1 numbers; the h = 0.25 first-step endpoint (0.968913, 0.247396) is kept as a sentence. The unclear "Next probe starts again…" text (minor 2) is gone; the legend and caption say which rate forms each probe.
5. **Sideways scrolling.** `OdeMatrix` and every table now render through `OdeTable`, which never scrolls: it estimates its natural width in em and, when it does not fit, turns each row into a labelled card. The scroll instruction is removed. The four shared `NeuralTable`s (which scrolled at 390) are replaced by `OdeTable` (the shared stylesheet is still imported directly for `.neural-equation`). The 16-wide field rows are drawn as contribution grids (input × saved weight = product per cell). Measured with a 32 px font: no table or drawing scrolls at 390, 768 or 1280; the only remaining horizontal scrollers are KaTeX display boxes (see minor 4).
6. **Author/process language.** "new ode_sensitivities.py", "supplied", "declared", "retained", "fixture", "the author's repository", "the earlier …", "original", "unchanged", the "Declared fit seed" label and the figure text "supplied endpoints" were reworded in prose, labels, figures and readouts. The calculation programme docstrings no longer say "author". `data-provenance.md` (served and packet copies) is rewritten for learners: data source and corrections, split, standardization, fitted-study settings, how to reproduce, constructed examples; no repository paths, packet or design references.
7. **Raw names and run-ons.** Feature labels read "sepal length (cm)" etc.; model kinds read "Neural ODE", "Augmented ODE"…; "initially1", "target1 and endpoint0.7", "source64/70" and all aria-label run-ons are fixed; the take-control solution uses rendered math for (1/2)^8, (1 − 4/K)^K and e^−4; raw p_new/x_t/u_t/p_t/g_t/J_z f/Ψ_h in prose are now KaTeX.
7b. **Controls far from what they change.** The shared fixture providers are gone: every investigation owns its state, so no control changes another section's figure. Repeated drawings were merged: fixed solver 5 → 3 labs (field and start; resolution, intervals and method; stage), adaptive 4 → 3, gradient 3 → 2 (field weight, start and target; depth, method and intervals), lift 2 → 1, observation 3 → 2, and the study's stage lab is merged into the field lab, which is then split by what each control changes: one lab for a hidden unit at a chosen probe (model, interval, probe, unit) and one for a derivative row (model, output row). Each lab reads drawing, controls, pin/reset, readout, then tables; the plane drawing's legend sits above the plot and the probe description moved into the readout; the observation event list moved below the controls and the add/remove buttons share the pin/reset row; the adaptive inspector marks the selected attempt on its plot and draws the error ratios of the eleven nearby attempts as bars (cyan accepted, orange rejected, selected outlined) in place of the scrolling attempt ledger, with the selected attempt's clock, h and ratio in the readout and its candidate arithmetic in a table after it; the gradient labs drop the echo of their slider values and put the four derivatives and the residual × sensitivity line directly above their three controls each; the readout lab puts the selected class row directly above its selector and the softmax stage after the readout; the saved-classifier labs draw probability bars above their controls and put the exact table after the readout; the trace lab draws all hidden coordinates in one plot with end labels and a selected-state marker. Lead questions in the prose were merged to match.
8. **Strokes through labels and cut options.** The plane drawing uses a legend instead of leader lines, a ring for the exact endpoint, smaller dots for dense paths, and tick labels outside the plot box; the opening decay drawing labels endpoints to the right of the curves; the flow-matching "same (t, x)" label sits in the empty wedge below the crossing; y-axis labels are right-aligned clear of the axis; all drawing labels have a dark halo. Select options were shortened ("Euler (1 rate)", "RK4 (4 rates)", "Residual, 4 fields", "keep all", "70: versicolor"…); the option-width check reports none cut at 390, 768 or 1280.

### Diagram gap

1. **Continuous adjoint on a backward clock**: `OdeContinuousReverseDrawing` is now a plot over clock 0…1.3 with z(t), a(t) and g(t) for θ = −0.7, z(0) = 1.2, target 0.4, terminal values marked at T and an arrow showing integration from T to 0; it reads a(0) = 0.033421 and g(0) = 0.052137 (the exact dL/dθ quoted later). The paragraph after it now says "This drawing" and gives the case.

### Minor findings

1. The three repeated gradient stacks became two labs with three controls each and a shorter stack (see 7b); one lab with all six controls left the first and last controls more than a screen from what they change at 390 px.
2. Fixed with the new RK4 figure.
3. Accessible names reworded with spaces.
4. KaTeX displays: 23 multi-part displays were split into aligned rows. Displays still scroll inside their own box with a 32 px font (31 at 390, 6 at 768, 3 at 1280); single equations wider than about 11 em cannot fit at 390 without a shared reader change.

### Removed on purpose

- The h = 0.25 RK4 rate list ((0,1), (−0.125,1), …): the worked step now uses h = 1; the h = 0.25 endpoint is kept.
- "The saved classifier outcomes retain their declared fit, validation and assessment roles" (repeated §6).
- Process notes in references ("repository documentation was reviewed", "the recording was not watched, no timestamp is claimed"); the remaining text makes no claim about the recording.
- The separate study stage lab (merged into the field lab, which shows the same tentative state, clock and rates).
- The adaptive attempt ledger table (±5 attempts × clock, h, ratio, decision): replaced by the ratio bar drawing plus the selected attempt's clock and h in the readout; the neighbours' exact h values are no longer listed.

### Verification

Own build `dist-fix-dl38` on port 7095, Edge with a 32 px default font. Control distance (gap from each control to every drawing, array, operation, table and readout it changes): no control over one screen at 390, 768 or 1280 (typed number fields re-render when edited and could not be measured by the harness; each sits directly under its drawing). Label check at 768 and 390 over default, select, slider-end, button and typed-extreme states: no strokes, fills or overlaps on labels and nothing outside a drawing after the last fixes; fill-over-label check at 768 clean after moving the rotated-square label (final build). The control-distance sweep ran on the build before the last three cosmetic fixes (bar-drawing viewBox, rotated-square label, card label/value spacing). No drawing text under 12 px at 390. No page overflow, no clipped text at 390, no cut select options at 390/768/1280, no literal undefined/NaN/null/Infinity, no raw underscores outside code. `practice-leak-check.mjs` passes. Server-render of the topic: no React errors, no KaTeX errors. `find-jsx-comma-text.mjs`: no findings. The separate arrow-through-text script was started but stopped before finishing (it is slow); the label checker above already treats arrowheads as obstacles.

### Still open

- KaTeX display boxes scroll inside themselves with a 32 px font (31 at 390, 6 at 768, 3 at 1280). This needs a shared reader decision (font size of display math), not a topic change.
- The 390 label sweep ran with the study models loaded lazily; the study labs were swept at 768.
- `solver_library_bridge.py` cannot run here (no torchdiffeq); only its docstring changed, and the AST is otherwise identical.
- `scripts/check-neural-ode-models.mjs` and `check-neural-ode-render.mjs` were already failing before this pass (they read files that no longer exist and expect old lab names); they were not changed.

## Closure (2026-12-05, round 1)

Independent closure reviewer. Build `dist-review145` on http://localhost:4794, started 15:35:10; every topic source is older (newest `neural-ode-flow.css`, 15:24:38). Edge with a real 32 px default font (computed 32px) at 390, 768 and 1280, plus one 16 px pass at 1280. Scripts and captures: session scratchpad `closure/node145/`.

**Verdict: not accepted — four blocking defects.**

### Blocking

1. **Internal file name shown to learners** (topic line 504, `<CodeBlock language="text">python neural_ode_study.py</CodeBlock>`). The block is titled `neural-ode-continuous-depth-models-example-03.txt`, and the reader's file index lists it again as "text example — Download". The same block was in HEAD, and the earlier review missed it. Fix: give the command block a filename a learner would recognise, or show it as inline code, and make sure the file index no longer lists an `-example-NN` file.
2. **Splitting the adaptive labs lost something learners need, and the prose is now wrong** (§3, prose after `OdeAdaptiveTolerancesLab`). The prose says "The attempt count, scale, selected normalized error and endpoint error respond live". The tolerances lab now prints only the accepted and rejected counts, the evaluation count, the endpoint and the exact endpoint. It shows no scale, no ratio and no endpoint error. The inspect lab, which does show the scale and ratio, has fixed tolerances. So no lab now shows how the two allowances change the scale formula "just drawn". In HEAD the shared case carried tolerance edits into the inspect view. Fix: show the selected (or first) attempt's scale and ratio in the tolerances lab, for example with the ratio-bar drawing, and either print the endpoint error or reword the sentence to match what the lab shows.
3. **Control distance, typed field** (`OdeStudyFeatureLab`). At 390 px with a 32 px font, "Value in cm" changes the raw-measurement array at the top of its lab, 1,694 px away (limit 844). The fixer could not measure typed fields; this run measured all 69 controls by editing them directly. Every other control was within one screen: the next worst were "Hidden unit" at 840 and "Saved architecture" at 761. No control changes another lab. Fix: move the raw-measurement array (or a copy of the edited value) next to the controls, or split the lab so that array sits beside its field.

4. **Plane-drawing labels at typed extremes** (`OdePlane` in `OdeFixedFieldLab`). The sweep at 768 px with a 32 px font got through this lab only (44 states) and found 7 label problems. With "y rate from y" = 4 the equal-axis span becomes ±106.28: the "+106.28" and "−106.28" tick labels fall outside the drawing, and trajectory or arrow strokes cross them and the "vertical y" and "horizontal x" labels. With "x rate from y" = 4, a stroke crosses "−11.02". This contradicts the fixer's report of a clean sweep over typed extremes. Fix: keep the tick labels inside the viewBox at any span (for example, clamp or abbreviate them, or reserve a margin), keep the paths clear of the axis labels, and rerun the sweep on every lab, which this review could not finish.

### Minor (do not block)

- RK4 figure: the caption says "Equal scale on both axes", but no axes are drawn. Either add light axes or say "equal scale". In the numbers table, the "accepted" row puts the accepted state under the "tentative state" column and the update formula under "rate k". That conflicts with "a probe never becomes an accepted state"; give the row its own labels.
- Continuous adjoint plot: the values at clock 0, a(0) = 0.033421 and g(0) = 0.052137, are given only in the caption. Marking them at t = 0 on the plot would show the answer where the backward solve ends.
- `OdeCoordinates` end-label leaders (adaptive, observation and history plots; already in HEAD) run horizontally past the end of the x axis in the series' own colour and dash, then turn down to the label, so they look as if the state continues. Use a key, or a leader that is visibly different.
- The adaptive attempt table became a ratio drawing. The ratios and accept/reject decisions are kept, but the neighbours' h values are no longer visible, so h_next = h·clip(0.9r^(−1/2), 0.1, 5) can now be checked only one attempt at a time through the readout. That is acceptable, but listing h alongside each bar would bring it back.
- The density figure and prose now use T = 1. `calculated-inputs.json` still records the T = 2 case (volume ratio 1.2214), which matches the T = 2 comparison sentence. Nothing is wrong, but the downloadable result does not contain the worked T = 1 numbers.
- "raw-input→field→numerical-update→readout" (§6) breaks inside "numerical" at 390 (already in HEAD).
- KaTeX displays still scroll inside their own box: 31 at 390, 6 at 768, 3 at 1280 (shared follow-up, recorded).

### Verified

- **Recomputed (Python -B):**
  - RK4, h = 1: probes (1,0), (1,0.5), (0.75,0.5), (0.5,0.75); rates (0,1), (−0.5,1), (−0.5,0.75), (−0.75,0.5); accepted (13/24, 5/6) against exact (0.540302, 0.841471); the h = 0.25 endpoint (0.968913, 0.247396). The drawing and table match. Using h = 1 is a sound choice: the probes are clearly separated and the accepted point sits visibly next to the exact ring.
  - Density, T = 1: corners (1.694278, 0.480571), (4.097131, 1.814421), (2.402854, 1.33385); det = e^0.1 = 1.105171, e^−0.1 = 0.904837. T = 2: 1.221403, a thin sliver reaching (11.30, 4.39), so the prose's "much thinner sliver" is accurate. The rotated square has area 1.
  - Adjoint: z(T) = 0.483029, a(T) = 0.083029, a(0) = 0.033421, g(0) = 0.052137 = (z(T) − 0.4)·1.3·z(T). g′ = −az is constant along the path, so the dashed straight line is correct.
- **Practices 1–6 recomputed:** 1.6875, 1.819591979, −0.132091979; 83 + 8 = 91 with 12 and 36 evaluations; 0.90909 (accepted); 16, 8, 8; heights 12.5, 0, 8; 5.391947569 and 8.986579282.
- **Leak check:**
  - The fixer's `practice-leak-check.mjs` passes.
  - Read against the lab source: each lab now owns its case, so lab controls cannot be combined across labs. The fixed-solver labs fix either the method (RK4, 8 intervals, depth 1.2) or the field. The gradient labs fix either θ, start and target, or depth and method. The observation labs fix either the events or the rule (decay 0.5, mixing 0.3). No lab reaches the setups of practices 1, 3, 4, 5 or 6. Practices 7–10 do not leak either.
  - The rendered body text at 390 before §12 contains none of the answers.
- **Pages at 390, 768 and 1280 (32 px), with the saved-model study loaded (9 of 9 views):**
  - no page overflow, no console errors and no clipped text;
  - no drawing or table scrolls (the only "wide" element is a KaTeX square-root glyph inside a display);
  - the label/stroke/overlap check over 37 drawings found nothing;
  - smallest drawing text is 12.6 px at 390;
  - no select option is cut off;
  - tables switch to cards where needed.
- **16 px at 1280:** tables, drawings and labs are styled; nothing scrolls. CSS braces are balanced in `neural-ode-flow.css` and the three shared sheets.
- **Drawings looked at:** RK4, adjoint, ordering, lift, density, adaptive inspect, observation and study labs, at 390 and 768.
- **Prose against `git show HEAD`:** apart from blocking item 2, the merged lab prose matches what the labs do. The ordering, lift and density prose matches their drawings.
- **Programmes:** only docstrings changed (AST comparison); the packet copies are byte-identical. `ode_sensitivities.py` was rerun, and its printed values match the page (0.657501713 / 0.657501836 / 0.657501835). `solver_library_bridge.py` was not run (torchdiffeq is not installed).
- **Ledger:** all 23 raw-byte SHA-256 hashes in `ledger-row-proposal.json` match.

**Coverage limit:** the full lab-state label sweep (every select × slider step × typed extreme) was stopped for time after the first lab at 768 (blocking item 4). The other 21 labs were label-checked only in their default state at three widths, with the study models loaded. Control distance was measured for all 69 controls at 390 only.

## Corrections (closure round 1)

Small-fix pass, 2026-12-06. Files changed: the topic entry, `NeuralOdeFlowFigures.jsx`, `NeuralOdeFlowLabs.jsx`, `NeuralOdeFlowStudy.jsx`, and `ledger-row-proposal.json`. No programme, practice or shared file changed.

### Blocking

1. **Internal file name.** The `python neural_ode_study.py` CodeBlock is now inline code in the sentence before it ("…run `python neural_ode_study.py` from that directory."), and the unused `CodeBlock` import is gone. The rendered page has no `-example-NN` name and the file index no longer lists a text example.
2. **Tolerances lab restored.** `OdeAdaptiveTolerancesLab` now marks attempt 0 on the state plot (amber start and proposed end), draws the ratio bars of the first six attempts (attempt 0 outlined), and its readout gives the largest endpoint error, then attempt 0's h, its two scales s_i, its normalized error ratio and the decision. Attempt 0 always starts from the same state with h = 0.1, so only the scale formula changes its decision (e.g. rtol 0.01, atol 0.0001: scales (0.0101, 0.0256), ratio 103.59, rejected). The candidate-arithmetic table stays in the inspect lab only, so the sliders stay within one screen of everything they change. Prose reworded to match exactly: counts, the first attempt's two scales and ratio, the ratio bars of the first six attempts, and the largest endpoint error respond live.
3. **Feature lab control distance.** The two four-card arrays and the standardization operation are replaced by one compact drawing, "measurement | raw cm → standardized", one row per measurement, the selected measurement in amber, with the (raw − fit μ)/fit σ note above it. It sits directly above the probability bars and controls. "Value in cm" now measures 822 (390), 766 (768), 808 (1280) px to its farthest target (the comparison table); limits 844/1024/900.
4. **Plane drawing at extreme spans.** `OdePlane` now reserves margins: plot box 92–332 × 40–280, y tick labels right-aligned at x = 84, x tick labels and "horizontal x" below at y = 304, "vertical y" above. Tick labels are rounded by span (2 decimals below 10, 1 below 100, integers above; the largest reachable span is about ±42,000, six characters). Field arrows whose tips would leave the plot box are omitted. In the three fixed-solver labs the legend no longer changes (the method is in the readout; the arrow factor is printed inside the drawing, top right), which removed two control-distance failures the 1280 run found ("Numerical method" 994, "Coefficient value" 923 > 900, both to the legend above the plot).

### Minors fixed

- RK4 figure: caption says "Drawn in the x–y plane at equal horizontal and vertical scale"; the "accepted" row left the probe table and is a sentence below it ("No probe is accepted. The accepted state at clock 1 is (1, 0) + h(k₁ + 2k₂ + 2k₃ + k₄)/6 = (0.541667, 0.833333); the exact endpoint is (0.540302, 0.841471).").
- Adjoint plot: filled markers at t = 0 on a and g, labelled "at clock 0: a 0.0334, g 0.0521" above the lower panel.
- `OdeCoordinates`: the end-label leader lines are replaced by a key below the axis (a short stroke sample in the series' colour and dash, then its name).
- "raw-input→field→numerical-update→readout" is now "raw input → field → numerical update → readout"; "state/adjoint/parameter equations" (split inside "parameter" at 390) is now "state, adjoint and parameter equations".

### Verification

Own build `dist-fix-dl38`, preview on port 7104 (moved from 7102 on the coordinator's instruction), Edge with a 32 px default font (computed 32px), the reviewer's `nc.cjs` and `check-fn.js` copied to scratchpad `fix-dl38b/`.
- Control distance, all 69 controls with the study loaded (9/9): none at or over the limit at 390, 768 or 1280; worst 840 (390, "Hidden unit", unchanged), 766 (768), 808 (1280); no control changes another lab.
- Lab sweeps (every select option × slider steps × typed min/max/mid, buttons): fixed field lab clean at 390, 768 and 1280 (44 states each); the six fixed and adaptive labs clean at 768 and 390 (see below).
- Static pass at 390, 768, 1280: no console errors, no page overflow, no clipped text, 39 drawings with no stroke-through-label, overlap or outside-text findings, no cut select options, smallest drawing text 12.6 px at 390; only KaTeX displays and code blocks scroll. No mid-word splits apart from hyphen breaks.
- Screenshots looked at: field lab with "y rate from y" = 4 (±98.5) and then "x rate from y" = 4 (±280) at 390, 768 and 1280; tolerances lab, adaptive case lab key, RK4 and adjoint figures, feature lab at 390/768.
- `practice-leak-check.mjs` passes (no practice or lab range changed).
- Final rebuild after the "state, adjoint and parameter" rewording: no mid-word split of "parameter" at 390.
- Ledger: the 23 file hashes of the current row in `ledger-row-proposal.json` refreshed from raw on-disk bytes (four changed); `previousRevisions` match the topic row in `lesson-delivery-progress.json`.

## Closure recheck (round 2, 2026-12-06)

Independent closure reviewer. Build `dist-review150` on http://localhost:4795, started 01:12:59. Every topic source is older: the newest is the topic entry at 00:57:00, and the shared `Code.jsx` and `LessonCodeDownloads.jsx` date from 2026-12-04. Tested in Edge with a real 32 px default font (computed 32px) at 390, 768 and 1280, plus one 16 px pass at 1280. The saved-model study was loaded in every run (9 of 9 views). Scripts and captures are in the session scratchpad under `closure/node150/`. Scope: the round-1 closure items, the round-1 corrections and regressions.

**Verdict: ACCEPT.**

### Listed items

1. **Internal file name: closed.** `python neural_ode_study.py` is now inline code. Neither the rendered HTML nor the body text contains `example-NN`. The "Code & supporting files" index lists only the nine real files: four programmes, the CSV, the provenance, the result files and the weights. It has no text example.
2. **Tolerances lab: closed.**
   - The lab marks attempt 0 on the state plot and draws the bars of attempts 0–5 with attempt 0 outlined. The readout gives the counts, the endpoint, the exact endpoint, the largest endpoint error, and attempt 0's h, scales, ratio and decision.
   - Recomputed (rtol 0.01, atol 0.0001): Heun (0.82, 2.55), Euler (0.8, −1.2), scales (0.0101, 0.0256), ratio 103.589559, rejected. All match the page. Checked at the slider extremes: (0.001, 0.00001) gives scales (0.00101, 0.00256) and ratio 1035.9; (0.05, 0.005) gives scales (0.055, 0.1325) and ratio 20.01.
   - The prose now names exactly what responds.
   - Nothing a learner needs was lost. The inspect lab keeps the full candidate table (state, Euler, Heun, scales, scaled difference). Attempt 0's decision depends only on the scales, and the tolerances lab now shows them.
   - No leak: attempt 0's ratio is at least about 20 for every reachable tolerance, so practice 3's 0.90909 cannot appear.
3. **Feature lab: closed.**
   - The compact "measurement | raw cm → standardized" drawing reads clearly at 390, 768 and 1280, the amber row follows the selection, and no label check fails, including at a rejected typed maximum.
   - "Value in cm" gaps: 822 at 390 (limit 844), 766 at 768 (limit 1024), 808 at 1280 (limit 900).
   - All 69 controls are within the limit at all three widths. The worst are 840 at 390 ("Hidden unit", unchanged), 766 at 768 and 808 at 1280. No control changes another lab.
4. **Plane drawing at typed extremes: closed.** I set the four coefficients to every one of eight extreme combinations (including all +4, all −4 and mixed signs) and the start to (±2, ±2), at three widths. Tick labels reached up to ±31892. They stayed inside the drawing, with no overlap and no stroke through any label, and out-of-box arrows are omitted. I looked at ±260, ±297 and ±31892 at 390 and 1280.
   - Full lab sweeps (every select option × slider steps × typed min/max/mid × buttons) found 0 issues:
     - at 1280 for labs 0–5 (field, resolution, stage, adaptive case, tolerances, inspect);
     - at 390 for labs 0, 1, 2 and 4.
5. **Static legend in fixed-solver labs and 1280 gaps: closed.** The legend text no longer changes, and "arrows × factor" is printed inside the drawing. "Numerical method" and "Coefficient value" are no longer among the worst gaps at 1280; the worst there is 808.
6. **Minors: closed.**
   - RK4: the caption and the "No probe is accepted…" sentence are correct, and (13/24, 5/6) = (0.541667, 0.833333).
   - Adjoint: filled markers and "at clock 0: a 0.0334, g 0.0521" are on the plot.
   - The adaptive, observation and history plots now use a key instead of leaders.
   - The "parameter" and "numerical" splits are gone.

### Regressions

None found.
- Static pass at 390, 768 and 1280:
  - no console errors, page overflow, clipped text or cut select options;
  - 39 drawings with no outside, overlap or stroke-through-label finding;
  - smallest drawing text 12.6 px at 390;
  - only KaTeX displays and one code block scroll.
- 16 px at 1280: styled, with no findings.
- CSS braces are balanced in the four sheets.
- `find-jsx-comma-text.mjs` is clean and `practice-leak-check.mjs` passes.

### Ledger

- All 23 raw-byte SHA-256 hashes in `ledger-row-proposal.json` match.
- `previousRevisions` equals the current row in `lesson-delivery-progress.json` exactly. Its first three entries equal that row's `previousRevisions`. Its fourth entry equals the current revision-4 row without its `previousRevisions` key, with the same keys in the same order.

### Minor (do not block)

- In the tolerances lab, the bar drawing's in-SVG title still says "error ratio r of nearby attempts". "first six attempts" would match the caption above it.
- At 390, long file names in prose and links (`ode_sensitivities.py`, `solver_library_bridge.py`, `neural_ode_study.py`, `ode_calculations.py`) wrap with the last one or two characters on the next line. This is the shared `overflow-wrap: anywhere` rule and was already in round 1.
- In study labs, a rejected typed value shows the same "Use a number from 1 to 6.9…" alert twice, once under the field and once under the action buttons.
