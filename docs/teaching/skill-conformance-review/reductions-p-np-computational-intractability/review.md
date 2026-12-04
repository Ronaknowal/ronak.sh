# Reductions, P, NP & Computational Intractability — skill-conformance review

Reviewed: 2026-11-28, source as of commit 3f426dcd plus working tree. Lesson files unmodified in the working tree:
- `src/learn/data/topics/reductions-p-np-computational-intractability.jsx`;
- `IntractabilityLabs.jsx` and `intractability-labs.css`;
- `intractability-models.js`, `intractability-examples.js`, `practice/reductions-p-np-computational-intractability.js`.

The topic has no downloadable library programme.

Reviewer: independent.
Verdict: material improvements

The theory is precise and well guarded. The lesson:
- defines NP by a verifier with polynomial certificate length and checking time, with the yes/no quantifiers tabulated;
- proves P ⊆ NP and leaves P versus NP explicitly open;
- defines coNP;
- explains the pseudopolynomial trap with bit length;
- states reduction direction with a correct "what follows" table, and covers composition and output-size bounds;
- gives a complete 3SAT→CLIQUE construction with both implications, the m=0 and empty-clause boundaries, and witness recovery;
- covers the clique / independent set / vertex cover identities with the threshold change, NP-completeness as membership plus hardness from Cook–Levin as a cited premise, existential auxiliaries for 3-CNF, SAT self-reduction with its invariant, pseudopolynomial subset sum, FPT edge branching, the matching-based 2-approximation with its lower-bound certificate, and a structural restriction (path independent set).

All 9 programmes reproduce their printed output.

The weaknesses:
- **Several exercises are answered on the page or by a reachable lab state.** Exercise 4 is §5's deeper branch restated. Exercise 6's graphs can be typed into the cover lab, which runs the exact budgeted search. Exercise 7's input is the figure's first three positions, with the old answer printed.
- **Every lab and figure is a framed card**, and selection is coloured green.
- **Two layouts break at 390 px:** the clique choice buttons spill "occurrence" out of the lab, and the path figure loses positions 3–4 off-screen.
- **Several core ideas are only prose:**
  - the instance mapping of a reduction (yes→yes, no→no regions);
  - the complement/cover transformation;
  - the encoding-size contrast;
  - the parameterised branch tree, which is drawn only as an indented text list.

Evidence: rendered page at http://localhost:4799/learn/topic/reductions-p-np-computational-intractability.
- **Captures** (`scratchpad/review/a4/capture.cjs`, Edge persistent profile with `default_font_size` 32; computed `html` 32px at 1280×900, 390×844 and 768×1024): 2 SVG drawings, 4 HTML figures and 3 labs inspected at each width. Text dump: `scratchpad/review/rd/cap/text.txt`. No console errors, no TeX, no literal undefined/null/NaN/Infinity. The flagged "line through A–F" hits in the cover graph are edges ending under opaque vertex circles, not visible strokes through labels.
- **Lab sweep** (`scratchpad/review/lightsweep.cjs ".intract-lab, .intract-figure" 390`): 70 states, covering:
  - every assignment toggle;
  - every formula preset;
  - every clique choice and the exhaustive search;
  - the encoding exponent 4–40;
  - every vertex toggle, matching/exact buttons, budgets 0–6, and the default/star/empty graphs.

  Results: no console error and no literal NaN/undefined/Infinity. The only "outside" hits are the path figure (finding 4).
- **Narrow bar** (`minfont3.cjs`, 390): occurrence-graph labels 15.1 px, cover graph 18.3 px. The encoding figure's binary string is 13.0 px (minor 3).
- **Page overflow** (`textwide2.cjs`, 390, disclosures open): 171 px. The causes are `.intract-path` (to 561 px), `.intract-choice-columns` "occurrence" labels (392 px), and two prose tokens (minor 1). None at 768 or 1280.
- **Code** (CPython 3.12.8): 9/9 examples match.
- **Recomputed by hand:**
  - 3SAT→clique IDs [0,4,6] → assignment T,T,F;
  - complement edges and cover [3];
  - 3-CNF split counts;
  - subset sum [1,2] → 7+9=16, and bits/slots 11/1025, 21/1048577, 31/1073741825;
  - path optimum 15 at [0,2,4];
  - exercise 3 (O(N⁸)), exercise 5 (4 ≤ OPT ≤ 6, factor 1.5), exercise 7 (11 versus 6).
