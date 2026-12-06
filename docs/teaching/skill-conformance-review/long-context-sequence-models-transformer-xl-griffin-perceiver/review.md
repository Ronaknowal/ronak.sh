# Long-Context Sequence Models (Transformer-XL, Griffin, Perceiver) — skill-conformance review

Reviewed: 2026-12-04, source as of commit eca8a984 plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed: `src/learn/data/topics/long-context-sequence-models-transformer-xl-griffin-perceiver.jsx` (called "the topic file" below); `src/learn/components/lesson-labs/` `LongContextDrawings.jsx`, `LongContextFigures.jsx`, `LongContextIntuitionFigures.jsx`, `LongContextFlowLabs.jsx`, `LongContextTrajectoryLab.jsx`, their CSS and `src/learn/data/long-context-models.js`; `public/learn-code/long-context-sequence-models-transformer-xl-griffin-perceiver/`. All date from September to 5 October 2026.

Build checked: `dist-review111` on http://localhost:4798, started 2026-12-04 11:53. Every source is older, so the rendered page was judged as current source.

Ledger: revision 6, content and implementation complete 2026-10-05; all content hashes match. **No unfinished plan or redesign.**

Classification: **targeted fixes, plus consolidation of the labs** (finding 4). The prose order is sound and needs no rewrite.

## Programme reruns

Python 3.12.8, NumPy 2.4.4, torch 2.6.0+cu124; nothing installed.
- Run here: `sequence_mechanisms.py`, `context-adaptation.py` (115 s; the page pins transformers 5.17.0, it also works with the installed 5.5.4), `explicit-memory-operators.py`, `memory_library_bridge.py`. The bridge's `--griffin` option needs `recurrentgemma` and was not run; no output is shown for it.
- `latent_trajectory_classifier.py` (50 s) runs, but **one of its four neural fits differs here**: N=4, seed 11 gives epoch 78 and errors 61/28/26; the page says epoch 75 and 68/29/28. The other three match. Keep the page's numbers; state the environment they came from and that a fit can differ.
- **One shown output block is hand-written** (finding 2).

## Material findings

1. [D] **Practice answers are on the page or in the downloads** (topic file §9, lines 634–797).
   - `sequence_mechanisms.py` (shown in full and downloadable) has a `'practice'` dictionary with the answers to practice 1 (6), practice 3 (.84375) and practice 6 (bytes); `checked-results.json` has them too. Remove both and change the practice inputs.
   - Practice 2: the access lab reaches L=3, M=2 with six records and lists the legal rows. Use a case outside the lab's limits, or ask something the list does not answer.
   - Practice 3: the recurrence lab reaches initial state 2, base .75 and zero inputs; the body explains the gate point.
   - Practice 4: the collision argument is in §5.3 (line 304) and in the latent lab. Use a different failure.
   - Practice 5: §6 (line 364) gives it almost word for word. Give a new diagram or mask to diagnose.
   - Practice 7: §5.4 (332) and the null checks in §7.2 (414) give the design. Change the question asked of the data.
2. [D] **The "Selected executed results" block is hand-written** (topic file 408–410). It prints lines such as "Final output with memory 0: 0.000000". The program prints JSON and never prints those lines. Fix: show real stdout word for word, or state the values in prose without calling them output. The values themselves are correct.
3. [B] **Joined words and process language.**
   - Joined: "drawn4→8→4", "uses24→48→24" (topic file 162); "cos(angle4−angle2)" (write it as typeset subscripts); "width4" (`LongContextDrawings.jsx:453`).
   - Process words: "Selected executed results" (408), "retained spans/rows" (126–148), "fixture" (170, 320, 328, and the "Reset record fixture", "Reset impulse fixture" and "Reset tagged fixture" buttons), "recorded outcomes on the same declared roles" (462), "frozen" (474), "inspected 22 September 2026" (494), "executed in the implementation checks… optional package parity is not claimed executed" (498).
   - The linked `data-provenance.md` has joined words ("Retrieved13September2026", "There are360 rows,24 per") and author language.
   - Fix: plain subject wording; buttons say "Reset".
