# Testing, Debugging & Dependency Management — skill-conformance review

Reviewed: 2026-11-27, source as of commit 3f426dcd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements

Evidence: rendered page at http://localhost:4795/learn/topic/testing-debugging-dependency-management.
- **Captures:** Edge persistent profile with `default_font_size` 32; computed `html` font size confirmed 32px at 1280×900, 390×844 and 768×1024. The figure and all three labs were captured at each width and inspected. The lesson has **no SVG** and one `<figure>` (`TestingBoundaryFigure`).
- **Lab sweep:** at 390 px:
  - readings ×3 × return placement ×2, each stepped to the end;
  - all 16 checkbox subsets of the discrimination lab;
  - both reader requirements.
  
  Nothing drawn outside a lab, and no `undefined`/`null`/`NaN`/`Infinity`. No console errors at any width.
- **Code:** all programmes in `testing-examples.js` and `testing-practice-examples.js` run with Python 3.12.8 `-B`. The output matches the page exactly. `testingSuite` was run with its companion `metrics.py` from the example's `files` field, and also through `python -m unittest discover` (4 tests, OK). Recomputed:
  - 18/2 = 9 (early return);
  - 21;
  - (6+12)/2 = 9;
  - (2+8)/2 = 5;
  - Δ°F = 18 for +10 °C at −20, 0 and 30;
  - 1.8C passes the difference check, and 2C+32 fails it (20).
- **JSX:** `node scripts/find-jsx-comma-text.mjs` on the topic and both component files: no findings.
- **Scratch:** `scratchpad/review/b2/test/`.

## Material findings
1. [D] Three of the four practice checkpoints are answered on the page (failure mode 16).
   - “Design a test that catches a Fahrenheit function which multiplies by 1.8 but forgets the +32. Would the translation property alone catch it?” (`…management.jsx:125`).
     - §3 (`:47`) answers it: “a function with a constant offset bug could satisfy the difference property while failing the reference cases.”
     - `TestDiscriminationLab`'s opening state lists `1.8 × C (missing offset)` as **SURVIVES** under the property, and turning on 0 °C → 32 °F shows it DETECTED.
     - The lab's own instruction says “Find which check detects a missing offset.”
   - “The mock-reader tests pass, but the program cannot read a UTF-8 file. What evidence is missing?” (`:128`).
     - `TestingBoundaryFigure` prints “File paths, opening and decoding are bypassed” under the mock route, and “REAL FILE BOUNDARY path → open → decode” under the integration route.
     - §3 (`:60`) says the mock “does not prove that opening a real file works”.
   - “Add a regression test for the old early return…” (`:122`). The answer is the §1 example and the §1 checkpoint (`:28`), [18, 24] → 21 against 9. The solution says so itself: “The existing ordinary test with [18, 24] already does this.” This is a retrieval of a printed answer, not transfer.
   - Fix: change each task to a context the page does not settle. Examples:
     - a Kelvin converter that forgets −273.15, checked with a scaling property (doubling Celsius), which a missing offset *does* break;
     - mocked `fetch_rows()` versus a CSV with a BOM or a header row;
     - a regression for the practice's own ≥0 bug using the learner's `positive_mean`.
     
     Remove the “Find which check detects a missing offset” instruction from the lab.
2. [C] The objects this lesson teaches are never drawn (failure mode 3). The lesson has one figure, and it is boxes of text (finding 4); everything else is prose and tables. Four core ideas need a picture: what the test runner does (§2), the call stack a traceback prints and pdb walks (§4), interpreter and environment (§6), and the dependency graph behind direct/transitive packages, declarations and snapshots (§7). See diagram gaps 1–4.
3. [C] `DebugExecutionLab` never shows the cause it is about. Its question is “Which readings reach the return?”, and the bug is that `return` is indented inside the loop. The lab draws readings, a total and a result, but not the four-line function or the line being executed. “Return placement: inside the loop” is only a select label. The canonical debugging picture is source beside state, with the current line marked. It is missing, so stepping does not connect to the code in §1 or to pdb's `l`/`n` in §4. Fix: draw `wrong_mean`'s lines to the left with the current line outlined and `return` shown at its two indentations. Draw `values`, `value` and `total` as labelled cells to the right, with the readings strip below. Step `n` advances the line marker. Put the selects under the drawing.
4. [C] Cards, banners and green/olive (failure mode 1; theme rule).
   - All three labs use `Investigation`'s bordered, filled panel with an 11 px amber eyebrow (“Follow control, not just output”, “Test the tests”, “Find a compatible intersection”) and their own h3 titles.
   - The controls sit above the drawings.
   - `TestingBoundaryFigure` opens with a bold title sentence as its figcaption, framed by top and bottom rules. Its “REAL FILE BOUNDARY” box is olive: `#20251d` fill, `#92a182` sage border (`python-mechanism-figures.css`).
   - In `TestDiscriminationLab`, **SURVIVES** is painted green, `#a4c99b` (`reliability.css`, `.rel-candidates [data-pass=true]`). That is a rejected hue, and it also inverts the meaning: a surviving mutant is the bad outcome, but it gets the “success” colour. Evidence: `discrimination-lab-1280-green-survives.png`, `boundary-figure-1280-olive.png`.
   - Fix: remove the eyebrow, title and panel. Put the question as a lead sentence in prose and move the controls under the visual. Use the neutral/amber palette, marking SURVIVES with an outline and a warning label rather than green. Recolour the file-boundary box neutral.
