# Plasticity, Sensory Systems & Motor Systems: research and design (stage 1)

Row N5. Id `plasticity-sensory-systems-motor-systems` (checked in
`src/learn/data/generated/navigation.js`: order 434, section "Neural Engineering:
Biological Foundations", category `computational-neuroscience`, status
`planned`, prerequisite ids `neurons-synapses-neural-signaling` and
`functional-neuroanatomy-brain-spinal-cord-and-peripheral-pathways`). Short name
`plasticity`. Port 7684, dist folder `dist-plasticity`.

Papers read 26 December 2026. **Nothing but this file has been added to the
repository.** Programs and outputs: scratchpad folder `plasticity/`
(`core.py`, `loop.py`, `loop2.py`, `loop3.py`, `loop4.py`, and from the second
author `core2.py`, `loop5.py`, `loop5.out`). Every program is seeded and
reproduces its table with
`./small.sh timeout 590 python -I plasticity/<file>` from the scratchpad root.

**Two authors.** The first author wrote sections 1 to 15 and pilots 1 to 4, and
was lost to a network outage while reconciling vocabulary. The second author
(same day) kept the design, and changed only what is listed here:

- reconciled the words with `neuro-terms.md` as it stands after **Neuro, round 1
  and round 2** (section 12: the four obligations in their round-2 wording,
  *tolerance*, *limit*, and six smaller give-ways);
- took up what round 1 **reserved for this row**: the visual route's times and
  what fills N2's unaccounted part (section 5a);
- ran pilot 5 (`loop5.py`, 72.2 processor seconds): the control the design
  rested on but had not run, the two retention numbers picked otherwise, and
  every arm along its own list. **It changed one verdict**: refitting from
  scratch is not "dominated"; its bill is the length of its block, and with a
  block of 2 trials it is within 0.01 of the best arm (section 6, tables G to J);
- re-opened three of the sources and opened five new ones (section 13 says
  which passages were read by whom);
- moved the final runs to seeds no pilot has used (section 14).

Neighbouring designs read before this revision: N2 and N3
(`docs/teaching/skill-conformance-review/<id>/research.md`), N6 (same place),
N1 (scratchpad `neuroeng/research.md`). N4 has none on disk yet.

## 1. The reader's question and its answer

**Question, as given.** A device that reads or drives the nervous system is
aimed at a target that changes while you use it. What changes, over what time,
and does the change help the device or fight it?

**Question, as the page will ask it** (one clause added, because the answer
turns on it): A device that reads or drives the nervous system is aimed at a
target that changes while you use it, **and the target is learning the device at
the same time**. What changes, over what time, which changes should the device
follow, and which should it leave to its user?

**Answer in plain words.** Both, and the clock decides which. Every plastic
change is a measurement with a time on it. The strength of one synapse can be
moved by spikes that land inside a window twenty thousandths of a second wide,
and the change is still there half an hour later. A retinal cell resets its gain
within a fraction of a second to seconds, so a stimulus that never changes stops
being reported. A person's aim inside a device shifts within about twenty
minutes of use. A monkey's cortical map settled after about eight days of
practice — but only because the decoder was held still for all nineteen.

Two of these fight a device and one is its largest asset. The fast reset at the
sensing end fights it: a device that encodes a constant delivers nothing,
because that end is built to report change. The slow drift of what an electrode
reads fights it: today's reading is not yesterday's. The user's own learning is
the asset, and it is larger than the device's own accuracy. In our toy loop a
device with a standing offset of 1.6 key-widths — more than a whole key — gives
.223 wrong letters on the first day and .116 on the second, against .096 and
.100 for a device with no offset at all: 12.7 points of extra wrong letters on
day one and 1.6 points on day two, because by then the thumb has learned it. So
the device's accuracy buys one day.

The catch is that this learning is a budget, not a gift. Spend it on a standing
offset and less is left for the next change. Two devices in our loop that are
level over days 2 to 10 (paired difference +0.004 ± 0.001 in the share of wrong
letters) differ by +0.198 ± 0.047 after one change of posture, because the worse
one had already used up the user's allowance.

Hence the two things device-builders actually do, and when each wins. **Holding
the decoder still** is as good as adapting it right up to the user's limit and
then fails completely: in our loop the share of wrong letters is .103, .113,
.125, .138 for changes of 0.5, 1.0, 1.5, 2.0 key-widths and then .516, .953,
1.000 at 2.5, 3.0, 3.5, while a slowly moving device stays between .103 and
.126 throughout. **Refitting from scratch every session** wins on the day a
change happens (.186 against .377 for the same device left alone) and wins
outright once the total passes the user's allowance (.189 against .340 over
days 11 to 20). On every other day it loses, by exactly the price of its
calibration block: the block runs with the device switched off, at the error the
device has been carrying. With a block of 20 trials in 200 and a device carrying
0.8 key-widths that is 0.068 ± 0.004 wrong letters a day; with a block of 2
trials it is 0.007, and with a device that carries nothing it is 0.002 ± 0.002
(pilot 5). So the verdict on refitting is a bill, not a ranking: **block length
times what the device carries**. One number needs two trials. A real decoder has
many numbers and needs a long block, which this toy cannot show and the page
says so. The arms that never pay the bill come out level or ahead in every world
we ran: move the device a little on every trial, or top it up **without**
switching it off (0.078 ± 0.001 better than a 20-trial refit over days 2 to 20).
And the rate at which you move it is not yours alone to choose: our rate and the
user's add. Each is stable by itself and the pair blows up once they sum past 2.

**Two conditions the first draft left out, both from pilot 5.** "Accuracy buys
one day" holds when the user keeps most of the correction overnight: at 0.85
kept, a four-times-larger offset costs 0.004 wrong letters over days 2 to 10; at
0.50 kept it costs 0.020, every day, because the offset is paid again each
morning. And the "budget" reading passed its control: raise the allowance from
2.0 to 2.5 or more, so that offset plus change fits inside it, and the penalty
after the change falls from +0.212 ± 0.066 to +0.018 ± 0.003.

**After reading, the learner can**

1. report a plastic change the way a measurement is reported: what changed, by
   how much, over what time, how long it lasted, and in what preparation;
2. say why a figure from a dish, from an animal and from a person are not
   interchangeable, and name a condition that differs in each;
3. state what the sensing end demands of a device — how many channels, what
   delay, what band, and that a constant fades — and where each demand comes
   from;
4. state what the acting end demands — a slow, graded command into a plant whose
   own response changes with posture and drive — and why a good offline fit is
   not evidence of good control;
5. write the two-learner loop, derive the mismatch recursion, and give the
   condition under which the pair is stable and the noise it settles at;
6. compute what a device's standing offset costs on the first day and on the
   second, and say why the two differ;
7. choose between holding a decoder still, topping it up and refitting it from
   scratch, and name the one measurement that decides.

**Prerequisites (exact catalogue titles).** "Neurons, Synapses & Neural
Signaling"; "Functional Neuroanatomy: Brain, Spinal Cord and Peripheral
Pathways". Both are planned, not yet written, so every idea taken from them is
repeated here in one or two sentences and the link is marked as planned.

**Short route.** Sections 1 to 8. The derivation inside 5 and the "Deeper" part
of 2 can be skipped; nothing later needs them. The plain answer to the opening
question is in sections 6 and 7, not in a part marked "Deeper".

## 2. What is taught elsewhere, reminded here, new here

| Idea | Owner | Here |
| --- | --- | --- |
| The spike as an event, synaptic transmission, what a recording sees | Neurons, Synapses & Neural Signaling (N3, planned) | One-paragraph reminder and a link. New here: a synapse's strength is a number that moves, and the movement has a clock |
| What is where, which pathway a device would have to meet, conduction times | Functional Neuroanatomy… (N2, planned) | Words only. I name the two ends, not their routes |
| Myelin and speed, metabolism and heat, the barrier | Neural Cell Biology… (N4, planned) | One link, at the delay budget |
| The Hebbian rule, spike-timing rules as *rules*, weight updates in a model | Hebbian Learning & Synaptic Plasticity | I print the measured window as a **measurement**, with its preparation. The rule, its forms and its use belong there; the page says so where the window appears |
| Membrane equations, Hodgkin-Huxley, cable theory | Membrane Biophysics…; Hodgkin-Huxley & Leaky Integrate-and-Fire Models | Not used. Named as the place where "what a cell does with a current" is answered |
| Tuning curves, population codes, decoding from them | Neural Population Coding & Tuning Curves | I describe what the sensing end delivers as a **demand** (channels, delay, band), not as a code model |
| Recruitment under stimulation, charge, safety limits | Electrical Neural Stimulation: Recruitment, Charge and Model Limits | Border named explicitly. **No claim about recruitment order under stimulation is made on this page** (section 13 says why) |
| Motor units, their counting and their signals | EMG, Peripheral Nerve Recordings and Motor-Unit Signals | Motor units are named and drawn as the quantisation of force; their measurement is theirs |
| Real decoders, recalibration, non-stationarity | Nonstationarity, Decoder Recalibration and Longitudinal Adaptation; Closed-Loop BCI Stability… | My loop is a toy with three state variables; those rows own real decoders. The page says this where the loop is introduced and again in the closing limits |
| Repair, regrowth, injury | Neural Development, Injury and Repair as Engineering Constraints | That row lists this one as a prerequisite. Repair is left to it; this page covers change in an intact system |
| Learning rules inside artificial networks | later rows | Excluded. The word "learning rate" here is a property of the *loop*, not of a network |
| d′, thresholds, psychometric functions | Psychophysics and Signal Detection for Neural Engineering | My "share of wrong letters" is a plain count against a stated boundary, not a detection measure. Said at first use |
| The chain from ion to behaviour, the four obligations, the decade chart | Neural Engineering: From Biological Questions to Engineered Systems (N1, planned) | The four obligations are **used** as the frame for both ends, in their round-2 wording. New here: the answer to each obligation has a date on it, because the target moves |
| Stations, legs and the ladder of one route; the unaccounted part of the ruler catch | Functional Neuroanatomy… (N2, planned) | N2 times a tactile route and hands over the rest. Round 1 reserved **the visual route's times and what fills the unaccounted part** for this row: section 5a. Said with round 1's rule: never "the decision" |
| What an electrode is as a circuit, why its reading drifts | Physical Units and Circuit Foundations for Neural Engineering (N6, planned) | One sentence and a link. Here the drift is only a number that walks (`p`); why it walks is N6's and row 486's |
| Feedback control of movement, delays in a control loop, stability of a controller | Motor Control, Sensory Feedback & Closed-Loop Behaviour | **Border named.** My loop has no dynamics inside a trial: one error per trial, one correction. Anything about a loop that runs *during* a movement is theirs |
| Prostheses as devices: what they deliver and how well | Sensory Neuroprostheses: Hearing, Vision and Somatosensory Feedback; the capstone | **Border named.** This page states demands, never a device's result |

Catalogue titles used verbatim above: "Hebbian Learning & Synaptic Plasticity",
"Electrical Neural Stimulation: Recruitment, Charge and Model Limits", "EMG,
Peripheral Nerve Recordings and Motor-Unit Signals", "Nonstationarity, Decoder
Recalibration and Longitudinal Adaptation", "Closed-Loop BCI Stability, Shared
Control and Failure Recovery", "Neural Development, Injury and Repair as
Engineering Constraints", "Psychophysics and Signal Detection for Neural
Engineering", "Neural Population Coding & Tuning Curves", "Membrane Biophysics:
Ion Gradients, Reversal Potentials and Conductance", "Hodgkin-Huxley & Leaky
Integrate-and-Fire Models".

## 3. The world: the thumb and the keyboard

You type a friend's name on a phone. For a week the wrong letter comes out; then
it stops. Two things changed. The keyboard shifted where it thinks each key's
centre is, because it watched which corrections you accepted. Your thumb shifted
where it aims, because you watched which letters came out. Both sides learned,
in the same setting, and either one can undo the other's work.

Everything is measured in **key-widths**: 1.0 is one key wide, and a character is
counted **wrong** when the landing point is more than half a key from the key's
centre. Half a key is this world's **tolerance** in round 1's sense: the error
that fills the room the decision leaves. It is not the user's allowance, which
is how much correction the thumb can carry.

One **trial** is one typed character; one **session** is a day's typing,
200 trials unless a table says otherwise.

Three numbers describe the state.

- **p, the standing offset**: where the thumb lands minus where it aimed. It
  comes from posture, a new case, cold hands, a sensor that has moved. It walks
  slowly and now and then jumps.
- **u, the user's correction**: how far the thumb now deliberately aims off, to
  cancel what it has learned about p.
- **w, the device's correction**: how far the keyboard has moved its idea of the
  key centre.

The error the user sees on a trial is `e = p − u − w + noise`, with the noise
drawn from a normal with standard deviation σ_trial = 0.30 key-widths.

**This world is invented and so are all its numbers.** Nothing in it is fitted
to any measurement, and no quantity in sections 5 to 7 is a biological figure.
The page says this at the head of the first table and once more in the closing
limits. The biological figures all live in sections 2 to 4 and each carries its
source and its preparation. Not among the worlds taken in `neuro-terms.md`
(checked again by the second author: the dropped ruler, the stairwell
microphone, the arm that will not lift the mug, and N6's proposed roof-top
hives; section 12). Two Meta lessons use a phone keyboard in a one-line practice
item (`meta-problem.jsx`, `meta-split.jsx`), not as a world.

**What the user's rule is, and is not.** `u ← ρ·u + η_u·e` is the form in which
trial-by-trial adaptation of reaching in people is commonly written: "A ≤ 1 is
the trial-to-trial retention rate, B is the adaptation rate" (Kitago et al.
2013, who fit it to 40 healthy adults and cite Thoroughman & Shadmehr 2000 and
others for it). **We borrow the form and none of its values**: our ρ, η_u and
the allowance are [choice]. The same paper prints no value of A or B in its
text, so none is quoted. Where a person's adaptation was measured with the
aware and the unaware part separated, the unaware part stopped well short of
the disturbance (section 5, the Avraham row); our single `u` with one ceiling
is the crudest thing that has that shape, and a real user also has a
deliberate strategy that the toy leaves out.

**Why this world and not a cursor.** Both ends of the lesson appear in it: the
landing point is a *sensed* quantity with noise and a delay, and the thumb is an
*acting* end with a slow, graded command. A reader has met both. And the
keyboard's two real policies — leave the key centres alone, or re-derive them
from today's typing — are exactly the two rivals this row must judge.

## 4. Statements and derivations, with their conditions

Written as the page will state them. S1 to S4 are algebra and are checked
numerically in `loop.py`; the check is printed on the page beside them.

**S1. The mismatch recursion.** Write the mismatch `m = p − u − w`. Let the user
update `u ← ρ·u + η_u·e` and the device `w ← w + η_w·e`, both from the same observed
`e = m + ε`. With p held constant and ρ = 1,

    m ← (1 − η)·m − (η)·ε

*Conditions:* both sides read the **same** error; both updates are proportional
to it; p does not move during the step; the user retains everything (ρ = 1).
Drop any of these and the factor changes.

**S2. The two rates add.** From S1 the mismatch shrinks by the factor
`|1 − η|` each trial. So the pair settles only when `0 < η < 2`; between
1 and 2 the sign of the mismatch flips every trial (it rings); above 2 it grows
without limit. **Neither side's rate is safe on its own terms** — a device at
η_w = 1.3 is comfortably stable beside a slow user (η_u = 0.05) and divergent beside
a fast one (η_u = 0.9). *Condition:* a single shared scalar error and constant
rates. Measured against the program in section 6, table C.

**S3. What fast adaptation costs.** With ε independent across trials and
η in (0, 2), the mismatch settles at

    Var(m) = η²/(1 − (1 − η)²) · σ_trial² = η/(2 − η) · σ_trial²

so its standard deviation is σ_trial·√(η/(2 − η)): zero at η → 0 and unbounded as
η → 2. **Faster recovery from drift is bought with a noisier steady state, and
the price is exact.** `loop.py` measures 0.0304, 0.0688, 0.1499, 0.2447, 0.3005,
0.4569, 1.3059 at η = 0.02, 0.1, 0.4, 0.8, 1.0, 1.4, 1.9 against the formula's
0.0302, 0.0688, 0.1500, 0.2449, 0.3000, 0.4583, 1.3077 (200,000 trials,
σ_trial = 0.30, first 2,000 discarded). At η = 2.1 the mismatch passes 10⁶ after 144
trials.

**S4. Trials to halve an offset, whatever its size.** With η_w = 0 and p constant
the mismatch decays as (1 − η_u)ᵗ, so halving it takes `ln(½)/ln(1 − η_u)` trials,
**independent of how large the offset is**: 69.0, 34.3, 13.5, 6.6, 3.1 trials at
η_u = 0.01, 0.02, 0.05, 0.1, 0.2. This is the reason a standing offset costs the
user a day and not a month — and the reason a *ceiling* on how much the user can
absorb, not the rate, is what finally stops them.

