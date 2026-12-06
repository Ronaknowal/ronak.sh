# Graph Transformers & Geometric Deep Learning — skill-conformance review

Reviewed: 2026-12-04, source as of commit eca8a984 plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed: `src/learn/data/topics/graph-transformers-geometric-deep-learning.jsx`; the `GraphFlow*` files in `src/learn/components/lesson-labs/graph-transformers/`; `public/learn-code/` and `public/learn-assets/graph-transformers-geometric-deep-learning/`. Line numbers without a file name refer to the topic file.

Build checked: `dist-review128` on http://localhost:4797, started 2026-12-04 19:57:19. All files for this topic are older.

Ledger: revision 4, complete. Only shared components and prerequisite lessons differ from their recorded hashes. **No unfinished plan or redesign.**

Classification: **reading-flow rework.** The subject order, worked numbers and programmes can stay. Much of the prose was written as notes on the labs, so it has to be rewritten together with the drawings.

## Programme reruns

Python 3.12.8, NumPy 2.4.4, torch 2.6.0+cu124; nothing installed or downloaded. The page names torch 2.14.0 CPU.
- `structural_attention_bridge.py`, `geometric_layer_bridge.py` and `energy_force_bridge.py` run; their output matches the page. `geometry-results.json` is byte-identical.
- `graph-transformer-study.py` runs in 55 s; every number in `calculated-inputs.json` is identical.
- `typed_geometric_bridge.py` needs e3nn; `gps_library_bridge.py` and `graph_library_bridge.py` need PyG. Neither is installed, so they were not rerun. The printed e3nn output (517) could not be checked.

## Material findings

1. [B] **The explanation is notes about the labs, not teaching** (33–59, 77–113, 135–179, 229–259, 283–301, 351–383, 413–425, 457–533). Many paragraphs list control ranges, reset behaviour and null cases: "Controls retain 3–8 nodes,1–5 steps and every start"; "It never borrows a stale head row from another family". §3, §7 and §8 then explain the same idea again in ordinary prose (compare 139 with 157, 285–289 with 303–327, 355 with 385–393). Fix: keep one explanation per idea, after its picture, and remove the control notes.
2. [C] **The saved-model labs open with no attention** (357–381). The default model is the GCN, so in a lesson on graph transformers three drawings say "no attention", "no Q/K/V" or "no attention matrix". Fix: open on the distance-biased transformer.
3. [C] **Nodes overlap at 390**: nodes 1 and 2 of the three-node path are drawn on top of each other (53, 89), which hides their edge. Fix: use a layout that keeps them apart.
4. [C] **Lines that mean nothing look like data**:
   - Loss plot (357): a dashed line runs from each dot to its value at the side, so one run looks like several falling loss curves.
   - Every 3D drawing (57, 249–301, 457–531): dashed lines run from each point to a letter in the corner and cross the arrows.
   Fix: put labels next to their points.
5. [C] **Controls too far from what they change**: 63 of 88 working controls at 1280 and 66 at 390 change something more than a screen away, because 15 page-wide providers link the labs; the largest gaps are 60,407 and 88,596 px. Some are far even from the nearest thing they change: "GPS semantic node" 7,484 / 9,869 px, "Recompute all structural features" 4,538 / 6,606, "Constant readings" 3,018 / 4,362. Fix: one lab per question with its own state and one to three controls under its drawing.
6. [E] **Drawings and tables scroll sideways at every width**: 77 of them at 1280, up to 2,830 px wide; more at 390. "Labels round for reading… Scroll a full matrix or wider drawing sideways when needed" is printed under all 70 drawings. Fix: recompose, show only the cells discussed, and remove the note.
7. [E] **Labels are cut off or crossed**: "Choose a transformer famil…", "Forbidden mass is exclude…", "Rows follow active slot ord…", "Exact tiling keeps pair work…", "A dense bias can still cost…"; "path-edge mean" is wider than its box; node circles cover ±0.29. Fix and recheck every control value.
8. [D] **Practice answers are on the page or in a lab** (561–711). Give each task new numbers and a new situation:
   - 1: the donor-value and read-scope controls accept these values.
   - 2: line 151 gives both answers and the reason.
   - 3: the square lab accepts these readings; lines 239 and 595 use the same failing map.
   - 4: the vector and translation labs accept these values.
   - 5: lines 405–407 give the result and the conclusion.
   - 6: lines 185–189 answer all of it.
   - 9: the tensor lab accepts the changed vector; lines 501–505 explain 6 against 9.
   - 10: line 529 gives every number, and the programme output (347) prints them.
   - 11: lines 417–433, 439 and 549 give every part.
