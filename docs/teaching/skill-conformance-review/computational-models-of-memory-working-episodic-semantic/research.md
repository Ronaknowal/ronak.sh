# Computational Models of Memory (Working, Episodic, Semantic) — design (stage 1)

Topic id `computational-models-of-memory-working-episodic-semantic`, module computational-neuroscience,
reader position 33 (wave five, "Neural Computation"). New topic; nothing published. Stage 1: research and
design only. Proposed short name `memory-models`: drawing classes `mem-*`, program folder
`public/learn-code/memory-models/`, page file `src/learn/data/topics/memory-models.jsx` (no clash: only
`membrane.jsx` / `membrane/` start with "mem").

**Catalogue promise** (src/learn/data/curriculum/neural-expansion.js, lines 995–1006). Summary: connect
different memory tasks to candidate mechanisms without treating a simple model as a complete brain account.
Outcomes: (1) compare maintenance, associative retrieval and structured-knowledge tasks; (2) test a candidate
memory model with interference and generalisation examples. Sequence (six stages): phone number / event /
fact; persistent and activity-silent maintenance; associative recall from a partial cue; pattern separation,
completion and consolidation; semantic generalisation against memorisation; capacity, interference and
behavioural evidence. Visual: "separate delay-memory and associative-retrieval labs", question "Can a model
preserve one item while interference disrupts another?", controls "delays, distractors and cue corruption".
Practice: "compare two toy memory mechanisms on recall and interference tasks", reporting which task each
explains and one biological inference it cannot support. Misconceptions: memory categories are not single
isolated storage boxes; successful retrieval in a model does not identify a biological mechanism. Review
focus: original model and experimental papers for each mechanism; task definitions and timescales explicit.
Every item is placed in section 3; nothing is dropped.

**What the published pages hand to this page** (read 27 Dec as rendered text of the .jsx files).
- *Modern Hopfield Networks* (modern-hopfield-networks.jsx, a catalogue prerequisite): the binary Hopfield
  network in full — Hebbian outer-product storage W = XᵀX/d with zero diagonal, local field, asynchronous
  update, the energy and its one-flip decrease, spurious and inverse states, synchronous 2-cycles, a d = 64
  capacity scan, and in §7 the three meanings of "capacity", McEliece's n/(2 log n) and n/(4 log n) and the
  0.138n regime "allowing small errors". This page **reminds** that core in one paragraph with a link and
  re-teaches none of it. **New here:** sparse (0/1, coding level a) patterns and the covariance rule;
  capacity against coding level; bounded synapses that forget; correlated memories; the brain circuit.
- *Firing-Rate Models and Recurrent Network Dynamics* (ratenet.jsx, prerequisite): rate equation, loop
  gain Γ_E, the bistable switch (D14: three crossings, low and high stable states), the line attractor and
  τ_eff, the ring attractor holding an angle with drift from unevenness, and the sentence "the hall remembers
  nothing". This page **uses** the switch as the persistent-activity mechanism (linked, not re-derived) and
  owns what it is for: holding an item, being overwritten, being wiped.
- *Hebbian Learning & Synaptic Plasticity* (hebbian.jsx, row 29): Hebb's rule, covariance rule, bounds
  (clip, leak, renormalise), BCM, STDP, the trace; its closing names this page "for storing patterns with
  products of activities". This page uses the covariance rule and hard bounds (clip) as storage rules,
  linked; it teaches no new plasticity rule.
- *Plasticity, Sensory Systems & Motor Systems* (plasticity.jsx, N5, prerequisite): LTP/LTD biology and
  timescales. Linked for "synapses change"; short-term facilitation is not taught there (checked: the text
  mentions no facilitation variable), so this page introduces it.
- *Neural Population Dynamics & Latent-State Models* (neuro-popdyn.jsx, prerequisite): its closing says
  "Memory models ask which fixed points or slow manifolds hold information (Computational Models of Memory
  (planned))". This page answers in the persistent arm (a fixed point holds the item) and adds the case where
  no state of the activity holds it.
- *Backpropagation & Automatic Differentiation* (backprop.jsx): the semantic network is trained by
  backpropagation; linked, not taught.
Of wave five, only row 31's design (biologically plausible learning rules) was on disk when this was written (27 Dec,
docs/teaching/skill-conformance-review/ and the scratchpad checked); section 4 states the expected borders.

## 1. The reader's question and its answer, in plain words

**Biology first.** Three kinds of remembering behave differently. A monkey trained to look, after a delay,
where a light had flashed holds the place for seconds: Funahashi, Bruce & Goldman-Rakic (1989) recorded 288
cells around the principal sulcus; 87 "showed significant excitation or inhibition of activity during the delay period", 79 % of them directional [source,
abstract]. Rose et al. (2016) found in people that an item not currently attended left no decodable trace in
brain activity, and that a pulse of magnetic stimulation brought it back while it was still needed [source,
abstract]; Wolff et al. (2017) "pinged" the brain with a neutral flash and decoded the item from the
response [source, abstract]. An event is different: the hippocampus is needed for it, and in rats small
changes to a room shifted the firing of dentate granule cells while larger changes recruited new cell groups
in CA3 (Leutgeb, Leutgeb, Moser & Moser 2007) [source, abstract]. A fact is different again: it is pulled
together over many events, and McClelland, McNaughton & O'Reilly (1995) argue that cortex learns structure
best when "learning of each item is gradual and interleaved with learning about other items", with the
hippocampus permitting "rapid learning of new items" [source, abstract].

**The engineer's question (opening).** A neural engineer decodes what a person or animal holds in mind, or
plans to stimulate during a delay, or builds a memory store that must take new items. Three questions, one per
kind of memory:
1. *The delay is silent in the recording. Is the item gone?*
2. *A partial cue arrives. Will a network return the right event, or a blend of similar ones?*
3. *Can a new fact that breaks a rule be added without damaging old ones?*
**Can small models, each built on one candidate mechanism, tell what a recording or a perturbation will show
— and what can none of them prove about the brain?**

**Answer (plain; pilot numbers [ours], development settings; finals fixed in section 6).**
- **Silence is not forgetting, in a model that stores the item in facilitated synapses.** Four item
  populations whose synapses facilitate (release probability decays back over τ_F = 1.5 s [choice]): one
  second after the cue the populations fire at 0.6 Hz, and the most active one names the cue in 59 % of
  trials (chance 25 %; read from noise-free rates, so a recording would do worse); a brief uniform "ping"
  names it in 97 %. At 2, 3 and 4 s the ping gives 83, 54 and 41 % [ours, pilot_wm]. The item lives as long
  as the facilitation, not as long as the activity.
- **The same test separates the mechanisms.** A persistent-activity network (the switch of the firing-rate
  lesson) is read at 100 % from delay activity at every delay; a 200 ms global inhibition ("wipe") drops it
  to 21–28 %, while the facilitation network still answers the ping at 93 % [ours]. An equally strong
  distractor overwrites both (persistent: 100 % report the distractor; facilitation: 82 %) [ours].
  *The hand rule* ("no delay activity, no memory") is wrong for the second mechanism by construction; the
  perturbation is what tells them apart.
- **Similar events blend unless their codes are pulled apart first.** 100 events in 10 contexts (each event
  keeps 60 % of its context's active units): a store that writes the events directly recalls the right event
  from a 30 %-damaged cue in 10 % of cases and returns the context's typical pattern instead (overlap with
  the event 0.62, about the shared share); a random expansion to 1,000 units at the same coding level (0.1)
  does no better (16 %); the same expansion made sparse (coding level 0.02) recalls 83 %; a fresh random code
  per event (the limit of separation) 100 % [ours, pilot_ep2, two worlds]. **The lookup** (keep the list of
  events, return the nearest to the cue) recalls 100 % in every setting: on recall alone, no network beats a
  list. When events keep 80 % of their context, every input-derived code fails (10 %).
