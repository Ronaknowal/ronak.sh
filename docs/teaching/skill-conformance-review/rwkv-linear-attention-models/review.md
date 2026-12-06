# RWKV & Linear Attention Models — skill-conformance review

Reviewed: 2026-12-04, source as of commit eca8a984 plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed: `src/learn/data/topics/rwkv-linear-attention-models.jsx` (called "the topic file" below); every `src/learn/components/lesson-labs/Rwkv*.jsx`, `rwkv-flow.css` and their data; `public/learn-code/rwkv-linear-attention-models/`. All date from September to 5 October 2026.

Build checked: `dist-review111` on http://localhost:4798, started 2026-12-04 11:53. Every source is older, so the rendered page was judged as current source.

Ledger: revision 4, content and implementation complete 2026-10-05; all content hashes match. **No unfinished plan or redesign.** `reading-flow-revision.md` still ends with an old "next action", but `reading-flow-integration-closure.md` in the same folder closes it. Add a closing line to the revision record.

Classification: **rework of every drawing and all the mathematics typesetting.** The prose order is sound and stays. Findings 1, 2 and 5 touch the whole page, so they are not a list of small fixes.

## Programme reruns

Python 3.12.8, NumPy 2.4.4, torch 2.6.0+cu124; nothing installed.
- Run here: `delta-memory-operators.py`, `linear-memory-operators.py`, `linear_memory_mechanisms.py` (its JSON is identical), `rwkv-weighted-state.py`, `author_calculations.py` (floats within 1e-6).
- `trajectory_memory_models.py` (319 s) reproduces every count on the page (other floats within 2e-5).
- The output comment `# [2.  4.  2.5 3. ]` matches real output.
- **Cannot run here:** `goose-transformers-state.py` and `rwkv_checkpoint_state.py` need a local checkpoint and arguments. No output is shown for either.
- No shown output is hand-written or re-serialised.

## Material findings

1. [E] **Every teaching drawing scrolls sideways.** With a 32px default font, about 42 drawings are 1120px wide inside a scrolling box at 390, 768 and 1280, with the instruction "Scroll this drawing sideways…". Cause: `min-width: 35rem` in `rwkv-flow.css:3` and `RwkvFlowScroll` (`RwkvFlowDrawings.jsx:11`). Removing the minimum width alone is not enough: labels would be about 10 to 12px at 390. Fix: recompose each drawing so it fits its column at every width with labels of at least 12px, then delete the scroll box and its instruction.
2. [E] **Almost all equations are raw text.** About 40 lines print forms such as `y_t = Σ_{i≤t} a_{ti} v_i`, `S_{t−1}`, `M_new`, `R^(p×d)` and table headers `q̄_t`. Topic file lines 43, 65–91, 195–221, 270–308, 314, 347–392, 423–431 and 688. Fix: typeset them with KaTeX, as the other lessons do.
3. [B] **Words run together.** In the topic file: "sizes1,2,3" (166), "equals1" (237), "adding2 and 5" (299), "as7" and "as2" (324), ":§§3" (397, 762), "2-to 16" (487), "seed 17's18" (523), "point31" (556), "giving(2×3" (608), "equal3" (678), "retrieval3" (688), "stores32²" (714), "core:6×4" (720). Also "add[3,0], not[5,0]", "RWKV-4-style,17" and "Prediction−2". Fix: add the spaces, then search the rendered text for any letter followed directly by a digit.
4. [D] **Practice answers are on the page** (topic file §10, lines 592–759).
   - Practice 1: the summary lab can reach it. Use a case outside the lab.
   - Practice 2: the collapsed-history drawing (`RwkvFlowDrawings.jsx:528`) gives the same S=10, z=2, result 5. Change the numbers and the histories.
   - Practice 4: the constant-value lab and text answer it. Ask something new about forgetting.
   - Practice 5: the address lab reaches it (initial ±6, angle 90, target 4, β .25). Use values the lab cannot set.
   - Practice 6: §6 "why a longer key can overshoot" (336) and its lab have the exact case and answer. Change the case.
   - Practice 7: §8 explains the sum and count. Practice 9: §6 and §8 describe the test. Practice 10: §7's fair-measurement list (445) is the answer. Give each a new scenario that the text does not settle.
