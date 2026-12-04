# Algorithm Correctness, Loop Invariants & Termination — skill-conformance review

Reviewed: 2026-11-27, source as of commit 3f426dcd plus working tree. The lesson files have no working-tree changes:
- `algorithm-correctness-loop-invariants-termination.jsx`;
- `AlgorithmCorrectnessLabs.jsx`, `algorithm-correctness-labs.css`;
- `algorithm-correctness-models.js`, `algorithm-correctness-examples.js` and the practice dataset.

Reviewer: independent.
Verdict: material improvements

The argument is rigorous and well ordered:
- contract parts (first/any/absent, mutation, completion) and the empty-range universal statement;
- four obligations including both exits, induction behind preservation, partial versus total correctness;
- too-weak and too-strong invariants, with hypothetical admitted states;
- backward reasoning through assignments, frame and conservation clauses;
- the four-region partition with the faulty-increment counterexample;
- well-foundedness, Euclid's divisor-set invariant, lexicographic measures;
- recursive (strong induction) and iterative powers with a conserved product;
- composition across helpers and the earlier algorithm families, tests chosen from proof obligations, and the scope of finite checks.

All 13 programmes reproduce their printed output, and every stated number recomputes. The closing practice does not leak.

The weaknesses are in the pictures:
- **Text-box figures.** All four inline figures are formatted text, not drawings.
  - `ProofBoundaryFigure` is three columns of sentences.
  - `AssignmentHistoryFigure` is a table.
  - `DescentFigure` is two text rows.
  - `SortedContractFigure` is two text columns.
- **Missing canonical pictures.** The field's canonical pictures are absent: the array-region invariant diagram with its boundary marker (the Gries "array diagram"), and the loop's control-flow graph annotated with the invariant.
- **Labs.** The four labs do draw array cells. However, every cell's labels overrun the cell at every width, the partition lab never marks low/middle/high on the array, and all four labs are bordered, filled cards with titles and lead paragraphs.
- **Page overflow.** One figure forces page-level overflow at 390 px.

**No section visual vocabulary.** No visual vocabulary exists for Algorithms. Drawings were judged against `references/visuals-and-labs.md`, and against the conventions proposed in `linked-lists-stacks-queues/review.md`:
- active pointer names as amber outlined tags above the cells;
- identity hue per item, carried across views;
- the active operation as an outline or arrow style.

The labs depart from these conventions:
- pointer names are small text inside the cells;
- no identity hue (the "from #k" text is the only identity cue);
- the same green fill means "rejected" in the search lab, "kept" in compaction and "0s region" in partition.

## Evidence

Rendered page: http://localhost:4799/learn/topic/algorithm-correctness-loop-invariants-termination (fresh production build).

**Captures.** Edge persistent profile with `default_font_size` 32. Computed `html` font size was 32px at 1280×900, 390×844 and 768×1024. Captures were taken of all eight visuals at each width (`scratchpad/review/a4/capture.cjs`).

**Lab sweep at all three widths** (`a4/sweep.cjs`, plan `a4/ac/plan.json`):
- inputs: default, empty list, eight values at −20…−13, absent target, nine values (rejected), malformed input, 0/0, 96/89 and 97/1;
- both checkbox states and every candidate-invariant option;
- each trace stepped to its end.

Sweep results:
- No console errors.
- No literal undefined/NaN/Infinity, and no raw TeX in any lab state.
- Validation messages are correct.

**Narrow bar** (`a4/minfont2.cjs`, 390 and 768 px): every visual's smallest label is ≥ 20.8 px, so the 12 px bar passes. Lab and figure text is rem-sized at 32 px, while body prose renders at 23 px.

**Overflow and text overrun:**
- `a4/textwide2.cjs` (text-node scan, excluding scrolling and clipping parents);
- `a4/boxfit.cjs` (cell text against its own border).

**Code** (Windows CPython 3.12.8): all 13 examples match. Recomputed independently:
- 3¹⁰⁰ mod 7 = 4 and gcd(84, 30) = 6;
- the first-occurrence failure (0, 1) and isqrt(15) = 3;
- [1, 2, 0] under the faulty increment ending [1, 0, 2].

