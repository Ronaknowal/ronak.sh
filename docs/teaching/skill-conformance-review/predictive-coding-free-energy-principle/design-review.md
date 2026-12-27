# Design review: Predictive Coding & Free Energy Principle (row 32)

Reviewer: independent design reviewer, Neuro round 40 (27 December 2026). Reviewed `research.md` (stage 1) and
`pilots/` in this folder against the nine checks of the neuro design brief, "Ownership, wave five" and the carried
rules. The coordinator has already ruled on open question 1 (Bogacz 2017).

## Verdict

**REQUIRED CHANGES: 8.** This is an excellent design.
- The three claim classes (derivation, model, contested principle) are kept apart and drawn as a ladder.
- Free energy is in nats, and the dropped constant is derived rather than hidden.
- The point-rule failure gets its own derivation, which I checked, and its repair.
- The active-inference loop is shown to be a proportional controller.
- The evidence section is a design question, with adaptation as the rival.

The most important required change is applying the coordinator's Bogacz ruling. The design currently cites Bogacz
2017 in about a dozen places (required 1). The rest: page length, the error measure fixed in advance, symbols and
prerequisites.

## Hand checks

- **D7, the 3× threshold: correct, [ours].**
  - The rule rests where σ_χ² = σ_χ⁴(s² + σ_y²)/(σ_χ² + σ_y²)². Dividing gives (σ_χ²)² + (σ_y² − s²)σ_χ² + σ_y⁴ = 0.
  - The discriminant factors as (s² − 3σ_y²)(s² + σ_y²), so real roots exist only for s² ≥ 3σ_y².
  - The drift ⟨(χ̂ − χ_p)²⟩ − σ_χ² is negative just above 0, positive between the roots and negative above the larger
    root. So 0 and the larger root are stable and the smaller root is not.
  - At s² = 4σ_y² the larger root is 2.618σ_y² (pilot 2.551). At 8σ_y² it is 6.854 (pilot 6.762).
  - The Laplace repair: at σ_χ² = s², s⁴/(s² + σ_y²) + s²σ_y²/(s² + σ_y²) = s². That is exact.
- **D8, active inference = P control: correct.**
  - At rest ε_y = ε_χ, so χ̂ = xσ_χ²/(σ_χ² + σ_y²) and ε_y = x/(σ_χ² + σ_y²).
  - That gives an offset of push·(σ_χ² + σ_y²)/k_helm. The pilot's 0.550 and 1.000 match.
- **D4/D5, free energy in nats: correct.**
  - 𝓕 = −ln p(y) + KL ≥ −ln p(y).
  - A point q has entropy −∞, so 𝓕 = −ln p(y, χ̂) + an infinite constant that does not depend on χ̂.
  - The Laplace entropy is ½ ln(2πe × variance).
  - The pilot ordering is consistent: −ln p(y) 3.237 < best Gaussian 3.264 < Laplace 3.292.
- **Practice answers, not in the body:**
  - P1 settles at 6.6, with both errors equal to 0.8.
  - P3 gives 3.732 for the point rule and 5 for the Laplace rule. The body gives the formula, not these numbers.

## Required changes

1. **Apply the coordinator's Bogacz 2017 ruling throughout. It is not yet applied.** Bogacz 2017 is named nowhere, and
   every claim drawn only from it goes. Specifically:
   - (a) **Answer 6:** remove "Bogacz 2017, eq. 34: 'C₁'". D5 derives the infinite constant itself, marked [ours,
     derived].
   - (b) **Answer 7:**
     - remove "Bogacz eq. 20" and the Friston variance-floor line ("the minimum value of 1, as Bogacz reports");
     - **the floor** stays as our own rival (a variance floor, [choice]), with no attribution;
     - the Oliviers et al. 2024 sentence stays.
   - (c) **Answer 3 and pilot 1:** "Bogacz's own toy" (u = 2, χ_p = 3, y_pred = χ²) comes from the refused document,
     so it goes entirely, unattributed copies included.
     - Answer 3 uses the ferry numbers instead (σ_y² = 1: mode .933, mean .880).
     - E5's cross-check against "ϕ ≈ 1.6, his Exercise 2" is dropped.
   - (d) **The remaining citations come off:**
     - §2's quote ("challenging for a simple biological system");
     - D1's, D2's, D4's and D6's equation citations, which are derived on the page;
     - D2's "Bogacz notes oscillatory tendencies", which becomes our own observation from pilot 1 if kept;
     - §3.7's "Bogacz eqs. 19–21, 25";
     - §11's "Bogacz's ϕ, θ";
     - the arm name "Bogacz's rule", which becomes **the point rule**.
   - (e) **The error-node circuit** is cited to Oliviers et al. 2024 (eqs. 14–15, read in full). The ledger's (B) row
     becomes "refused: not read, not cited".

