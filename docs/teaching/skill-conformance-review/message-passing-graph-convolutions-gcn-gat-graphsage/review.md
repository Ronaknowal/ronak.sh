# Message Passing & Graph Convolutions (GCN, GAT, GraphSAGE) — skill-conformance review

Reviewed: 2026-12-04, source as of commit eca8a984 plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed: `src/learn/data/topics/message-passing-graph-convolutions-gcn-gat-graphsage.jsx`; the `MessagePassingFlow*` files in `src/learn/components/lesson-labs/`; `public/learn-code/` and `public/learn-assets/message-passing-graph-convolutions-gcn-gat-graphsage/`. Line numbers without a file name refer to the topic file.

Build checked: `dist-review128` on http://localhost:4797, started 2026-12-04 19:57:19. All files for this topic are older.

Ledger: revision 4, complete; recorded hashes match. **No unfinished plan or redesign.**

Classification: **reading-flow rework.** The prose and the running three-paper example are good and should stay. The figures and labs have to be merged, shortened and made to fit.

## Programme reruns

Python 3.12.8, NumPy 2.4.4, torch 2.6.0+cu124; nothing installed or downloaded. The page names torch 2.14.0+cpu and PyG 2.8.0.post1.
- `message-passing-operators.py` and `graph-propagation-limits.py` run; their printed values match the page.
- `message-passing-study.py` runs in 34 s. All twelve fits give the same fit, development and assessment counts as the page; some saved floats differ.
- `graph-aggregation-variants.py`, `graph-sampling-batching.py` and `graph_library_bridge.py` stop because PyG is not installed here, as the page warns. The library comparisons were not rerun.
- The page shows no programme output.

## Material findings

1. [E] **Drawings scroll sideways at every width**: 184 scrolling drawings at 1280, 185 at 768, 493 at 390, up to 2,672 px wide. Even the opening anatomy drawing (74) and the first graph are cut off at 1280. "Scroll within the drawing to follow all labelled parts" appears below them. Fix: recompose for the column and remove the note.
2. [C] **The same drawing is repeated in neighbouring labs** because they share page-wide state: the incoming-edges drawing opens three consecutive GCN labs (875–891), the sampling tree three (5377–5383), and the list sums four (4785–4794); the GAT endpoint scores and GraphSAGE inputs also recur. The result is 525 drawings and 277 working controls. Fix: one lab per question with its own state, and mention a drawing again instead of redrawing it.
3. [C] **Controls too far from what they change in their own lab**: 199 of 277 at 390 and 181 at 1280. Examples (1280 / 390): sampling fanout 15,272 / 17,219 px; block sampler fanout 11,959 / 14,778; reset for the LSTM reader 9,635 / 12,568; GATv2 receiver value 6,739 at 1280. Fix: put each control directly under a small drawing.
4. [D] **Practice answers are on the page or in a lab** (6371–6943). Give each task new numbers and a new situation:
   - 1 and 3: the GCN and GraphSAGE editors accept these values.
   - 2: lines 568–592 work the same example, [1, 3], in both orders.
   - 4: lines 2357–2391 give the same two leaks and the repair.
   - 6: lines 4855–4896 print all four sums.
   - 7: lines 3509–3566 give the correction and the same counterexample.
   - 8: lines 5383–5426 give 17 and 13.
   - 10: the paragraph after line 2151 gives every number for both receivers.
   - 11: lines 4368 and 4571–4622 give all three parts.
   - 12: the routing lab accepts ε = 0.01.
