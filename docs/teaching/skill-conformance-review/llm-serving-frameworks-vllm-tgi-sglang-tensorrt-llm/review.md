# LLM Serving Frameworks (vLLM, TGI, SGLang, TensorRT-LLM) — skill-conformance review

Reviewed: 2026-12-02, source as of commit 3f426dcd plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed (all unmodified since 2026-09-28):
- `src/learn/data/topics/llm-serving-frameworks-vllm-tgi-sglang-tensorrt-llm.jsx` (2026-09-28 10:51);
- `src/learn/components/lesson-labs/ServingFrameworkLabs.jsx` (2026-09-28 11:08), `src/learn/data/serving-framework-models.js`, shared `NeuralLessonElements.jsx`, `neural-lesson-neutral.css`, `LessonElements.jsx` (2026-11-27 15:35);
- `public/learn-code/llm-serving-frameworks-vllm-tgi-sglang-tensorrt-llm/kv_cache_bridge.py`, `serving_scheduler.py`, `serving_client.py`.

Build checked: `dist-review11` on http://localhost:4798. `index.html` is dated 2026-11-28 13:04; every topic source and lab component is older (newest topic file 2026-09-28; shared `LessonElements.jsx` 2026-11-27), so the rendered page is current and the source was judged as rendered.

Ledger: revision 1, both phases complete on 2026-09-28 (record `docs/teaching/core-frameworks/llm-serving-frameworks-vllm-tgi-sglang-tensorrt-llm/design.md`, plus `independent-review.md`, `native-evidence.json`); shared presentation reviews 2026-10-22 (reader text size) and 2026-11-27 (tables, code); `nextAction` "None for this completed module request". `scope.json`: "current-but-pre-skill-update". No unfinished plan or redesign for this lesson exists in `docs/teaching/` (the core-frameworks README lists it as complete; the handoff does not mention it).

Classification: **older revision that needs a reading-flow rework**, not targeted fixes.
- Two framed `.neural-lab` cards (11 px "LIVE EXPLORATION" eyebrow, 21 px H3), controls above their output, slider + number input pairs for every numeric control.
- No SVG anywhere on the page. `ServingPhasesFigure` is four bordered text boxes with "→" glyphs (a text-box "figure"); the page-map "drawing" is bordered cards reading "Logical 0 → P0"; the schedule is three cards and two fixed-14 px tables.

Programme reruns (Python 3.12.8, torch 2.6.0+cu124, transformers 5.5.4; nothing installed; the page pins torch 2.14.0 / transformers 5.17.0):
- `serving_scheduler.py` runs here; its stdout is value-identical to the run recorded in `native-evidence.json` (every event, completion and page count).
- `kv_cache_bridge.py` runs here (about 55 s on the busy machine); attention_error 2.220446049250313e-16, model_logits_error 1.4901161193847656e-08, cache_length 7, preallocated_values 56, identical to the recorded run.
- `serving_client.py` needs a running chat-completions server; not runnable here (and correctly not claimed).
- The page shows **no programme output block**, so there is no shown output to reproduce and nothing hand-written as stdout. The prose numbers that come from the programmes (P4/P2 trace, waits 1 vs 4, 3 pages/12 slots/8 positions/4 slack) were recomputed and match.

Evidence: `scratchpad/review/cf1518/srv/` (`cap/` screenshots and reports at 390/768/1280 with a real 32 px default font, `selects.out`, `scan.json`, `runall.out`, `words.out`), `scratchpad/review/cf1518/run/srv/` (`sched.out`, `kv.out`), `scratchpad/review/cf1518/recompute.out`. Screenshots in this folder: `phases-figure-textboxes-1280-32px.png`, `schedule-lab-cards-14px-tables-1280-32px.png`.

## Material findings

