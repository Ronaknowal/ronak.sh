# Biologically Plausible Learning Rules (Feedback Alignment, Equilibrium Propagation) — design (stage 1)

Topic id `biologically-plausible-learning-rules-feedback-alignment-equilibrium-propagation`, module
computational-neuroscience, section "Neural Computation", row 31 (wave five). Stage 1: research and design
only. Short name proposed for programs and drawing classes: `bioplaus`, classes `bp-*` are avoided (BP is
backprop on this page), so **`credit-*`**; results file `src/learn/data/credit-results.js`; programs in
`public/learn-code/credit/`. Pilot programs and their saved outputs are in the author's scratch folder
(`scratchpad/n31/`: `lib.py`, `exactgrad.py`, `pilot1.py`–`pilot5.py` with `.out` files); stage 2 moves the
kept pilots into `pilots/` beside this file. Paper text dumps stay in scratch and never enter the repository.

**Sharing check (skill: share, split or link).** The title appears once in `reader-order.js` (Neural
Computation, between Spiking Neural Networks and Predictive Coding) and once in `neural-expansion.js`.
`grep -i "feedback alignment|equilibrium propagation|weight transport"` over `src/learn/data/topics/` finds only
the forward link in `snn.jsx`; no other module lists a synonym (searched also: credit assignment, target
propagation, contrastive Hebbian). Published lessons touching the subject: Backpropagation & Automatic
Differentiation (the transpose in the backward pass, "Two sums hide inside a matrix product"); Hebbian Learning &
Synaptic Plasticity (locality: "what a synapse can see", the dashed box; three-factor rules); Spiking Neural
Networks (local rules vs a supervised objective, section 5); Energy-Based Models (energy as a score; probabilistic
training, not deterministic settling); Modern Hopfield Networks (energy-based recall). **Decision: one lesson,
this module only; link the five.** Predictive Coding & Free Energy Principle (row 32, planned) also has a
"prediction-error networks approximate backprop" result: row 32 owns it; this page gives one forward sentence.

**Catalogue promise** (`neural-expansion.js`): summary "Compare proposed solutions to neural credit assignment
through small runnable models and explicit biological assumptions"; outcomes "Explain weight transport and
local-information constraints in credit assignment" and "Compare feedback alignment and equilibrium propagation
with matched assumptions"; sequence: ask how a hidden unit learns from output error → trace standard backprop
dependencies → replace feedback weights in a tiny alignment example → contrast free and nudged phases in an
energy-based example → inspect learning and failure conditions → separate computational feasibility from
biological evidence. Visual: "two separate credit-assignment diagrams", question **"Which information must reach
each synapse for this update?"**, "step through one update for feedback alignment and a free/nudged equilibrium
pair". Practice: "compare a tiny baseline with one proposed local-learning variant; reports required signals,
assumptions and a failure condition instead of declaring biological equivalence". Misconceptions: less symmetric
feedback does not prove a rule is implemented in the brain; different proposals do not share identical
convergence assumptions. Review focus: "read original derivations, distinguish limiting results from finite-step
implementations, avoid sweeping plausibility claims". **Ownership (brief, wave five):** credit assignment without
weight transport; backprop taught in Deep Learning (link); Hebbian rules are row 29.

Nothing on the page is a claim about a patient, a device's safety or a clinical outcome. Every number is marked
**[source]**, **[choice]** or **[ours]**, never mixed in one sentence. Units: the task's quantities are
dimensionless (z-scored rates, accuracies as shares, angles in degrees); the page says so once.

## 1. The reader's question and its answer, in plain words

**Biology first.** A synapse in an early sensory area sits several connections away from the cells whose output
is judged. Axons carry signals one way. Between cortical areas, feedback travels on *other* axons ending on *other*
synapses (reciprocal connections between and within neocortical areas, as Lillicrap et al. cite them [source]).
Backpropagation tells each early synapse to change by its input times an error that was sent back through the
**transpose of the forward weights**: the feedback path must hold copies of the forward synapses' strengths
[source: Lillicrap et al. 2014, Fig. 1; Akrout et al. 2019 §2]. This is the **weight transport problem** (so named
after Grossberg 1987, as cited by Liao et al. 2016 [source, cited not read]).

**Question.** A two-layer network must learn a rule no single input reveals (20 inputs; the class is whether
exactly one of two hidden combinations of them is positive). **Can its hidden synapses learn (1) if the error comes
back through fixed random synapses that know nothing of the forward ones (feedback alignment), or (2) with no
separate error path at all, by letting the network settle twice, once free and once gently nudged towards the
answer (equilibrium propagation)? What must reach each synapse in each case, and what does each cost?**

**Answer the page is built to earn (pilot direction; finals decide every number).**
1. Credit assignment matters on this task: training only the readout on 32 fixed random hidden units is at chance
   (pilot .505–.559 with a ridge readout, `pilot4.out`), and 1024 random units reach only about .72; backprop on
   32 units reaches about .91 (pilot).
2. **Feedback alignment trains the hidden layer** almost as well as backprop (pilot .878–.906 vs .895–.914). It
   works because the *readout* weights turn to agree with the random feedback: the angle between the update FA sends
   and the one backprop would send starts near 90° and falls to about 40° (pilot 83° → 37–45°, `pilot1.out`).
   **The control that keeps everything but that cause:** freeze the readout so it cannot align, and FA's hidden
   learning collapses to chance (.494–.552) while backprop with the same frozen readout still reaches .805–.918.
3. **Equilibrium propagation trains a different network** (symmetric, recurrent, settling), using only each
   synapse's own two activities at two moments. On a frozen network its update equals the true gradient in the
   limit of a small nudge: cosine 1.0000 at a nudge of 0.01 with full settling (pilot), but the estimate is biased
   at large nudges (relative error .49 at a nudge of 1) and breaks when the free phase has not settled (a small
   nudge then divides an unsettled residue: relative error .29 at a nudge of 0.01 after 20 steps, `pilot3.out`).
   Trained, it reached .86–.87 (pilot), while the exact-gradient twin on the same network blew up without a
   guard and reached .82 at 30 epochs with one (`pilot5.out`): the finite nudge that is not the gradient trained
   at least as well here (pilot; the finals decide).
4. **The simple rival wins on accuracy.** Logistic regression on all products of input pairs — told only "pairs of
   inputs matter" — reached .93 (pilot), ahead of every network rule. A rival told the two hidden directions is a
   limit (.995), never ranked.
5. **Feasible is not shown.** Every result above is about what a rule *can* compute in a simulation. None of the
   papers read reports a measurement that a brain uses feedback alignment or equilibrium propagation; each rule
   moves the biological burden somewhere else (FA: an error signal at each hidden cell and a readout free to align;
   EP: symmetric couplings and a settling time; Kolen–Pollack: feedback synapses that learn with the same rate and
   decay) [ours, from the sources read].
6. **What the engineer does differently:** first check the readout alone and the pairwise rule; if hidden learning
   is needed and the hardware cannot read a weight matrix transposed (an on-chip learner, an analog array), a fixed
   random feedback matrix trains a shallow network here, at the cost of a readout that must stay plastic; if the
   substrate settles physically (analog circuits, as Scellier & Bengio suggest [source]), EP needs symmetric
   couplings, a small nudge with settled phases, or a symmetric (± nudge) estimate.

