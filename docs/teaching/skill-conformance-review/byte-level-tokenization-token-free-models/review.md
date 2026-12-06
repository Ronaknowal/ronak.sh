# Byte-Level Tokenization & Token-Free Models — skill-conformance review

Reviewed: 2026-12-05, source as of commit eca8a984 plus working tree (topic `src/learn/data/topics/byte-level-tokenization.jsx`, `ByteTokenizationLabs.jsx`, `ByteTokenizationDrawings.jsx` unchanged since 6 October 2026). Rendered on http://localhost:4795 (build dist-review142, started 2026-12-05 09:59:23) in Edge with a real 32 px default font (computed html font size 32px) at 1280×900, 390×844 and 768×1024. Reviewer: independent.
Verdict: material improvements. Repair kind: TARGETED (the explanation ladder, drawings and reading order are strong; the defects are practice transfer, two narrow-width drawings and control distance in two labs).

## Material findings

1. [D] Practice 3 and 4 (`byte-level-tokenization.jsx:202–203`) — the answers are drawn and stated in the body.
   - Practice 4 ("A" and "é" batch: input/target rows, which entries count) is exactly the §7 masks figure (`ByteMasksFigure`, `ByteTokenizationDrawings.jsx:501`): it prints inputs 2 BOS / 68 A / 0 PAD and 2 / 198 / 172, targets 68, 1 EOS, crossed 0 PAD and 198, 172, 1, and "Loss denominator: 2 + 3 = 5 real targets"; the prose at `:108` repeats "the A row contributes two targets and the é row three". Evidence: `masks-figure-practice4-leak-390.png`.
   - Practice 3 (C3 A9 C3 A9 grouped [C3], [A9 C3], [A9]) is the §3 pipeline figure (`BytePipelineFigure`, `:196`) and its walk-through at `:53` ("the middle group, A9 C3 … joining all three groups first restores both letters"), i.e. the solution.
   Fix: change the inputs so the learner must transfer: P4 with "é" and "中!" (unequal lengths 2 vs 4 bytes, so two PAD cells and a different denominator), and P3 with a three-byte scalar split across tokens (e.g. 中 = E4 B8 AD grouped [E4 B8], [AD 41]). Recheck all phrases against figures and lab states afterwards.

2. [E] MambaByte drawing at 390 px (`ByteMambaFigure`, `ByteTokenizationDrawings.jsx:721`) — the right-hand "output → next-byte scores" labels run past the column and are cut at the viewport edge ("ou", "ne/by/sc"), the "→ initialize"/"→ update" labels sit under the state circles, and the drawing makes the whole page scroll sideways by 39 px (document scrollWidth 429 at a 390 viewport; every other element fits). Fine at 768 and 1280. Evidence: `mambabyte-figure-390.png`; `scratchpad/review/tok142/byte/wide-390.json`. Fix: stack the input label above, the circle, and the output label below each state at narrow widths (or shrink circles with an em-based breakpoint), keeping labels whole.

3. [E] Byte-merge drawing at 390 px (`ByteMergeFigure`, `:286`) — every hex byte cell wraps onto two lines ("6/3", "C/3", "A/9"), so the byte labels the section asks the reader to follow are broken mid-token (skill failure mode 9). Evidence: `byte-merge-hex-split-390.png`. Fix: keep each byte label unbreakable (`white-space: nowrap`) and let the five-cell row shrink or wrap as whole cells; give the "1B/2B" bracket labels a word ("1 byte", "2 bytes") — "1B" is never explained.

4. [C/E] Control distance (fix-brief rule, gap to nearest edge of what the control changes):
   - Unicode explorer (`UnicodeByteLab`): after editing the text, "Reset" sits 1,118 px below the nested scalar/byte drawing it changes at 390 (viewport 844) and the readout is 849 px away.
   - Entropy-patch lab (`BytePatchLab`): the threshold slider is 848 px from the "global positions / allowed pairs" readout at 390 (844) and 903 px at 1280 (900), because both causal grids sit between them.
   Evidence: `scratchpad/review/tok142/byte/gap-390.json`, `gap-1280.json`. Fix: put the Unicode lab's controls directly under the drawing (move the "Original bytes / After normalization" strips after the controls, or put Reset beside the text box); in the patch lab move the "3 global positions · 6 allowed pairs" sentence above the grids or directly under the controls.

