# Reproducible Notebooks & Experiment Structure — skill-conformance review

Reviewed: 2026-11-27, source as of commit 3f426dcd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements

The lesson's one real figure, `NotebookStatePicture`, is good. It shows the document, the kernel and the saved output disagreeing on one example, which is the comparison the domain playbook asks for. The labs are consistent with the programmes, and the programmes verify.

The material problems:
- The practice is answered by the labs, the figure caption and the task statement itself.
- One prose line overflows the page at phone width.
- The ideas after §2 have no pictures: dependency order and hidden state, project data lineage, the train/validation boundary, and the manifest's identity links.

Evidence: rendered page at http://localhost:4795/learn/topic/reproducible-notebooks-experiment-structure.
- **Captures:** Edge persistent profile with `default_font_size` 32; computed `html` font size confirmed 32px at 1280×900, 390×844 and 768×1024. The page has **no SVG**. `NotebookStatePicture` and the three labs were captured at each width and inspected.
- **Lab sweep (390 px):**
  - random-stream lab: all four ownership × draw combinations;
  - provenance lab: all ten change × key combinations;
  - kernel lab, by an action script: run all → edit 5 → display only → calculate → inputs → calculate + display → restart → calculate → display → reset → display.

  Every state was read against the model. No console errors; nothing outside a lab box. Page overflow of 110 px at 390 px in every state (material finding 2).
- **Code** (Windows CPython 3.12.8, NumPy 2.4.4): `state`, `pure`, `random`, `leakage`, `manifest` and the practice solution `notebookTransfer` reproduce their expected output exactly.
  - **Not run:** `execute` (nbformat/nbconvert are not installed here, and I did not install packages). Its served artifacts were checked instead. `/learn-assets/notebooks/offset-analysis.ipynb` has three unexecuted code cells. `offset-analysis.executed.ipynb` has execution counts 1, 2 and 3, and output `18.0` on the last cell, matching the printed expected output.
- **JSX:** `node scripts/find-jsx-comma-text.mjs` on the topic, `NotebookLabs.jsx`, `NotebookFigures.jsx` and `PythonExample.jsx`: no findings.
- **Scratch:** `scratchpad/review/sys4/nb/`, `nbrun/`, `nbrun2/`, `nbk.cjs`.

Shared observation (not counted per topic): the three labs use the shared Investigation component. Its card frame, kicker banner ("Document ≠ live memory ≠ saved output", "Trace the identity of a result") and fixed-px field labels (the 12 px "Offset written in input cell", "New run") are being fixed centrally. Control order, opening states and topic-owned styling are recorded below.

## Material findings
1. [D] The practice answers are on the page (failure mode 16).
   - **Offset 5.** Checkpoint "Modify the generated notebook to use offset 5. Which values and checks should change?" (`…structure.jsx:127`, answer `[5,15,25]`, mean 15.0) is answered four times before the practice:
     - the kernel lab: choose "5 ms", Run all, and the kernel and output show 15;
     - the provenance lab's "Offset becomes 5" preset: "Fresh result 15";
     - the `NotebookStatePicture` caption: "To obtain 15.0, execute the new input…";
     - §2's checkpoint answer: "for [10,20,30], the adjusted mean should become 15".

     The independent task (`:123`) also prints "Expected result: count 3 and mean_ms 15.0".
   - **Changed data.** Checkpoint "The raw data changes from [10,20,30] to [9,20,31]. What happens to the manifest comparison?" (`:130`) is the provenance lab's preset "Different data, same mean". The lab's lead sentence says "Compare data [10,20,30] with [9,20,31]. Inspect both the unchanged mean and the changed data identity", and its feedback reads "The declared identity changed. Recompute and save a new manifest, even when the numeric answer happens to agree."
   - **The task answers itself.** The task's second paragraph (`:124`) states its own answer: "Show that the answer remains 15 but the data identity changes."
   - **Inconsistency.** The changed-data checkpoint answers "18 after it" (offset 2), immediately after a task that fixed offset 5 (answer 15). A learner following the task gets 15 and finds 18 in the solution.

   Fix:
   - Give the practice its own fixture, not the labs' `[10,20,30]` / `[9,20,31]` / offset 5. For example, readings `[12, 18, 27]` with offset 3 (mean 16.0), and a changed file `[11, 19, 27]` with the same mean.
   - Let the task ask the learner to find a same-mean change rather than supplying it.
   - Remove "To obtain 15.0" from the figure caption, or keep the caption and change the practice.
   - Make the checkpoint's offset match the task's.
