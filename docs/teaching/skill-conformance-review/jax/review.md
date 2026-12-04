# JAX — skill-conformance review

Reviewed: 2026-12-02, source as of commit 3f426dcd plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed (all unmodified in the working tree):
- `src/learn/data/topics/jax.jsx` (2026-09-28 05:13);
- `src/learn/components/lesson-labs/JaxLabs.jsx`, `functional-framework-lessons.css`, `src/learn/data/jax-models.js` (2026-09-28), shared `NeuralLessonElements.jsx`, `neural-lesson-elements.css`, `neural-lesson-neutral.css` (2026-09-24/26);
- `public/learn-code/jax/jax_functional_training.py`, `jax_transform_diagnostics.py`.

Build checked: `dist-review11` on http://localhost:4798. `index.html` is dated 2026-11-28 13:04; every topic source is older (newest 2026-09-28; `RemoteCodeBlock.jsx` 2026-10-22, `LessonElements.jsx` 2026-11-27), so the rendered page is current and the source was judged as rendered.

Ledger: revision 1, both phases complete on 2026-09-28 (record `docs/teaching/core-frameworks/jax/design.md`, `independent-review.md`), plus the shared presentation reviews of 2026-10-22 and 2026-11-27; `nextAction` "None for this completed increment". No unfinished plan or redesign for this lesson exists in `docs/teaching/`.

Classification: **older revision that needs a reading-flow rework**.
- Two framed labs (`.neural-lab` with a "LIVE EXPLORATION" eyebrow and H3 title).
- The only "figure", `JaxStateFigure`, is three text blocks with "→" glyphs; pytrees, mapped axes, tracing, keys and the scan carry are never drawn.
- Fixed-px lab text (21 px titles, 14 px tables).
- The numbers and the reasoning are correct.

Programme reruns (Python 3.12.8, NumPy 2.4.4, **JAX/jaxlib 0.7.2 installed**, torch 2.6.0 installed, **Optax, Flax and TensorFlow not installed**; the page pins jax 0.11.2, optax 0.2.8, NumPy 2.3.5):
- The page displays no programme output, so there is nothing to compare byte for byte.
- `jax_transform_diagnostics.py`: exits 0 under JAX 0.7.2; value change does not retrace, shape change retraces, JVP value 8 and tangent 6, masked sum 5 — matching §5 and §8.
- `jax_functional_training.py`: cannot run here (`ModuleNotFoundError: optax`); not verified locally.

Evidence: `scratchpad/review/cml20/jax/` (capture at 390/768/1280, scan, near, textclip, minfont, labelcheck, selects), `scratchpad/review/cml20/run/jax-*`, `rerun-report.json`. Screenshot in this folder: `gradient-lab-table-scrolls-390-32px.png`.

## Material findings

1. [C] The basic objects are never drawn. The page has four SVGs, all of them the gradient lab's unlabelled bars; `JaxStateFigure` is three text blocks ("Inputs / → step(p, v, k, data) → / Returned state") that stack into plain lines at 390 px. Nothing draws a pytree and its mirrored gradient tree (§2), the `vmap` axis mapping `(None, 0, 0)` (§4), tracing into a recipe with shape/dtype instead of values (§5), the key split tree (§7) or the `scan` carry loop (§6). Fix: see diagram gaps 1–5.
2. [C] Reading flow: both labs are framed (`.neural-lab` border, background, "LIVE EXPLORATION" eyebrow, H3 title). The gradient lab's contribution bars have no axis, zero label or tick values (the scale "−32 to +32" is in the caption sentence) and the bias gradient is not drawn at all. The trace lab is a table and sentences with no drawing; its signature text uses `overflow-wrap: anywhere`, which breaks inside words. Fix: unframed labs; draw the four points with the current line and residual segments, plus labelled w- and b-contribution bars on one axis, under w, b and rate; draw the cache as signature boxes that light up on reuse.
3. [D] Practice B's answer is in the body. §4's code and text give the shared-parameter mapping `in_axes=(None, 0, 0)` and explain "None means 'use this whole parameter tree for each example'"; the solution's "Shared-model per-example gradients use (None, 0, 0)" repeats it. Fix: ask for a different mapping the body does not show (e.g. per-example gradients where x has a leading batch axis but y is a single shared target, or an ensemble of four parameter sets on one shared batch).
4. [E] At 390 px with a 32 px default font, the gradient lab's "Exact calculation" table scrolls sideways (500 px in 324; the r × x and bias columns are off-screen) and so does the trace lab's call table (360 in 324) (`jax/cap/report-390.json`, `gradient-lab-table-scrolls-390-32px.png`). Lab titles are fixed 21 px and tables 14 px against 32 px body text. Fix: fewer columns or stacked rows; rem sizes.
5. [B] Process language: "These are the checked CPU versions", "for the checked comparison", "API sources checked 28 September 2026", "The notebook text and code were reviewed; no video-viewing claim is made", "The earlier autodiff lesson owns that reverse graph mechanism", "our new implementations own explicit parameter/state updates". Fix: "Running the programme with these versions …"; "is taught in …".

