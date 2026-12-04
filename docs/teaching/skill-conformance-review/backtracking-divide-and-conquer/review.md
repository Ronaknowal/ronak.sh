# Backtracking & Divide-and-Conquer — skill-conformance review

Reviewed: 2026-11-27, source as of commit 3f426dcd plus working tree. The lesson files have no working-tree changes:
- `backtracking-divide-and-conquer.jsx`;
- `BacktrackingDivideLabs.jsx`, `backtracking-divide-labs.css`;
- `backtracking-divide-models.js`, `backtracking-divide-examples.js` and the practice dataset.

Reviewer: independent.
Verdict: material improvements

The reasoning is strong and specialist-complete:
- decision trees versus subproblem decomposition;
- choose/explore/unchoose with copy-versus-reference;
- coverage, disjointness and termination of the include/exclude tree;
- safe pruning stated as "every completion fails", with the signed-value counterexample;
- identity rules for duplicates (frequency table) and reuse (start index), and progress by remaining sum;
- N-Queens diagonal keys;
- path-local `used` sets with `finally` restoration;
- branch-and-bound and memo-key boundaries;
- strict inversion counting with left-first ties;
- the four-field maximum-subarray summary with its Θ(n) recurrence.

All 9 programmes reproduce their output, and all stated numbers recompute.

The weaknesses:
- **Narrow bar.** The two main drawings fail it at every width: subset-tree branch labels are 11 px, and chessboard coordinates are 10 px.
- **Page overflow.** One unbreakable prose formula causes 184 px of page-level overflow at 390 px.
- **Practice leak.** Exercise B is answered by the body and the summary lab.
- **Text-only ideas.** Several core ideas are taught only in prose: the crossing-inversion count, the permutation/duplicate tree, and the word-search path state.
- **Card chrome.** Every lab carries eyebrow banners and titles.

**No section visual vocabulary.** No visual vocabulary exists for Algorithms. Drawings were judged against `references/visuals-and-labs.md`, and against the conventions proposed in `linked-lists-stacks-queues/review.md`:
- identity hue per item across views;
- the active operation as an outline;
- amber pointer tags;
- the stack drawn as a column.

Where the lesson meets them:
- The decision tree uses an amber outline for the current call, which matches.
- The board uses a dashed red line for attacks, a reasonable state style.

Where it does not:
- **Item identity.** The same input positions have no identity colour between the "Shared path now" chips, the tree's take/skip labels and the saved-answer list.
- **Call stack.** The pending call frames are shown as a table rather than a stack column (see diagram gap 4).

## Evidence

Rendered page: http://localhost:4799/learn/topic/backtracking-divide-and-conquer (fresh production build).

**Captures.** Edge persistent profile with `default_font_size` 32. Computed `html` font size was 32px at 1280×900, 390×844 and 768×1024. Captures were taken of all three labs, the subset tree, the board and the inversion figure at each width (`scratchpad/review/a4/bd/cap/`).

**Lab sweep at all three widths** (`a4/sweep.cjs`, plan `a4/bd/plan.json`):
- **Subset lab:** default, empty, [9, 9, 9] target 30, [1, 1, 1] target 2, invalid input; both pruning states; every event stepped.
- **Queens lab:** both board sizes, every event to the end (540 states).
- **Summary lab:** default, eight negatives, one value, [0, 0] and an out-of-range value; every split-tree node clicked under every highlight option.

Sweep results:
- No console errors and no NaN/undefined/raw TeX.
- Validation messages are correct.

**Narrow bar** (`a4/minfont3.cjs`, which also measures labs marked with `data-bd-lab`), at 390, 768 and 1280 px.

**Overflow** (`a4/textwide2.cjs`, a text-node scan excluding scrolling and clipping parents).

**Code** (Windows CPython 3.12.8): all 9 examples match. Recomputed independently:
- [3, 1, 2, 1] has 4 inversions;
- the [-2, 4, -1, 3, -5, 2] summaries;
- Exercise C's [1, 3, 0, 2] with 3 inversions;
- Exercise D's ABABX grid: path 1 dead-ends at (1, 0); path 2 finishes via (0, 1) → (0, 2).