9. [E] **Maths is shown as typed source, and spaces are missing**: `‖x_i−x_j‖²`, `q_i`, `P_g`, `WP_g−Q_gW`, `t_origin`; "Receiver 0 sees distances0,1,2 on0–1–2" (91), "contribute4/7" (95), "The35×2" (355), "proper37", "but27". Set the maths as maths and rescan the rendered text.
10. [B] **Process words and drawing numbers reach the learner**: "full weights and products for D08" (also D10, D21) in table captions; "supplied", "contract", "actual" and "semantic" throughout; "This is a changed fixture, not the old lab" (461); "new practice 9–11" (27); "the actual executed module" (721). Rewrite for learners.

## Diagram and illustration gaps

1. [Material] Local messages versus graph-wide attention (opening, §2) — currently two boxes labelled "edge-local Read" and "global Read" (127). Proposed: one graph twice, with arrows to a node from its neighbours only, then from every node, thickness falling with distance.
2. [Material] Equivariance (§5–7) — currently separate 3D sketches for each route. Proposed: the classic square: molecule, rotated molecule, prediction and rotated prediction, with "rotate" and "predict" arrows meeting at the same result; beside it, an energy that stays the same.
3. [Material] Graph transformer block (§2, §8) — currently a column of text boxes for whichever model is selected. Proposed: node features plus structural encodings, attention with a distance bias, then feed-forward, with both skip paths drawn.

## Minor findings

1. The first drawing (33) re-teaches a single neuron, which is already a prerequisite.
2. Long programme outputs scroll up to 11,997 px sideways; print fewer digits or fewer lines.
3. Data tables stay at 14 px while body text doubles; wide KaTeX displays scroll inside their own box (known shared follow-ups).

## Verified clean

- Recomputed: the attention read, coordinate update, square filter, forces, practice answer 9.
- Links and downloads resolve; `find-jsx-comma-text.mjs` prints nothing; no console errors; no undefined, NaN or Infinity; no page overflow at 390, 768 or 1280 with a real 32 px font; no drawing label below 12 px.

Evidence: session scratchpad, `review/dl2831/gt/`. No images are kept in this folder.

## Corrections

2026-12-05. The order of subjects is unchanged. The prose was rewritten together with new drawings and labs in `src/learn/components/lesson-labs/graph-transformer-reading-flow/`.

### Material findings

1. **Notes about the labs.** Gone. Each idea is explained once, after its picture.
2. **Saved models without attention.** Every lab opens on the transformer with distances. The GCN is offered only where it has an answer (predictions, loss, recorded runs).
3. **Nodes on top of each other.** Layouts use the width of the column, so nodes keep their distance.
4. **Lines that look like data.** The loss plot has three marked curves and a key. Points in the plane have shapes, and a key gives their coordinates. No line leads to a label.
5. **Control distance.** The 15 page-wide providers are gone. There are 40 labs, each with its own state and its controls under its drawing.
6. **Sideways scrolling.** Drawings fit their column, tables become cards, and program output wraps. Only code scrolls. The note under the drawings is gone.
7. **Cut or crossed labels.** None left in the states listed below.
8. **Practice.** All eleven tasks have new situations and numbers, including 7 and 8. The practice pause in section 4 is new too. `practice-check.mjs` recomputes the answers and looks for them on the page and in every visited lab state.
9. **Typed maths and missing spaces.** Maths is typeset and the rendered text was scanned.
10. **Process words.** Rewritten in the lesson, programs and `data-provenance.md`. "Contract" stays, because the section address contains it. Section 5 now defines it.

### Diagram gaps

1. The opening shows one graph twice: messages from neighbours, then from every node, thinner with distance.
2. Section 5 draws the square of rotating and predicting, with an energy version beside it.
3. Section 2 draws the transformer block with a distance bias and both skip paths.

