# Linked Lists, Stacks & Queues — skill-conformance review

Reviewed: 2026-11-27, source as of commit 3f426dcd plus working tree. Lesson files unmodified:
- `linked-lists-stacks-queues.jsx`;
- `LinkedFoundationsLabs.jsx`, `LinkedTraversalLabs.jsx`, `MonotonicStackLabs.jsx`;
- `QueueRingFigure` in `SystemsMechanismFigures.jsx`, plus their CSS, models, examples and the practice dataset.

Reviewer: independent.
Verdict: material improvements

The prose is rigorous:
- interface versus storage;
- conditional costs;
- the reversal invariant;
- the bracket-stack invariant;
- ring-buffer full/empty disambiguation;
- the LRU composition;
- Floyd's meeting and reset proofs, explicit middle contracts and the left-heavy split;
- the monotonic-stack charging argument;
- the strict-boundary histogram proof.

All 10 programmes reproduce their output, and every practice answer recomputes. The cycle, middle and monotonic labs draw real nodes, arrows and bars.

The weaknesses:
- **Practice leaks.** All four closing practice tasks are answered by programme output printed in the body, or are reachable lab states.
- **Basic object.** The linked list itself (node = value + next, and the two local edits) is introduced as formatted text, not drawn.
- **Sideways scrolling.** The cycle, middle and monotonic drawings are fixed-pixel SVGs that scroll sideways at 390 px, and the cycle and middle labs at every width. The loop that defines a cycle is off-screen at 390 px.
- **Smaller defects.** Two label overruns, card-style labs with many controls, and green fills throughout.

**No section visual vocabulary.** No visual vocabulary exists for Algorithms & data structures. Drawings were judged against `references/visuals-and-labs.md`:
- the data-structures colour row: the same node keeps its hue across views, and the active operation uses an outline or arrow style;
- reading flow;
- the 12 px narrow-label bar.

The lesson draws a node three different ways:
- `nt-flow` text boxes in §2;
- circles with value/next text in the reversal lab;
- circles with `slow`/`fast` text in the traversal labs.

None of them shows the value/next fields as parts of the node. A short section vocabulary would settle this:
- **node** = two-field box [value | next];
- **reference** = arrow leaving the next field;
- **None** = ⊥ mark;
- **active pointer names** = amber outlined tags above nodes;
- **identity hue** per node, carried across views;
- **stack** = vertical column with its top marked;
- **queue / ring** = slots in a row or ring with head and next tags.

Evidence: rendered page at http://localhost:4795/learn/topic/linked-lists-stacks-queues.
- **Captures:** Edge persistent profile with `default_font_size` 32. Computed `html` font size was 32px at 1280×900, 390×844 and 768×1024. All seven labs and their drawings were captured at each width and inspected: reversal, bracket, queue ring, cycle, middle, next-greater and histogram (14 captures per width).
- **Lab sweep at all three widths** (`scratchpad/review/alg/labs2.cjs`): every select option combination, ranges at min/mid/max (0, 4/5, 9 nodes), every preset button, and every step to the end.
  - No console errors and no literal undefined/NaN/Infinity. No page-level overflow.
  - `traversal-scroll` scrolls sideways at 390 px in every cycle- and middle-lab state with more than 3 nodes, and at 768 and 1280 px at 9 nodes.
  - `monostack-scroll` scrolls sideways at 390 px in every state.
  - The reversal lab's empty state draws its text outside the SVG at 390 px.
  - Targeted captures with the sticky header made static (`llshots.cjs`): the ring at step 7 and the reversal lab's empty state.
- **Narrow bar** (`minfont.cjs`, 390 and 768 px, 32 px default font): the smallest label in every visual is ≥ 12.0 px. The narrow bar passes, because the sideways-scrolling SVGs keep 14 px labels by scrolling rather than shrinking.
- **Code** (Windows CPython 3.12.8): all 10 programmes (`linkedExamples`, `linkedTraversalExamples`, `monotonicStackExamples`) match their printed output. I independently recomputed:
  - practice A (μ = 4, λ = 3, meeting at t = 6 on n6, reset pairs ending (n4, n4));
  - practice C strict [3, 2, 1, 3, 2, 1, 0] and ≥ [1, 2, 1, 1, 2, 1, 0];
  - practice D's boundaries and area 6;
  - the [2, 4, 8, 10] window means.

  All are correct.
