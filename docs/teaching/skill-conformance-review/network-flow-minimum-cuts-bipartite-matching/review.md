# Network Flow, Minimum Cuts & Bipartite Matching — skill-conformance review

Reviewed: 2026-11-27, source as of commit 3f426dcd plus working tree. Lesson files unmodified in the working tree:
- `src/learn/data/topics/network-flow-minimum-cuts-bipartite-matching.jsx`;
- `NetworkFlowLabs.jsx`, `FlowLibraryBridge.jsx` and `network-flow-labs.css`;
- `network-flow-models.js`, `network-flow-examples.js`, `network-flow-library-output.json`, `practice/network-flow-minimum-cuts-bipartite-matching.js`;
- `public/learn-assets/network-flow-minimum-cuts-bipartite-matching/*.py`.

Reviewer: independent.
Verdict: material improvements

The mathematics is excellent. It covers:
- capacity versus conservation versus value, with an infeasible witness whose endpoint totals agree;
- residual pairs with distinct identities for antiparallel edges;
- the augmentation safety argument;
- the cut identity derived from summed conservation, and the stopping-condition proof of max-flow/min-cut;
- the pseudopolynomial Ford–Fulkerson bound with an honest bit-cost note, and the Edmonds–Karp distance-monotonicity charge;
- Dinic's phases traced on the running example;
- integrality stated with its necessary condition;
- the matching reduction in both directions, the Kőnig cover construction with all three proof obligations, and the Hall witness from the failed alternating search;
- vertex splitting, super-source/sink with "ceilings, not guarantees", lower-bound circulations derived from the balance equation;
- the binary labelling cut with energy equal to capacity for *every* labelling;
- Karger with conditional, not independent, survival bounds.

All 9 programmes reproduce their displayed output, and `flow_library.py` reproduces its recorded output.

The weaknesses:
- **Two transformation figures are formatted text, not drawings** (failure mode 15). `ResidualPairFigure` is two text boxes of "A → add up to 2 → C" lanes, and `NodeSplitFigure` is three text blocks joined by "→". The residual network, the topic's canonical picture, is never drawn, and the binary-labelling s–t graph is never drawn either.
- **The known JSX set bug:** the bridge hint renders "Sum capacities of edges from 4 into 3" instead of `{0,1,2,4}` into `{3}`.
- **Missing spaces in more than a dozen rendered places:** "at least1", "Add1 on S → B", "flows[2,3,0,2,3]", "BF costsλ", "a2–2 partition" and others.
- **Practice leaks:** exercises 2 and 4 repeat figure and §5 setups with answers printed.
- **Card-style labs** with eyebrows, h3s, filled panels and controls above the drawings.
- **Green state marks:** cut edges, source side, cover vertices and status panels.
- **Process language** for learners.

Evidence: rendered page at http://localhost:4799/learn/topic/network-flow-minimum-cuts-bipartite-matching.
- **Captures** (`scratchpad/review/gr/capture.cjs`, Edge persistent profile with `default_font_size` 32; computed `html` font size 32px at 1280×900, 390×844 and 768×1024): two figures and four labs inspected at each width. Text dump with all disclosures open: `scratchpad/review/gr/t4cap/text.txt`.
- **Lab sweep at 390 px** (`scratchpad/review/gr/t4sweep.cjs`):
  - conservation lab: all seven flows at 0, 1 and 2, plus the three presets;
  - augmentation lab: default, all capacities 9, all 0, the mixed 9/1/9/0/1/9/1, and an invalid "x", each previewed and sent to completion, then every cut-vertex toggle;
  - matching lab: default and "three workers, two neighbours" augmented to completion with the certificate shown, plus all-compatible and cleared matrices;
  - binary-cut lab: penalty 0–5 with "Apply a minimum-cut labelling", plus all six cells flipped.

  Results: no console errors, no literal undefined/null/NaN/Infinity, no SVG text outside its drawing. Minimum energies 2, 5, 8, 11, 13, 15 for penalties 0–5. Tables scroll sideways inside their wrappers (minor 3).
