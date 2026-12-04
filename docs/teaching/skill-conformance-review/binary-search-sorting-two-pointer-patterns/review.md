# Binary Search, Sorting & Two-Pointer Patterns — skill-conformance review

Reviewed: 2026-11-27, source as of commit 3f426dcd plus working tree. Lesson files unmodified:
- `binary-search-sorting-two-pointer-patterns.jsx`;
- `OrderedPatternLabs.jsx` and `ordered-pattern-labs.css`;
- `ordered-pattern-examples.js`, `ordered-pattern-models.js` and the practice dataset.

Reviewer: independent.
Verdict: material improvements

The reasoning is excellent throughout. Covered:
- the half-open boundary invariant, with termination and both bounds;
- the two sort conditions, and stability as a separate property;
- the insertion and merge invariants;
- three-way partition regions with the "do not advance scan" trap;
- pair elimination as removing a row or column of the candidate matrix;
- read/write compaction and tail-first merge;
- closed versus half-open interval unions;
- the fixed-window identity versus the variable-window nonnegativity proof, with a signed counterexample;
- prefix cancellation and prefix/suffix products;
- frequency-map counting;
- answer search on a proved monotone predicate, plus numerical and overflow caveats.

All 17 programmes reproduce their printed output. Library claims are correct: `bisect` does not apply `key` to the target, and `key` needs Python 3.10 or later.

Three labs draw the mechanism well:
- the gap/index boundary strip;
- the pair-sum candidate matrix with × eliminations;
- the rate lab's per-job slot blocks.

The weaknesses:
- **Labels below the bar.** Six of the nine visuals draw labels at 10–11 px at 390 and 768 px. In the boundary lab, 40 of 51 labels are below 12 px.
- **Figures that are formatted text.** The prefix figure is a table that contradicts its own caption, and the partition and compaction figures are formatted text. Merge sort's level structure and the frequency-map count are never drawn.
- **Practice leak.** One closing checkpoint is answered verbatim by body text and programme output.
- **Framed labs.** All five labs are framed cards with hand-written eyebrows and h3s.
- **Page overflow.** At 390 px the page is 76 px wider than the viewport.

**No section visual vocabulary.** None exists for Algorithms & data structures. I judged against `references/visuals-and-labs.md` and, for consistency, the conventions proposed in `linked-lists-stacks-queues/review.md`:
- cell/node = box;
- reference/pointer = arrow;
- empty = ⊥;
- active pointer = amber outlined tag;
- identity hue carried across views.

The pointers here (L/H, left/right, read/write, scan/greater) are text inside cells or readouts, never tags with arrows. In the merge lab, records keep identity by letter (A–F) but not by hue across the lanes and the output.

Evidence: rendered page at http://localhost:4795/learn/topic/binary-search-sorting-two-pointer-patterns.
- **Captures** (`scratchpad/review/alg/capture.cjs`): Edge persistent profile with `default_font_size` 32. The computed `html` font size was 32px at 1280×900, 390×844 and 768×1024. All 9 figures and labs were captured and inspected at each width.
- **Lab sweep at 390 and 768 px** (`scratchpad/review/ord/sweep.cjs`, checker `scratchpad/review/ex/labcheck.cjs`, sticky header made static):
  - boundary lab: four arrays (default, 16 values spanning ±1000, empty, single) × target −10/4/20 (slider ends and middle) × both rules, stepped to the end;
  - pair lab: target 0/3/11/20 to the end;
  - window lab: three inputs × target 1/6/15 to the end;
  - rate lab: budget 2/4/6/10 × slowest and fastest rate;
  - merge lab: head choices including rejected larger-head moves.

  Results: no console errors, no literal undefined/null/NaN/Infinity, and no SVG text outside its SVG or crossed by a line. The "NaN" match in the page text is prose about NaN ordering.
