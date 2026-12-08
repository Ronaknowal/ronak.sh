# Test-Time Compute & Reasoning Models — skill-conformance review

Reviewed: 2026-12-07, source as of commit 472a8301 (no working-tree changes to this topic). Reviewer: independent.
Verdict: material improvements

Source identity: `src/learn/data/topics/test-time-compute.jsx` is **generated** by `scripts/render-test-time-lesson.mjs` from `docs/teaching/llm-architecture-training/test-time-compute-scaling/lesson.md` (sha256 pin `11bc7f81…`, matches). The script writes `lesson.jsx` in that folder; the topic file is identical apart from import paths. Learner-text fixes go in the manuscript, followed by a re-render and a new pin. Figures and labs are hand-written in `src/learn/components/lesson-labs/TestTime{Shared,Selection,Search,Evidence,Allocation}.jsx` and `test-time-compute.css`. Downloads are in `public/learn/examples/test-time-compute/`, and the zip mirrors them.

Rendered on http://localhost:4795 (dist-review201). I used a real 32 px default font (html 32px confirmed) at 1280×900, 390×844 and 768×1024, and also checked 1280 at 16 px. At 16 px, drawings, tables and controls are styled, and the 10 scrollers are code blocks or tables. The labs are `figure.ttc-figure` (20 figures, all swept). D14–D16 load saved JSON; I measured them after it had loaded. Scratch work is in `scratchpad/review/b201/tt/`. `find-jsx-comma-text.mjs` is clean on the topic file and all five lab files. CSS braces are balanced (`test-time-compute.css` 44/44). No console or page errors appeared, and no lab state printed undefined, NaN, Infinity or null in the 390 sweep.

## Material findings

1. [E] **Every drawing is fixed at 38.75 rem and is cut off at 1280 with 32 px text.** `TestTimeShared.jsx:83` sets each SVG to `width:${width/16}rem` (620/16 = 38.75 rem = 1,240 px) inside the 760 px column. `test-time-compute.css:19` `.ttc-table {min-width:24rem}`, `:32` D15 `min-width:43rem` and `:30` `.ttc-file-path {min-width:18rem}` widen tables the same way. The capture lists 44 sideways scrollers at 1280 and 45 at 390. What a learner loses:
   - D01 at 1280: the answer-group labels "11/2", "15/2", "2/11", "invalid" and the Selected/Evaluation column are cut off (`d01-boundary-cut-1280.png`).
   - D09 search tree at 1280: only branch A is visible. Branch B, including the selected leaf B1 that the readout names, is entirely off-screen (`d09-search-tree-cut-1280.png`). The same applies to D10 and its copies.
   - D13 controller: the FINAL state and the end of "Reserve two final positions before spending thinking allow…" run off the right edge (`d13-controller-cut-1280.png`).
   - D04 at 390: the opportunity plot shows only the N = 1 point and no x-axis beyond 0, so the diminishing curve the section is about is invisible (`d04-opportunity-390.png`). D07, D16, D17, D19 and D20 have the same problem.
   - At 390 with practice disclosures open, the page itself overflows by 140 px. `ovfhunt` traced this to the practice 10 solution "pass@3 is 1−C(7,3)/C(10,3)=1−35/120=17/24", an unbreakable formula that runs off-screen. Set it as display math or put spaces around `=`.
   - Fix: give drawings `width:100%; height:auto` with labels of at least 12 px. Recompose D01, D09, D10 and D13 for narrow columns, for example by stacking tree levels or drawing the controller vertically. Drop the rem `min-width`s on tables.
