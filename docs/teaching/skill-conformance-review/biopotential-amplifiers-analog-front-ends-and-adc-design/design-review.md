# Design review (27 December 2026): Neuro, round 37 (second design reviewer)

Design: `research.md` and `pilots/` in this folder. Scratch: `scratchpad/n38/`.
I read the design in full, the pilot programs' chain and reset code, neuro-terms.md (N6, N8, rounds 6 and 11, the
row-36 and row-38 blocks), and row 36's design (ruled in round 36 alongside this one). I checked on the page
images in the scratchpad: Intan RHD2000 p. 7, all of it, and INA128 p. 6. I recomputed the exact figures of §1 and
§5: input-referred noise and the 58.8 gain, the bits rule (9.60, 13.92, 14.92), the recovery times (2.46 s, 0.246 s,
24.6 ms), crosstalk (7.83 τ, 2.54 µV, 53.9 dB, 6.2 τ). All are correct.

**Verdict: REQUIRED CHANGES (8).** A well-built design with honest rivals: "turn the gain down" and "convert the
offset" are given their best form. The changes concern one assumed arm that the datasheet itself contradicts, the
offset ownership, an untested cause, an unsourced sentence in the question, and source hygiene.

## Rulings on the open questions
1. **Gain symbol: G₁, G₂, G_D, G_CM, always subscripted** (bare G stays N19's). The datasheet's A_D is quoted once
   as its name. Subscripted families are the module's practice (p_hit, w_ab).
2. **Bias current × DC resistance** (joint with round 36): **row 38 owns bias current as an amplifier property and
   every offset budget**: offset against the input range and ±0.4 V, AC against DC coupling, the choice of input type.
   It links to row 36 for R_dc and for the rule that the lowest-frequency |Z| is only a lower bound on it. Row 36
   keeps one sentence and a link. See change 2.
3. **Unsourced jump sizes:** acceptable as a [choice] world if the page leads with blind time per jump (world-free),
   reports hits as one world's consequence, and varies the [choice]s. See change 3.
4. **Reset on clipping:** a fair stand-in only if it is named for what it computes and called the best case of a
   reset (it detects clipping at the first sample with no delay). See change 4.
5. **The assumed CMOS arm: drop its white-noise spectrum.** See change 5.
6. **Physical Units prerequisite:** recommend that the coordinator add *Physical Units and Circuit Foundations for
   Neural Engineering* to this row's prerequisites. The share, the floor, the unequal pair and N6's electrode model are
   used in every section, and transitivity through row 36 does not hold for a reader who skips row 36's DC
   material.

Budget: 10 processor minutes (ask at 8) is adequate. From the pilot's 0.23 s per chain, the about 36 arms × 10 worlds
come to about 1.5–3 minutes. Time one world first, as planned.

## Required changes
1. **Opening question (§1).** "The offset jumps by tens of millivolts when the electrode moves" stands as fact with
   no source. The sources read give standing offsets (Zhou et al. "up to 100 mV"; Intan ±0.4 V allowable), not
   jumps. Mark the jumps as an invented [choice] in the question, or find a source for them.
2. **Offset budget (ruling 2).** Add to section 5's table and to Lab C one line per input type × electrode: the
   offset I_b × R_dc, using row 36's DC resistance as a stated range whose lower end is the lowest-frequency
   reading. For the INA128, ±2 nA typical (SHE die) through at least 1.2 MΩ is at least 2.4 mV, and through a DC path
   of a gigaohm it is volts. That decides the input type on a microwire before its current noise does, and the page
   must not let the noise table alone suggest the INA128 is usable there. Print Intan's bias bound with its condition:
   < 20 pA only for inputs within ±0.2 V; 500 pA to ±0.3 V; 20 nA to ±0.4 V; typical or guaranteed not stated (p. 7,
   page image). The offset world reaches V₀ + 75 mV = 175 mV, close to that edge: say so.
3. **Jump world (ruling 3).** Besides the rate (1, 4, 10 per 10 s, already planned), run AC 0.1 Hz and 1 Hz with
   all jumps at a fixed 10 mV and a fixed 50 mV, with and without the reset (cheap: four chains per world), so that
   L1's dependence on sizes is printed, not only asserted. The page says that no source read gives jump sizes or
   rates.
4. **The reset (ruling 4).** Name the arm "reset on the first clipped sample (our trigger; the datasheet leaves the
   trigger to the user)" and call it the best case of a reset everywhere it is compared: in the opening, answer
   and closing table. Optional, and recommended: one arm whose trigger comes 10 ms after the first clipped sample, to
   show what a human or slower logic costs.
5. **CMOS arm (ruling 5).** The 24 nV/√Hz white density is contradicted by the Intan sheet's own comment that its
   2.4 µV r.m.s. "varies slightly (< 15%) with amplifier bandwidth". A white density would change by √ of the
   bandwidth ratio. Remove the assumed spectrum. Keep the two real datasheets. For an Intan-like input, keep only
   "2.4 µV r.m.s. as printed, band and spectrum unstated", plus the shot-noise current bound √(2 q_e I_b), labelled
   an assumption (shot-like leakage) and valid only within ±0.2 V.
6. **Input impedance per amplifier.** The pilot's current-noise integral uses N6's Intan input (12 pF) for all three
   amplifiers. Use each sheet's own input impedance, or state the common 12 pF as a [choice] beside the table: on
   1.2–5 MΩ electrodes in 300–5000 Hz the parallel capacitance changes |Z_e ∥ Z_in| materially.
7. **The 300 Hz loss.** L9 separates "jumps" from "filter", but it does not test the named cause (the first-order
   high-pass reshaping the trough). Ship a deterministic check: N3's template at each width (0.330, 0.565 and 0.848
   ms trough-to-peak) through the 300 Hz first-order high-pass and then the detector band, giving the trough
   amplitude against the reference chain. If the amplitude loss predicts the hit loss at the shared threshold, the
   cause may be named. Otherwise it stays "untested". Also print the 300 Hz arm at its own threshold, and the loss
   by cell width (a filter cause predicts larger losses for broad cells). The seed spread (−.070 to −.149) suggests
   part of it may be the jumps; L9 settles that.
8. **Sources.** (a) The source log names the refused 2003 paper by authors and journal. Module practice since
   round 32, followed by rows 31, 34 and 36, is that a refused document is not named even in the log. Replace it
   with "one journal paper (2003): an archive copy answered 403; named nowhere; no other copy opened". (b) Check that
   §4.6's "nonlinear pseudo-resistors" and D7's gain C_in/C_f are sourced to Chen et al. 2022 (they appear there),
   not to anything that paper cites. (c) Datasheet conditions with page: the INA128 values are the SHE die origin (the
   FRE origin prints 7 / 6.9 / 6.9 nV/√Hz and 0.17 pA/√Hz at 1 kHz); say so where they are used. Intan pp. 22 and 24
   now have page images in the scratchpad: re-check the two quotations on them and mark the ledger "page image".

## Also checked and found in order
- Datasheet figures are quoted with conditions and pages: CMRR 82 dB typical (50/60 Hz and 1 kHz), crosstalk −68 dB
  typical between adjacent amplifiers, cause unstated, 2.4 µV typical with conditions blank, f_MUX 1.05 MHz.
- No claim about patients or device safety. NEF is not attributed to Intan (correct: the band is unstated).
- Borders with N7, N8, the noise-and-referencing row and row 36 are clean once change 2 is made.
- Rivals are named in opening, answer, closing table and Readiness. "Turn the gain down" has a list (±20, ±50,
  ±100 mV), so its best value is not at an edge.
