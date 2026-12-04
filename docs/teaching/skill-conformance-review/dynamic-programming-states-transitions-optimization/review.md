# Dynamic Programming: States, Transitions & Optimization — skill-conformance review

Reviewed: 2026-11-27, source as of commit 3f426dcd plus working tree. The lesson files have no working-tree changes:
- `dynamic-programming-states-transitions-optimization.jsx`;
- `DynamicProgrammingLabs.jsx`, `DpStateFamiliesLabs.jsx` and their CSS;
- `dynamic-programming-models.js`, `dp-state-families-models.js`, both example files and the practice dataset.

Reviewer: independent.
Verdict: material improvements

This is the deepest lesson of the four, and it is technically excellent:
- state meaning before tables, with an exhaustive-case justification of each recurrence;
- memo versus tabulation and dependency direction;
- state sufficiency (blocked flag, future-contribution returns, immutable inputs, unknown/impossible/zero);
- weighted intervals repairing Greedy;
- grid min versus count;
- LCS and edit distance with prefix semantics;
- 0/1 versus unbounded compression direction, at-most versus exactly, and pseudo-polynomial bounds;
- ordered versus unordered counting;
- bitmask primer plus subset-endpoint DP;
- LIS tail dominance with its non-witness caveat;
- three deeper families (matrix chain/balloons, tree parent permission, digit DP) with reconstruction semantics.

All 20 programmes reproduce their output, and every stated number recomputes.

The drawings that exist are real: the dependency graph, grid, LCS table, capacity strip, expression tree, conditional tree and digit tray.

The gaps:
- **Practice leaks.** Two closing exercises are answered or set up by the body.
- **Missing canonical pictures.** Three are absent:
  - the call tree whose repeated nodes motivate DP;
  - the full knapsack table whose rows the compression discussion depends on;
  - the route graph for the subset-endpoint state, which is shown only as a cost matrix even though the blueprint promises a map.
- **Page overflow.** Unbreakable prose tokens cause page-level overflow at 390 px.
- **Mid-word breaks.** The state-family labs break labels mid-word at 390 px.
- **Scrolling.** Several lab drawings scroll sideways.
- **Card chrome.** All labs are bordered, filled cards with `h3`/`h4` headings.
- **Colour.** Green is the "stored/chosen" colour throughout.

**No section visual vocabulary.** No visual vocabulary exists for Algorithms. Drawings were judged against `references/visuals-and-labs.md`, and against the conventions proposed in `linked-lists-stacks-queues/review.md`:
- identity hue per item;
- the active operation as an outline;
- amber pointer tags.

Consistent with them:
- Amber outline marks the current cell or state in every lab.
- Blue marks the source/predecessor cell.

Inconsistent:
- **Item identity.** Item identity in the capacity strip is text ("#0 + #1"), with no hue shared with the knapsack prose.
- **Green state colour.** Green means "stored answer" (reward graph), "final witness" (grid), "selected" (bits, tree witness) and "chosen" (figures). Several different states share one colour.

## Evidence

Rendered page: http://localhost:4799/learn/topic/dynamic-programming-states-transitions-optimization (fresh production build).

**Captures.** Edge persistent profile with `default_font_size` 32. Computed `html` font size was 32px at 1280×900, 390×844 and 768×1024. Captures were taken of all 18 visuals at each width (`scratchpad/review/a4/dp/cap/`).

**Lab sweep at all three widths** (`a4/sweep.cjs`, plan `a4/dp/plan.json`):

- **Reward lab:** default, empty, seven values at ±20/−9, all-negative and invalid input; both evaluation orders; every step.
- **Grid lab:** every cell toggled in turn, from open to fully blocked, with each trace stepped.
- **LCS lab:** default with every table cell selected, ABCDEF/FEDCBA, empty/empty and invalid input; witness traces to the end.
- **Capacity lab:** all 9 capacities × both directions, every update.
- **Subset lab:** every bit toggled twice, every endpoint, and the full subset.
- **Interval lab:** every table cell, [4, 3] and out-of-range input.
- **Tree lab:** default, nine weights 20/−9, empty and a single value; three shapes × subtree roots × the parent checkbox; postorder stepping.
- **Digit lab:** bounds 213, 999999 and 0, plus an invalid bound; digit choices appended to the end.

Sweep results:
- No console errors.
- No NaN/undefined/raw TeX in any state.
- Validation messages are correct.
- Empty and singleton states are explicit ("Empty tree: value 0", "∅").

**Narrow bar** (`a4/minfont3.cjs`, 390 and 768 px): the smallest label in every visual is ≥ 12.0 px. The reward graph, interval table and tree SVG sit exactly at 12.0.

**Overflow** (`a4/textwide2.cjs`, a text-node scan excluding scrolling and clipping parents, with solutions closed and open).

