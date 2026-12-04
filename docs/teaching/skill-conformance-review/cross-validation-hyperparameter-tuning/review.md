# Cross-Validation & Hyperparameter Tuning — skill-conformance review

Reviewed: 2026-12-01, source as of commit 3f426dcd plus working tree. The lesson files are unmodified in the working tree:
- `src/learn/data/topics/cross-validation-hyperparameter-tuning.jsx`;
- `ValidationFigures.jsx`, `ValidationLabs.jsx`, `ValidationShared.jsx` and `validation-labs.css`;
- `validation-models.js`, `validation-data.js` and `validation-examples.js`.

Reviewer: independent.
Verdict: material improvements

## State of the topic: unfinished; content not accepted, implementation not started

- **Restart entry** (`docs/teaching/LESSON-AUTHORING-HANDOFF.md`): "Revision 4 full manuscript, visual/lab contracts, programmes and solved practice remain under content-authoring/. Author checks ran and independent review was in progress. Content/implementation completion was not promoted."
- **Ledger row:** revision 4, content `in-progress` (design release `design-research/root-design-acceptance-and-writing-release.json`), implementation `not-started`. Next action: "Write the complete eleven-section lesson, precise visual/lab specifications, all explained scratch/library programmes and solved practice from the accepted base design plus its F1/F2 amendment. Obtain author and DIFFERENT whole-content review before Root runtime release."
- **Current content checkpoint** (`content-authoring/authoring-checkpoint.json`): "whole author-ready content frozen; DIFFERENT whole-content review and Root acceptance pending; implementation not started". The manuscript `content-authoring/lesson.md` is 246 KB. Its scope is:
  - eleven sections;
  - 41 drawing jobs;
  - 14 investigation groups;
  - 15 whole programmes (3 retained, 12 new);
  - 10 retained and 13 new solved tasks.

  The `independent-content-review/` folder holds only a conservation check, not a review.

The served page is the revision-1 implementation (ledger `previousRevisions[0]`, implementation completed 2026-09-14):

| | Rendered page | Revision-4 content packet |
| --- | --- | --- |
| Sections | 11 (§5–§9 titles differ from revision 4) | 11 |
| Figures | 6 figure components (10 `figure` elements) plus `RealExperimentExplorer` | 41 drawing jobs |
| Labs | 4 boxed labs (folds, selection, nested, halving) | 14 investigation groups |
| Programmes | 3 (`cv_tiny.py`, `cv_penguins.py`, `cv_optuna.py`) | 15, including `bootstrap_the_whole_statistic.py`, `finite_selection_optimism.py`, `fold_fitted_pipeline.py`, `holdout_mse_identity.py`, `nested_procedure_from_indices.py`, `ordinary_halving_audit.py`, `parameter_spaces_and_sampling.py`, `discrete_adaptive_search.py` and a separate `practice_answers.py` |
| Practice | 10 tasks | 23 tasks |

**Remaining to author before closure:**
1. Get the DIFFERENT whole-content review of `content-authoring/lesson.md` and its specifications, make the SAME corrections, and have Root accept the content phase.
2. The entire implementation (still not started):
   - 41 drawings and 14 investigation groups under the reading-flow vocabulary;
   - 12 new programmes and outputs on the page;
   - 13 new tasks and the file index;
   - independent runtime review, native 390/768/32 px checks and integration.

The findings below apply to the page learners currently see. Several of them (lab structure, process wording) are what the revision is meant to replace.

Evidence: http://localhost:4798/learn/topic/cross-validation-hyperparameter-tuning (dist-review11). The Edge profile has `default_font_size` 32, and computed `html` is 32px at 390, 768 and 1280. Scripts and outputs are in `scratchpad/review/cml15/cv/`:
- **Capture:** `capture.cjs` (30 shots per width); no console errors.
- **Clipping:** `scan.cjs`; `textclip.cjs` (copied here as `clipped-words-390-32px.json`).
- **Control distance:** `ctrldiffg.cjs` (`control-distance.txt` here).
- **Sweep:** `sweep.cjs`, 4 labs and 155 states at 390.
- **Other scans:** `minfont3.cjs` and `runon.py` (no run-ons).
- **Comma check:** `node scripts/find-jsx-comma-text.mjs` on the topic and the three Validation component files reports nothing.
- **Recomputed numbers:**
  - practice 1: 7/12=.5833 and 6/10;
  - practice 7: log .05/log .98 = 148.28 → 149;
  - practice 9: 540 versus 3,645, resumable 405;
  - the body's halving example: 270 versus 810;
  - the EI example: .075.

  All agree.
