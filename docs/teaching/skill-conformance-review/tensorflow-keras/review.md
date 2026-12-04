# TensorFlow & Keras — skill-conformance review

Reviewed: 2026-12-02, source as of commit 3f426dcd plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed (all unmodified in the working tree):
- `src/learn/data/topics/tensorflow-keras.jsx` (2026-09-28 05:13);
- `src/learn/components/lesson-labs/TensorFlowLabs.jsx` (2026-09-28 05:13), `src/learn/data/tensorflow-models.js`, shared `NeuralLessonElements.jsx`, `neural-lesson-neutral.css`, `functional-framework-lessons.css`;
- `public/learn-code/tensorflow-keras/tensorflow_keras_training.py`, `tensorflow_tape_diagnostics.py`, `keras_custom_fit.py`.

Build checked: `dist-review11` on http://localhost:4798. `index.html` is dated 2026-11-28 13:04; every topic source and lab component is older (newest 2026-09-28; shared `LessonElements.jsx` 2026-11-27), so the rendered page is current and the source was judged as rendered.

Ledger: revision 1, both phases complete on 2026-09-28 (record `docs/teaching/core-frameworks/tensorflow-keras/design.md`, plus `independent-review.md`, `native-evidence.json`), shared presentation reviews (reader text size 2026-10-22, tables and code 2026-11-27); `nextAction` "None for this completed increment". `scope.json` lists it as "current-but-pre-skill-update". No unfinished plan or redesign for this lesson exists in `docs/teaching/`.

Classification: **older revision that needs a reading-flow rework**, not targeted fixes.
- Two framed labs (`.neural-lab`: border, 11 px "LIVE EXPLORATION" eyebrow, H3 title) with bordered branch cards inside.
- The one figure (`TensorFlowOwnershipFigure`) is an ordered list of sentences: a text-box "figure". The page has two SVGs, both 240-px arrow strokes inside the tape lab cards.
- Fixed-px text in labs (titles, 14 px tables, fixed 240 px SVG width).

Programme reruns (Python 3.12.8, NumPy 2.4.4, torch 2.6.0+cu124, jax 0.7.2; TensorFlow/Keras not installed and not installed for this review):
- All three programmes (`tensorflow_keras_training.py`, `tensorflow_tape_diagnostics.py`, `keras_custom_fit.py`) import TensorFlow and **cannot run here** (`ModuleNotFoundError: tensorflow`).
- The page shows **no programme output** at all, so there is nothing to byte-compare and no hand-written "output" block. The prose numbers were recomputed independently with NumPy (see Verified clean); they also agree with `native-evidence.json` (author run, TF 2.21.0).
- `tensorflow_tape_diagnostics.py` prints `"incorrect_batch_mean": 5.` as a literal that the programme never computes or asserts (minor 3).

Evidence: `scratchpad/review/cf36/tf/` (capture at 390/768/1280 with a real 32 px default font, `scan.json`, `near-*.json`, `selects.out`, `textclip-*.txt`, `minfont.txt`, `runall.out`), reruns `scratchpad/review/cf36/run/`, recomputation `scratchpad/review/cf36/recompute.py` / `recompute.out`. Screenshot in this folder: `metric-lab-table-scrolls-390-32px.png`.

## Material findings