**JSX:** `node scripts/find-jsx-comma-text.mjs` on the topic and lab files: no findings.

## Material findings
1. [E] Two drawings put labels below 12 px at every width.
   - **Measured (`minfont3.cjs`):**
     - The subset decision tree's take/skip labels are fixed `font-size: 11px` (`.bd-choice-label`): 14 of 50 labels are under 12 px at 390, 768 and 1280.
     - The chessboard's square coordinates ("0,0" … "4,4") are fixed `10px` (`.bd-square small`): 16 of 46 at 4×4, more at 5×5.
   - **Scrolling.** The tree SVG has a fixed pixel width (`style={{width: layout.width}}`, 560 px for three items) and scrolls sideways at 390 px (560 / 350).
   - **Desktop scale.** At 1280 px the same 560 px drawing sits beside 23 px prose with 11–16 px labels (`subset-tree-11px-labels-1280-32px.png`, `queens-10px-coordinates-390-32px.png`).

   Fix:
   - Size the tree from a `viewBox` with labels ≥ 12 px at 390 (≈ 0.75 em). For three items, recompose it to show one level per row with branch labels on the edges.
   - Give square coordinates in em, or drop them and label the board's rows and columns once along its edges.
2. [E] Page-level horizontal overflow of 184 px at 390 px (`recurrence-page-overflow-390-32px.png`).
   - **Responsible element:** the §6 paragraph at `:104`. Its single unbreakable token "T(n)=T(floor(n/2))+T(ceil(n/2))+Θ(n)," ends at x = 574.
   - **Smaller sources:**
     - "arithmetic/comparisons." (`:126`, x = 393);
     - "(cell,index,frozenset(used))." in Exercise D's solution (`:159`, x = 462, when opened).

   Fix: put formulas in `<Code>` with allowed break points, or space the operators (`T(n) = T(⌊n/2⌋) + T(⌈n/2⌉) + Θ(n)`). Write "arithmetic and comparisons".
3. [D] Exercise B (`:142–147`) is answered on the page (failure mode 16).
   - **The task:** "witness for [-2,4,-1,3,-5,2], an all-negative input and [0,0], earliest start then earliest end".
   - **In the body:** "answer is 6 from [4,-1,3]" (`:112`) and "For [-8,−3,−6], the best nonempty answer is −3" (`:123`).
   - **In the lab:** `SubarraySummaryLab` uses exactly that tie rule ("Equal sums choose the earliest start, then earliest end"). It accepts every listed input (values −9…9) and prints "best sum 6, interval [1, 4)", −3 on [1, 2) and 0 on [0, 1). The solution itself says "the browser model provides a worked implementation to inspect afterward".

   Fix: change the inputs beyond the lab's reach (more than eight values or values beyond ±9), or ask for a different tie policy (latest end, or shortest interval).
4. [C] Core mechanisms taught only in prose or formatted text (failure modes 3 and 15). See diagram gaps 1–3.
   - **Inversion figure.** The crossing count, the lesson's divide-and-conquer centrepiece, has one figure: `InversionBoundaryFigure`. It shows two rows of boxed numbers and the pairs as text "(2, 1) (6, 1) (8, 1)", with no drawn connection from the right head to the left values it settles. Its 32 px digits overflow the fixed 44 px boxes vertically.
   - **Missing pictures.** The mergesort recursion with counts per node, the permutation tree with duplicate branches avoided, and the word-search path are never drawn.
5. [C] All three labs and the inline figure carry card chrome, and the labs are crowded (failure modes 1 and 4).
   - **Banners and titles.** Each lab has an uppercase eyebrow banner ("INVESTIGATION · CHOOSE, EXPLORE, UNDO") and an `h3` title. The figure also has an `h3` ("A smaller right value settles several pairs at once"), and all are fenced by `border-block` rules.
   - **Subset lab:** two inputs, a checkbox, Apply, Reset, and Previous / Next / Next solution / Finish, all above the tree. It adds a status box, a path strip, an answers strip and a "pending call frames" table, which scrolls sideways at 390 px (550 / 350).
   - **Summary lab:** it shows the selected node's summary table twice ("Left/Right" tables plus "Selected result").

   Fix:
   - Remove eyebrows and `h3`s, and put each question in the prose before the lab.
   - Move the step row under the tree, and fold "Reset example" into Apply.
   - Drop the duplicate "Selected result" table when a parent is selected.
   - Draw the call stack (diagram gap 4) instead of tabulating it.
