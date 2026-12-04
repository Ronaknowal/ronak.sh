# Perceptrons, Neurons & Activation Functions — skill-conformance review

Reviewed: 2026-12-03, source as of commit 3f426dcd plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed (all unmodified since 2026-10-04):
- `src/learn/data/topics/perceptrons-neurons-activation-functions.jsx` (2026-10-04 13:35);
- `src/learn/components/lesson-labs/` `PerceptronLabs.jsx`, `PerceptronBeginnerFigures.jsx` (10-03), `PerceptronIntuitionFigures.jsx`, `PerceptronFigures.jsx`, `PerceptronShared.jsx`, `NeuronStructureFigures.jsx` (10-04), `RunnableExample.jsx`, `MechanismProgram.jsx` (09-28), `LessonFlow.jsx`, CSS (`perceptron-*.css`, `lesson-flow.css` 10-22);
- `src/learn/data/perceptron-examples.js`, `perceptron-beginner.js`, `perceptron-mechanism-program.js`; `public/learn-assets/perceptrons/activation-mechanisms.py`, `digits-400.csv`, `data-provenance.md`.

Build checked: `dist-review11` on http://localhost:4798. `index.html` is dated 2026-11-28 13:04; every topic source is older (newest 2026-10-22 shared CSS), so the rendered page is current and the source was judged as rendered.

Ledger: revision 8, both phases complete 2026-10-04 (record `docs/teaching/deep-learning-beginner/perceptrons-neurons-activation-functions/reading-flow-revision.md`, with `reading-flow-review.md` and closure); earlier beginner revision (2026-09-28/29) and visual-foundations pass (2026-09-30) preserved; shared presentation reviews 2026-10-22 and 2026-11-27. `nextAction`: reading-flow revision implemented, reviewed and integrated; "Further topics need a new scoped request". `scope.json`: "current-but-pre-skill-update". No unfinished plan or redesign: the record's "Open concerns" (SVG text not growing with root text, stale browser verifiers, shared KaTeX sizing) are accepted residuals, not a pending rework.

Classification: **recent revision (reading-flow, 2026-10-04) that needs targeted fixes, not a reading-flow rework.** The lesson already follows the module vocabulary: unframed `lesson-flow` figures, the neuron drawn as a real wiring diagram (`#neuron-anatomy`, `#neuron-network-wiring`), a drawn score plane, decision boundaries, curves with tangents, picture → walk-through → equation → code throughout. The defects are presentation, leaks, revision words and two remaining text-box figures.

Programme reruns (Python 3.12.8, NumPy 2.4.4, scikit-learn 1.7.2, SciPy 1.16.2, torch 2.6.0+cu124; nothing installed; the page names Python 3.12.14, NumPy 2.3.5, SciPy 1.18.1, scikit-learn 1.9.1, torch 2.14.0+cpu):
- `perceptron_trace.py`: runs; stdout **byte-identical** to the shown "Expected result".
- `neuron_core.py`: runs; **byte-identical** to the shown output.
- `compare_activations.py`: runs; **byte-identical** to the shown 18-row output (and to the results table).
- `swiglu_block.py`: runs; **byte-identical**.
- `activation-mechanisms.py` (shown under "Recorded output from the tested CPU environment"): runs; one line differs here — `elu value_max_error 5.551e-17` locally against `0.000e+00` shown; every other line is identical. The shown block is a real run from the newer stack, not hand-edited, but it does not reproduce byte for byte on torch 2.6.0.
- No shown output is hand-written.

Evidence: `scratchpad/review/dl0104/perc/` (`cap/` screenshots and reports at 390/768/1280 with a real 32 px default font, `selects.out`, `runall.out`, `flow/runall.out` for the FlowLab sweep), `scratchpad/review/dl0104/run/perc/prog/` (programmes, `*.stdout.txt`, `*.shown.txt`), `scratchpad/review/dl0104/recompute.out`. Screenshots in this folder: `hidden-space-tiny-labels-left-right-768-32px.png`, `digit-comparison-stacked-labels-390-32px.png`, `training-loop-text-boxes-1280-32px.png`, `nudge-table-scrolls-1280-32px.png`.

## Material findings

1. [D] Practice answers are reachable in the labs.
   - **Practice 3 (repair a shifted XOR feature)** is exactly Investigation D's suggested state: the lab's lead says "move the second hidden bias from −1 to −0.5 and look for a v that repairs every row", the bias slider reaches −0.5 and v steps by 1/6, so v = 0 and v = −4/3 are both reachable and the four residuals show that no single v works — the whole solution.
   - **Practice 9 (train OR by hand)** asks the learner to "check every step in Investigation C with the OR task"; the lab's OR mode prints every coefficient, margin and per-epoch update count, including the solution's (1, 1, 1), the epoch-2 count 1 and the final (2, 2, −1) at epoch 6.
   - Fix: practice 3 with a hidden bias the lab cannot set (e.g. −1.5, or a third hidden unit); practice 9 on a different corner order or NAND, with the lab used only for checking after the answer is written (or no lab check sentence).
