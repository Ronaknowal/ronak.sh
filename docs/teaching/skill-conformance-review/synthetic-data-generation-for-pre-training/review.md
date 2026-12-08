# Synthetic Data Generation for Pre-Training — skill-conformance review

Reviewed: 2026-12-06, source as of commit eca8a984 plus working tree (topic `src/learn/data/topics/synthetic-data-pretraining.jsx`, `SyntheticDataFlow.jsx`, `synthetic-data-flow.css` unchanged since f5f36926). Rendered on http://localhost:4796 (build dist-review151) in Edge with a real 32 px default font (computed html font size 32px) at 1280×900, 390×844 and 768×1024, plus a 1280 pass at 16 px. All 22 figures are `figure.synthetic-figure` with their controls inside; sweeps and control-distance runs used that selector. Ledger record `docs/teaching/llm-architecture-training/synthetic-data-generation-for-pre-training/delivery.md`. Reviewer: independent.
Verdict: material improvements. Repair kind: TARGETED (the source → generator → sampling → verification → filtering mass → families → window mixture → real FLAN-T5 corpus → paired student study → recursive generation → research sequence is complete, correct and honestly scoped; defects are practice leaks, wide drawings and one colour clash).

## Material findings

1. [D] Three practices are answered on the page.
   - D (correct .2, verifier 90%/10%, attempt cost .06): figure S08's sliders (step .1) reach prevalence .2, true-positive .9, false-positive .1 and then print "Keep 26 / 100. Precision = 18 / 26 = 0.692"; figure S22's sliders reach generation .05 + check .01 with acceptance .26 and print the cost per keep (.230769) and attempts.
   - J (train-15-plain: unsupported interpretation, omitted commitment, would the filter keep it): §8 (`synthetic-data-pretraining.jsx:823–825`) states the poker misreading, and figure S14's "Recorded candidate" select shows for train-15-plain "Manual semantic inspection: Conflates the hot poker warning with being a poker player; loses poison-check reasoning" with "Kept by minimal format filter" — the whole solution.
   - I (why identical batches give identical updates; a duplication policy that breaks it): §9 `:880` already says "Duplicating only one source, changing a sampler or training for more updates can change exposure".
   Fix: D with values off the .1 grid (e.g. prevalence .35, TPR .85, FPR .15, costs .07 + .02) or change S08's step; J with a different candidate (e.g. a QA output or train-11-plain) whose audit note is not shown, or hide notes for the practice record; I by asking for a different breaker (e.g. dropout on, or non-deterministic kernels) and for the step-two argument with optimizer state.

2. [E] Every SVG drawing is wider than the page at every width with the 32 px font. `synthetic-data-flow.css:9` `.synthetic-drawing{min-width:40rem}` makes each drawing 1,280 px (and the token/window strips 2,280 px), inside scrollers of 760 px at 1280 and 350 px at 390:
   - S17 (paired final losses) at 1280 shows the axis up to 2.28: seed 17's points sit on the cut edge and seed 43's (2.32–2.34) are not visible at all — the figure whose job is "keep the disagreement visible" hides one of three seeds (`paired-losses-cut-1280.png`);
   - S14 (encoder–decoder) at 1280 shows the encoder and the start of the cross-attention line; the decoder and its causal prefix are off-screen (`encoder-decoder-cut-1280.png`);
   - S07's expression tree clips the 4 leaf; S13's 32-byte window, S16, S19–S21 and S10 likewise scroll at 1280.
   At 390 the page itself also scrolls sideways by 28 px: `ovfhunt.cjs` traces it to the §10 paragraph "Define H(q)=1−Σᵢqᵢ²…" (`synthetic-data-pretraining.jsx:1038`), whose unbroken formula run is wider than the 350 px column; use `InlineMath` or breakable spacing. At 16 px the drawings are 640 px and fit, except S13's window strip (1,156 px in 760). Fix: remove the rem min-width and lay out each SVG at the measured column width with labels sized from the reader font (as done for the deduplication lesson), stacking the encoder above the decoder and the seed rows vertically on narrow columns.

