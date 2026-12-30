# Hebbian Learning & Synaptic Plasticity — design (stage 1)

Topic id `hebbian-learning-synaptic-plasticity`, module computational-neuroscience, first topic of the section
"Neural Computation" (row 29), after Neural Information Measures. Stage 1: research and design; pilots in
`pilots/` (all [ours], numpy only). Short name for programs and drawing classes: `hebbian`, classes `hebb-*`.
Review port 7747. Neighbour row 24 (Firing-Rate Models) had no research.md when this was written (checked
27 Dec, twice); row 30 (Spiking Neural Networks) is later and unwritten.

**Catalogue promise** (src/learn/data/curriculum/neural-expansion.js, line 975). Summary: "connect
activity-dependent synaptic change to concrete learning effects and the mechanisms needed to keep learning
stable". Outcomes: compute a toy Hebbian or timing-dependent update; explain why normalization, competition or
homeostasis is needed. Sequence: coactivation vs unrelated activity → a correlation-based update → runaway →
normalization and competition → timing-dependent and modulatory rules → model rule vs measured plasticity.
Visual: weight trajectory and spike-timing pair, "Why can learning destroy a network unless it is
constrained?", normalization toggle and a separate pre/post timing rule. Practice: a short update sequence,
stable vs unstable. Misconceptions: the slogan does not capture all plasticity; the STDP window is not
universal. Review focus: **update signs and timing convention**; which plasticity facts need specific
experimental evidence. All covered below.

**Promise received.** plasticity.jsx (row 5), section 1: "The rule that says how a synapse changes with the
timing of spikes, and its use in models, belongs to Hebbian Learning & Synaptic Plasticity. Here the 20 ms
stands only as a measurement." Row 5 owns the biology and the measurements (Bi & Poo, Bliss & Lømo, the five
parts of a plastic change, dish / animal / person). **This page links them and repeats no number of row 5's
table**; it owns the rules, what they compute, and why they need a bound.

## 1. The reader's question and its answer, in plain words

**Biology first (one paragraph, linked, not re-taught).** A synapse's strength changes with use, and in a
dish the change depends on which of the two cells fired first, within tens of milliseconds (row 5, its
table and its measurement drawing). Hebb's 1949 postulate, as Neuronal Dynamics prints it: "When an axon of
cell A is near enough to excite cell B and repeatedly or persistently takes part in firing it", "some growth
process or metabolic change takes place in one or both cells such that A's efficiency … is increased"
[source: as quoted by Gerstner et al., Neuronal Dynamics §19.1].

**Question (opening).** *A synapse sees only its own two cells: how active the sending cell is, how active the
receiving cell is, and its own strength. If it strengthens whenever both are active, what does the receiving
cell end up listening to, why does the rule destroy itself unless something holds it back, and does it
matter what holds it back?*

**Answer (plain; pilot numbers, finals replace them).**
1. *The bare rule runs away.* Strength makes the receiving cell more active, activity makes strength grow:
   a loop with gain above one. In our choir the weight length grows as e^{η λ₁ t}; within 20,000 bars it
   passes every bound (pilot: 0.18 → 4.5 × 10¹¹ by bar 2,000, then overflow).
2. *It listens to the loudest, not to the ones that sing together.* The bare rule follows the input's
   *second moment*, mean included; a loud steady voice (the organ drone) takes the weight (pilot: direction
   0.9998 aligned with the mean-rate direction). Subtracting the means (the covariance rule) turns it to the
   voices that *vary together* (PC1 of the input covariance: the altos), but it still runs away.
3. *A fixed leak cannot hold it.* Decay at a constant rate γ_leak: grows if γ_leak < λ₁, dies if γ_leak > λ₁, holds only at
   γ_leak = λ₁ exactly (pilot: ±2 % of λ₁ → ×123 growth or → 0.0006 of start in 20,000 bars).
4. *Clipping holds it and spoils it.* With hard bounds every weight ends at the top (pilot: 12 of 12): the
   cell listens to everybody again.
5. *How you hold it decides what it learns.* Dividing (multiplicative: Oja's rule, or renormalising) keeps the
   direction and finds PC1 with **graded** weights (altos .418, tenors .275, as PC1 .420 / .271);
   subtracting the shared change (subtractive normalisation, sum fixed, bounds) gives a **sharpened** answer,
   one section at the top and the rest at zero (altos .747 of .75, tenors .002). Miller & MacKay 1994 state
   both outcomes; our pilot reproduces them.
6. *A threshold that slides with the cell's own average* (BCM) makes the cell choose **one** song out of four
   (selectivity .83–.86 on five seeds), where Oja's rule answers all four alike (.08); with the threshold held
   fixed the weights die (θ fixed at 2 and at 4: max weight below 0.0002).
7. *Timing.* With spikes, pre-before-post strengthens and post-before-pre weakens. A window whose depression
   side is slightly larger (A₋τ₋ = 1.05 A₊τ₊) makes uncorrelated inputs lose on average: inputs that sing
   together win (section .989 of the maximum, the rest .417, 90 % of weights at a bound after 900 s), and
   doubling every input rate *lowered* the settled output (63 → 51 Hz) where frozen weights more than doubled it.
8. *Order, not only togetherness.* Voices that echo the singer 10 ms after its notes are also positively
   correlated with it in 50 ms counts (rate rule +.027, against +.051 for the leaders), so a rate-based covariance rule pushes them up, but
   STDP pushes them down (−.22 per input per s) and, after learning, the echoes sit at .018 of the maximum and
   the leaders at .989.
9. *A late reward needs a memory at the synapse.* When the director nods 1 s after the bar that earned it,
   only a rule whose coincidence leaves a trace lasting about the delay or longer finds the right voice
   (rank 1 in 10/10 at τ_elig ≥ 1 s; 1/10 at 0.1 s; plain Hebb 2/10, "nod × now" 1/10).

**The honest limit of the whole idea, said in the opening.** If you can store the bars, **the counted rule**
(compute the covariance from the stored bars and take its top eigenvector) is as good or better than Oja's
rule with the same bars at every count we tried (pilot medians: 17.9° vs 17.9° at 50 bars; 8.7° vs 16.7° at
200; 3.2° vs 8.6° at 1,000; 1.6° vs 4.0° at 5,000; Oja worse in 18–19 of 20 above 50). What Hebbian learning
buys is not accuracy: it is a rule that runs **at the synapse, one bar at a time, with nothing stored**.

**Simple rivals named unsoftened** (opening, every comparing section, answer, closing table, Readiness):
- for "what does it learn": **the counted rule** (store, covariance, eigenvector) and **the loudest voice**
  (weight ∝ mean rate: what plain Hebb converges to);
- for "how to keep it stable": **clip** (hard bounds) and **a fixed leak** (constant decay), beside the plain
  middle **renormalise after each step**;
- for selectivity: **the imprint** (weights = one bar heard once, no learning; .47–.53) and Oja's rule;
- for timing: **the rate rule** (covariance of counts in a bin, bin width searched over 5–100 ms);
- for the late reward: **plain Hebb** and **nod × coincidence now**.
If a rival draws or wins at a setting, the page says it there and in the answer.

**What the engineer does differently** (a person building a model network, a neuromorphic chip with on-chip
learning, or an adaptive decoder). (1) Never ships a bare Hebbian rule: picks a bound and knows that the
choice decides the answer (graded vs one winner). (2) Centres the inputs (or uses a covariance form) unless
"the loudest wins" is wanted. (3) Checks the sign convention and the **integral of the timing window**: its
sign decides whether uncorrelated inputs fade. (4) Stores data and computes, where it can; uses a local rule
where memory or locality forbids it. (5) Does not take one window measured in a dish as the brain's rule.
No claim about any patient, therapy or device.

## 2. The world: the new singer in the choir (all numbers invented)

A new singer joins a choir and learns by ear whom to follow. In every bar each voice sings some notes
(x_i, notes per bar); the new singer sings y = Σ w_i x_i, where w_i is how much it leans on voice i. **The
altos** (4 voices) follow one part closely (correlation .6); **the tenors** (4) less so (.3) and a little with
the altos (.25 in the second setting); **the soloist** sings on her own with large swings; **the organ drone**
(3 pipes) is loud and steady (mean 6, SD 0.3 notes per bar). Leaning more on voices that sang while you sang is
Hebb's rule; leaning on everybody more and more until you shout is the runaway; "you can only attend to so
many voices" is a bound. **Songs**: four songs, each sung by a different subset; a singer who settles on one
song's voices is selective. **Entries**: in the spiking part, voices whose notes start together (a section
sharing entries), voices that **echo** the singer 10 ms after its notes, and voices singing alone. **The
director's nod** comes a second after a bar that earned it.

