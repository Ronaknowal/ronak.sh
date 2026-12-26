# Meta-RL: PEARL, VariBAD & Context-Based Adaptation: stage 1 design

Topic `meta-rl-pearl-varibad-context-based-adaptation`, row M26, section "Agents That Adapt", 26 December 2026. Short name `belief-rl`. Nothing is built yet.

## 1. The question and its answer

**Question.** After a few tries you hold a belief about which job you have got. Should you act as if one guess were true, or plan with the doubt itself? And how does a network learn such a belief?

**Answer in plain words.** A belief is one number per possible job. A try that fails crosses a job out, and the others grow to fill the gap. There are three ways to use it.
1. *Hold one guess for the whole episode.* This is posterior sampling, and it is how PEARL collects its first episodes. It is simple and it finds the job in the end. It can lose much when one episode has room for several tries, because it goes on acting on a guess that has already failed.
2. *Guess again as soon as a guess fails.* On our week this repairs most of the loss.
3. *Plan with the doubt.* This is the Bayes-adaptive plan, the aim of VariBAD. It can also do something that is right for no single job, such as reading a wall map first.

When an episode has room for one try only, all jobs are equally likely and nothing else can be looked at, the three are worth the same.

A network can learn the belief from past episodes without being told which job it had: let it foretell the rewards. That is VariBAD's way. PEARL trains its summary through the critic's error instead. A right belief is not yet a good plan: the policy still has to learn what to do with the doubt.

**Said at once about the simple rivals.** In our week the list on paper ("go through the doors by past share, remember what you saw") gives 28 of 30 minutes, more than acting on one drawn guess per break (22.24), and one less than the best plan (29). The best plan is also one line on paper. A plain recurrent learner without a belief target reaches the best plan too. We use this small world because everything in it can be worked out.

## 2. The world: tea at a new school

A supply teacher works at a different school every week. The staff room, where the tea is, lies behind one of four unmarked doors. The four doors are at the same places in every school. In past schools the staff room was behind door 1, 2, 3, 4 in 4, 3, 2 and 1 of 10. A week has five breaks of eight minutes. Every break starts in the classroom.

| Walk | Minutes |
|---|---|
| classroom to any door | 2 |
| one door to another | 2 |
| classroom to the wall map in the hall | 1 |
| wall map to any door | 2 |

Pay is the minutes spent sitting with tea. The right door found at minute t gives 8 - t in that break. Seen: whether a door hides the staff room, and what the wall map says. A **task** is a school, an RL episode is a break, the papers' "trial" is the *week*.

Checked against both term files, all briefs, `src/learn/data` and `docs/teaching`: no school, teacher, staff room or tea room is in use. (Tea leaves occur once as practice near M4 and M5. The NeRF lesson has a floor plan as its scene; ours is only a sheet in the hall, so we call it a wall map, which also keeps it apart from "plan" as a way of acting.) Near neighbour: M24's hill lookout is also a look that is best on no single task. Ours stands in section 5 only. The main point here is another one: how long a guess is held.

Variants, each with its own purpose:
- **Short break**: three minutes, no wall map, all doors equally likely. One door a break. Here the three ways are equal.
- **Two-minute hall**: the wall map is 2 minutes away. The look no longer pays.
- **Stuck door**: the right door does not open in one break of five. Shows a belief that is not 0 or 1.
- **Fifth door**: a school with a staff room where none was before.

## 3. The story, section by section

Opening paragraph (visible, plain): Monday, first break, eight minutes, four closed doors. You try door 1: a cupboard. Six minutes left. Do you go on to another door, go back and think of a better guess for the next break, or should you have looked at the wall map first? The opening gives the three weekly sums (22.24, 28, 29 of 30), says that a list on paper beats the drawn guess, and promises to show what a network adds: nobody writes the list for it.

| Section | What it says | Why the reader needs it now | Bridge out |
|---|---|---|---|
| 1. Four doors, one belief | past shares as belief before; door 1 empty; cross out and divide by what is left: 0, 1/2, 1/3, 1/6 | without the belief there is nothing to act on | "You have numbers. Which door?" |
| 2. Act as if one guess were true | draw a school from the belief, walk to its door, hold the guess for the whole break (posterior sampling). Break 1 worth 1.8; week 22.24. Beside it: likeliest guess 24, trying past plans in turn (the same 24), one fixed round without memory 20 | the simplest use of a belief, and PEARL's | "Six minutes were left after the empty door." |
| 3. When is holding on free? | short break with even shares: guess, list and best plan all 3.5 of 5. Main week: drop the guess when it fails: 27.41, by share 28 | shows which condition makes the loss: room for several tries in one episode | "Every walk so far was right for some school. Is there a walk that is right for none?" |
| 4. Plan with the doubt | the wall map first: 5 in break 1, week 29. The state is place, minute, breaks left *and belief*; one backup by hand. Two minutes to the hall: do not look, 28 | what Bayes-adaptive means, and that doubt is reduced only if it pays | "All this used the right belief. Who gives it to a network?" |
| 5. Learn the belief by foretelling | records as a set; add up what each says; train on "tea behind the next door?"; never told the school. It finds .40/.30/.20/.10 and 0/.5/.33/.17. VariBAD: memory, code z, foretells past and future, policy reads the belief. PEARL: product of factors, trained through the critic | how a network gets the belief | "Which records may it learn from?" |
| 6. Old records, fresh records | exact belief does not depend on who chose the doors (three-line proof). A small learned one trained only on long records is wrong at the start. PEARL: policy from the whole buffer, summary from recent data; its ablation | why two kinds of data | "Belief learned. Does the plan follow?" |
| 7. A right belief is not a plan | five small learners, same number of weeks: recurrent without belief target, belief by foretelling, both, exact belief given, no memory. All with memory reach 17 of 18 with enough pushing to try; with little pushing most stop at 16, some with the exact belief too | separates belief from plan, with the plain recurrent learner beside | "And when the school is not like the past ones?" |
| 8. When the belief is wrong | fifth door: share 0 can never grow; a share of 1 in 20 kept back finds it in break 5 and costs nothing on usual schools. Stuck door: crossing out for good costs nothing at one in five, a little at two in five | what to check before trusting it | "What have the published methods shown?" |
| 9. What was measured, and what to choose | published results with their conditions; answer; closing table | | practice |

