# Decision Theory — independent review of revision 3 (content and runtime)

Stable ID `decision-theory-risk-cost-sensitive-decisions`. Stage 4 independent review, 18 October 2026. The reviewer did not author the lesson or its design. The review was read-only on lesson source. The design under review is [design-r1.md](design-r1.md) plus [design-r2.md](design-r2.md), accepted in [independent-design-review-r1.md](independent-design-review-r1.md) ("Closure r2"). The author's record is [reading-flow-revision.md](reading-flow-revision.md).

**Reviewed source** (sha256, first 16 hex characters; working tree, uncommitted):

| File | Hash |
| --- | --- |
| `src/learn/data/topics/decision-theory-risk-cost-sensitive-decisions.jsx` | `27d6d10d39a6f1c3` |
| `src/learn/components/lesson-labs/DecisionTheoryLabs.jsx` | `feea902205d29e50` |
| `src/learn/components/lesson-labs/DecisionTheoryDrawings.jsx` | `35bd929141c57d0a` |
| `src/learn/components/lesson-labs/decision-theory-reading.css` | `6634e33fcf36d731` |
| `src/learn/data/decision-theory-library-example.js` | `9a1c9ad3159074a6` |
| `src/learn/data/decision-theory-examples.js` | `04b1459c773fb764` |
| `src/learn/data/decision-theory-models.js` | `d37146e3e6af263d` |

## Checks actually run by the reviewer

- **Programmes.** All 12 displayed programmes were extracted from the data modules and executed. The 11 standard-library programmes ran under Python 3.12.8 (`py -3.12 -B -I`); every stdout equals its printed Expected result. The scikit-learn programme ran in two scratch venvs outside the repository: scikit-learn 1.7.2 with NumPy 2.4.4, and scikit-learn 1.7.2 with NumPy 2.3.5. Both outputs equal the Expected result, apart from a trailing newline. The programmes are not separate files under `public/learn-assets`. Copy and Download come from the displayed `CodeBlock`, so a download is the displayed code by construction.
- **Independent recomputation.**
  - Every number in the body prose, figure captions and labels, lab readouts at their defaults, and the solutions to practice A–N was recomputed by hand or with `python -B`.
  - The KL ball, its reverse direction and the dual were computed with a scratch bisection and grid script: .139445 / 11.155604 and .178249 / 14.259957; reverse .145316 and .192844; the dual equals the primal.
  - Brier and log-loss values, KL(.1‖.2) = .036690, the certainty equivalent 93.3013 and the EVSI kinks (1/57, 9/23, peak 49/8, EVPI 35/4) were also checked.
  - Every value agrees with the page.
- **Author's numbers script.** `numbers-r3.py` was rerun: 202 checks, 0 failures, 0 leaks. It left no `__pycache__`.
- **scikit-learn API.** The current documentation was read: PyPI latest is 1.9.1, which matches the cited "read for version 1.9.1".
  - `TunedThresholdClassifierCV` was added in 1.5. Its `thresholds` parameter is an int giving a grid over the score range, it refits by default, and `random_state` acts only when `cv` is a float.
  - `FixedThresholdClassifier` uses `threshold="auto"`, which means .5 with `predict_proba`.
  - `FrozenEstimator` arrived in 1.6.
  - The programme passes no `random_state` with `cv=5`.
- **Build and browser.**
  - `vite build --outDir dist-decision-review` was run and served on 127.0.0.1:5853, after confirming that no listener held 5853 on 127.0.0.1 or ::1. The served bundle contained the new text.
  - The author's `browser-check-r3.cjs` was rerun unchanged at 1280, 390 and 768 px with 200% text. Each layout gave 26 figures and labs, 165 lab states, 0 problems, 0 errors, 0 overflow, a working keyboard arrow and 0 forbidden text.
  - A reviewer script checked the following:
    - all 11 internal lesson links resolve to existing anchors;
    - 0 empty headings;
    - 0 duplicated sentences;
    - the section index is complete;
    - Copy and Download are present.
  - It also captured these non-default states, each inspected by eye:
    - L1 at p = .15 with quarantine 15, and with quarantine 0;
    - L2 always-low at prior .5, and invert-signal;
    - L4 with fallback 0 and 1.6;
    - L6 with the action fixed before the result, at .08 and .3;
    - L7 at λ = .4;
    - L8 with spread 0;
    - L9 at α = .95 and .5;
    - L10 testing items 1, 5 and 6;
    - L3 at shortage cost .5.
  - Contact sheets of every figure and every lab's maximum state were inspected at all three layouts.
- **Cleanup.** The server was stopped: netstat shows no LISTEN on 5853, only TIME_WAIT. `dist-decision-review` is deleted. Scratch lives only under the session scratchpad `decision-review/`.

## Findings

### Material

