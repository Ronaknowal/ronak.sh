# SQL, Relational Data & Transactions for ML — skill-conformance review

Reviewed: 2026-11-27, source as of commit 3f426dcd plus working tree (lesson files `sql-relational-data-transactions-for-ml.jsx`, `SqlLabs.jsx`, `SqlFigures.jsx`, `sql-examples.js`, `sql-models.js` unmodified). Reviewer: independent.
Verdict: material improvements

The technical content is accurate and well scoped. It covers:
- grain, primary and foreign keys;
- three-valued NULL logic;
- join multiplicity (m × n);
- ON versus WHERE with a left join;
- `COUNT(*)`, `COUNT(col)` and `AVG`;
- parameter binding, explicit `BEGIN`/`COMMIT`/`ROLLBACK`, and ACID with honest limits.

All four programmes reproduce their printed output. The join lab's source highlighting and the transaction lab's pending/committed split match the blueprint's two visual jobs.

The weaknesses:
- Both practice checkpoints are already answered on the page.
- The two labs are framed cards with titles and controls above the drawing.
- The ON/WHERE stage difference and the per-sensor aggregation are never drawn.
- The relationship figure and the transaction lab use green.

Evidence: rendered page at http://localhost:4795/learn/topic/sql-relational-data-transactions-for-ml.
- **Captures:** Edge persistent profile with `default_font_size` 32. Computed `html` font size was 32px at 1280×900, 390×844 and 768×1024. Captures of the relationship figure and both labs at each width were inspected.
- **Lab sweep at all three widths:**
  - join lab: all 16 join × cutoff × placement × key combinations, each with every result row selected;
  - transaction lab: all 4 boundary × statement combinations, stepped to the end.

  No console errors. No page-level overflow. The `null` hits are the prose words "null-extended" and "null rules", not leaked values. No raw `_`/`^`/TeX.
- **Code** (Windows CPython 3.12.8, SQLite 3.45.3): `select`, `features`, `transaction` and `practice` all reproduce their printed output exactly. I recomputed the practice result independently: A (1, 1, 18.0), B (2, 1, 0.0), C and D (0, 0, None).
- **JSX:** `node scripts/find-jsx-comma-text.mjs` on the topic file, `SqlLabs.jsx` and `SqlFigures.jsx`: no findings.
- **Label sizes:** `minfont.cjs` at 390 and 768 px:
  - relationship figure: minimum 12.0 px;
  - join lab: 7 of 52 texts under 12 px (eyebrow and `small` "source row N" at 11 px);
  - transaction lab: 1 text under 12 px (eyebrow).
- **Scratch:** `scratchpad/review/alg/sql/`.

## Material findings
1. [D] Both closing checkpoints are answered on the page (failure mode 16).
   - **Repair challenge** ("moves the cutoff to WHERE, uses COUNT(*), replaces every missing mean with zero", `:130`). Each of its three answers is already stated:
     - WHERE drops the NULL-extended sensor: §5 `:79` ("NULL compared with zero is unknown, so C disappears"). The join lab's WHERE state shows it too.
     - `COUNT(*)` reports 1 for an unmatched sensor: §6 `:97` ("`COUNT(*)` would be 1"). It is also the join lab's aggregate table, where C has Rows 1, labelled `COUNT(*)`.
     - Zero imputation invents measurements: the §3 checkpoint `:60–61`.

     Only D (a second unmatched sensor) is new.
   - **Transaction-transfer checkpoint** ("A is debited outside BEGIN, then … rolls it back", `:133`). It is §7's own opening sentence: "If the debit commits but the credit fails, the total falls from 10 to 8" (`:102`). It is also a reachable lab state: "Commit each statement separately" + "Bug: invalid negative balance", step 5, shows "Total: 8 credits" and "Application calls ROLLBACK too late".

   Fix: change the cases the labs and body do not reach. For example:
   - a teammate who puts `r.value IS NOT NULL` in WHERE, which drops B's row;
   - `COUNT(DISTINCT s.room)`;
   - imputing the training mean;
   - for transactions, three accounts and a transfer that fails at its third statement, or a retry after an uncertain COMMIT acknowledgement.
