# N18 research and design (stage 1)

Topic id: `spike-trains-local-field-potentials-neural-population-activity`
Catalogue title: **Spike Trains, Local Field Potentials & Neural Population Activity**
Category `computational-neuroscience`, module position 18; catalogue entry in
`src/learn/data/curriculum/neural-expansion.js` (prerequisites there: *Neurons, Synapses & Neural
Signaling*; *Sampling, Aliasing and Quantization in Neural Recordings*). Short name `trains`; review
port 7734; dist folder `dist-trains`.
Record folder: this folder (`research.md`, `pilots/`). No paper copies are kept here.

Ownership (brief, wave three): what the recorded signals are **as data**: spike trains as point
processes (rate, intervals, Poisson and its failures, refractoriness), the field potential as summed
slow currents, population activity and binning. Leaves: recording physics (N3, N6, N8, published),
coding (N19), spectra (row 25).

**Spike times are taken as given** (coordinator, 27 Dec). How detections become units is taught at
*Spike Sorting, Unit Quality, Drift and Ground-Truth Validation*; this page says so once, in section 1,
links forward, and teaches no sorting. The short-interval check on a unit stays N3's (linked, not
re-taught).

---

## 1. The reader's question, and the answer in plain words

**Question.** You have spike times from one cell on 20 repeats of a stimulus, and a field trace from
the same electrode. A colleague's figure shows the cell's "firing rate" as a smooth curve with two
bumps, and says the field "reflects local activity". How much of that curve is the cell and how much
is the choice of window, and what is the field actually adding up?

**Answer (pilot form; numbers replaced by finals at stage 2).**
- **A spike train is a list of times; a rate is an estimate made from it, and the estimate has a
  timescale you choose.** Too short a window and the curve shows bumps that are only chance; too long
  and it flattens bumps that are real. The best window shrinks as trials are added (in our world about
  30 ms of Gaussian width at 5 trials, 20 ms at 20, 10 ms at 80 [ours, pilot]). No fixed width serves
  all trial counts: a 20 ms kernel was within 1 % of the best at 20 trials and 38 to 81 % worse at 80
  [ours, pilot].
- **The width can be chosen from the data, and how it is chosen depends on an assumption about the
  train.** The published bin-size method (Shimazaki & Shinomoto) assumes Poisson counts. That
  assumption is a statement about pairs of spikes *within one trial*. Choosing the width from pairs of
  spikes in *different* trials needs no such assumption, only independent repeats (derivation 4.5).
  In our pilot the two agree on Poisson trains and on trains with a 2 ms dead time; on regular trains
  (interval CV 0.5) the Poisson-based choice smoothed too much at 5 trials (33 % above the best error
  against 6 % for the cross-trial choice), and on bursty trains (CV 1.4) too little (33 % against
  15 %). With 80 trials both are within 10 % everywhere [ours, pilot; kernel family]. The published
  authors' own argument, that spikes pooled over many trials are nearly Poisson, is printed beside
  this: it is right in the limit our 80-trial rows show.
- **Poisson is a reference, not a description.** It has interval CV 1 and count Fano factor 1. A dead
  time pulls both below 1 a little (CV = 1 − dead time × rate, textbook); regular and bursty firing
  move them far; a gain that differs from trial to trial lifts the Fano factor without touching the
  intervals. Published monkey recordings find regular firing in motor areas, random in visual areas
  and bursty in prefrontal cortex [source: Shinomoto et al. 2009]. The page measures CV and the local
  variation LV, and says when CV is fooled by a changing rate.
- **The field is another measurement, not a smoothed rate.** It is the summed transmembrane current of
  many cells, dominated by slow synaptic currents, so it mostly reports *input* to the neighbourhood,
  weighted by geometry, and part of it can come from far away. A published model study found the
  firing rate a poor stand-in for its simulated field (R² 0.51) and the summed synaptic currents a good
  one (0.83, and over 0.90 for a weighted, delayed version) [source: Mazzoni et al. 2015]. Our
  demonstration (by construction): when excitation and inhibition rise together the field roughly
  doubles while the cells' output falls; when only the cells' threshold drops, output rises by 44 %
  and the field does not move [ours, pilot 2].
- **Population activity is the same list of times, for many cells, cut into bins.** The matrix (cells ×
  bins) inherits the bin width's choice; the trial average can show a ramp where every single trial
  steps (exact: steps at random times average to a ramp).

**What an engineer does differently:** reports a rate with its estimator and width and the number of
trials; chooses the width by holding out trials (or checks CV/LV before trusting a Poisson-based
formula); uses a causal kernel online and knows its lag; checks whether a curve's bumps survive a
second half of the trials; does not treat the field as a population rate, and picks spikes or field by
the question (output of these cells, or input to this place).

**Simple rivals, named in opening, each comparing section, answer, closing table, Readiness:**
- **the flat line** (the counted rule: total spikes ÷ trials ÷ duration; says "no time structure").
  It is far worse here (2 to 14 times the best error with bins, pilot), which shows there is structure
  to find; it would win where the rate is flat.
- **the fixed hand width** (one round number, 20 ms Gaussian or 50 ms bins) and **the tuned hand
  width** (one width chosen on separate settings worlds, the same for every condition).
- **the scaled hand width** (the plain middle, planned): a width = c × (trials)^(−e), its two dials fitted
  on the settings worlds. If it matches the data-driven choices, the page prints it as the rule.
- **the Poisson-based cost** (Shimazaki & Shinomoto's bin method; its kernel form written by us from
  the same logic) and **the cross-trial cost** (ours: the same sum with within-trial pairs left out).
- **a limit, not a rival:** the oracle width that reads the true rate (printed, never ranked).
- For the field: **the rate as the field** (spike count smoothed to field speed) against **summed
  synaptic currents** (as the source does); no rival is "the brain's" field.

---

## 2. The story, section by section

0. **Opening.** The question above; the colleague's two-bump curve; short answer with the rivals and
   the condition (trial count) under which the Poisson assumption matters.

1. **A list of times** (world + object). The coffee cart's till roll: each sale prints a time and
   nothing else. Then the neuron: N3's waveform (template copied unchanged, round 11) → a detection
   time → a tick in a raster (M1 the electrode among cells, M2 voltage → times → counts). "From here on the times are given; how detections become units is
   *Spike Sorting, Unit Quality, Drift and Ground-Truth Validation*; whether a unit is clean is checked
   as in *Neurons, Synapses & Neural Signaling* §6." Rasters of one cell over trials; units: seconds,
   ms, spikes. *Need*: every later quantity is computed from this list. *Bridge*: "the first question
   anyone asks of the list is how busy the cell is."

