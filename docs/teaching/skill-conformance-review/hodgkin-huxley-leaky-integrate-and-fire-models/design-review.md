# Design review (27 December 2026)

Row N10, `hodgkin-huxley-leaky-integrate-and-fire-models`. Neuro, round 22.
Read: research.md and pilots/ (hhlib.py; pilot1–6 outputs), the brief's wave-three table and rules (Hodgkin & Huxley 1952 unread; take the equations from a readable source), the visual rule, neuro-terms.md (rounds 1–21), the N11 and N12 designs and reviews, and the published membrane.jsx, signalling.jsx and neural-engineering-questions.jsx passages cited.
Checked by hand:
- the squid set shifted to rest −65 mV (E_Na 50, E_K −77, E_L −54.4 mV);
- α_m's 0/0 point at −40 mV and α_n's at −55 mV, with limits 1 and 0.1 ms⁻¹;
- T1 and the rheobase g_L(θ − E_L);
- T2's first-order shift g_c(V̄ − E_L);
- T3's divided slope I/(C_m(θ − V_reset) + b·τ_w);
- Sengupta's "11.2 times" against "efficiency 9 %" (1/11.2 = 8.9 %).

All agree.

**Verdict: REQUIRED CHANGES (5).** A strong design. It answers Membrane Biophysics' closing question directly and keeps the catalogue's order. Each simple rule is scored against the truth of two named models, the fitted integrator's leak is shown not to be a conductance, and every promise from published pages is met or declined openly. The changes concern conditions on the onset claims, the wording of two published comparisons, sourcing, and symbols shared with N11 and N12.

## Required

1. **Onset claims need their protocol and their limits.**
   - "The squid membrane has no knee: it starts firing with a jump to about 55 Hz at 6.5 µA/cm²": state the protocol (each current a step from rest, counted 200–3200 ms, crossing −20 mV, a 0.5 µA/cm² grid, 6.3 °C). This model is widely described as **bistable** over a current range, with repetitive firing and rest both stable. The onset then depends on how the current is applied. Run one check that sweeps the current down from a firing state, or ramps it slowly up, and print the range over which the two protocols differ. If you do not run it, write "the onset under steps from rest; the onset under other protocols was not measured".
   - The interneuron's knee (−59.97 mV at 0.160 µA/cm²) against its first firing current on the grid (0.2 µA/cm²): give the grid and the counting window (3 s, so rates below about 0.3 Hz cannot be seen) in the sentence.
   - L3 and L5 rest on one class I model. Every sentence about "a cell that starts from 0 Hz" says "in the one class I model we ran". No third model is required (open question 2).
2. **Published comparisons: print both numbers and the difference; do not write "in line with".**
   - Sengupta et al.: ours 13.5 against their 11.2 at 6.3 °C (ours 20 % higher), and 422 against 331 nC/cm² at 18 °C (27 % higher). Print both pairs with the difference, and "their stimulus protocol not yet located" until it is read. We do not tune to theirs (as planned).
   - Noise: "in line with Prescott & De Koninck" becomes "points the same way as Prescott & De Koninck's report, in a different model and with current noise where theirs was synaptic". No sentence says the two agree. Your open question 3 is answered by this wording: current noise is enough, with the difference stated.
3. **Sourcing before printing.**
   - Q₁₀ = 3: find a readable source, or print it as a [choice].
   - Wang & Buzsáki 1996: open it once. If it is served, check the parameters against the Brian 2 transcription. If it is refused (J Neurosci refused N16), write "[source: as transcribed in Brian 2's example]" and print no claim about the paper itself.
   - Neuronal Dynamics ch. 2.2 equations and fragments are [para]: re-read them before printing (as planned).
   - The dropped Table 2.1 set gets **one sentence on the page** (open question 4): "a third set, the book's cortical set, was dropped because our program did not reproduce the firing range the book gives". The numbers go in the provenance file (brief: a change made after seeing failures is said on the page).
4. **Symbols (round 22), several shared with other rows.**
   - The gate update's step is **dt**, not Δt (round 21): "x ← x_∞ + (x − x_∞)·e^(−dt/τ_x)".
   - **κ_T** clashes with N4's thermal conductivity κ. Write the temperature factor in words, "the gate-rate factor 3^((T − 6.3 °C)/10 °C)", with no symbol.
   - Adaptation: *w* is N5's (device side) and *b* is N16's exponent. Write the adaptation current **I_adapt** (µA/cm²), its jump **ΔI_adapt** and its time constant **τ_adapt**. Gerstner's AdEx may be shown as printed (w, b) in one quoted line, with one sentence saying they are the same quantities.
   - The integrator's refractory period is **t_ref**, the name the simulators and N11 use. N18's **t_dead** stays the dead time of a spike-train generator (data side). N10 changes t_dead to t_ref.
   - **m, h, n** as gate shares are accepted: they never appear alone, and N5's *m* and N6's *n* keep their meanings.
   - ḡ_Na, ḡ_K, x_∞, τ_x, α_x, β_x, V_reset, I_rh, V_knee and Q_Na are accepted. **g_0** is here the *slope* conductance at rest: say "slope" wherever it is defined, since N9's g_0 is a sum of chord conductances.
5. **Correct the sentence about N11.** Section 3.7 says "N11 uses this page's two models". It does not: N11 uses the Brette et al. 2007 benchmark integrator, the CUBA network and Nengo's LIF. Write "N11 builds simulations of an integrator and a network and checks them; its methods apply to the models here".

## Rulings on the author's open questions

1. **Order: integrator first, as designed.** The catalogue's sequence asks for it, and it continues Membrane Biophysics' equation. The ownership line names what the row owns, not the order. Section 6 returns to the integrator as a reduction.
2. A third class I model: not required, with the wording of change 1.
3. Current noise against conductance noise: enough, with change 2's wording.
4. The dropped set: one sentence on the page (change 3).
5. Short internodes: owned by the new topic *Action Potential Propagation and Myelinated Axon Conduction*. This page links to it once (instead of "links nowhere"), in "Where the description stops".
6. Symbols: change 4.
7. hhlib.py: any row that needs these two membranes copies it **unchanged**, with a test that its copy equals the owner's (the brief's shared-file rule). That includes the new conduction topic, which will use the squid set. N11 does not currently need it.

## Visual rule

Met. D2 (the integrator as a circuit with comparator, reset switch and timer, current directions marked), D3 (the membrane with Na, K and leak channels in three phases, arrow lengths from the simulation), D4 (gates on each channel, labelled "model gate, not a protein part", with open fractions at three moments) and D5 (the spike's phases with channel icons) draw the object before every plot.

## Also checked

- Every published-page promise is met or declined openly. N1's charge overlap gets numbers in two models, and N3's threshold and refractory period are shown to depend on stimulus and temperature.
- The "best shift / best division" forms read the truth and are labelled a limit, as is "try it". The rules are told only f₀ and g_c.
- The catalogue's review focus (voltage reference, current signs, rate-function singularities, solver convergence) each has a place and a check.
- No device, therapy or patient claim.
