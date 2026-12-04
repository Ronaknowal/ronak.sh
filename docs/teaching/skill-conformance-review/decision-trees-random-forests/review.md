# Decision Trees & Random Forests — skill-conformance review

Reviewed: 2026-11-28, source as of commit 3f426dcd plus working tree. Lesson files unmodified in the working tree:
- `src/learn/data/topics/decision-trees-random-forests.jsx`;
- `DecisionTreeFlowLabs.jsx`, `DecisionTreeFlowDrawings.jsx`, `DecisionTreeFlowExtensions.jsx`, `DecisionTreeFlowStudy.jsx` and `decision-tree-flow.css`;
- `decision-tree-models.js` and `decision-tree-examples.js`;
- `public/learn-assets/decision-trees/*`.

Reviewer: independent.
Verdict: material improvements

This is the most thoroughly illustrated of the four lessons, with 44 drawings and labs. Each core mechanism gets a real picture before its walkthrough:
- the saved tree with row IDs, and fit versus route;
- regions in the plane;
- Gini as ordered pairs and entropy as weighted surprise;
- the prefix-count scan;
- XOR;
- the threshold transform;
- regression leaves with residuals;
- the pruning cost lines and weakest-link operands;
- bootstrap draws with multiplicity;
- per-node feature sampling;
- OOB masks;
- probability versus vote;
- the covariance floor;
- MDI credit flow, permutation donor wires, proximity one-hot slots, leaf weights and honesty.

Correctness is excellent throughout. The examples include:
- Gini = vector Brier, and entropy = log loss;
- C4.5 gain-ratio eligibility, with operands recomputed;
- the bootstrap omission probability (7/8)⁸;
- the conditional-variance formula;
- Breiman's margin bound stated with its conditions;
- missing-direction versus surrogate;
- an honest WDBC held-out protocol;
- careful statements of the scikit-learn API.

All 10 standalone programmes and all 5 executed asset programmes reproduce their printed or quoted numbers.

The weaknesses are presentation and practice, not substance:
- **Drawings pan sideways at every width.** `TreeDrawing` sizes every SVG in rem, so with a 32 px default font 25 drawings, including the opening tree, scroll sideways even at 1280 px, and all 44 do at 390 px.
- **Three exercises are answered by the body or a lab.**
- **Two drawings have overlapping or crossed labels.**
- **Authoring language reaches learners in about ten places.**

Evidence: rendered page at http://localhost:4799/learn/topic/decision-trees-random-forests.
- **Captures** (`scratchpad/review/a4/capture.cjs`, Edge persistent profile with `default_font_size` 32; computed `html` 32px at 1280×900, 390×844 and 768×1024): 44 SVG drawings, about 95 screenshots per width. Text dump with disclosures open: `scratchpad/review/dt/cap/text.txt`. No console errors, no literal undefined/null/NaN/Infinity, and no page-level overflow at any width.
- **Lab sweep** (`scratchpad/review/lightsweep.cjs ".tree-lesson .flow-lab" 390`): 11 labs and 136 states, covering every select option, every range at both ends, and every action button. Results: no console errors and no literal values. The only issue is the sideways-scrolling drawing surface (finding 1). Results are in `scratchpad/review/dt/sweep/sweep-390.json`.
- **Narrow bar** (`minfont3.cjs`, 390): every drawing label stays at 28–32 px, because drawings do not shrink. They pan instead (finding 1).
- **Figure close-ups** (`scratchpad/review/figshot.cjs`, 1280): `tree-proper-losses`, `tree-regression-staircase`, `tree-fit-versus-route`.
- **Code** (CPython 3.12.8, scikit-learn 1.7.2, NumPy 2.4.4; the page states 1.9.1/2.3.5): all 10 `decisionTreeExamples` match their recorded output exactly. `tree-criteria.py`, `regression-tree.py`, `cost-complexity-pruning.py`, `decision-tree-wdbc-experiment.py` and `forest-weight-contracts.py` print every number the prose quotes:
  - 0.1875/0.375;
  - 0.811278/0.562335;
  - gain/ratio 0.051899/0.181214 and 0.118709, with mean 0.085304;
  - forest [1.625, 2.541667, 4.275, 4.875];
  - α [0, 0.1171875];
  - WDBC losses .264328/1.987550/.131671/.149168, test .964912/.104409 and [[71,1],[3,39]];
  - weights 2.5 and 19/6;
  - monotonic [0, .5, .5, 1, 1].
