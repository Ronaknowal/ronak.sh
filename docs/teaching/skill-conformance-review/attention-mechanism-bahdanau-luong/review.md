# Attention Mechanism (Bahdanau, Luong) — skill-conformance review

Reviewed: 2026-12-04, source as of commit eca8a984 plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed: `src/learn/data/topics/attention.jsx`; `src/learn/components/lesson-labs/` `RecurrentAttentionDrawings.jsx`, `RecurrentAttentionFlowLabs.jsx`, `RecurrentAttentionIntuition.jsx`, `RecurrentAttentionLabs.jsx` and their CSS and data; `public/learn-code/attention-mechanism-bahdanau-luong/`. Topic and lab files date from September to 5 October 2026. Shared files: `LessonFlow.jsx` 10-03, `lesson-flow.css` 10-22, `LessonElements.jsx` and `lessons.css` 11-27.

Build checked: `dist-review111` on http://localhost:4798, started 2026-12-04 11:53. Every source above is older, so the rendered page was judged as current source.

Ledger: revision 6, content and implementation complete 2026-10-05. **No unfinished plan or redesign** in the ledger or in `docs/teaching/deep-learning-beginner/attention-mechanism-bahdanau-luong/`.

Classification: **targeted fixes, not a reading-flow rework.** The order of ideas and the drawing-before-walk-through pattern are sound.

## Evidence that needs refreshing after the 2026-12-03 seq2seq edits

The seq2seq fixes (in eca8a984) changed `public/learn-code/sequence-to-sequence-encoder-decoder/explicit-inflector.py`. Current raw SHA-256 is `53a9e040875926700e49e97337e63e750b44847ee85b99ec3d7c3c7df264e80c`; the old one began `486bc471`.
- `docs/teaching/deep-learning-beginner/attention-mechanism-bahdanau-luong/reading-flow-scientific-dependencies.json` pins the old file. Regenerate with `scripts/verify-recurrent-attention-flow-dependencies.mjs`.
- `reading-flow-review-sources.json` in the same folder pins the old file.
- This topic's `content.files` entry for that file in `docs/teaching/lesson-delivery-progress.json`. It is the only ledger hash for this topic that no longer matches.
- `docs/teaching/evidence/attention-sequence-baseline.json` and `attention-memory-intuition-baseline.json` hold older hashes of edited seq2seq files. They are historical baselines; mark them so or regenerate, because their verifiers would fail.
- `reading-flow-review-calculations.json` still matches; leave it.
- The learner-facing `data-provenance.md` says `prepare-inflection-data.py` is an exact copy of the seq2seq file. That is no longer true. Correct the sentence.

## Programme reruns

Python 3.12.8, NumPy 2.4.4, torch 2.6.0+cu124; nothing installed. The page names Python 3.12.14, NumPy 2.3.5, torch 2.14.0+cpu.
- Run here: `saved-inflection.py`, `attention-read.py`, `attention-calculations.py`, `attention-inference.py`, `explicit-attentive-inflection.py`, `attention-mechanics.py`, and the monotonic and SDPA snippets.
- Shown outputs match real stdout: `[0.665241 0.244728 0.090031] [1.240451 0.579488]`; `lactated True`; score shape (2,7,32)/(2,7,6), loss 3.308828684, gradient norm 0.003048249.
- **`attentive-inflection.py` (554 s) runs but its training results do not reproduce here.** Development exact counts, page then local: additive 395/380/387 then 353/372/390; general 345/392/385 then 346/375/385. The page already warns that trajectories can differ and names its environment. Do not change the numbers.
- `mechanics-results.json` differs in 2 floats (at most 6.5e-9).
- No shown output is hand-written or re-serialised.

## Material findings

