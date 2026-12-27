# Design review: Neural Oscillations & Attention in the Brain (row 27)

Reviewer: independent design reviewer, Neuro round 27 (27 December 2026). Reviewed `research.md` (stage 1) and
`pilots/` in this folder, together with row 26 (*Spectral and Time-Frequency Analysis of Neural Signals*, round 26)
so the border between them is settled in one place, and against the nine checks of the neuro design brief.

## Verdict

**Not yet approved: 9 required changes.** This is a careful design. Three things in it are especially good. The lag
rule is met by a pulse test that actually separates the wirings. The attention confounds are separated with common
random numbers, and they come with a true-timing control that the matched measure must keep. The behavioural-rhythm
section tests its own null. Most of the required changes are symbols, [para] discipline, a few missing drawings and
equivalence margins on the "no change" lines.

## The border with row 26, settled

| Row 26 owns (measurement) | Row 27 owns (mechanism and claims) |
|---|---|
| spectra, windows, Welch, multitaper, wavelets, the estimators' spread | what an oscillation is (D1, D2) |
| bursts vs a Gaussian rhythm vs a steady rhythm; the share above 6 × median, the 1/64 law, the event rule | E/I generation: which dynamics give which (a noise-kicked focus gives the Gaussian kind; a noisy limit cycle comes near the steady kind) |
| the aperiodic background in spectra (χ_ap, the flank rule) | the frequency predictions (drive, τ_I) |
| coherency C, coherence \|C\|, its trial bias, zero-lag mixing, Im C, referencing | phase as a window (CTC, pulsed inhibition, as hypotheses); phase locking is not wiring (lag rule, hidden source, pulse test) |
| | PLV, PPC, spike-field coherence; the rate, power and sender-power confounds; the matched comparison; behavioural rhythms and their surrogates |

**Answers to the author's border questions.**