2. [D] **Practice answers are reachable in labs, the body and shipped programmes.**
   - Practice 1 (p = 0.2, three attempts, iid versus copies): D04 at success 0.2 and N = 3 prints "All fail jointly: 0.8³ = 0.512. Complement: 0.488" and "iid 0.488; identical copies 0.2", which is the whole numeric answer.
   - Practice 7 (width 2, depth 1, then depth 2): D09 Beam width 2 with Expansion depth 1 shows two scored nodes and no completed answer. §7's body already states the depth-2 result ("Width 2 preserves A and selects its .57 leaf after six scored nodes"), and the D09 default drawing prints "0.95 → 0.57" and "0.5 → 0.45".
   - Practice 13 (budget 3, then overhead 1): §12 already gives both answers: "With budget 3, A's cost 1 and B's cost 2 yield expected 1.35" and "At budget 3 with overhead 1, A0+B2 and A1+B1 both yield 1.05; the stated tie rule selects A0+B2". D17 with budget 3 and overhead 1 reproduces it, and `allocation.py` prints `"with_overhead": allocate(TABLE, 3, 1)`.
   - Practice 15 (100 output tokens including 70 reasoning): this is the same case as §14 ("If usage reports 100 output tokens and 70 reasoning tokens, report both counters. The difference 30 is not necessarily…"). D20 draws "100 output tokens / 70 reasoning / 30 other accounting". The T5 half restates §10's `generated_work` rule.
   - Practice 3 (group `0.25`, `1/4`, `2/8`, `Answer: 1/4`, `1/0`, prose) and practice 5 (two 3s at 0.55, one 4 at 0.9; best, sum and mean) are, almost literally, the first checks in `verify_finite.py`. That file is in the download bundle, and the README tells learners to run it. It runs `(".25", "1/4", "2/8", "Answer: 1/4")` → 1/4 and `("1/0", "roughly .25", …)` → invalid, then `pool = [Candidate("A","3",.55), Candidate("B","4",.9), Candidate("C","3",.55)]` and asserts best → 4, weighted → 3, mean → 4.
   - Fix: give practice 1 a p off the 0.05 grid or N > 8 (for example 0.23 and N = 10). Give practice 7 a changed tree or new scores. Change practice 13 to budget 4 with overhead 2, or a new table. Give practice 15 new counters (for example 240 including 190 reasoning). Change the `verify_finite.py` cases, or the practice values, so they differ.
3. [E] **Missing spaces in learner text** (manuscript typos rendered as-is):
   - §6 "beats C's.9"
   - §10 "top-p0.95" (also in practice 16)
   - §12 "at mostB−h", "takes A's0.3, then B's0.2"
   - Practice 2 "(0.38 correct,0.34 wrong,0.28 wrong)" and "(0.38 correct,0.42 wrong,0.20 wrong)"
   - Practice 4 "changes fromA toC"
   - Practice 13 "chooses[1, 2]", "and[1, 1]", "choose[0, 2]", "and[1, 1] give"
   - The README has the same problem: "Python3.12+", "Python3.12", "first12", "has300 outputs:12 greedy and288 sampled", "temperature0.8/top-p0.95/top-k0".
   - Fix in `lesson.md` and the README, then re-render.
4. [B] **Process and revision words in learner text, lab labels and downloads.** These are the instances that describe authoring or runs; "retained" in the search or revision sense (branches or responses kept by a policy) is subject matter and is not listed.
   - **retained** (run sense): opening "their actual retained outputs"; §2 "the environment used for the retained example"; §10 "The retained data and outputs already support analysis", "the retained calls are serial observations"; §11 "In our retained pools", "The retained 2000 resamples", "use retained outputs"; §14 "The retained lesson checks use supplied response fixtures"; practice 7 "Use the retained PRM tree"; practice 10 "A retained pool of ten"; practice 12 "all raw outputs were retained"; Program files "the actual retained generation journal/summary" and the table row "Actual retained outputs and results".
   - D20 table heading "Response paths → retained observation" and caption "UNSENT requests and a SUPPLIED accounting example".
   - **supplied** (29): §2 caption "Supplied …" and "supplied scheduling inputs", "Each supplied job"; §4 "must be supplied by the verifier's training target"; §7 "imports the exact supplied PRM files"; §8 "each supplied revision", "replace the supplied trace", and a D11 caption beginning "Supplied …"; §9 D13 caption "This supplied token source", "using supplied token segments", "all supplied final tokens"; §10 "a supplied decoder-start position", "excludes the supplied decoder-start position"; §12 "were supplied for a planning exercise"; §14 D20 label "SUPPLIED …"; practices 8, 15 and 16; Program files "Supplied response fixtures". The code docstrings say the same: budgeting.py "Times are supplied scheduling examples", revision.py "a supplied trace", budget_controller.py "Supplied token-source/controller model", search_budget.py "Both prerequisite files are supplied unchanged", prepare_data.py "the supplied data directory".
   - **fixtures**: §14 "supplied response fixtures"; Program files "Supplied response fixtures and intercepted-transport checks".
   - **recorded**: D14 caption "… recorded … Flan-T5-small"; practice 16 "recorded source hash".
   - **original** (process sense): §10 "The original GSM8K repository", "IDs preserve the original zero-based test-row index"; practice 13 "original budget 3"; practice 16 "the supplied original driver correctly refuses"; `sample_hf.py` "Protocol requires first12 original rows in order" (also a missing space).
   - **prescribed**: §10 "To reproduce the prescribed study".
   - **preserved**: §10 "it preserved the stored untied arrays".
   - Authoring history in learner text: §10 "An initial local attempt failed a byte-hash check because line endings differed … the corrected run kept identical questions, prompts and settings".
   - The download folder is named `observations-r2/`; the "-r2" is a revision label in a learner path, repeated in the README and the Program files table.
   - README: "The retained native experiment used…", "The original study has300 outputs", "The retained journal, completion hash and `summary.json`", "The published completion record includes only the journal identity and output count needed for analysis; local model configuration/protocol records remain in the research evidence" (pure process), "The journal and numerical summary are exact copies".
   - Fix: describe the subject, for example "the saved outputs", "the declared durations", "the twelve saved pools", "a decoder-start position the model does not generate". Rename the folder to `observations/` and remove the README process paragraph and the §10 history sentence.