1. [D] **Practice answers are on the page** (`attention.jsx` §9, lines 620–783). Evidence and required fix for each:
   - Practice 1: the query lab (`RecurrentAttentionFlowLabs.jsx:32`) reaches q=(0,1) and prints scores, shares and context. Use a key or value set that no lab can reach.
   - Practice 2: §3 "when the question cancels out" (line 213) gives the answer. Ask about a different scorer or a repair the body does not state.
   - Practice 3: §3 "Two valid decoder timelines" (line 165) states the circular dependency and both orders. Give a new faulty program to diagnose.
   - Practice 4: the masking example in §4 and the mask lab use the same numbers (scores 2, 4 and 0; totals 3 against 2); §7 repeats "greedy word unchanged". Change the case so the body does not settle it.
   - Practice 5: §6 partly answers it. Ask for a comparison §6 does not describe.
   - Practice 6: `attention-calculations.py` (shown and downloadable) and `analytic-results.json` hold the exact inputs and the answer (red .6, blue .3, green .1). Change the practice inputs and remove any practice case from the files.
   - Practice 7: §8 says the Gaussian-weighted shares need not sum to one and contrasts renormalising. Ask for a consequence not stated there.
   - Practice 8: §8 states the point almost word for word. Replace the scenario.
2. [B] **Process words reach the learner.** "supplied coordinates" and "fixture" (lines 73, 76, 134, 455, 486), "supplied extract retains…", "has already been inspected in the earlier lesson and is inspected here" (340–347), "recorded form/runs/results" (351–386), "executed result" (390), "executed two-record demonstration… conserved fitted parameters" (451), the option and heading "Frozen architecture" in the fitted lab, "retained measurements" in the description. Fix: name the subject, for example "the chosen coordinates", "the correct spelling", "the trained model". `data-provenance.md` (linked) also has joined words ("Retrieved13September2026") and author language ("this author did not claim…", "This attention packet", "phase-two subset"). Rewrite it for learners.
3. [E] **Sentences run together** in captions at `RecurrentAttentionDrawings.jsx:125-127`: "EOS.The final", "read.The small", "state.The small". Fix: add the spaces.
4. [E] **Tables and arrays scroll sideways.** 13 at 390. The position table (1000px) and `.attention-matrix-scroll` (1241px, `RecurrentAttentionLabs.jsx:21`) scroll at every width; the 700px checkpoint table also scrolls at 768; the fitted heatmap scrolls too. Fix: fewer columns, stacked rows or a transposed layout, so nothing scrolls at 390, 768 or 1280 with a 32px default font.
5. [E] **Drawing labels are 10.7px at 390** in nearly every drawing (prose is 23px). Evidence: `state 0`, `time key`, `Coordinates are learned…`; half or more of the labels in most drawings. Fix: recompose at narrow widths so every label is at least 12px.
6. [E] **Lines or fills cross labels** (`RecurrentAttentionDrawings.jsx`): `state 0–5` in the attentive information drawing (75); `kB` on the query-plane axis (268–285); `context credit g` (426–451); `shared-form group` (462); `time 0–3` (663); in the additive drawing (289) `bent features`, `Wq q`, `Wh hA` and, at 1280, `learned scoring row va`; `memory H and projected keys` (691); the title `Gaussian factors` under the tallest bar (491). `identity two-class head` (406) and `masked output logits` (642) touch their boxes. Fix: move the label or the line clear.
7. [E] **Labels collide on the planes.** On the value plane (225) and both ambiguity planes (652), `1`, `2`, `3`, `c`, `A`, `B` overlap and hide the arrows. Fix: offset labels away from the arrows and from each other, at every slider value.
8. [E] **Fitted labs break at 390** (`AttentionFittedFlow`, `RecurrentAttentionFlowLabs.jsx:307`). The 64-coordinate grids split numbers in mid-digit, the padding bars wrap into misaligned cut rows, and three select options are cut off ("third person", "additive / read before", "general / read after"; the first two at 768 and 1280 as well). Fix: fewer columns with whole numbers, one bar per row, shorter options or a full-width select.
9. [E] **"Left" and "right" describe panels that stack at 390.** The gradient caption (`RecurrentAttentionDrawings.jsx:450`) and `attention.jsx:312`. Fix: name each panel.
10. [C] **Controls are too far from what they change.**
    - At 390 in the value lab, Value C coordinates 1 and 2 are 1393px and 1534px from the plane, and Reset is 1000px from its drawing, because a long caption sits between. Fix: put the controls directly under the drawing and shorten or move the caption.
    - Fitted labs at 390: "Maximum emitted tokens" 1983px, "Reset fitted source" 1584, "Output step" 880 from things in their own lab. The source, step, length and padding controls also change other fitted labs up to 20,500px away. `attention-fitted-trace` is 7411px tall. Fix: one fitted lab with one drawing and its controls directly under it, or separate state.
    - At both widths 14 controls (query, key and value coordinates, allow A/B/C, score at position 5, window centre and radius, renormalise, Reset) also change drawings more than a screen away in other sections. `AttentionSharesFigure` and `AttentionLearningFigure` then no longer match the numbers in the prose beside them. Fix: make the walk-through figures static with the worked numbers, or give each lab its own state.