- **JSX:** `find-jsx-comma-text.mjs` on the topic and lab files is clean.

## Material findings
1. [D] Three exercises are answered on the page or by a reachable lab state (failure mode 16).
   - **Exercise 4** ("check all choices of the fresh z in (a∨b∨z)∧(¬z∨c∨d) when only a is true, when only d is true, and when all four are false") restates the deeper branch in §5 (`:116`) almost word for word. "If a or b is true, choose z=false; if both are false but c or d is true, choose z=true … all false … demand both z and ¬z", with the same clause and the same "exists versus every z" conclusion.
   - **Exercise 6** (four-cycle AB,BC,CD,DA at budgets 1 and 2; triangle at 1). In `CoverTradeoffLab`, typing "A-B, B-C, C-D, D-A" (or the triangle) into "Change the graph", applying it, and choosing budget 1 or 2 prints "No cover of size at most 1" / "A cover within budget: A, C". It also shows the full branch tree. The triangle-at-budget-1 answer is also printed by the `parameter` programme ("triangle budget 1: (None, 3)") and the prose ("A triangle has no cover of size one").
   - **Exercise 7** ("rewards [5,1,6]; add a conflict between 0 and 2"). Its input is the first three positions of `PathRestrictionFigure`, which marks positions 0 and 2 chosen (5 and 6). §7 already states the failure: "a previously selected position may conflict with a much later one even when the immediately preceding position was excluded".

   Fix:
   - **Exercise 4:** change it to a five-literal clause split with two auxiliaries (z₁, z₂), asking for the satisfying extensions when only c is true.
   - **Exercise 6:** use a graph outside the lab's six-vertex/15-edge limit (e.g. a 7-cycle at budgets 3 and 4), or a weighted variant the lab cannot evaluate.
   - **Exercise 7:** use different rewards (e.g. [4,7,3,6]) and a long-range edge between positions 1 and 3.
2. [C] All labs and figures are framed cards; the cover lab is a crowded dashboard; selection is green (failure modes 1, 4 and 6; vocabulary "No green or olive").
   - **Card chrome.** `.intract-lab, .intract-figure` draw a border, a filled `#0b1015` panel and rounded corners. Each lab and the encoding figure opens with an h3.
   - **Green.** The selection colour is `--it-green: #7cdeb2`: selected clique connections, selected cover vertices (`.intract-selected-node` fill `#17382b`), true literals in the certificate lab, and the binary digits in the encoding figure. The prose names it ("A green selected connection exists", "Green vertices are your selected set").
   - **Crowded cover lab.** `CoverTradeoffLab` contains:
     - the graph and six vertex toggles;
     - matching / clear buttons and bounds;
     - an edge-coverage table;
     - a budget select with "Use exact budget answer";
     - a branch-tree list;
     - a "Reveal this tiny graph's optimum" panel;
     - a graph editor with four buttons.

     It spans about nine screens at 390 px and answers three different questions (feasible cover, exact budgeted search, approximation certificate).

   Fix:
   - Remove the frames and h3s; put each question in the lead sentence.
   - Use amber outline for selection and blue for the matching (per the module vocabulary), never green.
   - Split the cover lab into two:
     - an approximation lab (graph, vertex toggles, matching lower bound) placed with the 2-approximation proof;
     - an FPT lab (budget select plus a drawn branch tree) placed with the edge-branching paragraph.
   - Drop the edge table, which repeats the drawing, and the optimum reveal, which pre-empts practice.
