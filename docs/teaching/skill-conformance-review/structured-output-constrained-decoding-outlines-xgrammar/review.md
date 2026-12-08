# Structured Output & Constrained Decoding (Outlines, XGrammar) — skill-conformance review

Reviewed: 2026-12-07, source as of commit 472a8301 (no working-tree changes to this topic). Reviewer: independent.
Verdict: material improvements

Source identity: `src/learn/data/topics/constrained-decoding.jsx` is **generated** by `scripts/render-constrained-decoding-lesson.mjs` from `docs/teaching/llm-architecture-training/structured-output-constrained-decoding-outlines-xgrammar/lesson.md` (sha256 `486a7a73…`, matching `content-release-root.json`). The script writes `…/lesson.jsx`; the topic file is identical apart from its import paths. Labs are hand-written in `src/learn/components/lesson-labs/ConstrainedDecoding{Shared,Foundations,State,Evidence}.jsx` with `constrained-decoding.css` and `constrained-reading.css`; downloads in `public/learn/examples/constrained-decoding/`.

Rendered on http://localhost:4797 (dist-review185), real 32 px default font (html 32px confirmed) at 1280×900, 390×844, 768×1024, plus 1280 at 16 px; recorded native data (D21–D23) loaded before measuring. Scratch: `scratchpad/review/b185/cd/`. `find-jsx-comma-text.mjs` on topic + lab files: clean. CSS braces balanced (39/39, 60/60, 52/52). No console errors.

## Material findings

1. [D] Shown and downloadable programme that computes the practice answers: `practice.py` is displayed directly after practice 14 (`<!-- CODE practice.py -->`), described in the practice intro ("The complete `practice.py` checks the finite calculations with fresh values"), and shipped in `constrained-decoding.zip`; its docstring is "Fresh worked examples for all fourteen practice tasks" and `main()` appends an answer object per task (task 1 failure classes, task 2 prefix states, …). Fix: remove it from the page, folder and archive.
2. [D] Practice leaks through free-text lab inputs:
   - Practice 2 (`8`, `8.`, `.8`, `8.0`): D04's "Number bytes" text field accepts these strings and shows, byte by byte, the state, viability, acceptance and dead state — the whole answer.
   - Practice 9 (`[[4],5]` depths, why `[4,]` fails): D14's "Array bytes" field accepts both strings and the byte stepper shows frame depth after each byte and the rejection at `]`.
   Fix: change the practice languages/strings to ones the labs do not accept (e.g. a signed-decimal or exponent variant for task 2; a three-level array with a different rejection point, or a grammar variant, for task 9), or restrict the lab inputs to the body examples plus presets.
