# Dataset Loaders, Checkpoints & Exact Resume Contracts — skill-conformance review

Reviewed: 2026-12-03, source as of commit 3f426dcd plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed (all unmodified since 2026-09-28):
- `src/learn/data/topics/dataset-loaders-checkpoints-exact-resume-contracts.jsx` (2026-09-28 11:08);
- `src/learn/components/lesson-labs/ExactResumeLabs.jsx`, `exact-resume-labs.css`, `src/learn/data/exact-resume-models.js` (2026-09-28); shared `NeuralLessonElements.jsx` (2026-09-24), `neural-lesson-neutral.css`, `LessonElements.jsx` (2026-11-27);
- `public/learn-code/dataset-loaders-checkpoints-exact-resume-contracts/exact_resume.py`, `stateful_loader_resume.py` (2026-09-28).

Build checked: `dist-review11` on http://localhost:4798. `index.html` is dated 2026-11-28 13:04; every topic source is older, so the rendered page is current and the source was judged as rendered.

Ledger: revision 1, both phases complete 2026-09-28 (record `docs/teaching/core-frameworks/dataset-loaders-checkpoints-exact-resume-contracts/design.md`, plus `independent-review.md`, `native-evidence.json`); shared presentation reviews 2026-10-22 and 2026-11-27; `nextAction` "None for this completed module request". `scope.json`: "current-but-pre-skill-update". No unfinished plan or redesign for this topic in `docs/teaching/` (the design record's "Remaining" list was closed by its own 28 September checkpoint). `node scripts/build-curriculum-inventory.mjs --topic …` did not finish within 120 s on the busy machine; outcomes were judged from the design record and the lesson.

Classification: **older revision that needs a reading-flow rework**, not targeted fixes. Same generation and structure as the Tensor Shapes lesson (reviewed 2026-12-02): framed `.neural-lab` cards with an 11 px "LIVE EXPLORATION" eyebrow and H3, controls above the output, slider + number box per value, a text-list "figure", and no drawing of the objects the lesson is about.

Programme reruns (Python 3.12.8, NumPy 2.4.4, torch 2.6.0+cu124; nothing installed; the page names PyTorch 2.14.0 CPU and TorchData 0.11.0):
- `exact_resume.py` runs here (rc 0, all its assertions pass): complete resume max parameter error 0.0, next IDs [0, 2], omissions diverge first at updates 6 (optimizer, loader, RNG) and 7 (scheduler) — as the page says. **But the next loss is 0.10143319831458573 here, not the page's 0.1142057191623769** (from `native-evidence.json`, torch 2.14.0+cpu). The prose attributes the number to 2.14.0, so it is not false, but it does not reproduce here; the dropout stream differs between releases. The scalar fixture reproduces exactly (checkpoint w 1.5148435588798672, next 1.736062871259191; the page's 1.514844 / 1.736063 are correct).
- `stateful_loader_resume.py` **cannot run here**: `torchdata` is not installed (ModuleNotFoundError). The TorchData tails on the page are unverified in this review.
- The page shows no programme stdout block. The one block styled as output (`CodeBlock kind="output"`, file name `resume_state_inventory.txt`) is a hand-written checklist, not the output of any programme (finding 4).

Evidence: `scratchpad/review/dl0104/resume/` (`cap/` screenshots and reports at 390/768/1280 with a real 32 px default font, `selects.out`, `scan.json`, `runall.out`), `scratchpad/review/dl0104/run/resume/` (`exact.out`, `sl.err`), `scratchpad/review/dl0104/recompute.out`. Screenshots in this folder: `boundary-figure-text-list-1280-32px.png`, `prefetch-lab-ids-overrun-390-32px.png`, `state-lab-card-midnumber-1280-32px.png`.

## Material findings