3. [C] S17 changes colour meaning between two views in one figure. In the dot plot amber = "Original only" and violet = "Generated mixture"; in the difference bars directly below, amber/violet/cyan = seeds 17/29/43. A reader comparing them reads seed 17's amber bar as the original-only condition. Keep condition hues for conditions and give seeds neutral rows with labels (or one consistent seed hue in both views).

4. [E] Controls far from what they change (every control operated; distance to the changed drawing/table/readout). S18 makes each of the 256 byte bars a button, but the readout that reports the chosen byte sits above the long list: 193 of 259 controls are more than a screen away at 390 (up to 3,597 px), 184 at 768 (up to 3,597) and 128 at 1280 (up to 1,757). At 390 also: S10's duplicate-relation choice 896–1,251 px from the family graph; S14's candidate select 1,302 from the record table it fills; S21's sample-size buttons 1,509–1,814 from the paths drawing; S20's "fresh" option 1,128 from its readout; the Reset buttons of S05, S06 and S08 856–863 from their tables. At 1280: S20 964 and S21 950. Fix: in S18 put the selected-byte readout beside or below the bar strip and make the list a compact grid; elsewhere place the control row directly under the drawing and move secondary tables below the controls.

## Diagram and illustration gaps

None material. The basic objects are drawn before use: generator and student as separate parameter owners with the held-out source outside the training arrow (S01), the QA mask over identical text (S02), source commitments (S03), descending probabilities with the nucleus boundary (S05), inverse-CDF intervals and a two-step lookup (S06), the expression tree with checked claims (S07), population mass before/after filtering (S08–S09), the family graph (S10), window pools and the shifted byte window with its causal mask (S12–S13), the encoder–decoder teacher (S14), paired student fits (S16–S17), urns and diversity paths (S19–S21).
1. Minor: S01's two "networks" are identical node glyphs; drawing the teacher as an encoder–decoder (as in S14) and the student as the decoder stack used later would connect the opening to the real experiment.

## Minor findings

1. [E] Locale-dependent number formatting in S14: "7,69,61,152 parameters" (browser default locale), while the prose says "76,961, 152 loaded parameters" — the prose number has a stray space after the comma (`:732`). Use `'en-US'` and write 76,961,152.
2. [B] Rendered prose has generator artefacts: "With[.6875, …" (`:254`), "after IDs[1, 3]" (`:302`), "For(3+4)×2" (`:1315`), "updates 0,100 and 200" (`:886`), and "Tokenizers .23.2 and SentencePiece .2.1" (`:787`, leading zeros stripped from version numbers; `requirements.txt` pins sentencepiece 0.2.1 and does not list tokenizers at all).
3. [E] S08 at prevalence 0 or true-positive 0 prints "undefined" in a value slot (sweep at 390); print "—" with the existing "no accepted pool" sentence. S21's "Generation" axis label extends outside its SVG.
4. [E] The two result tables use the section heading as their caption ("9. Measure the resulting student", "11. Read research without erasing the conditions"); give each a caption naming its content.
5. [E] S06 at the draw extremes (u=.999, second draw 0/.999) places the draw marker element outside the figure root at 390 (sweep `outside-root:I`).

## Verified clean

