# State-Space Models (S4, Mamba, Mamba-2) — skill-conformance review

Reviewed: 2026-12-04, source as of commit eca8a984 plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed: `src/learn/data/topics/state-space-models-s4-mamba-mamba-2.jsx` (called "the topic file" below); every `src/learn/components/lesson-labs/StateSpace*.jsx`, their CSS and data; `public/learn-code/state-space-models-s4-mamba-mamba-2/`. All date from September to 5 October 2026.

Build checked: `dist-review111` on http://localhost:4798, started 2026-12-04 11:53. Every source is older, so the rendered page was judged as current source.

Ledger: revision 6, content and implementation complete 2026-10-05; all content hashes match. **No unfinished plan or redesign.** `reading-flow-revision.md` still ends with an old "next action", but `reading-flow-integration-closure.md` in the same folder closes it. Add a closing line to the revision record.

Classification: **targeted fixes, a large set.** The prose order is sound.

## Programme reruns

Python 3.12.8, NumPy 2.4.4, torch 2.6.0+cu124; nothing installed.
- Run here: `state-space-operators.py`, `state-space-structured.py`, `state-space-blocks.py`, `state_space_mechanisms.py`. `mechanism-results.json` differs only by 2e-16 floats and a version string.
- `trajectory_state_models.py` (219 s) reproduces every count on the page (other floats within 7.7e-5).
- **Cannot run here:** `state-space-library-extensions.py` and `state_space_library_bridge.py` (they need `mamba_ssm` and CUDA). No output is shown for either.
- No shown output is hand-written or re-serialised.

## Material findings

1. [D] **Practice answers are on the page** (topic file §10, lines 873–1058).
   - Practice 2: §3 (172) has the same case: initial 8, retention .5, giving 4, 2, 1. Change the case.
   - Practice 4: §5 (403) gives both answers, 8 and 14.362944, and the injection lab shows them by default. Change the practice numbers so no lab value reaches them.
   - Practice 5: the SSD labs can reach it. Use a state the labs cannot set.
   - Practice 6: §7 (712) partly answers it. Ask for an experiment §7 does not describe.
   - Practice 8: §9 (824) says "Positive scalar forgetting… cannot change that direction". Change the question.
   - Practice 9: §7 says it almost word for word. Change the target use.
2. [B] **Three links go to topics that do not exist** (topic file 583, 630, 640). Replace `normalization-batchnorm-layernorm-rmsnorm` with `batch-layer-group-rms-normalization`, `residual-connections-resnets` with `residual-connections-skip-connections`, and `backpropagation-computational-graphs` with `backpropagation-automatic-differentiation`.
3. [C] **The independent-retention lab is wrong when the page opens** (`StateSpaceFlowLabs.jsx:298-326`). The slider says a=0.5, but the drawing multiplies by 0.99 and the readout says writing and retention "are coupled". `settings.independent` starts false, and line 308 uses `1 − g` until the slider moves. Moving it then also switches the earlier coupled lab to independent. Fix: give this lab its own state, always independent.
4. [C] **The zero-order-hold and bilinear comparison hides the difference.** The square mark covers the circle, and a 0–6 axis flattens the curve. Fix: a tighter axis and marks that can both be seen.
5. [E] **Wrong notation.** `eᴬΔ` and `eᴬ⁽Δ/²⁾` (`StateSpaceDrawings.jsx:237`) do not put the whole product in the exponent. The finite-kernel drawing (`StateSpaceStructureDrawings.jsx:88`) writes `Gᴸ(z)` for a name, while the text uses a superscript L for a power. Fix: proper exponents (or `exp(AΔ)`), and a subscript for the name.
6. [E] **Lines, marks and text cover each other.**
   - `StateMatrixWriteDrawing` (used in 7 places): ⊗ covers the value `v` cell.
   - `StateSpaceDrawings.jsx`: the timeline runs through `B u`; a dashed line runs through the digits [3,2,1]; `carry to next step` (125) is under a box; the circle's `y` is over "read."
   - `StateSpaceBlockDrawings.jsx`: wires run through `Expanded` (13) and `Save z` (16), and the Δ wire runs through `old state` / `selected B` (48).
   - Mamba-1 and Mamba-2 block drawings: the returned-feature wire passes through the `z` cells.
   - `StateSpaceStructureDrawings.jsx:51`: the Woodbury wire passes through the rank-one grid.
   - `StateSpaceExtensionDrawings.jsx`: the Mamba-3 value wire passes through λ; the moving-frame cell edge (83) passes through its caption.
   - Other struck labels: `old (1,0)` on the rotation circle; `−1` in the finite-polynomial drawing; at 1280 `Old state 2 has a separate…` in the interval drawing, and `old state` and `selected B` in both Mamba drawings.
   - Text is wider than its box: `state-space block core`, `× later-decay product` (`StateSpaceArchitectureDrawings.jsx:52`), `B-bar: mix channels` (`StateSpaceDrawings.jsx:161-173`), `× .2, then + 3` (`StateSpaceArchitectureDrawings.jsx:24`), `evaluate G(z)` (`StateSpaceStructureDrawings.jsx:94`).
   - Fix: reroute the lines, and widen boxes or shorten the text.
