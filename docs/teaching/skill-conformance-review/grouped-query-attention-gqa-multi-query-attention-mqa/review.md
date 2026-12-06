# Grouped-Query Attention (GQA) & Multi-Query Attention (MQA) — skill-conformance review

Reviewed: 2026-12-04, source as of commit eca8a984 plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed: `src/learn/data/topics/grouped-query-attention-gqa-multi-query-attention-mqa.jsx`; `src/learn/components/lesson-labs/GroupedQueryFlowLabs.jsx`, `GroupedQueryFlowFigures.jsx` and their CSS; `public/learn-code/` and `public/learn-assets/grouped-query-attention-gqa-multi-query-attention-mqa/`. Line numbers without a file name refer to the topic file.

Build checked: `dist-review111` on http://localhost:4798, started 2026-12-04 11:53. Every source is older, so the page was judged as current source.

Ledger: revision 4, content and implementation complete; every recorded file hash matches. **No unfinished plan or redesign.**

Classification: **reading-flow rework.** The order of ideas and the prose can stay. The labs of §§3–7 and nearly all drawings must be redesigned: 30 or so labs repeat about a dozen drawings and change each other.

## Programme reruns

Python 3.12.8, NumPy 2.4.4, torch 2.6.0+cu124; nothing installed. The page names Python 3.12.14, NumPy 2.3.5, torch 2.14.0+cpu.
- The inline NumPy programme (179), `grouped-attention-cache.py` and `mechanism-calculations.py` run; the quoted values reproduce. The SDPA and einsum blocks (86, 198) are fragments and say so.
- `author-calculations.py` runs in 69 s. Parent update 171 and selected updates 41/45/42 reproduce. Test RMSE here is .015625/.018268/.025224; the page gives .015617/.018268/.025224. The page says last digits can change, which holds.
- **The five rollout points (line 313) sit in a code block but are not stdout**: they are rounded and typed by hand, under the file name `…-example-07.txt`. See finding 5.

## Material findings

1. [C] **Labs repeat drawings and change each other.** The budget drawing appears 4 times, mean conversion 5, the permission grid 3, the memory table 3, the movement path 5, the shared gradient 2. Copies share state (`GqaLessonProvider`), so 47 of 58 controls at 390, and most at 1280, change drawings and readouts more than a screen away, up to 45,000 px. Worked figures then no longer match the numbers printed beside them, and readouts refer to "the compact cache shown elsewhere". Fix: one lab per mechanism with its own state and only the controls its question needs; keep the worked figures fixed.
2. [E] **Drawings and tables scroll sideways at every width.** Drawings are 800–1060 px in a 350–760 px column, with the note "↔ Scroll this connected drawing sideways". At 1280 the value columns, group 1, the total payload and the output map are hidden. The results table is 1306 px, and the fitted-head table also scrolls. Fix: recompose for the column, stack panels, remove the note.
3. [D] **Practice answers are on the page, in a lab or in a programme** (lines 436–582). Give each task new numbers and a new situation:
   - Practice 1: line 63 says an orthogonal query is unaffected and other groups never are; keep only the counting part, or ask something else.
   - Practice 2: the "weights stay, outputs move by their own mass" result is at line 67.
   - Practice 3: `mechanism-calculations.py`, shown in full on the page, computes this exact case under `practice`, and `mechanism-fixtures.json` stores the answer.
   - Practice 4: §4 (98–102) and §5 (204) work the same 2-row mask and the same API error.
   - Practice 5: §6 (256–262, 243) states the extra control, the selection data and the lossless condition.
   - Practice 6: §7 (339–343) and its lab use 0.2, 0.7, 3 and −1 and print −0.1.
   - Practice 7: the Amdahl lab reaches fraction .4, factor 4 and prints 1.429.
   - Practice 8: §7's drawing and text (393–395) use 32 query heads, 2 KV heads and 8 devices and print eight copies.
   - Practice 9: §6 (288, 306, 315) states both errors.