- **Narrow bar** (`minfont3.cjs`): every drawing label is 12 px or more. The smallest are flow labels at 16.1 px and the matching "LEFT/RIGHT" headings at 13.7 px at 390 px.
- **Page overflow** (`textwide2.cjs`): 99 px at 390 px (finding 5). None at 768 or 1280.
- **Code** (CPython 3.12.8): 9/9 programmes match. `flow_library.py` with NetworkX 3.3 prints the recorded output. Recomputed by hand:
  - the binary-cut energies 8 (λ = 2) and 15 versus 17 (λ = 5);
  - the Dinic phase table;
  - every exercise answer: 3; residual amounts 2/5/3/1; 3 ≤ opt ≤ 7; matching 3, cover {1, 2, D}, then 4; the infeasible circulation, then [3, 3]; 4, 3, λ and 7 + λ; 2 versus 200; cuts 3 and 4, 1/6, and (5/6)²⁰ = 0.0261.
- **JSX:** `find-jsx-comma-text.mjs` on `FlowLibraryBridge.jsx` reports `FlowLibraryBridge.jsx:16: {3} renders as a bare number` and `{0,1,2,4} renders as its last element` (finding 2). The topic file and `NetworkFlowLabs.jsx` are clean.

## Material findings
1. [C] Two transformation figures are sentences in boxes, not drawings (failure mode 15; `residual-pair-figure-text-boxes-390-32px.png`, `node-split-figure-text-boxes-390-32px.png`).
   - **`ResidualPairFigure`** (§2) is an eyebrow plus two h3-titled text blocks. Each holds "capacity 5 · current flow 3" and two text lanes, "A → add up to 2 → C" and "A ← undo up to 3 ← C". At 390 px the lanes wrap, so the arrows land on their own lines, detached from the letters.
   - **`NodeSplitFigure`** (§6) is three centred text blocks ("All incoming edges / arrive at v-in", "v-in → v-out / capacity 2", "All outgoing edges / leave v-out") joined by "→" glyphs, which become "↓" when stacked. No vertex, edge or capacity is drawn.

   Fix:
   - **Residual pair:** draw vertices A and C as circles, with the original edges e0 (A→C, 3/5) and e1 (C→A, 1/4) as arrows. Below, draw the four residual arcs as separate curved arrows, each labelled with its amount and owner ("e0 +2", "e0 undo 3", "e1 +3", "e1 undo 1"). Forward arcs are solid; cancellation arcs are dashed in the cancellation hue the labs already use.
   - **Node split:** draw a vertex v with three incoming arrows (capacity 2 each) and two outgoing arrows. Beside or below it, draw the same arrows entering v-in and leaving v-out, with one amber middle edge labelled "2". Caption: "3 × 2 could enter v; only 2 can cross v-in → v-out".
2. [E] JSX set notation is broken in the bridge hint (failure mode 18). `FlowLibraryBridge.jsx:16` writes `{0,1,2,4}` and `{3}` as JSX text. The page renders "Sum capacities of edges from 4 into 3, then construct that much feasible flow", which states a different, wrong cut. Fix: `{'{0, 1, 2, 4}'}` and `{'{3}'}`.
3. [E] Missing spaces in rendered learner text, confirmed in the rendered dump:
   - "at least1" (`:44`);
   - "Add1 on S → B" ×4 and "Subtract1 on A → C" (`:54–58`, the table);
   - "flows[2,3,0,2,3]" and "1 →2" (`:148`);
   - "v →super-sink of capacity−b(v)" (`:154`);
   - "interval[2,4], B → C has[1,3] … has[0,3]. The returned[2,2,2]" (`:161`);
   - "probability at most(1−p)ᴿ" (`:189`);
   - "assigns[3,2,1]" and "by[2,2,1]" (`:197–199`);
   - "carry[3,5] … carry[0,2]" (`:213`);
   - "BF costsλ … capacityλ" (`:219`);
   - "A1–3 partition … a2–2 partition … 1/6;20 … at most(5/6)²⁰" (`:229–231`).

   Several change the meaning at a glance: "a2–2" reads as a variable name, and "1/6;20" as a ratio. Fix each with an explicit space, for example `at least 1`, `Add 1`, `flows [2, 3, 0, 2, 3]`, `costs λ`, `a 2–2 partition`, `1/6; 20`.
