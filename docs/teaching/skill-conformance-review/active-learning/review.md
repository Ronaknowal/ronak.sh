# Active Learning: Choosing Which Examples to Label — skill-conformance review

Reviewed: 2026-12-02, source as of commit 3f426dcd plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed (all unmodified in the working tree, last changed 2026-09-24 to 2026-09-28):
- `src/learn/data/topics/active-learning.jsx`;
- `src/learn/components/lesson-labs/ActiveLearningFigures.jsx`, `ActiveLearningLabs.jsx`, `ActiveLearningIntuition.jsx`, `MechanismProgram.jsx`, `active-learning.css`, `active-learning-intuition.css`;
- `src/learn/data/active-mechanism-program.js`;
- downloads in `public/learn/downloads/active-learning/` and `public/learn-assets/active-learning/`.

Build checked: `dist-review11` on http://localhost:4798. `index.html` is dated 2026-11-28 13:04 and every source file is older (newest 2026-09-28 01:18), so the rendered page is current.

Ledger: revision 4, both phases complete on 2026-09-26 under the concept-intuition standard (record `docs/teaching/concept-intuition/active-learning/review.md`; manuscript `docs/teaching/drafts/active-learning/lesson.md`, compiled by `scripts/build-active-learning-lesson.py`). `nextAction` says implemented and reviewed; `scope.json` marks it `implementation-stale`. `docs/teaching/ACTIVE-LEARNING-INDEPENDENT-REVIEW.md` is the closed earlier review. No unfinished plan or redesign exists in `docs/teaching/`.

Classification: **older revision that needs a reading-flow rework**.
- Three framed "Investigation ·" cards with preset walls ("Eight-threshold preset", "Uneven-family preset", "Opposing reference", "Shared ambiguity", "Identical confident members", "Original geometry", "Move C nearer", "Coincident null case").
- A "Start run" setup gate with textarea parsing.
- Separate `H3` "Investigation:" headings with instruction prose before each lab.
- Fixed-px SVG text and sage-green encodings.

## Material findings

1. [D] Practice leaks: three practice tasks are one-click lab presets, and others are answered in the body.
   - **Practice 1** (thresholds [0.5, 1.5, 4.5, 7.5], queries 1, 3, 8) is exactly the threshold lab's "Uneven-family preset" (`ActiveLearningLabs.jsx`, `preset('uneven')`). The lab then prints the survivor counts and expected survivors for each query.
   - **Practice 4** (three coincident candidates, budget two) is the batch lab's "Coincident null case" preset. §5 also states its answer: "Now place every candidate on the anchor. Every radius is zero. The algorithm should still select two distinct identifiers, but it should not suggest that its geometric choice creates an advantage."
   - **Practice 3** ([1,0],[0,1] vs [0.5,0.5]×2) is reachable with the committee lab's sliders at their ends. The "Shared ambiguity" preset and the §4 table already give D = 0 for the second committee.
   - **Practice 6** repeats §1's "a graph labeled '36 training labels' may actually show a model trained on only 35".
   - **Practice 7**'s three problems are §6–7's own text: the selected-sample bias example, "A real budget report must account for them too", and "If you use the test set to tune …".
   - Fix:
     - remove the presets;
     - give practices 1, 3 and 4 setups outside every lab state (e.g. weighted hypotheses, a three-member committee, near-coincident points with different probabilities);
     - rewrite 6 and 7 as new scenarios.
2. [C] The labs are framed cards whose controls sit away from their drawings.
   - `active-learning.css` gives `.active-investigation` a border and background; each lab has an `<h3>`.
   - The threshold lab hides its drawing behind a textarea setup and a "Start run" button.
   - The batch lab has 4 anchors × (x, y, remove) plus up to 24 candidates × (x, y, probability, remove), a budget field, checkboxes, Previous/Next buttons and four presets.
   - `ctrlnear.cjs` at a real 32 px default font: 49 of 59 controls (390 px) and 35 of 59 (1280 px) are more than one screen from a drawing.
   - The threshold and committee labs have no SVG drawing at all until a run is started (0 SVGs in their default state).
   - The batch lab is 11,498 px tall at 390 px, with controls up to 4,947 px from the plane.
   - `AcquisitionCurves` is 19,976 px tall at 390 px: its strategy/seed controls sit 18,532 px from the chart because two full tables (31 checkpoints and a replay trace) are inlined.
   - Evidence: `scratchpad/review/cml18/al/runall.out`.
   - Fix:
     - threshold lab: query select + Acquire under the rulers, no setup gate;
     - committee lab: one slider per member under the probability strips;
     - batch lab: click points on the plane to add them to the batch, plus Step for farthest-first.
     Remove the presets and the coordinate editors.
