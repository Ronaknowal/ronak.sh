# Continuous Batching & PagedAttention — skill-conformance review

Reviewed: 2026-12-07, source as of commit 472a8301 (no working-tree changes to this topic). Reviewer: independent.
Verdict: material improvements

Source identity: `src/learn/data/topics/continuous-batching.jsx` is **generated** by `scripts/render-continuous-batching-lesson.mjs` from `docs/teaching/llm-architecture-training/continuous-batching-pagedattention/lesson.md` (manuscript sha256 `c43e504c…` matches the generator's pin). Learner-text fixes go in the manuscript plus a re-render (and a new pin); figures/labs are hand-written in `src/learn/components/lesson-labs/ContinuousBatching{Shared,Foundations,Storage,Serving,Structures}.jsx` and `continuous-batching-flow.css`; downloads in `public/learn-code/continuous-batching/` (zip mirrors them plus `recorded/`).

Rendered on http://localhost:4797 (dist-review195, build start 16:14:36), real 32 px default font (html 32px confirmed) at 1280×900, 390×844, 768×1024, plus 1280 at 16 px (tables and labs styled; `d16` checked). Data-loaded figures (D20 saved comparison, D23–D26) were loaded before measuring. Scratch: `scratchpad/review/b195/cb/`. `find-jsx-comma-text.mjs` on the topic and all five lab files: clean. CSS braces balanced (56/56). No console or page errors at any width.

## Material findings

1. [E] **Wide drawings hide content at 1280 with 32 px text.** `continuous-batching-flow.css:40` `.cb-timeline {min-width:39em}` makes every timeline SVG 1,248 px inside a 760 px column, so they scroll sideways even on desktop (39 scrollers at 1280, 77 at 390). Consequences a learner sees: D03 static and continuous timelines stop at ~505 of the 1010-unit axis, so the static schedule's finish at 1010 and the H lane end are off-screen (`d03-timelines-cut-1280.png`); D06 shows only arrival/emit 1/emit 2 — emit 3, gap 2 and the end of "response elapsed" are cut (`d06-clock-cut-1280.png`); D27 shows only "worker 0" — worker 1 and half the control label are off-screen; D10 page-table arrows, D12–D15 pool drawings, D19 rebuild, D20 chunk mask, D22, D23, D26 and D28 all scroll at 1280. Tables with `min-width:3em` cells also scroll at 1280 (D16 hides the "local output" column — the 2/3 and 16/7 the section is about; D17 registers; D18 ledger; D19 three tables). Fix: drop the em `min-width`, give each SVG a viewBox-scaled width of 100% with ≥12 px labels, and recompose the lane timelines vertically (or in two rows) for narrow columns.
2. [E] **Page-level overflow at 390**: 38 px (164 px with practice disclosures open). Every lab with a Range control has its label/slider row outside the figure (sweep `outside-root:SPAN/INPUT` in 21 labs: D02, D03, D04, D05, D06, D07, D08, D10, D11, D12, D13, D14, D17, D18, D19, D21, D22, D24, D28, D30). Text that runs off-screen at 390: D08 label "Perturb only A keys an|d values" is cut at the viewport edge, and the slider tracks of D08, D10 run past it (`w390-08`, `d10-page-table-390.png`). Fix: let the control row wrap and size the range input to the column.
3. [E] **D10 page table at 390 is unreadable**: the drawing that connects logical blocks to physical pages (the lesson's canonical PagedAttention picture) shows three table boxes and arrows leaving the screen; the physical pages show only offset 0, the other offsets are behind sideways scroll (`d10-page-table-390.png`). Fix: stack logical table above physical pages and draw the arrows vertically.
4. [C/E] **Control distance at 390/32 px** (after data load; every changed element incl. tables, rows, readouts, token rows and captions; `control-distance-390.json`): 64 of 70 operating controls exceed the 844 px viewport, in 29 figures. Worst: D19 "Iteration index" 4,871 px and "Pool pages" 4,368 px; D23 "Inspect request ID" 4,827 px; D03 "E arrival" 4,628, "C work length" 4,501, "Request slots" 4,374, "Workload" 4,218 px; D29 "Mechanism state" 4,080 px; D10 "Logical position" 3,668 px; D15 "Aligned parent and child length 6" 3,426 px and "Append key 99 to B" 3,280 px; D26 selects 2,940–3,261 px; D07 "A query rows" 2,983 px; D01 buttons 2,580–2,793 px; D16 1,083, D17 2,238, D18 1,329, D20 1,485, D21 2,137, D22 2,090, D24 2,450, D25 2,624, D27 2,424, D30 1,478 px. Only D30 "Additional pages" (792 px) is within a screen. Fix: split each tall lab so its controls sit directly under the one drawing/table they change; move the duplicate request/interval tables (D03 shows two 8-row tables between the timelines and the controls) out of the lab or below the controls.
5. [E] **Select options clipped inside their box at 390**: D02 "Observe B cancellation" — `before next assembly` (337 > 306 px); D29 "Mechanism state" — `use parent offset for partial fork` (501), `mutate before allocation refusal` (498), `average page softmax outputs` (480), `cross-request triangle` (348); D30 "Scenario" — `no pages, spare request slots` (458), `query budget exhausted, spare pages` (592). No number fields in this lesson.
6. [E] **Mid-token splits at 390** (`.cb-flow code` breaks anywhere): §3 `iteration_scheduler.|py`; §5 `scaled_dot_product_a|ttention`; §12 `torch.set_num_thread|s(1)`, `max_requests_per_bat|ch=3`, `max_blocks_per_reque|st=0`, `use_default_compile_|configs`, `default_compile_leve|l`; §13 revision hash `cf967c0a9a04383db6f7|b1108d86…`; §14 `max_num_batched_toke|ns`; practice 13 solution `dataclasses.asdict|(config)`; practice 14 prompt/solution `serving_capstone.p|y` (twice, once in a non-code run) and `serving_capstone|.py`; Technical references `eviction/recomputatio|n.` (slash compound). Practice 7 solution splits `(7/8)|(17/7)+(1/8)(−2)=15/8.` at 390, 768 and 1280. Fix: break inline code only at `.`/`_`/`=`/`(` boundaries; keep slash compounds and formulas unbroken or reformat the formula as display math.
7. [D] **Practice leaks through labs and programmes.**
   - Practice 8 (shift by 1000; masked block before the first valid block; all blocks masked): D17 offers exactly these three setups — "Common score offset" 1000, Mask "first page masked", "all rows masked" — and its registers/caption show the unchanged output, the "skip: no permitted rows" step and "an all-invalid history has no normalized output". The answer phrases are reachable; only the scores differ. Fix: ask for a different stability case (e.g. a new maximum arriving on the last page with offset −1000 and a partly masked page) or remove the offset/mask options the practice relies on.
   - Practice 9 (page 4, pool 5, A/B prompt 3/cap 8): D18 with Pool pages 5, cap 8 and "Reserve through output cap" prints A 3 pages admitted, B `3 + 3 > 5` wait — the practice's "full cap reservation would have needed 3+3=6 pages and would not admit both". D19 pool 5 runs the same A/B workload's preemption. Fix: use page size 8 or caps/pool outside the labs' ranges (e.g. cap 20, pool 16).
   - Shown/downloadable programmes that compute or store practice answers: `iteration_scheduler.py` (displayed in §3) runs practice 1's exact inputs (`zip([0, 0, 1, 5], [3, 7, 2, 1])`, slots 2, both policies) as `outputs["transfer"]` and prints every interval; `recorded/iteration-results.json` in the zip stores them. `shared_pool.py` (displayed in §7) runs `(7, 5)` with page 4 and `(8, 8)` — practice 6's two forks — and prints the tables/refcounts; `recorded/shared-pool-results.json` stores them. `serving_capstone.py` is the stated complete solution of practice 14 and is shipped/displayed. Fix: remove the practice cases from the shipped programs and recorded JSON (keep the body example), and give practice 1 and 6 inputs the programs do not run.
8. [B] **Process/revision words in learner text, labs and downloads.**
   - **recorded**: route paragraph "operate finite models and recorded observations"; §3 "the recorded environment used NumPy 2.3.5"; §5 D09 caption "Scatter follows recorded segment boundaries" and body "the recorded segment-to-request mapping"; §9 "The recorded twelve changed query/mask cases"; D23 caption "Bar length encodes recorded prompt length", "change a recorded response", aria-label "Six recorded request IDs…"; D25 select labels "Recorded query budget", "Recorded request", caption "All 18 recorded request runs"; D26 the same two selects, "external arrival not recorded"; §13 "on the recorded Windows CPU host"; Technical references "outside these recorded CPU examples".
   - **supplied**: §1 "upper bound supplied before execution"; §3 "a supplied workload oracle"; D06 title/aria-label "Request A: supplied arrival and emission clocks"; §4 "For supplied times"; §8 "The supplied tests compare…"; D18 caption "Cap reservation uses supplied upper bounds"; D22 caption "These supplied coefficients"; §11 "The supplied A/B/long workload"; §13 "evaluation mode supplied six independent full-prefix references", "The supplied observations are already complete"; D28 "supplied time units" (caption and aria-label), §14 "supplied dependency schedules"; practice 5 "The supplied allocator"; practice 14 "Use the supplied capstone solution", "small supplied continuations".
   - **fixture**: D01 caption "These finite fixture values"; §3 "verification fixtures"; D07 "This projection fixture"; §5 "random fixture", "the tested fixture"; D21 table cell "none in this fixture" and caption "this boundary fixture"; §11 "storage fixtures"; practice 14 "the complete changed fixture"; shared_pool.py error message "This fixture requires finite K/V coordinates."
   - **retained/retains**: D09 table "Request context retained alongside the scattered rows"; D05 "Unscheduled C retains its resident page"; §12 "retains a failed partial download"; §13 "The saved record retains…", "A failed arm would retain partial results".
   - **original**: D03 Workload option `original`; practice 5 "Retry the original whole chunk"; Technical references "PagedAttention/vLLM, original v1".
   - **prescribed**: D03 caption "identical prescribed request work"; §3 "an individual request's prescribed work".
   - **conserved**: D15 table row "parent conserved"; **witness**: D29 table "Outputs and diagnostic witnesses" (also aria-label); **inspected**: References "pins the inspected dataclass fields".
   - Bundle README (`public/learn-code/continuous-batching/README.md` and the zip copy): "the recorded execution used Python 3.12", "Its numeric K/V cells are storage fixtures", "The recorded maintained API route", "The supplied `recorded/study-results.json`", "The historical recorded protocol refers to the exact program bytes used then… Its exact two native predecessor files are included under `recorded/programs-before-format/`… do not expect the historical protocol's byte hashes to match reformatted files" (pure authoring history), table row "`recorded/` | … the historical protocol", "includes its original training command", "The retained native timings". The zip ships `recorded/programs-before-format/` (eight superseded program copies) and `recorded/formatting-correspondence.json` — process artifacts. README also has missing spaces: "all18", "and108", "plus36".
   - Fix: describe the subject ("the workload's lengths", "these declared times", "the saved six-request run", "the stated cost coefficients", "Request A's arrival and emission clocks"); rename the D03 option to "eight requests"; drop the before-format folder, the correspondence file and the paragraph about historical protocol hashes from the learner bundle.

## Diagram and illustration gaps

1. Iteration boundary loop (§2, D02) — currently six labelled tiles ("operation 0 admit" … "operation 5 next boundary") and state lanes holding letter chips. Proposed: a time axis with two consecutive forward passes drawn as bars; A inside pass k, B's arrival tick in the middle of pass k with a dashed arrow to the boundary, then admit → assemble → forward → select → release marked at the boundary, and B joining pass k+1's tensor (rows drawn). Cancellation as a tick that takes effect only at the next boundary.
2. Control plane versus tensor plane across workers (§14, D27) — currently four "field" tiles, one dashed line to "worker 0" (worker 1 off-screen) and four small tables. Proposed: scheduler box on top; two worker boxes side by side, each showing its own head (or layer) shard of the K/V pages for A and B; thin dashed arrows carrying "A pos 8–9, B pos 4, tables" to both; a thick arrow between workers labelled "all-reduce of partial outputs" (heads) or "activations, stage 0→1" (layers), switching with the select.
3. Global versus page-local normalization (§9, D16) — currently a table plus a sentence "combine numerators and masses across page boundaries" and two bars. Proposed: the four keys as bars of mass 1,2,3,4 split into two page groups, each page's (mass, weighted sum) pair drawn below it, arrows adding the pairs into the global 10 and 18, and the wrong path dividing each page first then averaging 2/3 and 16/7, ending at 1.8 versus 1.476.

## Minor findings

1. D06 (1280 and 390): the vertical leader lines run through "2 s" and "6.5 s" (`2|s`, `6.|5 s` in `d06-clock-cut-1280.png`); text-overlap scan flags arrival/emit labels with their value lines.
2. D26 (390): the lifespan bar strokes through the "alice-N" row label in every state (labelcheck `stroke path through "alice-8"`).
3. D13 "Release child B first" changes nothing at the default stage 0 (only after stepping); say so or disable it until a release stage.
4. D20's saved full-decoder table ("A has 6 tokens, B has 5; this control does not rerun it") sits inside a lab whose control does not change it — move it out of the lab.
5. The practice-14 prompt sits in body text ("Use the supplied capstone solution as a reference only after trying the task") before the hint and solution; the program loads after the solution.

## Verified clean

- Recomputed (Python -B, `scratchpad/review/b195/cb/recompute.py`): §3 continuous finishes C 25, A 30, E 65, G 85, D 480, F 480, B 500, H 595; static 1010; work 2055; 1010/595 = 1.697. §6 788 useful, pages [9,6,32,4], 816 allocated, 28 tail, 39.84 %, 3.43 %. §9 masses 1–4, output 1.8, 2/3, 16/7, 31/21 = 1.47619. §10 ceil(10/4) = 3, 3+3+4 = 10. §11 pairs 10/26/42 = 78. §14 pipeline 8 and 11. Practices 1 (A 0–3, B 0–7, C 3–5, D 5–6; static C 7–9, D 7–8; waits 2/6 and 0/2; 13 units), 4 (50, 64, 14, 2/3, 21.875 %, 28 %), 7 (15/8, 17/7, 3/14), 9 (6 pages for 21 positions; 3+3 = 6), 10 (10/26/19 = 55), 11 (X .8, [.7, 1.4], 2.9; Y .4; Z unavailable).
- No literal undefined/NaN/Infinity/null in any lab state (390 sweep and labelcheck; the one "null" hit is the prose "useful null result"); no raw TeX/`_`/`^`.
- Every blueprint idea (prefill/decode counting, boundary scheduling, three budgets, clocks, segmented attention, page tables, atomic append, COW, global softmax/online softmax, admission/preemption, chunked prefill, native manager, diagnosis) is taught with scratch and library routes; all 14 practices have hints and solutions.
- Practices 2, 3, 4, 6, 7, 10, 11 cannot be reproduced by any lab control combination (D07 A rows 1–3 with fixed B; D10 fixed table [4,1,6]/C = 3; D11 B–D lengths fixed; D14 parent 5/C = 3; D16 fixed scores; D21 prompt 12 and ≤ 2 decodes; D06 arrival fixed at 2).
- 1280 at 16 px: tables, drawings and controls styled; 7 scrollers, all code blocks.

## Corrections

Fixer pass, 2026-12-07. The generator reproduced the topic file byte for byte from the unchanged manuscript before any edit, so prose fixes went into `lesson.md`, the generator's manuscript pin was updated and the topic file was regenerated (generator and `docs/…/lesson.jsx` output identical to `src/learn/data/topics/continuous-batching.jsx`). Figures and labs were edited in the five `ContinuousBatching*.jsx` lab files and `continuous-batching-flow.css`; no shared component or stylesheet was touched.

### Material findings

1. **Wide drawings (E).** Removed the `min-width:39em` timeline rule and every rem/em minimum on SVGs and table cells. All drawings now go through one `Drawing` wrapper that measures the column and lays out in CSS pixels, with label size `max(12 px, min(0.8 × body font, column/26))`. Rewritten as width-aware drawings: lane timelines (D03 ×3, D22, D26, D28; lane names beside the lanes when they fit, above them otherwise; interval names only when they fit inside the bar), the clock line (D06), the page-table/pool drawing (D10, D12–D15, D19, D29), the chunk mask (D20), the manager identity drawing (D23) and the worker drawing (D27). Tables no longer scroll: a table that is wider than its column switches to labelled cards (`header: value` runs). D03's static schedule now shows its 1010 finish and every lane at 1280; D06 shows every emission and gap; D27 shows both workers.
2. **Page overflow at 390 (E).** Range controls now take the full row width (`flex: 1 1 12em`, `width:100%` slider); check labels wrap beside their box; prose slash compounds get a zero-width break after the slash (generator rule, only between words of three or more letters, so `K/V` stays whole). Page overflow at 390 with a 32 px font: see measurements below.
3. **D10 page table (E).** Redrawn as a vertical layout: the request's table (block → page boxes) on top, physical pages below, each table entry routed down its own gutter lane to the page row, with the selected cell outlined. All three offsets of every page are visible at 390.
4. **Control distance (C/E).** Every lab now reads drawing → controls → readout → tables, with the elements a control changes placed on both sides of it so that each gap stays under one screen. Supporting changes: tables use a smaller size in narrow columns and switch to compact cards only when they still do not fit; several were transposed (D11, D19, D20, D22) or merged (D15's two result tables); D17's three register tiles became one sentence plus a page-by-page register table; D26's timestamp list became one sentence; D19 uses a compact pool drawing (slot squares, no K/V text) and its whole-run accounting is a separate small figure with its own pool-size and cancellation controls (`D19-totals`); D23's 64-ID prompt list and D03's per-interval tables are disclosures that mount only when opened; D29's observed rows come first and the unchanging expected values sit in their own table. Measurements are listed under Verification.
5. **Clipped selects (E).** Long options were replaced by wrapping radio groups (D02 cancellation timing, D27 partition, D29 mechanism state with shorter names, D30 scenario) or shortened to fit (D03 workload: eight requests / equal lengths / one request; D17 mask: none / first page / every row). The text scan finds no select whose chosen option is wider than its box at 390, 768 or 1280. There are no number fields.
6. **Mid-token splits (E).** The lesson stylesheet now leaves inline code unbroken (`overflow-wrap:normal` scoped to `.cb-flow`), and the generator inserts `<wbr />` after `.`, `_`, `=`, `(`, `,`, `/` and `-` inside long inline code, so `iteration_scheduler.py`, `scaled_dot_product_attention`, `torch.set_num_threads(1)`, `max_requests_per_batch=3`, `max_num_batched_tokens` and `dataclasses.asdict(config)` break only at those boundaries. The 40-character revision hash in §13 is now `cf967c0a` with a pointer to `model-source-report.json` (the full hash stays in the README and report). Practice formulas gained spaces around `=` and `+` (`(7/8)(17/7) + (1/8)(−2) = 15/8`), and the references say "eviction and recomputation".
7. **Practice leaks (D).** New setups, recomputed and leak-checked (`practice-leak-check.py` in this folder; 0 hits over the manuscript body, lab sources, browser model, observations file and every bundle file):
   - P1: arrivals `[0, 1, 2, 6]`, lengths `[4, 6, 3, 2]`, two slots. Continuous A 0–4, B 1–7, C 4–7, D 7–9 (finish 9); static A 0–4, B 4–10, C 4–7, D 10–12 (finish 12); three continuous slots finish at 8 while static stays at 12; 15 work units. Verified with the lesson's own `schedule` function. D03 always schedules eight requests, so it cannot reach this setup.
   - P6: parent 11, page 4, child prefix 6, and parent 12/child 12. Verified with `SharedPool` (COW copies 2 rows into new page 3; refs `[2, 1, 1, 1]`; aligned case allocates page 3 with 0 copied rows; both refuse with no free page). D14/D15 use page size 3.
   - P8: now a register trace — task 7's scores shifted by −1000, one key per page, visit order key 2, key 0, key 1: (m, ℓ, u) = (−1000, 1, −2), (log 2 − 1000, 3/2, 0), (log 5 − 1000, 8/5, 3), output 15/8; with key 1 masked the output is 0; direct exponentials underflow to 0 in float64. D17 has page size 2 and fixed scores log 1…log 4, so none of these registers is reachable.
   - P9: page size 8, pool 10, A/B prompt 12/cap 30 at lengths 40 and 32; cap reservation 6 + 6 = 12 > 10; the infeasible request is at length 80 (11 pages). D18 cannot request more than 5 pages for A or B and D19 uses page size 4.
   - Programmes: `iteration_scheduler.py` no longer runs practice 1's old inputs (the `transfer` case is gone); `shared_pool.py` no longer runs the (7, 5) and (8, 8) forks. Both were rerun offline (Python 3.12.8, NumPy 2.4.4); their stdout is byte-identical to the saved results with only those cases removed (the pool result's source hash now names the edited file). `serving_capstone.py` (practice 14's stated solution) and its saved result were removed from the page, the public folder and the zip; practice 14's worked solution now states the checks in words. `observations.json` lost its `capstone` block and the two pool cases.
8. **Process words (B).** Rewritten in the manuscript, captions, labels, select/radio options, readouts and the README: recorded → saved / measured / one Windows CPU host; supplied → declared / stated / produced / the program's; fixture → stand-in values / example / model; retained/retains → kept/keeps; original → arXiv v1 / same / eight requests; prescribed → a request's own work; conserved → unchanged; witnesses → checks; inspected → the fields it reads; freezes/frozen → fixes/fixed. `serving_simulation.py` (docstring, a comment and its `scope` string) and `shared_pool.py` (error message, helper name) were reworded and rerun with identical numeric output; `tiny_causal_lm.py` changed only in its docstring. Code that cannot run here (`native_*.py`, `acquire_model.py`, `packed_decoder.py`, `paged_attention.py`) was not edited; its remaining "retain" wording is the plain subject (keeping a journal or a partial download). The README was rewritten for learners, with the missing spaces fixed ("all 18", "108", "36"). The bundle's `recorded/` folder is now `results/`; `programs-before-format/` and `formatting-correspondence.json` left the bundle except the four program files that saved results pin by hash (`native_batching.py`, `native_study.py`, `packed_decoder.py`, `paged_attention.py`), now in `results/run-sources/` and described neutrally. The zip and both `files.json` manifests were rebuilt from the source files and verified byte for byte.

### Diagram gaps

1. **Iteration boundary (D02).** New downward time axis: admit, assemble, forward k (tall), select, release, boundary, forward k+1, with the current operation highlighted; A's bar spans forward k and ends at release; B's arrival dot sits inside forward k with a dashed arrow to the next boundary, then B's bar in forward k+1; a cancellation request appears inside the forward and takes effect at the boundary. The tiles and state lanes were replaced by this drawing and a one-line state readout.
2. **Control plane versus tensor plane (D27).** Scheduler box on top listing A positions 8–9, B position 4 and page tables; thin dashed control paths to two worker boxes (side by side when they fit, stacked otherwise), each with its own shard description and A/B K/V shard tiles; a thick violet path between workers labelled "all-reduce of partial outputs" (head shards, double-headed) or "activations, stage 0 → 1" (layer stages).
3. **Global versus page-local normalization (D16).** Mass bars per page (w, v under each bar), each page's (mass, weighted sum) pair, solid arrows into the global box (mass 10, sum 18 → 1.8) and dashed side paths from each page's "alone" output (2/3, 16/7) into the equal-average box (31/21 ≈ 1.476). Both controls redraw it.

### Minor findings

1. D06: leaders now stop before the value text, and name/value lines are 1.45 em apart.
2. D26: emission ticks stay inside the bar and the request name is a lane label outside it.
3. D13: "Release child B first" is disabled at stage 0 and labelled "(from stage 1)".
4. D20: the saved full-decoder table now sits after the figure, outside the lab.
5. Practice 14 no longer points to a reference solution before its hint; the programme is gone.

Also fixed: D08's "All keys invalid" state printed the literal word `undefined`; it now shows "—" and "no output: no permitted key".

### Removed on purpose

- `serving_capstone.py`, its display block and `recorded/capstone-results.json` (practice 14's solution).
- The bundle's six formatting-only program copies not pinned by any saved result, and `formatting-correspondence.json` (authoring history).
- The D02 operation tiles and five state lanes (replaced by the boundary drawing and a state readout), the D27 schematic weight/K-V number grids (replaced by labelled shard tiles), the D16 output-comparison bars (both outputs are in the new drawing), and the D19 HTML "request tables" table and page grids (the same tables, pages and validity are in the drawing and its accessible description).
- Prose: "the changed-input checks" in §3 (that case no longer exists in the programme).

### Verification (build `dist-fix-llm28`, port 7150, 32 px default font)

- Control distance (`ctrlgap3`, every control operated, every changed element): 0 of 108 operable controls over one screen at 390 (max 788 / 844), 768 (max 801 / 1024) and 1280 (max 762 / 900). The 2 unmeasured controls are disabled at the default state. Data-loaded figures re-measured with the remount-safe tool (`ctrlremount`, adapted to this topic): 7 controls, max 523 px at 390, none lost.
- Label/stroke/fill checker (`labelcheck16`, every lab swept): 0 issues at 390, 768 and 1280. Smallest drawing label ≥ 12 px at all three widths (`minfont3`).
- Text scan: page overflow 0 at 390/768/1280 (and 1280 at 16 px); 13 selects, none clipped; remaining word splits are only the intended breaks after slashes and hyphens. No page errors.
- `practice-leak-check.py`: 0 hits. `find-jsx-comma-text.mjs`: clean on the topic and all five lab files. `npm run check:repository` and `npm run check:content` pass; `check:site-build` was not run because it reads the shared `dist/`.
- Results: `fix-results.json` in this folder.

### Open / for the reviewer

- `scripts/verify-continuous-batching-*.cjs` and the topic's older `check_content.py` pin the previous bundle, programme list (10 programmes including the capstone) and manuscript hash; they were not updated and will fail until re-pinned.
- The ledger's content file list now names the rendered sources only (see `ledger-row-proposal.json`).

## Closure (2026-12-08, round 1)

Reviewer: independent closure. Server http://localhost:4795 (dist-review205, build start 22:16:40, built 22:20:52). Scratch: `scratchpad/closure/cb205/`.

**Verdict: not accepted — 2 material items, minors below.** Everything else listed in the review is closed.

### Material (blocks closure)

1. **Internal file names reach the learner.** The three shell blocks in §3 (setup), §12 (Transformers install) and §13 (campaign commands) have no `filename`. They render and download as `continuous-batching-pagedattention-example-01.sh`, `-example-08.sh` and `-example-12.sh` (topic `continuous-batching.jsx` lines 160, 711, 836, from `code-downloads.js`). Seen in the page text at 390, 768 and 1280. Fix: give the generator a way to name fenced blocks, for example `setup_environment.sh`, `install_transformers_route.sh` and `run_campaign.sh`. Then regenerate and re-pin.
2. **Narrow tables shrink below readable size at the normal font.** `continuous-batching-flow.css` sets `@container (max-width:520px) { .cb-table,.cb-matrix { font-size:.58em } .cb-tokens { font-size:.72em } }`. Because the breakpoint is in px, it fires at 390 for every font size. With the 32 px font the tables are 18.6 px, which is fine. With the ordinary 16 px default at 390, every lab table is **9.28 px**, and D01, D19, D22 and others are hard to read (`s390-16.png`, `probe16-390.json`). Drawing labels at the same width are 12.8 px. Fix: give these tables a 12 px floor, e.g. `font-size:max(12px,.58em)` (and the same for `.cb-tokens`), or use an em-based container breakpoint. Then recheck that the 32 px / 390 tables still fit without sideways scroll.

### Fixer's open points

- **Old verifiers.** `npm run check:repository` and `npm run check:content` both pass and do not use `scripts/verify-continuous-batching-*.cjs` or the older `check_content.py` (`verify-repository-files.mjs` and `verify-articles.mjs` do not reference them). Not blocking; it stays the shared follow-up.
- **New drawings D02, D16, D27; D19 and D19-totals.** Looked at by eye at 390, 768 and 1280 with the 32 px font, and in their states: D02 operations 0, 2, 3 and 5, with and without cancellation; D16 with both toggles (page 1 first, equal masses: 8/6 and 4/3 ≈ 1.333, both correct); D27 head shards and layer stages. All are correct and legible. No label is crossed by a line or arrow, both workers are visible at every width, and arrowheads are clear. D19's compact pool drawing and the separate D19-totals figure read well. Totals: A/B 10 new rows each, long 14 new + 4 repeated, one preemption at 2.282 s. This matches `serving-simulation-results.json`.
- **0.58 em table text.** Fine at 32 px, where 390 tables are 18.6 px and none scroll sideways. Fails at 16 px; see material item 2.
- **`results/run-sources/`.** The README describes it neutrally ("the exact program files hashed by the saved … results"). The four files' SHA-256 hashes equal the pins in `study-protocol.json`, `paged-attention-results.json` and `packed-decoder-results.json`. Their ASTs are identical to the top-level programs, so the README's "differ only in line wrapping" is true.
- **Generator.** A copy of `render-continuous-batching-lesson.mjs` that writes only to scratch (`gen/`) reproduced the manuscript pin `3cfb9a96…`. Its output `lesson.jsx` (sha256 `e6d8c082…`) is byte-identical to `src/learn/data/topics/continuous-batching.jsx` and to `docs/…/lesson.jsx`. `runtime-compatibility.json` is identical too.

### What was checked

- **Freshness and hashes.** All 25 `content.files` entries in `ledger-row-proposal.json` match their raw-byte SHA-256 and are older than 22:16:40. The latest is `ContinuousBatchingStructures.jsx` at 21:59:04. `lesson.md` and the generator are from 21:35:34. As expected, `implementation.reviewedFiles` still holds the previous revision: 26 mismatches and the missing `serving_capstone.py`.
- **Practices.** All 14 were recomputed (`recompute.py`; P1 uses the bundle's own `schedule`). P1 matches: continuous A 0–4, B 1–7, C 4–7, D 7–9; static D 10–12; three slots finish at 8; 15 units; waits 0/3, 2/2, 1/4. P2–P4, P6 and P7 match, including 50/64/14, 2/3, 21.875 %, 28 % and 56. P8 registers match: (−1000, 1, −2), (log2−1000, 3/2, 0), (log5−1000, 8/5, 3); output 15/8; masked 0; underflow to 0. P9 matches: 5 and 4 pages, A takes the last page, 29 outputs, cap 6+6 = 12 > 10, 11 pages for length 80. P10 matches: chunks 4/4/2, pairs 10/26/19 = 55, 16 + 3. P11 matches.
- **Practice leaks.** `practice-leak-check.py` gives 0 hits over 32 sources. Lab ranges cannot reach the new setups: D03 always has eight requests; D14/D15 use page 3; D17 uses page 2 with fixed log1–log4 scores; D18/D19 use page 4. Shown programmes no longer run P1 or P6 inputs, and the capstone is gone from the page, the public folder and the zip.
- **Programme reruns** (Python 3.12.8, NumPy 2.4.4, offline). Output equals the saved results: `iteration_scheduler.py` is JSON-identical (only the final newline differs); `shared_pool.py` matches `shared-pool-results.json` minus its `source_sha256`, which equals the current file hash; `serving_simulation.py` matches the saved `cases`, with `passed` true. `observations.json` `pool` and `simulation` equal the bundle results, and its `sources` hashes match.
- **Page checks.**
  - Direct load: page overflow 0 at 390, 768 and 1280 (32 px), and at 1280 and 390 (16 px). The only sideways scrollers are the 12 code `pre` blocks, a known shared item.
  - No console or page errors. No raw TeX. The only literal `null` is the prose "useful null result". No clipped selects. Nothing renders outside the viewport.
  - CSS braces balance (77/77). `find-jsx-comma-text.mjs` is clean on the topic and all five lab files. A JSX line-break run-on scan found nothing.
- **Control distance.** `ctrlgap3`, every control operated and every changed element measured: 0 of 108 over one screen at 390 (max 788/844), 768 (max 801/1024) and 1280 (max 762/900). The two controls disabled by default were enabled and measured separately (`disabled.out`): D13 "Release child B first" at stage 1 is 142 px; D30 "Additional query rows" under "query budget exhausted", driven to both ends, is at most 434 px. Data-loaded figures with `ctrlremount` (port 4795, alice/saved filter): 7 controls per width, none lost, max 523 (390), 587 (768) and 587 (1280).
- **Labels.** `labelcheck16` on every lab state at 390 with 32 px found 0 issues in 31 labs. `minfont3`: no drawing text below 12 px at 390, 768 or 1280 (minimum 18.4 px at 390 with 32 px).
- **By eye.** All 31 figures were viewed at 390 (32 px) via contact sheets, plus D02, D03, D16, D19, D19-totals and D27 at 1280. D10's invalid tail cells on page 6 are hatched correctly. Remaining process-word hits on the page are plain meanings ("accepted requests", "projected values", `frozen=True`) or are inside unedited programme code (see minors).

### Minor (not blocking)

1. `serving_simulation.py:116`, an error string in a file this pass edited: "retained a bounded guard". Reword to "kept a bounded guard" and rerun. `native_study.py` docstring "Freeze a finite experiment…", shown on the page: "Fix a finite experiment…". The top-level file is not hash-pinned, because the pinned copy is in `run-sources/`.
2. Pinned or saved data keep process words: `alice-provenance.json` "the recorded native experiment" (hash-pinned by `study-protocol.json`) and `results/native_lifecycle.json` "recorded terminal timestamps" (a saved result). Leave them unless a pinned copy is moved to `run-sources/`.
3. `files.json` (public) lists `docs/teaching/…/programs/…` authoring paths as each file's `source`. This was pre-existing; consider dropping the field.
4. D19-totals has its own Pool and Cancel controls, independent of D19 above it, so the two can show different pools. Consider saying so in its caption.
5. Cosmetic: D16 at 1280 with 32 px leaves "0" alone on the second line of "Read page 1 before page 0". D03's axes use quarter ticks (252.5, 757.5, 16.25, 48.75); whole-number ticks would read more easily.
6. Ledger: `content.files` names only rendered sources. `lesson.md` and the generator are outside it because `docs/teaching/llm-architecture-training/*` is gitignored. Record where the manuscript pin is checked.

Evidence: `probe-{390,768,1280}.json`, `probe16-{390,1280}.json`, `ctrl-*.json/out`, `remount-*.json/out`, `disabled.out`, `label-390.out`, `minfont.out`, `shots390/`, `shots768/`, `shots1280/`, `states390/`, `s390-16.png`, `recompute.py`, `rerun/`, `gen/`, under `scratchpad/closure/cb205/`.

## Corrections, round 2

1. **Shell block names.** The generator now gives the three fenced shell blocks learner-facing names, in manuscript order: `setup_environment.sh` (§3), `install_transformers_route.sh` (§12) and `run_campaign.sh` (§13). Each is passed as `filename` and `title`, and the generator fails if the count of shell blocks changes. The manuscript is unchanged. The topic was regenerated and re-pinned and is byte-identical to the generator output. Rendered names were checked at 390 and 1280 at both 16 and 32 px; no `example-NN` name remains.
2. **Narrow-column table text.** `continuous-batching-flow.css` now floors the narrow-column sizes at 12 px: `.cb-table, .cb-matrix` use `max(12px, .58em)`, `.cb-tokens` uses `max(12px, .72em)`, and the same floor applies to `.cb-token small` and `.cb-tight`. Smallest lab table or token text measured:

   | Default font | 390 | 1280 |
   | --- | --- | --- |
   | 16 px | 12 px (was 8.6–9.3 px) | 12 px (was 9.2 px) |
   | 32 px | 16.6 px | 18.4 px |

   Page overflow is 0 and no table is wider than its column in any of these cases.

Minors:
- `serving_simulation.py`: "retained a bounded guard" became "kept a bounded guard". It was rerun offline and its `cases` are identical. The saved result, `observations.json` and the zip/manifests were regenerated; only the source hash changed.
- `native_study.py` docstring: now "Fix a finite experiment before running it once; keep each completed arm." This programme cannot run here. An AST comparison confirmed only string constants changed. The top-level file is not hash-pinned; the pinned copy stays in `results/run-sources/`.
- D16: the checkbox now reads "Read page 1 first".
- Timeline axes: ticks now step by 1, 2 or 5 × 10ⁿ, so D03 shows 0/200/400/…/1000 and 0/10/…/60.
- D19-totals: the caption now says its controls are independent of the figure above.

Recheck on `dist-fix-llm28` (port 7150, 32 px):
- Control distance: max 788 / 801 / 762 px at 390 / 768 / 1280, 0 over a screen.
- Remount-safe tool: 7 controls per width, max 523 / 587 / 587 px, none lost.
- `labelcheck16`: 0 issues at all three widths.
- `practice-leak-check.py`: 0 hits.

## Closure recheck (round 2, 2026-12-08)

Server http://localhost:4795 (dist-review210, build start 02:08:37). Scope: the two round-1 blockers, the minors, and regressions in what changed. Scratch: `scratchpad/closure/cb205/` (`r2-*`, `gen2/`, `zip2/`, `rerun2/`, `codehead-*`).

**Verdict: not accepted — one regression blocks.** Both round-1 blockers are fixed apart from it.

### Blocking (regression)

- **The new shell-block title is clipped at 390 with the 32 px font.** Each code block shows its name twice: the `title` line, then the file name. The title span does not wrap, and `.lesson-code` hides overflow. For `install_transformers_route.sh` (§12) the title runs to x = 402 inside a box that ends at 370, so the learner sees "install_transformers_route.s" cut off (`codehead-install_transformers_route.sh-390-profile32.png`). The other two names fit (right edge 357). At 768 and 1280, and at 390 with the 16 px font, nothing is cut.
- Fix it in the topic, without touching the shared component: use a name of 23 characters or fewer, e.g. `install_transformers.sh`. At about 12.7 px per character, that is about 292 px, and the space available is 337 px. Alternatively, do not pass `title` for this block. Then regenerate and re-pin.

### Round-1 blockers

1. **Internal file names: fixed.** The three blocks are now `setup_environment.sh`, `install_transformers_route.sh` and `run_campaign.sh` (topic lines 160, 711 and 836; generator lines 55–62, which fail if the number of shell blocks changes). No `example-NN` name appears in the page at 390, 768 or 1280 with the 32 px font, or at 390 and 1280 with the 16 px font.
   - A copy of the generator that writes only to scratch (`gen2/`) reproduces the topic: manuscript pin `3cfb9a96…` (`lesson.md` unchanged since 12-07 21:35); output `3d377208…`, byte-identical to `src/learn/data/topics/continuous-batching.jsx` and `docs/…/lesson.jsx`; `runtime-compatibility.json` identical.
2. **Narrow-column text: fixed.**
   - The CSS has `max(12px,.58em)` for tables and matrices, and `max(12px,.72em)` for token rows and `small`.
   - Smallest table text: 12 px at 390 and 12.8 px at 1280 with the 16 px font; 18.56 px at 390 with the 32 px font. Smallest drawing text is 12.8 px with the 16 px font.
   - Page overflow is 0 and no figure or table scrolls sideways at 390, 768 or 1280 with the 32 px font, or at 390 and 1280 with the 16 px font. Code `pre` blocks are the shared exception.
   - I looked at D01, D11, D19, D22 and D29 at 390 with the 16 px font (`r2-c.png`): readable and nothing clipped.
   - CSS braces balance (77/77).

### Minors

- **`serving_simulation.py`: closed.** It now says "kept a bounded guard". A rerun offline (Python 3.12.8, NumPy 2.4.4) gives `cases` equal to the saved result and to round 1, with `passed` true. `source_sha256` equals the file hash, and `observations.json` `simulation` and its sources hash agree.
- **`native_study.py`: closed.** The docstring now reads "Fix a finite experiment…". Apart from string constants, its AST is identical to `results/run-sources/native_study.py`. One "partial outputs retained in the journal" remains; it plainly means the journal keeps them. Acceptable.
- **D16: closed.** The label now reads "Read page 1 first" and fits on one line at 1280 with the 32 px font.
- **D03 ticks: closed.** Ticks are 0/500/1000 at 390 and 0/200/…/1000 at 1280, with 0/20/40/60 for the detail chart. D22 ticks are 0/1/2/3.
- **D19-totals: closed.** The caption states that its controls are independent of the figure above.
- **Not changed, still minor and not blocking:** the "recorded" wording in the pinned `alice-provenance.json` and the saved `native_lifecycle.json`; the `source` authoring paths in `files.json`; the ledger's file list.

### Regression and other checks

- **Freshness and hashes.** All 25 ledger content files match their SHA-256 and predate 02:08:37. The zip's 26 entries match the public files and `files.json`. The dist copy of `learn-code/continuous-batching` is identical to `public/`.
- **Local paths.** None of "Personal Projects", "scratchpad", "AppData" or "Users/ronak" appears in `public/learn-code/continuous-batching`, `public/learn-assets/continuous-batching-pagedattention`, the extracted zip, the dist copies or the topic JS chunk.
- **Control distance at 390 with the 32 px font** (`ctrlgap3`, every control operated): 0 of 108 controls over one screen, max 788 px. The same two controls are disabled by default; round 1 measured them as within limits.
- **Labels and scripts.** `labelcheck16` at 390 found 0 issues in 31 labs. `practice-leak-check.py` gives 0 hits. `find-jsx-comma-text.mjs` is clean. `npm run check:repository` passes.
- **Page.** No console errors. No `example-NN` names, raw TeX or literal undefined/NaN; the only `null` is the prose "useful null result". No clipped selects.

## Corrections, round 3

- **§12 code-block title.** The generator now names the §12 block `install_transformers.sh` (23 characters) instead of `install_transformers_route.sh`. The topic was regenerated and re-pinned, and is byte-identical to the generator output.
- **Recheck.** On `dist-fix-llm28` (port 7150), the right edge of each code-block identity line (title and file name) was measured against its code box. All three titles fit at 390, 768 and 1280, with both 16 px and 32 px fonts. At 390 / 32 px the rightmost text ends at 340, 356 and 263 px against a box edge of 370 px.
- Nothing else changed.

## Closure recheck (round 3, 2026-12-08)

Server http://localhost:4795 (dist-review213, build start 02:34:05). Scope: the round-2 regression only.

**Verdict: ACCEPT.**

- **Ledger.** All 25 `content.files` match their raw-byte SHA-256 and predate 02:34:05. The lab files, CSS and `lesson.md` are unchanged since round 2; their latest modification is 12-08 01:48.
- **Generator.** A copy of the current generator that writes only to scratch (`gen3/`) reproduces the topic. The manuscript pin is `3cfb9a96…`; the output `19f41127…` is byte-identical to `src/learn/data/topics/continuous-batching.jsx` and `docs/…/lesson.jsx`, and `runtime-compatibility.json` is identical.
- **No other text changed.** The round-2 output differs from the current topic in one line only: line 711, where `filename` and `title` became `install_transformers.sh`. The generator differs from round 2 only in the `shellNames` entry. The built chunk no longer contains `install_transformers_route`, and neither the README nor the manuscript refers to the old name.
- **Titles fit.** Each title span's right edge is inside the clipping `.lesson-code` box: 357 of 370 px at 390 with both the 16 px and 32 px fonts, 717 of 730 at 768 with the 32 px font, and 541 of 824 at 1280 with the 32 px font and 884 of 1104 at 1280 with the 16 px font. In round 2 this title ended at 402 of 370. By eye at 390 with the 32 px font, the title "install_transformers.sh" is whole (`codehead-install_transformers.sh-390-profile32.png`).
- **Cosmetic, not blocking.** The larger file-name line wraps after the dot, before "sh". That is a punctuation break point.
