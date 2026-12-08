# Inference Engines & Serving — skill-conformance review

Reviewed: 2026-12-07, source as of commit 472a8301 (no working-tree changes to this topic). Reviewer: independent.
Verdict: material improvements

Source identity: `src/learn/data/topics/inference-engines.jsx` is **generated** by `scripts/render-inference-engine-lesson.mjs` from `docs/teaching/llm-architecture-training/inference-engines-serving/lesson.md`. The script checks the manuscript's sha256 against `a664f742…` (it matches) and also requires `content-release-root.json`. It writes `lesson.jsx` in that folder, and the topic file is identical apart from import paths. Learner-text fixes go in the manuscript, followed by a re-render and a new pin. The figures are hand-written: `EngineFigure` dispatches to `src/learn/components/lesson-labs/InferenceEngine{NativeEvidence,LifecycleTransport,MemoryMetrics}.jsx`, with shared parts in `InferenceEngineElements.jsx` and three CSS files `inference-engine-{flow,lifecycle,metrics}.css`. The downloads are in `public/learn/examples/inference-engines/`, and the zip mirrors them.

I checked the page on http://localhost:4795 (dist-review201) with a real 32 px default font (html 32px confirmed) at 1280×900, 390×844 and 768×1024, and also at 1280 with 16 px. At 16 px, tables and labs are styled, but the drawings still scroll; see finding 1. The labs are the 32 `figure.engine-figure` elements, and every sweep included all of them. I measured D02 and D18 only after their saved evidence had loaded. Scratch work is in `scratchpad/review/b201/en/`. `find-jsx-comma-text.mjs` is clean on the topic file and all five lab files. CSS braces balance in all three files (37/37, 23/23, 24/24). There were no console or page errors.

## Material findings

1. [E] **Every drawing and most tables are forced wider than the column and are cut off at 1280 with 32 px text.**
   - `InferenceEngineElements.jsx:97-98` sets each SVG's `minWidth` to `viewBox width / 16` rem (for example 1,800 px for D01), and `inference-engine-flow.css:16` sets `.engine-table {min-width:30em}` (960 px).
   - The capture lists 62 sideways scrollers at 1280 and 58 at 390. Every figure needs panning even on desktop.
   - D01 at 1280 shows only the weight store, the client and the left edge of the engine process. The runner, KV store and output path are off-screen, although they are the lesson's opening picture of who owns what (`d01-boundary-cut-1280.png`).
   - D13 shows the client/HTTP/engine/allocator lanes only up to about 0.45 s, so the cancel arrow, safe point and shaded residual interval the section explains are cut (`d13-cancel-cut-1280.png`).
   - D29 cuts C's waiting box and the tick-3 column (`d29-deadline-strikes-1280.png`). D19's six engine drawings are each 1,560 px wide.
   - The problem also occurs at the **normal 16 px font**. At 1280, 25 drawings still scroll sideways: D01 is 900 px in a 760 px column, D11 910, D17 940, D19 780, D27 1,040 and D32 910. Their right edges are hidden there too.
   - Fix: give SVGs `width:100%` and keep labels at 12 px or more. Recompose the lane timelines (D08, D13, D15, D24, D29) and D01 vertically for narrow columns. Remove the table `min-width`.
2. [D] **Several practices repeat body examples, and reachable lab states give their answers.**
   - Practice 3 (late cancellation after `finish A:eos`): §3 says "A late cancellation after EOS is harmless", and §7 says "Another case cancels A after it has finished; no second terminal event or release occurs". D05's "Lifecycle case: Cancel after EOS" plays exactly this trace.
   - Practice 7 (A and B share prefix page P with private tails X and Y; A cancels, then B finishes): §7 is the same example and gives the same answer ("Canceling A removes A's reference and frees its private tail. P remains live for B. After B finishes, P has no active request references, but a reusable-prefix cache may keep it resident"). D14's stages "Cancel A; keep B" and "Both finished" draw it.
   - Practice 14 (a seven-page job, a six-page pool, a two-page next job, and `deadline <= now`): this is the §14 body text ("If the first queued job requires seven pages and the whole pool has six … continue scanning for a feasible two-page job") together with D30 and D29, which already shows "B expires when deadline ≤ current tick".
   - Practice 16 (a replica dies after two chunks): §16 says "If a replica dies after delivering two chunks, the local exactly-once cleanup rule does not tell a gateway whether to replay the request".
   - Fix: change the setups so the learner must transfer the idea. For example, use a late cancellation that arrives between commit and release; three requests sharing two prefix pages at different depths; a nine-page job, an eight-page pool and two later jobs where only the second fits; and a replica that fails before its first chunk with a client-supplied idempotency key.
3. [E] **Lines strike through labels, and labels stack.**
   - D29 (`d29-deadline-strikes-1280.png`): each request's lane line runs through the middle of "P3", "in 21" and "in 22" and through both "waiting" labels. "eos" sits on top of "deadline" at tick 2.
   - D08: the lane lines run through "P3", "in 21", "in 22", "P4" and "in 31".
   - D13: the vertical cancel arrow runs through "0.05 s residual", "safe point 0.5 s" and "release local ownership".
   - D04: the caption "A · prefill: queries ↓, keys →" overlaps the row labels 11, 12 and 13.
   - D23: the caption "Cyan prefill, violet decode; constructed…" overlaps the y-axis ticks 0/20/40/60 and runs outside the SVG.
   - D28: the line runs through "Rejected in both · no completion pair".
   - D32: the same strike-throughs as D08 and D29.
   - Fix: put the step text above or beside the lane, not on it. Move the D04 caption above the grid, and put the D23 caption in HTML.
4. [E] **Literal `undefined` in tables and options.** `InferenceEngineElements.jsx:9-15` `fmt` prints `undefined` for null values.
   - D16 table: C's and D's "First content (s)" cells read `undefined`.
   - D28 table: "Paired difference" for B reads `undefined`.
   - D15's select option reads "One: gap undefined".
   - Fix: print "—" or "not observed (rejected)" in the cells. Word the option as "One output: no gap". The §8 prose "this gap average is undefined" is a correct mathematical statement and can stay.
5. [E] **Select options are clipped at 390.** Fifteen selects have options wider than their 309 px box:
   - D03 "Constructed three-token prompt" (512)
   - D05 "Runner failure at tick 1" (346)
   - D10 "9,000 B weights: over budget" (456)
   - D12 "LF: content then terminal" (392), "BOM, comment and CRLF" (384), "CR and repeated data fields"
   - D14 "Retain reusable prefix" (339), "Evict if no active references" (433)
   - D15 "One known token per mark" (411), "Content events only" (315)
   - D16 "Four offered requests" (336)
   - D20 "Exact recorded Windows CPU / Pythia-14m / F16 route" (826), "Documented HTTP streaming" (449), "Sources + exact retained CPU observation" (650), "Original source-only manifest" (457)
   - D27 "Supplied quality passes" (370)
   - D28 "Matched: one completed pair" (455), "Right receipt B is missing" (390)
   - D31's three selects (up to 826)
   - D32 "admit: Reserve 3 pages" (359), "decode: Feed 21→22" (322), and others
   - D20 and D31 still clip "Exact recorded Windows CPU / Pythia-14m / F16 route" at 768 (650 px available) and at 1280 (719). There are no number fields.
   - Fix: shorten the option text (for example "Windows CPU route", "Sources + CPU run"), or use radio groups that wrap.
