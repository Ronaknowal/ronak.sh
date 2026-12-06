# Multimodal Tokenization (Visual, Audio, Video) — skill-conformance review

Reviewed: 2026-12-05, source as of commit eca8a984 plus working tree (topic `src/learn/data/topics/multimodal-tokenization.jsx` and `MultimodalTokenizationFlow.jsx` unchanged since 6 October 2026). Rendered on http://localhost:4795 (build dist-review142, started 2026-12-05 09:59:23) in Edge with a real 32 px default font (computed html font size 32px) at 1280×900, 390×844 and 768×1024. Reviewer: independent.
Verdict: material improvements. Repair kind: TARGETED (the concept ladder — patches, connectors, codebook, straight-through, utilization, RVQ, ordering, tubelets, sampling, namespaces, budget — is complete and drawn; the defects are lab control placement in five labs, practice transfer and narrow-width label breaks).

## Material findings

1. [C/E] Control distance (fix-brief rule; gaps to the nearest edge of what each control changes, `scratchpad/review/tok142/mm/gap-{390,768,1280}.json`, copy in `control-gaps-390.json`):
   - Patch lab (`PatchProjectionLab`, `MultimodalTokenizationFlow.jsx:328`): the 16 clickable pixel cells change the readout "4 patches, each containing 4 pixels…" 2,501–2,816 px away at 390 (844) and 2,059–2,443 px at 768 (1,024); the patch-size choice "1" is 1,582 px (390) / 1,349 px (1280) from that readout and "2" 978–1,084 px from the patch drawing.
   - Quantization lab (`QuantizationLab`, `:582`): x/y sliders and Reset are 905–1,142 px below the code plane at 390 and 952 px at 1280 (900), because the distance table, lookup and retrieved vector sit between.
   - Digit reconstructions (`DigitReconstructionFigure`, `:917`): the digit chooser is 1,836 px (390) / 1,655 px (768, 1280) from the original-image drawing.
   - Residual lab (`ResidualLab`, `:1153`): the levels slider and Reset are 2,101–2,197 px (390) and 1,573 px (768, 1280) from the residual plane.
   Fix: in each lab place the controls immediately under the drawing they change (plane → controls → table/readout), move the patch readout next to the pixel grid, and for the digit figure put the chooser above the original/code/reconstruction row.

2. [D] Practice 2, 4 and 5 (`multimodal-tokenization.jsx:207, 209, 210`) — answers are reachable or printed.
   - Practice 2's features (−.8,.7) and (−.7,.7) are reachable on the quantization sliders (step .1); the lab prints the selected code and squared error (.13/.18), and the worked solution even says "Confirm both using the sliders".
   - Practice 4 (three seconds, four levels) is reachable in the budget lab (duration step .1 s, L ∈ {2,4,8,16}): it shows the 900 audio positions directly.
   - Practice 5's mapping (text 3 → 3, image 3 → 11, level-1 audio 3 → 19) is printed in the namespace figure's "Same local address, different dictionary" table and in §10 prose ("retrieve global 3, 11, 15 or 19"), and `sequence_geometry.py` prints `namespace_local3`. Evidence: `namespace-figure-practice5-leak-390.png`.
   - Practice 3's key sentence ("Detaching all of zst would block reconstruction's encoder signal", `:89`) is also stated in §5; weaker, but the task's diagnosis is given.
   Fix: P2 use a feature off the .1 grid or a different codebook (e.g. the ±.5 second RVQ book with z=(.33,−.12)); P4 use a different stride/rate (e.g. 16 kHz, stride 320 → 50 frames/s, K=2048) outside the lab's fixed 75 frames/s; P5 use a layout with three audio levels or local ID 2 in a changed range table; P3 ask for the forward value and gradient of a different wrong expression (e.g. `ze.detach() + zq - ze.detach()`).

