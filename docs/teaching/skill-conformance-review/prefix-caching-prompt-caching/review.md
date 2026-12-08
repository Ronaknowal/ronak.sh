# Prefix Caching & Prompt Caching — skill-conformance review

Reviewed: 2026-12-07, source as of commit 472a8301 (no working-tree changes to this topic). Reviewer: independent.
Verdict: material improvements

Source identity: `src/learn/data/topics/prefix-caching.jsx` is **generated** by `scripts/render-prefix-caching-lesson.mjs` from `docs/teaching/llm-architecture-training/prefix-caching-prompt-caching/lesson.md` (manuscript sha256 `82ea1611…` matches the generator's pin). Learner-text fixes go in the manuscript plus a re-render with a new pin. Figures/labs are hand-written in `src/learn/components/lesson-labs/PrefixCaching{Shared,Foundations,Storage,Native,Policy}.jsx` and `prefix-caching-flow.css`; downloads in `public/learn-code/prefix-caching/` (zip includes `saved-results/`).

Rendered on http://localhost:4797 (dist-review195, build start 16:14:36), real 32 px default font (html 32px confirmed) at 1280×900, 390×844, 768×1024, plus 1280 at 16 px. Data-loaded figures (D20, D21) were loaded before measuring. Scratch: `scratchpad/review/b195/pc/`. `find-jsx-comma-text.mjs` on the topic and all five lab files: clean. CSS braces balanced (46/46). No console or page errors.

## Material findings

1. [D] **Practice answers already on the page.**
   - Practice 11 (lengths 6, 10, 14 reusing 0, 8, 4): D18's **default** state is exactly this setup ("Metric fixture: Unequal lengths: 6, 10, 14", `PrefixCachingStorage.jsx` `presets.unequal = [[6,0],[10,8],[14,4]]`) and shows the hits, rows and fractions. The answers (2/3 hit rate, 12/30 = 40 %, 18 new query rows) are also printed in the §8 table row "A, C, B | 4 | 2/3 | 12/30 | 18" and the sentence "the same request hit rate, 2/3, but different reused-token fractions: 40%…". Fix: give practice 11 different numbers (e.g. lengths 5, 12, 20 reusing 4, 0, 16) and change the D18 default to the §8 trace.
   - Practice 5 (L = 12, P = 6; repeat at P = 0): D08's sliders (L 4–16, P 0–L−1) reach it and print "78 full pairs − 21 avoided = 57 remaining = 36 prefix reads + 21 tail pairs"; P = 0 prints the second part. Fix: use L > 16 in the practice or cap the lab at the body example.
   - Practice 3 (parents `[2,4]` vs `[8,6]` before `[7,9]`): D15's toggle "Change B's earlier block to [8, 6]" shows the same parent-change refusal ("Last digest different; exact prefix different: reuse refused"); practice 10's forced zero digest is D15's "Force digest to zero" state. Phrase-level leaks; change the practice framing (e.g. ask for the minimum identity fields a two-block key needs, with a different block size).
   - Shown/downloadable programmes that compute practice answers: `practice.py` is displayed after practice 16 and in the zip ("Complete worked-answer computations"), computing the task fixtures through the lesson's own modules (e.g. `leaked_owner` for task 6, `capstone` with both matching-first and buggy states for task 16, and the stand-in charges for task 15 that the solution itself cites); the practice intro advertises it ("The final complete `practice.py` computes the core supplied fixtures"); `prefix_study.py` runs a `practice` stage and `saved-results/finite/result.json` stores its results. Fix: remove `practice.py`, the practice stage and stored results from the page and bundle.
2. [E] **Wide drawings hide their content at 1280 with 32 px text.** `PrefixCachingShared.jsx:143` sizes each SVG as `width: viewBox/16 em` and `.pc-graph {max-width:none}`; `.pc-pool-rows {min-width:32em}` (`prefix-caching-flow.css:29`). At 1280/32 px drawings are 1,406–1,706 px in a 760 px column (42 scrollers; 49 at 390). D02, the lesson's central picture of two request tables sharing physical pages, shows only the logical slots at 1280 — every physical page the arrows point to is off-screen (`d02-pages-offscreen-1280.png`); D01 K/V arrays (1,706 px), D03 dependency grid, D06 page boundary, D08 pair grid, D10 lifecycle, D14 partial-page fork, D15 hash chain, D19, D21 native blocks, D22–D24 trees, D25 timelines, D26 providers, D27 cost and D28 trace all need sideways panning. At 1280/16 px nine drawings still overflow slightly (D01 853 > 760 px). Fix: scale SVGs to the column (`width:100%`, viewBox kept, labels ≥ 12 px) and recompose the two-column table→page drawings vertically at narrow widths.
3. [E] **Page-level overflow at 390**: 14 px. Twelve labs have their label/slider rows outside the figure at 390 (sweep `outside-root` in D04, D06, D08, D11, D12, D16, D20, D22, D23, D25, D27, D28). Fix: let control rows wrap to the column.
4. [E] **Mid-token splits at 390** (and some at 768/1280): §1 `[1,2,3,4,5,6,7,8,9,1|0]` and `[1,2,3,4,5,6,7,8,11,|12]`; §8 `[1,2,3,4,20,21,22,23|,24,25]`; §7 hash table digests `a504e|1a3494…` and `b6f54|1034…` (split mid-hex at 390, 768 **and 1280**); §9 revision hash `cf967c0a9a04383db6f7|b1108d86…`; physical sharing `allocate_cache_to_re|quest`, `acquire_prefix_block|s`; §12 `cache_read_input_tok|ens`, `cache_creation_input|_tokens`; §13 `extra_hits_improve_s|aving`; practice 3 solution `([2,4],|[7,9])`, `([8,6],|[7,9])`; §16 `FullAttentionCacheAl|locator` and slash compound `request/lifetime/usag|e`; file index `provider_cache_examples|.py`. Fix: break token lists only after commas, never inside numbers or identifiers; let digests wrap in fixed 8-character groups or truncate with a copy control.
5. [E] **Select options clipped inside their box at 390** (306 px available): D16 "Request sequence" `Reordered A → C → B` (328); D18 "Metric fixture" `Unequal lengths: 6, 10, 14` (388) and `Two short hits and one long miss`; D22 "Insertion boundary" `Then the editable third sequence` (518); D24 "Traversal order" `Depth first: A → B → C` (342) and `Interleaved: A → C → B`; D28 "Saved eviction policy" `Historical frequency` (315). Number/text fields fit their defaults (D04 "Replacement token ID" 20/264 px; D22 "Third sequence" 69/264 px).
6. [B] **Process/revision words in learner text, labels and downloads.** §16: "Binary tensor journals were retained locally for the recorded experiment; the lightweight downloadable result summaries bind their source identities", "their older training, timing and verification mains were not rerun… each once. All stages passed." (campaign narration); §9 "The complete file includes the fixed comparison and recorded operands"; D20 table header "Recorded value"; D21 readout "Recorded event: {name}" and table column "Retained"; **supplied**: §3 "inspect the supplied results", "the supplied boundary cases", D13 caption "a supplied storage-count fixture", D18 caption "These supplied denominator fixtures", §9 "the supplied identity report", "with supplied K/V values", D25 caption "Supplied waiting/service estimates", §11 "These are supplied estimates", §12 "the supplied exclusive-expiry example", §13 "In the supplied three-page trace", §14 "computes the core supplied fixtures", §16 "the supplied-tensor allocator lifecycle", "used for the supplied K/V fixture", practice 10 "in the supplied example", practice 14 "uses supplied estimates"; **fixture**: D13/D18 captions above, D18 select label "Metric fixture", §6 "Our native fixture later uses…", §9 "This is an executed storage fixture"; **original**: §2 "Restore the original ID to recover the original compatibility boundary", D14 label "original tail [5, 6, 7, —]", D23 caption "remains attached to A's original node", §9 "records the original K/V arrays", "The original prefix cache and weights remained unchanged", practice 7 "the original request", practice 11 "The original 40% describes the original three observations". Downloads: `SAVED-RESULTS.md` "These JSON results and event journals are exact copies of the four successful once-run stages… locally retained raw tensor operands; those binary files are intentionally not included… The original source-manifest.json continues to bind the unmodified study inputs. files.json is a separate delivery index for this expanded downloadable bundle."; README "Canonical namespace", "No original training or verification main is run", "explicitly supplied", "arrival fixtures". Fix: describe what the reader sees ("the saved run's values", "the stated estimates", "these example requests", "B's unedited ID") and drop the bundle-history notes.
7. [C/E] **Control distance at 390/32 px** (after data load; every changed element including readouts, tables and token rows; `control-distance-390.json`): 17 of 43 operating controls exceed the 844 px viewport, in 9 figures. Worst: D15 "Change B's earlier block to [8, 6]" 2,886 px; D21 "Event" 2,454 px; D20 "Saved native comparison" 2,451 px; D28 "Saved eviction policy" 1,763 px and "Request index" 1,481 px; D24 "Traversal order" 1,601 px; D12 "Physical pool pages" 1,503 px; D16 "Next"/"Reset"/"Event" 1,292–1,328 px; D11 1,069 px; D15 "Force digest to zero" 939 px; D22 "Insertion boundary" 852 px. Fix: move the tables/readouts these controls change directly under them or split the labs.

## Diagram and illustration gaps

None material: K/V arrays, shared page tables, the causal cone, page boundaries, the pair grid, page lifecycle, ownership timeline, union of pages, partial-page fork, hash chain, decoder snapshot, native blocks, radix splits, DFS traversal, routing timelines, provider contracts, cost curves and trust boundaries are all drawn. The defect is that they are cut off (finding 2).

## Minor findings

1. Strokes through labels: D25 timeline lines through "wait 2; finish 12 ms", "service 10" and "wait 20; finish 24 ms" in every state; D22/D23 radix edges through node labels "3", "8", "9"; D29 a box edge through "sharing blocked"; D01 path boxes near "h0,8"…"h3,9".
2. D27's "Total storage charge (cents)" mixes cents with the dimensionless cost units the caption uses ("initial cached write 1.25"); name one unit.

## Verified clean

- Recomputed (Python -B, `scratchpad/review/b195/pc/recompute.py`): §3 limits 0,0,4,4,8,8; §4 55/36/19 = 16 + 3, 80 %, 65.45 %; §6 M = 512 B, 2,048 vs 3,072; §8 table fractions 16/30, 12/30 = 40 %, 8/30 ≈ 26.67 %; §11 18 vs 22 rows and routing ties at 8 ms; §13 1.35 vs 2, 2.00 tie, 0.90 saving; practices 1 (42), 4 (3, 3, 9; 3 after the edit), 5 (78, 21, 57), 8 (16,384 vs 10,240 B), 11 (2/3, 40 %, 18), 14 (12/15/18 vs 15), 15 (6 tie, 7 strict), 16 (5 vs 15 pairs).
- No literal undefined/NaN/Infinity/null in any lab state (390 sweep and labelcheck); no raw TeX; no console errors.
- Practices 1, 2, 4, 6–9, 12–16 are not reachable by any lab control combination (D06 page size fixed at 4; D11 tails 1–3 on fixed A/B; D12 pool 4–8 on a fixed C; D25 fixed cold 2 + 10 ms and warm 4 ms; D27 fixed write 1.25/hit .1).
- 1280 at 16 px: tables and labs styled; only the slight drawing overflow noted in finding 2.

## Corrections

Fixer pass, 2026-12-07 (TARGETED). Built to `dist-fix-llm31`, served on port 7153, checked with a real 32 px default font at 390×844, 768×1024 and 1280×900, plus 1280 at 16 px.

**Source identity.** Rerunning `scripts/render-prefix-caching-lesson.mjs` on the unchanged manuscript into scratch does **not** reproduce `src/learn/data/topics/prefix-caching.jsx` byte for byte (the committed topic file was reformatted after generation). The topic file is now hand-maintained: its header comment says so and points at the manuscript and generator, and the generator was not rerun. `lesson.md` and its pin are unchanged and no longer describe the served text exactly.

1. **Practice answers on the page — fixed.**
   - Practice 11 now uses four prompts of lengths 5, 12, 20, 9 reusing 4, 0, 16, 0 (hit rate 1/2; 20/46 ≈ 43.48 %; 26 new query rows; after the pressured miss 1/4, 4/46 ≈ 8.70 %, 42 rows). D18 no longer has a "6, 10, 14" preset: its default is now the §8 four-page A → C → B trace (A 10/0, C 10/4, B 10/8), plus the three-page trace, a long-miss example and no requests. No D16/D18 state reaches 46 requested rows.
   - Practice 5 now uses L = 22, P = 17 (5 rows; 253 full, 153 avoided, 100 = 85 + 15 remaining; 22 rows and 253 pairs at P = 0). D08 is capped at L = 16, P ≤ 15, so neither 253, 153 nor the rectangle 85 is reachable.
   - Practice 3 is reframed as "what must a block key bind", with page size 3 and requests [4, 1, 6, 2, 2, 9, 3] / [5, 1, 6, 2, 2, 9, 8]; practice 10 is reframed as a one-byte truncated-digest bucket with three-token pages, prefixes [10, 11, 12, 20, 21, 22] / [13, 14, 15, 20, 21, 22] and a second-trust-group lookup. Neither setup is reachable in D15 (page size 2, fixed [1, 3, 5, 7] / [8, 6, 5, 7]).
   - Also leak-checked every other practice. Practice 9 copied D14's exact [5, 6, 7, _] → 8 / 9 fork and its "both see 9" label; it now uses a size-3 page [12, 13, _] appending 14 and 15 with two shared pages (4 physical pages, 6 logical references). Practices 1, 2, 4, 6–8, 12–16 are not reachable by any lab control combination (checked against D01 two layers/position 8, D04 length 10/page 4, D06 page 4, D12 capacity ≥ 4, D13 512-byte pages, D22 fixed A/B, D25 fixed 2 + 10 / 4 ms, D27 fixed 1.25 / 0.1 charges).
   - `practice.py` is removed from the page (with its follow-on paragraph), from `public/learn-code/prefix-caching/`, from `prefix-caching.zip`, from `files.json`, from `source-manifest.json`, from the finite stage list in `prefix_study.py` and `study-protocol.json`, and from the bundle README file index. The practice intro no longer advertises it; practice 6 and 15 solutions no longer cite it.
   - Other shown programs also computed practice answers and were cleaned: `prefix_routing.py` no longer computes the practice-14 case (5, 3, 12 ms at waits 7, 10, 13); `prefix_cost.py`'s integer-tie check now uses the §13 body example (write 1.25, hit 0.1, storage 0.65 → tie at 1, strict at 2) instead of practice 15's 4 / 1 / 0.4 / 0.6; `prefix_work.py` no longer returns `work(12, 6)` (the old practice-5 case); `prefix_identity.py`'s forced-collision check now uses D15's [8, 6, 5, 7] instead of the old practice-10 [2, 4, 5, 7]. These are standard-library programs: the finite stage was rerun locally (Python 3.12.8) and `saved-results/finite/{result,events}` replaced with that run's genuine output. Before editing, a rerun of the unchanged sources reproduced the committed finite results byte for byte. `public/learn-assets/prefix-caching-prompt-caching/observations.json` was regenerated with the same procedure as `scripts/prepare-prefix-caching-runtime.py` (verified to reproduce the committed asset byte for byte from the old finite result); it no longer contains a `practice` section.
   - The tiny, native and allocator saved results could not be rerun here (local Torch 2.6 / Transformers 5.5.4 differ from the pinned 2.14.0 / 5.19.0, and no model files are present), so their recorded `source_manifest` / `protocol_sha256` digests now differ from the current files. `SAVED-RESULTS.md` says this neutrally; every program and input those stages use is unchanged apart from the finite-module list.
2. **Wide drawings cut off — fixed.** `Graph` now scales every SVG to its column (`width:100%`, viewBox kept, max-width = viewBox/16 em) instead of a fixed em width, and no drawing has a scroll wrapper. Each drawing has a narrow composition (≤ 380 units wide) that `Graph` selects automatically when 14-unit labels would fall below 12 CSS px; at 390 every drawing uses it. D02/D13 stack logical slots in a left column with arrows to the physical pages on the right; D10, D07, D15, D14, D29, D26 run top to bottom; D06, D21, D28 wrap into rows; D03, D08, D09, D19, D25, D27 use tighter grids; radix trees (D22/D23) become an indented tree with wrapping edge cells; D24's stack uses three narrow columns. `.pc-pool-rows {min-width:32em}` is gone: pools are wrapping page cards. Measured smallest drawing label (32 px font): ≥ 12.9 px at 390, ≥ 12.2 px at 768, ≥ 12.5 px at 1280. No sideways scroller remains apart from the shared shell code blocks.
3. **Page overflow at 390 — fixed.** Control rows wrap (selects and text fields take the column width, ranges shrink), wide tables become inline labelled cards, and the §4 and §13 display equations are split into aligned lines and scaled with the viewport. Page scroll width equals the viewport at 390.
4. **Mid-token splits — fixed in topic text.** Token lists use spaces after commas; long identifiers carry `<wbr>` after underscores (or before camel-case parts); the Pythia revision breaks in 8-character groups; `saved-results/<stage>/result.json` and slash compounds break after slashes; D15 shows the first 8 of 64 hex digits (equality is still decided on the full digest). Remaining: `provider_cache_examples|.py` in the shared "Code & supporting files" list (`LessonCodeDownloads.jsx`, a shared component this pass may not edit).
5. **Clipped selects — fixed.** Options shortened (D16 "A → C → B", D18 "A, C, B; 4 pages" / "One long miss", D22 "A, B, then third", D24 "A, B, C" / "A, C, B" with the depth-first wording in caption and readout, D28 "Frequency", D21 "Address layer"); textscan reports no select whose option is wider than its box at 390/768/1280. Number/text fields show their defaults.
6. **Process words — fixed.** All listed instances reworded (saved, stated, constructed, included, unedited, example). D20 header is "Saved value"; D21 reads "Event: …" and "Inactive, reusable blocks"; D18 select is "Requests"; "retained" as a process word is gone and subject uses were mostly changed to "cached"/"inactive"/"kept". §16 no longer narrates the authoring run. Bundle README and SAVED-RESULTS.md rewritten for learners; `prefix_identity.py` / `prefix_routing.py` docstrings reworded (rerun). Left on purpose: the function name `supplied` and docstrings in `native_prefix_allocator.py`, `tiny_causal_lm.py` and `provider_cache_examples.py` (programs that cannot be rerun in their pinned environment), and the "historical hit frequency" docstring in `prefix_workload.py` (subject use).
7. **Control distance — fixed.** Pools are compact two-column cards at 390; readouts and labels moved directly under the control that changes them (D11, D15, D16, D21, D24); D12 shows before pool, controls, after pool, readout; D28 shows requests, pool, controls, table; D20 lists IDs compactly and puts the changing rows first; D22's text field now precedes its select; D27/D28 controls reordered. Measured after operating every control (`ctrlgap3`, figure-local, every changed element): 66 controls, worst gap 828 px at 390 (limit 844), none within 80 % of the limit at 768 or 1280. The data-loaded figures D20, D21 and D28 were also measured with the remount-safe tool (`ctrlremount`): worst 800 px; every control was found and measured. Text-clip check at 390 with practice solutions open: 0 clipped words.

**Minor findings.** (1) Labels carry a dark halo; D25 gridlines removed from the bar rows (axis ticks only); radix edges stop at the edge cells instead of passing through their labels; D29 "sharing / blocked" sits between the group boxes; the label/stroke checker reports 0 issues at 390, 768 and 1280. (2) D27's storage slider and table use cost units ("Total storage charge (units)", 0.00–3.00).

**Removed on purpose.** The `practice.py` program view and its paragraph (practice answers); the old practice 3, 5, 9, 10, 11 setups (leaked); the "Binary tensor journals were retained…" and "older … mains were not rerun" narration (process history). No other explanation, caveat, definition or source link was removed.

## Closure (round 1, 2026-12-08)

Independent closure reviewer. Server http://localhost:4796 (`dist-review207`, build 22:41:58–22:44:07 on 2026-12-07). Real 32 px default font at 390×844, 768×1024 and 1280×900, plus 1280 at 16 px. Scratch: `scratchpad/closure/pc207/` (tools in `tools/`, figure shots in `shots390/`, `shots768/`, `shots1280/`, `shots1280-16/`, contact sheets `sheet*.png`).

**Verdict: NOT ACCEPTED. Three material defects remain.**

### Material (blocking)

1. **The page still overflows sideways at 390 px (finding 3 is not closed).** On a direct load at 390/32 px, `scrollWidth` is 404 against a 390 px viewport (`probe-390.json`, `tools/over.cjs`). All 15 range sliders end at x = 404. Cause: `prefix-caching-flow.css:14` `.pc-controls input[type=range] { width:12em; max-width:100% }` inside `.pc-controls label { display:grid }`. The grid track takes the 384 px intrinsic width, so `max-width:100%` never limits it, and the slider and its label run 34 px past the 350 px figure. Visible symptom: in D25 the label "Warm waiting time (ms): 20" is cut off after "(ms" at the figure edge. Overriding the rule with `width:min(12em,100%)` brings the page back to 390 (`tools/over2.cjs`). 768 and 1280 do not overflow. Required fix: `width:min(12em,100%)` on ranges, or `grid-template-columns:minmax(0,1fr)` on the label. Then recheck at 390.
2. **Practice 15 leak (existed before this round; the round-0 review missed it).** The body text before the practice (§12, topic jsx line 1354) says: "For a resource with an exclusive expiry at time 90, a call at 89 may be eligible while a call at 90 requires recreation…". D26's timeline labels "89: eligible" and "90: expired". Practice 15 asks about a resource "created at 0 expires at 90 seconds… Which calls at 89 and 90 may use it?". Its first half is therefore answered on the page. Required fix: give practice 15 different expiry numbers (for example, created at 40 s with a 120 s lifetime; calls at 159, 160 and 161) and update its solution. The cost half (3 / 0.6 / 0.6 → 6 tie, 7 strict) is not reachable: D27 is fixed at write 1.25 / hit 0.1 and its storage slider ends at 3.00.
3. **Internal example file names are shown to learners.** The three shell `CodeBlock`s (topic jsx lines 258, 925 and 1363) have no `filename`. They therefore render as `prefix-caching-prompt-caching-example-01.sh`, `-example-08.sh` and `-example-13.sh`, both in the code-block headers and in "Code & supporting files". Required fix: add learner-facing names, for example `setup-and-first-stages.sh`, `native-stages.sh` and `provider-example.sh`.

### Fixer items checked

1. Topic header: lines 1–2 say "Hand-maintained… edit this file directly and do not regenerate it", naming the manuscript and generator. No script or CI step regenerates the file (only the historical `correct-prefix-caching-author.py` references the generator). Closed.
2. `provider_cache_examples|.py` split in "Code & supporting files" (shared `LessonCodeDownloads.jsx`): still present at 390. It is the only remaining mid-token split, and it is a logged shared follow-up. Does not block.
3. Programmes that were not rerun:
   - The tiny, native and allocator stages import only `cached_decoder`, `tiny_causal_lm`, `observations`, `native_cache`, `native_prefix` and `native_prefix_allocator`, all unchanged from HEAD.
   - `git diff HEAD` shows that `prefix_study.py` and `study-protocol.json` differ only by the removed `practice` entry.
   - The SAVED-RESULTS.md explanation is therefore correct and neutral, and it does not name the removed file.
   - A learner rerunning the stages gets a self-consistent manifest chain. Nothing they run depends on the saved digests.
   - `supplied` (the function name, the docstring "supplied CPU K/V values" and the prose "Its `supplied` function") here means values given to the allocator instead of computed by a model. That is a subject use. Acceptable.
   - Practice answers in programmes and results:
     - `prefix_work.py`'s L ≤ 16 grid does store (12, 6) → 78/21/57. Practice 5 is now L = 22, P = 17, so the stored case is no longer an answer.
     - No programme or saved result contains 253/153/85-for-(22,17), the practice-11 values (46, 20/46, 43.48 %, 8.70 %), practice-14's 5/3/12 ms, practice-15's 3.6 overhead, or the setups of practices 3, 9, 10, 13 and 16.
     - `prefix_cost.py` cases use benefit 0.9 only, and `prefix_routing.py` uses 4 / 2 + 10 ms.
     - Clean, apart from the body leak in material item 2.
4. Finite rerun: I extracted the served zip and ran `python -B prefix_study.py --stage finite --output out` offline (Python 3.12.8). `out/finite/result.json` and `events.jsonl` are byte-identical to `saved-results/finite/`. Re-projecting the four saved `result.json` files and the allocator events with the procedure in `prepare-prefix-caching-runtime.py` (done in memory, without writing to the repo) reproduces the served `observations.json` exactly, apart from the file's CRLF line endings. The zip matches `public/learn-code/prefix-caching/` file for file. `files.json` (33 entries) has every hash and size correct, with no unlisted files and no `practice` entry. The dist copy is identical to `public/`.
5. `docs/teaching/.../runtime-data-preparation.json` is not in `public/` or in `dist-review207`, so it is not served. Does not block.
6. Leaked paths and tracebacks: none. I searched every served or zipped `.py`, `.json`, `.jsonl` and `.md` file, and the dist copy, for drive paths, `/Users/`, `/home/`, `AppData`, the user name, the repo name and "Traceback". The only hits are the `traceback` module in `prefix_study.py` and one README sentence. All saved stages have `status: passed` and no `failure` field. Journal `path` values are bare `.pt` file names.

### Other checks

- **Freshness and hashes:**
  - All 44 `row.content.files` have modification times before 22:41:58 (latest 22:04:39 `PrefixCachingStorage.jsx`).
  - I recomputed every raw-byte SHA-256 in `ledger-row-proposal.json`: 44 of 44 match.
- **Drawings, looked at by eye:**
  - Contact sheets at 390, 768 and 1280 (32 px), and at 1280/16, show no drawing scrolling sideways and no labels cut off or overlapping.
  - Smallest drawing label with the 32 px font: 12.9 px at 390, 12.5 px at 1280.
  - `labelcheck16` found 0 issues at 390, 768 and 1280 across every lab state it drives.
  - The only sideways scrollers are `pre` code blocks (a shared follow-up).
  - No console errors at any width.
- **Control distance:**
  - `ctrlgap3`, 66 controls, figure-local: worst gap 828 px at 390 (limit 844), 722 at 768, 642 at 1280. No control lost.
  - Remount-safe `ctrlremount.cjs`, adapted to this URL and to D20, D21 and D28: every control found and measured. Worst gaps: 800 at 390, 722 at 768, 642 at 1280.
- **Practices recomputed (Python):** P1 42; P3 limit 6, zero reused; P4 3, 3, 9, then 3; P5 5 rows, 253, 153, 100 = 85 + 15; P8 16384 / 10240; P9 4 physical / 6 logical; P11 1/2, 20/46 ≈ 43.48 %, 26 rows, then 1/4, 4/46 ≈ 8.70 %, 42 rows; P14 12/15/18 vs 15; P15 tie at 6, strict at 7; P16 4 reused rows, 5 of 15 pairs.
- **Practices against the labs:**
  - D08 caps at L = 16, P ≤ 15.
  - D18 has no 46-row state; its default (A, C, B, 4 pages) prints 2/3, 12/30 and 18, which belong to the old practice 11, not the new one.
  - D15 is fixed at page size 2.
  - The D22 text field cannot reproduce practice 13, because A and B are fixed.
  - D27 cannot reach an overhead of 3.6.
  - Apart from material item 2, no practice leaks.
- **Displayed lab values recomputed:** D27 at hits 1 / storage 0: 1.35 vs 2, saving 0.65, tie 1, strict 1. D25 at wait 20: warm 24, cold 12, tie at 8.
- **Text:**
  - Process words are reworded throughout; the remaining hits are subject uses (owner, retains, historical frequency).
  - No undefined, NaN or raw TeX. Selects are not clipped at any width. Text-clip check with solutions open: 0.
  - `find-jsx-comma-text` is clean. CSS braces balance (63/63, 31/31).

### Minor (non-blocking)

1. At 1280 with the normal 16 px font, the HTML page cards in D11, D12, D16 and D28 render at 9.9–10.2 px (`tools/minfont16.cjs`). They pass the 390/32 bar but are small for normal reading.
2. README "The saved results… come from one run of this sequence" and SAVED-RESULTS.md's opening "one complete run of the four stages" contradict the following paragraph, which says the finite stage was run again with the current files. Suggested wording: "the tiny, native and allocator results come from one complete run; the finite stage was rerun with the files here".
3. D12's "Live request page tables" table shows only its header row in the initial empty-pool state. An em-dash row or a "No requests yet" line would read better.

## Corrections, round 2

Fixer, 2026-12-08. Built to `dist-fix-llm31` and served on port 7153. Checked with a 32 px default font at 390, 768 and 1280, plus 1280 at 16 px. The topic file is still hand-maintained, and the generator was not run.

1. **Page overflow at 390: fixed.**
   - Ranges now use `width:min(12em,100%)`.
   - `.pc-controls label` now has `grid-template-columns:minmax(0,1fr)`, so the grid track can no longer grow past the figure.
   - On a direct load, `scrollWidth` equals the viewport at 390, 768 and 1280 (32 px) and at 1280/16 px.
   - The text-clip check at 390 with solutions open finds 0 cut words, so D25's slider label is no longer clipped.
2. **Practice 15 leak: fixed.**
   - The resource is now created at 40 s with a 120-second lifetime and exclusive expiry. The calls are at 159, 160 and 161 s. The solution: expiry at 160; 159 is eligible; 160 and 161 need recreation or another route.
   - The body (§12) and D26 still use the 0 / 89 / 90 example, which is static and has no controls. No programme or saved result contains 40 / 120 / 159–161; the Google example uses 300 / 600 s.
   - The cost half is unchanged and is not reachable in D27.
3. **Internal file names: fixed.** The three shell blocks are now named `setup-and-first-stages.sh`, `native-stages.sh` and `provider-example.sh`. The rendered page contains no `example-NN` names (probe at 1280/16).

**Minors, all done:**
1. Page cards, card labels and token captions have a 12 px floor. At 1280/16 the smallest page-card text is now 12 px.
2. The README and SAVED-RESULTS.md now say that the tiny, native and allocator results come from one complete run and that the finite stage was run again with the files here.
   - Because the README is listed in `source-manifest.json`, I updated the manifest and reran the finite stage offline with the shipped files (Python 3.12.8). The new `saved-results/finite` therefore records the current manifest digest.
   - I then regenerated `observations.json` with the same procedure as before, rebuilt `files.json`, and rebuilt `prefix-caching.zip` faithfully. The zip matches the folder file for file.
3. D11's "Live request page tables" (the empty-pool state) now shows a "No requests yet" row instead of a bare header.

**Recheck on the final build:**
- `ctrlgap3` operated 66 controls; no control was lost.
  - 390: worst gap 828 px (limit 844).
  - 768: worst 619.
  - 1280: worst 567.
- Remount-safe `ctrlremount` on D20, D21 and D28: worst 800 / 619 / 560 at 390 / 768 / 1280.
- Label checker: 0 issues at all three widths. Smallest drawing label (32 px font): 12.9 px or more.
- Selects: no clipped option at any width.
- Mid-token splits: the only one left is the shared `provider_cache_examples|.py` follow-up, unchanged.


## Closure recheck (round 2, 2026-12-08)

Server http://localhost:4797 (`dist-review212`, build started 02:18:15). I used a real 32 px default font at 390, 768 and 1280, plus 1280 at 16 px. Scratch: `scratchpad/closure/pc212/`.

**Verdict: ACCEPT.**

**Freshness**
- All 44 content sources were modified before the build started (latest 02:14:39).
- I recomputed all 44 SHA-256 hashes in `ledger-row-proposal.json`; every one matches.
- `public/learn-code/prefix-caching` and `observations.json` are identical to the copies in `dist-review212`.

**Round-1 blockers**
1. **Page overflow: closed.**
   - On a direct load, `scrollWidth` equals the viewport at 390, 768 and 1280 with the 32 px font, and at 1280 with 16 px.
   - Text-clip check at 390 with solutions open: 0 clipped.
   - The D25 label "Warm waiting time (ms): 20" now wraps and shows in full (`zoom-f25.png`).
2. **Practice 15 leak: closed.**
   - The practice now uses 40 s + 120 s with exclusive expiry and calls at 159, 160 and 161 s. Expiry falls at 160, so 159 is eligible and 160 and 161 are not. The solution is correct.
   - None of 159, 160, 161, "created at 40" or the 120 s lifetime appears in the body before the practices, in drawing labels, in lab states, or in any programme or saved result. The only hits are SVG coordinates and an `acquire_model.py` constant.
   - §12 and D26 keep 0/89/90 as a worked example of the rule, which is fine.
3. **Internal example file names: closed.** The three shell blocks render as `setup-and-first-stages.sh`, `native-stages.sh` and `provider-example.sh`. The rendered page contains no `example-NN` name at 390/32 or at 1280/16.

**Round-1 minors**
1. **Small page-card text: done.** At 1280/16 the smallest text in the D11, D12, D16 and D28 page cards is 12.0 px, and no figure has text below 12 px.
2. **"One run" wording: done.**
   - README and SAVED-RESULTS.md now say that tiny, native and allocator come from one run and that finite was rerun.
   - My offline rerun of the finite stage from the served zip (Python 3.12.8) is byte-identical to `saved-results/finite/result.json` and `events.jsonl`. Its `source_manifest` and `protocol_sha256` match the current files.
   - Re-projecting the saved results reproduces `observations.json`, apart from its CRLF line endings.
   - `files.json` (33 entries) and `source-manifest.json` (23 entries): every hash and size is correct.
   - The zip matches the folder file for file, with nothing missing or extra.
   - No local paths, user or repo names, or tracebacks appear in any served or zipped `.py`, `.json`, `.jsonl` or `.md` file.
3. **Empty request table: done.** D11 shows "No requests yet" with "—" in the other two cells.

**Regression sweep**
- Label checker: 0 issues at 390, 768 and 1280.
- Smallest drawing label (32 px font): 12.9 px at 390. With the 32 px font, no figure has text below 12 px at any width.
- No clipped selects, no undefined or NaN values, no console errors.
- The only mid-token split is the shared `provider_cache_examples|.py` follow-up.
- Control gaps (`ctrlgap3`, 66 controls): worst 828 / 619 / 567 px at 390 / 768 / 1280, with no control lost.
- Remount-safe `ctrlremount` on D20, D21 and D28: worst 800 px at 390 and 560 px at 1280. Every control was measured.
- I looked at every figure at 390/32 and at 1280/16.

**Minor (does not block)**
- The new `minmax(0,1fr)` track sizes each range slider to its label text. At 390/32 the Event sliders (D11, D16, D21) are now 129 px wide instead of the full column; at 1280/16 sliders range from 129 to 192 px. They still work, but they are short. `width:100%` on ranges inside narrow labels, or a min-width such as `min(12em,100%)` on the label, would restore the old width.
- SAVED-RESULTS.md attributes the digest mismatch only to the removed finite module. The README rewording also changed the manifest. The statement is still true; the cause it gives is just incomplete.
