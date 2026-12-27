# Design review: Neural Population Dynamics & Latent-State Models (row 25)

Reviewer: independent design reviewer, Neuro round 30 (27 December 2026). Reviewed `research.md` (stage 1) and
`pilots/` in this folder against the nine checks of the neuro design brief. Ownership with row 23 and the shared
`lds.py` are settled here.

## Verdict

**Not yet approved: 8 required changes.** The design asks the catalogue's question, "Is the trajectory produced by
internal dynamics or changing inputs?", and answers it properly. Two identical average paths are built from different
mechanisms, the trap is shown, and residual dynamics with an instrument and a kick get out of it. The derivations are
right, and the honest failures (the weak instrument at 200 trials, a possible tie in C) are planned for. The required
changes are the world, ownership of the shared code, symbols, one by-construction line, and a precise statement of
when the instrument fails.

## Ownership with row 23, settled

| Row 23 owns | Row 25 owns |
|---|---|
| the Kalman filter, the RTS smoother, EM for the LDS | the input term, dynamics vs static vs input |
| identifiability (similarity transform), observability, surprise checks | the two scores (co-smoothing vs forecasting) as a test of dynamics; the trial average as rival and partner |
| `lds.py` (published by row 23) | residual dynamics, the errors-in-variables bias, the instrument, the kick test |
| | switching and flow-network latent models; fixed points of a fitted flow; the list of coordinate-free readings |

- **The shared code.** Row 23 publishes `public/learn-code/state-estimation/lds.py`. Row 25 copies it byte for byte,
  tests the copy for equality, and runs every filter, smoother and EM call through it. Row 25's own pilots/lds.py does
  not ship.
- **The input term.** To avoid a fork, row 23's lds.py takes an optional additive input sequence (default none).
  Row 23 tests it, and its page does not need to teach it. Row 25's own code holds only what is new here: the residual
  and instrument steps, jPCA, the switching model, the flow network and the fixed-point search.
- **Identifiability.** Row 25 links row 23's similarity-transform result and lists the coordinate-free readings (its
  §9) without proving the transform again.

## Hand checks

- **The instrument (6.4): correct.**
  - In the scalar case, Cov(r̃_{t+1}, r̃_{t−1}) / Cov(r̃_t, r̃_{t−1}) = a²Var(r)/(a Var(r)) = a when e is white and
    independent of r.
  - The pooled estimator stays consistent over non-stationary residuals. Each time step satisfies
    Cov(r_{t+1}, r_{t−k}) = A Cov(r_t, r_{t−k}), because w_t is independent of r_{t−k}, and sums keep the identity.
  - The least-squares flattening a·Var(r)/(Var(r) + Var(e)) is right.
- **When the instrument fails (the dragged world at 200 trials, gusts .01).** This is a **weak instrument**.
  - The residual's own spread there is σ_w²/(1 − .85²) = 3.6 × 10⁻⁴ (SD ≈ .019). By my rough estimate, the projected
    counting noise is several times larger.
  - So Cov(r̃_t, r̃_{t−1}) is small next to its own sampling error, and inverting it amplifies that error. Hence the
    modulus of 3.0.
  - In the free swing the residual grows (modulus ≈ 1), so the instrument is strong.
  - The page says this as a condition: the instrument needs the lagged covariance to stand clear of its sampling
    spread. Required 4 asks for a printed diagnostic.
- **The dragged world's .90–.95 against .85.** This upward error is not explained in the design. It is not the usual
  weak-instrument pull towards least squares, which is lower (.06–.11). Required 4.
- **The jPCA result.**
  - B1 ("rotation score ≥ .85 in both worlds") is **true by construction**. 6.2 makes the two worlds' average paths
    identical, and jPCA reads only averages.
  - It is a check, printed as such (round 7 rule), not a finding. Calling it "the trap is real" is fair only in that
    sense.
  - B2 (the whole-trial model without input is fooled) is a genuine result: the single trials could have informed the
    fit, and the pilot says they did not.
  - Required 5 sets the wording.
- **Eigenvalue arithmetic (6.1): correct.** Half-life 0.05 s × ln 2/(−ln .99667) = 10.4 s; period 2π × 0.05/0.1047 =
  3.0 s.
- **Same averages (6.2): correct.** The caveat that averaged rates differ slightly through exp is stated.

## Required changes

1. **A new world.**
   - Row 27 holds the playground swings, and rows 23 and 24 moved off swings for that reason. "The swing and the
     pinwheels" cannot ship.
   - The new world must carry the same contrasts:
     - coasting after one push against being walked along the same path by a hand;
     - a hidden two-number state seen through many noisy counters;
     - a state-dependent pump for experiment C.
   - Check it against every entry in "Worlds taken", including rows 23 (punchbag), 24 (dining hall), 26 (shoe pod),
     27 (swings) and 28.
   - It must not be N21's ring of sensors around a turning source.
   - Redraw D3, D7 and D11, and rename "pinwheels" throughout.
   - The tissue parallel and every pilot number are unchanged: the simulation's equations stay as they are.

2. **Ownership and the shared lds.py:** as settled above. The finals run through the copied row-23 file, and the
   pilots are re-run through it once before the finals as a program check.

