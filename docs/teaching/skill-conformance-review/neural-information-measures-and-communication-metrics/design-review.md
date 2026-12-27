# Design review (27 December 2026)

Row 28, `neural-information-measures-and-communication-metrics`. Neuro, round 25 (wave four).
Read: neuroinfo/research.md and pilots/ (infolib.py, pilot1/1b, 2/2b, 3/3b outputs, chk3.py), the brief's "Ownership, wave four" and its carried rules, the "Draw everything" rule (neuro-brief.md; visuals-and-labs.md), and neuro-terms.md (rounds 1–24).
Checked by hand:
- **D1.** E[Ĥ] = H − (R̃ − 1)/(2n ln 2). With P(s) = 1/M and N = M·N_tr, E[MI_plug] − MI = −(R̃ − 1)/(2N ln 2) + Σ_s (R̃_s − 1)/(2N ln 2) = [Σ_s (R̃_s − 1) − (R̃ − 1)]/(2N ln 2). Correct. The pilot's correction removing about half the excess at 20 trials is consistent with undercounted bins.
- **D3.** Uniform priors, equal accuracy, errors spread evenly and no memory give H(S | Ŝ) = −p log₂ p − (1 − p) log₂[(1 − p)/(N_sym − 1)], so MI equals Wolpaw's formula. Concentrated errors lower H(S | Ŝ) at equal p, so the formula lies below the confusion table's MI. Correct.
- **D4.** A right selection moves progress +1, whatever was intended. A wrong one moves it −1: a wrong letter added, a correct letter deleted by a mistaken backspace, or a wrong letter added when a backspace was meant. The drift is 2p_acc − 1, and bits per minute are that × log₂(N_sym − 1) × 60/t_sel. The conditions are equal accuracy for letters and the backspace, and no floor at an empty text. It matches U = (2p − 1)b/c as printed by Thompson et al. Correct.
- **Practices 2 and 6.** 22.6 against 22.3 bits/min. A types 5.5 and B 6.6 letters/min, and B stops at p = 0.75. Neither answer appears in the body or the labs (k ≤ 2, N_sym 28).

**Verdict: REQUIRED CHANGES (7).** A clear and well-founded design. The finite-trial bias is measured with every standard repair against an exact value, and the relabelled subtraction's over-correction is derived. Timing claims face a control that needs no word entropy, and the blueprint's question gets a measured "yes". The interface stays wholly simulated. The changes concern one derivation's wording, the opening's numbers, the decoder comparison's scope, two unpiloted plan items, two drawings, symbols and the record.

## Required

1. **D2: state the over-correction exactly.** "Each row's occupied bins approach R̃" overstates it: with N_tr draws, a relabelled row occupies the *expected number of bins that N_tr draws from the marginal* fill. Write the argument as:
   - relabelled rows are draws from the marginal;
   - the marginal is at least as wide as any informative row, so its expected occupied count at N_tr draws is at least each row's;
   - at first order, the relabelled excess is therefore at least the real excess, with equality when every row equals the marginal (no information).

   The corrected value is then at most the exact value. Keep "first order" in the statement box.
2. **The opening's three numbers are hypothetical: say so.** "0.9 bits per trial", "an extra 0.6 bits in spike timing" and "a speller advertised at 28 bits per minute" read as real reports. The third is our own simulation's formula rate (pilot 28.6). Write "suppose a colleague reports…" for the first two. Write the third as "our simulated speller, scored by the usual formula, shows about 28 bits per minute" (final value). No sentence suggests a real device or person.

   At D4's formula and in the ledger, write "the same expression Thompson et al. (2014) print as Dal Seno et al.'s utility; we did not read Dal Seno et al.".