First pass: sections 1 to 5, 7 and 9. Section 6's proof and the lower bound of section 5 are marked "Deeper branch".

## 4. Derivations and exact numbers

All in fractions (`scratchpad/belief-rl/school.py`), no seeds. b = belief over schools, p_d = past share of door d.

**Update.** The chance of "door 1 empty" is 1 for schools 2, 3, 4 and 0 for school 1. Multiply and divide by the sum .6: 0, 1/2, 1/3, 1/6.

**Drawn guess, break 1.** Guess d with chance p_d and be right with chance p_d: (.16 + .09 + .04 + .01) x 6 = 1.8. Likeliest guess: .4 x 6 = 2.4.

**One door a break, by share.** Found in break k gives 6 x (6 - k): 6 x (5 x .4 + 4 x .3 + 3 x .2 + 2 x .1) = 24. Mean break of finding: 2 by share, 2.293 for the drawn guess, 2.5 for even shares.

**List by share, going on within the break.** Doors at minutes 2, 4, 6, 8: .4 x 6 + .3 x 4 + .2 x 2 + .1 x 0 = 4. From the second break on 6 each. Week 4 + 24 = 28.

**Wall map first.** Tea at minute 3: 5 + 24 = 29.

**The same three in the week:**

| Plan (what it is told: shares, walking times, what it sees) | 1 break | 2 | 3 | 5 |
|---|---|---|---|---|
| school known (upper limit) | 6 | 12 | 18 | 30 |
| best with the doubt: wall map, then the door | 5 | 11 | 17 | **29** |
| list by share, go on within the break, remember | 4 | 10 | 16 | **28** |
| draw a guess, draw again when it fails | 3.414 | 9.414 | 15.414 | 27.414 |
| wall map in every break, remember nothing between breaks | 5 | 10 | 15 | 25 |
| likeliest guess, one a break (= past plans in turn) | 2.4 | 6.6 | 12 | 24 |
| draw one guess a break (posterior sampling) | 1.8 | 5.283 | 10.243 | **22.243** |
| the same round in every break, reads nothing, remembers nothing | 4 | 8 | 12 | 20 |

Simulation of 200,000 weeks as a check: 22.226 (standard error .014) and 27.409 (.005).

**Where the loss comes from.** From 22.24 to 29 is 6.76 minutes: 5.17 for holding a failed guess to the end of the break, .59 for drawing instead of going by share, 1.00 for not looking at the wall map. This split goes in that order; another order would give other parts, and the page says so.

**Where they do not differ.** Three-minute breaks, no wall map, even shares: draw, draw again, list and best plan all 3.5 of 5 (one break: .25). With the past shares instead of even ones the draw gets 3.707 and the list, which is the best plan, 4.0. So "one try per episode" alone is not enough; equal shares are needed too. With the wall map in reach (even shares, three-minute breaks) looking first is wrong for one break (0 against .25) and right from two on (1 against .75).

**When looking stops paying.** Five breaks: detour of 0, 1, 2 minutes gives 30, 29, 28. The list gives 28, so at two minutes they tie and beyond it the list is best.

**The state of the plan.** v_k(place, minute, b): best pay with k breaks left. The task itself never changes; only the belief does. This is the belief MDP of the partial-observability lesson with a hidden state that stands still. Reminded in two sentences and linked.

**Foretelling gives the belief.** Ask for q = chance of tea behind the next door, scored by -log q or -log(1 - q). For a fixed record the mean score is lowest when q is the true share among the past weeks with that record (derivative -p/q + (1-p)/(1-q) = 0 gives q = p). That share is the belief. Conditions: the record holds what matters, the network can express it, that record occurs in training, and the training weeks come from the same shares.

**Who chose the doors does not matter for the exact belief.** Chance of a record in school i = p_i x product of (chance of what was seen, given i and the door) x product of (chance of choosing the door, given the record so far). The last product does not contain i, so it cancels when we divide. Condition: the chooser did not know the school.

