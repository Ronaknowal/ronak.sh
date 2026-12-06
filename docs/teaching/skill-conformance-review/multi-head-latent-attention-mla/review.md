# Multi-Head Latent Attention (MLA) — skill-conformance review

Reviewed: 2026-12-04, source as of commit eca8a984 plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed: `src/learn/data/topics/multi-head-latent-attention-mla.jsx`; `src/learn/components/lesson-labs/LatentAttentionFlowLabs.jsx`, `LatentAttentionFlowFigures.jsx`, `LatentAttentionFactorFigures.jsx` and their CSS; `public/learn-code/` and `public/learn-assets/multi-head-latent-attention-mla/`. Line numbers without a file name refer to the topic file.

Build checked: `dist-review111` on http://localhost:4798, started 2026-12-04 11:53. All topic sources are older. Only the shared `Code.jsx`, `LessonCodeDownloads.jsx` and `FileName.jsx` are newer; they change how code file names wrap.

Ledger: revision 4, content and implementation complete. The only changed hash is the shared `LessonCodeDownloads.jsx`. **No unfinished plan or redesign.**

Classification: **reading-flow rework.** The order of ideas and most prose can stay. The drawings and labs must be redesigned.

## Programme reruns

Python 3.12.8, NumPy 2.4.4, torch 2.6.0+cu124; nothing installed. The page names Python 3.12.14, NumPy 2.3.5, torch 2.14.0+cpu.
- The inline NumPy programme (163), `latent-attention-cache.py`, `mla_sdpa_bridge.py` and `mechanism-calculations.py` all run. The quoted values reproduce, and `mechanism-fixtures.json` is byte-identical.
- `author-calculations.py` runs in 94 s: update 200, 4,118 parameters, test RMSE .024946 and .091934, as printed on the page. Saved files differ only in last digits and version strings. The quoted gradient difference 7.11e-15 (298) is 3.55e-15 here.
- The page shows no output blocks, so nothing is hand-written or re-serialised.

## Material findings

1. [A] **The hand path is drawn upside down** (`LatentAttentionFlowLabs.jsx:172`, `286-(row[1]-min)*unit`). In the Libras data y grows downwards. The drawn row (77) is class 4, "anti-clockwise arc", and appears as a clockwise one. Fix: put small y at the top, name both axes, and say that y is measured from the top. Check every sentence that says which way the path moves. Model inputs and results stay the same.
2. [C] **The hand path is a speck.** Its 32 points span about .07 units on a 0–1 square, so path, forecasts and true point overlap. Dotted leaders then cross the x axis, the axis name and the labels. This drawing is repeated in six labs. Fix: zoom to the path with equal units, add a small inset for the full square, and place labels beside the marks.
3. [C] **Labs repeat drawings and change each other** (`LatentCaseProvider`, `MlaModelProvider`). The score drawing appears 3 times, the positional read 4, the cost bars 5, the hand path 6. 32 of 64 controls change drawings or readouts more than a screen away, up to 141,000 px at 1280 and 248,000 px at 390. Fix: one lab per question with its own state and only the controls it needs; keep worked figures fixed.
4. [C] **Controls too far from their own drawing** (gap over one screen at 1280 and 390). Value-map coefficient: 1,300 px. Rotation labs, angle, inputs and coefficient: 960–1,378. Append/remove record: 910–1,106. "Head to compare": 1,002. Rank lab, inputs and coefficient: 1,040–1,330. Fix: put each control directly under what it changes.
5. [E] **Drawings scroll sideways at every width**: 16 at 1280, 27 at 768, 62 scrolling drawings or tables at 390, up to 1,040 px wide. "This connected drawing can scroll sideways…" appears above many drawings, even ones that fit. At 1280 this hides the score sums, the permission mask and half of the normalized query path. Fix: recompose for the column, stack panels, remove the note.
6. [C] **Wires imply wrong connections** (`LatentAttentionFlowFigures.jsx`):
   - Opening projections: the wire from `c_A` runs through the key map and value map.
   - Key absorption: the query and latent wires join into one line before the dot product.
   - Output write: the arrow leaving × ends at the left margin and never reaches the products.
   - Positional read: the rotary wire crosses the "Scale by 0.5" and permission tables, striking out their first row.
   - Basis change: S enters × on the same line that carries the result out.
   - SDPA: a wire strikes out the head's written values.
   - Rotation and rank planes: label leaders are longer than the vectors and look like vectors.
   Fix: give each wire its own track, with one arrowhead at its real target.