2. [E] Page-level horizontal overflow at 390 px (`page-overflow-path-390.png`). In §4 "Paths are inputs, not guesses" (`:65`), the prose `Path(__file__).resolve().parent;` is plain text, not `<Code>`, so it cannot break. At 32 px it runs to x = 500 and widens the document to 500 px against a 390 px viewport. The whole page scrolls sideways. Wrap `Path.cwd()`, `Path(__file__).resolve().parent` and `__file__` in `<Code>` (which wraps), as the other lessons do.
3. [C] The notebook mechanism after the first figure is not drawn (failure modes 3 and 15). See diagram gaps 1–4.
   - **Dependencies and hidden state.** §2 says "Follow the dependency direction: input readings and offset → adjusted values and mean → displayed result" and that "'Run all' in a dirty kernel can still see variables from deleted cells". Neither the dependency chain nor the deleted-cell variable is drawn.
   - **The kernel lab.** It is three code lines with Run buttons beside a two-row `<dl>` (`kernel-lab-opening-768.png`). Nothing connects a cell to the kernel names it writes.
   - **The provenance lab.** It is three headed text columns ("Current ingredients / Lookup decision / Fresh result") joined by "→" glyphs, hidden below 620 px (`provenance-lab-768.png`). The saved manifest is never shown next to the current ingredients, so the learner cannot see which ingredient differs.
   - **§7's train/validation leakage.** Mean 20 → 80 against mean 40 → 60 is prose and programme output only.
   - **§4's project layout.** It is a text tree. The raw → processed → run data flow it implies is not drawn.
4. [C] Opening states and control order (playable immediately; failure mode 4).
   - **Kernel lab.** It opens on an empty kernel ("not defined", "no output"), and its instruction asks for a four-step sequence before the teaching state (stale 18 after an edit to 5) appears. Open in that stale state: source 5, kernel offset 2, output 18. That is exactly the figure above it, made live.
   - **Kernel lab controls.** Its controls are split: the offset select sits above the cells, Run buttons are inside each cell, and Run all / Restart / Reset are below the feedback.
   - **Provenance lab.** Its selects sit above the drawing.

   Put one compact control row directly under each drawing.
5. [E] Figure text does not grow with text size (failure mode 9).
   - **`NotebookStatePicture`.** At 768 px with 32 px text, its cell labels, code and captions are fixed at 12–14 px (`workflow-figures.css:1–13`), and the caption is 13 px (`notebook-state-figure-768.png`).
   - **Kernel lab cell code.** The cell code (`values = [10,20,30]; offset = 2`) renders at about 12 px while the Run buttons and kernel values are 32 px.

   The code is the entity being executed, so it should be at least prose size.

## Diagram and illustration gaps
1. **Cell dependency and hidden state (§2, material).** Proposed: the three cells as nodes in document order (Inputs → Calculate → Display), with arrows labelled by the names they write and read (`offset`, `values` → `mean` → output). Each node carries its execution count.
   - State 1: edit offset to 5. The Inputs node is marked "edited, not run", and every downstream node is drawn stale (hatched).
   - State 2: a deleted cell that once defined `scale` is drawn as a ghost node whose name `scale` is still in the kernel box, reached by an arrow from a later cell. This is the hidden-state failure that "Restart and run all" removes.

   Reuse the layout of `NotebookStatePicture` (document left, kernel right) so the arrows run from cells to kernel names. The kernel lab should draw the same arrows and stale marks live.
2. **Data lineage in the project layout (§4, material).** Proposed: `data/raw/readings.csv` (locked icon, read-only) → `analysis.py` → `data/processed/adjusted.csv` → `run.py` → `runs/run-001/{config, manifest, metrics, figures}`, with `notebooks/01_analysis.ipynb` importing `analysis.py` (dashed import arrow) rather than containing the transformation. Mark which nodes are inputs, code and results with three consistent shapes. A second state shows a collision: `run-001` already exists, so the run is refused.
3. **The evaluation boundary (§7, material).** Proposed: a number line with training points 10, 20 and 30 (mean 20 marked) and the validation point 100.
   - Correct pipeline: a bracket "fit on train" around the training points only; the transform arrow takes 100 to 80.
   - Leaky pipeline: the bracket includes 100, the mean moves to 40, and 100 becomes 60.

   Colour train and validation by identity (two hues), and draw the fitted statistic as a vertical marker that visibly moves. This makes "repeatable but invalid" visible.
