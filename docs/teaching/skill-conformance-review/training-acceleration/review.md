# Training Acceleration — skill-conformance review

Reviewed: 2026-12-02, source as of commit 3f426dcd plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed (all unmodified in the working tree):
- `src/learn/data/topics/training-acceleration.jsx` (2026-09-28 05:00);
- `src/learn/components/lesson-labs/TrainingAccelerationLabs.jsx` (2026-09-28 05:19), `src/learn/data/training-acceleration-models.js`, shared `NeuralLessonElements.jsx`, `neural-lesson-neutral.css`;
- `public/learn-code/training-acceleration/accumulation_bridge.py`, `checkpoint_bridge.py`.

Build checked: `dist-review11` on http://localhost:4798. `index.html` is dated 2026-11-28 13:04; every topic source is older (newest 2026-09-28; shared `LessonElements.jsx` 2026-11-27), so the rendered page is current and the source was judged as rendered.

Ledger: revision 1, both phases complete on 2026-09-28 (record `docs/teaching/core-frameworks/training-acceleration/README.md`, plus `independent-review.md`, `author-evidence.json`), shared presentation reviews 2026-10-22 and 2026-11-27; `nextAction` "None for this completed increment". `scope.json`: "current-but-pre-skill-update". No unfinished plan or redesign for this lesson exists in `docs/teaching/`.

Classification: **older revision that needs a reading-flow rework**, not targeted fixes.
- Two framed `.neural-lab` cards (11 px eyebrow, H3); the accumulation lab's content is bordered text cards.
- No SVG on the page. The one figure (`TrainingExecutionFigure`) is four sentences in bordered boxes with "→" glyphs: a text-box "figure". The memory "bars" are HTML spans with no scale.
- Fixed-px text in lab tables and captions (14 px against 32 px prose).

Programme reruns (Python 3.12.8, torch 2.6.0+cu124 on CPU; Accelerate not installed and not installed for this review; the page pins torch 2.14.0 and accelerate 1.15.0):
- `checkpoint_bridge.py`: **runs**, exit 0, stdout `{"forward_max_error": 0.0, "gradient_max_error": 0.0}`, which is what §4 states ("zero maximum discrepancy").
- `accumulation_bridge.py`: **cannot run here** (`ModuleNotFoundError: accelerate`). Its full-batch and 3+1 routes were rerun with torch alone (same code path, `recompute.py`): 0.55 for microbatch sizes 4, 3, 2 and 1; the Accelerate route could not be checked.
- The page shows **no programme output**, so there is nothing to byte-compare and no hand-written output block.

Evidence: `scratchpad/review/cf36/ta/` (capture at 390/768/1280 with a real 32 px default font, `scan.json`, `near-*.json`, `selects.out`, `textclip-*.txt`, `minfont.txt`, `runall.out`), reruns `scratchpad/review/cf36/run/checkpoint_bridge/`, `recompute.out`. Screenshot in this folder: `execution-figure-midword-breaks-390-32px.png`.

## Material findings