**Code** (Windows CPython 3.12.8): all 20 examples match. Recomputed independently:
- [8, 1, 9, 2] → 17;
- matrix-chain groupings [204, 264, 456, 624, 984];
- 480 versus 120;
- count(213) = 172 and the distinct-digit [100, 130] count of 17;
- the adjacent-digit [100, 130] count of 19;
- exactly-two [5, −1, 4, 8] → 13 at [0, 3];
- optimal-route counts (3, 2) and (3, 1).

**JSX:** `node scripts/find-jsx-comma-text.mjs` on the topic and both lab files: no findings. Sets such as `{A,C}` are written as strings and render correctly.

## Material findings
1. [D] Two closing exercises are answered or set up on the page (failure mode 16).
   - **"Describe the counterexample before fixing the code"** (`:315–319`): all three requested counterexamples are in the body.
     - Ascending one-use updates reuse an item: §5 works exactly this case with a single item (2, 3) and capacity 4 → 6 (`:135`). The `CapacityGenerationLab` "Ascending" mode shows the repeated "#0 + #0" witness.
     - A route endpoint with a different visited set: §7 opens with "Arriving at C after visiting A,B,C leaves different possible moves from arriving at C after visiting only A,C" (`:160`). That is the exercise's answer verbatim.
     - LIS tails are not a witness: §8 prints "[3,5,6,2] leaves tails [2,5,6], but 2 occurs after 5 and 6" (`:203`). `TailDominanceFigure` draws that same input. The exercise's acceptance case uses this identical input.
   - **"Exactly two experiments"** (`:305–309`):
     - The body checkpoint at `:77–78` already supplies the requested design: "Add the number of required remaining selections: F(i,k) … An empty suffix with k>0 is impossible, represented by a sentinel or negative infinity". The exercise asks the learner to "state the impossible base".
     - `RewardDependencyLab` accepts [5, −1, 4, 8] and shows F(0) = 13. The unconstrained optimum coincides with the exactly-two answer for this input.

   Fix:
   - Exercise 4: ask for counterexamples to different optimizations, for example:
     - descending updates in unbounded knapsack;
     - caching LCS by i alone;
     - returning the tails array for a non-strict LIS.
   - Exercise 2: move the F(i, k) checkpoint's answer into the exercise's solution (keep only the question in the body), and choose rewards whose exactly-two optimum differs from the free optimum, for example [5, 1, 5, 1, 5] → free 15 (three picks) versus exactly-two 10.
2. [C] Three canonical pictures for core ideas are missing (failure modes 3 and 15). See diagram gaps 1–3.
   - **Call tree versus dependency graph (§1).** The reason DP exists is explained in prose: "A call tree gives each invocation its own node. A dependency graph merges invocations of the same state into one node" (`:50`). Only the merged graph is drawn (`RewardDependencyLab`); its arcs are unlabelled, with skip/take explained in a note under the drawing.
   - **The knapsack table (§5).** Only the compressed one-dimensional strip is drawn. "Both branches read the *previous item prefix*" and "descending order reads the old row" refer to a two-row table the learner never sees.
   - **The subset-endpoint route (§7).** `SubsetEndpointLab` shows four bit buttons, a text prefix "A → B → C", a list of next edges and an edge-cost matrix table. No vertices or edges are drawn, although the blueprint's visual promises a "membership-bit/endpoint map". The two states D(7, B) and D(7, C), with their different continuations (9 versus 1), are the lesson's central point here. They are reachable only by reading the matrix (`subset-endpoint-lab-no-graph-1280-32px.png`).
3. [E] Page-level horizontal overflow at 390 px. Every source is an unbreakable prose token:
   - **Solutions closed:** 92 px, caused by "120,123,124,125,126,127,128,129." (§ digit states, `:270`, right edge x = 482).
   - **Smaller sources:**
     - "W(i)=max(W(i−1),v+W(p))," (`:84`, x = 401);
     - "count(999)=9+81+648=738." (`:286`, x = 447).
   - **Solutions opened:** the overflow grows to 151 px, caused by:
     - "(position,tight,started,previous)," (`:292`, x = 541);
     - "(index,remaining_count)," (`:308`);
     - "(best_cost,optimal_count)." (`:313`).

   Fix: add spaces after commas in lists and tuples (as the code does), or set state tuples in `<Code>` with break opportunities.