3. [E] Wide drawings at large text: `Drawing` sets every SVG `width: viewBoxWidth/16 rem` (`ConstrainedDecodingShared.jsx`, e.g. 660/16 = 41.25 rem = 1,320 px at 32 px) and `.cd-table {min-width:30rem}` (960 px). With a 32 px font every drawing and table scrolls sideways **at 1280** (38 scrollers: drawings 1,253–1,453 px and tables 973–1,049 px in a 760 px column). The opening record anatomy D01 is cut after "Sepal" and D05's token walk after "x" in the visible part (`wide-drawings-cut-1280.png`); 36 scrollers at 390 and 768. Fix: `width:100%` with a viewBox and label sizes ≥ 12 px, recomposed narrow layouts; let tables wrap.
4. [C/E] Control distance at 390/32 px (`control-distance-390.json`): 11 of 60 controls exceed the 844 px viewport — D22 "Source row" 2,900 px and "Generation arm" 2,002 px, D23 "Evaluation metric" 2,143 px, D07 "k" 1,507 px, D14 Reset/Back/Step 868–1,217 px, D17 fixture/cap/policy 894–1,101 px, D18 P(x | B) 873 px. Fix: controls under the elements they change (D22 raw text and check table, D23 table, D07 bars).
5. [E] Mid-token splits at 390 (`overflow-wrap:anywhere` on inline code): `compile_finite_schem|a` (§6); `outlines.from_transf|ormers(model,`, `outlines.Generator(w|rapped,`, `outlines.types.JsonS|chema(schema,`, `backend="outlines_co|re")`, `xgrammar_schema_repl|ay_completed`, `xgrammar_schema_repl|ay_terminated` (§10); `TokenizerInfo.from_h|uggingface` and the revision hash (§11); practice code `{"species":"versicol|or"}` and two siblings (task 1), `NestedMatcher.acce|pt` (task 3 solution), `sequence(optional(li|teral('a')),` (task 6), `compile_regular(li|teral('£'))` (task 8), `conditioning.compa|re` (task 11). Fix: break code only at punctuation.
6. [E] Page-level overflow of 13 px at 390, from the §12 paragraph "With supplied model work of 8 ms…" (its unbreakable inline code `max(8,3)+1 = 9 ms`).
7. [E] Select options clipped at 390 (avail 315 px): D17 "Fixture" `E2, then 82 AC, then EOS` (379); D17 "Stop policy" `Cancel before next callback` (432), `No finite support at next callback` (520); D22 "Generation arm" `XGrammar generic JSON` (372); D23 "Evaluation metric" `Exact-number schema` (349), `Original float-schema` (332). No number fields.
8. [E] Strokes through labels: D16 generation loop — connector lines run through the "logits" and "mask" labels; D19 library ownership — a line runs through "returned text" (all widths, all states).
9. [B] Process/revision language reaching learners: §11 "The original float-parser validator accepted twelve in each schema arm; its different result is retained separately"; Summary "The original float-validator acceptance of all twelve manual outputs exposes a further numeric representation boundary"; D23 option "Original float-schema"; §10 "Its original `completed` and `terminated` fields…", "the inspected `any_order=True` mode"; **recorded** (§10 "These are recorded outputs from XGrammar 0.2.8", D21 caption/labels "Recorded action", §11 "the same recorded outputs", "shared setup recorded separately", "all 48 recorded outputs", references); **retained** (§3 "the retained study", §8 "The retained example", §10 "In the retained example", §11 "The retained manual XGrammar output", D22 caption "All raw responses are retained", references "The retained native examples"); **supplied** (§4 "the same supplied model probabilities", §12 "With supplied model work", D26 caption "Supplied cost model"); **fixture(s)** (D17 select "Fixture", caption "Deterministic teaching fixtures", §8 "the deterministic fixture"); **historical** (references "Its historical timings"). README: "recorded environment", "retains the original float-validator analysis", "the original float parser accepted 12/12", "A copied historical study belongs to its original environment and is for inspection", "the recorded weights hash". Fix: describe the measurement and the two validators as subject matter ("a float-parsing validator accepts all twelve; an exact-decimal validator accepts five"), not as the review history.

## Diagram and illustration gaps

None material. The record anatomy, three checks, prefix trie, decimal DFA, whole-token walk, masked mass, trie/index, compiler, nested tree and stack, generation loop and future-mass tree are all drawn before their walkthroughs (their wide-layout clipping is finding 3).

## Minor findings

1. D18 prints "undefined" for global conditioning when both future masses are 0 — an intended mathematical statement; consider "not defined (no valid mass)".
2. "canonical numeric spellings" (§6) is subject usage but appears on the process-word list; "one fixed numeric spelling" avoids it.
3. Practice 3 is partly reachable in D10 ("Index prefix" accepts `5.`) though with the body's fixed vocabulary, not the practice tokens.
4. The control sweep found one control removed from the DOM while operating (index 14, D10 index lab), with no console error; check that state changes do not re-mount controls (focus loss for keyboard users).

## Verified clean

- Recomputed (Python -B): §4 q = (0, 2/3, 1/3, 0, 0) and 4/7, 2/7, 1/7; §9 0.05/0.45 → 0.1/0.9; §12 bitset 50,304 bits = 6,288 bytes, crossover R > 108/11 → 10, 8/3/1 ms → 12 vs 9 ms; practices 4 (3/4, 1/4, 0.6), 5, 7 (11 vs 7), 9 (depths 1,2,2,1,1,1,0), 11 (12/19, 7/19), 13 (6/10), 14 (R > 30/11 → 3).
- No NaN/Infinity in lab states (390 sweep); no console errors; 1280/16 px styling intact; scratch (automata, token index, nested parser, constrained loop) and library (Outlines Generator, XGrammar compiler/matcher) routes both explained; all 14 practices have hints and solutions.