3. [E] The clique lab's choice buttons overflow at 390 px (`reduction-lab-choice-overflow-390-32px.png`). `.intract-choice-columns` keeps three fieldsets side by side. Each button's `<small>occurrence N</small>` is wider than its column: "occurrence" runs out of the buttons and past the lab edge, to 392 px (`textwide2.cjs`). Fix: stack the three clause fieldsets at narrow widths, or shorten the sub-label to "#1". The graph above already identifies occurrences, so selection could also be made by tapping the rectangles in the graph itself.
4. [E] `PathRestrictionFigure` is cut off at 390 px (`path-figure-cut-off-390-32px.png`). `.intract-path` is a non-wrapping row of five cells reaching 561 px. Positions 3 and 4, including the chosen 4 that the caption's "5+6+4=15" depends on, are outside the viewport (171 px page overflow). Fix: wrap the row, or draw the path as an SVG of five vertices joined by the four conflict edges, sized to the column. That would also show that only neighbours conflict.

## Diagram and illustration gaps
1. **What a reduction maps** (§3) — `ReductionFlowFigure` is three labelled boxes joined by "→" glyphs (an adapter pipeline), and the "what follows" table is text. The field's canonical picture is missing: two problem universes, A's instances split into yes and no regions and B's likewise, with f sending each A-instance into B. The forward and reverse implications are exactly "yes lands in yes" and "no lands in no". Proposed drawing:
   - two rounded regions labelled "A instances" and "B instances", each divided into YES and NO areas;
   - three arrows from sample x's: a yes x to a yes f(x), a no x to a no f(x), and a red dashed arrow from a yes x into B's NO area, marked × "loses a solution";
   - a small image set f(A) inside B, showing that B may contain much harder instances outside it.

   This picture also makes rows 3–4 of the table visible.
2. **Clique → independent set → vertex cover** (§4, "Carry the same subset through two more graph questions") — currently prose plus the `complement` programme's printed edges. These identities complete the NP-completeness chain. Proposed drawing, three panels on the same four vertices (stacking when narrow):
   - G with the triangle {0,1,2} highlighted as a clique;
   - Ḡ (complement edges 0–3 and 1–3) with {0,1,2} shown as independent;
   - Ḡ with C={3} outlined as the cover, each edge's covered endpoint marked;
   - a caption threshold line "k = 3 ⇔ cover ≤ V−k = 1".
3. **Encoding length versus table length** (§2, `EncodingFigure`) — currently two text columns of numbers ("11 binary digits", "1,025 slots"). The contrast "doubling T adds one digit but doubles the array" should be seen, not read. Proposed drawing:
   - a row of bit cells for T that grows by one cell per step of the exponent;
   - beneath it, a bar for the DP table on a log-scaled axis with ticks at 2⁴…2⁴⁰ (or a linear bar that visibly runs off its track past 2²⁰, with the overflow labelled);
   - the select kept under the drawing.
4. **Edge-branching search tree** (§7, FPT) — currently prose plus the cover lab's indented `<ol>` ("∅ · 2 left · 6 uncovered edges → branch on A–B"). Proposed drawing: a binary tree of calls for the triangle at k=1 and k=2.
   - Each node shows its selected set and remaining budget.
   - Edges are labelled "take u" / "take v".
   - Rejected leaves are dashed with "k=0, edges left", and the accepting leaf is outlined in amber.

   This makes the 2^(k′+1)−1 bound countable.
5. **SAT self-reduction** (§6) — currently prose and programme output. A small optional drawing: a prefix chain x1→x2→x3, with each step showing the query "F ∧ (¬xᵢ) satisfiable?" and the kept choice, plus a dashed "dropped constraint" variant producing the (x1∨x2) failure from the checkpoint.

