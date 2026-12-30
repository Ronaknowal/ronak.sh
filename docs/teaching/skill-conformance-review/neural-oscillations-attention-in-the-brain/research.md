# Row 27 research and design (stage 1)

Row 27, topic id `neural-oscillations-attention-in-the-brain`, catalogue title **Neural Oscillations &
Attention in the Brain** (wave four, rows 23–30, reader order: after *Spectral and Time-Frequency
Analysis of Neural Signals*, row 26). Review port for stage 2: 7745.

Read before designing: the batch brief (all of it: wave-four ownership, the carried rules, the visual
rule and "Draw everything"), `neuro-terms.md` (every block and round 1 to 24), `resume-rulings.md`,
the lesson-authoring skill (SKILL.md, visuals-and-labs.md), the published pages *Internally Generated
States & Neural Correlates of Behavior* (`neurostates.jsx`, which names attention and links here) and
*Spike Trains, Local Field Potentials & Neural Population Activity* (`spike-trains.jsx`, which links
here). Row 26's folder held only pilots when this was written (`pilot_bursts`, `pilot_aperiodic`,
`pilot_estimators`, `pilot_spikeleak`); its research.md did not exist yet. Row 24 (*Firing-Rate
Models…*) had no folder. Section 11 lists what this page assumes from rows 24 and 26, to be checked
before building.

Catalogue entry (`neural-expansion.js`, `neuralExistingBlueprints`): summary "build intuition for
rhythmic dynamics before evaluating what oscillatory measurements can reveal about attention";
outcomes "explain how an excitatory/inhibitory loop can generate a rhythm and what that mechanism
predicts" and "explain competing interpretations of a task-related oscillatory association";
sequence: start from a rhythm measured with the spectral tools; generate a rhythm from the E/I
firing-rate model; connect phase, amplitude and coupling to candidate mechanisms; connect rhythms to
task timing and attention hypotheses; inspect common-input and movement alternatives; identify the
measurements needed for stronger claims; visual "toy oscillator and task-aligned trace explorer",
question "Does phase locking imply that one region controls another?", "compare coupled oscillators
with two oscillators driven by a common input"; practice "explain two synthetic phase-locking results
with different mechanisms ... proposes a discriminating test"; misconceptions "every neural
fluctuation is not a stable oscillator" and "named frequency bands do not correspond one-to-one with
mental functions"; review focus "this lesson owns mechanisms and how attention claims are read; the
earlier spectral-analysis lesson owns power, phase, windowing and rhythm-versus-aperiodic
measurement, so link to it rather than re-teach."

Ownership (brief, wave four): **what an oscillation is, how it is generated, phase, and the attention
claims with their conditions.** Leaves: spectra, windows, multitaper, wavelets, the burst-vs-Gaussian
amplitude statistics, aperiodic background, how phase and coherence are *measured* (row 26); the E/I
rate equations, fixed points, nullclines and the Hopf condition (row 24); internal states as such and
"a correlate is not a cause" with three wirings (row 21, *Internally Generated States*, published,
round 20: "Oscillations are row 24's" there means this row in the present numbering); information
measures (row 28); causal graphs and perturbation designs in depth (*Causal Neural Inference,
Confounding and Perturbation Evidence*, later); EEG as a measurement and its artifacts in general
(*EEG, Event-Related Potentials and MEG Measurement*, later).

## 1. The reader's question, and the answer in plain words

**Opening (world first, then the bench).** Two swings hang side by side in a playground. Some
afternoons they swing in step for minutes on end; on other afternoons they drift apart. On the
afternoons when the parent watches the left-hand child closely, the two swings move more in step.
Is the left swing pulling the right one along through the shared crossbar? Is the parent, standing
between them, simply pushing both? Or did the parent just push harder that day, so that both swings
went higher and their swaying became easier to see?

The bench version: a monkey keeps its eyes on a dot and attends to one of two drifting gratings.
Electrodes in V1 and V4 record the local field and spikes. When the grating that drives one V1 site
is attended, the gamma rhythm of that V1 site and of the V4 site move more in step
(Bosman et al. 2012, as quoted in section 3). **Does the shared rhythm carry the attended signal from
V1 to V4, or does it only accompany it? What would an engineer have to measure before building on the
rhythm, for example a decoder or a stimulator that is timed to it?**

**The answer in plain words (pilot numbers; finals will replace them).**
1. A peak in a spectrum is not yet an oscillator. A loop of excitatory and inhibitory cells makes a
   rhythm in two different ways: as a **sustained** rhythm that runs by itself (a limit cycle) or as a
   **damped** ring that noise keeps kicking (a stable focus). In our E/I rate model [ours, pilot]
   both give a clear peak, and a two-number linear resonator (the no-mechanism rival: filtered noise)
   reproduces that peak in both cases. They differ in how steady the amplitude is: the envelope CV
   (spread of the amplitude ÷ its mean) was .21 to .37 for the sustained rhythm at low noise and .52
   to .62 for the damped one, where filtered noise gives about .52; at three times the noise the
   two came together (.37 to .40 against .40 to .49). Recorded gamma in monkey V1 is consistent with the
   damped kind: bursts "statistically indistinguishable from those found in filtered broadband noise"
   (Burns, Xing & Shapley 2011); other generators, nonlinear networks among them, would look the same.
2. The mechanism predicts things a peak alone does not: in our model the peak moved from 24 Hz to 50
   Hz as the drive rose [ours, pilot], and making inhibition 1.5 times slower (τ_I 4 → 6 ms) lowered it (24 to 20 Hz; 43 to
   28 Hz, where it also tipped the damped network into a sustained rhythm) [ours, pilot]. In monkey V1,
   "gamma frequency increases monotonically with contrast" (Ray & Maunsell 2010), which is what a
   locally generated E/I rhythm predicts and what a clock of fixed frequency would not (a common input
   whose own frequency moved with contrast is not excluded).
3. Phase locking between two sites does not say that one controls the other. In our simulation
   [ours, pilot] a link from A to B (5 ms delay) gave a phase-locking value (PLV) of .87 to .90 with A
   ahead by 4.6 to 4.9 ms; a hidden source driving both, with 2 and 7 ms delays and no link at all,
   gave .80 to .82 with A "ahead" by 4.3 to 4.6 ms; and even with equal delays the hidden source made a
   "leader" (B ahead by 0.6 to 1.0 ms), because the two sites differ and each adds its own phase shift.
   **The lag rule ("the leader drives") names the wrong wiring, twice over.** Brief pulses into A at random times told them apart at once: B's phase 20 ms after
   a pulse gathered to a concentration of .67 to .72 with the link and stayed at .03 to .07 (sham
   times .09 to .14) without it. **The no-model check, "set one rhythm and look at the other", is the
   rival that answers the question.**
4. A rise in coherence with attention can come from things other than a change in timing. With the
   locking of every spike to the rhythm held fixed [ours, pilot]: raising the rate by 20 % raised
   spike-field coherence by 8 to 42 % in 5 of 5 runs and left the pairwise phase consistency (PPC)
   level (×0.93 to ×1.07); raising the rhythm's power by 69 % raised PPC by 16 to 28 %, only because
   the phase is read more accurately from a stronger rhythm; and with a fixed link between two
   fields, raising the sender's power from rms 1 to 1.3 raised field-field coherence from .13–.23 to
   .22–.33 while the estimated link stayed level (.31–.43 against .33–.42). The published claim that
   coherence is "not the cause but the consequence of communication" (Schneider et al. 2021) is this
   mechanism. PLV is biased upwards by (1 − L_φ²)/N_sp, which matters only at small spike counts (F3 adds 30- and
   100-spike arms to show it; at the pilot's 3,000 spikes PLV was level too, ×0.97 to ×1.03).
   **The plain rivals: the rate difference itself (Buffalo et al. 2009: 23 % in V4) and a
   comparison matched for rate and power.**
5. Rhythms in behaviour need the right null. The common shuffle-in-time test flags any variation
   of the detection rate over delays as a rhythm, slow or not; slow (aperiodic) wandering is one case.
   A detection rate that varies over delays but has no rhythm was declared rhythmic at 4–8 Hz in 43 to 76 % of simulated experiments by the common
   shuffle-in-time test, and in 2 to 5 % by a test against an autoregressive surrogate [ours, pilot],
   which still found a real 6 Hz rhythm in 73 % (small) and 100 % (larger) of experiments. A
   published reanalysis found "no evidence for behavioural rhythms in attentional switching after
   accounting for aperiodic temporal structure" (a reanalysis named in the stage-1 design, since withdrawn: see the source log;
   case only).
6. Movement makes rhythms too: the induced gamma response of scalp EEG after a stimulus "reflects
   properties of miniature saccade dynamics rather than neuronal oscillations" (Yuval-Greenberg et
   al. 2008). Eye tracking belongs in every attention-and-rhythm study.

**What the engineer does differently after reading.** Before building a device on a rhythm, asks
whether it is sustained or noise-driven (and therefore whether its phase can be predicted more than
a cycle or two ahead); expects its frequency to move with drive and contrast; never reads a wiring
from a lag; compares synchrony with PPC at matched rate and power (spike-field coherence moves with rate; PLV is
biased at small spike counts);
tests behavioural rhythms against an aperiodic surrogate; records the eyes; and asks for a
perturbation (stimulate one site, or entrain at a chosen frequency, as Cardin et al. 2009 did) before
claiming that a rhythm carries a signal.

