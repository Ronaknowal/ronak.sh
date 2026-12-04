# AutoML & Neural Architecture Search (NAS) — skill-conformance review

Reviewed: 2026-12-02, source as of commit 3f426dcd plus working tree. The lesson files are unmodified in the working tree:
- `src/learn/data/topics/automl-neural-architecture-search-nas.jsx`;
- `src/learn/components/lesson-labs/AutomlLabs.jsx`, `AutomlFigures.jsx`, `AutomlShared.jsx`, `automl-labs.css`;
- `src/learn/data/automl-models.js`, `automl-data.js`, `automl-examples.js`.

Reviewer: independent.
Verdict: material improvements

The ledger records revision 3 with both phases complete under the older concept-intuition standard (record `docs/teaching/concept-intuition/automl-neural-architecture-search-nas/review.md`). `scope.json` marks it `implementation-stale`. The handoff's restart map has no entry for this topic. Its content packet in `docs/teaching/drafts/automl-neural-architecture-search-nas/` was consumed by that implementation, so there is no unreleased design folder. It has not been redesigned for the Classical ML reading-flow vocabulary.

The page has 10 numbered sections, about 35 figures and tables, 6 investigations, 8 displayed programmes and 10 practice tasks. Its content is careful and correct. As a page, though, it is the older card-and-dashboard format, and it falls short of the section's closure bar on almost every line.

Numbers I recomputed with Python -B agree:
- EI A/B/C 0.050040083 / 0.079788456 / 0; probability of improvement for A 0.993790;
- every fold fraction, the mean of folds and the pooled accuracy for all 11 candidates (for example 301/314, 298/300, 299/305 → 0.977420, 898/919 = 0.977149);
- parameter counts 49/97/121 and the projection's 104;
- softmax mixture (0.5, 0.25, 0.25) → ō = 0, gradient (0, −0.5, 0.5), one step of 0.4 → 0.199335989 and loss 0.320531;
- bilevel −0.098 / −0.8 / −0.08; NASWOT det 8;
- halving work 27/21/81 and Hyperband 27+24+27 = 78;
- practice answers 16/64, 61/85, 0.05 against 0.039894228, and −0.38/−1.5.

Evidence: http://localhost:4798/learn/topic/automl-neural-architecture-search-nas (dist-review11). The Edge persistent profile has `default_font_size` 32, and computed `html` is 32px at 390, 768 and 1280. Scripts and outputs are in `scratchpad/review/cml17/` (`nas/`).
- **Capture and overflow:** `capture2.cjs` (element shots, text dump, console) and `scan16.cjs` (scrollers, frames, painted green, lab geometry). No console errors.
- **Clipping:** `textclip.cjs` at 390 and 768.
- **Control distance:** `ctrldiffg.cjs` at 390 and 1280, and `ctrlnear.cjs`, which gives the distance from each control to the nearest drawing in its lab. That is a lower bound on the distance to the drawing it changes.
- **Labels:** `labelcheck-fill.cjs` (strokes and fills over labels, overlaps, label size, all lab states) at 390 and 1280; `minfont3.cjs`.
- **Text scans:** `words.py`, `runon.py`, `rawscan.py`.
- **Comma check:** `node scripts/find-jsx-comma-text.mjs` on the topic and the three Automl component files reports nothing.
- **Not counted (shared follow-ups):** NeuralTable, MathBlock panning at 390, the LessonTable threshold and code-filename headers. The KaTeX displays that pan at 390 are the MathBlock follow-up.

## Material findings
1. [E] At 390 the page scrolls sideways and its tables are unreadable.
   - **Page overflow:** `scrollWidth` is 501 against 390, an overflow of 111 px. Two things push it:
     - the search-space lab's state strip prints the unbreakable `logistic{scaling=raw,penalty=1}` twice (right edge 494);
     - the lab's Reset button sits at 403.
   - **Tables:** every `am-table` (17 on the page) collapses at 390/32px into a stacked layout. Each value is set one letter per line, and the stage table alone is 18,176 px tall. `textclip` finds 57 header words clipped by `THEAD` (height 21 < 75). Evidence: `table-390-letter-per-line.png` here.
   - **Wider widths:** at 768 and 1280 the same 15–17 tables scroll sideways inside `am-table-scroll`. At 1280, for example, the fold table is 1657 wide in 745, the replay ledger 1660 in 692 and the bilevel table 1416 in 745.

   Fix: make the lab's recipe strip wrap, or drop it (see 6). Recompose each `am-table` as a narrow two-column key/value list, or reduce its columns, so that nothing scrolls at any width. Never break a word mid-letter.