- **Overflow probe** (`scratchpad/review/ord/ovf.cjs`): `document.documentElement.scrollWidth` is 466 at a 390 px viewport (finding 6).
- **Narrow bar** (`scratchpad/review/ex/minfont2.cjs`): results in finding 2.
- **Code** (Windows CPython 3.12.8, `scratchpad/review/ex/run2.py`): all 17 programmes match. Independently recomputed:
  - the boundary trace [0,6) → [0,3) → [0,1) → [1,1) with middles 4, 4, 2;
  - window sums 4, 3, 6, 5;
  - prefixes 0, 4, 2, 5, 6;
  - signed counts 3 and 6;
  - rates 9/6/5 slots and minimum 3;
  - the shared-capacity checkpoint (budget 4 → speed 4 shared, speed 6 separate);
  - the closed union [1, 8];
  - the partition before/after arrays.
- **JSX:** `node scripts/find-jsx-comma-text.mjs` on the topic and lab files: no findings.
- **Scratch:** `scratchpad/review/ord/`.

## Material findings
1. [D] A closing checkpoint is answered on the page (failure mode 16). "For values [0, 0, 0] and target 0, show the frequency-map count after each value. Why must the current prefix be added after the lookup?" (`:179`).
   - **§7:** "Count matches before inserting the current prefix; reversing that order would count an empty range when k=0. Three zeroes have six nonempty ranges" (`:143`).
   - **`signedCounts` output:** "[0, 0, 0] target 0 count: 6".

   Fix: use a different input such as [1, −1, 1, −1] with k = 0 (answer 4), and remove the [0, 0, 0] fixture from the printed programme or the sentence from §7.

   Two weaker reaches:
   - **Shared-capacity checkpoint** (`:182`): its comparison value "separate job slots required speed 6" is the rate lab's readout at budget 4 ("Smallest feasible rate: 6").
   - **In-body checkpoint "[1, 3, 3, 6] boundaries of 3"** (`:53`): reachable exactly in `BoundarySearchLab` (editable array, target slider, both rules).

   Both are minor on their own. Prefer a budget outside 2–10 and an array the lab rejects (for example 17 values).
2. [E] Six visuals fail the 12 px narrow bar at both 390 and 768 px (`boundary-lab-10px-gap-labels-390-32px.png`). `ordered-pattern-labs.css` sets drawing labels in fixed pixels, and its narrow media query reduces them further.

   | Visual | Labels below 12 px | Size |
   |---|---|---|
   | Boundary lab | 40 of 51 at 390 px, 33 at 768 px ("g0", "i0", "L/H", relation tags) | 10 px |
   | Pair matrix | 13 of 67 (index sublabels) | 10 px |
   | Compaction figure | 20 of 34 ("index 0", "kept/read/write") | 11 px |
   | Merge lab | 13 of 27 ("ID A", "head/moved/waiting") | — |
   | Window lab | 11 of 22 | — |
   | Rate lab | 7 of 23 ("of 3") | 10 px |

   The figures' own body text is fixed at 14 px beside 23 px prose.

   Fix:
   - size labels in rem with a 12 px floor;
   - recompose the boundary strip for narrow columns: two rows of 8, or show only the unresolved window plus "…" with the L/H tags above it;
   - give the pair matrix row/column headers at full size and drop the index sublabels into the headers.
3. [E] The boundary lab hides its own state at the documented 16-value maximum (`boundary-lab-16-values-scrolls-390-32px.png`).
   - **390 px:** at 16 values the strip scrolls sideways (968/324) and shows only about 4½ of 16 cells. The L, H and "mid" marks, the whole point of the lab, are usually off-screen.
   - **768 px:** it still scrolls (1490/643).
   - **Select:** the "Boundary rule" select is truncated at 390 px ("First value ≥ targ").

   Fix: the recomposition in finding 2, plus shorter option labels ("≥ target" and "> target").
4. [C] Three inline figures are formatted text, and one contradicts its caption (failure mode 15). See diagram gaps 3–5.
   - **`PrefixCancellationFigure` (§7, `prefix-figure-table-not-boundaries-390-32px.png`).** The caption says "Prefix totals live at boundaries". The figure is a three-row table in which boundary 0, P = 0 and "next value 4" share one column. The boundaries are therefore drawn in the same cells as the values, not between them, which is the confusion the section exists to remove.
   - **`PartitionRegionsFigure` (§3).** Four boxes per state containing space-separated value strings ("6  2  4  1"), not an array of cells with region brackets. The swap that is the figure's point is described only in the paragraph below.
   - **`CompactionFigure` (§4).** Cells whose read/write pointers are words printed inside the cells, with no pointer tags or copy arrow.