5. [E] **Lines and labels cover each other, and some drawings are wrong** (`RwkvFlowDrawings.jsx`). Fix these while recomposing:
   - Summary (117): the old-S wire runs through the old-z cells; `new S` (140) and `write k̄vᵀ` (135) are struck.
   - Transcript (87): the `v = …` labels are struck, and arrowheads point into × from the Σ line.
   - Chunk (156): a wire runs through the [V,1] cells; `combined numerator` (182) is struck.
   - Delta (222): `new memory` (248) and `correction β error kᵀ` are struck.
   - Blocks (303): `current normalized x` (308) and `μr; Wr` are struck.
   - Gradient (348): dashes run through labels and `target 6` (357).
   - Goose block (433): wires run through `shift+map` (460), `first-layer value` (461), the mix equation and the note "w,a; κ̂,k̃ from k".
   - Sequence compression (546): `EK: …` (551) is struck.
   - Row-gate drawing: the arrow passes through the gate cells, and κ̂ is drawn as "κˆ".
   - Also struck, found by a check of every drawing at 390: `÷`, `v = 2`, `v = 8`, `v = −1` (RWKV-4 weighted read); `q̄ᵀS` and `q̄ᵀz` touch their circles (summary); `Sᵀ = [2,8]`, `z = [1,1]` (gradient); `μk; Wk`, `μv; Wv`, `a,b,p state`, `Wr′ → σ`, `Wv′ contracts`, `next-token scores` (blocks); `k1, k3`, `k2`, `coordinate 1` (address plane); `one outer write`, `u rows`, `stored S′` (matrix block); `decayed M`, `removal tile`, `new M` (Goose); `Wk: fourfold expansion`, `Wv: contract` (Goose channel); `phase`, `key at 0°` (rotation); `fit`, `validation`, `assessment` (split); `45×16 computed features`, `16 pooled features`, `15 classifier scores`, `W₁₄₁₆` (classifier).
   - Boundary (338): `scale p` (340) and `reset → zero` (344) overlap.
6. [B] **Internal and author wording reaches the learner.** Plot titles "rwkv4; seed 17" and "positive_kernel; seed 17" (`RwkvTrajectoryFlow.jsx:207`), "equal 14 px per unit" (`RwkvFlowDrawings.jsx:430`), the file name `author_calculations.py`, "The author executed these programs" (topic file 513), "not executed in the content revision" (576–580), "We predeclared 100 full-batch epochs" (507), "supplied", "retained", "fixture", "frozen", "recorded" and "inspected 5 October 2026" (71, 109, 181, 255, 443, 465, 541–547). The linked `data-provenance.md` has joined words and author language. Fix: plain subject wording; model names as the text gives them; rename the file.
7. [E] **Select text is cut off and tables scroll.** "Position 1–4" and "Write 2–3" are cut off at every width with a 32px font; widen the selects. About ten tables scroll sideways at 390 (`min-width: 26rem`, `rwkv-flow.css:16`). Fix: fewer columns or stacked rows; remove the minimum width.
8. [C] **Controls change things in other labs.** All controls are within one screen of their own lab's drawing. But 24 of 45 also change drawings and tables more than a screen away, so earlier walk-through figures stop matching their prose. Fix: static worked figures, or a separate state for each lab.

## Diagram and illustration gaps

1. [Material] **Carrying state across a chunk boundary** — `RwkvBoundaryDrawing` is text in boxes. Proposed: two chunks of tokens with a cut between them; the actual arrays (S, z, the previous token for the shift, and the small forgotten part) drawn as cells crossing the cut; beside it, the same second chunk started from zeros with its different output.

## Minor findings

1. Three controls change nothing from the opening state: "Reset summary fixture", "Reset address fixture", and "Initial memory coordinate". Hide or disable a reset with nothing to reset, and make the coordinate choice visibly select something.

## Verified clean

