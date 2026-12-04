# Independent Component Analysis (ICA) — skill-conformance review

Reviewed: 2026-11-30, source as of commit 3f426dcd plus working tree. The lesson files are unmodified in the working tree:
- `src/learn/data/topics/independent-component-analysis-ica.jsx`;
- `src/learn/components/lesson-labs/ica-reading-flow/*`.

Reviewer: independent.
Verdict: material improvements

The ledger records revision 4 with both phases complete (`docs/teaching/classical-ml-reading-flow/independent-component-analysis-ica/reading-flow-revision.md`). The page has 13 sections, 45 drawings (143 SVGs), 12 live investigations, 14 displayed programmes and 26 practice tasks plus a project. The mechanism is drawn thoroughly and in order:
- source traces → weighted channel sums → the mixing matrix as columns;
- the known inverse and the sum/contrast singular directions;
- the coin tree, the U,U² table and the whitened diamond's zero events;
- centering, covariance rulers, whitening and the free orthogonal rotation;
- projection kurtosis for binary and Laplace sources, the zero-kurtosis three-point law and the Gaussian circle;
- one cubic FastICA update, deflation and the polar factor;
- the operator bundle, calibration assignment and the recording split;
- contribution removal, leakage and the residual policy;
- Jacobian density, curvature, lag matrices, delays and nonlinear/auxiliary branches.

Numbers I recomputed with Python -B agree:
- E[z y³]=(1.024,.432), r=(−1.376,−1.368) → (−.709165,−.705042);
- polar factor [[2,−1],[1,2]]/√5;
- MI .636514168 nats;
- Laplace κ at 30° 1.875 and binary κ −1.25;
- outlier mean (20,0), sum of outer products [[8020,16],[16,20]], covariance [[1604,3.2],[3.2,4]];
- lag matrices [[.5,.3],[.3,.5]] and [[.34,.30],[.30,.34]], with the two-lag objective .36/.09/0 at 0°/30°/45°;
- shifted-curvature direction (−10,10);
- PCA−ICA .106212 and ICA−raw .224160.

Evidence: http://localhost:4798/learn/topic/independent-component-analysis-ica (dist-review11, a production build of the current source). The Edge persistent profile has `default_font_size` 32, and computed `html` is 32px at 390, 768 and 1280. Scripts and outputs are in `scratchpad/review/cml15/` (`ica/`).
- **Capture:** `capture.cjs` gives `ica/cap/report.json`, 430 element shots and the text dump. No console errors.
- **Clipping:** `textclip.cjs` measures every word rect against the viewport and against hidden/clip ancestors, with details open, at 390 and 768. No clipped words.
- **Control distance:** `ctrldiffg.cjs` (generalized from `ens/ctrldiff.cjs`) measures each control against the drawing it actually changes. Results are in `control-distance.txt` here.
- **Sweep:** `sweep.cjs` covers all 12 labs at 390, both ends of every input and every select option.
- **Other scans:** `minfont3.cjs` (smallest SVG text 13.1 px at 390) and `runon.py` (no run-ons; all 27 hits are math notation).
- **Comma check:** `node scripts/find-jsx-comma-text.mjs` on the topic and its five drawing files reports nothing.
- **Not counted (shared follow-ups):** NeuralTable inline code and min-width, MathBlock equations panning at 390, and the LessonTable 40rem threshold.

