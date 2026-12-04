# Graphs: Representations, BFS & DFS — skill-conformance review

Reviewed: 2026-11-27, source as of commit 3f426dcd plus working tree. Lesson files unmodified in the working tree:
- `src/learn/data/topics/graphs-representations-bfs-dfs.jsx`;
- `GraphTraversalLabs.jsx`, `GraphCloneFigure.jsx`, `GraphTraversalLibraryBridge.jsx` and `graph-traversal-labs.css`;
- `graph-traversal-models.js`, `graph-traversal-examples.js`, `graph-traversal-library-output.json`, `practice/graphs-representations-bfs-dfs.js`;
- `public/learn-assets/graphs-representations-bfs-dfs/*.py`.

Reviewer: independent.
Verdict: material improvements

The prose is careful and correct:
- the declared vertex set (H survives), direction, loop and parallel-edge policy;
- discovery-on-enqueue versus processing, with the diamond showing why;
- the FIFO layer proof and the weighted counterexample;
- DFS frames with a suspended neighbour iterator, entry versus finish order, and why marking all siblings changes the tree;
- restart for components, weak versus strong components;
- implicit grids, multi-source initialisation, the flood-fill same-colour early return;
- identity-preserving cloning, the three-state directed cycle test, bipartition and all-paths cost.

All 10 programmes reproduce their displayed output, and the NetworkX bridge reproduces its recorded output.

The weaknesses are presentation and practice:
- **Practice leaks.** Task C is answered by the §7 figure, the deeper programme's prose and a reachable lab state; Task B's disproof is stated in §2 and §5.
- **Sideways-scrolling drawings.** The lab graph is a fixed-pixel SVG ("Labels retain their native size with local scrolling") 560 px wide. At 390 px, D, E and H are off-screen, including the active DFS vertex.
- **Card-style labs** with eyebrows, h3s, bordered blocks, a form row above the drawing, and the stepper about 1,000 px below it at 390 px.
- **Colour contradicts the section vocabulary.** Discovered vertices and the grid route are green; dashed means "active", whereas the vocabulary uses dashed/dimmed for settled.
- **Fixed-pixel lab text** (12–14 px against 23 px prose), with grid cell labels at 10 px.

Evidence: rendered page at http://localhost:4799/learn/topic/graphs-representations-bfs-dfs (production build of current source).
- **Captures** (`scratchpad/review/gr/capture.cjs`, Edge persistent profile with `default_font_size` 32; computed `html` font size 32px at 1280×900, 390×844 and 768×1024): both figures and three labs captured and inspected at each width.
- **Lab sweep at 390 px** (`scratchpad/review/gr/t1sweep.cjs`, sticky header made static):
  - representation lab: directed `A-B, B-A, A-A`, empty input, invalid `A-Z`, and a 29-edge directed dense graph with a self-loop;
  - search lab: BFS and DFS × sources A, E, H × undirected/directed, each stepped to the end, with route targets A, C and H at every step;
  - grid lab: default, two sources, cleared walls, isolated source, each stepped to the end.

  Results: no console errors, no literal undefined/null/NaN/Infinity, no SVG text outside its SVG. Every state has the graph drawing scrolling sideways (560/350 px) and, for DFS, the parent table too (459/350 px).
- **Narrow bar** (`minfont3.cjs`): SVG labels and lab text are 12 px or more except the queue's "FRONT" (10 px). The grid cells are buttons, which the script skips. Their computed sizes are coordinates 10 px, S/T/"front" tags 10 px and distances 20 px.
- **Page overflow** (`textwide2.cjs`): at 390 px the page is 130 px wider than the viewport. The cause is the unbreakable download link text `graph_traversal_mechanisms.py` in `GraphTraversalLibraryBridge` (`section#graph-library-bridge`, right edge 520 px). There is no overflow at 768 or 1280.
- **Code** (Windows CPython 3.12.8, `scratchpad/review/run-examples.py`): 10/10 programmes match their `expected` text. `graph_library.py` with NetworkX 3.3 (the page pins 3.6.1) prints the recorded output. Recomputed by hand: BFS order and distances, DFS entry A, B, D, C, E and finish C, E, D, B, A, the grid target distance 8 under the default walls, and the reversed-graph transfer distances.
- **JSX:** `node scripts/find-jsx-comma-text.mjs` on the topic file and the three component files: no findings. Set notation renders as `{A, B, C, D, E}` and `{−1, 0, 1}`.

