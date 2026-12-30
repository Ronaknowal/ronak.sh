# Action Potential Propagation and Myelinated Axon Conduction — design (stage 1)

Topic id `action-potential-propagation-and-myelinated-axon-conduction`, module computational-neuroscience,
position 13 (right after Cable Theory). Stage 1: research and design; pilots in `pilots/` (all [ours]).
Short name for programs and drawing classes: `propagation`, classes `prop-*`. Review port 7738.

Catalogue promise (src/learn/data/curriculum/neural-expansion.js): summary "put Hodgkin-Huxley membrane onto
a cable … then make the cable myelinated with excitable nodes … why conduction is faster, how speed depends
on diameter, internode length and myelin, and where conduction fails". Outcomes: speed of an unmyelinated
spike against the √D law; a myelinated fibre with HH nodes, speed and safety factor against internode length
and myelin thickness; what a short internode or demyelination does to speed and reliability, with conditions.
Sequence: passive cable fades → HH regenerates → speed vs √D → myelin with excitable nodes → vary spacing and
myelin, speed and safety factor → thin or remove myelin. Visual: space-time voltage map; question "Why does a
myelinated fibre conduct faster, and why can a shorter internode be slower?". Practice: three diameters ×
three spacings, then demyelinate one internode. Misconceptions: a spike is rebuilt by each patch, not slid
like charge in a wire; longer internodes are not always faster (block); myelin does not conduct by itself,
losing it can block. Review focus: units of speed, √D scaling, the safety-factor definition, temperature,
discretisation (node and internode segments), and **this lesson owns why short internodes conduct slowly**.
All covered below. NEURON and brian2 are not installed: every number comes from our numpy program.

**Promise received.** glia-myelin.jsx line 142: "why short internodes conduct slowly is taken up in
Action Potential Propagation and Myelinated Axon Conduction". That page (section 2) left three things for us:
its fibre model (a 1 µm bare node that is a 2.125 µs switch) made 329 µm spacing *faster* with a bare node
and slower only once capacitance was loaded onto the node; no form came near Wu et al.'s "\>50% reduction";
and round 5 ruled that "a simulation that contradicts a measurement teaches no curve of its own". This page
answers with nodes that are Hodgkin-Huxley membrane, not switches, and with a result that does not depend on
the unmeasured load: **the square-root ceiling** (section 5).

## 1. The reader's question and its answer, in plain words

**Biology first.** In a mouse whose Schwann cells stay short, the quadriceps nerve at 3 weeks had internodes
of 328.7 ± 2.4 µm and conducted at 8.5 ± 0.5 m/s, "a \>50% reduction in conduction velocity in the mutant",
"at a time when g ratios and axon diameters were normal"; by 16 weeks the internodes were 479 µm and the
speed "indistinguishable from controls" [source: measured, Wu et al. 2012, read by us]. A second line with
still shorter internodes (302.7 µm) was not slower (12.6 ± 1.1 m/s, "p = not significant"), but it also
demyelinates. Huxley and Stämpfli's prediction, as Wu et al. quote it: speed rises with spacing "until a
'flat maximum' is reached".

**Question (opening).** *A spike crosses a nerve by being rebuilt, patch by patch or node by node. Why does
wrapping the axon make it faster, why do thick fibres win, why does a fibre with short wrapped stretches
conduct slowly, and when does a fibre stop conducting at all?*

**Answer (plain, from the pilots; the finals replace every number).**
- *Bare axon.* Each patch of membrane is pushed past threshold by current flowing ahead from the patch
  behind it (local current loops) and then rebuilds the full spike itself. Speed in our squid-kinetics cable
  goes exactly as √D (0.562 m/s per √µm at 6.3 °C, 0.850 at 18.5 °C; a property of the equations: a check,
  not evidence). Warming speeds it until the spike fails between 32 and 34 °C in this model.
- *Wrapped axon.* The sheath cuts the capacitance to be charged per millimetre about a hundredfold; nodes
  rebuild the spike. The spike is not a hop from one node to the next: at 329 µm about **12 nodes** are above
  −20 mV at once; at 1,316 µm about 3.
- *Why short internodes are slow.* Every node brings membrane (and the membrane near it: the node load) that
  must be charged before it fires. Shorten the spacing and there are more such loads per millimetre; the
  axon's core carries the same current. Speed falls once the spacing is below the fibre's best spacing, and
  the best spacing moves outward as the node load grows (best at 200–283 µm with a bare node, 800–1,600 µm
  with ×10–×30, 20 °C).
