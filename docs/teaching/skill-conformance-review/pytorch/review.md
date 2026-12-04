# PyTorch — skill-conformance review

Reviewed: 2026-12-02, source as of commit 3f426dcd plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed (all unmodified in the working tree):
- `src/learn/data/topics/pytorch.jsx` (2026-09-28 05:09);
- `src/learn/components/lesson-labs/PyTorchLabs.jsx`, `pytorch-labs.css`, `src/learn/data/pytorch-models.js` (2026-09-28), shared `NeuralLessonElements.jsx`, `neural-lesson-elements.css`, `neural-lesson-neutral.css` (2026-09-24/26);
- `public/learn-code/pytorch/pytorch_workflow.py`, `pytorch_state_and_gradients.py`; data `public/learn-assets/neural-training-diagnostics-reproducible-experiments/wine.csv`.

Build checked: `dist-review11` on http://localhost:4798. `index.html` is dated 2026-11-28 13:04; every topic source is older (newest 2026-09-28; `RemoteCodeBlock.jsx` 2026-10-22, `LessonElements.jsx` 2026-11-27), so the rendered page is current and the source was judged as rendered.

Ledger: revision 1, both phases complete on 2026-09-28 (record `docs/teaching/core-frameworks/pytorch/design.md`, independent review `independent-review.md`), plus shared presentation reviews (reader text size 2026-10-22, tables and code 2026-11-27); `nextAction` "None for this completed increment". `docs/teaching/core-frameworks/README.md` lists it Complete/Complete. No unfinished plan or redesign for this lesson exists in `docs/teaching/`.

Classification: **older revision that needs a reading-flow rework**.
- Three framed labs (`.neural-lab`: border, background, "LIVE EXPLORATION" eyebrow, H3 title) and two framed text-box "figures" (`.pytorch-shape`, `.pytorch-state`).
- The page has no drawing at all (0 SVGs): the tensor, the autograd graph and the network are never drawn.
- Fixed-px text inside labs and figures (21 px lab titles, 14 px tables, 12–16 px figure text) that ignores the reader's font.
- A hand-edited programme output.

Programme reruns (Python 3.12.8, NumPy 2.4.4, **torch 2.6.0+cu124 installed** run on CPU; JAX 0.7.2 installed; TensorFlow, Optax and Flax not installed; the page states NumPy 2.3.5, PyTorch 2.14.0+cpu, Python 3.12.14):
- `pytorch_workflow.py --data wine.csv --checkpoint wine-model.pt`: exits 0 and prints a JSON object (`versions`, `split_rows`, `first_batch_loss_error`, `first_batch_max_gradient_error`, `first_batch_max_update_error`, `selected_epoch`, `test`, `reload_max_logit_error`). Its values agree with the page (105/36/37, gradient error 1.1102e-16, epoch 118, cross-entropy 0.4797735, accuracy 0.8918919, reload 0), but **the shown block is not this stdout**: it is a hand-written seven-line summary titled "Recorded CPU run, rounded for reading". It cannot be byte-compared and must be replaced by a real run (see finding 1). The JSON also prints the local versions, so its first lines will differ by environment.
- `pytorch_state_and_gradients.py`: exits 0; the page shows no output for it; its printed values match the prose (accumulated gradients [−2.5, −5], eval tracks gradients true, train + no_grad false, gradcheck true, VJP [1.2, 1.4], HVP [1.08, 5.88]).
- `gradient_update.py` (inline): prints `1.25 -2.5` and `1.25`, matching its comments.

Evidence: `scratchpad/review/cml20/pt/` (capture at 390/768/1280, scan, near, textclip, minfont, labelcheck, selects), `scratchpad/review/cml20/run/pt-*`, `rerun-report.json`. Screenshots in this folder: `shape-figure-arrows-over-text-390-32px.png`, `shape-figure-midword-break-1280-32px.png`.

## Material findings