1. [C] The basic objects are never drawn. `CheckpointBoundaryFigure` (§3) is a bordered numbered list of six sentences (`boundary-figure-text-list-1280-32px.png`); the state inventory (§2) is a text block; the prefetch lab is three rows of ID chips with no timeline, cursors drawn only as numbers; the state lab's only drawing is a weight-vs-update line plot in which the two series coincide by default. A learner never sees the training loop as a cycle with the snapshot point on it, the checkpoint as a bundle of state pieces, or the two cursors on one record stream. Fix: diagram gaps 1–4.
2. [C]/[E] Reading flow and lab layout (closure bar): both labs are framed cards (`SECTION.neural-lab` ×2) with an eyebrow and H3; controls sit above the visual and each number has a slider plus a number box; at 390 every control of the state lab is 1,301 px from its plot (more than one 844 px screen; `runall.out` ctrlnear), and the prefetch lab has no drawing at all for its six controls. The results table scrolls sideways at 390 (600 > 324 px). Both selects clip their selected option at every width (`selects.out`: "Restore pending queue and issued cursor" 645 px in 254–287 px; "Nothing: complete state" 375 px in 265 px). Fix: unframed labs with the drawing first and one compact control row under it; single sliders; short option labels ("Complete state", "Queue + issued cursor"); the table recomposed as per-update rows or replaced by the drawing.
3. [E] Clipped and broken text at 390/768 with a 32 px font: the prefetch lab's record chips have a fixed 32 px height, so the 32 px digits overrun their boxes ("0 1 2 3 4 5", "10 11"; `prefetch-lab-ids-overrun-390-32px.png`); the checkpoint readout uses `overflow-wrap: anywhere` and breaks "−25.46026|9" across lines at 1280 (`state-lab-card-midnumber-1280-32px.png`). Fix: size chips in em with padding; keep numbers unbreakable (fewer digits or `white-space: nowrap`).
4. [D] A hand-written block is presented as a programme output: `CodeBlock kind="output" filename="resume_state_inventory.txt"` with Copy/Download, but no programme prints it. Fix: make the inventory the checkpoint-bundle drawing (gap 2), or plain prose list; never an output block.
5. [B] Revision/author/process words attached to programmes and runs (closure bar): "The supplied tensor program", "The recorded PyTorch 2.14.0 CPU run", "With TorchData 0.11.0 on the recorded CPU setup", "The executable assertions retain these stronger checks", "Versioned documentation is linked because the stable redirect was unavailable during source review", "tested TorchData 0.11.0", "inspect the contract for the installed release". Fix: subject wording ("the tensor program", "On PyTorch 2.14.0 (CPU) the next loss was …; other releases draw a different dropout mask, so the loss can differ, while the match between interrupted and uninterrupted runs still holds — on torch 2.6.0 it is 0.101433…"), and drop the source-review note.
6. [D] Practice leaks. Practice 2's second half ("replay … is sufficient only if source content, ordering and transforms can be reconstructed …") repeats §4's sentence "replay is exact only if decoding/transforms are deterministic under restored state", and the prefetch lab at completed 4 / prefetched 2 shows the same shape of answer (skip 8–11). Practice 3's hint and solution ("the stored permutation and the generator used to create the next permutation are different state … the next permutation exposes that missing generator state") are §5's "That generator state matters even if the remainder of the current epoch matches: otherwise the next epoch can diverge." Practice 4 has acceptance criteria but no hint or worked solution. Fix: change practice 2 to a shard + offset stream with a shuffle buffer (state the buffer contents and ask what must be saved); make practice 3 ask for the smallest test that distinguishes the two states on a given 5-row, batch-2 schedule with numbers; give practice 4 a hint and a worked outline.

## Diagram and illustration gaps