## Diagram and illustration gaps

None material. The basic objects are drawn before behaviour: glyph → scalar → bytes, UTF-8 bit packing, regrouping and concatenation, normalization convergence, byte-merge brackets, streaming deliveries with pending state, decoder state machine, embedding lookup, shifted targets, causal/padding masks, loss bars, ByT5/CANINE/Charformer/MambaByte/BLT architecture sketches, entropy patches, pooling, cost grids, bits-per-byte and generation calls.
1. Minor: the ByT5/CANINE/Charformer sketches stack into tall single columns at 390; acceptable, but a "positions per layer" width cue (narrowing bar) would make the downsampling claim visible at a glance.

## Minor findings

1. [D] Practice 2 (E2 / 82 / AC 21) is partly reachable in the streaming lab: typing "€!" with split 1 or 2 and "Remove final byte" gives the truncation and pending-count states. The three-chunk trace still needs the learner; consider a 4-byte scalar split three ways that the one-split lab cannot show.
2. [E] Unicode explorer: the normalization select is 3 px wider than the lab column at 390 (option text "None · original"); harmless but visible in the sweep.
3. [B] Author/process language in Further learning: "The written HOWTO was reviewed; this video was not independently watched", "The paper was consulted; the linked presentation is an optional companion, not a separately reviewed video". Replace with what each resource is useful for.
4. [B] The 2026 "Fast Byte Latent Transformer" paragraph is source-dependent current research; keep it, but it is the only place where a single preprint drives a "current research" heading — mark it as a preprint.

## Verified clean

- Blueprint outcomes taught: grapheme/scalar/byte/ID distinction (with live explorer and API counting caveats); strict UTF-8 streaming matched to `codecs` incremental decoding; ranked BPE reused over a 256-byte alphabet and matched to HF Tokenizers; causal byte inputs, targets, masks and stable loss; downsampling, entropy patches and compute accounting; bits-per-byte comparison units. Each listed misconception is answered in place.
- Numbers recomputed: café 🌍 = 10 bytes; C3 = 195, A9 = 169, 3×64+41 = 233; 中 E4 B8 AD; 👩‍🔬 = 3 scalars / 11 bytes; ID offsets 198/172 and A = 68; −ln .9 ≈ .105, −ln .1 ≈ 2.303; entropies 1, .0808, .469; patch lengths [3,3,2] and [3,1,2,2]; 36 vs 6 causal pairs; 50,000×1,024 = 51,200,000 and 259×1,024 = 265,216; 1.443 bits/byte; practice 5 (lengths [1,2,2], 6 vs 15 pairs, e⁴ vs e^1.8, 2.885 vs 2.597 bits/byte) and practice 1/2 byte values.
- Programs run offline: `utf8_stream.py` reproduces the stated chunk trace (caf / é␠ / 🌍; pending 1, 2, 0); `byte_bpe_bridge.py` asserts own/HF agreement on all five inputs (tokenizers 0.22.1 locally); `byte_patches.py` gives entropies and lengths [3,3,2] as stated; `byte_model_bridge.py` runs with random weights (loss/gradient parity ≈ 5e-7/4e-10, future-change 0.0, NLL 5.66 → 0.18). No program downloads weights.
- Rendered text at all widths: no raw TeX/`_`/`^`, no "imes"/tab damage, no undefined/NaN/Infinity (the only hit was the phrase "null case"); numbers are not locale-formatted; `find-jsx-comma-text.mjs` clean; no console errors; minimum figure text ≥ 12 px at 390.
- Lab sweeps at 390: every select option, slider ends and buttons in the Unicode, streaming and patch labs; readouts finite and drawings stay inside their labs except the 3 px select noted above.

## Corrections

Fixer pass 2026-12-05 (targeted). Built to `dist-fix-tok2`, served on port 7102 and checked in Edge with a real 32 px default font at 390×844, 768×1024 and 1280×900.

### Material findings

