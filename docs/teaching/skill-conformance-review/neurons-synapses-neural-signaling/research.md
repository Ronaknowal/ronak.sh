# Neurons, Synapses & Neural Signaling — research and design (stage 1)

Row **N3**. Topic id `neurons-synapses-neural-signaling`, checked in
`src/learn/data/generated/navigation.js` on 26 December 2026: catalogue title **"Neurons,
Synapses & Neural Signaling"**, category `computational-neuroscience`, section *Neural
Engineering: Biological Foundations*, order 432, status `planned`, one prerequisite id —
`neural-engineering-from-biological-questions-to-engineered-systems`.

Nothing is built. Pilot programs and raw outputs are in this session's
`scratchpad/signalling/` (`stairwell.py`, `exact.py`, `exact_out.txt`, `res_*.json`).

Provenance markers, taken from N1's `ladder.py` and proposed batch-wide in
`neuro-terms.md`: **[source]** a number from a paper with its conditions, **[choice]** a
number this page picks and says it picks, **[ours]** arithmetic or a simulation of ours.
**Every simulated trace in this lesson is labelled a simulation. No recording is used
anywhere in it.**

---

## 0. Budget and limits of the pilots, read first

| Run | Processor time, by the job's own clock |
| --- | --- |
| `sim.py` smoke test (discarded design, wrong filter) | 0.3 s |
| `stairwell.py` 1 electrode × 200 trials, seeds 11 — four versions during debugging | 8.7 s |
| `stairwell.py` 8 electrodes × 200 trials, seed 21 — two versions | 35.4 s |
| `stairwell.py` 16 electrodes × 200 trials, seed 21 (the sweep) | 47.8 s |
| `stairwell.py` 8 electrodes × 200 trials, seed 31, opposed tuning | 21.2 s |
| amplitude-exponent sensitivity, α = 1 and α = 3 | 5.3 s |
| `exact.py`, `check_gain()` | under 1 s |

- **About 2.5 of the 20 agreed processor minutes are used** (134 s measured by
  `time.process_time()` plus interpreter start-up). The allowance covers design *and*
  lesson. The stage-2 plan in section 7 is costed at **7 to 8 minutes**, which would leave
  about 9 for the page, its checks and one `build-one-lesson` run. The cut written down
  beforehand, if the finals overrun: drop the α = 3 sensitivity and run 6 worlds instead
  of 10, in that order.
- Every pilot number below is **one world** unless it says otherwise, with 200 trials split
  in half for fitting and scoring. It gives a direction, not a result.
- Peak memory of the largest pilot (16 electrodes): under 120 MB, so `small.sh` is the right
  queue. No PyTorch, no card, NumPy only.
- Two faults were found in my own pilots and are recorded in section 6.5, because both
  changed numbers I had already written down.

---

## 1. The reader's question and its answer

### The question, as sharpened

The question as handed to me was: *a spike is described as all-or-nothing, yet an electrode
records a wobbly trace of millivolts. What is actually travelling, what does a recording see
of it, and which of the two pictures should an engineer build on?*

I propose to sharpen it, because the question as asked **contains the first lesson inside
it as a unit error**:

> A textbook draws the spike as a 100 mV event lasting a millisecond or two, and says its
> shape carries no information. An electrode pushed into the same tissue, 30 µm outside that
> cell, writes a wobble of a few hundred **micro**volts — a thousand times smaller, the other
> way up, and mixed with cells it cannot name. Spike sorting then earns its entire living
> from that shape. So: what travels, what does each electrode actually see of it, and which
> of the two pictures should an engineer build on?

The unit slip (millivolts for microvolts) is kept on the page as the opening hook, with the
measured ratio — inside about 100 mV [source], outside at 50 µm about 60 µV [source], a
ratio of **1,667 : 1** [ours] — and `neuro-terms.md` now carries it as a batch-wide warning.

### The answer, in plain words

1. **What travels is a regenerating event, and "all-or-nothing" is about the trigger, not
   about the waveform.** Whether the cell fires is a threshold decision; once it fires, the
   size comes from the cell's own ion batteries, not from what pushed it. But the event
   *has* a shape, that shape differs between cells, and a recording can only work on shape.
   The page says *the trigger is all-or-nothing* and never *the spike is all-or-nothing*.
2. **The readiness to do that is a standing bill.** In the published neocortical budget,
   **resting potentials take 20 % of signalling energy and action potentials 21 %**, with
   half of it going to postsynaptic receptors — at an assumed average rate of 4 Hz
   [source: Howarth, Gleeson & Attwell 2012]. The battery costs about as much to hold as
   the spikes cost to fire.
3. **The synapse is a relay that usually does nothing.** Measured release probability at
   hippocampal terminals: **mean 0.14, SD 0.14, range 0 to 0.53** over 43 spines
   [source: Holderith et al. 2012, rat, 24 °C, optical quantal analysis]. On that mean it
   takes **five presses for an even chance of one buzz** [ours]. A single downstream cell
   needs **20 to 50 presynaptic spikes in a short window** to fire at all [source: Gerstner
   et al., Ch 1.2]. Reliability is a population property, not a synapse property.
4. **An extracellular electrode does not see the spike; it sees a filtered, distance-weighted
   sum of everybody.** On the published calibration (60 µV at 50 µm; 300,000 neurons/mm³
   [source]), our simulation puts **25 of the 271 cells within 60 µm** above a 6 × MAD
   threshold and detects **39 threshold crossings per second out of 431 true local spikes
   per second — about 9 %** [ours, one world].
5. **The filter chooses your cell types.** The standard 300–6000 Hz spike band passes a
   0.35 ms spike at gain 0.94 and a 0.9 ms spike at 0.74 [ours, measured on our templates],
   so with an inverse-square amplitude law a broad-spiking cell is audible in **about 31 %
   less tissue** than a narrow-spiking one [ours]. Nobody chose that bias; the filter did.
6. **A sorted "unit" is a hypothesis about a sender.** In our simulation the clusters had
   mean purity 0.08 to 0.24 while **fewer than 0.5 % of their intervals broke a 2 ms
   refractory window** — so a clean refractory gap does *not* show that a unit is one cell
   [ours]. Published: six sorters on one recording found 2,031 units between them and
   **agreed on 33** [source: Buccino et al. 2020]; against ground truth, error stays under
   5 % for large spikes but runs at **64–68 % for small spikes in vivo** [source: Yger et
   al. 2018]; a sorter recovered **8–10 cells where 20 were present** [source: Pedreira et
   al. 2012].
7. **Both simple rivals are often enough, and the page says so from the opening.** Reading
   the same simulated traces three ways with 16 electrodes (R², one world): perfect sorting
   of the audible set 0.976, **k-means units 0.932, counted threshold crossings 0.814, and a
   bare r.m.s. level with no events detected at all 0.820** [ours]. At one electrode the three are far
   apart and their order is unstable between worlds. Where the visible cells' tuning is
   opposed, counting collapses (0.02) while the level survives in part (0.27) and sorting
   leads (0.32) [ours, one world].
8. **So the engineer's rule is: pick the picture by the question.** Anything about one cell,
   one synapse, or a millisecond of timing needs the event picture and a defended unit.
   Anything about "how much, where, which way" can usually be had from the trace with no
   events identified at all — more cheaply, with no sorting decisions to defend.

The two named rivals appear in the opening, in section 6 and 8 of the story, in this answer,
in the closing table and in the Readiness line, at every electrode count where they win.

---

## 2. Taught there, reminded here, new here

| Idea | Taught in | Here |
| --- | --- | --- |
| What the field is for; the chain from ion to behaviour | *Neural Engineering: From Biological Questions to Engineered Systems* (N1, row 430) | one reminder and a link; N1 owns the chain of scales and N3 takes its words. N1's `ladder.py` already prices one channel opening and one spike in ions; N3 does not repeat that arithmetic |
| Where things are, and how long a volley takes to get there | *Functional Neuroanatomy…* (N2, row 431) | reminder. N2's hand-over to this row is "what a volley is, and what a recording sees" |
| Ion gradients, reversal potentials, conductance | *Membrane Biophysics…* (row 438) | **not here.** The page states the resting potential as a maintained balance with a price and sends every equation forward |
| The membrane equations, gates, the integrate-and-fire picture | *Hodgkin-Huxley & Leaky Integrate-and-Fire Models* (row 439) | named once as "where the shape comes from", linked, not derived |
| Spread along a dendrite or axon | *Cable Theory…* (row 441) | the page says only that the event rebuilds itself ahead of where it is, and hands over |
| Myelin and conduction speed, metabolism, the barrier | *Neural Cell Biology…* (N4, row 433) | the direction of travel is here; the speed is N4's |
| Change over time at a synapse | *Plasticity, Sensory Systems & Motor Systems* (N5, row 434) | one sentence: these numbers are a snapshot of a thing that changes |
| An electrode as a circuit, impedance, noise referencing | rows 435, 463, 466 | the page uses a *threshold on a noise floor* and says the floor is made of neurons; the circuit is theirs |
| Filters, sampling, aliasing | rows 436, 437 | the 300–6000 Hz band is used as a given and its *bias* measured; no filter design |
| Spike-train statistics, local field potentials | *Spike Trains, Local Field Potentials & Neural Population Activity* (row 447) | the refractory period as a property of the event is here; everything that is a statistic of a train is theirs |
| Tuning curves, population geometry | row 448 | borrowed as a test bench only, in one sentence, and named as borrowed |
| Sorting algorithms, unit quality metrics, drift, validation | *Spike Sorting, Unit Quality, Drift and Ground-Truth Validation* (row 486) | **the conclusion is here, the methods are theirs.** This page shows *why* a unit is a hypothesis and hands over how to test one |
| Decoders and their evaluation | rows 493–495 | a single ridge fit is used as a ruler and named as a stand-in |
| **New here** | | the trigger/waveform distinction stated in units; the resting bill beside the firing bill; the relay's three numbers with their conditions; the audible set and the listening radius; the filter's bias towards narrow spikes, measured; purity against refractory violations; the two rivals scored against sorting on the same simulated traces; the decision path |