4. [E] **Lines cross labels** in most drawings (`GroupedQueryFlowFigures.jsx`): `head0` is overprinted by a double arrow in every conversion drawing (426); all eight `Device n: one replica` titles, plus `V0` and `Local queries 8–11` (78); `Key map`, `Value map`, `Stored K`, `Stored V`, `Constructed two-coordinate example`, `Actual attention write` (90); `Rotated current queries`, `Rotated unique keys`, `New slot2…`, `Append beside…`, `Occupied group0…`, `Four transient head outputs` (380); `sum ÷ √2`, `Allowed IDs…` (332); `Separate matching matrices…` (9); `Add both writes…` (254); `Allowed keys…` (290). At slider ends `slot1` overlaps `−2` (444). Fix: route lines around labels; check every control value.
5. [D] **Typed numbers presented like output** (line 313). Fix: show them as a small table labelled "rounded", or print them from the programme and show the real stdout.
6. [E] **Words and numbers run together** in drawing labels: `rows0 and1`, `row1`, `Shared group0 keys`, `ID0`, `ID31`, `IDs0,1; new ID2`, `slot2`, `head0`, `Map0`, `Bias1`, `Projected row0`, `Reader0 weight a0`, `a0u0 = 0.6`, `Head0: actual…`; also `q x × k x`. Fix: add spaces and real subscripts.
7. [E] **Select options are clipped at 390**: the group choice ("2: two readers per group" needs 380 px, has 268), the head and record selects, and "Head 0". Fix: shorter options or a full-width select.
8. [B] **Process words reach the learner.** "supplied", "fixture", "declared", "frozen", "retained", "recorded", "original" (18, 36, 37, 56, 63, 79, 92, 94, 117, 188, 200, 204, 206, 231, 242–250, 291, 310, 315, 321, 325, 331, 407, 419, 606, 614, 615); labels "Supplied x", "Same supplied rows"; readouts "three frozen model arrays", "this float64 fixture". `data-provenance.md` is an authoring note ("Research/write phase", "this packet"). Line 217 says "The real forecast program already owns projection… Reuse it… do not rebuild", which is an instruction to an author. Rewrite for learners and rename `author-calculations.py`.
9. [E] **Internal file names**: code headers `…-example-01.py`, `-02.txt`, `-03.py`, `-05.py`, `-07.txt`, `-08.sh`. Raw `d_k` (27) and `W_h` (240). Fix each.

## Diagram and illustration gaps

1. [Material] MHA, GQA and MQA side by side (§2) — currently one drawing behind a select, so the topic's central comparison is never visible at once. Proposed: the same eight query heads drawn three times, wired to eight, two and one K/V heads, in group colours, with the stored K/V blocks drawn to size beneath; stacked on narrow screens.

## Minor findings

1. Cache sizes 80, 10 and 1.25 GiB (129) are only a table; three bars drawn to scale would show them.
2. The published trade-off plot names its axes in a list under the plot instead of on the axes.
3. The three continuation plots have y labels that touch the axis.
4. Table captions repeat the section heading.
5. Wide KaTeX displays scroll inside their own box (known shared follow-up).

## Verified clean

- Recomputed: the opening read, all four grouped reads, conversion outputs, payload bytes, parameter counts (5,042 / 4,442 / 4,142), speed model and practice answers.
- Links and downloads resolve; `find-jsx-comma-text.mjs` prints nothing; no console errors; no page-level overflow at 390, 768 or 1280 with a real 32 px default font; no drawing label below 12 px; no clipped HTML text at 390 apart from the selects.
- Inside each lab, every control is within one screen of that lab's own drawing.

Evidence: measurements and captures are in the session scratchpad, `review/dl2023/gq/`. No images are kept in this folder.

## Corrections

2026-12-04. Section order and headings are unchanged outside the practice section. The old `GroupedQueryFlow*` files are replaced by `src/learn/components/lesson-labs/grouped-query-reading-flow/`.

1. **Labs.** 18 labs replace 29. Each has its own drawing and its own state; no control changes another lab. Merged: the payload labs, the conversion labs, the permission labs, the memory-table labs, the gradient labs and the movement labs.
   - Reduced on purpose: free editing of every conversion key and value became one slider for how different the two memories are. Appending and removing cache records became one slider for how many are stored. Attached-ID editing became a choice of stored order. The layer count is fixed at 80.
   - The learned-array tables became 13 coloured strips. One control prints every number of a strip.
2. **Scrolling.** All drawings are laid out at the measured column width. Tables wrap and then become labelled cards.
3. **Practices.** All nine are replaced by new tasks and all answers were computed. The old practice answers are gone from the checking program and its results file. Practices 5, 6 and 7 still apply rules that the lesson teaches; their cases are not on the page.
4. **Labels.** No line, arrowhead or fill touches a label in any swept lab state.
5. **Rollout points.** Now a table labelled as rounded. The output shown under the NumPy program is real stdout.
6. **Run-together words.** Labels rewritten with spaces and real subscripts.
7. **Selects.** One remains and takes the full row; the others are buttons.
8. **Process words.** Listed lines rewritten. `data-provenance.md` is rewritten for learners.
9. **File names.** Every code block has a descriptive name. `author-calculations.py` is now `hand-forecast-study.py`, and `mechanism-calculations.py` is now `grouped-attention-checks.py`. Their result files are renamed to match.

Diagram gap: section 2 shows MHA, GQA and MQA together, with the same eight readers wired to eight, two and one stored heads.

Minors: cache sizes have scaled bars; published plot has axis titles; continuation curves share one plot; captions no longer repeat headings; equations are split and sized to the column.

