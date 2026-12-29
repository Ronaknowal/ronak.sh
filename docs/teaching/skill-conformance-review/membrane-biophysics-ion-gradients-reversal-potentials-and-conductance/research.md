# Membrane Biophysics: Ion Gradients, Reversal Potentials and Conductance — design (stage 1)

Topic id `membrane-biophysics-ion-gradients-reversal-potentials-and-conductance`, module
computational-neuroscience, position 9 (row N9). Stage 1: research and design only. Short
name proposed for programs and drawing classes: `membrane`, classes `mbx-*`.

Catalogue promise (src/learn/data/curriculum/neural-expansion.js): outcomes "interpret
reversal potential and driving force with explicit sign conventions" and "predict how
changing a conductance changes voltage and input resistance"; sequence: balance diffusion
with electrical force, Nernst with units, combine permeabilities and conductances carefully,
the equivalent circuit, depolarising / hyperpolarising / shunting. Visual question: "Does
opening a channel always excite a neuron?" Misconceptions: depolarising is not always more
spikes; reversal and resting potential are not interchangeable. Review focus: temperature
conventions, logarithm bases, concentration assumptions, GHK against conductance models.
All of these are covered below; nothing in the plan is dropped.

## 1. The reader's question and its answer, in plain words

**Question (opening).** An engineer wants to quiet a group of neurons and puts a channel in
their membranes that opens on command and lets chloride through. Chloride channels are
"the inhibitory ones". Will opening it quiet the cells? A published study answers no for one
part of the cell: in mouse cortical neurons a light-gated chloride channel quieted the cell
body but depolarised the presynaptic terminals enough to release transmitter (Messier et al.
2018, eLife, from the abstract). So the question becomes: **what do you have to know about a
channel, and about the moment it opens, to say whether opening it makes a cell harder or
easier to drive past its firing point?**

**Answer (plain).** Not the channel's name. Each kind of ion has a voltage at which its flow
through an open channel stops and reverses, the reversal potential, set by the ion's
concentrations on the two sides and by temperature. An open channel always pulls the
membrane voltage towards that value, at a speed set by its conductance and the membrane's
capacitance. Whether that helps or hinders firing depends on where the reversal potential
lies against the voltage the cell *would otherwise have at that moment*:
- opening at the same moment as an excitatory input: compare the reversal potential with
  the firing mark (threshold). Below the mark it hinders, even if it depolarises the
  resting cell. In our simulation the dividing line lay about 2 mV below a mark at −50 mV.
- opening well before (20 to 40 ms): compare it with rest. A chloride opening that
  depolarises the resting cell then leaves charge on the membrane that helps a later input.
  The dividing line moved to between 1 and 6 mV above rest.
- a channel whose reversal potential equals rest moves nothing at rest and still halves the
  response to an input of the same size when its conductance equals the rest of the
  membrane's: shunting.
The simple rules, named unsoftened: **"chloride is inhibitory"** (the label rule) was right
in 53 to 56 % of our grid of cases; **"open it at rest and see which way the voltage moves"**
(the rest test) in 84 to 88 %; **"compare its reversal potential with the mark"** (the mark
rule) in 87 to 91 %. The rule that adds the lesson's three ideas together (driving force ×
conductance, smoothed by the membrane time constant) was right in 97 to 99 % [ours, pilot,
grid fixed below; shares belong to that grid and are not properties of real cells]. The
mark rule is the simple rule to beat and stays beside every result.

