# Masked Language Modeling (BERT-style) — skill-conformance review

Reviewed: 2026-12-06, source as of commit eca8a984 plus working tree (topic `src/learn/data/topics/masked-language-modeling.jsx`, `MaskedLanguageFlow.jsx`, `masked-language-flow.css` unchanged since f5f36926). Rendered on http://localhost:4796 (build dist-review147) in Edge with a real 32 px default font (computed html font size 32px) at 1280×900, 390×844 and 768×1024, plus a 1280 pass at the normal 16 px font. Reviewer: independent.
Verdict: material improvements. Repair kind: TARGETED (strong objective/mask/loss separation, context gradients, PLL and joint-vs-marginal depth, honest measured run; defects are wide drawings at large text, one figure whose data contradicts its claim, and two practice leaks).

## Material findings

1. [E] Drawings with rem minimum widths are cut off at desktop with large text, hiding the part the text relies on:
   - Saved-run plots (`.mlm-plot { min-width: 32rem }` = 1,024 px in a 760 px column): updates 200–240 are off-screen in both loss and accuracy plots, so the "reaches 5.297545 at step 160 then rises" and final-versus-unigram statements cannot be seen; the checkpoint table (1,088 px) hides the accuracy columns.
   - Attention-permission matrix (`.mlm-access { min-width: 29rem }` = 928 px): the SEP and PAD columns are off-screen at 1280, 768 and 390 — the PAD column is the one forbidden key the readout points to ("padding key 6 is excluded").
   - At 390 the page itself scrolls sideways by 35 px: the paragraph after the PLL equation (`masked-language-modeling.jsx:139`) overflows the column (traced by hiding elements; `scratchpad/review/b147/tools/ovfhunt.cjs`).
   Evidence: `training-plots-cut-1280.png`, `attention-matrix-cut-1280.png`, `scratchpad/review/b147/mlm/cap/report.json`. Fix: drop the rem min-widths (scale SVGs with the column, text in em with a ≥12 px floor), stack the two plots' legends inside each plot, let the 7×7 matrix use abbreviated column heads at narrow widths, and allow the inline code in `:139` to wrap.

2. [C] Context figure (`ContextFigure`, `MaskedLanguageFlow.jsx:21–28`) — the two inputs "…was flooded" and "…was closed" end in the identical "h₁: contextual features" row (both drawn from `[.3,.7,.2,.5]`), while the section's claim is that the representation of the masked position responds to the changed suffix. The picture shows the opposite of the point. Evidence: `context-identical-h1-1280.png`. Fix: give the two h₁ rows visibly different illustrative values (and mark the cells that change), or draw the difference explicitly ("Δ from suffix"); the "the → predicts next ID bank | suffix cannot enter" line below is a sentence rather than a drawing — draw the causal state as the same token row with arrows only from the left.