**Simple rivals named, unsoftened, in the opening, every comparing section, the answer, the closing
table and Readiness:** the hand rules "a peak means an oscillator", "a band means a function" and
"the leader drives"; filtered noise (the linear resonator) as the no-mechanism rival for generation;
the rate difference (no rhythm at all) and the matched comparison for attention effects; the
aperiodic surrogate for behavioural rhythms; and the no-model check: perturb one rhythm and look.

## 2. The world: the playground swings

Entered in `neuro-terms.md` ("Worlds taken"), checked against every world there (N7's car over the
speed bumps is a resonance too, but a car's body on its springs, never a swing; no water, clock,
light, gauges, corridor, crowd, fire, till, joke, salt) and the repository ("swing" as a playground
object appears nowhere in `src/learn/data/topics`; "pendulum" appears only as RL control
environments). All numbers invented; nothing is claimed about real children or playgrounds.

| playground | tissue | lesson idea |
|---|---|---|
| a swing left alone slows and stops | an E/I loop below the Hopf point (row 24) | damped ring, stable focus |
| gusts of wind, at random | noisy input | noise-driven rhythm: starts, fades, restarts |
| a child pumping the legs | an E/I loop past the Hopf point | sustained rhythm (limit cycle) |
| how high the swing goes | the envelope (amplitude) | envelope CV: steady or variable height |
| the chain's length sets the period | inhibition's time constant sets the period | what the mechanism predicts |
| two swings on one sagging crossbar | a link from site A to site B | coupling |
| a parent between the swings pushing both, the left one first | a hidden common rhythmic input with unequal delays | common input; false leader |
| a tap on the left swing | a brief stimulation pulse in A | perturbation: does B follow? |
| handing a ball to a child, easy only when the swing comes near | input arriving at the excitable phase | phase window (communication through coherence) |
| watching the left child closely | attention | the condition being compared |
| pushing harder that day | higher power or rate | the confound of section 6 |

Where the world stops: a swing's period is set by its chain alone and hardly changes with how hard it
is pushed, while a network's frequency moves with its drive (finding 2). The page says this once, at
the point where frequency against drive is shown.

## 3. Biology first, then the question

- **What is recorded.** The local field is mostly summed synaptic current near the electrode
  (taught in *Spike Trains, Local Field Potentials & Neural Population Activity*, linked). When many
  cells receive input at the same moment in each cycle, those currents add up into a rhythm the
  electrode can see; spikes then cluster at one phase of it.
- **Names of rhythms, by source.** Bands differ between sources, and the page shows that they do:
  gamma "30-90 Hz" (Fries 2015), "30-100 Hz" (Jensen & Mazaheri 2010), "30-80 Hz" (Ray & Maunsell
  2010), "25-90 Hz" (Burns et al. 2011), "20-80 Hz" (Cardin et al. 2009); alpha "8-13 Hz" (Jensen &
  Mazaheri), alpha-beta "8-20 Hz" (Fries 2015); theta "7-8 Hz" as attention's sampling rhythm
  (Fries 2015) but "4 Hz" in Landau & Fries 2012. A band name is a range someone chose, not a
  mechanism and not a mental function (misconception 2).
- **Generation.** "Gamma-band rhythmogenesis is inextricably tied to perisomatic inhibition"; gamma
  oscillations "are short-lived and typically emerge from the coordinated interaction of excitation
  and inhibition"; the frequency "varies extensively depending on the underlying mechanism" (Buzsáki
  & Wang 2012, abstract). In model networks the frequency is "determined essentially by the ratio of
  time scales of excitatory and inhibitory currents" and by "the balance between the mean recurrent
  excitation and inhibition" (Brunel & Wang 2003, abstract; leaky integrate-and-fire networks).
  Driving fast-spiking interneurons with light in mouse barrel cortex "amplified gamma", and "the timing of a sensory input relative to a gamma
  cycle determined the amplitude and precision of evoked responses" (Cardin et al. 2009, abstract).
- **Sustained or stochastic?** V1 gamma bursts were "statistically indistinguishable from those found
  in filtered broadband noise", so "V1 LFP data did not contain clock-like gamma-band signals" (Burns
  et al. 2011, macaque V1); episodes are "<100 ms on average" with "stochastic statistics of the
  incidence and duration" (Xing et al. 2012, awake and anaesthetized macaques).
- **Attention.** Fries, Reynolds, Rorie & Desimone (2001) is named only as an early report on attention
  and gamma synchronization in V4; its content is not stated (read as a summary only, no fragment); the attended stimulus's V1 site
  gamma-synchronized with V4 while the other did not, and its gamma peak frequency was slightly higher
  (Bosman et al. 2012, abstract; full text at PMC3457649 may be read in stage 2 if PMC serves it: stop at
  the first refusal, numbers from the text only, table values only from a page image, nothing read off a
  plotted figure, each number with its condition); alpha as
  "pulsed inhibition" of task-irrelevant regions (Jensen & Mazaheri 2010, a framework, with the
  prediction "optimal task performance will correlate with alpha activity in task-irrelevant areas");
  pre-stimulus EEG phase "accounted for at least 16% of variability in detection performance" in the
  theta and alpha bands (Busch, Dubois & VanRullen 2009, flashes at each person's threshold); a reset
  flash followed by detection fluctuating at about 4 Hz, in antiphase at the two locations (Landau &
  Fries 2012, abstract). The same attention raised firing rates in V4, V2 and V1 by 23 %, 19 % and 5 %
  (Buffalo et al. 2009, already quoted on *Internally Generated States*; linked, not requoted).
- **The engineering question.** A device that times stimulation to a rhythm's phase, or decodes from
  rhythm power, depends on what the rhythm is: whether its phase can be forecast, whether its
  frequency is fixed, and whether a change in it is a change in timing or in something else (rate,
  power, eye movements). What would an engineer measure before relying on it?

## 4. The story, section by section (with the bridge and the need for each idea)

0. **Opening** (section 1): the swings, then the V1–V4 bench; In-brief paragraph with every rival.
   Nothing about patients or devices in use.
1. **What an oscillation is.** Need: the reader must see the object before any spectrum. D1 (cells,
   synaptic currents, the field electrode, the rhythm and spikes clustering at one phase) and D2 (one
   cycle read as a phase wheel: excitable and inhibited halves). One reminder box: power and phase as
   measured in row 26 (linked; no window or estimator taught here). Bands by source (table, section
   3). Bridge: a rhythm is there in the field; what makes it?
2. **How a loop makes a rhythm.** D3 (the E/I loop: E excites I, I inhibits E with its own time
   constant; one cycle traced in four steps). The rate equations quoted from row 24 (linked; fixed
   points and the Hopf condition not re-derived) and run with noise. D4 (the two regimes as phase-plane
   pictures: a spiral that winds in, kicked by noise; a closed loop that noise jitters). Results F1a:
   both regimes give a peak; the linear resonator rival copies the peak; the envelope CV separates
   them at low noise and not at high noise. Lab 1. The swing: gusts vs pumping. Burns et al. and Xing
   et al. quoted as what V1 gamma looks like. Bridge: if the mechanism is a loop, what does it predict
   that a peak does not?
3. **What the mechanism predicts.** F1b: frequency against drive and against inhibition's time
   constant (D5: the loop with a dial on each). Ray & Maunsell's contrast result printed as the
   tissue's version, with their condition (V1, awake macaques, contrast). Where the swing stops
   (period fixed by the chain). Cardin et al. as the perturbation that tested the inhibition claim.
   Bridge: the rhythm also gives every input a time of arrival; does that matter?
4. **Phase as a window: candidate mechanisms.** D6 (an input arriving at the excitable phase versus
   the inhibited phase of the receiver, and the response it gets), Cardin's sensory-timing sentence as
   the evidence it can happen; communication through coherence stated as Fries proposes it (quoted)
   and marked as a hypothesis; alpha as pulsed inhibition (Jensen & Mazaheri) as a second hypothesis.
   Cross-frequency coupling named once, with Aru et al.'s caveat ("apparent CFC can appear because of
   spectral correlations due to common non-stationarities"); not simulated. Bridge: these hypotheses
   all need two rhythms in step; what does "in step" tell us?
5. **Phase locking does not name a wiring.** D7 (four wirings: A drives B; hidden source with
   unequal delays; hidden source with equal delays; no link), D8 (the pulse test). F2 table and lab 2
   (the catalogue visual). The lag rule fails; the pulse test works. Link back to the three wirings of
   *Internally Generated States* (correlate vs cause, taught there); new here: phase lag as the
   tempting false clue, and a pulse that resets one rhythm as the intervention. Zero-lag mixing (one
   source seen by two electrodes), coherence's bias with trials and the imaginary part are row 26's
   (its ownership note, 27 Dec): one sentence and a link. Bridge: attention raises locking; is that a
   change in timing?
6. **When attention raises coherence: what else rises.** D9 (spikes on a rhythm: same locking, more
   spikes; same locking, a stronger rhythm under the same noise), D10 (sender, link, receiver, with
   their powers). F3 table and lab 3. The three measures (PLV, PPC, spike-field coherence) defined
   by what they compute; Vinck et al.'s bias statement and Lepage et al.'s rate dependence quoted.
   Schneider et al.'s alternative reading of inter-areal coherence. The rate difference as the plain
   rival. Movement: Yuval-Greenberg et al. (D11: the eye, a microsaccade, the scalp electrode and the
   spike potential). Bridge: rhythms are also claimed in behaviour itself.
7. **Rhythms in behaviour: attention that samples.** D12 (the reset-and-probe trial timeline: cue
   flash, delay grid, target, report). Landau & Fries's 4 Hz and Fries's "7-8 Hz" as the claim. F4:
   shuffle-in-time against the aperiodic surrogate, with the rhythm absent and present. Lab 4.
   (no published reanalysis quoted: see the source log). Row 26's aperiodic background linked (the same idea seen in
   behaviour). Bridge: what would make any of these claims strong?
