# Decision Theory — reading-flow design r2 (corrections to r1)

Stable ID `decision-theory-risk-cost-sensitive-decisions`. 18 October 2026. [design-r1.md](design-r1.md) remains the base; where the two differ, **r2 wins**. This revision answers [independent-design-review-r1.md](independent-design-review-r1.md) (M1–M5, m1–m15, R1–R5). Content and implementation have not started; the published lesson is unchanged.

Evidence:
- [design-fixtures-r2.py](design-fixtures-r2.py), output in `design-fixtures-r2.stdout.txt` (Python 3.12.8). Sections A–T reproduce r1's output line for line; section U holds every new or changed number below.
- [research/decision-sklearn-probe-r2.py](research/decision-sklearn-probe-r2.py), output in `research/decision-sklearn-probe-r2.stdout.txt`. It was executed under scikit-learn 1.7.2 and NumPy 2.4.4; the reviewer's rerun under NumPy 2.3.5 gave identical values. The probe now lives in the topic folder rather than in session scratch (failure mode 8).

## M1 — no practice answer may appear anywhere on the page

**Rule adopted.** A practice value is "leaked" if its answer, or a phrase or example that settles it, appears in any of these places:

- the prose, captions or drawing labels;
- a programme's printed Expected result;
- a lab's default state or any state a lab control can reach.

**Leak check.** The content-phase check script will:

1. Search the rendered text and every `expected` string for each answer value, in exact and decimal forms.
2. Search for each practice's distinctive setup phrase (for example "groups .05 and .25").
3. For each lab, enumerate the slider steps and options and confirm that no reachable state reproduces a practice's inputs.

The 11 programmes stay byte-unchanged; their printed "changed case" blocks answer the *old* practice values, which are all replaced. Every kept practice now uses new numbers.

| Task | New prompt core (r2) | Computed answer (fixture U) | Why it cannot leak |
| --- | --- | --- | --- |
| A″ | Handling 15 in either state, damage 50; decide at p = .25, .30, .35 | Threshold .3; release 12.5 vs 15; tie at 15; handle (17.5 vs 15) | The programme prints .15 with costs 9 and 12. Lab L1 fixes damage at 80. |
| B″ | FN 6, FP 3, correct 0, fallback .9 | Predict sound below .15, fallback on [.15, .7], faulty above .7 (ties at both ends) | Lab L4 uses FN 8 / FP 2. |
| C″ | Prior high .2, signal accuracy .75 | Posteriors 3/7 (X=1) and 1/13 (X=0); always-low Bayes .2 beats follow-signal .25 | Programme and lab L2 use accuracy .8. The label-shift sentence keeps likelihood ratio 4, which differs from .75/.25 = 3. |
| D″ | Demand 2, 6, 7 with masses .5, .3, .2; underage = overage = 1 | Every q in [2, 6] minimizes, with value 2.2 (2.5 at 6.5, 3.2 at 1) | The programme prints the 1/3/9 case. |
| E′ | (r1) Groups .05 and .25, score .15, damage 80, quarantine 15 | 12 vs 9.5 | — |
| F″ | Prior .05, test sensitivity .9, false-positive rate .2, price 2 then 1 | Posteriors 9/47 (quarantine) and 1/153 (release); after-test risk 2.75 vs 4; EVSI 1.25; price 2 → 4.75, do not buy; price 1 → 3.75, buy | DT14 and lab L6 use sensitivity .8 / FPR .1. The .02 mark is removed from DT14. |
| G″ | Prior .6, test sensitivity .9, false-positive rate .3 | Posteriors 9/11 and 3/17, both above 1/8: quarantine either way, so EVSI is 0 | It uses a different test from DT14 and L6. The misconception is now worded generically (below). |
| H′, I′, J′, K′ | (r1) | (r1) | Checked: none of their values appear in the body, the programmes or any lab state. |
| L″ | New six items (.05, .10, .15, .25, .40, .55), one perfect test at price 1, two slots; then one slot | Two slots: no test 64; testing item 4 or 5 gives 53 (tie-break item 4); gross value 12. One slot: no test 86; best 72.6 (items 5/6 tie) | The structural change removes reliance on the body's 10.4 / price-12 numbers. Lab L10 uses the original items. |
| M″ | Flawed report; concrete repair on the new items at price 13 | Tested 65 > no test 64: keep the no-test rule | Not derivable from the body; L″'s gross value lives only inside L″'s hidden solution. |
| N″ | Library route with handling 8 and damage 40 | Threshold .2; a 0.5-threshold learner needs faulty weight 4 — exact only if the fitted probabilities shift by that odds factor | New table, unlike A″. |

Misconception wording, replacing r1's G′ phrase: "Information is most valuable when the prior is most uncertain." The counterexample is shown only with the lesson's own test in DT14, at priors the practice does not use.

Lab ranges: L2 is fixed at accuracy .8, with the prior on a .05 grid. L6 is fixed at sensitivity .8 / FPR .1, with the prior on a .01 grid. Neither can reproduce C″, F″ or G″, because those use different tests.

