# Scientific File Formats, Schemas & Reliable Data I/O — skill-conformance review

Reviewed: 2026-11-27, source as of commit 3f426dcd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements

The teaching sequence is sound and every programme reproduces its printed output. The one real drawing, `CsvBoundaryDiagram`, shows exactly the right contrast (CSV reader: 4 fields; `split(",")`: 5 pieces). The material problems are:
- Bytes versus text, the schema contract, the JSON envelope, the array with named axes and row versus columnar layout are taught in prose, tables and sentence strips. None of them is drawn.
- The page overflows sideways at 390 px, and the figure's labels fall below 12 px.
- Topic-owned lab and figure styling: fixed 11–15 px text inside 32 px prose, eyebrow banners and headed labs, green marks.

Evidence: rendered page at http://localhost:4795/learn/topic/scientific-file-formats-schemas-reliable-data-i-o.
- **Captures:** Edge persistent profile with `default_font_size` 32. Computed `html` font size confirmed 32px at 1280×900, 390×844 and 768×1024. The page has one `figure` (no SVG), two `data-flow` sentence strips and two topic-owned labs (`section.lesson-lab.data-lab`). All were captured at each width and inspected.
- **Lab sweep (390 px):**
  - schema lab: all five file variations, each stepped through all four stages;
  - publication lab: both strategies × both outcomes, stepped to the end.

  Readouts match the model and the Python importer. The only `NaN` hits are the intended "NaN (not finite)" cell and option label. No console errors.
- **Code** (Windows CPython 3.12.8, NumPy 2.4.4): `parse`, `roundtrip` (with `measurement_io.py`), `missing`, `array`, `publish` and the practice solution reproduce their printed output exactly.
- **JSX:** `node scripts/find-jsx-comma-text.mjs` on the topic, `ScientificFileLabs.jsx` and `ScientificFileFigures.jsx`: no findings.
- **Scratch:** `scratchpad/review/df/files/`.

Shared observations (not counted per topic): shared `LessonTable` tables run wider than the column at 390 px (the typed-records table inside the schema lab, and the §1, §3 and §5 tables). Shared tables are being changed to stack. Code blocks scroll sideways at 390 px (8 blocks) and 768 px (2 blocks), as on other lessons.

## Material findings
1. [E] The page overflows sideways at 390 px (`overflow-checkpoint-390.png`). Document width is 426 px against a 390 px viewport. The cause is the §2 checkpoint prompt (`…i-o.jsx:45`): `float(row['temperature'])` is plain prompt text, so it cannot break, and it runs past the column. Fix: shorten the prompt (e.g. "Why would converting a blank temperature with float fail?"), or let the Checkpoint prompt carry `<Code>` that wraps.
2. [E] Text in the figure and labs is fixed in px and does not follow the reader's text size (failure mode 9).
   - **Figure.** In `CsvBoundaryDiagram` the nine field labels ("sample_id · string", "piece 1 · string", …) are 11 px at 390 px and 768 px (`scientific-concept-visuals.css` `.sci-field-row small`). That fails the 12 px bar.
   - **Labs.** In both labs the prose is 26–32 px, but:
     - inline `code` (`001`, `0`, `room,north`) is 13 px;
     - stage names are 13 px;
     - the source CSV `pre` is 12 px;
     - selects are 14 px;
     - the column headings "Published path → measurements.csv" are 15 px;
     - eyebrows are 11 px.

     These come from `data-foundations.css` (`.data-pipeline li`, `.data-lab pre`, `.data-lab h4`, the select rules) and `.data-lab code`. In `schema-lab-768.png` the entities the lab is about (the ID `001` and the zero) are a third of the size of the sentence around them.

   Fix: express these sizes in em/rem, at least the prose size for code and data values.