3. [C/E] The core drawings lack the labels that make them readable.
   - `ThresholdRulers` (`ActiveLearningFigures.jsx:34-50`) draws eight unlabelled 200×22 strips with no x axis or tick values, so the query at x = 4 and the thresholds cannot be read off the drawing.
   - The eliminated rows use a CSS strike-through over their "y=1" label, which at 390 px reads as "y=4" (`threshold-rulers-unlabelled-390-32px.png`).
   - `CoveragePlane` identifies candidates A–D only by colour; no ID is drawn at a point, and the colour key sits below the SVG. The assignment lines carry no distance labels, although the caption reads "the longest remaining connection is B → L1, radius 1.004988" (`coverage-plane-no-ids-390-32px.png`).
   - Fix:
     - add a shared numeric x axis (−1…9) under the rulers;
     - mark eliminated rules with a drawn cross outside the label;
     - draw the IDs beside the points and the distances on the assignment lines.
4. [C] Colour: green and olive carry meaning.
   - Threshold "predicts 1" segments are sage `#91b29e` on `#506154`, and the caption reads "Each green segment …".
   - Candidate B is `#82ac9b` (`classColors`), and the plane frame and axes are `#506453`.
   - Assignment lines are olive `#a5b197`, and the measured acquisition curves include a sage dashed series (`w390-09`).
   - Fix: use the module's blue/rose/violet/cyan/peach palette with amber for the query, and update the captions.
5. [E] Every lesson table scrolls sideways at 390 px with a 32 px default font: the five §1–§6 tables, the uncertainty table (scrollWidth 757 in 350) and the acquisition table (`al/cap/report-390.json`). Fix: narrow-layout recomposition (stacked rows or fewer columns per table).
6. [B] Author and process language reaches learners.
   - "Those slide sections were inspected for this lesson; the video is a course-linked alternative, not a claim of full playback review." (jsx:226).
   - "The author execution used Python 3.12.14" (jsx:114).
   - "The data receipt records distinct source-row sets" (jsx:133).
   - "These entered probabilities are mathematical fixtures" (jsx:87).
   - "The supplied test result belongs to the supplied fixed protocol" (jsx:137).
   - The "Supplied probability of class 1" column; "Calculated from the supplied probabilities"; "authored distributions"; "Recorded UCI Banknote experiment"; "Nearest-center distances in the authored coordinate plane"; "Acquired history with original hypothesis identities".
   - Fix: plain subject wording ("Run with Python 3.12.14", "Constructed probabilities", "The development and test rows are distinct").
7. [C] The two "figures" for the workflow are text in boxes.
   - `AnnotationBoundaryFigure` is a 2-column grid of bordered phrases plus two dashed text boxes. It is about 1,800 px tall at 390 px and draws no loop or boundary (`w390-01`).
   - `AnnotationTimeline` is the same kind of figure.
   - Fix: see diagram gap 1.
8. [C] Generated table captions carry no meaning: "Section 1: Collection / What the selection algorithm may access", "Section 3: Candidate / Probabilities", "Section 6: Acquired queries after the six seeds / 0". Caption each table by its content.

9. [E] `CoveragePlane` text sizes.
   - Its axis labels ("−1", "5 x", "y: −1 to 5") are fixed `fontSize="11"` in a 320-unit viewBox. At 390 px with a 32 px default font they render at 10.2 px, below the 12 px narrow bar, in every lab state (labelcheck-fill 390).
   - The axis is also printed as a range label instead of ticks.
   - Fix: recompose the plane for narrow columns with ticks at integer coordinates and labels ≥ 12 px.

## Diagram and illustration gaps

1. The pool-based acquisition loop (§1). It is a numbered list plus the text-box `AnnotationBoundaryFigure`.
   - Proposed drawing: a cycle diagram. Pool U (row strip with hidden labels) → score with the current model → selected ID → oracle (reveals one label) → L grows by one → refit → back to scoring.
   - Development and test row strips sit outside the loop, with arrows only into "evaluate", and a "budget counter" on the oracle edge.
2. Uncertainty sampling in input space (§3): only probability strips and a table.
   - Proposed drawing: a 2-D toy pool with a fitted logistic boundary and entropy shading, the next query (highest entropy) circled, and the "confidently wrong region" (a far cluster with no labels) marked. This makes the sampling-bias warning visible.
