# Firing-Rate Models and Recurrent Network Dynamics: E/I Balance and Attractors — design (stage 1)

Topic id `firing-rate-models-and-recurrent-network-dynamics-e-i-balance-and-attractors`, module
computational-neuroscience, reader position 24 (wave four). New topic; nothing published. Stage 1:
research and design only. Proposed short name `ratenet`: drawing classes `rnt-*`, program folder
`public/learn-code/ratenet/`, page file `src/learn/data/topics/ratenet.jsx`.

**Catalogue promise** (src/learn/data/curriculum/neural-expansion.js, lines 223–232). Summary:
replace spiking neurons with firing rates and show when that holds against a LIF population; then
recurrent excitation and inhibition give stable states, oscillations, runaway and persistent
activity, each read from fixed points and their stability. Outcomes: (1) derive and check a rate
model against a simulated spiking population and name where it fails (synchrony, low rates);
(2) fixed points of a two-population E/I model, classify stability, predict oscillation or runaway;
(3) a small attractor network that holds a value after input is removed; measure drift and noise
sensitivity. Sequence (six stages), visual ("phase plane with nullclines and linked rate traces",
"Will this E/I network settle, oscillate or run away?"), practice ("fit a rate model to a simulated
LIF population, then predict three E/I parameter settings before simulating them"), three
misconceptions (a rate model approximates a population, not spike times; balance means large inputs
that cancel, not weak ones; an attractor is not a perfect integrator: it drifts) and review focus
(asynchronous firing and timescale separation; Jacobian signs and eigenvalue classification; link,
not re-teach, phase-plane methods). Every item is placed in section 3; nothing is dropped.

**What the published pages hand to this page.**
- *Hodgkin-Huxley & Leaky Integrate-and-Fire Models* (firing.jsx): the integrator, its rate curve
  (formula T1), t_ref, θ, V_reset, and the sentence that the integrator is the model "for rates in
  large networks". This page starts from that cell and its rate curve; noise blurs the curve.
- *Brian2, Nengo & Neural Simulation Workflows* (simflow.jsx, section 6): the CUBA benchmark network
  of 4,000 cells (3,200 E, 800 I), run for reproducibility, never asked why it fires as it does. Its
  wiring drawing (NetworkFigure: per-cell arrays, target lists) is reused by link, not redrawn.
- *Spike Trains, LFP & Population Activity* (spike-trains.jsx): the population rate ("all carts on
  the street at 8:05"), bins Δt, ISI, CV, and its own model in which raising excitation and
  inhibition together left the rate put while the field rose. This page explains why such a pair can
  cancel and links back.
- *Dynamical Systems Theory & Chaos* (dynamical-systems-theory-chaos.jsx): Jacobian, eigenvalues and
  local stability, phase portrait, nullclines, saddle, centre, limit cycle, supercritical Hopf. Linked
  and reminded in one line each; the 2×2 trace–determinant reading is derived here because it is
  what the E/I question needs (that lesson does not give it).
- *Ordinary Differential Equations & Linear Systems*: matrix exponential, saddle trap. Linked.
No published page names this topic yet (grep 27 Dec: no link to `firing-rate-models…`).

## 1. The reader's question and its answer, in plain words

**Biology first.** A patch of cortex holds excitatory cells that excite each other and inhibitory
cells that excite no one and are themselves driven by the excitatory cells. Ozeki et al. (2009),
recording inside cells of cat primary visual cortex, report that during surround suppression "the
inhibition that cells receive is reduced, not increased" [source, abstract]: the cells were
quieter and yet inhibition fell. Their explanation is that "excitatory recurrence alone is strong
enough to destabilize visual responses" and "feedback inhibition maintains stability" [source,
abstract].
(A second paper was removed at closure round 1 under the refusal rule; see the source log.)

**The engineer's question (opening).** An optogenetics engineer will push the inhibitory cells of a
small network harder (a light that adds a steady depolarisation to them only). Will their rate go
up, as everyone expects, or down? And will the network settle, ring, oscillate or run away? A
network of 1,000 spiking cells answers each question only by being run; it cannot be read. **Can
two equations, one rate per population, tell before the experiment — and where do they lie about
the spiking cells they stand for?**

**Answer (plain; pilot numbers [ours], finals fixed in section 6).**
- Replacing 1,000 cells by two rates works for **steady, asynchronous** firing, if the rate curve
  is the noisy integrator's curve *and* carries the noise the network makes for itself. Built from
  the outside noise only, the two-rate model put the excitatory rate at 7.7 Hz where the network fired
  at 14.3 Hz; adding the recurrent noise gave 14.2 Hz (I: 19.0 against 16.1 Hz) [ours, pilot 1].
- **The paradox, predicted.** Along a sweep of E→E strength, the network's inhibitory rate after
  +1 mV of drive to the I cells went +0.64, +0.45, +0.18, then **−0.70 Hz**; the two-rate model
  went +0.88, +0.71, +0.41, −0.22 Hz: the sign flips at the same place [ours, pilot 2b, one seed]. The
  flip is where the excitatory loop alone would run away (the loop gain Γ_E passes 1).
- **The simple rules, unsoftened.** *The hand rule* ("push I, I goes up") is right below the flip
  and wrong above it, by construction. *The weights-only (balance) rule* (rates from the wiring
  alone, no rate curve) predicts a fall everywhere — wrong in sign below the flip, and about ten times too
  large just above it (−6.7 Hz against −0.70) [ours, pilot 2b]. *Try it* (run the network,
  or on tissue the experiment) is the limit, never ranked.
- **Settle or oscillate.** Slowing the inhibitory synapse from 6 to 12 ms, the model's eigenvalues
  cross into the right half-plane and the network's population rate jumps from 2.6 to 7.1 times its
  Poisson spread: the onset is where the model says. The **frequency** is not: the model's 29 Hz at the
  first unstable setting (12 ms) against 11.5 Hz in the network [ours, pilot 6]; the rate model also has
  no 1.5 ms delay. The linearisation says *whether*, not *how
  fast the rhythm runs* once it is large (*Neural Oscillations & Attention in the Brain* takes up
  rhythms).
- **Where it fails.** Fast transients: with noisy cells the population follows a step within 2.5 to
  4 ms, so a rate equation with the membrane's 20 ms is the worst of the forms tried (rms 3.6 to 4.2 Hz
  against 1.9 to 2.5 for no lag at all) [ours, pilot 3]. Synchrony: with weak noise the cells fire in
  step and the population rate rings, which no first-order rate equation does. Low rates and small
  counts: the rate is a mean over cells; a few cells at a few hertz give a count, not a rate.
- **Balance is large, not weak.** With 4, 16 and 64 times the inputs per cell, each weaker by the
  square root, the excitation onto an E cell grew 20 → 40 → 80 mV and the inhibition 11 → 32 → 99 mV,
  while the E rate stayed at 4.8 Hz, the I rate approached and passed the weights-only value (5.4 →
  7.7 → 11.6 Hz against 10 at ×64) and the firing became irregular (median CV 0.34 → 0.71 → 0.88) [ours, pilot 5e,
  fast synapses; with slow inhibitory synapses the large network fell silent or swung: pilot 5d].
- **Holding a value.** A ring of 32 rate units holds an angle after its cue goes: even units and
  input noise moved the bump by under 1° in 10 s; units whose gains differ by 2 % let it slide up to
  48° (no noise) to a preferred place, where it stays [ours, pilot 4, five seeds]. Without recurrence the bump is
  gone within a few τ.

**What the engineer does differently.** Before stimulating inhibitory cells, works out whether the
excitatory loop alone is unstable (Γ_E > 1); if so, expects the steady I rate to *fall* and reads the
fall as evidence of that regime, not as a failed stimulation; uses a rate model with the network's
own noise to predict steady rates and onset of oscillation, never its frequency or its fast response;
for a circuit that must hold a value, budgets drift from unevenness first and noise second. No claim
about any device, therapy or patient; every number above is a simulation of ours.

## 2. The world: the school dining hall at lunch (all numbers invented)