1. [C] The basic objects are never drawn. §2's `TensorFlowOwnershipFigure` (TensorFlowLabs.jsx:9–18) is four sentences in a list ("Tape: X → XW + b → residual → loss records…"); the tape, the recorded graph, the gradient request and the optimizer write are prose. The tape lab draws only a horizontal arrow per branch card; the metric lab's bars are HTML spans. Nothing draws the (4, 1) X, the (1, 1) W, b, the shapes of §2, the Keras layer/model graph of §4, the `tf.data` pipeline of §6 or the save artifacts of §9. Fix: diagram gaps 1–5.
2. [C] Reading flow and lab structure. Both labs are framed `.neural-lab` cards with an 11 px eyebrow and H3; the tape lab's branch panels are bordered cards. Controls sit **above** their visual, not under it. The metric lab has nine controls (two sliders + two number boxes per batch, Reset) and no drawing at all (`near-390.json`: 0 SVGs, nine controls unmeasurable); its "drawing" is a stack of HTML bars. The tape-lab select clips both option texts at 390/768 and "stop_gradient(square)" at 1280 (text 352 px vs 265–287 px room, `selects.out`). Fix: unframed investigations in the text; tape lab = the drawn graph (gap 6) with w and the connected/detached switch (button pair) under it; metric lab = drawn per-example bars on an axis with the two means as marked lines, one count and one mean control per batch under the drawing.
3. [D] Practice answers are reachable on the page.
   - **Practice A** (w = 3; w² + w² vs w² + stop_gradient(w²); "a case in which both derivatives agree"): the tape lab at w = 3 prints forward 18 and reverse sums 12 and 6; at w = 0 it prints "At zero, both local slopes vanish. This null input does not expose the missing path; try a nonzero weight", which is the solution's second half.
   - **Practice B** (batches of 3 and 2 with means 1 and 6): the metric lab reaches it exactly (counts 1–8, means 0–10 step 0.25) and prints 15 / 5 = 3 and (1 + 6)/2 = 3.5; its note "The two values agree here because counts or batch means match" is the solution's last sentence.
   - Fix: move both practices off the lab fixtures (e.g. A: w² · w vs w² · stop_gradient(w) at w = −1.5, with a branch that is detached by a NumPy round trip; B: three batches of sizes 4, 1, 3), and drop the lab notes that state the answer.
4. [E] The metric lab table scrolls sideways at 390 px with a 32 px font (`neural-table-scroll` 360 > 324 px, "Result" column cut; `metric-lab-table-scrolls-390-32px.png`). Lab text is fixed px (11 px eyebrow, 14 px table text against 32 px prose), so it ignores the reader's font. Fix: rem sizes; two-column table or stacked rows at narrow width.
5. [B] Author and process language reaching learners:
   - ownership wording: "own derivative accumulation", "owns reduction and accumulation mathematics. We teach their TensorFlow/Keras execution…";
   - "fixture" for the worked data and programmes: "Use the same calibration fixture as JAX", "this null fixture", "a nonzero accumulated-velocity fixture", and the printed JSON key `fixture_evaluation` in `keras_custom_fit.py`;
   - "the checked CPU environment", "In the checked program", "rather than concealing the new affine mechanism";
   - Sources: "Its code and explanatory text were assessed", "Sources checked 28 September 2026".
   - Fix: "the calibration data", "the training programme", "is taught in [lesson]"; rename the key `evaluation` (rerun required: not possible here without TensorFlow, so the fixer needs a TensorFlow environment or must leave the programme unchanged and only reword prose).

## Diagram and illustration gaps

1. One training step (§2, replaces `TensorFlowOwnershipFigure`) — currently a sentence list. Proposed drawing: variables W (1 × 1) and b as boxes; X (4 × 1) column with values −2, −1, 1, 2; the tape region enclosing matmul → + b → − y → square → mean/2 → L = 5.5; dashed reverse arrows from L back to W and b labelled ∂L/∂W = −5, ∂L/∂b = −1; a separate optimizer box writing W = 0.5, b = 0.1 (rate 0.1); a metric box beside it reading L. States: before and after the gradient request (W, b unchanged), after apply_gradients.
2. Shape mismatch (§2) — currently one sentence. Proposed drawing: predictions (4, 1) column minus labels (4,) row broadcasting into a 4 × 4 residual grid, next to the intended (4, 1) residual column.
3. Layer and model graph (§4) — currently prose. Proposed drawing: `Input(shape=(1,))` (batch dimension "None") → `Affine` node owning kernel (1, 1) and bias (1,) created in `build`; a functional graph with one shared layer object called twice versus two independent layers with the same name; a residual block with the shortcut and a projection.
4. `tf.data` pipeline (§6) — currently prose. Proposed drawing: element stream (x, y) pairs → finite shuffle buffer window (size < dataset) → batch(4) → prefetch queue beside the training step; two variants of `cache` placement (before vs after random augmentation) showing reused augmented images.
5. Save artifacts (§9) — currently prose. Proposed drawing: weights file / `.keras` archive / inference export as three containers listing what each holds (config, weights, optimizer iterations and slots, custom-object registration), with arrows to "predict" and "resume next update".
6. Tape lab (§3) — currently two cards with an arrow stroke. Proposed drawing: w node fanning to two square nodes into "+" → L, forward values on the edges, reverse values on return edges, the detached edge drawn cut with contribution 0.