**JSX:** `node scripts/find-jsx-comma-text.mjs` on the topic and lab files: no findings.

## Material findings
1. [E] Every array cell in the search, compaction and partition labs has labels wider than the cell. They run across the cell border into the neighbouring cell at all three widths (`search-cells-overrun-390-32px.png`, `search-cells-overrun-1280-32px.png`).
   - **Cause.** `.proof-cell` is a fixed 58 px (44 px below 600 px) box, but its labels are rem-sized: `.7rem`/`.65rem` = 20.8–22.4 px at a 32 px default.
   - **Measured overrun (`boxfit.cjs`):**
     - "unknown" overruns by 53 px at 390 and 46 px at 1280;
     - "index" by 17 px;
     - "rejected", "next", "from #", "read" and "write" by 7–13 px.
   - **At 390 px** the row reads "inde inde inde index / next unkr unkr unknown". In the compaction and partition rows the "read write" pointer text and "from #3" collide.

   Fix:
   - Size cells in `em`/`ch` from their longest label, or shorten the labels ("i 0", "?" for unknown, "✓" for rejected).
   - Move pointer names out of the cells as tags above them (see diagram gap 2).
   - Let the row wrap or scroll as a unit instead of squeezing fixed-pixel cells.
2. [E] Page-level horizontal overflow of 109 px at 390 px (`sorted-contract-page-overflow-390-32px.png`).
   - **Responsible element:** `SortedContractFigure`'s `.proof-contract-comparison`. It is a fixed `grid-template-columns: 1fr 1fr` with no narrow breakpoint, and its unbreakable words "multiplicities:", "Sorted:" and "obligations" at 32 px push the second column to x = 499.
   - **Second source, only when the first exercise's solution is opened:** the single word "comparisons/multiplications" (x = 468) in the solution prose (`:163`).

   Fix: stack the two columns below about 30 em, and write "comparisons and multiplications".
3. [C] The basic picture of a loop invariant, the array split at a boundary into "already established" and "still unknown" regions, is never drawn as a figure. The control flow it governs is shown only as sentences (failure modes 3 and 15).
   - **`ProofBoundaryFigure`** (§2, `AlgorithmCorrectnessLabs.jsx:289`) is a line "Initialize i=0 → Boundary: no match before i" followed by three columns of sentences ("i = n / All positions are rejected / Return −1"). Its arrows are text glyphs ("→", "↶").
   - **Lab cells.** The region picture first appears only as coloured cells inside the search lab. Those cells are illegible (finding 1), and the boundary i is not marked on the array, only printed in a readout above it.
   - **Compaction and partition** (§4 and §5) are each defined in prose and bullet lists before any picture. The partition's region boundaries low/middle/high are never drawn on the array: the lab shows a text key ("0s: [0,1) 1s: [1,5) …") above unmarked cells.

   Fix: see diagram gaps 1–3.
4. [C] All four labs and all four inline figures are framed cards (failure mode 1).
   - **Card frame.** `.proof-lab, .proof-inline` have a gold border, a filled `#12140f`/`#0e1415` panel and padding.
   - **Lab chrome.** Each lab opens with an `h3` question title and a lead paragraph.
   - **Controls.** Each lab carries an input form, an Apply button, a checkbox, four step buttons (Previous / Next / Finish / Reset) and a "Try a changed proof" / "Transfer" disclosure.
   - **Search lab extras.** It adds a candidate-invariant select and a four-entry obligation list. All setup controls sit above the drawing.

   Fix:
   - Drop the frames and `h3`s, and put each lab's question in the prose before it.
   - Keep one input row and one step row under the drawing.
   - Move the "Try a changed proof" text into the following prose.
