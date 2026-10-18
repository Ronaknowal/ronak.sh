# Decision Theory — independent design review r1

Reviewer: independent agent (did not author design r1). Date: 18 October 2026. Scope: `design-r1.md`, `design-fixtures-r1.py` and its saved output, the published lesson (`src/learn/data/topics/decision-theory-risk-cost-sensitive-decisions.jsx`, `decision-theory-examples.js`, `DecisionTheoryLabs.jsx`, `decision-theory-labs.css`), the author's scikit-learn probe, and sibling lessons (Probability & Bayes, Random Variables, Hypothesis Testing, Bayesian Inference, Calibration & Conformal, Entropy, f-divergences, Typed Decision Model project). Read-only except this file.

Evidence (scratch, outside the repo): `scratchpad/decision-design-review/` holds `rerun.txt`, `probe-rerun.txt`, `diag.py`/`diag.txt`, `checks.py`.

- `python -B design-fixtures-r1.py` (Python 3.12.8): output is **byte-identical** to `design-fixtures-r1.stdout.txt`. No `__pycache__` was created.
- Author's probe `scratchpad/decision-sklearn-probe.py` rerun in a scratch venv (scikit-learn 1.7.2, NumPy **2.3.5**; the design says 2.4.4): every value reproduces exactly (6.65, 5.855, .2585 / −5.415, 5.575, 5.76, 10, 8.36).
- The scikit-learn 1.9.1 API pages, fetched 18 October 2026, confirm the `TunedThresholdClassifierCV` defaults: `scoring="balanced_accuracy"`, `response_method="auto"`, `thresholds=100`, `cv=None`, `refit=True`, `random_state=None`. `random_state` acts **only when `cv` is a float**. `FixedThresholdClassifier` defaults to `threshold="auto"` (0.5 for probabilities, 0 for decision_function). `FrozenEstimator` arrived in 1.6.

## Material findings

### M1. Several retained and replacement practice answers are still on the page

The design keeps all 11 programmes "unchanged, re-executed and byte-compared", but their visible **Expected result** blocks (`RunnableExample` renders `example.expected`) contain the answers to practice tasks the design keeps or adds:

| Task | Where the answer appears |
| --- | --- |
| C (kept): prior .1 → posteriors 4/13, 1/37, always-low 1/10 | `procedureRisk` output ("Changed prior … 1/37 … 4/13 … best Bayes risk: 1/10"). The body §6 label-shift sentence also says "With likelihood ratio 4, prior .1 produces posterior 4/13", which is the same likelihood ratio .8/.2. |
| D (kept): all q in [3,9], minimum 5 | `summaries` output ("changed integer minimizers: [3…9] changed minimum: 5") |
| F (kept): prior .02 → value .14, 3.46 with price | `information` output (prior 1/50 block). The planned DT14 also marks ".02 (.14)". |
| A (kept), partly | `lossTable` output "changed costs at p=.15: ['9', '12']" |
| L′ capacities 1 and 3 (58.2 items 5/6; 37.4 item 4) | `capstone` output prints both changed capacities in full |
| L′ price 6 / M′ price 11 | Body §12 states the gross value 10.4 and "at price 10.4 the best test and no-test rule tie". Price 6 → test and price 11 → no test are then one comparison with a stated number, and 46/51 are one addition (the same leak as the old price 12 → 52, which the body also still states). |
| G′ (prior .5 → EVSI 0) | DT14's curve is zero for every prior ≥ 9/23, so a learner reads it off. The design's misconception list ("false here: EVSI is zero at .5 because both branches choose quarantine") states the answer as a phrase. |

The design's own leak table missed A, C, D and F. Planned prior sliders also reach practice values: L2's prior reaches .1 (practice C), and L6's prior reaches .02 (F) and .5 (G′).

**Fix:**

- Either change the "changed case" blocks inside the programmes to values no task uses, and record those programmes as intentionally changed rather than byte-compared, or replace C, D and F with new numbers as was done for E–M.
- Remove the .02 mark from DT14.
- Give G′ a different test (for example sensitivity .9 and false-positive rate .3) so the DT14 curve does not answer it, and keep the misconception wording generic.
- For L′/M′, change something structural, such as an imperfect test, different item probabilities or a different capacity, instead of only the price. Otherwise drop the body's "price 12 → 52" and "10.4 tie" sentences, and keep the gross value as the teaching point.
- Pick slider steps that avoid practice priors, or phrase those tasks as derivations a lab cannot display.

