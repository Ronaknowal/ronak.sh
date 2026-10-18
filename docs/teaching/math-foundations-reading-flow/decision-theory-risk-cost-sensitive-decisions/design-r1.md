# Decision Theory, Risk & Cost-Sensitive Decisions — reading-flow design r1

Stable ID `decision-theory-risk-cost-sensitive-decisions`, Mathematics foundations, section "Bridges: Mathematical Language, Proof & Measurement". Route: Conditioning, Stability & Numerical Analysis → **Decision Theory** → Real Analysis, Sequences & Modes of Convergence. Prepared 18 October 2026 under the 10 October lesson-authoring skill, operation **improve** (full delivery). This document is the design for ledger revision 3; the content and implementation phases have not started, and the published lesson is unchanged.

- Published source assessed: `src/learn/data/topics/decision-theory-risk-cost-sensitive-decisions.jsx` (13 sections, 277 lines), `DecisionTheoryLabs.jsx`, `DecisionTheoryFigures.jsx`, `decision-theory-labs.css`, `src/learn/data/decision-theory-models.js`, `src/learn/data/decision-theory-examples.js` (11 standard-library programmes) and the blueprint. Rollback copies with SHA-256 hashes: `original/revision-published-2026-10-18/` (git-ignored, local only).
- Earlier approved design: [DECISION-THEORY-LESSON-DESIGN.md](../../DECISION-THEORY-LESSON-DESIGN.md) (11 September 2026). Its learning contract, ownership table, continuing example and mechanism map remain sound and are reused; this document records what the current skill changes.
- Every number below is printed by [design-fixtures-r1.py](design-fixtures-r1.py); its output is saved as `design-fixtures-r1.stdout.txt` (Python 3.12.8, exact `Fraction` arithmetic). The library probe values in §6 come from a separate scratch probe under scikit-learn 1.7.2 / NumPy 2.4.4 and will be re-executed for the published programme.
- Topic notes: no destination note exists for this topic. `typed-decision-models-calibrated-neural-decision-systems.md` was read; it routes to the guided project, not here. Nothing to consume.

## 1. What the current lesson does well, and what the current skill requires changing

**Keep.** The mathematics is careful and largely correct: complete four-cell thresholds instead of the memorized C<sub>FP</sub>/(C<sub>FP</sub>+C<sub>FN</sub>), the conditional / procedure / Bayes / observed-loss distinction, the finite regrouping proof of conditional minimization, quantile minimizers with atoms and flat intervals, abstention as a priced action, the capacity exchange argument and its knapsack limit, calibration versus resolution, frozen-rule evaluation, information value with joint masses and timing, intervention versus prediction, worst loss versus regret, the certified 2.4 minimax mixture and its information-order caveat, certainty equivalents, and the atom-aware CVaR. All 11 programmes and the continuing manufactured-item example stay. Section anchors stay.

**Repair (current-skill failures found in the published source):**

| Failure mode (SKILL.md) | Where | Repair |
| --- | --- | --- |
| 15 — "figures" are sentences in boxes | `ItemDecisionFigure` and `InterventionBenefitFigure` are `<div>`s of text joined by "→" | Real drawings DT01, DT02, DT15 (§4 below) |
| 3 — the basic object is never drawn | The loss table (actions × states) and the decision tree exist only as `LessonTable` rows and prose | DT01 anatomy tree, DT02 contribution bars, DT05 joint-mass grid, DT13 test tree |
| 1 / reading flow | A `Callout` card opens the lesson; every lab is an `Investigation` card with its own `<h3>` title and Reset banner; three "Deeper" blocks are titled teaching cards | Reading-flow root (`lesson-flow`), `FlowLab`/`FlowControls`, figures before their walkthrough, Deeper material marked inline without card frames |
| 4 — labs with more controls than their question | `ConditionalLossLab` has four number inputs plus the p slider; `FallbackCapacityLab` and `UtilityTailLab` each bundle two unrelated investigations | ≤2 controls per lab; split bundled labs; static small multiples for the cases that need no control |
| Colour rule (AGENTS.md theme) | `const mint = '#78cfab'` in `DecisionTheoryLabs.jsx` | Remove; use the module vocabulary (§5) |
| 6 — one symbol, several meanings | q = order quantity (§4) and reported probability (§6); w = mixture weight (§10) and outcome (§11); t = minimax ceiling (§10) and hinge threshold (§11); A/B/C name groups (§8), actions (§9) and rules (§10) | Renames in §5 |
| Practice answers already on the page | Practice E (coarse vs group, §6), G (prior .01, stated in §7), H (both §9 and §10 examples), I (α=.95 → 100 stated in the hinge Deeper), J (§8 groups), K (§5 knapsack 5 vs 7), L/M (price 12 → 52 stated in §12) | New numbers and contexts in §8 below; answers computed in fixtures |
| Library route missing | "The examples here use standard-library Python, not an untested installed scikit-learn API" | Add the ordinary scikit-learn route (§6) beside the scratch code |