2. [E] Rendering at 390/768 with a 32 px default font (closure bar):
   - Page overflow 17 px at 768: the template-example "products" caption extends to 785 px (`textclip-768`).
   - SVG labels drawn outside their drawings at 390: "Output a", "a = 0.982" (activation choices), "Input x₁/x₂" (score plane), "h₁ = ReLU(s)", "q = h₁ − 2h₂", "Value" (XOR ramps), "Output"/"Slope" (slope curves, Investigation E), "Leaky ReLU", "Mean cross-entropy" (digit losses), "Contribution", "Sum" (triangle panels) — `report-390.json`, textclip "0.982", "ReLU(s)", "2h₂" clipped.
   - Stacked labels: the digit-comparison loss plot's six end labels (Sigmoid/Tanh/ReLU/Leaky ReLU/GELU/SiLU) overlap at all widths and run out of the SVG at 390 (`digit-comparison-stacked-labels-390-32px.png`); "GELU lowest"/"SiLU lowest" overlap in the negative-slope figure.
   - Tiny labels: the input-space / hidden-space figure renders its labels at 8.4 px at 768 and 10 px at 1280 (16 of 21 below 12 px; `hidden-space-tiny-labels-left-right-768-32px.png`); the score-plane and corner plots at 13 px.
   - Lines and fills over labels: grid lines and the shaded half-plane run through "z ≤ 0: output 0", "z > 0: output 1", "(2, −1): z = 4", "x = (2, −1)", the four corner labels in Investigation C (the boundary line also crosses "00 · label −1"), "target 0/1" in the ramp plot, "a = 4" (the ReLU curve), "slope 0.0066"; wires cross "w = 1" in the XOR network (labelcheck-fill, 34 issues at 1280, 43 at 390).
   - Tables scrolling sideways: the nudge table (the §4 "figure", 991 px in 691–760 px) at 768 and 1280 (`nudge-table-scrolls-1280-32px.png`); the activation, results, validation-errors and diagnosis tables at 390.
   - Controls more than one screen from the drawing they change at 390 (`flow/runall.out` ctrlnear, 844 px screen): Investigation B's two sliders 1,096 px below the plane (the bar chart sits between), Investigation C's buttons up to 1,189 px below the corner plot (the long readout sits between), the digit-comparison seed/activation buttons 1,200 px below the loss plot. Investigation D has no drawing at all (a list of four residual rows), so its two sliders change only text.
   - Lab sweeps (labelcheck-fill, every select/button, slider ends and steps; 9 labs, 83 states per width): the score-plane lab (47 issues at 390), Investigation C (39), Investigation E (22 at 390: "Output"/"Slope" axis titles outside the SVG at every state) and the digit comparison (88 at 390: end labels stacked/outside at every seed) carry the defects above at every state; no NaN/undefined/Infinity anywhere.
   - Fix: give each figure a narrow-column composition (labels inside the plot area, end labels with leader lines or a direct-label column), labels ≥ 12 px, a background halo or reposition for every label crossed by a grid line or fill; recompose the nudge table as one row per function with the derivative columns stacked, or draw it (gap 3); move each lab's controls directly under its drawing with the readout below the controls; give Investigation D a drawing (the four corners' q on a number line against targets 0/1, or the hidden-space plot with the output line moving with v).
3. [B] Revision/author/process words attached to programmes, runs and outputs: "Output recorded in the lesson's tested environment", "The author calculation used Python 3.12.14 …", "The executed author calculation, using the same data and update loop, produced:", "The displayed programs were replayed in the recorded CPU environment … a fresh installation was not separately tested", "Recorded output from the tested CPU environment" (MechanismProgram label), "Each line joins the six recorded values … losses between them were not recorded", "Measured CPU results, recorded and not retrained in the browser … retained class labels", "Environment and scope: … the tested NumPy 2.3.5 …", "on the printed fixture", "each button shows the first retained image"; and in the resources "The text companion was reviewed; the video was not independently watched", "Consulted through search excerpts of those passages". Fix: subject wording ("Output with NumPy 2.3.5 and PyTorch 2.14.0 on a CPU:"; "the six logged values at updates 0, 1, 10, 50, 100 and 200"; "results of the training program, not retrained in the browser"), and drop the review-process notes from the resources.
4. [C] Two core figures are still sentences in boxes: `TrainingLoopStructure` (§5, `training-loop-text-boxes-1280-32px.png`) is seven bordered text blocks; the network being trained (64 → 32 → 10, batch 280) is never drawn as tensors, although §3 drew a 2-neuron batch as grids. The §4 `NudgeSlopeFigure` is a table. Fix: diagram gaps 1 and 3.

## Diagram and illustration gaps

1. One training step on the digit network (§5, replaces `TrainingLoopStructure`) — X as a 280 × 64 block (one highlighted image row with its 8 × 8 thumbnail), W₁ 32 × 64 and b₁ in amber, H 280 × 32 (violet), W₂ 10 × 32, logits 280 × 10, softmax shares for the highlighted row as a 10-bar strip with the true digit outlined, the scalar loss; a dashed orange return path labelled "gradients (Backpropagation)" to W₁, b₁, W₂, b₂, and an "Adam step" arrow writing them. Sizes drawn to scale on one axis.
2. Batch rule as dot products (§3, extend `BatchNeuronCorrespondence`) — draw the highlighted row of X meeting the highlighted row of W (the column of Wᵀ) with the products and the bias, landing in its cell of Z, so "row dotted with row" is visible rather than stated.
3. Nudge and slope (§4, replaces the nudge table) — for each of the four marked scores, a magnified curve segment with z and z + 0.01, the rise drawn as a vertical segment and labelled with the ratio, the tangent dashed with the exact slope; the hard threshold's crossing case drawn as a jump.
4. Hidden-space figure (§3) — recompose for narrow columns: stack input space above hidden space with the mapping arrows from each corner to its hidden point (01 and 10 merging), at ≥ 12 px labels; replace "On the left … On the right" with the panel names.

## Minor findings

1. "On the left … On the right" in the hidden-space caption; the panels sit side by side at 768/1280 but the wording should name them (module vocabulary rule).
2. The `inputs (supplied)` tag on the neuron drawings is a role label (data versus parameters), not a revision word; keep it, but "given" would avoid confusion with the banned list.
3. Exact install pins (NumPy 2.3.5, SciPy 1.18.1, scikit-learn 1.9.1, torch 2.14.0) are newer than many learners' stacks; the programmes ran unchanged on the older local stack, which the page could say.
4. KaTeX displays scroll sideways at 390/768/1280 (shared follow-up, not blocking); code blocks likewise.
5. Practice 1's sigmoid values and practice 6's counts recompute; practice 10 is good transfer.

## Verified clean

