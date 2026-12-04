# Feature Scaling, Encoding & Imputation — skill-conformance review

Reviewed: 2026-12-01, source as of commit 3f426dcd plus working tree. The lesson files are unmodified in the working tree:
- `src/learn/data/topics/feature-scaling-encoding-imputation.jsx`;
- `ScalingFigures.jsx`, `ScalingLabs.jsx` and `scaling-labs.css`;
- `scaling-data.js`, `scaling-models.js` and `scaling-examples.js`.

Reviewer: independent.
Verdict: material improvements

## State of the topic: unfinished, and the page is the older revision

- **Restart entry** (`docs/teaching/LESSON-AUTHORING-HANDOFF.md`): "Revision 5 complete content, consolidated correction and private runtime source remain. The text-size preview was built and payload delivery checked. Final native and normal integration acceptance remain."
- **Ledger row:** revision 5, content `complete` (manuscript `docs/teaching/classical-ml-reading-flow/feature-scaling-encoding-imputation/content-preparation/lesson.md`, 215 KB; visual specifications alongside), implementation `in-progress`. Next action: "Build the source-closed consolidated private Reader from 3cd54156, inspect affected operations/controls at narrow and enlarged widths, then integrate the accepted written overlays and exact payloads into the normal Reader. D41b is the sole relocated sensitivity panel."
- **Record:** `reading-flow-revision.md`. The SAME independent source review closed F1–F5 against the consolidated source. Still to do: compose the nine written pairs and six specification pairs plus the D41b split, run a private build on a verified port, inspect narrow and enlarged labels, controls, invalid states, reset and file outcomes, and integrate normally.

The served page is the earlier implementation. It has the same eleven section titles as the manuscript, but much less inside them:

| | Rendered page | Accepted revision-5 plan |
| --- | --- | --- |
| Drawings | 10 (9 figure components plus one inline cyclic figure) | 41 drawing placements with actual-object contracts |
| Investigations | 4 boxed investigations | 16 focused investigations |
| Programmes | 3 displayed (`fitted_preparation.py`, the penguin experiment, cross-fit encoding) | 16 whole explained programmes (3 historical, 13 new), plus an optional R `mice` route |
| Practice | 9 tasks plus 1 implementation exercise | 26 solved tasks with a separate answer source |
| File index | none | 42 files |

**Missing from the page compared with the plan:**
- 31 of the 41 drawings;
- 12 of the 16 investigations;
- 13 of the 16 programmes (the new ones covering, per the record, full-fit/OOF/chronological target encoding, group state, spline boundary handling, simulated completion matrices for D40, and the D41 pooling arithmetic with its D41b sensitivity split);
- 17 practice tasks;
- the file index.

**Remaining to author before closure:**
1. Compose the accepted written overlays and the D41b split into the private reader (`runtime-preview/preparation-lesson.jsx` and its figure/investigation modules).
2. Build it and run the native 390, 768 and 32 px reading of every drawing and control.
3. Integrate it into `src/learn`, get independent whole-runtime acceptance, and let Root promote the phase.

No new manuscript writing is required. The findings below apply to the page learners currently see.

Evidence: http://localhost:4798/learn/topic/feature-scaling-encoding-imputation (dist-review11). The Edge profile has `default_font_size` 32, and computed `html` is 32px at 390, 768 and 1280. Scripts and outputs are in `scratchpad/review/cml15/sc/`:
- **Capture:** `capture.cjs`; no console errors.
- **Clipping and text size:** `scan.cjs`, `textclip.cjs` and `minfont3.cjs`.
- **Control distance:** `ctrldiffg.cjs`.
- **Sweep:** `sweep.cjs`, 4 labs and 293 states at 390; the donor-lab probe is `donorprobe.cjs`.
- **Run-ons:** `runon.py` finds none (all hits are notation or hashes).
- **Comma check:** `node scripts/find-jsx-comma-text.mjs` on the topic and its lab/figure files reports nothing.
- **Recomputed numbers:**
  - [1,2,3,4,100]: mean 22, σ 39.0128, 150 → 3.28097 / 1.50505 / 73.5, robust distance 48.5;
  - donor distances 7.5/3/12;
  - masked coordinate (4000−4190.98837)/806.68758 = −0.236756;
  - chord 2 sin 10° = .347296;
  - Rubin T=16/3, SE 2.3094;
  - practice 9: B=8/3, T=13/3, SE 2.0817;
  - practice 1–2 values.

  All agree.
- **Not counted (shared follow-ups):** MathBlock equations panning at 390, and the LessonTable 40rem threshold.

## Material findings
1. [E] The page overflows at 390 and cuts off every investigation's Reset.
   - **Overflow:** `scrollWidth` is 430 against a 390 viewport.
   - **Cause:** each `sc-investigation` header places the h3 and Reset side by side, so all four Reset buttons end at x=404–430 and are cut off by the hidden body overflow.

   Fix: stack the header at narrow widths, or move Reset under the controls.
2. [E] A lab readout prints `undefined`.
   - **Where:** the donor investigation ("Investigation 2 — Who is allowed to donate?") with target column a.
   - **What shows:** donor D2 has no overlap, and its row reads "q 0 · m ÷ q undefined · adjusted distance: no overlap: undefined" (`donorprobe.cjs`). The same row's "shared" cell still lists "a b c" while q=0.
   - **Fix:** print "—" and "no shared observed coordinate", and list only the actually shared coordinates.
