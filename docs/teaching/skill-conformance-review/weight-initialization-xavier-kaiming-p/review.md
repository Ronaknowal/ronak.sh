# Weight Initialization: Xavier, Kaiming, Orthogonal Methods & μP — skill-conformance review

Reviewed: 2026-12-03, source as of commit 3f426dcd plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed (all unmodified since 2026-10-04):
- `src/learn/data/topics/weight-initialization-xavier-kaiming-p.jsx` (2026-10-04 19:09);
- `src/learn/components/lesson-labs/` `WeightInitializationLabs.jsx` (10-04 14:23), `InitializationBuildupFigures.jsx` (10-04 14:19), `InitializationUpdateIntuition.jsx`, `LessonFlow.jsx` (10-03), `NeuralLessonElements.jsx` (09-24), `LessonElements.jsx` (11-27);
- `src/learn/data/weight-initialization-models.js`, `weight-initialization-measurements.json`; `public/learn-assets/weight-initialization-xavier-kaiming-p/` (`initialization-experiments.py`, `initialization_library_bridge.py`, `calculated-inputs.json`, `native-verification.json`, `data-provenance.md`, `digits-400.csv`; 09-24).

Build checked: `dist-review11` on http://localhost:4798. `index.html` is dated 2026-11-28 13:04; every topic source is older, so the rendered page is current and the source was judged as rendered.

Ledger: revision 6, content and implementation complete 2026-10-04; record `docs/teaching/deep-learning-beginner/weight-initialization-xavier-kaiming-p/reading-flow-revision.md`, with `reading-flow-review.md` and its "Closure confirmation" ("all findings are closed or reasonably declined"). `nextAction`: implemented, reviewed, integrated. `scope.json`: "current-but-pre-skill-update". **No unfinished plan or redesign.** The record's "Remaining" item ("SVG diagram labels do not grow with 200% root text") is still true and is now a narrow-bar failure (finding 1). The source header says "Do not regenerate from the revision-3 packet"; that is an engineering note, not a pending plan.

Classification: **targeted fixes, not a reading-flow rework.** This lesson does draw its objects: the 4×4 layer with weights on the wires and its W table, the backward pass on the same layer, the fan-in/fan-out layer, the histogram of 1,000 draws, the half-mass picture, the ellipse, the singular-value histogram, the ReLU Jacobian, the symmetry network, the width matrices to scale and the Adam unit. The problems are the size of the SVG text at 390 px, lines over labels, wide tables, practice leaks and process words, plus three smaller text-only figures.

Programme reruns (Python 3.12.8, NumPy 2.4.4, scikit-learn 1.7.2, torch 2.6.0+cu124; `mup` is not installed and was not installed; the page names Python 3.12, PyTorch 2.14.0+cpu, NumPy 2.3.5, scikit-learn 1.9.1, mup 1.0.0):
- `initialization-experiments.py`: runs (66 s). The 18 digit-fit rows and all six width/parametrization rows reproduce the page exactly, except **seed-1 orthogonal**: here 0.000297 / 0.125071 / 117 against the page's 0.000298 / 0.124550 / 117 (QR across torch versions; the page warns that "Reproduction in another version can differ slightly"). The written `calculated-inputs.json` differs from the published one from its version header on; not compared field by field.
- `initialization_library_bridge.py` (no `--mup`): runs; prints `orthogonal rectangular Gram contracts passed`. The `--mup` branch cannot run here (no `mup`).
- Inline `nn.init` example: prints `torch.Size([2, 3])`, matching its comment. Inline `orthogonal_matrix`: a 3×7 draw with gain 0.5 has `Q @ Q.T = 0.25 I₃` and `Q.T @ Q` of rank 3, matching the changed-case solution.
- No programme output is displayed on the page; the linked "Execution checks and environment" (`native-verification.json`) quotes a `stdout` that includes the `--mup` lines, consistent with the bridge's code. No hand-written output was found.

Evidence: `scratchpad/review/dl0407/init/` (`cap/` screenshots and `report.json` at 1280/390/768 with a real 32 px default font, html font-size 32px; `scan.json`, `runall.out`, `minfont.txt`, `labelcheck-*.txt`), `scratchpad/review/dl0407/run/init/`, `scratchpad/review/dl0407/recompute.out`. Screenshots in this folder: `layer-weight-labels-on-crossing-wires-1280-32px.png`, `symmetry-labels-clipped-overlapping-1280-32px.png`.

## Material findings

