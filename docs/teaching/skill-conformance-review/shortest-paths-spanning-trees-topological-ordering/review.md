# Shortest Paths, Spanning Trees & Topological Ordering — skill-conformance review

Reviewed: 2026-11-27, source as of commit 3f426dcd plus working tree. Lesson files unmodified in the working tree:
- `src/learn/data/topics/shortest-paths-spanning-trees-topological-ordering.jsx`;
- `WeightedGraphLabs.jsx`, `WeightedGraphLibraryBridge.jsx` and `weighted-graph-labs.css`;
- `weighted-graph-models.js`, `weighted-graph-examples.js`, `weighted-graph-library-output.json`, `practice/shortest-paths-spanning-trees-topological-ordering.js`;
- `public/learn-assets/shortest-paths-spanning-trees-topological-ordering/*.py`.

Reviewer: independent.
Verdict: material improvements

This is a deep and accurate lesson. It separates route, network and dependency objectives on one triangle. It covers:
- relaxation as an upper bound;
- lazy stale entries tied to a correctness invariant, and a full Dijkstra safety proof;
- the layered "at most k edges" Bellman–Ford recurrence, with an honest O(V(V+E)) cost for the copying version;
- negative-cycle *influence* classification;
- tight-edge witnesses and budgeted routes;
- 0/1 BFS, Floyd–Warshall and Johnson potentials;
- the cut property with the correct tie quantifier, Kruskal, lazy Prim, implicit-point Prim and the bottleneck property;
- Kahn plus DFS cycle witnesses, DAG relaxation and a critical-path optimality proof.

All 12 programmes reproduce their displayed output, and the library bridge reproduces its recorded output. Every prose number I recomputed is correct.

The weaknesses:
- **Practice leaks.** Exercise 2 is the Bellman–Ford lab's fixture with one edge changed, and §3 states its conceptual answers. Exercise 3's two claims are both stated in the body.
- **Core proofs without pictures.** The Dijkstra safety argument and the cut-exchange argument have no drawing.
- **Old-style card labs** with eyebrows, h3s, filled panels, repeated edge tables and up to three disclosures each.
- **Green carries state** (finalized, accepted, ready, non-critical), against the section vocabulary.
- **Page overflow** of 384 px at 390 px and 61 px at 768 px, from unbreakable formulas in prose and an unwrapped lab table.
- **Process language** in learner text: "all seven pages … were inspected; full video playback was not reviewed", "checked by the local models", and the generated-file header.

Evidence: rendered page at http://localhost:4799/learn/topic/shortest-paths-spanning-trees-topological-ordering.
- **Captures** (`scratchpad/review/gr/capture.cjs`, Edge persistent profile with `default_font_size` 32; computed `html` font size 32px at 1280×900, 390×844 and 768×1024): both figures and four labs inspected at each width.
- **Lab sweep at 390 px** (`scratchpad/review/gr/t2sweep.cjs`):
  - Dijkstra: all 6 sources with a matching target, each stepped to the end; a 12-edge editor graph with weights 0 and 25; the negative-weight rejection;
  - Bellman–Ford: all 6 sources to the end, plus a 12-edge graph with weights ±25 containing a 6-cycle of −25s;
  - spanning forest: Kruskal and Prim to the end, plus a 3-edge forest with a −25 edge;
  - topological: emit to completion, then the cycle example to its stuck state.

  Results: no console errors, no literal undefined/null/NaN/Infinity (NaN appears only in the prose sentence about +∞ + −∞), and no SVG text outside its SVG. Labels collide in the 12-edge state (finding 5).