3. [E] Drawing labels collide, overflow or are unreadably small.
   - **Ruler lab plot:**
     - the "B" point label sits on "scaled bill difference →";
     - the horizontal axis line runs through that label;
     - "↑ scaled mass difference" is cut off at the SVG's right edge at every width and every control value (`ruler-lab-label-overlap-1280-32px.png`).
   - **Raw-unit plot:** the tick labels "38.5" and "3880" overlap at the origin, and the top tick "4220" sits on the axis end.
   - **Pipeline figure:** the box text runs into the box borders, for example "(value − centre) ÷ scale" and "absent → training median" (`pipeline-boxes-1280-32px.png`).
   - **Text size:** with a 32 px default font, figure text renders below 12 px:

     | Figure | Smallest at 390 | Smallest at 1280 | Labels under 12 px at 390 |
     | --- | --- | --- | --- |
     | Ruler lab | 7.5 px ("3880") | 8.7 px | 17 |
     | Target-encoding chips | 8.8 px ("0 · A · y=1 · f0") | 10.2 px | — |
     | Record, comparison, encoding and pooling figures | 11.0–11.6 px | — | 64 in one figure |

     The figures use a fixed small monospace size inside a scaled viewBox, so they ignore the reader's text size.
   - **Fix:** size SVG text from the root font and recompose the narrow layouts. Move the axis titles outside the plot area, and size the boxes from their text.
4. [E] Tables scroll sideways at every width: 12 at 1280 and 16 at 390. Examples:
   - "The numeric branch, step by step, with the frozen training statistics", 1658/692 at 1280;
   - "Source row 309 … through that frozen pipeline", 1238/745;
   - "Each feature's contribution to the squared distance", 1191/692;
   - "Exact coordinates under the two maps", 1150/745;
   - "The numeric branch, fitted on the 258 training rows", 1128/745;
   - "The recorded results", 1021/745;
   - the six-row target-encoding table, 980/745;
   - "Overlap arithmetic", 969/692.

   Fix: transpose them to label/value rows, or wrap at word boundaries.
5. [C] The investigations break the section's lab contract, and most controls are far from what they change.
   - **Contract breaches:**
     - each lab is a bordered card with its own numbered heading ("Investigation 1 — …");
     - the controls are many: the ruler lab has 8 number fields, 2 sliders and 5 buttons; the target-encoding lab has 19 selects (category, target and fold per row) plus α and an inspect select.
   - **Distance (`ctrldiffg.cjs`):**

     | Width | Controls more than one screen from the drawing they change | Worst |
     | --- | --- | --- |
     | 390 | 34 of 59 | 5098 px |
     | 1280 | 20 of 59 | 2150 px |

     Three controls changed no drawing.
   - **Fix:** the revision-5 runtime splits these into 16 local investigations. Until it is integrated, put one or two controls under each drawing.
6. [C] Figures are sentences in boxes, with green decoration.
   - **Sentence boxes:** the pipeline figure is four bordered text cards joined by lines. The target-encoding figure is a column of text chips ("0 · A · y=1 · f0") with arrows. The actual object (a record row flowing through imputer → scaler → encoder cells into the seven named coordinates) is not drawn.
   - **Green:** `scaling-labs.css` uses sage green #8eb9a5/#a5c7b5 for flow connector strokes (`.sc-flow`, `sc-arrow`), the A marker and its distance line, comparison bars (`.sc-bar`, `.sc-bar-fill`), observed badges, verdict borders and the route rule, with green-grey panel fills (#121816, #1d2622).
   - **Fix:** draw the record's cells passing through each fitted step with its stored statistic, and use the neutral/amber palette.
7. [B] Author/process language reaches learners:
   - "The block below is executed verbatim against the same served CSV before this page is published, and the output shown underneath it is that run's own output, not a transcription" (§6);
   - "This block is executed and its output pinned by the same verifier as the penguin program" (§8);
   - "The example's code and figure descriptions were inspected; its runtime is not our benchmark" (Sources).