6. [C] Green and olive fills against the theme rule:
   - accepted leaves `#354c29`/`#abc48c`;
   - selected array cells `#34462a`/`#adc194`;
   - chessboard squares `#252e20`/`#12190f`;
   - path chips `#252b1f`;
   - tree circles `#1c221b`/`#829476`;
   - olive borders `#667259`, `#3d4535`, `#708064`.

   Move them to neutral/amber. Accepted leaves can use a filled amber ring plus a ✓, keeping the dashed red outline for pruned branches.

## Diagram and illustration gaps
1. **Crossing inversions during one merge (§6, material).** Currently: boxed values with pairs as text.
   - **Halves:** draw the two sorted halves [2, 6, 8] | [1, 5, 7] as cells.
   - **First event:** when the right head 1 is emitted, draw three arcs from 1 to 2, 6 and 8, labelled "+3 = middle − i".
   - **Second event:** 5 is emitted after 2, with arcs to 6 and 8 only, "+2".
   - **Merged row:** the output row grows below.

   Pair it with a small recursion tree of [3, 1, 2, 1] showing each node's (sorted, count) return. This makes "wholly left, wholly right, crossing" visible and ties to the summary lab's split tree.
2. **Permutations with repeated values (§4, material).** Currently: prose only. For [1, 1, 2]:
   - **Position-based tree:** draw it with the two 1s as separately coloured occurrences 1ₐ and 1ᵦ, and its six leaves spelling three distinct sequences twice. Mark the duplicates.
   - **Frequency tree:** beside it, draw the frequency-table tree (counts {1:2, 2:1} on each node) with exactly three leaves.

   This shows "avoid duplicate branches at their source". A smaller version with the start-index rule can show combinations with reuse ([2, 3, 5] → 8), where [3, 2, 3] is never generated.
3. **Word search: path-local `used` (§5, material).**
   - **Board:** draw the 2×2 board [[A, B], [B, A]] with the ABA witness path (0,0) → (0,1) → (1,1) as numbered arrows, and its `used` cells shaded.
   - **Failed extension:** the attempted fourth step back to (0,1) is struck out.
   - **Second panel:** Exercise D's 2×3 grid with the two ABA prefixes ending at the same cell, to show why (cell, index) is not a complete key. Place the first panel before the `wordSearch` programme. The exercise can then ask for a new grid.
4. **Call stack beside the decision tree (§2, minor).** Replace the "pending call frames" table with a vertical stack column (top marked) whose frames light the corresponding tree path. This follows the stack-as-column convention proposed in the linked-list review.
5. **Decision versus decomposition (§1, minor).** §1's contrast table could be a pair of tiny trees:
   - red/blue include-exclude (four leaves = four answers);
   - [3, 1, 2, 1] split into halves (two children whose results combine).

## Minor findings
1. [E] Subset-tree take/skip labels sit on the child edges. Lines run through every label box at all widths; an opaque backplate masks them. They read acceptably, but placing the labels beside the edge midpoint would avoid the masking and make "left = take" visual.
2. [D] In-body checkpoint answers are reachable states in the labs: "both halves contain a 4" (§6) is typable as [4, 4] in the summary lab, for example. These are in-body checks, not closing practice.
3. [E] The summary lab's split tree is fixed at `values.length * 64` px and scrolls at 390 px for six or more values (384 / 350, and 512 / 350 for eight).
4. [B] The lab note "Left = take; right = skip" uses left/right for tree branches. That is correct at every width, but "upper"/"lower" is not needed. No panel-direction wording problems were found.
5. [D] Guided practice: the Foundation set (78, 47, 39) reconstructs the lesson's own programmes. The `focus` text could say "after closing the lesson code".

## Verified clean
- Blueprint coverage: all seven outcomes are taught, with proofs of soundness, completeness, restoration and termination for each search, and output-sensitive costs stated with their models.
- Necessary conditions are retained:
  - positive values for pruning and for termination with reuse;
  - path-local membership;
  - left-first tie for strict inversions;
  - nonempty subarray contract;
  - n = 0 conventions.