## Minor findings
1. [E] Raw caret notation in prose: "2^(k′+1)−1 calls" and "O(V+E+2^k′(E+1)+k′²)" (`:141`). Fix: use superscripts (2<sup>k′+1</sup>−1), as "2ⁿ" is written elsewhere. Unbreakable prose tokens also widen the page at 390 px: "(x1∨x1∨x1)∧(¬x1∨¬x1∨¬x1)," (exercise 2) and "representation/algorithm" (exercise 7 solution).
2. [C] The occurrence graph routes all clause-1↔clause-3 edges below the middle group as a bundle of parallel horizontal lines 4 units apart. At 390 px the bundle reads as a solid block, and individual edges cannot be followed (`reduction-lab-choice-overflow-390-32px.png`, below the graph). Consider curving those edges above and below the middle column, or fading non-selected edges further.
3. [E] The encoding figure's binary string uses the shared `<code>` style without a named font size. It renders at 13.0 px at every width, against 23–32 px surrounding text. It is coloured green, and `overflow-wrap: anywhere` splits the 41-digit value mid-number at exponent 40. Fix: give it an explicit size and a named code font stack, and group the digits.
4. [B] The certificate lab's "Compare all eight certificates" table appears before §1 has said that the exhaustive search is a baseline. It is fine as an inspection companion, but it also lists which assignments satisfy the running formula. The checkpoint after it asks a different question, so this is not a leak.
5. [D] Exercise 2's first part can be entered into the clique lab's formula editor. That shows only the *correct* gadget (no clique), so the spurious-edge answer is not reproduced. This is noted as checked, not a leak.

## Verified clean
- Reduction direction is consistent everywhere: the table, the checkpoint, exercise 1 and the next-topic bridge.
- Cook–Levin is cited as a premise and not "proved" by the lab. NP-hard is not conflated with NP-complete, and the decidability distinction is correct.
- The 2-approximation proof states the unweighted condition and the edgeless boundary (no 0/0).
- The subset-sum DP processes totals downward with predecessor storage explained, and the "pseudopolynomial, not P" statement is correct.
- The clique lab's live result never claims unsatisfiability from a failed selection; the exhaustive search is labelled as tiny-graph only.
- Labels in both SVG drawings are at least 15 px at 390 px. No left/right wording for stacking panels.
- Sources state what was inspected. Clay's open-problem status is dated.

## Corrections

Fixed 2026-11-28 by the topic author (not independent). Files changed: the topic entry, `IntractabilityLabs.jsx` (rewritten), `intractability-labs.css` (rewritten), and a new drawings file `IntractabilityFigures.jsx`. Models, examples and practice-platform data are unchanged.

Evidence:
- `check-practice.mjs` / `check-practice.json` recompute exercises 4, 6 and 7 and check them against the exercise text. They confirm every lab's graph or formula domain is fixed, and scan the body, figures, labs and all nine programmes (code and expected output) for the new setup and answer phrases: none found.
- `browser-results.json`: production build on port 5999, Edge persistent profile with `default_font_size` 32 (computed `html` 32px).
  - 255 states across 1280×900, 390×844 and 768×1024: every certificate assignment, every clique selection under all three presets plus search, a typed formula and an invalid one, exponents 4–40, budgets 0–3, and every cover toggle, clear and matching.
  - Page overflow is 0 px at all widths, with no console errors.
  - No text overlap, text past its own box, stroke through text (strokes hidden under opaque vertex shapes excluded), mark outside its SVG, mid-word break, raw notation or literal undefined/null/NaN/Infinity.
  - Smallest SVG label at 390 px: 12.9 px.
- Screenshots: `fix-reduction-lab-390-32px.png`, `fix-reduction-map-1280-32px.png`, `fix-branch-tree-k2-390-32px.png` and `fix-path-figure-390-32px.png`.
- At a 16 px font the three clique/cover panels sit side by side at 1280; at 32 px they stack.
- `verify-intractability-models.mjs` and `verify-intractability-examples.mjs` pass (CPython 3.12 via LESSON_PYTHON). `find-jsx-comma-text.mjs` is clean on all three .jsx files.