- **Sparse codes hold more.** With the covariance rule and N = 1,000 units, the largest number of patterns
  recalled (≥ 90 % of them to overlap ≥ 0.9) grew from 100 at coding level 0.5 to 400 at 0.1 and ≥ 1,200
  at 0.02 (grid edge) [ours, pilot_cap]. Unbounded weights past capacity lose everything (blackout); weights
  clipped at a bound keep the last ~100 patterns and forget older ones (a palimpsest) [ours].
- **Learning a rule-breaking fact fast damages old facts; interleaving does not.** A small network that
  learned eight dishes of a menu (24 facts) is taught "gazpacho is a soup served cold": taught alone, it then
  gets 0.71–1.25 attributes wrong per old question (5 seeds); taught interleaved with the old facts, 0.00
  [ours, pilot_sem]. Taught only that haddock "is a fish dish", it answers its other questions with 0–0.5
  wrong attributes: generalisation a list cannot do. The rivals are set in section 6 (the category copy, the
  frozen network plus a lookup entry, replay of the network's own answers).

**What the engineer does differently.** Does not read a silent delay as a lost item: plans a probe (a ping or
a brief perturbation) and a control for it; reads a wipe that removes the item as evidence for activity-based
storage and one that does not as evidence against it, never as proof of a mechanism. For a store of similar
items, measures how similar the items are before trusting recall, and decorrelates or indexes them; keeps the
plain list as the rival a network must beat. Adds rule-breaking items to a slow learner only by interleaving,
replay or a separate fast store. No claim about any device, therapy or patient; every number above is a
simulation of ours.

## 2. The world: the waiter with no notepad (all numbers invented)

A waiter takes orders without writing them down.
| waiter | memory | model |
|---|---|---|
| holds table 7's order on the way to the kitchen (seconds) | working memory | item held over a delay |
| repeats it under the breath all the way | persistent activity | the switch held on |
| stops repeating, but it comes back when the chef asks "table 7?" | activity-silent storage | facilitated synapses, the ping |
| a shout from table 9 on the way | distractor | second item during the delay |
| a crash of plates that wipes the mind for a moment | wipe | brief global inhibition |
| "the evening the couple at table 3 got engaged", from "a ring in the dessert" | episodic recall from a partial cue | pattern completion |
| every birthday at table 5 blurs into one | similar events blend | correlated patterns → the context's typical pattern |
| tagging each evening with something odd ("the night the lights failed") | separation | sparse / fresh codes |
| "the soup has stock in it" — never one evening, all of them | semantic memory | slow network |
| a new cold soup on the menu | a rule-breaking fact | gazpacho |
| cramming only the new dish the night before | focused learning | catastrophic interference |
| revising old dishes alongside it | interleaving | interleaved training |
| a nightly look through the order book | replay / consolidation | fast store replayed to the slow learner |
Units: orders, evenings, dishes; counts of wrong items per question.
**Where the world stops** (on the page): a waiter can choose a strategy and write things down; the models do
neither; the world says nothing about where in a waiter's brain any of this happens (misconception 1).
Checked against neuro-terms.md "Worlds taken" (N1–N21, rows 13, 23–30) and the repository: "waiter" appears
only as a programming term (threads-concurrency-locks-deadlocks.jsx), restaurants only as data or booking
dialogue (dialogue-systems.jsx, inference-engines.jsx, word-embeddings.jsx); no kitchen, menu, order or table
world; not row 24's dining hall (a school hall of talking children, a two-party noise loop with no memory:
different setting and mechanism, said in neuro-terms.md); not row 18's coffee cart (a till roll of sales
times); no microphone, clock, water, crowd, choir or key.

## 3. Story, section by section, with bridges and the need for each idea

0. **Opening.** The three biology paragraphs in short; the engineer's three questions; D1 (the waiter's
   evening, three panels); the simple rivals named with pilot numbers (finals replace them); "in brief".
   *Bridge:* "memory" names three tasks with different timescales; before mechanisms, say what each task asks.
1. **Three tasks, three timescales.** D2 the task map: hold (seconds, one or a few items, lost on
   distraction), recall an event (one exposure, a partial cue, hours to years), know a fact (many exposures,
   generalises). Behavioural markers with conditions: visual working memory holds about four objects in Luck &
   Vogel's change-detection task (1997) [source, abstract]; H.M.-type amnesia spares the past more than the
   recent (stated with Squire & Alvarez 1995 and the contrary Nadel & Moscovitch 1997, both abstracts, in §7).
   Misconception 1 here: the three are tasks, and the candidate mechanisms overlap in place (D2 draws them as
   overlapping regions, "schematic"). *Need:* the task definitions every later test uses. *Bridge:* the
   shortest one first: holding an item over seconds.
2. **Holding an item: persistent activity.** D3 the delayed-response trial (fixation, cue, delay, response;
   a delay cell's schematic raster, "after Funahashi et al.'s description"). D4 the circuit: four item
   populations, self-excitation, shared inhibition; the switch reminded from the firing-rate lesson (its D14
   linked: low and high stable states). Our model (T1). The item is the active population; a decoder reads
   it from delay activity. Compte et al. (2000) named as the spiking model of the same idea (NMDA-dominated
   recurrence, inhibition dominating overall) [source, abstract]. *Need:* the first candidate. *Bridge:* but
   Rose et al. saw items return after silence; what could hold them?
3. **Holding an item without activity: facilitating synapses.** D5 the facilitating synapse (terminal,
   residual calcium, release probability p_rel rising with each spike and decaying with τ_F; available
   resources x_av used up and recovering with τ_D; two timelines). T2 the synapse equations (Tsodyks,
   Pawelzik & Markram 1998 form; Mongillo, Barak & Tsodyks 2008 as the working-memory proposal: memory held
   "in calcium-mediated synaptic facilitation" [para, abstract]). D6 one silent trial: activity, p_rel and the
   ping. T3 the lifetime: after the cue, p_rel(t) − p_0 = (p_rel(0) − p_0) e^{−t/τ_F}; the ping wins while
   this margin beats the noise, so the lifetime grows with τ_F as τ_F ln((p_rel(0) − p_0)/margin). Lab A.
   Experiment E-WM (delay arm). *Bridge:* two mechanisms explain the same behaviour; what tells them apart?
4. **Telling them apart: wipe, ping and distractor.** D7 the three protocols as timelines. Results of E-WM
   (wipe, distractor sweep). Biology with conditions: Wolff et al.'s ping in EEG; Rose et al.'s TMS; the
   claims are about decodable information, not about synapses observed (said). Misconception 2 here: the
   model that reproduces a result does not identify the brain's mechanism; both may run together (Mongillo's
   model itself has a regime with population spikes, said once). Capacity of working memory: Luck & Vogel's
   about four objects; Mi, Katkov & Tsodyks (2017) derive a capacity in the synaptic theory that scales with
   the depression time constant [para, abstract]; our page does not test capacity (practice 1 loads two
   items). *Bridge:* seconds are done; an event must last after one exposure and come back from a fragment.