## Diagram and illustration gaps

1. Pytree and gradient tree (§2–3) — currently prose. Proposed drawing: the params dict as a small tree (root → "w", "b" leaves with values 0, 0), the `grad` output as the same-shaped tree with leaves −5 and −1, and the next-state tree (0.5, 0.1) produced leaf by leaf.
2. Mapped and shared axes in `vmap` (§4) — currently a code excerpt. Proposed drawing: the params tree drawn once and broadcast to four columns, x and y as length-4 arrays split along axis 0, four per-example gradient trees stacked into length-4 leaves and averaged back to (−5, −1).
3. Tracing (§5) — currently prose and the cache-model lab. Proposed drawing: Python function → tracer boxes carrying "f32[4]" instead of numbers → a recipe of operations (square, sum) → cache keyed by (shape, dtype, static reduction); a value-dependent `if` drawn as a fork the tracer cannot take, beside the `jnp.where` replacement.
4. Key splitting (§7) — currently a code block. Proposed drawing: root key 7 splitting into (key, dropout_key), the next split from the continuation key, consumed keys greyed so reuse is visibly wrong.
5. The `scan` carry (§6) — currently prose. Proposed drawing: a loop of step boxes passing (params, velocity) carry right and emitting the pre-update loss down, with the final carry and the recomputed final loss marked.

## Minor findings

1. The gradient lab's readout uses "(−5, −1)" style pairs without naming w and b order at the first use.
2. The trace lab's float64 option says "(x64 enabled)" while §9 says requesting float64 with x64 disabled yields float32; one sentence linking them would help.
3. The download instruction pins Optax 0.2.8 but the page never shows the programme's output, so a learner cannot check their run; show the real stdout under the code.

## Verified clean

- Coverage: all five blueprint outcomes are taught (manual, transformed and per-example gradients; tree-shaped momentum vs Optax; value vs signature changes under jit; explicit keys and optimizer state; derivative products and synchronized timing).
- Numbers recomputed with Python -B: residuals [3, 1, −3, −5], contributions [−6, −1, −3, −10], gradient (−5, −1), loss 5.5, next (0.5, 0.1) and loss 3.2175; Practice A (loss 2.5, gradients −1 and −2, next (1.2, 0.4), loss 1.6); Practice C (3 and 0); masked sum 5; z³ at 2: derivative 12, JVP 6. The gradient lab's bars stay inside ±32 over the full w, b range (largest |r·x| = 22).
- Practice A is not reachable in the gradient lab (its four data points are fixed).
- `node scripts/find-jsx-comma-text.mjs` on `jax.jsx` and `JaxLabs.jsx`: no hits. No raw `_`, `^` or TeX; no undefined/null/NaN/Infinity; no page overflow and no console errors at 390, 768 or 1280 px.
- All four practice solutions were opened and read; they are correct.

## Corrections

Fixer, 2026-12-02. Files changed: `src/learn/data/topics/jax.jsx`, `src/learn/components/lesson-labs/JaxLabs.jsx` (rewritten), `src/learn/data/jax-models.js` (cache-model helpers appended; earlier exports kept). Files added: `src/learn/components/lesson-labs/jax-reading-flow/{JaxShared.jsx, JaxFigures.jsx, jax-reader.css}` and `public/learn-code/jax/jax_transform_diagnostics_output.txt`. Both programmes are byte-identical to before. The shared `NeuralLessonElements.jsx` and `functional-framework-lessons.css` are not edited. The lesson no longer uses the `.neural-lesson` root, whose `overflow-wrap: anywhere` split words. Checked on a production build (`dist-fix-jax`, port 7040) with an Edge profile whose default font is 32 px (computed `html` 32 px at 390, 768 and 1280). Evidence in this folder: `fix-results.json`, `practice-leak-check.cjs` with `practice-leak-check.out.txt`, and three screenshots (`fix-gradient-lab-1280-32px.png`, `fix-vmap-axes-390-32px.png`, `fix-scan-carry-390-32px.png`).

