# Tensor Shapes, Autograd Graphs & Device Boundaries — skill-conformance review

Reviewed: 2026-12-02, source as of commit 3f426dcd plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed (all unmodified since 2026-09-28):
- `src/learn/data/topics/tensor-shapes-autograd-graphs-device-boundaries.jsx` (2026-09-28 11:21);
- `src/learn/components/lesson-labs/TensorBoundaryLabs.jsx` (2026-09-28 11:21), `tensor-boundary-lessons.css`, `src/learn/data/tensor-boundary-models.js`, shared `NeuralLessonElements.jsx`, `neural-lesson-neutral.css`, `LessonElements.jsx` (2026-11-27 15:35);
- `public/learn-code/tensor-shapes-autograd-graphs-device-boundaries/tensor_shape_gradients.py`, `tensor_boundary_audit.py`.

Build checked: `dist-review11` on http://localhost:4798. `index.html` is dated 2026-11-28 13:04; every topic source is older (topic and lab files 2026-09-28; shared `LessonElements.jsx` 2026-11-27), so the rendered page is current and the source was judged as rendered.

Ledger: revision 1, both phases complete on 2026-09-28 (record `docs/teaching/core-frameworks/tensor-shapes-autograd-graphs-device-boundaries/design.md`, plus `independent-review.md`, `native-evidence.json`); shared presentation reviews 2026-10-22 and 2026-11-27; `nextAction` "None for this completed module request". `scope.json`: "current-but-pre-skill-update". No unfinished plan or redesign for it in `docs/teaching/`.

Classification: **older revision that needs a reading-flow rework**, not targeted fixes.
- Two framed `.neural-lab` cards (11 px eyebrow, H3) plus a framed `TensorContractFigure` panel; controls (four sliders + number boxes; a select + four sliders) above their output.
- No SVG on the page. `TensorContractFigure` and the graph lab's "path" are text tiles; the only grid-like view is the HTML residual grid in the broadcast lab. This is skill failure mode 15 for a tensor lesson.