**S5. Fitting the device to data the user has already corrected.** A
from-scratch refit measures the offset with the device switched off, so it
estimates `p − u`, not `p`, and sets `w = p − u`. The mismatch is then zero — and
the device is now carrying a correction that the user had made. Two bills follow.
(a) The calibration block itself runs at the **fully uncorrected** error, and
that error grows as the device absorbs more. (b) Whatever share of `u` the user
then lets go of comes back as error. *Condition:* the calibration task is run
open-loop, which is the common case for a from-scratch fit and is stated as such
on the page. Topping the device up **without** switching it off reaches the same
`w` and avoids bill (a); section 6 measures the difference.

**S6. The size of bill (a)** (second author; the reason given in S5 turned into
a number, so that it can fail). Let `W(x)` be the share of wrong letters at a
mismatch `x`: `W(x) = 1 − Φ((½ − x)/σ_trial) + Φ((−½ − x)/σ_trial)`, with Φ the
standard normal distribution function, so `W(0) = 0.0956` and `W(0.8) = 0.8413`.
If the block has `n` of the session's `T` trials and runs at the mismatch `c`
that the device was carrying, the refit's extra wrong letters per session are

    (n / T) · (W(c) − W(0))

*Conditions:* the user has let go of the correction the device took over (so
the block runs at `c`, not at less), and the fit itself is good enough that the
rest of the session runs at no mismatch. **Prediction against pilot 5:**
n = 20, T = 200, c = 0.8 gives 0.0746, measured 0.068 ± 0.004; n = 2 gives
0.0075, measured 0.007; c = 0 gives 0, measured 0.002 ± 0.002. The measured
values sit a little under the prediction because the user still holds a small
part of the correction. The formula is the page's answer to "when does
refitting from scratch win": when what it saves on the other trials exceeds
this.

**Symbol added:** **ρ**, the share of the user's correction kept from one trial
to the next (and, written out in words, "kept across a session" and "kept
overnight"). Φ is N2's.

## 5. Biological figures, with their preparation and source

Every row says what was measured, in what, and by whom. Nothing in this table is
a simulation and nothing in it is ours. `P` = read in the source's own text;
`A` = only the abstract was served (the full text is page images); `S` = read in
a review, which cites an original I did not open — the page names both.

| What changed | By how much | Over what time | In what | Source |
| --- | --- | --- | --- | --- |
| Strength of a glutamatergic connection after paired spikes | +48.4 ± 9.9 % (n = 14) when the postsynaptic spike peaked within 15 ms after the EPSP; −18.0 ± 3.2 % (n = 12) for the reverse order | induced by spikes inside a window of **20 ms**, with a transition range of about 5 ms; measured 20–30 min after induction | low-density dissociated cultures of hippocampal neurons from embryonic-day-18–20 rats, 8–14 days in culture, **all experiments at room temperature** | Bi & Poo 1998 (P) |
| The same, where the postsynaptic cell was GABAergic | −0.3 ± 3.4 % (n = 5) and −1.7 ± 2.0 % (n = 4), neither significant | same protocol | same cultures | Bi & Poo 1998 (P) |
| Population response of dentate granule cells after a conditioning train | latency of the population spike fell in 57 % of experiments; population EPSP amplitude rose in 43 %; population spike amplitude in 40 % | conditioning 10–20/s for 10–15 s, or 100/s for 3–4 s; potentiation lasted **30 min to 10 h** | perforant path to the dentate area of **rabbits anaesthetised with urethane**, in vivo | Bliss & Lømo 1973 (A) |
| Gain of amacrine and ganglion cells after a change of contrast | — | "at least two different timescales: within **0.1–1 s** and **2–17 s** of a contrast change" | retina; the review's sentence does not name the species | Yedutenko, Howlett & Kamermans 2021 (S) |
| Firing rate of object-motion-sensitive ganglion cells under motion that does not change | declines by **27–78 %** | time constant **2.6–17 s** | salamander retina; the review cites Ölveczky et al. 2007 | same review (S) |
| Processing speed of photoreceptors against inner retinal neurons | — | inner retinal neurons change kinetics "almost instantaneously"; photoreceptors over **about 1.5 s** | retina; review cites Shapley & Victor 1978, Ozuysal & Baccus 2012, Howlett et al. 2017 | same review (S) |
| A person's aim inside a myoelectric device | posture error lower in late than early blocks (p = 0.02, d = 0.612, paired t, n = 12); 9 of 12 improved; finger-position variability fell (p = 0.01) | "within ~20 min of interaction with the prosthesis"; retention was not tested | **10 able-bodied adults** (nine male, one female, median age 26.5) **and 2 men with transradial amputation**, pooled; one session of about 140 min; the decoder was trained once, "during the short resting interval between the initial data collection and real-time control evaluation", and the paper describes no update after that (**it does not say "fixed" in so many words**; second author's re-reading) | Krasoulis et al. 2019 (P) |
| How far a person's reach is re-aimed without their knowing | under a cursor rotated by 45°, the reach on trials that probe the unaware part had shifted by **17.3° ± 2.23°** (as the paper prints it), "markedly less" than on the rotation trials | within one session of 180 movement cycles of 4 reaches | **healthy volunteers aged 18 to 40** (24 in this experiment; 104 across the paper), sliding a paddle on a table to targets, the hand hidden | Avraham, Morehead, Kim & Ivry 2021 (P) |
| The same unaware part, met a second time | smaller, not larger: "the attenuation of adaptation was significant (−3.28° ± 0.91°"; "Explicit learning shows savings, while implicit adaptation becomes attenuated" | second block of 100 cycles after a 60-cycle washout, same session | 16 healthy volunteers, feedback moving on a fixed path 15° off whatever the hand does | same paper (P) |
| A person's reach under a 30° rotation | error over the last 20 of 80 trials still **7.4 ± 3.6°** | 80 trials | 40 healthy right-handed adults (28.3 ± 7.4 years, 18 women) | Kitago et al. 2013 (P) |
| What a monkey can learn inside one session | within-manifold perturbations learned, outside-manifold ones not (change in success rate p < 10⁻³ for monkey J; acquisition time p < 10⁻⁴ for J and p = 0.0014 for L) | 600 trials (monkey J) or 400 (monkey L), then a 200-trial washout | two male rhesus monkeys, proximal arm region of M1, 96-channel arrays, 85–91 units a day, a 10-dimensional manifold by factor analysis (estimates 4–16) | Sadtler et al. 2014 (P) |
| A monkey's cortical map under a decoder that is held still | performance rose monotonically and was stable after **day 8**; 14 of 15 units showed no significant change in preferred direction over days 9–19 | the decoder was held for **up to 19 days** | two adult male rhesus monkeys, bilateral M1, 75–100 units recorded a session, ensembles of 15 and 10 units | Ganguly & Carmena 2009 (P) |
| The same, with the decoder retrained daily | "more variable daily performance"; "no similar trend of cortical map stabilization" | across the days of that experiment | same animals | Ganguly & Carmena 2009 (P) |

**The dish-animal-person rule, with its reasons.** The first two rows were
measured at room temperature in cells taken from an embryo and kept in a dish
for a fortnight, with the two spikes placed by the experimenter. The rabbit rows
were measured in a whole animal that was anaesthetised, with the input driven by
an electrode. The human row is a posture-matching score over one session of
about 140 minutes, in a group that pooled ten able-bodied adults with two men
with an amputation, and its authors attribute the change to "user adaptation in
muscle recruitment". These are not three measurements of one quantity. A
20-millisecond window at room temperature is not a 20-millisecond window in a
warm, behaving brain; nothing here licenses carrying it across. **The page states
no clinical outcome, no therapy and no patient's experience, and nothing on it
can be tried on a person.**

### 5a. The visual route, and what fills N2's unaccounted part (reserved for this row by Neuro, round 1)

N2's ruler catch is seen, and N2's sourced ladder is felt: sensory cortex is
reached 19.27 ms after an electrical stimulus to the median nerve (N2's
source, 50 healthy controls; the place on the arm is not stated there, so
not "wrist"). N2 refused to decompose the visual route and handed it here.
**N2's totals are being reworked** (its muscle delay is now a range, and
its source for it is pending the owner's decision), so this row quotes
neither N2's accounted part nor the size of its unaccounted part; it links
to them. What this row can
put beside it, each with its kind of measure, **none of them a station in N2's
sense** (a place where an arrival was timed on the route in question):

| What | Figure | Kind of measure | In what | Source |
| --- | --- | --- | --- | --- |
| Simple reaction to a seen event, whole loop | 231 ms as recorded, **213 ms** once the display's and the mouse's own delays (17.8 ms together) are taken off | press a mouse button as fast as possible when a bull's-eye appears | **person**: 1,469 adults aged 18 to 65 | Woods et al. 2015 (P) |
| The same person from one trial to the next | standard deviation **40.0 ms** on average | same task | same people | same (P) |
| "Stimulus detection time" | **131.2 ms** | **a subtraction, not a timing**: the reaction time minus a movement-initiation time taken from a separate finger-tapping test | same people | same (P). The paper prints no mean for the tapping time in its text. The difference is **our arithmetic** and is marked so: 82 ms from the corrected reaction time, 100 ms from the recorded one, and the text read does not say which it used |
| Response of the first visual area | a quarter of its response has accumulated by **89 ms**; 151 ms for the areas after it | **a model-based measure**: the time at which the cumulative share of the magnetic signal explained by a model of each area reaches 25 % | **person**: 5 participants, magnetoencephalography, bars and circles of contrast | Eickhoff et al. 2026 (P) |
| A flash "to reach the brain" | 30 to 100 ms | a review's sentence about the whole visual system | not stated there; the review cites Maunsell & Gibson 1992 | Yedutenko et al. 2021 (S) |
| First spikes of a retinal ganglion cell after a flash | "~60 ms" | a figure caption in the same review | **rabbit** ganglion cell; adapted there from Berry et al. 1999 | same review (S, caption) |

What the page may say from these, and no more:

1. **A sense is not a wire.** The felt route reaches cortex in about 19 ms
   (N2's figure, people). No figure we opened puts the seen route there in less
   than several tens of milliseconds, and in the one retinal cell we have a
   figure for, about 60 ms pass before the first spike leaves the eye. So part
   of N2's unaccounted part is the eye itself, working: the receptor, in the
   words of N2's reworked definition. **How much, in a
   person, we cannot say**: the 89 ms is a model's quarter-point, not an
   arrival, and it is not subtracted from anything.
2. **The rest is not "the decision".** Woods's subtraction gives 131 ms before
   movement begins and 82 to 100 ms of beginning it (our arithmetic). Round 1's rule stands: the
   unaccounted part holds the sense, the preparation and the start of the
   movement, and no source we opened separates them by timing.
3. **For a device this is the delay demand of the sensing end**: whatever it
   delivers arrives into a route that is already tens of milliseconds long and
   whose whole reaction varies by 40 ms from one trial to the next in the
   same person. The exchange with N2 is one sentence on each page and a link both ways.

## 6. Pilot results (design only; our simulation, not measurements)

Share of **wrong letters** (landing more than half a key away) unless the column
says mean |error|. Lowest possible levels, with σ_trial = 0.30 and no mismatch at all: mean |error|
0.2394 key-widths, wrong letters 0.0956. Default settings: 200 trials a session,
20 sessions, user rate η_u = 0.05, the user keeps 0.67 of its correction across a
session and 0.85 across a night, a calibration block costs 20 trials, the slow
device uses η_w = 0.02. Intervals are 95 % t over runs; runs differ only in their
seed.

Arms, and what each is: **none** (nothing adapts), **fixed** (the device is never
touched; only the user adapts), **from scratch** (the device is refit each
session from a calibration block run with the device switched off), **top up**
(the same block, run with the device still in place, and the residual added),
**on demand** (a from-scratch refit only after a session whose mean |error|
passed 0.5), **slow** (the device moves by η_w·e on every trial).

**Table A — the user's allowance decides everything. Drift 0.40 key-widths a
session, 40 runs, sessions 16–20** (`loop3.py`). Entry: mean |error| ± 95 % t
interval / wrong letters.

| user's allowance | none | fixed | from scratch | top up | on demand | slow |
| --- | --- | --- | --- | --- | --- | --- |
| 0.25 | 1.209 ± .333 / .704 | 1.018 ± .319 / .584 | .369 ± .034 / .208 | .283 ± .010 / .158 | .378 ± .038 / .241 | **.255 ± .003 / .117** |
| 0.50 | 1.209 ± .333 / .704 | .860 ± .301 / .476 | .353 ± .032 / .190 | .268 ± .007 / .136 | .341 ± .035 / .198 | **.252 ± .003 / .114** |
| 1.00 | 1.209 ± .333 / .704 | .643 ± .254 / .330 | .338 ± .029 / .178 | .257 ± .004 / .121 | .304 ± .032 / .158 | **.251 ± .002 / .112** |
| 2.00 | 1.209 ± .333 / .704 | .431 ± .155 / .228 | .333 ± .027 / .175 | .255 ± .002 / .117 | .275 ± .017 / .142 | **.250 ± .002 / .112** |
| 4.00 | 1.209 ± .333 / .704 | **.267 ± .013 / .134** | .333 ± .027 / .175 | .255 ± .002 / .117 | .264 ± .009 / .129 | **.250 ± .002 / .112** |

**Table B — a calibration block is a per-session bill, so it gets cheaper the
longer the session. Drift 0.40, allowance 2.0, retention held fixed per session**
(`loop3.py`; the block is 20 trials, or a quarter of the session where that is
smaller). Entry: mean |error| / wrong letters.

| trials a session | fixed | from scratch | slow |
| --- | --- | --- | --- |
| 40 | .443 / .342 | .520 / .307 | **.288 / .163** |
| 80 | .437 / .273 | .512 / .295 | **.266 / .137** |
| 200 | .431 / .228 | .333 / .175 | **.250 / .112** |
| 600 | .462 / .257 | .273 / .123 | **.246 / .105** |

**Table C — the two rates add, and the formula of S3 predicts the result. Drift
0.10, allowance 4.0, 20 runs, sessions 16–20** (`loop3.py`). Entry: mean |error|;
"blew up" where it exceeded 50. The last column is S3's prediction for mean
|error|, i.e. σ_trial·√(η/(2−η))·√(2/π).

| user rate η_u | η_w = 0 | 0.3 | 0.9 | 1.3 | 1.7 | S3's prediction at each η_w |
| --- | --- | --- | --- | --- | --- | --- |
| 0.05 | .241 | .262 | .329 | .418 | .675 | .04 .11 .23 .34 .63 |
| 0.30 | .258 | .284 | .376 | .533 | blew up (14.6) | .10 .16 .29 .48 diverges |
| 0.90 | .321 | .376 | .756 | blew up (11.4) | blew up (26.7) | .22 .29 .72 diverges diverges |

**Table D — the cliff. One change of posture at day 10, no drift, allowance 2.0,
40 runs; wrong letters averaged over days 11–20** (`loop4.py`).

| size of the change (key-widths) | fixed | top up | slow |
| --- | --- | --- | --- |
| 0.5 | .103 | .104 | .103 |
| 1.0 | .113 | .108 | .107 |
| 1.5 | .125 | .109 | .110 |
| 2.0 | .138 | .109 | .113 |
| 2.5 | **.516** | .109 | .115 |
| 3.0 | **.953** | .109 | .118 |
| 3.5 | **1.000** | .109 | .126 |

**Table E — the day a change happens is the one day refitting wins. Change of
+1.5 at day 10, drift 0.05, allowance 2.0, 40 runs, wrong letters** (`loop4.py`).

| device | day 1 | day 2 | day 5 | day 10 | day 11 | day 12 | day 20 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| offset .20, never touched | .108 | .100 | .095 | .098 | .217 | .122 | .123 |
| offset .80, never touched | .154 | .102 | .100 | .104 | **.377** | .315 | .329 |
| offset .20, from scratch daily | .111 | .107 | .104 | .108 | **.186** | .195 | .189 |
| offset .80, from scratch daily | .177 | .172 | .168 | .170 | **.186** | .195 | .189 |
| offset .80, topped up daily | .177 | .099 | .094 | .098 | .186 | .104 | .098 |
| offset .80, slow η_w = .02 | .139 | .101 | .098 | .101 | .175 | .110 | .101 |

**Table F — what the device's own accuracy buys. No drift, device never
touched, allowance 2.0, 40 runs, wrong letters** (`loop4.py`).

| device's standing offset | day 1 | day 2 |
| --- | --- | --- |
| 0.00 | .096 ± .006 | .100 ± .007 |
| 0.20 | .099 ± .006 | .100 ± .007 |
| 0.40 | .111 ± .006 | .100 ± .006 |
| 0.80 | .150 ± .005 | .104 ± .006 |
| 1.20 | .188 ± .006 | .108 ± .007 |
| 1.60 | .223 ± .006 | .116 ± .007 |

**Paired differences, same 40 seeds** (`loop4.py`; change of +1.5 at day 10,
drift 0.05, allowance 2.0):

| comparison | difference in wrong letters |
| --- | --- |
| offset .80 against .20, both untouched, day 1 | +0.0460 ± 0.0050 |
| offset .80 against .20, both untouched, days 2–10 | +0.0040 ± 0.0012 |
| offset .80 against .20, both untouched, days 11–20 | **+0.1976 ± 0.0470** |
| untouched against from-scratch, both at offset .80, days 2–10 | −0.0699 ± 0.0026 |
| untouched against from-scratch, both at offset .80, days 11–20 | +0.1389 ± 0.0493 |
| topped up against from-scratch, both at offset .80, days 2–20 | **−0.0779 ± 0.0013** |

### Pilot 5 (second author): the control, the picked numbers, and every arm along its list

`loop5.py` through `core2.py`, which is `core.py` with three more settings and
gives the same session scores to the last digit at the defaults (largest
difference 0.0). **20 runs on seeds 7000 to 7019, which no earlier pilot used.**
World of table E: drift 0.05 a session, one change of +1.5 at day 10, allowance
2.0 unless varied, 200 trials a session. Entries are wrong letters; ± is a 95 %
t interval over the 20 runs.

**Table G — the control for "a standing offset spends the allowance".** Offset
.80 minus offset .20, both never touched, paired.

| user's allowance | day 1 | days 2–10 | days 11–20 |
| --- | --- | --- | --- |
| 2.0 (offset + change = 2.3 does not fit) | +0.047 ± 0.007 | +0.004 ± 0.002 | **+0.212 ± 0.066** |
| 2.5 (it fits) | +0.047 ± 0.007 | +0.004 ± 0.002 | +0.018 ± 0.003 |
| 4.0 | +0.047 ± 0.007 | +0.004 ± 0.002 | +0.016 ± 0.002 |
| none | +0.047 ± 0.007 | +0.004 ± 0.002 | +0.016 ± 0.002 |

The penalty goes when the reason goes. It does not go to the days-2-to-10 size
(0.004) but to 0.016: the user never cancels the last few per cent of what they
carry, and after the change they carry more. E5's claim is reworded to match.

**Table H — the two retention numbers picked otherwise.** Device offset .80.
The last three columns are offset .80 minus offset .20, both never touched.

| kept across a session | kept overnight | never touched, days 2–10 | never touched, days 11–20 | from scratch, days 2–10 | from scratch, days 11–20 | topped up, days 2–10 | topped up, days 11–20 | extra from the offset, day 1 | days 2–10 | days 11–20 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0.40 | 0.50 | .128 | .397 | .171 | .189 | .098 | .107 | +.051 | **+.029** | +.187 |
| 0.40 | 0.85 | .110 | .354 | .170 | .189 | .098 | .107 | +.051 | +.013 | +.191 |
| 0.40 | 1.00 | .106 | .338 | .169 | .189 | .097 | .107 | +.051 | +.009 | +.191 |
| 0.67 | 0.50 | .119 | .381 | .170 | .189 | .097 | .107 | +.047 | **+.020** | +.205 |
| **0.67** | **0.85** | .101 | .340 | .170 | .189 | .098 | .107 | +.047 | +.004 | +.212 |
| 0.67 | 1.00 | .099 | .328 | .169 | .189 | .098 | .107 | +.047 | +.001 | +.210 |
| 1.00 | 0.50 | .113 | .374 | .170 | .189 | .098 | .107 | +.047 | +.015 | +.214 |
| 1.00 | 0.85 | .098 | .335 | .170 | .189 | .098 | .107 | +.047 | +.001 | +.222 |
| 1.00 | 1.00 | .098 | .325 | .168 | .189 | .097 | .107 | +.047 | +.000 | +.216 |

The bold row is the design's own. The order of the three policies is the same in
all nine. What moves is the sentence "accuracy buys one day": the days-2-to-10
penalty is 0.000 to 0.004 when most is kept overnight and 0.015 to 0.029 when
half is lost. The arms in which the device carries the offset (from scratch,
topped up) do not move at all, which is the point: **what the device carries is
not forgotten overnight; what the user carries may be.** No source we opened
measured a person's retention across days inside a device (Krasoulis et al.
call it open), so the page prints this as a condition, not as a finding about
people.

