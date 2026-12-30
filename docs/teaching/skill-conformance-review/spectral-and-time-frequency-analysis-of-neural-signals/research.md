# Row 26 research and design (stage 1)

Topic id: `spectral-and-time-frequency-analysis-of-neural-signals`
Catalogue title: **Spectral and Time-Frequency Analysis of Neural Signals** (intermediate, section "Neural Coding,
Dynamics & Signal Analysis", reader position 26). `prerequisiteIds: [sampling-aliasing-and-quantization-in-neural-recordings,
complex-numbers-fourier-laplace-transforms]`; blueprint in `src/learn/data/curriculum/neural-expansion.js` line 203.
Short name `spectral`; review port 7744; dist folder `dist-spectral`.
Record folder: `docs/teaching/skill-conformance-review/spectral-and-time-frequency-analysis-of-neural-signals/`
(this file, `pilots/`). Paper copies stay in the session scratchpad and are deleted at the end of stage 2.

**Topic note** (`docs/teaching/topic-notes/spectral-and-time-frequency-analysis-of-neural-signals.md`, open): **adopted
and adapted** in section 2 of the page. The Fourier lesson (§6, §8) already teaches the DFT, bins, leakage, the periodic
Hann window, coherent gain Σw against density scaling f_s Σw², Parseval for the density, and its own 5.5 Hz / 64 sps
padding example. Here: one reminder paragraph in µV and µV²/Hz with a link to that section (no re-derivation), then what
is new and what the note asked the receiving lesson to own — the estimator: why a padded grid and a longer record are
different acts (padding: same independent estimates on a finer display grid; 4× the record: 4× as many independent bins,
each exactly as noisy, unless they are averaged), DC/Nyquist undoubled in the one-sided density, overlap dependence of
Welch. The practice (task 2) asks for units and an estimator limit, as the note proposes. Disposition recorded at stage 2.

---

## 1. The reader's question, and the answer in plain words

**Question (opening, real biology first).** In human MEG and mouse LFP recordings of primary somatosensory cortex, power
in 15–29 Hz (beta) averaged over trials looks like a band that lasts the whole second before a touch. Shin and colleagues
(2017) looked at single trials and found brief events: in almost all trials fewer than four in the prestimulus second;
mean durations 167 ms (human detection task), 145 ms (mouse detection task) and 153 ms (human attention task), spans 8.6,
10.6 and 8.9 Hz (full widths at half maximum) [source: Shin et al. 2017, Results; human MEG at 600 Hz, mouse LFP
resampled to 1000 Hz]. They warn that, averaged, such events are "often misinterpreted as a sustained rhythm". And spectra of human
cortex follow a power law over a wide range, with exponent about 4 from 80 to 500 Hz [source: Miller et al. 2009, ECoG],
so a change in the background's slope shifts the power in every named band. Two questions follow for anyone who reads a
spectrum: **when a frequency band is bright, is there a sustained rhythm? And when a band's power changes, did a rhythm
change at all?** Underneath both: **which window and which estimator answer a stated question?**

**Answer (pilot form; numbers replaced by finals at stage 2).**
1. **The average cannot tell a sustained rhythm from brief bursts — exactly, not approximately.** A rhythm made by brief
   20 Hz bursts at random times and a rhythm made by the same burst shape driven by continuous noise have the *same*
   expected spectrum (Campbell's rule, which *Signals and Systems for Neuroengineering* names). In the pilot, band power
   and the averaged spectrum's peak matched within sampling error (ratios .87 to 1.10 over 40 trials).
2. **What differs is how power is spread over time.** A rhythm that is a sum of many small independent pieces (a Gaussian
   rhythm, background included) has exponentially distributed power at each frequency, so it spends exactly 2⁻⁶ = 1/64 of
   the time above 6 × its median, whatever the rhythm-to-background ratio. Bursts spend more (pilot .23 to .26 at 1.5
   bursts/s and a ratio of 4; .08 to .11 at a ratio of 1). A steady, constant-amplitude rhythm spends less. Comparing the
   measured share against 1/64 (or against phase-scrambled copies of the same trials) is the test.
3. **A threshold count finds "events" where there are no bursts.** The published rule (local maxima above 6 × the median
   power) found 0.4 to 1.2 events per one-second trial in the Gaussian rhythm, against 1.1 to 1.7 in true bursts at 1.5
   per second. An event count means something only against the count the same rule gives on a burst-free rhythm with the
   same spectrum.
4. **Bursts that overlap are a Gaussian rhythm.** At 25 bursts per second (about four overlapping at any moment) no
   statistic told the two apart (share .010 to .022 against 1/64). "Bursty or sustained" is a question about rate × duration,
   and it has no answer above some rate.
5. **A changed background reads as a changed rhythm.** Flattening the aperiodic exponent from 2.0 to 1.7 with the alpha peak
   untouched moved absolute alpha power by −0.8 to −1.0 dB, *relative* alpha by +2.1 to +2.3 dB and relative 30–45 Hz power
   by +3.8 to +4.0 dB. Two readings that measure the peak above the background — a plain **flank rule** (8–12 Hz against a
   line through 5–7 and 13–15 Hz) and a line fitted in log-log with the peak left out — moved by −0.2 to +0.2 dB. The
   simple flank rule was as immune as the fit (pilot), and only less exact about the size of a real change (1.9 against
   2.8 to 2.9 dB for a 3 dB peak change).
6. **A single spectrum does not settle with more data.** The periodogram's error at each frequency has a standard deviation
   of 5.57 dB and a bias of −2.51 dB on a log scale (exact, for any record length; pilot 5.4 to 5.5 and −2.5 at both 4 s and
   16 s). Averaging — over segments (Welch), over tapers (multitaper), over neighbouring bins (a smoothed periodogram) or
   over trials — buys a smaller spread at the price of resolution. At the same spread (about 1.6 dB) multitaper kept two
   peaks 4 Hz apart visible in .98 to .99 of records, Welch with 1 s segments in .88 to .94, the smoothed periodogram in
   .86 to .90 (pilot). The window shape matters most where the spectrum is steep: on a 1/f⁴ background a rectangular
   window read 200–400 Hz about 10 dB too high (leakage).
7. **Spikes leak into the high field band as a broadband rise, not a peak.** Five nearby cells firing at 0 to 40 Hz raised
   80–200 Hz power of a 300 Hz low-passed field fourfold to fivefold, in proportion to rate, and left 4–30 Hz unchanged
   within 0.5 % (pilot). A broad high-frequency rise is evidence about spiking, not about a rhythm.

**What an engineer does differently:** states the question first and derives the window from it (resolution 1/Δt, the
burst duration to be seen, the bandwidth); reports estimator, window, bandwidth and number of averages with every
spectrum; never reads a single periodogram; tests "bursty" against the Gaussian reference or surrogates instead of
counting threshold events; separates peak from aperiodic background (flank rule at least) before any band claim; reads
a broad high-frequency rise as spiking; checks coherence against its own bias level and against zero-lag mixing; corrects
across time-frequency pixels.

**Simple rivals, named in the opening, each comparing section, the answer, the closing table and Readiness:**
- **band power** (the counted rule): mean power in a named band. Blind to bursts by construction; fooled by the background.
- **relative band power**: band ÷ total. Removes an offset, worsens an exponent change.
- **the peak-width rule** (hand rule): bursts make a wider peak. Blind here by construction when widths match.
- **the event count** at 6 × median (the published rule, used as a rival): informative only against its burst-free rate.
- **the flank rule** (plain middle): peak band against a log-log line through its flanks — the simple rival that ties
  the fitted model on false changes.
- **record longer** and **zero padding**: neither reduces a periodogram's error; padding adds no information.
- **the smoothed periodogram**: average neighbouring bins of one Hann periodogram — the simple rival to Welch and multitaper.
- **raw coherence against the trial-shuffled level**, and **the imaginary part** (removes zero-lag mixing and true
  zero-lag coupling alike).
- The no-model rival in N1's sense: **look at the raw single trials** — every section keeps the raw trace on screen.

---

## 2. The story, section by section (bridge → need → idea)

0. **Opening** (LessonIntro). The two questions above with Shin's numbers and words; the short answer (points 1, 2, 3, 5,
   6 with finals), the rivals named unsoftened, what the engineer does differently. Prerequisites as catalogue titles.
1. **Bursts or a hum: the question on one electrode.** *Drawing D1* first: an electrode in cortex, the field band, five
   single trials each with one or two brief 20 Hz events at random times, and their average, a smooth band. Need: every
   later tool is judged by whether it can tell these apart. Bridge to the world: the same question in an everyday trace.
2. **The runner's shoe pod** (world, section 5). *D2.* Three sessions with the same stride band: steady strides, strides
   that wax and wane, interval sprints; their spectra are identical. Five things in the world, one for each later section
   (laps averaged, a stretch read several ways, the irregular fidgeting background, two pods on one runner, the pod's
   window length). Where it stops: a field has no runner; many sources add.
3. **From samples to µV²/Hz** (reminder + topic note). *D3* the pipeline: samples x[ℓ] → window w → DFT → |X|² → ÷ f_s Σw²
   → one side doubled (not DC, not Nyquist) → S_x(f) in µV²/Hz; and beside it the tone path (÷ Σw, × 2 → µV amplitude).
   *D4* leakage reminder: rectangular vs Hann window on an off-bin tone (one drawing, link to the Fourier lesson §8 for
   the derivation). New: padding vs more record (64 → 256 padded vs 256 recorded, the note's example, drawn as dots on a
   grid: padded dots between old ones; recorded dots that are new and each as noisy). Bridge: if more data only adds bins,
   how do we make one bin trustworthy?
4. **One spectrum does not settle.** *D5:* each bin's coefficient is a pair of nearly Gaussian numbers (real, imaginary);
   its squared length is exponential; the log of an exponential has SD 5.57 dB and mean −2.51 dB. Doubling the record
   doubles the dots, not their steadiness. Pilot table (periodogram at 4 s and 16 s). Rival named: **record longer**.
5. **Averaging three ways: Welch, tapers, neighbours.** *D6* Welch: the record cut into half-overlapping Hann segments,
   their spectra stacked and averaged. *D7* multitaper: the first five Slepian tapers drawn over one record, each one's
   spectral window concentrated inside ±W; the time-bandwidth box T_rec × 2W holding about 2T_recW − 1 tapers. *D8* the
   three spectral windows at the same spread, main-lobe widths drawn. The trade, derived (§4.3–4.5): spread ∝ 1/√(number of
   averages), resolution ≈ 2W. **Lab B.** Main experiment E1 (table). Rival: **the smoothed periodogram**. Deeper: low-bias
   tapers and leakage on steep spectra (the NW 4 finding), adaptive weights (named, not run).
6. **Windows that slide: spectrograms and wavelets.** Bridge: an average over the whole record hides *when*. *D9* the
   time-frequency plane tiled: a short STFT window (tall thin tiles), a long one (short wide tiles), Morlet wavelets
   (tiles narrow in time at high frequency). *D10* the Morlet wavelet itself: Gaussian envelope × complex sinusoid, n_cyc
   cycles, σ_wav = n_cyc/(2πf), FWHM; sliding along the trace; output = amplitude and phase. The uncertainty product
   (§4.6). *D11* edges: a wavelet sliding off the end of the record, the cone of influence (Torrence & Compo's definition).
   Spectrogram basics are linked to *Audio Sampling, Spectrograms & Speech Data Pipelines* §5–7, not re-taught.
7. **Does a bright band mean a sustained rhythm?** (main experiment E2; the blueprint's triptych). *D12* the generator:
   one burst shape, two drives (sparse impulses / continuous noise) → identical spectra (Campbell's rule). Then *D13* the
   power at 20 Hz over time for steady / Gaussian / bursty, with the 6 × median line and the three distributions
   (constant, exponential, heavy tail); 1/64 derived (§4.7). *D14* the event rule's state on a time-frequency map: local
   maxima, threshold, events marked — including two "events" in a burst-free trial. *D15* the surrogate test as a
   pipeline (FFT → scramble phases → back → statistic → reference distribution). **Lab A** (triptych). Finals table.
   Overlap at high rates (central limit). Rivals: band power, peak width, the event count.
8. **Rhythm or background?** (E3). *D16* the spectrum in log-log as line + bump: offset, exponent χ, peak height and
   width; a rotation about a pivot and the canonical bands as boxes whose power changes under the rotation. *D17* the
   flank rule and the fitted line drawn on one spectrum (flanks, excluded zone, residual). **Lab C.** Finals table.
   specparam (FOOOF) named as the full published method with its documented defaults; ours is a reduced form, said so.
   The aperiodic exponent as an E/I index is a hypothesis owned elsewhere: one sentence, no claim.
9. **Spikes in the field band.** Bridge (promised by the spike-train and sampling lessons): a broad rise is not a rhythm.
   *D18* an electrode beside a cell; the spike's waveform and its broad spectrum; the 300 Hz low-pass keeps a tail in
   80–200 Hz; beside it a gamma rhythm's narrow peak. E5 numbers; Ray & Maunsell's findings with their conditions.
10. **Phase, and coherence, cautiously.** *D19* phase: band-pass filter → analytic signal drawn as a rotating arrow;
    amplitude and phase; then broadband noise in → a perfectly rhythmic-looking band out (a filter makes a rhythm from
    anything: its power is exponential exactly like the Gaussian rhythm, E6). Zero-phase filtering for timing (link N7 §6).
    *D20* coherence as an average of per-trial cross-spectrum arrows: aligned arrows → long average; random → short, but
    not zero (bias ≈ 1/N_tr in |C|²); one source mixed into two electrodes → arrows on the real axis (zero lag); the
    imaginary part drops them and drops true zero-lag coupling too. E4 exact lines. Causal reading (common input vs
    coupling) → *Neural Oscillations & Attention in the Brain* (link; not taught here). Common reference → *Neural Recording
    Noise, Referencing, Grounding and Interference* (link).
11. **Many pixels, many tests.** *D21* a time-frequency map as a grid of pixels, a test per pixel, clusters, label
    permutation → largest-cluster reference. E7 numbers. Link *Multiple Comparisons (Bonferroni, Holm-Bonferroni,
    Benjamini-Hochberg FDR)*; the MNE tutorial's caution that a significant cluster says nothing about its peak's place.
12. **The answer.** *D22* the engineer's decision chain (question → what must be resolved → window/estimator → reference
    → claim) as a drawn decision tree; closing table with every rival; what cannot be read from a spectrum.
13. **Run it yourself.** Programs (scratch + library), outputs. 14. **Practice.** 15. Further learning, Technical
    references, Readiness and next study.

---

## 3. Overlaps
| Idea | Taught in | Here |
|---|---|---|
| DFT, bins, real-signal symmetry, FFT | *Complex Numbers, Fourier & Laplace Transforms* §6 | reminded in one paragraph, linked |
| leakage, periodic Hann, coherent gain vs f_s Σw², density Parseval, padding ≠ observation | same, §8 | reminded (D4), linked; new: estimator variance, padding vs longer record as estimators |
| frames, spectrogram, window length as a choice, mel | *Audio Sampling, Spectrograms & Speech Data Pipelines* §5–7 | linked; new: wavelets, uncertainty product, edges, bursts |
| H(f), f_c, causal vs forward-backward, Campbell's rule | *Signals and Systems for Neuroengineering* (N7) | used, linked (Campbell's rule is the reason point 1 holds) |
| f_s, folding, field band at 2.5 kHz, decimation | *Sampling, Aliasing and Quantization in Neural Recordings* (N8) | reminded; N8's forward note ("spike activity in a field band is a question for spectral analysis") answered in §9 |
| the LFP as summed slow currents; its promise that spectra handle spike energy in a high field band | *Spike Trains, Local Field Potentials & Neural Population Activity* (N18) §7 | linked; promise kept in §9 |
| N3's spike template | *Neurons, Synapses & Neural Signaling* | copied unchanged, tested equal (E5) |
| what an oscillation is, how E/I loops make one, phase locking and attention, common input vs coupling | *Neural Oscillations & Attention in the Brain* (row 27) | not taught; linked forward |
| AR (parametric) spectra, system identification | *State Estimation and System Identification for Neural Dynamics* (row 23) | named as an alternative estimator, linked |
| multiple comparisons, FWER, FDR | *Multiple Comparisons (Bonferroni, …)* | reminded; new: clusters on TF maps |
| t intervals | *Hypothesis Testing & Confidence Intervals* | linked at first use |
| bits per second, information | row 28 | not taught |
| scalp fields | *EEG, Event-Related Potentials and MEG Measurement* | linked |
| referencing, line noise | row 39 | linked |

---

## 4. Derivations (with conditions)

4.1 **Density from a DFT** (reminder; Fourier §8). Ŝ(f_k) = |Σ_ℓ w[ℓ]x[ℓ]e^{−i2πkℓ/N}|² / (f_s Σw²), doubled for
0 < f_k < f_N; unit µV²/Hz when x in µV and f_s in Hz. Tone amplitude: 2|X_w|/Σw (isolated interior tone).

4.2 **The periodogram's spread does not shrink.** For a stationary Gaussian process and a bin away from 0 and f_N whose
window is narrow against the spectrum's curvature, X_w(f_k) is (approximately) circular complex Gaussian, so
Ŝ/S ~ Exp(1) = χ²₂/2. Then 10 log₁₀(Ŝ/S) has mean −γ·10/ln10 = **−2.507 dB** and SD (π/√6)·10/ln10 = **5.570 dB**,
independent of N. Longer records add bins at spacing f_s/N; each is equally spread. Conditions: Gaussian, stationary,
bin not at DC/Nyquist (there χ²₁: SD 9.7 dB), no strong leakage.

4.3 **Averaging ν/2 independent exponential estimates** gives χ²_ν/ν: SD of 10 log₁₀ is (10/ln10)·√ψ′(ν/2), mean
(10/ln10)(ψ(ν/2) − ln(ν/2)). For ν/2 = 3, 5, 7, 15: SD 2.73, 2.04, 1.70, 1.14 dB; bias −0.76, −0.45, −0.32, −0.15 dB (corrected, round 26).
Welch with 50 % overlap Hann: segments are correlated; effective number below the count (printed by simulation, not
assumed).

4.4 **Multitaper.** DPSS tapers of length N and standardised half-bandwidth NW (scipy: 2NW = bandwidth × N × dt) are
orthogonal and concentrate their spectral windows in |f − f₀| ≤ W = NW/T_rec; about 2NW − 1 are well concentrated.
Averaging their eigenspectra: ν = 2N_tap degrees of freedom (non-adaptive), resolution 2W. Condition: S nearly flat
across 2W; otherwise the estimate is S smoothed over 2W (bias at peaks and slopes). [source: nitime documentation
(2K degrees of freedom, jackknife); scipy dpss documentation (NW definition)]. The 2NW − 1 count is stated from the
standard literature and checked numerically by our concentration ratios (stage 2 prints them; no unread source cited).

4.5 **Smoothing neighbouring bins** of one Hann periodogram over 2m + 1 bins: about 2m + 1 averages if bins are
independent (Hann makes neighbours correlated: effective number lower, printed). Resolution ≈ (2m + 1) f_s/N.

4.6 **Time-frequency trade.** Morlet wavelet ψ(t) = exp(−t²/2σ_wav²) e^{i2πft}, σ_wav = n_cyc/(2πf) [source: MNE morlet
documentation, which also gives FWHM = σ·2√(2 ln 2)]. Its spectrum is Gaussian with SD σ_f = 1/(2πσ_wav) = f/n_cyc (for
amplitude); for power (|·|²) both SDs shrink by √2 and the product is σ_t σ_f = 1/(4π), the smallest possible for any
window (Gabor). So at 20 Hz with 7 cycles: σ_wav = 55.7 ms, amplitude σ_f = 2.86 Hz; a 150 ms burst is about one wavelet
wide. Conditions: f well above σ_f so the negative-frequency side is negligible (otherwise zero-mean correction).

4.7 **The 1/64 law.** If the analytic (wavelet) output at f is circular complex Gaussian — true for any Gaussian
process, rhythm and background together, at any ratio — its power is exponential with median m = μ ln 2, so
P(power > 6m) = e^{−6 ln 2} = **2⁻⁶ = 0.015625** and mean/median = **1/ln 2 = 1.4427**. Bursts at a low rate make the
power heavy-tailed (share above 1/64); a constant-amplitude rhythm with little noise makes it narrow (share below).
Conditions: the median is the median of that process (taken per frequency over the session); the share is a time
average of correlated samples, so its sampling spread is wider than binomial (reference distribution simulated).

4.8 **Campbell's rule makes bursts and noise spectrally identical.** x = Σ_i s_i b(t − t_i), Poisson times at rate R_b,
random signs: S_x(f) = R_b E[s²] |B(f)|². White Gaussian drive of the same variance per unit time through b: the same.
Exact for second-order statistics; differences live only in higher-order statistics (envelope distribution). As
R_b × burst duration grows, the sum tends to Gaussian (central limit): no statistic can then separate them.

4.9 **Aperiodic rotation.** log₁₀S = offset − χ log₁₀(f/f_piv) + peak(f). Changing χ by Δχ changes band power at f by
−10 Δχ log₁₀(f/f_piv) dB: negative below the pivot, positive above. Relative power subtracts the total's change and can flip
signs. A flank line through f₁ < band < f₂ removes any change that is linear in log f — exactly what a rotation or offset is
— and leaves the peak (less any peak inside the flanks: a wide peak is under-read).

4.10 **Coherence bias.** Coherency C = Σ_tr X_tr Y*_tr / √(Σ|X|² Σ|Y|²); for independent Gaussian signals E|C|² = 1/N_tr
(exact for N_tr single-taper trials). Shuffling trials of one channel gives the same level: the trial-shuffled rival.
**Zero-lag mixing:** x = s + n₁, y = a s + n₂ (instant, volume conduction) gives a real cross-spectrum: C real, Im C = 0
in expectation; a true coupling with delay τ_d gives phase 2πfτ_d, Im C ≠ 0; a true coupling at zero delay gives Im C = 0
too [source: Bastos & Schoffelen 2016, which states the price: missing "true interactions occurring at near zero-phase"].

4.11 **Pixels.** M pixels tested at α: expected false pixels αM; with correlated pixels the chance of ≥ 1 is high but
below 1 − (1 − α)^M. Bonferroni controls it at α conservatively; a cluster-mass permutation controls the family-wise rate
under exchangeability [source: MNE background statistics tutorial].

4.12 **Spikes in the field band.** A spike train of rate R and waveform u(t) adds R|U(f)|² (Poisson; Campbell again);
|U(f)|² of N3's template is broad to kilohertz, so after a 300 Hz low-pass a tail remains in 80–200 Hz that grows in
proportion to R and has no peak.

---

## 5. The world, exact answers, pilot numbers

**World: the runner's shoe pod** (proposed; entered in neuro-terms.md). A club runner clips a small motion sensor to one
shoe; it stores the shoe's up-and-down acceleration (m/s²) many times a second. The coach downloads a session and asks:
*did she hold the stride rate the whole time, or only in bursts?* A steady run, a run whose stride force waxes and wanes
(uneven ground, tiring), and an interval session of short sprints with walking between can give the same spectrum with
the same stride band. The coach averages laps (Welch), reads one stretch through several gentle weightings (tapers),
sees the shoe's irregular fidgets — kerbs, shuffles at a crossing — as a background with more slow movement than fast
(aperiodic); two pods on the two shoes of the same runner agree perfectly at zero lag although neither shoe drives the
other (mixing); a short reading window catches the start of a sprint but cannot tell 1.40 from 1.45 strides per second,
a long one can and smears the start. **Where it stops:** a field potential has no runner and no intended rate; many
sources add and partly cancel; nothing in the world corresponds to the aperiodic exponent's possible physiological
meaning. All numbers invented. Checked against the worlds list (no water, clock, ruler, microphone, jar, soup, light,
gauges, corridor, till roll, pavement sensor — the pod is on the shoe and senses one person's foot, not passers-by;
stadium crowd wave is a different motion) and the repository ("shoe pod", "stride" as a running word nowhere; treadmills
appear only as a machine fleet in meta-scale.jsx; N1's wristband is a stimulator, not a sensor of steps).

**Recording world** (all [choice] unless marked; seeds 1–3 in pilots, never printed).
- E1: f_s = 1000 Hz, T_rec = 4 s (and 16 s). Background AR(1), pole .97 (Lorentzian, knee near 4.8 Hz), or the same pole
  doubled (falls as 1/f⁴ above the knee, the steep case echoing Miller et al.'s χ ≈ 4); two AR(2) resonances at 18 and
  22 Hz, pole radius .996, gain .35. Exact density known (§4 code `true_psd`).
- E2: f_s = 1000 Hz; trials of 1 s cut from the middle of 3 s; 20 Hz kernel with Gaussian envelope of FWHM τ_b = 150 ms
  (Shin's range 145–167 ms); drive: Poisson ±1 impulses at R_b per s (bursts) or white Gaussian of equal variance (the
  Gaussian rhythm); a steady rhythm (constant amplitude, random phase per trial) as third generator in the finals;
  background 1/f² Gaussian; rhythm and background scaled to a stated ratio of power in 15–29 Hz. Morlet power 15–29 Hz,
  7 cycles (Shin's figure-1 caption), threshold 6 × median per frequency over the session.
- E3: f_s = 500 Hz, 60 s sessions; aperiodic (f/20 Hz)^−χ with offset; alpha peak Gaussian in log₁₀ power, height .5,
  SD 1.2 Hz at 10 Hz; Welch 2 s Hann, half overlap.
- E5: 20 kHz stand-in, N3's template (width 0.6 ms) for 5 near cells, troughs 50–150 µV, Poisson rate R; 1/f² field of
  40 µV r.m.s. in 1–300 Hz; 8th-order Butterworth low-pass at 300 Hz forward-backward; kept at 1 kHz.

**Exact numbers** (§4): 5.570 dB, −2.507 dB; 2⁻⁶ = .015625; 1/ln 2 = 1.4427; χ²-SDs 2.73 / 2.04 / 1.70 / 1.14 dB;
σ_wav(20 Hz, 7 cycles) = 55.7 ms.

**Pilot E1** (`pilots/pilot_estimators.out`, 100 records × 3 seeds; SD here is *within* a record over 50–70 Hz, which
understates averaged arms because neighbouring estimates correlate — finals compute it across records per frequency):
| arm | SD dB | two peaks seen | arm | SD dB | two peaks |
|---|---|---|---|---|---|
| periodogram rect | 5.39–5.52 | 1.00 | multitaper NW 2 (3 tapers) | 2.60–2.64 | 1.00 |
| periodogram Hann | 5.42–5.52 | 1.00 | multitaper NW 3 (5) | 1.93 | .99 |
| Hann, 16 s records | 5.45–5.71 | 1.00 | multitaper NW 4 (7) | 1.57–1.60 | .98–.99 |
| Welch 2 s | 2.61–2.70 | .99–1.00 | multitaper NW 8 (15) | 1.01 | .20–.25 |
| Welch 1 s | 1.59–1.60 | .88–.94 | smoothed m 2 / 4 / 8 | 2.5 / 1.8 / 1.25 | .95–.98 / .89–.90 / .06–.10 |
| Welch 0.5 s | 1.02–1.03 | .19–.23 | | | |
Periodogram bias −2.45 to −2.57 dB (exact −2.51). Steep background (`pilot_estimators_steep.out`, seed 1, and a 50-record
check at 200–400 Hz): rect +7.5 dB, Hann −2.5 (its log bias), Welch 1 s −0.3, **multitaper NW 4 +2.7 dB** (higher-order
tapers leak on a 1/f⁴ slope; a finding to check, not yet a claim).

**Pilot E2** (`pilots/pilot_bursts.out`, 40 trials per session, seeds 1–3; b = bursts, g = Gaussian):
| R_b /s | ratio | share > 6×median b | g (1/64 = .0156) | mean/median b | g (1.443) | events/trial b | g |
|---|---|---|---|---|---|---|---|
| 1.5 | 4 | .228–.263 | .020–.023 | 4.7–6.6 | 1.45–1.49 | 1.25–1.48 | .57–.78 |
| 1.5 | 1 | .085–.112 | .012–.022 | 2.0–2.3 | 1.43–1.48 | 1.25–1.65 | .68–.85 |
| 1.5 | .25 | .024–.052 | .008–.015 | 1.49–1.79 | 1.41–1.48 | .93–1.07 | .57–.85 |
| 6 | 4 | .048–.081 | .008–.018 | 1.76–1.98 | 1.36–1.46 | 1.00–1.23 | .55 |
| 25 | 4 | .020–.035 | .010–.017 | 1.45–1.55 | 1.38–1.42 | .60–.95 | .23–.53 |
Band power ratio b/g .87–1.10; averaged-spectrum band ratio .76–1.33 (40 trials: noisy; finals use more). 17.3 processor s.

**Pilot E3** (`pilots/pilot_aperiodic.out`, 20 sessions per condition, seeds 1–3; change from base, dB):
| change | band α | relative α | relative 30–45 | flank α | fit α |
|---|---|---|---|---|---|
| χ 2.0 → 1.7 | −0.80 to −0.98 | +2.11 to +2.32 | +3.76 to +3.97 | −0.02 to +0.09 | −0.16 to +0.20 |
| offset +3 dB | +2.92 to +3.07 | −0.16 to +0.04 | −0.12 to +0.11 | −0.08 to +0.06 | −0.24 to +0.03 |
| peak +3 dB at centre | +2.13 to +2.27 | +1.95 to +2.08 | −0.30 to −0.09 | +1.90 to +1.92 | +2.75 to +2.90 |
Session SD of the flank rule .24–.40 dB, of the fit .37–.50 dB (the fit is noisier per session).

**Pilot E5** (`pilots/pilot_spikeleak.out`, seeds 1–2): 80–200 Hz ×1.1–1.2, 1.4–1.5, 1.8–2.1, 2.5–3.1, 4.0–4.9 at
R = 2, 5, 10, 20, 40 Hz; 4–30 Hz within 0.5 %. 0.8 processor s.

Pilots so far: about 60 processor seconds, peak memory not measured (`/usr/bin/time` absent; arrays under 50 MB by
construction; stage 2 measures with Python's tracemalloc and prints it).

**What came out otherwise** (and will be said on the page if it holds): the event rule's false events in burst-free
rhythms; multitaper's leakage on a steep slope; the flank rule's tie with the fit.

---

## 6. The experiment plan, fixed beforehand

**Seeds.** Pilots 1–3 (done). Settings seeds 901–905 (E2's reference distributions only). Finals 2601–2620 (100 × row +
run). Programs' SHA-256 written here before the finals run; run once.

**E1 — estimators** (finals: 5 worlds × 200 records of 4 s, both backgrounds; 30 records of 16 s per world).
Arms: periodogram rect, Hann; Hann 16 s; Welch Hann 50 % overlap segments 0.5, 1, 2 s; multitaper NW 2, 3, 4, 6, 8
(N_tap = 2NW − 1, non-adaptive); smoothed Hann periodogram m = 1, 2, 4, 6, 8; zero-padded Hann (4×). Scores: SD of
10 log₁₀(Ŝ/S) across records, per frequency, averaged over 50–70 Hz; mean error 2–100 Hz; mean error 200–400 Hz (steep
background, leakage); share of records with the 18/22 Hz pair seen as two (dip ≥ 1 dB below the lower maximum); "two
peaks at matched spread": each arm's share interpolated at SD = 1.6 dB along its list.
Lines: **E1-a** periodogram SD within 3 % of 5.570 dB and mean within 0.15 dB of −2.507, at 4 s *and* 16 s.
**E1-b** multitaper SD within 10 % of the χ² value for its N_tap at NW ≥ 3 (lower if tapers are not independent: printed).
**E1-c** at SD 1.6 dB: multitaper two-peak share − Welch ≥ +.03, interval over worlds above 0.
**E1-d** smoothed periodogram within .05 of Welch at SD 1.6 dB (the simple rival as good).
**E1-e** steep background, 200–400 Hz: rect ≥ +5 dB above Hann's log bias; Hann and Welch within ±1 dB of their
expected log bias; multitaper NW 4 printed (pilot +2.7 dB; "leaks on steep slopes" is said only if ≥ +1 dB).
**E1-f** padded 4× Hann: SD and two-peak share equal to unpadded within .02 (padding adds nothing).

**E2 — bursts or sustained** (main). Grid: R_b ∈ {1, 2, 4, 8, 16, 32} per s, τ_b = 150 ms, ratio ∈ {4, 1, 0.25}.
Sessions of 20 trials of 1 s. Reference: 500 Gaussian sessions per ratio on settings seeds → 95th percentile per
statistic (one-sided above for share, mean/median, event count; two-sided for band power and peak width). Finals: 100
bursty sessions per cell, 100 fresh Gaussian and 100 steady sessions per ratio. Statistics: band power; averaged-spectrum
peak FWHM (Hz); events per trial (6 × median local maxima, 15–29 Hz); share of time above 6 × median at 20 Hz;
mean/median power at 20 Hz. Check: phase-scrambled surrogates (19 per session) on 20 bursty and 20 Gaussian sessions at
R_b = 2, ratio 1.
Lines: **E2-a** band power and peak width: "bursty" verdicts in bursty sessions ≤ .10 in every cell (blind).
**E2-b** Gaussian sessions: share within 10 % of 1/64 and mean/median within 3 % of 1.4427 at every ratio.
**E2-c** Gaussian sessions: event rule ≥ 0.3 events per trial at every ratio.
**E2-d** share test, R_b ≤ 2 and ratio ≥ 1: power ≥ .90; at R_b = 32: power ≤ .20 at every ratio. Event-count test and
mean/median test powers printed beside, with 95 % intervals (Wilson) on every share.
**E2-e** fresh Gaussian sessions: rejection rate of each test within [.02, .10].
**E2-f** steady rhythm, ratio 4: share < 1/64 and mean/median < 1.4427.
**E2-g** surrogate thresholds within ±15 % of the Gaussian-reference thresholds; verdicts agree in ≥ 90 % of the 40.

**E3 — rhythm or background** (5 worlds × 50 sessions per condition). Conditions: base; χ 1.7; χ 2.3; offset +3 dB;
peak +3 dB at centre; peak −3 dB; χ 1.7 with peak +3 dB; wide peak (SD 3 Hz) base and +3 dB. Measures as pilot plus band
power in theta/beta/gamma. Lines: **E3-a** χ-only: band α |Δ| ≥ 0.5 dB and relative 30–45 Hz ≥ +2 dB; flank and fit
95 % t intervals (over worlds) inside ±0.3 dB. **E3-b** offset-only: band within 0.2 dB of +3; relative, flank, fit
inside ±0.3. **E3-c** peak +3: fit within 0.5 dB of +3; flank ≥ +1.5; band α ≥ +1.5. **E3-d** share of single
session-pairs with |Δα| > 1 dB under χ-only, every measure, printed. **E3-e** wide peak: flank under-reads (flank Δ <
0.6 × fit Δ) — may come out otherwise.

**E4 — coherence** (exact plus 2,000 simulated sets per case): E|C|² for independent signals at N_tr = 5, 10, 20, 50, 100
within 10 % of 1/N_tr (**E4-a**); trial-shuffled level equal to it within 10 % (**E4-b**); zero-lag mixing a = 0.5:
|C| ≥ .4 with |Im C| mean below its independent-signal level (**E4-c**); 5 ms lagged coupling at 20 Hz: Im C mean above
the independent level (**E4-d**); zero-lag true coupling: Im C at the independent level (**E4-e**, the price).

**E5 — spikes in the field band** (5 worlds): 80–200 Hz power linear in R (R² ≥ .98) (**E5-a**); 4–30 Hz within 1 %
(**E5-b**); excess over 60–250 Hz has no point more than 1.5 × a fitted smooth (quadratic in log-log) curve (**E5-c**);
a 50 Hz gamma rhythm arm exceeds it by ≥ 3 × at its peak (**E5-d**).

**E6 — a filter makes a rhythm**: pink noise band-passed 8–12 Hz: share above 6 × median within 10 % of 1/64 (**E6-a**).

**E7 — pixels** (200 null data sets, 2 conditions × 20 trials, 30 frequencies × 100 times of smoothed noise; 500
permutations): share of pixels below .05 within [.04, .06] (**E7-a**); data sets with ≥ 1 such pixel ≥ .8 (**E7-b**);
Bonferroni and cluster-mass FWER each ≤ .08 with Wilson interval (**E7-c**); with a planted effect (one blob), cluster
power ≥ Bonferroni power + .2 (**E7-d**).

**Equal freedom.** E1: every arm's dial swept over the listed values; if a best value lies at a list end, widened for all
before the finals (printed). E2: every statistic gets its reference from the same Gaussian sessions. E3: measures have no
tuned settings; the flank and exclusion bands are fixed here.
**What could come out otherwise:** E1-c may not be settled (pilot gap .05 to .10); E1-b may fall short (colored
spectrum); E2-c depends on the background's slope; E2-d at ratio 1 may fall below .90 with 20 trials; E3-e unknown;
E4-c depends on noise share; E7-b depends on smoothing.
**Budget.** 30 processor minutes for finals and checks, ask at 25 (estimate about 20: E2 about 12, E1 about 3, E7 about 3).
One world of E2 is timed before the rest. All jobs through small.sh with timeout 590 and saved per world.

---

## 7. Drawings (every object and process the page names)
| # | Shows (labels) | Section |
|---|---|---|
| D1 | electrode in cortex (schematic, not to scale); field band; five single trials with brief 20 Hz events marked by time; their trial average as a smooth band; "average" arrow | 1 |
| D2 | shoe pod on a shoe; three sessions' traces (steady, waxing, intervals) and one shared spectrum | 2 |
| D3 | pipeline samples → window → DFT → |X|² → ÷ f_s Σw² → one side ×2 (not DC/Nyquist) → µV²/Hz; tone branch ÷ Σw × 2 → µV | 3 |
| D4 | off-bin tone through rectangular and Hann windows: time weights and spectral windows (main lobe, sidelobes) | 3 |
| D5 | padded grid vs longer record as dots; one bin's coefficient as a point in the complex plane, its squared length's exponential histogram, 5.57 dB marked | 3–4 |
| D6 | Welch: trace, half-overlapping Hann segments, their spectra stacked, average | 5 |
| D7 | five Slepian tapers over one record; their spectral windows inside ±W; the box T_rec × 2W ≈ 2T_recW − 1 tapers | 5 |
| D8 | spectral windows of Welch 1 s, multitaper NW 4, smoothed m 4 at the same spread, two peaks 4 Hz apart beneath | 5 |
| D9 | time-frequency plane tiled: short STFT, long STFT, Morlet (tile areas equal, shapes differ) | 6 |
| D10 | Morlet wavelet: Gaussian envelope, carrier, n_cyc, σ_wav, FWHM; sliding along a trace; output arrow (amplitude, phase) | 6 |
| D11 | wavelet hanging over the record's end; cone of influence shaded on a TF map | 6 |
| D12 | burst shape b(t); drive A sparse ±1 impulses, drive B Gaussian noise; both through b; identical spectra (Campbell's rule) | 7 |
| D13 | power at 20 Hz against time for steady / Gaussian / bursts with 6 × median line; three distributions; 1/64 marked | 7 |
| D14 | event rule on a TF map: threshold per frequency, local maxima, events marked, two in a burst-free trial | 7 |
| D15 | surrogate test: trials → FFT → scrambled phases → inverse → statistic → reference histogram; observed value | 7 |
| D16 | log-log spectrum = line (offset, χ) + bump (height, width); rotation about 20 Hz; band boxes with their changes | 8 |
| D17 | flank rule (flanks 5–7, 13–15 Hz, line, residual) and fit (2–45 Hz, 6–14 Hz excluded) on one spectrum | 8 |
| D18 | electrode beside a cell (schematic); spike waveform; its broad spectrum; 300 Hz low-pass; tail in 80–200 Hz; a gamma peak beside | 9 |
| D19 | band-pass → analytic signal as rotating arrow (amplitude, phase); broadband noise in, rhythmic-looking band out | 10 |
| D20 | coherence: per-trial cross-spectrum arrows averaged (aligned / random / few trials); one source to two electrodes (zero lag, real axis); imaginary part | 10 |
| D21 | TF map as pixel grid; per-pixel tests; clusters; label permutation → largest-cluster reference histogram | 11 |
| D22 | decision chain: question → what must be resolved → window/estimator → reference → claim | 12 |
Plots of results (E1 two-peak share vs spread, E2 power by rate and ratio, E3 changes by measure) come after the
drawings that explain the thing. Colours: amber = rhythm/peak, charcoal grey = background/aperiodic, a lighter amber =
bursts' events; the same mapping in every drawing and lab. Labels on lines of their own; checked at 390/32, 768/32,
1280/16.

## 8. Labs (each plays at once; controls under the visual)
- **Lab A — Does a bright band mean a sustained rhythm?** (blueprint triptych). Raw trace, spectrum, spectrogram (Morlet)
  side by side. Controls: burst duration (100 ms … continuous, mean power fixed), window (wavelet cycles 3–15), aperiodic
  background level. Readouts: band power, share above 6 × median against 1/64, event count. Live JS with a fixed seed;
  raw trace always shown.
- **Lab B — How much does one spectrum shake?** 20 overlaid estimates and the true density. Controls: estimator
  (periodogram / Welch / multitaper / smoothed), its bandwidth dial, record length (4 s / 16 s). Readouts: spread (dB), two
  peaks seen (share). Data precomputed by the E1 program; check_claims compares lab data with the table.
- **Lab C — Did the rhythm change, or the background?** Expected spectrum (analytic, plus one noisy session).
  Controls: exponent, offset, peak height. Readouts: band α, relative α, relative 30–45 Hz, flank rule, fit. Same
  formulas as E3's program (tested equal).
- **Lab D — How much coherence is there in nothing?** Controls: trials (5–200), mixing share. Readouts: |C|, its
  trial-shuffled level, Im C. Live JS (seeded).

## 9. Practice (answers not in the body; scanned at stage 2)
1. *(warm-up, world)* The coach wants to tell 1.40 from 1.45 strides per second in one session: what record length at
   least, and how many tapers fit a half-bandwidth of 0.02 Hz in a 300 s session?
2. *(core, units — topic note)* A 2 s record at 1,000 Hz, periodic Hann, |X| = 3,000 µV at the 10 Hz bin: the tone's
   amplitude, and the density value if it were noise; say which is meaningful and why.
3. *(main, blueprint)* A synthetic burst hidden in noise (program supplied, different seed and rate): analyse with two
   windows (3 and 12 cycles), report settings and resolution, decide bursty or not with the share test and surrogates.
4. *(core)* A study reports "alpha fell, gamma rose" with a flatter spectrum. Which two numbers would you compute first,
   and what result would show no rhythm changed?
5. *(core)* Coherence .35 at 20 Hz from 8 trials: compare with the level independent signals give; what would you add?
6. *(core)* Choose wavelet cycles for a temporal FWHM of 200 ms at 6 Hz and at 60 Hz; give each one's spectral width.
7. *(code)* Change multitaper NW from 2 to 6 in the program; predict and measure the spread and the two-peak share.
8. *(deeper)* A 40 × 250 TF map, 5 % per pixel: expected false pixels; why the chance of at least one is not
   1 − .95^10000; what a cluster test does and does not tell.
(None of these numbers is computed in the body; checked at stage 2 against page, outputs, labels and lab states.)

## 10. Symbols (block appended to neuro-terms.md; not yet agreed)
Taken over: *f*, Δ*f* (N6), *f_s*, *f_N*, ℓ, *x*[ℓ] (N8), *H*(*f*), *f_c*, the band, Campbell's rule, causal /
forward-backward (N7), *S_V*(*f*) as the family for densities (N6), *K* is **not** used for tapers (N18's spike count),
Δ*t* the window (wave four), *R* firing rate (round 3), N_tr trials (N18), σ_bg (N3).
New: **S_x(f)** density of signal x (µV²/Hz), **Ŝ** an estimate; **T_rec** record length (s) (*T* is N3's threshold);
**W** half-bandwidth (Hz) and **NW** = T_rec·W (N5's *W*(x) is a function: flagged); **N_tap** number of tapers;
**n_cyc** wavelet cycles, **σ_wav** (ms) and **σ_f** (Hz) wavelet SDs; **χ** aperiodic exponent (bare; N20 uses χ with
subscripts — flagged), "offset" in words; **f_piv** pivot; **R_b** burst rate (per s), **τ_b** burst FWHM (ms);
**C** coherency, |C| coherence, Im C; words: the counted rule (band power), relative band power, the flank rule, the
peak-width rule, the event rule (6 × median), the share above 6 × median, the 1/64 law, the Gaussian rhythm, the steady
rhythm, bursts, the trial-shuffled level, the smoothed periodogram, record longer, zero padding.

## 11. Prerequisites and links
Prerequisites (catalogue): **Sampling, Aliasing and Quantization in Neural Recordings**; **Complex Numbers, Fourier &
Laplace Transforms**. Catalogue edit to consider (coordinator): add **Spike Trains, Local Field Potentials & Neural
Population Activity** (the LFP itself) — the page links it at first use either way.
Links in at first use: Signals and Systems for Neuroengineering; Neurons, Synapses & Neural Signaling; Audio Sampling,
Spectrograms & Speech Data Pipelines; Hypothesis Testing & Confidence Intervals; Multiple Comparisons (Bonferroni,
Holm-Bonferroni, Benjamini-Hochberg FDR); Physical Units and Circuit Foundations for Neural Engineering (dB).
Links out: Neural Oscillations & Attention in the Brain; State Estimation and System Identification for Neural Dynamics;
Neural Information Measures and Communication Metrics; EEG, Event-Related Potentials and MEG Measurement (title to be
checked against the catalogue at stage 2); Neural Recording Noise, Referencing, Grounding and Interference; Intracranial
Recording: ECoG, Depth Electrodes and High-Density Probes.

## 12. Neighbouring designs read
Published pages: N7 (systems.jsx: §4 H(f), §6 causal/zero-phase, Campbell's rule), N8 (neuro-sampling.jsx §10 forward
note) and its research.md, N18 (spike-trains.jsx §7 forward promise), Fourier lesson §6–8, audio-sampling §5–7 headings.
Wave four rows 23, 24, 25, 27: no research.md existed at 27 Dec 12:30; to be read when they appear (row 27 especially, to
fix the coherence / common-input border).

## 13. Claim ledger
| Claim | Source | How read |
|---|---|---|
| beta events: 15–29 Hz, local maxima > 6× median; durations 167/145/153 ms, spans 8.6/10.6/8.9 Hz; "<4 beta events" per 1 s; "often misinterpreted as a sustained rhythm"; MEG 600 Hz, mouse LFP 30 kHz → 1000 Hz; 7-cycle Morlet in Fig. 1 caption | Shin et al. 2017 eLife 6:e29086, Europe PMC full text PMC5683757 (first 100,000 characters) | text (XML via Europe PMC REST); elifesciences.org did not render (no refusal); figures not seen |
| gamma rhythm narrowband ~20 Hz wide, 30–80 Hz; high gamma broadband, tracks spiking; size study; spike-triggered broadband power above ~100 Hz; low-rate sites still change | Ray & Maunsell 2011 PLoS Biol 9:e1000610 (journals.plos.org) | text, first 100,000 characters |
| power law χ ≈ 4 from 80 to 500 Hz, knee ~75 Hz, broadband shift with activity, shape unchanged | Miller et al. 2009 PLoS Comput Biol 5:e1000609 | text |
| coherence definition, sample-size bias, field spread zero lag, Im C/PLI price, common reference, common input, SNR | Bastos & Schoffelen 2016 Front Syst Neurosci 9:175 | text, first 100,000 characters |
| aperiodic and periodic parameters conflated by standard methods | Donoghue et al. 2020 Nat Neurosci 23:1655, abstract via Europe PMC search | abstract only; full text returned HTTP 500 once, not retried by another route |
| specparam/FOOOF defaults (peak_width_limits (0.5, 12), peak_threshold 2.0 SD, min_peak_height 0, aperiodic_mode 'fixed'), knee form 10^b/(k + F^χ), algorithm steps | fooof-tools.github.io (API page, tutorials 3 and 5) | text |
| Morlet σ = n_cycles/(2πf), FWHM = σ·2√(2 ln 2), default 7 cycles | MNE mne.time_frequency.morlet documentation | text |
| psd_array_multitaper defaults (bandwidth 8·sfreq/n_times, low_bias "more than 90% spectral concentration") | MNE documentation | text |
| welch defaults (window, half overlap, scaling 'density' V²/Hz) | SciPy documentation (online is newer than the installed 1.16.2; local defaults checked at stage 2) | text |
| dpss NW definition | SciPy documentation | text |
| multitaper 2K degrees of freedom, jackknife, periodogram "does not improve" with more samples | nitime documentation, multitaper example | text |
| cone of influence (e-folding time, edge power drops by e⁻²); Morlet ω₀ = 6 gives Fourier period 1.03 s | Torrence & Compo 1998 BAMS 79:61–78, paos.colorado.edu PDF, pp. 67–68 | text extracted from the PDF (scratchpad copy, deleted at stage 2) |
| FWER, Bonferroni, FDR, cluster mass, "no further inference on the cluster (e.g., peak location)" | MNE background statistics tutorial | text |
| Cohen 2019 (Morlet FWHM) | Europe PMC: not in PMC, subscription only | not read; no claim |
| Prerau et al. 2017 (multitaper) | Europe PMC full text HTTP 500 | not read; no claim |
| FieldTrip cluster tutorial | page returned only a redirect | not read; no claim |
| everything simulated | ours | [ours] |

## 14. Open questions
1. Symbols W and χ (flagged clashes) — coordinator's ruling.
2. Coherence border with row 27 — mine: measurement artifacts (bias, zero-lag mixing, reference); row 27: common input vs
   coupling. To confirm when row 27's design exists.
3. Is the steady generator in E2 wanted, or does it distract? (I keep it: it shows the share can fall below 1/64.)
4. Catalogue: add Spike Trains, Local Field Potentials & Neural Population Activity as prerequisite?
5. The section count is high (12 + answer). If the design review asks for cuts, §11 (pixels) moves to a "Deeper" part and
   E7 shrinks to lines a and c.

---

## Response to design review (round 26)

Where this section and the text above differ, this section rules (the text above is the stage-1 record).

1. **Biases** in §4.3 corrected to −0.76 / −0.45 / −0.32 / −0.15 dB for 3 / 5 / 7 / 15 averages.
2. **1/64 law with its median.** §4.7 and answer point 2 now read: the share is 2⁻⁶ *for the process's true median*;
   with a median taken from one session the share scatters (the finals print its per-session SD at each ratio), which is
   why every verdict uses the simulated reference distribution. E2-b is judged on the mean over the 100 fresh Gaussian
   sessions with its 95 % t interval; the per-session SD of the share is printed beside E2-d.
3. **Multitaper leakage.** E1-e now measures each arm against its own expected log bias (Hann −2.507, multitaper NW 4
   −0.32 dB for 7 tapers, Welch by its own simulation on the shallow background where leakage is absent). The program
   prints the concentration ratios for NW 2–8 and adds the arm **multitaper NW 4, low-bias** (only tapers with
   concentration ≥ .99). The finding is printed only if the full arm's excess is ≥ +1 dB *and* the low-bias arm's
   excess is smaller; the explanation (sidelobes of tapers that do not reach zero fall 6 dB per octave against a 1/f⁴
   background falling 12) is then printed marked [ours]. Otherwise nothing is said about multitaper leakage.
4. **Answer numbers** follow the pilot tables until the finals replace them: rect +7.5 dB against the truth (about 10 dB
   above Hann's log bias), events per trial .57–.85 (Gaussian) against .93–1.65 (bursts) at R_b = 1.5; point 4 is restated
   from E2-d at R_b = 32 with its interval, "settled" only if the interval supports it. The page reads every number from
   the finals.
5. **Symbols:** W_hb (Hz) with NW = T_rec·W_hb defined once; χ_ap; Ŝ_x(f) always with subscript and argument; N_pix;
   "the median" (med in formulas); C accepted; significance level in words ("at the 5 % level"); Euler's constant in
   words (0.5772); ν_dof or words for degrees of freedom. neuro-terms.md block amended (round 26 recorded there).
6. **Evidence.** Shin: each duration and span carries its dataset as the full text ties them (human detection MEG, mouse
   detection LFP, human attention MEG; primary somatosensory cortex per the abstract); "macaque" removed (not in Shin).
   Ray & Maunsell: two rhesus macaques, V1, static gratings of six sizes, 10×10 array; "about 20 Hz wide", "30–80 Hz",
   "above ∼100 Hz" each with that condition. Torrence & Compo's 1.03 s is **dropped** (not needed); the cone-of-influence
   definition stays (read in the text, p. 67). Donoghue 2020: "[source: abstract]", nothing beyond it.
7. **N3's template** is copied byte for byte from `public/learn-code/signalling/stairwell.py` into `world.py`; a test
   compares the function source text and its output with the published file. Width 0.6 ms is described by its
   trough-to-peak, 0.565 ms (measured by the program on a 1 µs grid and printed).
8. **Steady rhythm** is matched in band power only; D12, Lab A and the answer say "identical spectra" only for bursts and
   the Gaussian rhythm; the steady rhythm's averaged-peak FWHM is printed beside the other two.
9. **Pixels** move to a "Deeper" part after the answer (with D21 and practice 8); E7 keeps lines a and c only.
Rulings taken: steady generator kept; row 27 owns PPC and spike-field coherence (linked only); Spike Trains is a
catalogue prerequisite (coordinator's edit; the page links it at first use).

## Finals frozen (27 Dec 2026, before the run)

Programs in `public/learn-code/spectral/`, SHA-256 as run:
```
aff8d896e4ff73c197eef77ae94f3ee1cdc34d138c30d039fbe4bcf880befa6d *world.py
8f1ccf4af4593f8f2aa767bc83ed66e7e7ab4b77c3c45a7a160c448f706ae943 *spikeshape.py
e72a80e068d971f5f2a79ecdaa58234d0452e9ec09bb1f6a17805176fb94a052 *estimators.py
5180534bb3b5c0270c228e2cf5bd83c2ae1b704028033772945be49dcbfa69fd *bursts.py
07fccf38973c78ce365bced5508e64557d6a7ccbd0c88270aea247622b6f92d6 *aperiodic.py
2c4ec22f17ef03e624ee1e6709c75fffc473833c07dac212cac470b092690572 *extras.py
d9686ac2f4a40a3365e12ffd6648c008dd80ca5312a30f81511011e3246618a6 *judge.py
```
Seeds: E2 reference 901–905; E2 bursts 2601–2606 (one per rate 1, 2, 4, 8, 16, 32 per s); E2 controls 2607; E2
surrogates 2608; E4, E6, E7 2609; E1 worlds 2611–2615; E3 worlds 2616–2620; E5 worlds 2621–2625.
Smoke runs on seed 1 only (not finals; timing): E2 reference 300 sessions 20.1 processor s (2.5 ms a trial, 10 MB
traced); E1 one world 7.5 s (85 MB); E3 one world 1.5 s; E4 20.7 s; E5 0.3 s; E6 0.0 s. Projected finals about 6 to 7
processor minutes (E7 not timed: estimated under 1 minute). Running total before finals, stage 1 and smoke runs: about
2 processor minutes.
Two lines were made precise after the seed-1 smoke run, before any final seed was opened, and the page says so:
**E1-f** "SD within 2 % and two-peak share within .02" (the design's "within .02" did not say how the dB spread
was meant); **E4-e** "true zero-lag coupling: mean |Im C| not above the independent level" (the smoke run showed it
falls below, because a strong coupling shrinks the imaginary scatter; the design's "at the level" would have failed for
a reason that is not the point). The low-bias arm keeps tapers with concentration ≥ .99. E5-d is judged as "the density
with the 50 Hz rhythm at least 3 × the density without it, somewhere in 45–55 Hz" (fixed here, before the run).

## Finals (run 27 Dec 2026, once; 590 processor seconds; output verbatim in public/learn-code/spectral/finals.txt)

26 of 29 lines passed; **E1-d, E2-a and E5-c failed** and are printed as failed on the page.
- E1-d: at a spread of 1.6 dB the smoothed periodogram kept the two peaks apart in .358 of records against Welch's .706
  (difference −.348 [−.424, −.272]): the simple rival is worse here, not level.
- E2-a: peak width stayed at most .10, but band power flagged up to .41 of bursty sessions (R_b = 1, ratio 4), too low
  about as often as too high. Seen after the finals: band power's average is the same (Campbell) but its session-to-session
  scatter is about twice the Gaussian rhythm's for rare bursts; the two-sided test picks up that scatter.
- E5-c: the largest point of the spike excess stood 4.79 × above its smooth fit. Seen after the finals: it sits at 63 Hz,
  where the field (0.31 µV²/Hz) is about 17 × the excess (0.018), so the difference of two estimates is mostly scatter.
- E1-e passed and the multitaper leakage finding is printed: all 7 tapers +3.45 dB above their expected log error, the 6
  tapers concentrated ≥ .99 +0.88 dB.
After the finals one printed text of judge.py was corrected ("10 %%" printed as such); the runs were restored from
raw-runs.json (record folder) and judge.py re-run: results.json identical apart from that line text. judge.py's new
SHA-256 is in ledger-row-proposal.json. Raw per-run outputs of every printed number: raw-runs.json (record folder; the
lab traces of E1, which results.json holds, are left out of it). Running total of processor time: about 12 minutes
(stage 1 and smoke runs about 2, finals 9.8, practice and library checks under 1).

## Drawing plan (full pass, Dec 2026)

| object / process | views it needs | drawing before this pass | added or changed in this pass |
|---|---|---|---|
| electrode in cortex, single trials, averaged power | thing itself, comparison | TrialsFigure | cells clipped to the slab's outline (clipPath) so no dendrite crosses its edge |
| the runner's shoe pod and three sessions | thing itself, comparison | ShoeFigure (the shoe a seven-point polygon, the pod a box) | a real running shoe from the side (outsole with tread, foam midsole thicker at the heel, upper with heel counter, collar, tongue, toe box, laces) with the pod clipped to its laces along the lace line |
| samples → window → DFT → density | process, flow | PipelineFigure (thumbnails of the data at each step) | — |
| window shapes and leakage; padding vs recording longer | comparison | WindowFigure, SpreadFigure | — |
| Welch segments, Slepian tapers, side lobes | process, comparison | WelchFigure, TaperFigure, LobesFigure | — |
| time-frequency tiles, Morlet wavelet, cone of influence | process | TilesFigure, MorletFigure, EdgeFigure | — |
| two generators with the same spectrum; power, events, surrogates | process, comparison | GeneratorFigure, PowerFigure, EventFigure, SurrogateFigure, BurstPowerFigure | — |
| aperiodic line and peak; band boxes | data plot | LogLogFigure | — |
| four changes that all lower alpha power (Donoghue et al. Fig. 1c) | comparison (changed case) | none (the conflation was one abstract sentence) | **AmbiguityFigure**: four small log-log spectra, each baseline vs one change (peak lower, peak moved, whole spectrum lower, line flatter), with the computed 8–12 Hz change printed under each |
| flank rule and fitted line | process | FlankFigure, ChangesFigure | — |
| spikes leaking into the field band | thing itself, data plot | SpikeLeakFigure | — |
| filtered noise making a phase | process | PhaseFigure | — |
| coherence as averaged arrows | maths | CoherenceFigure | — |
| field spread: one source, two electrodes, reference | thing itself, flow (field through tissue), comparison (two traces at zero lag) | none (only the abstract fourth arrow panel) | **FieldSpreadFigure**: an active patch of pyramidal cells, nested equipotential contours, shanks A (near) and B (far), a surface reference, and the two recorded traces in phase |
| decision summary; many-pixel tests | relation, data plot | DecisionFigure, PixelsFigure | — |

Maths and data plots: WindowFigure, SpreadFigure, LobesFigure, MatchedFigure, PowerFigure, BurstPowerFigure,
LogLogFigure, ChangesFigure, CoherenceFigure, PixelsFigure, the labs and tables.

## Source log (full pass, Dec 2026)

| source | route and date | what it changed on the page |
|---|---|---|
| Donoghue et al. 2020, Nat Neurosci 23:1655 | Claude in Chrome, PMC8106550 (author manuscript), 29 Dec 2026 | CONFIRMS the abstract sentence already quoted and ADDS Fig. 1c's four-way ambiguity (lower peak, shifted centre frequency, broadband shift, changed exponent behind one apparent alpha drop) and the point that band power is non-zero with no rhythm; drawn in AmbiguityFigure with our own spectra and our own arithmetic. "Abstract only" removed. |
| Cohen 2019 (Morlet FWHM) | access failure, not in PMC (subscription) | Still unread; a "Not read" note in the Technical references (the FWHM convention comes from the MNE documentation). |
| Prerau et al. 2017 | Europe PMC full text HTTP 500 | Still unread; a "Not read" note; nothing rests on it. |
| FieldTrip cluster tutorial | redirect only | Still unread; a "Not read" note; section 12 rests on the MNE tutorial. |

Every source tag now names its source and links to its entry: 3 bare "[source]" tags replaced, and the tags that
already named a source (Shin, Miller, Torrence & Compo, Ray & Maunsell, Bastos & Schoffelen, the documentation) now
link to their entries.