5. **Recall from a fragment.** One paragraph reminding Modern Hopfield Networks (storage, energy,
   completion; link). New: units that are mostly silent (0/1, coding level a), the covariance rule
   W = Σ_μ (𝐦^μ − a)(𝐦^μ − a)ᵀ (Hebbian Learning's covariance rule, linked; T4), recall by keeping the k_on
   most driven units (D11, one traced step with numbers). Biology: the hippocampal circuit (D8, schematic,
   "not to scale": entorhinal cortex → dentate gyrus → CA3 with its recurrent collaterals → CA1 → back to
   entorhinal cortex, and the direct perforant path to CA3), Treves & Rolls' proposal that CA3 is
   "a single autoassociation network" and the dentate system matters "particularly during learning" [source,
   abstract]. *Need:* the store. *Bridge:* real events are similar to each other.
6. **Similar events and separation.** D12 events in a context (bit strips: shared part, own part). Direct
   storage of correlated events: recall falls into the context's typical pattern (D13, the blend). D9 storage
   and recall paths (the separation stage used to make each event's CA3 code; the direct path used to cue
   it). The separation curve (input overlap against code overlap) for dense and sparse expansion (F-sep,
   deterministic). E-EP results. Arms named after what they compute (direct store, dense expansion, sparse
   expansion, fresh random code, the lookup). The trade-off: a code that separates similar events also
   separates a damaged cue from its own event (cue-corruption rows of E-EP). Leutgeb et al. 2007 as the
   biology, with its conditions. Lab B. *Bridge:* how many such events fit, and what happens when too many
   are written?
7. **Capacity, interference and forgetting.** T5: capacity of the covariance rule grows as coding level
   falls, asymptotically ∝ N/(a ln(1/a)) (Tsodyks & Feigel'man 1988; to be read in stage 2 from a readable
   source, else stated as "the standard sparse-coding result" with our measurement only); E-cap measured at
   N = 1,000 against it (finite-size gap shown, not hidden). Blackout past capacity against a palimpsest with
   bounded weights (D14: a synapse clipped at its bound; E-forget, recall against age). Fusi, Drew & Abbott
   (2005) on bounded synapses being "good at storing but bad at retaining memories" [source, abstract] and
   their cascade proposal (named, not modelled). Consolidation theories with their conditions: Squire &
   Alvarez (1995) "medial temporal lobe structures direct the gradual establishment of memory representations
   in neocortex" [source, abstract]; Nadel & Moscovitch (1997): loss "may depend upon the type of memory
   assessed", hippocampus needed for autobiographical memories "for as long as they exist" [source, abstract].
   Sleep replay: Wilson & McNaughton (1994), co-firing place cells "fire together during subsequent sleep"
   [source, abstract]. *Bridge:* a store that forgets old events cannot be where facts end up; facts need a
   learner that extracts what events share.
8. **Facts: a slow learner that generalises.** D15 the semantic network (item → representation → hidden ←
   relation → attributes), D16 the menu hierarchy and the learned representations' similarity (F-tree). The
   new item taught only its category answers its other questions (generalisation); the lookup cannot; the
   category copy can, if told the category (both arms are told "is a fish dish"). Saxe, McClelland & Ganguli
   (2019): "hierarchical differentiation of concepts" in deep linear networks [source, abstract] (named; its
   theory not taught). Misconception 2 again in one line: a network's generalisation is not evidence that
   cortex uses backpropagation (Biologically Plausible Learning Rules, planned, takes this up). *Bridge:* what
   happens when the new fact breaks the rule?
9. **The rule-breaking fact: interference and consolidation.** D17 focused and interleaved schedules. E-SEM
   results: damage under focused learning, none under interleaving, the replay arms and the hybrid rival (a
   frozen network plus a lookup entry). D18 complementary learning systems: a fast store (section 6's) that
   takes the new fact at once, replays it with old knowledge at night, and the slow learner that absorbs it;
   McClelland et al. 1995 and the update by Kumaran, Hassabis & McClelland (2016): neocortical learning "can be
   rapid for information that is consistent with known structure" [source, abstract]. Lab C. Link to RL's
   experience replay (DQN page) and Meta-Learning for Continual Learning, one sentence each.
10. **What the engineer does differently** — section 1's list and the closing table (needs / enough where /
   misleads where) for: delay-activity decoding, the ping, the wipe, the lookup, direct storage, sparse
   expansion, fresh code, focused learning, interleaving, replay, the hybrid. D19 the decision chain.
11. **Where the description stops.** Rate units, no spikes in the working-memory model; one region per
   mechanism; random binary events; a backprop-trained semantic net (no claim about cortical learning);
   capacities of a model at N = 1,000, not of a hippocampus; no claim that any brain uses any one mechanism
   alone. Time-step check (WM at dt 0.5 ms).
12. **The answer.** The opening's three questions and numbers answered; links out.

## 4. Overlaps

| idea | taught where | here |
|---|---|---|
| binary Hopfield storage, energy, completion, spurious states, 0.138n, McEliece scales | Modern Hopfield Networks | reminded in one paragraph with link; **new**: sparse patterns, covariance rule, coding level, correlated memories, bounded synapses, the circuit |
| the bistable switch, line and ring attractors, drift | row 24 (ratenet.jsx) | the switch used as the persistent mechanism (linked); ring not repeated; **new**: what overwrites or wipes a held item, and the silent alternative |
| covariance rule, clipping bounds | row 29 (hebbian.jsx) | used as storage rules, linked; no rule taught |
| LTP / LTD biology | N5 (plasticity.jsx) | linked; **new**: short-term facilitation and depression as a memory |
| fixed points holding information | row 25 (neuro-popdyn.jsx) | answered: one arm is a fixed point, the other is not |
| backpropagation | Backpropagation & Automatic Differentiation | used, linked |
| catastrophic forgetting in deep nets, continual learning methods | Catastrophic Forgetting (planned), Meta-Learning for Continual Learning (meta-continual.jsx) | this page shows interference only in the eight-dish network and the brain-inspired cure (interleaving, replay); methods (EWC etc.) linked, not taught |
| experience replay | DQN & Rainbow Extensions (dqn.jsx) | one sentence, linked |
| memory-augmented and differentiable memories | MANN, NTM pages | linked in "From here"; no overlap in content |
| credit assignment without backprop | row 31 (research.md read 27 Dec: a layered Hopfield net trained by equilibrium propagation, no memory task, no replay) | named as the open question for the semantic net; no shared demonstration; its E_net / β_nudge not used here (the Hopfield energy is only reminded, by link) |
| predictive coding | row 32 (being designed) | none |
| sleep, oscillations, sharp-wave ripples | row 27 (oscillations.jsx) owns rhythms | replay named with Wilson & McNaughton only; ripples not taught |

## 5. Derivations, with conditions

- **T1 persistent arm** (our rate model): τ dμ_i/dt = −μ_i + w_ii p_0 R_i − w_iI R_pool + I_i(t) + noise,
  R_i = R_max/(1 + e^{−(μ_i − θ)/k_R}); bistable when the self-loop w_ii p_0 − w_iI w_Ii exceeds the slope bound
  of the firing-rate lesson's self-consistency picture (linked; checked numerically: two stable states at
  the chosen values). Conditions: rates, not spikes; four populations; shared inhibition.
- **T2 facilitating synapse** (Tsodyks–Markram form as used by Mongillo et al.): dp_rel/dt = (p_0 − p_rel)/τ_F
  + p_0(1 − p_rel)R; dx_av/dt = (1 − x_av)/τ_D − p_rel x_av R; recurrent drive w_ii p_rel x_av R. Values
  [choice] τ_F 1.5 s, τ_D 0.2 s, p_0 0.2: **to be checked in stage 2 against Mongillo et al. 2008 or a readable
  text that quotes them**; if not readable they stay "[choice]" and no attribution is printed.
- **T3 lifetime of a silent item**: with R ≈ 0 after the cue, p_rel(t) − p_0 = (p_rel(0) − p_0)e^{−t/τ_F}
  (from T2 with R = 0, exact). If the ping succeeds while the cued item's margin exceeds a fixed value Δ set by
  noise, the lifetime is τ_F ln((p_rel(0) − p_0)/Δ): proportional to τ_F at fixed start and noise. Condition:
  activity near zero during the delay (checked: the pilot's 0.6 Hz adds < 1 % to p_rel over the delay — to be
  printed by the program); x_av recovered before the ping (τ_D ≪ delay). Tested by E-WM's τ_F-doubling line.
- **T4 covariance storage and k-winners recall**: W = Σ_μ (𝐦^μ − a)(𝐦^μ − a)ᵀ, zero diagonal; one step keeps
  the k_on = aN units with the largest field. The field on a unit of pattern ν splits into signal
  (1 − a)·aN(1 − a) (on units) against crosstalk with variance ≈ (P_mem − 1) a² (1 − a)² N·a: worked on the page
  for one unit with our numbers (signal-to-noise falls as P_mem a grows: the reason for T5). Condition:
  independent random patterns.
