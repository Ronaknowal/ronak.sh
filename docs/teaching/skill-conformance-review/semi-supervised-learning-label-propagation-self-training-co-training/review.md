# Semi-Supervised Learning (Label Propagation, Self-Training, Co-Training) — skill-conformance review

Reviewed: 2026-12-02, source as of commit 3f426dcd plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed (all unmodified in the working tree, last changed 2026-09-24 to 2026-09-28):
- `src/learn/data/topics/semi-supervised-learning-label-propagation-self-training-co-training.jsx`;
- `src/learn/components/lesson-labs/SemiSupervisedFigures.jsx`, `SemiSupervisedLabs.jsx`, `SemiSupervisedIntuition.jsx`, `semi-supervised.css`, `semi-supervised-intuition.css`;
- `src/learn/data/semi-supervised-examples.js`; downloads in `public/learn-assets/semi-supervised-learning/`.

Build checked: `dist-review11` on http://localhost:4798. `index.html` is dated 2026-11-28 13:04 and every source file is older (newest 2026-09-28 01:08), so the rendered page is current.

Ledger: revision 3, both phases complete on 2026-09-26 under the concept-intuition standard (record `docs/teaching/concept-intuition/semi-supervised-learning-label-propagation-self-training-co-training/review.md`; manuscript `docs/teaching/drafts/.../lesson.md`). `nextAction` says implemented and reviewed; `scope.json` marks it `implementation-stale`. No unfinished plan or redesign for this topic exists in `docs/teaching/`.

Classification: **older revision that needs a reading-flow rework**.
- All three investigations are framed cards with "Investigation ·" headings.
- They carry preset button walls ("Original chain", "B–D shortcut", "Cut B–C", "Unanchored E–F", "Original pool", "Move 3 to 9", "Original views" …).
- Free-text textarea editors and "Show equilibrium/Show final model/Show final rules" reveal buttons.
- An "Explain it, then construct a different case" free-text prompt.
- Fixed-px text.
- Green as a class colour.

## Material findings

1. [C] `SemiSupervisedLabs.jsx` (LabelPropagationLab, SelfTrainingLab, CoTrainingLab) and `semi-supervised.css:2,36,40` — the labs are framed cards with too many controls, placed above the drawing.
   - Each lab is a bordered, filled, rounded box with an `<h3>` "Investigation · …" title.
   - Each has a preset button row, two textareas parsed as CSV, selects, reset and three replay/reveal buttons.
   - Lab labels and buttons are fixed at 13 px against 23 px prose at 390 px and a 32 px default font.
   - The drawing comes after all the inputs.
   - `ctrlnear.cjs`: 21 of 37 controls (390 px) and 14 (1280 px) are more than one screen from a drawing. Evidence: `scratchpad/review/cml18/ssl/runall.out`.
   - The co-training investigation and `ConsistencyTargetLab` have **no drawing at all** (0 SVGs). Their result is rule lists, tables and text.
   - Fix: split each lab into an inline local investigation under its drawing:
     - graph: click an edge to change its weight (one control) and a hard/soft toggle;
     - self-training: drag one unlabeled point on the drawn axis plus Step/Reset;
     - co-training: Step/Reset over the fixed rows.
     Remove the presets, the textareas and the free-text "Explain it" prompt, and use rem-based sizes.