4. [C] All eight labs and seven inline figures are framed cards. Several labs are crowded (failure modes 1 and 4).
   - **Frames.**
     - `.dp-lab`: border, `#0a0f13` fill and 5 px radius, plus an `h3`.
     - `.dpf-lab`/`.dpf-inline`: border, fill, radius, plus an `h3` and `h4` subsections.
     - `.dp-inline`: left rule and fill.
   - **Interval-split lab:** an input, Apply, Reset, a factor row, a clickable cost table, a candidate select with a candidate panel, an `h4` "Recover the whole-chain optimum", an expression, Previous/Next multiplication and an operation list.
   - **Tree lab:** an input, Apply, Reset, shape select, subtree-root select, parent checkbox, the tree, two boundary values, an `h4` and postorder buttons.

   Fix: remove frames and headings, and place each lab's question in the lead sentence. Split the interval lab into:
   - a cost table with split select;
   - a separate expression-tree/postorder figure placed at "A split tree is a plan".

   Keep the controls in one row under each drawing.
5. [C] Green fills and text against the theme rule:
   - `.dp-node-known` `#102b23`/`#66c99a`;
   - `.dp-chosen` `#153b2b`/`#6bca92`/`#b8f5d3`;
   - pressed bits `#15352a`/`#6ec394`;
   - `--dpf-green` `#8dd3ab` and selected tree nodes `#173a2c`.

   Learner text names the colour: "Green fill: stored answer", "Green: final witness" and "Green ✓ nodes form the conditional witness".

   Fix: use amber or neutral fills with a ✓ or outline style for "stored" and "chosen". Keep one meaning per style, and update the notes.

6. [E] Labels break mid-word at 390 px in the state-family labs and figures (failure mode 9; `digit-choices-midword-break-390-32px.png`).
   - **Cause.** `.dpf-lab, .dpf-inline { overflow-wrap: anywhere }` (`dp-state-families-labs.css:13`). The skill specifically forbids this property for labels.
   - **Detected by `a4/midword.cjs`** (words whose glyphs span two lines):
     - "product" in `MatrixShapeFigure`;
     - "left"/"right" in all four `BalloonLastFigure` snapshots;
     - "Node", "Children", "Free", "selected" and "none" in the tree lab's table;
     - "ways", "digit", "padding", "bound" and "rejected" on the digit-choice buttons.

   Fix: remove `overflow-wrap: anywhere`. Let narrow labels wrap at spaces, and give the digit-choice buttons a two-line layout ("7" / "12 ways") with a minimum width.
7. [E] Lab drawings and tables scroll sideways.
   - **At 390 px:** the reward graph (312–468 / 294), LCS table (326–542 / 294), capacity strip (up to 775 / 294), cost matrix (382 / 294) and conditional tree (384–512 / 303).
   - **At 768 and 1280 px:** the capacity strip still scrolls for capacities ≥ 6 (706–775 / 678 at 1280). The default lab state (capacity 6) therefore hides cells at desktop width.
   - **Mitigation and residual problem.** The labs auto-scroll the active cell into view, but the source cell of a "read cap c−w" arrow can be off-screen at the moment it is read.

   Fix: wrap the capacity strip onto two rows, or size cells from the column. Keep source and destination in view together.

## Diagram and illustration gaps
1. **Call tree beside the dependency DAG (§1, material).**
   - **Call tree:** draw the plain recursive call tree of F(0) for four sessions, with every F(2), F(3) and F(4) occurrence drawn as a separate node (F(2) twice, F(3) three times).
   - **Collapse:** beside it, draw the same calls collapsed into the six-node DAG, with dashed lines joining each repeated call-tree node to its single DAG node.
   - **Arcs:** label the DAG arcs "skip → i+1" and "take r[i] → i+2" on the arcs themselves.

   Place it before `RewardDependencyLab`, so the lab becomes a stepping view of the right-hand drawing.
2. **The full 0/1 knapsack table (§5, material).** For items (2, 3) and (3, 4) and capacities 0–6:
   - draw the 3 × 7 grid K(i, c) with row labels "no items / item 0 / items 0–1";
   - for K(2, 6), draw two arrows into it: "skip" from K(1, 6) and "take +4" from K(1, 3);
   - mark the final 7 and its reconstruction path.

   Then show the compression: one row, with arrows from c−w in the old row. Descending order keeps those arrows pointing at unwritten cells, while ascending order makes K(·, 4) read the just-written K(·, 2) (the "6" case). The existing capacity strip can follow as the live version.
3. **Route graph for subset + endpoint (§7, material).**
   - **Graph:** draw the four vertices A–D with weighted edges (A–B 1, A–C 1, B–C 1, A–D 8, B–D 9, C–D 1).
   - **Two prefixes:** highlight the prefixes A→C→B (ends at B) and A→B→C (ends at C), both with visited mask 0111 and cost 2. Their next edges to D are 9 and 1, giving 11 versus 3.
   - **Mask label:** label each state as (mask 0111, endpoint).

   Reuse this graph in the lab: toggling bits shades the visited vertices, and the endpoint select outlines one vertex, instead of a matrix table.