### Material findings
1. **Practice leaks.**
   - **Exercise 4** now splits a six-literal clause with z1, z2, z3 and asks for every extension when only d is true (T,T,F), when only b and e are true (four extensions: the middle clauses become z1→z2→z3), and when all six are false (none). It also asks whether the number of extensions is preserved. This differs from §5's four-literal case and from the `threeCnf` programme's five-literal, only-e case.
   - **Exercise 6** now uses the seven-cycle at budgets 3 and 4 and the complete four-vertex graph at budget 2, with call counts:
     - the seven-cycle at budget 3 makes 15 calls, the full bound 2⁴−1;
     - at budget 4 it finds {0,1,3,5} after 9 calls;
     - the complete four-vertex graph makes 7 calls.

     The triangle and the edgeless graph, both printed by the `parameter` programme, are gone. No lab accepts a typed graph any more, and every lab graph has at most six vertices and is fixed.
   - **Exercise 7** now uses rewards [4, 7, 3, 6] with an extra 1–3 conflict. The recurrence returns 13 from {1,3}; the true optimum is 10 from {0,3}. The path figure keeps the programme's [5,1,6,8,4]. §7's general sentence about long-range conflicts stays as teaching; the concrete case and numbers appear only in practice.
2. **Card chrome, green and the crowded cover lab.**
   - All frames, fills, rounded panels and visible lab/figure h3s are removed. Each lab keeps its title only as `aria-label`, and each lab now has a lead sentence stating its question in the prose before it.
   - Green is gone everywhere, including the prose. Selection is an amber outline and tint, and the matching is blue. Uncovered or contradicting connections are dashed rose. True literals and kept values get a light neutral fill; false literals are dashed and dim.
   - `CoverTradeoffLab` is split into two labs:
     - `CoverMatchingLab`, with the approximation proof: the fixed graph, six vertex toggles, "Use matching endpoints" and Clear, and one live sentence giving both bounds;
     - `BranchTreeLab`, with the edge-branching paragraph: a budget select 0–3 under a drawn tree of calls.

     The edge table, the optimum reveal, the graph editor and the presets are dropped.
   - The certificate lab also loses its eight-row table and formula editor (see minor 4), and its switches now sit under the clause rows.
3. **Clique choice overflow.** The clause fieldsets are a responsive grid (`auto-fit, minmax(8.5rem, 1fr)`) with the legend above three literal buttons, so they stack at 390. The "occurrence N" sub-label is gone; occurrence identity moves to each button's accessible name.
4. **Path figure cut off.** `PathRestrictionFigure` is now an SVG: five vertices joined by four conflict lines, positions beneath, and the chosen output filled. It scales to the column, so page overflow at 390 is 0.

### Diagram gaps
1. **Reduction mapping:** `ReductionMapFigure` replaces the three-box pipeline.
   - Two instance regions, each split into YES and NO.
   - Sound arrows x₁→f(x₁) (yes→yes) and x₂→f(x₂) (no→no), plus a dashed rose arrow from yes x₃ into B's NO, ending in a stroked × and labelled "loses a solution".
   - A dashed oval f(A) inside B, with hollow "other B inputs" outside it.

   The walkthrough after the figure names the forward and reverse directions on its arrows, and table row 3 now refers to "outside f(A)".
2. **Clique → independent set → vertex cover:** `CliqueCoverFigure` has three panels on the same four vertices: G with clique S amber, the complement with S independent, and the complement with C={3} blue and blue stubs on the edges it covers. The caption states the threshold line k=3 ⇔ cover ≤ V−k=1. The panels wrap or stack as width allows, and the section prose now walks through them before the programme.
3. **Encoding length:** `EncodingFigure` draws T's binary digits as cells (14 per row, wrapping) and beneath them, at the same cell size, up to three rows of DP-table cells. When the table is larger, an amber count gives the total cells and how many such rows it would take (e.g. 78,536,544,842 rows at 2⁴⁰). The select sits under the drawing and is followed by a live sentence. A sentence after the figure gives the doubling contrast.
4. **Branch tree:** `BranchTreeLab` draws the tree of calls for triangle A–B–C plus tail C–D at budgets 0–3.
   - Each box shows the selected set and the budget left; lines are labelled "take u".
   - Rejected calls are dashed with "reject: n edges left", the accepting call is outlined amber, and dashed "not run" stubs mark branches skipped after success.
   - The readout compares the call count with 2^(k′+1)−1 (rendered as a superscript).

   The graph replaces the triangle so that k=2 shows a rejection before the acceptance, and k=3 shows that the first accepted cover need not be smallest.