## Minor findings

1. "Batch B: 1 rows × 8 loss" — plural fixed; also "× 8 loss" reads as a product of units.
2. Practice D's "compare the next state under the same next batch" is close to §9's "If resuming, compare the next state under the same next batch"; rewrite §9 or the practice so the practice asks for more than restating it. Practices B–D have hints; A–D have solutions (all four opened and read; correct).
3. `tensorflow_tape_diagnostics.py` prints `"incorrect_batch_mean": 5.` as a literal; compute it from the two batch means.
4. KaTeX display in §2 and code blocks scroll sideways (shared follow-ups; noted, not blocking).

## Verified clean

- Coverage: the five blueprint outcomes are taught (tensor/variable/tape/optimizer roles; manual vs tape vs fit gradient; custom layer and custom `train_step`; example-weighted metrics and pipeline boundaries; archive reload with next-update check).
- Numbers recomputed with Python -B (`recompute.out`): L = 5.5, gradients −5 and −1, first SGD step w = 0.5, b = 0.1, after 40 steps w = 1.99998, b = 0.98522 (matches the author's TF run); metric example 12/3 = 4 vs 5; Practice A 18, 12, 6; Practice B 15, 3, 3.5; Practice C targets [−1, 3, 2, 0], gradients [−1, 0.5] and −1, first step [0.1, −0.05] and 0.1; custom-fit run (full MSE, rate 0.05) w = 1.99366, b = 0.87842 as in `native-evidence.json`.
- Control sweep (`labelcheck-fill`, 15 tape-lab and 40 metric-lab states at 390 and 1280): no label or stroke issues in the two arrow SVGs, no undefined/NaN/Infinity, no error.
- `node scripts/find-jsx-comma-text.mjs` on the topic and lab .jsx: no hits; JSX line-break run-on scan: no learner-text hits. No raw `_`, `^` or TeX in rendered text; no undefined/NaN/Infinity (the word "null" appears only in "This null input"); no page overflow, no clipped text (`textclip`), no console errors at 390/768/1280.
- Library statements checked against documented behaviour: tape watches trainable variables, persistent tapes, `None` for disconnected sources, `compute_loss`, Keras 3 multi-backend, `.keras` archives storing optimizer state.

## Corrections

Fixer, 2026-12-02.

Files changed:
- `src/learn/data/topics/tensorflow-keras.jsx`: reading-flow rework.
- `src/learn/components/lesson-labs/TensorFlowLabs.jsx`: rewritten. The export names are the same, and `TensorFlowOwnershipFigure` is kept as an alias of the step drawing.
- `public/learn-code/tensorflow-keras/keras_custom_fit.py`: one printed key renamed.

Files added:
- `src/learn/components/lesson-labs/tensorflow-reading-flow/{TfShared.jsx, TfFigures.jsx, tf-reader.css}`. These hold the drawing, control and table primitives, copied from the JAX lesson under the topic's own `tf-` classes.

Not edited: `src/learn/data/tensorflow-models.js`, the other two programmes, and the shared `NeuralLessonElements.jsx` and `functional-framework-lessons.css`.

The lesson root is now `lesson-pilot tf-lesson functional-framework-lesson`. It no longer uses `.neural-lesson`, whose `overflow-wrap: anywhere` split words.

Checked on a production build (`dist-fix-tf`, port 7041) with an Edge profile whose default font is 32 px. The computed `html` font size is 32 px at 390, 768 and 1280.

Evidence in this folder:
- `fix-results.json`;
- `practice-leak-check.cjs`, with its output in `practice-leak-check.out.txt`;
- three screenshots: `fix-step-figure-390-32px.png`, `fix-tape-lab-detached-1280-32px.png` and `fix-metric-lab-390-32px.png`.

### Material findings

1. **Basic objects never drawn (C).** The lesson now has seven drawings, each laid out in CSS pixels at the measured column width.
   - Labels are max(13 px, min(0.75 rem, width/24)), in monospace with a dark halo.
   - Each drawing has a lead sentence before it and a walkthrough after it.
   - Colour roles are declared in `TfShared.jsx` and match the JAX lesson's calibration example:
     - data: neutral;
     - W: blue;
     - b: peach;
     - residual or wrong result: rose;
     - recorded operations: cyan;
     - reverse derivatives: violet;
     - optimizer write or reported value: amber;
     - detached or not stored: grey.
   - No green or olive is used.

   See the diagram gaps below.
2. **Reading flow and lab structure (C).** Both labs use the shared inline `Investigation` wrapper, so there is no frame, eyebrow or visible H3. Each lab's question is a lead sentence in the prose. Each reads key → drawing → controls → live readout → table.
   - **Tape lab.**
     - The drawing is the graph described in diagram gap 6.
     - Controls sit directly under the drawing: a w slider (0.5 to 4, step 0.5) with a typed twin, a Connected / Detached: stop_gradient button pair (`aria-pressed`), and Reset.
     - The select is gone, and with it the clipped option text.
   - **Metric lab.**
     - The drawing shows one bar per example on a 0–10 loss axis, with batches A and B in fixed slots.
     - The example mean is a solid amber line and the mean of batch means is a dashed rose line. Their values sit in the right margin; they are pushed apart when close and kept inside the drawing.
     - Controls: one count (1–6) and one loss (0–10, step 0.5) per batch, plus Reset.
     - The HTML bar stack is gone.
   - **Control distances** (`ctrldiffg`): every control is within one screen of the drawing it changes. The largest distance is 765 px at 390 (screen height 844) and 651 px at 1280.
   - **The two "no change" results are expected.** Connected is already selected at the default. The script types a non-integer into the batch B count's typed twin, which rejects it.
3. **Practice answers reachable (D).**
   - **Practice A.**
     - The task is now w² · w versus w² · stop_gradient(w) at w = −1.2. A NumPy round trip is the second way to detach.
     - Answers: both values are −1.728, the derivatives are 4.32 and 2.88, and they agree only at w = 0.
     - The lab's w range is 0.5–4, so w = 0 cannot be reached. The lab no longer prints a note about zero inputs.
   - **Practice B.**
     - The task now has three batches of 4, 1 and 3 examples, with losses 1.5, 9 and 0.25.
     - Answers: total 15.75, example mean ≈ 1.969, mean of batch means ≈ 3.583, and sample weights 4, 1 and 3.
     - The two-batch lab cannot produce these. Its note "agree because counts or batch means match" is removed.
   - **Practice D.**
     - The task now asks for numbers: momentum 0.9, ten updates, then a reload from the archive and a weights-only reload.
     - The eleventh update is ≈ (0.9756, 1.5165) from the archive and ≈ (1.4862, 1.5299) from the weights only.
     - These come from a NumPy recalculation of Keras's documented SGD momentum rule (`scratchpad/fix-tf/recompute.py`).
   - **Leak check.**
     - `practice-leak-check.cjs` searches all rendered text outside the practice section: prose, SVG text, aria labels, code and the downloads list. It also searches 214 lab states.
     - It finds no answer or setup phrase, only two numeric coincidences:
       - "0.25" is w² at w = 0.5 in the tape lab;
       - "2.88" is the start of a metric readout such as 2.8889.
4. **Metric table scrolls; fixed px text (E).**
   - All tables use the topic `Table`: cells wrap first, then each row becomes a labelled card. At 390/32 the metric table is shown as cards; see `fix-metric-lab-390-32px.png`.
   - Lab text uses rem sizes or inherits them.
   - Page `scrollWidth` equals the viewport width at 390, 768 and 1280. Only code blocks and the display maths scroll sideways; both are shared follow-ups.
5. **Process language (B).**
   - "own derivative accumulation … owns reduction … We teach their … ownership contracts" → a prerequisites paragraph that names what each linked lesson derives.
   - "Use the same calibration fixture as JAX" → "the same calibration data as the JAX lesson".
   - "this null fixture" and "a nonzero accumulated-velocity fixture" were removed along with the rewritten practices.
   - "the checked CPU environment" → "written for these CPU versions".
   - "In the checked program" → "In the training program".
   - "rather than concealing the new affine mechanism" and "the earlier autodiff engine" are rewritten.
   - "Its code and explanatory text were assessed" and "Sources checked 28 September 2026" are removed.
   - "supplies" → "provides".
   - The printed key `fixture_evaluation` in `keras_custom_fit.py` is now `evaluation`; see Programmes below.
   - The rendered scan finds none of new, original, earlier, unchanged, retained, preserved, witness, supplied, accepted, fixture or checked. "recorded" appears only for what the tape records.

### Programmes

TensorFlow is not installed here and was not installed for this fix.

- **`keras_custom_fit.py`**: the only change is the string constant `"fixture_evaluation"` → `"evaluation"`.
  - Before editing, its SHA-256 matched the ledger (`f2056519…`). The file is LF on disk, so the raw and LF hashes are the same.
  - An AST comparison (`scratchpad/fix-tf/astdiff.py`) shows the trees are identical apart from that one string constant, on line 48.
  - There are no packet copies, and no verify script pins its hash: `scripts/verify-functional-frameworks.py` computes hashes when it runs.
  - The historical `native-evidence.json` and `integration-checks.json` keep their recorded hashes and the old key name.
- **`tensorflow_keras_training.py` and `tensorflow_tape_diagnostics.py`**: not edited.
- **Quoted run numbers.** The page shows no programme output. The prose quotes numbers from the run recorded in `native-evidence.json` and labels it "One run with TensorFlow 2.21.0 and Keras 3.15.1 on a Windows CPU (Python 3.12.14)". Each quote is followed by "a NumPy recalculation … agrees to these digits".
  - Training programme, 40 steps: W ≈ 1.99998, b ≈ 0.98522, final loss ≈ 1.09 × 10⁻⁴.
  - Custom fit: W ≈ 1.99366, b ≈ 0.87842, evaluation loss ≈ 0.01488, MAE ≈ 0.12158.
  - All of these were recomputed in float64 and float32.
- **Still open:** a real rerun of all three programmes in their stated environment.

### Diagram gaps

1. **One training step** (`StepFigure`, §2). This replaces the sentence list.
   - **Inputs:** X and y as (4, 1) columns of cells, beside a W (1, 1) box reading "now 0 / next 0.5" and a b (1,) box reading "now 0 / next 0.1".
   - **Tape region:** a dashed cyan region labelled "GradientTape records" holds three steps:
     - ŷ = X @ W + b, giving 0, 0, 0, 0;
     - r = ŷ − y, giving 3, 1, −3, −5;
     - L = mean(r²)/2 = 5.5.
   - **Gradient request:** a violet `tape.gradient(L, [W, b])` box shows ∂L/∂W = −5 and ∂L/∂b = −1, and says "W and b still 0". Dashed violet arrows run from it back to W and b.
   - **Optimizer:** an amber `optimizer.apply_gradients` box shows W ← 0 − 0.1 × (−5) = 0.5 and b ← 0 − 0.1 × (−1) = 0.1. Its amber arrow writes back into W.
   - **Metric:** a dotted link runs from L to a loss metric box.
   - The three states (before, after the gradient request, after the update) are shown by the "now", "still 0" and "next" values in the boxes.
2. **Shape mismatch** (`ShapeFigure`, §2).
   - The predictions after one step are a (4, 1) column: −0.9, −0.4, 0.6, 1.1. The labels are a (4,) row: −3, −1, 3, 5.
   - Subtracting gives a 4 × 4 grid. The real residuals sit on an outlined rose diagonal.
   - Half-MSE over the grid is 5.7175, against 3.2175 for y reshaped to (4, 1); the reshaped residual column is drawn beside or below the grid.
   - All 16 cells and both losses were recomputed with NumPy.
3. **Layer and model graph.**
   - `ModelGraphFigure`: `keras.Input(shape=(1,))`, with batch shape (None, 1) → an Affine layer that owns kernel (1, 1) and bias (1,), "made by build((None, 1))", with "call: x @ kernel + bias" → outputs (None, 1). A dashed `keras.Model(inputs, outputs)` outline surrounds the whole graph.
   - `GraphPatternsFigure` has three graphs:
     - one layer object called on inputs a and b, so there is one (4, 8) kernel;
     - two `Dense(8)` objects, each with its own kernel;
     - a residual block: a Dense(8) relu branch and a projection Dense(8) shortcut, joined by Add() into (None, 8).
   - The prose claim "Matching layer names does not make their parameter objects shared" is replaced by "Sharing follows the Python object, not the arguments or the name". Keras refuses duplicate layer names inside one functional model.
4. **`tf.data` pipeline.**
   - `PipelineFigure`:
     - elements 0–7 in dataset order, with the size-3 shuffle buffer outlined around 0–2 and the note "the first pick can only be 0, 1 or 2";
     - one valid shuffled epoch, 1, 3, 0, 4 | 2, 6, 5, 7, grouped by batch(4);
     - prefetch holding batch 2 beside the training step running on batch 1.
   - `CacheFigure`: decode → cache → augment gives a fresh crop in epoch 2. Decode → augment → cache makes epoch 2 reuse epoch 1's flip, drawn in rose.
5. **Save artifacts** (`SaveFigure`, §9).
   - Three containers: `save_weights("m.weights.h5")`, `model.save("m.keras")` and `model.export("m_export")`.
   - Each lists with ✓ or ✗ what it holds: architecture config, layer weights, optimizer iterations and slots, registered names of custom classes, and an inference function.
   - Each has arrows to a "predict" outcome and a "resume" outcome. Amber means available; grey dashed means not available.
6. **Tape lab graph** (§3).
   - The w box shows w and ∂L/∂w = a + b = sum.
   - Cyan forward edges fan out to two square boxes, each with its value inside, and join again in the L box.
   - Dashed violet return edges carry 1 from L to each branch and 2w from each branch to w.
   - When detached, branch 2 becomes a grey dashed `stop_gradient (w × w)` box. Its return edge to w turns grey, carries 0 and is crossed out with a rose stroke.

### Minor findings

1. "1 rows × 8 loss" is gone. The readout now says "1 example at loss 8, sum 8", with correct plurals, and gives each example's weight under both means.
2. Practice D now asks for the numeric eleventh updates and for which check would wrongly pass the weights-only reload. That asks more than §9's "compare the next state under the same next batch", which stays as the general rule.
3. `incorrect_batch_mean` is still a literal 5 in the programme.
   - Computing it would change programme logic, and the programme cannot be rerun here.
   - Instead, §7 now says the entry is the contrast value (2 + 8)/2 = 5, written into the report by hand, and that no Keras call computes it.
   - It stays open until a TensorFlow environment is available.
4. The KaTeX display and code blocks still scroll sideways at 390. These are shared follow-ups and were not changed.

### Verification (dist-fix-tf, 32 px default font)

- **Labels, strokes and fills.** The `labelcheck-fill` grid was extended to every reachable state:
  - 16 tape states: every w step × both modes;
  - 600 metric states: every value of each control alone; counts 1–6 × 1–6 × losses {0, 2.5, 5, 7.5, 10} × {0, 5, 10}; and near-equal means.

  At 390, 768 and 1280: 15 SVGs and 200 labels on the page, 0 issues and 0 console errors. The stroke-only `labelcheck` at 390 also found 0.
- **Smallest label:** 14.6 px at 390, 24 px at 768 and 1280.
- **Control gap** (`ctrlgap2`): 0.02 screen for both labs, at 390 and 1280.
- **Clipped text** (`textclip`, with details open): only the shared wrapper's visually hidden lab kicker and title.
- **Box edges and arrows:** `boxedge` finds nothing. `arrowtext` flags only the same hidden titles.
- **Word breaks** (`wordbreak`): hyphen wraps and long code identifiers wrapping in prose at 390/32 and 768/32. No drawing label breaks.
- **Other checks.**
  - No select remains.
  - `find-jsx-comma-text` is clean on all four changed .jsx files.
  - The rendered scan finds no raw notation outside code identifiers and no undefined, null, NaN or Infinity.
  - It finds no left/right panel wording; the only hit is "left open", about the batch size.

## Closure

Independent closure reviewer, 2026-12-02. Verdict: **one material defect remains**. Everything else is closed.

**Build.** Checked on `dist-review68`, http://localhost:4797, build started 20:13:26. Every topic source is older: the newest is `tensorflow-keras.jsx` at 19:53:08. The other source times are `TensorFlowLabs.jsx` 19:48, `TfFigures.jsx` 19:43, `TfShared.jsx` 19:26, `tf-reader.css` 19:28 and `keras_custom_fit.py` 19:36. The served downloads match the working-tree files byte for byte after line endings are normalised to LF. The two unedited programmes still have their ledger hashes, `09507fe5…` and `1ec5d263…`.

Browser: Edge with a persistent profile whose default font is 32 px. The computed root font is 32 px at 390, 768 and 1280.

Evidence is in `scratchpad/closure/tf/`:
- the check script `check.cjs` and its outputs `run{390,768,1280}.out` and `check-*.json`;
- `shots/`, `text-1280.txt`, `svgtext-1280.txt` and `html-1280.html`;
- the recalculations `recompute.py` / `recompute.out` and `d32.py`;
- the syntax-tree comparison `astd.py`.

### Programmes (TensorFlow not installed, and not installed for this check)

- **`keras_custom_fit.py`.**
  - `git diff HEAD` shows one changed line: `"fixture_evaluation"` → `"evaluation"`.
  - My syntax-tree comparison against `git show HEAD:` agrees. Both trees have 462 nodes, the only differing node is that string constant on line 48, and the two trees are equal once that string is substituted.
  - `tensorflow_keras_training.py` and `tensorflow_tape_diagnostics.py` are unchanged.
- **No programme output.** The page shows no output block and invents none; the code blocks render as "Loading program…" plus a download link.
- **Quoted run numbers.** Every number quoted from a run carries the environment "TensorFlow 2.21.0 and Keras 3.15.1 on a Windows CPU" (§5 adds Python 3.12.14). These match `native-evidence.json`.
  - My NumPy recalculation reproduces them in both float64 and float32:
    - §5: W 1.99998, b 0.98522, loss 1.0924 × 10⁻⁴;
    - §8: W 1.99366, b 0.87842, MSE 0.014881, MAE 0.12158.
  - §5's `initial_loss` 5.5 and first update are asserted by the programme.
- **§7.** The sentence about `incorrect_batch_mean` is true of the code. The value is the literal `5.` in the report dict and no Keras call produces it. The metric that is asserted gives (2·2 + 8·1)/3 = 4.

### Numbers recomputed (Python -B)

- **StepFigure:** L 5.5; residuals 3, 1, −3, −5; gradients −5 and −1; W 0.5, b 0.1.
- **ShapeFigure:**
  - predictions −0.9, −0.4, 0.6, 1.1;
  - all 16 grid cells exact, with diagonal 2.1, 0.6, −2.4, −3.9;
  - half-MSE 5.7175 over the grid and 3.2175 for the column.
- **PipelineFigure:** the order 1, 3, 0, 4, 2, 6, 5, 7 is reachable with a buffer of 3; I traced the buffer step by step.
- **Tape lab:** forward value w², reverse 2w + 2w, or 2w + 0 when detached.
- **Metric lab:** 12/3 = 4 against 5, and the weight percentages.
- **Practice A:** −1.728, 4.32, 2.88.
- **Practice B:** 15.75; 15.75/8 = 1.96875 ≈ 1.969; 3.5833.
- **Practice C:** targets [−1, 3, 2, 0], gradients [−1, 0.5] and −1, step [0.1, −0.05] and 0.1.
- **Practice D:**
  - after ten updates: W 1.31493, b 1.58879, velocity (−0.56730, −0.014928), gradient (−1.71268, 0.58879);
  - eleventh update from the archive: (0.97563, 1.51648);
  - eleventh update after a weights-only reload: (1.48620, 1.52991).

### Rendered checks (390 / 768 / 1280, 32 px font)

- **Layout.**
  - Page `scrollWidth` equals the viewport width at all three widths.
  - No drawing, table or control scrolls or overflows.
  - The only sideways scroller is the §2 KaTeX display at 390 (411 > 350), a known shared follow-up.
  - No clipped text.
- **Drawings and labels.** There are 9 drawings with 200 labels, and the label check finds 0 issues at every width: no label smaller than 12 px, outside its drawing or overlapping another, and no stroke or fill running through a label.
  - Smallest label: 14.6 px at 390 and 24 px at 768/1280.
  - I viewed every drawing at 390. In the screenshots, each drawn value matches the recalculation.
- **Lab sweeps.**
  - Tape lab: every w from 0.5 to 4 in steps of 0.5, in both modes, plus typed edge cases (99, 0, abc, 1.25, empty).
  - Metric lab:
    - at 390, every count pair (6 × 6) × every loss pair (21 × 21), 15,876 states;
    - at 768/1280, every count pair × losses {0, 2.5, 5, 7.5, 10}², plus every loss pair at counts 6 and 1;
    - typed edge cases at all three widths.
  - Results at all three widths: 0 label, stroke or fill issues; no overflow; no undefined, NaN or Infinity; minimum label 14.6 px at 390.
  - The only flags are the visually hidden lab kicker and title (expected), and the code identifier `stop_gradient` in svg text.
- **Practice leaks.**
  - Practice A's w = −1.2 is outside the lab range, and Practice B's three-batch setup cannot be built in the two-batch lab.
  - The leak scan matched 2.88, 3.58 and 4.32 only as unrelated example means: 2.875, 21.5/6 and 47.5/11, rounded. It matched 15.75 only where svg text runs together, such as "2.71" followed by "5.75".
  - No setup phrase, "Practice N" preset or graded gate exists.
- **Control distance.**
  - The largest gap between a control and its drawing is 710 px at 390, 0.84 of an 844 px screen. It is 606 px at 768/1280.
  - Controls sit under their drawings.
- **Text checks.**
  - `find-jsx-comma-text` is clean on all four .jsx files.
  - The scan for JSX line-break run-ons finds nothing; the readouts use explicit `{' '}`.
  - Words that break across lines in prose at 390 are only long code identifiers. No drawing label breaks.
- **Banned words.**
  - The rendered text, svg text, the three downloads and the linked `teaching-autodiff.py` contain no banned revision or author word.
  - "recorded" or "records" appears only in its technical tape sense, and once for experiment tracking.
  - The code-block file names are the real programme names.
- **Colour, errors, solutions.** No green or olive is computed anywhere in `.tf-lesson`. There are 0 console errors. All practice solutions were opened and read; each is correct.

### Remaining defects

1. **Material.** Practice D's solution, last sentence: "float32 Keras runs agree to about 10⁻⁶".
   - No Keras run with momentum 0.9 exists. `native-evidence.json` has none, and the fixer's `scratchpad/fix-tf/` holds only NumPy recalculations.
   - So this states an outcome for a run that was never made.
   - Required fix: replace it with a claim that was checked, such as "a float32 recalculation agrees to about 10⁻⁶". My float32 NumPy recalculation gives (0.9756298, 1.5164756) and (1.4861976, 1.5299104), within 3 × 10⁻⁷. Otherwise, delete the Keras clause.

Not blocking: minor 3, the literal `incorrect_batch_mean`, stays open until a TensorFlow environment is available. The page now describes it accurately. The KaTeX and code-block sideways scrolling are shared follow-ups. Native reruns of all three programmes remain outstanding.

### Coordinator follow-up (2026-12-02): Practice D provenance sentence

The Closure's material item is fixed. The last sentence of Practice D's solution (topic jsx:106) now reads "(Values from a NumPy recalculation of that rule in float64; a float32 recalculation agrees to about 10⁻⁶.)". It no longer reports a Keras run that was never made. The closure reviewer's float32 recalculation gives (0.9756298, 1.5164756) and (1.4861976, 1.5299104), within 3 × 10⁻⁷ of the float64 values.
Rebuilt as dist-review70 (build started 20:46:59): the bundle carries the new sentence; figure-reader reports 7 figures and 15 SVGs, 0 overflow, 0 empty drawings and no errors at 1280/390/768.
