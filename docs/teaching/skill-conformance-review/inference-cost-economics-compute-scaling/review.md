# Inference Cost Economics & Compute Scaling — skill-conformance review

Reviewed: 2026-12-07, source as of commit 472a8301 (no working-tree changes to this topic). Reviewer: independent.
Verdict: material improvements

Source identity: `src/learn/data/topics/inference-cost-economics.jsx` is **generated**. `docs/teaching/llm-architecture-training/inference-cost-economics-compute-scaling/runtime-private/generate.mjs` reads `lesson.md` in that folder (sha256 pin `aace6ac0…`, matches the current manuscript) and writes `runtime-private/lesson.jsx`; the topic file is that output with only import paths changed. Learner text is fixed in `lesson.md` plus a re-run and new pin. Figures and labs are hand-written in `src/learn/components/lesson-labs/inference-cost/{CostAccounting,CostPhysical,CostDecisions,CostObserved,CostPrimitives}.jsx` and `inference-cost.css`, with models in `src/learn/data/inference-cost-models.js`. Downloads are in `public/learn/examples/inference-cost/`.

I checked the page rendered on http://localhost:4795 (dist-review201) with a real 32 px default font (Edge profile; html 32px confirmed) at 1280×900, 390×844 and 768×1024. I also checked it at 1280 with 16 px: tables, drawings and controls are styled, and the 14 scrollers there are code blocks, the §14 table and the D03/D10 grids. The labs are `section.cost-figure` inside `.cost-resettable`; every sweep used that selector, so all 31 labs were included. D28 and D29 load saved JSON, and I measured them only after it had loaded. Scratch: `scratchpad/review/b201/ic/`. `find-jsx-comma-text.mjs` is clean on the topic file and all five lab files. CSS braces are balanced (`inference-cost.css` 164/164, `lesson-flow.css` 31/31). No console or page errors appeared at any width.

## Material findings

1. [E] **Wide drawings cut off content even at 1280 with 32 px text.** `inference-cost.css:456` `.cost-chart {min-width:36em}` (35em at the narrow breakpoint, :649) makes every SVG 1,152 px wide inside a 760 px column. `.cost-lattice-row {min-width:28em}` (:540), `.cost-table td {min-width:8em}` (:605) and `.cost-surface-table td {min-width:10em}` (:723) do the same for the lattice and tables. The cap report lists 23 sideways scrollers at 1280 and 41 at 390.
   - D12 schedule: at 1280 only the compute bar "0–32 ms" is visible. The collective interval "32–35 ms", the arrows and the "Join → next stage / ready at 35 ms" box are off-screen, so the drawing that the serial-versus-overlap question depends on is empty (`d12-schedule-cut-1280.png`). At 390 only the left edge of the compute bar shows.
   - D21: the "expiry 420s" and "expiry 540s" labels and the ends of B's and C's available intervals are cut (`d21-expiry-cut-1280.png`).
   - D11: the flat arithmetic roof, which is the defining part of a roofline, is cut at the right edge, along with the x-axis maximum label.
   - D16 and D18: the stair chart ends at about 360k, so the third slot, its stair and the "540k" label are off-screen.
   - D25 at 390: only the x=0 column of the lattice is visible, so the optimum (2,0) that the readout names cannot be seen without scrolling sideways (`d25-lattice-390.png`).
   - D15 table (964 px at 1280) and the §14 saved-step table (1,792 px at 1280) also scroll.
   - D03: the last causal-grid column is cut at 1280.
   - Fix: drop the em `min-width`s, give the SVGs `width:100%` with labels of at least 12 px, and recompose the schedule and stair charts for narrow columns (for example, stack the compute and collective lanes vertically).
2. [D] **Practice answers can be reached in labs and are printed in the body.**
   - Practice 2 (80 uncached, 600 read, 200 five-minute, 100 one-hour, 60 output): D02 accepts exactly these five counts at the same Sonnet rates and prints "Total $0.0017200" (probe confirmed).
   - Practice 12 (40,000 usable per slot, demand 90,000, one failure): in D17, Usable fraction 0.4 × the fixed 100,000 nominal gives 40,000 per replica, and Demand 90,000 is reachable. The lab prints "3 survivors × 40,000 usable tasks = 120,000: satisfies demand. Required total slots for one failure: 4" (probe confirmed). That is the whole solution.
   - Practice 4 (first attempt 0.7, retry 0.5): D23 at 0.7/0.5 prints "success probability 0.85" and $0.0152941 per success. Only the $0.01 attempt cost differs from the $0.02 in the task.
   - Practice 16 (Alice-2 step 2): the §14 table already gives query 1, cached 18, "None" and 110,592 logical KV bytes for step 2. The prose says "All four requests have these same dimensions", and practice 16's own hint gives the shape `[1,4,18,32]`. In D28, Saved request Alice-2 plus Final inspection prints "Cache total: 110,592 logical / 110,592 unique backing bytes".
   - Fix: use D02 rates or counts the lab cannot reach (for example, ask for a 1-hour-only mix at other rates). Fix D17's nominal capacity in the task (for example 50,000 usable at 120,000 demand), or remove the Usable fraction control. Change practice 4's probabilities to values the 0.1 step cannot reach (0.75/0.45). Rewrite practice 16 to target a tensor the page does not total, for example "sum the K/V bytes of Alice-3 after a hypothetical third decode (19 positions)", or the logits of step 0.
3. [D] **Shown and downloadable programmes compute and store every practice answer.**
   - `practice_answers.py` is displayed in full as "Complete visible program" at the end of §17 and is in the zip and FILES/README. Its `answers()` hard-codes each task's inputs (tasks 1–16, for example `request_bill({… "uncached_input": 1500, "output": 120}, … "3", "12")` and `failure_headroom_slots(90000, 40000, 1)`) and prints the results.
   - §17 opens with "Use the complete `practice_answers.py` to compare changed inputs with the calculations below". The README tells learners to run it, and §14 shows `python practice_answers.py --native-report …`.
   - `finite-observations.json`, a learner download, stores the practice rows under `stages.practice_answers.rows` (task 1 "0.00594", task 2 "0.00172", the task 3 hit pattern and total "0.00654", and so on).
   - Fix: remove `practice_answers.py` and the `practice_answers` stage from the learner bundle and page. If a self-check is wanted, ship a checker that takes the learner's numbers and reports only right/wrong.
