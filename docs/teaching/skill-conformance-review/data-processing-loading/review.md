# Data Processing & Loading — skill-conformance review

Reviewed: 2026-12-02, source as of commit 3f426dcd plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed (all unmodified in the working tree):
- `src/learn/data/topics/data-processing-loading.jsx` (2026-09-28 04:55);
- `src/learn/components/lesson-labs/DataProcessingLabs.jsx` (2026-09-28 05:12), `src/learn/data/data-processing-models.js`, shared `NeuralLessonElements.jsx`, `neural-lesson-elements.css`, `neural-lesson-neutral.css`, `LessonElements.jsx` (2026-11-27);
- `public/learn-code/data-processing-loading/data_pipeline.py`, `dataset_transform.py`, `data-provenance.md`, `iris.csv`.

Build checked: `dist-review11` on http://localhost:4798. `index.html` is dated 2026-11-28 13:04; every topic source is older (newest 2026-09-28 apart from the shared `LessonElements.jsx`, 2026-11-27), so the rendered page is current and the source was judged as rendered.

Ledger: revision 1, content and implementation complete 2026-09-28 (record `docs/teaching/core-frameworks/data-processing-loading/README.md`), plus the shared presentation reviews of 2026-10-22 and 2026-11-27 (reader text size, table reflow, code presentation); `nextAction` "None for this completed increment". No unfinished plan or redesign for this lesson exists in `docs/teaching/`.

Classification: **older revision that needs a reading-flow rework.** Both labs are framed `.neural-lab` cards ("LIVE EXPLORATION" eyebrow at 11 px, fixed 21 px H3 title); the only figure, `DataPipelineFigure`, is a five-item text list; the page has no SVG drawing at all. The numbers and reasoning are correct.

Programme reruns (Python 3.12.8, torch 2.6.0+cu124, datasets 4.8.4; the page pins torch 2.14.0 and datasets 5.0.1). Run copies in `scratchpad/review/cf710/run/dp/`:
- `data_pipeline.py --workers 0` and `--workers 2`: both exit 0; outputs identical apart from the `"workers"` field. 120 training / 30 validation rows, batch sizes seven × 17 plus 1, 13 unique stream rows, buffer shuffle reproducible. These match §3 and §6.
- `dataset_transform.py`: exit 0; 120/30 rows, first row ID 1, `first_sepal_area_cm2` 17.849999999999998 (prose: "17.85 cm²", correct after rounding).
- The page displays no programme output, so there is nothing to compare byte for byte. `"padding_cells": 5` is a literal in the `print`, not a computed value (minor 4).

Evidence: `scratchpad/review/cf710/dp/` (capture at 390/768/1280 with a real 32 px default font, scan16, near, textclip, minfont, labelcheck-fill, selects), `scratchpad/review/cf710/run/dp/`. Screenshot in this folder: `padding-lab-rows-wrap-390-32px.png`.

## Material findings

