# K-Means & Hierarchical Clustering — skill-conformance review

Reviewed: 2026-11-28, source as of commit 3f426dcd plus working tree on `main`. The lesson files are unmodified in the working tree:
- `src/learn/data/topics/k-means-hierarchical-clustering.jsx`;
- `src/learn/components/lesson-labs/k-means-reading-flow/*`.

The unaccepted 2026-09-12 revision on `content_improvement` was not considered. This review covers only what is on this tree.

Reviewer: independent.
Verdict: material improvements

This is a very large and scientifically careful lesson: 18 sections and 66 local investigations, D01–D65 plus D08-phase. It covers:
- the observation and geometry contract;
- Lloyd assignment and mean movement as separate operations, with the mean derived via the completed square;
- weighted rows and pair-scatter identities;
- D² seeding with a probability strip and seeded frequencies;
- chunked assignment, and Elkan bounds with repair;
- single/complete/average/Ward linkage with the Ward height scale (√(2Δ));
- tied cuts, condensed-matrix interfaces, MST, NN-chain and centroid inversion;
- silhouette, ARI, resampled probes, gap statistics and a locked selection protocol;
- palette quantization, mini-batch history, CF-trees, bisecting, IVF routing, spherical/kernel/soft variants and correlated features.

Every number I recomputed agrees:
- exercise 1's trace (37, 86/3, 20, 14/3);
- exercise 3 (1/17, .05 → row 1);
- exercise 5 (merged mean 3, increment 30, height √60);
- exercise 8 (9,000 versus 25,000);
- exercise 13's linkage rows [1,2,1,2], [0,4,2,3], [3,5,6,4];
- exercises 14 (4), 15 (−.6) and 16 (5 / 6 / 7);
- the body's weighted mean 2.4 and error 43.2;
- the fixed-group identity 8 + 3(c−2)²;
- the six-row SSE 19.25 → 7.6875;
- the 1-D Ward example (16, height √32).

The problems are layout, practice leakage, process language and some label collisions.

Evidence: rendered page at http://localhost:4796/learn/topic/k-means-hierarchical-clustering. The Edge persistent profile had `default_font_size` 32, and computed `html` was 32px at 1280×900, 390×844 and 768×1024. Scripts are in `scratchpad/review/cml/`.
- **Stats** (`stats.cjs`, output in `km/cap/report.json` and `km/cap/text.txt`): 66 figures, 144 SVGs, no console errors.
- **Lab sweep** (`lightsweep.cjs ".km-lesson .flow-lab" 390`, extended to drive every number input to its `min` and `max`; output in `km/sweep2.out` and `km/sweep2/`):
  - all 66 labs and 466 states, covering every select option, both ends of every number input and every action button;
  - no console errors.
  - The literal "undefined" and "null" hits are intended prose: "silhouette undefined for k=1" and "null is not zero" (checked in `km/chk.out`).
- **Narrow bar** (`minfont3.cjs`, 390): minimum label sizes are 27.2–32 px. None is below 12 px.
- **Page overflow** (`textwide2.cjs`, 390): see finding 1.
- **Close-ups** (`kmcheck.cjs`, `svgmap.cjs`): D02, D07, D23 and D29 at 1280; D11, D32, D33, D34, D40, D48, D57 and D65 at 390.
- **JSX:** `find-jsx-comma-text.mjs` on the topic and all `k-means-reading-flow` files is clean.
- **Not counted:** shared fixed 12 px code blocks that scroll, the LessonTable stacking, and `MathBlock` regions that pan (9 at 1280, 22 at 390; minor 4).

