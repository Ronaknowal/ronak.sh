# Cross-validation & hyperparameter tuning: investigation specifications

These fourteen groups (L06 is split into L06a and L06b) implement the questions taught at the drawing placements, using the displayed programmes and the arithmetic below. They are implementation contracts. A group may hold two adjacent small investigations when the question changes; do not hide different questions behind a mode selector or build one combined dashboard.

**Common rules.** Every view opens with its current inputs, intermediate mechanism and current result visible. Put one to three already-taught controls directly under the drawing they change, and put a compact **result readout** (one line or a few labelled cells) directly under those controls, so the result a control changes is never more than one short block away; the full trace follows below the readout. Selecting a row, fold or candidate inspects; it does not change the experiment. Pointer controls have keyboard and labelled numeric equivalents. Reset restores that view's inputs, derived state and focus. Invalid input shows the failed condition and withdraws the previous result instead of leaving it labelled current. No prediction entry, commitment, grading or reveal step. Reduced motion keeps every operation. Colours, absent values, fold numbering from 1, and phone layouts follow `visual-specifications.md`; nothing scrolls sideways.

**Reachability.** Control ranges are bounded as stated so that no lab state reproduces a practice task's inputs. Do not widen a range without rechecking §10.

## L01 — source lineage and fold construction (§2, D04–D06)

**Row view.** Fixed: folds 1–3 = {0, 1, 2}, {3, 4}, {5, 6}; k = 1; source IDs; smaller-ID tie rule. Rows x = 0–6, y = [0, 0, 0, 1, 1, 1, 1]. Controls: select a row, then edit its x (0–10, step 0.5) and y (0/1). Readout: the three fold counts, fold mean and pooled accuracy (default 0/3, 1/2, 2/2; mean 1/2; pooled 3/7). Recompute every permitted reference set, distance, nearest source, prediction and correctness. A held target edit changes only that row's correctness; moving a training point past another changes a nearest-source edge; a coincident distance goes to the smaller original ID.

**Fold-construction view.** Data fixed. Controls: K (2–7), shuffle on/off, seed (0–99, inactive and labelled so when shuffle is off). Readout: fold sizes and the coverage check (every row once). Uses `np.array_split` semantics. Reset each view independently. Phone: one inspected neighbour trace plus the prediction list.

## L02 — fitted-state boundary (§2, D07)

Fixed: four training cells [0, 2, NA, 4] and two held cells [10, NA], roles, schema and missing positions. Controls: edit an observed training value or the observed held value (each −20 to 120). Readout: median, mean, variance, scale and the two held outputs (default 2, 2, 2, √2, [4√2, 0]). Held 10 → 100 gives 49√2 with no state change; training 4 → 6 gives mean 5/2 and variance 19/4. A shared shift of every observed value leaves the standardized outputs unchanged. The number of training and held cells never changes. The categorical vocabulary inset stays static. Nonfinite input is refused. Phone: stacked bands raw → state → held with the readout under the editor.

## L03 — legal person and time information (§3, D10–D12)

Six source IDs, subjects A, B, A, A, B, C and events 0, 1, 2, 5, 8, 9 are fixed in all three views.

- **New-person view.** Control: held subject (A, B or C). Readout: held IDs and training IDs.
- **Time view.** Controls: decision time (0–10) and label delay (0–6), with arrival = event + delay. Readout: permitted training IDs (default decision 5, delay 3, held ID 3: [0, 1, 2]; delay 4: [0, 1]). Event equality at the decision is excluded; arrival equality is allowed.
- **Joint view.** Controls: held subject and delay. Readout: permitted IDs (default [1]) or "no legal training rows".

Every row lists all its exclusion reasons. Event times are not editable. A row-gap control is never offered as a calendar delay. Phone: per-ID bands with the readout under the controls.

## L04 — coverage and local positions (§3, D13–D15)

**Coverage view.** Eight source IDs fixed. Control: edit the train and held index lists of up to four splits. Readout: coverage vector and the exactly-once check (default forward plan: [0, 0, 0, 0, 1, 1, 1, 1], fails). The constructed predictions on IDs 4–7 illustrate alignment only; after edits, coverage and alignment are recomputed and those values are never presented as new model output. Out-of-range positions, a repeated position within a split, or train/held overlap are refused.