5. [C] Green and olive throughout, against the theme rule:
   - `.is-known`/`.is-zero` cell fill `#173d2c`;
   - Euclid "whole multiples" bar `#699a75`;
   - divisor underlines `#a1c09b`;
   - figure emphasis text `#c8dfbe`;
   - validity ticks `#b3dfbc`;
   - olive panels and borders `#12140f`, `#1d2119`, `#343828`, `#77704a`, `#56553d`.

   The one green fill also changes meaning between labs (failure mode 6):
   - "rejected — no match" in the search lab;
   - "kept prefix" in compaction;
   - "known 0s" in partition.

   Fix: use neutral and amber. Give each region its own declared shade, and keep it for the same role (processed/established) across the three labs.

6. [E] `AssignmentHistoryFigure` breaks its headers mid-word at 390 px (failure mode 9). `.proof-history th, td { overflow-wrap: anywhere }` with `table-layout: fixed` splits "Program", "overwrite", "before", "replacing" and "Assign" across lines (`a4/midword.cjs`).

   Fix: remove `overflow-wrap: anywhere`, and recompose the three-column table as the two-box drawing in minor finding 1, which also removes the need for the table.

## Diagram and illustration gaps
1. **The invariant as an array diagram (§2, material).** Currently: `ProofBoundaryFigure` sentences.
   - **Array:** draw [4, 9, 2, 9] as four cells with indices underneath.
   - **Boundary:** a vertical boundary marker labelled `i`, with the region left of it labelled "[0, i): no 9" and the region right of it "[i, n): unknown".
   - **States:** three states in one row of small multiples: i = 0 (empty processed region), i = 1, and the matching return at i = 1 with the cell outlined.
   - **Annotation:** "continuing step: boundary moves one cell right; claim re-established".

   This is the canonical Gries/Cornell picture the lesson's own Further-learning entry points to. Place it directly after the invariant sentence (`:40`) and before the four obligations.
2. **Loop control flow with its proof edges (§2, material).** Draw a small flow graph:
   - init box → loop-head circle annotated with the invariant;
   - guard diamond with a false edge to "return −1";
   - body diamond "a[i] = target?" with a yes edge to "return i";
   - no edge "i ← i + 1" looping back to the loop head.

   Label each edge with its obligation: "Initialize", "Preserve", "Exit: guard false", "Exit: match". This replaces the three sentence columns and makes "a proof that mentions only the bottom exit misses the early return" visible.
3. **Partition regions with boundary tags (§5, material).** Currently: the text key and unmarked cells. Proposed:
   - one array with three amber pointer tags low / middle / high above the cells, and brackets underneath labelled "0s", "1s", "unknown", "2s";
   - the three update cases as before/after pairs: a 0 swapped to low with both tags advancing; a 1 advancing middle; a 2 swapped with high−1 while middle stays and the incoming cell is marked "?".

   Reuse the same drawing in the lab, with tags following the state, so the lab's question ("what do you know about the swapped-in occurrence?") is answered by the picture.
4. **Compaction read/write as two pointers over two rows (§4, minor).** The lab already has the two rows. Draw `read` and `write` as tags above the working row, with an arrow from the read source in the upper (original) row to the write destination. Mark the reusable gap [write, read) with a hatched bracket.
5. **Euclid as tiled multiples (§6, minor).** The remainder bar is one undivided green block plus the remainder. Tile q blocks of length b (two blocks of 30, then 24 for 84 = 2 × 30 + 24), and carry the remainder block down as the next row's b. The shrinking second coordinate then becomes a visible staircase across steps.
6. **Termination measures (§6, minor).** `DescentFigure` is text.
   - **Real descent:** draw the real-number descent as points on a number line approaching 0.
   - **Lexicographic descent:** draw the pair sequence (2, 1) → (2, 0) → (1, 2) → (1, 1) as a path on a small lattice of natural-number pairs, with the row-drop steps highlighted. This also serves the rectangle-visit example (`:112–114`).
7. **Iterative power invariant (§7, minor).** Show result × factor^remaining = 3⁵ as tiles: one factor tile moving into `result` on odd steps, and factor squaring while `remaining` halves (5 → 2 → 1 → 0).