3. Version space as an interval (§2): the rulers stand in for it.
   - Proposed drawing: one number line 0…8 with the eight thresholds as ticks and three rows (after queries 4, 6, 5), each shading the surviving interval. It shows the halving.
4. Farthest-first selection steps (§5).
   - Proposed drawing: the plane with labelled anchor L1 and points A–D at three steps (anchor only; +C; +D). Draw each nearest-center line with its length and circle the covering radius.
5. Selection bias in evaluation (§7). The four-item example is arithmetic only.
   - Proposed drawing: four item tiles with losses [0, 1, 0, 1], their query probabilities [0.1, 0.4, 0.1, 0.4] as bar widths, and two readouts: the population mean 0.5 and the query-weighted 0.8. Add the importance-weighted 0.625 values from §8.

## Minor findings

1. The section anchors wrap the practice and resources `<section>` elements inside `div`s that end before the content. The practice and resources content is therefore outside its `lesson-ending` section (jsx:190, 224). Check that the ending styling and guide still find them.
2. Two Investigation subsections ("Investigation: spend the next label yourself", "…keep the average fixed…") describe UI behaviour before the lab appears ("the board should show an empty version space"). Lead with the question, put the lab next, then the walkthrough.
3. The `MechanismProgram` bridge requires `scikit-activeml==1.0.0`, which is not installed locally, so its shown output was not rerun here. The main experiment was rerun (see below).
4. Code and KaTeX regions scroll sideways at 390 px. This is the shared follow-up, not blocking.

## Verified clean

- Numbers recomputed with Python -B (`scratchpad/review/cml18/recompute.py`):
  - entropies 0.693147/1.067094/0.950271;
  - committee 0.198515/0.494632;
  - binary entropy 0.500402;
  - BADGE norm √1.3 = 1.140175; √1.01 = 1.004988;
  - expected survivors 4/6.25/8; practice 1 2.5/2/4; practice 5 1.98/0.02/0.0396;
  - weighted loss 0.625 → 0.5; risks 0.20/0.155.
- The measured experiment reproduces exactly: `banknote-active-learning.py` rerun with local scikit-learn 1.7.2 prints random [64.2, 70.2, 73.0, 74.8, 76.4], entropy [64.2, 74.0, 78.2, 78.2, 79.2], committee [64.2, 73.6, 75.2, 77.4, 78.2], farthest [64.2, 74.2, 74.8, 76.0, 77.0], selected entropy and test [79, 79, 79, 80, 79] (`scratchpad/review/cml18/run/al/out.txt`).
- `node scripts/find-jsx-comma-text.mjs`: no findings.
- html computed font size 32 px; no page overflow; no console errors; no raw TeX in learner text.
- Claims checked: the farthest-first factor-two guarantee applies to the covering objective only; BADGE uses the predicted-label gradient; temperature scaling preserves the binary entropy ranking; the IWAL identity.

## Corrections

Fixed 2026-12-02 (reading-flow rework; mode improve). Files: `src/learn/data/topics/active-learning.jsx` (hand-written, no longer generated), `lesson-labs/ActiveLearningShared.jsx` (new: measured-width Canvas, haloed labels, wrapping/card Table, slider), `ActiveLearningFigures.jsx`, `ActiveLearningLabs.jsx`, `ActiveLearningIntuition.jsx`, `active-learning.css` (rewritten); `active-learning-intuition.css` deleted (merged); `active-learning-examples.js`, `public/learn/downloads/active-learning/{banknote-active-learning.py,data-provenance.md}` and their packet copies in `docs/teaching/drafts/active-learning/` (byte-identical). Evidence: `fix-results.json`, `practice-leak-check.py`, two screenshots.