| choir | synapse | symbol |
|---|---|---|
| notes per bar of voice i | presynaptic rate | x_i |
| the new singer's notes | postsynaptic rate | y |
| how much the singer leans on voice i | synaptic weight | w_i (vector **w**) |
| a section that sings together | correlated inputs | C_x (covariance) |
| the organ drone | input with high mean, low variance | — |
| attention can only be shared | normalisation / bound | w_max, Σ w_i |
| a note entering before / after the singer's | pre before / after post | lag t_post − t_pre |
| the director's nod | third factor (neuromodulator) | in words: the nod (Ω is the ohm) |

**Where the world stops** (on the page): a singer chooses and hears; a synapse computes nothing and sees only
its own two cells; voices do not change because the singer follows them, while cells in a loop do.
Checked against "Worlds taken" (through row 13 and the wave-three entries) and the repository: "choir" only as
words in knowledge-graphs.jsx and mir.jsx; no singer, director or organ world; no water, light, clock,
microphone (the singer *hears*, nothing records), crowd, club or corridor.

## 3. Story, section by section, with bridges and need

0. **Opening.** Hebb's sentence (quoted from Neuronal Dynamics), the link to row 5 for what was measured, the
   question, the honest limit (the counted rule), the rivals, the answer in brief, markers ([source: measured /
   model / as quoted by X], [choice], [ours]), "no claim about patients or devices". F1 (the choir).
   *Bridge:* first, what a synapse can see.
1. **What a synapse can see.** F2: one receiving cell with N inputs; at synapse i only x_i, y, w_i are
   available (locality). The rate neuron y = Σ w_i x_i, a [choice] that links to row 24 for where rates come
   from (forward link) and to Spike Trains for rates. *Need:* a rule may use only these three. *Bridge:* the
   simplest such rule.
2. **Hebb's rule as an update.** Δw_i = η_syn x_i y. F3: one bar traced with numbers (inputs, output, each
   Δw_i); code (scratch, 8 lines). Coactivation vs unrelated activity: average over bars gives
   ⟨Δw⟩ = η_syn Q_x w (D1). *Bridge:* what does repeating it do?
3. **The loop that runs away.** F4 (the loop: w → y → Δw → w; gain); D1's solution e^{η λ₁ t}; plot of |w|
   (pilot). Misconception box: "fire together, wire together" is half of it; the slogan has no brake.
   *Bridge:* and while it grows, where does it point?
4. **Loud is not the same as together.** F5: the cloud of bars for two voices (drone vs alto), its mean,
   the plain-Hebb direction (towards the mean) and PC1 (along the spread); Q_x = C_x + μ_x μ_xᵀ (D2). The covariance
   rule; the rival **the loudest voice**. Link PCA & Dimensionality Reduction for PC1 (not re-taught).
   *Bridge:* now stop the growth.
5. **Four brakes and what each learns — the core.** F6: the brakes drawn in weight space for two synapses
   (clip box, fixed leak as a shrinking arrow, circle for multiplicative, line Σw = const with box for
   subtractive), flow arrows. D3 (fixed leak knife edge), D4 (Oja), D5 (subtractive). F7: Oja's update as
   two vectors (Hebb term, forgetting term ∝ y² w). Results E1: knife edge, all-at-the-top, graded vs
   sharpened; **Lab A**. **The counted rule** against Oja (E1c): the honest limit. *Bridge:* both brakes make
   the cell follow one direction of the whole input; what if the inputs come as separate songs?
6. **A threshold that slides: BCM.** F8: Δw against y, depression below θ_M and potentiation above, the curve
   moving right as the average y grows (D6). E2: selectivity, fixed-threshold control, rivals (imprint, Oja,
   subtractive). Bienenstock, Cooper & Munro's abstract words. *Bridge:* real cells send spikes; order
   becomes visible.