### Minors

The single neuron is gone. Programs that run here print four decimals. Equations fit their column.

### Controls that were left out

Resetting and pinning a state, reversing the storage order inside a batch, editing the z coordinate of points, and choosing one path, one averaged copy or one matrix cell to follow. The drawings now show these cases side by side, or the text states them. The value of a hidden channel is no longer selectable.

### Programs

- Run here (Python 3.12.8, PyTorch 2.6.0, CPU): `structural_attention_bridge.py`, `geometric_layer_bridge.py`, `energy_force_bridge.py`, `geometry-calculations.py`, and `graph_library_bridge.py --scratch-only`. Shown output is copied from these runs.
- Not run: `typed_geometric_bridge.py` (needs e3nn) is untouched and keeps its recorded output. In `gps_library_bridge.py` and `graph_library_bridge.py` only comments and one printed label changed.
- `graph-transformer-study.py`: only its first comment changed, so it was not run again.

The earlier `GraphFlow*` and `GeometricGraph*` files are no longer used by the lesson. They were left in place. `scripts/verify-geometric-graph-models.mjs` still compares the public files with the older drafts and will report differences.

### Checks

With a real 32 px default font at 390, 768 and 1280 px, and 16 px at 1280: 55 drawings and 40 labs, each lab in a sweep of its controls and then in random combinations. No label crossed, overlapped, cut off or below 12 px; no sideways scrolling except code; no console errors; no lab changes another. The largest control gap is 824 px at 390. The attention ring and the 34 × 34 table were checked in fewer states than the others, because their labels never move.

## Closure

2026-12-05, round 1. Independent reviewer. `dist-review136` on port 4795 (build start 01:52:35; every topic source is older).

**Verdict: not yet. Three blocking items, all small edits.** All ten material findings and all three diagram gaps are closed, except that finding 1's rewrite dropped some correct content (item 1) and practice 7 has a faulty question (item 2).

### Blocking

1. **Correct explanations and caveats were lost in the rewrite.** Put each back in a sentence or two:
   - §8, model 2 "No graph": every model, this one included, still gets the number of ties and the clustering. §1 says a fair test "without the graph" must remove such columns, so the name misleads without this note.
   - §7, after the proof: the neighbours must also be chosen by a rule that ignores rotation (for example everyone within a radius), and normalizing x, y and z separately breaks the contract.
   - §3, Laplacian: the normalized Laplacian is scaled by the number of neighbours, so its zero pattern is not constant on every graph.
   - §9, e3nn: name spherical harmonics as the way directions are described, and explain the printed `1x0e+1x1e+1x2e` (one part each of degree 0, 1 and 2; `e` means unchanged by point inversion) and "symmetric coordinates: 6" (6 = 1 + 5). At present the output cannot be read.
   - §10, proteins: name invariant point attention, say that its weights use distances between points placed in the room, and say that the lab's mixture is fixed, not learned.
   - §10, cost: the distance-bias table and the shortest paths still need all pairs when attention itself saves memory; sparse or approximate attention computes a different function.
2. **Practice 7 asks "Which symmetry does it break?", and the solution names none.** A direct model can ignore shifts and still return (9, 0, 0) and (−8, 0, 0). Ask instead what is wrong with these forces, or whether they can come from an energy that ignores shifts. The numbers in the solution are right.
3. **`PushLab` (§7) draws two different arrows in almost the same cream**: the push from point 2 (`#efe6cf`) and the sum (`#f1ede4`). Give the sum another colour, such as the violet for computed values, in the drawing and the key.

### Minor

- §1: "Try four" introduces three changes.
- §7: the program's triangle differs from the one worked by hand, so its "hand rule" line does not match (−0.05, −0.04). Say so.
- `MapLab`: the accessible label says "darkest cell"; the strongest cell is the brightest.
- Practice 6: §3 already says that two programs can return different features. The table is still a fair task.
- Also dropped, less important: units of a force, zero total torque, sum against mean as a graph summary, six independent covariance entries.

### Controls left out

Nothing useful was lost. The remaining controls cover each question.

### Checked