## 2. Deep-dive research and coverage map

Canonical treatments read for this pass (claims to be re-checked against the exact sections while writing): Berger, *Statistical Decision Theory and Bayesian Analysis* (2nd ed., 1985) ch. 1, 4.4, 5 and 8 (loss, Bayes rules, minimax, admissibility, complete class); Robert, *The Bayesian Choice* (2nd ed., 2007) ch. 2 (decision-theoretic foundations, utility, admissibility); Wald, *Statistical Decision Functions* (1950); von Neumann & Morgenstern (1944, 3rd ed. 1953) expected-utility axioms; Savage, *The Foundations of Statistics* (1954); Elkan, "The Foundations of Cost-Sensitive Learning", IJCAI 2001 (threshold with a full cost matrix, rebalancing theorem, reasonableness conditions); Chow, "On optimum recognition error and reject tradeoff", IEEE Trans. Inf. Theory 16(1), 1970; Gneiting & Raftery, JASA 102(477), 2007 (proper scoring rules); Rockafellar & Uryasev, J. Banking & Finance 26(7), 2002 (CVaR for general distributions); Blackwell (1951/1953) comparison of experiments (garbling); Geifman & El-Yaniv, NeurIPS 2017 (selective classification, risk–coverage); scikit-learn 1.9.1 documentation, "Tuning the decision threshold" and the `TunedThresholdClassifierCV` / `FixedThresholdClassifier` API pages (both classes added in 1.5; read 18 October 2026).

Seven questions per concept were answered while designing (why it exists, worked example, why it works, failure, alternatives, how implementations differ, where practice is heading); the table records the outcome.

| Concept | Present and correct | Missing or outdated | Decision |
| --- | --- | --- | --- |
| Loss table, conditional risk, threshold | Yes; complete four-cell derivation, dominance, ties | The general formula with nonzero diagonal is derived but never named or connected to Elkan's form (L(1,0)−L(0,0))/(… + L(0,1)−L(1,1)) used in cost-sensitive learning | Add one sentence naming it and its reasonableness conditions (no row dominated) |
| Threshold moving vs reweighting | Absent | Elkan's rebalancing theorem: training with class weights shifts a 0.5-threshold learner's decision like odds scaling; exact only when the fitted probabilities move by that odds factor (well-specified, prior-shift reasoning); `class_weight` is the ordinary tool | Add as a Deeper subsection in §2; fixture: faulty weight 7 reproduces threshold 1/8 |
| Library route | Absent | `FixedThresholdClassifier(FrozenEstimator(model), threshold=…)`, `TunedThresholdClassifierCV(scoring=make_scorer(cost, greater_is_better=False))`; default thresholds 0.5 / 0; tuned threshold differs from the theoretical one when probabilities are imperfect | New programme in §6 (probe values below) |
| Procedure, Bayes and observed risk; conditional minimization | Yes | Complete-class statement (finite states: admissible rules are Bayes for some prior, with randomization) and the least-favourable / equalizer route to minimax are absent | Add to the §3 Deeper block; the follow-signal rule has constant risk (.2, .2) and is Bayes at prior .5, so it is minimax among the four pure rules (fixture D) |
| Point summaries | Yes, incl. quantile atoms and flat sets | Pinball loss is the quantile-regression training loss — a one-line bridge to practice | Add one sentence |
| Abstention | Yes, binary fallback | Chow's multiclass reject rule (reject when max posterior < 1 − c<sub>r</sub>) and the risk–coverage view used for selective prediction | Add to §5 with one computed case (posterior (.5,.3,.2), c<sub>r</sub>=.4 → reject); link Calibration & Conformal for set-valued abstention |
| Capacity | Yes, exchange argument and knapsack limit | — | Keep; redraw |
| Calibration, scoring, evaluation | Yes | Brier/log-loss decomposition link to Entropy's log loss and KL is implicit | Link Entropy §7 and the Bernoulli KL by anchor |
| Information value | Yes, EVSI/EVPI, timing, zero-value case | The shape of EVSI across priors (zero below 1/57 and above 9/23, peak 49/8 at the threshold 1/8) is the clearest picture of "information is valuable only near a decision boundary"; Blackwell garbling named only implicitly | New drawing DT14; name Blackwell in the existing ordering Deeper |
| Intervention vs prediction | Yes | — | Keep; redraw as paired bars |
| Model uncertainty | Interval [.08,.18]; worst loss vs regret | Distributionally robust decisions over a divergence ball, linked to f-divergences (KL ball radius ρ: worst p .139445 at ρ=.02, .178249 at ρ=.05 nats) | Add as a short Deeper paragraph with DT16's second panel |
| Randomization | Yes, certified | — | Keep; the new practice H′ shows a case where randomization does not help |
| Expected utility | Yes, certainty equivalent | The vNM axioms (completeness, transitivity, continuity, independence) and the Allais pattern violating independence are absent; Savage named nowhere | Add a compact subsection with a strip drawing DT20 (fixture N: the two Allais differences are equal for every utility) |
| Tail risk | Yes, atom-aware CVaR and hinge | — | Keep; redraw tail fill |
| Excluded on purpose | — | Sequential decisions / MDPs (later topic), games and mechanism design, prospect theory beyond naming Allais, off-policy evaluation, infinite-space complete-class theorems, learned-score LLM abstention claims (fast-moving, no stable primary source to teach from) | Boundaries stated in the lesson's closing |