- Recomputed: transcript 4.25, the RWKV-4 table, the Goose matrices, gated-linear-attention outputs, delta interference, cache bytes, and .545239. Practice 3 and 8 are not answered in the body.
- Links resolve; `find-jsx-comma-text.mjs` prints nothing; no console errors; no page-level overflow at 390, 768 or 1280 with a 32px default font.

Evidence: measurements and captures were made with a real 32px default font in the session scratchpad, `review/dl1619/rwkv/`. No images are kept in this folder; every finding names its file and label.

## Corrections

Made 2026-12-04. The prose order, section anchors and lab IDs are unchanged.

1. **Drawings scroll sideways — fixed.** Every drawing is redrawn at its measured column width (`rwkv-schematic.js` lays out, `rwkv-drawing-specs.js` holds the content, `RwkvShared.jsx` paints). A row that does not fit continues on the next line. The scroll box, its instruction and the minimum width are gone.
2. **Raw-text equations — fixed.** Display equations use the shared maths component and switch to a stacked form in a narrow column. Symbols in paragraphs, captions, table headings and practice are typeset too.
3. **Run-together words — fixed.** The rendered text was scanned for letters followed by digits; the remaining matches are names such as float32.
4. **Practice answers on the page — fixed.** All ten practices have new numbers or a new situation, and every answer was recomputed. Practices 3 and 8 were not leaked, but have new numbers as well. `practice-leak-check.cjs` read 440 body blocks and 7,099 lab states plus the served programmes. It found no practice answered; its eight matches are single numbers that occur in unrelated lab states.
5. **Lines and labels cover each other — fixed.** Wires run only between rows or past a node's whole label area. The Goose removal address is named in words, so no accent has to be drawn. Wrong wiring was replaced, not adjusted.
6. **Internal and author wording — fixed.** `data-provenance.md` is rewritten. Programme changes are limited to docstrings and message text; a syntax-tree comparison shows the same code.
   - `author_calculations.py` is now `continuation_checks.py` and the old file is **deleted** from `public/learn-code/rwkv-linear-attention-models/`. Nothing in `src`, `public` or `scripts` uses the deleted file; the other matches are same-named files of other lessons. The renamed programme was rerun and reproduces `investigation-checks.json` within 1e-6.
   - `scripts/prepare-rwkv-assets.py` would have copied the old file back from the draft folder, along with two older texts, so those three names were removed from its list. The copy in `docs/teaching/drafts/` is untouched.
7. **Cut-off selects and scrolling tables — fixed.** Position choices are buttons. The one remaining select is wide enough for its options. Tables wrap, then become labelled cards.
8. **Controls change other labs — fixed.** Each lab has its own copy of the worked case. The worked figures beside the prose are static.

Diagram gap, carrying state across a chunk boundary — drawn. Two chunks with a cut between them; S, z, the last input and the running sum and count cross the cut; a second branch starts the same chunk from zeros. All numbers come from a small stream computed in `boundarySpec`.

Minor: a reset button is disabled when there is nothing to reset. The initial-memory choice is replaced by two sliders, and that lab draws the write that reads them.

**Not run here:** `goose-transformers-state.py` and `rwkv_checkpoint_state.py` need a local model checkpoint. No output is shown for either.

**Not changed:** the older verifiers `scripts/check-rwkv-flow-source.mjs` and `scripts/verify-rwkv-flow-*` describe the previous drawings and will not pass on this revision. `RwkvMemoryLabs.jsx` and `RwkvMechanismFigures.jsx` are not used by the page.

Checks, with a real 32px default font: every lab swept at 390, 768 and 1280 (4,255, 1,912 and 1,912 states). No label under 12px, outside its drawing, overlapping another label, or touched by a line, arrowhead or fill. No drawing or table scrolls sideways, no clipped text, no console errors. The largest gap from a control to anything it changes is 823px of 844 at 390, 609 of 1024 at 768 and 609 of 900 at 1280.

The closing line this review asks for in `reading-flow-revision.md` was not added, because the ledger pins that file by hash; `reading-flow-integration-closure.md` and this record close it.

## Closure (round 1, 2026-12-04)

