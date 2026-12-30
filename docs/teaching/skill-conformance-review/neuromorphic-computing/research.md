# Neuromorphic Computing — design (stage 1)

Topic id `neuromorphic-computing`, module computational-neuroscience, section "Neural Computation",
row 34 (wave five). Stage 1: research and design only. Short name proposed for programs and drawing
classes: `neuromorph`, classes `nm-*`, results file `src/learn/data/neuromorph-results.js`, programs in
`public/learn-code/neuromorph/`. Pilot programs and saved outputs: `pilots/` beside this file (they import
`snnlib.py`, which is row 30's `public/learn-code/snn/snnlib.py` copied byte for byte; the copy used was
checked with `cmp`). Every pilot number below names the file that prints it. Papers read are kept in the
scratchpad only, never here.

**Sharing check (skill: share, split or link).** `grep -i neuromorph` over `src/learn/data/curriculum/`:
the title is listed once, in this module's "Neural Computation" section (`reader-order.js` line 50,
`neural-expansion.js` line 1035). Two other entries name it: "Neuromorphic Neural Interfaces: Event Processing
and Deployment Tradeoffs" (Brain-Computer Interfaces section; prerequisites SNNs, this topic and Embedded
Processing; owns a *streaming neural-data workload*, end-to-end costs including encoding and I/O, and a
supported simulator) and the module opening's comparison sentence (N1). Published lessons touching the subject:
Spiking Neural Networks (SNNs) §11 (operation counts, the clocked vs event-driven drawing, Rueckauer's 14×
and Horowitz-via-Rueckauer, Yan et al.'s 6.4 %, Lava named; practice 5 "an energy claim"); Conditioning,
Stability & Numerical Analysis (one sentence on stochastic rounding and float32 master copies); Backpropagation
& Automatic Differentiation (the straight-through estimator); FP8 training (per-tensor scales, LLM setting).
**Decision: one lesson, this module only.** It is the hardware half that the SNN lesson hands on ("which
Neuromorphic Computing takes up"); the interfaces lesson is a later application with its own workload. Link all
of them; re-teach none.

**Catalogue promise** (`neural-expansion.js` line 1035): summary "Explain event-driven and brain-inspired
computing architectures through the work they perform and the constraints they impose"; outcomes "compare
conventional, digital neuromorphic and analog/mixed-signal computation concepts" and "explain the relevance of
state locality, sparse events and communication cost"; sequence: operations for a sparse temporal task →
time-stepped vs event-driven → map neurons, synapses and routing to resources → precision, mismatch and learning
constraints → workload-dependent latency and energy → simulation vs physical implementation. Visual: "event
routing versus clocked update comparison", question **"When does sparse activity actually reduce total work?"**,
interaction "change activity and communication density in a labeled conceptual cost model". Practice: "compare
two architecture choices for a defined temporal workload" with "accuracy target, system boundary and which costs
require hardware measurement". Misconceptions: not automatically a brain simulation; energy advantage depends on
workload and the measurement boundary. Review focus: supported hardware and APIs; no vendor-independent numbers
without measured evidence. **Ownership (brief, wave five):** hardware constraints (event-driven compute, on-chip
learning, fixed-point weights, energy per spike) and what efficiency claims hold under which conditions; SNN
training is row 30's. No topic note exists (`docs/teaching/topic-notes/neuromorphic-computing.md` absent;
UNASSIGNED.md has nothing relevant).

Nothing on the page is a claim about a patient, a device's safety or a clinical outcome. Every number is marked
**[source]**, **[choice]** or **[ours]** (ours split into "simulation" and "arithmetic on [source] constants"),
never mixed in one sentence. No chip was run: every chip number of ours is a simulation of a fixed-point model
or arithmetic on published constants, and the page says so wherever one appears.

## 1. The reader's question and its answer, in plain words

**Question.** The SNN lesson trained a 16-input, 32-cell spiking network in 32-bit floating point on a laptop and
left with two promises: its work is a sparse handful of additions, and whether that saves energy "depends on
hardware". Put that network on a neuromorphic chip in a battery-powered sensor. **Does it use less energy than
an ordinary processor, does it still answer correctly when its weights become 8-, 4- or 3-bit integers and its
voltages become integers, and can it keep learning on the chip, where weights are few-bit and the rule sees only
what reaches the synapse?**

**Answer the page is built to earn (pilot direction; finals decide every number).**
1. *Energy is three bills, and spikes pay only one of them.* A chip pays (a) a little for every synaptic
   operation, (b) for updating every neuron every time step, and (c) for being switched on at all (leakage and
   the clock). ODIN, a measured digital chip, makes this exact: P = P_leak + P_idle·f_clk + E_SOP·r_SOP
   [source: Frenkel et al. 2019, eq. 2]. The same chip costs 12.7 pJ per synaptic operation when kept busy and
   54 pJ when run at a biological pace [source], and anything from about 13 to 256 pJ across operating points
   (arithmetic on its constants, `p7.out`). Run in real time, one trial of the SNN lesson's network would spend
   about 2.73 µJ on leakage against 9.0 nJ on its 1,064 synaptic operations (arithmetic on ODIN's constants,
   assuming the network fits on that core, `p7.out`): **the spikes are 0.3 % of the bill.**
2. *Sparsity saves the synaptic bill, and so would any processor that skips zeros.* Under a stated per-operation
   table (45 nm figures, Horowitz as quoted by Lemaire et al. and Sze et al.), a dense clocked pass costs about
   760 nJ per trial, event-driven synaptic work about 32 nJ, and the per-step neuron updates about 79 nJ (our
   model, `p7.out`). Memory reads, not the add-versus-multiply difference, set these numbers: 8-bit arithmetic
   moves the dense figure only from 760 to 589 nJ. A conventional processor that checks each input for zero
   does the same synaptic work plus 1,600 cheap checks: under this model, **event-driven and zero-skipping
   cost the same**; what is distinctive is the memory beside each neuron and the absence of a clock-driven pass.
3. *8-bit weights are free; below 5 bits, how you round matters more than how many bits.* Rounding the trained
   network's weights to 8 bits and running it with integer voltages kept its accuracy (pilot 0.916 float →
   0.9125–0.9150 chip, world 3001). At 4 and 3 bits the result depends on choices an engineer makes: rounding
   toward zero (how Loihi initialises a weight it cannot hold [source: Michaelis et al. 2022]) lost 5 to 13 points
   at 5 and 4 bits where rounding to the nearest step lost 0.4 to 6 (pilots, chip with state at the weight's step,
   `p2_*.out`); voltages kept at the weight's
   own step **froze or drained** (pilot at 3 bits: 0.53 and 0.73 against 0.84 and 0.90 with six extra state
   bits, `p3_*.out`), which is why Loihi holds its state in more bits than its weights [source: Lava docs].
   Fine-tuning with the rounding in the loop rescued 3 bits on one world (0.838 → 0.881, `p4_*.out`) and did
   nothing at 4. 2 bits failed in every arm tried.
4. *The simple rival wins, again.* The coincidence table of the SNN lesson (logistic regression on pair counts),
   with its 120 weights rounded to 2 bits, still scored 0.937 and 0.9415 (pilots, `p3_*.out`), above the
   spiking network at any bit width. Its 600 operations per trial would run on any microcontroller.
