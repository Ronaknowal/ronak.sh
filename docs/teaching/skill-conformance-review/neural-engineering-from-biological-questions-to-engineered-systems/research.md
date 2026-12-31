# N1 research and design (round 2, after review)

Topic id: `neural-engineering-from-biological-questions-to-engineered-systems`
Catalogue title: **Neural Engineering: From Biological Questions to Engineered Systems**
Category `computational-neuroscience`, order 430, `prerequisiteIds: []`, status `planned`
(checked in `src/learn/data/generated/navigation.js`; module of 92 topics, orders 430-521).
Short name `neuroeng`, port 7680, dist folder `dist-neuroeng`.

First lesson of the module. The reviewer's report and its 14 changes are kept verbatim at the end of
this file; section 16 records what each change became.

---

## 1. The reader's question, and the answer in plain words

**Question of the lesson.** A biologist is asked why a hand will not move, and can answer. An
engineer has to answer with something that can be built, measured and switched off. What must a
model of the nervous system get right before anyone should trust a device built on it?

**Answer, in plain words.**

Begin with the humbling part. In our simulated clinic, a plain look-up in a chart of past arms scores
**.993 ± .002** at locating the blocked link, and the best thing we built scores **.988 ± .002** -
and the paired difference is **-0.005 ± 0.002**, an interval lying entirely *below* zero. So it is not
even a tie in the model's favour: the chart is very slightly ahead, and a hundred past cases are
already enough (.993 at 100 records, and no better at 6400). On cases like the ones already written
down, you do not need a model at all. Tapping the muscle and stopping scores .186, which is *below*
the .202 you get by always naming the commonest answer.

The reason to read on is in the same breath: **the chart only works once somebody has chosen the right
thing to write down.** Ask of each shock only "did the muscle answer?" and the same chart falls to
**.871 ± .025**, and to **.577** when every shock can also twitch the muscle directly. Ask *when* it
answered, and chart and rule both return to .99. Knowing how a reply can be faked is what tells you
what to measure - and once the measurement is right, whoever answers does well. That is the lesson's
claim, and it is a claim about measurement, not about models.

Then the part a model is actually for. Move the block to a place the records do not contain, and every
**look-up** scores **.000**, at 100 records and at 6400 alike, because the answer is not in its
vocabulary. But a **straight line fitted to those same records**, told one single thing about the
world - *the places are in order* - reaches **.927 ± .054** there. So what buys a case you have never
seen is not a model instead of records; it is **one assumption about structure**, and a line carries
it nearly as far as our model does. What the model buys, and all it buys, is **steadiness across both
regimes**: .985 ± .002 against the line's .927 ± .054 at the unseen place, and .988 against the line's
.777 on the familiar cases.

So, what must a model get right? Four things, and the mechanism is not one of them:

1. **what the dial really does**, with its unit;
2. **what else could produce the reading**, with its unit;
3. **where the description stops holding**, as a number;
4. **how it stops, and what remains after.**

These four are this module's frame, not an established standard. Of the three devices on the page,
the cochlear implant turns on the first, our clinic on the second, deep brain stimulation on the
fourth - and **not one of them earns the third.** The only place on this page where the third is
honoured is our own speed test: the chain's predicted times hold while everybody conducts at the
population speed, lose 14 points when speed varies between people by 10 per cent and 25 points at 20
per cent. That sentence, with its numbers, is what obligation 3 looks like.

---

## 2. The world

**The arm that will not lift the mug.** Someone falls asleep on their own forearm during a film. They
wake, reach for the mug, and the hand will not close on the handle. By the time the kettle has
boiled it works again. No biology is needed to hold this.

Five **links** of a chain stand between a shock and the mug, numbered *j* from the muscle outwards:
**1 muscle, 2 junction, 3 forearm, 4 upper arm, 5 root**. At most one link is **blocked**. You shock
at a link and time the answer at the muscle.

Three people are asked "why will the hand not close?":

| who | what they do | what they can answer |
|---|---|---|
| the one who taps the muscle | press the muscle; it twitches | "the muscle itself works" - and then stops |
| the one with the chart | look up past arms whose readings match | whatever kind of case the chart holds |
| the engineer | shock at a chosen link, time the answer | where the chain stops carrying, and nothing beyond |

**Not a clinical claim.** Said once, near the top: our clinic is a simulation whose rules are printed
on the page, and published figures are quoted with their conditions. Nothing here says what any
device does for any person.

---

## 3. The decade chart: one ion to one spike, at one glance

Printed by `ladder.py`. Every value is marked **[source]**, **[choice]** or **[ours]**, and no
sentence mixes the three.

**The charge axis ends at one spike, not at a movement.** Nothing on this page adds up the charge of
a behaviour.

### Sourced constants

| quantity | value | conditions | source |
|---|---|---|---|
| elementary charge | 1.602 176 634 x 10^-19 C, exact | defining constant of the SI | NIST CODATA page for *e* (read in full) |
| single sodium channel conductance | 20 pS | at 20 degrees C, **in a heart cell** | Kunze, Lacerda, Wilson and Brown 1985, *J Gen Physiol* 86(5):691-719 (abstract read) |
| its mean open time | about 1.0 ms | at -60 to -40 mV, same heart cell | same |
| specific membrane capacitance | 0.9 microF/cm^2 | nucleated patch; cortical pyramidal, spinal cord and hippocampal neurons | Gentet, Stuart and Clements 2000, *Biophys J* 79(1):314-320 (abstract read) |
| spike height, **inside** the cell | about 80 mV | layer 5 pyramidal, mouse, 22-24 degrees C, measured **from firing threshold** | Kuang et al. 2022, *Front Mol Neurosci* 15:871974 (methods read as prose; see ledger) |
| spike height, **outside** the cell | 116 microV peak-to-peak (median ± 26 MAD) | 64 units, two mice, chronic silicon probes in cortex | Okun, Lak, Carandini and Harris 2016, *PLOS ONE* 11:e0151180 (full text read) |
| motor conduction, a laboratory's normal floor | above 49 m/s | that laboratory's criterion for a normal median nerve | Cetiner Seker and Bayrak 2026, *Front Neurol* (full text read) |
| its distal latency bound | under 4.4 ms | same laboratory, wrist to thenar | same |
| signal to muscle electrically active | 185 ± 21 ms | 18 adults; **a simple reaction - one known signal, one known reply, after a fixed 1.5 s warning**; EMG onset in flexor digitorum superficialis | Kennefick, Maslovat and Carlsen 2014, *PLOS ONE* 9(11):e113563 (full text read, trial structure checked) |

### Choices, said to be choices

Driving force across one open channel **50 mV**; the soma a bare sphere of **20 micrometres**; the
swing **80 mV** (the Kuang figure to one digit, carrying their from-threshold convention); shoulder to
hand **0.8 m**; a pore **about 1 nm**, order of magnitude only. The 20 pS is also carried as a
**[choice]** for an order of magnitude - "the size measured in a heart cell" - and is to be replaced
if N3 or N9 finds an open neuronal source.

### The arithmetic [ours]

```
one open channel        20 pS x 50 mV          = 1.00 pA
one opening, 1.0 ms                            = 1.00 fC   = 6 242 ions
soma area, 20 um sphere                        = 1.257e-5 cm^2
soma capacitance        0.9 uF/cm^2 x area     = 11.31 pF
one spike's charge      11.31 pF x 80 mV       = 0.9048 pC = 5.647e6 ions
charge per unit area    0.9 uF/cm^2 x 80 mV    = 72.0 nC/cm^2
shoulder to hand at 49 m/s                     = 16.3 ms
```

**What is a floor and what is not.** The **charge, at least 0.9 pC**, is a floor: it is what this
sphere needs for this swing, and the real figure is larger because inward and outward currents
overlap in time - by how much is not given here. The **count of openings is not a floor**: it is
*roughly a thousand at the drive chosen here*, and it moves with that choice -