Children at lunch in a school dining hall talk; the louder it is, the louder each child talks to be heard
(they excite each other). Lunchtime supervisors hush tables, more often the louder it gets (inhibition driven
by excitation); a hushed child is quiet for a while. Count words per minute (loud talking) and hushes per minute.

| dining hall | network | symbol |
|---|---|---|
| words per minute (loud talking) | excitatory population rate | R_E (Hz) |
| hushes per minute | inhibitory population rate | R_I (Hz) |
| how much louder a child gets when it is louder around | E→E coupling | w_EE (mV per Hz) |
| supervisors hushing more when it is loud | E→I coupling | w_IE |
| a hush quietening a child | I→E coupling | w_EI |
| supervisors getting in each other's way | I→I coupling | w_II |
| a cup of coffee for every supervisor | extra external drive to the I cells | Δμ_ext,I (mV) |
| supervisors react a minute late | slow inhibitory synapse | τ_I (ms) |

What it makes visible without equations:
- **coffee for the supervisors**: they hush more, it gets quieter, so there is less to hush. If the
  children would calm down by themselves without supervisors, the quieter hall still needs more
  hushes than before (the hand rule holds). If the children would whip each other into a roar
  without supervisors (loud talk feeds itself), the supervisors must hold back a runaway; with coffee it
  settles so much quieter that they end up hushing *less* than before. The coffee's effect on the
  supervisors' own count depends on the children, not on the coffee;
- **late supervisors**: by the time they hush, the roar is already at its peak; they hush on into the
  silence; waves of noise (oscillation);
- **too few supervisors**: a roar (runaway);
- **many loud children and many supervisors** in a big hall: everyone is pushed hard both ways and the
  level is set by the balance, not by either side (balance).