5. [E] At 390 px with 32 px text the whole page scrolls sideways by 48 px (document `scrollWidth` 438 against 390). The cause is the §7 paragraph “Save that file, then use the environment's Python to run `-m pip install -r requirements.txt`…”, whose inline code does not wrap (paragraph `scrollWidth` 418 against 350). Fix: allow inline code to wrap (`overflow-wrap: anywhere`) or move the commands into a code block.

## Diagram and illustration gaps
1. **What a test run is (§2, material).** Currently prose and the Arrange/Act/Assert table. Proposed drawing before the suite programme:
   - the folder with `metrics.py` and `test_metrics.py`;
   - the runner reaching into `test_metrics.py`, finding class `MeanTests(TestCase)` and its four `test_` methods drawn as slots;
   - each method expanding to Arrange → Act (`mean([18, 24])`) → Assert (`21.0`) with a pass/fail/error mark;
   - the marks collected into “tests: 4, failures: 0, errors: 0” and the process exit status 0/1.
   
   Add a ghosted `check_mean` method (no `test_` prefix) that discovery skips. This pictures the “zero tests discovered” warning.
2. **Traceback and call stack (§4, material).** Currently prose and the pdb command table. Proposed:
   - a three-frame stack (`<module>` → `report()` → `mean()`) drawn as stacked boxes, each with its file:line and local variables;
   - beside it, the traceback text with each line joined by a connector to its frame. The last line is the exception, and the bottom frame is where it was raised;
   - pdb `w` marking the current frame, `u`/`d` arrows moving between frames, and `n` versus `s` shown as “stay in this frame” versus “enter the callee frame”.
3. **Interpreters and environments (§6, material).** Currently prose and the symptom table. Proposed: two interpreter boxes, “system Python 3.12” and “`.venv` Python 3.12”, each owning its own `site-packages` shelf, with `numpy 2.3.5` only on the `.venv` shelf. Commands as arrows:
   - `.venv\Scripts\python.exe -m pip install numpy` lands on the `.venv` shelf;
   - a bare `pip install` from another interpreter lands on the system shelf;
   - a notebook kernel arrow points at the system interpreter and ends in `ModuleNotFoundError`;
   - `sys.executable` is labelled as the arrow's tail.
   
   This is the canonical picture behind every row of the symptom table.
4. **Dependency graph, declaration and snapshot (§7).** Currently `DependencyConstraintsLab` (version cells) and prose. Proposed:
   - a small graph: Project → Plotter (`Core ≥2,<4`) and Project → Reader (`Core ≥1,<2`), both edges ending at one `Core` node, with direct edges solid and transitive edges dashed;
   - below it, the version axis 1–4 with each constraint as a horizontal interval bar and the intersection band shaded (empty in the conflict case);
   - beside it, `requirements.txt` listing the direct requests next to `pip freeze` output listing every installed node.
   
   Also give the lab one real control: let the learner drag or choose Reader's lower and upper bound, rather than two named presets whose outcomes the note describes.
5. **Unit vs integration vs end-to-end (§3).** Currently one sentence. The two-route boundary figure is the right start; redraw it as one component chain (file → reader → parser → mean → report). Show three brackets for unit, integration and end-to-end, and mark where the mock replaces the reader.