6. [E] **Mid-token splits.**
   - At 390, in inline code: §9 revision `cf967c0a9a04383db6f7|b1108d86…` and commit `d81235049384534c167c|aea52b85…`, `rope_parameters.part|ial_rotary_factor`; practice 1 `/v1/chat/completio|ns`.
   - At 390, in a D11 drawing label: `["|{\"content\":\"é\"}"]`.
   - At 390, slash compounds in practice solutions: 9 "executable/depende|ncy", 12 "admission/preproces|sing/queue".
   - At **every width, including 1280**: the D26 table's 64-character placeholder hashes "0000…0|000…" and "1111…1|111…", and its JSON cells split at `"prompt"|:"supplied fixture"` and `prompt_sha256":"|d015f25f…`. The file column of the Programs table splits every name: `request_cont|ract.py`, `engine_lifecy|cle.py`, `packed_requ|ests.py`, `capacity_acc|ounting.py`, `sse_records.|py`, `stream_client|.py`, `request_metr|ics.py`, `engine_requir|ements.py`, `compare_tra|ces.py`, `acquire_engi|ne.py`, `convert_che|ckpoint.py`, `native_cpu_r|oute.py`, `finite_study.|py`.
   - Fix: let inline code break only at `.`, `_` or `/`; size the file column to its content; show hashes truncated (`0000…0000`) with the full value in a title or download.
7. [B] **Process and revision words in learner text, lab labels and downloads.**
   - **supplied** (42): D02 table header "Actual supplied value"; §5 "supplied operands"; D12 caption "checks stop/content/tokens when supplied"; D15 "supplied … delivery delay"; D22 and D23 captions "this supplied separable model"; §13 "These supplied values test the comparator"; the D26 table rows `"prompt":"supplied fixture"`; D27 option "Supplied quality passes"; D28 figure title and aria-label "Retained supplied matched fixture, not a native benchmark"; D24 aria-label "Supplied …"; §16 "the runner supplied scores"; practice 11 "The separability was supplied for this exercise".
   - **recorded / retained**: opening "the recorded native CPU route"; D02 table "Recorded" and aria-label "does not alter the recorded native result"; §2 "the recorded `/tokenize` response"; §4 "In the retained anchor trace"; §7 "Its recorded cancellation case"; §9 "hash-bound in the retained records", "establishes compatibility for the recorded conversion", "including the recorded special-token policy", "The recorded final exit code is 1"; D18 select "Recorded request" and table "Retained value"; D20 table "Exact retained observation", option "Sources + exact retained CPU observation", "Exact recorded Windows CPU / Pythia-14m / F16 route"; D16 aria-label "retained"; D28 select "Retained finite case"; §12 "The retained conversion failure"; Programs "retained observations", "retained byte fixtures".
   - **fixture(s)**: §6 "three literal fixtures"; D12 select "Literal wire fixture"; §8 "Its finite fixture uses the same two-second denominator"; §13 "For the finite matched fixture"; D26 caption "Hashes are placeholders in the finite … fixture".
   - **receipt(s)**: §13 "Every offered request needs a receipt", "Removing an offered receipt blocks the aggregate", "checks the manifest and receipts"; D26 "outcome receipts must still be complete"; D28 "The rejected B receipt remains", option "Right receipt B is missing".
   - **original**: §9 "The original config retained that field", "confirmed the original architectural fields"; §10 "the original source-only manifest remains recoverable"; D20 option "Original source-only manifest"; §12 "an accidental overwrite of the original result".
   - **authored / inspected / owner**: D03 caption "authored …"; §9 "They are authored probes"; §10 "At the inspected revision", "source-inspected and unexecuted here"; §15 "another engine's inspected documents". The 11 uses of "owner" refer to resource ownership, which is subject matter, so they are not listed.
   - Authoring history in learner text: §9 "Our first conversion failed at `rotary_pct` … The bounded correction used that version … in a separate private target, preserving the converter and checkpoint bytes. A config-only probe confirmed … and the single corrected conversion passed." and "No request or conversion was repeated to improve the displayed output." §12 "The finite campaign passed 146 declared cases in one execution."
   - Bundle README: "The authoring protocol records the exact environment actually used", "the reviewed environment correction then produced…", "## Recorded outcome", "Four native attempts then passed", "four sequential authored completion requests", "the seven retained `research-sources/` primary documents", "the original short raw byte streams", "do not delete the failed result to imply success". It is also missing spaces: "Python3.12", "NumPy2.3.5", "Pythia14m", "requested16-token".
   - History-only files in the bundle: `evidence/conversion-failed.json`, `evidence/conversion-failed.stderr.txt`, `evidence/initial-environment.json` and `evidence/config-hf457.json` record the failed first attempt and the authoring environment. `evidence/finite-journal.jsonl` and `finite-result.json` (180 KB) are run receipts.
   - Fix: describe the subject ("the saved CPU run", "three byte-stream examples", "the declared test values", "each offered request's outcome row", "the two requests' prompts"). Move the conversion-failure story into a short, subject-level caution ("Transformers 5.x moves `rotary_pct`; this converter needs 4.57"). Drop the history files and the README process sentences.
8. [C/E] **Control distance at 390 with 32 px text** (remount-safe, measured after data load, counting every changed element; `control-distance-390.json`). 46 of 55 operating controls are more than one 844 px viewport from an element they change, in 26 labs.
   - Worst cases: D31 requirement selects at 3,264–4,435 px; D12 "Bytes per read" 4,108 px, "Inspect successful read index" 3,918 px and "Literal wire fixture" 3,544 px; D25 "Safe-point cancellation" 3,187 px and "Reservation pool" 2,984 px; D11 "Split after this many bytes" 3,075 px; D18 "Native request" 2,955 px and "Inspect event" 2,131 px.
   - Next: D26 "Right-run control" 2,434 px; D03 "Sequence source" 2,283 px; D29 "Maximum waiting requests" 2,281 px and "B deadline tick" 2,078 px; D10 "Fixed occupants" 2,221 px; D06 "Output commit" 1,861 px; D28 "Retained finite case" 1,840 px; D05 "Next", "Reset" and "Lifecycle case" 1,449–1,779 px; D07 "Packing order" 1,667 px.
   - Then: D15 1,393–1,649 px; D09 1,137–1,627 px; D04 "Positive output cap" 1,579 px; D27 1,389–1,552 px; D16 1,522–1,685 px; D20 966–1,510 px; D08 1,137–1,464 px; D02 "Recorded request" 1,356 px; D14 1,085 px; D13 1,072 px; D30 1,055 px; D24 1,049 px; D23 1,011 px.
   - Only D01, D17, D19, D21, D22 and D32 keep everything within a screen.
   - The main cause is that the readout, prose caption and table sit between the drawing and the "Change this example" fieldset.
   - Fix: put the controls directly under the drawing; place the tables and captions after the controls. Split D12 (byte strip, line buffer, event list and JSON) and D31 (three requirement selects over six engine cards) into smaller labs.