1. Practice 3 and 4 leaks: closed. Both tasks now use new texts, bytes and IDs.
   - Practice 4: the texts are now “ж” (D0 B6) and “好!” (E5 A5 BD 21). The rows have unequal lengths, so the shorter row gets two PAD cells. Answers recomputed with Python: inputs [2,211,185,0,0] and [2,232,168,192,36], targets [211,185,1,0,0] and [232,168,192,36,1], and 3 + 5 = 8 counted targets. The hint and the assertion (final byte of 好!) were rewritten to match. The §7 masks figure and its prose still teach the A/é batch, which is no longer the practice.
   - Practice 3: now 中ж = E4 B8 AD D0 B6, grouped [E4 B8], [AD D0], [B6]. That is three groups with two boundaries inside scalars, which the one-split streaming lab cannot show. A hint was added (read the bit prefixes). The solution now says why none of the groups decodes on its own: a truncated start, then a stray continuation followed by an unfinished start, then a lone continuation. Concatenation still restores 中ж; this was checked with Python's strict and incremental decoders.
   - Leak check: `practice-leak-check.cjs` in this folder. It reads all text outside the practice section, including every aria-label, caption and drawing label. It also sweeps the patch lab over all 8 positions × probability {.5, .75, .9, 1} × threshold {0, .25, .5, .75, 1}. Result: no practice 2, 3 or 4 setup or answer phrase appears outside the practices.
2. MambaByte drawing at 390: fixed. Below 500 px each step now stacks: the input byte with “update ↓”, then the state circle, then “↓ output · next-byte scores”, then the arrow that passes the state on. This uses `display: contents` and flex `order`. The direction glyphs switch between → and ↓ with the layout, so the arrows always point the way the reading goes. The same sweep showed that the 8-position causal grids in the patch lab and the cost figure overflowed by 33 px. Their “query rows ↓” axis label now sits above the grid below 500 px. Page scrollWidth at 390 is now 390 (it was 429).
3. Byte-merge drawing: fixed. Merge byte cells are `white-space: nowrap` with narrower side padding, so the five-column row fits at 390 without splitting a hex byte. The bracket labels “1B” and “2B” are gone. Every bracket now names its piece: c, a, f, C3, A9, ca, caf, é, café. The caption explains that a single unmerged byte is named by its hex value.
4. Control distance: fixed. Measured with `ctrlgap-fig.cjs` as the gap to each changed figure or readout (results below).
   - Unicode explorer: it now reads grapheme drawing, then controls (Reset, normalization select, text box), then the count readout, then a second figure with the original and normalized byte rows. The captions were shortened. The text-box note moved into the drawing caption, and “up to 48 scalars” moved into the text-box label. After editing the text to “café 🌍 👩‍🔬 ﬁ” (decomposed é), the measured gaps at 390 are: Reset 56 px to the grapheme drawing, 448 to the readout and 771 to the byte rows; the select 245, 260 and 582; the text box 437, 16 and 338. All are under 844, and they are smaller at 768 and 1280.
   - Patch lab: the “global positions · allowed pairs” readout now sits directly under the controls and above the two causal grids. Prose that says “the grids underneath” is still accurate.
   - `ctrlgap-fig.cjs` reports no far control at 390, 768 or 1280. It still lists the normalization select as NOCHANGE, because NFC leaves the default text unchanged; the probe above covers it.

### Diagram gap (minor)

- A width cue for the ByT5/CANINE/Charformer sketches was not added. CANINE already shows 4 → 2 → 4 position rows and Charformer shows a 2-row “shorter sequence”. The review rated this acceptable.

### Minor findings

1. Practice 2: replaced with a four-byte scalar split three ways, F0 / 9F 98 / 80 21 (😀!). With Python's incremental decoder the outputs are "", "", "😀!" and the remaining counts are 3, 1, 0. Flushing after F0 9F 98 raises a truncation error. The one-split streaming lab cannot reproduce the three-chunk trace.
2. Normalization select: it now has `width: 100%` and `box-sizing: border-box`. The options are shortened to None / NFC / NFD / NFKC; the label explains what each one does, and §1 and §3 already explain them in prose. Before this, the selected text “NFKC · compatibility” was clipped at 390.
3. Further learning: the author/process sentences are replaced with what each resource is useful for.
4. Fast BLT paragraph: now says it is a 2026 preprint that is not yet peer reviewed.
- Also fixed: “fixture” wording (“teaching choices”, “The training set contains”), and the run-on “ln2” in practice 5 is now “ln 2”.

Removed on purpose: nothing from the explanations. The removed text was the old practice setups/answers (replaced), the reviewer-process sentences in Further learning, and the unexplained “1B/2B” labels.

### Also fixed during verification