7. [C] **Controls are too far from what they change.**
   - System-input lab, "Input u": its plot is 1275px away at 390 (1413 at 1280) and its tables 2693 and 2963 (3520 and 3791).
   - "Chunk size q": 1900 (2376). "Chunk to inspect": 1590 (2288).
   - "Recorded fit" select: 1031 at 390. The source row in the trajectory labs: 902 at 390.
   - The point-edit lab changes probabilities shown in another lab several thousand px away. Merge the trajectory labs so the edited path, the choice of fit and the probabilities sit together.
   - 31 of 64 controls also change things outside their own lab by more than a screen. Fix: each lab has its own state; walk-through figures are static.
   - Fix for each: controls directly under the drawing, with the changed table next to it.
8. [E] **Select text is cut off and tables scroll sideways.** At every width with a 32px font these options are cut off: "Step 0: reading 5", "Event 0", "Coordinate 0", "Row 0, column 0", "diagonal, seed 17", "selective, seed 17" and their siblings. Fix: wider selects. About 26 at 390; the 800px table and the 1030px confusion table scroll at every width. Fix: fewer columns, stacked rows, or a drawn heatmap that fits, at 390, 768 and 1280 with a 32px default font.
9. [B] **Process and developer words reach the learner.**
   - "40 px per state unit" (`StateSpaceStructureDrawings.jsx:29`), "Bar scale: 1 pixel per trajectory" (`StateSpaceLearningDrawings.jsx:18`), "without selecting attractive outcomes" (`StateSpaceFigures.jsx:61`).
   - "supplied" (176, 433, 453), "retained" (many), "fixture" (270, 526, 688), "the recorded run" (671, 692–710), "four predeclared learning curves" (694), "frozen model" (722).
   - Readouts print `0.00e+0` and `4.44e-…`, and a label breaks as "chun|k".
   - The linked `data-provenance.md` has joined words and author language.
   - Fix: plain subject wording, "0" for zero, and "less than 1e-12" style limits where a tiny error matters.

## Diagram and illustration gaps

1. [Material] **System controls** — seven labs (initial state, direct path, extent, rates, interval, write, read) and the selection-comparison lab show only tables. Proposed: one drawing with the two mode trails over time, their weighted sum, and the kernel; each control moves the part it names. Use one lab for all seven questions.

## Minor findings

1. Practice 3 is a near copy of the worked 3-cell shift register.
2. In "Which arrival contributes to this output?" four digits are 11.7px at 390; make them at least 12px. All other drawing labels pass.
3. Reset buttons stay enabled when there is nothing to reset.
4. Wide KaTeX displays scroll inside their own box at 390 (known shared follow-up).

## Verified clean

- Recomputed: kernel taps and outputs, the selection traces, the SSD example, state bytes, and the oscillator norm.
- No clipped HTML text at 390; `find-jsx-comma-text.mjs` prints nothing; no console errors; no page-level overflow at 390, 768 or 1280 with a 32px default font. All links other than the three above resolve.

