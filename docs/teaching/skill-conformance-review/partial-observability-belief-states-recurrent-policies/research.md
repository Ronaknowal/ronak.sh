# Partial Observability, Belief States & Recurrent Policies: stage 1 design

Topic id `partial-observability-belief-states-recurrent-policies`, row 9 of the Reinforcement Learning module, level intermediate, depth core. Design only, 24 December 2026: no lesson file, lab or published program exists. Port 7509, build folder `dist-pomdp`, file `pomdp.jsx`, programs `public/learn-code/pomdp/`, CSS prefix `pom-`. Author record, not an independent review.
Pilot code: `<scratchpad>/pomdp-design/` (`fog2.py` world, exact solver and window solver; `hand.py`, `extra.py`, `wrong.py`, `gru.py`, `pilot.py`, `replay.py`, `practice.py`, `prac2.py`, `replay0.py`, `road.py`, `stuck.py`). Python 3.12, NumPy, SciPy 1.16, torch 2.6, processor only.

## 1. Question, main idea, opening

**Title:** keep. It names the problem, the exact answer and the learned answer.
**Question:** the same thing is in front of you as yesterday. Why can the right act be different, and what must an agent carry with it to know?

**Opening (plain visible paragraph before section 1).** Two swing bridges cross a river. Exactly one is open. A courier stands at a signal lamp in the fog, behind a barrier that lifts after the third look. The third look shows *north*, and the barrier lifts: now the courier must ride. One courier rides north. Another, on another day, sees the same flash from the same spot and rides south. Both are right. What did the second courier know?

Answer, end of section 3: the first had seen only fog before, the second *south, south*. The chance that north is open is 0.75 for the first and 0.35 for the second. (The barrier is needed: a courier free to leave would have ridden south after the second flash. From section 3 on there is no barrier.)

**Main idea.** An observation is what reaches the agent; the state is what decides the future. When they differ, the agent needs a summary of its history. The best possible summary is the belief, the chance of each hidden state given everything seen and done. The belief is itself a Markov state, so everything learned about MDPs applies to it. A recurrent network is a way of learning a useful summary when the model that the belief needs is missing.

**Outcomes**
1. Separate state, observation and history in a described task, and show two histories with one observation and different best acts.
2. Update a belief by hand for one act and one observation, and say what each half of the update does.
3. Prove that the belief is a Markov state, and name what the proof needs.
4. Compute the best value over beliefs on a two-state problem, draw it, and read from it when looking again is worth its cost.
5. Predict when a window of recent observations is enough and when it cannot be.
6. Train a recurrent policy from its return alone, and compare it with the exact value.
7. Say what a hidden vector is and is not, and what a filter needs that a recurrent policy does not.
8. Choose the starting memory when training on a piece of an old episode.

## 2. Scope and overlap

**Blueprint (cross-domain-expansion.js) as minimum scope.** Two hidden states, one observation: sections 1, 2. History to tell them apart: 1, 3. Bayes update: 3. Filtering against learned recurrence: 7, 8. Sensor ambiguity: lab A, section 8. Hidden-state and belief timeline with readings revealed or hidden: figure 3, lab A. Small partially observed navigation task: practice 6, plus the ride to the fork in section 6. Both misconceptions: 6 and 8. Review focus (simulator truth apart from what the agent can use): in the program, `info["open"]` holds the truth, no policy receives `info`, and a test proves it. **Added:** the proof of the Markov property, value over beliefs, replayed pieces.

| Neighbour | What it teaches (read 24 December) | Decision |
|---|---|---|
| MDPs, Bellman Equations & DP (planned, 1; design read) | Markov property, `v_h` with h steps left, backward recursion; a blank light with 0.8 and 0.3 as a first belief; the value of news before and after an act | Use its `v_h` and its recursion. It leaves the update to us. Our world, numbers and pictures differ |
| Hidden Markov Models (published), section 3 "Filtering and forecasting without keeping the whole past" | the filter for a chain nobody acts on | Link as the same calculation. New here: an act chooses the transition row, and the filter feeds a decision. No smoothing, Viterbi or Baum-Welch |
| Probability Distributions & Bayes' Theorem (published), sections 2, 3 | Bayes; when evidence is new | One-line recall; link for "do not count one reading twice" |
| Stochastic Processes (published), section 2 | a coarse report can destroy the Markov property | Link |
| Dialogue Systems (published), sections 5, 6 | a worked confirm-or-ask policy over four beliefs | Link as a use. Lines against a belief appear there; ours come from a recursion |
| Decision Theory (published), section 7 | information is worth something only if it can change the act | Recall in section 5 |
| RNNs, LSTMs & GRUs (published), sections 1, 4, 6 | GRU, carry/detach/reset, stale cached state after a weight update | Link. We do not derive a GRU. New here: the output is an act, and pieces come from an old policy |
| RL Environment Contracts (planned, 7; design read) | reset/step, time left as a hidden quantity | Link. Our look counter is a small second example, one sentence |
| Exploration vs Exploitation (planned, 4; design read) | bandit beliefs | One sentence: a bandit with a prior is this problem with a hidden state that never moves |
| Monte Carlo & TD (planned, 3) | hidden arrival makes TD wrong | One sentence and link |
| Bayesian Robot Localization, Sensor Fusion & Observability; PID Control, Kalman Filters & State Estimation (robotics) | continuous filters, sensor fusion | One sentence each: same two halves with other shapes |
| DQN (10), policy gradients (12), R2D2 (20) (planned) | networks that learn values; sampled gradients; recurrent replay | See 5.F and 5.G. No Q-network, no policy-gradient estimator here |
| Model-Based RL (planned, 22) | learned world models | One closing sentence |

