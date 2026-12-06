# Boltzmann Machines & Restricted Boltzmann Machines (RBM) — skill-conformance review

Reviewed: 2026-12-04, source as of commit eca8a984 plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed: `src/learn/data/topics/boltzmann-machines-restricted-boltzmann-machines-rbm.jsx`; `src/learn/components/lesson-labs/RbmFlowLabs.jsx`, `RbmDigitLabs.jsx`, `RbmStructureFigures.jsx`, `RbmElements.jsx`, `rbm-labs.css`; `public/learn-code/boltzmann-machines-restricted-boltzmann-machines-rbm/`. Line numbers without a file name refer to the topic file.

Build checked: `dist-review134` on http://localhost:4798 (started 2026-12-04 21:42), plus captures and measurements of the same sources from `dist-review128`.

Classification: **targeted fix.** The order, the explanations and most drawings work. No redesign is needed.

## Programme reruns

`bernoulli_rbm_bridge.py` and `rbm-study.py` both run (Python 3.12, nothing installed). Every quoted NLL, completion MSE and fitted probability reproduces.

## Material findings

1. [D] **Practice answers are in a lab or in a shown programme.** Give these tasks new numbers, and keep them outside lab ranges:
   - 3 (463): the hand-draw lab opens on exactly this case. Start 10, uniforms 0.8, 0.3, 0.6, and the readout says the output is 10 (`RbmFlowLabs.jsx`, `RbmHandDrawLab`).
   - 2 (447): moving "Data fraction in state 11" to 0 prints all five gradients. `rbm-study.py` also computes them (`observation10_gradients`).
   - 1 (431): the a₁ slider at 0.7 gives these probabilities to two decimals. `rbm-study.py` computes them exactly (`bias_edit_probability`).
   - 6 (511): the layer-size sliders reach 20 and 12 and print both counts, and the readout says "Choose the smaller layer".
   - 7 (527): lines 231, 247 and 391 state all three repairs.
   - Library task (415): the lab readout says "A bias increment ln 2 doubles hidden on/off odds".
   Remove the practice cases from `investigation_checks` in `rbm-study.py` and from `calculated-inputs.json`.
2. [B] **A sentence is cut in half by a lab** (307–313). "For each hidden state, its log weight given the observed values is" is followed by a new question, the digit lab, and only then the equation. The learner also meets the lab before the rule it uses. Put the equation straight after its sentence, then the lab. Lines 133 and 191 also end in a colon and then start a new question.
3. [E] **Raw TeX in headings and a table caption**: `CD-\(k\): start near a data example` (205, 219) and `3. Exact sampling without \(Z\) in the transition` (463).
4. [E] **Lines cross layer names** in the RBM / deep belief network / deep Boltzmann machine drawings (`RbmFamilyFigure`). "hidden layer 1" and "visible variables" sit on the wires. Put the names beside the rows.
5. [E] **Cut or covered labels.** "eight possible joint configurations" loses both ends in every three-switch drawing, at every width. "completed epoch" runs past the chart edge. "weight 0.08125" and the rows below it touch the σ boxes. "64 visible binary variables" is covered by the pixel grid.
6. [E] **Probability bars shrink to about 30 px** at 390 px with a 32 px font (`.rbm-probability-row`), so 0.1 and 0.2 can hardly be told apart. The fixed rem columns take the width. Put the label and number above the bar at narrow widths.
7. [C] **Controls too far from what they change** (gap over one screen).
   - Digit labs: the three labs share one selected pixel, so a cell click also changes readouts and tables up to 4,245 px away at 1280 and 7,656 px at 390. Give each lab its own state, and keep the long table out of the shared state.
   - 1280: hidden bias 924, joint state to inspect 994.
   - 390: J 944, W₁ 1,030, W₂ 1,172, hidden bias 1,641, fixed visible pair 915, parameter value 1,143, joint state 1,292, data fraction 979, sampled transitions 1,022, minibatch B 1,407.
   Moving the long captions out from between drawing and control fixes most of these.
