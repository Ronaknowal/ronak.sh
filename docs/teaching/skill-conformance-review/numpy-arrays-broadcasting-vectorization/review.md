# NumPy: Arrays, Broadcasting & Vectorization — skill-conformance review

Reviewed: 2026-11-27, source as of commit 3f426dcd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements

This is a careful lesson. The time × sensor array runs through every section, the labs model the operations correctly, and all 23 programmes reproduce their printed output.
- **What works.** The real object is drawn as a grid with coordinates. `NumpyShapeComparison` (X.T against reshape, with each cell keeping "A · time 1") is a strong drawing.
- **What is missing.** The two canonical pictures this topic is known for are not drawn:
  - broadcasting as a singleton axis stretched across the output;
  - strides as byte jumps over one buffer.

  The final workflow is a numbered sentence list.
- **Rendering.** All lab text is fixed at 10–14 px inside 32 px prose, every cell coordinate label is 11 px, and one deeper paragraph overflows the page at 390 px.

Evidence: rendered page at http://localhost:4795/learn/topic/numpy-arrays-broadcasting-vectorization.
- **Captures:** Edge persistent profile with `default_font_size` 32. Computed `html` font size confirmed 32px at 1280×900, 390×844 and 768×1024. The page has no SVG. It has `NumpyDataDiagram`, `NumpyShapeComparison` and four topic-owned labs (selection, memory, broadcast, reduction). All were captured at each width and inspected.
- **Lab sweep (390 px):**
  - selection: all 8 options;
  - memory: all 3 storage kinds × 3 positions;
  - broadcast: all 5 cases, including the incompatible one;
  - reduction: both axes × keepdims.

  Nothing is drawn outside a lab box, there are no raw tokens, and there are no console errors. The memory and broadcast models were also read against NumPy semantics (`numpy-foundations-model.js`).
- **Code** (Windows CPython 3.12.8, NumPy 2.4.4): all 11 `numpyFoundationsExamples` and all 12 `numpyReferenceExamples` reproduce their printed output exactly. One caveat came from my runner, not the lesson: a file saved as `select.py` shadows the standard-library `select` module. The lesson gives no filename for that example, so a learner is unlikely to hit this.
- **JSX:** `node scripts/find-jsx-comma-text.mjs` on the topic, `numpy-foundations-labs.jsx`, `NumpyFigures.jsx` and `numpy-foundations-deeper.jsx`: no findings.
- **Scratch:** `scratchpad/review/df/numpy/`.

Shared observations (not counted per topic): shared tables are wider than the column at 390 px (§2, §6 and §7 tables). Code blocks and output blocks scroll sideways at 390 px (28 blocks).

## Material findings
1. [E] The page overflows sideways at 390 px. Document width is 423 px against 390. The cause is in the deeper branch "Reproducible generators and array storage" (`numpy-foundations-deeper.jsx:25`): the unbreakable `probabilities/replacement` (and `NumPy/version`) in plain prose. Fix: write "probabilities or replacement" and "the NumPy version".
2. [E] The labs and figures do not follow the reader's text size (failure mode 9). `numpy-foundations-labs.css` fixes the sizes:
   - `.numpy-lab` at 14 px, so the lab instructions, feedback and code line are all 14 px while the lab note beneath is 32 px (`memory-lab-768.png`, `broadcast-lab-768.png`);
   - cell coordinate labels (`[1, 0]`), "A + 16 bytes" and "A · °C" at 11 px;
   - the buffer-track offsets ("+16 B") at 10 px;
   - the broadcast alignment caption at 12 px.

   At 390 px, every coordinate label in every grid is below 12 px: 8 in `NumpyDataDiagram`, 12–25 per lab, and 18 in `NumpyShapeComparison` (11 px "A · time 0"). The coordinates and byte offsets are what these drawings exist to show. Fix: size in em/rem, with labels at least 12 px at 390 px.