4. [D] Two exercises reuse a taught setup whose answer is printed (failure mode 16).
   - **Exercise 2** ("Original e0 is U → V, capacity 7, flow 5. Original e1 is V → U, capacity 4, flow 1. List all four owned residual opportunities", `:201`). `ResidualPairFigure` has the same structure, and e1 has the identical capacity 4 and flow 1. The figure prints e1's answer: "C → add up to 3 → A", "C ← undo up to 1 ← A".
   - **Exercise 4** ("A: 1 or 2, B: 2, C: 1, D: 3 or 4 … a Hall shortage witness", `:209`). Its first three workers are §5's deficient example ("A can do 1 or 2, B only 1 and C only 2", `:132`) with B and C swapped. The shortage {A, B, C} → {1, 2} is printed there, in the matching programme's output, and by the lab preset "Three workers, two neighbors" with its certificate shown.

   Fix:
   - **Exercise 2:** use different capacities and flows on both edges (for example e0 6/2 and e1 5/5, so one forward and one cancel amount are zero).
   - **Exercise 4:** make the shortage set non-obvious, for example five workers where {B, D, E} share tasks {2, 4} while A and C are free, and ask for the witness the alternating search returns.
5. [E] Page overflow of 99 px at 390 px. The causes are the unbreakable download link `network_flow_mechanisms.py` in `FlowLibraryBridge.jsx:9` (right edge 489 px), and with solutions open the formula `S→0:0,0→T:3,S→1:4,1→T:0;` (topic `:219`, right edge 444 px). Allow a break in the link, and space the formula ("S→0: 0, 0→T: 3, …").
6. [C] Labs and figures are topic-owned cards (failure modes 1 and 4).
   - Every lab and figure starts with an eyebrow ("INVESTIGATE · CAN THIS ALLOCATION EXIST?", "ONE ORIGINAL EDGE · TWO WAYS TO CHANGE IT", "TRANSFORM · A VERTEX BECOMES A GATE", …) and an h3, inside a bordered panel with a filled background (`.nf-lab`, `.nf-figure`).
   - **Augmentation lab:** a capacity-editor disclosure and four buttons sit above the drawing, and a status panel precedes it. Below it come an original-edge table, an h4 "Inspect a cut as an upper bound" with five toggles, and a note.
   - **Matching lab:** three preset buttons and a 3×3 compatibility matrix sit above the drawing. The matrix scrolls sideways at 390 px and hides task 3.
   - **Binary-cut lab:** an h4 "Inspect the cut-to-energy correspondence" table follows.

   Fix: drop eyebrows, h3/h4s and panels, and state each question in prose. Put the drawing first, then one control row (Preview / Send / Back; Augment / Back; penalty + Apply minimum cut). Move capacity editing and the cut-vertex toggles into one disclosure, and the tables into collapsed "exact values".
7. [C] Green marks state, against the section vocabulary.
   - Cut edges are green (`#8addbe`). Source-side and cover vertices are green-filled (`#234d3b` / `#9bdfba`), as the captions say ("green vertices show the inspected source side", "Green vertices form the minimum cover").
   - Status panels have a green rule and fill (`#79cfa8`, `#12201b`, text `#d1f5e3`).

   Fix: shade the source side with a neutral or sand region behind U, draw cut edges as thick amber crossing a drawn cut curve, mark cover vertices with an amber double ring, and give status panels the neutral rule.
8. [B] Author and process language reaches learners (failure mode 12):
   - "Browser investigations are bounded integer models, independently checked against small exhaustive oracles. They visualize these mechanisms but do not execute the displayed Python" (`:30`);
   - "Browser snapshots additionally copy edge states and are deliberately bounded" (`:95`);
   - "This six-node editor limits topology so the diagram stays readable" (augmentation lab);
   - "independently checked against all 64 labelings" (binary-cut lab);
   - "The official resource page was reviewed; video playback is not claimed" (Sources);
   - `network_flow_mechanisms.py` opens "# Generated by scripts/build-dsa-library-bridges.mjs / # Owner: … / # Rebuild; do not maintain a second hand-edited implementation here".

   Fix: describe the subject only, and replace the download header with a docstring. The header comes from the shared build script, which is already being changed in the working tree.

## Diagram and illustration gaps
1. **The residual network (§2–§3, material).**
   - **Currently:** the augmentation lab draws only the original edges with flow/capacity labels and overlays the previewed path. The residual graph that BFS searches, and that defines U at termination, is never shown. The "Original edge location" table carries the cut classification in words.
   - **Proposed:** after the first augmentation (S→A→C→T), draw the residual network of the default graph. Each original edge becomes its forward arc (c − f, solid, omitted or ghosted at 0) and its reverse arc (f, dashed cancellation hue). The 5-arc path S→B→C→A→D→T is highlighted, with "bottleneck 1". In a second state after the last augmentation, draw the reachable set U = {S} as a shaded region with the cut curve. Label S→A and S→B "saturated, +capacity", and any incoming edge "carries 0".
   - Place it before "Why a residual search returns exactly the cut we need", or offer it as a toggle ("original / residual view") in the augmentation lab.