## M2 — ideas in their teaching order

- **§3 Deeper keeps only dominance and admissibility.** DT06 shows the four rules as points and the prior's iso-risk line, without the hull. The positive-prior half of the admissibility proof stays.
- **New §10 Deeper, after the (.6, .4) certificate:**
  - "The state weights that certified 2.4 are a prior nature would choose." Least-favourable priors are not unique: for the four signal rules, the minimum Bayes risk is min(π, 1 − π, .2), which equals .2 for every π in [.2, .8] (fixture U).
  - Follow-signal is Bayes for such a prior and has constant risk (.2, .2), so it is minimax over **all randomized rules**.
  - The finite complete-class statement, with its conditions: finite Θ, randomized rules, and a risk set that is convex, closed and bounded below; the prior may put zero mass on some states.
  - Conversely, a Bayes rule is admissible when the prior is positive on every state or the Bayes rule is unique.
  - DT06 returns there with its convex hull and the admissible lower-left frontier.
- **Elkan class weights move from §2 to §6**, directly after label shift and before the library programme. Reweighting is an artificial prior shift: posterior odds are multiplied by the weight, which is the label-shift mechanism just taught. §2 keeps one sentence that names the general four-cell threshold, together with Elkan's reasonableness conditions: C₁₀ > C₀₀ and C₀₁ > C₁₁ (m4).

## M3 — DT05 labels the right quantity

The cell areas are the joint masses (.56, .14, .06, .24 at prior .3).

- **Row sums:** the selected rule's error mass in row θ is π(θ)R(θ, δ). For follow-signal this is .14 and .06.
- **Fixed-state risk:** R(θ, δ) is shown as row error mass ÷ row mass, giving .2 and .2. A companion strip draws each row rescaled to height 1.
- **Column sums:** these give P(x)·r(δ(x) | x).
- **Grand total:** the total error mass is B(π, δ) = .20.
- **Prior control in L2:** the caption says the prior changes the row heights, and therefore B, but not R(θ, δ). This is now the stated purpose of L2's prior control (m11).

## M4 — the library route teaches calibration, not CV noise

Probe facts (the probe file is cited above):

- **Misspecified data** (`make_classification`, which has cluster structure and `flip_y` label noise):
  - The tuned threshold is .2585.
  - Held-out mean loss: default 0.5 gives 6.65; fixed 1/8 gives 5.855; tuned gives 5.575; class weight 1:7 gives 5.76.
  - Reliability near the threshold: scores in [.10, .15) have mean .120 but fault rate .064; scores in [.15, .20) have mean .171 but fault rate .077.
  - Class weight 7 shifts the intercept by 1.6947 and changes coefficients by up to .3872. It agrees with the 1/8 rule on 93.95% of decisions.
- **Well-specified control** (logistic data, n = 40,000):
  - The tuned threshold is .1226 ≈ 1/8.
  - Fixed 1/8 gives 5.876 and tuned gives 5.8865.
  - The intercept shift is 1.9442 ≈ log 7 = 1.9459, the maximum coefficient change is .0117, and the two rules agree on 99.64% of decisions.

Narrative:

- 1/8 is optimal when the reported probability is the actual fault probability.
- Below about .2, the misspecified model's scores overstate risk, so quarantining at 1/8 pays 10 for items whose true risk is about .07. Cost-aware tuning on validation folds compensates for that miscalibration. It does not change what the cost table means.
- The programme prints the reliability table and the control, and links Calibration & Conformal Prediction for repairing the probabilities instead of the threshold.
- "CV noise" is dropped as an explanation, and the call omits `random_state`, which acts only with a float `cv`.
- `thresholds=200` is described as a finite grid over the score range.

Other changes:

- **Requirements:** scikit-learn ≥ 1.6, because of `FrozenEstimator`. Both threshold classes date from 1.5.
- **L2 regularization note (m4):** with the default C = 1, `{0: 1, 1: 7}` and `{0: 1/7, 1: 1}` are not identical fits.
- **Scope (m13):** the programme is marked optional. Cross-validation and logistic regression are defined in one line each, with links to the ML lessons that own them.

## M5 — colour roles

Proposed line for `visual-vocabulary.md` (coordinator-owned):

> Decision Theory uses action identities lavender `#baa4e8` (release, circle), rose `#dc99ad` (quarantine, square) and coral `#e79584` (fallback, triangle). Selection is an amber `#edc267` outline or envelope that keeps the identity fill; cyan `#97bfca` dashed is a comparison quantity; pale neutral `#ded5bf` is reserved for fixed references (axes, given thresholds).

Other entities carry identity without new hues:

- **States** (sound and faulty) are columns and rows labelled by name; faulty cells are hatched.
- **Groups G₁ and G₂ in DT15** are identified by position and label. Untreated risk is a hatched outline bar and treated risk is a solid neutral (`#8f8b84`) bar, with the reduction marked by a cyan dashed bracket.
- **Rules A, B and C in DT18** are letter-labelled markers (○, □, ◇) in text colour. The selected mixture point and segment are amber.
- **Fallback no longer uses pale neutral.**