3. **Symbols: follow row 23's page-bold rule, which extends to this page** (recorded in neuro-terms.md, round 30).
   - The hidden state is bold **χ_t**, not x_t. Bare x is taken, and row 23 is the model this page starts from.
   - Matrices: **𝐀, 𝐐, 𝐂, 𝐝, 𝐑, 𝐰_t**. Readings: **𝐲_t** = √(K + 3/8).
   - The input is bold **𝐮_t**. Bare u is N5's, and the page-bold rule keeps the two apart; say so once.
   - The residual is **χ̃_t** and the observed residual **𝐲̃_t**. r_t is not used, since r is N3's distance.
   - The coordinate change is **𝐓**, as in row 23. M is round 3's merged cells.
   - **Eigenvalues stay in words**, as in row 23: "shrink per bin" and "turn per bin". Use no μ_j (μ is row 24's input
     mean) and no m or α (N5's and N3's) in 6.1.
   - 6.4's scalar step a is written as a 1 × 1 𝐀, as in row 23's scalar case.
   - The fitted step map is bold **𝐅(·)** (F is N4's flow). The fixed-point objective is "the speed objective", in
     words (q is N5's).
   - **Kept:** σ_w (row 23 uses σ_w² for the push variance: consistent), K_i,t, N, N_tr, Δt, U with its phrase, x̄
     becomes **χ̄_t**.

4. **State the instrument's condition and diagnose it.**
   - (a) In 6.4 and answer point 2, "fails when the residual dynamics decay fast relative to noise" becomes "fails when
     the lagged residual covariance is small next to its sampling error (a weak instrument)".
   - (b) Print a strength diagnostic per run: the smallest singular value of Cov(𝐲̃_t, 𝐲̃_{t−k}) divided by its
     bootstrap SD over trials. B3 is read only on runs where it exceeds a threshold fixed now (for example 3). The
     share of runs passing is printed for every trial count.
   - (c) The upward error in the dragged world (.90–.95 against .85) is printed with the limit (least squares on the
     true residuals) and the lag-3 side row beside it. The page says the instrument **separates** the worlds there,
     with a measured bias; it does not say the instrument recovers .85. If the bias stays, its cause is named as
     found, or said to be unexplained.

5. **Word the jPCA result fairly.**
   - Label B1 as a check by construction.
   - Say that jPCA describes condition averages. Because the two worlds' averages are identical by design, no method
     that reads only averages can separate them. That is what Galgali et al.'s Figure 1 point says (read). It is not
     a failing of jPCA at what it was built for.
   - The hand rule that fails is "rotation means an oscillator".
   - Say once that 2-D jPCA here is a reduced form of the published method.
   - Answer point 1 says "built to have the same average path, so any score of the averages agrees in both" before
     giving .90–.92.

6. **Sources (question 6).**
   - **Refused documents stay unread and are named nowhere**, not even in Further learning. This covers Yu et al. 2009,
     where PMC returned a bot check. GPFA is described only through NLB's sentence, as planned.
   - **Unavailable documents** (a server error, not a refusal) may appear only in Further learning as "not read by us",
     with no claim. This covers Churchland et al. 2012 and Lebedev et al. 2019 (both 503).
   - Galgali et al. read from the UCL accepted manuscript is fine. It is the authors' accepted text, served by the
     institutional repository. The publisher's copy need not be tried, and the page cites the published article and
     says which version was read.
   - The NLB MC_Maze table is quoted **on this page only**, since row 25 owns the two scores and checked the page
     image. Row 23 links here.

7. **Drawings.**
   - D15 (the pipeline) gains the trial-average + residual-model arm, with what is fitted where.
   - D9 gains a third panel showing the weak-instrument case: a lagged scatter with almost no slope signal, so the
     fitted slope swings widely.
   - The world drawings follow required 1.

8. **Budget: 60 processor minutes, ask at 48 — accepted.** The 40-trial world of A runs 10 runs from the start, the
   written cut applied in advance, which saves about 3 minutes. Experiment C may end as a tie: print "the families tie
   here; the estimate limits them", as planned.

## Rulings on the author's other questions

- **Question 3 (Experiment C weak):** keep it as planned, with widened grids and stickiness chosen on the inner split.
  A tie is a result.
- **Question 5 (Galgali version):** required 6.
- **Prerequisites:** no catalogue edit. The five listed prerequisites are right.

## The nine checks, briefly

- **Correct and complete:** every catalogue item is placed, and the visual question is the page's spine. The
  derivations carry their conditions, with required 4 added.
- **Order:** each section goes bridge, need, idea: moving point → world → model with input → two scores → the trap →
  residuals → bends → fixed points → identifiability. Good.
- **Overlap:** row 22, row 23, row 24, N20 and HMM are linked. The border with row 23 is settled above. Rhythms vs
  trajectories (rows 26–27) gets one sentence.
- **Pictures and labs:** D1–D15 draw every object and process, with required 7 added. Lab 0 is the catalogue's
  visual with the hidden state preserved. Labs A and B come from saved finals with check_claims.
- **Evidence:** required 6. There are no device or patient claims, and Practice 5's team is invented and framed as
  such.
- **Practice:** I checked Practice 1 against 6.1 (half-life 20 ms × ln 2/0.0513 ≈ 270 ms; period 20 ms × 2π/0.31 ≈
  405 ms); neither is in the body. Practice 7's quote is in the solution only. Re-scan at stage 2.
- **Fit:** required 3.
- **Neuro evidence:**
  - Markers are present.
  - The rivals are unsoftened: the flat mean, the last value (worse than the mean), the trial average (the plain
    winner at weak gusts), smoothing + factors, the rotation score, plain regression, one linear model. The limit is
    never ranked.
  - Paired intervals are used. Required 5 handles the by-construction line.
- **One course:** recorded in neuro-terms.md, round 30.

## Optional suggestions

- Lab B could show the strength diagnostic of required 4(b) beside the complex plane. The reader then sees why the
  200-trial dragged runs scatter.
- The kick test (B5) is the clearest single demonstration on the page. Consider putting its plot before the residual
  statistics, as the plain check the statistics must agree with.
