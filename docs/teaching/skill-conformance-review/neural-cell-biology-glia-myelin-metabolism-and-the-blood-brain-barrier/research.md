# Neural Cell Biology: Glia, Myelin, Metabolism and the Blood-Brain Barrier — research and design (stage 1)

Row **N4**. Topic id `neural-cell-biology-glia-myelin-metabolism-and-the-blood-brain-barrier`,
checked in `src/learn/data/generated/navigation.js` on 26 December 2026: catalogue title
**"Neural Cell Biology: Glia, Myelin, Metabolism and the Blood-Brain Barrier"**, category
`computational-neuroscience`, section *Neural Engineering: Biological Foundations*, order 433,
status `planned`, one prerequisite id — `neurons-synapses-neural-signaling`.

**Read the last section first: "Rework after the design review" rules, and supersedes
sections 1 to 15 wherever they differ (world, section 3, the thermal figures, heat, section 8,
the plan, the words).**

Nothing is built. This is the second author of this row. The first left no notes, no saved
source texts and no claim ledger, only pilot programs in `scratchpad/glia/`
(a chain-of-nodes simulation and a closed-form script). Those are reused, not redone:
the chain model is copied unchanged as `pilots/chain.py`, the first author's outputs are in
`pilots/previous-author/`. **Every source below was opened again by me**, because a citation
in a program comment is not a reading. Two things of the first author's are dropped: the
world (a beehive) and four inputs I could not trace to a
passage (caffeine and ethanol permeabilities, a second metabolic-heat figure, a whole-body
W/kg figure).

Markers, as agreed in *Neuro, round 1*: **[source]** a number from a paper with its
conditions, **[choice]** a number this page picks and says it picks, **[ours]** arithmetic or a
simulation of ours. This row needs the first marker split in three, because the module rule
keeps limits and measurements apart — proposed in `neuro-terms.md`:
**[source: limit]** a number a standard or guideline sets, **[source: measured]** a number
somebody measured, **[source: model]** a number from somebody else's simulation.

---

## 0. Budget, read first

| Run | Processor time (the job's own clock) |
| --- | --- |
| first author: `p1e_sweep.py`, `p1f_seg4.py` (logged in their outputs) | 22.7 s + 14.7 s |
| first author: `p1`, `p1b`, `p1c`, `p1d`, `t1` (not logged; `p1c` returned only `nan`) | unknown; I book **3 minutes** as an upper bound |
| mine: `p2` rerun, `p3_myelin.py`, `p3b_nodeload.py` (failed pilot), `p3c_nodelen.py`, `p4_budget.py` | 1 + 29.9 + 14 + 33.4 + 1.2 = **80 s** |

- **Known use 2.0 minutes; booked, with the upper bound for the unlogged runs, 5 of the 18
  agreed processor minutes.** The allowance covers design and lesson. Stage 2 is costed at
  about 3 minutes (section 7). I stop and ask at 14.4 minutes (80 %).
- All runs went through `small.sh`, NumPy only, one thread. Peak memory is far under
  100 MB (the largest array is 32 electrodes × about 4,200 cells).
- One of my pilots failed and is kept: `p3b` refitted the node time below the integration
  step and returned `nan` beyond 800 µm. It is recorded in section 6.6, not hidden.

---

## 1. The reader's question and its answer

### The question, as sharpened

As handed over: *the cells that are not neurons decide what an engineered device can do: how
fast a signal arrives, how much heat an implant may make, what can reach the tissue at all.
Which limits actually bind a design, and by how much?*

Proposed sharpening. The question as asked sounds as if there were one list of limits.
The pilots say the interesting thing is that **which limit binds depends on the size of the
thing you put in**, and that for one of the four the designer has no dial at all:

> About half the cells in the tissue never fire. They wrap the fibres, feed the neurons,
> line the blood vessels and close around anything foreign. Each of those four jobs hands the
> engineer a number: a speed in metres per second, a power in milliwatts, a share of a dose
> that gets through, and a count of cells still heard after six months. Which of the four
> does a designer actually set, which are set for them — and where is "tissue is just salty
> jelly with a resistance" a good enough picture?

("About half" is not sourced yet and is not printed unless stage 2 finds a passage; the hook
works without it.)

### The answer, in plain words

1. **Speed is spacing divided by time per hop, and the designer sets neither.** A wrapped
   fibre conducts in hops from gap to gap. In cat nerve, speed in m/s is **5.7 × the fibre's
   outer diameter in µm** for the largest classes and **4.6 ×** for the smaller ones
   [source: measured, Arbuthnott et al. 1980]. With gaps about 115 diameters apart
   [source: model, the fibre Scurfield & Latimer simulate], that is **20 to 25 µs per hop at
   every size** [ours]. Two mouse figures give **11.5 µs** and **38.7 µs** per hop
   [ours, on Wu et al. 2012, measured]. So "a hop takes about 20 µs" is a rule for one kind
   of grown fibre, not a constant.
2. **The rival "myelin makes a fibre N times faster" is right only near the size where N was
   taken.** With the published rules, N is under 1 at 0.76 µm, 13 at 4 µm and 38 at 16 µm
   [ours]. A multiplier fixed at 4 µm is 76 % too high at 2 µm and 66 % too low at 16 µm.
   It is within 10 % only between 3.3 and 4.8 µm.
3. **Inside one fibre, the opposite rival wins: spacing hardly matters.** In our chain
   simulation a 10 µm fibre keeps within 10 % of its best speed over an **8-fold** range of
   spacing (100 to 800 µm), and loses half only at 4 mm [ours, one fitted number]. Huxley and
   Stämpfli's "flat maximum" is the published name for it [source, as quoted by Wu et al.].
   **Our chain does not reproduce the one measurement we have of shortened internodes**
   (item 9 below).
4. **The tissue runs on about 11 W per kilogram** — 15 to 20 W for 1.5 kg
   [source: Wong et al. 2013]; 11.6 W/kg and 10.0 W/kg in two models' inputs [source: model
   inputs]. Blood carries away **38 mW per gram per kelvin** [ours, on Marblestone et al.'s
   three numbers], so the tissue's own heat holds it only **0.30 K** above arterial blood
   [ours].
5. **There is no single thermal limit, and the page prints each one with its owner.**
   An outer surface not above 39 °C in a 37 °C bath [source: limit, ISO 14708-1 **as quoted
   by** a 2020 device paper — the standard itself was not read]; 2 °C, 40 mW/cm² and
   1.6 mW/g [source: limit, guidelines attributed to Wolf 2008 by two reviews — Wolf was
   refused to us]; 1 °C for a probe left in for long [source: limit, a design target
   Raducanu et al. take from Kim et al. 2007, not opened]; under 0.5 °C [source: limit, one
   review]. A factor of four between the strictest and the loosest.
6. **Which heat limit binds depends on size against one length: 2.9 to 6.6 mm** [ours], the
   distance heat conducts before blood has carried it off. Far below it, a device is limited
   by conduction: **0.7 mW per kelvin for a 0.1 mm sphere, 3.6 to 3.9 mW for 0.5 mm** [ours];
   others' finite-element result for a real shank is 4.5 mW for 1 °C [source: model]. Far
   above it, blood does the work: spread evenly, 1 K corresponds to 38 mW/g, **3.3 times the
   tissue's own power** [ours].
7. **The no-cells rival for heat is good below about 0.3 to 0.7 mm and useless above.** It is
   within 10 % for a sphere under 0.29 mm (fast blood flow) or 0.66 mm (slow); it is 2.6 times
   too hot for a centimetre-sized base; for the whole organ it has no answer [ours].
   A published simulation agrees at the small end: a five-fold change in blood flow moved a
   fibre tip's heating by 0.9 % [source: model, Hong et al. 2021].