5. *On-chip learning: rounding to the nearest step stalls at small steps; with its own step size it learns.*
   Learning the readout one trial at a time with b-bit weights: at the step size that suits stochastic
   rounding (η_chip 0.001), rounding to the nearest never moved a weight (chance, 0.494 / 0.508) while
   stochastic rounding reached 0.916 / 0.915 (8 bits, pilots `p5_*.out`). Given each its own step size,
   rounding to the nearest caught up (0.909 / 0.912 at 8 bits) and at 4 bits it was **ahead** (0.895 / 0.902
   against 0.875 / 0.881). What stochastic rounding buys is that *any* small step works; what it does not buy
   here is accuracy. Training off the chip in floating point and downloading 8-bit weights (no on-chip learning
   at all) scored 0.918–0.921, the reference every on-chip rule is judged against; ODIN reports the same order
   of gap on its task (85 % on-chip against 91.9 % off-chip, [source]).
6. *What the engineer does differently:* before choosing a chip, write the three bills for the deployment rate
   (static power over the time the device is on, per-step neuron updates, events × cost per event); compare with a
   conventional processor that skips zeros and with the hand-made rival at the same accuracy; quote any energy
   figure with its boundary (an operation, the chip, the board, the system) because the same Loihi measurement
   gives a 23×, 42× or 313× advantage over a CPU depending on which is used (arithmetic on Blouw et al. Table 1);
   ship 8-bit weights without fear, give state more bits than weights, round to the nearest, fine-tune below 4
   bits; learn only the readout on the chip and check it against off-chip training.

If the finals reverse a point, the opening, the answer, the closing table and Readiness say so; section 6's
lines fix what counts.

## 2. The world: the milkman's electric van (all numbers invented)