3. [C] Bytes versus text is never drawn (failure modes 3 and 15). §2 opens with a `data-flow` strip: four boxed sentences ("Bytes → text / Decode with a stated encoding…"). That is prose with decoration. The encoding (bytes ↔ characters) is the topic's first gate, and the reader never sees a byte. See diagram gap 1.
4. [C] The ideas after §2 have no pictures. The schema contract (§3) is a table, the JSON envelope and round trip (§4) are code and prose, the array's axis metadata (§6) is code, and row versus columnar layout (§5) and chunking (§8) are prose. See diagram gaps 2–5. The §9 transfer question ("its axes are swapped… equal flattened values") depends on a picture of an array with named axes that the page never draws.
5. [C] Lab presentation is topic-owned card chrome. Neither lab uses the shared wrappers. Each has an eyebrow banner ("FOLLOW MEANING THROUGH THE FILE", "SEPARATE BUILDING FROM PUBLISHING") and an h3 title. The publication lab also nests two headed "Inspect exact published/staging text" sections with Copy/Download buttons. Those repeat the file cards above them.
   - **Control order.** In both labs the selects sit above the drawing and the Back/Next/Reset row sits below it.
   - **Publication lab length.** At 390 px the lab is about 4000 px tall. The verdict sentence and step buttons are far below both file cards.
   - **Publication lab opening state.** It opens on "Before the update" (step 1 of 4). Three steps are needed before the failure the lab asks about appears.

   Fix:
   - Drop the eyebrows and titles; put the question in the lead sentence.
   - Drop the duplicate code-block views, or show the exact text inside each file card.
   - Put the selects with the step row in one compact control row directly under the two file cards.
   - Open the publication lab on the failure state of the direct write (destination partial, one of two records), which is the lab's question made live.

## Diagram and illustration gaps
1. **Bytes → characters → fields (§2, material).** Proposed: one record drawn as three aligned rows.
   - Row 1: hex bytes (`30 30 31 2C 31 38 2E 35 2C 43 2C 22 72 6F 6F 6D 2C …`) in cells.
   - Row 2: the decoded characters, one per byte, under them.
   - Row 3: brackets grouping characters into the four fields. The quoted comma's byte `2C` is marked "data", and the other `2C`s are marked "boundary".

   Add one non-ASCII example, e.g. a site "Zürich" or the unit "°C": `°` is two UTF-8 bytes `C2 B0`. Show it decoded wrongly as Latin-1 ("Â°") beside the correct UTF-8 reading. Then encoding and format are visibly separate layers. This replaces the four-sentence strip, and `CsvBoundaryDiagram` follows it as the parsing step.
2. **The schema as gates (§3, material).** Proposed: the three typed records as rows passing left to right through labelled gates.
   - Gates: header / `sample_id` pattern + unique / temperature finite in [−80, 80] or None / unit = C / site nonblank.
   - Each cell shows its value with a check or cross at the gate that tests it.
   - A second state uses the duplicate-ID batch: record 3's ID cell is marked at the uniqueness gate, drawn with a link back to record 1's `001`, and the whole batch is stamped "rejected, nothing published".

   The schema lab's typed-records step could draw this live instead of a table.
3. **The JSON envelope round trip (§4).** Proposed: the Python dict as a nested box (`schema_version 1`, `temperature_unit "C"`, `records` list of three record boxes, the middle one with `temperature None`). An arrow labelled `json.dumps` leads to the JSON text with `null` highlighted at the same position. An arrow labelled `json.loads` leads back to an equal dict. Below it, a failing variant: `float('nan')` with `allow_nan=False` stops at the dumps arrow. Material: the "envelope" is a new noun used for the rest of the lesson.
4. **An array with named axes and its metadata (§6, material).** Proposed: the 2×2 grid `[[18.5, 20.0], [19.0, 21.5]]` with row labels "minute 0 / minute 1" and column labels "sensor 001 / 002". The `values.npy` header (shape `(2, 2)`, dtype `float32`) and `metadata.json` (axes, ids, unit) are drawn as two files pointing to the grid.
   - Contrast state: the transposed array with the same flattened numbers. Its cell `[0, 1]` now reads 19.0 under "sensor 002" and should be 20.0.

   This is the picture the §9 transfer task needs.
