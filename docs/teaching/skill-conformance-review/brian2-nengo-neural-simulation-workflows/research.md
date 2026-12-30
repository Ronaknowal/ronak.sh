# Brian2, Nengo & Neural Simulation Workflows — design (stage 1)

Topic id `brian2-nengo-neural-simulation-workflows`, module computational-neuroscience, position 11
(row N11). Stage 1: research and design only. Short name proposed for programs and drawing
classes: `simflow`, classes `sfw-*`. Pilot programs and their saved outputs:
`pilots/` beside this file (every pilot number below is printed by one of them; file named).

Catalogue promise (src/learn/data/curriculum/neural-expansion.js): outcomes "implement and
inspect a small neural simulation in an appropriate framework" and "distinguish model equations,
numerical solver and software implementation"; sequence: state a model and prediction before
coding; map variables, units and connections to a simulator; run a minimal single-neuron case;
add populations, inputs and monitors; compare the conceptual roles of Brian2 and Nengo; pin
environments and verify reproducibility and convergence. Visual: "equation-to-code-to-trace
mapping", question "Which piece of code implements each modeling assumption?". Misconceptions: a
simulator accepting a model does not establish its biological validity; different solvers or
discretization can change results even with similar code. Review focus: browse current
framework documentation; "execute every code block in the pinned environment".
**The brief overrides the last clause:** brian2 and nengo are not installed and may not be.
Every Brian2 or Nengo code block on the page is *quoted from its documentation or source* and
marked "quoted, not run here"; everything that runs is our NumPy stand-in, and no output is
printed for a block we did not run. The page says this in its first section.

## 1. The reader's question and its answer, in plain words

**Question (opening).** The leaky integrate-and-fire cell of the previous lesson, held at a
steady current, has an exact firing rate: a formula, no simulation needed. Take the benchmark
cell that Brian2's documentation and Brette et al. 2007 use (section 3.2) at the current where
the formula gives **99.99 Hz**. Four short programs of the same equation print [ours, pilot,
`pilots/opening_pilot.stdout.txt`]:

| program (what it computes) | rate at step 0.1 ms | rate at step 1 ms |
|---|---|---|
| exact update, spike stamped at the tick (Brian2's default `exact`, its time grid) | 99.01 Hz | **90.91 Hz** |
| forward Euler, spike stamped at the tick (at this current only; up to 8 % off at others, pilot 1) | 100.00 Hz | 100.00 Hz |
| exact update, spike time solved inside the step (Nengo's LIF step) | 99.99 Hz | 99.99 Hz |
| exact update, spike time inside the step, time constant typed 0.02 (seconds) in a program counting ms | 199.80 Hz | — |

The most careful integrator is 9 % low at 1 ms; the crudest is "perfect" because two errors of
opposite sign cancel at this current; the unit slip runs without complaint and doubles the
answer. And a 4,000-cell network has no formula at all. So: **before a number from a neural
simulation can be called the model's answer, what has to be checked, and which checks can be
trusted?**

**Answer (plain).** A printed number is the product of three things, and each needs its own
check:
1. **the model** — the equations, parameters and wiring you meant;
2. **the solver** — the step, the update rule and, above all for spiking cells, *how a spike
   that happens between two ticks is placed in time*;
3. **the implementation** — units, seeds, the order of operations inside a step, versions.
What the pilots show (to be confirmed by the finals, section 6):
- For **this linear cell with an exact (or fourth-order) update** the step's error comes from
  **stamping the spike at the tick**, not from the integrator (conductance-based and
  Hodgkin–Huxley cells also need a small step for the spike itself, section 9): the exact update and fourth-order Runge–Kutta give identical rates at every
  step (pilot 1). A tick-stamped rate is low by between 0 and dt·R/(1 + dt·R) of the rate *R*
  (D3, **the tick rule**): up to about 1 % at 100 Hz and 0.1 ms, 9 % at 1 ms.
- **The formula is the first rival and it wins wherever it exists**: comparing with it caught
  every faulty arm. The usual **halving check** ("halve the step; if the number barely moves it
  has converged") passed 21 of 63 currents whose true error exceeded 1 % at a 1 ms step,
  because a tick-stamped rate is a staircase in the step and two steps can land on the same
  stair (pilot 1b). Over many currents the halving check estimates the *mean* error well
  (−1.02 against −1.13 Hz).
- **In a network, the reported quantity decides the step.** In the 4,000-cell benchmark the
  mean rate (about 5.5 Hz) moved less between 1 ms and 0.05 ms steps than between seeds
  (pilot 2), while the *list of spike times* shared nothing after 100 ms between a 0.1 and a
  0.05 ms run (pilot 3). A spike list is not reproducible across steps or codes; statistics
  are what a second run can confirm (Brette et al. 2007 make the same point).
- **Brian2 and Nengo answer different questions.** Brian2 asks for the equations (with units,
  which it checks) and steps them on a fixed grid, default 0.1 ms. Nengo asks what a group of
  cells should *compute*, draws the cells' tuning at random, solves read-out weights by least
  squares on a rate formula, and steps at 1 ms by default. In our stand-in of Nengo's LIF step
  (its update lines quoted from Nengo's source) that default is safe because the step solves
  the spike time inside the step: with spikes on the tick, the same
  ensemble computing x² was 3.3 to 5.4 times worse and more cells stopped helping (pilot 4);
  solving the weights on the rates the code really produces repaired it (pilot 4b).

**What the engineer does differently after reading.** Writes the model and its prediction
before the code; checks every program against an exact case first (constant current → the
formula; a tuning curve → the rate formula); chooses the step from the quantity reported (dt·R
for a rate; nothing but the same code reproduces a spike list); checks convergence over many
inputs, not one; reports the spread over seeds beside any effect; lets a tool check units or
writes a test that does; records versions and seeds. Nothing here is a claim about any brain,
device or patient: every number is a simulation of ours or a quotation.

## 2. The world: the beacon keepers on the hills (all numbers invented)

A line of hills, a beacon on each. Each keeper tends a fire that dies down towards embers when
nobody feeds it (the leak) and grows when fuel is added (input current). When the flames reach
a mark on the keeper's pole the beacon **flares** (a spike), is smothered to embers (reset) and
cannot flare again for five minutes (refractoriness). Neighbouring hills that see the flare add
fuel to their own fires (the wiring). A **log-keeper** on each hill writes down flare times.

| hills | simulation | symbol / word |
|---|---|---|
| the fire's height | membrane voltage | *V* (mV) |
| the mark on the pole | threshold | θ (mV), as row 10 fixes it |
| smothered to embers | reset | *V*_reset |
| five minutes before it can flare again | refractory period | *t*_ref (ms) |
| how often the log-keeper looks | the step | dt (ms) |
| writing down the time of the look | spike stamped at the tick | "on the tick" |
| reading how far past the mark the fire is and working back | sub-step spike time | "inside the step" |
| which hills can see which, drawn by lot | wiring and its seed | — |
| orders in minutes on one hill, hours on another | a unit slip | — |
| a planner told only what the line must signal, who sets each fire's fuel | Nengo's way | — |

What the hills make visible: a log-keeper who looks every ten minutes writes every flare late
by up to ten minutes, so counts fewer flares per evening when flares are frequent; two
log-keepers looking every ten and every five minutes can write the *same* late times (the
halving check agreeing while both are wrong); a keeper who knows how fast his fire grows can
work back to the true flare time; along the hills one late look shifts the next hill's fuel,
and soon no two evenings' logs share a time, though the flares per hour agree.
**Where the hills stop** (said on the page): a fire's growth is not the membrane's exponential
approach; real beacons are not identical; the planner's least squares has no hill counterpart.

Checked against neuro-terms.md "Worlds taken" (ruler, stairwell, arm and mug, thumb and
keyboard, jar, towing tank, speed bumps, darts, canal lock, telephone lines, shop clock, chain
wax, pinch of salt, brook): no fire, hill or beacon. N8's shop camera also looks at intervals,
but it *samples a continuous signal*; here the log-keeper misplaces an *event* in time — the
page says the two problems differ. Repository: "beacon" only as a blinking light in
`jepa-ext.jsx` and a charity name in `nlp-meta.jsx`; "hilltop", "watchtower", "signal fire"
nowhere. A music world (score and rehearsals) was dropped (`compose-meta.jsx` times festival
pieces by rehearsal); baking was dropped (N6's jar is a sourdough starter).

## 3. Story, section by section, with bridges and the need for each idea

(Diagrams named here are specified in section 8; each stands before the plots that measure it.)

0. **Opening.** The four programs and their numbers; the network with no formula; the
   question. Three simple rivals named at once with their pilot scores: **the formula**
   (compute the exact case, no simulation), **the default rule** (use the simulator's default
   step: 0.1 ms in Brian2, 1 ms in Nengo), **the halving check**. One sentence: Brian2 and Nengo
   are not run here; their code is quoted, our NumPy stand-ins run. Then the hills (D-A).
   *Bridge:* to say which number is right we must say what "the model" is, apart from the code.
1. **Three layers: model, solver, implementation.** D-B (the cell as a circuit with its
   threshold switch) then D-C (equation → code → trace). Rule: state the model and the
   prediction before writing code; here the prediction is the formula's 99.99 Hz. *Need:*
   without the layers, "the simulation says" has no owner.
   *Bridge:* first layer: getting the equation into code without changing it.
2. **Equations to code, with units.** The benchmark cell [source: Brette et al. 2007 appendix;
   Brian2 CUBA example]: *C*_m = 1 µF/cm², g_L = 0.05 mS/cm² (τ_m = 20 ms), *E*_L = −60 mV,
   θ = −50 mV, *V*_reset = −60 mV, *t*_ref = 5 ms, input *I* in µA/cm² (link to row 10; open
   question 1). Brian2: equations are strings, a unit per line, in base units ("one must write
   volt, not mV"); units checked when the group is built; its tutorial's error reads
   "Expression 1-v does not have the expected unit hertz" [quoted]. Nengo:
   `nengo.LIF(tau_rc=0.02, tau_ref=0.002)`, time in seconds, voltage normalised (threshold 1,
   reset 0), dimensionless input *J* [quoted from source]. Our stand-in: plain floats in ms and
   mV, no unit check; the 0.02 slip (199.80 Hz ≈ 1/5 ms) and a ten-line unit test that catches
   it. *Need:* a unit fault is invisible to any step-size check.
   *Bridge:* the equation is in code; now it has to move forward in time.
3. **The time-step loop.** D-D (one step of a clock-driven simulator, Brian2's schedule
   "start, groups, thresholds, synapses, resets, end" quoted). Forward Euler and the exact
   update for a linear equation (Der1): Brian2 "will use the first suitable method out of the
   methods 'exact', 'euler' and 'heun'" [quoted], so it integrates this cell exactly; it warns
   rather than stops on blow-up. Euler's stability: the Conditioning lesson (link). RK4 as one
   more line. Pilot 1: exact and RK4 identical at every step. *Need:* the reader expects the
   integrator to be the error. Section 4 shows it is not.
   *Bridge:* if the update is exact, why is the 1 ms program 9 % low?
4. **The spike between two ticks.** D-E (crossing between ticks, both stampings, the refractory
   clock from each). Der3, the tick rule, a hand rule with no simulation. Brette et al.: spike
   timings "aligned to a grid ... approximate even when the differential equations are computed
   exactly" [quoted]; Brian2's CUBA example says its spike times are aligned to the grid. Two
   repairs: straight-line interpolation (Hansel et al. 1998, as cited by Brette et al.) and
   solving the crossing exactly (Der4), which Nengo's `LIF.step` does with `t_spike` by `log1p`
   [quoted]. E1 results then plot P1 (error against current). Euler's "perfect" 100.00
   explained (Euler rises too fast, the tick makes intervals too long; its worst current is
   still 8 % off at 1 ms). The difference from N8 in one sentence. *Need:* the opening's 90.91.
   *Bridge:* the formula told us the truth. Without it, how would we know?
5. **Checking a simulation you cannot solve by hand.** (a) the exact case first, with the same
   program; (b) the halving check: why it usually works (Der5), why it fails for tick-stamped
   spikes (D-F, the staircase, before plot P2); pilot 1b: at 1 ms, dt and dt/2 gave identical
   rates at 59 % of currents; (c) over many inputs, the mean error is estimated well; (d) rule:
   run the halving check over a spread of inputs, or place spikes inside the step, whose error
   is smooth. *Need:* a check for the network, where no formula exists.
   *Bridge:* a network adds wiring and chance.
6. **Networks: wiring, seeds and what can be reproduced.** D-G (how a simulator stores and
   delivers a network: cell arrays, synapse lists, the spike → targets step), with the CUBA
   code quoted whole from Brian2's documentation beside our stand-in line by line. The step is
   also a delay: a spike reaches its targets' voltages at the next step. Seeds (D-H: what a
   seed fixes): Brian2 "random numbers are not guaranteed to be reproducible across different
   code generation targets"; Nengo's simulator seed "will be set to network.seed + 1 if not
   given" [quoted]. E2: rate and irregularity (CV, one line, owner row 18 linked) against the
   step beside the spread over 20 seeds (P3); **the nudge** (P4, two rasters): nudges below a
   tick vanish, one spike moved by one tick and the lists part within a few hundred ms, while
   the rate stays inside the spread. Brette et al.: deviations across resolutions "occurred
   already after short periods"; synchronous events "could be delayed, canceled or generated"
   [quoted]. *Need:* what a second step, code or lab can and cannot confirm.
   *Bridge:* everything so far was Brian2's way: write the mechanism. Nengo starts elsewhere.
7. **Nengo: say what to compute.** D-I (the two pipelines side by side) then D-J (one
   ensemble: encoders, tuning curves, weighted sum to x²). Bekolay et al. 2014's three
   principles [quoted]; defaults read in its source (max rates Uniform(200, 400) Hz, intercepts
   Uniform(−1, 0.9), encoders ±1 in one dimension, `LstsqL2(reg=0.1)` with σ = 0.1 × largest
   rate, synapse Lowpass(0.005), dt 0.001 s). Our stand-in builds the ensemble and solves the
   weights (short code). E3 (P5): x² error against cells for Nengo's step at 1 ms, tick at 1
   and 0.1 ms, repaired weights. The weights were solved for a rate formula; the spiking code
   must produce those rates; the exact-case check is the same check (measured tuning against
   the formula). *Need:* the catalogue's "conceptual roles", taught as what the user specifies
   and what the tool guarantees.
   *Bridge:* what workflow would have caught every fault on this page?
8. **The workflow.** D-K (the workflow as a loop of checks). Each item tied to its section:
   model and prediction first (1); units by tool or test (2); exact case before anything (5);
   step from the reported quantity, tick rule as first guess, checked over many inputs (4, 5);
   seeds recorded, effects against spread (6); versions pinned (a requirements line, not run);
   tuning measured against the rate formula in Nengo (7). Closing table T1 (fault → check that
   catches it → rival that misses it); the formula and the halving check named unsoftened.
9. **Where the description stops.** Spike-timing plasticity: Brette et al. expect "more severe
   effects" [quoted]; untested. Conductance-based and Hodgkin–Huxley cells need smaller steps
   for the spike itself (row 10); not measured. Synchrony not reproduced. Neither Brian2 nor
   Nengo was run; their real code paths (code generation, standalone mode) untested.
10. **Ending.** A network's spike list is not reproducible, its statistics are. What is a
   spike train as data, so that "the statistics agree" can be said with numbers? → *Spike
   Trains, Local Field Potentials & Neural Population Activity*; computing with spiking
   networks → *Spiking Neural Networks (SNNs)*.

## 4. Overlaps

| idea | taught where | here |
|---|---|---|
| LIF equation, threshold, reset, refractoriness, f–I formula | row 10 | two-line reminder with link; **new**: the formula as a test of code |
| ODE solvers, events, stiffness | *Ordinary Differential Equations & Linear Systems* | linked; **new**: the spike as an event that resets the state |
| Euler stability, first-order consistency | *Conditioning, Stability & Numerical Analysis* | linked, not re-taught |
| seeds, generators, environment pinning | *Reproducible Notebooks & Experiment Structure* | linked; **new**: what a seed fixes in a network and what it cannot |
| sampling a continuous voltage, aliasing | N8 | one sentence: an event misplaced in time is not an alias |
| membrane as RC, time constant | N6, N9 | used, linked |
| rate, ISI, CV as data | row 18 | CV defined in one line, owner linked |
| tuning curves as coding | row 19 | Nengo's tuning as an engineering choice only |
| computing and learning with spiking networks | *Spiking Neural Networks (SNNs)* | linked |

## 5. Derivations, with conditions

- **Der1 Exact update.** τ_m d*V*/dt = −(*V* − *E*_L) + *I*/g_L, *I* constant over the step:
  *V*(t + dt) = *V*_∞ + (*V*(t) − *V*_∞) e^(−dt/τ_m), *V*_∞ = *E*_L + *I*/g_L. Conditions:
  linear, input constant within the step. Euler uses 1 − dt/τ_m (smaller), so rises faster.
- **Der2 The formula.** Interval *t*_ref + τ_m ln((*V*_∞ − *V*_reset)/(*V*_∞ − θ)), *R* = 1/
  interval, for *V*_∞ > θ. Conditions: constant input, voltage held at reset during *t*_ref.
- **Der3 The tick rule.** Exact update, spike at the first tick after the crossing, *t*_ref a
  whole number of steps: each interval is the true one rounded up to whole steps, *T* ≤
  *T*_tick < *T* + dt, so the relative rate error lies in (−dt·*R*/(1 + dt·*R*), 0].
  Conditions: constant input, steady firing. Not valid for Euler (its own error has the other
  sign here); the page says so. Checked in E1 as "the derivation checked", not as a result.
- **Der4 The crossing inside the step.** If *V*(t + dt) > θ, the crossing was *s* = τ_m
  ln((*V*_∞ − θ)/(*V*_∞ − *V*(t + dt))) before the tick; the refractory clock starts there and
  the free part of a later step is integrated. Nengo's normalised form: `t_spike = dt + tau_rc
  * log1p(-(v - 1) / (J - 1))`. Exact for constant input only.
- **Der5 Why halving usually works, and when not.** Smooth error e ≈ cdt^q gives e(dt) ≈
  (*R*(dt) − *R*(dt/2))·2^q/(2^q − 1). Tick-stamped intervals are ⌈*T*/dt⌉dt, a staircase; when
  both steps round up to the same time the change is zero whatever the error. Averaged over
  inputs, the staircase averages to *T* + dt/2 and the smooth form returns.
- **Der6 Nengo's gain, bias and weights** (its source): x = 1/(1 − exp((τ_ref − 1/max rate)/
  τ_RC)), gain = (1 − x)/(intercept − 1), bias = 1 − gain·intercept; rate = 1/(τ_ref +
  τ_RC ln(1 + 1/(J − 1))) for J > 1; weights from (AᵀA + mσ²I) w = Aᵀ f(x), σ = 0.1 max(A).

## 6. Experiment plan, fixed before the finals

Fresh inputs and seeds (100 × 11 + run: 1101 onwards); pilot values named as such. Every
program sets OMP_NUM_THREADS=1 and runs through small.sh.

**E1 — one cell, exact case.** Cell of 3.2. *I* = 0.5 + geomspace(0.0063, 2.7, 150) µA/cm²
(pilot: 0.005–2.5, 120). Steps 0.01, 0.025, 0.05, 0.1, 0.2, 0.3, 0.5, 1.0 ms (0.3 is new and
not a divisor of 5 ms: *t*_ref rounds to 17 steps = 5.1 ms; the page says so). 6 s per run;
rate from the mean interval after the first spike. Arms (same equation, same input, named after
what they compute): euler-tick, exact-tick, rk4-tick, euler-interp, exact-inside. Checks
scored: halving (passes if the change is below 0.5 % of the rate), halving over all currents
(mean), formula. Truth: Der2.
- L1: exact-tick and rk4-tick agree to 1 × 10⁻⁹ relative everywhere (pilot: identical).
- L2: exact-inside within 1 × 10⁻⁶ relative of the formula at every step ≤ 1 ms (pilot 0.000 %).
- L3 (derivation check): exact-tick inside Der3's bound at every current, steps dividing 5 ms.
- L4 (main single-cell claim): at 1 ms, among currents with exact-tick error > 1 %, the halving
  check passes at ≥ 20 % (pilot 21 of 63); count and 95 % interval printed; at 0.1 ms the count
  printed whatever it is (pilot 0 of 1).
- L5: euler-interp halving estimate within 10 % of the true error at ≥ 95 % of currents at
  every step (pilot: 1.173 against 1.196 Hz worst at 1 ms).
- L6: halving estimate of the *mean* exact-tick error within 15 % of the true mean at 1 and
  0.1 ms (pilot −1.02 vs −1.13; −0.146 vs −0.138).
**Otherwise:** L4 below 20 % → "passed at x of y" with interval, never "a third". Euler's
cancellation range printed whatever it is.

**E2 — the network stand-in.** CUBA as quoted, exact update, spikes on the tick,
refractoriness in whole steps. Seeds 1101–1120 (wiring and start). Steps 0.025 (reference),
0.05, 0.1, 0.2, 0.5, 1.0 ms exact; Euler at 0.1 and 1.0. Over 100–1000 ms: mean rate per cell
(Hz), mean CV of intervals (cells with ≥ 3 spikes), population-rate wobble (SD over 1 ms bins).
Paired by seed against 0.025 ms.
- L7: |mean paired rate difference (1 ms − 0.025 ms)| smaller than the SD of the rate over 20
  seeds at 0.025 ms; 95 % t interval printed; "settled" only if it excludes 0.
- L8 (nudge): 10⁻⁶ mV on one cell's start leaves the list identical in ≥ 18 of 20 seeds; 1 mV
  on cell 0: in every seed where a spike changed, matched share in 900–1000 ms below 0.05;
  number of seeds with a changed spike printed.
- L9: matched share 0.1 vs 0.05 ms (times rounded to 0.1 ms) below 0.05 after 200 ms in all 20.
- Printed, no line: the tick rule's prediction at the measured rate beside the step effect; SD
  over 20 nudged reruns of seed 1101 beside SD over wirings.
**Otherwise:** if L7 fails at 1 ms, the page says "1 ms moves the mean rate by x, more than
seeds do" and the answer's network sentence changes. Euler at 1 ms may separate (pilot 5.65).

**E3 — the Nengo stand-in.** Ensemble as in 3.7, f(x) = x², 500 evenly spaced evaluation
points [choice; Nengo samples them at random], 41 test points held 2.2 s each, first 0.2 s
dropped. Seeds 1101–1110; 30, 100, 300, 1000 cells. Arms: rate read-out (no spikes; **a
limit**), Nengo's step 1 ms, tick 1 ms, tick 0.1 ms, tick 1 ms with **the repaired weights**
(solved on its own measured rates at 200 evaluation points: told what a user can measure).
Score: RMSE of the decoded mean against x²; beside it "always guess the average" (0.313).
- L10: Nengo's step at 1 ms within 5 % of the rate read-out at every size (pilot ≤ 0.3 %).
- L11: tick 1 ms ≥ 2 × Nengo's step at ≥ 100 cells, every seed (pilot 3.3–5.4 ×).
- L12: repaired weights bring tick 1 ms within 20 % of Nengo's step (pilot −19 % to +7 %).
**Otherwise:** at 1000 cells the regulariser may dominate; printed so.

**Budget.** Pilots about 5 processor minutes. Finals: E1 ≈ 3, E2 ≈ 12 (36 s per seed; calls of
five seeds, each under 590 s), E3 ≈ 4 (1000 cells timed first). Limit **25 processor minutes;
ask at 20.** E2 peak memory 15 MB (pilot, tracemalloc).

## 7. Pilot numbers (all [ours], development values)

- **Opening** (`opening_pilot.stdout.txt`), *I* = 2.26 µA/cm²: formula 99.99 Hz; exact-tick
  99.01 / 90.91 at 0.1 / 1 ms; Euler-tick 100.00 / 100.00; Euler-interp 100.11 / 101.18;
  exact-inside 99.99 / 99.99; τ typed 0.02: 199.80 Hz.
- **Pilot 1** (`pilot1.stdout.txt`, 120 currents, 10.3–115.7 Hz): median |error| at 0.1 / 1
  ms: Euler-tick 0.160 / 1.581 %, exact-tick 0.138 / 1.073 %, RK4-tick identical to
  exact-tick, Euler-interp 0.218 / 2.224 %, exact-inside 0.000 %. Worst: Euler-tick 0.99 /
  7.96 %, exact-tick 1.03 / 9.90 %, Euler-interp 0.24 / 2.44 %. Mean signed at 1 ms: Euler-tick
  +0.21 %, exact-tick −1.80 %. 149 processor s.
- **Pilot 1b** (`pilot1b.stdout.txt`): halving passes yet true error > 1 %: exact-tick 1 ms 21
  of 63, 0.5 ms 5 of 40, 0.2 ms 0 of 15, 0.1 ms 0 of 1; Euler-tick 1 ms 22 of 88; identical
  rates at dt and dt/2: 59 % (exact-tick, 1 ms). Means at 1 ms: true −1.131, estimate −1.021 Hz;
  0.1 ms −0.138, −0.146.
- **Pilot 2** (`pilot2.stdout.txt`, CUBA, 3 seeds): rate exact 0.1 ms 5.465 / 5.434 / 5.542
  Hz; 1 ms 5.512 / 5.404 / 5.529; 0.05 ms 5.533 / 5.537 / 5.611; Euler 1 ms 5.595 / 5.645 /
  5.711; CV 0.49–0.51 everywhere. 3.9 processor s per run at 0.1 ms.
- **Pilots 3, 3b** (`pilot3.stdout.txt`, `pilot3b.stdout.txt`): identical rerun identical;
  10⁻⁶ and 10⁻⁴ mV nudges changed nothing (2 seeds × 5 cells); 1 mV changed a spike in 6 of 10
  cell-seed cases; seed 2, 0.1 mV on cell 3999: matched share 900–1000 ms 0.00, rate 5.604 vs
  5.434 Hz (+3 %); 0.05 vs 0.1 ms matched 0.06–0.15 in 0–100 ms, 0.00 after. Wobble 1.6–2.0 Hz
  at every step.
- **Pilots 4, 4b** (`pilot4.stdout.txt`, `pilot4b.stdout.txt`): x² RMSE at 100 / 300 cells:
  rate read-out 0.0144–0.0177 / 0.0102–0.0107; Nengo's step at 1 ms the same to 4 digits; tick
  1 ms 0.058–0.064 / 0.055–0.058 (median rate error 7.6–8.1 %); tick 0.1 ms 0.018–0.021 /
  0.014; repaired weights 0.0143–0.0189 / 0.0083–0.0103. Average guess 0.313.

## 8. Drawings (owner's visual rule: the thing itself first, labelled, before its plots)

Original SVG, charcoal and amber, no green. Colour code kept across every figure: **amber =
model** (equations, parameters), **light grey = solver** (step, update, spike placement),
**white outline = implementation** (units, seeds, code, versions); spikes always as short
vertical amber bars; the threshold always a dashed line labelled θ.

Explanatory diagrams (each before the plots that measure it):
- **D-A The hills** (section 0). Three hills with beacons and poles marked with the flare level;
  a fire's height drawn rising and falling; sight lines between hills (wiring) with arrows
  showing fuel passed on a flare; a log-keeper with a clock face whose ticks are marked;
  one flare drawn *between* two ticks with the logged time at the next tick. Caption maps each
  part to the simulation (table of section 2).
- **D-B The cell being simulated** (section 1). The membrane as a circuit: capacitor *C*_m,
  leak conductance g_L to a battery *E*_L, input current *I* arrow inward; a comparator box
  "*V* > θ?" feeding a switch that clamps *V* to *V*_reset for *t*_ref; numbers of the benchmark
  cell beside each part, units written; current directions with arrows (outward positive,
  N9's convention). Labelled "schematic; one compartment".
- **D-C Equation → code → trace** (section 1; the catalogue's visual). Rows: leak, input,
  threshold, reset, refractoriness, step. Columns: the equation term, Brian2 line (quoted),
  Nengo line (quoted), NumPy line (ours), and a small voltage trace with the part that row
  produces highlighted. Each cell coloured by layer. Shows that the same term lives in three
  codes, and that "step" and "spike placement" have no equation column (they are the solver's).
- **D-D The time-step loop** (section 3). A circular loop of five boxes in Brian2's schedule
  order — monitors record (start), state update (groups), threshold test, synapses deliver,
  reset — with the clock advancing by dt between laps; beside it a timeline of three ticks
  showing which box acts at which moment, and an arrow showing that a spike found in lap k
  changes its targets' input before lap k + 1's update (the step acting as a delay).
- **D-E Between two ticks** (section 4, before P1). Voltage against time near θ: two ticks,
  the true crossing, the tick-stamped spike, the sub-step spike, a refractory bar from each,
  the lost part of a step shaded and labelled "up to dt per interval".
- **D-F The staircase** (section 5, before P2). Logged interval against step size for one cell:
  the true interval as a line, the tick-stamped interval as stairs ⌈*T*/dt⌉dt, two marked
  points dt and dt/2 on the same stair, labelled "halving: no change; error: not zero".
- **D-G How a simulator holds a network** (section 6, before P3). Left: a column of cell state
  arrays (*V*, ge, gi, refractory counter) for 4,000 cells, 3,200 excitatory shaded apart;
  middle: a synapse list drawn as source → target pointers (the compressed list our stand-in
  uses, with the offsets array labelled); right: one step's spike delivery — two cells cross θ,
  their target lists are looked up, +1.62 mV or −9 mV added to the targets' ge or gi. Counts
  labelled: 2 % of pairs, about 80 targets per cell on average.
- **D-H What a seed fixes** (section 6). One seed branching into the streams it feeds (wiring
  draw, starting voltages, any noise), each labelled; beside it what a seed does *not* fix
  (step, library version, code target, order of additions), with Brian2's quoted warning.
- **D-I Two pipelines** (section 7). Brian2: equation strings with units → unit check →
  method choice (exact / euler / heun) → generated code → fixed-step loop (D-D) → spike
  monitor. Nengo: "represent x, compute f(x)" → ensemble with random encoders, gains and
  biases → rate formula at evaluation points → least-squares read-out weights → spiking
  simulation at 1 ms with a 5 ms low-pass → decoded output. Each box marked with the layer
  colour and with who decides it (the user / the tool).
- **D-J One ensemble** (section 7, before P5). Twelve tuning curves (rate against x) with
  intercepts and maximum rates marked, encoders drawn as + / − arrows; below, the weighted sum
  building x², weights drawn as bar heights per cell.
- **D-K The workflow loop** (section 8). Model and prediction → code → exact case → step and
  convergence over many inputs → seeds and spread → report with versions; a back-arrow from
  each check to the layer it repairs.

Plots and tables (results):
- **P1** error against current: five arms at 0.1 and 1 ms, the tick rule's band shaded.
- **P2** halving: for one current the stairs from D-F filled with E1 data; across currents the
  share passing while wrong, per step.
- **P3** network rate against step: 20 seeds as dots per step, spread band, reference mean.
- **P4** two rasters overlaid (nudged vs original; matched and unmatched spikes in two shades)
  with the matched share curve and the two population rates beneath.
- **P5** x² error against cells: four spiking arms and the rate read-out limit, the average
  guess as a line.
- **T1** closing table: fault / check that catches it / rival that misses it, every column named.

## 9. Labs (play at once, controls directly under the drawing they change)

- **Lab A — the step and the spike** (live D-E). Controls: current (as rate by the formula,
  10–150 Hz) and step (0.01–1 ms). Shows the trace, ticks and crossing, and four rates
  (formula, exact-tick, Euler-tick, exact-inside) with errors. Live JS; check_claims compares
  its numbers with E1 at shared points.
- **Lab B — the halving check.** Control: step (E1's list). Shows P2's staircase for Lab A's
  current and, over all currents, the share passing while wrong (saved E1 table).
- **Lab C — two runs of one network.** Controls: the second run's change (none / 10⁻⁶ mV /
  1 mV / step 0.05 ms), seed (three saved). Shows P4 from saved E2 rasters (a stated thinned
  subset of cells).
- **Lab D — an ensemble.** Controls: cells (30, 100, 300, 1000) and arm. Shows the decoded
  curve against x² from saved E3 results, RMSE beside the average guess.
All controls swept to both ends for labels and lines before hand-in.

## 10. Practice (answers not in the body; checked against page, outputs and lab states in stage 2)

1. The benchmark cell fires at 60 Hz by the formula. Spikes on the tick: worst-case rate error
   at dt = 0.5 ms, and the step that keeps it under 0.5 %? (Lab A offers only 25, 50, 100 and
   150 Hz, so it cannot show this case; every lab state is searched for 2.9 % and 0.084 ms.)
2. A Brian2 model reads `dv/dt = (El - v + R*I) : volt`. What is wrong, which unit will the
   error expect, and what one change fixes it? (Body uses `1-v`.)
3. Two seeds give 7.10 and 7.32 Hz at 0.1 ms; one seed at 1 ms gives 7.05 Hz. What can and
   cannot be concluded about the step? Design the runs that would settle it.
4. Derive the crossing time for Euler with straight-line interpolation; say why its error is
   smooth in dt while the tick-stamped error is not.
5. An ensemble's fastest cell fires at 400 Hz. Bound its rate error in a tick-stamped code at
   Nengo's default step with the tick rule; why can the read-out be repaired without changing
   the step, and what measurement does the repair need?
6. Write the workflow for a model of your own: which exact case, and which quantity sets the step?

## 11. Symbols and words (neuro-terms.md read; proposed there under N11)

Taken over: *V*, *E*_L, g_L (subscripted g, "one course" ruling), *C*_m, τ_m, *I* (µA/cm²),
*t* in ms, *R* firing rate (Hz, round 3), θ as row 10 fixes it (open question 2); markers
[source] / [choice] / [ours], "a limit"; benchmark values are "[source, assumed there]".
New: **dt** the step (ms), written upright as both simulators and our code write it; **not Δt**, which is module-wide the window or bin width (round 17, N18/N19); *V*_reset, *t*_ref (row 10 may fix first); *J* Nengo's
dimensionless input (said once with "normalised voltage, threshold 1"); cell counts in words
(*n* is N6's); **on the tick** / **inside the step**; **the tick rule**; **the halving check**;
**the exact case**; **the formula** (the no-model rival); **the default rule**; **run-to-run
spread**; **the nudge**; **matched share**; **read-out weights**, **the repaired weights**,
**tuning curve** in words (*d*, *e*, *w*, *D*, φ, δ are taken). Arms: euler-tick, exact-tick,
rk4-tick, euler-interp, exact-inside.

## 12. Prerequisites and links

Prerequisites (catalogue titles): Hodgkin-Huxley & Leaky Integrate-and-Fire Models; Python
Basics: Types, Control Flow, Functions & Modules; NumPy: Arrays, Broadcasting & Vectorization.
Links in: row 10's ending. Links out: Ordinary Differential Equations & Linear Systems;
Conditioning, Stability & Numerical Analysis; Reproducible Notebooks & Experiment Structure;
Sampling, Aliasing and Quantization in Neural Recordings; Membrane Biophysics: Ion Gradients,
Reversal Potentials and Conductance; Spike Trains, Local Field Potentials & Neural Population
Activity (ending); Neural Population Coding & Tuning Curves; Spiking Neural Networks (SNNs).

## 13. Claim ledger (how each source was read)

| claim | source | how read |
|---|---|---|
| method choice "first suitable method out of the methods 'exact', 'euler' and 'heun'"; method list; warning on NaN | brian2.readthedocs.io user/numerical_integration (stable) | fetched 27 Dec; tool returned fragments; re-read before quoting in stage 2 |
| threshold/reset strings; `refractory` "will not allow any threshold crossing ... for 5ms" | user/models | fetched; fragments |
| unit "has to be a base unit ... volt, not mV"; Equations object does no unit checking | user/equations | fetched; fragments |
| "Expression 1-v does not have the expected unit hertz"; default 'exact' logged; `(unless refractory)` | tutorials/1-intro-to-brian-neurons | fetched; fragments |
| DimensionMismatchError example | user/units | fetched; fragment |
| schedule list; dt changes must fit the integer clock | user/running | fetched; fragments |
| default step `Clock(dt=0.1 * ms, name="defaultclock")` | brian2 source devices/device.py (GitHub master) | fetched; one line. The doc pages read did not state it |
| seed() behaviour; "not guaranteed to be reproducible across different code generation targets" | advanced/random | fetched; fragments |
| CUBA code and parameters | examples/CUBA (stable) | fetched; whole code block returned by the tool → re-read on the rendered page in stage 2 before printing |
| LIF defaults; `LIF.step` (expm1, `t_spike` by log1p, refractory from it); LIFRate; gain_bias | nengo source neurons.py (GitHub main) | fetched; code fragments |
| Ensemble defaults Uniform(200, 400), Uniform(−1.0, 0.9), ScatteredHypersphere(surface=True), LIF() | nengo ensemble.py | fetched; fragments |
| Simulator dt=0.001; seed "network.seed + 1 if not given" | nengo simulator.py | fetched; fragments |
| LstsqL2(), reg 0.1, σ = reg × A.max(); Lowpass(tau=0.005); Cholesky adds m σ² | nengo connection.py, solvers.py, utils/least_squares_solvers.py | fetched; fragments |
| NEF's three principles; least-squares decoders; benchmarks at "a 1 ms timestep" | Bekolay et al. 2014, *Front Neuroinform* 7:48 | Frontiers served full text; fragments. Its speed comparisons are not used |
| grid-aligned spikes "approximate even when the differential equations are computed exactly"; clock-driven loop; interpolation cites; single-cell deviations across resolutions; synchronous events delayed/cancelled/generated; STDP "more severe effects"; benchmark 2 = CUBA; appendix cell (1 µF/cm², 5 × 10⁻⁵ S/cm², −60, −50, −60 mV, 5 ms, 80/20 %, 2 %) | Brette et al. 2007, **arXiv version** q-bio/0611089 (published in *J Comput Neurosci* 23:349–398; quotations are from the arXiv text and may differ from the journal's) | arXiv served the PDF; text extracted from the served file and read at sections 1.3, 2 and the appendix. No copy kept in the repository |
| Hansel et al. 1998; Shelley & Tao 2001; Rotter & Diesmann 1999; Vogels & Abbott 2005 | — | **unread**; cited only "as cited by Brette et al." |
| Stimberg, Brette & Goodman 2019 (eLife, Brian 2) | — | not attempted (eLife serves no text); nothing taken from it |

## 14. Open questions for the design review

1. **Row 10's cell.** Row 10 (in parallel) had no research.md when this was written; its pilots
   use per-area units and Gerstner's cortical HH set. If its LIF has other numbers, either N11
   adopts them (finals rerun, same plan) or keeps the benchmark cell and says why (Brian2's
   example and Brette et al. use it, and the network needs it). Proposal: keep it and link.
2. **θ** for the LIF threshold: row 10 decides; N11 follows.
3. The nudge finding (perturbations below one tick vanish) — a sentence of its own, or only a
   property of tick-stamping? Brette et al. report deviations at every resolution, including
   event-driven runs where no grid absorbs them; the page would say so.
4. Lab A runs live; Labs B–D read saved results. Should Lab D also run live?
5. The page quotes code it did not run: once in the opening, and "quoted, not run here" on each
   block. Enough?

DESIGN READY

## Response to design review (round 21, 27 Dec 2026; written before the finals were run)

1. **Conditions.** The answer's first point now reads "for this linear cell with an exact (or
   fourth-order) update", with conductance-based and Hodgkin–Huxley cells sent to section 9.
   The opening table's Euler row carries "at this current only; up to 8 % off at others". The
   page repeats both conditions in the same sentences (checked by check_claims.py).
2. **Unit-slip row.** It names its program: exact update with the spike time inside the step
   (exact-inside), τ typed 0.02. The finals print that row from exact-inside and, beside it, the
   tick-stamped program at 0.1 ms (pilot arithmetic 196.1 Hz); the page shows both.
3. **Nengo claims are about the stand-in.** Every such sentence says "our stand-in of Nengo's
   LIF step". New program `test_standin.py`: (a) runs the stand-in's step and a transcription of
   the quoted `LIF.step` lines (refractory_time −= dt; delta_t = clip(dt − refractory_time, 0,
   dt); voltage −= (J − voltage)·expm1(−delta_t/tau_rc); spiked = voltage > 1; t_spike = dt +
   tau_rc·log1p(−(voltage − 1)/(J − 1)); voltage clipped at min_voltage 0; voltage[spiked] = 0;
   refractory_time[spiked] = tau_ref + t_spike) side by side on 200 cells × 3,000 steps and
   requires identical arrays; (b) checks gain_bias at three settings (max rate 200, 300, 400 Hz;
   intercepts −0.5, 0, 0.8) against Der6: the rate formula at the intercept is 0 and at x = 1
   equals the max rate to 1 × 10⁻⁹. Brette et al. 2007 is "arXiv version" in the ledger and at
   first citation on the page.
4. **The nudge.** Exactly the scoped sentence: "in our tick-stamped stand-in, a 10⁻⁶ mV nudge
   left the spike list identical in x of 20 seeds: the leak erased it before it moved any spike
   to another tick", with Brette et al.'s report beside it (deviations "occurred already after
   short periods", including event-driven runs). No general claim about networks.
5. **Practice 1 leak.** Lab A's rate control is a discrete set: 25, 50, 100, 150 Hz (formula
   rates); steps 0.01, 0.025, 0.05, 0.1, 0.2, 0.5, 1 ms. The practice's 60 Hz is unreachable;
   leak search for 2.9 % and 0.084 ms over every lab state in stage 2.
**Rulings applied.** The benchmark cell stays, marked [source, assumed there], with one sentence
saying its −60 mV and 1 µF/cm² are the benchmark's, not the module's −65 mV and 0.9 µF/cm².
θ is "the mark" (N9's word). Lab D reads saved E3 results. Every quoted block carries "quoted,
not run here", its documentation or source page and the date read (27 Dec 2026); no output under
any quoted block. dt is the step, Δt the window (round 21).
**Renamed arms in the finals programs:** pilot names euler-grid, exact-grid, rk4-grid,
exact-sub are written euler-tick, exact-tick, rk4-tick, exact-inside; the arithmetic is unchanged.

## Finals (27 Dec 2026), as judged by public/learn-code/simflow/judge.py

11 of 12 lines passed; **L12 failed** (printed so on the page).
- L1 passed: exact-tick and rk4-tick identical (largest relative difference 0).
- L2 passed: exact-inside within 5.65e-14 of the formula at every step.
- L3 passed (derivation check).
- L4 passed: at 1 ms the halving check passed 25 of the 89 currents more than 1 % off (28.1 %,
  95 % interval 19.8 to 38.2 %); identical rates at 50.7 % of the 150 currents. At 0.1 ms: 0 of 1.
- L5 passed: euler-interp halving estimate within 10 % at 100 % of currents for every step pair.
- L6 passed: mean error at 1 ms −1.1956 Hz, estimate −1.1415 (ratio 0.955); 0.1 ms ratio 1.010.
- L7 passed: 20 seeds, mean rate at 0.025 ms 5.588 Hz, SD 0.192 Hz; 1 ms − 0.025 ms +0.011 Hz,
  95 % t interval −0.031 to +0.053 (not settled). Printed beside it: Euler at 1 ms +0.155 Hz,
  +0.099 to +0.211 (settled).
- L8 passed: 1e-6 mV nudge identical in 20 of 20; 1 mV changed a spike in 13 of 20, matched share
  in 900–1000 ms at most 0.002 in those.
- L9 passed: 0.1 vs 0.05 ms matched share at most 0.0037 after 200 ms.
- L10 passed: inside 1 ms within 0.25 % of the rate read-out at every size and seed.
- L11 passed: tick 1 ms 2.79–4.20 × inside at 100 cells, 6.33–7.34 × at 1,000.
- **L12 failed**: repaired weights / inside 0.90 to 1.28 at 30 cells, 0.56 to 0.70 at 1,000 (better
  by more than 20 %, which the line did not allow either).
Spread printed: 20 nudged reruns of seed 1101, SD 0.040 Hz against 0.192 Hz between seeds.
**Processor time: 18.6 minutes** printed by the finals programs (limit 25, ask at 20; the
coordinator was told at about 13 minutes and agreed to the planned remainder), plus about 0.5
minute timing one 1,000-cell run before the finals. Stage-1 pilots: about 5 minutes.
Drawings added while building (owner's "draw everything" rule): the cell as a circuit, one trace
with its parts named, a unit check, one update step (exact against Euler); the network drawing's
state arrays are labelled V, ge, gi and r (refractory clock).

## Drawing plan (full pass, Dec 2026)

Every object, device, structure, process, setup and relationship the page names; the kinds of view
each needs (of the 11: thing itself, cut-away, zoom levels, process, system in context, flow,
timeline, scale, comparison, map of relations, data plot); the drawing that shows it now; what was
added. Maths and data plots are marked **[maths]** / **[data]**; they do not stand in for a thing.

| Named thing | Views it needs | Drawing now | Added in this pass |
|---|---|---|---|
| the real cell being modelled (neuron, its membrane, the injected current) | thing itself; zoom (cell → membrane patch); comparison real vs model | none before: only the circuit | **RealCellFigure** (section 1, before the circuit): a Neuron with a patch Micropipette sealed on the soma (the current I), zoom to a MembranePatch with two open leak channels; labels bilayer: C_m, leak channel: g_L, outside 0 mV, inside V. Kit: Neuron, Micropipette, MembranePatch |
| the LIF cell as a circuit (C_m, g_L, E_L, comparator, reset) | the model itself (idealisation kept: it is the point) | CellFigure | text now walks from the real membrane into the circuit; kept |
| one voltage trace with rise, mark, hold, ticks | timeline [data] | TraceFigure | kept |
| a unit check | map of relations | UnitsFigure | kept |
| the clock-driven step loop (Brian2's schedule) and the one-step delay | process; timeline | LoopFigure | kept |
| one update step, exact vs Euler | comparison [maths] | UpdateFigure | kept |
| the spike between two ticks, the two repairs, t_spike and s | timeline [maths] | TicksFigure | kept |
| error of the five programs against the formula | [data] | ErrorFigure | kept |
| the staircase of logged intervals | [maths] | StairFigure | kept |
| the halving check over 150 currents | [data] lab | HalvingLab | kept |
| the 4,000-cell network as a simulator holds it (state arrays, target lists, one delivery) | map of relations; process | NetworkFigure | kept |
| the machine the simulation runs on: script, generated code for a code target, processor, memory holding the arrays, spike monitor | system in context; zoom (machine → arrays of NetworkFigure); flow (script → code → processor → output) | none before (PipelinesFigure is boxes of words) | **MachineFigure** (section 6, after NetworkFigure): script and generated-code panels (NumPy, Cython or C++ targets, from Brian2's "Computational methods" page), a ChipPackage processor with cores, a PCB memory module with chips holding V, ge, gi, r and the target lists, the seed, and a Monitor showing a raster from the spike monitor. Kit: ChipPackage, PCB, Monitor |
| what a seed fixes | map of relations | SeedFigure | kept |
| mean rate over seeds and steps | [data] | NetRateFigure | kept |
| two runs' rasters | [data] lab | NetworkLab | kept |
| Brian2's and Nengo's pipelines | comparison; flow | PipelinesFigure (boxes) | kept as the comparison; the machine drawing now shows the real objects behind the Brian2 column |
| a Nengo ensemble: tuning curves, decoded x² | [data]/[maths] | EnsembleFigure | kept |
| the tuning check | [data] | TuningCheckFigure | kept |
| ensemble error by size | [data] | EnsembleErrorFigure, EnsembleLab | kept |
| the workflow loop | process | WorkflowFigure | kept |
| the beacon keepers (analogy) | analogy scene | HillsFigure | not redrawn: the audit rated a realism upgrade optional; it is an analogy, its hills and beacons carry no claim |
| the benchmark network as tissue | — | not drawn as tissue | deliberately not: the benchmark is an abstract random network (Brette et al. 2007), not a model of a particular tissue, and the page draws it as the simulator holds it |

Text revised with each new drawing: section 1 now walks the reader from the pipette and the membrane
patch (bilayer = capacitor, leak channels = conductance, one voltage for the whole cell) into the
circuit, whose paragraph now opens "Follow the circuit from the left"; section 6 walks through the
machine by its labels and ties the code target and the seed to the arrays drawn just before.

### Source log, full pass (30 Dec 2026)
| source | route | what was read | used for |
|---|---|---|---|
| Hansel, Mato, Meunier & Neltner 1998, *Neural Computation* 10:467 | publisher page (direct.mit.edu) refused the fetch (HTTP 403); **Europe PMC REST abstract** (PMID 9472491), fetch tool, 30 Dec 2026 | abstract: standard Euler and second-order Runge–Kutta need "very small time steps" to reproduce the synchronisation properties of large IF networks; "a simple improvement" proposed | section 4, the interpolation repair, quoted; full text unread |
| Shelley & Tao 2001, *J Comput Neurosci* 11:111 | **Europe PMC REST abstract** (PMID 11717528), fetch tool, 30 Dec 2026 | abstract: the scheme of Hansel et al. and Shelley = RK2, "a linear interpolant to find spike times", corrected reset; second order shown; fourth-order version; six-digit accuracy at 0.5 × 10⁻³ s (RK4 scheme) vs 10⁻⁵ s (recalibrated second order) and 10⁻⁹ s (first order) in all-to-all conductance-based IF point neurons | section 4, ADDS (printed in ms, conditions named) |
| Brian2 documentation, "Computational methods and efficiency" (stable) | fetch tool, 30 Dec 2026 | targets 'numpy' (Python fallback), 'cython' (needs a C++ compiler), standalone C++ device; default 'auto' "will choose the compiled language target if possible and fall back to Python otherwise" | MachineFigure and its paragraph |
| Rotter & Diesmann 1999; Vogels & Abbott 2005 | not used on the page | — | still not cited on the page; no claim rests on them |

Earlier entries "Hansel et al. 1998; Shelley & Tao 2001 … unread" in section 13 are superseded by
this log for those two papers. Bare "[source]" tags: every source mark now names its source and
links to its Technical-references entry (16 marks named; the two "[source, …]" marks without a name
now name Brette et al. 2007 and the Brian2 documentation).