1. [E] **SVG labels fall below 12 px at 390 px with 32 px text.** `minfont.txt` at 390: layer anatomy 27 of 57 labels below 12 px (min 8.6 px "ReLU off", weights 9.3 px), scale figure 23/29, many-draws histogram 12/13 (10.1 px), backward figure 27/30 (9.3 px), signal lab 20/26 (9.6 px axis ticks such as "10⁻⁵¹"), moments lab 8/44, half-mass 7/7, ellipse 7/7 (9.1 px), spectrum 17/17, Jacobian 6/6 (8.7 px), symmetry network 15/25, training-curve lab 11/18, width matrices 6/12 (8.9 px), Adam unit 15/16, coordinate check 10/14, truncation 5/6. Fix: narrow recompositions (fewer, larger labels; stacked panels; fixed-px label sizes on a narrow viewBox) so every drawing label is ≥ 12 CSS px at 390.
2. [E] **Lines through labels and clipped labels in the core drawings.** Layer anatomy/scale/backward: the amber weight labels sit on crossing wires ("0.1", "−0.225", "0.545", "−0.005", "−0.46", "0.425" are crossed by other `init-edge` lines at all widths; `layer-weight-labels-on-crossing-wires-1280-32px.png`). Symmetry network: the top gradient labels "∂L/∂w₁ = −0.2542" and "∂L/∂v₁ = −0.174" are cut off at the top of the SVG and the lower labels run into the tanh circles (`symmetry-labels-clipped-overlapping-1280-32px.png`; `labelcheck` "tanh | 0.197", "out | 0.118"). Ellipse figure: "radius 1" and "1.378"/"0.316" sit on the circle, axis and ellipse lines; geometry lab: "after M" sits on the ellipse; signal lab: the end labels "std 0.01" and "Kaiming" overlap; histogram: tick labels "A" and "B" touch. Fix: place weight labels at a fixed fraction along each highlighted wire with a dark halo and stagger them so no other wire crosses the text box; give the symmetry SVG top margin and put gradient labels outside the circles; move ellipse labels outside the shapes with leader lines.
3. [E] **Tables scroll sideways.** At 390, eleven tables scroll (W matrix 425/350, seed-1 q table 503/350, probe-prediction table 700/350, prediction÷measurement 400/350, recipes 360/350, digit fits 400/350, correlated-update table 420/350, Adam width table 500/350, μP conventions 360/350, width × rate table 500/350, initial-logit table 400/350); at 768 the probe-prediction table (700/691) still scrolls. Fix: narrow layouts (transpose to label: value cards, or split columns into two short tables).
4. [D] **Practice answers are printed or reachable.**
   - **Practice 1** (200 → 50 ReLU layer, Xavier forward/backward factors): §3's worked example 100 → 25 has the same 4 : 1 ratio and prints "forward factor 1.6 … backward factor 0.4" — the second half of the answer verbatim.
   - **Practice 3** (diagonal matrix, smaller singular value 0.2, five repetitions): the geometry lab reaches weaker gain squared 0.04 (on its 0.0025 grid) and 5 layers and prints "stretches horizontally by 1.4 … vertical input … has length 0.00032".
   - **Practice 4** (distinct tanh units, zero outgoing weights; all-zero ReLU network): §6 and the symmetry lab's "distinct, zero head" state give it in full ("the first incoming gradients are zero, but the outgoing gradients are −0.09967 and −0.29131 … open a later gradient route"; "An all-zero hidden ReLU network … PyTorch's ReLU derivative at zero is zero").
   - **Practice 5** (μP width 256): the width-recipe lab reaches n = 256 and prints m = 8, the hidden divisor, the readout divisor and raw readout std 0.1768; the prose even says "for example to check practice 5, choose a width here". The in-body "Implement a changed case" (width 160) is likewise reachable.
   - Fix: practice 1 with a 1 : 3 aspect ratio (e.g. 64 → 192) and leaky ReLU; practice 3 with a non-diagonal 2×2 (rotation × diagonal) so the lab's diagonal readout does not apply; practice 4 with a sigmoid hidden layer and zero *incoming* weights; practice 5 with a width the lab cannot reach (e.g. 1,024, or cap the lab at 128) and a different base rate; drop "to check practice 5" and cap or change the lab so the width-160 exercise is not a readout.
5. [B] **Revision and author words attached to programmes, runs, files, outputs and resources.** "The prepared outputs were executed with Python 3.12 …"; "record your change as a new experiment rather than replacing the prepared observations. … this packet does not provide a final test estimate"; "The supplied comparison uses widths 32 and 96 … The executed run …"; "Executed environment and comparison record"; "Complete measured record"; "In our conversion fixture"; "Training curves come from saved runs"; lab notes "Recorded float64 runs from the lesson's program, read from saved files", "Markers are recorded checkpoints … the path between them was not recorded", "Recorded seed-1 runs"; lab title "one recorded digit fit"; resources "The page and its derivation were read; its demos were not rerun here", "Identified from its official listing and description; not watched for this revision"; "Matrix Calculus owns the full treatment". Linked files: `native-verification.json` ("equals the conserved packet exactly; producer and data bytes unchanged", "Initial22September implementation ran that full producer"), `data-provenance.md` ("The manuscript's tiny standalone `nn.init` example", "fixture-only calculation was rerun"); the programme names its checks `exact_fixtures`. Fix: describe the subject and the content ("Results after 300 updates", "Checkpoints at updates 0, 1, 10, 100, 300"), remove reviewer/author notes from resource descriptions, and rewrite or unlink the two JSON/MD records in learner terms.

## Diagram and illustration gaps