### Material findings
1. **Basic objects never drawn (C).** There are seven drawings, laid out in CSS pixels at the measured column width. Labels are max(13 px, min(0.75 rem, width/24)), in monospace with a dark halo. Each drawing sits in the reading flow: a lead sentence before it and a walkthrough after it. See the diagram gaps below. `JaxStateFigure` (text blocks with "→") is replaced by a drawing of a pytree going through one update call.
2. **Reading flow (C).** Both labs now use the shared inline `Investigation` wrapper: no frame, eyebrow or visible H3. Each has a lead question in the prose. Each reads key → drawing → controls → live readout → table.
   - Gradient lab:
     - Contribution bars: for each measurement, r × x (blue) and r (peach) on one axis from −24 to 24, with ticks, a zero line, a "mean" row that is the gradient, and the values in the margin.
     - Plot: the four points, the current line, each residual as a rose segment, and the line after one step (dashed amber), on labelled x and y axes. Lines are clipped to the plot box geometrically.
     - Controls: w, b and η (slider plus typed twin) and Reset. The "Inspect exact fit" preset is removed; the prose works that case.
   - Trace lab:
     - Drawing: the input cells, the dashed tracer cells that "see" only `f32[n]`, and a cache shelf of signature boxes. The current box lights amber on reuse and is cyan dashed when traced now. The shelf height is reserved, so the controls never move.
     - Controls: length, value offset and requested dtype, plus Reset. Each control change is one call, so the "Record this call" button is gone. The static-reduction select is gone too; static arguments are taught in the prose.
   - The `overflow-wrap: anywhere` signature text is gone.
3. **Practice B leaked (D).** The task is now an ensemble: three calibrations stacked as w = [1, 2, 3], b = [0, 1, −1], scored with one vmap on a shared batch x = [0, 1, 3], y = [1, 3, 7].
   - Answer: `in_axes=(0, None, None)`, shape (3,), losses 3.5, 0 and 1.
   - The plausible error `(0, 0, 0)` runs silently because the lengths match, and returns 0.5, 0 and 0.5. With four measurements it raises "inconsistent sizes".
   - All values come from real JAX 0.7.2 runs.
   - `practice-leak-check.cjs` searches the rendered text outside the practice section (details open, SVG text, aria labels, programme code and output) for every task's answers and setup phrases. It finds only coincidences: the "2.5" in f(2.5) − f(2), and `positive_mean.py` in the shared downloads list.
   - No lab maps parameters, and the gradient lab's four measurements are fixed.
4. **Tables scroll at 390/32 px; fixed px sizes (E).**
   - All tables use a topic `Table` (in `JaxShared.jsx`): cells wrap, and a table that still does not fit becomes labelled cards. This covers both topic tables and the lab table; the old 5-column NeuralTable and the trace call table are gone.
   - All lab text is in rem or inherits it.
   - `scrollWidth` equals the viewport at 390, 768 and 1280. Only code blocks and the display maths scroll sideways (shared follow-ups).
5. **Process language (B).** Every quoted phrase is removed or rewritten:
   - "checked CPU versions" → "written for these CPU versions";
   - "for the checked comparison" → "behind the program's comparison";
   - the "API sources checked" date and the "notebook … no video-viewing claim" note are removed;
   - "The earlier autodiff lesson owns…" → "The Backpropagation lesson builds that reverse graph step by step";
   - "our new implementations own…" is rewritten;
   - "mechanism fixture" → "made up to keep the arithmetic visible".

   The rendered scan finds none of new/original/earlier/unchanged/retained/preserved/witness/supplied/accepted/fixture/author/manuscript/draft/preset. The only "recorded" hits are subject uses: scan's recorded outputs and a recorded root key.