- **Not counted (shared follow-ups):** MathBlock equations panning at 390, and the LessonTable 40rem threshold.

## Material findings
1. [E] The page overflows at 390 and cuts off lab text and controls.
   - **Overflow:** `scrollWidth` is 486 against a 390 viewport (96 px).
   - **What is cut off** (`textclip.cjs`, 64 words past the viewport and hidden by the body overflow):
     - the range hints beside every lab number field ("−20 to 30", "−20 to 40", "0 to 5"), ending at x=448–467;
     - readout values: "3 / 7 = 0.4285714286", "1 / 2 = 0.5", "Adelie→Chinstrap" (right edge 486), and the halving lab's "270 units"/"150 units";
     - the selection lab's "remove" buttons at x=447.

   Every one of the four labs overflows in every swept state.

   Fix: put range hints under the fields, let `dl` readouts wrap to label-over-value, round the readout to a few significant digits, and stack the candidate rows.
2. [E] Tables scroll sideways at every width: 17 `cv-table-scroll` tables plus the `cv-matrix` at 1280, and 22 plus the matrix at 390. Examples:
   - "Every rule against the applied validation labels…", 1290/692 at 1280;
   - "The exact calculation. Only outcomes below the incumbent contribute", 1207/745;
   - "One row per assessed observation…", 1191/692;
   - "Exact values. Solid curve: expected new loss…", 1166/745;
   - "What the simplifying assumption buys…", 1158/745;
   - "Each row has probability 1/16…", 1098/692;
   - the nested-experiment tables, 1013 px each;
   - the refit table, 974/692;
   - the fold matrix, 732/707.

   Fix: transpose or wrap them, and turn the per-row prediction dumps into a drawn fold strip with a selected-row readout.
3. [C] The labs break the section's contract, and most controls are far from the drawings they change (`control-distance.txt`).

   | Lab | Controls | Over one screen at 390 (worst) | Over one screen at 1280 (worst) |
   | --- | --- | --- | --- |
   | Held-out predictions (folds) | 28 | 25 (6148 px) | 23 (3674 px) |
   | Selection | 20 | 19 (5198 px) | 9 (3161 px) |
   | Nested | 39 | 13 (4526 px) | 10 (2887 px) |
   | Halving | 20 | 13 (6617 px) | 13 (4014 px) |

   - **Contract breaches:** each lab is a bordered card with its own heading and Reset. Each has a "Declared setups" preset wall. The control counts are large: the nested lab has 16 feature fields plus 18 selects; the folds lab has 15 selects and 7 number fields.
   - **Fix:** the revision-4 contracts split these into 14 local investigation groups. Until then, keep one to three already-taught quantities directly under the drawing they change.
4. [C] The core figures are word boxes, with green connectors.
   - **Word boxes:** Figure 1 ("Two loops, two kinds of learning") is seven text boxes joined by thin lines and a dashed loop, under a "Figure 1 —" heading with a separate legend. The nested-split figure is labelled boxes ("outer training · 229", "inner 1 77 …").
   - **What is missing:** neither draws the rows themselves (row IDs assigned to fold roles, one fit consuming them). The fold-role matrix only appears inside the folds lab.
   - **Green:** connectors and badges use sage green #8eb9a5/#4f6a5d (`validation-labs.css`), against the charcoal/amber theme.
   - **Fix:** draw a ten-row strip with each row's role in each refit (training, held out, protected), with the loop arrows naming what travels (rows → fitted parameters → score → setting). Number figures only if the reading flow needs it.