- *How much slower: the square-root ceiling.* In a fibre made of identical nodes, halving the spacing never
  cost more than a factor √2 in our model: over 48 settings (3 temperatures × 4 channel densities × 4 node
  loads) the steepest local slope of log speed on log spacing was **0.476** (never above 0.5); it approaches
  0.5 as the node load grows. So 329 µm against a normal spacing L_c can be slower by at most (329/L_c)^0.5.
  **For spacing alone to halve the speed the normal nerves would need spacing of about 1,300 µm or more**
  (four times the mutant's). The paper prints the controls' spacing only in a chart we could not open
  (image refused), so the page cannot say whether that holds. Where it does not, something besides spacing
  differed in the young mutant nerves, and the page does not guess what. This is where the description stops.
- *Two rules that fail.* "A hop takes a fixed time" (speed ∝ spacing) fails in the model too: the time per
  hop grows from 8.5 µs at 50 µm to 133 µs at 1,316 µm. "Spacing hardly matters" holds near the best spacing
  and fails below it.
- *Reliability.* Short internodes are slower but safer: the channel margin (how many times every node's
  channels can be divided before conduction fails) is 29.6 at 100 µm, 17.6 at 329, 9.7 at 658, 5.2 at
  1,316 µm (20 °C, ×25, load ×3). Past a spacing the next node is not reached and conduction is blocked.
- *Demyelination.* Thinning the sheath of one internode slows the hop across it and blocks below a share of
  the normal sheath: 0.75 % at 329 µm, 2.3 % at 658 µm in the pilot (a published model's abstract reports
  2.7 %, Koles & Rasminsky 1972, [source: model]).

**Simple rivals named unsoftened** (opening, every comparing section, answer, closing table, Readiness): for
speed against spacing, **a fixed time per hop** (N4's; speed ∝ spacing), **spacing hardly matters** (flat),
**the bare-node model** (N4's fibre model: a switch at a 1 µm node), **the square-root ceiling** (one line,
no simulation), and the no-model rival **measure the speed** (what Wu et al. did); for diameter, **the √D
law** and **speed ∝ D** with one constant each; for reliability, **the length rule** (block beyond a fixed
spacing) beside the channel margin. If the one-line ceiling predicts what the full model does at short
spacing (within the stated tolerance), the page says the simulation adds only the location of the best
spacing.

**What the engineer does differently.** (1) Does not convert a slowed conduction into "short internodes" by
a proportional rule: spacing alone can explain at most a square-root share; ask what else changed.
(2) Treats a measured conduction speed as a property of diameter, spacing, node load and temperature
together, and states the temperature of any speed. (3) Expects shortened or remyelinated stretches to be
slow but safe, and a thinned stretch to fail before it slows much. No claim about any patient, disease
course or device is made.

## 2. The world: the crowd wave in the stadium (all numbers invented)

A crowd wave runs round a stadium. Each spectator stands when enough neighbours on one side are standing
(threshold), stands for a while, sits and will not stand again for some seconds (refractory): the wave is
rebuilt by every person and never runs backwards. **A full stand** is the bare axon: every seat filled, the
wave passes person to person. **The upper tier** has blocks of seats left empty with small groups between
them, the groups watching the group before across the gap: the wrapped axon (empty block = internode, group
= node). Seeing across an empty block takes no time; a group takes time to get to its feet, and a big group
(people standing in the aisles too: the node load) takes longer. Blocks too wide: the next group does not
notice (block). Many small blocks: more groups to get up per lap, so slower — but not in proportion,
because groups several blocks ahead are already half-rising when they see the many groups standing behind
them (the active stretch). A fog patch over one block (demyelination) dims the view: slower, then lost.

| stadium | axon | symbol |
|---|---|---|
| standing / sitting / just sat | depolarised / rest / refractory | V (mV) |
| how many neighbours must stand | threshold | — |
| an empty block, its width | internode, spacing | L (µm) |
| a group | node | — |
| people in the aisles beside a group | node load (capacitance at the node, no channels) | ×1 … ×30 |
| groups half-rising several blocks ahead | the active stretch (nodes above −20 mV at once) | — |
| fog over one block | a thinned sheath on one internode | share of normal |
| lap time ÷ blocks | time per hop | t_hop (µs) |

**Where the world stops** (on the page): seeing is instant and loss-free, while current across an internode
also charges the sheath; spectators decide, membranes do not; no counterpart of temperature.
Checked against "Worlds taken" (entered there): no water, ruler, clock, smoke, corridor, light meters,
gauges or lines; repository: no crowd wave anywhere, "stadium" only as a word in two embedding lessons.

## 3. Story, section by section, with bridges and need

0. **Opening.** Wu et al.'s numbers and words; N4's open question quoted with a link back; the question; the
   rivals; the answer in brief; the markers ([source: measured / model / as quoted by X], [choice], [ours]);
   "no claim about patients or devices". F1 (the stadium). *Bridge:* first, a spike on a bare axon.
1. **A pulse on a passive cable fades** (reminder of N12, not re-taught). F2: the injected pulse on N12's
   ladder; the passive version of our program shows the peak falling with λ_m. *Need:* without channels
   nothing travels; a spike must be rebuilt. *Bridge:* put N10's membrane in each rung.
2. **The spike that rebuilds itself.** F3 (one compartment: N10's Na, K, leak, C_m; axial resistors) and F4
   (the travelling spike: Na entering at the front, K leaving behind, local current loops running ahead
   inside the axon and back outside, refractory tail; spike length = speed × duration labelled). Space-time
   map F10 (the catalogue visual) first appears here. Misconception box: "not charge sliding in a wire".
   *Bridge:* how fast?
3. **Speed and diameter.** D5 of N12 recalled (λ_m ∝ √D, τ_m fixed) → v ∝ √D; D1 here: exactly so in the
   model (rescaling x by λ_m), so the check is "the ideas add up"; the constant depends on temperature and
   membrane. E1 table: five diameters, two temperatures; F5 (two axons drawn to scale with their λ_m).
   Temperature sweep and the model's heat failure (32–34 °C) with N10's temperature factor. Discretisation
   (grid, step) printed. *Bridge:* a giant axon is one answer to "faster"; wrapping is the other.
4. **Wrapping: nodes, internodes, sheath.** F6 (anatomy, schematic, labelled with Wu's 2.6 µm and 0.62 and
   Arancibia-Cárcamo's 15.6 nm period); F7 (our discretised fibre: node compartment with channels, node load
   capacitor, ten internode segments whose membrane is the sheath's ~100 membranes in series, stimulus and
   the two measuring nodes). D2: sheath capacitance per area = C_m ÷ number of membranes. F8 (the spike on a
   wrapped fibre: the active stretch of ~12 nodes at 329 µm, loops from every active node). Speed ∝ D for a
   fibre scaled in every length (E2) beside the √D law of section 3; the crossing diameter where wrapping
   pays in our model, with its conditions (N4's quoted 0.2 µm prediction beside it).
5. **Why short internodes are slow — the core.** F9 (two fibres, 329 and 658 µm: loads per mm counted, sheath
   per mm equal). D3: the active fibre as a cable whose membrane per mm is C_node/L plus sheath, channels per
   mm ∝ 1/L; rescaling gives v ∝ √L when the nodes dominate, slower than √L otherwise → the square-root
   ceiling. E3: speed against spacing over the grid; F11 with all rivals drawn (fixed time per hop, flat,
   ceiling, bare-node model); Lab A. Wu's case: the ratio as a function of the controls' unknown spacing,
   with the 1,300 µm line, and the second genotype printed (shorter, not slower, demyelinating). "Where the
   description stops": the load at the node and whatever else differs in young mutant nerves. Arancibia-
   Cárcamo's model words beside ours ("rises with internode length at low values … because more of the axon
   is myelinated"; nodal membrane "14% … versus 8%" of the capacitance).
6. **Reliability: margins and block.** F12 (the channel margin as a picture: one dial dividing every node's
   channels; conducts / fails). Long spacing blocks (misconception box). E4: channel margin against spacing
   and load; the trade (short = safer, slower). The word "safety factor" defined as others use it (charge
   available ÷ charge needed) in one line, and why this page measures margins instead.
7. **Thinning or losing myelin.** F13 (one internode with its sheath at a share of normal; the spike stalls).
   E5: delay across the thinned internode and the share at block; Koles & Rasminsky's 2.7 % beside ours;
   Waxman & Brill's model claim (shorter neighbouring internodes help passage) tested as a row, no direction
   fixed; warming a thinned fibre (block temperature against share; Schauf & Davis's model abstract beside
   it, model content only). Lab B.
8. **Answer, closing table, practice, references, Readiness.** Ending: what an electrode outside the fibre
   sees of all this, and how a stimulus starts it (links to stimulation row 506 and recording rows).

## 4. Overlaps

| idea | taught where | here |
|---|---|---|
| gates, HH equations, threshold, refractoriness, temperature factor | N10 | reminded; **new**: on a cable |
| cable equation, λ_m, τ_m, compartments, d_lambda, the tripling check, (L/D_a)² charging | N12 | reminded and linked; **new**: active cable, wrapped fibre |
| hop, time per hop, spacing, sheath ratio, Wu et al.'s table, the fixed-time rule, the multiplier | N4 | reminded; **new**: why short is slow, the ceiling, margins |
| the event travels one way; extracellular trace | N3 | linked |
| regrown fibres have short internodes | N15 | one link |
| stimulation thresholds of axons | row 506 | not taught |

## 5. Derivations, with conditions

- **D1 √D for a bare axon.** c ∂V/∂t = (1/R_a) ∂²V/∂x² − πD i_ion(V, gates); divide by πD: C_m ∂V/∂t =
  (D/4R_cyt) ∂²V/∂x² − i_ion. With x = λ̃ ξ, λ̃ ∝ √D the equation is the same for every D, so v ∝ √D exactly.
  Conditions: same membrane per area and R_cyt; extracellular resistance zero; the grid scaled with √D.
- **D2 sheath capacitance.** Thickness (D_a/ratio − D_a)/2 ÷ period 15.6 nm = lamellae; two membranes each,
  in series: c_sheath per area = C_m ÷ membranes (102 for 2.6 µm and 0.62), leak likewise. Conditions:
  compact myelin, no periaxonal space (the double cable is named as left out).
- **D3 the square-root ceiling.** Lump the nodes into a cable: capacitance per length c_s + C_n/L, channels
  per length ∝ 1/L. Write k = 1/L: (c_s + kC_n)V_t = V_xx/r_a − k i_n. Dividing by k, (c_s/k + C_n)V_t =
  V_xx/(k r_a) − i_n: if c_s were zero this is D1's rescaling, v ∝ 1/√k = √L; the extra term c_s/k = c_s L
  slows the longer fibre more. So d ln v / d ln L ≤ ½ in this limit, approaching ½ as the node dominates.
  Conditions: identical nodes, channels per node fixed, nodes dense enough that the spike spans several
  (true below the best spacing; F8 shows it); discreteness only slows long spacing further. A fast switch
  node at long spacing could in principle give a slope up to 1 (the hop limit) — that is what E3 tests.
- **D4 conduction speed from crossings.** v = (x₂ − x₁)/(t₂ − t₁), crossing of −20 mV interpolated; µm/ms
  = mm/s, ÷ 1000 → m/s. Units shown on the page.
- **D5 time per hop.** t_hop = L/v (µm ÷ m/s = µs), N4's.

## 6. Experiment plan, fixed before the finals

**Program.** public/learn-code/propagation/axonsim.py (pilot copy in pilots/), unit-tested in stage 2: the
passive version against N12's cosh steady state; a single node against N10's patch (rest −65.000 mV);
√D exact to 10⁻⁶ on a scaled grid. Squid kinetics from N10's hhlib (copied, tested equal), temperature
factor 3^((T−6.3)/10). Stage 2 switches the voltage step to Crank–Nicolson (pilot: backward Euler moved
19.01 → 19.15 m/s from dt 0.01 to 0.0025 ms) and prints the step and grid checks.
**Fibre (default).** Axon 2.6 µm, sheath ratio 0.62 [source: measured, Wu et al. 2012: 2.65/2.55 µm,
0.61/0.64]; node 1 µm; period 15.6 nm, C_m 0.9 µF/cm² per membrane, myelin leak 1.0 mS/cm² per membrane,
R_cyt 70 Ω·cm [source, assumed there: Arancibia-Cárcamo et al. 2017, Table 1 — to be checked on the page
image before printing]; node channels = squid densities × a factor (×25 puts g_Na at 3000 mS/cm², their
value) [choice]; node load ×1–×30 [choice: the unmeasured number].
**Deterministic program, no random seeds.** "Separate settings" means separate *cells*: the pilot grid is
development; the finals' ceiling claim is tested on fresh cells.

- **E1 bare axon.** D ∈ {0.5, 1, 2, 10, 500} µm, 6.3 and 18.5 °C, R_cyt 35.4 Ω·cm [source to be read: NEURON's
  default Ra; else [choice]]; passive control (channels off). Temperature 6.3–36 °C in 1 °C steps near
  failure. Grid ×½, step ×½ printed. Lines: U1 v/√D equal across D within 0.1 % (check); U2 passive peak at
  5 λ_m below 1 % of start (check); U3 failure temperature reported to 0.5 °C (pilot 32–34).
- **E2 wrapped fibre against diameter.** Scaled family D_a 0.5–20 µm (L = 127·D_a, sheath ratio 0.62, node
  1 µm) and the bare axon with the same channels per area; report exponent of v on D and the crossing
  diameter. Line W1: exponent between 0.85 and 1.15 (N4's model 10 % spread; Schmidt & Knösche "nearly
  linear"); crossing printed with conditions, no line.
- **E3 the core (speed against spacing).** Development cells = the pilot grid (T {6.3, 20, 37} °C × channels
  {×3, ×10, ×25, ×100} × load {×1, ×3, ×10, ×30}, spacing 25–3,200 µm in 13 steps of √2). **Fresh cells for
  the finals:** channels {×5, ×15, ×50}, load {×2, ×5, ×20}, T {12, 28} °C, plus axon {1, 10} µm and sheath
  ratio {0.5, 0.75} at (20 °C, ×25, ×3); each re-run with 20 segments per internode and half the step.
  - **L1 (the ceiling):** the largest local slope over all adjacent conducting pairs in every fresh cell is
    at most 0.50, read unrounded (pilot 0.476 over 48 development cells). Also printed: the share of pairs
    above 0.45, and the cell with the steepest slope.
  - **L2:** in every cell, the best spacing moves outward with the node load (pilot: yes in every row).
  - **L3 (the fixed-time rival):** time per hop varies by more than 5× between 50 and 1,316 µm in every cell
    (pilot 15.6×).
  - **L4 (Wu's case):** the model ratio v(329)/v(L_c) for L_c ∈ {479, 658, 1,000, 1,316, 2,000} µm at every
    cell; the smallest over all cells printed with its cell; and the L_c at which the ceiling allows 0.5.
  - What could come out otherwise: a fresh cell (fast kinetics, light load, long spacing) may give a slope
    above 0.5 — then the ceiling is printed with the region where it fails, never as a law; and if the
    finer grid moves a slope by more than 0.01 the claim is printed to one decimal.
- **E4 margins.** Channel margin (bisection on a divisor of all node channels, 9 steps, factor 64 range) and
  the length at block, against spacing {100, 200, 329, 658, 1,316, 2,000} µm and load {×1, ×3, ×10} at 20 and
  37 °C. Line M1: margin falls with spacing in every row (pilot 29.6 → 5.2). The length rule ("block beyond
  X µm") scored against the bisection.
- **E5 demyelination.** One internode (node 15–16 of 31) at a share of normal sheath (0.0005–1, bisection),
  spacing 329 and 658 µm, loads ×1/×3/×10; delay across it vs share (printed curve, fix of the pilot's
  just-above-block delay readout); neighbour internodes shortened to ⅓ (Waxman & Brill's test, no
  direction fixed); block temperature against share at 20–37 °C. Line D1: share at block between 0.1 % and
  10 % in every row (pilot 0.75 %, 2.3 %).
**Budget.** 20 processor minutes for E1–E5 (pilots so far ≈ 12.6 min); ask at 16. Calls < 590 s, saved per cell.

## 7. Pilot numbers (all [ours]; programs and outputs in pilots/)

- pilot1: rest −65.000 mV; v/√D 0.56192 (6.3 °C) and 0.85028 m/s per √µm (18.5 °C) at every D; D 500 µm
  18.5 °C: 19.01 / 19.04 / 19.05 m/s at grid 501 / 250 / 125 µm, 19.12 / 19.15 at dt 0.005 / 0.0025 ms;
  temperature 12.6 (6.3 °C) → 23.8 m/s (30 °C), 23.2 at 32 °C, no spike at 34 °C; peak 38 → −12 mV.
- pilot2 (21 nodes, superseded: too few nodes at short spacing) kept, not quoted.
- pilot3 (fibre 12 mm, mouse-sized, 48 cells): max local slope 0.232–0.476; increasing with load in every
  (T, channels) row; best spacing 141–283 µm at load ×1 and 800–2,263 µm at ×30 (20 °C). Several cells at 37 °C
  with ×3–×10 channels failed to conduct at all (heat; squid kinetics).
- pilot4 (20 °C, ×25, load ×3): v 5.89 / 7.61 / 9.27 / 10.15 / 10.61 / 9.91 m/s at 50 / 100 / 200 / 329 / 658 /
  1,316 µm; time per hop 8.5 → 132.8 µs; nodes above −20 mV at once (median) 45 / 29 / 18 / 12 / 6 / 3;
  channel margin 29.58 / 17.59 / 9.72 / 5.16 at 100 / 329 / 658 / 1,316 µm; one internode blocks below 0.75 %
  (329 µm) and 2.31 % (658 µm) of the normal sheath.
Processor time: 7.8 + 7.7 + 121.7 + 2.5 + 313.0 + 144.2 + 109.4 + 50.6 ≈ 757 s.

## 8. Drawings — everything the page explains (each labelled, at first explanation, before plots)

| # | object or process | what the drawing must show |
|---|---|---|
| F1 | the crowd wave | full stand vs upper tier with empty blocks; group, aisle people, fog patch; arrow of travel; refractory sitters behind |
| F2 | passive cable with an injected pulse | N12's ladder, pulse shrinking along x with λ_m marked; "no channels" |
| F3 | one active compartment | capacitor, Na/K/leak branches with batteries (E_Na, E_K, E_L), axial resistors to neighbours, current arrows (outward positive) |
| F4 | the travelling spike, bare axon | V along x at one instant; Na in at the front, K out behind; local loops inside and outside; threshold line; refractory region; spike length = v × duration |
| F5 | thin vs thick axon | two cylinders to scale with λ_m bars; √D written |
| F6 | myelinated fibre anatomy (schematic) | axon, Schwann cell wraps, node, paranodes, spacing L, axon D_a and outer D, sheath ratio, lamella period; numbers with sources |
| F7 | our discretised fibre model | node compartment (channels + load capacitor), 10 internode segments (sheath C = C_m/102), axial resistors, stimulus on first 3 nodes, measuring nodes at ¼ and ¾, −20 mV crossing |
| F8 | the spike on a wrapped fibre | snapshot: ~12 nodes above −20 mV at 329 µm; loops from each active node; contrast panel at 1,316 µm (3 nodes) |
| F9 | why short is slow | 329 vs 658 µm fibres over 1 mm: node loads counted (3 vs 1.5), sheath equal; arrow "same core current" |
| F10 | space-time voltage map | x along fibre, t down, colour V; slope = speed; bare and wrapped side by side |
| F11 | speed against spacing | model curves for loads; rivals drawn: fixed time per hop, flat, ceiling slopes ½, bare-node model; Wu's 329 µm marked; 1,300 µm line |
| F12 | the channel margin (definition) | one dial dividing every node's channels; two outcomes: conducts / fails at the next node |
| F13 | one thinned internode | sheath peeled to a share; delay across it; block |
| F14 | temperature | speed vs °C, failure point; the temperature factor written |
| F15 | measuring a speed | two recording points, distance, two crossing times, D4 with units (the program's layout; Wu's own method not read, said so) |
| F16 | closing table | every column named, full condition in each heading |

## 9. Labs (play at once, controls under the drawing they change; built from saved finals)

- **Lab A — the fibre.** Controls: bare/wrapped, axon diameter, spacing, node load, temperature (grid
  values). Shows: space-time map, speed, time per hop, active stretch, channel margin, the ceiling line.
- **Lab B — thin one internode.** Controls: share of sheath, temperature, neighbour spacing. Shows: the spike
  stalling or passing, delay. Both swept to every control end for labels before hand-in.

## 10. Practice (answers not in the body; leak check in stage 2)

1. Crossings at 2.10 and 2.55 ms, 9 mm apart: speed and time per hop at 600 µm spacing.
2. A bare axon goes from 1 to 4 µm: speed? A wrapped fibre scaled 4× in every length: speed? Which assumption
   does each answer need?
3. Spacing shortened from 900 to 300 µm: the smallest speed ratio the ceiling allows. Is a 60 % loss
   explainable by spacing alone?
4. You may choose spacing for a fibre that must not fail when half its channels are blocked: which rows of
   the margin table qualify, and what speed do you give up?
5. (catalogue) With the shipped program: three diameters × three spacings, bare and wrapped; then thin one
   internode to 5 % and predict the added delay over 20 internodes before running it.
6. Warming a fibre with one thinned internode: predict the direction for speed and for block, then run.

## 11. Symbols (block "Proposed by row 13" in neuro-terms.md)

Taken over: v (N1), D, D_a (N4), L spacing, t_hop, hop, sheath ratio (N4), λ_m, R_cyt, R_a, x_d not used (N12),
C_m, g_Na, g_K, g_L (course), E_Na, E_K, E_L (N9), V, outward positive, τ_m. Temperature written in °C in
words (T is N3's threshold); the temperature factor written in words, symbol after N10's ruling (φ is N7's).
New words: **node load** (capacitance at a node with no channels, ×1 = bare node), **the active stretch**
(nodes above −20 mV at one instant), **best spacing**, **the square-root ceiling**, **the channel margin**,
**share of normal sheath**, **block**.

## 12. Prerequisites and links

Prerequisites (exact catalogue titles): Hodgkin-Huxley & Leaky Integrate-and-Fire Models; Cable Theory and
Multicompartment Neuron Models; Neural Cell Biology: Glia, Myelin, Metabolism and the Blood-Brain Barrier.
Links in: glia-myelin.jsx (line 142), Cable Theory (will link for the slowing), signalling.jsx.
Links out: the three prerequisites; Neurons, Synapses & Neural Signaling; Neural Development, Injury and Repair
as Engineering Constraints (regrown short internodes); Electrical Neural Stimulation: Recruitment, Charge and
Model Limits (not taught here); Brian2, Nengo & Neural Simulation Workflows.

## 13. Claim ledger (how each source was read)

| claim | source | how read |
|---|---|---|
| 328.7 ± 2.4 µm, 8.5 ± 0.5 m/s, "\>50% reduction", normal g ratios and diameters, 302.7 µm / 12.6 m/s "p = not significant", 41.6 / 17.9 m/s at 16 weeks, "around 40", "flat maximum", Huxley & Stämpfli quote, temperature not stated | Wu et al. 2012, *Curr Biol* 22:1957 | Europe PMC REST full text (PMC3482659), 27 Dec, read by us; exact fragments |
| controls' spacing at 3 weeks | Wu et al. Figure 3A | **figure image refused (403) — stopped; not read** |
| "rises with internode length at low values … because more of the axon is myelinated"; nodal membrane 14 % vs 8 % of capacitance; Table 1 (g_Na 3000 mS/cm², 0.9 µF/cm², 70 Ω·cm, 15.6 nm, 37 °C) | Arancibia-Cárcamo et al. 2017, *eLife* 6:e23329 | Europe PMC full text (PMC5313058) as text; **Table 1 to be checked on the page image before printing** |
| myelinated v nearly linear in D, unmyelinated ≈ √D (model) | Schmidt & Knösche 2019, *PLoS Comput Biol* | Europe PMC full text (PMC6818808), fragments |
| "as L becomes small, θ decreases more and more steeply"; block at large L | Brill et al. 1977, *JNNP* 40:769 | abstract (Europe PMC); full text returned 500 once: stopped |
| speed insensitive to nodal area, more to myelin capacitance | Moore et al. 1978, *Biophys J* 21:147 | abstract |
| block below 2.7 % of myelin thickness; delay rises steeply as myelin thins; warming blocks a demyelinated internode | Koles & Rasminsky 1972, *J Physiol* 227:351 | abstract [source: model] |
| shorter neighbouring internodes (≈⅓) facilitate passage past a demyelinated zone | Waxman & Brill 1978, *JNNP* 41:408 | abstract [source: model]; clinical sentences not used |
| block temperature a steep function of demyelination (model) | Schauf & Davis 1974, *JNNP* 37:152 | abstract; model content only |
| "decreased internodal distances strikingly decrease conduction velocities" | Court et al. 2004, *Nature* 431:191 | abstract only |
| 96 % demyelination for block at a single node | Stephanova & Dimitrov, as quoted by Coggan et al. 2015, *Int J Mol Sci* | [source: as quoted by Coggan et al.] |
| squid kinetics, shifted rest, temperature factor | N10's hhlib.py (Neuronal Dynamics / neurodynex) | through N10's ledger; Hodgkin & Huxley 1952 unread by rule |
| R_cyt 35.4 Ω·cm for squid | NEURON default | **to read in stage 2 or mark [choice]** |
| Goldman & Albus 1968 | — | full text 500; not used |

## 14. Open questions for the design review

1. The ceiling is our derived result with a pilot over 48 cells; is the fresh-cell test (L1) strong enough
   to print it as "in this class of model", and should a double-cable (periaxonal space) variant be a cell?
2. Wu's control spacing is only in a refused figure. The page prints the conditional (1,300 µm). Acceptable,
   or should the coordinator rule on reading the bar by eye from another served copy?
3. Squid kinetics at 37 °C fail with low channel densities; the default fibre is at 20 °C. Should the page's
   headline cells be at 20 °C (said so) with 37 °C as a row?
4. The temperature factor symbol waits for N10 (φ is N7's).
5. "Safety factor": the page measures the channel margin and the length at block and defines the classical
   charge ratio only in words. Enough for the catalogue's "safety-factor definition"?


## Response to design review (round 24)

1. **The class is named, and widened by two kinetics cells.** Two fresh cells with differently shaped node
   kinetics are added to E3 and L1 is printed on them: (a) **the node without potassium channels** (squid
   sodium and leak only, potassium removed; a [choice], loosely after the observation that mammalian nodes
   carry little fast potassium current, which we did not read and do not cite), and (b) **the fast-sodium
   node** (sodium activation rates ×3 at the same steady state; a [choice]). Wherever the ceiling is stated
   the page says "in our fibres: identical nodes with squid-type kinetics (and the two variants), one cable,
   compact myelin, no periaxonal space". The double cable is not run and stands in "where the description
   stops" as untested.
2. **Consistency.** dt throughout (research.md and program labels). hhlib.py is copied unchanged from the
   Hodgkin-Huxley row (checksum test in check_claims.py); axonsim.py imports its squid rates and sets
   C_m explicitly: **node 1.0 µF/cm²** (N10's patch value) and **0.9 µF/cm² per sheath membrane** ([choice],
   Gentet et al.'s value as carried by N1). The single-node test compares the node with N10's patch at
   1.0 µF/cm² (rest −65.000 mV). The temperature factor is written in words, "the gate-rate factor
   3^((°C − 6.3)/10)", with Q₁₀ = 3 a [choice], as the Hodgkin-Huxley row prints it.
3. **Sources.** Arancibia-Cárcamo et al.'s Table 1 could not be read on a page image (elifesciences.org
   answered with a bot check, 27 Dec; stopped). **No number from that table is printed**; the fibre's
   sheath period (15.6 nm), R_cyt 70 Ω·cm and node densities are [choice]. Their two text sentences, read in
   the Europe PMC full text, are quoted. R_cyt 35.4 Ω·cm for the bare axon: NEURON's documentation was not
   reached (two guessed addresses 404); printed as [choice]. Brill et al.'s θ is glossed as "their symbol for
   conduction velocity".
4. **Safety factor.** No read source gave a formula (searched; Europe PMC full texts of Sundt et al. 2015,
   Byczkowicz et al. 2019, Ford et al. 2015, Coggan et al. 2015 use the words without defining them). The
   page gives the ratio as **one common form, source not read by us**: charge that reaches the next node
   during the spike (that node's channels switched off) ÷ the smallest charge that fires it (a 0.01 ms
   pulse into the resting node). It is computed at E4's six spacings beside the channel margin, which stays
   the page's measure. F12 draws both.
5. **Drawings added.** F9b, the lumping step of D3 (discrete nodes redrawn as capacitance and channels per
   millimetre, c_s bar against C_n/L bar at 329 and 658 µm, "×L" rescaling written on it); F14a, why warming
   first speeds and then blocks (gates open and close faster, the spike gets shorter, until it is over
   before the next patch has charged to threshold), placed before the speed-against-°C plot. F15 stays in
   section 3.
6. **Wu stays conditional.** The page prints the ratio v(329)/v(L_c) as a function of the unknown control
   spacing with the 1,316 µm line; "the controls' spacing at 3 weeks is shown only in a figure we could not
   open"; the second genotype (302.7 µm, 12.6 m/s, "p = not significant", "extensive demyelination" as the
   paper reports it). No cause is named; "explains" is not used.
Rulings applied: 20 °C headline, 37 °C rows, the temperature on every speed, squid kinetics named once as a
stand-in for mammalian nodes.

## Finals plan as fixed after the review (supersedes section 6 where they differ; written before any final run)

Program public/learn-code/propagation/: hhlib.py (unchanged copy), axonsim.py, e1_bare.py, e2_diameter.py,
e3_spacing.py, e3_fine.py, wu.py, e4_margins.py, e5_demyelin.py, maps.py (space-time maps and snapshots for
drawings and labs). Default fibre: axon 2.6 µm, sheath ratio 0.62, node 1 µm, node C_m 1.0, sheath 0.9
µF/cm² per membrane, period 15.6 nm, myelin leak 1.0 mS/cm² per membrane, R_cyt 70 Ω·cm, fibre ≥ 12 mm,
10 segments per internode, dt = min(0.002, 0.02/gate-rate factor) ms, crossing at −20 mV, speed between
nodes at ¼ and ¾ of the fibre. Voltage step: backward Euler kept (Crank–Nicolson not adopted: the E1 step
check prints the backward-Euler error instead, and E3's fine re-run halves dt).
- E1: as section 6 (D 0.5–500 µm at 6.3 and 18.5 °C; temperature 6.3–36 °C; passive control; grid and dt
  halved and quartered at D 500 µm).
- E2: as section 6.
- E3: fresh cells channels {×5, ×15, ×50} × load {×2, ×5, ×20} × {12, 28} °C (18 cells); axon {1, 10} µm and
  sheath ratio {0.5, 0.75} at (20 °C, ×25, ×3) (4 cells); the two kinetics cells at (20 °C, ×25, ×3) and
  (20 °C, ×25, ×10) (4 cells). Spacing 25–3,200 µm, 13 steps of √2. **Fine re-run (e3_fine)**: 20 segments per
  internode and dt halved, on the cell with the steepest slope and on three named cells ((12 °C, ×15, ×5),
  (28 °C, ×50, ×20), no-K at ×3): reduced from "every cell" for the budget, declared now.
  L1: largest local slope over all fresh cells ≤ 0.50 unrounded; also per kinetics cell. L2, L3 as section 6.
- wu.py (L4): default fibre, loads ×1/×3/×10/×30, 20 and 37 °C (density ×25), spacings 329, 479, 658,
  1,000, 1,316, 2,000 µm: v(329)/v(L_c), smallest printed with its cell; beside it (329/L_c)^½.
- E4: channel margin and the safety-factor ratio (one common form) at 100, 200, 329, 658, 1,316, 2,000 µm,
  loads ×1/×3/×10, 20 °C; channel margin also at 37 °C. M1 as section 6.
- E5: as section 6 (37 °C block temperature against share at load ×3 only).
Budget 20 processor minutes, ask at 16; pilots are not counted. Calls < 590 s, each saving its JSON.

**Cut written before running e3_fine (27 Dec):** the finals had used about 790 processor seconds
(15 jobs, about 765 s printed, plus about 25 s of a run that stopped on a printing error and was
repeated). e3_fine runs its cells in the order fixed above and starts no new cell once 170 s of its own
are used, so that the total stays near the 16-minute mark; cells not run are named on the page.
Changes made after the first finals runs, before their results were used: (1) the printing error in
e3_spacing.py (a cell with fewer than two conducting spacings) fixed and group 1 repeated; (2) **the node
without potassium, as first defined (potassium removed, leak unchanged), fired by itself along the whole
fibre** (no conduction to time: the printed "speeds" ran to 10^15 m/s; kept as e3_nok_unbalanced.*), so it
was redefined: potassium removed, leak ×10, its reversal set so that the node rests at −65 mV. The page
says so and prints both versions.

## Corrections (after closure round 1)
The nine blocking defects and nine minors of review.md "## Closure (round 1)" are fixed; the list is in review.md
"## Corrections". Two change results printed in this record: L3 **passed** (smallest growth 6.86-fold from 50 to
1,131 µm; the 4.94 came from indexing the 25 µm speed), and the test grid is 25, 50, 100 µm then √2 steps (not
13 steps of √2), with the steepest slope at the first interval in all 25 conducting fibres. hhlib.py is now the
published firing/hhlib.py; reruns gave identical results. The fibre values (15.6 nm, 0.9 µF/cm², 1.0 mS/cm², 70 Ω·cm,
×25) are said on the page to match Arancibia-Cárcamo et al.'s Table 1 as extracted text, not checked on a page image.

## Drawing plan (full pass, Dec 2026)

| Named on the page | Views it needs | Drawn now | Added in this pass |
| --- | --- | --- | --- |
| The opening analogy (a stadium wave) | analogy | StadiumFigure | none |
| A passive pulse on an axon | data | PassiveFigure | — |
| One slice of axon as a circuit (Ra, Cm, channels) | circuit | CompartmentFigure | none |
| A spike travelling on a bare axon; the local current loop | process; flow | TravelFigure | none |
| How a speed is measured in the program | setup | MeasureFigure | none |
| Thin against thick bare axon | comparison | ThicknessFigure | none |
| Temperature and the gates | process; data | HeatFigure, TemperatureFigure | none |
| Wrapped axon: node, internode, paranode loops, sheath, spacing, Dₐ and D, and the wrapping cell itself | thing; cut-away (longitudinal section) | AnatomyFigure (the section had the turns and loops but no cell body) | **AnatomyFigure changed**: the wrapping cell's outer cytoplasm and nucleus drawn outside the turns of one internode, labelled; caption and aria-label updated (the review's optional item, done because the text says "a wrapping cell coils … its own membrane") |
| The fibre as the program builds it | circuit | ModelFigure | none |
| Many nodes firing at once; space-time maps | process; data | StretchFigure, MapsFigure | none |
| Speed against diameter | data plot | DiameterFigure | — |
| Node load per millimetre | comparison; scale | LoadsPerMmFigure | none |
| The mouse: mutant, normal and "spacing alone" spacings | scale; comparison | none: the normal spacing was unknown to the page | **TeasedFigure**: three teased fibres to one scale over 1.5 mm, nodes at 329 µm (mutant, measured), about 455 µm (normal, read by eye from Wu et al. Fig 3) and 1,316 µm (what the ceiling needs); placed after the paragraph that settles the conditional and walked through after it |
| Speed ratio against the normal spacing | data plot | WuFigure (now with a dash-dot line at the read-by-eye 455 µm, in the key and aria-label) | changed |
| Safety: channel margin and charge ratio; one thinned internode | definitions; process | SafetyFigure, MarginPlot, ThinFigure, ThinLab | none |
| **Data plots and mathematics** | | PassiveFigure, TemperatureFigure, DiameterFigure, SpacingFigure, WuFigure, MarginPlot, FibreLab | — |

## Source re-reading used in this pass (29 Dec 2026)

- Wu et al. 2012, Fig 3A/B, PMC3482659: figure looked at and zoomed in Claude in Chrome, 29 Dec 2026. ADDS, read by eye: control internodes about 455 µm at 3 weeks (mutant 328.7 in the text), control speed about 21 m/s (mutant 8.5). This RESOLVES the page's open conditional: 455 µm is far below the 1,316 µm the ceiling needs, so spacing alone cannot explain the halving; by the ceiling the normal nerve could be at most √(455 ÷ 329) = 1.18 times as fast [ours], against about 2.5 measured (21 ÷ 8.5) [ours, from bar readings]. Opening, section 5 subsection (renamed "The mouse: spacing alone is not enough"), WuFigure, Readiness and Further learning changed; no program or result changed.
- Arancibia-Cárcamo et al. 2017, eLife 6:e23329, Table 1 (PMC5313058): read as an HTML table in Chrome, 29 Dec 2026 (eLife had bot-checked). CONFIRMS 3,000 mS/cm², 0.9 µF/cm² per membrane, myelin conductance 1.0 mS/cm², 70 Ω cm, 37 °C; 15.6 nm is in Methods. The fibre settings are now "[source: Arancibia-Cárcamo and colleagues 2017, Table 1 and Methods; model settings, not measurements]"; the node's 1.0 µF/cm², squid channels and load stay [choice].
- NEURON 9.0.1 documentation (geometry.rst source): read with WebFetch, 29 Dec 2026. CONFIRMS Ra default 35.4 Ω cm; printed as NEURON's default, our choice to use it. The squid link the search summary mentioned was not read and is not printed.
- Scurfield & Latimer 2018 (PMC5766232): read in Chrome, 29 Dec 2026. ADDS the halving test of a published model, 40.44 → 31.91 m/s (factor 1.27, inside the ceiling's 1.41), and the "≈6 m/s per µm", "does vary".
- Brill et al. 1977 (PMC492833): abstract and scanned pp. 771–772, 29 Dec 2026. ADDS for a 10 µm fibre a broad maximum at 1,000–2,000 µm (L/d 100–200) and failure before 10,000 µm.
- Hodgkin & Huxley 1952 (PMC1392413): scanned pp. 519, 540–544, 29 Dec 2026. CONFIRMS the rates at 6.3 °C and the Q10 of 3 from the primary source; ADDS the sign convention and the authors' caveat that the equations are empirical. "Not read and not used" removed; applying Q10 3 at every temperature stays [choice].
- Bare source tags: the two bare items of the legend rewritten; the six marks that named a source but did not link it (Wu ×2, Schmidt and Knösche, Koles and Rasminsky, Waxman and Brill, Schauf and Davis) turned into linked marks, and four new marks added (NEURON, Hodgkin and Huxley, Arancibia-Cárcamo, Scurfield and Latimer, Brill); every reference has an id and a link.