2. **Page length (question 4): shrink these.**
   - (a) **§1, residual coding:** one figure (F3) and one table. Reduce E1 to correlation {.5, .95} × reading noise
     {0, .5, 1, 2} × B {3, 5}. R1–R3 stay. F2 (the retina) stays as the biology.
   - (b) **§8, the backprop link:** a short Deeper section with F12 and one table (E6). It must say plainly that W_outᵀ
     is still used on the error wires.
   - (c) **§10, the published record:** Parras, Solomon and Walsh stay in the text with their conditions. Summerfield,
     Todorovic & de Lange, Horváth & Winkler, Keller, Kok and Garrido go into one compact table: finding, method,
     species, condition.
   - (d) **Labs:** Lab C stays as deeper-optional, as planned.

3. **The frequency counter's error measure (question 6): fixed beforehand.**
   - The response is the **Euclidean length** of (one-hot tone − predicted shares), as piloted and as D9 defines it.
     It is fixed now, for all three models' contrasts.
   - One Deeper sentence says the many-standards contrast depends on this choice, citing the hand-worked absolute-error
     case as [ours, derived], which gives 0.
   - No second measure is run.

4. **Symbols (question 8; recorded in neuro-terms.md, round 40).**
   - (a) **𝓕 (script) is accepted** for the free energy, written "the free energy 𝓕" at first use in each section,
     like 𝒥 in round 28. F stays N4's.
   - (b) **χ as a scalar hidden cause is accepted**, with χ̂ and χ_p, in N20's sense. Round 26's "bare χ unused" is
     restated: bare χ is used only in N20's sense of a hidden state or cause, as in rows 23 and 32. The aperiodic
     exponent stays χ_ap.
   - (c) **Accepted:** k_horn, ε_y, ε_χ, σ_χ², σ_y², y_pred(χ), B, a_helm, k_helm, η_syn.
   - (d) **The Hessian H** in D3 and D5 is written "the curvature" (the second derivative of −ln p(y, χ)) in words. H is
     N7's frequency response and row 28's entropy.
   - (e) **§8's W₁, W₂** become **W_in, W_out** (rows 30 and 31).
   - (f) **D9's U and c**, the share a tone uses and the cross-tiring share, are in words. U is N21's share and c is the
     criterion.
   - (g) **E1's ρ** (the correlation of successive readings) is in words. ρ is N5's; round 31 also writes correlation
     in words.

5. **The 3× threshold (question 5): keep the closed form, marked [ours, derived].**
   - State its conditions: linear reading, known χ_p and σ_y², batch average with online noise around it.
   - Print it only after the shipped check program confirms the roots numerically, as planned. My hand check above
     agrees.
   - The page need not say whether anyone has published it. "[ours]" is the honest mark.

6. **Sources other than Bogacz.**
   - (a) **The refused philosophy paper (question 2)** is named nowhere, as the source log already says. Keep it so.
   - (b) **Parras et al. 2017:** iPE table values are printed only after a page-image check. If the page image cannot be
     reached, print only the prose values with their conditions, as planned.
   - (c) **Friston 2022's reply:** named by title only. The page says that the reply exists and is not summarised here,
     and attaches no claim to it.
   - (d) **Friston 2008 (PMC2660582)**, the catalogue's source, returned 500, so it is unavailable. It may appear only in
     Further learning as "not read by us".
   - (e) **Every abstract-only source** (Friston 2005, Bastos, Solomon, Todorovic) stays limited to its abstract's
     words.