4. [E] **Literal undefined, Infinity and None in readouts and tables.** `CostPrimitives.jsx:3,6` render `null` as the string `undefined`. Probe at 390:
   - D13 Delivered fraction 0 gives "Hardware expense per million output tokens: undefined."
   - D16 Tasks 0 gives "average undefined per task".
   - D23 first and retry success 0 give "expense per success undefined".
   - D31 "Both zero" gives "= undefined per output token. Unweighted mean of request ratios: undefined."
   - D11 Usable TFLOP/s 0 (or TB/s 0) gives "Calculation refused: Usable TFLOP/s must be between 5e-324 and Infinity."
   - The §14 body table prints `None` in the "Selected output ID" cell of step 2.
   - Fix: print "—" or "no denominator (0 delivered tokens)" for `null`, word the refusal as "must be greater than 0", and put "— (inspection only)" in the table cell. The prose "the ratio is undefined" in §2 is a correct mathematical statement and can stay.
5. [C/E] **Control distance at 390 with 32 px text** (measured after saved data loaded, remount-safe, every changed element including readouts, strips, tables, bars and captions; `control-distance-390.json`). 115 of 167 operating controls are more than one 844 px viewport from an element they change, in 29 of 31 labs. Worst cases:
   - D03 Work shape: 5,740 px.
   - D21 Lifetime: 4,431 px. D07 Concurrent requests: 4,409 px. D10: 3,771 px. D06 Lengths: 3,750 px. D30 Declared input range: 3,533 px. D28 resident tensor select: 3,271 px. D05 Reset: 3,227 px. D12 tiles: 3,209 px.
   - D01 Exact saved input: 2,669 px. D29 saved request: 2,557 px. D20 Cache: 2,547 px. D04 Devices: 2,269 px.
   - D26 1,847, D22 1,893, D27 1,715, D17 1,707, D31 1,731, D16 1,677, D18 1,608, D09 1,603, D02 1,600, D11 2,480, D25 1,424, D23 1,382, D14 1,317, D08 1,227, D24 1,135 and D19 1,030 px.
   - Only D13 and D15 keep every changed element within a screen.
   - Fix: move each lab's controls directly under the one drawing they change. Split multi-part labs (D06 slabs plus readout plus note; D10 two branches plus private caches; D12 lanes plus shards plus matrices plus schedule; D28 tensor plus K/V plus bars) into separate small labs, and place the "Reset scenario" button with the controls rather than below the note.
6. [B] **Process and revision words in learner text, lab labels and downloads.**
   - **supplied** (25): §1 "Follow the supplied Alice excerpt", "The supplied `usage.jsonl` rows"; §2 "newly supplied output tokens"; D15 note "no rate is supplied"; D17 note "the supplied usable fraction"; §9 "under the supplied assumptions"; §10 "The supplied documentation example"; §12 "the supplied cheap-route capacity"; §13 "with supplied capacities"; §14 "file identities are supplied", "the supplied selection records"; §15 "from supplied assumptions", "supplied one-slot region", "supplied range"; §16 "supplied feasible choices"; practices 1, 3, 4, 12 and 14 solutions; Technical references "The supplied files/report"; `request_ledger.py` docstring "conditional probability is supplied"; `allocation_solver.py` error "violates the supplied constraints".
   - **retained/retains** (run sense): D10 control "Retained positions" and the label "Retained position →"; D27 title "Ordinary solver arrays and retained results", readouts "Retained SciPy status 0/2", "Retained continuous relaxation", note "These values are retained ordinary SciPy results"; D29 bar "Retained cache logical bytes", note "Read-only retained trace … original parameter digest unchanged"; §14 "The retained run used CPU float32", "The retained campaign completed exactly twelve forwards", "Select any retained request", "Read the retained native observations"; practice 16 "Open the retained Alice-2 step 2 record", "In this retained run".
   - **recorded**: D01 note "Output IDs appear in the later recorded model trace"; D28 control "Recorded step"; D31 card text "Outcome: recorded success"; §14 "the recorded resident parameter-plus-buffer tensors".
   - **fixture**: D01 select options "Unicode fixture" and "Empty fixture"; §1 "this fixture's explicit no-added-special-tokens convention"; §5 "The fixture's lower bound is 20 ms"; §6 "The fixture gives 129,600,000 output tokens".
   - **original**: §14 "The original complete excerpts"; D29 "original parameter digest". The domain uses "original task" (§11, §16, practice 4) are fine.
   - **preserved**: D06 note "the preserved equal-length controls".
   - Bundle README: "Exact retained CPU report", "first sixteen token IDs, recorded in `native-prompts.json`. The original text and its provenance are supplied", "Do not delete failed evidence to replay an unfavorable run", "Read the retained observations", and the file-map row "`finite-observations.json` | Original local accounting, NumPy, SciPy and changed-practice output rows with receipt hashes".
   - FILES.md: "`native-observations.json` is the exact retained CPU report; `finite-observations.json` copies … rows with their original receipt hashes", "Task 16 can read the retained report".
   - `finite-observations.json` header: `"classification": "Exact outputs of the prescribed local examples"`, with per-stage `source_sha256` receipts. This is a history-only file in the bundle.
   - Fix: describe the subject, for example "the saved CPU run", "the Unicode example", "this lower bound", "these declared counts", "D27: SciPy results for the same arrays", "Cache bytes after this forward". Drop `finite-observations.json`, or keep only the non-practice stages without receipts.