## Diagram and illustration gaps

1. [Material] Query cancellation (§3, line 213) — currently a table. Proposed: two rows of three share bars for two different queries, once with the linear scorer (identical bars) and once with tanh (different bars), with the query and scores labelled.
2. [Material] Expected monotonic reading (§8, line 507), second scan — currently a table. Proposed: a lattice with source positions across and output steps down, arrows for "move on" and "choose", and each cell labelled with its reach and choose probability.

## Minor findings

1. The window-score lab shows its scores only in a table; share bars would be clearer.
2. The query-update slider in `AttentionLearningLab` has no drawing of the query moving.
3. The loss-path "lab" has no controls; present it as a figure.
4. Several table captions repeat the heading above them.
5. Wide KaTeX displays scroll inside their own box at 390 (known shared follow-up).

## Verified clean

- Recomputed: tanh score 1.810297; parameter counts 18,496 and 18,432; local-window values; temperature 7.0718; monotonic values; error rates; practice 1.
- Links resolve; `find-jsx-comma-text.mjs` prints nothing; no console errors; no page-level overflow at 390, 768 or 1280 with a 32px default font; no clipped HTML text at 390.
- At 1280 every control in the constructed (not fitted) labs is within one screen of the things it changes in its own lab.

Evidence: measurements and captures were made with a real 32px default font in the session scratchpad, `review/dl1619/att/`. No images are kept in this folder; every finding names its file and label.

## Corrections

2026-12-04, fixer. Checked on a fresh production build at 390, 768 and 1280 with a real 32px default font: about 8,000 lab states, no label under 12px, no line, arrowhead or fill over a label, no sideways scrolling, no console error. The largest gap from a control to anything it changes is 774px at 390, 505px at 768 and 450px at 1280, and no control changes anything outside its own lab.

1. **Practice.** All eight have new setups and recomputed answers. The red/blue/green copying case is gone from `attention-calculations.py` and `analytic-results.json`; the program was rerun and every other value is identical. `practice-leak-check.mjs` compares the answers with 78,000 lab states and with the text, drawings, programmes and results. It finds only chance matches in unrelated labs (for example a slider set to 1.75).
2. **Process words.** Rewritten on the page. `data-provenance.md` is rewritten for learners, and the wrong "exact copy" sentence is gone.
3. **Missing spaces.** Fixed.
4. **Scrolling tables.** Tables become labelled cards in narrow columns. The position table is transposed. The two attention grids are drawings with every cell visible.
5. **Label size.** Smallest label is 12.15px at 390.
6. **Lines over labels.** All named cases fixed by moving the line or the label.
7. **Plane labels.** `recurrent-attention-plane.js` places each label clear of lines, marks and other labels. All 50,000 positions of the query, value and step labs give no collision.
8. **Fitted labs.** Whole numbers in the 64-coordinate grids, one row per position for the padding bars, and buttons in place of the cut-off menus.
9. **Left and right.** The panels are named.
10. **Control distance.** Every lab has its own state, with its controls under its drawing. The worked figures are static. The fitted trace is two labs.