- **Narrow bar** (`minfont3.cjs`): every drawing label is 12 px or more. The smallest are weight labels at 15.3 px at 390 px and 12.5 px at 768 px; lab text follows the reader's size (median 25.6 px).
- **Page overflow** (`textwide2.cjs`): finding 4.
- **Code** (CPython 3.12.8): 12/12 programmes match. `weighted_graph_library.py` with NetworkX 3.3 prints the recorded output. Recomputed by hand:
  - the Floyd table (8 → 1, ∞ → 5);
  - Johnson potentials [0, −4, 0, −2], adjusted weights [6, 5, 0, 0] and 5 − 0 + (−4) = 1;
  - the two-edge budget (D 5 with 2 edges, 3 with 3);
  - the objectives triangle (MST 4, shortest-path tree 5, A→C 3);
  - critical-path starts and finishes;
  - every exercise answer: A0, C2, B3, D5; [0, −∞, −∞, −∞, 8, +∞]; 13 versus 22; makespan 9 and 11.
- **JSX:** `find-jsx-comma-text.mjs` on the topic file, `WeightedGraphLabs.jsx` and `WeightedGraphLibraryBridge.jsx`: no findings.

## Material findings
1. [D] Two exercises are answered or reproduced on the page (failure mode 16).
   - **Exercise "classify a negative cycle by destination"** (`:168`): "Add B→C−4 to A→B1, C→B1, C→D2, A→E8 … Is D itself necessarily a cycle vertex? Would adding D→A0 change A's answer?"
     - The `BellmanFordPassLab` fixture is A→B2, B→C−4, C→B1, C→D2 (`NEGATIVE_TEXT`), the same cycle and downstream D.
     - The lab's lead asks the same question ("whether downstream D belongs to the cycle itself").
     - §3 answers both parts: "B, C, D receive −∞ … A itself stays 0 because the reachable negative cycle cannot return to A" (`:75`), and "it does not assert that every seed or affected descendant is itself on the cycle" (`:69`).
     - The lab editor accepts −25…25 and up to 12 edges, so the exact exercise graph with or without D→A 0 can be entered and stepped.
   - **Exercise "ties and a changed edge transformation"** (`:172`): "Is every edge in every MST? … add 10 … does it preserve all shortest routes?" §5 states "With ties, this does not mean every MST must contain e" (`:122`). The Johnson branch states that adding a constant "penalizes a route once per hop, so it can change the winner" (`:102`).
   - **Exercise "labels from a proof of a route"** (`:164`) is the Dijkstra lab's graph shape (A→B, A→C, C→B, B→D, C→D) with new weights. Its question "why returning when D is first discovered is wrong" is answered in §2 (`:57`, "First discovery is too early"). This is weaker, but the setup should differ in shape.

   Fix:
   - **Negative cycle:** use a cycle the learner has not seen, for example a 3-cycle C→D→E→C of total −1 reached through a 2-edge prefix, with one vertex downstream and one vertex that reaches the cycle but is not reached from it. Ask which vertices are −∞ from two different sources.
   - **Ties:** keep the tie question but drop the constant-shift half, or replace it with a multiplicative scaling (×3) question whose answer is not stated.
   - **Dijkstra exercise:** use a 5-vertex graph of a different shape.
2. [C] The core correctness arguments of §2 and §5 have no drawing (failure mode 3). See diagram gaps 1 and 2; they are counted there.
3. [C] The four labs and two figures are topic-owned cards (failure modes 1 and 4).
   - Each lab has an eyebrow ("Investigate · tentative versus final", "Investigate · generations and negative cycles", …), an h3 and a lead paragraph inside a filled panel (`objectives-figure-green-card-390-32px.png`).
   - Below the drawing come a priority list, a status table, a status panel and the stepper. Then a "Read the exact edge list" h4 table that repeats the drawing, an "Edit the graph" disclosure and a "Try a changed contract" or "Explain the difference, then change it" disclosure.
   - The Bellman–Ford lab adds an h4 "Inspect this pass's edge candidates" table; the topological lab adds an h4 "Why does the blocked example matter?".
   - `RouteVersusNetworkFigure` and `CriticalPathFigure` carry their own h4 titles and a filled panel.

   Fix:
   - drop eyebrows, h3/h4 titles and panels, and put the question in the prose before each lab;
   - keep one control row (source/target or growth rule + Previous/Next) directly under the drawing;
   - move the exact edge list and per-pass candidate table into one collapsed "exact values" disclosure;
   - move "Try a changed contract" suggestions into the following prose.
