# Design review (27 December 2026)

Row N9, `membrane-biophysics-ion-gradients-reversal-potentials-and-conductance`. Neuro, round 9.
Read: research.md and pilots/, neuro-brief.md, resume-rulings.md, neuro-terms.md, the published N1, N3 and N6 pages, and the designs of N7, N8, N13, N16 and N17.
Checked by hand: k_B·T_K/e = 26.73 mV at 37 °C; E_K −89.1 and E_Na +71.5 mV (37 °C), −84.2 and +67.6 (20 °C); 61.5 mV per decade; sphere 11.31 pF, 0.939 pC, 5.86 × 10⁶ ions, share 1.66 × 10⁻⁵, 2.32 µM; mammalian GHK −65.2 mV; squid GHK −66.5 mV (1 : 0.04 : 0.45, 20 °C); permeability shortcut −81.4 mV. All agree.

**Verdict: REQUIRED CHANGES (8).** This is a careful design. The catalogue's whole sequence is covered, the temperature and log-base traps are shown, and the ending leads into row 10. The changes concern borders with N7, honesty about the model arm, and a few unconditional sentences.

## Required

1. **Symbols (ruling for N7 and N9 together, round 8).** Every conductance is lower-case **g with a subscript**, never bare: g_K, g_Na, g_L, g_c, g_e. Totals become g_0 (everything but the opening) and g_tot. Capital G₀ and G_X are not used, so D4 and D5 change. Unit always written: mS/cm² per area or nS whole cell. The excitatory reversal potential is **E_e** in both rows.
2. **Arm 6 is "the smoothed pull".** The name "the driving-force rule" goes to N7, which comes first in reader order. Also say on the page what arm 6 is told: D5 needs g_0(t), which includes the excitatory conductance's time course. That comes from the generator, not from a recording without the opening. Either state that it reads the input's conductance (a limit-like ingredient), or give it only what a recording supplies (the voltage trajectory without the opening, plus τ_m) and score that version too.
3. **Present the smoothed pull's 97 to 99 % as what it is.** It is the lesson's model scored against its own linearisation, so agreement is largely by construction. It shows that the ideas add up; it is not evidence about cells. The page's measured content is the location of the boundary (mV against the mark and against rest) and how it moves with timing, strength and τ_m. Lead with those in the opening and the answer. Any share sentence (53–56 %, 84–88 %, 87–91 %) carries "on our grid of reversal potentials from −84 to −36 mV and onsets from −37.5 to +2.5 ms" **in the same sentence**. Those shares move with the grid's edges.
4. **N7 meets the pull rule first, for one synapse.** N7 section 7 (position 7) derives the steady state of one excitatory conductance and its over-prediction ΔV/(ΔE − ΔV). In section 6, say in one line that N7 met this as a failure of linearity, link it, and generalise (any E_c, any starting V₀, shunting). Do not repeat the over-prediction formula. Rest stays at −65 mV; N7 changes to it.
5. **Shunting, conditioned.** "Still halves the response to an input of the same size when its conductance equals the rest of the membrane's" holds for a **steady** input. A brief input's peak is divided by less (your own L5). Say "halves the steady response; a brief input's peak by less (L5's number)" in the opening and wherever the claim stands.
6. **Logs named every time.** The score is ln(needed peak with ÷ without). Write "natural log" at each printed effect, and give the factor beside it: "0.20 in log, about 22 %" becomes "ln ratio 0.20, a factor of 1.22". This is the catalogue's own review focus (logarithm bases).
7. **N1's "open line".** Section 2 says it "answers N1's open line ('more charge crosses than the capacitance alone demands')". I could not find that sentence on N1's published page. N1 defers "where the capacitance and the driving force come from" to this page. Quote N1's exact sentence and check that it is the same claim, or drop the "answers N1" framing. The resting leak point itself is correct and stays.
8. **Every value with its source status before printing.** Gerstner's concentrations and room-temperature values are [para]: re-read them in stage 2, as planned. Messier et al.: quote fragments only from the abstract record, name the species and preparation in the same sentence, and print no number from it. Hui et al.'s 37 → 12 mM: species "not stated in the part read", in the sentence itself. Where D1 rests on the Boltzmann ratio, explain it in one sentence for a reader whose prerequisites are N3 and N6 (the catalogue lists only those two; "Algebra, Functions, Exponentials & Logarithms" is a link, not a catalogue prerequisite), or put the derivation in Deeper and keep the balance argument in the body.

## Rulings on the author's open questions

1. Conductance symbol: change 1 (recorded in round 8, "Added by the design reviewer").
2. The rival name: change 2.
3. The canal lock is accepted. No taps and no temperatures, so it does not clash with reptile.jsx, and "basin" is never "pond". It is the module's third water world after N4's brook and N16's towing tank. The objects differ (chamber, culverts, basins against stream and stones, and hull and drag), so it stands. Never call the chamber a "tank".
4. Truth = the lesson's own model plus the GHK chloride control: enough, with change 3. Run the GHK control at **every** onset of the final grid, not only at 0 and −37.5 ms, and print the largest shift. Section 9 names the passive membrane (no voltage-gated current near the mark) as the largest unmodelled factor.
5. Chloride 120/7 mM as [choice]: accepted, because the experiment sweeps E_c. Never call −75.9 mV "the mammalian E_Cl"; write "on our chosen concentrations".
6. Messier et al. from the abstract only, for the qualitative soma/terminal contrast: accepted, with change 8.

## The ending into row 10

Approved. Holt & Koch's subtractive effect on firing needs a membrane that fires, and the page has opened every conductance by hand and drawn the mark. Asking "what opens sodium channels by itself at the mark, and how much of that does a leaky integrator with a drawn threshold keep?" is exactly row 10's subject. Optional: one sentence noting that D3 is already the subthreshold part of the leaky integrator, so the next lesson adds only what happens at and after the mark.

## Optional

- Practice 4: check that Lab B's grid cannot show −55 mV at −30 ms and 0 ms (you planned this).
- F3 (the voltage ruler at two temperatures) is the best single picture for the review focus. Keep it near the top.