CSS inventory to replace in `decision-theory-labs.css`:

- mint `#78cfab` (lines 4 and 169) and `const mint` in the JSX → removed;
- amber `#e8b44a` → `#edc267`;
- blue `#75b7ed` → cyan `#97bfca` where it marks a comparison; otherwise the action identity hue;
- green-tinted greys `#475248`, `#414b45`, `#424a43`, `#6a756c`, `#56605c` → neutral greys from the shared theme.

The content phase will scan the CSS and JSX for every hex value against this list.

## Minor findings

| # | Disposition |
| --- | --- |
| m1 | Wording becomes "a least-favourable prior, for example .5". The minimax claim covers all randomized rules (see M2). |
| m2 | Complete-class conditions are stated as in M2. |
| m3 | The ball is D(Q‖P₀) ≤ ρ with the candidate Q first, matching the argument order in Entropy and f-divergences. Its worst-case p is .139445 at ρ = .02 and .178249 at ρ = .05; the reverse direction gives .145316 and .192844. The dual inf<sub>η>0</sub> ηρ + η log E<sub>P₀</sub>[e<sup>L/η</sup>] gives 11.155604 and 14.259957, equal to the primal values. The multiplier is called η, and Entropy is linked for KL. |
| m4 | Done, with the correct Elkan conditions and the regularization note. |
| m5 | Demand becomes **D** in §4. The §4 Deeper fault rate becomes **φ**. α is defined locally as the CVaR level, and the hypothesis-test link says "test level" in words. p̂ is defined as a *reported* probability that may be miscalibrated, distinct from Hypothesis Testing's sample proportion. λ (mixing weight) gets a one-line definition. |
| m6 | EVSI is piecewise linear with kinks only at 1/57, 1/8 and 9/23, so its maximum, EVSI(1/8) = 49/8, is exact. EVPI = min(80p, 10) − 10p is drawn with fixture values 70/57, 35/4 and 140/23 at those kinks. DT14 sits right after the zero-action-value paragraph in §7 (R3). |
| m7 | N″ uses a new table (handling 8, damage 40). |
| m8 | Cite Rockafellar & Uryasev (2000, *Journal of Risk*) with the 2002 general-distribution paper. Convexity is only mentioned, not claimed beyond its stated condition. |
| m9 | Wording: "Expected utility is a normative model; the common Allais choices violate its independence axiom." No judgement of irrationality. |
| m10 | Two foundational drawings added. **DT01b**: the loss table as a cell grid whose four cells are DT01's leaves, joined by matching outlines. **DT11b** in §6: expected Brier and log loss as functions of p̂ at true p = .1. Brier: .0925, .09, .10, .13 at p̂ = .05, .1, .2, .3. Log loss in nats: .345737, .325083, .361773, .441405. Both minima are at p̂ = p, and the excess at .2 equals KL(.1‖.2) = .036690. |
| m11 | L5 becomes a static two-panel drawing (2 vs 3 slots: 50.4 vs 44.4). Nine labs remain. L2's prior role is stated (M3). |
| m12 | DT10 caption: "Sorting by saving fails here; no single score proves optimality in general." The K′ solution notes that ratio order ties (2, 2, 2), so ratio-greedy can also reach 9. |
| m13 | See M4. |
| m14 | Chow bridge: "This is the §5 fallback with symmetric 0–1 costs over K classes." Never reject when c<sub>r</sub> ≥ (K−1)/K, which is 2/3 for K = 3 and 1/2 for K = 2. Example: (.5, .3, .2) with c<sub>r</sub> = .4 → reject, since 1 − .5 > .4. |
| m15 | Executed versions are recorded per run: fixtures under Python 3.12.8; probe under scikit-learn 1.7.2 / NumPy 2.4.4, plus the reviewer's NumPy 2.3.5 rerun. |

## Reviewer answers adopted

- **R1:** class weights move to §6, and the condition is stated as verified.
- **R2:** the vNM axioms, Savage and Allais (DT20) move to a Deeper block after the certainty equivalent. One core sentence says expected utility rests on stated axioms and links that block.
- **R3:** DT14 goes after the zero-value paragraph.
- **R4:** renames as in m5.
- **R5:** nine labs, with L5 now static.

## Reading-order changes relative to r1

- **§2:** threshold derivation, small multiples, the named general threshold. No class weights here.
- **§3:** DT05 with corrected labels, DT06 as points, dominance and admissibility only.
- **§6:** calibration → DT11 → DT11b propriety → frozen evaluation DT12 → label shift → class weights (Elkan) → optional library programme with reliability table and control.
- **§7:** test tree → EVSI/EVPI → zero-value paragraph → DT14.
- **§10:** certificate → Deeper on least-favourable priors, complete class and DT06's hull.
- **§11:** utility chord → core axiom sentence → Deeper vNM/Allais (DT20) → tails.
- **Labs (nine):** L1, L2, L3, L4, L6, L7, L8, L9, L10, each with at most two controls.