Misconceptions carried from the blueprint (18 entries) stay; added: "Class weights and threshold moving are interchangeable for any model", "Information is most valuable when the prior is most uncertain (p = .5)" — false here: EVSI is zero at .5 because both branches choose quarantine (practice G′), and "Every rational preference is an expected utility" (Allais).

## 3. Concept map and reading order

Each hurdle is listed with the object the learner must see before it is used. Headings and anchors are unchanged; ✱ marks new material.

1. **§1 From a forecast to something you can do.** Hurdle: probability ≠ action. Object: the decision anatomy (information → action → state → consequence), DT01, then the weighted contributions DT02. Checkpoint unchanged (handling 5).
2. **§2 Read the whole table.** Hurdle: a threshold comes from all four cells. Objects: DT03 risk lines and lower envelope (lab L1), DT04 small multiples (crossing / parallel / dominated). Then the zero-diagonal special case and the likelihood-ratio form; ✱ named general (Elkan) form; ✱ Deeper: threshold moving versus class weights (faulty weight 7 ⇔ threshold 1/8, with the odds-scaling condition).
3. **§3 Evaluate a whole rule.** Hurdle: three averages. Object: DT05 joint-mass grid (state × signal, masses .56/.14/.06/.24) where row sums give procedure risk and column sums give the conditional route — the regrouping identity is read off the drawing. Lab L2 (rule choice, prior). DT06 risk-set plane for the four rules with the prior's iso-risk line. Deeper: dominance, admissibility, ✱ complete class (finite, with randomization) and ✱ equalizer/least-favourable prior (follow-signal is Bayes at prior .5 with constant risk .2).
4. **§4 Which summary does the loss ask for?** Object: DT07 demand masses, cumulative staircase with the τ line, expected-cost curve (lab L3, underage cost). ✱ One-line pinball/quantile-regression bridge. Deeper plug-in batch example unchanged.
5. **§5 Fallback and shared resources.** Objects: DT08 three risk lines with regions (lab L4, fallback cost); ✱ Chow multiclass bars with the 1 − c<sub>r</sub> line; DT09 capacity board (lab L5, number of slots); DT10 knapsack packing.
6. **§6 Probability meaning and honest evaluation.** Objects: DT11 coarse-versus-group bars; DT12 time-ordered validation strip (train → validate → freeze → test). ✱ Library route: `FixedThresholdClassifier` at the derived 1/8, `TunedThresholdClassifierCV` with the item loss as scorer, `class_weight` 1:7 — and why the tuned threshold differs from 1/8 (imperfect probabilities, CV noise).
7. **§7 Information value.** Objects: DT13 test tree folded back (lab L6, prior, "commit before result"); ✱ DT14 EVSI and EVPI against the prior. Deeper: ordering argument, ✱ named as Blackwell's garbling.
8. **§8 Prediction versus intervention.** Object: DT15 paired untreated/treated bars for groups G₁ and G₂ with the reduction drawn as a gap.
9. **§9 Model uncertainty.** Objects: DT16 ambiguity interval against the threshold; DT17 loss grid → regret grid. ✱ Deeper: KL ball (link f-divergences).
10. **§10 Randomization.** Object: DT18 risk plane with the mixture segment and the (.6,.4) certificate line (lab L7, mixing weight λ).
11. **§11 Utility and tails.** Objects: DT19 utility chord (lab L8, lottery spread); ✱ DT20 Allais strips; DT21 tail fill (lab L9, α). Hinge Deeper unchanged.
12. **§12 Inspect first, then allocate.** Object: DT22 contingent tree on the slot board (lab L10, tested item).
13. **§13 Practice and next steps.** Practice A–N (§8), decision record, readiness, annotated resources (add Berger, Elkan, Chow, scikit-learn API).