2. [C] Both labs are cards, with controls above their drawings and more controls than the question needs (failure modes 1 and 4; `join-lab-390-32px.png`, `transaction-lab-1280-32px.png`).
   - **Chrome.** Each has a bordered panel, an 11 px eyebrow ("TRACE THE ROWS, THEN COUNT THEM", "ONE CHANGE, TWO STATEMENTS") and an h3 title.
   - **Join lab** (`SqlLabs.jsx:25–55`):
     - four selects sit above the sources;
     - "Reset join" sits below a second representation, the aggregate table, which is §6's material arriving early;
     - the result appears twice (row buttons, then grouped table);
     - the trailing `lesson-note` repeats instructions.
   - **Transaction lab:** its two selects and an instruction note sit above the drawing.
   - **Label sizes.** Interior labels are fixed px: the median is 13–15 px against 23 px prose at 390 px with a 32 px default. The join lab has seven texts under 12 px.

   Fix:
   - Drop the eyebrow, h3 and border, and put the question in the lead sentence.
   - Put one compact control row under each drawing.
   - Move the grouped table to §6, or make it the §6 figure (diagram gap 2).
   - Size labels in em so they track the reader's text size.
3. [C] The join lab's lineage disappears at narrow width (`join-lab-390-32px.png`). Below 620 px the sensor and reading lists stack, and the result-row buttons come after both. A highlighted source is then most of a screen above the row the learner just pressed, and no drawn connection links them. The blueprint's question, "Why did three sensors become four output rows?", depends on seeing the m × n fan-out. That fan-out is only described in text ("The extra A repeats every match for A"). See diagram gap 1.
4. [C] Green decoration and state colour (theme rule: no green/olive).
   - **Relationship figure:** reading rows have fill `#19221b` (dark green), a `#8da58e` sage branch rule and `#b7d4ba` mint IDs (`scientific-concept-visuals.css:29–31`).
   - **Transaction lab:** committed bars are `#6aaf83` green, with a `#699c7b` rule (`data-foundations.css:33,46`).

   The committed/pending distinction is meaningful, but it needs a non-green encoding. For example, committed in solid amber and pending in hatched or outlined amber, with the existing text labels.
5. [B/C] The relationship figure arrives after the prose that describes it, and carries a titled caption (failure mode 1, card chrome).
   - §1 gives the two tables as `LessonTable`s, then two paragraphs on primary key, foreign key, NULL and C. Only then does `SqlRelationshipDiagram` (`:28`) draw the same rows.
   - The figure opens with a bold title "One sensor can own several observations" and a subtitle, instead of a lead sentence.
   - The foreign-key relation is a "←" text glyph per lane, not a line from each reading's `sensor_id` cell to its sensor.

   Fix: draw the figure in place of the two tables, before the key paragraphs. Show each `sensor_id` cell in readings joined by a line to its sensor row, with "PK" and "FK" tags on the columns. Use the lead sentence instead of the bold title.

## Diagram and illustration gaps
1. **Join fan-out and lineage (§4, material).** Currently: source lists, a column of row buttons and highlight borders. Proposed: sensors at the left, readings at the right, and the four result rows in the middle.
   - Each result row has two drawn lines back to its sensor row and reading row, with the key cell hued by sensor identity (A, B and C each a hue).
   - C's row has one line and hatched "NULL fields".
   - In the duplicate state, two A sensor rows each fan out to r1 and r2, under a bracket "2 × 2 = 4 A rows".
   - At narrow width, stack sensors → result → readings vertically and keep the lines.

   Clicking a result row emphasises its lines. This replaces the button list.