**Mapping view.** The outer list [1, 3, 5, 7, 9, 11, 13, 15] is fixed. Control: the inner local positions (0–7). Readout: mapped source IDs (default [0, 2, 4, 6] → [1, 5, 9, 13]); targets and groups follow the same map. Duplicate positions are refused. Phone: paired local → source rows.

## L05 — finite criterion learning (§4, D16)

Four validation bits; candidate patterns are four-bit rows (at most six candidates). Controls: the four label bits, and the candidate rows (add, edit, remove). Readout: each candidate's correct count, the winner (first-input ties), the exact sixteen-outcome mean of the selected score and the fresh accuracy 1/2. Defaults 0000 and 1111 give 11/16. A duplicate 0000 changes nothing; adding a pattern equal to the labels gives a best score of 1. Pattern length is fixed at four. Phone: the readout above the D16 excerpt.

## L06a — inner selection (§4, D18–D19)

Fixed: x = 0–15, y = 0 below 8 and 1 from 8; outer fold 1 (T = odd IDs, A = even IDs); candidates k = 1 and k = 3; first-input ties. Control: choose one odd source ID and toggle its target. Readout, directly under the control: the two pooled inner scores and the chosen k (default 0.875, 0.875 → k = 1; source 3 → 1 gives 0.5, 0.625 → k = 3). Below the readout: inner folds, fitted means and variances, neighbour paths and predictions for the inspected candidate (inspection buttons k = 1/k = 3 and inner fold 1/2).

## L06b — outer refit and assessment (§4, D18–D20)

Same fixture. Control: choose one even source ID and toggle its target. Readout, directly under the control: the chosen k (unchanged by these edits), the eight protected predictions and the correct count (default [0, 0, 0, 0, 0, 1, 1, 1], 7/8; source 2 → 1 gives 6/8). Below: the refit state (mean 8, variance 21) and a note that the inner fitted states were discarded. A line notes that source 2 can train outer fold 2. Both views reset independently. Phone: readout pinned under the control; the trace follows as stacked bands.

## L07 — search mass and log coordinates (§5, D24–D26)

**Finite view.** Six cards (IDs 0–5) fixed. Controls: acceptable cards (toggles), draw budget T (0–6), seed (0–99). Readout: hit probability without replacement and with replacement (default acceptable {0, 1}, T = 3: 4/5 and 19/27), then the sampled card IDs for each route. Changing the seed changes only the sampled cards. T = 0 or no acceptable cards gives 0; T = 6 without replacement gives 1 if any card is acceptable.

**Log view.** Controls: endpoints a and b (0.0001 to 10000, a < b). Readout: decade masses. Default 0.001 and 1000 gives 1/6 per decade. Nonpositive or inverted endpoints are refused. The branch-prior example stays static in prose. Phone: stacked rulers.

## L08 — result-table decision (§6)

Three candidates. Cost cells are fixed: A (9, 11, 10), B (2, 3, 4), C (1, 1, 1). Controls: mean-cost cap (0–12), the score cells (0–1, step 0.01), and a failed/score toggle on C's third cell. Readout, under the controls: mean accuracy (exact) and mean cost per candidate, eligibility with its reason, and the decision (default cap 5 → B; cap 2 → refused; cap 10 → B; A edited to 0.90, 0.95, 0.85 at cap 10 → A). A failed cell is never treated as zero or omitted. Means are compared as exact decimals. This table is separate from the Penguins record and from `search_results_and_refit.py`'s scikit-learn task. Phone: one editable candidate band at a time plus the readout.

## L09 — common and individual variation (§7, D32)

Each score's variance is fixed at 1. Controls: common share a² (0 to 1 in steps of 0.1, with b² = 1 − a²) and K (2–10). Readout: individual variance, off-diagonal covariance, mean variance and the independence value (default a² = 0.5, K = 4: 1, 0.5, 0.625, 0.25; a² = 0.2, K = 5: 0.36 vs 0.20). Below: the dependency graph and the covariance matrix (grid for K ≤ 6, summary form above). Phone: readout, then graph, then matrix summary.

