# Design review (27 December 2026)

Row N7, `signals-and-systems-for-neuroengineering`. Neuro, round 8.
Read: n7/research.md and its pilots, neuro-brief.md, resume-rulings.md, neuro-terms.md, the published N3 and N6 pages (signalling.jsx, neuro-circuits.jsx), N3's program (public/learn-code/signalling/stairwell.py), and the designs of N8, N9, N13, N16 and N17.
Checked by hand: 4.2 and P1 convolutions, f_c = 15.92 Hz and gain 0.157, P2 (6.37 Hz; 0.126), 4.6 (ΔV/(ΔE − ΔV): 10 % at 6.36 mV, 28.4 % at 15.5 mV), 4.8 (periodic share 0.174 and Poisson share 0.167 at 20 Hz), P5 (0.564), P7 (5). All agree. N3's template trough-to-peak, measured by me on a 1 µs grid: 0.330, 0.565 and 0.848 ms for widths 0.35, 0.6 and 0.9.

**Verdict: REQUIRED CHANGES (10).** The filter half (E1) is sound and useful. Section 8 contains a conceptual error. Section 7 sits on ground that a later lesson owns.

## Required

1. **Depression is not a failure of time-invariance.** A depressing synapse whose spike train is the input is **time-invariant**: delay the whole train and the output is delayed unchanged. What fails is **superposition**: the answer to two spikes is not the sum of the answers to each alone, because the second depends on the first (a system with memory that is not linear). Section 8, answer point 4, D6's caption and the "new here" row must say so. Run the delay test of section 2 on E3's model to show that it passes and the doubling/adding test to show that it fails.

   If the page keeps a section on time-variance, give it a genuinely time-varying example with no sourced numbers: a gain that drifts with clock time, such as an electrode whose coupling changes over weeks, linked to the chronic-recording rows. Say "suppose" and print no figure. Otherwise retitle section 8, e.g. "When the answer depends on the last input: the synapse that tires".
2. **Section 7 uses ideas that N9 teaches later in reader order.** N7 is position 7 and N9 position 9; neither N9 nor N3 is a catalogue prerequisite of N7. Section 7 therefore opens with one self-contained box:
   - a synaptic input is a conductance, I = g_e (V − E_e), with N9's sign convention (outward positive);
   - "reversal potential" is defined in one sentence as the voltage at which that current is zero;
   - "where E_e comes from" links forward to N9.

   No Nernst, no GHK, no general parallel-conductance rule. N7 derives only the one-synapse steady state as a linearity failure (4.6). N9 will link back to it (see the N9 review).
3. **Symbols: one convention with N9 (round 8 ruling).** Conductances are lower-case **g with a subscript**, never bare: g_L, g_e. Unit always written: nS whole cell (your case) or mS/cm² per area. The excitatory reversal potential is **E_e** and its conductance time constant **τ_e**; E_s, G_s, G_L and τ_s go. ΔE = E_e − E_L stays yours. The "driving force" is N9's V − E_X with that sign. The quantity your rule uses is its size, E_e − V, said in words once.
4. **Rest at −65 mV.** E_L = −70 mV [choice] clashes with the module's resting value: N3 says −65, and N9 takes −65 [source: Gerstner et al.]. Use E_L = −65 mV, so ΔE = 65 mV and 10 % falls at 65/11 = 5.91 mV. Recompute every exact number in 5.2 and the answer. P4's inhibitory synapse then reverses at −65 mV.
5. **E2 and spikes.** At the high rates the mean voltage passes any plausible firing threshold: −70 + 21 mV at 3000 Hz now, about −44 mV once E_L = −65. N9 draws its mark at −50 mV. The page states which rates keep ΔV below 15 mV (under N9's mark) and confines the opening's and the answer's claims to them. Rates above are described as a membrane whose spikes are blocked, said once, not as a firing neuron.
6. **The near-rest claim needs a fair measurement budget.** S5 ("the hand rule beats the response measured during the activity at 200 and 500 Hz") depends on how many test spikes the experimenter averages: 15 in the pilot, about 75 in the finals. That number is a [choice] of effort. Run the measured arm at 75 and at 300 test spikes per run (four times the effort) and print both. The opening says the hand rule wins near rest only at the budget where it does (brief: give the better measurement to the rival too).
7. **Rival names.**
   - **The driving-force rule** stays N7's: you come first in reader order, and it is the only N7 rule built on the driving force.
   - N9's arm 6 becomes **the smoothed pull**, as N9 offered.
   - Say in one sentence that your rule is the steady-state formula applied moment by moment to the rest response's prediction. N9 will recognise it as its pull rule.
   - "Shunting" appears in N7 only as a forward link ("N9 calls this shunting"). P4 stays a practice about additivity.
8. **The narrow waveform is 0.33 ms, not 0.30.** N3's page says "narrow (0.30 ms from trough to peak)". N3's own template (width 0.35) gives 0.330 ms, and the broad one 0.848 ms (N3 prints 0.85). Print what the program measures (0.33, 0.57, 0.85), with "trough to peak" as the measure, and add no sentence about the published page. The correction to N3's page goes to the coordinator (recorded in round 8).
9. **The car world: say where it maps and where it does not.** Keep it. The ringing and the swing below rest map onto the **band-pass filter's** rebound (E1's filter-made lobe), not onto the membrane. The washboard's resonant speed has no counterpart in a passive membrane, whose |H| only falls with frequency; the band-pass has a peak. One sentence each, at the place the world is used.
10. **Move the record.** Copy n7/research.md, the pilots and this review into `docs/teaching/skill-conformance-review/signals-and-systems-for-neuroengineering/` before building. The scratchpad copy is not the record.