2. **ON versus WHERE as stages (§5, material).** Currently: two code fragments and a lab select whose effect is read from counts. Proposed: two aligned pipelines at cutoff 0.
   - **ON:** the readings column has r2 (minute 10) struck out *before* matching. Matching then gives A–r1, B–r3 and C–NULL (3 rows).
   - **WHERE:** matching first gives A–r1, A–r2, B–r3 and C–NULL. The filter gate then strikes A–r2 (10 > 0) and C–NULL ("NULL ≤ 0 is unknown"), giving 2 rows.

   Label the gate position in each pipeline. Place it right after the two fragments.
3. **Aggregation to one feature row per sensor (§6, material).** Currently: the SQL text, programme output and prose about counts. Proposed: the cutoff-10 joined rows grouped by bracket per sensor. Beside each bracket, three tallies:
   - `COUNT(*)`: rows in the bracket;
   - `COUNT(reading_id)`: non-NULL IDs, ticked;
   - `COUNT(value)`: non-NULL values, ticked.

   Then AVG over the ticked values (A: (18 + 22)/2 = 20; B and C: NULL). C's bracket shows 1 row but 0 and 0. Arrows lead into the 3-row feature table. This is the picture the practice and its repair challenge depend on.
4. **Logical query stages (§2, minor).** Currently: an `ol.data-flow` strip of four boxed phrases (FROM/JOIN, WHERE, GROUP BY/HAVING, SELECT/ORDER BY). Proposed: the three-row readings table passing through `WHERE value >= 20`, where rows 1 and 3 are struck out and row 3 is tagged "unknown". It then passes through `SELECT`, where the `minute` column is greyed. The result is one row (2, A, 22).
5. **Statement timeline in the transaction lab (minor).** Draw the four statements (BEGIN, debit A, credit B, COMMIT/ROLLBACK) as a timeline. A bracket marks the transaction boundary in atomic mode and is absent in separate mode, and the current step is outlined. This would show where the boundary is, rather than only a step label.

## Minor findings
1. [E] Under INNER JOIN with WHERE placement, the join lab's verdict still says "The time predicate in WHERE removes null-extended rows". INNER produces no null-extended rows (`SqlLabs.jsx:48`). Condition the sentence on `join === 'left'`.
2. [A] "Verified with Python 3.12 and SQLite 3.53.1" (`:52`). This review reproduced every output on SQLite 3.45.3, so the outputs are not version-sensitive. The 3.53.1 identity could not be confirmed here. Keep the claim only if it has a receipt.
3. [E] Code blocks scroll sideways at 390 px: 8 blocks, the widest 847 px against a 348 px column (the transaction programme). At 768 px and 1280 px one block scrolls. These are code blocks, so this is acceptable but noted.
4. [B] §2's `executescript`/`PRAGMA`/`try…finally` reading note (`:50`) precedes the programme it describes. Good. The setup file itself appears only inside the first `PythonExample` files tab. Say where to find it.

## Verified clean
- Blueprint outcomes:
  - grain, keys and FK relationship (§1);
  - join multiplicity, NULL extension, predicate placement and aggregation (§§4–6);
  - parameterized cutoff features and explicit commit/rollback (§§6–7).
- All programmes match their printed output, and the practice solution matches an independent recomputation.
- The join model (`sql-models.js`) agrees with SQLite semantics at every swept state:
  - INNER/ON at cutoff 0 gives A–r1 and B–r3;
  - LEFT/WHERE drops C;
  - duplicate A doubles A's pairs.
- The ACID table's boundaries are stated with correct limits. "A failed statement is not a universal promise …" is correct for SQLite's default ABORT conflict resolution.
- No console errors, no page overflow, no literal undefined/NaN/Infinity, and no raw notation at any width. JSX comma scan clean.
- The prerequisite statement and the next-lesson bridge to Pandas are present. The deeper §8 branch is labelled where it begins.

## Corrections