7. [E] **Mid-token splits at 390.** `.cost-flow` text and code use `overflow-wrap:anywhere`.
   - Inline code: §6 `hardware_per_million|()`; §9 `feasible_crossovers(|)` (twice); §10 `client.messages.crea|te()`; §12 `enumerate_allocation|s()`; §14 revision `cf967c0a9a04383db6f7|b1108d86…`, `native_model_account|ing.py`; Code index `native_model_accounting|.py`.
   - Lab labels: D07 "occupant|s"; D11 "Arithmeti|c"; D22 `cache_read_input_to|kens:`, `cache_creation_inpu|t_tokens:`, `ephemeral_5m_inpu|t_tokens:`, `ephemeral_1h_inpu|t_tokens:`; D28 `gpt_neox.embed_i|n.weight`, "paramete|r", "Parameter|s"; D29 `gpt_neox.layers.0.att|ention.query_key_value` (`…query_key_val|ue` at 768); D30 "alternativ|e" (twice).
   - Decimals and formulas: §11 `$0.01+0.2($0.01)=$0.0|12.`, `…(0.02|)=$0.652.`.
   - Slash compounds: §16 table "rate/currency|/date", "model/reques|t", "weight/buffer|/KV/workspace" (split "works|pace" at 768 and 1280 too), "queue/respon|se", "flagged/unfla|gged"; Further learning "allocation/implementa|tion"; Readiness "parameter/KV/worksp|ace".
   - Practice solutions: 1 JSONL record `{"request_id":"pra|ctice-1",…`; 10 `80×0.4×3600=115,20|0`; 11 `900/(0.015−0.003)=7|5,000,`; 14 `(90+10(0.5))/100=0.9|5,` and `…=|$0.38.`; 15 `0.03/110≈$0.0002727|27`, `(0.01/10+0.02/100)/2|=$0.0006.`; 16 `practice_answers.p|y`. At 1280, practice 9 splits `$4(12)|(3.50)=$168.`.
   - Fix: let inline code break only after `.`, `_`, `(` or `/`; keep words and numbers unbreakable; set the formulas as display math or with spaces around operators.
8. [E] **Select options clipped inside their box.** At 390, D28 "Actual named resident tensor" has 314 px available, and options run to 731 px (`gpt_neox.layers.0.post_attention_layernorm.weight`; even `gpt_neox.embed_in.weight` is 385). D29 "Actual Linear call" options are 514–663 px. Both still clip at 768 (655 px available), and D29 also clips at 1280. No number fields clip. Fix: show the layer and module on two lines (a layer select plus a module select), or shorten the labels to `L0 attention.query_key_value`.

## Diagram and illustration gaps

1. Prefill versus decode work beside the bill (§2, D03). The manuscript marker promises "prefill token rows and sequential decode rows beside distinct work and billing ledgers". The figure draws only the prompt's causal grid (no axis indices; the last column is cut) and a text list ("output 1 ↓ supplied as one query, attend to 17 retained positions"), and no ledgers. Proposed drawing: continue the same query×key grid downward with one decode row per output (row 16 reads keys 0–16, row 17 reads 0–17) in the output colour. On the right, a work column counts "16 prefill rows + 1 decode row" and a billing column counts "16 input tokens × $2/M, 2 output tokens × $10/M". Switching to short-input/long-output should make the grid tall and thin with many single decode rows, while the bill columns change differently.
2. Retry and routing trees (§11, D23/D24). Both are currently nested bordered text boxes ("Success mass 0.8 terminal cost $0.01"). Proposed drawing: a drawn probability tree with edges labelled .8, .2, .8 and .2, leaf widths proportional to mass, and each leaf tagged with its cumulative spend ($0.01 or $0.02). For D24, show the 82/18 split, then flagged and unflagged edges with 10%/80%, then strong-route outcomes, so that 73.8 + 21.47 is read off the leaves.

## Minor findings

1. D16 and D18 stair charts: the x-axis label "0k" and the y-axis label "0" overlap at the origin at every width (cap and labelcheck `text-text 0k|0`).
2. D18 with a large metered rate prints y-axis labels such as "270,000,000,000" outside the SVG. The Metered USD / task, Tasks, Demand and Aggregate output tokens/s fields have no maximum.
3. D08 shows "Expert 46B resident parameters" in the accessible name because the `<br/>` runs "Expert 4" into "6B". Add a separator.
4. D13 and D14 "equation chain" boxes ("Device A 720 h × $4.29 + Device B …") are sentences in boxes. They are acceptable as readouts but are not drawings.
5. Display equations scroll at 1280 with 32 px text (the §10 mixed-TTL equation is 1,192 px wide). They are labelled scrollers, so this is acceptable, but breaking at `+` would be better.

## Verified clean

- Recomputed with Python -B (`scratchpad/review/b201/ic/recompute.py`):
  - §1: $0.004/$0.010/$0.002. §2: $6,177.60 / $686.40. §3: 2,147,483,648 B; B_max 14; 7,516,192,768 / 8,053,063,680; 18,147,483,648.
  - §4: Y; 48 FLOPs / 52 B; 192 / 136. §5: 20 ms; 32 ms / 22 ms. §6: 129,600,000 tokens; $47.666…; $11.9166….
  - §7: 45 ms, 22.22/s. §8: $1,520 / $1,560 / $2,760.002; 4 replicas. §9: 150,000; $2,800 vs $2,000.
  - §10: $0.00445 / $0.00229 / $0.00903 / $0.012 / $0.01335 / $0.0058 / $0.01038; threshold 0.263; $0.010076.
  - §11: $0.012, 0.96, $0.0125; 0.88 → $0.013636; 22.6, 73.8, 21.47, 95.27, $0.652, $0.0068437.
  - §12: optimum (2,0) cost 14; $0.24 / $0.06. §14: 56,270,848 / 56,270,880; 98,304 / 104,448 / 110,592; 3,219,456 / 201,216.
  - §15: $1,240–$1,720 bands; $0.00010625 / $0.00015.
  - All 16 practice solutions.