---

## 3. The world: the stairwell microphone

A block of flats. At each door there is a button; pressing it closes a contact and the
intercom relay buzzes **that flat's** buzzer. The buzz is the same loudness however hard you
press — pressing harder changes nothing — and after a press the relay cannot pass another
for a short time. The relay is old: most presses produce no buzz at all, and the buzz, when
it comes, arrives a beat after the press.

One microphone hangs in the stairwell. It hears every buzzer in the building at once:
loudest from the nearest flat, fainter the further away, and the walls mute the deep buzzers
more than the sharp ones. The caretaker wants to know who had visitors.

Checked against `neuro-terms.md` "Worlds taken" on 26 December 2026: it held only N2's
dropped ruler, so this world is fresh; it is proposed there as taken.

**Why this world and no other.** It carries all three things the row must own, with no
stretching:

| In the stairwell | In the tissue |
| --- | --- |
| a press that either closes the contact or does not; the buzz's loudness is fixed by the buzzer | the trigger is all-or-nothing; the amplitude is the cell's, not the stimulus's |
| the relay that drops most presses, with a beat of delay | release probability, synaptic delay, quantal size |
| one microphone, nearest flats loudest, walls muting the deep buzzers | one electrode: amplitude falls with distance, the band favours narrow spikes |
| "that was flat 3" is a guess from the sound | a unit is a hypothesis about a sender |
| "somebody had a visitor" / "how busy was the building" | the counted rival and the uncounted rival — **both answerable without naming a flat** |

The last row is the reason the world is worth its space: the two rivals are not a concession
the page makes at the end, they are what the caretaker would actually do first.

### Exact answers in the world (`exact.py`, no randomness)

| Question | Answer |
| --- | --- |
| Relay at P_rel = 0.14: chance of at least one buzz in 1, 2, 5, 10 presses | 0.140, 0.260, 0.530, 0.779 [ours] |
| Presses for an even chance of one buzz | log 0.5 / log 0.86 = **4.60**, so the fifth press [ours] |
| Loudness ratio, inside the buzzer against the stairwell at 50 µm | **1,667 : 1** [ours, on two sourced numbers] |
| Listening radius at a 120 µV threshold | 25.0 µm (α = 1), **35.4 µm** (α = 2), 39.7 µm (α = 3) [ours] |
| Flats inside that radius at 300,000 cells/mm³ (α = 2) | **56** [ours] |
| Flats within 60 µm | **271**; amplitude at 60 µm 41.7 µV [ours] |
| Broad buzzer against sharp buzzer, tissue in which it is audible (α = 2) | **30.6 % less** [ours] |

---

## 4. Derivations, with their conditions

**4.1 The listening radius.** Assume the filtered peak of a cell at distance *r* is
A(r) = A_ref (r_ref / r)^α, and the detector fires at a threshold *T*. Then every cell with
A(r) ≥ T lies inside r_T = r_ref (A_ref / T)^(1/α), and at uniform density *n* the audible
set has (4/3)π r_T³ n members.
*Conditions*: one calibration point (A_ref at r_ref), a single exponent, a uniform density, a
threshold fixed on the noise, and no cancellation between a cell's own current sinks and
sources — the last is false in detail and is why α is treated as unknown between 1 and 3
rather than derived.

**4.2 Why α = 1 cannot be right if single cells are ever visible.** Treat the cells outside
the audible set as a shot-noise process: variance = Σ_i λ_i A_i² ∫w̃²dt, with w̃ the
peak-normalised waveform. Integrating the same amplitude law over a shell from 60 µm out to
400 µm at 300,000 cells/mm³ and a mean rate of 1.65 Hz gives a background of **67.6 µV
r.m.s. at α = 1, 21.8 µV at α = 2 and 11.4 µV at α = 3** [ours]. At α = 1 the floor is
larger than the spikes that calibrated it, and in the pilot nothing at all was audible
(section 6.4). So *the far field decides the near field*: a recordable single unit is itself
evidence for a steep law.
*Conditions*: independent cells, one exponent all the way out, 1.65 Hz mean rate, no tissue
filtering, no cancellation.

**4.3 The filter's bias.** If the band-pass passes a spike of width *w* with peak gain g(w),
its effective amplitude is A(r)·g(w), so its listening radius scales as g^(1/α) and the
tissue it is audible in as g^(3/α). With measured gains 0.9395 (0.35 ms) and 0.7364 (0.9 ms)
the broad cell loses 30.6 % of its volume at α = 2 and 21.6 % at α = 3 [ours].
*Conditions*: our templates, our filter (a smooth 300–6000 Hz mask on the discrete Fourier
transform), peak detection on the negative phase.

**4.4 The relay.** With independent presses of probability P_rel, the chance of at least one
release in *k* presses is 1 − (1 − P_rel)^k, and the number of presses for an even chance is
log 0.5 / log(1 − P_rel).
*Conditions*: independence (false — facilitation and depression are row 456's), a fixed
P_rel (false — the measured SD equals the mean), one release site.

**4.5 Why a refractory check cannot prove purity.** A unit that merges *m* cells, each
firing at rate λ with a dead time of τ, has violations at a rate proportional to
m(m−1)λ²τ per unit time, against m λ events: the violation *share* grows like (m−1)λτ. With
λ = 1.65 Hz and τ = 2 ms, merging ten cells gives a violation share of about
10·1.65·0.002 ≈ 3 % — small enough to pass any usual check.
*Conditions*: Poisson firing, independence between the merged cells, no censoring by the
detector's own dead time. The pilot measured 0.3–0.5 % violations at purities of 0.08–0.24,
which is the same statement with our numbers [ours].

---

## 5. The story, section by section

| § | What happens | Why the reader needs it now | Bridge to the next |
| --- | --- | --- | --- |
| 1. Two electrodes, one cell | The textbook's 100 mV, 1–2 ms event [source] and a few hundred µV outside; the 1,667 : 1 ratio; the unit slip named. The answer in brief, **with both rivals already named** | the reader must feel that the two pictures are not two drawings of one thing | "Before either picture, ask what the cell is paying to be ready at all." |
| 2. The standing bill | Resting potentials 20 % of signalling energy, action potentials 21 %, postsynaptic receptors 50 %, at 4 Hz [source]. The resting state as a balance held, not a state of rest | gives the spike a price and kills "rest = nothing happening" | "A bill is paid for a capability. Here is what the capability does." |
| 3. The event: trigger, shape, dead time, direction | All-or-nothing belongs to the trigger; the waveform is the cell's signature; the dead time; it rebuilds itself ahead of itself, so it travels one way at full size. The stairwell: press, buzz, the relay's pause | this is the thing that travels, and the three properties the rest of the page uses | "Now follow one event across the gap." |
| 4. The relay | P_rel 0.14 ± 0.14, range 0–0.53 [source]; five presses for an even chance [ours]; 20–50 presynaptic spikes to fire [source]; what a quantum is; what the conditions were (rat, 24 °C, slice) and why 24 °C matters | the reader learns that one spike mostly does nothing, and that reliability is bought with numbers of synapses | "So much for the sender. Now stand in the stairwell." |
| 5. What one microphone hears | Distance and the amplitude law; the audible set and the listening radius; 271 cells within 60 µm, 25 audible, 9 % of local spikes detected [ours]; the floor is other neurons [ours]; the band's bias towards narrow spikes [ours] | this is the whole of "what a recording sees" | "Everything so far was physics. The next step is a guess." |
| 6. "That was flat 3" | A unit as a hypothesis; purity against refractory violations [ours]; 2,031 units, 33 agreed [source]; 64–68 % error on small spikes in vivo [source]; 8–10 recovered of 20 [source]. **First statement that the two rivals may be enough** | the reader stops treating a unit as a cell | "If the unit is a guess, what can be had without one?" |
| 7. Three readings of the same trace | The experiment: units, counted crossings, a bare level, perfect sorting of the audible set, and the random-group control; the sweep over 1 to 16 electrodes; the opposed-tuning world | the claim of the lesson is measured, not asserted | "The numbers say the choice is not 'which is better' but 'which question'." |
| 8. Which picture, for which question | The decision path; cost; the closing table; what each rival cannot do; Readiness | the reader leaves with a procedure | — |

**Short-route check.** Opening → §1, 3, 4, 5, 6, 8 → closing table. Every word used on that
route is defined on it: *event, trace, the audible set, listening radius, the hash, unit,
the counted rival, the uncounted rival, threshold, refractory*. *Purity* and *R²* appear only
in §7 and in the closing table, so both get one plain line in §6 before §7 uses them —
required because a reader who skips §7 still meets them in the closing table.

---

## 6. Pilot numbers

All from `stairwell.py`, **a simulation**. One simulated electrode sits at the centre of a
sphere of 60 µm holding 271 cells at the published density; cells outside it enter as the
hash; each cell's rate rises and falls with the direction of a simulated movement (a test
bench borrowed from row 448); detection at 6 × MAD on a 300–6000 Hz band; features are the
counts in each 1 s trial; the ruler is a ridge fit of (cos s, sin s) scored by R² on the
half of the trials not used to fit it. 200 trials. The decoder is a stand-in ruler, not a
subject of the lesson.

### 6.1 What the electrode is physically in earshot of (seed 11, α = 2, σ_bg derived = 21.8 µV)

| Quantity | Value |
| --- | --- |
| cells in the 60 µm sphere | 271 [ours, from the published density] |
| threshold, 6 × MAD | 182 µV [ours] |
| listening radius | 28.7 µm [ours] |
| audible cells | **25 of 271 (9.2 %)** [ours] |
| true local spikes | 431 per second [ours] |
| threshold crossings | **39.3 per second (9.1 % of them)** [ours] |
| band-pass peak gain, 0.35 / 0.6 / 0.9 ms spikes | 0.940 / 0.870 / 0.736 [ours] |

### 6.2 Three readings of the same traces, one electrode against sixteen (seed 21, α = 2)