Search of published topic files: only dialogue-systems and survival-analysis mention POMDPs or belief states; neither teaches them. No topic note exists for this id. The MDP note ("explain when beliefs must become the state") is resolved by row 1 plus sections 3 and 4 here.

**Prerequisites (exact titles).** From the blueprint: "MDPs, Bellman Equations & Dynamic Programming" (planned); "Probability Distributions & Bayes' Theorem". **Propose adding "RNNs, LSTMs & GRUs"** (published): sections 7 to 9 use a GRU and backpropagation. Helpful: "Hidden Markov Models: Infer the Process Behind a Sequence". Value iteration, Q-learning and TD are not needed.

### Coverage against the canonical treatment

Kaelbling, Littman and Cassandra (1998) is the reference a practitioner names first; Sutton and Barto 17.3 is the module's own book.

| Idea there | Here |
|---|---|
| state estimator plus policy (their figure 2) | figure 4, section 4 |
| most probable state is not enough | section 4, with numbers |
| belief update, belief MDP, sufficiency | sections 3, 4 |
| policy trees, lines, convex upper surface, pruning | section 5 |
| witness algorithm; infinite horizon | not taught; the fact that infinitely many pieces may be needed, one deeper sentence |
| tiger problem | credited as the ancestor of our world; one paragraph in further learning |
| plan graph (a small machine that counts) | one deeper sentence: a finite memory can be a complete best policy |
| history, state-update function, k-th order history (Sutton and Barto) | sections 2, 6, 7 |
| predictive state representations | one deeper sentence with link |
| Sutton and Barto's own doubt ("we do not recommend it as an approach to artificial intelligence") | said in section 7 in our words: the model it needs is the weak point |
| cost: curse of history; PSPACE-complete | section 5, deeper |

Left out, with reason: particle filters and tree search over beliefs (one sentence; localization lesson and row 30); continuous beliefs (Kalman); posterior-sampling and meta-RL views (named once); average reward.

## 3. The worked world: two bridges

Our own world, in the family of the tiger problem; the page says so and says how it differs (the hidden state moves, the lamp can show nothing, looks are limited). Constructed, not data.

- **Hidden:** which bridge is open, north or south; 1/2 each at the start. After every step they swap with chance 0.05.
- **Lamp:** shows the open bridge with 0.45, the wrong one with 0.15, only fog with 0.40. So a visible flash is right 3 times in 4.
- **Acts at the lamp:** *wait* (reward -1, one more reading), or *leave*. At the river: *north* or *south*: +30 if open, -30 if closed, **terminated**. At most 8 readings; after the eighth the courier must leave.
- **Road:** d further steps from lamp to river, reward -1 each, nothing to see, swaps go on. Sections 1 to 5 have d = 0, so leaving and choosing are one act. Section 6 moves the lamp back, d = 3.
- gamma = 1, allowed because the horizon is fixed. Observations: lamp north, lamp south, fog, road, river. The count of looks is *not* shown; an agent that wants it must count.

**Exact numbers (all recomputed at build).** P(north open) after readings (N, S, F = fog):

| N | NN | NNN | N F N | N then five F | S N | S S N | S S S N |
|---|---|---|---|---|---|---|---|
| 0.7500 | 0.8878 | 0.9440 | 0.8763 | 0.6476 | 0.5323 | 0.3480 | 0.2508 |

Hand trace used in the text: from 0.75, wait. *Move:* 0.75 x 0.95 + 0.25 x 0.05 = 0.725. *Weigh* a flash N: 0.725 x 0.45 = 0.32625 and 0.275 x 0.15 = 0.04125, sum 0.3675 (the chance of that flash), belief 0.8878. Fog: both weights equal, so 0.725 stays.

**One more look?** From 0.75: leave now 15; one look, then leave 13.40. So a single look is not worth its price. With three or more looks left, waiting is worth 15.94: a look pays only if it can be followed by another. This is the section's surprise and it corrects the rule "look once more only if one look pays".

| h, looks left | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| v_h(0.5) | 0 | 8.00 | 11.20 | 12.48 | 13.56 | 14.46 |
| wait while P(north) is between | never | 0.292, 0.708 | 0.251, 0.749 | 0.226, 0.774 | 0.209, 0.791 | 0.196, 0.804 |
| lines on the upper edge | 2 | 4 | 8 | 14 | 30 | 54 |

The line counts and limits come from a grid of 4,001 beliefs in the pilot (100,001 for the limits); the build finds them by exact comparison of lines and replaces them if they differ.

**The ladder of memories (exact; expected return before the first reading).**

| What the policy keeps | lamp at the river, d = 0 | lamp 3 steps back, d = 3 |
|---|---|---|
| nothing, not even the lamp | 0 | -3 |
| last observation (best rule) | 14.32 | -2.82 |
| last 2 | 15.19 | -2.53 |
| last 3 | 16.38 | -2.50 |
| last 4 | 16.80 | 8.22 |
| last 5 | 16.97 | 8.35 |
| last 6; last 7 | 17.04; 17.06 (17.061 against 17.065) | 8.43; 8.47 |
| belief, exact best | **17.06** | **8.50** |
| told the truth at the lamp | 30 | 18.87 |