## Minor findings
1. [B] Process language reaches learners (failure mode 12):
   - “our teaching runner captures that report” (`:35`);
   - “its examples were checked here with Python 3.12.14” (`:86`);
   - “The pinned version is the tested example environment”;
   - lab notes: “Fixed Python-like trace of these finite lists”, “No mutation-testing package runs in the browser. All candidate/check combinations were compared with Python.”, “Invented packages and four integer versions, no downloads”.
   
   Rewrite these for the learner or delete them.
2. [E] Lab controls, lab code and figure captions do not scale with text size. At 768 px with 32 px default: select and buttons 14 px, eyebrow 11 px, the mutant formulas (`1.8 × C (missing offset)`) 13 px or smaller, against 23 px prose. The mutant formula is the thing the learner compares.
3. [E] At 390 px, five tables scroll sideways (473–729 px against 350). At 768 px, “Diagnose environment errors…” still scrolls (753 against 691). In `DependencyConstraintsLab` at 390 px, the “Both” row's cells do not line up under the Plotter/Reader columns, and “4 ×” wraps (`dependency-lab-390.png`).
4. [D] The lesson file index lists downloads as `testing-debugging-dependency-management-example-13.sh`, `…-14.txt` and so on. The skill asks for real names (`test_metrics.py`, `metrics.py`, `requirements.txt`, `create-venv.ps1`).
5. [B] The opening has the section index but no first-pass route.
6. [B] pytest is mentioned only as “a popular alternative”. Most learners will meet pytest first. One side-by-side of `test_ordinary` as a pytest function with a plain `assert`, and `pytest.approx`, would map the unittest vocabulary taught here (the “ordinary library route” step). Coverage tooling is mentioned but never run. Optional: `python -m coverage run -m unittest` and a one-line report, to make “coverage is not correctness” concrete.
7. [B] The §7 recipes should state that `pip freeze` output includes pip-installed tools in the environment. The prose implies this (“accidental local tools”) but never shows a frozen file. A three-line example output would make the declaration/snapshot distinction visible.

## Verified clean
- All Python outputs match the page. The early-return arithmetic, Fahrenheit references and property, mock call recording and `side_effect`, temporary-file integration and practice suite behave as described.
- Technical claims checked:
  - unittest assertion methods survive `-O`, while `assert` statements do not;
  - `subTest` continues after a failure;
  - `python -m unittest discover -s . -p "test_*.py"` finds the suite;
  - `pip check` checks metadata only;
  - `pip freeze` is not a cross-platform lock;
  - NumPy 2.3 requires Python ≥ 3.11.
- Lab states agree with the models: the [18] input hides the bug; [0, 24] early-return gives 0 against 12; the old Reader range has no common Core version; the newer range gives Core 3.
- Every blueprint outcome is taught, and the bridge to NumPy is present.
- No console errors; no raw TeX; no JSX comma-text defects.

## Corrections

Fixed 2026-11-27 by the topic author (mode: improve, scoped to this record).

Evidence:
- `check_fixes.py` and its output, `check_fixes.stdout.txt`. It checks five things:
  - the debug lab's line trace against `sys.settrace` (CPython 3.12.8, all six input/placement cases);
  - the drawn traceback against the real stderr of `report.py`;
  - the pdb post-mortem `u` / `p kept` session;
  - every new practice answer, and the pytest side-by-side (pytest 7.4.3);
  - a phrase-leak scan of the rendered body before section 8.
- `fix-evidence/browser-check.cjs` with `browser-check-results.json` and seven screenshots. It ran on a production build at 1280, 768 and 390 px with a real 32 px default font (Edge profile), and at 1280 and 390 px with the default font. At each layout it swept 69 lab states:
  - the debug lab: every input × placement × step;
  - the discrimination lab: all 16 check subsets;
  - the dependency lab: all 16 bound pairs.

  It found no text overlaps, no line through a label, no text outside its drawing or box, no element outside a figure, no page overflow (0 px at every layout), no paragraph wider than the column, no console errors and no literal undefined/NaN/null/Infinity.
- I looked at the captures at all three widths.
- `node scripts/verify-programming-batch-two.mjs`: all examples pass, including the four renamed ones. `node scripts/find-jsx-comma-text.mjs` on all four changed .jsx files: no findings.

Files: `TestingLabs.jsx`, `TestingBoundaryFigure.jsx` and `testing-models.js` were rewritten or extended; `TestingFigures.jsx` and `testing-drawing.css` are new. Only this topic imports them. The labs and the figure no longer import the shared `reliability.css` and `python-mechanism-figures.css`. The old model exports are kept unchanged for `scripts/verify-reliability-lessons.mjs`.