## Material findings
1. [E] The page overflows at 390, and topic tables and dendrograms scroll sideways at every width.
   - **Page overflow at 390×844.** `scrollWidth` is 471 px against a 390 px viewport, so the whole page pans by 81 px. `textwide2.cjs` names the elements responsible. `.km-lesson` paragraphs contain long unbreakable tokens, and `overflow-wrap: anywhere` is applied only inside `.km-picture` (`figures.css:4`):
     - "(|A|d(A,C)+|B|d(B,C))/(|A|+|B|)." in §8;
     - ".125+.25+.25+7.0625=7.6875." and ".25+.125+7.0625=7.4375." in §4;
     - "−.756490/.696715/−.116747," and "z(q)=argminⱼ|duration(q)−μⱼ|²," in §13;
     - "3·(1−3)²+2·(6−3)²=12+18=30." and "10,000×20×10×8=16,000,000" in exercises 5 and 11;
     - "learning/selection/evaluation" in the readiness list, reaching 471 px.

     The D33 boundary-value array also prints unrounded `0.7071067811865476`, `10.584973626167741` and similar values in nowrap `.km-array-cells` spans, which run outside the lab box (sweep "outside" at every linkage option).
   - **Tables.** The topic's `Table` (`Drawing.jsx`, `.km-table td { white-space: nowrap }`, `figures.css:20`) scrolls in 45 places at 1280 and 120 at 390. Examples:
     - "Information ports in a proposed chronological …": 1974 px;
     - "All forty retained starts …": 1653 px;
     - "Constant measurement versus unavailable measurement": 1563 px;
     - "Endpoint contracts are separate API operations": 1556 px.
   - **Dendrograms.** The `Tree` drawing (`Drawing.jsx:157–179`) is at least `count × font × 3.4` wide.
     - The six-leaf tree scrolls even at 1280 (766/760 px, nine instances) and at 390 (659/350).
     - The geyser Ward tree has 272 leaves at 4358 px, so it needs about 6 screen-widths of panning at 1280 and 12 at 390. The blueprint promised a forty-leaf Ward dendrogram.
   - This breaks the module vocabulary's "recompose the figure and labels rather than shrinking an entire SVG" and the rule against sideways-scrolling drawings.

   Fix:
   - Apply `overflow-wrap: anywhere` to `.km-lesson p, li`.
   - Round the D33 boundary values for display, keeping the exact values in a copyable field.
   - Let `.km-table` cells wrap, or switch wide tables to per-row cards at narrow widths.
   - Size `Tree` to the column: leaf pitch = column width / leaf count, with labels rotated or thinned when crowded.
   - For the geyser tree, draw a 40-leaf truncated dendrogram (e.g. SciPy `truncate_mode='lastp'`) with leaf counts, as the blueprint specified.
2. [D] Practice answers are already on the page (failure mode 16):
   - **Exercise 12** (x = 2, C0 = 0, C1 moves 6 → 3, lower bound 4). The body's D22 paragraph says: "Now move C1 from 6 to 3 … an old lower bound 4 becomes max(0,4−3)=1 … half-separation is 1.5. Both skip tests fail. Evaluating the candidate gives distance 1." The tie at candidate 4 is the body's "At x=3, equality cannot resolve …" case.
   - **Exercise 15.** The silhouette part repeats §12's D41 paragraph verbatim: "Changing the membership to A={0,4}, B={1,6} … other average (1+3)/2=2, so its score is −.6."
   - **Exercise 17.** "Entry {0,2}, count 2, mean 1, scatter 2 … cost at center 4" is the D58 paragraph ("assignment to center 4 has cost 2+2(1−4)²=20, equal to original residuals 16+4"). The 10¹²±1 offset is the D55 paragraph. The 0, 2, 5, 9 capacity-2/threshold-1 CF insertion is D57's default lab state.
   - **Exercise 18.** The first part is §17's IVF example word for word: "Database ID 0 at 4.9 … Query 5.1 chooses list 1 and returns database 6 at length .9 … With `nprobe=2`, both lists … recover ID 0."
   - **Exercise 1.** It is partly answered by §6's budget example: "rows 0,2,3,9 and initial centers 0,3. Its initial labels are 0111; one mean update returns centers 0 and 14/3. A final nearest-center pass gives 0011".
   - **Exercise 7.** Its label-permutation part is answered by D42 ([0,0,1,1] versus [7,7,3,3] "agree completely").

   Fix: change the numbers and setups:
   - **12:** candidate motion 2.5 with a lower bound of 3.
   - **15:** rows {0,3} / {2,7}.
   - **17:** an entry {1,5} at center 0, an offset of 10⁹, and arrivals 1, 4, 6, 12.
   - **18:** a three-list router.
   - **1:** rows 0, 1, 5, 8 from centers 0, 5.
   - **7:** a non-binary permutation such as [0,1,2,2] versus [2,0,1,1].

   Keep D57's default away from the exercise's arrivals.