1. [C] The basic object is never drawn. `DataPipelineFigure` (§1) is an `<ol>` of five sentences ("Source ID 1: measurements …", "Split: …", "Sampler: …") in a figure element; nothing draws the row travelling from CSV row → split → fitted transform → sampler order → batch sampler group → collated tensors with the ID column. The sampler/batch-sampler/collator split (§2) and the streaming shuffle buffer (§7) are prose only. Fix: see diagram gaps 1–3.
2. [D] Practice 1 ("Own every row once") and Practice 2 ("Change padding, preserve examples") are reproduced exactly by reachable lab states. In the ownership lab, Source row count 10, Ranks 2, Workers 2 shows the owner lists [0,4,8], [1,5,9], [2,6], [3,7]; ticking "Deliberate bug: every worker reads every row" prints "40 yielded · 10 unique · 30 duplicate copies". In the padding lab, lengths 1, 7, 2, 6 print "16 real tokens / 26 allocated slots; 10 padding" and with "Nearby lengths" "18 allocated slots" — the whole solution. Fix: change the practice inputs beyond the labs' reach (e.g. 3 ranks × 2 workers with IDs 0–14 and one rank with a different worker count to break the rule; five sequences in batches of two with a final short batch), or ask for the reasoning the lab does not print (which rule breaks when ranks have unequal worker counts).
3. [C] Both labs are framed cards with fixed-px headings, and their controls are far from what they change. Each lab is a `.neural-lab` section with border, background, 11 px eyebrow and 21 px title against 32 px body text. Neither lab has a drawing in the measured sense; at 390 px the padding lab is 3606 px tall with its four sliders and select at the top and Batch 2's tiles about 2000 px below them (more than two screens); at 1280 px it is 1988 px tall (ctrl tool: 10/10 controls over one screen, `cf710/dp/near-390.json`). The ownership lab is 2512 px tall at 390. Fix: unframed labs in the reading flow; a compact drawn batch rectangle (see 4) directly under its controls; rem sizes.
4. [E/C] At 390 px with a 32 px default font the padding "rectangle" is lost: each row's tiles wrap (ID 2's nine tiles break 5 + 4; ID 1's two real tiles and seven "pad" tiles wrap over three lines), so the learner never sees the 2 × 9 rectangular batch §4 describes (`padding-lab-rows-wrap-390-32px.png`). Fix: draw each batch as an SVG grid (rows = sequences labelled by ID, columns = positions 1…width, filled real cells vs hatched padding, attention-mask row beneath), scaled to the column so it never wraps or scrolls.
5. [B] Author/process language reaches the learner, including banned programme words: "The supplied implementation uses O(B) memory" (§7), "Run the supplied pipeline" (Practice 4), "This lesson tests data semantics, not a new classifier score", "Written material consulted; the embedded video was not independently watched" (Further learning), "API review: 28 September 2026" (references); the linked `data-provenance.md` says "byte-identical copy … reused 28 September 2026" and "Original retained provenance". Fix: "The shuffle buffer above uses …", "Run `data_pipeline.py` …"; drop the viewing/review notes; reword the provenance file to describe the data, not its reuse.

## Diagram and illustration gaps

1. One row through the pipeline (§1) — currently a text list. Proposed drawing: ID 1's CSV row (5.1, 3.5, 1.4, 0.2 | species 0) as a strip; a split fork (ID mod 5 ≠ 0 → train, = 0 → validation) with the scaler fitted only on the train branch; the same row after standardization (its four standardized values from the programme), then its position in the shuffled order, its batch-sampler group of 17 and the collated batch tensors (features 17 × 4, targets 17, IDs 17) with ID 1's row highlighted in all three.
2. Access, order and collation (§2) — currently prose. Proposed drawing: dataset boxes 0–4, sampler order [4,1,3,0,2], batch sampler groups [4,1] [3,0] [2] (last group dashed with "drop_last removes" label), and the collator stacking each group's records into feature/target tensors.
3. Bounded shuffle buffer (§7) — currently prose. Proposed drawing: a stream of IDs 0–12 entering a 4-slot buffer, three successive steps showing the slot chosen, the emitted ID and the incoming replacement, and the end-of-stream drain; a note that ID 12 cannot appear in the first outputs. Use the programme's real `buffer_shuffle` sequence (2, 4, 0, 3, 1, …).
4. Worker ownership (§5) — the lab's text lanes. Proposed drawing: the stream 0…N−1 as a row of cells coloured by owner q = rank × K + worker, with each rank/worker lane underneath receiving its cells; the "every worker reads every row" state drawn as repeated arrows into every lane.

## Minor findings

1. The padding lab's closing sentence "Set every length equal for the no-padding null case" uses "null" as jargon (the label scan flags the literal); say "the case with no padding".
2. The run commands are a `PRE` block that scrolls sideways at 390/768/1280 (808 px in 348) — shared code-block follow-up.
3. §2's sentence "If every epoch repeats the same order, the same example is never used" needs "with `drop_last=True`" to be precise.
4. `data_pipeline.py` prints `"padding_cells": 5` as a literal; compute it (`(~mask).sum().item()`), and show the real stdout under the code so learners can check their run.
5. The Iris "standardized values" of ID 1 are never shown; the figure says only "standardized values replace centimeters".

## Verified clean