3. [C] Broadcasting's canonical picture is missing (failure mode 15). §4 explains broadcasting in a four-sentence numbered list (`:75–80`). The broadcast lab then shows:
   - an alignment table ("Left 3 2 / Right 1 2");
   - the left operand grid;
   - the right operand as a 1 × 2 row floating beside it;
   - the result grid.

   The right operand is never drawn being reused along the time axis, so "the singleton time axis supplies an offset for each of three times" has to be imagined. The same holds for the (3, 1) per-time case and the (3, 1) − (3,) square case, where both operands expand. See diagram gap 1.
4. [C] Strides and memory layout are not drawn as layout. The memory lab has a good buffer track (six 8-byte slots) and per-cell "A + 16 bytes" labels (`memory-lab-768.png`). But:
   - **No jumps drawn.** Nothing draws the step from one logical neighbour to the next. The two strides (16, 8), the view's 16-byte jumps and the transpose's (8, 16) are never visible.
   - **Term named late.** The word "strides" is introduced only in the caption of the programme after the lab (`:64`).
   - **Transpose not drawn on the buffer.** §3's deeper note and §6 say transpose is a view with other strides, but neither the lab nor `NumpyShapeComparison` draws X.T over buffer A ("not physical memory movement" is stated instead).

   See diagram gap 2.
5. [C] The complete workflow (§9) is a numbered list of sentences (`:140–146`, "Validate shape / Build a row decision / …"). This is the lesson's composition step: mask → keep original labels → clean copy → broadcast → two reductions. Losing time identity after filtering is the error the section warns about, and it is never drawn. See diagram gap 3.
6. [C] Lab presentation is topic-owned card chrome (`Lab` in `numpy-foundations-labs.jsx:33`):
   - every lab has an eyebrow banner ("COORDINATES · FOLLOW A VALUE", …) and an h3 title;
   - every lab carries a nested "Transfer" disclosure with its own solution, plus a process-style lesson note;
   - the select controls sit above the code line and drawing, and the action/reset buttons sit below the feedback text.

   Fix: drop the eyebrows and titles, and move the transfer questions to practice. Put each lab's controls in one row directly under its drawing, with the code line under the controls.
7. [D] A practice answer is on the page. The §10 diagnose checkpoint "v = X[:, 0]; v -= 2. The author says raw X is unchanged…" (`:175`) has the answer "Use `v = X[:, 0].copy()` before modifying v". The memory lab prints that answer in its own transfer solution ("`picked = X[:, 0].copy()` makes independence explicit. `picked = X[:, 0]` followed by a write has already changed the raw array"). The lab's Basic-slice + Write state shows the same consequence. Fix: remove the lab's transfer solution (finding 6), and change the practice case, e.g. `v = X.T[0]; v *= 1.1` or `r = X.reshape(2, 3); r[0, 0] = 0`, so the learner must decide whether the view rule still applies.

## Diagram and illustration gaps
1. **Broadcasting as a stretched singleton axis (§4, material).** Proposed: the (3, 2) grid X beside the offsets drawn as one solid row `[2, 4]` with a dashed "length 1" time axis. Below it, the same row is repeated in ghost (dashed, unfilled) cells at times 1 and 2, labelled "reused, not stored". Then the (3, 2) result.
   - Select an output cell, e.g. (2, 1). It links to X[2, 1] = 32 and to the solid `4` through its ghost copy.
   - The equation "32 − 4 = 28" sits beside it.
   - Second state, (3, 1) per-time offsets: a solid column with ghost copies across sensors.
   - Third state, (3,) per-time offsets against (3, 2): the right-aligned axes are drawn as "3 vs 2", the mismatch is marked, and there are no ghost cells.
   - Fourth state, (3, 1) − (3,): both operands get ghosts and the (3, 3) result appears.

   The broadcast lab should draw these ghosts live, replacing the floating operand.