## Corrections

Fixer, 2026-12-07 (TARGETED). Generator check first: rerunning `scripts/render-constrained-decoding-lesson.mjs` on the unchanged manuscript into a scratch copy, with the `../../../../src/learn/` → `../../` import mapping, reproduced `src/learn/data/topics/constrained-decoding.jsx` byte for byte. So prose fixes were made in `lesson.md`, its pin in `content-release-root.json` was updated (with the changed `examples/` pins), and the topic was regenerated. The generator gained one post-processing step: inline code longer than 12 characters gets `<wbr/>` after `, : . { [ ( / _ = |` so code breaks only at punctuation. Lab changes are in `ConstrainedDecoding{Shared,Foundations,State,Evidence}.jsx` and `constrained-decoding.css` (no other importers).

1. practice.py — removed. The `<!-- CODE practice.py -->` block and the practice intro sentence that pointed at it are gone; "worked practice" was dropped from the opening route; the programs paragraph now says eleven displayed programs. `practice.py` was deleted from `examples/` and `public/learn/examples/constrained-decoding/`; README no longer lists it. `files.json` and `constrained-decoding.zip` were rebuilt with a scratch copy of the packaging code from `scripts/package-constrained-content.py` (fixed 2026-10-08 timestamps, deflate, case-insensitive sort); that script first reproduced the old zip and manifest byte for byte from the unchanged folder (sha256 1922b949…), so the rebuild is byte-faithful. New zip: 75 members, no practice program.
2. Practice leaks — new setups the labs cannot reach.
   - Practice 2 now uses the signed language `-?[0-9]+(\.[0-9]+)?` with `-`, `-6`, `-6.`, `-6.0`, `6-`, and asks for the extra sign state. Every decimal lab (D04 typed bytes, D06 mask, D10 index) implements the unsigned language and reports `-…` as dead, contradicting rather than revealing the answer.
   - Practice 9 now adds empty arrays (`'[' ']'`): depths for `[[],[7]]` are 1,2,1,1,2,2,1,0 and `[[],]` is rejected at byte 5; the new "open" frame phase is the point. D14 runs the nonempty grammar and rejects both strings at byte 3.
   - Also changed for safety: practice 1 (versicolor 6.4 matched D22 source row 51; now virginica 7.7 with 6.1 as the wrong value), practice 3 (minor 3: now a `#[0-9a-f]{3}` grammar with tokens `bc`, `b`, `bz`, `bcd`; no lab has `#` or hex letters), practice 10 (D14 could type `[6,[1]]`; now a depth guard of two, `[[1` rejected as a whole token, lab guard fixed at eight).
   - All answers recomputed in `practice-leak-check.mjs` (this folder), which also drives the browser models to confirm the labs give different results, and checks that setups/answers do not occur in the body and that no `practice.py` is referenced or served. Practices 4–8 and 11–14 rechecked against every lab's controls: fixed lab probabilities (1/2,1/4,1/8,1/16,1/16), fixed vocabularies and fixed D18 root 0.5/0.5 and D26 12/20/1 cost inputs cannot reach their numbers.