5. [B] Author/process language reaches learners:
   - "operations in the supplied author script with Python …" (§6);
   - "**not executed during the content phase**, and no exact best settings or scores were invented for it there. The output below is a later execution…" (§8, Optuna);
   - "an inspected visual and code alternative" (resources).

   Fix: state the versions and what the run shows.
6. [D] Three of 10 practice answers are on the page or reachable in a lab.
   - **Task 5** (add a [0,1,0,1] candidate; add a duplicate all-zero candidate): the solution says "Both cases are saved setups in the selection investigation above", and the lab's candidate editor reaches both.
   - **Task 6** (outer fold picks the epoch): §4 says "If an outer assessment set picks the epoch, it is no longer untouched … use an additional stopping subset within inner training", which is the task's answer.
   - **Task 10** (constant-0 classifier, leave-one-out variance): §7 gives the counterexample, "a learning rule that ignores training and always predicts zero. Its leave-one-out losses on independent observations are independent … the overlap has no influence on those predictions". Only the 1/(4n) arithmetic is left.

   Fix: change the setups (for example a [1,1,0,0] candidate on different labels, a stopping-by-learning-rate case, a 1-nearest-neighbour rule on duplicated rows). Remove the "saved setups" pointer.

## Diagram and illustration gaps
1. **Out-of-fold prediction table** (§2, "what an out-of-fold prediction table requires") is shown only as a table of numbers. Draw rows × refits with exactly one held-out mark per row, and a forward plan where rows 0–3 have no mark. This is the picture practice 4 needs.
2. **Group versus record splitting** (§3) is two role tables. Draw people as coloured groups of records, with whole groups held out in one panel and later records within known people in the other, on a time axis.
3. **Bootstrap versus CV** (§7) is prose. Draw one resample with duplicated row IDs and its out-of-bag rows beside one CV fold.
4. **TPE good/bad density split** (§8) is one figure; the history-to-proposal step is not drawn. Draw sorted trial losses with the quantile threshold, the two fitted densities and the proposal at their ratio maximum.

## Minor findings
1. The folds and halving labs have 19 SVG text labels at 11.5 px at 390 (`minfont3.cjs`).
2. Readouts print unrounded fractions ("0.4285714286"); round to significant digits.
3. The two scan hits where a line touches "p = .05" (coverage curves) and "no influence" were not individually inspected.

## Verified clean
- Computed html font 32px at all widths; no console errors; no raw TeX in rendered text; no literal undefined, null, NaN or Infinity in 155 swept lab states.
- No letter/digit or letter/minus run-ons.
- The comma-expression scan is clean.
- The recomputed numbers above agree.

## Implementation

Implemented 2026-12-02 by the implementation author from the accepted revision-4 packet (`content-authoring/lesson.md`, recheck verdict "accept for implementation"). This replaces the revision-1 page described above; the findings in the sections above describe that old page.

### What is served

- **Topic entry:** `src/learn/data/topics/cross-validation-hyperparameter-tuning.jsx`, generated from `lesson.md` by `docs/teaching/classical-ml-reading-flow/cross-validation-hyperparameter-tuning/implementation/build-lesson.mjs`. The builder refuses any programme block whose displayed source or output differs from its file, places every drawing at its `<!-- Drawing Dnn -->` marker, and places each investigation directly after the sentence that states its question. Stable topic id and URL are unchanged. The old section anchors (`5-search-the-settings-you-actually-mean-to-compare`, `6-a-complete-nested-experiment-with-real-observations`, `7-deeper-branch-…`, `8-deeper-branch-…`, `9-run-a-useful-comparison-within-an-honest-budget`, `search-spaces`, `penguins`, `risk-and-uncertainty`, `adaptive-search`, `execution-and-reporting`, `practice`) remain as alias targets.
- **Topic-owned runtime:** `src/learn/components/lesson-labs/cv-reading-flow/`:
  - `CvPrimitives.jsx` (pixel-measured SVG canvas, lesson-font text measurement, wrapping, cells, arrows, the topic table that wraps and then turns into labelled cards with a bounded excerpt, controls);
  - eight figure files by section (`CvFoundationFigures`, `CvSplitFigures`, `CvSelectionFigures`, `CvSearchFigures`, `CvExperimentFigures`, `CvRiskFigures`, `CvAdaptiveFigures`, `CvExecutionFigures`), the registry `CvDrawings.jsx`, `cv-models.js`, `cv-penguins-record.js` (generated from `nested-experiment.json` by `implementation/write-penguins-record.mjs`) and `cv-reader.css`.