3. [B] Author and process language reaches learners (failure mode 12; rendered `text.txt`):
   - **Internal programme IDs.** "The N5 demonstration supplies its own tiny six-row input", "N5 program supplies chunked point silhouettes", "N5 version; current factor-storage successor unexecuted", "N6's validated JSON state" (exercise 16) and "its construction documentation, requirements, N12 and the core dependency" (exercise 18).
   - **Revision history.** "retained" (×14, e.g. "Complete retained Lloyd loop", "retained source", "The retained capstone variation 29/31 is another already recorded input"), "original program" and "original source" ("The original program's temperature/vibration example has six training rows, not these three … Section 7 will teach that program's …"), and "not a new execution of this portable thirty-row route".
   - **Excerpt labels.** The label "Contextual excerpt from `file.py`." appears 29 times before code excerpts.

   Fix:
   - Name programmes by function.
   - Delete the N-numbers and the retained/original/new-execution qualifiers.
   - Replace "Contextual excerpt from X" with the shared code-block filename header, or a one-line lead describing what the excerpt does.
4. [E] Labels collide with other labels or with drawn lines (sweep and close-ups):
   - **D11** (`d11-center-labels-overlap-390-32px.png`). At 390, in the default state, the "C0" and "C1" labels sit on top of each other above the 1-D axis.
   - **D34** (`d34-cube-edges-through-labels-390-32px.png`). In the oblique 0–4 coordinate cube, cube edges run through "row 0", "row 1", "c1" and "c2". "row 1" also overlaps "c2" at 390. The axis names c0/c1/c2 sit at cube corners rather than along axes, so which edge is which coordinate is ambiguous.
   - **D48.** In the RGB cube, the cube edges cross the axis letters "R" and "B" at all widths.
   - **D57** (overflow stage). "E0 · N2 · μ1" overlaps "members 0/2" inside each entry box, and likewise for E1 and E2. The boxes are too narrow for two lines at 32 px.
   - **D65.** At 390, the "−2.828427" and "2.828427" labels overlap on the 1-D axis.

   Fix:
   - **D11:** stagger the labels vertically when centers are within a label width.
   - **D34 and D48:** offset labels away from edges with a background halo, and put axis names at the axis ends.
   - **D57:** widen entry boxes or stack the fields.
   - **D65:** round to 2.83 and offset alternately.
5. [E] Notation renders as source, and readouts lose spaces (failure mode 18):
   - **Markdown emphasis shows literally:** "about the \*next\* wait", "which of the \*new\* crosses", "Choosing a \*different\* weight".
   - **Raw underscores in prose:** "centers μ_0,…,μ_(k−1)", "a_i names a returned group", "weights v_r".
   - **Run-together readouts.** D57's readout reads "Capacity2 and radius threshold1 … Entries at means1/5/9 overflow; the farthest seeds are1/9 … Ancestor count4".

   Fix: use `<em>`, `InlineMath`/`<sub>`, and restore the spaces in the `ApplicationsFigures.jsx` template strings.

## Diagram and illustration gaps
None material. The basic objects are all drawn:
- the observation row → point;
- partition versus tree;
- the assignment map with the equal-distance boundary;
- residual squares feeding the objective;
- the D² strip;
- linkage cross-member edges;
- the Ward bill;
- dendrogram and membership;
- the pixel → RGB cube → palette index stream;
- the CF summary and its split.

Two improvements to core pictures follow (minor 1–2).

## Minor findings
1. [C] The core Lloyd plots inspected (D02, D07) do not label points with their IDs. P0–P5 appear only in the table beneath (`d02-unlabelled-points-and-tree-1280-32px.png`). The "C0 C1" names are a legend above the plot rather than labels beside the crosses. The prose says "Follow row 0 …" and "Inspect another row and its two distance cells before reading its arrow". Put "P0" … "P5" beside the points and "C0"/"C1" beside the crosses, as the module vocabulary requires ("drawings label every part where it appears").
2. [C] In the `Tree` drawing every leaf name is painted `palette[0]` (blue, `Drawing.jsx:175`). So P4 and P5, which are group 1 (rose) in the flat partition directly above, appear blue in the dendrogram (D02, D23). Colour should follow the same group identity across linked views (failure mode 6).
3. [C] Every plot opens with the same paragraph: "axes: x / y. One physical unit has the same screen length on both axes. C0 blue circle; C1 rose square; C2 violet triangle; higher IDs use the labelled colours below. Center: cross/ring; query: amber diamond; selection: white outline." At 32 px it is five lines above each drawing. Declare the legend once in §1, then use short per-figure captions.
4. [E] Display `MathBlock` regions pan inside the column: 9 at 1280 and 22 at 390. Examples are the completed-square derivation (1124 px), the weighted version (1215 px) and the Lance–Williams updates (1392 px). Break the aligned derivations into one step per line.
5. [C] `palette[5]` is `#bacd8d`, an olive-green, in `Drawing.jsx:4`. It is reached only with six or more groups, but the site vocabulary excludes green/olive.
6. [B] The H2 sizes are overridden in `figures.css:2` (`font-size: 1.45rem`), so this lesson's section headings differ from the shared reader scale.

