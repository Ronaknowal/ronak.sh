# Design review (27 December 2026)

Row N12, `cable-theory-and-multicompartment-neuron-models`. Neuro, round 18.
Read: research.md and pilots/ (cablesim.py, pilot1–5 outputs), the brief's wave-three table and rules, neuro-terms.md (rounds 1–17), and the published glia-myelin.jsx (lines 118, 142, 298, 392), membrane.jsx, systems.jsx and signalling.jsx as cited.
Checked by hand:
- λ_m = √(D/(4R_cyt g_L)) = 1.225 mm for 2 µm, 100 Ω·cm, 30 kΩ·cm²;
- τ_m = 27.0 ms;
- sealed end 1/cosh(0.98) = 0.658 against e^(−0.98) = 0.375;
- the area theorem D4: G∫V dt = Q for a linear passive cell with current input, at rest before and after;
- the √D scaling and the (L/D_a)² charging argument in D5.

All agree.

**Verdict: REQUIRED CHANGES (5).** A well-built page. The area theorem is the right centre, every simple rival is named, the compartment section separates placement error from discretization error, and the NEURON route is marked "not run by us". The changes concern one promise that no row can keep, one arm that answers "could the person know this?", how noise is reported, and source wording.

## Required

1. **The short-internode promise: the slowing has no owner, and the published sentence changes.** Cable theory gives the charging time of one wrapped stretch; this page derives it (D5, Deeper). The slowing at short spacing needs active nodes coupled by a cable, with node loading. N4's own model showed that either direction follows from a number we do not have (round 5). N10 owns how one membrane fires, not a myelinated-fibre model. So neither N10 nor N12 owns it.

   N12's page says so in one sentence, without "is answered elsewhere". The coordinator edits glia-myelin.jsx, line 142, last sentence:

   - from: `Why short internodes conduct slowly belongs to <a href={cable}>Cable Theory and Multicompartment Neuron Models</a> and to <a href={gates}>Hodgkin-Huxley & Leaky Integrate-and-Fire Models</a>.`
   - to: `<a href={cable}>Cable Theory and Multicompartment Neuron Models</a> derives how long one wrapped stretch takes to charge; why short internodes conduct slowly is not settled by that, and no lesson of this module models it yet.`

   Lines 118 and 392 already promise only the charging time and stay. If the module wants the slowing answered, it would need a myelinated-fibre row (nodes with Hodgkin–Huxley channels on a cable). That is the coordinator's call (recorded in round 18).
2. **Add the shape lookup built on the wrong cell** (open question 4: yes). The lookup's table comes from a model of the very cell being questioned, so its 2 % is a best case. Add the arm "shape lookup, S10's table used on S27", and "S27's table used on T27" for the second exam. Print it beside the right-cell lookup and the area arm in every E3 table, the answer and the closing table.

   Fix a success line now: "the wrong-cell lookup is reported against the area arm at each noise level, no direction fixed". The page says in words that the right-cell lookup needs a model of the cell (as planned).
3. **Noise in fixed mV, results also by signal-to-noise** (open question 3). A recording has a fixed noise in mV, so keep the levels in mV (0.02 and 0.05 mV OU). Because the charge range is a [choice] (somatic peaks 0.05–1 mV), also print every E3 score in three bins of somatic peak ÷ noise r.m.s. (for example < 4, 4–20, > 20). The reader then sees where the area and the shape stop working whatever range was chosen. Name the charge range as a [choice] in the sentence that gives the noise result.
4. **Source wording.**
   - Williams & Stuart's ">40-fold": quote the exact fragment with its referent (attenuation of which amplitude, between which places), not "somatic amplitude for distal inputs" unless the abstract says that. Species stays "in the index terms".
   - Gerstner's dendrite numbers and "λ ≈ 1.2 mm" are [para]: re-read before printing (as planned).
   - "The check NEURON's maintainers advise" rests on a search summary: re-open the forum answer and quote it, or write "a common check" with no attribution.
   - The NEURON code names the documentation version it follows (9.0.x, as read) and is marked "not run by us" at the code itself. Keep `Ra` explained once as the cytoplasm's resistivity (our R_cyt), not a resistance per length.
   - Abstract-only claims (Williams & Stuart, Magee & Cook, Mainen et al., Golding et al., Stuart & Spruston) stay worded as "reports" or "the abstract states", with preparation and species as given. Mainen et al. and Golding's ">100-fold" are model results: [source: model].