2. **Strides over one buffer (§3, material).** Proposed: buffer A as six slots `18 20 24 26 30 32` at +0 … +40 B.
   - Above it, X's grid with two arrow families: a short arc "+8 B: next sensor" and a long arc "+16 B: next time". Label them `strides = (16, 8)`.
   - Then `picked = X[:, 0]` as three cells whose arrows land on slots 0, 2 and 4: "stride 16".
   - Then `X.T` as a 2 × 3 grid over the same buffer with strides (8, 16), so the reader sees that transpose moves no data.
   - Then `.copy()` and `X[[0, 1, 2], 0]` as a separate buffer B with stride 8.

   The memory lab already has the buffer track; add the arrows there and name the strides before the programme.
3. **The sensor report pipeline (§9, material).** Proposed: the 4 × 2 raw table (one NaN cell, original time labels 0–3 on the left) → the cellwise finite mask (4 × 2 booleans) → `.all(axis=1)` giving `[T, F, T, T]` as a column → the clean 3 × 2 table, keeping its labels 0, 2 and 3 (label 1 struck through) → minus `[2, 4]` (with a ghost row, as in gap 1) → per-time means `[16, 28, 20]` with the threshold line at 23 marking label 2. The contrast state shows the same table with labels renumbered 0, 1, 2, where "warm time 1" is wrong.
4. **Weighted sum as `X @ w` (§7).** The table shows one row. Proposed: the 3 × 2 grid X times the column `w = [0.25, 0.75]` beside it. One row is highlighted, with its two products drawn as bars summing to 19.5. Next to it, `X * w` gives a 3 × 2 grid of contributions with no sum, so elementwise and matrix product are visibly different shapes. Minor.
5. **A third axis for reductions (§5 deeper).** "For shape (run, time, sensor), reducing axis 1 keeps run and sensor" is prose only. A stacked-slab drawing (2 runs × 3 times × 2 sensors) with the axis-1 reduction collapsing each slab's time dimension would show it. Minor.

## Minor findings
1. [C] Green in topic-owned CSS:
   - `.numpy-feedback` and `.numpy-memory-copy` borders `#9bab8a`;
   - sensor B's identity cells in `NumpyShapeComparison` (`.sci-sensor-b`: `#19251e`, `#b7d4ba`, `#799780`, in `scientific-concept-visuals.css`).

   Choose a non-green second identity hue.
2. [C] Sensor identity is coloured only in `NumpyShapeComparison`, the last figure. The data diagram and all four lab grids draw A and B cells identically. The A/B colour should start at `NumpyDataDiagram` and carry through the labs, where it would also make "whole rows keep the two-sensor relationship" visible.
3. [B] Process language reaches learners:
   - "The examples were checked with Python 3.12.14 and NumPy 2.3.5. Those are tested versions… The browser explorers simulate their stated small examples" (`:34`);
   - "These branches retain useful earlier material" (`:180`);
   - "section 11 preserves more advanced tools for later revision" (`:24`);
   - "The browser models make no performance speedup claim" (`:189`);
   - each lab's "This model supports only…" note.
4. [B] The section index lists eight entries and omits §6 (shape changes), §7 (weighted sums), §8 (numerical checks) and §12.
5. [D] The §2 checkpoint "Keep the complete observation where A is at least 24 °C and B is below 30 °C. Predict the mask…" (`:56`) asks the learner to predict, but the `select` programme directly above prints `both conditions: [[24.0, 26.0]]`. Place the checkpoint before the programme, or drop that line from the programme.
6. [E] `NumpyShapeComparison` uses "↙" and "↘" branch arrows. At 390 px the branches stack vertically, so the arrows point sideways at nothing (`shape-comparison-390.png`). Its bold figcaption title ("Same (2, 3) shape. Different neighbours.") is figure-title chrome; move it into the lead sentence.
7. [C] The memory lab opens before the write. The teaching state (99 visible in X through the view) needs a click. Consider opening with the write applied and an "Undo write" control.

