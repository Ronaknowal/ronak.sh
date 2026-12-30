# Row 25 research and design (stage 1)

Topic id: `neural-population-dynamics-latent-state-models`
Catalogue title: **Neural Population Dynamics & Latent-State Models**
Category `computational-neuroscience`, order 454, status `planned`, depth `specialist`. Catalogue prerequisites
(checked in `src/learn/data/generated/navigation.js`): `dimensionality-reduction-manifold-analysis-for-neural-data`,
`state-estimation-and-system-identification-for-neural-dynamics`, `ordinary-differential-equations-linear-systems`,
`firing-rate-models-and-recurrent-network-dynamics-e-i-balance-and-attractors`, `dynamical-systems-theory-chaos`.
Short name proposed `neuro-popdyn`; drawing classes **`pd-*`** (searched: free); review port 7743, dist folder
`dist-neuro-popdyn`.

Curriculum entry (`src/learn/data/curriculum/neural-expansion.js`, line 865): summary "Explain neural trajectories
as evolving hidden states and compare dynamical explanations with static descriptions"; outcomes "Interpret
trajectories, fixed points and flow under an explicit dynamical model" and "Compare static and dynamical latent
models on held-out neural observations"; sequence (start from the state-space model fitted in the state-estimation
lesson; follow repeated task trajectories in latent space; fixed points, rotations and input-driven responses;
switching linear and recurrent latent models; static against dynamical on held-out data; identifiability of the
recovered dynamics); visual "latent trajectory with vector field and observations", question **"Is the trajectory
produced by internal dynamics or changing inputs?"**, interaction "toggle external inputs and observation noise while
preserving the model's hidden state"; practice "Compare two latent models on a small simulated task", criterion
"held-out likelihood or prediction plus an interpretation check and notes coordinate ambiguity"; misconceptions "A
latent trajectory is not a uniquely recovered biological state" and "A rotational projection alone does not prove a
self-sustained neural oscillator"; review focus "Distinguish smoothing from forecasting and inference of latent
variables from identification of biological mechanism". This design keeps every item. The visual question becomes the
spine of the page (experiment B).

Owns (brief, wave four): dynamical latent models (LDS/GPFA-style) against static ones on held-out data. Builds on
row 22 (*Dimensionality Reduction*, published), row 23 (*State Estimation and System Identification*, being designed:
owns the Kalman filter, smoother, EM fitting and identifiability of a linear-Gaussian model) and row 24 (*Firing-Rate
Models…*, being designed: owns fixed points, linearisation, E/I phase planes and attractors in a network whose
equations are known). **This row's own ground:** what changes when the equations are *not* known and must be fitted
to a population: which questions a dynamical latent model answers that a static one cannot (forecasting, perturbation
response), how to tell internal dynamics from inputs, and which features of a fitted flow can be trusted.

Stage 1 only. Pilot programs and outputs in `pilots/` (`lds.py`, `pilot1.py` to `pilot3.py`, `.out` files). Pilot
processor time **about 5 minutes** (user time, via small.sh, one thread; added from the printed `cpu_s` of 21
runs). Peak memory 292 MB (pilot 2 at 600 trials), under 160 MB otherwise; a first version of the score table took
1,015 MB and was replaced by an interpolated table before any other run.

---

## 1. The reader's question, and the answer in plain words

**Question.** An old rocking chair stands on a porch of 40 loose floorboards, and a counter under each board logs its
creaks per 50 ms bin. Nobody can see the chair from the kitchen. The counts rise and fall in a beautiful loop: projected
onto two axes, the population goes round and round. Is the chair rocking by itself (it was pushed once and is
coasting), or is someone's hand on its back walking it along the same path? **Can the counts alone say which, and what
does a model with dynamics buy over a static picture of the same counts?** In tissue: a population in motor or
prefrontal cortex traces a rotating trajectory during a movement; is that rotation made by the circuit's own recurrent
dynamics, or handed to it as input from elsewhere?

**Answer in plain words (pilot numbers [ours, pilots 1 to 3, seeds 1 to 3]; finals replace them).**

1. **A loop in a picture does not tell you who is moving the chair.** The free chair (one push, then coasting) and
   the walked chair (a sticking chair walked along by a hand) were **built to have the same average path, so any score
   of the averages agrees in both**: a rotation fitted to the averages (a two-dimensional reduced form of jPCA)
   explained .90 to .92 of the change in each. That is a check by construction, not a failing of jPCA, which
   describes averages. The genuine result is the next one: a linear dynamical model fitted to whole *single* trials,
   which could have used their wobble, found a turning eigenvalue (shrink .995 to .997 per bin, turn .104 to .105 rad
   per bin) in **both** worlds, though the walked chair's own dynamics do not turn at all (shrink .85, no turn). The
   hand rule "rotation means an oscillator" and a model not told about inputs give the same wrong answer.
2. **The trial-to-trial wobble does tell.** Subtract each condition's average and look at how the leftover
   (the residual) moves from one bin to the next. In the free chair a small extra nudge keeps turning; in the walked
   chair the hand pulls it back. The residual's step estimated with an earlier residual as an *instrument* gave
   shrink .996 to .999 and turn .099 to .105 rad per bin (free; truth .997, .105) against .90 to .95 and 0 to .05
   (walked; truth .85, 0), with 600 trials per world and nudges of .03. So the instrument **separates** the worlds;
   in the walked world it reads high by .05 to .10, a bias printed beside the limit and a lag-3 row, not a recovery of
   .85. **The plain least-squares step is fooled the other way**: counting noise drags it towards zero (.60 to .67
   in the free chair, .06 to .11 walked), so it calls a coasting chair a damped one. The instrument fails when the
   lagged residual covariance is small next to its sampling error (a weak instrument): with 200 trials and nudges of
   .01 it read 3.0 in the walked world. Every run prints a strength diagnostic, and the comparison is read only on
   runs that pass it.
3. **A dynamical model earns its keep in forecasting, much less in smoothing.** Filling in held-out floorboards from
   the others (co-smoothing), the state-space model left .051 to .092 of the flat mean's error, smoothing + factor
   analysis (no dynamics) .075 to .089: close, and level at the strongest nudges. Forecasting all floorboards 1 s ahead
   from the past, the state-space model left .061 to .164, factors with fitted steps .154 to .188, **the last value
   1.9 to 2.3 (worse than the flat mean: a rocking chair is never where it just was)**.
4. **The plain rival that wins alone is the trial average, and the best forecast uses it.** When the push sizes are
   repeated, the smoothed average for that push forecast as well as the state-space model at weak nudges (.066 against
   .066) and fell behind as nudges grew (.10 to .11 against .061 to .066 at .01; .29 against .16 at .03). The trial
   average *plus* a state-space model of the residuals was best everywhere it was tried (.031 to .108).
5. **A fitted flow is a property of the fit.** In deep rocking, where the sitter pushes off when the rocking gets low
   and stops when it gets high (state-dependent switching), one linear model, a two-regime switching model and a small tanh flow
   network forecast 1 s ahead almost alike (.125 to .161, one seed), and at 3 s the switching model was clearly
   *worse* (.33 to .35 against .13 to .21): it split the data by rocking speed, not by the sitter's feet. The flow
   network's fixed point was unstable (shrink 1.011 to 1.019 per bin, so it grows), which is right for this chair: near
   upright the sitter always pushes. Its period there (2.7 to 2.8 s) missed the
   true 3.0 s. Every model sat far above the limit that knows the true state (.008 at 1 s): the latent estimate, not
   the dynamics family, set the error.
6. **What is coordinate-free.** The axes of a latent plane are arbitrary (row 23 shows two fits that differ by a
   change of coordinates and forecast identically). Eigenvalues (shrink and turn per bin), the number and kind of
   fixed points, forecasts and the response to a kick survive a change of coordinates; the "direction" of the
   rotation plane, axis names and a trajectory's shape on a chosen projection do not.