- Numbers recomputed (Python -B): 2.5 vs 3.5; nucleus .6875/.3125; top-p .9 → .579/.263/.158; 54/60, 8/40, 54/62 = .871; Z .75 → [.8,.2,0]; .05/.62 = .080645; effective families 1.6 and 1.471; 1/6 token share; 512 and 153,600 targets; mean paired difference −.004469; perplexities 9.930 and 10.028; .9¹⁰ = .348678; H .54 → .486 and .5265; practices A 8/15,7/15; D .26, 9/13, 3/13; E [.8,0,.2]; G 8/3; H 38,400 and 2.2/2.5; K .62, .589, .61225, .8²⁰ = .011529.
- Programs run offline: `synthetic_sampling.py` (nucleus [.6875,.3125,0,0], trace IDs 1,3 to EOS), `synthetic_verification.py` (final_correct true, equalities false; selection .62, .871, .080645), `synthetic_recursive.py` (one-step extinction .348678; replacement/accumulation curves). `synthetic_generate.py` downloads the pinned FLAN-T5 and was not run; `synthetic_student.py`/`synthetic_library.py` training runs not rerun — saved `study.json` values match the table.
- Rendering: no raw TeX/`_`/`^`, no NaN/Infinity, no console errors at any width; `find-jsx-comma-text.mjs` clean; CSS braces balanced (115/115); 16 px pass styled normally; figure text ≥22 px at 390.
- Practices A, B, C, E, F, G, H, K, L require transfer; all have hints and worked solutions.
- Colour: source families keep identity hues through rewriting, filtering and window pools; selection is shown by outline/label, not by replacing the hue (except item 3).

## Corrections

Fixer pass 2026-12-06 (TARGETED). Files: `src/learn/data/topics/synthetic-data-pretraining.jsx`, `src/learn/components/lesson-labs/SyntheticDataFlow.jsx`, `src/learn/components/lesson-labs/synthetic-data-flow.css`; new check `practice-leak-check.mjs` in this folder. No programme, data file or shared component was changed. Verified on a fresh build (port 7124) in Edge with a 32 px default font at 390×844, 768×1024 and 1280×900.

### Material findings

1. Practice leaks.
   - D now uses prevalence .35, true-positive rate .85, false-positive rate .15 and attempt costs .075 + .03. Recomputed: Z = .2975 + .0975 = .395, precision 119/158 ≈ .753165, attempts 1/.395 ≈ 2.531646, cost .105/.395 = 21/79 ≈ .265823. S08's sliders (step .1) cannot reach .35/.85/.15 and S22 (step .01) cannot reach acceptance .395; `practice-leak-check.mjs` enumerates all 1,331 S08 states and 12,221 S22 states (plus S09 and S11) and finds no printed value equal to any D quantity. (A first choice of costs .07 + .025 gave 19/79, which S22 reaches at .09 + .10 / .79; the script caught it.)
   - J now audits a constructed river-bank/ferry source and a 38-byte rewrite with doubled spaces (36 bytes after NFKC + whitespace collapse, so the section 8 filter keeps it). No study candidate or audit note is the answer any more; train-15 stays in §8 as an example.
   - I now asks where equal batches stop giving equal weights when Q's AdamW moments come from a warm-up run (first-step gradients match, updated weights differ, later steps diverge), the induction argument when states match, and a non-batch breaker (dropout with separately seeded streams, non-deterministic reductions). None of these is stated in the body.
   - F (checked as part of "leak-check every practice"): S10's readout states the old F answer, so F now uses three families P, Q, R with a P2 = Q1 duplicate and asks for the connected groups and a held-out set of at least three records.
   - Every other practice was rechecked against the body, drawing labels and lab ranges: A, B, C, E, G, H, K, L need transfer. Rendered text scan of the body (practices excluded) finds none of the new setup or answer strings.
