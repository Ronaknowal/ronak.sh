# Design review: Spectral and Time-Frequency Analysis of Neural Signals (row 26)

Reviewer: independent design reviewer, Neuro round 26 (27 December 2026). Reviewed: `research.md` (stage 1) and
`pilots/` in this folder, against the nine checks of the neuro design brief. The border with row 27 is settled in
round 27 (row 27's review) and summarised here.

## Verdict

**Not yet approved: 9 required changes.** The design is strong. The question is real (Shin et al.'s brief beta
events). The central fact, that Campbell's rule makes bursts and a Gaussian rhythm spectrally identical, is exact and
carries the right conditions. The rivals are honest, and the 22 drawings meet the visual rule. Every required change
is a number, a symbol, a condition or an order; none changes the story.

## Hand checks (OMP_NUM_THREADS=1, the small queue)

| Claim | Check | Result |
|---|---|---|
| periodogram log error SD 5.570 dB, bias −2.507 dB | (π/√6)·10/ln10; −γ·10/ln10 | **correct** |
| χ²_ν/ν SDs 2.73 / 2.04 / 1.70 / 1.14 dB (ν/2 = 3, 5, 7, 15) | (10/ln10)·√ψ′(ν/2) | **correct** |
| χ²_ν/ν biases −0.72 / −0.43 / −0.32 / −0.15 dB | (10/ln10)(ψ(ν/2) − ln(ν/2)) | **−0.76 / −0.45** / −0.32 / −0.15: the first two are wrong (required 1) |
| 1/64 share above 6 × median; mean/median 1/ln 2 | e^{−6 ln 2}; an exponential's median is μ ln 2 | **correct for the true median** (required 2 covers the session median) |
| Campbell's rule: bursts and Gaussian drive give the same spectrum | S_x = R_b E[s²]\|B(f)\|² in both cases; the pilot scales the Gaussian drive by √(R_b/f_s) | **correct** (second order only, as §4.8 says) |
| E\|C\|² = 1/N_tr for independent signals | \|C\|² ~ Beta(1, N_tr − 1) for circular Gaussian single-taper trials | **correct** |
| the flank rule removes any change linear in log f | §4.9 | **correct**; a peak wider than the gap between the flanks is under-read (E3-e) |
| σ_wav(20 Hz, 7 cycles) = 55.7 ms; amplitude σ_f = 2.86 Hz; power-domain product 1/(4π) | direct | **correct** |
| Torrence & Compo's Morlet Fourier period of 1.03 s at ω₀ = 6 | 4π/(ω₀ + √(2 + ω₀²)) = 1.0330 | correct, but it is a table value (required 6) |
| multitaper NW 4: "+2.7 dB" at 200–400 Hz on a 1/f⁴ background | reasoning below | **plausible, not yet confirmed** (required 3) |

**Re-run of the pilot's Gaussian generator** (the pilot's own functions; 6 sessions of 40 trials per ratio; seed 5):

- **Ratio 4.** The share per session was .009, .013, .011, .014, **.042** and .012. Pooled over sessions with one
  median, the share was **.0157** and mean/median was **1.436**.
- **Ratio 0.25.** The share per session ran from .0045 to .0196; pooled, .0129.
- **Per-trial mean power at 20 Hz** has a CV of about 0.4.

So the pilot's .020–.023 at ratio 4 is the wide spread of a single session's share around 1/64, not a bias in the
generator. The 1/64 law holds, but one session's share is very noisy.

**The multitaper result: a likely explanation, not yet confirmed.**

- Hann's sidelobes fall at 18 dB per octave, faster than the 1/f⁴ background (12 dB per octave). So Hann shows only
  its log bias of −2.5 dB.
- Slepian tapers do not reach zero at the ends of the record, so their far sidelobes fall at only 6 dB per octave.
  The sidelobes start very low, but far from the low frequencies they rise above a 1/f⁴ tail. Low-frequency power
  then leaks broadband into 200–400 Hz.
- The higher-order tapers (k = 5 and 6 at NW 4) are the least concentrated and leak the most.
- The pilot's +2.7 dB includes the 7-taper log bias of −0.32 dB, so the leakage alone is about +3.0 dB.

Required 3 makes the finals test this explanation before the page prints it.

## Required changes

1. **Fix §4.3's biases.** For ν/2 = 3 and 5 they are −0.76 and −0.45 dB, not −0.72 and −0.43. The SDs are right.