4. [C] **Controls are far from what they change, and the same labs repeat.** Essentially the same drawing and table appears about five times for memory, five for recurrence and five or six for latents, all sharing one state.
   - 60 of 71 controls change things outside their own lab by more than a screen, up to 29,402px away. Earlier walk-through figures then stop matching their prose.
   - Inside their own labs, 24 controls at 390 and 16 at 1280 exceed one screen. Worst: "Remove selected record" 2740px (2288 at 1280); "Reset record fixture" 1682 (1072); "Reset impulse fixture" 1665 (1345); "Reset tagged fixture" 1361 (996); "Add record" 1267 (1078); "Remove selected" 1251 (1013). At 390 also "Add silent event" 927, "Recency penalty β" 857, "Reverse events and gates" 848, "Unscaled prefix threshold" 858.
   - Fix: three labs (memory access, recurrence, latent read). Each has its own state, one drawing, one small table, and controls directly under the drawing. Every other figure becomes a static worked example.
5. [E] **Tables scroll sideways.** About 26 at 390, and the 700px table also at 768. Fix: fewer columns or stacked rows, so nothing scrolls at 390, 768 or 1280 with a 32px default font.
6. [E] **Lines cross labels and labels collide** (`LongContextDrawings.jsx`).
   - Lower-layer memory drawing (97): the dashed credit line runs through the `k` cells.
   - Gate drawing (238): wires run through `Wi, bi` and `Wr, br`. `√(1−a²)=0.6` (135, 242) sits on a wire.
   - Latent read (159–161): `3 donor columns` collides with the `weights × values` box.
   - Path-mean drawing: labels `1` and `3` are struck, and `y` is over `1` and outside the SVG.
   - Three-record latent drawing: a wire runs through `all values`. Rotary drawing: the circle runs through `(1,0)`.
   - `√(1−a²)` is also struck when the sliders are at their maximum.
   - `position | value` (55) is at the edge, and several texts touch their boxes.
   - Fix: reroute the wires and move or shorten the labels.
7. [C] **The hand-path lab is about 15,500px tall at 390** (`LongContextTrajectoryLab.jsx:48-86`), and its controls are far from what they change.
   - Gaps at 390: "Validation trajectory" 13,226px, "Frozen latent model" 13,082, "Selected point x" 11,007, "Selected point y" 10,830, "Restore current trajectory" 10,443, "Reverse path under increasing tags" 7560, "Reverse whole tagged records" 7435, "Retain selected point" 6397, "Point to mask" 6286, "Inspect point number" 4683, "Inspect second-read latent" 3449, and each of the 45 weight buttons 2660 to 4662.
   - Causes: 45 weight buttons in tall boxes, a 45-row input table, a 15-row score table (it scrolls sideways, as does the input table), and long text between controls. The "Validation trajectory" select is also cut off ("Source row 7 · clas"), and probabilities print as `1.108e-5`.
   - Fix: one path drawing with the attention weight shown on its points, the top few class probabilities beside it, and only the controls that change them directly underneath. Remove the 45 buttons and the two long tables.
   - The loss lab (`long-context-recorded-history`) is 4725px tall because it prints all 80 epochs under the curve. Remove that table; it also scrolls sideways.

## Diagram and illustration gaps

None material. The latent labs show weights as a separate row of bars beside a table. When the labs are consolidated, draw the lines from the latent query through its weights to the values, as the static latent drawing already does.

## Minor findings
1. Practice 1 repeats the structure of the §2 example with other numbers.
2. Practice 8 repeats the §8.1 example with other numbers.
3. "Reset" buttons stay enabled when there is nothing to reset.
4. The rotary select cuts off "Pair 2: frequency .01" at every width. Shorten the option.
5. Wide KaTeX displays scroll inside their own box at 390 (known shared follow-up).

## Verified clean