1. [D] The displayed programme output is hand-edited. §7's block "Recorded CPU run, rounded for reading" (pytorch.jsx:102–108) renames fields, rounds values and adds arithmetic ("test accuracy: 33 / 37 = 0.891892") that `pytorch_workflow.py` never prints; the programme prints JSON. Fix: either change the programme to print exactly these lines and show its real stdout, or show the JSON it prints; rerun and paste verbatim, and drop "Recorded" and "rounded for reading".
2. [C] The basic objects are never drawn. The page contains no SVG or other drawing; its two figures are text in boxes.
   - `TensorShapeFigure` is an `<ol>` of four text cards joined by CSS "→" glyphs; `ModuleStateFigure` is two bordered bullet lists. Neither draws a tensor, a layer or a graph.
   - The autograd graph (leaf w, operations, saved tensors, `.grad` accumulation, the reverse pass) is described only in prose, although §3 is built on it.
   - The two-layer network and the reverse pass shapes (§5) are a formula block and a four-row table.
   - The storage lab's cell grids are the only object pictures.
   - Fix: see diagram gaps 1–3.
3. [C] Reading flow: framed labs and framed figures. `.neural-lab` has a border, a background, a "LIVE EXPLORATION" eyebrow and an H3 title; `.pytorch-shape` and `.pytorch-state` are bordered boxes. The gradient lab has five controls (weight, rate, reduction, passes, derivative connection) for several questions at once; the residual "rulers" have no axis labels or ticks ("Rulers share [−2,8]" is stated in a sentence). Fix: unframed, captionless-banner labs in the text; split the gradient lab into "accumulation" (passes) and "step size" (rate), each under a drawn loss curve with the current w, its tangent and the next w.
4. [D] Practice answers are on the page or in a reachable lab state.
   - **Practice 2** (w = 0, mean reduction, rates 0.2 and 1) is the gradient lab's own state: it prints loss 5, derivative −5, next weights 1 and 5 and losses 1.25 and 11.25, and the practice tells the learner to use the lab.
   - **Practice 3** (detached output, "converged"): §3 says "A loss detached from every trainable input has no derivative graph to traverse; backward raises … a connected parameter can have a genuinely zero derivative", and the lab's detached state prints "A missing gradient is not convergence" with an "Inspect zero error" (w = 2) button.
   - **Practice 5** (eval keeps gradients, no_grad keeps dropout): §6 states both, and the dropout lab prints "eval did not disable autograd" / "no_grad did not disable dropout".
   - **Practice 7** (what a resumable checkpoint needs): §7 lists "optimizer/scheduler state, relevant random-generator state, data order or sampler position and the step/epoch boundary".
   - Fix: P2 on a different fixture (e.g. x = [1, 3], y = [3, 9]) outside the lab; P3, P5 and P7 as transfer tasks the body does not answer (e.g. a frozen embedding that must still receive gradients for a probe; BatchNorm statistics under eval vs no_grad; resuming mid-epoch with a `RandomSampler` and gradient accumulation).
5. [E] Narrow layout and fixed-px text at a 32 px default font.
   - The shape figure stacks at 390 px but the prose says "Read the diagram left to right"; its "→" glyphs become "↓" arrows drawn over the first word of each card ("Subtract", "Linear") (`shape-figure-arrows-over-text-390-32px.png`).
   - At 1280 px the card headings break mid-word: "Measurem|ents" (`shape-figure-midword-break-1280-32px.png`).
   - Lab titles are 21 px, lab tables and captions 14 px, figure notes 14 px, cell indices 12 px (`neural-lesson-elements.css`, `pytorch-labs.css`) — fixed sizes that shrink to well under half the 32 px body text; every lab select clips its option text at every width — 7–8 options, e.g. "Transpose view — shared storage", "Contiguous transpose — copied storage", "Output connected to w", "Mean half-squared error" (`pt/selects.json`).
   - No page overflow and no text clipped outside the viewport (`pt/textclip-390.txt`); the 11 px "LIVE EXPLORATION" eyebrow is the only text under 12 px at 390 px.
   - Fix: rem-based sizes; wording "from top to bottom when stacked" or name the stages; draw the flow as a real diagram (gap 1).
6. [B] Author and process language: "The written companion was checked for this lesson; video viewing is an optional learning route"; "Recorded CPU run"; "The native run for this lesson used …"; ownership wording "The later data-processing lesson owns streaming…", "The Training Diagnostics checkpoint investigation owns that broader contract", "The earlier autodiff lesson's chain-rule reasoning". Fix: "Running the programme with … prints"; "is taught in …".