## Minor findings
1. [C] `AssignmentHistoryFigure` is a three-column table. Two variable boxes `left`/`right` with value arrows per program point, and the lost 3 struck through, would show the overwrite.
2. [E] Empty-list lab states place a 290 px-max `<p>` inside the scroll strip. At 390 px it scrolls sideways by 10 px ("Empty list: the rejected prefix…"). At 390 px every lab row with 6 or more cells also scrolls (`proof-array-scroll` 401–445 / 290 px for eight values).
3. [C] Lab and figure text is rem-sized and renders at 32 px, which is 1.4× the 23 px body prose. Labs look larger than the text they illustrate, which is the opposite of the usual problem. It is also the root cause of finding 1.
4. [D] Guided practice includes LeetCode 69 Sqrt(x). That is the same task as the first closing exercise, whose solution shows a complete program. This is acceptable as reconstruction practice, but the `focus` should say "reconstruct after closing the local solution".
5. [B] The search lab's obligation panel uses "admitted state" and "applicable states" before the prose defines "admitted". The prose says "any state satisfying its assumptions" only after the lab (`:55`).
6. [C] The lab's checkbox labels ("Try the faulty jump: i = min(i + 2, n)") introduce the faulty jump before §3 explains it with the assertion programme.

## Verified clean
- Blueprint coverage: all seven outcomes are taught, including the deeper Hoare-triple branch, the Euclid halving bound and the modular transfer.
- Correctness claims keep their necessary conditions:
  - the arithmetic model on every bound;
  - assert removal under `-O`;
  - fixed-width overflow;
  - "no counterexample through length 4" scoped as finite coverage.
- Closing practice: no exercise answer appears in the body, programme output or a reachable lab state. Lab reach checked: n = 15 is not a search input, and the maximum and break/continue tasks have no lab.
- All labs: no console errors, no NaN/undefined, finite readouts at every tested input, and validation messages for bad input. The Euclid lab rejects (0, 0) with its stated reason.
- No raw `_`/`^`/TeX in the rendered text. The Hoare triple renders as `{P} command {Q}`.
- Next-topic bridge (Hashing) and annotated sources are present.

## Corrections

Fixer: topic author, 2026-11-27, working tree on top of 3f426dcd. Files changed:
- `src/learn/data/topics/algorithm-correctness-loop-invariants-termination.jsx` (topic entry);
- `src/learn/components/lesson-labs/AlgorithmCorrectnessFigures.jsx` (new: drawing primitives and all inline figures) and `algorithm-correctness-figures.css` (new: vocabulary header and styles);
- `src/learn/components/lesson-labs/AlgorithmCorrectnessLabs.jsx` (rewritten labs);
- `src/learn/components/lesson-labs/algorithm-correctness-labs.css` (deleted; nothing else imported it);
- `src/learn/data/practice/algorithm-correctness-loop-invariants-termination.js` (LeetCode 69 focus).

The models (`algorithm-correctness-models.js`) and the 13 programmes (`algorithm-correctness-examples.js`) are unchanged.

All drawings now follow `docs/teaching/algorithms-data-structures/visual-vocabulary.md`, declared in the header of `algorithm-correctness-figures.css`:
- charcoal cells with a sand outline;
- boundary ticks in the gaps;
- pointer tags above the boundary or cell they name (amber first, blue second, sand third);
- brackets under cells naming regions;
- amber outline and tint for the active cell;
- dashed amber arrow for a copy;
- rose for a cell that contradicts its claimed region and for a counterexample state;
- identity hues (blue, rose, violet, cream) per occurrence.

Region roles keep one look in every drawing:
- unknown or unread cells are plain sand;
- established output (kept prefix, classified 0s/1s/2s) has a light neutral fill;
- cells that no longer matter (rejected search positions, compaction gap) are dashed and dimmed.