- Coverage: neuron as weighted question, bias, activation choice, geometry and signed distance, perceptron rule and convergence bound, XOR impossibility and the hidden-layer construction, affine collapse, batch shapes, local slopes and sensitivity, softmax, a controlled real-data activation comparison, smooth gates/SwiGLU, piecewise-linear approximation and memory counting — all with worked numbers.
- Correctness (`recompute.out`): sigmoid(4) 0.982; signed distance −0.8944, sigmoid −2 → 0.1192, −6 → 0.00247; practice 2 (1, −0.5), 0.5, scores 3 and −0.5; AND trace ends (3, 2, −4) after epoch 9; OR trace (1, 1, 1) after epoch 1, 1 update in epoch 2, stops at (2, 2, −1) after epoch 6; nudge ratios 0.249998 and 0.006615 vs 0.25 and 0.006648; softmax (0.0900, 0.2447, 0.6652) and (0.0420, 0.1142, 0.8438); GELU(1) 0.841345 / 0.841192; SiLU(−2) −0.2384, slope −0.0908; SwiGLU (0.7311, −0.2689) → (1.4621, −0.8068); 536,870,912 elements = 1 GiB; 134,217,728 and 135,266,304 weights; practice 6 2880.
- `node scripts/find-jsx-comma-text.mjs`: no hits; JSX run-on scan: only `<br />` and attribute false positives. No raw `_`/`^`/TeX in rendered text (the two regex hits are the word "undefined" in prose about a derivative and Python code). 0 console errors at all widths; html computed 32px. No card frames (`scan16` frames: none), no prediction/reveal gate, no green/olive in the lesson (green only in site chrome). All solutions and the implementation-exercise solution were opened and read.

## Corrections

Fixer pass, 2026-12-03 (targeted fixes; the reading-flow structure, walk-throughs, worked numbers and programmes are kept). Built to `dist-fix-dl01`, served on port 7058, checked at 390, 768 and 1280 px with a real 32 px default font (Edge profile `default_font_size` 32). Evidence: `scratchpad/fix-dl01/final/` (check outputs), `scratchpad/fix-dl01/prog/` (programme reruns), `scratchpad/fix-dl01/shots-final/` (screenshots); in this folder `fix-results.json`, `practice-leak-check.mjs` and `fix-training-step-tensors-390-32px.png`, `fix-hidden-space-stacked-390-32px.png`, `fix-digit-comparison-390-32px.png`.

New shared-within-topic primitive: `PerceptronCanvas.jsx` (+ `perceptron-canvas.css`). Every topic drawing is now laid out in CSS pixels at its measured width (no viewBox scaling); label size is max(13 px, min(0.72 rem, width/24)); labels carry a dark halo and are placed by testing candidate positions (then a nearest-free-spot grid) against every drawn line, curve, axis, mark, shaded region and already-placed label; text widths are measured with a canvas in the drawing font. `CurvePlot` (all function plots), the score plane, Investigation B's plane, Investigation C's corner plane, the hidden-space figure, the nudge panels, Investigation D's drawing, the batch dot-product drawing and the training-step tensor drawing all use it. `PerceptronTable` now wraps cells first and turns each row into a labelled card when the table still does not fit (`AdaptiveTable`).

### Material findings

1. **Practice leaks — fixed.**
   - Practice 3 is now a different object with new numbers: a three-switch "exactly one on" detector, s = x₁ + x₂ + x₃, h₂ = ReLU(s − 0.5), q = h₁ + v·h₂ over the counts 0–3. Solution recomputed: s = 1 needs v = 0, s = 2 needs v = −4/3, s = 3 needs v = −6/5, so no single v works. Investigation D has two inputs only, its hidden bias now steps in whole units (−2, −1, 0) and v in quarters, so neither the shifted ramp nor −4/3 or −6/5 is reachable; D's lead now asks the learner to try hidden bias 0 (h₂ copies h₁; the rows need v = 0 and v = −1), and the message that pointed to practice 3 is gone.
   - Practice 9 is now a door alarm (x₁ and not x₂: labels −1, −1, +1, −1) presented in the order 10, 01, 11, 00, which Investigation C cannot run. Solution recomputed: epoch 1 gives (1, 0, 1), (1, −1, 0), (0, −2, −1), (0, −2, −1) with 3 updates; epoch 2 has 2 updates; epochs 3 and 4 have 2 each, epoch 5 none, stopping at (2, −3, −1) with scores −1, −4, 1, −2. The "check every step in Investigation C" sentence is replaced by "write your answer before checking it, for example by running §2's program".
   - `practice-leak-check.mjs` recomputes both solutions, enumerates every reachable state of Investigations B (396), C (all steps of AND, OR, XOR) and D (75) with every printed quantity, and scans the body outside the practice section for each answer and setup phrase: no leak. The only coincidence it lists is Investigation B printing a signed distance of −1.2 at x₂ = 2.5, c = 0.25, a geometry quantity, not a detector weight.