5. [C] The basic objects of two core mechanisms are never drawn (failure mode 3). See diagram gaps 1 and 2.
   - **Merge sort's level structure.** "Merge one-element runs into sorted runs of length two, then four … at most n records move per level and there are about log₂ n levels" is prose. The O(n log n) accounting has no picture.
   - **Frequency-map signed count.** The §7 walk "prefixes are 0, 2, 1, 3, 2 … at boundary 2 … needs earlier 0" is prose. This is the blueprint's "count signed segments" task.
6. [E] At 390 px the page is 466 px wide for a 390 px viewport: 76 px of horizontal page overflow, present in every swept state.
   - **Source not found:** my probe found no unclipped element past the viewport, so the extent comes from a scroll container's or transformed element's box.
   - **Not shared:** Trees and Heaps show no overflow under the same check, so this is not shared-layout behaviour.

   Fix: find the element, for example by bisecting sections with `display: none`, and contain it.
7. [C] All five labs are framed cards with hand-written eyebrows and h3s (failure modes 1 and 4).
   - **Chrome:** they use the shared `.lesson-lab` class without the `nt-lab` reset that removes its frame. Each writes its own `<p className="lesson-eyebrow">` ("BINARY SEARCH · LOCATE A GAP", "MERGE · CHOOSE THE NEXT RECORD", "TWO POINTERS · ELIMINATE PARTNERS", "WINDOW · GROW, QUALIFY, SHRINK", "ANSWER SEARCH · TEST A CANDIDATE") and an h3, which is topic-owned chrome.
   - **Inline figures:** each opens with a `figcaption` that renders as a 32 px amber heading-sized banner above the drawing.
   - **Boundary lab:** an array input, Apply, Reset, a slider and a select precede the strip.

   Fix:
   - drop the eyebrows and h3s, use the `nt-lab` inline treatment, and put each question in the prose;
   - keep one control row under each drawing;
   - set figure captions at body size after the figure.
8. [C] Green fills: proved cells `#17241c`/`#b9d7bd`, kept cells `#1c3123`, and the interval union line `#9fc6a3`. That is against the theme rule. Use neutral fills with amber or hatch patterns for "proved" regions.

## Diagram and illustration gaps
1. **Bottom-up merge sort levels (§3, material).** Currently: prose. Proposed, for 8 records [5, 2, 4, 7, 1, 3, 2, 6] with identity letters:
   - four rows: runs of 1, 2, 4 and 8, with merge brackets joining adjacent runs;
   - each row annotated "8 moves" and the row count labelled "log₂ 8 = 3 levels";
   - the two equal 2s keep their letters and hue, so stability across levels is visible.
2. **Prefix-frequency count (§7, material).** Currently: prose. For [2, −1, 2, −1] and k = 1:
   - draw the prefix values 0, 2, 1, 3, 2 as points on a number line above boundaries 0–4;
   - draw an arc from each right boundary back to every earlier boundary whose prefix equals P[r] − k, labelled with its subarray [0,2), [1,3), [2,4);
   - a small frequency map beside it updates after each lookup.

   A second panel for [0, 0, 0] shows 1 + 2 + 3 arcs, the multiplicity reason a set fails.
3. **Prefix boundaries (§7, material; replaces the table).** Draw values as cells 4, −2, 3, 1 with tick marks between and around them labelled P = 0, 4, 2, 5, 6. Bracket [1, 3) over −2 and 3, with arrows from P[3] and P[1] and "5 − 4 = 1".
4. **Partition as one array (§3, minor).** One 7-cell array with brackets for <, =, unknown and >. Add scan and greater pointer tags with arrows, and a curved swap arrow between indices 3 and 6. The after-state shows the scan tag unmoved over the incoming 1.
5. **Compaction pointers (§4, minor).** Read and write as amber tags with arrows above the cells, plus a copy arrow from index 4 to index 2. Mark the logical length with a bracket over [1, 2, 5] and grey the tail as "ignored".
6. **Insertion sort shift (§3, minor).** For [4A, 2B, 4C, 1D], show the saved 1D lifted out, three cells shifting right with arrows, and 1D dropped at index 0. That makes "shift only strictly larger keys preserves ties" visible.