4. **Edit-distance moves (§4, minor).** Currently a candidate table. For CAT → CUT, draw the 4 × 4 E(i, j) grid, with three arrows into one cell labelled delete (from above), insert (from left) and replace/keep (diagonal, cost 0/1). Show the optimal path through the grid.
5. **Weighted intervals with predecessor pointers (§2, minor).** `WeightedIntervalFigure` shows the A-versus-B+C contrast well. A second strip of finish-sorted jobs, with a curved arrow from each job to its compatible prefix p (B→0, C→1, A→0), would show the W(p) jump that the recurrence uses.
6. **LCS traceback arrows (§4, minor).** The table lab highlights dependencies of the selected cell but never draws the arrows. Overlay the witness trace as diagonal/up/left arrows on the table during "Start witness trace".
7. **Ordered versus unordered coins (§6, minor).** `CoinOrderFigure` is two lists of text sequences. Drawing the last-coin tree for amount 4 (with leaves 1→3 and 3→1) beside the denomination-outer table would make "outer loop decides what is counted" visible.

## Minor findings
1. [E] Fixed-pixel SVGs render small at desktop. The reward graph is `width=Math.max(310, …)` px with 12 px text; the expression tree and conditional tree are fixed width with 12 px text. At 1280 px they sit at roughly half the 23 px prose size. (Sideways scrolling is finding 7.)
2. [D] In-body checkpoints are printed by programmes or reachable in labs (these are in-body checks, not closing practice):
   - the matrix programme prints "[3, 7, 2, 5] => 72" and "[2, 2, 2, 2] => 16" for the checkpoint at `:229`, and the interval lab's note says "Try dimensions 3,7,2,5";
   - the digit programme prints "100 through 130: 17" for the checkpoint at `:288`;
   - the subset lab's note prints "D(7,B)=D(7,C)=2, but B→D costs 9 while C→D costs 1" for the checkpoint at `:183`.
3. [B] The run-instructions caution appears three times:
   - `:29` "save it as `dp_example.py`";
   - `:51` "Every program on this page is complete Python 3 … Save one as `dynamic_program.py`";
   - `:225` "copy the entire block into … `dp_example.py`".

   It is stated with two different filenames (failure modes 7 and 11). Keep one, in the opening.
4. [B] The reward lab note asks "Explain why a legitimate zero must still be cached". Good, but "cached" zero handling is taught only later in §2 (`:76`).

## Verified clean
- Blueprint coverage: all ten outcomes are taught, with proofs (exhaustive cases, acyclic order, state sufficiency), witness recovery and stated cost models, including the pseudo-polynomial caution.
- Necessary conditions are retained:
  - right/down moves for grid acyclicity;
  - positive weights for update direction;
  - additive cost for subset-endpoint dominance;
  - fixed boundary for interval splits;
  - no cross-child edges for tree DP;
  - the tight-and-equality update in digit DP.
- Closing practice "segmentation" and "count cheapest routes": answers are not in the body, programme output or a reachable lab state. The grid lab uses a fixed grid, so 2 × 2 inputs are not reachable.
- No raw `_`/`^`/TeX in the rendered text.
- Next-topic bridge (range queries) and annotated sources are present.

## Corrections

Fixer: topic author, 2026-11-28 (mode improve, scoped to this record). Source changed:
- `src/learn/data/topics/dynamic-programming-states-transitions-optimization.jsx`;
- `src/learn/components/lesson-labs/DynamicProgrammingDrawings.jsx` (new: drawings, shared suffix graph and route graph, topic colour mapping in its header);
- `DynamicProgrammingLabs.jsx`, `dynamic-programming-labs.css`, `DpStateFamiliesLabs.jsx`, `dp-state-families-labs.css` (rewritten).

Models, programmes, practice dataset and blueprint are unchanged.

### Material findings

1. **Practice leaks (D).**
   - **Exercise 4** now asks for counterexamples to three different optimizations, none worked in the body:
     - descending capacities for the *unbounded* knapsack: reusable item (4, 7), capacity 8 gives 14, descending gives 7;
     - memoizing `lcs(i, j)` under the key i alone: AA / BAB, true length 1, the i-only cache returns 2 because `lcs(1, 1)` reuses the value stored by `lcs(1, 2)`;
     - returning tails as the witness for a *nondecreasing* subsequence: [2, 6, 6, 1] leaves tails [1, 6, 6].
   - **Exercise 2** is now “exactly two shifts”, with new numbers and a new context:
     - bonuses [6, 2, 8, 1, 5] give 14 at [0, 2], while the free optimum is 19 at [0, 2, 4];
     - [4] is impossible;
     - [−4, −1, −6, −2] gives −3 at [1, 3].
   - **Body checkpoint.** The §2 checkpoint that supplied F(i, k) and its impossible base is replaced by the open question alone, with a forward pointer to the exercise. The state design now lives only in the exercise solution.
   - **Lab reach.** The reward lab shows only the free recurrence. For the new bonuses its values are 19, 13, 13, 5, 5, 0, 0, so 14 is not shown.
   - **Check.** `practice_leak_check.py` in this folder recomputes every stated answer by brute force. It searches the body, every figure and lab source, and all programme output for the answer and setup phrases, and checks the reward-lab reach. It passes.
