# Design review: Firing-Rate Models and Recurrent Network Dynamics: E/I Balance and Attractors (row 24)

Reviewer: independent design reviewer, Neuro round 28 (27 December 2026). Reviewed `research.md` (stage 1) and
`pilots/` in this folder against the nine checks of the neuro design brief. The shared-program ruling with row 27 and
the module-wide weight symbols are settled here.

## Verdict

**Not yet approved: 7 required changes.** The design is sound and honest. The paradox is derived, predicted and
tested on unseen settings. The model's failures (fast transients, synchrony, the oscillation frequency) are measured,
not hidden. L2 is kept even though the pilot points against it. The required changes are symbols, one definition
(Γ_E), two drawing details and one source rule.

## Hand checks

- **The paradox (T9).** The steady state was linearised by hand, with slopes s_E and s_I.
  - Solving gives dR_I/dμ_ext,I = s_I(1 − Γ_E)/det(1 − G), where det(1 − G) = (1 − Γ_E)(1 + s_I w_II) +
    s_E s_I w_EI w_IE.
  - At a stable fixed point det 𝒥 = det(1 − G)/(τ_E τ_I) > 0, so the sign of ΔR_I is the sign of 1 − Γ_E.
    **Correct.**
  - **Slide along the E-nullcline: correct.** Drive to I does not enter the E equation, so the fixed point stays
    on the E-nullcline. On it, dR_I/dR_E = (Γ_E − 1)/(s_E w_EI). That slope is positive (the nullcline rises in
    the R_E–R_I plane) exactly when Γ_E > 1.
  - Also, dR_E = −s_E s_I w_EI dμ/det(1 − G) < 0 always: the E rate falls in both regimes. The page can say this,
    and D10 shows it.
- **Γ_E with the network's own noise.** The design says the flip sits "near Γ_E ≈ 1.1 with the noise term, 1
  without". The same algebra holds when the rate curve also depends on σ_in(R_E, R_I), because drive to I is still a
  mean shift that enters only the I equation. The flip is then **exactly** at Γ_E = 1 when Γ_E is the *total*
  derivative of R_∞,E with respect to R_E, through the mean and the noise. scan.out's G_EE includes the noise term
  and flips at 1.02–1.07, which is grid resolution. The "1.1" comes from a Γ_E without the noise path.
  Required 2.
- **Trace–determinant reading (T7): correct.**
  - det < 0 gives a saddle.
  - det > 0 and tr < 0 gives a stable fixed point; it is a spiral if tr² < 4 det.
  - det > 0 and tr > 0 gives an unstable fixed point.
  - tr = 0 with det > 0 is the Hopf line.
  - 𝒥 = diag(1/τ_E, 1/τ_I)(G − 1) is right.
- **Line attractor (T11): τ_eff = τ/(1 − loop) is correct** in the linear range. At loop 1, white input noise gives
  linearly growing variance. I also checked Practice 4: half-life 20 ms × ln 2/0.03 = 462 ms, and 1 − loop ≤ 4.2 × 10⁻⁴
  for 90 % kept at 5 s. Neither is in the body.
- **Balance scaling (T10): correct.**
  - k inputs of size ∝ 1/√k give a mean ∝ √k and a variance of order 1. The pilot's E input 20 → 40 → 80 mV doubles
    at each ×4, as it should.
  - Finite net input forces W̃R + μ̃ → 0, which is the weights-only rule.
  - Wording: the I rate went 5.4 → 7.7 → 11.6 Hz against a weights-only value of 10. It approached the value and
    passed it; it did not "move towards" it.
- **Oscillation onset vs frequency.**
  - The onset matches: max Re λ changes sign between τ_syn,I 6 and 12 ms, and the network's SD ratio goes from 2.6 to
    7.1.
  - The frequency does not match: the model gives 29 Hz, the network 11.5 Hz. The page already says the linearisation
    gives *whether*, not the rhythm's frequency. Keep that sentence in the answer, in §5 and in the closing table.
  - The 29 Hz is Im λ/2π at τ_syn,I = 12 ms, where Re λ = +49 s⁻¹ is already past the crossing. Say "at the first
    unstable setting", not "at the crossing".
  - The rate model also has no 1.5 ms delay. Name that as one reason the frequency differs.