5. **Row-oriented versus columnar storage (§5).** Proposed: the same 3×4 table laid out on a byte strip twice, record by record and column by column. A query "mean of temperature" highlights one contiguous run in the columnar layout and scattered cells in the row layout. Minor, but it is the basis of the Parquet row in the table.
6. **Chunks and a query slice (§8, deeper).** Replace the second sentence strip. Proposed: a time × sensor grid divided into chunks. A query "all sensors during one second" is drawn as a thin band, and every chunk it touches is shaded "read and decompressed". The same query on a differently chunked grid touches fewer chunks. Minor.
7. **Multi-file publication through a manifest (§7).** Proposed: folders `v1/` and `v2/` each holding `values.npy` and `metadata.json`, with a single `current → v1` pointer that switches to `v2` only after both files validate. A mixed state (new values, old metadata) is shown crossed out as what file-by-file replacement can produce. Minor.

## Minor findings
1. [A] §7 states that a successful same-filesystem replacement means readers see old or new, never an in-between copy (`:103`). Python's documentation qualifies this: the rename is atomic as a POSIX requirement. On Windows, `os.replace` can fail if the destination is open in another process, and atomicity is not promised in the same way. Add "on POSIX filesystems" and the Windows open-file caveat. The lab note already mentions "an already-open file handle".
2. [C] Green in topic-owned CSS:
   - `CsvBoundaryDiagram`'s quoted-field mark (`#c2dfc4` on `#203125`, underline `#98bb97`) and the correct-parse field borders (`#738d75`), in `scientific-concept-visuals.css`;
   - the staging column's top rule (`.data-state + .data-state`, `#699c7b`) in `data-foundations.css`.

   Use amber for "one field" and the existing red-dashed style for "wrong split".
3. [C] `CsvBoundaryDiagram` has a bold figure title in its figcaption ("A comma can be data or a boundary") and top/bottom rules. Move the title into a lead sentence before the figure.
4. [B] §2 starts with the sentence strip and no lead sentence or question. §8 likewise starts with prose and then a strip.
5. [B] The section index lists six entries (1, 2, 3, 5, 7, 9) for nine sections. It omits §4 "Run a complete import", §6 "Preserve an array" and §8 "Deeper".
6. [B] Process language reaches learners:
   - "The examples were checked with Python 3.12 and NumPy 2.3.5; they do not depend on a newly introduced API" (`:95`);
   - "Instrument range for this invented experiment" (table, `:54`);
   - the lab note "These fixed CSV fixtures are already parsed by the teaching model; this is not a general CSV reader".

   Keep the version requirement as an instruction and drop the rest.
7. [D] The independent import (§9) reuses the worked example's schema, code and context with three changed numbers. Its outcome for the second step is stated in the task: "the whole import should fail". The repeated-ID rejection is also the schema lab's "Broken: a repeated sample ID" preset. Changing the context (e.g. a new field with its own unit rule) and asking the learner to predict which gate rejects the second file would make it transfer.

## Verified clean
- All six programmes reproduce their printed output. Means recompute: (18.5 + 0) / 2 = 9.25 and (0 + 24) / 2 = 12; (77 − 32) × 5 / 9 = 25.
- The schema lab's model agrees with `measurement_io.read_measurements` for all five variations:
  - "eighteen" is a conversion failure;
  - NaN converts but fails the finiteness check;
  - F fails the unit check;
  - a repeated 001 fails uniqueness.