| driving force assumed | one opening | openings for 0.9048 pC |
|---|---|---|
| 20 mV | 0.40 fC | 2 262 |
| 50 mV (this page's choice) | 1.00 fC | 905 |
| 65 mV | 1.30 fC | 696 |
| 110 mV | 2.20 fC | 411 |

The word **floor** therefore sits on the charge, in the drawing and in lab B's read-out, and **never
on the count**.

### What the four axes do and do not show

| axis | lowest rung | highest rung | decades | what it means |
|---|---|---|---|---|
| charge | 1 ion, 1.60e-19 C | one spike, 9.05e-13 C | 6.75 | the chain really does span this |
| voltage, **across the membrane** | 50 mV (chosen) | 80 mV (chosen) | 0.20 | **two numbers this page picked. Not a span of anything measured** |
| voltage, **where you stand** | 116 microV, outside the cell | 80 mV, inside it | **2.84** | both measured, both of the same event |
| time | 1.0 ms, one channel open | 185 ms, a simple reaction | 2.27 | - |
| distance | about 1 nm, a pore | 0.8 m, shoulder to hand | 8.90 | - |

**The bridge, and the only inference the chart supports: the same event is a different size depending
on where you stand, so say where you measured.** Eighty millivolts and a hundred microvolts are the
same spike. This page makes no claim about what usually breaks in a device; nothing here measures
that. (The earlier draft said voltage "barely moves" and that the measurement is usually what breaks.
Both are deleted: the first compared two of my own choices, and the second had no evidence at all.)

---

## 4. The four obligations

One list, used in the opening, in every device row, in the closing table and in the Readiness line -
and nowhere stated differently.

| obligation | what it demands | on the sofa arm | who on this page earns it |
|---|---|---|---|
| 1. what the dial really does | the input, with its unit, and what it reaches | a shock at link *j*, in mA, can reach the muscle as well as the nerve | the cochlear implant |
| 2. what else could produce the reading | the output, with its unit, and the other ways to get it | a twitch at 0.8 ms is a faked reply; at 1.0 + 1.2(*j*-1) ms it is a real one | our clinic |
| 3. where the description stops, as a number | a sentence with a figure in it | predicted times lose 14 points at 10 % speed spread, 25 at 20 % | **no device here. Only our own speed test** |
| 4. how it stops, and what remains after | that it stops, and what is left when it does | one pulse at a time, nothing running between | deep brain stimulation, as the open question |

A rival is **not** a fifth obligation: it is the question asked before all four - *could anyone answer
this without a model at all?*

---

## 5. The experiment

### 5.1 The clinic (rules printed on the page)

At most one of the five links is blocked, and a blocked link passes at most 15 % of what arrives
(drawn uniformly 0 to 0.15 per case). A **test** is one shock at one link, and what comes back is a
**trace: a list of arrival times at the muscle, sorted, with nothing saying which arrival was which.**
A reply may arrive because the signal travelled the chain (at 1.0 + 1.2 x (*j* - 1) ms) or because the
shock hit the muscle directly (at about 0.8 ms). Both can happen in one trace. Amplitudes carry
log-normal noise (sigma 0.35) against a detection threshold of 0.25 in the simulation's units;
arrival times carry 0.15 ms of noise.

**The share of shocks that also twitch the muscle directly is 0.35, and it was picked by hand.** It
is swept in section 5.5, where it turns out to carry the whole of the measurement effect.

### 5.2 Who answers, and which question they are asked

The experiment is a 2 x 2 and must be drawn as one: **who answers** (a chart of past cases, or a rule
that walks the chain) crossed with **which question is asked of each shock** (did the muscle answer? /
when did it answer?).

| arm | what it is | what it is told |
|---|---|---|
| `no_model` | shock the muscle, stop | nothing |
| `chart, did it answer` | *k* nearest past cases on five yes/no bits | the records |
| `chart, when did it answer` | *k* nearest past cases on the arrival times | the records |
| `rival_cut` | walk the chain; a link carried it only if a reply is later than **one cut learned from the records** | the records, and the order |
| `rival_line` | a **straight line fitted to the records**, from the number of late replies to the label, 0 coded as 6 | the records, and the order |
| `rule_predicted` | walk the chain; a link carried it only if a reply lands near the time the chain's arithmetic predicts. Window **fixed**, not learned | the order and the predicted times |
| `most_common` | always the commonest past label | the records. **The floor** |
| `oracle` | reads the generator | everything. **A limit, not a rival** |

Equal freedom: *k* from `[1,3,5,9,15,25,41,61,101,161,251]`, the cut and the line's own cut from
`[0, .4, .8, .9, 1.0, 1.1, 1.2, 1.4, 1.6, 2.0, 2.6]` ms, each chosen on the same 200-case validation
split drawn from the same mix as the records, never on a test set. In the pilot every choice sat
inside its list.

**Shocks needed is not a fair column yet**: the walking rules may stop early and the chart was never
allowed to ask in order. Either the chart is allowed to stop early too, or the page says plainly that
the comparison is not even. The page will say so.

### 5.3 Fixed beforehand

- **Worlds:** 20, seeds 7680-7699, **unopened** until changes 1 to 5 are done. Pilots used 1-5 (the
  old world) and 101-105 (the rebuilt one); no final number will come from either.
- **Tests:** 400 cases of familiar kinds (labels 0, 1, 2, 3, 5) and 400 at a place the records do not
  hold (label 4). Every arm answers the same cases.
- **Success:**
  1. the **paired** difference between `rule_predicted` and the best chart on familiar cases has its
     whole 95 % t interval inside ±1 point - we will not claim the model is more accurate there;
  2. every **look-up** arm is at most **.05** at the unseen place while `rule_predicted` is at least
     **.90**. `rival_line` is scored *outside* this rule, because it is fitted and not looked up;
  3. asking "when" beats asking "did it answer" for **both** the chart and the chain, with
     non-overlapping intervals, at the stated direct-twitch share.
- **What could come out otherwise:** if the line also matches the model's steadiness at the unseen
  place, the page says that the order assumption is the whole of the gain and a model is not needed
  for it; if asking "when" helps only the chain and not the chart, the claim narrows to rules.
- **Intervals:** 95 % **t** (not 1.96 - the old pilot printed 1.96 and was about 1.4 times too narrow
  at five worlds), every world shown.

### 5.4 Final numbers: 20 worlds, seeds 7680-7699 (`final_run.py`, raw in `finals.txt`)

Run only after changes 1 to 5 were done. Pilot seeds (1-5 old world, 101-105 rebuilt) contribute
nothing here. 95 % t, df 19, t = 2.093; the range over the 20 worlds is in brackets.

**Familiar kinds**

| arm | accuracy | 95 % t | range |
|---|---|---|---|
| no model: tap the muscle, stop | .186 | ± .010 | .145 - .217 |
| always the commonest answer (**the floor**) | .202 | ± .012 | .163 - .265 |
| look-up on **times**, 100 past | .993 | ± .002 | .983 - .998 |
| look-up on **times**, 400 / 1600 / 6400 past | .993 / .992 / .993 | ± .002 / .001 / .002 | - |
| look-up on **yes/no only**, 400 past | .871 | ± .025 | .760 - .932 |
| chain order + predicted times | .988 | ± .002 | .980 - .995 |
| chain order + one learned cut | .854 | ± .006 | .823 - .875 |
| line fitted to the records, 400 past | .777 | ± .021 | .645 - .823 |

**The place the records do not hold (link 4)**

| arm | accuracy | 95 % t | range |
|---|---|---|---|
| no model, the floor, and **every look-up at every record count** | **.000** | - | - |
| line fitted to the records, 100 past | .959 | ± .033 | .677 - .995 |
| line fitted to the records, 400 past | **.927** | ± .054 | .655 - .995 |
| chain order + one learned cut | .700 | ± .022 | .625 - .772 |
| chain order + predicted times | **.985** | ± .002 | .978 - .993 |
| share the look-up refused (rule fixed beforehand), 400 past | .946 | ± .031 | .797 - .998 |

**The three success rules, all judged on this run: all three pass.**

1. Paired difference, model minus look-up-on-times at 400 past, on familiar cases:
   **-0.0048 ± 0.0021**, whole interval `[-0.0068, -0.0027]` inside ±1 point. Note the direction and
   say it on the page: the model is not merely level with the chart, it is **very slightly behind**
   it, and the whole interval lies below zero.
2. Every look-up arm .000 at the unseen place (worst .000) with the model at .985. The fitted line is
   scored outside this rule, at **.927**.
3. Asking *when* beats asking *whether* for the chart: .993 ± .002 against .871 ± .025, intervals far
   apart.

**What the finals change from the pilot.** Two things got stronger and must be said as they are.
Tapping the muscle (.186) is **below** the floor of always naming the commonest answer (.202) - the
no-model answer is worse than a guess, not merely narrow. And the fitted line reaches **.927 ± .054**
at the unseen place, higher than the pilot's .840, which sharpens the conclusion rather than softening
it: what reaches a case nobody has recorded is **one assumption about structure**, and a line carries
it nearly as far as the model does (.927 against .985), while costing 22 points on the familiar cases
the line is bad at (.777 against .993). The model's claim is therefore narrow and exact: *steadiness*
across both regimes, and nothing else.

### 5.5 The share of faked replies carries the whole measurement effect

Swept, 5 worlds each, no speed spread (`clinic.py share`):

| share of shocks that also twitch the muscle | chart, did it answer | chart, when | predicted times | learned cut |
|---|---|---|---|---|
| 0.00 | .989 | .988 | .985 | .989 |
| 0.20 | .951 | .993 | .988 | .911 |
| 0.35 (**picked by hand**) | .893 | .988 | .987 | .852 |
| 0.50 | .846 | .994 | .989 | .831 |
| 0.80 | .691 | .989 | .988 | .786 |
| 1.00 | .577 | .994 | .991 | .714 |

At share 0 every arm is equal and there is no lesson. The whole of the measurement effect is the share
of replies that can be faked, and the page prints this row rather than one hand-picked column.

### 5.6 Where the predicted times stop holding (obligation 3)

Between-person conduction speed varied, direct share 0.35 (`clinic.py speed`):

| speed spread between people | chart, when | predicted times | one learned cut |
|---|---|---|---|
| 0 % | .988 | .987 | .852 |
| 10 % | .990 | .846 | .848 |
| 20 % | .991 | .735 | .848 |
| 30 % | .988 | .664 | .848 |

The number predicted from a population constant falls apart as people differ from the population; the
number learned from the records does not move; the chart does not move. **This is the page's one
honest instance of obligation 3**, and it also says plainly that predicted times are not needed - a
learned cut or the chart will do, and the predicted times' advantage lives only where everyone
conducts alike.

### 5.7 The right to refuse (Deeper D2, rewritten)

The refusal rule is **fixed beforehand, not tuned**: refuse when the nearest past case is further off
than the 95th percentile of the records' own nearest-neighbour distances - a rule that needs no sight
of a new kind of case. At 400 past cases it refuses **96.2 % ± 8.0** of the unseen place, at a cost of
**6.2 % ± 0.9** of familiar cases and 5.7 points of accuracy on them. With the reviewer's rule (the
99th percentile of familiar validation cases) the same chart refuses **45 % ± 18** at a cost of 1.4 %.
The page prints both, with the rule beside each, and says that *which* rule you fix changes the answer
far more than the records do. **"A table allowed to refuse usually does not notice" is deleted** - it
was an artefact of tuning the distance where refusing could only cost.