**Verdict: not accepted. Three blocking defects**, all in the drawings. The other findings, the minor and the diagram gap are closed, apart from the wire defect in item 2.

Checked `dist-review122` on port 4794. Every topic source is older than the build start (15:27:41).

### Blocking

1. **The hand paths are drawn upside down** (`RwkvTrajectoryFlow.jsx`, `PathDrawing`, line 50). In `movement_libras.data` y grows downwards. Recomputed from the raw rows with y drawn upwards: 24 of 24 "clockwise arc" rows turn anticlockwise, and 24 of 24 "anti-clockwise arc" rows turn clockwise.
   - Affected drawings: the four labs that use `PathDrawing`, `rwkv-fitted-source`, `-edit`, `-order` and `-cut`. No other drawing on the page shows a path.
   - Fix: put y = 0 at the top, in the point mapping, the tick labels and the drag handler's inverse mapping. Name the x and y axes and say that y is measured from the top.
   - Text to update with it: the "Its y" slider (a larger y now moves the point down), the note under the drawing, the section 8 paragraphs "classify a two-dimensional hand path" and "Coordinates are mapped by the fixed rule", and "What a row means" in `data-provenance.md`, which do not give the direction of y. No sentence says a path rises or falls. "Mirror … left–right", "curved swing" and "vertical zigzag" stay correct. Model inputs and stored results do not change.
2. **Crossing wires imply wrong connections** (`RwkvShared.jsx`, `Schematic`). A wire painted later cuts the vertical end of an earlier wire about 13px above its arrowhead. The arrowhead is then left hanging under the other wire and looks as if it comes from that wire.
   - `complete-boundary` at 768 and 1280: the z and last-input arrows into "continue" seem to come from "second chunk". This is the drawing made for the diagram gap.
   - `matrix-version` at 768 and 1280: the u and write arrows into "× u by row" seem to come from "old S".
   - `goose-block` at every width: the k arrow seems to come from w, and the value arrow from a.
   - The same cut occurs in `block` (time and channel mixing), `complete-boundary` at 390, and `transcript` at some widths.
   - Fix: keep the vertical that ends in an arrowhead whole and break the horizontal it crosses, or leave enough stem below the crossing. Then check every drawing at every width.
3. **The path drawing in `rwkv-fitted-source` is announced as "Hand path of 45 points, point NaN selected"** (its `aria-label`). Fix: leave out the point when none is selected.

### Minor

- The retention lab says "after 1 later updates" at λ = .5.
- Table cards add a colon after a question mark: "Changes when a new sequence arrives?:".
- Practice 3: "Storing the bonus too would wrongly give A = −16 and B = 9.5" is true only if the bonus is stored at the second write alone. Stored at both writes it gives −12 and 10.5. Say which.
- Goose lab: the erase row (0.6, 0) has no input for the erase strength a. The values of a appear only in the text below.
- The caption of `matrix-version` prints "bonus u" without typesetting the symbol.

### Checked

- **Equations:** the display equations were looked at as rendered at 390 and checked against the worked numbers. No KaTeX error, clipping or overflow at 390, 768 or 1280.
- **"[object Object]":** none in text, attributes or CSS-generated content. The only generated text is the colon after card labels.
- **Practice:** all ten answers recomputed; they are correct apart from the Practice 3 wording above. I read the body for leaks and compared answer numbers with every lab state visited. The matches were unrelated numbers.
- **Labs, real 32px default font:** all 29 labs at 390 and 1280; the six classifier labs at 768. No label overlap, struck label, clipped text or page overflow. Largest control gap: 823 of 844 at 390, 609 of 900 at 1280, 484 of 1024 at 768 (classifier labs only).
- **Programmes:** `delta-memory-operators.py`, `linear-memory-operators.py`, `rwkv-weighted-state.py` and `linear_memory_mechanisms.py` run; `mechanism-results.json` is identical. `continuation_checks.py` reproduces its results within 1e-6. The section 8 result table matches `trajectory-results.json`.
- **Ledger proposal:** all current hashes match. Differences are only in `previousRevisions`.