1. **Correlated versus independent update** (`CorrelatedUpdateFigure`, μP's key idea) — currently a two-column text grid ("Term 1 … Gradient = −xᵢ … Δwᵢxᵢ = +0.01"). Proposed drawing: one output unit with four ±1 inputs (cyan, signs marked), amber weight changes drawn as arrows whose sign matches each input, and the four contributions Δwᵢxᵢ drawn as equal positive bars stacking to Δz = 4η; beside it the independent case with bars of random sign partly cancelling to ≈ 2η.
2. **Twenty-layer probe** (`StackChainFigure`) — currently five text boxes ("layer 1 · 64 × 64 W, ReLU", "… layers 3–19"). Proposed drawing: twenty thin layer slabs left to right with the pooled mean square drawn as a bar height above each slab for the three scales (fading, steady, exploding), the cotangent c at the end and an orange dashed backward arrow; this is the picture the probe tables summarize.
3. **Orthogonal construction** (`OrthogonalStepsFigure`) — currently four text boxes. Proposed drawing: a tall Gaussian matrix block → Q (tall, columns drawn as orthonormal arrows in a 2-D/3-D inset) and R (upper triangle with its diagonal signs marked) → sign-fixed Q → gain-scaled Q, plus the wide case as a transpose arrow.

## Minor findings

1. [C] The truncation figure shows the standard normal and the kept interval but not the resulting truncated density (taller inside ±2σ, zero outside); add the renormalized curve so "redrawn, not clipped" is visible.
2. [C] The digit specimens render very large at 1280 (each 8×8 image fills a third of the column); cap their size.
3. [B] The Jacobian figure's "horizontal → 0" label is orange, the colour the vocabulary reserves for backward flow (noted in the 2026-10-04 closure and still present).
4. [B] The Microsoft repository note ("marked archived on 21 September 2026") and the mup 1.0.0 claims could not be checked here (no mup installed, no network check made); keep them dated.

## Verified clean

- Freshness: all sources older than `dist-review11`; html 32px at all widths; no page overflow; no console errors; no raw `_`/`^`/TeX or undefined/NaN (the one "null" hit is "the null case" in prose).
- `node scripts/find-jsx-comma-text.mjs` on the topic and its five lab/figure files: no findings; run-on scan: only JSX-prop false positives.
- Lab controls sit within one screen of their drawings at 390 and 1280 except the width-recipe lab, which has no drawing (`scan.json`: 3 controls).
- Recomputed with Python -B: h₁ = −0.6535 and input mean square 1.1225 (Σx² = 4.49); backward x₁ gradient −0.878; moments (2.5 → 1.25, mean 0.75, variance 0.6875; 3.5 → 3.25); Xavier 100/25 (0.016, 0.1265, 0.2191, 1.6, 0.4); ellipse gains 1.378/0.316; per-layer factors 0.0032 and 8; symmetry gradients −0.25417, (−0.26218, −0.24234), zero-head outgoing (−0.09967, −0.29131); truncated std 0.01759; Fixup 0.25 and 0.5; practice 7 (0.32¹⁰ = 1.13 × 10⁻⁵, 1.28¹⁰ = 11.8); practice 1, 2, 3, 5, 8 arithmetic; seed ranges (Kaiming 116–117, orthogonal 116–118, Xavier 113–117) from the rerun.

## Corrections

Fixer, 2026-12-03. Targeted fixes; the lesson's structure, sections, anchors, programmes and recorded data are kept. Every drawing is now laid out in CSS pixels at its measured width by new topic primitives (`src/learn/components/lesson-labs/weight-initialization/WiShared.jsx`, `wi-reader.css`, modelled on `tensor-reading-flow/` and `training-acceleration/`): labels are 13 px or more (up to ¾ of the reader's font) with a dark halo, nothing is scaled down with an SVG viewBox, and wide two-panel figures stack below about 34 label-heights of width.

### Material findings