5. [E] **Mid-token splits at 390** (`overflow-wrap:anywhere`). Inline code: §7 `prerequisite/prm_sea|rch.py`, `prerequisite/prm_con|tracts.py`; §10 revision `0fc9ddf78a1e988dac52|e2dac162b0ede4fd74ab`; §14 `message.reasoning_co|ntent`. In the Program files table, the file names split at **every** width, including 1280: `decision_risk.|py`, `budget_cont|roller.py`, `search_budg|et.py`, `prm_search.p|y`, `prm_contract|s.py`, `prepare_data|.py`, `provider_bud|get.py`, `provider_con|tracts.py`, `verify_finite.|py`. Fix: let the file column size to its longest name, or break only at `_`, `/` or `.`.
6. [C/E] **Control distance at 390 with 32 px text** (remount-safe, measured after the saved data loaded, counting every changed element; `control-distance-390.json`). Nine of 21 operating controls in six labs are more than one 844 px viewport from an element they change:
   - D14 Question select: 3,434 px. D14 Seed: 2,271 px. D14 Candidates N: 2,034 px. The candidate table and caption sit far above the three selects.
   - D07 Number of votes: 2,483 px, to the distribution-1 table rows.
   - D04 Candidates N: 2,255 px. D04 success probability: 1,762 px, to the attempt tokens above the plot.
   - D16 Observed cost axis: 1,430 px, to the plot.
   - D05 Candidate C score: 941 px. D13 Available context positions: 859 px.
   - Fix: put each lab's controls directly under the drawing they change. Move D04's attempt-token row, and D07's two tables, below the controls or next to the plot. Put D14's selects above its candidate table.

## Diagram and illustration gaps

1. Best-of-N versus voting on the same pool (§4–§6, D05/D06). These are currently a score bar list and an answer-group drawing in separate figures. The §6 comparison of sum, mean and maximum is only prose (".7+.65=1.35 beats .9; mean .675 vs .9"). Proposed drawing: one pool of A–E kept in candidate colours. Below it, three side-by-side aggregation columns (max score, summed mass, mean score), each with stacked bars for the 11/2 and 15/2 groups and the winner outlined. This shows that the policy, not the pool, changes the answer.
2. Pass@k versus realized prefix versus selected correctness (§11). This is currently formula and prose; D15 and D16 show outcomes but not the three quantities for one pool. Proposed drawing: one 8-attempt pool as eight cells with c = 2 correct marked. Show a bracket over the first k = 2 cells (prefix opportunity 0 or 1); a grid of all 28 two-subsets with the 13 that contain a correct cell highlighted (13/28); and an arrow to the selector's single returned cell (selected correctness).

## Minor findings