7. **Time step and the curvature-bounded step.**
   - The step check (E2, E3 and E7 at dt/2) is kept.
   - Report the count of settles that hit the curvature bound per σ_y² level.
   - The fixed-step run-away stays on the page as the first version's finding (pilot 3: RMSE 13.1 at σ_y² 0.05), as
     planned.

8. **Drawings.**
   - F5 must show the tonic unit and the sign on every wire, with no cell-type claim, because the circuit now comes from
     Oliviers et al.
   - F16, the claim ladder, must put the Aguilera et al. condition ("fully symmetric agent-environment interactions")
     and Biehl et al.'s counterexample result on the principle rung, and Parras/Solomon/Walsh on the model rung, each
     with its condition.

## Rulings on the remaining questions

- **Question 3, the ferry world: accepted.** N16's towing tank is a model hull in a tank measuring drag. The ferry is a
  crossing in fog in which distance is read from sound. Different objects and different mechanisms, so one sentence in
  neuro-terms is enough.
- **Question 7, State Estimation as a prerequisite: not added.** It is already a prerequisite of Neural Population
  Dynamics, which this page lists, and the Kalman step is reminded with a link (F8, H3).
- **Budget:** 20 processor minutes, ask at 16. Accepted. The E1 cut in required 2 lowers it.

## The checks the coordinator asked for

- **Claim classes kept apart:** yes. Answer 11, §11 and F16 keep derivation, model and principle in separate words
  throughout.
- **Mixed evidence quoted with conditions:** yes. Parras (anaesthetised rat and awake mouse, cascade and many-standards
  controls), Solomon (macaque V1/V4 and human EEG, abstract) and Walsh (review). Required 2(c) keeps the others with
  their conditions in a table.
- **Parras table on a page image:** required 6(b).
- **Free energy in nats, dropped constant explained:** yes (D5 and the "Not heat" box), once Bogacz's C₁ attribution
  is removed (required 1a).
- **Budget:** accepted.

## The nine checks, briefly

- **Correct and complete:**
  - Every catalogue item is placed: hidden cause; predictions and residuals; objective and iterative inference; free
    energy without heat; perception, learning and action; evidence and falsifiability.
  - The visual question, "What changes when an unexpected observation arrives?", is Lab B.
  - The practice solves an inference example and critiques a claim.
  - Both misconceptions are covered.
- **Order:** residuals → one cause → settling → mode and time → hierarchy → free energy → learning → (backprop) → action
  → evidence → claim classes. Each step has a bridge and a need.
- **Overlap:** Bayesian, VI, State Estimation, Hebbian, row 31, sampling, plasticity and N13 are linked. Row 31's
  handover is owned here in a Deeper section. Contrastive Predictive Coding gets one disambiguating sentence.
- **Pictures and labs:** F1–F16 cover every object and process. The four labs play at once and come from saved finals
  or exact formulas.
- **Evidence:** required 1 and 6. No patient, device or experience claims.
- **Practice:** answers are not in the body (P1 and P3 checked). P6 is run once.
- **Fit:** required 4.
- **Neuro evidence:**
  - Markers are present.
  - The rivals are not softened: send raw, subtract the mean, the clean-air weight; the prior alone, invert the
    reading, the straightened average; the counted rule and the floor; P control; adaptation alone and the frequency
    counter. The grid posterior is a limit.
  - Failed lines are carried to the opening, the answer, the table and Readiness.
- **One course:** recorded in neuro-terms.md, round 40.

## Optional suggestions

- Lab A could mark the Laplace q's width on the posterior, so the reader sees what the point rule throws away before
  §7 explains why it matters.
- F13 could overlay the active-inference and P-control trajectories at σ_χ² = 10. That is the case with the largest gap,
  and it shows where the descriptions part.