- **Drawings:** all 40 live drawing contracts D01–D37 and D39–D41 (D38 is retired in the specification) are real SVG drawings at their markers: row cells, role matrices, fold rulers with nearest-source arrows, confusion matrices, subject lanes and event/arrival clocks, mask bands, incidence matrices, local→source return maps, an outcome table, nested neighbour rulers, enclosure strips, lifetime bars, parameter trees and recipe cards, projection plots, three aligned log rulers, hit-probability curves, card decks, the 344-cell role strip with its score matrix, assessment bars, tie tables, expectation chains, risk curves, the covariance graph and matrix, LOO masks, bootstrap traces, the probability tree, EI loss axes, l/g/p mass grids, paid-cell matrices, Hyperband round blocks and the fit-ledger grids. Labels are placed by measured width (level assignment on rulers, spreading at curve ends, wrapping in bands) and carry a dark halo.
- **Investigations (22 views):** L01a rows, L01b fold construction, L02 fitted state, L03a new person, L03b clocks, L03c joint masks, L04a coverage, L04b mapping, L05 finite selection, L06a inner selection, L06b outer refit, L07a cards, L07b log endpoints, L08 decision table, L09 covariance, L10 bootstrap statistic, L11 expected improvement, L12 history proposal, L13a elimination, L13b allocation, L14a fit count, L14b waves. Each is inline (`FlowLab`), ordered drawing → controls → readout → tables, with a lead sentence immediately before it. L07b had no lead sentence in the manuscript; the builder adds one ("Move the endpoints a and b in the log-ruler investigation…").
- **Programmes:** 16 programme blocks (15 teaching programmes plus `practice_answers.py` inside its disclosure), each a `RemoteCodeBlock` of the published file followed by its real `.stdout.txt` output.
- **Practice:** 23 exercises with hints and worked solutions in disclosures; the answer-checking programme sits in the final disclosure.
- **File index:** a resources ending with the programme table, the data table and the fold-numbering note, linking the published files.
- **Learner files:** `public/learn-code/cross-validation-hyperparameter-tuning/` (42 files: `setup-and-files.md`, and under `programmes/` every `.py`, every `.stdout.txt`, `penguins.csv`, the four JSON records, `README.md`, `data-provenance.md` and both requirements files). Empty stderr files are not published.
- **Retired:** `ValidationFigures.jsx`, `ValidationLabs.jsx`, `ValidationShared.jsx` and `validation-labs.css` (imported only by the old topic entry; `scripts/verify-validation-browser.cjs` lists them only as paths to hash for the revision-1 receipt). `validation-data.js`, `validation-models.js` and `validation-examples.js` stay because `scripts/verify-validation-*.{mjs,py,cjs}` import them; `public/learn-assets/cross-validation/` stays because `validation-data.js` points to it. The new page links none of them.

### Recheck items applied

- `programmes/README.md` now tells learners to install Optuna in a separate environment (`.venv-optuna`) because `requirements-optuna.txt` and `requirements.txt` pin different scikit-learn and NumPy versions; `setup-and-files.md` says the same.
- L13's allocation view caps n₀ at 7 when η = 2 and keeps ⌈n/η⌉ survivors per round, as `resource_tournaments.py` does. `implementation/check-lab-models.mjs` enumerates every reachable (n₀, η, r₀) and confirms none reproduces a task-22 bracket (floor survivors would have reproduced the s = 2 bracket at n₀ = 6, r₀ = 2) and none starts at 27 (task 9). The specification records the cap.
- `cv_optuna.py`: the 88-character `suggest_categorical` line is wrapped over three lines (now 76 columns at most); the call is unchanged.
- Setup note: `setup-and-files.md`, `programmes/README.md` and the page's file index say the JSON files number folds from 0.
- Stale author files moved to `content-authoring/retired/` with a README: `check-whole-content.py`, `check-new-programmes.py`, `retained-practice.md`, `prepare-retained-practice.py`, `retained-practice-source.jsx`.