- **JSX:** `node scripts/find-jsx-comma-text.mjs` on the topic file and the three lab files: no findings.
- **Scratch:** `scratchpad/review/alg/ll/`.

## Material findings
1. [D] Every closing practice task (§13 A–D) is answered by a programme's printed output on the same page, and is also a reachable lab state (failure mode 16).
   - **A. "n6.next = n4, all values 7: predict μ, λ, meeting, reset path"** (`:177`).
     - The §9 `cycle` programme prints "nodes / tail target: 7 4 → entry: n4 cycle size: 3". Its own "Before running" question asks "what survives when the tail instead points to n4?" (`:120`).
     - `LinkedCycleLab` reaches it exactly: 7 nodes, "Tail points to n4", all values 7, stepped through meeting and reset.
   - **B. "six-node chain: both middles and the left-heavy split; then seven"** (`:178`).
     - The §10 `middle` programme prints "size: 6 first / second: n2 n3 / returned chains: ['n0','n1','n2'] ['n3','n4','n5']".
     - `LinkedMiddleLab` reaches lengths 6 and 7 with both policies and the cut.
   - **C. "[4, 4, 2, 5, 5, 3, 6] strict and ≥; pushes and pops for [9, 8, 7, 6, 10]"** (`:179`).
     - The `greater` programme prints "readings: [9, 8, 7, 6, 10] … pushes / pops: 5 4".
     - `NextGreaterLab` accepts custom readings (12 integers −20…20) with a strict/≥ select, so the first array is typable.
   - **D. "[3, 1, 3, 3, 2] boundaries, two maxima; [2, 2] with equality as blocker"** (`:180`).
     - The `histogram` programme prints "heights: [3, 1, 3, 3, 2] left / right: [-1, -1, 1, 1, 1] [1, 5, 4, 4, 5] area / witness: 6", and "[2, 2] … area 4".
     - `HistogramBoundaryLab` accepts custom heights.
   - **In-body checkpoint.** "Capacity is 3, head is 2 and size is 2 … where does the next insertion go?" (§5, `:78`) is `CircularQueueLab` at capacity 3, step 9 ("dequeue · head 2 · size 2 · next insertion slot 1").

   Fix:
   - Remove the practice inputs from the programmes' fixture lists, or change the practice inputs. For example: a 10-node chain with the tail to n6, which is beyond the labs' 9-node maximum; 13+ readings; heights above 20.
   - Or change the asked contract so the labs cannot compute it: nearest smaller-*or-equal*; the right-heavy split; previous-greater distances.
   - Make the ring checkpoint capacity 5.
2. [C] The linked list's basic object is never drawn (failure modes 3 and 15).
   - **§2 anatomy.** It is an `nt-flow` strip of three text boxes: "head → A / value 4 · next B", "Node B / value 7 · next C", "Node C / value 9 · next None" (`:31`). The node's two fields, the head reference and the None terminator are words inside boxes, with no arrows.
   - **Local edits.** "Insert X after A: set X.next = A.next, then A.next = X" and "remove after A: A.next = A.next.next" (`:34`) are prose only. These are the two operations every later section builds on, and the field's canonical before/after pointer picture is absent.
   - **§3 invariant.** "Save following → Reverse current.next → Advance both references" is another `nt-flow` strip of sentences (`:53`).
   - **Labs.** The reversal lab draws nodes as circles with "value 4 / next: B" captions, so the next field is again text, not the arrow's origin.

   See diagram gaps 1 and 2.
3. [E] The traversal and monotonic drawings scroll sideways, and the cycle disappears off-screen at 390 px (`cycle-lab-loop-offscreen-390-32px.png`). `LinkedTraversalLabs.jsx:15` and `MonotonicStackLabs.jsx:16` give their SVGs fixed pixel widths (`next.length * 82 + 60`, `values.length * 52 + 72`) inside `overflow-x: auto` regions.
   - **Cycle lab:** at the default 7 nodes the visible part ends at n3. The back-edge from n6 to n2, the thing that makes it a cycle, is out of view until the learner scrolls. Its own lead tells the learner to "Scroll the chain sideways when needed".
   - **Every width:** at 9 nodes the cycle and middle labs scroll sideways at 768 and 1280 px too.
   - **Monotonic labs:** both scroll at 390 px in every state. At 1280 px their fixed-size bars and 14 px labels sit small beside 32 px prose (`next-greater-lab-1280-32px.png`).

   Fix: recompose for narrow columns.
   - Wrap the chain onto two rows with the back-edge drawn as a return arrow, or place the loop as a ring after the prefix (the canonical "ρ" shape). That makes μ and λ visible at any width.
   - Scale bar widths to the column with a `viewBox`, keeping labels ≥ 12 px. Where that fails, stack fewer bars per row.