- All numbers checked by recomputation are right, including 30/7 and 54/7, the memory outputs 0, 3.333333 and 5, and the impulse states .196608 and .594668.
- Every drawing label is at least 12px at 390 and 768 with a 32px default font.
- No clipped HTML text at 390; links resolve; `find-jsx-comma-text.mjs` prints nothing; no console errors; no page-level overflow at 390, 768 or 1280.

Evidence: measurements and captures were made with a real 32px default font in the session scratchpad, `review/dl1619/lc/`. No images are kept in this folder; every finding names its file and label.

## Corrections

Fixed 2026-12-04. Measurements below were taken on a production build with a real 32 px default font at 390, 768 and 1280.

1. **Practice answers.** `sequence_mechanisms.py` no longer computes or stores practice answers. It was rerun, and `checked-results.json` is its output. All eight practices have different setups and questions, and so does the "Change the stream" task in 7.3. `practice-leak-check.mjs` in this folder recomputes the numeric answers, searches the body, drawings, labs, programmes, results and provenance, and checks each setup against the lab limits. It finds no leak. The equal-rows practice was confirmed by training a classifier for 40 steps; the hidden-points error counts in practice 7 come from the stored N=1, seed 29 model on all 50 validation paths.
2. **Hand-written output.** The program now prints the six lines itself, and the block is its stdout word for word (Python 3.12.8, NumPy 2.4.4). The page says which environment the classifier results come from, and that the N=4, seed 11 fit differs under PyTorch 2.6.0 (epoch 78, errors 61/28/26). The published results are unchanged.
3. **Joined words and process language.** Removed from the topic, drawings, programme docstrings and `data-provenance.md`, which was rewritten. Programme code is unchanged apart from the practice values and printed lines in `sequence_mechanisms.py`; the two memory programmes still print the same output, byte for byte. `context-adaptation.py` changed only in comments and its docstring.
4. **Labs.** There is now one memory lab, one recurrence lab and one latent lab, each with its own state, one drawing, short controls under it and one table. A "Change" menu shows only the controls for one question, so every useful control is still there. The other figures are static examples; a worked distance-penalty drawing was added in 3.4. The latent lab draws the lines from a question row through its shares to the values.
5. **Tables.** Every table wraps, then turns each row into a labelled card. Nothing scrolls sideways at any width.
6. **Drawings.** All listed line and label collisions are fixed, and so are crowded boxes, a gradient arrow that started in empty space, and wires that ran through result boxes.
7. **Hand-path lab.** One drawing shows the path, the read weights as discs, and the four most probable classes. The bars sit below the path rather than beside it, so both stay next to the controls. The 45 weight buttons, the two long tables and the 80-epoch table are gone, as required. The coordinate plot stays.

Control distance: the largest gap from any control to anything it changes is under one screen at all three widths.

Minor findings: practices 1 and 8 ask different questions; Reset buttons are disabled when there is nothing to reset; the rotary options fit. Minor 5 (wide equations scroll in their own box) is the shared follow-up and was left alone.

Lab sweep at 390: 5,865 states across the seven labs, with no label collisions, marks outside a drawing, scrolling, or undefined values.

Also synchronized: `docs/teaching/drafts/<topic>/` copies of the three changed files that `scripts/export-long-context-assets.py` would copy back over the public ones. The draft `data-provenance.md` was already a different document and was left alone; running that export script would restore it over the corrected public file.

## Closure (round 1, 2026-12-04)

Verdict: **not closed. Three drawing or table defects remain.** The numbers, practices, programmes and lab controls pass.

Build checked: `dist-review120` on http://localhost:4796, started 14:51:07. Every topic source is older.

### Blocking

