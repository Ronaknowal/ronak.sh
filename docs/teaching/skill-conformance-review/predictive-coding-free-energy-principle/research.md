# Predictive Coding & Free Energy Principle — design (stage 1, revised after round 40)

Topic id `predictive-coding-free-energy-principle`, module computational-neuroscience, section "Neural
Computation", row 32 (wave five), between Biologically Plausible Learning Rules (row 31) and Computational Models
of Memory (row 33). Stage 1: research and design only. Short name for programs and drawing classes: **`predcode`**,
classes `pc-*`; results file `src/learn/data/predcode-results.js`; programs in `public/learn-code/predcode/`. Review
port 7756. Pilots (all [ours], numpy only, development seed 1 and a few fixed seeds) are copied with their saved
outputs into `pilots/` beside this file; paper text dumps stay in the author's scratch folder (`scratchpad/n32/`) and
never enter the repository.

**Sharing check (skill: share, split or link).** The title appears once in `reader-order.js` (Neural Computation)
and once in `track-definitions.js` / `neural-expansion.js`. `grep -i "predictive coding|active inference|free
energy|prediction error"` over `src/learn/data/topics/` finds: contrastive.jsx and embedding-models-vector-db.jsx
(Contrastive *Predictive Coding*, the InfoNCE loss: a different idea that shares the name — one disambiguating
sentence and a link); the Boltzmann-machines lesson (free energy of an energy-based model, physics sense — linked
from the "not heat" box); computer-adaptive-testing-cat.jsx (a Kalman-shaped update, unrelated). No other module
lists a synonym. **Decision: one lesson, this module only.** Row 31 hands over "prediction-error networks
approximate backprop" (its research.md, lines 20–21 and its overlap table): this page owns it, in a marked deeper
section. Row 33 lists predictive coding as "none" in its overlaps; no link needed either way beyond Readiness.

**Catalogue promise** (`neural-expansion.js`, via `node scripts/build-curriculum-inventory.mjs`). Summary: "Explain
prediction-error models through a small inference example and distinguish them from broader free-energy and
active-inference claims." Outcomes: "Trace predictions, residuals and latent updates in a toy hierarchical model";
"State the assumptions separating predictive coding, variational free energy and active inference." Sequence:
infer a hidden cause from ambiguous observations → build predictions and residual messages → connect a simple
objective to iterative inference → introduce variational free energy without equating it to heat → distinguish
perception, learning and action formulations → evaluate evidence, competing models and falsifiability. Visual:
"hierarchical prediction-error message flow", question **"What changes when an unexpected observation arrives?"**,
interaction "change prior precision and observation noise and inspect latent and residual updates". Practice: "solve a
small predictive-inference example and critique a broad brain-theory claim"; success: "separates the mathematical
result, model assumption and empirical evidence". Misconceptions: variational free energy is not thermodynamic energy
consumed by the brain; a general theoretical framework is not a settled complete account of brain function. Sources
listed: Rao & Ballard 1999 (PubMed 10195184) and PMC2660582 (given in the catalogue for Friston 2008, Hierarchical models in the brain; corrected in the full pass, 30 Dec 2026: PMC2660582 is Friston & Stephan, Free-energy and the brain, and Hierarchical models in the brain is PMC2570625; see the full-pass source log). Review focus: "research primary formulations and serious empirical tests; distinguish
framework, implementation and explanatory claims." **Ownership (brief, wave five):** prediction-error networks and the
free-energy claim with its conditions; separate derivation, model and contested theory. All covered below.