5. [E] **Maths is shown as typed source** in about 45 places: `a_{v,j}`, `e_{vu}`, `α_{vu}`, `r_{ji}`, `W_self`, `D_open`, `h_next`, `S^ℓ`. Set them as maths.
6. [E] **Page overflow at 390**: the "Current mode" select (3321) is 419 px wide and pushes the page to 439 px.
7. [B] **Internal drawing numbers reach the learner**: "the unequal row sums from D09" (1119), "the one edited in D09" (1216), "paper inputs from D17" (a drawing note), "the preceding D29 view" (3302). Name the drawing instead.
8. [C] **Every arrowhead is drawn with one side missing** (`MessagePassingFlowElements.jsx`, `Arrow`): the head's outline is not closed, so it looks like a hook. Several input lines also start in empty space beside a label (GAT endpoint terms, label-route drawing). Close the head and start each line at its label.
9. [E] **Labels collide or are cut off**: edge strengths are crossed by their own arcs; "x=0" overlaps "No available 1—2 route"; "Square each, then average" is wider than its box; "Sender 0 old row" and "Worked quadratic" run outside their drawings. Fix and recheck every control value.

## Diagram and illustration gaps

1. [Material] Graph attention on the graph itself (1728–2000) — currently one text column per edge: score, maximum, shifted, mass, share. Proposed: the three papers with arrows into paper 1, thickness showing .04, .11 and .84, and the returned row at paper 1.
2. [Material] GCN, GraphSAGE and GAT compared (§3–4) — currently never in one picture. Proposed: the same receiver and neighbours three times: degree-based weights, a separate own branch plus a mean, and learned weights.
3. [Material] Oversmoothing (§7) — currently bars for three nodes. Proposed: one graph at rounds 0, 1, 2 and 8, node fill showing the value on one fixed scale, with the colours growing alike.

## Minor findings

1. "retained", "supplied", "declared" and "fixture" appear often in learner text (50, 46, 41 and 22 times).
2. The 34-member network is drawn several times in full; the saved-model labs need only the selected member's neighbours.
3. Select options such as "Original degree / 33" are clipped at all three widths.
4. Wide KaTeX displays scroll inside their own box (known shared follow-up).

## Verified clean

- Recomputed: GCN outputs, row sums and both bias placements; gradient step and overshoot; channel map; GAT and GATv2 shares; sampling statistics; leaf sensitivity; practice answers 1, 10 and 12.
- Links and downloads resolve; `find-jsx-comma-text.mjs` prints nothing; no console errors; no undefined, NaN or Infinity; no page overflow at 768 or 1280 with a real 32 px font; no drawing label below 12 px.

Limits: the label check covers opening states only; the sweep to slider ends timed out on this page. The last few §9 application drawings were judged from source.

Evidence: session scratchpad, `review/dl2831/mp/`. No images are kept in this folder.

## Corrections

Reading-flow rework, 2026-12-05. The prose order and the three-paper example were kept. All drawings and labs are new, in `src/learn/components/lesson-labs/message-passing-reading-flow/`. The page now has 78 drawings, 55 of them labs (it had 525 drawings).

Material findings:
1. **Sideways scrolling (fixed).** Every drawing is laid out for the reading column. No drawing or table scrolls at 390, 768 or 1280 with a 32 px font. The "scroll within the drawing" notes are gone.
2. **Repeated drawings (fixed).** Each lab has its own question, drawing and state. The page-wide providers are gone, so no control changes another section's figure.
3. **Control distance (fixed).** Controls sit directly under the drawing they change. The largest gap from a control to the drawing, readout or table it changes is 828 px at 390 (screen 844), 644 at 768 (1024) and 644 at 1280 (900), with a 32 px font.
4. **Practice leaks (fixed).** All thirteen tasks are new, with new situations and numbers. `practice-answers.py` in this folder recomputes every answer. The page text before the practice section and the states of all labs were searched for the answers. A few answers appear in labs as unrelated numbers (for example 0.976 as a plain share); no lab can be set to a practice situation.
5. **Maths as typed source (fixed).** Symbols and formulas are typeset; program names stay in code type. No raw `_`, `^` or braces are left outside program names.
6. **Page overflow at 390 (fixed).** It is 0 at every width checked.
7. **Internal drawing numbers (fixed).** None are left.
8. **Arrowheads (fixed).** Heads are closed triangles, and lines start at the mark or label they belong to.
9. **Label collisions (fixed).** All labs were swept at 390, 768 and 1280 with a 32 px font, about 9,000 states: each choice with each slider, the slider corners, the buttons and the first select. No label overlaps another label, a line, a fill or the edge of its drawing, and none is below 12 px. At 768 and 1280, long sliders were checked at 25 evenly spaced positions, at 390 at up to 61.