1. D09 and D10 tree edges run through node labels: the root edges cross "2(x+1)=8", and A's dashed child edges cross "2x=6 / 0.6 → 0.6". The capture flags the same for B, B1 and x=4 (`d09-search-tree-cut-1280.png`). Put the step text beside the node, away from the edges.
2. The D13 readout prints the raw identifier "Stop: thinking_cap". Say "stopped at the thinking cap".
3. The D18 "router / blocked leakage" labels touch their arrows (capture `path-box-near-text`).
4. `summary.json` in the bundle is 1.1 MB. Consider whether learners need the full per-sample summary in addition to `generations.jsonl`.

## Verified clean

- Recomputed with Python -B (`scratchpad/review/b201/tt/recompute.py`): §2 180 prompt positions and 60 generated tokens; §3 0.7599; §5 binary 0.57475 and plurality 0.465212 at N = 7 by exact enumeration with first-occurrence ties; §6 absolute risks 3.2, 2.8, 6.8; §7 0.57 and 0.45; §11 pass@2 13/28 and averaged 0.347%, 1.389%, 2.778%; §12 1.35 [1,2], 1.05 [0,2] with overhead 1, 0.60 at budget 0, greedy 0.5 versus 0.9; §13 a = 12 and 3. All practice solutions also recompute: 1 0.488; 2 0.68256; 6 4.05, 3.75, 4.95 and 35; 7 15; 10 17/24; 13 [1,2]; 14 11 and 4.
- Practices 2, 4, 6, 8, 9, 10, 11, 12, 14 and 16 cannot be reproduced by lab controls. D07 has fixed distributions. D05 changes only C's score. D08 has a fixed distribution. D11 has a fixed trace. D02 durations are fixed at 2 s. The D13 reserve is fixed at 2 and the cap at most 6. D19 has X = 100.
- The opening and the measured experiment are honest: the flat N1/N4/N8 result, the abstention denominator, the question-level bootstrap and the gold-blind selector are taught and shown.
- No raw TeX, `_` or `^` in prose; the raw-scan hits are code blocks and a MathML annotation.
- No select option is clipped at 390, 768 or 1280 (six selects), and there are no number fields.
- No literal undefined, NaN or None in lab states, including the extremes p = 0, N = 1, cap 0 and context 2. The §13 phrase "the multiplier is undefined" is a correct mathematical statement.
- No page overflow at 768 or 1280, or at 390 with disclosures closed.

## Corrections

Fixer pass, 2026-12-07 (targeted). The generator reproduced the topic file byte for byte from the unchanged manuscript (checked on a scratch copy), so prose fixes were made in `lesson.md`, the pin in `scripts/render-test-time-lesson.mjs` was updated, and `src/learn/data/topics/test-time-compute.jsx` was regenerated (identical to the regenerated `lesson.jsx` apart from import paths). Figures and labs were changed in the `TestTime*.jsx` lab files and `test-time-compute.css` (used only by this topic).

### Material findings