- The publication lab's traces are consistent with the text: a direct write leaves a partial destination on failure, and staging leaves the old file published.
- Statements on DictReader returning strings, `newline=""`, extra/missing fields under DictReader (key `None` / value `None`), CSV writing `None` as an empty field, JSON's value set and `allow_nan`, `allow_pickle=False`, `mmap_mode="r"` and the limits of checksums are correct.
- Every blueprint outcome is taught: decoding/parsing/conversion/validation are distinguished, format choice by structure and access, semantic round trip, and the failed-write prediction.
- No raw TeX, no console errors, no JSX comma-text defects, no practice number (12, 1 missing) printed in the body.

## Corrections

Fixed 2026-11-27 by the topic author. Files changed:
- the topic entry;
- `ScientificFileFigures.jsx`, rewritten to hold every drawing;
- `ScientificFileLabs.jsx`, rewritten;
- the new topic-owned stylesheet `file-io.css`;
- `scientific-file-models.js` and `scientific-file-examples.js`.

The topic no longer imports `data-foundations.css`, `scientific-concept-visuals.css` or `DataLabControls.jsx`. Evidence: `fix-results.json` and the `fix-*.png` captures in this folder.

**Material findings**
1. **Overflow at 390 px.** The §2 checkpoint prompt now reads "Why would converting a blank temperature with `float` fail? Would converting the ID with `int` be a good repair?" with short `<Code>` tokens. The lab's source lines also caused overflow, so they moved into the SVG. Document width now equals the viewport at 390, 768 and 1280 px with a 32 px default font.
2. **Fixed-px text.** All figure and lab text is now either SVG at 13 units or more, or HTML in em. Every drawing is at most 368 units wide. The smallest rendered label is:
   - 12.4 px at 390 px;
   - 12.7 px in the chunk figure, which sits inside the deeper section;
   - 24.4 px or more at 768 px and 1280 px.

   Lab controls, readouts and the step line use em sizes.
3. **Bytes versus text is drawn.** `BytesToFieldsFigure` replaces the §2 sentence strip. It shows the 23 hex bytes above their decoded characters, with field brackets. The boundary `2C` bytes are outlined, the `2C` inside the quotes is amber, and the `22` quote bytes are dashed.

   `EncodingFigure` then traces `C2 B0 43`. UTF-8 decodes it to °C. Latin-1 decodes it to Â°C with no error. `B0 43` read as UTF-8 raises UnicodeDecodeError (invalid start byte). A new runnable programme, `decode_bytes.py`, prints these results.

   After that come a lead sentence and the SVG `CsvBoundaryDiagram`.
4. **The ideas after §2 are drawn.**
   - **Schema gates (§3):** drawn in the schema lab; see item 5.
   - **`JsonEnvelopeFigure` (§4).** It traces the dict through `json.dumps(…, allow_nan=False)` to JSON text, where `null` sits in the same position, then back through `json.loads` to `restored == envelope → True`. Below that, the NaN case stops with the real ValueError text.
   - **`RowColumnFigure` (§5).** The same cells appear in record order and in field order. For a mean of temperature, the row layout needs 3 scattered cells; the columnar layout needs one run of 3.
   - **`ArrayAxesFigure` (§6).** A 2×2 grid labelled minute 0/1 and sensor 001 (amber) / 002 (blue), with `metadata.json` and `values.npy` drawn as files. A contrast panel stores the transposed numbers: [0, 1] reads 19.0 instead of 20.0, while shape and dtype still match.
   - **`ManifestFigure` (§7) and `ChunkQueryFigure` (§8).** The chunk figure replaces the second sentence strip.