## Minor findings
1. [B] Learner text contains process language (failure mode 12):
   - "All displayed outputs were checked on Python 3.12.14" (`:52`);
   - "The notes were inspected; a full video viewing is not claimed" (`:188`);
   - "The current online documentation is newer than the separately recorded native execution snapshot" (`:192`).
2. [C] `IntervalUnionFigure` shows [1,4], [2,3] and [4,5]. The closing interval checkpoint uses [1,7], [2,3] and [7,8], the same nested-then-touching structure with renamed numbers. That is acceptable as transfer, but close.
3. [C] The fixed-width window identity (§6, sums 4, 3, 6, 5) has no drawing. The moving-window lab covers only the variable width. A two-row strip showing one value leaving and one entering would suffice.
4. [D] As in the sibling records, the Guided LeetCode set's mirror problems should say "reconstruct without looking" in their `focus` text.
5. [E] Shared items, not counted per topic: code renders at a fixed 12 px and scrolls sideways. `LessonTable` stacking is under separate review; its header cells extend past the column at 390 px.

## Verified clean
- **Blueprint coverage:** half-open versus closed endpoints, comparator/NaN policy, stability and pivot ties, exact pointer invariants, signed-window failure, preprocessing and space costs, integer feasibility bounds, and the time-range synthesis project with acceptance cases.
- **Necessary conditions:** retained, including "nonnegative values" for the variable window, "prevalidated sorted input", "expected over pivot choices", "monotone predicate proved, not observed", the comparison-model lower bound, and "bisect insertion still shifts".
- **Programmes:** all 17 match.
- **Labs:** no prediction gates. Every swept state is free of NaN/undefined and line overlaps. The empty array, single value, unreachable target and budget below the job count all give correct readouts ("none; each job needs at least one slot"). The merge lab rejects larger-head moves with an explanation.
- **Bridges:** the next-lesson bridge to Backtracking & Divide-and-Conquer resolves to an existing topic.

## Corrections

Fixer, 2026-11-27. Changed files: the topic entry; `OrderedPatternLabs.jsx` and `ordered-pattern-labs.css` (rewritten); new `OrderedPatternFigures.jsx` and `ordered-pattern-figures.css` (all static drawings and the shared drawing primitives); the practice dataset (`focus` text only). `ordered-pattern-models.js` and `ordered-pattern-examples.js` are unchanged, so all 17 programmes and their printed output are as reviewed.

Visual vocabulary used, recorded at the top of `ordered-pattern-figures.css` and following the Linked Lists drawings:
- cells are charcoal boxes with a sand outline and a bold value;
- gaps are thin ticks, amber where the answer can still lie;
- pointer names are outlined tags with a line to the boundary or cell they name, amber for the first pointer and blue for the second;
- the inspected cell has an amber outline and tint;
- proved or finished cells are dashed and dimmed, with a bracket underneath naming the region;
- tied records carry blue, violet or rose identity hues in every row;
- a moved or copied value is a dashed amber arrow;
- no green or olive anywhere.

Every drawing is an SVG at most 340 viewBox units wide with labels of 13 units or more, so labels render at 12 CSS px or larger in the narrowest column.