1. **Five tables print "[object Object]:" in place of their column names.** They are the "Long context" table (1), "Final-query answers" (3.2), "Distance scores" (3.4), "All six models" (7.2) and "How the number of comparisons grows" (8.2). With a 32 px default font this happens at 390, 768 and 1280. The card rule also applies on a phone at the normal 16 px font. Cause: these tables pass JSX fragments as `headers`, and `LongTable` (`LongContextDrawings.jsx:561-562`) puts them in `data-label`. Fix: pass plain strings. Then check the drawn `::before` text, because a text search of the page does not see it.
2. **Wires drawn on top of each other show wrong connections.**
   - `LongShapeDrawing` (line 249), section 2: the wire leaving the first × lies on top of the wire from Kᵀ into it. The keys appear to go straight to the weights. Give the output its own route.
   - `LongCausalDrawing` (lines 360-362), section 6: the z₄ → z₃ wire shares the line from z₃ to token 4. That line has an arrowhead at both ends, so token 4 appears to feed z₃, whether the path is blocked or open. This is the leak the section warns about. Connect z₄ to z₃ by a separate route, for example between the sides of the two boxes.
3. **Text still touches its box** (finding 6). In `LongGriffinBlockDrawing` (line 306), the right-hand "learned projection" touches both sides. Widen the box or shorten the text.

### Minor

- `LongWeightedDrawing`: the arrow from each share box to its × has almost no room, so its arrowhead crosses the share box.
- `LongCausalDrawing`: the line "Leak: input 4 → z₄ → z₃ → token 4" also shows when the path is blocked. Word it as the route to close.
- Path lab text: say that the discs show one latent row, and that **Latent row** under "Path, model" changes it. That mode is the only one the text does not name.
- Path lab axis: ".5" on one axis and "0.5" on the other.
- `investigation-checks.json`, listed in the data record, still has the key `trajectory_fixture` and the words "frozen predicted class".
- Wide equations scroll in their own box (known shared follow-up).

### The hand-path lab and the Change menus

- The lesson still teaches the point without the 45 weight buttons, the two long tables and the 80-epoch table. The discs show the weights on the path, and the readout gives the selected point's weight. The four top classes have marks for the unedited path. The loss plot and its readout give the lowest-loss epoch.
- Nothing useful became hard to find. Each menu is the first control under its drawing and opens on the mode the text uses first. The text names the other modes, apart from the one above. Edits are kept when the mode changes.

### Checked

- Findings 1 to 5 and 7 are fixed, apart from the new table defect above. Finding 6 is fixed apart from blocking item 3.
- All eight practice answers and the 7.3 task recomputed and correct. Practice 7 gives 25 and 42 errors from the stored model. `practice-leak-check.mjs` and my own reading found no leak.
- Path lab claims recomputed: point 1 at x=0 changes class 1 to 15; point 23 at (0,0) keeps class 1; reversing the path changes 43 of 50 predictions.
- Programmes: `sequence_mechanisms.py` prints the shown output and writes an identical `checked-results.json`. `explicit-memory-operators.py` and `memory_library_bridge.py` run. The classifier gives the N=4, seed 11 errors the page states for PyTorch 2.6.0. `context-adaptation.py` was not rerun; its code matches the last commit apart from docstrings and comments.
- Labs: 1,447 states at each width, with no label collisions, undefined values or page overflow. These were every Change mode, up to about 40 steps per slider, a five-point grid of the sliders in five labs, lists grown to their limits, and all 50 paths with all four models. The largest control gap is 756 px at 390, 643 at 768 and 643 at 1280, so all are under one screen.
- Page: no table or drawing scrolls sideways on a direct load, every drawing label is at least 12 px, no select is cut off, and there are no console errors.
- Hashes: all 25 in `content.files` match. 15 of 47 in `implementation.reviewedFiles` do not, because that block still describes the earlier revision. Refresh it when the row is applied.

Coverage limit: I looked at every drawing at 390, and at a selection at 768 and 1280, where the same drawings are only scaled up. The rest were checked by script.

Evidence: session scratchpad, `closure/dl17/`.

## Corrections (closure round 2)

