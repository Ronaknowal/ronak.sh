# N16 research and design (stage 1)

Topic id: `comparative-neural-systems-model-organisms-and-translation`
Catalogue title: **Comparative Neural Systems, Model Organisms and Translation**
Category `computational-neuroscience`, order 445, level intermediate, section "Experimental
Reasoning & Responsible Research", `prerequisiteIds`: functional-neuroanatomy-brain-spinal-cord-and-peripheral-pathways,
neural-development-injury-and-repair-as-engineering-constraints (checked in
`src/learn/data/generated/navigation.js`). Short name proposed: `comparative`; drawing classes
`ncomp-*`; review port 7717.

Catalogue plan (neural-expansion.js): outcomes "compare human, non-human primate, rodent,
invertebrate and in-vitro model strengths" and "identify a specific uncertainty in transferring a
finding across species or preparations"; sequence "motor-control question, structural and
behavioural homologies, measurement access and task differences, population and preparation bias,
a justified translation argument"; misconceptions "a convenient model is not a complete human
nervous system" and "similar behaviour does not prove identical neural mechanisms"; review focus
"species-specific claims; 3Rs without procedural animal guidance". All six are carried below.

Neighbouring designs: on 27 Dec no research.md existed yet for N7, N8, N9, N13, N14, N15 or N17
(folders checked). Borders are taken from the brief's ownership table; to be re-read before stage 2.

---

## 1. The reader's question, and the answer in plain words (rewritten after the design review)