5. **Lab presentation.** Both labs now use the shared `Investigation` wrapper. Each lab's question is a lead sentence in the prose before it.
   - **Schema lab.** It is now a drawing. The three records pass down through these gates:
     - header;
     - sample_id: pattern and unique;
     - convert;
     - None or finite in [−80, 80];
     - unit;
     - site.

     Each cell shows its value with a drawn check or cross. Cells after a failure read "not tested". A batch stamp shows the accepted or rejected verdict. In the duplicate state, a dashed salmon link joins record 3's '001' to record 1's.
   - **Schema lab source and controls.** The source text for each record sits in the drawing, with the changed field underlined. The only control is one select under the drawing, followed by one live sentence.
   - **Publication lab.** Both files are drawn as cards that show their exact text. The duplicate code-block views and the Copy/Download buttons are gone. The Strategy and Writer selects and the Back/Next buttons sit under the cards. The lab opens on the failed direct write: one of 2 records, with the missing record marked. Its height at 390 px went from about 4000 px to about 1050 px.

**Diagram gaps:** gaps 1–7 are all drawn as described above. Gap 2 is the live schema lab.

**Minor findings**
1. **§7 os.replace wording.** It now says the rename is atomic on POSIX filesystems and that Python documents this as a POSIX requirement. It adds that on Windows, replacing a file that another process holds open can fail with PermissionError. Verified on Python 3.12.8: the call raised WinError 5.
2. **Green.** This topic's drawings and labs now use only `file-io.css`, which has no green.

   I did not edit the two shared files, because other topics still import them. Some of their rules were used only by this topic and are now unused, including green ones. The shared owner can delete them:
   - In `scientific-concept-visuals.css`: `.sci-csv-*`, `.sci-field-row*`, `.sci-file-artifact*` and `.sci-missing-slot`, which include the green values `#c2dfc4`, `#203125`, `#98bb97` and `#738d75`.
   - In `data-foundations.css`: `.data-state + .data-state`, which sets `#699c7b`.
3. **CSV figure title.** The figure has no figcaption title and no rules. A lead sentence comes before it and a walkthrough after it.
4. **§2 and §8 openings.** Both now open with a question and a lead sentence before the figure.
5. **Section index.** The rendered section index lists all nine sections at every width. The `sections` prop was also completed.
6. **Process wording.**
   - The version sentence now reads "needs NumPy installed in the same Python environment".
   - The table reason now reads "Outside this instrument's range, a reading is a fault".
   - The lab note about the teaching model was removed.
7. **§9 practice.** It now needs transfer to a new context: a rain-gauge batch with fields sample_id, rainfall, unit and site, a 0–500 range and unit mm. The three gauges read 0, blank and 3.5.
   - The learner adapts the importer into `read_rainfall`.
   - They then predict which gate rejects the unquoted decimal-comma line `212,3,5,mm,roof`. The answer is the field-count check; this gate appears in no lab state.
   - `check-practice-leaks.mjs` scans the body, the drawings, the other programmes and their output, and every reachable lab state. It finds no leaks.

**Checks**
- **Programmes (Python 3.12.8, NumPy 2.4.4).** All seven programmes reproduce their printed output: the new `decode_bytes.py` and `check_rain_batch.py`, plus the five existing ones.
- **Gate model.** It agrees with `read_measurements` on the first failing record and gate for all five variations.
- **JSX comma text.** `find-jsx-comma-text.mjs` reports no findings.
- **Browser setup.** Edge with a 32 px default font, at 1280, 390 and 768 px. I inspected the figures and the lab states.
- **Sweeps.** An all-states sweep of 159 states, and the wordbreak, boxedge and arrowtext checks, all came back clean. The only flags are the intended subject words NaN and null.
- **Console.** No console errors.

**Still open (shared components):** at 390 px, LessonTable tables are wider than the column. Code blocks scroll sideways at 390 px and 768 px.

## Closure

Closure reviewed: 2026-11-27, by the original reviewer, on the closure server http://localhost:4796. That server is a build of `dist-review2` at 17:06, after the last source edit at 16:57; the new §2 figures, `decode_bytes.py` and the rain-gauge practice render there. Verdict: **ACCEPT**.