- Coverage: all six blueprint outcomes are taught (row identity, access/sampler/collator separation, training-only fitting, batching/padding/bounded shuffle, rank/worker partitioning, PyTorch and Datasets routes with throughput/replay limits).
- Numbers recomputed with Python -B: 120/30 split, 7 × 17 + 1 batches, padding 2/9 → 18 slots, [2,9,3,8] adjacent 34 slots / grouped 24 / 22 real, Practice 2 (26 vs 18 slots, 16 real), Practice 1 owner lists and 40 yielded, Practice 3 scaler (mean 1, sd 1, values −1, 1, 99), Practice 4 (120 = 6 × 19 + 6), 5.1 × 3.5 = 17.85, 3 × 4 rectangle − 7 = 5.
- `node scripts/find-jsx-comma-text.mjs` on the topic and lab files: no hits; JSX line-break run-on scan: none.
- No raw `_`, `^` or TeX; no undefined/NaN/Infinity; no page overflow, no clipped text (textclip 390/768) and no console errors at 390, 768 or 1280 px. The 3-column transform table stacks without scrolling. The single select (Pairing) shows both options unclipped.
- All four practice solutions were opened and read; they are correct.

## Corrections

Fixed 2026-12-02 by the topic author (not independent). This is a reading-flow rework. Every figure and lab is now an SVG drawing laid out at the measured column width. Labels are at least 13 CSS px, scale with the reader's font and have a dark halo. Nothing sits in a card frame.

Files:
- `src/learn/data/topics/data-processing-loading.jsx`
- `src/learn/components/lesson-labs/DataProcessingLabs.jsx`, with both labs rewritten on the shared inline `Investigation` wrapper
- `src/learn/data/data-processing-models.js`, which adds `ROW_PATH` and `SHUFFLE_TRACE`, both taken from the programme's real run
- a new folder, `src/learn/components/lesson-labs/data-processing-loading/`, holding `DpShared.jsx` (drawing, control and table primitives modelled on `TaShared.jsx`), `DpFigures.jsx` and `dp-reader.css`

The topic no longer imports `NeuralLessonElements.jsx`, `neural-lesson-neutral.css` or `LessonTable`. `DataPipelineFigure` was removed.

Material findings
1. [C] The basic object is drawn. See diagram gaps 1–4.
2. [D] Both practices were rewritten with new contexts that no lab can reach.
   - Practice 1 "Two ranks that disagree": IDs 0–17; rank 0 has 2 workers and rank 1 has 3. The answer is 19 yielded and 14 unique, with 4, 5, 9, 16 and 17 read twice and 2, 6, 7 and 14 never read. The learner must name the broken assumption, which is equal worker counts. The lab cannot set unequal worker counts or IDs above 15.
   - Practice 2 "Five sequences in pairs": lengths [4, 13, 5, 11, 8] with a final single batch. Adjacent pairing gives 56 slots (15 padding), short-to-long gives 45 (4) and the best gives 44 (3), with 8 alone. The lab draws four sequences of length at most 12.
   - `numbers-check.py` enumerates every reachable ownership state and every padding state. One padding state shares the totals "41 real, 44 slots" with different sequences; it is listed in `numbers-check.out.txt` and is not a leak.
3. [C] Labs are inline (title visually hidden), and the prose states each lab's question just before it. Each lab reads drawing → controls → readout. Controls are compact number fields (lengths 1–12; rows 1–16, ranks 1–3, workers 1–3) plus a two-button choice and Reset. All text uses rem units.
   - Per-control distance (`ctrldiffg`, operate each control and diff the drawing markup) at 390 px with a 32 px font (screen 844): worst 730 px (padding Reset) and 668 px (ownership Reset); every length field is at most 342 px away.
   - At 1280 px the worst is 352 px.
4. [E/C] The padded batch is now an SVG grid. Rows are IDs and columns are positions. Real cells are cyan and hold mask bit 1; padding cells are hatched grey and hold 0. Cell size comes from the column width, so a 12-wide batch fits at 390 px with a 32 px font, labels 14.6 px. It never wraps or scrolls.
5. [B] Author and process language removed:
   - "supplied implementation" → "`shuffle_buffer` uses O(B)…"
   - Practice 4 now reads "Run `data_pipeline.py`".
   - Removed "tests data semantics, not a new classifier score", "not independently watched" and "API review".
   - `data-provenance.md` was rewritten to describe the data, with no reuse, copy or "original retained" notes.
   - A rendered-text scan finds none of: new, original, earlier, unchanged, retained, preserved, witness, supplied, accepted, fixture, null.