If the finals reverse a point, the opening, the answer, the closing table and Readiness say so; section 6 fixes
what counts.

## 2. The world: the newsroom with no way back up the stairs (all numbers invented)

A small newspaper. Twenty **wire feeds** (inputs) come in. Thirty-two **reporters** (hidden units) each write a
piece from their own mix of the feeds (forward weights W_in). The **editor** (output) builds the front page from
the reporters' pieces, using some of each (readout weights W_out). Readers' **complaints** arrive about the front
page (the output error). Each reporter must learn how to change their own mix of feeds.

- **Backprop:** the editor tells each reporter exactly how much of their piece went into each front-page story and
  passes on the complaints in those proportions. Every reporter would need the editor's own blending sheet: the
  **weight transport problem**, a copy of W_out on the way back.
- **Feedback alignment:** the complaints go down on a **fixed, randomly drawn routing slip** ("complaints about the
  sport page go to reporters 2, 5 and 7, mostly 5"), unrelated to how the editor blends. At first reporters change
  at random. But the editor keeps adjusting the blend from what the reporters write, and the reporters write what
  the slip pushes them towards, so the editor ends up blending most from the reporters the slip addresses: the blend
  comes to **agree with the slip** (W_out aligns with B_fbᵀ). Freeze the editor's blend and the agreement never
  comes (the control).
- **Equilibrium propagation:** no slips at all. Reporters and editor talk in both directions across one table,
  each listening to the other as much as they are listened to (**symmetric couplings**). First the room settles on a
  page by itself (**free phase**). Then the editor leans the page slightly towards what readers wanted (**the
  nudge**), the lean spreads back through the same conversations, the room settles again, and each reporter compares
  what they were writing with what they write now (**the two-phase local update**). A big lean drags the room to a
  different page (bias); a room that had not finished settling before the lean gives meaningless differences.
- **The clerk with a pair list:** a clerk who simply tabulates, for every pair of feeds, how often they ran
  together on the stories readers liked (the pairwise rule) beats the newsroom's learning.

Where the world stops: real reporters can read each other's notes; synapses cannot. The task's rule (front page
when exactly one of two hidden qualities is present) is a coded rule, not a claim about readers. Checked against
every world in neuro-terms.md (through row 30's vault and row 25's rocking chair) and the repository: "newsroom"
appears once, as part of a URL in speech-emotion.jsx; no newspaper, editor or reporter world. Not row 29's choir
(no singing, no ear), not N3's buzzers, not N15's telephone lines (no lines, no switchboard).

## 3. Story, section by section, with bridges and the need for each idea

Opening (no heading): the early synapse and its far-away error; the question; marks ([source], [choice],
[ours]); "in brief" with the simple rival named unsoftened (the pairwise rule wins on accuracy; the readout alone
is at chance; feasibility is not evidence); the newsroom drawing D1 and its walk-through.

**1. A hidden synapse and an error far away.** *Need:* the credit assignment problem stated concretely. Biology:
D2 two cortical areas, forward axons and separate feedback axons on different synapses, schematic and marked so.
The network of the page: x (20) → y_hid (32, tanh) → y_out (2, linear), squared error against a one-hot target,
δ_out = y_out − y* (D3). Locality reminded from Hebbian Learning ("what a synapse can see", one sentence + link):
the synapse W_in,ij sees x_j, its own cell's activity and whatever signal arrives *at its cell*. *Bridge:* what
signal would make the hidden synapse change usefully?

**2. What backprop asks the synapse to know.** Backprop's hidden update (derivation 5.1, a reminder with a link
to Backpropagation & Automatic Differentiation, not re-taught): δ_hid = (W_outᵀ δ_out) ⊙ tanh′, ΔW_in = −η_syn
δ_hid xᵀ. Lab A, step 1: the numbers that reach W_in,ij include every entry of W_out's column for its cell
(highlighted as "copied from the forward path"). Weight transport named (Lillicrap's Fig. 1a wording, Akrout's
"no known pathway"), with the two other implausibilities named once and set aside (separate phases, signed errors)
[source: Nøkland 2016 §1; Liao et al. 2016 §1]. *Bridge:* what if the feedback weights are anything else?

**3. The task, and why the hidden layer must learn.** The world in numbers: two hidden directions (unit vectors)
u₁, u₂ in 20 dimensions; class 1 when exactly one of u₁·x, u₂·x is positive (D4: the plane of u₁·x, u₂·x with the
four quadrants coloured, the other 18 directions drawn as noise). Derivation 5.2: a linear readout on x scores
chance exactly in expectation (the class is unchanged by x → −x while a linear score flips). Random fixed hidden
units with a trained readout: at 32 units chance, at 1024 about .72 (pilot). *Bridge:* so the hidden synapses
must find u₁ and u₂; backprop does (pilot ~.91). Can they do it without W_outᵀ?