1. **SVG labels below 12 px (E).** All 17 drawings were redrawn on the measured-width canvas: layer drawing (anatomy/scale/backward), weight grid, many-draws histogram, twenty-layer chain, half-mass, fan-in/out, ellipse, Jacobian, orthogonal construction, symmetry network, the three line charts (signal, training, coordinate check), moments panels, geometry lab, spectrum, width matrices, Adam unit, correlated update, truncation. `minfont.txt`: 0 labels under 12 px in every figure and lab at 390, 768 and 1280 with a real 32 px default font (smallest 14.6 px at 390).
2. **Lines through labels, clipped labels (E).** Weight labels now sit on their own wire at a fixed fraction (0.3 of the way for fan-in, 0.7 for fan-out) and every wire, lit or not, is broken around every weight label box (`gapSegments`), so no line runs through a number. Node names and values are spaced so they never touch; the symmetry network has a label band above and below with the weight and gradient labels outside the circles, and its wires run between circle edges. Ellipse labels sit outside the shapes (right of the radius tip, above the vertical tip); geometry-lab labels are placed by a collision search against the circle, ellipse, axes and vectors; plot end labels are spread apart; histogram draw marks A/B/C stagger onto two rows; mean/median labels are on separate rows beside their own lines. `labelcheck` (stroke-through-label, overlap, outside, size, literal words) across default, every choice and slider extremes: see the checks at the end.
3. **Tables scroll sideways (E).** Every table now uses the topic `Table` (cells wrap, then each row becomes a labelled card when the table still does not fit): the three topic tables in the body, probe prediction, prediction÷measurement, recipes, digit fits, μP conventions, width × rate, Adam width, initial logits, truncation, precision and the correlated-update table. The W matrix is now a drawn value grid (amber positive, blue negative, every cell numbered, traced row outlined). No table scrolls at 390, 768 or 1280 (`wide-390.txt`: page width 390; only the three code blocks scroll).
4. **Practice answers printed or reachable (D).**
   - Practice 1 is now a leaky-ReLU (slope 0.1) layer from 50 to 130 units: Kaiming std 0.1990, bound 0.3447; Xavier factors 5/9 ≈ 0.5556 forward and 13/9 ≈ 1.444 backward; fan-out alternative 0.01523. The §3 worked example (100 → 25, 1.6/0.4) no longer gives any part of it.
   - Practice 3 is now the symmetric, non-diagonal M = [[0.352, 0.936], [0.936, 0.352]] (gains 1.288 and 0.584 along the diagonals, 0.584¹⁰ ≈ 0.00461, 1.288¹⁰ ≈ 12.56, ten applications). The geometry lab's slider grid is now 0.01–1 in steps of 0.01 and its depth stops at 8, so neither 0.584² nor ten repetitions is reachable; its length readout uses significant figures so tiny lengths never print as 0.
   - Practice 4 is now sigmoid units with zero incoming weights, distinct outgoing weights 0.5 and −0.3, x = 3, target 2: outgoing gradients −0.95 each, incoming −0.7125 and +0.4275; the equal-outgoing variant stays symmetric. The §6 zero-head discussion and the symmetry lab (tanh, zero outgoing weights) do not answer it.
   - Practice 5 is now width 384 with base rate 0.006 (m = 12, hidden rate 0.0005, divisor 12). The width-recipe lab is capped at 32–128, the widths the experiment trains, so neither 384 nor the in-body width-160 exercise is a readout; "to check practice 5" is gone.
   - `docs/teaching/skill-conformance-review/weight-initialization-xavier-kaiming-p/leak-check.cjs` drives every lab through every choice combination and every slider step (and 30 symmetry steps) and searches every printed quantity plus the body outside the practice section for each answer and setup token: see the checks at the end.
5. **Author/process words (B).** Rewritten: opening note ("Training curves are results of the lesson's program"), programme environment sentence, results link ("All results the program writes (calculated-inputs.json)"), the changed-experiment paragraph ("keep your results beside the ones shown here … this experiment has no held-out test set"), μP comparison ("The comparison uses … Run with PyTorch 2.14.0 (CPU) and mup==1.0.0, it reports agreement …"), lab notes (signal, training, coordinate check), training-lab title, "Matrix Calculus treats it fully", "In this conversion", both resource notes removed, and subject uses of supplied/saved/new/earlier/unchanged/original rephrased. Linked files: `native-verification.json` is generated evidence and is no longer linked from the page (not hand-edited); `data-provenance.md` is rewritten in learner terms (data, split, what the program computes, the environment of the shown results, what is derived). The programme function name `exact_fixtures` and its JSON key `fixtures` are left: the programme cannot be rerun here in its stated environment (orthogonal fits differ under PyTorch 2.6), so its code is not edited.

**Programmes.** `initialization-experiments.py` rerun here (Python 3.12.8, PyTorch 2.6.0+cu124, NumPy 2.4.4, scikit-learn 1.7.2; 81 s): every propagation value, every Gaussian digit fit and every width fit equal the published JSON; the three orthogonal digit fits and the truncation samples differ slightly (seed-1 orthogonal 0.000297 / 0.125071 / 117 vs 0.000298 / 0.124550 / 117). The page now says its numbers come from the PyTorch 2.14.0 (CPU) run and states this difference; the truncation table caption and prose name PyTorch 2.14.0. The bridge without `--mup` prints `orthogonal rectangular Gram contracts passed` (stated on the page); no mup output is invented. Both inline snippets rerun: `torch.Size([2, 3])`; the 2 × 2 QR in the new orthogonal drawing was computed with `torch.linalg.qr` and `numpy.linalg.qr` (identical). Evidence: `scratchpad/fix-dl06/run/` (exp.out, bridge.out).

### Diagram gaps

1. **Correlated vs independent update.** `CorrelatedUpdateFigure` is now two drawn panels: each row is one ±1 input (cyan circle), its Δw (amber) and its contribution Δwᵢxᵢ as a bar that starts where the previous ended; the gradient panel stacks four +0.01 bars to Δz = 0.04, the independent panel (signs +, −, −, −) partly cancels to 0.02 = η√4. The 4/16/64 table follows as a card table.
2. **Twenty-layer probe.** `StackChainFigure` draws the input block, twenty amber layer slabs, the Σ probe score with × c, a forward label and an orange dashed backward arrow, and under the chain three rows of bars, one per scale (s = 0.5, 0.177, 0.01, seed 1), whose heights count powers of ten of q after each layer (8.24 × 10¹⁷, 0.714, 9.06 × 10⁻⁵¹). The walkthrough defines q and then reads the bars.
3. **Orthogonal construction.** `OrthogonalStepsFigure` draws the four steps on one real 2 × 2 Gaussian draw as value grids (A → Q from QR → R with its diagonal outlined, −2.76 negative → Q × sign(Rₖₖ) → × gain √2) and a plane with A's columns (dashed) and the finished perpendicular unit columns q₁, q₂ (amber), q₁ along a₁; the caption states the tall m × n and wide (transpose) cases. A walkthrough paragraph reads it.