4. [E] Two drawing labels overrun or clip.
   - **Queue ring** (`queue-ring-label-overrun-390-32px.png`): at 390 px the "HEAD + NEXT" tag is wider than its slot box and runs across the box border (`QueueRingFigure`, slot 1 at step 7, full queue).
   - **Reversal lab empty state** (`reversal-empty-clipped-390-32px.png`): "head → ∅ · no nodes to visit" is anchored at x = 80 in a 360-unit viewBox and is cut off at the right edge ("visi") at 390 px.

   Fix: put the HEAD/NEXT tags outside the slot boxes as pointer tags with arrows, and centre the empty-state text (`textAnchor="middle"` at x = 180) or move it to HTML.
5. [C] All seven labs are cards with many controls placed above the drawing (failure modes 1 and 4).
   - **Investigation labs** (reversal, bracket and ring): eyebrow, h3 and two lead paragraphs. The ring lab also has an `h4` "Inspect exact slot contents" table that repeats the ring.
   - **Cycle lab:** a range, a select, a checkbox, four preset buttons ("Empty chain", "Self-loop", "No cycle", "Reset cycle") and three step buttons (Previous / Next / "Show cycle result"). All the setup controls sit above the drawing.
   - **Next-greater lab:** input, Apply, select, three presets, Reset and three step buttons. The bars, a text list "Stack: bottom → top" and a result table follow.
   - **Histogram lab:** the same pattern plus a "Limiting bar" select.

   Fix: drop the eyebrows and h3s. Keep at most one input row plus a step row under each drawing, and fold the presets into the input's placeholder or the prose. Draw the stack itself (see diagram gap 3) instead of a text list.
6. [C] Green fills are used throughout, against the theme rule (no green/olive). Instances:
   - reversal-lab node circles: `#19221a` fill, `#8eac92` stroke (`LinkedFoundationsLabs.jsx`);
   - ring slots: dark green fill;
   - monotonic bars: `#314936` fill, `#81917b` stroke;
   - olive rules and panels: `#7f8768`, `#707950`, `#4e583d` (`monotonic-stack-labs.css`);
   - traversal panel background: `#171b14`.

   Move them to neutral/amber, and give node identity its own hue that is kept across views.

## Diagram and illustration gaps
1. **Node anatomy and the list (§2, material).** Currently: an `nt-flow` text strip. Proposed:
   - a `head` name tag with an arrow to node A;
   - each node drawn as a two-cell box [value 4 | next ●], with an arrow leaving the next cell to node B;
   - B [7 | ●] → C [9 | ⊥], with ⊥ labelled "None";
   - nodes placed at irregular heights, with the label "not adjacent in memory";
   - a second variable `x` pointing at B to show an alias.

   Use one hue per node identity (A, B and C) and reuse it in the reversal lab and later sections.
2. **Insert-after and remove-after as before/after pointer pictures (§2, material).** Currently: prose. Proposed, using the node boxes from gap 1:
   - **Insert X after A:** (1) X.next → B drawn dashed new; (2) A.next redrawn from B to X, with the old arrow struck. Number the two steps and show that doing (2) first loses B.
   - **Remove after A:** A.next bypasses B to C. B is greyed, labelled "unlinked (still reachable via x)".
   - **Remove-first:** the `head` tag moves.

   Place it directly before the cost table, which then refers to the picture.
3. **Stacks drawn as stacks (§4 and §11, material).** Currently: the bracket lab shows the stack as an HTML row of chips under the heading "Unmatched stack · top is at the top". The next-greater lab shows "Stack: bottom → top" as a text list. Proposed: a vertical column with its open end up, a "TOP" pointer and push/pop arrows.
   - **Bracket stack:** each opening bracket's cell is connected by a thin line to its position in the input strip.
   - **Next-greater:** each stack cell is joined to its bar in the bar chart. Popped indices fly to their answer slot with "j − i = 3".

   This makes the "one arrival answers three questions" table (`:147`) a picture.