3. [E] Mid-word breaks and clipped cells at 390 px: the audio-ordering grid's column headers wrap as "fra / me / 0", "fra / me / 1", "fra / me / 2" and the frame-2 cells are cut at the column edge (`AudioOrderingLab`, `:1255`; evidence `audio-ordering-header-break-390.png`); the namespace table headers break as "Namespac/e", "Loca/l", "Globa/l" (`NamespaceFigure`, `:1541`). The page also scrolls sideways by 18 px at 390 (document scrollWidth 408); the elements past the edge are the §2 display equation's math layer (right edge 470 px) and the final decision table's header cells. Fix: keep header words unbreakable and shorten them at narrow widths ("f0, f1, f2"; "Space / Local / Global"), let the frame grid shrink cell width with an em breakpoint, and wrap the §2 `aligned` equation in the scrolling `mm-math` container that the other equations already use (or split it).

## Diagram and illustration gaps

None material. Basic objects drawn before behaviour: continuous vs discrete interface, pixel grid → patch rows → projection, inline vs cross-attention connectors, codebook plane with nearest-code regions, straight-through forward/backward routes, real digit reconstructions with code grid, usage counts and FSQ grid, RVQ residual arrows, frame×level matrix and serializations, frame vs tubelet volume, sampling timeline, namespace ranges with causal and loss masks, input budget.
1. Minor: the EnCodec bits-vs-positions paragraph (§7) is formula plus prose; a two-row strip (one second → 75 frames → ×8 levels → 600 IDs; ×10 bits → 6,000 bits/s) would make the two budgets visibly different.

## Minor findings

1. [D] `encodec_library.py` docstring and error text shown on the page have lost spaces: "request6.0kbps", "The24kHz checkpoint", "must be1,2,3or4 bytes" (lines 10, 12, 55). Learner-visible; restore the spaces (comment/string-only edit, keep served copies identical).
2. [E] Display equations scroll sideways at 390 (VQ objective 559 px, entropy 502, RVQ 438, KV-cache 450, argmin 419 in 350); acceptable inside their scroll regions but most would fit as two-line `aligned` blocks.
3. [E] Quantization plane labels (k 0–k 3, axis ticks) are small relative to body text and the k-labels sit on the region grid lines (line-through-label flags at all widths); offset them from the quadrant lines.
4. [B] Anchor IDs (`1-why-it-exists`, `6-visual-walkthrough` before §3, etc.) do not match the visible numbering, and the practice and readiness headings are unnumbered while §1–11 are numbered; harmless to readers but makes section links misleading.
5. [B] Further learning: "The written tutorial/code was inspected" is process language; say what the tutorial is for.
6. [C] §6 FSQ and EMA are described with one small figure shared with usage counts; fine for a deeper branch.

## Verified clean

- Blueprint coverage: patch tokenization with position/CLS/resolution caveats and Conv2d route; continuous connectors (LLaVA/Flamingo) vs discrete codes; VQ codebook lookup, losses and straight-through gradients; utilization/perplexity, EMA and FSQ; RVQ and EnCodec rates; semantic vs acoustic tokens; tubelets and frame sampling; namespaces, causal vs loss masks; position and KV-cache budgets.
- Numbers recomputed: 224/16 → 196 patches × 768 values, 197 with CLS; projection collisions [0,1]; distance .20; scalar straight-through example (1, .04, .01, gradients 2/.4/−.1, total 1.9, update .61/.96); counts 4,2,0,2 → H = 1.5 bits, perplexity 2.828; EMA (.5,.5); FSQ (2,1) → 5; RVQ residuals .2/.1/.025 and decode (.75,.75); (.1,0) → .81; 75 frames/s, 6,000 bits/s, 600 IDs/s, 750 frames / 6,000 IDs in 10 s; tubelet counts 16 vs 8; flash sampling at 1 and 4 fps; namespaces 3/11/15/19; budget 1,240 used, 808 left; 49 vs 196 patches, 2,401 vs 38,416 pairs; KV 131,072 B/position, 155 MiB and 620 MiB; practice 1, 2 and 4 arithmetic.
- Programs run offline: `patch_projection.py` (NumPy/Conv2d max difference 4.4e-16, exact unpatchify), `residual_codec.py` (stage IDs 3,0,3; errors .2/.1/.025; 600 IDs/s), `sequence_geometry.py` (Conv3d match, namespaces, shifted labels), `vector_quantization.py` (torch 2.6: held-out MSE .170926 → .034394, matching the page). `encodec_library.py` was not run: its default route downloads `facebook/encodec_24khz`, and its offline shape mode needs a local WAV.
- Rendered text: no raw TeX/`_`/`^`, no "imes"/tab damage, no undefined/NaN/Infinity (only the prose "distribution is undefined"); numbers formatted with fixed code, not the browser locale; `find-jsx-comma-text.mjs` clean; no console errors; minimum figure text ≥ 12 px at 390.
- Lab sweeps at 390: every pixel cell, patch-size choice, x/y slider ends, digit choices, residual levels 1–3, both serializations, fps 1–8, duration 0–10 s with every level choice — readouts finite, marks inside their drawings except the audio-ordering cells noted above.