### Small manuscript corrections made during implementation

`lesson.md` was recomposed with `compose-manuscript.py` after these edits to `sections/`:
- "the numeric fixture" → "the numeric example above" (§2) and "this duplicated-source fixture" → "this duplicated-source draw" (§7): developer wording.
- Raw carets in prose replaced with superscripts: (1−p)ᵀ (§5), (4/6)³ (§5), (1−1/n)ⁿ (§7).
- The builder adds a space after commas in prose tuples (for example "(7/40, 7/20, 19/40)"), leaving code, maths, links and thousands separators as written, and inserts break opportunities after underscores in long inline file names.

### Checks run

Production build to `dist-fix-cv`, served with `npx vite preview --outDir dist-fix-cv --port 7020 --strictPort`; Edge through Playwright with a persistent profile whose `default_font_size` is 32 (computed `html` font 32 px; article width 350 px at 390). Lazy figures and code were scrolled to before every check. Results are in `implementation-checks.json` beside this record; the scripts are copied to `docs/teaching/classical-ml-reading-flow/cross-validation-hyperparameter-tuning/implementation/checks/`.

| Check | 390 | 768 | 1280 |
| --- | --- | --- | --- |
| Label/stroke checker (`labelcheck.cjs`): SVGs, labels | 97, 2,083 | 97, 2,068 | 97, 2,068 |
| Page issues (stroke through label, overlap, outside, label below 12 px) | 0 | 0 | 0 |
| Lab states swept (selects, slider ends, typed extremes, buttons), issues | 357, 0 | 358, 0 | 358, 0 |
| Clipped words (`textclip.cjs`, details open), page `scrollWidth` | 0, 390 | 0, 768 | 0, 1280 |
| Select option text wider than its box | 0 of 14 | 0 of 14 | 0 of 14 |
| Controls over one screen from the drawing they change, figure-local (`ctrl2.cjs`) | 0 of 108 (max 835 px, screen 844) | — | 0 of 108 |
| Controls over one screen from any changed drawing (`ctrldiffg.cjs`) | 0 of 108 (max 739 px) | — | 0 of 108 (max 498 px) |
| Console errors | 0 | 0 | 0 |