## Verified clean
- No card chrome: `Local` uses the shared `FlowLab`, figures have no border or banner, and captions follow the drawings.
- Controls sit directly under each drawing with a live readout. There are no prediction gates.
- No console errors in 466 lab states. All labels are at least 27.2 px at 390.
- `find-jsx-comma-text.mjs` is clean.
- The numbers recomputed with Python `-B` are listed in the opening paragraph.
- The k-means++ guarantee, the Ward height convention, the inclusive/strict cut endpoints, centroid inversion and the gap-statistic domain are all stated with their conditions. The held-out protocol locks selection before test.

## Corrections

Fixer: topic author, 2026-11-28, working tree only. The `content_improvement` revision was not touched.

Changed files:
- the topic entry;
- every `k-means-reading-flow/*` file except `models.js` and `figures.jsx`;
- `public/learn-code/k-means-hierarchical-clustering/clustering_transfer.py`.

Evidence is in `corrections/`:
- `results.json` holds the page and lab checks at 390, 768 and 1280 px with a real 32 px default font (html 32px), from `page-and-lab-check.cjs`. Each lab was swept through every select option, both ends of every number input, and each action button.
- `results.json` also holds the practice leak scan from `practice-leak-check.cjs`.
- Six close-up screenshots.
- `practice-check.py` (in this folder) recomputes every changed practice number.

### Material findings

1. **Page overflow, tables and dendrograms.**
   - **Page width.** The page is now 390/390, 768/768 and 1280/1280 px, with no word past the viewport.
   - **Prose and headings.** `.km-lesson p, li` use `overflow-wrap: break-word`; h2/h3 also hyphenate.
     - The listed formula tokens were rewritten with spaces (for example "3·(1−3)² + 2·(6−3)² = 12 + 18 = 30").
     - "learning/selection/evaluation" became "learning, selection and evaluation".
   - **D33.** Heights are shown rounded to four decimals. The exact values sit in a separate copyable line, for typing a tie.
   - **Tables.** `Table` cells wrap. A table that is still wider than its column after wrapping becomes one labelled card per row: 23 of 119 at 1280 px, 110 of 119 at 390 px. No `km` table pans at any width.
   - **Dendrograms.** `Tree` is sized to its column. Leaves stand side by side when their labels fit; otherwise the tree is drawn sideways, one leaf per row.
   - **D35 geyser tree.** It was never 272 leaves: the 4358 px width was 40 leaves × 32 px × 3.4. It is the saved forty-leaf subsample tree the blueprint asked for. It now draws as forty rows with every label readable, so no truncation was needed.
   - **Other fixed-width drawings that also panned**, now recomposed to the column:
     - D32 LinkageAnatomy: the field cells became a coloured HTML row.
     - D56 CF arrival: drawn as one column.
     - D57 CF split: the leaves stack in narrow columns.
     - D59 bisecting route: drawn as an indented tree.

2. **Practice leaks.** Every leaked task has new numbers and contexts. `clustering_transfer.py` was updated to match, and its size and hash were updated in the file list.
   - **Task 1:** rows 0,1,6,8 from centers 0,1. The error goes 74 → 26 → 2.5, and the second update is a fixed point.
   - **Task 7:** [0,1,2,2] versus [2,0,1,1], ARI 1.
   - **Task 12:**
     - Setup: x=5 is assigned to C1=4 with upper bound 1. C0 moves 9 → 6.5 with a stored lower bound of 3.
     - The lower-bound test fails, but the separation test (1 < 1.25) still skips C0 safely.
     - Variant: C0 moves to 6 instead. That gives an exact tie, which the lower-index C0 wins. This is the reverse of the body's tie case.
   - **Task 15:**
     - The point at 2 in {2,7}, against {0,3}, has silhouette −.7.
     - The gap part also repeated D45's default state. It now uses gaps .2/.5/.56/.58 with s .06/.05/.03 and selects 3.
   - **Task 17:**
     - Entry {1,5} at center 0 costs 26.
     - For 10⁹ ± 1, the raw scatter formula returns 0 because neighbouring float64 values there are 256 apart.
     - Arrivals 1, 4, 6, 12 end in leaves {1},{4,6} | {12}. D57's fixed arrivals are 0,2,5,9.
   - **Task 18:** a three-list router, coarse centers 0/6/12, query 8.9. nprobe 1 returns ID1 at 1.9; nprobe 2 returns ID0 at .3. D60 is fixed at two lists.
   - **Lab reach.** No new setup is reachable in any lab, given the fixed values and control ranges of D19, D21, D22, D41, D42, D45, D57 and D60.
   - **Scan results.** The leak scan finds no setup or answer phrase outside practice; its hits are incidental digits inside data tables. `practice-check.py` passes.