**1. Correctness / design rule M1 — practice E is reproducible in lab L1, and the author's reachability claim omits it.**
- **Where:**
  - Practice E: `decision-theory-risk-cost-sensitive-decisions.jsx:245–247`.
  - L1: `DecisionTheoryLabs.jsx:36–37`, where p has step .005 on [0, 1] and quarantine cost has step 1 on [0, 40].
  - The author's claim: `reading-flow-revision.md`, "Lab reachability".
- **Evidence:** E uses release damage 80 and quarantine 15, exactly L1's fixed damage and a reachable cost. Setting L1 to p = .15 and quarantine 15 renders this readout, captured by the reviewer:

  > Release costs 12 and quarantine 15 … The lines cross at p = 15/80 = 0.188

  That is E's threshold (15/80 = .1875) and E's score-only answer, 12. Moving p to .05 and .25 gives the group-aware parts (4 and 15). Accepted rule M1 counts as leaked any state a lab control can reach that settles a practice answer. The record says that no lab state reproduces a practice's inputs, but it lists A, B, C, D, F–N and not E. This is also failure mode 8, a claim without an artifact behind it.
- **Fix:** give E a damage other than 80, so that L1 cannot reach it. Example: damage 60, quarantine 12, threshold .2, groups .05 and .25, score .15. The score-only rule costs 9 and the group-aware rule (3 + 12)/2 = 7.5. Recompute, rerun the leak scan for the new values, and correct the record's reachability list.

### Minor — correctness

2. **DT04 does not show three distinct possibilities.** `DecisionTheoryDrawings.jsx:146–152`, prose at jsx:62.
   - The middle panel, "parallel: no crossing" with (10, 50) vs (30, 70), is itself a case of one row dominating, the same as the right panel. "The three small plots show the possibilities" therefore shows only two.
   - The case that motivates Elkan's strict inequalities is missing: weak dominance or a tie at an endpoint, for example (0, 40) vs (0, 80), equal at p = 0.
   - Fix: relabel the middle panel "equal slopes: one row dominates", or replace it with an endpoint-tie case.
3. **Practice B departs from accepted design B″ without a record.** jsx:236–237 uses fallback .6, giving regions .1 and .8, while design-r2 B″ specified fallback .9, giving .15 and .7.
   - The new values are correct, and L4 cannot reproduce them, because it uses costs 8 and 2.
   - Fix: note the change and its reason in the author's record.
4. **The download filename differs from the instruction.** jsx:45 tells the learner to "Save a block as `decision_example.py`". The 11 standard-library programmes have no `file`, so Download offers `decision-theory-…-example-NN.py`.
   - Fix: either set `file` names or reword the instruction to "save each block under any name".

### Minor — learning experience

5. **Symbols used before they are introduced in prose.**
   - Y is introduced only in the DT01b column labels ("sound, Y = 0"), yet §3 (jsx:74) says "the item's state Y played above".
   - §4 reuses the demand symbol S for a class label: "1 − P(S = k)" at jsx:107.
   - DT16 labels "p₀ = .08" while the prose names P₀ = Bernoulli(.08).
   - Fix: add Y in §1 or §2 prose; use a new symbol, such as K or C, for the label; label DT16 "P₀: .08" or "reference .08".
6. **Colour roles.**
   - DT15 paints "net −3.5" for G₁ in amber (`DecisionTheoryDrawings.jsx:367`), although the caption reserves amber for G₂. Amber is the selection role.
   - DT11 colours the two groups with the release (lavender) and quarantine (rose) hues, but the caption never says that the hue marks each group's action.
   - DT04 also reuses the release and quarantine hues for generic rows.
   - DT18 draws rules A, B and C as identical circles, while design M5 specified ○ □ ◇. The letters still identify them.
   - Fix: paint G₁'s net in text colour; state the mapping in the DT11 caption; give DT18 its shapes.
7. **DT05 (L2) right-hand column numbers have no label.**
   - They are π(θ)R(θ, δ) (.14 and .06), and "sum" is the Bayes risk, but the drawing never names them. The readout does.
   - The "rescaled to height 1" companion strip promised in design-r2 M3 was not built. The row widths carry R adequately, so this is optional.
   - Fix: add a header "error area π(θ)R(θ, δ)" above that column.
8. **Small label defects seen in screenshots.**
   - DT01 at 390 px: the edge line runs through the "x" of "information x".
   - DT06 and DT06b: "always high" sits about .2 above its point at (1, 0) and, in DT06b, on the hull edge.
   - DT14: there is a tick at .4 but none at 9/23 or 1/57, although the caption cites both.
   - L1: the "release 80p" text is crossed by its own line.
   - L4 at fallback 0 reads "predict sound below 0 … predict faulty above 1". It is correct but awkward; "use the fallback everywhere (ties at 0 and 1)" would read better.