**What the engineer does differently after reading.** Measures or estimates the reversal
potential *where the channel sits* instead of reading it off the channel's name; checks
input resistance as well as voltage when testing an "inhibitory" tool (a voltage test at
rest cannot see shunting); considers when the channel opens relative to the input it is
meant to oppose; and, where a compartment has a different reversal potential (Messier et
al.'s terminals), keeps the channel out of it. No claim about any device, therapy or
patient is made.

## 2. The world: the canal lock with side basins (all numbers invented)

A canal lock: a chamber whose water level can be raised and lowered, joined by long narrow
pipes (culverts) to several basins kept at fixed levels — the upper reach, the lower reach,
and side basins between. Each culvert has a valve. Long narrow pipes are chosen on purpose:
flow through them is proportional to the difference in level [choice; laminar flow], so
the world obeys the same arithmetic as the membrane. Keepers pump water back up into the
basins at night, so their levels do not drift.

| lock | membrane | symbol |
|---|---|---|
| chamber level | membrane voltage (inside minus outside) | *V* (mV) |
| a basin's level | an ion's reversal potential | *E*_X (mV) |
| how far a culvert's valve is open | that ion's conductance | g_X, subscripted (see section 11) |
| flow through a culvert | that ion's current | *I*_X |
| the chamber's surface area | membrane capacitance | *C*_m, *C* |
| keepers pumping water up at night | the sodium–potassium pump | — |
| the level marked on the lock wall | the firing mark (threshold), drawn, not explained | θ (mV) |

What the lock makes visible without equations:
- flow through a culvert stops when the chamber is at that basin's level and reverses when
  it passes it (hence "reversal");
- with several valves open the chamber settles at a level weighted by how far each valve is
  open (the parallel-conductance equation);
- a large chamber fills slowly; opening any valve, even to a basin at the chamber's own
  level, makes it settle faster (τ = *C*/g_total);
- opening a culvert to a side basin at exactly the chamber's level moves nothing, but the
  same inflow from the upper reach now raises the chamber less: shunting;
- a basin above the chamber but below the mark raises a resting chamber yet holds a rising
  one back.
Where the lock stops (said on the page): a basin's level is set by keepers, while a
reversal potential is set by a balance of diffusion and electrical force (section 4a); the
real culverts of a membrane are not linear (section 4c); the lock has one chamber, a neuron
has a branching shape (row 12).

Checked against neuro-terms.md "Worlds taken" (dropped ruler, stairwell microphone, arm and
mug, thumb and keyboard, thermometer on the jar, brook) and the repository: "shower tap" is a
practice in reptile.jsx (avoided: no taps, no showers, no temperatures in this world); "canal"
appears only as a route name in exploration.jsx; no lock, sluice or culvert anywhere. No pond
(side *basins*, never "pond"), no heat, no thermometer.

## 3. Story, section by section, with bridges and the need for each idea

0. **Opening.** The engineer's chloride channel; Messier et al.'s soma-quiet,
   terminals-release result; the question; the three simple rules stated now, their scores
   stated now (section 1). Then the lock, drawn once, labelled part by part.
   *Bridge:* to answer, we need the voltage a channel pulls towards. Where does it come
   from?
1. **Why a membrane has a voltage at all.** Concentrations: potassium high inside, sodium
   high outside [source: Gerstner et al., textbook: K 140 in / 5 out, Na 10 / 145 mM]. A
   membrane open only to potassium: potassium diffuses out, leaves negative charge behind,
   the charge pushes back; the two balance at one voltage. *Need:* without this the
   reversal potential is a number to memorise.
   *Bridge:* how large is that voltage, and how many ions does it take?
2. **The Nernst equation, with units, temperature and logarithm base.** Derivation from the
   Boltzmann ratio (derivation D1). Worked: *E*_K = −89.1 mV and *E*_Na = +71.5 mV at 37 °C,
   −84.2 and +67.6 at 20 °C [ours]; the textbook's +67 and −83 mV are room-temperature
   values (the source says "room temperature") — the review-focus trap shown explicitly.
   *k_B T_K/e* = 26.73 mV at 37 °C; 61.5 mV per factor of ten at 37 °C and 58.2 at 20 °C
   (natural log against base-10 shown side by side). **How many ions?** For N1's 20 µm
   sphere at 0.9 µF/cm² (11.31 pF), 83 mV takes 0.939 pC, 5.9 × 10⁶ ions, 1.7 × 10⁻⁵ of the
   potassium inside, a change of 2.3 µM in 140 mM [ours]. So charging the membrane does not
   use up the gradient; the gradient is the fuel, the charge is a thin film. The pump
   "exchange[s] three intracellular Na+ ions for two extracellular K+ ions" per ATP and is
   electrogenic [source: Forrest 2014]: it keeps the fuel topped up. This also answers N1's
   open line ("more charge crosses than the capacitance alone demands"): at rest the
   potassium and sodium currents are not zero, only their sum is; that steady crossing is
   charge the capacitance never asked for, and the pump's bill (the spike-time overlap
   stays row 10's).
   *Bridge:* real membranes let several ions through. One Nernst value cannot be the rest.
3. **Several ions: the Goldman–Hodgkin–Katz voltage equation.** Stated with its assumptions
   quoted from Alvarez & Latorre 2017 (constant field, concentrations at the edges
   proportional to the bath, homogeneous membrane). Worked: squid axon concentrations from
   Ermentrout's course notes with permeability ratios 1 : 0.03 : 0.1 give −70.6 mV at 20 °C,
   matching the notes' −70 mV; Hodgkin & Katz's resting ratios 1 : 0.04 : 0.45 [source: as
   quoted by Alvarez & Latorre] give −66.5 mV, their peak ratios 1 : 20 : 0.45 +43.6 mV
   [ours]. Mammalian concentrations with 1 : 0.05 : 0 give −65.2 mV at 37 °C, the textbook
   resting value [ours]. *Need:* rest is a compromise, not any ion's reversal potential (the
   catalogue misconception).
   *Bridge:* GHK speaks of permeabilities. Circuits speak of conductances. Are they the same?
4. **Driving force and conductance; the membrane as batteries and resistors.**
   (a) Current through one kind of channel: *I*_X = g_X (*V* − *E*_X), the sign convention
   fixed once: current is positive when positive charge leaves the cell (outward), so a
   positive current lowers *V*. *V* − *E*_X is **the driving force**. The lock's culvert.
   (b) **Parallel-conductance rest**: *V*_rest = Σ g_X *E*_X / Σ g_X (D2), the chamber's
   weighted level. (c) **Permeability is not conductance.** The GHK current equation is not
   a straight line: the chord conductance of potassium at the textbook concentrations is
   0.73 of its −65 mV value at −100 mV and 1.28 at −40 mV; sodium's runs the other way (1.15,
   0.88) [ours]. The reversal point is exact in both pictures; the slope is not. **The
   permeability shortcut** (plugging permeability ratios into the weighted average) gives
   −80.9 mV for the squid where GHK gives −66.5, and −81.4 against −65.2 for the mammalian
   set [ours]: a named rival that fails by about 15 mV. Rectification as an effect of
   unequal concentrations is quoted from Alvarez & Latorre's Figure 3 legend.
   *Bridge:* the weighted average tells where the voltage goes. How fast does it get there?
5. **Capacitance and the membrane time constant.** *C* d*V*/d*t* = −Σ g_X(*V* − *E*_X) +
   *I*_inj (D3), N6's RC step with several batteries. τ_m = *C*/g_total, *R*_in = 1/g_total;
   typical τ_m "in the range of 10ms" [source: Gerstner et al.]. Opening *any* conductance,
   whatever its reversal potential, lowers input resistance and shortens τ_m (the chamber
   settles faster with any valve open). *Need:* timing in section 7 is a capacitance effect.
   *Bridge:* now open one extra channel and ask what it does to a cell that is being pushed.