2. [E] Drawing labels are far below 12 px at 390.
   - **Sizes (`minfont3`):**
     - EI panels 8.3–9.1 px (`b`, `max`, `−0.76`);
     - sampling bands 9.6;
     - halving plot 9.6–10.5;
     - mixture flow 9.6;
     - bilevel lanes 10.0;
     - architecture rectangle 10.0 (`4 rows in`);
     - provenance lanes 10.0;
     - evidence loop 11.3.
   - **768 is not the problem:** at 768 every drawing clears 12 px. The drawings simply shrink an 800-px viewBox into the 350-px column.

   Fix: recompose these drawings for the narrow column rather than scaling them.
3. [E] Strokes cross labels, and labels stack at reachable lab states (`labelcheck-fill`, 390 and 1280).
   - **Default state:**
     - the deployment scatter's `am-grid` line runs through `cap 5 ms` (and `cap 3 ms` / `cap 1 ms` after the presets);
     - the weight rectangle's `8 columns out` sits outside its SVG at 1280.
   - **Lab states:**
     - typing 0 in the latency field stacks B, C ✓, D and E on one point;
     - the infeasible-region rect strokes through `A ✓`;
     - the Budget-4 preset runs a grid line through `tie`;
     - an edited halving curve puts the axis through `D 0.02`;
     - an incumbent of 1 runs grid and axis through `point mass` and overlaps it with `max`;
     - x = −0.000001 prints `ō = −2.119 × 10⁻⁷` outside the mixture drawing.

   Fix: offset the cap label clear of the grid; give coincident scatter points a combined label; keep the step-chart, halving and EI labels in clear bands; let the mixture readout wrap.
4. [E] Raw notation is rendered as source.
   - **Bilevel figure:** `L_val` and `∂L_val/∂α` appear in all three lanes, and the caption prints `L_train = ½(w − α)², L_val = …`.
   - **Activation-code inset:** "With N_A = 3 recorded units, K_ij = N_A − d_H(c_i, c_j)".

   Fix: subscript these, as the body's KaTeX already does.
5. [C] Every lab is a bordered card with an h3 title and a header Reset button (`Investigation` in `AutomlShared.jsx`), followed by a preset wall.
   - **Preset buttons:** 6 in the grammar lab, 6 in EI, 5 in halving, 5 in replay, 8 in deployment and 5 in mixture. Each lab also has a "Use current values as comparison baseline" button.
   - **Frames:** `scan16` counts 6 `am-investigation` frames and 14 bordered `am-panel` frames.
   - **Callouts:** three bordered callouts with uppercase banners — WHAT THE OBJECTIVE IS…, BUDGET IS AN EVIDENCE POLICY, WHAT A PERFECT FINITE SCORE….
   - **Control counts:** far beyond the 1–3 the vocabulary allows. The grammar lab has 35 controls, EI 15 (7 numeric fields), halving 36 (27 editable cells), replay 41 and deployment 21 (11 fields).

   Fix: drop the card chrome, titles, banners and preset walls. Split each lab into one or two small figures, each with its one to three taught quantities directly beneath it.
