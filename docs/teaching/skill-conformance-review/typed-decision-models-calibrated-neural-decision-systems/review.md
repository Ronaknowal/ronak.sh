# Typed Decision Models & Calibrated Neural Decision Systems — skill-conformance review

Reviewed: 2026-12-07, source as of commit 472a8301 (no working-tree changes to this topic). Reviewer: independent.
Verdict: material improvements

Source identity: `src/learn/data/topics/typed-decision-models-calibrated-neural-decision-systems.jsx` is **generated** by `scripts/render-typed-decision-lesson.mjs` from `docs/teaching/llm-architecture-training/typed-decision-models-calibrated-neural-decision-systems/lesson.md` (manuscript sha256 `ae436e7b…` matches the generator's pin). Fixes to learner text belong in the manuscript and a re-render; figures/labs are hand-written in `src/learn/components/lesson-labs/TypedDecision{Shared,Foundations,Probability,Study,Native}.jsx` plus `typed-decision-flow.css`.

Rendered on http://localhost:4797 (dist-review185) with a real 32 px default font (Edge profile, computed html 32px confirmed) at 1280×900, 390×844 and 768×1024, plus 1280 at 16 px. Data-loaded figures were waited for (`Loading recorded observations…` gone) before every measurement. Scratch evidence: `scratchpad/review/b185/td/` (cap, textscan-*.json, ctrl-390/768.json, sweep). `node scripts/find-jsx-comma-text.mjs` on the topic and the five lab files: clean. CSS braces balanced (76/76). No console errors at any width.

## Material findings

1. [A] D26 `TypedDecisionStudy.jsx:9,111-124` vs lesson §14 (manuscript lines 737-743) — the body says "The matrix in the drawing has actions as rows and possible outcomes as columns … action-cost rows (0,4,10), (3,0,2), (8,2,0) … expected costs are 2.2, 2.0 and 5.4 … the second action has lower expected cost". The drawing directly above uses a different matrix `[[0,3,8],[2,0,5],[12,4,0]]` with **rows = true outcomes, columns = actions**, its caption says "action risk sums down a column", and it shows risks A 1.8, B 2.2, C 6.3, choosing action A. Every number, the orientation and the conclusion disagree. `decision_math.py` (`cost_example`) uses the body's matrix. Evidence: `d26-cost-matrix-1280.png`. Fix: make D26/D27 use the body's actions×outcomes matrix (and orientation), or rewrite §14 around the drawn matrix; the slider must edit one entry of that same matrix.
2. [D] Practice leaks through labs:
   - P3 (`(0,0,4)` with mask `(T,T,F)`): D04 (`TypedDecisionFoundations.jsx:65,70`) hard-codes exactly these logits and mask, shows the answer bars `0.5, 0.5, 0`, and its "Omit candidate padding mask" checkbox shows the requested failure. Full leak at the default state. Fix: change P3's numbers (e.g. `(1, 3, 5)` with a 3-of-4 mask) or D04's fixture.
   - P5 (`(1002,1001,1000)` at T=2): D07 has no temperature control, but A=1, B=0.5 and any shift gives scaled-logit row `(0,−0.5,−1)` and its exact probabilities — the whole numerical answer. Fix: use a P5 row the 0.25-step sliders cannot reach after scaling (e.g. `(1003.7, 1001, 999.2)` at T=3).
   - P10: its numeric test (truth `(1−10⁻⁶,10⁻⁶)`, report `0.5×10⁻⁶`, weights 0.5/0.75, float64) is D19's default state and is worked in §10 body text; `decision_math.py` also computes and stores the answer (`clipped_rare_class_reward_gain`, both weights). Fix: change P10 to a different floor/rare mass and remove the stored values from the displayed programme's output.
   - P16: D36's select "candidate description changes" prints the answer ("the loader rejects mismatched candidate schema"), §18 states it, and the displayed `replay_artifact.py loader_checks()` implements exactly the requested test (changed description, changed temperature, unchanged load). Fix: ask about a dependency the lab/programme does not cover (e.g. changed tie rule or vocabulary file) and keep loader-checks as the tool, not the answer.
   - P6 (minor part): D09's readout "Ordinal index mean = 1 at every spread setting" at spread 0.5 is distribution `a` exactly; only the (0,2,10) rubric part needs transfer.
3. [D] Shown/downloadable programmes that compute or store practice answers: `decision_math.py` (P10 values, written to `results/math-results.json`, which ships in the bundle); `replay_artifact.py loader-checks` (P16). List these in the corrections and remove or move them out of learner downloads.
4. [C/E] Control distance (measured at 390/32 px after operating each control, to every changed element including tables and readouts; `control-distance-390.json`): 80 of 89 figure controls exceed the 844 px viewport. Worst: D36 dependency select 5,048 px to the dependency drawing; D33 intervention select 3,678 px; D30 question select 3,565 px; D06 key slider 2,827 px; D14 sliders 2,455–2,616 px; D16 σ slider 2,215 px. At 768 most remain >1,000 px (max 4,592). Every lab puts all controls after very tall stacks of matrices, bars, tables and captions. Fix: place each control directly under the element it changes (split D07, D14, D17, D23, D24, D25, D30, D33, D35, D36 into the visual + its own control), move long tables after the controls or into a separate static figure.
5. [E] Wide drawings at large text (`typed-decision-flow.css`): `.typed-plot svg {width:31.875rem; max-width:none}`, `.typed-simplex {width:24rem; max-width:none}`, `.typed-table table {min-width:28rem}`, inline `width: 45rem / 35.625rem / 32rem / 26rem / 24rem` on SVGs, and `Tensor` grids `width: 32rem`. With a 32 px font these exceed the 760 px reading column **at 1280**: 61 sideways scrollers at 1280, 65 at 768, 75 at 390 (every plot 1030>760, simplex 778>760, every table 906>760, D18 recipe 1450>760, D36 graph 1150>760). The D27 simplex's "B = 1" label sits at the scroller edge at 1280. Fix: viewBox-scaled SVGs with `width:100%` and a px/em cap that fits 11 em, recomposed layouts for narrow columns; drop rem min-widths on tables (let cells wrap).
6. [E] Page-level horizontal overflow of 48 px at 390 (32 px), originating in D21 (cohort figure: removed-records table/figcaption chain, `ovfhunt`); the D28 120-cell routing grid also runs past the figure's right edge at 390 (`d28-routing-grid-390.png`, sweep `outside-root:SPAN`).
7. [E] Raw notation in learner prose: formulas are written as code/plain text with `_` and `^` — `h_k`, `q_i`, `k_j`, `-sum p_k log p_k`, `d log(p_k) / d z_j = 1[k=j] - p_j`, `dL/dz_j = p_j - t_j`, `S(q,y)=log q_y`, `-sum_k(q_k - 1[y=k])²`, `F_q(j)`, `J_sigma(theta)=E[R(softmax(u))]`, `L'(beta)=mean_i(E_{p_beta}[z_i]-z_i,true)` (§13, includes `{…}`), `p=(1-10^-6,10^-6)` (§10, P10). Fix: render as KaTeX inline math.
8. [E] Literal `undefined` in cells/readouts: D25 "Scaled test bin counts" shows `undefined undefined` for every empty bin (all five predictors, both bin counts); D07 table cells read `undefined` in the "All invalid" state (`TypedDecisionShared.jsx fmt` returns 'undefined' for null). Fix: "—" with a caption note "empty bin: no confidence/accuracy".
9. [E] Mid-token splits at 390 (`textscan-390.json`, `overflow-wrap:anywhere` on `.typed-flow code`, `.typed-bars span`, `.typed-hash`): intent IDs `card_delivery_estimat|e`, `card_payment_not_r|ecognised` (D30, D33 bar labels, ×8), inline code `.venv\Scripts\Activa|te.ps1` (§5), `J_sigma(theta)=E[R(s|oftmax(u))]` (§9), `softmax(z/T_externa|l)` (§16 table), `L'(beta)=mean_i(E_{p|_beta}…` (§13), `torch.nn.functional.|cross_entropy` (§7); practice code `p=|(0.5,0.3,0.2)`, `t=|(0.2,0.6,0.2)`, `p-t=|(0.3,-0.3,0)` (P7), `p=|(0.2,0.5,0.3)` (P8), `a=|(0.25,0.5,0.25)` (P6); 20 SHA-256 hashes in D17/D36 split mid-string (acceptable only for hashes). Fix: `overflow-wrap:normal` for labels and inline code; break code only at operators; allow hash breaking explicitly.
10. [E] Select options clipped inside their box at 390 (avail 310 px): D12 "Recorded target case" (`Observed hard target` 331, `Supplied soft target` 315); D32 "Warm call workload" (both options); D33 "Recorded schema intervention" (4 options, e.g. `test:444/rename-ids`); D35 "Prespecified intervention" (16 of 24 options, up to 460 px, e.g. `21: test:1117/eight-candidates`); D36 "Inspect dependency change" (`candidate description changes` 484 px). Number fields: none in this lesson.
11. [B] Process/revision words reaching learners (textscan, all widths): **recorded** (D06, D12 caption "Recorded seed-211 fixture", D17 "not another recorded run", D22 caption, D25 "Recorded optimum", D29/D30/D31/D33/D35 select labels "Recorded seed/predictor/question type/schema intervention", D34 "Recorded answer", §15 "recorded paired row resamples", §16 "recorded timings", §18 "recorded saved replay"); **supplied** (§1 "this supplied set", §7, §10 "supplied soft targets", D11 checkbox "Use supplied soft target", D12 option, D35 "absent from the supplied set", §17 "supplied English meanings", P6, P7); **inspected/inspection** (§2 "Laya's inspected open implementation", §6 "API field names need inspection", §10 "In the inspected Laya 0.4.0 notebook", D14 legend "inspected report", §21 table); **retained/retains** (§5 "retained results", §9, §12, §16, §17, D34); **fixture(s)** (D12 caption, §7 "one-step fixtures", P7, P15 "in this fixture", §22, typed_decision.py docstring); **witness(es)** (D16 caption and select "Noise witness", D19 caption "rare-event witness", decision_math.py variable); **receipt** (D21 loading caption "Actual preparation receipt", D30 caption "The receipt stores raw rows"); **historical** (§18 "as historical evidence"); **original** (§18 "the original Windows checkout's relative paths", "Keep the original results"). Bundle README (`public/learn/examples/typed-decision-systems/README.md`): "The recorded study is already complete", "The recorded run used task-local installed packages", "retained in `results/`", "Prepared data is supplied", "Historical artifacts contain relative paths from the original Windows checkout … provenance records", "The original budget", "the originally planned run". Fix: describe the subject ("the saved run", "the candidate set", "the Laya 0.4.0 notebook"), not the evidence history.

## Diagram and illustration gaps

1. Probability → action (§1, D01) — currently a sentence "Next decision: handle automatically, defer, or ask for clarification." The opening promises to separate selected meaning from automated action, but the action stage is not drawn. Proposed: extend D01 with an action column (handle / defer / ask) fed by the same A/B/C bars through a labelled cost/threshold node, so evidence → candidate set → report → action are four drawn stages matching the four-object table.
2. Native Laya architecture (§16, D30/D31) — currently text arrows and generic tensor strips ("Contextual backbone → head Transformer layer 1 → head Transformer layer 2" as a sentence in a rail). Proposed: a block drawing of ModernBERT-large (width 1024) → question-type embedding add → two head layers → marker gather (K rows) → shared scorer → raw logits, branching to native bucket T/clamp/rounding and to the external T postprocessor, with the scratch model's D05 shapes alongside for comparison.

## Minor findings

1. D02 tensor note reads "width shows 1 coordinates" (grammar); "6 of 32 rows drawn" on the scalar scorer is fine.
2. D23 "Inspect first error" does nothing at the default state (row 0 already is the first error); D35 "Scratch seed" does nothing at the default intervention 16 (Hindi: all seeds reject). Default these labs to states where the control acts.
3. D17 estimator select and table show code identifiers (`leave_one_out`, `self_mean_std`) instead of learner names.
4. Text concatenations: §15 "seed17's", "seeds29/43"; bundle README "Torch2.14.0", "All540", "the24", "three400-update", "is842,609,210bytes", "revision7b928d8", "CC BY4.0", "Apache2.0", "reached87/120", "only5/120".
5. D18 label "backpropagate both branches" is drawn partly outside the SVG viewBox (y=474 of 475) at every width.
6. P8 and P9 restate body derivations (§8 Cauchy–Schwarz, §9 `(1−1/G)`) with new numbers; acceptable transfer but close to the body.

## Verified clean

- Recomputed (Python -B): §14 2.2/2.0/5.4; §15 threshold 0.60833, costs 3.25/3.14583/7.75; §13 Laya NLL drop 0.20567; P5, P6 (3.5, 2), P7, P9 (−5/3,−2/3,7/3; −2.5,−1,3.5; 2/3), P13 (log 3), P14 (1.6, 2.4, 1.5), P15 (5.25, 5, 5.5), P18 (1.5 → 3 vs 2.5).
- No console errors; no NaN/Infinity in any lab state across the 390 sweep; JSX comma-text scan clean; CSS braces balanced; 1280/16 px tables, plots and labs are styled.
- Coverage: all eight blueprint outcomes are taught; scratch and library (laya.Agent) routes both explained; all 18 practices have hints and solutions.

## Corrections

Fixer pass, 2026-12-07. The generator reproduced the topic file byte for byte before any change, so learner text was edited in `lesson.md`, the pin in `scripts/render-typed-decision-lesson.mjs` was updated and the topic was regenerated (`lesson.jsx` in this folder and `src/learn/data/topics/…jsx` are identical). Figures and labs were changed in `TypedDecision{Shared,Foundations,Probability,Study,Native}.jsx` and `typed-decision-flow.css` (used only by this topic).

### Material findings

1. **D26 vs §14.** D26 and D27 now use the §14 matrix with actions as rows and outcomes as columns: `(0,4,10)`, `(3,0,2)`, `(8,2,0)`. With p = (0.6, 0.3, 0.1) the drawing shows 2.2, 2.0 and 5.4 and selects action B. The slider edits C(action A, outcome C), which is 10 by default. The caption and the "Sum each row" arrow match the orientation. D27 regions use the same matrix (transposed into the row-outcome form that `costRegions` expects), and the perfect-review bar at cost 1 is the cheapest action, as the text says.
2. **Practice leaks.**
   - P3 is now a four-slot row, logits (1, 2, 1, 6) with mask (T, T, T, F). Answers: (0.21194, 0.57612, 0.21194, 0); unmasked gives (0.00653, 0.01775, 0.00653, 0.96919) with leftover 0.03081. D04 (3 slots, [0, 0, 4]) and D07 (3 slots) cannot show this.
   - P5 is now (1003.7, 1001, 999.2) at T = 3. That gives the shifted row (0, −0.9, −1.5) and p = (0.61361, 0.24948, 0.13691). A grid search over D07's full 0.25-step A/B range, with and without the C mask and allowing any permutation, cannot reach it (`practice-leak-check.mjs`).
   - P6 now uses four levels: a = (¼, ¼, ¼, ¼) and b = (0, ½, ½, 0) with rubric (0, 2, 5, 12). Both expected indices are 1.5, and the expected values are 4.75 and 3.5. D09 has only three levels.
   - P10 now uses coefficient 0.6, truth (1 − 2×10⁻⁵, 2×10⁻⁵) and report (1 − 0.5×10⁻⁵, 0.5×10⁻⁵). The float64 gain is 1.49998×10⁻⁵ and the unclipped log change is −1.27×10⁻⁵. D19 fixes the truth at 10⁻⁶ with coefficients 0.5/0.75, and §10 keeps its own 10⁻⁶ example. `decision_math.py` no longer stores reward gains (see 3).
   - P16 now asks about a teammate who edits the policy tie rule and recomputes the payload fingerprint inside the same file. The answer is that `load_artifact` accepts the edit: only exact ties can change, and detecting the edit needs an externally held fingerprint or signature. `loader_checks()` does not test this, D36 does not show it and §18 does not state it. The D36 description text is no longer a practice answer.
   - P2 (found by a full leak pass): D02's "add fourth candidate" toggle showed the old 32 × 3 → 32 × 4 answer. P2 now counts head parameters for a width-768, five-class head with bias: 3,845 → 4,614, so 769 are added and the shared scorer adds none.
   - P6 minor part: handled by the four-level rewrite.
   - The other practices were checked against every lab's fixed values and control ranges, and none can be reproduced. P13's equal-logit case is 3-class (log 3), while D24's null is 6-class (log 6).
3. **Programmes storing answers.** `decision_math.py` keeps its assertion that the clipped floor admits a better-than-truth report. It now records that as a check name and no longer writes `clipped_rare_class_reward_gain`. It was rerun offline here (Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0 CPU). Every other stored number is bit-identical to the previous `results/math-results.json`. The README and `execution-summary.json` (new hash plus `math_results_environment`) state the environment, and the zip was rebuilt with only README.md, decision_math.py, results/math-results.json and execution-summary.json replaced. All other entries were verified byte-equal to the served files. `replay_artifact.py loader_checks()` is unchanged: P16 no longer asks what it tests, and the file is a hashed dependency of the bundled artifacts, so editing it would break the `saved` replay.
4. **Control distance.** Every lab was reordered so each control sits directly under the element it changes, with readouts and tables after the controls. Long HTML stacks that the measure counts element by element were replaced by single drawings:
   - bar charts (`Bars`) are now one SVG each;
   - matrices that do not fit the column are drawn as one SVG that wraps columns into line groups;
   - the D07, D17, D25, D29 and D33 value tables are drawn tables;
   - D06's key weights are a bar strip;
   - D14's three curves are three panels in one SVG.

   The D35 and D36 long tables are static bounded scroll regions; the show-all buttons are gone. Final measurements are listed under "Final checks" below.
5. **Wide drawings.** All rem `width`/`min-width`/`max-width: none` rules were removed. SVGs use `width: 100%` with em caps, and plot and drawing text was resized so labels stay ≥ 12 CSS px at 390/32. Tables wrap and turn into labelled inline cards in narrow containers (thresholds by column count, in em). `Tensor` strips are `min(100%, n × .55em)`.
6. **Page overflow at 390 / D28 grid.** The D21 tables now wrap or become cards, and the D28 grid uses `minmax(0, 1fr)` cells without a rem min-height.
7. **Raw notation.** All formulas written as code are now KaTeX inline or display math. That covers §2, §4–§10, §13–§16 and the practices, including the new display equations for J<sub>σ</sub>(θ) and L′(β). Lab readouts typeset p<sub>max</sub>, α<sub>j</sub>v<sub>j</sub> and similar.
8. **Literal `undefined`.** `fmt(null)` now prints "—". The D25 caption explains the dash, the D07 all-invalid row shows "—", and the D28 selective risk reads "undefined (no cheap actions)", which is the subject wording from §15.
9. **Mid-token splits.**
   - `overflow-wrap: anywhere` was removed from code, bar labels and lab text; it remains only on SHA-256 hashes.
   - Long IDs get `<wbr>` after `_`, `/` and `:` (`Breakable`).
   - The long inline code (`torch.nn.functional.cross_entropy`, `.venv\Scripts\Activate.ps1`) was rephrased or moved into a code block, and the practice vectors are math.
10. **Clipped selects.** The labels are shorter: D12 hard/soft target; D19 "0.5 (default)" / "0.75 (notebook)"; D25 "5 bins" / "10 bins"; D32 "batch 1" / "batch 4"; D36 "nothing changed" / "a description" / "an action cost". D33 is now a wrapping button group with short labels ("308 · paraphrase"), and D35 is a slider whose readout shows the index and the intervention.
11. **Process words.** recorded, supplied, inspected/inspection, retained, fixture(s), witness, receipt, historical and original (in the process sense) were removed from the manuscript, captions, labels, readouts, loading messages and the bundle README. Dataset uses of "original" became "official" or "source", and the run-together numbers in the README were fixed. Left unchanged on purpose: identifiers and strings inside hashed programme files (`typed_decision.py` `fixture_data` and its docstring, `replay_artifact.py` `'soft supplied'`, `train_decision.py`). Their SHA-256 values are pinned in `results/scratch/protocol.json` and the bundled artifacts, so editing them would make `package`/`saved` reject the bundle. They are not run here with the pinned Torch 2.14.

### Diagram gaps

1. **D01** is now a four-stage drawing: evidence → candidate set → probability bars → "compare expected costs" → handle now / defer / ask customer, noting that the choice comes from the §14 costs.
2. **D30** is now a block drawing: encoded request → ModernBERT-large width 1,024 → question-type embedding → two head layers → K-marker gather (K × 1,024) → shared scorer. Each block names the scratch model's counterpart. The drawing then forks into the native bucket T (clamp, 4-dp rounding → Agent output) and the external T (full precision → our evaluation). K and both temperatures follow the question select.

### Minor findings

1. The Tensor note now reads "all N coordinates drawn" or "32 of N coordinates drawn".
2. D23 has a "Next error" button that always moves. D35 defaults to intervention 21 (eight candidates), where the seed select changes the drawing.
3. D17 estimator names are learner names (leave-one-out, self mean ÷ SD, …).
4. Concatenations fixed: "seed 17 model's", "seeds 29 and 43", and the README numbers ("Torch 2.14.0", "All 540", "the 24", "three 400-update", "842,609,210 bytes", "revision 7b928d8", "CC BY 4.0", "Apache 2.0", "87/120", "5/120").
5. D18 was redrawn as a narrow two-column graph (440 × 650). Every label is inside the viewBox.
6. P8 and P9 kept: they transfer the derivations to new numbers, and the review accepted this.

### Removed on purpose

- D33's separate "original/changed" bar pair: both probability sets are now in the single aligned drawing.
- D28's two-arrow count pair became one sentence with the same four counts.
- D17's "replicates" column moved into the table caption; it is the same value in every row.
- The §20 note about the research record was removed (it pointed to an internal record).

### Final checks (dist-fix-llm24 on port 7146, Edge with a 32 px default font)

- **Control distance** (every control operated, gap to every element it changes): the maximum is 839 px at 390 (viewport 844), 822 px at 768 (1,024) and 822 px at 1280 (900). There are 89 controls and no page errors.
- **Overflow and text:** page overflow is 0 at 390, 768 and 1280. The text-rect clip check finds nothing outside the hidden header rows of card tables, which are kept for screen readers.
- **Selects and splits:** no select option text is clipped at any width. The only mid-word splits left are in SHA-256 hashes (deliberate).
- **Process words:** the scan finds only subject uses in learner text ("projection", "reviewer"). Other hits are inside the hashed programmes (see 11).
- **Labels:** the label/stroke/fill checker reports 0 issues at 390 and at 1280. The smallest drawing label at 390 is 17.6 px.
- **Other checks:**
  - `node scripts/find-jsx-comma-text.mjs` passes on all changed .jsx files.
  - `practice-leak-check.mjs` in this folder passes.
  - The generator reproduces the topic file from the pinned manuscript.
- **Evidence:** `fix-results.json`, plus `shot-D01-390.png`, `shot-D26-390.png` and `shot-D30-390.png`.
- **Not run:** `scripts/verify-typed-decision-models.mjs`. It already failed at HEAD on a missing historical file (`content-review-checks.json`), and it would rewrite `runtime-model-checks.json`.
- **Ledger:** see `ledger-row-proposal.json` (revision 2, implementation in-progress).

## Closure (2026-12-07, round 1)

Verdict: **not accepted**. There are two blocking defects; the other changes check out.

Setup. Server http://localhost:4797 serves dist-review200 (build start 17:27:33). Every topic source is older than the build: the manuscript and generator from 16:20, the labs from 16:38 to 17:07, the bundle from 11:11 to 11:13. Edge with a real 32 px default font (computed html 32px) at 390×844, 768×1024 and 1280×900, plus 1280 at 16 px. Data-loaded figures were left to finish loading before every measurement. Evidence is under `scratchpad/closure/td1/`: ctrl-{390,768,1280}.json/.log, ts-*.json, d35.cjs output, shots390/, shots1280/, shots1280-16/, zipcheck.py, ledger.cjs and p.py.

### Blocking

1. **P3 leaks through D07.** On D07, moving only the A slider from 2 to 0 (B keeps its default of 1) gives z = (0, 1, 0). That state shows exp (0.3679, 1, 0.3679), denominator 1.7358 and p = (0.2119, 0.5761, 0.2119), which is P3's masked answer (0.21194, 0.57612, 0.21194) by shift invariance. This was confirmed in the recorded lab state. `practice-leak-check.mjs` grid-checks P5 but not P3. Required fix: give P3 valid logits whose pairwise differences are not multiples of 0.25. For example (1.3, 2, 0.6, 6) with mask (T, T, T, F) gives (0.28487, 0.57366, 0.14146, 0); unmasked it gives (0.00881, 0.01775, 0.00438, 0.96906), leaving 0.03094. Then add P3 to the leak script's D07 grid.
2. **D35 control distance at 390.** Measured at every integer of the "Prespecified intervention" slider: the gap to the drawing it changes is 990 px at 16, 866 at 17 and 1,033 at 18 and 19, which exceeds the 844 px viewport. The long-input and Hindi rows make the state paragraphs and the seed row tall. At 768 and 1280 the maximum is 673. Required fix: put the drawing directly under the slider, before the state text and the seed select, or bound the shown state text, then re-measure all 24 values.

### Judged items

1. **D26/D27 vs §14: correct.** Rows are actions (0,4,10), (3,0,2) and (8,2,0). With p = (0.6, 0.3, 0.1) the weighted cells are (0,1.2,1), (1.8,0,0.2) and (4.8,0.6,0), giving 2.2, 2 and 5.4, so B is chosen; Python gives the same. The slider edits C(A, outcome C): A is chosen at 0 and 5, B at 15 and 20. D27 shows the same risks plus a review cost of 1 and chooses perfect review at the default. It chooses B for review costs from 2.5 to 10. The region geometry agrees with the transposed matrix.
2. **Practices.** All recomputed: P2 is 3,845 → 4,614, so 769 are added. P3, P5 (0.61361, 0.24948, 0.13691), P6 (1.5/1.5, 4.75/3.5) and P10 (gain 1.49998e-5, log −1.2726e-5) match their solutions. P16 agrees with `load_artifact` (the in-file fingerprint, schema and dependency digests all pass). Leak scan over all 58 controls at quarter points, and analytically over the control combinations: P2 (D02 shows only shapes), P5 (0.9 and 1.5 are not on D07's 0.25 grid in any permutation), P6 (D09 has three levels and cannot reach 3.5 or 4.75), P10 (D19 truth is fixed at 1e-6 with weights 0.5/0.75) and P16 (not in D36, §18 or the programmes) are clean. **P3 leaks** (blocking 1).
3. **decision_math.py.** Rerun here with `python -I -B` under Python 3.12.8 and NumPy 2.4.4, offline. The torch import reports `2.6.0+cu124`. Output `results/math-results.json` is byte-identical (sha 6b8d583b…). Against HEAD, only `checks` (one added name) and the removed `clipped_rare_class_reward_gain` differ, so the other stored numbers are unchanged. The zip has 56 entries, all byte-equal to the served files. Only README, decision_math.py, math-results.json and execution-summary.json differ from the HEAD zip. The environment statement is truthful except that "PyTorch 2.6.0 (CPU)" should read "PyTorch 2.6.0+cu124, CPU tensors", because the installed wheel is the CUDA build (minor). The programme stores the §14 cost example, which is not a practice answer, and no practice answers.
4. **"null" → "check" (D17/D24).** This is a null *case* (a constructed input whose effect must be exactly zero), not a null hypothesis. The readouts still state that the multipliers are exactly zero and that all candidates tie, so learners are not misled. However, §17 uses the term in the same sense ("an exact input null"), and "check" loses that link. The rename is not blocking. Minor fix: "Constant-reward null case" and "Constructed equal-logit null case", with captions to match.
5. **Hashed programme words.** "fixture(s)", "Original tiny teaching model", "supplied", "accepted" (assertion messages), "protocol freeze", "all seeds retained" (train_decision.py) and "inspected laya 0.4.0 API" (run_laya.py, also hash-pinned in the artifacts) reach the page only inside the full programme listings (`pre`). They do not reach prose, captions, labels or the README. The text scan of page prose finds only subject uses ("projection", "freeze selection", "reviewer"). The hashes pin these files, and in context the words have their ordinary engineering meaning. Accepted.
6. **Removals.** Nothing load-bearing was lost.
   - D28's counts survive as a sentence.
   - D17's replicates are 4,096 for every estimator and G, so the caption carries them.
   - §20 lost only the internal-record clause.
   - D33's merged drawing keeps before/after bars and Δ to 4 dp, but before/after probabilities are no longer printed as numbers (minor: add "0.412 → 0.444"-style values or put them in the aria-label).
   - D35/D36 bounded regions are focusable `role=region` boxes and do not scroll sideways. At 390/32 they show only about one card (D35) or two cards (D36) at a time (minor: a taller max-height).

### Other checks

- **Generator:** a scratch copy of `render-typed-decision-lesson.mjs` (writing to scratch) reproduces the topic .jsx byte for byte. It also reproduces `lesson.jsx` and `runtime-compatibility.json`; the manuscript sha is 61e1e163….
- **Control distance:** every control was operated after loading, the measurement re-finds each control so it survives remounts, and all elements that changed were measured. Maxima are 866 at 390 (D35, above), 822 at 768 and 822 at 1280. No control was lost and there were no console errors.
- **Overflow and selects:** page overflow is 0 at all widths. No select option is clipped at any width, and there are no number fields.
- **Labels:** the smallest drawing label at 390 is 12.8 px, which passes. The fixer's "17.6 px" claim is inaccurate.
- **Mid-word splits:** only the SHA-256 hashes split. Exponent numbers split at "e-": `1.192e-|7` (D36 replay readout, 390) and `-2.41e-|17` (D25 readout, 768). This is minor: make the numbers unbreakable or write ×10⁻⁷.
- **Clean scans:** no literal undefined/NaN/null in any recorded lab state. `find-jsx-comma-text.mjs` is clean. CSS braces balance (135/135). The bundle README has no process words or run-together numbers.

### Minors

- The README/execution-summary Torch build ("2.6.0+cu124", item 3).
- "null case" wording (item 4).
- The D33 numeric values (item 6).
- The bounded-box height (item 6).
- The exponent splits.
- Drawn tables and axes print ASCII "-1" and "-0.143" rather than "−".
- §14 says "cheaper than either automatic action" with three actions; use "any".
- The D12 caption shows the raw identifier `cross_entropy` in prose.

### Ledger

Raw-byte SHA-256 recomputed: `row.content.files` 68/68 match. The 16 mismatches in `row.implementation.reviewedFiles` are an exact copy of `previousRevisions[0]`'s reviewed set from the earlier review, as expected while the implementation is in progress.

## Corrections, round 2 (after closure round 1)

**Blocking**

1. **P3 leaked through D07.** P3 now uses logits (1.3, 2, 0.6, 6) with mask TTTF.
   - The masked weights are (0.49659, 1, 0.24660), giving the report (0.28487, 0.57366, 0.14146, 0).
   - Unmasked, it gives (0.00881, 0.01775, 0.00438, 0.96906), with 0.03094 left after zeroing.
   - The hint and solution are rewritten. The pairwise differences 0.7, 1.4 and 0.7 are not multiples of 0.25.
   - `practice-leak-check.mjs` now grid-checks P3's masked and unmasked rows, and P5, against D07's full A/B 0.25 grid, with and without the C mask, in any order. It passes, and the same check flags the old P3 state (0, 1, 0).
2. **D35 at 390.**
   - The sentence that depends on the slider now sits directly under the slider. It no longer depends on the seed: scratch status is identical for all three seeds, and the drawing frames each model's choice in white.
   - Next come the state text and its English meaning. The state text shows the first 70 and last 40 characters around an ellipsis when it is longer than 120 characters.
   - Then come the drawing, the key and the seed select; the static table is last.
   - Measured with a remount-safe sweep (`d35all.cjs`) over every slider value 0–23, and every seed at each value, gapping to each changed element:
     - Slider: 747 px at 390 (viewport 844), 419 px at 768 and 419 px at 1280.
     - Seed select: 456, 296 and 296 px.

**Minors**

- **"null case":** restored in D17 ("Constant-reward null case") and D24 ("Constructed equal-logit null case"), with matching captions. The label checker's `literal:null` flags on those two labs are this wording.
- **PyTorch version:** README and `execution-summary.json` now say "PyTorch 2.6.0+cu124 (CPU tensors)". The zip is rebuilt, and all 56 entries are byte-equal to the served files.
- **D33:** every event prints "before → after" probabilities (3 dp) above its bars, alongside Δ. The values are also in the aria-label.
- **D35/D36 bounded table boxes:** now max-height 85vh.
- **Exponents:** printed as mantissa ×10 with a superscript power, joined by word joiners so they never break. This covers `fmt` for tiny values, D12 gradient discrepancy, D19 reward changes and the D36 replay errors.
- **Minus signs:** `fmt` now prints a true minus "−" everywhere, including drawn tables, axes and readouts.
- **§14:** "cheaper than any automatic action".
- **D12 caption:** renders `cross_entropy` as code.

**Final checks, round 2** (dist-fix-llm24 on port 7146, Edge with a 32 px default font)

- **Control distance:** the whole-page measure gives maxima of 839, 822 and 822 px at 390, 768 and 1280.
- **Text and layout:** page overflow is 0 at all three widths, no select option is clipped, and the only mid-word splits are in SHA-256 hashes.
- **Labels:** 0 stroke, fill or size issues at 390 and 1280. The smallest drawing label is 12.8 px.
- **Other:** `find-jsx-comma-text` is clean, and the generator was re-pinned and regenerated.
- **Ledger:** the ledger row proposal is regenerated with fresh raw-byte hashes.

## Closure recheck (round 2, 2026-12-07)

Verdict: **ACCEPT**.

Setup. Server http://localhost:4795 serves dist-review203 (build start 21:41:08). Every topic source is older than the build: manuscript 21:02, labs 21:03 to 21:12, CSS 21:03, bundle 21:03 and topic 21:04. Edge with a real 32 px default font, plus 1280 at 16 px. Evidence is under `scratchpad/closure/td1/` (r2-*.json/.log, d35r2.cjs, r2shots390/).

### Blocking items from round 1

1. **P3 / D07: closed.** P3 now uses (1.3, 2, 0.6, 6) with mask TTTF. Python recomputes the weights (0.49659, 1, 0.24660), the report (0.28487, 0.57366, 0.14146, 0), the unmasked row (0.00881, 0.01775, 0.00438, 0.96906) and the leftover 0.03094.
   - The pairwise differences 0.7 and 1.4 are off D07's 0.25 grid, so no state can show the answer.
   - `practice-leak-check.mjs` passes.
   - In the 390 sweep, no recorded state of any lab contains any P2, P3, P5, P6, P10 or P16 answer.
2. **D35 control distance: closed.** Measured with `d35r2.cjs` over all 24 slider values × 3 seeds, re-finding the controls after every change:
   - Slider to the drawing: worst 747 px at 390, 419 at 768 and 419 at 1280. The key sits further down but does not change with the slider.
   - Seed select to the elements it changes (drawing, key): within one screen at every width. Scratch status and reason are identical for all seeds in the data, so the status line does not depend on the seed.
   - The bounded boxes are 717 px tall at 390 and do not scroll sideways.

### Minors from round 1

All eight are closed:
- "null case" in the D17/D24 labels and captions.
- README and `execution-summary.json` say "PyTorch 2.6.0+cu124 (CPU tensors)".
- D33 prints before → after values (3 dp) with Δ; checked by eye at 390.
- D35/D36 boxes are 85vh.
- Exponents print as ×10 with a superscript. There are no exponent or number splits at any width, and the D19, D12 and D36 readouts were checked by eye.
- `fmt` prints a true "−".
- §14 says "any automatic action".
- D12 shows `cross_entropy` as code.

### Regressions

None found.
- **Generator:** a scratch copy reproduces the topic .jsx byte for byte (runtime bb58b274…).
- **Bundle:** the zip's 56 entries are byte-equal to the served files. `math-results.json` is unchanged.
- **Control distance at 390:** the whole-page maximum is 839 px (D30), there are no lost controls and no console errors. Page overflow is 0 at 390, 768, 1280 and 1280/16.
- **Text:** no select option is clipped. Mid-word splits occur only in SHA-256 hashes. Process words in learner text are only subject uses.
- **Labels:** the smallest drawing label at 390 is 12.8 px.
- **Lab states:** no literal undefined or NaN in any of them.

### Ledger

Raw-byte SHA-256 recomputed: `row.content.files` 68/68 match. The `implementation.reviewedFiles` set still equals `previousRevisions[0]`'s, which is expected while the implementation is in progress.