**Stuck door** (three-minute breaks, right door shut in 1 of 5 breaks): after door 1 shut, .08 against .60: .118, .441, .294, .147. Week, list by likeliest: 2.784, and exactly the same if door 1 is crossed out for good and one starts again after four failures. At 2 of 5: 1.810 against 1.776. At 1 of 2: 1.400 against 1.350. So being too sure is nearly free here. The page prints it so.

**Fifth door** (three-minute breaks): share 0 gives 0 teas in any number of breaks. With 1/20 (or 1/50) kept for "none of these" the fifth door is tried in break 5; usual schools still get 4.0, since the order of the four stays the same.

## 5. Pilots

One thread. Settings seeds 0 to 4 for the learners, 0 to 2 for the belief. All runs are listed in the logs p1, p3, p4.

**A. Learned belief** (`foretell.py`, NumPy, 9 x 4 numbers, softmax of a sum over the set of records, 3,000 steps of 64 weeks, about 1 s a run). It is scored only on tea behind the next door.

| Trained on moments with | nothing seen (should be .4 .3 .2 .1) | door 1 empty (0 .5 .333 .167) | doors 1, 2 empty (0 0 .667 .333) |
|---|---|---|---|
| 0 to 3 doors tried, run 0 | .405 .306 .188 .101 | 0 .518 .322 .160 | 0 0 .672 .327 |
| run 1 | .397 .300 .200 .102 | 0 .492 .331 .177 | 0 0 .650 .349 |
| run 2 | .392 .309 .193 .106 | 0 .506 .327 .167 | 0 0 .667 .332 |
| 2 to 3 doors tried, run 0 | .312 .266 .227 .195 | 0 .416 .357 .226 | 0 0 .667 .332 |
| run 1 | .309 .245 .242 .205 | 0 .412 .353 .235 | 0 0 .655 .345 |
| run 2 | .303 .280 .222 .195 | 0 .456 .338 .206 | 0 0 .711 .288 |

So a belief that learned only from long records is right on long records and too flat at the start. The order of the doors is still right, so the list by share loses nothing. This has the same shape as PEARL's data mismatch, but it is not a test of PEARL.

**B. Five small learners, first version** (`learner.py`, PyTorch, memory of 24, three breaks, 64 weeks x 100 steps = 6,400 past weeks for every arm, 5 runs, exact score of greedy choices). **This version failed its own control.** The arm without memory reached 17.0 of 18, although a policy without memory should get 15. Reason: at the start of a break the network still saw its last walk and what came of it. "Do again what worked last" is enough here. So nothing in that version needed a memory or a belief.

**C. Second version** (`learner2.py`): when a break ends the network reads the result once, then the new break starts with an empty view. Same world, same pay. Every arm is told place, minute, break, last walk within the break and its result.

Mean minutes over 5 runs, of 18 (school known), best plan 17, list by share 16, no memory at best 15:

| Arm | rate .03: push .03 | .1 | .3 | 1 | rate .01, push .3 | rate .1, push .3 |
|---|---|---|---|---|---|---|
| recurrent, reward only (M25's learner) | 16.00 | 16.32 | 17.00 | 17.00 | 16.76 | 16.40 |
| belief by foretelling, policy reads it, no gradient between | 15.88 | 17.00 | 17.00 | 17.00 | 16.72 | 16.96 |
| recurrent plus foretelling | 15.96 | 16.80 | 17.00 | 17.00 | 17.00 | 17.00 |
| exact belief handed to the policy | 16.40 | 16.80 | 17.00 | 17.00 | 17.00 | 17.00 |
| no memory | 12.88 | 14.40 | 15.00 | 15.00 | 14.90 | 15.00 |

"Push" is the entropy bonus that keeps it trying, falling to 0 over training. The control now works: without memory 15.00, the calculated limit. Runs that go to the wall map first at push .03: 0, 1, 0, 2 and 2 of 5; at push .3: 5 of 5 in every arm.

*What the page may say:* with enough pushing every arm with a memory finds the best plan, the plain recurrent learner included; a belief target is not needed on this week. With little pushing learners stop at the list by share, and handing over the exact belief did not prevent it. *What it may not say:* that a belief target never helps, or anything about PEARL or VariBAD. Differences between arms at push .03 and .1 are from five runs and are not claims.

**Time.** learners 26 + 322 + 249 s, belief 7 s, exact plans, checks and tests about 6 s: 610 s, **10.2 of 25 processor minutes**. Peak memory 490 MB for PyTorch (`heavy.sh`).

## 6. Final experiments, fixed before the runs

| Part | Arms | Settings | Runs | Success, as a number | What could come out otherwise |
|---|---|---|---|---|---|
| A exact plans | table of section 4 | none | none | equal to an independent simulation within 3 standard errors | |
| B learned belief | all moments; long records only | as in the pilot | 20 each, seeds from 100 | "learns the belief": largest error over the 15 possible records at most .05 in at least 18 of 20 runs. "Too flat": start share of door 1 below .35 in at least 18 of 20 | if missed, the page prints the errors and drops the word |
| C learners | the five of pilot C | rate .03; push .3 and .03 for all; 100 steps | 20 each, seeds from 100 | "reaches the best plan": 17.0 exactly in at least 18 of 20. "Little pushing": number of 20 that look first, with Wilson intervals. Control: no memory at most 15.0 in all | if exact belief finds the plan in nearly all runs at push .03, the title of section 7 goes and the section says that the belief was the hard part. If arms differ at push .3, the numbers are printed without a reason |

rate .03 and push .3 were best or level for every arm in the pilot and stand inside the lists (.01 to .1; .03 to 1). No reason is given for any difference between the arms at push .03. Expected time: B 45 s, C 5 x 2 x about 33 s = 5.5 minutes, tests 1 minute: together 17.5 of 25. I stop and ask at 20.

## 7. Drawings and labs

Colours, the same everywhere: belief = blue, seen for certain = green, guess being held = orange, wall map = violet, school known = grey. Every colour also has a shape or a word.

Drawings: (1) corridor with classroom, four doors, hall, minutes on the walks; (2) belief bars before, crossed, after; (3) one break as a timeline of eight minutes for the four plans, the held guess with six idle minutes; (4) the two weeks side by side, long break and short break; (5) tree of the best plan's first choice with values 5 and 4; (6) set of records, sum, belief, foretold door; (7) the two methods as one drawing with the parts that differ marked (what trains the summary, what the policy reads, which data); (8) which records go where: whole buffer and recent box; (9) runs of section 7 as dots on 15, 16, 17.

Labs, all play at once with a live result:
1. **A week at a school** (sections 1 to 3). Plays a week. Choose school and plan; belief bars, minute hand and tea minutes move. Shows single weeks and the exact mean.
2. **Should you look first?** (section 4). Sliders: detour 0 to 4 minutes, length of the break, breaks left, shares even or past. Shows exact value of each plan and the best first walk.
3. **Learn by foretelling** (sections 5 and 6). Saved training runs: weeks seen on a slider, belief for a chosen record against the exact one, switch between all moments and long records only.

## 8. Practice (none answered in the body or in a lab state)

1. Three doors with shares 5, 3, 2 of 10: belief after door 2 is empty; value of one break for the drawn guess and the likeliest guess.
2. Two doors, even shares, eight-minute breaks, five breaks, no wall map: compare holding and dropping the guess. Say why the best plan needs no planning.
3. Shares .7, .1, .1, .1: up to which detour does the wall map pay? (The list finds tea at minute 3.2 on average.)
4. New world, a relief bell-ringer and three light switches in a dark tower: decide which condition for "holding a guess is free" fails.
5. A noisy clue: the caretaker is right in 3 of 4 cases. Update by hand, then a second caretaker who agrees.
6. Find the fault: a colleague trains the summary on whole old weeks and complains that the first break goes badly.
7. Read a claim: "PEARL beats RL² by 20 to 100 times". Name three conditions that are missing.
8. Shares 6, 3, 1 of 10 and "none of these": how much can you hold back before the order of the doors changes?

`check_leaks` compares these answers with all lab states and printed outputs; lab 2 leaves out shares .7/.1/.1/.1 and two-door schools.

## 9. Overlaps

| Matter | Taught there | Reminded here | New here |
|---|---|---|---|
| belief update, belief as state | Partial Observability, Belief States & Recurrent Policies, sections 3 to 5 | one sentence each | hidden thing is the task and stands still |
| Thompson sampling | Exploration vs Exploitation, section 6; section 11 names one world per episode | "draw, act, update" | cost of holding the draw through a long episode |
| memory in a network's state | Recurrent Meta-Learners (RL², SNAIL) | one sentence | same learner beside a belief target |
| task families, week/trial, map of three ways, gradient steps | Meta-Reinforcement Learning | two sentences | the third way |
| set encoder | Conditional Neural Processes (CNP) & Neural Processes | "order does not matter" | product of factors in PEARL |
| lower bound, code, gradient through a draw | VAE & ELBO, sections 2 to 5 | names and link | bound at every step; belief before = last belief after |
| replay buffer, random actor, two critics | SAC, sections 6 to 9; On-Policy, Off-Policy & Importance Sampling, sections 1 and 9 | names and link | two samplers for two kinds of data |
| honest beliefs, coverage | Bayesian Meta-Learning (BMAML, VERSA) | link | share 0 never grows |

Not written: that gradient steps cannot explore (META round 25). M24 has the credit for first tries.

## 10. Symbols and words

Kept: S_t, A_t, R_{t+1}, gamma, pi_theta, b (belief), v_k, h_t (memory), \mathcal{D} (buffer), T_i, theta, *belief before / belief after*, *past tasks / new tasks*. z = code of the task, as in PEARL; VariBAD's paper writes m, said once. New: *week* (papers: trial; horizon H+), *break* (RL episode), *guess held / dropped*, *school known*, p_d (past share of door d; a belief before, not a policy), *push* only in the settings table, explained as entropy bonus. Not used: tau for trajectories (in words), r for readings.

## 11. Prerequisites and links

Prerequisites: "Partial Observability, Belief States & Recurrent Policies"; "Exploration vs Exploitation (ε-greedy, UCB, Thompson Sampling)"; "Recurrent Meta-Learners (RL², SNAIL)"; "Meta-Reinforcement Learning". Named where needed, not required for the first pass: "SAC (Soft Actor-Critic) & Maximum Entropy RL"; "VAE & ELBO"; "On-Policy, Off-Policy & Importance Sampling"; "Conditional Neural Processes (CNP) & Neural Processes"; "Bayesian Meta-Learning (BMAML, VERSA)".
Links in already present: recurrent-meta.jsx, small-codes.jsx. Out also: "Meta-Learning Benchmarks", "Sim-to-Real Transfer & Domain Randomization".

## 12. Claim ledger (read on 26 December 2026)

Marks: T = text extracted from the PDF, read at the place; P = page also looked at as a picture; W = only through a fetching tool's quotations, to be opened again before printing.

| Claim | Source | Read |
|---|---|---|
| Posterior sampling for RL: draw one MDP per episode, follow its best policy for the episode; introduced by Strens; "neither Bayes-optimal, nor a direct approximation of this"; bound on expected regret under the prior | Osband, Russo, Van Roy 2013, arXiv 1306.0940, sections 1 to 3, footnote 2 | T |
| PEARL: product of Gaussian factors, order of transitions free; first z from the prior, z held for an episode | Rakelly et al. 2019, arXiv 1903.08254v1, 4.1, 4.2 | T |
| Summary trained by the critic's Bellman loss; better in their tests than reconstruction or actor return | 5.1 | T |
| Policy data from the whole buffer, context from recently collected data, recollected every 1,000 steps | 5, algorithm 1 | T |
| Context from the whole history "significantly hurts" (Half-Cheetah-Vel); same batch for both lies between | 6.3, figure 6 | T, P |
| Fixed code instead of a drawn one fails on sparse navigation | 6.3, figure 7 | T, P |
| 20 to 100 times fewer training samples than ProMP, MAML-TRPO, RL² (own PPO version); six MuJoCo tasks, three seeds, scored after two trajectories of context | 6.1, figure 3 | T |
| Sparse navigation trained with dense reward | 6.2 | T |
| Released PEARL code: README says ant-goal is not reproduced correctly and the RNN encoder is incorrect | github.com/katerakelly/oyster, README | W |
| VariBAD: code foretells the whole trajectory, past and future; belief before = last belief after; policy reads mean and spread; RL loss not sent through the encoder | Zintgraf et al. 2020, arXiv 1910.08348v2, section 3 | T |
| 5 x 5 grid, 20 seeds: Bayes-optimal as good as the oracle from episode 2, posterior sampling needs six, VariBAD from episode 3; VariBAD and RL² both close to Bayes-optimal; exactly so in 4 and 0 of 20 seeds. The paper prints H+ = 45 in 5.1 and 60 in B.3 | 5.1, B.3 | T |
| MuJoCo, 5 seeds: VariBAD and RL² adapt within the first episode; RL² lower on Cheetah-Dir; PEARL good from episode 3, not made for one episode, needs far fewer training samples | 5.2, figure 4 | T, P |
| Unknown tasks: inference wrong and policy cannot read the changed belief | section 6 | T, P |
| Sparse HalfCheetahDir: VariBAD -1.1, RL² -.7, PEARL -.1, exact belief without bonus -3.0, HyperX 819.6; PEARL not made for one episode | Zintgraf et al. 2021, arXiv 2010.01062, table 1, footnote 1 | T, P |
| Treasure Mountain, 10 seeds: HyperX climbs in all; VariBAD, RL² and belief learning walk the circle | 5.1, figure 2 | T |
| Belief network trained with the true task; belief independent of the policy that made the data | Humplik et al. 2019, arXiv 1905.06424v2, section 2, equations 2 and 3 | T |
| Posterior sampling explores only with policies that assume a known task; chef example | Beck et al., arXiv 2301.08028, section 3.4, figure 3.9 | T |
| With hypernetworks the black-box learner is level with or above VariBAD (2,400 against 2,200 on Cheetah-Dir; without: 1,200 against 2,000) | same, table 3.2 | T |
| A tuned recurrent off-policy learner beats VariBAD on Cheetah-Dir and is worse on Ant-Dir | Ni et al. 2022, arXiv 2110.05038, section 5.1 | W |
| ML10 test success: MAML 31.6, RL² 35.8, PEARL 13 (average maximum, 10 seeds) | Meta-World v2, table 1 | from M24's ledger, checked there by its reviewer |

HyperX's row on the exact belief is the published partner of our section 7: there too the right belief alone did not give the plan.

## 13. Open questions for the design reviewer

1. The wall map is a look, like M24's hill. I keep it for section 4 only and let the held guess carry the lesson. Is that far enough apart?
2. Section 7 shows five learners that all succeed at one setting and mostly stop early at another. Is one table and one drawing the right size, or should it shrink to a paragraph?
3. The best plan needs only a one-line rule here. I say so in opening, section 4, answer and table. Enough?
4. A belief that is too sure costs almost nothing with a stuck door. I print this and let the fifth door carry the warning. Agreed?
5. PEARL itself is not run. Its data mismatch is shown by its own ablation and by our learned belief on long records, with the words "same shape, not a test".

DESIGN READY

## Design review (26 December 2026, independent design reviewer for META)

**APPROVED WITH CHANGES.** The exact part is right to the last figure and carries the lesson. One thing must be repaired before the finals: the learners' foretelling arm does not learn the belief, because its target looks at doors that were chosen later. The rest is wording, two conditions and a smaller section 7.

Own checks: `scratchpad/metareview/m26a.py` (own solver over sets of open doors, own rules, stuck door, target of the learners). About 2 processor minutes, no network trained.

### What I recomputed
| Matter | Result |
|---|---|
| 29, 28, 27.414, 25, 24, 22.243, 20; also for 1, 2 and 3 breaks | all right |
| Detour 0, 1, 2, 3: 30, 29, 28, 28 | right |
| Short breaks: even shares .25 and 3.5 for draw, draw again and list; past shares 3.707 and 4.0; wall map 0 against .25 for one break, 1 against .75 for two | right |
| Stuck door 2.784 / 2.784, 1.810 / 1.776, 1.400 / 1.350 | right |
| Practice 3 (3.2 minutes) | right |

### Changes

1. **The foretelling arm in `learner2.py` has the wrong target.** At every moment it is scored on *all* doors tried in the whole week, later ones included. Which doors are tried later depends on what was found: under the list by share door 4 is tried only when it holds the tea. So at the first moment the lowest score is not at the belief. I computed the minimum: if the week is played as the list by share, it lies at **.278, .290, .268, .164** instead of .4, .3, .2, .1; door 2 even comes before door 1. With the wall map first, with every door asked, with the next door only, or with doors in an order drawn beforehand it is at .4, .3, .2, .1. So pilots B and C say nothing about foretelling with little pushing.
   Repair: score only the *next* door tried after each moment, as `foretell.py` does, or all four doors with the answer known at the end of the week. State which. Add the condition to section 4: **"the door asked about was chosen from the record so far, not from what came later."** This is a good point for the page, in three sentences with the four numbers above. I have not derived what this means for VariBAD, whose decoder also sees the later part of the trajectory: do not claim anything about it.

2. **"Who chose the doors does not matter."** The proof is right for the *exact* belief. Three conditions: the chooser used only the record (and chance), not the school; the record is complete; shares are the same. Then separate it clearly from learning: which records occur, and which question is asked, does matter for a trained belief. Humplik et al. say the first in the same words (posterior independent of the policy, given the trajectory).

3. **Long records only.** The reason holds in this form: the empty record never occurred in training, so nothing in the score fixes the answer there; that the answer comes out *flat* comes from this small additive model and its start at zero, and another model could be wrong in another way. Write "wrong at the start, here too flat". "Same shape, not a test" is enough beside PEARL's figure 6, if both sentences stand together: PEARL's ablation is on one task (Half-Cheetah-Vel, three seeds) and its cause was offered, not isolated.

4. **The drawn guess and PEARL.** One draw a break is the exact form of posterior sampling with a break as the episode, and Osband et al. call their method neither Bayes-optimal nor a direct approximation of it. PEARL draws z at the start of an episode, holds it, and updates its belief from the collected episodes: that is the same scheme. But PEARL's policy is a trained network that also sees the state. In our week the state could show the empty door, and such a network might learn to go on. So say: "This is the rule that PEARL's scheme follows if the policy trusts its guess. We did not run PEARL." Keep 22.24 under the name *drawn guess, held*, never "PEARL".

5. **The split of 6.76.** Right, but one order only. Print the range: dropping a failed guess is worth 5.17 while guesses are drawn, 4.00 if one goes by share, and nothing if the wall map is read first; going by share is worth 1.76 while guesses are held and .59 afterwards. One sentence in place of the table of parts: "Most of it is lost by holding on."
   Show how the loss depends on the length of the break, from my run (five breaks; held, drawn again, list, best): 4 minutes 7.41 / 8.25 / 8.6 / 9; 6 minutes 14.83 / 17.76 / 18.2 / 19; 12 minutes 37.07 / 47.41 / 48 / 49. This is the better answer to section 3's question than a second setting alone.

6. **The list gets 28 of 29.** The story survives, because its question is how to *use* a belief, and the list is one of the uses. Say in the opening, section 2, the answer, the closing table and Readiness: "Remember what you saw and go by past share: 28. That is one minute from the best." The question "what does a network add?" gets its answer in one line: nobody has to write the list; on this week it finds nothing better than the one-line plan.
   A one-line best plan is enough to teach planning with doubt *if the page also shows where the answer flips*. You have the cases: detour below 2 minutes look, at 2 a tie, beyond it do not; short breaks with even shares: do not look with one break left (0 against .25), look with two (1 against .75). Put these two flips in section 4, not only in lab 2. The rule then reads "look if the detour is smaller than what the search costs", and the reader sees what the plan depends on.

7. **Section 7: a paragraph and one small table, no drawing.** Four arms (recurrent; belief by foretelling, corrected; exact belief; no memory), two amounts of pushing, number of 20 runs that find the best plan. Drop "recurrent plus foretelling". Say that the first version failed its control and why (it still saw its last walk), in two sentences.
   Allowed: "With enough pushing every learner with a memory finds the best plan, the one without a belief target too. So this week does not show that a belief target is needed." "Some runs that were *given* the exact belief still stopped at the list": allowed after 20 runs, with the count. Not allowed: any order of the arms at little pushing, any sentence about VariBAD or PEARL. HyperX's table is the published partner: the exact belief without bonus gets -3.0; with a bonus on the belief -3.6, on the state 639, with their own bonus 824. Print all four, since these rows decide the sentence.

8. **Too sure is nearly free: agreed, with its condition.** It holds for these shares and for the list by likeliest. With shares .7, .1, .1, .1 (five breaks) crossing out costs 3.165 against 3.088 at one in five and 2.202 against 1.992 at two in five, because the first door is worth a second try before the others. Print one of these beside the free case and give the reason. For the fifth door: 1 in 20 kept back changes nothing on usual schools only while it is smaller than the smallest share after rescaling (limit 1 in 11) and only for the list. Someone who reads the wall map finds the fifth door without any share kept back: say it, or the reader will.

9. **Papers.** Opened now: PEARL's repository says "The ant-goal experiment is currently not reproduced correctly" (note of 22 May 2020) and lists the RNN encoder as "currently incorrect": print with that date and the day of reading. Ni et al. (section 5.1): their *best single variant* is ahead of VariBAD on Cheetah-Dir and behind it on Ant-Dir; VariBAD's curves were copied from its public repository, so it is a comparison across code bases; no numbers in the text. I saw it through a fetching tool; the figure must be looked at. In PEARL's, VariBAD's, HyperX's, Humplik's and Osband's texts I found the places I looked for as you state them: 20 to 100 times, three seeds, scored after two trajectories, code held for an episode; 4 and 0 of 20 seeds, H+ of 45 and 60; no RL loss through the encoder; the HyperX row.
   One table: what is learned, which loss trains the summary, what the policy reads, which data. PEARL: critic's error, a draw of z, recent data for the summary and the whole buffer for the policy. VariBAD: foretelling (a bound), mean and spread, fresh data. Humplik: the true task as target. RL²: reward only.

10. **Borders.**
    | Lesson | Adds |
    |---|---|
    | M24 lakes | what the first tries are paid for; a gradient step as the way to adapt |
    | M25 cats | memory inside a network, scored over the whole stay; belief planned exactly as a yardstick |
    | M26 school | the belief as an object: hold a guess, drop it, or plan with it; how a network learns it; when it is wrong |

    Print these three lines (or their sense) at the start. The wall map is close to the hill, but its job here is another: M24 shows that a look can be best on no single job, M26 shows *when* it pays and that this is a sum over the belief. One link sentence, no second telling of "right for no single school" as news. The published partial-observability lesson owns the update and the belief as state.

11. **Length and words.** Nine sections are the limit. Section 8 may be half a screen for each case. "Likeliest guess = past plans in turn (24)" and "draw again" stay in the table, not in the opening: the opening gets three numbers (22.24, 28, 29). *Push* is called entropy bonus once, with the link.

### Open questions
1. Yes, far enough with change 10. 2. A paragraph and a small table. 3. Yes, with the two flips. 4. Agreed, with the condition. 5. Right decision; wording as in 3 and 4.

### Plan (about 6.5 minutes more, about 17 in all)
| Run | Runs | Minutes |
|---|---|---|
| A exact | none | under .1 |
| B learned belief, all moments / long records | 20 each | .75 |
| Check of the corrected target: foretelling arm, push .03, .1, .3 | 5 each, settings seeds | .5 |
| C four arms, push .03 and .3 | 20 each, seeds from 100 | 4.5 |
| Tests | | .75 |

The right runs, and 20 seeds are enough: counts with Wilson intervals, no ranking. If the corrected arm does not reach 17.0 at push .3 in the check, stop and report. For B add the error at the belief after the *list* has chosen the doors, so that the page has the condition of change 1 measured once.

### Limits
I trained no learner; the shift in change 1 is computed for the target, not measured in your network. VariBAD's figure 4 and PEARL's figures 6 and 7 were not looked at by me. No command was refused; one page (the PDF of Ni et al.) was too large, so I read its HTML copy.


## Author response and frozen plan (26 December 2026, written before any final run)

All eleven changes are accepted.

### Checked with own code first (`scratchpad/belief-rl/target.py`, `foretell.py`)
| Point | Own result |
|---|---|
| lowest score at the first moment, whole week, list by share | .2777 .2905 .2679 .1639: as the reviewer says. Asked one by one the shares are .4, .5, .667, 1, because door 4 is tried only when it holds the tea |
| every door asked, or an order drawn beforehand | .4 .3 .2 .1 |
| shares .7/.1/.1/.1 | 3.165 / 3.088 at one in five; 2.202 / 1.992 at two in five |
| other break lengths (held, drawn again, list, best) | 4 min 7.41 / 8.25 / 8.6 / 9; 6 min 14.83 / 17.76 / 18.2 / 19; 12 min 37.07 / 47.41 / 48 / 49 |
| range of the split | dropping 5.17 while drawing, 4.00 by share; by share 1.76 while holding, .59 afterwards |
| kept back for "none of these" | free below 1 in 11 |

**The small belief network of section 6** (`foretell.py`) did not have the fault: it is scored on one door, and the order of the doors was drawn beforehand. While rewriting it for the page I made a related mistake myself: when tea had been found before the drawn moment I moved the moment back to the find, so that the moment depended on the tea. The list arm then began at .729 (3 runs). Such moments are now left out.

**Repair of the learners' target.** The belief at each moment is scored on what the *next walk* shows: tea or not if it goes to a door, the name on the sheet if it goes to the wall map. The walk is chosen from the record so far. I took this in place of "next door", because after the wall map the next door does depend on what the map said.

**Check of the corrected target** (learner3.py, settings seeds 0 to 4, 100 steps): push .03 16.28, .1 16.28, .3 **17.00 in all five runs**. Learned belief before the first walk at push .3: .41 .29 .20 .11 / .40 .28 .20 .11 / .41 .29 .20 .10 / .42 .28 .20 .10 / .37 .35 .18 .11. The condition for going on is met.

**Time so far:** 10.2 + target .1 + check .5 + `foretell.py` twice .4 = 11.2 minutes.

### The runs
| Part | Arms | Settings | Runs | Line fixed now |
|---|---|---|---|---|
| A exact plans | all of section 4, further break lengths, .7/.1/.1/.1 | none | none | simulation within 3 standard errors |
| B learned belief | all moments; late moments only; list with the next door; list with the whole week | 3,000 steps, 64 weeks, rate .05, as in the pilot | 20 each, seeds from 100 | "learns the belief": largest error over the 15 records at most .05 in 18 of 20. "Too flat at the start": door 1 below .35 in 18 of 20. "Next door is right for the list too": door 1 within .05 of .4 in 18 of 20. "Whole week teaches a wrong start": door 1 below .35 in 18 of 20 |
| C learners | recurrent, foretell, exact, forgets | rate .03, push .3 and .03, 100 steps of 64 weeks | 20 each, seeds from 100, the same start numbers | "finds the best plan": 17.0 in 18 of 20. Control: forgets never above 15. At push .03 only counts with Wilson intervals, no order |

Expected: B 1.0, C 4.5, tests .7, one repeat of the shipped programs' short outputs .2: 17.6 in all, a little over the 17 agreed. **At 15 minutes I compare.** Cuts in this order: (1) the late repeat of outputs, since the final runs are the shipped outputs; (2) "forgets" at push .03; (3) "exact" at push .3. Never above 20.

### What could come out otherwise
B misses a line: the page prints the errors and drops the word. C: an arm with a memory misses 18 of 20 at push .3: the page gives the count and does not say "every learner". No run with the exact belief stops at the list at push .03: the sentence about it goes.

## Results against the plan (after the runs)

| Line fixed before | Outcome |
|---|---|
| B "learns the belief": largest error at most .05 in 18 of 20 | met, 20 of 20 (.019 to .044) |
| B "too flat at the start": door 1 below .35 in 18 of 20 | **missed by one run: 17 of 20** (.303 to .362). The page prints the range and drops the word |
| B "next door is right for the list too": within .05 of .4 in 18 of 20 | met, 20 of 20 (.390 to .417) |
| B "whole week teaches a wrong start": below .35 in 18 of 20 | met, 20 of 20 (.269 to .291; exact minimum .278) |
| C "finds the best plan" at push .3: 17.0 in 18 of 20 | met: recurrent 19, foretell 20, exact 20 |
| C control: forgets never above 15 | met: 15.0 in all 20 at push .3, 11.4 to 15.0 at .03 |
| C push .03, counts only | recurrent 0, foretell 3, exact 13, forgets 0 of 20. With the exact belief 7 runs missed the best plan, 6 of them at the list |

**What came of each change of the review.** 1 target repaired, trap in section 5 with the four numbers, condition printed in bold. 2 three conditions in section 6, separated from learning. 3 as asked, without "flat". 4 wording as asked; "drawn guess, held" everywhere. 5 one sentence and a drawing over the length of a break. 6 the list stands in all five places; both flips in section 4. 7 a paragraph and one table with four arms; "recurrent plus foretelling" dropped. 8 table with both sets of shares; limit 1 in 11; the map finds the fifth door. 9 Ni's figure 2, VariBAD's figures 4 and 5, PEARL's figures 6 and 7, HyperX's table 1 and the survey's table 3.2 looked at as pictures; repository note printed with both dates. 10 table of three lessons at the start; one link to the hill. 11 done.

**Ledger, changed marks.** Ni et al. 2022: caption and figure 2 now read and seen (their own learner is ahead of VariBAD on Cheetah-Dir and behind it on Ant-Dir; curves stop at 20 and 30 million steps, VariBAD's go on to 100 million), table 7 (4 seeds). The PDF was too large for the fetching tool; read on ar5iv, no refusal by any site. PEARL's README: read at the repository. Survey, table 3.2: seen.

**Time.** 11.2 before the finals, `foretell.py` 1.15, learners 2.8, exact programs, results and tests about .4: **15.6 processor minutes**. At 15 I compared with the plan and took the first cut (no late repeat of the outputs; they are the final runs' own output).