1. [C] The basic objects are never drawn. Prefill/decode with a growing KV cache, logical-to-physical page mapping, and the continuous-batching timeline are the canonical pictures of this topic (PagedAttention's block-table figure; the iteration Gantt of continuous vs static batching; the causal triangle with one new decode row). The page has text tiles and tables instead: `ServingPhasesFigure` is four bordered sentences joined by "→" (and breaks "append/rea|d" mid-word at 1280/32 px, `phases-figure-textboxes-1280-32px.png`); `CachePagesLab` prints cards "Logical 1 → P1 / Owned by this request" with a dot strip, with no physical pool and no arrows; `ServingScheduleLab` shows one iteration as three text cards plus a 5-column table. Fix: diagram gaps 1–4.
2. [D] Practice 1 ("Count unique storage": lengths 9 and 6, block 4, prefix 5) is reachable in `CachePagesLab`: A = 9, B = 6, page 4, prefix 5 prints "Shared complete pages: 1" and "4 physical pages · 16 slots · 11 unique populated positions · 5 unused slots", the whole solution. Fix: change the practice to something the lab cannot represent (three requests sharing a prefix, or copy-on-write of a diverging partial block with a refcount), or cap the lab so the practice tuple is unreachable and change the numbers.
3. [C]/[E] Reading flow, lab structure and fixed text: both labs are framed cards with an eyebrow and H3; controls sit above the result; each numeric control is a slider plus a duplicate number box; `ServingScheduleLab` has five controls including "Inspect iteration", which the full trace table makes redundant, and shows the same trace twice (cards + table). The lab tables are fixed 14 px against 32 px prose (`schedule-lab-cards-14px-tables-1280-32px.png`); the eyebrow is 11 px. At 390 px the work-trace table (500 > 324 px) and the results table (400 > 324 px) scroll sideways. The admission select clips both options at every width ("Wait for entire resident batch" 457 px in 254–287 px; "Continuous admission" 340 px; `selects.out`). Fix: unframed labs; drawing first, then one compact control row (A prompt length, B arrival, budget, policy as two buttons); drop the inspect stepper and the duplicate number boxes; tables in rem or removed in favour of the drawn timeline.
4. [B] One symbol with two meanings: "P" is a physical page in §3 ("P0 means physical page 0", "Logical 1 → P1") and a prefill chunk in §4 ("A uses P4 at iteration 0", "P2", "P1"), on the same page and in adjacent labs. "P1" means both "physical page 1" and "prefill one position". Fix: name pages "page 0…" (or "#0") and keep P/D for scheduled work, or vice versa.
5. [B] Author/process language and revision words attached to programmes and runs: "the supplied client deliberately uses a complete response"; "This hardware branch is documented, not claimed executed on the CPU-only verification machine"; "It owns the new cache mechanism while reusing attention arithmetic"; "The later queueing and distributed-serving owners derive those broader capacity models"; "That is a property of this fixture and policy"; "compare with the executed tiny-model bridge"; "Checked 28 September 2026: …". Fix: subject wording ("the client below waits for the complete response", "this command needs a supported GPU machine", "the queueing lesson derives…", "this example and policy"), and move the check date out of learner text.
6. [E] Internal file names reach the learner: the two unnamed bash blocks are labelled and downloaded as `llm-serving-frameworks-vllm-tgi-sglang-tensorrt-llm-example-02.sh` and `…-example-04.sh` (also in the file index). Fix: give both blocks a `filename` (`install_and_run.sh`, `launch_vllm.sh`).

## Diagram and illustration gaps

1. Prefill vs decode with the KV cache (§2) — currently prose and the four text boxes. Proposed drawing: prompt tokens A, B, C on a row; prefill as the 3 × 3 causal triangle with K/V columns written into a cache strip (Kₐ…, one hue per token); the first output D taken from C's logits; then decode as a single new query row for D reading four cached K/V columns, with the cache strip extended by one column. Label "computed once, reused" on old columns and "read grows with history" on the row. The 128-bytes-per-token count (2 × layers × KV heads × width × 4 B) as a small dimension label beside one cache column.
2. Logical block table → physical pages (§3, replaces the card lab's output) — proposed drawing: requests A (5 positions) and B (3) as rows of logical blocks of 4 slots (filled vs empty slots), arrows into a physical pool drawn as numbered pages in scattered order, unused tail slots hatched; with a shared prefix, both A and B arrows land on the same physical page (refcount 2, "read-only"); a diverging partial block drawn as two separate pages (copy-on-write). Controls (A, B, page size, prefix) directly under it.
3. Continuous vs static batching timeline (§4, replaces the three cards) — proposed drawing: requests A, B, C as lanes, iterations 0–5 as columns, each cell a P(n)/D chip sized by work units within the 4-unit budget bar; arrival ticks and first-token markers per lane; the static-batch variant drawn beneath with B's idle wait shaded, so the "1 vs 4" first-token wait is visible.
4. Service layers (§1) — currently prose. Proposed drawing: stacked layers (application → endpoint/transport → engine: scheduler + KV manager → model kernels) with one request crossing them: messages → template → token IDs at the endpoint, admission and page allocation in the engine, release on stop/cancel.
5. Parallelism choices (§5) — prose only; nice-to-have: one layer split across two devices (tensor), layers split across devices (pipeline) and two full replicas, each with its communication arrow.

## Minor findings

1. §2 subscripts mix alphabets for tokens A, B, C, D: "Kₐ, Kᵦ (Greek beta), K𝒸, K𝒹 (math script)". Use Kᴬ… or K_A rendered consistently (e.g. "K(A)").
2. LessonIntro has no `prerequisites`/`exampleKind`; the prerequisites sit in a separate opening paragraph.
3. Code blocks scroll sideways at all widths (`pip install …`, `vllm serve …`): shared follow-up, noted, not blocking.
4. The site chrome (published badge, "Mark as complete") paints green; shared, outside this lesson.

## Verified clean

- Coverage: the six blueprint outcomes are taught (cache parity, paged memory and prefixes, prefill/decode scheduling and first-token boundary, settings from workload, finish reason/usage contract, measurement design); the four blueprint misconceptions are addressed explicitly.
- Correctness: KV bytes 2 × 2 × 2 × 4 × 4 = 128 per token, 128,000 for 1000; A = 5, B = 3, page 4 → 3 pages, 12 slots, 8 positions, 4 slack; the scheduler narrative (P4; P2 + P2; first outputs at boundary 2; B finishes at 3; C enters at 3; first-token wait 1 continuous vs 4 fixed) matches `serving_scheduler.py`; practice 1 solution (4 pages, 16 slots, 11 useful, 5 slack) and practice 2 mask (query 0 reads 0…p, query 1 reads 0…p+1) are correct (`recompute.out`). The 1 × T top-left causal-mask trap is a real `scaled_dot_product_attention(is_causal=True)` behaviour. TGI maintenance mode and TensorRT-LLM's LLM API/`trtllm-serve` match current documentation.
- Control sweep (`labelcheck-fill`: 34 cache-lab and 42 schedule-lab states, each control at its ends and quarter points plus every select option, at 390 and 1280): 0 issues, no literal undefined/NaN/Infinity, no error. Neither lab has an SVG, so the per-control distance tool has no drawing to measure (all 18 controls report "no drawing", finding 1). Smallest text: 11 px eyebrow; lab tables 14 px (median 14 px in the schedule lab) against 32 px prose.
- `node scripts/find-jsx-comma-text.mjs`: no hits. JSX run-on scan: only attribute/`{" "}` false positives; rendered text has no run-ons. No raw `_`, `^` or TeX; no literal undefined/null/NaN/Infinity; no page overflow; 0 console errors at 390/768/1280 (html computed 32px). No prediction, reveal or graded gates; no practice presets. All three practice solutions were opened and read.

## Corrections

Fixer, 2026-12-02. The lesson was rebuilt as an unframed reading flow, modelled on gpu-accelerated-computing (gpu-computing), vector-databases, computer-vision-libraries, dbscan and bias–variance.

Files:
- Rewritten: `src/learn/data/topics/llm-serving-frameworks-vllm-tgi-sglang-tensorrt-llm.jsx` and `src/learn/components/lesson-labs/ServingFrameworkLabs.jsx` (it no longer exports `ServingPhasesFigure`; nothing else imported it).
- Added: `src/learn/components/lesson-labs/serving-frameworks/{SrvShared.jsx, SrvFigures.jsx, srv-reader.css}`. `SrvShared.jsx` is the gpu-computing primitive set (measured-width canvas, haloed labels scaling with the reader's font, slider/choice controls, wrap-then-cards table) with this lesson's colour roles: requests A/B/C cyan/violet/rose; amber for work done in the current pass, a shared page and the token budget; dimmed dashed for masked, free, unused or not recomputed. No green or olive.
- Extended: `src/learn/data/serving-framework-models.js` (existing `scheduleRequests` and `cachePages` unchanged; appended the page pool `POOL_SLOTS`, `freeOrder`, `pageTables` and the §3 sharing example `SHARED_EXAMPLE`).
- The topic no longer imports `NeuralLessonElements.jsx`, `neural-lesson-neutral.css` or `LessonTable`. No shared file was edited.
- Programmes: all three `public/learn-code/llm-serving-frameworks-vllm-tgi-sglang-tensorrt-llm/*.py` are untouched (raw SHA-256 equal to the ledger pins). `serving_scheduler.py` and `kv_cache_bridge.py` were rerun here (Python 3.12.8, torch 2.6.0+cu124, transformers 5.5.4); both outputs equal the stored run in `native-evidence.json`. `serving_client.py` needs a live server; no output is shown or claimed for it.

Checks ran on a production build (`dist-fix-srv`, port 7053) in an Edge profile with a 32 px default font (computed `html` 32 px at 390, 768 and 1280). Evidence in this folder: `lesson-check.cjs` with `lesson-check.json`; `numbers-check.py` with `numbers-check.out.txt`; screenshots `fix-prefill-decode-390-32px.png`, `fix-cache-pages-lab-390-32px.png`, `fix-shared-prefix-390-32px.png`, `fix-schedule-lab-1280-32px.png`. Summary of `lesson-check` at every width: no sideways overflow, no clipped words, no selects, the engine table wraps (cards at 390, 0 px overflow), 0 label issues on the default page, 0 issues in every reachable lab state (cache lab 432 states = 3 page sizes × 12 × 12; schedule lab 350 states = 10 × 5 × 7), each state checked both analytically and with the full sampled check (stroke through label, fill over label, overlap, outside, under 12 px, literal undefined/NaN/Infinity/null), 0 console errors. Smallest drawing label 14.6 px at 390, 23.3 px at 768 and 1280. The independent `labelcheck.cjs` (tsne) and `labelcheck-fill.cjs` also report 0 issues at 390, 768 and 1280 (16 SVGs, 155–161 labels, both labs driven).

### Material findings

1. **Basic objects never drawn (C).** See diagram gaps 1–4 (and 5). `ServingPhasesFigure`'s text boxes, the "Logical 1 → P1" cards and the three schedule cards are gone.
2. **Practice 1 reachable in the cache lab (D).** The practice is now three requests (lengths 40, 37, 35; pages of 16 slots; a common 34-token system prompt): 5 physical pages, 80 slots, 48 unique positions, 32 unused, 3 references per shared page; hint and solution recomputed (`numbers-check.out.txt`). The lab has two requests, no prefix control and at most 32 slots, so neither the setup nor the answer is reachable; the leak check (body, captions, SVG text, aria labels with the practice removed) finds no setup or answer strings for any of the three tasks.
3. **Reading flow, lab structure and fixed text (C/E).** Both labs use the shared inline `Investigation` wrapper (no frame, eyebrow or visible title) with the question stated in the prose just before each. Each reads key → drawing → one control row → live readout; no tables. Cache lab: A positions, B positions (sliders) and slots per page (buttons 2/4/8). Schedule lab: A prompt positions, B arrival, token budget (sliders, budget 2–8); the policy select is gone because both policies are drawn on one scale, and the inspect stepper, duplicate number boxes and both 14 px tables are removed. Drawing-to-controls gap 19 px for both labs at every width; the farthest control (operated, drawing markup diffed) is 485 px from the drawing it changes at 390 (screen 844) and 389 px at 768 and 1280.
4. **"P" with two meanings (B).** Physical pages are now "#0, #1, …" in prose, drawings and readouts, and the prose says so; P/D are kept only for scheduled work (Pn = n prompt positions, D1 = one decode step), matching `serving_scheduler.py`'s output.
5. **Author/process language (B).** Removed or reworded: "the supplied client deliberately…" → "this client waits for the complete response, which keeps it short"; "documented, not claimed executed on the CPU-only verification machine" → "The command needs such a machine and its output depends on it, so none is shown here"; "owns the new cache mechanism" → "keeps the attention arithmetic of the Self-Attention lesson and adds the cache"; "later queueing and distributed-serving owners" → a link to Queueing Theory for LLM Serving; "property of this fixture and policy" → "belong to this example and its decode-first policy"; "executed tiny-model bridge" → "kv_cache_bridge.py"; "Checked 28 September 2026:" removed; "assumption supplied by you" removed with the prefix control. The rendered-prose scan for new, original, earlier, unchanged, retained, preserved, witness, supplied, accepted, fixture, owner, author, preset, recorded, reviewed, executed, deliberately and claimed finds only "own" (ordinary uses) and "draft-and-verify" (speculative decoding).
6. **Internal file names (E).** The bash blocks are `run_kv_cache_bridge.sh` and `launch_vllm.sh`; the new output block is `kv_cache_bridge-output.txt`. No `-example-NN` name renders.

### Diagram gaps

1. **Prefill vs decode with the KV cache (§2).** `PrefillDecodeFigure`: prompt "the red fox" → first output "ran" (words instead of A–D, so tokens are not confused with requests A–C). Upper grid: the 3 × 3 causal triangle computed in one pass (amber), masked cells dashed, the cache row of three K,V columns (cyan), and "→ ran" from the fox row. Lower grid: one decode step, rows the/red/fox dashed (not recomputed), the ran row computed across four keys ("reads 4 keys"), the cache row with three "reused" columns and one "added" column. The 128-bytes-per-token count stays in the next paragraph rather than as a drawing label (it would not fit legibly at 390/32 px). Prose walks the drawing after it.
2. **Logical block table → physical pages (§3).** `PageMapDrawing` (shared by the lab and the sharing figure): logical blocks of A and B as slot rows on the left, a 32-slot page pool on the right (16, 8 or 4 pages), one arrow per block-table entry in the request's colour, pages handed out in a fixed scattered order (5k + 3 mod pages) so consecutive blocks land on non-adjacent pages, hatched unused slots, dashed free pages. `SharedPrefixFigure`: A = 10, B = 9, first 6 tokens identical, page size 4: A0 and B0 both point at #3 (amber, "#3 ×2"); B1's repeated positions 4–5 are outlined dashed in B's own page #2; 5 pages, 20 slots, 15 unique positions. The prose explains complete-block prefix caching versus copy-on-write for a forked request.
3. **Continuous vs static batching timeline (§4).** `ScheduleDrawing`: two timelines on one iteration scale, lanes A/B/C, Pn chips filled and D1 chips outlined in the request colour, arrival triangles and first-output diamonds at boundaries, hatched waiting cells, a per-iteration budget bar filled by each request's units, boundary axis, and "wait n" per lane. Default: B waits 1 (continuous) vs 4 (static, three hatched iterations); the readout states all waits and the last finish boundary (5 vs 6). The prose follow-ups (A prompt 10: B 2 vs 5; B arrival 0: B 2 vs 2, C 2 vs 3; budget 2: every first output later) are recomputed in `numbers-check.out.txt`.
4. **Service layers (§1).** `ServiceLayersFigure`: application, endpoint, engine, model kernels as stacked bands, each with the step one request takes there (messages → chat template → token IDs; scheduler admission and KV pages, freed on stop or cancel; prefill and decode passes), an amber down arrow for the request and a grey up arrow for the answer with finish reason and usage.
5. **Parallelism (§5).** `ParallelismFigure`: a four-layer model on GPU 0 and GPU 1 three ways: tensor parallel (half of every layer on each, two-way amber arrow "partial results combined inside every layer"), pipeline (layers 1–2 / 3–4, one-way arrow "activations passed on once per pass"), replicas (whole model on each, no arrow). Prose walks it.

All drawings are laid out in CSS pixels at the measured column width and stacked vertically, so the prose never says left/right about panels.

### Minor findings

1. **Mixed subscript alphabets.** The tokens are now the words "the", "red", "fox", "ran"; no Kₐ/Kᵦ/K𝒸 remain.
2. **LessonIntro without prerequisites.** `LessonIntro` now takes `prerequisites` (with both links) and `exampleKind="Python + shell"`; the separate route and prerequisite paragraphs are gone.
3. **Code blocks scroll sideways.** Shared code-block behaviour; not changed (shared follow-up).
4. **Green site chrome.** Shared; not changed.

Also added: the real local output of `kv_cache_bridge.py`, introduced with its environment (Python 3.12.8, PyTorch 2.6.0, Transformers 5.5.4, CPU), and a prose note that `serving_scheduler.py`'s printed trace equals the two default timelines and its page plan (3 pages, 12 slots, 8 positions, 4 slack).

### Still open

- `scripts/verify-core-frameworks-interactions.cjs` (a historical verifier) still looks for `[data-lab="serving-cache-pages"]` and `[data-lab="serving-scheduler"]` and the old controls. The labs now render through the shared `Investigation` wrapper (`data-investigation`, same IDs), as in the other closed Core frameworks lessons whose entries are also out of date. Not edited: outside this topic's files.
- The page pins torch 2.14.0 / transformers 5.17.0 in its install line; the shown output is from the local run with the older versions stated beside it (values identical to the stored run).

## Closure

Independent closure reviewer, 2026-12-03. Verdict: **not accepted. Two material items remain, both small.**

Server: http://localhost:4797 (`dist-review83`; build started 00:18:43, `index.html` 00:22). Every topic source is older: the topic `.jsx` dates from 2026-12-02 23:56, `ServingFrameworkLabs.jsx` from 23:46, `serving-frameworks/*` from 23:43–23:49 and `serving-framework-models.js` from 23:44. The browser was Edge with a persistent profile set to a 32 px default font. The computed `html` size was 32 px at 390, 768 and 1280. Evidence is in `scratchpad/closure/srv/`: `check.cjs` (with the `CHECK` function from `labelcheck-fill`), `check-{390,768,1280}.json`, `cache-states-*.json`, `sched-states-*.json`, `verify-states.mjs`, `sweep.mjs`, `run/` (reruns) and `cap/` (screenshots).

### Verified closed
- **Programmes.** All three `.py` files are byte-identical to HEAD (`git diff` is empty). `kv_cache_bridge.py` was rerun here with Python 3.12.8, torch 2.6.0+cu124 and transformers 5.5.4 (90 s). Its stdout equals the shown `kv_cache_bridge-output.txt` byte for byte. `serving_scheduler.py` was rerun too: its `continuous.events` and `fixed.events` are JSON-identical to `scheduleRequests(6,1,4,true/false)`, the two default timelines, and its page plan gives 3/12/8/4. The prose claim holds. `serving_client.py` shows no output and claims none. On the install line, the page pins torch 2.14.0 and transformers 5.17.0, but it names the older versions that actually produced the output right beside it ("Run on a CPU with Python 3.12.8, PyTorch 2.6.0 and Transformers 5.5.4"). That is honest about provenance, so it is accepted.
- **Diagram gaps 1–5.** Five real SVG drawings and the two labs are drawn. Values checked against the drawings:
  - Prefill triangle and one decode row reading 4 keys ("the red fox" → "ran").
  - Default block tables A0→#3, A1→#0, B0→#5, matching the prose.
  - Shared-prefix figure: A=[#3,#0,#5], B=[#3,#2,#7]; #3 ×2; B1's positions 4–5 dashed in #2; 5 pages / 20 slots / 15 / 5 unused.
  - Both timelines on one scale. Chips, waits (continuous A2 B1 C2, static A2 B4 C3), budget fills and last finish (5 vs 6) were checked against the model.
  - Tensor, pipeline and replica placement.
  - The prose follow-ups were recomputed: A prompt 10 gives B 2 vs 5; B arrival 0 gives 2/2 and C 2/3; budget 2 delays every first output.
- **Every lab state.** Cache lab: 3 page sizes × 12 × 12 = 432 states. Schedule lab: 10 × 5 × 7 = 350 states. Each was run at 390, 768 and 1280. Every readout matches the model string exactly, and every block and page label is present. No label is under 12 px (smallest 14.58 px at 390), and none has a stroke or fill over it, overlaps another, or sits outside its drawing. No literal undefined, NaN or null appears, nothing scrolls sideways and there are 0 console errors.
- **Practice 1.** The arithmetic is correct: 3 blocks each, 5 pages, 80 slots, 48 occupied positions, 32 unused, 3 references per shared page, ⌊34/16⌋ = 2. It cannot be reached from the labs: the cache lab has two requests, no prefix, 2/4/8-slot pages and at most 32 slots. Across all 782 states and in the body, captions and aria labels, no readout or label shows 80 slots, 48 positions, 32 unused or a ×3 reference. "32 slots" appears only as the pool size and "three requests" only as §4's scheduling example. Practices 2 and 3 were read and are correct.
- **"P" naming.** "P" now marks only prefill chunks; pages are #n everywhere, in the prose, drawings, readouts and aria text. Labs are unframed (0 border, 0 padding; eyebrow and H3 visually hidden). There are no selects. The engine table wraps at 768 and 1280 and becomes cards at 390 with 0 overflow.
- **Controls.** Each control's distance to the drawing it changes is at most 389 px at 768 and 1280 and at most 581 px (the reset) at 390, all within one screen (844/1024/900).
- **Text and naming.**
  - `find-jsx-comma-text`: no hits.
  - JSX line-break run-on scan: none. Rendered letter-digit run-ons: only float32 and float64.
  - No control bytes. No raw TeX (the underscores are file names).
  - Code blocks are named `run_kv_cache_bridge.sh`, `kv_cache_bridge-output.txt` and `launch_vllm.sh`; no `-example-NN` names remain.
  - Revision and author words: the only hit is "historical", in Sources (see minor 2).
  - Code blocks scroll sideways at every width, the known shared follow-up.

### Remaining defects
1. **Material: the prefill cache colour contradicts its caption.** `PrefillDecodeFigure` in `SrvFigures.jsx`, prefill panel. The caption says the cache cells are "cyan when stored by a previous pass and amber when added by this one". But prefill's three K,V columns are written by the prefill pass itself (the prose says "Every key and value is written into the cache") and are drawn cyan. Required fix: draw the prefill cache columns amber, as work added in this pass. The alternative is to reword the caption so the colour rule matches the drawing in both panels.
2. **Material: "unique positions" means stored positions in §3 and in Practice 1.** §3 says the pair holds "15 unique positions", yet the same paragraph and figure show positions 4–5 stored twice: 13 distinct positions, 15 occupied slots. Practice 1 asks for "unique positions" and its solution gives 48, while also saying positions 32–33 are stored in each request. A reader who counts distinct positions gets 44, a defensible answer marked wrong. Required fix: say "occupied slots" or "stored positions" in §3, the shared-prefix aria label, the Practice 1 question and its solution. The numbers stay the same.

### Minor (not blocking)
1. At 390 px, in 9 schedule-lab states (A prompt 9–10 with budget 2, giving 10 iterations), chips are too narrow and every Pn/D1 chip label is hidden. The chip type still shows through fill and outline, and the sizes through the budget bar. Consider an abbreviated chip label or a taller two-row chip at narrow widths.
2. Sources: "distinguish its historical experiments from your deployment". It describes the paper's runs, not this lesson's, but "its experiments" is enough.
3. `ServiceLayersFigure`, endpoint band: "later streams text back", while §1 says "returns the generated text" and the lesson's client waits for the complete response. Use "returns text".
4. §4: "continuous batching keeps it at 2". B's default wait is 1, so this reads as unchanged; prefer "only 2".

## Corrections (closure round 2)

Fixer, 2026-12-03. Every item in the closure review was addressed. Files changed: the topic `.jsx`, `ServingFrameworkLabs.jsx`, `serving-frameworks/SrvFigures.jsx` and `serving-frameworks/SrvShared.jsx` (`Label` takes an optional `size`). No numbers changed.

### Material
1. **Prefill cache colour.** The prefill panel now draws its three K,V columns amber, because they are written by that pass. In the decode panel the three reused columns stay cyan and the added column is amber. The caption ("cyan when stored by a previous pass and amber when added by this one") now fits both panels. The aria label says the prefill keys and values are "written, in this pass".
2. **"Unique positions".**
   - §3 now reads: "Either way the pair uses 5 pages: 20 slots, of which 15 are occupied (positions 4 and 5 are stored twice) and 5 are unused."
   - The shared-prefix aria label says "15 occupied slots".
   - The Practice 1 question asks "how many slots are occupied and how many are unused". Its solution reads "Occupied slots: 40 + 37 + 35 − 2 × (2 × 16) = 48, because each shared position is stored once", and adds that positions 32–33 "count once per request among the 48".
   - The word "unique" no longer appears in any topic file.

### Minor
1. **Hidden chip labels at 390.** A chip label is drawn at the drawing's label size when it fits. Otherwise it is drawn at 12 px (still at least 12 px), centred in the chip. `lesson-check.cjs` now also checks that every schedule chip carries its Pn/D1 label. All 350 schedule-lab states pass at 390, 768 and 1280. The smallest schedule-lab label is 12 px at 390 (24 px at 768 and 1280).
2. **Sources.** Now "distinguish its experiments from your deployment".
3. **Endpoint band.** It now says "on the way back returns the text with the finish reason and token usage", with no streaming claim.
4. **§4 wording.** Now "while continuous batching makes it wait only 2".

### Checks
These ran on a rebuilt `dist-fix-srv` on port 7053, with an Edge profile at a 32 px default font (computed `html` 32 px), at 390, 768 and 1280. `lesson-check.json` was regenerated:
- No sideways overflow and no clipped words.
- No issues on the default page.
- 0 sweep and 0 full-check issues in all 432 cache-lab states and all 350 schedule-lab states at each width. That includes the 9 ten-iteration states at 390, where every chip label is present.
- Leak check clean for all three practice tasks.
- The process-word scan finds only ordinary "own" and "draft-and-verify".
- 0 console errors.
- `find-jsx-comma-text` finds no hits, and the edited files contain no control bytes.
- The control distances and the 19 px drawing-to-controls gap are unchanged.
- `ledger-row-proposal.json` was regenerated with raw on-disk hashes. The server was stopped, port 7053 is free and the dist was deleted.

## Closure recheck (2026-12-03)

Independent closure reviewer, 2026-12-03. Verdict: **ACCEPT.** Both material items and all four minor items from the closure section are closed, and the regression pass found no defects.

Server: http://localhost:4797 (`dist-review86`, build started 01:23:02, `index.html` 01:24). Every topic source is older: the topic `.jsx`, `ServingFrameworkLabs.jsx`, `SrvFigures.jsx` and `SrvShared.jsx` date from 00:44, `serving-framework-models.js` from 2026-12-02 23:44 and `srv-reader.css` from 23:43. The browser was Edge with a persistent profile set to a 32 px default font; the computed `html` size was 32 px at 390, 768 and 1280. Only one browser ran at a time. Evidence is in `scratchpad/closure/srv2/`:
- `check.cjs`: the earlier reviewer's tool, extended with a prefill-colour probe, a `unique` and `48`/`44` leak scan, per-chip label size and fit checks, and a clipped-text pass with every `details` open.
- Outputs: `check-{390,768,1280}.json`, `out-*.txt`, `cache-states-*.json` and `sched-states-*.json`.
- `verify-states.mjs` and `sweep.mjs` (the model checks), and `cap10.cjs` (the ten-iteration states).
- `run/` (reruns) and `cap/` (screenshots).

### Closure items
1. **Prefill colour (material): closed.**
   - At all three widths, the prefill panel's three K,V labels and cells are amber (`#e0b16c`).
   - In the decode panel, the three reused columns are cyan (`#7cc4d0`) and the added column is amber. See `cap/fig1-390.png`.
   - The caption's rule ("cyan when stored by a previous pass and amber when added by this one") therefore holds in both panels.
   - The aria label says the prefill keys and values are "written, in this pass", and that decode has "the three reused columns plus one added column". It is consistent with the drawing.
2. **"Unique positions" (material): closed.**
   - "unique" appears nowhere in the rendered page, the aria text or the topic files.
   - §3 reads "5 pages: 20 slots, of which 15 are occupied (positions 4 and 5 are stored twice) and 5 are unused". I recomputed this from `SHARED_EXAMPLE`: lengths 10 and 9, and one shared 4-slot page give 19 − 4 = 15.
   - The shared-prefix aria template ends "5 pages, 20 slots, 15 occupied slots, 5 unused slots", and it is present in the served chunk.
   - I recomputed Practice 1 with Python -B. Blocks are 3/3/3 (9 in all) and ⌊34/16⌋ = 2 are shared, which gives 5 pages and 80 slots. Occupied slots are 112 − 64 = 48: directly, 32 shared + 8 + 5 + 3 = 48. That leaves 32 unused, and each shared page holds 3 references.
   - The question asks for occupied and unused slots, and the solution's 48 counts positions 32–33 once per request, as it says. It is internally consistent; distinct positions (44) are no longer what is asked.
3. **Minor items: closed.**
   - Schedule chips: the 9 ten-iteration states are A prompt 9 with B arrival 1–4, and A prompt 10 with B arrival 0–4, all at budget 2. At 390, every one shows all its chip labels (23–24 each). The labels are exactly 12 px and sit inside their chips (`cap/sched-p10-a1-b2-390.png`, `cap/sched-p9-a4-b2-390.png`). Across all 350 states at each width, every chip carries its label, every label is at least 12 px, none is wider than its chip, and no labels overlap or have a stroke or fill through them.
   - Sources: "distinguish its experiments from your deployment". "historical" is gone from the page.
   - Endpoint band: "on the way back returns the text with the finish reason and token usage", with no streaming claim, which matches §1 and the client. The band wraps cleanly at 390 (`cap/fig0-390.png`).
   - §4: "continuous batching makes it wait only 2".

### Regression pass (390 / 768 / 1280, 32 px default font)
- **Lab states.**
  - Cache lab: 432 states (3 page sizes × 12 × 12). Schedule lab: 350 states (10 × 5 × 7). Each was run at every width.
  - Every readout equals the model string. Every page, block, chip and wait label is present and matches the model.
  - Smallest labels: 14.58 / 28.8 / 31.66 px in the cache lab and 12 / 24.01 / 25.33 px in the schedule lab, at 390 / 768 / 1280.
  - Label checks: 0 issues for overlaps, lines or fills over labels, or labels outside their drawing. Nothing scrolls sideways.
- **Default page.**
  - No label issues in the 6 drawings; the smallest drawing label is 14.58 px at 390.
  - No page overflow (scrollWidth equals the viewport width). The engine table shows as cards at 390 and as a table at 768 and 1280, with 0 overflow.
  - No clipped words with every `details` open. 0 console errors.
  - The three code blocks scroll sideways, which is the known shared follow-up.
- **Controls.** Every control changes its drawing. The largest gap is 581 px (the reset at 390), within one screen.
- **Text.**
  - `find-jsx-comma-text`: no hits. The JSX line-break run-on scan finds no inline tag at a line end or start. Rendered letter-digit run-ons are only float32 and float64.
  - 0 control bytes in the four edited files and the rendered text.
  - No banned revision or author words, no literal undefined/NaN/null/Infinity, no `-example-NN` names, and no raw TeX (the underscores are file names).
- **Practice leaks.** No 80 slots, 48, 44, ×3, 3 references or 34-token appears in the body, captions, aria text or any lab state. As before, "32 slots" appears only as the pool size, and "three requests" only in §4's scheduling example.
- **Programmes.**
  - All three `.py` files are unchanged from HEAD.
  - I reran `kv_cache_bridge.py` here with Python 3.12.8, torch 2.6.0+cu124 and transformers 5.5.4 (65 s). Its stdout is byte-identical to the shown `kv_cache_bridge-output.txt`.
  - I reran `serving_scheduler.py`: its continuous and fixed events are JSON-identical to the model's default timelines.

### Remaining items
None blocking. The known shared follow-up (code blocks scroll sideways) and the out-of-date entries in `scripts/verify-core-frameworks-interactions.cjs` noted in Corrections are unchanged and outside this topic.
