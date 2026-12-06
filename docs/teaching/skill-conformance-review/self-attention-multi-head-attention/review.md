# Self-Attention & Multi-Head Attention — skill-conformance review

Reviewed: 2026-12-04, source as of commit eca8a984 plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed: `src/learn/data/topics/self-attention-multi-head-attention.jsx`; `src/learn/components/lesson-labs/SelfAttentionLabs.jsx`, `SelfAttentionFlowFigures.jsx` and their CSS; `public/learn-code/self-attention-multi-head-attention/`. Line numbers without a file name refer to the topic file.

Build checked: `dist-review111` on http://localhost:4798, started 2026-12-04 11:53. The topic, lab and shared files are all older (latest shared edit 2026-11-27), so the page was judged as current source.

Ledger: revision 4, content and implementation complete; every recorded file hash matches. **No unfinished plan or redesign** in the ledger or in `docs/teaching/deep-learning-beginner/self-attention-multi-head-attention/`.

Classification: **targeted fixes, not a reading-flow rework.** The order (roles, compare, scale, normalise, mix, mask, heads, code, real model) is sound and each picture comes before its walk-through.

## Programme reruns

Python 3.12.8, NumPy 2.4.4, torch 2.6.0+cu124, scikit-learn 1.7.2; nothing installed. The page names Python 3.12.14, NumPy 2.3.5, torch 2.14.0, scikit-learn 1.9.1.
- Both inline programmes (lines 237, 249) run. The quoted results reproduce: shapes, 5.55e-17, `True`, `True`, `[[[[1., 1.]]]]`.
- `author-calculations.py` runs in 72 s. All 12 fits reproduce the page table exactly; only version strings differ in `author-results.json`.
- `additional-calculations.py` runs (floats differ by at most 1.9e-6).
- No shown output is hand-written or re-serialised.

## Material findings

1. [D] **Practice answers are on the page or in a lab** (lines 541–709). Give each task new numbers and a new situation, then recompute its hint and solution:
   - Practice 1: `SelfAttentionSensitivityLab` opens on raw gap 2, width 2, and prints 0.80443, the answer. Its second part ("change the value, the weights stay") is the message lab's readout.
   - Practice 5: §8 (line 457) already says that [.9,.1] and [.1,.9] have equal entropy but favour opposite donors.
   - Practice 6: the §7 gradient drawing (line 387) uses the same values 0 and 4, weights .25/.75 and derivative 1, and prints 3, .25, .75, −.75 and .75.
   - Practice 7: §9 (line 517) uses the same scores and values and prints 31/7.
   - Practice 8: §8 (line 489) says the query at SEP predicts the first copied symbol, and works the same entropy floor.
   - `additional-calculations.py` and `additional-fixtures.json` (served publicly) store the answers to practices 1, 4, 5, 7 and 8. Remove the practice cases.
2. [E] **Drawings and tables scroll sideways.** At 390 almost every drawing is a 600 px strip in a 350 px column, so half of each picture is hidden: projection, matching, normalisation, causal arrows, heads, both curves, gradient, storage and blocks. Tables and matrices also scroll. Still scrolling at 768 and 1280: the padding matrices (768 px) and the copy strip (2643 px). The trajectory weight strips are 2211 and 3766 px. Fix: recompose each drawing for a narrow column, wrap the copy strip into rows, and stack the tables.
3. [E] **Lines cross labels** (`SelfAttentionFlowFigures.jsx`, at every width):
   - `AttentionLegalDrawing` (169): `weight 0.33`, `weight 0.67`, `blocked: 0`, `×`. Both places it is used.
   - `AttentionBackwardDrawing` (246): `value derivative 0.25`, `value derivative 0.75`, `mixture = 3`.
   - `AttentionValueDrawing` (148): grid lines through `value A/B/C` and `mixture`; at slider ends the region outline and fill cover `value B` and `value C`. `value coordinate 1` leaves the drawing.
   - `AttentionHeadDrawing` (185): the arrow from head 2 crosses the W_O grid.
   Fix: move the labels clear and give them a dark halo; check every slider step.