4. **LRU as map + doubly linked list (§6, material).** Currently: prose and an OrderedDict programme. Proposed, for capacity 2 and requests a, b, a, c:
   - a key map (a, b) with arrows into a doubly linked recency list "oldest ↔ newest";
   - **after the second a:** a's node is unlinked and relinked at the newest end;
   - **on c:** b's node is evicted from both the list and the map (two strikes).

   This is the canonical composition picture. The text says "neither structure alone provides both".
5. **Fixed-width window (§8, minor).** Draw a deque of three slots sliding over [2, 4, 8, 10]. When 10 arrives, 2 leaves at the left and 10 enters at the right, with the running total (14 → 22) beside it.

## Minor findings
1. [C] The ring lab's "Inspect exact slot contents" `h4` table repeats the ring drawing. The ring's "Arrows show increasing slot indices … not pointers stored in the buffer" note is a useful caution, but it is needed only because slot-order arrows and pointer arrows share one style. Give slot-order arrows a distinct dotted style.
2. [B] Each traversal and monotonic section has a "Before running:" sentence before its programme (`:120, 135, 156, 171`). These are prediction prompts in the prose, with answers printed immediately below. The output also answers the closing practice (finding 1). Phrase them as what to look for.
3. [A] The cost table says "Read element at position i: O(i + 1)". That is correct, but §3 and later sections switch between O(n) and Θ(n) wording. Keep "worst case" explicit where O(n) stands for the full walk.
4. [E] Shared (not counted per topic): code renders at a fixed 12 px. Code blocks and `LessonTable` tables are wider than the column at 390 px: 4 tables whose header cells reach 460–733 px inside responsive wrappers.
5. [D] Guided practice: the Foundation set (206, 203, 20) solves verbatim the lesson's `reverse`, `remove` and `brackets` programmes, and 142, 876, 739 and 84 are the deeper sections' programmes. That suits a reconstruction stage, but the `focus` text should say "reconstruct without looking". Optional 146 (LRU Cache) asks for exactly the map + doubly-linked-list structure that the lesson only describes; diagram gap 4 would prepare it.

## Verified clean
- Blueprint coverage: interface versus implementation, reference edits with stated cost conditions, reversal invariant, LIFO bracket matching, FIFO ring buffer with full/empty disambiguation, LRU composition, removal and window transfer tasks, Floyd detection and entry proofs (including the three-hop counterexample), middle contracts, monotonic stack and histogram proof. All are present and correct.
- All 10 programmes match their output, and all practice answers recompute.
- The labs never show NaN or undefined. Empty, self-loop and no-cycle presets behave correctly. The strict/≥ toggle changes the trace as the prose says ([5, 5, 6] → [2, 1, 0] versus [1, 1, 0]).
- No console errors and no page-level overflow at any width. All labels are ≥ 12 px at 390 and 768 px.
- Necessary conditions are retained: an acyclic precondition before splitting, "finite unchanging chain" for Floyd, and strict versus non-strict boundaries.
- The next-lesson bridge to Trees & Binary Search Trees is present.

## Corrections

