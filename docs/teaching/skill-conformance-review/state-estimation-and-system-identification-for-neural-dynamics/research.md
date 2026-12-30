# Row 23 research and design (stage 1)

Topic id: `state-estimation-and-system-identification-for-neural-dynamics`
Catalogue title: **State Estimation and System Identification for Neural Dynamics**
Category `computational-neuroscience`, section *Neural Coding, Dynamics & Signal Analysis*, level advanced,
order 452, status `planned`. Catalogue prerequisites (`src/learn/data/generated/navigation.js`):
`signals-and-systems-for-neuroengineering`, `bayesian-inference-conjugate-priors`. Reader order: after
*Dimensionality Reduction & Manifold Analysis for Neural Data*, before *Firing-Rate Models and Recurrent Network
Dynamics* (`src/learn/data/curriculum/reader-order.js`).

Proposed short name `state-estimation` (page `src/learn/data/topics/state-estimation.jsx`, programs
`public/learn-code/state-estimation/`), drawing classes **`sest-*`** (`se-*` is taken by the sampler-error
lesson). Review port 7741, dist folder `dist-state-estimation`.

Curriculum entry (`neural-expansion.js`, line 213): outcomes "Derive and run the linear-Gaussian Kalman filter and
smoother on a neural state-space model, tracing prediction, gain and correction" and "Fit model parameters, test
identifiability and diagnose mismatch using held-out predictions and residuals"; sequence (hidden state against
sensor measurement; linear-Gaussian transition and observation models, HMM as the discrete version; the filter's
prediction-correction cycle and its gain; the smoother against causal filtering; fit on training segments, check on
held-out segments; observability and identifiability limits); visual question "When should a decoder trust a new
observation?" (change process and measurement noise, see the weighting and the residual patterns); practice "Fit a
small simulated neural dynamical system and stress it with drift", criterion "uses held-out time segments and
detects a known mismatch instead of reporting only training fit"; misconceptions "A smooth latent trajectory is not
evidence of a uniquely identified mechanism" and "Offline smoothing can use information unavailable to a real-time
interface"; review focus "observability, identifiability, causal availability and uncertainty calibration … the
population-dynamics lesson starts from the fitted model. Link Hidden Markov Models for discrete states rather than
re-teaching them." This design keeps all of them.

Owns (brief, wave four): the Kalman filter itself (the PID/Kalman topic of the robotics module is unwritten, so it
is taught from scratch here), the RTS smoother, fitting a linear-Gaussian state-space model (system
identification) and its identifiability limits. Leaves: fixed points, rotations as findings, switching and
recurrent latent models and static-against-dynamical comparisons (row 25, *Neural Population Dynamics &
Latent-State Models*, which starts from the model fitted here); the rate model of a network (row 24); decoders of
behaviour, the velocity Kalman decoder and closed-loop effects (*Multi-Dimensional Output Prediction & Closed-Loop
Decoding*, *Closed-Loop Brain-Computer Interfaces*); spectra (row 26); discrete hidden states (*Hidden Markov
Models*, published: linked).

No topic note exists for this row (`docs/teaching/topic-notes/` searched for Kalman, state estimation,
identifiability: only the ICA notes mention identifiability, in ICA's own sense).

Stage 1 only. Pilot programs and outputs in `pilots/`: `lds.py` (library), `pilot1.py` (main comparison, seeds
1–3), `pilot2.py` (identifiability, latent count, observability, smoothing lag, residuals), `pilot3.py` (pilot 1
with widened lists, more worlds, seeds 4–5). Pilot processor time about **35 minutes** in all (one thread, via
small.sh): 428 s pilot 1, 1,376 s pilot 2 (two of its parts, `starts` and `dims`, were stopped by the 590 s slot
limit: `starts` had printed all ten rows but not written its results file, `dims` had printed 6 of its 24 rows;
the printed rows are used below and marked), 294 s pilot 3. Peak
memory under 150 MB.

---

## 1. The reader's question, and the answer in plain words

**Question (biology first).** An array in motor cortex records 30 neurons; each one's activity in a 20 ms bin is
noisy, yet the neurons rise and fall together as if a few hidden numbers drove them all, and those hidden numbers
move smoothly, even turning in a regular cycle during a rhythmic movement. Two people want those hidden numbers. A
device engineer needs them **now**, bin by bin, to drive a cursor or time a stimulus; an analyst wants the best
estimate **afterwards**, using the whole recording. Both have to decide, every bin, **how much to trust the new
readings against what the recent past predicts**, and both need the rules of the hidden motion, which nobody gave
them and which have to be fitted from the recording itself. **When does a model of the hidden motion beat simply
smoothing the readings, what does looking at later readings buy, and how much of a fitted model can be
believed?**

**Answer in plain words (pilot numbers [ours, pilots 1 to 3, seeds 1–5]; the finals replace them).**

1. **The Kalman filter is a running, weighted average whose weights are computed, not chosen.** Each bin it
   predicts the hidden state from the last estimate and the hidden motion's rule, then corrects the prediction by
   a share of the surprise in the new readings. The share (the **gain**) is large when the readings are sharp and
   the motion is unpredictable, small when the readings are blurred, and zero in a bin with no reading. For one
   hidden number that drifts with no rule and one reading, the filter settles into **exactly** an exponential
   smoother, so the hand rule "smooth with a tuned weight" is the filter's simplest case (derivation 6.3).
2. **What the model adds over a tuned smoother is two things, and the page measures each.** *Pooling*: one hidden
   state read by 30 neurons lets every neuron borrow the others' evidence. *Dynamics*: a hidden state that moves by
   a rule (here, turns) can be predicted between readings. In a world where the hidden state turns once every 10
   bins, the fitted model's estimate of the noise-free activity left **0.049 to 0.075** of the signal's variance
   as error (1,000 training bins, noise SD 2), pooling alone (principal axes of the training stretch, then a
   tuned smoother on them) **0.094 to 0.164**, and a smoother on each neuron alone **0.99 to 1.00** (it cannot
   follow a turn that fast; its best weight, 0.02 to 0.03, leaves it close to the training mean). Where the hidden state only drifts slowly
   (no turn), **pooling alone was level with the fitted model** (over five pilot worlds 0.047 to 0.075 against
   0.045 to 0.072, the model ahead by 0.001 to 0.003 in each): the dynamics bought nothing there.
3. **A plain regression on a window of past readings catches up with the model when training is long.** Predicting
   the next bin's readings, the window regression (ridge, window and strength tuned on the last quarter of the
   training stretch; the "fixed linear filter" of the first neural Kalman decoders) was 0.006 to 0.018 behind
   the fitted model's share at 1,000 and 3,000 training bins in every noise-SD-2 world (0.006 to 0.009 at 3,000),
   and 0.017 to 0.042 behind it at 300 bins in the turning worlds. A Kalman filter in its settled state *is* a fixed linear filter of past readings
   (derivation 6.4); the model's advantage is that it needs about 120 numbers against thousands (127, of which 123 are
   identifiable, against 900 per bin of window plus 30: 3,630 at a window of 4) and so less training, plus what a window cannot do: gaps, a stated uncertainty, a check of
   its own calibration.
4. **Looking ahead helps, and a short look gets nearly all of it.** With the true model, the full smoother (which
   uses every later reading) cut the error of the present estimate by **28 to 44 %** against the filter (noise SD
   2 and 4, all worlds) [ours, pilot 2]. Waiting **5 bins** before committing got **97 to 100 %** of that cut at
   noise SD 2 and **82 to 97 %** at noise SD 4 (8 bins: 93 to 99 %); at 20 ms bins that is 100 ms of latency. A device cannot use the
   full smoother; an analysis that reports smoothed states has used readings the brain had not yet produced.
5. **System identification recovers what the readings can carry and nothing else.** Ten fits from random starts on
   one recording reached the same likelihood (spread 1.5 × 10⁻⁷ nats per bin) with visibly different step matrices (first
   rows (0.77, −0.56), (0.74, 0.75), (0.56, −0.62); entries differ by up to 1.49), yet the same eigenvalues:
   modulus 0.9705 and angle 0.6288 rad per bin in every start [ours, pilot 2, ten starts printed; the part's
   results file was not written before the slot limit], against the truth 0.97 and 0.6283. The hidden coordinates are a choice; the speed of the turn and its fading are facts about the
   data (derivation 6.6).