Prerequisites (catalogue, exact titles): **Bayesian Inference & Conjugate Priors**; **Variational Inference**;
**Neural Population Dynamics & Latent-State Models**. All three are published (bayesian-inference-conjugate-priors.jsx;
variational-inference.jsx → VariationalReadingLesson; neuro-popdyn.jsx). Reused, linked, not re-taught: Bayesian
Inference section 7 ("Combine noisy measurements by precision"); Variational Inference sections 2 ("Build an
objective without the evidence") and 3 ("Inspect what a family loses"); State Estimation and System Identification
for Neural Dynamics section 3 ("One step of the filter: predict, then correct") and section 9 (surprises); Hebbian
Learning & Synaptic Plasticity section 2 ("What a synapse can see"). The topic note
`docs/teaching/topic-notes/predictive-coding-free-energy-principle.md` does not exist; UNASSIGNED.md holds nothing
for this topic.

Nothing on the page is a claim about a patient, a clinical outcome, a device's safety or a person's experience. Every
number is marked **[source]**, **[choice]** or **[ours]**, never mixed in one sentence. Every quantity carries its
unit: distances in metres, loudness in *horn units* (invented, 1 = the horn heard at 400 m), free energy in **nats**
(never joules), time in the network's own settle units (said once: "units of the nodes' time constant"), tones as
counts in a sequence.

## 1. The reader's question and its answer, in plain words

**Biology first (section 1 of the page).** The eye does not send the brain its raw light levels. Interneurons with an
antagonistic surround subtract "a weighted mean of the signals in neighbouring receptors" from the centre, as
Srinivasan, Laughlin & Dubs (1982) put it in their abstract, so that "the entire dynamic range of the interneuron can be
devoted to encoding a small range of intensities" [source: abstract]. Their theory predicts, and they report for the
fly's first-order interneurons, that "the inhibitory surround should become weaker and more diffuse at low intensities"
[source: abstract]. Retinal ganglion cells adjust that prediction "after a few seconds in a new environment" (Hosoya,
Baccus & Meister 2005, abstract) [source]. That is predictive coding in its first, uncontested sense: **send what you
did not expect.** Rao & Ballard (1999) carried it into cortex: "feedback connections from a higher- to a lower-order
visual cortical area carry predictions of lower-level neural activities, whereas the feedforward connections carry the
residual errors" [source: abstract]. Friston (2005) went further: perception and learning both minimise one quantity,
"the free energy induced by a stimulus" [source: abstract]; later, action too (Friston 2010, abstract: "accounts for
action, perception and learning").

**Question (opening).** *A cell that reports only what it did not expect: can a network of such cells work out a
hidden cause, learn the rules of its world and steer, using only signals each synapse can see? And when someone says
"the brain minimises free energy", which part is a proven piece of mathematics, which part is a model that could be
wrong, and which part is a contested theory?*

**Answer (plain; pilot numbers [ours], finals replace them).**
1. *Sending differences pays when the signal is predictable and the reading is clean.* Through a 3-bit channel, a
   ferry lookout's loudness readings (successive readings correlated .95) reconstruct with RMS error 0.061 when the
   prediction is subtracted first and 0.187 when sent raw [ours, pilot2]. With heavy wind noise on the readings
   (noise SD 2 against a signal SD of 1) the best prediction weight falls from .95 to .19 and the gain nearly
   vanishes (0.427 vs 0.434); keeping the clean-air weight is then *worse* than sending raw (0.537). This is
   Srinivasan's weaker surround at low light, reproduced in a toy, not measured.
2. *A network of prediction and error nodes settles on the single most probable cause* (the mode of the posterior),
   by following the slope of the log joint probability; no normalising integral is computed. In the ferry world it
   lands exactly on the grid's mode (3.036, 3.151, 3.624 hundred metres at three reading-noise levels) [ours, pilot3].
3. *The mode is not the mean.* With an inverse-square loudness rule the two differ (3.151 vs 3.408 at reading
   variance 0.2) and, over many crossings, the posterior mean has the smaller error (RMSE .880 vs .933 hundred metres
   at σ_y² = 1) [ours, pilot3]. The plain rivals — the prior alone (1.031), inverting the reading (3.61), a
   precision-weighted average after straightening the loudness rule at the prior mean (1.010) — lose to the mode at
   σ_y² = 1 [ours, pilot3]; the finals print where each wins.
4. *Settling takes time and can fail.* Settle time is set by the flattest direction of the landscape (time constant
   1.15 units in the three-level chain), the largest stable step by the steepest (2/3.88 = 0.515) [ours, pilot2]; with
   a precise reading and a fixed step the settling ran away in the ferry world (RMSE 13.1 hundred metres at reading
   variance 0.05, pilot3: a step-size failure, kept as a finding and repaired in the finals by a curvature-bounded step).
5. *Stacked levels compute the exact answer when everything is linear and Gaussian* (three-level chain: settled values
   equal Gaussian conditioning to 5 decimals; 𝓕 fell at every step) [ours, pilot2]. One Kalman-filter step
   (State Estimation, section 3) is the settled answer of a two-level predictive-coding network whose prior is the
   prediction.
6. *Free energy is a bound, in nats, not heat.* 𝓕 = −ln p(y) + KL(q ‖ posterior) ≥ −ln p(y). In the ferry world the
   ordering is −ln p(y) < best Gaussian q < Laplace q (Gaussian at the mode), and a q squeezed to a point drives 𝓕 to
   +∞ [ours; finals print the nats]. The point-estimate network therefore minimises 𝓕 *only after an infinite
   constant that does not depend on χ̂ is thrown away* [ours, derived, D5].
7. *That thrown-away constant is where local learning goes wrong.* The local, Hebbian rule for the prior's spread
   (the point rule, D6) settles where the spread equals the spread of the *settled estimates*, which are shrunk towards the
   prior. The settled answer is zero whenever the true spread is below three times the reading noise [ours,
   derivation D7, pilot1: true 1, 2, 3 → learned 0.0000; true 4 → 2.55 (theory 2.62); true 8 → 6.76]. A floor on the
   variance (σ² ≥ 1, [choice], our own rival) hides it; adding the posterior's own spread (the Laplace term, or exact EM) repairs it (0.977, 1.964, 2.953,
   3.943, 7.910) [ours]. Learning the loudness weight with the same point rule overshoots (true 2 → 5.1–5.6 after
   20,000 crossings, from three starts) where the counted rule gives 1.99 [ours, pilot2]: the same failure Oliviers,
   Bogacz & Meulemans (2024) report for their linear model ("PC's weight to ±∞") and attribute to using "the maximum
   a-posteriori estimate … instead of the full posterior distribution" [source].
8. *Prediction errors can carry the backprop signal.* In a small tanh network with its output held at the target, the
   settled errors give weight changes pointing along the backprop gradient (cosine .9985 for the first layer at every
   target distance tried; second layer .956 → .999 as the target comes closer) but at about half the size [ours,
   pilot3], as Whittington & Bogacz (2017) state "for certain parameters" [source: abstract].
9. *Acting on the error is a controller you already know.* A helmsman who turns to cancel the predicted-minus-heard
   loudness, while also updating the belief, ends at the same offset as a proportional controller with gain
   k_helm/(σ_χ² + σ_y²) (0.550, 1.000 at σ_χ² = 0.1, 1) [ours, pilot3]; the vaguer the prior, the more the agent
   "explains away" the push instead of steering against it. Baltieri & Buckley (2019) show PID control as a special
   case of active inference with linear generative models [source]. Where the two descriptions agree, the free-energy
   wording adds no prediction; the transient differs (largest gap 1.85 at σ_χ² = 10) because the belief lags.
10. *The evidence question is a design question.* A larger response to a rare tone is predicted by prediction error
    **and** by plain adaptation (our three response models: +0.21, +1.13, +1.13) [ours, pilot2]. Two designs separate
    them: the many-standards control (adaptation +0.00, the predictors +0.31) and a repetition inside an alternating
    sequence (adaptation −0.08, a predictor that counts tone frequencies −0.04, a predictor of transitions +1.13).
    Published tests come out mixed: single auditory neurons show a prediction-error component beyond adaptation that
    grows from midbrain to cortex in anaesthetised rats and awake mice (Parras et al. 2017) [source]; responses to
    sequence violations in macaque V1/V4 and human EEG were "nearly identical" to expected ones (Solomon et al. 2021,
    abstract) [source]; a review finds that "a significant contingent failed to replicate these effects" (Walsh et al.
    2020, §Hypothesis 1 summary) [source].
11. *Three layers of claim.* **Derivation** (true given its assumptions): 𝓕 bounds surprise; under a Gaussian model and
    a point or Laplace q, descending 𝓕 is exactly the prediction-error dynamics. **Model** (could be wrong, testable):
    cortex computes this with separate prediction and error populations in particular layers (Bastos et al. 2012
    propose a mapping) [source: abstract]. **Principle** (contested): any system that persists can be described as
    minimising free energy. Aguilera et al. (2022) find its assumptions hold "only … in a very narrow class" of linear
    systems [source]; Biehl, Pollock & Kanai (2021) "prove by counterexamples that the original free energy lemma, when
    taken at face value, is wrong" [source: abstract]. The page states the dispute and its conditions; it does not
    settle it.

**The honest limit, said in the opening.** Where you can afford it, the plain alternatives win at what they do: the
exact posterior on a grid beats the settled mode on squared error; the counted rule (store the readings, fit by maximum
likelihood) learns the spread and the weight correctly where the local point rule fails; a proportional controller is
the same thing as the linear active-inference loop at steady state, and settles faster. What predictive coding buys is a
**circuit with local signals** (each synapse sees only its two ends) that needs no normalising integral, and a
**message format** (send the residual) that saves range. The free-energy principle, as a theory of the whole brain,
is a framework whose general derivation is disputed and whose specific neural predictions are testable only one model
at a time.

**Simple rivals named unsoftened** (opening, every comparing section, answer, closing table, Readiness):
- residual coding: **send raw** (with the best range), **subtract the long-run mean**, and **the clean-air weight**
  (prediction weight fixed at its no-noise value);
- one cause: **the prior alone**, **invert the reading** (χ = y_pred⁻¹(y)), **the straightened average** (linearise the
  loudness rule at the prior mean, combine by precision), and the limit **the grid posterior** (exact in one dimension);
- learning: **the counted rule** (store all crossings, closed-form maximum likelihood / EM) and **the floor** (point
  rule with σ² ≥ 1);
- action: **proportional control** with the matched gain, and with its own best gain;
- evidence: **adaptation alone** (a tiring ear, no prediction) and **a frequency counter** (prediction without order).
If a rival draws or wins at a setting, the page says so there and in the answer.

**What the engineer does differently** (someone building a low-power sensor link, an inference circuit, a neuromorphic
model or an experiment). (1) Sends residuals over a link of limited range or bits, and sets the prediction weight from
the measured signal-to-noise ratio, not once for all conditions. (2) Treats a predictive-coding network as an iterative
MAP solver: budgets the settle time (flattest direction), bounds the step (steepest direction), and remembers that it
reports the mode. (3) Never learns a spread or a gain from point estimates alone: adds the posterior variance (or
samples), or at least checks against the counted rule. (4) Tunes a linear active-inference controller as the
proportional (or PID) controller it is. (5) In an experiment, does not read a mismatch response as prediction error
until adaptation is controlled (many-standards, cascade, or repetition-in-alternation designs) and says which
prediction (frequency or order) the design can tell apart. No claim about any patient, therapy or device.

## 2. The world: the ferry crossing in fog (all numbers invented)

A small ferry crosses a harbour in fog. The **pier's foghorn** blasts every half minute; its loudness heard on deck
falls with distance (inverse square: k_horn/χ², 1 horn unit at 400 m [choice]). The **lookout** at the bow hears each
blast (the reading y), muffled by gusts (reading noise σ_y²); the **mate** keeps the ferry's distance from the pier
(the hidden cause χ); the **skipper** holds the crossing plan (the level above: where the ferry should be by now,
χ_p, with a spread σ_χ² that says how far the log usually drifts). The lookout calls back through a **voice pipe** that
carries only a few loudness levels over the engine noise (the limited channel). Over many crossings the crew learns
how loud the horn is (k_horn) and how far the log drifts (σ_χ²). The **helmsman** steers against a cross-current to
keep the horn sounding as the plan expects (action). On some days a second horn on the **breakwater** blasts too; the
two alternate (pier, breakwater, pier, …) or the pier horn repeats; a crew member's **ear tires** of a horn heard
often (adaptation).

| ferry | nervous system / model | symbol |
|---|---|---|
| the ferry's distance from the pier | hidden cause (a latent variable) | χ (hundreds of m) |
| the skipper's plan and the log's usual drift | prior mean and variance | χ_p, σ_χ² |
| the loudness the plan predicts | prediction of the input | y_pred(χ) = k_horn/χ² |
| the loudness heard | sensory input (reading) | y (horn units) |
| gusts | sensory noise | σ_y² |
| "louder than expected" called back | prediction error (precision-weighted) | ε_y |
| "we are further out than planned" | prior error | ε_χ |
| the mate's running belief | value node, the estimate | χ̂ |
| the voice pipe with few levels | a channel of limited range, B bits | B |
| learning the horn and the drift | synaptic learning of a weight and a variance | k_horn, σ_χ² |
| the helmsman's turn | action | a_helm, gain k_helm |
| two horns, a tiring ear | oddball / alternation sequences, adaptation | (words) |

**Where the world stops** (on the page): a crew argues and knows the plan; nodes in a circuit only add, subtract and
multiply what reaches them; the crew's "horn units" are invented; distances in a real harbour do not have Gaussian
priors. The world is used for sections 1–7 and 9–10; section 8 (backprop) uses a plain small network.

Checked against "Worlds taken" in neuro-terms.md through row 38's block (dropped ruler, stairwell microphone, mug,
thumb and keyboard, jar, towing tank, speed bumps, darts, canal lock, telephone lines, shop clock, noticeboard, pinch
of salt, rain gun, hostel corridor and its smoke alarm, lantern and meters, coffee cart by a bus stop, same joke,
gallery, crowd wave, beacon keepers, knocks through the partition, shoe pod, swings, punchbag, choir, dining hall,
vault, rocking chair, newsroom (row 31), waiter (row 33) and the later wave-five blocks) and the repository:
"foghorn" nowhere; "ferry" only in passing (a ferry-bus table in compose-meta.jsx, an entry in entity-linking.jsx, a
reward in rl-contracts.jsx, an island link in ssl-theory.jsx); "fog" in pomdp.jsx (a courier at a signal lamp) and
propagation.jsx (a fog patch over a block in the crowd wave). **Clash risks for the coordinator:** N16's towing tank
(a boat; but a model hull and drag, no crossing, no sound); N12's smoke alarm and row 28's knocks (sound; but no
horn, distance or fog); the crowd wave's fog patch (a word only). Bus/timetable was considered and dropped (N18's
coffee cart stands by a bus stop on a bus timetable).

## 3. Story, section by section, with bridges and need

0. **Opening.** The retina's subtraction in one sentence; Rao & Ballard's sentence; Friston's claim; the question; the
   answer in brief, with the honest limit and rivals named; markers ([source], [choice], [ours]); "no claim about
   patients or devices"; first-pass route (sections 1–7 and 10–11; deeper: the step-size failure in 4, section 8,
   the expected-free-energy paragraph in 9, the many-standards subtlety in 10). F1 (the ferry). One sentence that
   Contrastive Predictive Coding (a training loss) is a different idea with the same name, linked. *Bridge:* first,
   why send a difference at all.
