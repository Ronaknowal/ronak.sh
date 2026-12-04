# Backpropagation & Automatic Differentiation — skill-conformance review

Reviewed: 2026-12-03, source as of commit 3f426dcd plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed (all unmodified since 2026-10-04):
- `src/learn/data/topics/backprop.jsx` (2026-10-04 14:27; the stable topic id is `backpropagation-automatic-differentiation`);
- `src/learn/components/lesson-labs/` `BackpropBeginnerFigures.jsx`, `BackpropFigures.jsx`, `BackpropIntuitionFigures.jsx`, `BackpropLabs.jsx` (10-04), `BackpropComputationDiagrams.jsx`, `BackpropShared.jsx` (10-03), `MechanismProgram.jsx` (09-28), `LessonFlow.jsx`, CSS (`backprop-*.css`, `lesson-flow.css` 10-22);
- `src/learn/data/backprop-models.js`, `backprop-training.js`, `backprop-mechanism-program.js` (09-24); `public/learn-assets/backpropagation/` (`teaching-autodiff.py`, `engine-library-bridge.py`, `author-calculations.py`, `calculated-inputs.json`, seven snippet programmes listed in `programs.json`, `digits-400.csv`, `data-provenance.md`).

Build checked: `dist-review11` on http://localhost:4798. `index.html` is dated 2026-11-28 13:04; every topic source is older, so the rendered page is current and the source was judged as rendered.

Ledger: revision 8, both phases complete 2026-10-04 (record `docs/teaching/deep-learning-beginner/backpropagation-automatic-differentiation/reading-flow-revision.md`, with `reading-flow-review.md` and its closure); beginner revision 2026-09-29 and visual-foundations pass 2026-09-30 preserved; shared presentation reviews 2026-10-22 and 2026-11-27. `nextAction`: reading-flow revision implemented, reviewed and integrated. `scope.json`: "current-but-pre-skill-update". No unfinished plan or redesign: the record's "Open items" (phone diagram text, title overflow, "independent review still to come") were followed by the independent review and closure on 2026-10-04; the small-text item is still visible (finding 2).

Classification: **recent revision (reading-flow, 2026-10-04) that needs targeted fixes, not a reading-flow rework.** The opening is strong: the one-neuron circuit drawn forward and backward with role colours and orange dashed sensitivities, the nudge chain, the multiply pullback, the shared-reuse graph lab, the 2-2-2 network wiring with a backward view. The remaining problems are the array half of the lesson (shapes, broadcasting, matrix products and the engine are text and tables), tables that scroll at every width, practice leaks and revision words.

Programme reruns (Python 3.12.8, NumPy 2.4.4, scikit-learn 1.7.2, torch 2.6.0+cu124; nothing installed; the page names NumPy 2.3.5, scikit-learn 1.9.1, PyTorch 2.14.0, and the data file records Python 3.12.14):
- `engine-library-bridge.py` (shown under "Recorded output from the tested CPU environment"): runs; stdout **byte-identical** to the shown block.
- `teaching-autodiff.py`: runs; its XOR and digit traces are **identical** to the values drawn and tabulated in the training figure (`backprop-training.js`), including 112/120 at 500 updates.
- The seven displayed snippets (central differences, accumulation, JVP/VJP, Hessian-vector product, custom hard sigmoid, microbatch means, checkpointing) and their downloadable twins all run; every value stated in the prose or the finite-difference table is reproduced (6, 12, 6; (0.21, 0.295520, 0.49), (1.3, 0.955336, 2.8), (−0.255336, 3.1), 5.944664; (1.3, 4.5), (4, 13); True, (0, .2, .2, .2, 0); −44, −44, −76.666…; True; the h-sweep table).
- `author-calculations.py` runs; every key it prints has the same value in the linked `calculated-inputs.json` (the JSON additionally holds network-check, nonsmooth, primitive, finite-difference, XOR and version keys written by the earlier run).
- No shown output is hand-written; none is shown as stdout without a programme behind it.

Evidence: `scratchpad/review/dl0104/bprop/` (`cap/` screenshots and reports at 390/768/1280 with a real 32 px default font, `runall.out` with the FlowLab sweep), `scratchpad/review/dl0104/run/bprop/` (`prog/*.stdout.txt`, `snip/*.stdout.txt`), `scratchpad/review/dl0104/recompute.out`. Screenshots in this folder: `shape-figure-text-and-scrolling-table-1280-32px.png`, `shared-graph-tiny-labels-390-32px.png`, `engine-order-chips-table-1280-32px.png`.

## Material findings

1. [D] Practice answers are printed or reachable.
   - **Practice 1** (u = x², L = u − 0.5u at x = 2): Investigation B's sliders reach x = 2 and c = −0.5 (both on the 0.25 grid) and print L, ū and dL/dx — the whole solution.
   - **Practice 3** (worked network with class A true) ends "Check your values in the lab": the worked-network lab switches the true class to A and prints every sensitivity; §3's prose already gives the key ("switching the true class to A … multiplies every sensitivity by the same factor, −0.0180/0.9820").
   - **Practice 4** (line fit, gradients −2 and −1, learning-rate 1 raises the loss) is stated in full in Investigation A's lead ("the residuals are 0 and −1, so the gradients are −2 and −1 … at 1 it rises to 12.5") and reachable in the lab at rate 1.
   - **Practice 5** (ReLU at 0 vs 10¹² + x): §4 states both diagnoses ("At ReLU 0 the symmetric finite difference is 0.5 while the §2 corner convention gives 0; neither is a true derivative"; "That exposes an unsuitable numerical check, not a wrong derivative"), and Investigation C shows the 10¹² + x case at h = 10⁻⁵.
   - **Practice 7**: §6 states "Differentiating gradient.sum() would produce H1, not the Hessian diagonal".
   - Fix: change each to a case the page and labs cannot show — e.g. practice 1 with a three-way reuse (L = u + 2u − u·u), practice 3 on a different input where unit 2 is on, practice 4 with three points and a rate between the stable and unstable values, practice 5 with a cubic at 0 and a float32 offset, practice 7 for a non-symmetric mixed function; remove "Check your values in the lab".