Diagram gaps: both drawn (share bars for two questions under two score rules; the two-output monotonic lattice).

Minor: 1–4 fixed (score bars, the query moving with the loss before and after, the loss path as a figure, captions). 5 left as the known shared follow-up.

**Stale evidence, still open.**
- `reading-flow-scientific-dependencies.json` is **not** refreshed. `verify-recurrent-attention-flow-dependencies.mjs` stops because finding 1 changed `attention-calculations.py` and `analytic-results.json`, which it requires to match the September receipt `docs/teaching/evidence/recurrent-attention-native.json`. Refreshing needs either a new native receipt (`verify-recurrent-attention-native.py` overwrites the historical one) or a decision to change that requirement. The verifier is unchanged.
- `reading-flow-review-sources.json` keeps the reviewer's hashes and has a dated note with the current ones. The changed files have not been reviewed again by that reviewer.
- `verify-recurrent-attention-models.mjs` and `verify-recurrent-attention-native.py` read the renamed key `cases` (was `fixtures`). They were not run, because they overwrite historical receipts.
- `docs/teaching/evidence/attention-sequence-baseline.json` and `attention-memory-intuition-baseline.json` are historical baselines and were not changed. Their hashes of edited sequence-to-sequence files are expected not to match.

## Closure

2026-12-04, round 1, independent closure reviewer. Build `dist-review120` on http://localhost:4796, started 14:51:07; every topic source is older. **Verdict: not accepted. Two blocking defects.**

**Blocking**
1. **Practice 8 leak.** `AttentionPyramidDrawing` prints "Three such layers shorten time by 2³ = 8." Practice 8 has three pairing layers, and its solution rests on that same 2³ = 8 frames per row. Fix: remove the three-layer result from the drawing (say that each such layer halves the number of positions), or change the number of layers in Practice 8 and recompute 80 ms and 240 ms.
2. **Control distance at 390 px, 32 px font** (`attention-fitted-source`, limit 844 px). With a source word of six or more letters (treaty, lactate, envelope), the requested-form buttons are 869–954 px from the source strip they change, and Reset is up to 1194 px from it. The default word passes (774 px). The correction's 774 px maximum missed longer words. Fix: bring the source strip closer to its controls, for example with smaller token boxes at narrow widths, and measure again with an eight-letter word. 768 and 1280 pass (largest 697 and 792 px).

**Minor**
- Learning curves: "seed 3" and "suffix rules" have the same gray dashed legend mark, and the prose calls only the suffix rules the gray line.
- Value plane: the arrow numbers 1 and 2 sit under the horizontal axis and look like axis ticks.
- The page tells learners to save `recurrent-cells.py` and `additive-seed-one.json` but links neither.
- `attention-mechanics.py` (downloadable) prints a key named "fixtures". The page says "remain learner-visible" and "should not be presented as a drop-in", which is author wording.
- At 390, `nn.MultiheadAttention` breaks inside a word and "0–1 scale" breaks after the dash.

**Closed.** Findings 2–9, both diagram gaps and minors 1–4. Finding 1 is closed except for Practice 8. Finding 10 is closed except for the item above; no control changes anything outside its own lab. Minor 5 stays a shared follow-up.