## Diagram and illustration gaps

1. The forward pass as objects (§1, `TensorShapeFigure`) — currently four text cards. Proposed drawing: a B × 13 measurement block (rows = examples), the 13 × 12 weight matrix, the B × 12 hidden block with a ReLU mask, the 12 × 3 weight, the B × 3 logits block and a B-long label vector meeting at the scalar loss; one highlighted row traced through all blocks.
2. The autograd graph and `.grad` accumulation (§3) — currently prose, a formula and a code block. Proposed drawing: leaf w and constants x, y feeding mul → sub → square → mean × 0.5 → loss; reverse arrows carrying 1 → … → contributions −1 and −4 → w.grad −2.5; a second pass adding another −2.5 into the same `.grad` box (−5), and the detached variant with the edge cut and no path to w.
3. The module ownership tree (§4, `ModuleStateFigure`) — currently two bullet lists. Proposed drawing: `WineClassifier` root with `hidden` and `output` Linear children owning weight/bias parameter leaves (with shapes and counts 156, 12, 36, 3) and the `center`/`scale` buffers on a separate branch; two outlines showing which leaves `parameters()` and `state_dict()` collect.
4. Train/eval versus grad recording (§6) — currently prose and the dropout lab. Proposed drawing: a 2 × 2 grid (train/eval × recording on/off) with the dropout mask and a graph edge drawn or absent in each cell.

## Minor findings

1. Practices 2–7 have no hint.
2. `GradientStateLab`'s "Loss after that step" prints 0.70313 while §3 says 0.703125; use significant digits.
3. §8's device excerpt and §9's directional products would benefit from small drawings (host/device memory boxes with the transfer arrow; a VJP as an output weighting pulled back), nice to have.
4. Code blocks scroll sideways at all widths (shared code-presentation follow-up; noted, not blocking).

## Verified clean

- Coverage: all five blueprint outcomes are taught (shape/stride/alias/copy; accumulation, graph lifetime and updates; manual vs library derivatives and SGD; held-out Wine experiment with saved preprocessing and reload; train/eval vs recording, custom derivative checks, directional products).
- Numbers recomputed with Python -B and the reruns: strides [3, 1] and [1, 3]; broadcasting [[0, −1], [1, 0]]; loss 1.25, gradient −2.5, w 1.25, new loss 0.703125; accumulated −5; 156 + 12 + 36 + 3 = 207 and 91 + 7 + 21 + 3 = 122; Practice 1 (offset 5 → [1, 2]), Practice 2 (L = 5, g = −5, 1.25 and 11.25, stable for 0 < η < 0.8), Practice 6 (6 vs 4); VJP [1.2, 1.4]; HVP [1.08, 5.88].
- `node scripts/find-jsx-comma-text.mjs` on `pytorch.jsx` and `PyTorchLabs.jsx`: no hits. No raw `_`, `^` or TeX; no undefined/null/NaN/Infinity; no page overflow and no console errors at 390, 768 or 1280 px.
- All seven practice solutions were opened and read; they are correct.

## Corrections

Fixer, 2026-12-02. The lesson was rebuilt as an unframed reading flow on the model of the dbscan and bias–variance lessons. Files: `src/learn/data/topics/pytorch.jsx` (rewritten), `src/learn/components/lesson-labs/PyTorchLabs.jsx` (rewritten), new `PyTorchFigures.jsx` and `PyTorchShared.jsx`, `pytorch-labs.css` (rewritten, rem-based), `pytorch-models.js` (models for the new drawings plus the forward-trace constants). The topic no longer imports `NeuralLessonElements.jsx`, `neural-lesson-*.css` or `LessonTable`; no shared file was edited. The programmes (`pytorch_workflow.py`, `pytorch_state_and_gradients.py`) and the frozen `native-evidence.json` are untouched; `scripts/verify-pytorch-lesson.py` was not run because it rewrites that receipt.