## Corrections

Fixer pass 2026-12-05 (TARGETED). Files changed: `src/learn/data/topics/multimodal-tokenization.jsx`, `src/learn/components/lesson-labs/MultimodalTokenizationFlow.jsx` (used only by this topic), `src/learn/components/lesson-labs/multimodal-tokenization-flow.css`, `src/learn/data/multimodal-tokenization-models.js` (one error-message space), `public/learn-code/multimodal-tokenization/{README.md, digits_subset_provenance.md, encodec_library.py}`. Checked on a production build (dist-fix-tok4, port 7103) in Edge with a real 32 px default font.

### Material 1 — control distance
- Patch lab: the separate selected-patch mini grid, its arrows and the two vector boxes were merged into the patch-row list (they repeated the same values). Each row now carries a small swatch of its square, its row-major row and its two outputs; the selected row also spells out both sums. Order is now pixel grid → controls (patch side, a compact "Trace patch" select instead of up to 16 buttons, Reset) → live readout heading the row list → rows. The grid hint line was dropped (the prose says the same). Worst gap from any pixel cell or control to anything it changes, swept over P ∈ {1, 2, 4} × every traced patch: 717 px at 390 (limit 844).
- Quantization lab: plane → sliders/Reset → readout → distance table, lookup arrow and retrieved vector.
- Digit reconstructions: chooser and a shortened readout sit above the drawing; the original and decoded images stand side by side with the 4×4 code grid below them (three columns again at wide widths with a 16 px font). Run details (320/80 images, seed) moved into the figure note.
- Residual lab: plane and note → levels slider/Reset → readout → stage cards.
- ctrlgap-fig at 390/768/1280 (32 px): no control at or beyond one viewport from anything it changes (`gap-{390,768,1280}.json` in the fixer scratch folder). The three NOCHANGE rows are buttons already selected at load (Digit 0, Time-major) and the select, which the generic script cannot drive; the patch sweep drove the select and confirmed outline, highlighted row and sums follow it.

### Material 2 — practice transfer
- P2 now adds a centre entry k 4 = (0, 0) to the four corners and uses (.45, .35) and (.55, .62): answers k 4/.325 and k 3/.3469, and .725 without k 4. The lab has no centre code and its .1-step sliders cannot print these distances.
- P3 now diagnoses the reversed line `zq + (ze - zq).detach()`: forward value .8 (unquantized), loss .64, reconstruction gradient 1.6 to the code and 0 to the encoder; repair `ze + (zq - ze).detach()`. §5 states neither the reversed line nor these values.
- P4 now uses a 16 kHz, stride-320 codec (50 frames/s), K = 2048 (11 bits), seven levels and seven seconds: 350 IDs/s, 3,850 bits/s, 350 frames, 2,450 IDs against a 2,000-position budget (3,500 bits/s at K = 1024). The budget lab is fixed at 75 frames/s and cannot print any of these numbers.
- P5 now uses a changed layout (text 0..99, image 100..355, audio level 0 356..1,379, level 1 1,380..2,403) with local ID 7: answers 7, 107, 1,387 (363 for level 0). The namespace figure and `sequence_geometry.py` still print the toy 3/11/15/19 mapping, which is now body teaching, not an answer.
- `practice-leak-check.mjs` (this folder) recomputes P2–P5, enumerates every printable value of the quantization and budget labs, and scans the body, flow component and every shipped programme/output for the answers. It passes.

