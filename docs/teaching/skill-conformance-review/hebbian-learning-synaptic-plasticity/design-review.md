# Design review: Hebbian Learning & Synaptic Plasticity (row 29)

Reviewer: independent design reviewer, Neuro round 31 (27 December 2026). Reviewed `research.md` (stage 1) and
`pilots/` in this folder, against the nine checks of the neuro design brief. The module-wide weight symbols were
settled in round 28 (row 24's review) and are applied here.

## Verdict

**Not yet approved: 8 required changes.** This is a strong design built on an honest claim. It admits that a counted
rule beats Oja's rule at equal data, and that a Hebbian rule buys locality, not accuracy. It shows that the choice
among four brakes decides what is learned. The leaders-versus-echoes experiment makes the timing argument concrete.
The required changes are symbols, the wording and centring of the counted-rule comparison, one overstatement, one
drawing and one source attribution.

## Hand checks

- **Oja's fixed point (D4): correct.**
  - Averaged: d|w|²/dt = 2η wᵀC_x w(1 − |w|²), so |w| → 1.
  - At a unit eigenvector u_k the linearisation has rates η(λ_j − λ_k) along u_j (j ≠ k) and −2ηλ_k along u_k, so only
    u₁ is stable when λ₁ > λ₂.
  - The condition that C_x is positive definite (or λ₁ > 0) is needed and is missing.
- **Covariance rule → PC1 (D2): correct.**
  - (y − ȳ) = wᵀ(x − x̄), so ⟨Δw⟩ = η C_x w.
  - The length grows, and the direction tends to PC1 when λ₁ > λ₂ and the starting weight has a component along it.
  - Q_x = C_x + μμᵀ is right. The pilot's λ₁(Q) = 145 against λ₁(C) = 2.7 explains why the drone captures the weight.
- **Fixed-leak knife edge (D3): correct.**
  - Each mode changes at η(λ_j − γ). The weight is bounded and non-zero only at γ = λ₁ exactly, and that point is a
    random walk in the stochastic rule, as the design states.
  - Pilot: a leak of 0.98 λ₁ grows the weight from 0.17 to 21.3 (×125; the answer's "×123" agrees within rounding). A
    leak of 1.02 λ₁ shrinks it to 0.0006.
- **BCM (D6): correct as stated.**
  - θ_M tracks ⟨y²⟩/y₀ and so stabilises the average response.
  - A fixed θ_M either kills the weights or lets them run away, depending on where it sits. B3 tests both ends and B5
    tests a slow slide.
- **STDP window integral (D7): correct.**
  - The window integrates to A₊τ₊ − A₋τ₋.
  - For independent Poisson trains the drift is x_i y(A₊τ₊ − A₋τ₋) plus a correlation term.
  - With A₋τ₋ = 1.05 A₊τ₊, uncorrelated inputs lose weight at a rate proportional to x_i y. This explains S2, where
    doubling the input rate lowers the settled output (63 → 51 Hz).
- **Leaders vs echoes: the sign result is correct.**
  - Echoes follow the singer's spike by 10 ms, so lag = t_post − t_pre = −10 ms. That gives depression of
    −A₋e^{−10/20} per pair, plus the negative integral.
  - Leaders have positive lag and are potentiated.
  - A count covariance in 50 ms bins is symmetric in order, so it pushes both groups up.
  - Pilot drift: STDP +.728 / −.223 / +.067; rate rule +.051 / +.027 / +.010.
  - The answer overstates the echoes' correlation (required 4).
- **Practice answers:** Practice 2 (pairs at +8 and −12 ms give +0.0067 and −0.0058) and Practice 3 (factors e^{±0.1})
  do not appear in the body.

## Required changes

1. **Symbols.** These apply round 28's weight ruling plus this round's rulings, and are recorded in neuro-terms.md,
   round 31.
   - (a) **w_i** is the weight of synapse i onto the one receiving cell; it always has its subscript.
     - The vector is bold **w** and is page-only. Row 23's bold 𝐰_t (pushes) is also page-only and is a different
       object.
     - Couplings between populations are w_ab, written target first (rows 24 and 27).
     - Bare w stays N5's.
     - Row 24 writes w_ab, not "W_ab". The author's note is out of date.
   - (b) The mean input vector is **μ_x**, matching C_x and Q_x. Bare μ is row 24's.
   - (c) The leak rate is **γ_leak**, in the same family as row 27's γ_d.
   - (d) **Correlation is written in words** ("correlation .2"). Bare c is the criterion, so S1's "c = .2" changes.
   - (e) **λ₁, λ_j** and **u_j** are accepted, always with subscripts. At first use write "λ₁, the top eigenvalue of
     C_x".
   - (f) The bar count in the falling step is **t** (bars), not k.
   - (g) Kept as proposed: x_i, y, η_syn, C_x, Q_x, w_max, θ_M, τ_M, y₀, A₊, A₋, τ₊, τ₋, the lag in words, τ_elig,
     τ_syn, the nod and the trace in words. R stays the rate in Hz, which settles question 4.

2. **The counted rule against Oja: fair, with these fixes.**
   - (a) Oja has two searched dials and the counted rule has none. That is **generous to Oja**, which is the right
     direction for a claim that the counted rule is as good or better. Say so on the page.
   - (b) Centring. Oja must subtract a running mean (local), and the counted rule the sample mean. A true-mean Oja may
     be printed once as a side row.
   - (c) Say that Oja makes one pass over the bars, as a synapse would. Several passes over stored bars would no longer
     be "nothing stored".
   - (d) L7 needs an equivalence margin:
     - "better" only when the paired interval of (counted − Oja) lies below 0;
     - "level" when it lies inside ±1°;
     - otherwise "not settled".

3. **Song et al. 2000 was read as an abstract only.**
   - Drop "loosely after Song et al.'s setting".
   - Mark every E3 setting [choice].
   - Quote only Song et al.'s abstract claims.
   - A balanced variant is **not required** (question 2). The page says its 50–60 Hz output regime is its own and makes
     no comparison with published regimes.

4. **Fix answer point 8.** Replace "as correlated with it as the leaders" with "also positively correlated in 50 ms
   counts (rate rule +.027, against +.051 for the leaders)".

5. **Draw the correlation term of the STDP drift.** Add a figure after F12 and before the drift plot:
   - one panel per group (leaders, echoes, alone);
   - the pre–post cross-correlogram over lags of −50 to +50 ms, laid over the window;
   - the product shaded, with its sign: positive for leaders, negative for echoes (peak at −10 ms), and only the
     integral for voices alone.

6. **Unread sources.**
   - Oja 1982 is named as the origin only "as Gerstner et al. cite it". The rule comes from Neuronal Dynamics eq. 19.7,
     and the derivation is [ours].
   - Feldman 2012 keeps its abstract quote only.
   - Zenke & Gerstner's "5 Hz … 24 h" is printed as their sentence, citing their reference, not as a finding we read.

7. **Complete D4's conditions.**
   - Add "C_x positive definite" (or λ₁ > 0).
   - Show that the length is stable at rate −2ηλ₁, so the reader sees that |w| → 1 is an attractor.

8. **Prerequisites (catalogue edits).**
   - **Approved:** add PCA & Dimensionality Reduction and Eigenvalues & Eigenvectors.
   - **Not added:** Hodgkin-Huxley & LIF Models and Spike Trains. They are reminders here and are linked at first use.

## Rulings on the author's other questions

- **S5 (weight-dependent STDP):** optional, and the first thing cut. Gilson & Fukai's statement is quoted as theirs,
  marked "not tested here" unless S5 runs.
- **Question 5 (Oja's tuned two-dial schedule against the dial-free counted rule):** see required 2.

## The nine checks, briefly

- **Correct and complete:**
  - Every catalogue item is placed.
  - The sign convention is written on F9 and D8.
  - The derivations carry their conditions.
- **Order:** locality → rule → runaway → loud vs together → brakes → BCM → STDP → third factor → model vs measured.
- **Overlap:**
  - Row 5's measurements are linked, with no number repeated.
  - hhlib.py is copied with a checksum.
- **Pictures and labs:**
  - F1–F16 cover every object and process, plus the drawing added in required 5.
  - The labs read from saved finals.
- **Evidence:**
  - See required 3 and 6.
  - Measured results are kept separate from model rules.
  - No clinical or device claims.
- **Practice:** answers checked against the body; none appears there.
- **Fit:** see required 1.
- **Neuro evidence:**
  - Rivals are named and not softened; the counted rule wins outright.
  - Counts carry 95 % intervals.
  - Required 2(d) adds the equivalence margin.
- **One course:** recorded in neuro-terms.md, round 31.

## Optional suggestions

- Lab A could draw F6's two-synapse weight-space trajectory live, for whichever brake is chosen.
- E2 could print each seed's winning song beside each song's total input variance.