- **L2.** Keep it as written. The pilot points against it (outside-noise model 0.06 Hz rms against the network-noise
  model's 0.32). If the finals agree, the page says that the noise term fixes the level but not the response, and
  prints both. That is an honest and useful finding.

## Required changes

1. **Symbols, and the module-wide weight ruling** (recorded in neuro-terms.md, round 28).
   - (a) **Couplings between populations are w_ab, target first, source second**, in rows 24, 27 and 29: w_EE, w_EI
     (I → E), w_IE (E → I), w_II. Rows 24 and 27 already agree. Bare w is N5's and is never used.
     - The unit is stated per page: mV per Hz on row 24; no unit on row 27 (the sigmoid model).
     - A single synapse's weight is **w_i**, with one subscript (row 29). Row 29 never writes a two-population
       subscript on single synapses.
     - Row 23's bold page-only 𝐰_t (pushes) is a different object, and its page says so.
   - (b) **T11's loop "w"** (= w_EE × slope) is **Γ_E** (the same quantity, in its linear range). Practice 4's "loop
     w 0.97" becomes "Γ_E 0.97".
   - (c) **The ring's J0, J1** become **w_0, w_1** (uniform and cosine parts of the coupling). J is Fisher information.
   - (d) **𝒥** for the Jacobian is accepted, written "the Jacobian 𝒥" at first use in each section.
     - Write 𝒥 = diag(1/τ_E, 1/τ_I)(slopes × couplings − 1), with the matrix of slopes × couplings spelled out.
     - T is N3's threshold and is not used for the time-constant matrix.
     - G is N19's gain, so the design's "G" in T9 is written as that explicit matrix or in words.
   - (e) **Unevenness u** is written in words with its unit ("unevenness, % SD of gains"), as N19 does. Bare u is
     N5's.
   - (f) **Accepted:** k_E, k_I (in-degree; K stays a count), ΔV_ab, R_∞(μ, σ_in), μ_ext,E/I, σ_in, σ_ext, τ_E,
     τ_I, τ_syn,E/I, τ_eff, Γ_E, and the bump angle in words (degrees).

2. **Define Γ_E as the total loop gain and put the flip at exactly 1.**
   - Γ_E = dR_∞,E/dR_E through both paths: the mean input w_EE and the network's own noise, ∂R_∞/∂σ_in · ∂σ_in/∂R_E.
   - T8, T9, Lab A's readout, D10 and the engineer's rule ("is Γ_E > 1?") all use this Γ_E.
   - The mean-only value may be printed beside it, labelled as such.
   - The pilot's "1.1 vs 1" sentence goes.
   - The finals print Γ_E for every E-par setting, so that L1's misses (if any) are read against it.

3. **D9 shows the slopes and the leak separately.** "Four arrows with signs (+ +, − −)" is true of slopes × couplings
   (E pushes both up, I pushes both down), not of 𝒥. 𝒥's E→E entry is (Γ_E − 1)/τ_E, whose sign changes at the flip.
   D9 draws the couplings with their signs, the leak (−1 on each diagonal) as its own mark, and then 𝒥.

4. **Sanzeni et al. 2020 stays unread.** PMC answered with a bot check, which is a refusal for that document. The page
   names the paper nowhere, and stage 2 makes no second attempt by another route. Ozeki et al. and Tsodyks et al.
   (abstracts read) carry the biology.

5. **Shared program for row 27 (ruled here; also recorded in row 27's review as an addendum).** ratemodel.py takes the
   rate curve as an argument. That satisfies "two pages must not ship different equations for one loop": the
   equation τ_a dR_a/dt = −R_a + F_a(μ_a) is the same, and Wilson & Cowan's F was always a free curve. The
   conditions:
   - (a) Row 27 copies `public/learn-code/ratenet/ratemodel.py` byte for byte, with an equality test, and runs its F1
     and F2 through it with the Neuromatch sigmoid passed in. Row 27's own wc.py and wcnet.py do not ship.
   - (b) Both pages use the same symbols: R_E, R_I, τ_E, τ_I, w_ab and **μ_ext,E** for the drive. Row 27's **I_E**
     becomes μ_ext,E, because I with a subscript is N9's current family.
   - (c) Row 27 states once, with a link, that its curve is the sigmoid and that its rates and drive have no unit
     ("activity", a share of the maximum).
   - (d) Row 24 shows in one D8 inset that both curves give the same phase-plane reading: nullclines, crossing,
     classification. It does not run row 27's rhythms.
   - (e) ratemodel.py is final after this review and before either page's finals. Any later change is made in row 24
     and copied again.
   - netlib.py (the spiking network) stays row 24's own.

6. **Scope (question 1).** Balance stays in the main line as a short section, because the catalogue's misconception 2
   is owed there. E-bal stays a demonstration with no success line, as planned. The slow-synapse collapse (pilot 5d)
   moves to §10, "Where the description stops", as one paragraph with its numbers.

7. **Small accuracy fixes.**
   - (a) The answer's oscillation bullet: say "at the first unstable setting" and name the missing delay (above).
   - (b) The balance bullet: "approached and passed the weights-only value (11.6 Hz against 10 at ×64)".
   - (c) Gerstner et al. ch. 15 is [para] until re-read in stage 2. Its two quoted sentences are not printed before
     then.
   - (d) T4: if no readable text is found in stage 2, the formula is called "the standard first-passage result", with
     our simulation check. That is the author's plan; keep it.
   - (e) If the van Vreeswijk & Sompolinsky 1998 positivity condition is not read, it is derived on the page with the
     sign convention written out (inhibitory couplings entered as positive numbers with a minus sign in μ) and marked
     [ours].

## Rulings on the author's questions

1. **Balance to Deeper?** No. It is a short main section, and the collapse goes to §10 (required 6).
2. **The noise-carrying model:** acceptable at this level. T6 is stated with its condition (delta-synapse limit,
   which slightly over-states the noise), checked against simulation, and shown against the outside-noise model.
3. **L2:** kept as written. Report the result honestly, whichever way it comes out.
4. **World:** the dining hall is accepted.
   - It is a two-party loop (talkers and supervisors). N20's comedy club is one room's mood, which is a different
     mechanism; the one sentence in neuro-terms is enough.
   - It is not a playground and has no swing, so it does not clash with row 27.
5. **Row 27 alignment:** required 5.
6. **Symbols:** required 1.

## The nine checks, briefly

- **Correct and complete:** every catalogue item is placed (three outcomes, six stages, visual, practice, three
  misconceptions, review focus). The derivations carry their conditions: asynchronous state, linear range,
  first-order rate equation with τ = τ_syn.
- **Order:** each section goes bridge, need, idea: spikes → population rate → rate equation → two populations →
  fixed points → stability → paradox → balance → attractors. Good.
- **Overlap:** firing.jsx, spike-trains.jsx, simflow.jsx and Dynamical Systems are reminded and linked. The 2×2
  trace–determinant reading is new here, which is justified. Row 27 owns rhythms, row 25 owns fitted fixed points,
  and row 23 shares no demonstration with this page.
- **Pictures and labs:**
  - D1–D18 draw every object and process. This includes the program's state (D7b, with the delay ring), the paradox
    geometry, the experiment timeline, the self-consistency picture and the landscape.
  - Required 3 corrects D9.
  - The labs play at once. Lab A ports the model to JS and is tested against Python.
- **Evidence:**
  - Sources were read as abstracts and marked.
  - The Sanzeni ruling is required 4.
  - There are no device, therapy or patient claims. The optogenetic drive is said to be a steady added current in a
    model.
- **Practice:**
  - The settings are outside the page's grids, and the answers are not in the body (Practice 4 checked).
  - Practice 3's numbers are not used on the page.
  - Re-scan against lab states at stage 2.
- **Fit:** required 1.
- **Neuro evidence:**
  - The markers are present.
  - The rivals are not softened:
    - the hand rule and the weights-only rule, both wrong by construction in one regime and printed as checks;
    - the carried number;
    - "no change" beside every error;
    - try-it as the limit.
  - "Settled" means the interval excludes 0.
- **One course:** recorded in neuro-terms.md, round 28.

## Optional suggestions

- Lab A could show the transient on its "nearest run" trace (I rises first, then falls), so that the pulse-versus-
  steady warning in §6 is visible where the reader plays.
- F-par could mark Γ_E on a second axis under ΔV_EE, so the flip is read against the loop gain directly.