**4. Feedback alignment: send the error back through random synapses.** δ_hid = (B_fb δ_out) ⊙ tanh′ with B_fb
fixed, drawn once [source: Lillicrap eq. 2]. Lab A, step 2: what reaches W_in,ij now (B_fb's row, never W_out).
The condition (Lillicrap eq. 1): the FA update helps when δ_outᵀ W_out B_fb δ_out > 0, i.e. it lies within 90° of
backprop's. Why it becomes true: derivation 5.3 (the one-cell chain, the conserved quantity 2 B_fb W_out −
W_in² = const, so W_out takes B_fb's sign when started near zero), D7 the flow field drawn from that formula.
Lab B (recorded from the finals): the angle between FA's and backprop's hidden update along training, the angle
between W_out and B_fbᵀ, test accuracy. **The control:** frozen readout (D8 shows the two arms side by side).
Variants in one paragraph each, scored in section 7: sign symmetry (B_fb = signs of W_outᵀ, magnitudes fixed
[source: Liao et al.]; it needs the signs transported), Kolen–Pollack (feedback synapses learn by the same local
rule as their forward partners plus the same decay, so W_out − B_fbᵀ shrinks by (1 − λ) each step [source: Akrout
et al. §5]). Direct feedback alignment named (each hidden layer gets the output error through its own random
matrix [source: Nøkland]); with one hidden layer it is not a different arm here (the practice asks why). *Bridge:*
FA still needs a second signal (an error) delivered to each hidden cell, separate from its activity. Could the
same activity carry both?

**5. A network that settles: energy and equilibrium.** *Need:* EP works on a network whose answer is the state it
settles into. D9 the layered network with symmetric two-way couplings (x clamped → y_hid ↔ y_out). The energy
E_net (Scellier & Bengio eq. 1, in our symbols), the gradient flow of the state, the clipped hard-sigmoid units
(their eq. 43), the settling step ε_settle and a stopping rule; Lab D (live) shows the state settling. Link to
Energy-Based Models for "energy as a score" and Modern Hopfield Networks; say the difference: here the energy is
minimised over the *state* deterministically for one input, not sampled. *Bridge:* the settled state is the
prediction; how does it learn?

**6. Equilibrium propagation: free, then nudged.** The total energy E_net + β_nudge L; the nudged phase pulls only
the outputs towards the target; the perturbation spreads back through the same couplings (Lab D, nudge on; D10 the
two phases on a time line). The update ΔW = (η_syn/β_nudge)(ρρ at the nudged state − ρρ at the free state), local
in space (pre and post of the same synapse) but needing a memory across the two phases. Derivation 5.4: why it is
the gradient of L at the free state as β_nudge → 0 (two-line proof with its conditions). Lab A, step 3: what
reaches the synapse. Contrastive Hebbian learning as the fully clamped extreme [source: Scellier & Bengio §4.1];
the symmetric-weight assumption stated as Scellier & Bengio state it ("a troubling issue") [source]. *Bridge:* the
theorem is a limit; what does a finite nudge and a finite settle give?

**7. Limit and finite step.** Derivation 5.5 (one-sided bias O(β_nudge), symmetric ± nudge O(β_nudge²) [source:
Laborieux et al. 2021]); derivation 5.6 (the exact gradient by implicit differentiation for this piecewise-linear
network, which the page uses as the reference and checks by finite differences). Lab C (recorded): nudge size,
free-phase steps and one-sided/symmetric against cosine and relative error to the exact gradient. Findings stated
with their condition (pilot: symmetric helps only at small nudges here; clipped units change at large nudges).
*Bridge:* now train them all and compare.

**8. The experiment.** Arms and what each is told and sees (D12), worlds, the table over ten worlds with
intervals, the per-world plot. Two families compared within themselves (FA and variants vs backprop on the
feed-forward network; EP vs the exact gradient on the settling network) and the cross-family numbers printed with
the warning that the networks differ. Named rivals unsoftened.

**9. Is the simulation right?** Hand gradients against finite differences (both networks); EP's exact-gradient
reference against finite differences; settling step halved (ε_settle 0.25 with twice the steps); three times the
training on three worlds; the guard's skip counts.

**10. What the hidden units learned.** Share of each hidden unit's incoming weight lying in the plane of u₁, u₂
(BP, FA, EP, random) — D13 heat strip; the untrained network printed as control.

**11. Costs.** Operations per training example under a stated counting rule (multiply-adds: forward, feedback,
update; EP: settle steps × couplings), memory needed at each synapse (D14: per rule, what is stored where and for
how long: B_fb matrix, a phase memory, nothing), settling time. Published scale results with conditions only:
Lillicrap MNIST 784–1000–10 (BP 2.4%, FA 2.1%, shallow 7.2% test error) [source]; Akrout ImageNet ResNet-18
(FA 97.4%, sign symmetry 39.2%, KP 29.2%, BP 30.1% top-1 error, their setup) [source]; Bartunov et al.: FA and TP
variants "significantly worse than BP" on CIFAR and ImageNet, especially locally connected (prose, abstract)
[source]; Scellier & Bengio: 2–3% MNIST test error, free phase 20/100/500 iterations for 1/2/3 hidden layers
[source]; Laborieux et al.: CIFAR-10 11.7% with symmetric nudging vs 86% one-sided [source]. Neuromorphic
on-chip learning left to Neuromorphic Computing (link, planned).

**12. Feasible is not shown: what each rule assumes about a brain.** Table: rule × what reaches the synapse ×
what must exist biologically × what the sources read say about it × what would test it (an experiment named in
words, e.g. "does blocking feedback onto apical dendrites stop learning in the lower area?") — the sources read
propose models (Guerguiev et al.: segregated dendritic compartments receiving feedback [source, abstract]);
none reports a measurement of FA or EP in a brain [ours: statement about the sources read]. Misconceptions from
the catalogue, both.

**13. What the engineer does differently** (ways to answer: linear, readout only, random features, pairwise rule,
BP, FA, SS, KP, EP, exact-gradient EP; what each needs; where enough; where it misleads). **14. Where the
description stops** (one task, one hidden layer, rates not spikes — link Spiking Neural Networks for training
spikes; tiny networks; no depth study of our own; no hardware). **15. The answer.** Run it yourself; what the plan
said and what was run; practice; further learning; references; readiness.

## 4. Overlaps

| Idea | Taught there | Reminded here | New here |
|---|---|---|---|
| chain rule, transpose in the backward pass, gradient check | Backpropagation & Automatic Differentiation | one equation + link | the transpose as a biological demand (weight transport) |
| locality, the dashed box, three-factor rules | Hebbian Learning & Synaptic Plasticity (row 29) | one sentence + link | which non-local signal each proposal needs at the cell |
| STDP | row 29 | named; Scellier's STDP reading quoted as their proposal | — |
| local rules vs supervised objective, surrogate gradients | Spiking Neural Networks (row 30) | link; one sentence | credit assignment for rate networks |
| energy as a score, sampling-based training | Energy-Based Models | link | deterministic settling to a state minimum; β-nudged phase |
| Hopfield energy | Modern Hopfield Networks | link | continuous layered Hopfield net with clipped units |
| recurrent networks, BPTT | RNNs, LSTMs & GRUs | named (EP ↔ recurrent backprop, Laborieux) | — |
| logistic regression, ridge | Linear & Logistic Regression | rivals, named | pairwise-product features as the hand rule |
| prediction-error networks ≈ backprop | Predictive Coding & Free Energy Principle (planned) | forward link only | — |
| on-chip learning, energy per update | Neuromorphic Computing (planned) | forward link only | operation counts only |
| apical dendrites, cortical layers | Neurons, Synapses & Neural Signaling; Functional Neuroanatomy | link | dendritic error models as proposals |

## 5. Derivations, with conditions

**5.1 Backprop's hidden update (reminder).** y_hid = tanh(W_in x + b_hid), y_out = W_out y_hid + b_out,
L = ½‖y_out − y*‖², δ_out = y_out − y*. ∂L/∂W_out = δ_out y_hidᵀ; ∂L/∂y_hid = W_outᵀ δ_out; δ_hid = (W_outᵀ
δ_out) ⊙ (1 − y_hid²); ∂L/∂W_in = δ_hid xᵀ. The only non-local factor at W_in,ij is (W_outᵀ δ_out)_i, which needs
W_out's column i.

**5.2 A linear readout is at chance.** The class c(x) = [u₁·x > 0] XOR [u₂·x > 0] satisfies c(−x) = c(x); x is
standard normal, so x and −x are equally likely. For any linear score a·x + b, the mean of a·x is 0 within each
class (pair x with −x inside the class), so both classes have the same mean score and, by the same pairing, the
same distribution of a·x: a score symmetric in distribution about b in both classes predicts no better than the
class share. Condition: no other feature added; measured value printed (pilot .4975). The same pairing shows why
tanh features **with zero biases** carry nothing (odd functions of x): the random-feature rival gets random biases
(pilot 1 found .49 with zero biases; the design uses biases, `pilot2.out`) — said on the page as a trap.

**5.3 Why FA aligns (one-cell chain; Lillicrap Fig. 3 in our form).** y_out = W_out W_in x (scalars, linear),
error e = y* − y_out (Lillicrap's sign). FA: dW_in/dt = η B_fb ⟨e x⟩, dW_out/dt = η W_in ⟨e x⟩. Then
d(B_fb W_out)/dt = η B_fb W_in ⟨e x⟩ = d(W_in²/2)/dt, so **2 B_fb W_out − W_in² is constant**. Started at
W_in = W_out = 0, B_fb W_out = W_in²/2 ≥ 0: W_out takes the sign of B_fb, and the update then helps (eq. 1).
Conditions: expected (not stochastic) updates, continuous time, linear units, start near zero (Lillicrap note a
small region of starts going to the "bad" solutions). The matrix form BW + WᵀBᵀ = W₀W₀ᵀ + C is quoted from
Lillicrap [source], not derived. With W_out frozen, W_out's sign never follows B_fb: the control.

**5.4 EP's theorem in two lines.** F(θ, β, s) = E_net(θ, s) + β L(s); s^β the state with ∂F/∂s = 0, assumed a
strict local minimum so s^β is differentiable in (θ, β) (implicit function theorem). Let G(θ, β) = F(θ, β, s^β).
Because ∂F/∂s = 0 at s^β: ∂G/∂β = L(s^β) and ∂G/∂θ = ∂F/∂θ(θ, β, s^β). Mixed partials agree, so
∂L(s^β)/∂θ = ∂/∂β [∂F/∂θ(θ, β, s^β)]; at β = 0 the left side is the gradient of the loss at the free state, the
right side the limit of a difference quotient [source: Scellier & Bengio Theorem 1, eq. 22; proof ours, shorter].
For this energy ∂F/∂W_ij = −ρ(s_i)ρ(s_j), giving the contrastive local rule. Conditions on the page: exact fixed
points, symmetric couplings, the same free minimum reached in both phases, β → 0, one learning rate (Scellier &
Bengio needed per-layer rates in practice and attribute it to inexact fixed points [source]).

**5.5 Bias of a finite nudge.** f(β) = ∂F/∂θ at s^β, twice differentiable: (f(β) − f(0))/β = f′(0) + β f″(0)/2 +
O(β²) (bias first order); (f(β) − f(−β))/(2β) = f′(0) + O(β²) [source: Laborieux et al. §3, appendix]. Condition
the page adds from our pilot: with clipped units f is only piecewise smooth; a nudge large enough to move units
onto or off the clip changes f's piece, and then neither expansion holds (pilot: symmetric cos .43 at nudge 1).

**5.6 The exact gradient on the settling network.** At the free state, units strictly inside (0, 1) form the set A;
on A the state solves (I − M_AA) s_A = drive, with M the symmetric coupling matrix. The adjoint λ_A solves
(I − M_AA) λ_A = ∂L/∂s_A; then ∂L/∂W_in,ij = λ_i x_j, ∂L/∂W_out,kl = λ_k ρ(y_hid,l) + λ_l ρ(y_out,k), biases λ.
Pilot agreement with finite differences 10 digits (`pilot3.out`). Condition: I − M_AA positive definite (stable
minimum); training with this gradient exploded without a guard (`pilot5.out`), so the arm skips an example whose
smallest eigenvalue is below 0.01 and counts it (pilot 104 of 60,000). Units on a clip get no gradient here, while a
finite nudge can pull them off the clip: the finite rule and its limit differ for that reason (stated as seen in
pilot, tested in section 7 by the β list).

## 6. Experiment plan, fixed before the finals

**World.** `make_world` (scratch `lib.py`, to become `public/learn-code/credit/world.py`): d = 20, two orthonormal
directions drawn per world, x standard normal, class by XOR of signs, no label noise [choice]; train 2000, test 2000
[choice]. Class share printed per world.

**Seeds.** Row 31 → final worlds 3101–3110 (direction seed w, train w + 1, test w + 2; network seed = run index,
the same for every network arm). Settings worlds 3191 (full grids) and 3192 (best 4 of each arm again); settings
are chosen on a validation split (500 of the 2000 training examples, seed w + 3) of the settings worlds and frozen.
Pilot worlds 3121, 3191, 3192 were seen; no final world was. Ties: the first in list order.

**Arms** (all see the same 2000 training examples; none told the directions except the limit):
1. *linear readout*: logistic regression on x, C ∈ {10⁻², 1, 10²}.
2. *random features, 32* and *random features, 1024*: tanh(W x + b) fixed (W ~ N(0, 1/d), b ~ N(0, s_b²)),
   ridge readout, s_b ∈ {0.5, 1, 2}, λ ∈ {10⁻², 1, 10², 10⁴}.
3. *pairwise rule* (hand-made rival, told "pairs matter"): logistic regression on x and all x_i x_j (230 features),
   C ∈ {1, 10, 10², 10³, 10⁴}.
4. *backprop* (BP), 5. *feedback alignment* (FA), 6. *sign symmetry* (SS), 7. *Kolen–Pollack* (KP): the same
   20–32–2 tanh network, squared error, batch 32, 200 epochs [frozen for 4–7], b_hid start ~ N(0, 0.5²),
   B_fb ~ N(0, 1/2) drawn per run, lr ∈ {.01, .02, .05, .1, .2}; KP decay λ ∈ {10⁻⁴, 10⁻³, 10⁻²} applied to
   W_out and B_fb alike; SS magnitude = mean |B_fb|.
8. *FA, readout frozen* and 9. *BP, readout frozen*: controls, settings of 5 and 4.
10. *EP, one-sided*, 11. *EP, symmetric*: layered Hopfield 20–32–2, clipped units, ε_settle 0.5, free 40 steps,
   nudge 10 steps (Scellier's heuristic of not settling the nudged phase fully, with our counts) [choice], 100
   epochs, batch 32; grid β_nudge ∈ {0.05, 0.2, 0.5, 1.0} × (η_in, η_out) ∈ {(.1, .05), (.3, .1), (1, .3)}.
12. *exact gradient on the same network*: 5.6 with the guard, same epochs and starts, the same lr list.
13. *limit*: logistic regression on (u₁·x, u₂·x, their product); a limit, never ranked.
Common start: networks of one run share their initial weights where shapes agree (4–9; 10–12). **Edge rule:** if
any arm's chosen value sits at a list end, widen that list for every arm with that kind of dial and rerun the grid
before the finals; checked first for the pairwise rule and random features (the rivals the answer says win or
lose), then FA and EP.

**Lines** (accuracy on 2000 test examples per world; mean over 10 worlds, 95% t interval; paired differences by
world; "settled" only if the interval excludes 0):
- L1 linear readout: mean interval within .5 ± .02.
- L2 FA − random features (1024) ≥ .10, settled. Pilot ≈ +.19.
- L3 BP − FA: interval's upper end < .03 ("FA within .03 of backprop"). Pilot +.01 to +.02.
- L4 mechanism: FA with frozen readout ≤ .56 in every world, and BP with frozen readout − FA with frozen readout
  ≥ .25, settled. Pilot .494–.552 vs .805–.918.
- L5 alignment: in every world the angle between FA's and BP's hidden update averaged over the last epoch is below
  60°, and over the first 10 minibatches above 70°. Pilot 83° → 37–45°.
- L6 pairwise rule − BP > 0, settled. Pilot +.02. (If it fails: "the pairwise rule matched / trailed backprop".)
- L7 EP (the variant chosen on the settings worlds) ≥ .80 mean, and EP − random features (1024) ≥ .08, settled.
- L8 EP − exact gradient on the same network: printed with its interval; no direction predicted (pilot suggests
  EP ahead, which would be stated as "the finite nudge trained better than its limit here").
- L9 estimator: on a snapshot of each final world's EP network after 20 epochs, symmetric EP at β 0.01 with 2000
  settle steps has cosine ≥ .999 with the exact gradient, and one-sided relative error at β 0.5 is ≥ 5× that at
  β 0.01, in every world. Pilot .34 vs .013 (26×).
- L10 settling step: EP (chosen variant) retrained with ε_settle 0.25 and twice the steps on worlds 3101–3103
  changes accuracy by < .02 in each.
- L11 three times the training on 3101–3103: the signs of BP − FA, pairwise − BP and EP − exact unchanged per world.
- Printed without a line: SS and KP; the limit; guard skip counts; angle between W_out and B_fbᵀ; hidden units'
  share of weight in the u-plane (all arms and the untrained network); operation counts; Lab C's grid (β list
  {1, .5, .2, .1, .05, .01} × free steps {20, 40, 2000} × nudge steps {10, 2000} × one-sided/symmetric); every
  arm's score along its list (edge check).

**Otherwise.** L3 fails → "FA trailed backprop by x"; L4 fails → the alignment explanation is weakened and the
page says which half failed; L6 fails → opening and answer change; L7 fails → EP's accuracy is printed as
measured with "below the planned .80". No seed or setting changes after a final result.

**What could come out otherwise:** at 3× training FA might close fully or fall behind as BP overfits less; EP's
best β may sit at the list end (widen); the exact-gradient arm may skip many examples late in training (count).

**Budget.** Pilots so far ≈ 9 processor minutes (sum of the programs' process times). Timings measured: FF arm
≈ 1.3 s per 200-epoch run, EP ≈ 22 s per 100 epochs, exact gradient ≈ 0.48 s per epoch. Projection: settings
≈ 16 min, finals ≈ 18 min, checks (L9–L11) ≈ 20 min: **≈ 54 processor minutes. Proposed limit 60, ask at 48.**
Cut written now, applied if the first timed final world projects past 48: (a) EP grid lr pairs {(.1,.05),(.3,.1)}
only; (b) L11 on two worlds for the EP and exact arms; (c) L10 on two worlds. NumPy only, small.sh (< 200 MB),
one world per call (< 10 min per call).

## 7. Pilot numbers (all [ours], development values; pilot worlds 3121, 3191, 3192; one run each)

| arm | pilot test accuracy | file |
|---|---|---|
| linear readout | .4975 | pilot1.out |
| random features 32, zero biases (trap) | .491–.496 | pilot1.out |
| random features 32 / 1024, ridge | .505–.559 / .677–.727 | pilot4.out |
| pairwise rule, C 1–100 | .919–.934 | pilot4.out |
| limit (told u₁, u₂) | .995 | pilot1.out |
| BP, lr .02–.1 | .895–.914 | pilot4.out |
| FA | .878–.906 | pilot4.out |
| sign symmetry | .854–.882 | pilot4.out |
| Kolen–Pollack (decay 10⁻³) | .890–.910 | pilot4.out |
| FA / BP with frozen readout | .494–.509 / .899–.918 (pilot 1: .552 / .805) | pilot4.out, pilot1.out |
| FA update angle to BP, first → late | 83° → 37–45° | pilot1.out |
| EP one-sided β .5 / β .2 / symmetric β .5 | .861–.869 / .784–.797 / .854 | pilot4.out |
| exact gradient, no guard / guard (30 epochs) | .509 (diverged) / .824 | pilot5.out |
| EP estimate vs exact (free 2000, nudge 2000): one-sided β 1 / .1 / .01 | cos .949 / .994 / 1.000; rel. err .49 / .12 / .013 | pilot3.out |
| same, symmetric β 1 / .1 / .01 | cos .43 / .994 / 1.000; rel. err .91 / .11 / .0022 | pilot3.out |
| one-sided β .01, free only 20 steps | cos .968, rel. err .29 | pilot3.out |
| exact gradient vs finite differences | agree to ~10 digits | pilot3.out |
EP's train accuracy reached .98–1.00 against test .85–.87 (overfitting at 2000 examples): the page says so; a
validation-chosen epoch count is not used (frozen 100) and the 3× check reports it.

## 8. Drawings (the thing itself first, labelled, before its plots)

Module style: charcoal and amber, no green. Encoding held across the page: **forward path amber**, **feedback /
error path steel blue**, **random fixed feedback dashed steel blue**, **the EP nudge lavender**, class 1 amber /
class 0 grey.
- **D1 the newsroom**: wire feeds → reporters → editor → front page; complaints; three panels: the editor's
  blending sheet copied downstairs (BP), a fixed routing slip (FA), one table of two-way talk with a lean (EP).
- **D2 two cortical areas** (schematic, marked "schematic, not to scale"): pyramidal cells in a lower and a higher
  area; forward axons up, separate feedback axons down onto apical dendrites; the forward synapse's strength in a box
  the feedback cell cannot read. Labels only, no numbers.
- **D3 the network**: 20 inputs → 32 hidden (tanh) → 2 outputs, target, δ_out; one synapse W_in,ij circled with
  its dashed "what it can see" box (row 29's convention).
- **D4 the task**: the (u₁·x, u₂·x) plane with quadrant colours; a strip of the other 18 directions as noise; a
  linear boundary drawn failing (half of each class on each side).
- **D5 backprop's backward pass**: D3 with δ_out going back through W_outᵀ; the copied weights drawn as a copy
  arrow from the forward synapses to the feedback synapses ("weight transport").
- **D6 feedback alignment's backward pass**: same layout, B_fb dashed, no copy arrow; Lab A sits under D5–D6.
- **D7 the alignment flow field** (computed from 5.3): (W_in, W_out) plane, arrows of the expected FA update with
  B_fb = 1, the solution hyperbolas, the conserved-quantity parabolas, the path from the origin.
- **D8 the control**: two small networks, readout plastic vs readout frozen (lock icon), and their accuracy dots.
- **D9 the settling network**: x clamped, y_hid ↔ y_out with one symmetric coupling drawn as a two-headed arrow
  (W_ij = W_ji), the energy written beside it; clipped unit curve inset.
- **D10 the two phases on a time line**: free phase (energy falling to the free state), nudge switched on (lavender
  force on the outputs), the change travelling back to y_hid, the nudged state; the update as the difference of two
  products, stored across the switch.
- **D11 EP's update at one synapse**: pre and post activity at the free state and the nudged state, the product
  difference, ÷ β_nudge.
- **D12 the experiment layout**: settings worlds → frozen settings → ten final worlds; thirteen arms in rows with
  what each sees / is told / which network it trains.
- **D13 what hidden units learned**: per hidden unit, the share of its weight in the u-plane (strip per arm).
- **D14 what each synapse stores** (per rule: W_in,ij plus the signal arriving at its cell; B_fb matrix; phase
  memory; nothing extra), with the counting rule for operations.
- **D15 the training loops** side by side (minibatch → forward → error → feedback through W_outᵀ / B_fb → update;
  minibatch → free settle → nudged settle → contrastive update), with array shapes, before the code.
Plots after their drawings: accuracy per world for every arm (dots, same scale); alignment curves; estimator error
against β (log axes); operation bars.

## 9. Labs (play at once, controls directly under the drawing they change)

- **Lab A, what reaches the synapse (the catalogue's lab)**: a 3–3–2 network with fixed example numbers. Control:
  rule (BP / FA / EP) and a step control (forward → error → signal at the hidden cell → update; for EP free →
  nudged → update). The chosen synapse's box lists every number it uses at the current step, coloured by where it
  came from (its own pre/post activity, the copied forward weight, the random feedback, the stored free-phase
  product). Live exact arithmetic; readouts "this update needed 2 copied weights" etc.
- **Lab B, alignment over training** (recorded from final world 3101): epoch slider; toggle readout plastic /
  frozen; shows the FA–BP angle, the W_out–B_fbᵀ angle and test accuracy. Labelled "recorded from the final run".
- **Lab C, nudge and settle** (recorded, the L9 grid): β_nudge from the list, free steps from the list,
  one-sided / symmetric; cosine and relative error to the exact gradient, the point marked on the curve.
- **Lab D, settling and nudging** (live): a 4–5–2 settling network with fixed weights, one input; play the free
  phase, switch the nudge on (β_nudge slider 0–1); unit traces over time, the output arrows towards the target,
  the hidden units' small shift. Ends swept in stage 2.
Leak check for practice in all four labs' reachable states (stage 2).

## 10. Practice (answers not in the body; checked against page, outputs and lab states in stage 2)

1. *One FA update by hand.* A 2–2–1 linear network with given W_in, W_out, B_fb and one example: compute
   backprop's and FA's hidden update and the angle between them; say whether eq. 1 holds. (Body uses a 3–3–2
   network with other numbers.)
2. *Direct and indirect.* Write direct feedback alignment's update for the first layer of a two-hidden-layer
   network, and show that with one hidden layer it is the same rule as FA. (Body names DFA only.)
3. *EP by hand on a chain.* One input, one hidden, one output, linear units, symmetric weights: solve the free and
   nudged states in closed form, form the one-sided EP estimate for the hidden weight and its error against the
   exact gradient as a function of β_nudge; then the symmetric one.
4. *Wrong signs.* Sign symmetry where a share p of the feedback signs is flipped at random: predict, then run the
   page's program at p = 0.25 and 0.5 (stage 2 runs it once; solution reports the run).
5. *A plausibility claim.* A paper says "our rule is biologically plausible because it uses no symmetric weights".
   List what it still needs at the synapse and what measurement would support it; open answer with criteria.
6. *Your own comparison* (catalogue practice): a tiny baseline against one local variant on a task of your choice;
   report the signals each needs, the assumptions and a failure condition. Example solution run once.

## 11. Symbols and words (neuro-terms.md read through round 32 and row 29's closure; proposed there as row 31)

Taken over: **W_in, W_out** (row 30's layer matrices), **η_syn** (row 29's plasticity rate), x (input, row 29),
**δ_out** (row 30's output error), "local" and "the dashed box" (row 29), dt not used. Gave way: β is N6's ratio, so
the nudge strength is **β_nudge**; E is the reversal-potential family, so the energy is **E_net**; C is the
capacitance family, so the cost is the loss **L**; J is Fisher information, so the objective is "L at the free
state"; ρ is N5's share, so unit curves are written by name (tanh, clip₀¹); h is row 10's gate, so activities are
**y_hid, y_out** (y is row 29's output), target **y***; s is N2's, so the settling state is written (y_hid, y_out);
f is frequency, φ is phase. New:

| symbol / word | meaning |
|---|---|
| **B_fb** | feedback matrix carrying δ_out to the hidden cells (fixed random in FA; learned in KP; signs of W_outᵀ in SS) |
| **δ_hid** | the signal arriving at a hidden cell, (W_outᵀ δ_out) ⊙ tanh′ in BP, (B_fb δ_out) ⊙ tanh′ in FA |
| **weight transport** | needing the forward weights' values on the feedback path |
| **the alignment angle** | angle between FA's δ_hid and BP's on the same minibatch (degrees) |
| **E_net**, **β_nudge**, **ε_settle** | Hopfield energy of the settling network; nudge strength; settling step |
| **free state / nudged state** | the settled (y_hid, y_out) with β_nudge = 0 / > 0 |
| **one-sided / symmetric EP** | estimate from (nudged − free)/β_nudge / from (+β − (−β))/(2 β_nudge) |
| **the exact gradient (on the same network)** | ∂L/∂θ at the free state by implicit differentiation, guarded |
| **the readout alone** / **random features** | rivals: trained readout on fixed random hidden units (32 / 1024) |
| **the pairwise rule** | rival: logistic regression on x and all products x_i x_j |
| **the limit** | told u₁, u₂; never ranked |
| **u₁, u₂** | the task's two hidden directions (unit vectors); bare u is N5's, always subscripted |
| **λ_KP** | Kolen–Pollack decay (λ is N3's; subscripted) |

## 12. Prerequisites and links

Prerequisites (exact catalogue titles, as listed): Spiking Neural Networks (SNNs); Backpropagation & Automatic
Differentiation; Hebbian Learning & Synaptic Plasticity; Energy-Based Models (EBMs). **Catalogue edits to consider
(coordinator):** add Linear & Logistic Regression (the rivals); consider making Spiking Neural Networks a link
rather than a prerequisite (the page uses rate units; nothing from it is required) — recommendation, not applied.
Links in: Spiking Neural Networks and Hebbian Learning already link here. Links out: Predictive Coding & Free Energy
Principle (planned); Neuromorphic Computing (planned); Modern Hopfield Networks; RNNs, LSTMs & GRUs; Neurons,
Synapses & Neural Signaling; Functional Neuroanatomy; Perceptrons, Neurons & Activation Functions. No position
wording.

## 13. Claim ledger (how each source was read, 27 Dec 2026)

| claim | source | how read |
|---|---|---|
| weight transport defined via Wᵀ; FA rule Δh = Be; condition eᵀWBe > 0 within 90°; W aligns because B fixed; MNIST 784–1000–10: BP 2.4%, FA 2.1% (n = 20), shallow 7.2% (figure label); 50% sparse W and B still 2.4%; 4-layer FA better than 3-layer (p values); conserved relation BW + WᵀBᵀ = W₀W₀ᵀ + C; pseudoinverse tendency when starting small; B uniform [−0.5, 0.5] in the linear task; reciprocal connections in neocortex as compatible | Lillicrap, Cownden, Tweed & Akerman, arXiv 1411.0247 v1 (2014) — the preprint, not the 2016 journal version | full PDF served by arxiv.org, text extracted (pymupdf), pp. 1–13 read; the 2.4/2.1/7.2 figure labels to be checked on the page image in stage 2 |
| EP: energy eq. 1, total energy F = E + βC, gradient dynamics, Theorem 1 (β → 0), CHL as β → ∞, symmetric weights "troubling issue", hard sigmoid and clipped update eq. 43, ε 0.5, free 20/100/500 and nudged 4/6/8 iterations, β 1.0, random sign of β helps regularise, per-layer learning rates needed, 2–3% MNIST test error, analog hardware suggestion, STDP reading | Scellier & Bengio, arXiv 1602.05179 v5 (2017) | full PDF, pp. 1–14 read; Table 2 numbers to be checked on the page image |
| DFA: error through fixed random matrices directly to each hidden layer; three implausibilities of BP; 1.45% PI-MNIST with dropout | Nøkland, arXiv 1609.01596 v5 (NIPS 2016) | PDF pp. 1–2 read (abstract, introduction, method start) |
| "weight transport problem" attributed to Grossberg 1987; magnitudes of feedback weights do not matter, signs do; BN / Batch Manhattan needed | Liao, Leibo & Poggio, arXiv 1510.05067 (AAAI 2016) | PDF p. 1 read |
| weight transport, no known pathway; KP rule and convergence (1 − λ)ᵗ; weight mirror; ImageNet ResNet-18 top-1: WM 30.2, KP 29.2, FA 97.4, SS 39.2, BP 30.1 %; ResNet-50 WM 23.4, KP 23.9, FA 98.9, SS 33.8, BP 22.9 % (their setup, standard errors in brackets) | Akrout, Wilson, Humphreys, Lillicrap & Tweed, arXiv 1904.05391 v5 (NeurIPS 2019) | PDF pp. 1–6 read; numbers are in prose (p. 6), not a table |
| FA and TP variants significantly worse than BP on CIFAR and ImageNet, especially locally connected; many perform well on MNIST | Bartunov et al., arXiv 1807.04587 (NeurIPS 2018) | PDF abstract and p. 1 read; table values not quoted |
| finite one-sided nudge gives first-order bias; symmetric nudge reduces it; CIFAR-10 11.7% vs 86% same-sign; asymmetric forward/backward variant 13.2% | Laborieux, Ernoult, Scellier, Bengio, Grollier & Querlioz, arXiv 2006.03824 | PDF abstract and appendix Taylor expansion read |
| segregated dendritic compartments receiving feedback as a model of deep learning in cortex | Guerguiev, Lillicrap & Richards, arXiv 1610.00161 v3 (2017) | arXiv abstract page only |

**Source log (not on the page).** nature.com (Lillicrap et al. 2016 journal article): HTTP 503, unavailable — may
appear only in Further learning as "not read by us"; the arXiv preprint (a different document) was read instead and
the page cites the preprint. One review article returned HTTP 403: refused, not read, named nowhere else. eLife's
page for Guerguiev et al. did not load (no refusal message): the arXiv abstract was read instead. The catalogue's
feedback-alignment link points at PMC; it was not requested (PMC bot checks are recorded elsewhere in this batch).
Grossberg 1987, Crick 1989, Kolen & Pollack 1994 and Xie & Seung 2003 are cited only "as cited by" the papers read.

To read in stage 2 before quoting: Lillicrap's figure labels and Scellier's Table 2 on the page images;
Scellier's code repository (named in the paper) for the exact energy with clamped inputs; optionally Ernoult et
al. 2019 (EP and BPTT) for one sentence.

## 14. Open questions for the design review

1. EP and the feed-forward rules train different networks; the page compares each within its family and prints
   the cross-family numbers with a warning. Is that enough, or should backprop also train the settling network
   (the exact-gradient arm is exactly that: recurrent backprop at the fixed point)?
2. The exact-gradient arm needs an eigenvalue guard to train at all; acceptable as the "limit" arm, with the skip
   counts printed?
3. Budget: 60 processor minutes, ask at 48 — acceptable?
4. Kolen–Pollack and sign symmetry are included as cheap rows; DFA is only named (identical with one hidden layer).
   Should a two-hidden-layer study be added (≈ +10 minutes) so DFA ≠ FA can be shown?
5. Catalogue: add Linear & Logistic Regression; Spiking Neural Networks as a link instead of a prerequisite?
6. World: the newsroom — acceptable, or too close to any wave-five world proposed in parallel (none on disk when
   written)?

DESIGN READY (stage 1)

## Response to design review (round 33, 27 Dec 2026; written before the finals, completed after them)

1. **5.2 restated.** The page now says: logistic regression on x scores the class share exactly in expectation,
   because its convex loss is unchanged by x → −x within a class, so it chooses weight 0; a boundary chosen for
   accuracy does better: one threshold along u₁ + u₂ reached the value printed by `checks.py basic`
   (`best_single_threshold` in `creditlib.py`, 2 × 10⁶ draws) [ours]. Answer point 3's wording and D4 changed: D4
   draws the logistic outcome (weight 0, one class everywhere) and the accuracy-chosen threshold beside it as the
   exception; no drawing claims every linear boundary fails.
2. **Exact-gradient arm.** (a) Its learning-rate list was widened downwards before the finals to (0.01, 0.005),
   (0.03, 0.015), (0.1, 0.05), (0.3, 0.1), (1.0, 0.3); chosen on the settings worlds: (0.1, 0.05), inside the list.
   (b) It is called "the guarded exact-gradient arm (backprop on the settling network: recurrent backprop at the free
   state)" everywhere; never "the limit". (c) No cause is named for an EP–exact difference. A side run (exact
   gradient never skipped, its norm clipped to 1 [choice], worlds 3101–3103) is printed to show whether the guard's
   skips alone account for the gap; the page marks every other candidate (units pulled off the clip, step
   instability) "not tested". (d) Skip counts are saved per epoch and printed; a world in which more than 5 % of
   examples are skipped in some epoch is called a weak reference on the page.
3. **Symbols.** Derivations on the page use the weights and biases (no θ), the state (y_hid, y_out) (no s),
   E_tot = E_net + β_nudge L (no F; G in words: "the energy at the settled state"), clip₀¹ (no ρ), the coupling
   matrix in words, "the units off the clip" (no A), the adjoint in words, δ_out with its sign in 5.3 (no e),
   η_syn (no η), and Lillicrap's relation with "plus a constant matrix".
4. **Prerequisite links.** 5.3 links ODEs & Linear Systems (catalogue title checked in stage 2), 5.4 the
   multivariable-calculus lesson (implicit function theorem, mixed partials), 5.6 a linear-algebra lesson (solving
   a linear system); missing pages carry "(planned)".
5. **Programs and pilots.** Pilots moved to `pilots/` in this folder (note: `lib.py` there was edited after pilots
   1–3 ran — the random-bias option and the exact arm were added; pilots 4–5 ran on the saved version). Every printed
   number comes from `public/learn-code/credit/` (D7's flow field and conserved curve from `checks.py basic`, the
   threshold check from `creditlib.py`). Paper dumps stay in scratch.
6. **Cross-family numbers** appear in one table only, each row naming its network, with "different networks; not a
   ranking". Ranking sentences stay within a family (FA, SS, KP against backprop; EP against the guarded
   exact-gradient arm).
7. Guard accepted (2d applied).
8. DFA two-layer study not added; practice 2 keeps the one-layer identity.
9. (a) FA and EP claims carry "on this task, at this size", with Bartunov et al.'s "significantly worse than BP" at
   scale beside them in the answer. (b) EP's train accuracy goes into the experiment table beside test. (c) Lillicrap's
   figure-label numbers (2.4 %, 2.1 %, 7.2 %) are printed only after a page-image check; Scellier & Bengio's Table 2
   only after one; Lillicrap is cited as the 2014 preprint. (d) Grossberg, Crick, Kolen & Pollack and Xie & Seung
   appear only "as cited by".
Catalogue: Linear & Logistic Regression added by the coordinator; Spiking Neural Networks is now a link.

**Edge rule, applied before the finals (settings worlds only).** First grid: feed-forward learning rates
0.01–0.2, KP decay 10⁻⁴–10⁻², random-feature bias scale 0.5–2 and ridge 10⁻²–10⁴, EP learning-rate pairs from
(0.1, 0.05). Chosen at an end: FA lr 0.01 (lowest), KP lr 0.01 (lowest) and decay 10⁻² (highest), random
features (32) bias 0.5 and ridge 10⁻² (both lowest), EP one-sided pair (0.1, 0.05) (lowest), EP symmetric pair
(0.1, 0.05) (lowest) and β_nudge 1.0 (highest). Widened for every arm with that kind of dial: feedback lr down to
0.002, KP decay to 0.1, bias scale to 0.25, ridge to 10⁻⁴, EP pairs to (0.03, 0.015). After widening, all choices
are inside their lists except random features (32) ridge 10⁻⁴ (scores at 10⁻⁴ and 10⁻² equal; the arm is at chance
either way) and EP symmetric β_nudge 1.0, which was **not widened further for budget**: every claim using EP
symmetric says "as searched (β_nudge up to 1)". First-grid outputs kept in scratch (`settings_*.first.*`) and their
scores are reused (cached) by the widened run, so the printed lists contain them.

**Completed after the finals.** The side run with a clipped gradient ran on world 3101 only (cut to save
time; 0.799 against the guarded arm's 0.823). No world had more than 1.5 % of examples skipped in any epoch,
so no reference is weak. The estimator check (L9) failed, and a post-hoc check (`checks.py shallow`, marked
"seen after the final runs" on the page) ruled out shallow minima as the reason; the cause stays untested.

## Finals (27 Dec 2026), as judged by public/learn-code/credit/judge.py (runs in runs/)

| line | result |
|---|---|
| L1 linear readout within .5 ± .02 | passed (.500, .486 to .514) |
| L2 FA − random features (1024) ≥ .10, settled | passed (+.162, +.153 to +.171) |
| L3 BP − FA upper end < .03 | passed (+.009, −.003 to +.020) |
| L4 locked readout: FA ≤ .56 every world; BP − FA ≥ .25 settled | **failed** (second half passed, +.332; FA locked above .56 in some worlds, mean .554) |
| L5 alignment angle > 70° first, < 60° last, every world | passed (78–95° → 24–50°) |
| L6 pairwise rule − BP > 0, settled | passed (+.029, +.019 to +.039) |
| L7 EP ≥ .80 and EP − random features (1024) ≥ .08 settled | passed (.879; +.152) |
| L8 EP − guarded exact gradient | printed: +.048 (+.027 to +.069), settled; cause not tested |
| L9 estimator (symmetric cos ≥ .999 at β .01; one-sided error ratio ≥ 5) | **failed** (cos .86–1.00; ratio 0.8–278) |
| L10 half settling step, change < .02 (worlds 3101, 3102) | passed (.876 → .867; .915 → .910) |
| L11 three times the training keeps signs (worlds 3101, 3102) | **failed** (world 3101: BP and FA tied in the finals, BP fell to .847 at 3×) |

Also printed: Kolen–Pollack .908 (KP − FA +.019, settled), sign symmetry .893, EP symmetric .871 (β up to 1, as
searched), guarded exact gradient .831, limit .989, random features .524 / .727, pairwise .927. Seen after the
final runs: at β 0.001 the symmetric estimate matched the exact gradient within 0.001 in every world; at β 0.1
its relative error exceeded 1 in most worlds. Processor time used in stage 2: about 52 minutes (cap 60, ask at
48 — the coordinator approved L11 at the projected 55); one run of world 3101 was killed by a limit that counted
queue waiting and was rerun unchanged.

## Drawing plan (full pass, Dec 2026)

| object / process | views it needs | drawing before this pass | added or changed in this pass |
|---|---|---|---|
| the newsroom picture (feeds, reporters, editor, slips) | map of relations | NewsroomFigure | — |
| forward and feedback axons between two cortical areas; the synapses | thing itself, system in context | CortexFigure | — |
| the 20–32–2 network and the local box at one synapse | map of relations | NetworkFigure | — |
| what backprop sends back | process | BackwardFigure, SynapseLab | — |
| the task | data plot | TaskFigure | — |
| what sits in the feedback weights under each rule (transpose, random, signs, learned) | comparison on the data structure | none (in words) | **FeedbackFigure**: four 4 × 2 corners of the feedback matrix, shaded by sign with values: copied transpose, fixed random, ±0.5 signs, learned close to the transpose |
| feedback alignment's flow field, the locked-readout control, the alignment angle | process, comparison | FlowFigure, ControlFigure, AlignmentLab | — (the journal version now cited for the angle's course) |
| settling network, energy, free and nudged phases | process | SettlingFigure, PhasesFigure, SettleLab, NudgeLab | — |
| the experiment and its loops | process | ExperimentFigure, LoopFigure, WorldsFigure | — |
| hidden-unit planes; costs | data plot, comparison | PlaneFigure, StoreFigure | — |
| a pyramidal cell with segregated basal and apical compartments (Guerguiev et al.) | thing itself, relation (forward vs feedback input sites), the model beside the real cell | none (one sentence from an abstract) | **DendriteFigure**: a pyramidal neuron in a layered slab, forward axons on basal dendrites, feedback axons on the apical tuft in layer I, a calcium plateau on the apical trunk; beside it the two-compartment unit (W_in x below, B_fb δ_out above) |

Maths and data plots: TaskFigure, FlowFigure, ControlFigure, WorldsFigure, PlaneFigure, the labs and tables.

## Source log (full pass, Dec 2026)

| source | route and date | what it changed on the page |
|---|---|---|
| Lillicrap, Cownden, Tweed & Akerman 2016, Nat Commun 7:13276 | Claude in Chrome, PMC5105169 (nature.com 503; Fig. 3 read as an image), 29 Dec 2026 | CONFIRMS 2.4 % (backprop) and 2.1 % (feedback alignment), 20 runs, 784–1000–10 on 10,000 test images; ADDS 7.2 % for the last layer alone (checked on Fig. 3a), the course of the alignment angle (near 90°, shrinking, never zero, Fig. 2b) and the sparse test (2.4 % with half of W and B removed). The costs paragraph now cites the journal version; claims read only in the 2014 preprint (the quotations, reciprocal connections, eq. 1–2, the conserved matrix form, the region of bad starts) keep citing the preprint, listed as its own entry. "Not read by us" removed. |
| Guerguiev, Lillicrap & Richards 2017, eLife 6:e22901 | Claude in Chrome, PMC5716677 (published version), 29 Dec 2026 | CONFIRMS and replaces the arXiv-abstract citation: segregated basal/apical compartments as in neocortical pyramidal cells, local error from apical feedback even with random feedback weights, apical calcium plateaus as the motivation, better than a single-layer network on digits; drawn in DendriteFigure. |
| Grossberg 1987; Crick 1989; Kolen & Pollack 1994; Xie & Seung 2003 | not attempted (books or subscription) | Still cited only as the papers read cite them; listed as "Named only, not read" in the Technical references. |
| an unnamed review (HTTP 403) | not identifiable from the records | Not named. |

Every source tag now names its source and links to its entry: 19 bare "[source]" or "[source, …]" tags replaced
(and the tags that named a source without a link now link).