1. [C] The basic objects are never drawn. §1's `TrainingExecutionFigure` (TrainingAccelerationLabs.jsx:9–14) is four text boxes ("Examples →", "Forward: save activations →", …) and a sentence about lifetimes; the step's memory over time, the microbatch accumulation into one gradient buffer, activation checkpointing (which activations are kept and which recomputed), ZeRO partitions across workers and data-parallel all-reduce are prose only. The memory lab draws two unlabelled bars with no axis and no device-capacity line, although its question is whether a change makes the budget fit. Fix: diagram gaps 1–5.
2. [E] The execution figure breaks words mid-word at 390 px with a 32 px font: "Exampl|es", "Forwar|d", "activati|ons", "Backw|ard", "gradien|ts", "Optimiz|er", "weight|s" (`execution-figure-midword-breaks-390-32px.png`); its "→" glyphs still point sideways when the four boxes stack 2 × 2. Both lab tables scroll sideways at 390 px (360 > 324 px). Lab text is fixed px. Fix: replace with a drawing (gap 1); rem sizes; tables as stacked rows.
3. [C] Reading flow and lab structure. Framed cards with eyebrow and H3; controls above the visual. The accumulation lab's per-row cards repeat "Correct weight 1/4; equal-group weight 1/6" as sentences (no drawing of rows, groups or weights). The memory lab has six controls (parameters, activations, workers, partition, recompute checkbox, reset) above a legend, two bars and a table; its bars have no GB scale. Fix: draw the four rows as bars sized by contribution, grouped into microbatches, with each row's effective weight drawn (1/4 vs 1/6 and 1/2) and the two resulting gradients on one number line; memory lab with a GB axis, a capacity line and stacked per-worker bars for each worker, partition switch and worker count under the drawing.
4. [D] Practice answers reachable or stated.
   - **Memory practice** (16 GB state + 2 GB activations, halve activations; then 2 GB state + 16 GB activations): the memory lab at its default 1 billion parameters (16 GB state) with activations 2 and the recompute box ticked prints 17 GB, the first answer; its note "Recomputation does not partition weights" states the conclusion.
   - **Unequal chunks**: its hint prints the three contributions (−2, 0, −3), which is most of the work; the lab and §2 use a different fixture (no leak of the answers themselves).
   - Fix: a memory practice the lab cannot reach (e.g. bf16 weights with fp32 master copy and Adam moments, 12 bytes + 4 bytes per parameter, on 4 workers with ZeRO-2) and a hint that does not compute the contributions.
5. [B] Author/process language: "It owns the new orchestration", "The deeper Mixed Precision lesson owns the numerical implementation", "Extend the supplied bridge", "checked against an independently calculated derivative", Sources "The written tutorial was consulted; videos were not independently watched for this lesson", "APIs checked 28 September 2026; native example versions are stated above". Fix: subject wording ("the programme compares…", "is taught in the Mixed Precision lesson", "Extend `accumulation_bridge.py`").

## Diagram and illustration gaps

1. One training step and what lives how long (§1) — currently four text boxes. Proposed drawing: a time axis across one step (load → forward → backward → optimizer step) with stacked memory bands: weights and Adam moments spanning the whole width, activations growing during forward and released during backward, the gradient buffer from first backward to the step, input queue and communication buffers as thin bands; peak marked.
2. Gradient accumulation (§2) — currently prose and text cards. Proposed drawing: the four rows x = 1…4 split 3 + 1, each backward pass adding its scaled contribution into one `.grad` box (−1.5/4, 2/4, 1.5/4, −4/4 → −0.5), contrasted with the mean-of-means path (2/3 and −4 halved → −5/3), and the single optimizer step w 0.5 → 0.55 vs 2/3.
3. Data-parallel reduction (§3) — currently prose. Proposed drawing: W workers each with m examples and A microbatches, local gradient buffers, the all-reduce on the final microbatch only (no_sync on the others), and the effective batch WmA; a variant with unequal valid counts showing the overweighted small rank.
4. Activation checkpointing (§4) — currently prose. Proposed drawing: x → h₁ → h₂ → loss, ordinary backward keeping every activation versus checkpointed blocks keeping boundaries and recomputing interiors during backward (recompute arrows), with stored-tensor counts.
5. ZeRO stages (§4) — currently prose and the bar lab. Proposed drawing: four workers × {weights, gradients, moments} grid, replicated at stage 0 and progressively sliced at stages 1, 2, 3, with per-worker totals for the lab's default (1 B parameters, 4 workers: 16, 10, 7, 4 GB plus activations).

## Minor findings

1. LessonIntro has no `prerequisites`/`exampleKind` (the other three lessons in this group set them); the Sources block comes after the "next" ending, unlike the sibling lessons.
2. Lab readouts print hyphen-minus ("contribution -1.5", "-0.5") while the prose uses "−".
3. The equal-group note "Choose 3 rows per group…; choose 4 for the one-group baseline" is decision guidance for the lab, but the H3 question "Does changing the grouping change the objective?" is answered by the prose immediately above; keep one.
4. §5 states BF16/FP16 format facts without a drawing of the bit layouts (sign/exponent/fraction 1/8/7 vs 1/5/10); a small bit-field drawing would help (nice to have; the Mixed Precision lesson owns it).
5. Code blocks scroll sideways (shared follow-up; noted, not blocking).

## Verified clean

