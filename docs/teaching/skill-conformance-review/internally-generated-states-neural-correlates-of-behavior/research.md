# N20 research and design (stage 1)

Row N20, topic id `internally-generated-states-neural-correlates-of-behavior`, catalogue title
**Internally Generated States & Neural Correlates of Behavior** (module position 20, after
*Neural Population Coding & Tuning Curves* (N19) and before *Dimensionality Reduction & Manifold
Analysis for Neural Data* (N21)). Review port for stage 2: 7736.

Read before designing: the batch brief (all of it, wave-three ownership and rules), `neuro-terms.md`
(every block and round 1 to 17, including N19's, N12's and N21's proposals), `resume-rulings.md`,
the published *Neuroscience Experimental Design, Pseudoreplication and Statistical Power* page
(N13, rendered text), N19's research.md and design review (round 17). N18's research.md did not
exist when this was written (its folder held only pilots); section 11 lists what this page assumes
from N18, to be checked before building.

Catalogue entry (neural-expansion.js, `neuralExistingBlueprints`): summary "how ongoing activity,
arousal and context complicate a simple stimulus-to-response story"; outcomes "distinguish
stimulus-locked, ongoing and behavior-associated activity" and "propose alternative explanations for
a neural-behavior correlation"; sequence: same stimulus with different responses, internal state
and trial variability, arousal / movement / task context, a conditional response model,
hidden-variable explanations, measurements that constrain interpretations; visual "trial stack
stratified by behavioral state"; practice "analyze a small simulated state-dependent response
dataset ... reports conditional patterns and a plausible confound without declaring causality";
misconceptions "activity that is not stimulus-locked is not necessarily meaningless noise" and
"a neural correlate is not automatically the generator of the behavior"; review focus "define states
operationally and distinguish latent model variables from directly measured physiology".

Ownership (brief, wave three): activity not driven by the stimulus (arousal, attention, movement,
state signals); why correlates are not causes; regressing out behaviour. Leaves: coding (N19),
oscillations (row 24), experimental design (N13, published). Round 17's border: **N19 owns noise
correlations and decoders that model a shared gain; N20 owns where shared signals come from and
regressing out measured behaviour.** A later row, *Causal Neural Inference, Confounding and
Perturbation Evidence* (planned, order 499), owns causal graphs, necessity/sufficiency and
perturbation controls in depth: this page shows only that a correlation cannot name its wiring and
that setting the variable can, and links forward. *Behavioral Tracking, Stimulus Annotation and
Neural-Behavior Alignment* (row 488) owns behaviour as a measurement with errors and clock
alignment; this page uses behaviour readings as given, with one reliability number.

## 1. The reader's question, and the answer in plain words

**Opening (world first, then the bench).** A comedian closes every show at a small club with the
same joke, told the same way. One night the laugh runs 2 s, the next 9 s. The bar's till says that
on nights with more drinks sold the laugh runs longer, and the chatter before the joke says so too.
Is the night-to-night difference noise? Do the drinks make the laugh? And if the comedian tries a
new delivery, should the room be "subtracted" first?

The bench version: a mouse on a wheel sees the same grating 300 times while a camera films its
face and pupil. A cell in visual cortex fires 3 spikes on one showing and 12 on another. The face
camera predicts part of that difference. **Is the variation noise? Does the movement drive the
cell? And should you regress behaviour out before you compare conditions or trust a decoder?**

**The answer in plain words (pilot numbers; finals will replace them).**
1. Much of it is not noise in the sense of each cell's own dice: it is shared by many cells and
   follows states the animal is in (arousal, movement, and states no camera sees). In our
   simulated population [ours, pilot], the other recorded cells on the same trial predicted .44 to
   .58 of the single-trial variation at 80 to 320 cells; everything the cameras read together
   (pupil, running, face motion) predicted .15 to .24; pupil alone .05 to .15; the running split .06
   to .13. The limit, which reads the simulation's own record, is .55 to .72; the rest is each
   cell's own spiking dice. With only 5 cells recorded the cameras did as well as the peers or
   better (2 of 3 pilot worlds). **The simple rival that wins at 20 cells or more is the no-camera
   rival: the other cells.** What it cannot tell you is *what* the state is.
2. A reading that predicts a cell is a correlate, not a cause. Three wirings (arousal drives both;
   the movement drives the cell; the cell drives the movement) give the same correlation. The lag of
   the peak of the cross-correlation does not settle it either: in the common-cause wiring the cell
   "follows" the face simply because the cell integrates more slowly than the camera [ours, by
   construction]. Setting the movement (or silencing the cell) separates the three.
3. Regressing out a reading is safe when the reading was taken before the stimulus, or is not
   caused by it: pupil before the stimulus left the stimulus effect where it was (0.97 against a
   true 1.0) and narrowed it. Regressing out a movement the stimulus causes is not safe: for a cell
   driven only by the stimulus, regressing out the lick the task asks for halved its stimulus effect
   (1.0 to .50); for a cell driven only by the lick, adding the lick to the regression gave the
   stimulus a *negative* effect (−.54), because a lick on a blank trial marks an aroused animal (the
   lick is a collider of stimulus and arousal) [ours, pilot]. The rival that answers "does the
   stimulus change this cell?" correctly is the plain difference of trial means when stimuli are
   randomised; regression answers a different question ("beyond the lick"), and answers it wrongly
   when the lick shares a hidden cause with the cell.
4. Two unrelated slow signals (a cell's drifting rate, a slowly changing pupil) "correlate
   significantly" in 44 to 82% of pairs under the ordinary test [ours, pilot, time constants 5 to
   100 bins], and a one-line hand rule predicts this from the time constant alone. Harris (2020)'s
   shift test and session permutation keep the rate near 5% [ours, pilot]; when both signals fall
   over every session (the clock as a common cause), the effective-count correction failed (35%) and
   session permutation held (5%).

**What the engineer does differently after reading.** Records behaviour (pupil, running, face) and
as many cells as possible beside the signal of interest; reports what is shared before calling it
noise; regresses out only readings taken before the stimulus or not caused by it, and reports total,
unique and shared shares (Musall et al.'s ΔR²) instead of one number; tests a correlation between
two slow signals against shifted or other-session pairings; and never writes that a neural marker
drives a behaviour (or that a behaviour drives the marker) without setting one of them.

**Simple rivals named, unsoftened, in the opening, every comparing section, the answer, the
closing table and Readiness:** the trial average (no state at all); the running split (two means,
the counted rule); the peer reading (no camera; wins from 20 cells in the pilot); the plain
difference of trial means (wins the total-effect question); the shift test and session permutation
(for drift); and the no-model check: set the variable and look.

## 2. The world: the same joke every night

Entered in `neuro-terms.md` ("Worlds taken"). Comedy club, not N13's darts club: no darts, no
throws, no microphone as a measuring device (N3's stairwell microphone). All numbers invented;
nothing claimed about real audiences.

| club | tissue | lesson idea |
|---|---|---|
| the closing joke, same words | the grating, same on every trial (ξ) | the stimulus |
| seconds of laughter | spikes in the window (K) | the response |
| each table's laugh | one cell | population |
| the room's mood, made by the audience | arousal, inner state (χ) | internal state |
| drinks sold in the hour before (the till) | pupil | a slow, noisy reading of a state |
| people shifting in their seats | face motion | a fast reading, part state, part own movement |
| the other tables' laughs | the other cells | the peer reading |
| free drinks handed out | setting the face (a puff), or clamping running | intervention |
| new delivery on coin-flipped nights | stimulus present / absent | randomised factor |
| leaning forward during the set-up | the instructed lick | a reading the factor itself causes |
| laughs and bar prices both rise over a season | slow drift of rate and pupil over a session | nonsense correlation; the clock as common cause |
| another club's season | another session | session permutation |

Where the world stops: an audience is many people, a mouse one animal; the mood of a room is shared
by people who hear each other (the peer reading there has a physical path), while cells share a
state through common input. The page says this once.

## 3. Biology first, then the question

- The same stimulus does not give the same response: trial-to-trial variability, and spontaneous
  activity in the dark (Stringer et al. 2019's opening: "Cortical responses to sensory stimuli are
  highly variable, and sensory cortex exhibits intricate spontaneous activity").
- Locomotion: in mouse V1 "most neurons showed more than a doubling of visually-evoked firing rate"
  from standing to running, "without changes in spontaneous firing or stimulus selectivity" (Niell &
  Stryker 2010, abstract; layer 2/3, awake head-fixed mice, drifting gratings).
- Arousal read by the pupil, running and whisking; multidimensional face movement predicts more
  (Stringer et al. 2019, see the ledger for the exact fragments and what each percentage is of).
- During a task, uninstructed movements dominate cortex-wide activity (Musall et al. 2019).
- Attention and task engagement are internal states too; their measurement and the oscillation
  story are row 24's (*Neural Oscillations & Attention in the Brain*). This page names attention as
  a state whose reading is behavioural (accuracy, reaction time) and gives no number for it (no
  source on attention was read; open question 4).
- The engineering question: a recorded signal used by a device (a decoder, a closed-loop trigger, a
  biomarker) moves with states the device does not see. Should the engineer measure them, regress
  them out, or neither, and what may be claimed about cause?

## 4. The story, section by section (with the bridge and the need for each idea)

0. **Opening** (section 1 above): the club, then the bench; the In-brief paragraph with every
   rival; nothing here about patients or devices in use.
1. **The same stimulus, a different response.** Need: the reader must see the object first. Diagram
   D1 and D2 (section 9) come first (the rig: mouse on a wheel, grating, face camera, pupil camera, imaged cells; the measured
   streams drawn as traces leaving the rig, the hidden states drawn as dashed circles feeding the
   cells and the readings). Then a trial stack of one cell to the same grating: counts vary from 2 to
   14. Split the variance of the count for a fixed stimulus into a part that is shared with other
   cells and a part that is the cell's own (D1). Bridge: if part of it is shared, something common
   changes from trial to trial: what?
2. **Where shared variation comes from: states and their readings.** Arousal (read by pupil,
   running), movement (face motion), task engagement, and an inner state no camera sees. Operational
   definitions: a state is what its reading measures, at a time, in a unit; the hidden state is a
   model variable (review focus). Quotes: Niell & Stryker, Stringer, Musall (each with conditions).
   N19's mist named as the same thing seen from the decoder side (link). Bridge: we have readings;
   how much of the variation do they predict, and how do we test that honestly?
3. **A conditional response model, and how much each reading predicts.** The model (D2): the log
   rate of cell i on trial t is its tuning to the stimulus plus Σ_j q_{i,j} χ_{j,t}; a state therefore
   multiplies the whole response (a gain, N19's G_t). Held-out share explained, contiguous blocks
   (why contiguous: section 6 previews it; random trial splits leak slow states). The table (F1):
   trial average, running split, pupil, camera readings, population total, peer reading, camera +
   peers, limit; by number of cells. Lab 1 (trial stack stratified by state). Rival result stated:
   peers win from about 20 cells; the camera readings explain a fraction; neither says what the
   state is. Published scale beside it, never in the same sentence: Stringer's 31% of reliable
   variance from 16 face-motion dimensions, Musall's 38.3% from uninstructed movements against 17.6%
   from task variables. Bridge: the face predicts the cell; does the face drive it?
4. **A correlate is not a cause.** Three wirings with the same correlation (D5, F2), drawing 2, lab
   2. The lag test fails in the common-cause wiring when the cell integrates more slowly than the
   camera; it flips direction when the camera is the slower one. Setting the face separates them;
   silencing the cell separates the third. Then the reading that is a noisy copy of a cause (D3):
   adjusting for the pupil leaves (1 − reliability)/(1 − c²·reliability) of the confound. Jonas &
   Kording's microprocessor as the sharp case: a lesion that stops one game names a "Donkey Kong
   transistor" that implements an adder. Link back to the do-calculus lesson (confounder, collider)
   and forward to the causal-inference row. Bridge: if readings are not causes, what does
   "regressing them out" do?
5. **Regressing out behaviour: when it helps, when it hides, when it invents.** Task with a lick
   (D4, F3), drawing 3 (the collider), lab 3. The plain difference of trial means (rival) against
   regressing out the pupil taken before the stimulus, the lick, an uninstructed movement, both.
   Musall's unique and shared shares (ΔR²), with the reduced model by refitting and by shuffling
   (Musall shuffle; both computed, F3). The rule: regress out what came before the stimulus or is
   not caused by it; report total, unique and shared; when a movement the stimulus causes matters,
   change the design (a delay before the response, catch trials, trials without the movement)
   rather than the regression. Bridge: regressions across trials assume trials are separate draws;
   slow states break that.
6. **Slow drifts and nonsense correlations.** Two unrelated slow series; the slow-drift hand rule
   (D6); F4's table: naive test, effective-count correction, shift test, session permutation, for
   stationary series, for two series that fall over every session, and with a real coupling (power).
   Lab 4. Link N13 (the time point is not the unit). Bridge: what does all this ask of an engineer?
7. **What a state-aware measurement looks like.** Recording plan (behaviour streams, many cells,
   pre-stimulus windows); analysis plan (contiguous or session splits; total/unique/shared; a
   drift test); claim lines (what was measured, what was predicted, what was set). Closing table:
   each question, the rival that answers it, our number, what it cannot settle. The no-model check
   in the last line: set the variable and look.
8. **What the final runs were held to** (success lines and results, as in N13).
Practice, Further learning, Technical references, Readiness.

## 5. Overlaps: taught there, reminded here, new here

| idea | taught in | here | new here |
|---|---|---|---|
| spike counts, Poisson variability, binning | N18 (*Spike Trains...*, parallel) | reminded in one line; linked | - |
| tuning curve, shared gain ("mist"), noise correlations, decoders that model the gain | N19 | linked; G_t named as where mist comes from; no decoder analysis | the sources of G |
| experimental unit, pseudoreplication | N13 | linked from section 6 (the time point is not the unit) | the slow-drift hand rule |
| confounder, collider, backdoor | *Causal Inference & Do-Calculus* (published) | reminded in two lines with link; used, not re-taught | the lick as a collider in a neural regression |
| least squares, ridge, held-out error | *Linear & Logistic Regression*, *Regularization (L1, L2, Elastic Net, Dropout)* | reminded; ridge strength searched per arm | contiguous-block splits for slow states |
| principal components (face-motion components) | *PCA* lesson (published) | one line, linked | - |
| psychometric criterion vs sensitivity | N14 | not used (attention's effect on criterion left to row 24) | - |
| causal graphs, perturbation controls in depth | *Causal Neural Inference...* (row 499, planned) | forward link only | three wirings, set the reading (as a demonstration) |
| behaviour as a measurement, clock alignment | row 488 (planned) | forward link; one reliability number | - |
| oscillations, cortical state as rhythm, attention | row 24 (planned) | forward link; attention named, no number | - |
| low-dimensional population pictures | N21 (parallel) | forward link (the peer reading uses many columns; N21 asks how few suffice) | - |

## 6. Derivations, with their conditions

**D1. Splitting the variance of a count for one stimulus.** With K the count and λ its expected
value given stimulus and every hidden state, Var(K | ξ) = Var(λ | ξ) + E[Var(K | λ)]; for Poisson
spiking the second term is E[λ | ξ]. The share Var(λ | ξ)/Var(K | ξ) is the most any reading can
explain (the limit). Conditions: counts conditionally Poisson given λ (our world; real cells can be
more or less variable, N18). In our world λ also carries a private log-normal term (SD 0.20) that
no reading can see; the page's limit is therefore computed with that term averaged out (exp of the
shared part + σ²/2).

**D2. The conditional response model.** log λ_{i,t} = log R_i(ξ_t) + Σ_j q_{i,j} χ_{j,t} (+ private
term). Then λ_{i,t} = R_i(ξ_t)·G_{i,t} with G_{i,t} = exp(Σ_j q_{i,j} χ_{j,t}): a state multiplies the whole
tuning, so selectivity (the ratio between stimuli) is unchanged while the response grows, which is
the pattern Niell & Stryker report for running. Conditions: the state acts as a gain; a state that
adds instead (a baseline shift) is a different model and the page says so; a linear regression of
counts on readings is an approximation to this model (the pilot shows the linear fit on the true
states reaches .45 to .53 where the limit is .55 to .72, and the peer reading can exceed the linear
fit on the true states because other cells carry the gain's nonlinearity and the stimulus × state
interaction).

**D3. Adjusting for a noisy reading leaves part of the confound.** Hidden cause χ (unit variance),
variable z with corr(z, χ) = c, response y = β z + γ χ + e, reading p = √rel·χ + √(1−rel)·noise.
Least squares of y on z and p gives a coefficient on z of β + γ c (1 − rel)/(1 − c² rel). Without the
reading the bias is γ c; with a perfect reading 0. Conditions: linear, Gaussian, the reading's noise
independent of everything. Checked numerically (pilot P6, 200,000 draws): share left 0.811 / 0.815
(formula), 0.529 / 0.524, 0.217 / 0.216, 0.864 / 0.862, 0.609 / 0.610, 0.279 / 0.281 at
c ∈ {.3, .6}, rel ∈ {.2, .5, .8}.

**D4. Regressing out a movement the stimulus causes.** Stimulus randomised, lick L caused by the
stimulus and by arousal χ, cell y. (a) If y = L + 0.5χ + noise, the plain difference of trial means
gives the total effect of the stimulus (through the lick); adding L to the regression conditions on
a collider of stimulus and χ: among trials with the same lick, blank trials have higher χ, so the
stimulus coefficient turns negative. (b) If y = ξ + 0.5χ + noise, the lick carries information about
both ξ and χ and takes part of the stimulus coefficient. (c) If the cell drives the lick, the lick
is a consequence and regressing it out removes part of the cell's own stimulus signal. In words on
the page; the arithmetic in a deeper part (the linear-Gaussian case with a threshold lick needs
truncated-normal moments; we show the simulation instead and say so). Conditions: stated per case.
**Pre-stimulus readings** (pupil before the grating) cannot be caused by the stimulus when stimuli
are randomised, so adjusting for them does not bias the stimulus effect and narrows its interval.

**D5. Three wirings, one correlation.** For two Gaussian variables, any correlation can be made by
(A) a common cause with both arrows, (B) f → y, (C) y → f; the joint distribution of (f, y) alone does
not tell them apart (Markov-equivalent; link to the do-calculus lesson). Setting f to values chosen
by the experimenter (do(f)) gives slope 0 in A and C and the causal slope in B; silencing y changes
f's variance only in C. The lag of the cross-correlation peak is set by the filters on each path,
not only by the arrow: in A, if y integrates χ with time constant τ_y and the camera with τ_f < τ_y,
y lags f and A looks like B; swap the time constants and A looks like C (F2 shows both).

**D6. The slow-drift hand rule.** Two independent stationary AR(1) series of length n with
carry-overs e^(−1/τ_K) and e^(−1/τ_B): the sample correlation has variance ≈ (1/n) Σ_k ρ_K(k)ρ_B(k) =
(1/n)(1 + e^(−1/τ_K − 1/τ_B))/(1 − e^(−1/τ_K − 1/τ_B)) (Bartlett's formula), so n_eff = n·tanh((1/τ_K +
1/τ_B)/2), and for equal τ, n_eff = n·tanh(1/τ). The ordinary test uses n, so it calls an unrelated
pair significant at about 2Φ(−1.96·√tanh(1/τ)), whatever n (for n ≫ τ). Hand rule .384, .661, .845 at
τ = 5, 20, 100 bins against pilot simulation .437, .637, .823 (300 pairs each, SE about .03).
Conditions: stationary, AR(1), large n; with trends it fails (F4 scenario 2), which is why the page
also needs Harris's tests.

## 7. The world, exact answers and pilot numbers

**The simulated recording (pilots/world.py; every number [choice]).** 600 trials (one per 4 s, about
40 min); one of two gratings at random; N cells (5 to 320). Hidden states as AR(1) across trials:
arousal χ_arousal (carry-over 0.9), uninstructed movement (0.5), inner state χ_inner (0.7), unit
variance. Movement seen by the camera = 0.6 χ_arousal + 0.8 own movement. Running = 1 when 0.8
χ_arousal + 0.6 noise > 0.5 (about 30% of trials). Pupil = √rel χ_arousal + √(1−rel) noise, rel = 0.5.
Eight face-motion components = movement × loading (0.5 to 1, random sign) + unit noise. Cells: base
rate 5 Hz × lognormal (SD of log 0.5), tuning SD 0.4 in log rate, couplings q ~ N(0, 0.30²) to
arousal, N(0, 0.20²) to movement, N(0, 0.25²) to the inner state, private SD 0.20, Poisson counts in
a 1 s window. The inner state is the share no camera sees: a choice that echoes Stringer et al.'s
"partially related to the mouse's ongoing behavior"; F1 varies it (q_inner 0 and 0.25) so the page
can say what the ranking owes to it.

**Pilot P1 (seeds 1 to 3, not for the page), held-out share explained of single-trial deviations,
5 contiguous blocks, ridge strength by inner split per arm:**

| cells | running split | pupil | camera readings | peer reading | linear on true states | limit (true expected count) |
|---|---|---|---|---|---|---|
| 5 | .047 .048 .102 | .058 .044 .148 | .150 .245 .305 | .175 .236 .077 | .404 .491 .495 | .461 .644 .616 |
| 20 | .099 .050 .130 | .124 .033 .155 | .223 .229 .230 | .422 .325 .360 | .492 .447 .516 | .641 .546 .580 |
| 80 | .089 .058 .063 | .119 .048 .078 | .211 .151 .162 | .488 .439 .535 | .479 .461 .525 | .618 .556 .666 |
| 320 | .081 .074 .085 | .121 .096 .102 | .200 .243 .197 | .575 .547 .525 | .472 .479 .452 | .717 .638 .617 |

Honest effect: peers beat cameras in all 9 worlds at 20 cells or more (by .10 to .37); at 5 cells
cameras ahead in 2 of 3. The crossing between 5 and 20 cells is a finding of this world, not of
tissue. Time: the whole sweep about a minute of wall time.

**Pilot P2 (seed 21), three wirings, 20,000 bins of 100 ms:** corr .518 / .572 / .528 (A / B / C;
weights to be calibrated to .50 in finals); peak lag +2, +1, −1 bins (positive: the cell follows the
face); face set at random: slope of the cell on the set face −.012, +1.197, −.024; cell silenced in
C: face variance 0.98 against 2.05. A and B are told apart only by setting the face.

**Pilot P3 (seed 31), 4,000 trials, lick asked for after the stimulus (lick share .80 on stimulus
trials, .10 on blanks):**

| cell | stimulus alone | lick alone | both | unique stimulus | unique lick | shared | stimulus coefficient with lick | with pupil only (true direct 1.0 / total) |
|---|---|---|---|---|---|---|---|---|
| lick-only | .062 | .260 | .282 | .023 | .220 | .040 | −.54 | +.65 (total .70 through the lick) |
| stimulus | .153 | .171 | .192 | .021 | .039 | .132 | +.50 | +.97 |
| decision (drives the lick) | .182 | .535 | .571 | .036 | .389 | .145 | +.49 | +1.05 |

(in-sample shares; finals use held-out shares and 20 runs). Plain difference of trial means equals
the total effect by randomisation.

**Pilot P4 (seed 11), drift, n = 1,000 bins, 300 pairs (scenario 2: 100 sets of 6 sessions):**

| scenario | naive test | effective-count correction | shift test | session permutation |
|---|---|---|---|---|
| independent, τ = 0 | .070 | .070 | .057 | - |
| τ = 5 bins | .437 | .053 | .030 | - |
| τ = 20 | .637 | .070 | .043 | - |
| τ = 100 | .823 | .033 | .047 | - |
| both fall over every session, τ = 20 | .950 | .350 | .040 | .050 |

The shift test held in scenario 2 in the pilot, where Harris (2020) reports that it needs one
stationary signal and "produced approximately double the rate of false positives". We print what
holds here and at which trend shape; F4 adds a random-walk scenario (both non-stationary) where it
may fail. The textbook claim is never printed as our result.

**Pilot P5 (dropped).** A grating decoder trained on calm trials lost 1 to 3 points on aroused
trials (seeds 41 to 43: .840/.862, .911/.936, .804/.818), and normalising by the population total or
adding the camera readings did not repair it consistently. Small, and decoders that model a shared
gain are N19's. Not planned; recorded so that nobody repeats it.

## 8. The experiment plan, fixed before any final number is read

Seeds: finals use 20000 + 100·part + run; pilots used 1 to 61 and are never printed. Every program
sets OMP_NUM_THREADS=1 and runs through small.sh (NumPy, under 400 MB; P1 peaked well under). Every
setting goes into the saved file name. Budget: **25 processor minutes for all finals; ask at 20.**
Estimate from pilots about 12.

**F1. How much each reading predicts (section 3).** 20 worlds (runs 1 to 20) × cells ∈ {5, 10, 20,
40, 80, 320}; at 80 cells also pupil reliability .2 and .8, the inner state's coupling 0 (no unseen
state), and 1,200 trials (does the table move with the length of the recording?). Arms, all on the
same trials: trial average; running split; pupil; camera readings (pupil + running + 8 face
components); population total of the other cells (one column); peer reading (ridge on all other
cells); camera + peers; linear on the true states (a limit); the limit (true expected count, no fit).
Ridge strength searched per arm over 10⁻³ to 10⁵ (9 values) on an inner contiguous split; the chosen
values are printed per arm and the list widened for all arms if any arm's choice sits at an end.
Metric: pooled held-out share of single-trial deviations from each stimulus's training-block mean,
5 contiguous blocks; beside it the unexplained ratio (1 − share) and the trial average's 0. Report
medians, every world, and paired differences with 95% t intervals (19 df).
Success lines: **L1** at 80 cells, peers minus cameras > 0, interval clear of 0 (pilot +.27 to +.37).
**L2** at 5 cells, cameras minus peers ≥ 0 in median (pilot 2 of 3); the page prints the smallest
cell count at which peers lead with an interval clear of 0, whatever it is. **L3** with the inner
coupling at 0, the cameras' share rises towards the linear-on-true-states limit (cameras ≥ .7 × that
limit in median); if not, the page says the cameras are the weak arm because of reading noise, not
of the unseen state. **L4** the 600- and 1,200-trial medians of every arm within .03 of each other at
80 cells. What could come out otherwise: peers fail to beat cameras at 80 cells if the inner state's
coupling is small (then the page leads with that); the running split could beat the pupil (it did in
2 of 12 pilot cells).

**F2. Three wirings (section 4; a demonstration, said so).** Tuning run 1 calibrates each wiring's
weight by bisection to corr .50 ± .005 on 20,000 bins; finals runs 2 to 21 (20 runs). For each run:
corr, peak lag (±30 bins), slope of the cell on the face when the face is set at random, face
variance with the cell silenced (C). Plus, in wiring A, the cell's integration time τ_y ∈ {0, 2, 5,
10} bins with the camera's at 0, and the camera's τ_f ∈ {2, 5, 10} with the cell's at 0. Success:
**L5** corr within .48 to .52 in all 60 runs (a check). **L6** the lag sign in A follows the slower
path in ≥ 19 of 20 runs at each τ ≥ 2 (counts with 95% Wilson intervals). **L7** the set-face slope
within ±.05 of 0 in A and C and above .9 in B in all runs. Not obvious and therefore printed as the
result: L6.

**F3. Regressing out (section 5).** Four cells (lick-only, stimulus, decision, and stimulus +
uninstructed movement that the stimulus does not cause), 2,000 trials, 20 runs. Arms for the
stimulus effect: plain difference of trial means; regress out the pupil taken before the stimulus;
regress out the uninstructed movement; regress out the lick; pupil + lick. Truths printed beside:
direct and total effect. Also held-out total, unique and shared shares (5 random trial folds here:
trials independent by construction; said so), the reduced model both by refitting without the
group and by Musall's shuffle in time. Success: **L8** plain difference within ±.05 of the total
effect in median, every cell. **L9** stimulus cell, lick regressed out: median coefficient below .70
(pilot .50). **L10** lick-only cell, lick in the regression: median coefficient below 0 with a t
interval clear of 0 (pilot −.54). **L11** pupil before the stimulus: median coefficient within ±.05
of the plain difference and SD over runs below .95 × the plain difference's. **L12** uninstructed
movement regressed out (not caused by the stimulus): within ±.05 of the truth. Also the
residual-confounding check of D3 in an observational world (running against a cell, both driven by
arousal, adjusted by the pupil at reliability .2, .5, .8): **L13** within .02 of the formula.

**F4. Slow drifts (section 6).** 1,000 pairs per row, n = 1,000 bins. Rows: independent AR(1) at τ ∈
{0, 2, 5, 20, 100} bins; both falling over every session (τ 20; 200 sets of 6 sessions); both random
walks (non-stationary); a real coupling (correlation .2 between the innovations, τ 20) for power.
Tests: naive; effective-count correction (the hand rule's n_eff with fitted carry-overs); shift test
(Harris, half the series shifted); session permutation (6 sessions, all 720 pairings). Success:
**L14** naive above .30 at τ = 5 (pilot .44). **L15** the hand rule within .06 of the naive rate at
τ ≥ 2. **L16** session permutation within the 95% band for 1,000 pairs (3.65% to 6.35%) in every null
row. **L17** shift test within that band in the stationary rows; its rate in the trend and
random-walk rows is printed as found (Harris's "approximately double" is printed as his, beside
ours). Timing: one row timed before the rest is queued.

**Lab data.** Each lab is built from the saved finals of its section, never from its own recipe;
check_claims.py compares lab states with the tables.

## 9. Diagrams (the owner's visual rule of 27 Dec: draw the thing itself, at its place, before the plots)

Every diagram is an original SVG in the module's charcoal-and-amber style, labelled where the part
is drawn, readable from diagram and caption alone. Anatomy and hardware are schematic and the
caption says so. One colour per hidden state in every figure: arousal amber, movement a light warm
grey, inner state a dashed outline only (no camera sees it); measured streams solid, hidden states
dashed. Diagrams (explain the object) are marked **D**; result plots that measure it are marked
**P** and always come after the diagram they measure.

**D1. The experiment layout (section 1, first figure of the page, before any trace).** Schematic,
side view. Parts, each labelled: a head-fixed mouse on a running wheel (wheel encoder, "running speed,
cm/s"); a screen in front showing a grating ("stimulus ξ: grating A or B, on for 1 s"); a face camera
aimed at the snout and whiskers ("face motion"); a pupil camera with an infrared lamp ("pupil
diameter"); a window over visual cortex with a microscope objective and four drawn cells ("recorded
cells: spike counts K in Δt = 1 s"). What flows: light from screen to eye (arrow); signals from each
sensor and from the cells out to the right as labelled traces on one shared time axis (s). Caption
says it is schematic, not to scale, and that all streams share one clock (alignment is row 488's).

**D2. One trial on the clock (section 1, under D1).** A time axis from −2 s to +3 s: a "before the
stimulus" window (−1 to 0 s, shaded) where pupil and face are read; the grating (0 to 1 s); the
response window for counting spikes (0 to 1 s); in the task version (section 5) the lick window after
the grating (1 to 2 s). Arrows mark which readings can be caused by the stimulus (those after 0 s) and
which cannot (before 0 s). This is the diagram the regress-out rule of section 5 points back to.

**D3. A shared state drives behaviour and cells: the correlate-vs-cause picture (section 2, before
the table of section 3).** Centre: three dashed circles, arousal, movement and inner state. Arrows
from arousal to the pupil, to running, to the face, and to every recorded cell (drawn as one bundle
labelled "common input to many cells", schematic, with a note that in tissue this includes
neuromodulatory and movement-related input, named without mechanism numbers); arrows from movement to
the face and to the cells; from the inner state to the cells only. The grating's arrow enters the cells
from the left. Each cell's response is drawn as its tuning (two bars, A and B) multiplied by the shared
gain G_t: two trials side by side, one calm and one aroused, both bars taller on the aroused trial,
ratio A:B unchanged (the gain model of D2 in section 6). A dotted line between "face" and "cell" is
labelled "correlation seen here", with no arrowhead: the reader sees that the readings and the cells
agree because one source feeds both.

**D4. The trial stack (section 3, before the table; it is also lab 1's first state).** 120 rows, one
per showing of grating A; each row a strip of spike ticks in the 1 s window and its count at the right;
beside each row its pupil, running and face values as small marks. Sorted by trial order the counts
look random; the caption invites the sort of lab 1. (A drawing of the data object, not a result.)

**P1. Where a cell's variation goes (section 3, after the table).** One stacked bar per cell count:
camera readings, extra from peers, unseen part of the limit, the cell's own spiking randomness. From F1.

**D5. Three wirings (section 4, before lab 2 and its correlograms).** Three panels with the same
three parts (arousal circle, face, cell): A arrows from arousal to both; B face → cell (labelled
"sensory feedback from the movement", schematic); C cell → face ("motor output"). Under each the same
scatter (correlation .50). A fourth row: a hand marked "set the face (a puff of air at random times)"
replaces the arrow into the face in every panel, and the result is drawn: flat in A and C, sloped in B;
and a "silence the cell" switch whose effect appears only in C. Small filter icons on each path,
labelled with their time constant (bins of 100 ms), show why the lag follows the slower path.

**D6. The noisy reading (section 4, before the residual-confounding sentence).** Arousal circle with
arrows to the pupil (thickness = reliability, labelled .2/.5/.8), to running, and to the cell; running
to the cell is the arrow being tested. A tap labelled "adjust for pupil" closes only the part of the
arousal path the pupil carries; the leftover band is labelled "(1 − rel)/(1 − c²·rel) of the confound
remains".

**D7. The lick as a collider (section 5, before lab 3 and the table).** Stimulus and arousal with
arrows into the lick; arousal into the cell; for the lick-only cell, lick → cell. Below, a 2 × 2 grid of
trials (stimulus / blank × lick / no lick), each cell of the grid shaded by mean arousal: the
"blank + lick" corner is the most aroused. A box around the "lick = 1" column shows what "regressing out
the lick" compares: blanks there are aroused trials, so the stimulus looks harmful. Back-reference to D2:
the lick comes after the stimulus.

**D8. What "regress out" does (section 5, beside D7).** One cell's counts against a reading as a
scatter with the fitted line; arrows from each point down to the line show the residual kept; the
residuals redrawn against the stimulus. Labels: "fitted on training trials", "residual = what the
reading did not predict".

**D9. Slow drifts and the two tests (section 6, before lab 4 and the table).** Top: two unrelated slow
traces over 1,000 bins with their correlation. Middle (the shift test): the second trace drawn again
slid by several offsets, a correlation written at each, and the unshifted one marked among them.
Bottom (session permutation): a 6 × 6 grid of sessions, neuron sessions as rows, behaviour sessions as
columns; the diagonal (matched sessions) highlighted against the 720 pairings. Units: bins of 1 s.

**P2 to P4** are the plots of F2, F3 and F4 inside labs 2 to 4; each follows its diagram (D5, D7/D8,
D9).

**Opening sketch (optional, small).** The club: a stage, ten tables, the bar's till. Only the parts of
the analogy table are labelled. Kept only if it does not delay D1.

## 10. Labs (each shows its result at once; no prediction step)

1. **Trial stack stratified by state** (catalogue visual). One cell's counts to the same grating, 120
   trials as a stack of rows. Control 1: "sort trials by": trial order / pupil / running / face motion /
   other cells / hidden arousal (marked "the simulation's record, not measurable"). Control 2: cells
   recorded (5, 20, 80, 320), which changes only the "other cells" sort. Readout: the share explained
   by that sort in this cell and in the population median (from F1), and the means of the top and
   bottom thirds.
2. **Three wirings.** Wiring A / B / C; "observe" or "set the face"; in A only, a slider for which path
   is slower (camera or cell, 0 to 10 bins). Shows the scatter, the correlogram with the peak lag
   marked, and the set-face slope. From F2's saved runs.
3. **Regress out.** Cell (lick-only, stimulus, decision); what is regressed out (nothing, pupil before
   the stimulus, lick, both). Shows the estimated stimulus effect with its interval over 20 runs, and
   ticks for the true direct and total effects; the unique/shared shares beside. From F3.
4. **Two slow signals.** Time constant τ (0 to 100 bins) and "new pair": two unrelated series, their
   correlation, the naive p, the shift test's null distribution with the observed value marked, and
   the hand rule's rate. Pairs drawn from F4's saved seeds at the lab's τ values only.

## 11. What this page assumes from N18 (to check when N18's design exists)

Counts in a fixed window (K, provisional symbol, follows N18), Poisson as the reference variability,
rate R in Hz, binning; "the spiking dice" as the words for Poisson variability (N18's words take
precedence). If N18 shows over-dispersion as a sign of a shared state, section 1 links it instead of
deriving D1 afresh.

**Checked against N18's research.md at the end of stage 1 (it appeared while this file was being
finished):** N18 adopts K and Δt (so K_{i,t} stands), writes the trial count **N_tr** (adopted here in
place of "trial counts in words"), defines the Fano factor **FF(Δt)** and states that "a gain that
differs from trial to trial lifts the Fano factor", with a forward link to this page for "a state that
changes between trials". Section 1 therefore links N18's FF for the over-dispersion and keeps D1 only
as the split into "what any reading could explain" and "the spiking dice". N18's "the flat line" is
its counted rule for rate; no word clash with this page's rivals. N18 states that its cross-trial cost
needs independent trials and names "a drift across" trials as a condition: section 6 here is where
that condition is examined.

## 12. Practice (none answered in the body; numbers off every grid and lab default)

1. **A circular state.** A study calls trials "engaged" when the mouse licked in the previous 10 s,
   and reports that engaged trials have larger visual responses. Name two readings of the result
   and one measurement that would separate them. (Paper.)
2. **The hand rule.** A cell's rate and the pupil both have time constants of 12 s, sampled every
   second over 30 minutes. Give n_eff and the ordinary test's false-positive rate for an unrelated
   pair. (Paper; 12 s is not on any grid or lab default.)
3. **What adjusting leaves.** Running correlates .5 with arousal; the pupil reads arousal with
   reliability .6. What share of arousal's confound on the running coefficient survives adjusting for
   the pupil? (Paper.)
4. **Unique and shared.** A short Python task on a supplied 300-trial simulated table (new seed, cells
   and settings not on the page): fit total, unique and shared shares for "stimulus" and "running",
   and say which question each answers. (Python; solution run once before printing.)
5. **Transfer: a decoder that worsens in the afternoon.** A cursor decoder's error grows in afternoon
   sessions. Design checks that separate arousal, electrode drift and the clock, and say which claim
   each check allows. (Paper; no device, no patient: a simulated decoder.)
6. **The club.** The comedian tries a new delivery on coin-flipped nights. Which of these may be used to
   sharpen the comparison: chatter before the joke, the till for the hour before, leaning forward
   during the set-up, the laugh at the previous joke? Why? (Paper.)

Each practice is searched against the page, outputs, lab states and screen-reader labels before
hand-in (brief, M7 and M37 notes).

## 13. Words and symbols (proposals entered in `neuro-terms.md`, 27 Dec)

Gave way to: ξ (N19's stimulus), R (rate), G (N19's shared gain), K_{i,t} (provisional, N18), N
(cells), Δt (window), θ (N9), φ (N7), ρ (N5), r (N3), λ (N3), c (N14), *a*, *b* (N16), *u*, *w*, *m*
(N5), x (N7 input), s (N2). New: **χ_arousal, χ_move, χ_inner** (hidden states), **q_{i,j}** (coupling;
coordinator to rule), **τ_K, τ_B** (time constants of a slow series), **n_eff**; words: internal
state, a reading of a state, the trial average, the running split, the camera readings, the peer
reading, the population total, the limit, three wirings, set the reading, the plain difference,
regress out (with which reading and when), the slow-drift hand rule, the shift test, session
permutation, total / unique / shared share. "Correlation" in words; "share explained (held out)"
instead of R² beside R.

## 14. Prerequisites (exact catalogue titles) and links

Catalogue: *Neural Population Coding & Tuning Curves*; *Plasticity, Sensory Systems & Motor Systems*.
Proposed additions for the coordinator: *Neuroscience Experimental Design, Pseudoreplication and
Statistical Power*; *Linear & Logistic Regression*; *Causal Inference & Do-Calculus*.
Links back: *Spike Trains, Local Field Potentials & Neural Population Activity* (N18), N19, N13,
*Causal Inference & Do-Calculus*, *Linear & Logistic Regression*, *Regularization (L1, L2, Elastic
Net, Dropout)*, the PCA lesson, *Plasticity, Sensory Systems & Motor Systems* (the dish/animal/person
setting), *Neural Engineering: From Biological Questions to Engineered Systems*.
Links forward: N21 (*Dimensionality Reduction & Manifold Analysis for Neural Data*); *Neural
Population Dynamics & Latent-State Models*; *Neural Oscillations & Attention in the Brain*; *Causal
Neural Inference, Confounding and Perturbation Evidence*; *Behavioral Tracking, Stimulus Annotation
and Neural-Behavior Alignment*; *Neural Encoding Models: GLMs, Point Processes and Receptive Fields*.
No sentence says "next" or "previous".

## 15. Claim ledger (how each source was read)

All read 27 Dec 2026 with the fetch tool, which returns fragments of at most about 125 characters
plus its own summary; numbers that came back only in the summary are marked [para] and are not
printed.

| claim | source | how read | use |
|---|---|---|---|
| "more than a doubling of visually-evoked firing rate" ... "without changes in spontaneous firing or stimulus selectivity" (V1, layer 2/3, awake mice, running vs still) | Niell & Stryker 2010, *Neuron* 65:472, PMC3184003 | fetch fragments (abstract); 2.9 and 8.2 sp/s came back in the summary only [para], not printed; "nearly threefold" (Discussion) fragment | quoted with conditions |
| spontaneous activity "reliably encodes a high-dimensional latent state, which is partially related to the mouse's ongoing behavior"; sensory inputs add a stimulus representation "in orthogonal dimensions" | Stringer et al. 2019, *Science* 364:eaav7893; bioRxiv 306019v2 | fetch fragments of the preprint's abstract | quoted; published version to be tried once (round 17) |
| arousal variables (running, pupil, whisking) "11% ± 1% SE of the total variance" (17% of reliable) of 128 components; 16 face-motion dimensions "21%± 1% SE of the total population variance", "31% of the reliable spontaneous variance"; adding the three to the video "increased the explained variance by less than 1%"; 1.2 s bins; reduced-rank regression, cross-validated | same | fetch fragments | printed with "of what" (components, reliable variance) and never in a sentence with our shares |
| peer prediction "20.2% ± 1.7% of variance explained ... when predicting from 256 peer PCs" | same | fragment; the quantity it is a share of was not read | **not printed** until the sentence around it is read (open question 2) |
| "Cortex-wide activity was dominated by movements, especially uninstructed movements"; widefield full model "41.2±0.9%" of variance; task 17.6%, instructed 17.3%, uninstructed 38.3%, unique uninstructed ΔR² 17.8%; reduced models by shuffling a regressor set in time; ridge regression | Musall et al. 2019, *Nat Neurosci* 22:1677; bioRxiv 308288v3 | fetch fragments | printed with "widefield, n = 22 sessions"; method named |
| nonsense correlations; session permutation needs "at least 5 sessions"; linear shift "approximately double the rate of false positives"; several methods "gave up to 100% false positive rates in our simulations" | Harris 2020, bioRxiv 2020.11.29.402719 | fetch fragments | quoted as "a preprint reports"; published version to be looked for |
| lesions found "186 transistors which resulted in loss of function for a single game"; "perhaps there is a Donkey Kong transistor"; the transistors "implement simple functions, like full adders" | Jonas & Kording 2017, *PLoS Comput Biol* 13:e1005268 | fetch fragments, PLOS | one short quote |
| inverted-U of arousal and performance, pupil-indexed state | McGinley et al. 2015 (PMC4631312) and the review McGinley et al. 2015 (PMC4718218) | **PMC bot-checked both**; stopped, no other route | not used |
| attention as a state | none read | - | named only, row 24 |

Our numbers: all [ours, simulation] with settings [choice]; no number on the page is from a table of
a paper.

## 16. Open questions for the design reviewer

1. **Is the peer reading's win too much by construction?** It rests on the inner state that no camera
   sees and on the reading noise I chose. F1 varies both (inner coupling 0; reliability .2/.5/.8) and
   prints the crossing in cells. Is that enough, or should the main table lead with the inner coupling
   at 0?
2. **Stringer's peer figure.** I have the fragment "20.2% ± 1.7% ... from 256 peer PCs" but not what it
   is a share of. Re-read once in stage 2 (offset reading of the same preprint page) or drop it.
3. **Three wirings as a demonstration.** L5 and L7 are checks; only L6 (the lag follows the slower
   path) is printed as a result. Agreed?
4. **Attention.** No source read. Is naming it with a forward link to row 24 enough for ownership, or
   should I find one readable source (Frontiers/PLOS) and quote it?
5. **The decision cell (D4c).** It shows that regressing out a consequence removes the cell's own
   signal, but it overlaps the causal-inference row. Keep it as a short third row of the table, or move
   it to a practice?
6. **Symbols:** q for coupling (N5's round-4 q²); "the limit" reused in N3/N19's sense.
7. **Prerequisites:** the three proposed additions (N13, linear regression, do-calculus).

## Files (stage 1)

- `pilots/world.py`, `p1_table.py`, `p2_worlds.py`, `p3_regress.py`, `p4_drift.py`, `p5_decoder.py`,
  `p6_checks.py`; outputs `p1.log` to `p6.log` (p5 output in this file, section 7).
- Processor time used in stage 1: under 3 minutes (all pilots through small.sh).

DESIGN READY

## Response to design review (round 20, 27 December 2026)

1. **Peers' win and the unseen state.** F1's main table now carries **inner coupling 0 and 0.25 side
   by side at every cell count** (5, 10, 20, 40, 80, 320); the pupil-reliability variants (.2, .8)
   and the 1,200-trial row stay at 80 cells (coupling 0.25). The opening and the answer give the
   smallest cell count at which peers lead with an interval clear of 0 under both couplings, with the
   condition in the same sentence ("in our world, where part of the shared state is unseen and the
   cameras read arousal with reliability .5" / "where no state is unseen"). Section 8's F1 is amended
   below (frozen plan).
2. **Published figures.** The *Science* version of Stringer et al. answered 403 (one try); the
   preprint was re-read once at the passage: the 20.2% ± 1.7% is in the Figure S8 caption, panel (C),
   two-photon imaging in V1, "Average single neuron variance explained by peer prediction" (panel B's
   wording, which (C) repeats "for two-photon calcium imaging in V1"), "when predicting from 256 peer
   PCs", lower than the reliability of the first SVC "because the independent noise in a single
   neuron's activity cannot be predicted from other neurons". It is printed with exactly that
   referent and never beside a share of ours. The *Nature Neuroscience* version of Musall et al.
   answered 503 (one try): the preprint's numbers stay, each with "widefield, n = 22 sessions".
   Harris (2020): one search found no journal version (bioRxiv only, v3 exists); "a preprint
   reports" stays; Meijer (2021, Peer Community Journal) applies its methods and is not used.
3. **Attention.** One readable source served: Buffalo, Fries, Landman, Liang and Desimone (2009),
   *PNAS* 107:361 (PMC2806732), two rhesus monkeys, extracellular recordings in V1, V2 and V4, covert
   spatial attention to one of two drifting gratings in blocks begun by two instruction trials, "the
   different attention conditions were physically identical"; sustained attentional effects in "73%
   (n = 85), 44% (n = 41), and 26% (n = 35)" of cells (V4, V2, V1), "an overall increase in firing
   rate with attention of 23%, 19%, and 5%". Written as a short paragraph in section 2, no simulation.
   Oscillations stay row 24's.
4. **Two kinds of gain.** Section 3 writes **G_{i,t}** (both subscripts) and says in one sentence that
   N19's mist is the special case where every cell has the same coupling to one state, so that
   G_{i,t} = G_t for all i. q_{i,j} always with both subscripts.
5. **L6 labelled.** L6 is printed as "a property of the filters we built in, shown by simulation",
   not as a finding about tissue; L5 and L7 are printed as checks. The reader's point stays: a lag
   cannot name the arrow.

Rulings applied: decision cell kept as the third row of F3's table, causal reading linked forward;
q_{i,j} with both subscripts only; "the limit" kept; prerequisites added by the coordinator.
Optional: lab 4's τ values are {0, 2, 5, 20, 100} bins (12 excluded); D7 stays before the table.

## Stage 2: frozen plan (written before the finals, 27 December 2026)

Everything in section 8 holds, with these amendments made before any final number was read:
- **F1** cells {5, 10, 20, 40, 80, 320} × inner coupling {0, 0.25} × 20 worlds (run r = 1..20, seed
  20100 + r; coupling 0 uses the same seed, so the worlds differ only in that coupling); extras at 80
  cells, coupling 0.25: pupil reliability .2 and .8, and 1,200 trials (seeds as above). **Ridge
  strength: one value per arm per outer fold, shared by all cells,** chosen on the inner contiguous
  split (the pilot chose it per cell for the peer reading; the finals use one rule for every arm).
  The peer reading is computed for all cells at once by the leave-one-column identity of ridge
  regression (w_{−j} = −B_{−j,j}/B_{jj}, B = (XᵀX + αI)⁻¹ on standardised training columns), which is
  the same fit as one regression per cell; checked against direct fits on run 1 before the finals
  (agreement to 10⁻⁸). The population total is ordinary least squares on one column (no strength to
  choose). Lab 1's data: world run 1 drawn with 320 cells, coupling 0.25, cell 0, peer readings from
  the first 5, 20, 80 and 320 cells.
- **F2** tuning run seed 20201 calibrates the weights; finals seeds 20202 to 20221. Main wirings:
  A (camera τ_f = 0, cell τ_y = 5 bins), B (path τ = 5), C (path τ = 5). Lag variants in A:
  (τ_f, τ_y) ∈ {(0, 0), (0, 2), (0, 5), (0, 10), (2, 0), (5, 0), (10, 0)} bins, each calibrated.
- **F3** seeds 20301 to 20320; the "uninstructed" cell is y = ξ + 0.5 χ + 0.7 u + noise with u
  independent of ξ and read with noise (reliability .8); the uninstructed reading enters arms for
  every cell. Truths: direct and total effect computed from the generating rules (the total of the
  lick-only cell by a 10⁶-trial draw, seed 20399). The residual-confounding check: continuous running
  speed with corr .45 to arousal, n = 20,000, rel .2/.5/.8, seeds 20351 to 20370.
- **F4** seeds 20400 + row·10 + block; rows as section 8; every null row also run as 1,000 sets of 6
  sessions so that session permutation has its own rate in every null row (the other tests use
  session 1 of each set).
- Budget 25 processor minutes, ask at 20; processor time is summed after every call in
  `public/learn-code/neurostates/runs/budget.txt`.

## Stage 2: finals and what came out (27 December 2026)

Finals ran as frozen (about 4 processor minutes of 25; `public/learn-code/neurostates/runs/budget.txt`).
No arm, seed or setting changed after a final number was read. One timing run of a single F1 world
(320 cells) showed the population total near 0 before the finals; the arm was kept as planned and is
printed as a weak rival (median .029 at 80 cells, −.048 to .387 across worlds; reason not tested).

| line | result |
|---|---|
| L1 peers − cameras at 80 cells (q .25) | held, +.291 ± .031 |
| L2 cameras ≥ peers at 5 cells | held, −.043 ± .034 (q .25) and −.076 ± .038 (q 0) |
| L3 cameras ≥ .7 × linear-on-true at 80 cells (q 0) | held, .714 (other cell counts .672 to .695, printed) |
| L4 600 vs 1,200 trials within .03 | failed for the population total (.032) |
| L5 main wirings corr .48–.52 | held, .485–.510 (lag variants .474–.511) |
| L6 lag follows slower path ≥ 19/20 at τ ≥ 2 | failed at τ = 2 (18/20 cell slower, 17/20 camera slower); 20/20 at 5 and 10 |
| L7 set-face slopes | failed: A/C −.054 to .050; B .416–.450 (below the .9 written from a pilot with other weights) |
| L8 plain difference = total | held |
| L9 grating cell, lick out < .70 | held, .540 |
| L10 lick-only, lick in < 0 | held, −.439 (−.472 to −.407) |
| L11 pupil: within .05 and spread < .95 | failed in the uninstructed cell (.968) |
| L12 uninstructed reading | held, 1.018 |
| L13 residual-confound formula within .02 | held |
| L14 naive > 30% at τ = 5 | held, 36.2% |
| L15 hand rule within .06 | held, largest gap .033 |
| L16 session permutation in band | held (3.8% to 6.3%) |
| L17 shift test in band (stationary) | held; 6.1% trend, 5.0% random walk |

Crossings (opening and answer): peers lead the cameras with an interval clear of 0 from 10 cells (q .25)
and from 20 cells (q 0); cameras lead at 5 cells in both.

Page: `src/learn/data/topics/neurostates.jsx`, drawings and labs in
`src/learn/components/lesson-labs/neurostates-reading-flow/`, data module `src/learn/data/neurostates-results.js`.
Records: `check_claims.py`, `check_page.mjs`, `check_practice.py`, `make_ledger_row.py`, `review.md`.
The owner's "draw everything" rule: a labelled drawing of the club was added to the opening; every other
object the page explains (the rig, the trial clock, the state picture, the gain, the wirings, the noisy
reading, the collider, the residual, the drift tests) has its drawing before the plots, walked through by
its labels.

## Drawing plan (full pass, Dec 2026)

Every object, device, structure, process, setup and relationship the page names, the kinds of view it
needs (of the eleven: thing itself, cut-away, zoom levels, process, system in context, flow, timeline,
scale, comparison, map of relations, data plot), what showed it before this pass and what was added.
Mathematics and data plots are listed separately at the end; they do not stand in for the things.

| object or process (first named) | views it needs | drawn before this pass | added or changed in this pass |
|---|---|---|---|
| the club: stage, comedian, tables, bar and till, the room's mood (opening) | system in context; map of relations (mood → laughs, till) | ClubFigure: comedian as a circle and a line | comedian redrawn as a standing person (HumanFigure) at a microphone; tables named as round tables seen from above in the accessible name |
| the head-fixed rig: mouse, head plate and clamp, wheel, screen with grating, pupil camera, face camera, microscope objective (§1) | thing itself; system in context; flow (light to the eye) | RigFigure (Rodent, RigParts), redrawn in the realism pass | unchanged; at rig scale the cells are dots, so the zoom below was added |
| the cranial window, visual cortex in layers, pyramidal cells in layer II/III, the focal plane, the imaged field of cell bodies, one cell's counts (§1, "the microscope images cells") | cut-away; zoom levels (head → cortex → plane → one cell); thing itself | none (blue dots in the rig) | **ImagingFigure**: section under the objective (CortexSlab, Pyramidal, Objective, skull and glass), zoom to the focal plane from above (somata as rings round nuclei, recorded cells outlined, cell i filled), cell i's counts on trials 1–8 from the saved lab run |
| one trial on the clock: before-window, grating, spike window, lick (§1) | timeline | ClockFigure | unchanged |
| the spike count and its variance split (§1) | maths | equation | — |
| readings: pupil diameter, running speed, face motion (§2) | thing itself (eye as the IR camera sees it; wheel encoder; whisker pad); process (frame → ellipse → diameter; slots → speed; frames → change → components); comparison (calm/aroused pupil) | none (the rig shows the cameras only as instruments) | **ReadingsFigure**: two infrared eye frames with fitted ellipse and diameter bar; wheel with slotted rotary encoder; mouse head (Rodent, clipped) with whisker-pad box and whiskers in two frames → motion image → 8 components |
| hidden states (arousal, movement, inner) feeding readings and cells (§2) | map of relations | SharedFigure | unchanged |
| running raises visual responses (Niell & Stryker) (§2) | — (a reported result on the rig already drawn) | RigFigure | none needed |
| arousal's inverted U (McGinley et al. 2015, restored) (§2) | data plot would need the paper's figure; not drawn | — | text only, with conditions; no invented curve |
| the attention experiment: monkey, fixation, two gratings, cue, colour change, electrodes in V1/V2/V4 (§2) | setup (thing itself); comparison (attended vs ignored on a physically identical screen) | none | **AttentionFigure**: the screen as the monkey sees it (fixation point, two grating patches, attended one ringed), seated rhesus macaque (Macaque) gazing at it, microwire into the back of the head labelled V1, V2, V4 |
| gain: a state multiplies the response (§2) | comparison (calm vs aroused bars) | GainFigure | unchanged |
| trial stack sorted by readings (§3) | data object | StackLab | unchanged |
| contiguous blocks vs random held-out trials (§3) | comparison; timeline | SplitFigure | unchanged |
| three wirings A, B, C (§4) | map of relations; comparison | WiringsFigure | unchanged |
| setting the face (air puff) and silencing the cell (§4) | setup (thing itself); timeline (puffs at coin-chosen times) | none (named in words; lab does it in the rules) | **InterveneFigure**: head-fixed mouse (Rodent with head plate) with an air-puff nozzle at the whisker pad and puff arcs, an optical fibre down to the window with a light cone, and a time line of irregular puffs |
| noisy reading of the common cause (§4) | map of relations | NoisyFigure | unchanged |
| the microprocessor of Jonas & Kording (§4) | named in passing as a cited analogy; not explained | — | no drawing (the page explains nothing about the chip itself) |
| the lick task: screen grating/blank by coin, pupil camera, lick spout and sensor (§5) | setup (thing itself); timeline (back-reference to the clock) | none (task only in words) | **TaskFigure**: head-fixed mouse on the wheel's top (custom WheelTop, so no hidden outline sits under labels), screen, pupil camera aimed at the eye, lick spout with sensor at the mouth |
| regress out: fit line and residuals (§5) | maths/data (illustrative scatter) | ResidualFigure | unchanged |
| the lick as a collider, 2 × 2 grid (§5) | map of relations; data | ColliderFigure | unchanged |
| total, unique and shared shares (§5) | data | UniqueFigure | unchanged |
| slow drifts, shift test, session permutation (§6) | process; data | DriftFigure, DriftLab | unchanged |

Data plots and maths (separate rows): SharesFigure (P1), the F1/F3/F4 tables, the four labs' plots, the
equations for Var(K | ξ), the gain model, the residual-confound formula and n_eff.

Kit use: Rodent, CortexSlab, Pyramidal, Macaque, Microwire, HumanFigure from the shared anatomy kit
(imported by path, no kit file edited); Objective, Monitor, Camera, Wheel from this lesson's RigParts.jsx.
New drawings live in `src/learn/components/lesson-labs/neurostates-reading-flow/NeurostatesDrawings.jsx`;
no new shared component (none of the new objects is a reusable anatomical object beyond what the kit has).

## Source log (full pass, 29 December 2026)

| source | route | date | result |
|---|---|---|---|
| Stringer et al. 2019, *Science* 364:eaav7893 (PMC6525101, author manuscript) | Claude in Chrome, PubMed Central (read by the unread-sources pass; findings file) | 29 Dec 2026 | CONFIRMS 11 % ± 1 % (total, first 128 SVCs), 21 % ± 1 % total and 31 % ± 3 % reliable for 16 face-video dimensions; ADDS brain-wide 21.9 % (40 % of the estimated maximum). Now cited to the published paper. |
| Stringer et al., bioRxiv 306019 **v2** (December 2018) | fetch tool, 29 Dec 2026 (re-read for this pass) | 29 Dec 2026 | The **20.2 % ± 1.7 %** is in the Figure S8 caption, panel (C) of the preprint ("The peak predictability of 20.2% ± 1.7% of variance explained is obtained when predicting from 256 peer PCs"; two-photon, V1). Not found in the published main text (findings file); the published supplement could not be opened (PMC bot check for the fetch tool, Europe PMC full-text service returned HTTP 500). Resolution: kept, attributed on the page to "Stringer et al. 2018, preprint, Figure S8 caption", with the sentence "we did not find this figure in the published article's text"; listed as its own reference entry. |
| Musall et al. 2019, *Nat Neurosci* 22:1677 (PMC6768091) | Claude in Chrome, PubMed Central (findings file) | 29 Dec 2026 | CONFIRMS 41.2 %, task 17.6 %, instructed 17.3 %, uninstructed 38.3 %; ADDS unique contributions task 2.9 ± 0.2 %, instructed 3.6 ± 0.2 %. Now cited to the published paper; 17.8 % (uninstructed unique) and "5-fold" stay attributed to the preprint (not confirmed in the published text read). |
| McGinley, David & McCormick 2015, *Neuron* 87:179 (PMC4631312) | Claude in Chrome, PubMed Central (findings file) | 29 Dec 2026 | ADDS: pupil-indexed inverted U in mouse auditory cortex (whole-cell, tone-in-noise detection). Restored to §2 with its conditions. The companion review (PMC4718218) is still unread; nothing rests on it, so no page note. |
| Niell & Stryker 2010; Buffalo et al. 2009; Harris 2020; Jonas & Kording 2017 | fetch tool (27 Dec) | 27 Dec 2026 | unchanged; now named at every claim with linked reference entries |

The old rule "a refused source is named nowhere" no longer applies; every source is named at its claim
with `[source: Author Year]` linked to `#ref-…` in Technical references.

Stringer et al. 2018 preprint (bioRxiv 306019v2), re-checked by fetch on 30 Dec 2026: the 20.2 % figure is in the Figure S8 caption only.