3. **The decoder comparison detects; it does not measure bits.** Its answer is "does adding timing improve a decoder of this family on held-out trials". Opening point 3 and section 6 say that it never showed a gain in the rate world, and found the timing world's gain from 20 trials per signal in 93 % of repeats (finals values). They also say that a null result does not show timing carries nothing (the bin model may be the wrong family), and that it gives no number of bits. If L9b shows the bin model "finding" timing under dead time, opening point 3 is restricted to independent bins (as planned).
4. **Run the two unpiloted items once before the finals** (open question 4): L9b (the dead-time world, with its exact extra by enumeration) and L13c (the correction-cost formula with k = 2). Use pilot seeds, as a program check, without tuning (round 23 rule). The page labels both "planned at design, run once on pilot seeds".
5. **"Draw everything": two ideas are explained only in words.**
   - **Before and after one count** (section 1, the first idea): eight equal bars (3 bits); the eight Poisson likelihoods at one observed count; the posterior bars after Bayes' rule, with the entropy left (bits) written on each panel. D3's circles summarise this; they do not draw it.
   - **The correction cost** (the lab's "extra selections per error" dial): D12 gains a second strip where each error costs k + 1 selections, showing progress per selection 1 − (k + 1)(1 − p), with k = 1 recovering 2p − 1.

   D1–D14 cover everything else the page names.
6. **Symbols (round 25).**
   - **M** is round 3's merged cells, so the number of stimuli is **N_S**, matching N_tr, N_sym, N_r and N_b.
   - **R̃_s** puts a tilde on the module's rate R. Write the occupied values of row s as **N_occ(s)**, and of the whole table **N_occ**.
   - **S**, **Ŝ**, **H(·)** (always with a capital random-variable argument, so it is not N7's H(f)), **MI(S; K)** in bits, **N_r**, **N_sym**, **p_acc**, **t_sel** and **n_rep** are accepted.
7. **Move the record.** Copy neuroinfo/research.md, the pilots and this review into `docs/teaching/skill-conformance-review/neural-information-measures-and-communication-metrics/` before building.

## Rulings on the author's open questions

1. Symbols: change 6.
2. **No published interface speed.** Keep the interface wholly simulated. Any literature figure for a speller is a measurement of people using a device, and the brief excludes such outcomes. Thompson et al.'s methodological recommendations (report time per selection both ways, chance level, confidence bounds; MI over the formula where possible) may be quoted, as planned.
3. **The Shannon–Fisher section: keep it, with a derivation and its caveat, or drop it.** If kept:
   - give the sketch: MI = H(S) − H(S | response), and H(S | response) ≈ the entropy of a Gaussian error of variance 1/J for an efficient, unbiased readout with many cells;
   - say that H(S) here is a *differential* entropy, whose value depends on the unit of S, while MI does not;
   - state that it says nothing for eight discrete signals;
   - attribute it to no unread paper (round 23);
   - link Population Coding for J, which keeps its meaning.
4. L9b and L13c: change 4.
5. *Spike Trains, Local Field Potentials & Neural Population Activity* as a catalogue prerequisite: **yes** (counts in a window, Poisson, binning). The edit is the coordinator's.

## Also checked

- Carried wave-four rules: the budget is timed on one seed first (20 processor minutes, ask at 16, cut written in advance). Results go into one merged JSON file. Every repair tunes only on its own data. The exact value is labelled a limit. Seed-half digit checks are planned. The pilot world change (d from 0.9 to 1.5 before any line was written) is recorded and must be said on the page.
- Borders: entropy and MI definitions, and the plug-in under independence, are the math lessons'. Here they are reminded and linked, and the size of the excess and the repairs are new. Population Coding's "shuffled trials" is kept apart from "the relabelled subtraction" by name. Spectra and decoding pipelines are linked forward.
- Sources: Strong et al. is the arXiv version, with conditions (one fly H1 cell, many hours). Magri et al.'s ratios carry their condition (simulated LFP power, binning). Panzeri et al. 2007 was refused and is named only as "not read by us". Wolpaw 1998 is named only, with the formula as Thompson et al. print it.
- Workload is named and left unmeasured, as the page says.