### Material findings
1. **Practice leaks.** All three tasks now use new objects and settings. No lab reaches them: the labs use only Fahrenheit mutants, the readings [18, 24], [18] and [0, 24], and invented Core 1–4.
   - **Regression.** A bug report: `count_above([5, 7, 7, 9], 7)` returned 3 because it used `>=`. The task asks for a regression test, plus why [5, 9] would not protect the fix. Answers: old 3, fixed 1; [5, 9] gives 1 in both versions.
   - **Offset.** A Celsius-to-kelvin function adds 273 instead of 273.15. Which fails: the +10 °C property, the 0 °C reference with `abs_tol=0.5`, or the same reference with `abs_tol=1e-9`? Only the last. This combines the property lesson with the tolerance paragraph.
   - **Mock vs boundary.** A mock returns `"18\n24\n"`, but the real export starts with a header line `celsius`. The answer names the integration test and its real error, `could not convert string to float: 'celsius\n'`. That message was checked; my first draft printed it without the `\n`.
   - **Removed from the body:** the "Find which check detects a missing offset" instruction, the §3 sentence about a constant offset bug, and the boundary figure's "paths, opening and decoding are bypassed" text. The leak scan confirms none of the 12 answer/setup phrases appear before section 8.
2. **Core structures drawn.** Each sits at its place in the reading flow, followed by a walk-through:
   - **§2, `TestRunFigure`.** The folder → runner → `MeanTests(TestCase)` with its four `test_` slots and a ghosted `check_mean` marked "not collected". Then Arrange/Act/Assert for `test_ordinary`, and finally "tests: 4 · failures: 0 · errors: 0" and the exit status. The Arrange/Act/Assert table is removed as redundant.
   - **§4, `TracebackStackFigure`.** A new `report.py` example raises `ValueError` through `<module>` → `report()` → `mean()`. Each frame shows its file:line, code and locals. `w` marks the current frame, `u`/`d` arrows move between frames, and the calls arrow is labelled "s steps in, n steps over". The real traceback is printed below; `check_fixes.py` checks it matches. New prose walks through a real pdb post-mortem: `c`, `w`, `u`, then `p kept` printing `[]`. The table gained `u / d`.
   - **§6, `EnvironmentFigure`.** System Python 3.12 and .venv Python 3.12, each with its own site-packages shelf. Two arrows show where a bare pip would install and that the notebook kernel uses the system Python, which gives `ModuleNotFoundError`. The .venv's `-m pip install numpy==2.3.5` lands on the .venv shelf. Each shelf has its `sys.executable` line.
   - **§7, dependency graph.** Drawn inside the rebuilt lab (finding 4 and diagram gap 4).
3. **Debug lab.** It now shows the five source lines with line numbers. The line about to run is marked, pdb-style. Indentation guides show the loop body in amber, and a key states where line 5 is indented. Beside the code, an SVG draws `values` with per-reading "added / not read yet / never read" status, `value`, `total` and the return value. Changed cells are amber. Next/Back move through the real line order, and the lab opens on the finished trace. The selects and step buttons sit under the drawing.
4. **Chrome and colour.**
   - The labs keep only the shared inline `Investigation` wrapper (title visually hidden). Each has a lead question in the prose before it and a walk-through after it. Controls are under the drawings, and all sizes are in em.
   - In the discrimination lab, a surviving mutant gets an amber 2 px outline and the words "survives: not caught". Detected mutants are neutral and name the checks that caught them. The correct function reads "passes every selected check". No green anywhere.
   - The boundary figure is redrawn neutral and amber (gap 5); the olive box is gone.
5. **Overflow at 390 px.** The §7 commands are now a `CodeBlock` (`install-and-snapshot.ps1`). The lesson's own CSS wraps inline code and long words in paragraphs (`.testing-lesson p`). Page overflow is 0 at every layout.

### Diagram and illustration gaps
1–3. Drawn; see material finding 2.
4. **Dependency graph.** `DependencyConstraintsLab` now draws:
   - Project → Plotter and Project → Reader as solid "direct" edges, and dashed edges to Core labelled with each range;
   - yes/no cells per Core version for Plotter, Reader and "both", with the overlap in amber and "pip picks" under the newest common version;
   - `requirements.txt` (plotter, reader) beside `pip freeze` (core, plotter, reader and a hand-installed tool).

   The two presets became a real control: two selects for Reader's lower bound (1–4) and upper bound (2–5). All 16 pairs were swept; an empty range is explained.
