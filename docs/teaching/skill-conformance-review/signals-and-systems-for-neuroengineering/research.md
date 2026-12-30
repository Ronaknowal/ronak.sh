# N7 — Signals and Systems for Neuroengineering: research and design (revised after design review, round 8)

Topic id `signals-and-systems-for-neuroengineering`, module position 7, section *Circuits, Signals & Sampling*.
One author does design and build (wave two). Review port for later: 7711. First written 27 Dec 2026; revised the same day after `design-review.md` (round 8, 10 required changes).
Record folder (this folder): this file, `design-review.md`, pilots `pilot_filter.py`, `pilot_lin.py`, `pilot_lin2.py`, `chk.py`, `pilot_s8.py`, `pilot_s8b.py`, `pilot_s8c.py`, `pilot_s8d.py` and their `.out` files. No page and no lesson program written yet; no finals run.

Owns: linear time-invariant (LTI) systems, impulse response, convolution, frequency response and filters as a neural engineer meets them (the recording chain, the membrane as a low-pass filter, a spike train through a synapse); when linearity fails.
Leaves: sampling and quantization (N8); spectral analysis of recordings (*Spectral and Time-Frequency Analysis of Neural Signals*); units and RC by hand (N6, published); reversal potentials, driving force, conductance in general, the general pull rule and shunting (N9, later in reader order; used here in one self-contained box); threshold and spikes (*Hodgkin-Huxley & Leaky Integrate-and-Fire Models*); the mathematics of transforms (*Complex Numbers, Fourier & Laplace Transforms*, published).

---

## 1. The reader's question, and its answer in plain words

**Question.** *A spike lasts about a millisecond and a synaptic input a few. Why is what I record longer, shifted, and sometimes even present before the event happened — and can one measured response tell me what every other input will do?*