---

## 6. Three engineered things: what was assumed, what was measured, what is still open

No sentence here judges a device. The three columns are the verdict.

### 6.1 The cochlear implant

- **dial:** current on one intracochlear electrode. **reading:** what the listener reports.
- **assumed:** the cochlea is laid out by frequency, so one electrode can carry one band.
- **measured:** Berg et al. 2019 (*Front Neurosci* 13:999, full text read) write that "A discrete
  number of 5-10 independent channels **may be available** to these recipients" - attributing it to
  Fishman et al. 1997 and Friesen et al. 2001, 2005 - "despite having up to 12-22 intracochlear
  electrodes", with channel interaction "shown to span one-third or more of the array". Beside that
  stands **their own result**: they report musical sound quality still improving up to 10 electrodes,
  that Croghan et al. 2017 found 22 active electrodes better than 12, and that recipients with
  pre-curved arrays "may have greater channel independence".
- **still open:** how many independent channels a *present-day* device gives a *particular* listener.
  The page does not say the implant "cost most of its channels".
- **the obligation it turns on:** 1 - the dial reached more than the design assumed.

### 6.2 Stimulating a muscle to move a limb

- **dial:** pulse amplitude and width at a surface electrode. **reading:** force and movement.
- **assumed:** a shock recruits the way a voluntary effort does.
- **measured:** Arpin et al. 2019 (*Front Physiol* 10:1310, full text read) state that "NMES-induced
  motor unit recruitment order is still uncertain", and set out both readings - "a random or
  nonselective motor unit recruitment" (citing Gregory and Bickel 2005; Bickel et al. 2011) against
  "larger motor units, which generate higher force, are activated prior to the smaller motor units",
  "an inverse activation order compared to voluntary contractions" (citing Cabric et al. 1988;
  Trimble and Enoka 1991; Heyters et al. 1994). **That paper did not measure recruitment order**, and
  the page says so.
- **still open:** the order itself. Handed to row 506.
- The page does **not** write "used for decades" or "never been settled": neither is in the source.

### 6.3 Deep brain stimulation

- **dial:** high-frequency pulses at an electrode in a chosen nucleus. **reading:** the movement signs
  the device is set by.
- **assumed:** Chiken and Nambu 2014 (*Front Syst Neurosci* 8:33, full text read): "it was originally
  considered to inhibit local neuronal elements", because "Both DBS and lesion were found to produce
  similar benefits on alleviation of symptoms." Note the wording: *considered to inhibit because the
  effects were similar* - not "adopted because it looked like a lesion".
- **measured, including the authors' own proposal** (which the first draft left out entirely): they
  propose that "DBS dissociates inputs and outputs, resulting in disruption of abnormal signal
  transmission", that "GPi-HFS blocks information flow through the GPi", and conclude that this "may
  explain the paradox that DBS produces similar therapeutic effects to lesions or silencing of the
  nucleus". So "the mechanism is unknown" is one-sided, and **"the mechanism is wrong" is not written
  on this page.**
- **still open, and this is why it carries obligation 4:** the same review reports that "the
  inhibition outlasted the stimulus period, sometimes over 100 ms after the end of stimulation", and
  that "Similar post-train inhibition was also observed in Parkinsonian patients". **The text contains
  no statement about switching stimulation off at all.** My first draft gave "it can be switched off"
  as the reason the device is trustworthy; that sentence was mine, not the source's, and it is
  deleted. What the source supports is the opposite lesson: *stopping is itself a claim that needs a
  measurement*, because the effect can outlast the pulses.

---

## 7. The story, section by section

| # | section | the need it answers | bridge out |
|---|---|---|---|
| 0 | The arm that will not lift the mug | the whole question in an everyday scene | three people answer it; whose answer could you build on? |
| 1 | The chart already wins - and why that is not the end | the tie, and the reason to read on, in one paragraph | the chart works only once someone chose what to write down |
| 2 | Did it answer, or when did it answer? | the 2 x 2; the share sweep | the same event is a different size depending on where you stand |
| 3 | One ion to one spike | the decade chart, every rung sourced, the floor on the charge | so what is a model for, if a chart ties it? |
| 4 | A place the records do not hold | look-up .000, the fitted line .840, the model .982 | one assumption, not one model |
| 5 | Four things an engineered answer owes | the one list; who earns what; nobody earns the third | three real devices |
| 6 | Three engineered things | assumed / measured / still open | - |
| 7 | The answer | returns to section 0 with the numbers of 1, 2 and 4 | what each later row owns |
| D1 | *Deeper*: the decade arithmetic, and what the voltage axis cannot say | - | - |
| D2 | *Deeper*: the right to refuse, and how the rule you fix changes the answer | - | - |

Rules held: the plain answer is not in a Deeper part; the opening's numbers return in the answer; the
simple rivals (chart, learned cut, fitted line, `most_common` floor) are named in the opening, in
every section that compares, in the answer, in the closing table and in the Readiness line; every term
on the short route is defined on the short route; the page states that the world took four rounds,
what the first two showed, and that the share 0.35 was picked by hand.

---

## 8. Overlaps