## L10 — resampling a complete statistic (§7, D34)

Fixed and visible: source table x = 0–3, y = [0, 0, 1, 1], candidates k = 1 and 2, query 1.5, tie rules and two source-held folds. Control: the occurrence list (four source IDs, or the equivalent four counts summing to four). Readout, directly under the editor: weights, out-of-bag IDs, both pooled inner scores, selected k, refit mean and variance, and T (default [0, 0, 2, 2]: 0 and 0, k = 1, mean 1, variance 1, T = 1; [0, 1, 2, 3]: 3/4 and 1/2, k = 1, mean 1.5, variance 1.25, T = 0; a single-source draw: "T undefined"). Below: the full source → copies → inner folds → refit → query trace, with every fitted state and neighbour inspectable. A note shows 256 ordered draws, 4 undefined and 252 defined. The targets and query are not editable. An adjacent mean-statistic line uses values [1, 3, 5, 7]. Phone: readout pinned under the editor; trace as stacked bands.

## L11 — expected improvement (§8, D36)

Controls: the incumbent (0–1), and B's two losses (0–1) with its first mass (0–1; the second is one minus it). A stays a point mass at 0.18. Readout: each candidate's EI and mean (default c = 0.2: EI 0.02 and 0.075; means 0.18 and 0.25). Moving B's 0.45 branch to 0.9 raises its mean to 0.475 and leaves its EI unchanged. If every loss is at or above the incumbent, EI is 0. Distributions are finite; no continuous belief is offered. Phone: shared loss axes stacked, readout under the controls.

## L12 — history-derived proposal (§8, separate from D37)

Fixed and disclosed: support A, B, C; tie order; evaluator losses A 0.1, B 0.2, C 0.4; smoothing α = 1; startup sequence A, B, C, C. Controls: edit a history loss (0–1), γ (0.1–0.9), and a Step button that appends the proposed trial. Readout, directly under the controls: the l/p row and the proposal (default better IDs 0, 1; l/p = (4/3, 4/3, 1/2) → A; after Step, (30/17, 5/7, 10/19) → A; trial 0 loss → 0.5 gives (2/3, 4/3, 1) → B; trial 1 loss → 0.25 changes nothing; γ = 1/4 gives (2, 4/5, 4/7) → A). Below: history → membership → counts → l, g, p bands. Fewer than four trials show the startup proposal and uniform masses; all-equal losses show the uniform prior and A. Edits keep trial IDs. Phone: readout pinned under the controls; bands stacked.

## L13 — paid loss and allocation (§8, D39–D40)

**Elimination view.** Fixed: nine candidates, resources 10, 30, 90, factor 3, input-order ties. Control: edit any loss cell (0–1). Readout: survivors per round and the fresh and continuation ledgers (default A, C, B then B; 270 and 210). Edits to unpaid cells do not change the decision path. The two-candidate hindsight table sits beside it.

**Allocation view.** Controls: starting count n₀ (2–12, capped at 7 when η = 2 so that n₀ = 8, η = 2, r₀ = 1 cannot reproduce a task-22 bracket), factor η (2 or 3) and first resource r₀ (1–10). Each round keeps ⌈n/η⌉ survivors, as `resource_tournaments.py` does, until one candidate remains. Readout: each round's count and resource, total fresh work and total continuation work. Hyperband brackets are not editable here; D40 shows R = 9, η = 3 as a static drawing. A running-mean strip shows a real continuation. Phone: stacked rounds with the readout under the controls.

## L14 — fit count and concurrency (§9, D41)

**Count view.** Controls: M (1–12), I (2–10), O (2–10). Readout: outer fits O(MI + 1), final MI + 1, baselines O, total (default 57 + 19 + 3 = 79; M = 8, I = 4, O = 5 gives 165 + 33 + 5 = 203).

**Schedule view.** Fixed: six ready jobs, two memory units each, one coordinator, capacity seven. Control: workers (1–6). Readout: jobs running per wave and the number of waves (1, 2, 3 workers: 6, 3, 2 waves; more workers still cap at three running). Jobs are drawn with equal durations and no timer or animation. Phone: waves as stacked bands.