## Verified clean
- All 23 programmes reproduce their printed output.
- Prose numbers recompute:
  - X[1, 0] = 24;
  - sensor means 24 and 26;
  - 18 × 0.25 + 20 × 0.75 = 19.5;
  - corrected rows [16, 16], [28, 28], [20, 20] with means 64/3;
  - the time-4 extension gives 88/4 = 22 and warm times [2, 4];
  - the practice gives totals [80, 65, 70] and days [0, 3].
- The lab models agree with NumPy:
  - a basic slice is a view at offsets 0/16/32;
  - copy and integer-array selections own new storage;
  - the right-aligned broadcast rule, including the (3,) vs (3, 2) failure and the (3, 1) − (3,) → (3, 3) case;
  - reduction groups and keepdims shapes.
- Library statements checked:
  - int8 overflow;
  - `/=` raising on an int array;
  - `X[[0, 2]][:, 0] = 7` leaving X unchanged;
  - `allclose` broadcasting;
  - ddof=1 unbiased for the variance only;
  - `.T` reversing more than two axes;
  - the Frobenius default norm;
  - `np.where` evaluating the division first;
  - `np.vectorize` not compiling.
- Every blueprint outcome is taught. No raw TeX, no literal undefined/null in learner text (the NaN hits are prose about NaN), no console errors, no JSX comma-text defects. The practice uses its own fixture (meters and gains), not the sensor data.

## Corrections