6. [C] Controls sit many screens away from the drawing they change.
   - **At 390 (`scan16` lab geometry):**
     - grammar lab: 50,430 px tall, controls 27–9,907 px from its top, its only drawing at 45,519 (`ctrldiffg`: "Remove preprocessing raw" is 39,334 px from the drawing it changes);
     - replay lab: 41,726 px, controls to 19,692, chart at 20,183;
     - halving: controls to 11,662;
     - deployment: drawing at 9,016;
     - EI: Reset 7,200 px above the plot;
     - mixture: controls to 12,392.
   - **At 1280:** `ctrldiffg` still reports 10 controls over a screen (the grammar lab's at 2,930–6,394 px). Every lab's first drawing begins 2,300–7,400 px below its first control.
   - **Per control (`ctrlnear`, nearest drawing in the same lab, a lower bound):** 160 of 165 controls are more than one screen from any drawing at 390 (maximum 45,406 px), and 141 of 165 at 1280 (maximum 7,304 px).
   - **The grammar lab draws no tree:** its "editable grammar tree" is a form. The blueprint's "editable grammar tree with per-branch count expressions" is not drawn at all.

   Fix: put each drawing first and its few controls directly under it (see 5).
7. [B] Author, process and revision language reaches learners.
   - **Banned words attached to runs, outputs or data:**
     - "The **author** calculation used Python 3.12.14…" (§5);
     - "The **retained** run produced no fitting warnings";
     - "**retained** draft, inactive" (×3 in the grammar lab chips) and "The others are **retained** drafts";
     - "These two models are the only ones with a **recorded** inspection outcome";
     - "The **recorded** candidate table can be revealed…";
     - "no output is **recorded** for them here";
     - "Four **supplied** numeric image descriptors" (contract table) and "the **supplied** image-derived measurements";
     - "the **inspected** documentation does not establish…";
     - "As **inspected** in September 2026";
     - "treat it as a **historical** resource" / "For **historical** code, the NNI repository explicitly records…".
   - **Other process wording:** "Every score below was fitted natively and is immutable here"; "that boundary is checked by this lesson's own verifier rather than asserted"; "The replay owns no inspection outcome".

   Fix: describe the subject. For example: "The program ran with Python 3.12.14 …", "No fit printed a warning", "kept setting (not in use)", "the two fitted models", "four numeric image descriptors".
8. [B] Internal IDs and file names reach learners.
   - **Example file names:** `automl-neural-architecture-search-nas-example-01.txt`, `-02.sh`, `-05.sh`, `-06.py`, `-07.sh` and `-08.py` appear as code-block file names and again in the file index.
   - **Serialized recipes:** the grammar lab prints internal state such as `logistic{scaling=raw,penalty=1}` ("applied recipe", "draft recipe").
   - **Model keys in prose:** `mlp-tanh-8x8` and `neighbors-standard-k3` appear in prose and in the replay ledger beside the readable names the page uses elsewhere.

   Fix: name each example by its content (`search-space.txt`, `install.sh`, `banknote_flaml.py`, `banknote_keras_search.py`). Drop the recipe strip. Use the readable candidate names throughout.
9. [D] Practice answers are on the page or reachable in a lab.

   | Task | Where the answer already is |
   | --- | --- |
   | 5 | §5 prose "With three, neighbors-standard-k3 ties its score and wins…"; the "Try it first" check directly above, whose explanation answers the second half word for word; the replay lab's default budget 3 and its "Baseline: budget 2 → 3" preset |
   | 6 | The solution itself says "You can enter these three pairs directly in the deployment investigation". P=(3, .92), Q=(6, .96), R=(5, .91) and a 5 ms cap are all inside its ranges (latency 0.1–30 step .5, accuracy 0–1 step .01), and the lab prints frontier, dominance and the shipped choice. |
   | 7 | The EI lab reaches it exactly: incumbent 0.3, A μ .25 σ 0, B μ .3 σ .1 (ranges −1–2 and 0–1) prints 0.05 and 0.03989423. |
   | 8 | The mixture lab's "Null: add 5 to every active logit" setup is the solution's common-logit null, and the solution says so. |

   Practice 1 is partly reachable too, because the grammar lab can add the same depths, C values and width patterns.

   Fix: change the replay task to another budget and tie, or to a reordered sequence the lab cannot load. Give practice 6 and 7 operands outside the labs' ranges or a different structure (two caps, a non-Gaussian surrogate). Remove the "you can enter these directly" sentences.
10. [C] Green/sage is painted in the topic.
    - **Painted marks:** `line.am-flow` strokes rgb(142,185,165) — 23 lines in the evidence loop and other flows; `am-evidence` left borders rgb(79,106,93); the `am-route` border; the mint table-header text rgb(208,221,213) on 196 headers.
    - **Architecture figure:** its box fills are green-tinted.

    Fix: use the neutral/amber flow strokes and the section's declared hues.
11. [C] Tall text outlines stand in for drawings.
    - **Weight provenance:** three bordered panels of word boxes ("fresh init → train it → validate", "train supernet → pick subgraph → validate", "untrained → one batch → codes → score"), each followed by a sentence restating the boxes.
    - **Bilevel figure:** three bordered lane cards of value boxes.

    Neither shows a network, shared weights or a gradient path. See diagram gaps 4–5.

## Diagram and illustration gaps
1. **The conditional search space**, the lesson's basic object, is an ASCII tree inside a text code block (`…-example-01.txt`) and a form. Proposed drawing:
   - a real tree: root "choose one family", four branch nodes, setting nodes with their values as leaves;
   - inactive settings drawn absent rather than greyed;
   - each branch's product (2×2, 2, 1×2, 1×1×3) written at the branch and the sum 11 at the root;
   - placed before the grammar lab; the lab then edits this tree.
2. **Hyperband's brackets** are a table only. Proposed drawing:
   - three columns (s = 2, 1, 0), each a ladder of candidate dots at resource 1/3/9;
   - dots shrinking 9→3→1, 5→1 and 3;
   - restart work under each column, 27/24/27.
3. **Shape compatibility** (add, concatenate, project) is a table only. Proposed drawing:
   - B×8 and B×12 slabs drawn to scale;
   - "add" with the mismatched widths marked invalid;
   - "concatenate" producing a B×20 slab;
   - a 12×8 projection matrix feeding an add, with its 104 parameters.
4. **The NAS components and weight sharing** are a table and text lanes. Proposed drawing:
   - a small supernetwork: three nodes, each edge carrying three candidate operations;
   - two sampled subgraphs highlighted, sharing one edge's weights (same hue);
   - an independently trained subgraph beside it with its own weights.
   This is the field's canonical picture and replaces the provenance lanes.
5. **The DARTS cell**, the canonical figure for §7, is absent; the page has only one scalar edge. Proposed drawing:
   - a three-node cell with mixed edges whose thickness is the softmax weight;
   - the discretized cell after choosing operations, beside it;
   - the "retrain the discrete graph" step marked.
6. **The data roles and folds** are a table only. Proposed drawing:
   - one partition bar, 919 / 205 / 248 rows;
   - the 919 split into three fold bands of 314 / 300 / 305;
   - the reserved segment with no arrow — the same roles as the evidence loop.

## Minor findings
1. The grammar lab's question asks the learner to "record whether the number … will grow, shrink or stay", and the replay lab asks to "record two things at once: whether the best observed score will improve…". That is prediction wording, without a field. Rephrase it as an observation.
2. "Kurtosis (spelled 'curtosis' in the source)" and "We retain the original class labels 0 and 1". "Original" here refers to the data, not to a run, so this is minor; prefer "the dataset's class labels".
3. The evidence-loop figure's frame label "selection" is 11.3 px at 390.
4. The halving lab clamps work accounting to two `select` options. Both work, but the selected option's text is long ("training genuinely resumes from retained state"), and it repeats "retained".
5. Hyperband's "the budgets are approximate" is asserted rather than shown; the bracket drawing in gap 2 would show it.

## Verified clean
- No console errors at any width or lab state swept (`labelcheck-fill`: 75 + 60 + 201 + 37 + 90 + 60 states at 390).
- No literal `undefined`/`NaN`/`Infinity`/`null` in text or lab states.
- No letter/digit or letter/minus run-ons (`runon.py`; all hits are hyphenated identifiers such as `width-16`).
- No JSX comma-expression damage.
- All recomputed numbers agree with the page, programme output and practice solutions.
- The evidence-loop figure, the architecture shape path, the dot plot of fold accuracies and the EI density panels are real drawings and agree with their captions.

## Corrections

Author fix, 2026-12-02. The topic was rebuilt in the reading-flow style of the recently closed Classical ML topics (models: DBSCAN and bias–variance). Files changed: the topic entry, `AutomlShared.jsx`, `AutomlFigures.jsx`, `AutomlLabs.jsx`, `automl-labs.css` (each rewritten whole) and `public/learn-assets/automl-nas/ATTRIBUTION.txt`. `automl-models.js`, `automl-data.js` and `automl-examples.js` are unchanged; the programmes and their shown output are untouched. Evidence: build `dist-fix-automl` on port 7025, Edge persistent profile with `default_font_size` 32 (computed `html` 32px at 390, 768 and 1280); scripts and outputs in `scratchpad/fix-automl/` and `scratchpad/fix-automl/tools/`.

### Material findings
1. **Overflow and tables.** The recipe strip and the header Reset are gone. Every table (15 on the page) uses the topic `Table`: cells wrap, then each row becomes a labelled card when the table still does not fit; tables longer than 14 rows show a 12-row excerpt with a show-all button. Measured: document overflow 0 at 390, 768 and 1280; no sideways scroller in the topic other than KaTeX displays (shared MathBlock follow-up) and code blocks; `textclip` at 390 and 768 reports only the visually hidden lab titles of the shared wrapper.
2. **Label sizes.** Every drawing is laid out in CSS pixels at its measured width (`Canvas`), with labels at max(13, min(0.75 rem, width/24)) px; narrow layouts recompose (the evidence loop is a vertical flow, panel sets stack, long labels wrap or shorten). Smallest drawing label across all canvases: 12.0 px at 390/32 (the DARTS `out` node), otherwise 14.6 px; 17.3 px at 768; 13–24 px at 1280.
3. **Strokes, fills and stacked labels.** No gridlines cross a plot; axes and ticks sit outside the plot box; all labels have a dark halo. The deployment scatter has fixed points, so coincident labels cannot arise; a point label that would meet the cap line moves above its mark. The step chart, halving and EI drawings keep text in clear bands; the mixture readout is HTML. `labelcheck-fill.cjs` (strokes and fills over labels, overlaps, size, outside), extended to a grid of every select option × each slider at 0, ¼, ½, ¾ and 1, plus extremes, typed extremes and buttons: 0 issues at 390 (152 lab states), 768 (151) and 1280 (151), 89 SVGs, no console errors. `grammar-all.cjs` applies all five grammar edits in turn: 0 issues at 390 and 1280.
4. **Raw notation.** `L_val`, `∂L_val/∂α` and the bilevel caption are gone (the bilevel figure is now a plot with an HTML key and readout); `N_A` and `K_ij` render through KaTeX in prose. A rendered-text scan (`textscan.cjs`) finds no raw `_`, `^`, `{` or `}` outside KaTeX glyphs and code identifiers, and no literal undefined/NaN/null/Infinity. `find-jsx-comma-text.mjs` on the four changed `.jsx` files: clean.
5. **Card chrome and preset walls.** All six labs use the shared inline `Investigation` (title visually hidden) with a lead question in the prose before each. No frames, banners, h3 titles, presets, baseline buttons or callouts remain. Controls: grammar 3 (edit select, apply/undo, reset); EI 2 sliders + reset; halving slider + select + reset; replay 1 slider + reset; deployment 1 slider + reset; mixture 2 sliders + reset; each figure with a control has one select. Each reads drawing → controls → key → readout → table.
6. **Control distance.** `ctrldiffg.cjs` (diffs every drawing after operating each control): 27 controls; the largest distance to the drawing a control changes is 413 px at 390 and 314 px at 1280, none over a screen. Two typed twins (EI mean, replay budget) were reported unchanged by the tool's operation; `typed.cjs` confirms that typing into each changes its drawing and readout. `ctrlgap2.cjs`: drawing-to-controls gap 19 px (0.02 screen) for every lab and figure at 390 and 1280. The grammar lab now draws the tree it edits, and its edit select marks the setting it will change.
7. **Author and process wording.** Every listed item is removed or rephrased ("The program ran with Python 3.12.14 …", "No fit printed a warning", "keep", "byte-for-byte copy", "In September 2026 the FLAML documentation describes …", "do not adopt it as a maintained default", "the NNI repository states that it is archived", no verifier sentence). The rendered-text scan for record(ed), supplied, inspected, retain(ed), original, unchanged, preserved, witness, accepted, author, historical, earlier, new, fixture and verifier finds no hits in learner text. `ATTRIBUTION.txt` no longer says "unchanged", "original", "supplied" or "This lesson serves its own copy …".
8. **File names and IDs.** Code headers read `run-banknote-search.sh`, `banknote_search.py`, `banknote_search-output.txt`, `run-banknote-flaml.sh`, `banknote_flaml.py`, `run-banknote-keras-search.sh` and `banknote_keras_search.py`; the ASCII grammar block is replaced by the drawn tree. No serialized recipe is shown, and prose and drawings use readable candidate names ("neighbors, k 3", "network (16)"). The programme's own output still prints its model keys; the programme is not edited.
9. **Practice leaks.** Practice 1 uses four C values × three preprocessing options, three tree depths and five folds (21 configurations, 105 fits); the grammar lab cannot reach a three-option preprocessing branch. Practice 5 is a reordered sequence the replay lab cannot load (its only control is the budget) and asks when a tie leaves the recommendation unchanged. Practice 6 has four models and two caps (latency and memory); the deployment lab has fixed points and no memory. Practice 7 compares a two-point surrogate with a Gaussian at b − μ = +0.03 (EI 0.05 against 0.038434, probability of improvement 0.5 against 0.7257); the EI lab fixes A and C and keeps B's mean at or above the incumbent. Practice 8 no longer refers to a lab null, and the "Try it first" checkpoint became prose. `textscan.cjs` checks the practice setups and answers against the body, SVG text and drawing descriptions; its only hit, 0.17, is part of a DARTS weight (0.173), not the practice operand.
10. **Colour.** No green or sage remains: flows are blue/cyan/violet/peach/amber per a declared key beside each drawing, table headers are neutral, and the route note is the shared opening note.
11. **Text outlines.** The provenance lanes and bilevel lane cards are replaced by drawings: the supernetwork and the bilevel loss plot with its three tangent slopes.

### Diagram gaps
1. **Conditional search space:** a real tree (root "choose one family" with the sum, four branch nodes with their products, settings with value leaves, inactive settings absent); the grammar lab edits it.
2. **Hyperband brackets:** three columns s = 2, 1, 0 with candidate clusters at 1/3/9 units (9→3→1, 5→1, 3) and work 27/24/27 beneath; the prose explains the floor rounding that makes the budgets approximate (minor 5).
3. **Shape compatibility:** three panels drawn to scale: entrywise add with the four unpartnered columns marked, concatenation to B × 20, and a 12 × 8 projection grid (104 parameters) feeding an add.
4. **Weight sharing:** a three-node supernetwork with three operations per edge, subgraphs A and B sharing the amber W₀₁, and A trained alone with its own W₀₁.
5. **DARTS cell:** a two-input, two-node cell whose mixed edges are three lines with width set by the (constructed) softmax weight, and the discretized cell (two strongest non-zero inputs per node; c₀ → n₂ removed) marked "retrain this cell from fresh weights"; a table gives the weights.
6. **Data roles and folds:** a partition bar 919/205/248 in the evidence loop's colours, the development segment enlarged into folds of 314/300/305, and the reserved segment with no arrow.

Also drawn: the architecture as units and weights with the bias unit, the two sampling rules as proportional bands, and the activation codes with agreement marks and K.

### Minor findings
1. The prediction-style lab questions are gone; each lead question asks what to observe.
2. "curtosis" is kept (it is the source spelling); the text now says "We keep the dataset's class labels 0 and 1".
3. The evidence-loop frame label is 14.6 px at 390.
4. The halving select reads "restart" / "resume" under "Each rung's training"; `selects.cjs` finds no clipped option at 390, 768 or 1280 (26 options).
5. Shown by the bracket drawing and its walkthrough (gap 2).

### Checks and limits
- Model verifier: a copy of `scripts/verify-automl-models.mjs` with its evidence path redirected to the scratchpad passes (384 grouped checks); the receipt in `docs/teaching/evidence/` was not overwritten.
- Not updated (outside this topic's files): `scripts/verify-automl-browser.cjs` still asserts the old card-and-preset layout and will fail until it is rewritten for the inline labs.
- Shared follow-ups left alone: MathBlock panning at 390 (several KaTeX displays), NeuralTable, the LessonTable threshold and code-filename headers.

## Closure

Closure review, 2026-12-02, independent of the fixer. Verdict: **not closed — one material item (two sentences), two minor items.** Everything else in the Corrections section holds up when checked directly.

Evidence: http://localhost:4794/learn/topic/automl-neural-architecture-search-nas (dist-review42; the build started at 06:01:20, and the topic's sources date from 05:06–05:48 the same day). The Edge persistent profile has `default_font_size` 32, and computed `html` is 32px at 390, 768 and 1280. Scripts and outputs are in `scratchpad/closure/automl/`:
- `probe.cjs` → `probe-{390,768,1280}.{json,out}`, `text-*.txt`, `svgtext-*.txt` and `shots390/` (every drawing at 390, looked at one by one);
- `labelcheck-fill.cjs` → `lcf-*.out` and `labelcheck-*.json`. This is the fixer's sweep pointed at 4794: every select option × each slider at 0, ¼, ½, ¾ and 1, extremes, typed extremes and buttons;
- `interact.cjs` → `interact-{390,1280}.{json,out}`: per-control distance, typed twins, the mistakes-table excerpt and the DARTS label sizes;
- `calc.py` and `ei.py`, run with Python -B.

### What I checked
- **Overflow and tables.**
  - Document width equals the viewport at 390, 768 and 1280, with every practice `details` open too.
  - The only sideways scrollers are KaTeX displays and `pre` code blocks (shared follow-ups).
  - All 15 tables fit: cards at 390, and a mix of tables and cards at 768/1280, with `scrollWidth` equal to `clientWidth` everywhere.
  - Out-of-fold mistakes table, every option: tree depth 2 shows "Showing 12 of 87 rows. Show all 87". Opened, it holds 87 cards, still 350/350 wide at 390, and the document stays 390 wide; it closes back to 12. The other long options behave the same way (21, 15, 33, 23 and 35 rows).
- **Label size at 390/32px.** The smallest label is the DARTS `out` node at exactly 12.000 px (in both cell drawings), which meets the bar; every other label is 14.58 px. At 768 the smallest is 23 px; at 1280, 25.3 px.
- **Strokes, fills, overlaps, labels outside their drawing and literals.** `labelcheck-fill` reports 0 issues at 390, 768 and 1280: 89 SVGs at default, plus 157 lab states at 390 and 156 at each of 768 and 1280. It found no console errors and no literal undefined, NaN, null or Infinity. Looking at the 23 drawings at 390 confirmed it: no line runs through a label, and nothing green or olive is painted. The cyan is #7cc4d0.
- **Control distance (figure-local, per control).** 27 controls. The largest distance from a control to the drawing it changes is 413 px at 390 and 260 px at 1280, so none is more than a screen away.
  - The grammar Reset registered as "no change" only because my preparation step had left the tree at its default. The sweep's `btn:Reset` states and the code (`setApplied([])`) confirm that it works.
- **Typed twins.** Typing into the number fields redraws both the SVG and the readout every time:
  - EI mean 0.5, 0.55 and 0.4;
  - replay budget 5, 11 and 1;
  - EI deviation, latency cap, identity logit and input x at both ends.

  Out-of-range input shows "Keep it from …" and leaves the last valid drawing in place.
- **Practice leaks against every reachable lab state (review item 15).**
  - **Practice 1:** the grammar lab's five edits allow at most 2 preprocessing × 3 C values for logistic regression, so it cannot reach 4 × 3 with three preprocessing options. The body never states 21 or 105.
  - **Practice 5:** the replay order is fixed at k9, mlp8x8, k3, mlp16, … and only its prefix length can change. The lab and §5 show the tie that *moves* the recommendation (network (8, 8) → neighbors, k 3), which is the taught example. The practice's new case, a tie that leaves the recommendation where it is (network (8) after neighbors), cannot be reached: network (8) is revealed ninth, below a best of 1. No body text states it.
  - **Practice 6:** the lab's points are fixed at A(2, .90), B(4, .94), C(8, .96), D(5, .93) and E(3, .89), and it has no memory axis. P, Q, R and S, the 64 MB limit and "P ships" appear nowhere in the body.
  - **Practice 7:** B's mean is limited to 0.40–0.55 with b = 0.4, so z ≤ 0 and no state gives a probability of improvement of 0.7257 or the two-point surrogate. One coincidence: the lab's fixed A always prints "EI 0.0500" (0.050040). That is a Gaussian at a different incumbent, not U's 0.05, so I do not count it as a leak.
  - **Practice 8:** the lab's operations are zero, identity and negation with target 1, and only the identity logit and x move, so it cannot produce outputs 3 and −1 with equal logits. Common-logit invariance is not stated in the body.
  - **Practices 3 and 9:** the halving lab uses nine candidates at 1/3/9, so practice 3's four candidates at 1/2/4 cannot be loaded. Practice 9's −0.38 and −1.5 are absent from the body.
- **Solutions.** I opened all ten and recomputed them:
  - 21 configurations and 105 fits;
  - work 12 and 8;
  - 36 + 21 + 4 = 61;
  - the practice 5 sequence;
  - frontier P, Q, R and P ships;
  - 0.05 / 0.038433637 / Φ(0.6) = 0.725747;
  - mixture 1, 0.5 and gradients ±1;
  - derivatives 0, 0.1, 0.2, −0.38 and −1.5.
- **New numbers.**
  - DARTS softmax weights match the page's table: 0.550/0.247/0.202, 0.252/0.561/0.187, 0.281/0.255/0.464, 0.635/0.191/0.173 and 0.255/0.514/0.231. The discretization keeps c₀→n₁ convolution, c₁→n₁ skip, c₁→n₂ convolution and n₁→n₂ skip, and removes c₀→n₂.
  - Hyperband brackets 9/3/1, 5/1 and 3, with work 27/24/27 = 78.
  - Frontier A, B, C, with D dominated by B and E by A. Shipped model by cap: none below 2, A at 2, B from 4 to 7.5, C from 8.
- **Text.**
  - Banned words: the only hit is "projected B × 8", a mathematical projection, which is fine.
  - No `example-NN` names or serialized recipes.
  - No raw `_`, `^` or `{…}` outside code.
  - `find-jsx-comma-text.mjs` is clean on the topic and the three Automl `.jsx` files.
- **Programme output.** `git status` shows `automl-examples.js`, `automl-data.js` and `automl-models.js` unmodified, so the shown output is the earlier verbatim run.
- **`scripts/verify-automl-browser.cjs`.** It still asserts the old layout. This is a known shared follow-up, not a topic defect.

### Remaining items
1. **Material: "left/right" wording for stacked panels (review item 16).** The DARTS pair and the three supernetwork panels are stacked at every width (each panel is the full column: 350 px at 390, 691 at 768, 760 at 1280).
   - The topic prose at line 320 says "The discrete cell **on the right** is a different network …".
   - Line 340 says "The supernetwork **on the left** offers three operations …".

   Both point the reader to the wrong place at every width. Fix: refer to each panel by its heading ("The discrete cell in panel 2, 'Discretize, then retrain…'", "The supernetwork, the first panel, offers …").
2. **Minor: the programme output's model keys.** `mlp-tanh-16`, `neighbors-standard-k3`, `declared_baseline` and similar names stay in the output. That is acceptable: the output must be verbatim, and the keys are built in plain view by the programme just above (`name = "mlp-tanh-" + "x".join(...)`), so they are programme values, not internal IDs. But nothing tells the reader how they map to the names the drawings use. Fix: add one sentence after the output, for example "The program names each candidate family-preprocessing-setting: `mlp-tanh-8x8` is the network with two hidden layers of 8, network (8, 8) in the drawings, and `logistic-standard-c1` is logistic, scaled, C 1."
3. **Minor: a third set of candidate names.** The out-of-fold select uses short forms ("logistic std .1", "net 8, 8", "tree 2"), while the dot plot uses "logistic, scaled, C 0.1" and "network (8, 8)", and the grammar tree says "standard". Fix: use the same readable names in the select (`AutomlFigures.jsx` lines 461–462). A select can carry the full names without clipping.

### Coordinator follow-up (2026-12-02)

Closure items resolved by the coordinator:

1. Material, stacked-panel wording: "The discrete cell on the right" now reads "The discrete cell in the second panel"; "The supernetwork on the left" now reads "The supernetwork in the first panel"; the same paragraph's "The rightmost drawing is A trained on its own" now reads "The third panel is A trained on its own". A search of the topic and its components finds no remaining left/right/rightmost wording.
2. Minor, programme keys: a sentence after the banknote programme maps the output keys (`logistic-standard-c0.1`, `tree-depth2`, `neighbors-standard-k3`, `mlp-tanh-8x8`, `declared_baseline`) to the spelled-out names; `declared_baseline` is index 3 in the programme, scaled logistic regression with C = 1. The programme and its output are unchanged.
3. Minor, third naming set: the out-of-fold select now uses `candidateNames`, the same names as the dot plot; the separate `optionNames` list is removed.

`find-jsx-comma-text` is clean on both changed files. Rebuilt as dist-review43 for a select-width and figure-reader check.

Select-width recheck: with the longer shared names, "logistic, scaled, C 0.1" and "logistic, scaled, C 1" clipped the out-of-fold select at 390 with a 32 px default font (317 and 290 px of text in 274 px). `automl-labs.css` now sets lab selects to .875em (and slightly narrower side padding) below 30em, so the text still scales with the reader's font. On dist-review45 (built 06:25), all 26 options fit at 390, 768 and 1280; figure-reader reports 0 overflow, 0 empty drawings and no console errors at 1280, 390 and 768 with a real 32 px font. The only "run-on" the select tool reports is `tree-depth2`, the programme's own key, shown in code type.