2. **State the 1/64 law with the median it needs, and never read a single session against it.**
   - Point 2 and §4.7 say the share is exactly 1/64. That holds for the process's true median. With a median from one
     session of 20–40 trials, the share scatters widely (.009 to .042 in the re-run at ratio 4).
   - The page says this in one sentence and prints the per-session SD. That spread is why the test uses the simulated
     reference distribution, as the design already plans.
   - **E2-b** is judged on the mean over the 100 fresh Gaussian sessions, with its 95 % interval, not on any one
     session.
   - Print the per-session SD of the share at each ratio beside E2-d. At ratio 4, the test's power at R_b = 2 may be
     lower than the pilot suggests.

3. **Confirm the multitaper leakage before the page says anything about it.**
   - E1-e measures each arm against its own expected log bias, not against the truth: Hann −2.51 dB, multitaper NW 4
     −0.32 dB (seven tapers), Welch by simulation.
   - Print the concentration ratios λ_k for NW 2–8.
   - Add one arm that keeps only tapers with λ_k ≥ .99, or uses MNE's low-bias rule, which the ledger already cites.
   - Print the finding only if both hold: (a) the excess over the log bias is at least +1 dB, and (b) it falls in the
     arm that drops the worst-concentrated tapers.
   - If it is printed, give the explanation above, marked [ours]: sidelobes falling 6 dB per octave against a
     background falling 12. Otherwise, say nothing about multitaper leakage.

4. **Make the answer's numbers agree with the pilot tables now.** Finals will replace them later.
   - Point 6 says "about 10 dB too high". The table says +7.5 dB against the truth, which is about 10 dB above Hann's
     log bias. Say which reference is meant.
   - Point 3 says false events run "0.4 to 1.2" per trial for the Gaussian rhythm and "1.1 to 1.7" for bursts. The
     table at R_b = 1.5 says .57–.85 and .93–1.65.
   - Point 4 says ".010 to .022" and "no statistic told the two apart" at 25 bursts per second. The table gives bursts
     .020–.035 against Gaussian .010–.017. Restate point 4 from E2-d at R_b = 32, with its interval (power ≤ .20),
     and call it settled only if the interval supports it.

5. **Symbols** (recorded in neuro-terms.md, round 26).
   - (a) The multitaper half-bandwidth is **W_hb** (Hz). NW keeps its software name, defined once as T_rec·W_hb. Bare
     W stays N5's function.
   - (b) The aperiodic exponent is **χ_ap**. Bare χ is not used, because N20 writes χ with subscripts for hidden
     states. Row 27 uses χ_ap too.
   - (c) An estimate is always written **Ŝ_x(f)**, with subscript and argument. Bare S and Ŝ are row 28's stimulus and
     decoded stimulus. S_x(f) follows N6's S_V(f) family.
   - (d) §4.11's **M** pixels becomes **N_pix**; M is round 3's merged cells.
   - (e) §4.7's median **m** becomes **med**, because m is already the smoothing half-width in §4.5. "The median" in
     words is fine.
   - (f) Bare **C** for coherency is accepted. C_m keeps its subscript, and lower-case c is the criterion.
   - (g) §4.11's significance level **α** is written in words ("at the 5 % level"). Bare α is N3's amplitude-law
     exponent. Euler's constant in §4.2 is named in words with its value, 0.5772. Row 27 uses γ_d for a decay rate.
   - (h) §4.3's degrees of freedom **ν** are written **ν_dof**, or in words. Bare ν is N19's tuning concentration.

6. **Evidence conditions.**
   - (a) **Shin et al. 2017.** The opening names macaque, mouse and human, but the bracket gives only human MEG and
     mouse LFP. Each of the three durations (167/145/153 ms) and spans (8.6/10.6/8.9 Hz) must carry its dataset
     (species, recording, area) as the full text states it. If the text does not tie a number to a dataset, print
     only the range and drop the list of species.
   - (b) **Ray & Maunsell 2011.** Give the species, area and stimulus, as read in the full text, with every number
     ("about 20 Hz wide", "30–80 Hz", "above about 100 Hz").
   - (c) **Torrence & Compo.** The 1.03 s figure is from their Table 1, and the brief allows table figures only from a
     page image. Either view the page image, or print it as [ours] computed from 4π/(ω₀ + √(2 + ω₀²)) = 1.033, or
     drop it if the page does not need it. The cone-of-influence definition (e-folding, e⁻²) is read from the text and
     is fine. The PDF was served by the authors' site, not refused, so reading it was in order.
   - (d) **Donoghue 2020.** The claim's source note says "abstract", and the claim goes no further than the abstract.