Fixer: topic author, 2026-11-27. Evidence: `corrections/results.json` and six screenshots in `corrections/`; leak check `check-practice-leaks.mjs` (this folder). All checks used the final source, built to its own dist and served on its own port, with an Edge profile whose default font size is 32 px.

### Material findings
1. **Practice answered on the page.** Both checkpoints were replaced with tasks the body and labs never reach. The main exercise is unchanged because it was not flagged.
   - **Repair challenge.** It now uses the practice data at cutoff 5 and two new edits:
     - `WHERE r.value IS NOT NULL` removes B's reading 3 and the C and D rows, giving A (1, 1, 18.0) and B (1, 1, 0.0);
     - `FROM readings AS r LEFT JOIN sensors AS s` keeps readings as the preserved side, so the minute-10 reading survives as a (None, 1, 1, 22.0) group and C and D vanish.

     The explanation includes a runnable programme (`sqlExamples.repair`, `edit_check.py`).
   - **Transaction checkpoint.** It is now a retry after a lost COMMIT reply: accounts P 9 and Q 1, a transfer of 3. Possible outcomes are P 6/Q 4 or P 3/Q 7. Neither the CHECK constraint nor the total detects the duplicate; a `transfers` table keyed on a transfer ID does. The explanation includes a runnable programme (`sqlExamples.retry`).
   - **§8.** The sentence that pre-answered the retry ("retries cannot duplicate an already committed transfer … uncertain client acknowledgements") was removed.
   - **Verification.** `scripts/verify-data-foundations.mjs` runs both new programmes and passes. `check-practice-leaks.mjs` scans 27 answer and setup phrases against the body, the drawing sources, the shown programme code and output, and every reachable join and transaction lab state: PASS. The ACID table's "acknowledged commits" (durability) is deliberately kept and excluded from the scan.
2. **Card-style labs.** Both labs now use the shared inline `MechanismLab`: no border, eyebrow or visible h3. Each lab's question is the lead sentence in the prose before it.
   - **Join lab.** It is now a drawing, with one control row under it (join type, a "second A sensor row" checkbox, Reset) and one live sentence. The cutoff/placement selects moved out: that question is now §5's static figure. The duplicated result (buttons plus grouped table) and the trailing note were removed. The aggregate table became the §6 figure.
   - **Transaction lab.** It is a drawing, with boundary and second-update selects and the stepper in one row under it.
   - **Label sizes.** All drawing text is sized in em. The smallest label is 12.2 px at 390/32 and 22.4 px at 768 and 1280.
3. **Join lineage lost at narrow width.** The new `JoinDrawing` puts sensors, result rows and readings in one 20-em SVG that shrinks without stacking, so the lines survive at 390 px.
   - Every result row has a hue-coded line to its sensor row and its reading row. C's row has one line and a hatched "NULL fields".
   - Each source shows "→ n rows". The second-A state reads "A: 2 sensor rows × 2 readings = 4 result rows".
   - Clicking a result row, or pressing Enter or Space on it, outlines the row, strengthens its lines and fades the others.
