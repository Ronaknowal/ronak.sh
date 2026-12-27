# Design review: State Estimation and System Identification for Neural Dynamics (row 23)

Reviewer: independent design reviewer, Neuro round 29 (27 December 2026). Reviewed `research.md` (stage 1) and
`pilots/` in this folder against the nine checks of the neuro design brief. Ownership with row 25 is settled in
round 30 (row 25's review) and summarised here.

## Verdict

**Not yet approved: 9 required changes.** This is a clear, well-built design.
- The settled filter is shown to be an exponential smoother.
- The settled filter is a fixed linear filter, which explains why the window regression catches up.
- The ten-starts demonstration makes identifiability concrete.
- Observability is shown both by rank and by error.
- Residual whiteness catches what the residual size misses.

The required changes are a parameter count, one mislabelled covariance, symbols, the told-count row, the budget and
the library route.

## Hand checks

- **One filter step as precision weighting (6.1, 6.2): correct.** In the scalar case, K = P⁻/(P⁻ + R), the corrected
  variance is (1/P⁻ + 1/R)⁻¹, and the mean is the precision-weighted average. 6.1 is Särkkä's Theorem 4.2 in the
  page's letters.
- **Settled filter = tuned exponential smoother (6.3).** This is **exact for the local-level model only**: one hidden
  number following a random walk (𝐀 = 1), read once with white noise (𝐂 = 1), after the gain has settled.
  - P⁻² − qP⁻ − qr = 0 follows from P⁻ = P⁻r/(P⁻ + r) + q. The smoother's weight is the settled gain, a function of
    q/r alone.
  - In the slow world (𝐀 = 0.99𝐈) with 30 readers, the per-neuron smoother is close to, but not exactly, the filter.
  - The page states the model the equivalence is exact for, wherever the hand rule is called "the filter's simplest
    case".
- **Window regression catching up (6.4): correct reasoning.** With a constant gain, the one-step prediction
  𝐂𝐀χ̂_t + 𝐝 is a geometrically weighted sum of past readings, i.e. a fixed causal linear filter. A long enough window
  with enough data represents it.
  - The weights decay at the closed-loop eigenvalues of (𝐈 − 𝐊∞𝐂)𝐀. At high noise these approach the open-loop
    modulus of 0.97 (half-life 22.8 bins), which is why the best window hit 32 at noise SD 4. Widening the list to
    64 was right.
  - **The parameter count is wrong** (required 1).
- **Observability ([𝐂; 𝐂𝐀]): correct.** If every row of 𝐂 is c_i(1, 0), then 𝐂𝐀 has rows c_i(a₁₁, a₁₂), with
  a₁₂ = −0.97 sin(turn). The rank is 2 unless the turn is a multiple of π. For 𝐀 = shrink × 𝐈 the rank is 1.
- **Identifiability (6.6): correct.** Any invertible 𝐓 leaves the distribution of readings unchanged. Eigenvalues are
  invariant under similarity. Fixing 𝐐 = 𝐈 leaves orthogonal 𝐓 (and sign flips and orderings).
  - **One label is wrong:** the readings' covariance at lag j is 𝐂𝐀^j **Σ_∞** 𝐂ᵀ (+ 𝐑 at lag 0). Σ_∞ is the
    *stationary covariance of the hidden state*, not 𝐏∞, which is the filter's error covariance (required 2).
  - Pilot: modulus 0.9705 and angle 0.6288 against the truth 0.97 and 0.6283; half-life ln 2/−ln 0.97 = 22.8 bins.
    Checked.
- **Surprise check (6.5): correct.** χ² with N degrees of freedom: mean 30, SD √60 = 7.7. The condition (true
  parameters; a fitted model pulls the size towards N on its own training stretch) is stated.
- **Answer numbers vs pilot tables:** consistent.
  - Ratio 0.049/0.094 to 0.075/0.164 = 0.52 to 0.46, matching A1's 0.44–0.52.
  - Lag-one 0.09–0.17 is for the too-few model only; F2's 0.09–0.21 includes the no-turn model. Fine.

## Required changes

1. **Fix the parameter count in 6.4 and answer point 3.**
   - The formula "N_χ² + 2NN_χ + N" gives 154, but the numbers listed are "4 + 60 + 30 + 30 = 124", and both leave out
     𝐐.
   - The model has 𝐀 4, 𝐐 3 (symmetric), 𝐂 60, 𝐝 30 and 𝐑 30, a total of **127**. Of these, 4 are not identifiable
     (the transform 𝐓), leaving **123**.
   - The window regression has N × N × window weights plus N intercepts: 3,630 at window 4, and 900 more for each added bin. Use
     the window the finals actually choose.
   - Say "about 120 numbers against thousands", with the exact counts in the derivation.

2. **6.6: the stationary covariance is Σ_∞, not 𝐏∞.** Write it in words ("the hidden state's own spread") or as
   bold **𝚺_∞**, defined once as the solution of 𝚺 = 𝐀𝚺𝐀ᵀ + 𝐐. 𝐏 stays the filter's uncertainty only.

3. **Symbols** (rulings recorded in neuro-terms.md, round 29).
   - (a) **Bold letters as this page's matrices and vectors are accepted**, on two conditions. The same rule extends
     to row 25, which starts from this model.
     - The page says once, at §2, that bold letters are matrices and vectors of this page only.
     - Each bold letter's accessible name is its word ("the step matrix A", "the gain K"), so a screen reader does not
       read 𝐀 as row 3's amplitude.
   - (b) **χ_t is accepted** as the hidden state, written bold (a vector), always with a time index or a hat. It is
     N20's sense (hidden states), and round 26's "bare χ unused" was about the aperiodic exponent, which is now χ_ap.
     The fallback 𝐡_t is not needed.
   - (c) **The scalar case** (6.2, 6.3, D7, D10, Lab 1, Practice 1) uses no bare scalar K, P, R, q or r: K is a count,
     P power, R rate, q N5's and r N3's distance.
     - Write it with the bold letters as 1 × 1 quantities (𝐊, 𝐏), with **σ_w²** (push variance) and **σ_v²**
       (reading variance).
     - So K = P⁻/(P⁻ + R) becomes 𝐊 = 𝐏⁻/(𝐏⁻ + σ_v²), and 6.3's quadratic is written in σ_w², σ_v².
   - (d) **Kept:** U (N21's construction, with the phrase every time), N_χ, N, Δt as the bin, eigenvalues in words.
     Row 24's μ is not touched.
   - (e) "The smoother" means the RTS smoother on this page. Kernel smoothing on N18 and N21 is a different method, and
     each page names its own.

4. **Told the count (question 3): ruling on the main row.**
   - The A1 and A2 cells (period 10 and no turn, 1,000 bins, noise SD 2) are run with **the count chosen** on the
     training stretch's last quarter by held-out likelihood. These are the rows the opening and the answer quote.
   - In the same cells, pooling-then-smoothing and the two-step fit choose their number of axes (1–4) on the same
     quarter by their own score, so that every arm that has a count gets the same freedom.
   - All other cells keep N_χ = 2 told, labelled "told the count" in every table where they appear.
   - The told-count A1/A2 rows are printed beside the chosen ones.
   - If the chosen count is not 2 in some worlds, that is printed. It is a result, not a failure.

5. **Budget: cut from 90 to 65 processor minutes; ask at 52.** In order:
   - (a) Drop period 20 from Experiment A. Periods 10, 40 and none span the question, and 20 adds no line. That is 88
     runs instead of 112, about 22 min.
   - (b) Run Experiment C on **4 worlds** instead of 8, about 14 min. C1 is a within-world property; four worlds show
     it is not one world's accident.
   - (c) Run Experiment D at ε = 1 on 8 worlds (D1 needs ≥ 7 of 8) and at ε = 0.1 on 4 worlds. Drop ε = 0.3. About
     10 min.
   - (d) The chosen-count A1/A2 rows (required 4) cost about 6 min.
   - The total is about 65 min with B, E and F unchanged.
   - Keep the rule "time one world first; cut further in the written order".
   - Co-smoothing (question 5) gets no success line. It is printed in A1/A2 only, as the engineer-available partner
     of the present-estimate error, and it is not quoted in the opening.

6. **The library route (question 4): own code only.** No library may be installed, and none is installed or checked
   here, so the statsmodels branch goes.
   - kalman.py and lds.py are written from scratch in numpy.
   - pykalman and statsmodels' state-space module may be named only in Further learning, as "not run here". No API,
     class name or claim about their output appears.
   - The test of correctness is the Woodbury form against the plain form (to 10⁻⁹), and EM's monotone likelihood.

7. **Ownership with row 25, and lds.py** (settled in round 30, row 25's review).
   - **Row 23 owns** the Kalman filter, the RTS smoother, EM for the LDS, identifiability, observability and the
     surprise checks.
   - **Row 23 publishes `public/learn-code/state-estimation/lds.py`.** Row 25 copies it byte for byte, with an
     equality test, and does not ship its own filter, smoother or EM.
   - lds.py's interface (filter, smoother, EM, log-likelihood, Woodbury update) is fixed at row 23's stage 2, before
     row 25's finals.

8. **Sources.**
   - (a) **Wu et al. 2002:** Table 1 values and the "70" bin width are printed only after checking the page image. If
     the check is not made, the page says "a cursor task with about 40 neurons in motor cortex; the Kalman decoder was
     more accurate than a fixed linear filter", which is the running text.
   - (b) **Neural Latents Benchmark:** the table values 0.211, 0.187 and 0.219 are not printed without a page image.
     The running-text claims stay.
   - (c) **Kalman 1960** (404) and **Muth 1960** were not read. Kalman 1960 may be named as the origin "as Särkkä
     gives it", with no content attributed. Muth stays as "not read by us".
   - (d) **Roweis & Ghahramani 1999** was refused (403). It is named nowhere on the page, not even in Further
     learning, because a refused document stays unread and uncited.
   - (e) **Smith & Brown 2003:** "not read by us", in Further learning only.

9. **Drawings: three small additions.**
   - (a) D11 adds the two plainest rivals, **the last reading** and **the training mean**, as one-line pipelines.
   - (b) If co-smoothing stays, a held-in/held-out neuron split is drawn beside D12, showing which 20 neurons feed the
     filter and which 10 are predicted.
   - (c) The stationary spread 𝚺_∞ (required 2) is drawn in D4 as the cloud the spiral fills, so that it is not
     confused with the filter's ellipse in D6.

## Rulings on the author's other questions

- **World (question 2):** the punchbag is accepted. It differs from N7's car in one sentence, which the page uses:
  "N7's car shows the bounce after one bump, watched in full (an impulse response); the punchbag is hidden and
  glimpsed, and the question is how to estimate where it is."
- **Catalogue prerequisites:** add **Eigenvalues & Eigenvectors** and **Random Variables, Expectation & Covariance**.
  Both are approved: covariance matrices and eigenvalues carry §3, §8 and §9.

## The nine checks, briefly

- **Correct and complete:** every catalogue outcome, stage, misconception and the review focus are placed. The
  derivations carry their conditions, with required 1 and 2 fixed.
- **Order:** each section goes bridge, need, idea: state and readings → model → one step → when to trust → rivals →
  later readings → fitting → what a fit can tell → checking on new data → limits. Good.
- **Overlap:** HMM, GMM & EM, PCA/N21, N7, Bayesian and Time-Series Validation are linked, not taught again. The
  border with row 25 is settled in required 7.
- **Pictures and labs:** D1–D21 draw every object and process (required 9 adds three). Plots come after the drawings.
  The labs play at once; Lab 2 is checked against Experiment B's table.
- **Evidence:** required 8. There is no device or patient claim. "Every trace is a simulation" is said at the top.
- **Practice:** the answers are not in the body. Practice 1's numbers and Practice 5's noise SD 3 are off the page's
  grid. The leak search is planned.
- **Fit:** required 3.
- **Neuro evidence:**
  - Markers are throughout.
  - The rivals are unsoftened: the last reading, the training mean, the per-neuron smoother, pooling then smoothing,
    the window regression, AR(2) and the two-step fit. The true model is a limit.
  - Equivalence margin on A2 (±0.010).
  - "Settled / not settled" is in the closing table.
- **One course:** recorded in neuro-terms.md, round 29.

## Optional suggestions

- Lab 1 could show the matching smoother weight as a second line on the gain curve. The reader then sees the two
  meet once the gain settles.
- In 6.7, print the rank for the period-40 world too (it is 2), and say that its larger error (0.34–0.46) is a
  question of noise and turning speed, not of rank.

## Addendum (round 30, after row 25's design)

- **lds.py.** Row 23's `lds.py` also takes an optional additive input sequence (default none), which row 23 tests.
  Row 25 copies the file byte for byte and uses this argument. Row 23's page does not have to teach inputs. The
  interface is fixed at row 23's stage 2.
- **Neural Latents Benchmark table.** The MC_Maze Table 1 values are quoted on row 25's page only. Row 25 checked them
  on the page image (page 8), and row 25 owns the two scores. Row 23 keeps the running-text claims and links row 25
  for the numbers.
- **Row 25 follows this page's symbols.** Row 25 extends this page's bold rule: bold χ_t, 𝐀, 𝐂, 𝐐, 𝐑, 𝐝, 𝐰_t, 𝐲_t,
  𝐓, plus σ_w² for the push variance.