5. **Self-reduction:** `SelfReductionFigure` shows four query rows on F=(x1∨x2)∧(¬x1∨x3)∧(¬x2∨¬x3), each with its query, answer and the x1..x3 prefix cells (open dashed, current amber, kept filled), ending at F,T,F after 4 questions, matching the programme. The suggested dashed "dropped constraint" variant was deliberately not drawn: it is exactly the answer to the §6 checkpoint that follows.

### Minor findings
1. Superscripts are now used in prose and readouts for 2^(k′+1)−1 and O(V+E+2^k′(E+1)+k′²), inside no-wrap spans. Exercise 2's formula is spaced, and "representation/algorithm" now reads "the representation or the algorithm".
2. The occurrence graph is relaid on a circle: clause 1 at the top, clause 2 lower left (read top to bottom), clause 3 lower right. Every edge is a straight chord that passes no other vertex, so the bundle of parallel routed lines is gone. Unselected edges are fainter.
3. The binary string is now drawn cells with an explicit 14 px class and the named code font stack, wrapping by rows, not green. The `<code>` style and the mid-number break are gone.
4. The "Compare all eight certificates" table is removed from the certificate lab, so the lab no longer lists satisfying assignments before §1 introduces exhaustive search.
5. No change needed. The clique lab's formula editor is still limited to x1..x3 with at most three literals per clause, so it cannot express exercise 4.

### Still open
- None of the review's findings remain open. The self-review is not independent; a closure review should confirm.
- `scripts/verify-learning-load-boundaries.cjs` was not run, because it needs a separately installed `playwright` package. The topic's data imports are unchanged; only the new `IntractabilityFigures.jsx` component was added.

## Closure

Checked 2026-11-28 by the original independent reviewer against http://localhost:4796 (dist-review2). The build's `index.html` is dated 03:52; the changed sources are dated 03:41. The computed `html` font size is 32px at 1280, 390 and 768 (Edge persistent profile, `default_font_size` 32).

Verdict: **not yet closed**. One material defect remains, in the new reduction-map figure. Everything else is closed.

### What was checked
- **Captures** (`scratchpad/closure/rd/cap/`, three widths; 10 SVGs). There are no console errors, no raw notation and no literal undefined/null/NaN/Infinity. Page width equals the viewport at all widths; the only wide elements are the shared LessonTable stacking. `textwide2.cjs` at 390 with disclosures open finds nothing past the viewport. **Findings 3 and 4 closed.**
- **Narrow bar** (`minfont3.cjs`, 390). The smallest drawing text is 12.9 px (encoding cells, the reduction map, the branch tree). The occurrence graph is 14.4 px and the clique/cover panels 26.8 px. Pass.
- **Lab sweep** (`lightsweep.cjs ".intract-lab, .intract-figure" 390`): 62 states, covering every toggle, choice, budget 0–3, exponent 4–40, matching/clear and search. No console errors and no literal values.
  - The only flag is "loses a" / "solution": two stacked lines of one label whose glyph boxes touch. They are not visually overlapping.
  - The `capture.cjs` "line-through" hits are edges ending under opaque vertex shapes, as in the original review.
- **Chrome and colour.** No frames, fills or h3s. The word "green" no longer appears in the rendered text, and selection is amber with the matching in blue. The cover lab is split into `CoverMatchingLab` and `BranchTreeLab`. **Finding 2 closed.**
- **Practice.** `check-practice.mjs` passes. I also recomputed each answer with my own Python:
  - **Exercise 4:** only d gives (T,T,F); b and e give FFF, FFT, FTT and TTT; all six false gives none.
  - **Exercise 6:** the seven-cycle at k=3 finds no cover in 15 calls, and at k=4 finds {0,1,3,5} in 9 calls; K₄ at k=2 finds none in 7 calls.
  - **Exercise 7:** the recurrence gives best [0,4,7,7,13], so 13 from {1,3}; the true optimum is 10 from {0,3}.

  No lab accepts a typed graph. The path figure keeps [5,1,6,8,4], and the cover labs use a fixed six-vertex graph. **Finding 1 closed.**