8. [B] **Process words reach the learner.** `data-provenance.md` (linked at 255) says "author learning review", "phase-two inputs" and "formal independent review … deferred", and its words run together ("Prepared13September2026"). `rbm-study.py` opens with "author evidence". Line 561 says "without claiming a full viewing". Labels say "Retained fitted model", "EXACT, seed 11" and "Mulberry32". "pixel18’s" needs a space.

## Diagram and illustration gaps

1. [Material] Where the two statistics of contrastive divergence come from (§5, before line 207) — currently prose, an equation and probability bars. Proposed: one chain drawn left to right, data v → h → v′ → h′, with the positive statistic bracketed at the data end, the negative statistic at the far end, and their difference going to one weight. Draw the persistent version below it, starting from the kept particle.

## Minor findings

1. Table captions repeat the section heading ("9. Diagnose failures by the quantity that failed").
2. In the hidden-sum drawing the cyan parent circle is empty; write the visible pair inside.
3. Counts follow the browser's locale grouping (`toLocaleString()`), so the same number can look different from the prose.
4. Thirteen tables scroll sideways at 390 px; only the replay table does so at 1280 and 768.

## Verified clean

- Recomputed or rerun: the three-switch table, gradients 0.3 and 0.1, update to −0.656902, transition table, 0.809375 against 0.831036, model A and B comparison, 5/7, all nine fits and the baseline.
- Links resolve; `find-jsx-comma-text.mjs` prints nothing; no undefined, null or NaN; no console error; no page overflow at 390, 768 or 1280 with a real 32 px font; no label below 12 px; no clipped select option.
- The smallest model, its graph, one traced draw and the real digit model are all drawn before they are used.

Evidence: session scratchpad, `review/dl3133/bm/` and `review/dl2831/bm/`. No images are kept in this folder.

## Corrections

Fixed 2026-12-05.

1. **Practice answers.** Practices 1 to 7 and the library task have new tasks and recomputed answers. Practices 1 to 4 use three visible switches, which no lab has. Practice 6 asks for a size limit, not a count. Practice 7 has three code bugs. `investigation_checks` is gone from `rbm-study.py` and its results are gone from `calculated-inputs.json`; the file is the output of a full rerun (Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2) and every other value agrees within 1e-13. The hand-draw lab opens on another case. `practice-leak-check.mjs` recomputes the answers and sweeps the labs. The few equal numbers it lists come from two-switch models at unrelated slider positions.
2. **Cut sentence.** The completion equations follow their sentences, and the digit labs come after them. The two sentences that ended in a colon are complete.
3. **Raw TeX.** Removed from headings and captions. Table captions no longer repeat the section heading.
4. **Layer names** stand beside their rows.
5. **Cut or covered labels.** All five are fixed. The label check finds no cut, crossed or covered drawing label at 390, 768 and 1280 with a 32 px font, at default states and at both slider ends.
6. **Probability bars** take the full column below 30 em, with the label and number above.
7. **Controls.** Every digit lab has its own image, pixels and selection. Long captions moved to the prose and readouts are short. The long pixel table belongs to no lab and shows 8 of its 32 rows first.
8. **Process words.** `data-provenance.md` is rewritten. Programme docstrings, labels and the references paragraph are cleaned.

**Diagram gap.** The contrastive divergence chain is drawn at the start of its section. The persistent version is drawn with the same layout at the start of the PCD section, where the kept particle is introduced, not directly below the first drawing.

**Minor findings.** The visible pair is written in the hidden-sum drawing. Counts use one number format. Tables become labelled cards in narrow columns, so none scrolls sideways.

Not changed: `docs/teaching/drafts/.../lesson.md` still embeds the old programme text, so the historical script `check-rbm-native.py` will report a difference. `verify-rbm-reading-flow-source.mjs` also pins the old programme hashes.

## Closure

Closed 2026-12-05 by an independent reviewer. Round 1. Verdict: **ACCEPT**, with minor items listed below that do not block.

Build checked: `dist-review137` on http://localhost:4797 (build started 02:07:49). Every topic source, programme and data file was changed at or before 02:06:29, so all are older than the build.

### Findings