2. **Binary labelling as an s–t graph (§7, material).**
   - **Currently:** the lab shows the 2×3 cell grid and a table. The construction the section proves (S→cell capacity B-cost, cell→T capacity F-cost, opposite λ edges) is described only in the "Derive edge directions" table.
   - **Proposed:** draw the six cells as vertices between S (top) and T (bottom), with terminal edges labelled by their costs and λ edges between grid neighbours. At λ = 2, draw the minimum cut as a curve separating the source-side F cells {2, 4, 5} from {0, 1, 3}. Label each crossed edge with what it charges ("cell 1 pays B 1", "pair 1–2 pays λ"). The lab's cell grid can stay as the control.
3. **Kőnig cover from the alternating search (§5, minor).** The lab draws reached vertices and the cover after "Reveal". Place a static figure before the three-part proof: the deficient example with ZL and ZR circled, alternating arrows (unmatched L→R solid, matched R→L amber), and the cover (L∖ZL) ∪ ZR marked, so each proof bullet can point at it.
4. **Lower-bound circulation (§6, minor).** The b-value table has no picture. Draw the three-edge cycle with [ℓ, u] on each edge, b(v) at each vertex, and the auxiliary super-source/sink edges dashed.
5. **Karger contraction (§8, minor).** The contraction table could be a before/after drawing: A, B, C with edges A–B, A–C ×2, B–C. After merging A and B: group AB with three parallel AB–C edges and the A–B self-loop struck out.

## Minor findings
1. [C] The matching lab hides its computed certificate behind "Reveal cover and shortage" until augmentation completes. This is the model's own output, not a learner prediction, but the skill asks that current results be visible. Show the reached sets and cover live once no augmenting path remains.
2. [B] §5 checkpoint and Exercise 7 are good transfer checks. Exercises 1, 3, 5, 6, 8 and 9 use new numbers and pass the leak scan.
3. [E] Tables scroll sideways inside wrappers at 390 px: the original-edge table at 366–525/290 px, the compatibility matrix at 396–409/290 px and the cut table at 403/290 px. The compatibility matrix is the lab's input, so task 3 is off-screen.
4. [E] Shared, not counted: code blocks at a fixed 12 px that scroll sideways; `LessonTable` stacking.

## Verified clean
- **Blueprint coverage:** conservation, residual cancellation, the cut theorem, Edmonds–Karp and Dinic costs, matching, Kőnig and Hall, vertex capacities, supply/demand, lower bounds, binary labelling and the global-cut branch.
- **Necessary conditions retained:** integer capacities for termination and integrality; "an integer optimum exists", not "every flow is integral"; the bipartite requirement for Kőnig (triangle counterexample); nonnegative unary and pairwise costs for the cut model; conditional probabilities and independent trials for Karger; saturation of all super-source supply for feasibility.
- **Programmes:** 9/9 match, and the bridge matches. Every exercise number recomputes.
- **Labs:** no prediction gates. Invalid capacities give an alert and keep the network. Capacity extremes (all 0, all 9) end with correct maxima and cut views. No NaN/undefined and no console errors.
- **Narrow bar:** all drawing labels are 12 px or more at 390 and 768 px.

## Corrections

Fixer: topic author, 2026-11-28, working tree on top of 3f426dcd. Files changed:
- the topic entry;
- `NetworkFlowLabs.jsx` (rewritten) and `network-flow-labs.css` (rewritten);
- `FlowLibraryBridge.jsx`;
- the download `network_flow_mechanisms.py`.

New file: `NetworkFlowDrawings.jsx`, which holds every static drawing and the shared network drawing. Unchanged: `network-flow-models.js`, `network-flow-examples.js` (all 9 programmes and their outputs), the practice set, `network-flow-library-output.json` and `flow_library.py`.

