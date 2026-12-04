# Batch, Layer, Group & RMS Normalization — skill-conformance review

Reviewed: 2026-12-03, source as of commit 3f426dcd plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed (all unmodified since 2026-10-04):
- `src/learn/data/topics/batch-layer-group-rms-normalization.jsx` (2026-10-04 13:56);
- `src/learn/components/lesson-labs/` `NormalizationLabs.jsx` (10-04 14:00), `NormalizationBuildupFigures.jsx`, `NormalizationIntuitionFigures.jsx` (10-04 13:56), `NeuralProgram.jsx` (09-28), `NeuralLessonElements.jsx` (09-24), `LessonElements.jsx` (11-27);
- `public/learn-assets/batch-layer-group-rms-normalization/` (`normalization-experiments.py`, `normalization-backward.py`, `recorded-output.txt`, `snippet-output.txt`, `normalization-backward-output.json`, `data-provenance.md`, `digits-400.csv`; all 09-24).

Build checked: `dist-review11` on http://localhost:4798. `index.html` is dated 2026-11-28 13:04; every topic source is older, so the rendered page is current and the source was judged as rendered.

Ledger: revision 8, content and implementation complete 2026-10-04; record `docs/teaching/deep-learning-beginner/batch-layer-group-rms-normalization/reading-flow-revision.md`, with `reading-flow-review.md` and its closure confirmation (2026-10-04, "every finding is closed"). `nextAction`: implemented, reviewed, integrated; "further topics need a new scoped request". `scope.json`: "current-but-pre-skill-update". **No unfinished plan or redesign.** The record's "Open concerns" (two-mode lab stacks into a long column with its controls far below; membership lab is the tallest figure; SVG text does not grow) and "Proposed shared changes (not applied)" (direct series labels for `NeuralPlot`) are still visible on the page (findings 4, 5, 6).