7. **Copy N3's template byte for byte.** `pilot_spikeleak.py` re-types the template's expression. The final E5 program
   copies it unchanged from the published `public/learn-code/signalling/stairwell.py` and tests the two for equality,
   as N10's hhlib.py was tested. At a width of 0.6 ms the trough-to-peak is 0.565 ms (my round-8 check); the page
   uses 0.565 ms wherever it states the trough-to-peak, never 0.6.

8. **The steady rhythm is not part of "identical spectra".** Keep the steady generator, because it shows the share
   falling below 1/64. Its spectrum, though, is a line widened by the 1 s trial, not the bursts' shape.
   - D12, Lab A and the answer say the spectra are identical only for bursts and the Gaussian rhythm.
   - The steady rhythm is matched in band power only.
   - Print its peak FWHM beside the other two.

9. **Move §11 (pixels) to a "Deeper" part after the answer.** It reminds the reader of *Multiple Comparisons* and adds
   one new idea, clusters. The main line from question to answer is long without it.
   - Shrink E7 to lines a and c, as the author offered.
   - D21 and Practice 8 move with the section.

## Rulings on the author's questions

1. **W and χ:** see required 5 (W_hb, χ_ap).
2. **Coherence border with row 27:** settled, and recorded in neuro-terms.md round 27.
   - Row 26 owns: bursts vs Gaussian vs steady rhythm; the share above 6 × median, the 1/64 law and the event rule;
     every estimator; coherence as a measurement (its trial bias, zero-lag mixing, Im C, referencing).
   - Row 27 owns: E/I generation, the frequency predictions, phase as a window, "phase locking is not wiring" (common
     input vs coupling), PPC and spike-field coherence, and attention's confounds (rate, power, sender power).
   - Row 26 names PLV/PPC only as a forward link.
3. **Steady generator:** keep it (required 8).
4. **Spike Trains as a prerequisite:** yes, forwarded to the coordinator as a catalogue edit. The page links it at first
   use either way.
5. **Section count:** move the pixels section to Deeper (required 9).

## The nine checks, briefly

- **Correct and complete:** yes, once required 1–4 are done. The derivations state their conditions: Gaussian, away
  from DC and Nyquist, flat across 2W_hb, f ≫ σ_f.
- **Order:** each section bridges, states the need, then gives the idea. After required 9 the main line ends with
  coherence, then the answer.
- **Overlap:** Fourier §6–8, audio §5–7, N7, N8 and N18 are reminded and linked, not taught again. The border with
  row 27 is settled.
- **Pictures and labs:**
  - The 22 drawings cover every object and process named, including the pipeline, padding vs a longer record, Welch,
    tapers, wavelet tiles, the cone of influence, Campbell's generator, the event rule, the surrogate pipeline,
    rotation, flanks, spike leak, the analytic signal and the coherence arrows.
  - Each experiment's generator is drawn before its plots (D8, D12, D16, D18).
  - The four labs play at once, with controls under the visual.
  - Lab C shares E3's formulas and is tested for equality with them.
- **Evidence:** see required 6. There is no clinical, patient or device-safety claim. The E/I reading of the exponent
  is one sentence and is owned elsewhere. Unread sources (Cohen 2019, Prerau 2017, FieldTrip) carry no claim.
- **Practice:** none of the eight answers appears in the body or the labs. I checked Q1 (20 s, 11 tapers), Q2 (6 µV)
  and Q6 (3.2 and 32 cycles) against the design text. Re-scan against the lab states at stage 2.
- **Fit:** see required 5.
- **Neuro evidence:**
  - The markers are present.
  - The rivals are not softened: band power, relative power, the peak-width rule, the event count, the flank rule,
    a longer record, zero padding, the smoothed periodogram, the shuffled level, Im C and the raw trials.
  - "Settled" is reserved for intervals that exclude 0 (E1-c, E3-a).
- **One course:** the rulings are recorded in neuro-terms.md, round 26.

## Optional suggestions

- In D5, mark both the −2.51 dB mean and the 5.57 dB SD on the log histogram. The reader then sees that the bias is a
  log-scale effect and that the power estimate itself is unbiased.
- Lab B could carry the four arms' two-peak share against spread as a small inset curve (the E1 plot), drawn after D8.
- E2 dominates the budget: the 18-cell finals with 500 reference sessions per ratio are the bulk of it. Time one world
  first, as planned.
