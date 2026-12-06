# Transformer Block Architecture — skill-conformance review

Reviewed: 2026-12-04, source as of commit eca8a984 plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed: `src/learn/data/topics/transformer-block-architecture.jsx`; `src/learn/components/lesson-labs/TransformerBlockLabs.jsx`, `TransformerBlockFlowFigures.jsx` and their CSS; `public/learn-code/transformer-block-architecture/`. Line numbers without a file name refer to the topic file.

Build checked: `dist-review111` on http://localhost:4798, started 2026-12-04 11:53. Every source is older, so the page was judged as current source.

Ledger: revision 4, content and implementation complete; every recorded file hash matches. **No unfinished plan or redesign.** The last paragraphs of `reading-flow-revision.md` still call for shared integration, but the ledger records it as done.

Classification: **reading-flow rework of §§2–6.** The section order and the prose are sound and can stay. The figures and labs in those sections are long stacks of separate number tables that must be redrawn, not adjusted.

## Programme reruns

Python 3.12.8, NumPy 2.4.4, torch 2.6.0+cu124, scikit-learn 1.7.2; nothing installed. The page names torch 2.14.0 CPU.
- The three inline programmes (lines 149, 244, 348) run, and the quoted values reproduce.
- Line 151 says "the expected printed lines are" two lines. The programme prints four; the two `{'pre_norm': …, 'gradient_and_update_checks': 'passed'}` lines are missing.
- `author-calculations.py` runs in 208 s. Every test-correct count reproduces. One fit differs slightly: post-norm seed 102 selects epoch 171, macro F1 .8523 (page: 170, .8520). Do not change the table; state its environment beside it.
- There is no separate output block, so nothing is hand-written or re-serialised.

## Material findings

1. [C] **Labs are stacks of arrays instead of drawings.** `BlockNormalizationLab`, `BlockEpsilonLab`, `BlockFeedforwardLab`, `BlockGateLab` and `BlockTraceLab` show 6–12 separate tables, one or two screens apart from their sliders. `BlockMovementLab`'s last part (`MovementInspection`, `TransformerBlockLabs.jsx:194`) prints 1,245 labelled cells and is 13,616 px tall at 1280 and 26,843 px at 390. Fix: one compact drawing per lab that fits the column, with the changing numbers on it. For the movement model, show a heat strip per stage or a few chosen features.
2. [C] **Controls are too far from what they change**, at 390 and at 1280:
   - Wiring λ: 1002 / 1061 px.
   - Normalisation: 2593–2775 / 2157–2375 px. Epsilon: 1376–2531 / 1104–2015 px.
   - Feed-forward: 1198–3152 / 1006–2672 px. Gate: 1078–3228 / 966–3028 px.
   - Full trace: 1963–3334 / 2082–3217 px.
   - Movement point x and y, time tag, reverse coordinates: 1828–2005 / 941–1083 px.
   - Costs (390 only): 853 px.
   Fix with finding 1.
3. [E] **Drawings and tables scroll sideways at every width**: 118 scrollers at 390, 99 at 768, 72 at 1280 (including equations). `.block-drawing-scroll` is 760 px, `.block-array-scroll` up to 1194 px, the copy arrays 2955 and 3641 px, the padding validity row 6699 px. At 1280 the fourth feature of every four-feature array is cut off. Line 24 tells learners to scroll. Fix: shorter headers, narrower cells, wrapped or stacked rows; remove the instruction.
4. [D] **Practice answers are on the page** (lines 403–531). Give each task a new situation the body does not settle:
   - Practice 1: the last two questions (which output survives an offset; RMS 1 but length 2) are answered in §3 (lines 71, 75).
   - Practice 2: the last question is answered at line 96 and by `BlockLocalityLab`.
   - Practice 3: §7 "identically uninformative" (lines 231–246) states the whole diagnosis and the replacement.
   - Practice 4: line 216 states the permutation result and that a mask in the first block only is not enough.
   - Practice 6: §8 (line 328) already says to score the repeated symbols separately, and self-attention §8 gives the result.
   - Practice 7: §7 (line 291) and its drawing use the same case, eight equal additions, and print 64 and 8.
   - Practice 8: the §8 table, drawing and line 336 say that the parallel FFN does not read this block's attention update.
