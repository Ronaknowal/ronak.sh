# Design review (27 December 2026)

Row N21, `dimensionality-reduction-manifold-analysis-for-neural-data`. Neuro, round 23.
Read: research.md and pilots/ (field.py, rules.py, pilot1–4 outputs), the brief's wave-three table and the visual rule, neuro-terms.md (rounds 1–22), and the N18, N19 and N20 designs and reviews.
Checked by hand:
- The Bessel spectrum (6.4). With variance I_n(ν)² per axis of each pair and Σ_{n≥1} I_n² = (I_0(2ν) − I_0(ν)²)/2, the first pair keeps .944 at ν = 1 (2·0.3195/0.6766) and .635 at ν = 4 (190.5/299.8). The 80 % count is 2 at ν = 1, and 4 at ν = 4 (.635, .773, .910 at 2, 3, 4 axes).
- PR at ν = 1: 0.4581/0.2049 = 2.24.
- 6.1 (held-out input error non-increasing in q), 6.5 (pressure adds one axis along the mean pattern) and 6.8 (the cross-repeat covariance removes independent noise).

All agree.

**Verdict: REQUIRED CHANGES (5).** A well-founded design. The topic note's trap (held-out input error never turns up) is solved by three honest targets. The exact ring spectrum makes "one angle, many straight axes" a theorem, and the smoothing rival is given its own row and wins where it wins. The changes concern one identity the page should state, a border with N20, one attribution, one unpiloted arm, and symbols.

## Required

1. **The flat picture and the vector sum are the same readout on an even ring: say so, and give the Isomap result its conditions.** On an even ring with equal gauges and no pressure, PC1 and PC2 are the first Fourier pair (6.4), and the angle of (PC1, PC2) is N19's vector sum (N19, 6.3). So "a flat picture breaks the angle" is, there, the vector sum's own weakness at a narrow jet: the first pair keeps only .312 of the variance at ν = 16. With random gauge directions, unequal sizes and pressure, the two separate.
   - State the identity in section 6, and print the vector sum beside PC1–PC2 at every setting (it is already an arm).
   - Isomap's 6.5° and 6.9° are on smoothed counts with 10 neighbours, fitted on 2,000 points, in this world. Write those conditions in the sentence. Run Isomap also at 5 and 20 neighbours and print all three, so that a rival with one setting is not compared with one picked setting.
2. **The slid-in-time null belongs to N20's family: link it, do not re-teach it.** N20's section 6 (the shift test and session permutation for slow signals) owns nonsense correlations between drifting series. N21's slid null is the same idea applied to a population's spectrum and held-out gain. In section 9, write "the shift test of *Internally Generated States…*, applied to every gauge at once", link it, and keep N21's own contribution: the spectrum, the held-out gain, and the reversal fallback if the wrap-around jump inflates the null. Call the shuffle line "a time-respecting variant of parallel analysis" (it slides each series rather than permuting it).
3. **The participation ratio rests on no unread source.** 6.2 cites Gao et al. 2017 "[para] for the statement". Define PR on the page yourselves (it is a formula with checkable identities) and do not attribute it to a source read only as a summary. Gao et al. may appear in further reading as "not read by us", or not at all. The same holds for Elsayed & Cunningham 2017: nothing printed, as planned.
4. **Pilot "shrink each axis" once before the finals** (open question 5). The arm is planned but has never run. Run it on pilot seeds 1–10 in the base world only, to catch a fault in the noise floor (σ_noise² = mean count on raw, 1/4 on square root): no tuning, and its formula stays as written. Its finals rows are labelled "planned at design, run once on pilot seeds for a program check".
5. **Symbols (round 23).**
   - Bare *q* is N5's and q_{i,j} is N20's coupling, so the kept count is **q_kept** in symbols and "the kept count" in words.
   - *d* is N2's distance, so the two-nearest-neighbour estimate is **d̂_int**.
   - **U** (the unexplained share) is accepted, always with "of the training mean's error, against the true rate". Capital *U* is free, and N5's *u* is lower case.
   - **σ_j²**, **PR**, **N_b** and **σ_pres** are accepted. The modified Bessel function **I_n** is named in words at first use and never sits next to a current *I*.

## Rulings on the author's open questions

1. **The rain gun stays.** The page needs a time series with speed changes and a reversal, which N19's lantern cannot give. One sentence links N19's ring and says what is shared (a ring of sensors, a tuning bump, the vector sum) and what is new (the whole cloud over time). The world is entered and checked.
2. **Stringer et al. 2019** may be named in further reading **only as "not read by us (the publisher and the archive refused)"**, with nothing attributed to it. 6.8 stands as our own derivation (as planned).
3. ***PCA & Dimensionality Reduction* as a catalogue prerequisite: yes.** The edit to neural-expansion.js is the coordinator's.
4. **Budget 55 processor minutes, ask at 44: accepted** with the cut written in advance (raw counts at 10 runs per world if A would pass 40). Time one A world first, as planned. Isomap on 2,000 points keeps the job under small.sh's 400 MB line. Measure the first run's peak memory before queueing the rest (brief).
5. Shrink each axis: change 4.
6. Symbols: change 5.

## Also checked

- The claim that the 80 % rule can do worse than the training mean is supported (pilot U 4.2 and 3.8 at peak 0.5, raw counts). The condition belongs in the sentence: dim gauges, raw counts, scored against the true rate. 6.3 explains it beforehand (Poisson adds about the mean count to every axis).
- Held-out gauges are scored by squared error on square-root counts, not the benchmark's Poisson likelihood. The page says so (as planned).
- The intrinsic-count estimate on raw counts (16 to 20) is said to measure noise, with Facco et al.'s condition (even density, no noise). The formula is derived on the page.
- The reversal test is a demonstration built into the world ("by construction"), printed as such.
- Borders: N18's matrix (rows = bins) is taken over. N19's tuning, ν, G and vector sum are linked. N20's peer reading is linked as the many-column form of held-out gauges. Row 23's dynamics are forward-linked only. Agreed.
- Visual rule: met. D1 goes from tissue to matrix, D3 shows three neurons as three axes with the loop, D4 the projection, D5 the three counts, D7 the slid null and D8 held-out gauges, each before its plot.