- Mean readings used by the best policy: 4.54 and 4.41.
- "Best rule" is certified: the best deterministic rule for each window, found by a mixed-integer program (HiGHS, reported gap 0 or below 1e-4) over all 9,840 histories. A window of 8 gives 17.0646, the exact best, as it must. A gradient search over rules that may use chance, 6 starts each, never beat it (windows 1 to 5 at d = 0, 1 to 3 at d = 3). That is a search, not a proof, and the page says "best fixed rule".
- Why -2.82 and not -3 with one observation at d = 3: *when* the courier leaves already carries a little information. One sentence, marked deeper.
- A plain rule: leave when surer than 0.76 earns 16.96; 0.80, 16.92; 0.85, 16.84; 0.90, 14.27. So a filter with a fixed cut comes within about 0.1 of the best, and an over-careful one loses.

## 4. Concept ladder

C = first-pass route, D = deeper, always visible.

| # | Section | Needs | Adds | Leads on by asking |
|---|---|---|---|---|
| 1 C | **The same flash, two right answers** | expected reward | the bridges, the lamp, two histories with the same last flash and opposite best acts | What was missing from the flash? |
| 2 C | **State, observation, history** | S_t, A_t, R_{t+1} | O_t; history = everything seen and done; the chain S -> O with acts; POMDP named, with its extra two parts; other hidden things: speed in one picture, a user's aim, a worn part, time left | The history always suffices, but it grows. Can it be squeezed? |
| 3 C | **Carry a belief: move, then weigh** | Bayes; HMM link | b(s); the two halves traced; fog; the formula; code of six lines; opening answered | A belief is a number about a hidden thing. May we plan with it as if it were a state? |
| 4 C, proof D | **The belief is a state** | 3, Markov property | next belief and expected reward depend on the past only through b and the act; the agent as filter plus rule; why the likeliest state alone is not enough | If it is a state it has a value. What does that look like? |
| 5 C, end D | **What a belief is worth** | v_h and its recursion | two lines for two crossings; the look adds lines; the upper edge; wait region; looking pays because it can change the act; D: why convex, how many lines, cost | This needs the exact model. What can be done with less? |
| 6 C | **Remember the last few** | 5 as the yardstick | windows; ladder at d = 0; then the lamp 3 steps back, windows 1 to 3 fail; D: when a window is exactly enough, and when chance helps a rule without memory | How can memory have no fixed length? |
| 7 C | **Learn what to keep** | GRU, backpropagation | recurrent policy: h_t = f(h_{t-1}, O_t, A_{t-1}); training on the exact expected return; result against the ladder; long road: most direct runs stop at one flash, short road first repairs it | It scores well. Does it hold the belief? |
| 8 C, probe D | **Belief or habit?** | 3, 7 | what is and is not in the hidden vector; the filter with a wrong model; which to use | Real training cannot list every history. It replays pieces. Then where does the memory start? |
| 9 C | **Starting in the middle** | 3, 7 | zero start, stored state, burn-in, by hand with beliefs; then the network | |
| 10 C | **Choose a memory** | all | table by what is known (model, length of memory, data); checks; leaks of the hidden truth; where this leads | Practice |

First pass: 1 to 7 without the parts marked deeper, then 9 up to its first drawing and the table in 10.

**Misconceptions met:** the observation is the state (1); the last reading is the best evidence (1, 3); fog tells nothing, so nothing changes (3: the *move* half still acts); track the likeliest state and act on it (4); look once more only if one look pays (5); stacking restores the Markov property (6); more memory always helps (6: 16.80 to 17.06 is small; d = 3 needs exactly the fourth); the hidden vector is a belief (8); a longer burn-in replaces a stored state (9).

## 5. The points to settle

**A. Observation versus state.** A state is any summary for which the next observation and reward, given the act, do not depend on the earlier past. The environment has one (the open bridge). The agent does not see it. The full history is always one for the agent. Three words kept apart on the page: *hidden state* s, *observation* o, *agent's memory*. The network's memory is written **h_t**, always with its time index, as rl-terms.md rules; plain h stays the number of looks left. The page says this once, where the network first appears.

**B. The update.** With Z(o | s') for the chance of observation o once in s':
 move: b_bar(s') = sum over s of P(s' | s, a) b(s); weigh: b'(s') = Z(o | s') b_bar(s') / sum over s'' of Z(o | s'') b_bar(s'').