- **T5 sparse capacity** asymptote P_max/N ∝ 1/(a ln(1/a)) for a → 0 (Tsodyks & Feigel'man 1988, constant
  as stated in the source once read). Our N = 1,000 measurements sit far below the asymptote at small a
  (pilot: 1.2 at a = 0.02 against 6.4 for 1/(2a ln(1/a))): finite size and the recall criterion; the page
  prints both and says which is which.
- **T6 correlated events**: for events sharing a share g of their active units with a prototype, the summed
  weights contain P_ctx g² copies of the prototype term; when P_ctx g² exceeds the event's own term the
  prototype is the strongest attractor (the blend). Derived on the page in two lines; checked by E-EP's
  direct arm (output overlap ≈ g).

## 6. Experiment plan, fixed before the finals

Seeds: development 1–20 (seen); finals 3301–3310 (row × 100 + run). Programs: `public/learn-code/memory-models/`
(`wm.py`, `episodic.py`, `capacity.py`, `semantic.py`, `judge.py`, one results file `memory-results.json`).
Every arm prints what it is told and what it observes.

**E-WM: holding an item (main for questions 1 and the wipe).** Model T1/T2, 4 populations, dt 1 ms, noise
σ 1.0 on h [choice]. Readout as a recording would: each population is 20 cells firing Poisson at its rate;
**the delay decoder** = nearest class mean of the 80 spike counts in the 300 ms before the ping; **the ping
decoder** = the same in the 100 ms from ping onset; class means fitted on 100 training trials, scored on 200
others (cross-validated, same for both readers and both mechanisms). Chance 25 %.
Conditions (final, unseen where marked): delays {0.5, 1.5, 2.5, 3.5} s (unseen; development 1–4 s whole);
wipe (200 ms, −40) at 1.0 s, read at 2.0 s; distractor of amplitude {0, 5, 10, 15, 20, 25} at 1.0 s for
250 ms, read at 2.0 s (report: first item, distractor, other); τ_F ∈ {1.5, 3.0} s for the lifetime line.
5 seeds (3301–3305) × 300 trials.
Arms: persistent, silent; readers: delay decoder (the "measure the activity" rival, which embodies the hand
rule), ping decoder; chance. **Success lines:**
- WM-L1: silent at 1.5 s: delay decoder ≤ 40 % and ping decoder ≥ 80 % (median over seeds); persistent at
  1.5 s: both ≥ 95 %. (Pilot, noise-free rates: delay 59 % at 1 s — **may fail** with Poisson readout too;
  then the page says the "silent" network is decodable from its residual activity at that recording size.)
- WM-L2 (check, mostly by construction; printed as a check): after the wipe, persistent ping ≤ 40 %, silent
  ping ≥ 80 %.
- WM-L3 (measured): the delay at which the silent ping decoder first falls below 60 % (interpolated on the
  delay grid) at τ_F 3.0 s divided by the same at 1.5 s lies in [1.6, 2.4] (T3 predicts 2 at equal start
  and noise; the start p_rel(0) also changes with τ_F, so 2 is not exact).
- Printed, no line: distractor sweep for both mechanisms (pilot at 25: both report the distractor); what
  could come out otherwise: persistent may ignore weak distractors (all-or-none) while the silent network is
  graded, or not.
- Step check L-dt: dt 0.5 ms, seed 3301: every accuracy within 5 points.

**E-EP: recall from a fragment (main for question 2).** N_EC 400, k_on 40 (a 0.1); CA3 1,000 units;
events in contexts, each keeping a share g of its context's 40 active units. Final grid: g ∈ {0.5, 0.7}
(unseen; development 0, 0.6, 0.8), events per context {5, 10, 20} in 10 contexts, cue damage {0.2, 0.4}
(share of active units moved; development 0.3); 10 worlds (3301–3310). Arms (each told only the events at
storage and the cue at recall):
1. **the lookup** — nearest stored event to the cue (keeps the whole list; the rival that a network must beat
   on recall);
2. **direct store** — covariance rule on the EC patterns, k-winners recall, 8 steps;
3. **dense expansion** — CA3 code = k-winners (a 0.1) of a fixed random projection of the centred EC pattern;
   EC→CA3 and CA3→EC heteroassociation by covariance; CA3 recurrent covariance store;
4. **sparse expansion** — the same at a 0.02 (the arm with the property claimed: sparseness);
5. **fresh random code** — a random CA3 code per event, not derived from the input (the separation limit;
   needs an index nothing in the cue computes, so it is a limit, not a rival).
Scores: identity (nearest stored event to the output is the right one), overlap with the event, overlap with
the context prototype (blend); 95 % t interval over the 10 worlds. Beside every score: chance identity
(1/P_mem) and the overlap of the cue itself. **Success lines:**
- EP-L1: g 0.5, 10 per context, damage 0.2: sparse expansion identity exceeds direct store by ≥ 0.30, interval
  excluding 0.
- EP-L2 (the reason, sparseness not size): same setting, sparse expansion exceeds dense expansion, interval
  excluding 0.
- EP-L3: the lookup's identity ≥ every network arm's in every final setting (stated plainly wherever recall is
  compared; may "fail" only where a network ties at 1.0).
- Printed, no line: damage 0.4 (the separation–completion trade-off), g 0.7, P per context 20.
- **Development note for the page:** the first pilot projected the uncentred EC pattern; the shared mean made
  the dense expansion worse than no expansion (identity 0.015 against 1.000 at g 0, 100 events). Centring
  was added before any final; the page says so with both numbers (rule M19/S10).
**F-sep** (deterministic): input overlap of two EC patterns 0–1 against overlap of their codes, dense and
sparse expansion, 200 pairs per point, seed 3301.

**E-cap and E-forget (section 7 demonstrations).** Covariance rule, N 1,000, cue damage 0.1, criterion
overlap ≥ 0.9 for ≥ 90 % of tested patterns; a ∈ {0.5, 0.2, 0.1, 0.05, 0.02}, P_mem grid up to 4,000 (widened:
the pilot hit the grid edge at a 0.02), 3 seeds. Forgetting: a 0.1, 1,000 patterns in sequence, weights
unbounded or clipped at ±c for c ∈ {1, 1.5, 3}, recall against age (5 patterns per age, 3 seeds).
Line CAP-L1: P_max/N increases monotonically as a falls over the five values (all seeds). No line on the
asymptote; the gap is printed.