7. [E] **Lines cross labels in almost every drawing**: 87 cases at default, 10 more at slider ends. Examples: `Head 0 key map`, `Computed key`, `Subtract largest legal score`, `Effective query`, `Products for each output row`, `Already turned key pairs`, `det(S) = 1`, `Clipped values`. `Same weights` is printed over `Original linear values`. Fix: route lines around labels and recheck every control value.
8. [D] **Practice answers are on the page, in a lab or in a shown programme** (468–614). Give each task new numbers and a new situation:
   - 1: uses the basis diag(2, 0.5) drawn in §4; the record, query and key-map labs can be set to this case.
   - 2: line 138 gives the reasoning, including why equal widths hide the bug. `mechanism-calculations.py`, shown in full, computes the ratio under `practice`.
   - 3: the same programme computes this payload, and the cost fields accept these values.
   - 4: lines 139–148 and 320 state all three answers.
   - 5: line 341 gives the two shift controls asked for.
   - 6: lines 150–154 work the same ReLU contrast.
   - 7: line 206 prints the same ratio 3.4; the cost fields accept these values.
   - 8: lines 378–382 state both corrections.
   - 9: line 330 states the answer.
   Remove the `practice` block from the programme and from `mechanism-fixtures.json`.
9. [E] **Broken link** (273): "Normalization" points to `batch-layer-instance-group-normalization`, which does not exist. Use `batch-layer-group-rms-normalization`.
10. [B] **Process words reach the learner**: "fixture", "supplied", "stipulated", "retained", "declared", "frozen", "recorded", "Actual…", "original" for a revision (98, 128, 165, 231, 279, 285, 356, 362, 407, 460, 612, 631, drawing labels). `data-provenance.md` opens "Research/write phase… This packet…". Programmes are named `author-calculations.py` and `mechanism-fixtures.json`. Rewrite for learners and rename.
11. [E] **Raw notation**: `c_A`, `c_B`, `U_K`, `U_V`, `W_O`, `z_h`, `d_k`, `d_c`, `R_t`, `L_layers`, `M_r x`, `E C_x Eᵀ`, `exp(m_b−m)` in prose, tables, controls and drawing labels. `K0 row0` runs together. Readouts print `0.000e+0` and `2.220e-16`. Fix: real subscripts, spaces, and "0" below tolerance.
12. [E] **Internal file names** in code headers: `…-example-01.py`, `…-example-05.sh`.
13. [E] **Select options are clipped at 390**: "Head 0, output row 0, input column 0" needs 574 px and has 274. Shorten them or use two selects.
14. [E] "On the left… On the right" (65) and "left branch… right" (100): the §2 panels are stacked at every width. Name the panels instead.

## Diagram and illustration gaps

1. [Material] What one token leaves in the cache under MHA, GQA, MQA and MLA (§1 or §5) — currently a table, plus bars without GQA, although GQA has its own control. Proposed: the same query heads drawn four times above their stored blocks, drawn to size, with MLA's single `c` and rotary key feeding every head's own up-maps.
2. [Material] The whole MLA layer in one picture (end of §4) — currently split into separate examples and first joined in §6, in a 1,020 px drawing that needs the saved model. Proposed: one input splitting into query latent, cached latent and cached rotary key, the two score terms, the read and the output, with the two cached fields outlined.

## Minor findings

1. The `\\` in the display at 431 triggers a KaTeX warning.
2. Data tables and drawing labels stay at 14–15 px while body text doubles.
3. Wide KaTeX displays scroll inside their own box (known shared follow-up).