4. **Manifest as identity links (§8, material).** Proposed: the result `metrics.json` (count 3, mean 18) at the centre. Arrows run to its ingredients, each with a short hash chip:
   - data bytes `sha256: 3f…`;
   - config `{offset: 2, seed: 7}`;
   - code revision;
   - environment (Python 3.12, NumPy 2.3.5).

   Comparison state: the same layout for `[9,20,31]`. The data chip changes colour and hash while the result value is unchanged, and the cache key drawn as the tuple of all chips no longer matches. The provenance lab should draw saved and current manifests side by side, highlighting the differing chip, instead of three text columns.
5. **Random stream spawning (§6).** The tape lab shows cursors well. Add the `SeedSequence(7).spawn(2)` tree (root seed → child streams "split" and "model") drawn above the two tapes, so the lab's "Separate child streams" option has a visible origin. Minor.

## Minor findings
1. [A/E] The kernel lab prints "NameError: offset is undefined. Run the input cell first." and "Display failed: mean is undefined in this kernel." Python's message is "NameError: name 'offset' is not defined". The lab invents wording, and the readout shows the literal word "undefined" (rubric E). Use Python's text.
2. [C] Green in topic-owned figure CSS: `NotebookStatePicture`'s saved output and kernel values use `#b7d5ac` (`workflow-figures.css:15,19`). Use the amber/neutral palette. If source, kernel and output need distinguishing, give each store its own identity hue and keep it the same in the lab.
3. [B] Process language reaches learners:
   - "Examples were verified on Python 3.12.14 with these package versions" (`:72`);
   - "Here we verified the particular five-integer draws" (`:79`);
   - "Execution counts [1,2,3] accompany this verified run" (`:104`);
   - the lab notes "Three fixed cells, no arbitrary Python", "This model compares complete ingredient strings, not browser-computed hashes".

   Keep the tested-versions requirement as an instruction and drop the rest.
4. [B] The section index omits §3, §5, §7 and §10. Seven entries are listed for eleven sections.
5. [B] §3 opens with a programme and no question or lead sentence. The concept "pure calculation" is defined in the paragraph after the code.
6. [E] At 390 px with 32 px text, three tables scroll sideways (594, 611 and 598 px against 350). At 1280 px two code blocks scroll (887/758 and 988/758), and at 768 px three do.
7. [B] The kernel lab's title "Change the source without changing the answer" and §2's question point at the same state that the figure directly above already shows. With the opening state fixed (material 4), give the lab a different question, e.g. "Which cells must rerun after this edit?"

## Verified clean
- `state`, `pure`, `random`, `leakage`, `manifest` and the practice solution reproduce their printed output (NumPy `default_rng(7)` draws and `spawn` streams included). The served source and executed notebooks match the `execute` programme's description.
- The labs' models are consistent with the text.
  - Shared stream: the model receives 8, or 1 after an extra preprocessing draw.
  - Separate streams: the model always receives 7.
  - Filename-only key: the lab reuses 18 wrongly for `[10,20,60]` (28) and for offset 5 (15).
  - Full key: the lab recomputes on every change.
  - Kernel state follows execution, not source.
- Statements on Run all against Restart and run all, `__file__` in notebooks, `-m pip`, `ipykernel install --sys-prefix`, pip freeze limits, seed compatibility qualifications, frozen dataclasses and checksum scope are correct.
- Every blueprint outcome is taught. No raw TeX, no console errors, no JSX comma-text defects.

## Corrections

Fixer, 2026-11-27.