**Coverage limits:** the 23 other labs were looked at in their opening state at 768 but not swept. Four labs at 390 and six at 1280 reached the time limit before every slider combination. At 1280 I looked at six figures and measured the rest by script. `trajectory_memory_models.py` was not retrained. The two checkpoint programmes cannot run here.

Evidence: session scratchpad, `closure/dl19/`.

## Corrections (closure round 1)

Made 2026-12-04. Model inputs, programmes and stored results are unchanged.

**Blocking**

1. **Hand paths drawn upside down: fixed.** y = 0 is at the top in the point mapping, the tick labels and the drag handler. The axes are named, and the note under the drawing says that x is measured from the left and y from the top. The sliders are now "Its x, from the left" and "Its y, from the top". Both section 8 paragraphs and `data-provenance.md` give the direction of y. In the rendered page, the three class 4 (anti-clockwise) and three class 5 (clockwise) validation paths turn as their names say. A point dragged 20px right and 50px down moves 20px and 50px.
2. **Crossing wires: fixed.** Where two wires cross, the vertical one stays whole down to its arrowhead and the horizontal one is broken (`rwkv-schematic.js`, painted by `Schematic`). A dot still marks a real join. Every drawing that uses `Schematic` was laid out at the three column widths (350, 692 and 760px), and those with crossings were looked at.
3. **"point NaN selected": fixed.** The point is left out of the `aria-label` when none is selected.

**Minor, all five fixed:** "1 later update"; no colon after a question on table cards; Practice 3 now says the bonus is stored at both writes (A = −12, B = 10.5); the Goose lab draws the erase strength a = [0.6, 0.2] between the removal address and the erase row; u is typeset in the `matrix-version` caption.

**Label sweep, real 32px default font, no time limit reached:** all 29 labs at 768; at 390 the four labs that were cut short, at 1280 the six; the Goose and classifier labs at all three widths. No label overlap, struck label, clipped text, bad value or page overflow. Largest control gap: 823 of 844 at 390, 609 of 1024 at 768, 532 of 900 at 1280 in the labs swept there. Practice numbers matched only as unrelated values in lab states.

**Not swept again:** the other labs at 390 and 1280. Their wire paths are the same as in the review; only the openings at crossings are new.

**Left alone:** the label checker reports "loss" in the learning curves as outside its drawing. Only the empty top of its text box is; the word is fully visible.

## Closure recheck (round 2, 2026-12-04)

**Verdict: accepted.** All three blocking items and all five minors from round 1 are closed. No regression found.

Checked `dist-review129` on port 4795 with a real 32px default font. Every topic source is older than the build start (20:04:32).

1. **Hand paths: closed.** y = 0 is at the top and both axes are named. The note, sliders, section 8 and `data-provenance.md` give the direction of y. The signed area of the drawn points matches the class name for all three class 4 (anti-clockwise) and all three class 5 (clockwise) validation paths. Dragging a point up moves it up, at 390, 768 and 1280.
2. **Crossing wires: closed.** I looked at every drawing that uses `Schematic` at 390, 768 and 1280, in its opening state. Every arrowhead keeps its stem, and the wire it crosses is the one that breaks. A script found no horizontal wire touching another wire's vertical, at any width.
3. **"point NaN selected": closed.** The label is "Hand path of 45 points" when no point is selected.
4. **Minors: closed.** "1 later update"; no colon after a question on table cards; Practice 3 recomputed (A = −12, B = 10.5); erase strength a is drawn in the Goose lab; u is typeset in the `matrix-version` caption.

**Regressions:** the Goose lab was swept again (122 states at each width) with no label overlap, struck label or clipped text; largest control gap 453 of 844 at 390. No page overflow, sideways scrolling, KaTeX error or page error at any width. `find-jsx-comma-text.mjs` prints nothing. All current hashes in `ledger-row-proposal.json` match; the differences are only in `previousRevisions`.

**Minor, not blocking:** where a wire turns a corner right beside a crossing, only about 2px of it shows between the corner and the gap (`transcript`, "weight" arrow, at 768 and 1280). The connection can still be read.

**Not swept again:** labs other than the Goose one.

Evidence: session scratchpad, `closure/rwkv2/`.