5. [C] **The overview drawing misleads** (`BlockCommunicationDrawing`, `TransformerBlockFlowFigures.jsx:74`). The line labelled "saved first contextual row Z" runs from Z back through the numbers of X and leaves from X's left edge, so it reads as a saved X. Fix: route it clear of X, visibly from Z to the plus.
6. [E] **Other lines crossing labels**: the dashed reference line through `0`, `2`, `1.97`–`2.03` in `BlockNormalizerDrawing` (102), worse at slider ends; an arrow through `2/45 rows × 6/24 features` in `BlockMovementArchitectureDrawing` (152); route lines touching `X + update` and `Norm₂ in branch` in `BlockPlacementDrawing` (87).
7. [E] **Words split mid-word**: `clas s 1` and `feat ure 10` in every probability and feature grid (`BlockFeatureRow`, `TransformerBlockFlowFigures.jsx:19`), with 13 px values under 25 px labels.
8. [E] **Raw notation and code names**: `H_attn`, `d_h`, `W_up`, `W_down`, `b_up`, `W_gate`, `J_F`, `N_out(F(N_in(x)))` in prose and drawing labels; `e_A`, `e_PAD`; `attentionInput`, `ffnInput`, `ffnUpdate` as figure titles; `attentionEntries`, `cacheEntries`, `hiddenEntries`, `maps`, `pairs` as table rows (`TransformerBlockLabs.jsx:243`); `RELU`; `2.220e-11`; "eight times ln10". Fix: real subscripts and plain names.
9. [B] **Process words reach the learner.** "supplied", "declared", "fixture", "retained", "recorded", "executed", "the installed reference API" (14, 24, 26, 39, 44, 49, 115, 125, 151, 161, 163, 165, 170, 187, 191, 193, 199, 222, 242, 274, 278, 280, 539), and in labs "Both retained seed-101 models", "from the retained model", "selects evidence". `data-provenance.md`, linked at 222, is an authoring note ("pending teaching/verification inputs", "preceding topic-owned packet") with joined words ("a24-to-15", "t0…44"). Rewrite it and rename `author-calculations.py`.
10. [E] **Internal file names** `transformer-block-architecture-example-01.py` to `-03.py`, and locale-dependent numbers (`31,52,384`, `1,61,06,12,736`; `toLocaleString()` at `TransformerBlockLabs.jsx:242-243`).

## Diagram and illustration gaps

1. [Material] The Transformer block itself (§2) — currently columns of numbers with side rails; normalisation, attention, the FFN and the additions are not drawn as parts. Proposed: the canonical pre-norm and post-norm blocks, top to bottom, with Norm, Attention and FFN boxes, ⊕ merges and the saved route, stacked on narrow screens; the numbers come after.
2. [Material] ReLU, GELU and SiLU (§4, line 102) — currently one row of four numbers. Proposed: the three curves on one plot, labelled at the line, with a marker at the chosen response.

## Minor findings

1. Line 291 says "left population" and "right picture"; they stack on narrow screens.
2. Plots use legends instead of labels on the lines (evidence, gradient and cost plots).
3. The practice table and `BlockEvidenceFigure` both list the same six fits.
4. "maximum logit change 0.000001" shows at the unedited state; print 0 below rounding level.
5. Missing spaces: "training,50 validation" (191).
6. Wide KaTeX displays scroll inside their own box (known shared follow-up).

## Verified clean

- Recomputed: both wirings, every normalisation, FFN and gate value, the Jacobian probe, parameter and cost counts, loss floors and practice answers.
- Links and downloads resolve; `find-jsx-comma-text.mjs` prints nothing; no console errors; no page-level overflow at 390, 768 or 1280 with a real 32 px default font; no drawing label below 12 px.

Evidence: measurements and captures are in the session scratchpad, `review/dl2023/tb/`. No images are kept in this folder.