5. **Unit/integration/end-to-end.** `TestingBoundaryFigure` is now one vertical chain: readings.txt → `open(…, encoding="utf-8")` → `float(line)` → `sum / len → 21.0` → `print(...)`. Brackets show the unit test (amber, with "Mock here" dashed over the file and reader), the integration test and the end-to-end test. The prose that defined these three terms after the code now walks through the figure, so they are defined once.

### Minor findings
1. **Process language.** These are gone or rewritten for the learner:
   - "our teaching runner";
   - "checked here with Python 3.12.14", now "NumPy 2.3.5 supports Python 3.11 and newer";
   - "tested example environment";
   - "the teaching snippet";
   - all lab footnotes ("Fixed Python-like trace", "No mutation-testing package runs…", "Invented packages…").

   The lab note on made-up package names is now one learner-facing sentence in the §7 lead.
2. **Text size.** Lab and figure text are in em of the prose size. At 768 px with 32 px text, SVG labels render at 24.4–28.9 px against 32 px prose (measured; previously 11–14 px), and the mutant formulas render at 0.95 em.
3. **Tables.** Partly fixed.
   - Cell text in the case-set, pdb and symptom tables is shorter, and the Arrange/Act/Assert table is removed.
   - The remaining tables use the shared `LessonTable`, which has no stacked mode at narrow widths, so they can still scroll inside their own wrapper at 390 px with 32 px text.
   - The dependency lab's misaligned "Both" row and the wrapping "4 ×" are gone: it is now an SVG grid.
4. **Download names.** Downloads now have real names: `early_return.py`, `test_metrics.py` / `metrics.py`, `temperature_checks.py`, `mock_reader.py`, `file_integration.py`, `report.py`, `test_metrics_pytest.py`, `run-pytest.sh`, `create-venv.ps1`, `create-venv.sh`, `requirements.txt` and `install-and-snapshot.ps1`.
5. **First pass.** A first-pass route sentence follows the opening: sections 1–4 first, with no installs needed; 5–7 before the NumPy lesson.
6. **pytest.** §5 has `test_metrics_pytest.py`, using a plain `assert`, `pytest.approx` and `pytest.raises`, plus a run command.
   - It maps onto the unittest vocabulary. Run beside `test_metrics.py`, pytest also collects the unittest class: "6 passed". Both were checked with pytest 7.4.3.
   - The optional coverage run was not added: `coverage` is not installed here, and nothing may be installed for this fix.
7. **Freeze.** The dependency lab's `pip freeze` panel lists the transitive Core and a hand-installed tool. The §7 prose says the snapshot includes such tools (e.g. a linter or pytest). Package names and versions in that panel are invented, as the lead says.

### Still open
- At 390 px with 32 px text, the drawings fill the column. Their labels render at 12.4–16.3 px against 32 px prose, as in the other Python lessons. They are legible, with no overlap.
- The debug lab's code panel and the traceback `<pre>` scroll inside their own blocks at 390 px, like code blocks elsewhere.
- Minor 3, for the tables that use the shared `LessonTable`. Proposed shared change: a stacked-row layout at narrow widths.

### Follow-up after acceptance (environment figure accuracy)
- **Absolute `sys.executable` for the venv.** It is now drawn as `C:\…\project\.venv\Scripts\python.exe`, in the same style as the system line's `C:\…\Python312\python.exe`. Both paths now sit on their own line under a "sys.executable" label, so they fit inside their boxes.
- **Bare pip depends on PATH.** The dashed arrow is now labelled "goes here if PATH finds / the system Python's pip". The figure's accessible description says the same.
- **Layout.** The figure grew from 420 to 452 units tall.
- **Checks rerun** on a fresh build (port 5966):
  - `fix-evidence/browser-check.cjs`: 69 states × 5 layouts, no problems, 0 px overflow;
  - the reviewer's `b2-boxedge.cjs`: "no text crossing box edges";
  - the reviewer's `b2-arrowtext.cjs`: "no stroke-through-text hits";
  - the reviewer's `wordbreak.cjs`: no real breaks. Its only hits are the deliberately rotated SVG labels: the boundary figure's brackets ("Mock here", "unit test", "integration test", "end-to-end test") and the traceback figure's "u: to caller" / "d: to callee". The check measures character tops, so vertical text reads as broken across lines. It found nothing in the environment figure or any horizontal text.
  
  The reviewer's scripts ran over `.tdd-fig, .tdd-lab` at 1280, 390 and 768 px with 32 px text, from copies pointed at port 5966 and my own profile. The new 768 px capture is `fix-evidence/real32-768-environments.png`.