3. **Process language.**
   - **Programme IDs.** N5, N6, N1 and N12 are now named by function: the diagnostics program, the mini-batch program, the chunked Lloyd fit and `clustering_own_task.py`.
   - **Revision history.** These were rewritten everywhere they appeared (prose, code-block titles, file annotations, figure files):
     - "retained" where it meant revision history;
     - "original program/source";
     - "preceding version" and "successor";
     - "new execution".
     - Natural uses meaning "kept" remain (for example "the arrival is retained").
   - **Excerpt labels.** The 28 "Contextual excerpt from X" lines were removed, because the code-block header already names the file. "Contextual source excerpt … lines a–b" became "Lines a–b of X:".
   - **Recorded outputs.** I re-ran the current `clustering_diagnostics.py` with Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2 and scikit-learn 1.7.2.
     - Its stdout matches the recorded file byte for byte.
     - `clustering_capstone_protocol.py` matches its recorded stdout except for line endings.
     - Both are therefore presented plainly as recorded output, without the "unexecuted successor" or "projection" caveats.

4. **Label collisions.**
   - **D11:** a center name that would touch another drops below the ruler (screenshot).
   - **D34:**
     - Rows are labelled 0/1/2 by a placement routine that avoids every cube edge and the other labels.
     - c0/c1/c2 sit beyond the ends of the three emphasised axis edges (screenshot).
   - **D48:** R/G/B sit beyond the ends of the emphasised axis edges.
   - **D57:** each slot stacks E·N, μ and rows on three lines at 1.45 em spacing (screenshot).
   - **D65:** ruler end labels are rounded to three significant digits (−2.83 and 2.83).
   - **Sweep result.** Exactly one state is left: D07 at 390 px with P1 x = 5, where the merged label "P2/P3" touches a center cross.

5. **Notation and run-together text.**
   - *next*, *new* and *different* now render as `<em>`.
   - μ₀,…,μₖ₋₁, aᵢ and vᵣ use Unicode subscripts.
   - The D57 readout now reads "Capacity 2 … means 1, 5 and 9 … seeds 1 and 9 … count 4".
   - About 30 other run-together tokens in the figure files were spaced, for example "MSE 76.600997", "new 9s", "list 1" and "offset 10<sup>n</sup>".
   - The rendered-text scan now finds only code type names (float64, int64, mulberry32), and no raw `_` or TeX outside code.

### Diagram gaps

None were recorded.

### Minor findings

1. **Done.** Small plots (≤10 points, ≤8 centers) print P and C IDs beside their marks, placed clear of lines, marks and each other. Points closer together than one label height share a label, such as "P0/P1" (see the D02 screenshot).
2. **Done.** Leaf names take the partition colour where a partition is shown (D02, D33); elsewhere they are neutral, never a borrowed blue.
3. **Done.** Each plot now opens with only its title and axes. The vocabulary is declared once in §1, which now also states the label and equal-axis conventions.
4. **Partly done.**
   - Eleven derivations were broken into one step per line. No display equation pans at 1280 or 768 px.
   - At 390 px with a 32 px font, 22 `MathBlock` regions still pan. These are single formulas that cannot be split further, inside the shared MathBlock component; fixing them needs a shared change.
5. **Done.** `palette[5]` is now mauve `#d9a6cf`.
6. **Done.** The `.km-lesson h2` size override was removed.

### Other changes