Material findings:
1. Hand-edited output: the "Recorded CPU run, rounded for reading" block is gone. §7 now shows the verbatim stdout of `python -B pytorch_workflow.py --data wine.csv --checkpoint wine-model.pt` run here (Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0+cu124 on CPU; the JSON prints those versions as its first lines and is shown exactly as printed), file name `pytorch_workflow-output.txt`, followed by a key-by-key reading (33/37 = 0.8918918918918919; gradient and update differences 1.1 × 10⁻¹⁶ and 6.9 × 10⁻¹⁸). §9 now shows the real stdout of `pytorch_state_and_gradients.py`; §3 shows the real output of the inline `gradient_update.py` (`1.25 -2.5` / `1.25`); §4's inspection excerpt became a runnable `inspect_model_state.py` (imports `WineClassifier` from the programme) with its real output. Outputs were inserted programmatically from the captured stdout (CRLF→LF only, `scratchpad/fix-pt/insert_outputs.py`). The stale sentence naming NumPy 2.3.5, PyTorch 2.14.0+cpu and Python 3.12.14 was removed. Raw captures: `scratchpad/fix-pt/run/*.stdout.txt`.
2. Basic objects drawn: four new static drawings and four lab drawings, all measured-width SVG (7 canvases on the page before any lab interaction; 0 before); see the diagram gaps below.
3. Reading flow: no `.neural-lab` frame, eyebrow or visible H3; labs use the shared `Investigation` wrapper (title screen-reader only) with a lead question in the prose before each; figures are unframed `figure`s with captions after them. The five-control gradient lab was split into (a) the autograd-graph lab (passes 1/2/3; output connected/detached) and (b) a step-size lab on a drawn loss curve L(w) = 1.25(w − 2)² with labelled axes and ticks, the current w, the tangent (slope g), the step arrow and w′ (controls: w and η). Preset buttons removed; 1–2 controls per lab, directly under the drawing (gap 19 px with a 32 px font, 10 px at 16 px).
4. Practice leaks: P2 now uses a sensor-gain example x = [1, 3], y = [3, 9] (L = 22.5, g = −15, rate 0.1 → 5.625, rate 0.5 → 50.625, loss falls exactly for 0 < η < 0.4), unreachable in any lab (the lab fixture is fixed at x = [1, 2], y = [2, 4]). P3 is now a frozen-embedding saliency task (None versus zero; `emb(ids).detach().requires_grad_()` plus `autograd.grad`). P5 is now BatchNorm under `no_grad()` without `eval()` (outputs ≈ [−1.2247, 0, 1.2247], running mean 0.4, running variance 1.3; after `eval()` ≈ [2, 4, 6]). P7 is now a mid-epoch resume with gradient accumulation (14 steps after batch 56, partial `.grad` from batches 57–58, the generator state at the epoch start); §7's checkpoint paragraph no longer lists the full resume contract. Library behaviour was run with torch 2.6.0 (`scratchpad/fix-pt/run/behaviours.py`: detached backward raises; frozen table leaves grad None and `autograd.grad` on the looked-up vectors works; the BatchNorm numbers; restoring the generator state reproduces the remaining batches). The numbers are rechecked by `forward-trace-check.py` in this folder. The body, captions, drawings, programme outputs and every lab state were scanned against the new setups and answers: none appear.
5. Narrow layout and fixed px: all lesson text is rem-based or sized from the measured column (drawing labels at least 13 px, up to 0.75 rem, with a dark halo). The stacked "→/↓" text figure is replaced by a drawing whose prose says "follow the outlined row" (no left/right wording). Selects were replaced by button groups, so no option text can clip. Smallest drawing label measured: 14.6 px at 390 px with a 32 px font, 24 px at 768/32, 24 px at 1280/32, 13 px at 1280/16.
6. Author and process language removed or reworded: "written companion was checked…", "Recorded CPU run", "The native run…", "owns streaming…" (now "taught in Data Processing & Loading"), "owns that broader contract" (now "is taught in"), "earlier autodiff lesson" (now a link to Backpropagation & Automatic Differentiation), "connecting the earlier browser investigations". Rendered prose was rescanned for new/original/earlier/unchanged/retained/preserved/witness/supplied/accepted/fixture: no hits remain; "recorded" (autograd sense) and "owns" (module-ownership sense) are subject uses.