## Material findings
1. [D] Practice answers are on the page for 24 of 26 tasks. Most tasks reuse the body's worked example with the same numbers, and several are also printed in programme output or reachable as a lab's default state. Only task 4 (new development correlations) and task 6 (study design) are clean.

   | Task | Where the answer is already shown |
   | --- | --- |
   | 1 | §10, A=[[3,1],[1,1]], s=(3,−4): (9,3), (−4,−4), "removing the first leaves (−4,−4)"; also `component_contributions` stdout |
   | 2 | `projection_contrasts` stdout, "source_frame_degrees 30.0 … analytic_Laplace_kurtosis 1.875" |
   | 3 | §6, "With linear g(y)=y … r=0. Normalizing it would divide by zero"; also the deflation-inside-iteration sentence in §7 |
   | 5 | §10 and the D35 lab default (ε=.2, q=2): (.8,−.4) and (−.8,.4) |
   | 7 | §1 nonsymmetric witness A=[[2,3],[1,4]] → (−1,−3), "S@A would incorrectly give (1,−1)"; also the D03 caption |
   | 8 | §2, s=(3,−4), swap then −2 → s′=(8,3), columns (−1/2,−1/2) and (3,1) |
   | 9 | §2, a=1.99, condition 399, ".01 … becomes a source error of 1" |
   | 10 | §3, U uniform, V=U², all values |
   | 11 | §3, "at q=.5 it is 2/9"; D08 lab |
   | 12 | §4, population variance 3/4, factor √(4/3), "a one-row query does not create a new denominator" |
   | 13 | §4, query (1,−1,1) → (1,−1,0), residual (0,0,1) |
   | 14 | §5, the −√3/0/√3 law with E[y²]=1, E[y⁴]=3, E[y⁶]=9, Gaussian 15 |
   | 15 | §5/§12 Gaussian circle and unequal-lag reasoning |
   | 16 | §6 "If the vector flips sign … Euclidean distance is 2"; white-axis κ −1, diagonal −2 |
   | 17 | §7, p=(.6,.8), r=(1,0): (.36,.48), (.64,−.48), .8, (.8,−.6); the D23 lab readout at its default |
   | 18 | §7 polar factor with every intermediate |
   | 19 | §8 operator bundle, (11,−4) → (1,−1) → (0,√2) → (1,−1) → (11,−4) |
   | 20 | §8, [[.9,.8],[.85,.1]] → swap 1.65 vs 1.0 |
   | 21 | §9, ".106212 … .224160" |
   | 22 | D34 table "‖c₁‖² 90, ‖c₂‖² 32, 2c₁ᵀc₂ −96, ‖x‖² 26" |
   | 23 | §11 / D38 / `objective_mechanisms` stdout: observation area .5, density 2 |
   | 24 | §11, H=[[.5,1],[1,.5]], shift .6, eigenvalues .1/2.1, d=(−10,10) |
   | 25 | §12 ".4I and no preferred axis" |
   | 26 | §12 common filter and δ examples, with the same δ=0 statement |

   Fix: give each task changed operands and a changed context. Examples:
   - task 1: A=[[1,2],[1,3]] with a new x;
   - task 17: p=(.8,.6), r=(0,1);
   - task 20: a 3×3 correlation matrix;
   - task 24: a different H and floor.

   Change the lab defaults (D23, D35) so that no default readout reproduces a task.
2. [B] Author, process and revision wording reaches learners, together with internal IDs.
   - **Internal IDs:**
     - "beside D39" (Technical references);
     - "Infomax optimizer in N10" (§11);
     - "the stable-log N2 successor is checked in section 3" (§11);
     - D27's table caption "N7 mapping fitted on calibration";
     - D28's drawing labels "actual L7 step number → line movement" and "L7 initial line; no steps recorded yet";
     - "actual empirical N11 estimates" (§12 drawing);
     - the provenance table's N1–N12/O1/O2 IDs, with statuses such as "Presentation successor; projected display retains original N2 dependency/final digit; direct area arithmetic only, no main replay".
   - **Process and revision language:**
     - "The library, retained-record reader and objective programs below have revised output presentation. Their earlier captured streams remain labelled by version; projected displays are not new executions" (setup);
     - "MNE and Picard are absent in the author environment";
     - the JSON block titled "Current function check" with `"role": "Actual bounded changed-function execution, no instructional main replay"` (§3);
     - "Only the declared output-presentation substitutions have been applied" (§9 and §11);
     - "these mains were not executed again here";
     - "This route has no claimed author stdout or paint";
     - "We have inspected selected model/theorem material, not its entire supplemental proof";
     - reading-scope notes in Further learning and Technical references ("Its substantive sections 1–8 were read for this lesson; original figure pixels were not inspected", "their retrieved extraction was garbled here");
     - `.projected.stdout.txt` and `.historical.stdout.txt` file names.

   Fix:
   - Describe each programme by what it computes.
   - Keep the provenance in the record, not on the page.
   - Remove the "current function check" block or re-present it as an ordinary test of the guard.
   - Rename labels to plain words, for example "step number → line movement" and "mapping fitted on calibration rows".
   - Cite sources by what to read, not by what the author inspected.