2. [D] Practice leaks: most practice answers are printed in the body or reachable in a lab.
   - **A** (A–B weight 2) is reachable by typing `A,B,2` into the graph lab's edge box. The lab then prints B = 0.2, C = 0.6.
   - **B**'s answer is §3's own text ("zero rows at unlabeled nodes … not a 50–50 class estimate"; "not a row-stochastic transition matrix … row sums [0.7071, 1.2071, …]") and is repeated in `EvidenceFigure` ("They are not all one").
   - **C** ((−3,0),(3,1), pool [−2,2,8]) is reachable by typing it into the self-training lab, which prints the 11/12 boundary.
   - **D** (violet/triangle bridge) is reachable by editing row 2 in the co-training lab. The "Change bridge to blue" preset is the same experiment.
   - **E**'s answer is §6 ("Its first batch looks excellent. Later guesses become increasingly unreliable…"; "The 0.95 self-training run promotes no examples, so it is the logistic baseline again"). `PromotionAuditFigure` repeats it ("The first batch succeeds; later guesses deteriorate").
   - **F**'s answer is §6 ("Six training labels does not mean six labels for the whole project") and `LabelLedgerFigure` ("Six fitting labels + 160 evaluation labels").
   - **G**'s answer is §4 ("summing p(y|x) over its classes gives 1 … log 1 = 0").
   - Fix:
     - replace A, C and D with setups outside every lab's reachable states (or remove free-text lab inputs);
     - rewrite B, E, F and G as transfer tasks on new situations, e.g. a different normalisation error, a different dataset's promotion audit, or a different budget report;
     - remove the matching figure lines.
3. [C] Colour: green is a class colour, against the module vocabulary and the "no green" bar.
   - Class 0 is mint `#72cbb0` (`semi-supervised.css:10,25`; `SameInputsFigure`, `PrototypePicture`).
   - Observed class-0 graph nodes are dark green `#287763` (`GraphPicture`).
   - Captions say "Green = class 0" (`PrototypePicture`), "Class 0 = green left segment" (`EvidenceFigure`) and "Green: correct" (`PromotionAuditFigure`).
   - Fix: use a declared blue/rose (or blue/amber) pair for classes 0/1 and rose for wrong, and update every caption.
4. [C] Several "figures" are sentences in bordered boxes, not drawings.
   - `LabelLedgerFigure` is three bordered text columns. At 390 px it is a column of large paragraphs about 1,300 px tall, and it states "No return arrow into fitting" with no arrows drawn at all.
   - `PrototypeFlowFigure` and `PairedViewsFigure` are text boxes joined by "→" glyphs.
   - Evidence: `scratchpad/review/cml18/ssl/cap/w390-01-ssl_figure.png`.
   - Fix: draw the data-access picture. Show the 320/80/80 row strips with 6 labelled cells highlighted, fitting and selection arrows, and the test strip with no arrow back. The prototype and co-training figures are covered by gaps 2 and 3 below.
5. [B] Author and revision language reaches learners.
   - "deliberately small, authored graph" (jsx:62); "authored categorical version" (jsx:225).
   - Captions "Authored coordinate x", "Authored counterexample", "Exact authored coordinates and labels", "Authored prototype model", "Authored category rules".
   - The default `GraphPicture` title is "Authored weighted graph" (it appears in the aria label).
   - "its recorded output" in the programme heading (jsx:251); "The retained features" (jsx:263); "The first 320 retained rows" (jsx:265).
   - Fix: "a small constructed graph", "Exact coordinates and labels", "the complete program and its output", "The four features", "The first 320 rows".
6. [E] Drawings carry their numbers only in tables and captions; the core drawing shows none.
   - `HardFlowFigure` draws A–B–C–D with no node scores or edge weights on the drawing (w390-06).
   - `PrototypePicture`'s lanes have no lane labels in the drawing. Its tick numbers are HTML spans positioned by percentage beneath the SVG, so they shift against the marks when the SVG scales.
   - Fix: print 0, 1/3, 2/3, 1 inside or beside the nodes and the weights on the edges. Label the prototype lanes ("prototypes", "observed", "pseudo-labels", "pool") in the SVG and draw the ticks in the SVG.
7. [C] Generated table captions repeat the section headings and say nothing about the table.
   - "1. What information is actually available?", "2. Label propagation: let neighboring examples constrain one another" and "5. Co-training…".
   - "Run the experiment" appears twice, on the development results and the promotion audit.
   - Fix: caption each table by its content ("Synchronous updates on the four-node chain", "Development accuracy of the seven candidates", …).

