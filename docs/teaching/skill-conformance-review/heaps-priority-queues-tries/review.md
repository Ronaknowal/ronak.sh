# Heaps, Priority Queues & Tries — skill-conformance review

Reviewed: 2026-11-27, source as of commit 3f426dcd plus working tree. Lesson files unmodified:
- `heaps-priority-queues-tries.jsx`;
- `HeapTrieLabs.jsx` and `heap-trie-labs.css`;
- `heap-trie-examples.js`, `heap-trie-models.js` and the practice dataset.

Reviewer: independent.
Verdict: material improvements

The prose is careful:
- shape versus order, and why the root is the minimum (transitivity along ancestors);
- sift-up and sift-down invariants, including the smaller-child rule;
- the bottom-up build budget (4 + 4 + 3 = 11);
- `heappushpop` versus `heapreplace`;
- the top-k boundary with duplicate occurrences;
- tickets for stable ties, and lazy stale entries with an honest cost statement;
- k-way merge as a frontier;
- trie terminal flags, prefix-safe deletion, output-sensitive suggestion cost, and shortest/longest-prefix policies.

All 10 programmes reproduce their printed output.

The lesson draws the heap's canonical picture (array strip plus complete tree, with index labels) and a left-to-right character trie.

The weaknesses:
- **Practice leaks.** All four closing tasks are answered on the page, by body prose, a lab disclosure, the §1 table or a reachable lab state.
- **Fixed-pixel text.** Every lab and figure sets fixed pixel font sizes (14 px body, 12 px notes, 10–11 px labels), so the labs ignore the reader's text size. Several labels sit below 12 px at every width.
- **Labels under strokes.** The heap tree draws its index labels where its own edges pass through them.
- **Sideways scrolling.** The trie figure and the heap tree scroll sideways at 390 px, hiding the stored words and deep positions.
- **Card-style labs.** The labs carry topic-owned eyebrows, h3s, presets and long control rows above the drawing.

**No section visual vocabulary.** None exists for Algorithms & data structures. I judged against `references/visuals-and-labs.md` and, for consistency, the conventions proposed in `linked-lists-stacks-queues/review.md`:
- node = shape with value;
- reference = arrow;
- empty = ⊥;
- active pointer = amber outlined tag;
- identity hue per item carried across views.

Here the heap marks position state (active, compared, swapped) correctly with outlines. Item identity has no hue. When 0 sifts up, the moving value cannot be followed by colour between array and tree, only by reading numbers. The prose itself warns that "an index describes its current location, not a permanent item identity", which is exactly where an identity hue would help.

Evidence: rendered page at http://localhost:4795/learn/topic/heaps-priority-queues-tries.
- **Captures** (`scratchpad/review/alg/capture.cjs`): Edge persistent profile with `default_font_size` 32. The computed `html` font size was 32px at 1280×900, 390×844 and 768×1024. Every figure and lab was captured and inspected at each width.
- **Lab sweep** (`scratchpad/review/heap/sweep.cjs`, `sweep2.cjs`; sticky header made static; checker `scratchpad/review/ex/labcheck.cjs`), every state stepped to the end:
  - heap lab: push/pop/build on the default, 12 alternating ±9x values, empty, singleton and a descending 12-value array;
  - top-k: default, 16 values with k = 8 and k = 1, and one value with k = 8;
  - trie: four operations × queries "ca", ε, "abcdef" and "do" on the default set, an 8-word × 6-letter set with ε, and "do, dog, dot".

  Results: no console errors, no literal undefined/null/NaN/Infinity, no page-level overflow, and no SVG text outside its SVG.
- **Narrow bar** (`scratchpad/review/ex/minfont2.cjs`, which extends `b2/minfont.cjs` to labs with `data-lab`): results in finding 2.
- **Code** (Windows CPython 3.12.8, `scratchpad/review/ex/run2.py`): all 10 programmes match their `expected` output. Independently recomputed:
  - the default push trace [0, 2, 1, 7, 5, 9];
  - the 15-node budget 11;
  - top-k sets [1, 5, 9] → [5, 9, 9];
  - the 9-node trie count;
  - practice A [1, 2, 3].
- **JSX:** `node scripts/find-jsx-comma-text.mjs` on the topic and lab files: no findings.
- **Scratch:** `scratchpad/review/heap/`.