- **Recomputed by hand:**
  - exercise 1 (16/75);
  - exercise 6 (30625/65536 ≈ 0.4673);
  - exercise 9 (1.3);
  - exercise 10 (0.075; SSE extension α=1);
  - exercise 12's extension (29/6);
  - MDI (41/96 and 1/24, i.e. 41/45 and 4/45);
  - (7/8)⁸ = 0.3436 with 5.25 distinct rows;
  - variance 0.335 and 0.3035.
- **JSX:** `find-jsx-comma-text.mjs` on the topic and its five component files is clean.
- **Shared items:** shared fixed 12 px code blocks that scroll and the LessonTable stacking are not counted. `MathBlock` regions also scroll at 390 px (5 of them); see minor 4.

## Material findings
1. [E] Drawings scroll sideways at every width, including the opening anatomy figure at desktop width (`opening-tree-pans-sideways-1280-32px.png`).
   - **Cause.** `TreeDrawing` (`DecisionTreeFlowDrawings.jsx:48–69`) sets each SVG's CSS width to `width / 16` rem. With the reader's 32 px default font, a 638-unit drawing becomes 1276 px wide.
   - **Extent.** At 1280×900, 25 of 44 drawing surfaces scroll inside the 760 px column, from 776 to 2116 px wide. At 768 px it is 25; at 390 px all 44 do (`capture.cjs` scroller counts). Each shows "Scroll sideways to follow the complete drawing →".
   - **Consequences.** The first tree figure opens with its root question and right leaf cut off at the right edge. The pruning-path and weakest-link trees (2116 px) need nearly three screen-widths of panning. The permutation donor-wire lab (1616 px) cannot show source and destination rows at once.
   - **Rules broken.** This contradicts "recompose wide multi-panel figures into stacked panels at narrow widths rather than scrolling them" (`visuals-and-labs.md`) and the module vocabulary's "recompose the figure and labels rather than shrinking an entire SVG". Here the figures neither shrink nor recompose.

   Fix:
   - Cap each drawing at the column width (`max-width: 100%`) and choose its text size so labels stay at 12 px or more at 390.
   - For the wide trees (`TreeTrainingFigure`, pruning, weakest-link, bootstrap, permutation, MDI), lay out by measured column width: the tree as vertical levels with leaves wrapping into rows, and the permutation wires as one row per ID with the original and changed cells stacked.
   - Keep panning only where an exact wide table is the point, and record those drawings.
2. [D] Three exercises are answered by the body or a reachable lab (failure mode 16).
   - **Exercise 2** ("For an 80/20 binary node, compute Gini impurity, entropy in bits and majority-class training error"). §3 prints all three: "At p=0.8 that error is 0.2 but Gini is 0.32" (`:81`) and "At an 80/20 split it is about 0.721928 bits, whereas Gini is 0.32" (`:85`). It also prints the conclusion: "Comparing their numeric sizes does not tell which criterion is better".
   - **Exercise 4** ("A depth limit of two is sufficient to represent XOR. Why might a greedy builder still return one leaf?"). §4 (`:108`) gives the answer verbatim: zero immediate gain at the root, pure second-level leaves, "the positive-gain-only policy never reaches them". `XorTreeLab` shows both policies.
   - **Exercise 8** ("0.40, 0.40 and 0.95 … mean-probability versus hard majority"). Same structure as the §7/§9 example (.49, .49, .99). `ForestAveragingLab`'s three sliders (0–1, step .01) reach 0.40/0.40/0.95 exactly, and the readout then prints the mean (≈0.583) "chooses class 1" and "Hard votes have 1 positives and choose class 0".

   Fix:
   - **Exercise 2:** use a three-class node (e.g. 0.5/0.3/0.2) and ask for the same three quantities.
   - **Exercise 4:** change to a three-input parity or an "x₁ XOR x₂ with a noise feature" case where the learner must compute the root gains.
   - **Exercise 8:** use five trees with probabilities outside the lab's three-member shape (e.g. .45, .45, .45, .9, .95), and ask when the two rules disagree.