### M2. Ideas are used before they are taught (failure mode 2) in two planned Deeper blocks

- **§3 Deeper** plans to cover the complete-class theorem "with randomization", the equalizer/least-favourable route to **minimax**, and DT06's "lower-left frontier". Worst-case criteria first appear in §9 and randomized rules in §10. With four pure rules, the frontier segments between points exist only as mixtures.
  - **Fix:** keep dominance and admissibility (with DT06 as points only) in §3. Move complete class, equalizer and least-favourable prior to a §10 Deeper after the (.6, .4) certificate. That certificate *is* a least-favourable prior, which gives a natural bridge: "the state weights that certified 2.4 are the prior nature would choose". DT06 can then gain its convex hull there.
- **§2 Deeper (Elkan)** discusses class weights, a "0.5-threshold learner" and odds scaling of fitted probabilities. Training a classifier is not a prerequisite, and the odds-scaling idea (prior-odds change at a fixed likelihood ratio) is first taught in §6's label-shift paragraph.
  - **Fix (answers R1's placement question):** place the class-weight subsection in §6 directly after label shift and directly before the library programme. Reweighting is an artificial prior shift: the posterior odds are multiplied by k. §2 keeps only the one-sentence named general (Elkan) threshold.

### M3. DT05's joint-mass grid would label the wrong quantity

With cell areas equal to the joint masses (.56/.14/.06/.24), the shaded error cells in a row sum to π(θ)·R(θ,δ), not R(θ,δ). For follow-signal the row sums are .14 and .06, not .2 and .2. The column sums correctly give P(x)·r(δ(x)|x), and the grand total is B(π,δ) = .20.

**Fix:** label the row sums π(θ)R(θ,δ) and show R(θ,δ) as row error mass divided by row mass. Alternatively, add a companion panel with conditional rows (each scaled to 1). Say once that the prior changes the weights but not R(θ,δ). This also gives L2's prior control a stated, visible role (see m11).

### M4. The library route's explanation of .2585 is partly unsupported, and the version floor is wrong

These are my own diagnostics (`diag.txt`).

- **The model is miscalibrated near 1/8.** Logistic regression on `make_classification` (which has cluster structure and `flip_y=0.01` label noise, so the model is misspecified) produces test scores that are flat in the region that matters. Scores in [.10, .15) have a fault rate of .064; scores in [.15, .20) have .077, against mean scores of .120 and .171. Quarantining items at 1/8 therefore pays 10 for items whose true risk is about .07.
- **CV noise is not the cause.** `random_state` does nothing with `cv=5`: the best threshold is .2585 for all 10 seeds tried.
- **The loss curve is flat.** The test-optimal threshold for the frozen base model is about .18 (5.485). The loss stays within .1 of that over roughly .18–.26 (5.505 at .2, 5.575 at .2585).
- **Control on well-specified logistic data.** On data generated from a logistic model (n=40,000, prevalence .115), the tuned threshold is .1179 ≈ 1/8. Class weight 7 shifts the intercept by 1.9443, against log 7 = 1.9459, with almost no change in the coefficients. It agrees with threshold 1/8 on 99.6% of test decisions.
- **Weighting is not equivalent on the lesson data.** On the `make_classification` data, weight 7 also changes the coefficients (by up to .39), and 6% of its decisions differ from the 1/8 rule.
- **Version.** `FrozenEstimator` (`sklearn.frozen`) needs scikit-learn ≥ 1.6, not "≥ 1.5" as the design states.

**Fix:**

- State ≥ 1.6.
- Have the programme print a reliability table around the threshold and the well-specified control (or a calibrated-model comparison), so that "1/8 is optimal for calibrated probabilities; tuning compensates for miscalibration" is shown rather than asserted.
- Drop "CV noise" as the explanation, or demonstrate it.
- Drop `random_state` from the call, or explain that it only acts with a float `cv`.
- Mention that `thresholds=200` is a finite grid over the score range.
- Save the probe (and later the programme) in the topic folder: the only copy is currently in session scratch (failure mode 8).

### M5. The colour plan is not yet consistent with the module vocabulary, and the mint removal is incomplete

- `visual-vocabulary.md` sanctions lavender/rose only for Functional Analysis and Differential Geometry, and violet/coral only for Information Theory. Topic-specific hues must be recorded explicitly there. Design §5 gives release lavender and quarantine rose without a vocabulary entry. The shared file is owned by the coordinator, so this needs a proposed line, not an edit.
- "Fallback pale neutral" conflicts with the rule "pale neutral = fixed reference objects". Fallback is an action.
- "Amber = the selected action" collides with the action-identity hues. The design must say how a selected release looks, for example identity fill kept and selection shown by an amber outline or envelope, so selection stays separate from identity.
- The repair table names only `const mint` in the JSX. `decision-theory-labs.css` also contains mint `#78cfab` (lines 4 and 169), off-vocabulary amber `#e8b44a` and blue `#75b7ed` (instead of `#edc267` and `#97bfca`), and green-tinted greys (`#475248`, `#414b45`, `#424a43`, `#6a756c`, `#56605c`).
- Colours for groups G₁/G₂ (DT15), rules A/B/C (DT18) and the states in DT05 are unspecified.

**Fix:**

- Propose a Decision Theory vocabulary line: actions lavender ○ / rose □ / a third neutral-distinct marker for fallback (not pale neutral, which is reserved for references); amber outline = selected; cyan dashed = comparison.
- Inventory and replace every CSS colour.
- Name the encodings for G₁/G₂, A/B/C and states in the design.

## Minor findings

- **m1. Least-favourable prior.** It is not unique. The Bayes risk max over priors is min(π, 1−π, .2), which equals .2 for every π ∈ [.2, .8] (verified). Follow-signal is Bayes and constant-risk, so it is minimax over **all randomized rules**, not merely "among the four pure rules". Say "a least-favourable prior, e.g. .5".
- **m2. Complete-class conditions.** State finite Θ and a convex risk set (randomized rules) that is closed and bounded below. The prior may put zero mass on some states. The converse (Bayes ⇒ admissible) needs a prior that is positive on every state, or a unique Bayes rule; the current §3 already has the positive-prior half.
- **m3. KL ball.**
  - The numbers .139445 / .178249 are for D(Q‖P₀) ≤ ρ, with the candidate Q first. The reverse direction gives .145316 / .192844. State the direction and align the argument order with Entropy and f-divergences.
  - I verified the dual sup = inf<sub>η>0</sub> ηρ + η log E<sub>P₀</sub>[e<sup>L/η</sup>]: it gives 11.155604 and 14.259957, equal to the primal values.
  - If the dual is shown, do not call the multiplier λ, which is now the mixing weight.
  - Prerequisites list only Probability & Random Variables; link Entropy for KL.
- **m4. Elkan.**
  - The mapping is verified. Theorem 1 gives a multiplier p*/(1−p*)·(1−p₀)/p₀ = 1/7 on negatives, equivalent to weight 7 on faulty, and 1/8 maps to .5.
  - Add that with L2 regularization (the scikit-learn default C=1), `{0:1, 1:7}` and `{0:1/7, 1:1}` are not identical fits.
  - Elkan's reasonableness conditions are C₁₀ > C₀₀ and C₀₁ > C₁₁; "no dominated row" is their consequence. Phrase accordingly.
- **m5. Remaining symbol clashes (R4).**
  - Y is the item state in §§1–2 but demand in §4.
  - θ is a low/high model state in §3 but a continuous fault rate in the §4 Deeper block.
  - α is the CVaR level, while the hypothesis-test level (linked from §3 Deeper) is also α.
  - p̂ means a sample-proportion estimate in Hypothesis Testing; §6 should say p̂ here is a *reported* probability that may be miscalibrated.
  - No clash found for v, k, c<sub>r</sub>, G₁/G₂ or a₁/a₂.
  - λ is a Poisson rate in Probability & Bayes, but it is used locally in a different lesson, so this is acceptable with a one-line definition.
- **m6. EVSI peak.** The fixture finds the peak by a .005 grid. EVSI is piecewise linear with kinks only at 1/57, 1/8 and 9/23, so the peak 49/8 at 1/8 is exact; state that argument (verified: 0 at both ends, 49/8 at 1/8). DT14's EVPI curve labels have no fixture values; for example, EVPI peaks at 35/4 at 1/8. Add them, per failure mode 13.
- **m7.** Practice N reuses Practice A's table (handling 12, damage 60 → .2), so its first half is A's answer. Use a new table.
- **m8.** Cite Rockafellar & Uryasev (2000, J. Risk) together with the 2002 general-distribution paper. Convexity of CVaR (via the jointly convex hinge objective when the loss is convex in the decision) is only cautioned, not stated. That is fine for this scope, but do not claim more.
- **m9. vNM wording.** The axioms (completeness, transitivity, continuity, independence) and the Allais construction are correct. The fixture identity d1 = d2 = .11u₁ − .10u₅ − .01u₀ holds for every u. Phrase the misconception as "expected utility is a normative model; Allais choices violate its independence axiom", not as a judgement that those choices are irrational.
- **m10. Foundational objects not drawn.**
  - Expected Brier and log loss as functions of the reported p̂, with the minimum at the true p. This is the canonical picture of propriety for §6's "a probability report is itself a decision".
  - The loss table as a cell grid whose cells are the DT01 leaves (vocabulary: matrices are cell grids).
- **m11. Labs.** L2's prior changes Bayes risk but not R(θ,δ); state that this is the point. L5 at 3 and 4 slots shows identical totals by design ("negative savings never take a slot"). Keep it, or make it a static two-panel drawing. No other lab has a control that changes nothing.
- **m12.** DT10's caption "Sorting one score fails": sorting by saving/size *succeeds* for (3,2,2)/(5,3.5,3.5). Say "sorting by saving fails; no single score is a general proof". K′'s ratio order ties (2, 2, 2), so ratio-greedy can also reach 9.
- **m13.** The library route assumes cross-validation and logistic regression, which are not prerequisites of this math bridge. Define them in one line each, link the ML lessons, and mark the programme optional.
- **m14.** Chow's rule (verified: (.5, .3, .2), c<sub>r</sub> = .4 → reject, since 1 − .5 > .4) uses equal error costs. Add a bridge saying it is the §5 fallback with symmetric 0–1 costs and K classes, and that it never rejects when c<sub>r</sub> ≥ (K−1)/K.
- **m15.** The design header says NumPy 2.4.4. The rerun used 2.3.5 with identical values; record the executed versions.

## Answers to R1–R5

- **R1.** The condition is correct. Reweighting reproduces threshold moving when the learner recovers the reweighted posterior, which for logistic regression means a correctly specified model in the large-sample limit, with regularization ignored. I verified it: the intercept shift ≈ log 7 and agreement is 99.6% on well-specified data, versus 94% agreement with changed coefficients on misspecified data. Placement: move it to §6 after label shift (M2).
- **R2.** Move the vNM axioms and Allais/DT20 to a Deeper block after the certainty equivalent. Keep one core sentence saying expected utility rests on axioms, with a link to the Deeper block.
- **R3.** Place DT14 immediately after the zero-action-value paragraph in §7, which follows EVPI. Remove the .02 mark and change G′ so the curve does not answer it (M1).
- **R4.** See m5 and m3: Y, θ, α, the p̂ meaning, and λ in any dual.
- **R5.** Ten labs with ≤ 2 controls are sufficient. L5 could become static (m11). DT14, DT17 and DT20 are correctly static. No drawing needs to become a lab.

## Verified clean

All of the following were independently recomputed:

- **Thresholds.** The general threshold (10 − 0)/((10 − 0) + (80 − 10)) = 1/8 versus the misused 1/9. This requires a calibrated posterior and costs independent of x.
- **Elkan mapping.** k = 1/7, and Practice N's weight 4.
- **Four-rule table and DT06 points.** Posteriors 12/19, 4/13 and 1/37.
- **Provisioning.** Costs 10/9/6 and τ = .8.
- **Fallback.** Boundaries 3/40 and .7; Practice B boundaries .1 and .6.
- **Capacity.** Savings and totals 50.4 / 44.4; knapsack optima 7 and K′ 12 (greedy 9).
- **Calibration examples.** Brier .09 / .10; coarse 16 versus group 14; E′ 12 versus 9.5.
- **Validation.** Frozen .10 / 50; test totals 40 versus 100.
- **Test tree.** .156, 16/39, 4/211, 1.56 + 1.28 = 2.84; EVSI 3.56; EVPI 5.6; zero-EVSI bounds 1/57 and 9/23.
- **Intervention.** −3.5 / 6.5; J′ −1 / +1.
- **Worst loss and regret.** Minimax loss and regret for both the body and H′.
- **Minimax mixture.** 2.4 with certificate (.6, .4), and the 4.8 information-order case. H′ value 3 = pure C, certified by (.6, .4) → 3.2 / 3 / 3, with A/B equalizer 40/13.
- **Utility.** Certainty equivalent 93.301.
- **Tail measures.** VaR .9 = 10 and CVaR .9 = 55 (also via the Rockafellar–Uryasev minimum), with the 32.5 contrast; I′ VaR 20, CVaR 26 / 35, mean 7.5.
- **Capstone.** 34.4 / 62.4 → 40 (+1 = 41); item 5 tie; price 6 → 46; price 11 → 51; capacity 1 → 68.4 / 58.2; capacity 3 → 44.4 / 37.4.
- **Typed Decision Model continuity.** The project treats review as a cost-matrix row, consistent with "abstention is an action".
- **Scope.** The exclusions (MDPs, games, prospect theory beyond Allais, off-policy evaluation, infinite complete class) are appropriate.

## Closure r2

Reviewed against `design-r2.md` (r1 base, r2 wins) on 18 October 2026.

Evidence:
- `python -B design-fixtures-r2.py` is byte-identical to `design-fixtures-r2.stdout.txt`. Sections A–T match r1. No `__pycache__` was created.
- `research/decision-sklearn-probe-r2.py`, rerun in a scratch venv (scikit-learn 1.7.2), reproduces every value. Only the NumPy version line differs (2.3.5 here, 2.4.4 recorded).
- I recomputed by hand, independently of the fixtures:
  - A″ .3; B″ .15 and .7; C″ 3/7, 1/13, .2 vs .25; D″ [2, 6] at 2.2 (3.2 at 1, 2.5 at 6.5).
  - F″ 9/47, 1/153, 2.75, EVSI 1.25, 4.75 / 3.75; G″ 9/11, 3/17, EVSI 0.
  - L″ 64 → 53 for item 4 and item 5, gross value 12; M″ 65 > 64; N″ .2 and weight 4.
  - DT11b Brier and log values, KL(.1‖.2) = .036690.
  - EVPI kink values; least-favourable interval [.2, .8]; KL directions and dual.

**Leak search.** I grepped all 11 programme `expected` strings and the retained body (published §§1–12) for every new answer value and setup phrase. They contain none of 3/7, 1/13, 9/47, 1/153, 2.75, 4.75, 3.75, 9/11, 3/17, 72.6, 53, 1.25, "accuracy .75", "prior .6" or "prior .05". The only hits were incidental: "2⁶=64 fault configurations" and CVaR "65/2". Lab ranges as specified (L2 accuracy fixed at .8; L6 test fixed at .8 / .1; L1, L3, L4, L9 and L10 on body tables) cannot reproduce any new practice setup. G″ uses a different test, so DT14 does not answer it.

| Finding | Status |
| --- | --- |
| M1 | **Resolved.** Rule and check defined; every leaking practice replaced. |
| M2 | **Resolved.** Complete class, least-favourable priors and DT06's hull are in the §10 Deeper; class weights are in §6 after label shift; nothing is used before it is taught. |
| M3 | **Resolved.** DT05 shows π(θ)R(θ,δ) = .14 / .06 as row sums and R = .2 as row error ÷ row mass. |
| M4 | **Resolved.** The narrative names miscalibration; requirement is scikit-learn ≥ 1.6; `random_state` removed; well-specified control gives .1226 and an intercept shift of 1.9442 ≈ log 7. |
| M5 | **Resolved.** The vocabulary line (line 10) is present; fallback is coral; the CSS inventory is listed. |
| m1–m15, R1–R5 | Dispositions accepted. |

**Verdict: design accepted for the content phase.**

Non-blocking notes:
1. **D for demand.** It now shares a letter with D(Q‖P₀) / KL in the §6 and §9 Deeper blocks, and with practice label D″. Prefer another letter for demand (for example S), or say once that D in §4 is demand.
2. **B″ boundary.** Its upper boundary .7 coincides with DT08's body boundary .7. It is computed differently, but changing the fallback (for example to .6, which gives .1 and .8) removes any temptation to guess.
3. **DT15 grey.** The neutral `#8f8b84` is not in the vocabulary. Take it from the shared theme greys. Also name how the class bars in DT08b (Chow, K = 3) are encoded.
4. **Leak check scope.** It must also cover the new DT11b, DT01b and the §10 Deeper text, and the content phase should rerun it after the prose is written.