**Table I — each arm along its own list** (offset .80).

| slow device, η_w per trial | day 1 | days 2–10 | days 11–20 |
| --- | --- | --- | --- |
| 0.002 | .153 | .100 | .134 |
| 0.005 | .151 | .099 | .120 |
| 0.01 | .148 | .099 | .113 |
| **0.02** | .140 | .099 | .109 |
| 0.05 | .129 | .102 | .109 |
| 0.1 | .125 | .107 | .111 |
| 0.2 | .127 | .118 | .119 |
| 0.5 | .168 | .154 | .153 |

Half-widths .002 to .012. The design's 0.02 is inside its list, not at an edge,
and anything from 0.01 to 0.1 is within .01 of it after day 1. The right-hand
end is S3's price showing: at 0.5 the steady state is noisier than doing
nothing clever.

| top-up, share of the block's mean applied | day 1 | days 2–10 | days 11–20 |
| --- | --- | --- | --- |
| 0.25 | .205 | .100 | .132 |
| 0.50 | .190 | .098 | .115 |
| 0.75 | .182 | .098 | .108 |
| 1.00 | .175 | .098 | .107 |

The plain middle between "never touched" and "topped up in full" does not beat
the full top-up here. Its best is at the end of the list, so the finals add 1.25.

| block length (trials of 200) | from scratch, days 2–10 | from scratch, days 11–20 | topped up, days 2–10 | topped up, days 11–20 |
| --- | --- | --- | --- | --- |
| 2 | **.108 ± .003** | **.112 ± .003** | .101 ± .003 | .104 ± .003 |
| 5 | .118 ± .004 | .123 ± .002 | .099 ± .003 | .102 ± .003 |
| 10 | .135 ± .003 | .144 ± .003 | .098 ± .003 | .104 ± .003 |
| 20 | .170 ± .004 | .189 ± .002 | .098 ± .003 | .107 ± .003 |
| 40 | .240 ± .006 | .279 ± .002 | .098 ± .003 | .117 ± .003 |

**This is the table that changed a verdict.** The first draft judged refitting
from scratch at one block length, 20, and called it dominated. Along its list
its best is at the short end (so the finals add 1), where it is .007 behind the
untouched device before the change and .23 ahead of it after. S6 predicts the
column: .0075, .019, .037, .075, .149 above the no-block level for 2, 5, 10, 20,
40.

| device offset | from scratch, days 2–10 | never touched, days 2–10 | from scratch minus never touched |
| --- | --- | --- | --- |
| 0.00 | .099 ± .003 | .097 ± .003 | +0.002 ± 0.002 |
| 0.20 | .106 ± .004 | .097 ± .003 | +0.009 ± 0.003 |
| 0.80 | .170 ± .004 | .101 ± .003 | +0.068 ± 0.004 |

**Table J — the floor and the limit beside the worked case** (offset .80).

| arm | day 1 | days 2–10 | days 11–20 |
| --- | --- | --- | --- |
| none: nothing adapts, neither user nor device | .834 ± .014 | .831 ± .041 | 1.000 ± .000 |
| the limit: an arm that **reads p** and cancels it before every trial. Not a rival; no device can do this | .099 ± .009 | .094 ± .003 | .094 ± .002 |

Every arm that adapts at all lies between these, and the best of them (.098 to
.109) are within .015 of the limit. That is how much there is left to win in
this world, and the page says it beside the closing table.

**What the pilots say, and what they do not.**

0. (Second author.) Pilot 5 leaves the worked case standing and its control
   passed (table G). It replaces verdict 2 below: refitting from scratch is
   judged at its best block length as well as at the common one, and its loss
   is S6's bill. It adds one condition to verdict 1 (overnight retention, table
   H). Verdicts 3 to 6 are unchanged.
1. The clean conclusion of table F plus the paired rows is the worked case the
   row owes: **a standing offset four times larger costs 4.6 points of wrong
   letters on the first day, 0.4 points over days 2 to 10, and 19.8 points after
   one change of posture.** The first two are the user's learning beating the
   device's accuracy. The third is the reason it is a budget: the row marked
   "the reserve" is the *control* for that claim — the two devices differ only
   in their standing offset and follow the same policy, and the one with the
   larger offset plus the 1.5 change exceeds the allowance of 2.0 while the other
   does not. The reason is measured, not asserted.
2. **(Replaced after pilot 5.)** At a 20-trial block, topping up beats
   refitting from scratch by 0.0779 ± 0.0013: it reaches the same correction
   and does not run the block with the device switched off. But that margin is
   the **cost of the block**, S6, and not a property of refitting: at a
   2-trial block the two are .007 apart before the change and .008 after. The
   page prints both block lengths wherever it concludes, says that top-up and
   the slow nudge are level or ahead of both rivals in every world we ran, and
   says what the toy cannot show: a refit whose advantage is that it starts
   clean (a decoder whose stored state has gone wrong in a way a residual
   cannot repair) has no counterpart when the device is one number. That case
   is handed to *Nonstationarity, Decoder Recalibration and Longitudinal
   Adaptation* as an open question, not claimed either way.
3. **The cliff in table D sits at the user's allowance**, slightly beyond it because
   of overnight forgetting. Below it, holding the device still is as good as
   moving it; above it, holding it still fails outright (.953 and 1.000 wrong
   letters) while a slowly moving device barely notices.
4. Table A's `fixed` and `none` rows have wide intervals (± .33, ± .32) because
   the random walk's endpoint varies greatly between runs. Only the paired
   comparisons above are used for claims.
5. Table B's `fixed` row is not monotonic (.443, .437, .431, .462). An earlier
   pilot (`loop2.py`) was worse: it held the user's retention per **trial**, so
   a longer session both gave more chances to learn and more forgetting. That
   confound is removed in `loop3.py` by holding retention per session. The
   residual wobble is unexplained and is listed as an open question (13.4); it
   is not used for any claim.
6. Nothing here is fitted to data and no number in this section is a biological
   quantity.

**Processor time used so far:** about **5.7 minutes** of the 20 agreed for
design and lesson together: 4.5 by the first author as set out next, and 1.2
(72.2 s, printed by the program) by the second author's `loop5.py`. The first
author's account: `loop3.py`
(79.6 s) and `loop4.py` (55.1 s) **print their own `time.process_time`** and are
exact. `loop.py` and `loop2.py` were not instrumented; their share is
**estimated** at 0.4 and 1.7 minutes from their wall time less the queue wait,
which is an over-estimate, since both do strictly less work than `loop3.py`.
Every later program in this row prints its own processor time, so stage 2 needs
no estimate.

## 7. The story, section by section

1. **Two things changed.** The name that came out wrong for a week and then
   stopped. Which changed, the keyboard or the thumb? Both. The question of the
   lesson, the two policies a builder actually picks between, and the promise of
   numbers for both. Says here, at the start, that the simple policy of leaving
   the device alone wins over most of the range.
   *Need: before judging a change, we must be able to state one.*
2. **Plasticity is a measurement with a clock on it.** The five-part report
   (what changed, by how much, over what time, how long it lasted, in what). The
   table of section 5, read row by row. Then the dish-animal-person rule, with
   the reason in each case. *Deeper:* why room temperature, embryonic tissue and
   an experimenter-placed spike pair each break the carry-over, and what a
   "window of 20 ms" is a window for.
   *Bridge: a device touches the system at two places. Each has its own clock,
   and they are not the same clock.*