3. Wide drawings/tables — `Drawing` is now `width:100%` with a viewBox at most 360 units wide and `max-width` in em; all 20 drawings were recomposed for that width (stacked layouts for D01, D04, D08, D16, D19; compressed trees for D03, D09, D13, D15, D18; D10 index and D23 outcomes became drawn grids). Smallest drawing label: 12.6 px at 390/32 px, 25 px at 768, 27.4 px at 1280. Tables lost `min-width`; tables with three or more columns become labelled cards inside narrow containers (container query on the table wrapper), two-column tables stay tables with smaller padding. No drawing or table scrolls at 390, 768 or 1280 (32 px), D01 and D05 show whole.
4. Control distance — every lab now reads drawing, controls, readout, then any table. D07/D06 use one combined two-series bar list instead of two stacked blocks; D17 controls sit between the token row and the table; D18 controls under the tree; D20's per-request prefix/state/IDs are drawn under each request node (table folded into the drawing, controls capped so prefixes stay short); D22 controls sit between the raw output and a compact check list, with token IDs and the prompt in disclosures that render only when opened, and newlines shown as ⏎; D23's metric select is directly under the outcome grid. Measured by operating every control and taking the gap to the nearest edge of every element it changes (`fix-results.json`): 0 of 60 controls over one screen at 390, 768 and 1280; worst 791 px at 390 (D22 arm select to its error line).
5. Mid-token splits — inline code in prose breaks only at punctuation (`<wbr/>`), `overflow-wrap` set to normal for code; the long Outlines call moved into a short Python code block; the revision hash is shown as `cf967c0a` in prose (full hash in program and README); lab code (`Code` component) uses the same punctuation-only breaks. Remaining line breaks are at hyphens, en dashes, brackets or commas.
6. §12 overflow — `max(8,3)+1 = 9 ms` is now inline math; KaTeX's hidden MathML is sized to 1 px so it cannot widen the page; "synchronization/transfer" and "parsing/schema/application" reworded. Page width equals the viewport at 390, 768 and 1280.
7. Clipped selects — options shortened: D17 "Token sequence" (`42, EOS`; `3, ., 2, EOS`; `E2, 82 AC, EOS`) and "Next callback" (`Runs normally`, `Is canceled`, `Has no support`); D22 arms (`XGrammar JSON`…); D23 metrics (`Exact schema`, `Float schema`…); D11 (`82 (invalid)`). No number fields.
8. Strokes through labels — D16 redrawn with "logits"/"mask" placed off their arrows; D19 stacked with "returned text" beside its arrow. All edge labels are now offset perpendicular to the stroke; all drawing text has a dark halo. `labelcheck.cjs` (stroke/fill/overlap/size/outside, every select option, slider ends, buttons, typed extremes) reports 0 issues at 390, 768 and 1280.
9. Process language — removed from manuscript, labs, captions, select options, README and LICENSE-DATA: recorded/retained/original/supplied/fixture/historical/canonical/inspected/earlier/unchanged replaced by plain words ("saved", "unmasked", "fixed", "assumed", "dataset rows"…). The two validators are described as subject matter ("a validator that parses numbers as binary floats accepts all twelve"). The bundled float evaluator was renamed `study/evaluate-float.py`. `constrained_loop.py` and `finite_schema.py` docstrings reworded (AST identical apart from string constants; stdout identical before/after under local Python + NumPy 2.4.4). Not changed on purpose: `generate_native.py` (top level and `study/`) and `evaluate.py`, whose strings feed saved protocol/evaluation files ("incomplete outcomes retained", "reproduces the original float-based evaluation" in the policy string); dataset subject uses ("UCI archive", "Original archive" label became "Source archive").

Minors: 1 D18 now prints "not defined" / "no valid mass". 2 "canonical numeric spellings" → "one fixed spelling for each number" (also in README/docstring). 3 closed by the practice 3 change. 4 D10 no longer puts its state marker inside a table that is rebuilt on every keystroke; the control sweep reached and operated all 60 controls at each width with no lost control and no console error. Focus retention after typing was not separately tested with a screen reader.

Removed on purpose: the D20 request table (its values are drawn in the figure), the D22 check table (same fields as a definition list; token IDs moved to a disclosure), the D23 HTML table (same cells drawn as a grid with tokens counts and totals). No explanation, caveat, definition or source link was dropped; the §10 API call kept every argument.

Evidence: `fix-results.json`, `practice-leak-check.mjs`, `fixed-D16-390.png`, `fixed-D01-1280.png`. Open for a reviewer: shell and Python code blocks still scroll sideways at 390 (code is not wrapped); D22's disclosures render their contents only when opened.

## Closure (round 1) — 2026-12-07

Reviewer: independent closure reviewer. Server http://localhost:4796 (dist-review193, build start 15:46:44); every topic source (topic jsx, four lab files, CSS, renderer, manuscript, release root, `public/learn/examples/constrained-decoding/`) is older than the build start (latest 11:48:50), and the dist copy of the examples folder equals `public/`. Edge, real 32 px default font (html 32 px confirmed) at 390×844, 768×1024, 1280×900, plus 1280 at 16 px. Scratch and evidence: `scratchpad/closure/cd193/` (surveys `s-*.json`, control sweeps `ctrl-*.json`, figure shots `shots-*`, `p4-768-p32.png`, `sh16c.png`, `D04-dpr3-390.png`).