Evidence (in this folder):
- `fix-checks/check-notebook-fixes.mjs` → `fix-evidence/check-notebook-fixes.results.json`. Run from the repository root.
  - **Kernel lab model.** Every action sequence of up to six steps from the new opening state (55,987 sequences over Run inputs / calculate / display, Restart and editing the source to 2 or 5) is replayed by real `exec` of the three cells in Windows CPython 3.12.8. Kernel offset, mean and saved output agree in every sequence. The two error texts are Python's own: `NameError: name 'values' is not defined` (calculate first) and `NameError: name 'mean' is not defined` (display first). No readout, kernel value, status or count contains undefined, null, NaN or Infinity.
  - **Other labs.** All four random-stream states (model receives 8, 1, 7, 7). All ten provenance states: results 18, 18, 28, 15, 18; the full key recomputes on every change, the file-name key always matches.
  - **Programmes.** `state`, `pure`, `random`, `leakage`, `manifest` and the new practice solution `replay_temperatures.py` print exactly their expected output under Python 3.12.8 (NumPy is the installed 2.4.4).
  - **Not run: `execute`.** nbformat and nbconvert are not installed for any local Python and I installed nothing. The programme and its served notebooks are unchanged from the reviewed version, so the reviewer's artifact check still applies. It remains unexecuted here.
  - **Drawn numbers.** sha256 prefixes of the exact bytes shown (`7784d2c7` for `[10,20,30]`, `5df413db`, `703331bb`, and `15d98dad` for the manifest's `[10, 20, 30]`). The hidden-state figure's `18000.0` and `NameError: name 'scale' is not defined`. The leakage numbers 20 / 80 / 40 / 60. The checkpoint's offset 8 values `[2, 12, 22]` and mean 12.0. `json.dumps` of 3 versus 3.0. The practice mean 16.0 for both `[12,18,27]` and `[11,19,27]`.
  - **Leaks.** Sixteen practice answer and setup phrases do not occur in the body before §11, in the drawings, in the labs, in any programme output, or in any reachable lab state. The phrases include `[12,18,27]`, `16.0`, `[11,19,27]`, calibration, greenhouse, temperature, °C, offset 8, `[2,12,22]`, `12.0` and json.dumps. The old practice phrases (`[9,20,31]`, offset 5, 15.0, "answer remains 15", "Expected result") are gone from §11.
- `fix-evidence/browser-results.json`, from the browser scripts in `fix-checks/` (capture, sweep, probe). They ran against a private build served by `vite preview` on port 5972, in Edge with a persistent profile whose default font size is 32 px (computed `html` 32px at 390, 768 and 1280). The scripts expect that profile in a `profile32` folder beside them.
  - **Page.** Document width equals the viewport at 390, 768 and 1280: no page overflow. No table scrolls at 390. No undefined/null/NaN/Infinity and no raw notation in the rendered text. No console errors.
  - **Drawings.** Nine SVG drawings. The smallest label is 13.1 px at 390 px, 24.0 px at 768 and 1280. No mark lies outside its drawing.
  - **Lab sweep.** 554 lab states at 390 and 768: all kernel-lab sequences of up to three actions plus named ones, and every select combination of the other two labs. No page overflow, no mark outside a drawing, no label below 12 px, no bad word.
  - **Reviewers' closure checks** (`wordbreak`, `boxedge`, `arrowtext`, pointed at port 5972). No broken words and no text crossing a box edge. `arrowtext` reports only one hit. It is the shared `MechanismLab`'s visually hidden 1 px lab title in the random-stream lab, which is not visible text.
  - **Order of runs.** `minfont`, `wordbreak` and `boxedge` ran before the last edit. That edit moved the stale hatching into a band at each cell's left edge and shortened the mean marker by 0.15 em; neither changes any text. `arrowtext`, the sweep, the probe and the screenshots ran on the final build.
  - **Section index.** The rendered index lists all eleven sections.
- Seven screenshots in `fix-evidence/`, with the site header made static:
  - at 768 px: `kernel-lab-opening-768.png`, `provenance-lab-768.png`, `evaluation-boundary-768.png`, `manifest-identity-768.png`;
  - at 390 px: `hidden-state-390.png`, `data-lineage-390.png`, `random-streams-390.png` (spawned streams, two draws).
- `node scripts/find-jsx-comma-text.mjs` on the topic, `NotebookDrawings.jsx` and `NotebookLabs.jsx`: no findings.

Files changed:
- The topic entry.
- `NotebookLabs.jsx`, rewritten on the shared inline `MechanismLab`. It no longer uses `Investigation` or `reliability.css`.
- `notebook-models.js`:
  - Python's NameError texts.
  - New `staleNotebook` (the opening state), `notebookView` (per-cell status and kernel names) and `DATA_SHA256`.
  - `provenanceModel` gains `keyed` and `differs`.
  - `initialNotebook`, `notebookAction`, `randomConsumers` and `provenanceModel` keep their fields and semantics, so `scripts/verify-reliability-lessons.mjs` is unaffected.
- `notebook-practice-examples.js`: the new practice solution.
- New `NotebookDrawings.jsx` and `notebook-drawing.css`.
- The lesson no longer imports `NotebookFigures.jsx`, which stays on disk because `scripts/reorganize-runtime-sources.mjs` names it. The shared `workflow-figures.css`, `reliability.css`, `LessonInvestigation.jsx` and `MechanismLab.jsx` are not edited. `notebook-examples.js` and the two served notebooks are unchanged.

### Material findings
1. **Practice answered on the page.** The practice has a new object and new numbers that no lab state reaches.
   - **Task.** A greenhouse sensor's readings `[12,18,27]` °C with a calibration of 3 °C. The task no longer prints an expected result: the learner works out the count and mean by hand and asserts them.
   - **Same-mean file.** The second part asks the learner to construct a different file with the same calibrated mean, instead of supplying one. The hint says the mean depends only on count and total; the solution uses `[11,19,27]`.
   - **Offset checkpoint.** It now asks for offset 8: adjusted values `[2,12,22]`, mean 12.0, and the assertion changes from 18.0 to 12.0.
   - **Changed-data checkpoint.** It is replaced by a transfer question on the learner's own package: a calibration recorded as 3.0 instead of 3 changes the `json.dumps` encoding and the identity although the result is equal. The answer is to fix the configuration's type. This also removes the 18-versus-15 inconsistency.
   - **Figure caption.** "To obtain 15.0" is gone.
   - **§2 checkpoint.** The old offset 5 question duplicated the figure and lab. It now asks what out-of-order counts (In [2], In [9], In [4]) say about the saved output.
   - **Provenance lab.** The lead no longer names `[9,20,31]`. The lab keeps it as a preset because it no longer answers anything in the practice.
2. **Overflow at 390 px.** `Path.cwd()`, `Path(__file__).resolve().parent` and `__file__` in §4, and `sys.executable`, `sys.version`, `-m pip`, `pip` and `allow_errors=False` elsewhere, are now `<Code>`. Document width is 390 at 390 px.
3. **Mechanism not drawn.** See the diagram gaps below. Each new drawing has a lead sentence before it and a walk-through after it.
4. **Opening states and control order.**
   - **Kernel lab.** It opens in the stale state of the figure above it: source 5, kernel offset 2, mean 18.0, saved output 18.0, with the inputs cell "edited, not run" and both downstream cells "stale".
   - **Provenance lab.** It opens on new bytes under the old name with a file-name key, which reuses 18.
   - **Controls.** All three labs have one control row directly under the drawing, then one live sentence. The kernel lab's Run all button is dropped: it was the three Run buttons in sequence. The in-box notes are gone.
5. **Figure text did not scale.** All drawing text is in em-based SVG user units: every drawing is 20 em wide, with labels of at least 0.75 em. The kernel lab's code is drawn at 0.78 em, 24 px at 768 px with 32 px text (it was 12 px), and is labelled where it runs. The `wv-*` px styles are no longer used by this lesson.

### Diagram and illustration gaps
1. **Cell dependency and hidden state.**
   - **Kernel lab.** `KernelChainDrawing` draws the three cells in document order, with their execution counts. Arrows labelled "writes" run from each cell to the amber kernel names it writes (`values`, `offset`, `mean`), and arrows labelled "reads" run from those names into the cells that read them. A violet saved-output box sits at the end. Status tags read "edited, not run" (rose dashed outline), "stale" (dashed outline and a hatched left band), "not run in this kernel", "from an earlier kernel" or "error".
   - **Layout.** The chain runs top to bottom rather than document-left / kernel-right, because the real cell code does not fit a side-by-side layout at 390 px without labels under 12 px.
   - **Hidden state.** `HiddenStateFigure` (§2, after the rate programme) has two stacked panels with the same document/kernel layout. The upper panel has out-of-order counts In [6], In [3], In [7] and a deleted cell (dashed, "ran as In [2]") whose `scale = 1000` is still in the kernel (rose). The display `print(mean * scale)` reads it and prints 18000.0. The lower panel restarts and runs all: counts 1, 2, 3, "scale: missing", and `NameError: name 'scale' is not defined`.
2. **Data lineage.** `DataLineageFigure` (§4, after the tree):
   - `data/raw/readings.csv` (padlock, "input · read-only") → `analysis.py` → `data/processed/adjusted.csv` ("derived from raw") → `run.py` → `runs/run-001/` with config, manifest, metrics and figures;
   - `notebooks/01_analysis.ipynb` with a dashed import arrow to `analysis.py`;
   - three shapes with a legend: folded-corner data file, code bar, run-result box.

   A second drawing shows `run.py --run-id run-001` refused because `runs/run-001/` already exists.
3. **Evaluation boundary.** `EvaluationBoundaryFigure` (§7, now before the programme) has two stacked number lines:
   - training points 10, 20 and 30 in blue and validation 100 in violet;
   - a bracket marking what the fit sees;
   - the fitted mean as a cream vertical marker that moves from 20 to 40;
   - the centring arrow labelled 100 − 20 = 80 and 100 − 40 = 60.
4. **Manifest identity.** `ManifestIdentityFigure` (§8, before the lab) draws four ingredient chips with arrows into `metrics.json` (count 3, mean 18.0): data bytes `sha256 15d98dad…`, config `offset 2.0 · seed 7`, code `lesson-example-v1`, environment `Python 3.12 · NumPy 2.3.5`. The cache key is drawn as the tuple of all four.

   The provenance lab now draws the saved manifest and the current run side by side as ingredient chips (file name, data bytes with sha256 prefix, offset, code revision, environment):
   - a differing current chip turns rose;
   - "in key" marks what the selected key compares;
   - a lookup row and a result row show reuse or recomputation, and a wrong reuse ("18 · a fresh run gives 28") is rose.
5. **Random stream spawning.** `RandomStreamDrawing` draws the tapes as cells with consumer labels ("preprocessing", "model", "next draw", "unread").
   - In shared mode, `default_rng(7)` feeds one tape with "one shared cursor".
   - In spawned mode, `SeedSequence(7)` branches by `spawn(2)` into a blue "preprocessing stream" and a violet "model stream", each with its own tape.

   The prose says the tape values are invented for the picture.

### Minor findings
1. **Invented NameError wording.** The readouts now use Python's text, checked in 3.12.8. Undefined kernel names read "not defined yet", and the word "undefined" appears nowhere.
2. **Green figure CSS.** The lesson no longer uses `workflow-figures.css`. Its own colours (`notebook-drawing.css`) give each store an identity hue, kept the same in the figure and the lab: blue source, amber kernel and data, violet saved output and results, cream structure and fitted statistics, rose not-run, error or mismatch. There is no green or olive.
3. **Process language.**
   - "Examples were verified on Python 3.12.14…" is now "The examples expect Python 3.12 with these package versions."
   - "Here we verified the particular five-integer draws" is now "In this example the two five-integer draws happen to differ."
   - "Execution counts [1,2,3] accompany this verified run" is now "The executed notebook records execution counts 1, 2 and 3."
   - The lab notes are gone. The one subject boundary they carried (environment held fixed, invented tape) is stated once in the prose.
4. **Section index.** All eleven sections are listed (confirmed in the rendered index).
5. **§3 opening.** §3 now opens with a question and defines "pure calculation" before the code. The duplicate definition after the code was rewritten so the term is defined once.
6. **Scrolling tables and code.** No table scrolls at 390 px in the final build. That came from the shared table change; no lesson table was edited. Code blocks still scroll inside their own frames, which is expected.
7. **Lab question duplicated the figure.** The kernel lab's question is now "Which cells must rerun after this edit?" It is stated in the lead sentence, and the drawing answers it with live stale and current tags.

Still open:
- The `execute` programme is unexecuted for want of nbformat/nbconvert.
- The kernel lab's six controls wrap to several rows at 390 px with 32 px text. They stay directly under the drawing.

## Closure

Closure reviewer (independent; also the original reviewer), 2026-11-27, against the fresh build on http://localhost:4796. Verdict: **ACCEPT**. Every material finding, diagram gap and minor finding is closed. One item is unverified rather than defective; see Remaining.

### Checks run
- **Large-text captures.** Edge persistent profile with `default_font_size` 32; `html` font size confirmed 32px at 1280, 768 and 390. The nine new drawings and the three labs were inspected at each width:
  - `HiddenStateFigure`;
  - `DataLineageFigure` and its refusal panel;
  - `EvaluationBoundaryFigure`;
  - `ManifestIdentityFigure`;
  - `RandomStreamDrawing`;
  - `KernelChainDrawing`;
  - the provenance chips.
- **Every state, all checks** (`scratchpad/closure/allstates.cjs`): 1,551 states over 390, 768 and 1280.
  - Coverage: every select combination, and every kernel-lab button clicked in turn from each combination, plus the step buttons.
  - Checks per state: drawing text under 12 px (the narrow bar), stroke through text, text crossing its box, broken words, elements outside the root, scrollers, literal undefined/NaN/Infinity/null, page overflow and console errors.
  - Result: **0 hits**.
- **Page.** No page overflow at any width; the §4 path prose now wraps. No table scrolls; only code blocks scroll. No raw TeX, no console errors, and the section index is complete.
- **JSX:** `node scripts/find-jsx-comma-text.mjs` on the topic, `NotebookDrawings.jsx` and `NotebookLabs.jsx`: no findings.
- **Programmes** (Windows CPython 3.12.8, NumPy 2.4.4): `state`, `pure`, `random`, `leakage`, `manifest` and the new practice solution `notebookTransfer` match their printed output.
- **Drawn and answer numbers recomputed** (Python `-B`):
  - sha256 prefixes: `[10,20,30]` → 7784d2c7, `[9,20,31]` → 5df413db, `[10,20,60]` → 703331bb, `[10, 20, 30]` → 15d98dad;
  - leakage: 20 → 80 against 40 → 60;
  - offset 8: `[2,12,22]`, mean 12.0;
  - practice: `[12,18,27]` and `[11,19,27]` both give calibrated mean 16.0;
  - `json.dumps` writes 3 and 3.0 differently.
- **Leaks.**
  - The task no longer prints its result.
  - The same-mean file is now constructed by the learner.
  - `[12,18,27]`, `[11,19,27]`, 16.0, calibration, offset 8, `[2,12,22]` and 12.0 appear only in §11, inside the task, its solution and the checkpoint answers. No lab state reaches them: the labs use `[10,20,30]` with offset 2 or 5, and the provenance lab's `[9,20,31]` and 28 states.
  - The new §2 question (In [2], In [9], In [4]) is a transfer from the hidden-state figure, not a copy of it.

### Findings
1. **Practice answered** (material 1): closed. The new greenhouse fixture and the 3-versus-3.0 transfer question are not answered anywhere outside their disclosures, and the 18-versus-15 inconsistency is gone.
2. **Overflow at 390 px** (material 2): closed. The document width equals the viewport.
3. **Mechanism not drawn** (material 3; gaps 1–5): closed.
   - The kernel chain draws writes and reads arrows with stale and edited tags.
   - The hidden-state figure contrasts the deleted `scale` cell (18000.0) with the restarted kernel's NameError.
   - The data-lineage figure draws the files and the refused run-001 collision.
   - The evaluation-boundary figure draws the fitted mean moving from 20 to 40.
   - The manifest figure draws the identity chips, and the provenance lab compares the saved and current chips.
   - The random-stream figure draws the spawn tree.
4. **Opening states and control order** (material 4): closed.
   - The kernel lab opens stale (source 5, kernel offset 2, output 18.0).
   - The provenance lab opens on a wrong reuse.
   - Each lab has one control row under its drawing. The kernel lab's six buttons wrap to several rows at 390 px, still directly under the drawing; this is acceptable.
5. **Figure text** (material 5): closed. All drawing text is em-based and nothing is under 12 px at 390 px with a 32 px font.
6. **Minor findings 1–7:** closed.
   - The NameError texts are Python's own.
   - There is no green.
   - The process language is reworded as instructions.
   - The section index is complete.
   - §3 opens with a question.
   - Tables reflow.
   - The kernel lab has its own question.

### Remaining (unverified, does not block)
1. The `execute` programme (nbconvert/nbformat) was not run by the fixer or by me: neither package is installed and I installed nothing. Its code and the served notebooks are unchanged from the original review, where `offset-analysis.executed.ipynb` was confirmed to hold counts 1, 2, 3 and output `18.0`.

Evidence: `closure-evidence/` (hidden state, kernel chain and provenance lab, all at 390 px with a 32 px font). Scratch: `scratchpad/closure/nb/` (`all/allstates.json`, `cap/`, `run/`, `run2/`).
