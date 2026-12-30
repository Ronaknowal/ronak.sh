# Cable Theory and Multicompartment Neuron Models — design (stage 1)

Topic id `cable-theory-and-multicompartment-neuron-models`, module computational-neuroscience,
position 12 (row N12). Stage 1: research and design only; pilots in `pilots/` (all [ours]).
Short name proposed for programs and drawing classes: `cable`, classes `cbl-*`. Review port 7733.

Catalogue promise (src/learn/data/curriculum/neural-expansion.js): outcomes "connect spatial
attenuation to cable properties and boundaries" and "check a compartmental simulation for
numerical convergence"; sequence: equal inputs near and far from the soma; axial and membrane
circuit elements; length and time scales; discretize a branched cable; passive and active
dendrites; time-step and spatial resolution. Visual question: "Why do equally strong inputs
arrive with different shapes?" Lab: move an input along a dendrite and change compartment
resolution. Practice: reproduce attenuation in a small NEURON simulation and refine its
discretization. Misconceptions: a compartment is a numerical approximation, not a cell boundary;
an infinite-cable result does not automatically hold for a finite branched neuron. Review focus:
current NEURON APIs; test discretization and passive/active assumptions. All covered below.
**NEURON is not installed and may not be installed**: the NEURON route is shown as documented
code, marked "not run by us"; every printed number comes from our numpy/scipy simulator.

Promises made to this page by published pages (each is met, or the page says why not):
- *Membrane Biophysics* (membrane.jsx): "the lock has one chamber, a neuron has a branching shape".
- *Signals and Systems* (systems.jsx): "for a membrane that is not one patch".
- *Neurons, Synapses & Neural Signaling* (signalling.jsx): "How it travels is in Cable Theory" (the
  event). Met in section 5 for the passive half (spread ahead of the event, √D); the regenerating
  half is N10's.
- *Neural Cell Biology* (glia-myelin.jsx): "Cable Theory … derives the charging time properly"
  (t ∝ (L/D_a)² × a sheath-ratio factor) and "why short internodes conduct slowly belongs to Cable
  Theory … and to Hodgkin-Huxley". The first is met (section 5, Deeper). The second, after round
  18 and the coordinator's decision: the page says in one sentence that cable theory gives the
  charging time of one wrapped stretch, and that the conduction-speed question is taken up in the
  next topic, *Action Potential Propagation and Myelinated Axon Conduction* (linked). The
  coordinator edits glia-myelin.jsx's sentence accordingly.

## 1. The reader's question and its answer, in plain words

**Biology first.** Williams & Stuart 2002 report, for neocortical pyramidal neurons, that "As
inputs became more distal, somatic EPSP amplitude decreased", and the next sentence opens "Despite
marked attenuation (>40-fold), when coactivated within a narrow time window (approximately 10
milliseconds)" [source: Williams & Stuart 2002, *Science*, the abstract states; species only in
the index terms]. The abstract does not say in that sentence which two amplitudes the 40-fold
compares; the page prints the fragment with its neighbour and says that reading it as dendritic
site against soma is our reading. In CA1 pyramidal neurons
the opposite is reported at the soma: amplitude is independent of where the synapse sits, because
"a progressive increase in synaptic conductance seems to be primarily responsible" [source: Magee
& Cook 2000, *Nat Neurosci*, abstract]. So equal synapses do not arrive equal, and one kind of cell
pays to make them equal again.

**Question (opening).** *A recording at the cell body shows a small, slow bump. Was it a small
input close by or a large one far out? What does the dendrite do to an input on its way, and when
does a model need the dendrite at all — and if it does, how finely must it be cut?*

**Answer (plain, from the pilots; finals will replace every number).**
- A passive dendrite is a leaky tube. A steady input fades with distance along a length scale,
  the length constant λ_m, which grows with the square root of the diameter. For the textbook
  dendrite (2 µm thick, 30 kΩ·cm², 100 Ω·cm [source: Gerstner et al.]) λ_m is 1.22 mm [ours].
- **The total arrives; the peak does not.** The area under the somatic bump (mV·ms) shrinks by
  exactly the steady-state factor, at any input speed: this is a theorem for current inputs on a
  passive cell (D4). The peak of a brief input shrinks far more: at the far end of a 1.2 mm
  dendrite the steady rule says 0.66 and the peak keeps 0.22 to 0.43 (input time constants 0.3 to
  2.4 ms), i.e. the steady rule overstates the peak by 1.5 to 3.0 times; the bump also arrives
  later (time to peak 2 → 11 ms) and wider (half-width 7 → 28 ms) [ours, pilot]. A published
  modelling study of CA1 cells says the same in words: "Charge suffered the least and voltage
  suffered the most attenuation" [source: Mainen et al. 1996, abstract; model].
- **So read the area or the shape, not the peak — and only where the bump stands well above the
  noise.** Estimating an input's charge from the soma (pilot6b, one world; every arm gets one
  scale, and every area-based arm its own window, tuned on past cases of known size from the same
  cell), without noise: the peak read as if at the soma was off by median |ln| 0.232 (90th 0.713);
  the area read at the soma 0.123 (0.207); a lookup of the place from the bump's rise and width,
  built on the right cell, 0.007; **the same lookup built on the wrong cell** (τ_m 10 ms table used
  on the τ_m 27 ms cell) 0.051 with its scale tuned and 1.247 (a factor 3.5) without; told the
  place, a limit, 0.002 [ours]. With slow noise of 0.05 mV r.m.s. [choice] and charges giving
  somatic peaks of 0.04–1.1 mV [choice], the arms come together (0.24–0.34); where the peak is
  under 4 times the noise, the peak read at the soma is the best arm (0.328 against 0.347–0.389);
  between 4 and 20 times, the lookups lead (0.205–0.211, area 0.269, peak 0.338).
- **When a point neuron is enough:** for questions about charge or slow and steady signals, yes,
  within the steady transfer factor (here at worst 0.66, at a thin branch tip 0.70 on our tree);
  for peaks, timing and the voltage at the synapse itself, no: the local peak at a thin tip was
  9.3 times the somatic one per unit charge, which is where a conductance synapse loses its
  driving force (a 1 nS input at the tip already delivered 16 % less charge than a 0.2 nS one,
  relative to size) [ours, pilot].
- **How finely to cut:** what decides is where the synapse lands and what is measured. A
  compartment is a slice of our making, and a synapse is placed at the slice's centre: one
  compartment for the dendrite moved a synapse from 1000 µm to 600 µm and put the somatic peak
  24 % high; three compartments with a centre at 1000 µm were within 0.7 %. NEURON's d_lambda
  rule (29 compartments here) is generous for the somatic peak (−0.2 %) but its centres missed
  1000 µm by 14 µm, which put the local peak 3 % high. A common check: triple the compartments
  and compare [ours, pilot].

**Simple rivals named unsoftened** (each stands in the opening, every comparing section, the
answer, the closing table and Readiness): the point-neuron rule (nothing is lost), the steady-state
rule (peak shrinks like a steady input), the input-speed rule (attenuation at 1/(2πτ_e)), the
one-number rule (one λ_m for every branch); for compartments, one per section, ten per λ_m, the
d_lambda rule, the tripling check; for the inverse, peak and area read as if at the soma, and the
shape lookup built on the wrong cell beside the right-cell one. The area read at the soma is the
plain rule that does much of the work noise-free; at low signal-to-noise the peak is best; the page
says both.

