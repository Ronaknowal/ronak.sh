# RNNs, LSTMs & GRUs — skill-conformance review

Reviewed: 2026-12-03, source as of commit 3f426dcd plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed (all unmodified since 2026-10-05):
- `src/learn/data/topics/rnns-lstms-grus.jsx` (10-05 04:36);
- `src/learn/components/lesson-labs/` `RecurrentDrawings.jsx` (10-05 04:57), `RecurrentFlowLabs.jsx` (10-05 04:32), `RecurrentLabs.jsx` (10-05 04:32), `RecurrentIntuitionFigures.jsx` (10-05 04:24), `LessonFlow.jsx` (10-03), `useLessonViewport.js` (09-28), `NeuralLessonElements.jsx` (09-24), `LessonElements.jsx` (11-27 15:35), `Code.jsx` (10-22), `recurrent-flow.css`, `recurrent-intuition.css`, `recurrent-labs.css` (10-05), `lesson-flow.css` (10-22), `lessons.css` (11-27 17:51); `src/learn/data/recurrent-models.js` (09-24);
- `public/learn-assets/rnns-lstms-grus/` (09-24; `recurrent-cells.py` 10-05, `data-provenance.md` 09-26).

Build checked: `dist-review11` on http://localhost:4798, `index.html` dated 2026-11-28 13:04. Every source above is older, so the rendered page is the current source and was judged as rendered.

Ledger: revision 5, content and implementation complete 2026-10-05; record `docs/teaching/deep-learning-beginner/rnns-lstms-grus/reading-flow-revision.md` (ends with "Shared production integration closure") and `reading-flow-review.md`. `scope.json`: "current-but-pre-skill-update". **No unfinished plan or redesign.** The revision record's "Current next action" paragraph (parent integration pending, "Position 15 may be assessed next") is stale against its own closure section; the review record keeps pending draft-checkpoint lines.

Classification: **targeted fixes, not a reading-flow rework.** The state/unroll anatomy, affine wiring, scalar circuit, shared-weight credit, LSTM retain/write/read, gate generator, GRU blend and candidate, classifier, boundary, directions, stack, cost, Jacobian, peephole and projection drawings all come before their walk-throughs and use the module vocabulary. The defects are pervasive practice leaks (almost every task is a reachable lab state or a body paragraph), process words and internal file names, tables scrolling at 390, labels crossed by wires, "left/right" wording for stacking panels, and lead-in sentences that end in a colon with the promised equation missing.

Programme reruns (Python 3.12.8, NumPy 2.4.4, scikit-learn 1.7.2, torch 2.6.0+cu124; nothing installed; the page names Python 3.12.14, NumPy 2.3.5, PyTorch 2.14.0+cpu, scikit-learn 1.9.1). All run here:
- `recurrent-cells.py`: final hidden (−0.093299, −0.142901, 0.234891), final cell (−0.170366, −0.273955, 0.549917), loss 0.682833 — exactly the prose values. The page's "run-recurrent-cells.txt" block shows only the command; no stdout is displayed.
- Packing/bidirectional snippet (§7): its `# torch.Size(...)` / `# True` comments are hand-written expected output, but a real run prints exactly `torch.Size([3, 5, 2])`, `torch.Size([2, 3, 3])`, `torch.Size([3, 6])`, `True`, so they reproduce byte for byte.
- `recurrent-mechanics.py`: `mechanics-results.json` differs from the published file in 5 floats (max 5.6e-17).
- `pen-sequence-learning.py` (35 s): `calculated-inputs.json` differs **only in the four version strings**; all counts (152, 262; 268/267/274, 273/276/271, 279/276/275; reversal 22, 42/39/37; swap 262/239/259) and cross-entropies reproduce.
- No re-serialised output is presented as stdout.