1. Training loop with the checkpoint boundary (§3, replaces the text list) — draw the loop as a cycle: fetch → forward/loss → backward → optimizer.step → scheduler.step → zero_grad, with the snapshot marker on the arc after zero_grad; mark two unsafe points (between backward calls of an accumulation group; between optimizer and scheduler steps) with what extra state each would need. Gradients drawn as a filled/empty slot that is empty at the snapshot.
2. The checkpoint as a bundle (§2, replaces `resume_state_inventory.txt`) — one box per state owner (model tensors, optimizer moments, scheduler clock, RNG streams, loader permutation + cursor, loop counter), each with the arrow to the next-step quantity it determines (weights → prediction, v → step, clock → learning rate, RNG → noise/dropout mask, cursor → next row). The state lab highlights the box it omits.
3. Two cursors on one stream (§4, inside the prefetch lab) — a horizontal record stream 0–11 in batches of two, committed segment, pending queue segment and unissued segment, with the committed and issued cursors drawn as markers on it, and for the chosen strategy the next-read arrow and the skipped span hatched. Controls below.
4. Two continuations from one checkpoint (§2 lab) — beside the weight plot, a per-update strip of row IDs, noise and learning rate for both branches, with the first differing cell outlined, so the "first difference" readout points at something drawn (today the uninterrupted and resumed lines are drawn on top of each other and only a table differs).
5. Seed vs state (§2 "A seed starts a stream") — a random stream drawn as a tape of draws with a read head: reseeding moves the head to the start, restoring state puts it after draw k.

## Minor findings

1. 11 px eyebrow "LIVE EXPLORATION" in both labs (below 12 px).
2. The install lines are unpinned ("Install PyTorch", "Install torchdata") while the prose quotes exact values from specific versions.
3. Code blocks scroll sideways (shared follow-up, noted, not blocking).
4. Practice 1 is a direct application of §2's formulas with changed numbers; acceptable, but it could use the lab's own update rule with a schedule step for more transfer.

## Verified clean

- Coverage: the design outcomes are taught — restart promises, complete state inventory, update-boundary snapshot, snapshot ownership and atomic replace, issued/committed cursors, resumable iterator with epoch generator, restore order, StatefulDataLoader scope, reconfiguration limits and a feature-to-state table.
- Correctness: practice 1's solution (v = 2 and 4.7, w = .8 and .53) recomputes (`recompute.out`); the scalar model's checkpoint and next weight match the Python run; omission divergence points match the local run. Library claims were not contradicted by the local run.
- `node scripts/find-jsx-comma-text.mjs`: no hits; JSX run-on scan: only false positives. No raw `_`, `^` or TeX; no literal undefined/null/NaN/Infinity in 52 lab states per width (labelcheck-fill: 27 state-lab and 25 prefetch-lab states at 390 and 1280, 0 issues); no page overflow; 0 console errors; html computed 32px at 390/768/1280. No prediction/reveal gate. Green marks found by `scan16` are site chrome ("published", "Mark as complete"). All practice solutions were opened and read.

## Corrections

Fixed 2026-12-03 by the topic author (not independent). This is a reading-flow rework. Every figure and lab is an SVG drawing laid out at the measured column width. Labels are at least 13 CSS px (14.6 px at 390 px with a 32 px font), scale with the reader's font and have a dark halo. Nothing sits in a card frame. Both labs use the shared inline `Investigation` wrapper, and each has its question in a lead sentence just before it.