1. **Fixed-width drawings.** `Drawing` in `TestTimeShared.jsx` is now a measured canvas: each SVG is laid out in CSS pixels at the column width, with labels at max(13 px, min(0.8 rem, width/28)) and a dark halo. No rem `min-width` remains on drawings or tables. Recomposed for narrow columns: D01 (candidates → groups in two columns, then selection and the evaluation line stacked below), D09/D10 (the PRM tree is now an indented outline; step text and scores sit to the right of each node, clear of every connector), D10 shared-versus-separate sketch (side by side when wide, stacked when narrow), D13 (controller drawn vertically, the reserve sentence moved to HTML), D02, D03, D05 (score bars now an SVG in fixed candidate order), D06, D11, D12, D17 counterexample, D18 (vertical flow), D19, D20, and the shared `Plot` (D04, D07, D16, D17). Static tables wrap and become labelled cards when they would not fit (D15, D17, D20 and both Markdown tables); live tables are compact SVG tables (see 6). Measured at 390/768/1280 with a 32 px default font and at 1280 with 16 px: no page overflow, no text outside the viewport except inside code blocks and display equations, no sideways scroller other than code blocks and display equations, smallest drawing label 13 px at 390 and 24.7–25.6 px at 768/1280. The practice 10 formula now has spaces around every operator. Inline math that could not wrap at 390 (§3 `1−.7⁴=.7599`, §3 `p(1−p)^N`, §5 `(.4,.35,.25)`, §12 `F_i(b)` recurrence) was rewritten as prose or display math.
2. **Practice leaks.**
   - Practice 1: p = 0.23 with ten attempts (D04 reaches only multiples of 0.05 and N ≤ 8). Answer 1 − 0.77¹⁰ ≈ 0.92673; copies 0.23.
   - Practice 7: a different three-proposal tree (P, Q, R) that the labs cannot draw. Depth 1 scores three nodes, no completed answer; depth 2 scores seven and returns the wrong leaf R1 (0.42) while the pruned correct P1 would have scored 0.45.
   - Practice 13: a second table (P 0.45/0.60/0.85, Q 0.25/0.55/0.60), budget 2: [1, 1] 1.15; overhead 1: [0, 1] 1.00; Q's cost-2 value raised to 0.80: [0, 2] 1.25. None of these values (or their means) is reachable in D17 or printed by `allocation.py`.
   - Practice 15: counters 240 including 190 reasoning; the T5 half now has an emitted PAD before EOS and three post-EOS pads (generated work 5), so it applies rather than restates §10.
   - Practices 3 and 5: new setups (seven strings around 3/2 with a two-marker `Answer:` case, `1.5 kg`, `3/0` and `Answer: 7/2`; scores 0.35/0.45 for 12 against 0.6 for 9). `verify_finite.py` was left unchanged.
   - `practice-leak-check.py` in this folder recomputes the changed answers, checks the body text, the D04/D17 reachable values, the bundled program outputs and `verify_finite.py`; result `practice-leak-check.json` (no failures). The two added drawings (D21, D22) use the body's own pool and n = 8, c = 2, k = 2, not any practice setup.
3. **Missing spaces.** Fixed in the manuscript ("C's .9", "top-p 0.95", "at most B − h", "A's 0.3, then B's 0.2", practice 2 lists, "from A to C", the practice 13 index lists, "k = 1, 4, 8", operator spacing in practices 2, 6, 8, 9, 10, 11, 14) and in the README ("Python 3.12", "first 12", "300 outputs: 12 greedy and 288 sampled", "temperature 0.8, top-p 0.95").
4. **Process words.** Removed or replaced throughout the manuscript, lab captions, labels, slider names, readouts, README and program docstrings ("retained" in the run sense, "supplied", "fixtures", "recorded", "original", "prescribed", "preserved", "unchanged"). The §10 line-ending history sentence and the README "research evidence" paragraph were removed. `observations-r2/` was renamed `observations/` (page link, README command, Program files table and zip updated). D20's caption and column heading were rewritten. Program edits were limited to docstrings and string literals (AST-identical apart from string constants): `budgeting.py`, `revision.py`, `budget_controller.py`, `search_budget.py`, `prepare_data.py`, `evaluate.py`, `probability.py`, `provider_contracts.py`. All runnable programs were rerun: stdout unchanged except the two edited `scope` strings and one check name; `evaluate.py --observations observations` reproduces `summary.json` byte for byte; `verify_finite.py` passes 342 checks. `sample_hf.py` was not edited: its SHA-256 is pinned in `observations/protocol.json` and it cannot run here (needs the model), so its error strings ("first12 original rows") stay. The zip was rebuilt from the folder (same entry order and metadata; every entry byte-identical to the served file); the docs copy of the zip was replaced with the same bytes.
5. **Mid-token splits.** `.ttc-flow code` and table links no longer use `overflow-wrap:anywhere`; the generator inserts `<wbr>` after `.`, `/` and `_` in long inline code and in long file-name link text, and D20 field names use a `Path` element with the same break points. The 40-character revision hash in §10 prose was shortened to `0fc9ddf` (the full hash stays in the download command). Program files table cells now wrap at word boundaries and become cards at 390.
6. **Control distance.** Controls now sit directly under the drawing they change, with readouts after them: D04 (plot → controls → readout → formula → compact per-attempt chips), D05 (bars → slider → readout), D07 (plot → select → class table), D13 (diagram → token trace → controls → readout), D14 (question text → three selects → candidate table → readout → evaluation line), D16 (plot → select → readout → table), plus D02, D08, D09, D11, D12, D17 in the same order. Live tables that became tall labelled cards at 390 (D07, D08, D11, D14, D16) are now compact SVG tables (`SvgTable`: columns size to content, two-line rows when narrow, 13 px minimum), which keeps every changed element within one screen. D14's answer-group chip row duplicated the table's Group column (now outlined for the selected group) and was removed; D07's two token rows and tables became one five-column table. Measured with the remount-safe per-control tool (every slider step and every select option, every changed element, after the saved data loaded) at 390, 768 and 1280 with a 32 px font: all 21 controls are within one viewport of every element they change. Largest gaps at 390: D14 Question select 779 px, D04 Candidates N 712 px, D04 success probability 678 px, D13 context 517 px, D16 501 px; all others under 350 px. At 768/1280 the largest is D14 at 482/402 px. Evidence: `ctrl-390.json`, `ctrl-768.json`, `ctrl-1280.json` in this folder.