- Charformer figure at 390: hex byte cells were also splitting (“6/3”). The cause was the figure-wide `overflow-wrap: break-word`. Byte cells now use `overflow-wrap: normal`, so cells wrap as whole cells.

### Final checks (port 7102, real 32 px default font)

- Page scrollWidth equals the viewport at 390, 768 and 1280. `textclip.cjs` found 0 clipped text at all three widths.
- `minfont3.cjs`: the smallest drawing label is 13.0 px at 390 (the bit cells of the UTF-8 packing figure), so none is below 12 px.
- `selects2.cjs`: no clipped select option at any width. The only run-ons it reports are the literal UTF-8 masks (0xxxxxxx…).
- A lightweight checker (no screenshots) looked for mid-token word breaks, text outside its figure and overlapping text boxes. It ran at all three widths over the static page and these sweeps: the Unicode explorer (7 texts × 4 normalizations), the streaming lab (3 texts × every split × truncation on/off) and the patch lab (8 positions × 5 probabilities × 5 thresholds). Result: 0 issues at every width.
- `practice-leak-check.cjs`: no practice phrase appears outside the practice section.
- The closure scripts `b2-wordbreak`, `b2-boxedge` and `b2-arrowtext` crash on this page (“Target crashed” during their screenshot state grid), so the lightweight checker above stands in for them. This topic draws in HTML/CSS, not SVG, so the SVG label checkers do not apply.
- `find-jsx-comma-text.mjs` is clean on all three changed .jsx files. Programmes were not changed.
- Evidence screenshots in this folder: `merge-390.png`, `mambabyte-390.png`, `unicode-lab-390.png`.

## Closure (round 1, 2026-12-06)

Independent closure reviewer. Server http://localhost:4795 (dist-review148, build start 00:29:03). All topic sources are older than the build start (newest: `byte-tokenization-labs.css` 00:28:41; topic .jsx 2026-12-05 23:11, Labs.jsx 23:28, Drawings.jsx 14:38, model .js and programmes unchanged since 2026-09-28). Edge persistent profile with a real 32 px default font (computed html 32px) at 390×844, 768×1024 and 1280×900, plus 1280 at 16 px. Evidence and scripts: `scratchpad/closure/byte148/` (lib.cjs, static.cjs, sweep.cjs, gaps.cjs, gaps2.cjs, shots.cjs; outputs sweep-*.out/txt, gaps.out, shots-<w>-<font>/).

Verdict: NOT ACCEPTED — one blocking defect (material finding 4 still partly open).

### Blocking

1. Control distance, entropy-patch lab (`BytePatchLab`) at 390. The "global patch positions" causal grid changes with the threshold slider, the probability slider and Reset (its size is the patch count), but it sits under the static 8×8 "all byte positions" grid. Gaps at 390: threshold slider 1,114 px, probability slider 1,327 px, Reset 1,018 px (limit 844). At 768 and 1280 these gaps are within the limit (1280: 854 / 713 / 713). The fixer's probe measured the readout but not this grid. Required fix: put the changing "global patch positions" grid first (directly under the readout) and the static all-bytes grid after it, at least at narrow widths, or otherwise bring it within 844 px of every control at 390; then remeasure.

### Verified closed