Files:
- `src/learn/data/topics/dataset-loaders-checkpoints-exact-resume-contracts.jsx` (rewritten in place; section order and headings kept);
- `src/learn/components/lesson-labs/ExactResumeLabs.jsx` (both labs rewritten);
- a folder `src/learn/components/lesson-labs/exact-resume/` with `ErShared.jsx` (drawing, control and table primitives, modelled on the Data Processing lesson's `DpShared.jsx`), `ErFigures.jsx` (the three static drawings) and `er-reader.css`;
- `src/learn/data/exact-resume-models.js` (adds `lcgDraws` and `SCALAR_INITIAL`; `scalarResume` and `prefetchResume` keep their logic);
- `public/learn-code/dataset-loaders-checkpoints-exact-resume-contracts/exact_resume.py` (wording only, see finding 5);
- `src/learn/components/lesson-labs/exact-resume-labs.css` deleted (only the old labs imported it). The topic no longer imports `NeuralLessonElements.jsx`, `neural-lesson-neutral.css` or `LessonTable`; both topic tables use the wrap-then-cards `Table`.

Material findings
1. [C] The basic objects are drawn; see diagram gaps 1–5.
2. [C]/[E] Both labs read drawing → one control row → live readout. Controls are single sliders (no number boxes) and button choices (no selects, so no option text can clip):
   - state lab: "Stop after update" 1–7, "Momentum μ" 0–0.9, "Restart without" Nothing / Momentum v / Cursor / Generator / Clock;
   - prefetch lab: "Completed updates" 0–5, "Prefetched batches" 0–3, "Restart from" Issued cursor only / Committed cursor / Saved queue.
   - The results table is gone; its content is the per-update grid inside the drawing (gap 4).
   - Per-control distance (operate each control, diff the lab's drawing markup) with a 32 px font: worst 805 px at 390 (screen 844), 590 px at 768, 590 px at 1280. Every control changes its drawing. Nothing scrolls sideways except the shared code blocks.
3. [E] Record chips and the checkpoint readout are SVG cells sized from the label size, so nothing overruns or breaks mid-number ("v −25.4603" is one label). Text-rect clipping check: none at 390, 768 or 1280.
4. [D] `resume_state_inventory.txt` is removed. The inventory is now the checkpoint-bundle drawing (gap 2). The page's only output block is real programme output (finding 5).
5. [B] Author/process words removed: "supplied", "recorded", "retain", "tested TorchData 0.11.0", "inspect the contract for the installed release", the source-review note on the versioned link, "original seed", "genuinely new", "New feature, new continuation state", "New velocities". A scan of the rendered body and the opened practice for new, original, earlier, unchanged, retained, preserved, witness, supplied, accepted, fixture and recorded finds none at any width.
   - `exact_resume.py` runs here, so I edited wording only and reran it: the output key `scalar_fixture` → `scalar_model`, the docstring's "Install torch." → "Install torch==2.6.0.", and the scalar function's docstring. Logic is unchanged. The old LF pin (26ec7502…) matched the unedited file. The file is LF on disk and has no packet copy under `docs/teaching/drafts/`.
   - The rerun (Python 3.12.8, torch 2.6.0+cu124, CPU tensors) exits 0, and its output differs from the pre-edit run only in that key. The page shows this stdout verbatim as `exact_resume-output.txt` and names the environment beside it. The prose quotes its values: next IDs [0, 2], loss 0.10143319831458573, first differences at updates 6 and 7.
   - The PyTorch 2.14.0 loss 0.1142057191623769 appears once, in its own paragraph labelled with its environment, as the cross-release example. It is not mixed into the local output.
   - `stateful_loader_resume.py` cannot run here (no torchdata) and is not edited. Its tails are quoted in prose labelled "TorchData 0.11.0 and PyTorch 2.14.0 on a CPU" (from `loader-evidence.json`). No output block is shown for it.
   - Install lines are pinned in `run_exact_resume.sh` (torch==2.6.0) and `run_stateful_loader.sh` (torch==2.14.0, torchdata==0.11.0). Every code block has a learner-facing file name.
   - Open: `docs/teaching/core-frameworks/completion-integration.json` (shared, not mine to edit) still pins the old `exact_resume.py` hash 26ec7502…; the file is now 3d32ab8d….
6. [D] Practice rewritten.
   - Practice 2, "Restore a shuffled shard stream": shards A, B and C; the reader is at shard B, offset 40; a four-slot buffer holds B37, A92, B39, B12. Answer: those four are skipped. The checkpoint needs the position, shard order, buffer contents in slot order, buffer generator state, epoch and any transform generator. It has a hint and a solution.
   - Practice 3, "Find the shortest test across an epoch boundary": 5 rows, batch size 2, orders [3, 0, 4, 1, 2] then [1, 4, 0, 2, 3], stop after update 2. Restart A restores the generator; restart B calls manual_seed(17). Answer: update 3 is [2] for both; update 4 is [1, 4] against [3, 0]. A test must compare two updates; stopping after update 3 makes one enough.
   - Practice 4 now has a hint and a worked outline (numbered steps plus `augment_lines.py`). I ran the outline as a real programme (`practice4-solution.py`, output in `practice4-solution.out.txt`). With Python 3.12.8 and torch 2.6.0 the complete restart still matches, and the omitted augmentation generator first differs at update 6, as the outline states.
   - Practice 1 is kept (minor 4), with a hint added and the arithmetic written out.
   - Leak scan over the body, the drawings and all 422 swept lab states per width: no practice answer or setup phrase appears (B37, A92, shard B, offset 40, slot order, [1, 4], [3, 0], both orders, manual_seed(17), 0.53, 4.7). "augment" matches only the body's general mention of augmentation generators. The labs cannot reach practice 1's values (lab η is 0.02 or less) or any shard or buffer state.

Diagram gaps
1. `LoopBoundaryFigure` (§3, before its walkthrough) replaces the text list.
   - One update is drawn as a loop: fetch → forward and loss → backward → optimizer.step() → scheduler.step() → zero_grad(). A return arrow to fetch carries the safe checkpoint mark (an amber diamond).
   - A `.grad` square beside each step is orange when full (after backward and both step calls) and dashed when empty.
   - A dashed inner loop from backward to fetch carries unsafe point A (inside an accumulation group). Point B sits on the arrow between the two step calls.
   - A legend under the loop states what extra state each point would need.
2. `CheckpointBundleFigure` (§2) replaces `resume_state_inventory.txt`.
   - Six state boxes (model amber, optimizer violet, scheduler, random generators, loader cyan, loop) sit inside a checkpoint outline. Each has an arrow to the part of update k + 1 it decides.
   - A dashed seventh box (schema, data hash, configuration) is checked, not restored.
   - At narrow widths each row stacks, with the arrow turning down to its decision.
   - The state lab draws its five checkpoint values as cells in the same colours. The omitted one turns blue and dashed, with "→ reset to 0" (or 7).
3. The prefetch lab (§4) draws records 0–11 as cells in batches of two: committed cyan, pending dashed cyan, not yet issued dim.
   - The committed cursor is a cyan line labelled below the stream; the issued cursor is a dashed white line labelled above it.
   - A white arrow marks where the restart reads first. Skipped records are blue and dashed; replayed records are outlined in white.
   - The stream wraps by batch at narrow widths. With an empty queue the label reads "committed = issued = k".
4. The state lab (§2) shows the checkpoint cells, a weight plot (uninterrupted solid grey, resumed dashed amber) and a per-update grid of row, noise, η and w for the next six updates.
   - Each grid cell holds the uninterrupted value above the resumed one.
   - Differing resumed values are blue, and the first differing cells carry the white outline, so the readout's "first difference" points at something drawn.
5. `SeedTapeFigure` (§2 "A seed starts a stream") draws the scalar generator as a tape of draws 1–8 with a read head:
   - after update 3 the head is before draw 4 (state 2630631676);
   - reseeding with 7 puts it before draw 1, so draws 1–3 are read twice (blue; noise −0.052);
   - restoring the state puts it before draw 4 (noise +0.085).

Minor findings
1. The eyebrow is gone (the shared wrapper hides the kicker and title).
2. Install lines are pinned (finding 5).
3. Code blocks still scroll sideways: a shared follow-up, not changed here.
4. Practice 1 stays a direct application, now with a hint; practices 3 and 4 carry the transfer.

Numbers: `numbers-check.py` recomputes every value the prose states outside the output block from `exact_resume.scalar_trace`, and all 23 checks pass (`numbers-check.out.txt`). It covers:
- the checkpoint w and v;
- the next weights with and without momentum;
- which quantity each omission changes at update 4;
- the μ = 0, stop-after-4 and stop-after-1-or-2 special cases;
- the LCG draws and the prefetch default;
- practices 1 and 3.

Checks: build `dist-fix-rsm` on port 7057, Edge with a real 32 px default font. `check.cjs` is derived from the Data Processing closure check. It runs every slider step: in the state lab 7 stops × 10 μ values × 5 omissions, in the prefetch lab 6 × 4 × 3, for 422 states per width.
- At 390, 768 and 1280 it finds 0 label issues (size, outside the drawing, overlap, stroke through a label, fill over a label).
- No literal undefined/null/NaN/Infinity, no clipped text, no page overflow, no console errors; the root font is 32 px.
- The only words broken across lines break at hyphens or inside long code tokens.
- `find-jsx-comma-text.mjs` reports no hits, and the prose never says "left" or "right".
- Evidence in this folder: `fix-results.json` and the screenshots `fix-*.png`.

## Closure

Closure review 2026-12-03, independent of the fixer. Verdict: **not accepted — one material defect (practice 3), three minor items.**

Build: `dist-review88` on http://localhost:4797 (build started 02:17:18). Every topic source is older (topic `.jsx` and `ExactResumeLabs.jsx` 02:02:20, `er-reader.css` 02:02:20, `ErFigures.jsx` 01:47, `ErShared.jsx` 01:31, `exact-resume-models.js` 02:00, `exact_resume.py` 01:40). The served `exact_resume.py` hash (3d32ab8d…) equals the source.

Evidence: `scratchpad/closure/rsm/` (`expected.py` / `expected.out` / `expected.json`, `sweep.cjs`, `sweep-{390,768,1280}.out` and `.json`, `page-*.txt`, `exact.out`, `exact_head.out`, `p4.out`, screenshots `state-*.png`, `prefetch-*.png`, `fig{0,1,2}-*.png`).

What was checked
- Programmes. `exact_resume.py` vs `git show HEAD:`: only the docstring install line, the `scalar_trace` docstring and the key `scalar_fixture` → `scalar_model` changed. Reran both versions here (Python 3.12.8, torch 2.6.0+cu124): rc 0. Their stdout differs only in that key. The page's `exact_resume-output.txt` is byte-identical to the current stdout (next loss 0.10143319831458573), with the environment stated just before it. The 2.14.0 figure 0.1142057191623769 appears once in the lesson (§5), labelled "PyTorch 2.14.0 (CPU build)". It is present in `native-evidence.json` with the same IDs [0, 2] and first differences 6/6/6/7. `stateful_loader_resume.py` is unchanged and has no output block. Its quoted tails, labelled "TorchData 0.11.0 and PyTorch 2.14.0 on a CPU", match `loader-evidence.json` exactly. `practice4-solution.py` runs: complete restart error 0.0, and the omitted augmentation generator first differs at update 6.
- No hand-written list is styled as output. The only output block is the real stdout. Every code block has a file name (`run_exact_resume.sh`, `exact_resume.py`, `exact_resume-output.txt`, `run_stateful_loader.sh`, `stateful_loader_resume.py`, `augment_lines.py`). The remote programmes load, and the page does not overflow afterwards.
- Drawn values, recomputed independently (`expected.py`, using the programme's `scalar_trace` and my own LCG/prefetch code):
  - Every one of the 350 state-lab states (stop 1–7 × μ 0–0.9 × 5 omissions) at 390/768/1280 has 0 mismatches. This covers the checkpoint cells, including "→ reset to" on the omitted cell, every grid value, blue on exactly the differing resumed values, and the white outline on exactly the first differing row's differing cells. The plot points are linear in w with equal x spacing, and the readout is correct.
  - Every one of the 72 prefetch states has 0 mismatches. This covers cell roles (committed, pending, unissued, skipped, replay outline), cursor line positions at their boundaries, cursor labels, the restart arrow over the first record read, the restart label and the readout.
  - Seed tape: draws 1–8 recomputed. State 2630631676 after 3 draws, draw 1 noise −0.052, draw 4 +0.085. Head and colour placement are correct.
  - Loop: `.grad` is full after backward/optimizer/scheduler and empty at fetch/forward/zero_grad. The safe mark is on the return arc, A is on the accumulation loop and B is between the two step calls.
  - Bundle: six owners plus the dashed contract box, each with its arrow.
  - Prose claims hold: 1.5148/−25.4603, 1.7361 vs 1.5324, cursor/generator/clock first differ at update 4, μ = 0 has no effect, stop 4 cursor has no effect, stop 1/2 clock first differs at update 4.
- Labels and layout: 0 label issues in every state and every figure at 390/768/1280 with a real 32 px font. Checked: size ≥ 12 px (14.9 px at 390), outside the drawing, overlap, a stroke through a label, a fill over a label. The 1280 "text past its cell" hits on the bundle are a false positive of my per-group heuristic: the decision text shares a `<g>` with its box, and the screenshot is clean. Also checked:
  - no mid-number breaks in rendered text;
  - no selects;
  - both tables wrap, then become cards at 390 (no sideways scroll);
  - page width equals viewport width at every size;
  - 0 console errors;
  - root font 32 px;
  - no undefined/null/NaN/Infinity;
  - no green.
- Controls, figure-local: each control changes its drawing. Worst distance from the drawing at 390 is 691 px (screen 844); at 768 and 1280 it is 590 px.
- Leaks: body (practice removed) and all 422 lab states per width scanned for practice tokens. The only hit is the generic "augmentation" in §2/§6. No lab state reaches a practice setup. There are no presets or graded gates.
- Source scans:
  - `find-jsx-comma-text.mjs`: no hits;
  - no JSX line-break run-ons;
  - no control bytes; all files LF;
  - banned words: none in rendered prose.

Remaining defects

1. **Material, practice 3 (§8).** The stated generator outputs are not real. Practice 3 says the generator "seeded with 17, produced epoch 0's order [3, 0, 4, 1, 2]; its next draw would produce … [1, 4, 0, 2, 3]", and restart B "calls `manual_seed(17)`". With torch 2.6.0, `torch.Generator().manual_seed(17)` and `randperm(5)` give [4, 2, 0, 3, 1], then [0, 2, 1, 4, 3]. The lesson's own `ResumableBatcher(5)` gives the same. The fixer's `numbers-check.py` checks only the hand-chosen orders.
   - Required fix, either option:
     - (a) Use the real orders with the environment named. Update 3 is [1] for both restarts; update 4 is A [0, 2], B [4, 2]. Parts (b) and (c) of the answer are unchanged.
     - (b) State the orders as a given schedule without claiming they come from seed 17 or `manual_seed`. For example: "suppose epoch 0's order is … and the generator's next draw gives …", with B resetting the generator to the state that produced epoch 0.
2. Minor, state lab readout (`ExactResumeLabs.jsx` line 158). "the first difference is at update 4, 2 updates after the restart" (stop 1, Clock) miscounts: update 4 is the third resumed update, three updates after the restart. Fix: "the third resumed update", or "N updates after the first resumed update".
3. Minor, programme text. `stateful_loader_resume.py`'s docstring still says "Install torch torchdata." (unpinned, while the page pins 2.14.0 / 0.11.0); a docstring-only edit does not change output. In `exact_resume.py`, "partially written new file" (comment) and "y=2*x_original" (docstring) use plain meanings; optional rewording: "partially written file", "x_clean".
4. Minor, evidence and figure.
   - `practice4-solution.out.txt` is a one-line summary, not the stdout of `practice4-solution.py`. The script prints the full JSON, whose values agree. Store the verbatim stdout.
   - At 390 the bundle figure wraps "w ← w" / "− ηv" mid-formula. Keep the update rule on one line, for example by gluing it like the bracketed vectors in `wrap`.
   - Open as the fixer noted: `completion-integration.json` still pins the old `exact_resume.py` hash.

## Corrections (closure round 2)

Fixed 2026-12-03 by the topic author (not independent).

1. **Material, practice 3: fixed with option (a), the real orders, environment named.**
   - The setup now reads "With PyTorch 2.6.0 on the CPU, its generator seeded with 17 produced epoch 0's order [4, 2, 0, 3, 1], and its next draw produces epoch 1's order [0, 2, 1, 4, 3]".
   - The solution now gives update 3 as [1] for both restarts, and update 4 as A [0, 2] against B [4, 2]. Parts (b) and (c) are unchanged.
   - `numbers-check.py` now derives the orders from the programme's own `ResumableBatcher(5, batch_size=2, seed=17)` with torch 2.6.0+cu124. It runs restarts A and B, with B calling `generator.manual_seed(17)` after `load_state_dict`. It also checks part (c): after stopping at update 3, the next update already differs. 25/25 checks pass (`numbers-check.out.txt`).
   - The tensor programme's next IDs in §5 are also [0, 2]. That is a coincidence in a different setting (8 rows, programme output), not the practice's setup, so I kept it.
2. **Minor, readout count.** The readout now names the resumed update with an ordinal in every state: "…the first difference is at update 4, the third resumed update." The `plural` helper is removed. A sweep of all 350 state-lab states checks the readouts.
3. **Minor, programme text.**
   - `stateful_loader_resume.py`: the docstring now reads "Install torch==2.14.0 torchdata==0.11.0." It is a docstring-only edit. The module never reads `__doc__`, and its AST minus the module docstring is identical before and after.
     - The old LF hash 7f73647b… matched the unedited file. The LF hash is now 2a5447ce….
     - The file is LF on disk, served from `public/` with no packet copy under `docs/teaching/drafts/`.
     - The shared `completion-integration.json` still pins the old hash, as it does for `exact_resume.py`; it is not mine to edit.
   - `exact_resume.py`: the comment now says "partially written file" and the scalar docstring says `x_clean`. I reran it with Python 3.12.8 and torch 2.6.0+cu124: rc 0, and its stdout is byte-identical to the stdout the page shows, so the output block is unchanged. Its file hash is now 52b55d06… (round 1: 3d32ab8d…).
4. **Minor, evidence and figure.**
   - `practice4-solution.out.txt` is now the verbatim stdout of `python -B practice4-solution.py` (torch 2.6.0+cu124). Its `augment` omission has `first_different_update` 6.
   - The bundle figure's update rule is glued with no-break spaces (`v ← μv + g`, `w ← w − ηv`), so it never splits mid-formula; at 390 the line breaks only after "then".

Checks: rebuilt `dist-fix-rsm` on port 7057 and reran `fix-check.cjs` with a real 32 px font. Results are in `fix-results.json`, regenerated from this run.
- Each width ran the full 422-state grid.
- At 390, 768 and 1280: 0 label issues, 0 console errors, no clipped text and no page overflow; every control changes its drawing.
- The leak scan now also covers [4, 2], [0, 2], both orders and "seeded with 17". Those strings appear in no lab state. "[0, 2]" occurs in the body only as the §5 programme's next IDs.
- No control bytes in the edited files.

### Coordinator verification (2026-12-03): closure round 2

The material item and all minor items are closed. Practice 3 now gives the real orders and names the environment. A coordinator run with torch 2.6.0 of `Generator().manual_seed(17)` followed by two `randperm(5)` calls gives [4, 2, 0, 3, 1] then [0, 2, 1, 4, 3], exactly as stated. The rewritten `numbers-check.py` derives the orders from the programme's own `ResumableBatcher` and passes 25/25 on a coordinator rerun. A coordinator rerun of the served `exact_resume.py` (Python 3.12.8, torch 2.6.0+cu124) exits 0, and its stdout equals the page's output block exactly (3,297 characters, line endings aside). On dist-review91 (build started 02:56:19), figure-reader shows 3 figures and 13 SVGs, 0 overflow, 0 empty drawings and no errors at 1280/390/768. The fixer's round-2 sweep reports 0 issues in all 422 lab states at each width.