- Coverage: the six blueprint outcomes are taught (bottleneck identification, weighted accumulation and Accelerate, physical vs effective batches and batch-dependent layers, state/activation budgets and checkpointing, precision/compilation/sharding choices, verification of values, gradients and updates).
- Numbers recomputed with Python -B (`recompute.out`, exact fractions): contributions −1.5, 2, 1.5, −4; gradient −0.5; w 0.55; mean of means −5/3 and w 2/3; practice: −2, 0, −3, gradient −5/3, w 1/6, wrong −2 and w 0.2; memory practice 17 GB and 10 GB; 16 bytes per FP32 parameter with Adam.
- Library statements: Accelerate's `backward` divides by `gradient_accumulation_steps` and the prepared optimizer skips non-sync steps; ZeRO stage definitions; non-reentrant checkpoint RNG handling; FP16 unscale before clipping.
- Control sweep (`labelcheck-fill`, 22 accumulation-lab and 35 memory-lab states at 390 and 1280): no literal undefined/NaN/Infinity, no error. The per-control distance tool found no drawing in either lab (0 SVGs), which is finding 1, not a pass.
- `node scripts/find-jsx-comma-text.mjs`: no hits; JSX run-on scan: no learner-text hits; select options fit at every width (`selects.out`). No raw `_`, `^` or TeX; no undefined/null/NaN/Infinity; no page overflow; no console errors at 390/768/1280. All three practice solutions were opened and read; they are correct.

## Corrections

Fixed 2026-12-02 by the topic author (not independent). Reading-flow rework: every figure and lab rebuilt as SVG drawings laid out at the measured column width, no card frames, labels at least 13 CSS px that scale with the reader's font, dark halo on every label. Files: `src/learn/data/topics/training-acceleration.jsx`, `src/learn/components/lesson-labs/TrainingAccelerationLabs.jsx` (both labs rewritten), `src/learn/data/training-acceleration-models.js` (exact models for every drawing), and the new folder `src/learn/components/lesson-labs/training-acceleration/` (`TaShared.jsx` drawing/control/table primitives modelled on `PyTorchShared.jsx`, `TaFigures.jsx` with the five static drawings, `ta-reader.css`). The topic no longer imports `NeuralLessonElements.jsx`, `neural-lesson-neutral.css` or `LessonTable`. Programmes in `public/learn-code/training-acceleration/` were not edited.