**Checks run.** Edge persistent profile with `default_font_size` 32. Computed `html` font size confirmed 32px at 1280×900, 390×844 and 768×1024. Scratch: `scratchpad/closure/sff/`.
- **Page overflow:** 0 at all three widths. Material 1 is closed; the §2 checkpoint prompt now wraps.
- **Text size (material 2):** smallest drawing or lab text is 12.4 px at 390 px in all eight figures and both labs. The chunk figure's smallest is 12.7 px. Nothing is under 12 px.
- **Drawings (materials 3–4, gaps 1–7):** every new drawing was inspected at 390 px. Each matches its walkthrough, and its numbers recompute:
  - `BytesToFieldsFigure`: 23 bytes, hex `30 30 31`;
  - `EncodingFigure`: `C2 B0 43`, Latin-1 reads `Â°C`, and `B0 43` as UTF-8 raises "invalid start byte";
  - `CsvBoundaryDiagram`;
  - `JsonEnvelopeFigure`: the ValueError text matches Python 3.12.8, "Out of range float values are not JSON compliant: nan";
  - `RowColumnFigure`: 3 scattered cells against one run of 3;
  - `ArrayAxesFigure`: the transposed contrast reads 19.0 at [0, 1];
  - `ManifestFigure`;
  - `ChunkQueryFigure`: 4 chunks / 32 cells against 1 chunk / 8 cells.
- **Labs (material 5):** both now use the shared wrapper, with one control row under the drawing.
  - The schema gate lab, all five variations: first failing gate per record, "not tested" cells after a failure, batch stamp, and the duplicate link.
  - The publication lab opens on the failed direct write: 1 of 2 records, with the missing record marked.
  - The sweep at 390 px drove every select option and stepped to both ends. Nothing is outside a lab box. No console errors. The only raw-token hits are the intended option label "Text: NaN" and prose about NaN/null.
- **Label checks:** `boxedge`, `wordbreak` and `arrowtext` were run on all figures and labs at 1280, 390 and 768: no text crossing a box edge, no mid-word breaks, no strokes through text. The scan's text–text hits in `ArrayAxesFigure` are each cell's value and its coordinate on separate lines with touching boxes, not a visual overlap.
- **Programmes:** all seven reproduce their printed output (Python 3.12.8, NumPy 2.4.4). `decode_bytes.py` needs `PYTHONIOENCODING=utf-8` when its output is piped on Windows, which is a property of my runner, not a lesson defect.
- **Practice (minor 7):** I opened and read the solution. Mean 1.75 = (0 + 3.5) / 2. Its distinctive answers — "1.75", the decimal-comma line's field-count rejection, the extra value under key None — appear only inside the solution disclosure. The body teaches the field-count check generally; that is teaching, not a leak. No lab state reaches the rain-gauge fixture.
- **Minors 1–6:**
  - the POSIX/Windows `os.replace` wording;
  - no green: no greenish hex in `file-io.css` or in the figure/lab SVG fills;
  - no figcaption title;
  - lead sentences for §2 and §8;
  - nine-entry section index;
  - process wording removed: no "checked with / invented / teaching model / bounded model" in learner text.
- **JSX:** `find-jsx-comma-text.mjs` on the topic and both component files: no findings.

**Remaining (minor, not blocking).** In the publication lab's staging card at 768 and 1280 px, the line boxes of "staging name: not yet published" (y = 192) and "no file at this name" (y = 208) overlap by about 2 px. That is a 16-unit line step for 13-unit text (`closure-publication-lab-768.png`). The glyphs do not touch, but the two lines read as cramped. Optional fix: step the second line to y = 212.

Shared, not counted: LessonTable tables wider than the column at 390 px, and code blocks scrolling sideways at 390, 768 and 1280 px.

### Coordinator follow-up (2026-11-27)

Applied the closure minor item: the empty file card in the publication lab is 70 units tall with its "no file at this name" line at y + 62 (was 64 and y + 58), and the drawing height with no staging file is 220 (was 214), so the two lines no longer sit cramped.