3. **The sensing end: a code that must keep changing.** How much there is to
   match (241 single nerve fibres per square centimetre at the fingertip
   against 58 in the palm, estimated in conscious people from 334 fibres
   recorded one at a time; the source says "units", a word this module keeps
   for N3's sense). How long the device has: section 5a's table, read as a
   delay demand, with the sentence that hands N2 its answer — a sense is not
   a wire, and the unaccounted part is not "the decision".
   And the awkward one: the end resets its own gain within 0.1–1 s and again
   over 2–17 s, and an unchanging stimulus has its report decline by 27–78 %
   with a time constant of 2.6–17 s in the salamander cells where it was
   measured. The demand list that follows.
   *Bridge: the other end asks for the opposite of a fast, changing code.*
4. **The acting end: a slow command into a plant that moves.** Force arrives in
   lumps, one motor unit at a time (drawn; their measurement belongs to the EMG
   row). The muscle is close to a second-order system near critical damping and
   is "much less responsive to the higher frequency components"; lengthening it
   or driving it harder gives "increased damping and lower natural frequency".
   So the command is slow and graded, and the thing it drives is not a fixed box.
   Then the demand that catches engineers: a model's offline score and its
   performance in the loop were essentially uncorrelated (p = 0.69, n = 12) in
   the one study we opened, whose authors conclude it "is not possible to
   predict the performance of real-time finger position control" from them. The
   asymmetry stated plainly: **fast in, slow out.**
   *Bridge: both ends change while the device runs. Close the loop and write it
   down.*
5. **Two learners in one loop.** p, u, w and e on the keyboard. S1's recursion,
   derived in three lines. S2's condition, with the device that is stable beside
   a slow user and divergent beside a fast one. S3's price for speed, with the
   measured and predicted columns side by side. S4's trials-to-halve. Says here
   that this is a toy with three numbers, and names the rows that own real
   decoders.
   *Bridge: so which of the two things builders do is right?*
6. **Hold it still, refit it, or move it a little.** Tables D, E, B and A, in
   that order: the cliff; the one day refitting wins; the per-session bill; the
   user's allowance as the setting that decides. Then table I's block lengths
   beside S6, so that refitting is judged at its best block as well as at the
   common one. The verdict for each rival, with the condition attached: the
   frozen rival wins while offset plus change stays inside the allowance and
   the user keeps the correction overnight; the fresh-fit rival wins on the
   day of a change and beyond the allowance, and otherwise pays S6's bill.
   Top-up and the slow nudge named as level or ahead of both, with the limit
   (table J) beside them so the reader sees how little is left to win.
   *Bridge: if the user absorbs so much, how much is the device's accuracy
   worth?*
7. **What accuracy buys: one day, and a reserve.** (With table H's
   condition in the same sentence as the claim, and table G as its control;
   then what people were measured to do: the unaware part of a reach
   correction reached 17.3° under a 45° rotation and was smaller the second
   time, Avraham et al., which is why the page calls the user's learning a
   budget and not a constant.) Table F. Then the paired rows
   with their control. Then, beside them and clearly marked as a different kind
   of evidence, what the literature we opened reports: a decoder held still for
   up to 19 days with performance stable after day 8 and 14 of 15 units holding
   their preferred direction, against daily retraining that gave "more variable
   daily performance" and no map stabilisation; and the outside-manifold result,
   which is what a ceiling on the user's allowance looks like when it is measured.
8. **What an engineer does differently, and what this page did not show.** The
   closing table, both rivals named again at every size where each wins, and the
   limits: a toy loop, an invented world, no clinical claim, which sources were
   served only as abstracts, which were refused, and what is therefore absent.

### 7a. The four obligations at each end, each with its date (second author)

The row owes "each end described by what it demands of the device". The frame is
N1's, in round 2's wording; it is this module's frame, not an established
standard, and the page says so once. Every cell is [source] with its setting, or
says that we have nothing. Nothing in it says what a device achieves.

| Obligation | The sensing end | The acting end |
| --- | --- | --- |
| **What the dial really does** | A device sets a pattern over a few contacts. What there is to match: 241 fibres per cm² at the fingertip, 58 in the palm (person, estimated from fibre counts). How many of them a given contact reaches is row 506's and is **not stated here** | A device sets a command. What the muscle makes of it: force in lumps, through a response "closely approximated by … a simple, linear, second-order system near critical damping" (cat, anaesthetised, soleus). No cut-off in Hz is printed: the source's full text is page images |
| **What else could produce the reading** | A report that fades is not a failing device: under unchanging motion the cells' own response "declines by 27–78 %" (salamander retina, via a review) | A score that rises is not an improving decoder: late blocks beat early ones with the decoder trained once and not described as updated, and the authors put it down to the user (person, 12 people, one session). Offline fit did not predict it (p = 0.69, n = 12) |
| **Where the description stops, with a number** | "A constant input is reported" stops within 0.1–1 s and again over 2–17 s (retina, via a review; species not named in that sentence) | "The muscle is a fixed box" stops when length or drive changes: "increased damping and lower natural frequency" (cat). **We have no number for a person and print none.** In our toy, "the user will absorb it" stops at the allowance, which is a [choice] |
| **How it stops, and what remains after** | The route is already tens of ms long when the device's signal joins it, and the whole reaction that follows varies by 40 ms from trial to trial in one person (5a). After a change of contrast the slower reset takes 2–17 s to complete (retina, via a review) | Take the disturbance away and the person's reach stays re-aimed: the after-effect was 0.94 of the late learning in the first block and 0.85 in the second (16 healthy volunteers, after the short break between blocks; Avraham et al., experiment 2). Put a learned decoder back after a new one failed and the animal "could rapidly resume accurate" control (two monkeys; Ganguly & Carmena). **What the user has learned stays in the user** |

The last cell is the biological fact that S5 and S6 turn into a bill.

## 8. Drawings

No green. Every label at least 12 px at 390 px and at 768 px with 200 % text,
clear of axes and of every line that can reach its height.

1. **The clock.** One horizontal axis, logarithmic, from 1 ms to 1 month. Each
   row of the section-5 table drawn as a band at its measured time, tagged
   `dish`, `animal` or `person`, with what changed written on the band. The
   foundational picture: it is the lesson's whole claim in one view.
2. **The two ends.** The real pathway drawn, not boxes and arrows: skin and ear to
   nerve to brain on one side, brain to nerve to muscle to force on the other,
   with a demand card pinned to each end (channels, delay, band on the left;
   slow, graded, plant-that-moves on the right). The asymmetry visible as the
   two cards disagreeing.
3. **What there is to match.** A 1 cm² square with 241 dots (fingertip) beside
   one with 58 (palm), drawn to scale, and beside them a square of the same size
   carrying the handful of contacts a device brings. Caption carries the source
   and that the absolute figures are estimates from fibre counts.
4. **Force arrives in lumps.** One axon branching to its fibres; three units of
   different size; the force staircase as units are added. Hands measurement to
   the EMG row in the caption.
5. **The loop.** p, u, w, e as one ring with the two learners marked and the
   recursion of S1 written beside it, each symbol pointed at its place in the
   ring.
6. **The rates add.** A square with η_u across and η_w up; the line η = 1 marked
   "rings" and η = 2 marked "blows up"; table C's nine cells plotted on it,
   the two that blew up drawn as crosses and not hidden under their neighbours.
7. **The cliff.** Wrong letters against the size of the change, three curves
   (never touched, topped up, slow), with the user's allowance drawn as a vertical
   line and the three points above it labelled.
8. **One day, then a reserve.** Table F's two curves (day 1, day 2) against the
   device's standing offset, with the gap between them annotated as "what the
   accuracy bought".
9. **The bill** (second author). Wrong letters above the no-block level
   against block length, 1 to 40 trials, for a device carrying 0, 0.2, 0.8
   and 1.6 key-widths: measured points with S6's straight lines through
   them. The top-up's flat row drawn beneath, and the day-of-change gain
   marked on the same scale, so the reader can see the block length at
   which refitting pays for itself.
10. **Seen against felt** (second author; belongs to section 3 of the
   story). One time axis in ms. Above it N2's felt route with its timed
   stations (linked, not redrawn in detail); below it the seen route with
   what we have: a band, not a point, for each of 5a's figures, each band
   labelled with its kind of measure ("a subtraction", "a model's
   quarter-point", "a rabbit cell"). No arrow joins bands of different
   kinds.

## 9. Labs (each starts at a result, plays at once, and has a null case)

- **Lab 1, "The clock."** One control: a slider over log time from 1 ms to
  1 month. Drawing 1 highlights the changes that have happened by that time and
  greys the rest, each with its preparation tag and its figure. *Null case:* at
  1 ms nothing has changed yet, and the lab says so rather than showing an empty
  frame.
- **Lab 2, "The loop."** Three controls: η_u, η_w, and the size of one change. The
  error record and the running share of wrong letters draw live; a readout shows
  η and turns to "rings" above 1 and "blows up" above 2, with the predicted
  steady-state spread from S3 printed beside the measured one. Opens at η_u = 0.05,
  η_w = 0.02 — a working loop, not a blank one. *Null case:* η_u = η_w = 0 leaves the
  error where it started, for ever.
- **Lab 3, "Calibrate, or wait."** Two controls: the policy (never touched,
  topped up, from scratch, on demand) and the size of the change. Twenty days of
  wrong-letter bars, with the calibration blocks shaded so their cost is
  visible. A third control (second author): the block length, 1 to 40
  trials, shown only for the two policies that have a block; S6's
  prediction is printed beside the measured bill. Opens on the crossover
  of table D. *Null case:* a change of 0.5
  key-widths makes all four policies the same, and the lab says that is the
  answer, not a failure.

Both labs 2 and 3 must be built from the same program as tables C to F, and
`check_claims.py` must compare the lab's numbers against the section's, not
against its own recipe. Every control is to be swept to both ends
automatically: marks inside the frame, no label overlap, finite readouts, no
console error, and nothing that throws and takes the lesson down. Lab 2 at
η > 2 must show the blow-up without the error record leaving its box or the axis
running through a label — the planned handling is a clamped frame **plus** a
printed "off the top at trial N" from the uncut calculation, since clamping at
the frame would otherwise change the visible slope.

**Reader's programs.** The two-learner loop in NumPy, about 30 lines, which is
`core.py` cleaned up; and the three policies as three short functions beside it.
No library route is promised beyond NumPy: there is nothing here a library does.

## 10. Practice (not answered anywhere in the body, the outputs or any reachable lab state)

1. Device A's standing offset is 0.2 key-widths, device B's is 0.8. A user types
   200 characters a day for a month. What does A's extra accuracy buy, and name
   one thing that would make the answer completely different.
2. Your device updates at η_w = 1.4 and is stable on the bench, replaying a
   recording. Why might it ring with a person in the loop, and what single
   measurement would show it?
3. A device carries 1.2 key-widths of correction and is refitted from scratch
   with a block of 15 trials in a session of 600. Work out the bill with S6,
   then say how large a day-of-change gain would have to be, and how often
   changes would have to come, for the refit to pay. (Rewritten by the
   second author: the first version's answer is now S6 itself. Neither 1.2
   nor 15 of 600 appears in any table, lab state or program output; to be
   searched again before hand-in.)
4. The user's allowance is 2 key-widths. A new case adds 1.2 and a change of grip
   adds 1.0. Predict what happens, then name the one measurement that would
   check your prediction before the user ever notices.
5. A sense whose fibres report only while the stimulus is changing: what must a
   device do to represent a steady press, and what does that cost it?
6. Which rows of the section-5 table would you expect to move if the same
   measurement were made at body temperature instead of room temperature, and
   why can you not say by how much?
7. Code: make the device's update depend only on the *sign* of the error. Does
   the η condition still hold? Measure, and say what replaced it.

Before hand-off, every answer phrase and setup of these seven is to be searched
against the body, the captions, the figure marks, the saved program outputs,
every screen-reader label and every reachable lab state. 2 and 7 are the ones at
risk from lab 2's readout; 3 is at risk from S4.

## 11. Links

**In (planned).** Neural Engineering: From Biological Questions to Engineered
Systems (N1) should point here for "the target changes while you use it".
Neural Development, Injury and Repair as Engineering Constraints already names
this row as a prerequisite.

**Out, by id.** `neurons-synapses-neural-signaling`,
`functional-neuroanatomy-brain-spinal-cord-and-peripheral-pathways`,
`neural-cell-biology-glia-myelin-metabolism-and-the-blood-brain-barrier`,
`hebbian-learning-synaptic-plasticity`,
`electrical-neural-stimulation-recruitment-charge-and-model-limits`,
`nonstationarity-decoder-recalibration-and-longitudinal-adaptation`,
`closed-loop-bci-stability-shared-control-and-failure-recovery`,
`sensory-neuroprostheses-hearing-vision-and-somatosensory-feedback`,
`emg-peripheral-nerve-recordings-and-motor-unit-signals`,
`neural-development-injury-and-repair-as-engineering-constraints`,
`psychophysics-and-signal-detection-for-neural-engineering`,
`neural-population-coding-tuning-curves`,
`neural-engineering-from-biological-questions-to-engineered-systems`,
`physical-units-and-circuit-foundations-for-neural-engineering`,
`motor-control-sensory-feedback-closed-loop-behaviour`.

**Exchange with N2, both ways.** N2 links here for the unaccounted part;
this page links back for the felt route's stations and prints section 5a's
two sentences.

## 12. Words, symbols and worlds — what was taken, and what gave way

The full block is written into `neuro-terms.md` under "Proposed by N5". It was
written **after** reading N1's, N2's and N3's entries, which appeared there
while this design was being made, and it gives way to them four times. The
collisions and their resolutions, recorded here so a reviewer can check them:

| Theirs | Mine, as first drafted | Resolved to |
| --- | --- | --- |
| N2: **reach** — can a device be placed where the signal is? | "the user's reach" — how large a mismatch a user can absorb | **the user's allowance** |
| N3: **α** — the exponent of the amplitude law A ∝ r^−α | α, the user's learning rate | **η_u**, with **η_w** for the device and **η = η_u + η_w** |
| N2: **d** — body distance in mm | d, the device's correction | **w** |
| N1: **the decade chart** — four logarithmic axes for the signalling chain | "the clock chart" | **the clock**, and the page links to N1's and says what differs: N1's time axis is how long a signal takes to cross the chain, this one is how long a *change* takes to happen and to fade |

N3 states it keeps *p* free, so `p` for the standing offset is clear. `τ` is
left free for the rows that will need a membrane time constant.

**Taken from the neighbours, unchanged.** Two things are adopted rather than
re-invented, and the page uses them without comment to the reader:

- N1's provenance markers **[source] / [choice] / [ours]**, already taken up by
  N3 and proposed batch-wide. Every number on the page carries one; the
  biological table of section 5 is all [source], the world's settings are
  [choice], and every figure in section 6 is [ours]. The brief forbids mixing
  the three in one sentence, and these markers are how the page obeys it.
- N1's **four obligations**, in the wording Neuro round 2 fixed (the first
  draft had the superseded four words): *what the dial really does*; *what
  else could produce the reading*; *where the description stops, with a
  number*; *how it stops and what remains after*. Sections 3 and 4 give each
  end's demands in exactly that order (section 7a has the table), so a reader
  arriving from N1 meets the same four questions. This row's addition is that
  every answer carries a date. "How it stops" is answered here only for the
  user's side (what the user keeps when the device is taken away); how a
  stimulating device stops belongs to row 506, and the page says so.

**World taken.** *The thumb and the keyboard* — a phone keyboard's key-centre
offsets against a thumb's aim. Units: key-widths; a character is wrong beyond
half a key. Checked against the list: no clash with the dropped ruler (N2), the
stairwell microphone (N3) or the arm that will not lift the mug (N1), nor
with N6's proposed roof-top hives. **The first author's block in
`neuro-terms.md` never added the world to the "Worlds taken" list; the
second author has added it there as proposed.**

**Second pass, after Neuro rounds 1 and 2 and after reading N1, N2, N3 and
N6's designs.** Give-ways made by the second author, all in this file and in
N5's own block of `neuro-terms.md`:

| Theirs | In the first draft | Resolved to |
| --- | --- | --- |
| Round 2: **the four obligations** reworded; "failure mode" and "off switch" superseded | the four superseded words | round 2's wording, and 7a built on it |
| Round 1: **tolerance** — the error that fills the room a decision leaves | "more than half a key" with no name | half a key **is** the tolerance; said once, and kept apart from the allowance |
| Round 2: **a limit, not a rival** — an arm that reads the generator | no such arm | the arm that reads `p` is printed as **the limit** (table J) and never ranked |
| N3: **trace** — what an electrode writes down | "error trace" in lab 2 | **error record** |
| N3: **a unit** — a sorter's proposal for one cell | "241 units per cm²", "334 recorded units" (the source's word for single nerve fibres) | **fibres**; "units" only for sorted cortical units (Sadtler, Ganguly), where it is N3's sense. *Motor unit* is defined at first use as a different thing |
| N1: **the dial** — what the device sets | "the dial that decides" (of the allowance) | **the setting that decides** |
| N1: **the chain**, **link** | "the real chain drawn" (drawing 2) | **pathway** |
| N6 (proposed): **the noise floor** | "Floors" for the no-mismatch level | **lowest possible level**; "floor" is kept only for the do-nothing arm, as the brief uses it |
| N2: **Φ** the standard normal distribution function | not used | used in S6, as N2 defines it |