Material findings
1. Practice leaks. Presets removed; labs have fixed families. Practice 1 is a valve with five weighted thresholds (2, 3, 5, 6, 9; weights 0.1/0.1/0.4/0.2/0.2; tests x = 4, 5.5, 7 → 2.8, 2.6, 3.4; equal weights tie 2.6). Practice 2 uses 1/7 and 6/7 (entropy 0.410116, off every slider state). Practice 3 is a three-member, three-class committee (D 0.459580 vs 0). Practice 4 uses near-coincident P/Q/R with probabilities 0.483/0.548/0.5 and S far away (entropy picks R, P, radius 2; farthest-first R, S, radius 0.223607). Practice 6 is a batch loop evaluated one batch behind; practice 7 a radiology report with unpaired starts, evaluator-chosen images and readings-per-image cost. The §5 "place every candidate on the anchor" text and §1's "36 training labels" sentence are gone. `practice-leak-check.py` enumerates every committee-slider state: none equals a practice answer. Equal-weight values 2.6/3.4 are reachable in the threshold lab as generic (m₀²+m₁²)/M values; the weighted answers are not.
2. Labs. All four labs use the shared inline Investigation (no frame, no h3, no presets, no setup gate, no textarea, no coordinate editors), each with a lead question in the prose and controls directly under the drawing: threshold (query select, Ask, oracle-threshold select, Reset), committee (one slider per member, Reset), batch (click points or A–D toggles, Add the farthest candidate, Reset), measured curves (strategy, run, Back/Acquire/Reset with an amber replay marker on the chart). Every lab draws at load. Drawing-to-controls gap 19 px (0.02 screens) at 390 and 1280 with a 32 px font; 0 of 20 controls more than one screen from the drawing they change (ctrldiffg). The 31-row checkpoint table is a 6-row excerpt with Show all.
3. Labels. Rulers share a numeric axis −1…9 with integer ticks, a query label, answered-input diamonds, and eliminated rules crossed out by a drawn cross on the threshold dot (no strike-through text). Coverage planes draw IDs beside A–D and L1, distances on every nearest-centre line, integer ticks, and a ring on the candidate(s) that set the radius.
4. Colour. Topic vocabulary declared in `ActiveLearningShared.jsx`: class 0 blue, class 1 rose, class 2/hypotheses violet, centres light cross, queries/selection amber, development cyan, test peach; strategies grey/peach/violet/cyan with distinct dashes. No green or olive; captions updated.
5. Tables wrap, then become labelled cards (`Table`); no table, drawing or page scrolls sideways at 390/768/1280 (text scan).
6. Author/process language removed from prose, captions, column heads and the downloadable `data-provenance.md` (rewritten as learner text; no author runtime, checked-results, fixtures, cleanup notes). Programme docstring "Author examples … no web implementation" replaced; see minor 3. Revision-word scan of rendered prose: 0.
7. Text-box figures replaced by drawings: the acquisition loop (diagram gap 1) and an annotation-record state diagram with a review branch.
8. Every table has a content caption.
9. CoveragePlane is laid out at measured width with integer ticks; smallest drawing label 14.6 px at 390/32 (24 px at 768 and 1280) across all figures and all 429 grid states.

Diagram gaps
1. Acquisition loop drawn in §1 (pool strip with hidden answers and entropy bars → selected ID → oracle with budget 3 → 2 → L grows 4 → 5 → refit → loop back; development and test rows below a dashed boundary with arrows only from the model).
2. §3 input-space drawing: logistic model σ(2x₁ − 4), entropy shading with scale, next query u2 ringed (0.688172 nats), unlabelled far cluster marked "never asked" (p ≥ 0.9998, entropy ≤ 0.0018). Coefficients are stated as chosen for the picture.
3. §2 version space on one number line, four rows (start, x = 4 → 0, 6 → 1, 5 → 0), shaded agreeing band, 8 → 4 → 2 → 1.
4. §5 farthest-first steps as three planes (anchor only; +C; +C, D) with line lengths and radius ring, 4 → 4 → 1.004988.
5. §7 selection-bias tiles (losses, query probabilities as bars, plain 0.5 vs picked 0.8) and the §8 weighted version (ℓ/(4q) = 0.625, weighted mean 0.5).

Minor findings
1. Practice and resources content now sits inside its `lesson-ending` section (the section is inside the anchor div, and all content inside the section).
2. Each lab is preceded by its question, followed by a walkthrough; the "board should show…" UI prose is gone.
3. `query-library-bridge.py` and its output untouched (scikit-activeml not installed). `banknote-active-learning.py`: docstring-only edit; module never reads `__doc__`; ASTs minus the docstring identical (old raw/CRLF hash 2b31d98b… matches `docs/teaching/evidence/active-learning-native.json`; old LF 8b8f7d0c…, new LF dec5e544…). It also runs here: rerun default and `--budget 15 --strategies random entropy --development-only` reproduce `checked-results.json` and `active-learning-experiment.json` exactly; prose now says 3.12.8/NumPy 2.4.4/scikit-learn 1.7.2 prints the same counts.
4. Code/KaTeX horizontal scrolling: shared follow-up, not changed. Every code block now has a learner file name (setup-and-run.ps1/.sh, acquisition-loop-excerpt.py, run-query-bridge.sh, banknote-active-learning.py).