3. [E] Labels collide with other labels and strokes in three drawings.
   - **`EntropyLossDrawing`** (`DecisionTreeFlowDrawings.jsx:171–182`; `entropy-drawing-label-overlap-1280-32px.png`). "contribution 0.311" (y = 135) sits directly on "class 1: frequency 0.25" (y = 153); the glyph boxes touch, and `capture.cjs` reports a text–text overlap at all three widths.
   - **`RegressionLeafDrawing`** (`:400–418`; `regression-leaf-mean-label-crossed-1280-32px.png`). The dashed residual from the point at x=1 runs through the "1" of "mean 1.5", and the amber split line runs just beside it.
   - **`TreeTrainingFigure`** (`opening-tree-pans-sideways-1280-32px.png`). The vertical edge leaving each internal node passes through its row-ID line ("A B C│D E G", "A B C D│E …"). The leaf distributions "[0,1]: [0.667, 0.333]" also sit on their boxes' lower borders.

   In addition, the `tree-mean-median-objectives` caption label "Each horizontal segment is a target deviation" (`DecisionTreeFlowExtensions.jsx:138`) extends beyond its SVG at all widths.

   Fix:
   - **Entropy drawing:** space each class block by about 140 units instead of 118, or put "contribution" on the same line as the −log₂ value.
   - **Regression drawing:** move "mean 1.5" left of x(0) (or below the segment) and "mean 4.5" right of the last residual.
   - **Opening tree:** draw row IDs beside the node instead of under it, or break the edge around the label, and enlarge leaf boxes to fit three lines.
   - **Objectives caption:** move the long label into the HTML caption.
4. [B] Authoring and process language reaches learners (failure mode 12):
   - "Its historical synthetic study is removed from import time. The unchanged complete tree-and-forest study still appears in section 7." (`:160`)
   - "Save the following exact extracted BinaryTree definition" (`:160`)
   - "The new bottom-up program implements that path" (`:159`)
   - "The new engine supports …" (`:142`)
   - "Its changed midpoint policy and seeded implementation explain why old manually copied outputs should not be reused." (`:178`)
   - "The retained 400-row two-moons construction" (`:178`)
   - "the actual retained library example" (`:236`)
   - "The new weights program fits …" (`:248`)
   - "modify the new pruning program" (exercise 10)
   - "fit the new scratch regressor" (exercise 11)

   These describe the revision history rather than the subject. Fix: name programmes by what they do ("the pruning program", "the regression-tree program", "the two-moons example"), and delete the import-time/history sentences.