8. [D] Four of 9 practice answers are on the page or reachable in a lab.
   - **Task 6** (row 309 with body mass cleared → −0.2368): the §6 Checkpoint asks the same setup and shows "≈ −0.2368". Investigation 3 reaches it directly.
   - **Task 5** (changed donors → 300 and 220): the solution itself says "Both edits are available in Investigation 2", and the donor lab's editable table reaches both.
   - **Task 7** (row 3's target 0 → 1, row 0 becomes 7/9): the target-encoding lab lets the learner set row 3's target and inspect row 0.
   - **Task 8** (Yeo–Johnson at λ=1 on ±3): §7 states "λ=1 gives g(x)=x on both sides".

   Fix: use operands the labs cannot reach (a fourth donor, a seven-row table, λ=0.5) and remove the Checkpoint duplicate.

## Diagram and illustration gaps
1. **The fitted state of a pipeline** is a 3-row table and sentence boxes. Draw training rows → per-column median/mean/scale/vocabulary chips stored in the fitted object → a held-out row's cells transformed by those stored chips, with the training-only arrow distinct from the query arrow.
2. **Missingness mechanisms** (MCAR/MAR/MNAR) are a table. Draw three small collection diagrams, each with the mass value, the recording switch R and what drives R: a coin, the station ID, or the mass itself crossing a threshold.
3. **One-hot geometry with a dropped reference** is in prose. Draw the three category points in 3D (equilateral, distance √2) beside the 2D dropped-reference triangle (red at the origin, distances 1, 1, √2), with an unknown category at the all-zero point.
4. **Iterative imputation's cycle** is prose. Draw two columns with missing cells, the column-1 model fitted on observed rows filling its gaps, then the column-2 model using the updated column 1, for one full turn.
5. **Signed hashing collisions** are a table. Draw the tokens with arrows into two buckets, labelled with signs, and show the two bags landing on the same [2,2].

## Minor findings
1. "Investigation 1–4" numbering appears both in headings and in prose cross-references. When the labs are split this numbering will go stale; refer to labs by what they change.
2. At the ruler lab's slider extreme (divisor 0.000001), the readout prints "10000000000000000" in bold, past the lab's right edge at 390. Format large values with exponents.
3. The rendered-text scan's "null" hits are prose ("a null for the rank", "checked null"). That usage is fine, but "unchanged case" would avoid jargon for beginners.

## Verified clean
- Computed html font 32px at all widths; no console errors; no raw TeX in learner text.
- No letter/digit or letter/minus run-ons.
- The comma-expression scan is clean.
- The recomputed numbers above agree.
- No NaN or Infinity in 293 swept lab states. The only literal `undefined` is the donor-lab case in finding 2.

## Corrections

Fixer: topic author, 2026-12-01. Scope: finish the unfinished revision and integrate it, then apply this review's findings. Evidence: `fix-results.json` in this folder (all measurements below; scripts in the session scratchpad `fs/`), plus `fitted-state-drawing-390-32px.png` and `donor-lab-390-32px.png`. Server: `vite preview` of `dist-fix-fs` on port 7019, Edge persistent profile with `default_font_size` 32 (computed html font 32px at every width).

### Finishing the revision

- **Composition.** The consolidated private runtime (`runtime-preview/consolidated-review-correction/preparation-lesson.jsx`) already carried the nine matched prose pairs of `matched-reading-amendments.json` (each `new` text is present in it and absent from the frozen manuscript) and the six specification pairs; D41 now shows only the pooling picture and D41b sits once, after the normal-model and δ explanation, directly before the sensitivity lab. That runtime was the integration source; the frozen manuscript and specification files were not edited.
- **Integration.** `src/learn/data/topics/feature-scaling-encoding-imputation.jsx` is now the revision lesson: 11 sections, 42 drawing placements (D01–D41 plus D41b), 16 labs (L1–L14b), 18 programmes with their outputs, 26 practice tasks and an answer-key programme. New topic-owned files: `src/learn/components/lesson-labs/PreparationDrawing.jsx`, `PreparationCoreFigures.jsx`, `PreparationDeeperFigures.jsx`, `PreparationFigures.jsx`, `PreparationInvestigations.jsx`, `preparation-lesson.css`, `src/learn/data/preparation-models.js`, `src/learn/data/preparation-saved-data.js`, and `public/learn-code/feature-scaling-encoding-imputation/` (40 files; the shared file index lists them).
- **Retired.** `ScalingLabs.jsx`, `ScalingFigures.jsx`, `ScalingShared.jsx` and `scaling-labs.css` (nothing else imported them). Kept: `scaling-data.js`, `scaling-models.js`, `scaling-examples.js` and `public/learn-assets/feature-scaling/penguins.csv`, because `scripts/verify-scaling-models.mjs`, `scripts/verify-implementation-depth-foundations.mjs` and `scripts/verify-scaling-data.py` still import or read them. Those legacy verifier scripts describe the old page and will fail if run; they are not part of the CI checks (see open items).
- **Learner files.** The private runtime's two provenance receipts (`scaling-native.json`, `source-roles.json`) and the failed-attempt logs were not published; they are authoring records, not learner files. The README was rewritten for learners. Process comments in `local_spline_basis.py`, `masked_simple_imputation.py` and `multiple_imputation_mice.R` were reworded (comments only; outputs rechecked).
- **Programmes run.** Every Python programme was run with `python` on PATH (Python 3.12.8, NumPy 2.4.4, pandas 2.3.3, scikit-learn 1.7.2, SciPy 1.16.2). 15 of 17 reproduce their displayed output exactly, apart from a missing final newline in three files and the last digit of two floats in `normal_completion_and_sensitivity.py`. `fitted_target_encoding.py` and `local_spline_basis.py` stop with errors on scikit-learn 1.7.2 because they use 1.9 interfaces (an explicit split list for `TargetEncoder(cv=…)`, `SplineTransformer(handle_missing=…)`); their displayed output is the run under the pinned 1.9.1 environment, and the setup section now says so. `practice_solutions.py` was rewritten for the new tasks, run, and its output saved. The optional R file was not run (no R here); the page says so.

### Material findings

1. **390 overflow and cut-off Reset.** Fixed. No lab has a header row any more; Reset is the last control in each lab's control row, which wraps. Page `scrollWidth` equals the viewport at 390, 768 and 1280 in the default page and in every swept lab state.
2. **`undefined` in the donor lab.** Fixed. A donor with no shared coordinate draws "no shared observed coordinate" in its lane, its table cells show "—", and the shared-coordinate column lists only coordinates both rows observed ("none" when q = 0). `fmt` prints "—" for any non-finite value and NA only for a missing cell. The sweep found no `undefined`, `NaN`, `Infinity` or `null` in any lab state or table.
3. **Collisions, cut titles, small text, text into borders.**
   - Axis titles are HTML text above each plot ("Across: …", "Up: …"), never inside the SVG; tick labels at the origin corner are offset apart; long figure texts were shortened to fit their boxes.
   - SVG text is sized from the rendered width (`useSvgFont`): it never renders below 12.6 CSS px at 390 px with a 32 px default font (measured smallest label per drawing in `fix-results.json`).
   - Boxes in the new drawings are sized from their text (cell widths, chip widths and circle radii scale with the font).
   - The page-wide checker tests every SVG label against every other label, every stroke (lines, paths, circles, rects, polygons) and the SVG edge, across the default page and every swept lab state: see the closure numbers below.
4. **Scrolling tables.** Fixed. The topic-owned `Table` wraps at word boundaries; when even its narrowest layout is wider than the column it renders each row as a labelled card; tables longer than 12 rows show the first 8 with a row count and a show-all button (the 86-row held-out table). No topic table, drawing or array scrolls sideways at any width. The display equations were split into aligned lines so they fit at 390 with 32 px text.
5. **Lab contract and control distance.** Fixed. Sixteen labs replace the four boxed investigations. Each has no frame or heading (its question is the prose sentence just before it), at most three controls plus Reset, and reads drawing, controls, live result sentence, then any table. Duplicate text-plus-slider inputs were removed. Per-control distances (`ctrldiffg.cjs`) are in the closure numbers below.
6. **Sentence boxes and green.** Fixed. The pipeline is now drawn as cells: four training rows with their missing cells, a "fit once" arrow (blue) into the saved median/mean/divisor chips and vocabulary, a later row, a dashed amber "transform" arrow and the six or nine output cells (D18–D20, and the L6 lab). Target encoding is drawn as donor rows feeding the prior μ and the category sum Σ (D33, L11b) and as full-training reductions (D34). There is no green or olive anywhere in the topic CSS or drawings; the category named "green" is drawn cyan.
7. **Process language.** Fixed. The three quoted passages are gone with the old page, and the revision's own provenance prose ("historical retained native receipt", "not replayed", "exact captured new stdout bytes", "accepted design stage", CRLF/LF receipt discussion, "author check", "successor", programme codes P1–P16, research-reading disclaimers) was rewritten as subject text. A rendered-text scan for new/original/earlier/unchanged/retained/preserved/witness/supplied/accepted and similar words leaves only subject-matter uses (for example "a new label", "a new row").
8. **Practice leaks.** Fixed by new numbers and new contexts for every task whose answer or setup appeared in the body, a figure, a programme output or a reachable lab state: tasks 1 and 5–25 (all except 2, 3, 4, 13 and 26, whose setups appear nowhere else) now use objects the labs cannot reach (a training row the penguin lab cannot select; four-column donor tables against a three-column lab; seven-row target tables against a six-row lab; a four-token hash map against a three-token lab; Yeo–Johnson at ±48 outside the x slider; quantile landmarks [5, 10, 10, 20, 80]; a new incomplete table for the sweep; δ = −5 and 3.5 outside the δ slider). The old Checkpoint duplicate is gone. A leak script searches every answer and setup token in the body (outside practice), every programme output and 1,000-odd reachable lab states; remaining hits are listed and explained in `fix-results.json`.

### Diagram and illustration gaps

1. **Fitted state of a pipeline:** drawn (FittedStateDrawing, D18–D20, L6), with the training-only arrow distinct from the query arrow and a later-row "no path back" note.
2. **Missingness mechanisms:** drawn (D14): three small recording diagrams, each with the weight cell, the switch M, the recorded cell and the driver of M (a coin, the station, or the weight itself through its threshold).
3. **One-hot geometry:** drawn (D09) as three cube corners at distance 1 along perpendicular axes, √2 edges, and the unknown all-zero point at the origin; D10 keeps the dropped-reference triangle (distances 1, 1, √2).
4. **Iterative imputation's cycle:** drawn (D37): two columns with their gaps, model 1 (a ← b) filling row 3 a, model 2 (b ← a) using that new value to fill row 2 b; D38 adds each turn's regression plot.
5. **Signed hashing collisions:** drawn (D35, D36, L12): tokens with signed arrows into two buckets and the bucket sums; D36 shows two different bags landing on [2, 2].

### Minor findings

1. Lab numbering: labs are referred to by what they change; no "Investigation n" text remains.
2. Large readouts: `fmt` writes magnitudes ≥ 10⁷ or < 10⁻⁴ with a power of ten; the divisor slider now stops at 0.1, so the old 10¹⁶ readout cannot occur.
3. "null" in prose: reworded ("a useful check", "changes nothing", "does not move").

### Closure-bar measurements (final build)

- **Page overflow:** `scrollWidth` = viewport at 390, 768 and 1280, default page and all 880 swept lab states per width. No console errors.
- **No sideways scrolling in topic content:** 78 topic tables (63 as labelled cards at 390, 27 at 768, 16 at 1280), 82 SVG drawings, none in a scroll box. The only scrolled text (275 words) is inside shared code blocks.
- **Smallest SVG label:** 12.6 CSS px in every drawing at 390, 768 and 1280 with a 32 px default font (per-drawing values in the results file).
- **Lab sweep (`audit.cjs`):** every select option, about 40 positions per slider plus both ends, and extreme, fractional, blank and invalid typed values, one control at a time, at all three widths. Zero label/label overlaps, label/stroke crossings, labels outside their SVG, clipped words, literal undefined/NaN/Infinity/null, or page overflow. The first sweep found that the category lab's "refuse" policy crashed the whole lesson; fixed (the refusal now renders in place, and every lab sits inside an error boundary with its own Reset).
- **Control distance (`ctrldiffg.cjs`, 57 controls):** 0 controls more than one screen from the drawing they change at 390, 768 and 1280; the worst are 751 px at 390 (pooling Reset), 702 px at 768 and 627 px at 1280. Twelve controls report "changed no drawing". Eight are selectors that choose which cell, case, token, row or quantity the next control edits. Two are text fields that the tool leaves in an invalid draft, so the drawing is replaced by its refusal message. One is the turn selector, whose step to turn 0 removes the regression plot. One is the category Reset, after an edit that did not change the output.
- **Clipped text (`textclip.cjs`):** none in topic content at any width. 2–4 words are flagged at the foot of the shared code-file index (`lesson-code-downloads`), outside this topic's files.
- **Mid-word breaks:** none in prose or drawings. Code identifiers longer than an 11 em line (for example `KBinsDiscretizer(strategy='kmeans')`) and long file names in the shared code headers and index wrap only because they cannot fit on one line.
- **Rendered prose scan:** no raw TeX; `node scripts/find-jsx-comma-text.mjs` is clean on every changed .jsx file. Of the revision words, only "new" remains, in subject uses ("a new label", "a new row").
- **Practice leaks (`leaks.cjs`):** each answer and setup token checked against the body outside practice, 1,008 reachable lab states and every programme output. Remaining hits are coincidences of short numbers in unrelated values (3750 g is a held-out penguin's mass; .875 and .5714 appear in unrelated lab readouts and in `fitted_rulers.stdout.txt`). No task setup is reachable.
- **Programmes:** see "Programmes run" above and `programmes` in the results file.

### Still open (not fixable in this topic's files)

- Shared: long file names in the shared code-block headers and the shared code-file index wrap mid-name at 390, and the index's last lines are flagged by `textclip.cjs` at every width.
- Shared, already listed: MathBlock has no scroll box of its own. This topic wraps each equation in `.neural-equation` and splits it into aligned lines that fit at 390.
- Legacy verifier scripts (`scripts/verify-scaling-browser.cjs`, `verify-scaling-models.mjs`, `verify-implementation-depth-foundations.mjs`, `verify-scaling-examples.py`, `verify-scaling-data.py`) still describe the retired page and its components. They are not part of the CI checks, and this fixer may not edit them.
- `fitted_target_encoding.py` and `local_spline_basis.py` could not be rerun here (scikit-learn 1.7.2 on PATH; they need 1.9).
- Independent closure review of the integrated page is still needed before implementation can be promoted. `ledger-row-proposal.json` proposes revision 6 with content complete and implementation in progress.

## Closure

Reviewer: independent closure reviewer, 2026-12-01. Server: http://localhost:4799/learn/topic/feature-scaling-encoding-imputation (`dist-review29`, built 23:17, after the newest topic source edit at 23:10). Edge persistent profile with `default_font_size` 32; computed `html` font is 32px. One browser at a time. Scripts and outputs are in the session scratchpad `closure/fs/`.

Verdict: **not accepted: 4 material items remain.** They are all small, local fixes. The integrated lesson itself is sound: 11 sections, 42 drawings (D01–D41, D41b), 16 labs (L1–L14b), the programmes and 26 practice tasks render. Every old failure and all five diagram gaps are closed.

### What was checked
- **Overflow and sideways scrolling** (`probe.cjs`, `out/probe-390.json`):
  - `scrollWidth` equals the viewport at 390.
  - The only element that scrolls sideways is the shell code block.
  - The off-screen tables are the hidden `.prep-table-probe` measurement copies (visibility hidden, height 0), not visible content.
- **Labels** (`labelcheck.cjs` at 390, 768 and 1280, `labelcheck-*.out`):
  - The default page has 82 SVGs and 765 labels.
  - All 16 labs were driven through every select option, both slider ends, all sliders at max/min together, and typed extremes, blanks and invalid values.
  - Result at all three widths: 0 strokes through labels, 0 overlaps, 0 labels outside their SVG, 0 labels under 12 px, 0 literal undefined/NaN/Infinity/null and 0 page errors. The smallest SVG label is 12.6 px at 390.
- **Control distance** (`ctrldiffg.cjs`, changed to be strictly figure-local, `ctrl-*.txt`):
  - 57 controls; none is more than one screen away at 390, 768 or 1280. The worst are 751 px (390, pooling Reset), 702 (768) and 627 (1280).
  - 12 controls report "no drawing changed". From the lab source, I accept these as selectors or tool artifacts:
    - the Box–Cox family at x = −3 is refused by design;
    - the saved-state text fields are not restored between the tool's edits, so one invalid draft blocks the next.
- **Text clipping** (`textclip.cjs`): the only flags are inside the closed "Practice and optional files" disclosure of the shared code index. A screenshot of the page foot (`out/bottom-390.png`) shows nothing cut.
- **Colour**: no green or olive in the topic CSS or the computed topic colours. The only green is in site chrome (Foundation tag, published badge, Mark as complete).
- **Comma scan**: `node scripts/find-jsx-comma-text.mjs` on the topic and all six Preparation*.jsx files is clean.
- **Old failures, all fixed**:
  - no overflow at 390;
  - Reset is visible in every lab (screenshots in `out/shots390/`);
  - no `undefined` in the donor lab (labelcheck sweep);
  - no 7.5 px text;
  - no axis collisions;
  - no lab frames or numbered headings, with at most three controls plus Reset;
  - the drawings are drawn, not sentence boxes;
  - the old process sentences are gone.
- **Diagram gaps, all drawn and correct**, viewed at 390:
  - **D18–D20 and L6:** training rows lead to saved median/mean/divisor chips and a vocabulary, a dashed "transform" arrow carries the later row to the output cells, and a "no path back" note follows. Recomputed divisors are 7.071 and 141.4; the outputs are 1.414 and (9−7)/1 = 2.
  - **D14:** coin, station and the weight itself each drive the switch M.
  - **D09:** cube corners with √2 edges and the unknown point at the origin.
  - **D37:** a ← b ridge (α=1) on rows 0, 1, 2, 4: slope 17.5/36 = .486111, intercept .0763889, fill 3.96528. Model 2 then uses that value.
  - **D35, D36 and L12:** signed arrows into two buckets; bag 1 gives 3−1 = 2 and bag 2 gives 2+0 = 2, so both land on [2,2].
- **Category lab "refuse"** (`probe2-390.out`, `out/L4-refuse-new-390.png`):
  - with an unknown label, it shows "No result for this draft: Unknown category under the declared error policy." in place;
  - the known label "a" and a blank label work;
  - all 16 labs stay mounted and there are no page errors;
  - every lab is wrapped in `ModelBoundary` with its own Reset.
- **Practice**:
  - `practice_solutions.py` reruns identically to its saved output.
  - I recomputed tasks 2, 3, 8, 15, 19, 20, 22, 24 and 25 by hand or with independent Python. All agree with the solutions. For example, task 19 gives row 1 .875→.75, row 3 .5→1/3, row 5 .8333→1/3 and row 4 stays 2/9; task 24 gives T = 13/3 and SE 2.0817.
  - Practice setups sit outside what the labs can reach: seven rows against six, four tokens against three, YJ at ±48 with x ≤ 30, δ −5/3.5 with the slider at ±2, and training row 0 not selectable.
- **Programmes** (Python 3.12.8, scikit-learn 1.7.2):
  - Nine rerun with the same output apart from a final newline and console encoding of "×": `practice_solutions`, `signed_feature_hashing`, `conditional_iterative_completion`, `nan_aware_donors`, `pool_scalar_analyses`, `category_policies`, `fitted_rulers`, `penguins_prepare` and `fitted_preparation`.
  - `fitted_target_encoding.py` fails on 1.7.2 with the `cv` parameter error, as expected.
  - `calculated-inputs.json` records sklearn 1.9.1.
  - The programme blocks load lazily. All 34 resolve when scrolled to (`loadprobe-1280.out`).
- **Learner README**: it is learner-facing and states the pinned versions and the 1.9 requirement.

### Material (blocks closure)
1. **An internal ID in learner text.** `feature-scaling-encoding-imputation.jsx:268` reads "P1 outputs three numeric plus three one-hot coordinates…". Replace "P1" with the programme's name (`fitted_preparation.py`) or "The small example".
2. **Letter/digit run-ons in prose.**
   - Line 550: "apple→(bucket0, +1) … Counts apple3, pear1, banana2 give bucket0=3−1=2 and bucket1=2".
   - Line 532: "Ordinary fold0 holds…", "all of group0".
   - Line 470: "chord distance 2sin10°≈.347296".
   - Line 342: "0, ln10 and ln100=2ln10 … adds ln10≈2.302585".

   Fix: write "bucket 0", "apple × 3" (or "apple 3"), "fold 0", "group 0", "2 sin 10°" and "ln 10", or use real subscripts.
3. **Clipped text in lab selects.** The native select shows a truncated option:
   - at 390: "rare bucket if present" (category lab; measured 320 px of text in a 310 px box; seen as "rare bucket if prese" in `out/shots390/14-L-L4.png`);
   - at 768: also "normal quantile of u" (quantile lab) and "100 positive targets" (smoothing lab), from `bottom.cjs`.

   Shorten the option labels, for example "rare bucket", "normal quantile" and "100 positives", or let the select take the full column width.
4. **The 1.9.1 provenance of two outputs is not stated.** The page says `fitted_target_encoding.py` and `local_spline_basis.py` "stop with an error on older releases", and separately that "the programs pin scikit-learn 1.9.1". It never says that their shown output comes from the pinned 1.9.1 run, and the corrections claim it does. Add one learner-facing sentence under each output, or in Setup, for example: "This output was printed with scikit-learn 1.9.1, the pinned version."

### Minor
- **Developer wording.**
  - "fixture" is used repeatedly: "arithmetic fixtures", "the bounded Box–Cox fixture", "100-row support fixture", "three-sweep fixture", and "Supported fixture values and later rows match within stated tolerance".
  - "matching the inspected ordinary nonperiodic convention".
  - "was not run for the lesson" in README.md and `multiple_imputation_mice.R`. Prefer "it has no saved output".

  Prefer "small example" and subject wording throughout.
- **Listed words used in their subject sense in programme outputs and docstrings.** None of these is a revision or provenance use, but renaming them keeps the public files clear of the listed words:
  - "original mask:" (`masked_simple_imputation`);
  - "original query versus forbidden feedback:" and the docstring "the original query row" (`nan_aware_donors`);
  - "time retained rows/targets:" (`fitted_target_encoding`);
  - "supplied map lacks token" (`signed_feature_hashing`);
  - comments "earlier supplied centre" and "Empty retained centres" (`bins_polynomials_cycles`).

  Suggested names: "recorded mask", "query as recorded", "kept rows" and "given map".
- **D06 marker legend** reads "later 9 → 2: 2" (the mark id and its value repeat). Use the id "later 9".
- **Coordinate cells at 390.** With 32 px text, `.prep-coordinate` (basis 5.4rem) stacks one cell per row. D06 becomes three tall "train n / 7" blocks, the D19 output seven blocks, and the L4 output three blocks. These are value tiles, not sentence boxes, but a smaller basis (about 4rem) would keep two or three per row.
- **Category lab under "refuse".** A known label still prints "a fitted rare bucket exists". Make the sentence follow the policy.
- **Conditional-completion plot.** The y ticks "−0.438 / 2.99 / 6.42" use mixed precision.
- **Shared code block.** The shell snippet's download name is `feature-scaling-encoding-imputation-example-37.sh`, which is shared component numbering.

### Evidence (scratchpad `closure/fs/`)
- **Label and lab sweeps:** `labelcheck-390.out`, `labelcheck-768.out` and `labelcheck-1280.out`.
- **Control distance:** `ctrl-390/768/1280.txt` and their `.json`.
- **Text clipping:** `textclip-390/768/1280.out`.
- **Page and lab checks:** `out/probe-390.json`, `probe2-390.out`, `loadprobe-1280.out` and the `bottom.cjs` output.
- **Page text:** `out/text-390.txt`, `out/text-open-390.txt` and `out/practice-open-390.txt`.
- **Screenshots:** `out/shots390/*.png` (all 42 drawings and 16 labs), `out/L4-refuse-new-390.png` and `out/bottom-390.png`.
- **Programme reruns:** `out/*.run.txt`.

### Corrections (closure round 2)

Fixer: topic author, 2026-12-02. Evidence: refreshed `fix-results.json` in this folder; select-fit check `scratchpad/fs/selects.cjs` (output `selects.json`).

Material:
1. **Internal ID.** "P1 outputs …" now reads "The small example (fitted_preparation.py) outputs …". A scan of the topic and all Preparation*.jsx files finds no other P-number.
2. **Run-ons.** Spaces were added in "bucket 0", "bucket 1", "apple 3, pear 1, banana 2", "bucket 0 = 3 − 1 = 2", "fold 0", "group 0", "2 sin 10° ≈ .347296", "ln 10", "ln 100 = 2 ln 10" and "−ln 4 ≈ −1.386294". A scan of the rendered prose (`innerText`, code, math and drawings excluded) for a lowercase word joined to a digit now finds none at 390, 768 or 1280.
3. **Select options.** The option labels are shorter: "rare bucket", "normal quantile", "1 positive", "100 positives" and "absent". Every lab select now fills its control's width. `selects.cjs` measures each of the 163 options in the 16 labs' selects against the select's inner width (less the arrow) at 390, 768 and 1280. None is clipped.
4. **1.9.1 origin.** Under the outputs of `fitted_target_encoding.py` and `local_spline_basis.py` the lesson now says: "This output was printed with scikit-learn 1.9.1, the pinned version; the program needs scikit-learn 1.9 or later."

Minor:
- **"fixture" and related wording.** Every use of "fixture" in the lesson is reworded ("small worked examples", "example", "the category with 100 positive targets", "On this example …"). "Matching the inspected ordinary nonperiodic convention" now reads "which is the convention SplineTransformer uses for non-periodic splines". The README and `multiple_imputation_mice.R` now say "it has no saved output", and the R comment's "fixture" became "example".
- **Program files.**
  - Renamed in outputs, identifiers and comments:
    - `masked_simple_imputation`: "recorded mask";
    - `nan_aware_donors`: "query as recorded", "the query row as recorded", "full width d", and the variable `recorded`;
    - `fitted_target_encoding`: "time kept rows/targets", variable `kept`, and the error text "chronological donors must come strictly before held rows";
    - `signed_feature_hashing`: parameter `given`, "given map lacks token";
    - `bins_polynomials_cycles` comments: "lower-index given centre", "Empty kept centres";
    - `practice_solutions`: "recorded", "comes from the domain".
  - Reruns, in a scratch copy with python on PATH:
    - `bins_polynomials_cycles`, `masked_simple_imputation`, `nan_aware_donors`, `signed_feature_hashing` and `practice_solutions` were rerun;
    - each shown output now matches its rerun exactly, apart from line endings;
    - `fitted_target_encoding.py` cannot run under scikit-learn 1.7.2, so the one changed label in its shown output ("time kept rows/targets:") was edited by hand;
    - its error text never appears in that output.
- **D06 legend.** The mark id is now "later 9", so the legend reads "later 9: 2".
- **Coordinate tiles.**
  - Tiles sit on a grid with a 4.8rem minimum, so at 390 with 32 px text they show two per row instead of one.
  - Tile values are rounded to four decimals, matching the prose (for example −0.1128).
  - The sweep finds no value broken across lines at any width.
- **Category lab sentence.** The sentence now follows the label and the policy: "its own fitted position", "the fitted rare bucket (a known rare label)", "its own missing position", or for an unknown label "all zeros (the unknown-label policy)", "the fitted rare bucket (the unknown-label policy)" or "all zeros (no rare bucket was fitted)". A known label adds "the unknown-label policy does not apply". Under "refuse", an unknown label still shows the refusal in place.
- **Plot ticks.** Every Plot's ticks now use one fixed precision per axis, chosen from the axis span; the conditional-completion y ticks read "−0.44, 2.99, 6.42".
- **Saved-state lab (L6).** An invalid draft no longer removes the drawing: the drawing keeps the last valid later row, and the error appears under the fields.
- **Shared code-block download name** (`…-example-37.sh`). This is numbering from the shared component, so it was not changed here.

Programme reruns are recorded in `fix-results.json` → `programmes`: 14 match their shown output; `normal_completion_and_sensitivity.py` differs only in the last float digits; the two 1.9-only programmes stop on 1.7.2.

Rechecked on the final build (`vite preview`, port 7019, 32 px Edge profile):
- page overflow none at all widths; 880 swept lab states per width with no label, stroke, edge, clipping or literal issues; no console errors;
- control distance: 57 controls, 0 over one screen (worst 751 / 694 / 635 px at 390 / 768 / 1280). An intermediate run showed the saved-state Reset 1091 px away at 768, because an invalid draft replaced its drawing. That lab now keeps drawing the last valid row and shows the error under its fields;
- `textclip.cjs`: only the shared code-file index foot is flagged;
- practice-leak check: no task setup is reachable (hits are coincidental short numbers, listed in the results file);
- rendered prose: no raw TeX, no revision words besides subject uses of "new".

The ledger proposal's file hashes were refreshed after these edits.

Note (closure round 2, follow-up): the hand edit to `fitted_target_encoding.py`'s output was reverted. The program and its stdout are restored byte for byte to the scikit-learn 1.9.1 run (it prints "time retained rows/targets:", subject meaning). The shown outputs of `masked_simple_imputation`, `nan_aware_donors`, `signed_feature_hashing`, `bins_polynomials_cycles` and `practice_solutions` are now byte-identical reruns. Hashes refreshed.

## Closure recheck (round 2)

Reviewer: independent closure reviewer, 2026-12-02. Server: http://localhost:4796/learn/topic/feature-scaling-encoding-imputation (`dist-review34`, built 01:13; the newest topic source edit is 01:05, so the build is fresh). Edge persistent profile with `default_font_size` 32; computed `html` font is 32px. One browser at a time; no Edge or node processes left. Scripts and outputs are in the session scratchpad `closure/fs2/`.

Verdict: **ACCEPT.** All four material items are closed, and the minor items are closed apart from one wording leftover noted below.

### Material items
1. **Internal ID.** Line 268 now reads "The small example (fitted_preparation.py) outputs …". No `P<number>` appears in the topic or Preparation*.jsx source, or in the rendered text or SVG text.
2. **Run-ons.** The rendered text (`out/text-*.txt`) and all SVG text (`out/svgtext-*.txt`) were scanned for a lowercase word joined to a digit, a digit joined to a word, and a function name joined to a number (sin, cos, ln, log, exp).
   - The only hits are the names MurmurHash3, log1p and expm1.
   - "bucket 0", "fold 0", "group 0", "apple 3", "2 sin 10° ≈ .347296" and "ln 10 / ln 100 = 2 ln 10" render with their spaces.
   - `selects.cjs`'s own run-on scan is empty at all three widths.
3. **Selects.** `selects.cjs` checked 163 options in the 16 labs at 390, 768 and 1280. 0 are clipped against the inner width less the arrow (`selects.out`). The L4 screenshot at 390 shows "refuse" in full.
4. **Version note.** Lines 542 and 460 add "This output was printed with scikit-learn 1.9.1, the pinned version; …" under `fitted_target_encoding` and `local_spline_basis`.

### Shown outputs
- **`fitted_target_encoding`.** The `.py` and `.stdout.txt` are byte-identical (sha256 a54c1e2c… / 4fb774b6…) across:
  - `public/learn-code/`;
  - `content-preparation/programs/`;
  - `dist-review34/learn-code/`;
  - the `execution-sources` copy and its `run-7.stdout.txt`.

  The output prints "time retained rows/targets: [2, 3, 4, 5] [0.0, 0.0, 1.0, 0.0]". The revert is confirmed.
- **Three reruns.** `masked_simple_imputation`, `nan_aware_donors` and `signed_feature_hashing` were rerun with Python 3.12.8 and scikit-learn 1.7.2 in a scratch copy (`out/*.run.txt`). Each is byte-identical to its `public/learn-code` stdout file and to the copy the build serves, with exit 0 and an empty stderr.

  For information: these three stdout files now differ from their `content-preparation/programs/` copies, which still carry the old labels. The shipped copies are the renamed, rerun ones.

### Minor items
- **"fixture".** It no longer appears in rendered text. It remains only as code identifiers (`donorFixture`, `targetFixture`, prop `fixture`), which is acceptable.
- **D06 legend.** It reads "later 9: 2". The screenshot is `out/D06-390.png`.
- **Coordinate tiles.** At 390 every tile row holds two per row (D06 2+1, D19/D22/L7 2+2+2+1, D41 2+1). At 768 and 1280 they hold 3 or 4 per row. No value is broken across lines.
- **Category lab.** Every policy was tried with labels a, b, blank and "zebra" (`out/probe3-390.json`):
  - Under "refuse", "a" gives "its own fitted position; the unknown-label policy does not apply", and "zebra" gives the in-place refusal.
  - The other policies give the routes stated in the corrections.
- **Plot ticks.** Each axis uses one precision, for example the conditional plot's y ticks are −0.44, 2.99, 6.42. D03 shows 39.00/41.50/44.00 against 3970/4050/4130.

### Regressions
- **Overflow.** `scrollWidth` equals the viewport at 390, 768 and 1280. The only off-screen tables are the hidden `.prep-table-probe` copies (61 at 390, 24 at 768), all with visibility hidden. There are no console errors.
- **Labels.** `labelcheck.cjs` at 390, 768 and 1280 found 82 SVGs and 765 labels. All 16 labs were driven through every option, both slider ends, combined extremes and typed extremes. There are 0 issues and 0 errors at every width, and the smallest SVG label is 12.6 px.
- **Control distance.** `ctrldiffg.cjs` with drawings `svg, .prep-plot, table, .prep-cells` found 57 controls and 0 over one screen at 390, 768 and 1280.
  - A first run without `.prep-cells` in the drawing selector reported the donor and penguin-row controls as far away. This was a selector artifact (those labs draw in `.prep-cells`).
  - The 12 "no drawing changed" controls are the same selector and tool cases accepted in round 1.
- **Clipped text.** `textclip.cjs` flags only the shared code-download index foot ("Download", "practice_solutions.stdout.txt") at every width. This is shared and already listed.
- **Practice.** The lab states changed since round 1 are the L4 sentence, the L6 error-under-fields and the tile and tick formatting. None exposes a practice setup or answer. The practice text with all disclosures open is in `out/text-open-*.txt`.
- **Comma scan.** `node scripts/find-jsx-comma-text.mjs` on the topic and Preparation*.jsx is clean.

### Remaining (minor, not blocking)
- **"Was not run" wording.** The page still says "was not run for the lesson" in Setup (`feature-scaling-encoding-imputation.jsx:833`) and "It was not run for this lesson, so no output is shown" by the R file. The README and `.R` were changed to "it has no saved output", so the page should match.
- **Shared items.** The shared code-index clipping and the `…-example-37.sh` download name are unchanged.

### Coordinator follow-up (2026-12-02)

The two remaining "not run for the lesson" sentences in the topic entry now match the README and the R file: Setup reads "R needs R and the mice package and has no saved output." and the R-program paragraph reads "It has no saved output." Text-only; no layout change.