- Practices 2, 3, 4 recomputed in Python (`codecs` incremental decoder): 😀! = F0 9F 98 80 21, outputs "", "", "😀!", remaining 3/1/0, flush after F0 9F 98 raises truncation; 中ж = E4 B8 AD D0 B6, each of [E4 B8], [AD D0], [B6] fails strict decoding for the stated reasons, concatenation restores 中ж; ж/好! IDs [2,211,185,0,0] / [2,232,168,192,36], targets [211,185,1,0,0] / [232,168,192,36,1], 3 + 5 = 8. Practices 1 and 5 rechecked (C3 85 / 41 CC 8A → C3 85; 2.885 / 2.597 bits per byte). All solutions read.
- Leak check of every practice (1–5 setup and answer phrases) against body, captions, aria-labels and drawing labels, and 797 lab states: Unicode explorer (9 texts incl. empty, 48 emoji, ZWJ, ligatures × 4 normalizations), streaming lab (6 texts × every split × truncation on/off; ends for long text), patch lab (8 positions × 9 probabilities × 9 thresholds, plus all-min/all-max). No hits except values produced by my own typed inputs (U+030A from typing Å under NFD; "192 bytes" from 48 emoji). Programmes contain none of the practice values.
- MambaByte at 390 stacks input → circle → output with ↓ glyphs; side layout at 768/1280 with → glyphs; looked at all three.
- Patch-lab and cost-figure causal grids fit at 390; page scrollWidth equals the viewport at 390/768/1280 (32 px) and 1280 (16 px) on direct load.
- Byte cells wrap only as whole cells in the byte-merge and Charformer figures (looked at 390; bracket names c, a, f, ca, caf, é, café).
- Unicode explorer order drawing → controls → readout → byte rows; worst gap 771 px at 390 (reproduced). Normalization options None/NFC/NFD/NFKC; no clipped select at any width or state.
- Rerun on this build: minimum drawing text 13 px at 390/768/1280 (32 px); no clipped text, no text outside its figure, no overlapping text boxes, no mid-token splits (only hyphen breaks and wrapped emoji strings) in static page or any swept state; no console errors.
- Minors 2–4 and the Fast BLT preprint label closed; Further learning has no reviewer-process sentences. `find-jsx-comma-text.mjs` clean; no control bytes; CSS braces balanced. 16 px page at 1280 styled (tables, labs, drawings).
- Programmes unchanged; `utf8_stream.py` and `byte_patches.py` rerun offline and match the stated trace/lengths (`byte_bpe_bridge.py` needs the sibling topic's `subword_tokenizers.py` on the path; not rerun, unchanged).
- ledger-row-proposal.json: all 10 `row/content/files` SHA-256 hashes match the raw bytes on disk (implementation/previous-revision hashes are historical and differ as expected).

### Minor (non-blocking)

1. `ByteTargetsFigure` at 390: "198 C3" and "172 A9" cells break between ID and hex onto two lines while "2 BOS"/"1 EOS" stay on one; whole tokens, but `white-space: nowrap` would be consistent.
2. BLT figure at 390: the third patch label wraps as "patch / 2 · 2 / bytes", which reads as "2 · 2".
3. Streaming lab at 390: the "Remove final byte" checkbox sits on its own line above its text.
4. The fixer's `practice-leak-check.cjs` swept only the patch lab and skipped code blocks; the Unicode and streaming states are covered by this closure's sweep (no hits).
5. "learning its supplied examples" (byte_model_bridge paragraph) is plain meaning but could read "its training examples".

## Corrections (closure round 1)

Small-fix agent, 2026-12-06. Build `dist-fix-tok2` on port 7108; Edge persistent profile with a real 32 px default font; scripts and screenshots in `scratchpad/fix-tok2r1/` (patch.cjs, static.cjs, crop.cjs, patch-<w>.out, *.png).

- Blocking 1 (BytePatchLab control distance): the changing "global patch positions" causal grid now comes directly after the readout, and the static "all byte positions" grid follows it (at every width; side by side where `flow-columns-2` allows). Remeasured by operating every control (initial, probability 0.5, threshold 0, threshold 1, byte position 0, Reset) to the nearest edge of the drawing, readout and global grid: max gap 802 px at 390 (byte-position select → global grid; threshold slider 410, probability slider 624, Reset 314), 474 at 768, 438 at 1280. No gap reaches the viewport height; no console errors.
- Minor 1: ByteTargetsFigure and ByteMasksFigure ID+hex cells use a non-breaking space ("198 C3", "2 BOS", "68 A", "0 PAD"); each stays on one line at 390.
- Minor 2: BLT bracket labels use non-breaking spaces ("patch 2", "2 bytes") and `minmax(min-content, …)` tracks, so the third label reads "patch 2 · / 2 bytes" at 390 and 768 with no mid-word split.
- Minor 3: the streaming lab's "Remove final byte" checkbox sits beside its text at 390 (the grid label rule now excludes `.byte-checkbox`).
- Minor 5: "learning its supplied examples" → "learning its training examples".
- Static rerun at 390/768/1280 (32 px): page scrollWidth equals the viewport, minimum drawing text 13 px, only hyphen-point WORD-SPLIT notes, no CELL-WRAP. Looked at the patch lab (390, 1280), targets, BLT, masks and streaming controls (390).
- ledger-row-proposal.json: the four changed topic files' hashes refreshed from raw on-disk bytes.

## Coordinator follow-up (2026-12-06)

The patch lab label now says "1 byte" for a one-byte patch instead of "1 bytes" (`ByteTokenizationLabs.jsx`, patch label). To be checked on the next review build.

## Closure recheck (round 2, 2026-12-06)

Independent closure reviewer. Server http://localhost:4796 (dist-review151, build start 01:28:19). All topic sources are older than the build start (newest `ByteTokenizationLabs.jsx` 01:25:23; Drawings 01:15:28; CSS 01:06:52; topic .jsx 01:05:26). Edge persistent profile with a real 32 px default font at 390×844, 768×1024, 1280×900, plus 1280 at 16 px. Scope: the round-1 closure items, "Corrections (closure round 1)", "Coordinator follow-up", and regressions. Evidence and scripts: `scratchpad/closure/byte151r2/` (lib.cjs, items.cjs, static.cjs, look.cjs; items-<w>.out, static-<w>.out, look-390.out, shots-390-32/, shots-1280-16/).

Verdict: ACCEPT (no blocking defects).

### Listed items

- BytePatchLab order and control distance: DOM and vertical order is drawing → controls → readout → "global patch positions" grid → static "all byte positions" grid at every width (side by side at 1280/16 px; stacked at 32 px). Operated every control (byte-position select 0 and 7, probability 0.5 and 1, threshold 0, 0.5, 1, Reset) and measured the gap to the nearest edge of the drawing, readout and global grid after each operation. Max gap 802 px at 390 (select → global grid; threshold 410, probability 624, Reset 314), 474 at 768, 438 at 1280; all under the viewport height. Global grid and readout follow the state (1, 3, 4, 7, 8 positions). No console errors. Looked at the lab at 390/32 and 1280/16.
- ID+hex cells: ByteTargetsFigure ("198 C3", "172 A9", "1 EOS") and ByteMasksFigure ("2 BOS", "68 A", "0 PAD", "198 C3", "172 A9", "1 EOS") each stay on one line at 390/768/1280 (script and screenshots); "counts" sits on its own second line as designed.
- BLT patch labels at 390 read "patch 2 / · / 2 bytes" (same form as patches 0 and 1); no "2 · 2" reading, no mid-word split. Closed.
- Streaming lab: "Remove final byte" checkbox sits beside its text at 390, 768 and 1280 (text starts 54 px right of the box, same line). Closed.
- "learning its training examples" present; "supplied examples" absent. Closed.
- "1 byte" singular: threshold 0 gives eight "patch N · 1 byte" labels; "1 bytes" appears nowhere on the page. Closed.
- Table headers flagged by the fixer's static check: both tables (UTF-8 layouts; Task or symptom) use the shared `lesson-table-wrap--reflow` card layout at 32 px (all three widths): `thead` is position absolute, 1×1 px, `clip-path: inset(50%)` (visually hidden, still read by screen readers), and each cell shows its column name through `::before` ("Byte pattern:", "Inspect first:"). The off-viewport `th` boxes are inside that hidden header. Looked at the cards at 390: every value is labelled and nothing is cut. At 1280/16 px the tables render as normal 760 px tables with visible headers. Not a defect.

### Regressions

None found. Direct-load page scrollWidth equals the viewport at 390/768/1280 (32 px) and 1280 (16 px); minimum drawing text 13 px at 32 px; no CLIP/OUTSIDE issues except the hidden table headers above; no console errors. CSS braces balanced (155/155); `find-jsx-comma-text.mjs` clean on the three topic .jsx files.

### Minor (non-blocking)

1. Ledger: `ledger-row-proposal.json` `row.content.files` hash for `ByteTokenizationLabs.jsx` is stale (the "1 byte" edit at 01:25 came after the ledger refresh at 01:23). On-disk SHA-256 is bf253b657346bc7c0d6040b094052682be82bb2a0b984bc305e23feef91ebe59; the other nine hashes match. Refresh before committing.
2. CANINE figure at 390 (32 px): the deep-encoder label "two coarse positions · schematic" breaks "schemati / c" mid-word, with the "·" alone on a line. Pre-existing (identical in the round-1 screenshot `scratchpad/closure/byte148/shots-390-32/14.png`). Fix: non-breaking/keep-together on "· schematic" or allow the label to use the box width.
3. Patch lab at threshold 1: "1 global position · 1 allowed global pairs" and grid label "global patch positions · 1 allowed pairs" (plural with 1). Same kind of fix as "1 byte".