7. **Timing: STDP.** F9 (the catalogue visual): a pre spike, a post spike, the lag t_post − t_pre with its sign
   convention written on the drawing, the window with A₊, A₋, τ₊, τ₋. The pair update by hand. D7 (average
   drift: rates × window integral + correlation term). F10: traces, how a simulator applies the rule (pre
   trace read at post spikes, post trace read at pre spikes). F11: the spiking singer wired to 200 voices
   (section, echoes, alone; LIF from hhlib). E3: the section wins, rate effect, leaders vs echoes (F12: the
   timeline with bins, why the rate rule cannot see order); **Lab B** (window) and **Lab C** (echo delay and
   bin width). Additive vs weight-dependent STDP in words (Gilson & Fukai's stability-vs-specialisation),
   untested here unless E3d runs. *Bridge:* the singer still does not know whether it sang well.
8. **A third factor.** F13: timeline of coincidence → trace decaying with τ_elig → nod 1 s later → product.
   E4 table; **Lab D** (deeper). Frémaux & Gerstner's definition. Link Monte Carlo & Temporal Difference (TD)
   Methods for eligibility traces in reinforcement learning. *Bridge:* which of these rules did anyone measure?
9. **Model rule against measured plasticity.** F14: what a pairing experiment controls (link row 5's
   measurement figure; drawn here only as "what the rule assumes vs what the protocol fixed": rate, timing,
   depolarisation, cooperativity); two window *shapes* in words and schematic (ordered Hebbian; anti-Hebbian in
   mormyrid electrosensory lobe, "depression occurring only if the postsynaptic spike follows EPSP onset within
   60 ms", Bell et al. 1997 abstract), marked "schematic, not data". Feldman 2012: timing "is just one of
   several factors (including firing rate, synaptic cooperativity, and depolarization)". Homeostasis is slow
   in the dish: Turrigiano et al. 1998 "over a 48-hour period"; Zenke & Gerstner 2017 "only after hours", "too
   slow to stabilize Hebbian plasticity" — so the model brakes of section 5 are not the measured ones.
10. **Answer, closing table, practice, references, Readiness.** Links on: Spiking Neural Networks (training),
   Biologically Plausible Learning Rules (credit assignment), Modern Hopfield Networks (Hebbian storage by
   outer products), Computational Models of Memory, Neuromorphic Computing (on-chip STDP).

## 4. Overlaps

| idea | taught where | here |
|---|---|---|
| synapse, spike, strength | Neurons, Synapses & Neural Signaling | reminded in one sentence, linked |
| plasticity as a measurement, Bi & Poo, Bliss & Lømo, dish/animal/person, the 20 ms window as a measurement | Plasticity, Sensory Systems & Motor Systems | **linked, no figure repeated**; new: the rule |
| LIF neuron, t_ref | Hodgkin-Huxley & LIF (firing.jsx, hhlib.py) | reused unchanged (copied, checksum) |
| Poisson trains, rates, bins | Spike Trains… | reminded; K and Δt in their module sense |
| PC1, covariance, eigenvectors | PCA & Dimensionality Reduction; Eigenvalues & Eigenvectors | linked; **new**: a local rule that finds PC1 |
| rate models, gain function | Firing-Rate Models (row 24, unpublished) | forward link only; here a linear rate neuron |
| Hebbian storage of patterns | Modern Hopfield Networks (outer products) | one link |
| eligibility traces in RL | Monte Carlo & Temporal Difference (TD) Methods | one link |
| two learners adapting to one error | row 5's loop | not used; one link in the engineer paragraph |
| SNN training, surrogate gradients | row 30 | not taught |

## 5. Derivations, with conditions

- **D1 averaged Hebb.** Δw = η_syn y x, y = wᵀx; averaging over bars at slow learning (η_syn small, w nearly
  constant over the averaging window): ⟨Δw⟩ = η_syn Q_x w, Q_x = ⟨x xᵀ⟩. Solution w(t) = Σ_j c_j e^{η λ_j t} u_j:
  the length grows, the direction tends to the top eigenvector of Q_x. Conditions: linear neuron, stationary
  inputs, inputs independent of w (no loop through the inputs), slow learning.
- **D2 loud vs together.** Q_x = C_x + μ_x μ_xᵀ. If one input's mean is large against every variance, the top
  eigenvector of Q_x lies near μ_x/|μ_x| (pilot λ₁(Q) 145 against λ₁(C) 2.7). The covariance rule
  Δw = η (y − ȳ)(x − x̄) gives ⟨Δw⟩ = η C_x w.
- **D3 fixed leak.** ⟨Δw⟩ = η (C_x − γ_leak) w (or Q_x): each component grows at η(λ_j − γ_leak); bounded and non-zero only
  if γ_leak = λ₁ exactly. A parameter set to one input statistic is a knife edge.
- **D4 Oja.** Δw = η y (x − y w). Averaged: η (C w − (wᵀ C w) w). d|w|²/dt = 2η wᵀCw (1 − |w|²) → |w| → 1.
  Fixed points: unit eigenvectors; linearising at u_k, a perturbation along u_j grows at η(λ_j − λ_k): only u₁
  is stable; along u₁ itself the length relaxes at rate −2ηλ₁, so |w| = 1 is an attractor. Conditions: C_x positive
  definite (λ₁ > 0), λ₁ > λ₂ (else any direction in the top plane), a start with a component along u₁, centred inputs
  for PC1 of C_x.
- **D5 subtractive.** Δw = η (C w − (1ᵀ C w / N_free) 1) on the free synapses keeps Σ w_i fixed; the
  zero-sum part grows without a stable interior point, so weights run to the bounds (Miller & MacKay's
  statement; our program shows it, no general proof on the page).
- **D6 BCM.** Δw = η x y (y − θ_M), θ_M ← θ_M + (y²/y₀ − θ_M) dt/τ_M. With θ_M = ⟨y²⟩/y₀, if responses grow
  θ_M grows as their square and turns potentiation into depression: the fixed point of the average response
  is stable; for patterns, the stable points answer one pattern (BCM 1982 "points of maximum selectivity"
  quoted from the abstract; the two-pattern case worked on the page). Condition: τ_M short against the
  weight change (the sliding must be fast enough; the program shows the failure when it is not, E2d).
- **D7 STDP drift.** For pre and post Poisson at rates x_i and y (Hz) and independent: ⟨Δw_i⟩ per second =
  x_i y (A₊τ₊ − A₋τ₋) (window integral, ms → s stated), plus a term from the cross-correlation of the two
  trains weighted by the window. With A₋τ₋ > A₊τ₊ uncorrelated inputs lose at a rate ∝ x_i y: competition, and
  a higher output rate depresses everything faster (the rate effect of E3b). Conditions: pair-based all-to-all
  interaction, additive updates, rates constant over the window.
- **D8 the pair by hand.** Δw = A₊ e^{−lag/τ₊} for lag = t_post − t_pre > 0; Δw = −A₋ e^{lag/τ₋} for lag < 0
  (Neuronal Dynamics eq. 19.10 writes A₋ negative; the page writes A₋ > 0 with the minus sign shown, and says
  so once).
- **D9 eligibility.** trace_i(t) = Σ over coincidences e^{−(t − t_c)/τ_elig}; Δw_i = η_syn (nod(t) − its running
  average) × trace_i(t), written in words (*e* is N5's error, Ω the ohm). The
  share of a coincidence left when the nod arrives after delay d is e^{−d/τ_elig}; and a long τ_elig mixes
  in coincidences of other bars (why 10 s is worse than 3 s in the pilot).

## 6. Experiment plan, fixed before the finals

Programs: public/learn-code/hebbian/: choir.py (world), rules.py (rate rules), stdp.py (spiking, imports
hhlib.py copied unchanged from public/learn-code/firing/, checksum test 053a37fd…), third.py, and one merged
results JSON. **Worlds**: development seed 1 (pilots); final runs on seeds **2901–2920** (100 × row + run);
tuning seeds 101–110 where a setting is searched. Every run's settings in its output file name.
Budget: **20 processor minutes** for the finals (pilots so far ≈ 10 min, not counted); ask at 16; calls under
590 s; STDP runs batched across seeds in one loop (the Integrator broadcasts).

- **E1 rate rules (12 voices).** η_syn per rule as in pilot1 ([choice], printed); 20,000 bars; w₀ = 0.05 each.
  - L1: plain Hebb |w| exceeds 10⁶ × start before bar 20,000 in 20/20; cosine with μ_x/|μ_x| ≥ .99 at the last
    finite step (pilot .9998).
  - L2: covariance rule: cosine with PC1 ≥ .98 and |w| beyond 10⁶ × start in 20/20.
  - L3: fixed leak γ_leak ∈ {0.9, 0.98, 1, 1.02, 1.1} × λ₁(Q): growth for γ_leak < λ₁ and collapse below 10⁻² of start for
    γ_leak > λ₁ in 20/20 each; γ_leak = λ₁ printed as it comes (it sits on a random walk).
  - L4: clip (w_max 1): number of weights within 1 % of w_max; line: 12 of 12 in ≥ 18/20.
  - L5: Oja centred: cosine with PC1 ≥ .99 and | |w| − 1 | < .01 in 20/20; Oja raw: cosine with μ_x/|μ_x| ≥ .99.
  - L6 (cross-section .25): Oja's tenor ÷ alto mean weight within .05 of PC1's ratio; subtractive (sum 3, w_max
    .75): altos within 1 % of w_max and tenors below .05 w_max in ≥ 18/20. **Equal-sections control**
    (both sections .6, cross .25): which section wins under subtractive, counted over 20 seeds with a 95 %
    interval (expected near half: the winner is set by noise); Oja graded and equal.
  - L7 (the counted rule): n ∈ {50, 200, 1000, 5000} bars; Oja with constant η and with a falling step
    η₀/(1 + t/t₀) (t in bars), each searched on tuning seeds over η ∈ 10⁻⁴…3·10⁻¹ (half-decades) and t₀ ∈ {n/10, n/3, n};
    the list is widened if a best value sits at an end, for both arms. Score: angle to PC1 (degrees; a
    diverged run scores 90°, counted and printed). Line: the counted rule's median angle minus Oja's best
    form is ≤ 0 at every n, with a paired 95 % t interval; "Oja worse in k of 20" printed. What could come out
    otherwise: a falling step may tie the counted rule at large n — then the page says "level", not "behind".
- **E2 BCM on four songs** (20 seeds, 40,000 bars, η 2·10⁻⁴, τ_M 50 bars, y₀ 1 [choice]). Selectivity
  1 − mean(other)/max. Line B1: median ≥ .7 and ≥ 16/20 seeds ≥ .7 (pilot .83–.86); B2: Oja raw ≤ .2; the
  imprint and subtractive (on songs) printed; B3: fixed θ_M ∈ {0.25, 0.5, 1, 2, 4}: each either dies (max weight
  < 10⁻³) or runs away (> 10³) in ≥ 18/20 — if some fixed θ_M gives selectivity ≥ .7, the page says the slide
  is not needed there; B4: count of seeds per winning song; B5: τ_M ∈ {5, 50, 500, 5000} bars (where slow sliding
  fails).
- **E3 STDP** (200 voices, 10 Hz, LIF singer from hhlib: C 1 µF/cm², g_L 0.05 mS/cm², E_L −65 mV, θ −54 mV,
  V_reset −60 mV, t_ref 2 ms; current synapses τ_syn 5 ms; A₊ = .005 w_max, A₋τ₋ = 1.05 A₊τ₊, τ± 20 ms, w_max
  0.15 µA/cm², dt 0.25 ms; every one of these settings is [choice]; Song et al. 2000 is read as an abstract only and no parameter is credited to it; the 50–60 Hz output regime is our own and is not compared with any published regime).
  10 seeds batched.
  - S1 (section of 50 sharing entries, correlation .2 by a shared source): after 900 s section mean ≥ .9 w_max and the rest ≤ .6, share
    within 10 % of a bound ≥ .8, in 10/10 (pilot .989, .417, .905).
  - S2 (rate): settled output (mean of last 300 s of 1,200 s) at 20 Hz input ÷ at 10 Hz < 1.2, frozen weights
    ratio > 2 (pilot .81 vs 2.3); printed with the output rates themselves.
  - S3 (leaders / echoes / alone, echo delay 10 ms, copy probability .1, w₀ .046): frozen-weight drift sign:
    STDP negative for echoes and positive for leaders in 10/10; rate rule (count covariance) at bins
    {5, 10, 20, 50, 100} ms printed per group — line: positive for echoes at every bin ≥ 20 ms in ≥ 9/10 (pilot
    +.027 at 50 ms); after 900 s of learning echoes' mean < .1 w_max and leaders' > .9 in 10/10 (pilot .018,
    .989). Echo delays {5, 10, 20, 40} ms printed (Lab C). What could come out otherwise: at 5 ms bins the rate
    rule also leaves the echoes alone (it cannot push them down): the page says so.
  - S4 (window balance): A₋τ₋/A₊τ₊ ∈ {0.95, 1.0, 1.05, 1.1} on S1's setting: printed mean weight and section
    contrast; predicted from D7 that below 1 every weight drifts to the top.
  - (if budget allows, named now) S5: weight-dependent STDP (A₊ ∝ w_max − w, A₋ ∝ w) on S1: unimodal vs bimodal,
    to test Gilson & Fukai's statement in our setting. Cut first if the budget is short.
- **E4 third factor** (20 voices, 2,000 bars, η .01): τ_elig ∈ {0.1, 0.3, 1, 3, 10} s × nod delay {0.5, 1, 2} s,
  20 seeds; rivals plain Hebb and nod × now. Line T1: rank 1 in ≥ 18/20 whenever τ_elig ≥ delay; T2: rank 1 in
  ≤ 4/20 for τ_elig ≤ delay/10 and both rivals (chance is 1/20 for rank 1). Counts printed with 95 % intervals.

## 7. Pilot numbers (all [ours]; programs and outputs in pilots/; development seeds only)

- pilot1 (choir, cross-section 0): λ₁(Q) 145.2, λ₁(C) 2.68; e1(Q) group means alto/tenor/solo/drone .169/.169/
  .173/.497; PC1 .500/−.002/.003/.000. Plain Hebb overflow before bar 4,000, direction .9998 with e1(Q);
  covariance .994 with PC1, overflow; leak .98 λ₁: |w| 0.17 → 21.3; leak 1.02 λ₁: → 0.0006; clip: 12/12 at 1.0;
  Oja raw .99991 with e1(Q), |w| 1.0002; Oja centred .9994 with PC1.
- pilot2 (cross .25): PC1 alto .420, tenor .271; Oja centred .418/.275; subtractive .747/.002. Counted rule vs
  Oja (constant η, tuned): medians 17.86/17.90 (n 50), 16.72/8.69 (200), 8.57/3.17 (1,000), 4.03/1.57 (5,000)
  degrees, Oja worse in 10, 18, 19, 19 of 20; best η moved from 0.01 to 0.001 with n (inside the list). BCM
  selectivity .836/.857/.835/.857/.827 (5 seeds, songs 3, 2, 3, 3, 2 won); imprint .465–.532; Oja raw .077;
  fixed θ 2 and 4: weights died. (An earlier version of the scorer counted diverged runs as 0°; fixed before
  any number was kept.)
- pilot3 (STDP, section with correlation .2): w₀ .075, 300 s: section .994, rest .435, near bounds .515 (output 53 → 63 Hz);
  w₀ .05, 900 s: section .989, rest .417, near bounds .905, output 15.5 → 60 Hz. Rate: 10 Hz input → 50 → 62.8 Hz
  (still rising at 300 s), 20 Hz → 116 → 50.7 Hz; mean weight .561 and .253 of w_max.
- pilot4 (leaders/echoes, w₀ .046): frozen drift STDP +.728 / −.223 / +.067 per input per s (leaders, echoes,
  alone), rate rule (50 ms) +.051 / +.027 / +.010; output 5.1 Hz. Learning 900 s: leaders .989 (all above .9),
  echoes .018 (all below .1), alone .540 (49 % above .9, 38 % below .1); output 11.7 → 53 Hz. First echo setting
  (copy probability .5, w₀ .05) made the echoes re-fire the singer (output 78 Hz, echo drift +18): kept as
  pilot4d.out and named on the page as a setting where the echo is no longer an echo.
- pilot5 (nod 1 s): plain Hebb rank 1 in 2/10 (median z −.25); now 1/10 (.16); trace 0.1 s 1/10, 0.3 s 4/10,
  1 s 10/10 (z 12.6), 3 s 10/10 (14.3), 10 s 10/10 (9.0).
Processor time: 3.7 + 12.3 + 5.9 + 51.0 + 180.2 + 25.2 + 21.8 + 24.7 + 107.9 + 158.9 + 5.7 ≈ 597 s.

## 8. Drawings — everything the page explains (labelled, at first explanation, before any plot)

| # | object or process | what the drawing must show |
|---|---|---|
| F1 | the choir | the new singer; altos, tenors (linked by "sing together" marks), soloist, organ drone; arrows of hearing to the singer with thickness = w_i; the director; "all numbers invented" |
| F2 | one receiving cell and its synapses | N inputs with rates x_i, synapse i with w_i, output y; a box around synapse i listing what it can see (x_i, y, w_i) and what it cannot (other inputs' weights); schematic |
| F3 | one Hebbian update traced | a bar's x (numbers), y = Σ w_i x_i computed, Δw_i = η x_i y per synapse, new w; units (notes per bar) |
| F4 | the runaway loop | w → y → Δw → w as a loop with "gain > 1"; beside it the growing arrow of **w** in two-synapse weight space |
| F5 | loud vs together | scatter of bars for (drone, alto); mean dot; arrow towards the mean (plain Hebb) and along the spread (PC1, covariance rule); Q = C + μμᵀ written |
| F6 | the four brakes in weight space | two-synapse plane: clip box, fixed leak (arrows shrink or grow by one factor), unit circle (multiplicative), line w₁ + w₂ = const inside the box (subtractive); flow arrows and where each ends |
| F7 | Oja's update as vectors | x, Hebb term η y x, forgetting term −η y² w, their sum tangent to the circle |
| F8 | BCM | Δw against y: below θ_M down, above up; second curve with θ_M moved right after the average rose; four songs as voice subsets and the singer's four responses |
| F9 | the spike pair and the window (catalogue visual) | pre spike, post spike on two lines, the lag t_post − t_pre with its sign, window curve, A₊, A₋, τ₊, τ₋ marked; "pre before post → up" written |
| F10 | traces in a simulator | pre trace and post trace over 200 ms with spikes; arrows "read at post spike → +A₊·trace", "read at pre spike → −A₋·trace" |
| F11 | the spiking singer's wiring | LIF singer (capacitor, leak, threshold θ, reset) with 200 voices: section with a shared source, echo voices fed from the singer's output via a 10 ms delay, voices alone |
| F12 | leaders vs echoes on a timeline | leader volley → singer's spike → echoes 10 ms later; 50 ms bins drawn over it (same bin for both); window signs drawn under each pair |
| F13 | the late nod | bars, coincidences, a trace decaying with τ_elig, the nod at +1 s, the product at that moment; short and long traces |
| F14 | what a pairing protocol fixes vs what a rule assumes | the protocol's controlled variables (rate, timing, depolarisation, cooperativity: Feldman's list) beside the rule's single variable (lag); link to row 5's measurement drawing; two window shapes, schematic, "not data" |
| F15 | the counted rule vs the local rule | store bars → covariance matrix → eigenvector (memory N×n) vs one bar at a time at each synapse (memory: one number each) |
| F16 | closing table | every column named, full condition in each heading |

Plots after their drawings: |w| against bars (F4), weights per voice per rule (after F6), angle vs n (after
F15), selectivity per seed (after F8), STDP weight histograms and output rate (after F11), drift per group per
bin (after F12), rank vs τ_elig (after F13).

## 9. Labs (play at once, controls under the drawing they change; built from saved finals)

- **Lab A — the brakes.** Controls: rule (plain, covariance, fixed leak, clip, Oja, subtractive), cross-section
  correlation (0 / .25), seed. Shows: weight bars per voice coloured by section, |w| against bars on a log
  axis, PC1 beside. Finals grid only.
- **Lab B — the window.** Controls: lag (−100 … 100 ms), A₋τ₋/A₊τ₊. Shows: the pair's Δw on the window, the
  window's integral and its sign (calculated exactly).
- **Lab C — leaders and echoes.** Controls: echo delay (5–40 ms), rate rule bin (5–100 ms). Shows: drift per
  group, STDP vs rate rule, from E3 finals.
- **Lab D (deeper) — the late nod.** Controls: τ_elig, nod delay. Shows: the trace and nod timeline and the
  rank / z from E4.
Each swept to both ends of every control for labels before hand-in.

## 10. Practice (answers not in the body; leak check in stage 2)

1. (catalogue) Three bars with given x and w₀: compute three steps of plain Hebb and of Oja (η 0.1); which
   length grows, which settles; state rule, units and convention.
2. Pairs at lag +8 ms and −12 ms (A₊ .01, A₋ .0105, τ 20 ms): Δw for each; then the window's integral sign.
3. λ₁ = 4 (notes per bar)², γ_leak = 3.9 vs 4.1: growth factor of |w| after 1,000 bars at η .001.
4. Two equal sections under subtractive normalisation: which wins, and what would you report from one run?
5. Echo delay 30 ms with τ₋ 20 ms and 50 ms bins: does each rule push the echo up or down? Then run Lab C.
6. A nod delay of 3 s: choose τ_elig, and say what a 30 s trace costs.
7. A neuromorphic chip offers additive STDP with hard bounds and a fixed window ratio of 0.98: predict what
   happens to uncorrelated inputs, and name the setting you would change.

## 11. Symbols (block "Proposed by row 29" in neuro-terms.md)

Taken over: x_i, y as N7's input and output of a system (here input rates and output rate), K, Δt (bin, N18),
R (rate, round 3) where a firing rate is named in Hz, N (count), dt (step), V, θ (LIF threshold, N10), V_reset,
t_ref, C_m, g_L, E_L, PC1 in words (round 23), σ_j² (variance along axis j, N21).
New: **w_i** (weight of synapse i; always subscripted; bold **w** the vector; bare italic *w* stays N5's device
correction), **w_max**, **η_syn** (plasticity rate per update; bare η is N5's), **C_x**, **Q_x** (input covariance
and second-moment matrices; C_m stays capacitance), **μ** (mean input vector), **θ_M**, **τ_M** (BCM's sliding
threshold and its time constant; θ is N9's mark), **A₊, A₋, τ₊, τ₋** (window; A₋ written positive with the
minus sign shown), **the lag** t_post − t_pre (ms, no symbol: Δt is the bin), **τ_elig** (trace time constant;
τ_e is N7's synaptic constant), the third factor in words ("the nod"; Ω is the ohm, R a rate, M, D, m, g
taken), the trace in words (*e* is N5's), **τ_syn** (synaptic current decay in stdp.py).
Words: the counted rule, the loudest voice, clip, a fixed leak, renormalise, graded / sharpened, selectivity,
the imprint, the rate rule, drift, the trace, the late nod.

## 12. Prerequisites and links

Prerequisites (exact catalogue titles; current: the first two): Neurons, Synapses & Neural Signaling;
Plasticity, Sensory Systems & Motor Systems. **Proposed additions for the coordinator**: PCA & Dimensionality
Reduction; Hodgkin-Huxley & Leaky Integrate-and-Fire Models; Spike Trains, Local Field Potentials & Neural
Population Activity; Eigenvalues & Eigenvectors.
Links in: plasticity.jsx (section 1, the promise); later: Spiking Neural Networks, Biologically Plausible
Learning Rules, Computational Models of Memory (all list this lesson as prerequisite).
Links out: the prerequisites; Firing-Rate Models and Recurrent Network Dynamics (forward); Modern Hopfield
Networks; Monte Carlo & Temporal Difference (TD) Methods; K-Means & Hierarchical Clustering (competitive
learning, one sentence); Independent Component Analysis (nonlinear Hebbian rules, one sentence, optional);
Neuromorphic Computing.

## 13. Claim ledger (how each source was read)

| claim | source | how read |
|---|---|---|
| Hebb's postulate wording; eqs 19.1–19.3 (rate rule, AND condition, prototype), 19.6 covariance, 19.7 Oja "converges asymptotically to synaptic weights that are normalized", 19.8–19.9 BCM sliding ν_θ, 19.10 pair STDP with A₋ usually negative; LTP at post spike, LTD at pre spike; electric fish anti-Hebbian; "characteristic differences" between systems | Gerstner, Kistler, Naud & Paninski, *Neuronal Dynamics* (2014), §19.1, §19.2 online | neuronaldynamics.epfl.ch Ch19.S1, Ch19.S2, 27 Dec; fragments; equations as LaTeX text |
| exponential growth of weights along eigenvectors, "grows without bounds", PCs need centred data | same, §19.3.2 | Ch19.S3, 27 Dec, fragments |
| multiplicative → principal eigenvector, "graded"; subtractive → "almost all synaptic strengths reach either the maximum or minimum", "sharpened" | Miller & MacKay 1994, *Neural Computation* 6:100 | abstract (Caltech repository page), 27 Dec |
| STDP competition; "Inputs that fire the postsynaptic neuron with short latency or that act in correlated groups" win; balances strengths | Song, Miller & Abbott 2000, *Nat Neurosci* 3:919 | abstract (Europe PMC, PMID 10966623); full text not read |
| time-averaged postsynaptic activity in the rule; "converges with probability 1 to points of maximum selectivity" | Bienenstock, Cooper & Munro 1982, *J Neurosci* 2:32 | abstract (Europe PMC, PMC6564292); full text not opened |
| Oja 1982 *J Math Biol* 15:267 | — | **not read** (subscription); named as the origin only "as Gerstner et al. cite it"; the rule from Neuronal Dynamics eq. 19.7, the derivation [ours] |
| "Hebbian plasticity alone leads to a positive feedback loop"; normalisation in models "seconds or less" vs scaling "only after hours"; "too slow to stabilize"; rapid compensatory processes; cultures "return to their target rate of 5 Hz during the following 24 h" (their ref. 1) | Zenke & Gerstner 2017, *Phil Trans R Soc B* 372:20160259 | Europe PMC full text (PMC5247595), first 100,000 characters, fragments |
| synaptic scaling in cortical cultures, "over a 48-hour period" | Turrigiano et al. 1998, *Nature* 391:892 | abstract |
| timing "is just one of several factors (including firing rate, synaptic cooperativity, and depolarization)" | Feldman 2012, *Neuron* 75:556 | abstract (Europe PMC); full text returned 500 once — **stopped, not read** |
| "complex dependence of LTP and LTD on rate and timing" | Sjöström, Turrigiano & Nelson 2001, *Neuron* 32:1149 | abstract |
| anti-Hebbian timing, "depression occurring only if the postsynaptic spike follows EPSP onset within 60 ms", mormyrid electrosensory lobe | Bell et al. 1997, *Nature* 387:278 | abstract |
| three-factor definition; eligibility trace "a transient memory of past Hebbian coincidence events"; RL traces "a few hundred milliseconds" (models); tagging "~1 hr" | Frémaux & Gerstner 2016, *Front Neural Circuits* 9:85 | frontiersin.org full text, first 100,000 characters, fragments |
| additive STDP bimodal, needs hard bounds; multiplicative stable but weak competition; the dilemma | Gilson & Fukai 2011, *PLoS ONE* 6:e25339 | journals.plos.org full text, fragments |
| LIF and its parameters | hhlib.py (Hodgkin-Huxley & LIF lesson) | copied unchanged, checksum |

## 14. Open questions for the design review

1. Symbols: w_i (subscripted) against N5's bare *w*; η_syn against N5's η; the third factor and the trace in words. Row 24 writes couplings **W_ab** (capital,
   mV per Hz) and row 27 **w_EE** (lower case, both subscripts): one convention for weights should be ruled;
   this page follows row 27's lower case with subscripts (a weight onto one cell from input i is w_i).
2. The STDP setting is our own (current synapses, excitation only); output settles near 50–60 Hz, higher than
   Song et al.'s regime as their abstract describes it. Is "loosely after Song et al., not read in full"
   enough, or should a balanced (inhibitory background) variant be a planned arm?
3. S5 (weight-dependent STDP) is optional; should it be required, given that the page quotes Gilson & Fukai?
4. Row 24 had no design yet; the rate neuron here is linear and needs no gain function. If row 24 settles a
   symbol for the population rate other than R, this page follows it.
5. The counted rule beats Oja's rule at equal data in the pilot: the page puts that in the opening and the
   answer. Is the falling-step Oja arm the fair "best form" (equal freedom: two dials searched vs none for the
   counted rule)?

## Status

DESIGN READY (stage 1, 27 Dec 2026). Pilots used about 10 processor minutes; finals budget proposed 20, ask at 16.

## Response to design review (round 31)

1. **Symbols.** w_i always subscripted (bold **w** page-only); couplings between populations are w_ab (target first)
   and do not appear here; bare w stays N5's. μ → **μ_x** (D2, F5, L1, L5), γ → **γ_leak** (answer 3, D3, L3,
   practice 3), correlation in words ("correlation .2", S1 and pilot lines), λ₁ introduced as "the top eigenvalue of
   C_x" at first use on the page, u_j with subscripts, the falling step written with t (bars) and t₀. The rest as
   proposed. My note about "W_ab" is withdrawn: row 24 writes w_ab.
2. **Counted rule against Oja.** The page says the comparison is generous to Oja (two searched dials against none).
   Oja subtracts a running mean (time constant min(1000, n/2) bars, as in the pilot), the counted rule the sample
   mean; a true-mean Oja is printed once as a side row. Oja makes one pass over the bars. L7 now reads: "better"
   only if the paired 95 % t interval of (counted − Oja) angle lies below 0; "level" if it lies inside ±1°;
   otherwise "not settled" — at each n, for Oja's better form (constant or falling step, chosen on tuning seeds).
3. **Song et al.** "Loosely after" removed; every E3 setting is [choice]; only abstract claims are quoted; the page
   says its 50–60 Hz regime is its own and compares it with nothing published. No balanced variant.
4. **Answer point 8** reworded: echoes are "also positively correlated in 50 ms counts (rate rule +.027, against
   +.051 for the leaders)".
5. **New drawing F12b** (after F12, before the drift plot): for leaders, echoes and voices alone, the measured
   pre–post cross-correlogram over −50…+50 ms (from the frozen-weight run of S3, in pairs per second per input
   per ms bin) laid over the window, the product shaded by sign; the shaded sum is the drift. make_results
   computes it from saved spike times of the S3 drift run (one seed), and check_claims ties the shaded sums to
   the drift printed in the S3 table.
6. **Unread sources.** Oja 1982 named "as Gerstner et al. cite it"; Feldman 2012 abstract quote only; Zenke &
   Gerstner's "5 Hz … 24 h" printed as their sentence citing their reference 1.
7. **D4** now states C_x positive definite (λ₁ > 0), a start with a component along u₁, and that the length
   relaxes at −2ηλ₁ (|w| = 1 an attractor); the page prints it in the statement box.
8. **Prerequisites** as ruled: PCA & Dimensionality Reduction and Eigenvalues & Eigenvectors are catalogue
   prerequisites (coordinator's edit); Hodgkin-Huxley & LIF and Spike Trains are linked at first use.
Rulings applied: S5 stays optional and is cut first; Gilson & Fukai quoted as theirs, "not tested here" unless S5 runs.

## Finals as run (written before each part was run)

[Added at closure: file times cannot confirm that order. This file was last saved after every run, and
e3_timing.py, which holds the cut settings, was saved before the results were gathered; only e1_brakes.py's
rerun reproduces results.json exactly.]

- Time step of the spiking runs changed from 0.25 to 0.5 ms **before any final run**, for the budget (a timed
  20 s job at 0.25 ms projected the STDP parts alone past the ask mark). All other E3 settings as fixed above.
- Processor seconds after E4, E1, E2 (E2 run twice: its last lines first printed "nan" for a run with no finite
  weights; the printing was changed and the program run again, same settings and seeds) and S1, S2: about 582 s.
  The STDP parts cost about 30 % more than the timed job. **Cut written before running the rest**, to stay under
  the 16-minute mark: S3 drift runs 40 s per echo delay (not 60); S4 (balance) runs 2 choirs per ratio for 300 s
  (not 3 for 600); S5 not run. E1 is run once more with extra saved fields (per-choir weights and lengths for
  Lab A); its settings and seeds are unchanged and its printed lines must match the first run.
- Revised before running drift and balance (839 processor seconds used): E1 is **not** run again (projected
  total would pass 960 s); e1_brakes.py stays as it was run, and Lab A shows each choir's group means and final
  length from the saved file, with the median length curve. Projected total with drift and balance ≈ 930 s.

## Finals: results against the lines (all [ours]; full numbers in public/learn-code/hebbian/results.json)

- L1 passed (runaway 20/20; cosine with the mean-rate direction ≥ .9995 after 1,000 bars). **L2 failed narrowly**
  (covariance cosine ≥ .98 in 19 of 20; lowest .977). L3 passed. L4 passed (12 of 12 at the bound, 20/20).
  **L5 failed narrowly** (Oja centred cosine ≥ .99 in 18 of 20 [corrected from 19]; lowest .989; lengths 1.0016–1.0019).
  **L6 failed**: by the planned rule (each alto within 1 % of w_max, each tenor below .05 w_max) 9 of 20; the
  line asked for 18. [Corrected: this line first said 13 of 20, a count by neither rule.] By a looser count chosen
  after the runs (within 10 % of the top): exactly four at the top in 20 of 20, the four altos 14, tenors 1, a mix
  with the soloist 4 (14 also with every other weight below 5 %). Equal-sections control at 10 %: altos 8,
  tenors 12, mixed 0 (the program's own printout at 1 % gave 4, 9, 7).
  Oja's tenor ÷ alto ratio median .629 (PC1 .645), within .05 in 13 of 20.
- L7: counted − Oja (better form chosen on tuning seeds) −1.74 [−5.71, +2.24] at 50 bars (not settled); better at
  200, 1,000 and 5,000 bars. No tuned value sat at a list end. Side row, Oja with the true mean: 7.36° against
  11.07° (running mean) and 3.69° (counted) at 1,000 bars.
- B1, B2 passed (BCM median .852, all ≥ .83; Oja .097; subtractive .638; imprint .516). **B3 failed at θ_M = 1**
  (17 of 20 died or ran away; 18 needed); the other fixed thresholds pass. B5: τ_M 500 fails (6 ran away, 14 died),
  5,000 all ran away. Winning songs: song 3 in 9, song 4 in 11, songs 1 and 2 never (seen after the finals).
- S1 passed 10/10 (section .989–.994, rest .496–.552, near bounds .85–.915). S2 passed (settled ratio .993; held
  weights 7.77). S3 drift passed (echoes negative and leaders positive in 10/10; rate rule positive for echoes at
  every bin from 5 to 100 ms). **The echoes' learning line failed** (below 0.1 of the bound in 0 of 10 [corrected from 1]; lowest .200, median
  about .50), against the pilot's .018 at dt 0.25 ms; cause not tested. S4 (2 choirs × 300 s): lone voices
  .995, .99, .49, .18 of the bound at ratios .95, 1.0, 1.05, 1.1. S5 not run.
- T1, T2 passed.
- Practice numbers were changed from section 10 of this design before writing, so that no lab state or body
  number gives an answer away (window with τ₊ 16 / τ₋ 32 ms and lags +7 / −11 ms; three equal sections; echo at
  30 ms with τ₋ 35 ms and 25 ms bins; a nod at 4 s; a chip with τ₋ = 10 ms and A₋ = 1.5 A₊).

## Drawing plan (full pass, Dec 2026)

Every object, structure, process, setup and relationship the page names, the kinds of view each
needs (thing itself, cut-away, zoom levels, process, system in context, flow, timeline, scale,
comparison, map of relations, data plot), the drawing that shows it now, and what was added.
**[maths]** / **[data]** mark rows that are mathematics or plots; they do not replace a thing.

| Named thing | Views it needs | Drawing now | Added in this pass |
|---|---|---|---|
| the choir (analogy world) | analogy scene | ChoirFigure | kept |
| the receiving cell, its inputs and synapses (the rate-model unit; "what a synapse can see") | the model (kept: locality is the point); thing itself; zoom (cell → one synapse); comparison model vs real | SynapseFigure (circle unit) only | **SpineFigure** (section 2, right after the model): a Pyramidal cell with spines, five input axons ending in boutons on its dendrite, synapse 3 circled and zoomed to a Synapse (bouton, cleft, spine head, receptors); labels x₃ arrives, w₃: receptors, y: dendrite's V, on a spine, y: its spikes, receiving cell. Kit: Pyramidal, Synapse |
| one Hebbian update traced | process [maths] | UpdateFigure | kept |
| the runaway loop | process; map of relations | LoopFigure | kept |
| the input cloud, loud vs together | [data] | CloudFigure | kept |
| growth of the weights | [data] | NormFigure | kept |
| four brakes in the weight plane | comparison [maths] | BrakesFigure, BrakesLab | kept |
| Oja's update on the circle | [maths] | OjaFigure | kept |
| graded vs sharpened weights | comparison [data] | GradedFigure | kept |
| the counted rule vs the local rule | comparison; flow | CountedFigure | kept |
| angle to PC1 by bars | [data] | AngleFigure | kept |
| songs, BCM curve, selectivity | [maths]/[data] | SongsFigure, BcmFigure, SelectivityFigure | kept |
| a spike pair and the window | timeline [maths] | WindowLab | kept |
| pre and post traces | timeline | TracesFigure | kept |
| the spiking singer's wiring (leaders, echoes, alone) | map of relations; flow | WiringFigure | kept |
| section/rate/echo results, correlograms | [data] | SectionHistFigure, RateFigure, CorrelogramFigure, EchoHistFigure, EchoLab | kept |
| leaders and echoes on a time line | timeline | TimelineFigure | kept |
| the late nod and the eligibility trace | timeline | NodLab, NodPlotFigure | kept |
| a pairing experiment (slice, two cells, pipettes, stimulating electrode; rate, timing, depolarisation, inputs together) | system in context; thing itself (set-up) | ProtocolFigure only (boxes of words) | **PairingFigure** (section 12, before ProtocolFigure): a CortexSlab with two layer-5 Pyramidal cells, a patch Micropipette sealed on each (pipette 1 makes the sending cell spike: rate, timing; pipette 2 records and holds voltage: depolarisation), and a Microwire stimulating electrode in layer 2/3 (inputs together). Kit: CortexSlab, Pyramidal, Micropipette, Microwire |
| what the experiment sets vs what the rule reads | map of relations | ProtocolFigure | kept, now after the set-up it maps |
| two window shapes (Hebbian, anti-Hebbian) | comparison (schematic) | WindowShapesFigure | kept; text adds Feldman's cerebellar case in words |
| a mormyrid electric fish; cortical cultures; a learning chip (practice 7) | — | not drawn | named in passing in one sentence each, no mechanism of theirs is explained; not drawn |

Text revised: section 2 now locates the model's dashed box on the real cell (one contact where x₃,
w₃ and the dendrite's voltage meet) and adds that one input is several contacts (Markram et al.
1997); section 12 walks through the set-up by its labels before the relation map, and the
paragraph after the map now cites Feldman 2012's full text instead of its abstract.

### Source log, full pass (30 Dec 2026)
| source | route | what was read | used for |
|---|---|---|---|
| Feldman 2012, *Neuron* 75:556 (PMC3431193) | Claude in Chrome, PMC full text, 29 Dec 2026 (unread-sources pass) | the multi-factor section: rate, cooperativity, postsynaptic voltage; timing dependence restricted to some dendritic locations; anti-Hebbian LTD in distal L2/3 and L5 dendrites with low cooperativity becomes Hebbian STDP when depolarised; cerebellar parallel-fibre LTD peaking at 80–150 ms pre-before-post | CONFIRMS the quote (now cited without "abstract"); ADDS two sentences in section 12 and the opening's timing claim |
| Bliss & Lømo 1973, *J Physiol* 232:331 (PMC1350458) | Claude in Chrome, PMC abstract and methods page, 29 Dec 2026 | potentiation in anaesthetised rabbits after brief trains | opening: names the first report (no numbers repeated: the Plasticity lesson owns them) |
| Markram, Lübke, Frotscher, Roth & Sakmann 1997, *J Physiol* 500:409 (PMC1159394) | Claude in Chrome, PMC abstract and scanned methods page, 29 Dec 2026 | paired recordings of L5 thick-tufted pyramidal cells, rats P14–16, 32–34 °C; 4–8 contacts per connection (mean 5.5, n = 19), basal 63 %, apical oblique 27 % | ADDS in section 2 (one input = several contacts) and section 12 (the paired recording drawn) |
| Oja 1982, *J Math Biol* 15:267 | Springer, HTTP 503 on every retry (last 29 Dec 2026); no open copy found | — | still UNAVAILABLE: named in Technical references with the reason and what it would have checked; the rule stays sourced to Neuronal Dynamics eq. 19.7 |

The old "Not read (subscription)" wording for Oja is replaced by the actual reason (server
unavailable). Every source mark now names its source and links to its reference (21 marks; one bare
"[source]" in the marking legend replaced by the convention "[source: …]").