**What the engineer does differently.** (1) Reads charge (area) or fits shape rather than taking a
somatic peak as the input's size, and states the location uncertainty; (2) picks a point model
only for questions about charge, slow signals or somatic inputs, and a cable model whenever peak,
timing or local voltage at a dendritic site matters (local voltage decides driving force and
any voltage-dependent channel there); (3) places synapses knowing they snap to compartment
centres, starts from the d_lambda rule and always runs the tripling check, and checks the time
step (Crank–Nicolson at 0.025 ms was within 0.02 % here; backward Euler at 0.1 ms 0.9 % low).
No claim about any patient, device or stimulation outcome is made.

## 2. The world: the hostel corridor and its smoke alarm (all numbers invented)

A long hostel corridor with rooms off it; one smoke alarm hangs in the lobby at the corridor's end.
Burnt toast in a room is a brief puff; a candle left burning is a steady source. In still air the
smoke drifts along the corridor and leaks out through windows along both walls [choice], so it
thins with distance. A wider corridor carries smoke farther before the windows lose it.

| corridor | dendrite | symbol |
|---|---|---|
| smoke level at a point | voltage above rest there | ΔV (mV) |
| ease of drifting along the corridor (its width) | axial conductance (diameter D, cytoplasm R_cyt) | R_a per length |
| windows along the walls | membrane leak | g_L (mS/cm²) |
| air to be filled per metre | membrane capacitance | C_m |
| how far smoke reaches from a candle | length constant | λ_m (µm) |
| toast in a far room / a near room | a brief synaptic input far / near | x_d, τ_e |
| alarm trips on peak smoke | somatic peak | — |
| total smoke × time at the alarm (exposure) | the area at the soma | mV·ms |
| a dead end of the corridor | sealed end | — |
| side corridors | branches | — |
| the inspector's plan cut into "rooms" with no walls | compartments | N_c |

What the corridor makes visible without equations: steady smoke thins smoothly with distance
(e^(−x/λ)); a puff from a far room reaches the alarm later, weaker and spread out; the alarm (which
trips on the peak) misses a distant puff that delivers the same total exposure as a near one minus
only the window losses; a dead end piles smoke up (sealed end: cosh, not an exponential); a wide
side corridor drains more than a narrow one (impedance matching, the 3/2 rule); and the inspector
can model the corridor as a row of well-mixed boxes, which is exact only as the boxes get small.
**Where the world stops** (on the page): real smoke rides draughts; in a corridor the time to fill
grows with its width, while a membrane's time constant does not depend on diameter (C_m and g_L
both scale with the surface); there is no counterpart of a synapse's driving force.
Checked against "Worlds taken" (entered there): no water, heat, thermometer, cable, telephone line
or stairwell; repository: "hostel", "smoke alarm", "burnt toast" nowhere; "corridor" only as an RL
gridworld.

## 3. Story, section by section, bridges and need

0. **Opening.** Williams & Stuart's >40-fold, Magee & Cook's compensation, the question, the
   rivals and the answer in brief (section 1), the no-patient line, the three markers. The corridor,
   drawn once (F1). *Bridge:* to say what the dendrite does, draw it as a circuit.