## Material findings
1. [D] Two of the three closing tasks are answered on the page (failure mode 16).
   - **Task C** (`:135`) "Trace DFS on directed edges A→B, A→C, B→D, C→D … When C examines D, what is D's state? Add one edge that creates a cycle":
     - `DirectedCycleFigure` (§7, `GraphTraversalLabs.jsx:223–232`) draws exactly this diamond, labelled "C → D reaches finished work". It says "DFS explores A → B → D and finishes D before entering C". Its second panel shows "D → A closes A → B → D → A" with A, B, D active.
     - §7 prose (`:110`) and the directed-cycle programme ("The diamond returns False; adding D→A returns True", `:114`) give the same edge.
     - The search lab with "Directed in listed order" from A is this diamond plus D→E. Stepping it reaches the state where C inspects finished D.
   - **Task B** (`:132`) "Use the sample to disprove it": §5 opens "Starting at A cannot visit F, G or H". The §2 checkpoint answer says H's loss gives "two components instead of three", and the component programme prints three groups. The repair ("compare reached count with declared count, or compute all components") is §5's restart rule.

   Fix:
   - **Task C:** use a different DAG for the task (for example five vertices with two shared descendants at different depths), and ask which added edge creates a cycle *and* which added edge does not although it reaches a visited vertex. Alternatively, keep the task and change the §7 figure and programme to another diamond (W→X, W→Y, X→Z, Y→Z with back edge Z→X).
   - **Task B:** give a new graph (for example 9 vertices in 2 regions with an isolated vertex at the start of the vertex order). Ask for the failing input of a "reached count == edge count + 1" test, so the disproof is not printed.
2. [E] The lab graph drawing scrolls sideways at 390 px, and the active vertex goes off-screen (`search-lab-dfs-graph-cut-off-390-32px.png`).
   - `GraphPicture` sets the SVG width to the layout width (560 units) with `max-width: none` inside `.graph-diagram-scroll`, by design. Its learner note says "Labels retain their native size with local scrolling".
   - At 390 px the representation and search labs show A, B, C, F, G. D, E and H are cut off. In the DFS sweep at step 7 the top frame is D, which is off-screen; the dashed amber current edge leaves the visible area.
   - The section vocabulary requires drawings within about 340–360 units, or laid out from the measured column, with labels of 12 px or more and no sideways scroll.

   Fix: lay the eight-vertex graph out for the column, as the trees lesson does (measure the width; at narrow widths place F–G and H below the diamond-plus-E region rather than to its right). Keep vertex names at 18 px or more and state labels at 12 px or more. Remove the "local scrolling" note.
3. [C] The three labs are topic-owned cards whose controls are far from the drawing (failure modes 1 and 4).
   - `GraphInvestigation` renders an eyebrow ("ONE RELATION, THREE STORAGE VIEWS", "DISCOVERED, PENDING AND FINISHED ARE DIFFERENT", "A GRAPH WITHOUT A STORED EDGE LIST") and an h3. `.graph-traversal-lab` has a `border-block` frame, and the feedback is a filled panel.
   - **Search lab:** the form row (search, start, direction, Start selected search) sits above the drawing, followed by a two-sentence "drafts apply with…" note. Below the drawing come the queue or stack, the order strips, an 8-row table, a route select, a result, the feedback panel and only then the stepper. At 390 px the stepper is about 1,000 px below the graph, so a learner cannot step and watch the graph together. The lab also opens at step 1 of 26 with nothing discovered.
   - **Grid lab:** it opens at step 1 of 20, showing "not reached yet". Its wavefront is visible only after 20 presses.
   - **Representation lab:** the "Transfer" disclosure and the long notes repeat what the prose says.

   Fix:
   - drop eyebrows, h3s, the frame and the feedback panel, and state each question in the prose;
   - put one control row under each drawing: method + start + direction + Back/Next. Keep the queue or stack strip directly under the graph and move the table into a collapsed "exact parents" disclosure;
   - open the grid lab at its completed wavefront (or at layer 3) with a layer slider;
   - move the UI-mechanics notes ("drafts apply with…", "independently of edits in the representation lab") out of learner text, or reduce them to one clause.
