# Design review (27 December 2026)

Row N11, `brian2-nengo-neural-simulation-workflows`. Neuro, round 21.
Read: research.md and pilots/ (opening_pilot, pilot1/1b, 2, 3/3b, 4/4b outputs, simlib.py), the brief's wave-three table and rules (brian2/nengo not installed: quote their documentation, run our own numpy), the visual rule, and neuro-terms.md (rounds 1–20).
Checked by hand:
- The opening. I = 2.26 µA/cm² gives V∞ − E_L = 45.2 mV, and the formula gives an interval of 5 + 20·ln(45.2/35.2) = 10.00 ms (99.99 Hz). Tick-stamped intervals are 5 + ⌈5.00/dt⌉·dt: 10.1 ms at 0.1 ms (99.01 Hz) and 11 ms at 1 ms (90.91 Hz).
- The tick rule. T ≤ T_tick < T + dt gives a relative error in (−dt·R/(1 + dt·R), 0]: −9.1 % at 100 Hz and 1 ms.
- Der5. The staircase ⌈T/dt⌉·dt gives zero change whenever both steps round up to the same tick, and averages to T + dt/2 over inputs, so the averaged halving estimate works.

All agree.

**Verdict: REQUIRED CHANGES (5).** An excellent workflow lesson. The opening's four programs make the point at once, the tick rule is a hand rule that predicts the main error, and the halving check's failure is explained by the staircase and repaired by averaging. Simulator code is quoted, not run, as the brief requires. The changes are conditions on two sentences, one ambiguous row, wording for the Nengo stand-in, and one leak.

## Required

1. **Conditions in the answer and the opening.**
   - "For a spiking cell the step's error comes from stamping the spike at the tick, not from the integrator" holds for **this linear cell with an exact (or fourth-order) update**. Say so in that sentence, and add that conductance-based and Hodgkin–Huxley cells need a small step for the spike itself (section 9 already says this).
   - The opening's Euler row "100.00 Hz at both steps" carries, in the same sentence or table note, "at this current only; up to 8 % off at others (pilot 1)". Otherwise the table teaches the opposite of the lesson.
2. **The unit-slip row: name its spike placement.** "Exact update, τ typed 0.02" gives 199.80 Hz, an interval of 5.005 ms. That is what a spike time solved inside the step gives (crossing after about 0.005 ms). A tick-stamped program at 0.1 ms would give 5.1 ms (196.1 Hz). Say which program the row uses, and keep the row's description consistent with the code that printed it.
3. **Nengo claims are about our stand-in. Test the stand-in against the quoted source.** "That default is safe for its cells because its LIF step solves the spike time inside the step" becomes "in our stand-in of Nengo's LIF step (its update lines quoted from Nengo's source)…". Add a unit test that compares the stand-in's step, line by line, with the quoted `LIF.step` operations: expm1 update, `t_spike` by log1p, refractory time from it, voltage clipped at 0. Also check gain_bias against Der6 at three settings. Print nothing as Nengo's behaviour that the stand-in did not produce.

   Brette et al. 2007 is read as the **arXiv version** (q-bio/0611089). Say "arXiv version" in the ledger and on first citation; quotations may differ from the journal's text.
4. **The nudge (open question 3): one sentence, scoped.** Write: "in our tick-stamped stand-in, a 10⁻⁶ mV nudge left the spike list identical in x of 20 seeds: the leak erased it before it moved any spike to another tick." Put Brette et al.'s report beside it: deviations "occurred already after short periods", including in event-driven runs. No sentence says that small perturbations vanish in networks in general.
5. **Practice 1 leaks from Lab A.** Lab A's rate (10–150 Hz) and step (0.01–1 ms) controls reach 60 Hz at 0.5 ms and show the error. Make Lab A's controls a discrete set that excludes the practice's case (for example 25/50/100/150 Hz), or change the practice's numbers to lie outside the lab's reach. Search every lab state for the answers (2.9 % and about 0.084 ms) in stage 2.

## Rulings on the author's open questions

1. **Keep the benchmark cell** (Brette et al. 2007 appendix, Brian2's CUBA example), marked [source, assumed there], with a link to row 10. The network experiment needs it, and the quoted code uses it. Say once that its E_L = −60 mV and C_m = 1 µF/cm² differ from the module's −65 mV and 0.9 µF/cm² because they are the benchmark's. When N10's design arrives I will check that its LIF section does not contradict this; no rerun is needed unless it does.
2. θ: the mark, as N9 fixed it. Row 10 uses it for the LIF threshold too.
3. The nudge: change 4.
4. Lab D live: **no**. Saved E3 results are enough. Lab A is the live one, where the step's effect is the lesson.
5. Code quoted, not run: marked on every block and once in the opening. Also give, at each block, the documentation page and the date it was read, and show no output under any quoted block. That is enough.

**Symbol ruling (round 21): dt is the simulation step, module-wide.** Δt stays the window or bin width (round 17). This affects N12, which writes its time step as Δt (0.025 ms, Crank–Nicolson): N12 changes to dt. N10 follows the same rule.

## Visual rule

Met. D-B (the cell as a circuit, with a comparator and a reset switch, numbers and current directions), D-D (the clock-driven loop in Brian2's schedule order, with the step acting as a delay), D-E (between two ticks), D-G (how a network is stored and delivered) and D-I (the two pipelines) each draw the object before its plot. Keep D-B and D-C ahead of the opening table's explanation in section 1.

## Also checked

- Brian2's default step (0.1 ms) comes from its source, not its documentation pages, and the ledger says so. Nengo's defaults come from source files and are quoted as such.
- E2: L7 compares the step effect with the spread between seeds, and the paired 95 % t interval decides "settled". Both are printed, which is right. A step effect smaller than the spread between seeds can still be systematic.
- E3: the rate read-out is labelled a limit, and the repaired weights are told only what a user can measure. Good.
- No brain, device or patient claim.

## Alignment check with N10 (27 December 2026, round 22)

N10's design is now in. Ruling 1 of this review stands: **keep the Brette et al. 2007 / CUBA benchmark cell**. N10 has no canonical integrator of its own: its integrator appears in a hand practice (g_L 0.1 mS/cm², E_L −65, θ −50, V_reset −70 mV, refractory 2 ms) and as fits to its two gated membranes. Nothing in N10 contradicts the benchmark cell. N11 keeps its sentence explaining why its E_L (−60 mV) and C_m (1 µF/cm²) differ from the module's.

Shared symbols, now aligned: **θ** (N9's mark, the integrator's threshold in N10 and N11), **V_reset**, **t_ref** (round 22: N10 changes from t_dead, so both rows write t_ref for a model's refractory period; N18's t_dead stays for spike-train data), and **dt** for the step (round 21). N10's sentence claiming that N11 uses N10's two models is being corrected by N10. N11 need not copy hhlib.py, since its experiments do not use the gated membranes.