Vocabulary, per `docs/teaching/algorithms-data-structures/visual-vocabulary.md`, is written at the top of `NetworkFlowDrawings.jsx`:
- vertex = circle with its name; original edge = neutral arrow;
- forward residual arc = solid sand; cancellation arc = dashed rose;
- the residual route used now = amber;
- cut edges = translucent amber band; a cut's source side = sand-tinted region with a dashed boundary;
- cover vertex = amber double ring; reached by the alternating search = dashed outer ring;
- binary labels B = blue outline, F = violet outline.

No green or olive remains.

Evidence is in this folder (also `residual-network-first-1280-32px.png`, `label-cut-graph-1280-32px.png` and `residual-pair-768-32px.png`):
- `check-fixes.py` and `check-fixes-results.json` recompute the new numbers and run the leak scan.
- `browser-results.json` holds the browser results. They come from the build in `dist-fix-flow`, served on port 5992, in Edge with a persistent profile whose default font is 32 px (computed `html` 32px):
  - per-drawing checks: smallest label, label against every stroke and vertex circle, label against label, text outside its SVG, page overflow;
  - the reviewers' wordbreak, boxedge and arrowtext scripts;
  - a 44-state lab sweep at 390 px;
  - a rendered-text scan with every disclosure open.

  Results are summarised under each finding.

### Material findings
1. **Text-box figures (closed).**
   - **`ResidualPairFigure`** is now three drawn panels that stack when narrow. Each shows vertices A and C as circles with curved arrows:
     - the original edges e0: 3/5 (A → C) and e1: 1/4 (C → A);
     - the arcs owned by e0: "e0 +2" solid, "e0 undo 3" dashed rose;
     - the arcs owned by e1: "e1 undo 1" dashed rose, "e1 +3" solid.

     A → C arcs are always above and C → A arcs below. A lead sentence names the setup before the figure.
   - **`NodeSplitFigure`** is now two drawn panels. The first shows u1–u3 → v → w1, w2, with every edge labelled 2. The second shows the same edges entering v-in and leaving v-out, with one amber middle edge labelled 2. Caption: "Up to 3 × 2 = 6 units could arrive at v, but only 2 can cross the amber middle edge v-in → v-out."
2. **JSX set bug (closed).** The bridge hint now reads "edges from {0, 1, 2, 4} into {3}" (string literals). `find-jsx-comma-text.mjs` is clean on all four changed `.jsx` files, and the rendered text shows the sets.
3. **Missing spaces (closed).** Every listed place was fixed:
   - "at least 1", "Add 1 on S → B", "flows [2, 3, 0, 2, 3]", "1 → 2";
   - "v → super-sink of capacity −b(v)", "interval [2, 4] … [2, 2, 2]";
   - "at most (1 − p)ᴿ ≤ exp(−pR)", "assigns [3, 2, 1]", "carry [3, 5]";
   - "costs λ … 7 + λ", "S → 0: 0, 0 → T: 3, …";
   - "a 2–2 partition", "1/6; 20", "(5/6)²⁰".

   Also fixed: "3, 2 and 5", "c − f = 0", "− 0", "r = V", "× 1/3", "source → worker", and the bridge's "2→3"-style arrows. The rendered page was scanned with every disclosure open for a word glued to a digit, `[` or `λ`, a glued arrow, a glued semicolon, raw TeX and the literals undefined/NaN/Infinity/null. Only one flag remains, `ln(1/δ)`, which is a function call.
4. **Practice leaks (closed).**
   - **Exercise 2** is new. Depots P and Q are joined by two pipes: e0 P → Q at 2/6 and e1 Q → P at 5/5. The learner lists the four amounts: add 4, undo 2, add 0, undo 5, including a zero that cannot be traversed. Then 3 units move P → Q through e1's undo arc: e1 becomes flow 2 with add 3 and undo 2, and e0 is unchanged.
   - **Exercise 4** is new. Five workers and five tasks: A 1/5, B 2/4, C 3/4, D 2/4, E 4. `check-fixes.py` enumerates every maximum matching:
     - all have size 4 and all use C–3;
     - the alternating search always returns Z<sub>L</sub> = {B, D, E} and Z<sub>R</sub> = {2, 4};
     - the minimum cover is {A, C, 2, 4};
     - adding D–5 gives a perfect matching of size 5.

     The matching lab reaches only 3 × 3 matrices, so it cannot reproduce the exercise. The §5 deficient example stays as teaching, and is now also the Kőnig figure.
   - **Leak scan:** 29 answer and setup phrases of exercises 1–7 and 9 were checked against:
     - the body before §9;
     - the labs, drawings, bridge, models and examples files;
     - the library output and both downloads.

     There is one hit: "2, 4}" inside the bridge's "{0, 1, 2, 4}". It is a false positive.