8. **The barrier is a filter spanning four decades.** One pass of blood gives up **0.01 %**
   of a sucrose-like molecule and **68 to 89 %** of a small fat-soluble one [ours, on Wong et
   al.'s permeabilities, areas and flow]. "98 % of all small molecules do not cross" [source].
   And a device cannot be put in without opening it: a 100 µm × 8 mm shank has about **200
   microvessels in its path** [ours, isotropic vessels assumed].
9. **After weeks the recording changes — and the tissue's response is one reason, not the
   proved reason.** A review gives the sequence: microglia within minutes, a sheath of
   astrocytes at 50 to 150 µm by two weeks, fewer neurons within 50 µm
   [source: Campbell & Wu 2018]. One rat study counted **72, 39 and 11 units per session at
   1, 3 and 6 months** while finding "limited neuronal loss and glial activation" and a field
   potential that "changes little over months" [source: measured, Freire et al. 2011].
   So the count fell where the tissue looked preserved.
10. **A unit count cannot say why it fell; two more numbers can, partly.** In our simulation
    a dead zone, weaker spikes and a higher noise floor are each set to keep the same share
    of units, and they separate cleanly on the median spike size (140, 186, 652 µV) and the
    largest spike (219, 711, 2,486 µV) [ours, pilot]. Random loss of cells and uniformly
    weaker spikes **cannot** be told apart this way — derived in section 4.6 and to be tested.

**What the engineer does differently.** Budgets latency from measured times (N2), never from
a multiplier. Compares the device's size with 3 to 7 mm before choosing a heat model, and
names the limit's owner beside the number. Treats "does it reach the tissue through blood"
as a four-decade question about one molecule. Logs spike amplitudes and the noise floor from
day one, not only unit counts, and plans for the signal that lasts (N3's no-sorting reading, *the level*).

Both rivals are named in the opening, in every section with a comparison, in this answer,
in the closing table and in the Readiness line — at every size where each wins.

---

## 2. Taught there, reminded here, new here

| Idea | Taught in | Here |
| --- | --- | --- |
| What the field is for; the four obligations | *Neural Engineering: From Biological Questions to Engineered Systems* (N1) | one reminder; the closing table is written as N1's four obligations |
| Where things are; measured arrival times | *Functional Neuroanatomy: Brain, Spinal Cord and Peripheral Pathways* (N2) | N2 "named and deferred" why a fibre is fast. Here is the why. N2's rule stands: use measured leg times, never speed from diameter, for a route |
| The spike as an event; the audible set; the listening radius; the two rivals | *Neurons, Synapses & Neural Signaling* (N3, prerequisite) | reminded in two sentences each. Section 8 **uses** N3's amplitude law, threshold and density unchanged and adds time |
| The resting and firing bill as shares | N3 | N3 gives shares of signalling energy; here the total in watts and where the heat goes |
| Ion gradients, conductance | *Membrane Biophysics: Ion Gradients, Reversal Potentials and Conductance* | **not here.** The node is "a switch that takes a time" |
| Gates, the shape of the spike | *Hodgkin-Huxley & Leaky Integrate-and-Fire Models* | not here; Hodgkin & Huxley 1952 is not opened and not cited |
| Spread along a fibre, length constants | *Cable Theory and Multicompartment Neuron Models* | not here. The page uses one product, resistance × capacitance × length², says in a sentence what it is, and links |
| The electrode as a circuit; impedance | *Physical Units and Circuit Foundations for Neural Engineering* (N6); *Electrode-Tissue Interfaces, Impedance and Electrochemistry* | not here. Section 8 says "impedance rises in the first weeks" as a quoted observation and hands over |
| Power budgets of a wireless device, thermal design | *Wireless Neural Telemetry, Power Budgets and Thermal Constraints* | **the biology's side is here** (what the tissue makes, what removes heat, which limits exist); the device's side is theirs |
| Growth, injury, regrowth | *Neural Development, Injury and Repair as Engineering Constraints* | one link: regrown fibres have short internodes (quoted from Wu et al.) |
| Sorting, unit quality, drift | *Spike Sorting, Unit Quality, Drift and Ground-Truth Validation* | not here. Section 8 has no sorter and no movement; it says so |
| Blood flow as a signal | *Neurovascular Coupling and Indirect Measures of Neural Activity* | one link from the sink |
| Stimulation limits, charge | *Electrical Neural Stimulation: Recruitment, Charge and Model Limits* | not here; heat only |
| **New here** | | time per hop; the multiplier's range of validity; the flat maximum and where our chain fails a measurement; W, W/kg and the sink in mW/(g·K); the blood length; each limit with its owner; one-pass share; vessels in a device's path; the response's clock; three ways to lose units and what tells them apart |

---

## 3. The world: the garden pond (superseded: the world is the brook, see the rework section)

A garden pond, three metres by two, half a metre deep, with a small stream running through
it and a row of stepping stones across. You bought it for the fish. Everything that decides
what you can add to it is *not* fish.

- **The stepping stones.** Crossing is a row of hops. A hop takes about the same time whether
  the stones are 40 or 80 cm apart, so wider stones mean a faster crossing — until one gap is
  too wide to jump and you do not cross at all. Wading is always possible and always slow.
- **The stream.** Anything electrical you sink in the pond warms it. The stream carries that
  heat away through the whole volume; without the stream, heat can leave only through the
  surface.
- **The grille.** Where the stream enters there is a grille. Water and what is dissolved in it
  pass; leaves do not. To put a large thing in you lift the grille, and for that minute
  everything gets in.
- **The film.** Leave a thermometer on a stick in the water and within weeks it is coated.
  The thermometer is unchanged. Its reading is not.

Checked against `neuro-terms.md` "Worlds taken" when written; the coordinator has since
ruled that the place becomes a brook (rework section, R1).

| In the pond | In the tissue |
| --- | --- |
| stones and gaps; time per hop; a gap too wide | nodes and internodes; time per internode; conduction block |
| wading | the unwrapped fibre |
| the stream through the whole volume | blood flow as a heat sink per gram |
| a still pond that loses heat at the surface only | **the no-cells rival**: conduction with no blood |
| the grille; lifting it | the barrier; inserting a device through it |
| the film on the stick | the response to a foreign object |
| "the stones make you N times faster than wading" | **the multiplier rival** |

**Where the world stops, said on the page:** stones do not grow wider apart as you get
bigger, and fibres do; the film on a stick is not alive, and the sheath of cells is.

### Exact answers in the pond (`p4_budget.py` §5; every number a [choice], arithmetic exact)

| Question | Answer |
| --- | --- |
| Stones 0.4, 0.6, 0.8, 1.0 m apart at 0.8 s a hop | 0.50, 0.75, 1.00, 1.25 m/s |
| Stream of 0.05 L/s: heat carried per kelvin | 209 W/K; the surface (6 m² × 10 W m⁻² K⁻¹) 60 W/K |
| A 60 W pump warms the pond by | 0.22 K with the stream, 1.0 K without |
| A 300 W pump | 1.11 K with, 5.0 K without |
| Time to settle (one time constant) | 13.0 h with the stream, 58 h without |

---

## 4. Derivations, with their conditions

Symbols are listed in section 11. *k* is reserved for numbers of neighbours (round 2), so
thermal conductivity is **κ**.

### 4.1 Time per hop, and why speed goes with diameter

Let a fibre have axon diameter *D*ₐ, outer diameter *D*, spacing *L*. Axial resistance per
length is *r* = 4ρ/(π*D*ₐ²). The sheath is a tube capacitor: capacitance per length
*c* = 2πε/ln(*D*/*D*ₐ), which depends only on the ratio of the two diameters. The time to
charge one internode goes as *r c L²* ∝ (*L*/*D*ₐ)². **If every length is scaled by the same
factor, *r c L²* does not change.** So fibres of the same proportions take the same time per
hop, *t*_hop, and *v* = *L* / *t*_hop ∝ *L* ∝ *D*.

Conditions: *L* ∝ *D*; the sheath ratio fixed; the node's own time the same at every size.
The last is not derived; it is assumed, and the chain tests the whole statement (7.5 % spread
over a 40-fold range of size, section 6.1 — with the node kept 1 µm long at every size, which
is the similarity broken on purpose).

### 4.2 The multiplier rival

If unwrapped speed goes as √*D*ₐ [source: Alcami & El Hady 2019, stated without a constant]
and wrapped speed as *D*, their ratio goes as √*D*. A multiplier fixed at *D*₀ is wrong by the
factor √(*D*/*D*₀): within 10 % only for *D* between *D*₀/1.21 and 1.21 *D*₀.
Condition: both laws hold over the range. The linear law does not hold at the small end
(Arbuthnott's abstract fits the smaller classes separately), which makes the rival worse,
not better.

### 4.3 Where the best spacing sits — direction only

When many nodes lie inside the rising front, the fibre behaves like a continuous cable with
sodium conductance per length ∝ 1/*L* and capacitance per length *c* + *C*_node/*L*. Speed
then goes as √(1/*L*) / (*c* + *C*_node/*L*), which is largest at ***L*\* = *C*_node / *c***:
the spacing at which the node's capacitance equals the internode's.
**Tested and only half right** (section 6.3): the best spacing moves out when the node is
made longer, but by 2-fold for an 8-fold node, not 8-fold. The page prints the direction and
the failed proportion, in a part marked Deeper; the plain answer does not need it.

### 4.4 Heat

Steady state, uniform tissue with conductivity κ, blood arriving at arterial temperature and
removing heat at ρ_b *c*_b ω per volume per kelvin (the bioheat equation both simulations
cited here use). Define the **blood length** ℓ_b = √(κ / (ρ_b *c*_b ω)).

- A sphere of radius *a* giving off *P*: Δ*T* = *P* / (4πκ*a*) × 1/(1 + *a*/ℓ_b).
  Without blood the last factor is 1, so the no-cells rival is high by the share
  *a*/(*a* + ℓ_b).
- A wide flat face giving off *q* per area on one side: Δ*T* = *q* ℓ_b / κ.
- Power spread evenly, per gram: Δ*T* = *P*_g / (ρ_b *c*_b *f*), with *f* the blood flow per
  gram. No conduction term at all.

Conditions: steady state (Marblestone et al. give 2 to 3 minutes to approach it, in a mouse
brain); blood flow that does not change when the tissue warms — **assumed**, no source read;
uniform tissue to several ℓ_b in every direction, which fails near the skull (Raducanu et al.
find their hottest point "at the edge between the brain and skull"); a sphere, which no
device is. The formulas are a size ladder, not a design tool; the page says so and puts the
published finite-element results beside them.

### 4.5 The filter

Along one microvessel with flow *F* per gram, wall area *S* per gram and permeability Π, the
concentration falls as d*C*/d*x* ∝ −(Π*S*/*F*)*C*, so the share taken up in one pass is
***E* = 1 − exp(−Π*S*/*F*)**. Conditions: one pass; nothing coming back out; no carrier that
saturates (glucose is carried, so its Π is an effective value at the measured concentration);
the same Π along the vessel.

Vessels in a device's path: for lines of total length *L*_V per volume pointing every way,
the number crossing a plane is *L*_V/2 per area. Condition: no preferred direction, which
cortex does not strictly satisfy; the count is an order of magnitude.

### 4.6 Units against amplitude, and what cannot be told apart

With N3's amplitude law *A* ∝ *r*^(−α), a threshold *T* and cells at uniform density, the
audible count goes as *N* ∝ (*A*₀/*T*)^(3/α), and the amplitudes above threshold follow
P(*A* > *x*) ∝ *x*^(−3/α): a law with no scale. Three consequences, all [ours]:

- Keeping 11/72 of the units needs *A*₀/*T* to fall to 0.535 (α = 1), **0.286 (α = 2)** or
  0.153 (α = 3).
- **Weaker spikes** (every amplitude × *s*) and **random loss** (each cell removed with the
  same chance) leave the *shape* of the amplitudes above threshold unchanged, and shrink the
  largest one by the same factor when they keep the same count. They cannot be told apart
  from amplitudes alone.
- A **dead zone** removes the largest spikes first; a **higher floor** removes the smallest.
  These two move the median in opposite directions.

Conditions: point source, uniform density, one exponent, no sorter, and — round 3's rule —
both ends of the law stated: an inner stop of 5 µm and an outer cut-off of 150 µm [choice].
There is no background floor in this world, so the cut-off does not feed a threshold here;
at α = 1 the answer still depends on it and the page says so. Spread between cells
(log-normal) keeps the law scale-free.

---

## 5. The story, section by section

| # | Section | The need it answers | Bridge to the next |
| --- | --- | --- | --- |
| 1 | **The cells you did not come for.** The pond. Four numbers a designer is handed. Both rivals named, and where each will turn out good enough | why read about cells that do not fire | the first number is a speed |
| 2 | **A hop takes a time.** Stones; nodes and internodes; 5.7 and 4.6 m/s per µm; time per hop 20 to 25 µs; the mouse figures 11.5 and 38.7 µs | N2 gave times and deferred the why | if hops cost the same, does spacing matter? |
| 3 | **Spacing, and the flat top.** The chain simulation: 8-fold range within 10 %; block at wide gaps; thin sheaths. The multiplier rival scored; the "spacing does not matter" rival scored — it wins inside one fibre. **The measurement the chain fails.** Deeper: where the best spacing sits | which rule to trust where | wrapping also changes the bill |
| 4 | **The bill, in watts.** 15 to 20 W, about 11 W/kg; per mm³; the stream: 38 mW/(g·K); 0.30 K | the reader has only N3's percentages | so how much may a device add? |
| 5 | **Limits, each with its owner.** The table of limits [source: limit], kept apart from measurements and from others' simulations. No sentence says a number is safe | the brief's rule, and the fact that the limits differ four-fold | which one binds? |
| 6 | **Size against the blood length.** The ladder from 0.05 mm to the whole organ; the no-cells rival scored at every size; published simulations beside it | turns a list into a decision | heat was about what leaves; next, what enters |
| 7 | **The grille.** Tight walls; one-pass share over four decades; what that forbids; lifting the grille: vessels in the path | the third number | once it is in, the tissue answers |
| 8 | **The film, on a clock.** Minutes, hours, weeks; units 72, 39, 11; the study where the tissue looked preserved. Three ways to lose units, one count, two extra numbers; what cannot be separated | why a recording changes after weeks, without overclaiming | gather the four |
| 9 | **Which limits bind.** Closing table as N1's four obligations, one row per number; the two rivals' wins; what the engineer does differently; Readiness | the opening question answered with its numbers | links out |

Short route: sections 1, 2, 4, 5, 6, 8, 9. Section 3's Deeper part and section 7's derivation
can be skipped; every word used on the short route is defined on it (to be walked in stage 2).

---

## 6. Pilot numbers (design evidence; one fitted number; nothing here is a page number)

### 6.1 Same proportions, different sizes (`p3_myelin.py` §S)

The chain (`chain.py`): nodes 1 µm long with a sodium switch, internodes of four
compartments, one free number — the switch's time — fitted to **one** published speed
(87 m/s for a 14.5 µm fibre with 1,150 µm internodes, the first author's target, which rests
on a "6 × diameter" rule I could **not** read in any source: see section 15). Fitted time:
2.125 µs.

| Axon diameter (µm) | Outer (µm) | Spacing (µm) | Speed (m/s) | Time per hop (µs) |
| --- | --- | --- | --- | --- |
| 0.5 | 0.72 | 50 | 4.83 | 10.36 |
| 1 | 1.45 | 100 | 9.35 | 10.70 |
| 2 | 2.90 | 200 | 18.35 | 10.90 |
| 5 | 7.25 | 500 | 45.30 | 11.04 |
| 10 | 14.49 | 1000 | 90.09 | 11.10 |
| 20 | 28.99 | 2000 | 179.54 | 11.14 |

Spread of the time per hop: **7.5 %** over a 40-fold range. The 10 to 11 µs is the fit, not a
finding; the constancy is the finding.

### 6.2 Spacing alone (`p3_myelin.py` §L, axon 10 µm)

| Spacing (µm) | 100 | 150 | 250 | 400 | 600 | 800 | 1150 | 1600 | 2500 | 4000 | 6000 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Speed (m/s) | 90.3 | 92.7 | 97.1 | 99.1 | 97.4 | 94.1 | 87.0 | 78.2 | 63.5 | 46.8 | 32.4 |

Within 10 % of the best from 100 to 800 µm. No conduction at 14,000 µm (first author's
`p1f`). Sheath at fixed outer diameter 14.5 µm (`p1f` §D): best 103.5 m/s at a sheath ratio
of 0.50; 90.1 at 0.69; 76.0 at 0.77; 25.9 at 0.94.
Convergence (`p1e` §F, §G): 4 against 8 compartments 0.35 %; halving the step 0.2 %.

**A closed form I expected and did not get.** I wrote down delay = *t*_n + *aL* + *bL*²
before the run. It misfits by 99 % and its best spacing (633 µm) is not the simulated one
(400 µm). A slower switch does **not** push the best spacing out either: at 4 and 16 times
the switch time the fastest spacing is the shortest tried. Both are dropped from the page.

### 6.3 Node length (`p3c_nodelen.py`, switch time held at 2.125 µs)

| Node length (µm) | Predicted best spacing *C*_node/*c* (µm) | Simulated best (µm, coarse grid) | Within 10 % of best |
| --- | --- | --- | --- |
| 1 | 244 | 400 | 100 to 800 |
| 2 | 488 | 600 | 400 to 1150 |
| 4 | 976 | 800 | 400 to 1600 |
| 8 | 1953 | 800 | 600 to 1600 |

Direction right, proportion wrong. With longer nodes, short spacing becomes clearly slower
(46.9 m/s at 100 µm against 81.7 at 800 µm for a 4 µm node): the published direction.

### 6.4 The measurement the chain does not reproduce

Wu et al. 2012, mouse, 3 weeks [source: measured]: mutant nerves with internodes of
328.7 ± 2.4 µm conduct at 8.5 ± 0.5 m/s, a "\>50% reduction", with axon diameter
(2.65 against 2.55 µm) and sheath ratio (0.61 against 0.64) unchanged; by 16 weeks the
mutant's internodes are 479 µm and its speed 41.6 ± 1.5 m/s, with controls "around 40".
The control's internode length at 3 weeks is in a figure I did not read.

Our chain, mouse-sized (axon 2.6 µm, sheath ratio 0.62): speed at 329 µm divided by speed at
479 µm is **1.12, 1.09, 1.07, 1.06** for nodes of 1, 2, 4, 8 µm. **Shorter is slightly
faster in the chain; shorter was less than half as fast in the animals.** No setting tried
turns that round. The page prints both with their conditions (a chain fitted to one large
adult fibre; three-week-old mutant nerves) and does not offer a reason.

### 6.5 The other three numbers (`p4_budget.py`, closed form)

Power: 10.0 to 13.3 W/kg from 15–20 W and 1,500 g; 10.4 to 12.1 µW per mm³.
Sink 38.1 mW/(g·K); check on Marblestone et al.'s own sentence, 2 K × 0.5 g → 38.1 mW
against their "~40 mW". Blood length 2.90 mm (ω = 0.0154 s⁻¹) to 6.58 mm (0.003 s⁻¹).

| Sphere radius (mm) | Power for 1 K: fast flow / slow flow / no blood (mW) | No-cells rival low by (fast, slow) |
| --- | --- | --- |
| 0.05 | 0.34 / 0.33 / 0.33 | 1.7 %, 0.8 % |
| 0.10 | 0.69 / 0.67 / 0.66 | 3.3 %, 1.5 % |
| 0.25 | 1.80 / 1.72 / 1.66 | 7.9 %, 3.7 % |
| 0.50 | 3.89 / 3.57 / 3.32 | 14.7 %, 7.1 % |
| 1.0 | 8.92 / 7.64 / 6.64 | 25.6 %, 13.2 % |
| 2.5 | 30.9 / 22.9 / 16.6 | 46.3 %, 27.5 % |
| 5.0 | 90.3 / 58.4 / 33.2 | 63.3 %, 43.2 % |
| 10 | 295 / 167 / 66.4 | 77.5 %, 60.3 % |

Against published simulations: Hong et al.'s 1.732 K/mW is a sphere of 87 µm in our formula,
where blood changes the answer by 1.3 to 2.9 % (they report 0.9 %). Raducanu et al.'s shank
(4.5 mW over 8 mm) comes out at 0.75 to 0.89 K as a line source and their base (45 mW) at
0.58 to 0.88 K, against their 1 K — our ladder is 11 to 42 % cooler than a model with a skull
in it. Their measured use is 2.3 mW in the shank and 28.7 mW in the base: 51 % and 64 % of
their own simulated limits. A flat face at 40 mW/cm² gives 2.2 to 5.0 K one-sided. The
1.6 mW/g figure, spread evenly, is 0.042 K and 14 % of the tissue's own power.

Filter: one-pass share 0.011–0.022 % (Π = 10⁻⁸ cm/s), 0.11–0.22 % (10⁻⁷), 1.2–2.4 %
(morphine, 1.1 × 10⁻⁶), 10.6–20.1 % (D-glucose, 10⁻⁵), 67.5–89.5 % (10⁻⁴), for wall areas of
100 and 200 cm²/g. Vessels: 500 mm per mm³, 250 per mm² of plane, about 200 in the path of a
0.1 × 8 mm face.

Multiplier: section 1, item 2.

### 6.6 Three ways to lose units (`p4_budget.py` §6; 20 arrays × 32 electrodes, seeds 0–19)

N3's world unchanged: 300,000 cells/mm³ [source, rat hippocampus, as N3 read it], 60 µV at
50 µm [source, assumed there — round 3], exponent 2, threshold 120 µV, listening radius
35.4 µm; cells between 5 and 150 µm from the electrode (about 4,240 in that sphere);
log-normal spread 0.3 between cells [choice]. Dials set by closed
form to keep 11/72 = 0.153.

| Mechanism | Units kept | Median spike (µV) | Mean largest spike (µV) |
| --- | --- | --- | --- |
| day one | 1.000 | 190.9 ± 3.0 | 2,486 ± 285 |
| dead zone, 33.5 µm | **0.300 ± 0.011** | 140.4 ± 1.3 | 219 ± 6 |
| weaker spikes, × 0.286 | 0.150 ± 0.008 | 186.3 ± 6.4 | 711 ± 81 |
| higher floor, × 3.50 | 0.150 ± 0.008 | 651.9 ± 22.3 | 2,486 ± 285 |

(± is the SD over 20 arrays.) **Fault found:** the closed-form dead zone keeps 0.300, not
0.153, because the spread between cells lets cells beyond the nominal radius be heard. The
dials must be tuned by simulation on separate seeds (section 7). Also from this world:
a dead zone of 50 µm, the figure in the review, is wider than the 35.4 µm listening radius,
so on N3's calibration **nothing** would be audible — yet Freire et al. recorded for six
months. One of the two calibrations does not describe those wires; the page says so.

### 6.7 Faults found in the pilots, in one place

1. `p3b` (node capacitance alone, refit per load): `nan` past 800 µm, a step-size failure of
   mine. Replaced by `p3c`.
2. The closed form for delay against spacing: wrong (6.2).
3. "A slower node moves the best spacing out": wrong in this chain (6.2).
4. "Best spacing = node capacitance / internode capacitance": direction only (6.3).
5. The chain goes the other way from Wu et al.'s animals (6.4).
6. The closed-form dead zone misses its target by a factor of two (6.6).
7. The first author's fit target (6 m/s per µm) has no opened source.

---

## 7. Experiment plan, fixed beforehand

**Part A — the chain (deterministic; no seeds).** The one free number is fitted once, to one
published speed that I can read: **5.7 m/s per µm × 14.5 µm = 82.65 m/s** at 1,150 µm
[Arbuthnott's largest class], replacing the unread 6. Everything else is predicted. Four
compartments per internode; one run at eight and one at half the step, printed.

| Part | Setting | Said beforehand | What could come out otherwise |
| --- | --- | --- | --- |
| A1 | axon 0.5 to 20 µm, spacing 100 × axon, sheath ratio 0.69 | time per hop spreads by **at most 10 %** | more: then "speed goes with diameter" is not shown by our chain and rests on the cat data alone |
| A2 | axon 10 µm, spacing 50 to 14,000 µm on a grid of 20, node 1, 2, 4, 8 µm | within 10 % of the best over **at least a 2.5-fold** range at every node length; no conduction at the widest | narrower: the "spacing hardly matters" rival loses its win |
| A3 | outer 14.5 µm, sheath ratio 0.30 to 0.94 | best between **0.45 and 0.60**; at 0.77 at least 15 % below best | best above 0.7: then the published optimum near 0.6 is not what the chain gives, and both are printed |
| A4 | node 1 → 8 µm | best spacing moves out by a factor **between 1.5 and 4** | outside: section 4.3 is cut altogether |
| A5 | mouse-sized fibre, 329 and 479 µm, all node lengths | chain ratio above 1 (shorter faster), **against** the measured reduction | below 0.5: the chain reproduces the animals and 6.4 is rewritten |
| A6 | three rules scored on a held-out grid (5 sizes × 6 spacings × 3 sheath ratios): 5.7 × *D*; spacing ÷ a fixed hop time; a multiplier fixed at 4 µm | on same-proportion fibres the first two tie; across spacing at one size "a fixed hop time" is the **worst** and "speed does not depend on spacing" is best inside the flat top | printed whichever way; median and worst error for each rule, on the same fibres |

Every rule in A6 is told the same things (outer diameter, spacing, sheath ratio) and the
table says which of them each uses. The multiplier's unwrapped speed is a [choice]
(0.6 √*D*ₐ m/s, the tops of two published ranges); the table is repeated at 0.3 and 1.2.

**Part B — three ways to lose units (random).** Dials tuned on arrays **5000–5004** so that
each mechanism keeps 11/72 on average; finals on arrays **5100–5119**, opened once; every
mechanism sees the same cells. A fourth mechanism is added: **random loss**.

| Part | Said beforehand | What could come out otherwise |
| --- | --- | --- |
| B1 | all four keep 0.153 ± 0.03 (by tuning; printed as "by construction") | — |
| B2 | median spike: dead zone below 0.85 × day one; higher floor above 2.5 ×; weaker spikes and random loss within 10 % of day one — each in at least 18 of 20 arrays | the medians overlap: then only the largest spike separates them and the page says one number, not two |
| B3 | largest spike: dead zone below 0.2 × day one; weaker and random between 0.2 and 0.45 ×; higher floor unchanged | — |
| B4 | **weaker spikes against random loss: not separable** — the 95 % *t* interval of their paired difference contains 0 for both statistics. Control that the statistic can find a difference: dead zone against weaker passes | separable: then 4.6 is wrong and is corrected before anything is printed |
| B5 | a rule with two cut-offs fixed on the tuning arrays names the mechanism (three classes: dead zone / floor / "weaker or random") in at least 18 of 20 arrays at 32 electrodes; printed also at 4 electrodes with a 95 % interval beside each count | at 4 electrodes it may fail; then the page says how many electrodes the reading needs |
| B6 | sensitivity: exponent 1 and 3, spread 0.6 | printed; the 3/α law predicts where the dials go |

The simple rival in part B is the unit count alone: all four mechanisms tie on it by
construction, and the page says that this is what "the count cannot say why" means — a
statement about our simulation, not about an animal.

**Part C — closed form** (`p4`), rerun with the checker; every "at most / within / under"
number checked unrounded.

**Round 3's rule, owed in stage 2:** every biological number on the page carries its tissue,
species and temperature; the ledger has most of them and the page's tables get a column.

**Reading still owed before any number is printed** (stage 2, one browser tab):
Wu et al.'s Figure 3 for the control's internode length and speed at 3 weeks; Campbell & Wu's
sentence on 48 % and 24 % of failures (which cause is which); Arbuthnott's abstract in full
for the fits of the smaller classes.

**Cost.** Part A about 2 minutes (pilot: 34 s for 4 node lengths × 18 points), part B under
20 s, part C seconds. With one build: about 3 minutes, total booked about 8 of 18.
**Cut written down now**, if A2's grid overruns: 12 spacings instead of 20, then node lengths
1 and 4 µm only.

---

## 8. Drawings

Every label on a line of its own; names above bars; no line through a label at any lab
setting (N1's two build traps apply).

1. **The hop.** One fibre drawn as gaps and wrapped stretches over the stepping stones; a
   clock per gap. Two sizes, same proportions, same clock reading.
2. **Speed against spacing.** The chain's curve for four node lengths, the 10 % band shaded.
   Wu et al.'s two measured points are **not** plotted on it (different fibre, different age):
   they stand in a text box beside it with their conditions.
3. **Who is right where.** Three rules' error along the size axis and along the spacing axis:
   two small panels sharing a vertical scale.
4. **The size ladder.** Horizontal log axis, device size 0.05 mm to 100 mm; vertical log
   axis, milliwatts for 1 K; two curves (with blood, without); the blood-length band 2.9 to
   6.6 mm shaded; three published simulations as marked points, labelled "others' model".
5. **Limits and their owners.** Not a chart: a table, one row per limit, columns *number /
   what it limits / who set it / how we read it*. Measurements stand in a second table.
6. **One pass.** Share taken up against permeability on a log axis, five named points.
7. **The clock of the response.** Log time from minutes to six months; the review's stages
   above the axis, Freire et al.'s three unit counts below it, the two never joined by a line.
8. **Three ways, one count.** Amplitude histograms for the mechanisms, same horizontal scale,
   the threshold marked, median and largest marked.

## 9. Labs that play at once

Each opens on a result, has a null case, and reads from the same saved tables as the section
beside it (`check_claims.py` compares lab and section).

1. **Stones.** Spacing and node length → speed, from the saved chain table (no simulation in
   the browser). Opens on the flat top. Null case: spacing beyond block, speed reads "no
   conduction", not zero.
2. **Stream on, stream off.** Device size and power → temperature rise with and without
   blood, and which listed limit is nearest. Opens at 0.1 mm, where the two agree. The lab
   never colours a number as safe or unsafe; it prints the limit's owner.
3. **The grille.** Permeability → one-pass share. Null case: flow slider at the ends.
4. **Why did the count fall?** Pick a mechanism (hidden), read count, median and largest,
   guess. Opens with the count alone, where every guess is equally good.

All slider ends are tested against the unclamped calculation.

## 10. Practice (not answered in the body, in outputs, in lab states or in labels)

1. Grey-matter internodes average 50 µm and white-matter 150 µm [source: Ronzano et al.].
   At 20 µs a hop, what speeds? Then say which assumption of 4.1 you just used and why it may
   fail there.
2. A device is a 3 mm sphere. Is the no-cells picture within 20 % at slow flow? Work it from
   the blood length.
3. A molecule with Π = 3 × 10⁻⁶ cm/s: one-pass share at 150 cm²/g?
4. Exponent 1 and the threshold doubles. What share of units is kept?
5. In the pond, the stream is halved. What does the 300 W pump do now?
6. Design question, no single answer: you may log two numbers a day from an array for a year.
   Which two, and what would each rule out?

Each hint is run once before it is printed; the six numbers are searched for in the page,
the outputs, the lab states and the screen-reader labels before hand-in.

---

## 11. Symbols and words

Read first: `neuro-terms.md`, rounds 1 to 3 (round 3 appeared while this design was being
written and was applied before hand-in). Taken unchanged: *v* (m/s), *t* (ms; here also
µs, always with the unit), *r* (µm from the electrode), *A* (µV), α, the audible set, the
listening radius, *T* (threshold, µV), the crossing count and the level (round 3's names for
N3's two no-sorting readings), the four obligations, a limit (not a
rival), the three markers.

**Clashes, for the coordinator (I have not settled them):**

- The literature's **g-ratio** (axon diameter ÷ outer diameter) collides with N2's *g*
  (gravity) and sits beside N1's γ. I write **sheath ratio** in words and give "g-ratio"
  once as the name used elsewhere. No bare *g* on the page.
- *k* is reserved, so thermal conductivity is **κ**.
- Permeability is *P* in every source and power is *P* in every source. I keep ***P*** for
  power and propose **Π** for permeability.
- N2's *d* is a body distance in mm. Fibre diameters here are ***D*** (outer) and ***D*ₐ**
  (axon), in µm.
- Round 3 gives *T* to the threshold in µV. This row also has temperatures. *T* stays the
  threshold; a temperature **rise** is always Δ*T* in K, and an absolute temperature is
  written out ("39 °C").

| New word | Meaning |
| --- | --- |
| **hop** | the passage from one node to the next |
| **time per hop**, *t*_hop (µs) | spacing ÷ speed. A measured or simulated quantity, never a constant |
| **spacing**, *L* (µm) | node-to-node distance |
| **sheath ratio** | axon diameter ÷ outer diameter |
| **the flat top** | the range of spacing within 10 % of the best speed |
| **the bill** | the tissue's own power, W or W/kg |
| **the sink** (mW g⁻¹ K⁻¹) | what blood flow carries away per gram per kelvin |
| **blood length**, ℓ_b (mm) | √(κ/(ρ_b *c*_b ω)): how far heat conducts before blood has taken it |
| **one-pass share**, *E* | share of a molecule taken up in one passage of blood |
| **vessels in the path** | microvessels crossing the face a device is pushed through |
| **dead zone / weaker spikes / higher floor / random loss** | the four mechanisms of section 8, named after what each computes |
| **the multiplier rival** | "wrapped is N times faster than unwrapped" |
| **the no-cells rival** | tissue as uniform passive material: conduction with no blood; a recording that does not change; a blood-borne molecule that arrives |
| **[source: limit] / [source: measured] / [source: model]** | the split of [source] this row needs |

Other symbols: *P* (mW, W), Δ*T* (K), κ (W m⁻¹ K⁻¹), ω (s⁻¹), *f* (blood flow per gram),
Π (cm/s), *S* (cm²/g), *F* (mL g⁻¹ min⁻¹), *T* (threshold, µV, round 3), *s* (attenuation factor —
note N2's *s* is a between-person SD; this one appears only in section 8 and is spelled out).

## 12. Prerequisites, links in and out

**Prerequisite (exact catalogue title):** "Neurons, Synapses & Neural Signaling" — planned,
so the audible set, the listening radius and the amplitude law are restated in one sentence
each where used.

**Links in:** N2 ("why a leg takes the time it does"), N3 ("the speed is N4's"), N5 (the
delay budget).

**Links out:** "Functional Neuroanatomy: Brain, Spinal Cord and Peripheral Pathways";
"Physical Units and Circuit Foundations for Neural Engineering"; "Cable Theory and
Multicompartment Neuron Models"; "Hodgkin-Huxley & Leaky Integrate-and-Fire Models";
"Neural Development, Injury and Repair as Engineering Constraints";
"Electrode-Tissue Interfaces, Impedance and Electrochemistry";
"Wireless Neural Telemetry, Power Budgets and Thermal Constraints";
"Neurovascular Coupling and Indirect Measures of Neural Activity";
"Spike Sorting, Unit Quality, Drift and Ground-Truth Validation".

## 13. Claim ledger

**How every source here was read, said once and plainly.** I have no direct view of a page's
text: each paper was opened with the fetch tool, which returns passages it copies out, at
most about 125 characters each, plus its own summary. So **[frag]** means: opened by me on
the publisher's own page, the quoted fragment returned verbatim; anything that came back
only as the tool's paraphrase is marked **[para]** and **is not printed as a number until
re-opened in stage 2**. **[image]** a table checked on the rendered page in one browser tab.
**[refused]** bot check, 403 or redirect to a block page: dropped, no other route.
**[not opened]** known only through another paper, and attributed to that paper.

| # | Claim / number | Source | Read as |
| --- | --- | --- | --- |
| 1 | Speed = 5.7 × outer diameter (classes I, α), 4.6 × (II, III, γ), cat hind limb; about 2.5 × axon perimeter; sheath ratio about 0.70, 0.62, 0.70–0.75 by class | Arbuthnott, Boyd & Kalu 1980, *J Physiol* 308:125–157, abstract (PMC1274542; body is page images) | **[para]** — the abstract was served, but the tool returned it as a summary with short quotes. 5.7 and 4.6 are used in this design; **must be re-opened before printing** |
| 2 | Model fibre: node-to-node distance ÷ axon diameter 167; sheath ratio 0.69; node 1 µm long; axoplasm 70 Ω cm; sheath cuts capacitance about 100-fold; uniform fibre 40.44 m/s | Scurfield & Latimer 2018, *PLoS ONE* 13:e0191106 | [frag]. Its formulas are images and were not rendered: **the "factor of 6" is not in the text I got** |
| 3 | Mouse: internodes 328.7 ± 2.4 µm (mutant, 3 weeks), 329 to 479 µm from 3 to 16 weeks; 8.5 ± 0.5 m/s at 3 weeks, "\>50% reduction"; 41.6 ± 1.5 m/s at 16 weeks; controls "around 40"; axon 2.65 and 2.55 µm; sheath ratio 0.61 and 0.64 (mean ± SEM); Huxley & Stämpfli's "flat maximum"; regenerated nerves have short internodes | Wu, Williams, Delaney, Sherman & Brophy 2012, *Curr Biol* 22:1957–1961 (PMC3482659) | [frag]. **Disclosure:** the Europe PMC text service answered this paper with a server error (500) first; PMC then served it. A server error is not a refusal, but it is two addresses for one paper, so the coordinator should say whether it stands. Control internode length: figure only, not read |
| 4 | Internodes: most over 500 µm in peripheral nerve; plateau of speed at 1,000 µm (their citation: Brill 1977, Moore 1978); 50 µm in grey and 150 µm in white matter; sheath ratio 0.6–0.7 peripheral; myelination from 1 µm peripherally, predicted useful from 0.2 µm, from 0.4 µm centrally | Ronzano, Thetiot, Lubetzki & Desmazieres 2020, *Front Cell Neurosci* 14:42 | [frag], first 100,000 characters |
| 5 | Optimal sheath ratio about 0.77 centrally, about 0.6 peripherally; measured central 0.72–0.81; Rushton's 0.6 | Chomiak & Hu 2009, *PLoS ONE* 4:e7754 | [frag] |
| 6 | Unwrapped speed goes as the square root of diameter (no constant); speeds from tens of cm/s to 100 m/s | Alcami & El Hady 2019, *Front Cell Neurosci* 13:413 | [frag], first 100,000 characters |
| 7 | Intracortical axons 0.1–1.0 µm, mostly unwrapped, 0.1–0.6 m/s; long-range 1–3 µm (macaque), above 1 m/s | Budd & Kisvárday 2012, *Front Neuroanat* 6:42 | **[para]** — returned as a summary. Used only to place the [choice] 0.6 √*D*ₐ; re-open before printing |
| 8 | 15–20 W; 15–20 % of resting metabolism; 11 W/kg; 1,500 g, 1,200 cm³; microvessel area 100–200 cm²/g; 600 km; 40 µm between capillaries; 800 mL/min; MW under 500 Da; "98% of all small molecules do not cross"; Π: sucrose, mannitol 10⁻⁸–10⁻⁷, D-glucose about 10⁻⁵, morphine 1.1 × 10⁻⁶, small lipophilic 10⁻⁵–10⁻⁴ cm/s; resistance about 1,500 Ω cm² | Wong, Ye, Levy, Rothstein, Bergles & Searson 2013, *Front Neuroeng* 6:7 | [frag], first 100,000 of 288,000 characters |
| 9 | 0.0116 W/g; blood 1.05 g/cm³, 3.9 J/(g K), 9.3 × 10⁻⁹ m³/(g s); "~2°C without severe damage over a timescale of hours"; "~40 mW per 500 mg mouse brain"; 2–3 minutes to steady state; Wolf 2008's "2°C … 40 mW/cm2"; human brain "~15 W" | Marblestone et al. 2013, *Front Comput Neurosci* 7:137, §2.1, §3.2 | [frag]. The equation itself was not rendered; I rebuilt the product and it reproduces their sentence (38.1 against "~40") |
| 10 | "2°C temperature increase, a 40 [unit missing] heat flux, and a 1.6 mW/g … reasonable limits" (industry guidelines, Wolf 2008); "less than 0.5°C"; 15–40 mW guideline by depth | Miziev, Pawlak & Howard 2024, *Front Neurosci* 17:1320441 | [frag], first 100,000 characters. A review quoting a book; its sentence on IEEE C95.1 is **not** used (see 16) |
| 11 | ISO 14708-1: outer surface "shall not exceed 39 °C in a test ambient temperature of 37 °C" | a 2020 paper in *Sensors* 20(16):4610 on an implantable bladder-pressure module, §2.3 (authors not recorded; to be completed) | [frag]. **Second-hand: the standard was not read** and is not in that paper's reference list. The page says "as quoted by" |
| 12 | 1 °C maximum for a chronically implanted probe (their ref. Kim et al. 2007); finite elements with skull, dura, brain, "including blood circulation"; **4.5 mW shank, 45 mW base for 1 °C**; shank 50 µm × 100 µm × 8 mm; base 11.9 × 13.5 mm; measured 2.3 mW shank, 28.7 mW base, 31 mW total | Raducanu et al. 2017, *Sensors* 17:2388 | [frag]. Abstract says 8 mm, §5 says 9 mm with a 1 mm neck: both printed |
| 13 | Brain: 1,041 kg/m³, 3,640 J/(kg K), 0.528 W/(m K), perfusion 0.003–0.0154 s⁻¹, 10,383 W/m³; blood 1,060, 3,840 | Hong et al. 2021, *Electronics* 10:118, **Table 1** | **[image]** — read on the rendered page |
| 14 | 1.732 ± 0.026 °C per mW of heat at a fibre tip 1.4 mm deep; 1.734 to 1.719 °C across the perfusion range | same, §3.1, §3.3 | [frag] |
| 15 | Microglia react at once, migrate after about 12 h; at two weeks a shell of astrocytes at 50–150 µm and fewer neurons within 50 µm; denser, thinner layers at 6 and 12 weeks; impedance rises fast in the first weeks then steadies; vessels are torn on insertion | Campbell & Wu 2018, *Micromachines* 9:430 (a review) | [frag]. The 48 % / 24 % split of failures came back without its subject: **not used until re-read** |
| 16 | 72 ± 21, 39 ± 11, 11 ± 3.2 units per session (mean ± SD) at 1, 3, 6 months; 32 tungsten wires of 35 µm, 500 µm apart, rat motor cortex, 24 rats; "limited neuronal loss and glial activation"; field potential "changes little over months"; sorting criteria were updated every session | Freire et al. 2011, *PLoS ONE* 6:e27554 | [frag] |
| 17 | Wolf 2008 (the source of the 2 °C / 40 mW/cm² / 1.6 mW/g guideline) | NCBI Bookshelf NBK3932 | **[refused]** — browser check. Dropped. The guideline is printed only as two reviews attribute it |
| 18 | The US rule on absorbed radio power | eCFR 47 CFR 1.1310; fcc.gov consumer page | **[refused]** — redirect to a block page; 403. Dropped. **No absorbed-radio-power limit is printed**; it belongs to the wireless row anyway |
| 19 | Hartline & Colman 2007 (wrapped against unwrapped speed, crossover) | cell.com | **[refused]** — 403. Dropped |
| 20 | Chestek et al. 2011 (spike amplitude falling by a percentage per month) | PMC3644617 | **[refused]** — browser check. Dropped; **the page has no measured amplitude-against-time figure** |
| 21 | Hursh 1939; Rushton 1951; Huxley & Stämpfli 1949; Brill et al. 1977; Waxman & Bennett 1972; Kim et al. 2007 | — | **[not opened]**; each named only as the paper that cites it names it |
| 22 | Hodgkin & Huxley 1952 | — | **untouched, not cited** |
| 23 | Density 300,000 cells/mm³ (rat hippocampus); 60 µV at 50 µm (**assumed** in that paper's simulation, per round 3) | Pedreira et al. 2012, as read by N3 (its ledger row 6) | taken from N3's ledger, not re-opened by me |
| 24 | Everything in sections 4 and 6 | `pilots/` | [own] |

**Not found and therefore absent from the page:** a measured temperature rise in tissue per
milliwatt; a readable text of any standard; a constant for unwrapped speed; the share of
cells that are glia.

## 14. Neighbours read

N2's, N3's, N5's and N6's `research.md` and N2's design review were read. Taken from them:
N3's world numbers (section 6.6) and its rule that a unit is a hypothesis; N2's rule against
turning a rule of thumb into a route time; the reviewer's points that people drawn from a
model cannot show the model right ("by construction", used in B1), that two arms get the
same errors, and that "a device could change X" needs a source. N1 has no `research.md` in
its folder; its words were taken from `neuro-terms.md`.

## 15. Open questions for the design review

1. **The chain goes the wrong way against the only animal measurement of spacing** (6.4).
   I propose to print that as the place where our description stops (N1's third obligation)
   rather than to tune the chain after seeing it. Is that acceptable as the centre of
   section 3, or should section 3 rest on published numbers alone and the chain be cut to the
   similarity result?
2. **The chain's node is a switch with a fitted time of about 2 µs**, far shorter than any
   real gate. Membrane equations belong to other rows, so I call it a switch and say the
   number is a fit. Enough?
3. **The fit target.** The first author used 6 m/s per µm, which I could not read anywhere.
   Stage 2 refits to 5.7 (cat, largest class) — itself still [para]. If Arbuthnott's abstract
   cannot be read verbatim, the chain is fitted to Scurfield & Latimer's simulated 40.44 m/s
   instead and called a copy of a model.
4. **No standard was read.** ISO 14708-1 is second-hand; Wolf 2008, the eCFR and the FCC page
   refused us. Is "as quoted by" acceptable for the section the brief calls "the thermal
   limit named and sourced", or should the coordinator supply the passage?
5. **No measured heating in tissue.** The page would say so. Is one needed?
6. **Wu et al. came through a second address after a server error** (ledger row 3).
7. Symbol clashes in section 11: sheath ratio, κ, Π.
8. Is a pond everyday enough, and is the stepping-stone picture allowed to carry speed while
   the stream carries heat, or is that two worlds?
9. Section 6.6 uses N3's calibration, on which the review's 50 µm dead zone silences every
   cell. Print the contradiction, or pick a calibration?

---

## Summary

**Story in ten lines.** (1) Half the story of a device is cells that never fire; a pond you
bought for the fish is ruled by everything that is not fish. (2) A wrapped fibre conducts in
hops; speed is spacing over time per hop; cat nerve gives 5.7 and 4.6 m/s per µm, hence 20 to
25 µs a hop, and two mouse figures give 11.5 and 38.7. (3) "N times faster" is right only
near the size where N was taken; "spacing hardly matters" is right inside one fibre, over an
8-fold range in our chain — which then fails the one animal measurement of shortened
internodes, and the page says so. (4) The tissue runs on about 11 W/kg; blood carries off
38 mW per gram per kelvin. (5) Published limits run from 0.5 to 2 °C and each has an owner;
none was read in a standard. (6) Which binds depends on size against a blood length of 3 to
7 mm: milliwatts for a sub-millimetre device, three times the tissue's own power for one
spread evenly. (7) Tissue-as-jelly is within 10 % below 0.3 to 0.7 mm and useless above.
(8) The barrier passes 0.01 % to 89 % in one pass over four decades, and a shank has about
200 vessels in its path. (9) Units fell 72 → 39 → 11 in six months in one rat study where
the tissue looked preserved. (10) A count cannot say why; median and largest spike separate
a dead zone from a higher floor, and cannot separate weaker spikes from random loss.

**Pilot numbers.** Time per hop 10.36–11.14 µs over 0.5–20 µm (7.5 %). Flat top 100–800 µm
at 10 µm; 99.1 m/s best, 46.8 at 4 mm, block at 14 mm. Best sheath ratio 0.50. Node 1 → 8 µm
moves best spacing 400 → 800 µm (predicted 244 → 1,953). Chain 329/479 µm ratio 1.06–1.12
against a measured reduction of over 50 %. Sink 38.1 mW/(g K); blood length 2.90–6.58 mm;
1 K at 0.69 mW (0.1 mm) to 295 mW (10 mm). One-pass share 0.011 % to 89.5 %. Units kept
0.300 / 0.150 / 0.150; median 140 / 186 / 652 µV; largest 219 / 711 / 2,486 µV.

**World.** The garden pond: stepping stones, a stream, a grille, the film on a stick.

**Open questions.** Section 15; the first, fourth and sixth need a decision before stage 2.

DESIGN READY

---

## Design review

*Independent design reviewer, 26 December 2026. Read in full: `neuro-brief.md`, `neuro-terms.md`
(rounds 1 to 4 and 6, and N4's block), this file, every program and output in `pilots/` and
`pilots/previous-author/`. My own programs and their raw outputs are in
`pilots/reviewer-round5/` (`r5_chain.py`, `r5_rest.py`, `r5_dead.py`; `A.out`, `B.out`,
`C.out`, `rest.out`, `dead.out`). NumPy only, through `small.sh`, one thread. Processor time,
read inside the programs and added up after every call: 1.6 + 12.8 + 89.4 + 6.5 + 6.3 + 11.7 s,
plus six interpreter starts: **2.2 of my 5 minutes**. One web request was made (Wu et al. at
PMC, served). No git writes, no agents.*

### Verdict: APPROVED WITH CHANGES

The frame holds: one question (four numbers the non-firing cells hand a designer) with four
answers. Changes 1 to 5 below are done in this file **before anything is built**; if the
author departs from a ruling, the departure goes back to the coordinator, not into the page.

### What I checked and what came out

**R1. The fibre model, rebuilt.** My solver uses the constants of `chain.py` and different
numerics (backward Euler with a precomputed inverse, exponential gate updates, interpolated
crossing times). It agrees with `chain.py` to 0.1 %: 87.13 against 87.04 m/s (10 µm axon,
1,150 µm); 27.46 against 27.43 (mouse size, 329 µm); halving the step moves it by 0.01.

| Mouse-sized fibre (axon 2.6 µm, sheath ratio 0.62), speed at 329 µm ÷ speed at … | 479 µm | 700 µm | 1,000 µm |
| --- | --- | --- | --- |
| node as in `chain.py` (1 µm of bare membrane) | **1.116** | 1.313 | — |
| node 8 µm long (capacitance and channels × 8) | 1.053 | 1.191 | — |
| switch 8 times slower, node otherwise the same | 1.041 | — | — |
| capacitance at the node × 10, **no extra channels** | **0.981** | 1.012 | 1.103 |
| capacitance × 40, no extra channels | **0.922** | 0.880 | 0.881 |
| capacitance × 10, switch 8 times slower | 0.936 | 0.916 | 0.948 |
| capacitance × 40, switch 8 times slower | 0.901 | 0.840 | 0.824 |

So the author's direction is reproduced (1.12 at 479 µm), and it is **a property of one
unmeasured number in the model**: the load at the node. The chain's node is one micrometre
of bare membrane (0.31 pF on a 10 µm axon) and nothing else. It leaves out the membrane
under the ends of the sheath and the thin fluid space beneath them, which add capacitance at
every node without adding sodium channels; it also hands short spacing a free gift, because
channels per node are fixed, so channels per millimetre rise as nodes move together. Adding
capacitance alone turns the direction round. The same load moves the 10 µm fibre's best
spacing from 400 µm to 1,150 µm or beyond (36.5 m/s at 1,150 against 29.3 at 400 with × 10;
still rising at 2,500 with × 40), which is where grown fibres sit and where the plateau that
ledger row 4 quotes sits (1,000 µm). **No version comes near the paper's "\>50% reduction":
the lowest ratio in any setting is 0.82.**

The sheath ratio goes the same way (outer 14.5 µm, spacing 100 × axon): bare node 99.7,
103.6, 100.0, 88.8, 76.1 m/s at 0.4, 0.5, 0.6, 0.7, 0.77 (best 0.50, as the pilot); with the
load × 20 the order is reversed, 14.3, 17.4, 20.0, 21.8, 22.3, best at 0.77 or above.

**R2. How the measurement is read.** One request to PMC (PMC3482659) on 26 December: served
in full, no bot check. What came back verbatim: "Reduced internodal lengths were reflected at
3 weeks in a >50% reduction in conduction velocity in the mutant"; "the range of internodal
lengths studied in the Δ_PDZ-Prx mutant (329 to 479 μm, from 3 weeks to 16 weeks
respectively)"; at 16 weeks "the speed of conduction in mutants had caught up with and was
indistinguishable from controls"; "the mutant had normal g ratios at 3 weeks"; "normal axon
diameters"; "the organization of the nodal, paranodal, and juxtaparanodal domains, but these
were unaffected in the mutant"; "Despite the loss of Cajal bands, myelination was
unaffected"; "Acutely prepared quadriceps nerves"; "n ≥ 8"; "conduction speeds should increase
as internodal distances lengthen until a “flat maximum” is reached".
Three things follow.

1. **The two figures the argument turns on are not in the text.** The control's internode
   length and speed at 3 weeks stand only in Figure 3. I stopped there, as instructed.
2. **The design's pair is the wrong pair.** 329 µm and 8.5 m/s are the mutant at 3 weeks;
   479 µm and 41.6 m/s are the mutant at 16 weeks. Between them the animal grew, and the
   controls' speed also about doubled (over 17 m/s at 3 weeks by the ">50%" sentence, "around
   40" at 16). The 3.4-fold change in time per hop (38.7 to 11.5 µs) is age and spacing
   together. The chain's 329-against-479 ratio is therefore not the quantity the paper
   measured. What does stand, whatever the control's spacing was: for every spacing longer
   than 329 µm the bare-node model makes the mutant *faster* (table above), and the paper
   reports it less than half as fast.
3. **The ledger leaves out a second genotype.** The same sentences carry a second set of
   numbers (302.7 ± 3.9 µm; 12.6 ± 1.1 and 17.9 ± 1.9 m/s), which the fetch tool's summary
   assigns to periaxin-null mice. Which number belongs to which animal is a paraphrase to me
   too. It must be read before printing: if the nerves with the shorter internodes (302.7)
   were the faster ones at 3 weeks (12.6 against 8.5), that row decides how the sentence
   about spacing may be worded, and it is printed (brief: the row that decides your sentence).

By the paper's account the short internodes were not otherwise altered in what was checked
(diameter, sheath, the three domains at the node); Cajal bands were lost. I cannot settle
from one reading whether something unmeasured also differed, and the page does not try.

**R3. Heat.** Pennes form, steady state, uniform tissue: κ∇²ΔT = ρ_b c_b ω ΔT away from the
source. A sphere of radius *a*: ΔT(r) ∝ exp(−r/ℓ_b)/r, and the heat leaving its surface gives
ΔT(a) = *P* / (4πκ*a*(1 + *a*/ℓ_b)), ℓ_b = √(κ/(ρ_b c_b ω)). A flat face: ΔT = *q*ℓ_b/κ. Both as
in section 4.4. Recomputed: ℓ_b 2.902 and 6.576 mm; 0.686 mW/K (radius 0.1 mm, fast flow),
295.0 mW/K (10 mm); 38.08 mW g⁻¹ K⁻¹; 0.3046 K. All agree. Four faults:

- **The sink is printed for one flow and the blood length for a range.** Marblestone's three
  numbers are a flow of 0.0097 s⁻¹ (ℓ_b 3.66 mm). On the range the design uses for ℓ_b
  (0.003 to 0.0154 s⁻¹, Hong's inputs) the sink is **11.7 to 60.2 mW g⁻¹ K⁻¹**, the tissue's
  own heat holds it **0.19 to 0.99 K** above arterial blood at 11.6 mW/g (0.17 to 0.85 K
  with Hong's own 10,383 W/m³), and 1 K spread evenly is **1.0 to 5.2 times** the tissue's
  own power, not 3.3. Either every heat figure carries the range, or all are given at one
  flow and the range stands beside them.
- **"Within 10 %" has two meanings in the pilot.** The rival's *temperature* is too high by
  the factor 1 + *a*/ℓ_b: within 10 % for *a* under 0.290 and 0.658 mm. Its *power for 1 K* is
  too low by *a*/(*a* + ℓ_b): within 10 % for *a* under 0.322 and 0.731 mm. The table column is
  the second, the 0.29 and 0.66 are the first. One definition, said in the sentence.
- **"2.6 times too hot" is the fast-flow figure only.** For the base taken as a sphere of
  radius 4.55 mm it is 2.57 at fast flow and **1.69 at slow flow**. Print both.
- **"A 0.1 mm sphere" is a radius.** Say radius every time.

Kinds of input: κ, ρ_b, c_b, ω and the 10,383 W/m³ are *inputs of Hong et al.'s simulation*;
1.05 g/cm³, 3.9 J g⁻¹ K⁻¹, 9.3 × 10⁻⁹ m³ g⁻¹ s⁻¹ and 0.0116 W/g are *inputs of Marblestone et
al.'s estimate*: all **[source, assumed there]** (round 3), none [source: measured]. 15 to
20 W, 1,500 g, 11 W/kg are a review's statements. The sphere, "size = radius", unbounded
uniform tissue, steady state, blood arriving at one fixed temperature, flow that does not
answer to warming, and pairing one paper's flow with another's conductivity are **[choice]**.

**R4. The barrier.** *E* = 1 − exp(−Π*S*/*F*) with *F* = 800/1,500 mL g⁻¹ min⁻¹: 0.0112 to
0.0225 % at 10⁻⁸ cm/s, 67.53 to 89.46 % at 10⁻⁴. Agrees. Vessels: 600 km in 1,200 cm³ is
500 mm per mm³; lines pointing every way cross a plane 250 times per mm², so the broad face
(0.8 mm²) meets 200. Counting the shank's whole surface (2.41 mm², *L*_V × surface ÷ 4) gives
**about 300**. The source's own 40 µm between capillaries gives 625 per mm² if they ran
parallel, the same order. Print "200 to 300, two ways of counting, human lengths applied to
a probe built for animals".

**R5. Three ways to lose units.** Dials tuned by simulation on arrays 5000–5004, finals on
5100–5119, same cells for every mechanism, a fifth mechanism added (cells thinned inside
50 µm, the review's wording). Medians over 20 arrays, 32 electrodes, exponent 2, spread 0.3:

| Mechanism (dial) | Share kept | Threshold (µV) | Median spike ÷ threshold [min, max] | Largest spike ÷ day one's [min, max] |
| --- | --- | --- | --- | --- |
| day one | 1.000 | 120 | 1.583 [1.539, 1.616] | 1.000 |
| dead zone, total (37.4 µm) | 0.154 | 120 | **1.129** [1.101, 1.148] | **0.070** [0.062, 0.088] |
| thinned inside 50 µm (85 % lost) | 0.159 | 120 | 1.569 [1.479, 1.693] | 0.402 [0.264, 0.495] |
| weaker spikes (× 0.290) | 0.152 | 120 | 1.569 [1.457, 1.650] | 0.290 |
| higher floor (× 3.45) | 0.152 | **414** | 1.569 [1.457, 1.650] | 1.000 |
| random loss (keep 0.155) | 0.154 | 120 | 1.615 [1.500, 1.755] | 0.376 [0.213, 0.558] |

- **The median "separates" the higher floor only because the threshold moved.** 652 µV is
  3.45 × 120 × 1.57. Divided by the threshold, the higher floor and the weaker spikes are the
  *same number on the same cells*. The simple rival here is **the level alone** (N3's
  no-sorting reading, N6's floor): it names the higher floor with no spike measured at all,
  and it is what the experimenter already holds, since the threshold is set from it.
- **What the amplitudes add is the dead zone**: median ÷ threshold 1.13 against 1.57, lowest
  in 20 of 20 arrays at exponents 1, 2 and 3; paired difference to weaker spikes −0.436
  [−0.459, −0.413] (95 % *t* interval), −0.152 [−0.168, −0.137] at exponent 1, −0.836 at
  exponent 3. At exponent 1 the worst cases are 0.046 apart at 32 electrodes and overlap at 4
  (19 of 20).
- **"Weaker and random cannot be told apart" fails as written.** On the largest spike the
  paired difference is −0.087 [−0.129, −0.044] and excludes zero in all four worlds: the
  inner stop caps the top, so thinning lowers the largest spike less than scaling does. A
  single array still cannot tell them (0.290 lies inside random's 0.213 to 0.558). Plan line
  B4 would have failed its own test.
- **A zone with fewer cells is not a dead zone.** Thinned inside 50 µm it looks like random
  loss (difference to weaker −0.006 [−0.040, +0.029]), not like the total zone.
- **"Nothing would be audible" is true only with no spread between cells.** Share of the
  day-one audible cells left by a *total* 50 µm zone at exponent 2: 0 at spread 0, **0.0046**
  at the design's own 0.3 (0.28 cells per electrode, about 9 on 32 wires), 0.055 at 0.45,
  **0.166** at 0.6. The spread is a [choice] with no source.
- **The simulated count is not a unit count.** This world has 55 to 61 audible cells per
  electrode on day one; Freire et al. report 72 units per session. N3's ledger already
  carries the source's own warning (a few hundred expected, a handful found).

### Changes, in order of weight

**1. Section 3 rests on what was published; the fibre model shows where our description
stops, and teaches no curve of its own.** (Their question 1: neither option as offered.)
- Cut from every part of the page, the labs and the summary: the 400 µm best spacing, "within
  10 % from 100 to 800 µm", "an 8-fold range", "loses half at 4 mm", the best sheath ratio
  0.50, the 10 to 11 µs per hop (a fit), section 4.3 and its Deeper part, plan lines A3, A4
  and A6's scoring along spacing, lab 1 as designed, drawing 2 as designed.
- What survives as [ours]: the similarity result (time per hop spread 7.5 % over a 40-fold
  range of size; I got 10.69 and 11.12 µs at 1 and 20 µm), as a check of derivation 4.1. Block
  at a very wide gap survives only if stage 2 finds it in the loaded versions too.
- The one figure of the model: speed at 329 µm ÷ speed at longer spacings for the bare node
  and for the node loaded × 10 and × 40 [choice], ratios only, no m/s (the loaded versions
  are not refitted). Its sentence: the same model gives +12 % or −8 % at 479 µm according to
  one number nobody measured for us, and no version gives the reported reduction. That is
  N1's third obligation with its number. No reason is offered for the gap.
- The verdict on "spacing hardly matters" comes from the paper's words, not from the model:
  it holds at and above the grown spacing ("flat maximum"; mutants at 479 µm
  "indistinguishable from controls") and fails below it ("\>50% reduction" at 329 µm).
  Opening, section 3, answer and closing table say both halves.
- Plan line A5 ("said beforehand: the chain goes the wrong way") is not a success line.
  Replaced below.
- Before printing: read the control's internode length and speed at 3 weeks on the page
  image (one browser tab, one attempt). If Figure 3 gives no number, print the paper's words
  only and compute no control hop time. Read which genotype owns 302.7 µm, 12.6 and 17.9 m/s
  and print that row. Say "mutant, 3 weeks" and "mutant, 16 weeks" beside 38.7 and 11.5 µs,
  and that age changed too. Preparation: acutely prepared quadriceps nerve; temperature not
  stated in what was read.
- "20 to 25 µs per hop at every size" joins a measured slope (cat) to a spacing a simulation
  assumed (115 diameters): it is [ours] on one [source: measured] and one [source, assumed
  there], said in two sentences, and not called a rule for grown fibres in general.

**2. No figure on this page is a safe limit.** (Their question 4; the coordinator's leaning,
tightened.)
- Allowed sentence form, and only this: "*Paper X* writes that *standard or guideline Y*
  sets *Z*", X named in the same sentence, the fragment in quotation marks, followed once by
  "we have not read Y". Section 5 opens with: **no standard was read by us.**
- The marker **[source: limit] is not used on this page**: it is kept for a row that reads a
  standard itself. These rows are marked **[source: as quoted by X]**.
- Not allowed: "the limit", "limits and their owners", "which limit binds", "allows",
  "within", "exceeds", "of their limit", "safe", "without damage". Section 5 is called by
  what it holds (figures others state, and who states them); the word *limit* is also N1's
  and N5's for an arm that reads the generator.
- Cut: Raducanu's device at "51 % and 64 % of their own simulated limits"; lab 2's "which
  listed limit is nearest"; "a 1 K limit allows 38 mW/g"; the arithmetic that tests 40 mW/cm²
  and 1.6 mW/g against our sphere (2.2 to 5.0 K; 0.042 K); "a factor of four between the
  strictest and the loosest" (a surface temperature in a test bath, a tissue rise, a heat
  flux, a power per gram and a design target are five different quantities); Marblestone's
  "~2°C without severe damage over a timescale of hours" (a claim about harm).
- The ISO sentence is printed only if the quoting paper is fully identified (authors, title)
  and only as its fragment, with "edition not known to us; not in that paper's reference
  list". The 1 °C of Raducanu et al. is "a design target they took from a paper we did not
  open", never a limit. The 40 carries its unit only through Marblestone's fragment: say so.
- Lab 2 shows a computed temperature rise and nothing else: no colour, no line, no figure of
  anybody's beside it.

**3. Every heat number is computed, and the page says so where it concludes.** One sentence
in section 4, section 6, the answer, the closing table and lab 2: every temperature here is
our arithmetic on other groups' model inputs, or another group's simulation; we found no
measured rise in tissue per milliwatt. Round 4: never "measured" of a simulation. Apply the
four faults of R3 (the sink as a range, one definition of "within 10 %", 2.6 and 1.7,
radius). The opposite simple rival is added: **blood only** (rise = power ÷ (sink × mass),
no conduction), so the size scale has a rival at each end and the two-term formula between.

**4. Section 8 is restated around what the simulation shows.**
- The count is the share of **the audible set** kept (N3's word), never "units": no sorter is
  run. "Units" is kept for Freire et al.'s counts. Day one's 55 to 61 audible cells per
  electrode stand beside their 72 per session.
- Three rivals, each in its best form, in the opening, section 8, the answer and the closing
  table: the count alone (ties by construction); **the level alone** (names the higher
  floor); count and level together (cannot name the dead zone). The amplitude readings are
  printed divided by the threshold. "652 µV" is not printed as evidence of anything.
- The dead zone becomes two mechanisms: total, and thinned (share lost as the dial). The
  page says that the review's "fewer neurons" is the second and that it looks like random
  loss here.
- "Cannot be told apart" becomes: not in a single array; on average the largest spike
  differs, because of the inner stop [choice].
- Plan line B5 (a rule that names the mechanism, and how many electrodes it needs) is a
  diagnostic method for long recordings and belongs to a later row: cut to a count of arrays.
  "Logs amplitudes and the floor from day one" is advice: say "untested on recordings".
- Freire et al.: add what a session pools (per rat, per array?), how many rats stand behind
  each of the three time points and whether they are the same animals, and that ± is SD. If
  the text read does not say, the page says "not stated in what we read". "So the count fell
  where the tissue looked preserved" becomes two reported observations of one study with no
  "so".
- **Their question 9 (N3's 35.4 µm against a 50 µm zone).** Not a contradiction between two
  numbers: it needs three assumptions at once (the loss is total, the zone is 50 µm, cells do
  not differ in loudness), and the first and third are ours. Print it as an open point with
  the three shares (0, 0.0046, 0.166 at spreads 0, 0.3, 0.6), the review's own word "fewer",
  and Freire et al.'s "limited neuronal loss". Say that the three cannot all be general. Do
  not pick a calibration, and do not tune the spread to reach 11 of 72.
- N3 is not closed and its own table also carries a listening radius of 28.7 µm (filtered).
  Rounds 4 and 6: this row prints its world's numbers as its own [choice], "taken from N3's
  design", and links.

**5. Sources.**
- Printed nowhere until re-opened and returned as a quoted fragment or seen on the page
  image: 5.7 and 4.6 (row 1), the cortical speeds (row 7). Row 7's re-opening is missing from
  the list in section 7: add it. If row 1 cannot be read, the fallback of question 3 stands
  (fit to the 40.44 m/s of a published simulation, called a copy of a model) and the page
  loses "20 to 25 µs".
- **"4.6 × D − 3" is in `p4_budget.py` and in no ledger row.** With the [choice] 0.6 √D_a it
  produces "N under 1 at 0.76 µm": a crossover of wrapped and unwrapped speed, which is the
  claim of Hartline & Colman (refused, dropped) rebuilt from an unsourced intercept. Cut the
  0.76 µm and the table's small end. The crossover may be stated only as Ronzano et al.
  state it (row 4). What stays of the multiplier is the derivation: the ratio goes as √D, so
  a fixed multiplier is within 10 % only between D₀/1.21 and 1.21 D₀. The values 13 and 38
  are printed, if at all, as "with a [choice] constant".
- Wu et al. 2012: **the source stands.** The ledger shows a server error at one text service
  and then the paper's ordinary host; no bot check and no refusal on that paper anywhere in
  the ledger or in `neuro-terms.md`; PMC also served it to me in one request. Record the
  sequence in row 3 as it is, and add my request.
- Dropped sources: Wolf 2008 is leaned on only through two papers that quote it, which is
  allowed in the sentence form of change 2 and in no arithmetic. Hartline & Colman: see
  above. Chestek et al.: nothing leans on it; "weaker spikes" is a [choice] mechanism and the
  page says no measured amplitude-against-time figure was read. eCFR and fcc.gov: nothing.
  Hodgkin & Huxley 1952: untouched and uncited; the node is "a switch that takes a time" and
  the link out is a catalogue title.
- Row 11's paper needs its authors and title. Row 12's "1 °C" is Kim et al. 2007 unopened.
  "About half the cells" and "never fire" need a passage or other words.

**6. Rivals, each in its best form, in the opening, its section, the answer and the closing
table.** Speed across sizes: the published slope × diameter; the fixed multiplier; **the
multiplier repaired with √D** (one line, from 4.2). Speed across spacing: "spacing hardly
matters" and "a fixed time per hop" (speed ∝ spacing), both judged on the paper's words.
Heat: conduction only and blood only. Barrier: "it arrives with the blood", and the size
rule the source itself quotes and contradicts (under 500 Da; "98% … do not cross"). Section
8: as in change 4.

**7. Words** (rulings in `neuro-terms.md`, round 5). Not raised by the author and to be
changed: *the chain* (N1's), *the size ladder* (N2's), *the bill* (N5's), *limit* (N1's and
N5's), *units* for audible cells (N3's), *r* and *c* in 4.1 (round 3: *r* is electrode to
cell only), two symbols *f* and *F* for one flow, Δ*T* beside a threshold *T* that this same
page raises.

**8. The world.** Round 6 has settled the pond against N6's jar. Two things remain. (a)
Section 3 and N4's block still speak of N6's roof-top hives: withdrawn; the list holds the
jar. (b) **A pond is already a world elsewhere**: M8's newts and the pond count
(`siamese.jsx`, "our pond") and the duck's pond in `rl-representation.jsx`. N6 gave up the
hives on exactly that ground. For the coordinator: either the pond stands because its four
objects (stones, stream, grille, film) appear in neither lesson, or the place becomes a
brook (stones and running water belong there; the still pond is then the conduction-only
rival; no topic file uses the word). The pond's exact answers were recomputed and are right
(209.3 and 60 W/K; 0.223 and 1.114 K; 13.0 and 58.1 h). The film: let it grow on something
that watches the fish (a window, a camera's glass) instead of a thermometer. Then one count
of fish seen falls for three reasons the reader can picture (fish gone from near the glass,
a film on the glass, murkier water), which is section 8, and the jar keeps the thermometer.

**9. One lesson, four answers.** Keep it one lesson. Give the four sections one shape: the
number with its unit and kind; who sets it; where "tissue is uniform passive material" is
good enough and where it stops. Three labs, not four (the stones lab goes with change 1).
Not re-taught: N3's amplitude law is used in one sentence and linked; the device's side of
heat stays with the wireless row (no power budget of any device is compared with anything);
methods for long recordings stay with their rows.

**10. Practice.** Item 2's answer can be read off the table (2.5 mm is already 27.5 % at
slow flow) and off lab 2; item 3's off lab 3 if its sliders reach 3 × 10⁻⁶ cm/s and
150 cm²/g. Ask each the other way round, outside the sliders' range, or change the lab.
Item 4: the formula gives 1/8, the simulated world with its inner stop gives 0.118: say
which is asked. Items 1, 5 and 6 are clear of the body. Search again after the changes.

**Their question 2** (a switch with a fitted time of about 2 µs): enough, with "a fit, far
shorter than any gate" in the sentence, and no speed in m/s printed from it except the fit
target itself. **Question 5** (no measured heating): none is needed; change 3 says so on the
page. **Question 8** (stones for speed, a stream for heat): one place, four objects, one
per number, is one world.

### Success lines fixed for stage 2

Part A is deterministic: plain values. Part B: medians over the 20 fresh arrays 5100–5119,
paired 95 % *t* intervals over the same arrays, dials tuned on 5000–5004 only.

| Line | Fixed beforehand | Reviewer's value |
| --- | --- | --- |
| A1 | time per hop, axon 0.5 to 20 µm at fixed proportions: largest ÷ smallest − 1 at most 10 % | 7.5 % (pilot) |
| A2 | mouse-sized fibre, bare node: speed(329) ÷ speed(*L*) at least 1.05 for every *L* in 479, 600, 700, 1,000 µm | 1.116, 1.313 |
| A3 | same, load × 40: at most 0.95 for every such *L* | 0.922, 0.880, 0.881 |
| A4 | same, load × 10: between 0.95 and 1.12 (the model does not decide) | 0.981, 1.012, 1.103 |
| A5 | no version, slower switch included, below 0.75 | lowest 0.824 |
| A6 | 10 µm fibre: best spacing 250 to 600 µm bare; 800 µm or more at load × 10 | 400; 1,150 |
| A7 | every printed ratio moves under 1 % with 8 compartments and with half the step; block at 14 mm checked in all three versions and printed as found | 0.01 % (step) |
| B1 | median share kept, each of five mechanisms: 0.153 ± 0.02 | 0.152 to 0.159 |
| B2 | dead zone − weaker, median ÷ threshold: interval wholly below −0.30 (exponent 2), below −0.10 (exponent 1) | [−0.459, −0.413]; [−0.168, −0.137] |
| B3 | higher floor − weaker, median ÷ threshold: exactly 0; threshold × 3.2 to 3.7 | 0; 3.45 |
| B4 | weaker − random, median ÷ threshold: interval inside ± 0.10 | [−0.089, −0.016] |
| B5 | weaker − random, largest ÷ day one: interval wholly inside −0.15 to −0.02; and the count of arrays in which random lies below weaker printed with its interval | [−0.129, −0.044] |
| B6 | thinned − weaker, median ÷ threshold: interval inside ± 0.10 | [−0.040, +0.029] |
| B7 | dead zone lowest median ÷ threshold among dead, weaker, floor, random: at least 18 of 20 arrays at 32 electrodes for exponents 1, 2, 3; the count at 4 electrodes printed with its interval | 20, 20, 20; 19 at exponent 1 |
| B8 | total 50 µm zone, share left at spreads 0, 0.3, 0.6: 0; 0.002 to 0.010; 0.12 to 0.21 | 0; 0.0046; 0.166 |
| C | every "within / under / at most" number against the unrounded value: 0.290 and 0.658 mm; 2.57 and 1.69; 11.7 and 60.2 mW g⁻¹ K⁻¹ | as given |

A line that fails is printed as failed with its value; the sentence that rested on it is
rewritten before the page is built, and the failure stays in the provenance.

### Computing limit

18 processor minutes set for this row; 5 booked by the two authors. **Stage 2: at most 8
more (13 of 18 in all); stop and ask at 14.4.** The loaded versions conduct slowly and cost
most: my 36 loaded speeds took 89 s with the implicit solver, and `chain.py`'s explicit step
would take far longer or hit its own step cap. Time the first loaded speed before queueing
the rest; no call holds a slot over 10 minutes. Cut written down now if part A overruns:
drop load × 10 with the slower switch, then the 1,000 µm column.

---

## Rework after the design review (stage 2 entry, 26 December 2026)

**This section rules.** Where sections 1 to 15 above differ from it, they are superseded and
are kept only as the record of what stage 1 proposed. Changes 1 to 5 of the review and the
coordinator's rulings are entered here before anything is built. Nothing below departs from
a ruling except the two points under "For the coordinator", which are reported, not decided.

### R0. Words, as ruled in round 5

*the fibre model* (was "the chain"); *the size scale* (was "the size ladder"); *the tissue's
own power* (was "the bill"); *a stated figure* (never "the limit"); *the audible set* for our
simulated count, *units* only for a study's sorted counts; axial resistance and sheath
capacitance per length are named in words (*R_a*, *C_s* if a symbol is needed); one symbol
*F* for blood flow; a temperature rise is **Δ*T_K*** (K), "the temperature rise" in running
text; no symbol for a weakening factor ("every spike × 0.29"); *a dead zone* (every cell
inside lost) and *a thinned zone* (a share lost) are two things. Rivals by what they compute:
*conduction only*, *blood only*, *the unchanging recording*, *arrives with the blood*, *the
fixed multiplier*, *spacing hardly matters*, *a fixed time per hop*; "the no-cells picture"
for the family. Markers: [source: measured], [source: model], [source, assumed there],
**[source: as quoted by X]**, [choice], [ours]. **[source: limit] is not used on this page.**

### R1. The world: the brook

A brook runs along the bottom of the garden; there are fish in it. Four objects, one per
number: **stepping stones** across it (a hop takes a time); **the running water**, which
carries heat off through the whole volume (the still pool beside it is the conduction-only
rival: there heat leaves only through the surface); **a grille** where the brook comes in
under the fence (what passes; lifting it); and **a glass box sunk in the bank for watching
the fish**, whose pane films over in weeks. The count of fish seen through the pane can fall
for three reasons the reader can picture: fish gone from near the glass, a film on the glass,
murkier water. The thermometer is N6's and is not used. No pond, no hives. Exact answers,
recomputed by the reviewer and unchanged: stones 0.4, 0.6, 0.8, 1.0 m apart at 0.8 s a hop
give 0.50, 0.75, 1.00, 1.25 m/s; a flow of 0.05 L/s carries 209.3 W per kelvin, the surface
of a still pool of 6 m² 60 W/K; a 60 W heater warms the water by 0.223 K in the brook and
1.0 K in the still pool; 300 W by 1.114 K and 5.0 K; settling 13.0 h and 58.1 h for 3,000 L.
All [choice]. Where the world stops: stones do not move apart as the walker grows, and the
film on glass is not alive.

### R2. Sources re-opened on 26 December, stage 2 (one request each)

| Row | Outcome |
| --- | --- |
| 3, Wu et al. 2012 (PMC, served) | The two sentences were returned whole, in order. **Who owns which number:** at 3 weeks, "(8.5 ± 0.5 ms−1 and 12.6 ± 1.1 ms−1, ΔPDZ-Prx and Prx−/− mice respectively, n ≥ 8, p = not significant)" and "(328.7 ± 2.4 μm and 302.7 ± 3.9 μm, ΔPDZ-Prx and Prx−/− mice respectively, n ≥ 5, p < 0.05)"; at 16 weeks "(41.6 ± 1.5 ms−1 and 17.9 ± 1.9 ms−1, ΔPDZ-Prx and Prx−/− mice respectively, n ≥ 6, p < 0.0001)", and "by 6 weeks, control nerves had reached their maximum conduction velocity of around 40 ms−1". **Control internode length and speed at 3 weeks: not in the text**; Figure 3 is a chart, and a bar's height is not a number we print. No control hop time is computed. Sequence recorded: Europe PMC text service 500, then PMC served (author); PMC served (reviewer); PMC served again (author, this request) |
| 1, Arbuthnott et al. 1980 (PMC) | **[refused] now — browser check.** Dropped, no other route. **5.7 and 4.6 are printed nowhere.** A second paper said to use Waxman & Bennett's slope (link.springer.com, 10.1007/s00429-017-1384-4) answered 503 twice at the same address and is dropped too. **The page has no measured slope of speed against diameter and loses "20 to 25 µs per hop".** |
| 7, Budd & Kisvárday 2012 (Frontiers, served) | Now [frag], whole sentences: intrinsic corticocortical axons "(0.1–1.0 μm)", "the majority of their arbor length composed of unmyelinated branches"; extrinsic "~1–3 μm in macaque", "most are myelinated"; "the conduction velocity of intracortical axons is generally reported as slower (0.1–0.6 m/s, …) than extrinsic corticocortical pathway axons (>1 m/s, …)" |
| 11, the ISO sentence | Quoting paper now identified: Li Y-T, Yang L-Y, Hsu W-T, Peng C-W (2020), "Designing and Implementing an Implantable Wireless Micromanometer System for Real-Time Bladder Pressure Monitoring: A Preliminary Study", *Sensors* 20(16):4610, §2.3: "To ensure safety, international standard ISO 14708-1 specifies that the outer surface of an implantable part of an active implantable medical device shall not exceed 39 °C in a test ambient temperature of 37 °C." Printed only in the ruled form |
| 16, Freire et al. 2011 (PLOS, served) | "On average, 72±21 (mean±SD) neuronal units per session were chronically recorded in each animal"; 24 rats; weekly sessions of at least 30 minutes; at most 4 units sorted per channel; four survival groups for histology (1–2, 3, 4–5, ≥6 months; n = 4–5 by group). **Not stated in what we read:** how many rats stand behind each of the three counts, whether they are the same animals, and whether the SD is over animals or sessions |
| 15, Campbell & Wu's 48 % and 24 % | not re-opened; **not used** |

"About half the cells" and "never fire" had no passage: the opening says "the cells that are
not neurons" and makes no count.

### R3. Section 3, rebuilt on the paper's words (change 1)

What the page says about speed, in this order:

1. A wrapped fibre conducts in hops; **time per hop = spacing ÷ speed**, worked on Wu et
   al.'s mouse quadriceps nerves [source: measured; acutely prepared nerve; temperature not
   stated in what we read]:

   | Animal, age | Spacing (µm) | Speed (m/s) | Time per hop (µs) [ours] |
   | --- | --- | --- | --- |
   | ΔPDZ-Prx mutant, 3 weeks | 328.7 ± 2.4 | 8.5 ± 0.5 | 38.7 |
   | periaxin-null, 3 weeks | 302.7 ± 3.9 | 12.6 ± 1.1 | 24.0 |
   | ΔPDZ-Prx mutant, 16 weeks | 479 | 41.6 ± 1.5 | 11.5 |

   The first and third rows are **the same mutant at 3 and at 16 weeks**: the animal grew,
   so age and spacing changed together. The second row is the one that decides how the
   sentence may be worded: at 3 weeks the nerves with the *shorter* internodes were not the
   slower ones (12.6 against 8.5 m/s, "p = not significant"). ± is SEM. The periaxin-null
   nerve also demyelinates ("extensive demyelination"), so it is not a clean test either.
2. What the paper compares: mutant against control at 3 weeks, "a >50% reduction in
   conduction velocity", "at a time when g ratios and axon diameters were normal"; by
   16 weeks the mutant is "indistinguishable from controls"; the prediction it tests is that
   speeds "should increase as internodal distances lengthen until a “flat maximum” is
   reached". The control's numbers at 3 weeks stand only in a chart and are not printed.
3. **Verdict on the two spacing rivals, from the paper's words only.** *Spacing hardly
   matters* holds at and above the grown spacing (the published "flat maximum"; mutants at
   479 µm indistinguishable from controls) and fails below it (the reported reduction at
   329 µm). *A fixed time per hop* (speed ∝ spacing) fails on the table itself: 11.5 to
   38.7 µs. Both halves stand in the opening, section 3, the answer and the closing table.
4. Why speed goes with diameter: derivation 4.1 (axial resistance × sheath capacitance ×
   spacing² does not change when every length is scaled together), Scurfield & Latimer's
   model sentence "the velocity scales linearly with fiber diameter" [source: model], and
   our similarity result [ours]: time per hop spreads by 7.5 % over a 40-fold range of size.
   No m/s from the model, no microseconds from the model (10 to 11 µs was a fit).
5. *The fixed multiplier*: derivation 4.2 only. The ratio of wrapped to unwrapped speed goes
   as √*D*, so a multiplier taken at *D*₀ is within 10 % only from *D*₀/1.21 to 1.21 *D*₀;
   *the multiplier repaired with √D* is the one-line fix. No 13, no 38, no 0.76 µm, no
   crossover of our own: the crossover is stated only as Ronzano et al. state it (myelin
   from about 1 µm in peripheral nerve, 0.4 µm centrally, predicted useful from 0.2 µm).
   **No published slope × diameter rival: no slope could be read.** Measured ranges that
   can be printed: unwrapped intracortical axons 0.1–1.0 µm at 0.1–0.6 m/s, wrapped
   long-range ones about 1–3 µm at over 1 m/s (Budd & Kisvárday, a review's ranges).
6. **Where our description stops** (one figure, ratios only). The fibre model's speed at
   329 µm ÷ its speed at longer spacings, mouse-sized fibre, for the bare node and for the
   node loaded with 10 and 40 times its capacitance and no extra channels [choice]. Its
   sentence: the same model says shorter is faster or shorter is slower according to one
   number nobody measured for us, and no version reaches the reported reduction. No reason
   is offered for the gap. Why short internodes are slow belongs to *Cable Theory and
   Multicompartment Neuron Models*.

Gone from the page, the labs, the answer and the summary: the 400 µm best spacing, "100 to
800 µm", "8-fold", "half at 4 mm", sheath ratio 0.50, 10 to 11 µs per hop, section 4.3 and
its Deeper part, lab 1, drawing 2, old plan lines A2 to A6, "20 to 25 µs", every use of 5.7
and 4.6, "4.6 × D − 3" and everything built on it.

### R4. Stated thermal figures (change 2)

Section 5 is headed **"Figures others state, and who states them"** and opens: **no standard
was read by us.** Only this sentence form, the quoting paper in the sentence, the fragment
in quotation marks, "we have not read *Y*" once per *Y*:

- Li et al. (2020) write that "international standard ISO 14708-1 specifies that the outer
  surface of an implantable part of an active implantable medical device shall not exceed
  39 °C in a test ambient temperature of 37 °C". We have not read ISO 14708-1; its edition
  is not known to us and it is not in that paper's reference list.
- Marblestone et al. (2013) write that Wolf (2008) uses "upper limits of 2°C temperature
  change, 40 mW/cm2 heat flux from the surface"; Miziev et al. (2024) write "a 2°C
  temperature increase, a 40 heat flux, and a 1.6 mW/g power dissipation are reasonable
  limits for implanted devices" (the 40 has no unit in their sentence; it carries one only
  in Marblestone et al.'s fragment). We have not read Wolf (2008).
- Raducanu et al. (2017) took 1 °C as a design target for a probe left in for long, from a
  paper we did not open (Kim et al. 2007).
- Miziev et al. (2024) also write "less than 0.5°C".

These are a surface temperature in a test bath, a tissue rise, a heat flux, a power per gram
and a design target: five different quantities, so no ratio between them is formed. **No
arithmetic uses any of them; no device is set against any of them; lab 2 shows a computed
rise and nothing else; nothing is called safe, allowed, within or exceeded.** Cut: 51 % and
64 %, "nearest limit", "a 1 K limit allows", "a factor of four", "~2°C without severe
damage", the flat-face and per-gram tests. Raducanu et al.'s 4.5 mW and 45 mW are printed
as what they are: another group's finite-element result for a 1 °C rise of their probe
[source: model], beside our size scale.

### R5. Heat is computed (change 3)

One sentence in sections 4 and 6, the answer, the closing table and lab 2: **every
temperature here is our arithmetic on other groups' model inputs, or another group's
simulation; we found no measured rise in tissue per milliwatt.** Inputs are [source, assumed
there]: κ 0.528 W m⁻¹ K⁻¹, blood 1,060 kg/m³ and 3,840 J kg⁻¹ K⁻¹, perfusion 0.003 to
0.0154 s⁻¹, 10,383 W/m³ (Hong et al.'s simulation, Table 1 on the page image); 0.0116 W/g
and a flow equal to 0.0097 s⁻¹ (Marblestone et al.'s estimate). The sphere, "size = radius",
unbounded uniform tissue, steady state, blood arriving at one temperature, flow that does
not answer to warming, and pairing one paper's flow with another's conductivity are
[choice].

- **Sink and blood length on the same flow range:** 11.7 to 60.2 mW g⁻¹ K⁻¹ and 6.58 to
  2.90 mm for 0.003 to 0.0154 s⁻¹ (38.1 and 3.66 mm at 0.0097 s⁻¹). The tissue's own power
  holds it 0.19 to 0.99 K above arterial blood at 11.6 mW/g on that range.
- **One definition of "within 10 %", said in the sentence:** conduction only gives a
  *temperature* too high by the factor 1 + *a*/ℓ_b, within 10 % for a radius under 0.290 mm
  (fast flow) or 0.658 mm (slow flow).
- For the base taken as a sphere of radius 4.55 mm conduction only is **2.57 times too hot
  at fast flow and 1.69 at slow flow**.
- **Radius** is said every time.
- **Blood only** is added as the rival at the other end: rise = power ÷ (sink × mass of the
  sphere), no conduction. The size scale shows conduction only, blood only, and the two-term
  formula between them.

### R6. Section 8 (change 4)

- Our count is **the share of the audible set kept**. "Units" is used only for Freire et
  al.'s sorted counts. The step from audible cells to units is unmodelled, and the page
  says so with day one's audible cells per electrode beside their 72 units per session.
- Mechanisms: a dead zone, a thinned zone inside 50 µm, weaker spikes, a higher floor,
  random loss; dials tuned on arrays 5000–5004 to keep 11/72, finals on 5100–5119.
- Three rivals in their best form: **the count alone** (ties by construction); **the level
  alone** (names the higher floor, because the threshold is set from it); **count and level
  together** (cannot name a dead zone). Amplitudes are printed **divided by the threshold**;
  what they add is the dead zone. No amplitude in µV is printed as evidence.
- The review's "fewer neurons" is a thinned zone, and here it reads like random loss.
- Weaker spikes and random loss: not told apart in a single array; on average the largest
  spike differs, because of the inner stop [choice]. Both tests printed.
- No rule that names the mechanism; only counts of arrays. "Log amplitudes and the floor
  from day one" is advice **untested on recordings**, said so.
- Freire et al.: two reported observations of one study, no "so"; what is not stated is
  said (R2).
- The open point, printed with its three assumptions (the loss is total, the zone is 50 µm,
  cells do not differ in loudness): share of day-one audible cells left by a total 50 µm
  zone at spreads 0, 0.3, 0.6; the review's own word "fewer"; Freire et al.'s "limited
  neuronal loss". The three cannot all be general. No calibration is picked, no spread tuned.
- This world's numbers (300,000 cells/mm³, 60 µV at 50 µm, exponent 2, threshold 120 µV)
  are printed as this row's own [choice], "taken from N3's design", with a link.

### R7. The page's shape (changes 6, 9, 10)

One lesson, one question, four answers. Each of the four sections has the same three parts:
*the number, its unit and its kind; who sets it; where "tissue is uniform passive material"
is good enough and where it stops.* **Three labs:** (1) heat: radius, power and flow → the
computed temperature rise, with conduction only and blood only beside it, nothing else;
(2) the barrier: permeability and wall area → one-pass share; (3) why did the count fall:
choose a mechanism, read count, level and median ÷ threshold. No stones lab.

Rivals, each in the opening, its section, the answer and the closing table: speed across
sizes — the fixed multiplier, the multiplier repaired with √D; speed across spacing —
spacing hardly matters, a fixed time per hop; heat — conduction only, blood only; barrier —
arrives with the blood, and the size rule the source quotes ("MW < 500 Da") beside its "98%
of all small molecules do not cross"; section 8 — the count alone, the level alone, count
and level together.

Practice, repaired: item 2 asks the other way round and outside lab 1's range (which radius
makes conduction only 50 % too hot at the middle flow?); item 3 uses a wall area outside
lab 2's slider; item 4 says which is asked: the formula (exponent 1, threshold doubled),
not the simulated world. Items 1, 5 (the brook) and 6 as before; item 1 no longer uses
20 µs (it asks for the time per hop of a named row instead). All searched again in page,
outputs, lab states and labels.

### R8. The frozen plan (written before any final run)

Programs: `fibre.py` (implicit solver, written by me; cross-checked against the explicit
`pilots/chain.py`), `audible.py`, `budget.py` (closed form), `make_results.py` →
`results.json`; `check_claims.py`. The switch time is **2.125 µs, held as in the pilots and
the review** (the success lines were fixed at that value). Four compartments per internode,
step 20 ns; every printed ratio repeated with eight compartments and with 10 ns.

Part A, deterministic. Part B: medians over the 20 fresh arrays 5100–5119, paired 95 % *t*
intervals over the same arrays, dials tuned on 5000–5004 only; exponent 2 and spread 0.3
unless said. Part C: closed form, unrounded.

| Line | Fixed beforehand | Reviewer's value |
| --- | --- | --- |
| A1 | time per hop, axon 0.5 to 20 µm at fixed proportions: largest ÷ smallest − 1 at most 10 % | 7.5 % |
| A2 | mouse-sized fibre, bare node: speed(329) ÷ speed(*L*) at least 1.05 for every *L* in 479, 600, 700, 1,000 µm | 1.116, 1.313 |
| A3 | same, load × 40: at most 0.95 for every such *L* | 0.922, 0.880, 0.881 |
| A4 | same, load × 10: between 0.95 and 1.12 | 0.981, 1.012, 1.103 |
| A5 | no version, switch 8 times slower included, below 0.75 | lowest 0.824 |
| A6 | 10 µm fibre: best spacing 250 to 600 µm bare; 800 µm or more at load × 10 (checked, **not printed on the page**) | 400; 1,150 |
| A7 | every printed ratio moves under 1 % with 8 compartments and with half the step; block at 14 mm checked in all three versions and printed as found | 0.01 % |
| B1 | median share kept, each of five mechanisms: 0.153 ± 0.02 | 0.152 to 0.159 |
| B2 | dead zone − weaker, median ÷ threshold: interval wholly below −0.30 (exponent 2), below −0.10 (exponent 1) | [−0.459, −0.413]; [−0.168, −0.137] |
| B3 | higher floor − weaker, median ÷ threshold: exactly 0; threshold × 3.2 to 3.7 | 0; 3.45 |
| B4 | weaker − random, median ÷ threshold: interval inside ± 0.10 | [−0.089, −0.016] |
| B5 | weaker − random, largest ÷ day one: interval wholly inside −0.15 to −0.02; count of arrays in which random lies below weaker printed with its interval | [−0.129, −0.044] |
| B6 | thinned − weaker, median ÷ threshold: interval inside ± 0.10 | [−0.040, +0.029] |
| B7 | dead zone lowest median ÷ threshold among dead, weaker, floor, random: at least 18 of 20 arrays at 32 electrodes for exponents 1, 2, 3; the count at 4 electrodes printed with its interval | 20, 20, 20; 19 |
| B8 | total 50 µm zone, share left at spreads 0, 0.3, 0.6: 0; 0.002 to 0.010; 0.12 to 0.21 | 0; 0.0046; 0.166 |
| C | unrounded: 0.290 and 0.658 mm; 2.57 and 1.69; 11.7 and 60.2 mW g⁻¹ K⁻¹ | as given |

A line that fails is printed as failed with its value; the sentence resting on it is
rewritten before the build, and the failure stays in the provenance.

**Computing.** Booked so far 5 of 18 minutes. Stage 2: at most 8 more; stop and ask at 14.4.
The first loaded speed is timed before the rest is queued; no call holds a slot over ten
minutes. Cuts, in order, if part A overruns: load × 10 with the slower switch, then the
1,000 µm column.

### Stage 2 outcome (26 December 2026)

**Ledger additions.** Row 1 (Arbuthnott, Boyd & Kalu 1980): second request to PMC on
26 December answered with a browser check: **[refused]**, unread, not tried again. Row 1b,
a **different document** and not another copy of Arbuthnott: Brain Struct Funct 222:3025
(2017), doi 10.1007/s00429-017-1384-4, said by a search result to apply Waxman & Bennett's
slope; link.springer.com answered 503 twice at the same address: **dropped**, not tried
again, nothing from it is used. Row 3 (Wu et al.): served a third time; both genotypes'
sentences read whole. Row 7 (Budd & Kisvárday): re-opened, now [frag]. Row 11: quoting paper
identified (Li, Yang, Hsu & Peng 2020). Row 16 (Freire et al.): re-opened for what a session
pools; three things "not stated in what we read".

**Coordinator's rulings on the two reported points:** both accepted. No measured slope is
printed and the page says so where a reader expects the rule; the switch time is a [choice],
no fit was made, and only ratios are printed.

**Success lines.** A1 to A6, B1 to B8 and C hold; **A7 failed** (bare node, 1,000 µm, eight
compartments: 1.03 % against 1 %; all others under 0.7 %), and its 14 mm half is **not
settled** (stopped by its process id after 208.5 s of processor time; the part is removed
from `fibre.py`; no sentence about block is on the page, in the practice or in a lab).
Values in `make_results.py`'s output and on the page under "Run it yourself". The page
counts sixteen lines, fifteen holding.

**Processor time.** Stage 2: 2.9 (timing) + 1.1 (S) + 84.6 (M) + 104.0 (R) + 212.5 (B, of
which 208.5 for the unsettled run) + 3.9 (audible) + under 1 (budget) = 6.8 minutes; three
runs of `check_claims.py` at about 5 s each. In all about 12.1 of 18 minutes, under the
13 allowed.

### For the coordinator (reported, not decided)

1. **Row 1 could not be re-read** (PMC bot check), so the fallback "fit to the 40.44 m/s of
   a published simulation" would apply. I have not refitted: the success lines A1 to A7 were
   fixed at 2.125 µs, the page prints ratios only, and I cannot read which fibre gave
   40.44 m/s. The switch time is therefore printed as a [choice] ("far shorter than any
   gate"), with no fit claimed and no m/s printed from the model at all.
2. **The page has no measured speed-against-diameter slope.** Section 3 rests on Wu et al.'s
   table, the paper's words, two ranges from a review, one model sentence and derivation 4.1.

## Drawing plan (full pass, Dec 2026)

Every object, structure, process, setup and relationship the page names, the kinds of view it needs (thing, cut-away, zoom, process, context, flow, timeline, scale, comparison, map, data plot), what draws it now, and what was added. Maths and data plots are marked separately at the end.

| Named on the page | Views it needs | Drawn now | Added in this pass |
| --- | --- | --- | --- |
| Neuron, axon, the four kinds of non-neuronal cell in one neighbourhood | thing; context | TissueFigure (neuron, three wrapped axons, oligodendrocyte, astrocyte with end-foot on a capillary, pericyte, resting and reacting microglia beside a silicon shank; inset peripheral fibre with Schwann cells) | none needed |
| Wrapped fibre: Schwann cell, oligodendrocyte, myelin, node, paranode loops, internode, spacing L | thing; cut-away (longitudinal and cross-section); process (one hop) | MyelinFigure (side view with cut-away to the turns and paranodal loops; cross-section with spiral, Schwann nucleus, Dₐ and D) | none needed |
| Why speed goes with size: a fibre scaled up in every length; unwrapped against wrapped conduction | comparison / changed case; process (hops against continuous creep) | none: the scaling argument and the fixed multiplier were in words only | **ScalingFigure**: an unwrapped axon (event creeps), a wrapped fibre (hops of time t over L), the same fibre ×2 in every length (hops of the same t over 2L); placed directly after the scaling paragraph, walked through in the next paragraph, referred back to in the fixed-multiplier bullet |
| The fibre model (nodes as switches, compartments, node load) | thing (as a circuit) | FibreModelFigure | none |
| Mouse nerves of Wu et al. (mutant, periaxin-null, normal) | comparison (spacing and speed) | HopFigure (time per hop, data plot) and the table; the normal mice at 3 weeks are now a table row read by eye from the paper's Figure 3 | none (the scale comparison of the three spacings is drawn in Action Potential Propagation's TeasedFigure, the lesson that owns that question) |
| Heat source in tissue: conduction and blood carrying heat off; blood length ℓb | thing (schematic sphere); flow | SphereSketch inside SizeScaleFigure | none |
| Capillary wall of the brain: endothelial cells, tight junctions, basement membrane, pericyte, astrocyte end-feet; three routes; a leaky wall elsewhere | cut-away (cross-section); flow (routes); comparison | BarrierFigure | none |
| Blood giving up a molecule along one vessel | flow; process | VesselFigure | none |
| A silicon shank among capillaries (vessels in its path) | scale; context | ShankFigure | none |
| Tissue response around an implanted wire over weeks | timeline; process | TissueResponseFigure (four panels and the unit counts) | none |
| The simulated audible set around an electrode and the five ways of losing it | process; comparison | LossPanelsFigure | none |
| Monkey Utah-array recordings (Chestek et al., new text) | context | none | none: the text needs only the measured decline, not the array's form; a Utah array is drawn in the module's interface lessons |
| **Data plots and mathematics** (not drawings of a thing) | | HopFigure, RatioFigure, SizeScaleFigure plot, OnePassFigure, MechanismFigure; HeatLab, BarrierLab, CountLab | — |

## Source re-reading used in this pass (29 Dec 2026)

Source log, route and date (findings: scratchpad unread-sources/findings/neural-cell-biology-…md):
- Arbuthnott, Boyd & Kalu 1980, J Physiol 308:125, PMC1274542: abstract read in Claude in Chrome on PMC, 29 Dec 2026. CONFIRMS ledger row 1 with an attribution correction: 5.7 × outer diameter (groups I, alpha) and 4.6 × (II, III, gamma) are Boyd & Kalu 1979's speeds, used by Arbuthnott et al. Restored on the page as "[source: Boyd and Kalu 1979, measured, as used by Arbuthnott and colleagues 1980]". The "no measured slope" sentences (opening, section 2, closing table) are replaced. The 20 to 25 µs per hop is recomputed as ours at 115 fibre diameters per internode (115 ÷ 5.7 = 20.2 µs, 115 ÷ 4.6 = 25.0 µs).
- Koestinger et al. 2017, Brain Struct Funct 222:3025, PMC5585309: read in Chrome on PMC (Springer 503), 29 Dec 2026. ADDS Waxman & Bennett's 5.5 m/s per µm, as quoted.
- Scurfield & Latimer 2018, PLoS ONE 13:e0191106, PMC5766232: read again in Chrome with the equations, 29 Dec 2026. CONFIRMS row 2; identifies the 40.44 m/s fibre (10 µm, internodes 1,150 µm); ADDS 31.91 m/s with halved internodes and the "6 m/s per µm" scale factor ("does vary"). 1,150 ÷ 40.44 = 28.4 µs per hop [ours].
- Chestek et al. 2011, J Neural Eng 8:045005, PMC3644617: read in Chrome on PMC, 29 Dec 2026. ADDS spike amplitude −2.4 % a month (three longest implants), −37 % in the first 2 months in two arrays of one animal; decoding from threshold crossings mostly uncorrelated with amplitude (3 of 4 arrays). Added to section 5 and the closing table.
- Wolf 2008, NCBI Bookshelf NBK3932: whole chapter read in Chrome, 29 Dec 2026. ADDS the trio (2 °C, 40 mW/cm², 1.6 mW/g SAR) "valid for most tissues in the body", traced in the chapter to AAMI (1–2 °C), muscle heating studies around artificial hearts (2 °C, 40 mW/cm²) and the SAR rule (1.6 mW/g), with Wolf's caveat that no similar work exists for nervous tissue. The "as quoted by Marblestone and Miziev" bullet is replaced by Wolf's own words.
- 47 CFR 1.1310 (eCFR, current): read in Chrome, 29 Dec 2026. ADDS 1.6 W/kg over any 1 g, general public, 100 kHz–6 GHz (§1.1310(c)), printed only as the origin of Wolf's 1.6 mW/g.
- Wu et al. 2012 Figure 3 (PMC3482659): looked at in Chrome by the source re-reader, 29 Dec 2026 (findings of Action Potential Propagation). ADDS the normal mice at 3 weeks, read by eye: about 455 µm and about 21 m/s; printed as a table row "read by eye from a chart" with time per hop "about 22 µs" [ours: 455 ÷ 21 = 21.7].
- Still unread: Hartline & Colman 2007 (BLOCKED, Cloudflare check on cell.com, no other legitimate copy): named in Technical references with what it would have checked (the diameter at which wrapping overtakes no wrapping); ISO 14708-1 (paid standard) and Kim et al. 2007 (not opened) kept as "named only as other papers name them".
- Bare source tags: 11 replaced by named, linked marks ([source: measured] ×4, [source: model] ×2, [source, assumed there] ×1, [source] ×2 in captions, the three legend items rewritten). Every Technical-references entry now has an id and a link (DOIs resolved through doi.org and Europe PMC on 30 Dec 2026).
