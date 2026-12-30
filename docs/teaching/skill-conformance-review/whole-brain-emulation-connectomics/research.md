# Row 35 research and design (stage 1)

Topic id: `whole-brain-emulation-connectomics`
Catalogue title: **Whole-Brain Emulation & Connectomics** (title kept: the page teaches both halves and the
gap between them, which is what the title promises).
Category `computational-neuroscience`, depth `frontier`, status planned. Catalogue entry:
`src/learn/data/curriculum/neural-expansion.js` line 1045. Catalogue prerequisites (exact titles):
*Functional Neuroanatomy: Brain, Spinal Cord and Peripheral Pathways*; *Graph Fundamentals (Adjacency, Laplacian,
Connectivity)*; *Neural Population Dynamics & Latent-State Models*; *Comparative Neural Systems, Model Organisms and
Translation*. All four are published (lesson-manifest checked 27 Dec 2026).
Catalogue summary "Connect structural maps to simulation ambitions while showing the missing functional and dynamical
information"; outcomes "Explain segmentation, connectivity reconstruction and uncertainty in a connectome" and
"Distinguish structural reconstruction from validated functional emulation"; sequence (trace a tiny reconstructed
circuit; imaging, segmentation and proofreading; synapses into a graph with missing/error annotations; dynamics,
plasticity and body/environment information absent from structure; validation at behaviour and neural levels;
current achievements and speculative claims separately); visual "image-to-graph-to-dynamics evidence map", question
**"Can identical wiring produce different behavior?"**, interaction "hold a toy graph fixed while changing cell
dynamics and coupling strengths"; practice "audit a fictional whole-brain simulation claim and test a small graph
model"; misconceptions "a connectome alone is not a complete executable brain" and "simulated behavior does not
establish consciousness or whole-person equivalence"; review focus "refresh current primary connectomics releases with
species, scale, coverage and error rates; label emulation claims by evidence level". This design keeps every item.
The visual question becomes Lab 1; the outcome "uncertainty in a connectome" becomes experiment B.

Owns (brief, wave five): **what a connectome does and does not determine**; published scale numbers only with their
conditions; no speculation stated as fact. Short name proposed `neuro-connectome`; drawing classes **`cx-*`**
(searched src/learn: free). Review port 7759, dist folder `dist-neuro-connectome`.

Stage 1 only. Pilot programs and outputs in `pilots/` (`pilot1.py`, `pilot2.py`, `hub.py`, `summ.py`, `.out` files;
scratch copy in the scratchpad's `n35/`). Pilot processor time **about 10 minutes** (user time, through small.sh, one
thread: pilot 1 about 2 s, pilot 2 about 41 + 166 + 165 + 150 s over 15 conditions × seeds, hub about 60 s). Peak
memory not measured with a tool (no `/usr/bin/time` on this machine); the arrays are 120 × 120 and the process stays
far below 400 MB; stage 2 measures it on the first final job before queueing more.

---

## 1. The reader's question, and the answer in plain words

**Question.** You are handed the complete wiring diagram of a small brain: every neuron, every chemical synapse,
counted, with a guess of whether each neuron excites or inhibits. Someone switches on two sensory neurons. **Can you
say from the diagram which other neurons will respond, and is a simulation built on the diagram an emulation of that
brain?** The engineering version: a team proposes to "emulate" a brain from its connectome. What would they have to
measure besides the wiring, how would you test their model, and which of their claims are reconstruction, which are
choices and which are validated predictions?

**Answer in plain words (pilot numbers [ours, pilot 2, seeds 1 to 3, 12 new stimulations per seed]; finals replace
them).** Score: for each new stimulation, the correlation over the 100 non-sensory cells between a method's predicted
rate change and the true change (0 = no information, 1 = perfect); beside it the ROC area for "which cells rise by
more than 1 Hz" (0.5 = chance), N14's area.

1. **The bare map predicts little more than counting paths.** A rate model wired exactly as the map says, with
   identical cells and one global strength tuned on 8 past stimulations, reached a correlation of .45 (.43 to .46);
   counting signed paths of the map ("the walks", no dynamics at all) .44; the synapses of the stimulated cells alone
   ("one hop") .40. In the pilot world each synapse's real effect scatters around what its count suggests (a hidden
   efficacy, log-normal with spread 0.5 [choice]) and every cell has its own threshold.
2. **One measurement without stimulation (the resting rate of every cell) turns the map into a predictor.** The same map plus each cell's resting firing rate, read
   once with no stimulation, so that each modelled cell sits at its measured operating point: .73 (.69 to .78).
   **The wiring is doing the work once the operating point is known**: the same model on a shuffled map (each cell
   keeps its number and kind of inputs, partners permuted) fell to .16.