Recomputed with Python -B (all correct): affine (.59, −.02) → (.529896, −.019997); states .396930/.176297/.644468, loss .059329; the credit table and totals (.141234, .081979, .377661), updated parameters and loss .042839; retention table (incl. 2.21, 68.97, 692.80), f = .993092 / logit 4.968; LSTM .330677; GRU .5; reset [3.9, 6.5] vs [1.1, 8.4]; parameter counts 1,152/3,456/4,608 (+330) and projection 2,432 (+130); Jacobian [[.169441, .318697], [.458119, .746494]] and the two-step .703254/.557253; peephole .881/.119; 2(1−tanh²5) = .000363; practices 1 (.733564), 2 (−.18135), 3 (.7), 4 (.99555). Script `scratchpad/review/dl1215/recompute.py`.

Evidence: `scratchpad/review/dl1215/rnn/` (`cap/` screenshots and `report-*.json` at 1280/390/768 with a real 32 px default font; `minfont.txt` — no label below 12 px at 390; `labelcheck-*.txt`, `ctrl-*.out`, `def-1280-recurrent-*.png`), reruns in `scratchpad/review/dl1215/run/rnn/`. `find-jsx-comma-text.mjs`: clean.

## Material findings

1. [D] **Practice answers are reachable lab states or body text.**
   - Practice 1 (x₂ = 0.2): the forward lab's "Input 2" slider (−1…1, step .01) shows the changed states and final value .733564.
   - Practice 2 (c_old −0.6, f .8, i .25, g .4, o .5): the retain lab (old value −2…2, f), write lab (f, i, g) and readout lab (cell −2…2, o) reach every term; §3 also says "Changing this factor cannot change this step's stored cell".
   - Practice 3 (GRU old .8, z .9, candidate −.2): the blend lab (z, candidate; old .8 fixed) prints 0.7; §4 "Resetting the candidate's dependence on history is therefore not the same as clearing the entire carried state".
   - Practice 4 (80% after 50 steps): the retention lab's "Fraction surviving at horizon" and "Horizon" sliders reach .8 and 50 and display f ≈ .99555.
   - Practice 5 (rows A,B → B,A): the ownership lab's default state is "old batch: A, B · new batch: B, A"; §6 says "Reordering batch rows requires reordering states with their owners" and "After correcting an earlier observation, recompute the affected suffix".
   - Practice 6 (right padding): §7 "valid outputs before the padding are unaffected… A backward recurrence encounters right padding before it reaches valid observations"; the padding lab covers it.
   - Practice 7 (detach or reset): §6 "Detaching preserves the forward outputs exactly, but the later loss's gradients… become zero" and the in-body changed-code task's solution.
   - Practice 8 (early recognition, new writers): §5 "these results evaluate completed-trace classification" and "Treat those intermediate readouts as a mechanism illustration, not validated early-recognition probabilities".
   - Fix: move practice inputs outside lab ranges or into a different structure (e.g. practice 1 with a two-coordinate state using the affine figure's matrices; practice 2 with a peephole or coupled gate; practice 3 asking for the z that yields a given state; practice 4 with a time-varying forget factor), set the ownership lab's default to a three-session reorder unrelated to practice 5 or rewrite practice 5 around session retirement and slot reuse, and rewrite practices 6–8 around changed situations (left padding with a backward layer; a loss that must use context two chunks back; a claim about a different population such as left-handed writers).
2. [B] **Revision and process words attached to programs, runs, data and outputs.** "The recorded run used Python 3.12.14…"; "With the stated seed and recorded PyTorch snapshot"; "Our retained extract takes the first 60 specimens…"; "The retained calculation agrees with automatic differentiation"; "All nine runs remain visible in the retained results"; "the first two retained specimens"; "agree exactly in the retained calculation"; "the retained mechanics program"; "The supplied manual trace follows the native convention"; "The original hand circuit below"; lab controls "Recorded architecture", "Recorded seed". Linked `data-provenance.md`: title "Pen trajectory data and author calculations", "The historical content-first boundary below describes…", and a pointer to an internal `docs/teaching/RECURRENT-IMPLEMENTATION…` record. Fix: "Results with Python 3.12, PyTorch 2.14", "Our extract", "Automatic differentiation agrees", "All nine runs are in calculated-inputs.json", "Architecture", "Seed"; rewrite the provenance file without authoring history.
3. [E] **Internal example file names shown.** Code blocks titled `rnns-lstms-grus-example-01.txt` and `rnns-lstms-grus-example-02.py` (also in the file index). Fix: `run-pen-experiment.txt`, `pack-bidirectional.py`.
4. [E] **Tables scroll sideways at 390 px.** Eight tables (360–500 px in a 350 px column): pen statistics, output arrangements, three-step states, credit contributions, retention, results, boundary operations, direction reads. Fix: card layout below 40 em or fewer columns.
5. [E] **Lines and labels collide in core circuits.** In the scalar three-step circuit "sum 0.178158 before tanh" overlaps the next row's "old state × 0.6", and "sum 0.42 before tanh" the second row's (`scalar-circuit-label-collision-1280-32px.png`); the sum labels sit far from their Σ+b nodes. In both GRU reset drawings the crossing wires run through "b₁ = 0.5", "b₂ = −0.5" and weight label "3" (`gru-reset-wires-through-labels-1280-32px.png`); strokes also cross "σ gate vector" (GRU candidate) and "written −0.1" (LSTM write). Fix: give each row's sum label a lane beside its Σ+b node, put the bias labels beside (not on) the vertical wires, and offset the crossing-weight labels.
6. [E] **"Left/Right" wording for panels that stack.** The GRU reset walkthrough ("Left: reset scales the sources… Right: the unscaled sources…") and the coupled-gate contrast ("Left: independent i = .2… Right: coupled i = 1 − f…") describe `flow-columns-2` panels that stack in the narrow column. Fix: name the panels by their titles ("reset before mixing", "reset after mixing"; "independent write", "coupled write").
7. [B] **Lead-in sentences end in a colon whose equation was removed.** "Before looking at the learned gates, consider one coordinate:" is followed directly by "Here fₜ controls retention, iₜ…, gₜ…, oₜ…", using four symbols whose equation appears only later; likewise "Define its update gate zₜ as the fraction of old state retained:", "For the PyTorch variant used in the program:", "computes four affine transforms of the current input and previous hidden state:" and "The formula expresses the shared scaling:" each point at nothing. Fix: restore the one-coordinate cell equation (c = f c_old + i g, h = o tanh c) and the GRU blend equation at those colons, or rewrite the sentences as bridges to the figures that follow.

## Diagram and illustration gaps

None material: the recurrent state, unroll, gates, cells, boundaries, padding, directions, stacks and cost are all drawn as objects before their walk-throughs.

## Minor findings

1. Reset buttons in the pen-representation and retention labs sit 869–901 px below their drawings at 390 (sliders are within a screen).
2. Six controls change only a readout/table (input-position picker, learning rate, write position, matrix-entry picker).
3. Accessible names with run-ons ("Gradient (3,4) has norm5").
4. Two links point to versioned "docs/2.14" PyTorch pages; prefer the stable docs.
5. KaTeX displays scroll sideways at 390 (known shared follow-up).
6. Stale "Current next action" paragraph in `reading-flow-revision.md`.

## Verified clean

- All programs run locally and reproduce the page's numbers; the snippet's expected-output comments reproduce exactly.
- Recomputed values listed above.
- At 390 with a 32 px font every drawing label is ≥ 12 px; no page overflow at any width; no console errors; no raw TeX or literal undefined/null/NaN/Infinity.
- Pen, measured, boundary, padding and ownership labs load and keep controls within a screen of their drawing at 1280.
- Colour roles follow the DL vocabulary; no green/olive.
- `find-jsx-comma-text.mjs`: clean.

## Corrections

Fixer pass, 2026-12-03. Targeted fixes; the reading order, drawings and labs are kept. Files changed: `src/learn/data/topics/rnns-lstms-grus.jsx`, `src/learn/components/lesson-labs/` `RecurrentDrawings.jsx`, `RecurrentFlowLabs.jsx`, `RecurrentLabs.jsx`, `recurrent-flow.css`, `recurrent-labs.css`, `recurrent-intuition.css`; `public/learn-assets/rnns-lstms-grus/data-provenance.md` (rewritten) and `recurrent-mechanics.py` (docstring only). New check: `practice-leak-check.py` in this folder.

1. **Practice leaks — fixed.** All eight practices have new setups the labs cannot reach and new solutions (recomputed with Python -B, `scratchpad/fix-dl14/run/practice.py`):
   - 1: second step of the two-coordinate RNN from the affine figure (input (−0.5, 0.3); state ≈ (−0.103688, −0.186750); zeroing Wₕ's (1,2) entry gives ≈ −0.101710). No lab computes a two-coordinate recurrence.
   - 2: peephole forget gate f = σ(0.5 + 1.5c_old) for c_old = ±0.6 (f ≈ 0.401312 / 0.802184, h ≈ −0.069932 / 0.261809). The retain lab's 0.02 grid and the readout lab's 0.01 grid do not print these values.
   - 3: GRU with old state −0.3 (the blend lab fixes old at 0.8): new state 0.24 or 0 (cancellation, not erasure), z = 0.2 for state 0.1.
   - 4: two-phase forget factor (0.995 for 20 steps, then f₂ for 30, 65% kept): f₂ ≈ 0.989043, logit ≈ 4.5027. A first choice (60%) gave f₂ ≈ 0.986407, which the retention lab reaches at some fraction/horizon pair to 6 decimals; the leak check caught it and the numbers were changed.
   - 5: three sessions with retirement and row reuse (P, Q, R → R, S, P); the ownership lab shows only two streams.
   - 6: left padding with a bidirectional layer (body and padding lab cover right padding only).
   - 7: detach-and-carry with chunks of 4, loss at 11 depending on input 2; smallest chunk length 11.
   - 8: binomial interval for 279/300 (≈ 90.1–95.9%) and an evaluation design for a different population (children, another tablet).
   `practice-leak-check.py` enumerates every slider step of the retain, write, readout and retention labs against the distinctive answers: 0 matches (`scratchpad/fix-dl14/leakcheck.out`). Each answer string occurs once in the topic source (practice only).
2. **Process words — fixed.** "recorded run", "recorded PyTorch snapshot", "retained extract/calculation/results/specimens/mechanics program", "supplied manual trace", "original hand circuit/calculation", "fixture", "Recorded architecture/seed", "original top digit", "The retained data could not load" are rewritten ("The results below come from Python 3.12.14 …", "Our extract", "Automatic differentiation gives the same gradient", "All nine runs are in calculated-inputs.json", "Architecture", "Seed", "unedited"). LSTM/GRU "retained" as a subject term became "kept" in drawings, controls and prose. `data-provenance.md` is rewritten without authoring history, internal record paths or "author" wording. `recurrent-mechanics.py`'s docstring drops "author"; an AST diff confirms only the docstring changed, and a scratch rerun reproduces `mechanics-results.json` (same 5 floats differ by ≤ 5.6e-17 as in the review), so the published JSON is kept.
3. **Internal example file names — fixed.** The two code blocks are `run-pen-experiment.txt` and `pack-bidirectional.py`.
4. **Tables scrolling at 390 — fixed.** All topic and lab tables use a new `RecurrentTable` (in `RecurrentLabs.jsx`) that wraps first and becomes one labelled card per row when it would overflow. `NeuralTable` is no longer used; `formatNeural` is still imported, so `neural-lesson-elements.css` (`.neural-equation` overflow) stays loaded.
5. **Label collisions — fixed.** Scalar circuit: each row's "sum …" now sits directly under its Σ+b node with the bias label, and "state hₖ" beside its state box; no label lies in the next row's "old state × 0.6" lane. GRU reset: the crossing wires are replaced by the same amber matrix grid the affine figure uses (columns under their source coordinates, rows labelled row 1 / row 2, a separate + b column), so no wire crosses a weight or bias label; the walkthrough names rows instead of wires. GRU candidate: the reset vector moved off the input wire and the "after affine" label off the ⊙→⊕ wire. LSTM write: kept/written labels moved clear of their wires (values printed to 3 decimals). Jacobian ".318697" and truncation "p = .5" labels moved off their wires. Pen trajectory: arrows stop at the point circles and the axes sit outside the data range, so numbers are no longer crossed. All drawing labels get a dark halo.
6. **"Left/Right" wording — fixed.** The GRU reset walkthrough names the panels by their titles ("reset before mixing", "reset after mixing + hidden bias"); the coupled-gate panels now have visible titles ("Independent write", "Coupled write") and the prose uses them.
7. **Lead-ins ending in a colon — fixed.** The one-coordinate cell equation now follows "consider one coordinate of the cell update:" and precedes the definitions of fₜ, iₜ, gₜ, oₜ (the later duplicate display is removed). The GRU update-gate, PyTorch-variant, four-affine-transform, clipping-formula and A B C D sentences are rewritten as bridges. The packing sentence now precedes the padding lab, and the example sentence precedes its code.

Programmes: the packing snippet's hand-written `# torch.Size(...)`/`# True` comments are removed and replaced by a separate output block (`pack-bidirectional-output.txt`) from a real run under Python 3.12.8 and PyTorch 2.6.0, stated in the prose (`scratchpad/fix-dl14/run/pack-bidirectional.out`, byte-identical lines). `pen-sequence-learning.py` was rerun in scratch: only the four version strings differ from `calculated-inputs.json`, and the prose now states that rerun. `recurrent-cells.py` was rerun: final hidden, cell and loss match the prose; the prose now names the file's seed 7 and the run environment.

Lab lead sentences: each lab now has a question in the prose directly before it (pen representation, forward, retention, measured, pen edit, boundary, padding, clipping, GRU reset). Reset buttons sit directly under the controls (minor 1: the pen-representation buttons now sit directly under the trajectory drawing).

Minor findings: 1 fixed (above). 2 partly: the matrix-entry picker now changes the drawing (the grid shows the edited entry) and the pen-state lab marks the inspected position with a dotted line; the input-position picker selects which slider is active, and learning rate still changes only the readout (it answers the update question). 3 fixed (accessible names formatted). 4 fixed (stable PyTorch docs). 5 open: shared KaTeX overflow, outside this topic's files. 6 open: `reading-flow-revision.md` is a historical record outside the allowed files.

Verification (build `dist-fix-dl14`, port 7071, Edge profile with a 32 px default font): see `scratchpad/fix-dl14/rnn/` and the results appended below.

Results on the final build (evidence in `scratchpad/fix-dl14/rnn/`, screenshots in `scratchpad/fix-dl14/shots/`):
- Label/stroke/fill check (`labelcheck-fill`, every lab state the sweep reaches) at 390 and 1280: 0 issues on the page and in all 13 labs (the review had 31 at 1280). Closure checks on `.flow-lab`: arrowtext "no stroke-through-text hits", boxedge "no text crossing box edges", wordbreak "no broken words" (after rewording two hyphenated readout compounds).
- Smallest drawing label at 390 and 768 with a 32 px default font: 13.0–13.4 px; no label below 12 px in any drawing.
- Figure-local control distance (`ctrldiffg`, change each control and diff each drawing): 38 controls, 0 more than one screen from the drawing they change at 390 and 1280. 4 controls change no drawing: the input-position and matrix-entry pickers (they choose which slider is active), learning rate (readout only) and the default-state reset button.
- Rendered text at 390 and 1280 (details opened): no raw TeX or `^`, no literal undefined/null/NaN/Infinity, no process words, no "Left:/Right:", no `example-NN` names, no console errors, no page overflow, no clipped text (`textclip`), every `<select>` fits its selected option. Remaining underscores are inside code (`pack_padded_sequence`, `h_n`); "run-on" hits are KaTeX's duplicated accessible text. KaTeX displays and code blocks still scroll internally (shared follow-up); no table scrolls.
- `node scripts/find-jsx-comma-text.mjs` on the changed .jsx files: clean. No control bytes in edited files.

## Closure

2026-12-04, round 1, independent closure reviewer. Build `dist-review104` (port 4794, started 22:17:44 on 2026-12-03; every topic source is older). Edge with a real 32 px default font.

**Verdict: not accepted. Three material defects remain.**

### Material

1. **Practice 6 solution states something false.** It ends "Packing with the true lengths removes the padded updates from both directions", but the task pads on the left. `pack_padded_sequence` keeps the first `length` positions, so it would keep the padding and drop the valid observations. A real run on a left-padded length-2 row kept `[99.0, 99.0]`, the padding value (`run/leftpack.py`). Fix: say that the valid observations must first be moved to the front (right padding), then packed with the true lengths.
2. **Controls a screen or more from something they change** (vertical gap to the nearest edge; limits 844 / 1024 / 900 px at 390 / 768 / 1280):

   | Lab: control | Changed part | 390 | 768 | 1280 |
   | --- | --- | --- | --- | --- |
   | GRU reset: coordinate 1 | "reset before mixing" panel | 758 (ok) | 1280 | 1385 |
   | GRU reset: coordinate 2 | same panel | 899 | 1421 | 1526 |
   | GRU reset: reset button | same panel | 997 | 1519 | 1624 |
   | GRU mixing: entry value | same panel | 894 | 1416 | 1522 |
   | Measured runs: architecture / seed | parameter and clipping sentence under the table | 3021 / 2884 | 2026 | 1973 |
   | Padding: valid positions / reset button | loss-denominator sentence under the table | 3288 / 2974 | 1904 / 1666 | 1851 / 1613 |
   | Padding: valid positions | states table | 905 | ok | ok |
   | Boundary: slider / reset button | second table | 1877 / 1780 | 1366 / 1270 | 1263 / 1167 |
   | Pen edit: specimen / x / y | probability table | 1231 / 1090 / 948 | ok | ok |
   | Pen state: model | second table | 1503 | 1084 | 1030 |
   | Pen state: hidden feature | second table | 1361 | ok | ok |

   The Corrections' "0 more than one screen" counted drawings only and, for the two-panel GRU labs, not the farther panel. Fix: put the controls between the two GRU panels (or keep the panels side by side); move the measured and padding sentences above their tables; place controls next to the table they change, or split the lab. Do not delete useful content.
3. **Pen trajectory arrows fail for specimen pendigits.tes:2 with no dragging.** The bowed 1→2 arrow is cut off by the top of the drawing (7→8 after Reverse). After "Swap points 3 and 4", the 2→3 arrow also runs under point 7 (`shots/penundragged-0.png`, `bow.out`). Fix: choose a bow side and size that stay inside the drawing and clear every other point; check all 3 specimens × {none, reverse, swap, both}.

### Minor

- Seven labs have a lead sentence but no question before them: credit, LSTM retain, write, readout, write-retention, pen-state, ownership.
- Corrections say the matrix-entry picker now changes the drawing. It does not; nothing marks the selected entry. Correct the record or highlight the cell.
- In the ownership lab, "Boundary after position" changes nothing in the default state.
- Dragging a pen point close to another can hide an arrow behind a point or overlap two numbers.
- Jacobian figure: ".318697" sits just above the h0 box and can read as belonging to it.
- Coordinator item: the stale "Current next action" paragraph in `reading-flow-revision.md`.

### Closed

- **Finding 1 (leaks):** all 8 practices recomputed; every number is correct. No 6-decimal answer or practice setup appears in the body, drawing labels, 390 px lab-state text, programmes, result files or provenance note. A separate full-grid enumeration of the retain, write, readout, blend and retention labs gave 0 hits. Four-decimal matches are unrelated scalar-circuit values. No programme computes an answer.
- **Finding 2 (process words):** clean; remaining hits have plain meanings. `recurrent-mechanics.py` differs from HEAD only in its docstring (AST). Its rerun differs from the published JSON in 5 gradient entries by at most 5.6e-17. That is round-off, and nothing on the page claims byte identity, so keeping the JSON is acceptable.
- **Findings 3, 4, 6, 7:** closed. No table scrolls, and no token splits mid-word in a table cell. The cell equation precedes its symbols.
- **Finding 5 (labels):** closed except for the pen arrows above. The GRU reset grid matches the equations (3.9, 6.5 and 1.1, 8.4).
- **Programmes rerun:** the packing output is identical under Python 3.12.8 and PyTorch 2.6.0, which the prose names. `pen-sequence-learning.py` differs only in four version strings. `recurrent-cells.py` (seed 7) matches the prose.
- **Regressions:** on direct load, no page overflow or console errors at 390, 768 or 1280. JSX, control-byte and TeX scans are clean. Smallest drawing label 13.4 px. Equations and code blocks still scroll (shared follow-up).
- **Ledger:** 19 of 19 raw-byte SHA-256 values match.

### Coverage

At 390 px each slider was taken through every step with the others at default, plus a quarter-point grid over all choices. At 1280 the grid ran on every lab; at 768 on every lab except pen edit. The only label findings were in the pen-edit lab. The sweep records each distinct message once, so undragged pen states were checked separately; that is how material 3 was found.

Evidence: `scratchpad/closure/dl14/` (`ctrl-*.json`, `sweep-*`, `undragged.out`, `leak_*`, `tables.out`, `page-*.out`, `run/`).

## Corrections (closure round 2)

2026-12-04. Evidence: `scratchpad/fix-dl14/` (`run/`, `tools/r2-*`, `shots/`).

1. **Practice 6 — fixed.** The solution now says packing a left-padded row as it stands keeps the padding and drops the observations, so the valid observations must be moved to the front before packing. `run/leftpad.py` (PyTorch 2.6.0): packing as is keeps `[99.0, 99.0]`; moved to the front and packed, outputs and final states equal the sequence run alone. The same run confirms the rest of the solution (forward outputs and the backward final state change with the padding; backward outputs at 3 and 4 do not).
2. **Control distance — fixed.** With the closure reviewer's `ctrl.cjs` and the single gap rule, 0 of 68 controls are a screen or more from anything they change in their lab. Largest gaps: 798 of 844 px at 390, 630 of 1024 px at 768, 509 of 900 px at 1280.
   - GRU labs: controls and readout sit between the two panels when stacked, and under both when side by side.
   - Measured and padding labs: the sentence that sat under each table is now above the controls.
   - Pen edit: the buttons come first, two button labels and the readout are shorter; the sentence about specimen and model changes moved to the paragraph after the lab.
   - Pen state and boundary labs: each second table became its own small lab with its own controls (`recurrent-pen-gates`, `recurrent-boundary-detail`). No table or control was removed. The dotted position marker in the hidden-value plot was removed, because the position control now belongs to the gate table.
3. **Pen arrows — fixed.** `traceArrow` in `recurrent-models.js` picks the flattest curve that stays inside the plot and clears every other point. All 3 specimens × none, reverse, swap and both orders of the two: 0 problems (`run/arrows.mjs`); the reviewer's undragged check also reports 0 issues in its 12 states.

Minors:
- All seven named labs now have a question before them.
- The selected matrix or bias entry has a white outline. The first Corrections section was wrong to say the picker already changed the drawing.
- Ownership: the slider now changes the saved-state labels ("A after 2"), and the text says why correctly owned states give the same final result at every split.
- ".318697" moved beside its own arrow, away from h0.
- **Still open:** dragging a pen point onto or next to another can still overlap their numbers or put an arrowhead on a point. Both points are drawn at their true coordinates.
- **Not changed:** the stale paragraph in `reading-flow-revision.md` (coordinator item).

Final check on the last build, 32 px default font:
- Reviewer's `sweep.cjs` in grid mode: every lab at 390 and 1280; nine labs at 768. Pen edit at 768 timed out and was not completed there. The only label findings are dragged-pen-point overlaps, plus one line break at the hyphen in "eight-position" at 390.
- `page.cjs` at 390, 768 and 1280: no console errors, no page overflow, no table scrolling. Equations and code blocks still scroll (shared follow-up).
- `practice-leak-check.py`: 0 matches. `find-jsx-comma-text.mjs`: clean.

## Closure recheck (round 2)

2026-12-04, independent closure reviewer. Build `dist-review113` (port 4797, started 12:56:24; the newest topic source is 12:07:46). Edge with a real 32 px default font at 390, 768 and 1280.

**Verdict: not accepted. One small regression remains; all three round-1 material items are closed.**

### Blocking

1. **The text points to a note that has moved.** The paragraph before the padding lab (topic line 330) says "the note under the table also counts valid loss targets". Round 2 moved that note above the controls, so nothing is under the table. Fix: "the note under the drawing also counts valid loss targets". A source check of this sentence is enough to close it.

### Closed

- **Practice 6:** the solution is correct. I ran `leftpad.py` again (PyTorch 2.6.0): packing the left-padded row as it stands keeps `[99.0, 99.0]`. With the valid observations moved to the front, outputs and final states equal the sequence run alone. The other claims in the solution also hold.
- **Control distance:** 68 controls at each width. No drawing, readout or table in a control's own lab is a screen or more away.
- **Pen arrows:** all 3 specimens with none, reverse, swap and both. The label check finds 0 issues in 12 states, and all 12 screenshots are clear. `arrows.mjs` reports 0 problems, including both orders of reverse and swap.
- **Round-1 minors:** the questions before the labs, the selected-entry outline, the ownership labels and the ownership explanation are in place. The label check finds no issue at the Jacobian figure.
- **Regressions:** page overflow is 0, no table scrolls and there are no console errors. Label checks at the default state find nothing. `find-jsx-comma-text.mjs` is clean.
- **Practice leaks:** `practice-leak-check.py` reports 0, and a rendered-text search for the distinctive answers finds none.
- **Ledger:** 19 of 19 hashes match. They will need updating after the fix above.

### Minor

- Selecting pen point 1 or 2 at 390 also renames the "Point n y" slider, 883 and 875 px away (844 is one screen). The drawing itself responds at once.
- "Recurrent model" in the pen-state lab also changes the readout and probabilities in the pen-edit lab above it, several screens away. This was already so before these rounds.
- Known and still open: dragging one pen point onto another can overlap their numbers. The stale paragraph in `reading-flow-revision.md` is a coordinator item.

Evidence: `scratchpad/closure/r113/rnn/` (`gap-*`, `page-*`, `undragged.out`, `pen-all.png`, `labs-*.png`) and `scratchpad/closure/r113/run/`.

## Coordinator follow-up (2026-12-04)

The one blocking item in the round-2 recheck is fixed: the padding lab's introduction now says "the note under the drawing". Checked in the source and in the built bundle (dist-review116). The stale "Current next action" paragraph in `docs/teaching/deep-learning-beginner/rnns-lstms-grus/reading-flow-revision.md` now points to this record. Open minors: dragging one pen point onto another can overlap their numbers; the pen-state lab's model selector also changes the pen-edit lab above it.