Diagram gaps:
1. Forward pass (§1, `ForwardPassFigure`): X [B, 13] → × W₁ [13, 12] → + b₁, ReLU: H [B, 12] (real ReLU pattern: violet positive, dashed zero) → × W₂ [12, 3] → S [B, 3] logits with numbers, y labels and per-row losses → L = 1.98; wine 114 traced (row outlined in X, H and S; the W₁ column and the true-class W₂ column outlined). The data are four real training rows (row_id 56, 114, 139, 84) through the programme's seeded starting weights, recomputed by `forward-trace-check.py`. Two-row horizontal layout when 10 px cells fit, otherwise stacked top to bottom.
2. Autograd graph (§3, `AutogradLab`): leaf w → × x → wx → − y → r → ² → r² → mean, × ½ → L, forward values plus orange reverse values (1, [0.25, 0.25], [−0.5, −1], [−0.5, −1], −0.5 + (−2) = −2.5), a `w.grad` box that accumulates −2.5 per pass (−5, −7.5), and the detached variant with the edge cut (×), no reverse arrows, "no grad_fn: backward() raises" and `.grad` None.
3. Module tree (§4, `ModuleTreeFigure`): WineClassifier → hidden/output Linear → weight/bias leaves with shapes and counts (156, 12, 36, 3) and the center/scale buffers (dashed violet); ticked brackets for `parameters()` (4 leaves) and `state_dict()` (6 leaves).
4. Train/eval × recording (§6, `ModeGridLab`): the 2 × 2 grid drawn for activations 1–4 with fixed uniforms; dropped units dashed with "× 0", kept units scaled; each cell states `output.requires_grad` True or False. One control (p); the eval cells come first so the cells p changes sit next to the slider.

Minor findings:
1. Hints added to Practices 2–7.
2. Readouts print significant digits (0.703125, not 0.70313).
3. Added a VJP drawing in §9 (`DirectionalProductFigure`: z → f → c · f, the cotangent pulled back to [1.2, 1.4]). The §8 host/device drawing was not added: the section is an integration excerpt with no device run here, and the review marks it nice to have.
4. Code blocks scrolling sideways: shared code-presentation follow-up, left alone as instructed. Every code and output block has a learner-facing file name.

Verification (build `dist-fix-pt`, preview on 7039, Edge persistent profile with default_font_size 32, plus 1280 at the default 16): `scratchpad/fix-pt/check.cjs` ran the bias–variance label/stroke/fill CHECK on every canvas and on a grid of all lab states (every choice × each slider at 0, ¼, ½, ¾, 1; 46 states per width): 0 issues at 390, 768 and 1280 (an "outside" y-tick label in the step plot at 768/1280 was fixed and rechecked); no page overflow, no sideways-scrolling drawing or table, no clipped button text, no literal undefined/null/NaN/Infinity, no console errors; drawing-to-controls gap 19 px for every lab at every width with the 32 px font and 10 px at 1280/16; the same checks at 1280/16 also gave 0 issues. The only clipped-text hits are KaTeX glyphs inside the §3 and §5 display equations at 390/32 (shared MathBlock panning follow-up). `node scripts/find-jsx-comma-text.mjs` on the four changed .jsx files: no hits. Results: `scratchpad/fix-pt/check-{390,768,1280}-profile32.json` and `check-1280-profile16.json`; screenshots in `scratchpad/fix-pt/shots/`.

Open: no review finding; the §8 drawing (minor 3) was not added, for the reason above.

## Closure

Closure reviewer (independent), 2026-12-02. Verdict: **not accepted — one material defect remains** (§2 storage drawing); everything else verified closed.

Build: `dist-review62` on http://localhost:4799 (build started 18:32:42; `index.html` 18:35). All topic sources are older (`pytorch.jsx` 18:03, `PyTorchLabs.jsx` 18:11, `PyTorchFigures.jsx` 17:53, `PyTorchShared.jsx` 17:51, `pytorch-models.js` 17:57, `pytorch-labs.css` 17:49); the served bundle contains the new Practice 2 text.