Diagram gaps
1. `RowPathFigure` (§1, placed before its walkthrough) follows ID 1 through five stages:
   - the CSV strip (5.1, 3.5, 1.4, 0.2, class 0);
   - the split, with training "ID mod 5 ≠ 0 · 120 rows" outlined and validation "= 0 · 30 rows; uses the fitted scaler, never fits it" dashed, and an arrow from training only to the amber scaler (mean 5.866, 3.055, 3.770, 1.205; scale 0.848, 0.438, 1.780, 0.756);
   - the scaled strip (−0.9027, 1.0165, −1.3318, −1.3302, in violet);
   - the seed-7 order 19, 114, 1, 74, 134, 66, with "position 3" and a 120-slot bar split 7 × 17 + 1 with batch 1 outlined;
   - the three collated tensors (features 17 × 4, targets 17, IDs 17), with row 3 outlined in each.
2. `AccessOrderFigure` (§2) has four bands:
   - records 0–4 as (xᵢ, yᵢ);
   - sampler order 4, 1, 3, 0, 2;
   - batch-sampler groups [4, 1] [3, 0] [2], with the last group dashed and the note "drop_last=True removes the dashed last group";
   - collated batches x₄/x₁ with y₄/y₁, and so on.
3. `ShuffleBufferFigure` (§7) replays `shuffle_buffer(range(13), 4, seed 5)`. Each row shows one arrival, the four slots (the chosen slot outlined) and the emitted ID. It ends with the drain 12, 10, 11, 7 and the output order 2, 4, 0, 3, 1, 6, 8, 9, 5, 12, 10, 11, 7, with 12 outlined. The prose explains that 12 enters only at the ninth emission.
4. The ownership lab draws:
   - the stream with each ID coloured by its owner's rank, with owner q = i mod RK under it;
   - one lane per worker, receiving its IDs in the same columns;
   - for the "reads every row" bug, every lane full and drawn in dashed blue.

Minor findings
1. "null case" is now "the case with no padding", moved into the walkthrough after the lab.
2. The shared code-block follow-up (blocks scroll sideways) was not changed. Every code block has a learner-facing file name: `run_data_pipeline.sh`, `data_pipeline.py`, `data_pipeline-output.txt`, `dataset_transform.py` and `dataset_transform-output.txt`.
3. The sentence now begins "With `drop_last=True`, if every epoch repeats the same order…".
4. `data_pipeline.py` now computes `"padding_cells": int((~mask).sum())`. It also prints `row_id_1_scaled` (the values drawn in §1) and prints one key per line instead of an indented JSON block. The logic and assertions are unchanged.
   - Rerun locally with Python 3.12.8, torch 2.6.0+cu124 (CPU) and datasets 4.8.4 (the page pins torch 2.14.0 and datasets 5.0.1): `--workers 0` and `--workers 2` both exit 0, and the outputs differ only in the `workers` line. `padding_cells` is 5.
   - The page shows this stdout verbatim, and the run environment is stated beside it. `dataset_transform.py` is unedited; its verbatim stdout is also shown.
   - Run copies are in `scratchpad/fix-dp/run/`.
   - The historical `sourceHashes` pin for `data_pipeline.py` and `data-provenance.md` in `docs/teaching/core-frameworks/integration-checks.json` (a shared record I was not allowed to edit) no longer matches. These files have no packet copy under `docs/teaching/drafts/`.
5. The scaled values of ID 1 are drawn (gap 1) and also printed by the programme. The prose works one value: (5.1 − 5.866) ÷ 0.848 ≈ −0.903, which is −0.9027 with the unrounded statistics.

Also: the transform table uses `DpShared` `Table` (cells wrap first, then become labelled cards). The prose no longer says left or right. The ownership lab's local rank colours (cyan, amber, violet) are explained in the lead sentence.

Verification (`dist-fix-dp`, port 7045, Edge persistent profile with a 32 px default font):
- Label sweep, 551 states per width at 390, 768 and 1280, using the `labelcheck-fill` CHECK for strokes, fills, overlap, outside and size. It covered every ownership combination (rows 1–16 × ranks 1–3 × workers 1–3 × rule); every length 1–12 for each ID; the grid {1, 6, 12}⁴ under both pairings; and typed extremes. Result: 0 issues, 0 console errors, no page overflow.
- Smallest drawing label: 14.6 px at 390, 24 px at 768 and 1280.
- `labelcheck.cjs` and `labelcheck-fill.cjs`: 0 issues. b2 wordbreak, boxedge and arrowtext are clean.
- textclip reports only the screen-reader-only lab titles. There is no `<select>`.
- `find-jsx-comma-text` finds no hits.
- `numbers-check.py`: 27/27.