**E-SEM: facts (main for question 3).** Network D15 (8-unit representation, 15 hidden, sigmoid,
cross-entropy, SGD lr 0.1 [choice], weights uniform ±0.5), trained on the 24 old facts for 3,000 epochs (all
seeds reach zero wrong attributes in the pilot; the page states the stopping rule: error 0 on old facts or 5,000
epochs). 10 seeds (3301–3310).
*Generalisation:* haddock taught "is a fish dish" only (its representation weights only, 500 epochs);
scored on its two other relations. Rivals: **the lookup** (never saw haddock's other facts: answers
nothing, i.e. all attributes absent); **the category copy** (majority of the attributes of the old items with
the same "is a" answer; tie → absent; told the category, as the network is); **nearest item** (copy the old
item whose "is a" answers match best, ties to the first in the list — tie rule printed).
*Interference:* gazpacho's three facts. Arms: **focused** (gazpacho only, until its facts are right, plus 50
epochs; max 1,000); **interleaved** (old + new, same epochs as focused took; the store-everything limit);
**replay of a small store** (new + facts of 2 old dishes drawn at random per epoch); **replay of the network's
own answers** (pseudo-rehearsal: old items' outputs from the network before learning, thresholded, as
targets; needs the item list, not the old facts); **the hybrid** (frozen network + a lookup entry for
gazpacho: the fast store alone). Scores: wrong attributes per old question and per new question; median and
95 % t interval over 10 seeds; beside them the error of answering "absent" everywhere.
**Success lines:**
- SEM-L1: focused damage ≥ 0.30 wrong attributes per old question (median) and interleaved ≤ 0.05.
- SEM-L2: network on haddock's unseen questions ≤ 1.0 wrong attribute per question (median) and the lookup ≥
  2.0. The category copy is printed beside it and **expected to tie or win** (it is told the same category and
  uses the menu's own structure); the page says what the network buys (it learned the structure itself).
- SEM-L3: pseudo-rehearsal damage below focused damage in ≥ 8 of 10 seeds (unknown; may fail).
- Learning-rate check: lr 0.05 (twice the epochs): SEM-L1 and L2 verdicts unchanged.
**E-cons — DROPPED (design review round 38, item 4); kept here only as a record:** four new dishes on nights 1, 3, 5, 7 into the
fast store; each night the slow learner trains interleaved on the store and on pseudo-rehearsal; on night 8 the
store is removed; wrong attributes per new dish against its age. Rival: "removing the store removes every
memory stored there" (flat). Printed only, no line, unless the stage-2 pilot shows a gradient and the reviewer
asks for a line before finals.

**What could come out otherwise.** WM-L1 may fail on the delay decoder (residual activity decodable): the page
then says so and gives the count window at which it becomes undecodable. EP-L1 may shrink at g 0.5 (pilot was
g 0.6 at 100 events: 0.825 vs 0.10). SEM-L3 may fail. No seeds or settings change after looking.
**Budget:** pilots used about 1.5 processor minutes (17 + 21 + 26 + 17 + 2 s). Finals estimate: E-WM 5 seeds ×
(4 delays × 2 τ_F + wipe + 6 distractors + step check) × 2 arms ≈ 160 runs × 1.2 s ≈ 3.5 min; E-EP 10 worlds ×
12 settings × 4 network arms ≈ 1.6 s each ≈ 13 min — **too much**: reduce to the 6 settings of the grid at
damage 0.2 plus damage 0.4 at g 0.5 only (8 settings) ≈ 8.5 min; E-cap ≈ 2 min; E-SEM 10 seeds ≈ 1.5 min.
Total ≈ 16 processor minutes; limit 20, ask at 16 (time one E-EP world first and re-estimate). Peak memory: one
E-EP run holds 1,000 × 1,000 floats (8 MB); small.sh.

## 7. Pilot numbers (all [ours], development settings; programs and outputs in `pilots/`)

- pilot_wm (200 trials, seed 1, noise-free rate readout): persistent delay/ping 1.00 at 1–4 s; silent delay
  0.59, 0.41, 0.28, 0.27 and ping 0.97, 0.83, 0.54, 0.41 at 1, 2, 3, 4 s (delay rates 0.6 Hz, ping responses
  26–31 Hz); wipe: persistent 0.28 / 0.21, silent 0.48 / 0.93 (delay / ping); distractor (amplitude 25):
  persistent first 0.00, distractor 1.00; silent 0.17 / 0.82; rest 0.52–0.54 Hz. 2.2 processor s.
  (pilot_wm.out's first line is the shell's echo of the edited setting.)
- pilot_ep.out (uncentred projection, superseded) and pilot_ep2.out (centred; current pilot_ep.py), two
  worlds, cue damage 0.3: table in section 1; at g 0 all arms ≥ 0.99 identity up to 200 events except the
  direct store's overlap 0.89 at 200; at g 0.8 every input-derived arm ≈ 1/(events per context). 21 s.
- pilot_cap: P_max (grid) 100, 200, 400, 800, ≥1,200 at a 0.5, 0.2, 0.1, 0.05, 0.02 (N 1,000); 600 patterns in
  sequence at a 0.1: unbounded recall 0.0–0.6 at all ages (blackout), clipped at ±1.5: 1.0 up to age 100, 0.0
  from age 200. 17 s.
- pilot_sem (5 seeds): old facts learned to 0 wrong; haddock 0.0–0.5 wrong per unseen question; focused
  gazpacho: new 0.00, old 0.71–1.25; interleaved: new 0.00, old 0.00; broken old facts listed per seed
  (soups' "is served" most often, then the fish and meat dishes). 26 s.

## 8. Drawings (the thing itself, labelled, before the plots)

Colour contract: the held/target item amber; other items charcoal shades; inhibition steel blue (as rows 10
and 24); synaptic facilitation (p_rel) a warm light amber fill rising and falling; resources x_av grey; cue
and probe arrows charcoal outline; a damaged bit a hatched cell; the context's shared part a stripe pattern
(shape, not hue). No green. Selection by outline. Same across drawings and labs.
- **D1 the waiter's evening** (opening): three panels — on the way to the kitchen (order held), the
  engagement evening recalled from "a ring in the dessert", the menu fact "the soup has stock"; each labelled
  with its task and timescale.
- **D2 the task map** (§1): three tasks as columns (hold / recall an event / know a fact) with timescale,
  exposures, cue and failure; below, candidate mechanisms and regions as overlapping schematic patches
  (prefrontal and parietal cortex, hippocampus, wider cortex), "schematic: regions take part in several".
- **D3 the delayed-response trial** (§2): timeline fixation → cue (one of 8 places) → delay (seconds) →
  eye movement; under it a delay cell's raster for its preferred and another direction, "schematic, after
  Funahashi et al.'s description, not their data".
- **D4 the persistent circuit** (§2): four item populations as discs, self-arrows (w_ii), arrows into one
  inhibitory pool and blunt arrows back (J_I); two states side by side (rest, item 2 held), rates written.
- **D5 the facilitating synapse** (§3): presynaptic terminal with vesicles and residual calcium, release
  probability as a gauge; a spike train above; p_rel stepping up per spike and decaying over τ_F (1.5 s);
  x_av stepping down and recovering over τ_D (0.2 s); the two timescales marked on one time axis.
- **D6 one silent trial** (§3): three stacked traces on one time axis: input (cue, ping), rates of the four
  populations, p_rel of the four synapse groups; the ping response marked "read here".
- **D7 the three probes** (§4): timelines for wipe (global inhibition bar), distractor (second item bar) and
  ping (uniform brief bar), each with what is read and when; persistent and silent outcomes as icons.
- **D8 the hippocampal circuit** (§5): entorhinal cortex → dentate gyrus (many small cells, sparse) → CA3 (a
  recurrent net drawn with its collaterals) → CA1 → entorhinal cortex; the direct perforant path to CA3;
  mossy fibres labelled; "schematic, not to scale"; no cell counts unless taken from a readable source in
  stage 2 with the species stated.
- **D9 storage and recall paths** (§6): two copies of D8 reduced — at storage the separation stage sets the
  CA3 code; at recall the cue enters by the direct path; arrows dimmed where unused.
- **D10 the k-winners step** (§5, T4): 12 units, a weight row from one unit, the fields as bars, the k_on
  tallest kept, one traced number.
- **D11 the covariance weights** (§5): two sparse patterns as strips, their (m − a) products into a small
  weight matrix, sign shown by fill.
- **D12 events in a context** (§6): bit strips for a context's prototype and three events (shared part
  striped, own part plain), share g written.
- **D13 the blend** (§6): recall trajectory from a damaged cue ending at the prototype (direct store) or at
  the event (separated codes), drawn as overlap with event vs overlap with prototype.
- **D14 a bounded synapse** (§7): a weight's random walk as patterns arrive, clipped at ±c; old pattern's
  contribution fading; beside it the unbounded weight growing without limit.
- **D15 the semantic network** (§8): units by layer, labelled (items, representation, relation, hidden,
  attributes), one forward pass for "salmon contains" traced.
- **D16 the menu tree** (§8): dish → soup / main (fish, meat) / dessert, attributes at the levels where they
  are shared; beside it, the learned representations' distances as a tree (F-tree, from the finals).
- **D17 schedules** (§9): epochs as rows of coloured blocks (old facts, new fact) for focused, interleaved,
  small-store replay, pseudo-rehearsal.
- **D18 complementary learning systems** (§9): fast store (one exposure, sparse codes) and slow learner
  (many small changes), arrows "new event", "replay at night", "answers"; the hybrid rival marked as "the fast
  store alone".
- **D19 the engineer's decision chain** (§10): question → which task? → which probe (ping, wipe, cue damage,
  interleaving) → what each outcome supports, and what it cannot prove.