- Practice A, C and D: answers are not in the body or programme output and are not reachable lab states.
- Labs: no console errors, no NaN/undefined, valid states at every tested input including empty and out-of-range, and both board sizes traced to completion.
- No raw `_`/`^`/TeX in the rendered text.
- The bridge to Greedy and the DP forward reference are present.

## Corrections

Fixer: topic author, 2026-11-27. Files changed: `src/learn/data/topics/backtracking-divide-and-conquer.jsx`, `src/learn/components/lesson-labs/BacktrackingDivideLabs.jsx`, `src/learn/components/lesson-labs/backtracking-divide-labs.css`, `src/learn/data/backtracking-divide-models.js` (`subsetTree` layout only), `src/learn/data/practice/backtracking-divide-and-conquer.js` (Foundation introduction). New: `src/learn/components/lesson-labs/BacktrackingDivideFigures.jsx`. Checks: `checks/verify_fixes.py` (recomputes every new number; output `checks/verify_fixes.json`), `checks/leak_scan.py`, `checks/browser-results.json`.

### Material findings

1. **Narrow bar.** The subset tree is now a fixed 340-unit `viewBox` scaled to the column (no fixed pixel width, no scroll container). Take edges carry "+value" in the position's identity hue and skip edges "+0", placed beside the edge midpoint, outward, clear of the line. The chessboard has no per-square coordinates; row and column numbers sit once along its edges in rem text. Measured with a real 32 px default font (Edge profile): smallest text per drawing/lab at 390 px is 13.4 px in every figure and the subset lab, 25.6 px in the queens lab and 12.0 px in the summary lab's split-tree buttons (clamped); 0 labels under 12 px at 390, 768 and 1280. The lab sweep (1154 states at 390, 651 at 768 and 1280) never went below 12.0 px.
2. **Page overflow.** Formulas are spaced with floor/ceiling symbols (`T(n) = T(⌊n/2⌋) + T(⌈n/2⌉) + Θ(n)`, same for the Θ(1) recurrence); "arithmetic/comparisons" → "arithmetic and comparisons"; "path/used/stack", "total-order/strict-inversion" reworded; Exercise D's key is in `<Code>` with spaces. Page-level overflow is 0 px at 390, 768 and 1280, including every swept lab state; the only sideways scrollers are code blocks.
3. **Practice leak (Exercise B).** New tie policy (longest interval among the maximum sums, then earliest start) and new arrays [10, 0, −10, 10], [−12, −7, −7, −15], [0, −11, 0, 0]. Each has a value outside the summary lab's −9…9 range, and for two of them the lab's earliest-start/earliest-end rule gives a different interval. The solution no longer points to the browser model. Answers recomputed by brute force and by the four-field combine under the new comparator (plus 3000 random arrays), `verify_fixes.py`. `leak_scan.py` finds no Exercise B or D setup or answer in the body, figures, lab source or programme output.
4. **Missing pictures.** Added real drawings, each before its walkthrough: `InversionSplitFigure` (recursion on [3,1,2,1], each call returning sorted region and count = left + right + crossing), `CrossingMergeFigure` (halves [2,6,8] | [1,5,7], three merge moments with lines from the emitted right head to every remaining left value, "+3/+2/+1 = middle − left", output row, crossing 6), `PermutationTreesFigure` (position tree with 1₀/1₁/2₂ identity hues and three dimmed "repeat" leaves; frequency tree with three leaves), `WordPathFigure` and `MemoKeyFigure` (see gaps 2 and 3). The old boxed-number `InversionBoundaryFigure` is removed.
5. **Card chrome.** All three labs are inline: no eyebrow, no h3 or h4, no border; the title is the section's `aria-label`. Each lab's question is a lead sentence in the prose before it. Order is drawing → one control row → stepper → live sentence. "Reset example"/"Reset array"/"Restart trace"/"Apply board" are gone (Apply with the example values restores it; the board size applies on change). The pending-frames table is replaced by a drawn stack column (gap 4). The summary lab shows Left/Right child tables plus the five combine lines for a parent, and a "Selected leaf" table only for a leaf.
6. **Green/olive.** Every fill and border is now charcoal/sand, amber (current, solution ring + ✓ stroke, selected), blue (path/pending), rose/violet identity hues, or dashed-dim (pruned, finished). No green or olive values remain in the topic CSS.