## 4. Foundational-visual decisions and drawing specifications

All drawings are inline SVG with labels on the objects, values in a reflowing text equivalent, and no card frames. At 390 px multi-panel drawings stack; at 768 px with 200% text no comparison may be pushed off-screen.

| ID | Place | Entities and data | What it must make visible |
| --- | --- | --- | --- |
| DT01 | §1 after the five objects are named | Square decision node "information x" → two action branches (release, quarantine) → circular chance nodes → four leaves with state, probability .92/.08 and loss 0/80/10/10 | The table is a tree: actions are chosen, states are not |
| DT02 | §1 after the weighted-average sentence | Two horizontal bars split into sound and faulty contributions: release 0 + 6.4, quarantine 9.2 + .8, with a total tick | Expected loss is a sum of probability-weighted cells |
| DT03 / L1 | §2 | Risk lines r<sub>release</sub>(p)=80p, r<sub>quarantine</sub>(p)=10 on p∈[0,1]; amber lower envelope; crossing at 1/8; controls: p slider and quarantine-cost slider (0–40) | The envelope switches where the lines cross; changing one cell moves the crossing |
| DT04 | §2 after the general Δ(p) | Three small static panels: crossing, parallel (no crossing), dominated row | Not every table has one interior threshold |
| DT05 / L2 | §3 | 2×2 grid, rows θ = low/high, columns X = 0/1, cell areas = joint masses .56/.14/.06/.24 at prior .3; the selected rule shades its error cells; row sums R(low,δ), R(high,δ); column view gives P(x)·r(δ(x)|x); controls: rule (4 options), prior | Procedure risk and conditional risk regroup the same cells |
| DT06 | §3 Deeper | Plane (R(low), R(high)); points always-low (0,1), always-high (1,0), follow (.2,.2), invert (.8,.8); prior iso-risk line; lower-left frontier | Dominance, admissibility and Bayes rules as geometry |
| DT07 / L3 | §4 | Demand masses at 0/2/10; cumulative staircase with τ = c<sub>u</sub>/(c<sub>u</sub>+c<sub>o</sub>) line; expected-cost polyline (10 at q=2, 9 at q=4, 6 at q=10 for c<sub>u</sub>=4, c<sub>o</sub>=1); control: c<sub>u</sub> | The τ line meets the staircase at the minimizing order |
| DT08 / L4 | §5 | Lines 8p, 2(1−p) and horizontal fallback .6 with region bands (boundaries .075 and .7); control: fallback cost | Abstention wins only where both predictions are worse |
| DT08b | §5 after Chow | Posterior bars (.5, .3, .2) with the line 1 − c<sub>r</sub> = .6 | Reject when the best class is not confident enough |
| DT09 / L5 | §5 | Six item tokens with savings −8.4, −5.2, −2, 6, 18, 38 as signed bars; slot boxes filled by the largest positive savings; totals 50.4 (2 slots), 44.4 (3); control: slots 1–4 | Scarcity couples items; negative savings never take a slot |
| DT10 | §5 | Capacity-4 bin; items sized 3, 2, 2 with savings 5, 3.5, 3.5; two packings (5 vs 7) | Sorting one score fails with unequal sizes |
| DT11 | §6 | Two group columns (.1, .3), pooled score .2 line; cost bars coarse 16 vs group-aware 14 | Calibrated can still be coarse |
| DT12 | §6 | Time arrow train → validate → freeze → test; validation scores on a probability line with labels; candidate thresholds with totals; frozen .10 (validation 50); test totals 40 vs 100 at .5 | The order of evidence |
| DT13 / L6 | §7 | Chance node "test" with branches positive .156 / negative .844, joint masses, posteriors 16/39 and 4/211, chosen actions, folded contributions 1.56 and 1.28 → 2.84; controls: prior, "commit before result" | Folding back a tree; information arriving too late |
| DT14 | §7 after EVPI | EVSI(prior) and EVPI(prior) curves on [0,1]; zero EVSI for prior ≤ 1/57 and ≥ 9/23; peak 49/8 at prior 1/8; marks at .08 (3.56) and .02 (.14) | Information has value only near the decision boundary |
| DT15 | §8 | Paired bars per group: G₁ .80 → .75, G₂ .30 → .05; reduction gap labelled; net benefit −3.5 and +6.5 | Baseline risk and benefit rank groups differently |
| DT16 | §9 | Probability line with threshold 1/8 and the interval [.08, .18]; release-risk band 6.4–14.4 against 10. Deeper panel: KL ball upper ends .139445 (ρ=.02) and .178249 (ρ=.05) | Worst case inside an ambiguity set |
| DT17 | §9 | Loss grid a₁=(0,10), a₂=(6,7) → subtract state-best (0,7) → regret grid (0,3), (6,0); worst entries ringed | Two criteria, two answers |
| DT18 / L7 | §10 | Plane with A(0,6), B(4,0), C(2.5,2.5); mixture segment; diagonal; certificate line .6x + .4y = 2.4; control: mixing weight λ | Randomization lowers the worst case; the certificate proves it |
| DT19 / L8 | §11 | √w curve, chord between 50 and 150, EU 9.659, certainty equivalent 93.301; control: lottery spread around mean 100 | Concavity puts the certainty equivalent below the mean |
| DT20 | §11 ✱ | Four probability strips (1%, 10%, 89%) for the Allais pairs, the common 89% slice highlighted and swapped | Independence: changing a shared consequence must not reverse a preference |
| DT21 / L9 | §11 | Loss masses sorted descending (100: .05, 10: .15, 0: .8); worst 1−α filled, splitting an atom; VaR 10, CVaR 55 at α=.9; control: α | CVaR fills exactly the tail mass |
| DT22 / L10 | §12 | Slot board under the two branches of a perfect test of item 4 (sound .8 → 34.4; faulty .2 → 62.4; 40 + price 1 = 41; tie with item 5); control: tested item | Information changes who gets the scarce slot |