- **Question 2 (F1 uses row 26's statistic).** F1 links to row 26 for the share above 6 × median and does not derive
  it again: one sentence and a link. Round 26 found that one session's share scatters widely around 1/64. F1's 60 s
  runs are long enough, but F1 prints the run-to-run spread of the share beside its median and calls a regime
  "Gaussian-like" only against that spread.
- **Question 3 (PPC and spike-field coherence defined here).** Agreed. Row 26 names PLV and PPC only as a forward
  link. Row 27 uses row 26's C and |C| notation for field-field coherence.

## Hand checks

- **P2: the hidden source's "lag" fakes a leader.**
  - For linear followers the apparent lag is d_B − d_A = 5 ms (§6.3). The pilot gives +4.3 to +4.4 ms, against the
    link's +4.6 to +4.9 ms.
  - The remaining offset is explained by the equal-delay row. It shows a "lag" of −0.6 to −1.0 ms with no delay
    difference at all, because A and B have different drives (0.90 against 0.95). Each follower adds its own phase
    shift at the rhythm's frequency, so 5 − 0.6 ≈ 4.4. The claim holds, and it is stronger than the page says: even
    equal delays give a nonzero "leader" when the two sites differ. Required 4 asks the page to say so.
  - The null for the pulse test is also correct. Expected concentration of 85 random angles: √(π/(4·85)) = 0.096. The
    95 % Rayleigh value is √(−ln .05 / 85) = 0.188. The no-link 0.215 is the one chance exceedance expected among
    runs, as the author says.
- **P3b: the rate and power confounds.**
  - (a) E[PLV²] = ℓ² + (1 − ℓ²)/N is correct for N independent phases. With locking concentration 0.5 (von Mises),
    the true squared locking is (I₁(.5)/I₀(.5))² = 0.0588, which matches the ".059 for exact phases".
  - (b) PPC is level under +20 % rate (×0.93 to ×1.07), as an unbiased measure should be. **PLV is level too**
    (×0.965 to ×1.031), because with about 3,000 spikes per condition its bias (1 − ℓ²)/N ≈ 3 × 10⁻⁴ is invisible.
    The page's advice "PPC, not PLV" is right for small spike counts, but this experiment does not show it.
    Required 5.
  - (c) Spike-field coherence rises with rate at fixed locking, because the spike spectrum grows like R while
    |S_xy|² grows like R². The pilot's ×1.08 to ×1.42 is in line.
  - (d) Phase error from a weak rhythm: measured resultant = true × E[e^{iε}]. That explains PPC rising with power
    (×1.16 to ×1.28) and the base PPC sitting well below .059. Correct.
  - (e) Field-field: coherence = g²S/(g²S + noise) rises with sender power at a fixed g, while the transfer estimate
    stays at g. Pilot: .13–.23 → .22–.33, with transfer .31–.43 → .33–.42 (true 0.4). Correct. The formula assumes
    the sender is measured with the noise it transmits. The page states that condition.
- **F4's band "2.9–7.5 %".** The binomial 2.5 % and 97.5 % quantiles at n = 400, p = .05 are 12 and 29 experiments,
  i.e. 3.0–7.25 %. Required 7.

## Required changes

1. **Symbols** (rulings recorded in neuro-terms.md, round 27).
   - **χ:** the aperiodic exponent is **χ_ap** in both rows. N20 keeps χ with subscripts for hidden states.
   - **Decay rate:** α (§6.1, §6.2, Practice 2) becomes **γ_d** (s⁻¹). Bare α is N3's amplitude-law exponent, and
     an "α" decay rate on a page about alpha rhythms invites misreading.
   - **Pole radius:** q is N5's, so the pole radius is written "pole radius" in words.
   - **Locking value:** ℓ (§6.5) becomes **L_φ**. Bare ℓ is N8's sample index, which row 26 uses on the next page.
   - **Carry-over:** ρ (F4, P4, Lab 4, Practice 4) becomes **ρ_AR**. Bare ρ is N5's.
   - **Spike count:** N (§6.5a) becomes **N_sp**.
   - **§6.5(d):** S and N_r become **S_send(f)** and **S_noise(f)**, in row 26's S_x(f) family. Bare S is row 28's
     stimulus.
   - **Delays:** the link delay d becomes **d_AB**. d_A and d_B stay.
   - **Kept:** ν_φ (agreed), w_EE/w_EI/w_IE/w_II, R_E, R_I, τ_E, τ_I and I_E, until row 24's design rules them.
     Row 24's choice wins if it differs.

2. **[para] stays unprinted.**
   - (a) **Fries et al. 2001** was read as a summary only. Its finding ("stronger gamma, weaker low-frequency
     synchronization") is not stated until a fragment is read. Until then the page may name the paper only as an
     early report of attention and gamma, with no content.
   - (b) **Cardin et al. 2009:** "driving pyramidal cells amplified lower frequencies" is [para]. Drop it from §3, D5
     and the answer until read. The "amplified gamma" fragment and the sensory-timing sentence stay.
   - (c) **Yuval-Greenberg et al. 2008:** the 200–300 ms is [para]. It is taken out of answer point 6 and D11 until
     read in a fragment. If it is not read, D11 shows "a rebound after the stimulus" with no times.
   - (d) **Bosman et al. 2012 (question 1):** reading the full text in stage 2 is allowed if PMC serves it. Stop at the
     first refusal and read no other copy.
     - Numbers come from the text only.
     - A value in a table needs the page image.
     - Nothing is read off a plotted figure.
     - Each number carries its condition (V1 site driven by the attended vs unattended grating, the V4 site, the
       monkeys).
   - (e) **Brookshire 2022:** the article page was refused. Quoting the abstract, which the REST search served, is
     fine. No preprint and no other copy.

3. **Draw the remaining objects the page explains** (visual rule: "Draw everything").
   - (a) **The linear resonator** is the no-mechanism rival and it gets its own drawing before P1: white noise in →
     a resonance (AR(2): two numbers, the pole radius and angle) → a peak, plus an envelope drawn with its Rayleigh
     spread (CV 0.523). D4 can carry it as a third panel.
   - (b) **The three synchrony measures**, before P3 and lab 3:
     - PLV as the length of the mean of the spike-phase arrows;
     - PPC as the mean cosine over pairs of spikes from different trials;
     - spike-field coherence as the cross-spectrum normalised by both spectra.
     D9 shows only histograms, which do not show how each measure counts.
   - (c) **The matched comparison** (§6, F3): trials stratified by band power so that the two conditions have one
     power distribution, then spikes subsampled to one count. Draw it as a small pipeline.
   - (d) **Cycles kept** (§6.2): a damped ring's phase forgetting itself over 1/γ_d next to a limit cycle's slow
     phase drift, as two clocks or two autocorrelation envelopes. It can be a fourth panel of D4.
   - Cross-frequency coupling is only named, so no drawing is needed (question 5).

4. **Say what P2's equal-delay row shows.** The "hidden source, equal 4 ms" row gives a lag of −0.6 to −1.0 ms because
   the two sites have different drives. The page says, in §6.3 and under D7, that a hidden source makes a "leader"
   even with equal delays whenever the two followers differ, because each follower adds its own phase shift. The
   lag rule fails twice over. F2 prints the lag for the equal-delay wiring as a result.

5. **Fix the PLV advice to what the experiment shows.**
   - The engineer's paragraph and answer point 4 recommend PPC over PLV. In F3, at about 3,000 spikes per condition,
     PLV is level under the rate change (pilot ×0.97 to ×1.03).
   - Either add a small-count arm (F3 at 30 and 100 spikes per condition, with the same locking) that shows PLV's
     1/N_sp bias and PPC's absence of it, or narrow the sentence to "PLV is biased upwards by (1 − L_φ²)/N_sp, which
     matters at small counts". The arm is preferred: it costs seconds.
   - Spike-field coherence's rate dependence is the main point, and it stands.

6. **Use equivalence margins for "no change" lines.** L9 (PPC under rate), L10 (matched PPC under power) and L12
   (transfer under sender power) pass when an interval "contains 1" or "contains 0". With 20 runs, that rewards
   noise. Each such line also requires the interval to lie inside a margin fixed now: ratio within [0.90, 1.10];
   transfer change within ±0.03. If the interval is wider than the margin, the page says "not shown to be level",
   not "level".

7. **Correct F4's band and the shuffle's explanation.**
   - (a) L13's band for 400 experiments at 5 % is 3.0–7.25 % (binomial quantiles 12 and 29), not 2.9–7.5 %. Print how
     it was computed.
   - (b) At ρ_AR = 0 the course over delays has no slowness at all: it is independent from delay to delay, fixed per
     person. The shuffle still calls it a rhythm (pilot .72), because it detects any variation beyond the binomial,
     not slow structure. §6.6 and answer point 5 say this. The shuffle tests "any structure over delays, slow or
     not", and the aperiodic (slow) case is one instance. Brookshire's conclusion is quoted for the aperiodic case
     only.

8. **Small wording fixes in the answer.**
   - (a) Point 2: "slowing inhibition by half" should read "making inhibition 1.5 times slower (τ_I 4 → 6 ms)", as in
     P1b and F1b.
   - (b) Point 2: "what a shared clock would not" should read "what a clock of fixed frequency would not". A common
     input whose own frequency moved with contrast is not excluded by Ray & Maunsell's result.
   - (c) Point 1: Burns et al. found V1 gamma bursts indistinguishable from filtered noise. The page says that this is
     what the damped kind looks like (consistent with), not that V1 "behaved like the damped kind". Nonlinear
     networks and other Gaussian generators look the same.

9. **Row 24's model (question 4).**
   - The design may stand on the Wilson–Cowan form and the Neuromatch tutorial's oscillatory parameters, marked
     [source, the tutorial's choice] with a link.
   - The code is our own: only the equations and parameter values are taken.
   - If row 24's program is published before row 27's finals, F1 and F2 copy it byte for byte and test it for
     equality, and the pilots are redone.
   - If row 24 is not yet published at that point, the coordinator decides whether row 27 waits or ships on its own
     model. The two pages must not ship with different equations for one E/I loop.
   - Symbols follow row 24 either way.

## Rulings on the author's other questions

- **Question 5 (cross-frequency coupling):** named once with Aru's caveat is enough. The catalogue sequence asks to
  "connect phase, amplitude and coupling to candidate mechanisms", and "coupling" there is met by F2 (between sites).
  A simulated non-sinusoidal case is optional Deeper material, not required.
- **Question 6 (the pulse test vs row 21's "set the reading"):** new enough.
  - Row 21 taught setting a reading and the three wirings.
  - New here: phase lag as the tempting false clue; the pulse as a timed setting whose effect is read in phase
    concentration; and the combined wiring (link plus hidden source, L8).
  - Name row 21's "set the reading" in one sentence and link it. Do not draw the three wirings again.
- **Question 7 (prerequisite *Internally Generated States*):** not added. The page already has five prerequisites. It
  uses row 21's three wirings and Buffalo's rates only as reminders, both linked at first use.
- **Question 8 (χ):** χ_ap (required 1).

## The nine checks, briefly

- **Correct and complete:** yes, after required 4, 5 and 7. The derivations carry their conditions: linear regime,
  stationary, f_d ≫ γ_d, pulses unrelated to the source.
- **Order:** each section goes bridge, need, idea: object → generation → predictions → phase as window → locking ≠
  wiring → confounds → behaviour → strong claims. Good.
- **Overlap:** row 26, row 24, row 21 and *Spike Trains* are linked and not taught again. The border with row 26 is
  settled above.
- **Pictures and labs:** D1–D13 cover most objects. Required 3 adds the resonator, the measures, matching and cycles
  kept. Each plot comes after its drawing. The four labs show results at once, are built from saved finals, and are
  checked against the tables.
- **Evidence:** required 2. Each band name is tied to its source, which teaches misconception 2 well. Conditions are
  attached (macaque V1, mouse barrel cortex, threshold flashes). There are no clinical, patient or device claims, and
  Practice 5 is framed as simulation only.
- **Practice:** I checked the six answers against the design (Practice 2: 30/45 ≈ 0.67 cycles; Practice 3:
  √(π/(4N_sp)) ≈ .14 and .044). Neither appears in the body. Re-scan at stage 2.
- **Fit:** required 1.
- **Neuro evidence:**
  - The markers are present.
  - The rivals are not softened: "a peak means an oscillator", "a band means a function", the lag rule, the linear
    resonator, the rate difference, the matched comparison, the aperiodic surrogate, and perturb-and-look.
  - Intervals are used throughout. Required 6 adds margins for "no change".
- **One course:** recorded in neuro-terms.md, round 27.

## Optional suggestions

- In P1, mark row 26's 1/64 line on the share axis next to the 0.523 line on the envelope-CV axis, so the reader sees
  the two Gaussian references side by side.
- Lab 2 could keep the pulse times visible on both traces, so the reader sees B carry on unchanged in the
  hidden-source wiring.
- F2's calibration of PLV to .80 ± .02 by bisection on tuning run 1 is good. Print the calibrated weights.

## Addendum (round 28, after row 24's design)

Row 24's review settles required 9 of this review. Row 24's `public/learn-code/ratenet/ratemodel.py` takes the rate
curve as an argument, which satisfies "one loop, one equation".
- Row 27 copies ratemodel.py byte for byte, with an equality test, and runs F1 and F2 through it with the Neuromatch
  sigmoid passed in. The pilots' own wc.py and wcnet.py do not ship.
- Row 27 writes the drive as **μ_ext,E**, not I_E.
- R_E, R_I, τ_E, τ_I and w_ab are written target first, as on row 24.
- Row 27 states once, with a link to row 24, that its curve is the sigmoid and that rates and drive have no unit.
- The F1/F2 pilots are redone through the copied file before the finals.