**Verdict: not accepted — 2 blocking defects.**

### Blocking

1. **Numbers split at the decimal point in inline code (regression from the new `<wbr/>` rule).** The renderer's `breakCode` and the labs' `Code` component put a break after every `.`, including between digits. Seen: practice 4 setup `(0.4, 0.3, 0.2, 0.` / `1)` and its solution `0.` / `1/0.4 = 1/4` at 768/32 (`p4-768-p32.png`, also 1280/32); D02 `"sepal_cm":5.` / `1}` at 1280 with the normal 16 px font (`sh16c.png`). The topic file has 11 such break points (`0.1`, `0.2`, `0.3`, `0.4`×3, `5.0999…`, `5.1`, `6.1`, `7.7`), including practice 1's setup. Fix: never break after `.` when the characters on both sides are digits (same rule in `breakCode` and `Code`); regenerate, update the pins, recheck at 390/768/1280.
2. **Process words in displayed programmes and their saved output.** `evaluate.py` (shown in full on the page) writes the policy "float_schema separately reproduces the **original** float-parser check … status is the **recorded** EOS/cap/error outcome" into `study/evaluation-exact.json`; `prepare_data.py` (shown) raises "Source archive differs from the **recorded** UCI bytes". The fixer's reason for leaving `evaluate.py` does not hold: nothing pins its hash except `files.json`, and both evaluators rerun locally byte for byte (`python -B -I evaluate.py …` → identical `evaluation-exact.json`; `study/evaluate-float.py` → identical `evaluation.json`). Fix: reword (e.g. "float_schema also applies a binary-float parser check", "status is the saved EOS/cap/error outcome", "differs from the expected UCI bytes"), rerun `evaluate.py` to regenerate `study/evaluation-exact.json`, check D22/D23 still read it, rebuild `files.json`/zip with the packaging step, re-pin. `generate_native.py` (both copies) is correctly left alone: `study/protocol.json` pins it as `generator_sha256` d19129de…, so editing it would falsify provenance.

### Judged items