### Material findings
1. **Cell labels overrunning cells.** Fixed. Every array is now SVG drawn in viewBox units: cells are 32 units on a 36-unit pitch, values are 16 units bold, and labels are 13 units.
   - Labels inside cells are only the value and a short `#k` occurrence tag. Indices sit under the cells.
   - Pointer names are tags above the boundary or cell. "rejected/next/unknown", "read write" and "from #3" are gone from cells; regions are named by brackets.
   - Tags that coincide stack in fixed tiers, and the upper tag's line stops at the lower tag. Bracket labels that would collide drop to a second line.
   - `b2-boxedge.cjs` (all states at 1280/390/768, 32 px default font): no text crosses a box edge in any state.
2. **Page overflow.** Fixed. `SortedContractFigure` is now a 340-unit drawing (original row, two candidate rows, an empty struck slot for the lost 2), and "comparisons/multiplications" now reads "comparisons and multiplications".
   - `proof/capture.cjs` measures page overflow 0 px at 390, 768 and 1280 with a 32 px default font. No element extends past the viewport.
3. **Basic invariant picture missing.** Fixed (diagram gaps 1–3).
   - `InvariantArrayFigure` draws [4, 9, 2, 9] at i = 0, i = 1 and the matching return. It shows the amber `i` tag on the boundary tick, the brackets "[0, i): no 9" and "[i, n): unknown", indices under the cells, and the continuing-step note between panels. It sits right after the invariant sentence in §2.
   - `LoopFlowFigure` replaces `ProofBoundaryFigure` and precedes the four obligations. It draws init box → loop head I (invariant beside it) → guard diamond (false → return −1) → match diamond (yes → return i) → i ← i + 1 → back edge, with the edges labelled Initialize, Preserve, Exit: guard false and Exit: match.
   - The search lab draws the same strip with its tag following the state.
   - §4 has a new `CompactionSnapshotFigure` before the invariant bullets.
   - §5 has `PartitionRegionsFigure` before the region definition and `PartitionCasesFigure` before the update table.
4. **Card chrome on labs and figures.** Fixed.
   - Figures have no border, fill or padding.
   - All five labs use the shared `Investigation` wrapper: inline, title kept only as the hidden accessible name. Each lab has a lead question sentence in the prose before it.
   - Order inside each lab: drawing, then one control row, then the shared stepper (Back / Next step / Reset), then one live sentence.
   - Removed: "Finish trace", the per-lab `h3` and lead paragraphs, the "Try a changed proof", "Transfer" and "why is the other swap different" disclosures, and the duplicate state-label and check lines. Their teaching moved into the prose after each lab (§3 candidate paragraph, §4 trailing-slots sentence, §6 b = 0 sentence) or into the partition-cases caption.
   - The search lab's candidate-invariant select and obligation list are now a separate §3 lab (`InvariantCandidateLab`). It has three selects (input, claim, update rule), a drawing of admitted boundaries (amber dot), non-admitted boundaries (hollow) and counterexample states (rose ring, with a rose arc for the failed preservation step), and a four-line obligation list.
5. **Green/olive, and one green with three meanings.** Fixed.
   - No green or olive remains in the topic files.
   - The region roles above are the same in the search, compaction and partition drawings.
   - The Euclid remainder is amber over sand tiles, divisor underlines are amber, and pass marks are neutral.
6. **Mid-word breaks in the assignment table.** Fixed. The table is replaced by `AssignmentHistoryFigure`, two SVG panels in which variable boxes per program point show the values. The original 3 is blue and 8 is rose, the box just written is outlined amber, and "3 lost" / "both 8" notes sit in rose.
   - No `overflow-wrap: anywhere` remains.
   - `b2-wordbreak.cjs`: no broken words at 1280/390/768 across all lab states (one earlier hit, the hyphenated "before-state" in the partition-cases caption, was reworded).