### Material findings
1. **Practice leak: fixed.**
   - The `[0,0,0]` checkpoint is replaced by a new task with new numbers and a new context. A warehouse records daily net stock changes `[3,−3,3,0]`; count the runs with net change exactly 3, writing the frequency map before each lookup. The answer is 5 = 1+0+2+2; the repeated 0 total is why a set would report 3.
   - The new task no longer asks why insertion follows the lookup, which §7 teaches.
   - `[0,0,0]` stays as body teaching (now drawn) and in the programme, as it is no longer a practice answer.
   - **Shared-capacity checkpoint:** now a print queue with orders `[5,5,9]` and budget 5 (answers: 5 without sharing, 4 with sharing). The rate lab's fixed jobs `[3,6,7]` cannot reproduce it.
   - **In-body boundary checkpoint:** now `[10,30,30,60]` with targets 30 and 40. Both targets are outside the lab's −10…20 range, and the array is not among the lab's arrays.
   - **Check script:** `leak-check.mjs` in this folder. It confirms each setup and answer appears only in its own checkpoint, and not in body text, figures, labs, programme code/output or practice. It also checks lab reach and recomputes the answers. Result: passed, 5 tasks, 8 checkpoints.
2. **Narrow bar: fixed.**
   - All drawings and labs are now SVGs with explicit text classes in viewBox units (13–17), at most 340 units wide. Lab controls and readouts are in rem.
   - Measured with a real 32 px default font (`fix-evidence/results.json`): the smallest label in any drawing or lab state is 13.4 px at 390 px and 26.4 px at 768 px. None of the 13 visuals has a label below 12 px.
   - The pair matrix now has full-size row and column value headers, each with its index above or beside it. Left is coloured amber and right blue.
3. **Hidden marks at 16 values: fixed.**
   - The boundary strip wraps into rows of eight cells. The L/H tags, mid tag and region brackets are drawn in whichever row holds their gap or cell, so nothing scrolls.
   - A select of four arrays replaces the typed array input: the default duplicates, empty, single value, and a 16-value array from −9 to 19.
   - The rule select now reads "≥ target" / "> target".
   - Swept at 390 and 768: no text outside its SVG, no overlaps, no page overflow.
4. **Formatted-text figures: redrawn.**
   - **`PrefixCancellationFigure`:** values are cells, with ticks between and around them labelled with boundary numbers and P = 0, 4, 2, 5, 6. A bracket marks [1,3) over −2 and 3, and arrows from P[1] and P[3] lead to "P[3] − P[1] = 5 − 4 = 1".
   - **`PartitionRegionsFigure`:**
     - one 7-cell array per state;
     - scan (amber) and greater (blue) tags on boundaries;
     - region brackets (< 4, = 4, unknown, > 4);
     - a two-headed swap arrow between indices 3 and 6;
     - an after state with scan unmoved over the incoming 1.
   - **`CompactionFigure`:**
     - read (amber) and write (blue) tags, with lines to their cells;
     - a dashed copy arrow from index 4 to index 2;
     - a "kept" / "logical length 3" bracket;
     - a dimmed, bracketed "ignored" tail;
     - read moving past the end to a dashed position 5.
5. **Missing drawings: added.** Both new figures sit before their walkthrough paragraphs, which were reordered to follow them.
   - **New `MergeLevelsFigure` (§3):**
     - eight records 5A 2B 4C 7D 1E 3F 2G 6H, in runs of 1, 2, 4 and 8, with lines joining merged runs;
     - "8 moves" per level and "3 merge levels = log₂ 8";
     - the tied 2s keep blue B and rose G, and B stays before G.
   - **New `PrefixFrequencyFigure` (§7), first panel:** [2,−1,2,−1] with k = 1.
     - Arcs run from boundaries 2, 3 and 4 back to 0, 1 and 2, labelled [0,2), [1,3) and [2,4).
     - Rows show P, need and found, and a step list beside the drawing gives the map after each step.
   - **Second panel:** [0,0,0] with k = 0. It shows 1 + 2 + 3 arcs coloured by right boundary, the multiplicity reason a set fails.
6. **Page overflow: found and fixed.**
   - **Cause:** found by bisecting with `display: none`. The closing checkpoint prompt contained the unbreakable token `upper_bound(values,target).`, wider than the 390 px column at the reader's text size.
   - **Fix:** a space after the comma lets it wrap. `scrollWidth − clientWidth` is now 0 at 390, 768 and 1280.
   - **Why the review probe missed it:** it skips text with any non-visible overflow ancestor.