- Tables: the five tables now pass plain-string headers. At 390, 768 and 1280 with a 32 px default font, no drawn `::before` label contains "[object Object]".
- `LongShapeDrawing`: Kᵀ enters the first × from above, so the output wire has its own route.
- `LongCausalDrawing`: z₄ connects to z₃ between the sides of the boxes, and stops at a × when blocked. The "Leak" line shows only when a path is open, and names that path.
- `LongGriffinBlockDrawing`: both "learned projection" boxes are wider, with about 12 units clear on each side. The wire to the four-slot row no longer runs along the box edge.
- Minor: the share boxes sit lower, so their arrowheads are clear; both path-lab axes print 0.5; the path-lab text names **Latent row**.
- Not changed: the key and wording in `investigation-checks.json` (`scripts/verify-long-context-models.mjs` reads that key), and the shared wide-equation follow-up.

Checked by looking at the changed drawings at all three widths; the masked read, the other mask states and the path lab at 390 only. After that build, the causal drawing's label for both masks off was shortened to "Leaks: directly and through z₄", because it ended close to the edge; that one string was not rebuilt.

## Closure recheck (round 2, 2026-12-04)

Verdict: **closed (ACCEPT).** All three blocking items from round 1 are fixed, and no regressions were found.

Build checked: `dist-review123` on http://localhost:4796, started 15:42:00. Every topic source is older; the newest is `LongContextDrawings.jsx` at 15:40:41.

### Round 1 items

- Tables: all five show their column names. No drawn `::before` label contains "[object Object]" at 390, 768 or 1280.
- `LongShapeDrawing`: the wire from Kᵀ and the output wire have separate routes.
- `LongCausalDrawing`: z₄ connects to the side of z₃, and token 4 only receives. All four mask states are correct at all three widths, and each "Leak" line agrees with the readout. "Leaks: directly and through z₄" fits: it ends at 246 of 360 drawing units.
- `LongGriffinBlockDrawing`: "learned projection" is clear of both sides of its boxes.
- Minors: the share-box arrowheads are clear in the weighted and masked reads, both path-lab axes print 0.5, and the text names **Latent row**.

### Remaining minors (not blocking)

- `LongGriffinBlockDrawing`: the right-hand wire runs along the bottom edge of the x_d cell before it leaves the row. The wire into the four-slot row lands on the divider between t−1 and t.
- `investigation-checks.json` keeps the `trajectory_fixture` key and the words "frozen predicted class"; `scripts/verify-long-context-models.mjs` is reported to read that key.
- Wide equations scroll in their own box (known shared follow-up).
- `implementation.reviewedFiles`: 15 of 47 hashes are out of date. The coordinator will refresh them.

### Checked

- All at a 32 px default font. I looked at the five tables at 390 and 1280, and at the four changed drawings, the masked read and the path lab (opening state, and point 1 moved to the corner) at all three widths.
- A direct load at each width found no page overflow, labels under 12 px, label collisions, bad values or console errors. No table or drawing scrolls sideways.
- At 390, the page text differs from round 1 only in the removed "Leak" line and the added **Latent row** sentence.
- All 25 `content.files` hashes match.

Not repeated: the full lab-state sweep, practice checks and programme reruns from round 1. The fixes did not touch the lab calculations, practices or programmes.

Evidence: session scratchpad, `closure/dl17r2/`.

This recheck is accepted apart from the direction of the hand path in the path lab, which the coordinator fixes and verifies on the next build.

## Coordinator follow-up (2026-12-04)

The hand-path lab drew y upwards, although the recorded y grows downwards. It now draws small y at the top, names both axes and says y is measured from the top; the drag mapping changed with it. Checked on `dist-review125` at 390, 768 and 1280 with a 32 px default font: the three class 4 (anticlockwise) and three class 5 (clockwise) validation paths turn as named, a dragged point follows the pointer, and there are no page errors.

## Coordinator follow-up after closure (2026-12-04)

`long-context-flow.css` had an empty, unclosed `@container (max-width: 40em)` line above the table rules, so tables lost their styling on pages wider than 40em (a desktop at the normal 16 px font). The line is removed. Checked on `dist-review132` at 1280 with a 16 px font: all nine tables have their padding and borders, none scrolls, and the page does not overflow.