## Material findings
1. [D] Every closing task (§8) is answered on the page (failure mode 16).
   - **B. "always swaps a too-large parent with its left child; give a smallest counterexample"** (`:128`). §2 gives the answer: "if a replacement root is 10 with children 4 and 2, swapping with 4 leaves 4 above 2, still invalid" (`:41`). The solution is the same [10, 4, 2]. The heap lab's "Transfer" disclosure repeats the idea ("The root replacement 9 must swap with right child 2, not left child 4", `HeapTrieLabs.jsx:111`), and the lab can build [10, 4, 2] and pop.
   - **C. "insert do, dog, dot; delete do, then dog; predict exact/prefix lookup and suggestions"** (`:131`). `TriePrefixLab` accepts any starting word list (8 words, a–z). Starting words "do, dog, dot" with "Delete a word" = do ends at "Stored words in this snapshot dog · dot". Starting words "dog, dot" with delete dog shows the g-only prune. Prefix suggestions for "do" then give [dot] (sweep, `s2.txt`).
   - **D. "earliest event; every word with a prefix; smallest key above a target; exact ID"** (`:135`). The §1 table "Match the structure to the query" (`:22–28`) answers all four rows: min-heap, trie, ordered collection/balanced BST and hash map.
   - **A. "smallest k occurrences"** (`:124`). The task is a program to write, and its expected output is part of its specification, so this is the mildest case. Still, the top-k lab disclosure asks "For the smallest k values instead, which heap order would expose the item to replace?". The §3 checkpoint gives the reasoning ("The smallest retained value is the one that might be replaced, so it belongs at the root"), which makes A a symmetric copy.

   Fix:
   - **B:** change it to a sift-up fault (for example "stops after the first swap") or a max-heap with ties, and remove the "10 with children 4 and 2" example from §2 or the disclosure.
   - **C:** use a word set the lab cannot hold, such as words with uppercase or non-ASCII letters (the lab accepts lowercase a–z only), or more than 8 words. Or ask about a counted (multiset) trie.
   - **D:** give requests the table does not list, such as "the median of a stream", "the most recent record with a given prefix" or "all IDs in a numeric range", or move the table's mapping after the practice.
   - **A:** drop the lab disclosure's last question.
2. [E] The labs and figures use fixed pixel font sizes and ignore the reader's text size (`heap-trie-labs.css:1–83`). With a 32 px default font, prose renders at 23 px, but:
   - lab body text is 14 px and notes 12 px;
   - the heap array index labels ("i = 0", `.heap-array-strip small`) are 11 px;
   - the top-k ribbon labels ("#1", "kept", "discarded", `.top-k-stream-ribbon :is(small, span)`) are 10 px (13 of 38 labels below 12 px at 390 and 768 px);
   - the trie query strip "read/next" labels are 10 px.

   These fail the 12 px narrow bar at every width, and the whole lab reads at about half the prose size (`heap-lab-fixed-px-text-390-32px.png`).

   Fix: size lab text in rem/em like the prose, keep every label ≥ 12 px at 390 px, and recompose the ribbon (wrap or show fewer cells per row) rather than shrinking it.
3. [E] The heap tree's edges run through its own index labels. `HeapPicture` draws "i = n" 43 units below each node centre, and the child edges start 23 units below it (`HeapTrieLabs.jsx:54, 58`). Every internal node's label therefore sits on its outgoing edges.
   - **Default heap:** "i = 0" and "i = 1" are crossed (`heap-index-labels-crossed-by-edges-390-32px.png`).
   - **Sweep:** "i = 2", "i = 3", "i = 4" and "i = 5" are crossed in the 12-value and top-k (k = 8) states at all widths.
   - **Trie:** in the 8-word set, the edge letters "a", "f" and "m" are crossed by neighbouring edges.

   Fix: put index labels above-left of each node (or inside a small tag beside the node), or start edges at the label's lower edge. In the trie, offset edge letters perpendicular to their edge.