- **Minimum label size:** no SVG label below 12 CSS px in any swept state at any width; the drawing label floor is 13 px and follows the reader's text size up to 0.875 rem where the column allows.
- **Controls that changed no drawing** in the control tools are inspection selects, already-pressed toggles, a Reset with nothing to undo, and typed values the tools make invalid (for example K = 1.5), which show the refusal message instead. Each lab's real ranges are covered by the label sweep above.
- **Rendered text scan** (`scan.cjs`): letter/digit and sign run-ons in prose: none (the remaining matches are inside inline code such as `a,b,a,missing` and `-expm1(T*log1p(-p))`). Raw `_`, `^`, `{}`, `$` or TeX in prose: none after removing file names and code identifiers (`notation-filter.cjs`). Revision words: the matches are subject uses ("new person", "original source ID", "event not earlier", "Proposal B is accepted", "supplied split pairs"); none is author or process language. The literal word "undefined" appears only in the manuscript's mathematical sense (T is undefined for a single-source draw, task 21's question) and "null" in "a genuine null edit"; no table cell, readout or lab state prints undefined, null, NaN or Infinity.
- **Practice leak check:** distinctive values and phrases of tasks 1–23 were scanned against all rendered text and SVG labels outside the practice section. Hits are coincidental: "405" inside 0.9884057971, "238" and "128" as source IDs in the 344-cell strip's tooltips, "100" in "10 to 100" and "100 to 1000". Lab reach: L02 has four training cells (task 11 has five); L03 events are fixed (task 14); L04 uses eight IDs and a fixed outer list (tasks 4, 15); L05 has four bits (task 5); L07 has six cards (task 16); L08 costs are fixed at 10/3/1 (task 18); L09 sets a² on a 0.1 grid and K ≥ 2 with the score variance fixed at 1 (task 19 needs K = 3 with a² = 0.25); L10 targets are fixed at [0, 0, 1, 1] (task 21); L11 offers finite beliefs only (task 8); L13 cannot reach any task-22 bracket or 27 candidates (enumerated in `check-lab-models.mjs`); L14 counts and waves are not practice answers.
- **Models:** `implementation/check-lab-models.mjs` checks every specified default and edited state of L01–L13 against the investigation specification (14 groups, all pass), including the bootstrap law 188/64/4.
- **Programmes:** all 15 programmes other than `cv_optuna.py` were rerun from the published copies with `python -B` (Python 3.12, scikit-learn 1.7.2, NumPy 2.4.4) in a scratch folder; every stdout equals its `.stdout.txt` and stderr is empty. The builder confirms every displayed source and output equals its file. All 16 code blocks load in the page.
- **Other:** `node scripts/find-jsx-comma-text.mjs` on every changed `.jsx` reports nothing; every file parses; `npm run check:repository` and `npm run check:content` pass; the site-build check, run against `dist-fix-cv`, passes.
- **Looked at:** screenshots of all 40 drawings and 22 investigations at 390 px with the 32 px font, and the §1–§3 figures at 1280 px with a 16 px font on an earlier build.

### Still open

- **Independent rendered review** of this implementation has not happened; this record is the author's.
- `cv_optuna.py` was not rerun (Optuna is not installed here); its output is the pinned-environment output from the packet.
- `scripts/verify-validation-*.{mjs,py,cjs}` and `src/learn/data/validation-{data,models,examples}.js` belong to the revision-1 page. They are left in place because the scripts import the data files; the browser verifier would now fail against the new page. Retiring them is a separate cleanup outside this topic's files.
- `public/learn-assets/cross-validation/` (the revision-1 data copies) is still deployed but no longer linked from the page.
- The drawing labels at 390 px with a 32 px default font are 13 px against 32 px prose: above the 12 px floor, but small relative to the text.

## Closure

Closure reviewer: independent of the implementation (2026-12-02).
Verdict: **ACCEPT**. Nothing material remains; the minor items below should go into the next pass on this topic.

Server: http://localhost:4799/learn/topic/cross-validation-hyperparameter-tuning (`dist-review36`). Its files are dated 01:58–01:59, later than every lesson source file (latest 01:36). Browser: Edge through Playwright with a persistent profile whose `default_font_size` is 32. The computed `html` font is 32 px at 390, 768 and 1280, and body prose is 23.04 px at every width. Lazy content was scrolled to before each check, and only one browser ran at a time. Scripts and outputs are in `scratchpad/closure/cv/`.

### What was checked

- **Whole lesson against the manuscript:**
  - 11 section headings match `lesson.md` §1–§11.
  - All 40 `<!-- Drawing Dnn -->` markers (D01–D37, D39–D41) are rendered as `figure.cv-figure`.
  - There are 22 `section.flow-lab` investigations (L06 is split into inner and outer), 16 programme blocks, 23 exercises and the file index.
  - Of the 835 manuscript prose sentences that are 60 characters or longer, 796 appear verbatim in the rendered text. The other 39 are TeX-bearing sentences, which KaTeX renders.