2. **Missing canonical pictures (C).** See diagram gaps 1–3 below. All three are now drawn.
3. **Page overflow (E).** Prose lists and tuples now have spaces after commas. Changed: “120, 123, …”, “W(i) = max(W(i−1), v + W(p))”, “count(999) = 9 + 81 + 648 = 738”, “(position, tight, started, previous)”, “(best_cost, optimal_count)”, the old `(index,remaining_count)` (removed with exercise 2), and the matrix and split lists. The page-level scan reports 0 px overflow at 390, 768 and 1280, with solutions both closed and open.
4. **Card chrome and crowded labs (C).**
   - **Frames and headings.** All `.dp-lab`, `.dpf-lab`, `.dp-inline` and `.dpf-inline` frames, fills, `h3` and `h4` headings are gone. Each lab is an inline section whose title is a visually hidden accessible name. A lead sentence before every lab states its question, and the lab notes became prose after the lab.
   - **Layout.** Each lab shows its drawing first, then its controls, then one live status sentence.
   - **Interval lab.** Split as proposed:
     - the lab keeps the factor row, the cost table, the split band, one control row (dimensions, Apply, final split, Reset) and the status;
     - the expression tree and postorder recovery moved to a new static `SplitTreeFigure` at “A split tree is a plan”. It shows circled execution order and the costs 72, 36, 96.
   - **Tree lab.** The postorder buttons, the `h4`, the child-request boxes and the table were removed. Their content is one status sentence: F(v, 0), F(v, 1), the skip/take sums and the postorder.
5. **Green (C).**
   - **Removed.** Every green or olive value is gone: `.dp-node-known`, `.dp-chosen`, the pressed bits, `--dpf-green`, `.dpf-selected-node`, `.dpf-emphasis` and the olive child-request rule.
   - **New mapping** (header of `DynamicProgrammingDrawings.jsx`, following the Algorithms vocabulary):
     - amber outline: the state being written;
     - dashed amber: the states it reads;
     - blue: pending calls and the witness or path;
     - light neutral fill: a stored answer;
     - dashed and dimmed: unknown or out of scope;
     - hatched with ×: blocked.
   - **Learner text.** The colour notes in the text were rewritten to match.
6. **Mid-word breaks (E).**
   - **Wrapping.** `overflow-wrap: anywhere` is gone. Labels are `white-space: nowrap`, and rows wrap at item boundaries.
   - **Recomposed elements.**
     - Digit-choice buttons now have two lines (“7” / “12 ways”) in an auto-fill grid.
     - Balloon sentinels say “end”.
     - The matrix figure is an SVG.
     - The tree table is gone.
   - **Check.** The reviewers' word-break check (copied to the scratch folder and pointed at port 5988) reports no broken words; see Evidence.
7. **Sideways scrolling (E).** No drawing or table scrolls at any width.
   - **Reward graph.** Uses the shared suffix graph. It is laid out in a row when the column fits it at 12 px or larger, and in a column otherwise.
   - **LCS table.** Fits the column.
   - **Capacity strip.** Now a wrapping grid: source and destination are always in view, and the auto-scroll code is gone.
   - **Subset lab.** The cost matrix is replaced by the route graph.
   - **Tree lab.** Lays out at most seven nodes in 52-unit columns; the input is limited to seven weights.
   - **Interval table.** Sizes its text from the container.
   - **Check.** The sweep reports no scrolling element in any state.

### Diagram and illustration gaps

1. **Call tree beside the dependency graph (§1).** Added `CallTreeFigure`, placed before the reward lab:
   - **Call tree.** The full 15-call tree.
   - **Dependency graph.** The six-state graph, with “skip” and “take” written on the arcs and ×k under each state counting the call-tree nodes it merges.
   - **Identity.** Repeated F(2) and F(3) carry one identity hue each in both drawings, and base suffixes are dashed. The panels stack at narrow widths, so the proposed dashed connector lines were replaced by these identity hues and counts: connectors cannot cross stacked panels.
   - **Lab.** The reward lab now draws the same graph component and steps through it, so it is the stepping view of that drawing.