3. [E] Tables and one drawing scroll sideways at every width.
   - **Tables:** `.ica-table-scroll` sets `white-space: nowrap` on cells and `width: max-content` on the table. With 32 px text, 23 lesson tables scroll at 1280 and 52 at 390. Examples:
     - the FastICA library-route comparison, 1570/760 px at 1280;
     - the likelihood rows, 1241/760;
     - the calibration mapping, 1231/760;
     - the contribution table, 1113/760;
     - the auxiliary coefficients, 1062/760;
     - the three NMF bridge tables, 914/760.
   - **What hides at 390:** the column headers and values sit off the right edge, so the learner sees only the row labels. The recording calibration table shows "minimum", "maximum" and "sample 16000 reference" with no visible numbers, and the fitted-shape table shows only row names (`recording-timeline-tables-390-32px.png`).
   - **Drawing:** the recording split timeline (D30) has `min-width: 540px` under 650 px and scrolls at 390, with its "selection/evaluation" labels off-screen.
   - **Mid-number break:** `.ica-lesson { overflow-wrap: anywhere }` splits values in prose. The D30 caption breaks "6553.|6/65535".

   Fix:
   - Let cells wrap at word boundaries, or transpose the many-column tables into stacked label/value rows at narrow widths.
   - Recompose the timeline vertically below 650 px.
   - Replace `overflow-wrap: anywhere` with `normal`/`break-word` and keep numbers unbreakable.
4. [C] One investigation puts controls more than one screen from the drawing they change (`control-distance.txt`).
   - **D23 (deflation):** the "Angle control detent" select and Reset change only the upper subtraction drawing. They sit 1330/1350 px below it at 390 (844 screen) and 1036/1092 px at 1280 (900 screen). Between them are the key, the normalized-row plane and its key (`deflation-controls-390-32px.png`).
   - **Borderline:** in a first pass with different operated values, D27's Swap measured 857 px and D42's Reset 923 px at 390.

   Fix: put D23's two planes side by side in one SVG, or place the controls between the subtraction plane and the normalized plane. Shorten D27 and D42 so that the changed plot sits directly above the controls.
5. [E] One lab draws outside its box at an allowed value.
   - **What breaks:** D27's "Signed first-source scale" accepts any value in [−2,2]. At −0.000001 (and after Swap at that value) the decoder plane's auto-domain becomes ±2,000,000. The axis labels "−2000000" and "2000000" are drawn outside the SVG and outside the figure (sweep `ica/sweep/w390-lab8-ica_d27.png`).
   - **Fix:** clamp the plotted domain or format the axis labels compactly, and treat |scale| below a stated floor like the zero case.

## Diagram and illustration gaps
None material. The basic object (sources → signed column contributions → channel sums) is drawn first, and each later mechanism has its own drawing.
1. (Minor) The real recording is shown only as envelopes and a table. One small scatter of two abdominal channels in the training interval, before and after whitening, would connect the toy diamond to real data.

## Minor findings
1. The `neural-equation` wrappers pan at 1280 for two equations as well as at 390: K (967/760) and the update rule (849/760). The 390 case is the shared MathBlock follow-up. Breaking these two into two lines would remove the 1280 case.
2. D42's δ input refuses non-integers silently: typing 0.5 leaves the drawing unchanged with no message. Show the integer rule next to the field.
3. The page is very long for a learner (about 110 min reading plus 180 min practice). The 26 tasks overlap heavily with the body; after fixing finding 1, fewer and more transfer-oriented tasks would serve better.
4. The `.json` "Current function check" code block appears in the file index as "example-06.json", which a learner cannot interpret.

## Verified clean
- Computed html font 32px at all three widths; no page-level overflow (`scrollWidth` = `clientWidth` at 390, 768 and 1280); no clipped words outside scrolling regions.
- No raw TeX, `_` or `^` in learner text. The scan's `undefined` hits are explanatory prose ("correlation is undefined"), not values. No literal null, NaN or Infinity in readouts across 81 swept states.
- No console or page errors in capture or sweep.
- SVG text is at least 13.1 px at 390. The D02/D03 branch labels "+", "× 1" and "× 2" that the bounding-box scan flagged sit beside their branch strokes in the screenshot. Two hits were not individually inspected: a "½" label on the 24th SVG crossed by a line, and the timeline's "12s/16s" tick labels.
- No letter/digit or letter/minus run-ons.
- Every control changes a drawing (except the δ non-integer case above).
- The comma-expression scan is clean.
- The colour mapping (amber and blue sources, neutral unaligned C1/C2) is declared in §2 and held through calibration.

## Corrections

Fixer pass 2026-12-01 (topic author, improve mode scoped to this record). Verified on a production build (`dist-fix-ica`, port 7017) with an Edge persistent profile at `default_font_size` 32 (computed html 32 px at 390, 768 and 1280). Evidence: `fix-evidence/results.json` (page overflow, table card state, control distances at 390/1280, clipped-text scan, 390 lab sweep), five screenshots in `fix-evidence/`, and `practice_check.py` with its output `practice-check-result.txt`.