8. [E] Text sizes at 390 px with a 32 px default font.
   - `DegreeNormalizedAgreementFigure` labels render at 11.9 px, below the 12 px narrow bar: 8 of 17 labels, the node letters A/B/C and "Common bar-height scale" (`ssl/minfont.txt`, labelcheck-fill 390).
   - Every figure and lab caption, table, bar label and evidence readout is fixed at 12–13 px against 23 px prose. Examples are "Raw · scale 0–0.5" and the class-1 readouts in `EvidenceFigure`, R1…R8 in `PromotionAuditFigure`, and all lab labels, inputs and buttons.
   - Fix: recompose the agreement figure for narrow columns and move the lesson's figure and lab text to rem sizes.
   - The lab sweeps found no out-of-box marks, NaN or console errors. The scan's "line through A/B/C/D" hits in the graph pictures are edges hidden under the filled node circles (inspected, `w390-06`); they are not defects.

## Diagram and illustration gaps

1. Label propagation on the chain (§2).
   - Proposed drawing: four update states (initial, update 1, update 2, equilibrium) as small multiples of the A–B–C–D chain. Each node is filled on a 0–1 class-1 scale with its value printed, and the shortcut variant B–D weight 2 is shown beside it with B flipping to 5/7.
   - This replaces the table-only trace and the unlabelled `HardFlowFigure`.
2. The self-training loop (§4). Its six steps are a numbered list; the only picture is the lab.
   - Proposed drawing: the 1-D axis with observed −2 (class 0) and 2 (class 1), pool −1, 0, 1, 3. Rows show round 0, round 1 (prototypes −1.5 and 2, boundary 0.25) and round 2 (0 accepted, boundary 0.5). Pseudo-labels are dashed and the 3→9 variant pulls μ₁ to 4.
3. Co-training as two views of the same rows (§5). Currently a table and a text-box flow.
   - Proposed drawing: two columns (view 1 colours, view 2 shapes) with the seven rows as horizontal links. Round-1 transfers are drawn as arrows from donor rule to recipient rule (red→0 teaches triangle→0; square→1 teaches orange→1), round 2 in a second colour, and row 6 marked as a conflict.
4. Cluster / low-density assumption (§1). Smoothness, low-density separation and manifold assumptions are prose bullets only.
   - Proposed drawing: one 2-D scatter of two dense clusters with a few labelled seeds. Show a boundary through the gap (assumption holds) beside one cutting a cluster (assumption violated), and a curved manifold panel.
5. Banknote experiment (§6): no picture of the data.
   - Proposed drawing: the standardized variance–skewness projection of the 320 pool rows (unlabelled in grey, the 6 seeds marked). Overlay the τ = 0.8 promotions by round, wrong ones in rose, so the learner sees where the confirmation bias happens.

## Minor findings

1. "Original chain", "Original pool" and "Original views" preset labels read as revision words. Use "Starting chain", etc., if presets survive the rework.
2. `ConsistencyTargetLab` (§8) is a reasonable three-slider investigation, but it is framed as a figure card with a `<h4>` heading and has fixed 12 px SVG text (`semi-supervised-intuition.css:8`).
3. The opening lists the route twice: in the `LessonIntro` children and again in the paragraph "The core route is sections 1–7…".
4. Code and KaTeX regions scroll sideways at 390 px. This is the shared follow-up, noted not blocking.

## Verified clean

- Numbers recomputed with Python -B (`scratchpad/review/cml18/recompute.py`):
  - f_B = 1/3, f_C = 2/3; shortcut 5/7, 6/7;
  - S row sums [0.7071, 1.2071, 1.2071, 0.7071];
  - α = 0.8 raw B scores 0.254409/0.149652, readouts 0.197531/0.370370/0.629630/0.802469;
  - 0.99¹⁰⁰ = 0.366, 0.99⁵⁰⁰ = 0.00657, 1,375 steps;
  - entropy 0.056 nats; −ln 0.4 = 0.9163; FixMatch batch mean 0.4581;
  - prototype trace (0.852, boundaries 0.25 → 0.5; 9-variant 1.5); practice C boundary 11/12.