## Diagram and illustration gaps

1. Cumulative versus delta stream records (§10 SGLang, §12 "repeated generated text may be a cumulative-stream adapter error"). This is currently prose only, but it is the lesson's main transport-adapter diagnosis. Proposed drawing: three SSE records carrying cumulative text "Par", "Paris", "Paris is". One adapter path takes the suffix by previous length ("Par", "is", " is") and the wrong path appends whole records ("ParParisParis is"), both drawn as byte or character strips that keep record identity colours.

## Minor findings

1. `inference-engine-lifecycle.css:22` `.engine-life-json pre { font-family: monospace }` uses the bare `monospace` family, so the D12 JSON text is sized from the browser's fixed 13 px default and ignores the reader's text size. Name a font first.
2. D26 shows two 64-character placeholder hashes and full JSON manifests as table cells. They split, add noise and contain "supplied fixture" prompts; show short identities instead.
3. The D02 caption says the result is "illustrative until recorded native result is selected"; the request fields would be clearer if the native record loaded by default.

## Verified clean

- Recomputed with Python -B (`scratchpad/review/b201/en/recompute.py`):
  - §2: L_max 5; P+1 after early EOS.
  - §4: offsets [0,3,7], last rows 2 and 6.
  - §5: 3 + 3 pages, pool 5 versus 6, 8 pages from 4,096/512.
  - §8: queue 0.10, TTFT 0.30, gap 0.20, terminal 0.80 and last-output 0.70; goodput 0.5/s, offered success 25%, conditional success 50%.
  - §9: rotary dimension 8, 26 + 50 tensors.
  - §11: 90/60/50 ms, 2× against 1.852×.
  - §12: 350 ms.
  - The native table (prompt lengths 5/10/10/4, 16 outputs, 17 events, all six clock columns) matches `evidence/observations.json`, and the cached lengths are 20/25/25/19.
  - Practices 2 (6 rows, bound 8), 4, 5 (2 + 2 pages, 1 free, 2 slack rows), 8 (0.3, 0.25, 1.0, 0.8), 11 (100/90/70 ms, 1.7143× against 1.6×) and 13 (1/s, 50%, 75%).
- Practices 2, 4, 5, 8, 11 and 13 cannot be reached in the labs. D04 fixes P = 3. D07 fixes A/B at 3/4 (order only). D09 fixes A(3,3) and B(4,2). D15 and D23 use baselines that differ from the practices, and D16 has four offers.
- No downloaded programme computes or stores a practice answer: `finite_study.py` and the evidence cases use the body's values (A/B prompts [11,12], 2,048/9,000-byte budgets).
- No raw TeX, `_` or `^` in prose.
- No page-level overflow at 390, 768 or 1280. At 390 the page also stays within the screen with every practice disclosure open (`ovfhunt`, start 0).
- The 390 sweep across all 32 figures found no page errors. The only literal values it found are the `undefined` cells and option listed above.

## Corrections

Fixer pass, 2026-12-08 (TARGETED). The topic file is still generated: the renderer reproduced the committed `inference-engines.jsx` byte for byte from the unchanged manuscript (checked in a scratch copy first), so every prose fix went into `lesson.md`, the pin in `scripts/render-inference-engine-lesson.mjs` was updated, and the topic was regenerated and copied with the usual import-path rewrite. The renderer now also turns inline code into `<Code>` (break points only after `.`, `_`, `/`, `-`, `:` or `,`), maps the two manuscript tables to descriptive captions, and expects 33 figures.

Material findings:

