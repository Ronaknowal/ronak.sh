# KV-Cache & Memory Management — skill-conformance review

Reviewed: 2026-12-07, source as of commit 472a8301 (no working-tree changes to this topic). Reviewer: independent.
Verdict: material improvements

Source identity: `src/learn/data/topics/kv-cache.jsx` is **generated** by `scripts/render-kv-cache-lesson.mjs` from `docs/teaching/llm-architecture-training/kv-cache-memory-management/lesson.md` (manuscript sha256 `b1d4e74f…` matches the generator's pin). Learner-text fixes go in the manuscript plus a re-render; figures/labs are hand-written in `src/learn/components/lesson-labs/KvCache{Shared,Foundations,Memory,Storage}.jsx` and `kv-cache-flow.css`; downloads in `public/learn-code/kv-cache/`.

Rendered on http://localhost:4797 (dist-review185), real 32 px default font (html 32px confirmed) at 1280×900, 390×844, 768×1024, plus 1280 at 16 px; data-loaded figures (D09, D10, D12) were loaded before measuring. Scratch: `scratchpad/review/b185/kv/`. `find-jsx-comma-text.mjs` on topic + lab files: clean. CSS braces balanced (74/74). No console errors.

## Material findings

1. [D] Practice leaks through labs:
   - **C** (P = 2, T = 3, C = 7 grid): D06 (`KvCacheFoundations.jsx:96-113`) has P 0–4, T 1–3 and draws `past+count+2` slots, so P=2, T=3 shows exactly the 3×7 permission grid, and the "Wrong upper-left triangle" option shows the requested wrong grid. Full leak. Fix: practice values outside the lab (e.g. P = 6, T = 2, capacity 11) or cap the lab.
   - **F** and **A** (P = 4, G = 3): D11 (`KvCacheMemory.jsx:56-76`, P and G 1–32) prints rows 15/6, pairs 46/21, the per-call lengths 4,5,6 and cached 4,1,1, and at G = 1 the four-rows/ten-pairs case — the whole of F and A's call lengths. Fix: change both practices to values above the slider range or narrow the lab to the body example.
   - **B** (five IDs, edit position 1): D17 at its **default** state (edited position 1) reads "Recompute from position 1. Earlier 1 records remain reusable" and its "Replace with the identical ID" toggle covers the same-spelling question. Fix: change B (e.g. seven positions, edit at 3, three layers) or the lab default and range.
   - **G** (4 layers, 2 K/V heads, widths 8, 2 bytes, lengths [5, 9], blocks 4): D14 uses exactly this architecture (`allocation(..., heads=2, width=8, layers=4, bytes=2)` in `kv-cache-models.js:83`) and prints "256 bytes/token"; lengths 5 and 9 with page 4 show 8 and 12 allocated slots. Fix: a different per-token architecture in the practice.
   - **K** second part (all V rows equal → output unchanged) is stated in §12 and shown by D23's "All V coordinates equal 0.75" (minor).
2. [D] Shown/downloadable programmes that compute or store practice answers: `memory_budget.py` (displayed in §8) contains `practice = allocation([5, 9], [(2, 8, 8)] * 4, 2, block_size=4)` with `assert practice["live_bytes"] == 3584 and practice["paged_bytes"] == 5120` and prints it — practice G's answer; `cached_decoder.py` (displayed in §5) is stated in M's solution to be "the complete solution" and its `verify()` runs exactly M's three schedules. Remove the practice block from `memory_budget.py`; give M a task the shipped program does not already perform.
3. [C/E] Control distance at 390/32 px (after data load; every changed element incl. tables, readouts, token rows; `control-distance-390.json`): 50 of 72 figure controls exceed the 844 px viewport. Worst: D11 "Emitted outputs G" 7,839 px (work drawings and tables re-render above), D25 "C row 0, coordinate 1" 7,148 px, D14 static capacity 5,704 px, D10 input-position slider 5,264 px and prompt select 5,047 px, D12 timing selects ~4,000 px, D23 quantized-parts select 3,526 px, D04 query sliders 3,090–3,216 px. Fix: split tall labs so each control sits under the drawing/table it changes (D10, D11, D12, D14, D15, D22, D23, D25 especially).
4. [E] Wide drawings at large text (`kv-cache-flow.css`): `.kv-dependency {min-width:25rem}`, `.kv-transfer-drawing {min-width:31rem}`, `.kv-decoder-block {min-width:22rem}`, `.kv-vector {min-width:19rem}`, timing SVGs `minWidth: '28rem'`, work drawings `minWidth: '24rem'`, `.kv-table td {min-width:5rem}`. At 32 px these scroll sideways **at 1280** (32 scrollers): D02 cone 810>760, D06 grid 899, D12 timing plots 906 (×3) and table 938, D16 heads 810, D19 masks 806 (×3), D22 group table 877, D23 witness table 920, D24 transfer drawing 1002 — the third "fetch K/V" and "layer 3" are cut at the visible edge (`d24-transfer-cut-1280.png`). Display equations (§3, §7, §9, §12) also scroll at 1280. 77 scrollers at 390.
5. [E] Page-level overflow of 36 px at 390 (32 px), originating in D15 (device budget: signed bar row/figcaption chain, `ovfhunt`).
6. [E] Mid-token splits at 390 (`.kv-flow code` uses `overflow-wrap:anywhere`): `scaled_dot_product_a|ttention` (§4), `.venv\Scripts\Activa|te.ps1`, `grouped_attention_ca|che.py`, `ProjectedKVCache.app|end` (§4 run), `local_files_only=Tru|e`, `StaticCache(config=m|odel.config,`, `max_cache_len=capaci|ty)`, revision hash (§6), `CachedDecoder.__ca|ll__` in practice D's solution, `grouped_attention_cache|.py` in the file index. Fix: no mid-word wrapping for inline code; break only at `.`/`=`/`(`.
7. [E] Select options clipped inside their box: D05 "Operation" — `Read occupied records` (359 px > 306 at 390, > 314 at **1280**); D06 "Permission rule" — `Wrong upper-left triangle` (396 > 306 at 390). No number fields in this lesson.
8. [B] Process/revision language in learner text: §6 "The tolerance was not increased to convert those failures into a pass. The initial attempt stopped before timing; the continuation records the original criterion's pass/fail counts explicitly." and §7 "All 45 observations came from one timing campaign after the recorded pre-timing numerical failure and its reporting correction. No repeat was discarded" narrate the authoring history; §14 "leaving the original failure intact". Other words: **recorded** (§7 "recorded CPU end-to-end medians", D09 caption "recorded architecture", table "Recorded full-versus-cached comparison", select "Recorded schedule", D10 caption/"Recorded Alice prompt IDs"/"Recorded eight greedy output IDs"/"Recorded input position"/"Recorded output index", D12 "Recorded median ratio"); **supplied** (§4 run "Keep the supplied grouped_attention_cache.py", §6 "supplied public-domain Alice passage", D09 "eight supplied token IDs", D20 "the supplied program", D22 "Each supplied array", §12, practices D, E, L, M); **original** (D10 "fail the original tolerance", §6 "original logit tolerance", practice I "the program's original demonstrate()", L "latent_cache.py's original fixture"); **witness** (§12 "sensitivity witness", D23 "Separate constructed close-decision witness", practice K "Neither witness"); **fixture** (practice L); **retain** (§6 "The saved results retain…", D14). Downloads: README "its original training command", "The supplied study retains such FP32 failures", "recorded repetitions", "supplied `study-protocol.json`", "recorded workload", "retained numerical failure"; the bundle ships `study-first-failure.json` (a process artifact). Fix: describe the measurement, not the campaign history ("The FP32 chunk comparison fails the 2×10⁻⁴ criterion: …").

## Diagram and illustration gaps

1. Dynamic versus static native cache storage (§6, D10) — currently an "Actual tensor axis lengths" table and two payload bars. Proposed: draw one layer's K and V tensors as [batch, heads, slots, coordinates] blocks for dynamic (12 slots, all occupied) and static capacity 16 (12 occupied, 4 reserved hatched), with the six layers stacked and byte counts 73,728/98,304 labelled, so the occupied-versus-backing distinction is seen on the actual Pythia shapes.

## Minor findings

1. D09 "Inspect layer" changes only an outline on an already visible block (no other change detected); acceptable but weak.
2. D24: the device timeline line passes through the "layer N" boxes' label row at 390 (sweep `stroke path through "layer 1/2/3"`).
3. Practice K's second part repeats the §12 null statement; change to a case needing calculation.
4. Several practice solutions point at shipped programs as "the complete solution" (D: "`CachedDecoder.__call__` contains this ordering").

## Verified clean

- Recomputed (Python -B): §3 weights 2/5,1/5,2/5, output [6/5,4/5], [4/11,2/11,4/11,1/11], [1,9/11]; §7 18/6 rows and 52/21 pairs; §8 6,144 B/token, 632,832 and 638,976 B, 2,684,354,560 B = 2.5 GiB; §9 1,342,177,280 B; practices F (15/6, 46/21), G (256, 3,584, 5,120, 1,536 slack), J (194,149,225,6; 12 vs 14; 11 vs 12), K (codes 0,6,15; RMSE 0.034641), L (scores [−2.5,7.5], aV [6.5,−1], rotation [−1,2] vs [−2,1]).
- No literal undefined/NaN/Infinity in any lab state (390 sweep; "null" hits are the word "null case"); no console errors; 1280/16 px styling present.
- Blueprint coverage: selected vs processed IDs, prefix invariance, per-layer stores, offset masks, padding, cached decoder, native Dynamic/Static caches, memory accounting, paging, quantization, offload and MLA are all taught with scratch and library routes; every practice has a hint and solution.

## Corrections

Fixer pass 2026-12-07 (port 7147, build `dist-fix-llm25`, Edge with a real 32 px default font at 390×844, 768×1024 and 1280×900). The generator still reproduced the topic file byte for byte before any change, so prose fixes were made in `lesson.md`, the pin in `scripts/render-kv-cache-lesson.mjs` was updated, and `src/learn/data/topics/kv-cache.jsx` is a byte copy of the regenerated `lesson.jsx`. Lab changes are in `KvCache{Shared,Foundations,Memory,Storage}.jsx` and `kv-cache-flow.css`. Leak check: `practice-leak-check.mjs` in this folder (enumerates D06, D11 and D14 states and scans the body, lab sources and every shipped file); it passes.

### Material findings

1. Practice leaks.
   - **C** now uses P = 6, T = 2, capacity 11 (grid rows `11111110000` / `11111111000`; upper-left allows one and two keys instead of seven and eight). D06 reaches P ≤ 4 only.
   - **A** now uses a twelve-ID prompt and three selections (calls 12, 13, 14; cached 12, 1, 1; fourteen cached positions; fifteen output IDs). **F** now uses P = 10, G = 4 (rows 46 vs 13; pairs 290 vs 91; G = 1: ten rows, 55 pairs). D11's sliders were narrowed to P, G ∈ 1–8, which also keeps its drawings short; no state reaches either practice.
   - **B** now uses a three-layer decoder with eight cached IDs, edit at position 5, and asks how many K and V rows are rewritten (nine each). D17 has five tokens, so no state reproduces it.
   - **G** now uses three layers, four K/V heads, key width 16, value width 8, one-byte elements, lengths [13, 6], blocks of four: 288 B/token, 5,472 live, 6,912 paged, 1,440 slack, 2,736/3,456 per shard, 10,944/13,824 replicated sum. D14 stays at 256 B/token with lengths ≤ 12.
   - **K** now uses a three-bit group (codes [0, 3, 7], reconstruction [−1, −1/7, 1], RMSE 0.067632, threshold −0.2). D22 offers only 4 and 8 bits. Its second part (minor 3) is now a calculation: V rows [2, −1] and [2, 3], weights [0.5, 0.5] → [0.6, 0.4], output [2, 1] → [2, 0.6].
2. Programmes holding answers. The practice block (`allocation([5, 9], …)` with its asserts and printed `"practice"` key) was removed from `memory_budget.py`; rerun locally (NumPy 2.4.4) and the remaining output is unchanged. **M** is now a task the shipped code does not perform: add `truncate(length)` to `CachedDecoder`, keep the valid prefix after an edit at position 5 and compare with a full forward; the solution code is inside M's collapsible solution and was run here (PyTorch 2.6.0, CPU): suffix logits match to 10⁻¹², keeping six positions gives a 0.077 logit gap, bytes 6,144 → 3,840 → 6,144 with 9,216 reserved. **D** no longer asks the learner to implement what `CachedDecoder.__call__` already does; it is a trace with new numbers (capacity 9, length 7, chunk 3, four layers) and its solution no longer points at the program (minor 4).
3. Control distance. Every lab now reads drawing → controls → readout/tables, with controls placed between the elements they change so that each changed element is within one viewport. Tall labs were reorganised or split into separate figures, each with its own state: D10 became three figures (D10b storage drawing with its own history/cache-type choices; D10 prompt tokens with prompt choice and input slider; D10c greedy outputs with prompt, route and output index, comparison as a two-line readout); D14 became D14 (ragged vs static, capacity and length sliders) and D14b (paged, page size and length sliders); D23 became D23 (output plot, all four controls, readout, decision example) and D23b (weight bars, route and query controls, keys/values read). D04 has a static plot title and a scores/weights matrix below the controls; D09 shows one decoder block with its layer choice beneath it and the schedule choice above its table; D11 puts the prefill triangle above the full-prefix drawing, the sliders between the two row drawings, and per-call pair counts on the drawing labels (rows · pairs); D18's title no longer changes. Reset buttons were removed from the tall labs (they changed every element at once; each control still returns to its default by hand); D20 keeps an explicit "Restore the starting pool" button because appends exhaust the pool. Lab text is .88 em of the body and tables in narrow columns are labelled cards. Measured with ctrlgap3 (every changed element, after operating each control, 99 controls, 32 px default font): largest gap 829 px at 390×844, 773 px at 768×1024, 794 px at 1280×900; no control exceeds its viewport (was 50 of 72 over at 390, worst 7,839 px).
4. Wide drawings. All rem `min-width`s were removed; SVGs scale to the column (`width: 100%`, em `max-width`), with user-unit font sizes chosen so the smallest label is ≥ 12.8 CSS px at 390/32 px. Mask and storage grids use compact matrices with numeric column labels; every table becomes one labelled card per row in a narrow container. Long display equations (§3, §4, §5, §6, §7, §8, §9, §11, §12, §13) were split into `aligned`/`gathered` lines, and display math is .75 em in a column narrower than 26 em. Measured (kvprobe): no drawing, table, matrix or equation scrolls sideways at 390, 768 or 1280 with a 32 px font (only code blocks do); page overflow 0 at all three; smallest SVG label 12.8 CSS px at 390. Label/stroke checker (labelcheck16, every lab state at 390): 0 issues after shortening D02's edges to the circle rims and moving D10b's bracket label.
5. Page overflow at 390. Two causes: the unbreakable "weights/workspace/reserve" in D15's caption (now "weights, workspace and reserve") and "continuous-batching/PagedAttention" in §11 (now "… and …"); KaTeX's absolutely positioned MathML could also escape the equation scroller, so `.kv-equation` and `.kv-scroll` are now `position: relative`. Other slash compounds in prose were spelled out. Overflow is 0 at 390, 768 and 1280.
6. Mid-word splits (textscan at 390/768/1280: 0 mid-word splits; one at-punctuation break remains in the shared file index, `grouped_attention_cache|.py`, which is a shared component). `.lesson-flow.kv-flow code` no longer uses `overflow-wrap: anywhere`; the generator inserts `<wbr>` after `.`, `_`, `=`, `(`, `/`, `\` and `,` in inline code of 14+ characters. The 40-character revision hash moved to its own text block.
7. Clipped selects (textscan: 0 selects, 0 cut). All `<select>`s were replaced by wrapping radio-button groups (`kv-choice`); D05 labels are now "Before append / Write slot 3 / Read all four", D06 "Offset causal / Upper-left (wrong)".
8. Process language. §6 and §7 rewritten in the present tense as a measurement ("Both cached routes fail it … A failed criterion stays a failure") without the run's attempt/continuation history; §14 "leaving the original failure intact" → "without turning the failed criterion into a pass". Replaced recorded/supplied/original/witness/fixture/retain/new in prose, captions, labels and practices (D09, D10, D12, D20, D22, D23, D26). README rewritten likewise; `study-first-failure.json` (nothing learner-facing read it; its counts are in `native-diagnosis.json`) was removed from `public/learn-code/kv-cache/` and from the ZIP. The ZIP was rebuilt with the same entry order and attributes; the 15 unchanged entries have identical CRC, compressed size and timestamp, only README.md, memory_budget.py and cache_precision.py changed. `cache_precision.py`: docstring/comment wording and the printed key `threshold_witness` → `threshold_example` (rerun here: stdout otherwise identical).

### Diagram gap


D10's storage figure now draws one layer's K and V tensors as four head rows of slots for the selected history (default: the §6 twelve-ID chunk check, StaticCache capacity 16, 12 occupied and 4 hatched reserved slots; also DynamicCache and the three study prompts), with shapes and the six-layer byte totals (73,728 / 98,304) beside it.

### Minor findings

1. D09 "Inspect layer" now switches the drawn decoder block and highlights that layer's store.
2. D24's transfer drawing was redrawn: the device line is broken around the layer boxes and boxes are wide enough for their labels.
3. Done (K second part).
4. Done (D and M no longer point at shipped programs as solutions).

### Deliberately not changed / still open

- `cache_study.py`, `study-protocol.json` and `native-diagnosis.json` keep strings such as "retained first FP32 attempt" and `…_at_frozen_tolerance`: the protocol is hash-pinned by the saved study results and `cache_study.py` cannot be rerun here (needs Transformers and the model), so editing them would break run provenance. `tiny_causal_lm.py` is the prerequisite's byte-identical program and keeps "supplied".
- The packet copy `docs/…/kv-cache-memory-management/programs/study-first-failure.json` remains as authoring evidence; the packet copies of the three changed files and the packet ZIP were updated to match `public/`. `scripts/prepare-kv-cache-runtime.py` asserts older packet hashes and would now refuse to run; it is a historical preparation script.
- Code blocks (pip/sh lines, Python solutions) still scroll sideways at narrow widths, as code does across the site.
- Content intentionally removed: the narration of the first attempt stopping before timing and of the "reporting correction" (§6, §7); all numbers, criteria and caveats were kept.

### Evidence

- `practice-leak-check.mjs` (passes), `evidence/d10b-tensor-390.png`, `evidence/d24-transfer-1280.png`.
- Measurement JSON/logs (scratch, not kept in the repo): kvprobe, ctrlgap3, textscan and labelcheck16 runs on `dist-fix-llm25`, port 7147.
- Generator check: before any edit the generator reproduced `kv-cache.jsx` byte for byte; after the edits `src/learn/data/topics/kv-cache.jsx` is byte-identical to the regenerated `lesson.jsx` (manuscript pin updated in `scripts/render-kv-cache-lesson.mjs`, which also now inserts `<wbr>` in long inline code).

## Closure (round 1, 2026-12-07)

Verdict: **not accepted: 2 blocking defects**, listed below. Everything else listed in the Corrections is closed.

Server http://localhost:4795 (dist-review197, build start 16:44:44). Every topic source is older than the build start. The newest are `KvCacheMemory.jsx` at 16:33 and the other lab files and the CSS at 16:19. The manuscript, renderer and topic file date from 15:38, and the downloads from 11:11. The dist copies of `public/learn-code/kv-cache/*` and `observations.json` are byte-identical to the sources. Browser: Edge with a real 32 px default font at 390×844, 768×1024 and 1280×900, plus 1280 at 16 px. Data-loaded figures (D09, D10/b/c, D12) were loaded before any measurement. Scratch: `scratchpad/closure/kv/`.

### Blocking

1. **Practice J leaks through D22** (`KvCacheStorage.jsx:55`, "Group coordinates" 3–8). The storage line in D22 depends only on the coordinate count. At 7 it reads "4 uint8 payload bytes + 8 … = 12 bytes. The same values in FP16 take 14 bytes", which is J's main comparison. At 6 it reads "3 … = 11 bytes … FP16 take 12 bytes", which is J's "remove the final code" answer. The slider range existed before this fix, so the earlier review missed it rather than this fix causing it. Required fix: give J a code count outside the lab's range (for example nine codes: 5 + 8 = 13 bytes versus 18; without the last code 4 + 8 = 12 versus 16), or cap D22 below J's counts. Then extend `practice-leak-check.mjs` to cover D22.
2. **D04 cannot return to its starting state since its Reset was removed** (`KvCacheFoundations.jsx:57-70`). The default Query x is √2·ln 2 = 0.980258 with `step="any"`. The caption and §1 describe exactly this state: weights 2/5, 1/5, 2/5 and output [6/5, 4/5]. With a pointer the nearest reachable values are 0.9442 and similar (output [1.1938, 0.8062]). Only an exactly symmetric sequence of arrow-key presses, or reloading the page, gets back. Required fix: restore a reset or "starting query" button for D04, or put the default on the slider's step grid. D22's "Coordinate 2 value" (default 7/15, `step="any"`) has the same issue in milder form, because the codes still return; fix it the same way.

### The five questions

1. **Practices.** Recomputed with Python -B (`prac.py`):
   - **A:** 12, 13, 14 / 12, 1, 1; fourteen cached positions, fifteen IDs.
   - **B:** nine K and nine V rows.
   - **C:** `11111110000` / `11111111000`; the upper-left triangle allows 1 and 2 keys.
   - **D:** `[7:10]` exceeds capacity 9.
   - **F:** 46/13 rows and 290/91 pairs; at G = 1, 10 rows and 55 pairs.
   - **G:** 288, 5,472, 6,912, 1,440, 2,736/3,456, 10,944/13,824.
   - **I:** matches the trace.
   - **J:** bytes 194, 149, 225, 6; 12 versus 14; 11 versus 12.
   - **K:** codes [0, 3, 7], RMSE 0.067632, the decision flips, output [2, 1] → [2, 0.6].
   - **L:** all values match.
   - **M:** its solution code was run with the shipped `cached_decoder.py` and `tiny_causal_lm.py` (PyTorch 2.6.0 CPU). It printed bytes (6144, 9216) → (3840, 9216), stale gap 0.0773 and final length 8, and the assertion at 1e-12 passes. `cached_decoder.py` has no `truncate`.

   Leak check against the labs (sources and live states):
   - D06 (P ≤ 4), D11 (1–8; P = 8, G = 8 aria labels checked), D14/D14b (256 B/token, lengths ≤ 12) and D17 (five tokens) cannot reach their practices.
   - D20 (page 4, five pages), D25 (different C, q and rotation) and D23 (4-bit only) do not reach I, L or K.
   - D11 at P = 8 and G ≥ 6 does show individual per-call terms (10 · 55 … 13 · 91) but never F's totals. This is not counted as a leak.
   - D22 does leak J (blocking 1).

   The fixer's `practice-leak-check.mjs` passes, but it does not cover the D22 storage line. `memory_budget.py` has no practice block, and the rest of its output is identical to the HEAD version's output.
2. **Removed file.** `study-first-failure.json` is gone from `public/learn-code/kv-cache/`, from the dist and from the ZIP. The ZIP holds 18 entries, which equal the 18 files on disk name for name and byte for byte. No learner-facing source references it (`src`, `scripts`, `public/learn-code/kv-cache`, `public/learn-assets`); only historical docs records do. The current ledger row lists the 28 remaining files plus the ZIP and does not list the removed file.
3. **Hash-pinned files.** The pins hold:
   - sha256(`study-protocol.json`) = `20baa718…` = `study-results.json` `protocol_sha256`.
   - `cache_study.py` `263ebbab…`, `alice-provenance.json` `58047ab6…`, `native_cache.py`, `alice-train.txt` and `model-source-report.json` match the values in both the protocol and the results.
   - `native-diagnosis.json` `a701e578…` is unchanged from the delivery ledger.

   None of the pinned wording appears in page prose (text scans at 390, 768, 1280/32 and 1280/16 found only plain-meaning "preserved", "retain" and "projection"). It does appear inside the displayed `cache_study.py` listing in §7 (line 56: "The retained first FP32 attempt failed before timing"). Downloads only: `alice-provenance.json` "recorded native experiment", and `native-diagnosis.json` `…_at_frozen_tolerance` and "not a new timing … campaign". These are accepted because of the pins and the verbatim-output rule (minor 1). `cache_precision.py` was rerun beside its HEAD version: stdout differs only in `threshold_witness` → `threshold_example`.
4. **Split figures.** D10b, D10, D10c, D14, D14b, D23 and D23b each hold their own `useState`. Driving D10's prompt, D14's request A, D23's query and D23b's query changed no other figure. Every remaining slider default lies on its step grid, so it can be reached again, except the two `step="any"` defaults in blocking 2. D20 keeps "Restore the starting pool". Choice groups and checkboxes can always return to their defaults.
5. **Preparation script.** `scripts/prepare-kv-cache-runtime.py` is not part of the build or CI. `npm run build` is `vite build`; `check:content`, `check:repository` and `check:site-build` do not reference it; `.github/workflows` does not mention kv-cache. Only the manual `freeze-kv-cache-runtime.py` names it (minor 2).

### Other checks (all clean)

- The generator, with its output sent to scratch, reproduces `src/learn/data/topics/kv-cache.jsx` byte for byte. Its `runtime-compatibility.json` is identical too. The manuscript sha256 `58c29748…` matches the pin.
- **Layout.**
  - Page overflow is 0 at all four settings.
  - Only code blocks scroll sideways (a known shared follow-up).
  - The radio groups have 0 clipped labels; there are no `<select>` or number fields.
  - No text runs past its figure or section.
  - The smallest SVG label at 390/32 is 12.8 px (D10b).
  - `labelcheck16` at 390 found 0 issues across 27 SVGs and 131 labels, with no console or page errors.
- **Control distance** (ctrlgap3, every changed element, after data load, 99 controls): largest gap 829 px at 390, 773 px at 768 and 794 px at 1280. None exceeds its viewport.
- **Mid-word splits.**
  - Prose has only hyphen breaks.
  - Inline code breaks only at the inserted `<wbr>` points (`_ . = ( / \`). No decimal contains a `<wbr>` and none splits at ".". Practice solutions were opened and checked.
  - The shared file index still breaks `grouped_attention_cache|.py` at 390 (minor 3).
- **CSS and JSX.** The CSS braces balance (103/103); `find-jsx-comma-text` is clean.
- **Looked at:** every figure at 390/32, D04, D10b, D11, D14, D22, D23 and D24 at 1280/16, and five figures at 768/32. The D10b tensor drawing is legible. The D24 device line is broken around the layer boxes.

### Ledger

`ledger-row-proposal.json` hashes were recomputed (raw bytes). All 29 files of the current row match. The 22 mismatches and 1 missing path are all inside `previousRevisions[0]`, which is expected because it records the earlier state.

### Minor (do not block)

1. `cache_study.py` is shown inline in §7 with its pinned "retained first FP32 attempt failed before timing" string. Consider offering it as a download only.
2. `prepare-kv-cache-runtime.py` asserts old packet hashes and would refuse to run. Mark it historical or update it; it is not part of build or CI.
3. The shared file index breaks `grouped_attention_cache|.py` at 390 (at punctuation; shared component).
4. Code blocks scroll sideways at all widths (shared follow-up).

Evidence: `scratchpad/closure/kv/` holds:
- `prac.py`, `run/m_solution.py`
- `prec-*/out.txt`, `mb-*/out.txt`
- `gen/lesson.jsx`, `ledger.py`
- `ts-*.json`, `probe-*.txt`, `ctrl-*.log`, `label-390.log`, `states.json`
- `shots390/`, `shots768/`, `shots1280-16/`

## Corrections (round 2, after closure round 1)

1. **Practice J leak through D22 (blocking 1).** J now packs eleven codes, [2, 12, 5, 9, 1, 14, 6, 11, 3, 7, 10]. That gives bytes 194, 149, 225, 182, 115 and 10, for 6 + 8 = 14 bytes versus 22 in FP16. Without the last code it is 5 + 8 = 13 versus 20, because the last code occupied a byte alone. D22 tops out at eight coordinates, so its FP16 size is at most 16 and no state reaches these numbers. The hint and solution were recomputed, the manuscript was regenerated (pin updated), and the topic file is byte-identical to the regenerated `lesson.jsx`. `practice-leak-check.mjs` now covers D22: 384 states (counts 3–8 × 4/8 bits × 17 coordinate-2 values × constant on/off), checking the storage line and the packed bytes. It also scans the body for the new answer strings. It passes.
2. **Return to the default state (blocking 2).** D04 has a "Starting query √2·[ln 2, 0]" button next to its sliders. It restores Query x = √2·ln 2 and Query y = 0 exactly. D22 has a "Starting value 7/15" button, disabled while the group is constant. Checked in the browser at 390/32: move each slider seven arrow steps, press the button, and the figure text is identical to the initial state (D04 reads weighted-value sum [1.2, 0.8] again).
3. **Minor: preparation script.** `scripts/prepare-kv-cache-runtime.py` now starts with a HISTORICAL header. It says the script asserts the pre-revision packet and public hashes, that these assertions now fail by design, and that the bundle is maintained directly.
4. **Minor: `cache_study.py` stays inline.** The generator requires the eleven-program mapping, and the listing is the measured program. The one process line in it (line 56, a string literal written into the protocol) is hash-pinned by the saved study, so it was left unchanged.

Re-measured on a fresh `dist-fix-llm25` build (port 7147, 32 px default font). D04 and D22 control gaps:

| Width | D04 worst gap | D22 worst gap | Page-wide maximum |
|---|---|---|---|
| 390×844 | 811 px (Query x) | 829 px (Group coordinates) | 829 px |
| 768×1024 | 535 px | 660 px | 773 px |
| 1280×900 | 509 px | 660 px | 794 px |

Both starting buttons measure 0 px to everything they change. Page overflow is 0 at all three widths, nothing except code scrolls sideways, and the smallest SVG label is 12.8 px at 390. The ledger proposal was regenerated.

## Closure recheck (round 2, 2026-12-07)

Verdict: **ACCEPT.** Both round-1 blockers are closed and the changes introduce no regression.

Server http://localhost:4795 (dist-review199, build start 17:17:41). The changed sources are older than the build start: manuscript, renderer and topic file 17:07, labs 17:07:45, prepare script 17:08. The `kv-cache` chunk in `dist-review199` contains "Starting query", and the dist copies of the downloads are byte-identical to `public/`. Edge with a real 32 px default font. Scratch: `scratchpad/closure/kv/` (files prefixed `r2-`, plus `buttons2b.json`).

- **Blocker 1 (practice J) is closed.** Recomputed: bytes [194, 149, 225, 182, 115, 10], 6 + 8 = 14 bytes versus 22 in FP16 (8 saved). Without the last code: 5 + 8 = 13 versus 20 (7 saved). The hint and solution text agree.
  - D22's largest FP16 size is 16 bytes (8 coordinates), so no state can print 14/22 or 13/20.
  - At 8 bits, D22 does print totals of 13 and 14, but they come with FP16 sizes 10 and 12 and different payloads, so they do not give J's comparison.
  - `practice-leak-check.mjs` passes, covering 384 D22 states.
- **Blocker 2 (starting state) is closed.** Checked in the browser at 390/32: each slider was moved seven steps, then its starting button was pressed.
  - D04 "Starting query √2·[ln 2, 0]": the figure text matched its initial state exactly, Query x = 0.980258143468547 and Query y = 0. The readout shows [1.2, 0.8] and the weights 0.4/0.2/0.4, as the caption states.
  - D22 "Starting value 7/15": the figure text was restored exactly, with the value at 0.466666666666667.
  - Gaps from each button to every element it changes, measured after a change: D04 686/446/446 px and D22 605/520/520 px at 390/768/1280. All are under the viewport.
  - Full ctrlgap3 run over 101 controls: largest gap 829 px at 390, 773 px at 768 and 794 px at 1280. These are unchanged from round 1.
- **Regeneration.** Run from the new pin (`e79dc42b…`) into scratch, the generator output is byte-identical to `src/learn/data/topics/kv-cache.jsx`.
- **Minors.**
  - `prepare-kv-cache-runtime.py` now has a HISTORICAL header. Closed.
  - Keeping `cache_study.py` inline is accepted with the recorded reason.
  - The shared file index still breaks `grouped_attention_cache|.py`, and code blocks still scroll sideways. Both are shared follow-ups and unchanged.
- **Regressions: none found.**
  - At 390/32: page overflow 0, only the 7 code blocks scroll, 0 clipped choices, 0 text outside its figure, no console errors.
  - The smallest SVG label is unchanged at 12.8 px (D10b).
  - Process-word scan of the page: only the plain-meaning "preserved", "retain" and "projection".
  - Visually, D04 and D22 render cleanly at 390/32.
  - New minor: at 390 the D04 button text wraps between "ln" and "2". A no-break space would keep "ln 2" together.
- **Ledger.** `ledger-row-proposal.json` was recomputed from raw bytes. All 29 files of the current row match. The only mismatches are in `previousRevisions[0]`, which is expected.