3. [D] Practice answers reachable on the page:
   - P1 (212 positions, 12 ineligible, 15%, 80/10/10) — the MaskRateLab's "Eligible positions" slider reaches 200 at 15%, printing exactly 30 selected, 24 mask, 3 random, 3 keep, 170 unselected.
   - P6 (two-blank claim, matching colours) — the JointFigure and §8 `:131–133` give the full answer (.25 product on all four pairs vs .5/0 joint); only the PLL sentence is new.
   - P3 partially: the PAD-at-a-real-position failure is stated in §3 `:61` and selectable in the CorruptionLab ("Random draw: [PAD]").
   Fix: P1 with 340 positions, 24 ineligible and a 30% rate (beyond the slider's 200 eligible); P6 with a three-way case (e.g. agreement of gender across two slots with a 0.7/0.3 skew) so the joint table must be built; P3 swap the aliasing bug for a different data-flow error (labels built after an in-place whole-word mask).

## Diagram and illustration gaps

None material. Object anatomy is drawn: original/corrupted/label rows, expected-count partition, access matrix, three embedding grids summed, encoder block with Q/K/V/A/V grids and residuals, selected-row gather into the tied head, signed gradient bars with the context dependency, dynamic vs fixed corruption views, task heads, joint tables, leave-one-out copies and objective variants.
1. Minor: the tied head (`VocabularyHeadFigure`) states "multiply Eᵀ" in text; drawing the same E grid from the embedding figure transposed beside the selected row would make weight tying visible.

## Minor findings

1. [E] Attention-matrix caption says "Crossed 0 = forbidden", but forbidden cells show "×" with no 0.
2. [C] The loss plot's y axis runs 0–8 nats, so the 5.368 vs 5.403 held-out/unigram difference the text discusses is indistinguishable; zoom the axis (e.g. 5–7) with a stated break or add the difference to the table.
3. [D] Practice 5's word-ID example `[−1, 0, 1, 1, 2, −1]` mirrors the ObjectiveFigure's play/##ing group; acceptable transfer, but a three-piece word would need the learner to work out the count change themselves (the task already asks for it).
4. [B] Further-learning entry contains process language ("The written chapter was inspected"); say what the resource is good for instead.

## Verified clean

- Numbers recomputed (Python -B): 0.15×0.8/0.1/0.1 → .12/.015/.015 and 15/12/1.5/1.5/85; −ln .5, −ln .25, mean 1.039721, /5 = .415888; gradient (0.5−1)/2 = −.25 and figure gradients [−.25,.1,.1,.05]; practice 1 (30/24/3/3/170, 30/212 = 14.15%), 2 (1.0 vs .8), 4 ([.2,−.7,.5], step [−.02,+.07,−.05]); saved run 6.909748 → 5.368065, minimum 5.297545 at 160, unigram 5.402970, 6/166 = 3.61%, top-1 "she" .0278, PLL −101.0411 → pseudo-perplexity 203.966; data counts 6,118/4,894/1,224, 1,012 IDs, 204/51 chunks, 162 unknown.
- Program run offline: `corruption_loss.py` (loss 1.03972077 → 1.01257023 after one SGD step at .1, Torch parity 0.0, ignored-row gradient zero). `tiny_mlm.py`/`library_mlm.py` not rerun (training); their stated results match `scratch-training.json`; neither downloads weights (random `BertConfig`).
- Practice 2, 4, 7 change numbers and context; hints and solutions present for all seven.
- Rendering: no raw TeX/`_`/`^`, no undefined/NaN/Infinity in drawings or lab states (text hits are the words "undefined"/"null" in prose), no console errors; `find-jsx-comma-text.mjs` clean; CSS braces balanced (108/108); 16 px pass styled normally; minimum figure text 22.4 px at 390. Lab sweep at 390 (selects, branch choices, sliders at both ends, checkboxes, buttons) found no overlaps or out-of-box marks.
- Colour: original positions keep their hue across context, corruption, dynamic and objective rows; the replacement `road` keeps its own labelled hue; permission colour is declared as local.

## Corrections

Fixer, 2026-12-06. Files changed: `src/learn/data/topics/masked-language-modeling.jsx`, `src/learn/components/lesson-labs/MaskedLanguageFlow.jsx`, `src/learn/components/lesson-labs/masked-language-flow.css`, `src/learn/data/masked-language-models.js`, `public/learn-code/masked-language-modeling/provenance.md`, `public/learn-code/masked-language-modeling/README.md`. Programmes and `scratch-training.json` unchanged. Verified on build dist-fix-llm2 served at :7110, Edge persistent profile with a real 32 px default font at 390×844, 768×1024 and 1280×900.

### Material findings

1. Wide drawings.
   - Training plots: rem `min-width` removed. `Plot` now measures its column (ResizeObserver) and draws in CSS pixels, with tick text at 0.75 of the body font (never below 12 px), so all updates 0–240 are visible at every width. Each plot has its own legend above it (loss: training, held-out, dashed unigram; accuracy: training, held-out). The loss axis now runs 5–7 nats (stated in the plot title and caption); accuracy is shown in percent, 0–10.
   - Checkpoint table: no min-width. It is a six-column table where it fits (1280 at 32 px) and becomes labelled cards in narrow containers (below 22 em: 390, 768). Accuracy columns are shown as exact counts (“Train correct of 732”, “Held-out correct of 166”), and a new “Held-out − unigram” column gives the gap (+1.506778 at 0 … −0.105425 at 160 … −0.034905 at 240), which also closes minor 2.
   - Attention matrix: no min-width or scroller. The table is `table-layout: fixed` at 100 % width; its column heads show index and name (0 CLS … 6 PAD) and turn vertical in narrow containers, so the SEP and PAD columns are visible at 390, 768 and 1280 (screenshot `fix-attention-matrix-1280.png`).
   - 390 sideways scroll: the cause was the unbreakable compound “tokenizer/position/length-normalization”. That sentence and the other long slash compounds in prose were reworded (“policy for tokenizer, positions and length normalization”, “characters and style”, “logits and labels … Q, K, V and padding”, “fill-and-remask”, …) or given `<wbr />` (source list). A further overflow found in the practice 7 solution (“split/tokenizer/architecture/compute”, 604 px at 390) was reworded too. Page scrollWidth equals the viewport at 390/768/1280.
2. Context figure. h₁ is now computed, not drawn from a fixed array: `contextState` in `masked-language-models.js` applies one attention head with identity projections to made-up 4-number embeddings, h₁ = x₁ + Σⱼ aⱼxⱼ, aⱼ = softmax(x₁·xⱼ/√4), and the caption says so. Results (checked in Python): “flooded” [0.91, −0.26, 0.32, 0.54], “closed” [0.57, 0.06, 0.18, 0.77], drawn difference row [0.34, −0.32, 0.14, −0.23]; embeddings were chosen so the rounded difference equals the difference of the rounded rows. The causal sentence is now a drawing: the same uncorrupted four-token row with arcs into position 1 only from positions 0 and 1 and drawn × marks at positions 2 and 3, with a note that the output predicts the next ID, was. Section 1 prose now names `bank` → `was` to match.
3. Practice leaks.
   - P1: 8 sequences × 112 = 896 positions, 52 ineligible, 30 % rate: 844 eligible, 253.2 selected, 202.56 / 25.32 / 25.32, 590.8 unselected, 253.2/896 ≈ 28.26 %. Every printed MaskRateLab value contains the factor 211 here, which no slider combination (eligible ≤ 200, integer rate) can produce. `practice-leak-check.mjs` sweeps all 201 × 101 lab states: the only hit is the count “28.26 selected” at eligible 157 with rate 18 % (and 28.26 unselected at 82 %), a coincidental number with a different meaning from the practice's percentage.
   - P3: new data-flow bug (in-place whole-word corruption, then `labels = ids.copy()`): per branch the labels become the MASK ID, the random replacement, or the original by accident, so every target is solvable by copying the input; audit `labels[selected] == ids[selected]`. Nothing on the page or in any lab state shows this; the only body hit for “ids.copy” is the correct copy in `corruption_loss.py`, which is the repair the body already teaches.
   - P6: French gender agreement with a 70/30 skew. Product table 0.49/0.21/0.21/0.09 (0.42 on disagreeing pairs) vs joint 0.7/0/0/0.3; log 0.09 = −2.408 vs log 0.3 = −1.204; a perfect model's PLL is 0 for both agreeing pairs (the frequency disappears) and −∞ for disagreeing pairs. None of these values appears outside the practice section.
   - P5 (minor 3) now uses a three-piece word: word IDs [−1, 0, 0, 1, 2, 2, 2, −1], word rate 0.125 (unreachable on the integer slider): expected pieces 0.75 under both schemes, P(no target) 0.875³ ≈ 0.6699 vs 0.875⁶ ≈ 0.4488, variance 1.53125 vs 0.65625. Recomputed in Python.

### Diagram gap 1

The tied head now draws Eᵀ [d,V] as a grid with one coloured column per word (bank, road, river, shop) between the transformed row [1,d] and the scores row [1,V], then softmax to the bars.

### Minor findings

1. Caption now reads “Blue 1 = permitted key; × = forbidden key.”
2. Closed by the zoomed loss axis and the held-out − unigram table column (see 1).
3. Closed by the new P5 (see 3).
4. Hugging Face entry rewritten for learners (what it covers, that its pretrained route downloads a checkpoint, and how to read its “perplexity”).

### Other changes found while checking

- SelectedLossLab control distance at 390 (pre-existing; slider-to-bar gap 1,039 px, Reset 1,487 px): each slider and its “Score target” checkbox now sit under their own distribution, and the mean block (equation, the divide-by-five sentence as the live readout, Reset) sits between the two distributions in a single column; side by side at wide containers it moves below both. All controls on the page now pass the one control-distance rule at 390, 768 and 1280 (`ctrlgap.cjs`).
- CorruptionLab select: “4: flooded” was clipped inside the select (157 px text in 143 px); the select now has a minimum width. `selects2.cjs`: no clipped options at any width.
- Learner text: “the three supplied programs”, “supplied sentences”, “The supplied pseudo_log_likelihood” (now “in tiny_mlm.py”), “fixture” and “the new corruption” reworded. `provenance.md` and `README.md` rewritten for learners (no “supplied programs, bound to these bytes”, “native evidence”, “deliberately”); the README now states the actual package versions of both runs (PyTorch 2.14.0, Transformers 5.17.0, NumPy 2.3.5 scratch / 2.5.3 library, from the result JSONs).
- Removed on purpose: none of the explanations. The P1/P3/P5/P6 setups were replaced as listed; the old P3 points (aliasing, attention from corrupted IDs) remain taught in §3. The P5 caveat that independent piece sampling permits partial words was kept in the new solution.

### Checks on the final build

- Page overflow 0 at 390/768/1280 (32 px); smallest figure text 14.7 px (context tokens at 390); no console errors (`fix-results.json`).
- `textclip.cjs`: no clipped text (its only reports are the visually hidden table head in card mode and the hidden “Update” card label in table mode, both intentional screen-reader text).
- `labelcheck.cjs` 390 and 1280, `labelcheck-fill.cjs` 390: 0 issues over every lab state it drives.
- Rendered-text scan: no “supplied/new/witness/retained/accepted/fixture”; remaining “original/earlier/unchanged/preserved/undefined/null” are subject uses; no raw TeX outside KaTeX annotations. `find-jsx-comma-text.mjs` clean; no control bytes; CSS braces balanced.
- Screenshots: `fix-context-390.png`, `fix-attention-matrix-1280.png`, `fix-training-1280.png`.

## Closure (round 1, 2026-12-06)

Independent closure reviewer. Build dist-review154 on http://localhost:4798 (build start 02:39:24); all six topic sources are older (latest MaskedLanguageFlow.jsx 02:23:28). Edge persistent profiles with a real 32 px default font at 390×844, 768×1024, 1280×900, plus 1280 at 16 px. Scripts and evidence: `scratchpad/closure/mlm154/` (sweep.cjs, lossgap.cjs, table.cjs, leak.mjs, sweep-*.json, shots/).

Verdict: **two blocking defects**, everything else closed.

### Blocking

1. SelectedLossLab control distance at 390 (32 px). Gap from the "Score target 2" checkbox to the mean equation (`.mlm-loss-equation`, the lab's main readout) is 852 px in the default state, 887 px with target 2 unchecked and 940 px with both unchecked; limit 844. (P(original road) slider: 756–844.) The equation sits at the top of the mean block, above the readout, so dist 2's controls are far from it. Fix: e.g. put each distribution's slider and checkbox above its bars, or move the equation to the bottom of the mean block, then re-measure every state. Evidence `lossgap.cjs` output, `shots/loss-bothoff-390.png`.
2. Checkpoint table at 1280 with 32 px font (table mode, `table-layout: fixed`): numeric text overflows its cells. Measured text vs cell (px): `6.916108` 206–321 in 193–316, `−0.044812` 458–588 in 445–569, and the same for every −0.0… row; right-aligned columns no longer line up (negative gaps stick 19 px into the next column) and adjacent numbers are only ~11 px apart. Fix: switch to the card layout at this container width (the 760 px column is ~30 em at 24.96 px), or let the table size columns to content; re-check with `table.cjs` (no text outside its cell). 16 px at 1280 and the cards at 768/390 are fine.

### Verified closed

- Training plots: drawn to the column at all widths, updates 0–240 visible, loss axis 5–7 with all values in range (max 6.916), accuracy 0–10 % (max 9.04 %); titles and caption match the data; legends per plot. Table counts recomputed from scratch-training.json: train 2/18/40/39/38/34/43 of 732, held-out 0/15/12/11/12/10/6 of 166; held-out − unigram +1.506778 … −0.105425 (160) … −0.034905 (240), all exact.
- Attention matrix: SEP and PAD visible at 390 (vertical heads), 768 and 1280; caption fixed. No sideways scroll anywhere: direct-load page overflow 0 at all widths; only KaTeX/pre scrollers (known follow-up).
- Context figure: recomputed contextState in Python: flooded [0.9088, −0.2614, 0.3189, 0.5399] → [0.91, −0.26, 0.32, 0.54]; closed [0.5668, 0.0631, 0.1832, 0.7702] → [0.57, 0.06, 0.18, 0.77]; difference [0.342, −0.3245, 0.1357, −0.2303] → [0.34, −0.32, 0.14, −0.23], equal to the difference of the rounded rows. Caption states the toy formula honestly. New causal arcs drawing (arcs only from 0 and 1, × at 2 and 3) and §1 prose (`bank` predicts `was`, cannot use `flooded`) agree.
- Practices recomputed: P1 844/253.2/202.56/25.32/25.32/590.8, 28.26 %; P3 branch analysis correct; P5 0.75 both, 0.875³ = 0.6699, 0.875⁶ = 0.4488, variances 1.53125 / 0.65625; P6 0.49/0.21/0.21/0.09, 0.42, ln 0.09 = −2.408, ln 0.3 = −1.204, ln 0.7 = −0.357, PLL 0 / −∞. Leak check (body text, captions, aria labels at 390/1280, programmes, README, provenance, JSON; every MaskRateLab state 201×101 and every SelectedLossLab state 99×99×3 checkbox combos): no distinctive answer is reachable. The only hits are generic short decimals (0.09, 0.21, 0.75 …) and the "28.26 selected" count at eligible 157 / rate 18 % — accepted as a coincidence: it is a count, not the practice's percentage, and reveals nothing about 896/844/30 %.
- Tied head draws Eᵀ [d,V] with one coloured column per word, product and scores row; readable at 390–1280.
- Loss lab order (each slider under its distribution, mean block with Reset between) reads clearly; maths correct (−ln .5 + −ln .25 = 2.079442, /2 = 1.039721, /5 = 0.415888).
- README/provenance: learner wording, versions match result JSONs (scratch torch 2.14.0+cpu / NumPy 2.3.5; library-training.json transformers 5.17.0, torch 2.14.0+cpu, NumPy 2.5.3); excerpt SHA-256 matches.
- Fonts: smallest drawing text 14.7 px (390), 21.2 px (1280); no console errors; no mid-word splits (only at hyphens); no labels outside drawings; CSS braces 147/147; no rem min-widths; `find-jsx-comma-text.mjs` clean; 16 px pass styled.
- `git diff` against HEAD: no correct content lost (old P1/P3/P5/P6 setups replaced as recorded; old readout sentence folded into the equation).
- ledger-row-proposal.json: all `content.files` hashes match the current bytes; the 16 mismatches are the historical `implementation.reviewedFiles` entries (and shared Code.jsx), which record the earlier reviewed state.

### Minor

1. At 390 (32 px) every `Bars` track is ~32 px wide (loss lab, tied head, top-5 predictions), so bar lengths barely differ; numbers are printed. Pre-existing grid `minmax(3rem,6rem) minmax(1rem,1fr) minmax(3.5rem,auto)`.
2. Checkboxes stay ~10 px at 32 px font and sit above-left of their "Score target" labels.
3. Remaining process words: EmbeddingFigure caption "Supplied 4×4 values"; PseudoLikelihoodFigure caption "the native program records".
4. DynamicMaskLab at 390: the nearest changed visit row is 863 px above the seed slider (the unchanged fixed-evaluation row sits between); passes the figure-level rule, readout 386 px.
5. `masked-language-models.js`: `embeddingSum =ILLUSTRATIVE…` missing space.

## Corrections (closure round 1)

Small-fix agent, 2026-12-06. Build dist-fix-llm2 on port 7121; Edge with a real 32 px default font (and 16 px at 1280). Evidence: `scratchpad/fix-llm2r1/` (lossgap*.txt, sweep-*.txt, table-visible.cjs, shots/).

1. SelectedLossLab control distance. Distribution 2 now mirrors distribution 1 around the mean block. Stacked (all widths at 32 px): position 1 = title, bars, contribution, slider + checkbox; mean block = label, equation, Reset loss, readout; position 3 = title, slider + checkbox, contribution, bars. Two-column layout (16 px): both distributions read title, bars, contribution, controls (flex order), mean block below. Re-measured with lossgap.cjs in all four states (default, target 2 off, both off, both probabilities .01), counting each control against everything it changes: worst gap 771 px at 390 (Reset to position-1 bars; limit 844), 598 at 768, 521 at 1280. "Score target 2" to the equation is now 665–714 px at 390 (was 852–940). Full-page sweep at 390/768/1280 (32 px) and 1280 (16 px): no console errors, no page overflow; the only over-limit gaps are the far rows of the Trace and DynamicMask labs, unchanged and already accepted under the figure-level rule.
2. Checkpoint table: the card layout's container breakpoint moved from 22em to 32em, so the 760 px column at 32 px (30.4 em) now uses cards and 16 px at 1280 (61 em) keeps the table. table.cjs (visible text only; the original also counts the clipped header and "Update " labels): no text outside its cell at 390/768/1280 (32 px) and 1280 (16 px); minimum gap between numbers is 135 px (cards, 1280/32) and 25 px (table, 1280/16).
3. Minors: EmbeddingFigure caption now reads "Small made-up 4×4 values…". PseudoLikelihoodFigure caption now reads "…the program tiny_mlm.py scores a 19-position example, given just below." Fixed the missing space in `embeddingSum = ILLUSTRATIVE…`. The loss-lab checkboxes are 1em square (≈25 px at 32 px), centred on their labels and no longer stretched by the shared 2.25rem min-height.

No practice, programme or numerical content changed. ledger-row-proposal.json `content.files` hashes refreshed (MaskedLanguageFlow.jsx, masked-language-flow.css, masked-language-models.js).

## Closure recheck (round 2, 2026-12-06)

Independent closure reviewer. Build dist-review157 on http://localhost:4797 (build start 05:35:30); all topic sources are older (latest masked-language-flow.css 05:27:16). Edge persistent profiles with a real 32 px default font at 390×844, 768×1024, 1280×900, plus 1280 at 16 px. Script and evidence: `scratchpad/closure/mlm157/` (check.cjs, out-*.json, shots/). Scope: the round-1 closure items, the round-1 corrections, and regressions.

Verdict: **ACCEPT**.

- SelectedLossLab: visual order at every 32 px width is title 1, bars 1, contribution 1, slider + checkbox 1, mean label, equation, Reset loss, readout, title 3, slider + checkbox 2, contribution 2, bars 2 (mirrored), in all six states (default, target 2 off, target 1 off, both off, both 0.01, both 0.99). At 16 px/1280 both distributions sit side by side (title, bars, contribution, controls) with the mean block below. Gaps from each control to everything it changes: worst 771 px at 390 (Reset → position-1 bars, default state; limit 844), 598 at 768, 521 at 1280, 261 at 1280/16. "Score target 2" → equation 665–718 px at 390. Maths unchanged (2.079442 ÷ 2 = 1.039721; /5 = 0.415888); empty state reads "No selected targets · mean undefined".
- Checkpoint table: cards at 390, 768 and 1280 with 32 px (header visually hidden, card labels shown); a real six-column table at 1280/16. Visible-text-only check: no text outside its cell in any mode; minimum horizontal gap between numbers 135 px (cards, 1280/32), 25 px (table, 1280/16); no sideways scroll. Values match round 1. Looked at both screenshots.
- Minors: EmbeddingFigure caption "Small made-up 4×4 values…", PseudoLikelihoodFigure caption "…the program tiny_mlm.py scores a 19-position example, given just below." `embeddingSum = ILLUSTRATIVE…` has its space. Loss-lab checkboxes are 1em (32×32 at 32 px, 16×16 at 16 px), vertically centred on their label text (offset 0.0 px), 14 px from the text.
- Trace (CorruptionLab) and DynamicMaskLab far rows: under the one control-distance rule (gap to the nearest edge of the drawing/readout changed), every control is within limit: Trace figure ≤ 420 px, readout ≤ 342 px at 390; DynamicMask figure ≤ 470 px, readout ≤ 386 px at 390, unchanged across seed 1/50 × rate 0/100 and after five "Next three visits". Individual far visit rows (863–1233 px at 390) are inside a tall drawing whose near edge sits by the controls, which the rule explicitly allows; this matches round-1 minor 4. Trace's nearest changed row is in any case ≤ 784 px.
- Regressions: direct-load and post-scroll page overflow 0 at all four passes; no console errors; CSS braces 155/155; `find-jsx-comma-text.mjs` clean; no process words in rendered text except "the original padding mask supplied by the collator" in a code comment (plain technical meaning, not a defect).
- ledger-row-proposal.json: all 11 `content.files` SHA-256 hashes match the current bytes; mismatches are only in the historical `reviewedFiles`/`previousRevisions` entries, as recorded in round 1.

Remaining (minor, not blocking): round-1 minor 1 (narrow `Bars` tracks at 390/32 px) is unchanged and still only a minor.
