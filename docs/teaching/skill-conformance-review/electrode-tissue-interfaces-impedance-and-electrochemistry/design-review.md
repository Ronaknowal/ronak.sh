# Design review (27 December 2026): Neuro, round 36 (second design reviewer)

Design: `research.md` in this folder (DESIGN READY, stage 1). Pilots: `scratchpad/n36/`.
Read in full: the procedure (neuro-design-review.md), the brief through "Ownership, wave five" and every rule
after it, neuro-terms.md (symbols, worlds, rounds 1–35 and 38, the proposal blocks of rows 33–38), the skill and its
visuals-and-labs.md. Checked myself: every number in §3 and the sinh table; the pore-model derivation of §4.8
(short-pulse voltage, the apparent capacitance and f = 4/(π² t_w): all correct); the Shannon worked example
(1.7495); the pilot programs p1–p3; the thesis and 2024-paper text extracted in the scratchpad for every quoted
value; row 38's design (for the offset ownership) and round 34 (row 37).

**Verdict: REQUIRED CHANGES (11).** The design is strong: correct electrochemistry, honest rivals, and the
fit-interval finding is real and well chosen. The changes are about framing what is true by construction, one
arithmetic slip, symbols, the budget, and three missing drawings.

## Rulings on the open questions
1. **E3 framing.** E3 is a closed-form calculation, not an experiment: nothing in it is random, and every ratio of
   every arm except N6's `C_e` depends only on τ_p/t_w (and, for the measured rule, on the 10 µs delay against
   τ_p and t_w). `C_tot/S_geo` changes nothing but the `C_e` arm. Present it as **a model calculation: derivation
   plus Lab C**, with the ratios drawn as curves against τ_p/t_w, not as an experiment with success lines. The
   storage rule's overstatement is a genuine consequence of the model (not by construction); the pulse-matched
   reading is exact in the short-pulse limit by construction, and its only content is its worst case at
   intermediate τ_p/t_w (on the widened grid I get 1.000–1.163). The published direction ("CIL increased with
   pulse width", as cited by the thesis) is quoted as agreement *in direction only*.
2. **The measured rule's overstatement belongs here**, not in the stimulation row: it is about how an
   electrode's charge limit is read, which this row owns. Print it as a property of the pore model under stated
   conditions, as a function of delay/τ_p (and with the pulse width), never as "the field's measure is wrong" and
   never with any safety meaning. On the widened grid the largest value is 1.93 (t_w = 20 µs, τ_p = 10 ms), where the
   10 µs delay is half the pulse: say so beside it.
3. **Bias current × DC resistance** (decided jointly with row 38, round 37): **row 36 owns R_dc and how to read
   it** (the lowest-frequency reading as a lower bound, the fit and its failure); it states once that a steady
   current through the DC path sets an offset I_b·R_dc and links to row 38. **Row 38 owns bias current as an
   amplifier property and every offset budget** (offset against an input range, ±0.4 V, AC versus DC coupling, the
   choice of input type).
4. **Symbols** (module-wide where marked): see change 4.
5. **No per-material charge-limit numbers: accepted**, with the consequence in change 10 (no absolute µC/cm² from
   E3 either).

## Required changes
1. **Reframe E3 (ruling 1)** in §1 point 7, §5.3, §6.11 and §7. Replace lines 6–9 with the exact curves and their
   printed extremes. Line 6 as drafted fails by arithmetic: at τ_p = 3 t_w the storage rule's ratio is 1.977, not
   above 2 (it crosses 2 near τ_p ≈ 3.1 t_w). Print ratios only. Say that `C_tot/S_geo` moves only the `C_e` arm,
   and keep two values of it for that arm alone.
2. **Measured rule (ruling 2):** a curve of its ratio against delay/τ_p at three pulse widths, with its maximum and
   condition. The mechanism ("charge flows on into the pores during the delay") is labelled "in this model".
3. **Offset (ruling 3):** keep one sentence, V_off = I_b·R_dc, and a link to row 38. Remove the 24 µV / 20 mV
   examples and the comparison with the ±0.4 V allowable offset (§4.6), Lab B's bias-current control and offset
   trace, and the offset part of practice 4. Rewrite practice 4 to ask what the spectrum allows you to say about
   R_dc, and which single measurement would settle it. If the Intan bound is quoted at all: "< 20 pA for inputs
   between −0.2 and +0.2 V (500 pA to ±0.3 V, 20 nA to ±0.4 V); the sheet does not say typical or guaranteed"
   (p. 7, checked on the page image). The design's "[source: datasheet, guaranteed]" is not what the sheet says.
4. **Symbols.** Accepted: V_ov, S_geo, V_mc (the field's "E_mc" quoted once), λ_D, I_0, I_F, I_b, α_a, α_c, R_d,
   τ_d, R_dc, C_dl, V_eq, C_tot, R_p, τ_p, t_w. **n** is N6's constant-phase exponent, with the same meaning here and in
   row 37 (round 34): there is no clash, and Warburg is "n = ½". The CPE is pinned by Z_c and n; where a coefficient is
   needed, it is **Q_CPE** (round 34). These letters are taken, so change them: Shannon's bare *k* (N1's) →
   **k_Sh**, and use another letter for the series index of §4.8; resistivity bare ρ (N5's) → **ρ_el**; elementary
   charge *e* (N5's error) → **q_e** (row 38's); concentration *c* (N14's criterion) → **c_salt**; gap *d* (N2's
   mm) → **d_H**; disc radius *a* (taken, rounds 30 and 38) → **a_disc**; pore depth *L* (N4's spacing, row 31's
   loss) → **ℓ_p**; angular frequency ω (N4's perfusion) → write 2πf on the page (row 25's precedent); bare ε →
   always ε₀ε_r. Row 37 adopts this row's circuit symbols.
5. **Fix the Helmholtz and Stern ranges** (§3, §4.1, D3). With ε_r 6–10 and a gap of 0.3–0.5 nm, ε₀ε_r/d runs from
   10.6 to 29.5 µF/cm², not 11–18. The series value with 84 µF/cm² is then about 9–22, not 9–15. Either print the
   whole range or narrow the inputs and say so. The comparison with the fitted 127 µF/cm² then reads "four to ten
   times".
6. **The lowest-frequency reading is a lower bound by theorem.** For any passive interface without inductance
   (R_s, CPE with 0 ≤ n ≤ 1, R_ct, finite diffusion), |Z(f)| ≤ Z(0) = R_dc. Line 4 is therefore a check (of scatter and
   code), not a finding. The page says so where the reading is introduced, and the opening's "the simplest rival
   beat the fit" becomes: the fit's narrow interval missed the truth, the guaranteed bound did not, and at 0.01 Hz the
   bound was also the closer number.
7. **Linearity in recording** (§1 point 4, §6.8). The voltage that must stay under about 25 mV is the overpotential
   across the interface, not the tissue signal. With a high input impedance, the interface carries only
   (Z_interface/(Z_e + Z_in)) of the signal, far less than the signal itself. Say this once, linked to N6's share. In
   stimulation the same quantity is volts, which is why section 10 changes regime.
8. **Budget recount.** E1 is 11 × 5 × 40 = 2,200 draws × 2 fits. E2 is 11 × 4 diffusion settings × 5 × 40 = 8,800
   draws × 2 fits (four-part and six-part). That is about 22,000 fits, not about 7,000. From p1 (12.5 s for 165 draws
   × 2 fits × 8 starts) the four-part fits alone take about 0.04 s each, and the six-part fit will cost more:
   expect 20 or more processor minutes before the machine's 2–3× slowdown, against a limit of 15. Time one E2 cell
   with the six-part fit first. Write the cut now (for example 20 draws per cell in E2, or E2 on three electrodes:
   N6's 1.2 MΩ at n 0.9 with two leaks, plus the 67 kΩ site), and ask before passing 12 minutes.
9. **Missing drawings** (draw-everything rule). (a) **The measurement set-up**: working, counter and reference
   electrodes, the instrument that applies a small sine (EIS) or a slow sweep, and what is measured. It sits before
   the first spectrum, and every "vs Ag|AgCl" refers to it. (b) **The slow-sweep voltammogram**: current against
   potential, the window edges, storage capacity as the charge under the sweep, and platinum's hydrogen and oxide
   regions as a labelled schematic. The page names storage capacity and the reactions but never draws where they
   come from. (c) **The diffusion layer**: concentration against distance, semi-infinite against finite thickness,
   drawn before §4.4's frequency response.
10. **Sources and numbers.** Quote the thesis values as printed: α 0.89 for the 25 µF disc in PBS (not 0.9). The
   18 µF, α 0.94 figure is for unbuffered 0.9 % saline, with a high-frequency impedance of 55 Ω; say which liquid
   each value belongs to. The thesis also calls the "usual" platinum window [−0.6 V; +0.9 V], beside the paper's
   [−0.6 V to +0.8 V] and its own [−0.8 V; +1 V] seen in saline: print the spread with electrolyte and source, not one
   range. E3 prints no absolute µC/cm² (pilot values such as 6000 µC/cm² for a "flat" electrode at 10 mF/cm² are
   unphysical and would read as a material number). Practice 8's "3 mC/cm²" is marked invented. Practice 2's
   result is called "the criterion's line value at k_Sh = 1.5 under its conditions", never a safe current. The
   thesis figures with unconfirmed units (20 µF.mm⁻², CIL in mC.mm⁻²) are correctly unused; the 4.5× and
   "1.1 to 24" ratios may stand as quoted ratios. In the source log, confirm, without naming it, that the refused
   403 tutorial is a different document from Boehler et al. 2020 (which is recorded as 503 and may appear only as
   "not read by us"). If they are the same, Boehler et al. disappears from the ledger as well.
11. **Pilot code to fix before reuse in fit.py.** In p2 the printed "Rdc est/true" uses the fitted R_ct without
   R_s, and the 1 kHz ratio is taken against R_s + R_ct without R_d. Both are small here, but the finals must compute
   what the label says. Final seeds 100 000 + 1000 × row + draw reuse the same noise across cells: say so, or add the
   cell index.

## Also checked and found in order
- **Safety:** there is no device-safety or clinical claim of the row's own. Shannon is given with its conditions
  (cat cortex, platinum ≥ about 1 mm, geometric area, frequency and duty cycle not included, the microelectrode
  exception), and the in-vitro/in-vivo gap is attributed. Keep that wording.
- **Refused sources:** none is named in the design. The 500 and 503 documents are recorded correctly.
- **Order:** the ladder works with N6 and N9 as prerequisites. Least squares, intervals and the diffusion equation
  are linked, with their titles to be checked in stage 2 as planned.
- **Overlap:** clean against N6, N9, N7, row 37 (one sentence) and the stimulation row.
- **Labs** answer one question each. With change 3, Lab B keeps radius, leak and input DC path.