### Material 3 — narrow-width breaks and sideways scroll
- Audio grid: column headers are now f0, f1, f2 with a label naming them frames 0, 1, 2; the label column is max-content, cells may shrink and headers never break.
- Namespace table: header "Namespace" shortened to "Range"; table headers no longer break inside words.
- The 18 px sideways scroll came from KaTeX's hidden MathML layer escaping the scroll wrapper; `.mm-math` is now `position: relative`, so every display equation scrolls inside its own region. Document scrollWidth equals the viewport at 390, 768 and 1280.
- Practice sums that ran off the column (".45²+.35²=…") now have spaces; practice 6 says "a representation and sampling plan" instead of "representation/sampling"; the §6 EMA example and P2 have spaces after commas.
- The decoded-image label is now "Decoded" (it broke as "Reconstr/ucted" in the narrow two-column layout).

### Diagram gap 1 (minor)
- Added `RateStripFigure` after the §7 rate paragraph: one second → 24,000 samples → 75 frames → 600 indices, then two lanes: 600 positions per second versus × 10 bits = 6,000 bits per second.

### Minor findings
1. `encodec_library.py`: spaces restored in the docstring and the width error string ("request 6.0 kbps", "The 24 kHz", "must be 1, 2, 3 or 4 bytes", "[-1, 1]", "section 3.2"). AST comparison with string constants masked: logic identical. Not run (default route downloads weights). README.md and digits_subset_provenance.md (both linked from the page) were rewritten for learners with the many missing spaces restored and process wording ("its separate verifier owns those checks", "native verification snapshot", "retain") removed; every fact, version and caveat kept.
2. Display equations still scroll inside their own regions at 390; accepted as the review allows (now contained, no page scroll).
3. Quantization plane: k 0–k 3 labels moved outside the frame, centred above/below their squares (the dashed connector can reach any point around a code inside its region, so no inside position is safe); x tick labels moved to the bottom row to make room. Label sizes stay ≥ 12 px.
4. Anchor IDs kept unchanged for link stability (repo rule); not renumbered.
5. Further learning: "The written tutorial/code was inspected" replaced with what the tutorial shows (the same three loss terms in Keras).
6. No change (deeper branch, as the review says).

Also: every lab now has a lead question sentence in the prose before it. The §4 inline distance sum and the §6 EMA example now have spaces so they wrap at 390 instead of breaking inside the token. The FSQ grid lines now stop at the circle edges, so no grid line passes under a k-label (the label checker had flagged them; they were hidden by the circle fill but the geometry is now clean).

Not changed on purpose: `vector_quantization.py` keeps its docstring run-ons ("divides by16", "Seed0", "section3.2") because its SHA-256 is embedded in `digits_reconstructions.json`; editing it would require a full training rerun to regenerate that record. Flag for a later pass with a torch rerun.

Final check on the last build (dist-fix-tok4, 32 px font): ctrlgap-fig at 390/768/1280 has no far control (`control-gaps-390-after-fix.json`); document scrollWidth equals the viewport at all three widths; textclip finds no clipped words; labelcheck finds 0 issues in page drawings and all 7 labs across their swept states at 390; smallest drawing text at 390 is 15.2 px; select option text fits at all widths; mid-word breaks at 390/768 are only at hyphens or slashes; patch-lab sweep over every P × traced patch gives a worst gap of 717 px (`patch-lab-P1-after-fix-390.png`); `practice-leak-check.mjs` passes; `find-jsx-comma-text.mjs` clean.

## Closure (round 1, 2026-12-06)

