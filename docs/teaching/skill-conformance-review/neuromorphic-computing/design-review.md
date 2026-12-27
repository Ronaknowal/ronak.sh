# Design review (27 December 2026): Neuro, round 39 (second design reviewer)

Design: `research.md` and `pilots/` in this folder. I read the design in full, round 32 and the row-34 block in
neuro-terms.md, row 30's accepted page (`src/learn/data/topics/snn.jsx`, which hands this topic on by name), and
`pilots/p7_cost.py` / `p7.out`. I recomputed ODIN's two measured points (476.9 µW → 12.72 pJ; 35.09 µW → 53.99 pJ),
the frozen-leak bound (D = 3354/4096, v < 2.76), the crossover 13.2/30.1 = 0.44, 1,064 × 8.43 pJ = 8.97 nJ, the
KWS ratios from Blouw et al.'s Table 1 values as typed in p7 (23.1, 42.3, 313.0), and the pilot losses quoted in
§1 point 3. All are correct.

**Verdict: REQUIRED CHANGES (8).** An excellent, honest design. The simple rivals win and the page is built to
say so. The changes make two by-construction results visible, close a coverage gap in the "every bit width" claim,
and tighten boundaries.

## Rulings on the open questions
1. **Keep the on-chip learning experiment.** The brief gives this row on-chip learning. The section costs about 3
   processor minutes, its arms have equal freedom (η_chip searched per arm and per width on the settings worlds, O4
   the same-setting difference), and its finding (stochastic rounding buys robustness to the step size, not accuracy)
   is not in any source quoted. Keep the widened list and the edge rule.
2. **Reusing row 30's final worlds 3001–3010: accepted.** Nothing of this row is chosen on them, and the settings
   worlds 3491–3492 are this row's own. The page says once that the networks are the SNN lesson's finals, reproduced
   bit for bit, and that every choice of this row was made on 3491–3492.
3. **ODIN's constants on a network ODIN never ran: accepted as stated arithmetic**, with change 3's conditions.
4. **Lab B's table stays fixed** (practice 2 stays as written). Add a per-event communication (routing) cost as a
   Lab B control: the catalogue asks for "activity and communication density", and derivation 5.2 already names the
   term.
5. **Catalogue:** add *Linear & Logistic Regression* (the table and the readout rule are logistic regression;
   round 33 made the same addition for row 31). *Sampling, Aliasing and Quantization* stays a link: one formula
   (σ_q) is used.
6. **Budget 45 processor minutes, ask at 36: accepted**, with the cuts already written. Time one fine-tuning setting
   on one settings world before the grid; estimates in this batch have run 2–3× low.

## Required changes
1. **Say what is true by construction.** "Event-driven and zero-skipping cost the same" (§1 point 2, §4) follows
   from the model's assumption that both make the same memory accesses per (event, target), plus N_in checks. The
   crossover 0.44 likewise rests on the stated access count. Write this beside the claim in the opening, section 4
   and the answer ("under this model, by its equal-traffic assumption"), and call it a property of the model, not
   a hardware finding. Lab B's routing control (ruling 4) is where the reader sees what breaks the tie.
2. **Every efficiency figure carries its boundary**, in body, captions, D16, closing table and Readiness. The
   23×, 42× and 313× are one measurement under three boundaries (Blouw et al. Table 1). The 313× charges each device's
   whole idle power over the time it is on at 100 inferences per second, with no sleep or power gating. The CPU's
   idle is a workstation's (17.01 W), and the Loihi idle was "measured from boot" (their caveat). Never write
   "Loihi is N× more efficient" without the boundary in the same sentence. The same applies to "the spikes are 0.3 %
   of the bill" (an ODIN-like core alone, real time, 100 ms trial, leakage and clock at 1.3 MHz, no I/O or host).
3. **ODIN arithmetic conditions (ruling 3).** ODIN holds (3+1)-bit synapses, so the network as run at 8 bits does
   not fit on it. Either attach the energy figure to the 3-bit chip arm and its accuracy, or state that E_SOP is
   taken per operation regardless of weight width (an assumption of ours). Add 0.55 V, 24 °C, the core only, and
   time-reference leak events not costed. These conditions stand wherever the figure appears, the opening
   included.
4. **No cross-chip comparison of energy per synaptic operation.** ODIN's Table I values (77 fJ … 26.6 nJ, Loihi's
   pre-silicon bound, TrueNorth at 20 Hz) are never ranked, ratioed or put on one axis. Each appears with its
   definition (incremental or global, measured or pre-silicon, rate). Answer points 1 and 2 sit side by side: ODIN's
   measured 28 nm 8.97 nJ and the 45 nm model's 32 nJ are different technologies and boundaries. Say so there and
   never form their ratio.
5. **The table beats the chip at every width: plan the line.** The opening says the coincidence table at 2 bits
   beats the chip network "at any width", but L5 tests only 3 bits. Add **L5′**: at every B_w ∈ {8, 6, 5, 4, 3, 2},
   R2(B_w) − the best chip arm at that width (max of P3, P5, P6 where run) > 0, settled. Also print R2 at 2 bits
   against each chip width. The sentence in the opening, answer point 4, the closing table and Readiness then says
   exactly the widths where it is settled. Pilot: the table at .937–.9415 against the float SNN at .916 and .9085,
   so it is likely to hold, but it is not yet planned. The table gets less freedom than the chip arms (no clip
   search, no fine-tuning), which makes its win conservative: say so once.
6. **Symbols.** *J* as the chip model's state variable ("J = c·I_syn") clashes with N19's Fisher information, N11's
   J and the joule: rename it (for example **I_reg**, the current register) and write *c* in words (N14's
   criterion). The decay factor bare *D* (N4's diameter) → **D_dec** or "the decay fraction". Accepted as proposed:
   P_leak, P_idle, f_clk, E_SOP, E_tot,SOP, r_SOP, SOP, e_add, e_mul, e_mac, e_rd, r_in, k_fan, B_w, W_LSB, B_V,
   η_chip, WMAX (page: "the largest weight"), and the named arms and boundaries. Round 32's W_in, W_out, Δt_c, S_i[t],
   V_out and k_ψ are used as ruled.
7. **Refused source.** Before stage 2 reads Davies et al. 2018 or Indiveri et al. 2011, confirm that neither is the
   bot-checked document. If one is, delete it from §13 and the plan, and open no other copy. Its content then comes
   only from the sources already read.
8. **Mechanism wording.** §6's "the cause is state resolution in both directions" rests on P7 and P3 together. Keep
   it only if L2 and L7 both pass, and mark it "tested by P7" on the page. If either fails, it becomes "untested".

## Also checked and found in order
- Measured against measured: ODIN's 12.7 / 54 pJ come from the same chip and the same model, which is good. The
  "incremental against global" definitions are quoted.
- The rival is planned into the opening ("in brief"), answer point 4 and the closing table, and change 5 completes it.
  Off-chip training is planned as the on-chip reference.
- The refused document is named nowhere in the design or in the terms block.
- Drawings cover every named object: core, event trace, time step, analog vs digital neuron, boundaries, datapath,
  grid, learning loop, rounding. Labs answer one question each. Practice answers are not on the page (practice 1
  uses an invented chip).
- No claim about patients, devices' safety or clinical outcomes.