4. [C] Colour and dash meanings contradict the section vocabulary (`grid-lab-green-route-10px-coords-390-32px.png`).
   - Discovered vertices are green-filled (`#2a3a24` / `#b0c18c`), and the lab note says so ("Green-filled vertices are discovered").
   - The grid's parent route is green (`#2c4124`, "dotted inner outlines and green fill mark the selected parent route"). Grid cells are green (`#18241a`), as are the BFS route edges (`#bed2a0`), the edges (`#8e9a84`), the matrix cells (`#21321d`) and the feedback panel (`#1a241a` / `#91a77e`).
   - Dashed outlines mean **active** DFS frames. The vocabulary uses dashed/dimmed for **visited or settled** and blue outline for pending on the stack or queue.
   - Fix: neutral vertex fill; blue outline for queued vertices and active frames; amber outline and tint for the vertex being processed; dashed and dimmed for finished; light neutral fill for the emitted route. Edges neutral, the route as a thick amber band. Update the legends.
5. [E] Lab text ignores the reader's text size, and grid labels fall below the narrow bar.
   - `graph-traversal-labs.css` uses fixed pixels: lab body 14 px, notes and legends 12 px, the eyebrow 12 px, adjacency buttons 13 px, matrix and table 12 px, queue tag 10 px. Grid cells use coordinates 10 px, S/T/"front" tags 10 px and distances 20 px.
   - At 390 px with 32 px default text, prose is 23 px, so the lab reads at about half size. The grid coordinates, the S/T tags and the queue's "FRONT" are 10 px, below the 12 px bar.
   - Fix: rem/em sizes throughout; grid tags at 0.8 em or more (never below 12 px); drop the per-cell coordinate text, or move coordinates to row and column headers outside the cells.
6. [E] Page overflow of 130 px at 390 px. The cause is the download link `graph_traversal_mechanisms.py` in `GraphTraversalLibraryBridge.jsx:8`: an unbreakable filename in prose. Fix: allow a break after `_` (for example `<wbr>` after each underscore, or `overflow-wrap: anywhere` on that link only), or link the text "the mechanisms file".
7. [B] A learner download contains process language (failure mode 12). `graph_traversal_mechanisms.py` opens "# Generated by scripts/build-dsa-library-bridges.mjs / # Owner: src/learn/data/graph-traversal-examples.js … / # Rebuild; do not maintain a second hand-edited implementation here". Replace it with a docstring describing the three functions. The shared build script writes this header, and is already modified in the working tree by another fix; coordinate there.