Verdict: NOT ACCEPTED — two blocking items, both small text/programme edits. Every listed material finding (1–3), the diagram gap and minors 1–6 are closed or acceptably recorded. Independent closure reviewer; build dist-review148 on http://localhost:4795 (build start 00:29:03). Every topic source (topic `.jsx`, `MultimodalTokenizationFlow.jsx`, its CSS, `multimodal-tokenization-models.js`, every `public/learn-code/multimodal-tokenization/*` file) is older than the build start; served `learn-code` files are byte-identical to `public/`. Evidence: `scratchpad/closure/mmtok/` (`page.cjs`, `gaps.cjs`, `sweep.cjs`, `wordbreak.cjs`, `gaps-{390,768,1280}.json`, `sweep-{390,768,1280}.json`, `shots/`).

### Blocking

1. `vector_quantization.py` docstrings, shown in full on the page through `RemoteCodeBlock` and downloadable. Run-on words "divides by16", "Seed0", "section3.2" (module docstring) and "derivative2" (`scalar_update_demo` docstring, line 88), plus the revision word "The retained real UCI/sklearn digits subset" (line 5). These fall under the closure bar (run-on words and revision words in docstrings of shown programmes). The fixer's reason for leaving them (the file's SHA-256 is written into `digits_reconstructions.json`) does not hold up: I reran the unchanged programme here (`python -B vector_quantization.py --epochs 30 --save-reconstructions out.json`, 36 s, offline, torch 2.6.0+cu124 on CPU, NumPy 2.4.4, Python 3.12.8). `program_sha256`, `dataset_sha256`, the held-out before/after means (.170926 → .034394), the 16 code counts and both 4×4 code grids match the shipped record exactly. Only the two examples' `reconstructed_8x8` values and per-example MSEs differ, by at most 1.2e-7. The page shows those as `flowNumber(…, 6)` (.028419, .033032) and as grey levels, so nothing visible changes. Required fix: restore the spaces, drop "retained", rerun the programme with `--save-reconstructions`, replace `digits_reconstructions.json` with that real output, and state the environment that produced it in README.md. Also, as part of the same item: `patch_projection.py:60` comment "First retained optical digit" (drop "retained"; the comment does not affect output), and the README heading "Versions used for the recorded runs" (say "these runs").
2. Narrow-width text at 390 px (32 px font; script `wordbreak.cjs`, confirmed in screenshots). These are mid-word splits of the same kind as material finding 3, which the fixer's word-break sweep missed:
   - In the final decision table (`multimodal-tokenization.jsx:196`), "Inspect original/crop/reconstruction" breaks as "reconstruct|ion". Use words instead, for example "Inspect the original, a crop and the reconstruction".
   - In Further learning (`:225`), "architecture/inference." breaks as "inferenc|e". Write "architecture and inference".
   - A raw underscore appears in prose at `:131` ("n_samples input length"). Use nₛₐₘₚₗₑₛ or "n (number of samples)" to match the formula.

### Verified closed

- M1 control distance. `gaps.cjs` drives every pixel cell, patch-side choice, every traced-patch option, both slider ends, every button and every Reset. It measures the gap to the nearest edge of each innermost changed thing (svg, readout, table, figure, data-figure block). With a real 32 px font, nothing is at or beyond one viewport. Worst gaps by width: 390, patch 733 (readout) and quantization 774 (table), limit 844; 768, 674 (limit 1,024); 1280, 674 (limit 900). The only five no-change actions are buttons already selected at load.
- Patch lab merge. I compared it with `git show HEAD`. Nothing a learner needs was lost:
  - The selected patch's values, row-major row and both sums are now on the highlighted row.
  - Each row's swatch matches its square, checked for every patch at P = 2.
  - The "left to right, top to bottom" reading order and the dashed-outline meaning moved into the §2 prose, and the readout states the sum rule.
  - The "Trace patch" select is driven for P ∈ {1, 2, 4} × every option. The outline, highlighted row and sums follow it. For P = 1 the row correctly says "Output 2: no entry 2, so 0". For P = 4 the row shows 16 entries → [3, 3].