Checks (scratchpad tools retargeted to this topic): labelcheck (strokes, overlaps, outside, size) and fill-over-label 0 at 390/768/1280 on the page and lab sweeps; grid sweep of 429 lab states per width (every oracle threshold × three question routes; committee 5×5 plus ends; every batch single/pair plus farthest completions; 4 strategies × 5 runs × 7 replay positions) 0 issues, 0 console errors; wordbreak none after non-breaking hyphens; boxedge none; select clipping 0; `find-jsx-comma-text` clean.

Left open / for the owner
- `scripts/build-active-learning-lesson.py` would overwrite the hand-written topic file if rerun, and `scripts/verify-active-learning-models.mjs` asserts the old structure and rewrites `docs/teaching/evidence/active-learning-models.json`; both are shared scripts outside this fixer's scope and were not run.
- textclip and arrowtext report only the visually hidden kicker/title of the shared Investigation wrapper (by design).
- ctrldiffg lists five controls that changed no drawing in its single operation: the typed twins of the committee sliders (their range inputs do change it), and Back/Add-farthest/Reset when already at their limit.

## Closure

Checked 2026-12-02 by an independent closure reviewer against `dist-review52` on http://localhost:4794. The build started at 08:44:04 and every topic source is older (newest 08:31:53). Evidence: `scratchpad/closure/al/` (`recompute.py/.out`, `astcheck.py`, `run1`–`run3`, `alcheck.cjs` with `alcheck-{390,768,1280}.json/.out`, `analyse.py`, `analyse-390.out`, `clickdbg.cjs/.out`, `shots/`).

**Verdict: not accepted. Three material defects remain.**

### Remaining defects

1. **Material: practice 1 leaks through the threshold lab.**
   - The prose tells the reader to "Reset and scan from the left instead: 1, 2, 3, …". With the default oracle threshold 5.5, that leaves 5 thresholds. The readout then prints "Asking x = 5 splits the 5 remaining thresholds 3 / 2 … Expected survivors (3² + 2²)/5 = 2.6" and, at x = 4, "(4² + 1²)/5 = 3.4".
   - Those are practice 1's equal-weight answers, written the same way: (m₀² + m₁²)/5 gives 2.6 and 3.4. They are also its weighted answers at x = 5.5 and x = 7, under the same name, "expected survivors". The fixer's own `practice-leak-check.py` lists 2.6 and 3.4 as reachable.
   - Required fix: change practice 1's numbers so that no weighted or equal-weight expectation equals any lab value (m₀² + m₁²)/M with M ≤ 8. For example, use nine or more thresholds, or drop the equal-weight comparison and choose weights whose expectations fall outside that set. Then rerun the leak check.
2. **Material: in the batch lab, clicking A on the plane selects B.**
   - A real mouse click at A's dot gives "Your batch {B}" at 390, 768 and 1280 px (`clickdbg.out`). B's hit circle, at (0.1, 1), covers A's.
   - The prose asks the reader to "Choose A and B" and to "Choose A alone". The A–D buttons still work, but the advertised click interaction silently does the wrong thing.
   - Required fix: hit-test by the nearest candidate to the pointer, or give each point a target that does not overlap the others. Verify with real mouse clicks.
3. **Material: revision words attached to runs and outputs.**
   - "The recorded run used Python 3.12.14 …" appears in `active-learning.jsx:173` and in the Program bullet of `public/learn/downloads/active-learning/data-provenance.md`, plus its copy in `docs/teaching/drafts/`.
   - "Recorded output from the tested CPU environment" is printed under the scikit-activeml bridge output by the shared `MechanismProgram.jsx:8`.
   - Required fix: use plain wording, such as "These results come from Python 3.12.14 …". For the bridge, use a topic-local label over the unchanged output, as conditional-random-fields-crf did with "The program prints:", or fix the shared component.
4. **Minor: two more "recorded" phrases.** "one recorded query at a time" (jsx:194) and "a recorded random permutation" (jsx:175). Change them to "measured" and "fixed".
5. **Minor (shared follow-up): stale evidence pin.** `docs/teaching/evidence/active-learning-native.json` still pins the old programme hash `2b31d98b…`, so `scripts/verify-active-learning-native.py` will fail on the edited docstring. Add it to the known follow-up for `build-active-learning-lesson.py` and `verify-active-learning-models.mjs`.

### Verified closed