Classification: **needs a reading-flow rework of its core pictures, not only targeted fixes.** The argument, the numbers and the code are sound and mostly recompute, but most "figures" that carry the core ideas (the drift, the layer anatomy, γ/β, BatchNorm's two modes, causal leakage) are sentences and numbers in bordered boxes joined by arrows (skill failure mode 15). The only real drawings are the token plane, the dependency graph and the placement diagrams, and those are drawn small. Redrawing the opening four figures and the two-mode lab changes the reading flow of sections 1, 2 and 5; the remaining items are targeted.

Programme reruns (Python 3.12.8, NumPy 2.4.4, scikit-learn 1.7.2, torch 2.6.0+cu124; nothing installed; the page names Python 3.12.14, NumPy 2.3.5, scikit-learn 1.9.1, torch 2.14.0+cpu):
- `normalization-experiments.py`: runs (38 s). Stdout equals the linked `recorded-output.txt` except the last float digits of the three seed-50 `layer` rows (e.g. `0.02319212444…` vs `0.02319212257…`); every value in the epoch-50 table and the measured lab rounds identically, so the page's numbers reproduce; the file is not byte-identical here.
- `normalization-backward.py`: runs. Its stdout (a `json.dumps` print) differs from the linked "Recorded output" `normalization-backward-output.json` in two lines: RMSNorm `"forward_error": 0` (the file) vs `0.0` (real stdout; `json.dumps` of a float never prints `0`), and GroupNorm gradient error `6.66e-16` (file) vs `4.44e-16`. The first shows the file is a re-serialised record, not verbatim stdout (finding 9).
- Precision snippet (float16 RMS): prints `tensor([[0.8486, 1.1318]], dtype=torch.float16)`, identical to `snippet-output.txt`; the in-code comment `# derived: approximately [.8486, 1.1318]` is hand-written but true.
- Backward NumPy snippet: prints `[[ 0.162221  1.135549 -1.29777 ]]` and `[0.]`, identical to `snippet-output.txt`.
- No shown programme output on the page is hand-written beyond the labelled comment above.

Evidence: `scratchpad/review/dl0407/norm/` (`cap/` screenshots and `report.json` at 1280/390/768 with a real 32 px default font, html font-size confirmed 32px; `scan.json`, `runall.out`, `textclip-*.txt`, `minfont.txt`, `labelcheck-*.txt`), `scratchpad/review/dl0407/run/norm/` (stdout/stderr of each programme), `scratchpad/review/dl0407/recompute.out`. Screenshots in this folder: `drift-figure-text-boxes-1280-32px.png`, `running-mean-labels-collide-390-32px.png`, `dependency-graph-clipped-390-32px.png`.

## Material findings

1. [C] **Core figures are formatted text, not drawings** (failure mode 15). `ScaleDriftFigure` is twelve bordered cards of "score / tanh / slope" with no tanh curve; `NormalizationNetworkFigure` is five stacked text panels ("1 · Weighted sum…", "2 · Measure the group" with a formula list); `AffineChoiceFigure` is three rows of number chips; `BatchNormalizationStateLab` is two columns of sentence boxes joined by ↓ ("Batch statistics · computed now", "Stored buffers · read only"); `CausalNormalizationFigure` is two text blocks. The opening claim ("the unit can no longer tell A from D … tanh is flat") is never shown on a tanh curve, and the layer is never drawn as the vocabulary's neuron (inputs, weights on wires, Σ + b, then the new normalize block, then tanh). Evidence: `drift-figure-text-boxes-1280-32px.png`; `cap/w1280-05…`, `w1280-06…`, `w1280-16…`, `w1280-15…`. Fix: see diagram gaps 1–5.
2. [E] **Running-mean weight bar: labels collide and clip.** `RunningStatisticWeightsFigure` squeezes "Batch 1/2/3" into segments 8–10 % wide: at 390 the top row reads "tchtch", at 768 and 1280 "Batch 2Batch 3" run together and "Batch 1" is not visible. `textclip` reports "Batch", "2", "Batch", "3" clipped by `span.normalization-memory-2/3` at 390 and 768. Evidence: `running-mean-labels-collide-390-32px.png`, `cap/w1280-18…`. Fix: label small segments outside the bar with leader lines (or draw it as four stacked columns with heights 0.729/0.081/0.09/0.1), never inside a segment narrower than its label.
3. [E] **Tables and a drawing scroll sideways at 390 px.** Eight `neural-table-scroll` regions scroll (group-size table 447/350, LayerNorm/RMSNorm table 509/350, one-pass table 461/350, single-image table, three-switches table, gradient-lab route table 500/350, epoch-50 results 500/350, measured-lab epoch table 600/350), and the dependency graph `normalization-graph-scroll` (380/350) scrolls with its "spread route" label cut to "spre / rout". Evidence: `cap/report-390.json`, `dependency-graph-clipped-390-32px.png`. Fix: narrow recompositions (one card per row with label: value pairs, or transpose to two columns) and a narrow layout of the graph that fits 350 px with labels inside.
4. [C] **Measured-runs lab breaks the plot vocabulary and uses green.** The four series are named only in a separate legend (none/batch/layer/rms), not on the curves; the BatchNorm series is mint green `rgb(143, 201, 181)`; layer and RMS overlap so closely that the three normalized curves cannot be told apart; axis titles are 13 px. This is the record's own unapplied "direct-label option" proposal. Fix: label each curve at its end, use a non-green distinct hue for BatchNorm, and add a zoomed inset (or a log y-axis) for epochs 5–50 where the normalized runs separate.
5. [C] **Lab controls are more than one screen from what they change.** At 390 px the membership lab is 2,236 px tall with all 22 controls (cell buttons, rule choice, 9/19 switch) separated from the example-0 cells they change; the BatchNorm two-mode lab is 4,234 px tall with its mode buttons under both stacked panels (the record's own open concern). `scan.json` lists 26 controls over one screen. Fix: in the membership lab, put rule and 9/19 controls directly above example 0 and draw example 1 compactly beside it; in the two-mode lab, show one mode at a time beside a persistent buffer store, with the mode/run controls under that one panel.
6. [E] **Small SVG drawings at every width.** The token plane, dependency graph and pre/post-norm placement are fixed-size SVGs whose labels render at 13–15 px at 390 but stay at about the same absolute size at 1280, where the drawings occupy a small part of the column (`cap/w1280-13…`, `w1280-20…`, `w1280-26…`): the drawings read as thumbnails next to 32 px prose. Lines also cross labels: the cyan token line runs through "mean point" at common offsets 2, 10 and −2 and both slider ends (`labelcheck-390.txt`). Fix: scale the drawings to the column, set label size relative to root text, and place "mean point" on the side of the dot away from the token line.
7. [D] **Practice answers are printed in the body.**
   - **"A null change"**: §2 says "Shift every score down by five … the normalized values are identical. Subtracting the group mean removes any constant added to every member", and §4 plus the token-plane lab show RMSNorm changing under a common offset — the whole solution.
   - **"Follow two kinds of state"** (`no_grad` and BatchNorm buffers): the three-switches table states "`torch.no_grad()` … does not stop training-mode BatchNorm buffer updates" and the next paragraph "A forward pass alone does not perform an optimizer update".
   - **"Check apparent equivalence"**: §3 "Group limits do not erase parameter differences" gives the answer ("LayerNorm can learn a distinct scale and shift for every element … GroupNorm learns them per channel and shares them over positions").
   - **"Choose a diagnosis from evidence"**: §5 "If a model adapts BatchNorm statistics to a deployment sample, that still consumes information … Do not quietly recalibrate on a final test".
   - **"Fix an axis bug"**: the causal figure and its paragraph state the diagnosis and the repair (normalize over D, not (T, D)).
   - Fix: replace each with a transfer case the page does not settle — e.g. a group-wise offset added to only one GroupNorm group; a frozen backbone with dropout and `requires_grad_(False)` whose buffers still move; InstanceNorm vs GroupNorm(C, C) with a per-position affine; a padding-mask bug in a token LayerNorm; a running-statistics recalibration on an unlabelled *validation* stream with a stated protocol.
8. [B] **Revision and author words attached to programmes, runs, files and outputs.** "Recorded results at epoch 50"; the link "Recorded complete-program output" to `recorded-output.txt`; "The recorded run used Python 3.12.14 … Rerunning the program in that recorded environment reproduced every saved result exactly"; "The code records epochs … rather than fabricating smooth curves"; "In the executed fixture"; "Those are executed values"; "Its fixture is the three-input example"; "comparison fixtures"; "the fixture the implementation section later runs"; "The existing forward experiment remains the owner of running mean/variance and evaluation-mode checks"; "They own the forward mechanism … We do not need to recopy that forward implementation into another neural architecture lesson"; the lab title "Recorded training runs" and "Recorded CPU runs replayed from saved values"; "Recorded output" link to the backward JSON. The linked `data-provenance.md` says "byte-identical copy of the Perceptrons packet's asset" and "Actual author execution on 2026-09-12"; both programmes name their checks `fixtures`. Fix: describe the subject ("Results at epoch 50", "Complete program output", "the three-input example", "the forward program implements…"), rename `recorded-output.txt` and `fixtures()`, and rewrite the provenance file in learner terms.
9. [D] **A linked "Recorded output" is not verbatim stdout.** `normalization-backward-output.json` prints RMSNorm `"forward_error": 0`, which the programme's `print(json.dumps(results, indent=2))` cannot produce for a float (it prints `0.0`); the file was re-serialised or edited. Fix: regenerate the file by redirecting the programme's stdout (and say which environment), or drop the link.

## Diagram and illustration gaps

1. **Drift and repair (opening)** — currently twelve text cards. Proposed drawing: one tanh curve on shared axes, three rows or three overlaid marker sets: cyan dots A–D at −1.5…1.5 on the bending part with short tangent segments showing slopes 0.18–0.79; the same examples at 6–12 on the flat tail with near-horizontal tangents and the slope readout 2.5 × 10⁻⁵; the normalized −1.342…1.342 back on the bend. Label each dot with its letter, mark "flat tail" and "responsive region".
2. **One normalization layer** — currently five text panels. Proposed drawing: the vocabulary neuron for one unit (cyan inputs, amber weights on the wires, Σ + b), then a white "normalize" operation box fed by a violet statistics pair μ = 9, s = 2.236 computed from the four examples (drawn as four stacked example rows A–D), then amber γ, β, then tanh; trace example A's values (6 → −1.342 → −1.342 → −0.872) along the path with a thick white outline.
3. **γ and β** — currently number chips. Proposed drawing: a number line with the four normalized points, and two transformed copies drawn as arrows from each x̂ to γx̂ + β (γ = 2, β = 1; γ = √5, β = 9 landing on 6, 8, 10, 12), so "order and gaps survive" and "can undo itself" are visible.
4. **Canonical axis picture** — the grouping is shown only as tagged value grids. Proposed drawing: the field's N × C × (H·W) block (Wu & He Fig. 2) drawn four times for (2, 4, 1, 2), with the cells of one statistics group filled and the others outlined, BatchNorm/LayerNorm/InstanceNorm/GroupNorm(2) labelled on the block; keep the value grid in the lab.
5. **BatchNorm's two modes and its buffers** — currently stacked sentence boxes. Proposed drawing: one data-flow per mode, batch [1, 3, 5, 7] entering left, a violet "batch statistics" node used only in training, an amber-outlined buffer store (μ_run, v_run) with a dashed write arrow in training and a read-only arrow in evaluation, output values on the right; the mode toggle under the drawing.
6. **Causal leakage** — currently two text blocks. Proposed drawing: a token sequence t = 1, 2 with feature cells, a bracket showing the (T, D) statistics group spanning the future token, a neutral dashed "dependency" arrow from the changed future token back to the present output, and the per-token (D) bracket for comparison.

## Minor findings

1. [B] The model strip's caption says "Data flows left to right; on narrow screens, top to bottom", but at 1280 px with 32 px text it already stacks top to bottom (`cap/w1280-22…`). Say "follow the arrows".
2. [B] Practice "Different running state" gives data but asks no question (what to compute is only implied by the solution). Add the question.
3. [E] The token-plane readout ends "cyan length 3.162" while the drawing's axes silently zoom at large offsets; the zoom note is only in the prose. Put the axis range on the plot.
4. [E] The placement diagrams' vertical branch lines pass behind the "LayerNorm" and "F(u) = 0u" boxes (reported by `labelcheck`); harmless because the boxes are opaque, but the arrowheads sit on the box edges at 1280 — check after rescaling.
5. [B] "PyTorch's RMSNorm … the paper reports … 7–64% lower running time" and the 2.14 documentation links describe a library version newer than any local check here; the statements match the cited documents but were not rerun locally (torch 2.6 here).

## Verified clean

- Freshness: all sources older than `dist-review11`; html computed font size 32px at all three widths; no page-level overflow; no console errors.
- `node scripts/find-jsx-comma-text.mjs` on the topic and its four lab/figure files: no findings. JSX line-break run-on scan: only JSX-prop false positives.
- No raw `_`/`^`/TeX in rendered text; the one "null" hit is the practice title "A null change". KaTeX displays scroll at 390 (shared follow-up, not blocking).
- Recomputed with Python -B (`recompute.out`): drift slopes 0.181/0.786, max late slope 2.46 × 10⁻⁵, normalized slopes 0.240/0.824, tanh(−1.342) = −0.872; s = 2.236; running means 0.4, 0.76, 1.084, running variance 1.566667, evaluation value 0.479360, limit −1.162, 72.9 %; every LayerNorm/RMSNorm table entry; the three-route trace (s = 2.0548, x̂₀ = 0.162, mean(ux̂) = −0.4056, routes 0.146/−0.146/+0.032, direct sum 0.438, ds = 0.054); the γ/β example (loss 0.999985 → 0.639992, gradients and outputs); √ε = 0.0032; ε-variance 1/2 and 0.0099; 536,870,912 elements, 2 GiB/1 GiB; weight-norm example; all practice solutions (practice 1, 2, 3, 4, 6, 9).
- All rendered labels in drawings are ≥ 12 CSS px at 390 with 32 px text (`minfont.txt`: minimum 13.0 px).
- Programmes run locally; the epoch-50 table, gradient fixtures and both snippets reproduce (see above).

## Corrections

Fixed 2026-12-03 by the topic fixer (reading-flow rework of the core pictures, modelled on the closed tensor-shapes lesson and its `tensor-reading-flow/` primitives). Files: topic entry (rewritten around the new drawings); new `src/learn/components/lesson-labs/normalization-reading-flow/` (`NormShared.jsx` and `norm-reader.css`, copied from `TensorShared.jsx`/`tensor-reader.css` with an `nm-` prefix; `NormFigures.jsx`; `NormLabs.jsx`); `normalization-measurements.js`, `normalization-program.js` and `normalization-backward-program.js` regenerated; programmes, outputs and provenance under `public/learn-assets/batch-layer-group-rms-normalization/` (packet copies in `docs/teaching/drafts/batch-layer-group-rms-normalization/` kept byte-identical). The old `NormalizationLabs.jsx`, `NormalizationBuildupFigures.jsx`, `NormalizationIntuitionFigures.jsx` and their CSS are no longer imported by the topic but were left in place, because scripts in `scripts/` still import or read them.

Material findings
1. Formatted-text figures replaced by drawings laid out in CSS pixels at the measured column width (labels 0.75 rem up to a width limit, never below 13 px, dark halo). Every core picture is drawn (diagram gaps 1–6 below); the opening claim is shown on a tanh curve and the layer is drawn as the vocabulary's neuron.
2. Running-mean weights: `RunningWeightsFigure` is four columns whose heights are the weights 0.729 / 0.081 / 0.09 / 0.1, weight above each column, name and batch mean below; no label sits inside a segment. Prose gives the sum 1.244.
3. Sideways scrolling: every topic table uses the wrap-then-cards `Table` (cards at 390); the one-training-pass table is plain wrapping text instead of long KaTeX. The dependency graph is redrawn top to bottom at the column width, with no scroll region. Page overflow false, no scrolling region outside code blocks and KaTeX displays, no clipped text at 390/768/1280 with a 32 px default font and at 390 with 16 px.
4. Measured-runs plot: own plot, every curve named at its end with collision-free leaders (no legend); none = neutral white, BatchNorm amber, LayerNorm cyan, RMSNorm violet (no green); log y-axis for both losses (ticks chosen from the data), axis title at label size. The prose says LayerNorm and RMSNorm nearly coincide and that the correct counts are within two images at epoch 50 (checked against the data).
5. Control distance, measured figure-local (each control operated, changed drawings diffed): worst gap 555 px at 390/32 (screen 844), 326 px at 768 (1024) and 1280 (900); BatchNorm's run button in training mode 179 px. The membership lab is one compact drawing (cells clickable and keyboard-operable) with the rule buttons and a slider for example 1's first value (9–29) directly under it; the BatchNorm lab shows one mode at a time beside the stored buffers, with mode/run/reset under it.
6. Drawings scale with the column (token plane, dependency graph, placement and all new figures): smallest label 24 px at 768/1280 with 32 px text, 14.6 px at 390/32, 13 px at 390/16. "mean point" and "token" are placed by a half-plane rule on the side of the dashed diagonal away from the other line; the axes are a frame with the range printed at the corners and in the readout.
7. Practice leaks: five tasks replaced with new setups and numbers — 5 "Padding inside a reduction" (valid values [3, 4] padded with zeros: 0.700 with padding vs −1.000 masked; masked statistics; time mixing), 7 "An offset inside one group" (GroupNorm with 2 groups, channel-wise offsets, outputs before and after), 8 "A frozen model whose predictions move" (requires_grad_(False) + no_grad + training mode; buffers 0.542 / 1.271; evaluation output 1.293), 10 "Same groups, different state" (InstanceNorm2d(affine) vs GroupNorm(C, C); they differ once track_running_stats=True and eval()), 11 "Adapting statistics honestly" (validation images used to refresh statistics). The body sentences that answered the old adaptation task were removed; the causal investigation shows only the (T, D) dependency. Practice 1 moved to scores 2, 6, 8, 16, and the numbers of 5 and 7 were chosen after a sweep found the earlier candidate answers printed in membership-lab and token-plane states. Practices 5, 7, 8 and 10 checked with torch 2.6.0 (`practice_check.py`, `.out.txt`); 1, 5 and 7 recomputed in Python. Leak scan: see Evidence.
8. Process words: "recorded / fixture / owner / executed" wording removed from prose, captions, labels, link text, programme docstrings and file names. `recorded-output.txt` replaced by `normalization-experiments-output.txt`; `fixtures()` renamed `mechanism_checks()`; `data-provenance.md` rewritten in learner terms (missing spaces fixed, no packet or author notes). Remaining rendered hits are plain subject uses ("the new batch value", "earlier layers", "values unchanged").
9. Backward output: the re-serialised JSON is deleted; `normalization-backward-output.txt` is the verbatim stdout of a local run and is shown on the page with its environment. The prose now quotes the real magnitudes (library comparisons ≤ 1.8 × 10⁻¹⁵, finite differences about 10⁻¹⁰).

Programmes (Python 3.12.8, NumPy 2.4.4, scikit-learn 1.7.2, torch 2.6.0+cu124 on the CPU with one thread; run from a scratch copy so nothing was written under `public/`):
- `normalization-experiments.py`: module docstring reworded and `fixtures` renamed `mechanism_checks`; the AST equals the original's minus the docstring and that rename (`astcheck.py`). Rerun (34 s): stdout differs from the old stored file only in the last float digits of the three epoch-50 `layer` rows; saved verbatim as `normalization-experiments-output.txt` (byte-compared) and shown on the page labelled with these versions. The install line pins numpy 2.4.4, torch 2.6.0 and scikit-learn 1.7.2. `normalization-measurements.js` is regenerated from this run's `calculated-inputs.json` (one lab value moves in the sixth decimal: seed 2 LayerNorm epoch-20 validation 0.184607); the epoch-50 table and the quoted check bounds (3.1 × 10⁻¹⁵, 1.8 × 10⁻¹⁵, 1.4 × 10⁻¹⁵) come from this run. New LF hash af4725006583cfb0…; no LF pin of the old programme exists outside the ledger.
- `normalization-backward.py`: docstring only; AST identical minus the docstring. Rerun output saved verbatim. New LF hash 78ad2752859d26fe….
- Snippets rerun: output identical to `snippet-output.txt` (kept byte-identical). The hand-written `# derived …` comment was removed; the snippets have learner file names (`promote_before_squaring.py`, `normalization_vjp.py`) and verbatim output blocks; the setup block is `setup-and-run.txt`. No code block shows a `<lesson-id>-example-NN` name.

Diagram gaps
1. `DriftFigure`: two stacked tanh plots on one z axis (−3 to 13). Upper: rings A–D at −1.5…1.5 on the bend and dots A–D at 6…12 on the flat tail, each with an orange tangent; brackets "tanh bends" and "tanh is flat"; slope ranges in the notes. Lower: violet normalized points on the bend, grey rings where the late scores were.
2. `LayerFigure`: the vocabulary neuron (cyan x₁–x₃, amber w₁–w₃ on the wires, Σ + b), the four scores of A–D feeding a violet μ = 9, s ≈ 2.236 box, the normalize operation, γx̂ + β with amber γ = 1, β = 0, tanh, output; example A traced in white-outlined tags 6 → −1.342 → −1.342 → −0.872. Drawn top to bottom, as the lead says.
3. `AffineFigure`: three number lines on one scale with dashed same-example connectors: x̂ (A–D), γ = 2 / β = 1, and γ = √(5 + ε) / β = 9 landing on 6, 8, 10, 12.
4. `AxisCubeFigure`: the N × C × (H·W) block (2, 4, 2) drawn four times with one statistics group filled (BatchNorm, LayerNorm, InstanceNorm, GroupNorm with 2 groups), axes labelled; the value grid stays in the membership lab. `PoolingFigure` redraws the 4 × 3 layer grids with one outlined group each.
5. `BatchNormalizationStateLab`: one mode at a time; batch [1, 3, 5, 7] → normalize → output; violet batch-statistics box (white outline when read; dashed, crossed and "not used" in evaluation) and stored-buffers box (dashed write arrow in training; read arrow and white outline in evaluation).
6. `NormalizationCausalLab`: present token [1, 3] and future-token cells, one (T, D) statistics outline or two per-token outlines, a dashed dependency arrow to the present outputs or a cut path; controls: statistics axes and future token [5, 7] / [15, 17].

Minor findings
1. The experiment network is a top-to-bottom drawing with vector bars to scale (64/32/32/32/10); the lead says "follow the arrows"; no left/right wording.
2. "Different running state" now asks for the running mean and variance, the training divisor and the evaluation output.
3. The token plane prints its axis range at the frame corners and in the readout.
4. Placement drawings redrawn at the column width; arrowheads stop 3 px before boxes; label checks clean in all 21 slider states.
5. Library statements rechecked with torch 2.6.0 (`practice_check.out.txt`): RMSNorm has only a `weight` parameter and `eps=None` by default; training BatchNorm rejects one value per channel; LayerNorm normalizes the last dimension; the backward-route totals [0.032, −0.019, −0.013] match torch's LayerNorm backward and central differences. The 7–64 % figure is attributed to the RMSNorm paper; the 2.14 documentation links are kept.

Also: the gradient lab's drawing prints live values in every node, so its slider changes the drawing; `BackwardRoutesFigure` and `AxesFigure` are redrawn as SVG in the same system; every lab's question is stated in the prose just before it (titles are visually hidden by the shared `Investigation`).

Evidence (scratchpad `fix-dl04/`; build `dist-fix-dl04` on port 7061; real Edge profiles with 32 px and 16 px default fonts):
- `ev/final-390-32-full.txt`, `ev/final-768-32.txt`, `ev/final-1280-32.txt`, `ev/final-390-16.txt`, `ev/final2-390-32.txt` (+ JSON): label stroke/fill/overlap/size/outside checks on all 16 drawings and every lab state (every choice × every slider step; the token plane's full 41 × 17 grid at 390/32, 697 states; 16 cell selections; 30 BatchNorm passes in both modes): 0 issues at every width; no page overflow, no sideways scrolling regions, no clipped text, no selects, no TeX, literals or control bytes, 0 console errors; control gaps as in finding 5.
- `ev/leak.txt`: practice needles against the body, programme outputs and every lab state (1,130 states, every quantity printed in readouts, tables, drawing labels and accessible names). No practice setup and no answer set is reachable or printed. The remaining hits are single coincident numbers in unrelated quantities: one RMSNorm output of a token-plane state (1.177, 0.861, 1.095), a token-plane length or change ("10.612", "0.306"), a membership-lab output (−0.542), the epoch-1 loss 1.633951, and "seed 1000" in the provenance file.
- `final390/`, `final1280/`: screenshots of every figure, lab and table.
- `practice_check.py` + `.out.txt`, `astcheck.py`, `run/` (verbatim stdout of both programmes and both snippets).
- `node scripts/find-jsx-comma-text.mjs` on the topic and the new lab files: no findings.

Not changed / follow-ups outside this topic's files
- `scripts/verify-normalization-*.mjs`, `scripts/capture-normalization-review.cjs`, `scripts/generate-normalization-lesson.mjs` and `scripts/verify-deep-learning-core-integration.cjs` assert the old labs, `recorded-output.txt` and the old JSON output; they need updating or retiring.
- The ledger `record` (`reading-flow-revision.md`) describes the previous revision; not edited.

## Closure

Closed 2026-12-03 by an independent closure reviewer. Verdict: **ACCEPT**, with three minor follow-ups listed at the end; none blocks closure.

Build: `dist-review96` on http://localhost:4794 (build started 07:35:29). Every topic source is older: the topic entry is from 06:35, `normalization-reading-flow/` from 02:37 to 03:46, the measurement and program data files from 02:41 and the public assets from 02:41. The shared imports were last changed between 09-28 and 11-27.

Programmes (Python 3.12.8, NumPy 2.4.4, scikit-learn 1.7.2, torch 2.6.0+cu124; run from scratch copies in `closure/dl04/run/`):
- `normalization-experiments.py`: compared with git HEAD after removing module docstrings and renaming `fixtures` to `mechanism_checks`, the AST is identical (`ast_head.py`). A rerun took 56 s. Its stdout is byte-identical to `normalization-experiments-output.txt` once line endings are normalized (the published file uses CRLF). `normalization-measurements.js` deep-equals the `digits` block of this run's `calculated-inputs.json` (`meas.mjs`). It differs from HEAD in 16 float tails; the only change visible at six decimals is seed 2 LayerNorm epoch-20 validation, 0.184608 to 0.184607. The epoch-50 table, the 0.150221 influence value, the bounds 3.1/1.8/1.4 × 10⁻¹⁵, "four to five times lower" (ratios 4.29–4.85), "within two images" and "the unnormalized curve stays above from epoch 1 on" all match the run.
- `normalization-backward.py`: the docstring is the only change (AST identical). The rerun's stdout is byte-identical to `normalization-backward-output.txt`. The quoted bounds hold: at most 1.78 × 10⁻¹⁵ and 1.1 × 10⁻¹⁰.
- Snippets: both code blocks were extracted from the page and rerun. Their output equals the page's output blocks and `snippet-output.txt`.
- The setup block pins numpy 2.4.4, torch 2.6.0 and scikit-learn 1.7.2. The page, the output titles, the measurements header and `data-provenance.md` name the real run environment (3.12.8, CUDA 12.4 build on the CPU, one thread), and the page states that another build can change the last digits. The 2.14 documentation links remain doc links only. The provenance file's SHA-256, split seed 22, shuffle seed 1000 + seed, learning rate 0.1 and batch size 28 match the program.
- A grep of `src/`, `public/learn-assets/` and `public/learn-code/` finds no reference to `recorded-output.txt` or `normalization-backward-output.json`. Only `scripts/` still mention them, as the fixer recorded.

Practices: every practice was recomputed independently in NumPy and torch 2.6 (`practice.py`, `practice.out`). The results:
- P1: spread 5.0990; normalized values −1.177, −0.392, 0, 1.569; slopes 0.0707/2.5e-5/4.5e-7/5.1e-14 rising to 0.317/0.861/1/0.159; relative gain 3.1 × 10¹².
- P2 and P3 match; torch's LayerNorm backward gives [0.102, −0.204, 0.102].
- P4: 24, 24 and 12.
- P5 (padding): 0.700 with padding, −1.000 masked; the padding moves the value from below the mean to above it.
- P6: 3, 6 and 1.2247.
- P7 (offset in one GroupNorm group): (a) zero change. (b) Before [−0.730, −1.095]/[0.365, 1.461], after [1.095, 0.730]/[−1.461, −0.365], with the same variance 7.5. (c) All eight LayerNorm outputs change. Checked against torch GroupNorm.
- P8 (frozen model with moving buffers): buffers 0.542/1.271, evaluation output 1.293, parameters unchanged.
- P9: 500 and 1000.
- P10 (InstanceNorm vs GroupNorm): training-mode difference 4.4e-16. With tracked running statistics, the evaluation outputs differ, and GroupNorm has no buffers.
- P11 (honest statistics adaptation): the reasoning is sound.

Every solution was read with its disclosure open. The two adaptation sentences are gone from the body, and the body's remaining statements (padding changes statistics; the three-switches table) teach the ideas the practices then apply without settling their numbers.

Leak check (`states.mjs` enumerates 2,373 state lines, every printed quantity at its displayed rounding; `leak.py` searches them): the states cover the membership lab (4 rules × 21 values × 16 cells), all 697 token-plane states, the causal lab's 2 × 2 states, BatchNorm after 0–60 training passes in both modes, all 41 gradient states, all 21 placement states and every measured value. Results:
- No practice's setup set or answer set is printed anywhere.
- The hits are single coincident numbers in unrelated quantities. Token-plane RMS outputs or lengths match 1.177, 0.861, 5.099, 0.707, 1.414, 1.095, 0.365 and 0.306. A membership cell shows 0.542. BatchNorm evaluation values at passes 42–57 match 0.392, 1.155 and 0.408.
- The new P5 valid pair [3, 4] also appears as InstanceNorm group [3, 4] (mean 3.5, variance 0.25) in the membership lab and as token [3, 4] in the plane. Any two-value group normalizes to ±1, and the body states this for [1, 3], so this does not leak P5's padding answer.

I agree with the fixer's listed coincidences.

Layout, drawings and labs (`check.cjs`; real Edge profiles with 32 px and 16 px default fonts):
- Root font size was confirmed at 32 px at 1280, 768 and 390, and at 16 px at 390.
- On a direct load, before scrolling, the page does not overflow at any width.
- No sideways scrolling regions outside code blocks and KaTeX displays.
- No elements wider than the column.
- No clipped text. The only hits are the lab titles, which the shared CSS hides visually (`clip-path: inset(50%)`).
- No console errors.
- No literal undefined/NaN/Infinity/null, no TeX, no green colours, and no "Practice N", check or reveal controls.
- No JSX comma findings (`find-jsx-comma-text.mjs` on the topic and the three new JSX files).
- No JSX line-break run-ons in the source, and no run-ons in the rendered innerText (`runon.py`).
- No control or zero-width characters in any topic file or asset.

All nine static drawings and every lab state pass the shared label checks (stroke through a label, fill over a label, overlap, outside the drawing, size) with 0 issues:
- At 390/32 the lab sweep is full: membership 212 states, the token plane's full 41 × 17 grid (697), causal 4, BatchNorm 24 (30 passes per mode), gradient 41, measured 9 and placement 21.
- At 768/32, 1280/32 and 390/16 every choice and every slider step were swept, plus the plane's corners.

Smallest label: 14.6 px at 390/32, 13.0 px at 390/16, and 24 px at 768 and 1280.

Tables render as cards at 390. Measured per control, figure-local and after operating it, the worst control gap is 555 px at 390/32 (the membership slider; screen 844), 326 px at 768/32 and 1280/32, and 163 px at 390/16. No control fails to change its drawing or table.

Screenshots of every figure, lab and table are in `shots-390-profile32/` and `shots-1280-profile32/`, with SVG text dumps in each folder's `dump.txt`. I looked at the drawings themselves:
- **Drift plots:** rings and dots on tanh with true tangents, the brackets, and violet repaired points.
- **Layer drawing:** cyan inputs, amber w on the wires, Σ + b, the A–D score strip, the violet μ = 9, s ≈ 2.236 box and white-outlined traces 6 → −1.342 → −1.342 → −0.872.
- **γ/β lines:** −1.683, 0.106, 1.894, 3.683, and 6, 8, 10, 12.
- **Axis block:** drawn four times with the correct filled groups.
- **BatchNorm modes:** shown beside the buffers.
- **Running-mean columns:** 0.729, 0.081, 0.09 and 0.1, summing to 1.244.
- **Backward-route bars:** 0.032, −0.019 and −0.013.
- **Model strip:** bars scaled to 64/32/32/32/10.
- **Placement drawings:** correct.
- **Measured runs:** end labels, no legend, log axes 0.1–3 and 0.01–3, and no green.

Evidence: `scratchpad/closure/dl04/` — `practice.out`, `states.txt`, `leak-states.txt`, `run/` (stdout of both programmes and both snippets), `ast_head.py`, `meas.mjs`, `out-*.txt` and `check-*.json`, `text-*.txt`, and `shots-*`.

Minor follow-ups (none blocks closure):
1. `NormalizationGradientLab`'s accessible description says "A curve on the left marks the direct route from x to d, a bracket on the right the spread route through v and s". The drawing has the curve on the right, running from d to x̂, no bracket, and the "spread route" text on the left. Rewrite the `describe` string to match the drawing.
2. `data-provenance.md` says "UCI's historical test partition". Write "UCI's test partition" to keep the file free of the listed process words.
3. Practices 8, 10 and 11 write `requires_grad_(False)`, `torch.no_grad()`, `track_running_stats=True`, `eval()` and `no_grad()` as plain text, while the body uses `<code>`. Wrap them in `<code>` for consistency.

### Coordinator follow-up (2026-12-03)

The coordinator fixed all three minor items from the closure:

1. **Gradient lab description.** `NormalizationGradientLab`'s accessible description now matches the drawing. It names the mean route on the left through μ, the direct route straight down from x to d, the spread route on the left through v and s, and the curve on the right that carries d straight to x̂.
2. **Provenance wording.** In data-provenance.md, "UCI's historical test partition" now reads "UCI's test partition".
3. **Code formatting in practices.** In practices 8, 10 and 11, `requires_grad_(False)`, `torch.no_grad()`, `model.eval()`, `track_running_stats=True` (twice) and `no_grad()` are now wrapped in `<code>`.

The JSX comma scan is clean, and none of the three files contains control bytes. The rendered check runs on the next build.

### Coordinator verification (2026-12-03)

The coordinator follow-up edits were checked on dist-review98, whose build started at 08:28:17, after those edits:
- The bundle contains the corrected gradient-lab description.
- The served data-provenance.md no longer contains "historical".
- figure-reader reports 9 figures and 27 SVGs, with no empty drawings, no overflow and no errors at 1280 and 390 with a 16 px font and at 768 with a real 32 px font.

The topic closes.