- Practices 1, 3, 5, 6, 7, 8, 9, 10, 11, 13, 14 and 15 cannot be reproduced by any combination of lab controls. D02 rates are fixed at 2/10. D20 suffix and output are fixed at 100/200. D07 weights and workspace are fixed. D06 layers are fixed at 32. D09 matrices are fixed. D11 work items are fixed. D04/D13 rate $4.29 and 720 h are fixed. D18 fixed expense and variable rate are fixed. D25 coefficients are fixed. D26 has 20 easy tasks. D31 groups are fixed.
- Blueprint coverage: token and request units, disjoint ledger, reservation horizon, weight/KV/device fit, MoE resident versus active, FLOP/traffic counts, roofline bound, parallelism/communication, delivered-work denominator, attribution, workload-dependent rates, stairs, failure headroom, feasible crossovers, marginal versus average, prefix write/read economics and TTL, retry/routing per success, integer allocation with SciPy `milp`, a real checkpoint inspection, sensitivity, aggregation. Every part has scratch and library routes and hints plus solutions.
- No raw TeX, `_` or `^` in rendered text. The raw-scan hits are KaTeX MathML annotations and currency `$…$` spans that render as text.
- No page-level overflow at 390, 768 or 1280. No console errors.

## Corrections

Fixer pass, 2026-12-07. Generator route: before editing, `runtime-private/generate.mjs` run on the unchanged manuscript (into a scratch copy) followed by the folder's own `format.cjs` formatting step and the import-path rewrite reproduced `src/learn/data/topics/inference-cost-economics.jsx` byte for byte. All prose fixes were therefore made in `lesson.md`; the pin in `generate.mjs` was updated and the topic file regenerated the same way (generate, format, path rewrite), and `runtime-private/lesson.jsx` and `generation.json` were refreshed. The generator template itself changed in four places: the bottom "Reset scenario" button was removed from `Resettable` (each lab now renders its reset inside its own controls through `ResetScope`), inline code gets break opportunities only after `.`, `_`, `/`, `,`, `:` and `(` (`<Brk>`), prose and table strings with letter/letter slash compounds get `<wbr>` after each slash, and `finite-observations.json` left the download list. Labs, drawings and CSS are hand-edited in `src/learn/components/lesson-labs/inference-cost/` and `src/learn/data/inference-cost-models.js`.

### Material findings

1. **Wide drawings cut off.** Every `min-width` on charts, lattice rows and table cells is gone; `.cost-chart-scroll` wrappers are gone. Every SVG is now a 360-unit-wide composition with 13-unit text drawn for the column (`width:100%`, `max-width:34em`), with a dark halo on all drawing text. Smallest drawing label measured 12.6 CSS px at 390 px with a 32 px default font (all states shown by default; see evidence). Recomposed: D11 roofline (single "0" at the origin, crossover label clamped clear of it, "arithmetic roof" label), D12 schedule (compute and collective lanes stacked over one 0–40 ms axis, join box below, arrows routed clear of tick labels), D16/D18 stair chart (single origin "0", tick labels on whole slots, `k`/`M` suffixes), D21 timeline, D25 lattice (at narrow widths the row/column label cells are replaced by an "x → across, y ↑ up" hint because every cell already names (x,y)), D15/D30 tables (fixed layout, compact cells, no `nowrap`). No lab element overflows its section at 390/768/1280 and no lab contains a horizontal scroller.
2. **Practice answers reachable in labs or printed.**
   - Practice 2 now uses declared rates 3 / 0.30 / 3.75 / 6 / 15 USD per million tokens (D02 has fixed 2 / 2.5 / 4 / 0.1 / 10). New answer $0.00267 (contributions $0.00024, $0.00018, $0.00075, $0.00060, $0.00090; double-charging the 300 at 3.75 adds $0.001125).
   - Practice 12 now has 130,000 usable tasks per slot and demand 300,000: 4 slots, 390,000 after a failure, 260,000 with three slots. D17's usable supply is at most 100,000 per replica (fixed nominal × fraction ≤ 1), so no lab state reproduces it.
   - Practice 4 now uses 0.75 / 0.45 at $0.02: expense $0.025, success 0.8625, $0.0289855 per success. D23's two probabilities are now sliders whose only reachable values are multiples of 0.1, and its attempt cost stays $0.01.
   - Practice 16 is rewritten: a hypothetical 19-position Alice-3 cache, 2,432 elements and 9,728 bytes per tensor, 116,736 bytes over twelve tensors, 6,144 bytes per added position. No table, drawing or lab prints 116,736; the KV labs compute 16,384·h·P bytes and 116,736 is not a multiple of 16,384.
   - `leak-check.py` (this folder) recomputes the four changed practices exactly, asserts the lab constants/ranges that make them unreachable, and scans a rendered-text dump for the answer strings. All other practices were re-checked against every lab's fixed values and control ranges (reviewer's list still holds; D02's rate change was not needed because practice 1 uses 3/12).