**One clash is not mine to settle and goes to the coordinator.** N6's design
uses *mismatch* for unequal electrode impedances ("a 1 kΩ mismatch", "the
mismatch limit"); it is not in N6's word table but it is in its derivation
4.8 and its drawings. Here **mismatch** is a defined term with a symbol,
*m = p − u − w*. If the coordinator gives the word to N6, this row's
fallback is **the remainder** (what the two corrections leave), symbol
unchanged. Nothing else in the design depends on the choice.

**Symbols, complete list after the second pass:** *p*, *u*, *w*, *m*, *e*,
η_u, η_w, η = η_u + η_w, σ_trial, *u*_max, and two the first
block left out: **ρ** (share of the user's correction kept from one trial
to the next) and ***W*(x)** (share of wrong letters at mismatch *x*). *n* and
*T* are N6's (constant-phase exponent, temperature), so S6's block length
and session length are written in words on the page; they appear as letters
only in this file.

## 13. Claim ledger

**Who read what (second author's note).** The passages of Krasoulis et al.
2019, Ganguly & Carmena 2009 and Yedutenko et al. 2021 were opened again by
the second author on 26 December and every quoted phrase below was found,
with one correction (Krasoulis: "fixed" is our word, not the paper's). The
rows for Woods, Eickhoff, Kitago and Avraham are the second author's own
reading. **The five sources hosted on PMC (Bi & Poo, Bliss & Lømo, Sadtler,
Johansson & Vallbo, Mannard & Stein) rest on the first author's reading
alone**: PMC bot-checks intermittently, a bot check ends our use of a
document, and re-opening them would have risked losing sources that were
read properly once. The design reviewer should open at least Bi & Poo and
Sadtler. All web reading in this row went through a fetch tool that returns
short quoted fragments; where a quotation above is a fragment, the page
prints the fragment and not a reconstructed sentence. **No table was read
from a page image in this row, so no number on the page may come from a
table**: every figure above is from running text, an abstract or (marked) a
caption.

**Bi & Poo and Sadtler after the closure review (added 26 December, corrections round 1).**
Both were read by the earlier authors (the first author's reading, confirmed by the design
reviewer, who was served both at PMC on 26 December). At the closure review PMC served a bot
check for both, so they could not be reopened, and under the rule no other copy was tried.
Every sentence of the page that rests on them was checked against what those two readings
record (the Bi & Poo rows above and the design review's section 6): the two Bi & Poo rows of
the section-1 table, the clock's window and "read 20 to 30 min" bands, the first row of the
closing table, practice 6's solution, and the Sadtler row with both monkeys' p values. None
says more than was read. The same note stands in `public/learn-code/plasticity/data-provenance.md`.

**Ganguly & Carmena, corrected wording.** The closure reviewer's served passage ties "14 of
the 15 units" to a 10-day comparison; "days 9–19" in the row below is this file's reading.
The page now says "over a 10-day comparison".


`P` read in the source's own text; `A` only the abstract was served (the full
text is page images on the host); `S` read in a review that cites an original I
did not open — both are named on the page; `C` own calculation; `R` own pilot
run; `X` refused or not served, not cited anywhere.

| Claim | Source | Mark |
| --- | --- | --- |
| 20 ms window (potentiation when the postsynaptic spike peaks within 20 ms after presynaptic activation, depression within 20 ms before), transition range ~5 ms, "a surprisingly narrow time window of 20 msec"; +48.4 ± 9.9 % (n = 14, spike within 15 ms, measured 20–30 min after); −18.0 ± 3.2 % (n = 12); absent onto GABAergic postsynaptic cells (−0.3 ± 3.4 %, n = 5; −1.7 ± 2.0 %, n = 4) | Bi & Poo 1998, *J Neurosci* 18(24):10464 — Abstract, Results ("The critical window for synaptic modifications", "Dependence on postsynaptic cell type"), Discussion | P |
| Low-density dissociated cultures from embryonic-day-18–20 rat hippocampus, 8–14 days in culture, "all experiments were performed at room temperature" | same, Materials and Methods | P |
| "potentiated for periods ranging from 30 min to 10 hr"; "rabbits anaesthetized with urethane"; perforant path to the dentate area; latency reduction in 57 % of experiments, population EPSP amplitude in 43 %, population spike amplitude in 40 %; conditioning "10-20/sec for 10-15 sec, or 100/sec for 3-4 sec" | Bliss & Lømo 1973, *J Physiol* 232(2):331 — Abstract | A |
| Two male rhesus monkeys, proximal arm region of M1, 96-channel arrays, 85–91 units a day; 10-dimensional intrinsic manifold by factor analysis (estimates 4–16); 600 trials (J) or 400 (L) perturbed then 200 washout; learning significantly greater within-manifold (success-rate change p < 10⁻³ for J; acquisition time p < 10⁻⁴ for J, p = 0.0014 for L) | Sadtler et al. 2014, *Nature* 512:423, NIH author manuscript | P |
| Two adult male rhesus monkeys, bilateral M1, 75–100 units a session, ensembles of 15 and 10; fixed decoder held "up to 19 d"; monotonic rise in performance and fall in time-to-target; "a stable level of performance was evident after day 8"; "14 of the 15 units did not experience a significant change in PD" over days 9–19; a newly trained decoder "caused a drop in BC performance" and the old one resumed rapidly; daily retraining gave "more variable daily performance" and "no similar trend of cortical map stabilization"; a shuffled decoder "dramatically reduced the ability to predict limb position" yet still allowed a map to form | Ganguly & Carmena 2009, *PLoS Biol* 7(7):e1000153 | P |
| 334 low-threshold mechanoreceptive units, median nerve, percutaneous tungsten needles, conscious human subjects; relative densities palm : main finger : fingertip = 1 : 1.6 : 4.2; fingertip "as high as 241 u./cm2", palm 58 u./cm², both estimated from myelinated fibre counts | Johansson & Vallbo 1979, *J Physiol* 286:283 — Abstract | A |
| Isometric soleus of anaesthetised cats, random stimulation of divided ventral roots; "closely approximated by the frequency response function for a simple, linear, second-order system near critical damping"; lengthening or raising the spike rate gives "increased damping and lower natural frequency"; "much less responsive to the higher frequency components contained in individual action potentials or generated in tremor" | Mannard & Stein 1973, *J Physiol* 229(2):275 — Abstract | A (**no cut-off in Hz is printed on the page**: the full text is page images) |
| Gain adaptation "over at least two different timescales: within 0.1–1 s and 2–17 s of a contrast change"; photoreceptors alter processing speed "over about 1.5 s" while inner retinal neurons change kinetics "almost instantaneously"; salamander object-motion-sensitive cells decline "by 27–78% with the time constant of 2.6–17 s" (the review cites Ölveczky et al. 2007); "it takes between 30 and 100 ms for a light flash to reach the brain" (the review cites Maunsell & Gibson 1992; a whole-visual-system figure) | Yedutenko, Howlett & Kamermans 2021, *Front Cell Neurosci* 14:595193 — sections "Basics of Contrast Adaptation", "A Diverse Set of Retinal Computations" | S (review read; the originals were not opened, and the page says so) |
| 10 able-bodied participants (nine male, one female, median age 26.5) and 2 men with transradial amputation; one session of about 140 min; a regularised Wiener filter from EMG to five degrees of actuation, trained once ("during the short resting interval between the initial data collection and real-time control evaluation"; the text describes no later update and does not use the word fixed); late blocks better than early (p = 0.02, d = 0.612, paired t, n = 12), 9 of 12 improved, "within ~20 min of interaction with the prosthesis"; finger-position variability fell (p = 0.01); offline R² against real-time error p = 0.69, n = 12, so "it is not possible to predict the performance of real-time finger position control"; the authors attribute the change to "user adaptation in muscle recruitment" | Krasoulis et al. 2019, *Front Neurosci* 13:891 | P |
| S1 to S4: the recursion, the condition η < 2, the steady-state spread σ_trial·√(η/(2−η)), trials-to-halve ln(½)/ln(1−η_u) | own derivation | C |
| The numeric check of S3 and of the divergence at η = 2.1 | `loop.py` | R |
| Tables A, B, C and the trials-to-halve figures | `loop3.py` | R |
| Tables D, E, F and every paired difference | `loop4.py` | R |
| Tables G to J; S6's check | `loop5.py` with `core2.py`, output saved as `loop5.out` | R |
| Simple visual reaction time "231, 213 ms when corrected for hardware delays"; "total delays introduced by the video display and mouse averaged 17.8 ms"; "SDT latencies, obtained by subtracting MIT latencies from SRT latencies, averaged 131.2 ms"; "Intraindividual SRT SDs (mean 40.0 ms)"; 1,469 subjects aged 18 to 65; bull's-eye shown for 200 ms, mouse button | Woods, Wyma, Yund, Herron & Reed 2015, *Front Hum Neurosci* 9:131 — Abstract, Methods (Timing Calibration), Results (Experiment 1) | P. **No mean tapping time is in the text; a Table 2 value (52.7 ms, experiment 2) was seen only as text and is not printed** |
| "the average timing of the 25th and 75th percentile of the cumulative VE time-course was 89 and 199 ms for V1" and "151 and 258 ms for the extrastriate regions"; five participants, MEG and fMRI, contrast-defined bars and circles | Eickhoff, Hillebrand, Knapen, de Jong & Dumoulin 2026, *PLoS Comput Biol* 22(7):e1014434 — Results, Methods | P. First-peak values (81 and 112 ms) are in a supplementary figure caption only and are **not printed** |
| "it takes ~60 ms for a light flash … to elicit a response from a rabbit ganglion cell" | Yedutenko et al. 2021, caption of figure 5C, adapted there from Berry et al. 1999 | S (a review's caption; the original not opened) |
| "Adaptation is commonly described mathematically with the state space model framework"; "A ≤ 1 is the trial-to-trial retention rate, B is the adaptation rate"; 40 healthy right-handed adults (28.3 ± 7.4 years, 18 women); 80 trials under a 30° rotation; "the asymptotic error (last 20 trials of initial learning) was 7.4 ± 3.6°" | Kitago, Ryan, Mazzoni, Krakauer & Haith 2013, *Front Hum Neurosci* 7:307 — Introduction, Materials and methods, Results | P. **The equation itself did not render in the text served and no value of A or B is printed there**, so the page borrows the form in words and quotes no rate |
| "A total of 104 healthy volunteers (aged 18 to 40 years; 64 females)"; 24 in experiment 1; cursor "rotated 45° with respect to the position of the hand"; probe-trial shift "markedly less than that observed on the Rotation trials (17.3° ± 2.23°"; 180 movement cycles of 4 movements; experiment 2: 16 in the test group, feedback on "a fixed path, rotated 15°", blocks of 100, 10, 60 and 100 cycles; "the attenuation of adaptation was significant (−3.28° ± 0.91°"; after-effect to late-learning ratios 0.94 and 0.85; "Explicit learning shows savings, while implicit adaptation becomes attenuated" | Avraham, Morehead, Kim & Ivry 2021, *PLoS Biol* 19(3):e3001147 — Abstract, Results, Methods | P. Its sentence that errors of "approximately 6° to 60°" give "an invariant rate and magnitude of adaptation" cites a paper we did not open and is **not printed as a finding** |
| The earlier per-trial-retention pilot whose confound is reported in 6.5 | `loop2.py` | R |
| Smith, Ghazizadeh & Shadmehr 2006, *PLoS Biol* (two timescales of motor adaptation) | PMC answered with a browser check | X — not read, not cited; the two-timescale idea is therefore absent from the page |
| Shadmehr & Mussa-Ivaldi 1994, *J Neurosci* | jneurosci.org returned HTTP 403 | X — not read, not cited |
| Kim, Morehead, Parvin, Moazzezi & Ivry 2018, *Commun Biol* (saturation of implicit adaptation) | nature.com returned HTTP 503 on three attempts | X — not read, not cited. **Consequence: the user's allowance in our loop is a modelling choice, not a quoted figure, and the page says so.** The only measured thing of that shape we could open is the outside-manifold result of Sadtler et al. |
| Milner-Brown, Stein & Yemm 1973, *J Physiol* (orderly recruitment in humans); De Luca & Hostage 2010, *J Neurophysiol* (firing rates and thresholds) | PMC answered with a browser check for both | X — not read. **Consequence: the size principle and any motor-unit firing rate are NOT asserted on the page.** Motor units are drawn as the lumping of force and handed to the EMG row |
| Bickel, Gregory & Dean 2011, *Eur J Appl Physiol*; Gregory & Bickel 2005, *Phys Ther* (recruitment order under electrical stimulation) | no open full text found; the Oxford page served a different article and refused the PDF | X — not read. **Consequence: no claim about recruitment order under stimulation appears on the page.** The border to Electrical Neural Stimulation: Recruitment, Charge and Model Limits is named instead |

## 14. Experiment plan, fixed before the final runs (revised by the second author)

**Seeds.** Pilots 1 to 4 used seeds 1000 to 5039 and pilot 5 used 7000 to 7019.
The first draft planned the finals on the pilots' own seeds. Since pilot 5 has
now looked at lists, **every final run uses a seed no pilot has used**:
`20000 + 100·E + run` for experiment E and run 0 to 39. The pilot tables in
section 6 are design evidence and no page number is taken from them.

**Common and frozen** (unchanged from the pilots, chosen before any result was
read, all [choice]): σ_trial = 0.30 key-widths; 200 trials a session and 20
sessions unless a table varies them; user rate η_u = 0.05; 0.67 of the
correction kept across a session and 0.85 overnight; calibration block 20
trials where one length is used; slow device η_w = 0.02; tolerance half a key.
**Nothing is re-tuned after pilot 5.** Where pilot 5 showed an arm's best at the
end of its list, the list is widened for the finals and the arm is printed
**both** at the common setting and at its own best, with the best chosen on runs
0 to 19 and scored on runs 20 to 39.

**What every arm is told and what it sees** (printed on the page beside the
first table). Never touched: sees nothing. From scratch and top-up: the errors
of their own calibration block, nothing else. On demand: also yesterday's mean
error. Slow nudge: every trial's error. None of them sees `p`, `u`, the
allowance, or when a change happened. The limit sees `p` and is not ranked.

Claims to be settled, with what would count against each:

- **E1 the cliff.** Table D at 40 runs, with 2.0 to 2.5 split finer (2.1, 2.2,
  2.3, 2.4) and the allowance at 1.0, 2.0, 3.0, so that the crossing is shown to
  move with it, as a threshold claim requires. Claim: for every allowance the
  untouched device first passes .25 wrong letters at a change between the
  allowance and the allowance plus 0.6, and below the allowance it is within
  0.03 of the slow nudge. The share of the 40 runs that fail (above .5 wrong
  letters) is printed for every cell with its 95 % interval, not only the mean.
  *Against:* a crossing that does not follow the allowance.
- **E2 the bill.** From scratch and top-up at blocks of 1, 2, 5, 10, 20, 40 of
  200 trials, at device offsets 0, 0.2, 0.8, 1.6, with S6's prediction beside
  each cell. Claims: (i) from scratch minus never touched over days 2 to 10 is
  within 0.015 of S6 in every cell; (ii) at its best block, from scratch is
  within 0.015 of never touched before the change and at least 0.10 better
  after it. *Against (i):* a gap that grows with the offset, which would mean
  the block is not the reason. *Against (ii):* either side.
- **E3 the rates add.** Table C at 20 runs with a finer sweep near η = 2
  (1.90, 1.95, 1.99) and the measured spread beside S3's prediction. Claim:
  measured mean |error| within 10 % of the prediction for every cell with
  η ≤ 1.8. The page says that this agreement is **by construction** (the
  program is the recursion); what it tests is that the user's retention and
  ceiling, which S3 ignores, do not matter at these settings. *Against:* a
  systematic gap.
- **E4 the worked case.** Tables E and F plus the paired rows, 40 runs. Claim:
  the day-1 penalty of a four-times-larger standing offset is above 0.03, the
  days-2-to-10 penalty below 0.01, the days-11-to-20 penalty above 0.10.
  *Against:* any of the three on the wrong side.
- **E5 the control for the reserve** (reworded after table G). The same
  comparison at allowances 2.0, 2.5, 4.0 and none. Claim: the days-11-to-20
  penalty is above 0.10 only where offset plus change exceeds the allowance,
  and below 0.03 elsewhere. It is **not** claimed to fall to the days-2-to-10
  size. *Against:* a penalty above 0.03 where the sum fits.
- **E6 the dullest rule and the limit.** `none` and the limit run in every
  table, so that every comparison has both ends beside it.
- **E7 a second world.** The same policies with the standing offset moving as a
  slow sine instead of a random walk. No claim is promised; a disagreement is
  printed.
- **E8 the two numbers we picked** (new). Table H's nine pairs of retention at
  40 runs. Claims: the order of the policies is the same in all nine; the
  days-2-to-10 penalty of the larger offset is below 0.01 where 0.85 or more is
  kept overnight and above 0.01 where 0.50 is. The page then states "accuracy
  buys one day" with that condition in the same sentence. *Against:* a
  reversal of order in any pair.
- **E9 every arm along its list** (new). Slow nudge at η_w = 0.002 to 0.5 (eight
  values, as table I); top-up share 0.25 to 1.25; block length as in E2. The
  page prints the whole list for the arm it says is beaten, first.

**Simple rivals, and where each must be named.** The frozen rival and the
fresh-fit rival are the two the row was given. Beside them: the top-up (the
fresh fit's simple repair), the slow nudge, `none`, the limit, and the plain
middle (a partial top-up). Opening, section 6, section 7, the answer, the
closing table and the Readiness line each say: the frozen rival is level with
the best arm below the allowance when the correction is kept overnight; the
fresh-fit rival is ahead on the day of a change and beyond the allowance; top-up
and slow nudge are level or ahead everywhere in these worlds; and all of this
is one number in a toy.

**Cost.** Used so far: 5.7 processor minutes of 20 (4.5 first author, 1.2
second). The rule is to stop at 80 %, 16 minutes, and ask. Measured rate from
pilots 4 and 5: about 42 ms a run of 20 sessions. Planned final runs: E1 about
1,300, E2 about 2,100, E3 about 360 (longer runs), E4 and E5 about 600, E6 about
300, E7 about 500, E8 about 1,450, E9 about 500: roughly 7,100 runs, **about
5 processor minutes** at the measured rate, to be confirmed on the first call
(E4, the worked case) before the rest are queued. That gives about 10.7,
leaving 5.3 below the stopping line for the page's own checks and for
`check_claims.py`. **The cut, written down now:** if the first call runs more
than 1.5 times slower than planned, E7 goes first, then E8 drops to 20 runs,
then E1's finer split. E2, E4 and E5 are never cut: they carry the two verdicts
and the worked case. Each call runs through `small.sh` with `timeout 590`,
prints its own processor time, and the total is added up after every call.

## 15. Open questions for the design review

1. **The acting end is thinner than the sensing end**, because four of the
   sources that would have carried it were refused or served as page images
   (ledger rows marked X). It rests on one abstract (Mannard & Stein), on the
   demand side (Krasoulis's offline-against-real-time result), and now on two
   human adaptation papers (Kitago, Avraham) for what the user does. Is that
   enough, or should the muscle's biology be handed wholly to the EMG row?
2. **The user's allowance is a modelling choice.** Kim et al. could not be
   opened. Avraham et al. now stand beside it as a measurement in people of the
   right shape (the unaware part reached 17.3° under a 45° rotation, and was
   smaller the second time), and Sadtler's outside-manifold result as one in
   monkeys. Neither is a ceiling on *total* correction: a person also re-aims on
   purpose, and the toy has no such second route. The page says so in the same
   paragraph. Does that read honestly enough, or should the cliff be shown only
   as "suppose the user could carry no more than this"?
3. **Review-mediated figures.** Five retinal numbers come from a review, one of
   them from a caption (mark S). The page names the review and the original it
   cites and says which was read. Keep, or drop?
4. **Table B's non-monotonic `fixed` row** is unexplained after the retention
   confound was removed. It supports no claim. E2 replaces table B on the page;
   the wobble is reported in the provenance file only. Acceptable?
5. **The world.** "The thumb and the keyboard" is fresh against the four worlds
   now registered or proposed. Two Meta lessons mention a phone keyboard in a
   one-line practice item. A real keyboard's autocorrect is not what the page
   models, and the page must not suggest it is: one sentence says the world is
   a picture and its numbers are invented.
6. **Forty runs.** The reserve comparison has a half-width of 0.047 to 0.066
   against an effect of about 0.2, because some runs pass the allowance and
   some do not. E1 therefore prints the share of runs that fail. Is 40 enough,
   or should E5 alone get 80?
7. **"Mismatch"** is used by N6 for unequal electrode impedances. Coordinator's
   decision (section 12); the fallback is "the remainder".
8. **The verdict on refitting changed between the two authors.** The first
   draft said "dominated"; the list in table I says "a bill, S6, and with a
   short block nearly nothing". In a one-number world a refit needs two
   trials; a real decoder's block is long because it has many numbers. The
   page says that this is where the toy stops and names the row that owns it.
   Is a sentence enough, or should the toy get a second parameter (a gain as
   well as an offset) so that the block has to be longer? That would cost
   processor time the row may not have.
9. **PMC sources rest on one reading** (section 13). The reviewer is asked to
   open two.
10. **5a is modest by design.** It gives N2 two sentences: a sense is not a
    wire, and the rest is not "the decision". No human arrival time at visual
    cortex was found in running text of an open source; the 89 ms is a model's
    quarter-point. If the reviewer knows an open source with a timed arrival,
    5a takes it.

## 16. Summary

**Story in ten lines.**
1. A name comes out wrong on a phone for a week and then stops: the keyboard
   moved and so did the thumb. A device on the nervous system is in that
   position, and so is its user.
2. Plasticity is a measurement with five parts: what, how much, over what time,
   how long it lasted, in what. A dish, an animal and a person are three
   settings and their numbers do not carry across.
3. The clock: 20 ms (a synapse in a dish), 0.1 to 17 s (a retina resetting its
   gain), 20 minutes (a person inside a device), 8 days (a monkey's map, with
   the decoder held still).
4. The sensing end demands many channels, a delay budget that the sense has
   already partly spent (a sense is not a wire), and a signal that keeps
   changing, because a constant is not reported.
5. The acting end demands a slow, graded command into a muscle whose response
   moves, and a good offline fit did not predict control.
6. Both ends answer N1's four obligations, each answer with a date. What the
   user learns stays in the user when the device is taken away.
7. Two learners on one error: the rates add, the pair is stable only below 2,
   and speed is paid for in noise, exactly.
8. Hold the decoder still: level with the best while the total stays inside
   what the user can carry and the user keeps it overnight; beyond that it
   fails outright.
9. Refit from scratch: wins on the day of a change and beyond that limit;
   otherwise pays block length times what the device carries. Top-up and a
   slow nudge never pay it.
10. The worked case: a four-times-larger offset costs 4.6 points on day 1, 0.4
    over days 2 to 10, 19.8 after one change. The user's learning outweighs the
    device's accuracy, and it is a budget.

**Pilot numbers** (our simulation; wrong letters). Day 1 and day 2 at offset
1.6: .223 and .116 against .096 and .100 at none. Paired, offset .80 against
.20: +0.046 ± 0.005, +0.004 ± 0.001, +0.198 ± 0.047 (40 runs); the control at
allowance 2.5 and above: +0.018 ± 0.003 or less (20 runs). The cliff: .138 at a
change of 2.0, .516 at 2.5, .953 at 3.0, slow nudge .113 to .118. From scratch
minus never touched, days 2 to 10: +0.068 ± 0.004 at a 20-trial block (S6
predicts 0.075), +0.007 at 2 trials (0.0075), +0.002 ± 0.002 with nothing
carried. Top-up against from scratch at 20 trials: −0.078 ± 0.001. Rates: mean
|error| .241 to .675 as predicted, blow-up past η = 2. Limit .094, none .83 to
1.00. Overnight retention at 0.50 instead of 0.85 raises the days-2-to-10
penalty from .004 to .020.

**World used.** The thumb and the keyboard; key-widths; tolerance half a key;
invented numbers throughout.

**Processor time.** 5.7 of 20 minutes used; finals planned at about 5.

**Open questions.** Section 15, of which the coordinator's are 7 (the word
*mismatch*) and 8 (whether the toy should get a second parameter).

DESIGN READY


## Design review (26 December 2026, independent design reviewer)

**Verdict: APPROVED WITH CHANGES.** The core stands and reproduces: two learners on one
error, the cliff, the offset penalties, the allowance control, the retention condition.
Four verdicts do not stand as written (changes 1 to 4), and the page would have printed
them as findings.

My programs: scratchpad `plasticity-review/` (`world.py`, `r0.py` to `r4.py`, with `.out`
files). The world is written from sections 3 and 4 of this file, not from `core.py`:
vectorised over runs, 200 runs a cell, every arm on the same random numbers. Seeds 91000
to 99000, none used by the authors. Processor time 96 s in all (first run timed alone:
0.27 s for 200 runs of 20 sessions). Everything below marked [mine] is simulation, wrong
letters, mean unless said.

### 1. Reproduction on other seeds

| Claim | Design | Mine (200 runs) |
| --- | --- | --- |
| Cliff, frozen, change 2.0 / 2.5 / 3.0 | .138 / .516 / .953 | .137 / .516 / .954; share of runs above .5 at 2.5: .95 |
| Cliff follows the allowance (1, 2, 3), frozen at allowance + 0.2 / + 0.6 | planned | .184, .202, .223 / .635, .642, .648 |
| Offset .80 minus .20, day 1 | +0.046 ± .005 | +0.048 ± .002 (median +.045) |
| Same, days 2 to 10 | +0.004 ± .001 | +0.003 ± .0005 |
| Same, days 11 to 20 | +0.198 ± .047 | +0.178 ± .021, **median +.127**; five batches of 40: .166 to .212 |
| Allowance 2.5 / 4.0, days 11 to 20 | +0.018 / +0.016 | +0.019 ± .003 / +0.015 ± .0005 |
| Kept overnight .50, days 2 to 10 | +0.020 | +0.017 ± .001 |
| Refit minus frozen, offset .80, block 20 / 2 | .068 / .007 (S6: .075 / .0075) | .069 ± .001 / .006 ± .001 |

All directions hold. Two notes. The after-change penalty is skewed (12 % of runs fall
off the cliff, the rest do not), so mean and median differ by a third: print both and the
share of runs. And two of the planned success lines would fail as written (sections 2a
and 2c below).

### 2. Simple rivals in their best form

**2a. The frozen rival was not given its one fit (weight 1).** `neuro-terms.md` defines it
as "a decoder fitted once and never touched again". In tables E, G, H and the worked case
the frozen device is never fitted at all and carries 0.80 for ever. With one fit on day 1
(same block as the others) and nothing after [mine, worked case]:

| arm | day 1 | days 2 to 10 | day 11 | days 11 to 20 |
| --- | --- | --- | --- | --- |
| frozen, never fitted | .153 | .106 | .385 | .332 (median .299) |
| **frozen after one fit**, block 20 | .175 | .101 | .214 | **.125** |
| top-up daily, block 20 | .175 | .101 | .189 | .110 |
| slow nudge .02 | .139 | .103 | .180 | .111 |

Frozen-after-one-fit minus top-up, paired: −0.0002 ± .0003 before the change, **+0.015
± .001** after it. So "the frozen rival fails after one change of 1.5" is true only of a
device nobody ever fitted. The worked case is still worth telling, but as what it is: an
offset that the one fit did not remove (it arrived after the fit), plus a second change.
Every table gives the frozen rival its fit; the never-fitted device is a separate row
with that name.

**"Level with the best arm" is too strong.** Inside the allowance the frozen device pays a
carrying charge that grows with what the user carries, because the user forgets a share
each session and each night: .113, .138, .171 at a change equal to an allowance of 1, 2,
3, against .106 to .118 for the slow nudge [mine]. E1's line "within 0.03 of the slow
nudge below the allowance" fails at allowance 3 (.05). Say "within .03 up to two
key-widths carried, and rising", and print the charge.

**2b. The bill rests on a choice the design does not state (weight 2).** In `core.py` the
user does not learn during a calibration block: twenty trials at an error of 0.8, seen and
counted as wrong letters, and no correction, although S4 says the same user halves any
error in 13.5 trials. Let the user learn in the block as everywhere else [mine, days 2 to
10, refit minus frozen-after-one-fit]:

| offset | block | S6 | user frozen in the block | user learns in the block |
| --- | --- | --- | --- | --- |
| 0.8 | 2 | .0075 | +.011 | +.011 |
| 0.8 | 20 | .0746 | +.072 | **+.014** |
| 0.8 | 40 | .149 | +.144 | **+.010** |
| 1.6 | 20 | .090 | +.090 | **+.044** |

The bill at the common block length is five times smaller, and no longer grows with the
block. S6 is therefore an identity under three choices (device off, errors counted, user
not learning), not a property of refitting. The page must pick one of two honest forms and
show the other as a control: either the block gives feedback and the user learns (then the
bill is small and S6 is an upper bound), or it gives none (then the user does not learn,
but the cost of a block is trials not typed, not wrong letters, and the unit changes).

Also in S6: against **top-up at the same block** it holds within .003 in every cell with a
block of 2 or more (offset 1.6, block 20: .0899 against .0904). Against the never-fitted
frozen device, which E2(i) uses, it misses by .016 to .018 at offset 1.6, and the gap
grows with the offset: exactly the pattern E2 calls "against". The cause is the baseline's
own carrying charge. Change the baseline. S6 also omits the cost of a noisy estimate:
+.009 at a block of 1 and +.005 at 2 with nothing carried, where S6 says 0.

**2c. A rival the design lacks: refit only when the recent error rises (weight 3).** The
design's "on demand" arm fires a day late, on yesterday's mean |error| passing .5, and
was dropped after table A. In its plain good form (mean of the last 20 errors beyond ±.25
or ±.4, checked every trial) [mine, worked case]:

| arm | fires in 20 days | days 2 to 10 | day 11 | days 11 to 20 |
| --- | --- | --- | --- | --- |
| refit daily, block 20 | 20 | .174 | .192 | .191 |
| refit daily, block 2 | 20 | .112 | .115 | .113 |
| detector, then a from-scratch refit, block 20 | 2.0 | **.103** | .218 | **.116** |
| detector, then a from-scratch refit, block 2 | 2.0 to 2.5 | .103 | .132 to .141 | .107 to .108 |
| detector, top-up in place (no block) | 3.6 | .102 | .183 | .113 |
| top-up daily, block 5, share 1.0 | 20 | .103 | | .104 |
| the limit | | .097 | .097 | .096 |

A from-scratch refit with its full 20-trial block, fired only when needed, loses .002
before the change instead of .07. So "otherwise pays block length times what the device
carries" is true of a refit **on a schedule**. That is the third time this verdict has
moved (dominated; a bill; a bill for scheduled refits under one choice about the user).
The detector goes into every table that concludes, chosen on the choosing runs like the
other arms. It does not beat top-up or the slow nudge (pooled +0.002 ± .0004 and +0.0002
± .0003), so the list of best arms gains a member and no new winner.

**Averaging the last few days' blocks** (2, 3 or 5 days): no gain. .109 before the change
at a block of 2 against .112 for the plain refit, and worse after it (.116 to .121 against
.113). One line in the provenance file is enough.

**2d. List ends.** Refit: adding a block of 1 is enough. 1 and 2 tie (.1132 / .1129
against .1119 / .1132) and a block of 0 is the frozen arm, so the list is closed. But say
why the best block is so short: the user cleans up after a noisy fit. With an allowance
of .25 the best refit block is 5 (.157, .128, .122, .136, .171, .241 at 1, 2, 5, 10, 20,
40), with none it is 5 to 10 [mine]. Top-up share: with 1.25 and 1.5 added the best share
at a block of 20 is 1.0, inside the list. But the best share moves with the block (.5 to
.75 at a block of 1, .75 at 2, .75 to 1.0 at 5), so the two lists must be crossed, not
searched one at a time. The joint best (block 5, share 1.0) is .002 ahead of the design's
(block 20, share 1.0): no change of conclusion.

### 3. "The rates add; stable only below 2; speed costs noise exactly"

My derivation. u ← ρu + η_u(m + ε_u), w ← w + η_w(m + ε_w), so
m ← m + (1 − ρ)u − η_u(m + ε_u) − η_w(m + ε_w). With ρ = 1 and one shared ε this is
m ← (1 − η)m − ηε; stable iff |1 − η| < 1; Var(m) = ησ²/(2 − η). Checked: .0567 / .1494 /
.2445 / .4575 / 1.3053 against .0571 / .1500 / .2449 / .4583 / 1.3077. "Exactly" is
earned for that case and no other. Each condition, removed [mine]:

| Condition dropped | What replaces the statement | Check |
| --- | --- | --- |
| Both read the same noisy error | Var(m) = (η_u² + η_w²)σ²/(η(2 − η)). Two independent readings cost less noise | η_u = .3, η_w = .5: sd .178, not .245 |
| Nothing forgotten (ρ = 1) | Stable iff 2η_u/(1 + ρ) + η_w < 2. The rates no longer simply add; the user's counts for more | ρ = .9, rates 1.5 + .45 = 1.95: passes 10⁶ at trial 538. ρ = .5, 1.4 + .2 = 1.6: diverges. At the toy's ρ = .998 the shift is 0.1 % |
| ρ = 1, again | A standing offset leaves a constant remainder (1 − ρ)p/(1 − ρ + η_u): .033 at p = .8. This is the frozen arm's carrying charge. With any η_w > 0 the device ends up carrying everything (u = .02, w = .81) | so "what the user has learned stays in the user" is false for the slow-nudge arm of the toy, and that is why it survives beyond the allowance |
| No ceiling | Above 2 the pair does **not** grow without limit while η_w < 2: it swings at a size set by the allowance (sd 5.7 at allowance 2, 11.4 at 4, rates .9 + 1.3). Unbounded only when η_w alone passes 2 | table C's "blew up (14.6)" is such a bounded swing |
| p constant | Var(m) = (ησ² + q²/η)/(2 − η) for a drift step q. Slowness costs too; the best rate is inside | q = .03: sd .156 at η = .02, .097 at .1 |

Required: the five conditions stand in the statement box of S1 to S3 (not only "drop any
and the factor changes"); summary line 7 and the answer say "in the linear loop with
nothing forgotten"; "blows up" in lab 2 and drawing 6 becomes "swings as wide as the
allowance lets it" wherever the ceiling is on; and the page says once that the price is
paid on the sum, so the user's own rate already pays part of it.

### 4. How much is by construction, and the second parameter

Nearly all of it. The cliff sits at the allowance because the user's correction is
clipped there. S3 is the recursion. S6 is the block's share of the session times W, under
2b's choices. Top-up cannot lose to a refit when the device is one number. "One day" is
η_u = .05 against 200 trials a session: the offset is paid in the first few dozen trials,
and "a day" is the session length we chose. E1's "a crossing that does not follow the
allowance" and E3's gap cannot happen. What the runs add is the size of the noise terms
and of the carrying charge.

So the page presents sections 5 to 7 as **what follows from five stated choices** (a user
who corrects in proportion and forgets a share; a hard ceiling; one number; a block with
the device off; the same error seen by both), with one control per choice that removes
it: the allowance control (table G, done), learning in the block (2b), independent
readings and forgetting (section 3), retention (table H, done), and one number (below).
Words such as "found", "measured" and "wins" give way to "follows" and "in our loop".
The hard ceiling has no measured counterpart for a person's total correction (Avraham's
17.3° is the unaware part alone; Sadtler's result limits the **kind** of change, not its
size), so the cliff is told as "suppose the user could carry no more than this": the
author's question 2, answered yes.

**Ruling on the author's question 8 (a gain as well as an offset).** Processor cost is no
obstacle: the same loop with a gain term ran at the same speed (0.28 s for 200 runs). The
cost is a new choice (what a user can learn of a gain) and page length in a lesson already
heavy with policies. Ruling: **the toy stays one number; the page gets one small table
that shows where it stops**, in place of table B, under one processor minute:

| refit, best block | block 1 or 2 | 5 | 10 | 20 | 40 |
| --- | --- | --- | --- | --- | --- |
| one number, allowance 2 (the user cleans up) | **.112** | .120 | | .174 | |
| one number, allowance .25 (the user cannot) | .128 | **.122** | .136 | .171 | .241 |
| offset and a gain of .10 across ten keys, user learns the offset only | .314 | .170 | **.153** | .173 | .233 |

[mine; the last row: never touched .247, slow nudge on both numbers .103, top-up .105 at a
block of 40.] With a gain a two-trial refit is worse than never touching the device and
the best block is 10. That is the sentence "a real decoder needs a real block" shown
instead of asserted. The row is labelled as a second toy with its extra choice, "frozen
fails there" is marked by construction, no lab, no practice and no derivation is built on
it, and real decoders go to *Nonstationarity, Decoder Recalibration and Longitudinal
Adaptation* in the same paragraph.

### 5. The clock, and p = .69

Each figure is tied to its preparation in section 5's table. Three faults in how they are
joined.

- **The four times are four kinds of time.** 20 ms is the width of the timing window of
  the *cause* (the change itself was read 20 to 30 min later). 0.1 to 17 s are time
  constants of a change. "~20 min" is when an improvement was first looked for (early
  against late blocks), an upper bound, not a rate. Day 8 is when a score stopped rising.
  One axis may carry them only if every band names its kind, as drawing 10 already does
  for the seen route. "The clock decides which" in the answer orders them as one quantity
  and goes.
- **Section 5a carries a rabbit into a person.** "In the one retinal cell we have a
  figure for, about 60 ms pass … So part of N2's unaccounted part is the eye itself."
  N2's catch is a person's. Write: in a rabbit cell about 60 ms; for a person we have no
  figure and say nothing about how much. The "0.1–1 s and 2–17 s" sentence keeps its tag
  "species not named in the review's sentence" on the page and on the clock, or goes;
  the salamander figure stays.
- **p = .69 with twelve people is read as "no relation".** "Essentially uncorrelated",
  "did not predict", outcome 4's "a good offline fit is not evidence of good control".
  If the test is a correlation, p = .69 at n = 12 is r of about .13 with a 95 % interval
  of roughly −.48 to +.65 [my arithmetic]: a moderate relation is not excluded. Print:
  "found no significant relation in 12 people (p = .69)", the authors' conclusion in
  quotation marks as theirs, and one sentence that twelve people cannot rule a relation
  out. Outcome 4 becomes "why an offline fit has to be checked in the loop". The author
  names the test from the paper.

### 6. Sources under the strict rule

Bi & Poo and Sadtler were tried once each at PMC, the venue named. **Both were served.**
Woods, Kitago (Frontiers), Avraham and Eickhoff (PLOS) were served too. Fragments only.

| Source | Checked | Result |
| --- | --- | --- |
| Bi & Poo 1998 | 20 ms window; ~5 ms transition; +48.4 ± 9.9 %, n = 14; −18.0 ± 3.2 %, n = 12; −0.3 ± 3.4 % (5), −1.7 ± 2.0 % (4); E18–20, 8–14 d, room temperature; read at 20–30 min | All found. The ± are **SEM** (say so); the two main values stand in figure legends (2 and 3), not in a table. "Within 15 ms" was not in what I was served: first author's reading only |
| Sadtler 2014 | two male monkeys (aged 7 and 8), M1 proximal arm, 96 channels, 85–91 units; 10 dimensions, estimates 4 to 16; 600 / 400 trials, 200 washout; p values | Found. **One omission that decides a sentence:** success rate p < 10⁻³ for monkey J, and for monkey L "the difference approached significance (p = 0.088, t-test)". The design prints J only. Print both; the values are from an extended-data figure caption |
| Woods 2015 | 231 / 213 ms; 17.8 ms; 131.2 ms; SD 40.0 ms; 1,469 aged 18 to 65 | All found. New: the Discussion gives the detection time as "120 ms after correcting for display delays in the monitor". So print 131.2 and 120 as [source] and **drop "82 to 100 ms" of our own arithmetic** |
| Eickhoff 2026 | 89 and 199 ms (V1), 151 and 258 ms; five participants | Found in running text |
| Kitago 2013 | A, B in words; 40 adults; 30°, 80 trials; 7.4 ± 3.6° | Found. No value of A or B in text |
| Avraham 2021 | 104 volunteers, 24 in experiment 1; 45°; 17.3° ± 2.23°; 16 in the test group; −3.28° ± 0.91°; .94 and .85 | Found. The ± on 17.3° is unlabelled in its sentence (the paper's convention is SEM): keep "as printed". The ratios come with intervals, [0.88, 1.00] and [0.74, 0.96]: print them |

Bliss & Lømo, Johansson & Vallbo and Mannard & Stein stay on one reading of an abstract.
They may stay on the page, marked "abstract, read once" in the provenance file, with no
number beyond the abstract. No table-only number is in the design. **The 19.27 ms is N2's
source, which N5 did not open**: N5 links to N2 and prints no figure of N2's until N2 is
accepted (see 8).

### 7. Module rule

No clinical outcome, safety or patient-experience claim found. Krasoulis is described as
what was measured in whom. Three repairs. (i) The simulation is called "measured"
throughout ("`loop.py` measures", "measured .068", "measured points", lab 2's "measured
one"): in this module that word belongs to [source]; write "our loop gives" or
"simulated". (ii) Outcome 7 ("choose between holding a decoder still, topping it up and
refitting") and section 8's "what an engineer does differently" carry "in our simulation"
in the same sentence, and the Readiness line too. (iii) Ganguly & Carmena beside the toy:
say that their daily retraining is not the toy's refit arm and that the paper is two
monkeys; it illustrates, it does not confirm.

### 8. Borders and words

- N1: the four obligations are in round 2's wording. Correct.
- N2: quoting no total is right. Go one step further: no N2 figure at all (19.27 ms
  included) until N2 is accepted. The felt figure is also an electrical stimulus to a
  nerve, which skips the receptor: say so where felt and seen stand together.
- N3: *trace* and *unit* are respected. N6: *n*, *T* in words. Correct.
- **mismatch**: N6's reworked design has given the word up ("an unequal pair", ΔZ; its
  section 12), and round 3 already lists *m* as N5's. **N5 keeps "mismatch", symbol m.**
  The fallback "the remainder" is not needed. Circuit rows may still write "impedance
  mismatch" as two words.
- Rows 497 and 502: N5 does teach their core question (which recalibration policy), in
  three of eight story sections, two of three labs and five of seven practices. It keeps
  the arithmetic those rows inherit: the rates add; a correction lives in the user or in
  the device; a block with the device off reads p − u. The ranking of policies shrinks to
  one table, and block-length and share tuning, the detector's settings and day-averaging
  are named as theirs.
- *Motor Control, Sensory Feedback & Closed-Loop Behaviour* is a row of the fly track,
  not of this module: say so at the link.

### 9. The acting end, and the title

The thinness is stated in section 15, not yet on the page plan. Put one sentence in
story section 4 and in the closing limits: the muscle's biology here is one abstract from
anaesthetised cats; no human figure, no firing rate, no recruitment order. Hand
motor-unit biology to the EMG row as planned; do not pad. Proportion: with change 8 the
loop takes two story sections instead of three, and the two ends keep sections 3, 4 and
7a. Kitago's people still missed by 7.4° of 30° after 80 trials, a quarter; the toy's
thumb leaves 4 %. Say that beside the user's rule, so the thumb is not read as a person.

### 10. Practice

| Item | Fault |
| --- | --- |
| 1 | It is the worked case itself (.2 against .8), and "one thing that would change it" is tables G and H. Answered in the body |
| 2 | Answered by S2 almost word for word; and a device at 1.4 already rings on the bench (1 − 1.4 < 0), so the premise is wrong |
| 4 | 1.2 + 1.0 = 2.2 at allowance 2: E1's finer split prints that cell, and lab 3 reaches it |
| 5, 6 | Mostly answered by section 3's demand list and section 2's "Deeper" |
| 3, 7 | Sound. 7 must be run before it is printed |

Replace 1, 2 and 4 with cases the body does not hold. Candidates from section 3 above:
the two sides read the error through independent noise; the user forgets a tenth each
trial. Every item about the thumb opens "in the toy loop, with the page's settings". The
same holds for the opening: "the keyboard shifted … your thumb shifted" is told as fact
about phones and people; write "suppose", and say once that no keyboard was examined.
S4's "a day and not a month" and "accuracy buys one day" get "in this loop".

### Changes, in order of weight

1. Give the frozen rival its one fit in every table; keep the never-fitted device as its
   own row; retell the worked case as an offset the fit did not remove (2a).
2. State the choice about the user in the block, run the other form, and call S6 what it
   is under each; change E2's baseline to top-up at the same block (2b).
3. Add the within-session change detector, in both forms, to every table that concludes;
   reword the refit verdict to "on a schedule" (2c).
4. Present sections 5 to 7 as consequences of five choices, one control each; the cliff
   as "suppose"; the one small where-the-toy-stops table; no second parameter in the main
   toy (4).
5. S1 to S3: conditions in the statement box; "exactly", "below 2" and "blows up" worded
   as in section 3.
6. Sources: Sadtler's p = .088; SEM labels; Woods's 120 ms in, our 82 to 100 out; the
   rabbit not carried into a person; no N2 figure; p = .69 reworded with the test named.
7. The clock: every band names its kind of time; "the clock decides which" goes.
8. Shrink the policy ranking to one table; hand the tuning to rows 497 and 502; state the
   acting end's thin biology on the page.
9. Practice 1, 2, 4 replaced, 5 and 6 tightened, 7 run; thumb sentences say "in the toy".
10. "Measured" never said of the simulation; advice labelled "in our simulation".
11. "Level with the best" becomes the carrying charge with its numbers; joint grid of
    top-up block and share; refit list closed at a block of 1.

### Success lines for stage 2 (fixed now; seeds as section 14 plans)

Median and mean over runs, paired on the same random numbers, 95 % t interval of the
paired mean; the share of runs above .5 wrong letters with its interval wherever a cliff
is involved. At least 80 runs a cell; 200 if the program is vectorised over runs.

- **L1 cliff.** Frozen after one fit, no drift, allowances 1, 2, 3. Median over days 11
  to 20 at most .20 at a change equal to the allowance, at least .50 at the allowance
  plus 0.6, at every allowance. Printed as following from the ceiling.
- **L2 carrying charge.** Frozen after one fit minus top-up, change equal to the
  allowance: interval above 0 at allowances 2 and 3, and the mean larger at 3 than at 2
  than at 1.
- **L3 offsets.** .80 minus .20, both never fitted: day 1 median at least +.03; days 2 to
  10 interval inside (0, +.01); days 11 to 20 interval above +.10 and median above +.08.
- **L4 the fitted frozen rival survives.** Frozen after one fit minus top-up, days 11 to
  20, change 1.5, allowance 2: interval inside (0, +.03).
- **L5 allowance control.** Days 11 to 20 penalty at allowance 2.5, 4 and none: interval
  inside (0, +.03).
- **L6 retention.** Days 2 to 10 penalty: interval below +.01 where .85 or more is kept
  overnight and .67 or more across a session; above +.01 where .50 is kept overnight;
  same order of arms in all nine pairs. (E8 as planned claims the first for all nine;
  the design's own table H has +.013 at .40 across a session and .85 overnight. Print
  that row as it comes.)
- **L7 the bill.** Refit minus top-up at the same block, days 2 to 10, user not learning
  in the block: within .008 of S6 in every cell with a block of 2 or more. With the user
  learning in the block, refit minus frozen after one fit: at offset .8 and blocks 20
  and 40 the interval lies below half of S6. Both printed.
- **L8 detector.** Detector with a 20-trial from-scratch refit minus frozen after one
  fit, days 2 to 10: interval inside (−.005, +.01). Detector (either form) minus top-up,
  days 2 to 20: interval inside (−.01, +.01).
- **L9 rates.** S3 within 3 % for η up to 1.8 under its conditions (by construction, said
  so); independent readings within 3 % of the second formula at three pairs; one pair
  with ρ = .9 and η below 2 that passes 10⁶.
- **L10 where the toy stops.** Best refit block 2 or less at allowance 2; 5 or 10 at
  allowance .25; 5 to 20 with the gain, where a block of 2 is worse than never touching.

A line that fails is printed as failed, with the number.

### Computing limit for stage 2

The 20 processor minutes stand. Used: 5.7 by the authors (this review's 1.6 is the
reviewer's own). **Stage 2 may use 10 more, 15.7 in all; stop and ask at 8 of the 10.**
Vectorise over runs first: my loop does 200 runs of 20 sessions in 0.27 s against about
8.4 s for 200 runs at the pilots' 42 ms a run, so the added arms and controls fit several
times over. Time the first call (L3) alone before queueing the rest. Cuts if needed: E7's
second world first, then the gain row to 80 runs. L3, L4, L5 and L7 are never cut.


## Stage 2: the plan, frozen before any final run (author, 26 December 2026)

Written after the design review above and after "Neuro, round 4" in `neuro-terms.md`,
and **before** `finals.py` was run on any final seed. Where this section and sections 1
to 16 disagree, this section holds.

### A. The reviewer's numbers, checked with my own program first

`public/learn-code/plasticity/world.py` is a new program, vectorised over runs and over
cells (every cell of a call meets the same random numbers), written from the equations and
not from the reviewer's `world.py`. Check run: scratchpad `plasticity/verify.py`, seeds
8100 to 8503 (used by nobody, not for finals), 200 runs a cell, **16.0 processor seconds**.
Simulation of ours throughout; wrong letters.

| Reviewer's finding | Reviewer | My program |
| --- | --- | --- |
| Never-fitted device, days 11 to 20 (worked case) | .332, median .299 | .327, median .286 |
| Frozen after one fit, days 11 to 20 | .125 | .125 |
| Frozen after one fit minus top-up, days 11 to 20 | +.015 ± .001 | +.0155 ± .0009 |
| Top-up daily / slow nudge, days 11 to 20 | .110 / .111 | .109 / .111 |
| Refit minus frozen, block 20, user not learning / learning in the block | +.072 / +.014 | +.072 ± .001 / +.014 ± .001 |
| Same, block 40 | +.144 / +.010 | +.146 ± .002 / +.010 ± .001 |
| Detector, then a 20-trial refit: fires; minus frozen, days 2 to 10 | 2.0; +.002 | 2.0; +.0019 ± .0004 |
| Detector top-up in place minus daily top-up, days 2 to 20 | +.002 ± .0004 | +.0020 ± .0003 |
| Carrying charge: frozen at a change equal to an allowance of 1 / 2 / 3 | .113 / .138 / .171 | .118 / .141 / .172 (no drift) |
| Cliff at allowance + 0.6, share of runs above .5 | .95 | .94, .94, .96 |
| Offset .80 minus .20, never fitted: day 1 / days 2 to 10 / days 11 to 20 | +.048 / +.003 / +.178, median +.127 | +.049 / +.004 / +.198, median +.155 |
| Best refit block, allowance 2 / allowance .25 | 1 or 2 / 5 | 1 or 2 (.112, .111) / 5 (.123) |
| Offset and a slope of .10: refit at 2, best block, never touched | .314, 10 (.153), .247 | .315, 10 (.153), .248 |
| Independent readings, .3 + .5 | sd .178, not .245 | .1785 (formula .1785; shared .2449) |
| ρ = .9, rates 1.5 + .45 | passes 10⁶ at trial 538 | passes 10⁶ at trial 437 (other seed) |
| Ceiling 2 / 4, rates .9 + 1.3 | swings, sd 5.7 / 11.4 | sd 5.73 / 11.43, never past 10⁶; without a ceiling past 10⁶ at trial 71 |

Every one of the reviewer's corrections stands on my program too. All eleven changes are
applied as ruled.

### B. The five choices, and the control that removes each

The page presents the loop as **what follows from five stated choices**. Words such as
"found", "measured", "wins" are not used of the simulation; it "gives", and results
"follow".

| Choice | Control that removes it | Experiment |
| --- | --- | --- |
| 1. The user corrects in proportion to the error and forgets a share | retention at nine pairs of values; the remainder formula | E8 |
| 2. The user can carry no more than the allowance (hard ceiling; told as "suppose") | allowance 2.5, 4 and none | E5 |
| 3. The device is one number | the second toy with a slope, one table row, no lab, practice or derivation on it | E10 |
| 4. A block runs with the device off, its letters count, and the user does not learn during it | the user learns during the block | E2 |
| 5. User and device see the same error | independent readings | E3 |

**Choice 4 is stated on the page as a choice, with both forms printed.** The main tables
use "the user does not learn during the block" (as in every pilot; the block is told as
one in which the letters are shown only afterwards). The other form stands beside it
wherever the bill is printed, and the page says that the choice changes the bill at a
20-trial block about five-fold.

### C. Arms, as round 4 names them

none (nothing adapts) and the limit (reads *p*; never ranked); **the never-fitted device**;
**the frozen rival** (one block of 20 on day 1, then nothing); **the fresh-fit rival on a
schedule** (a block at the start of every session); **the detector** in two forms (mean of
the last 20 errors beyond a threshold, then either a from-scratch block or a top-up in
place); the top-up (daily block, device left on); the slow nudge. What each sees: its own
block's errors (frozen, refit, top-up), every trial's error (slow nudge, detector), nothing
(never-fitted). None sees *p*, *u*, the allowance or the day of a change, except the limit.

### D. Experiments

World unless said (all [choice], unchanged since the pilots): σ_trial 0.30; tolerance half
a key; 200 trials a session, 20 sessions; η_u 0.05; 0.67 of the correction kept across a
session, 0.85 overnight; allowance 2.0; drift 0.05 a session; in the worked case one change
of +1.5 at the start of day 11. **200 runs a cell** (vectorised). Final seed of experiment
E: `20000 + 100·E`; choosing seed: `20050 + 100·E`. None of these was used by any pilot,
by `verify.py` or by the reviewer. Every reported number is the mean over runs of each
run's mean over the named days, with the median beside it where a cliff is involved, the
share of runs above .5 wrong letters there, and paired differences with a 95 % t interval
(t = 1.972 for 199 degrees of freedom).

- **E1 cliff and carrying charge.** No drift, offset 0, one change on day 11. Allowance 2:
  changes 0.5, 1.0, 1.5, 2.0, 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 3.0, 3.5. Allowances 1 and 3:
  changes of half the allowance, the allowance, + 0.2, + 0.6. Arms: frozen, top-up (20,
  share 1), slow nudge (.02), detector top-up in place, detector with a 20-trial refit.
  Per-day means of these cells also feed lab 3.
- **E2 the bill.** Worked-case world, days 2 to 10. Offsets 0, 0.2, 0.8, 1.6; blocks 1, 2,
  5, 10, 20, 40; refit with the user not learning in the block, refit with the user
  learning, top-up at the same block; frozen at each offset.
- **E3 rates.** `linear_loop`: 50 runs of 20,000 trials, first 2,000 dropped. Shared error,
  nothing forgotten: η = 0.02, 0.1, 0.4, 0.8, 1.0, 1.4, 1.8, 1.9 split 40 : 60 between user
  and device. Independent readings at (.3, .5), (.1, .9), (.6, .6). ρ = .9 with rates
  1.5 + .45; ρ = 1 with the same rates. Ceiling 2 and 4 and none at rates .9 + 1.3. Drift
  step .03 at η = .02, .1, .4. Also the sign-only device of practice 7.
- **E4 offsets, E5 allowance control.** Worked case; never-fitted devices at offsets .80
  and .20; allowances 2.0, 2.5, 4.0, none.
- **E6 the one policy table.** Worked case, offset .80. Every arm of C at its common
  setting (block 20, share 1, η_w .02, threshold .25), and at its own best where it has a
  list. Lists: refit block 1, 2, 5, 10, 20, 40; top-up block 1, 2, 5, 20 crossed with
  share .25, .5, .75, 1, 1.25, 1.5; η_w .002, .005, .01, .02, .05, .1, .2, .5; detector
  threshold .15, .25, .4 (each form; the refit form at blocks 2 and 20). **Best = lowest
  mean over days 2 to 20 on the choosing seed; scored on the final seed.** The whole of
  every list is saved and the losing arm's list is printed first.
- **E7 second world** (first to be cut). The standing offset moves as a sine of amplitude
  1.0 and period 8 days, no walk, no change; the arms of E6 at their common settings. No
  claim; a disagreement is printed.
- **E8 retention.** Worked case. Kept across a session .40, .67, 1.00 crossed with kept
  overnight .50, .85, 1.00; never-fitted at .80 and .20, frozen, refit 20, top-up 20, slow
  nudge.
- **E10 where the toy stops.** Offset .80, drift .05, no change, days 2 to 20. Refit along
  blocks 1 to 40 at allowance 2 and at allowance .25. Second toy (slope .10 across ten
  keys, user learns the offset only): refit along the same blocks, never-fitted, slow nudge
  on both numbers, top-up at blocks 10 and 40. (To 80 runs if the budget needs it.)
- **E11 one day.** No drift, no change, never-fitted, offsets 0, .2, .4, .8, 1.2, 1.6:
  day 1 and day 2.

### E. Success lines (the reviewer's L1 to L10, with the operational reading fixed now)

A line that fails is printed as failed on the page, with its number.

- **L1 cliff** (E1). Frozen after one fit. Median over runs of the mean over days 11 to 20:
  at most .20 at a change equal to the allowance, at least .50 at the allowance plus 0.6,
  at each of the allowances 1, 2, 3. Printed as following from the ceiling.
- **L2 carrying charge** (E1). Frozen minus top-up, change equal to the allowance, days 11
  to 20: interval above 0 at allowances 2 and 3, and the mean larger at 3 than at 2 than
  at 1.
- **L3 offsets** (E4). .80 minus .20, both never fitted, allowance 2: day 1 median at least
  +.03; days 2 to 10 interval inside (0, +.01); days 11 to 20 interval above +.10 and
  median above +.08.
- **L4 the fitted frozen rival survives** (E6). Frozen minus top-up (block 20, share 1),
  days 11 to 20: interval inside (0, +.03).
- **L5 allowance control** (E5). Days 11 to 20 penalty at allowance 2.5, 4 and none:
  interval inside (0, +.03).
- **L6 retention** (E8). Days 2 to 10 penalty of .80 over .20: interval below +.01 where
  .85 or more is kept overnight and .67 or more across a session; above +.01 where .50 is
  kept overnight; and the order of never-fitted, refit 20 and top-up 20 by their mean over
  days 2 to 20 is the same in all nine pairs. (Fixed now, because the reviewer's line says
  "the same order of arms": these are the three arms of the design's table H. The order
  of all five arms is printed as it comes.)
- **L7 the bill** (E2). User not learning in the block: refit minus top-up at the same
  block, days 2 to 10, within .008 of S6 in every cell with a block of 2 or more
  (unrounded). User learning in the block: refit minus frozen, offset .8, blocks 20 and
  40: the interval lies below half of S6. Both printed.
- **L8 detector** (E6). Detector with a 20-trial from-scratch refit minus frozen, days 2
  to 10: interval inside (−.005, +.01). Detector minus top-up (block 20, share 1), mean
  over days 2 to 20, in each form: interval inside (−.01, +.01).
- **L9 rates** (E3). S3 within 3 % for every η up to 1.8 (by construction, said so);
  independent readings within 3 % of the second formula at the three pairs; ρ = .9 with
  1.5 + .45 passes 10⁶.
- **L10 where the toy stops** (E10). Best refit block 2 or less at allowance 2; 5 or 10 at
  allowance .25; 5 to 20 with the slope, where a block of 2 is worse than never touching.

### F. Computing

Agreed for stage 2: 10 processor minutes, stop and ask at 8. Used before the finals:
**16.0 s** (`verify.py`). One call of 15 cells by 200 runs took 1.98 s, so about 0.13 s a
cell. Planned cells: E1 100, E2 76, E4 and E5 8, E6 about 60 choosing and 15 final, E7 10,
E8 54, E10 12 and 10 (the second toy is slower), E11 6, E3 small: roughly 350 cells,
**about one processor minute**. L3 (E4) is run and timed alone first. Cuts, in order, if
the first call is far slower than this: E7; then the second toy to 80 runs. L3, L4, L5 and
L7 are never cut. The total is added up after every call.

### G. What changes on the page (the eleven changes)

1. Frozen rival fitted once in every table; never-fitted device its own row; the worked
   case told as an offset that arrived after the fit.
2. Choice 4 stated; both forms of the bill; E2's baseline is top-up at the same block.
3. The detector, both forms, in every table that concludes; "pays the bill" said of a
   refit on a schedule only.
4. Five choices, one control each; the cliff as "suppose"; one small where-the-toy-stops
   table; nothing built on the slope row.
5. S1 to S3 carry their five conditions in the statement box; independent readings and
   the forgetting condition as the reviewer gives them; table C's "blew up" becomes a swing
   the allowance sets.
6. Sadtler with both monkeys (J p < 10⁻³, L p = 0.088); Bi & Poo's ± as SEM from figure
   legends, "within 15 ms" dropped; Woods 131.2 and 120 ms, our "82 to 100 ms" dropped;
   Avraham's ratios with their intervals.
7. The clock: four kinds of time, every band names its kind, no sentence orders bands of
   different kinds; p = .69 printed with the test named, the interval a sample of twelve
   leaves, and the authors' reading as theirs; outcome 4 reworded.
8. No figure of N2's at all; "mismatch" kept; the policy ranking is one table and its
   tuning is handed to rows 497 and 502; the thin acting-end biology is said in story
   section 4 and in the limits.
9. Practice 1, 2, 4, 5, 6 replaced as ruled; 7 run before it is printed; "suppose" and
   "in the toy" in the opening.
10. "Measured" never of the simulation; outcome 7 and the closing advice say "in our
    simulation".
11. The carrying charge with its numbers replaces "level with the best"; top-up share and
    block searched jointly; refit list closed at a block of 1.


## Stage 2: the final runs (author, 26 December 2026)

Run after the plan above was in this file. Programs and raw runs:
`public/learn-code/plasticity/` (`world.py`, `loop.py`, `finals.py`, `judge.py`, `runs/`).
Every table of the page is printed by `judge.py` (`judge.stdout.txt`); the page's data module
is built from `judge.summary()` by `make_results.py` here. 200 runs a cell, final seeds
20100 to 21100 as planned, settings chosen on seed 20650.

**All ten success lines hold.** As printed by `judge.py`:

| Line | Result |
| --- | --- |
| L1 cliff | median .117, .140, .172 at a change equal to an allowance of 1, 2, 3; .634, .642, .649 at the allowance + 0.6 |
| L2 carrying charge | frozen minus top-up +.0093 ± .0016, +.0326 ± .0015, +.0637 ± .0013 |
| L3 offsets | day 1 median +.0500; days 2 to 10 +.0039 ± .0004; days 11 to 20 +.1933 ± .0201, median +.1620 |
| L4 the fitted frozen rival survives | +.0153 ± .0010 |
| L5 allowance control | +.0182 ± .0023, +.0151 ± .0005, +.0151 ± .0005 |
| L6 retention | kept well: +.0043, +.0017, +.0014, +.0000; half lost overnight: +.0258, +.0179, +.0138; one order of the three arms |
| L7 the bill | largest gap to S6 .0033; with the user learning +.0142 ± .0007 against half of S6 .0373, +.0099 ± .0006 against .0746 |
| L8 detector | +.0017 ± .0004; minus top-up +.0036 ± .0005 (refit form), +.0020 ± .0003 (in place) |
| L9 rates | largest gap to S3 0.34 %; independent readings 0.06 %; ρ = .9 passed 10⁶ at trial 443 |
| L10 where the toy stops | best blocks 2, 5, 10; second toy: block of 2 gives .314, never touching .248 |

**Printed as they came, where the plan promised no claim.**

- L6: the order of all **five** arms is the same in eight of nine retention pairs; where
  nothing is forgotten the frozen device moves ahead of the slow nudge. On the page.
- E7 (second world, a sine): never touching the device (.108) and the frozen rival (.108) are
  level with the best there; the slow nudge is .106, a daily top-up .110, a daily refit .117.
  The page prints this as "no policy is best in both worlds".
- The chosen settings: refit block 1; top-up block 5 with share 1.0; slow rate .02 (inside
  its list); detector threshold .25 for the refit forms and .4 for the form in place. A
  threshold of .15 with a 20-trial refit scores .155 on the choosing seed: it fires on noise.
  On the page.
- Even with nothing carried a daily refit costs +.009 at a block of 1 (a noisy fit), as the
  reviewer noted S6 leaves out. On the page.

**Processor time, stage 2:** 16.0 s (`verify.py`) + 46.7 s (final runs: E4 1.4, E1 6.8, E2
5.2, E3 18.6, E6 5.2, E7 1.8, E8 3.5, E10 3.0, E11 1.2) = **62.7 s of the 600 agreed**.
`judge.py`, `loop.py`, `make_results.py` and `check_claims.py` do arithmetic on the saved
runs (a few seconds each, one 200-trial-by-20-day record in `loop.py`). No cut was needed;
E7 and the second toy ran in full.

**Departures from the design, beyond the eleven changes.**

- Drawing 4 of the design (force in lumps, a staircase of motor units) is not on the page:
  there is no sourced figure to draw, and the review asked not to pad the acting end.
- Lab 3 has two controls, not three: block length went to the bill's table and drawing,
  since the policy ranking shrank to one table.
- The first design's table B, tables A and C, and "on demand" are gone; E2 and E6 replace
  them.
- Practice 1 and 4 changed their numbers once after `check_claims.py` found the first
  answers (0.131, 0.136) coinciding with numbers printed elsewhere.
- Krasoulis: the paper names "r, correlation coefficient" and a linear fit in a figure
  caption, not which coefficient, and prints no r in its text (re-opened 26 Dec). The page
  says so and gives the interval for an ordinary correlation as our arithmetic.

## Drawing plan (full pass, Dec 2026)

| Named on the page | Views it needs | Drawn now | Added in this pass |
| --- | --- | --- | --- |
| A plastic change as a measurement: two cultured neurons, pipettes, pairing, response before and after | thing; process; timeline | MeasurementFigure | none |
| The kinds of time | timeline (data) | ClockLab | none |
| Sensing end and acting end: receptors, sensory fibres, cord, motor axon, junction, muscle | context; flow | PathwayFigure | none |
| Touch receptors in the hand, fingertip against palm | thing; scale | DensityFigure (hand with two leaders) | none; text now says the densities are estimates (×22 from one nerve) and that RA and SA I carry the gradient |
| The seen route | timeline (data) | SeenFigure | none |
| Motor unit: motor neuron, its axon branches, its fibres; force in steps | thing; process | MotorUnitFigure (caption corrected: small first is the measured order) | none |
| Orderly recruitment (size principle) and the onion-skin firing pattern | process; timeline; comparison | none (the page had no recruitment order and no firing rate) | **RecruitmentFigure**: a force ramp with three units joining at rising thresholds, their spike trains below, earlier units firing faster; placed after the Milner-Brown / De Luca paragraph and walked through in the next |
| Electrical stimulation recruiting without order (Gregory & Bickel; Bickel et al.) | comparison | none | none: read as abstracts only, printed as their argument; a drawing would give it the weight of a finding |
| The muscle smoothing a random pulse train | process | SmoothingFigure (caption now gives the chart's 2–8 Hz) | none |
| Off-line score against score in the loop | map of relations | TwoScoresFigure | none |
| What stays in the user (monkey decoder swap; reach after-effect) | timeline; data | KeptFigure | none |
| Two processes in one learner (Smith et al. 2006) and spontaneous recovery | process; timeline | none (the model was absent) | **TwoProcessFigure**: fast, slow and net correction over learn, unlearn and error-clamp blocks, computed in the component from the paper's illustrative values (Af 0.92, Bf 0.03, As 0.996, Bs 0.004); placed after the Smith paragraph |
| Keyboard toy: keys, offset p, user's u, device's w, mismatch m, tolerance | thing (as lengths) | KeyGeometryFigure | none |
| One trial of the loop | process; flow | LoopFigure | none |
| Rates region, loop record, offsets, cliff, frozen days, bill, schedule | data plots and labs | RatesFigure, LoopLab, OneDayFigure, CliffFigure, PolicyLab, BillFigure, ScheduleFigure | none |

## Source re-reading used in this pass (29 Dec 2026)

- Smith, Ghazizadeh & Shadmehr 2006, PLoS Biol 4:e179, PMC1463025: read in full in Chrome, 29 Dec 2026. ADDS the two-process model: fitted values (fig 3D, 95 % intervals) slow A 0.992, B 0.02; fast A 0.59, B 0.21; illustrative values Af 0.92, As 0.996, Bf 0.03, Bs 0.004 (called arbitrary); the error-clamp rebound shown in 14 volunteers. Section 5, new paragraph and TwoProcessFigure; our user's ρ = 0.67^(1/200) = 0.998 [ours].
- Kim et al. 2018, Commun Biol 1:19, PMC6123629: read in full in Chrome, 29 Dec 2026. ADDS the measured ceiling of the implicit part: asymptote about 25° at clamps of 1.75°, 3.5°, 15° (30 people, 160 cycles); early rate saturating above 4.4° (95 % CI 3.9–4.9°). Choice 2 now anchored to it; the allowance stays [choice]. "What this page did not show" updated.
- Mannard & Stein 1973, J Physiol 229:275, PMC1350307: scanned pages 284–286, 292 read in Chrome, 29 Dec 2026. ADDS natural frequency roughly 7–8 Hz at 5/s falling to 2–3 Hz at 20–40/s, read by eye from Fig 4 (two muscles), the fall seen in all five muscles. "No frequency in hertz" removed from section 4, the acting-end table and the closing table; printed as approximate chart readings.
- Milner-Brown, Stein & Yemm 1973, J Physiol 230:359, PMC1350367: abstract and scanned p. 362 (Table 1) read in Chrome, 29 Dec 2026. ADDS orderly recruitment in people: 145 units, 3 men, first dorsal interosseous; twitch 0.1–10 g rising almost linearly with recruitment force up to 2 kg; later units faster; small units commoner. Restores the order that the page had said it could not give.
- De Luca & Hostage 2010, J Neurophysiol 104:1034, PMC2934917: read in full in Chrome, 29 Dec 2026. ADDS the onion-skin pattern (6 subjects, VL, FDI, TA, 20–100 % MVC, 1,273 trains) and the extrapolated maximal rates of the first units, 26.0, 27.4 and 32.7 pps (printed as "about 26 to 33 spikes per second").
- Gregory & Bickel 2005 (abstract only; full text behind sign-in) and Bickel, Gregory & Dean 2011 (abstract via Europe PMC; Springer 503): printed as "their argument, not a finding", with notes in Technical references naming what is unread.
- Bliss & Lømo 1973, PMC1350458: abstract and methods p. 332, 29 Dec 2026. CONFIRMS; ADDS "15 of 18 rabbits" (table row) and the urethane-with-chloralose induction.
- Johansson & Vallbo 1979, PMC1281571: abstract and scanned pp. 295, 297, 29 Dec 2026. CONFIRMS 241 and 58 per cm²; ADDS that they are model estimates (×22 from one nerve's fibre count, "absolute accuracy is not claimed") and that RA and SA I carry the gradient.
- Still unread: Shadmehr & Mussa-Ivaldi 1994 (jneurosci.org 403), named in Technical references.
- Bare source tags: 21 replaced (2 in the legend, 3 table captions, 10 "[source; person/animal]" or "[source, abstract …]" marks in the text, 3 in the closing table, 3 in figure captions); every reference now has an id and a link.