### Diagram gaps

1. Crossing inversions: drawn as specified, with the [3,1,2,1] recursion tree before it (finding 4).
2. Permutations with repeated values: drawn for [1,1,2] (finding 4). The optional combinations-with-reuse tree was not added; §4's prose and programme cover the start-index rule, and the review marked it optional.
3. Word search: `WordPathFigure` (board [[A,B],[C,A]] from the programme, numbered path arrows, used cells blue, the fourth step back to (0,1) struck out) sits before the `wordSearch` programme. `MemoKeyFigure` draws the ABABX grid's two ABA prefixes ending at (1,1) with their continuations, at the memoization paragraph. Exercise D therefore has a new grid (rows [C,A,T], [A,T,A], [T,O,D], word CATATO), with its two conflicting states found by exhaustive search in `verify_fixes.py`.
4. Call stack: a vertical column, top marked TOP and amber, waiting frames blue; the same calls have blue outlines and blue edges in the tree.
5. Decision versus decomposition: `BranchKindsFigure` in §1 (red?/blue? take/skip tree with four leaves; [3,1,2,1] split into halves returning 1 and 1, parent 1 + 1 + 2 crossing = 4). The table is kept for the binary-search row.

### Minor findings

1. Edge labels now sit beside the edge midpoint, outward; no backplate. Stroke-through scans found no line through any label in figures or labs.
2. Not changed: in-body checkpoints ("both halves contain a 4") stay reachable in the summary lab. They are in-body checks with their answers shown, not closing practice.
3. The summary split tree is sized from the column with `minmax(0, 1fr)` columns and clamped text; no scroll at 8 values at 390 px.
4. The lab note no longer says "Left = take; right = skip"; the lead sentence says "down-left edge takes … down-right edge skips", which is tree geometry, not panel position.
5. The Foundation group introduction now says to write each problem from a blank file after closing the lesson code.

### Other changes found while fixing

- Queens attack lines are shortened so they no longer run through the Q and × glyphs, and the pruned-edge × moved off the "+value" labels (arrowtext scan, final run: no hits).
- Mid-word breaks found by the wordbreak scan ("side-adjacent", "wholly-right", "divide-and-conquer", the "1–9" input label) fixed with non-breaking hyphens and reworded label (final run: no broken words).
- Spaced path arrows in prose ("(0,0) → (0,1)") so Exercise D's opened solution no longer overruns at 390 px; `current_sum + remaining_sum` set as code.
- Subset lab grammar ("calls entered so far: 1", "1 answer").

### Evidence

- Build: `npx vite build --outDir dist-fix-btdc` (deleted after checks); preview on port 5986; Edge persistent profile with `default_font_size` 32 (computed html 32 px, prose 23.04 px at all three widths).
- `checks/browser-results.json`: minimum label size per drawing and lab at 390/768/1280, page overflow with every solution opened (0 px at all widths), lab sweep (subset: 7 inputs incl. empty, [3,3], pruning off, invalid; queens 4×4 and 5×5 every event at 390; summary: 6 arrays incl. 8 negatives and 10 → error, every node × every highlight), console errors (none), NaN/undefined/null/Infinity (none), page overflow (0), arrowtext/boxedge/wordbreak results.
- Screenshots: `crossing-merge-390-32px.png`, `subset-lab-step9-390-32px.png`, `permutation-trees-390-32px.png`.
- `node scripts/find-jsx-comma-text.mjs` on the three changed .jsx files: no findings. `node scripts/verify-backtracking-divide-models.mjs`: passed.

## Closure

Closure reviewer: independent (the original reviewer), 2026-11-28. Checked on http://localhost:4796 (`dist-review2`), rebuilt at 23:57 after the last topic-source change at 23:42.