- **Drawings:** looked at every drawing and investigation at 390 (`shots/390`, `sheets390/`) and a sample at 1280 (`shots/1280`). All are drawn mechanisms: row cells, rulers, matrices, lanes and so on. None is a tall text outline. D02 draws real Penguins rows: IDs 0, 1, 152, 276, 153, 277 and 2 match `penguins.csv`. Its states were recomputed: median and mean 42.8, scale 3.51; refit 46.3, 45.2 and 4.44.
- **Colour:** no green or olive anywhere in the lesson (`probe.cjs`, hue 60–165°). The only matches are shared site chrome: the "Foundation" badge, the "published" status and the "Mark as complete" button.
- **Sideways scrolling (`probe-*.json`):** page `scrollWidth` equals the viewport at every width. No drawing, SVG or table scrolls at 390, 768 or 1280. The only scrollers are code and output `pre` blocks and KaTeX equations; the shared MathBlock follow-up applies to the equations.
- **Clipping:**
  - Clipped words, with every disclosure open: 0 at all three widths (`textclip-*.out`).
  - Select options wider than their box: 0 of 74 option states at every width (`selclip-*.out`).
- **Labels (`labelcheck.cjs` with the Reset step skipped so that extremes accumulate):**
  - 97 SVGs and 2,083/2,068 labels; page issues 0 at 390, 768 and 1280.
  - All 22 labs driven through every select option, slider end, button and typed extreme: 342/343/343 states, 0 issues.
  - No label smaller than 12 px; no stroke through a label, overlap or label outside its drawing; no literal undefined, null or NaN.
  - Typed refusals print readable messages.
  - Console errors: 0.
- **Control distance, figure-local (`ctrl.cjs`; reports `ctrl-390.json` and `ctrl-1280.out`):** for each of 108 controls in 26 containers, the control was operated and every SVG in the same container was compared.
  - None is more than one screen from the drawing it changes, at either 390 or 1280.
  - The worst cases are L05 Reset (835 px at 390, 569 px at 1280) and L12 Reset (756 px and 582 px).
  - 21 controls change no drawing. These are already-pressed toggles, inspection selects (row, cell, split, source, trial), a Reset with nothing to undo, and typed values that are refused (for example a > b). Separately (`cov.cjs`), the comma-list fields in L04a and L04b redraw on Enter.
- **Text scans (`scan-390.txt`):**
  - No internal IDs (Dnn/Lnn).
  - No letter/digit or letter/minus run-ons in prose. The matches are names (Z1, E1, H1, f1), plurals ("three 0s") and code.
  - No raw TeX in prose. Braces appear only in set notation and in programme output.
  - Revision/author words: only subject uses ("new person", "original source IDs", "the original Hyperband integer rules", "recorded sex"). None is attached to a programme, run, file or output.
  - The linked `setup-and-files.md`, `programmes/README.md` and `data-provenance.md` are clean in the same way. Their "original" and "new" refer to row order, an island and a category value.
- **Practice:**
  - Read all 23 tasks, hints and solutions. Recomputed tasks 1, 11, 13, 16, 19, 20 and 22 (every Hyperband bracket: fresh 32 each, 128 in total; continuation 20/22/24/32, 98 in total). All agree.
  - No solution is on the page outside §10.
  - **L13 cap verified (`l13.out`):** with η = 2 the starting count is capped at 7, so the drawing uses 7 whether n₀ = 8, 9 or 12 is typed or η is switched from 3. With n₀ = 7 and r₀ = 1 the rounds are (7,1), (4,2), (2,4), (1,8), and n₀ = 6, r₀ = 2 gives (6,2), (3,4), (2,8), (1,16). Neither is a task-22 bracket. 27 candidates cannot be reached (the maximum is 12).
- **Programmes:** all 15 runnable programmes were rerun from the published copies with `python -B` (Python 3.12.8, scikit-learn 1.7.2, NumPy 2.4.4) in a scratch copy (`rerun/`). Every stdout is byte-identical to its `.stdout.txt` and stderr is empty. The four JSON files they write are byte-identical too.
  - `cv_optuna.py` cannot run here. The page attributes its output to `requirements-optuna.txt` (Optuna 5.0.0, scikit-learn 1.9.1). The file index, `setup-and-files.md` and `programmes/README.md` all tell learners to use a separate environment (`.venv-optuna`) and explain why.
  - The published folder holds 42 files.
- **Comma check:** `node scripts/find-jsx-comma-text.mjs` on the topic and all `cv-reading-flow/*.jsx` reports nothing.

### Judgements asked for