R², higher is better; 0 is "say nothing".

| Arm | 1 electrode | 2 | 4 | 8 | 16 |
| --- | --- | --- | --- | --- | --- |
| true counts of all 271 cells per electrode (not obtainable) | 0.963 | 0.983 | 0.990 | 0.994 | 0.996 |
| true counts of the audible cells = perfect sorting | 0.727 | 0.779 | 0.894 | 0.944 | 0.976 |
| **units** (k-means, K = 8) | 0.357 | 0.580 | 0.769 | 0.843 | 0.932 |
| **the counted rival** (threshold crossings, one number per electrode) | 0.299 | 0.260 | 0.420 | 0.634 | 0.814 |
| **the uncounted rival** (r.m.s. level, no events detected) | 0.381 | 0.408 | 0.468 | 0.675 | 0.820 |
| control: same groups, split at random, waveform ignored | 0.220 | 0.234 | 0.315 | 0.528 | 0.758 |

- The gap between units and the two rivals **closes as channels are added**: at 16
  electrodes the bare level reaches 88 % of the units' score with no events detected at all.
- The random-group control stays below the units at every count, so the clusters carry real
  information and not merely "more numbers to fit".
- On **one** electrode the order is unstable: here the bare level (0.381) beat the units
  (0.357); in seed 11 the units (0.299) beat the level (0.053). One world proves nothing
  about one electrode, which is why the finals run ten.

### 6.3 Where counting fails (seed 31, tuning forced onto one axis, 8 electrodes)

| Arm | 1 electrode | 8 |
| --- | --- | --- |
| true counts of the audible cells | 0.379 | 0.426 |
| units | **0.315** | 0.404 |
| the counted rival | **0.021** | 0.335 |
| the uncounted rival | 0.272 | 0.336 |

When the audible cells pull in opposite directions, a single count cancels — 0.02 on one
electrode, against 0.32 for units. The level survives in part (0.27) because it weights the
near cells more heavily, so the cancellation is incomplete. **The ceiling itself drops to
0.43**, because a population tuned to one axis cannot report the other: the page must say
that this world asks a smaller question, not that everything got worse.

### 6.4 Sensitivity (seed 11, one electrode)

| | audible cells | units | counted | uncounted |
| --- | --- | --- | --- | --- |
| α = 1 (background 67.6 µV) | **0** | — | −0.003 | 0.034 |
| α = 2 (background 21.8 µV) | 25 | 0.299 | 0.085 | 0.053 |
| α = 3 (background 11.4 µV) | 52 | 0.324 | 0.131 | 0.093 |

α = 1 silences the electrode completely: with the far field integrated on the same law, the
floor swallows the signal. This is reported as a property of the model, not of tissue.

### 6.5 Faults found in my own pilots, and what follows

1. **A filter that quietly rescaled every amplitude.** My first band-pass was a difference of
   two exponential kernels whose length was rounded up to 2 samples, which smoothed a 0.6 ms
   spike as if it were 0.5 ms wide. Thresholds then stood at 210 µV while cell amplitudes
   were compared in unfiltered microvolts — two different scales in one comparison. Fixed by
   a Fourier-domain mask and a `check_gain()` test that prints the peak gain for each
   template width; those gains are now a *result* (section 4.3), not a hidden factor. **Rule
   for stage 2: any filtered quantity is compared only with other filtered quantities, and
   the gain is printed beside the table.**
2. **Ground truth assigned to the wrong cell.** Purity was first computed by attributing a
   detection to the nearest spike *in time* among all 271 cells. With 431 spikes a second,
   another cell's spike lies within 0.5 ms about 43 % of the time, so purity read 0.017 when
   the truth was 0.215. Fixed by attributing a detection to the cell that puts the most
   voltage there. The earlier purity figures are void and are not quoted anywhere.

---

## 7. Experiment plan, fixed beforehand

**Worlds.** Settings on worlds **3001–3002** only. Finals on worlds **3010–3019** (ten),
opened once. Every arm sees the same cells, the same spikes and the same trials inside a
world; arms differ only in what they are allowed to read from the trace.

**Searched, and searched equally.** The sorter's K over {4, 8, 16, 26} and the number of
principal components over {2, 3, 5}, on worlds 3001–3002, best frozen for all finals. The
ridge is searched over the same five values for *every* arm including the rivals, inside the
fitting half only. If the best K sits at the edge of its list, the list is widened for every
arm before any final world is opened. The rivals have no other settings; that asymmetry is
printed beside the table.

**Arms** (all on the same traces): true counts of all cells; true counts of the audible set
(= perfect sorting, the ceiling any sorter could reach); units; the counted rival; the
uncounted rival; the random-group control; and — new for the finals — *units from the
audible set only*, so that "sorting lost" can be separated from "the cell was never audible".

| Part | Setting | Said beforehand (the claim) | What could come out otherwise |
| --- | --- | --- | --- |
| F1 the closing gap | α = 2, 1/2/4/8/16 electrodes, spread tuning, 10 worlds | at 16 electrodes the better rival is within **0.15 R²** of the units in at least **8 of 10** worlds, and the paired 95 % t interval of (units − better rival) excludes 0.25 | the gap stays above 0.15: then sorting pays even for population questions, and the page says so in the opening |
| F2 what sorting throws away | 1 electrode, 10 worlds | (audible-set truth − units) ≥ **0.25** in at least 8 of 10 worlds | the sorter is near the ceiling: then "a unit is a hypothesis" loses its quantitative leg and rests on the published numbers only |
| F3 where counting fails | opposed tuning, 1 and 8 electrodes, 10 worlds | counted rival < **0.10** at one electrode while units ≥ **0.25**, in at least 8 of 10 | counting survives: the "cancellation" section is cut |
| F4 a clean gap is no proof | all worlds, every cluster | among clusters with purity < 0.5, at least **half** show under 1 % violations of a 2 ms window | violations do track purity: then the refractory check *is* evidence and section 6 is rewritten |
| F5 who is audible | all worlds | audible share between **6 % and 14 %** of the sphere; crossings between 20 and 60 per second | outside that band: the calibration or the rate assumption is wrong and is re-derived before anything else is printed |
| F6 the filter's bias | deterministic | broad-spike volume 25–35 % below narrow-spike volume at α = 2 | — (it is arithmetic on measured gains; printed either way) |

**One stated background for every world.** The pilots showed that taking σ_bg from the shell
integral at full precision and taking it as 21.81 µV change which crossings are detected and
move the third digit of every score (pilots/README.md). The finals therefore fix
**σ_bg = 21.8 µV** as a stated choice for every world, and one world is repeated on a second
seed to check that the printed digits are stable.

**Reporting.** Ten worlds shown individually, never only a mean; medians and the share of
worlds in which each rival wins or draws; 95 % **t** intervals of paired differences (t, not
a bootstrap, at ten worlds); any interval containing 0 is written "not settled". Every
printed "at most / within / under" number is checked unrounded against the raw results file,
with the checker's tolerance no wider than the printed bound.

**Cost.** 16 electrodes × 200 trials = 48 s per world measured; ten worlds ≈ 8 minutes, which
is the whole remaining allowance minus the page. **Lean plan, written down now:** six worlds
for F1/F2/F5 (4.8 min) and six for F3 (2.1 min), α = 3 dropped. If the measured cost of
world 3010 exceeds 60 s, the lean plan is used without asking; if the full plan would pass
the 20-minute allowance, I stop and ask first.

---

## 8. Drawings

1. **Two electrodes, one cell.** The same event on two vertical scales, each with its own
   scale bar and the ratio written between them; the outside trace drawn with the hash around
   it. Labels sit clear of both axes.
2. **The stairwell.** Flats at distances, one microphone, the loudness ladder beside it.
3. **The event.** Trigger, rise, fall, dead time, and an arrow of travel; the three
   properties the page later uses are labelled on the same picture.
4. **The relay.** One press, a wheel at P_rel = 0.14, a buzz or nothing; beside it the
   measured spread (0 to 0.53) as a strip, so the mean is never mistaken for the terminal.
5. **Who is audible.** Amplitude against distance on log axes, one line per α, the threshold
   as a horizontal line, and the cell count per amplitude band as a bar strip.
6. **What the band does.** Gain against spike width, with the two measured points marked and
   the volume consequence written as a percentage.
7. **Main figure.** R² against number of electrodes: one line per arm, ceiling and "say
   nothing" drawn in, all ten worlds as faint lines behind the medians, the two worlds
   (spread, opposed) as two panels.
8. **Decision path.** Which reading answers which question, with the measurement needed at
   each fork.

Black, charcoal and amber with two further labelled hues; no green. Text at least 12 px at
390 px width; no line or band crosses a row name; every table column carries a name, because
tables become cards on a phone.

---

## 9. Labs that play at once

1. **Move the microphone.** Sliders: distance of one flat (5–150 µm), α (1–3), threshold
   (40–300 µV). Shows the amplitude, whether it clears the threshold, the listening radius
   and the number of cells inside it. Exact formulas from section 4.1, no randomness.
2. **The relay.** Sliders: P_rel (0–0.6) and number of presses (1–30). Shows the chance of
   at least one buzz and the distribution of buzz counts, with 0.14 marked as the measured
   mean and 0–0.53 as the measured range.
3. **Is that one flat?** Two simulated cells with adjustable similarity of waveform and
   background level: shows the cluster picture, the purity and the refractory-violation
   share side by side, so the reader can drive purity to the floor while violations stay
   under 1 %.
4. **Which reading?** The number of electrodes on a slider, plotting the arms **from the
   finals' own results file** — not from a recipe of its own, so that `check_claims.py` can
   compare the lab against the table beside it.

Every slider is tested at both ends against the uncut calculation. Still pictures under
reduced motion.

---

## 10. Practice (not answered in the body)

1. A channel shows 20 crossings per second and the cells around it fire at about 1 Hz. How
   many cells can you be hearing, and name two reasons the number could be wrong in either
   direction.