**Where the world stops** (on the page): children choose; cells sum currents. The hall has no
memory of what was said: attractors (section 3.8) leave the dining hall. Nothing claimed
about real children.
Checked against neuro-terms.md "Worlds taken" (all 22 entries through row 13's stadium) and the
repository: "dining hall" nowhere; canteens appear as order-ticket and tray-camera data (nlp-meta.jsx,
object-detection.jsx), not as a noise loop; no school, supervisor or shouting world. **Not a
playground**: rows 27 (the playground swings) and 23 (the swing behind the hedge) hold swings; a hall
with no swing, ball or yard keeps the three apart; no microphone (N3's) — loud words are counted by ear; laughter is N20's comedy
club (a room's mood, not a two-party loop): different mechanism, said in neuro-terms.md.

## 3. Story, section by section, with bridges and the need for each idea

0. **Opening.** Ozeki et al.'s quoted result; the engineer's
   light on the inhibitory cells; the question; the dining hall drawn (D1); the simple rules named
   with pilot numbers (finals replace them); "in brief". *Bridge:* to predict anything we need a
   description small enough to reason with: one number per population.
1. **From spikes to a population rate.** A thousand unconnected integrators (row 10's cell) with a
   noisy input; the raster, the count per bin, the population rate (Spike Trains' third rate) (D2).
   The rate depends on the input mean μ and its noise σ_in: the **rate curve of a noisy integrator**
   R_∞(μ, σ_in), drawn at two noise levels beside row 10's noise-free curve (D3; formula T1 of the
   integrator lesson reminded, its noisy form T4 given and checked against simulation: pilot 1(a)
   matches within 1.0 Hz (E) and 2.7 Hz (I), the simulation a few per cent low because of the 0.1 ms
   step (L7)). *Need:* the curve that will stand for 1,000 cells. Misconception 1 said here: the
   population rate is a count over cells, not a forecast of one cell's spike times.
   *Bridge:* the curve is the steady answer; how fast does the rate follow a change?
2. **The rate equation and when it is fast or slow.** τ dR/dt = −R + R_∞(μ(t)) as a block diagram (D4).
   Step in μ: the spiking population against three forms: no lag, τ = τ_m (Gerstner et al.'s
   low-pass form, eq. 15.13–15.14, which they themselves call slow), τ fitted (F-step). With noise the
   population answers in a few ms; the 20 ms form is worst. With weak noise the cells fire in step
   (D5: asynchronous and synchronous rasters side by side) and the rate rings at their firing rate:
   **failure 1, synchrony**; **failure 2, fast transients**. In the network the input arrives through
   synapses that decay with τ_syn, so the rate equations use τ_E = τ_syn,E and τ_I = τ_syn,I (stated
   as the model's assumption, tested in section 5). **Failure 3, low rates and few cells**: shown in
   one panel (100 cells at 2 Hz: the bin count is mostly zeros). Lab B.
   *Bridge:* now connect two such populations.
3. **Two populations wired together.** D6 the circuit (E pool, I pool, four arrows, external drives,
   counts k_E, k_I and jumps ΔV_ab, the delay), D7 one E cell's inputs. From wiring to coupling:
   w_ab = τ_m,a ΔV_ab k_b (mV per Hz), derived from the mean of the synaptic current (T5). The model:
   τ_E dR_E/dt = −R_E + R_∞,E(μ_E), μ_E = μ_ext,E + w_EE R_E − w_EI R_I (and for I). Wilson & Cowan
   (1972) named as the origin ("spatially localized populations containing both excitatory and
   inhibitory model neurons" [source]); their F was a sigmoid, as in Neuromatch's tutorial (W2D5,
   whose default numbers are quoted once) — same equation, other curve. **The network's own noise**:
   σ_in² = σ_ext² + τ_m Σ ΔV² k R (T6); without it the steady rates are wrong by half (pilot 1).
   *Need:* the two-equation model the rest of the page reads. *Bridge:* where does it settle?
4. **Nullclines and fixed points.** D8 the phase plane, labelled: the E-nullcline (where R_E stops
   changing), the I-nullcline, their crossing, flow arrows, one trajectory. Reminded in one line:
   nullclines and equilibria (Dynamical Systems, section on phase portraits). Three crossings when
   E→E is strong (D14: low, middle, high; the high state capped near 1/t_ref): **runaway** becomes a
   jump to a high state; pilot 2 shows our network jumping to 146–375 Hz at strong E→E (a model's
   ceiling, not a cortical rate). *Bridge:* a crossing is a rest point; is it one the network stays at?
5. **Stability from the Jacobian.** Linearise (D9): the Jacobian 𝒥 = diag(1/τ_E, 1/τ_I)(S − 1), with
   S = [[s_E w_EE, −s_E w_EI], [s_I w_IE, −s_I w_II]] the slopes × couplings (s_a = dR_∞,a/dμ; with the
   network's own noise, total derivatives with respect to the rates) and −1 the leak on each diagonal.
   The couplings carry the signs (E pushes both up; I pushes both down); 𝒥's E→E entry (Γ_E − 1)/τ_E
   changes sign at the flip. Trace–determinant reading (T7, derived from the characteristic polynomial; D9's
   classification plane: stable node, stable spiral (damped ringing), unstable spiral (oscillation
   grows to a limit cycle: Hopf, linked), saddle (runaway or switch)). The excitatory loop gain
   Γ_E = w_EE R_∞,E′ (no unit): E alone is unstable when Γ_E > 1 (T8). Slow inhibition and the
   oscillation loop (D13). Lab A (the catalogue's lab). The experiment E-osc (section 6). Review focus:
   Jacobian signs checked numerically against finite differences of the model (stage 2 check).
   *Bridge:* back to the light on the inhibitory cells.
6. **The paradox.** D10: extra drive to I moves only the I-nullcline; the fixed point slides along
   the E-nullcline; if the E-nullcline rises there (Γ_E > 1, an inhibition-stabilised network), the
   new point has *less* inhibition (T9). D11 the experiment's layout and timeline (drive on, wait for
   the transient, steady window). The main experiment E-par (section 6): rate models against the
   spiking network on unseen settings, with the hand rule, the weights-only rule, the carried number
   and try-it. The transient: I rises first, then falls (shown on one trace: the reason a short pulse
   can show the opposite sign). Ozeki et al. carry the biology (no other ISN paper is named).
   *Bridge:* why is real cortex often in this regime? Because inputs are large.
7. **Balance: large inputs that cancel.** van Vreeswijk & Sompolinsky (1996): balance "emerges
   naturally in large networks", the network "exhibits a linear response", dynamics "strongly
   chaotic" [source, abstract]. T10: with k inputs of size ∝ 1/√k, each side grows ∝ √k and only
   their difference may stay finite, which forces W R + μ_ext ≈ 0: the weights-only rule, and its
   positivity condition. E-bal (D12: bars of the currents onto one E cell at three sizes; the voltage
   hovering below threshold and crossing by fluctuations). Misconception 2 said here. (The slow-synapse collapse goes to section 10.) Link back to Spike Trains' E-and-I-together scenario.
   *Bridge:* so far the network forgets its input once it is gone. Can it hold one?
8. **Attractors: holding a value.** Biology first: the fly's heading (Seelig & Jayaraman 2015: "a
   representation of the animal's orientation is maintained in this network through persistent
   activity"; Kim et al. 2017: a ring that "can sustain a bump-like activity pattern", an artificial
   bump "maintained by the circuit" [source, abstracts]); the goldfish/primate eye-position integrator
   as Seung's "attractive line of fixed points" needing "precisely tune[d] positive feedback" [source,
   abstract]. (8a) one population with self-coupling w_EE (linear range): τ_eff = τ/(1 − w_EE·slope) (T11, D15); a loop of 1 holds
   any value, slightly off drifts exponentially; misconception 3. (8b) the ring (D16 anatomy beside a
   schematic fly ellipsoid body, "schematic, not to scale"; D17 the landscape along the ring: flat when
   even, bumpy when uneven, noise as kicks). E-ring; Lab C. The discrete switch (D14's two stable
   states) contrasted: robust but holds one bit.
9. **What the engineer does differently** — section 1's list, and the closing table (needs / enough
   where / misleads where) for: try it, rate model with the network's noise, rate model with outside
   noise only, weights-only rule, hand rule, Γ_E test, carried number.
10. **Where the description stops.** Current-based synapses (no conductance shunting); one cell type
   per population; homogeneous random wiring; no adaptation (row 10's add-on would add a slow
   variable); delay fixed at 1.5 ms; a rate model of a model, not of tissue. **Balance needs fast inhibition here**:
   with τ_syn,I 6 ms the ×64 network fell silent (E 0 Hz, I 13.3 Hz); at 3 ms it fired at 1.1 Hz in
   swings; at 1 ms 4.8 Hz (pilot 5d; finals print the E-bal slow row).
11. **The answer.** The opening's two questions and numbers answered; links out.

## 4. Overlaps

| idea | taught where | here |
|---|---|---|
| LIF cell, its noise-free rate curve, t_ref | row 10 (firing.jsx) | reminded with link; **new**: the curve blurred by noise, and the population |
| population rate, bins, CV, Poisson spread | row 19 (spike-trains.jsx) | reminded; used as measures |
| E and I together keeping a rate put | spike-trains.jsx (its field model) | linked from section 7; **new**: why (balance) |
| CUBA network, wiring arrays, seeds | row 11 (simflow.jsx) | linked; our network is a smaller cousin; the reproducibility rules followed, not taught |
| Jacobian, eigenvalues, nullclines, limit cycle, Hopf | Dynamical Systems Theory & Chaos | reminded in one line each; **new**: 2×2 trace–determinant reading, loop gain, ISN |
| rhythm generation, phase, attention claims | row 27 (Neural Oscillations, being designed: its pilots use Neuromatch's sigmoid Wilson–Cowan) | this page shows only *whether* a fixed point loses stability and that the linear frequency is not the rhythm's; row 27 owns the rhythm. Same equation form; symbols aligned via neuro-terms.md |
| fixed points and rotations of fitted latent dynamics | row 25 (Population Dynamics, being designed) | not here; row 25 starts from this page's fixed points |
| Kalman filter, identifiability | row 23 (State Estimation; research.md not yet on disk 27 Dec) | none; no shared demonstration |
| Hopfield memories | Modern Hopfield Networks | linked from 8 (discrete attractors); not taught |
| plasticity that could tune the loop to 1 | row 29 (Hebbian) | named once as a question |
| optogenetic drive as a method | Optogenetics, Chemogenetics… (unwritten) | the stimulation is a steady added current, said so |

## 5. Derivations, with conditions

- **T4 noisy rate curve** (Siegert / Ricciardi, as used by Brunel 2000; Brunel's convention
  τ_m dV/dt = −V + μ + σ_in √τ_m ξ): 1/R_∞ = t_ref + τ_m √π ∫_{(V_reset−μ)/σ_in}^{(θ−μ)/σ_in} e^{u²}(1 + erf u) du.
  Conditions: white noise, stationary input, V from rest, θ = 20, V_reset = 10 mV [choice]. Computed
  with erfcx for stability. Checked against simulation (L7). Source: to be read in stage 2 from a
  readable text (Neuronal Dynamics ch. 13 or Brunel's own text if readable); otherwise the page derives
  nothing it attributes and says "the standard first-passage result" with our check.
- **T5 coupling from wiring**: a spike adds ΔV τ_m/τ_syn to a current that decays with τ_syn; its
  mean over a train at rate R is ΔV τ_m R per input; k inputs: w_ab = τ_m,a ΔV_ab k_b. Condition: independent
  Poisson-like inputs (asynchronous state).
- **T6 the network's own noise**: σ_in² = σ_ext² + τ_m Σ_b ΔV_ab² k_b R_b (delta-synapse limit; our
  synapses filter, so it over-states the noise a little; said so).
- **T7 trace–determinant**: λ² − (tr 𝒥)λ + det 𝒥 = 0; det < 0 saddle; det > 0 and tr < 0 stable
  (spiral if tr² < 4 det); tr > 0 unstable; tr = 0 with det > 0 the Hopf line. 2×2 only.
- **T8 loop gain**: Γ_E = dR_∞,E/dR_E, the *total* derivative (through the mean, w_EE s_E, and through
  the network's own noise, ∂R_∞,E/∂σ_in · ∂σ_in/∂R_E). E alone (R_I frozen) has the 1×1 Jacobian
  (Γ_E − 1)/τ_E; unstable iff Γ_E > 1. The mean-only value w_EE s_E may be printed beside it, labelled.
- **T9 paradox**: at a stable fixed point, ∂R_I/∂μ_ext,I = s_I(1 − Γ_E)/det(1 − S), with det(1 − S) =
  τ_E τ_I det 𝒥 > 0; negative iff Γ_E > 1 (exactly, with the total Γ_E; the drive is a mean shift that
  enters only the I equation). ∂R_E/∂μ_ext,I = −s_E s_I w_EI/det(1 − S) < 0 in both regimes. On the
  E-nullcline dR_I/dR_E = (Γ_E − 1)/(s_E w_EI): it rises exactly when Γ_E > 1 (D10). Checked in
  test_ratemodel.py (sign of ΔR_I = sign of 1 − Γ_E).
- **T10 balance**: μ_E = √k(μ̃_E + W̃ R) with W̃, μ̃ independent of k; finite net input needs
  W̃R + μ̃ = O(1/√k) → R = −W̃⁻¹μ̃; positive iff μ̃_E/μ̃_I > w̃_EI/w̃_II > w̃_EE/w̃_IE (van Vreeswijk &
  Sompolinsky 1998 condition; the 1998 paper to be read in stage 2, else derived here and not attributed).
- **T11 line attractor**: τ dR/dt = −R + Γ_E R + μ(t) (one population, linear range, Γ_E = w_EE s_E):
  after the input, R(t) = R(0) e^{−(1−Γ_E)t/τ}; τ_eff = τ/(1 − Γ_E); Γ_E > 1 grows. With white input noise,
  at Γ_E = 1 the variance grows linearly in time (a random walk). Condition: linear (no threshold or ceiling reached).

## 6. Experiment plan, fixed before the finals

**Network** (netlib.py; all [choice]): 800 E, 200 I current-based LIF cells, τ_m 20 (E) / 10 (I) ms,
θ 20, V_reset 10 mV from rest, t_ref 2 ms, fixed in-degree k_E = 80, k_I = 20 per cell, random
without replacement; ΔV: E→E varied, E→I varied, I→E 3.0, I→I 3.0 mV; τ_syn,E 3, τ_syn,I 6 ms;
delay 1.5 ms; external drive μ_ext,E varied, μ_ext,I 16 mV, outside white noise σ_ext 4 mV (Brunel's
convention); dt 0.1 ms, exact update; 2.3 s, first 0.3 s discarded. Pilot 1 and 2 ran an earlier
default (I→E and I→I 2.0 mV, μ_ext,E 18 mV): printed only as development.
**Seeds**: development 1–20 (seen); finals 2401–2404 (row × 100 + run).

**E-par (main): drive the I cells, +1 mV.** Final grid (unseen): ΔV_EE ∈ {0.15, 0.25, 0.35, 0.45}
× ΔV_IE ∈ {0.6, 0.9} × μ_ext,E ∈ {19, 22} mV = 16 settings, each at 4 seeds, paired (same seed with
and without the +1 mV). Development grid (seen): ΔV_EE 0.1–0.6 at ΔV_IE 0.5, μ_ext,E 20.
Measured: steady R_E, R_I and ΔR_I, ΔR_E (Hz), 95 % t interval over the 4 pairs; a setting whose run
leaves the low state (R_E > 100 Hz) is scored "runaway" separately.
**Arms (each says what it is told):**
1. **the hand rule** — "push I, I rises": ΔR_I = R_∞,I′ Δμ (feedforward; told the I curve only).
2. **the weights-only rule** — ΔR = −W⁻¹Δμ (told the wiring only).
3. **rate model, outside noise** — fixed points of T4 with σ_ext (told wiring and the cell model).
4. **rate model, network noise** — the same with T6.
5. **the carried number** — ΔR_I measured at the nearest development setting by ΔV_EE (told the
   development runs; the reader's "we tried a similar network once").
6. **try it** — the network itself: a limit, never ranked.
**Score**: sign agreement on settings whose interval excludes 0 ("settled"); rms error of ΔR_I (Hz);
median |relative error| of steady R_E, R_I. Beside every error: the error of "no change" (ΔR = 0)
and, for steady rates, of the development mean.
**Success lines (fixed now):**
- L1: arm 4 has the right sign on every settled setting, and at least 10 of 16 are settled. (Pilot:
  sign right at 4 of 4, one seed.)
- L2: arm 4's rms error of ΔR_I is below arms 2, 3 and 5. (Pilot rms over 4 ΔV_EE: arm 4 0.32, arm 3
  0.06, arm 2 3.4 Hz — **arm 3 was better in the pilot**; the line stands as written and may fail.)
- L3: arm 4's median |relative error| of steady rates ≤ 20 % (R_E and R_I separately) and below arm
  3's in at least 12 of 16 settings. (Pilot 1 at the old default: R_E 1 %, R_I 18 %; arm 3 46 %.)
- Checks, not results (true by construction, printed as such, round 7 rule): arm 1 wrong on every
  settled fall; arm 2 wrong on every settled rise.
**E-osc: settle or oscillate.** ΔV_EE ∈ {0.35, 0.45} (unseen for this sweep), ΔV_IE 0.5,
μ_ext,E 20, τ_syn,I ∈ {4, 8, 10, 14, 20, 28} ms, 2 seeds. Spiking "oscillating" if the E population
rate's SD (1 ms bins) exceeds 4 times its Poisson SD on both seeds [rule fixed now; pilot 2.6 stable,
7.1 oscillating]; model "unstable" if max Re λ > 0 with τ_E = τ_syn,E, τ_I = τ_syn,I.
- L4: the model's first unstable τ_syn,I equals the network's first oscillating one, or the next grid
  value on either side, at both ΔV_EE.
- Printed, no line: linear frequency |Im λ|/2π against the spectral peak (pilot 29 against 11.5 Hz).
**E-step: how fast the rate follows.** 3,000 unconnected cells, steps μ 16 → 20 and 20 → 16 mV, σ_ext
∈ {2.5, 5} mV (unseen; development 1.5, 4, 6), 5 seeds (2401–2405) averaged. Forms: no lag, τ = τ_m,
τ fitted on the up-step and scored on the down-step.
- L5: at σ_ext 5 mV, no lag beats τ = τ_m in both directions (rms over the first 100 ms); the fitted τ
  < 0.5 τ_m. At 2.5 mV printed only.
**E-bal** (demonstration): pilot 5e's scaling, k × 4, 16, 64, fast synapses (1 ms), seeds 2401–2403;
printed: currents, net, rates against the weights-only rule, median CV. The slow-synapse collapse
(pilot 5d) printed as a second row. No line.
**E-ring:** 32 units, τ 20 ms, w_0 −2, w_1 6 (uniform and cosine parts of the coupling), background 1, cue 1 for 0.5 s, 10 s darkness; unevenness
(SD of gains) ∈ {0, 1, 2, 5} %, noise ∈ {0, 0.05, 0.1}; 20 seeds (2401–2420) per cell; no-recurrence
rival.
- L6: median |drift| at 10 s < 2° for even units with noise 0.05; > 10° at 2 % unevenness without
  noise; the no-recurrence rival's bump (max − min of the rates) below 5 % of its cue-end value 0.2 s
  after the cue.
**Line attractor** (deterministic demo): τ_eff measured against T11 for Γ_E ∈ {0.9, 0.98, 1.02}: within
1 % (program check).
**L7 (step):** E-par's 4 settings with ΔV_IE 0.6, μ 19 rerun at dt 0.05 ms, seed 2401: no sign
changes, steady rates move by < 8 %; the simulation's bias against T4 printed (pilot 4–6 % low).

**What could come out otherwise.** L2 may fail (pilot: the outside-noise model predicted ΔR_I better
even though its steady rates were worse); then the page says that the noise term fixes the level but
not the response, and prints both. L1 may fail near the flip; the page prints which settings and their
Γ_E. L4 may fail at the larger ΔV_EE where delay-driven ringing (pilot: peaks near 20 Hz already at 3–
6 ms) blurs the SD rule; the page then says the rule could not tell ringing from oscillation there.
If too few settings settle, "not settled" stands; no extra seeds are added after looking.
**Budget**: about 16 processor minutes (E-par 128 runs × 4.5 s ≈ 9.6 min; E-osc 24 runs ≈ 1.8; E-step
≈ 1.5; E-bal ≈ 1.5; L7 ≈ 1.2; ring and figures ≈ 1); limit 20, ask at 17. Time one E-par setting
first and re-estimate. Peak memory of one network run measured first (pilot runs stayed within
small.sh's limit; k = 3,200 runs of E-bal measured before queueing).

## 7. Pilot numbers (all [ours], development settings; programs and outputs in `pilots/`)

- pilot 1 (old default): unconnected cells against T4: μ 12–24 mV, sim 0.73–40.4 Hz (E), formula
  0.87–41.4; I 1.38–73.8 against 1.74–76.5. Network: 14.30 / 16.09 Hz; outside-noise model 7.71 /
  10.68; network-noise model 14.22 / 19.01. Currents onto E: 11.65 exc, 13.06 inh, external 18 mV.
  Run time 3.1 processor s for 1.5 s of network.
- pilot 2 (old default): ΔV_EE 0.1–0.85, +2 mV: bistable jump at 0.55 (146 → 1.2 Hz), high state
  323–375 Hz beyond.
- pilot 2b (current default, +1 mV, seed 3): table in section 1; columns in pilot2b.out (the "wEE*gain"
  column there omits the noise term; scan.out's G_EE includes it).
- scan: rate-model only over 96 settings; sign of ΔR_I flips near G_EE 1.02–1.07.
- pilot 3: step responses, section 1 numbers; σ 1.5 mV: rise over ~10 ms with overshoot to 23.6 Hz
  over a 16.3 Hz steady rate.
- pilot 4: ring: see section 1; amplitude after darkness 0.53–0.64 of the cue-end value.
- pilot 5 / 5b / 5c: first balance settings failed (negative weights-only rates; silent at k × 1);
  5d slow inhibition collapses k × 64; 5e fast synapses: section 1 numbers.
- pilot 6: τ_syn,I 3 / 6 / 12 / 24 / 48 ms: max Re λ −297, −67, +49, +106, +231 s⁻¹; SD ratio 1.76,
  2.61, 7.07, 11.5, 13.3; peaks 20.5, 23.5, 11.5, 7.0, 4.5 Hz; network rates rose to 36 Hz at 48 ms
  (the model's fixed point 13.7 Hz is unstable there: the network sits on the cycle).
**Processor time used in stage 1:** about 8 minutes (queue wall time of the pilot calls).

## 8. Drawings (the thing itself, labelled, before the plots)

Colour contract: excitatory amber, inhibitory a steel blue (as row 10's potassium: a reader's eye
already maps blue to "brake"), external drive charcoal outline, noise a grey hatch; selection by
outline, never by hue. No green. Same in every drawing and lab.
- **D1 the dining hall** (opening): children (amber dots, size = loudness), supervisors (blue), arrows
  child→child, child→supervisor, supervisor→child (blunt end), supervisor→supervisor; coffee cups beside supervisors;
  two counters "loud words/min", "hushes/min".
- **D2 spikes to a population rate** (§1): 12 cells' rasters, a bin Δt marked, the count per bin, the
  rate per bin = count ÷ (cells × Δt) with the numbers of one bin, then the rate trace.
- **D3 one cell and its noisy rate curve** (§1): row 10's integrator circuit (reused, same labels) with
  a noise source added; beside it R_∞(μ) at σ_in 0 (row 10's curve), 2 and 4 mV, θ marked, the
  "below threshold but firing" region shaded.
- **D4 the rate equation as a loop** (§2): μ(t) → [R_∞] → (leaky box, τ) → R(t), with a tap showing
  the step input and the lagged output.
- **D5 asynchronous vs synchronous** (§2): two rasters of the same 20 cells at σ 4 and 1.5 mV after a
  step, with the population rate under each; the comb marked "cells in step".
- **D6 the E/I circuit** (§3): two pools as discs, four arrows labelled w_EE, w_IE, w_EI, w_II with
  their wiring meaning (k_b inputs of ΔV_ab mV), external drives μ_ext,E, μ_ext,I with noise, the 1.5 ms
  delay on each arrow, the light on the I pool (for §6).
- **D7 one excitatory cell's inputs** (§3): the cell with 80 amber and 20 blue synapses (drawn as
  ticks around the soma, counts written), each spike's jump, the summed current trace splitting into
  excitatory and inhibitory parts.
- **D7b the program's state** (§3, where the code first appears): per-cell arrays V, x_E, x_I, the
  refractory counter, the target lists (simflow's NetworkFigure, linked, not redrawn) and the one new
  part: the delay as a ring of 15 spike vectors (1.5 ms at dt 0.1 ms), a spike entering at one end
  and delivered 15 steps later; and the rate model's state, just (R_E, R_I), for contrast.
- **D8 the phase plane, anatomy** (§4): axes R_E, R_I (Hz); the E-nullcline (amber) and I-nullcline
  (blue) with words "R_E stops changing", flow arrows in each region, the crossing marked, one
  trajectory spiralling in. Canonical figure, our numbers.
- **D9 linearisation and the classification plane** (§5): left, in three steps on the D6 circuit:
  the couplings with their signs (E arrows +, I arrows −), the leak as its own mark (−1 on each
  population), then 𝒥's four entries with the E→E entry's sign shown changing at Γ_E = 1; right, the trace–determinant plane with its parabola, the four
  regions named with a tiny phase portrait in each, our three pilot settings placed.
- **D10 the paradox geometry** (§6): two phase planes (Γ_E < 1, Γ_E > 1), the I-nullcline before and
  after extra drive (dashed), the fixed point's slide along the E-nullcline, ΔR_I's arrow down in the
  second.
- **D11 the stimulation experiment** (§6): timeline (0.3 s settle, drive on, transient, steady window
  of 2 s), what is recorded (both populations' counts), paired seeds drawn as the same wiring and noise
  with and without the light.
- **D12 balance bars** (§7): for k × 4, 16, 64, stacked bars onto one E cell: external, recurrent
  excitation, inhibition, net, with the threshold distance (20 mV) as a ruler; a voltage trace
  hovering below θ and crossing by fluctuations.
- **D13 the oscillation loop** (§5): the four-step cycle drawn on the phase plane (E up → I up after τ_I
  → E down → I down) and as two lagged traces.
- **D14 runaway and the switch** (§4 and §8): the E-only rate curve against the line R = R (the
  "self-consistency" picture): one, then three crossings as w_EE grows; low stable, middle unstable,
  high stable near 1/t_ref.
- **D15 the line attractor** (§8a): one pool with a self-loop (Γ_E), an input pulse, the flow on a line
  (arrows inwards for Γ_E < 1, none for Γ_E = 1, outwards for Γ_E > 1), τ_eff written under each.
- **D16 the ring** (§8b): 32 units on a circle, connection profile drawn from one unit (amber near,
  blue far: w_0 + w_1 cos), a bump, the cue arrow, "darkness"; beside it a schematic fly ellipsoid body
  ring with a bump ("schematic, not to scale; after Seelig & Jayaraman's description").
- **D17 the landscape along the ring** (§8b): flat valley (even), bumpy valley (uneven, the 2 % case's
  preferred places marked from the simulation), noise as small kicks.
- **D18 the engineer's decision chain** (§9): question → is firing asynchronous and steady? → rate
  model with the network's noise (rates, sign, onset) / try it (frequency, transients, synchrony).
Plots after the drawings: F-curve (T4 against simulation), F-step (three forms, two noise levels),
F-fixed (D8 with the network's measured point), F-par (ΔR_I against ΔV_EE, all arms, intervals),
F-osc (SD ratio and Re λ against τ_syn,I), F-bal, F-ring (drift over time per condition), closing
table.

## 9. Labs (play at once; controls directly under the drawing they change)

- **Lab A — the phase plane** (the catalogue's). Question: will this E/I network settle, oscillate or
  run away, and what will extra drive to I do? Controls: ΔV_EE (0.1–0.6 mV), τ_syn,I (3–30 ms),
  extra drive to I (0–2 mV). Shows: nullclines, fixed point(s), trajectory from a start, Re/Im λ and the
  class in words, Γ_E, the predicted ΔR_I; beside it the spiking network's measured trace at the
  nearest precomputed grid point (from the finals file, marked "nearest run" with its settings). Model
  in JS ported from netlib (T4 via a tabulated R_∞ to keep it fast), tested against Python.
- **Lab B — how fast does the rate follow?** Controls: noise σ_ext (1.5, 2.5, 4, 5, 6 mV, precomputed
  spiking traces), τ of the rate equation (0–40 ms). Shows the spiking population rate after the step,
  the model curve, rms in the first 100 ms.
- **Lab C — the ring in the dark.** Controls: unevenness (0–5 %), noise (0–0.1), new seed. Live JS
  simulation of 32 units: bump over the ring, angle against time, drift readout; reset.
Practice answers searched against every reachable state (stage 2); practice 3's couplings and practice 1's σ
are outside the labs' ranges or grids.

## 10. Practice (answers not in the body)

1. **Fit and check** (catalogue): the unconnected population at σ_ext 3.5 mV (not a page setting):
   fit τ on an up-step 15 → 19 mV, predict the down-step, report where the model misses.
2. **Three settings, predicted then simulated** (catalogue): for three given (ΔV_EE, τ_syn,I, drive)
   settings, compute the fixed point, 𝒥, trace, determinant and Γ_E with the program, predict settle /
   ring / oscillate and the sign of ΔR_I, then run the network.
3. **By hand**: a 2×2 coupling and slopes given (numbers not used on the page): classify, and say
   whether drive to I raises or lowers R_I.
4. **Hold for five seconds**: τ 20 ms, Γ_E 0.97: the half-life of a held value; how close to 1 must Γ_E be
   to keep 90 % for 5 s?
5. **Balance positivity**: given W̃ and μ̃ that violate T10's condition, what does the weights-only
   rule give, and what does the network do? Run it.
6. **Design**: an optogenetic test that tells an inhibition-stabilised network from one that is not:
   what to drive, what to record, when to read (transient versus steady), which control.
7. **Uneven or noisy?** In Lab C's model, double the noise or halve the unevenness: which buys a longer
   hold at 2 % unevenness? Predict from D17, then run 20 seeds.

## 11. Symbols and words (neuro-terms.md read through round 24; block "Proposed by row 24" added)

Taken over: V, θ, V_reset, t_ref, τ_m (row 10/N9), R rate (round 3; here R_E, R_I), Δt bin, CV, ISI
(N18), dt step (round 21), K is a spike count (so in-degree is **not** K), the markers, "a limit".
New (proposed): **R_E, R_I** (Hz) population rates; **R_∞(μ, σ_in)** the noisy rate curve (F is
N4's flow, Φ N2's normal CDF, φ N7's phase); **μ**, **μ_ext,E/I**, **σ_in**, **σ_ext** (mV, Brunel's
convention said once); **k_E, k_I** inputs per cell (K is a count); **ΔV_ab** (mV) the jump one spike of
b causes in a; **w_ab** (mV per Hz) coupling; **τ_E, τ_I** rate-equation time constants, set to
**τ_syn,E, τ_syn,I** (N7's τ_e is a synaptic time constant of a single synapse: compatible, said
once); **𝒥** the Jacobian (J is Fisher information module-wide); **G** is N19's gain, so the slope
matrix is written "the slopes" in words; **Γ_E** the excitatory loop gain (ℓ is N8's sample index); **τ_eff**; the ring's
bump angle in words, degrees (β is N6's share); unevenness in words (% SD of gains; bare u is N5's); w_0, w_1 the ring's uniform and cosine couplings. Words: the network's own noise, outside noise, the
hand rule, the weights-only rule, the carried number, try it, settle / ring / oscillate / run away,
inhibition-stabilised (ISN, said once), the paradox, the flip.

## 12. Prerequisites, links and topic notes

Prerequisites (exact catalogue titles, as listed): Hodgkin-Huxley & Leaky Integrate-and-Fire Models;
Spike Trains, Local Field Potentials & Neural Population Activity; Ordinary Differential Equations &
Linear Systems; Dynamical Systems Theory & Chaos. (Brian2, Nengo & Neural Simulation Workflows is
linked, not required.)
Links in (to request in stage 2; none exist): firing.jsx closing ("rates in large networks"),
simflow.jsx section 6 (why the CUBA network fires as it does), spike-trains.jsx field model.
Links out: Neural Population Dynamics & Latent-State Models; Neural Oscillations & Attention in the
Brain; Spiking Neural Networks (SNNs); Modern Hopfield Networks; Hebbian Learning & Synaptic
Plasticity; Optogenetics, Chemogenetics and Cell-Type-Specific Perturbation.
Topic notes: none exist for this topic (docs/teaching/topic-notes/, 27 Dec).
**Program for other rows.** Round 27 rules that row 27 copies this row's E/I program byte for byte.
Proposed: `public/learn-code/ratenet/ratemodel.py` (the two-rate model: integration, nullclines, fixed
points, Jacobian, Γ_E) takes the rate curve as an argument, so it runs with this page's noisy-integrator
curve (mV, Hz) and with Neuromatch's sigmoid (dimensionless) unchanged; final after this design review,
with an equality test for copies. The spiking network (`netlib.py`) is this page's only.

## 13. Claim ledger (how each source was read)

| claim | source | how read |
|---|---|---|
| rate models eq. 15.13–15.17; low-pass with τ_m; "The transient response to a step in the input current is therefore slow"; Wilson–Cowan form "advise against"; stability under the rate dynamics "does not guarantee stability of the original network" | Gerstner, Kistler, Naud & Paninski, *Neuronal Dynamics*, online ch. 15.3 | fetched 27 Dec, fragments via the tool; **[para] until re-read in stage 2** |
| Wilson–Cowan form, sigmoid F, default numbers (τ_E 1, a_E 1.2, θ_E 2.8, τ_I 2, a_I 1, θ_I 4, w 9/4/13/11) | Neuromatch Academy, W2D5 Tutorial 2 | fetched 27 Dec |
| "spatially localized populations…"; "hysteresis phenomena and limit cycle activity" | Wilson & Cowan 1972, Biophys J 12:1 (PMC1484078) | Europe PMC abstract |
| (refused: cookie wall at PubMed; counts as a refusal under the module rule, closure round 1) | Tsodyks, Skaggs, Sejnowski & McNaughton 1997, J Neurosci 17:4382 | not used; named nowhere else; an abstract later read on Europe PMC is not used |
| inhibition "reduced, not increased"; cat V1 intracellular; ISN wording | Ozeki, Finn, Schaffer, Miller & Ferster 2009, Neuron 62:578 | Europe PMC abstract fragments |
| balance "emerges naturally…", "linear response", "strongly chaotic" | van Vreeswijk & Sompolinsky 1996, Science 274:1724 | Europe PMC abstract fragments |
| SR / AI states, set by external frequency and balance | Brunel 2000, J Comput Neurosci 8:183 | Europe PMC abstract fragments; T4's form to be checked in a readable text |
| "persistent activity" heading representation | Seelig & Jayaraman 2015, Nature 521:186 | Europe PMC abstract fragments |
| ring "bump-like activity pattern"; artificial bump maintained | Kim, Rouault, Druckmann & Jayaraman 2017, Science 356:849 | Europe PMC abstract fragments |
| "attractive line of fixed points"; tuned positive feedback | Seung 1996, PNAS 93:13339 | Europe PMC abstract fragments |
| van Vreeswijk & Sompolinsky 1998 positivity condition | — | **not yet read**; derived here if not readable, marked [ours], sign convention written out |

**Source log (refusals; named nowhere else).** One ISN paper's PMC page returned a bot check on 27 Dec;
stopped; its eLife page did not render. Not attempted again (round 28).

## 14. Open questions for the design review

1. **Scope.** Four movements (rate model, E/I stability and the paradox, balance, attractors) on one
   page. Balance is planned as a demonstration without a success line; the ring as a short section.
   Accept, or move balance to a "Deeper" part?
2. **The rate model is the noise-carrying one (T6).** Its derivation is advanced; the page states it,
   checks it and shows the outside-noise model failing. Acceptable at this level?
3. **L2 already pointed the other way in the pilot.** Kept as written (the plan must allow failure).
4. **World.** The dining hall is a two-party loop; the brief's world list has a comedy club (N20).
   Acceptable?
5. **Row 27 alignment.** Row 27's pilots use Neuromatch's dimensionless sigmoid Wilson–Cowan. This page
   uses the noisy-integrator curve in Hz and mV. Proposed: this page shows both curves give the same
   phase-plane reading (one sentence and a D8 inset), row 27 keeps its sigmoid and cites this page.
6. **Symbols** k_E/k_I, ΔV_ab, w_ab, 𝒥, Γ_E, u: section 11.

DESIGN READY

## Response to design review (round 28, written before the finals were run)

1. **Symbols.** w_ab target first everywhere (w_EI is I → E), unit mV per Hz stated; T11's loop is Γ_E
   (practice 4 now "Γ_E 0.97"); the ring's couplings are w_0, w_1; 𝒥 = diag(1/τ_E, 1/τ_I)(S − 1) with S
   spelled out as slopes × couplings (section 3, item 5; T9); no G, no T for the time-constant matrix;
   unevenness written in words with "% SD of gains" (sections 6, 9, 10, 11).
2. **Γ_E is the total loop gain** (T8): the derivative of R_∞,E with respect to R_E through the mean and
   the network's own noise; computed by `ratemodel.loop_gain` (finite differences of the full curve).
   The flip sits at exactly 1 (T9; test_ratemodel.py checks the sign rule); the "1.1 vs 1" sentence is
   gone. The finals print Γ_E (total) and the mean-only value beside it for every E-par setting.
3. **D9** draws couplings with signs, then the leak (−1) as its own mark, then 𝒥 (section 8).
4. **The refused ISN paper** is named nowhere: removed from section 3, item 6 and from the claim ledger;
   the refusal stays only in the source log at the end of section 13.
5. **Shared program.** `public/learn-code/ratenet/ratemodel.py` takes the rate curve as an argument
   (signature curve(pop, μ, R_E, R_I)), includes Neuromatch's shifted sigmoid as `sigmoid_curve`, and is
   tested by `test_ratemodel.py` (7 checks pass). Declared FINAL on 27 Dec, sha256
   f61194576708b0efa7b1f5cfe4ad0d902c56c4b53e5f2cd119247c098a1df5e9 (LF), before any final run. D8 gets
   an inset: the same phase-plane reading (nullclines, crossing, class) with the sigmoid curve at
   Neuromatch's default numbers (three fixed points: two stable, a saddle between).
6. **Scope.** Balance stays a short main section; the slow-synapse collapse moved to section 10 with
   its numbers.
7. **Accuracy.** Answer: "at the first unstable setting (12 ms)" and the missing 1.5 ms delay named;
   balance: "approached and passed the weights-only value (11.6 Hz against 10 at ×64)"; Gerstner et
   al.'s two sentences are not printed until re-read; T4 as "the standard first-passage result" with our
   check if no readable text is found; the 1998 positivity condition derived and marked [ours] if not
   read.
Optional suggestions taken: Lab A's nearest-run trace shows the transient; F-par marks Γ_E under ΔV_EE.

**Settings fixed after the review, before any final run.**
- Programs: public/learn-code/ratenet/ (netlib.py: the network, keys renamed to the page's symbols:
  dV_ab, k_E, k_I, mu_ext_*, sig_ext_*, tau_syn_*, tau_m_*; lifcurve.py: R_∞ and the model's parameters
  w_ab = τ_m,a ΔV_ab k_b; ratemodel.py FINAL). Run from a working copy; shipped files compared by hash.
- E-par arms 3 and 4 use the fixed point at +1 mV (not the linear response); the hand rule is the I
  slope at arm 4's fixed point × 1 mV; the carried number takes the nearest development ΔV_EE, **a tie
  (ΔV_EE 0.35 between 0.3 and 0.4) going to the larger** (−0.70 Hz).
- Budget projection from pilot timings: about 17.3 processor minutes, past the ask mark of 17. **Cut
  made now:** E-bal (a demonstration, no line) runs one seed (2401) per size instead of three, and its
  slow-synapse row only at ×64, τ_syn,I 6 and 3 ms. New projection about 15.8 minutes.
- **Second cut (written when E-par, E-osc, E-step 2.5, E-ring and L7 had used 838.6 processor s, with
  E-step 5.0 and the drawings program running, before E-bal started):** the projected total was about
  16.9 minutes, at the ask mark. E-bal's two slow-synapse rows are dropped; the page quotes the
  development runs (pilot 5d) for them, marked as such. New projection about 16.1 minutes.

## Finals (27 Dec 2026), as judged by public/learn-code/ratenet/judge.py

Raw results merged in public/learn-code/ratenet/finals.json; lines in judge.stdout.txt.
- **E-par:** all 16 settings settled (5 falls, 11 rises). The rate model with the network's own noise
  had the right sign at 14 of 16; the outside-noise model at 15; the carried number 13; the hand rule
  11 (wrong at every fall, by construction); the weights-only rule 5 (wrong at every rise, by
  construction). rms of ΔR_I: outside noise 0.167, own noise 0.249, "no change" 0.488, carried 0.506,
  weights-only 2.01, hand rule 3.68 Hz.
  - **L1 failed:** own noise wrong at ΔV_EE 0.45/ΔV_IE 0.6/μ 19 (+0.004 against −0.274 Hz) and
    0.35/0.9/22 (+0.188 against −0.077). The network's flip sits below the model's Γ_E = 1: it fell at
    Γ_E 0.862 (0.35/0.9/22) and rose at 0.861 (0.45/0.9/19); every setting with Γ_E ≥ 1.119 fell.
  - **L2 failed:** the outside-noise model predicted ΔR_I better (0.167 against 0.249 Hz rms), as in
    the pilot.
  - **L3 failed:** steady rates, median |relative error| own noise E 6.6 %, I 36.9 %; outside noise
    21.5 %, 16.8 %; the development mean 41.1 %, 13.6 %; own better in 2 of 16. The noise term fixes
    the excitatory level but over-states the inhibitory rate (its delta-synapse noise is too large for
    filtered synapses: the reason stated in T6, **not tested** by a separate run).
- **E-osc: L4 passed.** ΔV_EE 0.35: neither model nor network oscillates on the grid; 0.45: both
  first at 14 ms (model max Re λ +2.7 s⁻¹; network SD ratio 4.10 and 4.41). Linear frequency at 14 ms
  32.1 Hz against spectral peaks 13.0 Hz.
- **E-step: L5 passed.** σ 5 mV: no lag 2.107 / 1.828 Hz rms (up / down) against τ_m 3.742 / 3.596;
  fitted τ 3.5 ms. σ 2.5 mV (printed): no lag 3.463 / 1.762, τ_m 4.783 / 4.289, fitted 4.5 ms.
- **E-ring: L6 failed.** Even units with noise 0.05: median drift 0.27° (< 2°, as planned); the
  no-recurrence rival's bump is gone (share 0.0000 at 0.2 s); but 2 % unevenness without noise gave a
  median of 1.66°, not > 10° (the 5-seed pilot had three large slides; over 20 seeds the median is
  small, the largest 48.9°). 5 % unevenness: 11.4°; noise 0.1 with 2 % unevenness: 22.2°. Line
  attractor check passed (τ_eff 199.99 / 999.99 / −1000.00 ms against 200 / 1000 / −1000).
- **L7 passed:** half step changes no sign; steady rates move by at most 4.15 %. Unconnected cells at
  dt 0.1 ms fire 2.6 to 19.9 % below R_∞ (largest at the lowest rates); at 0.05 ms the gap shrinks.
- **E-bal (demonstration):** ×4 / ×16 / ×64: outside plus recurrent excitation 19.9 / 40.2 / 79.4 mV,
  inhibition 11.1 / 32.1 / 102.2 mV; R_E 4.50 / 4.89 / 5.27 Hz; R_I 5.06 / 7.60 / 13.07 Hz against the
  weights-only 10; median CV 0.18 / 0.72 / 0.69.
**Budget:** 922.9 processor s (15.4 minutes) for the finals and drawings, under the ask mark of 17;
two cuts made beforehand (above). Stage-1 pilots about 8 minutes; tests about 0.2.
**Not done as planned:** peak memory of the ×64 balance run was not measured before it was queued
(it completed in the small queue).

## After the finals (27 Dec 2026, no new runs)
- make_results.py now keeps twelve significant digits (six rounded 199.99999 to 200.000 and 26.5 to 26.5 → 27 on the page while the check rounded 26.5 to 26); check_claims.py rounds half away from zero, as the page does.
- Phase lab: ΔV_EE now ends at 0.5 mV; at 0.6 the low state is gone and the fixed points lie off the 40 Hz plane. Marks off the plane are not drawn.
- Par result: the hand rule (+3.5 to +4.1 Hz everywhere) is stated in the caption instead of being clamped at the frame; Γ_E sits in its own band.
- Section 2's low-noise panel is described as what it shows (a shared start, an overshoot to 26.5 Hz in one 2 ms bin, then about 16 Hz), not as a comb of volleys [post hoc].

## Closure round 1 repairs (27 Dec 2026)
- demos.py: the self-consistency settings changed to outside drive 12 mV and ΔV_EE 0.1, 0.2, 0.3 mV, with the
  crossings found by bisection: 0.1 mV crosses once (0.99 Hz); 0.2 mV at 1.18, 26.19 and 169.12 Hz; 0.3 mV at
  1.57, 7.21 and 287.03 Hz. Rerun in the run folder (21.3 processor s); only the self-consistency entries of
  demos.json changed (the earlier file is kept there as demos-before-closure1.json). Results regenerated.
- after_check.py (new, shipped, 5.7 processor s), seen after the final runs:
  (1) at 0.45/0.6/19 (Γ_E 1.152) the model's linear response is −0.270 Hz per mV, the network's sign; per mV
  after pushes of 0.1, 0.25, 0.5 and 1 mV: −0.242, −0.201, −0.132, +0.004. The 1 mV push reverses the
  model's first-order sign there. At 0.35/0.9/22 (Γ_E 0.862) the linear response is +0.125: a real early flip.
  (2) E-osc at 0.45 mV, τ_syn,I 14 ms, with the delay on every coupling: 32.1 Hz (0 ms), 24.8 Hz (1.5 ms),
  20.5 Hz (3 ms) against the network's 13 Hz. "Large and nonlinear" stays untested.
- Practice 1 now uses noise 3.0 mV and steps 14 ↔ 18 mV (10.5 processor s); its answer appears nowhere else.
- Processor time after these: 949.9 s of final runs, drawings and after-checks (15.8 min) plus 74.3 s of
  practice checks and about 10 s of model tests: about 17.4 minutes in all, past the ask mark of 17. The coordinator's repair message asked
  for the delay check and the practice rerun.
- Tsodyks et al. 1997 removed from the page (cookie wall counted as a refusal); kept only in the source log.

## Drawing plan (full pass, Dec 2026)

Every object, device, structure, process, setup and relationship the page names, the kinds of view it
needs (of the 11: thing itself, cut-away, zoom levels, process, system in context, flow, timeline, scale,
comparison, map of relations, data plot), what showed it before this pass and what was added.
Drawings in `ratenet-reading-flow/RntRealDrawings.jsx` are new; `RntDrawings.jsx` holds the earlier ones.

| object / process | views it needs | before this pass | added or changed |
|---|---|---|---|
| a patch of cortex with excitatory (pyramidal) and inhibitory (basket) cells, opening | thing itself, cut-away (slab), map of relations (four connection kinds), system in context | **none** (only the dining hall metaphor and the two discs) | **TissueFigure** (opening): CortexSlab with three Pyramidal (amber) and two Basket (blue) cells; E→E collateral, E→I branches, basket axons round pyramidal somata (I→E), blunt I→I line |
| Ozeki et al.'s intracellular recording | thing itself (pipette in a cell), setup | none | in TissueFigure: sharp Micropipette entering the middle pyramidal soma |
| the light on the inhibitory cells (the question) | thing itself (fibre), flow (light to I only) | CircuitFigure light (model arrow only) | in TissueFigure: new kit component **OpticFibre** with its light cone over the basket cells; CircuitFigure light kept as the model's view in §6 |
| the dining hall (metaphor) | relations | dots and box-and-circle "figures" | **HallFigure redrawn**: children and supervisors as HumanFigure (amber / blue outlines), coffee as mugs |
| one leaky integrate-and-fire cell with noisy input, §1 | thing itself as a circuit, process (charge, cross θ, reset), data trace | **none** (design D3 was never built; only the rate-curve plot) | **NoisyCellFigure**: noisy current source, C_m, leak (kit Capacitor, Resistor, Switch), comparator θ and reset switch; one trace simulated in the page (μ 18 mV, σ 4 mV, dt 0.1 ms) [ours] |
| twelve unconnected cells → population rate | process, data | PopRateFigure (raster → counts → rate) | unchanged |
| rate curve R∞(μ, σ) | data plot (maths) | CurveFigure | unchanged |
| rate equation as a chain | process (block diagram of an equation) | RateLoopFigure | unchanged; a block diagram is the right form for an equation |
| asynchronous vs synchronous | comparison, data | SyncFigure | unchanged |
| step response and lags | data, comparison | StepResultFigure, StepLab | unchanged |
| the two-pool circuit (model) | map of relations | CircuitFigure | text now ties it to TissueFigure ("the slab with every cell of a kind gathered into one pool") |
| one pyramidal cell's 80 E and 20 I inputs | thing itself, zoom (from slab to cell), flow (summed input) | CellInputsFigure (Pyramidal) | unchanged; text links its blue somatic boutons to the basket axons of TissueFigure |
| the two programs' state (arrays, delay ring) | data structure | StateFigure | unchanged |
| phase plane, nullclines, fixed points | maths plot | PlaneFigure, SelfConsFigure | unchanged |
| Jacobian, trace–determinant map | maths (tables, map) | JacobianFigure | unchanged |
| the oscillation loop | process (cycle), timeline | OscLoopFigure | unchanged |
| onset of oscillation | data | OscResultFigure | unchanged |
| the paradox geometry | maths plot, comparison | ParadoxFigure | unchanged |
| the stimulation experiment | timeline, setup | ExperimentFigure | unchanged |
| the 16-setting result | data | ParResultFigure | unchanged |
| balance | scale (20 mV ruler), comparison | BalanceFigure | unchanged |
| the oculomotor integrator (Seung 1996) | thing itself (eye, muscle), system in context (brainstem rate → muscle → eye), timeline | **none** (words only) | **EyeHoldFigure**: Eye (side view, gaze 20°), superior rectus labelled, "rate held by the brainstem integrator", and the held angle over 2 s for Γ_E 1, 0.99, 0.9 from τ_eff = τ/(1 − Γ_E) [ours] |
| line attractor | maths (flow on a line), comparison | LineAttractorFigure | unchanged |
| the fly preparation (Seelig and Jayaraman 2015; Kim et al. 2017) | setup, thing itself | **none** | **FlyRigFigure**: Fly with holder, air-floated ball in its cup, two-photon objective, far half of the cylinder of lights with one lit stripe |
| the fly's ellipsoid body and the model ring | thing itself, zoom (brain → ring), comparison (model / real) | RingFigure (FlyBrain + EllipsoidBody) | unchanged; the fly paragraph moved to sit before it with the rig |
| drift landscape, ring results | schematic, data | LandscapeFigure, RingResultFigure, RingLab | unchanged |
| the engineer's decision chain | decision chain | DecisionFigure | unchanged |

Rows that are mathematics or data plots: CurveFigure, StepResultFigure, PlaneFigure, SelfConsFigure,
JacobianFigure, OscResultFigure, ParadoxFigure, ParResultFigure, BalanceFigure, LineAttractorFigure,
LandscapeFigure, RingResultFigure and the three labs. Simplifications are named in each new caption
(cell counts, dendrites reduced, the fibre's geometric cone, the eye seen from the side although Seung's
integrator is for horizontal position, the rig not to one scale).

### Source log, full pass (29 Dec 2026)
| source | route | date | use |
|---|---|---|---|
| Tsodyks, Skaggs, Sejnowski & McNaughton 1997, J Neurosci 17:4382 | Claude in Chrome, PMC full text (PMC6573545), read by the unread-sources pass | 29 Dec 2026 | restored: the paradox (inhibitory input raises interneuron firing) in the opening; the condition βJ_ee > 1 and its dependence on activity beside our derivation in §6; the old "refused, named nowhere" note withdrawn |
| Gerstner et al., *Neuronal Dynamics* §15.3 | fetch (WebFetch), full section | 29 Dec 2026 | the slow step response (eq. 15.13), "we advise against" eqs 15.15–15.16, and the stability warning (eq. 15.20), now quoted in §10; "read in fragments" removed |
| Seelig & Jayaraman 2015; Kim et al. 2017; Seung 1996; Ozeki et al. 2009; van Vreeswijk & Sompolinsky 1996 | fetch, Europe PMC REST abstracts | 29 Dec 2026 | abstracts re-read in full: Seelig's preparation (head-fixed fly walking on a ball in a virtual-reality arena, two-photon imaging) is the basis of FlyRigFigure; Kim's "local excitation and global inhibition" and flying flies; Seung's "brainstem and cerebellum", horizontal eye position |
| van Vreeswijk & Sompolinsky 1998, Neural Computation 10:1321 | fetch of the MIT Press page: HTTP 403; web search found no open copy; Claude in Chrome tried 29 Dec by the batch parent: the DOI resolved to direct.mit.edu, which showed a bot-check (security verification) page, so it was left for the user to open | 29 Dec 2026 | still unread; named on the page as not read, with what it would have checked (the positivity condition of §7, which stays [ours]) |
| the unnamed ISN paper of the earlier log | not identified in the records | — | nothing on the page relied on it; Ozeki 2009 carries the ISN biology |
| Wang & Buzsáki 1996 | not used by this lesson (its finding belongs to the Hodgkin-Huxley lesson) | — | — |