Diagram gaps:
1. **Graph attention on the graph:** a lab with the three papers, arrows as thick as their shares (0.04, 0.11, 0.84) and the new row of the receiver.
2. **GCN, GraphSAGE and GAT compared:** one figure updates paper 1 in the three ways, after GAT has been taught.
3. **Oversmoothing:** the three papers after rounds 0, 1, 2 and 8, coloured on one fixed scale.

Minor findings:
1. "Retained", "supplied", "declared" and "fixture" are gone from the page (the GRU's retain gate keeps its name). The same words were removed from comments and docstrings of the programs; a syntax-tree comparison confirms that only strings and comments changed. The copies in `docs/teaching/drafts/` match. `data-provenance.md` is rewritten for learners.
2. The 34-member network is drawn once. The saved-model labs draw only the selected member's friends.
3. Select options are no longer cut off.
4. Long display equations are split or shortened, so none scrolls.

Not changed or not checked: PyG is not installed, so the three programs that need it were not run; the versions on the page belong to the earlier run. `graph-propagation-limits.py` and `message-passing-operators.py` ran here after the comment changes. The old `MessagePassing*.jsx` files in `lesson-labs/` are no longer used by the lesson; they were left in place because three of them are still read by `scripts/*message-passing*`.

## Closure

Closure review, round 1, 2026-12-05. Reviewer: independent; did not write the fixes.
Verdict: **not accepted. Two material defects remain** (listed below). Everything else is closed.

Build checked: `dist-review138` on http://localhost:4794, build started 2026-12-05 08:20:48. Every topic source in the ledger proposal is older; the newest is the topic file at 02:11:45. The 35 raw-byte SHA-256 hashes in `ledger-row-proposal.json` match the working copy.

### Remaining material defects

1. **Practice 8 answer can be read from a lab.** In "How much context must one seed read?" (`SampleTreeLab`, `MessageLimits.jsx`), set Layers 3, steps 6, 5 and 2, repeats allowed. The drawing prints "1 + 6 + 30 + 60 reads" and the readout "97 reads". These are the levels and total of practice 8's second part ("1, 6, 30 and 60: 97 in total"). Fix: give practice 8 numbers the lab cannot reach. For example, let every node have 9 neighbors (levels 1, 9, 45, 90; total 145), and recompute the solution.
2. **The "Programs and data" table splits file names mid-word** at 390, 768 and 1280 with a 32 px font: "me|ssa|ge-|pas|sin|g-", "graph-aggregatio|n-", "operators.p|y", "recorded-probabilitie|s.json", "graph_libra|ry_". The file names in the first column cannot be read. Fix: allow breaks only at the `<wbr>` points and hyphens in that column (no `overflow-wrap: anywhere`), or switch the table to its card layout when a name would have to split. Then recheck at all three widths.

### Minor (do not block)

- §6: "logits … introduced in the split diagram in section 5". No diagram in §5 shows logits; the term is introduced in the classifier-loss paragraph of §5. Change the pointer.
- The old practice "Interpret the real study" explained that fitting 10 of 10 while scoring 8 of 18 is not generalization, and that a weak score alone does not prove a bug. That explanation is now missing. Add one sentence after the loss lab.
- §9: "The new sampler first builds …" uses a revision word. Write "Our sampler". The download name `recorded-probabilities.json` contains "recorded". It is used in its plain sense, but renaming it would be cleaner.
- `calculated-inputs.json` is described as "the results of the twelve fits and their settings", which does not match its name. Pick one.
- §3 now has two consecutive sentences that both point ahead to §7 ("In §7, we will introduce …" and "In §7 we use these two coordinate systems …"). Merge them.
- Cutoff lab: the label "inputs up to here" stays midway between t₀ and t₁ whichever time is chosen; only the thick tick moves. Move the label with the tick.

### What was checked

- **Prose against `HEAD`.** I compared every sentence of the committed topic file with the new file (`lost.txt`: 1,009 old sentences with under 60 % word overlap, read in full). What was dropped is mostly descriptions of retired controls, D-numbered view notes, duplicated caveats and old practice text. The checks below still hold: the GAT empty-sender and tie caveats, GCNConv bias placement, the SAGE/GATv2 library mappings, LSTM padding, cache validity, temporal leakage, oversquashing and underreaching and whitening's kept subspace. No link or reference was lost (all `href`s in the old file are still present). The two exceptions are the minors above.
- **Arithmetic recomputed:** GCN rows and row sums, P/S similarity, bias gap, gradient step and receiver-1 overshoot (0.021, 0.063 → 0.445), pooling, GRU blend, GAT scores and shares and output (3.646, −0.730), GATv2 reversal (0.881/0.119), softplus objective (0.4402, −0.5073), eigenpairs, the limit 1.505, the polynomial filter 2.099, Chebyshev coefficients, (I+R)x, the tree coefficient 0.1021, residual fixed point, the size/variation table, ridge 0.999/0.996, gated route 2.003, sampled block 4.25 and loss 0.01416, the 276 bound, pair-mean variance 35/12, batch outputs, typed messages, the program and traffic rules, label-propagation hand check 4/9, and GIN 2.106/0.585. Saved-model lab outputs match `recorded-probabilities.json` (seed 11 GCN member 2: 0.999983; member 13: 0.828).
- **All 13 practices** recomputed, with every hint and solution read. They are correct.
- **Leak check:** every answer number of every practice was searched in the body text before §10, all drawing labels, all lab text in about 3,000 swept states, the programs and `data-provenance.md`. Only practice 8 leaks; the other hits are unrelated quantities (for example 0.269 as a share and 4.5 as a mean). No program computes a practice answer.
- **Labs at 390 / 32 px:** all 55 labs, with every option of each choice group and every step of each slider (at most 81 positions; 17 for the saved-model labs). Select lists were sampled at every fifth option plus the last; for the saved models and label spreading, each sampled member was combined with both slider ends. Buttons were pressed up to 6 times. Checked: label overlap, labels outside the drawing, lines through labels, labels under 12 px, and NaN/undefined. Result: **0 issues**. The smallest drawing label at 390 / 32 px is 14.8 px.
- **Control distance** (largest gap from a control to what it changes): 828 at 390, 644 at 768, 644 at 1280, all with a 32 px font. All are within the rule.
- **Overflow and scrolling:** page overflow is 0 on direct load at 390, 768 and 1280 with a 32 px font, and at 1280 with a 16 px font. No drawing or table scrolls sideways. There were no console errors. Rendered text contains no raw TeX, `_`, `^` or KaTeX damage; "undefined" appears only in explained prose. `find-jsx-comma-text.mjs` prints nothing. Braces balance in `message-reader.css`, `lesson-flow.css`, `neural-lesson-elements.css` and `neural-lesson-neutral.css`.
- **By eye:** every drawing and lab at 390 / 32 px and 1280 / 32 px, plus a 1280 / 16 px pass (GAT lab, sample tree, files table, saved-edge lab). Arrowheads are closed. The three diagram gaps are closed: GAT on the graph, the three-layer comparison and the oversmoothing colors.
- **Programs:** I did not run the PyG programs. All five edited `.py` files are logic-identical to `HEAD` under an AST comparison with string constants masked; `graph_library_bridge.py` is unchanged. The served copies are byte-identical to the copies in `docs/teaching/drafts/`. The page shows no program output.

**Coverage limits:** I did not sweep slider × slider combinations. The 768 / 1280 sweeps were static plus visual, not state sweeps. Saved-model member lists were sampled.

Evidence: scratchpad `closure/mp1/`. Contents: `sweep.cjs`, `sweep390.log` / `.json`, `text390.txt`, `leak.py`, `lost.txt`, `astdiff.py`, and the screenshot sheets `s390_32_*`, `s1280_32_*`, `v390_32_*`, `n16_*`.

## Corrections (closure round 1)

Small fix, 2026-12-05. Build `dist-fix-dl29` on port 7086, Edge with a 32 px default font.

Blocking items:
1. **Practice 8 (fixed).** New numbers: one prediction reads 12 neighbors, each reads 7, each of those reads 3 (levels 1, 12, 84, 252; 349 in total); with 9 neighbors and no repeats the levels are 1, 9, 63, 189 (262 in total). `practice-answers.py` is updated and passes. Leak check: `sampleTree` was run for every control combination (layers 1–3, every step 0–8, repeats allowed or not), and the built lab was swept in the browser through the same 1,638 states. No state shows either total or either list of levels, and the first level can never be 9 or 12 (slider maximum 8). Some states contain 63 or 84 in other positions or as totals (for example "1 + 3 + 9 + 63"); these are not the practice's levels. The text before §10 contains none of 349, 262 or the two level lists. The first candidate (9 neighbors with 4 and 3) was rejected because the lab printed "36 + 108" and "48 + 144" as its last two levels.
2. **File names in "Programs and data" (fixed).** `.reader-article .lesson-ending a` (shared Reader CSS) set `overflow-wrap: anywhere` on the links. `message-reader.css` now sets `overflow-wrap: normal` on the file links in the first column (table and card layouts), so names break only at hyphens and `<wbr>` points. When a name cannot fit, the existing scrollWidth check switches to cards. Measured line by line: at 390 the table is shown as cards, at 768 and 1280 as a table; every break is after a hyphen or at a `<wbr>`. Page overflow is 0 at all three widths, and screenshots were checked.

Minors:
- After the loss lab: "Every GCN fit gets all 10 fitting members right but only 8 of the 18 assessment members. Learning the known answers is not generalization, and a weak assessment score alone does not prove a bug in the code." (All three GCN seeds: fit 10, assessment 8 in `calculated-inputs.json`.)
- §6 now says logits were "introduced with the classifier loss in §5".
- §3: the two pointers to §7 are merged into one sentence.
- §9: "Our sampler first builds …".
- `calculated-inputs.json` is now described as what the complete program calculated: the member split, and the settings, losses and scores of the twelve fits.
- Cutoff lab: "inputs up to here" now sits above the chosen tick (checked at t₀ and t₁, 390 and 1280).

Not changed: `recorded-probabilities.json` keeps its name. PyG was not installed or run; no program changed. At 390 a few snake_case code names elsewhere on the page (for example `pair_sample_statistics`, `graph_library_bridge.py` in a code header) still wrap inside a word; they were not part of this round.

## Coordinator follow-up (2026-12-05)

Checked the round 1 corrections. Practice 8's new levels follow from its rule: 1, 12, 12 × 7 = 84 and 84 × 3 = 252, 349 in total; with 9 neighbours, 1, 9, 63 and 189, 262 in total. The sampling lab's sliders stop at 8, so its first level cannot be 9 or 12, and the fixer swept all 1,638 of its states. The file-name column breaks only after hyphens and at `<wbr>` points; the fixer looked at it at 390, 768 and 1280 with a 32 px default font. The shared rule `.reader-article .lesson-ending a { overflow-wrap: anywhere }` is a shared follow-up.