5. **Page overflow (closed).** The download link now reads "the mechanisms file network_<wbr>flow_<wbr>mechanisms.py", and the exercise 6 formula is spaced. Page overflow is 0 at 390, 768 and 1280. It is also 0 in all 44 swept lab states.
6. **Card labs (closed).**
   - **All labs:** the labs are now an inline `section` whose h3 is visually hidden, with no eyebrow, frame, fill or h4. Each lab has a lead question in the prose just before it. The order is drawing → one control row → live status sentence → legend → collapsed "Exact values" tables.
   - **Augmentation lab:** Preview / Send / Back / Reset sit directly under the drawing. Capacity editing and the cut-vertex toggles share one disclosure, "Change capacities, or choose another cut". The cut's capacity, and whether it equals the flow, is now part of the live sentence. The edge and route tables are in "Exact values".
   - **Matching lab:** the 3 × 3 matrix is compact, with headers 1 2 3 and 44 px buttons, and no longer scrolls at 390. The row is Augment / Back / "Load: three workers, two tasks" / Reset.
   - **Binary-cut lab:** the cell grid, then one row: λ select / Apply a minimum cut / Reset. The cut table is in "Exact values".
7. **Green marks (closed).**
   - **Augmentation lab:** source-side vertices get a sand halo and a sand outline, and cut edges get a translucent amber band.
   - **Residual-network figure:** the source side is a sand-tinted region with a dashed boundary.
   - **Matching lab and Kőnig figure:** cover vertices get an amber double ring.
   - **Status sentences:** the rule is neutral, and errors use rose.

   No green value remains in the topic's CSS.
8. **Process language (closed).**
   - "Browser investigations … independently checked … do not execute" became "The interactive drawings compute the same mechanisms on small integer networks."
   - Removed: the "Browser snapshots" sentence, the "six-node editor limits topology" note, the "independently checked against all 64 labelings" note, and "The official resource page was reviewed; video playback is not claimed."
   - **Download:** `network_flow_mechanisms.py` now opens with a learner-facing docstring that names validate_edges, ResidualNetwork, edmonds_karp and bipartite_matching. `flow_library.py`, run beside it with NetworkX 3.3, prints exactly the recorded output.
   - **Open for the coordinator:** `scripts/build-dsa-library-bridges.mjs` (left alone, as instructed) still writes the old header. Its `--check` will report this download as stale until the shared script changes.

### Diagram gaps
1. **Residual network (closed).**
   - `ResidualNetworkFigure state="first"` sits in §2 before the five-row route table. It shows each original edge's one positive arc:
     - "+1" solid sand or "undo 1" dashed rose;
     - the route S → B → C → A → D → T in amber, with C → A dashed;
     - a caption stating bottleneck 1.
   - `state="final"` opens "Why a residual search returns exactly the cut we need". It shows every arc pointing back into S, the region U = {S}, and amber bands on S → A and S → B. The caption says they are saturated and count capacity 1 each, giving cut 2, and that no original edge enters U.
   - `check-fixes.py` recomputes reachability ({S} at the end), the five path amounts (all 1) and the cut capacity (2).
2. **Binary labelling s–t graph (closed).**
   - `LabelCutFigure` is placed before the edge-direction table. It draws the six cells as a 2 × 3 grid between S (right) and T (left), so every terminal edge is a straight line through a gap. The figure shows:
     - nonzero terminal capacities on their edges;
     - λ on every neighbour pair;
     - the λ = 2 minimum cut as a shaded source side {S, 2, 4, 5} with a dashed boundary;
     - amber bands on S → 1, 4 → T and the pairs 1–2, 1–4 and 3–4.
   - The caption lists what each crossed edge charges and that 1 + 1 + 3 × 2 = 8. The zero-capacity edges are named, not drawn.
   - Checked by enumerating all 64 labellings. The minima for λ = 0…5 are 2, 5, 8, 11, 13, 15, matching both the lab sweep and the review.