2. With 60 µV at 50 µm and a threshold of 120 µV, give the listening radius and the number
   of cells inside it for α = 2 and α = 3 (density 300,000/mm³). Which of the two assumptions
   changes your answer more?
3. Your unit shows 0.2 % refractory violations. Write down what that rules out, and what it
   does not.
4. A terminal with P_rel = 0.14: how many presses before an even chance of one release? Now
   do it for the terminal at the top of the measured range (0.53). What does the difference
   mean for a device that must drive one cell?
5. A reviewer writes: "the spike is all-or-nothing, so amplitude cannot carry information."
   Where is that true, and where false? Answer in two sentences, each naming whose amplitude.
6. *Break the program.* Narrow the band to 300–1200 Hz. Which cells leave the audible set
   first, and which way does the measured bias move?
7. *Carry over.* A device must react to one named cell's spikes within 5 ms. State what must
   be true of the recording, and which published error rate decides whether it is possible.

Each hint is run once before it is printed; any practice whose solution is not carried out
says so on the page. Before hand-off, the page, every program output, every lab state and
every screen-reader label are searched for the numbers these ask for.

---

## 11. Symbols and words

Proposed in `neuro-terms.md` (section appended 26 December 2026): *event*, *trace*, *the
audible set*, *listening radius*, *the hash*, *a unit*, *purity*, *the counted rival*, *the
uncounted rival*, and the phrase *the trigger is all-or-nothing*.

Symbols: *r* distance from the electrode (µm), *A* peak amplitude (µV), **α** the exponent
of A ∝ r^−α, **P_rel** release probability, *λ* the threshold in multiples of the median
absolute deviation, *σ_bg* the background level (µV r.m.s.), *T* the threshold (µV),
*n* cell density (per mm³), *τ* the refractory window (ms).

Clashes handled: N2 uses *d* in millimetres for body distances — both are kept and every
distance on the page carries its unit. *p* is **not** used for the amplitude exponent,
because it reads as a probability next to P_rel. N2's *station*, *leg* and *reach* are not
reused here with other meanings.

---

## 12. Prerequisites, links in and out

**Prerequisite, exact catalogue title:** *Neural Engineering: From Biological Questions to
Engineered Systems*.

**Links in** (catalogue rows that name this topic as a prerequisite): *Neural Cell Biology:
Glia, Myelin, Metabolism and the Blood-Brain Barrier*; *Plasticity, Sensory Systems & Motor
Systems*; *Membrane Biophysics: Ion Gradients, Reversal Potentials and Conductance*.

**Links out, with what is handed over:**
- *Membrane Biophysics…* — every equation for the resting balance and the reversal
  potentials.
- *Hodgkin-Huxley & Leaky Integrate-and-Fire Models* — where the waveform comes from.
- *Cable Theory and Multicompartment Neuron Models* — how the event travels and why the
  waveform differs along the cell.
- *Neural Cell Biology…* — speed, metabolism, and the price of the standing bill.
- *Hebbian Learning & Synaptic Plasticity* — the relay's numbers change with use.
- *Signals and Systems for Neuroengineering* and *Sampling, Aliasing and Quantization in
  Neural Recordings* — the band, the filter and the sample clock.
- *Physical Units and Circuit Foundations…*, *Electrode-Tissue Interfaces…*, *Neural
  Recording Noise, Referencing, Grounding and Interference* — the electrode as a circuit, and
  the part of the floor that is not neurons.
- *Spike Trains, Local Field Potentials & Neural Population Activity* — statistics of trains.
- **Spike Sorting, Unit Quality, Drift and Ground-Truth Validation** — all methods and
  metrics. This page states the conclusion and hands the practice over explicitly.
- *Neural Population Coding & Tuning Curves*, *Movement, Speech & Sensory-State Decoding* —
  the test bench this page borrows for one measurement.

---

## 13. Claim ledger

How each source was read: **[full]** full text opened and read by me; **[part]** opened, the
passage quoted read in place, later parts not read; **[image]** a quoted table checked on its
page image; **[refused]** the site answered with a bot check or a refusal — the document was
dropped with no mirror and no other tool, per the batch rule; **[own]** our own arithmetic or
simulation. *Nothing refused is printed as a number anywhere.*

| # | Claim / number | Source | Read as |
| --- | --- | --- | --- |
| 1 | Spike about 100 mV, 1–2 ms; spikes stereotyped; "the form of the action potential does not carry any information" | Gerstner, Kistler, Naud & Paninski, *Neuronal Dynamics*, §1.1 (free official edition) | [full] |
| 2 | Rest about −65 mV; single EPSPs about 1 mV; 20–50 presynaptic spikes within a short window; threshold 20–30 mV above rest | same, §1.2 | [full] |
| 3 | Neocortical signalling energy: 21 % action potentials, 20 % resting potentials, 50 % postsynaptic glutamate receptors, 5 % presynaptic release, 4 % recycling; 4 Hz assumed; 20.4 µmol ATP/g/min | Howarth, Gleeson & Attwell 2012, *J Cereb Blood Flow Metab*, PMC3390818 | [part] — abstract and the relevant results read in place. The figure-legend split (15/16/44 % of total) is **not** printed: it is a figure legend and was not checked on a page image |
| 4 | Release probability mean 0.14 ± 0.14 (SD), range 0–0.53, n = 43 spines, 14 animals; second-pulse 0.19 ± 0.12; rat Wistar P14–17, 300 µm slices, **24 °C**, optical quantal analysis; active zone 0.04 ± 0.03 µm² | Holderith et al. 2012, *Nat Neurosci*, PMC3386897 | [part] — results and methods passages read in place via the Europe PMC full-text service |
| 5 | Mean release probability 0.040 ± 0.006 across boutons, CV 0.65 within an axon, cultured hippocampal neurons | Ermolyuk et al. 2012, *PLoS Biol*, PMC3457933 | [part] — **held back.** The passage does not state whether this is the evoked or spontaneous measure; it is re-read in stage 2 before any use |
| 6 | 60 µV spikes come from about 50 µm; density 300,000 neurons/mm³; >30 cells in the 60–70 µV band, about 10 in 100–110 µV; sorters reach 8–10 units with up to 20 neurons present; misses about 80 % for low-firing and 50 % for high-firing cells; errors are merges, false positives below 3 | Pedreira, Martinez, Ison & Quian Quiroga 2012, *J Neurosci Methods*, PMC3657693 | [part] — full text to 100,000 characters read in place; the density is quoted there from Henze et al. |
| 7 | Spike band 300–6000 Hz; six sorters found 2,031 units and all six agreed on 33; two or more agreed on 263; 139 of 1,921 (7.24 %) agreed on simulated data; no consensus without extensive manual curation | Buccino et al. 2020, *eLife*, PMC7704107 | [part] — first 100,000 characters read in place |
| 8 | Detection at λ = 6 × MAD; error under 5 % for spikes well above threshold; in vitro 2.7 %/4.8 % for large spikes, 11.1 %/15.2 % for small; **in vivo 64.0 %/67.8 % for small spikes**; "the higher the waveform, the lower the error rate" | Yger et al. 2018, *eLife*, PMC5897014 | [part] — first 100,000 characters read in place |
| 9 | Threshold at least −3.5 × RMS; jPCA plane 23 % of variance sorted against 23/23/21 % unsorted; Kaufman ratio 5.6 (p = 0.021) sorted against 3.84 (p = 0.048) unsorted; "not appropriate for scientific questions regarding individual neurons"; closer electrode spacing helps sorting but samples less tissue | Trautmann et al. 2019, *Neuron*, PMC7002296 | [part] — first 100,000 characters read in place; the methods block beyond that was fetched and did not contain the filter settings |
| 10 | Henze et al. 2000 amplitude-against-distance measurements | *J Neurophysiol* 84:390 | **not opened** — not in PMC; the numbers are used only as Pedreira quotes them (row 6) and are attributed to Pedreira on the page |
| 11 | Buzsáki, Anastassiou & Koch 2012, extracellular fields | PMC3900321 | **[refused]** — bot check. Dropped: no mirror, no other tool. Nothing from it is used |
| 12 | Hill, Mehta & Kleinfeld 2011, quality metrics | PMC3123734 | **[refused]** — bot check. Dropped. The refractory-violation argument is therefore made from our own simulation and from arithmetic (section 4.5), not from this paper |
| 13 | Jouhanneau et al. 2015, in vivo unitary EPSPs, failures and latency | PMC4688033 | **[refused]** — bot check at PMC after a server error at Europe PMC. Dropped. **Consequence: the page has no sourced synaptic delay and no sourced quantal amplitude in pA.** Section 16 lists this as the first thing stage 2 must fix or the page must do without |
| 14 | Allen & Stevens 1994, causes of unreliability | PMC45023 | **[refused]** — 403 at Europe PMC's article page. Dropped |
| 15 | Markram et al. 1997, connected pyramidal pairs | *J Physiol* 500:409 | **not opened** — subscription only. Not used |
| 16 | Listening radius, audible-set counts, relay arithmetic, the 1,667 : 1 ratio, the band's volume bias, the refractory-violation scaling | `exact.py`, `stairwell.py` | [own] — deterministic arithmetic on rows 1, 4, 6, 7 |
| 17 | All R² values, purity, crossing rates, audible shares | `stairwell.py` | [own] — **simulation, one world each in stage 1** |

---

## 14. Neighbours

- **N1** (row 430) has pilots in `scratchpad/neuroeng/` but no `research.md` under
  `docs/teaching/skill-conformance-review/neural-engineering-from-biological-questions-to-engineered-systems/`
  as of 26 December 2026, 12:00. Its `ladder.py` prices one channel opening (20 pS × 50 mV ×
  1.0 ms) and one spike of a 20 µm soma in ions, and marks every number [source]/[choice]/
  [ours]. **This row adopts those markers and does not repeat that arithmetic**; when N1's
  design lands, its words for the chain of scales are taken as given and this section is
  revisited.