### Checks added from the coordinator's notes

- Every shell block now has a learner-facing file name (`setup-environment.sh`, `run-probability.sh`, `run-selection.sh`, `run-search-budget.sh`, `repeat-study.sh`, `provider-requests.sh`), set by the generator; program blocks already use their file names.
- The lesson CSS has no container query that shrinks text; drawing labels have a 13 px floor. Checked at 390 and 1280 with a 16 px default font as well as 32 px.
- Range inputs sit in flex-column labels (not grid labels) with `width:100%` and `min-width:0`; direct loads at 390 report no horizontal overflow (`scrollWidth = clientWidth`).
- Label/stroke checker (every slider step, two-slider labs as full grids, every select option) at 390, 768 and 1280: no stroke through a label, no overlap, no label outside its drawing, no label below 12 px, no console errors.

### Diagram gaps

1. Added **D21 Aggregation** in §6: the same eligible pool under highest single score, summed score (stacked in candidate colours) and mean score, one scale, winner outlined; stacks vertically when narrow.
2. Added **D22 PassAtK** in §11: eight attempts with two correct, the first-two prefix bracket (prefix opportunity 0), the triangle of all 28 pairs with the 13 that contain a correct attempt shaded (pass@2 = 13/28), and the selector's returned attempt outlined (selected correctness 0). Both are wired through new D21/D22 markers in the generator; D01–D20 keep their numbers.

### Minor findings

1. Tree edges through labels: fixed by the indented tree layout (labels never share space with connectors); the label/stroke checker reports no hits in any state.
2. D13 readout now says "Thinking stopped at the allowance" or "The thinking segments ended before the allowance ran out".
3. D18 redrawn as a vertical flow; labels sit beside arrows with clear space; checker reports no hits.
4. `summary.json` (1.1 MB) kept: it is the evaluation output that `evaluate.py` reproduces byte for byte and the README tells learners to compare against; removing it would leave the bundle without the result the page reports.

### Removed on purpose

- §10: the sentence about an initial local hash failure caused by line endings (authoring history).
- §10 prose: the full 40-character revision hash (still in the command block and README).
- README: the paragraph about records kept in "research evidence".

## Closure

Closure review, 2026-12-08 (round 1, independent). Verdict: **ACCEPT** (no blocking defects; minors below).

Server http://localhost:4796/learn/topic/test-time-compute-scaling, dist `dist-review211` (build started 02:09:34, finished 02:12:20). Scratch: `scratchpad/closure/ttc211/` (scripts `sweep.cjs`, `shots.cjs`, `ctrlgap.cjs`, `textscan.cjs`, `recompute.py`, `zipcheck.py`; results and screenshots in `out/`).

### Freshness, ledger and generator

- `ledger-row-proposal.json` lists 39 `row.content.files` (not 36). I recomputed all 39 raw-byte SHA-256 hashes: all match. Every file's mtime is before 02:09:34; the newest are `TestTimeSelection.jsx` and `TestTimeEvidence.jsx` (02:02:57).
- The served bundle `dist-review211/learn/examples/test-time-compute/` and `learn-assets/test-time-compute/observations.json` are byte-identical to `public/`.
- I ran a copy of `scripts/render-test-time-lesson.mjs` that writes only to scratch (`ttc211/gen/`). It reproduces `lesson.jsx` and `runtime-compatibility.json` byte for byte. After rewriting the import paths, it also reproduces `src/learn/data/topics/test-time-compute.jsx` byte for byte. The manuscript pin `f6b0e3f4…` matches.