Material findings
1. [C] Basic objects drawn — done; see diagram gaps 1–5. The memory lab now draws stacked per-GPU bars on a 0–24 GB axis with a dashed 16 GB device-capacity line and a reference bar (one GPU, nothing split).
2. [E] The text-box execution figure is gone (replaced by gap 1's drawing), so no mid-word breaks and no sideways glyph arrows. Both lab tables were removed (the drawings and a one-sentence readout carry the values); the two topic tables use `TaShared` `Table` (wraps, then labelled cards). All lab text is rem/em; drawing labels are px computed from the reader's rem. Checks: `b2-wordbreak` "no broken words", `b2-boxedge` "no text crossing box edges", `b2-arrowtext` "no stroke-through-text hits", textclip 0 clipped visible words at 390/768/1280 with a 32 px font (the only reported words are the screen-reader-only lab titles).
3. [C] Labs inline via the shared `Investigation` wrapper (title hidden), lead question in the prose before each, drawing → controls → readout. Accumulation lab: four rows drawn as signed bars sized by (wx − y)x, grouped by microbatch, each row's weight printed in both routes (1/4 vs 1/6, 1/2), then two waterfall tracks of the `.grad` buffer per microbatch on one shared scale ending in the two gradients; controls: w slider, rows-per-microbatch buttons, reset. The equal-group instruction sentence was removed (minor 3). Memory lab: partition buttons, GPU slider (1–8) and store/recompute buttons directly under the drawing (three controls; parameter and activation inputs dropped). Control distance (ctrldiffg): every control within one screen of the drawing it changes, worst 709 px at 390 (screen 844), 406 px at 1280.
4. [D] Practice rewritten with new numbers and contexts. Task 1 is a five-reading sensor calibration split 2 + 2 + 1 (answers −2.6 / 0.26 vs −19/6 / 19/60); its hint no longer computes contributions. Task 2 is the mixed-precision ZeRO question proposed in the review (2.5 B parameters, 2 + 2 + 12 bytes, 4 × 24 GB, 5.5 GB activations: 45.5, 23, 19.25, 15.5 GB; stage 1 + recompute 20.25 GB). `numbers-check.py` enumerates every lab state (all w steps × microbatch sizes; all GPU counts × stages × activation choices) and confirms no practice answer is a reachable lab total, gradient or next weight; the lab's own walkthrough states only lab-model numbers.
5. [B] Author/process language removed: "owns the new orchestration" → describes `accumulated_update`; Mixed Precision "is taught in"; "Extend `accumulation_bridge.py`"; the Accelerate sentence now states what the programme asserts and labels the local rerun ("With PyTorch 2.6.0 on a CPU, `accumulated_update` gives 0.55 for microbatch sizes 4, 3, 2 and 1"; the Accelerate route is described as checked by the programme's own assertion when run, not as observed here). Sources: removed "consulted / not independently watched" and "APIs checked … stated above". Rendered-text scan: no revision words (the table heading "What you author" became "What you write").

Diagram gaps
1. `StepMemoryFigure` (§1, before its walkthrough): stacked GB area over load/forward/backward/step with the peak marked (24.5 GB at the end of forward), then one labelled lane per kind of memory showing its lifetime (weights, Adam moments, gradient buffer, saved activations, input batch, communication buckets). Sizes are stated as an accounting sketch in the caption.
2. Accumulation drawing is the §2 lab (see finding 3); its default state is the proposed drawing (−1.5/4, 2/4, 1.5/4 → +0.5, −4/4 → −0.5; mean of means +1/3, −2 → −5/3; w 0.55 vs 0.667 in the readout).
3. `DataParallelFigure` (§3): two worker columns, one row per microbatch, local buffers −0.75/0.75 with "no_sync: no message", then 0.25/−1.25, an all-reduce row averaging to −0.5 on both, identical steps to 0.55; effective batch WmA = 4 in the walkthrough. Second drawing: unequal counts 3 + 1 → average of local means −5/3 (blue, dashed) vs global sum ÷ global count −0.5.
4. `CheckpointFigure` (§4): three blocks, inputs x, h₁, h₂ as circles and two interior tensors per block; ordinary (all saved, "9 tensors saved") vs checkpointing (interiors dashed, recompute arrows, "3 saved; at most 3 + 2 = 5 held in backward"). Side by side when wide, stacked when narrow.
5. `ZeroStagesFigure` (§4): four GPUs × {weights, gradients, Adam moments} at stages 0–3, the owned quarter filled inside a dashed full-size outline, per-GPU totals 16, 10, 7, 4 GB. 2 × 2 panels when wide, one column when narrow.

Minor findings
1. LessonIntro now sets `prerequisites` and `exampleKind`; Sources moved between practice and the next ending, as in JAX and TensorFlow/Keras.
2. Readouts and drawings print "−" (shared `round`/`signed` helpers).
3. Removed the lab's instruction sentence; the question appears once, as the lead before the lab, and the walkthrough after it says what to try.
4. Added `FloatFormatsFigure` (§5): FP32 1/8/23, BF16 1/8/7, FP16 1/5/10 bit cells with staggered labels; prose states FP16's largest finite value 65504.
5. Code blocks scrolling sideways: shared follow-up, not changed. Every code block has a learner-facing file name (`run_accumulation_bridge.sh`, `accumulation_bridge.py`, `checkpoint_bridge.py`, `checkpoint_bridge-output.txt`).

Programme output: `checkpoint_bridge.py` output is now shown, verbatim from a local run (Python 3.12.8, PyTorch 2.6.0+cu124, CPU, exit 0), with that environment stated on the page. `accumulation_bridge.py` cannot run here (no `accelerate`; not installed); its output is not shown and its source is unchanged. Torch-only rerun of its `accumulated_update`: scratchpad `fix-ta/routes.py` → `{"torch": "2.6.0+cu124", "microbatch_4": 0.55, "microbatch_3": 0.55, "microbatch_2": 0.55, "microbatch_1": 0.55}`.

Verification (build `dist-fix-ta`, port 7043, Edge persistent profile with a 32 px default font at 390, 768 and 1280): label checks (`closure/tsne/labelcheck.cjs` and `bias-variance…/labelcheck-fill.cjs`, extended with a full grid of every choice-button combination × every slider step: 139 accumulation-lab and 80 memory-lab states per width): 0 issues, 0 console errors, 15 SVGs; minfont: smallest drawing label 14.6 px at 390/32, 24 px at 768 and 1280; textclip, wordbreak, boxedge, arrowtext clean; `node scripts/find-jsx-comma-text.mjs` on all changed .jsx files: no hits; no `<select>` in the lesson. `numbers-check.py` (this folder; output `numbers-check.out.txt`): 32 checks ok, covering every number in prose, captions, figures and practice. Screenshots: `fix-*.png` in this folder.

Still open: none from this record. Shared follow-ups untouched (code blocks scroll sideways).

## Closure

Closure review 2026-12-02, independent of the fixer. Verdict: **ACCEPT** — every material finding and diagram gap is closed. One minor item remains (below); it does not block closure.

Build checked: `dist-review67` on http://localhost:4794 (build started 20:06:35). All topic sources are older: `training-acceleration.jsx` and `TaFigures.jsx` 20:00:01, `TrainingAccelerationLabs.jsx` 19:42:54, models 19:33:48, `TaShared.jsx` 19:26:35, `ta-reader.css` 19:31:13. Both programmes in `public/learn-code/training-acceleration/` are unchanged from HEAD (no diff, no status), and the served copies are byte-identical to them.

Programmes (Python 3.12.8, torch 2.6.0+cu124 on CPU; accelerate is not installed and was not installed):
- `checkpoint_bridge.py` was rerun with `python -B` and exited 0. Its stdout, with CRLF normalised, is byte-identical to the page's `checkpoint_bridge-output.txt` block. The environment stated on the page and in the source comment is correct.
- `accumulation_bridge.py` fails here with `ModuleNotFoundError: accelerate`, as expected. The page shows no output for it and invents none. Its `accumulated_update` function was extracted unchanged with `ast` and run with torch alone (`run/routes.py`): it gives 0.55 for microbatch sizes 4, 3, 2 and 1, which is the page's statement. The wording about the Accelerate route is honest. It says what the programme asserts (1e−12 against the full batch and the analytic step), that it prints four values (true: gradient, full, uneven and accelerate weights), and that the Accelerate route needs the installation and is checked by the programme's assertion when run. Nothing claims that route was observed here.

Statistics recomputed from the shipped model (`models.mjs` copy, `sweep.mjs`) and by hand with exact fractions:
- Step memory: the timeline peak is 24.5 GB at t = 0.46, the end of forward. A dense 100 001-point scan agrees, and 4 + 8 + 12 + 0.5 is right.
- Accumulation: weights 1/4 vs 1/6 and 1/2. The one-denominator buffer adds 0.5 then −1, ending at −0.5; the mean-of-means buffer adds +1/3 then −2, ending at −5/3. The next weight is 0.55 vs 2/3. The coincidence branch (3 + 1 groups that agree) is unreachable on the 0.1 grid.
- DDP: −0.75/0.75 → 0.25/−1.25 → −0.5, then 0.55. With unequal counts the local means are 2/3 and −4, averaging to −5/3, while the global sum over the global count gives −0.5. The effective batch is 2 × 1 × 2 = 4.
- Checkpointing: 9 tensors saved vs 3 saved, with at most 5 held.
- ZeRO: 16, 10, 7 and 4 GB per GPU.
- Memory lab: 24, 20, 18, 15 (1 GB spare) and 14 GB, as the prose states. The 0–24 GB axis covers every reachable total (maximum 24), and the 16 GB line is placed at 16.
- Bit layouts: FP32 1/8/23, BF16 1/8/7, FP16 1/5/10.

Practice:
- Practice 1: contributions −2, −2, 0, −3, −6; one denominator gives −13/5 and w = 0.26; mean of means gives −19/6 and w = 19/60. The row weights are 1/6 ×4 and 1/3.
- Practice 2: 45.5, 23, 19.25 and 15.5 GB; stage 1 with recompute is 20.25 GB, with headrooms of 1, 4.75 and 3.75 GB. Stage 2 is the lowest stage that meets the target.
- All three solutions were opened and read; they are correct. The hints do not compute contributions.
- Leak sweep: every reachable lab state was checked, using every displayed number rounded as the page rounds it. That covered 31 w steps × 4 microbatch sizes (contributions, adds, buffers, gradients, next weights) and 8 GPU counts × 4 stages × 2 activation choices (segments, totals, headroom).
  - No practice answer appears in the role the practice asks for.
  - Three coincidental equal strings exist in unrelated roles and data: −2.6 as row 1's contribution at w = −0.6; −3.167 as the first mean-of-means add at w = −1 with 3 rows; −9.5 as an intermediate. None of them gives away a practice answer.
  - The memory lab shares only "1" (the ZeRO 2 headroom, which the prose already states).

`numbers-check.py` is correct but narrower than its description. Its peak check sums the asserted components rather than evaluating the timeline. Its leak check compares exact totals, gradients and next weights only, not every displayed label. The independent sweep above covers both gaps.

Browser (Edge persistent profile with a 32 px default font, root 32 px; `check.cjs` at 390/768/1280):
- The full grid was driven in both labs: 124 accumulation states (every w step × every rows-per-microbatch button) and 64 memory states (every GPU count × stage × activation choice). Each state was checked for labels outside the drawing, overlaps, strokes through label glyphs, filled shapes over labels, label size, hyphen-minus, and literal undefined/null/NaN/Infinity.
- Result: 0 issues at every width and 0 console errors. Rendered drawing labels use U+2212 (19 per page, no ASCII hyphen before a digit).
- The smallest drawing label is 14.58 px at 390/32 and 24 px at 768 and 1280.
- No page overflow and no SVG wider than the viewport. The only sideways scrollers are code `pre` blocks (shared follow-up).
- Tables become cards at 390 and 768. At 1280 the bottleneck table is cards and the tools table wraps.
- Control distance, from the control's top to the bottom of the drawing it changes: worst 709 px at 390 (screen 844), 507 px at 768 and 406 px at 1280.
- Visual inspection of the screenshots showed no stray strokes. Stacked panels are described as upper and lower, never left and right, and no green or olive is used.
- `node scripts/find-jsx-comma-text.mjs` on the four topic .jsx files found no hits. The JSX line-break run-on scan (closing inline tag then a word, or a word then an inline tag) found no hits. Rendered run-on scan: only `cu124` and `float64`, both legitimate.
- No revision or author words in the rendered text. The banned-word scan found none. `checkpoint_bridge.py`'s loop variable `original`, set against `restored`, names the non-recomputed block, not a revision.
- Code-block file names: `run_accumulation_bridge.sh`, `accumulation_bridge.py`, `checkpoint_bridge.py`, `checkpoint_bridge-output.txt`. Both remote blocks load.

Evidence: scratchpad `closure/ta/` (`check-{390,768,1280}.json`, `fig*-{390,1280}.png`, `lab*-*.png`, `table*-*.png`, `run/checkpoint.stdout`, `run/routes.out`, `sweep.mjs`, `find.mjs`).

Remaining items:
1. Minor, §3 prose (`training-acceleration.jsx:60`): at 390 px with a 32 px font, "DistributedDataParallel" breaks mid-word as "DistributedDataParalle|l". The word is wider than the 350 px column. Required fix: give it break points, e.g. `Distributed<wbr />Data<wbr />Parallel`.
2. Shared follow-ups, not blocking:
   - The reader-header H1 at 64 px breaks "Acceleration" mid-word at 390/32.
   - Code-block headers and long inline identifiers (`gradient_accumulation_steps`, `run_accumulation_bridge.sh`) wrap inside the identifier at 390/32.
   - Code blocks scroll sideways.

### Coordinator follow-up (2026-12-02): DDP word break

Minor item fixed. "DistributedDataParallel" at topic jsx:60 is now written `Distributed<wbr />Data<wbr />Parallel`, so a narrow column breaks it only between its parts. On dist-review69 at 390 px with a real 32 px font, the paragraph holds two `<wbr>` elements and does not overflow its 350 px column (clientWidth = scrollWidth = 350). The mid-word breaks in the page H1 and in code-block file-name headers come from shared styles and are recorded as a shared follow-up.