1. **Send what you did not expect.** F2 (centre–surround as prediction; schematic, says so; Srinivasan's abstract
   words; weaker and wider at low light). F3 (the coding chain: subtract prediction → limited channel → add it back;
   the receiver keeps a copy of the prediction). E1 results, rivals (send raw, subtract the mean, the clean-air
   weight); Hosoya 2005 in one sentence (the prediction adapts in seconds). Link Sampling, Aliasing & Quantization
   for bits (not re-taught). *Need:* residuals save range only if there is a prediction; *Bridge:* where does a
   prediction come from when the thing predicted is hidden?
2. **One hidden cause, one ambiguous reading.** F4 (the generative model drawn: plan → distance → loudness rule →
   reading with gusts; arrows say "generates"). Bayes on a grid (link Bayesian Inference & Conjugate Priors; not
   re-taught): prior, likelihood, posterior, mean and mode marked. Why a circuit cannot do this: the posterior is not
   Gaussian, and the normalising integral over all distances. *Need:* a way to
   find a good guess without the integral. *Bridge:* climb the log joint.
3. **Settling on the best guess: prediction and error nodes.** D1–D2 on the page: log joint, its slope, the two
   precision-weighted errors; F5 (the circuit: value node χ̂, error nodes ε_χ, ε_y, a tonic unit carrying χ_p, signs
   and strengths, what flows on each wire); F6 (the settling trace and the ball on the −log-joint curve). Scratch code:
   15 lines, Euler steps. **Lab A** (the catalogue's visual, one level): sliders σ_χ², σ_y², reading y; live prior,
   likelihood, posterior, mean, mode; settling trace and both errors. E2 numbers; rivals in a short table. *Bridge:*
   the guess is the mode; what does that cost, and how long does it take?
4. **Mode, not mean; and the time it takes.** E2: RMSE table (mode, mean [limit], prior, invert, straightened
   average) at three noise levels; mean wins on squared error, by how much. D3: settle time and step bound from the
   curvature. Deeper paragraph: a precise reading makes the network stiff; a fixed step ran away in the pilot (kept,
   shown, then repaired). *Bridge:* one level hears; a plan sits above it.
5. **Stacking levels: predictions down, errors up.** F7 (three levels: plan → distance → readings of two lookouts;
   predictions on feedback wires, errors on feedforward wires; beside it the proposed cortical mapping, superficial
   error cells sending up, deep cells sending predictions down, marked "proposed (Bastos et al. 2012), not settled").
   **Lab B** (the catalogue question "What changes when an unexpected observation arrives?"): step a surprising
   reading in, watch errors flash at the bottom and propagate, precision sliders per level. E3: exactness in the
   linear-Gaussian chain, 𝓕 falling monotonically. F8: Kalman's predict-then-correct mapped onto two PC levels (link
   State Estimation section 3; the surprise there is the error here). Rao & Ballard in one paragraph (simple-cell-like
   fields, end-stopping in error units; abstract words), no reproduction of their image experiment. *Bridge:* what
   objective were we descending, and why call it free energy?
6. **Free energy, without heat.** D4 (𝓕 = E_q[ln q − ln p(y, χ)] = −ln p(y) + KL ≥ −ln p(y)); link Variational
   Inference section 2 for the same identity as the ELBO (𝓕 = −ELBO). D5: with a point q, 𝓕 = −ln p(y, χ̂) + a
   constant that is +∞ [ours, derived] — the network descends the joint, not 𝓕 itself; with the Laplace q, 𝓕 adds
   ½ ln of the posterior variance. F9 (the bound as stacked bars; three q's drawn over the posterior). E5 numbers in
   nats. Box "Not heat": the name comes from the form U − TS of statistical physics with T = 1 and "energy" =
   −ln p(y, χ); units nats; nothing is burnt; the brain's metabolic energy is a separate quantity (link Neural Cell
   Biology for metabolism, the Boltzmann-machines lesson for the physics sense). *Bridge:* the dropped constant looks
   harmless during inference; during learning it is not.
7. **Learning with local rules, and what a point estimate gets wrong.** D6 (derived on the page: each update is
   error × activity, Hebbian; link Hebbian Learning, "what a synapse can see"); F10 (which synapse sees what). E4a:
   learning k_horn and σ_χ²; F11 (why the spread shrinks: cloud of true distances vs cloud of settled estimates; the
   map σ²_new against σ²_old with the diagonal; the two roots appear only past 3σ_y²). D7 (the threshold). Rivals:
   the counted rule, the floor; the repair (posterior-variance term = Laplace = EM in this model). E4b: the weight
   overshoot, and Oliviers et al. 2024's report and their sampling repair (Monte Carlo predictive coding) in one
   paragraph, words from their abstract. **Lab C** (deeper-optional placement after the core figure): true spread and
   reading noise on the saved grid only (no in-between values; see practice leak note). *Bridge:* the same local
   errors can also train a network on a task.
8. **Deeper: prediction errors as a teaching signal (the backprop link).** F12 (a 4-8-2 net with value and error
   nodes, output held at the target). E6: cosine and size ratio of the PC weight change against the backprop gradient
   on the same input, across target distances and 20 random nets. Whittington & Bogacz 2017 (abstract words);
   link Backpropagation & Automatic Differentiation and Biologically Plausible Learning Rules (row 31, weight
   transport: say plainly that this PC network still uses W_outᵀ on its error wires — the transport problem is not
   solved here). *Bridge:* so far the crew only listened; now it steers.
9. **Acting to make the prediction come true.** F13 (the loop: helm → ferry → reading → error → both belief and helm;
   the precision dial deciding the split) beside the block diagram of a proportional controller (same wiring). D8
   (steady state: offset = push × (σ_χ² + σ_y²)/k_helm). E7 table and trajectories; Baltieri & Buckley 2019 (abstract
   words). Deeper paragraph, words only: planning with *expected* free energy (Friston et al. 2017, abstract:
   "minimizing variational free energy" as the premise for action selection) — named, not computed, marked as beyond
   this page. *Bridge:* is any of this what neurons do? The theory has to predict something its rivals do not.
10. **What would show it: adaptation, prediction and the designs that tell them apart.** F14 (three sequence designs
    as tone timelines: oddball, many-standards, alternation with a repetition; deviant, standard, control marked).
    F15 (three response mechanisms: a tiring ear with cross-tiring, a frequency counter, a transition counter). E8
    contrasts with 95 % t intervals; **Lab D** (design selector, tiring strength, leak; bars per model). Then the
    published record, each with its conditions: Parras 2017 (anaesthetised rat and awake mouse, single and multi-unit,
    pure tones, cascade and many-standards controls; prediction-error index grows IC → MGB → AC and lemniscal →
    non-lemniscal; most of the mismatch is repetition suppression below cortex; table values checked on the page
    image in stage 2); Summerfield 2008 (fMRI, face area; repetition suppression smaller when repetitions are
    improbable); Todorovic & de Lange 2012 (MEG: repetition suppression at 40–60 ms, expectation suppression at
    100–200 ms); Horváth & Winkler 2004 (repetition negativity in ever-changing sequences, its three interpretations);
    Keller et al. 2012 (mouse V1 layer 2/3: mismatch between actual and expected visual flow during locomotion);
    Kok et al. 2012 (expected stimuli: lower amplitude, better decoding in V1, fMRI); Solomon et al. 2021 (macaque
    V1/V4 spikes and LFP, human EEG: violations nearly identical); Walsh et al. 2020 (review: mixed, global measures
    more often positive than direct recordings). *Bridge:* so what kind of claim is "the brain minimises free energy"?
11. **Derivation, model, principle.** F16 (the claim ladder: three rungs, an example on each, what would test each, and
    the status: proven given assumptions / testable and partly tested / disputed). Aguilera et al. 2022 (linear
    stochastic systems: the required structure "only arises in a very narrow class of systems, requiring stringent
    conditions such as fully symmetric agent-environment interactions"), Friston's reply (title only, no abstract:
    "Very particular"), Biehl et al. 2021; Friston 2010's unification claim in his words. Keller & Mrsic-Flogel 2018:
    how predictive processing "could be falsified experimentally" (abstract). What the engineer does differently.
12. **Answer, closing table, practice, further learning, references, Readiness.** Links on: Computational Models of
    Memory; Neuromorphic Computing; Closed-Loop Brain-Computer Interfaces (planned; prediction in decoders);
    Spectral and Time-Frequency Analysis (the oscillation claims of predictive coding are left there and to Neural
    Oscillations & Attention).

## 4. Overlaps (taught there, reminded here, new here)