Programs: all three ran here with Python 3.12.8, NumPy 2.4.4 and PyTorch 2.6.0. `hand-forecast-study.py` chose the same updates (171; 41, 45, 42), with test errors equal to the page except for the last digits of MHA. The page's study numbers still come from the stated PyTorch 2.14.0 run.

Hand path direction: both drawings of the hand path (next point and rollout) now put small y at the top, as in the recording, and name their axes. The text about direction matches. Model inputs and results are unchanged; neither drawing has drag handles.

## Closure

2026-12-04, round 1. Independent closure reviewer. Build `dist-review127` on http://localhost:4796, started 19:50:21; every topic source is older. **Verdict: one blocking defect, then accept.**

### Blocking

1. **Section 6, the sentence after the mean-memory lab (`gqa-mean-memory`) is false.** It says: "Now lower the difference between the two memories. The gap shrinks, and at zero it is gone". With the starting queries the lab prints:

   | Difference | Reader 0 moves by | Reader 1 moves by |
   |---|---|---|
   | 1 | 0.76 | 2.89 |
   | 0.75 | 0.88 | 1.75 |
   | 0.5 | 0.76 | 0 |
   | 0.25 | 0.44 | −0.45 |
   | 0 | 0 | 0 |

   Reader 0's gap grows first. Reader 1's gap closes at 0.5 and opens again. Required: rewrite the sentence to match the lab. For example, say that the gaps do not shrink steadily, that reader 1 keeps its answer at 0.5 only by coincidence, and that identical memories are what guarantee every answer. The lab itself is correct and need not change.

### Minor (do not block)

1. At 390 px with a 32 px default font, unspaced number lists break inside a number: `[0.33023845,0.66976155]`, `[0.33023845,0.33023845]`, `[0.66976155,−0.66976155]` (section 1) and `[0.422319,0.155362,0.422319]` (section 3). Add a space after each comma. `query/key/softmax/value` in the references breaks inside "value"; `CausalForecaster.forward` also breaks.
2. Practice 4 says the triangle "allows columns 1–5 for the first query". The lesson counts from zero, so this can be read as the last five columns. Say "the first five columns".
3. The text alternative of the validation-error plot says the MHA branch "starts low and stays low". The plot and the prose show it jump to 0.027 first.
4. At its starting state the next-point lab draws GQA's square over most of MHA's circle. Both values are printed below.

### Findings checked

- Material findings 1–9, the diagram gap and the five minors are closed. Finding 5 is now a table labelled as rounded.
- **Simpler labs:** nothing useful was lost. Queries, keys, values and wiring can still be edited freely in section 3. The difference slider, record count, stored order and fixed 80 layers each keep the comparison their text needs.
- **Practices:** all nine answers recomputed and correct. No answer appears in the body, drawing labels, lab states, programs, results or provenance page. Practices 5, 6 and 7 can be solved from the continued-MHA comparison, the gradient sum and the step-time formula.
- **Hand paths:** both drawings put small y at the top and name the axis. The points equal raw row 77, and the direction text matches.
- **Programs:** the inline NumPy program prints exactly the output shown. `grouped-attention-checks.py` writes a results file identical to the served one, and `grouped-attention-cache.py` runs. `hand-forecast-study.py` (77 s, PyTorch 2.6.0) chooses updates 171 and 41/45/42, with test errors 0.015625/0.018268/0.025224. The page's study numbers match the stored results, whose environment is the stated PyTorch 2.14.0. That version was not run here. The renamed study program differs from the committed one only in wording, names and the output file name.
- **Files:** all nine linked downloads are served and equal the files on disk. The old names are gone.
- **Hashes:** all 22 raw-byte SHA-256 values in `ledger-row-proposal.json` match.

### Rendered checks (real 32 px default font; 390, 768 and 1280 px)

- 18 labs, about 3,400 states at 390 px and 2,800 at each other width: no label touched by a line, arrowhead or fill, no overlap, nothing outside a drawing, no label below 12 px. A collision added on purpose was reported. Large grids were sampled (400 states per lab), and the 0.01-step sliders were sampled at 130 or 40 values.
- Largest gap between a control and anything in its lab: 730 px at 390, 508 px at 768 and 1280. No state is shared between labs.
- No page overflow on a direct load, no sideways drawing or table, no clipped select, no console errors. Only code blocks scroll. Drawings were also looked at in captures at each width.

Evidence: session scratchpad, `closure/gqa/`.

## Coordinator follow-up (2026-12-04)

The blocking sentence after the mean-memory lab now matches the lab: the gaps do not shrink steadily, reader 1 keeps its answer at 0.5 only by coincidence, and only a difference of zero is sure to close both. Recomputed from the lab's own arrays: at 0.5 the mean memory holds the value 2 twice, and reader 1's own output is also 2. Minors 1 (number lists), 2 (first five columns) and 3 (alt text) are corrected; minor 4 is left as it is.