2. **Full 0/1 knapsack table (§5).** Added `KnapsackTableFigure`:
   - the 3 × 7 table with row labels “no items / item 0 / items 0–1”, with item 0 in rose and item 1 in violet;
   - “skip” and “take +4” arrows into K(2, 6) = 7;
   - the blue reconstruction path K(2, 6) → K(1, 3) → K(0, 1).

   `CompressionFigure` follows with the one-array passes:
   - descending writes 4, 3, 2, and every arc reads the old row;
   - ascending writes 2, 3, 4, and step ③ “reads new 3”, so capacity 4 becomes 6.

   The live capacity lab comes after both drawings.
3. **Route graph (§7).** Added `RouteGraph`, which draws:
   - vertices A–D with their edge costs on the edges;
   - bit labels “bit i = 0/1”;
   - visited vertices filled and the endpoint ringed in amber;
   - the cheapest prefix in blue and the next edges in dashed amber.

   `RoutePrefixFigure` uses it to show A → C → B and A → B → C as (mask 0111, endpoint B or C), cost 2, continuing to D for 11 and 3. The subset lab reuses the graph instead of the cost matrix. Its bit buttons and endpoint select sit under the drawing, and the lab moved after the D(mask, v) definition and the relaxation rule.
4. **Edit-distance moves (§4, minor).** Added `EditDistanceFigure`:
   - the 4 × 4 E(i, j) grid for CAT → CUT;
   - delete +1 from above, insert +1 from the left and keep T +0 on the diagonal, all into E(3, 3) = 1;
   - the blue optimal path: keep C, replace A → U, keep T.
5. **Weighted-interval predecessors (§2, minor).** Added `WeightedPredecessorFigure`:
   - jobs in the programme's finish order, B, A, C (the tie at 5 broken by input index);
   - p-arrows B → 0, A → 0 and C → 1;
   - W values 0, 4, 10, 10;
   - A outlined as the kept job.
6. **LCS traceback arrows (§4, minor).** During the witness trace, visited cells get a blue outline and a corner arrow (↖ keep, ↑, ←) showing the move taken.
7. **Ordered versus unordered coins (§6, minor).** `CoinCountFigure` replaces the two text lists:
   - the last-coin tree for amount 4, whose three leaves read 3 → 1, 1 → 3 and 1 → 1 → 1 → 1;
   - beside it, the kind-by-kind table H(i, t), with H(2, 4) = H(1, 4) + H(2, 1) = 2 drawn as “no 3” and “add one 3” arrows.

   The figure is placed after both recurrences are defined, because it displays H values.

### Minor findings

1. **Fixed-pixel SVGs (E).** Every SVG now uses a viewBox and grows with the reader's text size until the column limits it. At 1280 and 768 with a 32 px default font, the smallest label is 28 px, against 14.8 px at 390.
2. **In-body checks printed by programmes or labs (D).**
   - **Matrix checkpoint.** Now uses [6, 4, 1, 5] (left 54 against right 140) and the tie [3, 3, 3, 3] (54). The lab note “Try 3,7,2,5” is gone.
   - **Digit checkpoint.** Now uses [300, 330]: 24 values with all digits distinct.
   - **Adjacent-digit variant.** Moved to the same range so the comparison stays consistent: 27, with 303, 313 and 323 newly legal.
   - **Subset checkpoint.** Its old answer (11 against 3) is now taught by the figure. The checkpoint instead asks which of A → B → C → D (3) and A → C → B → D (11) may be discarded, and what a charge depending on the previous two vertices would require.
   - **Lab notes.** The subset lab's printed note is gone.
3. **Run-instructions caution (B).** Stated once, in the opening. The `dynamic_program.py` sentence and the §-interval paragraph are removed.
4. **Cached zero (B).** The note “Explain why a legitimate zero must still be cached” is removed. The prose after the reward lab now asks only to observe that all-negative input stores 0. Zero-versus-unknown is still taught in §2.

Also: the missing space in “121 and122” is fixed (that sentence was rewritten). Identifiers in prose are set in `<Code>`, including `next_mask`, `next_one`, `next_two`, `best_cost`, `optimal_count`, `cell_cost` and the `next_tight` assignment.

### Recomputed values

All values were recomputed with Windows CPython 3.12, `-B` (scripts in the scratch folder `fixdp/nums*.py`, `lcsbug.py`, plus `practice_leak_check.py`):
- the exercise answers above;
- the call counts (15; F(2) ×2, F(3) ×3, F(4) ×5, F(5) ×3);
- the knapsack rows [0…0], [0, 0, 3, 3, 3, 3, 3], [0, 0, 3, 4, 4, 7, 7];
- the E grid [[0, 1, 2, 3], [1, 0, 1, 2], [2, 1, 1, 2], [3, 2, 2, 1]];
- the W values [0, 4, 10, 10] with p = 0, 0, 1;
- the H rows;
- the split costs 72, 36, 96 = 204;
- the digit ranges 24 and 27;
- the matrix checkpoint 54 / 140 / 54;
- the ascending capacity-6 witness [0, 0, 0] = 9.