### Material findings

1. **Fixed-width drawings: closed.** I loaded the page directly with a real 32 px default font (html 32px confirmed) at 390, 768 and 1280, and with 16 px at 1280. At every width `scrollWidth = clientWidth` (390 is exactly 390 wide), and there is no page overflow, including with all 34 disclosures open. The only sideways scrollers are code blocks and KaTeX display equations (the shared follow-up). These are §3, §5, §6, §12 (two) and §13 at 390, `max…subject to` and `X+aY…` at 768, and `X+aY…` at 1280. No drawing or table scrolls. I swept the full grid of every slider step and every select option in every lab: D04 21×8, D13 7×9, D14 12×3×3, D17 5×5, D19 10×7, D12 4×4, and every other lab. In each state, at 390, 768 and 1280 with 32 px and at 1280 with 16 px, I checked labels below 12 px (SVG and HTML), labels outside their drawing, label overlaps, strokes or later fills over labels, content outside the figure, and literal undefined, NaN, Infinity or null. There were 0 hits and 0 console or page errors. The smallest label is 13 px. I looked at every figure at 390 and spot-checked 768 and 1280 at 32 px and 1280 at 16 px (`out/fig-*`): D01, D09 and D10 (indented tree, every state), D13 (vertical controller, both clamp ends), D04, D07, D16, D17, D19 and D20 are fully visible and readable. Tables and drawings are styled at 16 px.
2. **Practice leaks: closed.** I recomputed every practice with Python -B (`recompute.py`): 1 0.92673 and 0.23; 2 0.68256; 3 four votes for 3/2 and one for 7/2 (checked with the bundled `canonical_answer`); 5 9/12/9; 6 0.55/0.85/0.60, 4.05/3.75/4.95, 35; 7 three nodes, then seven, R1 at 0.42 versus pruned P1 at 0.45, 15; 8 6 s and 3 s; 9 5; 10 17/24; 11 0.5, 2/3, 0.75; 13 [1,1] 1.15, [0,1] 1.00, [0,2] 1.25; 14 11 and 4; 15 generated work 5. All agree with the solutions. I leak-checked every practice against the body, the labs' reachable states (D04 p on the 0.05 grid with N ≤ 8; D17's fixed A/B table; D13 reserve 2 and cap ≤ 6; D19 X = 100, where a = 11 is unreachable), drawing labels, the bundled programs and their outputs, `summary.json` and `verify_finite.py`. No practice setup or answer is reproduced. `verify_finite.py` no longer matches practices 3 and 5. Its T5 case `[0,3,0,1,0,0]` differs from practice 15, and its pass@k enumeration stops at n = 8, while practice 10 uses n = 10.
3. **Missing spaces: closed** in the manuscript, README and rendered text (scan of `lesson.md` and README, plus rendered text). The remaining code-string exceptions are listed under minors.
4. **Process words: closed for learner text.** The rendered-page scan at 390/32 px and 1280/16 px (`out/textscan-*.json`) finds 22 hits. All prose hits have their plain meaning ("accepted decimal", "freeze that policy", "Prompt tokens are recorded separately", "a new experiment"). The code hits are minors below. `observations/` is renamed in the page, README, zip and served copy, and nothing served contains `observations-r2`.
5. **Mid-token splits: closed.** There are no mid-word splits at 390/32 px or at 1280/16 px; every break is after a hyphen. All six select boxes fit their longest option.
6. **Control distance: closed.** I measured remount-safe with `ctrlgap.cjs`, derived from `ds198/tools/ctrlremount.cjs`. It re-finds each control by figure and control index after the saved data loads, covers every step and option and Reset, and counts every changed element. No control was lost. Gaps at 390: D14 Question 779, D04 N 712, D13 Reset 714, D04 p 678, D16 Cost axis 501; everything else is ≤ 489. All are under 844. At 768 and 1280 (D04/D13/D14/D16), the largest gap is 429 px. I measured gaps to the nearest edge of each changed SVG table. When each row text inside the D14 SVG table is counted separately instead, the farthest row at question 12 is 1,103 px. The rule measures to the nearest table edge, which is 779, so this does not count (`out/ctrlgap-390-svgtext.log`).

