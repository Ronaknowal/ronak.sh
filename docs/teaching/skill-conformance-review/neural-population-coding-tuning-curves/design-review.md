# Design review (27 December 2026)

Row N19, `neural-population-coding-tuning-curves`. Neuro, round 17.
Read: research.md and pilots/ (ring.py, pilot1.out, pilot2.out), the brief's "Ownership, wave three", resume-rulings.md, neuro-terms.md (rounds 1–16), and the published N3, N13 and N14 pages as linked.
Checked by hand:
- 6.3 (for a von Mises tuning curve with no baseline, the template match is exactly the angle of Σ K_i e^{iξ_i});
- 6.6(b) (d′ = Δ√J by the first-order argument);
- 6.7 (Sherman–Morrison: 1/J = 1/J₀ + σ²; √(2.63² + 3²) = 3.99 against 3.98 measured);
- 6.8 (180/√3 = 103.9°);
- the 1/√N ratio in E1 (16.2 → 3.7 over 16 times the meters, about one quarter).

All agree.

**Verdict: REQUIRED CHANGES (5).** A strong design. The sway/mist contrast, and shuffling hiding the limit, give the right picture of noise correlations, and each claim has a derivation and a success line. The changes add one missing condition to the vector-sum tie, tie the review-focus sentence to the page's own evidence, and replace a preprint figure.

## Required

1. **The tie needs identical cells: add one heterogeneous population.** Every simulated meter has the same R_0, R_max and ν. 6.3's identity, and the tie in answer point 1 and L2, also need equal peak rates: with unequal gains the vector sum weights loud cells more and drifts, while the likelihood readout (told each cell's curve) does not. Real populations have unequal gains, and the engineer's advice "a vector sum only for an even, broadly tuned set" would then be incomplete.

   Add one cell to E1 and E2: R_max lognormal across meters (SD of its log 0.5 [choice]), even ring, N = 32 and 128. Arms:
   - the vector sum;
   - **the vector sum on counts divided by each cell's own peak** (its simplest repair);
   - the likelihood readout;
   - the fitted line.

   Add a success line now, for example "the plain vector sum's RMS is at least 1.2 × the likelihood readout's at N = 128"; print it as failed if it fails. The tie sentence, wherever it stands, then reads: "on an even ring of cells with the same tuning shape and peak rate, under independent noise".
2. **State every condition of the tie and of 1/√N in the same sentence.**
   - Answer point 1: "while the noise in each is independent" also needs "a fixed window and a fixed set of tuning curves".
   - "Within 2 % of the Fisher-information bound" needs "for the likelihood readout, at these counts (window 0.25 s)", because section 7 shows the bound failing at 0.05 s with narrow tuning.
   - 1/√J is stated as the bound for an **unbiased** readout, met only as counts grow (6.6a). Say this in the body at first use (section 6), not only in the derivation.
   - L2 includes N = 4, where the baseline and the finite ring matter. Keep it, and print the sentence as "from 8 meters" if it fails there (as you planned).
3. **Tie the review-focus sentence to the page's own evidence.** "A decoder's accuracy describes the analyst's readout, not the brain's" is supported by:
   - the page's own results: the same counts give 52.8° with the vector sum and 7.6° with the likelihood readout (E2), and 16.1° against 8.9° depending on whether the readout models the shared gain (E5). Accuracy is therefore a property of the counts *and* the readout together;
   - Azeredo da Silveira & Rieke's statement that Fisher information gives "only a lower bound on the coding resolution, which may or may not be tight".

   Write section 10 from these two, plus the logical point: decoding shows what is *available* in the recorded counts under the analyst's model (at least the accuracy achieved). It does not show which cells, which readout, or what accuracy the animal uses. Keep "never read a decoder's accuracy as how well the animal knows the stimulus", and do not add any claim about what the brain does read.
4. **Kafashan et al.: read the published version, or keep the preprint clearly labelled.** The preprint was published (Kafashan et al. 2021, *Nature Communications* 12:473, open access). Try the published article once.
   - If it is served, take the quoted sentences and any figure from it, tied to its session on the page image (open question 3), and cite it.
   - If it is not served, keep "a preprint reports" in the sentence and print only the words "tens of thousands of neurons are required to encode 95% of the information". Do not print 4651 rad⁻² or 48,000 unless the page image ties them to a named session.

   The animal, the layer, the 10 % contrast and the imaging method stand beside it either way.
5. **Check against N18 before building** (open question 1). N18's design has not arrived. When it does, I will compare it with section 11 and flag any mismatch: the symbol for a count (you follow N18), R, the Fano factor, and how N18 treats over-dispersion. Do not build sections 1 and 2 until that check is recorded.

## Rulings on the author's open questions

1. N18: change 5.
2. Symbols (round 17):
   - **"the sway limit"** is accepted, and "floor" is never used.
   - Unevenness is written in words with its number (*u* stays N5's).
   - **J is the module-wide symbol for Fisher information**, always with its unit (here rad⁻²). Row 26 and the decoding rows inherit it.
   - **ν** for tuning concentration is accepted, with the half-width in degrees beside it.
   - **G** for the shared gain is accepted (capital G is free, since conductances are g_X).
   - ξ, ξ_i, ξ̂, R_i, R_0, R_max, Δt, N, σ_mist and σ_sway are accepted.
   - K_i only if N18 has no other symbol for a count.
3. Kafashan's figures: change 4.
4. No real dataset: accepted (downloads are not allowed). The quoted mouse V1 result is the real case, as planned.

## Borders

- **N20 (parallel):** N19 owns noise correlations and a decoder that models a shared gain (mist, E5). N20 owns where shared signals come from (arousal, attention, movement) and regressing out measured behaviour. N19's forward link names arousal only as an example of a shared gain and claims nothing about it.
- **Row 26:** J is local and linear (Azeredo da Silveira & Rieke's word); mutual information is row 26's. Agreed as designed.
- **N14 (published):** d′ is linked, not re-taught; d′ = Δ√J is new here. Agreed.
- **MLE and IRT lessons:** Fisher information as curvature is linked. The tuning-curve form, the flank peak and summing over cells are new. Agreed.

## Optional

- Butts & Goldman: keep the sentence only if re-read, as planned. The flank peak stands on 6.5 alone.
- Drawing 7 (the three clouds) is the best single picture of the lesson. Put the 5° turn arrow in all three panels at the same length.

## Addendum (27 December 2026, round 19): N18 cross-check and the visual rule

**N18 cross-check (round 17, change 5): done.** N18 teaches every assumption of N19's section 11: a count K in a window Δt, R in Hz, Poisson variance = mean, FF(Δt), and over-dispersion through bursts and a trial gain. N18 adopted K and Δt. Two small items for N19:
- (a) Write Δt's unit at every use and on every axis: N19 uses s, N18 uses ms.
- (b) At mist, add one sentence: "a trial gain shared by every cell; *Spike Trains…* showed what one cell's trial gain does to its Fano factor", with the link.

Sections 1 and 2 may be built once (b) is in.

**Visual rule: met by the new "Explanatory diagrams" D1–D10.**
- D1 draws the reaching experiment, with the window as a bracket and no cell counts from the unread 1982 paper.
- D2 builds the tuning curve from trials.
- D5 shows what each readout uses.
- D6 includes the unequal-peak panel asked for in change 1.
- D7 shows slope over spread.
- D9 shows the three noises as causes.
- D10 shows what shuffling removes (from the analysis, not from the cells).

One detail: D9's mist arrow says "dims every ray together". Its caption should name the tissue counterpart as "a shared gain" (N20 owns where it comes from).