2. [E] Rendering at 390/768/1280 with a 32 px default font (closure bar):
   - Thirteen `BackpropTable` tables (`.backprop-table`, fixed 960 px) scroll sideways at every width, several with a "Scroll the table horizontally" instruction; three of them are figures (the shapes figure's object table, the engine buffer table, the training figure's XOR and digit tables) and one is the finite-difference table. In the engine figure the L column, where the seed 1 appears at step 1, is off-screen, so the drawn state contradicts the caption "sets L.grad = 1" until the reader scrolls (`engine-order-chips-table-1280-32px.png`).
   - Labels below 12 px at 390: Investigation A's plot 11.4 px (10 of 17), Investigation B's graph 10.2 px (`shared-graph-tiny-labels-390-32px.png`), the worked network's "off" 9.8 px.
   - Lines through labels (labelcheck-fill, every control at both ends and each step state): in the backward wiring view a dashed edge crosses "−1.964" and "3.928" at the default state and "7.999" and "1.5" at x₂ = 4 (all widths); in Investigation B at c = −3 the "× −3" label overlaps "∂L/∂u = 1 + −3 = −2", which is itself crossed by the operation box, and a path runs through "−3" (390 and 1280); at c = 3 the box border runs through "∂L/∂u = 1 + 3 = 4" at 390.
   - The shapes figure breaks "∂L/|∂W₁" across lines.
   - Fix: let `BackpropTable` stack rows below 40 rem like the shared `LessonTable`, or replace the figure tables with drawings (gaps 1–3); give the 390 layout of Investigations A and B larger type or a taller viewBox; offset or halo the crossed edge labels; keep math tokens unbreakable.
3. [B] Revision/author/process words attached to programmes, runs, files and outputs: the link text and file names "complete same-state checking program" → `author-calculations.py` and "recorded calculations" → `calculated-inputs.json`; "The author checks compared every parameter …"; "Recorded output from the tested CPU environment" (MechanismProgram label); "The recorded output of both runs"; figure captions "Recorded CPU runs from the downloadable …", "XOR recorded errors and outputs", "Digit recorded observations", "Dots are recorded samples", "Recorded by running the unchanged downloadable teaching-autodiff.py"; "At rate 0.2 the recorded loss moves …"; "these saved Python values"; "The complete custom-operation program is among the replayed native examples"; "The fixed three-row, two-feature fixture"; "No unexecuted extension result is supplied as a measured output"; and in the resources "its accompanying video walkthrough was not reviewed here", "The reviewed introductory text …; Video playback was not independently reviewed". Also a source comment calls itself the "Production source … full-mode content checkpoint" (not learner-facing). Fix: rename the files (`gradient-checks.py`, `gradient-checks-output.json`) and re-run, subject wording ("Output of the bridge on a CPU:", "logged values", "the three-row example"), drop the review-process notes.
4. [C] The array half of the lesson is told in text and tables, not drawn (failure mode 15): `BackpropShapeFigure` is forward/backward sentences plus a shape table (`shape-figure-text-and-scrolling-table-1280-32px.png`); `BackpropBroadcastFigure` is glyph arrows (↙ ↓ ↘) around numbers, never the 3 × 2 grid with the bias strip; `MatrixSensitivityFigure` is a table; `EngineOrderFigure` draws the graph as text chips beside a buffer table, so the §2 graph the engine is replaying is not the drawing the learner already knows; `BackpropProductsFigure` (JVP/VJP) is two tables; `BackpropCheckpointFigure` is a list. Fix: diagram gaps 1–5.

## Diagram and illustration gaps