**Checked**
- All eight practice answers recomputed and correct; each practice compared with the body, drawings, labs, programmes and results.
- 18 labs swept at 390, 768 and 1280 with a real 32 px font: no label, line or fill collision, no overflow, no literal NaN or undefined. Coverage limit: the coordinate lab's sweep was complete at 390 but hit its time limit at 768 and 1280 (40 and 48 states).
- Drawings looked at: most at 390, and a sample at 768 and 1280. Smallest label 12.15 px. No table or drawing scrolls sideways; no page overflow on a direct load; no console errors.
- Rerun here with matching output: `attention-read.py`, `saved-inflection.py`, `attention-inference.py`, `explicit-attentive-inflection.py`, `attention-calculations.py` (its result file is identical). `attentive-inflection.py` was not retrained and `attention-mechanics.py` was not rerun. The attention-model rows of the results table match `calculated-inputs.json`.
- `ledger-row-proposal.json`: 27 of 27 current raw-byte hashes match.
- The stale receipts and `reading-flow-scientific-dependencies.json` were left alone, as that decision is the user's.

Evidence: session scratchpad `closure/dl16/` (`page-*.out`, `sweep-*.out`, `gap-*.out`).

## Corrections (closure round 2)

2026-12-04. Both blocking defects are corrected. Checked on a production build at 390, 768 and 1280 px with a real 32 px default font, by measurement and by looking at screenshots.

1. **Practice 8 leak.** `AttentionPyramidDrawing` now says "Each such layer halves the number of positions." The three-layer factor of 8 no longer appears before the practice. Practice 8 is unchanged.
2. **Control distance, `attention-fitted-source`.** Token boxes are compact when the page is narrower than 20em, and Reset now sits next to the spelling field. The largest gap over nine words, including eight-letter words and a 16-token output, is 688 px at 390 (limit 844), 685 px at 768 and 600 px at 1280. Reset is at most 540 px from anything it changes.

Minors corrected:
- Seed 3 is violet in the learning curves, so only the suffix rules are gray.
- The value plane says that its numbers name the arrows.
- `recurrent-cells.py` and `additive-seed-one.json` are linked, and both links load.
- The two author-worded sentences are rewritten.
- "MultiheadAttention" and the 0 to 1 scale wording no longer break badly at 390.

Not changed: the printed key "fixtures" in `attention-mechanics.py`. The evidence receipts pin that file's hash, and the receipts were left for the user's decision.

## Closure recheck (round 3)

2026-12-04, independent closure reviewer. Build `dist-review125` on http://localhost:4796, started 16:11:46; every topic source is older. **Verdict: ACCEPT.** Both blocking defects are closed and no regression was found.

1. **Practice 8 leak: closed.** The pyramid drawing says "Each such layer halves the number of positions." A text comparison with the round 1 page shows that the factor of 8 is gone and that nothing else about the practice changed.
2. **Control distance: closed.** `attention-fitted-source`, nine spellings, all three forms, both models, 32 px font: the largest gap is 770 px at 390 (limit 844), 685 px at 768 (limit 1024) and 600 px at 1280 (limit 900). The 770 px case is the "-s form" button with the source "qqqq"; the 688 px in the corrections missed it. Reset is at most 504 px from anything it changes.

**Regressions checked**
- Token boxes: no clipped or overflowing box in the three labs that use them, at any width. Looked at with eight-letter words.
- Reset sits beside the spelling field at 768 and 1280 and under it at 390, and it works.
- Both download links load and match the source files. `explicit-attentive-inflection.py`, run with the linked files, prints the results shown on the page.
- Page at 390, 768 and 1280: no page overflow, no console error, no sideways-scrolling table or drawing, no line or fill over a label. Smallest label 12.15 px.
- The other round 1 minors are fixed as recorded: violet seed 3, the arrow note, both rewritten sentences and the two bad breaks at 390.
- `ledger-row-proposal.json`: 27 of 27 current raw-byte hashes match.

**Minor, does not block**
- The value plane note says "The numbers 1, 2 and 3 name the arrows", but the default drawing shows only 1 and 2. The prose explains why (a very short arrow is not numbered).

Left for the user's decision, as instructed: the stale evidence receipts, their verifier, and the "fixtures" key in `attention-mechanics.py`.

Evidence: session scratchpad `closure/dl16r3/` (`gap.out`, `page-*.out`, `fit-*.png`, `v-*.png`).