Fixer: topic author, 2026-11-27, working tree on top of 3f426dcd. Changed files: `linked-lists-stacks-queues.jsx`; new `LinkedListFigures.jsx` and `linked-list-figures.css` (the section's drawing vocabulary is written into the CSS header); rewritten `LinkedFoundationsLabs.jsx`, `LinkedTraversalLabs.jsx` and `MonotonicStackLabs.jsx`; focus text in `practice/linked-lists-stacks-queues.js`; one error message in `monotonic-stack-models.js`. Deleted the topic's now-unused `linked-traversal-labs.css` and `monotonic-stack-labs.css`. The ring drawing moved into `LinkedListFigures.jsx`. The shared `SystemsMechanismFigures.jsx` and `systems-structures.css` are no longer imported by this topic and were not edited; `QueueRingFigure` there is now unused, and removing it is a shared-file change left to the coordinator. Programmes and their printed output are unchanged.

Vocabulary followed:
- node = two-field box [value | next] outlined in its identity hue (A blue, B rose, C violet, X cream; n0, n1 … sand);
- reference = arrow leaving the dot in the next field; None = ⊥ drawn as strokes;
- pointer names = outlined tags above the node, amber for the primary pointer and blue for the second (following, fast, right head);
- new reference = dashed amber; replaced reference = dim dashed, struck with a stroked ×; unreachable node = dimmed and dashed;
- stack = vertical column open at the top with a `top` tag; ring = slot boxes joined by dotted order arrows, with `head`/`next` tags outside the slots.

No green or olive remains in the topic's files.

### Material findings
1. **Practice leaks: fixed.** All four §13 tasks have new numbers and new contexts, and A–C also change the contract. Every input is outside every programme fixture and every lab range.
   - A: a playlist of 13 songs s0…s12 with s12.next = s3 (μ = 3, λ = 10, meeting at t = 10 on s10, reset ends at (s3, s3)). The cycle lab stops at 9 nodes, so λ = 10 is unreachable.
   - B: a right-heavy split (the rear part gets the extra node) for trains of 10 and 11 carriages, with the fast-ahead guard `fast = head.next`; the boundary is c4 in both. No lab or programme computes a right-heavy split, and the middle lab stops at 9.
   - C: previous strictly greater distances (looking back) for river levels [62, 18, 18, 47, 30, 75, 40], then greater-or-equal; 7 pushes and 5 pops, and the arrival 75 pops three. No lab computes look-back distances. The values exceed the labs' limit of 20, and their 57 cm span cannot be shifted into −20…20.
   - D: building heights [50, 35, 24, 54, 45, 45, 42] (two maxima of 168, plateau rectangle 135), and [45, 45, 45] for the equality-blocker failure (135 versus 45). The heights exceed the lab's limit of 20.
   - §5 checkpoint: capacity 5, head 3, size 4 (slots 3, 4, 0, 1; next slot 2). The ring lab offers capacities 3 and 4 only.
   - Check script: `practice_check.py` (this folder). It recomputes every answer with brute-force cross-checks, asserts the lab limits, asserts that no programme file contains a practice input or answer, and scans the rendered body text for answer phrases (`evidence/leak-scan.txt`).
2. **Basic object never drawn: fixed.**
   - §2 now opens with `NodeAnatomyFigure`, followed by its walk-through: head tag → A [4|●] → B [7|●] → C [9|⊥], nodes at different heights, field labels on A, “None” under ⊥, and the alias x → B.
   - `InsertAfterFigure` shows four panels: before; step 1, X.next = A.next; step 2, A.next = X with the old arrow struck; and the wrong order that loses B and C.
   - `RemoveAfterFigure` shows three panels: before, with x → B; remove-after, with A's arrow bypassing B and B dimmed “unlinked; x still reaches it”; and remove-first, with the head tag moved.
   - Both edit figures sit before the cost table, which now refers to them.
   - `ReversalStepFigure` replaces the §3 `nt-flow` strip and comes before its walk-through. Its three panels are the loop boundary, save-and-rewrite, and advance.
   - The reversal lab now draws the same node boxes, hues and tags.
3. **Sideways scrolling and the off-screen loop: fixed.** No fixed-pixel SVGs remain. Every drawing scales with a viewBox, and nothing scrolls: the sweep found no internal scrollers and no page overflow at 390, 768 or 1280.
   - Traversal chains (`ChainFigure`) wrap into rows of five with a return connector.
   - The tail's back reference is an amber arrow down the right edge that enters the target from below, so the loop is always on screen. Every length 0–9 was swept with every tail target at 390.
   - The monotonic bars fit up to 12 bars in the column because the pitch shrinks. Labels are 13–14 user units, at least 12.6 CSS px at 390.
4. **Label overruns: fixed.** The ring's `head` and `next` are tags outside the slot boxes. The reversal lab's empty state is an HTML sentence, not SVG text.
5. **Card-style labs: fixed.** The labs have no eyebrows, h3 headings or panels: the shared `Investigation` hides its title, and the traversal and monotonic labs are plain sections with an accessible name. Each lab's question is now a lead sentence in the prose before it. Each lab has one control row plus the shared stepper under its drawing. Removed:
   - the cycle lab's four preset buttons, value checkbox and three custom step buttons;
   - the middle lab's reset button;
   - the next-greater and histogram presets (now named in the lead sentences) and their result tables;
   - the ring lab's slot table and both lead paragraphs.

   Stacks are drawn as columns; the text list is gone.
6. **Green fills: fixed.** All fills and strokes come from `linked-list-figures.css`: charcoal, sand, amber, blue, rose, violet and cream.

### Diagram gaps
1. **Node anatomy: drawn** (`NodeAnatomyFigure`). The identity hues are reused in the edit figures, the reversal figure and the reversal lab.
2. **Insert-after, remove-after and remove-first: drawn** as numbered before/after panels, including the wrong order.
3. **Stacks as stacks: drawn.**
   - The bracket lab draws a column with a `top` tag, and dotted lines join each waiting opening to its input position.
   - The next-greater and histogram labs draw a column of (index · value) cells beside outlined bars.
   - A resolved pop draws an arc labelled “d = j − i = …” under the bars and writes the distance into the “wait” row.

   Not done: individual connector lines from each stack cell to its bar. With up to 12 cells, those lines would fan across the bars. Instead, the index label in each cell and the blue outline on exactly the bars that are on the stack carry the correspondence.
4. **LRU: drawn** (`LruFigure`) after the opening paragraph of §6. It uses capacity 2 and the requests a, b, a, c: a map with arrows into a doubly linked list, a relinked at the newest end, and b struck from both the list and the map.
5. **Fixed-width window: drawn** (`WindowFigure`, 14 → 22). It is inside the §8 solution disclosure, because §8 is a task whose answer must not appear in the body.

### Minor findings
1. The ring's slot table is removed. Slot-order arrows are dotted, and the lead sentence says they are not stored references.
2. The “Before running:” prompts are replaced by “In the output, check …” sentences. The programmes' `question` fields are no longer rendered.
3. The worst case is now stated where O(n) means a search (§2 checkpoint, §7), and the full walk is stated for reversal.
4. Shared code and table width: not changed. These are shared components, outside this topic's scope.
5. **Guided practice.**
   - 206, 20, 876, 142, 739 and 84 now start “Reconstruct this without looking at the lesson's … programme, then compare”.
   - 203 starts “Write this without looking at the lesson's remove-first programme”.
   - The LRU figure now prepares 146.

### Checks
- Build: `npx vite build --outDir dist-fix-llist` passes. It was served on port 5980 to an Edge profile with a 32 px default font; computed `html` font size was 32px at 390, 768 and 1280.
- Combined state sweep (`allstates.cjs`): results in `evidence/sweep-results.json`. The sweep was extended to cover:
  - every range value at 390, and the extremes and midpoint at 768 and 1280;
  - every select combination and the cut checkbox;
  - steppers to both ends;
  - typed inputs, including 12 values at ±20, a falling run, alternating 20/0, empty text and invalid text.
- Sweep result: no console errors; no undefined, NaN, Infinity or null; no text below 12 px; no internal scroller; no page overflow; no text crossing a box border. One flag remains, and it is intentional: the stroked × over the evicted key b in the LRU figure, where the strike is the meaning. The 390 run, made before a final rebuild, also flagged two line breaks at hyphens (“two-way” in the LRU caption, “comma-separated” in the input error message). Both were reworded, and the rebuilt page was served for the 768/1280 run and the final captures.
- The smallest drawing label at 390 px with a 32 px font is 12.6 px (field labels, the axis zero, “map”). At 768 it is 24.8 px.
- Targeted 390 captures of extreme states (9-node cycle, 9-node cut, 12 readings mid-burst, full ring) are in `evidence/`.
- `node scripts/find-jsx-comma-text.mjs` on the five changed .jsx files: no findings.

## Closure

Closure reviewer (independent; also wrote the original findings), 2026-11-27. Checked on the closure server http://localhost:4796 (`dist-review2`, rebuilt 20:56). The last topic source edit was at 20:32, so this check covers the text-only rebuild that reworded the two hyphen breaks.

**Verdict: ACCEPT.** All 6 material findings, all 4 material diagram gaps, the minor window gap and minor findings 1–3 and 5 are closed. Minor 4 (shared code and table width) is shared; stacked LessonTables are expected after the shared change. I found no regressions that block closure.

### What was checked
- **Captures.** Edge persistent profile with `default_font_size` 32 (fresh profile under `scratchpad/closure/ll/profile32`). Computed html font was 32px at 1280, 390 and 768.
  - All figures and labs were captured at each width.
  - At 390 px each drawing was inspected by eye: node anatomy, insert-after (four panels including the wrong order), remove-after and remove-first, the reversal step, the reversal lab, the bracket stack column, the ring with its outside head/next tags, LRU, the window, the cycle and middle chains, next-greater and histogram.
- **Page and console:** page overflow is 0 at every width. Nothing scrolls sideways outside code blocks; the old `traversal-scroll` and `monostack-scroll` regions are gone. 0 console errors.
- **Lab sweep** (`labs2.cjs` on `.lesson-lab, .ll-lab`, all three widths): every select combination, ranges at min/mid/max, and steppers to the end. No flags.
  - A targeted 390 px run with 12 readings at the range ends ([20 … 10, −20]) was stepped mid-burst (`mid.cjs`).
  - In that run the bars, including the −20 bar below the axis, stay inside the drawing, and the five-cell stack stays inside its column.
- **Capture geometry scan:** its hits are bounding-box proximity between reference arrows and node labels, the "empty" stack captions and the LRU strike. I inspected each at 390 px.
  - No arrow runs through a label.
  - The stroked × over the evicted `b` is intentional and is the meaning of the mark.
- **Recheck at 390 after the text-only rebuild.** "two-way" and "comma-separated" no longer appear in the rendered text. The sweep finds no text crossing a box, and no page overflow.
- **Narrow bar** (`minfont.cjs`, 32 px default font). Every drawing is ≥ 12.6 px at 390 (field labels, axis zero, "map", "input position") and ≥ 24.8 px at 768.
- **Colour:** no green or olive in `linked-list-figures.css` or the four lab/figure JSX files.
- **Practice, recomputed independently with Python `-B`:**
  - A: μ = 3, λ = 10, meeting at t = 10 on s10, reset pairs (s0, s10), (s1, s11), (s2, s12), (s3, s3).
  - B: boundary c4 for both 10 and 11 carriages, giving 5 + 5 and 5 + 6.
  - C: strict look-back [0, 1, 2, 3, 1, 0, 1], allow-equal [0, 1, 1, 3, 1, 0, 1], 7 pushes and 5 pops, with 75 popping three.
  - D: L = [−1, −1, −1, 2, 2, 2, 2], R = [1, 2, 7, 4, 6, 6, 7], areas [50, 70, 168, 54, 135, 135, 168]; [45, 45, 45] gives 135 versus 45.
  - All match the rendered solutions. The fixer's `practice_check.py` also passes.
- **Leak scan** of the rendered body before §13: no s10/s12, "playlist", "right-heavy", "fast = head.next", 62, 75, 135, 168, "[45, 45", "river" or "carriage". "capacity 5, head 3, size 4" appears only as the §5 checkpoint's own prompt, and the ring lab offers capacities 3 and 4 only.
- **Programmes:** all 10 programmes reproduce their printed output (CPython 3.12.8), unchanged as recorded.
- **JSX:** `node scripts/find-jsx-comma-text.mjs` on the topic file and the four lab/figure files: no findings.

### Judgement requested: stack cells without connector lines
**Acceptable.** Each stack cell is labelled "i = k · value", and exactly the bars on the stack carry a blue outline, with the current bar in amber. A resolved pop draws the "d = j − i" arc and fills the wait row.

At 390 px with 12 bars, connectors from each cell would cross every bar. The label-plus-outline correspondence is unambiguous in the inspected mid-trace states (`closure-evidence/next-greater-stack-mid-trace-390-32px.png`).

### Remaining (minor, not blocking)
1. **Cycle chain (wrapped).** The amber back-reference into the target and the sand row-wrap connector cross once at the right edge (`closure-evidence/cycle-chain-7-nodes-390-32px.png`). Colour and arrowheads keep them distinguishable. Routing the back-reference outside the wrap connector would remove the crossing.
2. **Middle-lab checkbox.** At 390 px the checkbox sits alone on its line above its label "Show the left-heavy cut". It is still labelled and usable. Keep the label on the checkbox's line. This is the same shared-control pattern noted in the SQL closure.

`QueueRingFigure` in the shared `SystemsMechanismFigures.jsx` is now unused by this topic. Removing it is the coordinator's shared-file decision.

Evidence: `closure-evidence/` (insert-after panels, LRU, 7-node cycle chain, ring tags and a next-greater mid-trace, all at 390 px with a 32 px default font). Scratch: `scratchpad/closure/ll/`.