- **New drawings.**
  - **Clique/cover panels:** S={0,1,2} is a clique in G and independent in the complement, C={3} covers the complement, and the stated threshold is k=3 ⇔ cover ≤ 1.
  - **Branch tree at k=2:** 4 calls, {A,B} rejected with 1 edge left, {A,C} accepted, against a bound of 7 (traced by hand).
  - **Encoding cells:** 11 digits and 1,025 cells in 74 rows.
  - **Self-reduction rows:** these match the `selfReduction` programme.
  - **Path SVG:** fits the column.

  Diagram gaps 2–5 are closed, with gap 5's dropped-constraint variant omitted for an accepted reason (it would answer the §6 checkpoint).
- **Minor findings 1–4** are closed: superscripts, circular occurrence graph, drawn binary cells, certificate table removed. Minor 5 needed no change.
- **JSX check:** `find-jsx-comma-text.mjs` on the topic, `IntractabilityLabs.jsx` and `IntractabilityFigures.jsx` is clean.

### Remaining items
1. **Material [C/E]** — in `ReductionMapFigure`, the B region is painted over the ends of the mapping arrows (`closure-reduction-map-heads-hidden-1280-32px.png`, and the fixer's own `fix-reduction-map-1280-32px.png`).
   - **Cause.** `IntractabilityFigures.jsx:58–67` draws the three arrows and the `Cross` at (205, 262) *before* the B `<rect className="it-region">`. That rect has an opaque fill (`.it-region { fill: #15130f }`).
   - **Effect.** Every arrow is cut off at B's top border (y = 186). No arrowhead is visible, and the yes→yes and no→no lines stop short of f(x₁) and f(x₂).
   - **Consequence.** The faulty dashed rose arrow appears to end exactly on the YES/NO divider, and its × is completely hidden. The figure therefore does not show the one thing it was added for, "a yes input lands in B's NO area", and the caption's "the dashed arrow ending in × is a faulty one" describes a mark the reader cannot see.
   - **Fix.** Draw the two region rects (and dividers) first, then the f(A) oval and points, then the arrows and the ×. Alternatively give `.it-region` a transparent fill. Check that the × lands inside the NO half, right of x = 170, and that the arrowheads touch f(x₁) and f(x₂).

Evidence: `scratchpad/closure/rd/` contains `cap/` (captures and text dump) and `sweep/sweep-390.json`.

### Coordinator follow-up (2026-11-28)

Applied the closure material fix: in ReductionMapFigure the three mapping arrows, the × and their labels are now drawn after the B region, its divider, the f(A) oval and the points, so the opaque region no longer hides the arrowheads or the ×. Recheck requested.

## Closure recheck — 2026-11-28

I rechecked only the remaining `ReductionMapFigure` item, against http://localhost:4804 (rebuilt after the coordinator's fix; `IntractabilityFigures.jsx` is dated 04:01). Edge persistent profile, `default_font_size` 32. I captured the figure at 390, 768 and 1280 (`scratchpad/review/figshot-4804.cjs`; `closure-recheck-reduction-map-390-32px.png`, `closure-recheck-reduction-map-1280-32px.png`).

Verdict: **closed**.

- **Sound arrows.** The arrows are now drawn over the B region. At all three widths the yes→yes and no→no arrowheads are visible and end at f(x₁) and f(x₂).
- **Faulty arrow.** The dashed rose arrow from x₃ crosses the divider and ends in a clearly visible rose × inside B's NO half, right of the dashed divider at x = 170. This matches the caption's "dashed arrow ending in ×".
- **Labels.** "yes → yes", "loses a solution", "no → no", "f(A)", "f(x₁)", "f(x₂)", "other B inputs" and the YES/NO headings are all clear of every arrow and stroke. The scan in `pathlabel-4804.cjs` at 390 reports no drawn path crossing any label in this figure. Its only hits are occurrence-graph edges ending under their opaque node boxes, which were already accepted.
- **Fit.** The figure fits its column at each width (scroll width equals client width: 350, 691 and 760 px).

All findings in this record are now closed.