**Answer (to be checked against the finals; pilot numbers in brackets).**
1. Yes, for a system that is linear and time-invariant: record its response to one brief event (its impulse response) and every other output is a sum of shifted, scaled copies of it, a convolution. The membrane driven by small currents, the electrode chain and every software filter are such systems.
2. A filter is not a delay; it reshapes. Run causally, as anything online must be, the usual spike band (300–6000 Hz, second order per edge) kept 0.72 of the trough depth of the signalling lesson's narrow waveform (0.33 ms trough to peak) and made the rebound taller than the trough. For the broad waveform (0.85 ms) the deepest point of the filtered trace was a lobe the filter made, 1.5 ms after the true trough [pilot, ours]. The one-delay rule ("a filter delays by its group delay") predicted shifts of 128 to 515 µs where the trough moved −25 to +15 µs [pilot]. Run forward and backward offline, the trough stays within 30 µs, but the output starts before the spike does, by up to a fifth of the spike's depth [pilot]. What an engineer does differently: time spikes and measure shapes on wide-band data filtered offline without phase; online, put a known waveform through the real chain and read what comes out; never read an onset from data filtered forward and backward.
3. The membrane is linear only near the state in which its response was measured. A synaptic input is a conductance, so the same input does less as the cell depolarizes. One response measured at rest over-predicts the mean depolarization by exactly ΔV/(ΔE − ΔV): 10 % once the cell sits 5.91 mV above rest, 23 % at 12.2 mV [derived; pilot agrees]. **The driving-force rule**, free and done by hand, repairs the mean (error under 1 %) and was the best predictor an experimenter could use at every rate tried below 15 mV: a response measured during the activity by averaging the voltage on up to 1,200 added test spikes stayed behind it (RMSE ÷ SD of the best such arm 0.105 to 0.221 against the rule's 0.025 to 0.124) [pilot]. Only a measurement that replays the identical background twice, which a living cell does not allow (a limit, not a rival), beats the rule. The rule's cost: it under-states the voltage's spread by 5 to 7 % at 9 to 12 mV.
4. A depressing synapse is time-invariant (a delayed train gives the same answer, delayed) but answers do not add: the response to two spikes 50 ms apart is not the sum of the responses to each, the second is 0.548 of the first [derived, φ = 0.5 choice]. For a regular or random train the first response over-predicts the mean by 1 + φRτ_P: 3, 6 or 9 at 20 Hz for φ = 0.2, 0.5, 0.8 [derived].

---

## 2. The story, section by section (bridges and the need for each idea)

Opening (world): **the car over the speed bumps** (5.1). One bump, one bounce; three bumps, the bounces add; a loaded car bounces less on the same bump; a dash-cam film smoothed afterwards shows the car lifting before the wheel reaches the bump.
Need: a picture of "one response predicts all", "responses add", "the response depends on the state", and "a smoothing that uses the future invents an early start", before any neuron. Where the world maps and where it does not is said at each use (change 9): the car's swing below its rest height maps onto the band-pass filter's rebound (E1's filter-made lobe), not onto the membrane, which does not ring; the washboard road's one bad speed maps onto a band-pass filter's peak, and has no counterpart in a passive membrane, whose |H| only falls with frequency.

1. **A short event, a long answer** (biology first). One synaptic input lasts a few ms; the voltage it causes lasts tens of ms; a 1 ms spike after the band lasts 2 to 3 ms. Three systems in a row: synapse → membrane → recording chain. *Bridge:* all three can be summarised by their answer to one brief event — if they obey two rules.
2. **Two rules: linear and time-invariant.** Scaling and adding; the same answer later as now. How to test each: double the input, add two inputs, delay the input. *Need:* without the rules the impulse response predicts nothing. These three tests come back in sections 7 and 8.
3. **Convolution from shifted responses.** Worked example by hand (4.2), time axis aligned (response starts at lag 0; output length N + M − 1; the output's peak is not at the input's time). Continuous form; the membrane's kernel (1/C)e^{−t/τ_m} [source: Neuronal Dynamics §1.3]. Lab L1.
4. **Frequency response.** A sine in, the same frequency out, scaled and shifted. The membrane as a low-pass filter, f_c = 1/(2πτ_m) = 15.9 Hz at τ_m = 10 ms (f_c in the module's sense: the −3 dB corner of one stage, order stated: first order here). N6's corner and decibels reminded. Convolution in time is multiplication in frequency (proof linked). Low-, high-, band-pass; order as steepness; the band-pass has a peak, the membrane none (the washboard sentence).
5. **The recording chain as systems in a row.** Tissue → electrode share (N6's β, reminded) → amplifier band → digital spike band. Cascade = product of frequency responses. N3's band and its note that what the corner buys is not tested there. *Bridge:* magnitude says how much of each frequency survives, not when; the phase decides timing.
6. **Causal and zero-phase: the filter that knows the future.** E1. Rivals: no-change rule, one-delay rule, test-pulse measurement. Published: Yael & Bar-Gad 2017 (spikes), VanRullen 2011 and Rousselet 2012 (EEG onsets). Tie-back to the signalling lesson's tissue loss, both readings (trough, |peak|). The car's swing below rest = this rebound. Lab L2. *Bridge:* filters are exactly linear; the cell is not.
7. **When adding fails: the same input does less** (E2). Opens with **one self-contained box** (change 2): a synaptic input is a conductance; its current is I = g_e (V − E_e), outward positive (N9's sign); the **reversal potential** E_e is the voltage at which that current is zero; where E_e comes from is taught in *Membrane Biophysics: Ion Gradients, Reversal Potentials and Conductance* (forward link). N9's driving force is V − E_e; the rule here uses its size, E_e − V, said in words once. No Nernst, no GHK, no general parallel-conductance rule. Then: the doubling test fails (4.6), the one-synapse steady state, E2. The driving-force rule is the steady-state formula applied moment by moment to the rest response's prediction (one sentence; N9 meets it again as its pull rule). Claims confined to rates that keep ΔV below 15 mV (under N9's mark at −50 mV); above, the simulated membrane is "a membrane whose spikes are blocked", said once. Lab L3.
8. **When the answer depends on the last input: the synapse that tires** (E3, reframed, change 1). The depression model passes the delay test exactly and fails the adding test: sum of answers ÷ answer to the sum 1.66 for two 10 Hz trains [pilot]. Paired spikes: second ÷ first = 1 − φe^{−Δ/τ_P}. Train over-shoot 1 + φRτ_P, drawn at φ = 0.2, 0.5, 0.8. The plain middle: rest response × the share at that rate. Then one short paragraph on a **genuinely time-varying** system, with no number: *suppose* an electrode's coupling to the tissue changed over weeks; the same spike gives a different answer in week 1 and week 6, so the delay test fails; the chronic-recording rows treat it. P4 (an input whose own answer at rest is nothing but which changes another's) stays a practice on additivity; "N9 calls this shunting" is the only use of the word.
9. **Stability, in one page.** A loop passing a share a of its output back: response a^k, stable only for |a| < 1. Example taken from N5's published loop (two rates that diverge above 2), as the review suggests. No experiment.
10. **Answer, closing table, readiness, practice.** Closing table "five ways to predict a response, and where each is enough", with the driving-force rule's win named unsoftened.

---

## 3. Overlaps

| idea | taught in | here |
|---|---|---|
| Ohm, Q = CV, RC step, τ = RC, impedance of a capacitor, corner, decibels | N6 | reminded, linked |
| the share β(f) | N6 | first box of the chain, linked |
| spike band, narrow/broad waveforms, band's tissue loss, "what the corner buys is not tested here" | N3 | waveforms copied unchanged; widths printed as our program measures them (0.33, 0.57, 0.85 ms trough to peak); N3's zero-phase gains reproduced; extended to causal |
| synapse, P_rel, PSP | N3 | reminded; the train through a synapse is new |
| conductance input, reversal potential, driving force | N9 (later) | one self-contained box with N9's sign and a forward link; only the one-synapse steady state is derived here (N9 links back) |
| the general pull rule, shunting | N9 | not taught; "N9 calls this shunting" once |
| transforms as mathematics | *Complex Numbers, Fourier & Laplace Transforms* | linked |
| threshold, spikes | *Hodgkin-Huxley & LIF* | E2's membrane has no threshold; above 15 mV "spikes blocked" |
| sampling grid | N8 | fine grid "so that the grid does not matter" |
| N5's loop | N5 | the stability example |
| **new here** | — | LTI and its three tests, impulse response, convolution, frequency response and phase, cascades, causal vs zero-phase, linearity around an operating point, a system with memory whose answers do not add (depression), the idea of a time-varying system, stability |

---

## 4. Derivations, each with its conditions

**4.1 Convolution from the two rules.** Input as a sum of brief events x_k at kΔt; linearity scales h, time-invariance shifts it; adding gives y(t) = Σ_k x_k h(t − kΔt) → ∫h(s)x(t − s)ds. Conditions: both rules; zero state before the first input. Causal iff h(s) = 0 for s < 0.

**4.2 Worked example (body).** x = [2, 0, 1, 1] at 0–3 ms; h = [1, 0.5, 0.25] mV at lags 0–2 ms → y = [2, 1, 1.5, 1.5, 0.75, 0.25] mV at 0–5 ms (checked with np.convolve).

**4.3 Membrane as a low-pass filter.** τ_m dV/dt = −(V − E_L) + R_in I [Neuronal Dynamics eq. 1.5]. κ(s) = (1/C)e^{−s/τ_m}. |H|/R_in = 1/√(1 + (2πfτ_m)²). τ_m = 10 ms: f_c = 15.92 Hz, gain 0.157 at 100 Hz. Conditions: current input, passive, one compartment.

**4.4 Cascade.** H = H₁H₂ if no stage loads the one before (N6's share is the stage where loading is computed).

**4.5 Zero-phase forward-backward.** Impulse response h(t) * h(−t): magnitude |H|², phase 0, symmetric, non-zero before t = 0. "Same magnitude, no phase" applies |H| in frequency, so its difference from the causal arm is the phase alone. N3's mask equals |H|² of a 2nd-order Butterworth high-pass times low-pass: the forward-backward arm of order 2.

**4.6 One excitatory conductance, constant (the box's one derivation).** With N9's sign: C dV/dt = −g_L(V − E_L) − g_e(V − E_e). Steady state V∞ = (g_L E_L + g_e E_e)/(g_L + g_e). ΔE = E_e − E_L = 65 mV (E_L = −65 mV [source: as N3 and N9 use it; module ruling], E_e = 0 mV [source: Neuronal Dynamics §3.1, to re-open]). ΔV = ΔE·g_e/(g_L + g_e); the rest response predicts ΔV_lin = ΔE·g_e/g_L; **over-prediction ΔV/(ΔE − ΔV)**. 10 % at ΔE/11 = 5.91 mV; 25 % at ΔE/5 = 13 mV. The driving-force rule ΔV = ΔV_lin/(1 + ΔV_lin/ΔE) inverts it; applied moment by moment it is an approximation. The doubling test: doubling g_e does not double ΔV (ΔE·2g_e/(g_L + 2g_e)). Effective time constant τ_m(1 − ΔV/ΔE). Conditions: one compartment, constant conductance; fluctuating: approximation (pilot within 0.1 point on the mean).

**4.7 Campbell's rule.** Poisson rate R through a linear system: mean R∫h, variance R∫h². The rest response's statistics with no convolution.

**4.8 Depression: time-invariant, not additive.** Neuronal Dynamics eq. 3.8 (their f_D written φ): dP_rel/dt = −(P_rel − P₀)/τ_P − φP_rel Σδ(t − t_f). The equation has no clock time in it, so delaying the whole train delays the output (delay test passes exactly, pilot max difference 0). The second of two spikes Δ apart finds P_rel = P₀(1 − φe^{−Δ/τ_P}), so the answer to the pair is not the sum of the answers to each (adding test fails). Periodic steady share P*/P₀ = (1 − e^{−Δ/τ_P})/(1 − (1 − φ)e^{−Δ/τ_P}); Poisson mean share 1/(1 + φRτ_P) [ours]. A train's mean through a linear membrane over-shoots by 1 + φRτ_P under the first response and saturates at P₀·area/(φτ_P). Conditions: the textbook model, depression only.

**4.9 Time-varying (words only).** y(t) = β(t)·(h * x)(t) with β changing over clock time: the delay test fails because the answer to an event depends on when it comes. No number (change 1).

**4.10 Stability.** y_k = x_k + a·y_{k−1}: impulse response a^k, sum 1/(1 − a) for |a| < 1. N5's loop as example.

---

## 5. World, exact answers, pilot numbers

### 5.1 World: the car over the speed bumps (all numbers invented)
A 10 cm bump at walking pace: the body rises 3 cm, swings once below rest and settles in about a second. Three bumps a car-length apart: the bounces add and partly cancel. Loaded with four people and luggage: the same bump lifts the body 2 cm and it settles faster. A washboard road: hard shaking at one speed, little at another. Bottoming out: the hard limit. The dash-cam film smoothed afterwards with frames before and after each instant: the body rises before the wheel meets the bump. Maps: one bounce ↔ impulse response; adding ↔ convolution; loaded car ↔ operating point; the swing below rest ↔ the band-pass filter's rebound (not the membrane); washboard ↔ a band-pass peak (no counterpart in a passive membrane); smoothed film ↔ forward-backward precursor. Entered in neuro-terms.md "Worlds taken".

### 5.2 Exact answers
- f_c = 15.92 Hz; |H| 0.157 at 100 Hz [ours on a textbook τ_m].
- With ΔE = 65 mV: 10 % over-prediction at 5.91 mV, 25 % at 13.0 mV; 15 mV gives 30.0 % [derived].
- Depression, τ_P = 500 ms (re-open before printing), φ = 0.5: periodic shares 0.927, 0.775, 0.496, 0.307, 0.174, 0.075 at 1, 2, 5, 10, 20, 50 Hz; Poisson 0.800, 0.667, 0.444, 0.286, 0.167, 0.074. Paired-spike share at 10, 50, 200, 500, 1000, 2000 ms: 0.510, 0.548, 0.665, 0.816, 0.932, 0.991. Over-shoot at 20 Hz: 3, 6, 9 for φ = 0.2, 0.5, 0.8.
- Worked convolution 4.2; trough-to-peak widths 0.33, 0.57, 0.85 ms (our measure at 200 kHz; reviewer's 1 µs grid: 0.330, 0.565, 0.848).

### 5.3 Pilot numbers (pilots only; nothing printed from them)
**E1 (pilot_filter.out, chk.py; 200 kHz; 300–6000 Hz, order 2 per edge unless named).**

| waveform (trough to peak) | causal: trough shift, depth kept | forward-backward: shift, depth, precursor | one-delay rule |
|---|---|---|---|
| narrow (0.33 ms) | +15 µs, 0.717 | 0 µs, 0.939, 0.062 | +128 µs |
| middle (0.57 ms) | −25 µs, 0.584 | +5 µs, 0.868, 0.115 | +316 µs |
| broad (0.85 ms) | deepest point moves +1525 µs to a filter-made lobe (−0.51 against −0.46 at the true trough) | +15 µs, 0.740, 0.199 | +515 µs |

Causal rebound +0.79 (narrow) and +0.78 (broad). Grid of 27: causal shifts −90 to +50 µs where the trough survives; deepest point moves to a filter-made lobe in 8 of 27; forward-backward 0–30 µs; precursor 0.018–0.233. N3's tissue loss at α = 2: 31 % (forward-backward, N3's 30.7 %), about 40 % causal on trough depth.

**E2 earlier pilot (pilot_lin2.out, E_L −70; superseded by the rows below for the measured arm).** Rest-response mean error +2.8 to +57 % from 1.9 to 25.5 mV, equal to ΔV/(ΔE − ΔV) to 0.1 point; driving-force rule mean error within 0.5 %.

**E2 after the review (E_L −65, 5 test seeds × 4 s; pilot_s8.out → s8b → s8c → s8d).** RMSE ÷ true SD, median over seeds (spread over seeds in the .out files):

| input rate | ΔV (mV) | rest response | driving-force rule (SD ratio) | twin-run measured, 75 or 300 test spikes (a limit) | averaged on test spikes: 300 / 1200 | two-number shape fitted to the average: 75 / 300 / 1200 |
|---|---|---|---|---|---|---|
| 200 Hz | 1.89 | 0.090 | **0.025** (0.985) | 0.015 | 0.339 / 0.267 | 0.244 / 0.200 / 0.105 |
| 500 Hz | 4.61 | 0.332 | **0.051** (0.970) | 0.024 | 0.464 / 0.345 | 0.267 / 0.205 / 0.293 |
| 1000 Hz | 8.72 | 1.010 | **0.090** (0.947) | 0.030 | 0.616 / 0.362 | 0.390 / 0.405 / 0.221 |
| 1500 Hz | 12.24 | 1.858 | **0.124** (0.927) | 0.037 | 0.845 / 0.530 | 0.570 / 0.205 / 0.139 |

How the measured arm changed during piloting (all kept in this folder):
- pilot_s8: twin runs (same background with and without test spikes), but the prediction centred the input on the nominal rate: each run's count error became an offset (0.021 to 0.188 over seeds). A program fault against that arm.
- pilot_s8b: fixed (centred on the run's own mean count). Twin runs then beat the rule at every rate, and 75 and 300 test spikes gave the same numbers, because a twin difference has no noise at all.
- pilot_s8c: what an experimenter can actually do — average the voltage aligned on added test spikes, minus the mean voltage, no replayed background. Far noisier: 0.34 to 0.85 at 300 test spikes.
- pilot_s8d: 1200 test spikes, and a two-number shape (amplitude and membrane decay, τ_e fixed) fitted to the average. Best 0.105 to 0.293; never at the driving-force rule's level at the same rate.
Reading: the review's change 6 reverses the first design's answer. "The response measured during the activity repairs both" was true only for a measurement no cell allows. Processor time of all pilots: about 40 s.

**E3 / section 8 (pilot_s8.out, part A).** Static synapse through the linear membrane: delay test max difference 0 mV, adding test 0 %. Depressing synapse: delay test 0 mV; adding test largest gap 63.9 % of the largest output, mean of the summed answers ÷ answer to the summed trains 1.659 (two independent 10 Hz trains, 3 s). Paired shares simulated = formula to 3 digits.

---

## 6. Experiment plan, fixed before any final run (revised)

General: OMP_NUM_THREADS=1 via small.sh; processor time read in the program; full digits in JSON; check_claims.py reads only shipped files and can fail. Budget asked for: **8 processor minutes**; pilots so far about 1 minute; stop and ask at 6.5.

### E1 — the band on a spike (deterministic) — unchanged except printing
Waveforms N3's template, widths 0.35, 0.6, 0.9 (printed as 0.33, 0.57, 0.85 ms trough to peak, our measure). 200 kHz grid, checked at 400 kHz. Corners 150/300/500 Hz × 6000 Hz, order 1/2/4 per edge. Arms: causal; same magnitude, no phase; forward-backward. Measures, rivals, the check against N3's exact.json, and success lines E1a–E1d as in the first design (E1a one-delay rule off by > 50 µs in ≥ 14 of 27; E1b same-magnitude trough within 20 µs in all 27; E1c causal depth below same-magnitude depth in ≥ 24 of 27; E1d forward-backward precursor ≥ 0.05 for broad at 300 Hz order 2). Added (optional of the review): the one-delay rule's error against filter order as a curve.

### E2 — how far one measured response carries (main; seeds)
- Model: τ_m = 10 ms [source: Neuronal Dynamics §1.3.1]; excitatory conductance, single exponential τ_e = 5 ms, E_e = 0 mV [source: Neuronal Dynamics §3.1, re-open for verbatim before printing]; E_L = −65 mV [module ruling]; unitary g_e set so one PSP at rest peaks at 0.5 mV [choice]. No threshold. Exact exponential step, Δt = 0.1 ms; checked at 0.05 ms.
- Rates: 200, 500, 1000, 1500, 2000 Hz in the claims (ΔV below 15 mV; checked in the finals, a rate whose median ΔV passes 15 mV moves to the next group); 3000 Hz shown once as "a membrane whose spikes are blocked", in no claim of the opening or the answer.
- Seeds: test 1–10 per rate, 4 s each after 0.2 s; measurement seeds 1001+ (20 s runs, a test spike every 250 ms, as many runs as the budget needs); fitting seed 201 (20 s).
- Arms (what each is told): **rest response**; **Campbell's rule** (mean and SD only); **driving-force rule** (rest response + ΔE); **averaged response during the activity** at budgets of 300, 1200 and 4800 test spikes (voltage averaged on test spikes minus mean voltage; mean voltage read directly), each in two forms: raw average and the two-number shape fitted to it (τ_e fixed, membrane decay searched over 1–20 ms in 0.05 ms steps; the edge of the search is reported if hit); **fitted kernel** (least squares on 20 s at that rate; the penalty rule of the first design); **mean only** (floor). Limits, not rivals: **twin-run response** (replays the identical background; 300 test spikes) and the response computed from the mean conductance.
- Measures: mean error (%), SD ratio, RMSE ÷ SD; medians and 95 % t intervals over 10 seeds; all seeds saved. Fitted membrane decay against rate beside τ_m(1 − ΔV/ΔE).
- Success lines (fixed now):
  - **S1** rest-response mean error within 1 percentage point of ΔV/(ΔE − ΔV) at every rate.
  - **S2** it crosses 10 % between 500 and 1000 Hz (5.91 mV lies between).
  - **S3** driving-force rule: |median mean error| < 2 % at every rate; median SD ratio below 0.95 at 1000 Hz and above.
  - **S4** the driving-force rule has a lower median RMSE ÷ SD than every averaged-response arm at 300 and 1200 test spikes at every claimed rate (the pilot's reading). At 4800: reported as it comes; the opening states the budget at which the rule stops winning, if one is reached.
  - **S5** the twin-run limit beats the driving-force rule at every rate (printed as a limit).
- Could come out otherwise: at 4800 test spikes the fitted shape may pass the rule at the higher rates; then the opening says "within 1,200 test spikes", and the closing table prints the budget where it passes.

### E2 as frozen after round 15 (written before the E2 finals; supersedes the E2 lines above)
- Averaged response: each test input's baseline is the mean of the 5 ms before it (pilot_s8e.py; pilot_s8d subtracted the whole trace's mean, which holds the test inputs' own answers). One pool of 4,800 test inputs per rate (seeds 1000 x rate + k, 20 s runs, one test input per 250 ms); disjoint draws: 64 of 75, 16 of 300, 4 of 1,200, 1 of 4,800; each draw scored on test seeds 1-10; the median over draws is reported (at 4,800 one draw only, said so). Raw and two-number shape (amplitude and decay, tau_e fixed, decay 1-20 ms in 0.05 ms steps).
- Fitted kernel: least squares from 20 s (seed 201) of the input train and the voltage, 0.5 ms grid, 100 ms of lags, no penalty; it is told the input times, the averaged response is not.
- Limits: twin runs (300 test inputs, seeds 7000 + rate + k) and the answer on the mean conductance.
- Rates 200, 500, 1000, 1500, 2000, 3000 Hz; claims only where the median depolarization is below 15 mV (the textbook puts spike initiation 20 to 30 mV above rest); 3000 Hz: rest, rule, fitted kernel and the mean-conductance limit only.
- Lines: S1, S2 as before. S3 driving-force rule: |median mean error| < 2 % at every claimed rate and median SD ratio < 0.95 at claimed rates of 1000 Hz and above. S4 estimator check on the current-driven membrane: (error x sqrt(N)) at 75 over that at 4,800 within 1/1.5 to 1.5. S5a at 200 Hz the rule beats the fitted kernel (median RMSE/SD). S5b at 1500 Hz the fitted kernel beats the rule. S5c the rule beats the better of raw and shape averaged response at 75, 300 and 1,200 test inputs at every claimed rate (4,800 reported). S6 the twin-run limit beats the rule at every claimed rate. Paired difference rule minus fitted kernel with a 95 % t interval over the 10 test seeds at every rate.
- E1's check against the signalling lesson was changed after its first run, before any page text: on a 20 kHz grid a sampled Butterworth filter's 6 kHz corner is bent (0.9477 against the lesson's 0.9399 for the narrow waveform), so the check now compares the lesson's own frequency weight with our filter on our 200 kHz grid (0.9394 and 0.9395) and reproduces the lesson's numbers with its weight on its grid (0.9399, 0.7363). E1b failed (largest shift 25 us against 20): printed as failed.

### E3 — the synapse that tires (deterministic + a Poisson check), reframed
- Model: Neuronal Dynamics eq. 3.8; τ_P = 500 ms [their Fig. 3.3, re-open]; φ = 0.2, 0.5, 0.8 [choice, the source gives none].
- **E3a, the three tests**: static synapse and depressing synapse through the linear membrane at rest; delay test (train shifted by 137 ms), adding test (two independent 10 Hz trains), doubling test where it applies (a spike of twice the size is not defined for an event; the page says so and uses adding). Success: delay test passes for both (max difference below 10⁻⁹ mV); adding test passes for the static synapse and fails for the depressing one (gap above 10 % of the largest output) at every φ.
- **E3b**: Poisson mean share within 1 % (relative) of 1/(1 + φRτ_P) at 1, 2, 5, 10, 20, 50 Hz, 10 seeds × 60 s; first-response over-shoot of the mean equals 1 + φRτ_P within 1 %.
- Reported in N5's five parts (what changes: P_rel; how much: the shares; over what time: τ_P; how long: recovers with τ_P; preparation: none, a textbook model).
- The time-varying paragraph is words only; nothing is run for it.

### Not run
No threshold, cable, instrument noise, sampling effects, spectra or real data.

---

## 7. Drawings
- **D1 the car**, with the two mapping sentences in its caption.
- **D2 the chain**, labels above boxes.
- **D3 frequency response**: membrane at rest and at 1500 Hz input (from E2's fitted shape), spike band; f_c with order stated.
- **D4 one spike through the band, three ways** (broad, 300 Hz, order 2).
- **D5 how far one response carries**: mean error against ΔV with ΔV/(ΔE − ΔV); RMSE ÷ SD of the rule and the averaged arms against test-spike budget; the twin-run limit dashed and labelled as a limit; the 15 mV line.
- **D6 the synapse that tires**: steady share against rate at φ = 0.2, 0.5, 0.8 with 1 + φRτ_P on a second axis; caption "time-invariant; answers do not add".

## 8. Labs (play at once)
- **L1 convolution builder** (pure JS; checked against 4.2 in Python).
- **L2 the band on a spike** (E1's JSON).
- **L3 how far one response carries**: rate, arms, test-spike budget; traces of test seed 1 from E2's JSON. Both ends of every control inspected for labels crossing lines.

## 9. Practice (none answered in the body)
- **P1** hand convolution x = [1, 0, 2], h = [3, 2, 1] → [3, 2, 7, 4, 2], peak at 2 ms; reproduce with np.convolve.
- **P2** τ_m = 25 ms: 6.37 Hz, gain 0.126 at 50 Hz.
- **P3** squaring-and-averaging detector: linear? time-invariant?
- **P4** an inhibitory synapse reversing at −65 mV, the resting potential: what does its response at rest predict for it alone, and what does it do to an excitatory input arriving with it? Which of the three tests fails? (Additivity. The page says "N9 calls this shunting" in the answer only.)
- **P5** depression φ = 0.4, τ_P = 300 ms, regular 8 Hz: 0.564.
- **P6** a closed-loop trigger within 0.5 ms of the trough: which E1 arm, and what must be measured first (reasoning).
- **P7** loop passing 80 % back: total response 5; 110 %: unbounded.
Every practice number is searched for in page, outputs and lab states before printing.

## 10. Symbols and words (neuro-terms.md, "Proposed by N7", brought into line with round 8)
As ruled: **g_L**, **g_e** (nS, whole cell), **E_e**, **τ_e**, E_L = −65 mV, driving force V − E_e (N9's), ΔE = E_e − E_L (N7's), **f_c** = −3 dB corner of one stage, order stated. N7's own: *x*, *y*, *h* (the response to one event), ∗, *H*(*f*), τ_m, τ_P, Δ*V*, φ, causal / same magnitude, no phase / forward-backward, precursor, the operating point, the rest response, the averaged response during the activity, the twin-run response (a limit), the driving-force rule, Campbell's rule, the one-delay rule, the no-change rule. G_L, G_s, E_s, τ_s are withdrawn. The neuro-terms block is updated with these words after this revision.

## 11. Prerequisites and links
Prerequisites (catalogue): **Physical Units and Circuit Foundations for Neural Engineering**; **Vectors, Matrices & Tensor Operations**.
Links out: N1, N3, N5 (stability example), N6, N9 (forward, from the box), *Hodgkin-Huxley & Leaky Integrate-and-Fire Models*, *Cable Theory and Multicompartment Neuron Models*, N8, *Spectral and Time-Frequency Analysis of Neural Signals*, *Complex Numbers, Fourier & Laplace Transforms*, *Ordinary Differential Equations & Linear Systems*, *State Estimation and System Identification for Neural Dynamics*, *Neurovascular Coupling and Indirect Measures of Neural Activity*, and the chronic-recording rows (time-varying paragraph).

## 12. Claim ledger
Marks: **[q]** fragment quoted by the fetch tool; **[para]** only in the tool's summary, not printed until re-opened; **[refused]** stopped, no other route.

| claim | source | read |
|---|---|---|
| passive membrane "a linear differential equation"; τ_m "in the range of 10ms"; "impulse-response function"; superposition; convolution becomes "a simple multiplication" | *Neuronal Dynamics* §1.3, neuronaldynamics.epfl.ch/online/Ch1.S3.html, served 27 Dec | [q] |
| I_syn = g_syn(u − E_syn); exponential conductance τ = 5 ms; excitatory reversal ≈ 0; AMPA decay 2–5 ms; depression eq. 3.8; τ_P = 500 ms in Fig. 3.3 | *Neuronal Dynamics* §3.1, Ch3.S1.html, served 27 Dec | [para]: re-open before printing τ_e, E_e, τ_P |
| "a lower amplitude trough followed by an additional positive phase"; "a 4-pole Butterworth bandpass (300–6000 Hz)"; "recording wide-band signals followed by zero phase filtering"; rat striatum, primate GPe | Yael & Bar-Gad 2017, *PLoS ONE* 12:e0174790, served 27 Dec | [q]; "wider waveforms distorted more" [para] |
| zero-phase filtering "extremely problematic when assessing the precise timing"; an effect starting at 150–180 ms appears at 100 ms (30 Hz low-pass simulation) | VanRullen 2011, *Front Psychol* 2:365, served | [q] / the numbers [para], re-open |
| "causal filtering does not advance the onset…whereas non-causal filtering does"; "causal high-pass filtering provides an excellent solution to study ERP onsets" | Rousselet 2012, *Front Psychol* 3:131, served | [q]; no table number printed |
| zero-phase "does not delay the timing of events" | MNE tutorial "Background information on filtering", served (first 100 000 characters) | [q] |
| E_L = −65 mV | module ruling (N3, N9; N9 sources it to Gerstner et al.) | through N9 once accepted; until then [choice] "as the module uses" |
| band, waveforms, mask, tissue-loss formula | public/learn-code/signalling/ (repository) | copied unchanged |
| Yael, Vecht & Bar-Gad 2018 *eNeuro* | PMC5952323 | **[refused]** bot check |
| Tsodyks & Markram 1997 *PNAS* | pnas.org | **[refused]** 403 |
| Neuromatch synapse tutorials | compneuro.neuromatch.io | 404, then title only; not used |

---

## Response to design review (round 8)

| # | required change | done |
|---|---|---|
| 1 | depression is time-invariant; what fails is adding | Section 8 retitled "When the answer depends on the last input: the synapse that tires". Answer point 4, D6's caption and the "new here" row rewritten. Delay and adding tests piloted (pilot_s8 part A): delay test exact (difference 0 mV), adding test fails (1.659; largest gap 63.9 %); static synapse passes both. A genuinely time-varying case is kept as one paragraph in words ("suppose" an electrode's coupling changes over weeks), no number, linked to the chronic-recording rows. Finals line E3a added. |
| 2 | self-contained box in section 7 | Box specified (I = g_e(V − E_e), outward positive, reversal potential in one sentence, forward link to N9). Only 4.6 is derived. |
| 3 | symbols | g_L, g_e (nS), E_e, τ_e; ΔE kept; G_*, E_s, τ_s withdrawn; "the size of the driving force, E_e − V" said once. |
| 4 | rest at −65 mV | E_L = −65, ΔE = 65; 10 % at 5.91 mV; every exact number in 5.2 and section 1 recomputed; P4 reverses at −65 mV. Pilots of E2 rerun at −65 (s8–s8d). |
| 5 | spikes | Claims confined to rates with ΔV below 15 mV (200–2000 Hz, checked in finals); 3000 Hz shown once as "a membrane whose spikes are blocked". |
| 6 | fair measurement budget | Run at 75 and 300, then beyond. Result: **the first design's conclusion did not hold.** The pilot's measured arm replayed the same background twice (impossible in a cell) and also carried a centring fault (s8 → s8b). Measured as an experimenter can (averaging on test spikes, s8c, s8d), it stays behind the driving-force rule at every rate up to 1,200 test spikes, also with a fitted two-number shape. The twin-run arm becomes a limit. Answer point 3 and S4/S5 rewritten; finals add a 4,800-spike budget so that the opening can name where (if anywhere) the rule stops winning. |
| 7 | rival names | "The driving-force rule" kept as N7's; one sentence says it is the steady state applied moment by moment; "shunting" only as "N9 calls this shunting". |
| 8 | 0.33 ms | Widths printed as our program measures them: 0.33, 0.57, 0.85 ms trough to peak; nothing about N3's page. |
| 9 | the car | Two mapping sentences placed at the world's uses (rebound ↔ band-pass; washboard ↔ band-pass peak, none in a passive membrane); D1 caption carries them. |
| 10 | move the record | This folder; scratchpad copy kept only as a working copy. |

Rulings applied: φ stays [choice], over-shoot formula printed beside "6 at 20 Hz", D6 at φ = 0.2, 0.5, 0.8; τ_P and τ_e re-opened before printing. Optional points: the one-delay rule's error against order added to E1; N5's loop used in section 9.

DESIGN REVISED

---

## Response to the re-check (round 15)

1. **Baseline fault repaired.** Each test input's baseline is now the mean of the 5 ms before it (`pilot_s8e.py`, then `e2_membrane.py`). Validation on the current-driven membrane: error 0.237, 0.111, 0.045 and 0.022 mV at 75, 300, 1,200 and 4,800 test inputs (error x sqrt(N) 2.05 to 1.49; S4 holds). **The reversal still stands, with a limit:** the repaired averaged response stays behind the driving-force rule at every claimed rate within 1,200 test inputs; at 4,800 it is behind at 200, 500 and 1000 Hz and ahead at 1500 Hz (one draw). The page prints the error-against-test-inputs curve (lab C, log axis) and says how the conclusion turned twice (twin runs, then the baseline).
2. **The fitted kernel is named in the opening, the answer, section 7's table and the closing table**, with what it is told (the input times). Rule ahead at 200 and 500 Hz (settled), fitted kernel ahead at 1000 Hz (not settled) and 1500 Hz (settled).

## Stage 2: finals and what changed after them

Processor time of the finals: E1 0.4 s, E2 229 s, E3 3 s, worked arithmetic under 1 s: about 3.9 of the 8 minutes. Pilots (not counted in the finals' budget) about 5 minutes.

**Lines.** E1a holds (22 of 27); **E1b fails** (largest shift of the same-magnitude arm 25 µs against 20); E1c holds (27 of 27); E1d holds. S1–S6 all hold. E3a holds; **E3b fails** (3.82 % against 1 %). The page prints both failures where they belong.

**Changed after seeing results, all said on the page:**
- E1's check against the signalling lesson (a sampled filter on its 20 kHz grid bends the 6 kHz corner): now the lesson's own frequency weight on its grid (0.9399, 0.7363 reproduced) and on ours beside our filter.
- **The copied waveform is cut off.** The signalling lesson's `template` spans −0.8 to +1.4 ms; at width 0.9 it stops while the rebound is still 0.261 of the depth, a step to zero. Found while looking at the drawing of the first E1 run: the step produced the broad waveform's "filter-made lobe" at 300 Hz order 2 (+1.53 ms) and inflated its forward-backward precursor (0.199). E1 now leads with the same formula on −3 to +6 ms ("full window"); the cut copy is still run and printed (`cases_cut`, `lines_cut`). Lines: identical verdicts on both (E1d 0.078 full, 0.199 cut); filter-made deepest points 6 of 27 full, 8 of 27 cut. **For the coordinator:** the signalling lesson's band numbers for broad waveforms carry this step too (forward-backward depth kept 0.740 cut against 0.741 full at 200 kHz; its tissue loss 30.2 % against 29.9 % on our grid): small, but its program's window should be widened.
- E3 section 4 added after E3b failed: 100 other trains (seeds 50000+): gaps +0.3 to +1.0 %; leaving out the first second (the synapse starts rested) gaps within 0.23 % (± up to 0.41 %). Both explanations tested, not planned.

**Not settled** wording used for 1000 Hz (rule minus fitted kernel 95 % t interval −0.000 to +0.042).

## After closure round 1
See review.md, "Corrections". In short:
- The one-delay rule is recomputed per section, and E1a now counts 26 of 27.
- E2 is rescored on what each arm could know, with the first scoring kept beside it. 1000 Hz is now "settled, but only just".
- The opening and answer are restated as measured.

## Full pass (29 December 2026)

### Source log

| source | route | date | what it gave | used |
|---|---|---|---|---|
| Tsodyks & Markram 1997, PNAS (PMC19580) | Claude in Chrome, PMC (pnas.org 403) | 29 Dec 2026 | three-state model, U_SE per spike; Fig 1 fits τrec 800 ms with U_SE 0.67, and 450 ms with 0.55 | section 8, beside the textbook model |
| Yael, Vecht & Bar-Gad 2018, eNeuro (PMC5952323) | Claude in Chrome, PMC | 29 Dec 2026 | frequency-dependent phase shifts; 2 Hz high-pass: 5 Hz wave "tens of milliseconds" early vs ~1 kHz spikes; offline time-reversed filtering restores timing | section 6, new paragraph and PhaseFigure |
| Neuromatch synapse tutorials | 404 | 27 Dec 2026 | — | unread note in Technical references |

### Drawing plan (full pass, Dec 2026)

| thing in the lesson | kinds of view | current drawing | added |
|---|---|---|---|
| input → synapse → membrane → electrode chain | process, setup | ChainFigure | — |
| the car analogy | object, timeline | CarFigure | — |
| the three tests | relationship | TestsFigure | — |
| convolution | process | ConvolutionLab | — |
| frequency response | plot | FrequencyFigure | — |
| causal vs forward-backward window | process | WindowFigure | — |
| a spike through the band | data (simulation) | SpikeFigure, BandLab | — |
| a slow wave and spikes through a causal high-pass | data (computed) | none | PhaseFigure: 5 Hz wave with spikes at its troughs, and the wave after a causal 2 Hz high-pass, troughs 18.9 ms early |
| membrane patch with leak and synapse | structure, circuit | PatchFigure | — |
| over-prediction vs depolarization | plot | OverFigure, CarryLab | — |
| the tiring synapse | process, plot | TireFigure, TiringFigure | — |
| feedback loop | process | LoopFigure | — |

### Recording hardware in the drawings (review fixes, 30 December 2026)

| object | real form | drawn as | where |
|---|---|---|---|
| synapse | a bouton on a dendritic shaft, vesicles inside | Synapse (kit) | ChainFigure row 1, TireFigure |
| membrane | lipid bilayer with an open channel | MembranePatch (kit) | ChainFigure row 2, PatchFigure |
| electrode | an insulated microwire with a bare tip beside a cell body | Microwire + Neuron (kit) | ChainFigure row 3 |
| amplifier and its band | a headstage board carrying the amplifier chip, electrode connector underneath | Headstage (kit Chip.jsx), replacing the bare amplifier symbol | ChainFigure row 4 |