What was checked (evidence in `scratchpad/closure/pt/`):
- Programme outputs (`run/`, `cmp_outputs.py`): reran `pytorch_workflow.py --data wine.csv --checkpoint wine-model.pt`, `pytorch_state_and_gradients.py`, `gradient_update.py` and `inspect_model_state.py` (both scripts taken verbatim from the page's code blocks) with Python 3.12.8, NumPy 2.4.4, torch 2.6.0+cu124 on CPU. All four shown outputs are byte-identical to the fresh stdout (CRLF/final newline aside); the versions printed and stated agree. Programme files and docstrings have no revision/author words.
- Forward-pass figure: recomputed independently (`ftrace.py`, own split and initialization, not importing the fixer's check), and again through the programme's `WineClassifier` + `install_state` in torch: rows 56/114/139/84 are all training rows with labels [0, 1, 2, 1]; ReLU pattern, logits (3 dp), row losses [1.478, 2.202, 1.184, 3.056] and mean 1.9798 → 1.98 match the drawing and `pytorch-models.js`; wine 114's correct class has its lowest score and the second-largest loss. The outlined W₁ column (unit 1) and W₂ column (class 1) and the cyan y cells are consistent. `forward-trace-check.py` also passes; it reads correctly (it imports the programme's split/initialize, so my independent version was the real check).
- Labs: autograd −2.5 per pass (−5, −7.5) and detached backward raising "does not require grad and does not have a grad_fn" with `.grad` None, rerun in torch 2.6; reverse values 1, [0.25, 0.25], [−0.5, −1], −2.5 exact. Step-size lab: L = 1.25(w − 2)², tangent through (w, L) with slope 2.5(w − 2), w′ and its loss exact in all 779 states (w 0…4 by 0.1 × η 0…0.9 by 0.05); η = 0.8 gives the mirror point. Mode grid: all 19 p values; kept units 1/(1 − p) (e.g. 6, 8 at p = 0.5; 40 at p = 0.9). VJP drawing: f = [0.09, 0.49], c·f = −0.31, gradient [1.2, 1.4]. Module tree counts 156/12/36/3 and 26 buffer numbers.
- Practices 2, 3, 5, 7 (`practices.py`, torch 2.6): P2 22.5, −15, 5.625, 50.625, threshold 0.4 exact; P3 `emb.weight.grad` None, `autograd.grad(loss, emb(ids).detach().requires_grad_())` returns [3, 4], `autograd.grad` w.r.t. the frozen weight raises; P5 outputs [−1.2247, 0, 1.2247], running mean 0.4, variance 1.3 under `no_grad()`, eval outputs ≈ [2, 4, 6] with buffers untouched; P7 restoring the generator state at the epoch start reproduces batches 57+ (14 steps, 2 pending). None of these setups or answers appears in the body, captions, drawings, programme outputs or any of the 840 lab states (`states-*.txt`, `text-*.txt`); the step lab's fixture cannot reach the P2 fixture. All seven solutions opened and read; correct.
- Rendering (`check.cjs`, Edge persistent profile, default font 32 at 390/768/1280 and 16 at 1280; `shots.cjs`, `shots/`): 7 drawings; label/stroke/fill/overlap/outside checks 0 issues statically and in every lab state at every width; smallest drawing label 14.6 px at 390/32, 24 px at 768/32 and 1280/32, 13 px at 1280/16; no page overflow, no sideways-scrolling drawing or table, no clipped text or buttons, no literal undefined/null/NaN/Infinity, no console errors. Control-to-drawing gaps 78–436 px at 390/32 (all within one screen). Only code blocks and one KaTeX display scroll sideways (shared follow-up). The "raw TeX-ish" flag is the underscore in code identifiers (`requires_grad`, `grad_fn`, `no_grad`), not TeX.
- `node scripts/find-jsx-comma-text.mjs` on the four .jsx files: no hits. JSX line-break run-on scan (closing inline tag then word, word then inline tag): no hits. Banned-word scan: only "recorded" in the autograd sense and "unchanged" for an unchanged loss. Code blocks all carry learner-facing file names.

Remaining defects:
1. **Material — §2 `StorageDrawing` (PyTorchLabs.jsx, wires).** The wires do not start at t's cells: every wire begins at the top edge of its *column* (`y1 = L.rows.t - 2`, x = column centre), so the three wires of a column converge on one point above t[0, j]. The highlighted "t[1, 0]" wire visibly ends on t[0, 0], and no reader can tell which wire belongs to which cell, although the prose says "with a wire from every cell of t to the slot it reads" and "the wire from t[1, 0] lands on slot 1". In copy mode the prose says "the wires run straight", but the drawn copy wires cross (column 0 → slots 0, 2, 4; column 1 → slots 1, 3, 5) at every width (`shots/c390-storage-copy-m5.png`, `shots/c1280-storage-copy-m5.png`, `shots/c390-storage-view-12.png`). Required fix: give each t cell its own wire endpoint (e.g. a port on the cell's outer edge, or route the wires from each cell's side) so cell → slot is legible for all six cells, and reword the copy-mode sentence to what the drawing shows (t's rows occupy consecutive copy slots, under the "t row i" brackets) instead of "the wires run straight". Recheck labels/strokes at 390/768/1280 after the change.
2. Minor — Mode-grid readout at p ≥ 0.75 prints "the units with input 1 and 2 and 3 are dropped"; use "1, 2 and 3".
3. Minor — VJP drawing at 390/32 wraps the result vector as "[1.2," / "1.4]", and its derivative is written "∂/∂z" with no function; write "∂(c · f)/∂z" and keep the vector on one line (wrap before "=").
4. Minor — §7 "Running the two commands above … prints this JSON": the shown JSON is the first command's output only; say "the first command prints".
5. Minor — the mode grid's "u 0.1 … u 0.9" marks are not named in the key or caption; add "u: the fixed uniform draw" to the key.