1. **The object: a dendrite as a row of membrane patches.** F2: the neuron (soma, dendrite,
   synapse near and far) and below it the ladder: each patch is N9's membrane (C_m and g_L to E_L)
   joined to its neighbours by the cytoplasm's resistance. Axial resistance per length
   R_a = 4R_cyt/(πD²) [round 5's R_a]; leak conductance per length πD·g_L; capacitance per length
   πD·C_m. Numbers for the textbook dendrite. *Need:* every later result is this ladder. *Bridge:*
   what does the ladder do to a steady input?
2. **Steady spread: the cable equation and λ_m.** Kirchhoff at one rung (D1) gives
   τ_m ∂ΔV/∂t = λ_m² ∂²ΔV/∂x_d² − ΔV + (source), λ_m = √(D/(4R_cyt g_L)) (D2). Worked: 1.22 mm
   [ours on Gerstner's numbers; Gerstner prints "λ ≈ 1.2 mm"]. Steady solution on an infinite
   cable e^(−|x_d|/λ_m) ("the length over which the stationary membrane potential drops by a factor
   1/e", Gerstner); electrotonic distance X. **Finite and sealed** (the catalogue misconception):
   cosh((L_d − x_d)/λ_m)/cosh(L_d/λ_m) — at the end of a 1.2 mm dendrite the infinite formula says
   e^(−0.98) = 0.375 while the sealed cable holds 1/cosh(0.98) = 0.66 [ours]; with the soma as a
   load, transfer ratios computed (DC transfer resistance R_tr). Check: the simulator against
   cosh, relative error 5 × 10⁻⁸ [pilot1]. The one-number rule fails on diameter (λ_m ∝ √D: a
   0.7 µm tip has 0.72 mm). *Bridge:* synapses are brief. What does time add?
3. **Time: later, weaker, wider — and the area theorem.** The time constant τ_m = C_m/g_L (N9) is
   the same for every diameter; a brief input spreads like smoke from a puff (Gerstner's Green's
   function, quoted: "synaptic input at distal dendrites produces broader and weaker response at the
   soma"). **D4, the area theorem**: integrate the cable equation over all time; the capacitive
   term vanishes because the cell starts and ends at rest, so ∫ΔV dt obeys the steady equation with
   the charge Q as source. Area at the soma = R_tr × Q exactly, for any input speed. The peak has no
   such law. **The core experiment E1** (section 6) and F4/F5: peak, area, time to peak and width
   against distance, three cells, four input speeds; every rival drawn on it, **the input-speed
   rule included** (folded in after round 18): reading attenuation at the one frequency
   1/(2πτ_e) overstates the loss of a brief input by far (0.014 against a true 0.26 at 1000 µm,
   τ_e 0.5 ms), because a brief input holds every frequency and the slow ones carry the charge that
   arrives. Lab A. F5 (heatmap over the two traces) opens the section. Mainen et al.'s
   "charge … least … voltage … most" quoted beside our curves, marked [source: model]. *Bridge:*
   the same spread carries a spike along an axon and sets how fast fibres conduct.
4. *(number kept free: section 4 was folded into section 3; the page renumbers.)*
5. **Thick and thin; how an event travels.** λ_m ∝ √D, τ_m independent of D, so a disturbance
   spreads with "diffusion coefficient" λ_m²/τ_m = D/(4R_cyt C_m) (D5). For a wave that rebuilds
   itself at a fixed fraction of its height, speed ∝ λ_m/τ_m ∝ √D: the √D law that *Neural Cell
   Biology* quoted from Alcami & El Hady (stated there without a constant; none printed here).
   Conditions: same membrane and channels per area at every size; the regenerating part is N10's.
   **Deeper: a wrapped stretch.** Same equation with the sheath's capacitance per length (depends
   only on the sheath ratio) and the axon's R_a ∝ 1/D_a²: the time to charge a stretch of length L
   is ∝ R_a·C_sheath·L² ∝ (L/D_a)² × (sheath-ratio factor), the leak through the sheath dropping
   out. That is the derivation *Neural Cell Biology* left here. One sentence closes it: cable
   theory gives the charging time of one wrapped stretch; how fast a spike runs along a wrapped
   fibre, and why short internodes conduct slowly, is taken up in *Action Potential Propagation
   and Myelinated Axon Conduction*.
6. **Branches.** Current is conserved at a branch point and the voltage is shared (D6). Rall's
   equivalent cylinder and the 3/2 rule with its conditions quoted from Ermentrout's notes ("All
   the ends are the same conditions, sealed."; equal electrotonic lengths; same resistivities;
   parent^(3/2) = Σ daughters^(3/2)); Mainen et al.: CA1 anatomy shows "extreme departures" from
   the 3/2 law and terminations are not equidistant. Pilot: two 0.7 µm tips on a 2 µm trunk
   (Σd^1.5 = 1.17 against 2.83) collapsed by the rule put a tip input's somatic peak 15 % high
   (0.0686 against 0.0595 mV). Thin tips: local peak per pC 241 mV against 26 at the soma (F7).
   *Bridge:* real trees are solved by cutting them into pieces. How finely?
7. **Compartments.** A compartment is a slice of our making (misconception box): the matrix of
   the ladder (tridiagonal for one cable; a tree in Hines order is solved as fast); implicit time
   stepping (backward Euler, Crank–Nicolson) and why explicit stepping needs tiny steps (D7:
   stability limit dt < C/(2·g_axial) per compartment, printed for our grid). **Experiment E2**:
   one per section, ten per λ_m, d_lambda, the tripling check; synapse snapping shown on F6; time
   step sweep. Lab B. The NEURON route: documented code (`h.Section`, `nseg`, `Ra`, `cm`,
   `g_pas`, `e_pas`, the d_lambda formula from the NEURON guide), **not run by us**, with our
   numpy program beside it that does the same thing.
8. **Passive and active.** Our simulator is passive. What changes with conductance synapses (the
   driving force collapses in thin branches; pilot4 numbers) is shown; what changes with active
   dendrites is reported, not simulated: nonuniform resting conductances in L5 apical dendrites
   [source: Stuart & Spruston 1998, abstract; R_cyt "approximately 70 to 100 Omegacm"]; in CA1,
   "Fifty per cent attenuation of steady-state somatic voltage changes occurred at a distance of
   238 microm from the soma and 409 microm after blocking the hyperpolarization-activated (H)
   conductance" [source: Golding et al. 2005, abstract; measured, rat per index]; Magee & Cook's
   scaling. Voltage-gated amplification is N10's machinery and later rows'. *Bridge:* back to the
   engineer at the soma.
9. **What can be read at the soma (experiment E3).** The inverse question with the four arms and
   the limit; noise-free and with slow noise; ball-and-stick and the tree with conductance
   synapses as a second exam. F8.
10. **When a point neuron is enough** — a table by question (charge/steady; peak; timing; local
    voltage; somatic inputs only), each cell with the number that decides it.
11. **Where the description stops.** Passive membrane; uniform g_L (Stuart & Spruston and Golding
    report nonuniform and H conductances); no spines (each spine adds membrane: untested here);
    extracellular space treated as a perfect conductor; our cells are drawn, not reconstructed.
12. **The answer**, closing table, practice, references, readiness. Ending question: this page
    kept the membrane passive; put N10's sodium and potassium channels into every patch of the
    cable and the spike rebuilds itself as it spreads — how fast, and what wrapping and spacing
    do to that speed → *Action Potential Propagation and Myelinated Axon Conduction*. Also
    linked: space clamp (a clamp at the soma cannot hold a distant dendrite) → *Intracellular
    Electrophysiology: Current Clamp, Voltage Clamp and Model Validation*; networks of point
    neurons → *Brian2, Nengo & Neural Simulation Workflows*. No sentence says "next" or
    "previous".

## 4. Overlaps

| idea | taught where | here |
|---|---|---|
| one patch: C_m, g_L, E_L, τ_m, R_in, driving force, conductance synapses | N9 (membrane.jsx) | reminded, then **new**: patches in a row |
| membrane as first-order low-pass, impulse response e^(−t/τ_m)/C, convolution | N7 (systems.jsx) | reminded once; **new**: the transfer between two places (a frequency-dependent attenuation that differs from the patch's) |
| conduction speed, sheath ratio, (L/D_a)² charging argument, √D quote | N4 (glia-myelin.jsx) | **new**: the derivation (D5); no speed number |
| the event travels one way because of the dead time | N3 (signalling.jsx) | **new**: the passive spread ahead of it |
| spike generation, gates, threshold | N10 (written in parallel) | not taught; linked |
| simulator workflow, time steps and seeds in general | N11 | here only the cable's discretization; N11 linked for general practice |
| finite differences, stability, PDE boundary conditions | Numerical Methods; Partial Differential Equations; Numerical PDEs lessons | reminded with links; **new**: their use on the cable |
| clamps and space clamp | Intracellular Electrophysiology row | ending link only |
| extracellular stimulation of axons (activating function) | Electrical Neural Stimulation row 506 | not taught |

## 5. Derivations, with conditions

- **D1 Ladder → cable equation.** Rung of length Δx: πDΔx C_m ∂ΔV/∂t = −πDΔx g_L ΔV +
  (ΔV_{i+1} − 2ΔV_i + ΔV_{i−1})/(R_a Δx) + I_i. Divide by πDΔx g_L, let Δx → 0:
  τ_m ∂ΔV/∂t = λ_m² ∂²ΔV/∂x_d² − ΔV + i_ext/(πD g_L). Conditions: uniform passive membrane,
  linear currents, extracellular resistance zero, radial voltage uniform (thin cylinder).
- **D2** λ_m² = (1/R_a)/(πD g_L) = D/(4 R_cyt g_L); units: µm·(Ω·cm)⁻¹·(mS/cm²)⁻¹ → length², shown
  on the page with the conversion. τ_m = C_m/g_L (27.0 ms at 0.9 µF/cm² and 1/30 mS/cm²).
- **D3 Steady solutions.** Infinite: e^(−|X|). Sealed finite: cosh(L_e − X)/cosh(L_e). Input
  conductance of a semi-infinite cable πD²/(4R_cyt λ_m)·… (stated with units); soma + cable as a
  load (computed numerically, printed as R_tr).
- **D4 The area theorem.** Integrate C ∂V/∂t + G V = I(t) (any linear passive compartmental cell,
  or the PDE) over 0..∞ with V(0) = V(∞) = 0: G ∫V dt = ∫I dt = Q, so ∫V_soma dt = R_tr Q.
  Conditions: linear passive membrane, current input, rest before and after (window long against
  τ_m: the pilot's 150 ms window lost 0.2 % at the far end — the finals use the exact steady solve
  for the area claim and print the windowed value beside it). For a conductance input the charge
  actually delivered depends on the local driving force (pilot4), so the theorem holds with the
  delivered charge, not with the conductance.
- **D5 Spread and speed scaling.** From D1, a disturbance spreads with coefficient λ_m²/τ_m =
  D/(4R_cyt C_m); a self-similar wave has v ∝ λ_m/τ_m ∝ √D (dimensional argument; constant not
  given). Wrapped stretch: replace πD C_m by the sheath's capacitance per length (log of the
  diameter ratio only) and drop the leak: charging time ∝ R_a C_sheath L² ∝ (L/D_a)² f(sheath ratio).
- **D6 Branch point.** ΔV continuous; Σ axial currents = 0. 3/2 rule: input conductance of a
  semi-infinite cylinder ∝ D^(3/2), so daughters equal the parent when Σ D_k^(3/2) = D_parent^(3/2);
  equivalent cylinder further needs equal electrotonic lengths and the same end conditions.
- **D7 Discretization.** Compartment matrix C dV/dt = −G V + I; backward Euler (C/dt + G)V⁺ =
  C V/dt + I⁺; Crank–Nicolson with θ = ½; errors O(dt) and O(dt²), O(Δx²) for the centred second
  difference. Explicit Euler stable only if dt < C_i/(g_L,i + 2g_ax): printed for our grid. A point
  input lands at its compartment's centre: an O(Δx) placement error that dominates the O(Δx²)
  discretization error unless the place is a centre (pilot2).

## 6. Experiment plan, fixed before the finals

**Simulator.** public/learn-code/cable/cablesim.py (pilot copy in pilots/; unit-tested in stage 2
against cosh, against D4 and against the infinite-cable Green's function). Units µm, ms, mV, nA,
µS, nF. Crank–Nicolson; dt 0.025 ms; compartments ≤ 10 µm for references.

**Cells (all three in E1 and E2; parameters [source] where marked).**
- S27: soma sphere 20 µm (N1/N9's sphere) + one dendrite D 2 µm, L_d 1200 µm, sealed;
  g_L = 1/30 mS/cm² (30 kΩ·cm²) and R_cyt = 100 Ω·cm [source: Gerstner et al. ch. 3.2, dendrite
  of radius 1 µm]; C_m 0.9 µF/cm² [source: Gentet et al. 2000 via N1]; τ_m 27.0 ms.
- S10: the same with g_L = 0.09 mS/cm² (τ_m 10 ms, N9's textbook value) [choice of pairing].
- T27: soma + trunk D 2 µm × 600 µm + two tips D 0.7 µm × 400 µm + basal D 1 µm × 200 µm, S27's
  membrane [choice]; violates the 3/2 rule on purpose.
Synaptic input α-shaped, τ_e ∈ {0.3, 0.6, 1.2, 2.4} ms [choice]; current inputs in E1/E2;
conductance inputs (E_e = 0 mV, i.e. +65 above rest) in E1's driving-force rows and E3's second
exam.

**E1 — forward: what arrives at the soma.** Locations every 50 µm on every section (soma
included as reference). Measured per case: somatic peak, area (exact steady solve and 200 ms
window), time to peak, half-width, local peak. Rivals for the somatic peak ratio (peak from site ÷
peak of the same input at the soma), each told: point-neuron rule (nothing); steady-state rule
(geometry, membrane: R_tr ratio); input-speed rule (geometry, membrane, τ_e: |Z_tr(f)| ratio at
f = 1/(2πτ_e)); one-number rule (distance and the trunk's λ_m only); **the fitted rule** (peak ratio
= steady ratio^a, a per τ_e/τ_m fitted on S27 and tested on S10 and T27: the fitted rival);
"simulate it" printed as **a limit**. Score: |ln(predicted/true)| median and maximum per cell and
τ_e; share of locations within a factor 1.25.
- L1 (check of the program, "the ideas add up"): area ratio = steady ratio within 10⁻⁴ (exact
  steady solve) at every location; the 200 ms window value printed.
- L2: at the farthest site of each cell the steady-state rule overstates the somatic peak by at
  least 1.5× for τ_e ≤ 0.6 ms (pilot5: 2.46–3.05 S27, 2.29–2.88 S10, 1.97–2.44 T27).
- L3: no one-line rule (point, steady, input-speed, one-number) is within 1.25× at every location
  of every cell for τ_e ≤ 0.6 ms; the fitted rule's maximum error on S10 and T27 printed (no line).
- L4: on T27 the local peak per pC at the tip end is ≥ 5× the somatic one (pilot 9.3×), and the
  conductance input's delivered charge at 1 nS is ≥ 10 % below its 0.2 nS value per nS (pilot 16 %).

**E2 — compartments and time step.** Reference: N_c with ≤ 2.5 µm compartments plus Richardson
extrapolation from two finer grids, dt 0.00625 ms. Arms per section: one compartment; ten per
λ_m; the d_lambda rule (0.1 λ_f at 100 Hz, odd); the tripling check (start at d_lambda, accept when
the tripled run changes the quantity by < 1 %, else triple again; its cost in runs printed).
Synapses requested at 300, 700, 1000 µm (S27/S10) and at trunk 300, tip 200, tip 399 (T27);
**two placements**: snapped to the nearest centre (as NEURON does) and the requested place as a
centre (grid chosen so), to split placement from discretization error. Quantities: somatic peak,
local peak, somatic time to peak. Time step: dt 0.2 to 0.0125 ms, backward Euler and CN, at the
reference grid.
- L5: d_lambda within 1 % of the reference on the somatic peak in every cell and site (pilot
  0.21 %).
- L6: one compartment per section errs by more than 10 % on the somatic peak for the 1000 µm site
  (pilot +24 %).
- L7: with snapping, the d_lambda local-peak error is at least twice its error with the place made
  a centre, at the 1000 µm site (pilot 2.95 % against 0.12 % at a nearby centred grid; to be
  measured at d_lambda's own spacing).
- L8: CN at dt 0.025 ms within 0.1 % on both peaks; backward Euler at 0.1 ms printed.
- The tripling check is expected to pass everywhere; it is the recommendation only if it does
  (and its cost is printed beside d_lambda's).

**E3 — inverse: the size of an input from the somatic trace.** Cells S27 (main) and T27 (second).
Ten worlds, seeds 1201–1210; each world draws 400 past and 400 test inputs: place uniform over all
compartments of the cell plus 10 % at the soma [choice], τ_e log-uniform 0.3–2.4 ms, charge
log-uniform 0.005–0.05 pC (somatic peaks about 0.05–1 mV) [choice]. **Fresh test cases**: past
places on the 50 µm grid and τ_e on {0.3, 0.6, 1.2, 2.4}; test places offset by 25 µm and τ_e on
{0.42, 0.85, 1.7} ms (development worlds 0–9 seen; finals unseen). Noise: none; slow noise
(Ornstein–Uhlenbeck, correlation 20 ms) at 0.02 and 0.05 mV r.m.s. [choice; the pilot's 0.1 mV
swamped every arm]. Arms, each told what is listed:
1. peak read at the soma — the trace; one scale tuned on past (median log ratio);
2. area read at the soma — the trace; scale and integration window tuned on past
   (windows 10–150 ms, the full list printed with scores);
3. the shape lookup, right cell — rise and half-width → place by k nearest past cases
   (k ∈ {5, 15, 45} tuned), then area ÷ that place's R_tr; the place table is from simulations of
   the very cell being questioned (could the person know it? only with a model of the cell: said
   on the page in words);
3b. **the shape lookup, wrong cell** (round 18) — the same, with the table and R_tr from S10
   used on S27, and from S27 used on T27 in the second exam; printed twice: untuned, and with
   the one scale every arm gets;
4. the fitted readout — least squares of log Q on log peak, log area, rise, half-width (past);
5. the plain middle — area read at the soma shrunk towards the past average log Q with one tuned
   weight;
6. told the place — area ÷ true R_tr: **a limit**, never ranked.
Second exam (T27, conductance synapses, 3 worlds of 200 test cases, sizes 0.2–5 nS): the same arms
fitted on current-input past, then refitted on conductance past; delivered-charge loss printed.
**Equal freedom (fixed after pilot6, which gave the area window to one arm only and so made the
right-cell lookup and even the limit look worse than the area under noise):** every arm gets one
log scale fitted on past cases of known size from the same cell (the median log ratio), and every
arm that uses the area gets its own window from the same list. Where that calibration could come
from is said on the page (inputs of known size; "could the person know this?").
Scores: median |ln(Q̂/Q)|, share within 20 %, 90th percentile; paired differences over worlds with
a 95 % t interval (explained at first use). **Every E3 score is also printed in three bins of the
clean somatic peak ÷ noise r.m.s. (< 4, 4–20, > 20)**, with the count of cases in each bin, and the
sentence that gives a noise result names the charge range as a [choice]. A bin with fewer than 30
cases in a world is pooled over worlds and says so (pilot: 5 cases above 20 at 0.05 mV).
- L9: noise-free, area read at the soma beats peak read at the soma on S27 (interval excludes 0)
  (pilot .106 vs .187).
- L10: noise-free, the shape lookup beats the area read at the soma on S27 (pilot .018 vs .106).
- L11 (no direction fixed): the noise level at which the area falls behind the peak, and at which
  the shape lookup falls behind the area, is reported for both noise levels and both cells, by
  bin of peak ÷ noise.
- L12 (round 18, no direction fixed): the wrong-cell lookup is reported against the area arm at
  each noise level and bin, untuned and tuned (pilot6b, S10's table on S27, noise-free: 0.051
  tuned, 1.247 untuned, area 0.123).
**What could come out otherwise:** with fresh τ_e the shape lookup may confuse slow kinetics with
distance (Rall's point); then L10 fails and the page says so. The fitted readout may equal or beat
the lookup; then it is printed as the practical answer. If the plain middle equals the area arm,
it is printed as such. A noise level where everything fails is printed with the simplest guess
(the past average) beside it.
**Budget:** 10 processor minutes for E1–E3 (pilots so far: 97 s); ask at 8. Calls under 590 s
each, saved per cell.

## 7. Pilot numbers (all [ours]; programs and outputs in `pilots/`)

- pilot1 (S27): λ_m 1224.7 µm, τ_m 27.0 ms, L_e 0.980; cosh check 5.4 × 10⁻⁸. τ_e 0.5 ms, somatic
  peak ratio / area ratio / steady ratio / input-speed ratio / time to peak (ms) / half-width (ms):
  100 µm .775/.941/.941/.646/2.05/7.14; 400 µm .413/.802/.803/.179/3.81/18.1; 1000 µm
  .256/.666/.667/.0137/10.5/28.3. τ_e 2 ms at 1000 µm: .412/.665/.667/.146/14.7/30.4. Area
  ratios sit 0.001 below the steady ratio because the 150 ms window cuts the tail (D4).
- pilot5 (far end, steady ÷ peak): S27 3.05/2.46/1.52, S10 2.88/2.29/1.44, T27 2.44/1.97/1.31 at
  τ_e 0.3/0.6/2.4 ms; input-speed ratios 0.0025–0.22 against true 0.13–0.54.
- pilot2 (S27, 1000 µm, τ_e 0.5): somatic peak reference 0.53424 mV (361 compartments). N_c 1 →
  +23.7 % (synapse at 600 µm); 3 → −0.66 % (local −6.4 %); 9 → −0.09 % (local +0.12 %); d_lambda
  29 (λ_f 420.5 µm) → −0.21 % (local +2.95 %, synapse at 1013.8 µm). Time step (181 compartments):
  CN 0.1 ms −0.33 %, BE 0.1 ms −0.87 %, CN 0.025 ms −0.017 %.
- pilot4 (T27): λ_m trunk/tip/basal 1225/725/866 µm; R_in at the soma 459 MΩ; per pC: somatic
  peak 25.9 (soma), 8.76 (tip end); area 458 / 322 (steady 459 / 324); local peak at tip end 241.
  Conductance input at the tip end, delivered area ÷ (g × 65 mV × charge factor): 306, 256, 140,
  53 at 0.2, 1, 5, 20 nS (at the soma 455, 447, 407, 299). Equivalent cylinder (d_eq 1.11 µm): tip
  input somatic peak 0.0686 against 0.0595 mV (+15 %).
- pilot3/3b (S27, inverse, one world, 400/400): first version gave the peak and area arms no
  tuned scale (median |ln| 1.13 and 0.30, an unfair calibration at one τ_e) — kept in pilots/ and
  replaced by tuned scales in 3b: noise-free peak .187 (within 20 %: .482; 90th .772), area .106
  (.838; .228), shape lookup .018 (1.000; .043), fitted .038 (1.000; .092), told the place .017.
  OU noise 0.1 mV (median noisy peak 0.29 mV): peak .395, area .457, shape .826, fitted .388 —
  the noise level was too high for any arm; finals use 0.02 and 0.05 mV.
Processor time: 7.8 + 4.6 + 15.7 + 24.2 + 41.0 + 1.9 ≈ 95 s.

## 8. Drawings (each the object, labels on their own lines)

- F1 **the corridor**: rooms, windows, lobby alarm, a near and a far toast, a side corridor, a dead
  end; beside it the dendrite with the same colours (input near = amber, far = blue, kept on every
  later figure; soma neutral).
- F2 **the dendrite as a cable** (owner's visual rule; section 1, before any plot): a schematic
  neuron (says "schematic") with soma, a 2 µm dendrite drawn as a tube, a synapse injecting current
  inward at one place; arrows of **axial current** running inside the tube both ways from the
  synapse (towards the soma and towards the tip), thinning as they go; small **leak** arrows
  crossing the membrane outward all along (positive charge leaving, outward positive as N9); a
  capacitor symbol on one patch charging; the **sealed end** drawn as a capped tip with "no axial
  current leaves here" and the axial arrow ending in a bar. Below, the same as a ladder: membrane
  patches (C_m and g_L to E_L, N9's colours) joined by axial resistors R_a·Δx; one rung's three
  currents labelled with directions (in from the left neighbour, out to the right, out through the
  membrane); numbers per µm for the textbook dendrite (R_a, leak and capacitance per µm, [ours] on
  Gerstner's values). A scale bar (100 µm) and λ_m marked on the tube.
- F2b **one rung, Kirchhoff**: the current balance at one node written beside the drawing, each
  term pointing to its arrow (feeds D1).
- F3 **steady profiles**: infinite e^(−X), sealed cosh, with soma load; λ_m marked; 0.375 vs 0.66
  at the end.
- F4 **what arrives**: somatic peak ratio and area ratio against x_d for four τ_e, the steady rule
  on the area line, point / input-speed / one-number rules drawn; the core result.
- F5 **traces**: the voltage at the soma for the near and far input, and a space-time heatmap
  (the catalogue's "spatial voltage heatmap") above them, linked.
- F6a **compartment slicing** (drawn before F6b's plot, section 7): the same tube of F2 cut by
  dashed lines into 1, 3 and 9 slices (three rows), each slice shown as one well-mixed box with its
  node at the centre; the requested synapse place (1000 µm) as a pin and an arrow showing where it
  is moved to (the slice's centre: 600 µm with one slice, 1000 µm with three); axial current
  arrows between neighbouring nodes only, labelled "current between centres through R_a × slice
  length"; caption: "slices are ours; the membrane has no walls".
- F6b **convergence**: error against N_c for somatic and local peak (log axes), placement and
  discretization drawn as separate lines, d_lambda's N_c and the tripled N_c marked.
- F7 **the branching tree with the 3/2 rule** (section 6, before its numbers): schematic trunk
  (2 µm), two tips (0.7 µm), basal (1 µm), diameters labelled; at the branch point the current
  arrows (in from the trunk, out into each daughter, sizes proportional) and the rule written as
  numbers (2^1.5 = 2.83 against 2 × 0.7^1.5 = 1.17: "does not hold"); beside it a tree that obeys
  the rule and its equivalent cylinder (d_eq from Σ D^(3/2)), with the three conditions listed
  under it; sealed ends capped as in F2. Below, local peak per pC as bars, names above the bars.
- F8 **reading at the soma**: a drawing of the experiment first (electrode at the soma, unknown
  synapse somewhere on the dendrite, a question mark on its place and size, the bump on the trace);
  then estimated vs true charge (log–log) for peak, area, right-cell and wrong-cell shape lookup,
  one panel per peak ÷ noise bin.
- F5b **the wrapped stretch** (section 5, Deeper): an axon with sheath and nodes, one internode's
  axial current and the sheath's capacitance labelled; D_a, D and L marked; no speed number.
All drawings are original SVG, neutral charcoal and amber, anatomy marked schematic.
- F9 closing table (every column named, full condition in each heading).

## 9. Labs (play at once, controls directly under the drawing they change)

- **Lab A — move the input.** Controls: place along the dendrite (soma to far end, S27; cell
  switch S27/T27), input speed τ_e (0.3–2.4 ms). Shows: heatmap and the two traces, readouts of
  peak ratio, area ratio, steady-state rule, time to peak, half-width. Built from E1's saved grid
  (check_claims compares lab and table).
- **Lab B — cut it finer.** Controls: compartments per section (1–81, odd), place of the synapse.
  Shows: the slices, the snapped synapse, the somatic and local trace against the reference, the
  two errors in %. From E2's saved runs. Both labs swept to every control end for labels and lines
  before hand-in.

## 10. Practice (answers not in the body; leak check against page, outputs and lab states in stage 2)

1. A basal dendrite 0.5 µm thick with Gerstner's membrane and cytoplasm: λ_m? How far until a
   steady voltage halves on an infinite cable? Why is the answer different on a 300 µm sealed one?
2. Ratio V(end)/V(input) for a steady current at the start of a sealed dendrite with L_d/λ_m = 0.3
   and 1.5; for which would the point-neuron rule be within 5 %?
3. Parent 3 µm, daughters 1.5 and 2 µm: does the 3/2 rule hold? What second daughter diameter
   would make it hold? Name the other two conditions the equivalent cylinder still needs.
4. d_lambda: compartments for a 500 µm section, D 1 µm, R_cyt 150 Ω·cm, C_m 1 µF/cm². Then plan the
   tripling check and say what you would report. (Lab B ranges must not reach this case.)
5. A somatic bump has area 3.0 mV·ms; R_tr from the soma is 460 MΩ and from the far tip 320 MΩ.
   Bound the input's charge. Why is a bound from the peak not possible without the input speed?
6. A wrapped axon: halve D_a at the same internode length and sheath ratio. By D5, what happens to
   the charging time of one stretch? What does that not tell you about speed?
7. (NEURON, optional) Write the NEURON model of S27 (code skeleton given), run it, refine nseg by
   tripling, report geometry, boundary, units and convergence (catalogue practice; marked "not run
   by us").

## 11. Symbols (neuro-terms.md block "Proposed by N12")

Taken over: V, E_L (−65 mV), g_L (mS/cm²), C_m (µF/cm²), τ_m, R_in, I_inj, outward positive, g_e,
E_e, τ_e (N9, N7, round 8 and the "one course" table); *D* diameter (N4); *Q* charge (N1); *v*
speed (N1); R_a axial resistance per length (round 5); f, f_c (N6, round 11); h(t), H(f) (N7); the
markers and sub-markers; "a limit"; dish / animal / person.
New: λ_m, λ_f, x_d, X, L_d, R_cyt, R_tr, N_c, ΔV, area (mV·ms), sealed end, the rival and arm names.
Clashes for the coordinator: λ_m vs N3's λ; x_d vs N7's x(t); R_cyt vs NEURON's Ra and round 5's
R_a. N10's research.md did not exist when this was written; N10's pilot code (hhlib.py) uses C,
g_L (mS/cm²), E_L −65, outward positive — aligned. One difference to flag: N10's HH table (Gerstner
Table 2.1) has g_L = 0.3 mS/cm² (τ_m 3.3 ms), ten times the leak of the cable chapter's 30 kΩ·cm²
used here; both are textbook values for different purposes; the page says which it uses and why.

## 12. Prerequisites and links

Prerequisites (exact catalogue titles): Membrane Biophysics: Ion Gradients, Reversal Potentials and
Conductance; Hodgkin-Huxley & Leaky Integrate-and-Fire Models; Numerical Methods (Finite
Differences, Quadrature, Root Finding). Recommended: Signals and Systems for Neuroengineering;
Partial Differential Equations (conservation and boundary conditions).
Links in: membrane.jsx, systems.jsx, signalling.jsx, glia-myelin.jsx (all link here).
Links out: Action Potential Propagation and Myelinated Axon Conduction
(`action-potential-propagation-and-myelinated-axon-conduction`: the ending question and the
conduction-speed sentence); Neural Cell Biology (the charging time, back-link); Neurons, Synapses & Neural
Signaling (the event); Hodgkin-Huxley & Leaky Integrate-and-Fire Models; Brian2, Nengo & Neural
Simulation Workflows; Intracellular Electrophysiology (space clamp); Numerical PDEs: Grids, Finite
Elements & Stability; Ordinary Differential Equations & Linear Systems; Electrical Neural
Stimulation (row 506, not taught here).

## 13. Claim ledger (how each source was read)

| claim | source | how read |
|---|---|---|
| cable equation (3.17), λ² = r_T/r_L, τ = r_T c; "Typical values for the specific resistance of the intracellular medium and the cell membrane are 100 Ω cm and 30 kΩ cm²"; "In a dendrite with radius ρ=1 μm"; "The corresponding electrotonic length scale is λ=1.2 mm."; λ "is the length over which the stationary … membrane potential drops by a factor 1/e"; distal input "produces … broader and weaker response at the soma as compared to synaptic input at proximal dendrites" | Gerstner, Kistler, Naud & Paninski, *Neuronal Dynamics*, online ch. 3.2 | **re-read 27 Dec after round 18, exact fragments** (no longer [para]); the source's own λ is printed as "1.2 mm" and ours as 1.22 mm [ours] |
| "As inputs became more distal, somatic EPSP amplitude decreased"; "Despite marked attenuation (>40-fold), when coactivated within a narrow time window (approximately 10 milliseconds)" | Williams & Stuart 2002, *Science* 295:1907 | Europe PMC REST abstract, exact fragments re-read; the 40-fold's two places are not named in the sentence: "our reading" on the page; species from index terms only |
| CA1 somatic EPSP amplitude independent of location; increased distal synaptic conductance | Magee & Cook 2000, *Nat Neurosci* 3:895 | Europe PMC REST abstract, fragments; no numbers in abstract |
| 50 % steady attenuation at 238 µm, 409 µm after H block; models: >100-fold for small distal dendrites | Golding, Mickus, Katz, Kath & Spruston 2005, *J Physiol* | Europe PMC REST abstract, fragments; the >100-fold is a model result ([source: model]); rat from index terms |
| R_cyt "approximately 70 to 100 Omegacm"; nonuniform resting conductances, higher distally | Stuart & Spruston 1998, *J Neurosci* 18:3501 | abstract via Europe PMC REST; **full text returned HTTP 500 twice: stopped, unread** |
| "Charge suffered the least and voltage suffered the most attenuation"; "extreme departures" from the 3/2 law; terminations not equidistant | Mainen, Carnevale, Zador, Claiborne & Brown 1996, *J Neurophysiol* 76:1904 | Europe PMC REST abstract, fragments; model study on reconstructed CA1 cells |
| equivalent cylinder conditions, 3/2 rule | Ermentrout, "Passive cell models", node 14 (1998) | fetched; fragments quoted |
| λ_f formula `1e5*sqrt(diam/(4*PI*$1*Ra*cm))`, freq 100 Hz, d_lambda 0.1, odd nseg formula, "reasonable values for most models"; cites Hines & Carnevale 2001 | NEURON documentation, "Using the d_lambda rule" (neuronsimulator.org, 9.0.1 source) | fetched, code lines quoted; Hines & Carnevale 2001 itself unread; neuron.yale.edu copy timed out |
| tripling check | NEURON forum answer | re-opening timed out (neuron.yale.edu); **dropped as a source**: the page writes "a common check", no attribution |
| √D law for unwrapped axons | Alcami & El Hady 2019, as quoted on glia-myelin.jsx | not re-read; quoted through N4's accepted page |
| 0.9 µF/cm² | Gentet, Stuart & Clements 2000 via N1 | not re-read |
| Rall's papers (1959, 1967) | — | not read (J Neurophysiol venue refuses); no claim attributed to them directly; the 3/2 rule is cited to Ermentrout's notes |
| Hodgkin & Huxley 1952 | — | unread by rule; not needed |

## 14. Open questions for the design review

1. The glia page's promise "why short internodes conduct slowly belongs to Cable Theory … and to
   Hodgkin-Huxley": this design gives the charging time only and says the slowing is not answered
   here. Should N10 or a later row own it, and should glia-myelin.jsx's sentence be edited by the
   coordinator?
2. Symbols: λ_m, x_d, R_cyt (clashes listed in neuro-terms.md).
3. E3's noise levels (0.02, 0.05 mV OU, 20 ms) are choices; the pilot level 0.1 mV made every arm
   fail. Is a noise level given relative to the median somatic peak preferable (e.g. SNR 10 and 4)?
4. The shape lookup needs a model of the cell to build its table; on a real cell that model is the
   thing being questioned. Is "could the person know this?" answered well enough by naming it on
   the page, or should a lookup built on the *wrong* cell (S10's table used on S27) be added as an
   arm? (Proposed: add it; cheap.)
5. Section 4 (the input-speed rule) may fold into section 3 to keep the page within length.
6. N10 runs in parallel; if its page uses a different C_m or leak, the cable page keeps Gerstner
   ch. 3.2's values and says so; no shared program needed.

## Response to design review (round 18), written before any final run

1. **Short internodes.** Coordinator's decision applied: a new topic, *Action Potential
   Propagation and Myelinated Axon Conduction*, follows this one and owns the conduction-speed
   question. This page derives only the charging time of one wrapped stretch (D5, Deeper) and says
   in one sentence that the conduction-speed question, short internodes included, is taken up
   there (linked to `action-potential-propagation-and-myelinated-axon-conduction`, position 13). The ending
   question now leads into it (section 3, item 12). The glia-myelin.jsx sentence is the
   coordinator's edit.
2. **Wrong-cell shape lookup** added (arm 3b; S10's table and R_tr on S27; S27's on T27 in the
   second exam), printed untuned and with the one tuned scale, in every E3 table, the answer and
   the closing table; line L12 fixed with no direction. Piloted (pilot6b, one world, S27):
   noise-free 0.051 tuned and 1.247 untuned, against area 0.123, peak 0.232, right-cell lookup
   0.007, told the place 0.002. At 0.02 mV: lookups 0.136 (right) and 0.166 (wrong), area 0.183,
   peak 0.262. At 0.05 mV: 0.284 / 0.285, area 0.335, peak 0.343; under 4 × noise the peak leads
   (0.328 against 0.347–0.389). Found while piloting and fixed in the plan (section 6, "Equal
   freedom"): pilot6 had tuned the area window for the area arm only, which made the right-cell
   lookup and even the limit look worse than the area under noise (0.301 and 0.309 against 0.183
   at 0.02 mV); pilot6 is kept in pilots/ and not quoted. The page says the right-cell lookup needs
   a model of the very cell, and that the one scale every arm gets needs inputs of known size.
3. **Noise** stays in fixed mV (0.02 and 0.05 mV, OU 20 ms); every E3 score is also printed in
   bins of clean somatic peak ÷ noise (< 4, 4–20, > 20) with counts; the charge range (somatic
   peaks about 0.04–1.1 mV in the pilot) is named a [choice] in the noise sentence. Thin bins are
   pooled over worlds and say so (pilot: 5 cases above 20 at 0.05 mV).
4. **Sources.** Williams & Stuart: exact fragments re-read; the 40-fold's two places are not named
   in its sentence, so the page prints the fragment with its neighbour and marks the
   dendrite-to-soma reading as ours. Gerstner ch. 3.2 re-read with exact fragments (ledger). The
   tripling advice: the forum answer timed out on re-opening, so the page writes "a common check"
   with no attribution. NEURON code: "follows the NEURON 9.0.x documentation (Using the d_lambda
   rule), not run by us" at the code itself; `Ra` explained once as the cytoplasm's resistivity in
   Ω·cm (our R_cyt), not a resistance per length (round 5's R_a). Abstract-only claims are worded
   "reports" / "the abstract states", preparation and species as given; Mainen et al. and
   Golding et al.'s ">100-fold" carry [source: model].
5. **Section 4 folded into section 3**; the input-speed rule stands in F4, section 3's comparison
   and the closing table.
Symbols as ruled: λ_m and λ_f subscripted only; x_d, R_cyt (= NEURON's Ra), R_a (round 5), R_tr,
N_c, X, L_d, ΔV accepted. Leak values: Gerstner ch. 3.2 (30 kΩ·cm², τ_m 27 ms) and S10 (τ_m 10 ms);
one sentence says the squid axon set's leak (0.3 mS/cm²) is ten times larger and serves
another purpose, linking N10. C_m 0.9 µF/cm² here; N10's check (C_m, E_L, sign) awaited before
stage 2.
**Owner's visual rule** (end of neuro-brief.md): the cable with membrane patches, axial current
both ways from the synapse, outward leak, a charging patch and the capped sealed end (F2, F2b);
the branching tree with current split at the junction and the 3/2 rule as numbers (F7); and
compartment slicing with snapped synapse and current between centres (F6a) are each drawn and
labelled before the plots that measure them; plus the inverse experiment's layout (F8) and the
wrapped stretch (F5b). Original SVG, charcoal and amber, anatomy marked schematic.
Budget: pilots now 95 + 34.8 + 41.9 ≈ 172 processor seconds; the finals budget stays 10 minutes
(ask at 8).
Optional items taken: F5 first in section 3; practice 5 checked against Lab A in stage 2 (no
readout of area ÷ R_tr).

DESIGN REVISED

## Response to rounds 19, 21 and 22 (before the finals)
- dt is the simulation step everywhere (round 21); the page and every printed label of the
  programs write dt. Δt is not used.
- C_m: this page uses 0.9 µF/cm² (Gentet et al. via N1, with Gerstner's dendrite); one sentence
  says *Hodgkin-Huxley & Leaky Integrate-and-Fire Models* uses 1 µF/cm² from its sources, and
  that this changes τ_m and λ_f, not λ_m. E_L −65 mV and outward positive agree with N10.
- The leak sentence reads "the squid axon set's leak (0.3 mS/cm²) is ten times larger and serves
  another purpose", linked to N10.
- F2 gets arrows for where the current goes: in at the synapse, along the core both ways, out
  through the membrane along the way, with the direction of decay marked against λ_m.

## Finals (27 Dec 2026), judged by public/learn-code/cable/judge.py

Settings as fixed above; raw results in public/learn-code/cable/*.json.
- L1 failed as written (5.72e-4 against 1e-4); the cause, the charge carried by the sampled alpha
  input, was tested: 1.26e-7 after dividing by it. On the page as failed, with the cause.
- L2, L3, L4 passed (overstatement at least 1.968; every one-line rule misses 1.25×; tip-end local ÷
  somatic 27.1, delivered charge per nS 16.2 % lower at 1 nS).
- L5 failed: d_lambda up to 2.435 % on the somatic peak; with the place made a centre 0.247 %.
- L6 to L10 passed; L11 and L12 reported in bands of peak ÷ noise (see the page, section 8).
- The fitted rule (power per input speed, fitted on S27) failed to carry to S10 (factor 6.15).
- Added after the finals and marked so on the page: branches.py (the uniform-cylinder rival: 0.727 on
  our tree, 0.999 on a tree that obeys the rule). **Pilot4's "+15 %" for the equivalent cylinder is
  withdrawn**: that cylinder kept the tips' physical length instead of their electrotonic length.
- Budget: 2.1 processor minutes for the three main programs (plan 10).

## Repairs after closure round 1 (27 Dec 2026)

See review.md "## Corrections" for the full list. The one change to results: the closure check found that two E3 arms were not given the same freedom as the others. The wrong-cell lookup had borrowed the right-cell lookup's neighbour count, and the fitted readout had borrowed the area arm's window. Both now tune on their own allowed data. The no-scale arm's window is stated as fixed at 115 ms, because it has no input of known size to fit one. E3 was rerun: inverse.py S27, T27 and exam2 took 89.6 processor seconds. judge.py and make_results.py were run after it.

Old values are kept in `public/learn-code/cable/inverse-first-tuning.json`. The main old → new changes on S27:
- wrong-cell lookup, no noise: 0.058 → 0.045;
- wrong-cell lookup, 0.02 mV, under 4× noise: 0.317 → 0.280;
- fitted readout, 0.02 mV, all inputs: 0.252 → 0.220;
- fitted readout, 0.02 mV, over 20× noise: 0.217 → 0.158.

No stated ordering changed and no line changed its verdict. L1's divided value is now computed from the current samples: 4.05e-7, previously 1.26e-7 when inferred. The false sentence "the point-neuron rule is worst" is corrected in sections 3 and 11: the input-speed rule is worst in every table column, and the point-neuron rule is worst among the rules that ignore input speed.

## Drawing plan (full pass, Dec 2026)

| Named on the page | Views it needs | Drawn now | Added in this pass |
| --- | --- | --- | --- |
| The opening picture (a corridor with an alarm) | analogy | CorridorFigure | none |
| A pyramidal cell and the leaky-tube model of its dendrite; currents along the core and out through the membrane; the ladder of resistors and capacitors | thing beside model; flow; circuit | CableFigure | none |
| Steady voltage against distance; λ | data plot (maths) | SteadyFigure | — |
| Voltage spreading in time along the dendrite | process; timeline (data) | HeatFigure | none |
| Where an input's charge goes | flow | ChargeFigure | none |
| Peak and area arriving at the soma | data plot | ArriveFigure | — |
| A myelinated fibre as a cable | thing beside model | WrappedFigure | none |
| A branched tree, the 3/2 rule, the equivalent cylinder | thing beside model; comparison | TreeFigure, EquivFigure | none |
| Compartments; one Crank–Nicolson step; the tripling check; convergence | process; data | SliceFigure, StepFigure, TriplingFigure, ConvergenceFigure, SliceLab | none |
| A synapse as a conductance to a battery | circuit | DriveFigure | none |
| Resting leak denser towards the dendritic tips (Stuart & Spruston; Golding et al.) | comparison / changed case | none: the nonuniform membrane was in words only | **LeakFigure**: the same layer 5 pyramidal cell twice, leak arrows along the apical trunk uniform (left) and growing towards the tips (right), with which model fitted both readings; placed right after the Stuart & Spruston paragraph and walked through in the next |
| Reading the soma: the shape lookup, the exam, the slice experiment | process; setup | LookupFigure, ExamFigure, ReadFigure, MoveLab | none |
| **Data plots and mathematics** | | SteadyFigure, ArriveFigure, ConvergenceFigure, HeatFigure maps, the labs | — |

## Source re-reading used in this pass (29 Dec 2026)

- Stuart & Spruston 1998, J Neurosci 18:3501, PMC6793161: read in full in Claude in Chrome on PMC, 29 Dec 2026 (previously abstract only, "the full text could not be served"). CONFIRMS 70–100 Ω cm with its conditions (rat layer 5, slices, simultaneous somatic and dendritic whole-cell recording at 35–37 °C, NEURON models of the same cells). ADDS that uniform-membrane models fitted to steady attenuation gave 151, 147 and 175 Ω cm, while fits to short pulses gave 71–92 Ω cm with too little steady attenuation; only nonuniform Rm fitted both. Section 7 rewritten around it, LeakFigure added, reference updated ("Read in full").
- NEURON forum answer on tripling (neuron.yale.edu/phpBB viewtopic p=2531): UNAVAILABLE (browser error after ~20 s, 29 Dec 2026). The page never attributed the tripling check to it; Technical references now name the unread answer and say that the check of section 6 is ours, fixed before the runs.
- Rall 1959 / 1967: UNAVAILABLE (not on PMC; publisher subscription). The note in Technical references now says what they would have checked (the equivalent cylinder's conditions at their source).
- Bare source tags: 1 bare "[source]" (the legend) rewritten, and the 10 named "[source: …]" marks turned into linked marks; every reference has an id and a working link (Neuronal Dynamics section 3.2, Ermentrout's notes, NEURON documentation, DOIs and PMC checked 30 Dec 2026).