- Programme outputs are verbatim real runs. `graph-solutions.py`, `cotrain-categories.py` and `banknote-experiment.py` reproduce the displayed outputs exactly with local scikit-learn 1.7.2 (`scratchpad/review/cml18/run/ssl0..ssl2`); the only difference is a trailing newline. Development counts 72/63/61/59/65/59/72, test 72/80 and the promotion audit [48,106,60,18,11,6,3,0]/[0,12,28,14,10,6,3,0] all match.
- `node scripts/find-jsx-comma-text.mjs`: no findings.
- Rendering basics:
  - html computed font size 32 px at 390/768/1280;
  - no page overflow and no console errors;
  - no raw TeX in learner text (raw-scan hits are Python f-strings inside code blocks).
- Claims checked: harmonic solution uniqueness needs an anchored component; the normalized-Laplacian identity; the conditional-likelihood log 1 = 0 argument; the FixMatch mask and denominator.

## Corrections

Fixer, 2026-12-02. Reading-flow rework of the whole lesson. Section headings and anchors are unchanged. Files changed: the topic entry; `SemiSupervisedFigures.jsx`, `SemiSupervisedLabs.jsx` and `SemiSupervisedIntuition.jsx` (rewritten); `semi-supervised.css` (rewritten); new `SemiSupervisedShared.jsx` (measured-width drawing, label, mark and table primitives) and `src/learn/data/semi-supervised-banknote-view.js` (320 pool rows from a real run); `semi-supervised-examples.js` (one docstring, header comment); `semi-supervised-intuition.css` deleted (no longer imported). Public and packet copies of `cotrain-categories.py` and `data-provenance.md` were changed together and are byte-identical. `semi-supervised-models.js` is unchanged.

Every drawing is laid out in CSS pixels at its measured width. Labels are at least 13 px and grow to 0.75 rem. They have a dark halo. Every figure and lab sits inline, with no frame, fill or visible heading. Each lab uses the shared `Investigation` wrapper, with its question stated in the sentence before it. The order is drawing, then 1–3 controls, then a live readout.

### Material findings

1. **Framed labs with too many controls.**
   - All three investigations were rebuilt as inline labs: no presets, textareas, reveal buttons or "Explain it" prompt.
   - Graph lab: edge select (or click the edge), a 0–3 weight slider, and Hard/Soft buttons, plus Reset.
   - Self-training lab: one slider moves the fourth unlabeled point. The drawing shows every round as a row.
   - Co-training lab: Back and Next over the seven fixed rows, plus Reset.
   - `ConsistencyTargetLab` now has a drawing (weak bar with the τ tick, then target arrow, strong bar and loss) above its three sliders.
   - New `BanknoteLab`: one round slider over the real scatter (diagram gap 5).
   - All text is in rem.
   - Measurements are from `scratchpad/fix-ssl/check-<w>.json` with a 32 px default font. Every operable control changes a drawing in its own lab. Every control sits within one screen of the drawing it changes; the largest distance is under one screen at 390, 768 and 1280 (table below).
2. **Practice leaks.**
   - **A** has a new setup: five nodes, three anchors and a cycle (4/9, 5/9, then 4/7, 13/21).
   - **B** has a new object: a star graph with row sums √3 and 1/√3, and the α = 0 readout. The "They are not all one" figure line is removed.
   - **C** has new numbers: (−3.5,0), (2.5,1), pool [−4.5, 1.5, 6.5], boundary from −0.5 to −0.25. Its hint no longer says "original".
   - **D** is unchanged: the lab rows are fixed and the blue-bridge preset is gone.
   - **E** has a new context: a support-ticket audit (1.7 %, 7.5 %, 30 %, 70 %, and which numbers could stop a live loop).
   - **F** has a new context: a sentiment report (320 labels plus an oracle seed choice, best-of-12 optimism).
   - **G** has a new computation: the generative unlabeled term at x = 0 and x = 3 (−1.4189, −3.6096). It contrasts with §4's conditional log 1 = 0.
   - Leak check: `practice-leak-check.mjs` (result `practice-leak-check.json`, pass). It compares the answer and setup phrases with the body, figures, labs and programme text. It also checks all 512 graph-lab states, all 53 self-training states and the co-training rows.
   - New answers recomputed with Python/Node: 4/9, 5/9, 4/7, 13/21; √3 = 1.732, 1/√3 = 0.577; −4, 3.5, −0.25; 24/240; log values −1.41894 and −3.60961.