7. **Lab chrome: removed.**
   - The labs no longer use `.lesson-lab`, eyebrows, h3s or explanatory notes. Each is an inline `op-lab nt-lab` section with only an accessible name, in this order:
     1. the drawing;
     2. a one-line readout;
     3. the shared `Stepper`;
     4. one control row.
   - Each lab's question is a lead sentence in the prose before it (boundary, merge, pair, window and rate labs).
   - Controls are cut to what the question needs. The boundary lab lost its typed input/Apply/Reset form. The pair and window labs lost their separate reset buttons; the stepper's Reset restores defaults.
   - Figure captions are ordinary body-size `figcaption` text after the drawing. Panel titles are plain text lines.
8. **Green fills: removed.**
   - Proved cells are dashed and dimmed, with a sand or blue bracket.
   - Kept cells use a blue bracket.
   - The interval union is a thick amber line.
   - Unused slot room in the rate lab is hatched charcoal.

### Diagram gaps
1. Merge sort levels: drawn (material 5).
2. Prefix-frequency count: drawn, both panels (material 5).
3. Prefix boundaries: redrawn (material 4).
4. Partition as one array: drawn (material 4).
5. Compaction pointers: drawn (material 4).
6. Insertion sort shift: new `InsertionShiftFigure` in §3. The tied 4s are blue A and violet C.
   - **Upper panel:** inserting 4C, with a comparison arrow to 4A and "4A not larger: stop".
   - **Lower panel:**
     - 1D lifted into a dashed "saved" box;
     - three shift arrows;
     - a dashed arrow writing 1D into index 0;
     - the result row 1D 2B 4A 4C.

### Minor findings
1. Process language removed:
   - the Python 3.12.14 sentence;
   - the "notes were inspected" sentence;
   - the documentation-snapshot sentence.
2. The interval checkpoint now uses unsorted input with a touching-then-nested structure: [4,9], [1,4], [5,6] (closed union [1,9]). The figure keeps nested-then-touching in sorted order. It was also redrawn without a scroll wrapper, with amber for the union.
3. New `FixedWindowFigure` in §6: [3,−4,5,2,−1,4] with the width-3 window, then the next window. The 3 is marked "leaves" (dashed rose) and the 2 "enters" (blue); the sums are 4 and 4 − 3 + 2 = 3.
4. Every Guided LeetCode problem's `focus` now begins "Reconstruct §N’s … without looking:".
5. Not changed here: the shared items (code text size, `LessonTable` stacking) are left to their separate review. The visually hidden `thead` cells extend past the column but do not create page overflow here.
6. The reviewers' wordbreak check found hyphen breaks in the lab readout ("after-region") and in the prefix caption ("binary-search"). Both phrases were reworded.

### Verification
- **Build and serve:** `npx vite build --outDir dist-fix-bsearch`, served with `vite preview` on port 5984. Edge persistent profile with `default_font_size` 32: computed `html` 32 px, prose 23 px at 390 and 768.
- **Page probe (`fix-evidence/results.json`):** overflow 0 at 390, 768 and 1280; no console errors; smallest label per visual at each width.
- **Lab sweep (`fix-evidence/sweep.json`, at 390 and 768).** States covered, 836 in total:
  - every select option × slider values at both ends and in between × every step;
  - every rate button at budgets 2–10;
  - seven merge head sequences, including rejected and tie-breaking moves;
  - every static figure.

  Results:
  - smallest label 13.4 px;
  - no SVG text outside its drawing;
  - no text overlapping text and no stroke through text;
  - no literal undefined/null/NaN/Infinity;
  - no page overflow and no console errors.
- **Reviewers' checks** (`fix-evidence/closure-checks.txt`): wordbreak on the final build found no broken words. Boxedge and arrowtext ran on the build just before the last two wording edits and the hatch-fill fix: no text crossing box edges and no stroke through text. The final sweep repeats the stroke-through test.
- **JSX:** `node scripts/find-jsx-comma-text.mjs` on the topic entry and both component files: no findings. Map notation such as `{0: 1}` is written as string literals.
- **Screenshots** of the changed drawings at 390 px: `fix-evidence/`.

## Closure