## Corrections

Fixer pass, 2026-12-04. The section order is kept. Every drawing and lab was redrawn, not only §§2–6, because they shared one 760 px canvas.

Files: the topic entry; `TransformerBlockShared.jsx` (new: drawing, plot and table primitives), `TransformerBlockFlowFigures.jsx`, `TransformerBlockLabs.jsx`, `TransformerBlockMovementLabs.jsx` (new) and `transformer-block-labs.css`; `public/learn-code/transformer-block-architecture/`; `practice-leak-check.py` in this folder.

### Material findings

1. **Labs as stacks of arrays: fixed.** Each lab is one drawing, its controls, then one live sentence.
   - The FFN and gate labs are matrices with weight and product in each cell.
   - The normalisation lab draws the features as bars from the reference value.
   - The old trace lab is now two labs: how one position reads both positions, and one position's row at every stage of the block.
   - The six movement labs are now four: move a point or its time tag; reverse locations or whole records; padding; and colour strips of point 23's features.
2. **Control distance: fixed.** 47 controls, each measured against everything it changes: none reaches one screen at 390, 768 or 1280 (32 px font).
3. **Sideways scrolling: fixed for drawings, arrays and tables.** Drawings rearrange for the column; tables wrap, then become cards. Only code blocks scroll at 768 and 1280; at 390, wide equations also do (shared follow-up). Displays with several formulas now use one line each.
4. **Practice answers: fixed.** Practices 1–4 and 6–8 have new situations; 5 is kept. `practice-leak-check.py` recomputes the numbers and finds no answer or setup in the body, drawings, programme or data notes.
5. **Overview drawing: fixed.** Two positions side by side; each saved row runs outside its own column to its own ⊕.
6. **Lines crossing labels: fixed.** See the sweep below.
7. **Words split mid-word: fixed.** The feature grids are gone; class probabilities are bars.
8. **Raw notation and code names: fixed.** Typeset subscripts in prose; plain names in drawings and tables.
9. **Process words: fixed.** Prose, labs, programme comments and `data-provenance.md` are rewritten. `author-calculations.py` is now `movement_study.py`, `author-results.json` is `study-results.json` and `block-models.json` is `movement-models.json`.
10. **File names and number formats: fixed.** `transformer_block.py`, `layernorm_gradient.py`, `rmsnorm_swiglu.py`; digit groups no longer depend on the locale.

### Diagram gaps

1. **The Transformer block: drawn** at the start of §2, pre-norm beside post-norm, with Norm, Attention, FFN, ⊕ and the saved route. The next lab repeats the drawing with numbers.
2. **ReLU, GELU and SiLU: drawn** as three labelled curves with the chosen response marked on each.

### Programmes

- The three inline programmes are unchanged and now show their real output (Python 3.12.8, PyTorch 2.6.0, CPU), including the two lines that line 151 left out.
- `movement_study.py` differs from the old programme in comments, names and output file names. It was run here in full: same structure, same split, identical worked examples, and the same correct counts for all six fits. Post-norm seed 102 keeps epoch 171 here, not 170.
- `study-results.json` is the published result file with one key renamed (`fixtures` to `worked_examples`). The table is unchanged and states both environments.

### Minor findings

1 fixed (charts are named by what they show). 2 fixed (labels at the lines). 3 fixed (the lab no longer lists the fits). 4 fixed (prints 0). 5 fixed. 6 is the shared equation follow-up.

### Verification

Production build `dist-fix-dl21`, port 7078, Edge with a 32 px default font at 390, 768 and 1280, and a 16 px font at 1280.

- Sweep of 2,451 lab states per setting (every choice with every slider; long sliders sampled): no label is crossed, covered, overlapped or outside its drawing. No literal `undefined`, `NaN` or `null`, no console error, no page overflow.
- Smallest drawing label at 390: 13.5 px. No clipped text.
- One CSS rule was added after that build: the width of the fit selector. It was checked in a bundle of this topic alone: every option fits.
- `find-jsx-comma-text.mjs` prints nothing.

Evidence is in the session scratchpad, `fix-dl21/`.