| idea | taught where | here |
|---|---|---|
| Bayes' rule, prior × likelihood, precision-weighted combination | Bayesian Inference & Conjugate Priors (sections 1–2, 7) | reminded in two sentences, linked; **new**: a circuit that finds the mode without the integral |
| ELBO, KL, the evidence bound, what a family loses | Variational Inference (sections 2–3) | linked; identity restated once as 𝓕 = −ELBO; **new**: point and Laplace q, the dropped constant, its effect on learning |
| hidden state, Kalman predict/correct, surprise (innovation) | State Estimation (sections 2–3, 9) | linked; **new**: the Kalman step as settled two-level PC (one figure, one check) |
| latent dynamics, held-out evaluation | Neural Population Dynamics & Latent-State Models | linked as the source of "a model with a hidden cause"; not used further |
| locality, Hebbian products, what a synapse sees | Hebbian Learning & Synaptic Plasticity (sections 2–3) | reminded; **new**: error × activity rules derived from 𝓕 |
| backprop, weight transport, feedback alignment | Backpropagation & Automatic Differentiation; Biologically Plausible Learning Rules (row 31) | linked; **new** (owned here by row 31's handover): PC errors approximate the backprop update |
| bits, quantisation, range | Sampling, Aliasing & Quantization in Neural Recordings | reminded in one sentence; **new**: subtract a prediction before quantising |
| adaptation, repetition suppression as measurement | Plasticity, Sensory Systems & Motor Systems; Spike Trains… | linked; **new**: adaptation as the rival in a design |
| experimental unit, controls, power | Neuroscience Experimental Design… (N13) | linked for "what counts as a control" |
| psychometric detection | Psychophysics and Signal Detection (N14) | not used |
| oscillation bands as messages | Neural Oscillations & Attention (row 27) | one sentence, linked; not tested here |
| attractors, energy settling | Firing-Rate Models (row 24); row 31's E_net | one sentence: PC settling is descent on a log joint, not the Hopfield energy |
| Contrastive Predictive Coding (InfoNCE) | Contrastive learning lessons | disambiguation sentence only |

## 5. Derivations, with conditions

- **D1 the log joint and its slope.** ln p(y, χ) = −(χ − χ_p)²/(2σ_χ²) − (y − y_pred(χ))²/(2σ_y²) + const.
  d/dχ = −ε_χ + ε_y y_pred′(χ), with ε_χ = (χ − χ_p)/σ_χ² and ε_y = (y − y_pred(χ))/σ_y² [derived on the page]. Gradient
  ascent dχ̂/dt = ε_y y_pred′(χ̂) − ε_χ. Conditions: Gaussian prior and reading noise; y_pred differentiable; the network
  finds a *local* maximum (a mode) from its start.
- **D2 error nodes that compute themselves.** dε_χ/dt = χ̂ − χ_p − σ_χ² ε_χ settles at ε_χ = (χ̂ − χ_p)/σ_χ²; similarly ε_y.
  The circuit with separate value and error nodes is the one Oliviers et al. 2024 write (their eqs. 14–15).
  Condition: error nodes faster than the value node, or the joint system stable; our own observation (finals): with
  error nodes the network settles more slowly and can overshoot.
- **D3 settle time and step bound (linear-Gaussian case).** The curvature of −ln p(y, χ) (its second derivative; a matrix with several levels) is constant;
  Euler steps converge iff dt < 2 / (largest curvature eigenvalue); the slowest error decays at the smallest one. Nonlinear case: the same with
  the local curvature; near steep parts of k_horn/χ² the curvature grows, hence the pilot's run-away at σ_y² = 0.05.
  Finals use dt = min(0.01, 0.5/curvature at the current χ̂) and report the count of settles that needed the bound.
- **D4 the free-energy identity.** For any density q(χ): 𝓕(q) = ∫ q ln q − ∫ q ln p(y, χ) = −ln p(y) + KL(q ‖ p(χ|y)).
  Since KL ≥ 0, 𝓕 ≥ −ln p(y) with equality iff q is the posterior. Condition: none beyond q being a density with
  the posterior's support. (Some texts write the sign-flipped quantity; the page uses 𝓕 for the free energy itself
  and says so.)
- **D5 point and Laplace q.** q = δ(χ − χ̂): −∫ q ln q = −∞, so 𝓕 = −ln p(y, χ̂) + a constant that is +∞ and
  independent of χ̂ [ours, derived]; minimising over χ̂ is D1's ascent. Laplace q = Gaussian at χ̂ with variance 1 /
  curvature: 𝓕 ≈ −ln p(y, χ̂) − ½ ln(2πe / curvature); in the
  linear-Gaussian model this is exact.