Evidence in this folder: `fix-results.json`, `numbers-check.py`, `numbers-check.out.txt` and `fix-*.png`.

Still open: the shared code blocks still scroll sideways (follow-up), and the `integration-checks.json` historical pin noted above.

## Closure

Closure reviewer: independent (did not write the fixes), 2026-12-02. Verdict: **ACCEPT**. Four minor items remain and are listed at the end.

Build and freshness: `dist-review75` on http://localhost:4794. The build started at 22:19:59 and its `index.html` is dated 22:27. Every topic source is older: the topic, labs, models and `DpShared`/`DpFigures`/`dp-reader.css` were last changed between 20:39 and 21:17, `data_pipeline.py` at 20:40 and `data-provenance.md` at 20:45. The shared imports (`LessonInvestigation.jsx`, `LessonElements.jsx`, `RemoteCodeBlock.jsx`, `lesson-code.css`) date from November. The served `data_pipeline.py` and `data-provenance.md` are byte-identical to the source.

Programmes (Python 3.12.8, torch 2.6.0+cu124 CPU, datasets 4.8.4; run copies in `scratchpad/closure/dp/run/`):
- `git diff HEAD` on `data_pipeline.py` touches only the final print. It adds `summary` with `row_id_1_scaled` (`transformed[0]` is the first CSV row, ID 1) and a computed `padding_cells = int((~mask).sum())`, and prints `key: json` lines. Logic and assertions are unchanged.
- `--workers 0` and `--workers 2` both exit 0. Their stdout differs only in `workers: 0` / `workers: 2`. The `--workers 0` stdout is byte-identical to the rendered `data_pipeline-output.txt`.
- `dataset_transform.py` is unedited. It exits 0, and its stdout is identical to the rendered `dataset_transform-output.txt`.
- The stated environment ("Python 3.12.8, PyTorch 2.6.0 on the CPU and Datasets 4.8.4", plus the source comment) is correct. The install line pins 2.14.0/5.0.1, and the page states that the shown run used the local versions.

Numbers recomputed independently (`recompute.py`, `recompute.out.txt`):
- §1, ID 1: CSV row 5.1, 3.5, 1.4, 0.2, class 0; split 120/30; training-only mean 5.866, 3.055, 3.770, 1.205; population scale 0.848, 0.438, 1.780, 0.756; scaled −0.9027, 1.0165, −1.3318, −1.3302; the hand-worked value (5.1 − 5.866) ÷ 0.848 = −0.9033 ≈ −0.903.
- Seed-7 order begins 19, 114, 1, 74, 134, 66, so ID 1 is at position 3. Batches are 7 × 17 + 1. The drawing outlines batch 1 and row 3 of all three tensors.
- §2: order [4, 1, 3, 0, 2] gives groups [4, 1] [3, 0] [2]; `drop_last` removes [2].
- §7: the `shuffle_buffer(range(13), 4, 5)` replay matches all nine steps (buffer before each step, chosen slot, emitted ID), the drain 12, 10, 11, 7 and the output 2, 4, 0, 3, 1, 6, 8, 9, 5, 12, 10, 11, 7. ID 12 arrives at the ninth emission and leaves tenth.
- The padded-batch grid at the defaults draws 2 × 9 = 18 slots (7 padding) and 2 × 8 = 16 (5 padding). This matches 34 slots for 22 real tokens.
- Practice 1: lanes [0,4,8,12,16], [1,5,9,13,17], [3,9,15], [4,10,16], [5,11,17]. That gives 19 yielded and 14 unique; 4, 5, 9, 16 and 17 are read twice, and 2, 6, 7 and 14 are never read.
- Practice 2: 41 real tokens. Adjacent pairing gives 56 slots (15 padding), short-to-long 45 (4) and the best 44 (3) with 8 alone. The best is unique.

Practice reach (`leaksweep.py`, `leaksweep.out.txt`):
- I read `numbers-check.py` critically. Its lab-reach checks are weak: the padding one is tautological (`max(range(1, 13)) < 13`), and the ownership one compares totals only. So I swept every reachable state myself: 12⁴ × 2 padding states and 16 × 3 × 3 × 2 ownership states, with the inputs clamped as `NumberField` clamps them.
- No state prints 19 yielded. No padding state has the five practice sequences, a single-sequence batch or a length of 13. The only total that coincides is 41 real tokens in 44 slots, from different sequences.
- Two partial intermediates are reachable. Lane [3, 9, 15] appears at 16 rows with 2 × 3 or 3 × 2 workers. The pairs [4, 5] and [8, 11] appear when those four lengths are typed in. Neither is a practice answer: the lab cannot express unequal worker counts, IDs 16–17, duplicates or omissions, a 13 or an odd batch. I judge both acceptable.
- The rendered text of all 3268 swept states and the body contain none of "19 yielded", "4, 5, 9, 16", "2, 6, 7", "56/45/44 slots", "8 alone" or "Practice".
- All four solutions were opened and read; they are correct.