### Diagram gaps
1. **Pytree and gradient tree.** Two figures:
   - §2: `params (dict)` with leaves `w f32[]` and `b f32[]`, beside the data arrays x and y (`f32[4]`, with their values). They enter `update(params, x, y)`, which returns another dict. A dashed amber loop reads "assign it, then call again".
   - §3, after the numbers are computed: three trees in matching leaf columns. params {w 0, b 0} → `jax.grad(loss)` → gradient {w −5, b −1} → "each leaf: p − 0.1 × g" → next params {w 0.5 = 0 − 0.1 × (−5), b 0.1}.
2. **vmap axes.** Four columns i = 0…3:
   - the `in_axes` entries are in the margin: None for params, 0 for x and 0 for y;
   - the params tree is drawn once with dashed lanes into every column;
   - x and y cells go into their column;
   - per-column gradient boxes are bracketed as "stacked: w f32[4], b f32[4]", leading to "mean over axis 0 → w −5, b −1".
3. **Tracing.** f(x) = `jnp.sum(x * x)`:
   - the tracer is drawn as empty dashed cells labelled `f32[4]`, with no values;
   - the recipe is the actual `jax.make_jaxpr` output under JAX 0.7.2 (`mul`, then `reduce_sum[axes=(0,)]`);
   - the cache entry is keyed `f32[4]`;
   - "x + 10 → reuse" and "length 5 → trace again" match the diagnostics programme.

   A second figure contrasts Python `if x.sum() > 0:` (a rose fork with "True: ?" and "False: ?", "no True or False yet") with `jnp.where` on [0, 1, 2, 3]: mask F F T T, kept 0 0 2 3, sum 5, every row `f32[4]`. Its panels stack at narrow widths, and the prose names them without left/right.
4. **Key split tree.** `key(7)` splits into the continuation `key` (violet) and `dropout_key` (grey dashed once consumed), which bernoulli turns into `mask`. The continuation splits again into `next_dropout_key` and `next_mask`, and the last key is kept for later. A separated lower part shows the used `dropout_key` going to a "✗ second draw with it" box marked "repeats mask's randomness".
5. **scan carry.** A vertical chain of carries 0, 1, 2, ⋮, 39, 40, each holding params and velocity. Each step emits its pre-update loss: 5.5, 3.2175, 0.9235 … 7.31 × 10⁻⁵. Final carry 40 is (2.0119, 0.9883) with the recomputed loss 2.46 × 10⁻⁴. All values come from the programme's scratch momentum update, run in float32 under JAX 0.7.2. The scan paragraph moves from §5 to §6. It now explains that the last recorded loss belongs to carry 39 and is smaller than the final model's loss, because momentum overshoots.

### Minor findings
1. The readout names the order: "Gradient (∂L/∂w, ∂L/∂b) = (−5, −1)". The bars and their key name the w and b contributions.
2. The dtype select offers "float32", "float64, x64 on" and "float64, x64 off". The last maps to f32 and shares the f32 boxes, and the readout says why. §9 links back: requesting float64 with x64 disabled "yields a warning and a float32 array, which is why that choice in section 5's investigation shares the f32 signatures". This behaviour was confirmed under JAX 0.7.2.
3. Programme output:
   - Diagnostics programme: shown under its code as a verbatim local run (Python 3.12.8, NumPy 2.4.4, JAX/jaxlib 0.7.2, CPU), with its versions stated and a walkthrough. Only CRLF was converted to LF.
   - `jax_functional_training.py`: cannot run here because Optax is not installed, so no output is shown and none was invented. Instead the prose says the report prints only after all its asserts pass, gives the deterministic `initial_loss` 5.5 and gradient (−5, −1), and says `after_40_updates` and `final_loss` must match the scan drawing's carry 40 and recomputed loss: the programme asserts that Optax agrees with the scratch route to 2 × 10⁻⁶.
   - Still open: a real run of that programme with Optax 0.2.8 in its stated environment.

### Verification (dist-fix-jax, 32 px default font)
- **Labels and fills.** `labelcheck-fill` (stroke and fill over labels, overlap, outside, under 12 px, literals) with a grid sweep: every select option × each slider at 0, ¼, ½, ¾ and 1, plus slider ends, combined extremes, buttons and typed extremes. At 390, 768 and 1280: 18 SVGs and 174 labels, 0 issues. Gradient lab 45–46 states and cache lab 55 states, 0 issues each, no console errors. The stroke-only `labelcheck` at 390 also found 0.
- **Smallest label** (minfont): 14.6 px at 390, 24 px at 768 and 1280.
- **Control distances.**
  - `ctrldiffg` (13 controls): none over one screen; largest 592 px at 390 and 478 px at 1280. The rate slider changes only the plot, so the plot sits directly above the controls.
  - The one "no change" result is the Value offset typed twin. The script types 0.1, which the whole-number field rejects; its slider changes the drawing.
  - `ctrlgap2` (first drawing to the control row): gradient lab 0.61 screen at 390 and 0.82 at 1280; cache lab 0.02.