A dairy delivers to a town before dawn from one battery-electric van. The old way is **the full round**: the van
stops at every house on every street, every morning, whether or not milk is wanted (the clocked pass: every
weight, every step). The new way is **notes in the bottle**: a household that wants milk leaves a note in an
empty bottle; the van drives only to houses with notes (the event). But each note has to be looked up in **the
order book** in the cab to find how many pints and which street comes next (the memory read of a weight and a
neuron's state); looking up costs more than handing over a bottle. Each house also has a **cool box** that the
milkman tops up with ice every morning whatever happens (the per-step neuron update). And the van's battery runs
down while it is switched on even when parked — heater, lights, the fridge unit (static power: leakage and the
clock). On a quiet morning with three notes, the round is mostly the fridge unit; on a busy morning with notes
everywhere, looking up every note costs as much as the full round.

The order book records **whole pints only** (fixed-point weights): a household that drinks 1.4 pints a day is
booked as 1. Households adjust their standing order through small nudges ("a bit more this week"). A milkman who
rounds every nudge to the nearest pint never changes a booking for a nudge under half a pint (rounding stalls);
one who rolls a die and adds a pint with probability equal to the nudge (0.2 of a pint → a one-in-five chance)
keeps the bookings right on average (stochastic rounding); one who waits until nudges add up to a big one also
gets there (a larger step size). Where the world stops: a van does not integrate or fire, and nothing in it is a
gradient; the page leaves the van at section 3 for the circuit. Checked against every world in neuro-terms.md
(through row 31's newsroom, row 33's waiter, row 35's email log, row 36's ticket office, row 37's mudflat, row
38's spice scale) and the repository: "milkman", "milk round", "milk float" appear nowhere in src/learn; N7's
car over speed bumps is a vehicle but a suspension, not a round; N15's telephone lines are lines, not deliveries.
The word "float" is avoided (it would read as floating point).

## 3. Story, section by section, with bridges and the need for each idea

Opening (no heading): the question, the SNN lesson's network and its two promises; marks; "in brief" with the
simple rival named unsoftened (the coincidence table at 2 bits beats the chip network at any width; a
zero-skipping processor does the same synaptic work; off-chip training beats on-chip learning); D1 the van and
its walk-through.

**1. What the brain does that a laptop does not.** *Need:* "neuromorphic" claims three borrowings; name them
before measuring them. Biology first: the brain's 15–20 W (link Neural Cell Biology, which teaches the figure; not
re-quoted), memory stored where it is used (the synapse beside the cell that uses it), communication by sparse
all-or-none events, learning from what reaches each synapse (link Hebbian Learning). The laptop: one processor,
memory across a bus, a global clock, 32-bit words (Frenkel, Bol & Indiveri 2023's two "paradigm shifts" [source]).
Mead coined the word for subthreshold transistors emulating ion-channel dynamics [source: the review's account].
D2. Not a brain simulation: what the chip copies is an organising principle, not the biology (the catalogue's
misconception). *Bridge:* what does a chip built on these principles look like inside?

**2. Inside a neuromorphic core.** *Need:* every energy and precision question below is about a part of this
machine. The digital time-multiplexed core (ODIN as the drawn example, its numbers in captions [source]): an
event arrives as an address (address-event representation, AER), the scheduler reads the source's row of
weights from synapse memory (4-bit synapses, 32-bit words), for each target the neuron's state is read from
neuron memory, the weight added, the threshold compared, the state written back; a spike leaves as an address to
the router. D3 (the core), D4 (one event traced, stepped). Time multiplexing: one update circuit serves 256
neurons; the review's trade: fully parallel circuits pay in leakage, time-multiplexed ones in memory accesses
[source]. Time steps: neurons still leak once per step for every neuron (Loihi runs in time steps with a barrier
between cores [source: Blouw et al. list "core barrier sync"]); synaptic work happens only on events. D5.
Analog/mixed-signal: a capacitor is the membrane, a transistor's current the leak, everything in parallel, tiny
energy per event, and device-to-device spread (fabrication variation; the word "mismatch" is N5's) and
temperature that the designer must live with [source: review]. D6. *Bridge:* now the bills.

**3. Three bills: the energy of a chip.** ODIN's power model (eq. 2) as the first equation of the page; D7 its
stacked bars; derivation 5.1 gives the global energy per operation E_tot,SOP = E_SOP + (P_leak + P_idle f_clk)/r_SOP
and checks it against the two measured points (12.7 pJ at 75 MHz and 37.5 MSOP/s; 54 pJ at 1.3 MHz and 650
kSOP/s: 12.72 and 53.99 from the constants, `p7.out`). Lab A. "Incremental" against "global" energy per
operation, the two definitions in use [source: Frenkel 2019, Table I footnote]. The SNN lesson's network on an
ODIN-like core in real time vs accelerated: 2.73 µJ leakage per trial vs 13.5 nJ total accelerated (arithmetic,
`p7.out`, conditions stated: the network fits one core, ESOP covers its neuron reads, time-reference leak events
not separately costed). *Bridge:* static power is set by the chip; the synaptic bill depends on activity. When
does sparse activity reduce it?

**4. When sparse activity actually reduces work.** (The catalogue's question.) D9: one layer, one time step,
three ways: dense clocked (every weight read and multiplied), zero-skipping clocked (check every input, use only
weights of non-zero ones), event-driven (only the rows of inputs that spiked, plus state read and write per
target), and per-step neuron updates beside each. Per-operation table, labelled a model: 45 nm, 32-bit integer
add 0.1 pJ, multiply 3.1 pJ, SRAM access 10 pJ (8 kB) to 100 pJ (1 MB) [source: Lemaire et al. 2022, quoting
Horowitz]; 8-bit add 3.3× and multiply 15.5× cheaper than 32-bit fixed point [source: Sze et al. 2017, quoting
Horowitz]; memory a DRAM access about 200× a MAC [source: Sze et al. Fig. 22, Eyeriss]. Derivation 5.2: the
activity below which events win, r_in* ≈ (e_mac + e_rd)/(e_add + 3 e_rd) when memory dominates (≈ 0.44 with the
table; the per-step updates shift it). Lab B (activity and fan-out). The SNN lesson's network per trial under the
table: 760 / 589 nJ dense (32 / 8 bit), 32 nJ event synaptic, 79 nJ per-step updates (`p7.out`). **Rival named:**
zero-skipping costs the same synaptic work (+0.16 nJ of checks under the table). *Bridge:* the chip stores
weights in few bits to save that memory; what does that do to the answers?

**5. Fixed-point weights.** D10 the grid: B_w bits, 2^B_w − 1 levels, the weight step W_LSB = max|W|/(2^(B_w−1) − 1);
round to nearest vs toward zero; the error of one weight (uniform, r.m.s. W_LSB/√12, the same σ_q as Sampling,
Aliasing and Quantization: link, not re-derived). Lava's fixed-point Dense defaults to 8-bit weights with a shared
exponent [source: Lava docs]; Loihi rounds a weight it cannot hold toward zero at initialisation and rounds
plastic updates stochastically [source: Michaelis et al. 2022]. The experiment (section 6): row 30's ten networks
rounded at 8, 6, 5, 4, 3, 2 bits; weights-only vs the chip model. *Bridge:* the voltages are integers too.

**6. Integer state: the leak that freezes.** D11 the integer neuron datapath (24-bit state, 12-bit decay
fraction, threshold shifted by six bits [source: Lava's bit-accurate LIF docstring]). Derivation 5.3: with
rounding to nearest, a voltage of v units decays to itself whenever v < 1/(2(1 − e^(−dt/τ_m))) — for τ_m = 5 ms,
v = 1 and 2 never decay (`p6_*.out`); rounding toward zero instead drains at least one unit a step. D12 the three
traces. The control arm that keeps everything but the property (decay rounded toward zero at the weight's own
step) fails too (pilot 0.5625 / 0.5055 at 3 bits): the cause is state resolution in both directions, not the
rounding rule; six extra state bits repair both. *Bridge:* below 4 bits even good rounding loses points; can
training help?

**7. Training for the chip.** Fine-tuning with the rounding in the loop (straight-through: forward with rounded
weights, update a full-precision copy; link Backpropagation & Automatic Differentiation for the estimator and the
SNN lesson for its surrogate). The review's point that this needs a full-resolution copy the chip does not have
[source]. Results from the experiment; the simple rival at the same bits (the table). *Bridge:* the copy lives on
the laptop; a chip that must learn after deployment has no laptop.

**8. Learning on the chip.** D14 the on-chip loop: hidden layer frozen (8-bit), readout cells with a teacher
signal, update = presynaptic count × (target − output) (a local, error-modulated rule; link Biologically
Plausible Learning Rules for credit assignment deeper than one layer), the rounding unit writing back. Published
practice: on-chip rules on silicon are applied to one layer or the output of a frozen network [source: review];
Loihi few-shot learning pre-trains hidden layers off the chip and learns the output on it, 8-bit plastic weights
stochastically rounded [source: Stewart et al. 2020]; ODIN 85 % on-chip vs 91.9 % off-chip, 105 nJ per training
sample [source]. D15 deterministic vs stochastic rounding of one small update; derivation 5.4 (stall condition
|η_chip g| < W_LSB/2; stochastic rounding unbiased, variance ≤ W_LSB²/4). The experiment's on-chip arms; Lab D.
*Bridge:* every chip number so far is ours; what do published claims actually say?

**9. Reading an efficiency claim.** D8 the nested boundaries (one synaptic operation, the chip, the board with
its embedded processors and I/O, the workstation). Blouw et al.'s keyword spotter (Table 1, checked on the page
image): dynamic energy per inference = (running − idle)/rate, batch 1, accuracy 93.8 % spiking vs 92.7 %
TensorFlow on 192 test utterances (one item's difference, as they say) [source]. Derivation 5.5 and D16: the
CPU/Loihi ratio is 23.1 dynamic, 42.3 total while running, 313 total at the real-time rate of 100 inferences per
second (arithmetic, `p7.out`); Movidius/Loihi 5.3, 5.8, 6.3. Their own caveats: software stacks differ, I/O not
separable, visual power readings for two devices, the Loihi idle measured from boot [source]. ODIN's Table I:
energies per synaptic operation "do not follow a standardized measurement process" — 77 fJ (incremental, analog)
to 26.6 nJ (global, SpiNNaker), Loihi 23.6 pJ a pre-silicon lower bound, TrueNorth 26 pJ at 20 Hz with 128 active
synapses [source, checked on the page image]. Two analyses with opposite-sounding conclusions and their
conditions: Lemaire et al. — SNNs 6.25–8.02× lower than 32-bit networks under their analytical 45 nm model with
memory counted [source]; the review — bottom-up designs "can struggle to achieve the efficiency of dedicated
machine-learning accelerators at iso-accuracy" [source]. Both can be true: the baseline differs. The checklist.

**10. What the engineer does differently** (table: ways to answer — measure the deployed system, the three
bills by hand, operation counts only, zero-skipping processor, the table on a microcontroller, SNN on a chip,
off-chip training, on-chip learning; what each needs, where enough, where it misleads). **11. Where the
description stops** (no chip run; ODIN's constants used for a network it never ran; per-operation table at 45 nm
from one source chain; one task; readout-only on-chip learning; no device spread simulated in the body; dt fixed
at the trained 1 ms — the SNN lesson found its network did not carry to 0.5 ms; no latency measured). **12. The
answer.** Run it yourself; what the plan said and what was run; practice; further learning; references;
readiness.

First-pass route: opening, 1–4, 5 (to the first result), 8 (results), 9, 10, 12. Deeper: 5.1–5.5 derivations, 6
in full, 7.

## 4. Overlaps

| Idea | Taught there | Reminded here | New here |
|---|---|---|---|
| LIF, synaptic current, the trained network, surrogate gradient | SNNs (row 30) | one paragraph + link; network reused bit for bit | running it in fixed point |
| operation counts, clocked vs event drawing, 14× add/MAC, 6.4 % | SNNs §11 | one sentence, linked | per-step updates, static power, memory reads, zero-skipping rival, boundaries |
| "an energy claim" practice (what to know before ops → energy) | SNNs practice 5 | not repeated | worked with real tables; practice uses invented devices |
| brain power 15–20 W, energy shares of signalling | Neural Cell Biology (N4); Neurons, Synapses (N3) | link only | — |
| P = VI, J = W·s, capacitor charge | Physical Units (N6) | used | energy per operation as power ÷ rate |
| bits, step, σ_q = step/√12 | Sampling, Aliasing and Quantization (N8) | link; same σ_q | weights and state on a grid; rounding modes |
| straight-through estimator | Backpropagation & AD | link | used for rounding-aware fine-tuning |
| stochastic rounding, master copy | Conditioning, Stability & Numerical Analysis (one sentence) | link | derivation of unbiasedness; stall condition; measured on a chip-like learner |
| local / three-factor rules | Hebbian Learning (row 29); Biologically Plausible Learning Rules (row 31, which links here for on-chip learning) | links | rule under few-bit weights |
| logistic regression (table, readout) | Linear & Logistic Regression | link | — |
| streaming neural workloads, encoding and I/O costs | Neuromorphic Neural Interfaces (planned) | forward link | — |
| ADC bits, front-end power | Biopotential Amplifiers (row 38, planned) | link; "bits" there are a converter's | — |
| large-scale brain simulation hardware | Whole-Brain Emulation (row 35) links here | SpiNNaker's 26.6 nJ global cost named | — |

## 5. Derivations, with conditions

**5.1 Global energy per synaptic operation.** From P = P_leak + P_idle f_clk + E_SOP r_SOP (measured model, 0.55 V,
24 °C, r_SOP ≤ f_clk/2 because one operation takes two clock cycles [source]), dividing by r_SOP:
E_tot,SOP = E_SOP + (P_leak + P_idle f_clk)/r_SOP. It approaches E_SOP only when the static terms are shared over
many operations per second. Check: 27.3 + 1.78·75 + 8.43·37.5 = 476.9 µW (paper: 477) → 12.72 pJ; 35.09 µW →
53.99 pJ (paper: 54) (`p7.out`). Leakage rises with temperature, so the model holds at its measured conditions.

**5.2 The activity below which events win.** One layer, k_fan targets per input, N_in inputs, one step, inputs
spiking with probability r_in. Dense: N_in k_fan (e_mac + e_rd). Event: r_in N_in k_fan (e_add + 3 e_rd) (weight
read, state read and write). Per-step neuron updates N(e_mul + 2 e_rd) are paid by both (a clocked processor also
holds and decays state). Event < dense iff r_in < (e_mac + e_rd)/(e_add + 3 e_rd). Table values: (3.2 + 10)/(0.1 + 30)
= 0.44. Conditions: one memory access per weight and per state read/write (an upper bound; packing several weights
in a word lowers it), routing cost per event omitted (Lab B adds it as a fixed per-event term), same memory size
for both. Zero-skipping adds N_in e_add of checks to the event figure and nothing else.

**5.3 The frozen leak.** State v (integer units), decay factor D = e^(−dt/τ) held as a 12-bit fraction; rounding to
nearest returns v whenever v(1 − D) < 1/2, i.e. v < 1/(2(1 − D)). τ_m = 5 ms, dt = 1 ms: D = 3354/4096 = 0.8188,
v < 2.76, so 1 and 2 never decay (`p6_*.out`). For large τ, 1/(2(1 − D)) ≈ τ/(2 dt): slower leaks freeze more
units. Rounding toward zero instead removes at least one unit a step from any v ≥ 1. Extra state bits B_V shrink
the unit by 2^B_V, moving the frozen band below anything that matters. (A practice applies it to τ_out = 20 ms.)

**5.4 Rounding an update.** Weight w on the grid, update Δ = η_chip g. Nearest: w changes only if |Δ| ≥ W_LSB/2.
Stochastic: R(w + Δ) = w + W_LSB⌊Δ/W_LSB⌋ + W_LSB·[U < frac(Δ/W_LSB)], U uniform: E[R] = w + Δ (unbiased), variance
p(1 − p) W_LSB² ≤ W_LSB²/4 with p the fractional part. Conditions: before clipping at the grid's ends; the
random number of enough resolution (Müller & Indiveri's "coarse p" variant shows what fewer bits do [source]).

**5.5 Three boundaries.** Dynamic energy per inference = (P_run − P_idle)/rate (Blouw et al.'s definition);
total while running = P_run/rate; total at a deployment rate f_inf below the device's maximum =
P_idle/f_inf + (P_run − P_idle)/rate. The ratio between two devices depends on which is used; at a slow deployment
rate the idle power of the device with the larger idle dominates.

## 6. Experiment plan, fixed before the finals

**Networks.** The SNN lesson's ten final worlds 3001–3010 (train 6000 trials seed w, test 2000 seed w + 500), its
frozen settings (τ_syn 1 ms, τ_m 5 ms, lr .03, k_ψ 1, 3000 steps, batch 128), retrained with its own unchanged
`snnlib.py` (byte-equality test). Reproduction is itself a line (pilot: world 3001 0.9160, identical to row 30's
saved value). The non-spiking twin likewise (its frozen settings). Settings worlds of this row: 3491 and 3492
(train seed w, validation 1000 trials seed w + 50); nothing is chosen on 3001–3010.

**Chip model** (`chiplib.py`, written in pilots, unit-tested in stage 2 against `snnlib.Stack.forward`: with no
rounding it must give identical scores): weights symmetric, 2^B_w − 1 levels, one scale per layer (max |weight|
unless clipped); state J = c·I_syn and V integers in units of W_LSB/2^B_V; decays 12-bit fractions; products
rounded to nearest (halves away from zero) unless an arm says otherwise; threshold θ/W_LSB·2^B_V; update order as
snnlib. Memory: chunks of 500 trials (a 6000-trial call used about 300 MB in the pilot; stage 2 measures it).

**Precision arms** (all on the same 2000 test trials of each world, B_w ∈ {8, 6, 5, 4, 3, 2}):
- P0 float (the reproduced network).
- P1 weights rounded to nearest, floating-point state ("weights only").
- P2 chip, state at the weight's step (B_V = 0).
- P3 chip, B_V = 6 [choice, from Loihi's six-bit threshold shift] — the reference chip arm.
- P4 chip, B_V = 6, rounding toward zero (Loihi's initialisation convention).
- P5 chip, B_V = 6, scale clipped at a fraction of the max, fraction ∈ {1, .8, .6, .45, .35} chosen per B_w on
  the settings worlds' validation trials (mean over the two worlds; ties → the larger fraction). Edge rule: if .35
  wins anywhere, add .25 and .18 for every B_w before the finals.
- P6 chip, B_V = 6, fine-tuned with rounding in the loop at B_w ∈ {4, 3, 2}: steps ∈ {300, 600, 1200} × lr ∈
  {.001, .003, .01}, chosen per B_w on the settings worlds; the 1200-step corner widened to 2400 if it wins.
  Its untuned start is P3 at the same B_w (common start).
- P7 mechanism control: B_V = 0 with the decay rounded toward zero, at B_w ∈ {4, 3}.
- R1 the twin, weights rounded to nearest, floating-point state (is fragility a spiking property?).
- R2 the coincidence table (row 30's chosen Δt_c 3 ms, C 10⁻⁴, refit per world exactly as row 30's `rivals.py`,
  copied byte for byte), standardisation folded into the weights, weights and bias rounded to B_w bits.

**On-chip learning arms** (readout learned from zero on the hidden spike counts of the P3 network at 8 bits; one
pass over the 6000 training trials, one trial at a time, order from seed w + 7; weights on a grid over
[−WMAX, WMAX], WMAX ∈ {0.5, 1, 2} chosen on the settings worlds; B_w ∈ {8, 6, 4, 3}; stochastic arms repeated over
5 seeds per world and averaged):
- O0 off-chip: logistic regression in floating point on the same counts, C ∈ {.01, .1, 1, 10} (settings worlds),
  weights rounded to B_w and downloaded — no on-chip learning.
- O1 on-chip, no rounding (the local rule's limit with high-precision weights).
- O2 on-chip, nearest, η_chip ∈ {.001, .003, .01, .03, .1, .3, 1, 3} chosen per B_w.
- O3 on-chip, stochastic, same list, chosen per B_w.
- O4 on-chip, nearest at O3's chosen η_chip (the same-setting difference).
Edge rule: any arm's best at a list end → widen the list for every arm by one factor of 3 and re-run the settings
search (in the pilot, stochastic at 3 bits sat at .3, the end of the pilot list; the list above is already wider).

**Lines** (mean over the 10 worlds with 95 % t interval; paired differences by world; "settled" only if the interval
excludes 0; every world printed):
- L0 reproduction: P0 equals row 30's saved final accuracy in every world, to four decimals.
- L1 P3 at 8 bits − P0 within ±.01 in every world. Pilot (B_V 0, nearest): −.0035 (3001), −.003 (3491).
- L2 at 3 bits P3 − P2 > 0, settled. Pilot +.30, +.17.
- L3 at 5 bits P3 − P4 > 0, settled (and printed at 4). Pilot (toward zero run with B_V 0 only): +.04, +.075.
- L4 at 4 bits, the interval of P1(SNN) − R1(twin) lies inside [−.03, +.03] ("spiking is neither more nor less
  fragile to weight rounding here"). Pilot +.011, −.027.
- L5 at 3 bits R2 − max(P3, P5, P6) > 0, settled (the table at 3 bits beats the best chip arm). Pilot +.056, +.04.
- L6 at 3 bits P6 − P3 > 0, settled. Pilot +.044 (one world).
- L7 at 3 bits P7 ≤ P3 − .10 in at least 9 of 10 worlds (rounding the decay toward zero does not repair coarse
  state). Pilot −.275, −.395.
- L8 at 8 bits O4 ≤ O3 − .20, settled (at stochastic's step, nearest stalls). Pilot −.42, −.41.
- L9 at 8 bits the interval of O2 − O3 lies inside [−.02, +.02] (with its own step, nearest catches up). Pilot −.007, −.003.
- L10 at 4 bits O3 − O2 ≤ 0 or not settled (stochastic rounding does not win with tuned steps). Pilot −.02, −.021.
- L11 O1 − O0(8 bits) ≥ −.01 (the local one-trial rule loses at most a point on this readout). Pilot −.0015, −.004.
- Printed without a line: all arm × width cells; hidden spikes per cell per arm; the chosen settings and every
  score along every list; the share of each on-chip arm's η list within .02 of its best (robustness);
  O0 at every width; the time step is not varied (the SNN lesson's L8 failed at 0.5 ms; the chip runs at 1 ms).
**Otherwise.** L1 fails → "8 bits cost x" in opening and answer; L4 fails → the page says which network was more
fragile, by how much; L5 fails → "the chip network matched/beat the table at 3 bits"; L9 or L10 fail → the page
says stochastic rounding won with tuned steps. No seed or setting changes after a final result.

**What could come out otherwise:** the 4-vs-3-bit order varies by network (world 3491: 4 bits 0.864, 3 bits
0.9005 with B_V 6), so means at 3–4 bits may have wide intervals — that is why every world is printed and the lines
sit at 3 and 5 bits; the clipped scale may win at most widths (then P5 becomes the reference arm on the page and
the reason is stated as chosen after the settings search).

**Energy numbers** (sections 3, 4, 9) are exact arithmetic on published constants and the mean hidden-spike count
of the ten final networks (row 30: 0.6208 per cell per trial; this row recomputes it from its own reproduction):
`energy.py` prints every value; no randomness, no line needed, each value tested in check_claims.py.

**Budget.** Pilots so far ≈ 4.3 processor minutes (`budget.log` in the scratchpad: 256 s). Measured: SNN and twin
on one world ≈ 90 s (`p1_*.out`); row 30's stacked ten-world SNN run 373 s. Finals ≈ 7 min (SNN ×10) + 7 (twin ×10)
+ 3 (chip arms) + 5 (fine-tuning) + 1 (table) + 3 (on-chip, 5 seeds); settings ≈ 2 (train 3492) + 9 (fine-tuning
grid) + 2 (on-chip grid) + 1 (clip). Total ≈ 40 processor minutes. **Proposed limit 45, ask at 36.** Cut written
now: (a) fine-tuning grid lr ∈ {.003, .01} only; (b) stochastic arms 3 seeds instead of 5; (c) twin finals on 5
worlds with L4 on those 5 (said on the page). NumPy only, under 400 MB per job (small.sh), timeout 590 s per call.

## 7. Pilot numbers (all [ours], development values, worlds 3001 and 3491, one run each)

| quantity | world 3001 | world 3491 | file |
|---|---|---|---|
| float SNN (reproduction of row 30) | .9160 (row 30: .9160) | .9085 | p1_*.out |
| float twin | .9175 | .9115 | p1_*.out |
| chip B_V 0, 8 / 6 / 5 / 4 / 3 / 2 bits, nearest | .9125 / .909 / .9075 / .880 / .533 / .4945 | .9055 / .911 / .9045 / .8505 / .7275 / .508 | p2 |
| chip B_V 6, 6 / 5 / 4 / 3 bits | .907 / .909 / .9025 / .8375 | .904 / .9115 / .864 / .9005 | p3 |
| chip B_V 0, toward zero, 5 / 4 bits | .8695 / .784 | .8365 / .7985 | p2 |
| weights only SNN vs twin, 4 bits | .9035 vs .8925 | .8645 vs .891 | p2 |
| clipped scale, 4 / 3 bits | .888 / .869 | .894 / .9005 | p3 |
| fine-tuned (600 steps, lr .003), 4 / 3 / 2 bits | .8965 / .881 / .4945 | — | p4 |
| table float / 4 / 3 / 2 bits | .943 / .9385 / .937 / .937 | .945 / .94 / .9415 / .9415 | p3 |
| B_V 0, decay toward zero, 4 / 3 bits | .7145 / .5625 | .638 / .5055 | p6 |
| hidden spikes per cell: float / 3-bit B_V 0 nearest / toward zero | .574 / 1.45 / .171 | .822 / .643 / .065 | p6 |
| off-chip logistic on counts (best C) | .9195 | .921 | p5 |
| on-chip float, best η / at .001 | .918 | .917 | p5 |
| on-chip 8 bits nearest / stochastic at η .001 | .494 / .916 | .508 / .915 | p5 |
| on-chip best η: 8 bits nearest / stochastic | .909 / .916 | .912 / .915 | p5 |
| on-chip best η: 4 bits nearest / stochastic | .895 / .875 | .902 / .881 | p5 |
| on-chip best η: 3 bits nearest / stochastic | .839 / .866 (both at η .3, list end) | .812 / .872 (stochastic at list end) | p5 |
Energy arithmetic: `p7.out` (ODIN operating points, KWS boundaries, the network's three bills).

## 8. Drawings (the thing itself first, labelled, before its plots)

Module style: charcoal and amber, steel blue for the second class or the conventional machine, lavender for the
hand-made rival, no green. Throughout: amber = events/spikes, steel = clocked/dense, grey = static power.
- **D1 the van**: a street of houses, notes in bottles at three, the full round drawn as a dashed loop past all,
  the order book in the cab, cool boxes, the battery with the fridge unit; three captions mapping to bills.
- **D2 two machines**: left, processor ↔ bus ↔ memory with a clock; right, neurons each with their synapse memory
  beside them, events on axons, no global bus; labels "where weights live", "what moves". (Section 1.)
- **D3 a digital neuromorphic core (ODIN-like)**: AER input → scheduler → synapse SRAM (rows = sources, 4-bit
  synapses, 32-bit words) → neuron update logic → neuron SRAM (state) → threshold → AER output → router; numbers in
  the caption [source]. (Section 2.)
- **D4 one event traced** (stepped figure, four panels): address in; row read; for each target read-add-compare-
  write; spike out. Counters of memory accesses per panel.
- **D5 one time step**: synaptic work only on arriving events; every neuron's leak update; barrier between cores;
  time axis.
- **D6 analog vs digital neuron**: capacitor + transistor leak + comparator vs register + multiplier + adder;
  a spread of thresholds across 8 copies (schematic, [ours], no numbers).
- **D7 ODIN's power, stacked** (computed): leak, idle, synaptic at the two measured points and two more.
- **D8 nested measurement boundaries**: synaptic operation ⊂ chip ⊂ board (embedded x86, I/O) ⊂ workstation;
  which published number sits on which box. (Section 9.)
- **D9 one layer, one step, three ways**: a 16-input vector with 2 spikes, a 16 × 32 weight grid; dense touches all
  cells, zero-skipping checks all inputs and touches two rows, event-driven touches two rows; state memory beside.
- **D10 the weight grid**: number line with 2^B_w − 1 levels for B_w = 3; nearest vs toward zero arrows; one
  weight's error.
- **D11 the integer neuron datapath** with bit widths (12-bit decay, 24-bit state, threshold shifted 6 bits).
- **D12 the frozen leak** (computed): V in units from 6 down: float, nearest (stops at 2), toward zero (falls to 0).
- **D13 the precision experiment layout**: ten networks → arms → chip model → test; rivals beside.
- **D14 the on-chip learning loop**: frozen hidden layer, readout, teacher, local update, rounding unit (nearest /
  stochastic with a random-number source), write-back; the off-chip path (host trains, downloads) dashed.
- **D15 rounding a small update**: grid, a Δ of 0.2 steps, nearest arrow back to start, stochastic split 0.8 / 0.2.
- **D16 three boundaries, one measurement** (computed): CPU/Loihi and Movidius/Loihi ratios under the three.
Plots after their drawings: accuracy against bits per arm (dots per world, same scale, float line); hidden spikes
per cell per arm; on-chip accuracy against η_chip per arm (median over worlds, every world as dots).

## 9. Labs (play at once; controls directly under the drawing they change)

- **Lab A, one chip's three bills** (live, exact): ODIN's measured model. Controls: synaptic-operation rate
  (log, 10³–3.75 × 10⁷ /s) and clock (1.3–75 MHz); rates above f_clk/2 shown as impossible (greyed, readout says
  why). Shows stacked power and global energy per operation; the two measured points marked. Question: why does the
  same chip cost 13 or 250 pJ per operation?
- **Lab B, when sparse activity reduces work** (the catalogue's lab; live, exact): fixed per-operation table
  (shown), controls input activity r_in (0–1) and fan-out k_fan (1–256); bars for dense clocked, zero-skipping,
  event-driven, each with the per-step update part; the crossover marked; the SNN lesson's network as a marker.
- **Lab C, rounding the trained network** (recorded from the finals): B_w slider, arm selector (weights only / chip
  B_V 0 / chip B_V 6 / toward zero / fine-tuned / table); dots per world; one hidden cell's voltage on one test trial
  float vs chip (recorded).
- **Lab D, learning on the chip** (recorded from the finals): B_w, rounding (nearest / stochastic), η_chip from the
  list; accuracy per world and the running accuracy during the stream for world 3001.
Leak check for practice in every reachable state (stage 2). Lab A's constants are ODIN's; practice 1 uses an
invented chip, so no lab state holds its answer.

## 10. Practice (answers not in the body; checked against page, outputs and lab states in stage 2)

1. *A chip's break-even rate.* An invented chip: leakage 100 µW, clock power 2 µW/MHz at 20 MHz, 20 pJ per
   operation. At what operation rate is the global energy twice the incremental? What does that mean for a sensor
   that sees ten events a second?
2. *Your own cost table.* With memory at 2 pJ per access, multiply 1 pJ, add 0.05 pJ: derive the crossover activity
   and say whether the SNN lesson's network (r_in = 0.02) is on the event side. (Lab B's table is fixed: no leak.)
3. *The readout's frozen leak.* τ_out = 20 ms, dt = 1 ms, 12-bit decay: which voltages never decay under rounding
   to nearest? How many extra state bits bring the frozen band below 1 % of a 20 mV threshold held in 8-bit units?
4. *Device spread.* Multiply each weight of the 8-bit chip network by (1 + σε), ε standard normal fixed per chip,
   σ ∈ {.05, .1, .2, .4}, 5 chips per world; which σ costs two points? (Solution run once in stage 2.)
5. *The noise of stochastic rounding.* Show the variance bound; after 100 updates of 0.1 W_LSB each, give the mean
   and SD of the weight's change.
6. *Three boundaries, two devices.* Invented table (idle, running, rate) for two devices; compute the three ratios
   and say which a battery sensor running 5 inferences a second should use.
7. *Two architectures for one workload* (the catalogue's practice): the coincidence table on a microcontroller
   (invented per-operation costs) vs the SNN on an ODIN-like core, 10 trials a second; state the accuracy target,
   the system boundary and which costs need a hardware measurement. Open answer with criteria; example solution.

## 11. Symbols and words (neuro-terms.md read through rows 31, 33, 35–38; proposed there as row 34)

Taken over: V, θ, τ_m, τ_syn, I_syn, dt, W_in, W_out, S_i[t], V_out, τ_out (row 30); the non-spiking twin, the
coincidence table, Δt_c, synaptic events (row 30); B and V_LSB family, σ_q (N8; B_w is N8's B for a weight);
P power and J = W·s (N6); η_syn stays row 29's; [source]/[choice]/[ours]. Gave way: η and "mismatch" are N5's,
so the on-chip step is **η_chip** and fabrication variation is **device spread**; ν is N19's and ρ N5's, so the
activity is **r_in**; k is N1's, so fan-out is **k_fan**; E is the reversal family, so energies keep subscripts
(E_SOP, E_tot,SOP, e_add, e_mul, e_mac, e_rd per operation, lower-case e for table entries).
| symbol / word | meaning |
|---|---|
| **P_leak** (µW), **P_idle** (µW/MHz), **f_clk** (MHz) | static leakage; clock power per MHz; clock frequency (ODIN's names) |
| **E_SOP**, **E_tot,SOP** (pJ), **r_SOP** (/s) | incremental and global energy per synaptic operation; operation rate |
| **SOP** | synaptic operation: one weight added into one target (= row 30's synaptic event) |
| **e_add, e_mul, e_mac, e_rd** (pJ) | per-operation table entries (a model, 45 nm) |
| **r_in**, **k_fan** | share of inputs spiking per step; targets per input |
| **B_w**, **W_LSB** | weight bits; weight step max|W|/(2^(B_w−1) − 1) |
| **B_V** | state bits below the weight step |
| **rounding to nearest / toward zero / stochastic** | as derivation 5.4 |
| **the chip model** | the network in integer arithmetic (section 6) |
| **weights only** | weights rounded, state in floating point |
| **rounding-aware fine-tuning** | straight-through fine-tuning from the float network |
| **η_chip**, **WMAX** | on-chip step size; grid half-range of on-chip weights (code name; page writes "the largest weight") |
| **the three bills** | static, per-step updates, per-event |
| **zero-skipping processor** | rival: clocked, checks inputs, uses only non-zero ones |
| **off-chip training** | rival: learn in floating point on a computer, download rounded weights |
| **dynamic / total while running / total at the deployment rate** | the three boundaries (5.5) |

## 12. Prerequisites and links

Prerequisites (exact catalogue titles, as listed): Spiking Neural Networks (SNNs); Physical Units and Circuit
Foundations for Neural Engineering. **Catalogue edits to consider (coordinator):** add Sampling, Aliasing and
Quantization in Neural Recordings (bits, step, σ_q are used) and Linear & Logistic Regression (the table and the
on-chip readout rule). Links in: SNNs (already names this lesson), Biologically Plausible Learning Rules (row 31
design links here), Whole-Brain Emulation (row 35 design links here). Links out: Neural Cell Biology; Neurons,
Synapses & Neural Signaling; Hebbian Learning & Synaptic Plasticity; Backpropagation & Automatic Differentiation;
Conditioning, Stability & Numerical Analysis; Brian2, Nengo & Neural Simulation Workflows (Lava as another
framework); Biologically Plausible Learning Rules (planned until published); Neuromorphic Neural Interfaces
(planned); Embedded Processing, FPGA Pipelines and Real-Time Neural Firmware (planned); Wireless Neural Telemetry,
Power Budgets and Thermal Constraints (planned); Biopotential Amplifiers (planned). No position wording.

## 13. Claim ledger (how each source was read, 27 Dec 2026)

| claim | source | how read |
|---|---|---|
| ODIN: 28 nm FDSOI, 256 neurons, 64k synapses, (3+1)-bit synapses with SDSP; P = P_leak + P_idle f_clk + E_SOP r_SOP; 27.3 µW, 1.78 µW/MHz, 8.43 pJ, >12.7 pJ at 0.55 V; 477 µW at 75 MHz; 54 pJ at 1.3 MHz/650 kSOP/s (78 % leakage); incremental vs global definitions; 9 chips at 24 °C; leakage rises with temperature; on-chip SDSP 85 % vs off-chip SGD 91.9 % (Keras 92.5 %), 6k samples once, 16×16 MNIST, 10 output neurons; 105 nJ/sample learning (95 nJ teacher); 15 nJ/inference rank order; Table I (77 fJ ROLLS … 26.6 nJ SpiNNaker; Loihi >23.6 pJ pre-silicon lower bound; TrueNorth 26 pJ at 20 Hz, 128 active synapses), "do not follow a standardized measurement process" | Frenkel, Lefebvre, Legat & Bol 2019, IEEE TBioCAS, arXiv 1804.07858 (accepted version) | full PDF (arxiv.org), text extracted; Fig. 8b and Table I checked on page images (pp. 7, 11, zoomed) |
| two paradigm shifts (co-location; event-driven, time represents itself); Mead coined the term (subthreshold MOS); honey bee ~1M neurons, 10 µW; time multiplexing: area 1–3 orders, penalty in memory accesses vs leakage for parallel; analog noise, mismatch, PVT; on-chip STDP/SDSP only single-layer or output layer; quantised learning needs full-resolution copy; "can struggle to achieve the efficiency of dedicated machine-learning accelerators at iso-accuracy"; Table IV energies per SOP with conditions; rate coding unlikely to give a power advantage | Frenkel, Bol & Indiveri 2023, Proc. IEEE, arXiv 2106.01288 v2 | full PDF, text extracted, sections I, II, III-B/C, IV-A, V read; tables quoted only through the ODIN table (checked) |
| keyword spotter: Table 1 idle/running/dynamic W, inf/s, J/inf for GPU, CPU, Jetson, Movidius, Loihi; definition of dynamic energy; batch 1; 92.7 % vs 93.8 % (one item); 15-minute logs every 200 ms; caveats (software stacks, I/O, visual readings, idle from boot, 70 mW); 100 inf/s needed in real time | Blouw, Choo, Hunsberger & Eliasmith 2019, arXiv 1812.01739 v2 | full PDF; Table 1 checked on the page image (p. 2) |
| randomized vs normal rounding for low-resolution weights; online stochastic rounding; coarse p | Müller & Indiveri 2015, arXiv 1504.05767 | full PDF, sections 1–3 |
| per-operation energies at 45 nm (32-bit int add 0.1 pJ, mult 3.1 pJ; SRAM 8 kB 10 pJ, 32 kB 20 pJ, 1 MB 100 pJ) used from Horowitz; memory dominates their estimate; SNNs 6.25–8.02× lower than FNNs (their model) | Lemaire et al. 2022, arXiv 2210.13107 | full PDF; prose numbers (not a table) |
| 8-bit fixed add 3.3× less than 32-bit fixed (30× than fp32); 8-bit mult 15.5× less than 32-bit fixed (18.5× than fp32); memory scales linearly with bits; DRAM ~200× a MAC (Fig. 22, from Eyeriss) | Sze, Chen, Yang & Emer 2017, arXiv 1703.09039 | full PDF; prose and Fig. 22 labels |
| Loihi weight mantissa/exponent, precision 2^(8−(nwb−σ)), initial weights rounded toward zero by shifts, plastic updates stochastically rounded, traces stochastically rounded | Michaelis et al. 2022 (Brian2Loihi), arXiv 2109.12308 (Frontiers in Neuroinformatics) | full PDF, section 3 |
| Loihi few-shot: hidden layers pre-trained off-chip, output layer learned on-chip; weights stochastically rounded to programmed precision, 8-bit plastic weights; learning rules cannot depend on a per-neuron extrinsic factor scalably | Stewart, Orchard, Shrestha & Neftci 2020, arXiv 1910.04972 | full PDF, sections I–III |
| Lava LIF bit-accurate model: du, dv unsigned 12-bit; vth 17-bit; threshold left-shifted 6 bits to align with higher-precision state; u, v 24-bit | lava-nc.org, lava.proc.lif | documentation page read; not installed |
| Lava Dense: default 8-bit weights, shared exponent, sign mode; bit-accurate model "mimics Loihi behavior bit-by-bit" | lava-nc.org, lava.proc.dense | documentation page read |
| Yan, Bai & Wong: comparisons that neglect memory overstate SNNs; matched bit precision; savings only under conditions such as low spike rate | arXiv 2409.08290 (abstract page, v3) | abstract only (paraphrase; the SNN lesson quotes its 6.4 %) |
| row 30 numbers (network, finals, 0.6208 hidden spikes, coincidence table .936) | spiking-neural-networks-snns record and public/learn-code/snn | repository files |
To read in stage 2 before quoting: Davies et al. 2018 (Loihi) only if an open copy is served by its publisher or
an author page; otherwise Loihi is quoted only through the sources above. Indiveri et al. 2011 (Frontiers,
neuromorphic silicon neurons) for D6's analog circuit, if served.

**Source log (refusals are recorded here only and named nowhere else):** one document behind a bot check on an
open-archive server (27 Dec 2026) — not read, not named on the page, in captions, Further learning or the claims.

## 14. Open questions for the design review

1. Scope: three experiments (energy arithmetic, precision with ten networks, on-chip learning) — is the on-chip
   section worth its place, or should it be cut to published evidence plus derivation 5.4? It is the only place the
   brief's "on-chip learning" is measured.
2. Reusing row 30's final worlds and networks (reproduced bit for bit) instead of fresh worlds 3401–3410: chosen for
   continuity (the float accuracies on this page are the SNN lesson's own); the settings worlds are new. Acceptable?
3. ODIN's constants applied to a network ODIN never ran (section 3): acceptable as stated arithmetic?
4. The per-operation table (45 nm, one source chain) is a model; Lab B keeps it fixed. Should the learner be able to
   change it (then practice 2 must change)?
5. Catalogue edits: Sampling, Aliasing and Quantization; Linear & Logistic Regression.
6. Budget 45 processor minutes, ask at 36.

DESIGN READY (stage 1)

## Response to design review (round 39, 27 Dec 2026; written before the finals)

1. **By construction.** The opening, section 4 and the answer now say: "under this model, by its equal-traffic
   assumption (both make the same memory accesses per event and target; zero-skipping adds one check per input),
   event-driven and zero-skipping cost the same" and that the 0.44 crossover rests on the stated access count.
   Both are called properties of the model, not hardware findings. Lab B's per-event routing control shows what
   breaks the tie.
2. **Boundaries.** Every efficiency figure carries its boundary in its own sentence: the 23.1×, 42.3× and 313×
   are one Blouw et al. measurement under three boundaries (dynamic; total while running; total at 100
   inferences per second charging each device's whole idle power, no sleep or power gating; the CPU idle is a
   workstation's 17.01 W; Loihi's idle measured from boot, their caveat). "The spikes are 0.3 % of the bill" is
   written with: an ODIN-like core alone, real time, one 100 ms trial, leakage and clock at 1.3 MHz, no I/O or host.
3. **ODIN's (3+1)-bit synapses.** The energy figure is attached to the 3-bit chip arm and its accuracy (the
   network as it would fit ODIN's synapse width), and the page states that E_SOP is taken per operation as
   measured on ODIN's 3-bit synapses; conditions 0.55 V, 24 °C, the core only, time-reference leak events not
   costed, stand wherever the figure appears.
4. **No cross-chip ranking.** ODIN's Table I values appear only each with its definition (incremental/global,
   measured/pre-silicon, rate), in a list, never on one axis or in a ratio. Answer points 1 and 2 say that ODIN's
   measured 28 nm figure and the 45 nm model's are different technologies and boundaries; their ratio is never
   formed.
5. **L5′ added:** at every B_w ∈ {8, 6, 5, 4, 3, 2}, R2(B_w) − max(P3, P5, P6 where run) > 0, settled; R2 at 2 bits
   is also printed against every chip width. Opening, answer, closing table and Readiness name exactly the widths
   where it is settled. The page says once that the table had less freedom (no clip search, no fine-tuning).
6. **Symbols.** J → **I_reg** (the current register); c written in words ("the factor τ_m(1 − e^(−dt/τ_m))");
   bare D → **D_dec** (the decay fraction). Code variable names unchanged.
7. **Refused source.** The bot-checked document is neither Davies et al. 2018 nor Indiveri et al. 2011 (it was a
   hardware-aware SNN/ANN comparison on an open archive). Neither of the two was read in the end: Loihi is quoted
   only through the sources already read, and D6 rests on the review's description; both are dropped from §13's
   "to read" list.
8. **Mechanism wording.** "The cause is state resolution in both directions" is kept only if L2 and L7 both pass,
   and marked "tested by the control arm"; otherwise the page says "untested".
Catalogue (coordinator, done): Linear & Logistic Regression added; Sampling, Aliasing and Quantization stays a link.
Pilots: already in `pilots/` here (the scratchpad copy remains for stage 2's timing only).

## Finals (27 Dec 2026, after the design review)

All twelve lines passed (`public/learn-code/neuromorph/judge.stdout.txt`). L0: the SNN, the twin and the
table reproduce row 30 in every world. L1 8 bits chip − float +0.0005 (−0.0010 to +0.0021), every world
within 0.01. L2 3 bits B_V 6 − B_V 0 +0.205, settled (4 bits +0.027, settled). L3 5 bits nearest −
toward zero +0.075, settled. L4 4 bits SNN − twin −0.004 (−0.025 to +0.017) on worlds 3001–3005. L5 and
L5′: table − best chip arm settled > 0 at every width 2–8 (+0.024 at 8 bits to +0.143 at 2 bits); the
table at 2 bits also beats the best chip arm at 8 bits. L6 3 bits fine-tuned − untuned +0.019, settled.
L7 the coarse-state control (decay toward zero) 0.10 or more below the six-bit chip in 9 of 10 worlds;
so "the cause is state resolution, tested by the control arm" is printed. L8 −0.381. L9 −0.0003
(−0.006 to +0.006). L10 +0.006 (−0.028 to +0.039), not settled. L11 passed by its mean rule (−0.0078)
but the interval (−0.011 to −0.005) is settled negative: the page says on-chip learning loses about
0.8 points to off-chip training.

Changes from the design forced by the finals: the clipped scale rescues 2 bits to 0.793, so "2 bits
fails in every arm" is not printed; stochastic rounding is not better than nearest with tuned steps
at any width (no difference settled); the float on-chip step size (0.0003) and the off-chip C (0.01)
sit at list ends and carry "as searched"; the 3-bit fine-tuning rate (0.001) sits at a list end and
is called possibly undersold.

Budget: limit 45, ask at 36. Pilots 256 s, settings 661 s, finals 917 s, timing and choose about
11 s (each job's processor time, re-added after every job); one stopped final training run (a `timeout` placed outside `small.sh`
counted queue time) whose processor time is unknown, counted at up to 373 s. Running total at most
2220 s (37.0 min) at the end of the finals; the stop to ask was used at the projection past 36 and
the coordinator allowed about 39 with fine-tuning at 2 bits dropped. Practice 4's solution added
24 s: at most 2244 s (37.4 min). Closure repairs: choose.py and judge.py reruns (a few seconds) and the shipped practice_spread.py (24 s): at most about 2271 s (37.9 min). Cuts: twin on 5 worlds, 3 stochastic seeds, fine-tuning at 2 bits
not run; widened before the finals: clip fractions (+0.25, 0.18), tune steps (2400, worse), on-chip
η (+0.0003). All disclosed in data-provenance.md and the page's methods note.

## Drawing plan (full pass, Dec 2026)

Views per object, of the 11 kinds (thing itself, cut-away, zoom levels, process step by step, system in context,
flow, timeline, scale, comparison, map of relations, data plot). **[maths/data]** rows are plots or arithmetic.

| object or process | views it needs | drawing now | added in this pass |
|---|---|---|---|
| the milk van (analogy) | comparison | VanFigure | none |
| conventional computer vs neuromorphic layout | thing itself, comparison | MachinesFigure was labelled boxes and circles | **MachinesFigure redrawn as hardware**: a PCB with a processor (ChipPackage), two memory chips (SOIC), bus traces and a clock crystal; below, a chip with its lid cut away, a 4 × 4 die of cores, one core enlarged (memory-cell array beside the cells' logic), amber event arrows between cores |
| ODIN as an object: package, die, core, synapse memory, state memory, control | zoom levels, thing itself | none (only the flow diagram) | **OdinChipFigure**: package with die → the die, a single core → its blocks; one row of the synapse memory highlighted; events in and out. Floorplan schematic (caption says so); size 0.086 mm² from the paper's title |
| the core as a flow (event → scheduler → synapse row → update → event) | process step by step, flow | CoreFigure, TraceFigure | none (now preceded by the object) |
| time steps, leak per step, barrier | timeline | StepFigure | none |
| the analog cell | thing itself (circuit) | NeuronKindsFigure analog half: capacitor, leak MOS, comparator | **redrawn as Mead's Axon-Hillock circuit** after Indiveri et al. 2011 (read in full this pass): C_mem, two inverters, C_fb feedback, reset transistor driven by V_out, a leak transistor marked as an addition; device spread kept |
| the digital cell | map of relations (logic) | NeuronKindsFigure digital half, DatapathFigure | none |
| ODIN's three bills | **[data]** | OdinFigure, OdinLab | none |
| one layer, dense / zero-skipping / event | comparison, process | LayerFigure, LayerLab | none |
| boundaries of an energy figure | system in context, zoom levels | BoundaryFigure (Enclosure, PCB, ChipPackage) | none |
| Blouw's three boundaries | **[data]** | RatiosFigure | none |
| weight grid, integer leak, the experiment, accuracy vs bits | **[maths/data]** | GridFigure, LeakFigure, ExperimentFigure, BitsFigure, PrecisionLab | none |
| on-chip learning loop | thing itself (network + memory), flow | LoopFigure was six sentence boxes | **LoopFigure redrawn**: input spikes, five hidden cells with their counts, readout with one synapse per cell, teacher, error returning to the highlighted synapse, rounding unit, synapse memory w1–w5, dashed download from a computer |
| rounding one update | process | UpdateFigure, LearningLab | none |
| the keyword-spotting devices (CPU, GPU, Jetson, Movidius, Loihi board) | thing itself | none | none: the page uses only their published table; drawing five boards from memory would invent their form |

Sources in this pass (29 Dec 2026): Indiveri et al. 2011 read in full on PMC (PMC3130465) via Claude in Chrome;
used for the analog circuit. Davies et al. 2018 (Loihi, IEEE Micro) not read (no open copy found); named in
Technical references as unread with what it would have checked; no Loihi core count is stated. The unnamed
hardware-aware SNN/ANN comparison of the earlier record (bot check on an open archive, 27 Dec) cannot be named from
the record and supports no claim on the page. All 26 source tags now name their source and link to an anchored
reference entry.