## Verified clean

- Recomputed: both hand reads, W_O output, rank-3 softmax determinant .024431, payload table and GiB values, work ratio, practice answers.
- `find-jsx-comma-text.mjs` prints nothing; no `[object Object]`, undefined or NaN, including attributes and CSS-generated text; no page overflow at 390, 768 or 1280 with a real 32 px font; no drawing label below 12 px.

Limit: the §6 drawings that appear after the saved model loads were judged from some captures and from source, not one by one.

Evidence: session scratchpad, `review/dl2427/ml/`. No images are kept in this folder.

## Corrections

2026-12-04. Section order and the main section headings are unchanged. The old `LatentAttentionFlow*` and `LatentAttentionFactorFigures` files are replaced by `src/learn/components/lesson-labs/latent-attention-reading-flow/`.

1. **Hand path direction.** Small y is at the top in every drawing of the path, the axes are named, and the text says that y is measured from the top. The path is described as moving up and to the left. Model inputs and results are unchanged.
2. **Hand path size.** The path fills the plot, with equal units on both axes. A small square beside it shows the whole movement. Forecasts are named in a key below the plot.
3. **Labs.** 20 labs replace 30. Each has its own drawing and its own state; no control changes another lab. Worked figures are fixed. The exception is the output map in Section 2, which is drawn once, as a lab that starts at the worked values.
   - Reduced on purpose: the raw position pairs became one starting angle; added records come from a fixed list; the live results tables became fixed tables; the choice "keep both directions" is always shown beside the short version.
   - The per-stage tables of the saved model became 15 coloured strips, and the coefficient table became a colour map. Both still print every number of one row.
4. **Control distance.** Every control is under its own drawing. The largest gap is 794 of 844 px at 390, 602 of 1,024 px at 768 and 602 of 900 px at 1280 (32 px font).
5. **Scrolling.** All drawings are laid out at the measured column width. Tables wrap and then become labelled cards. The scroll notes are gone.
6. **Wires.** Each wire has its own track and ends at its real target. The rotation and rank planes have no leaders.
7. **Labels.** No line, arrowhead or fill touches a label in any swept state (4,770 lab states at 390 px, 2,582 each at 768 px and 1280 px, 32 px font; repeated after the last edits on 2,970 and 1,718 states).
8. **Practices.** All nine are new, and the answers to tasks 1–8 are recomputed by `practice-leak-check.mjs`, which also searches the lesson, the drawings, the programs and the lab ranges. The `practice` block is gone from the program and its results file.
9. **Link.** "Normalization" points to `batch-layer-group-rms-normalization`.
10. **Process words.** Rewritten in the text and drawings. `data-provenance.md` is rewritten for learners. `author-calculations.py` is now `latent-forecast-study.py` and `mechanism-calculations.py` is now `latent-attention-checks.py`; their result files are renamed to match.
11. **Notation.** Real subscripts everywhere. Values below tolerance print as 0.
12. **File names.** Every code block has a descriptive name.
13. **Selects.** Each takes the full row and has short options.
14. **Left and right.** Panels are named instead.

Diagram gaps: Section 5 shows what one token stores in MHA, GQA, MQA and MLA, to one scale. Section 4 ends with the whole layer in one picture. The first is in Section 5 because the position key is not taught before Section 3.

Minors: the equation that triggered the KaTeX warning is split; tables and drawing labels follow the reader's text size; equations are split and sized to the column, so none scrolls.

Programs: all five run here with Python 3.12.8, NumPy 2.4.4 and PyTorch 2.6.0. The output under the short NumPy program is its real output. The study again chose update 200 and printed the same test errors. The study numbers on the page still come from the stated PyTorch 2.14.0 run.

`scripts/check-latent-attention-manuscript.mjs` now checks the rewritten page: it parses every formula, recomputes the main printed values and writes nothing.

## Closure

2026-12-04, round 1. Independent closure reviewer. Build `dist-review131` (started 20:53:40) on http://localhost:4796; every topic source is older.