- **Clipped text.** `textclip` with details open finds nothing beyond the shared wrapper's hidden lab titles.
- **Other checks.**
  - The select fits at 390, 768 and 1280.
  - wordbreak, boxedge and arrowtext find nothing.
  - `find-jsx-comma-text` is clean on all four changed .jsx files.
  - The rendered scan finds no raw notation outside code identifiers, no undefined/null/NaN/Infinity and no left/right wording.
- **Still open (shared, not changed here):** code `pre` blocks and the KaTeX display block scroll sideways at 390. These belong to the known shared follow-ups (MathBlock panning, code headers).

## Closure

Closure reviewer (independent), 2026-12-02. **Verdict: ACCEPT.** Every material finding, diagram gap and minor finding is closed. The only open item has an acceptable recorded reason: a run of `jax_functional_training.py` needs Optax, which is not installed here and must not be installed.

Build checked: `dist-review64` on http://localhost:4794, build started 18:54:46. All topic sources are older: the newest is `JaxFigures.jsx` at 18:38:59. Browser: Edge with a persistent profile set to a 32 px default font (computed `html` 32 px), at 390, 768 and 1280 px.

Evidence is in `scratchpad/closure/jax/`:
- `check.cjs` with `run{390,768,1280}.out` and `check-*.json`
- `states-*.txt`, `text-*.txt`, `svgtext-1280.txt`
- `shots/`
- `code.cjs` with `code-blocks-{390,1280}.json`
- `wbwhere.cjs` with `wb390.json` and `wb768.json`
- `recompute.py` with `recompute.out.txt`
- `rerun.lf.txt` and `leak.out`

### Programme output
- **Diagnostics run.** I reran `jax_transform_diagnostics.py` here (Python 3.12.8, NumPy 2.4.4, jax/jaxlib 0.7.2, CPU). It exits 0.
- **Comparison with the file.** After converting CRLF to LF, lines 1–22 match `jax_transform_diagnostics_output.txt` byte for byte: version, trace signatures, retrace flags, JVP 8/6 and masked sum 5. Only the ten `warm_seconds` timings differ. Timings change on every run, and the prose says "yours will differ". The structure and orders of magnitude match, so the file is a real run and was not edited by hand.
- **Rendered output.** Once loaded, the output block's text equals the file exactly. The rendered `.py` blocks also equal the public files.
- **Training programme.** No output is shown for `jax_functional_training.py`. The prose about it is honest:
  - `initial_loss` 5.5 and gradient (−5, −1) are deterministic.
  - `after_40_updates` and `final_loss` are said to match carry 40 "to the drawing's precision". The programme asserts parity with Optax at 2 × 10⁻⁶. Optax's SGD momentum (v′ = μv + g, p′ = p − ηv′) is the same recurrence, so that claim is safe at four decimals.

### Recomputed with JAX 0.7.2
- **Gradient.** Residuals [3, 1, −3, −5]; r·x [−6, −1, −3, −10]; loss 5.5; gradient (−5, −1); next (0.5, 0.1) with loss 3.2175. A rate of 1 gives (5, 1) with loss 11.25. All match.
- **vmap.** Per-example leaves w [−6, −1, −3, −10] and b [3, 1, −3, −5], with means −5 and −1. These match the figure's None/0/0 columns.
- **make_jaxpr.** The output is `{ lambda ; a:f32[4]. let b:f32[4] = mul a a; c:f32[] = reduce_sum[axes=(0,)] b in (c,) }`. The figure's recipe matches it token for token; only the indentation width differs. The cache is keyed `f32[4]`. `jnp.where` gives the mask F F T T, kept values [0, 0, 2, 3] and sum 5.
- **scan carry** (η = 0.1, μ = 0.8, float32 scratch update). Pre-update losses are 5.5, 3.2175 and 0.923481 (drawn as 0.9235).
  - Carry 1 is (0.5, 0.1 | −5, −1); carry 2 is (1.275, 0.27 | −7.75, −1.7).
  - Carry 39 is (2.000535, 0.987939 | −0.144251, 0.010225), drawn as (2.0005, 0.9879 | −0.1443, 0.0102).
  - Step 40 records 7.30866 × 10⁻⁵, which is the loss at carry 39.
  - Carry 40 is (2.011941, 0.988328 | −0.114063, −0.003881). Its recomputed loss is 2.4637 × 10⁻⁴ (drawn as 2.46 × 10⁻⁴).
  - All drawn values and the prose about them are correct.