Conditions: the model is right; the reading depends only on the state just entered (and, in general, on the act; Kaelbling and others write O(s', a, o)); given the states, readings are independent of each other. If the reward itself carries news, it must be weighed too: the page says so once. Ours arrives only at the end.

**C. Why the belief is a Markov state (section 4).** Three steps, each with its picture.
1. *Reward.* E[R | history, a] = sum of b(s) r(s, a). Only b enters.
2. *Next observation.* P(o | history, a) = sum over s' of Z(o | s') b_bar(s'). Only b and a enter, because P and Z do not look further back.
3. *Next belief.* Given b, a and o it is fixed by the update. So its chances are those of o.
Hence the chance of the next belief and reward, given the whole history and a, equals that given b and a. Sufficiency: by the finite-horizon induction of MDPs section 4, no rule that uses the full history does better than a rule on (b, looks left). Needs: known P and Z, the starting belief, and an agent whose acts depend on the hidden state only through its history.
Counterexample for "the likeliest state is enough": after N the likeliest is north with 0.75; after NNN it is north with 0.94. With five looks left the best acts are wait and leave.

**D. Value over beliefs (section 5).** With no looks left: north is worth 60b - 30, south 30 - 60b, b short for b(north). One look left: a plan is "wait, then an act for each of three readings", 2^3 = 8 plans, each a straight line in b because an average over a fixed plan is linear in the starting chances. The best value is the upper edge of all lines, hence never bends down (convex). Meaning: certainty is worth more than the average of what it replaces, 30 at the ends against 0 in the middle. Traced at b = 0.5: 0.3 x 15 + 0.3 x 15 + 0.4 x 0 - 1 = 8.
Naive count of plans grows as (plans)^(readings); pruning keeps 2, 4, 8, 14, 30, 54. For scale: after 8 readings there are 6,561 sequences, and in our world each gives its own belief, so the belief saves storage, not cases. General hardness cited, not proved.
Conditions: finite states, acts and observations, finite horizon. With an infinite horizon the discounted value stays convex but may need infinitely many lines.

**E. Fair ladder (section 6).** The four policies asked for are scored on one scale, exactly and without sampling: every one of the 9,840 reading sequences is listed with its chance. No interval is needed for windows and belief; only the network differs from run to run. All policies get the same observations. None is told the look count.

**F. Training the recurrent policy without deep RL (section 7).** Decision: the world is small enough to compute the expected return itself. For given weights, run the GRU along every reading sequence, multiply the chances of its own waits, and add up reward times chance. That number is a smooth function of the weights, so ordinary backpropagation raises it: loss = minus the expected return. The reader already owns every piece (expected value, GRU, backpropagation, Adam).
Said plainly on the page: training uses the *chances* of the world, as a planner does, but the policy never receives the hidden state, the belief or the model; at run time it sees observations only. On a real task the sum cannot be listed. It is then estimated from sampled episodes, by Policy Gradient Methods or by a value network, DQN & Rainbow Extensions (both planned). So this section tests what a recurrent policy *can hold and learn from reward*, not how many episodes learning takes.
Rejected: copying the exact belief policy (that is imitation, row 26, and presupposes the answer); random search on weights (honest but noisy, teaches a method nobody here uses); a recurrent Q-network (rows 10 and 20).

**G. Replayed pieces (section 9), as an idea.** Section 7 always starts at the first observation. With long episodes, programs keep old episodes and train on short pieces cut from them. The piece starts in the middle; what should the memory be?
First with beliefs, by hand and exactly. True belief at the cut after N N N: 0.944. Zero start means 0.5.

| readings replayed first (burn-in) | 0 | 1 | 2 | 4 | 6 | 8 |
|---|---|---|---|---|---|---|
| mean gap to the true belief, at the lamp | 0.444 | 0.340 | 0.264 | 0.161 | 0.099 | 0.061 |
| the same, on the empty road | 0.444 | 0.400 | 0.360 | 0.291 | 0.236 | 0.191 |

Reading: at the lamp new evidence corrects a wrong start. On the road the gap shrinks only by the factor 0.9 per step, because the *world* forgets; the piece itself teaches nothing. If the bridges never swapped, the road gap would stay 0.444 for ever. So burn-in helps when the piece holds the evidence again; a stored state helps when the evidence came before the piece. A stored state has the opposite weakness: it was written by older weights.
Then the same with the trained network (program `replayed_pieces.py`): the piece starts on the road; zero start, burn-in of 1 to 7 lamp readings, and states stored by earlier checkpoints of the same training run; scored by the exact return of the current weights. Pilot, one run (seed 0, the direct run that learned well; full memory 8.470):

| start of the piece on the road | exact return |
|---|---|
| zero | -6.30, worse than riding blind (-3) |
| burn-in of 1, 2, 3, 4, 7 lamp readings | 8.22, 8.33, 8.40, 8.43, 8.46 |
| state stored by the untrained network (step 0) | -6.30 |
| state stored at step 250, 500 or later | 8.467, 8.470 |

So in this run stale states did almost no harm once the network had learned to remember; only the untrained one's were useless. The page must not claim that staleness hurts here. It shows the danger with step 0 and cites R2D2 for larger systems. A second run stuck at 7.26 shows nothing (one reading of burn-in is already enough), so the build uses the ten runs of arm c and reports the spread.
R2D2 combines both. We name it, say in one sentence what its authors found, and link R2D2, Agent57 & Atari-Scale RL (planned). No target network, priorities or distributed actors.

**H. Hidden vector against belief (section 8).** The claim is limited to what we measure. A belief can be read off a vector only if some fixed map from vector to b works on all histories. We fit a straight-line map from h_t to the log-odds of b, weighted by how likely each history is, and score it on the same full list, saying so (there is no held-out set because the list is complete; the map has 17 numbers for 9,840 rows). We report share explained and the largest miss. Pilots, share of the variation of b explained: 0.97 in the two runs near the best (largest miss 0.28 and 0.30); in runs stuck at 7.26, 0.78 to 0.83 when trained directly and 0.61 to 0.98 when started patient. So a run can hold a readable belief and still act poorly, and the share does not rank the policies. No run held the belief exactly. The page's argument does not rest on it: training rewarded only acts, so two beliefs with the same best act need not be kept apart. Lambrechts and others (2022) measured the general tendency: hidden states carry more and more information about the belief over variables that matter, and less about those that do not.

**I. A filter with a wrong model (section 8).** Exact, true world unchanged. Return of the belief policy that *thinks* a visible flash is right with the given chance:

| thinks | 0.55 | 0.60 | 0.65 | 0.70 | **0.75** | 0.80 | 0.85 | 0.90 | 0.95 | 0.99 |
|---|---|---|---|---|---|---|---|---|---|---|
| d = 0 | 14.32 | 14.32 | 17.05 | 17.06 | 17.06 | 17.06 | 17.06 | 16.97 | 16.89 | 14.32 |
| d = 3 | 7.26 | 7.26 | 8.35 | 8.50 | 8.50 | 8.50 | 8.50 | 8.48 | 7.26 | 7.26 |

So moderate errors cost almost nothing here and large ones throw the memory away (14.32 is exactly the last-flash rule). Say "here": this world has two states and a coarse choice. A wrong swap chance matters more on the road: thinking 0.10 instead of 0.05 costs 1.24 at d = 3 and 0.10 at d = 0.

**J. When chance helps (section 6, deeper).** Singh, Jaakkola and Jordan's example: two hidden states, one observation. A pays 1 in the first state and moves on, and costs 1 in the second; B the reverse. Knowing the state earns 1 every time, 10 in total at gamma = 0.9. Any fixed rule earns 1 once and then loses for ever: -8. A coin averages 0. So the MDP fact "some deterministic policy is best" needs the state. One sentence: with the best summary (belief) it holds again.

## 6. Drawings

Black, charcoal, amber; no green. Stable meaning: north amber, south blue, fog grey hatch; true hidden state drawn only in a separate lane marked "the agent never sees this". Every colour has a letter or shape as well. All labels 12 px or more at 390 px with a 32 px font; wide pictures stack.

| Id | Section | Drawing | Job |
|---|---|---|---|
| F1 | 1 | The place: river, two swing bridges, one turned away, lamp post in fog, courier | the world |
| F2 | 1 | Two strips of three readings ending in the same flash, with opposite arrows under them | same observation, two right acts |
| F3 | 2 | Two lanes over time: hidden bridge above, observations below, acts between them; the wall between agent and world | canonical POMDP picture |
| F4 | 3 | One update as areas: two bars (0.75, 0.25), some width crosses over (move), each cut by the lamp's chance (weigh), rest stretched to full width | the update with its numbers |
| F5 | 4 | Loop: world -> observation -> filter -> belief -> rule -> act; the act also returns to the filter | anatomy of the agent |
| F6 | 4 | Three histories that meet in nearly one belief; one fan of next beliefs leaves it | why the past can be dropped |
| F7 | 5 | Belief on a line from south to north: two crossing lines; then the 8 look plans with 2 on the edge; then the edge, wait region shaded | value over beliefs |
| F8 | 6 | A window of 3 sliding along lamp, road, road, river: the last flash falls out | why the window fails |
| F9 | 6, again 7 | The ladder: one axis from blind to told, each memory a mark; d = 0 and d = 3 on separate axes; 7 adds the network runs as dots, one row per arm | the comparison |
| F10 | 7 | GRU unrolled over the strip, two outputs per step (wait or leave; north or south), chance of still waiting shrinking along it | recurrent policy and its training sum |
| F11 | 8 | Read-off from the network's memory against the exact belief, dot size = how likely the history is | belief or habit |
| F12 | 9 | One long strip, a cut piece, three ways to start: empty, stored copy, replayed lead-in with its loss switched off | replayed pieces |

## 7. Labs (four; each computes in the page; no predictions asked)

| Lab | Question | Controls | Shows | Checked contrast and null case |
|---|---|---|---|---|
| A **Belief along the way** (3) | How does each reading move the belief? | tap each of 8 readings: north, south, fog; how often a visible flash is right 0.5 to 0.95; swap chance 0 to 0.5 | belief as a path, the move and weigh halves of the chosen step with numbers | S S N against N. Null: rightness 0.5, or swap 0.5: the past stops counting. Fog only: stays 0.5 |
| B **Is one more look worth it?** (5) | When does looking pay? | belief b by dragging or keys; looks left 0 to 5; price of a look 0 to 5 | lines, upper edge, the best act at b, worth of leaving and of waiting | b = 0.75: leave with 1 or 2 looks, wait with 3. Null: price 5, or certain b |
| C **How far back must you see?** (6) | Which window is enough? | window 1 to 7; road 0 or 3 steps | two real histories of the best policy with opposite acts, what the window leaves of each, the exact return on the ladder | road 3: 3 to 4 jumps from -2.50 to 8.22. Null: at road 0, 6 to 7 hardly moves |
| D **Start in the middle** (9) | When does a lead-in repair the memory? | lead-in 0 to 8; piece cut at the lamp or on the road; swap chance 0 to 0.2 | true belief, repaired belief, mean gap; stored copy as a second mark, written with an older belief about the lamp | road with swap 0: gap never shrinks. Null: cut at the first reading |

Lab C reads the exact returns from the program's saved table (said beside it); the others calculate live. Limits: a flash rightness of 1 with contradicting readings gives chance 0, so the range stops at 0.95. JavaScript is compared with Python on every control value for B and D, all 3^8 strips at the default and 500 random settings for A.

## 8. Terms and symbols to add to rl-terms.md

| Symbol or term | Meaning |
|---|---|
| *history*, hist_t | O_0, A_0, O_1, ..., A_{t-1}, O_t, upright word with index. Sutton and Barto write H_t; H is entropy only in this module |
| Z(o \| s') | chance of observation o once the hidden state is s'. Papers write O(s', a, o) |
| b_bar(s') | belief after the act and before the new observation |
| b | short for b(north) in a two-state world, said once |
| h, v_h(b) | looks left; best value of a belief with h looks left. rl-terms.md limits h to rows 1, 2 and 7: **please extend to row 9** |
| h_t | memory of a recurrent network, always with its time index (already fixed); said once beside h |
| d | road length, local to this lesson. **Clash:** d_pi; never with a subscript here |
| zero start, stored state, burn-in | the three ways to begin a replayed piece |
| hidden state | the world's s only; the network's vector is called "memory" |

## 9. Programs and experiments

Folder `public/learn-code/pomdp/`, each runnable alone, README.md and data-provenance.md, saved verbatim output. NumPy and SciPy; torch for two files; 2 threads, fixed and printed.

| File | Does | Time (pilot) |
|---|---|---|
| `bridges.py` | the world with `reset(seed)` and `step(action)`; truth only in `info`; self-test: hand-traced episode, sampled lamp and swap rates | under 1 s |
| `belief.py` | six-line update; trace of the text; refuses an impossible observation; matches a full Bayes sum over all state paths | under 1 s |
| `belief_value.py` | v_h by lines with pruning; checked against a direct recursion on reachable beliefs | seconds |
| `memory_ladder.py` | best rule per window with `scipy.optimize.milp`; belief policy; blind; told; wrong-model table | about 3 min |
| `recurrent_policy.py` | GRU policy trained on the exact expected return; three arms of ten runs; read-off of the belief | 25 to 30 min as piloted; target 20 |
| `replayed_pieces.py` | the section 9 comparison on saved weights | under 1 min |
| `test_pomdp.py` | exact returns against 200,000 simulated episodes; policy gets no `info`; chances sum to 1; terminated true only at the river | under 1 min |

**Ordinary tool route.** For the update and a solver: pomdp_py (documentation 1.3.5.1 on 24 December 2026; ships a Tiger example) and POMDPs.jl. For windows: `gymnasium.wrappers.FrameStackObservation(env, stack_size, padding_type="reset")`; note that it stacks observations only, not acts, and by default fills the start with copies of the first one. For recurrent policies: `RecurrentPPO` in sb3-contrib (2.9.2), whose documentation stresses passing `lstm_states` and `episode_start` to `predict`. None is installed; each is mapped to our variables and marked **not run here**. `torch.nn.GRUCell` is the library part we do run.

**Recurrent pilots (24 December, choosing seeds only; none of these is a lesson result).** GRU, 16 units, Adam 0.01, gradient clipped at norm 1. Input: the observation only. The previous act is left out because here it is always known (still at the lamp means it waited); the general formula on the page includes it. Exact expected return of the likelier act at each step.

| Trial | Seeds | Result |
|---|---|---|
| d = 0, 1,000 to 1,200 steps | 0 and 1 | 17.04 to 17.05 (exact best 17.06) |
| d = 3 directly, 400 to 1,000 steps | 0, 100 to 104, all Adam 0.01 (seed 7, another step size, 7.26 when it was cut off) | 8.47 once, 7.26 five times |
| the same, output started with a leaning towards waiting (bias 2) | 7, 100 to 104 | 7.26 six times: no help |
| **short road first**: 150 steps at d = 0, then 250 at d = 3 | 7, 100 to 104 | 8.47 to 8.50, six of six |

7.262 is exactly the policy "leave at the first visible flash and remember it" (`stuck.py`). So the network learned to carry one flash along the road, and did not learn to weigh several. This is a finding for the page: *being able* to hold the belief and *learning* to are two things. Why direct training stops there is not settled; the page may offer the reason as a guess only (at d = 0 one extra look alone does not pay either, yet those runs got past it).
The remedy was found after seeing the failure. The page says so, and the final runs use fresh seeds.

**Final runs, fixed now.** Three arms, seeds 2000 to 2009 each: (a) d = 0, 250 steps; (b) d = 3, 400 steps; (c) d = 3, 150 steps at d = 0 then 250 at d = 3. Arms b and c use the same number of steps. Final weights only. Reported by the module's rule (rl-terms.md, Round 3): every run shown, interquartile mean with a 95% bootstrap interval over runs, the interval of the difference c - b, and failed runs, a failure being fixed now as below 8.0 at d = 3 or below 16.0 at d = 0. If all runs of an arm agree, the interval is nearly empty; say that it describes these runs, not every setting. Floors: blind 0 and -3, last observation 14.32 and -2.82. Ceiling: 17.06 and 8.50. The network beats a window only where the interval lies above that window's exact value; windows 6 and 7 are so close that "not settled" is a likely verdict.
Arm c is a teaching aid available only because the world can be built with a shorter road. The page says this.
Time: 51 to 125 s for a d = 3 run on the shared machine, so 25 to 30 minutes for 30 runs there, above the 20-minute target. First job at build: compute the road part once per reading instead of per copy and time it again; if it stays over 20 minutes, ask the reviewer before changing runs or steps. Peak memory 510 to 523 MB, above the small queue's 400 MB, so these go through heavy.sh.
**Real data:** none. The subject is a decision process and its exact answer; no openly licensed log with known hidden states is on this machine. Said on the page.

## 10. Practice (answers stay in their own solutions)

| # | Task | Skill |
|---|---|---|
| 1 | A greenhouse valve is fine or stuck; it can stick (0.1 a day) and never frees itself. The soil sensor says dry with 0.7 if stuck, 0.2 if fine. Start 0.1 stuck. Readings dry, dry, damp: the belief after each | update, one-way transition |
| 2 | Three descriptions (a card game, a thermostat with a slow heater, a chat about a booking): name hidden state, observation, and a smallest summary that suffices | modelling |
| 3 | A colleague's filter skips the move step. Find the symptom on practice 1's readings and say in which worlds the bug is invisible | diagnosis |
| 4 | Three plans with their values at b = 0 and b = 1; draw, find where the best plan changes, and say which one needs no further news | lines over beliefs |
| 5 | A robot policy scores perfectly in the simulator and fails on the real floor. Its input list is given. Find the leak | hidden truth apart from observation |
| 6 | **Main task, navigation.** A lift with a dead display serves five floors. Through the glass only the bottom and top floors look different; the three between look alike. The parcel belongs on the floor just above the bottom one. The lift starts at one of the three middle floors, a move works with chance 0.8, handing over ends the job (+10 right, -10 wrong), each step costs 1, 8 steps. Write the filter, solve it exactly, then find the shortest window that comes close, and explain the difference from the lamp on the road. (A lift, because row 1 has taken the corridor.) | filter, planning, windows |
| 7 | Two logs to train on in pieces: a room thermometer read every minute, and a badge number read once at the door. Choose the start for each and defend it | replayed pieces |

Computed answers (`practice.py`, `prac2.py`): (1) 0.4508, 0.7817, 0.6054. (3) without the move 0.2800, 0.5765, 0.3379; invisible if the hidden state never moves. (4) plans (12, 12), (8, 30), (-10, 40): changes at 0.1818 and 0.6429. (6) 8 steps: exact 5.23; best window of 2 found 5.14 (down to the bottom floor, up one, hand over); best fixed policy on one observation -4.33; with chance, about -1.62. The window-2 value comes from a search with 300 starts; the build lists all rules.
Leak watch: section 6 must not say that a landmark followed by a plain cell can make a window of 2 enough; section 3 must not state when the move step can be skipped; lab A's swap 0 is allowed but its caption must not comment on it.

## 11. Bridges and ending

Opening bridge: MDPs, Bellman Equations & Dynamic Programming assumed that the agent sees the state, and showed one blank light. Here the light is the usual case.
Ending: DQN & Rainbow Extensions (planned) stacks frames, section 6's window. Policy Gradient Methods (planned) replaces our listed sum by samples. R2D2, Agent57 & Atari-Scale RL (planned) builds section 9 into a full system. Model-Based RL (planned) learns the model the filter was given. Bayesian Robot Localization (robotics) filters over places. No wording about position in a module.
Links other lessons should gain: Hidden Markov Models section 3, RNNs, LSTMs & GRUs section 6, Dialogue Systems section 6, Stochastic Processes section 2.

## 12. Claim ledger (all opened 24 December 2026)

| Claim | Source | What was read |
|---|---|---|
| Agent = state estimator + policy; belief update; most probable state not sufficient; belief is sufficient and its process Markov; belief MDP; policy trees; value piecewise linear and convex for a finite horizon, convex but perhaps infinitely many facets otherwise; tiger problem with its numbers | Kaelbling, Littman, Cassandra, *Artificial Intelligence* 101 (1998) 99-134, course copy at people.smp.uq.edu.au | sections 3, 4.1, 4.6, 5.1 in extracted text |
| Finite-horizon value is piecewise linear and convex, first shown | Smallwood and Sondik, *Operations Research* 21(5), 1973 | abstract, through a search listing only |
| Belief as Markov state, eq. 17.9, 17.10; last k observations and acts as approximate state; predictive state representations; the authors' reservation | Sutton and Barto, second edition, 2020 printing, section 17.3, printed pages 467, 468 | read, from the authors' own address over http (incompleteideas.net/book/RLbook2020.pdf). **Useful to rows 1, 3 and 5, which could not open the final edition** |
| A rule without memory: fixed rules can be arbitrarily worse than rules with chance | Singh, Jaakkola, Jordan, ICML 1994, web.eecs.umich.edu | facts 1 and 2 and the figure text; our numbers are our own calculation |
| Curse of dimensionality and curse of history | Pineau, Gordon, Thrun, IJCAI 2003 | abstract, introduction |
| Partially observed finite-horizon problem PSPACE-complete | Papadimitriou and Tsitsiklis, *Mathematics of Operations Research* 12(3), 1987 | abstract as given by a search listing; the publisher refused the page. Cite for that sentence only |
| Recurrent Q-network with one frame per step; sequential and random updates, the latter with a zeroed state; both viable in their tests; flickering screens hidden with chance 0.5 | Hausknecht and Stone, arXiv 1507.06527 | method and flickering sections |
| Zero start, stored state, burn-in; discrepancy measure; stored state more effective than burn-in on that measure, both combined in the end; sequences of 80 with burn-in 40 | Kapturowski and others, ICLR 2019, **anonymous review version** on OpenReview | section 3, appendix on lag. The final version refused access: recheck wording and numbers before quoting them |
| Hidden states come to carry information about the belief over relevant variables, less about irrelevant ones | Lambrechts, Bolland, Ernst, TMLR 08/2022, arXiv 2208.03520 | abstract, introduction, section 4 in part |
| With careful choices, a plain recurrent learner matched or beat specialised methods on 18 of 21 environments (sample efficiency and final performance) | Ni, Eysenbach, Salakhutdinov, ICML 2022, arXiv 2110.05038 v3 | abstract, introduction |
| Transformers extended memory in their tests, to 1,500 steps, but not long-term credit assignment | Ni, Ma, Eysenbach, Bacon, NeurIPS 2023, arXiv 2307.03864 v4 | abstract |
| `FrameStackObservation` signature and padding | Gymnasium observation wrappers page | read |
| `RecurrentPPO`, `lstm_states`, `episode_start` | sb3-contrib documentation 2.9.2 | read |
| pomdp_py, POMDPs.jl exist and what they offer | their documentation front page; repository page | read; not run |
| PyTorch's GRU differs from the original formula in where the reset gate is applied | PyTorch 2.6 `nn.GRU` page | read |
| Second course treatment: history-based policies, belief update, belief MDP | C. Boutilier, Toronto CSC2534 lecture 5 slides | text of the first 15 slides |
| Alternate explanation for learners: geometric tutorial from no knowledge of MDPs | A. Cassandra, pomdp.org tutorial | contents page, through a page reader; read the pages before recommending |

Not read, so credited by name only or left out: Åström 1965 (credited for the sufficiency of the belief by Boutilier's slides), Bakker's T-maze (named by Lambrechts and others as the source of the corridor-with-a-sign task).

## 13. Open points for the design reviewer

1. Section 7 trains on the exact expected return. Please confirm that this is the honest route before rows 10 and 12.
2. h_t for the network's memory (as fixed) beside h for looks left, in one lesson. "Hidden state" is reserved for the world. Row 20 may want the same words.
3. The task's limit of 8 looks is not shown to the policies, against the usual advice of row 7 (show the time left when the limit belongs to the task). Reason: a visible count lets a policy without memory store the flash in *when* it leaves (pilot at 6 looks, d = 3: 6.27 with the count, -2.82 without). The agent can count, if it has memory. One deeper sentence says so.
4. Four labs and twelve drawings. If the lesson runs long, F6 and the deeper read-off in section 8 go first; section 9 stays.
5. Prerequisite to add: "RNNs, LSTMs & GRUs".
6. Arm c (short road first) entered after arm b's failures were seen. Both arms stay in the lesson.
7. Tip for rows 1, 3, 5: Sutton and Barto's 2020 printing opened over plain http (address in section 12); the certificate problem is only on https.

## 14. Design review: what was done with each required change

1. **Training from stored pieces.** Section 9 ends with "One training step on a batch of pieces": a drawing (three pieces with stored memory, lead-in, a new episode inside a piece, padding), an outline in pseudocode with one marked place for the loss, and `sequence_batch.py`, which tests the reset, the mask and the missing gradient of the lead-in on a batch made by hand. The outline is labelled as an outline, not a program. DQN & Rainbow Extensions and Policy Gradient Methods are published now, so their links carry no "(planned)".
2. **Names.** v_k(b) with k looks left; the MDP lesson's v_h is named once; "road = 0" and "road = 3". Plain h never appears. Sections 1 to 12 above still use the old letters.
3. **Belief without the count.** Added to the ladder, table, drawing and lab: 17.012 (cut-off 0.772) and 8.470 (0.750 to 0.764). A search over all 275 distinct belief values between 0.70 and 0.82 gives the same maxima; the reviewer's cut-offs 0.78 and 0.76 came from a coarser grid. New finding, stated on the page: windows of 6 and 7 at road 0 and of 7 at road 3 pass it, because a window that is not full yet shows how many looks have passed.
4. **Disclosure.** The page says that direct training got stuck in five of six trial runs, that the short road was tried after that, that seeds are new, shows both arms run by run, and limits the claim to these settings. The cause is left open.
5. **R2D2.** Only the idea and the fact that the authors combine stored state and lead-in.
6. **Staleness.** Said on the page, with all ten networks and stored copies from steps 0 to 400.

The hidden limit of eight looks is explained in section 2 and measured in section 6 (`memory_ladder.py`, row "last 1, steps shown", now at the real limit of 8 looks instead of the pilot's 6).

**Other changes made while building.** Two of the planned drawings were dropped for length. The number of value lines at k = 5 is exactly 58; the design's 54 came from a grid. The price in the look lab goes up to 10, so that a case where no look pays can be found. A pilot statement that better networks hold more of the belief was withdrawn: stuck runs had shares up to 0.98. The road part of training is computed once per reading. Practice 7 has the third log the reviewer suggested.

**Final runs (seeds 2000 to 2009, settings as frozen in section 9).** Road 0: middle half 17.017 (16.340 to 17.044), 2 of 10 failed. Road 3 directly: 7.262 (7.262 to 7.363), 10 of 10 failed. Short road first: 8.482 (8.174 to 8.487), 2 of 10 failed; the pilots had none. Difference 1.219 (0.912 to 1.225). All five runs at 15.642 or 7.866 use the same policy: ride south at a first flash south, ask again after a flash north (read from the saved weights, every reachable history). The interval of the short-road arm includes the best window of 4 (8.217), and the page says that this is not settled.
The window with the number of steps was first run as an integer program; it was not proven within 100 seconds (6.656, bound 7.279). It is now solved by trying all 8 leaving sets for each of 7 looks: 6.673 at road 3, 14.427 at road 0.

**Practice 1** is set in a mushroom cellar instead of a greenhouse, at the coordinator's request, because row 16 uses a greenhouse. The numbers are unchanged.