- **N2** (row 431) has a full design. Its hand-over to this row is "what a volley is, and
  what a recording sees". It took the world *the dropped ruler* and the words *station, leg,
  the ladder, the knowable total, the unaccounted term, reach, separation, exchange rate,
  map precision level* — none of which this row redefines. Its lesson that "height is a
  proxy, not a length" has the same shape as this row's "a unit is a hypothesis, not a cell",
  and the two pages should cross-reference once.
- Rows 447, 448, 486 and 494 have no designs yet. Row 486 will want our purity/violation
  demonstration as its starting point; the hand-over is written in section 12 so that it
  cannot be claimed twice.

---

## 15. Decision path for the page

1. Say what the question is about. One cell, one synapse, one millisecond? Go to 2. How much,
   where, which way, over a population? Go to 4.
2. Can the cell be heard at all? Amplitude law, threshold, listening radius (lab 1). If it is
   outside, no sorter will fix that: move the electrode or change the probe.
3. It is audible: you need a unit, so you need its error rates on *your* amplitudes — large
   spikes under 5 %, small spikes in vivo up to two thirds wrong [source]. State them beside
   every result. A clean refractory gap is not one of your arguments (section 4.5).
4. Try the uncounted rival first: a level over a window costs nothing and, with enough
   channels, came within 12 % of sorted units in our simulation.
5. Then the counted rival: crossings per window. Cheap, and it fails exactly when the
   audible cells pull against each other — test that with a control before trusting it.
6. Only if 4 and 5 both fail, or the question names a cell, pay for sorting, and report what
   it cost: which cells were never audible, and which units merged.

This path is our summary of these runs and these papers, not a theorem. Steps 2 and 4 can be
done before any sorter is chosen.

---

## 16. Open questions for the design review