Plots after the drawings: F-delay (accuracy against delay, both readers and mechanisms), F-probe (wipe and
distractor sweep), F-sep, F-ep (identity per arm per setting, intervals), F-cap, F-forget, F-tree,
F-interf (wrong attributes per old question per arm), closing table.

## 9. Labs (play at once; controls directly under the drawing they change)

- **Lab A — delay memory** (the catalogue's first lab). Question: will the item still be there at the end,
  and would a recording see it? Controls: mechanism (persistent / silent), delay (0.5–4 s), distractor
  strength (0–25), wipe on/off. Shows: four population rates and four p_rel traces, the delay and ping
  decoders' answers on 50 simulated trials. Live JS port of wm.py (4 rate units × 50 trials × 4,000 steps is
  cheap), tested against Python on fixed noise.
- **Lab B — recall from a fragment** (the catalogue's second lab). Question: does a damaged cue return its
  event, a blend, or another event? Controls: separation stage (direct / dense / sparse / fresh code), event
  similarity g (0–0.9), cue damage (0–0.6). Shows: the cue, the output and the true event as bit strips (first
  100 units), identity and blend overlaps; the lookup's answer beside it. Live JS (precomputed weights per
  setting are too many; the 1,000 × 1,000 recall in JS is ~10 ms per step — to be measured in stage 2; else
  precomputed on a grid).
- **Lab C — teach a new dish.** Question: which old facts break when a rule-breaking dish is learned, and
  what protects them? Controls: schedule (focused / interleaved / small-store replay / own-answer replay),
  epochs. Shows: wrong attributes per old dish over epochs, the broken facts listed. Precomputed from the
  finals' seed 3301 (training traces saved every 10 epochs).
Practice answers searched against every reachable state in stage 2; practice numbers chosen outside the labs'
ranges.

## 10. Practice (answers not in the body)

1. **Two mechanisms, two items** (catalogue): load item 1 then item 2 (0.5 s apart) into each mechanism, ping at
   2 s: which item(s) come back? Report which task each model explains and one biological inference it cannot
   support.
2. **By hand**: τ_F 0.8 s, p_rel after the cue 0.7, p_0 0.15, the ping wins while the margin exceeds 0.1: how long
   does the item last? What happens if the cue is weaker (p_rel 0.4)?
3. **Design a probe**: in a recording with no delay activity, an experiment to tell activity-silent storage from
   forgetting: what to perturb or probe, when, what to read, the control.
4. **Separation at another coding level**: with the program, the code overlap for input overlap 0.7 at coding
   level 0.05 (not on the page) for the dense and sparse stages; predict first from F-sep.
5. **Capacity estimate**: N 20,000, a 0.01 by the asymptote; why a measured value at this N would differ, and in
   which direction.
6. **A fish soup**: teach the network "fish soup" (a soup that contains fish) focused, then interleaved: predict
   which old facts break, then run it; compare with gazpacho.
7. **Critique** a statement: "decoding failed during the delay, so the monkey had forgotten the place" — what
   would you need to add before believing it?

## 11. Symbols and words (neuro-terms.md read through round 32 and row 29's closure repairs)