| idea | taught where | reminded here | new here |
|---|---|---|---|
| decades and logarithms | Algebra, Functions, Exponentials & Logarithms | one line with a link | - |
| station-by-station latency, skin to cortex | **N2** (its own *ladder* of timed stations) | this page's time axis is deliberately coarse, and uses **link**, not station | - |
| what a recording actually sees; microvolts outside against millivolts inside | **N3** | the two voltage anchors are printed with where they were measured | - |
| membrane capacitance; why the swing is the size it is | **N9** | used as a sourced constant with its conditions | - |
| the spike as a mechanism, gating | **N9**, **N10** | the spike is only a charge and a duration | - |
| a shock as a circuit; impedance, noise | **N6** | a shock has an amplitude and a place | - |
| recruitment order under stimulation | **row 506** | named as open, with the source that calls it uncertain | - |
| the four obligations | - | - | **new**, offered as the module's frame |
| the two standing rivals | SSL and Meta batches used the discipline | - | **new for this module**, named and scored |
| the decade chart | - | - | **new** |

Nothing here derives a membrane equation, names a tract, draws an electrode, or touches sampling.

---

## 9. Drawings

1. **The 2 x 2** (the page's centre). Who answers across, which question down, four scores in the
   cells, intervals shown. The two "did it answer?" cells are visibly the poor ones.
2. **The chain and the two replies.** The five links from mug to root, a shock at link 3, and two
   arrows arriving at the muscle: one at about 0.8 ms, one at about 3.4 ms. Beside it the trace with
   two deflections and the accepted window drawn on the time axis. A real time axis with two real
   arrivals, not boxes joined by arrows.
3. **The decade chart.** Four logarithmic axes, each rung marked [source] / [choice] / [ours]. The
   across-the-membrane voltage rung is drawn **greyed and labelled "two choices of this page, not a
   measurement"**; the where-you-stand rung carries both measured anchors. The spike's charge rung is
   labelled **"a floor: at least 0.9 pC"**; the opening count appears only as "roughly a thousand at
   the drive chosen here". "Heart cell" stands on the 20 pS rung itself.
4. **The three devices as three columns**: assumed / measured / still open, with the obligation each
   one turns on.
5. **The two sweeps**: direct-twitch share, and between-person speed spread, as two small line plots
   with every world as a point and no failed world hidden under a solved one.

## 10. Labs

**Lab A - the clinic bench.** Controls: which link is blocked; the noise level; **the share of shocks
that also twitch the muscle**. Shows the five traces as arrival times, and what each answerer says,
live. Question: *when does a reply stop being evidence?* Built from the same program and settings as
section 5, so the check compares lab against section, not lab against its own recipe.

**Lab B - the decade bench.** Controls: soma diameter, voltage swing, **and the driving force** (added
because the opening count moves with it). Read-outs: the charge, carrying the word **floor** at every
setting, and the opening count, which never carries it. "Heart cell" stands beside the 20 pS constant.

Both sweep to the ends of every control in the check: marks inside the drawing, no label collisions,
no read-out rounding a nonzero value to 0, no state that throws. Neither lab asks the reader to
predict, commit or be graded.

## 11. Practice

Answers appear nowhere on the page, in any drawing, read-out, program output or reachable lab state.

1. Four traces from one arm are given **as times in the question text, not as a lab state**. Say which
   link is blocked, and name the one further measurement that separates the two readings still
   standing.
2. A device described in two sentences (not one of the three). Write its four obligations: the dial
   with its unit, the reading with its unit, what else could produce that reading, and how it stops.
3. Recompute the opening count for a different driving force, and say in one sentence why the
   **charge** is a floor and the **count** is not.
4. *(replaced - the old version was answered by the scoreboard's own record-count rows.)* A clinic
   begins to see a **new kind** of case. Say which arms can ever answer it, which cannot, and what one
   assumption would have to be added to the chart for it to have a chance.
5. A published claim is quoted with its conditions stripped. Restore the conditions the page's source
   gives, and say which part of the claim does not survive them.

Every hint is run once before printing; a practice whose solution was not carried out says so.

## 12. Words and symbols: proposals for `neuro-terms.md`

Revised after review. **link** replaces my earlier use of *station*: in N2 a station is where an
arrival is *timed*, and here the shock is given at the place while the time is read at the muscle, so
the words are not the same. *k* stays for neighbours; **j** is the place. *C* is spelled out as
**capacitance** at first use, with the unit set upright. **Decade chart** and **gamma** stand.

| word | meaning |
|---|---|
| **link**, numbered *j* | one place in the chain where a shock can be given; the chain's parts |
| **blocked link** | one that passes almost nothing (here at most 15 %) |
| **the chain** | the ordered links between a dial and a behaviour |
| **a faked reply** | a reading the dial produced by reaching the target directly, not through the chain |
| **the four obligations** | what the dial really does / what else could produce the reading / where the description stops, with a number / how it stops and what remains after. This module's frame, not an established standard |
| **the look-up rival** | answering from a chart of past cases. Tuned, given more cases, and allowed to refuse by a rule fixed beforehand |
| **the fitted rival** | a line fitted to the same records and told one thing about structure. **Reaches cases look-up cannot** |
| **the no-model rival** | one measurement at the end of the chain, then stop |
| **a limit, not a rival** | an arm that reads the generator |

Symbols: **gamma** single-channel conductance (pS), *i* unitary current (pA), *C*_m specific membrane
capacitance (microF/cm^2), *C* capacitance (pF), *Q* charge (pC, fC), delta-*V* voltage swing (mV),
*v* conduction velocity (m/s), *j* link index (1 at the muscle), *t* latency in ms as N2 has it, *k*
reserved for numbers of neighbours.

## 13. Prerequisites and links

**None**, and `prerequisiteIds` stays empty: this lesson opens the module. Logarithms are linked in
the text at first use, not gated. Links out, by exact catalogue title: **Functional Neuroanatomy:
Brain, Spinal Cord and Peripheral Pathways**; **Neurons, Synapses & Neural Signaling**; **Physical
Units and Circuit Foundations for Neural Engineering**; **Membrane Biophysics: Ion Gradients,
Reversal Potentials and Conductance**; **Hodgkin-Huxley & Leaky Integrate-and-Fire Models**; and row
506 for recruitment order.

## 14. Claim ledger

| claim | source | how read | status |
|---|---|---|---|
| e exact | NIST CODATA | full page | solid |
| 20 pS, open time 1.0 ms | Kunze et al. 1985, *JGP* 86:691 | abstract, publisher's own site | solid for the two figures. **Heart cell**, carried as [choice] for one order of magnitude, on the chart itself |
| 0.9 microF/cm^2 | Gentet et al. 2000, *Biophys J* 79:314 | abstract | solid; cell count and temperature absent from the abstract, so unprinted |
| spike about 80 mV from threshold, 22-24 C | Kuang et al. 2022 | full text; **methods definitions read as prose** | one digit only. Table 2's exact figures are not printed; stage 2 verifies them in one browser tab or keeps the one-digit form and says why |
| 116 microV peak-to-peak outside the cell, 64 units, two mice, chronic probes | Okun, Lak, Carandini and Harris 2016, *PLOS ONE* 11:e0151180 | full text | solid. Added in round 2 to repair the voltage axis |
| above 49 m/s, under 4.4 ms, one laboratory's criteria | Cetiner Seker and Bayrak 2026 | full text, prose sentence with units | solid as that laboratory's criterion. Their Table 1 figure is not printed |
| 185 ± 21 ms, **simple reaction, fixed 1.5 s warning**, FDS, 18 adults | Kennefick et al. 2014 | full text; **trial structure re-read in round 2**: warning box, "fixed foreperiod (1500 ms)", box turns green, "as quickly as possible" | solid, with its conditions now printed |
| implant channel figures **and the paper's own counter-results** | Berg et al. 2019 | full text | solid as their statements; "may be available" kept, older attributions named |
| recruitment order "still uncertain"; that paper did not measure order | Arpin et al. 2019 | full text | solid |
| DBS: originally *considered* to inhibit; the authors' own dissociation proposal; inhibition outlasting the train by over 100 ms; post-train inhibition in patients; **no statement anywhere about switching off** | Chiken and Nambu 2014 | full text, body re-read in round 2 for the authors' own proposal and after-effects | solid. The first draft's "it can be switched off" was mine, not theirs, and is deleted |
| every clinic, chart and sweep number | this design's programs | run by me | [ours]; raw outputs go in the repository before LESSON READY |

**Unreachable, and what was done** (unchanged, all three retreats endorsed by the review): Hodgkin and
Huxley 1952 - PMC bot-check, then the publisher's page refused by auto mode; **stopped, not retried,
and the owner's decision is still pending**; no claim rests on it. Friesen et al. 2001 - PubMed
demanded cookies; cited only as a work Berg et al. cite. Carter and Bean 2009 and PMC6435372 -
bot-checks; which is why no measured sodium-entry figure is printed and the charge floor stands on
capacitance and swing alone. Closed venues: jneurosci.org, journals.physiology.org, academic.oup.com,
journals.sagepub.com (403), nature.com (503), eLife (no text without scripting), nobelprize.org (403).

## 15. Files

Under `scratchpad/neuroeng/`: `ladder.py`; `clinic.py` (the rebuilt world and arms); `clinic2.py`
(the two simple rivals and the record-size sweep); `final_run.py` with its saved output
`finals.txt` (20 worlds, seeds 7680-7699); `research.md`. Kept deliberately and **not to be
deleted**: `pilot_chain.py` (round 1, where the first rule failed), `pilot_chain2.py` (round 2, equal
tuning and the widened list), `pilot_chain3.py` and `pilot_chain4.py` (rounds 3 and 4 - **the rounds
whose origin-label columns made the turn untestable**). The page says the world took four rounds and
what the first two showed.

Processor time: about 1.1 s in stage 1 and about 1.3 s in stage 2 including the finals (user time
of every job added up), one thread, NumPy only,
peak memory far under 400 MB. Stage 2's limit is 8 processor minutes, ask at 6.

## 16. What each of the 14 changes became

| # | change | what was done |
|---|---|---|
| 1 | rebuild on raw times | `clinic.py`: a trace is a sorted list of arrival times, no origin columns at all. **Confirmed the fault first in my own source**: the old `make_cases` wrote separate `early`/`onchain` columns, and that label with no clock scores .988 on my seeds |
| 2 | replace the turn | done, as the 2 x 2 of who answers against which question. The new claim: knowing how a reply can be faked tells you what to measure, whoever then answers |
| 3 | add the two simple rivals | `clinic2.py`: the learned cut and the fitted line. The line reaches **.927 ± .054** at the unseen place in the finals (.840 ± .229 in the pilot), where every look-up gets .000. Speed-spread row included; "predicted times are needed" is not written |
| 4 | repair the refusal | rule fixed beforehand (95th percentile of the records' own nearest distances), cost printed beside it; both my rule and the reviewer's printed; success rules restated on the paired difference and on look-up arms only |
| 5 | the voltage axis | the across-membrane rung is marked as two choices of mine; a measured outside anchor added (Okun 2016), giving 2.84 decades; both offending sentences deleted; the charge axis is said to end at one spike |
| 6 | 905 is not a floor | floor moved to the charge in text, drawing and lab read-out; the drive table printed; drive added as a lab B control; practice 3 rewritten |
| 7 | devices, sentence by sentence | all judgement words deleted; each device now reads assumed / measured / still open; DBS carries the authors' own proposal and the outlasting inhibition; the implant carries the paper's own counter-results; muscle stimulation points to row 506 |
| 8 | one list of four obligations | single list in section 4, used everywhere; who earns what, including **nobody earns the third**; the rival named as the question before the four; "this module's frame, not a standard" stated |
| 9 | drop 5.5 | dropped, with "a dial nobody has set" |
| 10 | opening | leads with the tie and the reason to read on in the same paragraph; record counts given with their spread |
| 11 | words | **link** and *j* adopted, *k* reserved for neighbours, capacitance spelled out |
| 12 | 185 ms | conditions verified in the source myself and printed |
| 13 | shocks 3.2 against 5 | the page says the comparison is not even |
| 14 | fixed beforehand | the four rounds, what the first two showed, and the hand-picked 0.35 are all stated, with the share sweep printed |

---

## 17. Stage 2: the page, and what the browser found

**Kuang 2022 Table 2 is verified.** One browser tab, Frontiers renders the table in HTML, looked
and closed. AP amplitude WT-RS **77.58 ± 2.27 mV**, resting **−60.35 ± 1.08 mV**, threshold
**−39.76 ± 0.79 mV**, and **n = 17 cells** — the cell count was not in the extracted text and is
now on the page. Their own three figures also give rest-to-peak as **98.2 mV** [ours, arithmetic on
their table], which is where the familiar textbook "about 100 mV" comes from and why this page's
80 mV is explicitly the *from-threshold* convention.

**Files written** (all new; nothing of anyone else's touched):

| file | what it is |
|---|---|
| `src/learn/data/topics/neural-engineering-questions.jsx` | the lesson |
| `src/learn/data/neuroeng-results.js` | every measured number the page prints |
| `src/learn/data/neuroeng-scales.js` | the sourced constants and the ladder arithmetic, twin of `ladder.py` |
| `src/learn/components/lesson-labs/neuroeng-reading-flow/NeuroShared.jsx` | our own copy of the drawing primitives |
| `.../NeuroFigures.jsx`, `.../NeuroLabs.jsx`, `.../neuro-reader.css` | four drawings, two labs |
| `public/learn-code/neuroeng/` | `ladder.py`, `clinic.py`, `clinic2.py`, `final_run.py`, `finals.txt`, `README.md`, and `wrong_world_round3.py` |
| `docs/teaching/skill-conformance-review/<topic-id>/check_claims.py` | 55 checks, all passing |
| `src/learn/data/lesson-manifest.json` | one line added, registered after the page file was final |

**Decade spans are computed, never typed.** `neuroeng-scales.js` derives every span with
`Math.log10(high / low)`, so a page sentence and the chart cannot drift. The whereYouStand axis
came out at **2.83** decades using the verified 77.58 mV (it was 2.84 with the rounded 80 mV).

**Defects the browser found, that no source check would have.** The first build rendered without a
single console error and was still wrong in four places:

1. the lab drew the word *silent* on the row's own baseline, so the line struck through it;
2. the chain figure's "one shock here" sat on top of the "3.4 ms" arrival label;
3. the chain figure's axis unit ran through the accepted-window band;
4. the decade chart's two rung labels shared one baseline and overlapped each other *and* the next
   axis's name, and the scoreboard's right-aligned name column would have started off the left edge
   at 236 units.

All four are the same fault: two labels sharing one line. The figures were rebuilt so that **every
label sits on a line of its own**, the scoreboard puts each arm's name above its own bar, and the
decade chart staggers its low and high labels by twelve units. This is recorded here because it is
the fault the batch keeps hitting, and because a clean console proved nothing about it.

**A practice leak, found while writing the checker.** Practice 3 asked for the opening count at
35 mV; lab B's drive slider runs 20–110 mV in steps of 1, so the reader could set it and read the
answer off. The *practice* was changed, not the lab — it now asks what measurement would turn the
count into a floor, which no read-out shows. `check_claims.py` keeps a check against the old form.

## 18. After the takeover (second author, 26 December 2026)

Section 17 describes the first build. It is kept as written, but the page, the drawings, the labs,
the data modules and the checker were rewritten afterwards, so these points of section 17 no longer
hold: the checker has 109 checks, not 55; the chart's voltage bar uses 80 mV and reads 2.84 decades
(2.83 with 77.58 mV is given in the text); `neuroeng-results.js` is generated by `make_results.py`
from `worlds.json` and `sweeps.json`; practice has five new tasks with hints and solutions.

**What was run.** No new world, seed or setting. (1) The finals once more, to read the settings each
world kept (113 s of processor time). (2) `sweeps.py`: the two sweeps of `clinic.py` on the same
seeds 101 to 105, now with every world and a t interval (45 s). (3) `worlds.py`: the finals again
with every world saved, plus two rows on the same cases (125 s). (4) Pilot rounds 1 to 3 once each,
for their saved outputs (about 4 s).

**Processor time.** The 1.1 s and 1.3 s of section 15 are wrong: they were read from the shell's
`time`, which does not see a Windows child process. One run of the finals takes about 115 to 125 s.

**Found in the finals, and on the page.**

| finding | numbers | on the page |
|---|---|---|
| the learned cut is the yes/no rule in 8 of 20 worlds | cut kept: 0 ms in 8 worlds, 0.8 ms in 11, 0.4 ms in 1 | section 3, as a caution |
| the two-by-two had no cell "rule, asked whether" | walk with the cut fixed at 0: .857 ± .008 familiar, .649 ± .010 at the new place; paired gain of the clock +.131 ± .007 | scored after the finals, marked * |
| the yes/no chart borrowed the neighbours of the chart on times | own search: .901 ± .008 instead of .871 ± .025; paired gain +.092 ± .008 instead of +.122 ± .024 | scored after the finals, marked * |
| tapping below the floor only in the mean | .186 against .202; paired −.015 ± .017 | opening, answer, closing table |
| the line's unsteadiness sits in 4 worlds | cut 1.4 or 1.6 ms (16 worlds): .965 to .995; cut 1.2 ms or less (4 worlds): .655 to .882 | section 3, as an observation after the finals |
| line against model at the new place | paired +.058 ± .054 | section 3 |

**Open, not run.** Both rivals with a cut use one cut for all five links. The muscle's own real reply
(1.0 ms) and a faked reply (0.8 ms, noise 0.15 ms) cannot be split by one cut, which may be why the
learned cut is no better than yes/no here while the reviewer's version reached .991. A cut that
leaves link 1 alone, or a cut per link, would test it. If it lifts the line and the cut to the
reviewer's figures, "steadiness" is no longer what the model adds, and section 3 and the answer
change. The page limits the claim to "the forms we ran" and says the explanation is untested.

**Kuang 2022, Table 2**, looked at again on the rendered page: the 77.58 ± 2.27 mV belong to 17
regular-spiking cells of wild-type mice; 21 bursting cells of the same mice give 88.58 ± 1.37 mV.
The page prints both.

---

## Design review (26 December 2026, by the SSL reviewer)

**APPROVED WITH CHANGES.** Changes 1 to 5 before any final run. The world, the opening tie and the scale chart stay. The turn in section 5 is not carried by the program as written, and the chart's voltage sentence is wrong. Both have a replacement that I scored or computed.

Checks: the author's two pilots rerun (all figures reproduced), and my own generator and arms on 20 worlds (seeds 91000 to 91019), `smreview/n1/a.py` and `a.txt`. "±" below is a 95% t half-width over 20 worlds.

### What was confirmed
- Table against chain on familiar cases: .987 / .986 (author, 5 worlds); .989 / .991 (mine; paired difference +.003 ± .002). A tie inside 1 point.
- "Any response" .860 against about .99: 13 points, in both programs.
- 100 past cases: .966 (author), .976 ± .007 (mine).
- Chart arithmetic: 1.00 fC, 6 242 ions, 0.905 pC, 5.65e6 ions, 905, 16.3 ms, and decades 6.75 / 0.20 / 2.27 / 8.90.

### What came out differently
**A. The clock is never tested.** `make_cases` writes direct and on-chain responses into separate columns, and the rule reads the on-chain column. That column is the generator's own label of origin. The rule with that label and no clock at all scores .992 ± .002. So "at the time the chain predicts" does no work in the program.

**B. The dial of the losing arm is not connected.** `chain_rule(..., use_onchain=False)` never uses `window`. Its curve is flat at .83 because the program ignores the dial. "No setting of its dial rescues it" must go.

**C. With raw times only, no origin label:**

| arm (400 past cases where records are used) | familiar | new place (4) |
|---|---|---|
| chain, any response | .860 ± .007 | .645 ± .012 |
| chart, any response (yes/no only) | .904 ± .006 | .000 |
| chain, response at the predicted time | .991 ± .002 | .988 ± .002 |
| chain order, plus one learned cut: ignore replies sooner than about 1.2 ms | .991 ± .002 | .988 ± .002 |
| chart, time of the last response | .990 ± .002 | .000 |
| line through the *number* of late responses (0 coded as 6) | .973 ± .003 | .978 ± .003 |

The right measurement lifts the chart as well as the chain. The predicted times add nothing over a single cut. If speed differs between people (SD 20% / 30%), the predicted time falls to .976 / .954 and the cut stays at .991.

**D. "Every record-based answer is .000" is true of look-up only.** The line is fitted to the same records and reaches .978. It is told one thing: the places are in order.

**E. The right to refuse was tuned where refusing can only cost.** Ties go to the first distance in the list. With a plain rule (refuse what is further than 99% of familiar validation cases) the 400-case chart refuses 45% ± 18 of the new kind at a cost of 1.4% of familiar ones; on last times alone 51% ± 20. "Usually does not notice" is not supported. "Notices about half the time, and very unevenly" is.

**F. The 13 points are a setting.** Share of direct twitches 0 / .1 / .35 / .7 / 1 gives "any response" .992 / .954 / .860 / .727 / .604.

**G. Intervals.** `pilot_chain4.py` uses 1.96, not t. At five worlds the factor is 2.776, so every printed half-width is about 1.4 times too small.

### Changes, in order of weight
1. **Rebuild the clinic on raw times.** A trace is a list of arrival times without origin. Every arm reads that list. Remove the origin columns, or keep them for the limit arm only.
2. **Replace the turn.** Suggested: "Ask only whether the muscle answered, and both the chart and the chain do badly. Ask when, and both do well." Print chart and chain, each with both questions, as a 2 x 2 table. The lesson's claim becomes: knowing how the signal can be faked tells you what to measure, whoever then answers. This is stronger than the present claim, and true of both rivals.
3. **Add the two simple rivals of table C,** the learned cut and the counted line, and name them in opening, section, answer, closing table and Readiness. State what the model still buys: an answer for a place the records lack, from one assumption (the places are in order). Do not say that predicted times are needed. Include the speed-spread row, where predicted times lose.
4. **Repair the refusal** (rule fixed beforehand, its cost on familiar cases beside it) and rewrite Deeper D2. Success rule 2 becomes "look-up arms at most .05"; the line is scored outside it. State success rule 1 on the paired difference, whole interval inside ±1 point.
5. **The voltage axis.** 50 mV and 80 mV are both choices of this page and both are voltages across a membrane. The 0.20 is the ratio of two picks, not a finding. An electrode outside a cell sees tens to hundreds of microvolts (N3's own note), which makes the axis 2.9 decades from 100 µV and 3.9 from 10 µV. That also contradicts "voltage barely moves" and "reading a small voltage a long way off" standing side by side. Put the outside voltage on the axis with a source, or mark the axis "across the membrane only". Delete "a device has to work in a window of a few tens of millivolts" and "what breaks is rarely the biology and usually the measurement": nothing here measures what breaks. The bridge can be: "the same event is a different size depending on where you stand, so say where you measured". Say too that the charge axis ends at one spike, not at a movement.
6. **905 is not a floor.** 0.905 pC is a floor, for the charge this sphere needs for this swing. The number of openings also depends on the chosen 50 mV: at 65 mV it is 696, at 110 mV 411. Write "at least 0.9 pC, which is roughly a thousand openings at the drive chosen here". Correct practice 3, lab B and the links list. Add the drive as a control in lab B.
7. **The three devices, sentence by sentence.** Not covered by the sources read:
   - "the device can still be worth trusting", "survives", "what made that defensible": judgements about real devices, against the module rule. Delete, also in sections 1 and 4.
   - "was adopted because it looked like a lesion": the review says it was *considered* to inhibit because the effects were similar. Use that.
   - "it can be switched off" as the reason: the review gives no such statement, and reports inhibition that sometimes outlasts the pulses. Print that, as the reason why "how it stops" needs a measurement.
   - DBS also needs the authors' own proposal (stimulation separates the nucleus's input from its output). Without it "unknown" is one-sided. Do not write "the mechanism is wrong".
   - Cochlear implant: "got 5 to 10 channels" and "cost most of the channels" are too strong. The paper says "may be available", attributes it to older studies, and itself reports gains in sound quality up to 10 electrodes. Print the paper's own result beside the older one.
   - Muscle stimulation: "used for decades" and "never been settled" are not in the paper. It says order is "still uncertain" and did not measure order. Say so, and point to row 506.
   The verdict line per device becomes: what was assumed, what was measured, what is still open.
8. **The four obligations are the right four, after one repair.** Sections 1 and 4 give two different lists. Use one: *what the dial really does* (unit); *what else could produce the reading* (unit); *where the description stops* (a number); *how it stops, and what remains after*. The implant earns the first, the clinic the second, DBS the fourth. **No device earns the third.** The speed-spread row of change 3 does: predicted time holds to about 10% spread and fails at 20%. Use it. The rival is not a fifth obligation: it is the question asked before the four. Say that the four are this module's frame, not an established standard.
9. **Drop section 5.5.** It is unpiloted, needs a strength curve that belongs to N6, and the page is full. Drop with it "a setting of a dial nobody has set" from the answer.
10. **Opening.** Lead with the tie, yes. Give the reason to read on in the same paragraph: the chart only works once someone has chosen the right thing to write down. Call the .966 what it is: five worlds from .905 to .995.
11. **Words.** In N2 a station is where an arrival is *timed*. Here the shock is given at the place and the time is read at the muscle, so it is not "unchanged". Use **link** (of the chain); "blocked link" reads well. *k* is both place and number of neighbours: keep *k* for neighbours, *j* for the place. *C* is capacitance and coulomb: write the unit upright and spell out "capacitance" at first use. Decade chart and gamma: agreed.
12. **185 ms** belongs to a *simple* reaction (one known signal, one known reply, after a fixed 1.5 s warning). Print that.
13. **Shocks 3.2 against 5:** the chart was never allowed to ask in order. Say so, or let it stop early too.
14. **Fixed beforehand:** the page says that the world took four rounds, what the first two showed, and that the share .35 was picked by hand. Show the row of F.

### Sources
| point | decision |
|---|---|
| Hodgkin and Huxley 1952 | right retreat. Nothing here needs it. I did not try it. N9 and N10 need the coordinator's decision |
| Carter and Bean 2009 | right retreat, not tried by me. The charge floor may stand without it: it follows from capacitance and swing. The words "the real figure is larger, how much is not given here" are enough. The count 905 may not stand as a floor (change 6) |
| Kuang 2022, Table 2 | right retreat. "About 80 mV, from threshold, 22 to 24 °C" is enough, since the page marks its 80 mV as a choice |
| cardiac channel, 20 pS | acceptable for one order of magnitude, if "heart cell" stands on the chart itself and in lab B, not only in a note. Preferably mark the value [choice], "20 pS, the size measured in a heart cell". Replace it if N3 or N9 finds an open neuronal source |
| Chiken and Nambu; Berg; Arpin; Kennefick | opened by me as extracted text (the first three to 100 000 characters). Quoted sentences found; limits as in changes 7 and 12 |
| Kunze; Gentet; Cetiner Seker; NIST | not reopened by me |

### Overlap and practice
Borders with N2, N3 and N9 are clean. Practice 4 leaks: the scoreboard's 100 to 6400 rows answer it. Ask instead what one *new kind* of record would change. Practice 1 must have times that are not a lab state.

### Computing
Limit **8 processor minutes** for stage 2, ask at 6. The full set of arms over 20 worlds takes well under a minute, so there is no reason to use the 18. Final seeds 7680 to 7699 stay unopened until 1 to 5 are done.

**Note on a late edit.** While I was reading, the author added that the word *floor* must stay beside the 905 openings in the chart, in every sentence and at every setting of lab B. Change 6 overrides this: put the word *floor* on the **charge** (0.905 pC) everywhere, and never on the count of openings, which halves when the drive roughly doubles.

## Drawing plan (full pass, Dec 2026)

Every object, device, structure, process, setup and relationship the page names, the kinds of view it
needs (of the eleven: thing itself, cut-away, zoom levels, process step by step, system in context,
flow, timeline, scale, comparison or changed case, map of relations, data plot), what shows it now and
what was added. Maths and data plots are listed apart at the end.

| object or process (section) | views it needs | drawn now by | added in this pass |
|---|---|---|---|
| the arm as a chain of five links: muscle, junction, forearm nerve, upper-arm nerve, root (1) | thing itself; system in context (cord, arm, muscle); zoom (link 2) | ArmFigure: true-outline arm, column cut down the middle with roots C5–C7, muscle belly, nerve, the neuromuscular junction enlarged | nothing |
| the shock and the recording electrode (1) | setup | ArmFigure (shock at link 3, record over the muscle) | nothing |
| real and faked reply (1) | flow (which way current goes); timeline (when each arrives); comparison | ArmFigure (blue arrow along the nerve, dashed arc through tissue); ChainFigure (time axis with both arrivals and the window) | nothing |
| the walk on predicted times against the walk on yes/no (1) | process step by step | WalkFigure (one row per shock, windows, verdicts); ClinicLab | nothing |
| the simulated clinic and its scores (2) | data plot | ScoreFigure, tables | nothing |
| look-up against the fitted line (3) | map of relations | LookupFigure | nothing |
| one cut for all links (3) | comparison on a time axis | CutFigure | nothing |
| the right to refuse (3, deeper) | relation in feature space | RefuseFigure | nothing |
| the share and speed sweeps (2, 5) | data plot | SweepFigure (both kinds) | nothing |
| **the chain from one ion to one hand: ion, open channel in the membrane, the cell body of a motor neuron in the spinal cord, its axon in the nerve, the arm (4)** | **zoom levels; scale (sizes 0.8 m, 20 µm, 1 nm written on each level); system in context** | **none: the decade chart gave the sizes as bars and the sphere figure the cell body alone, but no drawing put ion, cell and arm in one nested picture** | **ZoomFigure: three nested panels (arm with cord and one motor neuron's cell body ringed; that neuron enlarged; a patch of its membrane with one open channel and an ion crossing), placed where section 4 first names the chain, before the decade chart. Built from SpinalColumn, Arm, MuscleBelly, Neuron, MembranePatch** |
| the five quantities on one scale of decades (4) | scale | DecadeFigure, DecadeLab | nothing |
| the cell body as a sphere, its capacitance and the charge of one spike; one open channel and one opening (4) | thing itself beside its model; process (charge = C·ΔV, one opening) | SphereFigure (sphere, channel, real cell beside it) | nothing; caption names its source at the claim |
| measured sodium entry against the capacitive minimum (4) | comparison (ratio above 1) | text only | text from Carter and Bean 2009 (read this pass); a drawing would only repeat three numbers |
| inside and outside electrode on one cell (4) | setup; comparison of the two traces | InsideOutsideFigure | nothing; caption names its source |
| the four obligations (5) | map of relations | table | nothing (a table is the clearer form for four rows of four cells) |
| cochlear implant (6) | thing itself (coiled cochlea, array); changed view (unrolled, tonotopy); flow (spread of current) | CochleaFigure | nothing |
| surface muscle stimulation (6) | cut-away (skin, fat, muscle in section); thing itself (motor units) | SkinStimFigure | nothing |
| deep brain stimulation (6) | cut-away (coronal section, lead in the nucleus); flow (input, output) | DbsFigure | nothing |
| the simple reaction behind 185 ms (4, practice 5) | timeline | none | not added: one anchor of the decade chart, its conditions stated in one sentence, and restoring those conditions is practice 5 |

Maths and data plots: the latency equation t_j (section 1, drawn as ChainFigure's axis and WalkFigure's
windows); ScoreFigure and SweepFigure (data); the decade chart (scale); the openings table (arithmetic).

### Source log (full pass, 29 December 2026)

| source | route | date | what it gave | used |
|---|---|---|---|---|
| Carter & Bean 2009, Neuron (author manuscript, PMC2810867) | Claude in Chrome, PMC | 29 Dec 2026 | sodium entry ratio 1.24 ± 0.29 (cortical pyramidal, n = 8), 2.00 ± 0.61 (Purkinje, n = 7), 1.98 ± 0.55 (cortical interneurons, n = 5); mice 14–20 days, 37 °C | restores "how much more than the floor" with conditions; not multiplied into our sphere |
| Gentet et al. 2000 | abstract only (full text only as a download) | 29 Dec 2026 | 0.9 µF/cm² | already cited; count and temperature not given, said so |
| PMC6435372 | checked | 29 Dec 2026 | Berg 2019, JASA, not the cochlear-implant channel paper wanted | not used |
| Caillet, Phillips, Farina & Modenese 2022, eLife 11:e76489 | europepmc search, then the eLife PDF (cdn.elifesciences.org) read as text; PMC page served a browser check | 30 Dec 2026 | Appendix 1, table 3: cat spinal motor neuron soma diameter 25–90 µm over the reference studies (averages of minima and maxima 36.7 and 75.5 µm) | ZoomFigure walk-through: a real motor neuron is larger than the 20 µm [choice] |
| Friesen et al. 2001, JASA | not on PMC, subscription | — | — | unread; named in Technical references with what it would have checked |

## Gradual-teaching rewrite (Dec 2026)

Pilot for teaching one idea at a time (31 Dec 2026). The reading order and the prose were rebuilt; the lesson id, URL, programs, labs, saved outputs and every measured result are unchanged. Every sourced number and every result was kept and moved, not deleted; the [source: …], [choice] and [ours] marks stand where they stood.

**Why.** The old opening ("In brief") printed paired differences, 95% t intervals, look-up rivals and "the floor" before the reader had met a neuron, a nerve, a spike or a junction, and several new ideas arrived per paragraph.

**Principles applied.** Pre-training (the parts are named and drawn before the system is used); segmenting (one idea per section, each closed by a check-yourself question and a one-line key idea); concrete before abstract (the sleeping arm, then the drawing, then the words, then the numbers); an advance organiser (goals list and one map drawing at the start); worked examples in every section from 2 to 8; a spiral (the plain result is stated at the start and again before section 8's numbers; detailed comparisons sit in parts marked Deeper); statistics explained (8.1) before the first ± of a result; recap and glossary at the end.

**New section order.**
| section | teaches |
|---|---|
| Start here | the hook (the arm that fell asleep), what neural engineering is, the plain result (look-up as good as a model on familiar arms; tapping no better than the commonest answer; one fact about order, given to a straight line, does most of the work on the unrecorded kind), the source marks, six goals, the map (MapFigure: the body, then the engineer's loop) |
| 1. The parts you need | six blocks, one drawing each: 1.1 neuron, 1.2 cell body and axon of a motor neuron in the cord, 1.3 spike, 1.4 nerve, 1.5 junction (and muscle fibre), 1.6 muscle and twitch |
| 2. How does a spike travel, and how fast? | ZoomFigure (cord → cell → membrane, ion through a channel), TravelFigure; 49 m/s → 16.3 ms from shoulder to hand |
| 3. How big is a spike, and where do you measure it? | decades (the 40,000 and 20,000 ratios), electrodes, inside 80 mV vs outside 116 µV (InsideOutsideFigure). Deeper: the decade chart, sourced and chosen numbers, the sphere arithmetic, DecadeLab, the charge floor and the openings table; Deeper: the voltage bar |
| 4. What does "blocked" mean? | BlockFigure: spikes stop at the pressed place; everything beyond still works |
| 5. How does an engineer ask the nerve a question? | links and the chain (ArmFigure), the simulated clinic, the predicted times t_j, walking the chain |
| 6. Why does the time of a reply matter? | real and faked replies (ChainFigure), the window, the two walks (WalkFigure), the share of faked replies, ClinicLab |
| 7. Two ways to answer: look it up, or work it out | records, look-up, model (TwoWaysFigure) |
| 8. Where does each way win? | the result in plain words; the plain rivals (tap, floor, one learned cut, fitted line); 8.1 reading the results (clinic rules, world, score, ± as half a 95% t interval, paired difference, finals; IntervalFigure); 8.2 familiar arms (scores, table, paired numbers, 12/9/13 points; Deeper: the two-by-two; Deeper: the hand-picked share sweep); 8.3 the unrecorded place (scores, LookupFigure, structure, steadiness; Deeper: the line's cut and one cut for all links; Deeper: the chart that may refuse) |
| 9. What does an engineered answer owe? | the four obligations (OweFigure, table), the speed sweep as the instance of obligation 3 |
| 10. Three real devices, read against the four | cochlear implant, skin stimulation, deep brain stimulation (unchanged content, terms now defined) |
| 11. The answer | unchanged, with the closing table |
| Recap, Glossary | five points; 52 terms with their sections |
| Run it yourself, Practice, Further learning, Technical references, Readiness | unchanged but for section numbers in practice hints and two cross-references |

**Term list (term → section where it is first defined, in bold).** check_claims.py reads the page's glossary and tests that no term is used in the body before its bold definition, and that the glossary names the right section.
- Start here: neural engineering, shock, stimulate, record, reply
- 1.1: neuron, dendrites, cell body, axon
- 1.2: spinal cord, motor neuron
- 1.3: membrane, millivolt, spike, threshold
- 1.4: nerve
- 1.5: junction, muscle fibre
- 1.6: twitch
- 2: ion, channel, conduction speed
- 3: decade, electrode
- 4: block
- 5: link, chain, simulated clinic, predicted time, walk the chain
- 6: real reply, faked reply, window, walk on yes/no, walk on predicted times, share of faked replies
- 7: records, look-up, model
- 8: tap the muscle, the floor, one learned cut, fitted line
- 8.1: world, score, half of a 95% t interval, paired difference, finals
- 9: obligation
- 10: cochlear implant, motor unit, deep brain stimulation

Not counted as early uses (stated in the checker): link texts naming other lessons, program identifiers such as world.records, and a subsection heading ("1.1 A neuron") whose own block defines the term before the next heading. Drawing labels are not in the source check; the map deliberately names the six parts before section 1 defines them (it is the advance organiser), and its caption says section 1 introduces them.

**Drawings added** (src/learn/components/lesson-labs/neuroeng-reading-flow/NeuroPrimer.jsx, built from the shared anatomy kit): MapFigure (brain, spinal cord, nerve, junction, muscle; the engineer's loop with a microwire, a skin pad and a clock), NeuronFigure, CordFigure (SpinalCordCross with the motor neuron and its axon through the ventral root), SpikeFigure (Kuang 2022's rest, threshold and peak; shape schematic), NerveFigure (PeripheralNerve, cut end), JunctionFigure, MuscleFigure, TravelFigure (49 m/s, 0.8 m), BlockFigure, TwoWaysFigure (a new arm against two records, and the walk's windows), IntervalFigure (look-up on yes/no over the 20 worlds), OweFigure (the loop with the four obligations tagged). Existing drawings are reused unchanged and moved: ZoomFigure to section 2, InsideOutsideFigure to section 3 (main path), DecadeFigure and SphereFigure into section 3's Deeper part, ArmFigure to section 5, ChainFigure and WalkFigure to section 6.

**Moved into Deeper.** The decade chart, the sourced and chosen constants paragraph, the sphere and channel arithmetic, DecadeLab, the floor-versus-count argument and table (section 3); the two-by-two table and its after-the-finals notes, the hand-picked share sweep (8.2); the line's split by kept cut, the one-cut caution with CutFigure (8.3); the refusing chart (8.3, already Deeper). The plain answer is never only in a Deeper part: the main path of 8.2 carries the paired numbers, the 12/9/13 points and the share dependency in one sentence (.577 at share 1).

**Checker changes.** check_claims.py: the old "opening" number checks now read section 8.2 (same literals); the opening is checked for the plain statement of all three rivals and for printing no score or ±; section-index checks follow the new headings; a new part 8 checks the glossary (defined before use, right section, at least 50 terms), a check-yourself and a key idea in sections 1–10, the start order (goals, map, primer), six primer blocks with drawings, statistics explained before the first result ±, the five-point recap, and every new number (16.3 ms, 4.9 cm, 8.2 ms, 78 mV, the spike drawing's three levels, 690 and 2.84 decades, 3.4 ms, 4.6 ms, the 8.1 worked reading and its drawing, the 8.1 check's interval, .577 at share 1). check_page.mjs: a lab state now re-checks only that lab's drawing plus every page-wide check (the opening state still checks every drawing); with twelve more anatomy drawings, re-checking all of them in each of 161 lab states took over half an hour per size.