3. **Programmes that compute practice answers.** `practice_answers.py` is removed from the page (its "Complete visible program" block), the §14 command list, the §17 introduction, the README, FILES.md and the zip. `finite-observations.json` (history-only: stored practice rows and receipt hashes, read by no page, programme or saved result) is removed from the download list, FILES.md, README and zip. The zip was rebuilt with the same member order, compression and attributes; unchanged members keep their original timestamps and every member is byte-identical to its served file. No practice needed a replacement check inside its solution.
4. **Literal undefined / Infinity / None.** `n()`/`money()` print "—" for missing values, and each lab words the missing denominator: D13 "— (no delivered output tokens, so no denominator)", D16 "— (no tasks, so no per-task average)", D23 "— (no successes, so no per-success ratio)", D31 "over 0 output tokens: no per-token ratio and no mean of request ratios", D24 likewise. Range errors now read "must be greater than 0 and at most 10,000" etc. (D11 rates are capped at 10,000 TFLOP/s and 100 TB/s, D18 metered rate at $0.05, D17/D18 demand/tasks at 1,000,000, D13 rate at 100,000). The §14 table cell is "— (inspection only)". The §2 sentence "the ratio is undefined" is unchanged, as the review allowed.
5. **Control distance at 390 / 32 px.** Every lab now reads drawing → controls (with its reset button) → readout → note/table, and drawings were made compact (see 1). Split labs: D12 is now two figures with independent state and resets (lanes/tiles/shards/matrices; dependency schedule), D28 is two figures (resident tensors; cache tensors) and D29 is two figures (saved request and forward steps; counted Linear calls, which have identical shapes across the four requests and get their own forward choice). Where a lab drives several elements, the controls sit between them (D07: strip, controls, bars; D11: roofline, controls, bars; D12: lanes, control, tile buttons, readout, matrices; D29: request select, readout, step buttons, query IDs, bars), and each lab's reset button is the first item of its controls. D07's per-request legend (up to 32 entries) is now one aggregated legend; D04's per-device legends became one caption; D16/D17/D19 replica boxes are one-line chips; D20 and D21 no longer stack three tall request boxes (D20 is a drawn ancestry tree with per-request token bars; D21 is the timeline with a per-request readout). Narrow-container controls use 0.75 em text and two number fields per row. Every reduced font size has a 12 px floor (`max(12px, …em)`), checked at 390 and 1280 with the normal 16 px font as well as 32 px; range inputs use `width:min(12em,100%)`. Result: see "Evidence". D12's batch sentence moved from the readout to a caption under the lanes, so the readout depends only on the selected tile.
6. **Process words.** Manuscript: all 25 "supplied" uses, run-sense "retained/retains/retain", "recorded", "fixture", "original" (§14) and "preserved/preserves" were reworded (e.g. "the saved run", "this work item's lower bound", "declared assumptions", "the unflagged branch", "the Unicode example"). "original task" (§11, §16, practice 4) stays as the domain term. Labs: "Unicode example"/"Empty text" options, "Saved input", "Step", "Cached positions", "SciPy status 0", "Solver arrays and saved SciPy results", "Cache logical bytes after this forward", "Saved run: … parameter digests before and after match", "Outcome: success", "writes prefix". Bundle: README and FILES.md rewritten for learners (no "retained/original/supplied/receipt"). `request_ledger.py` docstring ("an explicit input") and `allocation_solver.py` error string ("violates the stated constraints") were changed: an AST comparison confirms only string constants changed, and both programmes' stdout is byte-identical before and after on a local run (Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2). Left unchanged on purpose: `acquire_model.py`'s error text "retained for inspection" (shared hash-checked utility from the KV Cache lesson, describes the file itself), `alice-provenance.json` ("recorded native experiment", shared and hash-pinned with the prerequisite), the data key `tokenizer_only_fixtures` in `native-prompts.json` (hash-pinned; never shown as text), and the library tensor name `gpt_neox.rotary_emb.original_inv_freq` (a real module name).
7. **Mid-token splits.** `.cost-lesson` now uses `overflow-wrap: break-word` instead of `anywhere`, and inline code uses `normal`; break points come from `<Brk>` (code) and `<wbr>` after slashes. The commit hash in §14 is shortened to its first eight characters with the full hash named in `model-source-report.json`. Formulas in §11 and practices 9, 10, 11, 14 and 15 now have spaces around operators (and practice 9/§11 were reworded so the generator keeps the currency as prose). Lab labels: bar rows now put label and value on one line above the track; D22 keys and D28/D29 tensor names break after `.`/`_`; D26 says "per task".
8. **Clipped select options.** D28 now picks a tensor with "Model part" (Embedding, Layer 0–5, Final norm, Rotary buffers, Output head) plus "Tensor" (LN1/LN2/QKV/Attn out/MLP up/MLP down weight or bias), with the full name drawn above; D29 picks a Linear call with "Linear call: block" plus "Projection". The text scan reports 0 clipped select options at 390.

9. **Code block file names** (closure check). The four fenced blocks in the manuscript now render with learner-facing names (`run-request-ledger.sh`, `paid_usage_request.py`, `run-allocation-solver.sh`, `checkpoint-setup.sh`) through the generator, instead of `<topic>-example-NN` names.

10. **Local paths in served files** (closure check). `native-observations.json` stored the model's `_name_or_path` as an absolute path on the authoring machine; it now reads `"pythia-14m"`. No other value changed (the file still parses and every tensor/count row is identical). FILES.md and the zip were rebuilt with the new hash; no page or programme pins this file's hash. The topic's public folder and every zip member contain no "Personal Projects" string; the remaining "scratch" hits are the subject word in `work_and_memory.py`/`allocation_solver.py` (`matmul_scratch`, the from-scratch enumeration) and the README's description of them.

### Diagram gaps

1. **D03** is now a drawn causal grid: prefill query rows (blue) and one decode row per later forward (rose) continue the same query×key grid with index labels, followed by a work ledger in time order (one wide prefill block, then one small block per decode forward) and a billing bar on one dollar scale with the input/output arithmetic. Switching to short-input/long-output makes the grid tall and the work ledger a run of single decode blocks while the bill changes differently.
2. **D23/D24** are drawn probability trees. D23: root, success/failure edges labelled with their probabilities, a conditional retry split, leaf boxes with mass and cumulative spend, and a bottom bar of leaf masses on one scale. D24: 100 cheap answers → 82 correct / 18 wrong → keep/flag cohorts with percentages → strong route 22.6 (+$0.452) → 95% / 5% leaves, with a final outcome bar so 73.8 + 21.47 reads off the leaves.

### Minor findings

1. D16/D18 origin: one "0" label only.
2. D18 y labels: inputs are capped (metered ≤ $0.05, tasks ≤ 1,000,000), so the largest label is "50,000" inside the SVG.
3. D08: each expert button has an explicit accessible name ("Expert 4: 6B resident parameters, device B").
4. D13/D14 equation chains: kept as readout-style boxes (acceptable per review).
5. Display equations still scroll in labelled regions at 1280/32 px; not changed (acceptable per review).

### Content removed on purpose