- M2 practices, recomputed independently: P1 240 / 960, ×16 pairs; P2 k 4 at .325, k 3 at .3469, .725 without k 4; P3 forward value .8, loss .64, gradient 1.6 to the code and 0 to the encoder, repair value 1, loss 1, encoder gradient 2; P4 50 frames/s, 350 IDs/s, 3,850 bits/s, 350 frames, 2,450 IDs, 3,500 bits/s at K = 1024; P5 7 / 107 / 1,387 / 363; `target_alignment.py` prints the stated list.
- Leak check. `practice-leak-check.mjs` passes. I also checked separately:
  - The quantization lab has every x × y combination (961) and no centre code.
  - The budget lab is fixed at 75 frames/s and cannot reach 50 frames/s. Its duration × L grid prints none of 350, 2,450, 3,850 or 3,500.
  - The namespace figure and `sequence_geometry.py` print only the 3/11/15/19 teaching layout.
  - §5 contains neither the reversed line nor .64 / 1.6.
  - The P1 numbers 240, 960 and 320×192 appear nowhere outside the practice.
- M3: audio headers f0/f1/f2 and namespace headers render without breaks. Document scrollWidth equals the viewport at 390, 768 and 1280 on a direct load (the KaTeX MathML layer is contained). The display equations still scroll inside `.mm-math` at 390, which is accepted (shared follow-up).
- Diagram gap: `RateStripFigure` gives 24,000 → 75 → 600 and 600 positions/s versus ×10 bits = 6,000 bits/s, correct and readable at all widths and at 16 px.
- Minor 1: the `encodec_library.py` spaces are restored. An AST comparison with string constants masked against HEAD shows identical logic. Not run: it downloads weights.
- Minor 3: the k-labels sit outside the frame. `sweep.cjs` over all 961 x × y states at 390/768/1280 finds no text overlap, no text outside an svg and no stroke over a label.
- Minor 5: the process wording is gone. Minors 2, 4 and 6 are recorded as allowed.
- Other checks:
  - The residual lab at levels 1–3, video fps at every step, budget duration 0–10 s × every L, both serializations and both digits: no NaN or undefined, no lab overflow, no label collisions. The only flag, "origin" inside the residual frame rect, is the unfilled frame, a false positive.
  - Smallest drawing text: 15.2 px at 390 and 26 px at 768/1280 (32 px font); 13 px at 1280 with a 16 px font, where everything is styled.
  - CSS braces balance (111/111). `find-jsx-comma-text.mjs` is clean. No console errors.
  - The ledger-row-proposal SHA-256 values match all 13 files.
  - `patch_projection.py`, `residual_codec.py` and `sequence_geometry.py` rerun offline, and their values match the page.

### Minor (non-blocking)

- At 390 px the code-block download links break file names mid-name ("vector_quantization.p|y", "sequence_geometry.p|y"). This is the shared `RemoteCodeBlock` header.
- The quantization plane note "Labels k 0–k 3 sit just outside the frame, directly above or below their squares" describes the layout rather than teaching anything. Consider removing it.
- At 390 px the plane's labels and ticks (≈15 px) are much smaller than the 32 px body text. They pass the 12 px bar.

## Corrections (closure round 1)

Small-fix pass 2026-12-06. Build dist-fix-tok4, port 7107, Edge with a real 32 px default font.

1. `vector_quantization.py`: docstrings now read "divides by 16", "Seed 0", "section 3.2", "derivative 2"; "The retained real…" is now "The real UCI/sklearn digits subset…". Rerun offline (HF/Transformers offline variables set; the programme reads only the local `digits_subset.csv`): `python -B vector_quantization.py --epochs 30 --save-reconstructions …`, 31 s on CPU, Python 3.12.8, NumPy 2.4.4, torch 2.6.0+cu124. `digits_reconstructions.json` replaced with that output, unedited. Against the old record only `program_sha256` changed (now fee02f57…), plus per-example MSEs and decoded pixels by at most 1.2e-7; held-out means (.170926 → .034394), code counts and code grids are identical, so the page's .028419 / .033032 are unchanged. README.md states this run environment; heading now "Versions used for these runs". `patch_projection.py:60` comment now "First optical digit". No drafts copies are bound by the ledger proposal.
2. `multimodal-tokenization.jsx`: :131 "n<sub>samples</sub> the number of input samples"; :196 "Inspect the original, a crop and the reconstruction"; :225 "architecture and inference". Word-split sweep (`wordbreak.cjs`) at 390: only the two shared `RemoteCodeBlock` file-name links remain (recorded minor); at 768: none.
Minor: the layout note "Labels k 0–k 3 sit just outside the frame…" was removed from the quantization plane.