6. **Depolarising, hyperpolarising, shunting.** The **pull rule** (D4): adding a
   conductance g_c at *E*_c to a membrane that would settle at *V*₀ with total conductance
   *G*₀ moves the settled voltage to (*G*₀*V*₀ + g_c*E*_c)/(*G*₀ + g_c): towards *E*_c, from
   wherever the cell would otherwise be. Three cases, one lab. Shunting: *E*_c = rest moves
   nothing at rest, and an input's steady effect is divided by 1 + g_c/*G*₀; Holt & Koch's
   abstract states the subthreshold divisive effect as established. *Need:* this is the
   steady-state answer to the opening, and it gives the mark rule.
   *Bridge:* the opening's case has an input that comes and goes. Does the steady answer
   survive timing?
7. **The experiment: when does a chloride opening help?** (Plan in section 6.) The map of
   reversal potential × timing, the true boundary, the four rules' boundaries drawn on it,
   scores. The boundary sweeps from just below the mark (coincident) to just above rest
   (opening 40 ms earlier). Why: section 5's capacitance keeps the charge after the opening
   has closed; the driving-force rule shows it.
   *Bridge:* back to the engineer.
8. **What changes for the engineer.** Measure *E* at the site; measure input resistance
   (voltage alone misses shunting: the rest test says "no effect" for a pure shunt that
   raised the needed input by 0.20 in log, about 22 % [ours, pilot 1, τ_m 20 ms]); mind the
   timing; Messier et al.'s targeting result as the published instance (abstract). Hui et
   al. 2022 for chloride changing over development ("from 37 mM at E18, to 12 mM at P16",
   their fragment, species not stated in the part read) and the sentence that GABA "may still
   act to reduce postsynaptic activity by shunting". Simple rivals in a closing table.
9. **Where the description stops.** Linear currents (section 4c) — a control run with GHK
   chloride current in the finals says how much the boundary moves; one compartment (row
   12); a drawn mark and no spike mechanism (row 10); concentrations held fixed (a strong
   long chloride current in a thin process could change them: untested here); bicarbonate
   through the same channels not modelled.
10. **Ending, the question row 10 answers.** Holt & Koch report that shunting, divisive below
   threshold, has "a subtractive effect on the firing rate in most circumstances", because
   firing "effectively clamps the somatic membrane potential". That needs a membrane that
   fires. Every conductance here was opened by hand and the mark was drawn on the wall: what
   opens sodium channels by itself when the voltage reaches the mark, what closes them, and
   how much of it does a leaky integrator with a drawn threshold keep? → *Hodgkin-Huxley &
   Leaky Integrate-and-Fire Models*.

## 4. Overlaps

| idea | taught where | here |
|---|---|---|
| resting state as an event's starting point, −65 mV, energy budget | N3 (`signalling.jsx`), which says "why the balance sits where it does is the subject of Membrane Biophysics" | reminded in one line, then **new**: the balance itself |
| Ohm's law, Q = CV, RC step, τ = RC, unit checks | N6 (`neuro-circuits.jsx`), which says this page "builds the cell's membrane out of exactly this capacitor" | reminded with link; **new**: several batteries, τ = C/g_total |
| 0.9 µF/cm², 20 µm sphere, 0.905 pC at 80 mV, driving force as a choice | N1 (`neural-engineering-questions.jsx`), which defers "where the capacitance and the driving force come from" here | reused numbers (same sphere: 11.31 pF); **new**: driving force defined, ion share 1.7 × 10⁻⁵ |
| pumps' cost to tissue, glia, potassium buffering | N4 (`glia-myelin.jsx`) | linked only |
| spike mechanism, gating, LIF threshold/reset, firing rates | row 10 | not taught; the mark is drawn |
| spread along dendrites, length constant | row 12 (Cable Theory) | not taught; one compartment said once |
| measuring R_in, τ, E by clamp; series resistance | Intracellular Electrophysiology row | linked as the way to measure what section 8 asks for; no method taught |
| light-gated tools as such | Optogenetics, Chemogenetics… row | only the reversal-potential point; no tool advice |
| filters, LTI | N7 | the membrane as low-pass is N7's; here τ only as a settling time |

## 5. Derivations, with conditions

- **D1 Nernst.** At equilibrium for one ion species the electrochemical potential is equal
  on both sides: k_B T_K ln[X]_i + z e V_i = k_B T_K ln[X]_o + z e V_o, so
  *E*_X = (k_B T_K / z e) ln([X]_o/[X]_i). Conditions: one permeant species, ideal dilute
  solution (concentrations stand for activities), steady state. Per mole the same factor
  reads RT/F; F = 96 485.332 12 C/mol and R = 8.314 462 618 J/(mol K), both exact [source:
  NIST/CODATA]. Base-10: 2.303 k_B T_K/e per decade.
- **D2 Parallel conductance.** With linear currents and no net current at steady state,
  Σ g_X(*V* − *E*_X) = 0 ⇒ *V* = Σ g_X *E*_X/Σ g_X. Conditions: linear (ohmic) currents,
  pumps' own current ignored or added as one more term, steady state. With GHK currents the
  same formula holds exactly only with chord conductances evaluated at that *V* (circular,
  so a check, not a predictor).