3. **Green class colour.**
   - Class 0 is blue with circles and class 1 is peach with squares, everywhere. Wrong guesses are rose crosses, the query is a violet diamond, and boundaries and thresholds are amber.
   - No green or olive remains in the topic's files; every caption was rewritten.
4. **Text boxes posing as figures.**
   - `LabelLedgerFigure` is replaced by `DataAccessFigure`: the 320-cell pool grid with the 6 seed cells coloured, fit, select and score arrows, the 80-row development and test grids, and the report box. Nothing returns from the test rows.
   - `PrototypeFlowFigure` and `PairedViewsFigure` are removed; the self-training and co-training labs draw those mechanisms (gaps 2 and 3).
5. **Author language.**
   - Removed "authored" (prose, captions and `GraphPicture` aria label), "recorded output", "retained features/rows", "original" (Blum–Mitchell, practice C and H) and the generated-source header comment.
   - The `cotrain-categories.py` docstring now reads "…on seven constructed rows; not a benchmark." The program was rerun and its output is byte-identical to the shown output. The old LF pin 6756e540… matched the unedited file; the new LF hash is 670d4f0a….
   - `data-provenance.md` (linked learner text) was rewritten without packet, manuscript or author notes. It no longer refers to a non-public results file, and the missing spaces ("first480", "Rows0–319") are fixed.
6. **Numbers only in tables.**
   - `ChainStatesFigure` prints every node's value and every edge weight on the drawing, with the node's peach share as the class-1 score.
   - The prototype lanes are now labelled rows with SVG ticks, the μ values and the boundary printed in each row.
7. **Table captions.** Every table now has a content caption, for example "Two destinations for the predictions", "Synchronous updates on the four-node chain", "Development accuracy of the seven candidates" and "Pseudo-labels accepted and found wrong in the offline audit, threshold 0.8".
8. **Text sizes.** The smallest drawing label at 390 px with a 32 px font is 12 px (the R1/R2 round tags); every other label is 14.6 px or larger. All figure and lab HTML text is rem-based (`check-390.json` minfont). The agreement figure is redrawn at measured width and its values moved to HTML.

### Diagram gaps

1. `ChainStatesFigure` shows start, update 1, update 2, equilibrium and the B–D weight-2 variant (5/7, 6/7), drawn before the walkthrough.
2. The self-training lab draws the axis with observed points, pseudo-labels (dashed), the remaining pool, prototypes (×), boundary and query. It shows one row per round (boundary 0 → 0.25 → 0.5), and its slider reproduces the 3→9 case (μ₁ = 4, boundary 1.5, query flips).
3. The co-training lab draws two columns of cells joined by row links. Transfers are arrows per round (R1 cyan solid, R2 dashed, R3 dotted), and row 6 has a rose conflict cross. It opens after round 2.
4. `AssumptionsFigure` has three panels (boundary in the gap, boundary through a group, two curved bands), with numbered panel names and no left/right wording. It is placed with the assumption list.
5. `BanknoteLab` is a real run: the standardized variance–skewness projection of the 320 pool rows, with 6 seeds and round-by-round τ = 0.8 promotions. Wrong guesses are rose crosses; round 1 has none and rounds 6–7 are all wrong. The prose states that this is a 2-D view of a 4-feature model.

### Minor findings

1. The presets are removed.
2. `ConsistencyTargetLab` is inline with a drawing, rem text and no h4.
3. The duplicate route paragraph is removed.
4. Code and KaTeX scrolling is the shared follow-up and was not touched. The three standalone filename-less `CodeBlock`s ("python cotrain-categories.py", a hand-copied offers block, and the pip command) became inline code in prose. Every remaining code block is a `RunnableExample` with a learner-facing file name.

### Measurements

32 px default font (Edge profile); grid sweeps:

- graph lab: 4 edges × 4 weights in both modes, 512 states;
- self-training slider: every 0.25 step, 53 states;
- co-training: every round;
- banknote: rounds 0–7;
- consistency: 5 × 5 × 5 grid.

| Width (32 px font) | Label/stroke/fill/overlap issues, all states | Clipped text, page overflow, select clipping, console errors | Smallest text | Largest control-to-changed-drawing distance (screen) |
| --- | --- | --- | --- | --- |
| 390 | 0 | 0, 0 px, 0, 0 | 12 px | 512 px (844) |
| 768 | 0 | 0, 0 px, 0, 0 | 17.5 px | 426 px (1024) |
| 1280 | 0 | 0, 0 px, 0, 0 | 17.5 px | 378 px (900) |

Evidence: `fix-results.json` (summary of `fix-check.cjs` runs), `practice-leak-check.mjs`/`.json`, `fix-chain-states-390-32px.png`, `fix-banknote-round7-1280-32px.png`. Prose scan of rendered text: no letter-digit run-ons, no sign run-ons, no raw TeX; remaining hits for "new"/"accepted"/"earlier" are subject uses (new input, accepted pseudo-labels, an earlier model).

Programme outputs: all three programs were rerun here (Python 3.12.8, NumPy 2.4.4, scikit-learn 1.7.2). The shown code matches each file and the shown output matches each run (`scratchpad/fix-ssl/program-check.json`). `node scripts/find-jsx-comma-text.mjs` on all changed .jsx files reports no findings.

Open: none of the review's items. The shared follow-ups (code and KaTeX panning) are left as recorded.

## Closure

Closure reviewer, 2026-12-02 (independent; did not write the fixes). Server http://localhost:4794 (`dist-review50`, build started 08:22:11; `index.html` 08:23). Every topic source file is older (newest 07:52:42), so the page is current. Scripts and outputs: `scratchpad/closure/ssl/` (`check.cjs` + `check-{390,768,1280}.json/.out`, `shots.cjs` + `shots/`, `bankcheck.py/.out`, `progcheck.py/.out`, `practice.py/.out`, `runon.mjs`, `codeid.mjs`).

Verdict: **one material item remains** (revision word in the linked provenance record); everything else is closed. Two minor items.

### What was checked

- **Practice answers recomputed with Python -B** (`practice.out`):
  - A: harmonic solve gives X = 4/9, Y = 5/9; with P–X = 1, X = 4/7, Y = 13/21.
  - B: star-graph S row sums √3 and 1/√3 (×3); P rows all 1.
  - C: boundary −0.5 → −0.25, means −4 and 3.5.
  - D: reran `cotrain-categories.py` with row 2 = violet/triangle. Rules are {red, blue, orange} and {round, square, hexagon}; nothing reaches triangle, violet or green.
  - E: 1.67 %, 7.5 %, 30 %, 70 %; 24/240 = 10 %. F: 320 labels.
  - G: −1.41894 and −3.60961.
  - Every printed solution was read; they match.
- **Practice leaks.**
  - The fixer's `practice-leak-check.mjs` was rerun (pass) and read critically. Its text probes are distinctive, and the structural arguments hold: the graph lab has four nodes with fixed anchors A = 0 and D = 1; the self-training lab has fixed observed ±2, so its start boundary is always 0; the co-training rows are fixed.
  - It does not scan rendered lab readouts, so I collected every readout in all swept states (502 graph, 43 self-training, 5 co-training, 8 banknote, consistency grid). The only hits are coincidental single decimals: 0.5556, 0.5714 and 0.577 in unrelated four-node states, and the derivative −0.25 in the consistency lab. No state reproduces any task's setup or answer pair.
  - Body, captions and figure marks: none. No "Practice N" presets and no check/reveal gates.