- **Lab questions.** All 66 labs now have their question as the last sentence of the prose just before them; the check reports no lab without one.
- **D22.** Reset now returns to the initial state.
- **D39 PairBuffer.** It draws only as many row IDs as fit the column.
- **D14/D15.** The probability-strip draw marker stays inside the strip at u = .999.
- **D03.** The leg squares are built on the side away from the direct segment.
- **Readiness, further-learning and references lists.** These had been split into a bullet plus a stray indented paragraph for each item; each is now one list.
- **D02.** It no longer says "left/right panel", because the panels stack.

### Still open

- **Shared NeuralTable regions** still pan: 5 regions at 390 px and the same 2 wide tables at 768 and 1280 px.
- **Shared MathBlock panning** at 390 px (minor 4).
- **Shared 14 px inline code:** a known shared follow-up.
- **D07:** the single extreme state described under finding 4.

## Closure

Independent closure review, 2026-11-28. Not the original reviewer, and not the fixer.

**Build checked.** Production build dist-review9 on http://localhost:4797, built 12:09–12:11. The last source edit was at 12:03 (`LloydFigures.jsx`), so the build is current.

**Method.** Edge persistent profile with a real 32 px default font (computed `html` 32px), at 1280, 390 and 768. Scratch scripts are in `scratchpad/closure/cl4/`; outputs are in `scratchpad/closure/kmc/`. Retained evidence is in this folder:
- `closure-control-gap-1280.txt`
- `closure-control-gap-390.txt`
- `closure-d35-forty-leaf-rows-1280.png`
- `closure-d07-second-center-5-390.png`

**Verdict: not closed.** Every original finding is closed. However, the table fix created one new material defect: lab controls now sit many screens below the drawings they change.

### Closed

1. **Page overflow and sideways scrolling — closed.**
   - `scan.cjs` finds no `km` table, dendrogram or drawing scrolling at 1280, 768 or 390. The only scrollers are the shared NeuralTable (2–5) and, at 390 only, 22 shared MathBlock displays.
   - `pagescroll.cjs` at 390 and 768, with every disclosure open: document width equals the viewport, scrollX stays 0, and no element runs past the column.
   - `minfont3` at 390: the smallest label in any figure is 24.0 px.
2. **D35 geyser tree — the fixer is right.**
   - `SavedTree` builds the tree from `faithfulSubsample`, which has length 40, with `faithfulWardLinkage` of length 39 (merges). Only the scatter plot above it shows all 272 rows.
   - The original "272 leaves" premise was mistaken: 40 × 32 px × 3.4 = 4352 px, matching the measured 4358.
   - At 1280 and 390 the tree now draws sideways, one leaf per row (R264 … R1 …). The selected leaf is bold and underlined, its merge path is amber, and branch heights are measured rightward. Every label is readable (`closure-d35-forty-leaf-rows-1280.png`).
3. **Dendrograms switch to the sideways layout when the labels do not fit.** The capture shows no dendrogram overflow and no text overlap at any width.
4. **Recomposed drawings.**
   - D32 (linkage row → node 6) and D56 (the root → L0 → E0/E1 slots) now fit at 390, and their labels sit clear of their wires.
   - D57 and D59 do not scroll, and the capture flags no text collisions in them.
5. **Practice — closed.**
   - `practice-check.py` passes (tasks 1, 7, 12, 15, 17, 18).
   - I recomputed independently with Python -B:
     - task 1: 74 → 26 → 2.5;
     - task 7: ARI 1.0;
     - task 12: the lower bound .5 < 1 fails, the half-separation 1.25 > 1 skips, and at 6 there is an exact tie;
     - task 15: (1.5−5)/5 = −.7;
     - task 17: 8 + 2·9 = 26;
     - task 18: lists {ID2}, {ID1}, {ID0, ID3}; coarse distances 8.9/2.9/3.1; nprobe 1 → ID1 at 1.9; nprobe 2 → ID0 at .3.
   - `clustering_transfer.py` runs with exit code 0 and all assertions pass.
6. **Recorded outputs.** I copied the public programmes to scratch and reran `clustering_diagnostics.py` (Python 3.12, NumPy 2.4.4, SciPy 1.16.2, scikit-learn 1.7.2). Its stdout is byte-identical to `clustering_diagnostics.stdout.txt` (`cmp`: identical, 2662 bytes).
7. **Process language, notation and run-together text — closed.**
   - The rendered text has no N-numbers, no "retained/original program" history and no "Contextual excerpt".
   - Raw notation is gone. The remaining "null" is the null-space term, and "undefined" is a stated mathematical case ("silhouette undefined for k=1", "log W undefined"). I accept those.