3. **Kőnig cover (closed).** `KonigCoverFigure` comes before the three-part proof, introduced by "The figure runs this search on a case with a shortage". It shows:
   - A–1 and C–2 matched, with amber arrows pointing task → worker;
   - the unmatched A–2 and B–1 as sand arrows pointing worker → task;
   - "start" at B;
   - dashed rings on Z<sub>L</sub> = {A, B, C} and Z<sub>R</sub> = {1, 2};
   - amber double rings on the cover {1, 2}.

   The later Hall paragraph now says "Look again at the figure's case".
4. **Lower-bound circulation (closed).** `LowerBoundFigure` comes before the b-value table. It shows:
   - the cycle with [2, 4], [1, 3] and [0, 3] on its edges;
   - b = −2, +1, +1 in amber;
   - dashed auxiliary edges s* → B (1), s* → C (1) and A → t* (2).

   `check-fixes.py` recomputes b.
5. **Karger contraction (closed).** `ContractionFigure` replaces the contraction table. Before the merge: A–B, A–C twice and B–C. After it: group AB with three parallel AB–C edges, and the self-loop drawn struck through and labelled "dropped". The table's third row, that original IDs stay in the group, is now a sentence after the figure.

### Minor findings
1. **Certificate hidden behind a button (closed).** When no augmenting path remains, the matching lab shows the search arrows, reached rings and cover double rings, and states them in the live sentence. The "Reveal" button is gone.
2. **Exercises 1, 3, 5–9 (kept).** They had no leaks. Only their spacing was fixed.
3. **Tables scrolling sideways (closed).** Only the matrix was lab input; it is now compact and does not scroll. The other tables are inside collapsed "Exact values" disclosures. Page overflow is 0 everywhere.
4. **Shared code blocks (not changed).** These are shared components, outside this topic's files.

### Rendering results (final build)
- **Smallest drawing label:** 15.6 px at 390/32, 30.7 px at 768/32 and 33.8 px at 1280/32.
- **Label checks:** no label crosses a stroke or a vertex circle, no labels overlap, and no text falls outside its SVG.
- **Flow/capacity labels:** in both six-vertex labs these used to be chips sitting on their edge. They are now plain labels placed beside each edge, at the same positions as the residual-figure labels, so no stroke runs under any label in any lab state.
- **Unbreakable text:** pair names such as "0–3" and hyphenated words such as "self-loop" and "super-source" in captions and lab sentences now carry a word joiner, so they no longer wrap at the dash.
- **Lab sweep at 390/32** (44 states): all three conservation extremes and both presets; every preview and send for the default network and for capacities all 9, all 0, 9/1/9/0/1/9/1 and an invalid "x"; every cut toggle; matching default, deficient, all-allowed and cleared to completion; λ 0–5 with Apply; all six cells flipped. Results: no console errors, no undefined/NaN/Infinity/null, overflow 0, and every label at 15.6 px or more.

## Closure

Closure reviewer: independent (the original reviewer), 2026-11-28.

**Verdict: ACCEPT.** All 8 material findings, both material diagram gaps, the 3 minor gaps and the minor findings are closed. Three small items remain (below); none blocks closure. The bridge script's stale `--check` is the known shared item.

**Build and environment.** Closure build `dist-review2`, served at http://localhost:4796. Its `index.html` is dated 02:54, after the last change to the topic sources (02:38). Edge persistent profile with `default_font_size` 32; computed `html` font size 32px.

**Scripts.** All in `scratchpad/closure/nf/`. `c4sweep.cjs` varies one control at a time, plus all-at-maximum (not the 3⁷ product). It opens every disclosure and runs the stroke-through-text test on every state.

**Checked**
- **Sweep at 390 px** (`c4sweep.cjs`):
  - all 8 static figures;
  - conservation lab: each of the 7 selects at 2, 1 and 0, all at 2, and the three buttons;
  - augmentation lab: preview and send to completion with capacities at default, all 9, all 0, 9/1/9/0/1/9/1 and invalid "x", plus every cut toggle;
  - matching lab: default, deficient, all-allowed and cleared, each augmented to completion;
  - binary cut: λ 0–5 with Apply, then all six cells flipped.

  Results:
  - no console errors and no literal undefined/null/NaN/Infinity;
  - page overflow 0, including with every disclosure open;
  - labs: no stroke through any label;
  - minimum energies 2, 5, 8, 11, 13, 15, matching the 64-labelling enumeration.