Programme reruns (Python 3.12.8, NumPy 2.4.4, torch 2.6.0+cu124 with a CUDA device; nothing installed; the page's command installs unpinned numpy/torch and the record used NumPy 2.3.5, torch 2.14.0+cpu):
- `tensor_shape_gradients.py` runs here; every value is identical to `native-evidence.json` (broadcast case, initial loss 2.577083333333334, all manual gradients, 30 matched steps, final loss 0.07536894403997262); only the printed version strings differ.
- `tensor_boundary_audit.py` runs here; all routing, alias, conversion and saved-value results are identical. Because CUDA is available, its optional device branch also executed here (`cuda: {available: true, executed: true, device: cuda:0, gradient_device: cpu}`), which the record could not run.
- The page shows **no programme output block**; nothing hand-written is presented as stdout. The prose numbers (losses 0.5/1.5, gradients, 24.5/7/21) recompute exactly.

Evidence: `scratchpad/review/cf1518/tensor/` (`cap/` screenshots/reports at 390/768/1280 with a real 32 px default font, `selects.out`, `scan.json`, `runall.out`), `scratchpad/review/cf1518/run/tensor/` (`shape.out`, `audit.out`), `scratchpad/review/cf1518/recompute.out`. Screenshots in this folder: `contract-figure-textboxes-midword-1280-32px.png`, `graph-path-textboxes-390-32px.png`.

## Material findings

1. [C] The tensor, the broadcast and the computation graph are never drawn. `TensorContractFigure` (§1) is four bordered text tiles ("Input X[B,F] / B observations, F features each", "× W[F,O]", …) inside a framed panel, and at 1280 px with a 32 px font it breaks "observ|ations", "featur|es", "outpu|t", "Predic|tion" (`contract-figure-textboxes-midword-1280-32px.png`). The broadcast lab shows the result grid but not the alignment ([2,1] against [2] stretched to [2,2]). The graph lab's "Forward" figure is five text tiles plus two text boxes (`graph-path-textboxes-390-32px.png`), so the canonical computation-graph picture (nodes w, x, ×, b, +, −target, ½r², forward values on edges, backward gradients flowing the other way, detach as a cut edge) is missing, as is any picture of storage aliasing. Fix: diagram gaps 1–5.
2. [D] Practice answers are reachable or printed.
   - **A valid shape, the wrong pairs** (predictions [0,4], targets [1,3]): the broadcast lab reaches it (p0 = 0, p1 = 4, y0 = 1, y1 = 3 are on its 0.25 grid) and prints paired loss 0.5, ∂L/∂p = [−0.5, 0.5], cross residuals [[−1,−3],[3,1]], cross loss 2.5 and ∂L/∂p = [−1, 1]: the whole solution.
   - **Choose the intended boundary**: §4's table (clone: copies storage, keeps route; detach().clone(): copies, no route) and the sentence "For a stored independent snapshot, a detached clone separates both the dependency and the storage; for a differentiable copy, use clone alone" are the solution.
   - Fix: a cross-pairing practice the lab cannot represent (three rows, or [B,O] with O = 2 against [B]), and a boundary practice about a different case (e.g. a teacher target that must be detached but stay on GPU, or `x.to(torch.float64)` vs `.to(torch.int64)` under backward).
3. [C]/[E] Reading flow, lab structure and text: framed cards with eyebrow and H3 and a framed figure panel; controls above the visual; each numeric control duplicated as slider + number box (eight inputs for four numbers in the broadcast lab); the broadcast lab repeats the gradients in a fixed-14 px table that scrolls sideways at 390 (360 > 324 px); the graph lab's backward box uses `overflow-wrap: anywhere`, which splits "∂L/|∂b" at 390; the graph lab labels the connected mode with the internal id "connected" while the select says "Original product"; the routing select clips "product.detach().clone()" at every width (386 px in 254–287 px) and "product.detach()" at 390/768 (`selects.out`). Readouts print hyphen-minus ("-0.5", "-1") while the prose uses "−". Fix: unframed labs, drawings first, one compact control row under each, readouts in rem, typographic minus, the mode's learner label.
4. [B] Author/process language and revision words attached to programmes and runs: "The retained evidence for this lesson uses PyTorch 2.14 on CPU; that optional device-copy branch is identified as unexecuted here" (process language, and the branch does run on a CUDA machine such as this one); "The supplied shape program is already a repaired loop"; "a two-output fixture", "a controlled training fixture … this fixture makes a tensor-contract failure individually traceable", and the printed keys `broadcast_fixture` and `final_training_fixture_loss`; "Official current documentation inspected 28 September 2026; native evidence records its tested runtime"; "We reuse that mechanism conceptually instead of creating another competing engine"; "affine_gradients owns … NumPy owns …"; "The previous GPU lesson owns transfer timing". Fix: subject wording ("On a machine with CUDA, the audit also copies a CPU leaf to the GPU and checks that its gradient returns to the CPU"; "the shape program below"; "a two-output example"; keys `broadcast_case`, `final_training_loss`, then rerun, which reproduces the values here), and drop the inspection note from the sources.

## Diagram and illustration gaps

1. Affine layer as tensors (§1, replaces `TensorContractFigure`) — proposed drawing: X as a B × F grid (B = 3, F = 2, rows coloured by observation), W as F × O (O = 2), the contracted F axis drawn as matching edges, b as a 1 × O strip with ghost copies down B rows, the prediction B × O grid with row colours kept, Y beside it with the same row colours, then the residual grid and the reduction arrow "sum ÷ 2BO → scalar". Sizes to scale.
2. Broadcasting alignment (§2, above the broadcast lab) — proposed drawing: predictions [2,1] and targets [2] right-aligned on axis labels; the missing leading axis inserted as length 1; both stretched (ghost copies hatched) into the [2,2] result whose diagonal (amber) is the intended pairs and off-diagonal (grey) the accidental ones. The lab's four values feed the drawing.
3. Pullback shapes (§3, with the gradient table) — proposed drawing: G[B,O] flowing back to X via Wᵀ, to W via Xᵀ, and to b by summing down the B axis (arrows collapsing three rows into one strip), with each gradient grid drawn in the shape of its parameter.
4. Computation graph with detach (§4, replaces the five tiles) — proposed drawing: nodes w, x, ×, routed product, b, +, target, −, ½(·)², L; forward values on edges (6, 7, 7, 24.5) in one style, backward values (7, 21) in another, flowing the other way; in detach mode the edge from × to the routed node is cut and w's gradient reads "None"; clone drawn as a copy node that keeps the edge.
5. Storage vs graph (§4, beside the four-row table) — proposed drawing: tensor objects (original, clone, detach, detach().clone()) as name boxes pointing to storage buffers (shared buffer for original/detach, separate buffers for the clones), with grad_fn edges drawn separately, so the two independent questions are visibly two kinds of arrow.
6. Device and dtype boundary (§6) — proposed drawing: a CPU leaf → `.to("cuda")` → ops on the GPU lane → gradient arrow back to the CPU leaf; `.to(float64)` as a differentiable edge and `.to(int64)` as a cut edge.

## Minor findings

1. The broadcast lab's two panels sit side by side at desktop and stack at narrow widths; the surrounding text names them by caption, so no left/right wording problem. Its gradient table duplicates the panel readouts.
2. The install line `python -m pip install numpy torch` is unpinned while the record names versions; harmless here (identical values with NumPy 2.4.4/torch 2.6.0).
3. Code blocks scroll sideways (shared follow-up, noted, not blocking).

## Verified clean

- Coverage: the five blueprint outcomes are taught (axis naming and cross-pairing, shape-correct affine pullbacks with explicit reduction, aliasing vs connectivity, None/zero/unretained gradients, scratch vs matched `nn.Linear` loop); the five blueprint misconceptions are addressed.
- Correctness (`recompute.out`): p = [1,3], y = [2,4] gives paired residuals [−1,−1], loss 0.5, gradients [−0.5,−0.5]; cross residuals [[−1,−3],[1,−1]], loss 1.5, gradients [−1,0]; practice 1's solution (0.5, [−0.5,0.5]; [[−1,−3],[3,1]], 2.5, [−1,1]) and practice 2's ([9,12]; mean [3,4]) are correct; scalar path output 7, loss 24.5, ∂L/∂b = 7, ∂L/∂w = 21. PyTorch behaviour claims (`.to` returning self, float conversion differentiable, integer result without grad, detach aliasing, saved-value mutation rejected, CUDA copy returning the gradient to the CPU leaf) were all observed in the local audit run.
- Control sweep (`labelcheck-fill`: 40 broadcast-lab and 44 graph-lab states, each slider at its ends and quarter points and every routing option, at 390 and 1280): 0 issues, no literal undefined/NaN/Infinity, no error. No SVG, so all 19 controls report "no drawing" for the per-control distance check (finding 1). Smallest text: 11 px eyebrow; contract tiles 30.4 px. The green marks `scan16` found are site chrome ("Foundation" badge, published badge, "Mark as complete"), not the lesson.
- `node scripts/find-jsx-comma-text.mjs`: no hits; JSX run-on scan: only attribute and `{" "}` false positives. No raw `_`, `^` or TeX; no literal undefined/null/NaN/Infinity (the "None" readout is intended and distinct from 0); no page overflow; 0 console errors at 390/768/1280 (html computed 32px). No prediction/reveal/graded gates. All four practice solutions were opened and read.

## Corrections

Fixed 2026-12-03 by the topic fixer (reading-flow rework, modelled on the closed PyTorch, JAX and computer-vision lessons). Files: topic entry; `TensorBoundaryLabs.jsx` (rewritten); new `lesson-labs/tensor-reading-flow/` (`TensorShared.jsx`, `TensorFigures.jsx`, `tensor-reader.css`, primitives copied from `PyTorchShared.jsx` with the deep-learning colour roles); `tensor-boundary-lessons.css` deleted (only this topic imported it); `tensor-boundary-models.js` unchanged; `tensor_shape_gradients.py` reworded and rerun; two output files added.

Material findings
1. Drawings. `TensorContractFigure` is gone. §1 `AffineTensorFigure`: X[3,2] × W[2,2] + b (one stored row, two dashed broadcast copies) → Ŷ, then Ŷ − Y → R → L "ΣR² ÷ 2BO", grids to scale, row 2 of X / column 1 of W / the Ŷ cell they make outlined, row 2 outlined through Ŷ, Y, R. §2 the broadcast lab now draws paired p − y[:, None], the right-aligned shape slots ([2,1] vs [1*,2] → [2,2], inserted axis dashed) and the stretched cross subtraction (ghost copies dashed, diagonal outlined as intended pairs, off-diagonal faded), fed by the lab values. §3 `PullbackFigure`: G·Wᵀ → ∂L/∂X [B,F], Xᵀ·G → ∂L/∂W [F,O], G summed down B by three converging arrows → ∂L/∂b [O]. §4 the graph lab draws x, w, ×, route, b, +, target, −, ½r² with forward values and orange backward values; detach modes cut the route edge (white ×), dash w and print "∂L/∂w = None"; clone is a dashed copy node that keeps the edge. §4 `StorageGraphFigure`: four tensor objects with grey storage pointers (p and p.detach() → buffer A; clones → B, C) and separate orange grad_fn edges. §6 `DeviceDtypeFigure`: CPU/GPU lanes, `.to("cuda")`, L = 13 on cuda:0, gradient [4, −6] returning to the CPU leaf; `.to(torch.float64)` keeps grad_fn, `.to(torch.int64)` cut. No mid-word breaks remain in drawings or prose (rendered word-wrap scan 0 at 390/768/1280, 32 px).
2. Practice leaks. Practice 1 is now three rows (p = [2,1,5] as [3,1], y = [1,2,3] as [3]; paired loss 1, ∂L/∂p = [1/3, −1/3, 2/3]; cross [3,3], loss 2, ∂L/∂p = [0, −1/3, 1]); the two-row lab cannot represent it, and the lab now moves only the two targets with p fixed at [1,3]. Practice 3 is replaced by a frozen teacher target on cuda:0 (direct use, `detach()` vs `detach().cpu()`, `no_grad()`), checked with PyTorch 2.6.0+cu124 on the GPU (`practice-check.py`, `practice-check.out.txt`). §4's bootstrapped-target example replaces the teacher sentence; the rendered leak scan finds no practice needle in the body, captions, drawings or labels (only the general §6 phrase "same device").
3. Reading flow. Labs use the shared inline `Investigation` with a lead question in the prose before each; drawing → controls → readout, no frames, eyebrows or H3. Broadcast lab: two target sliders + reset (was 8 inputs), gradient table removed (duplicated the readout). Graph lab: routing as four buttons (no select, so nothing clips), w and target sliders, reset; x = 3 and b = 1 fixed. Readouts in rem with typographic minus and `∂L/∂p` kept unbroken; the learner label "p itself" replaces the internal id. Topic tables use the wrap-then-cards `Table`. Sweep: 107 broadcast states and 524 graph states (every slider step under every routing mode, plus quarter-point grids) at 390/768/1280 with 32 px and 390/1280 with 16 px: 0 label, stroke, fill, outside, overlap, literal or hyphen-minus issues; smallest drawing label 14.6 px at 390/32 (13 px at 16 px default); no sideways page overflow; every control within one screen of the drawing it changes (worst 665 px at 390/32, screen 844); 0 console errors. Official `labelcheck.cjs` and `labelcheck-fill.cjs` (pointed at port 7056): 0 issues at 390 and 1280.
4. Process language. Removed "retained evidence … unexecuted here" and replaced it with the truth from a real run here: PyTorch 2.6.0+cu124 with CUDA, the device branch executed (cuda:0, gradient on the CPU). Also removed "supplied shape program", "fixture" (prose), "documentation inspected …", "We reuse that mechanism …", "owns", "previous GPU lesson", and revision words (original, earlier, new, retained, preserved, supplied, accepted, unchanged) from rendered prose and readouts. `tensor_shape_gradients.py`: module/function docstrings reworded and keys renamed `broadcast_case`, `final_training_loss`; rerun with Python 3.12.8, NumPy 2.4.4, torch 2.6.0+cu124: stdout identical to the pre-edit run apart from the two key names. `tensor_boundary_audit.py` unchanged; rerun output identical. Both verbatim outputs are now shown (`tensor_shape_gradients_output.txt`, `tensor_boundary_audit_output.txt`) with versions stated, followed by a key-by-key reading.

Diagram gaps 1–6: drawn as described in finding 1.

Minor findings
1. Broadcast lab gradient table removed; panels are now one drawing whose parts stack by flow layout, and prose names them by role, not position.
2. Install line pinned to `numpy==2.4.4 torch==2.6.0`, the versions of the shown run; prose says the version keys will show the reader's own.
3. Code-block sideways scroll and filename-header breaks remain a shared follow-up (`Code.jsx`), untouched.

Not changed / follow-ups outside this topic's files
- `docs/teaching/core-frameworks/tensor-shapes-autograd-graphs-device-boundaries/native-evidence.json` pins the pre-edit `tensor_shape_gradients.py` hash 722b4b0f… (old pin verified against the unedited file before editing); the edited file's LF hash is bd6f7c60…; its recorded output keys are the old names. The record is not one of this fixer's files.
- `scripts/verify-core-frameworks-interactions.cjs` asserts the old lab (`data-lab`, the derivative table, hyphen-minus "-0.5", a select and "None (unused route)"); it needs updating for the inline labs. `scripts/verify-tensor-boundary-models.mjs` still passes.

Evidence: `fix-evidence/c32.json`, `fix-evidence/c16.json` (rendered sweeps), `fix-evidence/tsh-check.cjs`, `fix-evidence/graph-lab-detach-1280-32px.png`, `practice-check.py` + `practice-check.out.txt`; ledger proposal `ledger-row-proposal.json`.

## Closure

Closed 2026-12-03 by an independent closure reviewer. **Verdict: ACCEPT.** Every material finding, every diagram gap and every minor finding is closed or has an acceptable recorded reason. No material defects remain.

Build: `dist-review85` on http://localhost:4799, build started 2026-12-03 00:37:00. Every topic source is older: the topic entry and `TensorFigures.jsx` 00:18:14, `TensorBoundaryLabs.jsx` and `tensor-reader.css` 00:07:11, `TensorShared.jsx` 23:47:51, the programmes and outputs 23:46–23:47 on 12-02, and the shared `LessonInvestigation.jsx` on 11-27. No `src` file is newer than the build start.

Programmes (Python 3.12.8, NumPy 2.4.4, torch 2.6.0+cu124, RTX 2060 with CUDA):
- `git diff HEAD -- tensor_shape_gradients.py` changes only the module docstring, the `affine_gradients` docstring and two dict-key string literals (`broadcast_case`, `final_training_loss`). No logic changed. `tensor_boundary_audit.py` matches HEAD.
- Both programmes were rerun here with `python -B`. After CRLF→LF normalisation, stdout is byte-identical to `tensor_shape_gradients_output.txt` and `tensor_boundary_audit_output.txt`. The served files equal the repository files, and all four blocks on the page render the files verbatim (checked at 390 once lazy loading finished).
- The audit's CUDA branch ran here: `executed: true`, `device: cuda:0`, `gradient_device: cpu`. The §6 statement is true.
- The programmes' docstrings and keys contain no revision or author words. The keys `new_leaf_gradient` and `old_leaf_gradient` use their plain technical meaning.

Values recomputed with exact fractions and torch (`practice_recheck.py`, `.out.txt`):
- Practice 1: paired residuals [1, −1, 2], loss 1, gradient [1/3, −1/3, 2/3]; cross rows [1,0,−1], [0,−1,−2], [4,3,2], loss 2, gradient [0, −1/3, 1].
- Practice 2: [9, 12]; with an extra mean, [3, 4].
- Practice 3, run on cuda:0 with a separately built teacher and student:
  - direct use: the teacher gets gradients;
  - `detach()`: t stays on cuda:0, has no grad_fn, and only the student gets gradients;
  - `detach().cpu()`: raises "Expected all tensors to be on the same device … cuda:0 and cpu!" at the subtraction;
  - `no_grad()`: no grad_fn, and the student gradients equal the `detach()` case exactly.
- Device figure: L = 13, gradient [4, −6] on the CPU. `.to("cuda")` and `.to(float64)` give ToCopyBackward0; `.to(int64)` gives [2, −3] with no grad_fn. Storage figure: MulBackward0 and CloneBackward0, with 6.0 in buffers A, B and C. Broadcast lab and graph lab defaults: 0.5 / 1.5, [−0.5, −0.5] / [−1, 0]; 7, 24.5, 7, 21.
- Every drawn value matches. The affine grids are B = 3, F = 2, O = 2. b is one stored row plus two dashed copies. Row 2 of X and column 1 of W make the outlined Ŷ cell, and row 2 is traced through Ŷ, Y and R to "ΣR² ÷ 2BO". The pullback shows three rows converging on the [O] strip.
- Leak sweep over the whole 41 × 41 target grid of the broadcast lab: no gradient has a denominator of 3, so practice 1's thirds are never shown, and no gradient vector equals [9, 12] or [3, 4]. The bare losses 1 and 2 appear for unrelated two-row targets; that is not a solution. The graph lab cannot represent the device or teacher question. No practice presets and no graded gates.

Rendered checks (`closure-check.cjs`, real Edge persistent profiles with a 32 px default font at 390/768/1280 and a 16 px default at 390):
- Per width, 631 lab states: every 0.25 step of y0 and of y1 plus a 5 × 5 grid; and every routing mode × every w step, every target step and a 5 × 5 grid.
- The label check is paint-order aware (a fill painted after a label counts as over it), and it also checks strokes through labels, overlaps, labels outside the drawing and hyphen-minus. Result: 0 issues in all four figures and both labs at every width.
- Smallest drawing label: 14.6 px at 390/32, 13.0 px at 390/16, 24–29 px at 768 and 1280.
- Every control is within one screen of its drawing. Worst gaps: 665 px at 390/32 (screen 844), 477 px at 768 (1024), 384 px at 1280 (900), 238 px at 390/16.
- No page overflow and no drawing or table scrolling sideways. Tables wrap and then become cards: all cards at 390, two tables and two card sets at 768, all tables at 1280.
- The page has no selects or number inputs. Labs are unframed; the "Investigation" eyebrow and H3 are visually hidden by the shared `lesson-investigations.css`, as on the closed PyTorch lesson.
- 0 console or page errors. No literal undefined, null, NaN or Infinity. No TeX. No control bytes in source, programmes or rendered text. Readouts use typographic minus.
- No green or olive in the drawings: cyan for data, amber for parameters, lavender for computed values, orange for gradients, plus greys.
- Rendered banned-word scan: only "recorded route/path", meaning autograd recording, and the site footer's "Previous".
- `node scripts/find-jsx-comma-text.mjs` on the four topic `.jsx` files: no hits. JSX line-break run-on scan, in both directions: none.
- No mid-word breaks in prose or drawings ("observations", "Prediction" and "∂L/∂b" stay whole); the only prose breaks fall at hyphens. Every code block has a learner-facing file name.
- Screenshots: `graph-mode{0..3}-*.png`, `broadcast-*.png`, `tensor-*-390-profile32.png`.

Remaining items (minor; none block closure):
1. At 390/32 the inline code `shares_product_storage` (§6 output reading) is 22 monospace characters, wider than the 348 px column, so `overflow-wrap: anywhere` splits it "stora|ge". A break is unavoidable there. If revisited, add `<wbr>` after the underscores so it breaks at "shares_|product_|storage".
2. Shared follow-ups, as for the closed computer-vision lesson: code `pre` blocks scroll sideways at 390/768, and code-file headers break inside file names at 390/32 ("tensor_shape_gradien|ts.py").
3. Records outside the topic files, already noted by the fixer: `native-evidence.json` still pins the pre-edit hash and old key names, and `scripts/verify-core-frameworks-interactions.cjs` still asserts the old lab. This verifier is not wired into `package.json`; update it before relying on it.

Evidence: `scratchpad/closure/tsh/`:
- `c32-390.json`, `c32-768-1280.json`, `c16-390.json`
- `closure-check.cjs`, `codeprobe.cjs`, `codeprobe-390.json`
- `practice_recheck.py` and `practice_recheck.out.txt`
- `tensor_shape_gradients.rerun.txt` and `tensor_boundary_audit.rerun.txt`
- screenshots