4. [E] At 390 px the drawings that carry the point scroll sideways.
   - **`TrieSharingFigure` (§6, 538/350 px):** the visible part ends at "ca" and "do". The terminal nodes car, cart, cat and dog, with their ✓ and double rings (the figure's whole point: "car is a stored word and also the prefix of cart"), are off-screen (`trie-figure-words-offscreen-390-32px.png`).
   - **Labs:** the trie lab scrolls in every state (538–762 px). The heap tree scrolls at 12 entries (592/350) and its array strip at 717/350. The top-k tree at k = 8 hides its right half.
   - **768 px:** the 8-word trie (762/691) and the 12-entry heap array (717/691) still scroll. Nothing scrolls at 1280 px.

   Fix: draw the trie top-down (root on top, children below) so depth grows downward and width follows the branching factor, which suits a narrow column. Wrap the heap array onto rows of 4–6 cells. At 390 px, scale the heap tree to the column with the labels kept ≥ 12 px.
5. [C] The labs are topic-owned cards with more controls than their questions need (failure modes 1 and 4). The local `Investigation` wrapper adds an eyebrow ("COMPLETE SHAPE + PARENT ORDER", "KEEP THE BOUNDARY THAT CAN STILL MATTER", "FOLLOW A PREFIX, THEN ASK WHETHER IT ENDS A WORD") and an h3 to each lab. All three inline figures open with a bold `figcaption` title above a bordered block.
   - **Heap lab:** before the drawing it has a 12-integer input, an operation select, a push-value input, Run, three presets and a two-sentence "Draft edits apply …" note. After it come metrics, a validity line, a feedback panel, three step buttons, a disclosure and a note.
   - **Trie lab:** a word-list input, a four-option operation select, a query input, Run and a note precede the drawing. A state table under its own h4 ("Inspect exact prefixes and terminal flags") repeats the drawing.

   Fix: drop the eyebrows and h3s, and state each lab's question in the preceding prose. Keep one row under the drawing:
   - **Heap lab:** operation + value + step.
   - **Trie lab:** query + operation + step, with the word list in a disclosure.

   Remove the presets that the prose does not use.
6. [C] The lazy-update priority queue is never drawn (failure mode 3). See diagram gap 1.
   - **§4:** it introduces a composite of a heap of tuples and a dictionary of current entries, with stale entries "physically stored until popped". It is taught with a three-row table of priority/ticket/payload and prose.
   - **Labs:** none shows a stale entry, the dictionary or a skipped pop.

   This is the mechanism behind the blueprint's "stable entry identity" and "stale-update" success criteria.
7. [C] Green fills carry meaning: "thick green outlines mark a completed swap", node circles `#1d2a20`-style dark green, top-k "kept" cells, and the inline chips use `#8b986f`/`#d5dfbd` olive. That is against the theme rule, and the swap state should use an amber outline or a dashed style instead.

## Diagram and illustration gaps
1. **Stale entries and the current-entry map (§4, material).** Currently: a table and prose. Proposed, using the `stablePriorities` scenario:
   - **Heap:** a heap array of tuple cells (priority, ticket, job).
   - **Map:** a `current` map column whose arrows point to the live tuples.
   - **Update:** after "update report → 0", the old report tuple is greyed and struck "stale" while a new tuple with its new ticket receives the map arrow.
   - **Cancel:** "cancel paint" removes paint's map entry, leaving its tuple greyed.
   - **Pops:** a pop strip shows "skip stale" for the greyed tuples and "return" for the live one.
2. **k-way merge frontier (§5, minor).** Draw three sorted runs as horizontal strips, each head outlined and linked into a 3-node heap, the output strip growing below, and the next record of the popped head's run sliding in. The frontier idea returns in graphs, so the picture would carry forward.
3. **Bottom-up build on the tree (§3, minor).** `HeapConstructionFigure` lists index chips by height row. Draw the 15-node complete tree instead, with each node labelled by its sink budget (0/1/2/3) and shaded by height, and the processing order 6 → 0 as numbered amber tags. That shows "most nodes are near the bottom" geometrically.
4. **Shortest versus longest prefix (§7, minor).** On the a/app/apple/map trie, trace "applesauce" with terminal nodes marked. Put a "shortest stops here" tag at a and a "longest returns here" tag at apple, and mark where the path ends at "apple" + "s".

## Minor findings
1. [B] §1's lead-in says the lesson's two parts are "two different uses of branching structure". The heap array is introduced before the reader has seen why array positions suffice (`:35`). The lab shows both views, but the prose describes the index formulas before the lab that draws them (failure mode 1, mild).
2. [C] The top-k lab draws discarded occurrences as a text line ("#1: -99 · #3: -98 …") under its own h4. The ribbon above already marks them; drop the repeat.
3. [D] The Guided LeetCode set follows `dsa-practice.md`. As in the sibling records, the mirror problems' `focus` text should say "reconstruct without looking".
4. [E] Shared items, not counted per topic: code renders at a fixed 12 px and scrolls sideways; `LessonTable` stacking is under separate review.

## Verified clean
- **Blueprint coverage:** zero-based min-heap convention, complete shape, smaller-child repair, bottom-up build, list resizing (amortized wording), top-k with duplicates and display cost, stable tickets, lazy deletion costs, trie terminal flags and code-point policy, and output-sensitive enumeration.
- **Necessary conditions:** retained, including "an ascending array is a heap but not conversely", "heapq on 3.12 versus 3.14 max-heap functions", "suggestion cost is not O(P)" and "recursion limit on long suffixes".
- **Programmes and recomputation:** all 10 programmes match; the push trace, build budget, top-k sets and trie node count recompute.
- **Labs:** no prediction gates. Invalid input keeps the active trace with an alert. Empty heap, singleton, ε word and over-length inputs behave as described. No NaN/undefined in any swept state.
- **Bridges:** to Graphs (next) and to Shortest Paths are present.

## Corrections

Fixed 2026-11-27 by the topic author (not an independent re-review). Evidence: `fix-evidence/fix-results.json`, four 390 px / 32 px captures in `fix-evidence/`, the sweep and leak scripts beside them, and `check_fix_numbers.py`, which recomputes every new or changed number.

There is still no Algorithms visual vocabulary. The drawings follow the conventions proposed in `linked-lists-stacks-queues/review.md`: node boxes or circles holding values, arrows for references and edges, ⊥ for empty. Colour roles are charcoal neutrals, amber for marks and boundaries (terminal rings, the top-k boundary, compared and swapped outlines, repair-order tags) and blue for the item or path being followed. Where items are contrasted, each keeps one identity hue: report amber, save blue and paint grey in the stale-entry drawing, and run 0 amber, run 2 blue and run 3 grey in the merge drawing. There is no green or olive.

### Material findings
1. **Practice leaks.** All four tasks have new contexts and new numbers.
   - **A:** the k fastest request latencies, [420, 170, 580, 170, 330, 610, 250] with k = 3 → [170, 170, 250]. The values are outside the top-k lab's −99…99 range, its stream is now fixed, and the lab's disclosure question about the smallest k is gone (all lab disclosures are removed). The solution programme and its expected output are updated; `verify-heap-trie-examples.mjs` passes.
   - **B:** now a max-heap insertion that stops after one swap. The smallest counterexample is [90, 50, 70] with 100 inserted. The lab draws only min-heaps and accepts −99…99. The §2 example of 10 with children 4 and 2 stays, because it no longer answers any task.
   - **C:** now a counted trie: tracker ×2, trackers and tracked; delete one tracker, then trackers. It also asks for a set-trie contrast. The lab accepts at most 6 words of 1–5 letters, so it cannot hold these words, and it has no counts.
   - **D:** four new requests that the §1 table does not list: lowest free seat, longest shared prefix for a misspelling, usernames in an alphabetical range, and most recent entry. They come with a new solution disclosure.

   A rendered-page scan of the body, captions, SVG text and aria-labels (`fix-evidence/leaks.cjs`) finds no answer or setup phrase outside §8. The only hit is "spell", inside "interchangeable spelling".
2. **Fixed px text.** Lab and figure text now inherits the prose size (`clamp(1rem, 1.25vw, 1.08rem)`), with small labels in em. The SVGs scale to the column and grow with the reader's text size. At 390 px with a 32 px default font, the smallest rendered label is 12.9 px (the build-figure digits); every other drawing label is 14.4 px or larger. At 768 and 1280 px the smallest label is 24 px or larger. These figures cover every swept lab state.
3. **Labels under edges.** Heap index labels sit inside each node box ("i = 3", or "#n" in top-k), and edges run from box bottom to box top. The trie is redrawn with the character inside each node and stored-word labels placed only where they clear every node, edge and label; the geometry code tests this. The sweep finds no text crossed by any line, circle or rect in any state. The only arrowtext hits are the intended strike lines through the two stale tuples.
4. **Sideways scrolling.** The trie is drawn top-down. The heap drawings hold at most seven positions (three full levels), and the array strip wraps. Nothing scrolls, and the page has no overflow at 390, 768 or 1280 px in any swept state (89 heap, 84 top-k and 465 trie states). At 390 px the four-word trie, including car, cart, cat and dog with their rings, is fully visible.
5. **Lab chrome and controls.**
   - **All labs:** eyebrows and visible h3s are removed. The title is kept only as a visually hidden accessible name, with no border or fill. Each lab's question is now a lead sentence in the prose just before it.
   - **Heap lab:** drawing, then stepper, then one operation row (push value / pop / build from 7, 2, 9, 1, 5). Operations chain on the finished heap. Presets, the 12-integer input, the drafts note, the selection readout and the transfer disclosure are removed.
   - **Top-k lab:** ribbon and heap, then a k select (1–6) and the stepper. The stream input and the discarded-occurrence text line are removed.
   - **Trie lab:** drawing and query strip, then the stepper and one row (query, operation, Trace), with the word list in a disclosure. The state table and its h4 are removed.
   - **Figures:** the three inline figures lost their bordered blocks and bold figcaption titles; the captions now sit below the drawings.
6. **Missing stale-entry drawing.** New `StaleEntryFigure` in §4, placed before the programme. It draws the heap list in index order as tuple cells: (0, 3, report), (1, 1, paint), (1, 2, save), (4, 0, report). A current-map column has arrows from report and save to their live tuples. Paint is marked cancelled, and the old report is marked replaced; both stale cells are dashed and struck. A pop list below shows "return report", then "skip paint, return save". The state is recomputed with heapq in `check_fix_numbers.py`.
7. **Green fills.** All green and olive are removed. Swapped positions use a thick amber outline and compared positions a dashed amber outline; the moving value has a blue fill. Top-k "kept" cells are amber-outlined, trie terminals have an amber double ring, and the build chips are replaced by the tree figure.

### Diagram gaps
1. **Stale entries:** drawn (see material finding 6).
2. **k-way merge frontier:** new `MergeFrontierFigure` in §5. It uses the programme's sources [1, 4, 9], [], [1, 3, 10] and [2, 8] just after the first output. Heads are outlined, run 1 is shown as ⊥ empty, and the frontier heap is 1 (run 2) over 2 (run 3) and 4 (run 0). The output strip holds the 1 from run 0, and the caption explains how 4 slid in. The values are recomputed with heapq.
3. **Bottom-up build:** `HeapConstructionFigure` now draws the 15-node tree. Each node shows its sink budget, shaded by height on an amber ramp, and amber tags 1–7 give the processing order from index 6 to the root. The caption carries the sum 8 × 0 + 4 × 1 + 2 × 2 + 1 × 3 = 11. The following paragraph no longer repeats it.
4. **Shortest versus longest prefix:** new `PrefixPolicyFigure` in §7, before the walkthrough. It draws the a/app/apple/map trie with the applesauce path in blue, the tags "shortest: a" and "longest: apple", "passes app", and a dashed "next s: no edge" stub. A query strip above it shows the five letters read and the missing s.

### Minor findings
1. **Formulas before their drawing:** fixed. The heap lab, which draws the array and the tree, now comes before the index-formula paragraph, and that paragraph reads the formulas off the drawing. The pop walkthrough now follows the sift-down explanation.
2. **Duplicate discarded line:** removed.
3. **Mirror-problem wording:** the focus text for 703, 208 and 23 now says "Reconstruct section N's … without looking".
4. **Shared code styling and `LessonTable` stacking:** not changed here. They belong to shared components outside this topic's files.

### Notes
- `heap-trie-models.js` keeps its exported API and limits, so `scripts/verify-heap-trie-models.mjs` still passes unchanged. The changes are an additive `movingIndex` trace field and reworded note strings, using non-breaking hyphens and no hyphenated compounds that break at 390 px. The new drawing geometry lives in `src/learn/components/lesson-labs/heap-trie-geometry.js`, and the lab-only limits (7 heap positions; 6 words of up to 5 letters) are enforced in the lab.
- `scripts/review-heap-trie-lesson.cjs`, a historical review script, targets the old lab markup (`.heap-trie-steps` "Next: …" buttons and the starting-array input), so it no longer matches. It is a shared script that was not edited.

## Closure

Closure reviewer (independent of the fixer), 2026-11-27.
- **Build checked:** http://localhost:4796 (`dist-review2`, built after the fix). The new text renders: the latency task, the stale-entry, merge-frontier and prefix-policy figures, and the top-down trie.
- **Font:** Edge persistent profile with `default_font_size` 32; computed `html` 32px at 1280, 390 and 768.

Verdict: **ACCEPT**. Every material finding, every diagram gap and every minor finding is closed. One cosmetic item is left (below).

What I checked:
- **Practice (finding 1).** I opened and read all four solutions, and verified each new answer.
  - **A:** [170, 170, 250]. The values sit outside the top-k lab's fixed stream, and that lab no longer has an input.
  - **B:** [90, 50, 70] + 100 gives [90, 100, 70, 50] after one swap, and the repair gives [100, 90, 70, 50]. Fewer than three stored values cannot fail.
  - **C:** after deleting one tracker, then trackers: counted tracker 1, s pruned, below track = tracked (1), tracker (1). The set-style trie prunes s then r and stops at tracke.
  - **D:** the four requests are not in the §1 table.

  The fixer's `check_fix_numbers.py` runs with no failures. I independently recomputed the stale-entry heap list [(0,3,report), (1,1,paint), (1,2,save), (4,0,report)], its pop sequence (return report; skip paint, return save) and the merge frontier [(1, run 2), (2, run 3), (4, run 0)] with `heapq`. All 10 programmes match their output.

  I searched the rendered body text (all disclosures open, everything before §8) for each task's setup and answer phrases: latencies, 420/170, tracker, counted trie, 90/50, one swap, theatre/seat, spell, usernames, most recent. There are no hits, apart from unrelated uses ("alphabetical order" on tuple ties, "the most recent valid match" in the prefix-policy note). No lab can reach a task: the heap lab is a min-heap limited to 7 positions, the top-k stream is fixed, and the trie lab is limited to 6 words of 5 letters with no counts.
- **Text size and narrow bar (finding 2).** I measured every SVG label at 390 and 768 px (`scratchpad/closure/heap/svgfont.cjs`). The smallest label is 12.9 px (build-figure digits) at 390 px and 25.5 px at 768 px, with 0 labels below 12 px in all 8 drawings. The lab sweep's per-state minimum was 15.1 px. Lab text follows the reader's size.
- **Lab sweep at 1280, 390 and 768 px** (`closure-evidence/lab-sweep.txt`; `scratchpad/closure/heap/sweep.cjs`):
  - heap lab: default trace, then a chain of push −99/99/0/−50/42/7/8, pop, build and pop. This covers the 7-position limit message and the longest value −99.
  - top-k: every k from 1 to 6, stepped to the end.
  - trie: the default words, six 5-letter words, a six-word branching set, an over-long word list (rejected with an alert, previous words kept) and "a, ε", each × all four operations × queries ab, ε, abcde and zz.

  Results: no undefined/null/NaN/Infinity, no SVG text outside its drawing, no line through any text, no sideways scrolling, no page overflow and no console errors. The only text-box overlaps the sweep flags are a node's value and its "i = n" / "#n" label stacked inside the same box. The screenshots show them separate (`closure-evidence/heap-lab-after-chain-390-32px.png`).
- **Captures** (`scratchpad/closure/heap/cap/`, every visual at all three widths). The heap labels now sit inside the node boxes, clear of the edges (finding 3). At 390 px the four-word trie, including car, cart, cat and dog, is fully visible, and the six-word branching trie fits too (`trie-lab-six-words-390-32px.png`, finding 4). The page overflow is 0 at every width. The only stroke-through-text hits are the intended strike lines through the two stale tuples (`stale-entry-figure-390-32px.png`).
- **Chrome and colour (findings 5 and 7).** There are no eyebrows or visible h3s and no bordered figure blocks. Each lab is ordered drawing → stepper → one control row, and its question sits in the preceding prose. I saw no green or olive in any capture.
- **Diagram gaps:**
  1. The stale-entry figure is drawn before the programme (finding 6).
  2. The merge-frontier figure shows ⊥ for the empty run and one hue per run.
  3. The build tree shows the sink budgets and repair order 6 → 0, with the sum 11.
  4. The prefix-policy trie shows the shortest/longest tags and the missing s edge.
- **Minor findings:**
  1. The heap lab now precedes the index-formula paragraph, which reads the formulas off the drawing.
  2. The discarded-occurrence line is gone.
  3. Every mirror problem's `focus` starts "Reconstruct section N's … without looking".
- **JSX:** `node scripts/find-jsx-comma-text.mjs` on the topic and lab files: no findings. In the page text, only the prose on NaN ordering contains "NaN".

Remaining (minor, cosmetic): the heap lab's metrics do not use the singular. A one-swap trace reads "1 swaps", and "1 comparisons" can appear (`HeapTrieLabs.jsx:80`). Pluralize conditionally.

### Coordinator follow-up (2026-11-27)

Applied the closure minor item: the heap lab metrics now pluralise conditionally (1 entry / 1 comparison / 1 swap).