1. **The missing synaptic delay and quantal amplitude.** Four candidate primary sources were
   refused or paywalled (ledger rows 11–15). Options: (a) stage 2 opens a different
   open-access primary (eLife and PLoS full texts have worked all session) and prints a delay
   with its conditions; (b) the page states the delay qualitatively ("a beat after the press,
   under a millisecond at body temperature") with no number; (c) the page prints Gerstner's
   EPSP of about 1 mV as the size of one synaptic event and says plainly that it is a
   textbook figure, not a quantal amplitude. My preference is (a) then (c), never (b) alone.
   **Does the reviewer want a delay number badly enough to spend a fetch on it?**
2. **Is the sharpened question accepted**, including keeping the millivolt/microvolt slip as
   the hook rather than silently correcting it?
3. **The borrowed test bench.** The experiment needs *some* question put to the trace, and
   direction tuning is row 448's material. Is one sentence of borrowing, plus the hand-over
   in section 12, enough — or should the ruler be something with no tuning in it at all
   (for example "how many cells were active in this window", which all three arms can be
   scored on and which needs no tuning curve)?
4. **Ten worlds at 16 electrodes costs 8 of the 17 remaining processor minutes.** Lean plan
   (six worlds) accepted as the default instead?
5. The opposed-tuning world lowers the ceiling to 0.43, so its arms are not comparable with
   the spread world's. Report it as a separate panel with its own ceiling, or re-scale every
   arm by its world's ceiling and report the share of the obtainable?
6. Purity is a word with other uses in this repository's clustering lessons. Keep it, or
   call it *the unit's main share*?

---

## Summary

Story in ten lines: two electrodes disagree by a factor of 1,667 about the same spike; the
cell pays about as much to stay ready as it pays to fire; what travels is a trigger decision
wearing a fixed waveform, with a dead time and one direction; it crosses a relay that drops
six presses in seven; one electrode is in earshot of 271 cells, hears 25 of them and catches
9 % of their spikes; the filter that makes it audible quietly prefers narrow spikes and loses
31 % of the tissue for broad ones; a "unit" is a guess about a sender, and a clean refractory
gap is no proof of it; reading the same traces three ways shows the gap between sorted units
and two no-model rivals closing as channels are added, until a bare level with no events
detected reaches 88 % of the units' score; counting fails only where the audible cells pull
against each other; so the engineer builds the event picture for one cell and the trace
picture for everything they will actually measure.

Pilot numbers: audible 25 of 271 cells; 39.3 crossings/s of 431 true spikes/s; threshold
182 µV; listening radius 28.7 µm; band-pass gains 0.940 / 0.870 / 0.736; R² at 16 electrodes
— ceiling 0.976, units 0.932, level 0.820, crossings 0.814, random groups 0.758; opposed
world at one electrode — units 0.315, crossings 0.021, level 0.272; α = 1 silences the
electrode entirely.

World used: **the stairwell microphone** (press, relay, one microphone), proposed as taken in
`neuro-terms.md`.

Open questions: the six in section 16 — above all the missing synaptic delay after four
refusals, and whether to spend processor minutes on ten worlds or six.

DESIGN READY

---

## Design review (26 December 2026, independent design reviewer)

**APPROVED WITH CHANGES.** The world, the two pictures, the borders with rows 448 and 486, the ledger discipline and the habit of printing your own faults are good and stay. The sweep reproduces in direction. But four sentences the page turns on do not stand as written: the "88 per cent", "counting fails only where cells pull against each other", "a clean refractory gap is no proof", and "catches 9 per cent of their spikes". Changes 1 to 6 are conditions for stage 2. The success lines are rewritten at the end, so no second look is needed.

Everything below is a **simulation** of mine or yours. No recording is used.

### What I recomputed
Own program, written independently and vectorised (`scratchpad/n3-review/rev_sim.py`, `rev_exact.py`, results `rev_*.json`): same world definition, my own random draws, the hash as shaped Gaussian noise, the ridge strength chosen by 5-fold splits **inside the fitting half** (your pilot picks it on the scoring half). Worlds A and B: 16 electrodes, 200 trials, spread tuning. World C: world A with the amplitude law stopped at 15 µm (667 µV). World D: opposed tuning. Each 16-electrode world also gives 16 single-electrode worlds.

- **Your files reproduce.** `stairwell.py 11 200 1 1.0 2` prints threshold 182.376 µV, 25 audible, 39.305 crossings/s, units .299, crossings .085, level .053: as in 6.1 and 6.4.
- **Arithmetic: right.** 100 mV / 60 µV = 1,666.7. Radius at 182.4 µV and α = 2: 28.68 µm. 271 cells in 60 µm. Relay .140 / .260 / .530 / .779 and 4.60. Gains .9399 / .8704 / .7363, volume loss 30.7 % (α = 2) and 21.7 % (α = 3).
- **Audibility in my worlds:** threshold 185 to 187 µV on average (170 to 220 over electrodes), radius 28.3 to 28.5 µm, 22.8 to 23.8 audible cells on average (**11 to 32** over 48 different electrodes), 37 to 44 crossings/s. Agrees.
- **Pedreira 2012, read by me** through the Europe PMC full-text service (first 100,000 characters; the first call returned a server error 500, the second served). The sentence is: "We can also consider that spikes of about 60 μV are produced by neurons at a distance of about 50 μm". It is an **assumption of their simulation**, not a measurement. The density is "as in the rat hippocampus; Henze et al., 2000". The same paper says the number of neurons expected near an electrode is "in the order of few hundred" and the number typically found with single electrodes is "up to 6".
- **Gerstner §3.1, read by me** (free official edition): AMPA decay "about 2-5ms"; NMDA rise 3 to 15 ms, decay 40 to 100 ms; GABA-A rise about 1 ms, decay about 6 ms. **No transmission delay and no quantal amplitude are given there.**
- Not checked by me: Holderith, Howarth, Buccino, Yger, Trautmann.

### Changes, in order of weight

**1. The 88 per cent is one world, and a plain middle rival is missing.** R² at 16 electrodes, worlds A / B / C, yours in brackets:

| reading of the same traces | A | B | C (law stopped at 15 µm) | yours |
|---|---|---|---|---|
| limit: true counts of the audible cells | .972 | .975 | .971 | .976 |
| units, k-means K = 8 on crossing-aligned snippets (your sorter) | .947 | .934 | .938 | .932 |
| units, better form (trough-aligned, 5 components, K = 16, best of 3 starts) | .943 | .942 | .940 | not run |
| **the same detections split into 8 by depth alone, no shape** | .923 | .916 | .916 | not run |
| **crossings counted in 4 depth bands (4, 6, 9, 14 × MAD), no clustering** | .897 | .878 | .906 | not run |
| crossings at 6 × MAD, one number | .853 | .779 | .842 | .814 |
| crossings at 4 × MAD, one number | .809 | .764 | .828 | not run |
| r.m.s. level, one number | .823 | .707 | .874 | .820 |
| control: the detections split into 8 at random | .809 | .720 | .795 | .758 |

- The level reaches **87, 76 and 93 per cent** of the units' score. Print the range over worlds, never 88.
- A share of R² near 1 flatters. The level leaves **3.3, 4.4 and 2.0 times** the unexplained variance of the units (.177 against .053; .293 against .066; .126 against .062). In electrodes: the level with 16 scores like units with **4, 2 to 4, and 8**. That exchange rate is what a reader can act on. Print it.
- "The gap closes" is partly the ceiling: all cells give .966 on **one** electrode, so every informative reading climbs towards 1 as columns are added. Say so.
- **On one electrode units win clearly.** Median over 16 single electrodes: units .511 / .467 / .450, crossings .179 / .133 / .159, level .123 / .033 / .148. Units beat the level **and** the crossings on 48 of 48 electrodes. Your "level .381 beat units .357" was one electrode with the ridge chosen on the scoring half. "The order is unstable" goes; "on one electrode sorting pays" stands in opening and answer.
- **The middle rival takes most of what sorting adds.** Splitting detections by depth alone loses .02 at 16 electrodes (.916 to .923 against .934 to .947) and .05 to .08 at one electrode (median paired difference). Four depth bands, which a counter can do with no clustering at all, reach .88 to .91. So in this world the units' lead over one number per electrode is mostly *amplitude*, hence distance, hence "which cell", and not waveform shape. Your random-split control cannot show this. The sentence "spike sorting earns its entire living from that shape" is not what the simulation shows; your templates differ in one width only, say that. Add both arms (round 2: give the better measurement to the simple rival too).
- Give the units their best sensible form (searched K, trough alignment), since the claim is that they are nearly matched. It changed little here: .94.
- 100 fitting trials against 128 or more columns is thin: in world D the K = 8 units score .941 with 8 electrodes and .882 with 16. Print no third digit from 200 trials. Either 400 trials at 16 electrodes or fewer columns.

**2. The opposed world is not "the one failure of counting".** Two faults.
- *The ceiling of .43 is the score, not the tissue.* Half of the target (the sine) is unpredictable by construction, so pooled R² cannot pass about .5. Scored on the axis the cells can report (cosine only), world D on one electrode gives: limit **.850**, units .674 (.35 to .87 over 16 electrodes), depth split .545, bands .458, level .218 (−.02 to .73), crossings **.100** (−.02 to .69). Score that axis; do not rescale by the ceiling (your question 5).
- *Counting is as poor in the spread world.* Crossings on one electrode: .13 to .18 (spread) against .10 (opposed). Twenty-five cells with random preferred directions also cancel. And in the opposed world crossings pass .3 on 4 of 16 electrodes, because 25 cells never split evenly. With 8 electrodes crossings reach .752 against units .941. So "counting fails only where the audible cells pull against each other" is wrong twice: they nearly always do, and many electrodes repair it in both worlds.
- **The contrast you need is the other one: an *aligned* world** (the audible cells share a preference, or the question is "did the neighbourhood get busier"). There one number per electrode should win or draw. That is also the control the brief asks for: a rival's failure counts only if the same rival passes where the effect exists. Not run by me.

**3. The purity fix is incomplete, and the refractory conclusion is wrong as planned.**
- Fault 2's repair looks ±0.5 ms around the *crossing*. In `stairwell.py` a spike's time lies 0.3 ms after its trough (template pasted at `x − half`, trough at sample 16 of 44), and a large or broad spike crosses the threshold several samples before its trough. So the true owner often falls outside the window. With the window moved to `x − 2 … x + 21` and nothing else changed (seed 11): **mean purity .215 becomes .479; unowned share .287 becomes .006**; the three clusters at .014 to .023 become .73, .26 and 1.00. The figures ".08 to .24" in answer 6 and in 4.5 are void a second time. In my worlds mean purity is .49 to .51 and a sixth to a quarter of the K = 8 clusters are at .8 or more.
- K = 8 for about 23 audible cells *forces* merging. Low purity then shows what a merge looks like, not how often sorters merge. Say so, or let K be free.
- **"Under 1 per cent violations" has no power at these rates, and the usual repair has.** A cluster of about 5 events per second shows about 0.5 % of intervals under 2 ms whoever owns the events (your detector's own 1 ms dead time halves it again, which condition 4.5 excludes and the pilot has). But count the violations against what chance gives at that rate, expected = n × rate × 1 ms:

| K = 8 units | A | B | C |
|---|---|---|---|
| impure (purity under .5): share with under 1 % violations | 78 % | 86 % | 97 % |
| nearly pure (.8 or more): share with under 1 % | 100 % | 100 % | 100 % |
| impure: violations observed / expected by chance, pooled | **.89** | **.95** | **.82** |
| nearly pure: the same | **.20** | **.13** | **.27** |
| rule "ratio over .3 means merged", units with 5 or more expected: impure flagged | 97 % of 37 | 100 % of 38 | 100 % of 35 |
| the same rule: nearly pure flagged | 11 % of 9 | 20 % of 5 | 55 % of 11 |

  The .3 is my choice after seeing the numbers. So F4 as written would pass and print a false lesson. The true one is better: *a percentage of violations says nothing until it is set against the unit's rate; set against it, it does separate merged from single here; and for about four in ten of the impure units, and three in four of the nearly pure ones, too few violations are expected to say anything either way.* The metric itself stays row 486's (Hill et al. was refused: say that the published form was not read).
- 4.5: the formula says (m − 1); the worked number uses 10. It is 9 × 1.65 × .002 = 3.0 %.

**4. "25 of 271, 9 per cent of their spikes" misreads its own number, and hides the source's main caveat.**
- The 9 % is crossings over the spikes of **all 271** cells. Of the audible cells' own spikes about **90 %** are caught (34.7 of 38.5 per second in world A; .90 in all four worlds). And **about 17 %** of detections belong to cells *outside* the audible set, lifted over the threshold by the floor. The summary line "hears 25 of them and catches 9 % of their spikes" must go. Both new numbers are worth a sentence: the audible set is not a wall.
- 271 is the count in a sphere you chose. "9 per cent" is a share of that choice (within 100 µm it would be 2 %). Print the count with its spread over electrodes (11 to 32), not a percentage.
- **Pedreira's own point is that this arithmetic over-predicts**: a few hundred expected, up to about 6 found. A page that prints "25 audible" from that paper's calibration without that sentence uses the source against its own conclusion. Print both, as "the model says / recordings are reported to give", and leave the gap open.
- The hash level is not "derived = 21.8 µV". `hash_shell` uses 2.4 × 10⁻⁴ s for the integral of the squared waveform; that is the 0.35 ms template (2.47). The hash is built from the 0.6 ms template (**4.23 × 10⁻⁴ s**), which gives **28.9 µV**, and with it a higher threshold and fewer audible cells. Either re-derive and rerun 6.1, or call 21.8 µV a [choice]. Also: 21.8 is the level *before* the band-pass while 182 µV is after; your own rule from fault 1 forbids that pairing.
- **The law has no inner stop.** `amplitude_uv` clamps at 2 µm, that is 37.5 mV. In worlds A and B 15 of 16 electrodes hold a cell above 1 mV, 4 to 5 of 16 one above 5 mV, the largest **20.9 mV**: an "outside" spike a fifth of the inside one, on a page whose opening is 1,667 to 1. Stop the law at a stated distance [choice]; at 15 µm the picture of change 1 holds (column C) and the level's spread over electrodes falls from 56–309 µV to 51–77 µV.

**5. The centre: keep the two pictures, drop "the slip", print a range.** (your question 2)
- The reader never saw the brief, so a slip in it is not their surprise. The contrast is. Let the reader put the scale bar on the outside trace before the page does.
- 1,667 is exact only at 50 µm, on a modelling assumption, with four digits from two "abouts". The sharpened question says "30 µm outside … a few hundred microvolts"; the page's own law gives **167 µV** there (100 at α = 1, 278 at α = 3), a ratio of 600. At the edge of earshot (28.7 µm, 182 µV) it is **550**. N1 prints 80 mV against 116 µV measured peak-to-peak, **690** (2.84 decades). One fact, three numbers, two lessons. Print "several hundred to about two thousand to one, by where the electrode stands", show 550 and 1,667 as the two ends with their distances, and cite N1's measured pair beside them.
- "The other way up" has no row in the ledger. Source it or mark it as the template's [choice].
- Answer 4 puts [source] and [ours] in one sentence; the brief forbids it. Three tissues are mixed across the page (density: rat hippocampus; energy: neocortex at an assumed 4 Hz; release: rat hippocampal terminals at 24 °C, P14 to 17). Each number carries its tissue, and the docstring's "simulated cortex" goes.
- 0.14 is per terminal; "20 to 50 presynaptic spikes" and "about 1 mV" are per connection of a textbook cell. Say which level each lives at, so that nobody multiplies them.

**6. The band's bias: verified, but it is the price of one corner, and the benefit is not in the simulation.**
- Same templates, same form of mask, loss of audible tissue for the broad spike at α = 2: **150 Hz 9.9 %, 300 Hz 30.7 %, 500 Hz 57.0 %, 600 Hz 66.9 %**; upper corner at 3,000 Hz 19.3 %; a first-order mask at 300 to 6,000 Hz 19.2 %. So 31 % belongs to one corner and one filter order, both [choice]. Lab 6 should be this curve.
- **What the reader can do** is choose the lower corner knowing its price. But the simulation holds nothing below 300 Hz worth removing, so lowering the corner is free in it. Either add a slow field of stated size [choice], so the corner has a cost, or print "what the corner buys is not tested here".
- "A 0.35 ms spike" needs its measure. Your width parameter gives trough-to-peak .30 / .60 / .85 ms and half-width .225 / .39 / .575 ms.
- The bias is in the simulated counts only when pooled: over 48 electrodes, broad (parameter over .75) audible 279 of 3,576 against narrow (under .5) 332 of 3,476, ratio **.82** (95 % about .70 to .95). At one electrode (8 against 7 cells in 6.1) it cannot be seen. Print the pooled count beside the arithmetic, with the bins' own predicted figure, not the 31 % of the two extremes.

**7. α = 1: a stated limit, not evidence.** (item 4.2)
The floor at α = 1 has no value of its own. Against the outer radius: **32.8 µV at 140 µm, 43.4 at 200, 67.6 at 400, 99.7 at 800, 143.8 at 1,600**; it grows with the square root of the cut-off. At α = 2 it is 17.9 / 19.8 / 21.8 / 22.7 / 23.2 and at α = 3 it is 11.4 from 400 µm on. With a tenth of the cells active, α = 1 gives 21.4 µV, the α = 2 floor. So "α = 1 silences the electrode" rests on three choices (one exponent all the way out, a 400 µm cut-off, every cell firing at 1.65 Hz) plus no cancellation. It does not undermine the law at α = 2 to 3, where the floor converges. It does show that a single power law fails at **both** ends (change 4, last point). Retitle 4.2 "what one exponent all the way out would imply", print the table, and delete "a recordable single unit is itself evidence for a steep law".

**8. Sources.** (your question 1)
- The discipline was kept: nothing refused is printed, and Henze is attributed to Pedreira. Keep "Pedreira et al., citing Henze et al. 2000, which we did not open", and mark 60 µV at 50 µm as *assumed there*.
- **Ruling.** (b) is out: "under a millisecond at body temperature" is a number without a source. Print instead what the readable textbook gives, marked as textbook values: the conductance's time course (Gerstner §3.1, above) and the EPSP of about 1 mV per connection (§1.2), which is **not** a quantum. Then say on the page, in one plain sentence, that no primary source for the synaptic delay or for the size of one quantum could be opened, and that neither number is printed. The stairwell keeps "a beat after the press" as a property of the world, without a tissue number. (a) is allowed as an extra: at most two *other* documents at venues that have served this batch (PLOS, Frontiers), each with species, preparation and temperature. Not Jouhanneau, not Allen & Stevens, by any route. If both fail, the page is complete without them.
- Ermolyuk (row 5) stays held back until the passage is read; if it is not, drop the row.

**9. Module rule.** No clinical outcome, safety or patient claim found. No simulated trace is called a recording. Three things to tighten: the decision path is advice, so steps 4 to 6 say "in our simulation; untested on recordings" (and step 4's "within 12 %" goes with the 88); practice 4 and 7 keep "suppose a device must…" and draw no conclusion about a real one from rat slices at 24 °C; Yger's 64 to 68 % is printed with its sorter, preparation and what "small" meant there.

**10. Practice.** Question 2's answers (35.4 µm, 39.7 µm, 56 cells) stand in the table of section 3; question 4's first half (4.60, the fifth press) is answer 3. Change the settings (another threshold, another terminal). Question 6's direction is given away by change 6's curve if lab 6 shows it: ask for a corner the lab does not reach.

**11. Words.** See "Neuro, round 3" in `neuro-terms.md`. In short: name the arms after what they compute (**the crossing count**, **the level**, **the depth bands**); arms that read the simulation's record are **limits** (round 2), so "perfect sorting" becomes "a limit: true counts of the audible cells"; "the loudness ladder" becomes "the loudness scale" (the ladder is N2's); λ is the threshold multiple only, so the firing rate in 4.2 and 4.5 and the ridge strength need other letters; *k* is N1's, so presses are *N*.

### Your open questions
1. Change 8. 2. The sharpened question yes; the slip as hook no (change 5). 3. Keep a tuned variable but call it what it is here, "a dial with eight settings that each cell's rate follows", with one sentence handing tuning curves to row 448; add the aligned world, which is the tuning-free case in substance. 4. Eight worlds at 16 electrodes, see below. 5. Separate panel, scored on the axis the cells can report; no rescaling. 6. Keep **purity**, per unit, with a link to *Clustering Evaluation…*, and carry that lesson's warning: more clusters raise purity by themselves, so print beside it over how many units each audible cell is split.

### Success lines, fixed now
Settings on worlds 3001 and 3002, finals from 3010, opened once. The law stopped at a stated distance; one hash level, stated; ridge chosen inside the fitting half; every arm on the same traces. Claims are medians and paired 95 % t intervals over worlds, not "8 of 10" (a count of 8 cannot be told from 10).
1. **Sixteen electrodes, spread.** Print limit, units (searched form), depth split, depth bands, crossing count, level, random split, per world. Units minus the best no-sorting reading (bands, or bands with the level): median at most **.06**. If the interval's upper end passes .10, the opening says that sorting pays at 16. The level is reported as a range of shares, as a ratio of unexplained variance, and as an exchange in electrodes.
2. **One electrode** (every single electrode of every world, interval over worlds): units minus level at least **.20** in the median, units ahead on at least 90 % of electrodes. Opening and answer say that on one electrode units win.
3. **What sorting adds beyond depth:** units minus depth split, one electrode, median at most **.10**. If it holds, the page says that most of the lead was amplitude. If not, it says how much shape added.
4. **Three worlds, cosine axis:** aligned, spread, opposed. Crossing count on one electrode: aligned exceeds spread by at least **.20**; spread and opposed differ by less than **.10**. If the first fails, "the trace picture suffices for how much, where, which way" loses its example and the answer says so.
5. **Refractory check**, owner window corrected and tested against a cell planted alone: among units with 5 or more violations expected by chance, the median of observed over expected differs between impure and nearly pure units by at least **.40**. The raw percentage is printed only beside it, with the share of units for which too little is expected.
6. **Audibility:** audible cells per electrode as a distribution; share of the audible cells' spikes caught; share of detections owned by cells outside the audible set. Said beforehand: 15 to 30 cells in the median, at least 80 % caught, 10 to 25 % from outside. Pedreira's "up to 6" stands beside it.
F6 (the band) stays, as the curve over corners.

Your F2 (limit minus units at least .25 on one electrode) held on 6, 7 and 8 of 16 electrodes in my worlds, median .19 to .25: do not promise it. Your F3 (crossings under .10) held on 8 of 16.

### Plan and limits
**Computing limit for stage 2: 12 processor minutes in all**, finals, settings and page checks (20 agreed, 2.5 used). Eight spread worlds at 16 electrodes; aligned and opposed four worlds each at 8 electrodes. Time world 3010 first: over 45 s, drop to six spread worlds without asking; at 80 % of the limit stop and ask. Two savings: solve the ridge in its dual form (100 rows) for the wide arms, and place spikes without a Python loop (my simulation part ran at 1.8 s an electrode against your 3).

**My own budget: about 10.7 processor minutes, against the 4 asked of me.** I timed one electrode (1.8 s) and planned 29 s a world; each of the four 16-electrode runs took 155 to 158 s, because my scoring solved a 4,336-column ridge thirty times for the "all cells" limit. I timed the simulation and not the scoring. The runs finished within their slots; I ran nothing further.

Not run by me: the aligned world; a slow field under the band; a searched K; 400 trials; the hash at 28.9 µV; α = 1 or 3 in my own program (your files and the shell integral only). My depth bands, the 15 µm stop, K = 16 and the .3 rule are choices of mine.

---

## Stage 2 (second author, 26 December 2026): checks, settings and the frozen plan

Written **before any final world was opened**. Everything below is a simulation of ours; no
recording is used. Programs: `public/learn-code/signalling/` (`stairwell.py`, the one program
of the lesson, written afresh and vectorised; `choose_settings.py`). Job runners and the
processor-time log: this folder (`run_job.py`, `run_wider.py`, `run_kind.py`,
`run_kind_wider.py`, `budget.tsv`). Raw outputs: `public/learn-code/signalling/runs/`.

### S1. The review's numbers, checked with my own program

| The review says | My program | Verdict |
| --- | --- | --- |
| hash level with the right waveform integral: 28.9 µV, not 21.8 | integral of the squared 0.6 ms waveform 4.231 × 10⁻⁴ s (2.469 for 0.35 ms); level 28.95 µV before the band | agrees |
| band gains .9399 / .8704 / .7363 | .93986 / .87037 / .73633 | agrees |
| window on the crossing loses the owner of large, broad spikes (mean purity .215 → .479) | a cell planted alone, 0.9 ms, 600 µV after the band: owned 0.000 with the first design's window, .866 with the window on the trough (the rest are second crossings of one broad event); 0.35 ms: 1.000 both ways. The review's two output files read .2148 and .4789, unowned .287 and .006 | agrees |
| 16 electrodes, its world C (21.8 µV, stop at 15 µm): limit .971, units .938–.940, depth split .916, bands .906, crossings .842, level .874, random split .795 | my world 3001 under the same two settings: limit .974, units .921, depth split .851, bands .859, crossings .795, level .847, random split .616 | agrees in order and in size; my depth split and random split are lower (16 groups against its 8) |
| the same without an inner stop (its worlds A, B): units .934–.947, crossings .78–.85, level .71–.82; an "outside" spike of 20.9 mV | my world 3002, stop at 2 µm: units .941, crossings .742, level .764; largest spike 18.5 mV | agrees |
| one electrode: units .45–.51, crossings .13–.18, level .03–.15 | .45 and .54; .10 and .11; .16 and .10 | agrees |
| about 90 % of the audible cells' spikes caught; about 17 % of detections from outside the audible set; 11 to 32 audible cells | .887 and .892; .160 and .158; 15 to 32 | agrees |

Two things the check changed. **(a)** The review's depth split scored .05 to .08 below its
eight-group units on one electrode. With the units in their searched form (16 groups) the
gap on my settings worlds is **.14** (below). The review's own files say the same once the
better units are taken: .566 against .440 in its world A. So success line 3 is expected to
fail, and the page will then say how much shape added, as the line itself prescribes.
**(b)** The floor table in change 7 (32.8 µV at 140 µm and so on) used the integral of the
0.35 ms waveform. With the hash's own waveform every entry is 1.33 times larger; the page
prints the corrected table.

### S2. The world, as fixed for the finals

- Law A = 60 µV × (50 µm / r)² [source, assumed there: Pedreira], **stopped at 15 µm**
  [choice]: nearer cells are no louder than 667 µV before the band.
- **Hash level 28.95 µV r.m.s. before the band** [ours]: re-derived with the hash's own
  waveform, from the shell 60 to 400 µm, every cell at 1.65 Hz. It is 25.2 µV after the
  band. The threshold then stands near 217 µV after the band (182 µV at the first design's
  21.8 µV).
- A spike's time is the sample of its trough. A detection belongs to the true event whose
  trough lies within 0.5 ms of the detected trough; with several, to the one with the
  deepest trough after the band. Tested on a cell planted alone (`runs/planted.json`).
- The threshold is 6 × MAD of each one-second trial [choice, as in the first design].
- 200 trials of 1 s; the ruler is fitted on 100 and scored on the other 100; its strength
  is chosen by five folds inside the fitting 100, from seven values 0.01 to 10,000 (on the
  settings worlds the two end values were chosen in under 2 % of fits).
- Three kinds of world share cells, positions, rates and waveforms; only the preferences
  differ. **Spread**: uniform. **Aligned** (new): every cell prefers setting 0. **Opposed**:
  each cell prefers setting 0 or its opposite, by a coin. The hash is not tuned in any of
  them. In the aligned and the opposed world only the cosine axis is scored.

### S3. Settings, searched on worlds 3001 and 3002 only

Rule, the same for every arm with a setting, applied separately for each number of
electrodes: the best score wins (median over groups of electrodes, mean over the settings
worlds); settings within .005 are tied; among tied ones a setting inside its list comes
before one at its end, then the better mean over all counts. Full tables:
`public/learn-code/signalling/settings.stdout.txt`.

| Arm | List | Chosen |
| --- | --- | --- |
| units | alignment on crossing or trough; 2, 3, 5 components (widened to 8, 12: gain +.001, so 5 kept); K = 4, 8, 16, 26, 40 | trough, 5 components, K = 16 at every count |
| depth split (same detections, grouped by depth alone) | equal groups or k-means on depth; K as above | equal groups, K = 8 at every count |
| random split | — | the units' K (a control) |
| depth bands | 3, 4, 6, 8 bands | 6 bands: 3.5, 5, 7, 10, 14, 20 × MAD |
| crossing count | 4, 5, 6, 8, widened to 10, 12, 16 × MAD | 10, 10, 12, 10, 8 at 1, 2, 4, 8, 16 electrodes |
| level | r.m.s. or its square | r.m.s. |
| best no-sorting reading | bands, or bands with the level | bands with the level, at every count |

The aligned and the opposed world got the same search on world 3001 of their kind with 8
electrodes (cosine axis; counts 1 and 8; alignment, components and the depth split's form
taken from the spread search). Aligned: units K = 26, depth split K = 8, 6 bands, crossing
count at **3 × MAD** (list widened down to 2; 2 and 3 tie), r.m.s. Opposed: units K = 8,
depth split K = 16 and 26, 10 bands at one electrode and 12 at eight, crossing count at 4
and 12 × MAD. **One list still climbs:** the opposed world's bands at 8 electrodes (.899
with 12 bands, .892 with 10); it was not widened again, and the page says so beside that
row.

**What the settings worlds showed (two worlds, said before the finals).** Sixteen
electrodes: units .918, bands with the level .886, bands .872, depth split .860, crossing
count .815, level .797, random split .601. One electrode: units .433, bands with the level
.334, bands .303, depth split .294, level .155, crossing count .114. Aligned world 3001,
cosine axis, one electrode: level .902, bands with the level .920, crossing count at 3 ×
MAD .822, units .762. Opposed world 3001: units .526, level .416, crossing count .303.
Audible cells per electrode: median 19 and 18 (11 to 27); caught .888 and .900; from
outside .145 and .130.

### S4. The frozen plan: the review's success lines

Finals: **spread worlds 3010 to 3017**, 16 electrodes each; **aligned and opposed worlds
3010 to 3013**, 8 electrodes each (the same cells as the first 8 electrodes of the spread
world of that number). Opened once. "One electrode" means every single electrode: its value
for a world is the median over that world's electrodes. Every claim is the **median over
worlds** with a **95 % t interval of the paired difference over worlds** (t with 7 degrees
of freedom: 2.365; with 3: 3.182). An interval that holds 0 is written "not settled".
R² is printed with two decimals.

| # | Line | Said beforehand | If it fails |
| --- | --- | --- | --- |
| 1 | 16 electrodes, spread: units minus the best no-sorting reading (bands with the level) | median at most **.06** | if the interval's upper end passes .10, the opening says that sorting pays at 16 |
| 1b | the level against the units at 16 | reported three ways, no threshold: range of shares over worlds; ratio of unexplained variance; the number of electrodes at which units score what the level scores with 16 | — |
| 2 | one electrode, spread: units minus level | median at least **.20**; units ahead on at least 90 % of electrodes | opening and answer do not say that units win on one electrode |
| 3 | one electrode, spread: units minus depth split | median at most **.10** | the page says how much shape added. **Expected to fail** (S1 a) |
| 4a | crossing count, one electrode, cosine axis: aligned minus spread (worlds 3010–3013, paired) | at least **.20** | "the trace picture suffices for how much, where, which way" loses its example, and the answer says so |
| 4b | the same: spread against opposed | differ by less than **.10** | the page prints which is worse. On settings world 3001 the opposed world was the *better* one (.30 against about .11) |
| 5 | refractory check: among units with 5 or more short intervals expected by chance, the median of observed over expected, impure units (purity under .5) minus nearly pure units (.8 or more) | at least **.40** | the page says that the check does not separate them here |
| 6 | audibility | audible cells per electrode 15 to 30 in the median; at least 80 % of the audible cells' spikes caught; 10 to 25 % of detections from cells outside the audible set | the calibration or the rate is re-derived before anything else is printed |
| F6 | the band | the curve of lost tissue over the lower corner is printed whatever it shows (arithmetic on our waveforms) | — |

Details fixed now for line 5. A short interval is one under 2 ms between two detections of
one unit in the same trial; the detector's dead time removes those under 1 ms, so chance
gives n × (n / 200 s) × 1 ms. The record is read at **K = 16** (the frozen units) and at
**K = 8** (the first design's, where the review stated the line). With about 30 crossings
a second, few units of 16 reach 5 expected, so beside the line the page prints the share
of units that do, and the pooled ratio (all short intervals over all expected ones) for
impure and for nearly pure units, per world. If a world has no qualifying unit of one
class, the line is judged on the worlds that have both, and the count is printed.

Also printed, without a threshold: the limit (true counts of the audible cells, and of all
cells); the random split; over how many units an audible cell is spread; broad against
narrow cells among the audible ones, pooled, beside the figure their gains predict.

### S5. Processor time

Used before the finals, by each job's own clock (`budget.tsv`): **325 s (5.4 minutes)** of
the 12: smoke tests and timing 29 s; the check of the review's table 52 s (two 16-electrode
worlds, and the audibility at the derived level); settings 124 s for the first lists, 62 s
for the widened ones, 43 s for the aligned and opposed kinds, 16 s for the two pilots of
those kinds. Planned: finals about 130 s (spread) and 65 s (aligned, opposed), checks and
arithmetic about 30 s: **about 9.2 minutes in all**. If world 3010 takes over 45 s, six
spread worlds. At 10 minutes I stop and ask.

### S6. Outcomes of the finals (26 December 2026, after the plan above)

All sixteen final runs were made once. Raw files: `public/learn-code/signalling/runs/world_*.json`;
judged lines: `public/learn-code/signalling/finals.txt`.

| # | Result | Verdict |
| --- | --- | --- |
| 1 | units minus bands with the level, 16 electrodes: median .032, t interval .019 to .043 | holds; upper end under .10 |
| 1b | level as a share of the units' score .78 to .94; unexplained variance 1.9 to 3.1 times; 16 electrodes of level score like 4 to 8 of units | reported |
| 2 | units minus level, one electrode: .275 (.252 to .330); ahead on 124 of 128 | holds |
| 3 | units minus depth split, one electrode: .153 (.116 to .182) | **fails**, as expected in S1: shape supplies .36 to .69 of the units' lead over the level (median .53) |
| 4a | crossing count, aligned minus spread: +.82 | holds, at the aligned world's own threshold of 3 × MAD |
| 4b | crossing count, opposed minus spread: +.18 (.06 to .26) | **fails**: the spread world is the worse one |
| 5 | K = 8: .60 (.49 to .68). K = 16: .51 (.07 to .83) over 7 worlds, 57 of 1,985 units qualify | holds at K = 8; decides nothing at K = 16 |
| 6 | 18 audible cells (9 to 26); 90 % caught; 15 % from outside | holds |

The coordinator was told of the two failures before the page was written and approved
writing it on the plan's branches. Processor time: see `budget.tsv` (about 8.6 minutes of 12).

## Full pass (29 December 2026)

### Source log

| source | route | date | what it gave | used |
|---|---|---|---|---|
| Markram et al. 1997, J Physiol | Claude in Chrome (abstract; methods page 410 as image) | 29 Dec 2026 | L5 pairs, rats 14–16 days, 32–34 °C; 4–8 contacts (mean 5.5); latency 1.7 ± 0.9 ms; 1.3 ± 1.1 mV; failures mean 14% | ConnectionFigure and its walk-through |
| Jouhanneau et al. 2015 | Claude in Chrome, full text | 29 Dec 2026 | L2 pairs, anaesthetised mice, 37 °C; 1.47 ± 0.14 ms (SEM, 59 connections); 0.43 ± 0.07 mV; 21.91% failures | ConnectionFigure traces |
| Henze et al. 2000 | Claude in Chrome | 29 Dec 2026 | CA1; spikes > 60 µV within ~50 µm, none beyond ~140 µm; ~1,100 neurons within 140 µm, 120–140 within 50 µm | replaces the earlier attribution of 60 µV and the density |
| Allen & Stevens 1994 | Claude in Chrome | 29 Dec 2026 | release probability per terminal | sentence after Holderith |
| Hill, Mehta & Kleinfeld 2011 | Claude in Chrome | 29 Dec 2026 | r = 2(τR − τC)N²(1 − f)f/T and its worked example | replaces "published form could not be opened" |
| Buzsáki 2012 | not re-read | — | — | not named on the page |

### Drawing plan (full pass, Dec 2026)

| thing in the lesson | kinds of view | current drawing | added |
|---|---|---|---|
| the electrode in tissue, cells around it | setup, in situ | ElectrodesFigure, EarshotFigure | — |
| one neuron and its parts | structure | NeuronFigure | — |
| the synapse: terminal, vesicles, release | structure, process | SynapseFigure, EventFigure | — |
| a connection between two cells: contacts, latency, failures | structure + timeline | none (two numbers were "missing on purpose") | ConnectionFigure: two pyramidal cells, 5 contacts, traces with the measured latency, size and a failure row |
| the energy of a spike | relationship | BudgetFigure | — |
| detection, band, sorting, refractory check | process | BandFigure, SortingFigure, MergeEventFigure, RefractoryFigure | — |
| benchmark and readings | setup, comparison | BenchFigure, ReadingsFigure, SweepFigure, NeighbourhoodsFigure, KindsFigure | — |
Maths and data plots are the existing sweep and kinds charts; none added. The reviewer's optional point (a leader landing where two lines run close) does not arise in ConnectionFigure: its leaders end on single strokes.