Closure reviewer (independent of the fixer), 2026-11-27.
- **Build checked:** http://localhost:4796 (built 21:36, after the last source edit at 21:32). The new drawings and checkpoints render.
- **Font:** Edge persistent profile with `default_font_size` 32; computed `html` 32px at 1280, 390 and 768.

Verdict: **ACCEPT**. Every material finding, every diagram gap and every minor finding is closed, and no regression was found.

What I checked:
- **Practice and leaks (finding 1).** I opened and read every checkpoint answer and the project solution, and recomputed the new numbers with Python `-B`:
  - the warehouse [3, −3, 3, 0]: prefixes 0, 3, 0, 3, 3 and 5 runs; a set reports 3;
  - the print queue [5, 5, 9] with budget 5: 5 without sharing (rate 4 needs 7 slots), 4 with sharing (ceil(19/4) = 5);
  - [10, 30, 30, 60]: boundaries 1 and 3, `lower_bound`(40) = 3;
  - the closed union of [4,9], [1,4], [5,6] is [1, 9].

  All 17 programmes still match their printed output. I searched the rendered page text before §9 (disclosures open) for each setup and answer phrase: warehouse, [3,−3,3,0], [5,5,9], [4,9], [1,9], upper/last occurrence, the project records, "count 3 / total 10". The only hit is the in-body [10,30,30,60] checkpoint itself. No lab can reach these states: the boundary lab's four fixed arrays and −10…20 slider, and the rate lab's fixed jobs [3, 6, 7].
- **Narrow bar (finding 2).** Every SVG label in all 17 drawings measures at least 13.4 px at 390 px and 26.4 px at 768 px, with 0 labels below 12 px (`scratchpad/closure/heap/svgfont.cjs`). The lab sweep's per-state minimum matches.
- **Lab sweep at 1280, 390 and 768 px** (`closure-evidence/lab-sweep-arrowtext-boxedge.txt`, `scratchpad/closure/ord/sweep.cjs`):
  - boundary lab: four arrays × two rules × targets −10, −9, 0, 4, 19, 20, stepped to the end (144 states per width);
  - pair lab: targets 0–20 at 8 values, to the end;
  - window lab: three inputs × targets 1, 5, 6, 15, to the end;
  - rate lab: budgets 2–10 × every rate button;
  - merge lab: three head sequences, including a rejected move and a tie-reversing completion ("original tie order changed").

  Results: no undefined/null/NaN/Infinity, no SVG text outside its drawing, no text overlap, no line through text, no sideways scrolling, no page overflow and no console errors.
- **Hidden marks at 16 values (finding 3).** At 390 px with target 20, the strip wraps into rows of 8 with L, H and mid visible (`boundary-16-values-target20-390-32px.png`).
- **Boxedge and arrowtext, rerun on this build** (`scratchpad/closure/ord/boxedge.cjs`, `arrowtext.cjs`, roots `main section.op-lab, main figure`; every select option, every button and the step-through to both ends, at 1280/390/768): "no text crossing box edges" and "no stroke-through-text hits".
- **Captures** of all 30 figures and lab states at each width (`scratchpad/closure/ord/cap/`, contact sheets in `closure-evidence/`):
  - the redrawn prefix boundaries, partition and compaction figures (finding 4);
  - the merge-levels and prefix-frequency drawings (finding 5);
  - the insertion-shift and fixed-window figures.

  I read each against its caption and prose: the need/found rows of [2, −1, 2, −1] are 1, 0, 2, 1 / 0, 1, 1, 1; B stays before G at every merge level; the swap arrow runs between indices 3 and 6.
- **Page overflow (finding 6).** 0 at 390, 768 and 1280.
- **Chrome and colour (findings 7 and 8).** The labs are inline `op-lab nt-lab` with no eyebrows or visible h3s. Captions are body-size and follow the drawings. I saw no green in any capture.
- **Minor findings.**
  - The three process-language sentences are gone.
  - All 14 Guided LeetCode `focus` texts begin "Reconstruct §N's … without looking:".
  - `node scripts/find-jsx-comma-text.mjs` on the topic and both component files: no findings.
  - The only "NaN" in the page text is the prose on unordered values.

Remaining: none.