Evidence: measurements and captures were made with a real 32px default font in the session scratchpad, `review/dl1619/ssm/`. No images are kept in this folder; every finding names its file and label.

## Corrections

Corrected 2026-12-04 by the fixer. Checked on a production build at 390, 768 and 1280 px with a real 32px default font.

### Material findings

1. **Practice answers on the page: fixed.** All nine practices have new setups and recomputed answers, because the leak check found partial leaks in 1 and 7 as well. `practice-leak-check.cjs` in this folder recomputes every answer and looks for them in the page text, drawing labels, 6,599 lab states, the programmes, the results and the data notes. It finds no leak.
2. **Broken links: fixed.** The three links now point at `batch-layer-group-rms-normalization`, `residual-connections-skip-connections` and `backpropagation-automatic-differentiation`.
3. **Independent-retention lab: fixed.** It owns its state and is always independent. It opens with a=0.5 and g=0 and draws 0.5 × 3.96 = 1.98. The other labs' opening states were checked against their controls.
4. **Zero-order hold against bilinear: fixed.** The axis fits the curves, both rules have a curve, the exact mark is a ring and the bilinear mark a square inside or beside it. The lab opens at Δ=2, where they separate.
5. **Notation: fixed.** The drawing writes `exp(AΔ)`, `exp(AΔ/2)` and `1`; the finite-kernel drawing names the polynomial G(z). Raw `^(…)` and `G_L` in the prose are now real superscripts and subscripts.
6. **Covered labels, marks and wires: fixed.** The matrix-write, Mamba-1, Mamba-2 and Mamba-3 drawings were redrawn, and the other named drawings were rerouted. No label is touched by a line, arrowhead, filled mark or other label, and no wire crosses a cell, in the base page or in the swept lab states.
7. **Control distance: fixed.** Every lab owns its state. 214 control states were measured: the largest gap is 810 px at 390 (limit 844), 509 at 768 and 496 at 1280, and no control changes anything outside its lab. The trajectory labs are merged: the path, its class probabilities and the controls sit together.
8. **Cut-off selects and sideways tables: fixed.** Small choices are buttons; the one select left fits. Tables wrap, then become labelled rows; long ones open as an excerpt. The confusion table is a drawn 15 × 15 grid.
9. **Process words: fixed** in the prose, drawings, readouts, data notes and programme docstrings. Tiny differences print as "0" or "less than 10⁻¹²". Programme code is unchanged outside docstrings and comments (AST comparison); the four programmes that run here were rerun, and the mechanism results match to 2.2e-16.

### Diagram gap

1. **System controls: drawn.** One lab draws the inputs, both memory trails, what one input unit adds at each delay, and the output as read plus direct. It appears in §3 (input, start, read, direct, length) and in §4 (rate, interval, write, read), next to the text that teaches those settings. The selection comparison has its own drawing over the events.

### Minor findings

1. Practice 3 is now a moving cart, not a shift register.
2. All drawing labels are at least 12 px at 390.
3. Reset buttons are disabled when there is nothing to reset.
4. Wide KaTeX displays still scroll inside their own box (shared follow-up).

### Other notes

- Labs that repeated the same drawing were merged with all their controls kept: five SSD edit labs are now two, and the four trajectory labs are now two.
- `state-space-library-extensions.py` and `state_space_library_bridge.py` still cannot run here. The page says so and shows no output for them.
- The historical verifiers `scripts/verify-state-space-flow-*.mjs` and `.cjs` compare against frozen October sources and old lab names, so they no longer apply to this revision.
- `reading-flow-revision.md` was left as it is: its hash is frozen in the ledger. This record closes its old "next action".
- One file name in a shared download link breaks inside the name at 390 px.

## Closure

Round 1, 2026-12-04, independent closure reviewer. **Verdict: not accepted. Five blocking defects.**
Build: `dist-review121` on http://localhost:4797, started 15:07:32. Every topic source is older.

### Blocking