- **Material 1, practice answers:** closed. I recomputed every answer with exact fractions:
  - practice 1: 2/35, 9/35, then 1/12 and 3/16, a 0.729 ratio;
  - practice 2: 2/7, −18/35, 13/35, −22/35 and 1/35;
  - practice 3: 011 and 010;
  - practice 4: 0.8 and 0.75;
  - practice 5: 2.913 against 2.303;
  - practice 6: 38 units (45.8 min) and 32 units, with 11.45 min for 36;
  - the library task: 0.08576, 0.34413, 0.11343 and 0.45668.
  The bugs in practice 7 and their effects are correct.

  I swept every lab state at 390, 768 and 1280 and ran `practice-leak-check.mjs`. Its matches are single numbers in unrelated two-switch states. No lab state shows a full answer set. Practice 4 can be turned into a two-switch model (W = 1.6 gives 0.798), but that conversion is the reasoning the task asks for. The D slider prints 2^38, which is only a count, not the answer to practice 6. `investigation_checks` is gone from `rbm-study.py`.
- **Material 2 to 8:** all closed.
  - The equations follow their sentences.
  - No raw TeX remains.
  - Layer names stand beside their rows.
  - The five labels are clear. Label checks at every swept state found no cut, crossed or covered label. The smallest label is 15 px.
  - Bars stack below 30 em.
  - Process words are gone from the page, `data-provenance.md` and the docstrings.
  - Control distance, measured after each change with the control re-measured, is under one screen for every control at all three widths. The largest gaps are 960 at 390, 691 at 1280 and 691 at 768. The 960 at 390 is the sample gallery's model select, measured to the farthest tile it repaints. The gallery is a single drawing whose nearest edge is next to the control.
  - Each digit lab has its own state. Changing one lab changed nothing in any other lab.
- **Diagram gap:** closed. The CD chain and the PCD drawing are correct: 1×0.9 against 1×0.75 gives 0.15. In PCD, kept particle 00, then h = 1, then v′ = 01 gives 0×0.75 = 0, and 0.9 − 0 = 0.9. The dashed hand-over arrow is clear. I looked at both drawings at 390/32, 768/32 and 1280/16.
- **Minor 1 to 4:** closed. No table scrolls sideways. Tables become cards in narrow columns. Only KaTeX displays and code blocks scroll, which is the known shared follow-up.

### Reruns and hashes

- `rbm-study.py` reruns here (Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2). Its JSON output is identical to the stored `calculated-inputs.json`, with a largest difference of 0.
- `bernoulli_rbm_bridge.py` (scikit-learn 1.7.2) prints the shown output byte for byte.
- All quoted numbers match the results file: NLLs, MSEs, 2,112 against 2,028, the finite-difference error of 1.97e-11, −0.656902, 0.809375 against 0.831036, and the transition table.
- All 25 `content.files` SHA-256 hashes in `ledger-row-proposal.json` match the raw bytes. `rbm-labs.css` has balanced braces (135 and 135).
- `find-jsx-comma-text.mjs` printed nothing. No line-break run-ons. No console errors. No page overflow at any width. Selected options are not clipped. The page is styled at 1280 with a 16 px font.

### Minor items (do not block)

1. At 390/32 the hidden-enumeration count `18,446,744,073,709,551,616` breaks inside a digit group. The words "fit/development/assessment" also split mid-word because of `overflow-wrap: anywhere`. Allow breaks only after commas (`<wbr>`), or use `white-space: nowrap` on each group.
2. Digit labs: the selection outline (#eee) cannot be seen on a white pixel, as with pixel 18 in the opening state of the value lab. Use an amber or two-tone outline.
3. The persistence lab opens with minibatch B starting at 00, where CD and PCD start alike. Its point only shows after B is changed. Open on B = 11.
4. Practice 3 asks "Did you need the normalizer?", which section 5 already answers. The solution to practice 8 says "source-group split", but this split is not by source group.
5. At 390/32, the Model A vector `[4.54 × 10⁻⁵, 4.54 × 10⁻⁵]` overhangs the lab by about 4 px. It is not clipped and the page does not overflow.

Evidence: session scratchpad `closure/rbm1/` (sweeps `out-*-32.json`, gaps `gaps*.log`, captures `s390-32`, `s768-32`, `s1280-16`, rerun `run/`).