- **Practice answers recomputed with Python -B** (`recompute.py`):
  - P1: 2.8, 2.6 and 3.4; equal weights 2.6, 2.6 and 3.4; surviving weight 0.68, 0.52 and 0.68; x = 10 rules nothing out.
  - P2: 0.142857, 0.714286 and 0.410116.
  - P3: ln 3 = 1.098612, member entropy 0.639032 and D = 0.459580; the second committee gives 0.
  - P4: entropy picks R and P (0.693147 and 0.692569), radius 2; farthest-first uses distances 5, 5.003998, 5.1 and 2, picks R then S, radius 0.223607.
  - P5: 1.98, 0.02 and 0.0396.
  - P6: the fits contain 10, 15, 20 and 25 labels.
  - P7: the reasoning is sound.
- **Other practice leaks.** Apart from P1, the closed-page text and all collected lab readouts (723 threshold states plus the other labs) contain no practice setup or answer phrase. Two harmless coincidences: §2's "1/7 split" is a split count, not P2's probability, and the committee lab's mean [0.01, 0.99] gives none of P5's answers. The committee lab cannot reach P2 or P3 values (two members, two classes, 0.01 grid).
- **Drawn statistics are exact.**
  - Version space 8 → 4 → 2 → 1 (survivors 4.5–7.5, then 4.5 and 5.5, then 5.5).
  - Farthest-first 4 → 4 → 1.004988. The {A, B} batch leaves radius 4. A plus the farthest candidate gives D and leaves radius 3.
  - Selection bias: plain average 0.5, average over the picks 0.8, ℓ/(4q) of 0.625 for the loss items and a weighted mean of 0.5.
  - σ(2x₁ − 4): u2 is next with 0.688172 nats. The far cluster has p ≥ 0.9998 (minimum 0.999816) and entropy ≤ 0.0018 (maximum 0.001767). The shading peaks at x₁ = 2.
  - Committee figures: 0.198515 and 0.494632. GP: 0.512 and 0.009412. BADGE: 99.75%.
  - The screenshots match these values.
- **Measured runs replayed.**
  - `banknote-active-learning.py` was rerun here, by default and with `--budget 15`, under Python 3.12.8, NumPy 2.4.4 and scikit-learn 1.7.2.
  - The default run prints exactly the lesson table and the [79, 79, 79, 80, 79] test counts. `--budget 15 --strategies random entropy --development-only` matches `checked-results.json` `practice_development_only`.
  - `active-learning-results.json` equals `src/learn/data/active-learning-experiment.json` and `checked-results.json` `banknotes` in every integer, list and choice. Some floats differ in the last bit (≤ 1e-16), which is environment noise, so "exactly" in the corrections means "to display precision"; the 4-decimal values shown are identical.
  - The replay lab reads that JSON.
- **Programme edit is docstring only.**
  - The AST without the module docstring is identical to `git show HEAD:` for both the public copy and the drafts copy.
  - `__doc__` is never read.
  - Old LF hash 8b8f7d0c…; old CRLF hash 2b31d98b…, matching the evidence pin; new LF hash dec5e544…. The public and drafts copies are byte-identical. The embedded `activeLearningProgram` equals the file.
  - The bridge files are untouched (`git diff` is empty). Apart from the shared label in defect 3, its learner-visible text carries no revision wording. scikit-activeml is not installed here, so its output was not rerun.
- **The five controls the fixer's tool reported as changing nothing all work.**
  - Each committee typed box changes the drawing (0.3, then 0.7). Invalid entries show an alert and keep the drawing.
  - Back is disabled at 0 and steps back from 2.
  - Add the farthest candidate works from empty and from one choice, and is disabled at two.
  - Reset changes the drawing after an ask, after two choices and after acquiring.
- **Rendering at 390, 768 and 1280 px with a real 32 px default font** (Edge profile; html computes 32 px):
  - No page overflow, and no sideways-scrolling drawing or table. Code blocks scroll sideways; that is the shared follow-up.
  - No console errors.
  - Every lab state was swept: threshold, every oracle threshold × 3 routes; committee, a 9 × 9 slider grid plus typed extremes; batch, every single and pair plus farthest; curves, 4 strategies × 5 runs × 0–30 plus past-end and Back. labelcheck-fill found 0 issues on the page and in all lab states: no small, outside, overlapping, stroke-through or fill-over labels, and no undefined/NaN/null.
  - Smallest drawing label: 14.6 px at 390 and 24 px at 768 and 1280.
  - Controls sit at most 0.70 screens from their drawing (390).
  - `find-jsx-comma-text` is clean, and a source scan finds no JSX line-break run-ons. No raw TeX outside code.
  - Non-breaking hyphens render in Space Grotesk at 10.7 px, against 24 px for a missing glyph.
  - No green or olive in the palette (hue scan); the cyan is 189°.