4. [C] **The trajectory lab does not show its result** (`TrajectoryWorkspace`, `AttentionWeightDrawing` with 45 labels). Each head is a strip 3 to 5 screens wide whose bars are one or two pixels high on a fixed 0–1 scale; at the opening state head 1 shows a row of zeros. Fix: one compact 45-bar chart per head, full column width, with a stated per-head scale and no per-bar numbers (see gap 1).
5. [C] **Controls are too far from what they change.**
   - Message lab: the query, key and value sliders are 948–1231 px from the matching drawing at 390 and 1157–1440 px at 1280.
   - Trajectory edit lab: x and y are 1035–1177 px from the path at 390 and 927–1069 px at 1280; point number is 858 px away at 390.
   Fix: put each control under the drawing it changes, or shrink the parts between.
6. [E] **Raw notation.** `W_Q`, `W_K`, `W_V`, `W_O`, `d_k`, `d_v`, `d_out`, `s_1,...,s_L`, `x_1,y_1`, `q_r k_r`, `a_j v_j`, `s_j=qᵀk_j/sqrt(d_k)`, `N_layers`, `m_1`, `exp(s_j-m)` appear as typed text (lines 45, 75, 85, 121, 193, 201, 213, 223, 227, 263, 351, 355, 357, 365, 391, 405, 415, 423, 507, 521, 523), and the drawing label reads `learned output map W_O`. Fix: real subscripts everywhere; keep code font only for code names.
7. [B] **Process words reach the learner.** "supplied", "fixture", "retained CPU run", "retained program", "retained mistake", "recorded run", "predeclared" (29, 53, 57, 121, 125, 143, 157, 185, 239, 265, 287, 293, 299, 305, 315, 381, 409, 611, 719); drawing label `cyan: supplied input`. `data-provenance.md`, linked at 719, is an authoring note ("Research/write phase", "phase two", "Phase-two retention and delivery", "sent to the neighboring sequence author"). The main download is called `author-calculations.py`. Fix: name the subject ("the worked example", "the trained model"), rewrite the data note for learners (source, licence, duplicates, split) and rename the files.
8. [E] **Internal file names.** Code headers read `self-attention-multi-head-attention-example-01.py`, `-02.py` and `-04.sh`. Give each block a learner-facing name.
9. [E] **Numbers follow the browser's locale.** The storage lab prints `8,58,99,34,592` on an Indian-locale browser (`SelfAttentionLabs.jsx:131`, `toLocaleString()`). Fix the locale or write "8.59 billion".
10. [E] **Small labels at 390.** In the heads drawing 51 of 55 labels are below 12 px (smallest 10.3). Others are 11.3–11.7: the start/end note under the path and two labels in the storage drawing. The matrix cells are 13 px beside 27–32 px headings, so the numbers being taught are the smallest text. Fix with finding 2.

## Diagram and illustration gaps

1. [Material] One attention row on real data (§6) — currently the unreadable strips of finding 4. Proposed: the movement path with the receiver ringed and every donor point sized or shaded by its weight, one panel per head.
2. [Material] Splitting and merging heads (§4, line 217) — currently a table. Proposed: one L × d grid cut into H coloured feature bands, the bands separated into H small L × (d/H) grids, then joined back, with the axis names on each grid.

## Minor findings

1. Line 421 says "the matrix on the right"; the matrices are stacked at every width checked.
2. Table captions repeat the section heading (lines 35, 55, 141, 151, 167, 217, 297, 535).
3. The last printed line of the first programme ("input/parameter gradients and one equal update: True") is not mentioned in the walk-through.
4. In the worked-example and padding figures the arrow between matrices sits beside them rather than between them.
5. Wide KaTeX displays scroll inside their own box (known shared follow-up).

## Verified clean

- Recomputed: every value in §2–§4, gradients, entropy, parameter counts, storage sizes and all practice answers.
- Links and downloads resolve; `find-jsx-comma-text.mjs` prints nothing; no console errors; no page-level overflow at 390, 768 or 1280 with a real 32 px default font; no clipped HTML text at 390.

Evidence: measurements and captures are in the session scratchpad, `review/dl2023/sa/`. No images are kept in this folder.

## Corrections

Applied 2026-12-04. Prose order kept; every drawing and lab redrawn. `SelfAttentionShared.jsx` is new; `SelfAttentionFlowFigures.jsx`, `SelfAttentionLabs.jsx` and `self-attention-labs.css` were rewritten.

**Material findings**