- **Narrow bar** (`minfont3.cjs`, 390 px): no label below 12 px. The smallest is 15.6 px (flow labels, "undo 1", "U", cut-graph capacities). `textwide2.cjs` at 768 px with disclosures open: no overflow.
- **JSX and rendered text:** `find-jsx-comma-text.mjs` is clean on the topic file, `NetworkFlowLabs.jsx`, `NetworkFlowDrawings.jsx` and `FlowLibraryBridge.jsx`. None of the listed glued strings remain in the source.
- **Practice:** both new exercises were read and recomputed.
  - **Exercise 2:** e0 offers add 4 and undo 2; e1 offers add 0 and undo 5. After using e1's undo arc for 3: flow 2, add 3, undo 2.
  - **Exercise 4:** maximum size 4, with C forced to 3. The cover {A, C, 2, 4} touches all 9 pairs. The witness is {B, D, E} → {2, 4}, and adding D–5 gives a perfect matching.
  - The matching lab is 3×3 and cannot reproduce either exercise.
- **Looked at, 390/32:**
  - **Residual pair:** three drawn panels with the original edges, e0's arcs and e1's arcs, matching the caption.
  - **Residual network after the first unit:** each original edge has one arc, and the amber route S→B→C→A→D→T has C→A dashed.
  - **Residual network after both units:** the arcs (A→C +1; undo on S→A, S→B, A→D, B→C, C→T, D→T) recompute from the final flow; U = {S}; the cut capacity is 2.
  - **Kőnig figure:** Z_L = {A, B, C}, Z_R = {1, 2}, cover {1, 2}.
  - **Node split:** drawn before and after.
  - **Lower bounds:** b = −2, +1, +1 with the auxiliary edges.
  - **Label-cut graph:** source side {S, 2, 4, 5}; banded S→1, 4→T and pairs 1–2, 1–4, 3–4 sum to 1 + 1 + 3 × 2 = 8; terminal capacities match the cost arrays.
  - **Contraction figure** and **augmentation lab** final state (cut 2 = flow).

**Remaining (minor)**
1. In the node-split figure's "After" panel, the u1 → v-in edge clips the "2" label that belongs to u2 → v-in. In the "Before" panel the same label sits right against u1's edge (`closure-node-split-label-on-edge-390-32px-zoom.png`). Since every label is 2, nothing is misread, but this is a stroke through a label. Place each incoming label on the far side of its own edge (u1's above its line, u3's below), or put the u2 label below its horizontal edge.
2. In the augmentation lab's collapsed "Exact values" disclosure, the original-edge table scrolls sideways at 390 px (475/350). Stack it below 30em.
3. Exercise 3's solution keeps unspaced formulas ("4+1−2=3", "3≤optimum≤7", "4+3=7"). They were not on my list, but they are inconsistent with the respaced text elsewhere.

### Coordinator follow-up (2026-11-28)

Applied closure minors 1 and 3: in both node-split panels the u2 edge label now sits below its own horizontal edge (y 103), clear of the u1 edge; exercise 3 solution formulas are spaced. Minor 2 (Exact-values table scrolling at 390 inside the disclosure) is left as a recorded minor. Visual recheck of the node-split figure pending on the next closure build.

### Closure recheck, 2026-11-28 (node-split figure only)

**Verdict: ACCEPT.** Remaining minor 1 is closed, and minor 3 was applied by the coordinator. Minor 2 (the "Exact values" table scrolling inside its disclosure) stays recorded as open.

**What I checked.**
- **Build:** `dist-review2` at http://localhost:4796, rebuilt at 03:09. Edge persistent profile with a 32 px default font.
- **Script:** `scratchpad/closure/nf/ns.cjs`. At 390, 768 and 1280 px it runs the stroke-through-text test and measures the distance from each "2" label in both panels to every edge path.

**Results.**
- No edge passes through any label at any of the three widths, and there are no console errors.
- The nearest edge-to-label gap is 3.0 px at 390, and 4.4 px at 768 and 1280.
- The u2 label now sits below its horizontal edge in both panels. The u3 label stays clear of the u3 edge: its nearest gap is 12 px or more at 390, and 21 px or more at wider widths.

**Note (not a defect).** The u2 and u3 labels now both sit in the band between those two edges. Each label is closer to its own edge, and all three incoming capacities are 2, so nothing can be misread.

**Evidence:** `closure-recheck-node-split-390-32px.png` in this folder.