2. **Rendering at 390/768 with a 32 px default font — fixed.**
   - Page overflow: none at 390, 768 and 1280 (`scan16`: overflow 0, sideways scrollers 0, tables 0). The template-example cases now stack below 56 rem of figure width.
   - Labels outside drawings, stacked labels, tiny labels, lines and fills through labels: `labelcheck-fill` (size ≥ 12 px, inside, no overlap, no stroke or fill through any label) reports 0 issues on all 37 SVGs and in all lab sweeps at 390, 768 and 1280; the reviewers' t-SNE label/stroke checker likewise. The digit-loss plot's six end labels are fanned with leaders in a right-hand label column; the negative-slope figure's two "lowest" labels are placed clear of both curves; the hidden-space figure is redrawn (gap 4). `minfont`: no text below 12 px in any figure at 390, 768 or 1280 (the anatomy drawing's operation detail text was raised from 13 to 14.5 px, which measured 11.8 px at 768).
   - Tables: the AND/XOR, activation, results, diagnosis, validation-errors and corner tables use the wrap-then-cards table; the nudge table is replaced by a drawing (gap 3). No table scrolls at any width.
   - Controls far from their drawings: every lab now reads drawing, controls, readout, then tables. Investigation B's sliders sit directly under the plane (bars and readout follow); Investigation C's buttons and task choice sit directly under the corner plot (the step readout follows); the digit comparison's seed buttons sit directly under the loss plot, with the counts below them and the comparison choice directly above the table it changes. Investigation D now has a drawing (each count s on its own output number line, white target ring, violet q dot and an amber residual bar). The digit figure's picker now sits directly under the 8 × 8 image, before the 64-number list. Per-control measure (`ctrldiffg`, operate each control, diff every drawing's markup): 0 of 64 controls more than one screen from the drawing they change at 390 (844 px screen) and at 1280. The ten controls reported as changing no drawing are already-selected buttons (clicking them changes nothing), Investigation A's bias and Investigation E's weight (by design they change only the readout sentence), and the digit comparison's "compare with" buttons, which change the table directly below them.
   - Full sweeps (`gridsweep.cjs`, every slider step crossed with every other slider's steps and every button choice; Investigation E's weight at five quantiles because it does not move any drawing): 0 issues in all 9 labs and interactive figures at 390, 768 and 1280 (4,094 states per width), no NaN/undefined/Infinity/null, no page errors.
3. **Revision and process words — fixed.** "Output recorded in the lesson's tested environment" → "Output with NumPy 2.3.5 and PyTorch 2.14.0 on a CPU"; "The author calculation used …" → "The results below come from Python 3.12.14, …"; "The executed author calculation … produced" → "Running it prints one line per activation and seed; the table collects those eighteen lines"; the "replayed … not separately tested" sentence → the versions sentence plus the locally confirmed fact that the four short programs print identical output with PyTorch 2.6 and scikit-learn 1.7; the shared `MechanismProgram` label is no longer used here — the topic renders the remote programme and its output itself, under "Output with Python 3.12.14, NumPy 2.3.5, SciPy 1.18.1, PyTorch 2.14.0 and scikit-learn 1.9.1 on a CPU", and states honestly that on the older local stack every line is the same except ELU's `value_max_error 5.551e-17` (output not edited); "Each line joins the six recorded values …" → "the losses logged at updates …; the straight segments between them are not measurements"; "Measured CPU results, recorded … retained class labels" → "Results of the training program above, run on a CPU and not retrained in the browser … The predicted digits in the table come from those same runs"; "Environment and scope … the tested" → "Versions and scope"; "printed fixture" → "seven printed test scores"; "first retained image" → "first image of that digit in the file"; resources lose "The text companion was reviewed; the video was not independently watched" and "Consulted through search excerpts". Also removed from rendered prose: new, original, earlier, unchanged, retained, supplied, fixture (the neuron drawings' tag is now "inputs (given)", minor 2). `data-provenance.md` rewritten (missing spaces restored, "fixture", "inspected" and the internal `calculated-inputs.json` reference removed). Unnamed code blocks now have learner-facing file names (`install-cpu.txt`, `install-mechanisms.sh`). The rendered-text scan (`prosescan.cjs`) result is in `final/prosescan.txt`.
4. **Sentences in boxes — fixed** by gaps 1 and 3 below; `TrainingLoopStructure` is removed.

### Diagram gaps

1. **One training step as tensors (§5)** — `TrainingStepFigure`: X 280 × 64 (cyan) with one image row outlined and its real 8 × 8 thumbnail (first training image, source ID 26, a 5); W₁ 32 × 64 and b₁ (amber, both axes to scale); H 280 × 32 (violet); W₂ 10 × 32 and b₂; logits 280 × 10; the 10-cell softmax strip for that row with the true digit outlined (no invented share values); the scalar loss; a dashed orange return path to W₁/b₁ and W₂/b₂ labelled "gradients (Backpropagation), then an Adam step writes W, b". Block widths follow the feature counts 64, 32, 10. The prose after it reads the drawing instead of "Steps 1–7".
2. **Batch rule as a dot product (§3)** — `RowDotRow` in `BatchNeuronCorrespondence`: row 1 of X (2, −1) and row 1 of W (1.5, −2) with wires to the two products 3 and 2, the sum 3 + 2 + (−1) = 4, and an arrow into the highlighted cell (1, 1) of Z (other cells −2.5, −7, 3.5).
3. **Nudge and slope (§4)** — `NudgeSlopeFigure` is six magnified panels (window 0.022 wide, equal units on both axes so the drawn slopes are true): curve, the nudge 0.01 (grey), the rise (amber), the dashed tangent with the exact slope, and the step's crossing case drawn as a rise arrow leaving the window ("rises to 1"); exact numbers in a short line under each panel (0.249998 vs 0.25, 0.006615 vs 0.006648, ratio 100 at the jump).
4. **Hidden space (§3)** — redrawn as one stacked drawing: input space above hidden space on the same horizontal scale, an arrow from each corner to its hidden point (01 and 10 visibly merge at (1, 0)), the line q = 0.5 with its amber side, all labels ≥ 13 px. Caption and prose name "input space" and "hidden space" (minor 1).

### Minor findings