1. Practices 1, 5, 6, 7 and 8 have new situations, numbers and questions (solve for a message; compare two heads against their entropy limits; score changes under a squared loss; merge two machines' results; a loss below the possible minimum). Practice 4 also asks about the last point and has a tested loader file. `practice-leak-check.mjs` recomputes every answer and searches the body, the drawings' source, the served program, the data note, the worked examples in the results file and 68,517 lab states. The only text match is a coordinate attribute (225) in the drawing source; the lab matches are unrelated states whose rounded number happens to agree. `additional-calculations.py` and `additional-fixtures.json` were removed: no page linked to them, and what was left beside the practice answers matched no lab.
2. Every drawing is one narrow composition that fills its column. The copy sequence is two aligned rows. Tables wrap, then become labelled cards. Displayed formulas stack their parts and shrink to fit, so they no longer scroll either (minor 5).
3. All four drawings were redrawn. Labels sit outside the arrows; the value plane has no grid lines and places its letters clear of the lines, dots and ring at every slider step.
4. Each head has the movement path with every donor sized by its weight, the reader ringed, and a compact 45-bar chart with its own printed scale.
5. Query and key sliders sit under the matching drawing, and the value slider under the value plane. The largest gap from any control to something it changes is 811 px at 390, 692 px at 768 and 692 px at 1280, with a 32 px default font (limits 844, 1024 and 900).
6. Subscripts are typeset in prose, tables, practice and drawing labels. Code font is left for code.
7. Process words removed from prose, labels, program and data note. `data-provenance.md` is now a learner note. The program is `trajectory_attention.py`, its results `movement-results.json`.
8. Every code block has a learner-facing file name.
9. Large counts read "8.59 billion" in every locale.
10. Smallest drawing label is above 12 px at 390, 768 and 1280.

**Diagram gaps**: 1 is the per-head movement drawing in §6. 2 is the drawing in §4 that cuts a 3 × 8 table into two heads and joins it again.

**Minor findings**: 1 "the second matrix". 2 captions now say what the table shows. 3 the last printed line has its own paragraph, and the output is shown. 4 arrows run between the grids. 5 see finding 2.

**Programs**: the training program and both inline programs were rerun on Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0 (CPU) and scikit-learn 1.7.2, and the page names that environment. All 12 fits and the saved weights equal the earlier ones. Shown output is verbatim.

**Still open**

- `public/learn-code/self-attention-multi-head-attention/author-calculations.py` stays as a byte copy of `trajectory_attention.py`, because the Interleaved / Cross-Attention lesson links to that address. Point its link to the new name, then delete the copy.
- `SelfAttentionFigures.jsx` and `src/learn/data/self-attention-trajectory-example.json` are not used by any page. They were left alone.

**Checked** at 390, 768 and 1280 px with a real 32 px default font, and at 390 and 1280 px with 16 px. No page overflow, scrolling element, clipped text, label under 12 px, label collision or console error in 664 lab states at 390 and 416 at each other width. A further grid of 1,359 combined slider states of the message and movement labs is also clean. `check:content` passes, and both `scripts/verify-self-attention-reading-flow` verifiers pass; the Python one now names the new program.

## Closure

2026-12-04, round 1, independent. `dist-review122` on port 4794, build started 15:27:41; every topic source is older.

**Verdict: not accepted. Two material items are open.**

1. **The movement is drawn upside down, so it contradicts its label (§6, `MovementDrawing`).** The data file uses image coordinates, where y grows downwards. `py` draws y upwards. All 24 rows of class 4 (anticlockwise arc) then turn clockwise on the page, and all 24 rows of class 5 turn anticlockwise. Row 77 is captioned "anticlockwise arc" while the learner sees a clockwise sweep, and the text calls the model's answer, clockwise, a mistake. The previous version had the same fault. Fix: draw y downwards, name the axes, say that y is measured from the top of the picture, and correct "sweeps down and to the left". With y downwards the hand rises, moves left and comes down. Recheck the start and end labels.
2. **The edit experiment does not reproduce if the learner follows the text (§6, `EditLab`).** The text first says "Move a point". It later says to return and move point 23 to x = 0.36, and promises 51.06% and 18.09%. The earlier move is still there, and nothing restores the recorded path. The 0.01 slider steps cannot return to 0.642 or 0.329. Fix: add a "Recorded path" reset button and tell the learner to press it before this step.

**Minor**

- At 390 px with a 32 px font, "reconstruction/absorption" breaks inside "absorption" (last table, MLA row). Add a break after the slash.
- The card label reads "Who uses it?:". Drop the colon or the question mark.

**Requested checks**

- No "[object Object]" in text, card labels or CSS-generated text.
- No wire suggests a wrong connection in any drawing.
- The x (0.34–0.70) and y (0.20–0.36) sliders cover the whole recorded path (0.416–0.642, 0.231–0.331) and the one edit the text asks for (x = 0.36). The smaller range loses nothing.

**Verified**

- The other review findings, both diagram gaps and the minors are closed.
- All practice answers were recomputed, practice 4 by running its file. No answer appears in the body, drawings, programs, results or lab states; the matches are unrelated numbers.
- The training program and both inline programs were rerun on Python 3.12.8. Printed output, results and weights match the shown and served files.
- Labs: 1,148 states at each of 390, 768 and 1280 px with a real 32 px font. No label collision, bad text, page overflow or page error. The largest control gap is 811 px at 390 and 692 px at 768 and 1280.
- Static page: no sideways scrolling outside code blocks, and no drawing label under 12 px. Code blocks scroll (known shared follow-up).
- All 14 current file hashes in `ledger-row-proposal.json` match.

**Coordinator notes**: `author-calculations.py` is byte-identical to `trajectory_attention.py`. `SelfAttentionFigures.jsx` and `self-attention-trajectory-example.json` are unused. Other lessons that draw Libras paths may have the same y direction; they were not checked.

Evidence: session scratchpad, `closure/dl20/`.

## Corrections (closure round 1)

2026-12-04. Built to `dist-fix-dl20`, checked at 390, 768 and 1280 px with a 32 px default font.

1. **Path direction.** `MovementDrawing` draws y downwards and names both axes with direction arrows. The text says that y is measured from the top and that the hand rises, moves left and comes back down. Row 77 turns anticlockwise on the drawn page in the edit and order labs, at all three widths. In the data, all 24 rows of class 4 turn anticlockwise with y downwards, and all 24 rows of class 5 clockwise. The start and end labels sit at the right ends and touch nothing.
2. **Edit experiment.** A "Recorded path" button restores every point, and the text says to press it first. After moving points 10 and 45, pressing the button gave 81.11% and 9.95% again; point 23 at x = 0.36 then gave 51.06% and 18.09%. The point-number slider moved above the drawings to keep control gaps short, and the other two sliders name their point. The largest gap in this lab is now 765 px at 390 px (button to head 1).
3. **Minors.** "reconstruction/absorption" can break after the slash. The column "Who uses it?" is now "Used by".

The three movement labs were swept again (355 states per width): no label collision, page overflow or page error.

## Closure recheck (round 2)

2026-12-04, independent. `dist-review126` on port 4795, build started 19:45:12; every topic source is older.

**Verdict: ACCEPT.** Both material items and both minors from round 1 are closed. No blocking regression.

1. **Path direction: closed.** The drawn path turns anticlockwise at 390, 768 and 1280 px. The y axis is named and grows downwards. The text matches the drawing.
2. **Edit experiment: closed.** After moving points 10 and 45, "Recorded path" restored 81.11% and 9.95%. Point 23 at x = 0.36 then gave 51.06% and 18.09%, as the text says.
3. **Minors: closed.** "reconstruction/" breaks after the slash, and the column reads "Used by".

**Edit lab layout** (32 px default font): the largest gap from a control to a drawing or readout it changes is 765 px at 390 (limit 844) and 353 px at 768 and 1280. There is no overflow or overlap.

**Regressions**: 355 states of the three movement labs at each width, with no label collision, bad text, page overflow or page error. The static page is clean at all three widths, apart from the known code-block scrolling. The other labs were not swept again. The one practice-number match (2.36, in the edit lab) was judged a chance match in an unrelated readout, as in round 1; it was not traced further. All 14 current hashes in `ledger-row-proposal.json` match.

**Minor, not blocking**

- At 390 px with a 32 px font, the point-number slider is 869 px above the x slider and 1,011 px above the y slider. It changes the point they name and their values. The drawing next to it shows the chosen point at once, and the control rule covers drawings, readouts and tables, so this does not block.
- After many points are moved to extreme places, the "start" or "end" label can be left out, or sit away from its point.

Evidence: session scratchpad, `closure/dl20r2/`.

## Coordinator follow-up after closure (2026-12-05)

Removed `author-calculations.py`, an exact copy of `trajectory_attention.py`. It was kept only because the cross-attention lesson linked to it; that lesson now links to `trajectory_attention.py`.