- **GHK voltage equation.** *V* = (k_B T_K/e) ln[(Π_K[K]_o + Π_Na[Na]_o + Π_Cl[Cl]_i)/
  (Π_K[K]_i + Π_Na[Na]_i + Π_Cl[Cl]_o)]. Conditions: constant field, independent ions,
  concentrations at the membrane edges proportional to the bath, homogeneous membrane
  (Alvarez & Latorre's quotations of Hodgkin & Katz), monovalent ions only, zero net
  current, pump current ignored. Deviations listed by the same review: saturation, surface
  charge, single-file multi-ion pores.
- **D3 Membrane equation.** *C* d*V*/d*t* = −Σ g_X(t)(*V* − *E*_X) + *I*_inj; with constant
  conductances the solution is N6's exponential with τ = *C*/Σg and target D2. Exact update
  used by every program (exponential Euler with conductances frozen for one step; exact for
  piecewise-constant conductances). Step 0.025 ms; finals check 0.0125 ms.
- **D4 The pull rule.** From D2: (*G*₀*V*₀ + g_c*E*_c)/(*G*₀ + g_c) = *V*₀ + g_c(*E*_c −
  *V*₀)/(*G*₀ + g_c). Corollaries (steady inputs only): with *E*_c below θ an opening can
  never cause a crossing, only prevent one; above θ only the reverse; *E*_c = *V*₀ changes
  nothing at the steady level but divides any added steady input's effect by 1 + g_c/*G*₀.
  Conditions: steady state of linear currents. Section 7 shows where timing breaks the
  corollaries.
- **D5 The driving-force rule (linearised).** Small extra conductance g_c(t): its effect
  δ(t) on the voltage obeys *C* dδ/dt = −*G*₀(t) δ + g_c(t)(*E*_c − *V*₀(t)), *V*₀ the
  trajectory without it. Sign of δ at the moment *V*₀ peaks predicts help or hindrance.
  Conditions: first order in g_c (it ignores the opening's change to the trajectory);
  strength 4 × g_L is outside "small" and is in the grid to show where it frays.

## 6. Experiment plan, fixed before the finals

**Model.** One compartment, *C*_m = 0.9 µF/cm² [source: Gentet et al. 2000, through N1],
*E*_L = −65 mV [source: Gerstner et al., the resting value], τ_m = 10 ms main [source:
Gerstner et al., "in the range of 10ms"] with 20 and 40 ms as sensitivity [choice], mark
θ = −50 mV [choice], excitatory conductance α-shaped, τ 2 ms, *E*_e = 0 mV [choice], the
opening α-shaped, τ 10 ms [choice], reversal *E*_c swept. Linear currents (main) and GHK
chloride current scaled to the same chord conductance at −65 mV (control). Threshold
crossing of a passive membrane counts as "reached the mark"; nothing fires.

**Score per case.** effect = ln(needed excitatory peak conductance with the opening /
without it), found by bisection (30 halvings). Positive = hinders, negative = helps.
Cases with |effect| < 0.02 are counted and set aside (printed: 64 of 840 at τ_m 10 ms in
pilot 2).

**Grids.** Development grid (pilot 2, already seen): *E*_c −85 to −35 mV in 2.5 mV steps,
strengths 0.5, 1, 2, 4 × g_L, onset of the opening −40 to +5 ms in 5 ms steps relative to
the excitatory onset. **Final grid (unseen):** *E*_c −83.75 to −36.25 mV in 2.5 mV steps,
strengths 0.7, 1.4, 2.8, 5.6 × g_L, offsets −37.5 to +2.5 ms in 5 ms steps; τ_m 10, 20,
40 ms. No seeds: the model is deterministic; the fresh grid plays the part of fresh worlds.

**Arms (each says what it is told).**
1. the label rule — told only "chloride": always "hinders".
2. the rest test — told the voltage change when the opening is held open alone at rest
   (sign; "no effect" within ±0.5 mV, scored wrong where |effect| ≥ 0.02).
3. the mark rule — told *E*_c and θ.
4. the moment rule — told *E*_c and the voltage the cell would have when the opening peaks.
5. **the two-case rule** (written before the finals, never piloted): mark rule if the
   opening's peak falls within 10 ms of the excitatory onset, rest test otherwise.
6. the driving-force rule (D5) — told *E*_c, the opening's time course, τ_m and the
   trajectory without the opening.
7. "try it" — the simulation itself with the opening: the truth, printed as **a limit**,
   never scored. On a real cell it is the experiment the engineer can always run, once per
   site and timing.

**Success lines (numbers).**
- L1 (the main claim): at offset 0 the true boundary lies within 4 mV of θ, and at offset
  −37.5 ms it lies closer to rest than to θ, for every strength and τ_m. Pilot: 2.1 to 2.4 mV
  below θ; at −40 ms 1.3 to 6.2 mV above rest.
- L2: the driving-force rule ≥ 0.95 on the final grid at each τ_m (pilot .974/.986/.994).
- L3: the mark rule beats the rest test at τ_m 10 ms and the label rule everywhere; the
  page reports the τ_m at which the rest test catches up (pilot: 40 ms, .878 vs .872).
- L4 (control): with GHK chloride current the boundary moves by ≤ 1 mV at offsets 0 and
  −37.5 ms.
- L5 (shunt check): *E*_c = −65 mV, held constant at g_c = g_L: a steady input's effect
  divided by 2.00 ± 0.01 (D4) and a brief excitatory input's peak divided by less than that
  (printed, no line).
- L6: halving the step leaves every printed digit.
**What could come out otherwise:** the two-case rule may equal the driving-force rule (then
the page prints the one-line rule as the practical answer, rule from the batch notes); the
boundary at −37.5 ms may stay nearer θ at τ_m 10 ms for the strongest opening (pilot −58.8
vs rest −65 and θ −50: close to the middle) — then L1 is printed as failed for that cell
and the sentence is narrowed. If the GHK control moves the boundary more than 1 mV, section 9
carries both maps.
**Budget:** 10 processor minutes for finals (pilot 2 took 38 s for three τ_m); ask at 8.

## 7. Pilot numbers (all [ours], development grid, programs in `pilots/`)

pilot2 (840 cases per τ_m; correct share on cases with |effect| ≥ 0.02):

| τ_m | label | rest test | mark rule | moment rule | driving-force rule |
|---|---|---|---|---|---|
| 10 ms | .564 | .835 | .907 | .888 | .974 |
| 20 ms | .544 | .860 | .883 | .917 | .986 |
| 40 ms | .528 | .878 | .872 | .937 | .994 |

True boundary (strength 1 × g_L), τ_m 10 ms, by onset of the opening: −40: −60.8; −20:
−58.3; −10: −56.6; 0: −52.3; +5: −50.1 mV. At τ_m 40 ms: −63.7, −60.9, −58.0, −52.4, −50.3.
Strength moves the −40 ms boundary from −61.3 (0.5 g_L) to −58.8 mV (4 g_L) at τ_m 10 ms.
Baseline needed excitatory peak: 0.839, 1.369, 2.392 × g_L.
pilot1 (τ_m 20 ms, coarser grid, offsets up to +10 ms): label .447, rest .651, mark .714 —
the "+10 ms" column (opening after the peak) had no effect and every rule was scored wrong
there; that is why the finals stop at +2.5 ms. Reported, not hidden.
pilot3: E_K −89.1 / −84.2, E_Na +71.5 / +67.6, E_Cl −75.9 / −71.8 mV at 37 / 20 °C
(E_Cl from [choice] 120 out / 7 in mM); per decade 61.54 mV at 37 °C, 58.17 at 20 °C,
55.45 at 6.3 °C; sphere 11.310 pF, 0.9387 pC at 83 mV = 5.86 × 10⁶ ions, share 1.66 × 10⁻⁵,
2.32 µM; squid GHK −70.6 (1:0.03:0.1), −66.5 (1:0.04:0.45), +44.2 (1:15:0.1), +43.6
(1:20:0.45) at 20 °C, at 6.3 °C −67.3, −63.4, +42.1, +41.6; permeability shortcut −86.8,
−80.9 (squid, 20 °C), −80.8 and −81.4 (mammalian); chord conductance tables as in section
3.4c. One check matters: the notes' −70 and +44 mV reproduce at 20 °C, not at 6.3 °C, so
the page prints the temperature with every GHK number. Processor time so far 46 s.

## 8. Drawings (each a drawing of the object, labels on their own lines)

- F1 **the lock**, opening: chamber, three basins at levels, culverts with valves, the mark
  on the wall, flow arrows; beside it the same thing as a membrane circuit (capacitor, three
  battery-and-resistor branches). Colour = ion identity (K, Na, Cl, leak), kept in every
  later figure; the lock's basins take the same colours.
- F2 **Nernst balance**: membrane with potassium pores, diffusion arrow vs electric arrow,
  charge film drawn as a thin layer on both faces; the 5.9 million out of 3.5 × 10¹¹ shown
  as a scale bar of the film's thickness against the interior.
- F3 **voltage axis ruler**: E_K, E_Cl, rest, mark, E_Na on one vertical millivolt axis at
  20 °C and 37 °C (two ticks per ion) — the temperature trap made visible.
- F4 **I–V lines**: linear vs GHK current for K and Na, crossing zero at the same point,
  slopes diverging; chord conductance at two voltages drawn as lines from E.
- F5 **charging traces**: the RC step with several batteries, τ before and after opening a
  shunt.
- F6 **the map** (section 7): E_c × onset, coloured by effect (diverging scale, blue
  hinders, orange helps), with the true boundary as a solid line and the mark rule (θ,
  horizontal), the rest test (rest, horizontal) and the two-case rule drawn on it.
- F7 closing table (each column named).

## 9. Labs (play at once, controls directly under the drawing they change)

- **Lab A — one extra channel.** Controls: its reversal potential (−90 to +10 mV), its
  conductance (0 to 5 × g_L). Shows: the steady voltage, R_in and τ_m as numbers; the
  lock's chamber level and the culvert's flow arrow (direction flips at E); a test input's
  response with and without the channel, both traces. Question: when does opening it make
  the same input reach less high?
- **Lab B — timing.** Controls: E_c and the opening's onset relative to the input. Shows:
  the two traces against the mark, the needed-input ratio, and the cell of F6's map lit up.
  Built from the same saved grid as F6 (check_claims compares lab and table). Both labs swept
  to all control ends for labels and lines before hand-in.

## 10. Practice (answers not in the body; checked against page, outputs and lab states in stage 2)

1. Extracellular potassium doubles from 5 to 10 mM in a 37 °C tissue. New E_K? With the
   permeability ratios 1 : 0.05 : 0, how far does GHK rest move? Why less than E_K?
2. Calcium: 2 mM outside, 100 nM inside [choice], z = 2, 37 °C. E_Ca, and why z halves the
   millivolts per decade.
3. A cell reads R_in 200 MΩ and τ_m 20 ms. Find C. A 5 nS conductance at rest's reversal
   potential opens: new R_in, τ_m, and the factor by which a small steady input's effect
   shrinks.
4. Mark at −45 mV, rest −70 mV, a channel at −55 mV opening 30 ms before a strong input and
   again at the same moment: what do the mark rule and the rest test say in each case, what
   does section 7's result predict, and then what does Lab B show? (Lab B's ranges must not
   reach these exact settings; check in stage 2.)
5. Why does the permeability shortcut fail? Give a condition under which permeability
   ratios and conductance ratios would agree for two ions.

## 11. Symbols and words (neuro-terms.md read; new ones proposed there under N9)

Taken over: *C*_m (µF/cm²) and *C* (pF) from N1; τ in ms (round 3) as τ_m; *k_B* and
**T_K** from N6 (Nernst is written k_B T_K/(ze); RT/F once as the same number per mole);
**Π** for permeability (round 5, N4); [source] / [choice] / [ours] and sub-markers; "a
limit"; "dish / animal / person" for every biological number; voltage always with place
("across the membrane"); N6's "the floor" not used.
New: *V* membrane voltage across the membrane (mV, inside minus outside); *E*_X reversal
potential of ion X; **driving force** *V* − *E*_X; *I*_X with **outward positive**;
*R*_in input resistance; *z* valence; [X]_i, [X]_o; **θ** the mark (mV across the
membrane, drawn, mechanism left to row 10; *T* stays N3's extracellular detector
threshold); **the pull rule**, **the permeability shortcut**, **the label rule**, **the
rest test**, **the mark rule**, **the two-case rule**, **the driving-force rule**, **shunting**
(an opening whose reversal potential equals the voltage the cell would otherwise have).
**Clash for the coordinator:** conductance per area is written *g* with a subscript in every
source (g_K, g_Na, g_L) and row 10 will inherit it; N2 holds bare *g* for gravity and N1 uses
γ for single-channel conductance. Proposal: subscripted g_X allowed (never bare); fallback
*G*_X. *R* for the gas constant is avoided (round 3: *R* is a firing rate); *F* is N4's
blood flow, so the Faraday constant is named in words once.

## 12. Prerequisites and links

Prerequisites (exact catalogue titles): Neurons, Synapses & Neural Signaling; Physical Units
and Circuit Foundations for Neural Engineering; Algebra, Functions, Exponentials &
Logarithms (natural and base-10 logs). Links in: N1, N3, N6 (all three already link here).
Links out: Hodgkin-Huxley & Leaky Integrate-and-Fire Models (the ending); Cable Theory and
Multicompartment Neuron Models; Intracellular Electrophysiology: Current Clamp, Voltage
Clamp and Model Validation; Optogenetics, Chemogenetics and Cell-Type-Specific
Perturbation; Neural Cell Biology (pumps' cost); Signals and Systems for Neuroengineering
(the membrane as a filter); Ordinary Differential Equations & Linear Systems (D3).

## 13. Claim ledger (how each source was read)

| claim | source | how read |
|---|---|---|
| K 140/5, Na 10/145 mM; E_Na ≈ +67, E_K ≈ −83 mV at "room temperature"; rest ≈ −65 mV; pumps return "just as many ions" | Gerstner, Kistler, Naud & Paninski, *Neuronal Dynamics*, online ch. 2.1 | fetched 27 Dec; numbers came in the tool's summary with short fragments → **[para] until re-read in stage 2** |
| τ_m "in the range of 10ms"; τ_m = RC; passive equation | same book, ch. 1.3 | fetched; fragment quoted |
| F, R exact | NIST CODATA pages | fetched, values read |
| GHK assumptions; H&K ratios 1:0.04:0.45 rest, 1:20:0.45 peak; failure modes; rectification from asymmetry | Alvarez & Latorre 2017, *J Gen Physiol* 149:911–920 (rupress, article-minimal page) | fetched; fragments quoted; H&K 1949 itself unread → "[source: as quoted by Alvarez & Latorre]" |
| squid concentrations K 400/10, Na 50/460, Cl 40/540 mM; ratios 1:0.03:0.1 → −70 mV; 1:15:0.1 → +44 mV | Ermentrout, course notes "passive2", node3 (1998) | fetched; the concentrations are my reading of the worked sum's terms (the page has no table) → [para]; reproduced by us at 20 °C |
| 0.9 µF/cm² | Gentet, Stuart & Clements 2000 (via N1's accepted page; abstract) | not re-read by N9; cited through N1 |
| pump exchanges 3 Na⁺ for 2 K⁺ per ATP, electrogenic, one net charge per cycle | Forrest 2014, *Front Physiol* 5:472 | fetched; two fragments quoted |
| GtACR2 quiets soma, depolarises terminals, release; lowering axonal chloride reduces it; somatodendritic targeting reduces release | Messier, Chen, Cai & Xue 2018, *eLife* 7:e38506 | elifesciences.org served no text (script); abstract via Europe PMC REST → summary **[para]**; quote fragments to be taken in stage 2 from the same abstract record |
| immature chloride "from 37 mM at E18, to 12 mM at P16"; GABA "may still act to reduce postsynaptic activity by shunting" | Hui, Chater, Goda & Tanaka 2022, *Front Mol Neurosci* 15:893111 | fetched first 100 000 of 305 651 characters; fragments; species of the 37/12 mM not seen |
| shunting divisive below threshold (stated as shown), subtractive on firing rate | Holt & Koch 1997, *Neural Comput* 9:1001–1013 | Caltech repository abstract, fragments quoted |
| Kilb 2021, "When are depolarizing GABAergic responses excitatory?" | *Front Mol Neurosci* | **unread**: a guessed Frontiers address returned 404, then PMC bot-checked; stopped with that document as the rule requires |
| a mammalian concentration table with chloride | Henley, *Foundations of Neuroscience* (MSU open book) | **unread**: 403. Chloride 120/7 mM is therefore a [choice] |
| Hodgkin & Huxley 1952 | — | **unread by rule**; no number from it is needed |
| Jäckle 2017 arXiv:1703.03766 (pump-based account of rest) | arXiv abstract | read; optional further reading only |

## 14. Open questions for the design review

1. The symbol clash g (section 11); N7, written in parallel, uses *G_L*, *G_s* (nS) and
   waits on this row. N7 also names a rival "the driving-force rule"; N9 offers to call its
   arm 6 "the smoothed pull" if the name goes to N7.
2. Is the canal lock acceptable against reptile.jsx's shower practice (no taps, no
   temperatures here) and the round-5 pond ruling (no pond word)?
3. The main experiment's truth is the lesson's own model; the rules are its
   simplifications. Is "in our model" plus the GHK control enough, or should the truth carry
   a second mechanism (e.g. GHK for all currents)?
4. Mammalian chloride concentrations are a [choice] because the one table found was refused.
   Acceptable, given that the experiment sweeps E_c anyway?
5. Messier et al. is known from its abstract only; the page uses it only for the
   qualitative soma/terminal contrast.

## Response to design review (round 9, written before the finals were run)

1. **Symbols.** Every conductance is lower-case g with a subscript and its unit (mS/cm² per
   area, nS whole cell): g_K, g_Na, g_L, g_c, g_e, g_0 (all but the opening), g_tot. D4 now
   reads (g_0 V_0 + g_c E_c)/(g_0 + g_c); D5 reads C dδ/dt = −g_0(t) δ + g_c(t)(E_c − V_0(t)).
   Excitatory reversal potential E_e, time constant τ_e. Capital G is not used anywhere.
2. **Arm 6 is "the smoothed pull"**, in two versions, both scored: (a) *told the input*: it
   reads g_0(t), which contains the excitatory conductance's time course from the generator
   (a limit-like ingredient, said on the page); (b) *from a recording*: told only the voltage
   trajectory without the opening, V_0(t), and τ_m (it smooths with τ_m alone).
   "The driving-force rule" is N7's name and is not used on this page.
3. **What the shares are.** The page leads, in the opening and the answer, with the boundary
   in millivolts against the mark and against rest and how it moves with onset, strength and
   τ_m. The smoothed pull's agreement is presented as the model scored against its own
   linearisation ("the ideas add up"), not as evidence about cells. Every share sentence
   carries "on our grid of reversal potentials from −83.75 to −36.25 mV and onsets from −37.5
   to +2.5 ms" in the same sentence.
4. **N7.** Section 6 opens with one line linking *Signals and Systems for Neuroengineering*,
   where one excitatory conductance's steady state was met as a failure of linearity, and then
   generalises (any E_c, any V_0, shunting). The over-prediction formula is not repeated.
   Rest is −65 mV.
5. **Shunting, conditioned.** "Halves the steady response; a brief input's peak by less"
   with L5's measured ratio, in the opening and every place the claim stands.
6. **Logs named.** Every printed effect says "natural log" and carries its factor
   ("ln ratio 0.20, a factor of 1.22").
7. **N1.** N1's page does say it (neural-engineering-questions.jsx, line 178): "A real cell
   has more membrane than a bare sphere, and during a spike inward and outward currents
   overlap, so more charge crosses than the capacitance alone demands. How much more is not
   given here; Membrane Biophysics takes that up." Its claim is about a *spike*; the overlap
   during a spike is row 10's. The page therefore says: at rest the same thing already holds
   (potassium out and sodium in never stop, only their sum is zero), which this page shows;
   how much more crosses during a spike is left to *Hodgkin-Huxley & Leaky Integrate-and-Fire
   Models*. "Answers N1" is dropped.
8. **Source status.** Gerstner re-read 27 Dec with exact quotations: "the sodium concentration
   inside a mammalian neuron (≈ 10 mM) is lower than that in the extracellular liquid (≈ 145
   mM)", "the potassium concentration inside is higher (≈ 140 mM) than in the surround (≈ 5
   mM)", "a Nernst potential E_Na of about +67 mV", "E_K ≈ -83 mV at room temperature", rest
   "-65 mV" — no longer [para]. Messier et al.: four fragments of the abstract record (Europe
   PMC), e.g. "Here we characterized a light-gated chloride channel, GtACR2, in mouse cortical
   neurons."; the preparation (culture or slice) is not stated in the abstract, and the page
   says so; no number printed from it. Hui et al.'s 37 → 12 mM carries "species not stated in
   the part we read" in its sentence. The Boltzmann step of D1 goes into a part marked Deeper;
   the body keeps the balance argument (diffusion out, charge back, equal at one voltage) and
   the formula with units.
Rulings applied: the GHK chloride control runs at every onset of the final grid (largest
shift printed); section 9 names the passive membrane (no voltage-gated current near the mark)
as the largest unmodelled factor; "on our chosen concentrations" beside −75.9 mV; the chamber
is never a "tank"; F3 near the top; the optional row-10 sentence (D3 is already the
subthreshold part of the leaky integrator) is used.
**Numerical settings of the finals program, fixed here before running it:** the grid scores
use 30 halvings of the needed conductance (as planned); the boundary searches use 14 halvings
of E_c on [−95, −30] mV (0.004 mV) with 24 halvings of the needed conductance inside, to keep
the bill under the 10 processor minutes; L1's offset 0 is not a grid onset, so the boundary
is searched at 0 and at −37.5 ms directly for all four strengths; L5 is computed with a held
shunt (g_L doubled) against the brief excitatory input of the baseline size, and as a steady
current (exact 2) and a small steady conductance. The program is public/learn-code/membrane/finals.py,
run in four parts (tau10, tau20, tau40, extra).

## Finals (27 Dec 2026), as judged by public/learn-code/membrane/judge.py

All six lines passed; raw results in public/learn-code/membrane/finals-*.json.
- L1 passed: line at onset 0 is 1.92 to 2.43 mV below the mark (line: 4); at −37.5 ms from
  −63.53 to −57.63 mV, nearer rest than the mark in every one of the 12 cells.
- L2 passed: smoothed pull told the input .961 / .973 / .990; from a recording .950 / .973 / .983.
- L3 passed: mark / rest / label .889 / .829 / .582 (10 ms), .861 / .861 / .552 (20 ms),
  .840 / .885 / .530 (40 ms). The rest test equals the mark rule at 20 ms and passes it at 40 ms.
  Moment rule .893 / .924 / .945; two-case rule .874 / .887 / .895 (below the mark rule at 10 ms:
  the one-line repair did not work at the fast membrane).
- L4 passed: GHK chloride moves the line by at most 0.254 mV (every grid onset at strength 1.4,
  both L1 onsets at all strengths, all three τ_m).
- L5 passed: steady current halved exactly; small steady conductance 1.9901; brief peak ÷ 1.280.
- L6 passed (cut to τ_m 10 ms, as agreed): half step leaves every share to three digits and
  every boundary to two; largest change of an effect 2.1e-5.
- Not in a line, printed: 90 of 720 cases at 10 ms where the opening alone reaches the mark;
  19 of 720 set aside as |ln| < 0.02.
**Budget:** planned 600 s; recorded 207 + 211 + 219 + 185 = 822 s, plus about 3 minutes in a
first run of the extra part that was stopped (it saved nothing) — about 17 minutes. The 80 %
mark was passed while the three parallel parts ran, because the GHK boundary searches cost
about twice the estimate; the extra part was stopped, 3.5 more minutes were asked for and
granted, with L6 cut. Practice checks (check_practice.py) and the library route used about
25 s more. The page states the overrun, its reason and the cut.


## Drawing plan (full pass, Dec 2026)

| Named thing | Views it needs | Drawn before | Added / changed |
|---|---|---|---|
| the same chloride channel at soma and terminal (GtACR2) | system in context, comparison | TwoPlacesFigure (Neuron + Synapse) | caption: source named; "the paper gives no concentrations" (full text now read) |
| canal lock and membrane circuit (analogy + circuit) | thing itself, flow | LockFigure | — |
| membrane patch: bilayer, one channel per ion, the pump | thing itself, cut-away, flow | PatchFigure (MembranePatch) | caption sources linked |
| Nernst balance at a K-only membrane | process, cut-away | BalanceFigure | — |
| reversal potentials vs temperature and log base | data plot / scale | RulerFigure | — |
| sphere cell vs real cell, charge film | thing itself, scale, comparison | SphereFigure | — |
| constant-field membrane (GHK assumptions: straight-line voltage across the bilayer, edge concentrations, homogeneity) | cut-away with the quantity drawn on it | none (assumptions only quoted) | **ConstantFieldFigure** (section 3): upright MembranePatch with the voltage profile across it and the two edge boxes |
| squid giant axon (source of the worked GHK numbers) | — | none | none: named only as the source of one worked set of concentrations; the squid itself is drawn in Hodgkin-Huxley & LIF (SquidFigure), where the model of its membrane is used |
| driving forces on one axis | data plot | DriveFigure | — |
| GHK vs straight-line currents | data plot | CurrentFigure | — |
| charging with and without a shunt | timeline / data | ChargingFigure, ChannelLab | — |
| one simulated trial, the map, the timing lab | timeline, data plot | TrialFigure, MapFigure, TimingLab | — |
| what sets chloride inside: NKCC1 (loads), KCC2 (extrudes); GABA-gated channel passing Cl⁻ and HCO₃⁻ | thing itself, flow, comparison (young vs mature) | none | **TransporterFigure** (section 8): MembranePatch with two 'pump' proteins and an IonChannel, ion arrows with stoichiometry [source: Kilb 2021], the two ages with E_Cl [source: Hui 2022; ours] |
| channel kept in soma/dendrites, out of axon; chloride falling with age | system in context | PlacesFigure | caption sources linked |
| maths and data plots (marked separately) | — | Ruler, Drive, Current, Charging, Map, Trial, two labs | unchanged |

Kit components used: MembranePatch, IonChannel. No new kit component.

### Source log (full pass, 29 Dec 2026)
- Henley 2021, Foundations of Neuroscience (MSU open textbook), ch. "Membrane Potential", Table 3.1: read via Claude in Chrome. Chloride 150 out / 13 in mM, given as −65 mV; no species or cell type. **Decision: keep the [choice] 120/7 mM** (no program rerun) and print Henley's values beside it in section 2 [source]; the lesson's argument depends on E_Cl against V, which section 8 shows varies between cells and ages.
- Messier et al. 2018, eLife 7:e38506, PMC6130974: full text read via Claude in Chrome. CONFIRMS; the "dish or slice not stated" caveat replaced by the preparation (L2/3 pyramidal cells, mouse visual/somatosensory cortex); reference entry updated.
- Kilb 2021, Front Mol Neurosci 14:747835, PMC8651619: read via Claude in Chrome. ADDS: NKCC1/KCC2 stoichiometry and their developmental balance (new TransporterFigure), "not necessarily excitatory" (section 6), bicarbonate 0.18–0.44 of Cl⁻ permeability with E_HCO3 ≈ −10 mV (section 9). Was "not used, refused".
- Hodgkin & Katz 1949, J Physiol 108:37, PMC1392331 pp. 68–69 page images: read via Claude in Chrome. CONFIRMS 1:0.04:0.45 and 1:20:0.45; ADDS "found by trial and error" and the 50 % sensitivity remark (section 3). The ratios are now cited to the paper, not "as quoted by Alvarez and Latorre".
- "Hodgkin and Huxley (1952) is not used either" removed: the page never relied on it.
- Every [source] tag now names its source and links to its Technical-references entry.