1. Fixed with gap 4.
2. Fixed: "inputs (given)", and the prose says "the given data".
3. Fixed: the §5 environment sentence and the closing paragraph say the programmes also printed identical output on older releases (confirmed here: Python 3.12.8, NumPy 2.4.4, scikit-learn 1.7.2, SciPy 1.16.2, torch 2.6.0 — `perceptron_trace.py`, `neuron_core.py`, `compare_activations.py`, `swiglu_block.py` byte-identical; `activation-mechanisms.py` identical except the ELU line, which the page now states).
4. Not changed: KaTeX displays and code blocks scroll inside their own boxes (shared reader styling; the topic's `.katex-display` rule is unchanged). This needs a shared change, not a topic one.
5. No change needed.

### Still open

- The reviewers' HTML `arrowtext` checker reports wires through the readout text under the two circuit figures; these strokes belong to the hidden narrow (or wide) circuit variant (`display: none` on its svg, which that checker does not test). The SVG checkers that test only visible drawings (`labelcheck-fill`, the t-SNE checker, the grid sweep) report 0 issues on both circuits at every width and state.

- KaTeX display and code-block sideways scrolling (minor 4) is a shared-styling follow-up.
- `activation-mechanisms.py` keeps its docstring and comment wording ("preserving input shape", "the earlier NumPy perceptron"): plain subject uses in a programme whose shown output is from a newer stack; editing it would break its pinned provenance.


## Closure

Closure review, 2026-12-03, independent of the fixer. Verdict: **not accepted — 2 material and 4 minor defects remain** (listed at the end). Everything else in the Corrections section was confirmed.

Build checked: `dist-review94` on http://localhost:4796 (build started 06:22:13; every topic source, `PerceptronCanvas.jsx`, the lesson-labs files, CSS and `public/learn-assets/perceptrons/` are older, newest 03:48; the files changed after 06:22 belong to other topics and are not imported here). Edge with a real 32 px default font (html computed 32px) at 390 × 844, 768 × 1024 and 1280 × 900, plus a circuit breakpoint sweep from 360 to 1280. Evidence: `scratchpad/closure/dl01/` (`page-*.out/json`, `sweep-*.out/json` and `sweep-*-texts.txt`, `trace-390-texts.txt`, `ctrl-*.out/json`, `bp.out`, `bp2.out`, `geom-*.json`, `programmes.out`, `run/`, `shots/`).

### Confirmed

- **Practice 3** (Python, exact fractions): h₂ = ReLU(s − 0.5) gives 0, 0.5, 1.5, 2.5; s = 1 needs v = 0, s = 2 needs −4/3, s = 3 needs −6/5. The solution is right. **Investigation D** has two inputs (s ∈ {0, 1, 2}), range sliders only (no typed input), hidden bias −2/−1/0 in whole units and v from −4 to 2 in quarters. Every q and residual is a multiple of 1/4, so −4/3, −6/5 and the shifted ramp cannot be reached. D's new hint (bias 0: v = 0 and v = −1) was recomputed.
- **Practice 9** (the lesson's rule: zero start, step 1, update on margin ≤ 0, order 10, 01, 11, 00): epoch 1 (1, 0, 1), (1, −1, 0), (0, −2, −1), (0, −2, −1) with 3 updates; then 2, 2 and 2 updates; epoch 5 has none; it stops at (2, −3, −1) with scores −1, −4, 1, −2. **Investigation C** offers only AND/OR/XOR in the fixed order 00, 01, 10, 11. Walking every step of all three tasks (111 states) printed none of the solution's coefficient vectors. "(1, 0, 1)" appears only as the augmented input of corner 10.
- **Leak check (my own, `leak.py`):** I collected the text of every reachable lab state (4,361 states from the grid sweep plus the 111-state Investigation C walk) and the lesson body without the practice section, then scanned them for the answers and setup phrases of all ten practices. Practices 2–10 are clean. Practice 1 leaks (material 1 below).
- **Programmes** (Python 3.12.8, NumPy 2.4.4, torch 2.6.0+cu124, scikit-learn 1.7.2, SciPy 1.16.2), extracted from the source data modules and the public asset: `perceptron_trace.py`, `neuron_core.py`, `compare_activations.py` and `swiglu_block.py` reproduce their shown output byte for byte (after CRLF normalisation). `activation-mechanisms.py` differs only in `elu value_max_error 5.551e-17` against the shown `0.000e+00`, exactly as the page states. The data file's SHA-256 and size match `data-provenance.md`. The split gives 28/12 per class, and the first training image is source ID 26, a 5. The thumbnail's 64 fills equal round(count × 255/16) of that CSV row.
- **New drawings, values:**
  - Batch dot product: 2 × 1.5 = 3, (−1) × (−2) = 2, 3 + 2 + (−1) = 4 → Z(1, 1). The other cells (−2.5, −7, 3.5) are correct.
  - Nudge numbers: 0.5025 and 0.249998 against 0.25; 0.993307 → 0.993373 and 0.006615 against 0.006648.
  - Nudge geometry: the window is 0.022 wide with equal axis units (58 px per 0.01). The drawn rises are 58 px (ReLU), 14.5 px (sigmoid at 0) and 0.38 px ("no visible rise"). The step's jump sits at z = 0, and the arrow leaves the window ("rises to 1").
  - Hidden-space mapping: 00 → (0, 0), 01 and 10 → (1, 0) (they merge), 11 → (2, 1). The line q = 0.5 matches h₂ = (h₁ − 0.5)/2 at both drawn ends, with the amber side q > 0.5.
  - Investigation D: the ticks run −6 to 6, which covers |q| ≤ 6 at every state. The target ring, q dot and residual bar match the readout.
  - Training-step widths: 256/128/40 px = 4 px per feature for 64, 32 and 10. W₁ and W₂ heights are 128 and 40 px (32 and 10 rows at the same scale). The softmax strip has 10 cells with 5 outlined.
- **Digit loss plot:** the end labels are fanned with leaders and follow the end values in order for seeds 1, 2 and 3 (seed 2: …ReLU, GELU, SiLU, Leaky ReLU; seed 3: …Leaky ReLU, GELU, SiLU). There is no overlap or label outside the plot at any seed or width.
- **Rendering:**
  - Page overflow is 0 at all three widths, with no drawing, table or section wider than the viewport. Only KaTeX displays and code blocks scroll (shared follow-up, minor 4).
  - All six tables fit. At 390, five become `pn-cards` and the one that fits stays a 350 px table.
  - Every visible SVG passed `labelcheck-fill` (35 SVGs per width, 0 issues). The smallest SVG text is 14.58 px at 390, 13.19 at 768 and 14.5 at 1280. No HTML text in figures is below 12 px, and no text is clipped.
  - Full grid sweeps found 0 issues and 0 console or page errors at 390/768/1280: anatomy 1,025 states, B 396, D 75, activation lab 2,552, pixel lab 340, wiring 8, digits 10, comparison 15, plus the C walk.
  - Per-control measure: 64 controls, none more than one screen from the drawing it changes at 390 (largest 835 px, the wiring "identity" button, against an 844 px screen) or at 1280. The controls that change no drawing are already-pressed buttons or are by design (A's bias and E's weight change only the readout, B's c leaves the line where it is, and "compare with" changes the table below it).
- **Hidden circuit wires:** checked with a visible-only arrowtext variant (strokes in an SVG with no client rects are counted, not tested). The only hits are the 4 and 6 strokes of the `display: none` variants. Both visible variants have 0 wire-through-text and 0 label issues at 360–666 (compact) and 667–1280 (wide), in every anatomy slider state and every wiring button. The switch is at viewport 667 (container 600 px). See minor 3 for text size there.
- **Text:**
  - `find-jsx-comma-text.mjs`: no hits.
  - JSX line-break and adjacency run-on scans of the topic and all eight Perceptron/Neuron JSX files: none.
  - Control bytes: 0 in every topic file, CSS, data module and asset. The rendered U+200B characters are KaTeX's own subscript struts.
  - No raw `_`/`^`/TeX outside code. The only "undefined" is prose about the step's derivative. There are no internal IDs.
  - Revision words: none in rendered text, `data-provenance.md` or the resources. Remaining hits are plain uses: "historical UCI test partition", "projected scores", "logged at updates", "fixed protocol". `activation-mechanisms.py` keeps "the earlier NumPy perceptron" in a comment, a reference to §2's programme, not a revision word.
  - All practice solutions were opened and read.
  - Corrections minors 1–3 are fixed. Minor 4 is the shared follow-up.

### Remaining defects

Material:
1. **Practice 1's answer is reachable in Investigation B** (this predates the fix; the original review and `practice-leak-check.mjs`, which covers only practices 3 and 9, both missed it). At x₂ = 2, c = 3 the lab prints "Score z … = −6, … hard output is 0 … signed distance … stays −0.8 … sigmoid moved from 0.119203 to 0.002473". That is practice 1's rescaling result with the same factor 3: score −2 → −6, the hard output and distance unchanged, and its exact sigmoid pair 0.1192 → 0.00247. Required fix: use a factor the lab cannot reach in practice 1 (c ≤ 3 there), for example multiply w and b by 5 (score −10, length 5√5, sigmoid ≈ 4.54 × 10⁻⁵), and recompute the solution.
2. **Hidden-space labels are detached from their marks** (`#neuron-hidden-space`; `shots/z1280-neuron-hidden-space-1.png`, `shots/w768-11-neuron-hidden-space.png`).
   - Input space: at every width, "00 → 0" (and "10 → 1" at 768/1280) sits below the x-axis, across the axis line from its point, where it reads as a tick label.
   - Hidden space: at 768 and 1280, "00 → 0" sits about midway between the 00 ring and the "01, 10" dot (≈ 88 vs 91 CSS px at 1280).
   - Required fix: place each corner label directly beside its own mark (on the plot side of the axis), with a leader if the arrows block it.

Minor:
1. **Training-step tensors** (`#neuron-training-loop`): the batch axis is silently compressed. 280 rows are drawn 115 px tall while W₁'s 32 rows are 128 px, so W₁ looks taller than X. The outlined "row 1" sits mid-block (y 55 of 115) in X, H and the logits. Required fix: mark the batch axis as compressed (break mark or a note in the caption) and draw row 1 at the top.
2. **Nudge panels** (`#neuron-nudge-slope`): the dashed tangent is drawn before the solid curve. In five of the six panels it lies entirely under the curve and cannot be seen, although the caption says "the white dashed line is the tangent with the exact slope". Required fix: draw the tangent on top (or extend it past the window), or say in the caption that it coincides with the curve at this magnification except at the jump.
3. **Anatomy circuit at the switch width:** the wide variant shows from container 600 px, and labels there are 11.45–11.99 px ("b = −6", "1 if z > 0", "inputs (given)", "output") for viewports 667–699 with the 32 px font. Wires are clean. Required fix: move the container breakpoint to about 630 px, or floor the label size at 12 px.
4. **Environment sentence** under `activation-mechanisms.py`: "On an older stack (NumPy 2.4.4, …)". NumPy 2.4.4 is newer than the stated 2.3.5; only Python, SciPy, PyTorch and scikit-learn are older. Required fix: "On another stack (…)". The rest of the environment wording is accurate and the output is unedited.

## Corrections (closure round 2)

Fixer pass, 2026-12-03. Rebuilt to `dist-fix-dl01` on port 7058 and checked on direct loads with a real 32 px default font. Evidence: `fix-results.json` (key `closureRound2`) and the `fix-r2-*.png` screenshots in this folder.

Material:
1. **Practice 1 leak — fixed.** Practice 1 now rescales w and b by 10, which Investigation B cannot reach (c ≤ 3; the lowest score B can print is −18 and the longest weight vector 7.5). Recomputed solution: score −2 → −20, length √5 → 10√5 ≈ 22.36, distance −0.8944 and the hard output unchanged, sigmoid 0.1192 → about 2.1 × 10⁻⁹. `practice-leak-check.mjs` now covers every practice: it recomputes practices 1, 3 and 9, checks that B's reachable scores, lengths and sigmoids cannot produce practice 1's answer, and scans the body outside the practice section, every drawing and lab file of the topic, the downloadable programme and the provenance note for distinctive answers and setups of all ten practices. Result: no leak.
2. **Hidden-space labels — fixed.** Every corner label is now placed beside its own mark, bounded to its own plot (input labels inside the input square, hidden labels inside the hidden plane, so none sits across an axis). Where an arrow blocks the spot right beside a mark, the label takes the nearest free spot and a thin grey leader joins it to its mark (input "00 → 0" and "11 → 0" at 768/1280). Screenshots: `fix-r2-hidden-space-768-32px.png`, `fix-r2-hidden-space-1280-32px.png`.

Minor:
1. **Training-step tensors:** the outlined "row 1" now sits at the top of X, H and the logits. The caption says the batch tensors are drawn shortened (their 280 rows would be almost nine times taller than W₁'s 32), while W₁ and W₂ are to scale in both directions.
2. **Nudge panels:** the dashed tangent is now drawn on top of the curve, and the caption says it lies along the smooth curves at this magnification.
3. **Anatomy circuit switch width:** the circuit container breakpoint moved from 600 to 640 px. A viewport sweep from 360 to 1280 in steps of 10 (every visible topic SVG gets the fill-aware label check, which includes the 12 px floor) has 0 issues and 0 overflow at all 93 widths.
4. **Environment sentence:** now "On another stack (NumPy 2.4.4, …)".

Also found and fixed while sweeping widths: the §7 fraction rows (`#neuron-smooth-gate`) overflowed the page by 13–70 px at viewports of about 530–670 px. A 12 rem minimum column was the cause; the rows now stack below 44 rem of figure width, with true minus signs in "× −1". Direct-load probe: page scrollWidth equals the viewport at 390, 500, 600, 660, 768 and 1280.

Rules appended to the brief:
- Side-effect CSS: the lesson no longer imports `MechanismProgram` (whose stylesheet only sets the section margin). Overflow was measured on direct loads of the topic URL.
- Button-driven states: Investigation C has no sliders, and every press count of all three tasks was swept (111 states).
- End labels: the curve labels are clamped to the plot first, then separated (the order in `CurvePlot`).
- Label placement at every state: every slider step × every choice was swept.
- File names: every code block has a learner-facing file name.

Also fixed in this round: the dataset link "Download the 400-image CSV" broke at its hyphen at 390 px; it now uses a non-breaking hyphen.

Checks on the final build (390, 768 and 1280 px unless stated):
- `labelcheck-fill`: 37 SVGs and 384 labels, 0 issues, 0 lab issues. `labelcheck` (t-SNE): 0 issues at 390 and 1280.
- Grid sweep (every slider step × every choice × every press count): 9 labs, 0 issues, 0 page errors at each width (4,094 states each).
- Per-control diff (`ctrldiffg`, drawings, readouts and tables): 64 controls, 0 more than one screen from what they change at 390 and 1280. The 3 that change nothing are the options already selected by default (AND, ReLU, seed 1).
- Drawing-to-control gap (`ctrlgap2`): at most 0.5 screen.
- Clipped text 0; page width equals the viewport; sideways scrollers 0; smallest drawing label 13.2 px (none below 12 px across 72 drawings).
- wordbreak, boxedge and arrowtext: no hits. The arrowtext checker was first changed to skip the anatomy and XOR circuit variants that CSS hides (`display: none`). Before that it sampled their wires at false positions.
- Rendered-text scan: no revision words and no TeX damage. The only hits are file names with underscores, the mathematical "undefined" for the step function's slope at its jump, and run-ons that come from joining SVG and table text in a detached copy of the page.
- `node practice-leak-check.mjs`: no leak. `node scripts/find-jsx-comma-text.mjs` on all changed .jsx files: no hits. The page has no `<select>`.

## Closure recheck (round 2), 2026-12-03

Independent recheck of "Corrections (closure round 2)". Verdict: **accepted. No material defects remain; one minor remains** (listed at the end).

Build checked: `dist-review99` on http://localhost:4794 (build started 20:57:25). Every topic source and asset is older: the newest is `PerceptronFigures.jsx` at 20:39:53, and the files changed after 20:57 belong to other topics. The rendered page carries every round-2 change. Edge with a real 32 px default font (html computed 32px) at 390 × 844, 768 × 1024 and 1280 × 900, a width sweep and direct loads. Evidence: `scratchpad/closure/dl01r2/` (`page-*.out/json`, `sweep-*.out/json`, `sweep-*-texts.txt`, `trace-390-texts.txt`, `ctrl-*.out/json`, `bp3.out.txt`, `hs.json` + `hs.py`, `hs365.cjs` output, `direct.cjs` output, `leak2.py`, `labtexts.txt`, `geom-*.json`, `shots/`).

### Confirmed

- **Practice 1:** recomputed with Python. The score is 2 − 3 − 1 = −2 (output 0) and the distance −2/√5 ≈ −0.8944. With factor 10 the score is −20 and the length 10√5 ≈ 22.3607, so the distance is unchanged, and the sigmoid goes from 0.119203 to 2.06 × 10⁻⁹ ("about 2.1 × 10⁻⁹"). Investigation B (x₂ from −4 to 4, c from 0.25 to 3, sliders only) can reach a lowest score of −18 and a longest ‖w‖ of 7.5. Across all 396 B states, no readout shows "= −20," a length of 22.36, 10√5 or any 10⁻⁹ value.
- **Leak check (my own `leak2.py`; practice 1 tokens extended to the new answer and setup, other practices widened):**
  - Sources scanned: the rendered body without the practice section, every SVG label and aria text, all 13,000+ grid-sweep lab states at the three widths, the 111-state Investigation C walk, the topic source outside the practice section, all seven lab/figure JSX files, the seven data modules, `activation-mechanisms.py` and `data-provenance.md`.
  - Result: no leaks. The remaining hits are coincidences or general content:
    - B's partial products (w₂x₂ = −20, −10);
    - sigmoid(−2) = 0.1192, a §4 fact;
    - activation-lab values such as z = −1.2;
    - the augmented corner (1, 0, 1).
  - `parseNumeric`'s "such as −1 or −4/3" message in `perceptron-models.js` is imported only by a Gaussian-mixture lesson, so it is unreachable here.
- **`#neuron-hidden-space`:** measured label boxes against marks, strokes and computed marker triangles (`hs.py`). Every label is in its own plot and has no overlap with another label (closest 5.5 px at 390, 9.3 px at 768/1280). No arrow or axis stroke passes through text. Labels are 14.6 px at 390 and 23.0 px at 768/1280.
  - Hidden plane: "00 → 0" is now nearest its own ring (12.9 px against 66.5 px to the "01, 10" dot at 1280), fixing the earlier midpoint placement.
  - Input square: "00 → 0" (all widths), "11 → 0" and "10 → 1" (390) use thin leaders, because the 01 arrow blocks the spot beside the 00 ring. The input "00 → 0" box is still closer to the 10 dot (23.7 against 35.7 px at 1280; 11.2 against 22.5 at 390), and its leader crosses the 01 arrow. The leader makes the link explicit, so I accept this under the "leader where an arrow blocks" rule.
  - The fill-aware checker flags the hidden x-axis tick marks against the tick labels "0/1/2" at viewport widths 363–369 only. This is a false positive: the 5 px ticks end in the labels' ascent space, as the 2× crop `shots/crop-365-ticks.png` shows.
- **Training-step figure:** at 1280, X, H and the logits are 115.2 px tall, and their row-1 outline is at the top (8 px inset). At 4 px per unit, W₁ is 256 × 128 (64 × 32) and W₂ 128 × 40, so both are to scale in both directions, as are b₁ (128 tall) and b₂ (40 tall). At 390 the same holds at 3.256 px per unit. The caption's shortening statement is true: 280/32 = 8.75, "almost nine times".
- **Nudge panels:** the dashed tangent path follows the curve path in all six SVGs, so it draws on top. It is visible along ReLU and both sigmoid curves (`shots/nudge-1280-grid.png`). The caption matches.
- **Anatomy and wiring circuits** (`bp3.cjs`, 360–1280 in 5 px steps plus every px from 630 to 700, 241 widths):
  - Exactly one variant is shown; the other computes `display: none`.
  - The wrapper adds no height beyond the visible SVG, so the hidden variant takes no layout space.
  - The switch is between viewports 711 and 715 (640 px container).
  - Page overflow is 0, nothing is wider than the viewport and figures do not scroll.
  - The smallest SVG label is 12.28 px (wide variant at 715).
  - The visible-only arrowtext finds no wire through text.
  - Grid sweeps cover anatomy (1,025 states each width) and wiring.
- **Wording and overflow:**
  - "On another stack (NumPy 2.4.4, SciPy 1.16.2, PyTorch 2.6.0, scikit-learn 1.7.2)" is accurate against the stated 2.3.5/1.18.1/2.14.0/1.9.1.
  - On direct loads at 390, 500, 530, 560, 600, 630, 660, 670, 700, 768 and 1280, page overflow is 0, nothing in `#neuron-smooth-gate` extends past the figure, and no non-code/KaTeX box scrolls. "× −1" uses U+2212.
  - The CSV link reads "400‑image" with U+2011.
- **Ledger proposal:** `ledger-row-proposal.json` has revision 9 with 23 `content.files`, and 8 previous revisions. The raw-byte SHA-256 of all 23 files matches the current files on disk.
- **Regressions:**
  - Page: overflow is 0 at all three widths on direct loads. All 35 visible SVGs pass labelcheck-fill with 0 issues at each width. There is no small HTML text in figures, no clipped text, no wider element and no console or page errors. Only KaTeX displays and `pre` blocks scroll (the shared follow-up).
  - Grid sweeps (every slider step × choice × press count): 9 labs, 0 issues and 0 errors at 390/768/1280. The Investigation C walk (111 states) has 0 issues.
  - Per-control check: 64 controls, none more than one screen from what they change (largest 835 px at 390, 391 px at 1280).
    - The 15 "no drawing changed" controls are the same set as in round 1.
    - Each changes only its readout, table or button grid, or is an already-pressed default.
  - Text:
    - `find-jsx-comma-text.mjs` on all eight topic JSX files: no hits.
    - JSX line-break and adjacency run-on scans: none.
    - Control bytes: none in sources, CSS, data or assets.
    - Rendered U+200B are KaTeX struts.
    - No raw TeX, `^` or internal IDs.
    - The only "undefined" is the step-slope prose.
    - Revision-word hits are plain uses ("historical UCI test partition", "projected scores", "logged at updates", "fixed").
  - All ten practice solutions were opened and read.

### Remaining (minor, does not block closure)

1. **`#neuron-hidden-space`, hidden plane, "00 → 0":** the label is placed hard against the arrowhead entering the 00 ring. At 390 the arrowhead's upper-right corner touches the halo of the first "0" (0 px clearance; triangle corner (86.9, 380.0) against ink box x ≥ 86.0, y ≤ 381.5; `shots/crop-390-hidden00.png`). At 768/1280 the gap is 3.8 px. Required fix: move the label right or up by about 4–6 px, so that it has at least 4 px clearance from the arrowhead at every width.

## Coordinator follow-up (2026-12-03)

The round-2 closure recheck accepted the topic, with one minor defect. In `#neuron-hidden-space`, the hidden-plane "00 → 0" label touched the arrowhead entering the 00 ring at 390 px.

- **Cause.** The label placer treated each arrow as a 1.6-unit polyline and did not account for the wider marker head (7 stroke widths, about 11 px long).
- **Fix.** In `src/learn/components/lesson-labs/PerceptronBeginnerFigures.jsx`, `HiddenSpaceFigure` now reserves a box for each arrowhead. The box has half-size 10 px and is centred 6 px back from the tip along the shaft, so labels keep at least about 4 px of clearance from the head.
- **Verification.** To be confirmed on the next coordinator build: the arrowhead-to-label clearance at 390, 768 and 1280, and that every label still sits in its own plot.

**Coordinator follow-up verified (2026-12-03).** Checked on dist-review104 (build started 22:17:44, after the 22:15 edit) on port 4794. I used Edge with a 32 px default font, and the reviewer's hs.cjs and hs.py were re-run.

| Width | Hidden-plane "00 → 0" to arrowhead (before) | After |
|---|---|---|
| 390 | 0 px | 10.1 px |
| 768 | 3.8 px | 11.0 px |
| 1280 | 3.8 px | 11.0 px |

- Every corner label still sits inside its own plot.
- The smallest label-to-label gap is 5.2 px (390) and 9.3 px (768/1280).
- No label is under 12 px.
- The only zero distances are each label's own leader.
- Evidence is in the coordinator scratch `coord/dl01fix/`: hs.json and shots/hs-{390,768,1280}.png.