Labs: ten, each with one or two controls plus reset, controls directly under the visual they change, no prediction gates. Static cases (DT04, DT06, DT10, DT14, DT17, DT20) are drawings, not labs.

## 5. Notation and colour

- Item state Y ∈ {0 sound, 1 faulty} in §§1–2 and §§5–7; θ is a model state that generates observations from §3 on. The bridge sentence in §3 says so once.
- Renames: reported probability **p̂** (was q in §6); mixture weight **λ** (was w); minimax ceiling **v** (was t; t stays the hinge threshold); groups **G₁, G₂** (§8); actions **a₁, a₂** (§9); rules keep A, B, C (§10); reject cost **c<sub>r</sub>**; class-weight factor **k**.
- Real subscripts everywhere (`<sub>`), never raw underscores in learner text; a rendered-text scan for "_" and "{" is part of the checks.
- Colour follows `visual-vocabulary.md`: amber = the selected action, envelope or result; pale neutral = fixed references (axes, thresholds given); cyan dashed = a comparison quantity. Action identities: release lavender (`#baa4e8`, circle markers), quarantine rose (`#dc99ad`, square markers), fallback pale neutral (triangle markers). States are carried by column labels and a hatch for "faulty", not by hue. No mint or green anywhere.

## 6. Code: scratch and library routes