### Diagram gaps
1–3. Done (see material finding 3). The partition lab now draws the low/middle/high tags and the 0s/1s/unknown/2s brackets. It marks the occurrence swapped in from high with an amber "?", and outlines any cell that contradicts its region in rose (the faulty rule on [1, 2, 0]).
4. **Compaction.** Done.
   - `read` (amber) and `write` (blue) tags sit above the working row.
   - A dashed amber arrow runs from the source in the A₀ row to the destination.
   - Brackets name kept, gap (dashed) and unread.
   - Kept duplicate values carry identity hues (the two 5s are blue #0 and rose #2).
5. **Euclid.** Done. Each step is a row on one shared scale: q sand tiles of length b, then the amber remainder (84 = 2 × 30 + 24 shows two 30-tiles and a 24 block). Each next row has the previous b as its length, so the rows form a staircase as the lab steps.
6. **Termination measures.** Done. `DescentFigure` is now two drawings:
   - a number line with 1, 1/2, 1/4, … approaching an open 0;
   - a 3 × 3 lattice of (r, c) with the path (2, 1) → (2, 0) → (1, 2) → (1, 1), where the row drop is the amber arrow.
7. **Iterative power.** Done. `PowerTilesFigure` draws five tiles of 3 in four rows (1 × 3⁵, 3 × 9², 3 × 81¹, 243 × 6561⁰). Result tiles are amber, and factor blocks are outlined groups whose count is remaining. The values were recomputed in Python: 3⁵ = 3 × 9² = 3 × 81 = 243, and 81² = 6561.

### Minor findings
1. Done (material finding 6).
2. **Empty-list paragraph and scroll strips.** Done. The empty-list text is an SVG label inside the drawing, and no strip scrolls: eight cells fit in 350 units.
3. **Lab and figure text larger than prose.** Done. Figure and lab HTML text is `.72rem` (23 px at a 32 px default, equal to the prose), and SVG labels are 13–16 units. Smallest rendered label per drawing (`proof/minfont.cjs`): 13.0 px at 390 and 21.6 px at 768, none below 12 px.
4. **LeetCode 69 focus.** Done. It now says this is the first closing exercise on the official judge and to close the local solution and reconstruct it.
5. **"Admitted" used before it is defined.** Done. The §2 lab no longer mentions admitted states. §3 defines "admitted" in the paragraph before `InvariantCandidateLab`.
6. **Faulty jump introduced before §3.** Done. The faulty jump appears only in the §3 lab, whose lead sentence explains i ← min(i+2, n) first.

### Other changes
- The prose uses `index` and the drawings use `i`; the §2 lead says so.
- Fixed the missing space in "justify −1".

### Verification
Build `npx vite build --outDir dist-fix-proof`, served on port 5985, with an Edge persistent profile at `default_font_size` 32 (computed html 32 px, prose 23.04 px). Evidence is in this folder: `fix-results.json`, plus `fix-invariant-array-390-32px.png`, `fix-loop-flow-390-32px.png`, `fix-compaction-lab-390-32px.png` and `fix-partition-cases-1280-32px.png`. Scripts are copies of the reviewers' `minfont`/`b2-*` checks, pointed at port 5985, plus `capture.cjs`.
- **Page check** (`capture.cjs`): 9 figures and 5 labs; page overflow 0 at 390/768/1280; no console errors; no undefined/null/NaN/Infinity.
- **Smallest label** (`minfont.cjs`): ≥ 13.0 px at 390.
- **Stroke through text** (`b2-arrowtext.cjs`, every select combination and every stepper state at three widths): no visible text crossed; every hit is a visually hidden lab title (see Open).
- **Leaks and notation** (`leak-and-text-check.cjs`, in this folder): 40 lab states checked. No closing-practice answer or setup phrase is in any lab state. The only body hits are pre-existing: the Sources link "Python — gcd and isqrt" and the English phrase "does not break the proof". No raw notation appears, and no undefined/null/NaN/Infinity.
- **JSX:** `node scripts/find-jsx-comma-text.mjs` on the three changed .jsx files reports no findings.

### Open
- The arrow-text scan reports the shared wrapper's visually hidden lab titles. They are 1 px clipped screen-reader text, not visible, and come from the shared `Investigation` wrapper; changing that is a shared fix, not this topic's. Nothing else is open.

## Closure

Closure reviewer: independent (the original reviewer), 2026-11-27. Checked against http://localhost:4796 (`dist-review2`, built 23:20, after the last topic-source change at 23:09).

Verdict: **ACCEPT**. Every material finding, material diagram gap and minor finding is closed.

### What I checked
- **Setup.** Edge persistent profile with `default_font_size` 32. Computed html was 32 px at 1280×900, 390×844 and 768×1024. Scripts are in `scratchpad/closure/a4c/`.
- **Page (`capture.cjs`, `textwide2.cjs`):**
  - page overflow is 0 px at all three widths, both with solutions closed and with every `details` opened;
  - no console errors;
  - no undefined/null/NaN/Infinity and no raw `_`/`^`/TeX;
  - nothing scrolls sideways except the shared code blocks and `LessonTable` headers (shared items).
- **Narrow bar (`minfont3.cjs`).** The smallest label in each of the 14 drawings and labs is ≥ 13.0 px at 390 and ≥ 21.6 px at 768. No label is below 12 px.
- **Mid-word breaks (`midword.cjs`, 390, every figure and lab).** None.
- **Lab sweep (`sweep.cjs`, plan `ac-plan.json`, 1280/390/768):**
  - search lab: default, empty, eight values at −20…−14, absent target, nine values (rejected);
  - candidate lab: every input × claim × update combination;
  - compaction lab: default, empty, eight negatives with −20 removed, all-removed, none-kept;
  - partition lab: default, empty, eight values, all 2s and invalid input, under both the correct and faulty rules;
  - Euclid lab: 84/30, 89/55 (the longest trace, 10 steps), 96/1, 0/96, 96/0, and the rejected 0/0 and 97/1.

  Every stepper was run from its first state to its last. Results:
  - no text outside its drawing, no box overrun and no stroke through a label;
  - no overflow and no console error;
  - validation messages are correct.
- **Scan flags I inspected visually:**
  - The scan flags each cell's value against its `#k` tag. These are glyph-box overlaps of two stacked labels, which read cleanly in the captures (`closure-partition-faulty-390-32px.png`), including three-character values such as "−20".
  - The flow-graph labels inside their diamonds are expected bounding-box flags.
  - The fixer's arrowtext hits on the visually hidden `Investigation` titles are 1 px clipped screen-reader text. Not visible; this is a shared-wrapper item.
- **Drawings read in page order at 390:**
  - the invariant array strip (tag on tick, brackets, indices below);
  - the loop flow graph with obligation edges;
  - compaction with read/write tags and the dashed copy arrow;
  - partition regions, the three cases and the faulty-rule lab ending [1, 0, 2] with the 0 outlined rose in the 1s region;
  - the Euclid staircase;
  - the descent number line and lattice;
  - the power tiles;
  - the sorted-contract rows.

  All are real drawings, unframed and consistent with `docs/teaching/algorithms-data-structures/visual-vocabulary.md`: amber/blue pointer tags, region brackets, identity hues on duplicate occurrences, and no green.
- **Numbers recomputed:**
  - power tiles 1 × 3⁵ = 3 × 9² = 3 × 81¹ = 243 × 6561⁰ = 243;
  - the candidate-lab prose (bounds-only admits i = 4 and the wrong return at i = 3; the faulty jump from i = 0 to i = 2 skips the 9 at index 1);
  - the Euclid traces.
- **Practice.** The three closing exercises and their solutions are unchanged. No answer or setup phrase is reachable in the new candidate lab (fixed inputs, search only) or in any other lab state. The LeetCode 69 focus now says to reconstruct after closing the local solution.
- **JSX:** `node scripts/find-jsx-comma-text.mjs` on the topic and both component files: no findings.

### Remaining
- Minor, not blocking. In the Euclid lab, rows whose tile is very short omit its length label (for example "5 = 1 × 3 + 2" has an unlabelled 3-tile), and the last rows shrink to hairlines. The equation above each row carries the numbers, so this is acceptable.

Evidence: `closure-partition-faulty-390-32px.png`, `closure-euclid-staircase-390-32px.png` (this folder).