2. Wide drawings. The rem `min-width` is gone. Every SVG (S07 tree, S10 family graph, S14 encoder–decoder, S17 paired losses, S21 heterozygosity) is laid out at the measured column width in label units (label size .8 of the reader font, shrinking with the column; ≥ 12 px at every width). S14 stacks the encoder above the decoder when side by side does not fit; S07 moves its evaluation note under the tree; S17 and S21 widen with the column, so seed 43 and the "Generation" label are always inside. S13's byte window wraps into blocks with repeated row labels and its 32×32 mask fills the column; S18's 256 probabilities are a 16×16 grid. Tables (including S02's token alignment, now a table, and the two result tables) become one card per row when their columns cannot fit. Display equations were split onto two lines where they had two parts and scale to the column. Page overflow at 390 was the unbreakable "synthetic_verification.py" link, not the H(q) paragraph alone; download links now break after "synthetic_" and the H(q), Σ w_f² and E[H(q_g)] expressions are typeset with KaTeX inline maths (they had raw `_`/`^`). Result: page overflow 0 and no scrolling figure, table or array at 390, 768 and 1280.
3. S17 colour meaning. Amber/violet mean the two conditions everywhere in the figure; the difference bars are one neutral grey per seed with grey labels, and the bar title says so.
4. Control distances. Reordered so each control sits under what it changes: S05 sliders between its two bar charts; S06, S08, S09 controls directly under the drawing with readout and table after; S13 bytes → readout → controls → mask; S14 drawing → select → record table → generated text (the source paragraph and manual note were S15 duplicates and remain in S15, which now reads source → select → table → output); S16 compact students with controls under them (its Reset was dropped: both choices are directly reversible); S18 grid → readout → controls; S19 urns → controls → bars; S20 compact one-line history rows → update choice + reset → readout → bars → generation sliders; S21 drawing → controls → legend → readout. Bars put label, bar and value on one line when they fit. Measured with `ctrlgap-fig.cjs` (all 340 controls operated, every changed drawing/table/readout): see final numbers below.

### Diagram gap

1. S01: the generator is drawn as an encoder → decoder and the student as a stack of causal blocks with an output head, matching S14 and TinyLM.

### Minor findings

1. S14 uses `toLocaleString('en-US')` (also S16); prose reads 76,961,152.
2. Fixed "With [", "IDs [1, 3]", "For (3+4)×2", "updates 0, 100 and 200", "(512, 256)"; versions read Tokenizers 0.23.2 (installed with Transformers, as recorded in `candidates.json`) and SentencePiece 0.2.1. "fixture" replaced in learner text (S06 table title, §10).
3. `n()` prints "—" for missing values; S08 says "Precision has no value: no candidate is accepted" / "Recall has no value: there are no correct candidates". S21's axis label is inside its drawing; its readout uses a real superscript.
4. Result tables have captions naming their content: "Final held-out byte NLL for each paired seed" and "Primary studies and the conditions to carry forward".
5. S06's draw marker is offset so it stays inside the ruler at u = .999; token names and masses sit on two lines inside narrow intervals.

### Removed on purpose

- S14's copy of the source paragraph and manual note (both shown in S15 for every candidate) and its constant model/revision table rows (now one line above the drawing).
- The old D, F, I and J setups and solutions (replaced as above); J no longer cites train-15-plain.

### Final check (fresh build, 32 px font)

- Page overflow 0 at 390, 768 and 1280 (direct load).
- Grid sweep of every figure (each choice/select combination × every slider step, or 7 points for the .001-step draws, plus every non-choice button, 677 states per width): no label under 12 px, no label overlap, no stroke or box edge through a label, no text outside its drawing or figure, no sideways scroller, no "undefined"/"NaN"/"null" in any lab state, no console errors.
- Control distance (`ctrlgap-fig.cjs`, 339 controls operated; S16's Reset removed): largest gap 802 px at 390 (limit 844), 805 at 768 (1024) and 805 at 1280 (900).
- Clipped-text check (`textclip.cjs`): 0 at all three widths (the D solution's long formula run was spaced). Every `<select>` option fits its box at all widths.
- `practice-leak-check.mjs`: PASS. `find-jsx-comma-text.mjs`: clean. No control bytes in the edited files.

## Closure (round 1, 2026-12-06)

Independent closure reviewer. Server http://localhost:4795 (dist-review162, build start 11:48:46); topic sources (`synthetic-data-pretraining.jsx`, `SyntheticDataFlow.jsx`, `synthetic-data-flow.css`, 11:29:52) and `public/learn-code/synthetic-data/` (October) are older than the build. Edge, persistent profile with a real 32 px default font (computed html 32px) at 390×844, 768×1024, 1280×900, plus 1280 at 16 px. Evidence and scripts: `scratchpad/closure/sdg162/` (`audit.cjs`, `states.cjs`, `out-<width>-<profile>/report.json` and per-figure screenshots, `st-390-*.png`).

Verdict: **NOT ACCEPTED**. Practices, numbers, colours and wide drawings are fixed; control distance is not, and three new defects were found.

### Verified closed
- Practices recomputed (Python -B, exact fractions): D Z = 79/200 = .395, precision 119/158 ≈ .753165, attempts 200/79 ≈ 2.531646, cost .105/.395 = 21/79 ≈ .265823. J raw 38 bytes, NFKC + whitespace collapse 36 bytes (≥ 33, not a parent copy, so it is kept). F groups {P, P1, P2, Q, Q1} and {R, R1, R2}, 8 records. I correct: the first step gives equal logits, loss and gradients and different AdamW updates; the induction argument and dropout/non-deterministic breakers are right. A–C, E, G, H, K, L were reread and still need transfer.
- Leak check: `practice-leak-check.mjs` PASS (S08 1,331 states, S22 12,221 states, S09, S11). My own enumeration (exact fractions, ±6e-4 tolerance, every printed quantity of S08, S09, S11, S22 including cell masses 29.75/9.75 and candidate cost .105): no printed value equals a D answer at its printed precision. The near values (e.g. .265306, .394737, .105263) differ at the printed 6 digits. S10's readouts teach the component rule on A/B only; F's P/Q/R groups, its held-out choice and the Q+Q1 leak reasoning are not stated. The body states the raw/copy null, not the optimizer-state case (I). The J source, rewrite, bank reading and byte counts appear nowhere outside the practice. Lab source and data files contain none of the new setup strings.
- Ledger proposal: all 29 current-revision SHA-256 hashes match the raw bytes. The `previousRevisions` entries hash HEAD, as expected.
- Wide drawings: no rem min-width left. Page scrollWidth equals the viewport at all three widths (direct load). No SVG, figure or table scrolls sideways. S14 stacks the encoder over the decoder at 390 and 768. S17 shows seed 43 at every width. Amber and violet mark conditions in both views, and the difference bars are grey. S13 shows byte blocks with repeated row labels. S18 uses a 16×16 grid. Tables become cards when narrow. Smallest SVG label at 390: S10 15.2 px, S01 15.4 px (all ≥ 12). Label sweeps over 3 passes of all 1,143 control operations per width found no overlaps, no text outside its SVG and no "undefined", "NaN" or "null" in any lab.
- S01 shows an encoder → decoder generator and a student made of causal blocks plus an output head. Minors verified on screen: en-US 76,961,152; "—" and the no-value sentences in S08; captions on both result tables; versions read Tokenizers 0.23.2 and SentencePiece 0.2.1; bracket and comma spacing fixed. The S21 readout recomputes: .54×.9²⁰ = .065651, and accumulation .508420.
- Content removed on purpose (compared with `git show HEAD`): S14's source paragraph and manual note remain in S15 for every candidate, and the model and revision now sit on one line. S16's Reset was redundant. S16 no longer has a "Seed N" header, but the selected seed button shows it. S20's urns became one dot row per stored batch, which keeps the counts, the labels and an aria-label per row. A learner loses nothing.
- No console errors. CSS braces 130/130. `find-jsx-comma-text.mjs` clean. The 16 px pass at 1280 is styled, with no overflow.

### Blocking defects
1. **Control distance (material finding 4 still open).** Every control was operated and a MutationObserver attributed each change to the drawing, sheet, table or readout it changed. The gap was measured to the nearest edge of each changed item. The fixer's "worst 805" does not reproduce. Gaps at or above one viewport (844 / 1024 / 900):
   - S03: the period slider and Reset are 2,973 / 2,345 / 2,292 from the source sheet and 1,500 / 1,074 / 925 from the correspondence.
   - S04: Source identity, Requested form and Inspect route are 1,949–3,143 (390), 1,485–2,346 (768) and 1,485–2,207 (1280) from the source sheet, the request box and the route arrows. The route grid is 948 from "Seed" at 390.
   - S05: the temperature and nucleus sliders are 923–1,101 from the table at 390.
   - S06: the first draw is 861–956 from the table at 390.
   - S08: Reset is 921 from the population at 390.
   - S11: at 8 rewrites the slider and Reset are 1,041–1,089 from the family rows at 390.
   - S12: the fraction choice is 2,922–3,096 / 2,039–2,125 / 1,310–1,397 from the pool headers (which print the branch probability). At 390 it is also 1,026–1,200 from the batch.
   - S13: window start and Reset are 2,109–2,390 / 1,029–1,223 / 976–1,170 from the "train-00 · start …" caption line.
   - S14: the candidate select is 1,557 / 1,132 / 1,085 from the generated-text sheet.
   - S15: the select is 1,574 / 1,204 / 1,157 from the output sheet.
   - S18: the target-position select is 1,257–1,574 from the heading line and 1,025–1,201 from the context strip. Reset is up to 2,590 from them, 1,648 from the grid and 1,349 from the readout at 390.
   - S20: the Generation slider is 1,494 / — / 950 from the history rows.
   - S22: acceptance and Reset are 898–928 from the cost equation at 390.

   Fix: put each control row directly after what it changes, or move the changed item next to it (e.g. the generated text before the S14/S15 tables, the S20 Generation slider beside the rule choice under the rows, the S04/S03 controls under the sheets). Then measure every changed item, not only SVG, table and readout.
2. **S02 token table at 1280 with the 32 px font** splits tokens mid-word ("BO|S", "Wh|y?", "Beca|use."). Its columns do not fit, but the table does not switch to cards (screenshot `out-1280-profile32/S02.png`). Keep tokens unbreakable and switch to cards, or stack the columns.
3. **S20 at 390**: each stored-batch row has 10 dots but the 10th is cut in half by the column edge (`st-390-S20-acc6.png`, `out-390-profile32/S20.png`). In g0 the cut dot is the only cyan C record, the rare category the figure is about. Wrap the dots or size them to the row.
4. **Revision/process words attached to files and runs, visible to learners.**
   - Body: "To inspect the retained run" (:820); "the supplied candidate file" (:833); "the supplied study.json" (:946); "The supplied training and held-out files" (:747); "pinned requirements supplied in the file index" (:724).
   - `README.md` is linked twice from the lesson. Its title reads "complete programs and retained results", and it mentions "The three supplied `*-seed17.pt` files".
   - `study-recipe.md` is listed in the README and included in the zip. It says "Use the supplied Alice files" and "No output was regenerated because it was unattractive".

   Use plain wording ("the saved run", "the included study.json", "the downloaded files"). Then regenerate the zip and the manifest hashes. Method statements about keeping rejected candidates are fine.

### Minor
- At 390 nine `.synthetic-equation` displays still scroll sideways by 19–61 px (411/350, 397/350, …). The `--synthetic-fit` scaling does not take effect on a direct load. KaTeX displays are a known shared follow-up, but the Corrections claim of no scrollers is wrong.
- Mid-word breaks in prose and code. At 390: "q=[.6, .3, .1]" breaks after "[" (:481), and inline code splits `distribution(np.log([.4,.35,.2,.05]),`, `searchsorted(…)` and `TemperatureLogitsWarper`. At 1280: "β₁m₀+(1−β₁)g" (practice I).
- S12 prints "8636 bytes" and "8092 eligible windows" without separators, while the body says 8,092. Use `toLocaleString('en-US')`.
- S04's request box: a character at its right edge is clipped at 390. The dots in the S20 rows render with slightly unequal widths.
- `study-recipe.md` was not changed (see blocking item 4 for its learner visibility).

## Corrections (closure round 1)

Small-fix pass, 2026-12-06. Build `dist-fix-llm10`, preview on port 7132. Measured with the reviewer's `audit.cjs` (only the URL port changed; copies of its 32 px and 16 px Edge profiles), every control operated, 3 passes, 1,140 operations per width. Evidence: `scratchpad/fix-llm10r1/out-<width>-<profile>/`.

Control distance (blocking 1). No gap at or above one viewport remains. Worst gaps: **837 at 390** (S20 "anchor" to the bars/readout), **739 at 768** and **792 at 1280** (both an S18 bottom-row probability cell to the readout above the grid). Changes:
- S03: slider, Reset and readout now sit directly under the source sheet, before the correspondence rows.
- S04: Source identity + Requested form sit between the sheet and the request; Inspect route sits under the request, before the readout and route cards. The readout no longer repeats the parent letter (the sheet shows it). The redundant Reset was removed: every state is one click on a visible choice. The request text is .85rem; route cards lost their fixed min-height.
- S05: the two bar charts became one paired chart (solid = temperature-adjusted, outlined = retained and renormalized, both values printed); controls follow it, then readout and table.
- S06: the single-step readout moved above the controls; Reset leads the control row.
- S08: the legend moved above the population. S11: controls directly under the family rows.
- S12: the choice sits between the pools and the batch; the branch probabilities moved from the pool headers into the readout. Byte, window and rank counts use thousands separators (8,636 bytes, 8,092 eligible windows).
- S13: the top caption no longer changes; "Window start N" is in the readout after the controls (order: start, last byte, Reset, output row).
- S14: the generated text sits directly above the select, the table directly below.
- S15: the four descriptive measures and the manual assessment are inside the output record card directly under the select. Long source/output texts scroll inside a 16.5em box, so changing candidate no longer moves the select.
- S18: controls directly under the heading line, then context strip (bounded, scrolls), readout, grid.
- S20: one control row (update, Generation, Reset) under the rows, then bars and readout; the α slider follows the readout in anchor mode. Hidden slots reserve room for seven rows so the controls never move (this leaves empty space above short histories).
- S22: controls between the cost equation and the readout.

Other blocking items:
- S02: tokens never break inside table cells; at 1280/32 px the table now becomes cards with whole tokens.
- S20: dots are fixed-size flex items that wrap whole (two rows of five at 390); none is cut, all are equal.
- Process words: lesson body now says "listed in the file index", "The included training and held-out files", "the saved run", "the included candidate file", "the included study.json", "saved results", "text files used in Causal Language Modeling". README title "complete programs and saved results", "three included *-seed17.pt files"; study-recipe.md "are kept. Every output stands as it was first generated." and "Use the included Alice files." Zip and `download-manifest.json` regenerated with the bundling method of `scripts/correct-synthetic-cdf.py` (offline; members verified byte-equal). No public run output pins README/study-recipe hashes; only historical docs packets (`content-inputs.json`, `runtime-*`, `cdf-correction/*`, acceptance records) do, and were not edited.

Minors: `<wbr>` break points in `searchsorted(...)`, `distribution(np.log(...))`, `TemperatureLogitsWarper`, `TopPLogitsWarper`; spaced "q = [.6, .3, .1]" and "β₁m₀ + (1−β₁)g". The audit now reports no mid-word splits except the intentionally breakable hashes in S14. S04 request text wraps inside its box. Not fixed: the nine `.synthetic-equation` KaTeX displays still scroll 19-61 px at 390 (shared follow-up).

Checks: practice-leak-check PASS; no console errors; page scrollWidth = viewport at 390/768/1280; no label overlaps or text outside SVGs; CSS braces balanced; 1280/16 px pass clean. Ledger proposal hashes refreshed (raw bytes).

## Closure recheck (round 2, 2026-12-06)

Independent recheck. Server http://localhost:4795 (dist-review168, build start 14:48:55). The topic sources are older than the build: `SyntheticDataFlow.jsx` 12:58:56, `synthetic-data-flow.css` 14:22:56, `synthetic-data-pretraining.jsx` 14:48:01, and README/study-recipe/zip/manifest 12:32–12:33. Every file in `public/learn-code/synthetic-data/` is byte-identical to the served `dist-review168` copy. I ran the round-1 `audit.cjs`/`states.cjs` against port 4795 in my own folder, using fresh Edge profiles with a real 32 px font (computed html 32px) and a 16 px profile. Evidence: `scratchpad/closure/sdg168r2/` (`run<width>.txt`, `out-<width>-<profile>/report.json` and per-figure PNGs, `st-*.png`).

Verdict: **ACCEPT**.

### Listed items
- **Control distance.** I operated every control, 3 passes and 1,140 operations per width. A MutationObserver attributed each change to every element it altered, measured after the operation. Worst gaps: **837 at 390** (S20 "anchor", under 844), **739 at 768** and **792 at 1280** (both an S18 bottom-row probability cell to the readout). These match the fixer's figures. No gap reaches one viewport. The zero-change entries are clicks on an already-selected option.
- **Reorders and merges.** Compared with `git show HEAD` and the round-1 screenshots (`sdg162/out-*`), a learner loses nothing:
  - S05's paired chart prints both values per token. At T=1, p=.8 it gives .55/.25/.15/.05 → .6875/.3125/0/0, which recomputes.
  - S12's branch probabilities are now in the readout ("original 0.5, generated 0.5"), and the pool headers keep records, bytes and windows, with separators.
  - S13's window start is in the readout.
  - S15's four measures, the selection decision and the manual assessment are inside the output card. The source paragraph is still shown.
  - S04's removed Reset loses no state: every state is one click.
  - S14 keeps the model, parameters and revision line.
  - **Inner scrolling (S14/S15 16.5em, S18 context 11em) is acceptable.** Most records fit. Longer ones are cut mid-sentence, the page itself does not move, and the boxes use native scrollbars.
  - **S20's reserved space is acceptable but visible.** In the short-history states it leaves a blank band of about 400 px at 390 and 360 px at 1280 between the cue and the single row. It keeps the slider still while dragging.
- **S02** at 1280/32 px renders as cards with whole tokens (BOS, Q:, Why?, A:, Because.). No splits at any width.
- **S20 dots** are whole and equal at 390 (two rows of five), 768 and 1280. That includes the accumulate g6 state with the cyan C dot. The readout .642857/.342857/.014286 = 45/70, 24/70, 1/70.
- **Process words.** The body uses "listed in the file index", "included", "saved run" and "saved results". The README title and seed17 line and study-recipe.md are fixed. The remaining "original", "retained" and "accepted" carry statistical meaning.
- **Zip and manifest.** All 23 manifest SHA-256 hashes match both the disk files and the zip members (Python, raw bytes). The zip holds exactly those 23 files, the archive hash matches, and there are no extra or missing files.
- **Ledger proposal.** All 29 current-revision SHA-256 hashes in `ledger-row-proposal.json` match the raw bytes.
- **Minors.** The `<wbr>` break points render. The only mid-word "splits" are the intentionally breakable S14 hashes. Spacing is "q = [.6, .3, .1]", and the counts read "8,636 bytes · 8,092 eligible windows". The S04 request text wraps inside its box.

### Regressions
None found.
- No console errors at any width. Page scrollWidth equals the viewport (390/768/1280, direct load).
- No figure scrolls sideways. No SVG label is outside its drawing or overlapping another, the smallest label at 390 is 15.2 px, and no undefined, NaN or null appears in any lab.
- CSS braces are balanced (147/147). `find-jsx-comma-text.mjs` is clean.
- The 1280/16 px pass is styled and clean.
- The `.synthetic-equation` sideways scroll now occurs only at 390, as before (shared follow-up). Code blocks scroll, as expected.

### Minor (non-blocking)
- S05 at 390: each row's track starts after its own label width (rabbit and EOS tracks are offset from Alice's). Solid bars in different rows are therefore not drawn on one shared length. Align the track column.
- S20: the blank reserved band in short-history states could carry a faint placeholder, or the rows could be bottom-anchored with less height.
- S12 readout runs two numbers together: "generated 0.5. 7 / 16 generated windows". Start a new sentence with words ("Seven of 16…") or put the count first.
- S04 header "Source A · version 1" wraps the lone "1" at 390.
- README.md: "complete distributions for the recorded inspector" and "does not inspect a frozen result" are process-flavoured. Say "for `inspector`" and drop the frozen-result clause. Captions "Recorded corpus sizes" (S12) and the "Recorded candidate" select label (S14) could read "Saved".