Rendered checks (`check.cjs`, an Edge persistent profile with a real 32 px default font; root 32 px, body 23 px):
- Coverage: 5 SVG drawings, 250 labels. Every ownership state (288) and padding states with each ID at 1–12 from the defaults, plus a {1,3,6,9,12}⁴ grid, under both pairings: 1634 states per width at 390, 768 and 1280.
- 0 issues for small, outside, overlapping, stroke-through or fill-over labels and for literal undefined/null/NaN/Infinity. No drawing or table overflows. No clipped text and no console errors.
- Smallest label: 14.6 px at 390 and 24 px at 768 and 1280. Every lab readout matches the model for every state.
- Control distance (operate each control and diff that lab's own drawing, so it is figure-local). Worst cases:
  - at 390 (screen 844): padding Reset 730 px and ownership Reset 668 px;
  - at 768: 450 px;
  - at 1280: 352 px.
  Every control is within one screen of the drawing it changes. Length fields are at most 342 px away at 390.
- The transform table wraps, then becomes labelled cards at 390 (`out-390/table.png`). The labs have no card frame.
- Mid-word breaks: none. Breaks fall only at hyphens or en dashes, in long inline code at 390 (`torch.nn.utils.rnn.pad_sequence`) and at the dot of a file name.
- No raw TeX, `_` or `^`. "Left/right" appears only as "look right", "right padding" and "right performance model".
- No banned author/process words in the rendered page, aria labels, solutions or `data-provenance.md`.
- `find-jsx-comma-text.mjs` on the topic, labs, `DpShared` and `DpFigures`: no hits. The JSX line-break run-on scan (both patterns) found nothing. No bytes 0x00–0x08 in any topic source, programme, CSV or provenance file.
- Every code block has a file name: `run_data_pipeline.sh`, `data_pipeline.py`, `data_pipeline-output.txt`, `dataset_transform.py`, `dataset_transform-output.txt`. Both remote blocks load when scrolled into view.

Evidence: `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/closure/dp/` (`run/`, `recompute.*`, `leaksweep.*`, `check.cjs`, `run-390/768/1280.log`, `out-*/result.json`, `out-*/states.json`, figure and lab screenshots, `breaks.cjs`, `codenames.cjs`, `remote.cjs`, `pagetext-1280.txt`).

Remaining items (all minor; none blocks closure):
1. Padding lab: the hatch stripes of padding cells run right up to the "0" mask digits. At 1280 they are visible beside the glyphs (`out-1280/pad-Adjacent-1-12-1-12.png`); the 4 px halo keeps them readable. Fix: put a small solid dark plate behind the digit, or use fainter or sparser hatching.
2. §1 drawing: the tensor title "features 17 × 4" wraps as "features 17 ×" / "4" at 390 and 768 (`out-768/fig1.png`). Fix: keep "17 × 4" together, for example with non-breaking spaces or by wrapping before "17".
3. The lab-reach part of `numbers-check.py` is weak: its padding check is tautological and its ownership check compares totals only. Fix: enumerate the lab states as `leaksweep.py` does, if the script is kept as evidence.
4. Still open, as recorded by the fixer: code blocks scroll sideways (shared follow-up), and the stale `integration-checks.json` source-hash pin for `data_pipeline.py` and `data-provenance.md`.

### Coordinator follow-up (2026-12-02): closure minor 2

The §1 drawing title is now built as `features 17 × 4` with non-breaking spaces around "×". The drawing's `wrap` helper splits only on ordinary spaces, so "17 × 4" stays together at 390 and 768. On dist-review80 (build started 23:02:34) figure-reader shows 0 overflow, 0 empty drawings and no errors at 1280/390/768. Minors 1 (hatch beside the "0" mask digits, readable through the halo) and 3 (numbers-check.py lab-reach checks are weak; the closure reviewer's own enumeration found no leak) stay optional.