### Evidence

All checks below ran against the production build `dist-fix-dp`, served on port 5988, in an Edge persistent profile with `default_font_size` 32. The computed root font was 32 px at 1280×900, 390×844 and 768×1024.

- **`fixdp/check.cjs` → `check.json`:**
  - page overflow 0 px at all three widths, with solutions closed and open;
  - no scrolling elements;
  - no `undefined`/`NaN`/`null`/`Infinity`;
  - no console errors;
  - no SVG label under 12 px, outside its drawing, overlapping another label, crossing its own box or crossed by a stroke.

  The raw-notation scan reports only underscores inside table strings of code (`next_tight = …`, the bitmask table), not notation.
- **`fixdp/sweep.cjs` → `sweep.json`:** all eight labs driven through their ranges at all three widths: 2430 states, 0 findings. The checks covered page overflow, scrolling, text past the lab or its box, SVG labels and literal values. The sweep ran on the build before two final text-only edits; `check.cjs` and the word-break check ran on the final build. The compact summary is `fix-results.json` in this folder.
  - **Reward lab:** seven input sets, including ±20/−9, eight values and invalid input, × both orders × every step.
  - **Grid lab:** cumulative blocking of every cell, with Finish and trace.
  - **LCS lab:** six input pairs, every cell, and traces to the end.
  - **Capacity lab:** 9 capacities × 2 orders × every update.
  - **Subset lab:** all 16 masks × 4 endpoints.
  - **Interval lab:** five dimension lists, every cell × every split.
  - **Tree lab:** six weight lists × three shapes × every root × parent on/off.
  - **Digit lab:** six bounds, walking the first and last enabled digits.
- **Word-break check** (`fixdp/wb2.cjs`):
  - it is the reviewers' word-break test, extended to text inside buttons, and runs on every figure and lab in default and longest-printing states at three widths: 132 roots, no broken words;
  - the copied `closure/wordbreak.cjs` aborted when a lab re-rendered its select, so `wb2.cjs` replaces it;
  - two earlier hits were legitimate hyphen breaks (“length-3”, “(0–999999)”), and that text was reworded anyway.
- **Screenshots** were looked at for every figure and lab at 390, 768 and 1280 (`fixdp/shots-final/`). Two are retained here: `call-tree-dag-390-32px.png` and `route-graph-lab-390-32px.png`.
- `node scripts/find-jsx-comma-text.mjs` on the four changed `.jsx` files reports no findings.

### Still open

- Implementation is set to in-progress in the ledger proposal, pending the closure review.

## Closure

Closure reviewer: independent (the original reviewer), 2026-11-28. Checked on http://localhost:4796 (`dist-review2`), rebuilt at 00:22 after the last topic-source change at 00:15.

Verdict: **ACCEPT, with two minor items**. All seven material findings, all three material diagram gaps and all minor findings are closed. The two items below are new minor label-fit defects. They do not block closure, but should be fixed.

### What I checked
- **Setup.** Edge persistent profile with `default_font_size` 32. Computed html was 32 px at 1280×900, 390×844 and 768×1024. Scripts are in `scratchpad/closure/a4c/`.
- **Page (`capture.cjs`, `textwide2.cjs`):**
  - page overflow is 0 px at all three widths, both with solutions closed and with every `details` opened;
  - nothing scrolls sideways except shared code blocks and `LessonTable` headers;
  - no console errors;
  - no undefined/null/NaN/Infinity and no raw TeX.
- **Narrow bar (`minfont3.cjs`, all 22 figures and labs).** At 390 px every visual is ≥ 12.0 px. The capacity strip's "empty" and the interval table's header sit at exactly 12.0. Most drawings are 14–17 px. At 768 px every visual is ≥ 20.3 px.
- **Mid-word breaks (`midword.cjs`, 390, every figure and lab).** None; `overflow-wrap: anywhere` is gone.
- **Lab sweep (`sweep.cjs`, plan `dp-plan.json`, 1280/390/768, on the final build):**
  - reward lab: default, empty, seven values ±20/−9, all-negative and invalid input, in both orders, every step;
  - grid lab: every cell blocked cumulatively, plus the trace;
  - LCS lab: default with every cell, ABCDEF/FEDCBA, empty/empty and invalid input, with witness traces;
  - capacity lab: all 9 capacities × both orders × every update;
  - subset lab: every bit toggled three times × every endpoint;
  - interval lab: default and a seven-matrix chain with every cell, [4, 3] and invalid input;
  - tree lab: default, seven weights, empty, single and eight weights (rejected); every shape × root × parent state;
  - digit lab: bounds 213, 999999 and 0, plus an invalid bound; digit choices appended to the end.

  Results:
  - no text outside its drawing;
  - no stroke through a label;
  - no overflow or scrolling;
  - validation messages are correct.

  The only flags are glyph-box overlaps of stacked labels inside the suffix-graph nodes ("F(i)" over its value). I inspected these: they are not visible overlaps. The "click-fail" entries are disabled buttons at the end of a path.