- Practice: all eleven answers recomputed. No answer found in the page text or in 4,750 visited lab texts. The script's one hit (task 7, "9, 0, 0" in `gt-access`) is a list of weights.
- Numbers: learned biases, results, losses, member 2 and 8, ties 0–1 and 1–2, attention of member 19, the 0.447 message, repeated updates and the averaged filter all recompute. The browser models match the recorded probabilities to about 1e-6.
- Programs: `structural_attention_bridge.py`, `geometric_layer_bridge.py` and `energy_force_bridge.py` reproduce the shown output; `geometry-results.json` is byte-identical; `graph_library_bridge.py --scratch-only` runs. The e3nn output equals the committed one. PyG and e3nn programs and the 55 s study were not run.
- Labs: all 40 at 390, 768 and 1280 px with a real 32 px font. Each control was swept, then combined at random. No crossed, overlapping or cut-off label, nothing below 14 px, no page overflow, no console error, no lab changing another. Largest control gap 824 px at 390 (limit 844), 754 at 768, 661 at 1280. At 390 px the attention ring got 56 states and the table 598; their labels do not move.
- Looked at: all drawings at 390, most at 768 and 1280 px (32 px font) and at 1280 px with a 16 px font. Only code scrolls sideways.
- Sources: none lost (the EGNN paper is linked in its published version). All 29 hashes in `ledger-row-proposal.json` match. CSS braces balance. `find-jsx-comma-text.mjs` prints nothing.

Evidence: session scratchpad, `closure/gt136/`.

## Corrections (closure round 1)

2026-12-05. Build `dist-fix-dl30` on port 7087.

### Blocking

1. **Lost content restored**, each in a sentence or two where it belongs:
   - §8: after the list of models, a note that "no graph", like the others, still gets the number of ties and the clustering, so a fair test without the graph would remove them.
   - §7, after the other rules: neighbours must be picked by a rule that ignores rotation ("everyone within a radius of 2"), and normalizing x, y and z separately breaks the contract.
   - §3, Laplacian: the pattern for 0 is constant on a connected graph; the normalized Laplacian is scaled by the numbers of neighbours, so its pattern is constant only when all nodes have equally many.
   - §9: spherical harmonics named as the way SE(3)-Transformers describe directions. After the e3nn output, `1x0e+1x1e+1x2e` (one part each of degree 0, 1, 2; `e` = unchanged when every coordinate changes sign) and "symmetric coordinates: 6" (6 = 1 + 5) are explained.
   - §10: invariant point attention named; its weights depend partly on distances between points placed in the room; the lab's mixture is set by hand, not learned.
   - §10, cost: the distance-bias table and shortest paths still need all pairs; sparse and approximate attention compute a different function.
2. **Practice 7** now asks whether the two forces can come from an energy that ignores shifts. The solution answers no, because they add up to (1, 0, 0). Numbers unchanged.
3. **`PushLab`**: the sum arrow and its key use the violet for computed values (`ink.computed`).

### Minors

- §1: "Try three".
- §7: after the program output, the "hand rule" line is explained (third point (0, 1, 0.5), not (0, 2, 0)).
- `MapLab`: the accessible label says "brightest cell".
- Practice 6: "Can both be right?" removed; the task now asks only for the pair table.
- Also restored: sum against mean as a graph summary (§1), zero total torque and the unit of a force (§9), six independent covariance entries (§10).

### Checks

`practice-check.mjs` recomputes all answers; against the new page text and the reviewer's 1280 lab states it finds only the known `gt-access` weight list. With a real 32 px default font at 390, 768 and 1280 px: every new paragraph and `PushLab` with each point selected was screenshotted and looked at; no sideways overflow, no console errors. `find-jsx-comma-text.mjs` prints nothing. No program changed or was run.

## Coordinator follow-up (2026-12-05)

Checked the round 1 corrections in the source: every listed piece of lost content is back (ties and clustering, the radius rule, the normalized Laplacian's zero pattern, spherical harmonics and the e3nn output, invariant point attention, the hand-set mixture, all-pairs cost); practice 7 asks whether the forces can come from an energy that ignores shifts; the push lab's sum is violet. The topic file parses and the comma-text check is clean. The fixer looked at the changed parts at 390, 768 and 1280 with a 32 px default font.