**What the engineer does differently after reading:** score a latent model by forecasting (future bins, all channels)
and by co-smoothing (held-out channels), and know that only the first tests dynamics; keep the trial average as a
rival and as a partner; never read "internal oscillator" from a rotating average or from a model fitted without
inputs; test internal dynamics with residuals (and an instrument, never plain regression of noisy residuals) or with a
kick, and check the instrument's strength before reading it; report eigenvalues and fixed points with their forecasting score, in coordinate-free terms.

**Simple rivals, named unsoftened wherever the page concludes:** **the flat mean** (no model; the floor every share is
measured against), **the last value** (persistence), **the trial average** (per push condition, smoothed; needs only
the condition label), **smoothing + factors** (no dynamics, row 22's family), **the rotation score** (2-D jPCA's skew fit
to the averages; equal in both worlds by construction, printed as a check; the hand rule that fails is "rotation means
an oscillator"), **plain regression of residuals**, and **one linear model** where nonlinear and
switching models compete.

---

## 2. The world: the rocking chair on the creaking porch

Entered under "Worlds taken" in neuro-terms.md (replacing "the swing and the pinwheels", withdrawn in round 30:
row 27 holds the playground swings). An old rocking chair on a porch rocks with a period of about 3.0 s ([choice]) and
slows over many rocks (its amplitude falls by half in about 10 s). Under its runners lie 40 loose floorboards; each
creaks more for its own mix of where the runners are (the tilt) and how fast they roll, and a counter under each board
logs its creaks per bin of Δt = 50 ms. The hidden state χ_t is two numbers: the tilt and the rocking speed divided by
the chair's angular frequency (so that a coasting chair traces a circle). The sitter's small shifts of weight nudge the
chair a little every bin (process noise, "nudges"). A grandchild's push at 0.5 s adds speed (four push conditions:
small or large, forwards or backwards). The **walked chair** is a chair whose runners stick (its own pull back to
upright: shrink .85 per bin, no turning), walked by a carer's hand on its back along exactly the average path of the
free chair. **Deep rocking** reaches large tilts where the runners' curve flattens, so the rock slows as it deepens
(the pilot's sin term: the period lengthens with amplitude); the sitter pushes off with the feet when the rocking falls
below 0.6 and stops above 1.1 (tilt units of the model; state-dependent switching).

    χ_{t+1} = 𝐀 χ_t + 𝐮_t + 𝐰_t,  𝐰_t ~ N(0, σ_w² I)          [choice]
    𝐀 (free) = e^{−Δt/15 s} · rotation by 2π·Δt/3.0 s  (shrink .99667 per bin, turn .1047 rad per bin)
    𝐀 (walked) = .85 I;   𝐮_t (walked) = χ̄_{t+1} − .85 χ̄_t   (χ̄: the free chair's noiseless average path)
    K_i,t ~ Poisson( exp(b_i + 𝐜_i · χ_t) )                    [choice]

All numbers are [choice]: N = 40 floorboards; c_i at a random angle, length 1.2·e^{0.3 z}; b_i ~ N(0, 0.2²);
nudges σ_w ∈ {.003, .01, .03}; push sizes 0.4 and 0.8 (speed units) with a 20 % trial-to-trial spread in experiment A,
none in B; trials 6 s (120 bins), 120 training and 60 test trials in A, 100 to 600 per world in B; deep rocking 10 s
trials. Bin 50 ms; 40-trial world of A runs 10 runs (cut applied in advance, round 30).

The tissue parallel is said once, near the top, and then left alone: floorboard = neuron, creaks = spikes, the
chair's tilt and speed = a low-dimensional population state, the push = a brief input (a go cue), the carer's hand =
sustained input from another area, nudges = the circuit's own trial-to-trial variability, the sitter's feet = a
state-dependent switch. The neural cases are the input-driven rotations Galgali et al. (2023, read) report in
prefrontal cortex during saccades, and reaching rotations in motor cortex as Michaels et al. (2016, read) analyse
them. Churchland et al. 2012 and Lebedev et al. 2019 appear only in Further learning as "not read by us" (server
unavailable), with no claim.

Where the world stops: real floorboards would not follow a log-linear rule (it is the observation rule a Poisson
state-space model assumes, chosen for that reason and said so); a real chair never tilts as far as deep rocking's
numbers, which keep the pilot's equations unchanged. **Nothing here is a measurement of a real chair, floorboard or
neuron**; all numbers invented.

Checked against every world in neuro-terms.md (rows 23 punchbag, 24 dining hall, 26 shoe pod, 27 playground swings,
28 sleeper-train knocks, 29 choir, 30 vault, and every earlier entry) and the repository: no rocking chair, porch or
floorboard anywhere in src/learn ("trampoline" was also considered: free, but a 3 s bounce is not believable). Distance
from row 27's swings: no swing, playground, chain or pumping child; row 27 teaches rhythms (period, envelope, coupling of
two swings), this page a hidden state's source. Distance from row 23's punchbag: the bag is a pendulum estimated
through a window; here many counters read the state and the question is who moves it. Not N21's ring of sensors round a
turning source: the boards lie in a row under the runners, and the state is a tilt with its own dynamics and inputs.

---

## 3. The story, section by section (bridge and need)

Biology first. **Section 1** opens on an array in motor cortex during a reach (N3 and row 22 linked for the recording
and the population matrix): the counts of many neurons, reduced to a few axes, trace a smooth curve that turns, trial
after trial. The engineering question: an interface that must forecast the next 100 ms, or a scientist who wants to
know whether the circuit *makes* the curve. Both need a model in which the state's next value depends on its present
value.

1. **From a cloud to a moving point.** Row 22 drew the cloud and forgot row order (its 6.6). Here the order is the
   object: D1 (tissue → counts → a point that moves in a latent plane, one arrow per bin). The question in one line:
   "where does the next point come from?" Three answers drawn side by side (D2): from the present point (internal
   dynamics), from outside (input), from nowhere in particular (a static description that stores each bin's place but
   no rule for the next). *Need:* separate the description of a trajectory from a rule that generates it. *Bridge:*
   "a world where we know the answer."
2. **The rocking chair on the creaking porch.** D3 (the world, every part labelled), the tissue parallel once. **Lab 0** (the
   catalogue's visual): the hidden state moving on a vector field, the 40 boards' counts beside it; switches for
   the push (input on/off) and for counting noise (on/off) leave the hidden path untouched while the observed counts
   change. *Need:* see that the state is hidden and the counts are a noisy view of it. *Bridge:* "write the rule."
3. **The state-space model, reminded and extended with an input.** D4 (block drawing: χ_t → 𝐀 → χ_{t+1}, 𝐮_t and 𝐰_t
   entering, 𝐂 and the floorboards reading out, the Poisson stage). **Linked**, not re-taught: row 23 for the Kalman
   filter, smoother, EM and its identifiability (similar matrices), and every filter, smoother and EM call runs through
   row 23's published `lds.py`, copied byte for byte with an equality test (its optional additive input argument is
   row 23's, tested there); row 24 for eigenvalues of a 2-D linear system and
   fixed points. New here: the input term and what an eigenvalue means for a chair — shrink per bin and turn per bin,
   turned into a half-life and a period (6.1); the phase plane of the free chair (D5). *Need:* the vocabulary every
   later section uses. *Bridge:* "is the extra machinery worth it over row 22's static factors?"
4. **Smoothing or forecasting (experiment A).** D6 (the two scores drawn on the trials × floorboards × time block:
   co-smoothing hides floorboards on test trials; forecasting hides the future of every floorboard). Pilot table and
   **Lab A** (nudge strength, forecast horizon). Results: little gain in co-smoothing, large in forecasting; the last
   value worse than the mean; the trial average strong at weak nudges; the average + residual model best. The Neural
   Latents Benchmark's two scores and its MC_Maze table (read, checked on the page image) as the published parallel,
   with its conditions. *Need:* the reviewer's "distinguish smoothing from forecasting". *Bridge:* "a good forecast
   still does not say *who* moves the chair."
5. **Internal dynamics or changing inputs? (experiment B, part 1).** D7 (free chair pushed once vs sticking chair
   walked by a hand: two mechanisms, one average path). The averages and the rotation score agree in both worlds **by
   construction** (printed as a check: no method that reads only averages can separate them, which is Galgali et al.'s
   point, not a failing of jPCA; our 2-D jPCA is a reduced form of the published method). The genuine result: the
   whole-trial model, fitted to single trials, also reports the free chair's turning in the walked world. Galgali et al.'s Figure 1 point (read) as the published version: condition
   averages "cannot disentangle" recurrent dynamics and inputs in their models. Michaels et al. (read): jPCA found
   rotations in both a representational and a dynamical model. *Need:* the misconception "a rotational projection
   alone does not prove a self-sustained neural oscillator". *Bridge:* "what differs between the worlds is how a
   wobble evolves."
6. **Residuals and their dynamics (experiment B, part 2).** D8 (single trials round the average; residual arrows;
   χ̃_t → χ̃_{t+1}). **The kick test first** (D10; the reviewer's suggestion taken): an extra push at 3 s in half the
   test trials, its effect followed for 2 s — the intervention an experimenter could make (a stimulation pulse), the
   plain check the statistics must agree with. Then D9 (why plain regression of noisy residuals is flattened: errors in
   the predictor; an earlier residual as instrument; third panel: the weak instrument, a lagged scatter with almost no
   slope signal so the fitted slope swings), derivations 6.3 and 6.4, the strength diagnostic, results with the
   trial-count curve (100, 200, 600) and the share of runs passing the diagnostic, and **Lab B** (world, trials; the
   diagnostic shown beside the complex plane).
   *Need:* the engineer's test before claiming internal dynamics. *Bridge:* "linear models so far; real flows bend
   and switch."
7. **Bends and switches (experiment C).** D11 (deep rocking and the sitter's rule: push off below 0.6, stop above
   1.1 tilt units: the switch depends on the state and on its history), D12 (three model families drawn: one 𝐀; two 𝐀's
   and a switch; a flow
   network 2 → 32 tanh → 2 as a small recurrent network of the latent). Forecasts at 1 and 3 s against the limit.
   rSLDS named as the published model whose switches depend on the state (Linderman et al. 2017, abstract read) and
   LFADS as the published recurrent-network model that also infers inputs (Sussillo et al. 2016, abstract read);
   neither is run. *Need:* the catalogue's "switching linear and recurrent latent models". *Bridge:* "the flow
   network has fixed points; what do they mean?"
8. **Fixed points of a fitted flow.** D13 (minimising the speed objective ½‖𝐅(χ) − χ‖² from many starts, Sussillo & Barak's method as
   described by Golub & Sussillo 2018, read; the linearisation at the point and its eigenvalues). Linked to row 24
   for fixed points in a known network. Deep rocking's unstable upright point, its period against the truth. *Need:*
   "interpret trajectories, fixed points and flow under an explicit dynamical model". *Bridge:* "which of these
   readings would survive a different fit?"
9. **What can be identified.** D14 (one trajectory in two coordinate systems; the same eigenvalues; the input/internal
   split that no coordinate change can make). Row 23 owns the similarity-transform result (linked; its pilot shows
   four starts with different 𝐀 and identical eigenvalues and forecasts). New here: the list of coordinate-free
   readings, and the split between what the counts fix and what only an intervention fixes. *Need:* the misconception
   "a latent trajectory is not a uniquely recovered biological state". *Bridge:* "the answer."
10. **The answer, the closing table, and what you can now do.** Opening question and numbers answered; every rival
    named at every condition where it wins or draws.
11. **Deeper (marked, visible):** 11.1 the Poisson state-space model and why we fit a Gaussian one to square-root
    counts (row 22's transform), with what that costs; 11.2 GPFA as "factors with a smoothness prior" (NLB's
    description, read) and why it is static in the forecasting sense; 11.3 time-varying residual dynamics (Galgali et
    al. fit one 𝐀 per time and condition; ours is time-invariant because our world is); 11.4 how real pipelines differ
    (LFADS, rSLDS, NDT; inferred inputs; what NLB found, quoted with its conditions).
12. **Practice**, then **references**.

---

## 4. Table of overlaps

| idea | taught where | here |
|---|---|---|
| bins, counts, square-root transform, population matrix, factors, co-smoothing ("held-out gauges"), smoothing alone | row 22 (published), N18 | reminded in one sentence each, linked; co-smoothing reused as one of two scores |
| state-space model, Kalman filter and smoother, EM, coordinate (similarity) ambiguity, observability | row 23 | linked; used as a tool; only the input term and the Poisson link are new here |
| eigenvalues of a 2-D linear system, spirals, fixed points and their stability, attractors in a known network | ODE lesson, *Dynamical Systems Theory & Chaos*, row 24 | linked; here eigenvalues are *read from a fit* and turned into a half-life and period |
| tuning curves, shared gain | N19 | not needed (floorboards have log-linear rules); one sentence |
| internal state, regress out, intervention ("set the reading") | N20 | linked: the kick is N20's intervention applied to a population state |
| PCA forgets row order | row 22, 6.6 | the starting point of section 1 |
| oscillations as rhythms in field potentials | rows 26–27 | not here; the chair's rotation is a population trajectory, not an LFP rhythm (one sentence) |
| HMM | its own lesson (catalogue link) | the switching model's regime sequence uses a sticky Viterbi pass; linked |
| **new here** | | smoothing vs forecasting as two scores; the trial average as rival and partner; internal vs input from averages (the trap) and from residuals; errors-in-variables bias and the instrument; the kick test; switching and flow-network latent models compared; fixed points of a fitted flow; the list of coordinate-free readings |

---

## 5. Experiment plans (fixed before finals)

Finals on fresh seeds 100 × row + run: **2501 to 2520** (20 runs per world). Pilot seeds 1 to 10 are never reused.
Settings are chosen on training trials only (inner split: first two thirds fit, last third judges) and never on test
trials. Every printed number comes from saved raw results, merged into one `runs.json`.

### Experiment A — smoothing or forecasting (main)
- **Worlds (one factor at a time):** nudges σ_w ∈ {.003, .01, .03} (base .01); training trials 40 and 120 at the base
  nudge; 5 worlds × 20 runs. 60 test trials per run.
- **Transform:** square root √(K + 3/8) for every arm (row 22's choice; no arm gets a transform its rival lacks).
- **Arms (co-smoothing: 10 held-out floorboards predicted on test trials from the 30 others):** flat mean; trial
  average (condition known, smoothing width chosen on training); factors without smoothing; smoothing + factors
  (width 0 to 12 bins, 1 to 8 factors: **widened beyond the pilot's 8 bins and 4 factors, which the pilot chose at
  the edge**); state-space model (EM, 2 to 6 dimensions, 60 iterations, convergence checked by the change in
  log-likelihood < 1e-4 per bin); the limit (true state, true rule).
- **Arms (forecasting: every floorboard, bins 2.0 to 3.0 s, from all floorboards before 2.0 s):** flat mean; last value
  (causal exponential smoothing, width chosen); trial average; factors with fitted steps (causal smoothing, PCA, least
  squares A with offset; width and 2 to 8 dimensions chosen: **the pilot chose 6 at the edge of 2–6**); state-space
  model (filter, then A^h); trial average + residual state-space model; limit. Horizon curve 1 to 20 bins printed.
- **Score:** unexplained share **U** = mean (prediction − E[√(K+3/8) | true rate])² / the same for the flat training
  mean, on test trials (target read from the simulation: scoring only). Beside it the same ratio against the
  observed held-out counts (the score an engineer can compute). Medians over runs, paired 95 % t intervals of
  differences, share of runs where each arm beats each rival.
- **Lines fixed now:**
  - A1: forecasting, state-space model below factors with fitted steps at every nudge (intervals exclude 0).
  - A2: co-smoothing, |state-space − smoothing + factors| ≤ .03 (median) at σ_w = .03, and the state-space model's
    forecasting gain over the flat mean at least 3 times its co-smoothing gain over smoothing + factors at every nudge.
  - A3: last value above the flat mean (U > 1) in forecasting at every nudge.
  - A4: trial average + residual model below both the trial average and the state-space model in forecasting at every
    nudge (intervals exclude 0).
  - A5: at σ_w = .003, the trial average within .01 of the state-space model in forecasting (median).
- **What could come out otherwise:** with 40 training trials the state-space model may overfit (dimension choice
  noisy) and lose to the trial average; the factors' fitted steps may close the gap once widened; the residual model
  may fail when the trial average is noisy at 40 trials. Any failed line is printed as failed, in the opening and the
  answer.

### Experiment B — internal dynamics or changing inputs
- **Worlds:** free chair and walked chair (same floorboards, same average path), nudges .03 (and .01 at 600 trials as a
  side row), training trials 100, 200, 600 per world; 20 runs each.
- **Readouts (all from counts; no truth used except the limit):** the rotation score (2-D jPCA, a reduced form of the
  published method, on the smoothed condition averages projected on their first two axes: share of the change
  explained by a skew-symmetric fit, beside the general linear fit); the whole-trial state-space model's eigenvalues
  (2 dimensions, no input, through row 23's lds.py); residual step by plain least squares; residual step with the
  residual two bins back as instrument (k = 2, 6.4); **side row named now: k = 3**; residual state-space model (EM on
  residuals through row 23's lds.py; pilot: it failed in the walked world, kept as a planned arm); limit: least squares
  on true-state residuals. Each reported as shrink and turn per bin of the eigenvalues.
- **Instrument strength diagnostic (round 30):** per run, s_min = the smallest singular value of the sample
  Cov(𝐲̃_t, 𝐲̃_{t−k}) divided by its bootstrap SD (200 resamples of trials, with replacement, within each condition).
  **Threshold fixed now: 3.** B3 is read only on runs with s_min/SD > 3; the share of runs passing is printed for every
  trial count, world and lag. Runs below the threshold are printed as "weak instrument: not read".
- **The kick test:** in half of 60 extra test trials an extra push (0.3 speed units) at 3.0 s; the difference of the
  averaged latent estimate (kicked − not) along the push direction for 2 s; its decay time and turn per bin fitted.
  A measurement an experimenter could make; shown before the residual statistics as the plain check they must agree
  with.
- **Lines fixed now:**
  - B1 (**a check by construction**, not a finding): rotation score ≥ .85 in both worlds in ≥ 19 of 20 runs. The
    averages are identical by 6.2, so any score of averages must agree; this line tests the program.
  - B2: whole-trial model shrink within .01 of the free chair's (.9967) and turn within .01 rad/bin in the walked world
    in ≥ 18 of 20 runs (the model without inputs, fitted to single trials, is fooled).
  - B3 (600 trials, nudges .03, k = 2, passing runs only): instrument shrink ≥ .97 in the free chair and ≤ .95 in the
    walked chair in ≥ 90 % of passing runs each, and median turn ≥ .08 rad/bin free, ≤ .03 walked; at least 15 of 20
    runs must pass in each world for the line to be read at all (otherwise B3 is printed as "not read: weak").
  - B4: plain least squares shrink below the instrument's in ≥ 19 of 20 free-chair runs (the bias has a direction).
  - B5: kick effect after 2 s ≥ .8 of its size at 0.1 s (free) and ≤ .1 (walked), medians.
  - Trial-count curve (100, 200) and lag 3: no line; printed with the share passing the diagnostic.
- **The walked world's upward error** (pilot .90 to .95 against .85) is printed beside the limit (least squares on
  true residuals) and the lag-3 row. The page says the instrument **separates** the worlds with a measured bias, never
  that it recovers .85. Candidate causes checked after the finals and labelled "seen after the final runs": the time
  variation of the observation Jacobian along the average path (exp observation rule; the residual map in the averaged
  plane is then not exactly time-invariant), and finite-sample bias of a ratio of covariances. If neither is shown by a
  control, the bias is "unexplained".
- **Otherwise:** few runs may pass at 100 and 200 trials in the walked world; the bias may not shrink with trials.

### Experiment C — bends and switches
- **World:** the deep rocking (sin term, sitter's pumping rule), 100 training and 50 test trials of 10 s; 20 runs.
- **Shared latent estimate for every dynamics model:** smoothing (width chosen) + 2 factors on training trials;
  causal smoothing on test trials. Every arm sees the same latents (fair; said on the page).
- **Arms:** last value; one linear model (least squares, with offset); switching linear model with 2 and 3 regimes
  (hard EM, sticky Viterbi, stickiness from {.9, .95, .98, .995} chosen on the inner split); flow network
  (2 → H tanh → 2, H ∈ {8, 32, 128}, Adam, step count and weight decay chosen on the inner split, 10 starts, the best
  by inner score); limit (true state, true rule, no noise). Forecast horizons 1 s and 3 s from cuts at 2, 4 and 6 s.
- **Fixed points:** q minimised from 30 starts in the cloud; eigenvalues of the linearisation (modulus, period);
  printed beside the true linearisation at rest under pumping (modulus 1.0063 per bin, period 3.0 s, in true units).
- **Lines fixed now:** C1: the flow network below one linear model at 3 s (interval excludes 0). C2: every fitted
  model's U at 1 s at least 5 times the limit's (the estimate sets the error). C3: the flow network's fixed point
  unstable (modulus > 1) in ≥ 18 of 20 runs.
- **Otherwise:** the switching model may beat the linear one once stickiness is chosen and 3 regimes are allowed; the
  page then says so. If the switching model still splits by speed and not by pumping (pilot), the page prints how
  often its regimes match the sitter's (agreement share, label-matched) as an observation.

### Budget and shared code
Every filter, smoother and EM call runs through row 23's `public/learn-code/state-estimation/lds.py`, copied byte for
byte into this row's code folder with an equality test (sha256 against the published file). The pilots are re-run
once through that copy as a program check before the finals (pilot seeds; no tuning). This row's own code holds only
the world, the residual and instrument steps with the diagnostic, 2-D jPCA, the switching model, the flow network and
the fixed-point search. pilots/lds.py does not ship. **Finals wait for row 23's "LDS FINAL" with its checksum.**
Pilot times: A about 11 s per run (17 s with widened grids), B 7 to 22 s per world pair (plus about 200 bootstrap
covariances per run, cheap), C about 8 s per run. Estimate: A 90 runs (the 40-trial world at 10 runs from the start,
round 30) ≈ 25 min; B 3 trial counts × 20 runs ≈ 16 min plus kicks ≈ 3 min; C 20 runs with its grids ≈ 12 min.
**Limit 60 processor minutes; ask at 48.** Time one A world (20 runs) first and re-estimate; add up after every job.

---

## 6. Derivations (with conditions)

6.1 **Eigenvalue to half-life and period.** For χ_{t+1} = 𝐀 χ_t, each complex pair of eigenvalues has a size
(the shrink per bin) and an angle (the turn per bin, rad); eigenvalues are named in words, as on row 23's page. A
component's size is multiplied by the shrink each bin, so its half-life is Δt · ln 2 / (−ln shrink); it turns by the
turn each bin, so its period is 2π Δt / turn. Free chair: shrink .99667 → half-life 10.4 s; turn .1047 → period 3.0 s.
Condition: diagonalisable 𝐀, no input. (Checked by the page's own program.)

6.2 **The free and walked chairs have the same average path.** Averages of χ_{t+1} = 𝐀 χ_t + 𝐮_t + 𝐰_t with zero-mean
𝐰: χ̄_{t+1} = 𝐀 χ̄_t + 𝐮_t. Walked: 𝐮_t = χ̄^free_{t+1} − .85 χ̄^free_t gives χ̄^walk_{t+1} = .85 (χ̄^walk_t − χ̄^free_t) +
χ̄^free_{t+1}, so with the same start χ̄^walk = χ̄^free for every t. Condition: the same start and the same noiseless
path; the observation rule is identical, so averaged counts agree up to the noise's effect through exp (the spread
of χ differs between worlds, so averaged *rates* differ slightly: printed). Consequence: any statistic of the
averages agrees in the two worlds (B1 is a check by construction).

6.3 **Residual dynamics.** Residual χ̃_t = χ_t − χ̄_t obeys χ̃_{t+1} = 𝐀 χ̃_t + 𝐰_t in both worlds: inputs drop out of
residuals when they are the same on every trial of a condition. So residuals carry 𝐀 and nothing of 𝐮. Condition:
inputs identical across trials of a condition (a hand that also reacts to the wobble breaks this: practice 7).

6.4 **Why plain regression flattens, and the instrument.** We observe 𝐲̃_t = χ̃_t + 𝐞_t (in the averaged plane) with
𝐞_t white counting noise. Scalar case, with 𝐀 a 1 × 1 matrix as in row 23's scalar case: the least-squares slope of
𝐲̃_{t+1} on 𝐲̃_t tends to 𝐀 · Var(χ̃)/(Var(χ̃) + Var(𝐞)), biased towards 0. The instrument 𝐲̃_{t−k} (k ≥ 1) is correlated
with χ̃_t but not with 𝐞_t or 𝐞_{t+1}: Cov(𝐲̃_{t+1}, 𝐲̃_{t−1}) / Cov(𝐲̃_t, 𝐲̃_{t−1}) = 𝐀² Var(χ̃)/(𝐀 Var(χ̃)) = 𝐀. Matrix form
𝐀̂ = Cov(𝐲̃_{t+1}, 𝐲̃_{t−k}) Cov(𝐲̃_t, 𝐲̃_{t−k})⁻¹. Over a trial residuals are not stationary, but each time step satisfies
Cov(χ̃_{t+1}, χ̃_{t−k}) = 𝐀 Cov(χ̃_t, χ̃_{t−k}) because 𝐰_t is independent of χ̃_{t−k}, and sums keep the identity, so the
pooled estimator stays consistent. **Conditions:** 𝐞 white in time (raw counts, never smoothed before this step); 𝐀
time-invariant; and the instrument must be strong: **the method fails when the lagged residual covariance is small
next to its sampling error (a weak instrument)** — inverting a nearly singular, noisy matrix amplifies the noise
(the walked world at 200 trials: residual SD about .019 against a larger projected counting noise; shrink read 3.0).
Hence the per-run diagnostic of section 5. Galgali et al. use "instrumental variable regression" for this reason
(read, introduction); the derivation is ours.

6.5 **Smoothing cannot score dynamics.** Co-smoothing predicts channel i at time t from other channels at all times
(including t). A static factor model with a per-bin latent can do this with no rule for χ_{t+1}; a forecast needs
p(χ_{t+h} | past), which only a model of steps provides. Hence co-smoothing gains of a dynamical model are only the
prior's smoothing benefit (bounded by what smoothing + factors already gets); forecasting gains are the dynamics.

6.6 **Coordinate change.** Linked to row 23 (which proves it with 𝐓): if χ' = 𝐓 χ, then 𝐀' = 𝐓 𝐀 𝐓⁻¹, 𝐂' = 𝐂 𝐓⁻¹,
same predictions, same eigenvalues. New here only the list of invariants: eigenvalues, number and type of fixed points,
forecasts, the kick response in counts. Not invariant: axis directions, the angle a trajectory makes on a chosen plane,
which axis "is" speed. For a nonlinear flow and a smooth invertible change of coordinates, the eigenvalues of the
linearisation at a fixed point are invariant (the Jacobian transforms by similarity).

6.7 **jPCA in two dimensions (a reduced form).** dχ̄ = 𝐒 χ̄ with 𝐒 skew-symmetric, 𝐒 = [[0, −c], [c, 0]], least squares:
c = Σ 𝐪·dχ̄ / Σ 𝐪·𝐪 with 𝐪 = (−χ̄₂, χ̄₁) (letters local to this box). Its share of the change explained ≤ the general
fit's. Michaels et al. (read) describe jPCA as finding rotational structure through a skew-symmetric fit between the
state and its derivative (paraphrase).

6.8 **Fixed points of a fitted flow.** χ* with 𝐅(χ*) = χ*; found by minimising the speed objective ½‖𝐅(χ) − χ‖² from
many starts (Sussillo & Barak's method as described by Golub & Sussillo 2018, read; Sussillo & Barak not read); local
behaviour from the eigenvalues of the Jacobian at χ*. Condition: a point where the objective is below 1e−10; slow
points with small non-zero objective are not fixed points and are said to be so.

---

## 7. Drawings (draw everything: every object and process the page names)

| id | drawing | must show |
|---|---|---|
| D1 | from tissue to a moving point | schematic, labelled as schematic: an array among neurons in motor cortex (row 22's D1 reused in style), counts per bin, the population matrix with rows = bins, and the same rows as points in a latent plane joined in time order with an arrow per bin; Δt in ms |
| D2 | three answers to "where does the next point come from?" | three small planes: (a) arrows of a flow field carrying the point (internal), (b) a hand-drawn path with an outside arrow pushing at each bin (input), (c) points with no arrows between them (static description) |
| D3 | the world | side view of the rocking chair on the porch, runners on a row of 40 floorboards (numbered), tilt marked as an angle from upright and the rocking speed as an arrow, one board's counter under it with creak ticks in 50 ms bins, the push at 0.5 s, small nudge arrows from the sitter's weight; insets: the sticking chair walked by a carer's hand on its back (walked chair), and the sitter's feet pushing off (deep rocking); every part labelled |
| D4 | the state-space model with an input | block drawing: χ_t box → 𝐀 → χ_{t+1}; 𝐮_t (push or hand) and 𝐰_t (nudge) entering the sum; 𝐂 and 𝐛 → exp → Poisson → counts K_t; which parts are hidden, which observed, which chosen by us; arrows in the direction time flows |
| D5 | the free chair's phase plane | vector field of 𝐀, two trajectories (after small and large push) spiralling in slowly; the eigenvalue drawn as a little wedge: shrink per bin (radius ratio) and turn per bin (angle .105 rad); half-life 10.4 s and period 3.0 s written beside |
| D6 | two scores on the data block | trials × time × floorboards slab: co-smoothing hides a set of floorboard columns on test trials; forecasting hides every floorboard after the cut; arrows from what each model may use to what it predicts |
| D7 | free vs walked | left: chair pushed once, then coasting (no hand); right: sticking chair, a hand on its back walking it; below both, the same average path in the latent plane, marked "identical by construction" |
| D8 | residuals | several single-trial paths round the average path; at one bin the residual arrow χ̃_t; at the next χ̃_{t+1}; in the free chair the residual turns with the chair, in the walked chair it shrinks towards the average |
| D9 | the flattened slope, the instrument, the weak instrument | three panels: 𝐲̃_{t+1} against 𝐲̃_t with horizontal noise smearing the points and the fitted line flatter than the true line; against 𝐲̃_{t−2} (noise independent), slope restored; the weak case: a lagged scatter with almost no slope signal, several resampled fitted slopes fanning widely; labels for 𝐞_t and the true 𝐀 |
| D10 | the kick test | timeline: push at 0.5 s, kick at 3.0 s in half the trials; the difference kicked − not along 2 s: a turning, slowly shrinking wave (free) and a quick decay (walked) |
| D11 | deep rocking and the sitter's rule | amplitude axis with the band 0.6 to 1.1 tilt units; arrows: below 0.6 the feet start pushing, above 1.1 they stop; the same state in both regimes inside the band (why the switch depends on history as well as state) |
| D12 | three model families | (a) one 𝐀; (b) two 𝐀's and a switch with a sticky transition; (c) a flow network drawn as nodes: 2 inputs, H tanh units, 2 outputs plus the skip χ_t → χ_{t+1} (a recurrent network of the latent) |
| D13 | finding a fixed point | flow field of the fitted network, starts scattered, descent paths of the speed objective to the point, the linearisation drawn as a small spiral with its shrink per bin and period |
| D14 | what survives a change of coordinates | the same trajectory drawn in two coordinate systems (one stretched and rotated); eigenvalue wedge identical in both; the input/internal label shown as not readable from either |
| D15 | the pipeline | counts → √(K+3/8) → latent estimate (factors or filter) → step model → forecast / co-smoothing score, with a second branch: trial average per condition → residuals → residual state-space model → forecast = average + residual forecast; which steps are fitted on training trials, which run on test trials |
| plots | results | horizon curves of U; co-smoothing bars; rotation score bars in both worlds; eigenvalues in the complex plane (truth, whole-trial model, plain, instrument) per world and trial count; kick curves; forecast bars for C; fixed points on the flow field |

Colour: the free chair amber, the walked chair grey-blue (both always also labelled); held-out and future cells a
hatch; truth a ring, estimates filled dots; no green. Every drawing labels its parts where they appear; long notes go
in captions (text-zoom rule).

## 8. Labs (play at once, few controls)

- **Lab 0 — the hidden state and its view** (section 2; the catalogue's visual). Live, analytic: a free-chair path on
  its vector field and 40 floorboard rate traces (or counts). Controls: push (on/off), counting noise (on/off), and the
  seed of the nudges is fixed. The hidden path is drawn the same whichever view is chosen; turning noise on changes only
  the counts. Readout: "hidden state unchanged; what you see changed".
- **Lab A — smoothing or forecasting?** Controls: nudge strength (.003 / .01 / .03), horizon (1 to 20 bins). Shows U of
  each arm (co-smoothing bars fixed, forecasting curve with a cursor at the chosen horizon), from the saved finals (one
  named run per nudge; check_claims compares lab with table).
- **Lab B — who moves the chair?** Controls: world (free / walked), training trials (100 / 200 / 600). Shows the two
  average paths (identical by construction), a cloud of residual steps, the complex plane with truth, whole-trial model,
  plain regression and instrument for all 20 runs, and beside it the strength diagnostic per run with the threshold 3
  (runs below it drawn hollow, "not read"). From saved finals.
- Interactive figure in section 8: the fitted flow field of one final run with its fixed point; drag a start point to
  see the model's forecast trajectory beside the true one (from saved network weights; the forward pass runs in the
  page).

## 9. Practice (answers not in the body; to be searched for before build)

1. A fitted 𝐀 has a pair of eigenvalues with shrink .95 per bin and turn .31 rad per bin, bins of 20 ms: half-life and period by hand.
2. Given the matrix [[0.9, −0.3], [0.2, 0.95]]: does the state turn? Shrink per bin and turn per bin.
3. A paper reports "jPCA rotations, R² = 0.9, therefore the circuit is an oscillator". List the analyses the page
   taught that could test the claim, and what each would show for the free and the walked chair.
4. Code: implement the instrumental-variable residual step on a provided residual array (seed not on the page) and
   report shrink and turn per bin and the strength diagnostic; then do it again with lag 3.
5. An implant team (invented) wants a model to forecast 150 ms ahead for cursor control and another to "show the
   circuit's dynamics": which score and which split for each.
6. Proof: the scalar flattening factor Var(χ̃)/(Var(χ̃)+Var(𝐞)) (6.4 states it; the practice asks for the derivation);
   then: what happens to the instrument if counts are smoothed with a 3-bin kernel before the residuals are formed,
   and which lag repairs it.
7. Transfer: the carer's hand also corrects the chair whenever it strays (feedback). What would residual
   dynamics show, and why does that not mean the chair itself pulls back? (Galgali's "combined effects of the recurrent
   dynamics implemented locally … and in upstream areas" — quoted only in the solution.)
8. Coordinates: given 𝐀 and 𝐓, compute 𝐓 𝐀 𝐓⁻¹ and its eigenvalues; say which two statements in a given paragraph
   survive the change.

## 10. Symbols (neuro-terms.md read through round 32; round 30 binds this row)

Row 23's page-bold rule extends to this page: hidden state **χ_t**; **𝐀, 𝐐, 𝐂, 𝐝, 𝐑, 𝐰_t**; readings **𝐲_t** =
√(K + 3/8); coordinate change **𝐓**. New, ruled in round 30: input **𝐮_t** (bold, page-only; bare u is N5's: said once
on the page); residual **χ̃_t**, observed residual **𝐲̃_t**, condition average **χ̄_t**; fitted step map **𝐅(·)**; the
fixed-point objective "the speed objective" in words. Eigenvalues are named in words ("shrink per bin", "turn per bin");
no μ, m or α. Kept: σ_w, K_i,t, N, N_tr, Δt, U (with its phrase "of the flat training mean's error, against the
expected transformed count"). Row 23's library writes the input as 𝐁 𝐮_t; on this page 𝐁 is the identity in the walked
world and the push enters as 𝐁 𝐮_t with 𝐮 a pulse (said once). Letters inside the jPCA box (𝐒, c, 𝐪) are local to it.
Words: the flat mean, the last value, the trial average, smoothing + factors, factors with fitted steps, the
state-space model, trial average + residual model, co-smoothing, forecasting, the rotation score (2-D jPCA), the
whole-trial model, residual dynamics, plain regression of residuals, the instrument, the strength diagnostic, the
kick test, one linear model, the switching model, the flow network, the limit, nudges, the free chair, the walked
chair, deep rocking.

## 11. Prerequisites and links

Prerequisites (exact catalogue titles): *Dimensionality Reduction & Manifold Analysis for Neural Data*; *State
Estimation and System Identification for Neural Dynamics*; *Ordinary Differential Equations & Linear Systems*;
*Firing-Rate Models and Recurrent Network Dynamics: E/I Balance and Attractors*; *Dynamical Systems Theory & Chaos*.
Linked refreshers: *Spike Trains, Local Field Potentials & Neural Population Activity*; *Internally Generated States
& Neural Correlates of Behavior* (intervention); *Hidden Markov Models (HMM)* (catalogue title to be checked at build).
Links out (forward): *Movement, Speech & Sensory-State Decoding*, *Multi-Dimensional Output Prediction & Closed-Loop
Decoding* (Kalman decoders), *Computational Models of Memory (Working, Episodic, Semantic)*, *Predictive Coding & Free
Energy Principle* (both list this row as a prerequisite), *Spectral and Time-Frequency Analysis of Neural Signals*
(rhythm vs trajectory, one sentence).

## 12. Claim ledger (how each source was read)

| claim | source | how read | use |
|---|---|---|---|
| co-smoothing defined (held-in/held-out neurons, Poisson log-likelihood, bits/spike against each neuron's mean rate); forward prediction "held-out responses are across all neurons at future time points", "best applied to scenarios where data can be well-modeled via autonomous dynamics"; GPFA "imposes a simple linear dynamics"; SLDS, AutoLFADS, NDT descriptions; MC_Maze Table 1 (co-smoothing .211 smoothing, .187 GPFA, .219 SLDS, .329 NDT, .346 AutoLFADS; forward prediction SLDS −1.020 ± 0.943, NDT .209, AutoLFADS .239; 5 ms bins; 180 neurons, 108 conditions, > 2000 trials) | Pei et al. 2021, Neural Latents Benchmark, arXiv 2109.04463 | PDF served by arXiv, text extracted; **Table 1 checked on the rendered page image (page 8)** | quoted with conditions, section 4 and 11.4 |
| condition averages "cannot disentangle" recurrent dynamics and inputs in simple models; residuals "trial-by-trial variability around the mean neural population trajectory"; PFC residual dynamics "time-dependent, but consistently stable"; rotations during saccades "driven by inputs from upstream areas"; subspace identification and "instrumental variable regression"; noise dwarfs structured residuals | Galgali, Sahani & Mante 2023, *Nat Neurosci* 26:326; accepted manuscript at UCL Discovery | PDF served, text extracted (abstract, introduction, Fig. 1–2 text) | quoted; the page's experiment B is our own simulation of the same idea |
| jPCA "revealed rotational structure in both the representational model and the dynamical model"; jPCA fits a skew-symmetric map between state and derivative; PMd and M1, center-out reaching | Michaels, Dann & Scherberger 2016, *PLoS Comput Biol* 12:e1005175 | publisher page fetched (fragments) | quoted |
| rSLDS: transition probabilities depend on observations or continuous latent states | Linderman et al. 2017, AISTATS (PMLR 54) | abstract page | named, not run |
| LFADS infers "per-trial initial conditions, and inferred inputs" | Sussillo et al. 2016, arXiv 1608.06315 | abstract page | named, not run |
| fixed points and linearisations of an RNN "provide a mechanistic description"; flip-flop task of Sussillo & Barak | Golub & Sussillo 2018, *JOSS* 3:1003 | PDF served, text extracted | quoted; Sussillo & Barak 2013 not read |
| teaching sequence for 2-D linear systems (1-D growth/decay, complex a, phase portraits, stream plots with eigenvectors) | Neuromatch W2D3 Tutorial 1 | page fetched | canonical treatment for the eigenvalue section (linked through row 24 and the ODE lesson) |
| rotational dynamics in motor cortex (Churchland et al. 2012, *Nature* 487:51) | nature.com 503 (unavailable) | **not read** | Further learning only, "not read by us", no claim |
| Lebedev et al. 2019, *Sci Rep* | nature.com 503 (unavailable) | **not read** | Further learning only, "not read by us", no claim |
| Kalman filter, EM for LDS, similarity transforms | row 23's lesson and its published lds.py (sha256 2c38d061…f1c5) | code copied byte for byte | linked; every filter, smoother and EM call |

All model numbers are [ours] and simulations; all world settings [choice]; no source figure enters a sentence with
our numbers. Galgali et al. is cited as the published article (*Nat Neurosci* 2023), with the page saying the authors'
accepted manuscript (UCL Discovery) was the version read.

**Source log (refusals; named nowhere on the page):** PMC answered a bot check for one GPFA paper (27 Dec); it stays
unread and unnamed. GPFA is described only through NLB's sentence.

---

DESIGN READY

**Story in ten lines.**
1. Many neurons traced over time make a point that moves; the question is where its next position comes from.
2. The chair and the floorboards: a hidden two-number state (angle, speed), 40 noisy counters, pushes and nudges.
3. The state-space model with an input, linked to row 23 (filter, EM) and row 24 (eigenvalues); eigenvalues read as
   half-life and period.
4. Two scores: co-smoothing (held-out floorboards) barely rewards dynamics; forecasting (future bins) does.
5. The last value is worse than the mean; the trial average is strong at weak nudges; average + residual model best.
6. A free chair and a walked chair share the same average path; the rotation score and a model fitted without inputs
   see an oscillator in both.
7. Residuals carry the chair's own dynamics; plain regression flattens them; the earlier residual as instrument
   recovers them (with enough trials); a kick shows it directly.
8. On a deep rocking with a pumping sitter, one linear model, a switching model and a flow network forecast alike; the
   latent estimate sets the error.
9. A fitted flow's fixed point (unstable, as it should be here) is read with its forecasting score and its error.
10. Only eigenvalues, fixed points, forecasts and kick responses survive a change of coordinates; who moves the
    chair needs residuals or an intervention.

**Pilot numbers (seeds 1 to 3, all [ours]).** A (final pilot program, five runs: seed 2 at nudges .003/.01/.03, seeds 1
and 3 at .01): co-smoothing U — state-space .051–.092, smoothing + factors .075–.089, factors raw .25–.31, trial average .076–.34; forecasting 1 s — state-space
.061–.164, factors with fitted steps .154–.188, trial average .066–.29, last value 1.9–2.3, average + residual
.031–.108, limit .0006–.051 (three earlier seed-1 runs used an unsmoothed trial average and untuned fitted steps;
not counted). B (600 trials, nudges
.03, seeds 1–3): rotation score .90–.92 both worlds; whole-trial model |μ| .995–.997, turn .104–.105 both; plain
regression .60–.67 free, .06–.11 walked; instrument .996–.999 / .099–.105 free, .90–.95 / .00–.05 walked (truth
.997/.105 and .85/0); residual EM model .99 free, failed walked (.003–.78); 200 trials nudges .01: instrument walked
3.0 (failed). C (seeds 1–2): 1 s — linear .133, switching .161, flow network .125, limit .008; 3 s — linear .196–.205,
switching .331–.348, flow network .135–.201, limit .024; flow network fixed point |μ| 1.011–1.019, period 2.7–2.8 s
(truth 1.0063 per bin in true units, 3.0 s); switching regimes split by period (3.2 vs 3.6 s).

**World used (stage 1):** the swing and the pinwheels; replaced in the response below by the rocking chair on the creaking porch.

**Open questions.** (1) Symbols: u_t (input) against N5's u; residual x̃_t/ỹ_t instead of r_t; eigenvalue μ_j with
modulus and angle in words; q for the fixed-point objective against N5/N20. (2) Rows 23 and 24 have no research.md
yet: notation follows row 23's pilot code; if row 23 ships a shared `lds.py`, this row copies it byte for byte and
adds input and Poisson pieces in its own file. Row 24's ownership of fixed points in known networks is assumed; the
fixed-point section here is only about fitted flows. (3) Experiment C is the weakest: the switching model's hard EM
may be a weak form; widened grids are planned; if C stays muddy, it is printed as "the families tie here; the
estimate limits them", not cut. (4) Budget 60 processor minutes, ask at 48. (5) Galgali's accepted manuscript was read
at UCL Discovery (the publisher's copy was not tried); the coordinator may prefer the published version be tried once.
(6) Unread: one bot-checked paper (source log) and Churchland 2012 and Lebedev 2019 (503): may they be named in further reading as
"not read by us"?

---

## Response to design review (round 30, 27 Dec 2026)

1. **New world.** "The swing and the pinwheels" is withdrawn. The world is **the rocking chair on the creaking porch**
   (section 2): a chair coasting after one push against a sticking chair walked by a carer's hand along the same path;
   a hidden two-number state (tilt, rocking speed) read by 40 floorboard creak counters; deep rocking with the
   sitter's feet as the state-dependent pump. Equations, tissue parallel and every pilot number are unchanged.
   Checked against every "Worlds taken" entry (rows 23 punchbag, 24 dining hall, 26 shoe pod, 27 swings, 28 knocks,
   29 choir, 30 vault) and src/learn (no rocking chair, porch or floorboard). D3, D7 and D11 redrawn in the table;
   "pinwheels" renamed throughout; process noise is "nudges" (the sitter's weight shifts). The swing block in
   neuro-terms.md is marked withdrawn and the new world entered.
2. **Ownership and shared code.** Section 3 item 3 and section 5 "Budget and shared code": every filter, smoother and
   EM call goes through row 23's `public/learn-code/state-estimation/lds.py` (LDS FINAL, sha256 2c38d061…f1c5),
   copied byte for byte with a hash-and-bytes equality test; pilots re-run once through it before the finals;
   pilots/lds.py does not ship. Row 25's own code: world, residual and instrument steps with the diagnostic, 2-D jPCA,
   switching model, flow network, fixed-point search.
3. **Symbols.** χ_t, 𝐀, 𝐐, 𝐂, 𝐝, 𝐑, 𝐰_t, 𝐲_t, 𝐓, 𝐮_t, χ̃_t, 𝐲̃_t, χ̄_t, 𝐅(·), "the speed objective"; eigenvalues in words
   (6.1 rewritten without μ, m, α); 6.4's step as a 1 × 1 𝐀 (section 10, derivations, drawings, practice).
4. **The instrument.** (a) 6.4 and answer point 2 state the weak-instrument condition. (b) Per-run diagnostic s_min/SD
   (bootstrap over trials within conditions, 200 resamples), threshold **3 fixed now**; B3 read only on passing runs and
   only if ≥ 15 of 20 pass; the share passing printed for every trial count, world and lag. (c) The walked world's
   upward error is printed beside the limit and a lag-3 row named now; the page says the instrument separates the
   worlds with a measured bias; two candidate causes are named, checked only after the finals and labelled so, or the
   bias is called unexplained.
5. **jPCA wording.** B1 is a check by construction (section 5, answer point 1, section 3 item 5, 6.2's consequence);
   jPCA describes averages and no method that reads only averages can separate the worlds (Galgali's point); the
   failing hand rule is "rotation means an oscillator"; 2-D jPCA named as a reduced form once; answer point 1 says
   "built to have the same average path, so any score of the averages agrees in both" before .90–.92. B2 stays the
   genuine finding.
6. **Sources.** The bot-checked GPFA paper is named nowhere (removed from the ledger and open questions; one line in
   the source log). Churchland 2012 and Lebedev 2019 appear only in Further learning as "not read by us". Galgali cited
   as the published article with the version read stated. The NLB MC_Maze table is quoted on this page only.
7. **Drawings.** D15 gains the trial-average + residual-model branch; D9 gains the weak-instrument panel; D3, D7, D11
   follow the new world. Optional suggestions taken: Lab B shows the diagnostic; the kick test comes before the residual
   statistics.
8. **Budget.** 60 processor minutes, ask at 48; the 40-trial world of A runs 10 runs from the start (section 5).

## Stage 2: finals and what they gave (27 Dec 2026)

**Runs.** 160 saved runs, seeds 2501–2520: experiment A at nudges .003, .01, .03 with 120 trials (20 runs each) and
.01 with 40 trials (10 runs); B at 600/200/100 trials with nudges .03 (20 each) and 600 trials at .01 (10); C (20).
Pre-final setting changes, stated on the page: state-space dimensions 2–8 (from 2–6); EM capped at 100 rounds,
tolerance 1e-5; flow-network search cut to sizes 8 and 32 with 3 starts; kick test with 200 trials. Shared code:
`lds.py` is byte-equal to the published state-estimation file (sha256 3bd4e4a1…63cc; test_popdyn.py check 1).

**Processor time: the cap was passed.** Saved runs report 62.6 minutes; the true total is about 113 against an
agreed cap of 68. Cause: when runs were moved into batched jobs, stopping the first runner's wrapper left two
loops alive; they queued the same runs again, so 94 runs were computed twice (about 37 minutes; deterministic by
seed and code; the second result replaced the first; no earlier output of a duplicated run survived to compare —
the 11 runs that a partial runs.json held were all single runs, and those 11 compare exactly equal), program
start-up for about 250 jobs cost about 10 minutes, pilot checks 3.4 minutes, and seeds 2504–2510 of A's 40-trial
world ran after the guard had marked them "not run, budget". The coordinator ruled to use all 160 runs with full
disclosure; the page's methods note and data-provenance.md say so.

**Lines: 9 of 13 held.** A1, A2, A3 held; A4 failed (at nudge .03 the average-plus-residual model was not below the
state-space model: +0.006 [−0.005, +0.017]; and at 40 trials −0.005 [−0.019, +0.009]); A5 failed (at nudge .003 the
trial average was .022 above the state-space model, not within .01). B1 (check by construction) failed: 3 of 20 runs
at 600/0.03 had a rotation score below .85 (lowest .776) although the two chairs agreed within .009 in every run.
B2, B3, B4 held. B5 failed: kick kept after 2 s, free .772 (bound .8, hidden effect itself .85), walked .113
(bound .1). C1, C2, C3 held; C1's margin (−0.029 [−0.037, −0.021]) is clear of its interval although the flow
network's search was cut, which the page says.

Observed after the finals and labelled so on the page: the walked chair's instrument reads high (.869/.949/.877 at
600/200/100 against .85); at nudges .01 the walked chair passes the diagnostic in 0 of 10 runs and the unread
estimates have shrink above 1; the switching model's stickiness was chosen at the top of its list (.995) in 17 of
20 runs, and its regimes agreed with the feet in only about half the bins.

## Drawing plan (full pass, Dec 2026)

| object / process | views it needs | drawing before this pass | added or changed in this pass |
|---|---|---|---|
| Utah array in motor cortex, counts per bin, rows as moving points | thing itself, flow | TissueFigure (rear needles hidden by a dark mask that left a faint rectangle) | mask replaced by a clipPath (id from useId) to the slab plus the array's base outline; cells drawn after the array so their apical shafts show; cells inset |
| three answers: dynamics, input, static description | comparison | ThreeAnswersFigure | — |
| the rocking chair, floorboards, the creak counter, push and nudges | thing itself, system in context | ChairFigure (the chair a stick figure; the counter a bare line) | redrawn as a real rocking chair (curved runners, turned legs, seat, arms on posts, spindled back under a top rail) that rolls on its runners; a contact sensor under board 23 |
| hidden state vs counts | data plot | HiddenLab | — |
| the model with an input (A, u, w, C, exp, Poisson) | map of relations (signal flow) | ModelFigure | — (a block diagram is the standard form of a state-space model) |
| step matrix as turn and shrink | process | PhaseFigure | — |
| co-smoothing vs forecasting | comparison on the data | ScoresFigure | — |
| the two prediction chains | process, flow | PipelineFigure (text boxes joined by arrows) | redrawn with a small picture of the data at each step: count grid, square-rooted grid, latent path, step arrows, forecast past the cut; four push averages, residual cloud, residual step arrows, average + residual forecast |
| the monkey reaching experiment with an array in motor cortex; rotating condition averages | thing itself (animal and setup), system in context, data shape | none (in words; Churchland et al. was unread) | **ReachFigure**: macaque reaching to a lit target, array and cable on its head; six condition-averaged trajectories turning the same way from their preparatory states |
| free chair vs walked chair with the carer's hand | thing itself, comparison | FreeWalkedFigure (stick chairs; the hand a circle on a line) | real rocking chairs in amber and blue; the carer's hand (kit Hand) and forearm resting on the walked chair's top rail |
| sequence of peaks that makes a rotation (Lebedev et al.) | process, relation | none | **SequenceFigure**: five invented rate curves peaking in a fixed order in two conditions; their projection on two cosine/sine combinations turns |
| residuals, kicks, instrumental variables | process, data plot | ResidualFigure, KickFigure, InstrumentFigure | — |
| sitter's rule, model families | relation | FeetFigure, FamiliesFigure | — |
| fixed points of a fitted flow | process | FixedPointFigure | — |
| identifiability under a change of coordinates | comparison | CoordinatesFigure | — |

Maths and data plots: PhaseFigure, KickFigure, InstrumentFigure, FixedPointFigure, the labs and tables.

## Source log (full pass, Dec 2026)

| source | route and date | what it changed on the page |
|---|---|---|
| Churchland et al. 2012, Nature 487:51 | Claude in Chrome, PMC3393826 (author manuscript), 29 Dec 2026 | ADDS: section 5 now opens with their experiment and finding (a brief, strong rotational component in motor cortex during non-rhythmic reaching, amplitude and phase set by the preparatory state, found with jPCA; the leech-swimming comparison; the dynamical-system reading), drawn in ReachFigure as a shape, not their data. Moved from "not read by us". |
| Lebedev et al. 2019, Sci Rep 9:18978 | Claude in Chrome, PMC6908571, 29 Dec 2026 | ADDS the caveat: rotations appear whenever neurons peak in a sequence consistent across conditions (shown on Churchland's data and in simulations); drawn in SequenceFigure with invented rates. Moved from "not read by us". |
| Sussillo & Barak 2013 | not attempted (LOW) | Still unread; a "Not read" note in the Technical references (the method is described through Golub & Sussillo). |
| an unnamed GPFA paper | UNAVAILABLE (not identifiable from the records) | Not named; GPFA stays described through the benchmark's sentence. |
| Kafashan et al. 2021 (coordinator's note) | — | Not cited on this page: the 4651 rad⁻² and 48,000 figures belong to Neural Population Coding & Tuning Curves, not to this lesson. Nothing to change here. |

Every source tag now names its source and links to its entry: 13 bare "[source]" tags replaced.