3. **What breaks the bare map is the hidden strength of each connection, not the invisible gap junctions** (the
   pilot's factorial, seen before finals and planned as a test): with counts equal to strengths and gap junctions
   present the bare map reached .72 (map + rates .75); with scattered strengths (0.5 or 1.0) and no gap junctions .42
   (map + rates .70 and .65). The resting rates repair the
   scatter because each cell's threshold absorbs the error in its total input at rest [ours, from 6.3; not tested beyond rest].
4. **The plain rival wins at "which cells respond".** Looking up what happened when other cells of the same sense were
   stimulated ("the look-up", no map) scored an ROC area of .84 against .79 for map plus rates; the average of all
   past stimulations .83. On the size and sign of the change, the map plus rates led (.73 against .61 and .47).
   **Map plus rates blended with the look-up was best on both** (.80, area .87). The page says this in the opening,
   the answer and the closing table.
5. **Identical wiring, different week.** When the test stimulations were given in a different state (inhibitory output
   scaled to 0.3: a neuromodulator, [choice]), **even the true network simulated in the training state** fell to .29,
   below the bare map (.32); the look-up from the old state fell to .15 and the average to .01. A perfect copy of
   Tuesday's brain mispredicts Wednesday's. Finals add the arm that re-measures resting rates in the new state.
6. **Realistic reconstruction errors cost less than missing physiology.** With a quarter of synapses missed, 1 % false
   connections and 6 % of cells given the wrong sign (rates near the published detection and transmitter-prediction
   figures, section 12), map plus rates fell from .73 to .65; with half missed, 3 % false and 15 % wrong signs, to .55.
   The bare map hardly moved (.45 → .44 → .38): it had little to lose.
7. **The toy circuit answers the catalogue's question directly.** Five cells, wiring never changed: a fast pair that
   alternates every 0.79 s, a slow pair every 3.26 s, and a hub inhibited by one cell of each. With the slow pair's
   inhibition of the hub at 0 the hub follows the fast rhythm; at 0.5 or more (fast at 1.5 or less) it follows the slow
   one; at fast 2.0 and slow 0.5 it follows the fast one again. Same diagram, two behaviours, chosen by strengths
   alone ([ours, hub.py]; the published analogue is Gutierrez, O'Leary & Marder 2013, abstract read).

**What the engineer does differently after reading:** treat a connectome as a constraint, not a model; budget for the
measurements the map lacks (operating points, synaptic strengths, gap junctions, modulatory state) before promising
an emulation; always score a connectome model against the plain rivals (one hop, path counting, the look-up of past
experiments, and measuring the cell); validate on stimulations the model never saw and in more than one state; report
reconstruction error rates with every map-based prediction; label every emulation claim by its evidence level.

**Simple rivals, named unsoftened wherever the page concludes:** **one hop** (the hand rule: the cells the stimulated
cells synapse onto, by signed count), **the walks** (the counted rule: signed paths up to length L, weighted by a
factor per step, both tuned), **the look-up** (what the same sense's past stimulations did; no map), **the training
average** (the average of every past stimulation's response; "always the average"), **measure it** (record the cell:
the no-model rival, which costs an experiment per question and is printed as the limit's practical counterpart), and
**the shuffled map** (control, not rival). The limit is the true network in the state of the test.

---

## 2. The world: the firm's email log

To be entered under "Worlds taken" in neuro-terms.md (block written with this design). A firm of 120 people. IT keeps
a log of every email: who wrote to whom and how many times. A memo lands with two people in one department; by
Friday, who has acted on it? The log is the connectome:
- a person = a neuron; the number of emails from B to A = the synapse count; the log never says how much A heeds B
  (the efficacy behind the count);
- whether B's emails say "please do this" or "ignore that" = the sign, guessed by IT from subject lines (a predicted
  transmitter);
- how easily each person is stirred and how fast = threshold and time constant;
- chats at the coffee machine, never logged = gap junctions (not visible in the map);
- quarter-end, when the managers stop saying no = a neuromodulator that turns inhibition down;
- who is busy at their desk on an ordinary morning = the resting rate, seen by walking the floor (where it stops: in a brain this is a recording of every cell at rest);
- lost log entries, spam counted as mail, a subject line misread = missed synapses, false synapses, wrong signs.
Rivals in the world: "whoever they emailed most" (one hop), "count the chains of emails" (walks), "what happened last
time a memo reached that department" (the look-up), "ask them" (measure it).
Where it stops: people read content, neurons do not; the firm's departments are modules by construction (the page
says the tissue's modularity is the parallel, with the published connectomes' communities as its support, section 12,
open item). Tissue parallel said once: stimulating sugar-sensing neurons of the fly and asking which neurons respond
(Shiu et al., read).

Checked against every world in neuro-terms.md (through row 30's vault and row 25's rocking chair) and src/learn:
"email log" appears nowhere (one false hit, "absent log" in a Naive Bayes formula); emails appear only as data in
classification lessons. Not N15's telephone lines (no line, no switchboard, no village: "village" is N15's), not row
28's knocks, not N11's beacon chain (a broadcast line, not a map of who talks to whom). All numbers invented.

---

## 3. The story, section by section (bridge and need)

Biology first.

1. **A complete map of a small brain.** Opening on the fly: one female fly's brain cut into thousands of sections,
   imaged in an electron microscope, every neuron traced. The numbers with their conditions (D1 at the end of the
   section): about 130,000 neurons and about 5 × 10⁷ chemical synapses in one female *Drosophila* [source:
   Dorkenwald et al., abstract of the bioRxiv version read; the paper's other counts differ by definition and are
   printed with theirs, section 12]. The engineering question in one line: with the map in hand, what can be predicted,
   and what is still missing? *Need:* a concrete object and its scale. *Bridge:* "how such a map is made, and where it
   can be wrong."
2. **From tissue to graph.** D2 (pipeline drawn as the thing itself: tissue block → serial sections → images →
   segmentation (each neuron a colour) → synapse detection (cleft, pre and post partner) → proofreading (split and
   merge repair) → graph: nodes, edges carrying synapse counts, a sign from the predicted transmitter). Linked: Graph
   Fundamentals for adjacency and directed weighted graphs; N2 for what the regions are. Then D3, the errors drawn on
   one small patch: a split, a merge, a missed synapse, a false one, a wrong transmitter, each with a published rate
   and its condition (synapse partners f-score 0.74 on validation cubes, precision 0.72, recall 0.77; strong edges
   (≥ 5 synapses) 92 to 96 % correctly classified; transmitter 87 % per synapse, 94 % per neuron by majority vote, on
   185 held-out neurons; the human cortex volume reports about 12 % missed synapses after proofreading). And the
   threshold: FlyWire calls a connection ≥ 5 synapses, which the authors call "reasonable but arbitrary". *Need:* the
   outcome "uncertainty in a connectome". *Bridge:* "even a perfect map records some things and not others."
3. **What the map records and what it does not.** D4: one connection drawn at the scale of a synapse, each property
   ticked or crossed: partners and count (recorded), sign (predicted from images), strength per synapse, receptor
   kinetics, gap junctions ("the identification of electrical synapses awaits a future EM dataset", FlyWire),
   intrinsic currents, neuromodulators and their receptors, the state of the animal, the body and the world it moves
   in (not recorded). Randi et al. (abstract read) as the published measurement: in the worm, signal propagation
   measured by stimulating neurons one at a time "differs from predictions based on anatomy", partly through signalling
   not visible in anatomy. *Need:* the misconception "a connectome alone is not an executable brain". *Bridge:* "does
   the missing part change what the circuit does? Hold the wiring fixed and find out."
4. **Same wiring, different behaviour (Lab 1).** D5 (the five-cell circuit as a circuit: two pairs that inhibit each
   other and tire, a hub with two inhibitory inputs; every arrow labelled with its strength). The equations of a
   threshold-linear rate cell with adaptation (linked: Firing-Rate Models for the rate cell and Hebbian/HH rows not
   needed; adaptation derived in two lines, 6.1). Lab 1 (fixed drawing; two strengths and the slow pair's tiring time;
   the hub's trace and its rhythm). Published parallels: the hub that "can be switched between the fast and slow
   oscillators by multiple network mechanisms" (Gutierrez et al. 2013, abstract read); and the reverse, disparate
   parameters giving "virtually indistinguishable activity" in a three-cell pyloric model (Gonçalves et al. 2019,
   read). *Need:* the catalogue's question. *Bridge:* "five cells is a toy. Does the same hold at the scale of a
   brain, and what does the map buy there?"
5. **The firm's email log, and a mini-brain where we know the answer.** D6 (the world, labelled), tissue parallel once.
   D7 (the simulated mini-brain: 20 sensory cells in 4 senses, 80 interneurons of which 24 inhibit, 20 output cells,
   4 modules; the map's view and the hidden parts side by side). D8 (the arms, each drawn with what it is given: the map
   only; the map and resting rates; past stimulations only; the truth). *Need:* a fair test. *Bridge:* "stimulate two
   cells of one sense."
6. **What the map predicts (experiment A).** Results table and Lab 2 (pick the stimulated pair; the network drawn with
   predicted and true changes per cell; arm switch). The bare map ≈ walks; map + rates far ahead; shuffled map
   collapses; the look-up wins at which-cells; the blend best. The factorial (strength scatter × gap junctions) names
   the cause with a control. Shiu et al. (read) and Lappalainen et al. (read) as the published parallels with their
   conditions: Shiu's model used uniform cells, one free strength set by hand to one response, reported 91 % of 164
   testable predictions consistent with experiments (84 % without the split-GAL4 screen); Lappalainen's fixed
   connectivity and signs and trained 734 unknowns (time constants, resting potentials, a scale per synapse type) on a
   motion task, and predicted contrast preference for all 31 cell types where it is established. Neither compared with
   the look-up or path counting as here (said once, as a difference of conditions, not as a fault). *Need:* "what does a
   connectome determine?" with numbers. *Bridge:* "the map was perfect so far."
7. **When the map is wrong (experiment B).** Lab 3 (synapse miss rate, false-connection share, sign-error share; the
   curve of each arm's score from the finals, prerecorded). The published error rates as the marks on the slider.
   *Need:* "uncertainty in a connectome" turned into a price. *Bridge:* "and when the brain is in another state?"
8. **The same map in another state (experiment C).** D9 (the mini-brain with inhibition turned down; which cells
   changed their answer). Results; re-measured rates arm. *Need:* behaviour depends on state the map cannot hold.
   *Bridge:* "so what would an emulation need, and how would we know we had one?"
9. **What emulation would require, and how claims are graded.** D10, the evidence ladder drawn as a chain: anatomy
   reconstructed (with error rates) → parameters chosen (which, how) → parameters measured → predictions on new
   stimulations validated at the level of neurons → behaviour validated in a body and an environment → (outside
   science on this page) claims about a mind. The scale ladder D11 (log axis: worm 302 neurons and 385 in the male, as
   N16 quotes them; the first-instar larval fly, 3,000 neurons and 5 × 10⁵ synapses as Dorkenwald et al. quote it; the adult fly 127,978 proofread neurons and 53 million synapses between them; a cubic millimetre of mouse cortex, more than 200,000
   cells and 0.5 billion synapses; a cubic millimetre of human cortex, 57,216 cells, 1.4 PB; mouse brain about 7 × 10⁷
   neurons, human 86 × 10⁹), each mark with its condition (one animal, sex, share proofread, tissue source).
   Haspel et al. (abstract read) as the published proposal: identifying input-output functions needs perturbing each
   input and combinations while observing all outputs. Achievements and speculation in separate columns; the
   catalogue misconception "simulated behaviour does not establish consciousness or whole-person equivalence" stated
   as a boundary of evidence, without argument either way. *Need:* the second outcome. *Bridge:* "the answer."
10. **The answer, the closing table, and what you can now do.** Opening question and numbers answered; every rival at
    every condition where it wins or draws.
11. **Deeper (marked, visible):** 11.1 why resting rates fix the operating point (6.3 written out) and when they
    cannot (silent cells: the margin is a guess); 11.2 the threshold of 5 synapses as a classifier (binomial
    detection arithmetic, 6.4, without the practice's numbers); 11.3 how real pipelines differ (spiking cells in Shiu,
    task training in Lappalainen, neuropeptide maps in the worm, the body models); 11.4 what "functional connectomics"
    adds (MICrONS: 75,909 functionally imaged neurons co-registered with the EM volume).
12. **Practice**, then **references**.

---

## 4. Table of overlaps

| idea | taught where | here |
|---|---|---|
| graphs, adjacency, directed weighted edges, degree | Graph Fundamentals (published) | reminded in one sentence, linked; the map is a directed weighted graph |
| regions and pathways | N2 (published) | linked; not needed beyond naming the fly brain's parts in D1 |
| worm, fly, mouse as models; their neuron counts | N16 (published; quotes 302 and 385, 70 million mouse, 86 billion human) | N16's counts reused as N16 quotes them (linked); new here: map scale with conditions (synapses, volume, proofread share) |
| rate model, threshold-linear curve, E/I couplings w_ab | row 24 Firing-Rate Models (published) | linked; here one cell per node, with adaptation for Lab 1 (two lines) |
| fitting latent dynamics to recordings, forecasting vs smoothing | row 25 (published) | linked once: a connectome model is the opposite route (structure first, activity second) |
| ROC area | N14 (published) | used as N14 defines it; linked |
| neuromodulation, plasticity biology | N5 (published) | linked; here only "a dial that scales inhibition" |
| spiking networks, LIF | rows 10, 30 | linked: Shiu's cells are LIF; ours are rate cells, said once |
| neuromorphic hardware for large simulations | row 34 (wave five, in design) | linked as "(planned)" until published; no hardware claim here |
| memory models (Hopfield) | row 33 (in design) | not used |
| **new here** | | EM pipeline and its error kinds with rates; what a map records and omits; same wiring/different behaviour (lab); map vs plain rivals on new stimulations; the operating point as the missing measurement; cost of reconstruction errors; state dependence; evidence ladder for emulation claims; scale ladder with conditions |

Neighbouring wave-five designs (rows 31 to 38): none existed in the repository or scratchpad when this design was
written (checked 27 Dec 2026). Row 34 (Neuromorphic) is the nearest; this page claims nothing about hardware,
energy or real-time simulation.

---

## 5. Experiment plans (fixed before finals)

Finals on fresh seeds **3501 to 3520** (100 × row + run). Pilot seeds 1 to 3 never reused. Settings of every arm are
chosen on the training stimulations only (correlation averaged over them); test stimulations are opened once. One
shipped program (`connectome_sim.py`) with the world, the map degradation, all arms and scoring; one merged output
`runs.json`. Every number on the page is printed by `check_claims.py` from that file.

### Experiment A — what the map predicts (main)
- **World (base):** 120 cells as in pilot 2: hidden efficacy spread 0.5 (log-normal, mean 1), gap junctions among
  interneurons (2 % of pairs, conductance 0.5 to 2 units), modularity 0.6, thresholds N(5, 3²) input units, gains
  log-normal spread 0.3, time constants 10 to 40 ms; dt 1 ms, 300 ms per stimulation, the last 100 ms averaged.
  Stimulations: pairs of sensory cells of one sense; 2 per sense for training (8), 3 per sense for test (12).
- **Factorial (cause of the bare map's failure):** efficacy spread {0, 0.5, 1.0} × gap junctions {off, on}; control:
  modularity 0.
- **Training amount:** 1, 2 (base) and 5 training stimulations per sense.
- **Arms:** one hop; walks (step factor {0.1, 0.2, 0.3, 0.5, 0.7, 0.9, 1.0, 1.2} × L {1, 2, 3, 4, 6, 8}); map model
  (uniform cells, global strength {0.005 … 0.5}); map + resting rates (thresholds set from the measured resting rates,
  6.3; strength × margin for silent cells {0.5, 2, 5, 10}); shuffled map + resting rates (same search); training
  average; same-sense look-up; map + rates blended with the look-up (two weights by least squares on training, look-up
  left one out); limit. **Grids are printed per arm before the finals; any choice at an edge in more than 2 of 20 runs
  widens that grid for all arms that share it, before the finals.** The pilot's margin choice reached the edge (10) in
  several runs: widened to {0.5, 2, 5, 10, 20, 40} now.
- **Scores:** correlation of predicted and true rate change over the 100 non-sensory cells, per test stimulation,
  averaged over the 12; ROC areas for "rises by > 1 Hz" and "falls by > 1 Hz"; ROC area for rises among cells the look-up
  expects not to move (|look-up| < 1 Hz). Floors: correlation 0, area 0.5. Medians over 20 runs, paired 95 % t
  intervals of differences (t explained or linked at first use), share of runs where each arm beats each rival.
- **Runs:** 20 at base; 10 at each other condition (cut fixed now).
- **Lines fixed now:**
  - A1: map + rates above the map model in correlation at base (interval excludes 0).
  - A2: |map model − walks| ≤ .03 (median correlation) at base. *A draw line.*
  - A3: shuffled map + rates below map + rates by ≥ .30 (median correlation) at base.
  - A4: same-sense look-up above map + rates on the rise area at base (interval excludes 0). *A line that the map
    could pass; if it fails, the page says the map won it.*
  - A5: blend above both map + rates and the look-up in correlation at base (both intervals exclude 0).
  - A6 (cause): at efficacy spread 0 with gap junctions, the map model within .05 of map + rates; at spread 0.5 without
    gap junctions, the map model at least .2 below map + rates (medians).
- **What could come out otherwise:** the look-up's lead may vanish with 5 training stimulations per sense in its
  favour or not; the blend's gain may not exceed its parts' noise at 10 runs; at modularity 0 the look-up weakens
  (pilot .73 area) and the training average strengthens.

### Experiment B — when the map is wrong
- **Errors applied to the map only** (the world unchanged): synapse miss rate {0, 0.12, 0.25, 0.5}; false connections
  {0, 1 %, 3 %} of true ones, 1 to 2 synapses each; wrong-sign share of interneurons {0, 6 %, 15 %}. Combined levels
  "none", "realistic" (0.25, 1 %, 6 %), "heavy" (0.5, 3 %, 15 %), plus each error alone at its realistic level.
  The realistic values are [choice], placed near published figures (recall 0.77 for synapse partners; 1 % false
  strong edges on PairCalyx; 94 % neuron-level transmitter accuracy) and said to be so; no claim that FlyWire's map
  has these rates as a whole.
- **Arms:** as in A (look-up and average do not use the map and stay as references).
- **Lines:** B1: realistic errors cost map + rates < .10 (median correlation) and map + rates stays above the map model
  with errors (interval excludes 0). B2: no line on heavy errors; printed. Lab 3 is drawn from these runs.

### Experiment C — the same map in another state
- **Test state:** inhibitory output scaled by {0.3, 0.6} [choice]; training state 1.0.
- **Extra arms:** map + resting rates **re-measured in the test state**; the limit in the training state (the true
  network with the wrong state) printed beside the limit in the test state.
- **Lines:** C1: limit in the training state below .5 correlation at 0.3 (median). C2: re-measured rates above
  training-state rates (interval excludes 0). C3: share of cells whose "rises by > 1 Hz" call differs between the two
  states, printed (no line).
- **What could come out otherwise:** re-measured resting rates may not help if the state acts on stimulated
  responses more than on rest (a real possibility: inhibition matters most when driven). Then the page says that one
  resting measurement does not carry across states.

### Experiment D — the toy circuit (Lab 1 and its table)
- `hub.py`, threshold-linear cells with adaptation (6.1), dt 1 ms, 40 s, first 10 s dropped. Grid: fast-to-hub and
  slow-to-hub strengths {0, 0.25, …, 3}, slow pair's tiring time {0.6, 1.2, 2.4} s. Readout replaced from the pilot's
  autocorrelation peak by **the share of the hub's power near each pair's frequency** (a mixed state is then visible
  instead of being called "slow"). Time-step check: dt 0.5 ms on the corners of the grid; if a call changes, the page
  says so.
- **Line D1:** at least one strength setting where the hub follows the fast rhythm (fast share > 0.8) and one where it
  follows the slow one (slow share > 0.8), with the wiring unchanged. (A check that the lab can show the catalogue's
  contrast; the pilot already passes it.)

### Budget
Pilot timing: about 18 s per run at base (one thread). Finals: 20 + 9 × 10 + 4 error singles/combos × 10 + 2 × 10
(states) ≈ 170 runs ≈ 51 processor minutes; Lab 1 grid ≈ 3 minutes. **Limit 60 processor minutes, ask at 48.**
Time the first base job of 20 runs, re-estimate, add up after every job. Cut written down now if over: side conditions
drop to 6 runs (the 10-run cut becomes 6) before anything else changes. Each call under 590 s, saving per run.

---

## 6. Derivations (with conditions)

6.1 **A rate cell that tires.** R_i is cell i's rate (Hz; round 3's R), a_i its tiredness (same units as the
input). τ_R dR_i/dt = −R_i + [Σ_j w_ij R_j + μ_ext − a_i]₊ and τ_adapt da_i/dt = −a_i + b_adapt·R_i. Two such cells that
inhibit each other alternate: the active one tires until its partner's input exceeds its own, then they swap. The
period grows with τ_adapt (pilot: 0.79 s at τ_adapt = 0.25 s, 3.26 s at 1.2 s). Condition: b_adapt and the mutual inhibition large
enough for one cell to silence the other (here b = 1.5, inhibition 2.0 [choice]). Derivation of the switch time for
the threshold-linear case (exponential tiring to a crossing) written out on the page; no claim for other curves.

6.2 **The map model.** w_ij = sign_j × N_syn,ij × k_map (× 1.5 for inhibitory cells in both truth and map [choice]),
target first (i ← j), the module's convention. The truth multiplies each connection by a hidden efficacy with mean 1.

6.3 **Thresholds from resting rates.** At rest the modelled cell satisfies R_i = 4·[k_map·0.1·Σ_j w_ij R_j + μ_0 − θ_i]₊.
For a cell seen firing, θ_i = k_map·0.1·Σ_j w_ij R_j^obs + μ_0 − R_i^obs/4, which reproduces the observed rate exactly.
For a silent cell only an inequality is known; θ_i is set a margin above its input (searched). Condition: the rate
curve's shape and slope are assumed (uniform gain); the true cells have their own gains, so the operating point is
matched only at rest. This is why the arm is not the limit.

6.4 **A threshold on counts is a detector.** With per-synapse recall ρ_det (subscripted; bare ρ is N5's), a connection
of N_syn true synapses is observed with Binomial(N_syn, ρ_det) synapses; the chance that it clears a threshold of 5 is
a binomial tail. Written as a formula on the page; worked numbers only for a case the practice does not ask.

6.5 **Scores.** Correlation and ROC area defined; why both (the correlation rewards sizes and signs, the area only the
order of the cells); the floor of each.

---

## 7. Drawings (draw everything: every object and process the page names)

| # | object / process | must show | where |
|---|---|---|---|
| D1 | the fly brain map | outline of the brain (schematic, not to scale), one traced neuron, a box at the size of one EM section; counts with conditions in the caption | §1 |
| D2 | the EM pipeline | tissue block → sections (thickness labelled for the human volume: about 33 nm, 4 × 4 nm pixels [source]) → image tile → segmentation in colours → synapse (cleft, pre, post) → proofreading → graph with count labels and signs; arrows labelled with what each step outputs | §2 |
| D3 | reconstruction errors | one patch, five numbered faults (split, merge, missed synapse, false synapse, wrong transmitter); each with its published rate and condition in the caption, not in the drawing | §2 |
| D4 | what a connection record holds | one synapse pair at synapse scale: vesicles, cleft, receptors, a gap junction beside it, a modulator cloud; ticks and crosses for recorded / predicted / not recorded | §3 |
| D5 | the five-cell circuit | two pairs with mutual inhibition, the hub, inhibitory arrows with strength labels; tiring drawn as a small gauge per cell | §4, above Lab 1 |
| D6 | the firm's email log | desks in four departments, arrows with email counts, a coffee machine (unlogged), the manager's "no" (inhibition), the memo arriving | §5 |
| D7 | the mini-brain | 20 sensory (4 senses), 80 inter (24 inhibitory), 20 output, modules; left: the map's view (counts, signs); right: hidden parts (efficacies, thresholds, gap junctions, state) | §5 |
| D8 | the arms as information flows | each arm a row: what it is told (which cells were stimulated, for every arm; the map; resting rates of all or half the cells; the sense of the stimulated cells and past experiments on this brain, for the look-up and the average; the truth, for the limit) → what it computes → the prediction | §5 |
| D9 | same map, another state | the mini-brain twice, inhibition dial at 1.0 and 0.3; cells whose call changes marked by shape (not colour alone) | §8 |
| D10 | the evidence ladder | rungs: reconstructed, chosen, measured, validated (neurons), validated (behaviour in a body), outside what this page can test (claims about a mind); Shiu, Lappalainen and our arms placed on it | §9 |
| D11 | the scale ladder | log axis of neurons (and synapses where given), marks with condition tags; the "mapped" vs "counted" distinction by shape | §9 |
| plots | results | A table + dot plot per arm (every run shown), factorial grid, B error curves, C bars with the two limits | §6–8 |

Colour contract: map-derived arms amber family; no-map rivals charcoal/grey with distinct shapes; truth/limit outline
only; excitatory/inhibitory by arrow head (arrow vs bar) as well as hue; no green anywhere.

## 8. Labs (play at once, few controls)

- **Lab 1, same wiring, different behaviour** (§4). Drawing D5 stays fixed. Controls: fast-pair → hub strength,
  slow-pair → hub strength, slow pair's tiring time. Live: the hub's trace over 20 s under the two pairs' traces, and
  one sentence "the hub follows the fast/slow/mixed rhythm (fast share x)". Runs a JS port of hub.py (tested equal to the
  Python on the grid corners). Fixture check: the pilot grid shows both rhythms and the switch; null case: both
  strengths 0 → the hub is steady (the pilot: no rhythm).
- **Lab 2, which cells respond?** (§6). The mini-brain of final world 3501 drawn as in D7; pick one of the 12 test
  stimulations; arm switch (one hop, walks, map, map + rates, look-up, blend); each cell's predicted change against the
  true change (two marks per cell) and the arm's correlation and area for that stimulation. Prerecorded from the
  shipped program; check_claims compares the lab's numbers with runs.json.
- **Lab 3, how good must the map be?** (§7). One slider (synapse miss rate 0 to 0.5) and a switch for the other two
  errors at realistic or heavy; curves of each arm's median correlation from experiment B; the published recall marked.

## 9. Practice (answers not in the body; searched for before build)

1. **Audit a claim.** A fictional press release: "We emulated the whole larval zebrafish brain from its connectome;
   the simulated fish swims toward light." Sort each sentence into reconstructed / chosen / measured / validated /
   unresolved, and name the two measurements that would most change your verdict. (Rubric and an example answer in
   the solution; no sentence of the release appears in the body.)
2. **The threshold arithmetic.** Per-synapse recall 0.77; a true connection of 6 synapses. Chance it is recorded as a
   connection under a ≥ 5 rule? (Body works a different case, 6.4.)
3. **Change the stimulation.** Run the shipped program with stimulations that mix two senses (one cell from each).
   Does the look-up still beat map + rates on the rise area? (Not run in the body; the solution runs it and says it was
   run.)
4. **Design.** Your map shows two interneurons with no synapses between them, yet stimulating one changes the other.
   List three explanations the page names and the experiment that tells them apart.

## 10. Symbols (neuro-terms.md read through round 32)

New, proposed: **N_syn,ij** synapse count from j to i (subscripted N family as N_tr, N_occ; bare N is round 3's
count of presses); **w_ij** cell-to-cell weight, target first (single-synapse w_i and population w_ab stay as ruled);
**ρ_det** per-synapse detection recall (bare ρ is N5's); efficacy, sign, margin, state dial, resting rate in words.
Taken over: R_i (Hz), θ_i (N9's mark, per cell), τ (ms), dt, ROC area (N14), [source]/[choice]/[ours], "a limit",
"measure it" (N1's no-model rival). Correlation in words. Words: **the map** (the connectome as given, with its
errors), **the bare map** (map model, uniform cells), **map + resting rates**, **the look-up**, **the walks**, **one
hop**, **the shuffled map**, **the operating point**.

## 11. Prerequisites and links

Prerequisites (exact catalogue titles): Functional Neuroanatomy: Brain, Spinal Cord and Peripheral Pathways; Graph
Fundamentals (Adjacency, Laplacian, Connectivity); Neural Population Dynamics & Latent-State Models; Comparative
Neural Systems, Model Organisms and Translation. **Proposed addition (coordinator):** Firing-Rate Models and Recurrent
Network Dynamics: E/I Balance and Attractors (the rate cell is used throughout); Psychophysics and Signal Detection
for Neural Engineering is linked for the ROC area, not added.
Links in: Comparative Neural Systems (already links here). Links out: Spiking Neural Networks (LIF in Shiu's model),
Neuromorphic Computing "(planned)", Optogenetics… "(planned)" for perturbation tools, Calcium and Voltage Imaging…
"(planned)" for functional connectomics, Neural Tissue Engineering, Organoids… "(planned)".

## 12. Claim ledger (how each source was read)

All read 27 Dec 2026 through the fetch tool, which returns short quoted fragments and summaries, not page images;
**no table value is printed from these reads** (brief rule); counts printed come from running text and are re-read in
stage 2 before printing.

| claim | source | how read | condition / caveat |
|---|---|---|---|
| ~130,000 neurons, 5 × 10⁷ chemical synapses, one female fly; 127,978 proofread neurons; ≥ 5 synapses per connection "reasonable but arbitrary"; 2,613,129 connections among 124,891 identified neurons; only chemical synapses, electrical "awaits a future EM dataset"; re-proofreading F1 99.2 % by volume (826 neurons); 92.3 % of presynapses and 43.9 % of postsynapses attached | Dorkenwald et al., "Neuronal wiring diagram of an adult brain", bioRxiv 10.1101/2023.06.27.546656 v1 (published Nature 2024) | full text, fetch tool, two passes | the paper's synapse totals differ by definition (abstract 5 × 10⁷ between neurons; ~130 million detected in all): stage 2 re-reads and prints each with its definition; neurotransmitter accuracy not numeric there |
| synapse partners: f-score 0.74, precision 0.72, recall 0.77 (validation cubes); strong edges ≥ 5 synapses 92–96 % correct; PairCalyx 1,965 TP, 74 FN, 28 FP | Buhmann et al., bioRxiv 10.1101/2019.12.12.874172 v2 (Nat Methods 2021) | full text, fetch tool | the counts come from a table in the text extraction: **check on the page image before printing** or print only the abstract's 92–96 % |
| transmitter: 87 % per synapse, 94 % per neuron (majority vote, > 30 synapses), 185 test neurons, 40,104 synapses, six transmitters | Eckstein et al., bioRxiv 10.1101/2020.06.12.148775 v1 (Cell 2024) | full text, fetch tool | per-transmitter average; the sign (GABA, glutamate inhibitory) is a further assumption, as in Shiu |
| 127,400 neurons in the model, uniform LIF cells, one global strength set so sugar neurons at 100 Hz give ~80 % of maximal MN9 rate; 91 % of 164 predictions consistent (84 % without the split-GAL4 screen); no gap junctions, neuropeptides, state | Shiu et al., bioRxiv 10.1101/2023.05.02.539144 v1 (Nature 2024) | full text (first 100,000 characters), fetch tool | "consistent with" is the authors' criterion; stage 2 reads how a prediction was judged |
| 734 free parameters (time constants, resting potentials, synapse-type scales), ~45,700 neurons, 64–65 cell types, 50 models, 31 of 31 contrast preferences; omits electrical synapses and neuromodulation | Lappalainen et al., bioRxiv 10.1101/2023.03.11.532232 v1 (Nature 2024) | full text (first 100,000 characters), fetch tool | ensemble statements quoted as theirs |
| worm: signal propagation "differs from predictions based on anatomy"; extrasynaptic signalling contributes; 23,427 pairs | Randi, Sharma, Dvali & Leifer, arXiv 2208.04790 (Nature 2023) | abstract only (the PDF exceeded the fetch size) | no number beyond the abstract printed |
| pyloric model: 3 modelled cells, 31 parameters; disparate parameters give "virtually indistinguishable activity"; path between distant samples preserves output | Gonçalves et al., bioRxiv 10.1101/838383 v1 (eLife 2020) | full text (first 100,000 characters), fetch tool | the "virtually indistinguishable" sentence reports earlier work; printed as their sentence |
| hub switched between fast and slow oscillators "by multiple network mechanisms" | Gutierrez, O'Leary & Marder 2013, Neuron 77:845 | abstract only, Brandeis repository record | no mechanism beyond the abstract |
| human cortex 1 mm³, 1.4 PB, 4 × 4 nm pixels, ~33 nm sections, 57,216 cells (16,087 neurons), 133.7 million synapses (abstract) / ~149.8 million (results), 104 proofread cells, ~12 % missed synapses after proofreading, 1.5 % false positives, tissue from a 45-year-old with drug-resistant epilepsy | Shapson-Coe et al., bioRxiv 10.1101/2021.05.29.446289 v4 (Science 2024) | full text (first 100,000 characters), fetch tool | two synapse counts: definition read in stage 2; tissue condition printed with every number |
| mouse visual cortex ~1 mm³ (1.3 × 0.87 × 0.82 mm³ in vivo), > 200,000 cells, 0.5 billion synapses (524 million clefts), 75,909 functionally imaged neurons, 601 extensively proofread | MICrONS Consortium, bioRxiv 10.1101/2021.07.28.454025 v3 (Nature 2025) | full text (first 100,000 characters), fetch tool | — |
| 86 billion neurons, 16 billion cortex, 69 billion cerebellum, adult male brains | Herculano-Houzel 2009, Front Hum Neurosci 3:31 | full text | as N16 prints it; measurements are Azevedo et al.'s |
| worm 302 / 385 neurons | as quoted on N16's page (Wang et al. 2025 eLife, from Cook et al. 2019) | via N16 | stage 2 re-reads Wang et al. or links N16 |
| perturb each input and combinations, observe all outputs; pooling across animals | Haspel et al., arXiv 2308.06578 | abstract only | proposal, printed as one |

**Further learning, not read by us (unavailable, no claim attached):** Sandberg & Bostrom (2008), *Whole Brain
Emulation: A Roadmap*, FHI technical report 2008-3 (the Oxford server did not resolve; the successor site's PDF could
not be turned into text by our tools).

**Source log (refusals recorded here only, named nowhere on the page):** journal page of a 2011 review in PNAS (403);
an institutional repository page for a 2004 network-model paper (403), so that paper is not used by any route; the
royalsocietypublishing.org page for the 1986 worm reconstruction (403), so that paper is not used; two PMC pages
(bot check; one unidentified); one bioRxiv address guessed for the worm atlas (403; identity unconfirmed): the atlas
is used from its arXiv abstract only, read before that refusal. One eLife reviewed-preprint page failed to load
(script error; unavailable, not used).

## 13. Open questions for the design reviewer

1. The look-up wins the "which cells respond" area in the pilot. Is it fair that it knows the sense of the stimulated
   cells? (The experimenter does; the map arms also know which cells were stimulated.) A no-label average is printed
   beside it.
2. Modularity 0.6 is a choice that helps the look-up; modularity 0 is the control. Should a third level be added?
3. Map + resting rates uses observed resting rates of every cell: a whole-brain recording at rest. Should a version
   with rates of half the cells (the rest uniform) be added, to price the measurement?
4. Prerequisite addition (Firing-Rate Models) for the coordinator.
5. Stage 2 must re-read the counts (the fetch tool reported inconsistent totals in FlyWire and H01) before printing.

DESIGN READY (stage 1). Review round 35 answered below.

---

## Response to design review (round 35, 27 Dec 2026)

1. **Half-rates arm added** to experiment A (base, 20 runs) and B (realistic errors, 10 runs): **map + resting rates of
   half the cells** — a random half (seeded per run) measured; the other half given the median observed rate; the
   silent-cell margin searched as before (list {0.5, 2, 5, 10, 20, 40}). It is printed beside the full-rates arm in the
   answer, the closing table, Lab 3 (optional suggestion taken: its curve beside the full-rates curve) and the engineer
   paragraph.
2. **"Cheap" dropped.** Answer point 2 now reads "one measurement without stimulation (the resting rate of every
   cell)"; the world keeps "walking the floor" with "where it stops: in a brain this is a recording of every cell at
   rest". The engineer paragraph will name the half-rates result.
3. **Time-step check added**: world 3501, all 20 stimulations (8 training, 12 test), every arm, rerun at dt 0.5 ms with
   the time constants unchanged; the change in each arm's correlation and areas is printed. A conclusion that moves is
   said plainly on the page.
4. **Scale ladder.** (a) The larval fly is kept with a source: "the 1st instar larva of Drosophila (3,000 neurons,
   5×10⁵ synapses)" as Dorkenwald et al.'s Introduction quotes it (re-read 27 Dec); marked **quoted**. (b) Every mark
   has a kind shown by shape and caption: **mapped** (EM: adult fly, mouse mm³, human mm³), **counted** (human 86 ×
   10⁹, isotropic fractionator; Herculano-Houzel citing Azevedo et al.), **quoted** (worm 302/385 via N16; mouse 7 × 10⁷
   via N16; larva via Dorkenwald). (c) Synapse totals carry their definitions (below). (d) H01's tissue source is printed
   with every H01 number. (e) D10's top rung reads "outside what this page can test (claims about a mind)". (f)
   Sandberg & Bostrom in Further learning only, "not read by us"; every refusal named nowhere.
5. **Counts re-read** (fetch tool, verbatim sentences requested, 27 Dec):
   - Dorkenwald et al. bioRxiv v1: Abstract "5×10⁷ chemical synapses between ∼130,000 neurons reconstructed from a
     female" fly; Introduction "Our reconstruction of an entire adult brain contains 127,978 neurons … and 53 million
     synapses between them"; Results "The whole brain contains 0.0188 mm³ of neuropil volume and ∼130 million
     synapses", of which 92.3 % of presynapses and 43.9 % of postsynapses are attached to proofread neurons. The
     earlier "inconsistency" is three definitions: synapses between proofread neurons (53 million; the abstract rounds
     to 5 × 10⁷), all detected synapses (~130 million). Printed that way.
   - Shapson-Coe et al. v4: Abstract "57,216 cells" and "133.7 million synaptic connections"; Results "In total, we
     found 149.8 M synapses in the volume between axons and either" (sentence continues with targets); 16,087 neurons
     ("Glia outnumber neurons by 2:1 (32,315 versus 16,087)"); 12 % missed synapses, final false positives 1.5 %; 4 × 4
     nm² pixels, sections averaging 33 nm; "an anonymized 45 year old patient with drug-resistant epilepsy". The text
     read does not reconcile 133.7 and 149.8 million: both printed with their own wording, and the page says the text
     we read does not explain the difference.
   - These are running text, not tables. A page image could not be rendered in this environment (no PDF renderer, and
     the fetch tool returns text); no table value is printed. Buhmann: only the abstract's "between 92% and 96%" of
     strong edges; the PairCalyx counts are dropped. Randi: abstract only, no further route.
6. **Symbols** applied in this record and the program: a_i, **τ_adapt**, **b_adapt**, **μ_ext**, **μ_0** (was h₀),
   **k_map** (was k), **τ_R** (was τ_r); N_syn,ij, w_ij, ρ_det, R_i, θ_i accepted.
7. (a) Answer point 3's account is marked "[ours, from 6.3; not tested beyond rest]". (b) D8 now states what each arm
   is told, including "the look-up is told the sense of the stimulated cells and needs past experiments on this
   brain". (c) Lab 1 keeps the null case; its JS port is tested equal to hub.py on the grid corners.

Optional suggestion 2 taken: experiment C prints, per world, the share of cells whose resting rate moved by > 1 Hz with
the state.

**Budget re-plan (60 processor minutes, ask at 48).** Conditions and runs, with the written cut applied from the start
(side conditions 6 runs): base 20; half-rates and re-measured arms are inside every run (no extra runs); factorial
5 × 6; modularity 0 × 6; training amount 2 × 6; errors 5 × 6 (realistic combined at 10, for the half-rates arm); states
2 × 6 (0.3 at 10); dt check 1 world. Timed before queuing.

**Before the finals (27 Dec, program checks on pilot seeds 1 to 10 only).** The shipped program
`public/learn-code/neuro-connectome/connectome_sim.py` ran at 2.3 to 2.6 s per run (seeds 1, 2). A grid-edge check on
pilot seeds 1 to 10 (conditions base, spread0_gap, spread0_nogap, err_heavy, state03, train1) found choices at list
edges: the walks' step factor at 0.1 (low end), the bare map's k_map at 0.5 (high end, 9 of 60 runs), the margin at 0.5
(low end, often). All lists were widened for every arm that uses them, before any final run: step factor {0.02, 0.05,
0.1, …, 1.2}; k_map {0.005 … 0.5, 0.8, 1.2, 2.0}; margin {0, 0.1, 0.25, 0.5, 2, 5, 10, 20, 40}. A re-check (base,
spread0_gap, err_heavy, train1; seeds 1 to 10) left the walks and the bare map off their edges in all but 2 of 40
runs; the half-rates arm still chooses margin 0 in many runs. Margin 0 is not a list edge but the bound of what the
observation allows (a cell seen silent cannot sit above its threshold), so it is not widened; the page says so.
**Runs (fixed now, timing allows the planned counts):** base 20 runs (3501 to 3520); every other condition 10 runs
(3501 to 3510); the dt check world 3501. Projected about 12 processor minutes.

---

## Stage 2: finals and what they gave (27 Dec 2026)

181 final runs (`public/learn-code/neuro-connectome/runs.json`), 10.4 processor minutes; printed in full by
`judge.py` (`judge.stdout.txt`). Medians at base (20 worlds), correlation / rise area: one hop .367 / .605; walks
.389 / .663; bare map .471 / .714; map + resting rates .626 / .776; map + half rates .472 / .711; shuffled map + rates
.128 / .609; training average .489 / .827; look-up .634 / .844; blend .736 / .863.

Lines: A1 held (+.163, interval +.117 to +.208). **A2 failed**: the bare map was ahead of the walks by +.088 (+.041 to
+.135), not level. A3 held (gap .498). A4 held (look-up rise area +.062, +.033 to +.090). A5 held. **A6 failed**: with
exact counts and gap junctions the bare map was within .023 of map + rates (first half held), but at spread 0.5
without gap junctions it fell .117 behind, short of .2. B1 held (median drop .029). C1 held (.242). C2 held (+.455).
D1 held.

Further findings printed on the page: half the cells' resting rates bought nothing over the bare map (+.000, −.048 to
+.049); the look-up and map + rates tie on the correlation; with five past stimulations per sense the look-up leads
(.701 against .634), with one it trails (.552 against .625); without modules the look-up falls to .507; at spread 0
without gap junctions the bare map beat map + rates (.690 against .629; seen after the final runs, not studied); in
state 0.3 one hop (.339) beat the true network simulated in the old state (.242); re-measured rates recovered .785.
Time-step check (world 3501, dt 0.5 ms): no arm's correlation or areas moved by more than .003 (largest change in the
"unexpected" area .0095), so no conclusion moves. Circuit: at a slow tiring time of 0.6 s the slow pair's second
harmonic falls on the fast frequency, so the lab offers 1.2 and 2.4 s only, and at 2.4 s the slow rhythm never passes
.8 of the hub's power (mixed instead), both said on the page.

Practice 3 was run once (`practice_mixed.py`; output kept out of the repository because it is the answer).

**Practice changes at build (leak search).** Practice 2's design case (recall 0.77, 6 synapses, answer .582) coincided
with a reachable lab state (Lab 3 shows .582 for map + resting rates with all three errors; Lab 2 holds a per-stimulation
.582): it now asks recall 0.8 and 6 synapses (answer .655, which no lab state, drawing, table or body sentence shows;
checked by `check_claims.py`). Practice 3's solution gives the comparison as a count and rounded differences (8 of the 10 worlds, about 0.05,
about 0.02) because several of its medians (.608, .586, .870) coincide with per-stimulation values in Lab 2.

## Closure round 1 repairs (27 Dec 2026)

Failed lines A2 and A6 are now stated with what each asked in the opening, answer points 1 and 4 and the closing table.
Every half-rates claim is limited to the exact map, and the realistic-error result (+.058, +.019 to +.098, 9 of 10) is
printed in section 7, 11.2, the answer and the engineer paragraph. The success lines are a table, not a program-output
block. `practice_mixed.py` moved to `public/learn-code/neuro-connectome/` with its saved output (rerun, identical
numbers), linked only from practice 3's solution. The mini-brain text matches its 11 drawn cells and no longer says
left/right. H01's tissue condition stands at its first mention (section 2) and in the scale drawing. Minor items applied
(dt sentence, Lab 1 readout wording, the sense as its own column of D8, "all three" defined, H01 ellipsis, MICrONS
definition, ladder wording, pipeline panel 2 label, mini-brain gap junction, dial label and thresholds inside the cells,
Lab 2's 1 Hz line in the key, the five-per-sense look-up result in the opening, Neuromorphic Computing no longer
"planned"). No new simulation runs.

---

## Drawing plan (full pass, Dec 2026)

Every object, device, structure, process, setup and relationship the page names; for each, the kinds of view it
needs (of the 11: thing itself, cut-away, zoom levels, process, system in context, flow, timeline, scale, comparison,
map of relations, data plot), what showed it before this pass, and what was added. Kit components named; the new
kit file is `src/learn/components/lesson-labs/anatomy/ElectronMicroscopy.jsx`; the new drawings are in
`neuro-connectome-reading-flow/CxDrawings.jsx`.

| # | named in the page | views it needs | before this pass | added or changed |
|---|---|---|---|---|
| 1 | the fly (one female *Drosophila*) | thing itself; zoom (fly → head → brain) | none | fly (kit `Fly`, side view) with its head marked, above the brain, in D1 (`cx-flymap`) |
| 2 | the fly brain: optic lobes, central brain, foramen | thing itself, in context | D1, kit `FlyBrain` | kept; text now walks the zoom fly → brain |
| 3 | one traced neuron, one image tile | thing itself, zoom | D1 | kept |
| 4 | resin block, diamond knife, ribbon of serial sections | thing itself; process | stand-in rectangles | `SectionRibbon` in pipeline panel 1 |
| 5 | the electron microscope (gun, lenses, specimen holder, camera, beam) | thing itself; flow (the beam) | none | `ElectronMicroscope` in pipeline panel 2 and in the MICrONS drawing |
| 6 | an EM image tile of neuropil (profiles, membranes, mitochondria, vesicles) | thing itself; cut-away | five crossing lines | `NeuropilSection` (raw) in panel 2 |
| 7 | segmentation | process (same tile, coloured) | five coloured polygons | `NeuropilSection` with `colours` in panel 3 |
| 8 | a fly synapse: T-bar, vesicles, several partners (polyadic) | thing itself; flow (one to many) | kit mammalian spine synapse | `PolyadicSynapse` with arrows to three partners in panel 4 |
| 9 | proofreading (join a split, cut a merge) | process, on neurites | two straight lines | reconstructed neurites (tubes) joined and cut, panel 5 |
| 10 | the graph: nodes, edges with counts, signs | map of relations | panel 6 | kept |
| 11 | the adjacency matrix, target first | map of relations; comparison (graph beside matrix) | words only | `cx-matrix`: the three-cell graph beside its 3 × 3 matrix and sign row |
| 12 | the five errors (split, merge, missed, false, wrong sign) | thing itself, comparison | circles and lines | `cx-errors` redrawn on neurites and polyadic synapses |
| 13 | one connection's record: vesicles, cleft, receptors, gap junction, modulator from a third cell | thing itself; cut-away | D4 (kit `Synapse`, `GapJunction`), modulator as loose dots | third cell drawn: an axon varicosity with dense-core vesicles releasing the modulator |
| 14 | the worm stimulation atlas: light on one neuron, whole-head imaging, wired and unwired responders, neuropeptides | setup; system in context (zoom worm → head); flow | none | `cx-atlas`: kit `Worm`, head enlarged with pharynx, nerve ring, somata, light cone, wired and peptide paths |
| 15 | the five-cell circuit (fast pair, slow pair, hub) | map of relations | D5 | kept (a model's wiring; drawn as a circuit) |
| 16 | the hub's rhythm | data plot / timeline | Lab 1 traces | kept |
| 17 | the firm's email log (the world) | map of relations | D6 | kept |
| 18 | the mini-brain: map and hidden parts | map of relations; comparison | D7 | kept |
| 19 | what each arm is told | map of relations | D8 | kept |
| 20 | the published fly whole-brain model (sugar neurons → SEZ → MN9 → proboscis) | setup; system in context | none | `cx-models` panel 1: head from the front (capsule, eyes, proboscis, labellum) round kit `FlyBrain`, sugar neurons and MN9 |
| 21 | the published fly visual-system models (optic lobes) | system in context | none | `cx-models` panel 2: `FlyBrain` with the optic-lobe neuropils highlighted |
| 22 | a threshold of 5 synapses as a detector | process (each synapse found or missed, tally against 5) | box of words and a formula | `cx-detector`: axon and dendrite with 7 T-bars, 4 found, the tally and the threshold |
| 23 | the state dial and its effect | data plot | `cx-state` | kept |
| 24 | the evidence ladder | map of relations | D10 | kept |
| 25 | numbers of neurons (worm to human) | scale (log axis) | D11 | adult fly mark updated to the published 139,255 |
| 26 | the mapped volumes (fly neuropil, human mm³, mouse mm³) | scale, to one linear scale | none | `cx-volume`: three boxes to one scale with a 1 mm bar |
| 27 | functional connectomics (calcium imaging through a window, then EM of the same tissue) | setup; timeline (first, then) | none | `cx-microns`: kit `Rodent` with head plate and window, objective, the tissue cube, `ElectronMicroscope` |
| maths/data | rate equations, binomial tail, results table, run dots, factorial table, error lab, state drawing, closing table | data plots and equations | present | unchanged |

Simplifications stated in captions: pipeline not to scale; neurites drawn as smooth tubes; worm head schematic with a
handful of neurons; fly head from the front schematic, axons as single lines; volumes as boxes (the fly's neuropil as a
cube of equal volume).

## Source log, full pass (29 Dec 2026)

| source | route | date | used for | verdict |
|---|---|---|---|---|
| Buhmann et al. 2021, *Nature Methods* 18:771–774 (author manuscript, PMC7611460) | Claude in Chrome, PMC (findings file) | 29 Dec 2026 | Fig. 2e calyx counts at γ = 5: TP 1,965, TN 212, FP 28, FN 74 (138 PNs × 528 KCs); edge accuracy .96 / .92 against the neuron-proximity baseline .39 / .69 | CONFIRMS the counts dropped at stage 2; restored with their condition; arithmetic (95.5 %, 3.6 %, 1.4 %) marked [ours] |
| Buhmann et al. 2020, bioRxiv 10.1101/2019.12.12.874172 v2 | fetch tool (this pass) | 29 Dec 2026 | “many synapses are polyadic (i.e., one pre-synaptic site connects to several post-synaptic sites)”; FAFB “recorded at a resolution of (4, 4, 40) nm”; γ = 5 edge accuracy 0.96 and baseline 0.39 confirmed | ADDS (polyadic synapse drawn and quoted; resolution printed) |
| Dorkenwald et al. 2024, *Nature* 634:124–138 (PMC11446842) | Claude in Chrome, PMC (findings file of Comparative Neural Systems) | 29 Dec 2026 | 139,255 neurons, 54.5 million synapses between them, 0.0175 mm³ of neuropil | ADDS (printed beside the preprint's 127,978 / 53 million; the scale drawing's fly mark and the volume drawing use it) |
| Randi, Sharma, Dvali & Leifer 2023, *Nature* 623:406–414 (arXiv 2208.04790 v3 abstract) | fetch tool (findings file) | 29 Dec 2026 | 23,427 pairs; extrasynaptic, dense-core-vesicle (neuropeptide) signalling, often between unwired neurons; the atlas predicts spontaneous activity better than anatomy | CONFIRMS and ADDS (abstract only; the full text, PDF over the fetch size, still unread: named in the reference entry) |
| Sandberg & Bostrom 2008 | not retried this pass (earlier: server did not resolve, PDF not convertible) | — | Further learning only | still unread; the note now says what it would have checked |

The stage-1 rule "a refused source is named nowhere" is withdrawn (brief, 29 Dec 2026). The refusals logged in §12
(a 2011 PNAS review, a 2004 network-model paper, the 1986 worm reconstruction, a guessed worm-atlas bioRxiv address,
two PMC pages, one eLife page) were not used for any claim and are not needed by the page; they stay recorded here.

Sandberg & Bostrom 2008: an archived copy (Wayback Machine, 8 Aug 2025) is linked on the page since 30 Dec 2026; still unread.