6. **What no reading reaches cannot be estimated.** When every neuron reads only the first hidden component, the
   filter still recovers the second to within 0.14 to 0.16 of its variance if the state turns once in 10 bins
   (the turn carries it into the readings), 0.34 to 0.46 at one turn in 40 bins, and **not at all (1.02 to 1.08)
   with no turn** [ours, pilot 2]. That is observability, tested by the rank of [𝐂; 𝐂𝐀] (derivation 6.7).
7. **A model checks itself through its surprises, and one check is not enough.** With the right model the average
   normalised surprise on held-out bins sat at the number of readings (29.7 to 30.3 for 30 neurons); a drift in a
   third of the neurons raised it to 40.2 to 40.6. But a model with too few hidden components also sat near 30
   (28.5 to 32.5), because fitting tunes the noise to match; what exposed it was the **surprises' correlation from
   one bin to the next** (0.09 to 0.17 against 0.003 to 0.009 for the right model) [ours, pilot 2].

**What the engineer does differently after reading:** choose between a smoother and a model by what the hidden
state does between readings (drift: pool and smooth; a rule: model it), fit on early stretches and score on later
ones, choose the lag a task can afford instead of filter-or-smoother, report eigenvalues and predictions instead of
entries of a fitted matrix, test observability before promising to estimate a component, and run both surprise
checks (size and whiteness) on new data before trusting a fitted model on it.

**Simple rivals, named unsoftened wherever the page concludes:** **the last reading** (no model at all; the
no-model rival in N1's sense), **the training mean** (the floor every share is measured against), **the smoother
on each neuron** (the hand rule: one tuned weight), **pooling then smoothing** (principal axes, then a tuned
smoother; the plain middle that wins or draws when the hidden state only drifts), **the window regression** (the
fitted rival: a linear filter of the last bins of all neurons, tuned; level with the model given enough training),
**a per-neuron autoregression of order 2** (dynamics without pooling), **the two-step fit** (principal axes, then a
regression of each factor on the last, run through the same filter: the plain middle of system identification).
**The true model** is a limit, never ranked.

---

## 2. The world: the punchbag behind the frosted window

Entered under "Worlds taken" in neuro-terms.md at this hand-back (proposal). Across the street from a café is a
boxing gym; a heavy punchbag hangs from a chain just inside its window. The window is frosted except for a few clear
stripes, and a pillar stands in front of part of it. From your table you glimpse how far the bag has swung out across
the window, blurred where the frosting starts; when the bag is behind the pillar you see nothing. The bag has two
hidden numbers: **how far out it is** (its angle across the window) and **how fast it is going** (its speed). You never
see the speed. Each tick (a quarter of a second [choice]) the two numbers turn into each other (out becomes fast,
fast becomes out the other way) and the swing loses a little height to friction; boxers hit it now and then, by
amounts nobody announces (the **pushes**). Your friend at the next table, through a more frosted part of the window,
glimpses it too but more blurred.

What the world carries, one idea each:
- **predict, then correct**: between glimpses you know roughly where the bag will be; a glimpse moves your guess
  by a share of how surprised you are;
- **the share**: a sharp glimpse moves you more than a blurred one; your view counts more than your friend's
  (precision);
- **gaps**: behind the pillar you go on predicting and grow less sure;
- **the hidden speed**: never seen, but recovered because the bag swings (out now means fast soon);
- **hindsight**: the gym's own camera footage, watched that evening, places the bag at 3 o'clock better than you
  could at 3 o'clock, because it also shows the second after (the smoother). N8's shop camera keeps stills of a clock
  and is about sampling; here the later look is about using later evidence; one sentence says so if both appear;
- **learning the bag**: from yesterday's glimpses you can learn how long a swing takes and how fast it fades, and
  check the rule on today's;
- **what the glimpses cannot tell**: you do not know how far inside the window the bag hangs, so you measure "out"
  in stripe widths. A big swing far back and a small swing near the glass give the same glimpses: the size is not
  in the data, the period and the fading are (identifiability). The bag's swing towards and away from you, along
  your line of sight, never shows at all (an unobservable part);
- **the gym re-frosts the window**: the stripes change and your glimpses mean something else; your surprises grow
  (drift, found by the residual check).

Where it stops: a real bag on a chain is a pendulum (nonlinear at large angles; a turn-and-shrink rule is its
small-angle linear version, said once), and blows are not Gaussian. All numbers invented. Checked against "Worlds
taken" (all entries through row 27's proposal) and the repository: no gym, punchbag, boxer or frosted window
anywhere ("blinds" appear in the digital-images lesson as an aliasing pattern: the word is not used here). A swing in
a park was the first choice and was dropped before hand-back: row 24 proposes a school playground. **Closest
neighbour: N7's car over the speed bumps**, also a damped oscillation. The car's bounce is the *response to one
bump*, watched in full (an impulse response); the bag is *hidden*, glimpsed, and the question is how to estimate it.
N7's ringing maps onto a band-pass filter; the bag's turn maps onto the step matrix of a hidden state. The page says
this in one sentence. (Open question 2.)

The tissue parallel, said once near the top: the bag = the population's hidden state (2 components), a tick = a 20 ms
bin [choice], a glimpse = one neuron's reading (in tissue every neuron reads a *mixture* of both components, not only
the angle), blur = each neuron's own noise, blows = unmodelled input to the circuit, the window re-frosted = an
electrode drifting. **Nothing here is a measurement of a real punchbag or a real neuron.**

---

## 3. The story, section by section (bridge and need)

**Opening.** The question of section 1 with the array and the two users (device now, analyst afterwards), the short
answer with its numbers and rivals, the route ("first pass: 1–5, 7, 9 and the answer; 6, 8, 10 widen"), the
markers [source] / [choice] / [ours], "no recording is used; every trace is a simulation".

**1. Hidden state and readings.** *Need:* the reader has seen population activity (N18), low-dimensional clouds
(N21) and hidden states as causes (N20), but always one bin at a time or as a static picture; here the hidden thing
*moves*, and an estimate at one bin should use the bins before it. Draw the tissue (D1) and the punchbag (D2). Define
the hidden state χ_t (vector of N_χ numbers), the readings 𝐲_t (N numbers), the bin Δt. *Bridge:* to use the
past we need a rule for how χ moves and how 𝐲 depends on it.

**2. The model: one rule for the motion, one for the readings.** The chain (D3): χ_t = 𝐀χ_{t−1} + 𝐰_t, 𝐰 ~ N(0, 𝐐);
𝐲_t = 𝐂χ_t + 𝐝 + 𝐯_t, 𝐯 ~ N(0, 𝐑), 𝐑 diagonal. Each symbol walked through on the punchbag and on the tissue. 𝐀
drawn as a turn and a shrink in the state plane (D4); 𝐂 drawn as wiring from two hidden components to 30 neurons
(D5). Same chain as the HMM lesson's, with a continuous state and Gaussian noise in place of a table of transitions:
link, one paragraph, no re-teaching. *Bridge:* given the model, how do we get χ_t from 𝐲_1…𝐲_t?

**3. One step of the filter: predict, then correct.** *Need:* the reader knows (Bayesian lesson, section 7) how to
combine a prior and a reading by precision. Scalar first (D7): predicted spread, reading spread, the weight
𝐊 = 𝐏⁻/(𝐏⁻ + σ_v²) (1 × 1 bold quantities, σ_v² the reading variance). Then the vector step in the state plane (D6): belief ellipse moved by 𝐀 and grown by 𝐐; reading
band (angle only); corrected ellipse. The five equations (Särkkä's Theorem 4.2 in this page's letters), derived by
Gaussian conditioning (6.1–6.2), traced with numbers on the punchbag with two readers (you, your friend; worked
program). The loop as an algorithm (D8). Code: `lds.py` from scratch (numpy) only; no library is installed or run (review, required 6). pykalman and
statsmodels' state-space module are named only in Further learning as "not run here".