**Verdict: not yet accepted. Four small defects block.** All 14 material findings, both diagram gaps and the 3 minors of the review are closed, apart from the new wording and state defects below.

### Blocking

1. **Practice 5, solution is wrong.** It says the stored position keys can be repaired by turning them 100 more steps, and that only c depends on what the token had read. Section 3, the whole-layer picture and Section 6 teach that the position key is made from the same input row through its own map. Beyond the first layer it has the same problem as c. Fix: say that the position numbers and the turn can be corrected, but that beyond the first layer neither c nor the position key is exact, because both were made from rows that never read the first document. Change the question ("Which of them can be repaired…") to match.
2. **Section 3, after the commutator.** "One particular input can end at the same place in both orders even when the commutator is not zero" is false for the 2 × 2 maps and turns shown there and in the lab below it. If that commutator is not zero, it moves every non-zero input (both its singular values are equal; checked on 20,000 random cases). Fix: delete the sentence, or say that this can happen only with more than two numbers.
3. **Turn-rate lab, key.** "weight in head 0 0.212" runs two numbers together, in every state. Fix: for example "head 0 weight: 0.212".
4. **Effective-query lab, first view.** The text says "the arrow below", but record A's mark covers the arrowhead at the starting query [1, 0]. Fix: draw the arrow over the marks, or make the marks hollow.

### Minor

- Practice 7: say that only matching and mixing are counted. Reading c also transforms each query and each mixture once, so at exactly 12 numbers it needs slightly more.
- Directions lab: for this path, storing 4 directions gives a smaller change (0.014) than storing 5, 6 or 7 (0.052, 0.070, 0.055). Add one sentence saying that one path need not improve step by step.
- Value-routes drawing, two-panel layout at a 16 px font: the right border of the last cell is cut to half its width.

### Checked

- **Text against the committed version:** read side by side. No source link was lost, and no correct explanation or important caveat. Apart from blocking items 1 and 2, the new claims I checked are right.
- **Labs:** the reduction from 30 to 20 loses nothing needed for learning. Each lab has its own state.
- **Practices:** answers 1–8 recomputed, 9 read. Tasks 4 and 7 can be solved from the lesson. No answer was found in the text, drawings, programs, result files or 2,653 different printed lab states.
- **Lab states:** at a 32 px font, 4,012 states each at 390 and 1280 px and 3,612 at 768 px, plus a shorter pass at 16 px and 1280 px. Sliders with more than 41 steps were sampled at every fourth step, and joint settings were random. No label was crossed, covered, overlapping or outside its drawing. A line placed over a label on purpose was detected.
- **Layout:** no page, drawing, table or equation scrolls at 390, 768 or 1280 px on a direct load; also with all solutions open at 390 px. No clipped option, no word split outside code, no console error. Largest control gap: 794 of 844 px at 390, 602 px at 768 and 1280. I looked at the drawings at 390, 768 and 1280 px; at 768 px only part of them, since the layout matches 1280 px.
- **Hand path:** small y is at the top, the axes are named, and the path moves up and to the left as the text says.
- **Programs:** all five run here (Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0). The shown output and `latent-attention-checks.json` are identical. The study results match the published file to within 0.00001, apart from version strings. The stated PyTorch 2.14.0 run itself cannot be repeated here.
- **Ledger proposal:** all current hashes match. Only entries under `previousRevisions` differ, as expected.

Evidence: session scratchpad, `closure/mla/`.

## Coordinator follow-up (2026-12-04)

All four blocking items are corrected. Practice 5 says that beyond the first layer neither stored field is exact. The false sentence about the commutator is gone: for a 2 × 2 map and a turn, a non-zero commutator is always invertible. The turn-rate key separates its numbers, and the effective-query marks are hollow, so the arrowhead shows. The practice 7 and directions-lab minors are also corrected. Checked on `dist-review133` and `dist-review134` at 390 and 1280 with a 32 px default font: no overlaps, page overflow or page errors.