- **D6 local learning rules.** ∂/∂χ_p of ln p(y, χ̂) = ε_χ; ∂/∂σ_χ² = ½(ε_χ² − 1/σ_χ²); ∂/∂σ_y² = ½(ε_y² − 1/σ_y²); for
  y_pred = k_horn h(χ): ∂/∂k_horn = ε_y h(χ̂) [derived on the page]. Each is a product of the two ends' activities
  (and, for variances, the synapse's own weight). Conditions: parameters change slowly against settling; the gradient
  is taken at the settled χ̂ (that is the point-q assumption).
- **D7 why the point rule loses the spread (ours).** Linear-Gaussian, y = χ + noise, χ_p known, σ_y² known, true prior
  variance s². Settled χ̂ − χ_p = σ_χ²/(σ_χ² + σ_y²) (y − χ_p); the rule settles where σ_χ² = ⟨(χ̂ − χ_p)²⟩ =
  σ_χ⁴ (s² + σ_y²)/(σ_χ² + σ_y²)². Dividing by σ_χ² (for σ_χ² > 0) and expanding (σ_χ² + σ_y²)² = σ_χ²(s² + σ_y²)
  gives (σ_χ²)² + (σ_y² − s²) σ_χ² + σ_y⁴ = 0, so σ_χ² = [(s² − σ_y²) ± √((s² − 3σ_y²)(s² + σ_y²))]/2, real only if
  s² ≥ 3σ_y². Below that, 0 is the only
  resting point; above, the larger root is stable and lies below s² (s² = 4σ_y²: 2.618σ_y²). With the Laplace term
  the rule rests at ⟨(χ̂ − χ_p)²⟩ + posterior variance, whose root is s² exactly (EM). Conditions: linear reading,
  known χ_p and σ_y², batch average (online noise around it), stage 2 re-derives the quadratic symbolically in the
  check program (solved by hand and checked numerically; the review's hand check agrees: 0 and the larger root
  stable, the smaller unstable; 2.618 at s² = 4σ_y², 6.854 at 8σ_y²) and the page prints the threshold only after
  the shipped check confirms the roots. Marked [ours, derived].
- **D8 the active-inference loop (linear, noiseless reading).** Belief: dχ̂/dt = (y − χ̂)/σ_y² − (χ̂ − χ_goal)/σ_χ²;
  action: da/dt-free form a_helm = −k_helm ε_y; world: dx/dt = a_helm + push. At rest ε_y = ε_χ ⇒ χ̂ = x σ_χ²/(σ_χ² +
  σ_y²), ε_y = x/(σ_χ² + σ_y²), so offset x = push (σ_χ² + σ_y²)/k_helm: a proportional controller with gain
  k_helm/(σ_χ² + σ_y²). Conditions: linear world, goal encoded as the prior mean, action sees ε_y directly (the
  "reflex" form); the transient differs because χ̂ lags.
- **D9 the three response models (ours, each a [choice]).** Adaptation: each tone k has a freshness that a tone uses up
  by a share (the share a tone uses, for its own tone; that share times the cross share for the others), recovering with time constant τ (in tones); response = freshness before the
  tone. Frequency counter: leaky counts of tones, response = Euclidean length of (one-hot tone − predicted shares), fixed
  now for all contrasts (round 40); one deeper sentence says that with a sum of absolute errors the frequency
  counter's many-standards contrast is 0 [ours, derived]; no second measure is run. Transition
  counter: leaky counts of (previous → next), same response. Expected signs in the alternation design follow from the
  definitions (D9 worked on the page for one repetition).

## 6. Experiment plan, fixed before the finals

Programs: `public/learn-code/predcode/`: `world.py` (ferry world, loudness rule, priors), `onecause.py` (grid posterior,
settling, rivals), `chain.py` (hierarchy, Kalman check), `freeenergy.py`, `learning.py` (point rule, floor, Laplace,
counted rule), `backprop_link.py`, `action.py`, `sequences.py`, `residual.py`, one merged results JSON, `check_claims.py`.
numpy only. **Worlds**: development seed 1 (pilots); finals on seeds **3201–3220** (100 × row + run); tuning seeds
**101–110** where a setting is searched (range in E1; leak and tiring settings are swept, not tuned). Every run's
settings in its output file name. **Budget: 20 processor minutes** for the finals (pilots so far about 4 minutes, not
counted); stop and ask at 16; calls under 590 s through small.sh; one final world timed first.

- **E1 residual coding.** AR(1) deviations of loudness around a mean of 3 horn units (correlation of successive
  readings, in words, ∈ {.5, .95}, SD 1), reading noise σ_n ∈ {0, 0.5, 1, 2}, B ∈ {3, 5} bits (round 40 cut), 20,000 readings. Arms: send raw (range and
  offset searched on tuning seeds), subtract the long-run mean, closed-loop residual with the clean-air weight (= the correlation),
  closed-loop residual with the weight tuned (grid 0…1 by .01, tuning seeds). Each arm gets the same range search.
  Score: RMS reconstruction error of the reading and of the clean signal. Lines (fixed now): R1 at correlation .95, σ_n = 0,
  B = 3: tuned residual ≤ 0.5 × raw error in 20/20 (pilot 0.33); R2 the tuned weight falls monotonically with σ_n at
  each correlation in 20/20 (Srinivasan's direction; pilot .95, .76, .48, .19); R3 at σ_n = 2, correlation .95, the clean-air weight is
  worse than raw in ≥ 18/20 (pilot 0.537 vs 0.434). Printed beside: "bits saved" = bits raw needs to match the tuned
  residual's error. What could come out otherwise: at correlation .5 the gain may be within noise — the page says "no gain".
- **E2 one cause.** Ferry world, χ_p = 4, σ_χ² = 1 (hundreds of metres), σ_y² ∈ {0.05, 0.2, 1} horn units², 2,000
  crossings per level per seed (true χ drawn from the prior, truncated at 0.5). Arms: settled mode (curvature-bounded
  step, 30 units), the grid posterior mean (limit, 0.3–12 on 120,001 points), the prior alone, invert the reading
  (capped at 12), the straightened average. Lines: M1 settled mode within 0.001 of the grid mode in ≥ 99.5 % of
  crossings (failures counted and printed); M2 posterior mean's RMSE below the mode's at every σ_y² (expected by
  definition; the ratio is the reported quantity); M3 the fixed-step arm (dt = 0.005) is also run and its run-away
  count printed (pilot: run-aways at σ_y² = 0.05). Rival ranking printed per level, no line on it.
- **E3 hierarchy.** 20 random linear-Gaussian chains (3 levels; 2–8 readings; variances log-uniform 0.25–4). Line H1:
  settled values equal Gaussian conditioning within 1e-6 in 20/20; H2: 𝓕 non-increasing at every step with dt below
  the bound in 20/20, and a dt of 1.2 × the bound diverges in 20/20; H3: one Kalman step (scalar random walk, State
  Estimation's notation) equals two-level settled PC within 1e-9 on 20 draws.
- **E4 learning.** (a) spread: true s² ∈ {0.5, 1, 2, 3, 4, 8} × σ_y² (σ_y² = 1), 20,000 crossings online (η = 0.002
  [choice], also 0.0005 and 3 × length to check settling), start σ_χ² ∈ {0.5, 1, 4}. Arms: point rule, floor (σ² ≥ 1),
  Laplace rule, counted rule. Lines: L1 point rule ends below 0.05 for every s² < 3 in 20/20 seeds and every start;
  L2 point rule within 10 % of D7's larger root for s² ∈ {4, 8}; L3 Laplace rule and counted rule within 5 % of s² in
  20/20; L4 floor ends at 1.00 ± .05 for s² < 3 (hides the failure). (b) weight: y = k_horn χ + noise with k_horn = 2,
  then the ferry rule with k_horn = 16; point rule vs Laplace rule vs counted rule; line L5: point rule ends above
  1.5 × true in 20/20 at 20,000 and is printed at 60,000 crossings (grows or settles: whichever comes, the page says
  it); L6 counted rule within 5 %.
- **E5 free energy.** One-cause problem in the ferry world (χ_p = 4, σ_χ² = 1, reading y = 16/9, σ_y² = 0.2): −ln p(y) on the grid, 𝓕 for point (reported as +∞), Laplace, best Gaussian (grid search, then
  refined), widths 0.05 and 0.01. No line: the identity is checked (𝓕 − (−ln p(y)) = KL computed separately, equal
  within 1e-6).
- **E6 backprop link.** 20 random 4-8-2 tanh nets, inputs N(0,1), target offset × {1, 0.1, 0.01}, settle 4,000 steps
  dt 0.05 (convergence checked). Print cosine and norm ratio per layer, median and range. Line B1: first-layer cosine
  ≥ .99 at offset 0.01 in 20/20. Equal-variance assumption stated; a run with output variance 0.1 × hidden is
  printed too (Whittington & Bogacz's "certain parameters", abstract).
- **E7 action.** Linear loop, push 1 from t = 1, σ_y² = 1, σ_χ² ∈ {0.1, 0.3, 1, 3, 10}, k_helm = 2, run 100 units.
  Arms: active inference, P control with matched gain k_helm/(σ_χ² + σ_y²), P control with gain 2 (the engineer's
  choice), all with reading noise 0 and 0.1. Lines: A1 steady offsets equal within 1 % (noise 0); A2 the largest
  path gap grows with σ_χ² (printed; pilot .003, .134, 1.85); A3 time to 90 % of the steady offset for each arm.
- **E8 sequences.** 20,000 tones per design per seed: oddball (deviant share .1), many-standards (10 tones,
  equiprobable), alternation with repetition share .1. Three models × sweep: adaptation: the share a tone uses ∈ {.2, .4, .6}, τ ∈ {1, 3,
  10} tones, the cross share ∈ {0, .3, .6, .9}; counters' leak ∈ {.8, .9, .95, .99}. Contrasts: DEV − STD (oddball), DEV − CTR,
  repetition − change, each with a 95 % t interval over the 20 seeds. Lines: S1 all three models give DEV − STD > 0
  at every setting; S2 adaptation's repetition − change < 0 at every setting with c < 1, the transition counter's > 0
  at every leak; S3 adaptation's DEV − CTR within ±0.02 at every setting (pilot −0.001); the frequency counter's
  repetition − change printed (pilot −0.04). What could come out otherwise: frequency-dependent cross-tiring (tones
  closer in pitch tire each other more) can make DEV − CTR non-zero for adaptation; a sweep with distance-dependent c
  is run and printed (this is exactly why Parras et al. used evenly spaced tones and two controls).
- **Step check (module rule).** E2, E3, E7 rerun at dt/2; any conclusion that changes is said plainly.

### Code on the page: scratch route and library route

| mechanism | scratch (shown, explained) | library / ordinary tool route | bridge check |
|---|---|---|---|
| settle on the mode | `onecause.py`: Euler steps on χ̂ with the two errors (15 lines) | `scipy.optimize.minimize_scalar` on −ln p(y, χ) (the ordinary way to find a mode) | both give the grid mode within 0.001 |
| exact posterior (the limit) | grid with log-sum-exp normalisation | `scipy.integrate.quad` for p(y) | ln p(y) agree within 1e-6 |
| hierarchy | `chain.py` settling loop | `numpy.linalg.solve` (Gaussian conditioning) | within 1e-6 (H1) |
| free energy | grid integral of q ln q − q ln p | closed form for Gaussian q where available | KL computed both ways |
| learning | online point / Laplace rules | closed-form maximum likelihood (`numpy.var`) | L3, L6 |
| residual coding | closed-loop coder with its own quantiser | none (numpy) | raw arm at w = 0 equals plain quantisation |
| sequences | three response models | none | hand-worked repetition example (D9) |
scipy 1.16.2 is installed (checked 27 Dec).
No neural-simulation package is used (brief: brian2, nengo absent).

## 7. Pilot numbers (all [ours]; programs and outputs in pilots/; development seeds only)

- pilot1 (rerun 27 Dec after round 40, spread learning only, σ_y² = 1): true 1, 2, 3, 4, 8 → point rule 0.0000,
  0.0000, 0.0000, 2.551, 6.762; EM 0.977, 1.964, 2.953, 3.943, 7.910.
- pilot2 (rerun 27 Dec after round 40; free-energy part now on the ferry problem; range grid 24 instead of 48): E1
  table (correlation .95): σ_n 0 / .5 / 1 / 2 → tuned weight .95 / .76 / .48 / .19; 3 bits raw .187 / .204 / .277 /
  .433, tuned residual .061 / .140 / .242 / .427, clean-air .061 / .146 / .272 / .537. E3: exact (10.96296, 11.2037)
  = PC; 𝓕 monotone; curvature eigenvalues .87, 3.88. E5 (ferry, χ_p 4, σ_χ² 1, y 16/9, σ_y² 0.2): −ln p(y) 1.3093,
  best Gaussian 1.4002 (m 3.38, s .42), Laplace 1.5998 (mode 3.151, sd .425), width .05 → 3.046, .01 → 4.649. E4b:
  k_horn true 2 → point rule 5.11, 5.17, 5.61 from starts .5, 2, 4; counted 1.991. Action (first form) and
  sequences: adaptation +.212 / −.001 / −.084; frequency counter +1.129 / +.308 / −.039; transition counter +1.127 /
  +.306 / +1.132 (DEV − STD / DEV − CTR / repetition − change).
- pilot3 (ferry, χ_p = 4, σ_χ² = 1, true 3, y = 1.78): σ_y² .05 / .2 / 1 → mean 3.096 / 3.408 / 3.883, mode = settled
  3.036 / 3.151 / 3.624, SD .214 / .540 / .849; 90 % settled by t = 0.14 / 0.62 / 2.09. RMSE over 300 crossings at
  σ_y² = 1: mode .933, mean .880, prior 1.031, invert 3.61, straightened 1.010; at .2: mode 1.52 (contains run-aways),
  mean .630; at .05: mode 13.1 (run-away with fixed dt), mean .381 — the step-size fault to be repaired. Backprop
  link: cosine W1 .9985 at offsets 1, .1, .01; W2 .956, .9985, .9989; size ratio W1 .519. Action: steady AI = P
  (0.550, 1.000); Sp = 10 not settled by 30 units (4.72 vs 5.47 for P); largest path gap .003, .134, 1.851.

**Changed after the pilots, stated here so the page can say it:** the fixed settling step is replaced by a
curvature-bounded step (the fixed-step arm is kept and its failures printed, brief rule "if the world is changed after
a pilot, say what the first version showed"). Nothing in the world was changed.

## 8. Drawings — everything the page explains (labelled, at first explanation, before any plot)

Module style: charcoal and amber, no green; original SVG; anatomy schematic and said so. Colour contract for the whole
page: **amber = prediction** (top-down, the expected), **charcoal = what arrived** (readings), **a third neutral
(slate) = error / residual**, kept through F3, F5, F7, F12, F13 and the labs; selection by outline, not hue; every
wire labelled in text as well.

| # | what it shows (the thing itself) | place |
|---|---|---|
| F1 | the ferry world: pier and its horn, breakwater horn, ferry at 300–400 m with labelled distance, fog band, lookout, mate, skipper, helmsman, voice pipe; what each stands for, in a legend | opening |
| F2 | retina schematic: receptor row, a centre cell, surround cells, weighted mean = prediction, centre − prediction = output; output range bar raw vs residual; low light: surround weaker and wider (Srinivasan's prediction, schematic) | §1 |
| F3 | the coding chain as a signal path: reading → − prediction → limited channel (B levels, range R) → + prediction → reconstruction; the receiver's copy of the predictor; where noise enters | §1 |
| F4 | the generative model: plan (χ_p, σ_χ²) → distance χ → loudness rule k_horn/χ² → + gusts → reading y; arrows labelled "generates" | §2 |
| F5 | the circuit: value node χ̂, error nodes ε_χ and ε_y, tonic unit (strength χ_p), self-connections σ_χ², σ_y², the y_pred and y_pred′ paths; sign of each wire; what value travels on each | §3 |
| F6 | landscape: −ln p(y, χ) against χ with the ball descending; the settling trace χ̂(t), ε_χ(t), ε_y(t) below on the same time axis | §3 |
| F7 | three levels: plan → distance → two lookouts; predictions down (amber), errors up (slate); beside it the cortical laminar proposal (superficial error cells up, deep prediction cells down) marked "proposed" | §5 |
| F8 | Kalman predict-then-correct mapped onto two PC levels: predicted state = prior node, surprise = reading error, gain = precision ratio | §5 |
| F9 | the bound: stacked bars −ln p(y) and KL making 𝓕; three q's (point, Laplace, best Gaussian) drawn over the posterior | §6 |
| F10 | learning: which synapse sees which two activities (error × value) for k_horn and σ_χ²; a "dashed box" around what is local (row 29's convention) | §7 |
| F11 | why the spread shrinks: cloud of true distances vs cloud of settled estimates; the fixed-point map σ²_new vs σ²_old with the diagonal, at s² below and above 3σ_y² | §7 |
| F12 | 4-8-2 network with value and error nodes, output held at the target, error wires using W_outᵀ | §8 |
| F13 | the action loop (helm → ferry → reading → error → belief and helm; precision dial) beside a proportional-controller block diagram | §9 |
| F14 | sequence designs as tone timelines; deviant, standard, control marked; what each control holds equal | §10 |
| F15 | the three response mechanisms drawn: freshness pools with cross-tiring; a frequency counter; a transition table | §10 |
| F16 | the claim ladder: derivation / model / principle, an example, the test, the status | §11 |

Plots (after their drawings): posterior with mean and mode (§2), RMSE bars (§4), chain convergence (§5), 𝓕 bars
(§6), spread trajectories and the threshold curve (§7), cosine table (§8), offset and path plots (§9), contrast bars
with intervals (§10), residual-coding error against bits (§1).

## 9. Labs (play at once, controls under the drawing they change; built from saved finals or exact formulas)

- **Lab A — one cause** (§3; the catalogue's visual at one level). Controls: σ_χ², σ_y², reading y (three sliders).
  Live: prior, likelihood, posterior on a grid computed in the page (exact formula, cheap), mean and mode marked, the
  settling trace (Euler, bounded step) and both error traces; readouts with units. Fixture check: y at the prior's
  prediction gives zero errors and no movement; σ_y² large gives χ̂ ≈ χ_p; small gives χ̂ ≈ invert.
- **Lab B — messages in the hierarchy** (§5; the catalogue question). Controls: precision of each level (two sliders),
  a "send a surprising reading" step and reset. Live: node values and error magnitudes on F7's geometry, flashing at the
  bottom and moving up; a small trace. Linear-Gaussian, exact settled values shown beside the network's.
- **Lab C — learning the spread** (§7). Controls: true spread among the saved grid values {0.5, 1, 2, 3, 4, 8} × σ_y²,
  rule (point / floor / Laplace). Shows the saved trajectories (finals) and the map of F11. No continuous slider (leak
  rule for practice P3).
- **Lab D — telling adaptation from prediction** (§10). Controls: design (three buttons), tiring share U, leak (two
  sliders on the saved sweep grid). Bars: response to the deviant / repeat and to its comparison, for the three
  models, with intervals from the saved finals.
Every slider is swept to both ends in stage 2 (no line through a label, no off-frame mark without its marker).

## 10. Practice (answers not in the body; leak check in stage 2 over body, captions, labels, outputs and lab states)

- **P1 (by hand).** A linear one-cause problem: prior mean 5, prior variance 2, reading = cause + noise of variance 0.5,
  reading 7. Find the settled value and both errors; check that the errors balance. (The body uses only the nonlinear
  ferry rule and the three-level chain with other numbers.)
- **P2 (stability).** For a two-level chain with given variances, compute the largest stable step and the settle time;
  then run `chain.py` with a step 10 % above the bound and describe what happens.
- **P3 (the spread).** With reading variance 1, true spread 5: where does the point rule rest, and what does the Laplace
  rule give? (5 is not on the page's grid, not in Lab C, not in any output.)
- **P4 (design critique).** A study reports larger responses to rare tones in an oddball and concludes "prediction
  error". Which control would you add, what would each of adaptation, a frequency counter and a transition counter
  predict in it, and which outcome would support the claim? Open answer with criteria.
- **P5 (claim critique).** Take the sentence "The brain minimises free energy, so attention is precision." Mark which
  part is a derivation, which a model, which a principle; name one observation that would count against the model
  part. Open answer with criteria.
- **P6 (code).** Change `learning.py`'s weight rule to include the posterior-variance term for k_horn and compare with
  the counted rule. (Solution run once in stage 2 before printing.)

## 11. Symbols (block "Proposed by row 32" in neuro-terms.md)

Taken over: χ (N20's sense, a hidden state; row 23 uses bold χ_t for vectors in time, here a scalar hidden cause with
hat χ̂ for its estimate), y (N7's output; a reading), dt (simulation step), η_syn (row 29), W_in, W_out in §8 (rows 30/31), "local" and the dashed box (row 29). Gave way: φ
is N7's (phase), so the estimate is **χ̂**; θ is the threshold (N9, N10), so the loudness weight is **k_horn**; F is N4's flow, so
free energy is **𝓕** (script); e is N5's, so prediction errors are **ε_y, ε_χ** (row 31's ε_settle is a different,
subscripted name); Π is N4's, so precision is written 1/σ² and the word; g is N2's, so the generative rule is
**y_pred(χ)**; λ is N3's, so eigenvalues stay in words; u is N5's, so the reading is y not u; resources of row 33 are
x_av, so the tiring ear's "freshness" has no symbol.

| word / symbol | meaning |
|---|---|
| **χ, χ̂** | hidden cause (the ferry's distance, hundreds of m); the network's settled estimate (value node) |
| **χ_p, σ_χ²** | prior mean and variance (the plan and the log's drift) |
| **y, y_pred(χ), σ_y²** | reading (horn units), its prediction, reading-noise variance |
| **ε_y, ε_χ** | precision-weighted errors: (y − y_pred(χ̂))/σ_y², (χ̂ − χ_p)/σ_χ² |
| **k_horn** | the loudness weight (horn units × (hundreds of m)²) |
| **𝓕** | variational free energy, nats |
| **B** | bits per reading on the channel (N8's B, same sense) |
| **a_helm, k_helm** | action and its gain |
| the point rule / the Laplace rule / the floor / the counted rule | learning arms (the local rule at the settled estimate; with posterior variance; σ² ≥ 1 [choice]; closed-form maximum likelihood on stored readings) |
| send raw / subtract the mean / the clean-air weight / tuned residual | residual-coding arms |
| the prior alone / invert the reading / the straightened average / the grid posterior | one-cause rivals (the last a limit) |
| adaptation alone / the frequency counter / the transition counter | response models |
| derivation / model / principle | the three kinds of claim (always these words) |

## 12. Prerequisites and links

Prerequisites (exact catalogue titles, unchanged): Bayesian Inference & Conjugate Priors; Variational Inference; Neural
Population Dynamics & Latent-State Models. State Estimation is not added (round 40: already a prerequisite of Population Dynamics); it is linked in §5. Links in the text: Hebbian Learning & Synaptic Plasticity; Biologically
Plausible Learning Rules (Feedback Alignment, Equilibrium Propagation); Backpropagation & Automatic Differentiation;
Sampling, Aliasing and Quantization in Neural Recordings; Neuroscience Experimental Design, Pseudoreplication and
Statistical Power; Plasticity, Sensory Systems & Motor Systems; Neural Cell Biology (metabolism, for "not heat");
Boltzmann Machines (physics sense); Contrastive learning lesson (name clash); Neural Oscillations & Attention.
Links out (Readiness): Computational Models of Memory (Working, Episodic, Semantic); Neuromorphic Computing;
closed-loop decoding lessons (planned, "(planned)" where no page file exists). Every link checked against page files in
stage 2.

## 13. Claim ledger (how each source was read)

| claim on the page | source | how read |
|---|---|---|
| centre–surround as prediction; dynamic range; weaker, more diffuse surround at low intensity; fly interneurons | Srinivasan, Laughlin & Dubs 1982, Proc R Soc B 216:427–459 | abstract (Europe PMC record) |
| retinal receptive fields change in seconds, improving predictive coding | Hosoya, Baccus & Meister 2005, Nature 436:71–77 | abstract |
| feedback carries predictions, feedforward residual errors; simple-cell fields; end-stopping in error units | Rao & Ballard 1999, Nat Neurosci 2:79–87 | abstract (Europe PMC) |
| cortical responses as free-energy minimisation | Friston 2005, Phil Trans R Soc B 360:815–836 | abstract only (full text 500 twice) |
| free energy accounts for action, perception, learning; unification claim | Friston 2010, Nat Rev Neurosci 11:127–138 | abstract |
| error-node circuit (value and error nodes, local updates at the settled estimate) | Oliviers, Bogacz & Meulemans 2024 (eqs. 14–15) | full text |
| PC learns poor generative model, weight to ±∞; cause: MAP estimate instead of full posterior; Monte Carlo PC repair | Oliviers, Bogacz & Meulemans 2024, PLoS Comput Biol (PMC11524488) | full text, §2.3 and Methods eq. 19 |
| PC approximates backprop with local Hebbian plasticity "for certain parameters" | Whittington & Bogacz 2017, Neural Comput 29:1229–1262 | abstract |
| PID control as active inference with linear generative models; precision as tuning | Baltieri & Buckley 2019, Entropy 21:257 (PMC7514737) | full text, abstract, §4.1, §6 |
| active inference as a process theory (MDP, phenomena list) | Friston et al. 2017, Neural Comput 29:1–49 | abstract |
| canonical microcircuit mapping | Bastos et al. 2012, Neuron 76:695–711 | abstract (full text 500) |
| FEP assumptions narrow in linear systems | Aguilera, Millidge, Tschantz & Buckley 2022, Phys Life Rev 40:24–50 (PMC8902446) | full text, highlights and conclusion |
| reply | Friston 2022, Phys Life Rev, "Very particular" | title only (no abstract); no claim attached |
| free energy lemma wrong at face value; Markov blanket definitions differ | Biehl, Pollock & Kanai 2021, Entropy 23:293 (PMC7997279) | abstract |
| PE grows along auditory hierarchy; cascade and many-standards controls; iPE values in prose | Parras et al. 2017, Nat Commun 8:2148 (PMC5732270) | full text (results, Table 1 read from XML: **values to be checked on the page image before printing**) |
| expectation-related effects mixed; adaptation as rival for RS; 10× backward projections claim | Walsh et al. 2020, Ann NY Acad Sci 1464:242–268 (PMC7187369) | full text, summaries of hypotheses 1–4, discussion |
| violations nearly identical in macaque V1/V4 and human EEG | Solomon et al. 2021, Cereb Cortex 31:3136–3152 | abstract (full text 500) |
| RS reduced when repetitions improbable | Summerfield et al. 2008, Nat Neurosci 11:1004–1006 | abstract |
| RS 40–60 ms vs expectation 100–200 ms | Todorovic & de Lange 2012, J Neurosci 32:13389–13395 | abstract (full text 500) |
| repetition negativity; three interpretations | Horváth & Winkler 2004, Neurosci Lett 368:157–161 | abstract |
| sensorimotor mismatch in mouse V1 L2/3 | Keller, Bonhoeffer & Hübener 2012, Neuron 74:809–815 | abstract |
| how PP could be falsified | Keller & Mrsic-Flogel 2018, Neuron 100:424–435 | abstract |
| expectation lowers amplitude, sharpens V1 representation | Kok, Jehee & de Lange 2012, Neuron 75:265–270 | abstract |
| MMN: adaptation vs model-adjustment hypotheses | Garrido et al. 2009, Clin Neurophysiol 120:453–463 | abstract |
Volume and page numbers checked against the Europe PMC records on 27 Dec (cites.py in scratch): all as listed;
Oliviers et al. 2024 is PLoS Comput Biol 20:e1012532; Friston 2022 is Phys Life Rev 41:58–60; Every **[ours]** number above
comes from pilots/ and is replaced by finals.

**Source log** (not for the page): Europe PMC REST served full text for Bogacz 2017, Walsh 2020, Parras 2017,
Baltieri & Buckley 2019, Aguilera 2022, Oliviers 2024; it answered 500 for Friston 2005, Friston 2008 (requested as PMC2660582, which is in fact Friston & Stephan's Free-energy and the brain; Hierarchical models in the brain is PMC2570625),
Bastos 2012, Solomon 2021, Todorovic 2012 (unavailable, not refused: abstracts used, full texts may be retried in
stage 2). **Sequence for the Bogacz 2017 article, for a ruling:** (1) Europe PMC REST full text requested twice
through the fetch tool: no answer within 30 s (unavailable, not refused); (2) the publisher's page at
sciencedirect.com: 403; (3) the same Europe PMC URL as in (1), requested with curl: served, and read. Brief line 121
says that after a refusal no other copy of the same document may be used. The Europe PMC copy was requested before
the refusal, but it was obtained after it. **Ruling (coordinator, 27 Dec, round 40): refused; named nowhere outside this log; every claim resting only on it
dropped** (applied: see the response to round 40). pubmed.ncbi.nlm.nih.gov served only a cookie
notice. One philosophy paper on the status of the
free-energy principle was refused at two venues (403 / "request rejected"): not read, named nowhere.

## 14. Open questions for the design review

1. World: the ferry in fog — clash with N16's towing tank (a boat) acceptable? Fallback: a lighthouse keeper's bell
   (but N11's beacons are lights on hills).
2. Scope: twelve sections is long. Candidates to shrink: §1 (residual coding) to one figure and one table; §8 (backprop
   link) is row 31's handover and could be a short deeper section with one table.
3. D7's threshold (s² ≥ 3σ_y²) is my derivation (Oliviers et al. report the sibling failure for the weight). The page will mark it [ours] with its conditions. Is
   that enough, or should the page avoid a closed form and show only the simulation?
4. E8's many-standards result depends on how the counters' error is measured (vector length of one-hot minus
   predicted shares; with a sum of absolute errors the frequency counter gives DEV − CTR = 0, as worked by hand). The
   page would say "depends on the error measure" in a deeper paragraph — or should it fix one measure and not discuss?
5. Should State Estimation be added as a catalogue prerequisite (§12)?
6. Symbols: 𝓕 (script F) beside N4's F; χ scalar beside row 23's bold χ_t; k_horn as a page-only name.
7. Prediction-error index values of Parras et al. are read from XML; they must be checked on the page image (brief
   rule). Is the Nature Communications page image reachable from this machine? If not, print only prose values.
8. **Bogacz 2017 (source log):** may the Europe PMC copy, requested before the publisher refused but obtained after,
   be used? If not, the (B) claims go and the page carries D1–D6 itself (plus Oliviers et al. 2024 for the circuit).

## Response to design review (round 40)

1. **Bogacz 2017 ruling applied.** (a) Answer 6: the C₁ citation is gone; the infinite constant is D5's own
   derivation, marked [ours, derived]; the toy's nats are replaced by the ferry problem (pilot2 rerun). (b) Answer 7:
   "Bogacz eq. 20" → "the point rule, D6"; the Friston variance-floor line removed; the floor stays as our [choice]
   rival. (c) Answer 3 now uses the ferry numbers (RMSE .880 vs .933 at σ_y² = 1); pilot1 rerun without the toy (spread
   learning only); E5's ϕ ≈ 1.6 cross-check dropped. (d) §2's quote, D1/D2/D4/D6 equation citations, D2's
   "oscillatory tendencies" (now our own observation, to be printed only from finals), §3.7's citation, §11's
   "Bogacz's ϕ, θ" and the arm name are gone ("the point rule"). (e) Circuit cited to Oliviers et al. 2024 eqs. 14–15
   (D2, ledger). Bogacz 2017 now appears only in the source log. Whittington & Bogacz 2017 and Oliviers, Bogacz &
   Meulemans 2024 are different papers, read (abstract / full text), and stay.
2. **Length.** (a) §1: F2 (biology) + F3 + one table; E1 cut to correlation {.5, .95} × σ_n {0, .5, 1, 2} × B {3, 5};
   R1–R3 kept. (b) §8 becomes a short deeper section: F12 and one table, with "W_outᵀ is still used on the error wires"
   said plainly. (c) §10: Parras, Solomon, Walsh in the text with conditions; Summerfield, Todorovic & de Lange,
   Horváth & Winkler, Keller et al., Kok et al. and Garrido et al. in one table (finding, method, species, condition).
   (d) Lab C deeper-optional.
3. **Error measure fixed beforehand:** Euclidean length for the counters (D9 amended); one deeper sentence on the
   absolute-error case (0, [ours, derived]); no second measure run.
4. **Symbols:** 𝓕 written "the free energy 𝓕" at first use per section; χ scalar accepted; "the curvature" in words
   (D3, D5 amended); W_in, W_out in §8; the share a tone uses, the cross share and the correlation in words (D9, E1,
   E8 amended).
5. **Threshold:** printed only after the shipped `learning.py` check confirms the roots (and the stability pattern);
   marked [ours, derived] with its conditions.
6. **Sources:** the refused philosophy paper stays unnamed; Parras iPE table values only after a page-image check,
   otherwise prose values; Friston 2022 named by title, "exists, not summarised here"; Friston 2008 only in Further
   learning as "not read by us"; abstract-only sources stay within their abstracts.
7. **Step:** dt/2 check kept for E2, E3, E7; the count of settles that hit the curvature bound is printed per σ_y²;
   the fixed-step run-away (pilot3: 13.1 at σ_y² 0.05) stays on the page as the first version's finding.
8. **Drawings:** F5 shows the tonic unit and the sign of every wire, no cell types; F16 puts Aguilera et al.'s
   condition and Biehl et al.'s counterexample on the principle rung and Parras / Solomon / Walsh on the model rung,
   each with its condition.
Rulings noted: ferry world accepted; State Estimation not added as a prerequisite (§12 amended); budget 20, ask at 16.
Optional suggestions taken: Lab A marks the Laplace width; F13 overlays both trajectories at σ_χ² = 10.

## Finals as run (written before the finals were run, 27 Dec)

Programs in `public/learn-code/predcode/` (pclib.py shared). Departures from §6, decided after timing one seed and
before any final result was seen:
- **E2:** 1,000 crossings per level and seed (not 2,000); bounded settle 3,000 steps of at most 0.01 (30 units); the
  dt/2 check is 6,000 steps of at most 0.005 with bound 0.5/curvature; the fixed-step arm is 3,000 steps of 0.005 (15
  units). The grid has 6,001 points; its mode is refined by Newton steps on the log joint before M1 compares (the grid
  spacing, 0.002, is wider than M1's 0.001). Timing: one seed and level took about 2.4 s at 2,000 crossings with
  6,000 steps; projected E2 total about 2 minutes.
- **E4:** the spread rules are written as gradient × 2σ_χ⁴ (same resting points; the plain gradient's step grows
  without bound as σ_χ² → 0). The ferry-rule version of the weight experiment (k_horn = 16) is not run; only the
  linear weight experiment (k = 2). Plan mean 4, call noise variance 1. Data seeds offset by 10⁶ (calls) and 2×10⁶,
  3×10⁶ (weight experiment).
- **E1:** range grids: R geometric 0.05–10 (40 values), top of the raw window geometric 1–25 (40); weight grid 0–1 in
  steps of 0.02; "bits raw needs" searched 2–12 with the raw window re-tuned at each B.
- **E8:** pitches 0 and 5 are the oddball's standard and deviant and the alternation's pair; pitch 5 is the
  many-standards control; first 500 blasts not scored; the distance-dependent cross share is cross share ×
  0.5^(distance − 1); 95 % t intervals over 20 seeds (t = 2.093).
- **E6:** the second-layer comparison uses e_out ⊗ settled hidden values; output variance 1 and 0.1.
- **E7:** reading noise is white with SD 0.1 per step of 0.01; the noisy runs report the mean offset over the last 20
  units.
Order: residual.py, onecause.py, chain.py, freeenergy.py, learning.py, backprop_link.py, action.py, sequences.py, each
through small.sh, processor time added after each.

## Finals: results against the lines (all [ours]; full numbers in public/learn-code/predcode/results.json)

- **R1** passed (tuned residual .062 vs raw .209, at most half in 20/20). **R2** passed (weights .96, .76, .48, .20 at
  correlation .95; .50, .38, .28, .10 at .5). **R3 failed** as written (clean-air .536 vs raw .623: clean-air better
  in every seed) because the raw arm's window starts at 0 and clips readings below 0 — the plan said range and offset
  searched, the program searched only the top: a slip found after the runs, said on the page. Against the
  subtract-the-mean arm (the raw arm with its window centred) clean-air is worse in 20/20 (.536 vs .435).
- **M1** passed (20,000/20,000 at each level). M2 by definition (the mean had the smaller error in most seeds). Fixed
  step ran away in 241 / 78 / 32 of 20,000; the bound cut the step in 1,992 / 627 / 180; half step changed nothing
  beyond 4 × 10⁻¹⁴.
- **H1, H2, H3** passed (3.6 × 10⁻¹⁵; 20/20 monotone; 20/20 diverge at 1.2×; Kalman 4.4 × 10⁻¹⁶).
- **E5** identity holds within 5.8 × 10⁻⁵ on the grid (planned 1 × 10⁻⁶; not met. Grid resolution is the suspected cause, untested; the page says so).
- **L1** passed (180/180). **L2, L3, L4** printed with their counts. Roots: numeric = closed form at 4 and 8; none for
  0.5–2; the double root at 3 is touched, not crossed. **L5** passed (point rule 5.18 at 20,000, 6.88 at 60,000, still
  climbing); **L6** passed.
- **B1 failed** (first-layer cosine ≥ .99 at the smallest offset in only some of 20; median .989, lowest .786; the
  pilot's single net .9985). Output variance 0.1 diverged at the planned step 0.05 in every net; a check run after the
  finals at step 0.005 (`backprop_link.py check`) gave median .975.
- **A1, A2** passed (offsets equal within 0.15 %; gaps .003, .023, .134, .508, 1.851). Matched P settles sooner.
- **S1, S2, S3** passed (S3: adaptation's deviant − control within ±0.002 over 36 settings). Distance-dependent cross
  share gives adaptation deviant − control up to +0.265.
- Processor time of the finals about 5 minutes, 308 s summed from the saved cpu_s values plus about 15 s for the small scripts (budget 20). The sequences program crashed once on a broadcasting bug
  in the transition counter after the adaptation part had run; fixed and rerun (no setting changed).

## Status

Stage 2 built (PAGE READY handed back). Earlier: DESIGN READY (stage 1); design review round 40 applied. Built on port 7756 with `node
scripts/build-one-lesson.mjs`.

## Drawing plan (full pass, Dec 2026)

| Named thing | Views it needs | Drawing now | Added or changed in this pass |
|---|---|---|---|
| The ferry crossing: pier and its horn, breakwater horn, fog, the ferry, lookout, voice pipe, mate, skipper, helmsman, cross-current, the distance χ | thing itself; system in context; map of relations (who holds what) | FerryFigure: rectangles for pier, horns and cabin, a trapezoid hull, the crew as a text list (stand-in shapes) | **FerryFigure redrawn** (PcRigFigures.jsx): pier on piles with a foghorn on a post, a breakwater of rocks with its horn, a ferry with hull, rail, wheelhouse with windows and funnel, the lookout standing at the bow, mate and skipper in the wheelhouse windows, the helmsman at the wheel, the voice pipe along the deck, the cross-current under the hull; every crew member has a label with a leader. The walk-through now places each person on the drawing |
| Retina: pigment layer, rods and cones, horizontal cell, bipolar cell, ganglion cell and its axon, light from below; centre minus surround | cut-away (section); flow; comparison (bright vs dim surround) | RetinaFigure (redraw F; kit Retina) | checked: the inverted retina is right (light enters through the ganglion layer, outer segments face the pigment layer); horizontal cell spans the receptor terminals; leaders end on the horizontal cell, bipolar and axon. Kept |
| Coding chain (sender, predictor, pipe, receiver) | flow | ChainCodeFigure | kept |
| Generative model, settle landscape, circuit of value/error nodes, hierarchy, Kalman step, free energy bars, learning synapses, shrink, net, action loop, sequence designs, mechanisms, claim ladder | maps of relations, processes, data | the corresponding figures and labs | kept; text beside the circuit and the hierarchy now cites Bogacz 2017, Bastos 2012 (full text) and Friston 2008 |
| Cortical column layers (Bastos's proposal) | map of relations | HierarchyFigure's column | kept |

## Sources re-read by the ladder (full pass, 29–30 Dec 2026)

| Source | Route | Date | Verdict and use |
|---|---|---|---|
| Friston 2008, PLoS Comput Biol 4:e1000211 | PMC2570625 in Claude in Chrome | 29 Dec 2026 | IDENTITY CORRECTED: the records' PMC2660582 is Friston & Stephan, "Free-energy and the brain"; Hierarchical models is PMC2570625. Read: state units and error units in each level, precision weighting; Fig. 8's laminar assignment called speculative. Now cited in section 6; Further learning links PMC2570625 and no longer says "not read". "Free-energy and the brain" is not cited on the page. |
| Bogacz 2017, J Math Psychol 76:198 | PMC5341759 in Claude in Chrome (running text; equations are images, not checked) | 29 Dec 2026 | Re-read by the ladder after the round-40 drop: CONFIRMS the dropped constant ("we denote it by a constant"), "oscillatory tendencies" of E/I networks, Friston's (2005) variance minimum of 1. Restored at section 4 (circuit), section 7 (constant) and section 8 (the floor arm). The exact form of its Eq. 20 is not asserted. |
| Bastos et al. 2012, Neuron 76:695 | PMC3777738 in Claude in Chrome | 29 Dec 2026 | CONFIRMS; ADDS gamma (superficial, forward) vs alpha/beta (deep, feedback); one sentence in section 6 with a link to the oscillations lesson; "abstract only" removed. |
| Todorovic & de Lange 2012 | PMC6621367 in Claude in Chrome | 29 Dec 2026 | CONFIRMS 40–60 and 100–200 ms; ADDS 20 of 24 analysed, 20 ms pure tones (table row). |
| Solomon et al. 2021 | PMC8599921 in Claude in Chrome | 29 Dec 2026 | ADDS the condition: violation responses in people only when instructed to find violations (section 11). |
| Friston 2005 | PMC1569488 in Claude in Chrome | 29 Dec 2026 | CONFIRMS the abstract claim; entry updated. |
All 21 tags of the form "[source: abstract]" (the source not named at the mark) now name and link their source; the table caption's "[source: abstracts]" was reworded (its rows name their studies); every reference has an id and a link (doi.org handles and crossref titles checked on 30 Dec).