5. **Fold section 4 into section 3** (open question 5: yes). The input-speed rule is a named rival with one number (0.014 against 0.26 at 1000 µm). It stands in F4 and in section 3's comparison, and in the closing table.

## Rulings on the author's open questions

1. The short internodes: change 1, including the exact edit for the coordinator.
2. Symbols (round 18):
   - **λ_m** (length constant) and **λ_f** (its value at frequency f) are allowed **subscripted only**. Bare λ stays N3's threshold multiple (same logic as g_X).
   - **x_d** is accepted: x is local to each page (round 14).
   - **R_cyt** is the cytoplasm's resistivity (Ω·cm), NEURON's `Ra`. **R_a** stays round 5's axial resistance per length.
   - R_tr, N_c, X, L_d and ΔV (voltage above rest at a point; same sense as N7's) are accepted.
3. Noise: change 3.
4. Wrong-cell lookup: change 2.
5. Fold: change 5.
6. Leak values: keep Gerstner ch. 3.2's dendrite (30 kΩ·cm², τ_m 27 ms) and S10 (τ_m 10 ms), and say once that the Hodgkin–Huxley table's leak (0.3 mS/cm², squid axon) is ten times larger and serves another purpose. Link N10. When N10's design arrives I will check C_m (0.9 here against the HH table's 1 µF/cm²), E_L and the sign convention against this page and flag any mismatch. No shared program is needed.

## Also checked

- The corrected inverse pilot (3b, with scales and windows tuned on past cases) is the fair one. The first version (no tuned scale) is kept in pilots/ and is not quoted, as planned.
- L1 is labelled a check of the program ("the ideas add up"), which is right. The area claim uses the exact steady solve, with the windowed value beside it.
- Fresh places and fresh τ_e in E3's test set: good. This is where the shape lookup can fail on Rall's point, and the page prints it if it does.
- No patient, device or stimulation claim.

## Optional

- F5 (the space-time heatmap above the two traces) is the catalogue's visual. Keep it first in section 3.
- Practice 5 (bounding the charge from an area with two transfer resistances) is a good transfer item. Check that Lab A has no readout that gives 3.0 mV·ms ÷ R_tr directly.

## Addendum (27 December 2026, round 19): visual rule and the new conduction topic

**Visual rule (new owner rule): met by design.** F2 (the neuron with its ladder, one rung's three currents labelled, numbers per µm) and F7 (the tree with the 3/2 sums) draw the object before the plots. One detail for F2: arrows for where the current goes (in at the synapse, along the core, out through the membrane on the way), with the direction of decay marked against λ_m. F5's heatmap comes after F2 and F3.

**Item 1 of this review, updated:** the module now has *Action Potential Propagation and Myelinated Axon Conduction* after this topic, and that topic owns why short internodes conduct slowly. N12's page links to it for the slowing instead of saying "no lesson models it yet". The coordinator's glia-myelin.jsx edit should point to that topic for the slowing and to Cable Theory for the charging time.

## Addendum (27 December 2026, round 21): the step's symbol

Round 21 makes **dt** the simulation step module-wide (Δt is the window or bin width, round 17). N12's research.md writes the time step as Δt (for example "Crank–Nicolson at Δt 0.025 ms"). Change every time-step use to dt on the page and in the programs' printed labels.

## Alignment check with N10 (27 December 2026, round 22)

N10's design is now in. Checked against this page:
- **C_m:** N10 uses 1 µF/cm², from both its sources (the squid set and the Wang–Buzsáki interneuron). N12 keeps 0.9 µF/cm² (Gentet et al. via N1, with Gerstner's dendrite). Each page says once which value it uses and why. No change of number.
- **E_L and rest:** N10's squid set rests at −65 mV with a leak reversal of −54.4 mV. The interneuron's E_L is −65. N12's passive E_L of −65 mV (leak = rest) is consistent with both.
- **Sign convention:** outward positive, V inside minus outside, in both. Aligned.
- **The leak sentence (round 18, ruling 6):** N10 dropped Neuronal Dynamics' Table 2.1 cortical set but keeps the squid set, whose leak is 0.3 mS/cm². N12's sentence stands, worded "the squid axon set's leak (0.3 mS/cm²) is ten times larger and serves another purpose", with a link to N10.
- **Symbols:** N10 now writes the step as dt and the refractory period as t_ref (round 22). N12's dt change (round 21) completes the match.

No further change is needed on N12 from N10.