- **13 px labels next to body prose at 390.** Body prose is 23 px at 390, not 32. Labels reach the 13 px floor only at 390; at 768 and 1280 the smallest label is 20.3 and 22.4 px. At 13 px the labels are legible and above the 12 px floor, and every label sits inside a real drawing that is close to its caption and key. Not material. The dense drawings would still benefit from a larger floor where the column allows: the D04 fold matrix, the D24 rulers, the D27 role strip and the D23 projection labels.
- **L05 Reset, 835 px from its drawing at 390 (844 px screen).** It passes the bar as measured. In practice the sticky header (about 45 px) means the drawing's bottom edge and Reset cannot be on screen together. Reset's effect is visible in the readout directly below it, so this is minor rather than material. Fix suggested: tighten the two toggle groups (labels and candidate bits wrap 3+1 at 390) so each fits on one row. That saves about 170 px and brings Add, Remove and Reset within view of the drawing.

### Minor items (do not block closure)

1. **Juxtaposed numbers in readouts:**
   - "Pooled inner scores: k = 1 7/8, k = 3 7/8" (D18 source line, `CvSelectionFigures.jsx:99`) reads as mixed numbers.
   - "k = 1 0.875, k = 3 0.875" (L06a readout, `CvSelectionFigures.jsx:255`).
   - "inner scores k = 1 0, k = 2 0" (L10 readout, `CvRiskFigures.jsx:200`) reads as "k = 10".

   Fix: write "k = 1: 7/8, k = 3: 7/8".
2. **L13 starting-count field** (η = 2): a typed 8 or 12 stays in the field while the drawing and readout use 7, and no refusal message is shown. Clamp the field to 7, or show "Enter a number from 2 to 7" as the K field does.
3. **Long decimals:** D25's readout prints "0.9539302010" and "0.4528433576". Round to four significant digits, as other readouts do. D29's ten-digit scores are needed to show the exact ties and are fine.
4. **Awkward breaks at 390:**
   - Range hints break inside the parentheses: "Label delay in days (0–⏎6)" and "Inspect source ID (0–⏎343)".
   - The D22 caption breaks "prepare__numeric__scal⏎e".

   Keep each range hint together (`white-space: nowrap` on the parenthetical). Give the parameter path a break opportunity at the double underscores only.
5. **Shared follow-up:** KaTeX display equations still pan sideways at 390 and 768, and one does at 1280. This is the shared MathBlock follow-up, not a drawing or table.
6. **Carried from the implementation record:** the revision-1 verifier scripts, `validation-*.js` data files and `public/learn-assets/cross-validation/` are still in the tree but no longer linked from the page.

### Evidence

`C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/closure/cv/` holds the following:
- **Probes:** `probe.cjs`, `probe-{390,768,1280}.json`, `text-390.txt`, `svgtext-390.txt`, `scan-390.txt` and `practice-390.txt`.
- **Screenshots:** `shots/390`, `shots/1280`, `sheets390/` and `sheets1280/`.
- **Label check:** `labelcheck.cjs` and `labelcheck-{390,768,1280}.out/.json`.
- **Clipping:** `textclip.cjs`, `textclip-*.out`, `selclip.cjs` and `selclip-*.out`.
- **Controls:** `ctrl.cjs`, `ctrl-390.json`, `ctrl-1280.json`/`.out`, `cov.cjs`, `controls-390.txt`, `l13.cjs` and `l13.out`.
- **Programme reruns:** `rerun/` (`*.mine` beside each published `.stdout.txt`).

### Coordinator follow-up (2026-12-02)

Closure minor 1 applied: the D18, L06a and L10 readouts now separate each k from its score with a colon ("k = 1: 7/8, k = 3: 7/8"), so no score reads as a mixed number or as part of k. Text-only. Minors 2 (L13 field keeps a typed 8/12 while the drawing clamps to 7), 3 (D25 ten-decimal readout), 4 (range-hint and caption line breaks at 390), L05 Reset at 835 px, and label enlargement in D04/D23/D24/D27 are recorded, not fixed.