1. Batch backward pass as tensors (§3, replaces `BackpropShapeFigure`'s text) — X (N × D), W₁ (D × H), Z₁/A₁ (N × H), W₂ (H × C), Z₂/P (N × C) drawn as grids to scale with the module's role colours; backward arrows in orange labelled with the products XᵀG₁, A₁ᵀG₂, G₂W₂ᵀ, the bias gradients as a column-sum bar under each N-row grid, and the contracted index highlighted on each product. One example row traced through in a thicker outline, matching the 2-2-2 worked network.
2. Broadcast as a grid (§3) — the 3 × 2 output grid with the bias strip b = (b₁, b₂) above it and ghost copies down the rows (forward), then G's three rows in orange collapsing into the strip (9, 12) (backward).
3. Matrix-product reuse (§3) — A (N × D) and B (D × H) with one entry A_ik highlighted, its row of outputs Y_i: lit, and the G entries it sums over; the same for B_kj down its column; replaces the table.
4. Engine replay on the §2 graph (§3) — redraw `EngineOrderFigure` as the §2 graph (x, ×, u, ×2, +, L) with each node's `.grad` buffer drawn beside it and the reverse sweep numbered on the nodes; the step control lights the pullback and the buffer it changes.
5. JVP/VJP (§6) — the 3 × 2 Jacobian as a grid, v entering on the right as a column and producing Jv (forward, grey), u entering on the left as a row and producing Jᵀu (backward, orange), with the two inner products meeting at 5.944664.
6. Activation checkpointing (§6) — the eight-op chain as boxes with saved boundaries 0, 4, 8 filled and the recomputed segment redrawn during backward (a time axis), replacing the list.

## Minor findings

1. The engine figure's reverse-sweep chip "c" names the constant that the forward row calls "2 (constant)".
2. Pinned install versions (NumPy 2.3.5, scikit-learn 1.9.1, PyTorch 2.14.0) are newer than many stacks; every programme ran unchanged on the older local stack.
3. KaTeX displays and code blocks scroll sideways (shared follow-up, not blocking).
4. Practice 6 is a column lookup in the printed J; acceptable as a warm-up.

## Verified clean

- Coverage: chain rule from nudges, reverse accumulation and topological order, local rules with saved values, broadcasting and matmul pullbacks, cross-entropy logit gradient, a worked network forward/backward, an engine with a real training run, finite-difference checking and its two error sources, autograd policies (accumulation, retain/create graph, detach/no_grad/eval), JVP/VJP, HVP, custom functions and surrogates, microbatch weighting and checkpointing.
- Correctness (`recompute.out`, programme runs): neuron circuit 8/4/12, step to w 2.2, b −1.4, loss 2; worked network p = (0.9820, 0.0180), loss 4.0181; tanh variant p(A) 0.812, loss 1.674, slopes 0.071 / 0.786, ∂L/∂z₂ 0.639; practice 3 (−0.0180, 0.0180), (−0.0360, −0.0180), −0.0719; J, Jv, Jᵀu and the duality; finite-difference table to the printed digits; microbatch −44 and −76⅔.
- `node scripts/find-jsx-comma-text.mjs`: no hits; JSX run-on scan: only attribute false positives. No raw `_`/`^`/TeX (the one regex hit is the word "undefined" in prose); 0 console errors; no page overflow; html computed 32px; no card frames; no prediction/reveal gate; green only in site chrome. All practice solutions and the implementation-exercise solution were opened and read.

## Corrections

Fixer, 2026-12-03. Targeted fixes that keep the 2026-10-04 reading-flow structure (opening circuit, nudge chain, multiply pullback, local rules, worked network and its lab are kept). Verified on a build of the working tree served at http://localhost:7059 with a real 32 px default font (Edge profile), at 390, 768 and 1280. Evidence: `scratchpad/fix-dl02/` (`sweep-{390,768,1280}.json` and `sweep-texts-390.json`, `minfont.txt`, `textclip-*.txt`, `ctrl-*.json`, `textscan.txt`, `body.txt`, `practice.txt`, `shots/`, `run-orig/` and `run-new/` programme reruns).

### Material findings

1. **Practice leaks (fixed).** New setups, recomputed with Python:
   - Practice 1 is now a value used three ways, `s = t·t`, `L = s + 2s − s·s` at `t = 0.8` (s̄ = 1.72, t̄ = 2.752, checked against dL/dt = 6t − 4t³). Investigation B cannot draw `s·s`, and `t = 0.8` is off its 0.25 grid.
   - Practice 3 feeds the worked network `x = (0, 2.25)` with true class B: both units on, p = (0.9627, 0.0373), loss 3.2880, unit sensitivities 1.9253 and 0.9627, x₂ weights 4.3320 and 2.1660, and the zeros now come from the input x₁ = 0 rather than a ReLU slope. The lab fixes x₁ = 1, and its reachable logit gaps (0, 0.5 … 5, 5.75, 6.5 … 9.5) exclude this case's 3.25, so no lab state prints these probabilities. "Check your values in the lab" is gone.
   - Practice 4 is a three-reading line fit, `x = (0, 1, 2)`, targets (1, 2, 4), from w = b = 0. Gradients are −20/3 and −14/3. Rate 0.3 lowers the loss from 7 to 1.36, and rate 0.5 raises it to 362/27 ≈ 13.41. The stability limit 2/λmax is ≈ 0.419.
   - Practice 5 compares `x³` at 0 in float64 with h = 10⁻² (truncation; zero derivative) against `300 + x` at 1 in float32 with h = 10⁻⁴ (rounding; estimate 0.91552734, float32 spacing near 301 is 3.05 × 10⁻⁵). A first float32 choice, `1000 + x`, printed 1.2207, which Investigation C also prints at 10¹² + x with h = 10⁻⁴, so it was replaced.
   - Practice 7 uses `f = x₁²x₂ + x₂³` at (1, 3): the summed-gradient derivative is H1 = (8, 20), the diagonal is (6, 18), and the diagonal comes from n basis HVPs (or a random-sign estimate). §6 no longer states "would produce H1, not the Hessian diagonal". It now says that v decides which combination of Hessian columns a product returns.
   - `practice-leak-check.py` in this folder scans the rendered body (with the practice section removed), all 770 swept lab and step states, and every downloadable file for each practice's answers and setup phrases. Result: 784 sources, 0 phrases found.
2. **Rendering (fixed).**
   - `BackpropTable` is rewritten in `BackpropShared.jsx`: cells wrap first, and when the table still overflows its column each row becomes a labelled card. The fixed `min-width: 30rem` (960 px at 32 px) and the "Scroll the table horizontally" hint are gone. All tables have at most 6 rows, so none needs an excerpt.
   - The shapes table, the engine buffer table, the matrix-reuse table and the JVP table are replaced by drawings (gaps 1, 3, 4 and 5). The training tables and the finite-difference table now wrap and become cards.
   - All new drawings are laid out in CSS pixels at their measured width with labels of at least 13 px. Smallest rendered label per drawing at 390/32 is now at least 12.5 px (`minfont.txt`): Investigation A 13.1 (its plot text is 15 units), Investigation B 13+, and the worked network's "off" 12.5 (now 14 units).
   - Crossing edges in the wiring diagram carry their labels on the line, a quarter of the way from the source, and the line breaks around the label.
   - Investigation B is redrawn top to bottom, like the neuron circuit, as boxes holding value and sensitivity, with a backward arrow beside each wire. The ×c box sizes to its longest value, so c = −3 no longer collides.
   - In Investigation A the grid lines stop before the right-hand label column, the "after one step" label moves off the residual label, and the redundant "target" label is gone (the caption names the cyan dots).
   - `∂L/∂` carries a word joiner after the slash in all HTML text, so it no longer breaks.
   - Sweeps of every slider step of every lab, combined as a grid (Investigation B 25 × 25, the worked-network lab 2 classes × 29, Investigation C 3 × 15, Investigation A 21), plus every step of the engine and checkpoint figures and all static figures, ran with labelcheck-fill's CHECK (strokes and fills through labels, overlaps, size, outside, literals): 0 issues and 0 console errors at 390, 768 and 1280 (`sweep-*.json`).
3. **Revision and process words (fixed).**
   - The programme is renamed `author-calculations.py` → `gradient-checks.py`, with a learner-facing docstring, and writes `gradient-checks-output.json`. Only the docstring and the output-file string changed. Rerun here (Python 3.12.8, NumPy 2.4.4, torch 2.6.0): stdout is byte-identical to the original script's, and the written JSON is byte-identical to the original script's local output.
   - The published `gradient-checks-output.json` is the former `calculated-inputs.json`, byte for byte. It differs from a local run only in the `versions` key, which records the stated environment. The old file names were removed from `public/` (copies in `scratchpad/fix-dl02/removed/`), and `scripts/verify-backprop-native.py` now uses the new names (not run, so its evidence receipt is not overwritten).
   - New link text: "Run gradient-checks.py … compare yours with the output of a CPU run in the environment above".
   - "The author checks…" is now "A gradient-check programme compares…", and the value 5.56 × 10⁻¹⁷ is corrected to 5.55 × 10⁻¹⁷ (the JSON holds 5.551e−17).
   - The bridge output label "Recorded output from the tested CPU environment" (shared `MechanismProgram`, not edited) is replaced in this topic by a local `BackpropProgram` that reads "Output of one CPU run, at rate 0.2 and then at rate 0:". The served bridge, its output and `backprop-mechanism-program.js` are unchanged, so the `verify-neuron-implementation-depth.py` pin still holds.
   - Captions and lead-ins: "Two CPU runs of the downloadable teaching engine", "XOR error and outputs by update", "Digit run by update", "Dots are the logged updates", "The two runs, as the programme logs them", "the loss moves …; at rate zero it stays at …", "A fixed three-row, two-feature example", "these Python values", "the same programme is in the lesson downloads as custom-hard-sigmoid.py", "find a test input", "UCI subset".
   - The unexecuted-result sentence and both "not reviewed" resource notes are gone. The source header comment is rewritten.
   - `data-provenance.md` is rewritten for learners: spacing fixed, and no packet, fixture or retained wording and no reference to the old JSON. The subject uses of "unchanged", "supplied", "retained", "preserved" and "original" in learner text are reworded.
   - Every code block now has a learner-facing file name: the seven snippets use their downloadable twins' names, which match byte for byte, plus `teaching-autodiff-excerpt.py` and `run-teaching-autodiff.txt`.
   - A rendered-text scan (`textscan.txt`) still finds "new" only in update contexts (new score, new loss, new parameter tensors) and "recorded" only in the autodiff sense of recording operations.
4. **Array half drawn (fixed; see gaps).**

### Diagram gaps

1. **Batch backward pass as tensors.** `BackpropShapeFigure` is now grids to scale with N = 3, D = 2, H = 3, C = 2. Forward: X × W₁ + b₁ (one stored row with dashed reuse copies) → Z₁ → tanh → A₁ × W₂ + b₂ → Z₂ → softmax → P. Backward in orange, in four lines: G₂ with its column sum to ∂L/∂b₂; A₁ᵀ × G₂ → ∂L/∂W₂; G₂ × W₂ᵀ → ∂L/∂A₁ ⊙ (1 − A₁²) → G₁; and Xᵀ × G₁ → ∂L/∂W₁ with G₁'s column sum to ∂L/∂b₁. The summed index (Σ N or Σ C) is printed under each product, and example 1 is outlined as a row of every batch array and a column of each transposed one. The duplicated "pairs each forward step…" sentence was removed.
2. **Broadcast as a grid.** XW [3,2] + b (stored amber row plus dashed copies) → Z. Backward, G's values 1 to 6 collapse by dashed orange lines into ∂L/∂b = (9, 12), with column 1 traced.
3. **Matrix-product reuse.** Two panels on A [2,2], B [2,3], Y = AB and G. One outlines A₁₁, row 1 of B, Y and G, giving ∂L/∂A₁₁ = 9. The other outlines B₁₁, column 1 of A, Y and G, giving ∂L/∂B₁₁ = −1. The sums are checked against GBᵀ = [[9, −2], [−7, 11]] and AᵀG = [[−1, 13, 12], [−3, 4, 1]].
4. **Engine replay on the §2 graph.** `EngineOrderFigure` is the §2 graph drawn top to bottom with x, u, const 2, m and L. Each box shows its value and its `.grad` buffer, a numbered circle gives each box's place in the reverse sweep, and each step lights the pullback (orange op outline and dashed arrows labelled +1, +2, +9, "dropped"), outlines the buffers it changed and shows L.grad = 1 at the seed. Minor 1 (chip "c" against "2 (constant)") is resolved because the constant is named "const 2" everywhere.
5. **JVP/VJP.** The 3 × 2 Jacobian as a grid: J × v = Jv in the forward line and uᵀ × J = (Jᵀu)ᵀ in the backward line, with a row and a column traced. Both inner products meet at 5.944664 in the line under the drawing. The arithmetic table is kept and wraps or becomes cards.
6. **Activation checkpointing.** A timeline drawing in which each row is a stage and each column one of the states 0 to 8. Saved states are amber, recomputed states are hatched violet and absent states are dashed, and orange right-to-left pullback arrows run under each reverse segment. The step buttons outline the current row, and the readout is kept.

### Minor findings

1. Resolved (see gap 4).
2. Not changed: the pinned versions are the stated run environment, and every programme reproduced here on the older stack.
3. Not changed: KaTeX displays and code blocks are shared reader components (follow-up outside this topic).
4. Kept as a warm-up.

### Checks

- Rendering at 390, 768 and 1280 with a 32 px font: 0 sweep issues, the smallest label per drawing is 12.5 px or larger, and no tables scroll. Text-clip finds no clipped words at any width (`textclip-*.txt`; the only scrolling text is in KaTeX displays and code blocks, minor 3). Measured per control against the drawing it changes, every control sits within one screen of it (`ctrl-*.json`); the worked-network lab's reading key moved above its drawing, so its slider is 170 px from the drawing at 390.
- `node scripts/find-jsx-comma-text.mjs` on every changed .jsx file: no hits.
- No control bytes 0x00–0x08 in edited files. CRLF is preserved on the public programme files and `backprop-models.js`.
- The rendered practice solutions were opened and read (`practice.txt`).
- `engine-library-bridge.py`, `teaching-autodiff.py`, the seven snippets and `digits-400.csv` are untouched.
- Topic verifiers that pin old source strings (`verify-backprop-flow.mjs`, `verify-backprop-intuition.mjs` and others) were not run or edited, apart from the file names in `verify-backprop-native.py`. They are not part of CI, and their source-string assertions about the replaced figures will need refreshing by the integrator.

## Closure

Closure reviewer (independent), 2026-12-03. Verdict: **not closed. Three material defects remain, all local to drawings, plus minor items.** Every finding the fixer addressed checks out except where listed below.

Build checked: `dist-review89` on http://localhost:4794 (build started 02:41:39). Every topic source is older: the newest is `BackpropBeginnerFigures.jsx` at 02:33:37, and the CSS files are dated 01:45. Served `learn-assets/backpropagation/*` are byte-identical to `public/`. The old `author-calculations.py` and `calculated-inputs.json` are no longer served. Real 32 px default font (Edge profile, html computed 32px) at 390, 768 and 1280. Evidence: `scratchpad/closure/dl02/` (`page-*.out/json`, `sweep-*.out/json`, `heads-*.out`, `ctrl-*.out/json`, `textclip-*.txt`, `leak.py`/`leak.out`, `recompute.py`, `orig/`, `new/`, `run/`, `shots/c390-*.png`).

### What was verified

- **Programmes.** Apart from CRLF, `gradient-checks.py` differs from `git show HEAD:…/author-calculations.py` only in the docstring and the output file name. Both ran here (Python 3.12.8, NumPy 2.4.4, torch 2.6.0+cu124). Their stdout is byte-identical, and the JSON files they write are byte-identical to each other. Ignoring line endings, the published `gradient-checks-output.json` equals HEAD's `calculated-inputs.json`. It differs from a local run only in `versions` (numpy 2.3.5, torch 2.14.0+cpu, sklearn 1.9.1, the environment the page names). The page calls it "the output of a CPU run in the environment above", which is honest for a written results file. `engine-library-bridge.py` stdout is byte-identical to `backprop-mechanism-program.js`, and git shows no diff to that file, the bridge or `teaching-autodiff.py`, so the pin still holds. The `BackpropProgram` label "Output of one CPU run, at rate 0.2 and then at rate 0:" is true: one invocation prints both rates. The XOR and digit traces from `teaching-autodiff.py` equal `backprop-training.js` and the JSON. All seven displayed snippets match their downloads byte for byte and reproduce every stated value. The excerpt matches the engine file. 5.55×10⁻¹⁷ is the JSON's max torch error, 5.551e−17, and 1.16×10⁻¹¹ is its max finite-difference error, 1.156e−11. Every internal link resolves.
- **Practices** (recomputed with torch and NumPy in `recompute.py`). P1 gives s = 0.64, L = 1.5104, s̄ = 1.72, t̄ = 2.752. P2 gives (1, 4). P3 gives z₁ = (1.25, 0.75), logits (2.75, −0.5), p = (0.9627, 0.0373), loss 3.2880, ∂L/∂a = (1.9253, 0.9627) and x₂ weights 4.3320 and 2.1660; the x₁ weights are 0. P4 gives L₀ = 7 and gradients −20/3 and −14/3; rate 0.3 gives w = 2, b = 1.4 and loss 1.36, and rate 0.5 gives 362/27; 2/λmax = 0.419. P5 gives h² = 10⁻⁴, a float32 estimate of 0.91552734 and float32 spacing at 301 of 3.05×10⁻⁵. P6 gives (0.3, 0, 1.4). P7 gives H1 = (8, 20), H = [[6, 2], [2, 18]] and diagonal (6, 18). P9 gives σ′(2) = 0.104994. All are correct, and all nine solutions were opened and read.
- **Leaks.** The answers and setup phrases of every practice were scanned in all 773 reachable lab and step states at each width (Investigation A 21, Investigation B 25 × 25, the worked-network lab 2 × 29, Investigation C 3 × 15, engine 6, checkpoint 5, 13 static figures), in the body and in every download. The scan found no hits; the only matches were incidental (x₂ = 2.25 with x₁ fixed at 1, "hard-sigmoid", "e-30").
- **Six new drawings.** Every value is exact. Batch pass: shapes N3 D2 H3 C2, traced row and column, Σ N and Σ C, 1 − A₁². Broadcast: G = 1…6 collapsing to (9, 12), column 1 outlined. Matrix reuse: Y = (5, −8, 2; 16, −6, 5); ∂L/∂A₁₁ = 9 and ∂L/∂B₁₁ = −1; GBᵀ = [[9, −2], [−7, 11]] and AᵀG = [[−1, 13, 12], [−3, 4, 1]]. Engine: x 3, u 9, m 18, L 27; buffers by step 1 → 1, 1 → 3 → 18; sweep L, m, const 2, u, x. JVP/VJP: J, Jv = (1.3, 0.955336, 2.8), Jᵀu = (−0.255336, 3.1), both 5.944664. Checkpoint: rows match `checkpointSchedule`. Investigation A at rate 1 is drawn correctly (w 3, b 1, 0.5 → 12.5). Investigation B at c = −3 is correct (L −18, ū −2, x̄ −12, slots −6) with no collision.
- **Rendering.** All tables wrap or become cards and none overflows; at 390 all nine are cards. Labelcheck-fill CHECK over all 773 states at 390, 768 and 1280 found 0 issues (strokes and fills over labels, overlaps, outside, size, literals) and 0 console errors. The smallest label at 390 is 12.50 px (the worked network); at 768 and 1280 it is 16 px. Page overflow is 0, and textclip finds 0 clipped words. The only sideways scrollers are KaTeX displays and `pre` blocks (shared follow-up). "∂L/∂" never breaks at any width. Every control is within one screen of the drawing it changes: the maximum is 420 px at 390 (engine "Next step"). The colours (amber #e8c36f, cyan, violet, orange) include no green or olive.
- **Words and source.** `find-jsx-comma-text.mjs` reports no hits on the seven .jsx files. JSX line-break run-ons: none. The rendered glued-word scan is clean. There are no control bytes in the edited files. The banned-word scan of rendered text, SVG text, code-block names, `data-provenance.md`, the docstring and file names found only plain uses: "new" for updates, "recorded" in the autodiff sense, "retain memory", and "historical UCI test partition" (the data sense).

### Remaining defects

1. **Material: an arrowhead covers a label in the engine figure at 390, step 5.** In `EngineOrderFigure` at "Run u.pullback()", the two orange arrowheads on the x ← × pullback sit on the "+9" labels; the right one covers the "+". Found by `heads.cjs` (arrowhead markers are not covered by the labelcheck CHECK), and `shots/crop-eng5.png` shows it. 768 and 1280 are clean. **Required fix:** at narrow widths, move the "+9" labels outward or downward, clear of the `mul1-x-left` and `mul1-x-right` arrowheads, for example to mid-wire below the head, or with a larger horizontal offset.
2. **Material: the worked-network lab draws nonzero sensitivities as "0" and contradicts its readout.** With true class A at x₂ = 3.5, 3.75 and 4, the backward wiring prints "p − target = 0", "∂L/∂a = 0" and 0 on most edges, because `d(g, 3)` rounds values of about 10⁻⁴. The readout beside it gives (−0.0001, 0.0001) and says "every weight receives a nonzero sensitivity". The drawing has 6, 8 and 11 such labels in those three states (`shots/c390-tiny-network-lab-A4.png`). **Required fix:** never round a nonzero sensitivity to "0" in the drawing. Use enough significant figures, or a ×10⁻ⁿ form, whenever |g| < 0.0005, and keep the drawing and readout at the same precision.
3. **Material: the checkpoint readout's count contradicts the drawn row.** The caption says each row shows "which of the states 0–8 exist at that stage". Stage 3 draws states 0 and 4–8 (six present), and stage 5 draws 0–4 (five), yet the readout says "Activation states currently held: 2" and "1". The readout counts boundaries after the release, not what the row shows. **Required fix:** make the number match the drawn row (6 and 5), or say "held after this stage's release: 2 / 1" and draw the released states so the row and the number agree.

### Minor (do not block)

- In the engine figure the active node gets a whole-box white outline in the same white as the keyed "buffer changed" mark, but neither the key nor the caption explains it. For example, at step 3 the m box is outlined although m.grad did not change. Give the active-node outline its own key entry, or use the orange of the numbered circle.
- `gradient-checks.py` writes `"python": "3.12.14"` as a constant, while the other versions are measured. Consider `platform.python_version()`, or label the key as the stated environment.
- Integrator: `scripts/build-backprop-lesson.mjs` line 120 still emits the old link text and file names ("complete same-state checking program", `author-calculations.py`, "recorded calculations"). The `backprop-training.js` header comment still says "retained calculated-inputs.json" (not rendered). The fixer's note about verifiers that pin old source strings stands.
- Shared, not this topic: KaTeX displays and code blocks scroll sideways (minor 3). At 390/32 the shared reader breadcrumb and footer buttons render at 8–11 px, and the title breaks mid-word ("Backpropag|ation").

## Corrections (closure round 2)

Fixer, 2026-12-03. Built to `dist-fix-dl02` and served on http://localhost:7059. Checked with a real 32 px default font at 390, 768 and 1280. Evidence is in `scratchpad/fix-dl02/`: `probe2.json`, `shots/r2-engine-step5-390.png`, `shots/r2-tiny-A4-390.png`, `sweep-*.json`, `run-r2/`, plus the reviewer's `heads.cjs`, copied there and pointed at port 7059.

### Material

1. **Engine arrowheads over "+9" (fixed).** The two slot-contribution labels of the x ← × pullback moved outward to 2.5 label-heights from the axis, and below the middle of the gap, clear of both arrowheads at every width. The arrowhead check (`heads.cjs`) ran over all 773 lab and step states and found 0 hits at 390, 768 and 1280. The labelcheck-fill sweep found 0 issues at each width.
2. **Nonzero sensitivities drawn as 0 (fixed).** The worked network's formatter now writes any nonzero value below 0.001 as two significant figures times a power of ten (e.g. "−7.5×10⁻⁵"). Exact zeros stay "0".
   - The same formatter serves the drawing, the readout and the collection lines, so all three agree (loss, p − target, ∂L/∂a and the edges).
   - Swept every reachable state (both classes × every x₂ step): no "0" label stands for a nonzero value. With class A at x₂ = 3.5, 3.75 and 4 the drawing and readout show, for example, p − target = (−7.5×10⁻⁵, 7.5×10⁻⁵) at x₂ = 4.
   - The smallest label there is still 12.5 px at 390.
3. **Checkpoint count (fixed).** The readout now counts what the row draws: "States held during this stage, as drawn in its row: 3, 6, 6, 5, 5". The two reverse stages add "after the release, 2 remain" and "after the release, 1 remains".

### Minor

- **Engine outline.** The node whose pullback runs is now outlined in orange, with its own key entry ("node whose pullback runs"). The caption explains both outlines: orange marks the running node, white marks a changed buffer. At step 3, m has the orange outline but no white buffer outline.
- **`gradient-checks.py` Python version.** It now records `platform.python_version()`. Rerun here: stdout is byte-identical to the original script's, and the written JSON differs from the earlier local output only in `versions.python` (3.12.8 here) (`run-r2/`). The published `gradient-checks-output.json` was not edited: it is the stated-environment run's file, whose `python` value came from the old constant 3.12.14. Its other version keys were measured.
- **Historical build script and data header.** In `scripts/build-backprop-lesson.mjs`, the line 120 link text and file names and the line 20 header now match the lesson. Lines 14 and 19 still copy and read the historical packet's old file names; the script is historical and must not regenerate the lesson. The `backprop-training.js` header comment now names `gradient-checks-output.json` (CRLF kept).
- **Shared reader items** (KaTeX and code scrolling, breadcrumb text size, title break) are outside this topic and not changed.

### Checks

- `find-jsx-comma-text.mjs`: no hits.
- No control bytes in the edited files.
- Leak check over the 770 swept states, the body and the downloads: 0 phrases found.

## Closure recheck (2026-12-03, round 2)

Closure reviewer (independent). Verdict: **not closed. One material defect in the worked-network lab and one material defect in the published gradient-check output remain, plus minor items.** The engine arrowheads, the checkpoint count, the engine outline key and the build-script and data-header items are closed.

Build checked: `dist-review93` on http://localhost:4797 (build started 03:41:26). Every topic source is older; the newest is `BackpropFigures.jsx` at 03:22:34. Served `learn-assets/backpropagation/*` are byte-identical to `public/`. Real 32 px default font (Edge profile, html computed 32px) at 390, 768 and 1280. Evidence: `scratchpad/closure/dl02r2/` (`heads2.cjs` and `heads2-*.out`, `sweep-*.out/json`, `page-*.out/json`, `ctrl-*.out/json`, `textclip-*.txt`, `leak.out`, `tinycalc.mjs`, `run/`, `shots/`).

### What was verified

- **Engine arrowheads (closed).** `heads2.cjs` draws each arrowhead from its marker geometry (viewBox, refX/refY, markerWidth × stroke width, orientation) and measures its gap to every SVG text box over all 773 states. In the engine figure no arrowhead touches a label at any step or width. At step 5 the nearest "+9" is 6.75 px from an arrowhead at 390 and 11 px at 768 and 1280 (`shots/crop-eng5.png`). The closest engine labels are the box texts that the wires end on: 2.4 px from the glyph at 390, as designed.
- **Engine key and caption (closed).** The key has "node whose pullback runs" (orange box) and "buffer changed" (white box), and the caption explains both. At step 3, m has the orange outline and no white buffer outline.
- **Checkpoint (closed).** The readout gives 3, 6, 6, 5, 5. Rows 1–5 draw {0,4,8}, {0,4,5,6,7,8}, {0,4} plus orange 5–8, {0,1,2,3,4} and {0} plus orange 1–4, which match. Pullback n needs states n − 1 and n, so stage 3 needs 4–8 and stage 5 needs 0–4; after the release {0,4} and {0} remain, which gives "2 remain" and "1 remains" (`shots/top-ck-s3.png`).
- **Worked network, zeros (closed).** Both classes at every x₂ step (58 states): no nonzero value is drawn or printed as "0" (`tinycalc.mjs`, rendered texts in `sweep-390.json`). For class A at x₂ = 3.5, 3.75 and 4, the drawing, readout and collection lines all show ×10⁻ⁿ values that match NumPy (for example p − target = ∓7.485×10⁻⁵ at x₂ = 4). The smallest label is still 12.50 px at 390, and labelcheck-fill found 0 issues.
- **gradient-checks.py.** It was rerun here (Python 3.12.8, NumPy 2.4.4, torch 2.6.0+cu124 on CPU, scikit-learn 1.7.2). Its stdout (1,547 bytes) is byte-identical to round 1's runs of both the old and the current script. The JSON it writes differs from the published `gradient-checks-output.json` only in `versions`.
- **Regressions.** Sweep CHECK over 773 states at 390, 768 and 1280: 0 issues, 0 literals, 0 console errors. Minimum label size at 390 is 12.50 px. Page overflow is 0. Every table is cards at 390 or fits. Textclip found 0 clipped words. Every control is within one screen; the largest distance is engine "Next step" at 522 px at 390, with an 844 px viewport. The only sideways scrollers are KaTeX displays and `pre` blocks (shared). The practice text is byte-identical to round 1, and the body changes only in the engine key and caption and the checkpoint readout. The leak scan found only incidental matches ("2.25" values, "e-301", "hard-sigmoid"). `find-jsx-comma-text.mjs` found no hits on the seven .jsx files. No JSX line-break run-ons were found. There are no control bytes in the topic sources, downloads, data files or build script. The banned-word hits are plain uses only ("new" model or score, "recorded" operation, "retain memory", "historical UCI test partition", "evidence, not a certificate").

### Remaining defects

1. **Material: the worked-network drawing still disagrees with its readout in value and precision.** `WiringDiagram` formats edges, node sensitivities and its aria-label with `d(value, 3)`, while the readout and collection lines use `d(value)` (4 places). Values from 0.001 to 0.01 also get only one significant figure. As a result, 29 of the 58 states disagree. The worst cases:
   - **Class B, x₂ = 3.5–4.** The drawing shows "p − target = 1 / −1", "∂L/∂a = 2" and edge labels 1, −1, 4, −4, but the readout and collection lines say 0.9997 and 1.9993 (or 0.9999 and 1.9999). A nonzero gap is drawn as an exact integer, the mirror of the old "0" defect.
   - **Class A, x₂ = 3.** The drawing shows p − target = ∓0.002, while the readout says ∓0.0015, and the NumPy value is 0.001501.
   - **Class A, x₂ = 3.25.** The drawing shows ∂L/∂a = −0.001, while the collection line says −0.0014.
   - **Class A, x₂ = 3.5 and 3.75.** Edges of −0.00235 and −0.00119 are drawn as "−0.002" and "−0.001", next to 2-significant-figure ×10⁻⁴ labels.

   **Required fix:** use one precision everywhere. Either drop the `, 3` arguments in `BackpropBeginnerFigures.jsx` (edge text, both node-sensitivity labels and the description), or change `d` to a fixed number of significant figures. Values between 0.001 and 0.01 must keep at least 2 significant figures, and no non-integer value may render as an integer. Then sweep both classes at every x₂ step for overlaps and for a minimum label size of 12 px at 390, since the strings get longer.
2. **Material: the published `gradient-checks-output.json` is not the output of the shipped programme.** Its `versions.python` "3.12.14" was a hard-coded constant, not a measurement. The file was also written by the earlier script, whose docstring and output name differed. The page (backprop.jsx line 151) still calls it "the output of a CPU run in the environment above", and `gradient-checks.py` as shipped could not have written that file. **Required fix:** replace the file with one written by a real run of the shipped `gradient-checks.py`, never edited by hand.
   - The run in `scratchpad/closure/dl02r2/run/` qualifies: its stdout is byte-identical and the file differs only in `versions`.
   - Change the link text on line 151 to state the run's actual environment, for example "the output of one CPU run (Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0, scikit-learn 1.7.2; the file's versions field records them)". Keep the install instructions, or note that the values were identical under the stated pins.
   - Optionally regenerate the `versions` block in `backprop-training.js`. It is not rendered.

### Minor (do not block)

- Investigation B (unchanged since round 1, not a regression): the slot labels beside the x ← × pullback arrowheads (for example "6" at x = 1.5, c = 3 and "0" at x = −3, c = −1) touch the arrowhead base corners with a 0 px glyph gap at every width. They do not cover them (`shots/crop-c390-investigation-b-p15p3.png`). Move these labels about 3–4 px further outward.
- `scripts/build-backprop-lesson.mjs` lines 2, 7–10, 14 and 19 still name the "retained" packet, its manuscript, `author-calculations.py`, `calculated-inputs.json` and `recorded`. The script is unpublished and throws before copying, so no action is required. The `backprop-training.js` header comment is correct.
- Shared, not this topic: KaTeX displays and code blocks scroll sideways. At 390 the reader breadcrumb and footer render at 8–11 px, and the title and long numbers break mid-word.

## Corrections (closure round 3)

Fixer, 2026-12-03. Built to `dist-fix-dl02`, served on http://localhost:7059, and checked with a real 32 px default font. Evidence is in `scratchpad/fix-dl02/`: `agree.json`, `heads2-*.out`, `sweep-*.json` and `run-r3/`.

1. **One number format in the worked network (fixed).** `WiringDiagram` no longer passes `, 3`. Its edge labels, node sensitivities and aria-label now use the same `d` as the readout and the collection lines, and `d` itself changed:
   - Exact short values (weights, inputs, biases) print as they are.
   - Other values keep 4 decimals, so values from 0.001 to 0.01 keep at least 2 significant figures.
   - When rounding would make a non-integer look like an integer, `d` adds decimals (for example 0.99997).
   - Below 0.001 it uses two significant figures times a power of ten.
   - Exact zeros print as 0.

   Swept both classes at every x₂ step (58 states, `agree.json`): every state agrees across drawing, readout and collection lines, and the only integer labels drawn are exact zeros on switched-off units. Class B at x₂ = 4 now draws p − target = 0.9999 / −0.9999 and ∂L/∂a = 1.9999; class A at x₂ = 3 draws ∓0.0015, as the readout does.
2. **Published gradient-check output (fixed).**
   - I ran the shipped `gradient-checks.py` here, beside the shipped `teaching-autodiff.py` and `digits-400.csv` (byte-identical copies). It ran with Python 3.12.8, NumPy 2.4.4, torch 2.6.0+cu124 on the CPU, and scikit-learn 1.7.2. Its stdout is byte-identical to every earlier run, and its JSON is byte-identical to round 2's run (`run-r3/`).
   - That unedited file now replaces `public/learn-assets/backpropagation/gradient-checks-output.json`.
   - The link text now reads "the output of one CPU run with Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0 and scikit-learn 1.7.2", followed by "which the file's versions field records". The sentence after it says every checked value was identical under those older versions, which holds: apart from `versions`, the file equals the earlier stated-environment run.
   - I regenerated `backprop-training.js` from the new file by script. Only its `versions` block changed; the XOR and digit traces are identical, and CRLF is kept.
   - No verifier pins this file's hash. `verify-backprop-native.py` compares its traces with tolerances, and those traces are unchanged.
3. **Investigation B slot labels (minor, fixed).** The slot labels moved 4 px further out from the x ← × arrowheads, and the drawing's left margin grew by the same 4 px. Without that, "−10.3125" at x = −2.75, c = 2.75 left the SVG at 390, which the first sweep of this round caught. `heads2.cjs` over 773 states at each width: 0 overlaps, and no slot label is a near-miss. The remaining near-misses (gap under 3 px) are wires ending on the boxes they point at, as designed, plus edge labels of the worked network whose glyphs stay 3 px or more from the arrowhead.

Checks: no control bytes in the edited files, and `find-jsx-comma-text.mjs` reports no hits. Labelcheck-fill sweep over 770 states at 390, 768 and 1280: 0 issues and 0 console errors (`sweep-*.json`). Leak check: 0 phrases.

## Closure recheck (2026-12-03, round 3)

Closure reviewer (independent). Verdict: **closed (ACCEPT). No material defects remain; one minor wording item is listed below.**

Build checked: `dist-review96` on http://localhost:4794 (successful build started 07:35:29). Every topic source is older: the newest are `BackpropLabs.jsx` at 06:56:55, `backprop-training.js` at 06:37:16, `gradient-checks-output.json` at 06:36:54 and `backprop.jsx` / `BackpropBeginnerFigures.jsx` at 06:35:21. Served `learn-assets/backpropagation/*` are byte-identical to `public/`. Real 32 px default font (Edge profile, html computed 32px) at 390, 768 and 1280, one browser at a time. Evidence: `scratchpad/closure/dl02r3/` (`tiny.cjs`, `tiny-*.json`, `tinycheck.py`, `tinycheck-*.out`, `shots/tiny390-*.png`, `sweep-*.out/json`, `heads2-*.out`, `page-*.out/json`, `ctrl-*.out/json`, `textclip-*.txt`, `leak.out`, `run/`, `trainchk.mjs`).

### What was verified

- **Worked-network precision (closed).** `tiny.cjs` read the backward drawing's edge labels, node sensitivities and aria-label, the readout and both collection lines in all 58 states (both classes × every x₂ step) at each width. `tinycheck.py` recomputes every value in NumPy and checks each shown string on its own terms, not through a copy of `d`.
  - Drawing, aria-label, readout and collection lines agree string for string in all 58 states.
  - Every shown number is a correct rounding of the true value. No nonzero value shows as 0, and no non-integer shows as an integer: class B at x₂ = 4 draws 0.9999 / −0.9999, ∂L/∂a = 1.9999 and 0.9999, and edges 3.9997, 7.9994 and −1.4999. Values from 0.001 to 0.01 keep 2 significant figures (class A at x₂ = 3: ∓0.0015, −0.0030, −0.0045, −0.0090). Values below 0.001 use ×10⁻ⁿ (class A at x₂ = 4: p − target ∓7.5×10⁻⁵). Exact zeros show as 0. Loss and p(true) also pass (for example 9.5001 and 7.5×10⁻⁵ for class B at x₂ = 4).
  - The smallest label is 12.50 px at 390, 22.9 px at 768 and 25.2 px at 1280. No text leaves its SVG. The only box contacts are the two tspans of each "p − target / = value" label (line boxes 1.6 px deep). The screenshots `shots/tiny390-B4.png` and `tiny390-A4.png` show that the glyphs are clear. The labelcheck-fill CHECK reports 0 issues.
- **gradient-checks-output.json (closed).** I reran the shipped `gradient-checks.py` beside the shipped engine and CSV (Python 3.12.8, NumPy 2.4.4, torch 2.6.0+cu124 on CPU, scikit-learn 1.7.2, `run/`). The run exited 0 with empty stderr, and its stdout is byte-identical to round 2's. The JSON it wrote is byte-identical to the published file; the line endings match too. Apart from `versions`, the published file equals HEAD's `calculated-inputs.json`, the stated-environment run (NumPy 2.3.5, torch 2.14.0+cpu, scikit-learn 1.9.1). So the claim that every checked value was identical holds. The link text names the run's real versions, which the file's `versions` field records. `backprop-training.js` changes only in its header comment and `versions` block (10 diff lines, CRLF kept), and its `versions`, `xorTraining` and `digitTraining` equal the JSON's (`trainchk.mjs`).
- **Investigation B (closed).** `heads2.cjs` was run over 773 states at each width: no arrowhead overlaps any label. Not one slot label is even a near-miss. All 460 Investigation B near-misses are box texts that wires end on, at least 2.2 px from the glyph. The labelcheck CHECK "outside" test is clean in every state, including "−10.3125" at x = −2.75, c = 2.75 at 390. The worked network's ×10⁻ⁿ edge labels stay at least 3.14 px from their arrowheads at 390.
- **Regressions.** The page was loaded directly at each width. Page overflow is 0 and there are 0 console errors. The sweep CHECK over 773 states at each width found 0 issues and 0 literals. Textclip found 0 clipped words. All 14 controls are within one screen; the largest distance is engine "Next step" at 522 px at 390. The only sideways scrollers are KaTeX displays and `pre` blocks (shared follow-up). Compared with round 2, the rendered body changes only in the worked-network default-state digits and the two gradient-check sentences, so the practices and solutions are unchanged. The leak scan has only the known incidental matches ("2.25" lab values, "e-301" in a float, "hard-sigmoid"). The banned-word hits are plain uses only. `find-jsx-comma-text.mjs` found no hits. There are no JSX line-break run-ons and no control bytes in the topic sources, data files, downloads or this record.

### Remaining items

- **Minor:** `backprop.jsx` line 151 says "every value it checks was identical under those older versions". NumPy 2.4.4 is newer than the stated 2.3.5; only Python, PyTorch and scikit-learn are older. **Fix:** say "under those versions" (or "under these different versions").
- Unchanged from earlier rounds and not blocking: the historical `scripts/build-backprop-lesson.mjs` names; the shared KaTeX and code-block scrolling; and, at 390, the small reader breadcrumb and footer text.

### Coordinator follow-up (2026-12-03)

The remaining minor item from the round-3 recheck is fixed. In backprop.jsx line 151, "identical under those older versions" now reads "identical under those versions", because NumPy 2.4.4 is newer than the stated 2.3.5. This is a single-word prose edit.

Coordinator check (2026-12-03): the one-word line-151 edit is in dist-review98's backprop bundle. figure-reader reports 15 figures and 56 SVGs, with no empty drawings, no overflow and no errors at 1280, 390 and 768 (real 32 px).