### Material findings
1. **Practice leaks — fixed.** All 24 leaked tasks have new operands and new contexts (two-microphone mix A=[[1,2],[1,3]]; three Laplace sources on w=(2/3,2/3,1/3); an even contrast g=y² on the diamond; hum/voice leakage through column (1,3); a two-row transpose table with A=[[1,−2],[3,1]]; opposite columns A(b)=[[1,b],[b,1]] at b=−1/−.95; U uniform on ±1,±2 with V=U²; five training rows; plane x₂=x₃ with query (2,1,3); binary plus a √5 three-point source with κ=0 at 45°; a 30° lag rotation with coefficients .9/.5; line movement for three candidates; p=(5/13,12/13); polar factor of rows (1,−3),(3,−1) and parallel rows (1,2),(−2,−4); query (2,3) with μ=(−1,4); a 3×3 signed assignment; a different study's .21/.38/.41; c₁=(4,−2), c₂=(−1,3); B=diag(3,1/2); H=[[1,2],[2,1]] with floor .5; lag pair .7I and [[.29,.20],[.20,.29]]; a difference filter and a new delay model). Tasks 4 and 6 are unchanged. `practice_check.py` recomputes every new answer with NumPy/SciPy (all pass) and finds none of 34 answer phrases in the rendered body, captions, readouts or the programme outputs. Its `REACH` table records why no lab can reach a task: every lab's fixed operands (mixing [[2,1],[1,2]], kept row (.6,.8), column (2,−1), equal-diagonal lag matrices, impulses at 0/1) differ from the tasks. The D23 and D35 defaults therefore no longer reproduce any task.
2. **Internal IDs and process wording — fixed.** Removed the N/O/D/L identifiers (provenance table, "beside D39", "N10", "N2 successor", "N7 mapping", "L7" drawing labels, "N11"). The setup paragraph now gives versions and run instructions only; the "current function check" JSON block is gone (its guards are described in the §3 prose); "author environment", "projected displays", "mains were not executed", "no claimed author stdout" and the reading-scope notes in Further learning and Technical references are rewritten as plain teaching or citations by what to read. The provenance table is now a "Program and data files" table (file, what it does, section; 20 rows, excerpt of 12 with show-all). The four `.projected`/`.historical` output files were removed from `public/`; running the current programs reproduces their content (`read_retained_recording.py` identically, `ica_recording.py` and `ica_by_hand.py` identically, `objective_mechanisms.py` with MI …129 in the last digit), so the page now shows and links `outputs/*.stdout.txt` produced by those runs. A rendered-text scan for revision words leaves only technical uses ("unchanged" distribution/entropy, "projected" variance).
3. **Sideways scrolling — fixed.** `.ica-table-scroll` (nowrap, max-content) is replaced by a topic-owned wrap: cells wrap at word boundaries and, when a table still does not fit, each row becomes a labelled card (40 of 56 tables at 390, 11 at 768, 8 at 1280). The fit is re-measured after every render, so lab states that lengthen a cell also switch correctly. The D21 history and D32 window (20 rows) show 12 rows with a row count and a show-all button. D30 is redrawn as a vertical timeline that fits every width; D32 envelopes use a compact 360-unit viewBox with no min-width; `.ica-diagram-scroll` is gone. `overflow-wrap: anywhere` is now `break-word`; long number lists and file names got spaces or `<wbr>` after `_`, `.` and `/`; table file links no longer break mid-name. Result: no topic drawing, table or figure scrolls sideways at 390, 768 or 1280; the only remaining scrollers are the shared MathBlock equations at 390 (known follow-up). A split-word scan finds only the soft-hyphen break in "electro-encephalography".
4. **Controls far from their drawings — fixed.** D23's two planes are merged into one plane (candidate, overlap, residual, unit circle, normalized row) with the controls directly under it. Labs were reordered to drawing → controls → readout → further panels/tables: D06, D08, D14, D16, D19 (the static Gaussian curve no longer sits between the plane and the controls), D21, D27 (live decoder plane directly above its controls; the static matching example first), D35, D41. D31's three trace panels became one three-lane stem drawing directly above its selects. D42's four traces became one four-lane impulse drawing. D01 and D28 no longer change with other sections' controls (D28 shows a fixed three-step movement trace from (.8,.6)); D20 shows the fixed worked step. Measured with `ctrldiffg.cjs` (nearest changed drawing): 0 of 33 controls over one screen at 390 (max 739 px) and at 1280 (max 546 px).
5. **D27 drawing outside its box — fixed.** A scale with magnitude below .1 is treated like zero (stated in the control label, readout and §8 prose): correlation and reciprocal decoder are unavailable and the previous usable decoder stays drawn, so the plotted domain is at most ±20. The 390 sweep (both ends, 0 and −0.000001) reports no marks outside any lab.

### Diagram gap
1. **Real-data scatter — added.** D29 now ends with abdomen channels 1 and 2 over the training seconds (every 40th of 12,000 rows), centered in microvolts and after a two-channel whitening computed in the browser, labelled as a picture only (not the four-channel fit), with the stated mean and covariance.

### Minor findings
1. K and the update rule are split into two MathBlocks each; neither pans at 1280 or 768. The 390 panning of shared MathBlocks remains the shared follow-up.
2. D42's δ is now a select with δ = 0, 1, 2 (no silent refusal).
3. Kept all 26 tasks (only new operands) rather than cutting them, to avoid changing the lesson's exercise count in this scoped pass; the read time is unchanged.
4. The `example-06.json` block no longer exists.

### Also fixed while checking
- Raw `_`/`^` notation in prose (X_c, p_q, s_(t−1), Σ_j, h_ij, e^(…) and others, about 50 places) now renders as real sub/superscripts; drawing labels use Unicode subscripts or plain words.
- Each lab now has its question as a lead sentence in the prose just before it.
- The D21 start-angle field shows 36.87 instead of a 17-digit value.

### Still open (shared, not fixed here)
- Shared MathBlock equations pan inside their own box at 390.
- The shared `lesson-code__filename` header can break a long output file name mid-word at 390 and 1280; it needs a shared change (break after `_`/`.`).

## Closure

Closure reviewer, 2026-12-01 (independent; did not write the fixes). Verdict: **NOT ACCEPTED: three material items remain.**

Build checked: http://localhost:4797/learn/topic/independent-component-analysis-ica (`dist-review26`; built 22:05, after the newest lesson source at 21:56). Browser: an Edge persistent profile with `default_font_size` 32. Computed html is 32 px at 390, 768 and 1280. The recording figures D29, D31 and D32 load only when scrolled near. Every scan below first scrolls to each pending slot until none remains. Without that step a scan silently skips all three figures. Scripts and outputs are in `scratchpad/closure/ica/`.

### Closed
- **Practice (finding 1).** I ran `practice_check.py` against my own rendered text (`text-390.txt`) and against fresh reruns of the programs: all checks pass and no phrase leaks. I also recomputed these with Python -B:
  - the polar factor of rows (1,−3),(3,−1) gives (0,−1),(1,0), and the Gram matrix of the parallel rows has eigenvalues 25 and 0;
  - for p=(5/13,12/13), r=(0,1): overlap (60,144)/169, residual (−60,25)/169, norm 5/13;
  - H=[[1,2],[2,1]] has eigenvalues −1 and 3, shifted to .5 and 4.5;
  - R diag(.9,.5)Rᵀ at 30° is [[.8,.1732],[.1732,.6]];
  - the lag-two eigenvalues are .49 and .09;
  - B=diag(3,1/2) gives area 2/3 and density 3/2.
  
  I read all 26 solutions. A full 390 sweep of the labs (both ends of every input, every select option, `sweep/states-390.txt`) shows no answer phrase in any lab state. The D23 default is p=(.6,.8), r=(1,0) and D35's column is fixed at (2,−1), so neither default reproduces a task.
- **Program outputs.** I reran `objective_mechanisms.py`, `read_retained_recording.py` and `ica_by_hand.py`. Each matches its linked `outputs/*.stdout.txt` exactly, ignoring CRLF line endings. Against HEAD, the mutual-information value differs only in its last digit (…128 vs …129).
- **Sideways scrolling (finding 3).** No drawing or table scrolls at 390, 768 or 1280; the page `scrollWidth` equals `clientWidth`. The only remaining scrollers are code/output `pre` blocks and the shared MathBlock at 390 (both shared follow-ups).
  - At 390, 40 of 56 tables are cards and no card cell lacks a label.
  - The program table and D32 show 12 of 20 rows with a show-all button.
  - D30 is a vertical timeline and D32's envelopes are compact.
- **Controls (finding 4).** Measured figure-locally (`ctrl2ica.cjs`), 0 of 28 controls are more than one screen from their drawing. The largest distances are 739 px at 390 (D23 Reset), 405 at 768 and 546 at 1280.
  - D23 is one plane with its controls under it.
  - D31 and D42 are lane drawings directly above their selects.
  - D42's δ is a select.
- **D27 (finding 5).** At −2, 2, 0, −0.000001 and Swap, nothing is drawn outside the SVG. The label states the .1 floor.
- **Diagram gap.** D29 now has both scatters. Recomputed from the CSV: training mean (.45,.24) µV, covariance [[138.7,37.2],[37.2,67.8]], no centered row in the every-40th sample outside ±60, and the whitened covariance is I.
- **Notation.** No raw `_`, `^`, `{` or `\` appears in prose outside code. Every remaining `_` is a file name, a CSV header or a scikit-learn attribute (`components_`, `mixing_`). The run-on scan's 39 hits are all real `<sub>`/`<sup>` flattened by innerText.
- **Other scans.**
  - Text clipping (`textclipL.cjs`, details open, with the visually hidden card `thead` excluded): 0 words clipped at 390, 768 and 1280.
  - Smallest drawing text at 390 is 14.6 px.
  - No console errors.
  - The comma scan is clean.

### Material (blocks closure)
1. **Revision and internal-ID wording is still attached to programs and runs.**
   - **§9 heading:** "Read the recording's retained evidence without inventing a new run". The source is line 303 of the topic `.jsx`.
   - **Program and file names:** `read_retained_recording.py`, `ica_retained_record.json` and `read_retained_recording.stdout.txt` are shown and linked in §9 and in the "Program and data files" table.
   - **Program output:** that output prints "retained channel / retained PCA / retained ICA" and "retained_limit_count".
   - **Docstrings shown in the code blocks:** every displayed program opens with an internal ID:
     - N1–N12, as in `"""N1: row storage…"""` and `"""N8: standard-library reader of retained evidence…"""`;
     - `centered_pca.py` ends with ", N1.";
     - `mne_contribution_route.py` says "source-only in the author environment";
     - `constructed_sources.py`, `fastica_library.py` and `temporal_mixing.py` say "new fixture" or "new empirical … route".
   - **Fix:**
     - Rename the heading by what the learner does, for example "9. Read the saved recording results".
     - Rename the reader, its JSON and its stdout to plain names (for example `read_recording_results.py` and `ica_recording_results.json`) and change the printed prefix, for example "saved channel".
     - Strip N-IDs, "author environment" and "new" from every docstring, then rerun and relink the affected outputs.
2. **The linked `data-provenance.md` carries author and process text.** It is in the Program and data files table and in D29. Examples:
   - the "Served copy … uncorrected original is retained at docs/teaching/drafts/…" note;
   - "The author read…";
   - "The retained docs/teaching/drafts/…/author-calculations.py";
   - "Author calculation snapshot";
   - the "Publication handoff: During phase two…" section.
   
   **Fix:** keep the source, licence, attribution, calibration, hashes and protocol; remove the drafting, handoff and author-snapshot text and the repository paths.
3. **Lines run through labels.**
   - **D02 (390 and 1280):** the amber source-1 branch stroke runs through the blue "× 1" label in channel 1, and through "× 2" in channel 2. The label also sits on the wrong branch. Evidence: `shots/D02-branch-zoom.png` and `arrow390/R2-w390-open_0.png`.
   - **D07 coin tree (1280):** both lower-branch "½" labels sit on their blue branch lines. Evidence: `shots/D07-half-zoom.png` and `arrow1280/R7-w1280-open_.png`.
   - **Fix:** offset each weight label perpendicular to its own branch, on the side away from the other branch.

### Minor
- The drawing label "scalar multiplier witness z → z tanh(z)" uses "witness". Use "example".
- The `pca_whitening.py` docstring points to "§10.3", which is a PCA-lesson section and not §10 here.
- "MNE1.13.2" has a run-on in the `mne_contribution_route.py` docstring.
- In D07, the "V=T" and "V=H" labels of the upper and lower subtrees stack between the subtrees, so it is unclear which branch each one names.
- Carried from the record: the shared MathBlock pans at 390, and the shared code filename header can break mid-name.

Evidence (all under `scratchpad/closure/ica/`):
- `probe-{390,768,1280}.json`
- `textclip-{390,768,1280}.out`
- `ctrl2-{390,768,1280}.json`
- `sweep/sweep-390.jsonl` and `sweep/states-390.txt`
- `minfont-390.txt`
- `arrowtext-{390,1280}.out`
- `codes.txt`, `details.txt` and `prose-raw.txt`
- `rerun/` (program reruns)
- `shots/` (D23, D27, D29, D30, D31, D32 and D42 at 390, plus zooms)

### Corrections (closure round 2)

Fixer, 2026-12-01. Rebuilt `dist-fix-ica` (port 7017) and checked it with the Edge 32 px profile. Every script scrolls to each lazily loaded recording figure (D29, D31, D32) before it measures.

**Material**
1. **Wording and IDs on programs and runs: fixed.**
   - **Heading.** §9 is now "9. Read the saved recording results", and the recap link in D45 points to the new anchor.
   - **Renamed files.**
     - `read_retained_recording.py` → `read_recording_results.py`;
     - `ica_retained_record.json` → `ica_recording_results.json`;
     - its output → `outputs/read_recording_results.stdout.txt`.
   - **Old files.** The old names are deleted from `public/` and are not staged.
   - **Reader output.** The reader now prints "saved channel/PCA/ICA" and "saved_limit_count".
   - **Docstrings.**
     - Every N1–N12 ID is removed.
     - "author environment" is removed, and "MNE1.13.2" now has its space.
     - "new fixture" and "new empirical" are removed.
     - `centered_pca.py` and `pca_whitening.py` now say "shared with the PCA lesson" / "from the PCA lesson's whitening section" instead of ", N1" and "§10.3".
   - **Printed keys and messages.** Printed text that said "retained" now says "kept":
     - `plane_query_kept` and the two "Kept count…" refusals;
     - `previous_fit_kept`;
     - `kept_projection`;
     - `kept_projectors_equal`.
   - **Other keys.** `unchanged_test_mapping` is now `fitted_mapping_on_test`.
   - **JSON fields.** The JSON's `csv`/`provenance` fields are now the sibling file names, and its attribution reads "Extract used under ODC-By 1.0".
   - **Reruns.** I reran all 13 runnable programs on copies. Every output is identical to the previous one except the renamed keys. The six changed outputs are rewritten, and the page's inline output blocks match the linked files exactly.
2. **data-provenance.md: rewritten.** It keeps the source, licence, attribution, collection, extraction facts, both SHA-256 values, calibration, protocol and interpretation. Removed:
   - the "Served copy" note;
   - "The author read…";
   - the drafts/scratch repository paths;
   - "Author calculation snapshot";
   - the "Publication handoff" section.
   
   The results appear as "Reported results" with their versions, and reuse guidance as "Reusing the extract".
3. **Lines through labels: fixed.**
   - **D02.** Each source branch is now drawn in its source colour. "× w" for source 1 sits above-right of the amber branch. "× w" for source 2 sits below-left of the blue branch, about 13 drawing units clear of its line.
   - **D07.**
     - Second-level "½" labels sit outside their branches: above the upper branch, below the lower one.
     - "V=H: ¼" and "V=T: ¼" sit at each leaf, so nothing stacks between the subtrees.
     - "U=T" moved below its node.
   - **Label check.** `scratchpad/closure/tsne/labelcheck.cjs`, adapted to this page and its labs, finds 0 issues at 390, 768 and 1280: 151 SVGs and 756 texts, all 13 labs in every state, and no console errors (`fix-evidence/labelcheck-round2.json`).
   - **D16 overlap found by the same check.** At angle 1° the projected-atom labels overlapped. Labels of atoms closer than 50 drawing units now alternate between two rows.

**Minor**
- "scalar multiplier witness" → "scalar multiplier example".
- The `pca_whitening.py` "§10.3" reference is replaced (see 1).
- "MNE1.13.2" → "MNE 1.13.2".
- D07 V labels are placed at their own leaves (see 3).
- D02's signs now render as "−1" and "(−2)", not hyphens.

**Checks on the final build**
- No console errors and no page overflow.
- 40 of 56 tables are cards at 390.
- The rendered text has no "retained", "witness", "author", "historical", N-IDs, "MNE1" or "§10.3".
- `practice_check.py` passes with no leaks (`practice-check-result.txt`).
- `ledger-row-proposal.json` is regenerated with fresh hashes: revision 5, 45 files, including the renamed files.

**Still open (shared)**
- MathBlock panning at 390.
- The code-block filename header can break a long file name mid-name.

## Closure recheck (round 2), 2026-12-01

Closure reviewer, independent. Verdict: **ACCEPT.** Every material item is closed; one minor item remains.

Build checked: http://localhost:4797 (`dist-review28`; index built 23:04, after the newest lesson source at 22:52 and the newest asset at 22:38). Browser: Edge with `default_font_size` 32; computed html is 32 px at 390, 768 and 1280. Every script first scrolls to the lazily loaded D29, D31 and D32 until none is pending. Evidence is in `scratchpad/closure/ica/`.

### Material items from the first closure
1. **Wording and names: closed.**
   - The §9 heading is "9. Read the saved recording results" (`r2-heads.txt`).
   - Served: `read_recording_results.py` (200), `ica_recording_results.json` (200, JSON) and `outputs/read_recording_results.stdout.txt` (200).
   - The old names fall back to the app's HTML page. No page link points to them (`r2-links.txt`).
   - No served docstring has an N-ID, "author", "new fixture" or "new empirical". The `pca_whitening.py` and `centered_pca.py` docstrings now name the PCA lesson.
   - The reader prints "saved channel/PCA/ICA" and "saved_limit_count". Other printed keys use "kept": `plane_query_kept`, `previous_fit_kept`, `kept_projection`, `kept_projectors_equal`.
   - Scan of the rendered text (programs loaded, all details open), link text, hrefs and served files: no "retained", "witness", "author", "historical", "supplied", "successor" or N-ID remains.
     - "projected" appears only as technical wording (projected value or variance), plus a local variable name in `component_contributions.py`.
     - "authors" in the provenance file refers to the dataset's authors.
2. **data-provenance.md: closed.**
   - Removed: the served-copy note, "The author read", the drafts/scratch repository paths, the author snapshot and the handoff section.
   - Kept: source, licence, attribution, collection, extraction, both SHA-256 values, calibration, protocol, interpretation, "Reported results" and "Reusing the extract".
3. **Lines through labels: closed.**
   - **D02:** each branch is drawn in its source colour. Source 1's "× 2" sits beside the amber branch and source 2's "× 1" sits below-left of the blue branch, with nothing crossing either (`shots/r2-D02-390.png`).
   - **D07:** the ½ labels sit outside their branches and each leaf reads "V=H: ¼" / "V=T: ¼" (`shots/r2-D07-390.png`).
   - **Checks:**
     - My stroke-through scan finds no hits at 390, 768 or 1280 (`arrowtext-r2-*.out`).
     - `labelcheck.cjs` (from `closure/tsne/`, adapted as `labelcheckica.cjs`) finds 0 issues at all three widths. It covered 151 SVGs and 756 texts, every lab state, and no console errors (`labelcheck-r2-{390,768,1280}.out`).
     - D16 at 1° is clean.

### Other checks
- **Program outputs.** I reran `read_recording_results.py`, `component_contributions.py` and `population_whitening.py` on copies of the served files. All three match their linked `outputs/*.stdout.txt` exactly, ignoring CRLF line endings.
- **Practice.** `practice_check.py` passes with no leaks against the new rendered text and the fresh outputs.
- **Regressions: none.**
  - **Scrolling:** no drawing or table scrolls sideways and there is no page overflow at 390, 768 or 1280. Only code/output blocks and the shared MathBlock scroll.
  - **Tables:** 40 of 56 are cards at 390.
  - **Controls:** measured figure-locally, 0 of 28 are more than one screen from their drawing. The largest distances are 739 px at 390 and 546 at 1280.
  - **Text:** no clipped text at any width (`textclip-r2-*.out`).
  - **Other:** no console errors, and the comma scan is clean.
- **Typed-value sweep** (`anglesweep.cjs`, with the label check at each step). Steps: every integer degree for D14, D16, D19, D21 and D23; 40 steps across the range for D02, D06, D08, D27, D35 and D41. Result: 0 issues at 390.

### Minor (does not block)
- **D27 at scale ±0.3 or ±0.6, at 768 and 1280.** The y-axis end label ("−6.67" or "−3.33") extends about 1 px past the SVG's left edge. The SVG has visible overflow, so the label is fully drawn and not clipped (`shots/r2-D27-crop.png`, `anglesweep-{768,1280}.txt`).
  - At the same scales, the reciprocal-column arrowhead touches the plot frame.
  - Suggested fix: pad the auto-domain or right-align the y labels inside the plot margin.

### Still open (shared)
- MathBlock equations pan at 390.
- The code-block filename header can break a long file name mid-name.