- **Banknote scatter is a real run.** The generator is the fixer's `scratchpad/fix-ssl/bankdata.py`; it runs the public `banknote-experiment.py` and reads `histories[0.8]`. I reran the same logic independently here (Python 3.12.8, NumPy 2.4.4, sklearn 1.7.2):
  - all 320 × 6 values in `semi-supervised-banknote-view.js` match exactly (0 diffs);
  - the program output is identical to the shown output;
  - round 1 is 24 class-0 + 24 class-1 guesses with 0 wrong; rounds 6 and 7 are 6/6 and 3/3 wrong; the cumulative total is 252 accepted, 73 wrong, 62 left;
  - seeds are pool rows 0, 1, 2, 4, 6, 7;
  - the axis domain covers the data range.
  The prose placements check out: round-1 class-0 patch x 0.80–1.94, y 0.58–1.57, by the two upper-right seeds; class-1 patch around the lowest seed; wrong class-0 guesses in a band at y −0.16 to 1.28 on the left and middle; wrong class-1 guesses at y −1.48 to −0.06, below the centre.
- **Programmes.**
  - Shown code equals each public file (LF).
  - `graph-solutions.py` and `cotrain-categories.py` were rerun; their output is verbatim in `semi-supervised-examples.js`. `banknote-experiment.py` was checked as above.
  - `cotrain-categories.py`: the only diff from HEAD is the docstring. The HEAD file's LF SHA-256 is 6756e540…, the working file's LF SHA-256 is 670d4f0a… (the checkout is CRLF).
  - Public and draft copies of all four packet files are byte-identical.
- **Drawn statistics are exact.**
  - Chain small multiples: 0.5/0.5 → 0.25/0.75 → 0.375/0.625 → 1/3, 2/3. The B–D weight-2 row shows 5/7 and 6/7 (0.7143/0.8571).
  - Self-training default: 0 → 0.25 → 0.5, with the 0 input scored 0.852.
  - The 3→9 case renders μ₁ 4, boundary 1.25 then 1.5, and the query flips from class 1 to class 0.
  - Evidence and readout values, promotion bars and audit table match the run. Agreement disagreement is 0.171573 / 0.
- **Rendering at 390/768/1280 with a real 32 px default font** (html 32 px):
  - Lab states swept: graph lab 512 states (4 edges × weights 0–3, both modes) plus reset; self-training 53; co-training rounds 0–4; banknote rounds 0–7; consistency 5 × 5 × 5. All three widths showed none of the following: label, stroke, fill or overlap issues; labels outside their drawing; literal undefined/NaN/null; page overflow; clipped text; clipped select options; console errors.
  - Sideways scrolling occurs only in `.ssl-equation` and `pre` blocks, the shared follow-up.
  - Smallest drawing text at 390 is 12.0 px, only for the co-training R1/R2/R3 tags and "conflict" (`Math.max(12, 0.8·fs)`). Everything else is ≥ 14.6 px; nothing is below 12.
  - Control-to-changed-drawing distance, largest per width: 622 px at 390 (graph Reset; screen 844); 464 at 768; 378 at 1280.
  - The Hard/Soft buttons showed "no change" in my automated pass. A direct check (`mode.cjs`) confirmed they redraw the node values; the false negative was my driver's fault.
- **Colour and shape.** There is no green or olive. The cyan `#7cc4d0` (hue ≈ 189°) is used for the normalized bars and R1. Class 0 is drawn as blue circles and class 1 as peach squares in every drawing and key; "green" appears only as a co-training category name.
- **JSX.** `find-jsx-comma-text.mjs` on all five .jsx files reports no findings. `runon.mjs` (closing inline tag + word, or word + opening inline tag, across a line break) found 0. The rendered-text scan has hits only from KaTeX MathML duplicates and file names.
- **Revision words in rendered text.** Remaining hits are subject uses: new input, accepted pseudo-labels, "a historical foundation" for the 2008 survey, and "the checked run used Python 3.12.14…".

### Remaining