## Diagram and illustration gaps
None material. Every core concept in the blueprint has a drawing or lab at its point of use. Nice-to-have additions:
1. **Forest assembly overview** (§7, before `BootstrapDrawDrawing`): one drawing of the whole pipeline. The original 8 rows feed B bootstrap samples, each fitting a tree with per-node feature sampling; a query is then routed through each tree to its leaf vector, and the vectors are averaged. The parts are drawn separately across §§7–9, but the composition (failure mode 3's "place in the system") is assembled only in prose.
2. **Missing-value routing at prediction time** (§10): `MissingCandidateDrawing` shows the training-time choice. A small route drawing would show a query with a missing x₁ following the stored "missing → right" arrow, next to the documented fallback (larger child when no missing values were seen during training).

## Minor findings
1. [E] Raw notation in prose: "C_FN" and "C_FP" (`:220`, four times) and "2^(r−1)−1" (`:239`). Fix: write C<sub>FN</sub>, C<sub>FP</sub> and 2<sup>r−1</sup>−1.
2. [D] Exercise 3's principle ("A parent with enough total rows can still have an illegal one-row child", `:96`) is stated in §3. The numbers differ, so it is transfer, but weak.
3. [D] Code environment: the page states scikit-learn 1.9.1 and NumPy 2.3.5. Every output also reproduces exactly under scikit-learn 1.7.2 and NumPy 2.4.4, so nothing is wrong, but the stated versions were not re-run here.
4. [E] Five `MathBlock` regions (`tree-math`, the Gini, entropy, Δ, ΔMSE and R(T) formulas) scroll sideways at 390 px (416–669 px in a 350 px column). The aligned R(T) block could break into two lines; the Gini line could put G<sub>binary</sub> on its own line.
5. [C] `RegressionLeafDrawing` uses an x-axis from −10 to 20, so the six training points (x = 0…5) and their residuals occupy about a sixth of the width, and the residuals are hard to see. Consider a broken axis or an inset at 0–5. The extrapolation query can still sit at 20.

## Verified clean
- The colour vocabulary is declared and kept: cyan query diamond and input, amber learned question/parameter, violet computed leaf answer, white target/row IDs. No green or olive, and no card frames: `FlowLab` sits in the reading flow with controls under each drawing.
- Every lab shows its result immediately, has one to three controls under the drawing, and has a live readout sentence. No prediction gates.
- Equality-goes-yes, tie-breaking (class 0; lower index), the [0,1] class order and the minimum-leaf versus minimum-split distinction are consistent across prose, drawings, labs and programmes.
- OOB, honesty, MDI versus permutation importance, the margin bound and the GRF connection are stated with their assumptions. No benchmark claims beyond the executed runs.
- All drawing labels are at least 28 px at 390 px; no SVG text is below the narrow bar.
- The WDBC study states its provenance (UCI DOI, CC BY 4.0), the label remap, the split seeds and a single test evaluation.

## Corrections

Author fix, 2026-11-28, against this record.

Files changed:
- the topic entry;
- `DecisionTreeFlowDrawings.jsx`, `DecisionTreeFlowExtensions.jsx` and `DecisionTreeFlowLabs.jsx`;
- `decision-tree-flow.css`;
- `public/learn-assets/decision-trees/decision-tree-wdbc-models.json`.

Evidence is in this folder: `browser-check.json`, `leak-check.py` and three screenshots. All of it comes from a production build of the current source served on a private port. Browser checks used Edge with a persistent profile whose default font size is 32 px (computed `html` 32 px) at 390×844, 768×1024 and 1280×900.

### Material findings

1. **Drawings pan sideways — fixed.**
   - **Cause removed.** `TreeDrawing` now sizes each SVG at `width: 100%`, with `max-width` equal to its natural rem width. The panning surface and its "Scroll sideways" cue are gone.
   - **Fixed drawings** are composed within 420 viewBox units, so their 16-unit labels stay at 13 CSS px or larger in the 350 px column at 390/32.
   - **Trees.** `BranchingTreeDrawing` covers the opening anatomy, partition, growth, XOR, forest-member and pruning-result trees; `WeakestLinkDrawing` covers the weakest-link tree. Both use a new `useTreeBudget` hook that measures the column, as `TreeLabs.jsx` does. They choose between two layouts:
     - a levels layout when every leaf fits across the column at 13 px or more;
     - otherwise an outline layout: one node per row, each child indented under its question and headed "yes (≤)" or "no (>)".
   - **Recomposed for narrow columns:**
     - bootstrap draws: 50-unit pitch with numbered draw slots;
     - OOB mask: one row per member feeding a Σ bus, valid for 1–12 members;
     - permutation donor wires: an upper donor panel and a lower frozen-rule panel;
     - MDI: stacked node boxes wired to feature bins;
     - protocol: a vertical chain;
     - axis/oblique/categorical families: stacked panels; the prose now says "the axis-questions plane", not "the left plane";
     - honesty, category encoding, surrogate, missing-candidate, monotonic, Brier, per-node features and proximity: narrowed.
   - **Result.** At every width, 0 of 46 drawing surfaces scroll, the page does not overflow and there are no console errors. The smallest drawing label is 13.3 px at 390, 16.6 px at 768 and 18.2 px at 1280.
   - **Lab sweep.** Covered every select option, the depth × minimum combinations, each range at about 13 points including both ends, and reset.
     - On the final build: the 11 drawing labs, 206 states per width.
     - The lazily loaded WDBC lab was swept on the preceding build (all 114 test rows, 4 models and every member index: 121 states per width). Its code is unchanged since.
     - No state had a stroke through a label, overlapping text, text outside its SVG, a literal undefined/null/NaN/Infinity, or page overflow. The smallest label across states is 13.3 px at 390.
   - **Screenshots:** `fix-opening-tree-390-32px.png` (outline layout) and `fix-opening-tree-1280-32px.png` (levels layout).
2. **Practice leaks — fixed with new numbers and new setups.**
   - **Exercise 2.** Now a three-class node with frequencies 0.5/0.3/0.2: Gini 0.62, entropy ≈1.485475 bits, error 0.5. It adds a new step: each value as a fraction of its three-class maximum (0.93, ≈0.937231 and 0.75). It no longer restates the body's "numeric sizes do not rank criteria".
   - **Exercise 4.** Now "a noise flag steals the root": eight rows of x₁ XOR x₂ plus a recording flag x₃.
     - Root gains are 0, 0 and 0.125, so the greedy builder picks x₃. Its depth-two tree fits 6/8, while asking x₁ then x₂ fits 8/8.
     - Checked with scikit-learn 1.7.2 `DecisionTreeClassifier(max_depth=2)` for random_state 0–4: 6/8 and x₃ at the root every time.
   - **Exercise 8.** Now five trees 0.45, 0.45, 0.45, 0.90 and 0.95. The mean 0.64 gives class 1; 2/5 votes give class 0. The learner also finds where the rules disagree: a fifth probability in (0.25, 1]. `ForestAveragingLab` has three sliders, so no reachable state reproduces a five-member task.
   - **Check script.** `leak-check.py` runs on the rendered body text before section 13 and passes. Digit coincidences are allowlisted with their unrelated contexts: 6/8 is a child weight and a growth-lab count; 1/24 = 0.041667 is MDI's x₂ credit.
3. **Label collisions — fixed.**
   - **Entropy drawing:** class blocks are 140 units apart.
   - **Regression drawing:** "mean 1.5" sits below its segment, clear of the residuals; "mean 4.5" sits beyond the last point in the compressed tail (`fix-regression-390-32px.png`).
   - **Opening tree:** row IDs and leaf distributions are inside enlarged boxes, and no edge crosses them.
   - **Objectives drawing:** the long "Each horizontal segment…" label moved into the HTML caption.
   - **Also found by the stroke test:** a wire crossed "child sum" in the split-operand drawing, so the label moved; the Brier "y=0" labels moved beside their dots.
4. **Authoring and history language — fixed.**
   - "the new bottom-up program" → "the bottom-up pruning program"; "The new engine" → "This regression engine"; "The new weights program" → "The weights program".
   - The extracted-BinaryTree, import-time and "unchanged complete study" sentences now say what the module is for, and its programme title is renamed.
   - The "changed midpoint policy… old manually copied outputs" sentence is now a reproducibility note. "retained" is removed in both places.
   - Exercises 10 and 11 now name "the pruning program" and "the scratch regression-tree program's regressor". "original standalone examples" becomes "standalone examples".
   - Two source notes no longer describe review steps ("Creator/title were verified… playback/transcript was not reviewed" and "were read").
5. **Version mismatch — fixed.**
   - The page, the pip line and the scikit-learn source note now state Python 3.12.8, NumPy 2.4.4 and scikit-learn 1.7.2, the environment actually run.
   - All 10 standalone examples reproduce their recorded output exactly. The four asset programmes print every quoted number.
   - `decision-tree-wdbc-experiment.py` was re-run and its JSON export replaced the saved one. Splits, models, reports and test probabilities are identical; the test log loss differs only in the 17th significant digit; the environment field now records 1.7.2.

### Minor findings

1. **Raw notation — fixed:** C<sub>FN</sub>, C<sub>FP</sub> and 2<sup>r−1</sup>−1.
2. **Exercise 3 — replaced.** It now uses a ten-row sorted label sequence whose largest gain (0.18) falls on an illegal two-row cut. The learner must find the best legal cut: seven rows, gain 24/175≈0.137143. Parameter names render as code.
3. **Stated versions — fixed** under material finding 5.
4. **MathBlocks — fixed.** No `.tree-math` region scrolls at 390, 768 or 1280.
   - Gini and Δ are aligned on two lines, and ΔMSE on three.
   - The entropy block drops its 0 log 0 convention, which the prose already states.
   - The R(T) sum is indexed by ℓ, which the prose names.
   - Display math is 1em instead of 1.21em at widths up to 30em.
5. **Regression axis — fixed.** The axis is broken: −10…0 and 5…20 are compressed, so the six training inputs 0–5 spread out. Break marks are drawn and the caption explains them. The slider range is unchanged.

### Optional diagram additions — both added

1. **`ForestAssemblyDrawing`** sits in §7 before the bootstrap drawing, with a lead question. It shows rows → draws → tree 1 … tree B, the query read by every saved tree, the leaf vectors, then Σ/B to the forest vector and class.
2. **`MissingRouteDrawing`** sits in §10 after the missing-candidate drawing, with a lead question and a walkthrough sentence.
   - Upper panel: the stored "missing → right" route gives p(1)=1.
   - Lower panel: x=[0,1,2,6] has no missing training values, so a missing query goes to the 3-row child and gets p(1)=0.
   - Both routes were executed in scikit-learn 1.7.2 (threshold 4.0, node sizes [4,3,1], predict_proba(NaN)=[1,0]).

### Shared-wrapper lead sentences and other checks

- Every lab now has a lead question in the prose just before it. New leads: pruning, averaging, variance, permutation and WDBC; the other labs already had one.
- `.tree-lesson p` and the select labels use `overflow-wrap: break-word` instead of `anywhere`.
- `node scripts/find-jsx-comma-text.mjs` is clean on all four changed .jsx files.

### Not changed

- `scripts/verify-decision-tree-flow-source.mjs` was not run. It reads a historical baseline folder that no longer exists, and it is outside this topic's files.
- The page still uses the shared fixed-size code blocks, which this record did not count.

## Closure

Checked 2026-11-28 by the original independent reviewer against http://localhost:4804 (dist-review5). The build's `index.html` is dated 04:24; the changed lesson sources are dated 03:59–04:17. The computed `html` font size is 32px at 1280, 390 and 768 (Edge persistent profile, `default_font_size` 32). I judged the drawings against the Classical ML visual vocabulary.

Verdict: **closed (ACCEPT)**.

### What was checked
- **Captures** (`scratchpad/closure/dt/cap/`; 46 SVG drawings per width).
  - No page overflow at any width and no console errors.
  - No raw notation: C<sub>FN</sub>, C<sub>FP</sub> and 2<sup>r−1</sup> render as sub/superscripts, and "C_" or "^(" no longer appear in the rendered text.
  - No literal undefined/null/NaN/Infinity.
  - No sideways scroller other than the shared code blocks: no `decision-tree-surface` scrolls, no `tree-math` block scrolls, and no "Scroll sideways" cue remains.

  **Material finding 1 and minor 4 closed.**
- **Narrow bar** (`minfont3.cjs`, 390). The smallest drawing text is 13.3 px (the Brier and family drawings); trees and labs are 14.7–17.5 px. Pass.
- **Strokes through labels** (`pathlabel.cjs`, default states at 390 and 1280). No drawn path crosses any label anywhere on the page. `capture.cjs` reports no text–text overlap and no text outside its SVG. Entropy, regression, the opening tree, split-operand and Brier were checked visually as well. **Material finding 3 closed.**
- **Lab sweep** (`lightsweep.cjs ".tree-lesson .flow-lab" 390`). It covered every select option, every range at both ends, and every action button across 11 labs: 136 states, no console errors, no literal values, nothing outside its lab and no scroller. I did not re-sweep the lazily loaded WDBC lab; its code is unchanged since the fixer's sweep and the original review.
- **Outline tree layout.** I judged the opening tree (`closure-opening-tree-outline-390-32px.png`) and the weakest-link tree (`closure-weakest-link-outline-390-32px.png`) at 390, and they read as trees.
  - Each node is a box with its question or leaf answer, its row IDs and its branch heading ("yes (≤)" / "no (>)").
  - Children are indented under their parent, with a drawn spine and an arrow into each child, and node and leaf colours keep the module's amber-question / violet-leaf convention.
  - The caption says the tree is listed from the root downward with children indented. At 768 and 1280 the levels layout shows the canonical branching picture.

  The vocabulary's requirement that trees have real branches, node/leaf relationships and terminal IDs/counts is met in both layouts. "Left/right child" in the prose is the tree's yes/no convention, which a drawing labels "yes: left / no: right". It does not describe panel positions.
- **New drawings.**
  - **`ForestAssemblyDrawing`:** rows → per-tree draws → tree 1 … tree B → query → leaf vectors → Σ/B → forest vector. It fits at 390.
  - **`MissingRouteDrawing`:** the stored "missing → right" route gives p(1)=1; with no missing values in training the query goes to the 3-row child and gets p(1)=0. This agrees with the prose.
  - **Weakest-link numbers** recomputed: α = 0.46875/4 = 15/128 ≈ 0.117, 0.375/3 = 0.125, (1/6)/1 ≈ 0.167.
- **Practice.** I read every exercise and solution and recomputed:
  - **Exercise 2:** G = 0.62, H ≈ 1.485475, error 0.5; normalised 0.93, ≈0.937231 and 0.75.
  - **Exercise 3:** all nine cut gains computed exactly. The two-row cut has the largest gain, 9/50 = 0.18, and is illegal; the best legal cut is seven rows with 24/175 ≈ 0.137143.
  - **Exercise 4:** root gains 0, 0 and 1/8 so x₃ wins; second-level gains 0.125 versus 1/24; the depth-two tree fits 6/8, while x₁ then x₂ fits 8/8.
  - **Exercise 8:** sum 3.2 and mean 0.64 give class 1; the hard vote gives class 0; the rules disagree when the fifth probability is in (0.25, 1].

  `leak-check.py` run on my own rendered body text (before §13) finds no answer or setup phrase, and no lab reaches exercises 2, 3, 4 or 8. **Material finding 2 and minor 2 closed.**
- **Process language.** None of the listed phrases remain. The remaining "retained" uses describe the subject: the fixed query, copied trees kept for inspection, and the fitting boundary. **Material finding 4 closed.**
- **Code.** All 10 standalone examples reproduce exactly under Python 3.12.8, scikit-learn 1.7.2 and NumPy 2.4.4, which is what the page now states. The WDBC JSON change is only the environment field and the 17th-digit loss. **Minor 3 closed.**
- **JSX check:** `find-jsx-comma-text.mjs` on the topic and its three `DecisionTreeFlow*.jsx` files is clean.
- **Not counted:** `verify-decision-tree-flow-source.mjs`, which reads a removed baseline folder, is recorded as a shared follow-up and is not counted against this topic.

### Remaining items
None.