8. **The measurements that make a claim strong.** Closing table: each claim, the plain reading that
   competes, the rival or control that separates them, our number, what it cannot settle. Recording
   plan (two sites, spikes and field, eyes, rate and power reported per condition), analysis plan
   (PPC at matched rate and power; surrogates; lags never read as wiring), perturbation (pulse,
   entrainment at chosen frequencies as Cardin et al. did; phase-timed stimulation). The no-model
   check in the last line: perturb one rhythm and look.
9. **What the final runs were held to** (success lines and results).
Practice, Further learning, Technical references, Readiness.

## 5. Overlaps: taught there, reminded here, new here

| idea | taught in | here | new here |
|---|---|---|---|
| the field as summed synaptic currents | *Spike Trains, LFP & Population Activity* | one sentence + D1 | spikes clustered at a phase |
| power, PSD units, windows, multitaper, wavelets | row 26 | linked, one reminder box | — |
| phase and coherence as measured quantities; coherence's bias with trials; zero-lag mixing; Im C; reference | row 26 (ownership note in neuro-terms, 27 Dec) | used, linked; C and \|C\| in row 26's notation | rate dependence of spike-field coherence, phase error from a weak rhythm, coherence rising with sender power at a fixed link; PPC defined here (row 26 does not list it) |
| common input versus coupling | here (row 26's note) | — | F2, D7, D8 |
| bursts vs Gaussian rhythm vs steady rhythm with the same band power; the share above 6 × median and the 1/64 law | row 26 | the statistic used, linked | which **dynamics** produce which: a noise-kicked focus gives the Gaussian rhythm (1/64), a noisy limit cycle a near-steady one (well below 1/64) |
| aperiodic background in spectra | row 26 (pilot E3) | linked | aperiodic structure in **behaviour** time courses and the surrogate test |
| spike leakage into the field | row 26 (pilot spikeleak) | linked in section 6 | — |
| E/I rate equations, nullclines, fixed points, Hopf | row 24 | equations quoted, linked | noise on top; envelope; frequency vs drive and τ_I |
| attention as an internal state; Buffalo's rate changes | row 21 *Internally Generated States* | linked | attention and rhythms |
| correlate ≠ cause; three wirings; "set the reading" | row 21 | linked | phase lag as false clue; the pulse as the setting |
| Fisher information, information measures | N19, row 28 | not used | — |
| causal graphs, perturbation designs in depth | *Causal Neural Inference…* | forward link | — |
| EEG measurement and artifacts in general | *EEG, Event-Related Potentials and MEG Measurement* | forward link | the microsaccade gamma case only |

## 6. Derivations, with their conditions

**6.1 Damped ring and filtered noise.** Near a stable focus with eigenvalues −γ_d ± i·2πf_d (γ_d the decay
rate, s⁻¹; row 24's linearisation), small noisy input gives a linear system whose output is noise
filtered by a resonance: a spectral peak near f_d with half-power width about γ_d/π (for γ_d ≪ 2πf_d).
An AR(2) process with complex poles whose pole radius is e^{−γ_d/f_s} and whose angle is 2πf_d/f_s is
the sampled version: the linear resonator
rival. Its band-passed output is Gaussian, so its envelope is Rayleigh distributed with CV √(4/π − 1)
= 0.523 (exact for a Gaussian narrow-band process). Conditions: linear regime (small noise), stationary.
A limit cycle with small noise has an envelope near its fixed amplitude (CV → 0 as noise → 0); with
large noise both regimes leave the linear description and the CV is not given by this formula. The
page states both conditions where the numbers are shown.

**6.2 The number of cycles a phase is kept.** For the damped ring the phase forgets itself on the time
scale 1/γ_d; cycles kept ≈ f_d/γ_d. For the sustained rhythm, phase diffuses slowly (phase diffusion of a
noisy limit cycle) and is kept for many more cycles. Consequence for a device: phase forecast more than
about f_d/γ_d cycles ahead is no better than chance for a damped ring. (Measured in F1 as the decay of
the autocorrelation of the analytic signal; not piloted yet: planned as a check, not a success line.)

**6.3 Lag from a hidden source.** If a source S reaches A after d_A and B after d_B, and A and B only
follow S (no link), then at the rhythm's frequency f the phase difference is 2πf(d_B − d_A) and the
apparent lag is d_B − d_A (here 5 ms), whatever the wiring between A and B. A link A → B with delay
d_AB gives lag d_AB. So equal lags arise from two wirings; the lag cannot decide. (Exact for identical
linear followers.) If the followers differ (here their drives, 0.90 and 0.95), each adds its own phase
shift at the rhythm's frequency, and a hidden source makes a "leader" even with equal delays: pilot
−0.6 to −1.0 ms at d_A = d_B, and 5 − 0.6 ≈ 4.4 ms for the unequal pair. F2 prints the equal-delay lag
as a result.

**6.4 Pulse test.** A pulse into A shifts A's phase by an amount that depends on A's phase at the
pulse (a phase response). If A drives B, B's phase after the pulse is concentrated (phase-locked to
the pulse) across pulses; if B is independent of A, B's phase at fixed times after pulses is uniform,
and its concentration over n pulses is that of n random angles (expected about √(π/(4n)), 0.096 at
n = 85). Condition: pulses at random times, unrelated to S.

**6.5 Why rate and power move synchrony measures.**
(a) PLV over N_sp spikes with true locking value L_φ has E[PLV²] = L_φ² + (1 − L_φ²)/N_sp, the mean square, not the square of the mean (independent
phases); PPC removes the 1/N_sp term and is unbiased for L_φ² (Vinck et al. 2010: "the sample estimate of the PPC is a bias-free and
consistent estimator"). (b) Spike-field coherence: for a Poisson train with rate R and locking L_φ, the
cross-spectrum grows with R and the spike spectrum is about R (flat), so coherence grows with R at fixed
L_φ (Lepage et al. 2011: it "depends on the expected rate of spiking"); the page shows this numerically,
not as a closed form. (c) Phase read from a noisy field: the measured phase = true phase + error whose
spread shrinks as the rhythm's power rises against the noise in the band; the measured locking is the
true locking times the mean resultant of the error, so it rises with power at fixed true locking.
(d) Field-field coherence with receiver = g·sender + own noise: coherence |C|² = g²S_send(f)/(g²S_send(f) +
S_noise(f)), where S_send(f) is the sender's density at f as measured, with the noise it transmits
(condition), and S_noise(f) the receiver's own; it rises with S_send(f) at fixed g, while the transfer
estimate S_xy/S_xx = g stays.

**6.6 Behavioural surrogates.** Shuffling trials across delays makes every delay share the same chance
of detection: its null is "no structure over delays at all", only binomial scatter. Any variation over
delays beyond the binomial, slow or not, rhythmic or not, then counts as "a rhythm" when the test looks at
4–8 Hz amplitude: the pilot's ρ_AR = 0 row (a course independent from delay to delay, fixed per person)
was flagged in 72 % of experiments. Slow (aperiodic) structure is one instance of it. An AR(1) surrogate with the fitted coefficient keeps the
slow structure and asks only whether 4–8 Hz exceeds what such structure gives. (Our derivation, stated
as ours; no published method is attributed.)

## 7. The world, exact answers and pilot numbers

**The simulated network (pilots/wc.py, wcnet.py; equations and the oscillatory weights follow the
Neuromatch Academy Wilson–Cowan tutorial, W2D5 Tutorial 3, read 27 Dec: w_EE 6.4, w_EI 4.8, w_IE
6.0, w_II 1.2, sigmoid gains 1.2 and 1.0, thresholds 2.8 and 4.0; [source, the tutorial's choice]).**
Our choices [choice]: time rescaled so that τ_E = 2 ms and τ_I = 4 ms (the tutorial has 1 and 2 ms, a
dimensionless clock), so that peaks fall at 24 to 50 Hz; Ornstein–Uhlenbeck input noise with time
constant 2 ms and SD 0.1 or 0.3; drive I_E 0.8 and 0.95 (past the Hopf point: limit cycle) and 1.05
and 1.2 (before it: stable focus; eigenvalue real parts +53, +14, −14, −56 per second). Euler steps of
0.05 ms (P1) or 0.1 ms (P1b, P2). Our own code; only the equations and parameter values are taken from the tutorial. **Coordinator's
decision (27 Dec): two pages must not ship different equations for one E/I loop. Before stage 2 this row
waits for row 24's approved design, then adopts its equations and parameters (and later copies its
program byte for byte, tested equal), and the pilots are redone.**

**Pilot P1 (seeds 1–3, 60 s each, not for the page).** Envelope from a ±10 Hz band around the peak.

| drive I_E | noise SD | regime | peak (Hz) | peak width (Hz) | envelope CV | linear resonator fitted to it: envelope CV |
|---|---|---|---|---|---|---|
| 0.8 | 0.1 | sustained | 24 24 24 | 5–6 | .222 .214 .212 | .532 .512 .508 |
| 0.8 | 0.3 | sustained | 29 28 27 | 18–22 | .399 .394 .377 | .531 .525 .507 |
| 0.95 | 0.1 | sustained | 34 35 35 | 5–7 | .371 .352 .334 | .509 .537 .504 |
| 1.05 | 0.1 | damped | 42 41 39 | 13–14 | .521 .564 .600 | .535 .513 .515 |
| 1.05 | 0.3 | damped | 34 36 34 | 15–19 | .402 .412 .408 | .530 .525 .524 |
| 1.2 | 0.1 | damped | 51 49 49 | 16–17 | .603 .619 .610 | .531 .528 .514 |
| 1.2 | 0.3 | damped | 40 36 39 | 20–28 | .457 .486 .468 | .525 .523 .516 |

Honest effect: at noise 0.1 the sustained rhythm's envelope CV (.21–.37) lies below every damped run
(.52–.62) and below the fitted resonator (.50–.54); the damped runs sit at or above the resonator.
At noise 0.3 the regimes overlap (.38–.40 against .40–.49). Every run has a clear peak (peak over
background 34 to 1,985 times). The pilot's envelope statistic is envelope CV; finals use row 26's
share above 6 × median (row 26's word; 1/64 for any Gaussian rhythm) and print envelope CV beside it.
Expected from 6.1: about 1/64 for the damped network at low noise, near 0 for the sustained one.

**Pilot P1b (seeds 1–3, 20 s).** Inhibition 1.5 times slower: I_E 0.8, peak 24 → 20 Hz (envelope CV
.20 → .14); I_E 1.05, peak 43 → 28 Hz and the envelope CV fell from .48 to .08–.13: the slower loop is
past its Hopf point. So "slower inhibition lowers the frequency" holds here, and the regime can change
with it; F1b reports both.

**Pilot P2 (seeds 1–3, 30 s; sites A and B with drives 0.90 and 0.95, hidden source 0.92; link or
source weight 0.6; 85 pulses of 2 ms, amplitude 3, every 250–450 ms):**

| wiring | PLV A–B | lag, A ahead (ms) | B's phase concentration 20 ms after a pulse into A | same at sham times |
|---|---|---|---|---|
| A drives B, 5 ms | .890 .876 .871 (no pulses: .896 .884 .871) | +4.8 +4.9 +4.6 | .673 .716 .685 | .109 .165 .066 |
| hidden source, 2 and 7 ms | .797 .795 .812 | +4.4 +4.3 +4.4 | .034 .073 .056 | .100 .142 .091 |
| hidden source, equal 4 ms | .809 .802 .818 | −0.7 −1.0 −0.6 | .084 .118 .045 | .084 .085 .087 |
| no link | .044 .016 .061 | (meaningless) | .055 .039 .215 | .059 .088 .122 |

Honest effect: the lag of the hidden source with unequal delays equals that of the link to within
0.6 ms; the pulse test separates them in every run. (The 0.215 in the no-link row is one seed's
chance value at n = 85; finals print concentrations against the null band for n pulses.)

**Pilot P3b (seeds 1–5, 300 trials of 1 s, locking concentration 0.5 fixed, field = rhythm + noise
of rms 4, phase from 32–48 Hz, multitaper spike-field coherence over 38–42 Hz; common random numbers
so that conditions differ only in the named factor):** ratio to the base condition (10 Hz, rhythm rms
1), per run:

| change | PPC | spike-field coherence | PLV |
|---|---|---|---|
| rate +20 % (12 Hz) | .937 1.068 1.010 1.054 .932 | 1.269 1.269 1.077 1.421 1.081 | .967 1.031 1.003 1.025 .965 |
| rhythm power +69 % (rms 1.3) | 1.212 1.257 1.279 1.164 1.218 | 1.184 1.181 1.160 1.131 1.154 | 1.099 1.119 1.128 1.078 1.102 |
| both | 1.172 1.317 1.330 1.259 1.180 | 1.503 1.506 1.280 1.592 1.268 | 1.079 1.143 1.149 1.119 1.084 |

Base PPC .015 to .026 against a true value of .059 for exact phases: the phase error of a noisy field
alone cut the measured locking by more than half. Pilot P3 (first version, field noise rms 1, single
FFT bin) gave changes too small to see across seeds; the noise level was raised (recorded here, and on
the page if F3 keeps it: "with a quieter field the power effect was smaller").

**Pilot P3 part b (seeds 1–3, 60 s; receiver = 0.4 × sender delayed 8 ms + own noise + own rhythm):**
coherence at 40 Hz .229 .131 .160 → .325 .221 .248 when the sender's rhythm went from rms 1 to 1.3;
estimated transfer .425 .313 .375 → .418 .331 .381 (true 0.4).

**Pilot P4 (100 experiments per row; 12 people, 50 delays of 20 ms from 100 ms, 30 trials each;
detection logit 0.4 + an AR(1) course over delays with SD 0.6 and carry-over ρ_AR, the same on all of a
person's trials; quadratic detrend; max amplitude at 4–8 Hz; 200 null draws):**

| ρ_AR | rhythm (logit amplitude at 6 Hz) | shuffle-in-time, share p < .05 | AR(1) surrogate, share p < .05 |
|---|---|---|---|
| 0 | 0 | .72 | .04 |
| 0.5 | 0 | .76 | .04 |
| 0.8 | 0 | .63 | .02 |
| 0.9 | 0 | .43 | .05 |
| 0.8 | 0.25 | 1.00 | .73 |
| 0.8 | 0.5 | 1.00 | 1.00 |

Honest effect, and a lesson in it: at ρ_AR = 0 the course still varies from delay to delay (fixed for
each person), and the shuffle calls that variation a rhythm. The shuffle tests "any structure", not
"a rhythm". Finals add the control with no course at all (SD 0), where the shuffle must hold 5 %.

**Processor time in stage 1:** about 12 minutes of slot time over seven pilot calls (P0 0.1, P1 2.2,
P1b 2.5, P2 3.5, P3 0.6, P3b 0.4, P4 2.9), all through small.sh, NumPy only.

## 8. The experiment plan, fixed before any final number is read

Seeds: finals use 27000 + 100·part + run; pilots used 1–7, 99, 100–103, 1000–1005 and are never
printed. Every program sets OMP_NUM_THREADS=1 and runs through small.sh. Every setting goes into the
saved file name; all outputs merged into one `results.json` for the page (brief: ship few files).
Noise for the rate model is drawn in blocks (the pilot's per-step generators cost about 0.19 ms per
step). Budget: **25 processor minutes for all finals; ask at 20.** One F1 configuration is timed
before the rest is queued. 95 % t intervals over runs (explained at first use); counts with 95 %
Wilson intervals.

**F1. Peak, envelope and frequency (sections 2–3).** 20 runs × 60 s per configuration. (a) Regimes:
drive I_E ∈ {0.8, 0.95, 1.05, 1.2} × noise SD ∈ {0.05, 0.1, 0.2, 0.3}. Measures: peak frequency, peak
over background, row 26's share above 6 × median (1/64 for a Gaussian rhythm) and envelope CV, cycles kept (6.2, a check),
and the same for the linear resonator (AR(2)) fitted to each run and simulated for the same length.
Also the envelope CV from 20 s, to show how much recording it needs. (b) Frequency against drive: I_E
from 0.75 to 1.4 in 0.05 steps at noise 0.1, and τ_I × {0.75, 1, 1.25, 1.5} at I_E 0.8 and 1.05; the
regime (sign of the eigenvalue's real part) printed beside every frequency.
Success lines: **L1** at noise 0.1, every run of both sustained drives has envelope CV below every run
of both damped drives (pilot: yes). **L2** at noise 0.1, damped runs' median envelope CV within ±.06 of
the fitted resonator's (pilot .56–.61 against .52; may fail upwards: then the page says the damped
network's envelope is *more* variable than filtered noise, nonlinear saturation, seen in the pilot).
**L3** the noise level at which the two regimes' envelope CV ranges first overlap is printed, whatever it
is (pilot: between 0.1 and 0.3). **L4** peak frequency rises with drive across 0.75–1.4 (Spearman > .9
on medians). **L5** slower inhibition lowers the peak frequency at both drives. What could come out
otherwise: the frequency could fall with drive in part of the range (then printed as found, beside
Ray & Maunsell's tissue result, with no claim of agreement); the regimes could overlap already at 0.1
with 20 s of data (then the page says how long a recording is needed).

**F2. Phase locking and the pulse test (section 5; partly a demonstration, said so).** Wirings: A → B
(5 ms), hidden source with delays (2, 7) ms, hidden source (4, 4) ms, no link, and one more: **A → B and
hidden source together** (a link that the pulse must still find when a common input also locks
them). Link and source weights calibrated on tuning run 1 by bisection so that PLV is .80 ± .02 in
every locked wiring (so that locking strength does not differ between wirings). 20 runs × 30 s, pulses
on and off, same pulse times across wirings. Measures: PLV and PPC of A–B phases, lag (ms), B's
pulse-locked concentration at 10, 20 and 40 ms against the null band for n pulses and against sham
times, and A's own concentration (to show the pulse reset A in every wiring). Success: **L6** lag of
the unequal hidden source within ±1 ms of the link's in median (pilot 0.4). **L7** pulse-locked
concentration of B above the 95 % null value in ≥ 19 of 20 runs for both wirings with a link, and in
≤ 3 of 20 for every wiring without one. **L8** with link + hidden source, the pulse still finds the
link (≥ 19 of 20). Not obvious and printed as the result: L6 and L8; L7 is a check.

**F3. What rises with attention when timing does not (section 6).** 20 runs, 300 trials of 1 s,
common random numbers. Conditions: base (rate 10 Hz, rhythm rms 1); rate +20 % (the size of
Buffalo's V4 change is a [choice] near 23 %); rhythm power +69 % (rms 1.3); both; and **a true timing
change** (locking concentration 0.5 → 0.6, rate and power fixed) as the control that needs the effect.
Field noise rms ∈ {1, 4} (the quieter field as a second level, since the pilot's first version
showed little). Measures: PLV, PPC, spike-field coherence (multitaper 38–42 Hz), and PPC computed after
**matching**: trials stratified by band power so that both conditions have the same power
distribution, spikes subsampled to the same count. **Small-count arm:** the base and rate +20 % conditions with
spikes subsampled to 30 and 100 per condition (same locking), PLV and PPC against the true L_φ², to show
PLV's 1/N_sp bias and PPC's lack of it. Field-field part: link 0.4 fixed, sender rms 1 →
1.3; and a true link change 0.4 → 0.5 at fixed power as its control; measures coherence and transfer.
Success: **L9** rate +20 %: spike-field coherence ratio > 1 with interval clear of 1; PPC ratio
interval inside [0.90, 1.10]. **L10** power +69 %: PPC ratio > 1, interval clear of 1; after matching,
interval inside [0.90, 1.10]. **L11** the timing control raises PPC with interval clear of 1, also after matching (the
matched measure keeps a real effect). **L12** field-field: coherence rises with sender power, interval
clear of 0; transfer's change interval inside ±0.03; the link control moves both. For L9, L10 and L12: an interval
that contains 1 (or 0) but is wider than its margin is printed as "not shown to be level", never "level".
**L12b** small-count arm: PLV at 30 spikes above √(L_φ² + (1 − L_φ²)/30) − .02 in median, PPC's interval
containing L_φ² (a check).
What could come out otherwise: matching by power may not remove the power effect if the stratification
is coarse (then the page prints the residual and says so).

**F4. Rhythms in behaviour (section 7).** 400 experiments per row, 300 null draws, same design as P4.
Rows: no course at all (SD 0; control: shuffle must hold); ρ_AR ∈ {0, 0.5, 0.8, 0.9} with no rhythm; ρ_AR 0.8
with rhythm 0.15, 0.25, 0.5 (power). Tests: shuffle-in-time; AR(1) surrogate; and one plainer rival,
**the detrend-only test** (a fixed threshold from the shuffle null after removing a 4th-order
polynomial). Success: **L13** shuffle holds 5 % (within 3.0–7.25 %: the 2.5 % and 97.5 % binomial quantiles of 400 experiments at p = .05 are 12 and 29) with no
course. **L14** shuffle above 30 % at every ρ_AR with a course and no rhythm. **L15** AR(1) surrogate
within the 95 % band at every no-rhythm row. **L16** AR(1) surrogate finds rhythm 0.5 in ≥ 90 %; its
power at 0.15 and 0.25 printed as found.

**Lab data.** Each lab is built from the saved finals of its section, never from its own recipe;
check_claims.py compares lab states with the tables.

## 9. Diagrams (draw everything the topic explains, at its place, before the plots)

Original SVGs in the module's charcoal-and-amber style, no green. Fixed colours across the page:
excitatory cells and their arrows amber; inhibitory cells and their arrows a light warm grey with flat
(bar) heads; site A amber, site B white-grey outline, hidden source dashed; measured traces solid,
hidden quantities dashed. **D** diagrams explain the object; **P** plots measure it and always come after
their diagram. Labels short; sentences in captions (text-zoom rule).

**D1. Cells, currents and the field electrode (section 1, first figure).** Schematic cortical patch,
"schematic, not to scale": four pyramidal cells (amber triangles with apical dendrites), two basket
interneurons (grey circles) whose axons wrap the pyramidal somata ("perisomatic inhibition"), a field
electrode tip among them and a distant reference. Synaptic currents drawn as small arrows into the
cells, all at the same moment of a cycle. Below, on one time axis (ms): the field trace (a rhythm of
about 40 Hz, scale bar in µV marked "scale bar of an idealized figure"), and a spike raster of the four
cells with ticks gathering near the trough. Labels: "synaptic currents add", "field (summed current)",
"spikes cluster at one phase".

**D2. One cycle as a phase wheel (section 1).** One cycle of the field trace unrolled above a circle
marked 0, π/2, π, 3π/2 (phase φ, radians, N7's symbol); the half of the cycle where inhibition has worn
off shaded "excitable", the other "inhibited"; a spike count histogram over phase bins drawn round the
wheel. Reminder label "phase measured as in Spectral and Time-Frequency Analysis".

**D3. The E/I loop, one cycle in four steps (section 2).** Two boxes E and I (populations), arrows E→E
(w_EE), E→I (w_IE), I⊣E (w_EI), I⊣I (w_II), external drive I_E into E, noise into both. Four small
panels in a row (stacked on phones), each with the two rates as bars: (1) E rises; (2) E drives I up
after τ_I; (3) I silences E; (4) I decays, E is free again. A clock under the four panels: "one period ≈
set by τ_E, τ_I and the drive".

**D4. Two ways to ring: phase-plane pictures (section 2, before P1 and lab 1).** Two panels, R_E
horizontal, R_I vertical (row 24's axes). Left, "damped": a spiral winding into a dot, with three noise
kicks drawn as short jumps that restart the spiral; beneath it a trace whose bursts start and fade.
Right, "sustained": a closed loop with a jittered path along it; beneath it a trace of steady height.
Swing icons in the corners (gusts; a pumping child). Caption: same peak in both; height steady only on
the right. **Third panel, the linear resonator (the no-mechanism rival):** white noise in → a box "AR(2):
two numbers, pole radius and angle" → a spectral peak, and its envelope drawn with its Rayleigh spread
(envelope CV 0.523). **Fourth panel, cycles kept:** two clocks with a hand each, one per regime; the
damped ring's hand spreads into a fan after about 1/γ_d (its phase forgotten in f_d/γ_d cycles), the limit
cycle's hand drifts slowly; under each, the decaying envelope of the analytic signal's autocorrelation.

**P1. Peak and envelope (section 2).** Spectra of both regimes and of their fitted resonator on one
axis; beside them the envelope CV of every run by noise level (individual marks), the resonator's
value and the Gaussian 0.523 line. From F1a.

**D5. Two dials on the loop (section 3).** D3's loop with a dial on the drive and a dial on inhibition's
time constant, and a small arrow from each to "frequency". P2 beside it: frequency against drive (regime
marked by mark shape), and against τ_I. Ray & Maunsell's statement in the caption as the tissue result,
not as a point on our axis.

**D6. Phase as a window (section 4).** A receiver's excitability as a periodic band (excitable /
inhibited halves); two input volleys arriving, one in each half; the receiver's response drawn as a
larger or smaller spike count beside each. A second row: two senders converging on one receiver, one
in step with its excitable phase (amber), one out of step (grey): only the in-step one gets through.
Labelled "hypothesis: communication through coherence (Fries)"; a note "a rival reading in section 6".

**D7. Four wirings (section 5, before lab 2).** Four panels with the same parts (A, B, hidden source S
dashed): A→B with delay 5 ms; S→A 2 ms and S→B 7 ms; S→A and S→B 4 ms; none. Under each, the two traces
overlaid with the measured lag; under the equal-delay panel the note "a 'leader' anyway: the two sites
differ". A fifth panel, "A drives B and the hidden source drives both", for F2's
added wiring. (Zero-lag mixing is drawn on row 26's page; linked, not redrawn.)

**D8. The pulse test (section 5).** A pulse marker into A; A's trace resets; in the link panel B's trace
follows 5 ms later; in the hidden-source panel B carries on. Beneath, B's phases 20 ms after 85 pulses
as dots on a circle: gathered for the link, scattered otherwise.

**D9. Same locking, more spikes; same locking, stronger rhythm (section 6).** Three rows on one field
trace: base; rate +20 % (more ticks, same phase spread); rhythm stronger under the same noise (the
phase read from it drawn as a thinner error band). Phase histograms on the right of each row with the
same shape. Labels: "locking unchanged".

**D9b. How the three measures count (section 6, before P3 and lab 3).** Three small panels on one set of
spikes from two trials: PLV as the length of the mean of the spike-phase arrows (unit arrows on a circle,
their mean drawn as a shorter arrow); PPC as the mean cosine over pairs of spikes from different trials
(a few pairs joined by arcs, each labelled with its cosine); spike-field coherence as the cross-spectrum of
spike train and field divided by both spectra (two spectra and their cross-spectrum as bars at the
rhythm's frequency, a fraction bar). Label under PLV: "+ (1 − L_φ²)/N_sp at few spikes".

**D9c. The matched comparison (section 6, F3).** A small pipeline: two conditions' trials → sorted into
bins of band power → from each bin the same number of trials kept in both conditions (one power
distribution, drawn as two matching histograms) → spikes subsampled to one count → PPC per condition.

**D10. Sender, link, receiver (section 6).** Sender field (power dial), a link (gain 0.4, delay 8 ms),
receiver field with its own noise and rhythm; coherence and transfer as two readouts.

**D11. The eye's contribution (section 6).** Schematic head and eye, a microsaccade arrow, the eye
muscles' brief spike potential, a scalp electrode near the eye and one at the back of the head; a trial
timeline with the stimulus at 0 ms, a dip in saccade rate and a rebound after the stimulus (no times printed unless read in a fragment), the gamma-band
burst aligned with the rebound. "Schematic"; times from Yuval-Greenberg et al.'s abstract.

**D12. The reset-and-probe trial (section 7, before lab 4).** Timeline: fixation, two stimulus places,
a reset flash at one, a delay drawn from the grid (100 to 1,080 ms in 20 ms steps), the target at one
place, the report. Below: detection rate against delay (one group curve), and the two nulls drawn as
what each keeps (shuffle: a flat band; surrogate: slow wandering curves).

**D13. Closing map (section 8).** A chain from "claim" through "plain reading" to "rival or control" to
"what it needs" (perturbation, matching, eyes, surrogate) drawn as a decision chain with the four
section icons (D4, D7, D9, D12) at its branches. Not a row of sentence boxes: each branch carries the
small icon of the object it tests.

Every object or process the page names and its drawing: field and spikes (D1); phase (D2); E/I loop
(D3); damped / sustained regimes and noise (D4); envelope (D4, P1); drive and τ_I (D5); phase window,
CTC, alpha as pulsed inhibition (D6; alpha drawn as a slow band over D6's receiver in a third row);
wirings, lag (D7); pulse test (D8); rate, power, phase error, PLV/PPC/SFC (D9); inter-areal link,
coherence vs transfer (D10); microsaccades (D11); reset-and-probe task, shuffle and surrogate (D12);
recording and analysis plan (D13); the linear resonator and cycles kept (D4, third and fourth panels);
how PLV, PPC and spike-field coherence count (D9b); the matched comparison (D9c). Cross-frequency coupling
is named only and gets no drawing (open
question 5).

## 10. Labs (each shows its result at once; no prediction step)

1. **Damped or sustained.** Controls: drive (four saved values) and noise (four). Shows a 1 s trace,
   the spectrum, and the envelope distribution with its CV against the Gaussian line; the regime named.
   From F1a's saved runs (one run's trace, all runs' CVs).
2. **Coupled or common input** (catalogue visual). Wiring (five), pulses on or off. Shows the two
   traces, the PLV and the lag, and B's phases after pulses on a circle with the null band. From F2.
3. **What attention raised.** Change (rate, power, both, timing), field noise (two). Shows the ratio of
   PLV, PPC, spike-field coherence and matched PPC against 1, every run as a mark. From F3.
4. **A rhythm in detection?** Carry-over ρ_AR (five saved values), rhythm (four). Shows one simulated
   group curve and both nulls with the observed value; the share of 400 experiments called rhythmic by
   each test. From F4.

## 11. What this page assumes from rows 24 and 26 (to check when their designs exist)

- Row 24: the Wilson–Cowan form and symbols (rates, weights, time constants, the gain function), the
  Hopf condition and the two regimes. If row 24 uses different equations or parameters, F1 and F2 run on
  row 24's program (copied unchanged, tested equal) and the pilot here is redone. Symbols follow row 24.
- Row 26 (pilot files and its neuro-terms block seen 27 Dec; research.md not yet): **the share above 6 ×
  median** and **the 1/64 law** for a Gaussian rhythm, its three generators (the Gaussian rhythm, the
  steady rhythm, bursts), the aperiodic exponent χ_ap, coherency C / coherence |C| / Im C, the trial-shuffled
  level, and its ownership note (coherence as a measurement, zero-lag mixing, reference: row 26; common
  input versus coupling: here). F1 therefore prints row 26's share above 6 × median as its main envelope
  statistic, with envelope CV beside it, and links row 26's generators: a noise-kicked focus is row 26's
  Gaussian rhythm, a noisy limit cycle is close to its steady rhythm. Spike leakage into the field
  (pilot_spikeleak) is linked in section 6. Symbol settled in round 27: the aperiodic exponent is χ_ap in both rows; row 21 keeps χ with
  subscripts for hidden states.

## 12. Practice (none answered in the body; numbers off every grid and lab default)

1. **Two lock-ins.** Sites X and Y lock with PLV .7 and Y lags X by 3 ms in both of two experiments; in
   one, stimulating X shifts Y's phase, in the other not. Draw a wiring for each, and say what a third
   experiment would add if stimulating X were impossible. (Paper; the catalogue practice.)
2. **Cycles kept.** A damped ring at 30 Hz has decay rate γ_d = 45 per second. How many cycles ahead can its
   phase be forecast usefully, and what does that mean for a stimulator that must fire 50 ms after
   reading the phase? (Paper; 30 Hz and 45/s are on no grid.)
3. **A coherence rise.** A study reports that attention raised spike-field coherence by 15 % and firing
   rate by 18 %. List what you would ask for before accepting a change in timing, and compute PLV's
   expected value with no locking at all for 40 and for 400 spikes. (Paper.)
4. **Surrogate test in code.** A short Python task on a supplied simulated detection table (new seed,
   36 delays of 25 ms, a different ρ_AR): run the shuffle and the AR(1) surrogate tests and say what each
   null keeps. (Python; solution run once before printing.)
5. **Transfer: a stimulator timed to a rhythm.** A team plans to stimulate at the trough of a 6 Hz
   rhythm read from a surface electrode. Name the checks (sustained or damped; frequency stability with
   drive; eye and muscle signals; what a sham must control) and which result of each would stop the
   plan. (Paper; simulation only, no device or patient.)
6. **The swings.** On days the parent watches the left child, both swings go higher and move more in
   step. Which single change to the playground would tell whether the crossbar or the parent makes them
   move together? (Paper.)

Each practice is searched against the page, outputs, lab states and screen-reader labels before
hand-in.

## 13. Words and symbols (proposals entered in `neuro-terms.md`, 27 Dec)

Taken over: φ (N7's phase), f (N6's frequency), R (rate), K and Δt (counts and windows, round 17), dt
(simulation step), τ_X family, PLV/PPC as acronyms, N_tr (N18), "the limit" not used. Gave way: κ is
N4's, so the spike-phase locking concentration is **ν_φ** (N19's ν is a tuning concentration of the same
von Mises form; subscripted to keep them apart); *A* is N3's spike amplitude, so the envelope has no
symbol ("the envelope", "envelope CV" with the word every time; CV alone is N18's ISI measure); *Q* is
N1's charge, so the quality of a peak is "cycles kept" in words; coherence follows row 26 (C coherency, |C| coherence, as proposed there); *w* is N5's, so the loop weights are **w_EE, w_EI, w_IE, w_II** with both subscripts always
(follow row 24); rates of the two populations **R_E, R_I** (round 3's R; follow row 24); time constants
**τ_E, τ_I** (capital subscripts for populations, distinct from N7's synaptic τ_e; follow row 24);
drive **I_E** (follow row 24; *I* with a subscript is a current family, N9). New words: **sustained
rhythm** / **damped rhythm** (limit cycle / stable focus named once), **the linear resonator** (the
no-mechanism rival), **cycles kept**, **the lag rule**, **the pulse test**, **hidden source**, **the
matched comparison**, **the shuffle-in-time test**, **the aperiodic surrogate**, **phase window**.

## 14. Prerequisites (exact catalogue titles) and links

Catalogue: *Spike Trains, Local Field Potentials & Neural Population Activity*; *Signals and Systems for
Neuroengineering*; *Ordinary Differential Equations & Linear Systems*; *Spectral and Time-Frequency
Analysis of Neural Signals*; *Firing-Rate Models and Recurrent Network Dynamics: E/I Balance and
Attractors*. No addition (round 27 ruling); *Internally Generated
States & Neural Correlates of Behavior* is linked at first use.
Links back: the five above and *Internally Generated States…*, *Hypothesis Testing & Confidence
Intervals*, *Neuroscience Experimental Design, Pseudoreplication and Statistical Power*.
Links forward: *Neural Information Measures and Communication Metrics*; *Causal Neural Inference,
Confounding and Perturbation Evidence*; *EEG, Event-Related Potentials and MEG Measurement*;
*Closed-Loop Neurotechnology, Prostheses and Rehabilitation*; *Brain-Computer Interfaces (BCI)*. No
sentence says "next" or "previous".

## 15. Claim ledger (how each source was read)

All read 27 Dec 2026 with the fetch tool (fragments of at most about 125 characters plus its own
summary). Numbers that came back only in the summary are [para] and are not printed until read in a
fragment. Every abstract came through the Europe PMC REST search service.

| claim | source | how read | use |
|---|---|---|---|
| V4 neurons activated by the attended stimulus: stronger gamma, weaker low-frequency synchronization | Fries, Reynolds, Rorie & Desimone 2001, *Science* 291:1560 | Europe PMC record; summary only (no fragment) [para] | named as the claim, no number, no quote until a fragment is read |
| selective V1–V4 gamma synchronization with the attended stimulus; slightly higher peak frequency; "We propose that selective synchronization renders relevant input effective, thereby modulating effective connectivity." | Bosman et al. 2012, *Neuron* 75:875, PMC3457649 | abstract: one fragment, rest summary | quote; full text to be read in stage 2 for frequencies and coherence values (open question 1) |
| "gamma frequency increases monotonically with contrast"; groups 400 µm apart at different frequencies [para] | Ray & Maunsell 2010, *Neuron* 67:885, PMC3001273 | abstract fragment | quote with condition (V1, awake macaques) |
| "Gamma-band bursts in LFP data were statistically indistinguishable from those found in filtered broadband noise."; "did not contain clock-like gamma-band signals"; autocoherence definition | Burns, Xing & Shapley 2011, *J Neurosci* 31:9658, PMC3518456 | abstract fragments | quote |
| "brief oscillatory epochs (<100 ms on average)"; "stochastic statistics of the incidence and duration"; "filtered neuronal network noise" | Xing et al. 2012, *J Neurosci* 32:13873, PMC3752128 | abstract fragments | quote |
| "gamma-band rhythmogenesis is inextricably tied to perisomatic inhibition"; "short-lived"; frequency "varies extensively depending on the underlying mechanism" | Buzsáki & Wang 2012, *Annu Rev Neurosci* 35:203, PMC4049541 | abstract fragments; full text (fullTextXML) returned HTTP 500 once, not retried | quote |
| frequency "determined essentially by the ratio of time scales of excitatory and inhibitory currents"; "the balance between the mean recurrent excitation and inhibition" | Brunel & Wang 2003, *J Neurophysiol* 90:415 | abstract fragments | quote, model networks |
| light activation of fast-spiking cells "at varied frequencies (8-200 Hz)"; "amplified gamma"; the pyramidal-cell half [para, not printed]; "the timing of a sensory input relative to a gamma cycle determined the amplitude and precision of evoked responses" | Cardin et al. 2009, *Nature* 459:663, PMC3655711 | abstract fragments | quote; mouse barrel cortex |
| CTC: "I propose that synchronization affects communication between neuronal groups."; attended representation "shows stronger and higher-frequency gamma-band synchronization"; "Attention itself samples stimuli at a 7-8 Hz theta rhythm."; band ranges 30-90 and 8-20 Hz | Fries 2015, *Neuron* 88:220, PMC4605134 | abstract fragments | quotes, marked as a proposal |
| coherence "not the cause but the consequence of communication"; "depends in a lawful manner on power and phase-locking in the sender and connectivity" | Schneider et al. 2021, *Neuron* 109:4050, PMC8691951 | abstract fragments | quote as the rival reading |
| PLV and coherence "suffer from significant bias"; "the sample estimate of the PPC is a bias-free and consistent estimator"; population PPC equals squared PLV [para] | Vinck et al. 2010, *NeuroImage* 51:112 | abstract fragments | quote; the squared-PLV identity derived on the page (6.5), not attributed |
| spike-field coherence "depends on the expected rate of spiking"; "This rate dependence confounds the phase locking of spike events" | Lepage, Kramer & Eden 2011, *Neural Comput* 23:2209 | abstract fragments | quote |
| induced gamma "tightly time locked to the onset of involuntary miniature eye movements"; "reflects properties of miniature saccade dynamics rather than neuronal oscillations"; 200–300 ms [para, not printed until read in a fragment] | Yuval-Greenberg et al. 2008, *Neuron* 58:429 | abstract fragments | quote; 200–300 ms to be confirmed in a fragment before D11 prints it |
| "information is gated by inhibiting task-irrelevant regions"; "alpha activity provides pulsed inhibition reducing the processing capabilities of a given area"; prediction sentence | Jensen & Mazaheri 2010, *Front Hum Neurosci* 4:186, PMC2990626 | abstract fragments | quote, marked as a framework |
| phase "accounted for at least 16% of variability in detection performance"; "strongest in the theta and alpha frequency bands" | Busch, Dubois & VanRullen 2009, *J Neurosci* 29:7869, PMC6665641 | abstract fragments | quote with condition (threshold flashes) |
| "a 4 Hz rhythm was directly visible"; "the two rhythms were in antiphase"; left field 6-10 Hz | Landau & Fries 2012, *Curr Biol* 22:1000 | abstract fragments | quote |
| (the 2022 reanalysis of behavioural rhythms) | — | refused (403); see the source log at the end | **not used anywhere** (round 28 rule) |
| "apparent CFC can appear because of spectral correlations due to common non-stationarities" | Aru et al. 2015, *Curr Opin Neurobiol* 31:51 | abstract fragment | one quote |
| Wilson–Cowan equations, F, default and oscillatory parameters, OU noise | Neuromatch Academy, W2D5 Tutorial 3 (compneuro.neuromatch.io) | page served | [source, the tutorial's choice] for the model |
| Buffalo et al. 2009 rate changes 23/19/5 % | via *Internally Generated States* (published) | linked | not requoted |

Our numbers: all [ours, simulation] with settings [choice]. No number on the page is from a table of a
paper.

## 16. Open questions for the design reviewer

1. **Bosman et al. numbers.** Read the full text (PMC3457649) in stage 2 for the attended/unattended
   coherence values and the peak frequency, or keep the abstract's qualitative claim only?
2. **Overlap with row 26 on bursts.** Row 26 contrasts bursts, a Gaussian rhythm and a steady rhythm of
   equal band power. Is F1's split (row 26: the measurement and the 1/64 law; here: which E/I dynamics
   produce the Gaussian and which the steady kind) clean enough, or should F1 keep only the frequency
   predictions?
3. **PPC.** Row 26's block lists coherence and its trial bias but not PPC or spike-field measures. This
   design defines PPC and spike-field coherence in section 6 (for the rate and power confounds). Agreed?
4. **Row 24's model.** If row 24 picks other equations, F1/F2 move to them. Agreed that the design stands
   on the Neuromatch Wilson–Cowan form meanwhile?
5. **Cross-frequency coupling.** Named with Aru's caveat only. Enough, or does ownership ("phase,
   amplitude and coupling", catalogue sequence) require a simulated case (for example a non-sinusoidal
   waveform producing apparent coupling)?
6. **F2's pulse test and row 21's "set the reading".** Is the pulse a new enough point, or a re-teach?
7. **Prerequisite:** add *Internally Generated States & Neural Correlates of Behavior*.

## Files (stage 1)

- `pilots/wc.py`, `wcnet.py`, `p0_explore.py`, `p1_peak.py`, `p1b_checks.py`, `p2_lock.py`,
  `p3_confound.py`, `p3b_confound.py`, `p4_behav.py`; outputs `p1.log`, `p1b.log`, `p2.log`, `p3.log`,
  `p3b.log`, `p4.log` (P0's output is not kept; its use was choosing drive values, section 7).
- Processor (slot) time in stage 1: about 12 minutes, all through small.sh.

DESIGN READY

## Response to design review (round 27, 27 December 2026)

All nine required changes are applied in the sections above; the rulings are followed.

1. **Symbols.** γ_d (decay rate, s⁻¹) in 6.1, 6.2 and Practice 2; "pole radius" in words; L_φ for the
   locking value; ρ_AR for the carry-over (P4, F4, lab 4, Practice 4); N_sp for spike counts; S_send(f)
   and S_noise(f) in 6.5(d) with |C|²; d_AB for the link delay; χ_ap in section 11. ν_φ, w_EE…w_II, R_E,
   R_I, τ_E, τ_I and I_E kept until row 24 rules them; row 24's choice wins.
2. **[para] unprinted.** Fries et al. 2001 named only as an early report, no content; Cardin's
   pyramidal-cell half dropped from section 3 and the ledger marks it unprinted; Yuval-Greenberg's 200–300
   ms removed from answer point 6 and D11 ("a rebound after the stimulus") until read in a fragment.
   Bosman full text: only if PMC serves it, stop at the first refusal, numbers from text, table values only
   from a page image, nothing off a figure, each number with its condition. The refused reanalysis: named nowhere (round 28 rule).
3. **Drawings added.** D4 third panel (the linear resonator: noise → AR(2) with pole radius and angle →
   peak, Rayleigh envelope, CV 0.523) and fourth panel (cycles kept: two clocks and two autocorrelation
   envelopes); D9b (how PLV, PPC and spike-field coherence count); D9c (the matched comparison as a
   pipeline). Section 9's object list updated.
4. **Equal delays.** 6.3, answer point 3 and D7 say that a hidden source makes a "leader" even with equal
   delays when the followers differ (pilot −0.6 to −1.0 ms); F2 prints that lag as a result.
5. **PLV.** Small-count arm added to F3 (30 and 100 spikes per condition, same locking) with check L12b;
   answer point 4 and the engineer's paragraph now say PLV's bias (1 − L_φ²)/N_sp matters at small counts
   and that PLV was level at the pilot's 3,000 spikes.
6. **Equivalence margins.** L9 and L10: ratio interval inside [0.90, 1.10]; L12: transfer change inside
   ±0.03; otherwise "not shown to be level".
7. **F4.** L13's band is 3.0–7.25 % (binomial quantiles 12 and 29 of 400), with how it was computed. 6.6 and
   answer point 5 say the shuffle flags any variation over delays beyond the binomial, slow or not;
   the refused reanalysis is not quoted (round 28 rule).
8. **Wording.** "1.5 times slower (τ_I 4 → 6 ms)"; "a clock of fixed frequency" with the common-input
   caveat; Burns et al. as "consistent with" the damped kind, other generators looking the same.
9. **Model.** Our own code with the Wilson–Cowan equations and the tutorial's parameters, marked [source, the
   tutorial's choice]. Per the coordinator's decision this row **waits before stage 2 for row 24's approved
   design**, then adopts its equations and parameters, later copies its program byte for byte with an
   equality test, and redoes the pilots.

Rulings applied: cross-frequency coupling named with Aru's caveat only; the pulse test stays and row 21's
"set the reading" is named in one sentence with a link (three wirings not redrawn); no new prerequisite
(section 14's proposed addition withdrawn). Optional suggestions taken into the stage-2 plan: the 1/64 line
beside the 0.523 line in P1; pulse times visible on both traces in lab 2; calibrated F2 weights printed; F1
prints the run-to-run spread of row 26's share beside its median and calls a regime "Gaussian-like" only
against that spread.

DESIGN REVISED

## Stage 2: frozen plan (written before the finals, 27 December 2026)

Coordinator's rulings applied before any final run: the rate equations are those of row 24's
`public/learn-code/ratenet/ratemodel.py` (RATEMODEL FINAL, sha256 f6119457…a1df5e9), copied byte for
byte to `public/learn-code/oscillations/ratemodel.py` with `test_ratemodel_copy.py` (hash and bytes;
PASS), run with its `sigmoid_curve(1.2, 2.8, 1.0, 4.0)`. Drive is **μ_ext,E**; couplings w_ab target
first; rates and drive have no unit. Our `engine.py` adds only input noise (OU, 2 ms), delayed links,
pulses and a vectorised time loop that applies `ratemodel.derivative` with the same RK4 rule as
`ratemodel.simulate` (noise, links and pulses held fixed within a step), dt 0.1 ms. The pilots' wc.py and
wcnet.py do not ship. Pilot P5 (seeds 1–2, 20 s, `pilots/p5.log`) redid P1 through the copy: same
regimes and numbers to within the pilot's own seed scatter (envelope CV .22–.23 sustained at drive 0.8,
.54–.64 damped at 1.05). A refused document is named nowhere (brief, "Sources, one rule"): the refused 2022
reanalysis leaves the page and the ledger's claims; its refusal stays only in the source log.

Deviations from section 8, fixed now:
- F1: every run uses the same noise stream in every setting of its part (common random numbers; seed
  27000 + 100·part + run). Step-halving check (dt 0.05 against 0.1 ms) on 20 s, not 60 s (cost).
  Cycles kept = time of the first positive autocorrelation peak below 1/e × peak frequency.
- F2: weights calibrated by a two-stage grid (all weights of a stage in one simulation) on tuning run 1
  instead of sequential bisection; the A–B locking is reported as PLV only (successive samples of a
  continuous phase are not independent, so a PPC over samples would not be unbiased either).
- Budget: 25 processor minutes for stage 2, ask at 20. Timed before queuing: 320 sites × 2 s = 3.7 s.
  Projection: F1 ≈ 6 min, F2 ≈ 3, F3 ≈ 5, F4 ≈ 3; used before the finals ≈ 0.6 min.

## Stage 2: finals and what came out (27 December 2026)

Runs (all through small.sh, one thread; result files in `public/learn-code/oscillations/runs/`, logs
`runs_f*.log`): F1 454 s, F2 323 s, F3 76 s, F4 91 s of processor time (945 s for the finals). Stage 2 in
all, with P5, the timing, the F3/F4 program checks, the shown programs, the practice-4 solution run and
check_claims' reruns: about 19.5 processor minutes of the 25 allowed (ask mark 20 not passed).

Success lines (printed on the page, section 9, exactly as below):
- L1 held: at noise 0.1 sustained envelope CV .205–.401, damped .470–.622.
- L2 **failed** for drive 1.2 (damped median above the fitted resonator's by more than .06); held at 1.05.
- L3: the ranges first overlap at noise SD 0.3.
- L4 held (Spearman above .9), with the medians falling back from 53 Hz at drive 1.3 to 52 Hz at 1.4.
- L5 held: slower inhibition lowered the frequency at both drives; at 1.05 the network turned sustained
  at τ_I 5 and 6 ms.
- L6 held: unequal hidden source's lag within 0.30 ms of the link's; equal-delay source −0.7 ms.
- L7 **failed as written** (corrected at closure round 1; earlier this record said it held): 20 of 20
  with the link alone and 0, 1, 1 of 20 for the three wirings without a link, but wiring 5 has a link and
  gave 6 of 20, below 19. It fails only through wiring 5, which is L8; the page says so in the table.
- L8 **failed**: with link and hidden source the pulse found the link in 6 of 20 runs (95 % Wilson 15
  to 52 %). The page says so in section 5, the opening, the closing table and Readiness; it names the
  weaker link (.264 against .415) as a fact and says the cause was not tested.
- L9 held (spike-field coherence ratio clear above 1; PPC ratio inside 0.90–1.10 at both noise levels).
- L10 **failed**: PPC rose with power (clear at both levels), but the matched PPC ratio's interval was far
  wider than the 0.90–1.10 margin (.982 to 1.367 at noise 4): "not shown to be level"; the page says that
  matching keeps about 140 of 300 trials and pays in noise.
- L11 held (timing change raises PPC, also after matching).
- L12 held (coherence +.090 to +.093; transfer change −.010 to −.001; link control moves both).
- L12b **failed**, and the line was mis-specified twice (corrected at closure round 1): (1) it used the
  true locking of the spikes, while every measure reads the phase from the noisy field (base PPC .017
  against .059); (2) it compared the *mean* PLV of 50 subsamples with √(L² + (1 − L²)/N), which is the
  root mean square √E[PLV²], not the mean. With the read locking (PPC .0175 / .032), a simulation of
  400,000 sets of 30 von Mises phases (`public/learn-code/oscillations/plv_mean_check.py`, seed
  20261227, seen after the final runs) gives mean PLV .2017 / .2307 against observed .2008 / .2305; the formula gives .224 / .254. The page prints the line as
  written and says this. The earlier "fair comparison" wording was dropped.
- L13 held (shuffle 4.0 % with no course); L14 held (41.3–80.8 %); L15 held (surrogate 3.8–6.3 %);
  L16 held (100 % at rhythm 0.5; 25.0 % and 77.0 % at 0.15 and 0.25).

Seen after the final runs, and marked so on the page where a sentence rests on it: "cycles kept" did not
separate the regimes at noise ≥ 0.1 (about two whole cycles in both; 4.9–7.9 only at drive 0.8, noise
0.05), so the page no longer offers it as a test and says that even the sustained rhythm lost its phase
within a few cycles at moderate noise; the share above 6 × median was 0 for every sustained setting and
scattered widely (0 to .059) for the damped ones. The step-halving check (dt 0.05 against 0.1 ms, 20 s)
gave 42 and 44 Hz, envelope CV .531 and .472, inside the 20-run spread at that setting (.470–.590).

Practice 4's solution was run once (seed 20261227, 200 experiments): shuffle 56.0 %, AR(1) surrogate
10.0 %; the page prints both and says the surrogate holds its rate only roughly at 36 delays.

Source log (refusals stay here only, per "Sources, one rule"): europepmc.org returned 403 for the
article page of the 2022 behavioural-rhythm reanalysis (PMC9489532); that paper is named nowhere on the
page, in captions, Further learning or the ledger's claims, and its preprint was not read. Europe PMC
fullTextXML returned HTTP 500 once for PMC4049541 (Buzsáki and Wang 2012), not retried; its abstract,
served by the search service, is the only part quoted. Fries et al. 2001 is named in Further learning as
an early report, its content not stated.

## Drawing plan (full pass, Dec 2026)

| Named thing | Views it needs | Drawing now | Added or changed in this pass |
|---|---|---|---|
| Two swings on a crossbar, parent, gusts (opening analogy) | thing itself; map of relations | SwingsFigure | kept (not one of the stand-in analogy figures; its parts map onto the three questions) |
| The attention experiment: fixation dot, two drifting gratings, cue, V1 and V4 sites, forward signal | system in context; thing itself (screen, brain); flow | none: only in words | **AttentionRigFigure** (opening, after the question): the screen with fixation dot, gratings and cue; the brain from the side with V1 and V4 sites and the forward arrow (kit BrainLateral) |
| Cortical patch: pyramidal cells, basket interneurons, synaptic currents, field electrode, field and spikes at troughs | thing itself; zoom; flow (currents); timeline | FieldFigure (redraw F; kit CortexSlab, NeuronTypes, Electrodes) | checked: apical dendrites to the pia, basket cells wrap somata, electrode tip in the cell layer; leaders end on parts. Kept |
| Phase wheel | relation (cycle ↔ circle) | PhaseWheelFigure | kept |
| E/I loop, regimes, dials | map of relations; data | Loop/Regimes/Dials figures, RegimeLab | kept |
| Communication windows (CTC, alpha gating, Bastos's layer proposal) | process | WindowFigure | kept; Bastos's proposal added in the text beside it |
| Wirings (link, hidden source, common source), pulse test | map of relations; process | Wirings/Pulse figures, WiringLab | kept |
| Spike-field measures, matched comparison, link | process; data | Counting/Measures/Matched/Link figures, AttentionLab | kept |
| Head, eye in orbit with extraocular muscles, scalp electrodes, microsaccade, saccade rate, scalp "gamma" burst | thing itself; zoom; timeline | EyeFigure (redraw F; kit Head, Eye, ScalpElectrode) | checked: head faces right, cerebellum behind, the enlarged eye's cornea forward and muscles converging to the orbital apex behind; electrode near the eye and at the back. Kept |
| Reset-and-probe trial | timeline; data | ResetFigure, BehaviourLab | kept |
| Claim decision chain | map of relations | ClosingMap | kept |

## Sources re-read by the ladder (full pass, 29–30 Dec 2026)

| Source | Route | Date | Verdict and use |
|---|---|---|---|
| Brookshire 2022, Nat Hum Behav 6:1266 | Europe PMC page 403; PMC9489532 in Claude in Chrome, full text, Table 1 as HTML | 29 Dec 2026 | CONFIRMS our F4 direction and ADDS numbers: Landau & Fries shuffle 21.9% (white noise held over trials), 22.6% (AR(1)), 46.0% (random walk), 8.3% (fully random); AR surrogate 2.7–4.4%; 1,000 simulated experiments per noise type, α .05; abstract's verdict on published data. Restored in section 7 (it had been withdrawn under the round-28 rule and named nowhere). |
| Bastos et al. 2012, Neuron 76:695 | PMC3777738 in Claude in Chrome (lesson 32's finding) | 29 Dec 2026 | ADDS: superficial (forward) layers synchronise mainly at gamma, deep (feedback) at alpha/beta; a theoretical review. One sentence in section 4 beside communication through coherence, marked as a proposal. |
| Buzsáki & Wang 2012, Annu Rev Neurosci 35:203 | PMC4049541 in Claude in Chrome, full text | 29 Dec 2026 | CONFIRMS and ADDS: perisomatic inhibition synchronises better than dendritic excitation; gamma waves are largely synchronous IPSPs from fast-spiking interneurons; band power alone is not an oscillation. One sentence added in section 2; "abstract only" removed from its entry. |
All 23 named source marks now link to an id in Technical references; every entry has a link (doi or PubMed Central; Neuromatch's tutorial page).