1. **Material.** `public/learn-assets/semi-supervised-learning/data-provenance.md`, line 3, and its byte-identical draft copy say "Dataset information and license inspected at UCI on 2026-09-12." "Inspected" is on the bar's revision-word list, and this record is linked from §6. Required fix: reword it as a plain source statement, e.g. "Dataset information and license: UCI (link), as of 2026-09-12." Change both copies together and keep them byte-identical.
2. **Minor.** `BanknoteLab` (`SemiSupervisedLabs.jsx`, around lines 245–263): the vertical axis has no label or ticks in the drawing. "Vertical axis: skewness, standardized" appears only at the end of the readout, below the controls. Add an in-SVG "skewness, standardized ↑" label (and ticks) at the top-left of the plot.
3. **Minor.** The self-training and co-training keys show "observed label" as a blue circle and "model guess"/"received label" as a peach dashed square. The colour reads as a class, although both kinds occur in both classes. Use a neutral or two-class swatch for the provenance entries, or name them "observed label (either class)".

### Coordinator follow-up (2026-12-02): provenance wording

Material item 1 from the Closure is fixed. `public/learn-assets/semi-supervised-learning/data-provenance.md` line 3 now reads "Dataset information and license: [UCI](…), as of 2026-09-12." in place of "… inspected at [UCI](…) on 2026-09-12." The drafts copy is byte-identical (`cmp`), and the new LF-normalised SHA-256 is c79b75b8…eabdf. No learner-linked file of the topic still contains "inspected". Minor items 2 and 3 went back to the fixer.

## Corrections (closure round 2)

Fixer, 2026-12-02. The coordinator fixed the material provenance item; I did not touch `data-provenance.md`.

1. **Banknote vertical axis.**
   - `BanknoteLab` now draws a left axis inside the SVG with ticks −2, −1, 0 and 1, and the label "skewness, standardized ↑" above the plot. A gutter keeps the tick labels clear of points.
   - The horizontal axis keeps its ticks −2 to 2 and its "variance, standardized →" label.
   - The trailing "Vertical axis: …" sentence is removed from the readout.
2. **Provenance keys no longer use class colours.**
   - The self-training and co-training keys now list class 0 (blue circle) and class 1 (peach square) separately. The provenance entries use a neutral grey swatch: "observed label (solid, either class)" and "model guess / received label (dashed, either class)".
   - The banknote key's guess entry uses the neutral dashed swatch and reads "guess (outline in the guessed class colour)".
   - Blue circle and peach square now mean only the class.

Rebuilt in `dist-fix-ssl`, served on 7030, 32 px default font.

`labelcheck-fill.cjs` (copied, pointed at 7030):

| Width | SVGs | Texts | Issues | Console errors |
| --- | --- | --- | --- | --- |
| 390 | 78 | 164 | 0 | 0 |
| 768 | 78 | 164 | 0 | 0 |
| 1280 | 78 | 164 | 0 | 0 |

`fix-check.cjs` grid sweep (same states as before):

| Width | Page and lab issues | Clipped text | Overflow | Console errors | Smallest text | Largest control-to-drawing distance |
| --- | --- | --- | --- | --- | --- | --- |
| 390 | 0 | 0 | 0 | 0 | 12 px | 512 px |
| 768 | 0 | 0 | 0 | 0 | 17.5 px | 426 px |
| 1280 | 0 | 0 | 0 | 0 | 17.5 px | 378 px |

I inspected the banknote and co-training labs at 390 px. `ledger-row-proposal.json` is regenerated with current hashes, including the coordinator's `data-provenance.md`; its drafts copy is byte-identical.

### Coordinator verification (2026-12-02): closure round 2

Checked on dist-review53 (build started 08:53:43, after the round-2 edits). At 390 px with a real 32 px default font, the banknote drawing has a left axis with ticks −2 to 1 and the label "skewness, standardized ↑", plus the horizontal "variance, standardized →" axis with ticks −2 to 2. Tick labels sit clear of the points. The self-training key lists class 0 and class 1 as their own entries, and the observed/guess entries use neutral swatches marked "either class". Screenshots: scratchpad/closure/ssl2/bank-0.png and key-0.png. Figure-reader reports 7 figures and 78 SVGs, 0 overflow, 0 empty drawings and no errors at 1280, 390 and 768. The fixer's round-2 sweeps report 0 label issues at all widths. All Closure items are closed.