8. **JSX.** `find-jsx-comma-text.mjs` on the topic and every `k-means-reading-flow` file reports nothing.
9. **No console errors** at any width.

### Open items you asked me to judge

- **D07 at 390 with the second center at row 5.** In this state the "P2/P3" label sits beside its own pair of points, and the C1 cross is at the far upper right. The dashed assignment line passes to the right of the label (`closure-d07-second-center-5-390.png`). I see no material collision. Accepted as minor at most.
- **22 MathBlock displays panning at 390.** These are shared single formulas, and the page does not scroll. Accepted as a shared follow-up.

### Remaining — material

1. **[C/E] Lab controls sit far below the drawings they change.**
   - With wide tables now rendered as one card per row at 32 px, each lab's tables expand before its controls: `Local` renders the drawing, then all tables, then `FlowControls`.
   - Measured with `ctrlgap2.cjs` (the distance from the first picture in each `section.flow-lab` to its control row, 844 px viewport):
     - **At 1280:** 62 of 66 labs have controls more than one screen below the drawing. D35 is 21.5 screens (39 branch-field cards stacked above its two controls). D16 is 6.2, D40 5.8, D02 5.7, D05 5.1 and D33 5.0, and 24 more labs are above 3.
     - **At 390:** 65 of 66 labs exceed one screen, including D35 at 24.4 and D16 at 10.6.
   - The learner changes a control and the drawing it changes is several screens away. The vocabulary requires the controls to be "directly below its visual". I judged the same pattern material in the recommender topic. The original review had passed controls as directly under each drawing; this is a side effect of the card-per-row table fix.

   Fix:
   - In `Local`, render controls and the readout directly after the first drawing, before the inspection tables (the recommender's `RecFigure` order).
   - Bound long record tables to a short excerpt with an expand control: D35's 39 branch rows, and D16's and D02's tables.
   - Re-measure: controls within one screen of the drawing at 1280 and 390.

### Remaining — minor

1. **Break scan.** At 390, a few prose compounds break mid-token: "coordinate/conden|sed" and "MiniBatch/Wa|rd". File names in link and code headers also break. Add `<wbr>` after the slashes. The section heading "representative|s" is the shared heading style.
2. **D59 at 390.** The query diamond overlaps the C1 cross on the 1-D ruler, with the C1 label placed below. The meaning is still readable. Consider offsetting the query marker.

### Corrections (closure round 2)

Fixer: topic author, 2026-11-28. Changed `Drawing.jsx`, `figures.css`, `GeometryFigures.jsx`, `LloydFigures.jsx`, `HierarchyFigures.jsx`, `ApplicationsFigures.jsx` and the topic entry. Evidence in `corrections/`: `round2-control-gap-1280.txt` and `round2-control-gap-390.txt` (the reviewer's `ctrlgap2.cjs`, copied as `control-gap-check.cjs` with only the profile path changed, real 32 px default font, 844 px viewport), `results-closure2.json` (page check and full lab sweep at 390, page check at 1280, prose break scan) and `round2-d59-query-off-ruler-390-32px.png`.

**Material 1 — controls far below the drawings: fixed.** Controls are now within one screen of their drawing in all 66 labs at both widths (0 of 66 above one screen at 1280, largest gap 0.69 screens; 0 of 66 at 390, largest 0.78). Before: 62 and 65 labs.
- `Local` now renders, in order: the figure up to and including its first drawing; the controls and readout; then the operands and records that followed the drawing. The first drawing is the first child that is not a plain array, arrow, scalar, table or member list. Components that are themselves operand lists (`CFFields`) are marked so they are not taken for the drawing.
- Record tables bundled inside drawings (the Plot coordinate table, the Axis value table, the Tree branch-field table, the D14/D15 interval table, the D51/D53 update-state table, the D23 aggregate tables and the D65 feature matrix) render after the controls, through an inspection slot.
- Any table longer than 12 rows shows its first 8 rows plus any selected row, with "Showing n of N rows" and a Show all / Show the first 8 toggle (for example D35's 39 branch fields and the Faithful start tables). Shorter teaching tables stay whole.
- Two-panel figures (`km-lanes`/`km-paired`) sit side by side when the column holds two 11 rem panels (1280 with a 32 px font). In a narrower column only the first panel stays above the controls and the other panels follow them. The old rule that forced lanes to stack under enlarged text was removed.
- A plot is at most 62 vh tall (`max-width: min(29rem, 62vh)` on a square plot), so a drawing never takes a whole screen.
- D01, D06 and D24 now show the plot first. Their operand chains (measurement cells, training means and scales, standardized query) follow the controls. D01's arrow now reads "the selected point comes from these two measurement cells".
- D32's member list and note, and D55's centred-summary branch with its ruler, follow the controls.

**Minor 1 — mid-word breaks: fixed for this topic's text.** 81 word/word slashes in prose now carry `<wbr/>`. The 28 in code-block titles and file annotations (string props) carry a zero-width break after the slash. The 390 break scan finds no prose mid-word break. The only remaining hits are code and file names that cannot fit a 350 px line and so break where they must, plus the h2 words "representatives" and "representations". Those use the shared heading style with `hyphens:auto`, so a hyphen is drawn at the break.

**Minor 2 — D59 query over C1: fixed.** In `Axis`, a query diamond that would cover a representative cross moves off the ruler, above it when a center name already sits below. A dashed tick joins it to its coordinate (screenshot).

**Regression checks on the final build.**
- Page width equals the viewport at 390 and 1280, with no words past the viewport and no console errors.
- No `km` element pans. Only the shared NeuralTable and, at 390, the 22 shared MathBlock displays still pan.
- The smallest drawing label is 24 px, and every lab still has its lead question.
- The full 390 sweep leaves one state: the accepted D07 P1 x = 5 case.
- `practice-check.py` passes, `find-jsx-comma-text.mjs` is clean and `verify-repository-files.mjs` passes.
- `ledger-row-proposal.json` hashes were refreshed; the revision is still 7.

### Closure recheck (2026-11-28)

Independent reviewer. Production build dist-review13 on http://localhost:4799, built 15:38 (the last source edit was at 15:28, in the topic entry). Edge used a real 32 px default font (computed `html` 32px) at 1280, 768 and 390. Evidence is in this folder:
- `recheck-control-gap-1280.txt`
- `recheck-control-gap-390.txt`
- `recheck-d02-two-panels-1280.png`

Other outputs are in `scratchpad/closure/kmc/r2/`.

**Verdict: ACCEPT.** The material control-placement finding and both minors are closed, and nothing regressed.

**Controls — closed.**
- I reran `ctrlgap2.cjs`: the distance from the first picture in each `section.flow-lab` (SVG or table) to its control row, in an 844 px viewport. This covers labs whose first part is a table.
- At 1280, 0 of 66 labs exceed one screen. The largest gaps are D16 at 0.69, D43 at 0.65 and D02 at 0.55.
- At 390, 0 of 66 exceed one screen. The largest are D56 at 0.78, D16 at 0.69 and D14 at 0.62.
- Before this round, 62 and 65 labs exceeded one screen.

**Long tables — closed.**
- D35's 39-row branch-field table shows 8 body rows. Its toggle expands it to all 39, then "Show the first 8" returns it to 8. This works at 1280, 768 and 390.
- Shorter teaching tables show whole, and no other table carries a toggle.

**Two-panel figures — closed.**
- At 1280, 12 of the 13 visible lane groups sit side by side. For example, D02 shows its partition plot and tree next to each other, with their group membership lists beneath (`recheck-d02-two-panels-1280.png`).
- At 768 and 390, all 23 lane groups stack.

**Minors — closed.**
- **Slash breaks.** The 390 break scan finds no prose compound broken mid-word. The remaining breaks are in file names and links that cannot fit a 350 px line, and in the two h2 words that use the shared heading style with hyphenation.
- **D59.** At 390, the query diamond sits above the ruler with a dashed tick to its coordinate, clear of the C1 cross. C1's name is below the cross.

**Regressions — none.**
- Page width equals the viewport at 390 and 1280. `pagescroll.cjs` with all disclosures open finds nothing past the column.
- No `km` element scrolls at any width. The only scrollers are the shared NeuralTable (2–5) and, at 390, the 22 shared MathBlock displays.
- `minfont3` at 390: the smallest label is 24 px.
- No page errors.
- `practice-check.py` passes. `find-jsx-comma-text.mjs` reports nothing.
- **Observation only.** In D02's plot, the coincident P4/P5 squares sit on the C1 cross. That is the fixed coordinates coinciding, and the shared label "P4/P5" plus the "C1" name keep it readable.