## Closure

Closure reviewer (original reviewer), 2026-11-27. Production build on http://localhost:4795 (dist-review, 13:27). It is newer than every source of this topic (latest 13:11). Edge with a real 32 px default font (`html` 32px confirmed) at 1280, 768 and 390 px.

**Verdict: ACCEPT.** All material findings and material diagram gaps are closed. Minor 3 (tables) is now covered by the shared table change: no table scrolls at any width. Two small accuracy notes remain (below); they do not block closure.

Checked:
- **Rendered page.** 6 SVGs and 4 figures. 0 px page overflow at every width (the former 48 px overflow at 390 px is gone). No console errors, no raw TeX, no `undefined`/`null`/`NaN`/`Infinity`.
- **Labs.** My sweep at 390 px covered:
  - every input × placement × step of the debug lab;
  - all 16 check subsets of the discrimination lab;
  - all 16 Reader bound pairs of the dependency lab.
  
  The debug lab's code panel scrolls inside its own box at 390 px, as recorded.
- **Drawings.** `closure/b2-arrowtext.cjs` over all figures and labs at three widths: the only hits are in the dependency lab at 390 px. They are against its visually hidden title ("Which Reader ranges leave…"), which is clipped and not painted, so they are false positives. Screenshots show no line through any label. `closure/b2-boxedge.cjs`: no text crossing a box edge.
- **Practice.** I read all three new checkpoints and the solution and recomputed them in Python:
  - `count_above` is 3 with `>=` and 1 with `>`, and `[5, 9]` gives 1 either way;
  - kelvin with +273 passes the +10 property and fails 0 °C only at `abs_tol` 1e-9 (error 0.15);
  - `float("celsius\n")` raises `could not convert string to float: 'celsius\n'`.
  
  None of these objects or answers appears in the body, figures, labs or programme output before §8.
- **Traceback drawing against the real programme.** I extracted `reportCode` from `TestingFigures.jsx` and ran it with Python 3.12.8. The real traceback lists `<module>` line 12, `report` line 10 and `mean` line 5, with the same source lines, caret ranges and final `ValueError: no readings` as the drawn frames and the printed `reportTraceback`. A piped pdb session (`c`, `w`, `u`, `p kept`, `d`, `p values`) stops in `mean`, moves up to `report`, and prints `[]` for both `kept` and `values`. That agrees with the frame locals drawn (`readings = [140, 150] · kept = []`, `values = []`) and with the §4 prose.
- **Environment drawing.** Two interpreters with separate site-packages, numpy only on the `.venv` shelf, the kernel arrow ending in `ModuleNotFoundError`, and `import numpy here: 2.3.5`. This matches the §6 programmes and the `numpy==2.3.5` pin.
- **Dependency drawing.** The edges, ranges and yes/no grid are consistent across all 16 bound pairs: the common versions are exactly the intersection of Plotter's ≥2,<4 with Reader's range. An empty intersection shows "No Core version meets both…" and a freeze panel saying "(nothing: the install failed)".
- **JSX.** `node scripts/find-jsx-comma-text.mjs` on the topic and its four component files: clean.
- **Rendered text size** (`closure/test2/minfont.txt`). Figure and lab text is 22–29 px at 768 and 1280 px. At 390 px the drawings bottom out at 12.4 px against 23 px prose (54%), with every label legible in the screenshots. This is the recorded limit, shared with the sibling Python lessons; I accept it.

Remaining (minor, non-blocking):
1. `EnvironmentFigure` shows the system `sys.executable` as an absolute path (`C:\…\Python312\python.exe`) but the venv's as a relative `.venv\Scripts\python.exe`. `sys.executable` is always absolute, so draw it as `C:\…\project\.venv\Scripts\python.exe`. The figure is Windows-only; the §6 prose covers `.venv/bin/python`, so a one-line caption note for macOS/Linux would suffice.
2. The "pip install numpy → would go here" arrow assumes the bare `pip` belongs to the system Python. Label it "a bare pip from the system Python would go here", since which interpreter a bare `pip` uses depends on PATH.

Evidence: `closure-traceback-stack-1280.png`, `closure-environment-390.png`, `closure-dependency-390.png`. Scratch: `scratchpad/closure/test2/` (capture report, text dump, sweep, `arrow/`, `box/`, `minfont.txt`, `py/report.py`).
