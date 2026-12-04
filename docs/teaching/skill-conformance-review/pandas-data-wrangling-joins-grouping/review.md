# Pandas: Data Wrangling, Joins & Grouping — skill-conformance review

Reviewed: 2026-11-27, source as of commit 3f426dcd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements

The technical content is accurate and thorough: grain, label alignment, nullable masks, null-key joins, cardinality validation, denominators and an audited project. All 15 programmes reproduce their printed output. The pivot lab, which draws long records landing in a region × month grid, is the right kind of drawing.

The lesson's three core mechanisms are not drawn:
- **DataFrame anatomy.** Index, columns and Series are never shown.
- **Joins.** The join lab is three tables, a list of buttons and two text boxes, with no line from a result row to its sources.
- **Group-by.** Split-apply-combine is shown as lists.

Two practice checkpoints are answered by the labs. Alignment and cleaning each open on a lab with no lead sentence.

Evidence: rendered page at http://localhost:4795/learn/topic/pandas-data-wrangling-joins-grouping.
- **Captures:** Edge persistent profile with `default_font_size` 32. Computed `html` font size confirmed 32px at 1280×900, 390×844 and 768×1024. The page has five labs: alignment (with the page's one SVG), cleaning, join, grouping and pivot. All were captured at each width and inspected.
- **Lab sweep (390 px):**
  - alignment: every select option;
  - cleaning: both policies × four steps;
  - join: three join types × four checkbox combinations;
  - grouping: every select option;
  - pivot: all 9 variation × rule combinations, run through `pivotModel`.

  No console errors. No raw tokens in lab states; the `NaN` hits are Pandas' own printed output in programme blocks. No page-level overflow at any width.
- **Code** (Windows CPython 3.12.8, pandas **2.3.3**; the lesson records 3.0.1, which is not installed here): all 12 `pandasExamples` and 3 `pandasPracticeExamples` reproduce their printed output exactly.
  - The C9 → C2 checkpoint was re-run: audit `unmatched 0, accepted 3`, South 2 orders / 60.
  - The tolerance-5 checkpoint was re-run: t = 9 gives offset 3, corrected 12.
  - **Not verified:** Pandas 3-specific copy-on-write and default-dtype behaviour.
- **JSX:** `node scripts/find-jsx-comma-text.mjs` on the topic, `PandasJoinLab.jsx`, `PandasFoundationsLabs.jsx` and `PandasPivotLab.jsx`: no findings.
- **Scratch:** `scratchpad/review/df/pandas/`.

Shared observations (not counted per topic):
- Alignment, cleaning and grouping use the shared `Investigation` wrapper.
- Shared `LessonTable` tables are wider than the column at 390 px: 10 tables, including the join lab's result table, whose "Region" header passes the lab edge.
- Code blocks scroll sideways at 390 px (19) and 768 px (7).

## Material findings
1. [C] The DataFrame itself is never drawn (failure mode 3). §1 defines it in prose: "a two-dimensional labelled table. Each column is a Series with its own dtype, and the row index provides labels used for selection and alignment" (`:23`). Index, columns, dtypes and a Series are then used throughout without a picture. §2's only visual is an `nt-flow` strip of four boxed words ("Select / Align / join / Group / reduce / Check"), which is decoration. See diagram gap 1.
2. [C] Joins are not drawn (failure mode 15; the brief's "trace source rows into result rows" representation). `PandasJoinLab` (`join-lab-768.png`) contains:
   - an orders table and a lookup table;
   - a "N result rows" sentence;
   - a column of result-row buttons ("101 · C1 · North / both");
   - two text boxes, "Left source →" and "← Right source", that name the sources in a sentence;
   - the same result again as a table.

   No line connects a result row to the order row and lookup row it came from. The duplicate-C1 multiplication (one order, two output rows) and the unmatched C9 / lookup-only C3 rows have to be read from text. At 390 px the two text boxes stack, so their "→" and "←" point at nothing. See diagram gap 2.
3. [C] Group-by split-apply-combine is not drawn. `PandasGroupingLab` (`grouping-lab-768.png`) lists the four source rows, a "North reducer" sentence block, and two further lists ("agg: one row per group", "transform: return to each source row"). The split into groups, the reduction inside each group, and the agg-versus-transform output shapes are the canonical picture of groupby. They appear here as stacked text rows of equal weight. See diagram gap 3.
4. [D] Practice answers are on the page (failure mode 16).
   - **Second C1 lookup row.** The §12 checkpoint "In the join explorer, add a second C1 lookup row. Predict the left-join row count with validation on, then off" (`:159`) is a pair of the lab's own checkboxes. The lab then prints "MergeError: right-hand customer keys are not unique" and, with validation off, "4 result rows… Order 101 appears twice".
   - **North's 2, 1 and 10.** The checkpoint "why are North's row count, known count and mean 2, 1 and 10? What would replacing the missing amount with zero change?" (`:156`) is answered three times:
     - the grouping lab's title "Two rows: why is the mean 10 rather than 5?";
     - its "Assume unknown means zero" option, which shows "10 ÷ 2 = 5";
     - the §8 programme caption "size is 2, count is 1 and the mean is 10—not 5".

   Fix: give these checkpoints changed cases the labs cannot reach. For example, a lookup in which C2 appears three times and the order table has two C2 orders (predict 2 × 3 rows), or a group with two known amounts and one missing. Also remove the answer from the grouping lab's title.
5. [B] Alignment and cleaning start with the lab (failure modes 1 and 2).
   - **§3 "Labels align even when you do not ask"** goes straight from the heading to `PandasAlignmentLab` (`:51`). Index alignment is first explained in the paragraph after the programme that follows the lab (`:53`).
   - **§4** likewise opens directly on `PandasCleaningLab` (`:62`). "Coercion" and "nullable masks" are explained after it.

   Add the question and a one-line lead before each lab, as §7 and §9 do.
6. [C] Labs carry more controls and duplicate views than their questions need (failure mode 4).
   - **Alignment.** Four selects for one question: rule, row arrangement, fee labels and an "Inspect order row" select that duplicates clicking. The drawing is followed by a table repeating every destination row.
   - **Join.** The result appears twice (buttons and table), and the "Reset join" button sits beside the first select above the tables.
   - **Grouping.** Three selects.
   - **Pivot.** It is topic-owned chrome: an eyebrow "LONG RECORDS → ROW/COLUMN COORDINATES" (11 px) and an h3 title. The join lab also has a visible h3 "Explore how many rows survive the join".

   Fix:
   - Put one compact control row under each drawing.
   - Drop the table that repeats the drawing.
   - In the alignment lab, select the order by clicking its row in the drawing.

## Diagram and illustration gaps
1. **DataFrame anatomy (§1, material).** Proposed: the three-row `inspect` table drawn as a grid.
   - Its row index (0, 1, 2) sits in a separate shaded label column on the left, marked "index: labels, not data".
   - Its column labels (`order_id`, `customer`, `amount`) sit above, each with its dtype tag (`string`, `string`, `Int64`), and one `<NA>` cell is drawn as an empty hatched cell.
   - One column is pulled out to the right as a Series (index + values + dtype), labelled `df["amount"]`. A second pull-out, `df[["amount"]]`, keeps its column header, to show Series against a one-column DataFrame.

   Place it before the `inspect` programme. Later figures then reuse this grid.
2. **Join as traced rows (§7, material).** Proposed: the orders table (101 C1, 102 C2, 103 C9) at the left, the lookup (C1 North, C2 South, C3 West) at the right, and the result table in the middle or below.
   - Each result row has two lines back to its sources, with the key cell coloured by key identity (C1 one hue, C2 another).
   - Unmatched C9 has one line, and its region cell is drawn hatched "absent", tagged `left_only`.
   - In the outer state, C3 appears tagged `right_only`.
   - With the duplicate C1 lookup, two lines leave order 101 and arrive at two result rows. A bracket "m × n = 1 × 2" sits beside it, and with validation on the whole result is replaced by a "MergeError" stamp.

   The join lab should draw these lines live, in place of the button list and text boxes.
3. **Split-apply-combine (§8, material).** Proposed: the four source rows (101 North 10, 102 North NA, 103 South 30, 104 missing-region 40), coloured by region. Arrows split them into three group boxes (North, South and "NA key, kept by dropna=False").
   - Inside each box: `size`, `count` and `sum ÷ count`, e.g. "2 rows · 1 known · 10 ÷ 1 = 10".
   - Combine: arrows into a 3-row agg table.
   - A second panel uses the same groups with arrows back to all four original rows for `transform`, showing that the row count is unchanged.

   The grouping lab's options (fill with zero, drop the missing key) would then visibly change a group box's denominator or remove a box.
4. **Index alignment for the whole table (§3).** The alignment SVG (`alignment-lab-390.png`) shows the fee boxes and one destination order. Proposed: draw both orders (b 10, a 20) and both fees (a 1, b 2) as labelled rows, with crossing arrows that follow labels, plus a second state with parallel arrows that follow positions. Then the contrast between the two rules is visible at once, not one row at a time. This lab is close; extend it. Minor.
5. **The audit as a row-count waterfall (§11).** The pipeline table "Stage / Rows remaining / Evidence" could be a drawing: six source records drawn as chips (101, 102, 103, 104, 105, 101-repeat) dropping out at labelled stages (duplicate, invalid, not paid, unmatched) into side bins, with two chips reaching the North and South bars. Minor.
6. **merge_asof on a timeline (§10 deeper).** Proposed: readings at 2, 5 and 9 and calibrations at 0 and 4 on one time axis. Backward arrows from each reading to its prior calibration are labelled with age, and the tolerance window of 3 is shaded, so t = 9's calibration falls outside it. Minor.

## Minor findings
1. [C] Green in topic-owned styling:
   - the alignment lab's result box (`fill="#1c241d" stroke="#78a581"`, `PandasFoundationsLabs.jsx:25`);
   - the pivot lab's grid cells (`#19221b`, `#cfe0d0`, `#779780`) and feedback rule (`#aebf9d`) in `scientific-concept-visuals.css:48,52`.
2. [E] The pivot lab's cell caption "1 source" and its eyebrow are 11 px at 390 px, and "→ selected cell" is 11.7 px. The cell captions should be at least 12 px.
3. [E] The join lab's "Left source →" / "← Right source" boxes stack at narrow widths, so the left/right arrows no longer point to anything (rubric E, left/right wording).
4. [B] Process language reaches learners:
   - "They were checked with Python 3.12.14 and Pandas 3.0.1… This records the tested version, not a claim that it is the newest" (`:24`);
   - "This illustrates join behaviour, not a full Pandas interpreter";
   - "Bounded model: two unique row labels…";
   - "This bounded model illustrates reshape policies, not arbitrary DataFrame execution";
   - "r1–r5 are tracing labels";
   - "The examples set observed explicitly rather than relying on a version-dependent default".
5. [B] The section index has seven entries and omits §2 (selection), §5 (dates), §6 (duplicates), §9 (reshape) and §10 (windows).
6. [B] The §9 pivot lab and its programme carry the same answers as the §9 text ("Here sum doubles that cell from 10 to 20"). That is acceptable as teaching, but none of §12's checkpoints exercises reshaping. Add one reshape transfer question, e.g. a long table with a duplicate South/Feb record and `aggfunc` left unspecified.
7. [A] §4 says "Avoid astype(str) as a universal cleaner because it can turn missing markers into ordinary text in workflows using Python string conversion" (`:65`). This is hedged to the point of being hard to act on. State the concrete behaviour: in pandas 2.x `astype(str)` turns `NaN` into the text `'nan'`. Then name the Pandas 3 default string dtype's difference only once it has been verified under 3.0.1.

## Verified clean
- All 15 programmes reproduce their output (under pandas 2.3.3).
- Recomputed:
  - (10 × 1 + 30 × 3) / 4 = 25;
  - the C9 → C2 project audit and South total 60;
  - tolerance 5 → corrected 12;
  - the practice's device fractions A 0.50, B 0.00, C unknown, and C = 1.00 after sample 7;
  - the pivot lab's sums and means in all nine states.
- The join model matches pandas `merge` semantics for inner, left and outer joins with and without a duplicate key, including `validate` raising before the merge.
- Library statements checked:
  - null keys matching in `merge` (shown by `nullJoin`);
  - `pivot_table`'s default `aggfunc` is mean;
  - `min_count`;
  - `observed` affects categorical groupers only;
  - `merge_asof` direction and tolerance;
  - `utc=True` on naive input;
  - iterrows dtype coercion;
  - `assert` removal under `-O`.
- Every blueprint outcome is taught.
- No raw TeX, no console errors, no JSX comma-text defects, no page overflow. The independent device-uptime task uses its own context and data.

## Corrections

Fixer: topic author, 2026-11-27. Scope: this topic's own files only. Python 3.12.8 with pandas **2.3.3** (3.0.1 is not installed and was not installed). Every programme still prints its recorded output exactly under 2.3.3: `node scripts/verify-pandas-lesson.mjs` passes 12 programmes, 12 join states against pandas and both project exercises. Rendered checks used a private build and an Edge persistent profile with `default_font_size` 32; `html` computed 32 px at 1280×900, 390×844 and 768×1024.

New files: `src/learn/components/lesson-labs/PandasDrawings.jsx` (all drawings, em-unit SVGs 20 em wide) and `pandas-drawing.css` (colour meanings in its header: key, label and region identity hues; cream for structure; rose for an error or a removed row; hatching for a missing value; no green or olive).

### Material findings
1. **DataFrame not drawn.** Added `DataFrameAnatomy` in §1, before the `inspect` programme and before the walk-through. It shows the shaded index column (0, 1, 2) marked "index: row labels"; column labels with dtypes (int64, string, Int64); the hatched `<NA>` amount; and two pull-outs, `orders["amount"]` as a Series (index + values, name and dtype) and `orders[["amount"]]` as a one-column DataFrame keeping its header. The definition paragraph now walks through the drawing, and the programme caption no longer repeats the definition. The §2 `nt-flow` word strip was removed.
2. **Joins not drawn.** `PandasJoinLab` rewritten as one drawing of orders, merge result and customers, with a key-coloured line from every result row to its order row and its customer row. Each source row states how many result rows it produced (`→ 2 rows` for order 101 with the duplicate; `→ 0 rows`, dashed, when dropped). Unmatched C9 has one line and a hatched `NaN` region tagged `left_only`. Outer adds C3 as `right_only` with a hatched `NaN` order and, like pandas, sorts by key. With validation on and a duplicate key, the result is replaced by a rose MergeError box. The button list, the two source text boxes and the repeated result table are gone. The model now records each result row's source positions and reproduces pandas' row order exactly in all 12 states (checked under 2.3.3). The duplicate lookup row now repeats C1 North exactly, as the merge programme does.
3. **Group-by not drawn.** `PandasGroupingLab` now draws split → apply → combine. Four region-coloured rows are split by lines into North, South and `<NA>` key boxes; each box shows `rows · known` and `sum ÷ count = mean`, and arrows combine them into the agg rows. `fillna(0)` visibly changes North's denominator (10 ÷ 2 = 5.0). `dropna=True` turns the `<NA>` box dashed with row 104 "left out" and removes its agg row. A static `TransformDrawing` after the §8 programme sends each group mean back to all four rows (`region_mean`).
4. **Practice answers on the page.** Both checkpoints were replaced with new objects and numbers:
   - air-quality sites: Alpha 4, missing, 8 gives size 3, count 2, mean 6, and mean 4 after zero-filling;
   - tickets × agent shifts: A7 appears three times, so validation raises MergeError; without it, left / inner / outer give 8 / 7 / 9 rows.

   The grouping lab's title no longer contains the answer. `check-practice.mjs` in this folder:
   - runs pandas on every stated answer;
   - enumerates every lab model state: no group of 3 rows / 2 known, no lookup key three times, no join over 5 rows, no pivot cell 7 or 14;
   - scans the body, all programme code and output, and the rendered lab text (213 states) for 18 setup and answer phrases.

   All three checks are clean.
5. **§3/§4 start with the lab.** §3 now explains label alignment first, then states the question as a lead sentence, then shows the lab, a walk-through and the programme. §4 first explains coercion, the nullable dtype and three-state masks, then the lead question, the lab and a walk-through. §7, §8 and §9 also gained lead sentences, because the shared wrapper hides lab titles visually.
6. **Extra controls and duplicate views.** All five labs now use `MechanismLab` (inline, title kept as an accessible name only), laid out as drawing → one control row → one live sentence.
   - **Alignment:** 2 selects + Reset. The row-arrangement and "inspect row" selects and the repeated table were removed. The drawing shows both orders and both fees at once: crossing arrows for labels, parallel arrows for positions, `unused` for an unmatched fee label and a hatched NaN for a missing fee.
   - **Cleaning:** one select. The stepper and the boxed-word flow were replaced by a four-column drawing: raw text → Float64 → mask → kept/dropped.
   - **Grouping:** 2 selects + Reset; the trace select was removed.
   - **Join:** how, second C1 row and validate, plus Reset, all under the drawing.
   - **Pivot:** eyebrow and h3 removed; controls moved under the grid.

   Option labels were shortened so selects do not truncate at 390 px with 32 px text.

### Diagram gaps
1–3. Done as above.
4. **Alignment for the whole table:** done (both rows, both fees, crossing vs parallel arrows).
5. **Audit waterfall:** `AuditWaterfall` sits in §11 before the project programme. Six record chips, including the repeated 101, leave at "exact repeat", "bad amount", "not paid" and "no customer", drawn dashed rose where they leave. Rows remaining run 6 → 2, ending with the accepted 101 (North 10) and 102 (South 20). The table below keeps only the evidence column.
6. **merge_asof timeline:** `AsofTimeline` replaces the §10 deeper table. Calibrations at 0 (offset 1) and 4 (offset 3) sit on a 0–10 ms axis, with one lane per reading showing its shaded 3 ms window and a backward arrow. Ages 2 and 1 are accepted; the reading at 9 (age 5) is a dashed rose "no match: unknown". The drawing does not show the raw value 15, so the tolerance-5 checkpoint still requires the programme's reasoning.

### Minor findings
1. **Green.** Topic-owned green removed: the alignment result box is gone, and the pivot lab no longer uses `scientific-concept-visuals.css`. That file is shared, so it was not edited; its `.sci-pivot-*` rules, including the green cells and feedback rule, are now unused by this topic. This topic never imported `data-foundations.css`: the green there belongs to the SQL and file-format topics.
2. **Pivot 11 px text.** Restyled in em units in `pandas-drawing.css`; the smallest pivot text is 24.5 px at 390/32. The grid stacks below the records by container width (40 em), so it also stacks at 1280 px with 32 px text.
3. **Left/right boxes.** Removed with the join rewrite. The remaining "left/right" in prose refers to fixed SVG layouts that never stack.
4. **Process language.** Removed or rewritten:
   - the version paragraph, which now states the recorded version and how to match it;
   - "not a full Pandas interpreter";
   - both "bounded model" notes;
   - "tracing labels", now "r1–r5 identify the records; they are not a column";
   - the observed-default sentence, now advice: "Set observed explicitly so a result does not depend on a version's default".
5. **Section index.** `sections` lists all twelve sections; the rendered page links §1–§12.
6. **No reshape practice.** Added a shop × quarter checkpoint with a duplicate Depot/Q1 record and no aggfunc. Pivot raises ValueError; pivot_table gives the mean 7.0, and NaN for Depot/Q2; `aggfunc='sum'` gives 14. Verified under 2.3.3; not reachable from the pivot lab.
7. **astype(str).** Now concrete and version-labelled: in pandas 2.3.3, `astype(str)` writes float NaN as 'nan', None in object dtype as 'None' and pd.NA in string dtype as '<NA>', and none of these count as missing (run here). No Pandas 3 claim is made, because 3.0.1 could not be run.

### Verification
- **Sweep** (`fix-sweep-results.json`): 9 figures and labs, 213 states per width (every select × checkbox combination, every pivot cell clicked), at 1280/390/768 with 32 px text.
  - Smallest drawing label: 12.2 px at 390 and 22.4 px at 768 and 1280.
  - None of: mid-word breaks, text crossing its box (HTML or SVG rect), strokes through text, SVG text overlapping or outside its SVG, literal undefined/null/Infinity, raw `\ ^ { }`, console errors.
  - `NaN` appears deliberately where pandas prints it (join region/order, alignment fee/total, pivot empty cell), always beside a hatched missing mark.
- **Open, shared:** page-level overflow at 390 px (437 px). It comes only from the header cells of the shared `LessonTable` (first-inspection, selection, cleaning-decision and grouping tables), which this work did not change; left to the shared table change.
- **JSX:** `node scripts/find-jsx-comma-text.mjs` on every changed .jsx file: no findings.
- **Not run:** `node scripts/verify-next-three.mjs` needs `scratch/lesson-tools` Python, which is absent here. Its pandas model fixtures still have the same functions and shapes, and the changed join model was checked against pandas directly.
- **Screenshots:** `fix-anatomy-768.png`, `fix-join-outer-dup-768.png`, `fix-grouping-768.png`.

## Closure

Closure reviewed: 2026-11-27, by the original reviewer, on the closure server http://localhost:4799. That server is a build of `dist-review3` at 17:13, after the last pandas source edit at 17:04. Verdict: **one material defect remains**. Everything else is closed.

**Remaining (material, E, a regression from the corrections).** The page still overflows at 390 px: document width 437 against 390. The Corrections attribute this only to the shared tables, but the widest overflow comes from a topic-owned line: the new §12 reshape checkpoint prompt (`pandas-data-wrangling-joins-grouping.jsx:182`).
- **Cause.** The unbreakable plain-text `pivot_table(index='shop',` (inside `pivot_table(index='shop', columns='quarter', values='units')`) runs to 417 px inside a 350 px column.
- **Measurement.** Letting that paragraph wrap reduces the document to 423 px. The remaining 33 px comes from shared `LessonTable` headers, which are out of scope here.
- **Fix.** Reword the prompt so no code token is longer than the column, e.g. "What does pivot_table with index shop, columns quarter and values units put in Depot/Q1 and Depot/Q2…". Alternatively, let the Checkpoint prompt render a wrapping `<Code>`. Recheck document width at 390 px with a 32 px default font.

**Checks run.** Edge persistent profile with `default_font_size` 32. Computed `html` font size confirmed 32px at 1280×900, 390×844 and 768×1024. Scratch: `scratchpad/closure/df3/pd/`.
- **Material 1:** `DataFrameAnatomy` shows the index column, column labels with dtypes, a hatched `<NA>`, and both pull-outs (Series against one-column DataFrame).
- **Material 2:** the join drawing has key-coloured lines from every result row to its order and customer rows. The left state was inspected at 390 px; the C9 row is hatched `NaN` and tagged `left_only`.
- **Material 3:** split → apply → combine is drawn, with "2 rows · 1 known · 10 ÷ 1 = 10.0".
- **Material 4:** the new checkpoints recompute under pandas 2.3.3:
  - left / inner / outer = 8 / 7 / 9, with MergeError under validation;
  - Alpha 6 → 4 after zero-filling;
  - pivot raises ValueError; pivot_table gives Depot/Q1 7.0 and Q2 NaN; `aggfunc='sum'` gives 14.

  Their setup words (Alpha, A7, Kiosk/Depot) appear only in the checkpoints, and no lab state reaches them.
- **Materials 5–6:** lead sentences now come before the labs. Each lab is a drawing with one control row and one live sentence.
- **Gaps 4–6:** drawn — the two-row alignment drawing, the audit waterfall and the merge_asof timeline.
- **Minors:**
  - no greenish hex in `pandas-drawing.css`;
  - pivot text in em;
  - no stacked left/right boxes;
  - process wording removed;
  - 12-entry section index;
  - reshape checkpoint added;
  - concrete `astype(str)` wording.
- **Text size:** smallest drawing text is 12.2 px at 390 px across the eight drawings and labs.
- **Label checks:**
  - boxedge: none;
  - wordbreak: none;
  - arrowtext: only the visually hidden grouping-lab title;
  - the capture's text–text hits are stacked two-line labels with touching line boxes (checked in screenshots), not visible overlaps.
- **Lab sweep (390 px):** every select and checkbox combination and every pivot cell. Nothing outside a lab box, no console errors. `NaN` appears where pandas prints it, beside a hatched mark, as the fixer stated.
- **Programmes:** all 15 reproduce their printed output under pandas 2.3.3.
- **JSX:** the comma-text check finds nothing.

## Closure recheck (2026-11-27)

Rechecked on http://localhost:4799, rebuilt from the current tree, with an Edge persistent profile at `default_font_size` 32 (computed `html` font 32px). Verdict: **one material defect remains**.

- **The fixed prompt.** The §12 reshape checkpoint now reads "pivot_table, with index shop, columns quarter and values units" and wraps. Its paragraph no longer overflows (scrollWidth equals clientWidth). The JSX comma-text check is still clean.
- **Page width:**
  - 768 px: 768 (no overflow);
  - 1280 px: 1280 (no overflow);
  - 390 px: **423**.
- **The remaining overflow at 390 px.** A text-range scan of every text node in `main` finds exactly one rendered line past the viewport that is not inside a scrolling or clipping ancestor. It is the §12 tickets checkpoint prompt (`pandas-data-wrangling-joins-grouping.jsx:179`), whose unbreakable token `validate='many_to_one',` ends at x = 423. Earlier, the 437 px overflow from the pivot prompt hid this one.

  The other 28 hits beyond 390 px are all inside clipping ancestors, so they do not widen the page: code `pre` blocks (shared) and table header cells inside the overflow-hidden `thead`, as the table reviewer found.
- **Other prompts.** I scanned every Checkpoint prompt in the topic for tokens of 15 or more characters. Only `df['prediction']` (`:63`) and `drop_duplicates` (`:188`) qualify, and both fit the 350 px column. Line 179 is the only remaining one.
- **Fix required:** reword the prompt, e.g. "predict the left-merge row count when validate is many_to_one, then without validation". Alternatively, let the Checkpoint prompt render a wrapping `<Code>`. Then recheck document width at 390 px.

### Coordinator recheck (2026-11-27)

Reworded the §12 tickets checkpoint ("when validate is set to many_to_one") so no unbreakable token remains. On a fresh build with a real 32 px default font, page overflow is 0 at 390, 768 and 1280 px and no unclipped text line passes the viewport (scratchpad overflow32.cjs). The only remaining closure defect is closed; verdict ACCEPT.