Fixer: topic author (improve mode, scoped to this record), 2026-11-27. Files changed: the topic entry, `NumpyFigures.jsx` (rewritten as the lesson's drawing file), `numpy-foundations-labs.jsx` and `.css` (rewritten), `numpy-foundations-model.js`, `numpy-foundations-deeper.jsx` and `numpy-foundations-examples.js`. No shared component or stylesheet was edited.

All drawings are now SVG on the page background, at most 360 units wide with a smallest label of 13 units, sized in em of the reader's text (`--np-w`). They follow the reader's font and shrink to the column only while labels stay at 12 px or more. Colour vocabulary (recorded at the top of `numpy-foundations-labs.css`): sensor A amber, sensor B blue, neutral charcoal for values that belong to no single sensor, a dashed unfilled outline for a value reused by broadcasting, a pale outline for the selection, salmon with a drawn x for a missing value or a shape mismatch.

### Material findings
1. **Overflow at 390 px.** Fixed. `numpy-foundations-deeper.jsx`: "probabilities or replacement", "the NumPy version", and the other slash pairs in the deeper branches ("save and load", "loadtxt and savetxt", "means and scales", "mean and scale", "symmetric or Hermitian", "smaller or larger", "matmul and @") rewritten as words. Document width is 390 at 390 px with a 32 px default font, in every lab state swept (`fix-evidence/browser-results.json`).
2. **Fixed px sizes.** Fixed. `.numpy-lab { font-size: 14px }` and every px label size are gone. Lab text, controls, code lines and readouts inherit the prose size in em; drawing labels are SVG units scaled with an em-based width. Smallest rendered label per drawing with a real 32 px default font: 12.4 px at 390, 24.4 px at 768, 26.8 px at 1280, for all eight figures and four labs; no label under 12 px (`fix-evidence/minfont.txt`). Code text in labs names its font ("JetBrains Mono", "Fira Code", ui-monospace, monospace).
3. **Broadcasting's canonical picture.** Fixed. New `NumpyBroadcastFigure` before the rule list in §4:
   - shapes aligned from the right, with the stretched axis marked "(1) → 3";
   - each operand drawn in the result's footprint: offsets stored once in the top row, dashed ghost copies at times 1 and 2, "dashed cells: reused, not stored";
   - the result with out[2, 1] traced: X[2, 1] = 32 and the dashed 4 at time 2, an arrow back to the stored 4, and "32 − 4 = 28".

   The numbered rule list now walks through the drawing. The broadcast lab draws the same picture live for all five cases: the per-time (3, 1) column with ghosts across sensors; the (3,) mismatch marked in salmon with no result; the scalar with both axes stretched; and (3, 1) − (3,) with both operands ghosted into (3, 3). Every result cell is selectable and traces its two stored sources.
4. **Strides not drawn.** Fixed.
   - New `NumpyStridesFigure` in §3, before the memory lab: X's grid with byte offsets above its six-slot buffer (A and B slots alternating in their identity colours) and two jump arrows, "axis 1: +8 B, next sensor" and "axis 0: +16 B, next time". The term strides is defined in the prose after it, before the lab and the programme.
   - The memory lab draws picked's arrows landing on slots 0, 2 and 4 with "+16 B" jumps for the view, and a separate contiguous buffer with "+8 B" jumps for the copy and the integer-array selection.
   - The transpose view on the same buffer is drawn in §6, where transpose is taught; drawing it in §3 would use X.T before it is introduced. `NumpyShapeComparison` now shows X.T, strides (8, 16), and X.reshape(2, 3), strides (24, 8), each as its grid over the identical buffer row. The shapes programme prints `np.shares_memory` and both strides tuples to confirm them.
5. **§9 workflow as a sentence list.** Fixed. The numbered list is replaced by two drawings with prose walk-throughs:
   - `NumpyValidityFigure`: raw 4 × 2 with the NaN cell → cellwise finite mask → `valid` [True, False, True, True];
   - `NumpyReportFigure`: clean table with its kept labels 0, 2, 3 → minus offsets with ghost rows → calibrated table → per-time mean bars against the 23 °C line, the warm bar at time 2 → contrast rows: kept labels 0, 2, 3 against renumbered 0, 1, 2, where "time 1" is wrong because time 1 was dropped.

   The first §9 checkpoint (shapes, corrected rows, warm time) is removed because the drawings now show its answer; the time-4 extension checkpoint stays.
6. **Lab card chrome.** Fixed.
   - The topic's own `Lab` wrapper is removed; the labs use the shared `Investigation`, whose kicker and title are visually hidden. Each lab's question is a lead sentence in the prose before it.
   - Controls sit in one row directly under the drawing, then the code line, then one live readout sentence.
   - The nested transfer disclosures and their solutions are removed, with the process-style lab notes. Their questions became "try next" prose after each lab, because the body answers them (shape comparison in §6, view writes in §3, square result in §4, keepdims after the reduction lab). Moving them to practice would have put answered questions there; the independent practice already exercises each idea on its own data (meter task, diagnose checkpoint).
   - Selection lab: the transpose and reshape options are removed (they are taught in §6, which has its own drawing), leaving the six selections taught in §2.
7. **Diagnose checkpoint answered by the memory lab.** Fixed. The checkpoint now uses a new object and setting that no lab state reaches: a float64 daily meter table `usage`, `by_meter = usage.T`, then `by_meter[2] *= 1.5`. The learner must decide that a transpose is a view and that an in-place multiply on one of its rows writes into meter C's column. The memory lab has no transpose case and no in-place multiply. The §6 drawing shows that X.T shares X's buffer: the principle the learner applies, not the setup. Behaviour run with NumPy 2.4.4: `np.shares_memory(usage, usage.T)` is True and `usage[:, 2]` is multiplied. `fix-evidence/check-practice-leaks.py` finds none of the setup or answer phrases (`usage.T`, `by_meter`, `*= 1.5`, `scaled`, `shares_memory(usage`) outside the checkpoint, and none in the memory lab's reachable cases.

### Diagram and illustration gaps
1. Broadcasting as a stretched singleton axis: drawn (finding 3).
2. Strides over one buffer: drawn in §3 and in the memory lab; transpose and reshape on the same buffer in §6 (finding 4).
3. Sensor report pipeline: drawn in two figures (finding 5).
4. Weighted sum (§7): drawn. `NumpyWeightedFigure` replaces the one-row table. X × w, with w stored once and ghosted at times 1 and 2, gives the (3, 2) contributions; then X @ w as three stacked bars (A amber, B blue) summing to 19.5, 25.5 and 31.5, shape (3,).
5. Third axis (§5 deeper): drawn. `NumpyRunsFigure`: runs = np.stack([X, X + 2]), shape (2, 3, 2), two run grids with a down arrow along each time axis, and `runs.mean(axis=1)` = [[24, 26], [26, 28]], shape (2, 2). The prose adds `axis=(0, 1)` = [25, 27]. Values run with NumPy 2.4.4.

### Minor findings
1. **Green in topic CSS.** Fixed. The `#9bab8a` borders went with the old stylesheet. `NumpyShapeComparison` no longer imports `scientific-concept-visuals.css`; sensor B is blue (`#8fbcd8` family). The `.sci-sensor-b`, `.sci-reading-cells` and `.sci-shape-*` rules in that shared stylesheet are now used by no lesson; removing them is a shared change left to its owner.
2. **Sensor identity only in the last figure.** Fixed. Amber A and blue B start in `NumpyDataDiagram` and carry through every grid, buffer slot, lab and result that belongs to one sensor. The selection lab's whole-row result visibly keeps A beside B.
3. **Process language.** Fixed. The version sentence now describes the output ("The printed outputs come from Python 3.12 with NumPy 2.4"). "Retain useful earlier material", "preserves more advanced tools for later revision", "The browser models make no performance speedup claim", "explorer" and every "This model supports only…" note are removed or rewritten.
4. **Section index omissions.** Fixed: the index lists all twelve sections; anchors unchanged.
5. **§2 checkpoint answered by the programme above it.** Fixed. The `both conditions` lines are removed from the `select` programme (rerun). The paragraph on combining conditions uses a different example, `X[(X[:, 0] < 20) | (X[:, 1] > 30)]` (times 0 and 2, run), and the checkpoint's own expression appears only in its answer.
6. **Branch arrows and bold figure title.** Fixed. `NumpyShapeComparison` is redrawn as two stacked drawings with no arrow glyphs and no figcaption title; the lead sentence before it states the comparison.
7. **Memory lab opens before the write.** Fixed. It opens with `picked[1] = 99` applied; one toggle button switches between "Undo write" and "Write 99".

### Code and verification
- Programmes changed: `select` (combined-condition lines removed), `broadcast` (time offsets named `t`, matching the lab), `shapes` (prints `np.shares_memory` for X.T and the reshape, and their strides). All 23 programmes (11 foundations, 12 reference) were run with Python 3.12.8 and NumPy 2.4.4 by `fix-evidence/run-examples.mjs`: 23 of 23 reproduce their printed output exactly (`fix-evidence/examples-results.json`).
- New numbers recomputed with NumPy 2.4.4: strides (16, 8), (16,), (8, 16), (24, 8) and (8,) for X, the view, X.T, the reshape and the copies; runs means [[24, 26], [26, 28]] and [25, 27]; X * w and X @ w; the finite mask, `valid` and per-time means [16, 28, 20]; `usage.T` sharing and its in-place write; `X[(X[:, 0] < 20) | (X[:, 1] > 30)]` keeping rows 0 and 2.
- `node scripts/find-jsx-comma-text.mjs` on the topic, `NumpyFigures.jsx`, `numpy-foundations-labs.jsx` and `numpy-foundations-deeper.jsx`: no findings.
- Practice leaks: `fix-evidence/check-practice-leaks.py` reports none (`fix-evidence/practice-leak-results.json`).
- Rendered checks on a private build (`dist-fix-numpy`, port 5974) in an Edge persistent profile with `default_font_size` 32 (computed html font 32 px) at 1280 × 900, 390 × 844 and 768 × 1024. Eight figures and four labs; 106 lab states per width (every select option × toggle × selectable cell). Results: document width equals the viewport at all three widths; no console errors; no SVG text outside its drawing or overlapping other text; no literal undefined/null/NaN/Infinity outside the NaN cells of the §9 drawings (`fix-evidence/browser-sweep.cjs`, `browser-results.json`). The reviewers' checks were also run: boxedge found no text crossing a box edge. Wordbreak found only line breaks after the hyphen in "one-dimensional" and "self-differences" in lab readouts, which are not mid-word breaks (`wordbreak.txt`); coordinates in readouts and drawings use a no-break space so "[1, 0]" never splits. Arrowtext flagged only the visually hidden lab title of the memory lab (clipped by the shared `Investigation`, not painted), so there is no visible stroke through text. Screenshots: `fix-evidence/*.png`.

## Closure

Closure reviewed: 2026-11-27, by the original reviewer, on the closure server http://localhost:4799. That server is a build of `dist-review3` at 17:13, after the last numpy source edit at 17:03. Verdict: **ACCEPT**.

**Checks run.** Edge persistent profile with `default_font_size` 32. Computed `html` font size confirmed 32px at 1280×900, 390×844 and 768×1024. Scratch: `scratchpad/closure/df3/np/`.
- **Page overflow (material 1):** 0 at all three widths.
- **Text size (material 2):** smallest text is 12.4 px at 390 px in all eight figures and all four labs. Nothing is under 12 px. Lab text and controls follow the reader's size.
- **Broadcasting (material 3):** `NumpyBroadcastFigure` (`closure-broadcast-figure-390.png`) shows right-aligned shapes with "(1) → 3", the offsets stored once with dashed ghosts, and out[2, 1] traced to "32 − 4 = 28". The broadcast lab draws ghosts live. I inspected the per-time (3, 1) state: right [2, 0] = 3, so 32 − 3 = 29.
- **Strides (material 4):** checked in NumPy 2.4.4. The §3 figure has +8 B / +16 B jumps, and the memory lab has the view's +16 B arrows onto slots 0, 2 and 4, opening with the write applied. X has strides (16, 8), X.T (8, 16) and the reshape (24, 8), which matches §6.
- **§9 workflow (material 5):** drawn. Its bars are drawn to scale from zero: widths 128 / 224 / 160 = 8 per °C for 16 / 28 / 20, against a 23 °C line. The kept labels 0, 2, 3 are contrasted with renumbered labels.
- **Labs (material 6):** the labs use the shared wrapper. Each has a lead question and one control row under the drawing, and the nested transfer solutions are gone.
- **Practice (material 7):** the new diagnose checkpoint (`usage.T`, `by_meter[2] *= 1.5`) appears only in its own prompt and answer, and no lab state reaches it. Its claim holds in NumPy 2.4.4: `shares_memory` is True and only column 2 is scaled.
- **Diagram gaps 4–5:** drawn. The `runs.mean(axis=1)` figure reads [[24, 26], [26, 28]], which recomputes.
- **Minor findings:**
  1. no green: amber/blue/neutral/salmon only;
  2. sensor identity is coloured throughout;
  3. no process wording found;
  4. the section index has 12 entries;
  5. the `select` programme no longer prints the §2 checkpoint's answer, and `X[(X[:, 0] < 20) | (X[:, 1] > 30)]` keeps rows 0 and 2 as stated;
  6. `NumpyShapeComparison` is stacked, with no arrow glyphs and no figcaption title;
  7. the memory lab opens with the write applied.
- **Programmes:** all 23 reproduce their printed output (Python 3.12.8, NumPy 2.4.4).
- **Label checks and sweep:**
  - boxedge: none;
  - wordbreak: only line breaks after the hyphens in "one-dimensional" and "self-differences";
  - arrowtext: only the memory lab's visually hidden title, which the shared wrapper clips;
  - capture text–text hits: a cell's coordinate and value lines touching, and the runs figure's two-line caption — neither is a visible overlap;
  - lab sweep at 390 px: nothing outside a lab box, no raw tokens, no console errors.
- **Other:** `NaN` appears only in prose and in the drawn NaN cell. The JSX comma-text check finds nothing.

Remaining: none blocking. One cosmetic note: at 390 px the native select truncates the longest broadcast option label ("One offset per time, wit…"), which is ordinary select behaviour.