- **Drawings read at 390.** All are unframed and green-free, consistent with the section vocabulary, and each sits before its walkthrough:
  - the call tree with the dependency graph;
  - the reward suffix graph in its column layout;
  - the weighted predecessor strip;
  - the grid, LCS and edit-distance grids;
  - the knapsack table and compression passes;
  - the coin tree with the H table;
  - the route prefixes and the route-graph lab;
  - the tails figure, matrix shapes, split tree, balloons, the conditional tree and the digit figures.
- **Fixer's question on the call-tree connectors.** The replacement works. In `closure-call-tree-dag-390-32px.png`, the repeated F(2) is rose and F(3) violet in both stacked panels. Each graph node carries its call count (×1, ×1, ×2, ×3, ×5, ×3). Following one state from the tree to the graph is immediate without lines, and lines could not cross stacked panels anyway. This closes diagram gap 1.
- **Numbers recomputed independently** (`dp-check.py`, Python 3.12, `-B`):
  - exactly-two answers: [6, 2, 8, 1, 5] → 14 at [0, 2]; [4] impossible; [−4, −1, −6, −2] → −3 at [1, 3];
  - the i-only LCS cache on AA / BAB returns 2 against a true 1;
  - unbounded descending capacity 8 gives 7 against 14; nondecreasing tails for [2, 6, 6, 1] are [1, 6, 6];
  - call counts 15 = 1 + 1 + 2 + 3 + 5 + 3;
  - knapsack rows [0…0], [0, 0, 3, 3, 3, 3, 3], [0, 0, 3, 4, 4, 7, 7];
  - E grid for CAT→CUT ending at 1;
  - digit ranges 24 and 27;
  - matrix checkpoint 54 / 140 and the tie at 54.
- **Leaks.** The new exercise inputs appear only in the exercises. The reward lab shows only the free recurrence, so 14 is not reachable. The old checkpoint answer for F(i, k) is gone from the body.
- **JSX:** `node scripts/find-jsx-comma-text.mjs` on the topic and the three component files: no findings.

### Remaining (minor)
1. **`WeightedPredecessorFigure`.** The bold "W(2) = 10" and "W(3) = 10" labels run to their boxes' borders and touch the stroke at every width, because the font scales with the boxes (`closure-weighted-W-label-tight-zoom.png`). Fix: widen the four boxes by about 10 viewBox units, or set the W line one step smaller.
2. **Suffix-graph base nodes.** In the suffix graph (the `CallTreeFigure` graph and the reward lab), the "empty" label's descenders sit on the dashed bottom border of the base nodes F(4)/F(5), and of F(7)/F(8) for seven rewards (`closure-suffix-empty-label-tight-zoom.png`). Fix: add about 4 units of node height, or raise the third line.

Evidence: `closure-call-tree-dag-390-32px.png`, `closure-route-prefixes-390-32px.png`, and the two zooms above (this folder).

### Coordinator follow-up (2026-11-28)

Applied both closure minor items in DynamicProgrammingDrawings.jsx: WeightedPredecessorFigure boxes are 82 units wide on an 86-unit pitch (viewBox 344), so the bold W labels clear their borders; suffix-graph node lines start 1 unit higher with a 17-unit gap, so "empty" descenders clear the dashed base border. Recheck requested.

## Closure recheck (2026-11-28)

Closure reviewer: independent. Checked on http://localhost:4796, rebuilt at 01:40 after the coordinator's edit to `DynamicProgrammingDrawings.jsx` at 01:37. I used an Edge profile with a 32 px default font.

1. **`WeightedPredecessorFigure` W labels: closed.** At 390, 768 and 1280 px, "W(2) = 10" and "W(3) = 10" now sit inside their boxes with a clear margin to the stroke (`recheck-weighted-W-390-32px.png`).
2. **Suffix-graph "empty" labels: closed.** The descenders now clear the dashed bottom border of the base nodes:
   - in the call-tree figure's dependency graph, F(4) and F(5) at 390 px (`recheck-calltree-empty-zoom-390.png`);
   - in the reward lab with seven rewards, F(7) and F(8) in the 390 px column layout (`recheck-seven-empty-zoom-390.png`) and in the 1280 px row layout.

Verdict: **ACCEPT**. No items remain open.