Verdict: **ACCEPT**. All six material findings and all three material diagram gaps are closed. Two minor items were deliberately left open, and I accept the reasons recorded for both:
- the optional combinations-with-reuse tree (diagram gap 2's second half, which my review marked optional);
- in-body checkpoint inputs that can be typed into the summary lab (minor finding 2: in-body checks, not closing practice).

### What I checked
- **Setup.** Edge persistent profile with `default_font_size` 32. Computed html was 32 px at 1280×900, 390×844 and 768×1024. Scripts are in `scratchpad/closure/a4c/`.
- **Page (`capture.cjs`, `textwide2.cjs`):**
  - page overflow is 0 px at all three widths, both with solutions closed and with every `details` opened. The recurrence now reads `T(n) = T(⌊n/2⌋) + …`, and Exercise D's key is in code;
  - no console errors;
  - no undefined/null/NaN/Infinity and no raw TeX;
  - nothing scrolls sideways except shared code blocks and `LessonTable` headers (shared items).
- **Narrow bar (`minfont3.cjs`, which measures `data-bd-lab` roots).**
  - At 390 px: 13.4 px in every figure and in the subset lab, 25.6 px in the queens lab, and 12.0 px in the summary lab's split-tree buttons (at the bar, not below it).
  - At 768 px: 19.4 px or more.
  - No label is under 12 px.
- **Mid-word breaks (`midword.cjs`, 390, all figures and labs).** None.
- **Lab sweep (`sweep.cjs`, plan `bd-plan.json`, 1280/390/768):**
  - subset lab: default, empty, [9, 9, 9] target 30, [1, 1, 1] target 2, target 30 with no answer, and invalid input, with both pruning states and every event;
  - queens lab: 4×4 and 5×5, stepped through 400 events per run, plus "Next solution" and "Finish";
  - summary lab: default, eight negatives, one value, eight zeros and an out-of-range value, with every split-tree node under every highlight.

  Results:
  - no text outside its drawing;
  - no stroke through any label;
  - no box overrun and no overflow;
  - validation messages are correct.
- **Drawings read at 390:**
  - the branch-kinds trees;
  - the subset tree with "+value / +0" edge labels and the drawn call stack (TOP amber, waiting frames blue);
  - the permutation trees (1₀ and 1₁ identity hues, dimmed "repeat" leaves, and the frequency tree);
  - the queens board with edge numbering;
  - the word path and the memo-key boards;
  - the [3, 1, 2, 1] recursion;
  - the three-moment crossing merge (+3 / +2 / +1 = 6, `closure-crossing-merge-390-32px.png`).

  All are unframed and green-free, consistent with the section vocabulary, and each is placed before its walkthrough. The labs carry no eyebrows or visible headings.
- **Numbers and practice recomputed independently** (`bd-check.py`, Python 3.12, `-B`):
  - Exercise B under the longest-then-earliest policy gives [0, 4), [1, 2) and [2, 4). This matches the solution, including the tied intervals it lists.
  - Exercise D on [C,A,T]/[A,T,A]/[T,O,D] with CATATO: prefix (0,0)→(0,1)→(1,1) finishes, and (0,0)→(1,0)→(1,1) does not. Of the three CATA prefixes ending at (1, 2), only (0,0)→(0,1)→(0,2)→(1,2) finishes, as stated.
  - The summary lab's combine lines (prefix max(2, 1 + 3) = 4, suffix max(2, 3 + 0) = 3, best 6) are correct.
  - `node scripts/verify-backtracking-divide-models.mjs` passes.
- **Leaks.** Exercise B's arrays all contain a value outside the lab's −9…9 range, and its tie policy differs from the lab's. Exercise D's grid is not used in the body (the memo figure uses the ABABX grid). Exercises A and C are unchanged and still clean.
- **JSX:** `node scripts/find-jsx-comma-text.mjs` on the topic, labs and figures files: no findings.

### Remaining
- Minor, accepted as recorded by the fixer: the optional combinations-with-reuse tree, and in-body checkpoint inputs that are reachable in the summary lab.
- Observation, not a defect: the subset lab still offers two inputs, a checkbox, Apply and four step buttons under the tree. This is acceptable for a search whose question involves input, target and pruning together.

Evidence: `closure-crossing-merge-390-32px.png`, `closure-queens-5x5-390-32px.png` (this folder).