4. **Green.**
   - The relationship figure and transaction lab no longer use `scientific-concept-visuals.css` or `data-foundations.css`; their rules moved to the topic-owned `sql-drawing.css`. That file uses blue, violet and pink for sensors A, B and C (the Pandas lesson's join-key hues) and contains no green.
   - In the transaction lab, committed credits are solid amber, and a pending value is hatched amber with a "pending" label.
   - Both shared stylesheets are now imported by nothing. They were left unedited, as the brief requires.
5. **Relationship figure after its prose, titled, with arrow glyphs.** The figure now replaces the two `LessonTable`s and follows a lead sentence, with the PK/FK paragraphs walking through it afterwards. It is a drawing:
   - PK and FK tags sit above the columns;
   - a drawn line runs from each `readings.sensor_id` cell to its sensor row;
   - B's value is hatched NULL;
   - "no reading has sensor_id C" marks the sensor with no lines.

   The prose explains that `sensor_id` is drawn first only so it sits beside the table it references.

### Diagram gaps
1. Join fan-out and lineage: drawn as described in material finding 3.
2. ON versus WHERE: `SqlFilterPlacementFigure`, placed right after the two fragments. It shows two pipelines, one above the other, at cutoff 0:
   - **ON:** r2 is marked "minute 10 > 0" before the LEFT JOIN, leaving A+r1, B+r3 and C+NULL (3 rows).
   - **WHERE:** the four joined rows meet an amber WHERE gate with per-row tests "0 <= 0 true", "10 <= 0 false" and "NULL <= 0 unknown", and arrows lead to the 2 kept rows.

   The prose walks through both and says "upper/lower".
3. Per-sensor aggregation: `SqlAggregationFigure`, placed before the feature query. It brackets the cutoff-10 rows by sensor:
   - non-NULL reading IDs and values are ticked;
   - each bracket lists `COUNT(*)`, `COUNT(r.reading_id)`, `COUNT(r.value)` and `AVG(r.value) = 40/2 = 20` (or NULL);
   - each bracket ends in its feature tuple, matching the programme output.

   §6 prose was reordered so the figure comes before the SQL and the C explanation walks through it.
4. Logical query stages: `SqlQueryStagesFigure` replaces the `ol.data-flow` strip. It shows readings → `WHERE value >= 20` with per-row false/true/unknown, removed rows dashed in rose → `SELECT` with `minute` greyed as "not returned" → 1 result row. The full clause order is stated in the prose that follows.
5. Statement timeline: the transaction drawing lists the five statements in order. An amber bracket spans BEGIN to the end in one-transaction mode and is absent with separate commits. The current step is outlined, later steps are dashed, the failing update is rose, and each row has a status note ("pending", "committed at once", "CHECK fails", "nothing open to undo").

### Minor findings
1. The INNER/WHERE verdict is gone: the join lab no longer has a placement control, and its sentence is conditioned on the join type.
2. The version claim now reads "Python 3.12.8 and SQLite 3.45.3", the versions on which `verify-data-foundations.mjs` reproduced every output (`corrections/results.json`).
3. Code blocks still scroll inside themselves at 390, which is accepted for code. The transaction programme's long lines were wrapped (statement constants, a multi-line CREATE TABLE). The repair programme's filename was shortened to `edit_check.py`, because its unbreakable "Save as" note overflowed the page by 6 px inside the checkpoint.
4. §2 now says that the setup file, `sensor_db.py`, is the first code block below and that every later programme imports it.

### Checks
- **Lab sweep at 1280, 390 and 768:** 132 states across both labs and the four figures, with every result row selected and every transaction step. No label under 12 px, no text overlap, no stroke through text, no mark outside its SVG, no undefined/NaN/Infinity/null, no page overflow, no console errors.
- **Reviewer scripts:**
  - `minfont`: 0 labels under 12 px;
  - `wordbreak` and `boxedge`: clean;
  - `arrowtext`: only the visually hidden lab heading (1 px clip box) at 390, a false positive.
- **Rendered text:** with every disclosure open, no raw TeX and no stray null words. The practice solutions were read in the rendered page.
- **JSX:** comma scan clean on all four changed `.jsx` files.

### Still open
- No independent closure review yet.
- `src/learn/components/lesson-labs/data-foundations.css`, `scientific-concept-visuals.css` and `DataLabControls.jsx` are now unused by any import. Removing them is a shared-file decision left to the coordinator.

## Closure

Closure reviewer (independent; also wrote the original findings), 2026-11-27. Checked on the closure server http://localhost:4799 (`dist-review3`, rebuilt 20:39). The last topic source edit was `sql-examples.js` at 20:33.

**Verdict: ACCEPT.** All 5 material findings, all 3 material diagram gaps, both minor gaps and all 4 minor findings are closed. Code blocks scrolling inside themselves is a shared item. I found no regressions.

### What was checked
- **Captures.** Edge persistent profile with `default_font_size` 32 (fresh profile under `scratchpad/closure/sql/profile32`). Computed html font was 32px at 1280, 390 and 768.
  - All figures and both labs were captured at each width.
  - At 390 px each drawing was inspected by eye: the relationship figure with PK/FK tags and lines, the query-stage figure, the join drawing, the ON/WHERE pipelines, the aggregation brackets and the transaction timeline.
- **Page and console:** page overflow is 0 at every width. Nothing scrolls sideways except code blocks. 0 console errors.
- **Lab sweep** (`labs2.cjs` on `.wc-lab`: every join type and transaction-boundary × second-statement combination, stepped to the end, at all three widths), plus a targeted run with the "second A sensor row" checkbox on under LEFT and INNER, clicking every result row at 390 and 768 (`dup.cjs`).
  - The live sentence and the drawing agree. For example, LEFT with the second A row gives "6 result rows from 4 sensor rows … 2 × 2 = 4 A rows", with six drawn rows.
  - No SVG text leaves its drawing, and there are no page errors.
- **Geometry scan hits:** `text-text` hits between stacked lines of one box (A / north / → 2 rows; sensor_id / room; pipeline captions). They are line boxes touching, not overlapping glyphs, as confirmed in the captures (`closure-evidence/join-drawing-390-32px.png` and `on-vs-where-390-32px.png`). No stroke runs through a label.
- **Narrow bar** (`minfont.cjs`, 32 px default font). Every drawing is ≥ 12.2 px at 390 (was 11 px in the old join lab) and ≥ 22.4 px at 768.
- **Colour:** no green or olive in `sql-drawing.css` or the SQL JSX. Sensors are blue/violet/pink; committed is solid amber and pending is hatched amber.
- **Programmes.**
  - `PYTHONUTF8=1 node scripts/verify-data-foundations.mjs`: PASS.
  - Independently, all 6 `sqlExamples` reproduce their output on CPython 3.12.8 / SQLite 3.45.3, matching the corrected version claim.
  - Repair edit 1 gives A (1, 1, 18.0), B (1, 1, 0.0). Edit 2 gives (None, 1, 1, 22.0), A, B (2, 1, 0.0).
  - The retry gives P 3 / Q 7 without a transfer ID and P 6 / Q 4 with one. These agree with the explanations, which I read in the rendered page.
- **Leak scan** of the rendered body before §9 and every captured lab state:
  - no "P 6", "Q 4", "transfer_id", "transfers", "FROM readings AS r LEFT" or "9 credits";
  - "22.0" appears only in the §2 programme's own output;
  - the §8 retry sentence is gone ("retry" survives only in "documented transaction and retry behaviour");
  - "acknowledged commits" survives only in the ACID durability row, which is deliberately kept.
  - The §3 predicate table's "value IS NOT NULL … WHERE retains: No" is the rule the repair task applies. Combining it with preserved rows is the transfer the task asks for, so it is not a leak.
- **JSX:** `node scripts/find-jsx-comma-text.mjs` on the topic file, `SqlDrawings.jsx`, `SqlFigures.jsx` and `SqlLabs.jsx`: no findings.
- **Rendered text:** no raw TeX. The `null` hits are prose ("null rules").

### Remaining (minor, not blocking)
1. At 390 px the join lab's checkbox and its label "second A sensor row" wrap onto separate lines, so the box sits alone above its label. It is still labelled and usable. Keep them on one line (`white-space: nowrap` on the label text, or `display: inline-flex`) when the shared control styles are next touched.
2. `data-foundations.css`, `scientific-concept-visuals.css` and `DataLabControls.jsx` are no longer imported by this topic. Whether to remove them is the coordinator's shared-file decision.

Evidence: `closure-evidence/` (join drawing, ON/WHERE pipelines, aggregation, transaction timeline and second-A join state, all at 390 px with a 32 px default font). Scratch: `scratchpad/closure/sql/`.