Checked at 390/768/1280 (32 px): scrollWidth equals the viewport, no page errors, changed rows/prose and the plane screenshotted and read correctly. Ledger proposal hashes refreshed for the six changed files.

## Closure recheck (round 2, 2026-12-06)

Verdict: ACCEPT. Independent closure reviewer. Build dist-review150 on http://localhost:4795 (build start 01:12:59). Every topic source is older than the build start (newest: the topic `.jsx` at 01:05:47 and `MultimodalTokenizationFlow.jsx` at 01:05:53). The served `README.md`, `digits_reconstructions.json`, `patch_projection.py` and `vector_quantization.py` are byte-identical to `public/`. Evidence: `scratchpad/closure/mmtok/r2/` (`out.json`, `cmp.py`, `wordbreak.cjs`, `page.cjs`, `spots.cjs`, `shots/`, `*-390.png`).

Listed items:
- `vector_quantization.py`: the docstrings now read "divides by 16", "Seed 0", "section 3.2" and "derivative 2". "retained" is gone. A diff against HEAD shows only docstring changes.
- `digits_reconstructions.json`: I reran the served programme offline (HF/Transformers offline variables set; it reads only `digits_subset.csv`) in my own folder with `python -B vector_quantization.py --epochs 30 --save-reconstructions <scratch>/out.json`. It took 27 s on CPU (Python 3.12.8, NumPy 2.4.4, torch 2.6.0+cu124). The output is byte-identical to the shipped file (`cmp`, 0 field differences). `program_sha256` fee02f57… equals the SHA-256 of both the repo and the served `vector_quantization.py`. `dataset_sha256` equals the CSV's hash.
- README: it states the environment of this run (3.12.8 / 2.4.4 / 2.6.0+cu124, CPU), and the heading is now "Versions used for these runs".
- `patch_projection.py:60`: the comment is now "First optical digit". Only the comment changed.
- Topic text: `:131` renders "n<sub>samples</sub> the number of input samples", with no raw underscore. `:196` reads "Inspect the original, a crop and the reconstruction". `:225` reads "architecture and inference". All three were screenshotted at 390 with a 32 px font and read correctly, with no splits.
- Word-split sweep: at 390, the only splits left are the two shared `RemoteCodeBlock` file-name links (a recorded minor). There are none at 768 or 1280.
- Layout note: removed. The quantization lab text no longer contains it, and the plane renders cleanly at 390.

Regression checks:
- 390/1280 at 32 px and 1280 at 16 px: document scrollWidth equals the viewport. No console or page errors.
- Drawings: smallest drawing text is 15.2 px at 390, 26 px at 1280 (32 px font) and 13 px at 1280 (16 px font). No svg text overlaps, nothing outside an svg and no line over a label.
- Scrolling: only `.mm-math` displays and one `pre` scroll inside themselves, as already accepted.
- `find-jsx-comma-text.mjs` is clean. The CSS braces balance at 111/111.
- Ledger proposal: all 13 current `content.files` hashes match the raw bytes. The mismatches under `previousRevisions` are the expected older hashes.

Minor (non-blocking):
- README: the section "Versions used for these runs" lists Python 3.12.14 / PyTorch 2.14.0+cpu, while the paragraph above it says the digits record came from 3.12.8 / torch 2.6.0+cu124. Consider naming which runs the listed versions apply to, for example "the other programs' printed outputs".
- README "The shipped file came from…": consider "This file came from…".

## Coordinator follow-up (2026-12-06)

Both round-2 README minors fixed: "The shipped file came from" now reads "This file came from", and the versions section is headed "Versions used for the other programs" and says those versions apply to the other programs and the EnCodec bridge, so it no longer conflicts with the digits run environment stated above it. README text only; no programme or result changed.