- Practice 16's old text (it asked for a value the §14 table already printed) and the `practice_answers.py` references.
- D03's text list "output 1 ↓ supplied as one query …" (replaced by the drawn decode rows).
- D10's numbered history cells (replaced by drawn per-position K/V cells; the caption states the position range).
- D21's duplicated prefix-group boxes (the same ancestry is drawn in D20; D21's readout lists each request's hit/miss, window and cost).
- D28/D29's "query heads", "nominal" and caption wording was shortened; every number shown before is still shown.

### Evidence

Build `dist-fix-llm32` served on port 7154; Edge persistent profiles with 32 px and 16 px default fonts (html font size confirmed). Tools are the reviewer's (`review/b201/tools`, port changed) plus small probes in `scratchpad/fix-llm32/tools/`.
- Control distance (remount-safe `ctrlrm.cjs`, every changed element, final build): 231 controls at each width; 0 beyond one screen at 390 (max gap 840 px of 844), 768 (max 789 of 1024, previous build) and 1280 (max 833 of 900). Start of this pass: 115 of 167 controls beyond one screen at 390. Results: `fix-evidence/control-distance-{390,768,1280}.json`.
- Smallest drawing label: 12.6 CSS px at 390/32 px; 25 px at 768/32; 27.4 px at 1280/32; ≥ 12.6 px at 390/16. No lab element overflows its section and no lab has a horizontal scroller at 390/768/1280 (32 px) or 390/1280 (16 px); document width equals the viewport at every width on a direct load.
- Text scan: 0 mid-word splits at 390/768/1280 (32 px) and 390/1280 (16 px); 0 clipped select options; 0 clipped number fields. The only remaining break is `native_model_accounting|.py` at a dot in the shared "Code & supporting files" index (shared component's `overflow-wrap:anywhere`, not a topic file). Remaining process-word hits are subject words: "projection"/"inspection" (scanner false positives), "original task" (domain term) and "retained for inspection" inside the displayed `acquire_model.py` (shared, hash-pinned utility code).
- Label/stroke check (`labelcheck16.cjs`, all states): 0 issues at 390 and 1280.
- Leak check: `leak-check.py` passes and finds 0 practice answers in the rendered page text with solutions removed (body, readouts, drawing labels, default lab states).
- `find-jsx-comma-text.mjs`: clean on the topic file and all five lab files. No page or console errors at any width.

## Closure (round 1, 2026-12-08)

Verdict: **not accepted: one material item still open** (the §14 table, with the §16 table at 390, still scrolls sideways). Everything else listed in the review and the Corrections is closed or has an acceptable recorded reason.

Build and sources: http://localhost:4795 serves `dist-review214` (build started 02:54:42 and finished 02:56:05). All 28 files in `ledger-row-proposal.json` `row.content.files` are older than the build start. The newest is `CostPhysical.jsx` at 02:31:06. I recomputed every raw-byte SHA-256 and all 28 match. The served `learn/examples/inference-cost/` folder is byte-identical to `public/`. Scratch: `scratchpad/closure/iccs/`.

### Blocking (material)

1. **§14 saved-step table, and the §16 summary table at 390, still scroll sideways.** This was part of material finding 1 ("the §14 saved-step table … also scroll"). The Corrections fixed D15/D30 only.
   - §14 (`.cost-table-scroll` "14. Inspect the real model…", seven columns): it is 1,311 px wide in a 350 px region at 390, a 691 px region at 768 and a 760 px region at 1280, all with the 32 px font. At 390 with the 16 px font it is 655 px in 350.
   - §16 Summary: 416 px in 350 at 390 with the 32 px font.
   - Required fix: at narrow container widths, make the §14 table a stacked per-step list (one block per saved step with "column: value" lines) or split it into two narrower tables. Let the §16 cells wrap so that neither scrolls at 390/768/1280 with 32 px. The 768 and 1280 results show that a stacked layout is needed at those widths as well.

### Items the fixer left for judgement

1. **Control distance**, measured with a remount-safe gap tool (`ctrlrm.cjs`, which operates every control and re-finds it by figure and control index after saved data loads, port 4795, real 32 px font). I checked all 231 controls at each width, and none is a screen or more away.
   - 390: max 840 of 844 (D09 "Eight rows" to the X label). 768: max 789 of 1024. 1280: max 833 of 900 (D16 "One task beyond").
   - 79 controls reported no change because they were already selected or at a default. I drove the doubtful ones with real input (`nochange.cjs`): D06 Positions/Requests (656/26 px), D17 replica failure buttons, D28 Model part (606 px), D29-linear Forward 2 (341 px). All are inside one screen. No control was lost after a remount. Results: `ctrl-{390,768,1280}.json/.log`, `nochange-390.log`.
   - The 840 px margin is thin but passes the rule.
   - D12, D28 and D29 as two figures each read well. Each half has its own reset, its own controls, its readout under the drawing it changes and a caption that names its part. D12 is "lanes/tiles/matrices" then "dependency schedule". D28 is "resident tensors" then "cache tensors". D29 is "saved request and forward steps" then "Linear calls". The D28-cache and D29 "Saved request" selects are independent, which is correct for separate labs.
2. `native_model_accounting|.py` in the shared "Code & supporting files" index is the only split the text scan found at 390 (`ts-390.log`), and it is a shared component. It is a shared follow-up and does not block.
3. **Pin claims hold.**
   - `acquire_model.py` (e192f6fc…) is hash-pinned in other lessons' manifests (continuous-batching, prefix-caching, p-tuning, rl-reasoning, speculative-decoding, SFT, llm-distillation).
   - `alice-provenance.json` (58047ab6…) is pinned in `kv-cache-memory-management/observations.json`, `kv-cache/study-protocol.json`/`study-results.json`, decoding-strategies, prefix-caching and others.
   - "retained for inspection" is an error string about a mismatched temporary download, and "recorded native experiment" is metadata inside JSON. Both are acceptable as left.
4. **The generator reproduces the topic.** I copied `generate.mjs`, changed only the renderer import to an absolute URL and pointed `topic` at the real folder, then ran it in scratch with the folder's `format.cjs`. The pin assertion `26a0be90…` passed against `lesson.md`. The output `lesson.jsx` and `generation.json` are byte-identical to `runtime-private/`. After the import-path rewrite, the only difference from `src/learn/data/topics/inference-cost-economics.jsx` was my own sed's quote change on the React import line. Output: `gen/`.
5. **New and redrawn drawings**, looked at in `shots2-390/`, `shots2-768/` and `shots-1280-32/` (32 px font, sticky site chrome hidden), plus `shots-1280-16/`. The montages are `n390-*.png`, `n768.png` and `m1280-*.png`. D03, D23, D24, D11, D12, D12-schedule, D16, D18, D21, D25, D15 and D30 are correct against the maths:
   - D03: 17×17 causal grid with one decode row reading keys 0–16, and billing $0.000052.
   - D23/D24 trees: 0.8/0.16/0.04; 73.8, 8.2, 14.4, 3.6, 22.6, 21.47 and 1.13, with $0.652.
   - D11: bend at 100 FLOP/byte; point at (20, 20).
   - D12: compute ends at 32 ms, collective runs 32–35 ms, join at 35 ms.
   - D16/D18: top 4,680, crossings 150k/300k/450k.
   - D21: expiries 300/420/540.
   - D25: every (x,y) gives supply 4x+2y and cost 7x+4y, and the hatching is correct.
   - D30: bands $1,240–$1,640 and $1,320–$1,720.
   - The label/stroke check (`labelcheck16.cjs`, every lab state) found 0 issues at 390 and 1280. Lab text scales cleanly between widths, with no clipping and no lab element outside its section. At 390 with the 32 px font the drawing labels sit near the 12 px floor (smallest measured ≥ 12), which is far smaller than the 32 px prose. That meets the rule.
6. **Practices.**
   - No served or zipped file contains "practice". `practice_answers.py` and `finite-observations.json` are absent from `public/`, the zip and FILES.md.
   - Reruns of `request_ledger.py`, `allocation_solver.py`, `work_and_memory.py`, `capacity_cost.py` and `cache_accounting.py` print only body values (0.00445/0.00229/0.01074; 0.012/0.96/0.0125; 22.6/73.8/95.27/0.652; (2,0)/14, infeasible 13, 1.75; 48/52; 2 GiB/14; 6,177.60/686.40; 47.67/11.92; 1,520/1,560/2,760.002; crossings; `one_failure_slots` 4 for 150,000/100,000/0.7; 0.010076; 0.00903/0.01335/0.01038; 0.263).
   - Recomputed answers:
     - P2: 0.00024 + 0.00018 + 0.00075 + 0.00060 + 0.00090 = $0.00267, and double charging adds $0.001125.
     - P4: $0.025, 0.8625, $0.0289855.
     - P12: ⌈300,000/130,000⌉ + 1 = 4; 390,000 with three survivors; 260,000 with two.
     - P16: 2,432 elements; 9,728 B per tensor; 116,736 B; 6,144 B per position.
   - Leak checks:
     - D23: a brute force over all 11×11×2 slider states never prints 0.025, 0.8625 or 0.0289855, because `RangeControl` snaps to multiples of 0.1 and the attempt cost is fixed at $0.01.
     - D17: usable = 100,000 × fraction ≤ 100,000 (model-validated), so 130,000 per slot cannot be reached.
     - D02: rates are fixed at 2/2.5/4/0.1/10.
     - KV labs: D06 is 16,384·h·P and cannot reach 116,736. D28-cache stops at 18 positions, which practice 16 asks the learner to extend.
   - The answer strings appear only inside the worked solutions in the topic source.
7. **No local paths or tracebacks.** `native-observations.json` differs from HEAD only in `_name_or_path` ("pythia-14m"). A scan of every served file and every zip member (17 members, each byte-identical to its served file; FILES.md hashes match) found no drive paths, user folders or "Traceback" text. The only hits are public https URLs and the `traceback` import inside `native_model_accounting.py`'s error handler.

### Sibling checks

- **Code file names.** All 11 code blocks carry learner-facing names: `run-request-ledger.sh`, `request_ledger.py`, `work_and_memory.py`, `capacity_cost.py`, `cache_accounting.py`, `paid_usage_request.py`, `run-allocation-solver.sh`, `allocation_solver.py`, `checkpoint-setup.sh`, `acquire_model.py` and `native_model_accounting.py`.
- **Under 12 px at 16 px.** No lesson or lab text is below 12 px at 390 or 1280. The only sub-12 px text is in shared chrome, which sets fixed px sizes at either default font: breadcrumb 9 px, module button 8 px, header meta 8–10 px, footer 10–11 px, "Learning compass"/"In this lesson" 11.5 px. KaTeX sub/superscripts are 11 px and 9.7 px. These are shared follow-ups, not topic files.
- **Direct-load width.** A direct load at 390 is exactly 390 wide (also at 768 and 1280, with the 32 px and 16 px fonts).
- **Number fields and selects.** All 31 number fields show their whole value, and none of the 8 selects clips at 390/768/1280.

### Also verified

- `find-jsx-comma-text.mjs` is clean on the topic file and all five lab files.
- No JSX line-break run-ons.
- CSS braces balance: `inference-cost.css` 131/131 and `lesson-flow.css` 31/31.
- No console or page errors.
- No literal undefined/NaN/Infinity in learner text. The "None" hits are Python code and the prose words "None is an actual latency measurement".
- The §14 cell reads "— (inspection only)".
- The process-word hits in rendered text are subject words only (projection, inspection, "original task").
- The 16 px pass at 1280 styles tables, drawings and controls.

### Minor (non-blocking)

1. The D16 readout says "1 slots × $1,200". It should handle the singular.
2. In D12 at 390, Lane 1's fourth tile Y[0,3] wraps under the lane label and can look like a fifth row. Keep the tiles of a lane on one row, for example with smaller tiles or a two-by-two lane grid.
3. The D25 note says "the inspected cell". Use "the selected cell".
4. The D15 legend names an "Unmeasured 8192→512 class", but the table has only 16- and 128-output columns. Say that the 512-output class falls in the unknown 8192 row.
5. Shared follow-ups: chrome text and KaTeX scripts under 12 px at the 16 px font, and the `native_model_accounting|.py` split in the shared index.

## Corrections, round 2

Fixer pass, 2026-12-08, responding to "Closure (round 1)".

- **Blocker: §14 and §16 tables scroll sideways.** Fixed through the generator. The `NeuralTable` template in `runtime-private/generate.mjs` now renders the table together with a stacked card list (one card per row, "column: value" lines). A container query on the table wrapper shows the cards below 50 em of the prose font, i.e. at 390/768/1280 with the 32 px font and at 390/768/1280 with the 16 px font in this column. The table is hidden there rather than scrolled. The topic file was regenerated the same way as before (generate, format, path rewrite). The manuscript is unchanged, so the pin stays `26a0be90…`. Measured: both the §14 and §16 regions are 350/691/760 px wide at 390/768/1280 (32 px) and 350/411/760 px (16 px), with scrollWidth equal to clientWidth and no table wider than its parent at any of the six settings (`tblchk.cjs`).
- **D16 "1 slots":** now "1 slot × $1,200" (plural kept for other counts).
- **D12 Lane 1 wrap at 390:** lanes are a five-column grid (label "L1"–"L4", then four tiles labelled "[row,col]"). The caption under the lanes says "Lanes L1–L4; each tile [row,col] is one output cell of Y". At 390/32 px all four tiles sit on the lane's row.
- **D25 note:** "white outline marks the selected cell."
- **D15 legend:** "Unmeasured 8192-input class", matching the table's 8192 row.

Rechecked on the rebuilt `dist-fix-llm32` (port 7154):
- Overflow: document width equals the viewport at 390/768/1280 with the 32 px font and at 390/1280 with the 16 px font. No lab element is outside its section and no horizontal scroller remains in any lab or table.
- Remount-safe control distance (`ctrlrm.cjs`, 231 controls at each width): 0 beyond one screen. The maximum gap is 840 px at 390, unchanged from round 1; it is 789 px at 768 and 833 px at 1280. Results are in `fix-evidence/control-distance-{390,768,1280}.json`.
- Label check: 0 issues at 390 and 1280. Text scan at 390 (32 px and 16 px): 0 mid-word splits and 0 clipped selects. The only split is the shared code-index `native_model_accounting|.py`. The two extra "inspection" hits are the §14 card text ("Inspection forward", "— (inspection only)").
- `ledger-row-proposal.json` hashes regenerated.

## Closure recheck (round 2, 2026-12-08)

Verdict: **ACCEPT.**

Build: port 4795 serves `dist-review216`. The build started at 04:00:42. All 28 files in the ledger row are older than that; the newest are the 03:32 edits to the topic file, `CostPhysical.jsx`, `CostDecisions.jsx`, `inference-cost.css` and `generate.mjs`. Every raw-byte SHA-256 matches the updated `ledger-row-proposal.json`. Scratch: `scratchpad/closure/iccs/r2/`.

- **Blocker closed.**
  - `NeuralTable` in `generate.mjs` now renders the table and a stacked `role="list"` with one block per row and "column: value" lines. Below 50 em the table is hidden with `display:none`.
  - In the lesson column the stacked list is the form shown at every width checked: 390, 768 and 1280 with 32 px text, and 390 and 1280 with 16 px text.
  - For §14 (3 rows) and §16 (5 rows), every row's cells match `header: value` exactly (`cards.cjs`). Nothing is wider than its column (350, 691 or 760 px) and nothing scrolls sideways.
  - The cards read well at 390 with 32 px text. Values: 98,304 / 104,448 / 110,592; 3,219,456 / 201,216; 243,793,920 / 15,237,120; "— (inspection only)".
  - Screen readers get one copy only. The hidden copy uses `display:none`, so it leaves the accessibility tree. The ARIA snapshot of main contains "Next useful evidence" 5 times, once per card. It contains 243,793,920 twice: once in the card and once in D29's readout, so the table is not read a second time.
- **Generator reproduces the topic.** I ran a scratch copy of `generate.mjs` against the real `lesson.md` (pin `26a0be90…` passes) and then the folder's `format.cjs`.
  - The output `lesson.jsx` and `generation.json` are byte-identical to `runtime-private/`.
  - After the import-path rewrite, the only difference from the topic file is my own sed's quote change on the React import line.
- **Minors closed.**
  - D16 now reads "1 slot". The singular/plural switch is in the source.
  - D12 lanes are now a grid with labels L1–L4 and `[row,col]` tiles. All four tiles stay on one row at 390, 768 and 1280, and the caption explains the notation.
  - D25 now says "selected cell".
  - The D15 legend now says "Unmeasured 8192-input class".
- **Control distance for D12 and D12-schedule** (remount-safe tool, 32 px, 13 controls). No control is a full screen away.
  - 390: max 797 of 844. 768: max 415. 1280: max 363.
  - The other labs did not change.
- **Regressions: none found.** Checked at 390, 768 and 1280 with 32 px text, and at 390 and 1280 with 16 px text:
  - A direct load is exactly the viewport width.
  - Nothing scrolls sideways except code blocks and maths, and no lab element overflows its section.
  - No lab or body text is under 12 px; only the shared chrome and KaTeX scripts are, as in round 1.
  - Number fields show their whole value, and no select option clips.
  - There are no console or page errors.
  - The label/stroke check found 0 issues across all labs and states at 390.
  - The text scan at 390 found only the shared `native_model_accounting|.py` split. Its two new process-word hits are the card copies of "Inspection forward" and "(inspection only)", where the word names the thing itself.
  - `find-jsx-comma-text.mjs` is clean, and CSS braces balance (141/141).
- **Shared follow-ups (unchanged from round 1):** chrome text and KaTeX scripts under 12 px at 16 px, and the code-index split.