## Corrections (closure round 2)

1. Practice 1 leak. The weights are now 0.1, 0.1, 0.2, 0.3 and 0.3. The expectations at x = 4, 5.5 and 7 are 2.8, 2.4 and 3.1. The equal-weight numeric comparison is gone. It is replaced by a qualitative question: why do two splits of two against three not tie? `practice-leak-check.py` now enumerates every threshold-lab value (m₀² + m₁²)/M with M ≤ 8 and asserts that the practice values are disjoint from it (passes). The only phrase hit outside §9 is "1/7 split" in §2, which is a split count, not practice 2's probability. No committee-lab state equals a practice answer.
2. Batch plane clicks. A single hit rectangle over the plane now selects the candidate nearest the pointer, within max(18 px, 1.2 × label size). The pointer position is converted through the SVG viewBox, because capped canvases are stretched to the column width; that stretching was why the overlapping per-point circles mis-hit. Keyboard focus and Enter/Space on each point are unchanged. Real Playwright mouse clicks at each dot centre select A, B, C and D, and A then B gives {A, B}, at 390, 768 and 1280 px (0 failures; `scratchpad/fix-al/tools/clicktest.cjs`).
3. Revision words. "The recorded run used …" now reads "These results come from Python 3.12.14 …" in the lesson and in both byte-identical copies of `data-provenance.md`. The bridge no longer uses the shared `MechanismProgram.jsx`. The topic renders `RemoteCodeBlock`, then "The program prints:", then the unchanged output in `query-library-bridge-output.txt`. Subject uses of "recorded" were also reworded: "class codes stored with the data", "every logged oracle call", and "stored"/"noted" in the annotation-state drawing.
4. Minor. "fixed random permutation" and "one measured query at a time".
5. Stale evidence pin (shared follow-up, not changed). `docs/teaching/evidence/active-learning-native.json` still pins the old programme hash 2b31d98b…, so `scripts/verify-active-learning-native.py` will fail until it is re-pinned. This joins the existing follow-up for `build-active-learning-lesson.py` and `verify-active-learning-models.mjs`.

Rebuilt into `dist-fix-al` on port 7031, with Edge and a 32 px default font, then reran every check at 390, 768 and 1280:
- labelcheck page and labs: 0 issues.
- Fill-over-label: 0.
- 429-state lab grid: 0 issues and 0 errors.
- Smallest label: 14.6 px.
- Drawing-to-controls gap: 19 px; controls more than one screen away: 0.
- wordbreak and boxedge: none.
- Revision-word, literal and select-clip scans: 0.
- Page and tables: no sideways overflow.

`ledger-row-proposal.json` has been regenerated. `content.files` now holds SHA-256 of the raw working-copy bytes. `MechanismProgram.jsx` is no longer rendered, so it is dropped from the list. The server is stopped and the dist deleted.

## Closure recheck (2026-12-02)

Checked by an independent closure reviewer against `dist-review54` on http://localhost:4794. The build started at 09:44:26, and every topic source is older: the newest is `ActiveLearningFigures.jsx` at 09:20:31. Evidence is in `scratchpad/closure/al2/`: `p1lab.py/.out`, `alcheck.cjs` with `alcheck-{390,768,1280}.json/.out`, `analyse.py` with `analyse-*.out`, `clicks2.cjs/.out`, `extra.cjs/.json`, `bridge.cjs/.out`, `selects.cjs/.json`, `textclip.cjs` with `textclip-*.out`, `wordedge.cjs/.out` and `shots/`.

**Verdict: accepted.** All three material defects and the minor defect from the closure round are closed, and the regression pass found no new defect.

### Closure items

1. **Practice 1 no longer leaks (closed).**
   - Recomputed with exact fractions (`p1lab.py`): at x = 4 the weight is 0.2 against 0.8, giving 2.8. At x = 5.5 it is 0.4 against 0.6, giving 2.4. At x = 7 it is 0.7 against 0.3, giving 3.1. The best test is x = 5.5. At x = 10 every threshold answers 1.
   - The new reasoning-only part is correct. Both splits are two against three, the weights decide which side is likely, and the answer contains no equal-weight number.
   - I enumerated the threshold lab exhaustively: every oracle threshold (0.5 to 7.5) × every asking sequence over queries 0 to 8 × every selectable query, 7,891,280 sequences in all. The printed expected-survivor values are {1, 1.666667, 2, 2.5, 2.6, 3, 3.333333, 3.4, 3.571429, 4, 4.142857, 4.25, 4.333333, 5, 5.285714, 6, 6.25, 7, 8}. That is exactly the generic set (m₀² + m₁²)/M for M ≤ 8.
   - The lab's other printed values are counts 0 to 8, integer query values and thresholds k + 0.5. The query select offers only integers, so "x = 5.5" is never a query.
   - No practice-1 answer (2.8, 2.4, 3.1) and no intermediate value (0.2, 0.3, 0.4, 0.6, 0.7, 0.8) appears among these values.
   - In the 723 collected readouts per width, 2.6 and 3.4 still appear as generic values. They are no longer practice answers.