9. **Sentence in practice L.** jsx:267, "…the lower-number tie-break picks item 4, a gross value of 12." The final phrase dangles. Suggested: "…picks item 4; the test's gross value is 64 − 52 = 12."
10. **Recorded limit, confirmed.** At 768 px with 200% text, SVG labels render at roughly a third to a half of body size, smallest in DT12, DT17, DT20 and DT13. Every value is repeated in a caption or readout. This is the same accepted limit as the other Mathematics lessons, and it is not new.

## Verified clean

- **No other practice leak.**
  - Checked against the body, captions, labels, all 12 Expected results and all lab ranges: A (damage 50), B, C (accuracy .75), D (2/6/7), F and G (other tests), H, I, J, K, L, M and N. L1 at quarantine 16 shows .2, but it cannot reproduce N's damage 40.
  - L6 at prior .6 shows zero value with its own test, which is the DT14 teaching point; G's 9/11 and 3/17 do not appear.
  - The phrase scan for setup phrases, such as "groups .05 and .25" and "sensitivity .9", is clean outside §13.
- **Accepted design corrections are present.**
  - §10 states the complete class with finite states, closed and bounded below, and convexity from mixing. It covers zero-weight priors, the converse condition (a positive prior or a unique Bayes rule), and least-favourable priors with non-uniqueness (min(π, 1 − π, .2) = .2 on [.2, .8]). It also states that an equalizer Bayes rule is minimax over all randomized rules.
  - The Elkan class weights sit in §6 after label shift, with p = 1/(1 + γ), the odds-shift condition and the (1, 7) vs (1/7, 1) regularization caveat.
  - DT05 and the prose give π(θ)R(θ, δ) = .14 and .06, R = .2 and .2, and B = .20.
  - The tuned threshold .2585 (printed .259) is explained as miscalibration, using the reliability rows .120 vs .064 and .171 vs .077. The well-specified control .1226 (printed .123) is included, the requirement is scikit-learn ≥ 1.6, and there is no `random_state` and no "CV noise" wording.
  - Demand is S throughout §4. Off-palette colours are gone: every hex value in the CSS and JSX is in the vocabulary or a neutral, mint is absent, and the legacy CSS and figures files are unimported. No clashing .7 label remains.
- **Theorems and conditions.**
  - The Bayes threshold carries Elkan's reasonableness conditions, the zero-diagonal special case and its 1/9 trap, and the likelihood-ratio form with 0 < π < 1.
  - Admissibility of positive-prior Bayes rules.
  - Conditional minimization, with its "without restricting the others" and infinite-case caveats.
  - Quantile optimality with flat gaps, the squared-error decomposition and the integrability assumption.
  - Chow's rule, with the (K − 1)/K bound at the boundary.
  - Proper scoring: the Brier decomposition, log loss with excess equal to KL, and the link to Entropy §7.
  - The calibrated-but-coarse example.
  - EVSI is zero outside (1/57, 9/23) and peaks at 49/8, with 0 ≤ EVSI ≤ EVPI for a free signal. Blackwell garbling carries its unchanged-actions proviso.
  - The KL ball has the candidate first, the reverse direction differs, and the dual is correct.
  - The minimax certificate and the information-order counterexample (4.8).
  - The vNM axioms with uniqueness up to positive affine transformations; Savage; the Allais algebra .11u(1) − .10u(5) − .01u(0); a non-judgemental wording.
  - VaR and CVaR with atom splitting; the hinge formula with tie gaps; convexity with the fixed-law condition.
- **Symbol scheme.** γ appears only in §6 and practice N. β₀ and β₁ appear only in the logistic sentence. λ is the mixing weight (L7) and λⱼ the LP weights. w is used only for §11 outcomes and the L8 axis. η is the dual multiplier, φ the §4 Deeper rate and τ the quantile level. No stray `w` remains elsewhere in learner text.
- **Reading flow.**
  - The shared opening (summary, prerequisites, route) is in place, with a complete section index and Deeper blocks labelled where they begin.
  - Each figure precedes its walkthrough, and there are no card frames, banners or lab headings.
  - Every lab has one or two controls plus Reset under its drawing, shows output immediately, and has no prediction gate.
  - The FlowCheck in §1 is a comprehension check, not a lab gate.
  - Bridges into §§4–12 are explicit, and the prerequisite links (Probability and Bayes, Random Variables) and downstream links (Bayesian Inference, Calibration, Entropy, f-divergences, Causal, Dynamic Programming, Logistic Regression, Cross-Validation) all resolve.
  - No author or process wording reaches the learner. There are no raw `_ ^ { }`, no empty headings and no duplicated sentences.