4. [E] Page overflow: 384 px at 390 px and 61 px at 768 px. Responsible elements, from `textwide2.cjs`:
   - The Johnson prose `distance=adjustedDistance−h[source]+h[target]` (topic `:103`), a single unbreakable word reaching 774 px at 390 px and 793 px at 768 px.
   - The `DijkstraFrontierLab` status table (Vertex/Best/Parent/Status), which is not wrapped in a scroll container. Its "Status" column ends at 437 px at 390 px and 816 px at 768 px. It is also cut at the lab edge at 1280 px.
   - At 390 px only: the unspaced formulas `distance[u]+weight=distance[v],` (`:76`) and `finish[v]=start[v]+duration[v].` (`:154`), `arithmetic/comparisons;` (`:58`), `reachability/reconstruction.` (`:77`), the bridge's `weighted_graph_mechanisms.py` link and `prepare/get_ready/done`.

   Fix: put spaces around `=` and `+` in prose formulas (or set them in `<Code>` with break opportunities), and wrap the status table in the lab's scroll wrapper or stack it below 30em. Allow breaks in the file link.
5. [E] Edge weights become ambiguous at a reachable editor state (`dijkstra-12-edge-weight-labels-collide-390-32px.png`). With 12 edges (the editor's maximum), on the fixed 6-vertex layout at 390 px:
   - A→E's "25" sits on C's circle;
   - B→F's "0" overlaps D's circle;
   - A→F's "25" sits between C→D's "25" and C, so a reader cannot tell which edge each weight belongs to.

   Fix: place each weight at a perpendicular offset along its own edge, and test the label box against every circle and every other label. Or cap the editor to edges whose midpoints do not coincide in the fixed layout.
6. [C] Green carries state, against the section vocabulary (failure mode 6):
   - the Dijkstra legend says "amber current edge, green finalized route" and "green outlines mark finalized vertices";
   - the MST lab says "accepted edges green";
   - the topological lab says "Green outlines mark ready jobs";
   - the objectives figure draws the selected edges bright green;
   - the critical-path Gantt draws non-critical bars green.

   The vocabulary uses dashed/dimmed for settled vertices, blue outline for pending (ready) items, amber outline for the active edge and amber for the chosen path. Fix: finalized or settled vertices dashed and dimmed, ready jobs with a blue outline, accepted or route edges as a thick amber band, non-critical bars neutral.
7. [B] Author and process language reaches learners (failure mode 12):
   - "displayed output was checked in Python 3.12 … The bounded editor deliberately excludes those cases and states its limits. Labs are computed teaching models, not a Python interpreter or runtime benchmark" (`:41`);
   - "The original page and all seven pages of its linked lecture notes were inspected; full video playback was not reviewed" and "All five pages were inspected" (Sources);
   - "The selected edge sets were checked by the local models" (`RouteVersusNetworkFigure` caption);
   - "The Python program below returns the same starts, finishes and chain" (`CriticalPathFigure`);
   - `weighted_graph_mechanisms.py` opens "# Generated by scripts/build-dsa-library-bridges.mjs / # Owner: … / # Rebuild; do not maintain a second hand-edited implementation here".

   Fix: describe the subject, not the verification. Replace the download header with a docstring. The header comes from the shared build script, which is already being changed in the working tree.

## Diagram and illustration gaps
1. **Dijkstra's safety argument (§2, material).**
   - **Currently:** a prose contradiction ("let y be its first not-yet-finalized vertex and x the preceding finalized vertex …").
   - **Proposed:** the canonical "finalized cloud" picture, placed before "Why a non-stale minimum is safe". Draw a shaded region S of finalized vertices around the source. One hypothetical cheaper path leaves S at edge x→y and continues (dashed) to u. Label "d[y] ≤ cost(s…x→y)" at y, "≥ 0" along the dashed suffix, and "u is the minimum current candidate, so d[u] ≤ d[y]" at u. Reuse the default lab graph at the moment B10 is still queued and B2 is about to be extracted.
2. **Cut exchange (§5, material).**
   - **Currently:** prose ("add e to that completion: it creates a cycle … another crossing edge f").
   - **Proposed:** draw the 6-vertex forest graph with a cut drawn as a curve splitting {A, B, C} from {D, E, F}. Show the accepted forest edges, the lightest crossing edge e in amber and the optimal completion's crossing edge f dashed. Mark the cycle e closes, and add a before/after pair: the completion with f, then with e in place of f, with totals. Place it before `SpanningForestLab`.
3. **Topological order as a line (§6, minor).** The topological lab draws the graph in its fixed 2D layout and the output as a list. Add the canonical picture: the six jobs laid out left to right in the emitted order, every arrow curving rightward. For the cycle case, show the E→C edge forced to curve leftward.
4. **Critical path with its dependencies (§7, minor).** The Gantt has bars and tick marks but no numbered time axis, and the dependency arrows are not drawn. Label the axis 0…11. Draw the dependency arrows between bar ends (finish of D → start of E), so "E must wait until D finishes at 8" is visible.
5. **Optional branches (minor):**
   - **0/1 deque:** the deque with front entries at d and back entries at d + 1;
   - **Floyd–Warshall:** a 4×4 matrix heat grid at stages k = B and k = C, highlighting the updated cells A→C and A→D;
   - **Johnson:** the 4-edge graph with h values at vertices and adjusted weights on edges, beside the original weights.

## Minor findings
1. [E] SVG weights print a hyphen-minus ("-4", "-3"), while prose and tables use the true minus "−4". Format negative weights with U+2212.
2. [C] Unbounded (−∞) vertices use a dashed salmon ring. The vocabulary reserves dashed/dimmed for finished items; use a distinct mark (for example a "−∞" tag under the vertex) rather than dashing.
3. [E] The edge tables (346/306 px) and the Bellman–Ford generation table (325–491/306 px at the ±25 extreme) scroll sideways at 390 px. They are inside scroll wrappers, so there is no page overflow, but the generation table is the lab's main readout. Shorten the "Budget" header and allow the six value columns to fit.
4. [E] Shared, not counted: code blocks at a fixed 12 px that scroll sideways; `LessonTable` stacking.

## Verified clean
- **Blueprint coverage:** objectives table; relaxation, stale entries and the Dijkstra proof; Bellman–Ford layers and negative-cycle influence; witnesses; 0/1, all-pairs and reweighting; cut property, Kruskal, Prim and bottleneck; Kahn and DFS cycle witnesses; DAG relaxation and critical path.
- **Necessary conditions retained:** nonnegative weights for Dijkstra; "for some optimal completion" with ties; unlimited capacity for the critical path; global rejection in Johnson versus per-pair classification in Floyd; the stop-limit convention for budgets.
- **Programmes:** 12/12 match, and the bridge matches. All prose and exercise numbers recompute.
- **Labs:** live from the first state with no prediction gate. The editor rejects negative Dijkstra weights with a clear alert and keeps the graph. No console errors, no NaN/undefined readouts and no SVG text outside drawings in any swept state.
- **Narrow bar:** all drawing labels are 12 px or more at 390 and 768 px.

## Corrections

Fixer: topic author, 2026-11-28, working tree on top of 3f426dcd. Files changed: the topic entry; `WeightedGraphLabs.jsx` (all drawings and labs, rewritten); new `weighted-graph-geometry.js` (edge curves and weight-box placement); `weighted-graph-labs.css` (rewritten); `weighted-graph-models.js` (true minus in messages); `WeightedGraphLibraryBridge.jsx`; the practice set; `public/learn-assets/shortest-paths-spanning-trees-topological-ordering/weighted_graph_mechanisms.py` (header only). `weighted-graph-examples.js`, `weighted-graph-library-output.json` and `weighted_graph_library.py` are unchanged. `scripts/build-dsa-library-bridges.mjs` was left alone, so its `--check` mode will report this download as stale until the shared script stops writing the header (the same state as `tree_mechanisms.py`).

Vocabulary used (declared in the header of `WeightedGraphLabs.jsx`, following `docs/teaching/algorithms-data-structures/visual-vocabulary.md`):
- vertex = charcoal circle with its ID; a tracked value (distance, row value, remaining indegree) sits inside under the ID;
- weight = small box on its own edge, true minus sign;
- amber outline / amber dashed stroke = the vertex or edge being processed;
- blue outline = pending (queued tentative distance, ready job);
- dashed and dimmed = finalized vertex;
- light neutral fill = emitted job, or a vertex already inside Prim's tree;
- thick amber band = chosen route, accepted forest edges, returned cycle witness;
- dim dashed with × = removed edge;
- double ring plus −∞ = unbounded below.
No green or olive anywhere.

### Material findings

1. **Practice leaks.** All three flagged exercises were rewritten with new graphs, contexts and answers.
   - *Dijkstra exercise:* seven services S…Y, ten edges with weights 10–70 (Y→S points into the source, so Y stays ∞). It asks for final distances, the finalization order, every stale entry (T 40, W 70, W 80, X 90), a route to X and what a W-only query knows about X when it stops. The shape differs from the lab's, and "first discovery is too early" is no longer the question.
   - *Negative-cycle exercise:* the 3-cycle X→Y→Z→X of total −10, reached through S→P→X, with W downstream and U leading into the cycle unreached from S. It is classified from S and from U, and again after Z→X becomes −10 (cycle +10).
   - *Ties exercise:* the constant-shift half is gone. A 4-cycle of weight-30 edges plus a chord of weight 50 asks how many MSTs exist (four) and which edge is in none. Squaring weights preserves the MSTs but changes the cheapest P→R route (2500 against 1800), and a −40 edge breaks the order argument.
   - Every answer was recomputed in Python (`scratchpad/spath/ex_check10.py`) and read in the rendered page with the disclosures open.
   - `leak-check.mjs` (this folder) searches every answer and setup phrase in the body, drawing/lab source, model messages, programme expected output and the bridge with its output. It also checks lab reach: for each exercise and each possible source, the part of the graph that source reaches (three or more edges) must exceed the editors' limits of six vertices, 12 edges and weights −25…25. Result: no leaks; no exercise is enterable in any lab. The practice set's introduction and local-bridge sentence were updated ("weight-transformation counterexamples").
2. **Core proofs without pictures.** See diagram gaps 1 and 2 below.
3. **Card labs.**
   - All four labs are inline sections with no border, fill, eyebrow or visible heading; each keeps a visually hidden h3 as its accessible name.
   - Each lab's question is now a lead sentence in the prose just before it, and that sentence also names the drawing's marks.
   - Each lab has one control row directly under the drawing (source/target or growth rule, then Previous / state count / Next step / Restart; the topological lab has Emit X, Undo, Restart and Add E→C). One live sentence follows.
   - The edge list, Dijkstra's status table and Bellman–Ford's per-row candidate table moved into a single collapsed "Exact values" disclosure. "Edit the graph" is the only other disclosure.
   - The "Try a changed contract", "Explain the difference…" and "Make the assumption change visible" suggestions, and the "Why does the blocked example matter?" panel, are now prose after the labs.
   - `RouteVersusNetworkFigure` and `CriticalPathFigure` lost their h4 titles and panels; a lead sentence and a walk-through paragraph surround each.
   - Dijkstra's lab now follows the paragraph that defines finalization, so "final" is taught before the lab uses it.
4. **Page overflow.**
   - The Johnson formula, the tight-edge test and the finish recurrence are now spaced `<Code>` expressions (`distance = adjustedDistance − h[source] + h[target]`). The potentials and conversion arithmetic are spaced too.
   - "arithmetic/comparisons", "reachability/reconstruction", "arithmetic/comparison" and "input/temporary" became "and" phrases.
   - The bridge's file name and command take `<wbr>` breaks; `prepare()`, `get_ready()` and `done()` are separate code spans.
   - The Dijkstra status table sits inside a scroll wrapper in the disclosure, and distances are drawn inside the vertices.
   - Measured with every `<details>` open: page overflow 0 at 390, 768 and 1280 px (32 px default font), with no word past the viewport (`scratchpad/spath/pagetext.json`).
5. **Weight-label collisions.**
   - Placement moved to `weighted-graph-geometry.js`. Each box is placed along its own edge, or just beside it with a short leader line when the edge is crowded. It is tested against every vertex circle, every other box and every other edge stroke, refined over four passes and memoized per graph.
   - Over the review's kind of extreme (12-edge editor graphs with weights 0/±25, plus 1,400 random 12-edge directed and undirected graphs, `scratchpad/spath/place-test.mjs`): 0 box–box overlaps and 0 boxes on a vertex.
   - Still open, minor: in the 12-edge extremes one box per graph can sit over another edge's stroke (the opaque box interrupts the line; the box stays on its own edge). The browser sweep counts these in the editor-extreme states only; all default, source and method states are clean.
6. **Green carries state.** The palette is now charcoal/sand/amber/blue (CSS rewritten). Finalized vertices are dashed and dimmed; ready and queued items have a blue outline; route, accepted and witness edges are an amber band; non-critical Gantt bars are neutral; emitted jobs are filled light neutral. The objectives figure uses the amber band.
7. **Process language.**
   - The paragraph about Python 3.12 checks and "computed teaching models" now states only the programs' and editors' contracts.
   - The "pages … were inspected" sentences are gone from Sources, and "checked by the local models" is gone from the figure caption.
   - The CriticalPathFigure "Python program below returns the same…" sentence is removed.
   - The practice set's "inspected directly; no judge submission…" sentence is replaced.
   - The download `weighted_graph_mechanisms.py` now opens with a learner-facing docstring naming its functions, like `tree_mechanisms.py`. `weighted_graph_library.py` still imports it and reproduces `weighted-graph-library-output.json` exactly (NetworkX 3.3, CPython 3.12).

### Diagram gaps

1. **Dijkstra safety (material), done.** `DijkstraSafetyFigure` sits before "Why a non-stale minimum is safe" and its proof. It draws the default lab graph at the moment B 2 is about to be removed:
   - the dashed region "S, finalized" holds s = A (0) and x = C (1);
   - u = B (2) has an amber outline, with its banded route A→C→B and the dim stale A→B 10;
   - y = D (9) has a blue outline, reached along the emphasised C→D 8;
   - a dashed hypothetical suffix runs from D to B, labelled "≥ 0".

   A walk-through paragraph reads the picture before the general proof.
2. **Cut exchange (material), done.** `CutExchangeFigure` sits before the exchange proof and the forest lab. It shows the lab's forest graph twice (side by side when wide, stacked when narrow; the prose says "first drawing", not left/right). A dashed cut separates A, B, C from D, E, F, and the four accepted edges carry the band.
   - "Before": T is the accepted forest plus f = C—D 8, total 16. e = B—D 5 is amber dashed, and the closed cycle B, D, C is tinted.
   - "After": e is banded and f is dim, dashed and struck, total 13.
3. **Topological order as a line (minor), done.** `TopologicalLineFigure` before the lab shows A…F on a line with all six arcs pointing right, then the same line with E→C drawn below in amber dashed, pointing left. The lab's output is also drawn live as the same line (`OrderLine`).
4. **Critical path (minor), done.** `CriticalPathFigure` is an SVG Gantt chart:
   - a numbered 0…11 axis, with grid lines that stop at bars;
   - durations inside the bars;
   - arrows from each job's binding prerequisite finish to its start (A→C at 3, B→D at 2, D→E at 8, E→F at 10);
   - critical bars and arrows amber, the rest neutral.

   The following prose reads C finishing at 7 while E waits for D until 8.
5. **Optional branches (minor), not done.** The 0/1 deque, Floyd–Warshall matrix and Johnson potentials stay prose, a table and code. They are optional branches, the Floyd table already shows the two updated cells, and the brief prioritised the core proofs. Recorded as remaining minor work.

### Minor findings

1. **True minus:** done. Weights in drawings, chips, tables and model messages use U+2212 (`formatCost`).
2. **−∞ mark:** done. It is a double ring plus the −∞ value inside the vertex; dashing now means only "finalized".
3. **Bellman–Ford table:** the row header is "≤k" (with "all" for the detection row), and padding and font are compact. The six value columns fit at 390 px for the default graph. At the ±25 editor extreme, values such as −125 still scroll inside the table's own wrapper (no page overflow), and the drawing now shows the current row inside the vertices.
4. **Shared code blocks and `LessonTable`:** not changed (shared components, out of scope).

### Verification

All checks ran against build `dist-fix-spath` served on port 5990, Edge persistent profile with `default_font_size` 32 (computed `html` 32px), at 1280×900, 390×844 and 768×1024.
- **Lab sweep (`scratchpad/spath/sweep.cjs`, results `sweep3*/sweep.json`), 300 states per width:**
  - Dijkstra: all six sources to the end, three 12-edge editor graphs, and the negative-weight rejection alert;
  - Bellman–Ford: all six sources, three 12-edge ±25 graphs from A and D;
  - spanning forest: Kruskal and Prim, two 12-edge ±25 graphs;
  - topological: default and last-ready orders, the E→C cycle, two 12-edge dependency graphs.

  Results: no console errors, no page overflow, no literal undefined/null/NaN/Infinity, no SVG text outside its SVG, no box overlaps or boxes on vertices. Stroke-under-box occurs only in editor-extreme states (finding 5).
- **Smallest SVG text:** 13.4 px at 390, 26.4 px at 768 and 28.2–29.1 px at 1280.
- **Reviewers' closure scripts** (`closure/` minfont, wordbreak, boxedge and arrowtext, pointed at 5990):
  - minfont: no text below 12 px;
  - boxedge: clean;
  - wordbreak: the edge names "B—D" and "C—D" broke at the dash, so letter—letter pairs now carry word joiners; "source-to-target" and "self-loops" break only at their hyphens;
  - arrowtext: the only hits are each weight box over its own edge (by design: opaque box on its stroke) and the visually hidden lab headings.
- **Text and notation:** rendered text has no raw `_`, `^`, braces or TeX. The only "NaN" is the intended Floyd sentence about +∞ + −∞. `find-jsx-comma-text.mjs` is clean on the topic entry, `WeightedGraphLabs.jsx` and `WeightedGraphLibraryBridge.jsx`.
- **Evidence:** `fix-results.json` and five `fix-*.png` captures in this folder; the full screenshot set is in `scratchpad/spath/shots-final/`.

## Closure

Closure reviewer: independent (the original reviewer), 2026-11-28.

**Verdict: ACCEPT.** All 7 material findings and both material diagram gaps are closed. Minor gaps 3 and 4 and minors 1–3 are closed or reduced. Three items remain minor and do not block closure (below).

**Build and environment.** Closure build `dist-review4`, served at http://localhost:4803. Its `index.html` is dated 01:50, after the last change to the topic sources (01:42). Edge persistent profile with `default_font_size` 32; computed `html` font size 32px at 390, 768 and 1280.

**Scripts.** All in `scratchpad/closure/gr/`:
- `capture.cjs`, `textwide2.cjs`, `minfont3.cjs`;
- `c2sweep.cjs`, which runs a stroke-through-text test, a box–box test, a box-on-vertex test and a text-on-vertex test in every state.

**Checked**
- **Practice.** All five exercises were read in the rendered page with solutions open. Every number in the three rewritten exercises was recomputed by hand and with Python -B:
  - **Dijkstra exercise:** distances S0, U10, V20, T30, W40, X60, Y∞; finalization order S, U, V, T, W, X; stale entries T40, W70, W80, X90. At W40, X holds only the tentative entry 90.
  - **Negative-cycle exercise:** cycle −10, with W downstream; the classifications from S and from U; with Z→X = −10 the finite values are 50/90/70/100 from S and 40/80/50/90 from U.
  - **Ties exercise:** four MSTs, the chord in none, squared total 2700, and 2500 against 1800 for the P→R route.

  No setup or answer phrase appears outside §8. "Squar…", "order of the weights" and "only on comparisons" occur nowhere else. The exercise graphs use vertex names S…Y and P…W, which the A–F labs cannot draw.
- **Lab sweep at 390 px** (`c2sweep.cjs`):
  - Dijkstra: all six sources with matching targets, stepped to the end, plus the 12-edge 0/25 graph and the negative-weight rejection;
  - Bellman–Ford: all six sources, plus the 12-edge ±25 graph with a −25 six-cycle;
  - spanning forest: Kruskal and Prim, plus a 12-edge ±25 graph;
  - topological: emitted to completion, then with E→C added.

  Results: no box–box overlaps, no weight box on a vertex, and no label crossing a vertex. No literal undefined/null/NaN/Infinity, no console errors, page overflow 0. Every stroke-under-text hit is either a weight box over its own edge or the drawn route band beneath it (both by design, since the box is opaque), or an ID with its value inside the same circle.
- **Narrow bar** (`minfont3.cjs`): no label below 12 px. The smallest is 13.4 px at 390 px (weights, "S, finalized", "cut", Gantt axis numbers); everything is 26 px or more at 768 and 1280.
- **Overflow** (`textwide2.cjs`, all disclosures open): 0 px at 390 and 768. The spaced formulas break normally.
- **Rendered text:** no raw `_`/`^`/TeX. The only "NaN" is the Floyd sentence about +∞ + −∞. `find-jsx-comma-text.mjs` on the topic entry, `WeightedGraphLabs.jsx` and `WeightedGraphLibraryBridge.jsx`: no findings.
- **Process language and colour:** none of "inspected", "checked by", "teaching model", "program below" or "video playback" remains in learner text, and the practice set is clean. No green remains in `weighted-graph-labs.css`.
- **Download:** `weighted_graph_mechanisms.py` opens with a learner docstring.
- **Looked at, 390/32:**
  - **Objectives triangle:** the amber band shows MST 4 against route tree 5.
  - **`DijkstraSafetyFigure`:** S = {A 0, C 1} dashed; u = B 2 amber with A→C→B banded; y = D 9 blue; the "≥ 0" dashed suffix.
  - **`CutExchangeFigure`:** the cut separates {A, B, C}; crossing edges e = B—D 5, f = C—D 8 and C—E 10; before total 16, after total 13, which recomputes. The panels stack, and the prose says "first drawing", not left/right.
  - **Topological line:** all arcs point right, and E→C points left.
  - **Gantt:** a numbered 0–11 axis and binding arrows A→C at 3, B→D at 2, D→E at 8, E→F at 10.
  - **Lab extremes:** the 12-edge Dijkstra, Bellman–Ford and MST graphs (`closure-dijkstra-12-edge-extreme-390-32px.png`).

**On the fixer's open item (one weight box per 12-edge graph may sit over a crossing edge): acceptable.** In the 12-edge Dijkstra extreme, every box sits on or beside its own edge, and no box touches a vertex or another box. Where a box covers a crossing stroke, the crossing line visibly passes behind it, so each weight is still attributable to one edge. This only happens at the editor's 12-edge maximum, never in a taught or default state.

**Remaining (minor, not blocking)**
1. **Optional-branch drawings** (0/1 deque, Floyd–Warshall matrix stages, Johnson potentials) are not drawn. They are optional branches; the Floyd table already carries the two changed cells. These stay recorded as minor proposals.
2. **The tables in the collapsed "Exact values" disclosures scroll sideways at 390 px:**
   - Dijkstra status: 490/350;
   - edge lists: 448/350;
   - topological status: 574/350;
   - Bellman–Ford candidate rows: up to 598/350;
   - the generation table: 353–378/350 by default, more at the ±25 extreme.

   There is no page overflow, and the drawings carry the same values inside the vertices. Stack these tables below 30em, as the Disjoint Sets fix did.
3. **Topological lab:** after E→C is added, the button still reads "Add E→C" (seen after a second press). Relabel or disable it once the edge is present.
