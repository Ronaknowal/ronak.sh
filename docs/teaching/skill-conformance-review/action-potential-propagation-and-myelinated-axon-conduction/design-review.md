# Design review (27 December 2026)

Topic `action-potential-propagation-and-myelinated-axon-conduction` (position 13). Neuro, round 24.
Read: research.md and pilots/ (axonsim.py; pilot1, 3, 4 outputs), neuro-brief.md including the widened "Draw everything" rule, skills/lesson-authoring/references/visuals-and-labs.md ("Draw everything the topic explains"), neuro-terms.md (rounds 1–23), the N10 and N12 designs and reviews, and glia-myelin.jsx (line 142 and section 2).
Checked by hand:
- **D1**: dividing by πD and rescaling x by √D leaves the bare-axon equation unchanged, so v ∝ √D exactly, under the stated conditions.
- **D3, the ceiling.** With nodes lumped, (c_s + C_n/L)V_t = V_xx/r_a − i_n/L. Multiplying by L gives (c_s·L + C_n)V_t = (L/r_a)V_xx − i_n, so v = √L·f(c_s·L/C_n) with f non-increasing in its argument (more capacitance for the same channels never speeds the spike). Hence d ln v/d ln L = ½ + d ln f/d ln L ≤ ½. The sheath's leak per length enters the same way (g_s·L) and only lowers the slope further. The argument holds in the **lumped (continuum) regime**, where the spike spans several nodes. At long spacing a fast node could approach the hop limit (slope up to 1), as the design says.
- **The 1,300 µm figure**: (329/L_c)^½ = ½ gives L_c = 1,316 µm. Correct as a conditional.
- **Practices 1 and 3**: 20 m/s and 30 µs; the ceiling ratio (1/3)^½ = 0.577, so a 60 % loss exceeds it. Both are consistent and absent from the body.

**Verdict: REQUIRED CHANGES (6).** A good answer to the published Glia lesson's question. The headline is a one-line bound with its assumptions, not a curve that one unmeasured number can reverse (round 5's rule), and Wu et al.'s case is held to a conditional because the control spacing is in a refused figure. The changes concern the scope of "this class of model", consistency with N10 and N12, the safety-factor item, and drawings the widened rule requires.

## Required

1. **Say exactly what "this class of model" is, or widen the test.** The fresh cells vary channel density, node load, temperature, axon diameter and sheath ratio, but every node has **squid kinetics**, and temperature scales all rates together. So the fresh-cell plan supports "identical nodes with squid-kinetics channels, a single cable with compact myelin and no periaxonal space". Either:
   - add one fresh cell with differently shaped node kinetics (for example a sodium-dominated node with the fast potassium removed, a [choice] said to be one, with no published mammalian parameters unless read), and print L1 on it; or
   - word the ceiling everywhere as "in fibres whose nodes have squid kinetics".

   The double-cable (periaxonal) variant is optional. If not run, it is named in "where the description stops" as untested (open question 1).
2. **Consistency with N10 and N12.**
   - **dt** (round 21): the plan's "Δt 0.01 to 0.0025 ms" becomes dt throughout the page and program labels.
   - **C_m at the node.** The fibre table uses C_m 0.9 µF/cm² per membrane (Arancibia-Cárcamo), while N10's hhlib.py is built around C_m 1 µF/cm² for the squid patch. Copy hhlib.py unchanged (equality test, as planned), set the node's C_m explicitly in axonsim.py, and say on the page which value the node and the sheath use.
   - The single-node unit test (rest −65.000 mV) compares against N10's patch at N10's C_m, and the node at the page's.
   - The temperature factor is written in words (N10's ruling). Q₁₀ = 3 carries the same status N10 gives it: sourced or [choice].
3. **Sources to settle before printing.**
   - Arancibia-Cárcamo Table 1 (g_Na 3000 mS/cm², 0.9 µF/cm², 70 Ω·cm, 15.6 nm, 37 °C) is read **from the page image** before any figure is printed. Until then it is [para].
   - R_cyt 35.4 Ω·cm for the bare axon: read NEURON's documentation for its default and what it is said to represent, or print it as a [choice].
   - Brill et al. 1977's θ is their symbol for conduction velocity. Quote it with that gloss so the reader does not confuse it with the module's θ (the mark).
4. **The catalogue's "safety-factor definition" needs a definition from a source and one computed number.** Measuring the channel margin and the length at block is a good engineering reading, but the catalogue asks for the definition. Either:
   - quote a published definition of the safety factor (charge available at the next node over charge needed to fire it, or the form a read source uses) with its formula and source, and compute it for the default fibre at the six spacings of E4, beside the margin; or
   - if no source defining it is read, say so, give the ratio as "one common form, source not read by us", and print the margin as the page's measure.

   Either way, F12 draws the definition used (open question 5).
5. **"Draw everything": two processes are explained only in words or plots.**
   - **The lumping step of the ceiling (D3):** discrete nodes at spacing L redrawn as capacitance and channels per millimetre, the sheath's c_s bar against the nodes' C_n/L bar, at 329 and 658 µm, with the "×L" rescaling written on the drawing. F9 can grow into it, but the step itself must be visible.
   - **Why warming first speeds and then blocks:** a drawing of the gates' faster opening and closing shortening the spike, until the spike is over before the next patch has charged to threshold. F14 is a plot (speed against °C); the mechanism needs its own drawing before it.

   Every other object named on the page has a drawing (F1–F13, F15). Keep F15 (measuring a speed) in section 3, where speed is first measured.
6. **Wu et al.'s case stays conditional, with both genotypes and no guess.** The page prints:
   - the ratio v(329)/v(L_c) as a function of the controls' unknown spacing, with the 1,316 µm line;
   - "the controls' spacing at 3 weeks is shown only in a figure we could not open";
   - the second genotype (302.7 µm, 12.6 m/s, "p = not significant") beside it, with its demyelination noted as the paper reports it.

   Where the ceiling cannot reach the reported loss, the page says "something besides spacing differed" and names no cause (as planned). Never write that the model "explains" Wu's result.

## Rulings on the author's open questions

1. The fresh-cell test: change 1. Without a different-kinetics cell, the wording is restricted.
2. The conditional 1,300 µm statement is acceptable. **Reading the bar from another served copy is not allowed**: a refused figure stays unread by any route.
3. **20 °C as the headline, 37 °C as a row: accepted.** Every speed states its temperature, and the page says once that squid kinetics stand in for mammalian nodes, which fail at 37 °C with low channel densities in this model.
4. The temperature factor: words (N10's ruling).
5. The safety factor: change 4.

## Also checked

- √D for the bare axon is labelled a check ("a property of the equations"), as it should be. W1's exponent band (0.85–1.15) is a check against two quoted model statements.
- L3 (the fixed-time-per-hop rival fails: 8.5 → 133 µs) and "spacing hardly matters" are scored and named unsoftened. The bare-node model (N4's switch) is a named rival.
- Demyelination: Koles & Rasminsky's 2.7 % is a model abstract ([source: model]) printed beside ours, never as agreement. Waxman & Brill's claim is tested with no direction fixed, and their clinical sentences are unused.
- Borders: N10 owns the membrane, N12 the cable and the charging time, N4 the hop words, N15 regrown fibres (one link), row 506 stimulation. Agreed.
- No patient, disease-course or device claim.