- **Foundational drawings exist as real drawings.** These are DT01 (tree), DT01b (loss grid), DT02 (expected-loss bars), DT03 (threshold on a probability line), DT06 and DT06b (risk set with Bayes line and hull), DT18 (minimax point), DT19 (utility chord), DT21 (CVaR tail fill), DT09 and DT10 (capacity) and DT13 (test tree).
- **Section structure.** It matches the published revision 2 heading by heading, with additions. No earlier claim was found to be dropped or weakened in the sections compared, which were §§2, 3, 6, 7, 10 and 11.
- **Lab state correctness.** Every inspected non-default readout was recomputed and is correct: L9 at α = .95 gives VaR 10 and CVaR 100, and at .5 it gives CVaR 13; L10 item 1 gives 50.36; L3 at .5 gives order 2 at 1.6; L2 invert at .5 gives .8.

## Verdict

Not ready until finding 1 is closed. That needs a changed practice E, a rerun of the leak scan and a corrected reachability list in the record; only the leak and number checks need rerunning. Findings 2–9 are minor and can be fixed in the same pass, followed by a focused visual check of the affected figures at 390 px and at 768 px with 200% text. The numbers, programmes, API statements, theorem conditions and runtime otherwise pass.

## Closure (stage-5 corrections)

**Re-reviewed source** (sha256, first 16 hex characters):

| File | Hash |
| --- | --- |
| topic `.jsx` | `b5f27e98c15c2a56` |
| `DecisionTheoryLabs.jsx` | `00305a43185cb974` |
| `DecisionTheoryDrawings.jsx` | `3378698608969a96` |
| `decision-theory-reading.css` | `a086744ed536e8b8` |

The examples, library example and models files are unchanged (same hashes as above), so the earlier programme runs still apply.

**Finding 1: closed.** Practice E now uses damage 70 and quarantine 14. Recomputed:

- the threshold is 14/70 = .2;
- the score .15 is below it, so the score-only rule releases everyone at 70 × .15 = 10.5;
- the group-aware rule gives .05 → 3.5 and .25 → 14 (because 17.5 > 14), averaging 8.75.

None of 10.5, 8.75 or 3.5 appears elsewhere in the lesson, drawing, lab or programme sources.

The reviewer also checked independently which inputs each lab hard-codes and how far each control reaches, read from `DecisionTheoryLabs.jsx` lines 13–319:

- L1 keeps damage at 80 (quarantine 0–40 in steps of 1, p in steps of .005), so A (50/15), E (70/14) and N (40/8) are out of reach.
- L2 keeps accuracy at .8, so C (.75) is out of reach.
- L3 uses demand 0/2/10, so D (2/6/7) is out of reach.
- L4 uses costs 8/2, so B (6/3) is out of reach.
- L6 uses a test with sensitivity .8 and false-positive rate .1, so F (.9/.2) and G (.9/.3) are out of reach.
- L7 uses A = (0, 6) and B = (4, 0), so H's (0, 8) and (5, 0) are out of reach.
- L9 uses losses 0/10/100, so I (0/20/50) is out of reach.
- L10 uses the original six items, so L and M are out of reach.
- J and K have no lab, and the static drawings DT15 and DT10 use other values.

No lab can reach any practice's inputs. `numbers-r3.py` was rerun: 313 checks, 0 failures, 0 leaks, 12 lab–practice pairs compared.

**Findings 2–9: closed.** The source was read, and the following was seen in rendered screenshots at 390 px and at 768 px with 200% text:

- DT04's middle panel is the endpoint tie (0, 40) vs (0, 80), drawn as neutral solid and dotted lines, with a caption explaining it.
- Practice B's change is recorded.
- The run instruction no longer names a file.
- Y is defined in §1, §4 says "P(label = k)", and DT16 reads "P₀: .08".
- In DT15, only G₂'s net is amber. DT11's caption states its colours. DT18 draws a circle, a square and a diamond.
- DT05 has the header "error area π(θ)R(θ, δ)".
- DT01's "information x" sits clear of the edge. DT06 and DT06b put "always high" on two lines with a leader.
- DT14 labels its ticks 1/8 and 9/23 and marks 1/57.
- L1's "release 80p" label sits clear of its line.
- L4 at fallback 0 reads "use the fallback everywhere; it ties …".
- Practice L's sentence is repaired.

**Finding 10:** accepted as a recorded limit.

**Runtime.**
- A fresh `vite build --outDir dist-decision-review` was served on 127.0.0.1:5853; port 5853 was checked free first. The served bundle contains "Release damage is 70".
- `browser-check-r3.cjs` at 1280, 390 and 768 px with 200% text: each layout had 26 figures and labs and 165 lab states, with 0 problems, 0 errors, 0 overflow and 0 forbidden text, and the keyboard check passed.
- Nothing new broke in the corrected figures. In some captures the sticky site header covers part of a figure; this happens only in the screenshot, not on the page.
- The server is stopped (no LISTEN on 5853), and `dist-decision-review` is deleted.

**Verdict: accepted.** No material findings remain open.