- **Key split tree.** The tree matches the code's split sequence.
- **x64 off.** Requesting float64 with x64 disabled gives float32 and a warning. The dtype choice and §9 are therefore right.
- **Practice A.** Loss 2.5, gradient (−1, −2), next (1.2, 0.4), loss 1.6.
- **Practice B.** `in_axes=(0, None, None)` gives [3.5, 0, 1]. The silent `(0, 0, 0)` gives [0.5, 0, 0.5]. With four measurements, vmap raises a ValueError about inconsistent sizes.
- **Practice C.** 3 and 0.

### Practice leaks
I searched the rendered body before §10, the SVG text and aria labels, and every recorded lab state (843 per width) for each practice's setup and answers.
- The only hits are coincidental numbers (for example 2.3.5 in a version pin, f(2.5), 1.275 and the gradient lab's own values).
- No lab can reach a practice: the gradient lab's four measurements are fixed, and no lab maps parameters or uses the practice batches.
- I opened and read all four solutions; they are correct.
- There are no presets and no graded check, reveal or submit gates.

### Layout and labels
Checked at 390, 768 and 1280 px with the 32 px font:
- **Static drawings.** 10 SVGs and 174 labels: no small, outside or overlapping labels, no stroke or fill over a label, no literals and no raw TeX.
- **Gradient lab.** 632 states at each width: every w step and every b step (0.05), rate in 0.02 steps at five (w, b) corners, a quarter grid of w × b × η, typed extremes (out of range, too many decimals, non-numeric, empty) and the exact fit. Result: 0 drawing issues.
- **Cache lab.** 211 states at each width: every length × offset × dtype, in order, with the cache growing to all 14 signatures, then full-shelf replays and typed extremes. Result: 0 drawing issues.
- **Smallest label.** 14.6 px at 390, 24 px at 768 and 1280.
- **Scrolling and overflow.**
  - Page `scrollWidth` equals the viewport at every width and in every state.
  - No drawing or table scrolls sideways. At 390 the lab table becomes cards.
  - Only code `pre` blocks and the one KaTeX display scroll, which are shared follow-ups. The only overflow reports come from the shared wrapper's visually hidden lab titles.
- **Controls.** The largest gap from a control to the drawing it changes is 538 px (0.64 screen) at 390 and 433 px at 1280, so none is more than one screen away.
- **Clipping and breaks.**
  - No clipped text and no console errors.
  - Rendered computed colours inside `.jx-lesson` include no green or olive. The palette is checked by hue; the cyan tracer is #7cc4d0.
  - No ordinary prose word breaks mid-word.
  - At 390, only identifiers longer than a full line break: `jax.value_and_grad(loss)`, `TracerBoolConversionError` and the programme file names in prose. Those use `overflow-wrap: break-word`.
  - The shared code-download headers break file names with `overflow-wrap: anywhere` from `lesson-code.css`. That belongs to the shared code-header follow-up, not this topic.
- **Source scans.**
  - `find-jsx-comma-text` is clean on all four .jsx files.
  - The JSX line-break run-on scan (closing inline tag then a word, or a word then an inline tag) has no hits.
  - The rendered text has no letter–number run-ons.
- **Wording.**
  - No process or author words.
  - "recorded" appears only in its subject sense: scan's recorded outputs, recorded operations, a recorded root key.
  - No internal IDs, and the file names are plain.

### Remaining
- None blocking.
- Shared follow-ups noted, not blocking: code `pre`/KaTeX sideways scroll at 390, and code-download headers breaking file names via `overflow-wrap: anywhere`.
- Observation only: the jaxpr in the drawing uses two-space indentation where `make_jaxpr` prints four.