2. **Three things called a rate.** Count ÷ window (one trial); trial average at each moment (PSTH);
   population average at each moment (Gerstner's three definitions, quoted). The PSTH needs repeats
   that are independent samples of one process (Gerstner's caveat). The till: sales per hour on one
   morning, the average 8:00–8:05 over many weekday mornings, all carts on the street at 8:00.
   *Bridge*: "each needs a window, and the window is a choice."

3. **Windows: bins and kernels.** Bar histogram (Δt) and Gaussian kernel (σ_ker); one drawing of the
   same spikes at three widths (M3 raster → PSTH step by step, M4 kernels, then D2, after Shimazaki & Shinomoto's Figure 1 idea, redrawn on our data).
   Bias against noise in words, then derivation 4.1 (error = noise ∝ 1/(N_tr Δt) + bias from the rate's
   wiggle inside a bin). **Lab A** (the catalogue's linked views). Causal kernels for online use and
   their lag (4.6), linking N7's causal vs forward-backward. *Bridge*: "is there a best width, and can
   the data say what it is?"

4. **Poisson: the reference train.** Memoryless spikes; count ~ Poisson, variance = mean; intervals
   exponential, CV 1 (link *Stochastic Processes (Markov Chains, Brownian Motion, Poisson)* for the
   process, exponential waits and operational time; *Probability Distributions & Bayes' Theorem* for
   the count). Fano factor FF(Δt) defined with its window. Gerstner: "once we have measured a PSTH, we
   can always find an inhomogeneous Poisson process which reproduces the PSTH" but this "does not
   imply that neuronal firing is Poisson-like" (quoted). *Bridge*: "real cells are not memoryless."

5. **Four ways a train is not Poisson.** (a) dead time (N3's "pause"; CV = 1 − t_dead·R, Gerstner
   eq. 7.17); (b) regular firing (gamma shape 4: CV 0.5, LV 1/3); (c) bursts (shape 0.5: CV 1.41, LV
   1.5); (d) a gain that changes from trial to trial (intervals look Poisson, FF = 1 + E[K]·CV_g²).
   Small windows make every orderly train look Poisson (FF → 1); long windows give CV² for renewal
   trains (4.3). The CV trap: a Poisson cell whose rate changes has pooled CV > 1; LV is nearly blind to
   rate changes (Shinomoto 2009's wording quoted with its "still somewhat dependent"). Published:
   regular / random / bursty by area (Shinomoto 2009, 1,307 neurons, 15 areas, monkeys); parietal
   regularity (Maimon & Assad 2009, abstract). **Lab B.** The till: one cashier (dead time, regular
   when the queue is long), a bus unloading a group (bursts), rainy mornings (gain). *Bridge*: "does
   any of this change the curve we draw?"

6. **Choosing the width from the data (main experiment).** The Poisson-based cost as published
   (Table 1 recipe, quoted), why it needs Poisson (their eq. 12, quoted), the cross-trial cost (4.5):
   the same sum without within-trial pairs. The one-line difference: Poisson treats two spikes of one
   trial as if they came from two trials. Finals table (kinds × trial counts, both families), picks
   against the oracle, the hand widths, the scaled hand width, the flat line. Published counterclaim
   printed beside (superposition argument, quoted from §2 of the 2006 paper). Few trials: the best
   width can be "the whole trial" (their divergence result, quoted); our 5-trial rows show how often
   each rule says so. *Bridge*: "everything so far was one cell; the electrode also writes a slow trace
   that is not made of spikes at all."

7. **The field: summed slow currents.** What makes it: transmembrane currents of every cell nearby,
   dominated by synaptic currents lasting milliseconds rather than 1 ms spikes (Mazzoni 2015; Herreras
   2016 for geometry, dipoles and remote sources; Łęski 2013 for reach: a few hundred µm for
   uncorrelated input, larger with correlated input; the literature's range "a few hundred micrometers
   to several millimeters", quoted). Band and rate: below about 300 Hz, sampled as in *Sampling,
   Aliasing and Quantization* §10 (linked; no new rate claims). The world: the pavement sensor beside
   the cart feels every walker, buyers or not, nearest heaviest, for the seconds each is on it; it rises
   when a bus unloads even if nobody buys. Where the world stops: currents into and out of a cell can
   cancel (closed geometry), weight on a pavement only adds. **Pilot 2 demonstration (by
   construction, "the ideas add up", round 9)** and **Lab C.** What the field is good for (input
   arriving, rhythms: row 24 and row 25) and what it is not (a count of local output). Spike energy
   leaking into a high field band: one sentence, link row 25 and N8 §10. *Bridge*: "back to spikes, now
   for many cells at once."

8. **Population activity: from rasters to a matrix.** Cells × bins (and × trials): the shape later
   rows use (*Neural Population Coding & Tuning Curves* reads counts K in a window Δt; *Dimensionality
   Reduction & Manifold Analysis* reads the matrix). Bin width changes what the matrix shows (two
   widths, same times: D6). Trial average against single trials: steps at random times average into a
   ramp (4.7, exact; drawn, D7). Timescales: spike ~1 ms, refractory ms, intervals tens of ms, rate
   changes hundreds of ms, field slow (the timescale strip, D8, linked to N1's decade chart and N5's
   clock, told apart). Noise correlations are N19's: one sentence, link.

9. **The answer.** Checklist; closing table (each rival by kind and trial count); what each signal can
   and cannot tell. Readiness.

10. **Programs.** Scratch: `trains.py` (world, estimators, both costs), `field.py`, `finals.py`,
    `check_claims.py`. Library route: `numpy.histogram`, `scipy.ndimage.gaussian_filter1d`,
    `scipy.signal.fftconvolve`; Elephant's `instantaneous_rate` and `statistics.cv`/`lv` quoted from its
    documentation only (not installed, brief), with our numpy equivalents run; NWB's `Units` table as
    the ordinary container for spike times (documentation quoted).

11. **Practice, Further learning (Neuromatch W1D1 ISI tutorial on Steinmetz 2019 Neuropixels data;
    NWB training), Technical references, Readiness.**

Borders kept: no spike sorting (row 486 by catalogue name); no tuning, decoding or noise correlations
(N19); no spectra, coherence or band power (row 25); no point-process regression or time-rescaling
goodness of fit (*Neural Encoding Models: GLMs, Point Processes and Receptive Fields*); no LIF or HH
dynamics (N10): the field demonstration uses a rectified-linear Poisson output, not a membrane.

---

## 3. Overlaps
| Idea | Taught in | Here |
|---|---|---|
| spike as an event, all-or-nothing trigger, 2 ms dead time | *Neurons, Synapses & Neural Signaling* §3 | reminded; used as kind (a) |
| short-interval check on a unit, "count against chance at the unit's rate" | same, §6 | linked, not re-taught |
| units as sorter hypotheses; sorting | same §6; *Spike Sorting, Unit Quality, Drift…* | times taken as given, said once |
| waveform template | same (program) | copied unchanged for drawing D1 |
| the hash, the level, crossings | same §5, §7 | not used |
| Poisson process, exponential waits, thinning, operational time | *Stochastic Processes (Markov Chains, Brownian Motion, Poisson)* | linked; used to generate trains (rescaling) |
| Poisson count, variance = mean | *Probability Distributions & Bayes' Theorem* | linked |
| filters, causal vs forward-backward, convolution | *Signals and Systems for Neuroengineering* | kernel = convolution, linked; causal lag derived here (4.6) only for the rate |
| field band, 2.5 kHz for the field, decimation | *Sampling, Aliasing and Quantization…* §10 | linked; no new numbers |
| µV, r.m.s. | *Physical Units and Circuit Foundations…* | units only |
| independent sample: trials vs spikes vs animals | *Neuroscience Experimental Design…* | one sentence: the cross-trial cost needs independent trials; a statement about animals needs animals (link) |
| counts K in Δt, tuning, noise correlations, Fisher information | *Neural Population Coding & Tuning Curves* (N19) | K and Δt defined here and handed on |
| population matrix, PCA | *Dimensionality Reduction & Manifold Analysis…* (N21), *PCA* lesson | matrix defined; no PCA |
| state signals (arousal, movement) | *Internally Generated States…* (N20) | the trial-gain kind mentions "a state that changes between trials", links N20 |
| spectra of the field | row 25 *Spectral and Time-Frequency Analysis…* | not taught |
| oscillations | row 24 | linked |

---

## 4. Derivations (with conditions)

4.1 **Bin error.** For N_tr independent trials and a bin of width Δt with expected count N_tr·Δt·θ
(θ = rate averaged over the bin): error = variance of the bar + (rate − θ)² inside the bin. With
Poisson counts the variance term is θ/(N_tr Δt) (Shimazaki & Shinomoto eq. 12). Narrow bins: noise;
wide bins: lost wiggle. Condition: independent trials; Poisson only for the variance's form.

4.2 **Poisson statistics.** Count in Δt ~ Poisson(R·Δt), FF = 1 at every window; intervals
exponential, CV = 1. Inhomogeneous: count ~ Poisson(∫R) (link).

4.3 **Fano factor against window.** For any orderly train (at most one spike at a time), as Δt → 0 the
count is 0 or 1 with P(1) ≈ R·Δt, so var/mean → 1: in short windows every train looks Poisson. For a
stationary renewal train with interval mean μ and SD σ, Var K(Δt) ≈ σ²Δt/μ³ for long windows (renewal
central limit), so FF → CV². Pilot check at 20 Hz, 1 s: regular 0.273 (CV² 0.25), bursty 2.008 (CV²
1.99). Condition: stationary, renewal, window ≫ μ.

4.4 **Named cases.** Dead time: interval = t_dead + exponential, CV = 1 − t_dead·R (Gerstner eq. 7.17,
with ⟨s⟩ = 1/R); 20 Hz, 2 ms → 0.96 (pilot 0.964). Gamma shape a (in operational time): CV = 1/√a;
LV = 3/(2a + 1) [ours, derived from the ratio of two independent gamma intervals; pilot 0.334 and 1.506
for a = 4 and 0.5]. Trial gain g with mean 1, CV_g: Var K = E[K] + E[K]²·CV_g², so FF = 1 + E[K]·CV_g²
(20 Hz, 1 s, CV_g 0.3: 2.8; pilot 2.887). Mixed-rate Poisson (rate R₁ half the time, R₂ the other half,
switches slow): pooled-interval CV > 1 (practice 4 asks for the value).

4.5 **The two costs (the page's centre).** Let R̂ = (1/N_tr) Σ spikes K_σ(t − t_s). The error
∫(R̂ − R)² = ∫R̂² − 2∫R̂R + ∫R²; the last term does not depend on σ. The middle term needs R. For a
spike s of trial i and a spike s′ of another trial j, E[K_σ(t_s − t_s′)] = ∫∫K_σ(t − t′)R(t)R(t′) — only
the *first* moment of each trial and their independence. So
**cross-trial cost** = ∫_win R̂² dt − (2 / (N_tr(N_tr − 1))) Σ over **ordered** pairs (s′ in trial j, inside the window; s in trial i ≠ j, anywhere) of K_σ(t_s′ − t_s) (each unordered pair whose two spikes both lie in the window is counted twice) — our derivation, following least-squares cross-validation with the trial as the held-out unit
is an unbiased estimate of the error minus ∫R² for any kind of train with independent, identical
trials. The **Poisson-based cost** [ours, written from the same logic as the published bin method] uses all ordered pairs except a spike with itself, divided by N_tr²; it is
unbiased only if pairs within one trial behave like pairs across trials, i.e. the train has no memory
(Poisson). Regular trains have too few close pairs within a trial → the cost sees less fine structure
and smooths more; bursty trains have too many → it sees bursts as rate and smooths less. With many
trials the within-trial pairs are a share ~1/N_tr of all pairs, so the two agree (the published
superposition argument, quantified). The bin version is the same with K_σ replaced by "same bin"; the
Poisson-based bin cost equals Shimazaki & Shinomoto's Table 1 up to a constant (checked algebraically
in the program and on data). Edge condition: spikes simulated from −0.5 to 1.5 s, error scored on the
window. Condition stated on the page: trials independent and identically distributed; a drift across
the session breaks both costs (practice 6).

4.6 **Causal kernel lag.** A causal exponential kernel (1/τ)e^(−t/τ) has mean delay τ; its response to
a step reaches half at τ·ln 2. A centred Gaussian has no delay but uses spikes up to ~2σ_ker in the
future, which an online device does not have (N7's causal/forward-backward, linked).

4.7 **Ramp from steps.** If every trial steps from R₁ to R₂ at a time uniform on [a, b], the trial
average is R₁ + (R₂ − R₁)·(t − a)/(b − a) on [a, b]: a ramp no single trial has. Exact.

4.8 (deeper) **Why the best width shrinks with trials.** Noise term ∝ 1/(N_tr σ), bias term ∝ σ⁴ for a
smooth rate (Gaussian kernel) → σ* ∝ N_tr^(−1/5) asymptotically; ∝ N_tr^(−1/3) for bins. The pilot's
oracle picks (30 → 20 → 10 ms over 5 → 20 → 80 trials) fall faster than N_tr^(−1/5), because the fast
bump is not "smooth" at these widths. Said as a limit of the asymptotic rule; this is why the scaled
hand width gets its exponent fitted.

4.9 **Field proxy.** Field ∝ Σ|I_exc| + Σ|I_inh| (sum of absolute synaptic currents, Mazzoni et al.'s
∑|I|, described in words there; equation not read as rendered) and the weighted, delayed form with
α = 1.65 and 6 ms delay on the excitatory currents (their RWS, from text). No derivation from physics
here: geometry is stated in words (Herreras) and left to the ECoG/EEG rows.

---

## 5. The world, exact answers, pilot numbers

**World: the coffee cart's till roll** (proposed, added to neuro-terms.md). A coffee cart outside an
office block by a bus stop. Each sale prints a time on the till roll and nothing else (event). Every
weekday morning 7:30–9:30 is one repeat; the buses come on the same timetable. One barista: no two sales
within 40 s (dead time), and when the queue is long sales come almost evenly (regular). A bus unloading
twelve people brings a clump (bursts). Rainy mornings are slower all morning (trial gain). Sales per hour
on one morning, the average at 8:05 over forty mornings, and all carts on the street at 8:05 are three
rates. A pavement sensor beside the cart feels every walker for the seconds they stand or pass, nearest
heaviest, buyers or not (the field: summed, slow, mostly input). Where it stops: weight only adds,
currents can cancel. All numbers invented.

**Recording world** (all [choice] unless marked): trial 1 s scored on [0, 1) s (finals: [0, 1.2) s, so
that bins of 5 to 600 ms tile it), spikes simulated on [−0.5, 1.5] s; rate = baseline 5–10 Hz + fast
bump (peak 30–60 Hz above baseline, time constant 20–60 ms, at 0.15–0.35 s) + slow bump (10–25 Hz,
50–150 ms, 0.3–0.5 s later), drawn per world. Kinds, all with trial-averaged intensity R(t): Poisson;
Poisson with 2 ms dead time (N3's value); gamma shape 4 (regular) and 0.5 (bursty) by rescaling time
(operational time Λ = ∫R; started 30 units early so each trial is stationary); Poisson with a gain
per trial (CV 0.3). Gaussian kernel widths 2–400 ms (15 values); bins 5–1000 ms.

**Exact:** CV/LV/FF as in 4.3–4.4; causal kernel lag τ; ramp 4.7.

**Pilot 1 (`pilots/pilot1.py`, worlds 1–2 settings, 3–5 pilot, 40 data sets per world and
condition; never printed as results; `pilots/pilot1.out`).** Median error ÷ oracle error:

Kernel family:
| kind | trials | Poisson-based | cross-trial | hand 20 ms (= tuned) | picks P / X / oracle (ms) |
|---|---|---|---|---|---|
| Poisson | 5 / 20 / 80 | 1.16 / 1.04 / 1.00 | 1.18 / 1.05 / 1.00 | 1.13 / 1.01 / 1.38 | 35/40/30, 20/20/20, 10/10/10 |
| dead time | 5 / 20 / 80 | 1.09 / 1.05 / 1.00 | 1.12 / 1.06 / 1.00 | 1.13 / 1.01 / 1.44 | 35/30/30, 20/20/15, 10/10/10 |
| regular | 5 / 20 / 80 | **1.33** / 1.14 / 1.01 | **1.06** / 1.04 / 1.00 | 1.00 / 1.11 / 1.81 | 40/20/20, 20/15/15, 15/10/10 |
| bursty | 5 / 20 / 80 | **1.33** / 1.18 / 1.10 | **1.15** / 1.09 / 1.03 | 1.26 / 1.00 / 1.23 | 20/40/40, 15/20/20, 10/15/15 |
| trial gain | 5 / 20 / 80 | 1.09 / 1.04 / 1.03 | 1.12 / 1.05 / 1.02 | 1.14 / 1.00 / 1.40 | 30/30/30, 20/20/20, 10/10/10 |

Bins (hand 50 ms; tuned hand 40 ms; flat line = one bin):
| kind | trials | Poisson-based (published) | cross-trial | hand 50 | tuned 40 | flat |
|---|---|---|---|---|---|---|
| Poisson | 5/20/80 | 1.17/1.08/1.00 | 1.21/1.07/1.00 | 1.17/1.05/1.58 | 1.39/1.17/1.76 | 1.94/5.11/10.72 |
| regular | 5/20/80 | 1.00/1.13/1.00 | 1.10/1.13/1.00 | 1.01/1.08/1.83 | 1.40/1.15/2.08 | 3.73/6.94/13.99 |
| bursty | 5/20/80 | **1.38/1.28**/1.07 | 1.35/**1.11**/1.10 | 1.27/1.06/1.34 | 1.51/1.20/1.60 | 1.67/3.90/8.23 |
(dead time and trial gain rows in `pilot1.out`; both costs within 0.08 of each other there.)

Reading of the pilot (for design only): the direction predicted by 4.5 holds in the picks (regular:
Poisson-based wider; bursty: narrower). The effect is clear in the kernel family at 5 and 20 trials and
for bursty bins; regular bins are confounded by the coarse list of tiling widths (100 against 50 ms),
which the finals' 1.2 s window repairs. With 80 trials the costs agree (superposition). The round-number
hand width is competitive at 5–20 trials *in this world* (its rate shape suits 20 ms) and loses at 80;
the tuned hand width equals the round number for kernels.
Checks (flat 20 Hz, 400 trials): rates 19.6–20.3 Hz for all kinds; CV 1.003 / 0.964 / 0.502 / 1.411 /
1.094; LV 0.988 / 0.866 / 0.334 / 1.506 / 1.008; FF(1 s) 1.076 / 0.904 / 0.273 / 2.008 / 2.887 for
Poisson / dead / regular / bursty / gain.
Cost: 196 processor seconds, under 200 MB.

**Pilot 2 (`pilots/pilot2_field.py`, `pilot2.out`; by construction).** 200 cells, 100 excitatory
inputs (3 ms) and 40 inhibitory (8 ms) each, rectified-linear Poisson output, field = Σ|I|.
| scenario | field change | population rate | corr(field, rate) over 3 s |
|---|---|---|---|
| A excitation ×2 | +35 % | 5.0 → 48.3 Hz | +0.98 |
| B excitation ×2, inhibition ×2 | +98 % | 4.5 → 2.8 Hz | −0.57 |
| C threshold lowered, input unchanged | 0 % | 5.0 → 7.1 Hz | −0.23 |
Finals: B's inhibition factor set beforehand on seed 2 so that the rate is held within 10 % (a balanced
rise), printed with the factor; A, B, C on seeds 1801–1810, medians; plus the RWS form beside Σ|I|.

What came out otherwise in the pilots (said on the page): the round-number width was not bad at few
trials; the dead time did no harm; the trial gain did not mislead the Poisson-based cost.

---

## 6. The experiment, fixed beforehand (finals not run; reviewer checks first)

**Seeds.** Settings worlds 1–2 (tuning of hand widths, the scaled hand width's two dials, and the
field's balance factor); finals worlds 1801–1810, 40 data sets per world × kind × trial count, data-set
seeds `[world, kind, N_tr, rep]`. `finals.py` checksum written here before running.
**Arms** (both families, kernel = main, bins = published method's own family): Poisson-based cost;
cross-trial cost; hand 20 ms kernel / 50 ms bins; tuned hand width; scaled hand width c·N_tr^(−e)
(c, e fitted on settings worlds over all kinds); flat line; oracle (limit). Kinds: Poisson, dead time
2 ms, regular (shape 4), bursty (shape 0.5), trial gain (CV 0.3). Trial counts 5, 20, 80. Lists: kernel
2, 3, 5, 7, 10, 15, 20, 30, 40, 60, 80, 120, 160, 250, 400 ms; bins = every divisor of 1200 ms from 5 to
1200 ms. Before the finals the settings worlds' picks are printed for every arm and kind; if any arm's
median pick sits at a list end, the list is widened for all arms.
**Score.** Error ÷ oracle error per data set (median over the 40 per world, then over worlds); also r.m.s.
error in Hz beside the flat line's r.m.s. error (simplest guess). Paired difference per world (Poisson-
based minus cross-trial), 95 % t interval over 10 worlds; every world printed. Picks in ms, median.
**Success lines** (a failed line is printed as failed, in the opening, section 6, the answer and Readiness):
- L1 kernel, regular, 5 and 20 trials: Poisson-based − cross-trial > 0, interval above 0, and median
  Poisson-based pick > oracle pick.
- L2 kernel, bursty, 5 and 20 trials: same, with median pick < oracle pick.
- L3 kernel, Poisson and dead time, every trial count: |difference| < 0.05 with the interval inside
  ±0.08 ("no cost where Poisson holds or nearly holds").
- L4 every kind, 80 trials, kernel: |difference| < 0.05 (the published superposition argument holds here).
- L5 the hand 20 ms kernel at 80 trials ≥ 1.25 × oracle for every kind (no fixed width serves every count).
- L6 the flat line ≥ 1.5 × oracle at every kind and count (bins), so there is structure to find.
- L7 bins, bursty, 20 trials: Poisson-based (published recipe) − cross-trial > 0, interval above 0.
- L8 field, scenario B: field change ≥ +50 % with population rate within ±10 %; scenario C: rate ≥ +30 %
  with field within ±5 % (by construction; checks the program, not cells).
**Reported without a line:** the scaled hand width against both costs (it may tie or win; if it ties,
the page prints it as the plain rule worth using when trials are many and trains unknown); the trial
gain kind; regular bins; how often each rule picks the longest width at 5 trials.
**What could come out otherwise:** L1 at 20 trials is small in the pilot (1.14 vs 1.04) and may not be
settled; L3 for 5 trials (pilot 1.16 vs 1.18) may favour the Poisson-based cost slightly, because the
cross-trial sum uses fewer pairs and is noisier — if so the page says the cross-trial cost pays a little
noise for its freedom; L5 might fail for bursty (pilot 1.23).
**Budget.** 15 processor minutes, ask at 12 (estimate: finals about 7, settings 2, field 1). One final
world timed first with the real program. Every call under 590 s slot time; results saved per world.

---

## 7. Drawings (revised for the owner's visual rule, neuro-brief.md, 27 Dec)
Every mechanism diagram stands at its place, before the plots that measure the thing. Original SVG,
charcoal and amber, no green. Anatomy is schematic and says so. Each caption explains the mechanism
without the body text. Colour roles are fixed for the whole page: amber = spikes/events (output),
light grey-blue = synaptic input currents, white = the electrode and its traces, dashed = the true rate
(simulation only).

**Mechanism diagrams (the thing itself)**
- **M1 — The electrode among cells: what makes spikes and what makes the field** (section 1, before any
  trace; reused in section 7). A schematic patch of cortex: one electrode tip, three or four pyramidal
  cells at labelled distances (e.g. 30 µm, 80 µm, 300 µm and one "far away" at the edge), axons arriving
  from out of frame carrying input spikes onto dendrites. Arrows show (a) the brief current at a firing
  cell's soma (~1 ms, amber), which only near cells make large at the tip (N3's listening radius,
  linked); (b) the slow synaptic currents along dendrites (several ms, grey-blue), flowing in at the
  synapse and out elsewhere along the cell (a current loop, the dipole), whose sum over many cells,
  near and far, makes the field. Side labels: "spike band ≈ 300–6000 Hz, tens to hundreds of µV, from a
  few nearby cells" and "field band below ≈ 300 Hz, from summed synaptic currents of many cells,
  including remote ones" with sources marked (N3/N8 for the bands; Mazzoni 2015, Herreras 2016 for the
  sources). Caption says the drawing is schematic and not to scale beyond the labelled distances.
- **M2 — From voltage to spike times to counts** (section 1). Four stacked strips sharing one time axis
  (ms): (1) a wide-band trace (field wave plus spikes, µV) from the electrode in M1; (2) the same trace
  after the spike band, with the detector threshold (N3's λ × MAD/0.6745, linked) and the crossings
  marked; (3) the detection times as ticks — "a list of times; how detections become units is *Spike
  Sorting…*, not here"; (4) the ticks cut into bins of width Δt with the count K written in each bin.
  A fifth strip in grey: the low-passed field trace from strip 1, showing it is a separate signal from
  the same electrode. Arrows between strips name each operation (filter, threshold, keep times, count).
- **M3 — A raster and a PSTH built step by step** (section 2). Left: trial 1, trial 2, trial 3 … each a
  row of ticks aligned to the stimulus (arrow "stimulus on" at 0 ms); middle: one bin column highlighted
  across all rows, its ticks counted (e.g. "7 spikes in 20 trials × 20 ms"); right: that count becoming
  one bar of height K ÷ (N_tr·Δt) in Hz, then all bars as the PSTH, with the true rate dashed. The till
  roll version shares the layout as a small inset (mornings as rows, 8:05 as the column).
- **M4 — What a kernel does** (section 3). Each tick replaced by a small Gaussian bump of width σ_ker
  (drawn), the bumps added into the smooth curve; a second panel with a causal exponential bump that
  extends only forward in time, the curve's lag τ_ker marked on a step in the rate.
- **M5 — Inside a train: what a dead time, regularity and bursts do** (section 5, before D3/D4). One
  train per kind on a common rate: Poisson (ticks scattered), dead time (a shaded forbidden zone of
  t_dead after each tick), regular (evenly spaced ticks, the ISI distribution narrow), bursty (clumps),
  trial gain (three trials of the same kind, one dense, one sparse). Under each, its ISI shape as a
  thumbnail; the cart's equivalent named in one word beside each (cashier, queue, bus, rain).
- **M6 — The two costs as pairs of spikes** (section 6, before the finals plot). Three trials as rows;
  arcs join pairs of spikes closer than a kernel width; arcs within one row in amber, arcs between rows
  in grey-blue. Panel labels: "the Poisson-based cost counts all arcs"; "the cross-trial cost counts only
  the between-trial arcs". A regular train shows few short within-row arcs, a bursty one many; the
  caption says how that pushes each choice (wider, narrower).
- **M7 — Where the field's current comes from and where it cancels** (section 7). Two schematic
  geometries: (a) aligned pyramidal cells with input on their upper dendrites → current loops line up
  and add (an "open" arrangement, large field); (b) cells or inputs arranged symmetrically → loops point
  different ways and cancel at a distance (a "closed" arrangement, small field). Words "open/closed" as
  the literature's names if confirmed in a source before stage 2; otherwise in plain words only.
  Inset: the pavement sensor beside the cart, labelled "where the world stops: weight only adds".
- **M8 — The demonstration's wiring** (section 7, before Lab C). The simulated neighbourhood: excitatory
  inputs from afar and inhibitory inputs from local cells onto N cells, each cell's output spikes, and
  two read-outs: Σ|I| (field proxy) and the population rate. Marked "a model built to show the idea".
- **M9 — From many trains to a matrix** (section 8). A population raster (cells as rows), a bin grid laid
  over it, and the resulting cells × bins table of K values as a heat map, with axes and units (cells,
  ms, spikes per bin); a third axis for trials drawn as stacked sheets. Arrow to the later lessons that
  read it (N19: counts in a window; N21: the matrix).

**Measurement plots (after the diagrams that explain them)**
D2 one raster (20 trials) and the same spikes as PSTH at three widths, true rate dashed (marked "known
only in simulation"). D3 ISI histograms of the kinds at one rate, CV and LV beside each. D4 FF against
window (log axis) for the kinds, with the CV² levels and the short-window approach to 1. D6 the same
population matrix at two bin widths. D7 single trials stepping at random times and their average ramp.
D8 the timescale strip (spike, dead time, ISI, rate change, field), told apart from N1's decade chart and
N5's clock. D9 finals: error ÷ oracle by trial count, one panel per kind, arms as lines, every world as a
dot. D10 field and population-rate traces for scenarios A–C (Lab C's data).
Labels on lines of their own; checked at 390 px and 768 px with 200 % text at stage 2.

## 8. Labs (each plays at once; no prediction gates)
- **Lab A — Can the same spikes look smooth or bursty?** (catalogue visual) Linked raster, PSTH and one
  single-trial estimate, the event times fixed. Controls: estimator (bins / kernel), width, trials (5,
  20, 80), kind (Poisson / regular / bursty). Readouts: error ÷ oracle (simulation only), the Poisson-
  based pick, the cross-trial pick, FF and CV of the shown trains. Data precomputed from the finals'
  world 1801 (check_claims compares lab and table).
- **Lab B — Is this train Poisson?** Kind, rate modulation depth, recording length. Interval histogram
  with exponential overlay, CV, LV, FF against window. Shows the CV trap when modulation rises with a
  Poisson kind.
- **Lab C — What does the field add up?** Scenario A/B/C and the inhibition factor; field (Σ|I|, and the
  weighted delayed form) and population rate traces; correlation readout. Labelled "a demonstration
  built to show the idea, not evidence about tissue".

## 9. Practice (answers not in the body; scanned at stage 2)
1. The till roll (warm-up): a cart sells 30 coffees an hour with a 40 s dead time per sale; CV of the
   gaps? What happens to the CV in a quieter hour (10 an hour)?
2. A cell fires at 45 Hz with a 1.5 ms dead time: CV; FF in a 2 ms and in a 2 s window (which formula
   holds where, and why).
3. A BCI needs the rate within 50 ms of a change: compare a causal exponential kernel of 30 ms with a
   centred Gaussian of 30 ms; which can run online and with what lag?
4. A Poisson cell spends alternate seconds at 5 Hz and at 50 Hz: pooled-interval CV (by hand and by the
   program), and what LV gives instead.
5. The catalogue's practice: a synthetic population (40 cells, given file) at 10 ms and 100 ms bins:
   describe it both ways, keeping event-level evidence, and say what changes without treating the field
   as a rate.
6. The session drifts: the gain falls by half from first to last trial. Which of the two costs is
   unbiased now, and what would you do before choosing a width? (run once, solution checked)
7. Code: implement the cross-trial cost for bins from the kernel version on the page; run it on
   bursty trains with 10 trials and compare with the published recipe.
8. Spikes or field? Three questions (does input arrive in this area; do these cells fire more; is a
   rhythm present) — choose and justify, with what would mislead.

## 10. Symbols
Taken over unchanged: **R** rate (Hz) and R(t) (round 3); R̂ an estimate; *t* (ms in text, s in code
said once); µV for the field (outside the cell); N3's template; λ is NOT used (N3's threshold multiple).
New, proposed (block in neuro-terms.md):
- **K** a spike count in a window, **Δt** the window or bin width (ms on this page; N19 uses s, same
  symbol) — adopting N19's provisional K and Δt so that N19 need not change.
- **σ_ker** Gaussian kernel SD (ms); **τ_ker** causal exponential kernel time constant (ms).
- **N_tr** number of trials (N stays a generic count).
- **ISI** an interval between successive spikes of one train (ms), always written as the word; mean and
  SD of ISIs give **CV**; **LV** the local variation (Shinomoto); **FF(Δt)** the Fano factor of K in Δt.
- **t_dead** dead time (ms). Gamma shape: no symbol ("shape 4"); ν is N19's tuning concentration.
- **CV_g** the trial gain's coefficient of variation.
- Field: **I_exc**, **I_inh** synaptic currents (a.u. in the demonstration); **Σ|I|** the proxy; α (1.65)
  and the 6 ms delay only inside the quoted RWS form (α is N3's amplitude exponent elsewhere: written
  "the weight 1.65" on the page).

## 11. Prerequisites and links
Prerequisites (catalogue titles): **Neurons, Synapses & Neural Signaling**; **Sampling, Aliasing and
Quantization in Neural Recordings**. Proposed addition for the coordinator: **Stochastic Processes
(Markov Chains, Brownian Motion, Poisson)** (the Poisson process and operational time are used, not
re-taught).
Links at first use: *Signals and Systems for Neuroengineering*, *Physical Units and Circuit Foundations
for Neural Engineering*, *Neuroscience Experimental Design, Pseudoreplication and Statistical Power*,
*Probability Distributions & Bayes' Theorem*.
Links out: *Spike Sorting, Unit Quality, Drift and Ground-Truth Validation*; *Neural Population Coding &
Tuning Curves*; *Internally Generated States & Neural Correlates of Behavior*; *Dimensionality Reduction
& Manifold Analysis for Neural Data*; *Neural Oscillations & Attention in the Brain*; *Spectral and
Time-Frequency Analysis of Neural Signals*; *Neural Encoding Models: GLMs, Point Processes and Receptive
Fields*; *EEG, Event-Related Potentials and MEG Measurement*; *Intracranial Recording: ECoG, Depth
Electrodes and High-Density Probes*; *Hodgkin-Huxley & Leaky Integrate-and-Fire Models*.

## 12. Neighbouring designs read
N3's page (§3, §5, §6, §7, §8, links), N8's page §10 and research.md, N13's page (unit of analysis),
N19's research.md (§1, §11: assumes from N18 the count in a bin, R in Hz, Poisson variance = mean, FF,
over-dispersion — all taught here, K and Δt adopted), round 17 in neuro-terms.md. N10, N11, N12, N20,
N21: blocks/worlds in neuro-terms.md read; no overlap in mechanism (N21's rain gun is a ring of tipping
gauges, events but no till, cart or pavement).

## 13. Claim ledger
| Claim | Source | How read |
|---|---|---|
| three definitions of rate; window 100–500 ms typical for counts; "For a Poisson process, the Fano factor is exactly one"; PSTH needs independent trials; inhomogeneous Poisson reproduces any PSTH but "does not imply that neuronal firing is Poisson-like"; inverse ISI misleading | Gerstner et al., *Neuronal Dynamics*, §7.2 (neuronaldynamics.epfl.ch/online/Ch7.S2.html, served 27 Dec) | text fragments via fetch |
| CV definition (eq. 7.15); Poisson with absolute refractoriness CV = 1 − Δabs/⟨s⟩ (eq. 7.17); Poisson CV 1 | same, §7.3 (Ch7.S3) | text fragments |
| FF → CV² for renewal | not in §7.5 (checked); derived here (4.3) | [ours] |
| bin cost recipe (Table 1: k̄, v, C = (2k̄ − v)/(nΔ)²); MISE definition; Poisson used at eq. 12 ("Due to the assumed Poisson nature…"); superposition argument (§2: pooled spikes "can be regarded as being derived repeatedly from Poisson processes"); optimal bin "diverges if only a small number of experimental trials are available from a moderately fluctuating rate" | Shimazaki & Shinomoto 2006, NIPS 19 pp. 1289–1296 (proceedings.neurips.cc PDF, served) — the conference version of Neural Comput 19:1503 (2007) | page images (PDF rendered) |
| Neural Comput 2007 version | doi 10.1162/neco.2007.19.6.1503 | not opened; cited as the journal version only |
| kernel bandwidth paper (J Comput Neurosci 2010) | Europe PMC REST PMC2940025: timed out, then 500 | not read; no claim; our kernel cost is derived (4.5) |
| Omi & Shinomoto 2011 "Optimizing time histograms for non-Poissonian spike trains", Neural Comput 23:3125 | direct.mit.edu 403 | title and citation only (dblp); the page may say "a later paper by the same group addresses non-Poisson trains; we could not open it" |
| LV a "metric of local variation"; CV and LV 0 for regular, 1 for Poisson; "regular in motor areas, random in the visual areas, and bursty in the prefrontal area"; 1,307 neurons, 15 areas, 19 data sets, awake monkeys, eight labs; CV "sensitive to firing rate fluctuations", LV "still somewhat dependent" | Shinomoto et al. 2009, PLoS Comput Biol 5:e1000433 (journals.plos.org, served) | text fragments; LV formula is an image there: our formula follows Shinomoto 2003 as commonly written and is checked by the gamma values (3/(2a+1)) — to be confirmed on the page image before stage 2 |
| parietal regularity; "Poisson-like randomness is not a universal feature of neocortex"; ISI shapes and count variability; correction for rate changes | Maimon & Assad 2009, Neuron 62:426 (authors.library.caltech.edu/14510, abstract) | abstract only; no numbers printed |
| LFP from transmembrane currents; Σ|I| R² 0.83; RWS α 1.65, AMPA delay 6 ms, > 90 %; firing rate R² 0.51 "poor fit"; spikes brief and local; 4000 + 1000 LIF; 3D model with 250 µm cylinders; proxy poor at small LFP amplitude | Mazzoni et al. 2015, PLoS Comput Biol 11:e1004584 (journals.plos.org, served) | text fragments; equations are images (not printed as theirs) |
| "LFPs are anything but local"; geometry of sources decides amplitude; dipolar sources; fluctuations do not simply reflect spike timing; "most of the FP activity actually comes from remote sites" in many structures | Herreras 2016, Front Neural Circuits 10:101 (frontiersin.org, served) | text fragments |
| reach estimates "from a few hundred micrometers to several millimeters"; few hundred µm for uncorrelated input; correlated asymmetric input raises low-frequency power and reach | Łęski et al. 2013, PLoS Comput Biol 9:e1003137 (served) | text fragments (part of the page) |
| Neuromatch W1D1 tutorial: ISIs of Steinmetz 2019 Neuropixels data, 734 neurons one session | compneuro.neuromatch.io (served) | page read (further learning only) |
| field band 0.5–500 Hz at 2.5 kHz | N8's [source: datasheet] | linked, not re-quoted |
| everything simulated | ours | [ours] |
Still to read before stage 2: NWB `Units` documentation and Elephant's `instantaneous_rate` / `cv` /
`lv` documentation (for the library section, quoted only).

---

## 14. Open questions
1. Coordinator: add *Stochastic Processes (Markov Chains, Brownian Motion, Poisson)* to prerequisiteIds?
2. Symbols K and Δt adopted from N19's provisional block (round 17 said the count follows N18):
   confirming them avoids any change at N19.
3. The world (till roll + pavement sensor) is new; checked against the list (13 + N12, N19, N21
   entries) and the repository (no till roll, pavement or footfall; "bakery" in passing in seven
   lessons, avoided; "bus stop" in passing in five).
4. The coordinator's message mentions "Spike Detection, Sorting and Drift"; the catalogue title is
   *Spike Sorting, Unit Quality, Drift and Ground-Truth Validation*: this page links that title.
5. A missing topic the module might want (for the coordinator, not this row): spike times from calcium
   imaging (deconvolved events) are a different kind of "train" — *Calcium Imaging Pipelines…* exists
   in the catalogue; this page names it in one sentence as another source of event times.

DESIGN READY

## Addendum (27 Dec, owner's visual rule)
Section 7 now lists nine mechanism diagrams (M1–M9: electrode among cells with spike vs field currents;
voltage → spike times → binned counts; raster and PSTH built step by step; kernels and causal lag; what
dead time, regularity and bursts do inside a train; the two costs as pairs of spikes; where field current
adds or cancels; the demonstration's wiring; trains → cells × bins matrix), each placed before the plots
that measure the thing. Before stage 2: confirm in a readable source whether "open/closed field" may be
printed as the literature's names (Herreras 2016's fetched part did not use them); otherwise M7 uses
plain words only.

## Response to design review (round 19)

1. **Visual rule.** Section 7 lists M1–M9 before the plots (addendum above). Łęski et al.'s quoted reach
   ("from a few hundred micrometers to several millimeters") is a label in M1 with its source.
   "Open/closed field": Herreras 2016 was searched for the terms (27 Dec; none found in the part served),
   so M7 uses plain words only ("aligned cells whose currents add" / "arrangements whose currents cancel").
2. **Pair bookkeeping and credit.** 4.5 now says the sum is over ordered pairs with factor
   1/(N_tr(N_tr − 1)) (×2 in the cost), the test spike inside the window. `finals.py` evaluates the printed
   formula by an explicit double loop over continuous spike times on one data set and compares it with
   the convolution form, and checks unbiasedness (mean of cost + ∫R² against the mean error over many data
   sets, regular trains) for both costs. Credit on the page: "our derivation, following least-squares
   cross-validation with the trial held out"; the kernel Poisson-based cost carries [ours] at its formula
   and in the closing table; the 2010 kernel paper is named only as unread.
3. **Δt units.** Every Δt on the page carries "ms"; one sentence says *Neural Population Coding & Tuning
   Curves* writes the same window in seconds.
4. **Trial gain is not mist.** Section 5(d) carries the sentence from the review with the link.
Rulings applied: Stochastic Processes as a prerequisite (coordinator edits the catalogue); K and Δt
confirmed; LV formula confirmed on the page image (coordinator's ruling); calcium imaging one sentence;
NWB `Units` and Elephant quoted from documentation only, no library output printed.

## Finals (stage 2, 27 Dec 2026)

`finals.py` SHA-256 before the run d75712deb18c0b5a3da4948c18ed5de025f9ff91e65af5f197a4bb31c6a7d004, `world.py`
b8e04d952dc3b20c0d4243fb87e8ca177869c1d7208aae47f6fda15fb7c9928f (both unchanged since). Worlds 1, 2 and
1801–1810 run once (669 processor seconds); raw scores in `runs/`; verbatim output
`public/learn-code/spike-trains/finals.txt`. Settings picks were printed before the finals; no arm's median
pick sat at a list end.

- L1 passed (regular, kernel: +0.555 at 5 trials, +0.272 at 20; picks 60/30 and 30/20 ms).
- L2 passed (bursty, kernel: +0.384, +0.244; picks 20/60 and 15/30 ms).
- L3 passed (Poisson and dead time: median paired difference 0 in every world; the costs picked the same
  width in most data sets).
- **L4 failed**: at 80 trials regular +0.122 [+0.064, +0.180], bursty +0.164 [+0.100, +0.227].
- **L5 failed**: the 20 ms kernel at 80 trials was 1.03–1.29 × the best (best width there about 15 ms).
- L6 passed (flat line at least 1.85 × the best).
- **L7 failed**: bars, bursty, 20 trials +0.050 [−0.014, +0.115].
- **L8 failed** (field.py): scenario B's rate fell 12.1 % (allowed 10 %) with the factor ×1.85 chosen on seed 2;
  C passed its part (rate +49 %, field −0.3 %).
Seen after the finals and printed as such: the scaled hand width (kernel: 20 ms × (N/20)^−0.15, fitted on
worlds 1–2) was within 0.005 of, or better than, both costs in every kernel row; the page says it is untested
on a rate of another timescale. Brute-force check: printed formulas against the program within 0.5 %
(1 ms grid). Bias table: the cross-trial cost within about two standard errors of the mean error; the
Poisson-based cost far off on regular and bursty trains.
Processor time, stage 2: worlds 669 s, aggregate 1 s, check_practice 10 s, four short programs in one
untimed call (under a minute): about 12 of 15 minutes; the ask mark was reached by the planned run itself.

## Corrections (closure round 1, 27 Dec 2026)

No program, seed or setting changed; no final was rerun. Processor time stays about 12 of 15 minutes: the
planned final run alone carried it past the 12-minute ask mark without asking first. The page's run notes
now say this in one sentence.

Material items:
1. Scaled hand width: in the opening, section 6, the answer, the closing table and Readiness it is now
   "within 0.005 of the better cost", "seen after the finals, not one of the eight lines" and "untested on a
   rate that changes on another timescale". Section 6 prints the worst row unrounded, computed on the page
   from the results: +0.001 (bursty, 20 trials; 1.0737 against 1.0724).
2. "The experiment" now has a table of all eight lines with the thresholds finals.py and field.py apply.
   check_claims.py checks the wording and checks that each threshold appears in those programs. The closing
   sentence reads "lines 4, 5, 7 and 8 failed".
3. Labs: the trains lab's rate axis grows with the estimate in view, max(80, true rate, estimate) × 1.1, with
   ticks at 0/40/80 or 0/80/160, so the 131–160 Hz five-trial estimates are drawn whole. The Poisson lab's
   Fano axis grows with the largest value in view, max(3.5, FF) × 1.05 (up to 11.4), with ticks 0/1/2/3,
   0/1/3/6 or 0/1/5/10. Intervals beyond the histogram's 250 ms are counted on the drawing ("N beyond 250 ms").
4. FanoFigure: dotted lines at CV² = 0.25 (regular) and CV² = 2 (bursty), labelled; the prose and the aria
   label name them.
5. Deeper: the comparison now says the fall (×0.38) is steeper than 16^(−1/5) = 0.57 and nearer
   16^(−1/3) = 0.40. It names the coarse list and too few trials for the many-trial rule as untested reasons.
6. New drawing CvLvFigure, before the Poisson lab. Part 1: a hand-placed train, quiet → busy → quiet, with its
   21 intervals as segments. Part 2: CV pools every interval on one line of lengths (busy filled, quiet hollow),
   giving CV 1.11. Part 3: LV pairs each interval with the next; the pair 12 and 18 ms is worked,
   ((12 − 18) ÷ (12 + 18))² = 0.04, and the train's LV is 0.74. All values are computed in the drawing from
   its times, and check_claims.py recomputes them. The prose walks through parts 1–3 and says 21 intervals are
   far too few to measure either number well.

Minor items:
- Practice 2: "about two standard errors above it". About 2,200 windows give an SE of about 0.026 and a gap
  of 0.054. This is computed by hand; check_practice.py was not rerun.
- Bias text: says the cross-trial cost sits about two SE above the error in all three regular rows, on the
  same side, cause not found. The 1 ms grid is not offered as the cause: the brute-force gap is only
  about 1 Hz² s.
- Line 3's scope: "On Poisson trains and with a dead time … (line 3 passed); the same held with a trial gain,
  which no line covered."
- "7.2 %" became "29 of the 400".
- Timescale strip: 0.30–0.85 ms with [choice], the waveforms of Neurons, Synapses & Neural Signaling. The
  prose explains that Sampling measures the narrowest as 0.33 ms in its own way.
- Field lab readouts: a no-break space before %. The experiment drawing's aria label had "-0.5" and now
  has a true minus. The field-model label "excitation − inhibition" already used U+2212 in the source.
- The experiment drawing's grid rows are named: Poisson, dead time, regular, bursty, trial gain.
- str-reader.css header now names this lesson and StrShared.jsx.
Not done (optional): PyNWB structure drawing, bin-cost recipe drawing.


## Drawing plan (full pass, Dec 2026)

| Named thing | Views it needs | Drawn before | Added / changed |
|---|---|---|---|
| coffee cart, till roll, pavement sensor (analogy) | thing itself | CartFigure | — |
| electrode among cells: near firing cell, silent cell, input axon, far aligned group | thing itself, flow, system in context | ElectrodeFigure | SVG label now names its source (Łęski 2013); prose adds Henze 2000's measured distances |
| wide-band trace → spike band → times → counts → field band | process step by step | TraceToCountFigure | — |
| raster and PSTH; kernels; widths | data plot, process | RasterPsthFigure, KernelFigure, WidthsFigure, PoissonLab | — |
| train kinds; Fano; CV/LV | data plot, comparison | TrainKindsFigure, FanoFigure, CvLvFigure, TrainsLab | — |
| pairs of spikes within and across trials | relation map | PairsFigure | — |
| the width experiment and results | timeline, data | ExperimentFigure, FinalsFigure | — |
| field geometry (open vs closed fields); the field model | thing itself, flow | FieldGeometryFigure, FieldModelFigure, FieldLab | — |
| a population recording: probe through cortex, cells at several depths, each cell one row on one clock | thing itself, system in context, flow | none (section 8 went from prose straight to the count matrix) | **ProbeRowsFigure** (section 8): CortexSlab, ProbeShank 'np1' with six marked sites, six Pyramidal cells, dotted links, each cell's simulated spikes (spike-trains-results.js, two cells per group) as one raster row |
| cells × bins matrix; trial-average ramp; timescales | data plot | MatrixFigure, RampFigure, TimescaleFigure | — |
| maths and data plots (marked separately) | — | all plots and three labs above | unchanged |

Kit components used: CortexSlab, ProbeShank/probePoint, Pyramidal. No new kit component.

### Source log (full pass, 29 Dec 2026)
- Shimazaki & Shinomoto 2010, J Comput Neurosci 29:171, PMC2940025: read via Claude in Chrome (equations as rendered images). CONFIRMS: the page's Poisson-based kernel cost is their Eq. 10. "[ours]" on that cost replaced by "[source: Shimazaki and Shinomoto 2010, equation 10]" (the cross-trial cost stays our derivation); "not used" note removed; reference entry added.
- Henze et al. 2000, J Neurophysiol 84:390, publisher's free full text: read via Claude in Chrome (finding recorded for Neurons, Synapses & Neural Signaling). Used in section 1: >60 µV within ~50 µm, nothing beyond ~140 µm, ~1,100 neurons within 140 µm and 120–140 within 50 µm (rat CA1). This page never carried the "attributed to Pedreira, not opened" caveat itself (it lives in the signalling lesson); it now cites Henze directly.
- Omi & Shinomoto 2011: UNAVAILABLE (not on PMC, subscription); kept as a named note.
- Every [source] tag now names its source and links to its Technical-references entry.