**4. When to trust a new reading.** The catalogue's question. The gain over time with a gap (D9); the settled gain;
Lab 1 (push size and blur; gain, band and trace respond). The exponential smoother as the filter's simplest case
(D10, derivation 6.3): this names the hand rule and tells the reader exactly what the model adds (pooling,
dynamics, gaps, uncertainty). *Bridge:* is that addition worth anything on neural data?

**5. Does the model beat the plain rivals?** The main experiment (section 5A). Rivals drawn as pipelines with what
each sees (D11); the train/held-out layout (D12). Result figure and table: the turning world, the slow world,
training length, noise. Honest statement: pooling is most of the gain; dynamics add where the state turns faster
than the noise lets a smoother average; the window regression is level once training is long. *Bridge:* everything
so far uses only the past; an analyst has the future too.

**6. Using later readings: the smoother and the lag.** Forward then backward passes on the chain (D13); RTS
equations (Särkkä's Theorem 8.2); fixed lag as a sliding window; Lab 2 (lag in bins; error and latency readouts);
the lag curve (5B). The misconception sentence. *Bridge:* both filter and smoother assumed 𝐀, 𝐂, 𝐐, 𝐑 known.

**7. Fitting the unknowns: system identification.** Two cases, drawn (D20): the hidden state measured during
training (hand position in Wu et al.'s decoder: 𝐀 and 𝐂 are plain regressions, said with the source) and the
hidden state never measured (here). The two-step fit (D15) as the plain middle; EM (D14: the smoother as E-step,
regressions as M-step; Särkkä's Theorem 12.5, Ghahramani & Hinton 1996); link the GMM & EM lesson for EM itself.
Contiguous training and held-out stretches. Choosing N_χ by held-out likelihood (5D). *Bridge:* the fit returned
numbers; which of them mean anything?

**8. What the fit can and cannot tell: identifiability and observability.** The transform 𝐓 (D16; derivation 6.6);
Lab 3 (turn and stretch the hidden coordinates; readings and eigenvalues stay fixed). Ten starts (5C). Eigenvalues
as period and fading (link Eigenvalues & Eigenvectors, ODE & Linear Systems). Observability (D17; derivation 6.7;
5E). The misconception "a smooth latent trajectory is not a uniquely identified mechanism": an LDS fitted to any
smooth data gives smooth latents (one sentence, linked forward to row 25 for the mechanism question). *Bridge:* the
fit can be right in what it claims and still wrong for new data.

**9. Checking the model on new data: surprises.** The surprise sequence and its normalised size (D19; derivation
6.5); drift (the window re-frosted); too few components; wrong dynamics (5F). The rule: size and whiteness, both,
held-out. *Bridge to the answer.*

**10. Deeper: where the linear-Gaussian model stops.** Spike counts are not Gaussian (one paragraph + one figure on
pilot data at low rates: the square-root transform and the point-process filters named, Smith & Brown 2003 *not read
by us*, Macke et al. 2011's abstract as read); nonlinear dynamics (extended and unscented filters, Särkkä chapters 5
and 9 named); time-varying parameters (adaptive refitting, forward to the closed-loop rows).

**The answer**, closing table (every rival, both scores, each world, with "settled / not settled"), what the
engineer does differently, Run it yourself, Practice, Further learning, Technical references, Readiness and next
study.

---

## 4. Table of overlaps

| idea | taught where | here |
|---|---|---|
| spike counts per bin, rates | N18 *Spike Trains* | reminded, linked |
| population matrix, principal axes, choosing a count by held-out data | N21 *Dimensionality Reduction*; *PCA* | used as the pooling rival and the two-step fit; linked, not re-taught |
| hidden states as causes, correlates | N20 *Internally Generated States* | reminded (hidden state defined by its model); linked |
| decoding a stimulus from many noisy neurons | N19 *Population Coding* | contrasted: N19 reads one window, here the past is used; linked |
| impulse response, linear filter, causal against forward-backward | N7 *Signals and Systems* | reminded: the settled filter is a causal linear filter; the smoother is a non-causal one (N7's section 6), linked |
| precision-weighted combination of prior and reading | *Bayesian Inference & Conjugate Priors* §7 | reminded in one line; the filter's update is that combination repeated |
| filtering and smoothing for a discrete state, forward-backward | *Hidden Markov Models* | linked as the discrete version; same words "filtered" and "smoothed" |
| EM in general | *Gaussian Mixture Models & EM* | linked; here only its use with the smoother |
| eigenvalues, discrete-time stability, rotation | *Eigenvalues & Eigenvectors*, *ODE & Linear Systems* | reminded: modulus = fading per bin, angle = turn per bin |
| forecasting baselines, time-ordered splits | *Time-Series Validation & Forecasting Baselines* | reminded (last value, training mean, contiguous splits); linked |
| Kalman filter, RTS smoother, EM for an LDS, identifiability, observability, surprise checks | — | **new here** |
| fixed points, rotations as findings, switching and recurrent models, static vs dynamical on held-out data | row 25 | left, linked forward |
| velocity Kalman decoder, closed-loop recalibration | decoding rows | left, linked forward |

---

## 5. Experiment plans (fixed before the finals)

**The neural world** (all [choice]): N = 30 neurons, N_χ = 2 hidden components; 𝐀 = 0.97 × (turn by 2π/period),
period 10, 20 or 40 bins, or **no turn** (𝐀 = 0.99 × identity, "the slow world"); 𝐐 = (1 − 0.97²)𝐈 (0.99² in the slow world) so each hidden
component has variance 1; 𝐂 entries N(0, 1); offsets 𝐝 N(0, 0.5²); reading noise SD 2 (and 4) for every neuron;
Gaussian readings. Δt = 20 ms is a [choice] for reading the bins as time. Each world is one long run: the first
300, 1,000 or 3,000 bins train, the next 2,000 bins score (contiguous). Final worlds are fresh seeds **2301 to
2308** (100 × row + run, the batch rule); pilot seeds 1–5 and 11, 100–109, 500–503 are never reused.

**Two scores, never mixed.**
- **U (next bin)**: mean squared error of predicting every neuron's next reading from all readings before it,
  divided by the error of always predicting the training mean ("of the training mean's error, against the next
  reading"; N21's U, same construction). Available to the engineer. Its floor is the reading noise plus the
  unpredictable push: the true model reaches 0.61 to 0.79 here, so differences look small; the limit is printed
  beside every row so the reader sees how much room there was.
- **The present-estimate error**: mean squared error of the arm's estimate of the noise-free activity 𝐂χ_t + 𝐝 at
  bin t (using readings up to t), divided by the variance of 𝐂χ_t. Simulation only (it reads the truth); a check,
  printed as such. Arms that make no estimate of the present (the window regression, the autoregression) have none.
- **Co-smoothing (engineer-available form of the second score)**: 10 neurons held out on the scored stretch; each
  arm predicts their readings at bin t from the other 20 up to t (fitted model: filter on 20, read out 10; pooling
  then smoothing: axes and readout fitted on training; window regression: ridge from the 20's last bins including t
  to the 10). The NLB's name, said once. Added after the pilots (not piloted yet): run once on pilot seeds as a
  program check before the finals (round 23 rule), no tuning on it.

### Experiment A — does the model beat the plain rivals? (main)
Arms, each with the same training stretch and the same tuning freedom on its last quarter (every list printed with
its scores before the finals; widened for all if a best value sits at an end, rule of rounds M5/M8/M11):
1. training mean (reference); 2. last reading; 3. smoother on each neuron (one weight for all neurons, list 0.005
to 1); 4. pooling then smoothing (2 principal axes of the training stretch, a tuned smoother on the axis values,
same list); 5. autoregression of order 2 on each neuron; 6. window regression (window 1, 2, 4, 8, 16, 32, 64 bins;
ridge 10⁰ to 10⁶; the pilot hit 32 at noise SD 4: widened to 64); 7. the two-step fit through the filter;
8. the fitted model (EM from the two-step fit, 150 iterations or a relative change below 10⁻⁷); 9. the true model
(limit). The fitted model's N_χ is 2 in Experiment A (told the count); Experiment D shows choosing it, and A is
repeated once at N_χ chosen by held-out likelihood on the training stretch's last quarter (so the fitted model is
not told more than the rivals: rivals 3–6 are told nothing about 2 except rival 4, which gets 2 axes too).
Settings: period ∈ {10, 20, 40, none} × training ∈ {300, 1,000, 3,000} at noise SD 2; period ∈ {10, none} ×
training 1,000 at noise SD 4. 8 worlds each. Runs: 112.

Success lines (numbers fixed now; differences paired by world, 95 % t interval over 8 worlds):
- **A1** (dynamics pay when the state turns fast): period 10, 1,000 bins, noise 2: the fitted model's
  present-estimate error is below pooling-then-smoothing's in 8 of 8 worlds and the median ratio is ≤ 0.70
  (pilot: 0.44 to 0.52 over five worlds).
- **A2** (pooling is enough when it only drifts): no turn, 1,000 and 3,000 bins: the paired difference
  (fitted − pooling) in present-estimate error has an interval inside ±0.010 (pilot: the model ahead by 0.001 to 0.003 in all eight 1,000- and 3,000-bin
  worlds; at 300 bins pooling was ahead in 2 of 5). Reported
  "level" only if so; otherwise the sign and "not settled".
- **A3** (the window regression catches up): at 3,000 bins in every turning world, the median U difference
  (window − fitted) is ≤ 0.012 (pilot at 3,000: 0.006 to 0.009; at 1,000: 0.009 to 0.018); at 300 bins,
  period 10, it is ≥ 0.015 (pilot 0.024 to 0.042).
- **A4** (a per-neuron smoother is not a substitute where the state turns): period 10, its present-estimate error
  ≥ 0.9 (pilot 0.98 to 1.02).
What could come out otherwise: EM may stall below the two-step fit at 300 bins (pilot: EM ahead of the two-step fit
in all 47 pilot cases on the present-estimate error, by 0.014 to 0.42); the window regression may beat
the model at 3,000 bins (then A3 is printed as "ahead", and the page says the model's lead was only a data
advantage); at noise SD 4 and 300 bins in the slow world the smoother on each neuron was **ahead** of the fitted
model in one pilot world (0.485 against 0.410 the other way in the second): printed as it comes, with both.

### Experiment B — what later readings buy (smoother and lag)
True model (a limit for the lesson's question, which is about information, not fitting) and fitted model at
1,000 bins, every world of A at 1,000 bins, lags 0, 1, 2, 3, 5, 8, 12, 20 bins and the full smoother.
- **B1**: at period 10, noise 2, the full smoother cuts the present-estimate error by ≥ 25 % against the filter
  in 8 of 8 worlds (pilot 28 to 35 %).
- **B2**: a lag of 5 bins gets ≥ 90 % of the full smoother's cut at noise 2 in every world (pilot 97 to 100 %);
  the lag needed for 90 % at noise 4 is printed per world (pilot: 5 bins got 82 to 97 %, 8 bins 93 to 99 %).
Otherwise: the fitted model's cut may differ from the true model's; both printed.

### Experiment C — identifiability by repeated starts
Per final world (period 10, 1,000 bins): EM from 10 random starts (step matrix entries N(0, 0.5²), readout N(0, 1)),
up to 300 iterations. Report: training log-likelihood per bin, U, entries of 𝐀, eigenvalue modulus and angle, and
𝐓⁻¹𝐀𝐓 after aligning 𝐂 to the truth by least squares (simulation only).
- **C1**: across starts within a world, log-likelihood per bin spread < 0.001 nats, eigenvalue modulus spread
  < 0.002, angle spread < 0.002 rad, while the largest entry difference of 𝐀 is > 0.1 (pilot, 10 starts, one world:
  1.5 × 10⁻⁷ nats per bin, 8 × 10⁻⁷, 2.7 × 10⁻⁶ rad; entries differ by up to 1.49).
- A start that ends on a lower likelihood is printed with its count (none in 10 pilot starts).

### Experiment D — how many hidden components (choosing N_χ)
A third hidden component (slow, 0.995 per bin) read with strength ε ∈ {1, 0.3, 0.1} beside the turning pair.
EM at N_χ = 1, 2, 3, 4 on 2,000 bins, held-out one-step log-likelihood per bin on the next 2,000.
- **D1**: at ε = 1 the held-out likelihood is highest at 3 in ≥ 7 of 8 worlds (pilot 1 of 1: −64.35 at 3, −64.36
  at 4, −69.67 at 2).
- At ε = 0.3 and 0.1 the chosen count and the third eigenvalue's error are printed: a weakly read component is
  the honest case where the data cannot decide. No success line; reported as found.
Cost note: N_χ = 4 at 2,000 bins was slow in the pilot (the part stopped at the slot limit); the finals use the
faster update (section 5H).

### Experiment E — observability
True model; every neuron reads only the first component (second column of 𝐂 set to 0); periods 10, 40, none;
8 worlds. Filtered and smoothed error of the *second* component ÷ its variance.
- **E1**: period 10 ≤ 0.25 (pilot 0.14 to 0.16) and no turn ≥ 0.95 (pilot 1.02 to 1.08) in every world.

### Experiment F — residual checks
Fit on bins 1–2,000 (period 10); score bins 2,001–3,000 clean, and bins 3,001–4,000 either clean or drifted (a
third of the neurons: half their loading, offset +2, the window re-frosted). Models: the fitted model; too few hidden
components (N_χ = 1); **no turn**, now fitted properly by EM with 𝐀 constrained to a multiple of the identity
(the pilot forced 𝐀 after fitting and kept 𝐐: a crude mismatch; replaced). Readings: mean normalised surprise
(expected 30), lag-one correlation of each neuron's surprise (averaged), and the rival **raw squared prediction
error** with a threshold set on the training stretch.
- **F1**: drift raises the mean normalised surprise by ≥ 5 above 30 in every world (pilot +10.2 to +10.6).
- **F2**: the right model's lag-one surprise correlation < 0.02 and both wrong models' > 0.05 in every world
  (pilot 0.003–0.009 against 0.09–0.21).
- Reported, no line: the wrong models' mean normalised surprise on held-out data (pilot 28.5 to 37.9); detection
  delay of a window-of-50 rule on normalised surprise against the same rule on raw squared error.

### Section 10 demonstration — Poisson counts (not a contest)
The period-10 world with counts drawn from Poisson at rate exp(𝐂χ + log 2), Δt fixed; the Gaussian filter on raw
counts and on square-root counts; surprise histogram and normalised-surprise mean. Printed as a demonstration of a
model mismatch, nothing ranked.

### 5G. Budget
Finals estimate from the pilot timings with the faster update: A ≈ 112 runs × 15 s = 28 min; B ≈ 3 min; C ≈ 8 ×
10 × 20 s = 27 min (cut: C on 4 of the 8 worlds if the timing of one world exceeds 3 minutes); D ≈ 8 × 3 × 4 fits
≈ 20 min; E < 1 min; F ≈ 8 min. **Total about 85 processor minutes; asking for 90, stop and ask at 72.** Cut order
written now if the first timed world projects past 90: D at ε = 1 and 0.1 only; C on 4 worlds; noise-4 rows of A on
4 worlds. Every call under 590 s slot time, one world per call, results saved per world.

### 5H. Program notes
- The update uses the Woodbury form (𝐑 diagonal): an N_χ × N_χ inverse per bin instead of an N × N Cholesky; tested
  equal to the plain form to 10⁻⁹ on a pilot world before the finals.
- All arms read the same simulated arrays (one saved file per world, all settings in the file name).
- Ties broken by the first value in the list; the rule is printed.
- One results JSON for the whole page (site file limit).

---

## 6. Derivations (with conditions)

**6.1 Gaussian conditioning (the update).** If (χ, 𝐲) are jointly Gaussian with χ ~ N(χ̂⁻, 𝐏⁻) and
𝐲 = 𝐂χ + 𝐝 + 𝐯, 𝐯 ~ N(0, 𝐑) independent of χ, then χ | 𝐲 is Gaussian with mean χ̂⁻ + 𝐊(𝐲 − 𝐂χ̂⁻ − 𝐝) and covariance
𝐏⁻ − 𝐊𝐒𝐊ᵀ, where 𝐒 = 𝐂𝐏⁻𝐂ᵀ + 𝐑 and 𝐊 = 𝐏⁻𝐂ᵀ𝐒⁻¹. Conditions: linear readout, Gaussian and independent noise.
Särkkä 2013, Theorem 4.2 [source, read].

**6.2 The prediction.** χ_t = 𝐀χ_{t−1} + 𝐰_t with 𝐰 independent of the past: mean 𝐀χ̂, covariance 𝐀𝐏𝐀ᵀ + 𝐐. Scalar
case on the page (bold 1 × 1): 𝐊 = 𝐏⁻/(𝐏⁻ + σ_v²), 𝐏 = (1 − 𝐊)𝐏⁻ = (1/𝐏⁻ + 1/σ_v²)⁻¹ (precisions add: the Bayesian lesson's §7).

**6.3 The exponential smoother is the settled filter for the local-level model (exact only there).** One hidden
number on a random walk (𝐀 = 1), one reading with white noise (𝐂 = 1), 𝐐 = σ_w², 𝐑 = σ_v². Settled predicted
variance 𝐏⁻ solves 𝐏⁻ = 𝐏⁻σ_v²/(𝐏⁻ + σ_v²) + σ_w², i.e. 𝐏⁻² − σ_w²𝐏⁻ − σ_w²σ_v² = 0,
𝐏⁻ = (σ_w² + √(σ_w⁴ + 4σ_w²σ_v²))/2; gain 𝐊 = 𝐏⁻/(𝐏⁻ + σ_v²); the update χ̂_t = (1 − 𝐊)χ̂_{t−1} + 𝐊y_t is an
exponential smoother with weight 𝐊, a function of σ_w²/σ_v² alone. Conditions: random walk, one reading, settled.
In the slow world (𝐀 = 0.99𝐈, 30 readers) a per-neuron smoother is close to but not exactly the filter; the page
names the local-level model wherever it calls the hand rule the filter's simplest case. [ours, derived; the classical equivalence of exponential smoothing and the
local-level model is known in time-series texts (Muth 1960 is the usual citation, not read by us).]

**6.4 The settled filter is a fixed linear filter of past readings.** With constant gain 𝐊∞, χ̂_t = (𝐈 − 𝐊∞𝐂)𝐀χ̂_{t−1}
+ 𝐊∞(𝐲_t − 𝐝): unrolled, χ̂_t = Σ_j [(𝐈 − 𝐊∞𝐂)𝐀]^j 𝐊∞(𝐲_{t−j} − 𝐝), weights that shrink geometrically when the
closed-loop matrix's eigenvalues are inside the unit circle. A window regression with enough bins and data can
represent it; it has N × N × window weights plus N intercepts (3,630 at a window of 4; 900 more per added bin; the finals
print the window actually chosen) where the model has 𝐀 4 + 𝐐 3 (symmetric) + 𝐂 60 + 𝐝 30 + 𝐑 30 = 127, of which 4
are fixed only up to the transform 𝐓, leaving 123 identifiable. The page says "about 120 numbers against thousands". [ours, derived.]

**6.5 The surprise check.** If the model is right, the surprises 𝐞_t = 𝐲_t − 𝐂χ̂_{t|t−1} − 𝐝 are independent across
bins with covariance 𝐒_t, so 𝐞_tᵀ𝐒_t⁻¹𝐞_t has a χ² distribution with N degrees of freedom: mean N, SD √(2N) (7.7 for
N = 30); its average over W bins has SD √(2N/W). Independence across bins means each neuron's surprise has zero
lag-one correlation (SD about 1/√(bins)). Conditions: true model (parameters known); with fitted parameters on the
training stretch the size is pulled towards N by the fit itself (pilot: 29.7–30.0), which is why held-out bins and
the whiteness check are both needed. [ours, derived; this is the standard innovation test of the tracking
literature, whose texts were not read by us.]

**6.6 Identifiability: the transform.** For any invertible 𝐓, χ' = 𝐓χ gives χ'_t = 𝐓𝐀𝐓⁻¹χ'_{t−1} + 𝐓𝐰_t and
𝐲_t = 𝐂𝐓⁻¹χ'_t + 𝐝 + 𝐯_t: the parameters (𝐓𝐀𝐓⁻¹, 𝐓𝐐𝐓ᵀ, 𝐂𝐓⁻¹, 𝐝, 𝐑) give exactly the same distribution of readings. What
survives every 𝐓: the eigenvalues of 𝐀 (similar matrices), the readings' predicted mean and covariance at every lag
(𝐂𝐀^j𝚺_∞𝐂ᵀ, + 𝐑 at lag 0, where 𝚺_∞ is the hidden state's own spread, the solution of 𝚺 = 𝐀𝚺𝐀ᵀ + 𝐐; 𝐏 stays
the filter's uncertainty only), the likelihood. Fixing 𝐐 = 𝐈 removes the stretches but not the rotations (any orthogonal 𝐓 keeps 𝐐 = 𝐈).
Conditions: Gaussian noise, no measured input. [ours, derived; Ghahramani & Hinton 1996 relate the LDS to factor
analysis, whose rotation freedom is the same fact; their text read, the sentence about rotations not found there.]
Eigenvalues as the reader's facts (no symbol: row 24 uses μ): modulus = fading per bin (0.97 → half-life
ln 2/−ln 0.97 = 22.8 bins); angle = turn per bin (2π/10 rad → a period of 10 bins = 200 ms at Δt = 20 ms [choice]).

**6.7 Observability.** χ_t can be recovered from noiseless readings over N_χ bins iff the stacked matrix
[𝐂; 𝐂𝐀; …; 𝐂𝐀^{N_χ−1}] has rank N_χ. For 𝐂 = column of readers of the first component only and 𝐀 = shrink-and-turn:
[𝐂; 𝐂𝐀] has rank 2 whenever the turn angle is not a multiple of π; for 𝐀 = shrink × identity, rank 1. With noise
the error of the hidden component depends on how fast the turn carries it into the readings (pilot: 0.15 at period
10, 0.34–0.46 at 40). [ours, derived.]

**6.8 EM for the LDS.** E-step: the RTS smoother gives E[χ_t], E[χ_tχ_tᵀ], E[χ_tχ_{t−1}ᵀ]. M-step: 𝐂, 𝐝 by regressing
𝐲 on E[χ] with the covariance correction; 𝐑 the residual variance with that correction; 𝐀 = (Σ E[χ_tχ_{t−1}ᵀ])
(Σ E[χ_{t−1}χ_{t−1}ᵀ])⁻¹; 𝐐 the residual covariance. Särkkä 2013 Theorem 12.5 and Algorithm 12.5 [source, read];
Ghahramani & Hinton 1996 [source, read]. The likelihood never falls (pilot: every run monotone, checked in the
final program as a test).

---

## 7. Drawings (draw everything; the thing itself before its results)

Every object and process the page names, with its drawing (static SVG unless marked lab). Module style: neutral
charcoal and amber, no green. Colour meanings fixed for the page: **amber = the hidden state and anything estimated
of it**; **light grey = readings**; **dashed outline = predicted, solid = corrected**; the two hidden components
keep one hue each (amber light / amber dark) wherever they appear; uncertainty as a translucent band or ellipse.

| # | object or process | drawing (what it must show) | place |
|---|---|---|---|
| D1 | the tissue setting | electrode array in cortex (schematic, not to scale), 30 neurons, a bin of counts per neuron; two hidden numbers drawn as a dial pair feeding every neuron through thin lines; label "hidden state χ_t (2 numbers)", "readings 𝐲_t (30 numbers per 20 ms bin)" | §1 |
| D2 | the world | punchbag on its chain seen through the gym window, frosted with clear stripes and a pillar, café tables with two readers (sharp view / frosted view); labels: angle (seen through gaps, blurred), speed (never seen), pushes, gap, thick patch, sideways sway (along the line of sight, never seen) | §1 |
| D3 | the state-space chain | hidden row χ_{t−1} → χ_t → χ_{t+1} (arrows labelled 𝐀, pushes 𝐰 entering), readings row 𝐲 below (arrows 𝐂, noise 𝐯 entering), hidden shaded, observed outlined; a small inset of the HMM's chain with discrete states for the comparison | §2 |
| D4 | one step of 𝐀 | the state plane (angle, speed): a point, its image after one bin (turned by 36°, shrunk ×0.97), the spiral of ten steps; beside it the slow world (shrink only, no turn) | §2 |
| D5 | the readout 𝐂 and noise | two hidden components on the left, 30 neurons on the right, lines whose thickness is |weight| and style its sign (solid +, dashed −), each neuron with its offset 𝐝 and a blur symbol for its noise SD; the equation in the same names below | §2 |
| D6 | predict–correct in the state plane | belief ellipse at t−1 → moved by 𝐀 (dashed) → grown by 𝐐 → reading band (angle only, a vertical strip whose width is the reading's spread) → corrected ellipse (solid), with the surprise as an arrow and the gain as the share of it taken | §3 |
| D7 | precision weighting, scalar | prior bell, reading bell, product bell on one axis, with spreads and the weight K labelled; numbers from the punchbag example | §3 |
| D8 | the filter's loop (algorithm state) | a cycle: stored (χ̂, 𝐏) → predict → compare with the reading (surprise 𝐞, its spread 𝐒) → gain 𝐊 → update → stored; what is computed and what is supplied marked | §3 |
| D9 | gain over time with a gap | timeline: readings as ticks, a shaded gap (thick patch, bins 30–40), the band width growing in the gap, the gain dropping to 0 in it and jumping after; settled value marked | §4 |
| D10 | the smoother as a special case | the loop of D8 collapsed: 𝐀 = 1, 𝐂 = 1 → "new = (1 − K)·old + K·reading", with the one tuned weight labelled | §4 |
| D11 | the rivals as pipelines | per neuron smoother (one lane per neuron), pooling then smoothing (30 → 2 axes → smoother → back), window regression (a grid of last bins × neurons → weights → next readings), autoregression, the fitted model (filter); for each, what it sees and what it fits | §5 |
| D12 | the experiment layout | one long run: training stretch (300 / 1,000 / 3,000 bins; last quarter for tuning), scored stretch (2,000 bins), next-bin score and present-estimate score marked, the truth used only by the second | §5 |
| D13 | filter, smoother, fixed lag | the chain with forward arrows (filter), then backward arrows (smoother); a sliding bracket from t to t + lag for the fixed lag; latency in bins and ms | §6 |
| D14 | EM loop | E-step box (smoother over the training stretch → expected hidden path with bands) ↔ M-step box (two regressions: readings on hidden → 𝐂, 𝐝, 𝐑; hidden on previous hidden → 𝐀, 𝐐); likelihood rising per round | §7 |
| D15 | the two-step fit | principal axes of the training readings → factor values → regression of each factor on the previous → 𝐀; residuals → 𝐐, 𝐑 | §7 |
| D16 | identifiability | two state planes with different hidden coordinates (one turned and stretched by 𝐓) producing the same readings strip; eigenvalue readout identical; arrow 𝐓 between them | §8, Lab 3 |
| D17 | observability | wiring: neurons connected only to the angle; arrow inside the state from speed to angle labelled "the turn"; second panel with the turn removed, the speed isolated (no path to any reading) | §8 |
| D18 | choosing the count | (plot, after D14) training and held-out likelihood against N_χ = 1–4 | §7 |
| D19 | the surprise check | a timeline of surprises with its expected spread, the drift moment (window re-frosted) marked, the windowed normalised size against N, and a lag-one scatter (surprise now against surprise one bin before) for the right and wrong models | §9 |
| D20 | two kinds of system identification | left: hidden state measured during training (hand position from a tablet, Wu et al.'s set-up, schematic) → plain regressions; right: never measured → EM | §7 |
| D21 | Poisson mismatch | counts at low rate against the Gaussian band; square-root counts beside | §10 |

Result plots (after the drawings they measure): A's results (present-estimate error and U by arm, per world, every
world a mark), B's lag curve, C's table of starts, D's curve (D18), E's bars, F's table.

## 8. Labs (play at once, few controls)

- **Lab 1 — when to trust a new reading** (§4). The punchbag, one reader, a fixed gap behind the pillar. Controls: push size, blur (2).
  Shows: true path (light), glimpses, filtered estimate with band, gain curve below; readout "settled gain =". Live: computed in the browser (2-state filter, 120 ticks, fixed seed). Boundary:
  true parameters known. Fixture check: at small push and large blur the gain falls below 0.1 and the estimate
  lags; at large push and small blur it nears 1 and the estimate follows the glimpses: both states inspected.
- **Lab 2 — how long to wait** (§6). Neural world, period 10, true model, a 120-bin window of one neuron's reading
  and its noise-free value. Control: lag in bins (0–20, plus "all"). Shows the estimate and band; readouts:
  present-estimate error on the full saved run and the latency in ms. Built from the same run as Experiment B's
  table (checker compares).
- **Lab 3 — same readings, other hidden coordinates** (§8). Controls: turn of the coordinates (angle) and stretch
  (2). The hidden path in the state plane changes, the fitted readout's arrows change, the readings strip and the
  eigenvalue readout do not. Boundary: exact algebra, no fitting.

## 9. Practice (answers not in the body; every hint run once before build)

1. **By hand.** A hidden number drifts with push variance 0.5 per bin, the reading's variance is 2, the first
   predicted variance is 3. Compute the first two gains and corrected variances, then the settled gain and the
   matching smoother weight. (The body uses the punchbag's numbers and q, r symbols only.)
2. **Observability.** Three hidden components with a given 𝐀 (a turning pair and a separate slow one) and a 𝐂 that
   reads only the first: which components can be recovered, by the rank test; what changes if the slow one feeds
   the turning pair.
3. **Stress with drift (the catalogue's practice).** Program: fit on the first 2,000 bins of a supplied world;
   over the next 2,000 the loadings of half the neurons turn slowly; detect it with the two surprise checks,
   report the delay and the false alarms on a clean copy, then compare refitting on a sliding window with
   keeping the old fit. The solution is run once; its numbers are not printed in the body.
4. **Reading a fit.** Two fitted step matrices with different entries are given: compute each one's period and
   fading per bin, and say whether they could come from the same recording.
5. **Choosing the lag.** Three uses (a cursor updated every 20 ms bin, an offline analysis, a stimulus that must
   follow an event within 60 ms with 20 ms bins): choose filter, lag or smoother and the lag in bins, using a lag
   curve that is supplied as numbers at noise SD 3 (not in the body).
Leak search before build: every number and phrase of each setup against the body, captions, labels, program
outputs and lab states (rounds M7, M37).

## 10. Symbols (neuro-terms.md read through round 24; proposed in a block appended there)

Nearly every standard letter of this subject is taken in the module (A amplitude, C capacitance, Q charge, R rate,
K count, P power, H frequency response, F flow, x input, z valence and Φ⁻¹, s, m, e, ν, ρ, λ, k). Proposal: **bold
letters are matrices and vectors of this page only**, and none of the scalar meanings of A, C, Q, R, K, P appears
on it (counts are written in words in §10):

| symbol | meaning |
|---|---|
| **χ_t** | the hidden state, a vector of N_χ numbers (N20's χ names hidden states; same sense). "Most texts write x" said once |
| N_χ | number of hidden components; N the number of neurons (N19's use) |
| **𝐲_t** | the readings in bin t (N7's output y, same sense) |
| **𝐀** | the step matrix (one bin of hidden motion) |
| **𝐂**, **𝐝** | the readout matrix and offsets |
| **𝐐**, **𝐑** | push covariance, reading-noise covariance (𝐑 diagonal) |
| **χ̂_{t|t−1}**, **𝐏_{t|t−1}**; **χ̂_{t|t}**, **𝐏_{t|t}**; **χ̂_{t|T}** | predicted, filtered, smoothed mean and covariance |
| **𝐞_t**, **𝐒_t** | the surprise (innovation, said once) and its covariance |
| **𝐊_t** | the gain (Kalman gain) |
| **𝐓** | an invertible change of hidden coordinates |
| (no symbol) | eigenvalues of 𝐀, in words: modulus = fading per bin, angle = turn per bin (μ is row 24's input mean) |
| U | N21's unexplained share, here "of the training mean's error, against the next reading" |
| Δt | the bin width (20 ms [choice]); dt is not used |
| q, r | push and reading variance in the scalar case only (bare q is N5's: **clash**, fallback σ_w², σ_v²) |
Words: **the surprise**, **the gain**, **the settled gain**, **predicted / filtered / smoothed**, **the lag** (in
bins), **pooling**, **the turn**, **the slow world**, **the two-step fit**, **the window regression**, **the smoother
on each neuron**, **pooling then smoothing**, **the present-estimate error**, **normalised surprise**.
Clashes for the coordinator: bold 𝐀, 𝐂, 𝐐, 𝐑, 𝐊, 𝐏, 𝐒, 𝐓, 𝐝 against the scalar meanings; q and r in the scalar box;
"the smoother" (statistics) beside "smoothing" in N18 and N21 (same family: a kernel smoother is a different
method; both pages say which).
**χ**: round 26 (read after this design was drafted) gives row 26 **χ_ap** and rules "bare χ unused; N20 keeps χ
with subscripts". This page writes **χ_t** always with a time index, in N20's sense (hidden states); if that counts
as bare, the fallback is bold **𝐡_t** ("hidden"), beside N7's scalar h(t). Round 26 also makes bare S row 28's
stimulus and bare C row 26's coherency: this page's 𝐒_t and 𝐂 are bold matrices, which is the same ruling request
as above.

## 11. Prerequisites and links

LessonIntro prerequisites (exact titles): **Signals and Systems for Neuroengineering** (linear filter, causal and
forward-backward), **Bayesian Inference & Conjugate Priors** (§7, combining by precision); helpful:
**Eigenvalues & Eigenvectors**, **Dimensionality Reduction & Manifold Analysis for Neural Data**, **Gaussian Mixture
Models & EM**. Catalogue edit to consider (coordinator): add *Eigenvalues & Eigenvectors* and *Random Variables,
Expectation & Covariance* (covariance matrices) to prerequisiteIds.

Links out: Hidden Markov Models (discrete version), Spike Trains (bins, counts), Neural Population Coding (decoding
one window), Internally Generated States (hidden states), Dimensionality Reduction (axes, held-out choice), PCA,
Time-Series Validation & Forecasting Baselines, ODE & Linear Systems, Maximum Likelihood & MAP Estimation; forward
(planned, linked by id): Firing-Rate Models and Recurrent Network Dynamics, Neural Population Dynamics &
Latent-State Models (starts from the fitted model), Multi-Dimensional Output Prediction & Closed-Loop Decoding,
Closed-Loop Brain-Computer Interfaces, Spectral and Time-Frequency Analysis. Never "next lesson".
Links in (coordinator): systems.jsx already links this id; N21's page links row 25 for latent dynamics and could
add this row; N20's page names latent models.

## 12. Claim ledger (how each source was read)

| claim | source | how read |
|---|---|---|
| filter equations (prediction, update, 𝐒, 𝐊) | Särkkä, *Bayesian Filtering and Smoothing*, CUP 2013, author's online PDF, Theorem 4.2, p. 57 | served PDF, text extracted and read; letters H → 𝐂 on the page, said once |
| RTS smoother equations; "also called the Kalman smoother"; Rauch et al. 1965 as origin | same, §8.2, Theorem 8.2, p. 135–136 | read |
| EM for linear models (M-step formulas, Algorithm 12.5; Shumway & Stoffer 1982 named there) | same, Theorem 12.5, Algorithm 12.5, §12.2.3 | read; Shumway & Stoffer **not read by us** |
| LDS model, EM for its parameters, relation to factor analysis and HMMs | Ghahramani & Hinton 1996, CRG-TR-96-2, Toronto | served PDF, extracted, read (abstract, model, intro) |
| a published neural Kalman decoder: ~40 neurons, primary motor cortex arm area, cursor task, Kalman more accurate than a fixed linear filter (higher correlation, lower MSE); about 3.5 minutes of training suffices; models learned by least squares (state measured in training) | Wu, Black, Gao, Serruya, Shaikhouni, Donoghue, Bienenstock, NIPS 15 (2002), pp. 133–140 | abstract page read; PDF served, text extracted: running text read; **Table 1 values garbled in extraction: not printed unless checked on the page image**; the "70" bin width's unit glyph is lost in extraction (page image check before printing "70 ms") |
| co-smoothing defined as predicting held-out neurons from held-in ones; spike smoothing is "the simplest yet still common approach"; GPFA under spike smoothing on co-smoothing but over it on behaviour decoding (MC_Maze) | Pei et al., Neural Latents Benchmark '21, arXiv 2109.04463 | abstract page read; PDF served, extracted, running text read; table values (0.211, 0.187, 0.219) **not printed before a page-image check** |
| latent dynamical model outperforms coupled GLMs in goodness of fit; point-process observations fit slightly better than Gaussian | Macke, Buesing, Cunningham, Yu, Shenoy, Sahani, NIPS 24 (2011) | abstract page read only |
| canonical teaching: 1-D filter as adding information (inverse variances), gain as "a value partway between", no smoother, no parameter fitting | Neuromatch Academy, *Hidden Dynamics*, Tutorial 3 (Astrocat) | rendered page served no text; notebook markdown read from the course repository (raw GitHub) |
| Kalman 1960, *J. Basic Eng.* 82:35–45 | — | **not read by us**: the permitted copy's address returned 404; cited as Särkkä cites it |
| Roweis & Ghahramani 1999, *Neural Computation* (unifying review; degeneracy of 𝐐) | — | **refused (403), stopped**: nothing attributed |
| Smith & Brown 2003 (point-process state space) | — | not read by us: named only in further reading as such |
| Muth 1960 (exponential smoothing ↔ local level) | — | not read by us; derivation 6.3 is ours |
| identifiability transform, observability rank, surprise χ² test, settled filter as linear filter | — | [ours, derived] on the page |

## 13. Open questions for the design review

1. **Symbols**: the bold-letter proposal (section 10) needs a ruling; fallbacks are words ("the step matrix") with
   no symbol, which makes the equations long.
2. **World**: the punchbag against N7's car (both damped oscillations); I recommend the punchbag because the
   hidden speed, the gaps, hindsight and the unknown distance are exactly the lesson's ideas. (The first idea, a
   swing in a park, was dropped against row 24's playground.)
3. **Told the count**: Experiment A gives the fitted model N_χ = 2 (the truth) and pooling 2 axes; the repeat with
   N_χ chosen on the training stretch is planned. Should the chosen-count version be the main row?
4. **Library route**: neither pykalman nor statsmodels' state-space module has been checked on this machine; if
   statsmodels is installed, run its `MLEModel`/`DynamicFactor` once on a pilot world and compare its filtered
   means with ours to 10⁻⁶; otherwise name them as untested.
5. **Co-smoothing** is new after the pilots: it is planned as the engineer-available partner of the present-estimate
   error; if the reviewer prefers fewer scores, it could replace the simulation-only one in the opening.
6. **Budget**: 90 processor minutes for the finals (section 5G).

DESIGN READY (stage 1), 27 Dec 2026.


## Response to design review (round 29, 27 Dec 2026)

1. **Parameter count** fixed in answer point 3 and 6.4: 127 (𝐀 4, 𝐐 3, 𝐂 60, 𝐝 30, 𝐑 30), 123 identifiable; window
   regression N·N·window + N (3,630 at window 4), the window the finals choose is printed; the page says "about 120
   numbers against thousands".
2. **Σ_∞**: 6.6 now writes the lag covariance with 𝚺_∞ (the hidden state's own spread, 𝚺 = 𝐀𝚺𝐀ᵀ + 𝐐); 𝐏 is the
   filter's uncertainty only. lds.py names it `stationary_cov`. D4 draws 𝚺_∞ as the cloud the spiral fills.
3. **Symbols**: bold matrices and vectors as ruled, stated once at §2, each with an accessible name ("the step
   matrix A"); bold χ_t always with an index or hat; the scalar case (6.2, 6.3, D7, D10, Lab 1, Practice 1) uses
   bold 1 × 1 𝐊, 𝐏 with σ_w², σ_v²; no bare K, P, R, q, r. "The smoother" = the RTS smoother on this page.
   6.3 now says the equivalence is exact only for the local-level model.
4. **Chosen count**: the A1/A2 cells (period 10 and no turn, 1,000 bins, noise SD 2) are run with N_χ chosen
   (1–4) by held-out one-step likelihood on the training stretch's last quarter; pooling-then-smoothing and the
   two-step fit choose their number of axes (1–4) on the same quarter by their own score (one-step error). These
   rows are quoted in the opening and answer; told-count rows beside them; every other cell labelled "told the
   count". A1/A2 lines are judged on the chosen-count rows.
5. **Budget 65 processor minutes, ask at 52.** Period 20 dropped from A (88 told-count runs); C on 4 worlds
   (2301–2304); D at ε = 1 on 8 worlds and ε = 0.1 on 4 (ε = 0.3 dropped); co-smoothing printed in A1/A2 only, no
   success line, not in the opening. Cut order if the first timed world projects past 52: noise-4 rows of A on 4
   worlds, then D at ε = 0.1 dropped, then B on 4 worlds.
6. **Own code only**: no library route; pykalman and statsmodels' state-space module only in Further learning as
   "not run here". Correctness tests: Woodbury against the plain form (6 × 10⁻¹⁶ on means, 7 × 10⁻¹² on the
   log-likelihood) and EM's monotone likelihood (test_lds.py, 15 checks).
7. **lds.py** published at `public/learn-code/state-estimation/lds.py` with the optional additive input (tested:
   zero input changes nothing; EM with input recovers 𝐂𝐁 to 6.6 %). Declared FINAL to the coordinator, sha256
   2c38d061e5cddbc9d64f182fbac9378603b8f04ccc289e00e65a2b45dea0f1c5. Interface fixed.
8. **Sources**: Wu et al. Table 1 and the "70" unit printed only after a page-image check, otherwise the running
   text; NLB table numbers not printed here (row 25 owns them; linked); Kalman 1960 named as origin "as Särkkä gives
   it"; Muth "not read by us"; Roweis & Ghahramani named nowhere on the page; Smith & Brown in Further learning only,
   "not read by us".
9. **Drawings**: D11 adds the last reading and the training mean as one-line pipelines; a held-in/held-out split
   is drawn beside D12; 𝚺_∞ drawn in D4.
Optional suggestions: the smoother-weight line in Lab 1 is not taken (the lab's bag turns, where the equivalence
is not exact; D10 and a worked number show it for the local-level case instead); taken: 6.7 prints the period-40 rank (2) and says its larger error is noise and
turning speed, not rank.

## Drawing plan (full pass, Dec 2026)

Every object, device, structure, process, setup and relationship the page names; the views each needs (thing
itself, cut-away, zoom, process, system in context, flow, timeline, scale, comparison, map of relations, data
plot); what draws it now; what this pass added. Maths and data plots listed separately at the end.

| object / process | views it needs | drawing before this pass | added or changed in this pass |
|---|---|---|---|
| hidden state, neurons in cortex, the recording probe, readings per bin | thing itself, flow, relation (every neuron reads both hidden numbers) | TissueFigure (probe drawn as a shank lying horizontally under the cells) | probe redrawn as a three-shank silicon probe inserted from the surface, one shank between each pair of cells, sites level with the somata; the shank no longer lies in an impossible position |
| the device and the analyst: array in motor cortex → decoder → cursor; which bins filter, fixed lag and smoother may use | system in context, timeline | none (the two people were in words; SmootherFigure shows a lag of 3 abstractly) | **DeviceFigure**: brain from the side with the array on the arm area of motor cortex, cable to a screen with cursor and target; a row of bins around t with brackets for the filter (≤ t), a fixed lag of 3 (≤ t + 3) and the smoother (all) |
| the punchbag world (bag, window, stripes, pillar, readers) | thing itself, system in context | PunchbagFigure | — |
| the state-space chain (A, C, w, v) | map of relations | ChainFigure | — |
| the step matrix as a turn and shrink; the slow world | process (geometry) | StepFigure | — |
| the readout C, offsets, noise | relation | ReadoutFigure | — |
| precision weighting of prediction and reading | maths | PrecisionFigure, ConditionFigure | — |
| one predict–correct step in the state plane | process | PredictCorrectFigure | — |
| the filter as a loop | process (algorithm) | LoopFigure | — (an algorithm's control flow is its own form) |
| gain behind the pillar | timeline, data plot | GapFigure, TrustLab | — |
| local-level model as exponential smoother | maths | SmootherCaseFigure | — |
| the rivals as the part of the past each reads | comparison on the data structure | RivalsFigure | — |
| training and scored stretches | timeline | LayoutFigure | — |
| filter forward, smoother backward, fixed lag | process, timeline | SmootherFigure | — |
| system identification: measured state, two-step fit, EM | process, comparison | FitFigure (three rows of text boxes joined by arrows) | redrawn as the data themselves: a measured state trace with readings and the two regression scatters with fitted lines; a principal-axis stand-in with its flatter scatter; the smoother's path with its band and the E/M loop |
| fitted coordinates and what survives a change of coordinates | process, comparison | TransformLab | — (Roweis and Ghahramani now cited for the degeneracy) |
| observability (a component no reading reaches) | relation | ObserveFigure, ObserveBars | — |
| a drifting electrode changing C | thing itself, comparison (before / after) | none (one clause in words) | **DriftFigure**: three cells each with a shank whose site faces the soma; after the drift the third shank has slid up, its site faces the apical dendrite, its weight halves (bars) |
| the surprise check over held-out bins | data plot | SurpriseFigure | — |

Maths and data plots: PrecisionFigure, ConditionFigure, SmootherCaseFigure, GapFigure, PresentFigure,
LagCurveFigure, DimsFigure, ObserveBars, SurpriseFigure, the labs and tables.

## Source log (full pass, Dec 2026)

| source | route and date | what it changed on the page |
|---|---|---|
| Roweis & Ghahramani 1999, Neural Comput 11:305 | Claude in Chrome, the authors' preprint at mlg.eng.cam.ac.uk/zoubin/papers/lds.pdf (pp. 2–8 as page images; Roweis's cs.nyu.edu copy 403), 29 Dec 2026 | ADDS: section 8 now attributes the degeneracy to them: structure in 𝐐 can be moved into 𝐀 and 𝐂 so 𝐐 = 𝐈 without loss of generality, 𝐑 cannot be restricted the same way (footnote 4 gives the transform). Our derivation of the general 𝐓 transform stays [ours, derived]; the 127/123 count is unchanged. Previously named nowhere. |
| Kalman 1960, J Basic Eng 82:35 | UNAVAILABLE (ASME subscription; no author or institutional copy found) | Still unread; the "not read by us" line moved from Further learning to a "Not read" note in the Technical references, saying every equation is taken from Särkkä. |
| Smith & Brown 2003 | not attempted (LOW) | Still unread; note moved to the Technical references, saying it would have given the point-process filter section 10 describes. |

Every source tag now names its source and links to its entry: 3 bare "[source]" tags replaced, and the four tags
that already named a source (Wu, Pei, Macke) now link to their entries.