### Diagram gaps

- D21 (§6) and D22 (§11) match the body. The max/sum/mean bars are 0.7/0.9/0.3, 1.35/0.9/0.3 and 0.675/0.9/0.3 on one 0–1.4 scale, and the winners are 15/2, 11/2 and 15/2. D22 shades 13 of 28 cells (column 4 rows 1–3, row 4 columns 5–8, column 7 rows 1–3 and 5–6, and cell 7–8). It brackets the prefix with opportunity 0 and outlines attempt 5. Both are readable at 390, 768 and 1280.

### Minors from round 1 and the fixer's judgement points

1. D09/D10 edges through labels, the D13 raw identifier and D18 labels touching arrows are closed. My checker reports no hits, and I checked by eye.
2. Point 1 (`sample_hf.py`): its SHA-256 `dbd63cd0…` equals `observations/protocol.json` `program_sha256`, so the pin is real. I did not run it, because it loads model weights. Accepted with the recorded reason.
3. Point 2: `npm run check:repository` and `npm run check:content` both pass, and neither references the old `scripts/*test-time*` verifiers. Not blocking.
4. Point 3: `evaluate.py --observations observations` (offline, about 1 s) reproduces `summary.json` byte for byte. The served `observations.json` matches its summary and candidates exactly. Keeping it is accepted.
5. Point 4: the docs `programs/` folder still has `observations-r2/` (complete.json, protocol.json, resolved-config.json), and its `observations/` has `failure.txt`. Neither is served or zipped. Not blocking.
6. Programme reruns in a scratch copy: `budgeting`, `probability`, `selection`, `decision_risk`, `allocation`, `budget_controller`, `revision`, `search_budget --prm-dir prerequisite` (local torch), `provider_contracts` and `verify_finite` (342 checks) all run. Their outputs agree with every number the prose states (.7599; 15/2 versus 11/2; 3.2/2.8/6.8; 1.35 [1,2], 1.05 [0,2], 0.60; B1 0.45 after four nodes, A1 after six; 180/60; a = 12 and 3). The page shows no output blocks. All 18 code blocks have learner-facing file names, and none is `-example-NN`. The zip has 25 entries, each byte-identical to the served file. No served or zipped file contains local paths, "scratch", "AppData" or a traceback.
7. CSS braces balance (44/44). `find-jsx-comma-text.mjs` is clean on the topic file and the five lab files.

### Remaining minors (non-blocking)

- M1. Shown code keeps "first12" and process-sounding strings: `sample_hf.py` ("Expected the supplied T5 decoder-start position", "Protocol requires first12 original rows in order"; hash-pinned) and `prepare_data.py` (`"selection": "first12 source rows…"`, which is written verbatim into the bundled `data/source.json`). Both are tied to pinned or bundled bytes. Change them only together with a new protocol pin and a regenerated data record.
- M2. The download-only `provider_contracts.py` uses test values "supplied-model", "supplied prompt" and a `fixture` variable. The `prerequisite/` copies (byte copies of the PRM lesson) say "fixtures" in a comment and a scope string. Optional rewording.
- M3. In the D10 shared-versus-separate sketch (stacked at 390 and 768), the "Root 1/2 budget" labels sit about 4 px under the thick budget bars, with "Separate roots: each keeps its own cut" directly beneath. The labels are legible and not crossed, but the spacing is tight (`out/crop-d10.png`).
- M4. Code blocks and KaTeX display equations scroll sideways at 390 and 768, and `X+aY=M(X+Y)…` also at 1280 with 32 px (shared follow-up).
- M5. Housekeeping: the docs `programs/observations-r2/` and the old `scripts/*test-time*` verifiers pin old paths and hashes. The ledger row lists 39 content files.

Coverage limits: I did not run `sample_hf.py` or `prepare_data.py`, which need model weights or network. Control distance at 768 and 1280 covers D04, D13, D14 and D16, the labs with the largest gaps at 390; the other labs measure under 500 px at 390.