### For the reviewer

- The normalisation lab's offset range is now ±6 and its multiplier −1 to 2; the activation lab covers −4 to 2; the movement sliders cover .2 to .8. This keeps the marks readable on a fixed scale.
- `scripts/generate-transformer-block-lesson.mjs` and `verify-transformer-block-reading-flow.*` are historical. They describe the old page and would overwrite or reject the new one.

## Closure (round 1)

2026-12-04, independent reviewer. Server 4795, `dist-review124`, build started 15:54:29. All 16 recorded sources are older, and the served public files match the repository.

**Verdict: not accepted. One blocking defect.**

### Blocking

1. **The hand path is drawn upside down** (`MovementCanvas`, `TransformerBlockMovementLabs.jsx`; used by the move-a-point, reorder and padding labs). The data's y grows downwards, but the drawing puts large y at the top. Checked on the raw rows: with y upwards, all 24 "anti-clockwise arc" rows turn clockwise and all 24 "clockwise arc" rows turn anticlockwise. Row 77 appears as a valley drawn from right to left, which is clockwise, while the text calls it an anticlockwise arc. Required fix:
   - Put small y at the top: the y scale, its tick (now `0.8` at the top), the path, the rings and the padding cross.
   - Say on the drawing or beside it that y is measured from the top, so that "Its y" moves a point down when it grows. Add the same sentence to `data-provenance.md`.
   - These sentences depend on the direction and become correct once the drawing is flipped. Do not change their class names: topic line 222 ("anticlockwise arc") and line 228, item 1 (both models predict "clockwise arc" after the locations are reversed).
   - No other drawing in this topic shows the path. Model inputs and stored results stay as they are.
   - After the fix, check the labels of these three labs again and update the ledger hashes.

### Findings from the review

Material findings 1–10, both diagram gaps and minors 1–5 are closed. Minor 6 is the shared equation follow-up.

### Checked

- **Labs:** 4,191 states at each of 390, 768 and 1280 with a real 32 px default font. Every step of every slider ran with every choice, the other sliders at their defaults, plus random joint states. No label is crossed, covered, overlapped or outside its drawing. No literal `undefined` or `NaN`, and no console error. Joint slider positions are sampled, not exhaustive.
- **Narrowed ranges:** each lab still reaches what its text describes: adding 5, multipliers 0 and −1, a response moved through zero, and x → 1 − x for point 23 (classes 2 and 11).
- **Movement claims reproduce in the labs:** 4.885 and 5.746; no change for whole records; 1.923 and 2.424 with five padding records read and averaged.
- **Control gaps:** largest 513 px at 390 and 498 px at 768 and 1280. The fit selector fits in the full build.
- **Layout on a direct load:** no page overflow. Only code blocks scroll at 768 and 1280; wide equations also scroll at 390 (shared follow-up). Smallest drawing label 13.5 px. All drawings were looked at in screenshots at the three widths.
- **Practices:** all eight answers recomputed or worked through and correct. No answer or setup was found in the body, drawings, labs, programmes or data notes.
- **Programmes:** the three inline programmes print exactly the shown output. `movement_study.py` was rerun in full: the same test counts for all six fits, and epoch 171 for post-norm seed 102, as the page says.
- **Renamed files:** every download link resolves, and the programme writes the file names the page gives.
- **Ledger proposal:** all 16 `content.files` hashes match the raw bytes.

### Minor

1. At 390 px with a 32 px font, a few long words still break inside the word, among them "classification", "hardware" and `TransformerEncoderLayer`. The first two are in slash compounds; a `<wbr>` after each slash would help.

Evidence: session scratchpad, `closure/dl21/`.

## Coordinator follow-up (2026-12-04)

The one blocking defect is fixed: `MovementCanvas` puts small y at the top and names both axes, and the lesson and `data-provenance.md` say y is measured from the top. Checked on `dist-review126` at 390, 768 and 1280 with a 32 px default font: the class 4 path turns anticlockwise in the move-a-point, reorder and padding labs, with no overlapping labels and no page errors.