### Minor findings

1. Truncation figure now draws the truncated density (normal ÷ 0.9545 inside ±2σ, zero outside) against the dashed normal; prose explains it.
2. Digit specimens capped at min(5rem, 96 px).
3. Jacobian "horizontal → 0" is muted grey, not orange.
4. mup/archive statements kept and dated ("As of 21 September 2026 …", "run with mup==1.0.0"); not rechecked online.

Also: long display equations shrink slightly in narrow columns (they overflowed the page at 390/32 px); every lab has its question as a lead sentence (signal lab and training lab leads rewritten as questions).

### Not changed / open

- `native-verification.json` remains in `public/` unlinked (generated evidence; not hand-edited, not regenerated because mup is unavailable here). The coordinator may delete it if unlinked public evidence is unwanted.
- `scripts/verify-weight-initialization-models.mjs` and `verify-initialization-independent.mjs` are historical author verifiers (not in CI) that pin old source text; not updated.

### Checks on the final build (`dist-fix-dl06`, Edge, real 32 px default font)

Summary in `fix-checks.json` (this folder); screenshots `fix-layer-anatomy-1280-32px.png`, `fix-stack-chain-390-32px.png`, `fix-orthogonal-construction-1280-32px.png`.
- `labelcheck` (closure/tsne, stroke-through-label, overlap, outside, < 12 px, literal undefined/NaN/null/Infinity; default, every choice, slider ends, buttons ×25): 0 issues on 65 drawings and all 11 labs at 390, 768 and 1280.
- Smallest drawing label: 14.6 px at 390; 0 labels under 12 px in any figure or lab at 390/768/1280.
- Page width 390 at 390 px (no page overflow; long display equations shrink in narrow columns); only the three code blocks scroll; no table scrolls. `textclip`: 0 clipped words at 390/768/1280.
- Controls (`ctrldiffg`): 60 controls, none more than one screen from the drawing it changes, at 390 and 1280; the 9 "no change" entries are the already-selected default buttons.
- `leak-check.cjs`: 3,442 lab states plus the body outside practice. No answer or setup phrase for practices 1, 3, 4, 5 appears. Three digit-string coincidences remain in unrelated readouts (scale-lab multiplier "0.0396" at s = 0.22, a Kaiming layer-20 ratio "0.199", a coordinate-check mean "0.584"); none gives a practice quantity in its context.
- `node scripts/find-jsx-comma-text.mjs` on the five changed .jsx files: no findings.

## Closure