## Corrections (closure round 2)

Fixer, 2026-12-02.

1. Material, §2 storage wires (`PyTorchLabs.jsx`, `StorageDrawing`): each cell of t now has its own wire. The wire leaves the cell's outer edge (column 0 on the left, column 1 on the right) at the cell's mid-height. It runs out to its own vertical lane (row 0 innermost, so no lane crosses a lower row's horizontal run), rises above t and goes to the slot its strides name. The highlighted t[1, 0] wire now starts on t[1, 0] and ends on slot 1 (view) or copy slot 2 (contiguous). The copy-mode prose no longer says "the wires run straight". It now reads: "the copy gets its own six slots, and each row of t occupies two consecutive slots under its 't row' bracket. The wire from t[1, 0] now lands on slot 2 of the copy, and base keeps its 2." Screenshots: `scratchpad/fix-pt/shots/r2-{390,768,1280}-storage-{view,copy}.png`.
2. Mode-grid readout: lists are joined properly ("the units with inputs 1, 2 and 3 are dropped" at p = 0.75; singular "the unit with input 1 is dropped").
3. VJP drawing: the derivative is written "∂(c · f)/∂z". The shared `wrap` now keeps every bracketed vector on one line and breaks before "=" rather than after it, so at 390/32 the label wraps as "∂(c · f)/∂z = [2 · 2z₁, −1 · 2z₂]" / "= [1.2, 1.4]" (`shots/r2-390-vjp.png`).
4. §7 now says "Running the first command above … prints this JSON".
5. The mode-grid key now names the marks: "u: the unit's fixed uniform draw; train() keeps it when u ≥ p".

Rechecked on a fresh build (`dist-fix-pt`, port 7039; the served bundle was confirmed current) with `scratchpad/fix-pt/check.cjs` at 390, 768 and 1280 with a 32 px default font and at 1280/16, every lab state in the grid (both storage modes × the value slider at 0, ¼, ½, ¾, 1). Label/stroke/fill/overlap/outside: 0 issues. No page overflow, no sideways-scrolling drawing, no clipped buttons, no console errors. Drawing-to-controls gap 19 px (32 px font) and 10 px (16 px). Smallest drawing label 14.6 px at 390/32. The only clipped-text hits are still the KaTeX glyphs of the §3 display equation at 390/32 (shared MathBlock panning). `find-jsx-comma-text` on the four .jsx files: no hits. Summary: `scratchpad/fix-pt/round2-checks.txt`.

## Closure recheck (2026-12-02)

Independent closure reviewer. Verdict: **ACCEPT**. The material §2 finding and all four minor findings from the first closure are closed, and the regression pass found nothing new.

Build: `dist-review65` on http://localhost:4797 (build started 19:03:31, `index.html` 19:05). Every topic source is older (`pytorch.jsx`, `PyTorchLabs.jsx`, `PyTorchFigures.jsx` and `PyTorchShared.jsx` 18:57, `pytorch-models.js` 17:57, `pytorch-labs.css` 17:49). Evidence: `scratchpad/closure/pt2/` (tools reused from `closure/pt/`, port changed).

1. §2 storage wires: closed. `wires.cjs` read the polylines, cell rectangles and labels in all 36 lab states (both modes × values −5…12) at 390/32, 768/32, 1280/32 and 1280/16:
   - In every state there are 6 wires from 6 distinct t cells. Each starts on its own cell's outer edge at mid-height and ends on the bottom of slot i + 3j (view) or 2i + j (copy). The value in each t cell equals the value in the slot its wire reaches.
   - Only one wire is highlighted: t[1, 0] → slot 1 (view) and t[1, 0] → copy slot 2 (contiguous()).
   - No wire segment crosses any text or enters any box. Wire endpoints are at least 45 px apart at 390 and 96 px apart at 768/1280. Lanes are at least 8 px apart at 390.
   - The only crossings are between straight diagonal runs in the middle of the gap above t: 3 in view mode and 6 in copy mode. They are not at endpoints, and every wire can be followed in the screenshots (`shots/c{390,768,1280}-storage-{view,copy}-{-5,2,9,12}.png`).
   - The copy-mode prose matches the drawing: t's rows sit in consecutive copy slots under the "t row" brackets, the wire lands on slot 2, and base keeps 2.
2. Mode-grid readout: closed. All 19 p steps were read. p < 0.15 reads "no uniform is below p". p 0.15–0.40 reads "the unit with input 1 is dropped". p 0.45–0.70 reads "the units with inputs 1 and 2 are dropped". p 0.75–0.90 reads "the units with inputs 1, 2 and 3 are dropped". The drawing matches, for example 4/0.25 = 16 at p = 0.75 (`shots/c390-mode-p0.75.png`).
3. VJP drawing at 390/32: closed. The label reads "∂(c · f)/∂z = [2 · 2z₁, −1 · 2z₂]" with "= [1.2, 1.4]" on the next line. Both vectors stay unbroken (`shots/c390-6.png`).
4. §7: closed. The text reads "Running the first command above on the CPU, … prints this JSON."
5. Mode-grid key: closed. It reads "u: the unit's fixed uniform draw; train() keeps it when u ≥ p".

Regression pass (`check.cjs`, Edge persistent profile at 390/768/1280 with a 32 px default font and 1280 at 16; 840 lab states per width):
- 7 drawings. The label, stroke, fill, overlap and outside checks found 0 issues statically and in every state. The smallest drawing label is 14.6 px at 390/32. The key's 13 px "u" glyph in the legend swatch is at least 12 px.
- No page overflow, no sideways-scrolling drawing or table and no clipped text or buttons. Only code blocks and one KaTeX display scroll, which is the shared follow-up.
- No console errors and no literal undefined/null/NaN/Infinity.
- The "raw TeX-ish" flags are underscores in code identifiers. The `nt-lab-label` overflow hits are the screen-reader-only titles.
- Every control is 39–436 px below its drawing.
- `find-jsx-comma-text` on the four .jsx files and the JSX line-break run-on scan: no hits.
- Banned words: only "recorded" (autograd sense) and "unchanged" (unchanged loss).
- Practice setups and answers (P2 22.5/5.625/50.625 and x = [1, 3], y = [3, 9]; P5 1.2247; P7 batch 56) appear only inside §11 practice. They do not appear in any lab state, and there are no graded gates.
- `pytorch_workflow.py --data wine.csv --checkpoint wine-model.pt` was rerun with Python 3.12.8 and torch 2.6.0+cu124 on CPU. Its stdout is byte-identical to the shown output (`run/wf.txt`, `cmp_outputs.py`).

Remaining: none.