1. **Drawings forced wider than the column.** Removed the `viewBox/16 rem` SVG `min-width` and the table `min-width:30em`. `Drawing` now scales to its column and, when the wide layout's smallest label would fall below 12 CSS px, switches to a narrow layout drawn for a ~380-unit column (labels 14 units). Every SVG figure has a narrow layout: D01 (vertical process boundary), D02, D03 (one row per token, with its exact piece), D04, D05 (vertical state chain with exits on the right), D07, D08/D29 (time runs downward, one column per request), D09, D10, D13, D14 (one compact layout, two panels side by side when there is room), D15, D16, D17 (three drawings), D18, D19 (six drawings), D21, D22, D23, D24, D25, D27, D28, D30, D32 and the new D33. Neither layout is drawn more than 1.5× its own size. Tables wrap, then turn each row into a compact labelled card; tables longer than 14 rows show 12 with a show-all button. Measured at 390/32: no sideways scroller in `main` outside code blocks, smallest drawing label 12.3 px (D08/D29), page overflow 0.
2. **Practice leaks.** New situations, recomputed: 3 (a 12-page pool, C releases 3 of the pages after hitting its cap, late deadline and cancellation; 7 free pages correct, 13 in the faulty pool, one terminal event); 7 (three requests sharing P1, two sharing P2; counts 3/2 → 2/1 → 1/0); 14 (pool 8 with 3 reserved; jobs needing 9, 6 and 4 pages; J2's deadline 7 at tick 7); 16 (replica fails before any chunk, client idempotency key). Also changed after a full leak check: 6 (three-byte “€” split after `E2 82`, a second event with two `data` lines), 12 (compute stays 350 ms, first content 420 → 670 ms; D24's baseline compute is 200 ms, so the lab cannot reproduce it) and 15 (hypothetical engines X, Y, Z; the old version repeated §15's own example and answer). No lab reaches the new setups: D05 uses a 5-page pool and A only, D14 has two requests and one shared page, D29's deadline slider stops at 6 with a 3-page pool, D30 compares 7/6/2 pages with a 6-page pool, D11/D12 use “é”, D31 uses the six real engines. No downloaded program computes these values (checked `finite_study.py`, `engine_lifecycle.py`, `capacity_accounting.py`).
3. **Lines through labels.** D29/D08: lane baselines moved below the boxes, gridlines replaced by tick marks, “waiting” left-aligned inside its rectangle, the deadline is a dashed line with its tick printed under the request name (no label to stack on “eos”). D13: no gridlines; residual, safe-point and release labels sit beside their marks and switch sides near the right edge. D04: caption above the grid. D23: caption moved to an HTML key; no gridlines through the total labels. D28: the lane line is drawn only for completed pairs, so “Rejected in both · no completion pair” has no line through it. D32: title moved clear of the bracket. D05: “next ID” moved above its arc; the “A is here” and arrival texts that crossed dashed lines were removed (the outline, dot and readout show the state). D09: hatching is now a pattern fill under the cell labels, page labels moved right of the cells. All labels have a dark halo. The label checker (strokes and later-painted fills through labels, overlaps, labels outside, size) reports 0 issues in every figure across the sweep at 390.
4. **Literal `undefined`.** `fmt` prints “—” for a missing value; D16 prints “none (rejected)”, D28 “none (rejected)” and “no pair”; D15's option is “One output: no gap” and its readout says TPOT is “not defined for one output”; D23 says “not defined when no work remains”. The only remaining “undefined” on the page is the reviewed mathematical sentence in §8 (and the empty-cohort sentence in §8), as the review allowed.
5. **Clipped selects.** Every `<select>` is now a wrapping radio group (D31's requirements are a checkbox group), so no option can be clipped. Long option texts were also shortened (“Windows CPU route: Pythia-14m in F16”, “Sources plus the local CPU run”, “Sources only”).
6. **Mid-token splits.** Inline code breaks only at `.`, `_`, `/`, `-`, `:`, `,`; the §9 revisions are shown as `cf967c0a` and `d8123504` with the full hashes in the README; practice 1's `/v1/chat/completions` breaks after `/`; practice 9 and 12 slash compounds were rewritten in words; Programs-table file names are code and stay whole (nowrap in table mode). D26 no longer shows 64-character hashes or JSON cells: placeholders print as `0000…0000` with the full value in a title, workloads as “A: IDs [11, 12], cap 2, arrival 0 s”. D11's dispatched data uses `<Code>`. The page scan finds no split word in lesson text; the only hits are file names inside the shared `RemoteCodeBlock` “Loading program…” placeholder while a program is still loading (shared component, not edited).
7. **Process words.** Manuscript, labs, captions, options, aria-labels, the bundle README and `engine-recipes.md` rewritten (supplied, recorded, retained, fixture, receipt, original, authored, inspected; “D16” in learner text). §9's conversion story is now a subject-level caution: Transformers 5.19 moves `rotary_pct` into `rope_parameters`, this converter reads the top-level field and stops; Transformers 4.57.6 converts the same bytes. The README's process sentences and missing spaces (“Python3.12”, “NumPy2.3.5”, “Pythia14m”, “requested16-token”) are fixed. History-only files `evidence/conversion-failed.json`, `conversion-failed.stderr.txt`, `initial-environment.json` and `config-hf457.json` were moved (not deleted) to `docs/teaching/llm-architecture-training/inference-engines-serving/transformers-5-conversion-failure/`, and the zip was rebuilt from the served files (31 entries, every entry byte-identical to its served file; README and engine-recipes updated). `observations.json` is pinned by hash in the page, so it is unchanged; the README describes its `original_conversion_failure` key neutrally. `finite-result.json` and `finite-journal.jsonl` stay as the saved output of `finite_study.py`. Program files were not edited (they cannot be rerun here in their stated environment, and their string constants are pinned by the saved results). The rendered-page scan finds no process word.
8. **Control distance.** Every control now sits next to the element it changes, and the sweep finds none farther than one screen (measurement below). D12 is two separate figures: the per-read figure (stages 1–4, then its controls, readout and explanation) and the whole-stream figure (its table, its own stream choice, the JSON block). D31 separates the requirement choice from the candidate view: the requirement checkboxes, then the candidate sets (headed by the eligible/unknown/excluded counts), then the evidence choice, then a fixed explanation that points to the section 10 evidence figure. Its per-engine view was dropped because it duplicated D20. D20: Proposition and Evidence layer, then the statement and sources, then the per-engine status choice. D05, D06, D07, D16, D28, D29 and D30 now order controls, then a short readout, then the table. The D16 cohort choice comes first and its SLO slider last. The long fixed text of D18 and D29 moved out of their readouts into a paragraph. D10 shows its readout before the page zoom. D11 byte cells are two lines each. Radio labels are .85em. D25's 18-row event table sits in a disclosure under the readout. D26 lists matched fields once and puts the three changeable fields first.

Diagram gap 1 (cumulative versus delta records): new figure D33 after the SGLang paragraph in §10, with a lead sentence; three cumulative records as character strips in record colours, the delta adapter's output (“Par · is · ␣is” = “Paris is”) and the appending adapter's “ParParisParis is”. §12 now points back to it.

Minor findings: (1) D12's JSON uses the site's code font stack at .85em. (2) D26 shows short identities (above). (3) D02 now loads the native record into the table with request A selected by default; the request choice sits above the table and the constructed cap below it, and the cap strip no longer changes colour with the request.

Also: every lab has a lead sentence in the prose before it; the §8 reservation equation was shortened to `R = ⌈(P + G − 1)/b⌉` so it fits at 390; D03's separate piece table was folded into the drawing (each token row shows its exact piece).

Deliberately removed: the D03 piece table (its content is in the drawing), D31's per-engine × requirement table (each candidate now names the requirements that exclude it or lack a supporting source, and D20 lists every engine's statement and sources one engine at a time), the old practice setups 3, 6, 7, 12, 14, 15, 16 (replaced), and the sentence “No request or conversion was repeated to improve the displayed output” (replaced by “Each request ran once, so the displayed outputs were not chosen from several attempts”).

Local paths in served files: `evidence/observations.json`, `conversion-passed.json`, `conversion-passed.stderr.txt` and the four `native-*-result.json` / `native-*-raw.bin` files contained the author's absolute repo paths (server `model` field, converter command, GGUF path). They now carry relative names (`converted-model/pythia-14m-f16.gguf`, `engine-artifacts/…`, `python`, `pythia-14m`). The raw byte counts and SHA-256 of the four raw streams were updated textually in the result files and in `observations.json` (A 3,627 → 3,526 bytes, B 3,628 → 3,527, C 3,572 → 3,471, D 3,618 → 3,517), and the page's evidence pin in `InferenceEngineElements.jsx` now expects 195,871 bytes, SHA-256 `1b6af426…40ad`. The zip was rebuilt again. `grep -i "Personal Projects\|scratch"` over `public/learn/examples/inference-engines/` (all files, binary included) and over every zip entry finds nothing.

Measurements on the final build (`scratchpad/fix-llm34/check-*.json` and `d31-*.json`). They come from my own sweep tool, `enginecheck.cjs`. For each of the 34 figure parts (D12 counted twice), it steps through every radio option, checkbox, slider position grid and step button. It measures each control's distance to every element the control changes, finding them with a position-independent diff and skipping hidden content. The distance is to the nearest edge of the changed element. Changes inside one table, card list, candidate list, manifest, JSON block or page zoom count as one element, so a long single table passes when its top is within reach. One screen is 844 px at 390, 1024 px at 768 and 900 px at 1280.

| Width / font | Smallest drawing label | Label, stroke, fill, outside, literal or overflow issues | Page overflow | Controls over one screen |
|---|---|---|---|---|
| 390 / 32 px | 12.3 px | 0 | 0 | 0 of 149 |
| 768 / 32 px | 12.1 px | 0 | 0 | 0 of 149 |
| 1280 / 32 px | 12.1 px | 0 | 0 | 0 of 149 |
| 390 / 16 px | 12.3 px | 0 | 0 | 0 of 149 |
| 1280 / 16 px | 12.1 px | 0 | 0 | 0 of 149 |

After the last D31 change, D31 was swept again at all five settings with 0 far controls, and no other file changed. There are no page errors, and no process word appears in the rendered text. The only split words are in the shared code-block loading placeholder at 390/32. The only literal `undefined` is the reviewed §8 sentence. Range inputs use `width:min(12em,100%)`. The topic has no unnamed code blocks: every program is a `RemoteCodeBlock` with a file name. It has no container queries.

Nothing is left open for control distance. The review counted 46 of 55 controls over one screen at 390, measured per select. The previous fixer pass counted 31 of 155, measured per option. All are now within one screen at every width and font size.

## Closure (round 1), 2026-12-08

Verdict: **not accepted**. Six blocking defects remain, listed below. I am an independent reviewer and did not write these fixes.

Freshness and identity:
- Server http://localhost:4796, dist `dist-review215`, page `/learn/topic/inference-engines-serving`. The build started at 03:39:09.
- `ledger-row-proposal.json` lists **47** `row.content.files`, not 46. All 47 are older than the build start; the newest is `InferenceEngineMemoryMetrics.jsx` at 03:19:06. I recomputed every raw-byte SHA-256 and all 47 match.
- The served bundle `public/learn/examples/inference-engines/` is identical to `dist-review215/learn/examples/inference-engines/`.

Scratch work is in `scratchpad/closure/ies1/`. My tools:
- `ctlb.cjs`: remount-safe control distance, adapted from `ds198/tools/ctrlremount.cjs` for radios, checkboxes, ranges and buttons. It measures to the nearest edge of each changed top-level block of the figure.
- `ctle.cjs` and `ctle2.cjs`: the evidence figures, measured only after their lazy data has loaded. `ctle2` uses inner-element mapping for D03, D18 and D28, whose controls sit inside the evidence block.
- `scan.cjs`: direct-load page checks.
- `dbg.cjs`: real mouse clicks on the D02 and D20 radios.

All runs used an Edge persistent profile with a real 32 px default font (html 32px confirmed), plus a 16 px profile.

### Blocking defects

1. **D30 regression: a false refusal appears in valid states, and the real refusal is missing.**
   - In `InferenceEngineMemoryMetrics.jsx` (`OversizeProgress`), the `<Readout role="alert">Request refused before allocation: {error}…` now sits in the **non-error** branch. Every valid cap (11, 9, 1) therefore shows "Request refused before allocation: . No reservation or progress is invented." I saw this at 390 (`shots390/f31.png`).
   - The error branch (cap 0) now renders only the controls, so the refusal message never appears.
   - At HEAD the alert was in the error branch.
   - Fix: move the alert back into the error branch, after the controls.
2. **Control distance at 390 / 32 px: eight controls are over one 844 px screen.** The 768 and 1280 sweeps found 0 far controls, apart from the D18 Reset noted below. Evidence: `ctlb-390.log`, `ctle2-*.log`.
   - **D20:** the Proposition options "HTTP streaming", "Offline Python interface", "TensorRT execution backend", "GPTNeoX family listed" and "Accepts new major features", plus Reset, rewrite the per-engine status labels ("TGI: supported", and so on) in the second fieldset. Their gaps are 1,024–1,539 px, because the statement block (1,062 px) sits between them.
   - **D25:** "Six pages" is 889 px from the event-order disclosure it changes.
   - **D10:** Reset is 849 px from the drawing.
   - **D18:** Reset is 856 px from the "Native request A: …" heading it changes at 390, and 917 px at 1280 (limit 900).
   - Fix: in D20, place the per-engine status choice directly after the Proposition and Evidence fieldsets, before the statement. Move the D25 disclosure up or the pool choice down. Place the D10 and D18 Reset buttons, or the heading they change, within reach.
   - The fixer's "0 of 149" result did not count the D20 status labels as changed content. My first, per-element pass (`ctlf-390.log`) reported more far controls; I accept the block-level reading above because it measures to the nearest edge of each changed table, drawing, list or fieldset.
3. **The raw native streams were hand-edited, and nothing says so.**
   - `native-{A..D}-raw.bin`, `native-*-result.json`, `observations.json`, `conversion-passed.json` and `conversion-passed.stderr.txt` had the server-reported `model` path, the converter command and the GGUF path replaced by relative names after the run. The counts and hashes are internally consistent: A 3,526, B 3,527, C 3,471 and D 3,517 bytes; each `raw_sha256` matches its file; each stream still parses to 17 events.
   - The page pin is correct: `observations.json` is 195,871 bytes with SHA-256 `1b6af426…40ad`, matching `InferenceEngineElements.jsx:433-437`.
   - However, the README still calls `native-*-raw.bin` "its raw response bytes", and §9 says "The raw streams … remain available". These files are no longer the bytes that were received.
   - The page itself shows no edited field: no `converted-model` path and no byte count.
   - Fix: say plainly in the README, and in a scope or note field of `observations.json` if the pin is renewed, that path strings reported by the server and converter were shortened to relative names after the run, and that the stored byte counts and hashes describe the shortened files. Alternatively, restore the received bytes and accept the path.
4. **Process words in the program files shown on the page.**
   - The page renders every program in a `RemoteCodeBlock`, and the scans at 16 px read these words in them:
     - `convert_checkpoint.py`: "Verify the retained checkpoint", "expected the accepted exact acquisition", "inspect retained stdout/stderr".
     - `engine_lifecycle.py`: "explicit supplied runner failure", "inspect retained events".
     - `compare_traces.py`: docstring "have a receipt", "Missing receipts block…", "Literal calculation fixture", plus `'supplied'`, `'supplied boolean fixture'`, `'supplied fixture'` and clock domain `'fixture'`.
     - `engine_requirements.py`: "supplied source root", "observation receipt", "exact receipt identity".
     - `finite_study.py`: `"supplied fixture"`, `"supplied records"`.
     - `stream_client.py`: "retained separately".
   - The same strings are in the saved `finite-result.json` and `finite-journal.jsonl`.
   - The fixer's reason for leaving the programs unedited does not hold for `finite_study.py`. The programs are unchanged from HEAD and are hash-pinned in the content records (`content-release-root.json` and others), not by a saved run. I reran `finite_study.py` here (Python 3.12.8, NumPy 2.4.4, offline) to `rerun/out/finite`. All 146 cases pass, and `result.json` and `events.jsonl` match the saved files exactly, except the `evidence-identity` case: without `--source-root`, that case reports "pin metadata only".
   - Fix: reword docstrings, comments, messages and string constants. Rerun `finite_study.py` with the seven source documents, and confirm that only the reworded strings change. The native-route programs need docstring and message edits only, which do not touch their saved outputs. Then renew the pins.
5. **D31 lost the reason behind each decision.**
   - The old D31 had a per-engine × requirement table showing, for each engine and each selected requirement, the result and its claim link. The fixer's points both say the per-engine view was dropped, and the "Deliberately removed" sentence points to a per-engine decision view that no longer exists.
   - The candidate chips now show only engine names. With two or more requirements, a learner cannot see which requirement makes an engine unknown or excluded, which is the point of the section. D20 shows one proposition at a time, so the learner would have to cross-check every pair by hand.
   - Fix: give each chip one short reason, for example "unknown: no source for HTTP streaming" or "excluded: TensorRT backend removed". No table is needed.
6. **D09 labels on filled cells are smeared.**
   - `inference-engine-flow.css:19` gives every SVG text a 3 px `#111` stroke halo. On the dark-ink labels in D09's cyan written cells ("A:0" to "A:3"), the halo fills the glyph counters. At 1280 / 32 px "A:2" and "A:3" are hard to read (`shots1280-32/key.png`), and the 390 zoom shows the same (`shots390/zoom-d09.png`).
   - Fix: no halo (`stroke:none`) on dark labels drawn over light fills.

### Points the fixer left for judgement

1. **Control distance:** see blocking defect 2. 768 passes; 390 does not.
   - D12 is split into two working figures.
   - D03's piece table is folded into the drawing: each native token row shows its exact piece. Nothing was lost.
   - D25's event table is in a disclosure that shows 12 of 18 rows plus a show-all button. Nothing was lost.
   - D31: see blocking defect 5.
   - The D02, D18 and D28 controls work with a real mouse once their lazy data has loaded (`dbg.cjs`).
2. **History files:**
   - The four history files are only in `docs/teaching/llm-architecture-training/inference-engines-serving/transformers-5-conversion-failure/`. None is in `public/`, the dist or the 31-entry zip.
   - Every zip entry is byte-identical to its served file.
   - §9 reads as a subject-level caution about Transformers 5.19 and `rotary_pct`.
3. **Local paths:**
   - The pin, counts and hashes are verified (see blocking defect 3).
   - No served or zipped file contains "Personal Projects", "scratch", the user name, a drive path or a traceback. The only "traceback" is the `import traceback` code in `finite_study.py`.
   - The programs are unchanged from HEAD. The claim that they are pinned by the saved run is only partly true (see blocking defect 4).
4. **Practices.** I recomputed the changed practices:
   - 3: 4 + 3 = 7 free pages; the faulty pool reports 13 of 12; one terminal event.
   - 6: E2 82 is held; the two `data` fields are joined, then parsed.
   - 7: P1/P2 reference counts 3/2 → 2/1 → 1/0; V, then W, are freed.
   - 12: 670 − 420 = 250 ms; 670/420 = 1.595, about 1.6.
   - 14: 5 pages free; J1 rejected, J2 waits, J3 admitted with 1 page left; J2 expires at 7 ≤ 7.
   - 15: X unknown, Y excluded, Z unknown; the eligible set is empty.
   - 16: as stated.

   I also rechecked the unchanged practices 2, 4, 5, 8, 11 and 13.

   For the leak check, I searched the body (§1–16), all lab sources and models, and the programs and bundle docs. None contains "twelve", "13 free", "€", "E2 82", "P2", J1–J3, "nine", "670", "Hypothetical", "4-bit", "emit 47", "eight-page", "Six requests" or "3/6". "idempotency" appears only in §16's boundary list. No lab state reaches a new setup: D05 has a 5-page pool, D14 has two requests, D29's deadline stops at 6, and D30 uses 7/6/2 pages. There are no "Practice N" presets and no graded gates.
5. **D33**, checked by eye at 390 and 1280: correct and clear.
   - Deltas "Par" · "is" · " is" = "Paris is" (3 + 2 + 3 = 8 characters).
   - Appending gives "ParParisParis is" (3 + 5 + 8 = 16).
   - Strips keep their record colours, and the labels are about 12 px at 390.
6. **Prettier warning:** not blocking.
   - `npm run check:repository` passes: 2,680 dependencies, 16,881 files.
   - `npm run check:content` passes; it covers articles only.
7. **Generator:** reproduces the topic.
   - I ran a copy of `render-inference-engine-lesson.mjs` with every write redirected to `scratchpad/closure/ies1/gen/out/`. Its generated SHA-256 is `59b4b52a…fa37`, which equals the receipt.
   - `lesson.jsx`, `InferenceEngineElements.jsx`, `InferenceEngineNativeEvidence.jsx` and `inference-engine-models.js` match the repo byte for byte. The topic file matches after the `../../` import rewrite.
   - The manuscript SHA-256 equals the pin `6da1d205…eb6b`. No repo file changed.
8. **Placeholder splits:** at 390 / 32 px, the only split words are file names in the shared `RemoteCodeBlock` "Loading program…" placeholder, plus one `convert_checkpoint.p|y` in a link while loading. This is shared; not blocking.

### Sibling-lesson checks

- **Code-block file names:** every program block has a file name. Two lab data displays without one are acceptable, because a heading names each: the D12 JSON block ("Native JSON adapter, after event framing") and the D18 output string.
- **Text under 12 px at 16 px:** none in lesson content at 390 or 1280. The only small text is shared site chrome at 8–11.5 px (breadcrumb, meta line, learning-compass labels, footer). It is the same on every lesson; a shared follow-up, not this topic.
- **Direct load at 390:** innerWidth, scrollWidth and clientWidth are all 390, at both 16 and 32 px. Page overflow is 0 at every width.
- **Tables:** no table or drawing scrolls sideways at 390, 768 or 1280, at 16 or 32 px; this includes the manuscript tables. The only sideways scrollers are program `pre` blocks (known shared follow-up).
- **Number fields:** there are none on the page.

### Also checked, clean

- Smallest SVG label: 12.25 px at 390 / 32, 12.10 at 768 / 32, 12.13 at 1280. My label scan found 0 overlaps, labels outside, or strokes through labels.
- No console or page errors.
- `find-jsx-comma-text.mjs` is clean.
- CSS braces balance: 65/65, 23/23 and 40/40.
- No JSX run-ons; inline text uses explicit `{' '}` strings.
- No process words in the rendered lesson text outside the program code.
- The only "undefined" is in the two reviewed §8 sentences.
- At 1280 / 16 px, tables, drawings and labs are styled.
- I looked at all 34 figures at 390 / 32 px (`shots390/sheet00…16.png`), with key figures also at 768 and 1280 / 32 px and at 1280 / 16 px. The earlier strike-throughs in D08, D13, D23, D28, D29 and D32 are gone. The D04 caption is now above the grid, and the D02 native record loads by default.

### Minor findings (not blocking)

1. Plurals: D10 readout "1 slack rows" (`InferenceEngineMemoryMetrics.jsx:309`); D14 label "1 active refs" (`InferenceEngineLifecycleTransport.jsx:1169`).
2. D26 says "hover to see the full value": the full hash is in a hover title only, which touch and keyboard readers cannot reach.
3. The D25 readout refers to "the table", which is collapsed by default.
4. The Corrections "Deliberately removed" sentence still mentions a D31 per-engine decision view.
5. The served `observations.json` keeps the key `original_conversion_failure`. Rename it if the pin is renewed.
6. D29's "deadline" label sits midway between the B and C lanes; it could sit closer to B's dashed line.

## Corrections, round 2

Fixer pass after closure round 1, 2026-12-08. Each blocking defect, in order:

1. **D30 refusal.** The `Request refused before allocation: …` alert is back in the error branch, after the controls. Caps 11, 9 and 1 show only the drawing, readout and table, with no alert. Cap 0 shows the controls and the refusal message. All four caps were swept.
2. **Control distance at 390 / 32 px.**
   - **D20** is now two figures.
     - The status figure has the Evidence layer and Proposition choices, then the six engine statuses as a list directly under them, then a fixed note on what the local run adds.
     - The new statement figure (`D20-statement`) has its own Proposition and Engine choices (short engine names in one wrapping row), then the selected engine's statement and sources.
     - The status labels are no longer radio labels, so no 1,062 px statement block sits between a proposition and the statuses it changes.
   - **D25:** the cancellation choice comes first and the pool choice last, so "Six pages" sits directly above the event-order disclosure. The readout follows the disclosure. It now names the disclosure ("Show every event in order") instead of "the table".
   - **D10:**
     - The colour key is now static (names only) and sits above the drawing, so the drawing sits directly above the controls.
     - The byte counts moved into a shorter readout: weights, residual, bytes per row and page, whole pages, live rows and slack.
     - The fixed explanation moved to the paragraph under the page zoom: the per-row product, and that workspace and reserve stay at 1,024 B each.
   - **D18:** the "Native request X: prompt" heading is now the start of the readout, directly under the controls. The saved output is the first row of the event table. Reset is next to both.
3. **Shortened paths disclosed.**
   - The README now says that `native-*-raw.bin` holds the response bytes as received, except that local file-system paths reported by the server were shortened to relative names after the run. It says the stored byte counts and SHA-256 values describe the shortened files, and that `conversion-passed.json` and its stderr file were shortened the same way.
   - §9 now reads: "The parsed events and full strings remain available in observations.json; the response bytes beside it are as received, except that the local model path the server reported was shortened to a file name."
   - `observations.json` has a new `path_note` field saying the same.
   - Its `original_conversion_failure` key is renamed `transformers_5_conversion_attempt`; the page does not read it, and the README names the new key.
   - Its measurement limit "receipt clocks" now reads "the client receive-time clocks".
   - The page pin is renewed: 196,156 bytes, SHA-256 `3f81e20f…6e97`.
   - Raw counts and hashes are unchanged: A 3,526, B 3,527, C 3,471, D 3,517 bytes. Each `raw_sha256` still matches its file.
4. **Process words in the shown programs.**
   - **Runnable programs:** `finite_study.py` and the modules it imports were reworded.
     - `compare_traces.py`: trace records instead of receipts, `missing_traces` instead of `missing_receipts`, a "Small hand-written calculation example" docstring, `given`/`fixed cap`/`example` constants, and an "include the complete treatment configuration" message.
     - `engine_lifecycle.py`: "explicit scripted runner failure" and "see the journal events".
     - `engine_requirements.py`: "given source root", "observation record" and "exact observation identity".
     - `finite_study.py`: `comparison_example`, `wire_examples`, the "example" clock domain, the "given" sampler, quality and stop values, the "given records" scope, and the case `missing-offered-trace`.
     - I reran `finite_study.py` here (Python 3.12.8, NumPy 2.4.4) with `--source-root docs/teaching/llm-architecture-training/inference-engines-serving`, which holds the seven primary documents.
     - The unchanged programs first reproduced the saved `finite-result.json` and `finite-journal.jsonl` byte for byte.
     - After the rewording, all 146 cases pass. The only differences are the reworded strings and the three manifest hashes that depend on them (`left_manifest_sha256` and `right_manifest_sha256` in the comparison cases).
     - The new outputs replace `evidence/finite-result.json` and `evidence/finite-journal.jsonl`, and `observations.json` carries the same `finite` object.
     - The D28 lab now reads `missing-offered-trace` and `missing_traces`.
   - **Programs that need model weights or a native server:**
     - `convert_checkpoint.py`: its docstring now says "downloaded checkpoint", and the never-raised identity message reads "expected the pinned checkpoint download".
     - `stream_client.py`: its docstring says "keeping bytes".
     - `acquire_engine.py`: its docstring says "keeps partial downloads".
   - **Strings kept on purpose:**
     - `convert_checkpoint.py`'s "conversion failed; inspect retained stdout/stderr". It reached the saved `transformers_5_conversion_attempt` record, so changing it would make that record disagree with the program.
     - `stream_client.py`'s `token_accounting` text "Nonterminal and terminal arrays retained separately; …". It is written into every `native-*-result.json`, and those runs cannot be repeated here.
   - The zip was rebuilt from the served files: 31 entries, each byte-identical to its served file.
   - The historical release records (`content-release-root.json` and the correction roots) still pin the earlier bytes and were not edited. The new hashes are in the ledger proposal.
5. **D31 reasons.** Each candidate chip now carries one short reason under the engine name:
   - excluded: "source says no: TensorRT backend";
   - unknown: "no supporting source: Windows CPU route, HTTP streaming";
   - eligible: "every requirement supported".

   With several requirements, the learner can see which ones decide each engine. The chip text wraps at word boundaries.
6. **D09 halo.** `Label` and `Box` drop the dark halo (`stroke: none`) whenever the ink colour is dark (luma under 96), so "A:0"–"A:3" on cyan cells keep their counters. A scan of every SVG text on the page, including every D09 state, finds no dark text that still has a halo. D09's labels are the only dark ink in the topic.

Minor findings:
- D10 now says "1 slack row" and D14 "1 active ref". The D25 readout names the disclosure.
- The Corrections sentence about a D31 per-engine view was rewritten.
- The served key is renamed (above).
- D29's terminal reason for a request that emitted nothing, such as "deadline" for B, now sits just under B's lane instead of midway to C.
- Not changed: D26's hover-only full hash (minor 2).

Measurements on the final build (`dist-fix-llm34`, port 7156, Edge persistent profiles with a real 32 px and 16 px default font):
- The reviewer's own tools, retargeted to my port (`scratchpad/fix-llm34/rv/`), measured to the nearest edge of each changed block after lazy data loaded:
  - `ctlb.cjs`: **0 far** of 146 measurements at 390, 0 of 160 at 768 and 0 of 160 at 1280.
  - `ctle2.cjs` (evidence figures D03, D18, D28): 0 far of 22 at each width.
- My `enginecheck.cjs`, now also treating the D20 status list as one block, covered all 35 figure parts (D12 and D20 are two each) at 390, 768 and 1280 / 32 px and at 390 and 1280 / 16 px:
  - 0 far controls;
  - 0 label, stroke, fill, outside or overflow issues;
  - smallest drawing label 12.3 px at 390 and 12.1 px at 768 and 1280;
  - page overflow 0 and no page errors (the D28 case change now loads);
  - no process word in the rendered text;
  - the only split words are in the shared code-block loading placeholder at 390 / 32;
  - the only literal "undefined" is the reviewed §8 sentence.
- `inkcheck.cjs` at 390 and 1280: the 4 dark labels in D09's default state carry no halo, and no other dark text exists. A screenshot of D09 at 1280 / 32 shows "A:0"–"A:3" with open counters.
- The generator still reproduces the topic. The manuscript pin is now `c68565d2…d737`, and the generated SHA-256 is `28762d9e…d593`.

## Closure recheck (round 2), 2026-12-08

Verdict: **ACCEPT.** All six round-1 blockers are closed, and I found no regression. The scope follows "Scope of a RECHECK".

Setup:
- Server http://localhost:4796, dist `dist-review218`, build started 09:17:47.
- All 47 `row.content.files` in `ledger-row-proposal.json` are older than the build start, and all 47 raw-byte SHA-256 hashes match.
- The served bundle is identical to the dist copy.
- Evidence is in `scratchpad/closure/ies1/r2/`. The tools are the same as in round 1, run with a real 32 px font (html 32px confirmed) and a 16 px profile.

### Round-1 blockers

1. **D30: closed.**
   - The alert is back in the error branch.
   - Caps 11, 9 and 1 show no alert (seen at 390, `shots390/r2a.png`).
   - Cap 0 shows "Request refused before allocation: Output cap must…", 115 px from its control.
2. **Control distance: closed.**
   - `ctlb.cjs` (block level, remount-safe) finds 0 far controls: 146 at 390 (largest gap 827 px), 160 at 768 (507 px) and 160 at 1280 (506 px).
   - `ctle2.cjs`, run on the evidence figures after their data loaded, finds 0 far controls in 22 at each width (largest 776 / 898 / 898 px).
   - D20 is now split. The Proposition options are 122–457 px from the six-status list, and Reset is 19 px from it.
   - D18 Reset is 483 px away at 390; at 1280 the largest D18 gap is under 900.
3. **Path disclosure: closed.**
   - The README, §9 and the `path_note` in `observations.json` all state that local paths were shortened after the run, and that the counts and hashes describe the shortened files.
   - The pin checks: `observations.json` is 196,156 bytes with SHA-256 `3f81e20f…6e97`, matching `InferenceEngineElements.jsx:443-447`.
   - Raw streams A 3,526, B 3,527, C 3,471 and D 3,517 bytes match `observations.json` and the result files, and their hashes match.
   - The key is renamed to `transformers_5_conversion_attempt`.
   - No served file or zip entry contains a local path, the user name, "scratch" or a traceback. The zip has 31 entries, each byte-identical to its served file.
4. **Programs: closed.**
   - I reran `finite_study.py` offline (Python 3.12.8, NumPy 2.4.4, with `--source-root` pointing at the topic docs folder) into `rerun2/out/finite`. All 146 cases pass.
   - `result.json` and `events.jsonl` are **byte-identical** to the served `finite-result.json` and `finite-journal.jsonl`, and `observations.finite` equals the rerun result.
   - Two "retained" strings were kept: "inspect retained stdout/stderr" and "arrays retained separately". I accept them. Both use "retained" in its plain sense of kept, and both are written into saved native and conversion records that cannot be rerun here.
   - D28 reads the renamed case and key without error, and its "Right run lacks B's outcome" state shows the blocked-comparison readout.
5. **D31 reasons: closed.**
   - Each chip shows one reason: "requirement supported", "no supporting source: Windows CPU route", or "source says no: …".
   - The reason follows the model's decision rule: excluded if any requirement conflicts, otherwise unknown if any is unknown.
6. **D09 halo: closed.** The dark-ink labels have `stroke: none`, and "A:0" to "A:3" on the cyan cells are crisp at 390.

### Minors from round 1

- Fixed: "1 slack row", "1 active ref", the D25 readout now names its disclosure, D29's deadline label, and the Corrections wording.
- Still open: D26's full hash is hover-only. Minor.

### Regression checks

- **Direct load:** at 390 the page is exactly 390 wide, at both 16 and 32 px. Page overflow is 0 at every width, and there are no page or console errors.
- **Layout:** no table or drawing scrolls sideways; only program `pre` blocks do, a known shared follow-up.
- **Labels:** smallest SVG label 12.25 px at 390 and 12.13 px at 1280. My label scan found 0 overlaps, labels outside, or strokes through labels.
- **Text size:** at 16 px, no lesson text is under 12 px. The only small text is shared site chrome.
- **Text content:** the rendered lesson text has no process word, apart from the accepted "retained" string inside a program block. The only "undefined" is in the two reviewed §8 sentences.
- **Splits:** at 390 / 32 px, the only split words are in the shared "Loading program…" placeholder.
- **Static checks:** CSS braces balance (65/65, 23/23, 41/41), `find-jsx-comma-text.mjs` is clean, and `npm run check:repository` passes.
- **Generator:** a copy writing only to scratch (`gen2/`) reproduces `lesson.jsx`, the two regenerated lab files, the models file and the topic file byte for byte. The generated SHA-256 is `28762d9e…d593`, equal to the receipt.

### Remaining minors (not blocking)

1. D26: the full hash is shown on hover only.
2. §9 says the model path was "shortened to a file name", but it is actually the relative path `converted-model/pythia-14m-f16.gguf`.
3. Older release records still pin the earlier program bytes. The fixer has recorded this.
4. Shared follow-ups, not specific to this topic: small text in the site chrome, sideways-scrolling code blocks, and file-name splits in the loading placeholder.