Closure reviewer (independent), 2026-12-03. **Verdict: not closed — three material defects remain** (geometry-lab labels, internal example file names, the bridge docstring's pointer to `native-verification.json`); everything else in the Corrections checks out.

Build: `dist-review95` on http://localhost:4797 (build started 06:34:58, `index.html` 06:38:11). Every topic source is older: the topic file 03:46, `WeightInitializationLabs.jsx` 06:22, `InitializationBuildupFigures.jsx` 03:37, `InitializationUpdateIntuition.jsx` 02:59, `WiShared.jsx` 03:18, `wi-reader.css` 03:25, `data-provenance.md` 03:03, and the CSS, data and program files are older still. Edge persistent profile with a real 32 px default font (html 32px). Evidence: `scratchpad/closure/dl06/` (`page-*.out/json`, `sweep-{390,768,1280}.out/json`, `leak.py`, `leaks-390.txt`, `leaks-1280.txt`, `practice.py`, `cmprun.py`, `run/`, `shots/`).

### What was checked

- **Practices, recomputed with Python -B (`practice.py`):** P1 Kaiming variance 2/50.5 = 0.039604, std 0.19901, bound 0.34469, Xavier factors 5/9 and 13/9, fan-out alternative 0.015232. P3 squared entries sum to 2; singular values 1.288 and 0.584 (eigenvectors (1,1)/√2 and (1,−1)/√2); ten applications give 0.0046145 and 12.565. P4 y = 0.1, residual −1.9, outgoing gradients −0.95 and −0.95, incoming −0.7125 and +0.4275. P5 m = 12, hidden rate 0.0005, raw readout std 0.17678. All solutions are correct. Every practice solution was opened and read.
- **Reachability:** the geometry lab is 0.01–1 in steps of 0.01 with depth 1–8. At 0.34 it prints 1.2884 and 0.5831, so neither the practice-3 gains nor ten applications are reachable. The width-recipe lab is 32–128 at a fixed rate of 0.003, so its hidden rate is at least 0.00075 and m is at most 4. Width 160 and width 384 cannot be read from it. The width-shapes lab reaches 160 and 256 but prints shapes only, with no rates or divisors. The symmetry lab is tanh with zero outgoing weights, not the sigmoid/zero-incoming case of practice 4.
- **Leaks:** my own sweep covered 3,442 states at each of 390, 768 and 1280: every choice combination, every slider step (geometry 100 × 8 × 3 directions), and 30 gradient steps per symmetry start. It searched the readouts, SVG text, aria labels and the body outside practice (details open) for each answer and setup token of practices 1, 3, 4 and 5. **No leak.** I agree with the fixer on the three coincidences:
  - "0.0396" is the scale lab's multiplier at s = 0.22 (0.819 s²);
  - "0.199" is a Kaiming layer-20 ratio and a validation CE;
  - "0.584" is a coordinate-check mean |preactivation|.

  Each appears in a context unrelated to the practice, and reading it requires already knowing the answer. Other digit coincidences have the same character: "0.0046" and "0.0005" are geometry gains at 8 and 6 repetitions, "0.352" is a symmetry weight after some steps, "130" is a width-shapes slider value, and "0.95" is h₄. No "−0.95", 1.288, 0.00461, 12.56, 384, 0.006 or "m = 12" appears anywhere.
- **New drawings, exact:**
  - Correlated update: inputs (+1, −1, +1, −1) give contributions +0.01 ×4 = 0.04. With the Δw signs (+, −, −, −) the contributions are (+, +, −, +) = 0.02. The table values η√n and ηn are right.
  - Twenty-layer chain: seed-1 q₂₀ is 8.24 × 10¹⁷, 0.714 and 9.06 × 10⁻⁵¹. The bars are log₁₀ q per layer, with ranges 0.87…17.92, −0.15…0.38 and −50.04…−2.53.
  - Orthogonal construction: `numpy.linalg.qr` and `torch.linalg.qr` of A = [[1.05, 1.78], [−2.55, −0.14]] both give Q = [[−0.3807, 0.9247], [0.9247, 0.3807]] and R = [[−2.7577, −0.8072], [0, 1.5926]]. The sign fix and the √2 gain grids (0.54/1.31) are right, and q₁ lies along a₁.
  - Truncated density: φ/0.95450 inside ±2σ and zero outside.
- **Programmes:**
  - `initialization-experiments.py` rerun here (PyTorch 2.6.0+cu124, NumPy 2.4.4, 2 min 44 s). The split IDs and all 54 width fits are byte-identical.
  - All 15 Gaussian and zero digit fits are identical. The three orthogonal fits differ, with seed 1 at 0.000297 / 0.125071 / 117 against the published 0.000298 / 0.124550 / 117. The seed ranges are unchanged.
  - The truncation samples differ. Propagation differences are ≤ 1.8 × 10⁻¹⁴ relative, as are the seed-19 singular values (≤ 1.9 × 10⁻¹⁵), so they are identical at every displayed precision.
  - The page's attribution to the PyTorch 2.14.0 (CPU) run and its stated local difference are therefore accurate.
  - The bridge without `--mup` prints exactly `orthogonal rectangular Gram contracts passed`. No mup output is shown on the page; the "agreement at 10⁻¹²" sentence describes the bridge's `assert_close` checks.
  - Both inline snippets reproduce: `torch.Size([2, 3])`, and `orthogonal_matrix` 3×7 at gain 0.5 has Q Qᵀ = 0.25 I₃ and rank 3.
- **Rendering at 390/768/1280:** page width equals the viewport. Only the three code blocks scroll. All 13 topic tables become cards at 390 with no overflow, and the W matrix is a drawn grid. The smallest drawing label is 14.58 px at 390. Wires are broken around the weight labels. Labelcheck (stroke, fill, overlap, outside, < 12 px) is clean on every figure and on every lab state except the geometry lab. `textclip`: 0 clipped words at every width. No console errors.
- **Controls:** all 60 controls (`ctrl.cjs`) are within one screen of the drawing they change at 390 and at 1280. The largest gap is 711 px against a 844 px screen.
- **Scans:**
  - `find-jsx-comma-text.mjs` on the five .jsx files: no findings.
  - JSX line-break run-on scan: 0 hits.
  - Rendered inline-boundary run-on check: only block-level false positives.
  - Control bytes: none in the source. The rendered U+200B are KaTeX struts.
  - No raw `_`, `^` or TeX in prose. The only literal hit is "the null case".
- **Words:** the page and `data-provenance.md` are clean of revision/process words. "Xavier's original study", "record the initial statistics" and "evidence" carry plain meaning.

### Remaining defects

1. **Material — geometry lab labels are crossed and overlap in about half of its reachable states** (`InitializationGeometryLab`, `WeightInitializationLabs.jsx`). My per-step sweep found stroke-through-label, overlap or marker-over-label in 1,130 of 2,400 states at 390, 1,135 at 768 and 1,133 at 1280; the fixer checked slider ends only. Examples, in `shots/`:
   - `geo-390-0-0.07-1.png` (horizontal, 0.07, depth 1): "input" and "after M" print on top of each other.
   - `geo-390-1-0.3-3.png`: "after M³" sits on the ellipse with the vertical axis through it.
   - `geo-390-2-0.5-2.png`: "after M²" sits on the horizontal axis at the ellipse centre.

   Required fix: make the label placement reject every candidate box crossed by the axes, circle, ellipse, either vector or a tip dot, or overlapping the other label. Where no clear spot exists, fall back to labels outside the plot area, such as a key line under the drawing. Re-verify every slider step × direction at 390, 768 and 1280.
2. **Material — internal example file names are shown.** The three inline `CodeBlock`s render and download as `weight-initialization-xavier-kaiming-p-example-01.py`, `-example-02.py` and `-example-04.txt`. Required fix: give each a learner-facing `filename`, for example `nn_init_example.py`, `orthogonal_matrix.py` and `run-experiment.txt`.
3. **Material — `native-verification.json` is still reachable through the bridge.** The page displays and offers for download `initialization_library_bridge.py`, whose docstring says "Verified with PyTorch 2.14.0+cpu and mup 1.0.0; see native-verification.json". That file is deployed next to it and reads "Native phase-two checks; source-bound", "Initial22September implementation ran that full producer" and "equals the conserved packet exactly". No page or document links to it, but this docstring names it. Required fix: remove that docstring sentence. The bridge's no-`--mup` stdout reproduces byte for byte here, so a wording edit plus that rerun is allowed. Then delete `native-verification.json` from `public/`, or replace it with a learner-worded file.
4. Minor — the programme's `exact_fixtures` name and its `fixtures` JSON key ("fixture" is on the word list). Renaming the function alone, keeping the key, leaves the output unchanged. Otherwise keep the recorded reason.
5. Minor — the resource note calls the μTransfer article "a historical 2022 introduction". Write "a 2022 introduction".

### Corrections (closure round 2)

Fixer, 2026-12-03. *Coordinator note: this subsection replaces text that had been copied from the regularization lesson's record by mistake. The content below restates this topic's round-2 fixer report. Its evidence is fix-checks-round2.json, in this folder, and scratchpad/fix-dl06/r2/.*

Material:

1. **Geometry-lab labels.**
   - "input" and "after Mⁿ" are no longer drawn inside the plot.
   - A key line under the plot names them, with a dashed white sample for the input and a violet sample for the output; n follows the current depth.
   - The vectors move with all three controls, so no single in-plot spot is clear in every state.
2. **File names.** The three inline code blocks show and download as `nn_init_example.py`, `orthogonal_matrix.py` and `run-experiment.txt`.
3. **native-verification.json.**
   - The sentence pointing to it was removed from the `initialization_library_bridge.py` docstring. An AST diff shows only the docstring changed.
   - Without `--mup` the bridge still prints exactly "orthogonal rectangular Gram contracts passed".
   - The JSON is deleted from `public/`, and nothing in `src/` or `public/` references it.
   - `scripts/verify-weight-initialization-native.py`, which is outside CI, would rewrite it if run. This is a shared follow-up.

Minor:

- `exact_fixtures` is renamed `exact_calculations`. The JSON key `fixtures` is kept, and a rerun gives byte-identical stdout and calculated-inputs.json.
- "a historical 2022 introduction" now reads "a 2022 introduction".

Brief rules applied:

- **Side-effect CSS.** The `.neural-equation` rules and the 8 × 8 digit grid from neural-lesson-elements.css now live in wi-reader.css. Overflow was measured on a direct load.
- **Clamp, then separate.** `spread()` now clamps labels first, then separates them.
- **Button-driven sweep.** The symmetry lab's 30 steps are swept from each start.

Checks:

- The closure `sweep.cjs` covered 3,442 states at each of 390, 768 and 1280, with 0 issues and no console errors. That includes all 2,400 geometry-lab states.
- labelcheck found 0 issues across 65 drawings.
- The smallest label is 14.6 px.
- textclip found 0 clipped words.

## Closure recheck (round 2), 2026-12-03

Independent closure reviewer. **Verdict: ACCEPT.** The lesson's three material defects and two minors from the closure are closed, and I found no regressions. One record defect remains: see "Remaining" below.

Build: `dist-review98` on http://localhost:4796. The build started at 08:28:17 and `index.html` is stamped 08:34:41. Every topic source is older: the topic file 07:39, `WeightInitializationLabs.jsx` 07:39, `WiShared.jsx` 07:40, `wi-reader.css` 07:39, the bridge and experiment programmes 07:35, `InitializationBuildupFigures.jsx` 03:37, `InitializationUpdateIntuition.jsx` 02:59, and the remaining CSS and data files are older still. I used the Edge persistent profile with a real 32 px default font (html 32px), one browser at a time. Evidence is in `scratchpad/closure/dl06r2/`: `page-{390,768,1280}.out/json`, `sweep-{390,768,1280}.out/json`, `ctrl-{390,1280}.out`, `textclip-*.out`, `leaks-*.txt`, `astdiff.py`, `run/` and `shots/geo-*.png`.

1. **Geometry lab labels: closed.** The vectors are now named in a key line under the plot, and the key reads "input" and "after M", "after M²" … "after M⁸", following the depth. The sweep covered every direction (3) × every weaker-gain step (0.01–1, 100 steps) × every depth (1–8): 2,400 states at each of 390, 768 and 1280. Labelcheck (stroke or fill over a label, overlap, outside the drawing, < 12 px) found **0 issues** at every width. The same check found 1,130 or more issues per width in round 1.
   - Screenshots (`shots/geo-390-0-0.07-1.png`, `geo-390-1-0.3-3.png`, `geo-390-2-0.5-2.png`, `geo-390-2-0.01-8.png`, `geo-1280-*`) show the round-1 failing states clean.
   - The input vector stays dashed white with a white tip and the image is solid violet. The key samples match those strokes, so the plot still identifies which vector is which.
2. **File names: closed.** The three code blocks render, copy and download as `nn_init_example.py`, `orthogonal_matrix.py` and `run-experiment.txt`. Every other visible or downloadable name is a learner-facing asset: `initialization-experiments.py`, `initialization_library_bridge.py`, `digits-400.csv`, `data-provenance.md` and `calculated-inputs.json`. No `-example-NN` or other internal ID appears at any width.
3. **`native-verification.json`: closed.**
   - It is absent from `public/learn-assets/weight-initialization-xavier-kaiming-p/` and from `dist-review98`. The URL on 4796 returns only the SPA HTML fallback.
   - `git grep --untracked native-verification -- src public` finds nothing.
   - The bridge docstring no longer names it. An AST diff against HEAD is identical once docstrings are ignored, and only the module docstring differs (one line removed).
   - Rerun without `--mup` (local PyTorch 2.6.0), stdout is exactly `orthogonal rectangular Gram contracts passed`, byte-identical to round 1.
4. **`exact_fixtures` → `exact_calculations`: closed.**
   - An AST diff against HEAD with the old name substituted is identical.
   - Rerun here in 2 min 16 s: the stdout (SHA-256 `2faf2652…`) and `calculated-inputs.json` (`abb41deb…`) are byte-identical to the round-1 rerun of the old programme.
   - The JSON key `fixtures` is kept to preserve that identity, which is the accepted reason.
   - The resource note reads "a 2022 introduction", and "historical" no longer appears in the topic sources.
5. **Side-effect CSS: closed.** On a direct load of the topic URL:
   - Page overflow is 0 at 390, 768 and 1280.
   - All 8 `.neural-equation` blocks compute `overflow-x: auto` with 18 px margins. Their `.katex-display` fits its container (scrollWidth = clientWidth), and none ends beyond the viewport.
   - All four `.neural-pixels` specimens render as `display: grid` with 8 columns: 64 cells at 8 distinct x and 8 distinct y positions, 96 × 96 px.
   - Only the code `pre` blocks scroll sideways, which is a known shared follow-up.
6. **End labels (`spread`): closed.** The code clamps into [lo, hi] first, then separates, then shifts back by any overflow. The plots that use it are the signal lab (6 schemes × 3 seeds, two panels), the training lab (6 × 3) and the coordinate check (5 × 5). Every state at every width has 0 labelcheck issues.
7. **Regressions: none.**
   - The full sweep covered 3,442 states per width with no console or page errors.
   - Leaks: practices 1, 3, 4 and 5 have the same 19 coincidence groups as round 1, the same set at every width. Practice 2 (0.36, 1 − 0.8², "variance stayed") has only unrelated digit coincidences and no setup context. The practice text is unchanged and every worked solution was read.
   - There are no "Practice N" presets and no graded gates.
   - Controls: all 60 are within one screen of the drawing they change. The largest gap is 711 px against 844 at 390 and 398 against 900 at 1280.
   - `find-jsx-comma-text.mjs` on the five .jsx files: clean.
   - JSX line-break run-on scan: 0 hits. Readout run-on scan: none.
   - Control bytes: none in the sources or programmes. The only non-ASCII spacing is an intentional NBSP glue in `WiShared.jsx`, and the rendered U+200B are KaTeX struts.
   - Process words on the page, in `data-provenance.md` and in the programmes are plain-meaning only ("original study", "record the initial statistics", "evidence", "now").
   - The smallest drawing label is 14.58 px at 390, and textclip finds 0 clipped words at 390, 768 and 1280.

### Remaining

- Minor (record only): the "### Corrections (closure round 2)" text in this file is the regularization lesson's round-2 corrections (coordinate cells, zigzag, airfoil, `ATTRIBUTION.txt`), copied verbatim from `regularization-l1-l2-elastic-net-dropout/review.md`. This topic's round-2 fixes appear only in `fix-checks-round2.json`. Required fix: replace that subsection with a description of this topic's round-2 corrections (key line, file names, `native-verification.json` removal, docstring, rename, side-effect CSS, `spread`). The lesson itself needs no change.

### Coordinator follow-up (2026-12-03)

The round-2 recheck is ACCEPTED. Its one remaining item, a round-2 Corrections subsection copied from the regularization record, is fixed: the subsection now restates this topic's own round-2 corrections. The lesson closes.