## Rulings on the author's open questions

1. Ownership of E_L, E_s, ΔE, G_L, G_s and "driving force": N9 owns reversal potential, driving force and conductance. N7 uses them through the box of change 2, with the symbols of change 3 (recorded in neuro-terms.md, round 8, "Added by the design reviewer"). ΔE is N7's own.
2. φ = 0.5 may stay [choice]. Print the over-shoot formula 1 + φRτ_P beside "6 at 20 Hz", and draw D6 at φ = 0.2, 0.5 and 0.8 so that the reader sees the number move. Re-open the textbook section (now [para]) before printing τ_P = 500 ms and τ_e = 5 ms.
3. 0.30 against 0.33: change 8.
4. The car is second-order and the membrane first-order: change 9.
5. E2 has no threshold: change 5.

## Optional

- E1: print the one-delay rule's error against filter order. The point that group delay is unrelated to the shift is clearer as a curve.
- Section 9 (stability) could use N5's published loop as its example rather than a new one.

Neighbour notes: N8 uses your f_c and your causal/forward-backward words. The f_c ruling is in round 11.

## Re-check (27 December 2026, Neuro, round 15)

Read: research.md as revised (sections 1, 2, 6 and "Response to design review"), pilot_s8.py/.out, pilot_s8c.out, pilot_s8d.py/.out.

**Confirmed done:** changes 1, 2, 3, 4, 5, 7, 8, 9 and 10, and the φ ruling.
- **Section 8 (change 1) is right now.** The depression model passes the delay test exactly (0 mV) and fails the adding test (1.659; largest gap 63.9 %), and the static synapse passes both. Paired-spike ratios match 1 − φe^(−Δ/τ_P) to three digits. The time-varying case is words only, with "suppose". E3a's lines are well chosen.
- Exact numbers rechecked: 10 % at 5.91 mV; 23 % at 12.2 mV; second ÷ first spike 0.548 at 50 ms.

**Verdict: two REQUIRED items remain. Both concern the reversed point 3.**

1. **The measured arm has a fault in its baseline. Fix it before the reversal stands.**

   `measured_kernel` (pilot_s8d.py) subtracts `V[B0:].mean()`: the mean of a trace that **includes the test spikes' own answers**. At one test spike per 250 ms, each answering with a PSP of about 7 mV·ms area, that mean sits about 4/s × 7 mV·ms ≈ 0.03 mV above the background's. Every one of the 1,000 lags of the averaged answer is therefore shifted down by about 0.03 mV.

   Over the 100 ms window that constant alone gives an RMSE ÷ SD floor of roughly √(1000 × 0.03² / Σh²) ≈ 0.2 at 200 Hz, where Σh² ≈ 20 mV² per 0.1 ms sample. The pilot shows exactly such a floor:
   - m1200 stays at 0.267 at 200 Hz, where pure averaging noise would give about 0.13;
   - the measured arm is three times worse than the plain rest response (0.090) at the rate nearest rest;
   - the fitted shape's decay is pulled short (5.55 ms at 200 Hz against an expected 9.29; 3.5–5.8 against 8.67 at 1000 Hz);
   - f1200 is worse than f300 at 500 Hz.

   **Required:** take each test spike's baseline from a short window **before** that test spike, for example the 5 ms before it, as an experimenter would. Then check the estimator where the truth is known (the current-driven linear membrane): its error must fall as 1/√N with the number of test spikes. Rerun s8d at 75, 300 and 1,200 test spikes. Until then, the opening, the answer and S4 say nothing about which arm wins near rest.

   If the repaired arm still loses to the driving-force rule, the reversal stands. Print its error against the number of test spikes (log axis), so the reader sees where the two cross, or that they do not cross within 4,800. If it wins, the first design's S5 wording returns. The page then says the pilot first pointed the other way because of a baseline fault, with both numbers (brief: say what the first version showed).
2. **The fitted kernel belongs in the "best predictor an experimenter can use" claim.** In the first pilot the fitted kernel (20 s of input and output) beat the hand rule at the higher rates (0.112 against 0.148 at 2000 Hz; E_L −70). It is an experimenter's arm whenever the input times are known, as in a stimulation experiment. Point 3's "the best predictor an experimenter could use" must name it and print its numbers beside the rule at every claimed rate. Say once what it is told (the input train) that the averaged-response arm is not.

Nothing else is open. Once item 1 is rerun and the opening, S4 and the closing table follow its result, N7 may build without another design round. The closure review checks both items.