1. **practice.py removal — closed.** No reference in topic jsx, labs, manuscript, README, LICENSE-DATA, files.json or zip; the URL now serves only the SPA fallback. `files.json` lists all 74 files with correct hashes and sizes; the zip has 75 members (74 + files.json), each byte-equal to disk, fixed 2026-10-08 timestamps, deflate. Rebuilding both from the current folder with the packaging logic reproduces them byte for byte (files.json 1a224f39…, zip e820b582…). `docs/…/examples` equals `public/…/constrained-decoding`. The renderer, run into scratch on the unchanged manuscript (pin assertion passed) with the import mapping, reproduces `src/learn/data/topics/constrained-decoding.jsx` and `lesson.jsx` byte for byte.
2. **Rename to `study/evaluate-float.py` — closed, provenance intact.** Byte-identical to the old file (sha256 ffcf725a… both). No saved protocol, evaluation, setup or complete file names the evaluator path or its hash (protocol pins only data and generator; evaluation.json carries no evaluator identity); README and page link only the new name. The old name remains only in dated, git-ignored records of earlier bundles (`research/bundle-checks.json`, `runtime-inputs.json`, `content-inputs.json`, ledger `previousRevisions`), which correctly describe what existed then.
3. **New practice setups — correct and not leaked.** Recomputed independently: P1 (first misses `sepal_cm`; second schema-valid since 6.1 is an enum tenth but wrong; third fails parsing); P2 (`-` viable/not accepting, `-6` and `-6.0` accepting, `-6.` viable/not accepting, `6-` dead; one sign state); P3 (`bc` accepting, `b` viable, `bz` fails byte 2, `bcd` fails byte 3; matcher stays at `#a`); P9 (depths 1,2,1,1,2,2,1,0; `[[],]` rejected at byte 5); P10 (`[[1` rejected whole at its second `[`, B's `[1` accepted, `]` closes the inner array). Leak check against every lab: D04/D06/D10 run the unsigned language (all signed prefixes dead), D03 is a cat/car trie, no lab accepts `#` or hex letters, D14 runs the nonempty grammar with guard eight (rejects both P9 strings at byte 3, accepts `[6,[[1`), D15 is fixed at `[2,`; D22 rows contain no virginica 7.7 or 6.1 output. Body, captions, programmes and saved outputs contain none of the setups or answers. Other practices also rechecked (D06/D07 fixed probabilities, D18 root 0.5/0.5, D26 ranges cannot reach P4/P5/P11/P14 inputs).
4. **"retained/original" strings in saved-file writers.** None appears in page prose. They do appear in the displayed programme code: `generate_native.py` ("incomplete outcomes retained", "Frozen …", "recorded-token") is acceptable because it is hash-pinned; `evaluate.py` and `prepare_data.py` are blocking item 2.
5. **Replaced tables.** D20 (per-request prefix/state/IDs drawn under each node and repeated in the status), D22 (definition list with the same fields; token IDs and prompt in disclosures) and D23 (grid with ✓/× per cell, token counts and Pass totals) keep every value. The only loss is that D23's 48 cell values and D20's drawn state are no longer available as text to screen readers (the SVGs have only an overall aria-label) — minor.

### Also checked (clean)

Page width equals the viewport at all widths; no drawing or table scrolls (only shell/Python `pre` blocks, known follow-up); smallest drawing label 12.6 px at 390/32; no SVG text outside its drawing; no clipped select option at 390 (widest 236 of 322 px); every text field shows its default (scrollWidth = clientWidth); no raw TeX; NaN/null/undefined only as subject terms in prose; no console errors; `find-jsx-comma-text.mjs` clean; CSS braces balanced (62/62, 60/60); 1280/16 px styling intact. Control distance, after D21–D23 finished loading, operating every control and measuring to the nearest edge of every changed element: 60 of 60 controls under one screen at 390, 768 and 1280 (worst D14 Reset 589/672/707 px; D22 Reset 566 px at 390). Lab sweep showed no NaN/undefined in any state. Process words: none in the page text, lab labels, select options, README or LICENSE-DATA. Ledger proposal: all 85 `row.content.files` hashes match disk; `implementation.reviewedFiles` (24 mismatches, 4 missing incl. `practice.py`) is still the pre-fix implementation set and must be refreshed when this row is accepted.

### Minor

- D23 status "…5.0999999999999996;" runs 3 px past the column at 390/32, and the D27 card label "Relevant mechanism" 6 px (both inside the viewport).
- D04 "integer" and "fraction" touch their inner accepting rings at 390; the "." edge label is a single small dot.
- Breaks at hyphens/underscores inside code: practice 2 `[0-` / `9]`, D02 `sepal_` / `cm`.
- D23/D20: add a text alternative for the drawn cells (visually hidden table or `<desc>`).
- `scripts/package-constrained-content.py` still writes `study/evaluate-original-float.py` and the old README wording; rerunning it would undo the fix.
- `study/evaluate-float.py` usage line names `evaluate.py … --output evaluation.json` (pre-existing).
- `nested_parser.py` "retained token history" and `conditioning.py` key `original_accepted` (subject meanings; optional rewording).
- `content-release-root.json` pins the topic jsx with a stale hash (31ceae26…; already stale at HEAD) and lists several missing research files (pre-existing).
- Shared `RemoteCodeBlock` loading placeholder can break a file name mid-word ("constrained_loop.p|y") while the code is loading.
- D15 status "A prefix: [2,; B prefix: [2,." reads as a punctuation run.

## Corrections (round 2) — 2026-12-07

Blocking 1, decimal splits: `breakCode` (renderer) and `Code` (labs) now share one rule. A break may follow `, : { [ ( / = |`. It may follow `.` only when the characters on either side are not both digits. It may follow `_` only inside an identifier longer than 20 characters (so `sepal_cm` and `compile_regular` stay whole; `xgrammar_schema_replay_completed` and `compile_finite_schema` may break at an underscore). Each piece between break points sits in a `white-space:nowrap` span, so the browser can no longer break after a hyphen (`[0-9]`) or inside a number. Short code (12 characters or fewer) is one unbreakable piece. Regenerated; the topic again equals the renderer output with the import mapping. A per-character scan of every inline `code` (all solutions open) finds breaks only after those characters at 390/768/1280 (32 px) and 1280 (16 px). The only underscore breaks are in the three long identifiers; there are no digit-to-digit, hyphen or mid-word breaks.

Blocking 2, process words in programs: `evaluate.py` policy now reads "float_schema also applies a binary-float parser check … status is the saved EOS/cap/error outcome". `prepare_data.py` now says "unmodified UCI Iris archive", "not the usual classification benchmark" and "differs from the expected UCI bytes". `nested_parser.py` now says "Rollback exceeds the stored token history". Reruns, all offline:
- Baseline first: unchanged `evaluate.py` reproduced `study/evaluation-exact.json` byte for byte, and `prepare_data.py` reproduced `data.json`.
- After the edits, `evaluate.py` output differs from the saved file only in the `policy` line (diff: one line), and it was written as the new `study/evaluation-exact.json`. D22/D23 read only rows, which are unchanged.
- `prepare_data.py` still reproduces `data.json` byte for byte. `nested_parser.py` stdout is identical. `study/evaluate-float.py` still reproduces `study/evaluation.json` byte for byte.
`generate_native.py` (both copies) is untouched. `files.json` and the zip were rebuilt with the packaging logic (75 members, sha256 9f3b538d…). Public and examples folders are identical, and the `content-release-root.json` pins are updated, including the `programs/` copies, which now match `examples/`.

Minors:
- D23's status number is set as code (no overflow at 390). Cards have less padding and their labels wrap. A text check finds no text past the column at 390/768/1280 (32 px) or 1280 (16 px). The D22 disclosures now use `pre-line`, which removes hanging trailing spaces.
- D04: `integer` and `fraction` have larger circles (r 35 and 37), so labels clear their inner rings. The dot edge is labelled `‘.’`.
- D20 and D23 each have a visually hidden table holding every drawn value: per-request prefix, state and IDs, and all 48 outcome cells plus pass totals.
- `scripts/package-constrained-content.py` now skips `programs/practice.py`. It writes the current README and LICENSE text, regenerates `study/evaluation-exact.json` by running `evaluate.py`, and writes `study/evaluate-float.py` from the predecessor evaluator with the corrected usage line (checked: this reproduces the shipped file). The script was patched and parsed but not rerun end to end, because it also copies a scratch archive and research folders.
- `study/evaluate-float.py` usage line is now `python study/evaluate-float.py --data data.json --records study --output my-float-evaluation.json` (docstring only; output still byte-identical).
- D15 status now reads "Request A holds `[2,` and request B holds `[2,`; their parent frame is the same object."

Not changed: `conditioning.py` key `original_accepted` (an output key meaning the unmodified model). `content-release-root.json`'s stale topic-jsx pin and missing research files predate this work. The shared `RemoteCodeBlock` loading placeholder belongs to a shared component.

Re-measured on a fresh build (port 7149):
- Control gaps: 60 of 60 under one screen at 390, 768 and 1280. Worst gaps are 791 px (D22 arm select, 390), 680 px (D07 k, 768) and 707 px (D14 Reset, 1280).
- Label check: 0 issues at all three widths, with 325 drawing texts.
- Page width equals the viewport, smallest drawing label 12.6 px, no clipped select option, no process words in rendered text, no console errors.
- Note for scanners: the visually hidden D20/D23 tables report child boxes wider than the figure. They are clipped and do not change page width.

## Closure recheck (round 2) — 2026-12-07

Scope: the two round-1 blockers, the round-1 minors, and regressions. Server http://localhost:4796 serving dist-review198 (build start 16:52:18). No topic source, example file, manuscript, release root, renderer or package script is newer than the build start. The dist examples folder equals `public/`, which equals `docs/…/examples`. Edge with a real 32 px default font at 390, 768 and 1280, plus 1280 at 16 px. Evidence is in `scratchpad/closure/cd193/` (`r2-*.json`, `r2-ctrl-*.json`, `over-r2-*.json`, `D04-r2-dpr3-390.png`, `r2-sheet-c.png`).

**Verdict: ACCEPT.**

### Blockers

1. **Decimal splits: closed.** I scanned every character of the page at all four settings with all solutions open. Inside inline code, breaks occur only after `, : { [ ( / =`, after `.` between non-digits (`TokenizerInfo.`, `NestedMatcher.`, `conditioning.`), and after `_` only in the long identifiers `compile_finite_schema` and `xgrammar_schema_replay_*`.
   - There are no digit–digit, hyphen or mid-word breaks.
   - `0.1`, `5.1`, `6.1`, `7.7`, `[0-9]` and `sepal_cm` stay whole, for example practice 4 `0.3/|0.4` and D02 `"sepal_cm":|5.1}`.
   - The only remaining "word" hits are boundaries between the flex-wrapped key spans in D06 and D07, which are not splits.
   - The renderer, run into scratch on the pinned manuscript, still reproduces the topic file and `lesson.jsx` byte for byte.
2. **Programme wording: closed.**
   - I reran `evaluate.py` offline. Its output equals the shipped `study/evaluation-exact.json` byte for byte. Against HEAD, that file differs only in the `policy` line (line endings normalised), which now says "also applies a binary-float parser check" and "the saved EOS/cap/error outcome".
   - `study/evaluate-float.py` still reproduces `study/evaluation.json`. Its only change from the old evaluator is the usage line.
   - `prepare_data.py` reproduces `data.json` from `iris.zip`. The `prepare_data.py` and `nested_parser.py` edits are wording only.
   - The only remaining process words in downloads are in `generate_native.py` (hash-pinned by `protocol.json`) and the `conditioning.py` key `original_accepted` (subject meaning).

### Bundle and minors

- **`files.json` and zip:** 74 entries, all hashes match disk. The zip has 75 members, each equal to disk. Rebuilding from the folder reproduces both byte for byte (files.json de6c7dee…, zip 9f3b538d…).
- **D23 and D27 overflow: closed.** D23's status number is now code and inside the column. D27's card label is 2 px past the column at 390/32 (was 6), inside the viewport, which is negligible. All other text past the column belongs to the visually hidden `.cd-sr` tables, which are clipped (`position:absolute; 1px; clip-path:inset(50%)`). Page width equals the viewport everywhere.
- **D04: closed.** "integer" and "fraction" clear their inner rings (DPR-3 shot), and the dot edge reads `‘.’`.
- **D20 and D23 text alternatives: closed.** The hidden tables hold every drawn value: D20 has 2 requests with prefix, state and IDs; D23 has 12 rows × 4 arms plus pass totals.
- **Package script: closed.** It skips `practice.py`, writes the current README and LICENSE wording, regenerates `evaluation-exact.json` with `evaluate.py`, and writes `study/evaluate-float.py` with the corrected usage line. It parses but was not rerun end to end, as the fixer said.
- **evaluate-float usage line: closed.**
- **D15 status: closed.** It now reads "Request A holds `[2,` and request B holds `[2,`; their parent frame is the same object."

### Regression checks

- No clipped select options or text fields.
- Smallest drawing label is 12.6 px.
- No drawing or table scrolls sideways; only the code `pre` blocks do, which is the known follow-up.
- No console errors, no NaN or undefined in any lab state, `find-jsx-comma-text.mjs` clean, CSS braces 67/67.
- Control distance, after D21–D23 loaded: 60 of 60 controls under one screen at 390, 768 and 1280. The worst is D14 Reset at 589/672/707 px.

### Ledger

All 85 `row.content.files` and all 462 `row.implementation.reviewedFiles` hashes match disk. Mismatches remain only under `previousRevisions`, which is expected.

### Remaining minors (non-blocking)

- At 390/32, the captions of card-mode tables (for example D02 "Four responses to the same source") shrink to their minimum width and wrap about one word per line. This dates from round 1's card CSS: the caption of a `display:block` table. Readable.
- The ledger proposal's `nextAction` still describes the round-1 review.
- Earlier minors that the fixer recorded and left as they are: the stale topic pin and missing research files in `content-release-root.json`, and the shared `RemoteCodeBlock` loading placeholder.
