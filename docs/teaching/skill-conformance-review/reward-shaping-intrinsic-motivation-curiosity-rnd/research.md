# Reward Shaping & Intrinsic Motivation (Curiosity, RND): design (stage 1)

Status: **DESIGN READY, 24 December 2026.** Nothing built. Topic id `reward-shaping-intrinsic-motivation-curiosity-rnd`, row 18. Files `reward-shaping`, port 7518, build folder dist-shape, CSS prefix `rsh-`. The catalogue holds a title only and there is no topic note, so scope comes from row 18 of rl-brief.md and the research here. Author record, not an independent review.
Pilot code: `<scratchpad>/shape/pilots/`: `house.py`, `exact.py`, `exact2.py`, `small_exact.py`, `ladder.py` (exact or deterministic), `explore.py`, `explore2.py` (tables), `curious.py`, `final.py`, `inverse.py`, `norm.py` (small networks). Source texts: `<scratchpad>/shape/src/`.

## 1. Learner, question, scope

**Reader.** Knows return, discount and the Bellman equations (1), bonuses, hopeful starts and the junctions (4), Q-learning, its table and its two kinds of return (6), ended against cut (7). Networks trained by squared error are assumed; replay and policy gradients are not needed for the first pass.

**Opening (plain visible paragraph, before section 1).** A ring is lost somewhere in a house of six rooms. A robot gets one point when it stands on the ring and nothing at any other time. It starts by wandering, and almost every evening ends with no point and nothing learned. So we want to help. We could pay it a little for every step that brings it closer. We could pay it for seeing something it has not seen before. Both sound harmless. Will it still fetch the ring? And what will it do when one of the rooms has a television in it?

Answered: section 2 (paid for steps closer, it paces beside the ring and never picks it up), section 3 (the payment that is safe), section 7 (it may sit down and watch), and in one plain sentence near the end.

**Main idea.** A reward does two jobs: it says what we want, and it tells the learner where to go next. When it is too rare for the second job we can add a payment. Any added payment can change what is best. One family cannot: pay for the *change* in a score of the place. Every other payment, including pay for novelty, is safe only if it fades, and then the learner is chasing a target that moves.

**Outcomes.** The reader can
1. compute how long wandering takes to meet a rare reward, and say why the first reward is only the start of the wait;
2. find when a payment for progress changes the best behaviour, and give the exact limit;
3. prove that potential-based shaping keeps every best policy, and apply it correctly at an end and at a cut;
4. show that shaping by a potential and starting the table at that potential are the same learner, and say when they are not;
5. say what changes when a count bonus leaves the one-state problem: where it is paid, how it travels, what an untried action must be worth, and what to count when no state repeats;
6. say what a forward-prediction bonus, ICM and RND each measure, and predict each one's behaviour before a television;
7. explain why a fading bonus gives a moving target, and what two value heads, two discounts and an unending bonus return do;
8. scale the bonus and the observations, and say what goes wrong without it;
9. read a Montezuma's Revenge result with its budget, seeds and comparison.

**Title** kept. **Prerequisites** (exact titles; the catalogue records none): the MDP lesson of row 1; Exploration vs Exploitation (ε-greedy, UCB, Thompson Sampling); Q-Learning & SARSA; RL Environment Contracts, Termination & Evaluation. Row 1's exact string and every status are copied from `reader-order.js` and the manifest when wiring. Recalled and linked: PPO, DQN & Rainbow Extensions, Autoencoders.
**First-pass route:** sections 1 to 3, 5 to 8, 11. Deeper and visible: 4 (same learner), 9 (two streams), 10 (scaling).

### Overlap decisions

| Neighbour | Read | Decision |
|---|---|---|
| MDPs (1) | lesson, sections 1 to 7 | Owns return and the Bellman equations. The proof starts from its equation for q_*. The courier grid is not reused |
| Exploration (4) | whole lesson | Owns the bonus at the choice, Thompson, regret and the junctions. We open from its last question. One sentence recalls the junctions; their numbers are not repeated |
| Q-learning (6) | whole lesson | Owns the update, training against evaluation return, and that a table of zeros can be hopeful. New here: in *this* world zeros are not hopeful, because no step costs anything |
| RL Contracts (7) | opening, rules in rl-terms.md | Owns ended against cut, the two masks, and the finding that adding a constant changes tasks that can end. We apply the rule to the potential and to the bonus |
| DQN & Rainbow (10) | design, review | Owns DQN. NoisyNet is named once, as the comparison in Taïga et al. |
| PPO (15) | terms only | RND's published agent uses PPO: one link |
| R2D2 & Agent57 (20) | not designed yet | Owns NGU's two bonuses, the family of policies and the bandit over them. One closing link |
| Model-based RL (22) | not designed yet | A forward model used to plan is theirs. Here it only gives an error |
| RLVR, RLHF (published) | search | "Reward hacking" is named in one sentence and linked to RLVR, the published lesson that discusses it. **No lesson owns it by title** |
| Dyna-Q+ (Sutton and Barto 8.3) | book text | One sentence: an earlier bonus, for time since last tried |