1. **The hand paths are drawn upside down.** In the Libras file y grows downwards, but both drawings put large y at the top. Recomputed from the raw rows: drawn that way, all 24 "anti-clockwise arc" rows turn clockwise and all 24 "clockwise arc" rows turn anti-clockwise.
   - `StateSpaceTrajectoryFlow.jsx`, `PathDrawing`: `py`, the inverse mapping in `pointer` (`(310 - at.y) / 260`), and the y tick labels.
   - `StateSpaceLabs.jsx`, `TrajectoryPlot`, used by "Three recorded hand paths" (rows 1, 121, 217): the paths, marks, ticks and the inverse mapping in `position`.
   - Put small y at the top in both, name the axes and say that y is measured from the top. Change the caption "Horizontal x; vertical y", both accessible descriptions and the y slider's label to match, and state the direction in `data-provenance.md`.
   - No lesson sentence says that a path rises, falls or turns. The class names and the drag sentence in §7 become right once the drawings are flipped. Model inputs and stored results stay as they are.
2. **Generated file names are shown.** `state-space-models-s4-mamba-mamba-2-example-03.txt`, `-05.py`, `-06.txt` and `-08.txt` appear on the code blocks and in the download list. Give the `CodeBlock`s at topic file lines 656, 665, 673 and 748, and the solution's block at 776, plain file names.
3. **The narrowed second trajectory lab cannot show what its text says.** The text says "The class can still change". With row 7 the diagonal model (the opening choice) never changes class for any of the 45 points. The selective model does so only for point 1, which has no earlier responses to compare. Say that the class probabilities still change, and print a probability before and after in the readout, or let the lab reach a recording and point where the class does change.
4. **Process words on files and programmes.** "recorded training results" (resources) and "the original programs" (§1, topic file line 71). Use "training results" and "their programs".
5. **Numbers break in the middle at 390 px** with a 32px font: solution 4 ("9.|656627", "1.4912|04") and solution 7 ("30,7|20"). Put spaces around the operators.

### The merged labs

- SSD edit labs, five to two: nothing taught is lost. Write, read and value edits share one lab with all four outputs; decay and starting memory share the other.
- Chunk size 1–4: nothing is lost. The sequence has four positions, so 5–8 repeated 4. The short last chunk has its own lab with up to eight positions.
- Trajectory labs, four to two: the first keeps every edit, recording and model. The second loses something; see blocking item 3.

### Minor

- The "Output at every position" grid in the SSD edit lab loses its bottom border (drawing height 846, grid ends at 846).
- The mixer-response plot counts positions from 0, but its slider and readout count from 1.
- "0.5" and "0" on the output axis of the two-mode drawing are very close in some states (Start −4.8; Write −1.6). Both can be read.
- Two programme names in the prose and one in a link break inside the name at 390 px.
- "After 1 time units"; "Constructed forcing"; "Mirror point" sits under "Order"; the key `real_input_fixtures` in `investigation-checks.json`, which the lesson does not link.

### Checked

- Findings 1, 3–6 and 8, the diagram gap and the minors are closed. Finding 2: the three links now use topic ids that exist. Finding 7: closed; the largest control gap is 804 px at 390 (limit 844), 548 at 768 and 495 at 1280. Finding 9 is closed except for blocking item 4.
- All nine practice answers were recomputed and are right. No answer set appears in any swept lab state, including the two trajectory labs (702 and 174 states at each width: 50 recordings × 2 models, reversed and mirrored, with point edits on two recordings). The programme and result files hold none of the searched answers.
- Sweeps ran at 390, 768 and 1280 with a real 32px font. Coverage limits: label checks ran on about one slider state in six plus the grid states, and the largest labs were cut off by a time limit (the SSD edit lab at every width).
- All drawings were looked at at 390. Most were looked at at 1280, some only in part. At 768 they were checked by script, with a few crops viewed. No label is under 12 px, no drawing or table scrolls sideways, and there are no console errors. Wide equations still scroll in their own box (shared follow-up).
- The four programmes that run here were rerun; `mechanism-results.json` differs by at most 2.2e-16 and a version string. `trajectory_state_models.py` was not rerun: its diff changes only the docstring.
- `ledger-row-proposal.json`: all 37 current hashes match the raw bytes. They will need recomputing after the fixes.

Evidence: scripts, sweep logs and captures are in the session scratchpad, `closure/dl18/`.

## Corrections (closure round 1)

Blocking items:

1. Hand paths: both drawings now put small y at the top, with the pointer mapping inverted to match. Axes are named, and the captions, accessible descriptions, y slider, prose and `data-provenance.md` say that y is measured from the top (its hash in `asset-provenance.json` is updated). Model inputs and stored results are unchanged. A real drag downwards raises y from 0.461 to 0.570 with the handle under the pointer.
2. File names: all five code blocks have plain names. No generated name is left on the page.
3. Second trajectory lab: it now uses row 275 (vertical wavy), which both stored models classify correctly. Mirroring one point changes the class at points 12–18 (diagonal) and at points 1 and 10–16 (selective). It opens at point 15: vertical wavy 0.476 becomes vertical zigzag 0.442. The readout prints the class and its probability before and after in every state.
4. Process words: "training results" and "their programs".
5. Numbers: spaces around operators in the practice solutions. No number breaks between digits at 390, 768 or 1280 with a 32 px font.

Minors fixed: the output grid's bottom border; the response plot counts points from 1; close axis ticks in the system drawings; program names wrap only after an underscore; "1 time unit"; "Constructed forcing"; "Mirror point" is under "One point".
Not changed: the key `real_input_fixtures`. The lesson does not link that file, and the key is written by the calculation program that also writes its draft copy.

SSD edit lab sweep, at 390, 768 and 1280 with a 32 px font: every slider value for each step, operand and entry, seen from all four steps (6,244 states per width), plus 1,500 combined edits per width. No label, cell, readout or overflow problem; the smallest label is 12.6 px. The full label check ran whenever a label reached a new longest length, since labels are monospace.

Other sweeps: the trajectory, held-input and two-mode labs are clean at each width. The two system labs are clean at 390; at 768 and 1280 their runs reached the 25 s limit with no problem in the states covered. The practice-leak check passes (6,599 lab states).

## Closure recheck (round 2)

2026-12-04, independent closure reviewer. **Verdict: ACCEPT. No blocking defects.**
Build: `dist-review130` on http://localhost:4795, started 20:20:48. Every topic source is older (newest 19:52:50).

### Round 1 blocking items

1. Hand paths: closed. Both drawings put small y at the top and name the axes, and the text says y is measured from the top. A real drag down by 60 px raises y from 0.461 to 0.570, with the handle under the pointer.
2. File names: closed. No generated name is left.
3. Second trajectory lab: closed. It opens on row 275 with point 15 mirrored. Recomputed with the lesson's own model code: the diagonal answer goes from vertical wavy 0.476 to vertical zigzag 0.442, and stays vertical wavy for point 30. The class changes at points 12–18 (diagonal) and at 1 and 10–16 (selective). Responses before the moved point are exactly equal in every case. The text and readout agree with this.
4. Process words: closed.
5. Numbers: closed. No number breaks between digits at 390, 768 or 1280 with a 32 px font, with all solutions open.

### Regressions

- System labs (new tick spacing): every slider value of every part, plus random combined settings, at 390, 768 and 1280. 3,024 states at 390, 2,467 at 768 and 2,400 at 1280. No label problem. The combined runs are samples; the full label check ran on each new label layout and every 40th state.
- Trajectory labs: 502 and 174 states per width. No label problem or practice answer. Largest control gap 804 px at 390 (limit 844), 548 at 768, 509 at 1280.
- The practice-leak check passes (6,599 lab states). It skips the trajectory labs, which the sweep above covers.
- Direct load at the three widths: no page overflow, console error, sideways table or drawing, or label under 12 px. Wide equations scroll in their own box at 390 (shared follow-up).
- `ledger-row-proposal.json`: all 37 current content hashes match the raw bytes.

### Minor

- "Exact taps in §3; one column sum per lag." sits at the bottom edge of its drawing (`StateSpaceStructureDrawings.jsx:116`, height 862, baseline 859). At 768 its text box passes the edge by just over a pixel. Make the drawing about 6 units taller. This file has not changed since round 1.
- Some long inline expressions, such as `y₂=[1.75,1.75]`, and one program name still wrap inside themselves at 390.

Evidence: session scratchpad, `closure/dl18r2/`.