2. **Batch plane clicks work (closed).**
   - `clicks2.cjs` uses real Playwright mouse clicks after the page is still: the position is measured twice, 400 ms apart, with 0 px movement, and `elementFromPoint` is `rect.al-point`.
   - At 390, 768 and 1280 px, over three repetitions, clicks on A, B, C and D each select that point. A then B gives {A, B}, B then A gives {B, A}, C then D gives {C, D} with radius 1.004988, and A then D gives {A, D} with radius 3. That is 72 of 72 correct.
   - Keyboard Enter on A and then Space on B gives {A, B}, and Enter on D works.
   - The first sweep, `alcheck`, showed some lost clicks. Those were a harness artefact: the page uses `scroll-behavior: smooth` and the script clicked 120–150 ms after a `scrollIntoView`. The settled test above rules out a real fault.
   - Screenshots: `shots/batch-A-then-B-{390,768,1280}.png`.
3. **No "recorded" wording on runs or outputs (closed).**
   - "recorded" no longer appears in the topic source, the lab and figure files or the examples. The rendered page has none either.
   - `data-provenance.md` has no "recorded", and the public and drafts copies are byte-identical (`cmp`). Its Program bullet reads "These results come from Python 3.12.14 …".
   - The bridge renders the source block "Read the complete query API and budget bridge" (`query-library-bridge.py`, which loads and is served with HTTP 200), then "The program prints:", then `query-library-bridge-output.txt`. The output text equals `active-mechanism-program.js` `output`, and that module is unchanged since `fa8f9bc0` (`git diff` is empty).
   - Remaining uses are plain functional meaning and are acceptable: "The program records the development count … records every query identifier", "annotation record" and the programme's own print label "new-query checkpoints".
4. **Both minor phrases are fixed (closed).** "a fixed random permutation" (jsx:175) and "one measured query at a time" (jsx:194) render as written.
5. **Stale evidence pin: still a shared follow-up**, as recorded.

### Regression pass

All checks ran at 390, 768 and 1280 px with a real 32 px default font (html computes 32 px).

- **Lab states.** I swept every lab state: 161 threshold states (every oracle threshold × three routes), 88 committee states (a 9 × 9 grid plus typed extremes), 17 batch states and 202 curve states.
- **Labels and fills.** labelcheck-fill found 0 issues on the page and in every lab state: no small, outside, overlapping, stroke-through or fill-over labels.
- **Label size.** The smallest drawing label is 14.6 px at 390 and 24 px at 768 and 1280.
- **Overflow.** There is no page overflow with details closed or open, and no drawing or table scrolls sideways. Code blocks scroll sideways; that is the shared follow-up.
- **Clipped text.**
  - No word passes its box or the viewport (`wordedge`), including the batch {A, B} readout and the open solutions.
  - textclip reports only the visually hidden Investigation kicker and title, as designed.
- **Selects.** All 26 options fit, including the longest selected state, "8 (asked)", after nine asks (143 px against at least 274 px of room).
- **Controls.** Every control sits at most 0.70 screens from its drawing (390). Each control changes its drawing or is correctly disabled at its limit.
- **Console and source scans.**
  - There are 0 console errors.
  - `find-jsx-comma-text` is clean, and the JSX line-break run-on scan finds no hits.
  - The rendered run-on candidates are code identifiers and product names only.
  - There is no raw TeX outside code, no literal undefined/NaN/null, no internal ID and no left/right wording for stacked panels ("from the left" refers to scanning a number line).
- **Practice leaks.**
  - I read all eight solutions.
  - I scanned the setup and answer phrases of every practice against the body outside §9 and all lab readouts. The only hits are harmless coincidences: "NumPy 2.4.4" (a version number), "3.1% of H(mean)" (a committee share, not an expectation), §2's "1/7 split" (a split count) and the committee mean [0.01, 0.99].
  - There are no presets and no graded gates.

No remaining defects.