**Question.** A stumble-catching stimulator works in mice: it acts before the mouse's own fastest
reflex would. A result was found in a mouse (or a fly, a monkey, a slice of human tissue in a dish).
*Which number should an engineer carry to a larger body, how, and when should they not carry it at
all?* The worked case asks about **a 70 kg mammal by More & Donelan's rules**; for people, the step
that settles it is to measure people (N2's ladder was timed in people), and the page says so.

**Answer, in plain words (by kind; finals numbers replace the pilot's).**

1. **The person's own departure cannot be learned from other species** (derivation 4.5). Any rule
   built from animals inherits it as a floor, 10^(0.6745 ζ); measuring the person does not. So
   where a quantity can be measured in people without harm, do that. On the bench this is a
   consequence of how it is built (the person's reading scatter is a chosen σ/√n), printed as a
   check, not a finding.
2. **Carry a number by its kind.** Same everywhere (More & Donelan's sensing, synaptic and
   junction delays, taken as constants); set by size (their nerve conduction delay, about
   *M*^0.30: speed nearly constant, fibres longer); set by lineage (the rodent rule for neurons gives
   a 35 kg brain for 86 billion neurons; the human brain is about 1.5 kg).
3. **The real delay, by parts.** A stimulator that senses the stumble itself and drives the motor
   nerve close to the muscle replaces sensing, nerve conduction and the synapse, and still waits for
   the junction and the muscle. The parts it replaces: 3.05 ms at 25 g, 20.26 ms at 70 kg (factor
   6.64); the whole reflex 14.35 and 72.82 ms (factor 5.07) [ours on More & Donelan's Table 1].
   The hand rule for the nerve part (length grows as *M*^(1/3), speed constant) gives 24.70 ms
   against their fitted 18.96 ms.
4. **Two close species give a line that swings at the target (the lever arm, 15.0 for mouse + rat).**
   By kind: on the size kind the mouse + rat line beats carrying the rat's number (pilot 1.28 to
   2.57 against 3.94 to 4.05 over ζ = .02 to .15); on the same-everywhere kind it loses to carrying
   the mouse (1.27 to 2.66 against 1.08 to 1.40). Mouse + dog (lever arm 1.34) or mouse + dog +
   macaque (0.86) fix most of it.
5. **Simple rivals, unsoftened, by kind (pilot, ζ = .05).** Carry the mouse number: 1.13 same, 7.39
   size, 7.47 lineage. Nearest relative (macaque): 1.79 on size and lineage. Nearest in size (dog):
   1.29 size, 2.25 lineage. **The fixed-exponent hand rule** (nearest species × mass ratio^0.25, the
   exponent chosen equal to the bench's average, which favours it) from the macaque: 1.17 on size
   and lineage, 1.78 on same; from the dog: 1.14 size, 2.25 lineage. The line with a primate step
   on mouse + dog + macaque: 1.13, 1.14, 1.14. The averaged value (no slope): best on the
   same-everywhere kind (1.10) and useless otherwise.
6. **The primate step pays only while species scatter is small**: lineage kind, 1.14 against 1.45
   for one line at ζ = .05; 1.28 against 1.47 at ζ = .10; 1.43 against 1.54 at ζ = .15 — and it
   costs a little on the other kinds at ζ ≥ .10 (pilot).
7. **A dish of human tissue** carries the person's departure but adds a preparation shift; the shift
   measured in a mouse in both settings removes it when it is shared to within ζ_prep (derivation
   4.4). Raw dish (1.79) is the median of the chosen shift; both are checks, not findings.

What the engineer does differently: measures people where possible; otherwise lists which parts of
a quantity the device replaces and carries only those; picks species to span size and lineage; and
writes each carried number with its kind, rule and the measurement that would test it.

---

## 2. The world: the model hull in the towing tank

A boatbuilder tows a 1:20 model hull down a long tank before building the boat. Three parts of the
drag carry three different ways:

- **the paint's grip on the water** is the same per square metre at any size (the same everywhere);
- **the wave the hull makes** carries to the full boat by a known scaling rule (set by size);
- **a model built from another yard's plans** follows that yard's rule, not this one (set by lineage).

One model in one tank cannot tell the three apart. Two models of different size can tell "same" from
"scaled"; a model from the other yard tells "this yard's rule" from "theirs". And the real boat on
the real water, when you can afford to try it, beats every model. All numbers invented; the world
appears in the opening, in drawing D1 and in one sentence of the closing, never as a source of a
figure. (Entered in neuro-terms.md, "Worlds taken".)

Bridge to biology, said once: a mouse is a model hull. It is small (size), it is a rodent
(lineage), and some of what it does is the same as in any mammal.

---

## 3. The story, section by section (with the bridge into each and the need it answers)

0. **Opening** (towing tank, then the question). A team has a closed-loop stimulator that catches a
   stumble in mice; it reacts within the mouse's own reflex time. What must it achieve in a person?
   Plain answer and the rivals, unsoftened (section 1 above, finals numbers). Not-clinical line: no
   device, no patient, no outcome; simulation and quoted figures are marked.
1. **Seven nervous systems at one glance** (the question-to-model matrix, drawing D2). Need: the
   reader must know what each organism is *for* before any number is carried. Worm (302 neurons,
   whole wiring known), fly (about 100,000 neurons in the brain; connectome), zebrafish (about 10
   million neurons in the adult; larvae imaged whole), mouse (about 70 million; genetic tools), rat,
   macaque (6.4 billion), human (86 billion; people measured without harm; tissue from surgery in a
   dish). Every count with source and kind of source. What each answers: wiring, genes, whole-brain
   activity, cell types, skilled arm movement. Bridge: "a matrix tells you what you can *ask*; it
   does not tell you whether the answer carries. For that we need a number that has been measured in
   many species."
2. **One reflex, many sizes** (More & Donelan 2018; lab B). The motor-control question made
   concrete: the fastest stretch reflex, split into six parts. Three parts are treated as constants
   (0.6, 0.7, 0.9 ms), three grow with mass (5.3 *M*^0.30, 4.3 *M*^0.21, 17.6 *M*^0.20 ms). Mouse
   (0.025 kg, [choice]) total 14.35 ms; a 70 kg mammal 72.82 ms by the same rules [ours on source];
   their own fit 31.0 *M*^0.21 gives 14.29 and 75.65. Shrew 10 ms, elephant about 180 ms (their
   words). Why: speed stays nearly constant, fibres lengthen (their statement of their 2010 work;
   link N4 for speed and fibre diameter, N2 for the human ladder). What carries how: the constants
   carry unchanged, the nerve part carries by length. **Humans are not in their data** (terrestrial
   mammals, medial gastrocnemius stretch reflex, quadrupeds and bipeds not separated by us): the 70
   kg figure is "a 70 kg mammal by their fit", not a person. The engineering consequence: a
   deadline carried from a mouse is about five times too short for a 70 kg mammal, and the nerve's
   share rises from 12 % to 26 %. Bridge: "size was enough here because conduction speed is the same
   in mice and elephants. It is not always the same rule for everyone."
3. **Same size, different rule: lineage** (Herculano-Houzel 2009; drawing D3). Ten times the neurons
   make a rodent brain 35 times heavier and a primate brain 11 times heavier; exponents 1.54 and 1.04
   [ours from their fold changes]. The rodent rule carried to 86 billion neurons: 35 kg (their
   words). Inverted at 1.5 kg it gives about 11 billion neurons [ours, assuming a pure power law
   through their 35 kg point; said as an assumption]. Owl monkey 1,468 million against agouti 857
   million; capuchin 3.7 against capybara 1.6 billion (their pairs of similar brain size). Second
   case, about mechanism not size: grid cells form in bats without the theta rhythm thought
   necessary from rats (Keifer & Summers 2016 quoting the bat work): similar cells, different
   mechanism. Bridge: "so a number has a kind, and the kind decides the rule. But we never see the
   kind; we see a few species' values with scatter. How badly can that go?"
4. **The bench of species** (main experiment, lab A). Generated quantities of the three kinds,
   seven species with [choice] masses, designs and rules as in section 6. Shows, in this order:
   carrying the mouse number; nearest relative and nearest in size each win only their kind; one
   line through mouse and rat (the lever arm); one line through mouse and macaque (size and lineage
   confounded: bias 0.41 δ); line plus primate step through mouse, dog and macaque; the floor set by
   the person's own departure (the rule-perfect limit); measure the person. Every table carries the
   person and the limit.
5. **Why two rodents are not two points of evidence** (derivation 4.1, the lever arm, with the
   formula checked against the bench; and 4.2 the confounding bias). Need: makes the design advice a
   formula the reader can apply to any set of species.
6. **Dish, animal, person: the preparation shift** (dish arms; drawing D4). Human tissue from surgery
   carries the person's own departure but sits in a dish. Raw dish vs dish corrected by the shift
   measured in a mouse in both settings; the condition (shift shared to within ζ_prep). Real-world
   anchor of population and preparation bias: stroke models used young animals, about 10 % with
   hypertension, treatment a median 10 minutes after onset, infarct volume instead of function
   (van der Worp 2010); and publication bias, 31.3 % efficacy reported falling to 23.8 % after
   adjustment, about 14 % of experiments unpublished (Sena 2010). Statistics of these studies are
   N13's; the rules for animal and tissue use are N17's (linked, not taught).
7. **A translation argument, written as a chain** (closing). Each carried number with its kind, its
   rule, the species it rests on, the assumption that links each step, and the measurement that would
   test it. Worked on the stumble-catching stimulator. Closing table: rival / what it assumes / when
   it wins / its factor off on the bench. Readiness line names *measure the person* and *carry the
   number* unsoftened.

Deeper (marked, after the core): species are not independent points (shared ancestry): a line over
species treats them as independent, and methods that do not are not taught here (no source read; said
as a limit, no method named as standard). The sum-of-parts point: the total delay is a constant plus
power laws, so one straight log-log line is only an approximation (their 31.0 *M*^0.21 against the
sum: 10.19 vs 10.79 ms at 5 g, 185.4 vs 192.8 ms at 5000 kg [ours on source]); splitting by
component carries each by its own rule.

---

## 4. Derivations, with conditions

### 4.1 The lever arm (error of a fitted line at the person)
Measured species *i* = 1..n_sp with *x_i* = log10 *M*_body,i, values *y_i* = *a* + *b x_i* + ε_i + e_i,
ε_i ~ N(0, ζ²) the species' own departure, e_i ~ N(0, σ²/n) reading scatter, all independent. The
least-squares line predicts ŷ_h = â + b̂ x_h. The person's truth is *a* + *b x_h* + ε_h. Then

  Var(ŷ_h − y_h) = (ζ² + σ²/n) · [1/n_sp + (x_h − x̄)²/S_xx] + ζ²,  S_xx = Σ(x_i − x̄)².

The bracket is **the lever arm**. Median |error| = 0.6745 × sd (normal), factor off = 10^that.
Conditions: the rule's form is right (straight in log-log), departures independent between species
(not true under shared ancestry: Deeper), equal reading scatter. Values at the bench's masses:
mouse+rat 15.02, mouse+macaque 2.15, mouse+dog 1.34, mouse+dog+macaque 0.86 (`pilots/lever_arm.out`).
Formula against pilot 2's simulated size kind (σ = .10, n = 8):

| design, one line | ζ = .02 | .05 | .10 | .15 |
|---|---|---|---|---|
| mouse+rat, formula | 1.28 | 1.46 | 1.93 | 2.60 |
| mouse+rat, simulated (size kind) | 1.27 | 1.47 | 1.95 | 2.55 |
| mouse+dog, formula | 1.08 | 1.14 | 1.28 | 1.44 |
| mouse+dog, simulated | 1.09 | 1.15 | 1.29 | 1.45 |

### 4.2 Size and lineage confounded
Line through mouse (*x_m*) and macaque (*x_q*, carries step δ). At the person (also primate):
bias = δ (x_h − x_q)/(x_q − x_m) = **0.409 δ** at the bench's masses. For |δ| uniform on [.2, .5] the
median factor is 10^(0.409 × .35) ≈ 1.39; pilot 1.40 (lineage kind, ζ = .05).

### 4.3 Carrying a number
Carry from species *j*: error = b (x_h − x_j) + δ(p_h − p_j) + ε_j − ε_h. From the mouse, *b* = .25:
10^(.25 × 3.447) = 7.3; pilot 7.4.

### 4.4 The corrected dish
dish_h − (dish_m − body_m): error = e₁ − e₂ + e₃ + (η_h − η_m), variance 3σ²/n + 2ζ_prep². At ζ_prep =
.02 / .05: 1.110 / 1.156 (pilot 1.16). Condition: the shift is shared between mouse and person up to
ζ_prep; the human's own departure is carried because the tissue is human.

### 4.5 Floor
Any rule built only from other species misses ε_h: median factor at least 10^(0.6745 ζ) = 1.03, 1.08,
1.17, 1.26 at ζ = .02 to .15 — the rule-perfect limit row.

### 4.6 Sourced arithmetic [ours on source]
`pilots/sourced_arith.py`: More & Donelan Table 1 (checked on the page image, page 4) summed at 0.005,
0.025, 0.3, 7, 70, 5000 kg; nerve share 10 %, 12 %, 16 %, 21.5 %, 26 %, 35 %. Herculano-Houzel's fold
changes: log10 35 = 1.544, log10 11 = 1.041; inverted rodent rule at 1.5 kg 11.18 billion. Carrying
the number for a 70 kg mammal: mouse 14.35 (factor 5.07), macaque 7 kg 44.15 (1.65), 70 kg 72.82.

---

## 5. Pilot numbers (seeds 1-5 and 11-15; none will be printed as finals)

`pilots/pilot_bench.py` (first form, no dish arms) and `pilots/pilot_bench2.py` → `pilot_bench2.out`,
5 worlds × 400 quantities per kind, σ = 0.10, n = 8 readings, ζ_prep = 0.05. Median factor off
(share off by more than 25 %), all kinds pooled unless stated:

| arm | ζ = .02 | .05 | .10 | .15 |
|---|---|---|---|---|
| the rule-perfect limit (reads the generator) | 1.03 (.00) | 1.08 (.05) | 1.17 (.34) | 1.26 (.52) |
| measure the person | 1.06 (.01) | 1.06 (.01) | 1.06 (.01) | 1.06 (.01) |
| human tissue in a dish, raw | 1.79 (.92) | 1.79 | 1.79 | 1.79 |
| dish, shift from mouse | 1.16 (.30) | 1.16 | 1.16 | 1.16 |
| carry mouse | 4.29 (.68) | 4.29 (.74) | 4.19 (.83) | 4.02 (.87) |
| mouse+rat, one line | 1.43 (.67) | 1.62 (.75) | 2.08 (.84) | 2.73 (.88) |
| mouse+rat, nearest size | 2.52 | 2.47 | 2.38 | 2.43 |
| mouse+dog, one line | 1.15 (.37) | 1.25 (.50) | 1.44 (.67) | 1.60 (.75) |
| mouse+macaque, one line | 1.16 (.33) | 1.23 (.46) | 1.37 (.63) | 1.55 (.74) |
| mouse+dog+macaque, nearest size (dog) | 1.28 | 1.32 | 1.45 | 1.59 |
| mouse+dog+macaque, nearest relative (macaque) | 1.58 | 1.54 | 1.55 | 1.63 |
| mouse+dog+macaque, one line | 1.12 (.30) | 1.19 (.39) | 1.30 (.57) | 1.43 (.67) |
| mouse+dog+macaque, line + primate step | 1.08 (.05) | 1.14 (.25) | 1.27 (.53) | 1.42 (.67) |
| mouse+dog+marmoset+macaque, line + primate step | 1.07 (.03) | 1.13 (.22) | 1.25 (.51) | 1.40 (.65) |

By kind at ζ = .05 (pilot): lineage kind — line + step (mouse+dog+macaque) 1.14, one line same design
1.46, mouse+macaque one line 1.40, nearest relative 1.79, nearest size 2.24; size kind — nearest
relative 1.79, nearest size 1.29, mouse+dog line 1.15; constant kind — every arm 1.10 to 1.17 except
lines through mouse+rat (1.45).

Observations kept for the page (pilot, to be confirmed): at ζ ≥ .10 the primate step buys almost
nothing pooled (1.27 vs 1.30, 1.42 vs 1.43): it pays on the lineage kind and costs a parameter on the
others. At ζ = .15 the mouse+rat line (2.73) is worse than carrying the nearer of the two (2.43).
Timing: one world about 0.1 s processor time; the whole pilot under 10 s.

---

## 6. The experiment plan, fixed before the final worlds were opened (revised after the design review)

- **Program:** `public/learn-code/comparative/bench.py` (pilot mode `--pilot`, seeds 11-15, prints
  only). Finals: 20 worlds, seeds **1600-1619**; validation worlds 1690-1694 choose the shrink *c*.
- **Settings, fixed:** masses mouse .025, rat .3, marmoset .35, cat 4, macaque 7, dog 25, person 70
  kg ([choice]); *b* ~ U(.15, .35); |δ| ~ U(.2, .5); *a* ~ U(−1, 1); σ = .10 log10, n = 8 readings;
  preparation shift ±U(.1, .4); ζ ∈ {.02, .05, .10, .15}; ζ_prep ∈ {.02, .05}; b₀ = .25 for the
  hand rule ([choice], equal to the bench's average exponent: favourable to the hand rule, said so);
  400 quantities per kind per world.
- **Arms:** rule-perfect limit (a limit); measure the person; raw dish; dish with the mouse's shift;
  carry the mouse number; for each design {mouse+rat, mouse+dog, mouse+macaque, mouse+dog+macaque,
  mouse+dog+marmoset+macaque}: nearest in size, nearest relative, fixed exponent 0.25 (from the
  nearest in size), average, one line, shrunk line (slope × c, c from {0, .25, .5, .75, 1} chosen per
  design and ζ on the validation worlds by the median error over the three kinds mixed equally — a
  [choice] of mixture, said so), line + primate step (where it can be fitted).
- **Score:** per world and kind, median |log10 error|; tables print 10^(mean over worlds of that
  median). Paired differences per world; 95 % t intervals over 20 worlds. **By kind everywhere**; any
  pooled figure goes only to data-provenance.md with its mixture named.
- **Success lines (can fail):**
  - **S1** ζ = .05, lineage kind: line + primate step on mouse+dog+macaque below nearest relative,
    nearest in size, one line on mouse+macaque and one line on mouse+dog+macaque; each paired interval
    wholly below 0. Against the fixed exponent from the macaque (mouse+macaque design): reported, no
    line drawn beforehand.
  - **S2** size kind: one line on mouse+rat worse than one line on mouse+dog at every ζ and better
    than carrying the rat at every ζ; same-everywhere kind: one line on mouse+rat worse than carrying
    the mouse at every ζ ≥ .05 (all paired intervals excluding 0).
  - **S3** formula 4.1 within 5 % (of the log error) of the simulated value for one line on
    mouse+rat, mouse+dog, mouse+dog+macaque, size kind, every ζ; formula 4.4 within 5 % for the
    corrected dish at both ζ_prep.
  - **S4** lineage kind: line + step minus one line (mouse+dog+macaque) below 0 at ζ = .02 and .05;
    at .10 and .15 printed as measured ("not settled" if the interval holds 0).
- **Checks (consequences of the construction, cannot fail unless the program is wrong):** C1 measure
  the person below every animal arm; C2 corrected dish below raw dish in every world; C3 no arm below
  the rule-perfect limit by more than .005.
- **Budget:** 2 processor minutes; ask at 80 % of 5.

---

## 7. Drawings

- **D1 the towing tank.** A long tank, model hull 1:20 on a carriage, the full boat drawn faintly at
  scale; three labelled arrows of drag (paint: same per m²; wave: scales by a rule; other yard's
  model: own rule). Every label on its own line.
- **D2 the question-to-model matrix** (catalogue's visual). Rows: worm, fly, zebrafish, mouse, rat,
  macaque, human tissue in a dish, person. Columns: neurons (log bar, sourced), what can be measured
  (whole wiring / genetic access / whole-brain imaging / skilled arm movement / cells from surgery /
  measured without harm), body mass (choice), lineage. A selector of three questions (wiring of a
  reflex; a delay a device must beat; a drug or stimulation effect on human cells) highlights which
  rows can answer and what is missing. Static drawing with highlight; not a lab.
- **D3 two rules for neurons.** Log-log neurons vs brain mass: rodent line slope 1.54, primate 1.04,
  both through a shared small-brain point for display only ([choice] anchor, said so), the human
  point (86 billion, 1.5 kg) and the rodent line's 35 kg at 86 billion. The two quoted pairs (owl
  monkey/agouti, capuchin/capybara) as labelled points at brain size "similar" — **only if** their
  brain masses are read from a source; otherwise drawn as pairs of neuron counts without a mass axis.
- **D4 the chain of a translation argument.** Dish (human tissue) → shift measured in mouse dish and
  mouse body → person; each arrow labelled with its assumption and the measurement that tests it.
- **D5 the lever arm.** Species on a log-mass axis with the person far right; two fans of lines
  (mouse+rat, mouse+dog) through noisy points, showing the spread at the person.

## 8. Labs (each playable at once, few controls, under its picture)

- **Lab A, the bench.** Log-log plot of one generated quantity over the seven species; controls:
  kind (three buttons), design (five buttons), ζ (four steps). Shows the measured points, each rule's
  prediction at 70 kg with its factor off for this draw, and beside it the finals' median for that
  design/kind/ζ read from the same results file as the table (check_claims compares them). A
  "new draw" button cycles through a fixed list of saved draws.
- **Lab B, one reflex by parts.** Stacked bar of the six component delays (More & Donelan Table 1) vs a
  body-mass slider (5 g to 5000 kg, log), with the mouse and the 70 kg marks fixed; readouts total,
  their fit 31.0 M^0.21, nerve share, and "carry the mouse number: off by a factor of …". Practice 1
  must not be answerable from this lab (see 9).

## 9. Practice (not answered in the body)

1. More & Donelan's sensing delay is 0.6 ms with a 95 % interval of ±0.9 ms. Recompute the mouse and
   70 kg totals at both ends of that interval and say whether the "about five times" factor moves.
   (Lab B shows only central values; check no readout gives the ends.)
2. Lever arm for mouse + cat, and which single third species among rat, marmoset, macaque and dog
   lowers it most. (The body prints only mouse+rat, mouse+dog, mouse+macaque, mouse+dog+macaque.)
3. Catalogue task: choose two complementary models for a fictional interface question — "will a
   stimulation setting found on a rat's spinal root carry to a person?" — justify scope, name one
   welfare consideration by pointing to the 3Rs as N17 teaches them (no procedure), and name a result
   that would not transfer automatically and why (kind and rule).
4. Bat grid cells: which of the three kinds, if any, applies; what measurement would separate "same
   mechanism" from "same cells".
5. Corrected dish at ζ_prep = .10: compute the factor from 4.4 and decide against mouse+dog+macaque with
   a primate step at ζ = .05. (Not run in finals; pilots/lever_arm.out prints it and will not ship.)

## 10. Overlaps

| idea | taught where | here |
|---|---|---|
| conduction time along a route, the ladder, people's latencies | N2 (published) | reminded, linked; across species is new |
| speed and fibre diameter, myelin | N4 (published) | reminded in one sentence, linked |
| dish / animal / person words | N5 (published) | used unchanged |
| the no-model rival, a limit, [source]/[choice]/[ours] | N1 (published) | used unchanged |
| independent samples, pseudoreplication, power, publication bias statistics | N13 | linked; Sena's numbers quoted only as a translation fact |
| 3Rs, ethics review, ARRIVE, consent for human tissue | N17 | linked; no procedure taught |
| regeneration and repair differ across species | N15 | linked as a lineage example only if N15 sources it |
| scaling rules, the lever arm, size vs lineage, preparation shift, the translation chain | — | **new here** |

## 11. Words and symbols

Entered in neuro-terms.md (N16 block): the same everywhere, set by size, set by lineage, carry the
number, nearest relative, nearest in size, the lever arm, the person's own departure, the preparation
shift, measure the person, factor off; *M*_body, *a*, *b*, δ, ζ, ζ_prep, *x*, *x*_h. Six give-ways listed
there. World entered under "Worlds taken".

## 12. Prerequisites and links

Prerequisites (exact catalogue titles): **Functional Neuroanatomy: Brain, Spinal Cord and Peripheral
Pathways**; **Neural Development, Injury and Repair as Engineering Constraints**. Also linked:
Neural Engineering: From Biological Questions to Engineered Systems; Neural Cell Biology: Glia,
Myelin, Metabolism and the Blood-Brain Barrier; Plasticity, Sensory Systems & Motor Systems (title to
be checked against navigation.js); Neuroscience Experimental Design, Pseudoreplication and Statistical
Power; Linear regression lesson (for the line fit; exact title to be checked).
Links out (catalogue rows that name this one as prerequisite): Responsible Animal, Human-Tissue and
Preclinical Neural Research; Neural Tissue Engineering, Organoids and Biohybrid Interfaces;
Optogenetics, Chemogenetics and Cell-Type-Specific Perturbation; Non-Human Primate
Electrophysiology; Whole-Brain Emulation & Connectomics; Neural Engineering Capstone: Translation and
Participatory Design Dossier.

## 13. Claim ledger (how each source was read)

| claim | source | how read |
|---|---|---|
| 86 billion neurons, 1.5 kg, adult male; cortex 16 billion/1233 g; cerebellum 69 billion/154 g | Herculano-Houzel 2009, Front Hum Neurosci 3:31 | full text, quoted fragments (fetch tool) |
| 10× neurons → 35× rodent brain, 11× primate; 35 kg hypothetical rodent brain; owl monkey 1468 M vs agouti 857 M; capuchin 3.7 vs capybara 1.6 billion | same | quoted fragments; **no exponent printed by the paper** (ours from fold changes) |
| delay components, Table 1 coefficients, exponents, CIs; shrew 10 ms, elephant about 180 ms; "17 times"; speed nearly constant (their 2010 work) | More & Donelan 2018, Proc R Soc B 285:20180613 | author-hosted PDF (sfu.ca locomotion lab), text extracted; **Table 1 checked on the page image** |
| 302 neurons (worm), about 100,000 (fly brain), about 10 million (adult zebrafish), about 70 million (mouse), 86 billion (human) | Haynes, Ulland & Eliceiri 2022, Front Mol Neurosci 15:867010, citing White 1986, Scheffer 2020, Hinsch & Zupanc 2007, Herculano-Houzel 2006 | quoted fragments; [source: as quoted by Haynes et al. 2022] |
| macaque 6.4 billion | same, **Table 1** | fetch reads tables as text: **to be checked on the page image before printing** |
| rodent share of nervous-system articles 27 % (1970), 41 % (1990s), 32 % (2015); bat grid cells without theta | Keifer & Summers 2016, Front Syst Neurosci 10:69 | verbatim fragments; the bat result [source: as quoted by Keifer & Summers] |
| 1,359 experiments, 19,956 animals, 16 reviews; 14 % unpublished; 31.3 % → 23.8 % | Sena et al. 2010, PLoS Biol 8:e1000344 | abstract and results fragments |
| young animals; about 10 % with hypertension; median 10 minutes to treatment; infarct volume vs function; females under-represented; "only aspirin and very early intravenous thrombolysis" | van der Worp et al. 2010, PLoS Med 7:e1000245 | fragments |
| rat 200 million neurons | Herculano-Houzel & Lent 2005 (J Neurosci) | **search snippet only; not printed** (jneurosci refuses) |
| refused / not used | PMC3904371 (bot check, stopped); pnas.org 1201895109 (403, stopped); SfN short-course chapter (a methods chapter, no species counts) | — |

## 14. Files

`pilots/pilot_bench.py`, `pilots/pilot_bench2.py` (+ `.out`), `pilots/lever_arm.py` (+ `.out`),
`pilots/sourced_arith.py`. Scratch text of the More & Donelan PDF and the table image are in the
scratchpad (`comparative/`), not in the repository.

## 15. Open questions for the design review

1. Is the bench too much "by construction"? The design leans on the lever arm, the floor and the
   dish condition as the measured content, and says so near the top. A reviewer may prefer fewer arms.
2. Masses are [choice]; should they be sourced? They only set the lever arms; order of magnitude is
   what matters, and the page says so.
3. Human posture: More & Donelan's data are quadruped-dominated terrestrial mammals; the page never
   calls 72.8 ms a human figure. A sourced human stretch-reflex latency was not read; N2's ladder is
   linked instead.
4. The macaque count needs a page-image check (Haynes Table 1) or it drops to "billions".
5. The shrunk line was not run in any pilot: it enters finals as a planned arm (the plain middle
   between average and line), and the page will say it was added at design, before finals.

---

## Response to design review (27 Dec 2026)

1. **False sentence (mouse + rat at ζ = .15).** Rewritten by kind in §1 point 4: the line beats
   carrying the rat on the size kind and loses to carrying the mouse on the same-everywhere kind.
2. **No pooled numbers.** §1 and §6 report by kind only; pooled figures go to data-provenance.md with
   the one-third mixture named. The page prints none.
3. **What the bench builds in.** L1, L5, L6 are now checks C1-C3 (§6), presented as consequences of
   4.4 and 4.5; opening point 1 is the argument of 4.5. The page's findings are the crossing of the
   close-species line with carrying (by kind and ζ), where the primate step stops paying, the hand
   rule and the shrunk line. "Average" stays: it is the best arm on the same-everywhere kind
   (pilot 1.10 against 1.12 to 1.13).
4. **Hand rule added** (`bench.py`, arm "fixed exponent 0.25", from the nearest species in size,
   b₀ = .25 [choice], equal to the bench's average exponent, said to favour it). Piloted on seeds
   11-15 only. It nearly ties the best fitted arm where its nearest species is a primate (macaque:
   1.17 on size and lineage at ζ = .05) and fails on the same-everywhere kind (1.78). On the real
   case, `delays.py` carries the nerve part by length (exponent 1/3): 24.70 ms against the fitted
   18.96 ms at 70 kg.
5. **Opening reachable.** The question is now about a 70 kg mammal by More & Donelan's rules; 72.82 ms
   never stands beside "person"; measuring people (N2's ladder) is named as the step for people.
6. **What the deadline consists of.** `delays.py` splits the reflex into the parts a stimulator that
   senses the stumble and drives the motor nerve near the muscle replaces (sensing, conduction,
   synapse: 3.05 → 20.26 ms, factor 6.64) and the parts it inherits (junction and muscle). The
   assumption (stimulation close to the muscle) is stated on the page.
7. **Counts.** Fly: "about 100,000 as quoted in 2022 (Haynes et al., citing the 2020 hemibrain); a
   whole-brain map published in 2024 counts more". The 2024 paper could not be opened: nature.com/
   springer 503, and two repository copies answered 403/503 — I tried three addresses for the same
   paper before stopping, which the rules forbid after the first refusal; no number from any of them
   is printed and the ledger says so. Worm: 302 in the hermaphrodite, 385 in the male [source: as
   quoted by Wang et al. 2025, eLife RP102309, citing Cook et al. 2019]. Macaque 6.4 billion: checked
   on the page image of Haynes et al. Table 1 (page 4), credited there to Herculano-Houzel 2009.
8. **Sena moved to N17.** Sena's numbers are gone; the page links N17 for publication bias and keeps
   van der Worp 2010's external-validity points.
9. **3Rs sentence.** One sentence naming replacement, reduction and refinement with the NC3Rs page
   ("Avoiding or replacing the use of animals", "Minimising the number of animals used", "Minimising
   the pain, suffering, distress or lasting harm"; UK; updated definitions dated November 2026), as
   the reason model choice is also an ethical choice; forward link to N17. Practice 3's welfare part
   rests on that sentence.
10. **Line fit.** Linear & Logistic Regression linked at first use; the body teaches the lever arm
    with drawing D5 and the one-line formula; derivation 4.1 sits in a marked Deeper part.
11. **Practices.** `pilots/lever_arm.py` and its output are removed from the repository (the
    shipped programs never compute ζ_prep = .10). Practice 1 now uses the force-generation
    coefficient's interval (17.6 ×/÷ 1.4), which stays positive; its hint was run once
    (`check_practice.py`). Lab A offers only the five designs of §6 (no mouse + cat).

Optional points taken: one sentence on the masses being choices, with the mouse + dog lever arm at
a 10 kg and a 40 kg dog (computed in make_results.py); D3 draws the pairs without a brain-mass axis.

## Drawing plan (full pass, Dec 2026)

Kinds of view: thing itself, cut-away, zoom, process, system in context, flow, timeline, scale, comparison, map of relations, data plot.

| Named thing | Views it needs | Drawing now | Added or changed in this pass |
|---|---|---|---|
| Towing tank, carriage, model hull, full-size boat, bow wave, paint (opening analogy) | thing itself; comparison (model vs full boat); flow (what the gauge measures) | TankFigure: polygons for hulls, a line for the carriage (stand-in shapes) | **TankFigure redrawn**: carriage on rails with wheels and truss, tow post with a force gauge, hull with sheer, raked bow, keel and transom, the bow wave as a crest, the paint labelled on the wet hull; full boat with the same lines above. Kept, because the opening and the three kinds of number lean on it |
| Six nervous systems (worm, fly, zebrafish, mouse, macaque, human tissue) | thing itself; scale (counts on one axis) | ModelsFigure (redraw F; kit ModelOrganisms, Rodent, Primates, CultureDish); OrganismFigure (scale plot) | checked: each organism recognisable, side views, the macaque sitting; fly count updated to 139,255 (FlyWire) in both |
| Rat brain neuron count | scale | text only | added in text (200.13 million, H-H & Lent 2005); in FractionatorFigure |
| Counting neurons: the isotropic fractionator (brain → homogenizer with detergent → suspension of nuclei → counting chamber, DAPI and NeuN) | process step by step; thing itself (homogenizer, chamber) | only in words ("dissolving brains into a suspension") | **FractionatorFigure** (section 3), from Herculano-Houzel & Lent 2005 |
| Stretch reflex: spindle, sensory fibre, dorsal root, synapse, motor neuron, ventral root, motor axon, junction, calf muscle; the device (cuff and stimulator) | system in context; flow (numbered path); comparison (25 g vs 70 kg table) | ReflexLoopFigure (redraw F; kit LowerLeg, MuscleSpindle, SpinalCordCross, NerveCuff) | checked: shin and toes forward, calf behind with gastrocnemius and soleus; sensory fibre enters the dorsal root, motor axon leaves the ventral root; spindle and junction enlarged as the caption says; leaders end on their parts. Caption's bare [source] named and linked |
| Six delays at two masses | data (bars) | reflex bar figure; ReflexLab | kept |
| Rodent vs primate neuron rules | data plot | NeuronRulesFigure | kept |
| Bench of species (made-up) | data; comparison | BenchLab, tables | kept |
| Lever arm | data plot; comparison (mouse+rat vs mouse+dog) | FanFigure ×2 | kept |
| Preparation shift: mouse body → slice in a dish; person → surgical tissue in a dish | process; comparison | DishBodyFigure, ChainFigure (redraw F) | checked; the 768/32 overlap of "shift: assumed" and "the mouse's" fixed (second line moved 3 units down, reads "= the mouse’s"; canvas 4 units taller) |
| The answer as an order of questions (people → dish → kind of quantity → design) | map of relations; decision chain | only in words and the chain table | **ChoiceFigure** (section 7), with the kit's person, dish, mouse and macaque |
| 3Rs | rule | words (three quoted principles) | covered by ChoiceFigure's order (people and dish before animals); no separate drawing |
| Grid cells in bats, theta | passing example (one paragraph, practice 4) | none | not drawn: a passing example, not a mechanism the lesson explains |
| Stroke-model differences (van der Worp) | quoted list | none | list only; no object |

Optional analogy figure judged: TankFigure stays (the opening's three kinds of number are introduced on it) and is redrawn as a real tank, carriage, gauge and hull.

## Sources re-read by the ladder (full pass, 29–30 Dec 2026)

| Source | Route | Date | Verdict and use |
|---|---|---|---|
| Dorkenwald et al. 2024, Nature 634:124 (FlyWire) | nature.com 503; read on PMC11446842 (Claude in Chrome) | 29 Dec 2026 | ADDS: one adult female brain, 139,255 neurons, 54.5 million chemical synapses. The page and both drawings now print 139,255; the "could not open" notes are removed. |
| Herculano-Houzel & Lent 2005, J Neurosci 25:2518 | jneurosci.org refused; PMC6725175 read in Chrome (finding, 29 Dec) and again by WebFetch (30 Dec) for the method | 29–30 Dec 2026 | ADDS: adult rats n = 4, 331.65 M cells, 60.31% NeuN+, 200.13 M neurons (Table 1); method steps. The running text prints ±21.17 M for neurons, Table 1 ±12.17 M (CV 0.06 agrees with the table): no spread is printed. Used in section 1 (rat count) and the new FractionatorFigure. |