## 2. Worlds (all invented; the page says so)

### A. The lost ring (main world, sections 1 to 8, 10)
Six rooms, 68 floor cells, five actions: up, down, left, right, press. A move into a wall stays. `press` does nothing unless the television has a remote. Reward 1 on reaching the ring, which ends the evening (terminated); 0 otherwise. An evening is cut after 100 steps (truncated). gamma = 0.95.
```
#############
#S..#...#...#
#...#...#...#
#.......#...#
#...#...#...#
##.###.###.##
#...#...#...#
#...#.......#
#.T.#...#..R#
#############
```
The shortest way is 17 steps, so the best value at the start is 0.95^16 = **0.4401**. The television is 8 steps from the start, in the room below it. The upper right room is a dead end reached only from the ring's room.

### B. The hall (section 3)
A row of places: the street door (ends the evening, reward 0), three places, the ring (ends it, reward 1). Actions left, stay, right. Start beside the door. gamma = 0.95. For the end-of-episode rule only.

### C. One place, one bonus (section 9)
One state that returns to itself and pays 1/sqrt(k) on visit k. gamma = 0.95. For the moving target.

### D. The sofa and the ladder (section 9)
Sitting pays a bonus of 0.1 a step for ever. The ladder works one time in five; it then shows a loft worth a bonus B once, with a sofa in it. Otherwise the robot falls and the evening ends. gamma = 0.95. Exact.

## 3. Points to settle: what the page will say, with numbers

Numbers marked (exact) come from a linear system, value iteration or arithmetic. The rest are pilots; stage 2 reruns them on fresh seeds and prints those.

**3.1 A rare reward.** (exact) A uniformly random walk needs 1,736.5 steps on average to meet the ring if it is never sent back, against 17 at best. With the 100-step evening it reaches the ring on 0.364% of evenings: 275 evenings, 27,491 steps on average. Of the average evening, 68 of 100 steps are spent in the first room and 0.13 in the ring's room. There are 72 shortest ways; one is followed by pure chance with probability 9.4e-11. So the length of the best way alone badly misleads: a walk may waste steps and still arrive. Then a second wait: after the first reward, one-step Q-learning has a value for one state-action pair. The value moves back about one step per visit.
Epsilon-greedy with a zero table chooses among ties at random, so until the first reward it *is* the random walk whatever epsilon is. Pilot, 40 runs, 20,000 steps: no ring at all in 15 to 24 of 40 runs for epsilon from 0.05 to 1, and no run of the 240 solved.

**3.2 A payment for progress.** Pay c_near for each step that brings the robot nearer (by true walking distance), nothing for a step away. (exact) Beside the ring, taking it is worth 1 + c_near. Pacing one step off and one step back for ever is worth c_near gamma/(1 - gamma^2). Pacing wins when c_near > (1 - gamma^2)/(gamma^2 + gamma - 1) = **0.1144**. Value iteration agrees: at 0.114 the best policy still walks 17 steps and takes the ring; at 0.115 it paces between two cells for ever and its true return is 0. Before the limit the payment is harmless. The same thing happened to Randløv and Alström's bicycle: paid for heading to the goal and not fined for heading away, it rode in circles (1998). Sutton and Barto say the same about subgoal rewards in general (17.4).

**3.3 The payment that is safe.** Give each place a score Phi(s). Add gamma Phi(S_{t+1}) - Phi(S_t) to every reward. *Proof 1, by adding up:* over an episode everything cancels but the first and last terms: shaped return = return - Phi(S_0) + gamma^T Phi(S_T). *Proof 2, by the Bellman equation:* put q_*(s,a) - Phi(s) into the shaped world's equation and it fits; in the discounted case the solution is unique. The same amount is taken from every action in a state, so the order of the actions does not change. It holds for every policy, so nearly best stays nearly best by the same margin (Ng et al., Remark 1). Necessity in words only, with its exact condition: if the payment is *not* of this form, some world exists where the best policy changes; it does not say yours is that world. Checked numerically with a random Phi of spread 3 in all 68 cells: largest error 3e-15 (exact).
*At a real ending* the last term gamma^T Phi(S_T) depends on where the episode ended, so it must be 0 there: use Phi = 0 on arrival, whatever the formula says about that cell. The hall (exact): the ring is worth 0.9025 from beside the door and the street 0. Give the door a potential p and leaving is worth 0.95 p, so above p = 0.95 the best policy walks out (Grzes 2017 has the general result).
*At a cut* the world has not ended. By row 7's rule the target keeps the value of the last observation, so it keeps gamma Phi(last observation) too. Setting it to 0 there while keeping the value is wrong. Pilot test with 20,000 identical steps: kept, the shaped table plus Phi equals the other table to 2e-15; zeroed at cuts, they differ by up to 1.28 and choose differently on 13,054 steps. **Say on the page:** Grzes asks for 0 wherever a trajectory stops. That fits a task whose time limit is part of the task (row 7: then the clock belongs in the state and it is an ending). The two rules agree once "stops" is split into ended and cut.
*Safe is not the same as helpful.* Q-learning, 40 runs, median steps to the first ring: Phi = true value 149 to 166; Phi = 0.95^(straight-line distance, walls ignored) 254 to 318; Phi that prefers the start: **never in 40 of 40 runs**, though the best policy is untouched. The theorem is about the best policy, not about how soon a learner finds it.
If Phi = v_* the best shaped reward is exactly 0 in every state and every other is negative (exact): looking one step ahead is enough. That is the ideal, and knowing it means the task is already solved.