## Diagram and illustration gaps
1. **DFS in §4 has no picture where it is taught (material).**
   - **Currently:** §4 walks the DFS in a paragraph ("At A, choose B. At B, choose D …"), then says "Switch the preceding exploration to DFS", which means scrolling back to the §3 lab and reconfiguring it.
   - **Proposed:** an inline figure before that paragraph, with the diamond-plus-E graph and, beside it, the frame stack at the moment D is entered: A [next: C], B [next: —], D [next: B] TOP. Draw tree edges solid and the inspected non-tree edges (D–B, C–A) thin and dashed. Under each vertex put its entry/finish pair (A 1/10, B 2/9, D 3/8, C 4/5, E 6/7, or the lesson's own numbering), so the nesting of intervals shows why finish order is C, E, D, B, A.
2. **BFS layers (§3, material).**
   - **Currently:** the BFS shortest-route argument is prose, and the lab draws the graph in its fixed layout with "d = …" text.
   - **Proposed:** the canonical layered picture. Show the same vertices arranged in rows L0 {A}, L1 {B, C}, L2 {D}, L3 {E}. BFS-tree parent edges are solid amber, the non-tree edge C–D is dashed. Show the queue strip at the moment B is removed ([C, D] with d = 1, 2), so "every queued vertex has distance d or d + 1" is visible. Place it before "Why the first discovery gives a shortest route".
3. **Clone copy map (§7, material).**
   - **Currently:** `GraphCloneFigure` draws two identical three-node graphs (A, B, C and A′, B′, C′) and lists the map entries in a sentence. The invariant the section teaches ("register the copy before exploring neighbours") is not drawn. The figure also has card chrome (bold figcaption, `borderBlock` rules).
   - **Proposed:** a mid-copy state. Originals sit on top and copies below, joined by dashed amber map arrows A→A′, B→B′, C→C′. A′ and C′ exist and B′ is being created; the edge C→A is about to be followed, and its copy points to the existing A′ rather than a new node. Give A, B and C their own identity hues (blue, rose, violet) carried to A′, B′ and C′.
4. **Same-coordinate, different-state (Deeper §6, minor).** Prose only. Draw two stacked copies of a small grid labelled "has_key = 0" and "has_key = 1", with the key cell's edge crossing from the lower layer to the upper, and the door cell open only in the upper layer.
5. **Bipartition (Deeper §7, minor).** Prose plus programme. Draw the 4-cycle in two alternating hues next to the triangle, with the conflicting edge marked "same group".
6. **Second panel of `DirectedCycleFigure` changes graph silently (minor).** The back-edge panel uses A→B, B→D, D→A with C isolated ("unreached"), not the diamond plus D→A that the prose and programme use. Either draw the diamond plus D→A, or say in the lead that the C branch is omitted.

## Minor findings
1. [D] Independent task A is LeetCode 1091 (Shortest Path in Binary Matrix), which is also linked in the Guided LeetCode "Core" stage. Change one contract element (for example knight moves or blocked corner-cutting) so the closing task is not a public problem with published solutions.
2. [C] §3 narrates the first three BFS steps in prose (`:55`) before the lab that shows them (failure mode 1). Once gap 2's figure exists, shorten this paragraph to a walk through it.
3. [B] Learner-facing UI and author notes: "Labels retain their native size with local scrolling", "This small graph fits as a whole so …", "The illustrated states come from the same DFS frame model as the lab". Describe the subject instead.
4. [E] Shared, not counted: code blocks at a fixed 12 px that scroll sideways; `LessonTable` stacking.

## Verified clean
- **Blueprint coverage:** all six outcomes are taught, with the declared misconceptions addressed in place (geometry is not distance, mark on enqueue, DFS is not shortest, one search is not all components, directed revisit is not a cycle, implicit is not free).
- **Necessary conditions retained:** equal edge costs for BFS; "for a specified DFS neighbour order"; weak versus strong components; the undirected parent-edge rule and multigraph edge identity; a payload-reference policy for cloning; output-size cost for all-paths.
- **Programmes:** 10/10 match, and the bridge matches. The reversed-graph transfer answer (E 0, D 1, B/C 2, A 3) recomputes.
- **Labs:** no prediction gates, no literal undefined/NaN, no console errors, and no SVG text outside its drawing in any swept state. Invalid edges keep the active graph with an alert.
- **Rendered text:** no raw `_`/`^`/TeX outside code identifiers.
- **Bridges:** to Disjoint Sets & Union-Find (next) and to Shortest Paths are present.

## Corrections

Fixer: topic author, 2026-11-28, working tree on top of 3f426dcd. Files changed: the topic entry, `GraphTraversalLabs.jsx`, `graph-traversal-labs.css`, `GraphCloneFigure.jsx`, `GraphTraversalLibraryBridge.jsx`, `graph-traversal-models.js` (the cycle example only), `graph-traversal-examples.js` (one new programme) and the download `graph_traversal_mechanisms.py`. New file: `GraphTraversalFigures.jsx`. Unchanged: the practice set, `graph-traversal-library-output.json` (the bridge prints the same output) and `graph_library.py`.

Vocabulary used, per `docs/teaching/algorithms-data-structures/visual-vocabulary.md`:
- vertex = circle with its ID; edges neutral, with an arrowhead when directed;
- the vertex or edge handled now = amber outline/stroke and tint;
- queued vertices and active DFS frames = blue outline;
- finished = dashed and dimmed;
- a parent route = translucent amber band on the graph, light neutral fill on the grid;
- identity hues blue, rose and violet (clone copies, bipartition groups).

No green or olive. The rules are written in a comment at the top of `GraphTraversalLabs.jsx`.

### Material findings
1. **Practice leaks (closed).**
   - **Task C** has a new five-vertex DAG with two shared descendants at different depths: P→Q, P→R, Q→S, R→S, R→T, S→T. It asks for the states of S and T when R examines them, and which of two added edges creates a cycle. T→Q does: it is detected while P, Q, S and T are on the stack. R→Q does not: Q finished at time 7 and R was entered at 8. Times: P 1/10, Q 2/7, S 3/6, T 4/5, R 8/9. The §7 figure, its prose and the programme keep the A–D diamond, which is no longer the task. The labs only reach vertices A–H, so no lab state shows the task graph.
   - **Task B** is new: a "reached count equals edges plus one" connectivity rule, applied to vertices 0–8 with 0 isolated and first. The learner finds that its verdict is right for the wrong reason, then the smallest counterexample each way: a triangle is rejected, and two isolated vertices are accepted. The statements in §2 and §5 about H and A's region are now teaching, not the answer.
   - **Check:** `check-fixes.mjs` (this folder) recomputes every new number. It scans for 19 answer and setup phrases in the body before §8, the lab and figure files, the clone figure, the bridge, the model, every non-practice programme with its output, the library output and both downloads. Result in `check-fixes-results.json`: no leaks.
2. **Lab graph scrolls sideways (closed).**
   - `GraphPicture` no longer draws a fixed 560-unit SVG. It measures the column width and the reader's text size (ResizeObserver, as in the trees lesson) and lays the graph out in CSS pixels on column/row slots: the diamond plus E across four columns, with F–G and H in a row below.
   - Vertex names are 18–24 px and state labels 12–16 px. The diamond's row spacing is computed so a label under a middle-row vertex clears the diagonal edges leaving it; B's label sits above B.
   - A typed edge that would pass through a third vertex bows around it.
   - The "local scrolling" note is gone. At 390/32 all eight vertices are visible, including the active DFS vertex (`fix-search-dfs-step7-390-32px.png`).
3. **Card labs (closed).** The topic's own wrapper is now an inline `section` whose h3 is visually hidden. It has no eyebrow, frame or feedback panel. Each lab has a lead question in the prose before it.
   - **Representation lab:** drawing → one row (edges, direction, Apply, Reset) → one live sentence → lists and matrix. The direction select applies at once. The "Transfer" disclosure and the long notes were removed; their suggestions are now prose after the lab.
   - **Search lab:**
     - drawing;
     - one row: Back / Step / Next / Restart, then the search, start and edge selects (these apply at once, so the "drafts apply with…" note is gone);
     - a one-line legend and the live sentence;
     - the queue or frame strip, then the entry/finish orders;
     - the route select and result;
     - the table, inside a collapsed "Exact parents …" disclosure.

     At 390/32 the stepper sits directly under the graph and keeps its position while the strip grows. The "Transfer" disclosure and the trailing note were removed.
   - **Grid lab:** opens at the completed wavefront with its route. A layer slider (d = 0 … all) replaces the 20-press stepper. Controls are under the board, and the UI-mechanics note is gone.
4. **Colour and dash conventions (closed).**
   - Vertices: neutral fill; blue outline when queued or an active frame; amber outline and tint for the vertex being processed; dashed and dimmed when finished.
   - Edges: the inspected edge is amber; the route is a translucent amber band on the graph and a light neutral fill on the grid.
   - Matrix cells holding an edge have a light neutral fill.
   - Every green was removed from `graph-traversal-labs.css`, and the legends were updated.
5. **Small fixed text (closed).**
   - All lab and figure text is in rem/em. SVG labels are computed in px from the reader's size and never go below 12 px.
   - The per-cell grid coordinates were replaced by row and column headers outside the cells.
   - The S/T tags were replaced by "S" in source cells and an amber ring on the target.
   - The queue's "FRONT" is now "front ·" at 0.8125rem.
6. **Page overflow (closed).** The download link text is now "the mechanisms file", followed by the filename with `<wbr>` after each underscore. Page overflow is 0 at 390, 768 and 1280.
7. **Download header (closed in the download; open for the coordinator).** `graph_traversal_mechanisms.py` now opens with a learner-facing docstring naming build_graph, bfs, path_to, dfs_frames and connected_components. `graph_library.py`, run beside it, still prints exactly the recorded output (NetworkX 3.3). `scripts/build-dsa-library-bridges.mjs` still writes the old header and will overwrite this one when rerun.

### Diagram gaps
1. **DFS in §4 (closed).**
   - `DfsFramesFigure` comes before the walkthrough. It shows the graph at the moment D is entered (A and B blue, D amber, entry labels 1/…, 2/…, 3/…) beside a drawn frame stack with a TOP tag: D · next B, B · next none, A · next C.
   - After the programme, `DfsIntervalsFigure` shows the completed search: entry/finish pairs A 1/10, B 2/9, D 3/8, C 4/5, E 6/7; tree edges solid and A–C dashed; and nested interval bars.
   - The proposal listed D–B as a non-tree edge, but B–D is a tree edge, so only A–C is drawn dashed.
   - The walkthrough was rewritten to follow the figure. "Switch the preceding exploration to DFS" became a one-clause pointer to the §3 lab.
2. **BFS layers (closed).** `BfsLayersFigure` sits in §3, before the lab. It shows rows d = 0 … 3, parent edges solid and C–D dashed, with a queue strip [C d = 1 | D d = 2] and front/back tags, at the moment B's list has been scanned. The §3 narration was shortened to a walk through the figure, and the shortest-route argument now points to its queue.
3. **Clone copy map (closed).**
   - `GraphCloneFigure` was redrawn without card chrome. Originals are on top and copies below, joined by dotted copy-map lines in identity hues (A blue, B rose, C violet).
   - A′→B′ and A′→C′ are already written. B is being processed (amber ring), and B′→C′ is being written to the existing C′ (dashed amber).
   - The proposed state (C→A followed while B′ is created) never occurs in the programme's BFS order, so the figure shows the actual mid-copy state.
4. **Key/door state (closed).** `KeyStateFigure` draws the 2 × 5 grid once per has_key value:
   - walls are hatched;
   - the move into K crosses to the upper copy;
   - route cells are filled;
   - row 0, column 1 is outlined in both copies.

   The route takes six moves, and coordinate-only marking makes G unreachable; both are checked.
5. **Bipartition (closed).** `BipartitionFigure` shows the programme's four-cycle in alternating blue and rose groups. It also shows its triangle with B and C both in group 1, and edge B–C amber: the edge where `two_color` returns None.
6. **Directed-cycle second panel (closed).** The model's cycle example is now the diamond plus D→A, matching the prose and programme, and the panel labels say so. The figure's paragraphs moved into the prose after it.

### Minor findings
1. **Task A (closed).**
   - New contract: eight-direction moves that may not cut a corner, so a diagonal needs both side cells open.
   - New programme `cornerSafePractice`: the example grid needs 6 cells (4 if corner cutting were allowed), and the blocked 2 × 2 returns −1.
   - The old `diagonalPractice` entry stays in `graph-traversal-examples.js`, unused by the lesson, because `scripts/verify-graph-traversal-native.py` reads it by name. The coordinator should switch that verifier to `cornerSafePractice`, then delete the old entry.
2. **§3 narration (closed):** it is now a walk through the layer figure.
3. **Author notes (closed):** "local scrolling", "This small graph fits…", "The illustrated states come from the same DFS frame model…" and "the browser sorts its small labels" are gone.
4. **Shared code blocks and LessonTable:** not counted and not touched, because they are shared components.

### Verification
Production build `dist-fix-graph`, served on port 5989. The served bundle was confirmed to contain the new text. Checks used an Edge persistent profile with `default_font_size` 32; the computed `html` size was 32 px and prose 23 px at 390, 768 and 1280.
- **Lab and figure sweep** (`labsweep.cjs`), 1,576 states:
  - every figure;
  - representation lab: 5 edge sets (sample, `A-B, B-A, A-A`, empty, invalid `A-Z`, a 24-edge dense set with all self-loops) × both directions × 3 selected vertices;
  - search lab: BFS and DFS × sources × both directions, each stepped to the end, with route targets A, C and H. All 8 sources at 390; A, E, F and H at 768 and 1280;
  - grid lab: every layer, for the default grid, two sources, cleared walls and an isolated source.

  Results:
  - no SVG text crossed by any edge, arrow or route line;
  - no text overlaps, and no mark outside its SVG;
  - no literal undefined/null/NaN/Infinity, no console errors, and page overflow 0;
  - smallest SVG label 16 px at all three widths.

  Only expected items remain:
  - the clone figure's amber ring encloses B, by design;
  - the edge `<input>` scrolls its own long text, as text inputs do.
- **Reviewers' checks** (copies of `minfont.cjs`, `wordbreak.cjs`, `boxedge.cjs` and `arrowtext.cjs` pointed at port 5989):
  - minfont: nothing under 12 px in any figure or lab at any width. Smallest: lab and figure labels 16 px, vertex names 24 px, grid numbers 26 px;
  - boxedge: no text crossing box edges;
  - arrowtext: no stroke-through-text hits;
  - wordbreak: after "edge-count" was reworded in the route sentence, no broken words.
- **Page checks** (`capture.cjs`): no overflow at 390, 768 or 1280, and no console errors. The only brace text is the component sets in §5, which renders correctly as `{A, B, C, D, E}`.
- **Code:**
  - `node scripts/verify-graph-traversal-models.mjs` passes, including the new cycle example;
  - `node scripts/verify-graph-traversal-examples.mjs` (CPython 3.12) passes: 11/11 programmes, including `cornerSafePractice`, plus the native oracle;
  - `graph_library.py` with the new download header prints the recorded output;
  - `node scripts/find-jsx-comma-text.mjs` on all five changed or new `.jsx` files: no findings;
  - `check-fixes.mjs` passes.
- **Looked at** (390/32): every figure, all three labs, and the DFS search lab at step 8 (`fix-search-dfs-step7-390-32px.png`). Also checked at 768 and 1280 through the same capture.
- **Evidence in this folder:** `check-fixes.mjs`, `check-fixes-results.json`, `fix-sweep-results.json`, `fix-search-dfs-step7-390-32px.png`, `fix-grid-lab-390-32px.png`, `fix-clone-figure-390-32px.png`, `fix-bfs-layers-390-32px.png`.

### Still open
- `scripts/build-dsa-library-bridges.mjs` still writes the old "Generated by / Owner / Rebuild" header (coordinator).
- `scripts/verify-graph-traversal-native.py` should read `cornerSafePractice`; after that, delete the unused `diagonalPractice` entry (coordinator).

## Closure

Closure reviewer: independent (the original reviewer), 2026-11-28.

**Verdict: ACCEPT.** All 7 material findings, the 3 material diagram gaps, the 3 minor gaps and the minor findings are closed. Two follow-ups are recorded for the coordinator: the shared `build-dsa-library-bridges.mjs` header, and switching `verify-graph-traversal-native.py` from `diagonalPractice` to `cornerSafePractice`. Neither is a topic defect.

**Build and environment.** Closure build `dist-review4`, served at http://localhost:4803. Its `index.html` is dated 01:50, after the last change to the topic sources (01:42). Edge persistent profile with `default_font_size` 32; computed `html` font size 32px at 390, 768 and 1280.

**Scripts.** All in `scratchpad/closure/gr/`:
- `capture.cjs`, `textwide2.cjs`, `minfont3.cjs`;
- `c1sweep.cjs`, which adds a stroke-through-text test that samples every SVG path and line against every text box.

**The fixer's two corrections to my proposals are right.**
- **D–B dashed edge:** in DFS from A with ascending neighbours, B–D is the tree edge by which D is entered, so D's look back at B is that same edge. A–C is the only non-tree edge. `DfsIntervalsFigure` draws exactly that.
- **Clone state:** `clone_graph` creates a copy when a neighbour is first discovered. Processing A therefore creates B′ and C′ together, and C→A is followed only when C is dequeued, after B. The state I proposed (C→A followed while B′ is created) cannot occur. The drawn state (A′→B′, A′→C′ written; B processed; B′→C′ written to the existing C′; C still queued) is the programme's actual state.

**Checked**
- **Practice.** All three tasks were read in the rendered page with solutions open.
  - **Task A** (corner-safe eight-direction moves) and **Task B** ("reached = edges + 1" rule on vertices 0–8): their setups appear nowhere outside §8. Task A's grid appears only in the `cornerSafePractice` programme, which sits inside the solution.
  - **Task C** (P…T DAG): no lab can draw it, since the labs are fixed to vertices A–H.
  - **Recomputed with Python -B** (`scratchpad/closure/gr/chk.py`): Task A gives 6 cells corner-safe, 4 with corner cutting, and −1 for the blocked 2×2. Task C's times are P 1/10, Q 2/7, S 3/6, T 4/5, R 8/9. Task B: 7 edges, 1 vertex reached from 0, triangle rejected (3 ≠ 4), two isolated vertices accepted (1 = 0 + 1).
- **Lab sweep at 390 px** (`c1sweep.cjs`):
  - representation lab: sample, `A-B, B-A, A-A`, empty, invalid, and a 30-edge dense set with loops, each undirected and directed, with A, D and H selected;
  - search lab: BFS and DFS × sources A, C, E, F, H × both directions, every step, with route targets A, C and H;
  - grid lab: every layer on the slider for the default grid, two sources, cleared walls and an isolated source.

  Results: no stroke through any label, no text outside its SVG, no literal undefined/null/NaN/Infinity, no console errors, page overflow 0. The only text-box overlap is the two-line queue cell in the BFS figure ("C" above "d = 1"), whose boxes touch but whose glyphs do not.
- **Narrow bar** (`minfont3.cjs`, 390, 768 and 1280): no label below 12 px. The smallest are 16 px (state labels, entry/finish times, "copies", "group 0"); vertex names are 24 px and grid numbers 26 px.
- **Overflow and scrolling** (`textwide2.cjs`, `capture.cjs`): 0 px page overflow at all three widths. The only sideways scrollers are programme-output `pre` blocks, which are shared and not counted.
- **Rendered text:** no raw `_`/`^`/TeX outside code. `find-jsx-comma-text.mjs` on all five topic `.jsx` files: no findings.
- **Looked at, 390/32:**
  - **BFS layers:** queue [C | D] with front/back tags; parent edges solid; C–D dashed.
  - **DFS frames:** D amber and A/B blue, beside the drawn stack D · next B / B · next none / A · next C.
  - **Intervals:** A 1/10, B 2/9, D 3/8, C 4/5, E 6/7, with nested bars.
  - **Key/door grid:** the six-move route recomputes.
  - **Clone, bipartition and directed-cycle figures:** the cycle figure's first panel shows C 6/… against D 3/4, and its second panel is the diamond plus D→A.
  - **Search lab at DFS step 8:** all eight vertices are visible, with the stepper directly under the graph (`closure-search-dfs-step8-390-32px.png`).
  - **Grid lab:** the completed wavefront shows 8 moves and the light route.
- **Colour:** no green anywhere. Blue, amber and dashed/dimmed follow the section vocabulary.
- **Download:** `graph_traversal_mechanisms.py` opens with a learner docstring.

**Remaining (minor, not blocking)**
1. `BfsLayersFigure` draws D–E as a solid parent edge in a state described as "the moment B's list has been scanned", when E has not yet been discovered. The caption says "E (unmarked) is discovered later, from D", so the reader is told. Drawing D–E faint or omitting it would make the snapshot strictly consistent.