Taken over: R (rate, Hz; here R_i per item population), τ (rate time constant), dt (step), Δt (window), N
(units), w_max (row 29's clip bound; replaces the pilot's c). **Couplings:** J is Fisher information, so the
persistent and silent arms' couplings follow round 28 (target first): **w_ii** (item population onto itself)
and **w_iI** (inhibitory pool onto item population i), and **w_Ii** (item i onto the pool); the pilot's J_E, J_I
and section 5's T1/T2 are renamed so in stage 2. Proposed new: **p_rel,i** release probability of item i's
recurrent synapses, **p_0** its resting value (U in Mongillo et al., said once); **x_av,i** available resources
(subscript always, distinct from N7's x_i); **τ_F, τ_D** facilitation and depression time constants (s);
**𝐦^μ** stored pattern μ (bold, page-only; bare m is N5's); **a** coding level (page-only, said once; N4's a is
a size); **o^μ** overlap of a state with pattern μ; **k_on** number of active units kept; **P_mem**, **P_max**
stored count and capacity. The share of a context's active units that an event keeps has no free letter (g and
s N2's, ρ N5's, c N14's): **written in words, "the shared share"**; section 5's g and section 6's g mean it and
become words on the page. Words: the hand rule ("no delay activity, no memory"), the delay decoder, the ping decoder, the wipe,
the distractor, the lookup, direct store, dense / sparse expansion, fresh random code, the blend, the category
copy, nearest item, focused / interleaved, small-store replay, own-answer replay, the hybrid, the fast store, the
slow learner, palimpsest, blackout.
Block "Proposed by row 33" to be added to neuro-terms.md with the world (done with this design).

## 12. Prerequisites, links and topic notes

Prerequisites (exact catalogue titles, as listed): Plasticity, Sensory Systems & Motor Systems; Neural Population
Dynamics & Latent-State Models; Modern Hopfield Networks; Firing-Rate Models and Recurrent Network Dynamics: E/I
Balance and Attractors. **Proposed addition** (coordinator): Hebbian Learning & Synaptic Plasticity (covariance
rule and bounds used throughout); Backpropagation & Automatic Differentiation linked, not added.
Links in (to request in stage 2): hebbian.jsx closing (exists, says "(planned)"), neuro-popdyn.jsx closing
(exists, "(planned)"), ratenet.jsx §8 (switch and attractors → memory), modern-hopfield-networks.jsx (biology).
Links out: Biologically Plausible Learning Rules (planned), Neuromorphic Computing (planned), Modern Hopfield
Networks, Neural Oscillations & Attention in the Brain, DQN & Rainbow Extensions (replay), Meta-Learning for
Continual Learning, Catastrophic Forgetting (planned), MANN, NTM.
Topic notes: none for this topic (docs/teaching/topic-notes/, 27 Dec).

## 13. Claim ledger (how each source was read)

| claim | source | how read |
|---|---|---|
| 288 cells, 87 with delay activity, mostly directional; oculomotor delayed response | Funahashi, Bruce & Goldman-Rakic 1989, J Neurophysiol 61:331 | Europe PMC abstract via fetch tool (paraphrase; fragments to be re-read for quotation in stage 2) |
| memory in "calcium-mediated synaptic facilitation"; low refresh, robust | Mongillo, Barak & Tsodyks 2008, Science 319:1543 | Europe PMC abstract [para]; parameter values not yet read |
| unattended item returns to baseline, TMS reactivates it while relevant | Rose et al. 2016, Science 354:1136 | Europe PMC abstract [para] |
| ping decodes item without delay activity; cue to forget erases it; coding predicts behaviour | Wolff, Jochim, Akyürek & Stokes 2017, Nat Neurosci 20:864 | Europe PMC abstract [para]; PMC5446784 full text to read in stage 2 |
| NMDA-dominated recurrence, inhibition dominating; robust to distractors with neuromodulation | Compte, Brunel, Goldman-Rakic & Wang 2000, Cereb Cortex 10:910 | Europe PMC abstract fragments |
| "limited to four items for most people"; capacity scales with depression time constant | Mi, Katkov & Tsodyks 2017, Neuron 93:323 | Europe PMC abstract fragments |
| about four colours or orientations; objects, not features | Luck & Vogel 1997, Nature 390:279 | Europe PMC abstract fragments |
| "correctly yields an entire memory from any subpart of sufficient size" | Hopfield 1982, PNAS 79:2554 | Europe PMC abstract fragment (full text PMC346238 to read for any capacity figure) |
| overlap, error probability, C_store 0.105 at P_error 0.001, 0.138; low-activity patterns, centred weights | Gerstner, Kistler, Naud & Paninski, *Neuronal Dynamics* §17.2 online | fetched 27 Dec via the tool [para]; to be re-read for quotation |
| CA3 "single autoassociation network"; dentate system "particularly during learning"; backprojections reinstate | Treves & Rolls 1994, Hippocampus 4:374 | Europe PMC abstract fragments |
| small shape changes shift DG; larger changes recruit new CA3 populations | Leutgeb, Leutgeb, Moser & Moser 2007, Science 315:961 | Europe PMC abstract fragments |
| "learning of each item is gradual and interleaved…"; "permits rapid learning of new items" | McClelland, McNaughton & O'Reilly 1995, Psychol Rev 102:419 | Europe PMC abstract fragments |
| neocortical learning "can be rapid for information that is consistent with known structure" | Kumaran, Hassabis & McClelland 2016, Trends Cogn Sci 20:512 | Europe PMC abstract fragment |
| "hierarchical differentiation of concepts" | Saxe, McClelland & Ganguli 2019, PNAS 116:11537 | Europe PMC abstract fragment |
| co-active place cells "fire together during subsequent sleep" | Wilson & McNaughton 1994, Science 265:676 | Europe PMC abstract fragment |
| MTL "direct the gradual establishment of memory representations in neocortex" | Squire & Alvarez 1995, Curr Opin Neurobiol 5:169 | Europe PMC abstract fragment |
| loss "may depend upon the type of memory assessed"; "for as long as they exist" | Nadel & Moscovitch 1997, Curr Opin Neurobiol 7:217 | Europe PMC abstract fragments |
| bounded synapses "good at storing but bad at retaining"; cascade | Fusi, Drew & Abbott 2005, Neuron 45:599 | Europe PMC abstract fragment |
| Tsodyks–Markram synapse form | Tsodyks, Pawelzik & Markram 1998, Neural Comput 10:821 | Europe PMC record summary only; equations to be taken from a readable text in stage 2 |
| "αc(p) ∼ (p|ln p|)-1" (scaling only, no constant) | Tsodyks & Feigel'man 1988, EPL 6:101 | iopscience abstract page, fragment, 27 Dec (stage 2) |

**Source log.** No refusal or bot check so far (all reads through the Europe PMC REST search and
neuronaldynamics.epfl.ch). The fetch tool limits verbatim text; quotations above are its fragments, marked
[para] where only paraphrased, and are re-read in stage 2 before printing.

## 14. Open questions for the design review

1. **Scope.** Three movements (hold, recall, know) plus capacity/forgetting on one page, three main
   experiments and two demonstrations. Accept, or move E-cap / E-forget into a marked deeper part?
2. **E-cons** (temporally graded loss after removing the fast store) is not piloted. Pilot in stage 2 and print
   as a demonstration, or drop it and state the consolidation theories with their sources only?
3. **WM-L2 is close to true by construction** (a wipe removes activity; facilitation is untouched). Kept as a
   printed check, not a result. Acceptable?
4. **The lookup wins every recall comparison.** The page says so plainly; the networks' value is stated as
   storage by local rules and the biology's constraints, not accuracy. Acceptable framing?
5. **Symbols**: J is Fisher information, so the WM couplings follow round 28's w_ab; the shared share of a
   context has no free letter (g N2, s N2, ρ N5, c N14): proposed in words. Ruling wanted.
6. **Catalogue**: add Hebbian Learning & Synaptic Plasticity as a prerequisite?

DESIGN READY

## Response to design review (round 38), written before the finals were run

1. **Deferred source reads.** Re-read 27 Dec through the Europe PMC REST search; fragments now held verbatim:
   - Mongillo et al. 2008: "calcium-mediated synaptic facilitation in the recurrent connections of neocortical
     networks"; "a mechanism that is metabolically efficient and robust". Parameter values were **not** readable
     (Science full text not reached): τ_F 1.5 s, τ_D 0.2 s, p_0 0.2 stay **[choice]**, no attribution (1b).
   - Rose et al. 2016 (PMC5221753 noted, abstract only): "drops to baseline when attention shifts away"; "produced a
     brief reemergence of the item"; "only when the item was potentially relevant later in the trial".
   - Wolff et al. 2017: "By 'pinging' the brain during maintenance"; "memory-item-specific information is decodable
     from the impulse response"; "the strength of hidden-state coding predicts the accuracy of working-memory-guided
     behavior".
   - Funahashi et al. 1989: "Recordings were obtained from 288 neurons in the prefrontal cortex"; "87 showed
     significant excitation or inhibition of activity during the delay period"; "Delay period activity was classified
     as directional for 79% of these 87 neurons". The opening's paraphrase ("87 fired in the delay") was wrong in
     kind (excitation **or inhibition**) and is corrected in section 1.
   - Neuronal Dynamics §17.2: "we find a storage capacity of C_store = 0.105" (error probability 0.001), the 0.138
     avalanche limit, "where a is the mean activity of the stored patterns", "a standard choice is b = a which leads
     to symmetric weights and to a high memory capacity". Used only for the reminder of the dense case.
   - Mi et al. 2017: "limited to four items for most people"; capacity estimated to "scale with characteristic time
     of short-term synaptic depression relative to synaptic current time constant". One mark: [source, abstract
     fragments].
   - (c) Tsodyks & Feigel'man 1988, iopscience abstract page: "we obtain αc(p) ∼ (p|ln p|)-1". **Scaling only, no
     constant.** T5 now prints P_max/N ∝ 1/(a_code ln(1/a_code)) as a shape with this source, and no constant: the
     pilot's comparison with 1/(2a ln(1/a)) is withdrawn. Practice 5 is rewritten to need only the scaling (a ratio
     between two coding levels at large N).
   - (d) Marr removed (section 3 §5 and the ledger). (e) The synapse equations are marked **[ours: the form used
     here]**; Barak & Tsodyks 2007 (PLoS Comput Biol, read 27 Dec) describes the same variables in words ("is
     facilitated every time a spike arrives, and decays to its baseline level, U"; resources "utilized by each spike
     in proportion to u and recovers to its baseline value of 1"), which is cited as the description, not the
     equations. (f) Hopfield 1982: abstract fragment only; nothing more tried.
2. **Scope.** Section 7 (E-cap, E-forget, D14, F-cap, F-forget) moves to a visible part "Deeper: capacity and
   forgetting" after the answer. The main line keeps one paragraph (end of §6): capacity rises as coding level falls,
   unbounded weights black out, bounded weights keep the newest, with a link. Consolidation theories (Squire &
   Alvarez, Nadel & Moscovitch, Wilson & McNaughton) move to §9 beside complementary learning systems.
3. **Grid edge.** If any seed's P_max at a_code 0.02 reaches 4,000, the page prints "≥ 4,000 (grid edge)" and CAP-L1
   reads monotonicity on values inside the grid only. No widening after the finals.
4. **E-cons dropped.** Marked so in section 6; no program, no figure.
5. **The lookup.** The page says plainly that the lookup recalls best everywhere; the networks' contribution is stated
   as what they compute (completion and generalisation by local storage rules); no sentence says the brain stores
   events so *because* of locality.
6. **Symbols.** w_ii, w_iI, w_Ii (T1, T2, D4 renamed); **a_code** for coding level everywhere; **μ_i**, **θ**, **k_R**
   for T1's input, threshold and slope; the shared share in words also inside T6 ("P_ctx × (shared share)²").
7. **Readout drawing.** New **D6b, the recording readout** (before F-delay): four populations → 20 Poisson cells each →
   80 counts in a window (300 ms before the ping / 100 ms from ping onset) → class means from training trials →
   nearest-mean decision; the delay decoder labelled "the hand rule's reader".
8. **Small items.** (a) WM-L2 printed as a check by construction. (b) T4 says the two-line estimate gives
   P_max ∝ N/a_code and that the extra ln(1/a_code) comes from the recall-threshold tail, stated with Tsodyks &
   Feigel'man's scaling (read) and not derived. (c) D8 carries no cell counts. (d) "(planned)" marks checked against
   the page files at build time.
Catalogue: Hebbian Learning & Synaptic Plasticity added by the coordinator.

## Finals (27 Dec 2026), as judged by public/learn-code/memory-models/judge.py

Lines (judge.stdout.txt): **WM-L1 passed** (silent at 1.5 s: delay decoder 0.255, ping 0.905; persistent 1.000 /
1.000); **WM-L2 passed** (check by construction: wipe, persistent ping 0.255, silent 0.920); **WM-L3 passed**
(ping below 0.6 at 2.75 s for τ_F 1.5 s and 4.45 s for 3 s; ratio 1.617, near the lower end of [1.6, 2.4]);
**L-dt passed** (largest change 0.045); **EP-L1 passed** (sparse − direct 0.881 [0.863, 0.899]); **EP-L2 passed**
(sparse − dense 0.187 [0.119, 0.255]); **EP-L3 passed** (lookup 1.000 in all 8 settings); **CAP-L1 passed** (150,
200, 400, 800, 1,600 at a_code 0.5 … 0.02, every seed identical; the grid edge 4,000 was not reached, so no "≥");
**SEM-L1 FAILED** (focused median 0.250 < 0.30; interleaved 0.000; focused damage > 0 in 10 of 10 seeds, 0.083 to
0.833); **SEM-L2 passed** (network 0.50, lookup 2.00; category copy 0.00 and nearest item 0.00 beat the network, as
planned to be printed); **SEM-L3 passed** (own answers below focused in 10 of 10); learning-rate check: verdicts
unchanged (focused 0.083, interleaved 0.000, haddock 0.50 at lr 0.05).
Changes before the finals, stated on the page: the τ_F = 3 s delays extended to 5 and 7 s (the 1.5 s arm got the
same grid), so that the 60 % crossing lies inside the grid for both; E-EP grid as cut in section 6 (8 settings).
Processor time: pilots ≈ 1.9 min; finals ≈ 6.5 min (wm 5 × 15 s, ep 10 × 8 s, sep + lab 76 s, sem 10 × 4.5 s +
3 × 9 s, cap 3 × 5 s, forget 3 × 20 s); practice checks and lab checks ≈ 1 min; one unqueued start of the wm loop
(about 1 processor minute, stopped by pid, outputs discarded and rerun in the queue). Total ≈ 10.5 of 20 minutes.
Seen after the final runs: focused learning broke beef's and cheesecake's "is served" most often (7 of 10 seeds),
tomato soup's in 4; printed on the page as an observation.
Practice 6 (fish soup, seed 3391): no damage under focused learning; the solution says so.
Ledger addition (stage 2): Barak & Tsodyks 2007, PLoS Comput Biol 3:e35, online text read 27 Dec (journals.plos.org):
the two synaptic variables described in words (quoted on the page); its equations are images and were not read.

## Drawing plan (full pass, Dec 2026)

Every object, device, structure, process, setup and relationship the page names; for each, the kinds of
view it needs (of the 11: thing itself, cut-away, zoom levels, process step by step, system in context,
flow, timeline, scale, comparison, map of relations, data plot), what shows it now and what was added.
Rows marked **[maths/data]** are equations or measured plots and do not stand in for a drawing of a thing.

| object or process | views it needs | drawing now | added in this pass |
|---|---|---|---|
| the waiter's three memories (analogy) | comparison | WaiterFigure (three panels) | none (an analogy; kept) |
| three tasks and the regions taking part | system in context, map of relations | TaskMapFigure: task columns over BrainLateral with tinted regions | none |
| the delayed-response experiment: monkey, screen, fixation, 8 places, electrode in prefrontal cortex | thing itself / setup, process step by step | none (only the timeline) | **DelaySetupFigure**: Macaque facing a screen (side view), Microwire in the frontal head, the screen face (Monitor) with fixation cross, 8 places, the cue and the saccade arrow |
| one trial and a delay cell's spikes | timeline | DelayTrialFigure | none |
| the persistent circuit as cells in cortex | thing itself, zoom levels (cells → populations) | none (discs only) | **CortexCircuitFigure**: CortexSlab, four Pyramidal cells in II/III (two amber, item 2) with mutual collaterals, one Basket cell whose blue axon wraps all somata |
| the four-population model with one pool | map of relations | CircuitFigure (discs, rates from the page's model) | none |
| the facilitating synapse: bouton, vesicles, residual Ca²⁺, cleft, spine; p_rel and x_av over time | thing itself, timeline | SynapseFigure (Synapse kit + two traces) | none |
| one silent trial | timeline **[data: page's model]** | SilentTrialFigure | none |
| the recording readout: 20 Poisson cells per population, window, counts, nearest mean | process step by step (a traced trial) | ReadoutFigure was sentences in boxes | **ReadoutFigure redrawn**: rasters of 3 cells per population, the two windows shaded, the ping window's counts as bars, the four item means with distances, nearest named (an invented trial computed by the page) |
| delay and ping readers against delay | **[data]** | DelayResultFigure | none |
| the three probes (ping, wipe, distractor) | timeline | ProbesFigure | none |
| the probes used in people: EEG cups, flash (Wolff), TMS coil (Rose) | thing itself / setup | none | **HumanProbeFigure**: HeadLateral with ScalpElectrode cups, a side-view screen with the flash, and a figure-of-eight coil (new kit part TmsCoil) with its two winding currents |
| distractor sweep | **[data]** | DistractorFigure | none |
| covariance weights and one k-winners step | process step by step, data structure | StoreFigure | none |
| the hippocampal circuit (DG, CA3, CA1, EC, perforant, direct, mossy, recurrent, Schaffer, output) | thing itself (section), flow | HippocampusFigure (kit Hippocampus, real routes) | leader of "perforant path" moved to the start of the solid line, clear of the dashed direct path |
| storage and recall paths | comparison, flow | two text boxes under the section | **redrawn** as two small copies of the section, the paths in use bright and the rest faint |
| events in a context | data structure | EventsFigure | none |
| the blend | relation (two overlaps) | BlendFigure | none |
| the separation stage: random projection, mean subtracted, k most driven kept | process step by step (traced example) | none (only the curve) | **ExpansionFigure**: 16 → 40 units, one unit's random weights drawn, inputs sharing 4 of 5 become codes sharing 2 of 4 (computed by the page; median over 40 weight draws printed) |
| separation curve, recall per arm, recall lab | **[data]** | SeparationFigure, EpisodicResultFigure, RecallLab | none |
| the semantic network, the menu tree, the learned distances | map of relations, **[data]** | SemanticNetFigure, MenuTreeFigure, RepresentationFigure | none |
| five schedules | comparison | SchedulesFigure | none |
| complementary learning systems: hippocampus as fast store, neocortex as slow learner, replay | system in context, flow | ClsFigure was two boxes | **ClsFigure redrawn** on BrainLateral: hippocampus dashed on the inner temporal lobe, replay arrows to three cortical sites, new event in, answers out, the hybrid named |
| interference result, focused damage over epochs | **[data]** | InterferenceFigure, ForgetFigure etc. | none |
| capacity, bounded weight, forgetting | **[maths/data]** | CapacityFigure, BoundedFigure, ForgetFigure | none |
| the engineer's decision chain | map of relations (decision chain) | DecisionFigure | none |
| replay in rats (Wilson & McNaughton) | one quoted sentence | none | none needed (named once, not explained as a mechanism) |

Source access in this pass (29 Dec 2026): Barak & Tsodyks 2007 read in full on PMC (PMC1808024) through Claude in
Chrome; its J-versus-1/U result is now on the page (section 4). Mongillo, Barak & Tsodyks 2008 stays unread beyond
its abstract (science.org registration wall; the supplement is a file download): named in Technical references with
what it would have checked; τ_F, τ_D and p_0 stay [choice]. Every source tag now names its source and links to its
entry; Technical references became one entry per source. Links (29 Dec): the 19 entries that had none now link to
their DOIs, each resolved on doi.org and its title matched on Crossref (fetch); no source was newly read for this.