Keep all 11 standard-library programmes unchanged, re-executed and byte-compared during implementation. Add `decision_threshold_sklearn.py` (scikit-learn ≥ 1.5): synthetic imbalanced data, logistic regression, the item loss as a scorer, and four rules compared on a held-out half. Probe values under scikit-learn 1.7.2, NumPy 2.4.4 (to be re-executed and stated with the executed versions): default 0.5 → mean loss 6.65; `FixedThresholdClassifier` at 0.125 → 5.855; `TunedThresholdClassifierCV` → best threshold .2585, held-out 5.575; `class_weight={0:1,1:7}` at 0.5 → 5.76; quarantine-all 10; release-all 8.36. The teaching point is that 1/8 is optimal for *calibrated* probabilities, and cost-aware tuning on validation folds compensates for miscalibration — it does not change the meaning of the cost table.

## 7. Implementation boundaries

Reading-flow components (`lesson-flow`, `LessonFlow.jsx`), topic-owned files only (`DecisionTheory*.jsx`, `decision-theory-*.css`, models, examples, topic file, public programmes). No shared reader component or CSS changes. Stable ID, URL and section anchors.

## 8. Practice plan

Keep A (handling 12, damage 60 → threshold .20), B (fallback .8 → regions .1 / .6), C (prior .1 → posteriors 4/13, 1/37), D (demand 1/3/9 → every q in [3,9]) and F (prior .02 → EVSI .14). Replace the leaking tasks:

| Task | New prompt core | Computed answer |
| --- | --- | --- |
| E′ | Groups .05 and .25 (equal size), constant score .15, damage 80, quarantine 15 | Coarse release-all 12; group rule (release .05, quarantine .25) 9.5 |
| G′ | Same test, prior .5 | Posteriors 8/9 and 2/11, both above 1/8: quarantine either way, EVSI 0 — highest uncertainty, zero action value |
| H′ | a₁=(1,9), a₂=(6,7); then rules A=(0,8), B=(5,0), C=(3,3) | Minimax loss a₂ (7), minimax regret a₁ (2); best mixture is pure C at 3 because A/B equalizing gives 40/13 ≈ 3.077; certificate weights (.6, .4) give A 3.2, B 3, C 3 |
| I′ | Losses 0/20/50 with masses .7/.25/.05 at α = .75 and .9 | VaR 20 at both; CVaR 26 and 35; mean 7.5 |
| J′ | G₁ .6 → .5, G₂ .2 → .05, avoided loss 40, cost 5 | Net benefit −1 and +1: choose G₂ |
| K′ | Sizes (4,3,3,2), savings (8,6,6,1), capacity 6 | Optimum 12 with items 2 and 3; largest-saving-first gets 9 |
| L′ | Capstone at price 6, then capacities 1 and 3 at price 1 | Price 6: test item 4 or 5 at 46 < 50.4 (tie-break item 4); capacity 1: no-test 68.4, best tested 58.2 (items 5/6); capacity 3: no-test 44.4, best 37.4 (item 4) |
| M′ | Flawed report; concrete repair at price 11 | Testing costs 51 > 50.4: keep the no-test rule |
| N (new) | Library route: handling 12, damage 60 | Threshold 12/60 = .2; a 0.5-threshold learner needs faulty weight 4; state why the tuned threshold may differ |

Every practice answer will be searched for in the body, captions, drawings and lab defaults (phrases and examples, not only numbers) before handoff.

## 9. Verification plan

Re-execute all programmes; byte-compare unchanged outputs; recompute every prose, caption and label number with a check script that also confirms each stated phrase occurs in source; rendered-text scan for raw underscores, braces and process language; browser checks at 1280, 390 and 768 px with 200% text (no page overflow, no clipped or overlapping labels, every lab's non-default states, keyboard); screenshots opened and inspected.

## 10. Questions for the independent design reviewer

- **R1.** Is the Elkan class-weight subsection (§2 Deeper) correct in stating that reweighting reproduces threshold moving only when the fitted probabilities shift by the odds factor, and is it placed well before the library programme in §6?
- **R2.** Should the vNM axioms and Allais (DT20) stay in core §11, or move to a Deeper block to protect the first pass?
- **R3.** Is DT14 (EVSI across priors) better placed after EVPI in §7 as planned, or after practice-like reflection on the zero-value case?
- **R4.** Do the renames (p̂, λ, v, G₁/G₂, a₁/a₂, c<sub>r</sub>, k) leave any remaining clash with prerequisites (Probability & Bayes, Random Variables) or with Entropy/f-divergences links?
- **R5.** Are ten labs at ≤2 controls sufficient, and is any planned lab better as a static drawing (or the reverse)?