**3.4 Shaping and starting values.** Same coins, same steps: a learner with shaping from table Q_0, and one with no shaping from Q_0 + Phi, make the same change at every update (Wiewiora 2003, induction, shown on one update and then in general). Their choices match for any rule that uses only differences between the actions of one state (greedy, epsilon-greedy, softmax). Limits, each stated: it is a result for tables and for a Phi that depends on the state only; ends need value 0 and Phi 0; a network has no cell to start, but Phi can be added to its output (Sutton and Barto 17.11).

**3.5 From one state to many.** Row 4's bonus sits at the *choice* and its action's own reward comes at once. Four changes:
1. *It must travel.* Added only at the choice (c/sqrt(N(s,a))), it says "try the other door here" and never "walk to the far room". Pilot: 13 of 40 runs never meet the ring, for every c from 0.01 to 3 (identical runs, since all learned values are 0 until the first reward). Paid as part of the reward, the update carries it back like any value.
2. *An untried action must look good.* This is the surprise of the pilots. Pay c/sqrt(N(s')) from a table of zeros, act greedily, and the robot sees **2 cells of 68 in 20,000 steps**, 40 of 40 runs: the first thing it tries is paid, so it beats everything untried, for ever. The bonus rewards what was seen; it says nothing about what was not. With 2% random actions 38 of 40 still never find the ring; with no bonus and 5% random actions 24 of 40 miss it. With 30%: all 40, median 9,544. Starting the table at the most a bonus could be worth, c/(1 - gamma): all 40, median 1,287. MBIE-EB and UCB Q-learning both begin with hopeful values for this reason. Deep agents have no such table; they lean on a random policy and on generalisation, and the page says this is weaker.
3. *The strongest simple baseline.* A hopeful start alone, no bonus: all 40 runs, median 1,586, solved at 4,000. In a small table the bonus adds little. The bonus earns its place when states are too many to give each its own starting value, or when it must be renewed.
4. *What to count.* With pictures nothing repeats, every count is 1 and the bonus is a constant. Three answers: count a coarse code (Tang et al.); read a count from a density model (Bellemare et al., formula shown with one worked number); or let a network's error play the part of the count.
Known guarantees, one sentence each with their settings: MBIE-EB (Strehl and Littman), Q-learning with a UCB bonus (Jin et al.).

**3.6 Error as a stand-in for a count.** Forward prediction: how wrong was my guess of the next observation? ICM: the same, but in features learned by guessing the action from two successive observations, so that only what the action explains should be kept. RND: how badly does a trained network copy a fixed random network *on this observation*? It predicts nothing about the future. Four reasons an error can be large (Burda et al. 2018): few examples, chance in the target, a model too weak, slow learning. We want the first. RND removes the second and third by construction; the fourth stays.

**3.7 The television, shown.** The robot sees which cell it is in and, in the television room, a picture of 16 black or white dots. Three televisions: *fresh pictures* (a new random picture every step, whatever the robot does: 65,536 possible), *few pictures* (one of 8 at random), *a remote* (a new random picture only when it presses in that room). Every arm learns with the same table, 30% random actions, zero start, and a bonus divided by its running spread. Fresh seeds 7001, 20 runs, 20,000 steps, 5 seconds to 1 minute an arm.

Late television share, median (95% interval of the median); then runs that found the ring:

| Bonus | no television | fresh pictures | few pictures | remote |
|---|---|---|---|---|
| none | 12% (10 to 14); 8 of 20 | 12% (11 to 15); 12 | 12% (10 to 14); 7 | 12% (11 to 15); 12 |
| count of the **cell** | 0%; 20 | 0%; 20 | 0%; 20 | 0%; 20 |
| forward error, raw observation | 22% (21 to 24); 5 | 75% (73 to 77); 0 | 78% (75 to 80); 2 | 70% (67 to 72); 1 |
| small ICM | 16% (9 to 26); 2 | 88% (87 to 90); 0 | 83% (82 to 86); 0 | 85% (84 to 87); 0 |
| RND | 0% (0 to 2); 18 | **87% (85 to 88)**; 1 | **37% (29 to 47)**; 12 | **89% (88 to 90)**; 0 |

What the page says from it:
- *RND is not cured of the television.* Its target has no chance in it, but a picture never seen before is new, and there are always more. RND removes error from **chance in the next step**, not from **endless variety**. This agrees with the paper's own argument, which is about the target, and with common summaries only when they are read narrowly.
- *Few pictures is the case that separates the methods.* A forward model can never guess which of 8 comes next, so its error keeps a floor: late bonus in that room about 3 times the rest, share still 0.83 in the last 1,000 steps and rising. RND learns all 8: its share peaks at 58% and falls to 28% in the last 1,000 steps. It is slowed, not trapped. Its bonus there is still 1.5 to 2 times the rest, so "falls to nothing" is **not** claimed at this budget.
- *The count is an ideal, not a rival.* It is told that only the cell matters. Counting whole observations would be fooled by fresh pictures as RND is. The page must say this beside the row.
- *What to look at matters more than how to measure surprise.* That is the case for learned features.
- *ICM's idea works, our small agent did not reach it.* The paper reports that ICM ignores white noise the agent cannot influence. In our agent it did not. A separate test (`inverse.py`, features trained alone on random steps inside the television room, 10 networks, one seed set) shows why this may be. Measure how much the features move when only the picture changes, against when only the place changes. Fresh pictures: 3.5 at the start, 0.19 after 1,000 updates, 0.07 after 3,000, **0.03 after 12,000**. Remote: still **1.06** after 12,000, because the picture tells the features that `press` was used. So learned features can drop noise nobody controls, and must keep noise the action controls: that is the hole the remote finds. Our agent's features had only 1,000 updates of 20 steps each at a lower rate. That lack of training is the **likely** cause, not yet a separated one. Stage 2 runs ICM in the house with its features trained beforehand to 12,000 updates, for fresh pictures and for the remote. Expected: it escapes the first and not the second. If it does not, the page prints the table and the feature test and says the gap is unexplained.
- Random network, one-hot cells and 16 dots are far from images; no claim about Atari sizes. RND's best learning rate was the largest of the three tried (0.003), the ICM's the smallest (0.0003): stage 2 adds one rate beyond each edge for **every** arm, on seed 1, before the final runs.
- Exact support for the text: with fair dots of size 1, the best forecast is 0 and its squared error stays 1 per dot; a forecast by the average of k past pictures has error 1 + 1/k, which falls to 1 and not to 0. At a bonus of 1 a step, watching for ever is worth 20 at gamma = 0.95; the ring from the start is worth 0.44.
- Published counterpart: the large-scale study put a television with a remote in a 3-D maze; learning became much slower, though some runs still reached the goal later. RND's paper reports its forward-model agent walking to and fro between two rooms because of sticky actions.

**3.8 A bonus that fades.** Place C, exact: the bonus on visit k is 1/sqrt(k), so the true discounted future after k visits is 4.12 (k = 10), 1.84 (100), 0.63 (1,000), 0.20 (10,000). The learned value:

| rate | k = 10 | 100 | 1,000 | 10,000 |
|---|---|---|---|---|
| true | 4.12 | 1.84 | 0.63 | 0.20 |
| 0.5 | 2.19 | 2.50 | 0.65 | 0.20 |
| 0.1 | 0.49 | 1.37 | 0.73 | 0.20 |
| 1/k | 1.86 | 2.05 | 1.95 | **1.78** |

The rate 1/k, which is right for a fixed target, averages over bonuses long gone. A constant rate follows, first too low and then too high. This is why a bonus learner needs a rate that does not die, and why the reward stream of a learner with a bonus is not a fixed MDP in the state alone (the count is part of it).

**3.9 Two streams.** Real reward and bonus differ in size, in how fast they change, in how far ahead they should look, and in whether they end with the episode. Two value heads let each have its own discount and its own end rule; the policy uses the weighted sum of the two advantages.
*Two maxima do not add.* For values learned with a max, action values (1, 0) and (0, 0.9) give 1.9 as a sum of maxima and 1.0 as the best sum: both heads must be backed up with the **same** next action. RND avoids this by learning the values of the policy it follows.
*With equal discounts and end rules two heads equal one* (for a fixed policy, by linearity; exact), so the gain can only come from making them differ. The paper reports exactly this: in the episodic case two heads gave no benefit.
*Does the bonus return stop when the evening ends?* Place D (exact): sitting is worth 2 in bonus. If the return stops at the fall, the ladder is worth taking only when the loft pays more than **8.1**; if it runs on into the next evening, from **0.5**. Failing is no longer the end of all pleasure. The other side (exact): let the *real* reward run on too and a prize of 1 after 4 steps, taken again every evening, is worth 4.62 against 2.27 for a prize of 3 after 17 steps; per evening it is 0.86 against 1.32. So the real reward stops at an ending and the bonus need not. This also hides the ending from the bonus, which could otherwise leak the goal ("stay alive"): Burda et al., large-scale study, section 2.3.
Cut and ended differ for the real stream only: at a cut both streams keep their value.
RND's settings, printed as the paper's: discounts 0.999 (real) and 0.99 (bonus); weights 2 and 1. The released code's default for the real discount is 0.99, disclosed.

**3.10 Scaling.** The size of an error has no natural unit: it changes with the network, the observation and the week. RND divides the bonus by a running standard deviation of the *discounted sum* of bonuses. It does not subtract a mean: that would turn a small bonus into a fine and, by row 7's finding, change tasks that can end. Observations for the two networks are centred and divided by running statistics from a random agent, then clipped to [-5, 5]; the target network is frozen, so it cannot adapt to a bad scale itself.
Pilot, 10 seeds (`norm.py`, 8 loud dials that mean nothing, 8 quiet dials that say where we are): chance that a new place has a larger error than a known one, raw **0.50** (0.49 to 0.53, a coin), divided by 255 **0.50**, whitened **0.99** (0.97 to 1.00). Whitening also makes a dead dial's tiny noise loud: one sentence and a practice question.

**3.11 Montezuma's Revenge.** What was run: RND, 30,000 rollouts of 128 steps in 128 copies = 492 million decisions, 4 frames each = **1.97 billion frames**; at 60 a second about **380 days** of play. Mean final score 8,152 against 2,497 for the same PPO without the bonus, and 4,753 for the paper's average human. Pseudo-counts (2016): 15 rooms against 2 at 50 million frames. *What it shows:* in this game, at this budget, with this agent, the bonus finds rooms that chance does not. *What it does not:* (a) that bonuses help in general: Taïga et al. (2020), one agent, equal tuning, 5 seeds, 200 million frames: all bonuses help on Montezuma, RND is not better than the older pseudo-counts, and over the whole set they do not beat epsilon-greedy clearly; (b) few-sample learning; (c) solving the game: one run passed the first level once, and the authors say the bonus handles local choices, not saving keys for the last doors; (d) a fair race with Go-Explore's far larger scores, which used resets to saved states in a deterministic game while searching. In RND's own table the bonus does not beat plain PPO on Pitfall (-3 against 0) or Solaris (3,282 against 3,387). Seeds: 3 to 10 by figure; the authors note that 5 and 10 seeds could differ greatly.
Detachment (Go-Explore) in two sentences: a fading bonus is used up on the way to a frontier; if the learner turns elsewhere, nothing pays it to go back.

**3.12 Reward hacking.** One sentence: when a payment stands for a wish, a learner may earn the payment and miss the wish; pacing beside the ring is the smallest case. Link to RLVR (published; it discusses the word). No catalogue title owns it.

## 4. Concept ladder

C = core, D = deeper but visible.

| # | Section | Needs | Adds | Question that leads on |
|---|---|---|---|---|
| 1 C | One point somewhere in the house | rows 1, 6 | sparse reward; exact waits; two waits | can we pay it on the way? |
| 2 C | Paid for coming closer | 1 | a payment changes the best policy; limit 0.1144; reward hacking named | is there a payment that never does? |
| 3 C | Pay for the change in a score | 2 | potential, proof twice, ended, cut, safe but not always helpful | is this really a reward, or a starting guess? |
| 4 D | The same learner in other clothes | 3, row 6 | equality with starting values, limits | what if we have no idea where the ring is? |
| 5 C | Pay for what is new | 3, row 4 | bonus in the reward, untried must look good, hopeful baseline | what do we count when nothing repeats? |
| 6 C | A network's error in place of a count | 5 | codes, pseudo-counts, forward error, ICM, RND | is every error a sign of something new? |
| 7 C | The television | 6 | three kinds of television; what each cures and does not | the bonus also shrinks: what does that do to the values? |
| 8 C | A target that moves away | 5 | fading bonus, rate, best policy returns when it is gone | can one value carry both rewards? |
| 9 D | Two streams of reward | 8, row 7 | heads, discounts, ends, same next action | in what units? |
| 10 D | Making the sizes comparable | 6, 9 | scaling bonus and observations | does it work in the famous game? |
| 11 C | Reading Montezuma's Revenge | 7 to 10 | budgets, seeds, comparison, detachment; a short table for choosing | |

**Order note.** Shaping comes before novelty because both answer "add a payment" and the proof tells the reader what novelty bonuses lack. The television follows all three methods so one picture compares them.
**Misconceptions met on the page:** a small bonus is always harmless; a shaped reward that is safe must help; the potential may keep its value at the end; a bonus makes the learner go to unseen places (it pays for seen ones); RND predicts the future; RND cures the noisy television; two heads are better in themselves; a high Montezuma score means good exploration everywhere.

## 5. Drawings (no green; labels at least 12 px at 390 and 320 wide)
1. The house with ring, television and start, shaded by the share of a random evening (section 1).
2. Two paths beside the ring at c_near = 0.10 and 0.12 (section 2).
3. Hills: Phi over the hall, and the two ends pinned to 0; a cut drawn as a pause (section 3).
4. Bonus at the choice against bonus in the reward: how far each reaches after one visit (section 5).
5. Three small wiring pictures side by side: forward error, ICM, RND, with what is trained marked (section 6).
6. Share of time in the television room, one dot per run, methods by television (section 7).
7. True and learned value of the fading bonus (section 8).
8. Two streams with one ending and one running on (section 9).
Phone: 5 becomes three stacked rows; 6 becomes one panel per television.

## 6. Labs (4, no prediction entry)
| Lab | Question | Model | Controls | Live result and null case |
|---|---|---|---|---|
| L1 Pay for steps closer (section 2 to 3) | which payments change where the robot goes? | exact value iteration in the house, in the browser | kind of payment (closer only; change in Phi); size c_near | path drawn, true return, best-policy flip at 0.1144. Null: c_near = 0, and every size under the second kind |
| L2 The end of the hall (3) | what must Phi be at the end? | exact, hall | potential given to the door; end treated as ended or as cut | two values and the choice. Null: 0 |
| L3 What is on television (7) | which bonus dies away? | per picture: a count, the running mean predictor and a small random-network copy, seeded | method; number of different pictures (1, 8, endless) | bonus against views. Null: 1 picture, all fade |
| L4 A moving target (8) | which rate follows a fading bonus? | place C, exact recursion | learning rate; discount | learned and true curves, largest gap. Null: a bonus that does not fade |
L3's browser model is checked against the Python run before use. Every lab has a text result and works by keyboard.

## 7. Programs (shown on the page, each runs alone; NumPy unless noted)
| | Shows | Time |
|---|---|---|
| P1 `rare_reward.py` | the linear system: 1,736.5; 0.364%; 27,491 | < 2 s |
| P2 `payments.py` | value iteration, the limit, the shaped q-values, the ends | < 5 s |
| P3 `same_learner.py` | shaped table against started table, cut rule kept and broken | < 5 s |
| P4 `count_bonus.py` | at the choice, in the reward, hopeful; 100 seeds | about 30 s |
| P5 `curiosity.py` (torch) | the three error bonuses and three televisions | run through small.sh; results stored as JSON |
| P6 `scaling.py` (torch) | whitening | about 20 s |

### Experiments for stage 2
*Words fixed now.* **Found**: step of the first ring. **Solved**: at a check every 250 steps, the greedy path of a second table, learned from the real reward only on the same steps, reaches the ring within 20 steps. **Late television share**: share of the last 5,000 of 20,000 steps spent in the television room (chance: the share under random walking, exact).
*Seeds.* Settings chosen on seed 1. Tables: 100 fresh runs. Networks: 20 fresh runs. Medians and shares with 95% bootstrap intervals over runs, runs that never find it counted and shown at the edge.
*Tuning.* Tables: epsilon in {0.02, 0.1, 0.3} and five bonus sizes for every arm that has them. Networks: three learning rates each, chosen in the house **without** television by a rule written before the result: most runs that find the ring, then the smallest median, then the smaller rate.
*Post-hoc changes to disclose on the page.* The first curiosity pilot had no random actions and was stopped before it ran, once the table pilot showed the 2-cell trap; the second, at 10% random actions, found the ring in almost no run in 10,000 steps; so 30% and 20,000 steps were set for **every** arm before the fresh seeds.

## 8. Practice (7; not copies of the page's set-ups; none on an exact border)
1. *Rent or gym (hand).* A trainer pays 0.4 for each day that improves a runner's time and nothing for a worse day; the race is worth 1. gamma = 0.9. Does the best plan race? (The limit there is 0.268, so it does not.) Then change the payment to a safe form.
2. *Two exits.* A museum guide robot with two exits, Phi given at both; find the changed choice and repair it. Then the visitor hour runs out in the hall: which terms stay?
3. *Prove* that adding gamma Phi(s') - Phi(s) shifts the value of **any** policy by Phi, by induction on steps left.
4. *Find the fault (code).* A shaping wrapper that returns gamma * phi(next_obs) after termination and resets phi before use after a cut. Two faults, one test each.
5. *Which bonus stays high?* Four scenes (falling snow, a slot machine with 6 pictures worked by the robot, a new corridor, a clock) by three methods; explain each.
6. *Counts in code.* Three pictures share one code, one does not; compute the bonuses and say what a code too coarse and too fine does.
7. *Read a claim.* "Our bonus doubles the score on one hard game, 3 seeds, 1 billion frames; the baseline used its default settings." List what is missing and design the fair test. Transfer: a recommender paid for "new to this user".
Solutions stay out of the body and labs.

## 9. New symbols, words and worlds (for the design reviewer)
| Symbol or word | Meaning and limits |
|---|---|
| Phi(s) | potential, a score of a state. In words: *score of a place*. 0 after a real ending |
| R^+_{t+1} = gamma Phi(S_{t+1}) - Phi(S_t) | shaping payment. **Not F** (Fisher matrix in 14). Alternative if R^+ is taken: write it out each time |
| c_near | size of the payment for a step closer, section 2 and L1 only (not b, which is the belief of row 9) |
| R^int, R^ext | bonus reward and real reward, upright superscripts; in words *bonus* and *real reward* |
| gamma_int, gamma_ext; V_int, V_ext | discounts and value heads of the two streams |
| c_bonus | as row 4, with N(s') or N(s,a) shown each time |
| f_fix(o), f_w(o) | fixed random network and its trained copy (RND) |
| phi_w(o) | learned features (ICM). Close to Phi: always called *features*, never spoken as "phi" |
| *paid at the choice / paid in the reward* | the two places for a bonus |
| *fresh pictures, few pictures, a remote* | three televisions: noise nobody controls and never repeats; 8 pictures at random; noise that changes only when the robot presses |
Worlds: the lost ring (house), the hall, the sofa and the ladder. Practice: runner, museum guide, slot machine, recommender.

## 10. Claim ledger (all opened 24 December 2026; paraphrase only)
| Claim | Source | Where |
|---|---|---|
| Shaping theorem, sufficiency, necessity, conditions for gamma = 1, robustness remark, one-state-ahead remark | Ng, Harada, Russell 1999, ICML | Theorem 1, Corollary 2, Remarks 1, 2 |
| Same learner as started values; choices by differences | Wiewiora 2003, JAIR 19 (arXiv 1106.5267) | Theorems 1, 2 |
| Potential of the last state and the best policy | Grzes 2017, AAMAS, pp. 565 on | section 4.1, equation 3 |
| Bicycle circles | Randløv and Alstrøm 1998, ICML | section before the conclusion |
| Supplemental rewards; initial value instead; Dyna-Q+ | Sutton and Barto 2nd ed. | 17.4; 8.3 |
| MBIE-EB form | Strehl and Littman 2008 | eq. 8, Theorem 2 |
| Q-learning with UCB; exponential case for epsilon-greedy | Jin et al. 2018, 1807.03765 | Theorem 1, 2; Appendix A |
| Pseudo-count and bonus; rooms at 50M | Bellemare et al. 2016, 1606.01868 | eq. 2, 4; results |
| Hash counts | Tang et al. 2017, 1611.04717 | **abstract only**; read the body before more is said |
| ICM parts, noise test, 66% | Pathak et al. 2017, 1705.05363 | sections 2, 4 |
| RND, error sources, two heads, budget, scores, limits | Burda et al. 2018, 1810.12894; released code | sections 2, 3; Tables 1, 2, 5, 6 |
| End signal leaks; television in a maze | Burda et al. 2018, 1808.04355 | sections 2.3, 5 |
| Bonuses compared fairly | Taïga et al. 2020, 2109.11052 | sections 3.2 to 3.5 |
| Detachment, derailment, resets | Ecoffet et al. 2019, 1901.10995 | section 1; results |
| Sticky actions | Machado et al. 2018, 1709.06009 | **abstract only**; probability 0.25 is from RND's Table 2 |
| Many bonuses can change the best policy; conversion to a potential | Forbes et al. 2024, 2402.07411 | **abstract only** |
A search for 2025 to 2026 work returned nothing usable; the page makes no claim about "today's best". The large-scale study's TV result is quoted with its own limit: the agents did sometimes reach the goal in the end.

**Links and ending.** Out: Policy or PPO lesson for the agent RND used; Autoencoders for reconstruction error (RND's figure 8); RLVR for reward hacking; R2D2 & Agent57 for two bonuses at once. Last lines answer the opening: pay for the change in a score, or let the payment fade; and ask of any curiosity bonus what it would do in front of a television. Then link R2D2 & Agent57.

## 11. Open points for the reviewer
1. Symbols: Phi and phi_w(o) side by side; R^+ for the shaping payment; f_fix and f_w.
2. The reading of Grzes's rule through ended against cut (3.3). It is our derivation with a numerical check, not a sentence in a source. Please check it against row 7.
3. ICM in stage 2 (3.7): pre-trained features cost about 3 minutes of computing. Is that within the lesson's budget? Pilots so far used about 35 to 40 minutes of computing (estimated from the logs), above the 20-minute guide, mostly on the networks and the feature test. Stage 2 needs about 20 more.
4. The hopeful start beats every network bonus in the small house. We propose to print this plainly: it is the strongest simple baseline, and a table can do what a network cannot.
5. Reward hacking has no owning title. The proposed link is RLVR.
6. The length: 11 sections. If one must go, section 10 can shrink to a paragraph inside 9.
7. The television shares are pilots, with learning rates at the edge of the tried range for RND and ICM; numbers will move, and the text will follow the final runs.

## 12. Stage 2 run plan (written 24 December 2026, before any stage 2 run; follows the design review)
This replaces the experiment plan in section 7 and the ICM paragraph of 3.7 where they differ. Up to 25 more minutes of computing.

1. **Rates.** One rate beyond the edge for the two arms whose winner stood at an edge: RND 0.01, ICM 0.0001. 10 runs per setting, no television, same batch and code as the earlier rates.
   *Rule for every arm:* most of the 10 runs that find the ring; then the smallest median first step; then the smaller rate. *When fewer than 5 of 10 runs find it at every rate:* the largest mean number of cells seen; then the smaller rate. If the new edge wins again, stop and report before any final run.
2. **ICM with features trained beforehand.** Random steps from all cells except the ring, that arm's own television, 64 independent steps an update, rate 0.001; then the features are frozen and only the forward model learns in the house, at the ICM arm's chosen rate. Doses: 1,000 and 12,000 updates on fresh pictures (the 1,000 dose is the same training stopped earlier); 12,000 also for no television, few pictures and a remote. Printed for every ICM arm: the feature test (movement by picture over movement by place, in the television room) and the late bonus inside and outside the room.
   *Outcome fixed by this number:* the interval of the difference in late television share, 1,000 minus 12,000 on fresh pictures. "Escapes" = median late share with an interval that lies wholly below 0.25 (about twice the random share, 12.1%). (a) 12,000 escapes, 1,000 does not, and the difference excludes 0; (b) both escape; (c) anything else.
   The five differences between `inverse.py` and the house agent (number of updates, rate, views an update, their dependence, where they come from) are not separated by this pair, except the number of updates.
3. **Finals.** 20 runs an arm, 20,000 steps, new seeds from 9101. Arms: none, count of the cell, raw forward error, ICM as it learns in the house, RND; each with no television, fresh, few, remote. One bonus size, 0.1, and 30% random actions for all: both set after the first pilots failed, said on the page. Extra interval: RND minus raw forward error on few pictures.
4. **Tables.** 100 fresh runs an arm from seed 5101 (`count_bonus.py`), with the interval of the difference between a hopeful start with and without a bonus.
5. If time runs out, drop first random-actions-only with a television, then few pictures for the raw forward model. Never fewer runs per arm, never the two-dose pair.

### 12.1 Rates: result (runs of 10 that found the ring; median cells seen where the rule needs it)
| Bonus | 0.0001 | 0.0003 | 0.001 | 0.003 | 0.01 | Chosen |
|---|---|---|---|---|---|---|
| RND | | 5 | 9 | **10** | 8 | 0.003, inside the range |
| ICM | 1 (41 cells) | **3 (44)** | 0 (39) | 1 (42) | | 0.0003 by cells, inside the range |
| raw forward | | 1 (46) | 4 (49) | **3 (51)** | 1 (46) | 0.003 by cells; at the edge until 0.01 was run, now inside |

The review said the raw forward model needs no extension. That held under the first rule only. So it also gets 0.01, before any final run. The pilot table of 3.7 used 0.001 for it.

### 12.2 Finals: result (seed 9101, 20 runs an arm; every number in `televisions.stdout.txt`)
- Fresh pictures, ICM: share 78% (72 to 83) after 1,000 updates beforehand, 35% (24 to 45) after 12,000. The interval at 12,000 is not wholly below 25%, so by the rule above this is **outcome (c)**. The difference of the doses is 42 points (30 to 55), and at 12,000 the agent still stands 20 points (8 to 32) above its own arm without a television. The page prints sentence (c) and these numbers. It does not say "escapes".
- Remote at 12,000 updates: 69% (65 to 72); 33 points (23 to 45) above fresh pictures.
- Few pictures: RND 40% (37 to 41), forward guess 91%; difference 51 points (50 to 54). RND's share rose to 64% and then stayed near 40% for the last 8,000 steps. It was **not** still falling at the end, so the review's wording "still falling when the run ended" is not used.
- Tables: hopeful start against hopeful start with bonus: first ring 401 steps sooner with the bonus (163 to 527); solved 250 sooner (0 to 375), not settled.
- Arms without a bonus are the same runs for "off", "fresh" and "a remote" (the random numbers fall alike), and close to them for "few".

### 12.3 The 12 required changes
| # | Where it is resolved |
|---|---|
| 1 | Section 8 (two causes apart, "not too fast"), lab L4 with steady/fading and gamma 0.95/0, `moving_target.py` |
| 2 | Sections 2, 8 and the closing paragraph; 0.1144 "for this house and this discount" |
| 3 | Section 7, "Were the features trained enough?"; `curiosity.py icm1000 / icm12000`; feature test printed on the page, late bonus inside and outside for every arm in `televisions.stdout.txt` |
| 4 | 12.1; provenance file; "10 runs per setting" on the page |
| 5 | Order kept. Every arm ran; nothing was cut. One departure: whitening was run once more, against "do not rerun", so that the shipped `scaling.py` prints its own output. Same seeds, same medians and ranges as the pilot |
| 6 | Section 7: share of time only, against the own first column; line at 12.1% in the drawing; "watched" |
| 7 | Section 7; see 12.2 for why "still falling" is not said |
| 8 | "in 20,000 steps" at every "never found"; interval for the hopeful start; misleading score with 30% random actions |
| 9 | Section 11, table and Taiga paragraph |
| 10 | Practice 3 (the forgotten factor), practice 1 with the full loop. In practice 1 race day is not paid by the trainer, so its limit is 0.211 and not 0.268 |
| 11 | Section 5 and references, marked "Abstract read" |
| 12 | Section 7 paragraph before the conclusions; provenance |
