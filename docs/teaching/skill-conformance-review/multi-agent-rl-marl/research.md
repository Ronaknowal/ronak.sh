# Multi-Agent RL (MARL): design (stage 1)

Status: **design approved with 13 changes, 25 December 2026; lesson built the same day.** Section 13 records each change; section 14 is the plan that was fixed before the final runs and replaces the plan in section 8. Topic id `multi-agent-rl-marl`, row 28, level advanced. Files `marl`, port 7528, build folder dist-marl, CSS prefix `mar-`. The catalogue holds a title only and there is no topic note, so scope comes from row 28 of rl-brief.md, the coordinator's seven points and the research here. Author record, not an independent review.
Pilot code, logs and paper texts: `<scratchpad>/marl/pilots/` (`exact.py`, `games.py`, `lamp.py`, `last.py` for section 3; `strike.py`, `train.py`, `cross.py` for networks; `PLAN-before-runs.txt`, written before any network run) and `<scratchpad>/marl/papers/`. NumPy, SciPy, torch 2.6, processor, one thread.

## 1. Learner, question, scope

**Reader.** Knows MDPs, Q-learning, observation against state, policy gradients, PPO, and a critic with actions as input (DDPG). New to more than one learner, and to games.

**Opening (plain visible paragraph, before section 1).** Between two scenes the stage of a small theatre goes dark for a few seconds. Mira waits in the left wing, Joss in the right. The big backdrop needs both of them at the same moment. Mira has tried it several times; each time Joss was busy with something else and it fell. So now she carries stools. Joss has the same story about Mira. Each of them has learned something true. Why does the backdrop stay on the floor?

Answered in section 4: each learned the right answer to a partner who was still learning. The closing section answers it again in one sentence.

**Main idea.** One learner faces a world that stands still. When others learn too, they are part of its world, so the world moves, and "the best act" depends on what they do. Training together can steady the learning and share out credit. It cannot give anyone, at the moment of acting, news they do not have, and it does not by itself pick the best of several agreements.

**Outcomes.** The reader can
1. write a small stochastic game, fix the others' policies, and compute the MDP that one agent then faces;
2. find best responses and equilibria in a table, and say what an equilibrium does not promise;
3. solve a two-by-two contest that has no steady pair of fixed choices;
4. trace independent learners to a poor pair, and show the part played by the partner's own exploration;
5. compute one agent's credit inside a shared reward;
6. say whether a table can be written as a sum, as a monotone mix, or as neither, and what the fitted form then chooses;
7. say what an all-seeing critic changes and what it does not;
8. handle an agent that finishes before the team, in the value target and in the stored data;
9. report a team's score together with the partners or opponents it was measured with.

**Title** kept. **Prerequisites** (exact titles; the catalogue records none): Q-Learning & SARSA; Partial Observability, Belief States & Recurrent Policies; PPO (Proximal Policy Optimization); DDPG, TD3 & Continuous Action Spaces. Recalled and linked: MDPs, Bellman Equations & Dynamic Programming; Policy Gradient Methods (REINFORCE, A2C); Baselines, Advantage Estimation & GAE; RL Environment Contracts, Termination & Evaluation.
**First-pass route:** 1 to 5, 7, 8, 10, 11. Deeper, marked in the first line: the end of 3, 6's second half, 9.

### Overlap decisions

| Neighbour | Read | Decision |
|---|---|---|
| MDPs (1); Q-Learning (6) | headings, terms | Own the Bellman equations and the update. We change one thing: the others' acts inside p |
| Partial Observability (9) | design | Owns belief and memory. We need "each acts on its own view". The name Dec-POMDP is given once. No belief over partners |
| Policy Gradient (12), GAE (13) | terms, headings | Own the theorem and the baseline proof. The counterfactual baseline is one more baseline that does not depend on the agent's own act: link the proof |
| PPO (15) | headings | Clip and loop recalled in one sentence |
| DDPG, TD3 (16) | design | Owns the actor climbing a critic. MADDPG is taught as "the critic also reads the others' acts" |
| Contracts (7) | terms, headings | Owns masks and reporting. New here: one agent's exit is not the end of the team's episode |
| Self-Play (29) | no design | Theirs: fictitious play, schedules, leagues, Elo, populations. We name and link. We show a circling pair and the word *exploitability*, then stop |
| Landmark systems (30) | no design | Games with turns and search. One link |
| **GAN Fundamentals, section 8; Mode Collapse** (published) | matching passages | The only published lessons that teach best response and equilibrium. They own two gradient learners that circle or spiral. We show our own contest in one drawing and link; no analysis of step sizes or remedies |
| Agent-as-a-Judge & debate (published) | matching passages | Uses "Nash equilibrium" for a debate. One link at the end |
| Multi-Agent RL & Market Simulation (planned, trading) | title and outline | A use of this lesson. Link as planned |
| Convex Duality (published) | title | Linear program for larger contests: one link |

No published lesson teaches game theory as such, so sections 2 and 3 teach the little that is needed. The catalogue's "Quant Interview Mathematics (... Game Theory)" is only planned.

**Canonical treatment compared:** Albrecht, Christianos and Schaefer, *Multi-Agent Reinforcement Learning* (MIT Press, 2024; free from the authors). Only its contents page has been read so far; chapters 3 to 6 and 9 are to be read before building. Deliberately left out, each with one sentence: correlated equilibrium, regret matching, opponent modelling, learned communication, mean-field methods, social dilemmas (one line in 2). Mixed settings, neither pure team nor pure contest, get a table in 2 and practice 1.

## 2. Worlds (all invented; the page says so)

**A small theatre.** A search of the terms file, the finished RL pages and the other designs finds no theatre.

| Name | Who | Used in |
|---|---|---|
| **A. The tangled rope** | Mira, Joss; two states; one shared reward | 1 |
| **B. The dark change** | the same two; one table | 2, 4, 5, 6, 7 |
| **C. The side door** | a child without a ticket, an usher | 3, 11 |
| **D. Tonight's play** | Mira sees which play is on, Joss does not; a red or a blue cue card | 8, 11 |
| **E. Strike the set** | the same two on a 3 x 5 stage | 10, 11 |

**B's numbers are not ours:** they are the *climbing game* of Claus and Boutilier (1998), with acts renamed. Mira is their row agent B, Joss their column agent A. Said beside the table.

| Mira \ Joss | backdrop | wagon | stool |
|---|---:|---:|---:|
| **backdrop** | 11 | -30 | 0 |
| **wagon** | -30 | 7 | 6 |
| **stool** | 0 | 0 | 5 |

No real data: the questions need worlds whose best team is known. The page says so.

## 3. The points to settle

**3.1 A stochastic game, and the MDP inside it (world A, exact).** Definition: states, one set of acts per agent, p(s', r | s, **a**) with the joint act **a**, one reward per agent, gamma. One agent: an MDP. One state: a table game (Littman's two special cases).
States *free* and *tangled*, gamma = 0.9, both paid the same. Free: both lift, +10, stays free; both tidy, +2, stays free; one of each, 0, rope tangles. Tangled: both untangle, 0, free; one untangles, +1, free with chance 0.5; both tidy, +2, stays tangled.
Joss lifts with chance p_lift when free and always untangles when tangled. Then Mira has an ordinary MDP: her reward and next state are averages over Joss's acts.

| Joss lifts with chance | Mira's reward for lifting | stays free after lifting | value of lift | value of tidy | best when free |
|---:|---:|---:|---:|---:|---|
| 0.9 | 9 | 0.9 | 82.57 | 67.82 | lift |
| 0.5 | 5 | 0.5 | 34.48 | 30.48 | lift |
| 0.2 | 2 | 0.2 | 14.48 | 14.52 | tidy |
| 0.1 | 1 | 0.1 | 15.18 | 16.88 | tidy |

Best act when free changes at 0.203, when tangled at 0.352. The rope never changed; Joss did. *Three separate consequences:* (i) the target of Mira's Q-learning moves, so the proof of row 6, which needs one fixed MDP, does not apply; (ii) a stored step (s, own act, r, s') describes an older Joss, so replay mixes several worlds; (iii) with the joint act in the record, p does not depend on anybody's policy. This is the argument of MADDPG. Joint best: 100 from free, 90 from tangled.
Fair limit: "the proof does not apply" is not "it fails". Many such learners settle.

**3.2 Best response and equilibrium.** Best response: best act against given policies of the others. Equilibrium: everybody plays a best response at once, so nobody gains by changing *alone*. It does not say that the pair is good, that it is the only one, or that learners get there.
World B has two in fixed choices: both on the backdrop (11) and both on the wagon (7). At 7, Mira alone could get 6 or -30, so she stays, though 11 exists. Best-response arrows from all nine starts and both orders of moving: (stool, stool) ends at 7 in either order. From (backdrop, wagon) it ends at 7 if Mira moves first and at 11 if Joss does.
*Several equally good ones:* world D. Red can mean either play; both codes give 1. Choosing the *same* one is a problem of its own (section 11).

**3.3 A contest with no steady fixed pair (world C).** The child tries the side door (sees the whole play, 1) or the window (half the view, 0.6). The usher guards one. Met at the guarded place: 0. The child gets, the usher loses.
Fixed choices chase each other through all four pairs. With chances: child at the door 0.375, usher at the door 0.625, value 0.375 whatever the other does. **The surprise:** the door is worth more, so the usher guards it more, and the child goes there *less* than half the time.
*With several tries (a stochastic game):* met means sent back with one try fewer. Table for h tries left: door/door v_{h-1}, door/window 1, window/door 0.6, window/window v_{h-1}. Solve one small contest per state, backwards: v = 0.375, 0.540, 0.593 and door chance 0.375, 0.265, 0.115. The maximum of the Bellman equation is replaced by the value of a contest. That is the backup of minimax-Q (Littman). For larger tables it is a linear program. Conditions: two agents, exactly opposed rewards.
*Two learners that adjust chances by a gradient* (exact averages, step 0.1): distance from (0.375, 0.625) starts at 0.177, is 0.154 after 500 steps, 0.242 after 5,000, 0.400 after 20,000. The *averages over time* are 0.376 and 0.629. One drawing; the reason and the remedies belong to GAN Fundamentals section 8 and to row 29.

**3.4 Independent learners take the wrong turn (world B).** Against an evenly choosing partner:

| | backdrop | wagon | stool |
|---|---:|---:|---:|
| Mira | -6.33 | -5.67 | 1.67 |
| Joss | -6.33 | -7.67 | 3.67 |

So both start with stools. The name in the literature is *relative overgeneralisation* or action shadowing.
**What the partner's exploration does (exact).** Both are epsilon-greedy. A greedy pair is *steady* if each greedy act is best against the other's explored behaviour.

| epsilon | steady greedy pairs |
|---|---|
| below 0.081 (3/37) | (backdrop, backdrop) 11; (wagon, wagon) 7 |
| 0.081 to 0.12 | 11; (Mira wagon, Joss stool) 6 |
| above 0.12 (tried to 0.5) | 11; (stool, stool) 5 |

Reading: a partner who sometimes tries things makes the wagon too risky, so the learners rest at a pair that is *not* an equilibrium of the table. It is one of the game with exploration in it.
*Pilot, 2,000 tabular runs, 3,000 rounds, step 0.1, start 0:*

| learner, epsilon | 11 | 7 | 6 | 5 | other |
|---|---:|---:|---:|---:|---:|
| independent, 0.1 | 122 | 0 | 185 | 1,692 | 1 |
| independent, 0.3 | 0 | 0 | 148 | 1,851 | 1 |
| one table of joint values, 0.1 | 536 | 1,464 | 0 | 0 | 0 |
| one table of joint values, 0.3 | 2,000 | 0 | 0 | 0 | 0 |

At 0.1 most runs still show 5, although 6 is the steady pair: the two acts differ by only 0.17 there, and 3,000 rounds with a fixed step do not separate them. The joint table at 0.1 has simply not tried the backdrop together often enough (chance per round about 0.001). The joint table is a *single controller* that also picks both acts. It is not the "joint action learner" of the paper, which keeps joint values but picks its own act against beliefs about the other, and which did little better than independent learners there. This difference is said on the page.
Published check: in a benchmark that repeats this table 25 times per episode, eight of nine deep methods have mean *maximum* returns of 170 to 185 (175 is 7 each time, 275 would be 11), and independent Q-learning 195 with a spread of 68. In the related penalty game with penalties of -25 or worse, all nine end at 50, the safe pair.

**3.5 Credit in a shared reward.** n_ag hands, each right with chance 1/2, team reward = number right. The correlation of my act with the reward is 1/sqrt(n_ag): 0.71 (2), 0.45 (5), 0.14 (50). The mean lesson is right; the noise grows.
*Counterfactual credit:* keep the others' acts, replace only mine by my average act: hat A^i = q(s, **a**) - sum over my acts of pi^i q(s, others, my act). In world B with even policies, wagon beside wagon: Mira's credit 7 - (-7.67) = 14.67, backdrop beside wagon -30 + 7.67 = -22.33. In the counting world the credit no longer depends on the others.
Null: with one agent it is the ordinary advantage. It needs a joint critic, and it is COMA's advantage. The *lazy agent* (VDN paper: a second agent learns not to try, because its trying spoils the first one's work) is told as that paper's observation, not reproduced.

**3.6 Value factorisation: what the form can say.** Each agent has its own score U^i(own view, own act); a mix gives Q_tot. If raising any U^i never lowers Q_tot, then everyone picking its own highest score picks a highest Q_tot. That makes the maximum cheap and lets each act alone.
*Sum (VDN).* The gain from my act is the same whatever you do. *Monotone mix (QMIX).* The size of my gain may depend on you, and on the state, but the *order* of my acts may not.
Exact for finite tables: a monotone mix can be any table that rises (or stays) along some order of rows and some order of columns. So the best monotone fit is the best of 36 order pairs for 3 x 3, each a small convex problem. This assumes a mix of unlimited flexibility; a real mixing network is one member of that family, trained by gradient. Two independent solvers agree on world B.

| Table | sum fits? | monotone fits? | what each picks (every pair weighted equally) |
|---|---|---|---|
| [1 3; 2 4], two separate jobs | yes | yes | 4, right |
| [0 1; 1 8], more than the sum (from the QMIX paper) | no: [-1.5 2.5; 2.5 6.5] | yes | both pick 8. But the sum *values* it at 6.5 |
| world B | no, mean squared error 175.1 | no, 110.8 | **both pick (stool, stool), worth 5** |
| [1 0; 0 1], do the same | no, all 0.5 | no, 0.167 | a tie for the sum; three cells tie for the mix, one of them worth 0 |

*Why 6.5 matters:* one step earlier the team chooses between a sure 7 and this table. The sum takes 7, the monotone mix 8. This is the paper's own two-step game; the trained values printed there are 6.51 and 8.00.
*The choice depends on where the data come from.* **Corrected after the review.** When the data come from epsilon-greedy play around (backdrop, backdrop), the sum keeps choosing 11 at epsilon 0.1 and 0.3. The monotone mix keeps 11 at 0.1, 0.2 and 0.25; at 0.3 its best fit gives four pairs (worth 11, 0, 0 and 5) the same highest value, so it has no single pick. The change lies between 0.25 and 0.3. With every pair equally likely, neither form chooses 11. So "QMIX fails on this table" is too strong; "it cannot represent it, and which pair it then favours depends on the weighting" is exact. Weighted QMIX changes the weights for this reason. The best monotone fit need not be unique (their Table 1).
Tabular sum learner in the pilot: 285 of 2,000 runs reach 11 at epsilon 0.1, 0 at even exploration.

**3.7 A critic that sees everything.** MADDPG: critic q^i(s, **a**), actor pi^i(own view). At the show only the actor is used. State-value version (MAPPO): V(s) in place of V(own view).
*What it changes:* when the critic reads all acts, the reward and next state it must predict follow one fixed law (3.1, iii), so a stored step still describes the world. Its target is **not** fixed: it bootstraps from everybody's *next* acts, which change as they learn. MADDPG recomputes those with the current slow copies. A critic V(s) without the acts does not even have the first property. Say all three.
*What it does not change.* With exact critics on world B, the average push on Mira's logits is the same for all four signals, to every digit; the spread is not:

| signal (even policies: mean push -0.963, -0.741, 1.704) | total variance, even | total variance, both 0.9 on wagon |
|---|---:|---:|
| own value | 12.3 | 55.4 |
| own value minus baseline | 4.4 | 71.7 |
| joint value | 146.1 | 66.4 |
| joint value minus counterfactual baseline | 121.1 | 99.5 |

So an all-seeing critic does not lead a team out of the stool corner by itself, and it can be *noisier* for the actor. This is a theorem of Lyu and others (2021) under converged critics; our table is an instance. Neither baseline is always calmer: the right column is the counterexample. *Where it can help:* learned critics are not exact, and a critic that sees the cause of a reward can be right sooner.

**3.8 Nobody can act on what they do not see (world D).** Two plays, equally likely. Mira sees which, Joss must bring its set. One controller with both views: 1. Without a card, the best team of separate acts: 0.5, however it was trained. With a card that Joss sees: 1, by a code. An all-seeing critic does not move the 0.5. So "centralised training" names what the *learning* may use.

**3.9 When one agent finishes first.** Mira's part is done after step 1; the team is paid 10 at step 4; every step costs the team 1 before that; gamma 0.9. Returns from steps 1 to 4: 4.58, 6.2, 8, 10. If Mira's own exit is stored as *terminated*, her target for the last act is -1. If the exit is stored as an exit, it is -1 + 0.9 x 6.2 = 4.58. The first teaches her that leaving well is worth nothing.
Rules: (a) *shared* reward: the value ends only when the **team's** episode is terminated; the exited agent's critic keeps the team's value, its actor gets no loss for steps in which it has no act. (b) *Own* reward that really stops: own terminated. (c) A cut: everyone's value is kept, from the last observation of the old episode. (d) A stored sequence marks "no act" with its own mask. Three masks, one line each in code: `terminated`, `truncated`, `acts`.
Interfaces: PettingZoo's parallel interface returns terminations and truncations per agent, and its list of active agents may shrink; JaxMARL adds a special `__all__` entry. MAPPO's authors report that zeroing a dead agent's critic input, except its label, worked best for them (their appendix, through a page reader).

**3.10 Learning runs (world E).** Stage 3 x 5, Mira starts at the left wing, Joss at the right. A light piece (+1, one hand on its cell) and a heavy piece (+3, both hands on its cell in the same step), placed at random on the other 13 cells. -0.1 per step until both are gone; the episode is then terminated. Curtain after 12 steps: it belongs to the task, so it is a true ending and the time is shown. Each hand sees both hands' places, the time, which pieces remain, and a piece only once it has been within one cell of it (a kept note, so no recurrent network is needed for that).

| | return | both gone |
|---|---:|---:|
| random acts | -0.58 | 1% |
| hand rule: go to a known piece, else walk to the partner | 3.507 | 100% |
| told everything, exact best | 3.545 | |

Four arms, a full cross of two causes: weights **separate or shared**, critic with **own view or everything**. In all arms the actor sees only its own view plus a label, same network sizes, PPO, 128 nights per update.

**Written before the runs:** a run *succeeds* if, at the last check, likeliest act, 2,000 fixed nights, both pieces are gone in at least 90% of them.

*Pilot, tuning seeds 100 and 101, 150 updates (at most 230,400 stage steps). Share of nights with both gone at the end:*

| step size | separate, own | separate, all | shared, own | shared, all |
|---|---|---|---|---|
| 0.001 | 0.77, **0.96** | 0.85, 0.84 | 0.84, **0.91** | **0.92**, 0.84 |
| 0.003 | 0.77, 0.85 | 0.78, **0.93** | 0.78, 0.85 | 0.77, 0.84 |
| 0.01 | 0.68, 0.61 | **0.91**, 0.62 | **0.93**, 0.84 | **0.92**, **0.92** |

Successes: 1, 2, 2, 3 of 6. **This settles nothing:** two seeds per cell, and the seeds of one arm differ by up to 0.29. It shows that the task can be learned, that the 90% line divides the runs, and that the hand rule beats every run. No arm may be called better from this.
Every return is an evaluation return.

**3.11 A score belongs to a pair.**
*Partner, exact.* World D: 1,000 separately trained tabular teams. Every team scores 1 with its own partner. 500 chose each code. Mira of one team with Joss of another: 1 in 499,000 ordered pairs and 0 in 500,000, mean 0.4995. A perfect score at home, a coin with a stranger. *Null:* write the play's name on the card and there is only one sensible code.
*Opponent, exact.* World C. Child policies against three ushers:

| child at the door | usher always at door | usher always at window | even usher | worst case |
|---:|---:|---:|---:|---:|
| 0 | 0.600 | 0 | 0.300 | 0 |
| 0.375 | 0.375 | 0.375 | 0.375 | **0.375** |
| 1 | 0 | 1 | 0.500 | 0 |

Against the even usher the plain "always door" *wins* the comparison, and is worth nothing against an usher who has noticed. So report the opponent, and the score against a best response trained for that purpose. Littman did just this in 1994: his Q-learned players won 0% against challengers trained against them, his minimax-Q players 35% and 37.5%.
*Networks.* Cross-play of the world E teams, a matrix of return by run of Mira and run of Joss. Pilot: the eight pilot teams at step size 0.01 (four arms, seeds 100 and 101) return 2.80 on average with their own partner and 2.05 with a partner from another run (from 1.12 to 3.09); in 7 of 8 rows Mira's best partner is their own, in the eighth (2.08 at home) a stranger does better (2.28). Arms differ and some pairs share a seed. The 64 cells come from eight runs, so this is a sight of the effect and no estimate.
Word for the reader: *own play* (partners trained together) and *cross-play* (partners from separate runs). Runs that share a program share habits, so cross-play among our runs is a mild test, not a test with people.

**3.12 What later work says about strong plain baselines (each with its benchmark).**

| Study | Setting | Reports |
|---|---|---|
| IPPO (de Witt and others, 2020) | SMAC maps | independent PPO as good as or better than the joint methods compared on several maps; their ablation finds clipping essential |
| MAPPO (Yu and others, NeurIPS 2022) | SMAC, 6 seeds, up to 10M steps; also particle worlds, football, Hanabi | MAPPO and IPPO very similar on SMAC, both at least as good as QMIX on most maps; equal tuning grids; discrete acts, team tasks, mostly identical agents |
| Papoudakis and others (2021) | 25 team tasks, 9 methods | no single winner: independent learners do well on many tasks, all-seeing critics help in some; VDN and QMIX do not learn the sparse warehouse tasks. On-policy methods got 10 times the samples |
| SMACv2 (Ellis and others, 2023) | new random line-ups and starts, 10M steps, 3 seeds | on old SMAC, a policy that sees only its label and the clock does well on many maps; the new version draws line-ups and starts at random to prevent that (its score there is to be read in the text); QMIX generally ahead of MAPPO there; MAPPO and IPPO nearly the same |
| Gorsane and others (NeurIPS 2022) | 75 papers, 2016 to 2022 | the same method on the same map is reported with very different win rates |
| Tessera and others (AAMAS 2026) | 37 scenarios in 5 suites, IPPO and MAPPO | policies without memory often match those with it |

Reading: a plain, well-tuned PPO is a baseline that a new method has to meet. Which method leads changes with the benchmark. The first two rows and the SMACv2 row disagree about QMIX against MAPPO, on different tasks. Our own runs add one tiny task and no vote.

**3.13 Library route, not run here.** PettingZoo for the interface; EPyMARL and JaxMARL for the methods. Our loop is mapped to their names. Status and versions are to be checked when written.

## 4. Concept ladder

C = first pass, D = deeper and visible.

| # | Section | Needs | Adds | Question that leads on |
|---|---|---|---|---|
| Opening | | | two people, one backdrop | |
| 1 C | **The same rope, another partner** | MDP | joint act, stochastic game, the MDP inside it, moving world; stale replay | If my best act depends on yours, what does "solved" mean? |
| 2 C | **Best against what you do** | 1 | table, best response, equilibrium, two of them; team, contest, mixed | Is there always such a pair? |
| 3 C, end D | **The side door** | 2 | no steady fixed pair, mixing, value of a contest; D: several tries, minimax backup, two learners circling | Back to the team: do learners find the good pair? |
| 4 C | **Two learners, one poor habit** | 2, epsilon-greedy | shadowed backdrop, exploration table, opening answered | They share one reward. Whose act earned it? |
| 5 C | **Whose work was it?** | 4 | noise of others, counterfactual credit | Can credit be built into the value itself? |
| 6 C, D | **One team value from separate scores** | 5, Q-learning | sum, monotone mix, a table neither fits. D: weights, best fit, two-step game | Or leave the value whole, and use it only in training? |
| 7 C | **A critic that sees everything** | 5, actor-critic, DDPG | MADDPG, MAPPO, COMA placed side by side; same average push, other spread | What can training together never give? |
| 8 C | **At the show, only your own view** | 7 | tonight's play, 0.5 against 1; agent that leaves early, three masks | |
| 9 D | **The loop, line by line** | 7, 8, PPO | one program with two switches; label, shared weights, stored data; tests | Does it matter here? |
| 10 C | **Four teams on a small stage** | 9 | floors, ceiling, four arms, all runs, honest verdict; the published table | The score came from partners who grew up together |
| 11 C | **Who was the score measured with?** | 3, 10 | cross-play, opponents, worst case | |
| 12 C | **Choose, check, repair** | all | table sign / likely cause / test; opening answered; links onward | |
| | Practice, further learning, references, readiness, recap | | | |

**Order note.** Section 3 (contest) stands between two team sections. It answers "is there always a pair?" at once, and section 11 needs it. The bridge back is the last line of 3.

**Misconceptions met:** the others are just noise (1); an equilibrium is the best outcome (2); the more valuable option is chosen more often (3); more exploration always helps (4); a shared reward tells each what it did (5); QMIX can hold any team value (6); a critic that sees all gives better advice on average (7); a team trained together may act together (8); one agent's exit is an end (8); a score of 1 means that the agent is good (11).

## 5. Drawings

Mira amber, Joss blue, always with initials M and J; usher grey, child white outline; shared things white. Reward cells carry their numbers. Labels at least 12 px at 390 px with a 32 px font; wide ones stack.

| Id | Section | Drawing | Job |
|---|---|---|---|
| F1 | opening | The dark stage from above: two wings, backdrop, wagon, stools | the place |
| F2 | 1 | Loop with two agents and one world; then the same with Joss folded into the world | the MDP inside the game |
| F3 | 1 | Two states with Mira's two acts as arrows, widths = chances, for Joss at 0.9 and at 0.1 | same rope, other world |
| F4 | 2 | World B's table with best-response arrows; two cells with no arrow out | equilibrium |
| F5 | 3 | Two crossing lines: child's pay from door and window against the usher's chance | where 0.625 and 0.375 come from |
| F6 | 3 D | Path of the two chances around the balance point, and the running average | circling |
| F7 | 4 | Three bars per hand (average against an even partner), then the steps stool, wagon | shadowing |
| F8 | 5 | Four copies of one night; only Mira's act differs | counterfactual |
| F9 | 6 | Two score strips feeding a table, as a sum and as a monotone mix; world B's rows cross | what each form can say |
| F10 | 7 | Rehearsal and show: critic with all wires, then cut away, actors with own wires only | canonical picture of centralised training |
| F11 | 8 | Time lanes: Mira leaves, the team goes on; value arrow passes her exit | exit is not an end |
| F12 | 10 | Dots per run for four arms, floor, hand rule, ceiling | results |
| F13 | 11 | Cross-play matrix, diagonal outlined | home and away |

## 6. Labs (four; each computes in the page; no predictions asked)

| Lab | Question | Controls | Shows | Contrast and null case |
|---|---|---|---|---|
| A **Another Joss** (1) | How does his habit change her best act? | chance that he lifts, 0 to 1; gamma 0 to 0.95 | her MDP, two values per state, best acts | flips at 0.352 and 0.203. Null: gamma 0 leaves only the reward |
| B **From habit to habit** (4) | Where do two careful learners come to rest? | starting pair; who changes first; epsilon 0 to 0.6 | average of each act against the explored partner, step by step | 0.05, 0.1, 0.2 rest at 7, 6, 5 from stools. Null: start at the backdrop |
| C **Sum or mix?** (6) | Can separate scores hold this table? | edit the nine cells; weight even or around a chosen pair, epsilon | table, best sum, best monotone fit, picks and their true worth | world B; two separate jobs as null; ties shown as ties |
| D **Three ushers** (11) | What does a score against one opponent say? | child's door chance; usher's door chance | pay, worst case, gap to the best answer | 0.375 is flat. Null: an usher who guards nothing |

JavaScript is compared with Python on every control value for A, B, D and 500 random tables for C. C uses a finite search over orders with a small isotonic solver; stop rule and tolerance are shown to the tests, not the reader.

## 7. Terms and symbols to add to rl-terms.md

| Symbol or word | Meaning and limits |
|---|---|
| superscript i on a, r, o, pi, q | the agent's number or name, upright when it is a name: a^{Mira}. **Never a power** in this lesson; said once. Row 16's a^2 is a square |
| -i | everyone except agent i |
| **a** = (a^1, ..., a^{n_ag}); bold **pi** | joint act; all policies together |
| n_ag | number of agents. N, n, K, m are taken |
| p_lift | world A only |
| val(M) | value of a two-person contest with table M |
| U^i(o^i, a^i); Q_tot; mix | agent's own score, not a value; team value made from the scores. Papers write Q_i or Q_a |
| hat A^i | counterfactual credit, with its formula. Not hat A_t^(n) |
| *steady* | a greedy pair that stays greedy under a given epsilon. Not "equilibrium" |
| *own play, cross-play* | partners trained together / from separate runs. "Self-play" is left to row 29 |
| *exits*; `acts` | an agent has no further act; mask that says so |
| *own view, all-seeing* | what a critic or actor may read |
| *gap to the best answer* | exploitability in a contest: how much a best opponent takes below the value |
| h | tries left in 3.3 (rows 1, 2, 7 meaning). Please extend to row 28, or I write k |

"Relative overgeneralisation" and "Dec-POMDP" are each named once.

## 8. Programs and experiments

Folder `public/learn-code/marl/`, each file runs alone; README.md, data-provenance.md, saved output.

| File | Does | Time |
|---|---|---|
| `games.py` | best responses, equilibria, contests, tries, the MDP inside the game | seconds |
| `dark_change.py` | exploration table; 2,000 runs of independent, sum and joint learners | under 1 min |
| `factorise.py` | best sum and best monotone fit, two solvers compared | seconds |
| `credit.py` | exact mean and variance of four signals; counterfactual credit | seconds |
| `strike_the_set.py` | world E with reset/step, per-agent masks, team `terminated`; floors, hand rule, exact ceiling | under 1 min |
| `team_ppo.py` | two switches: shared weights, all-seeing critic | about 20 s per run |
| `cross_play.py` | world D exactly; world E matrix from saved weights | about 1 min |
| `test_marl.py` | hand-traced night; exit against end; actor never receives the state; joint table equals the sum over p; fits; symmetric swap of labels | under 1 min |

`games.py`, `factorise.py` and the main loop are shown and explained; the update is compared with the authors' released on-policy code before building (not done yet).

**Final plan, fixed now, before fresh seeds.**
1. *Tuning.* Step sizes {0.001, 0.003, 0.01} for each of the four arms, 6 seeds each (100 to 105), 150 updates. Measure: interquartile mean of the last evaluation return. If an edge wins, extend once by the same factor, for that arm, and say so.
2. *Final.* Each arm at its own step, 10 fresh runs, seeds 1000 to 1009. Last check only.
3. *Report.* Every run; interquartile mean of evaluation return with a 95% bootstrap interval over runs; successes of 10; also the mean over all checks (speed). Differences with intervals: (a) all-seeing minus own view, within separate and within shared; (b) shared minus separate, within own view and within all-seeing.
4. *Wording.* Interval above 0: "on this stage, with this budget, [change] raised the return by ...". It holds 0: "not settled by ten runs per arm". Own view ahead: say so as plainly. If only sharing matters: "what helped here was more practice per network, not a wider view" is allowed only as a *possible* reading, since sharing also ties the two policies. If an arm's step differs from another's, "each at its own step" stands beside the number. No arm is called best in general. If no run reaches the hand rule, that is the first sentence.
5. *Cross-play.* All 10 x 10 pairs per arm at the final weights. Compare own play and cross-play per arm: mean of the diagonal minus mean off it, interval by resampling **runs**, not cells.
6. The two causes are crossed, so each may be named within this task; nothing is said about why.

*Time.* 24 pilot runs took 18 to 28 s of processor time each, 8.7 minutes together; the plan before the pilots named three tuning seeds and only two were run, for time; all pilots together stayed inside the 20 minutes. The plan needs 72 + 40 runs, about 40 minutes. First job at build: train the seeds of one cell side by side in one batched network, as rows 16 and 17 did, which should bring it below 20. If not, I ask before cutting anything.

## 9. Practice (answers recorded here only)

| # | Task | Skill | Answer |
|---|---|---|---|
| 1 | Two buses meet at a narrow bridge: go or wait. Both go -10 each; one goes, 3 for it and 1 for the other; both wait 0. Find every equilibrium, and say which one a timetable solves | equilibria, mixed interests | two in fixed choices; one with go at 3/14 = 0.214, a crash 4.6% of the time, 3/14 each. The timetable solves the choice between the first two |
| 2 | Two bakers and one oven. Old records come from a partner who tended the fire 90% of the time; now it is 20%. Compute the value of baking under each and say which stored fields are out of date | the MDP inside, stale data | 7.62 and 5.71 (hot oven: baking pays 4 and it stays hot only if the partner tends; cold oven: she tends, 0, hot next; gamma 0.5); the next state is out of date, the reward is not |
| 3 | Three 2 x 2 tables: [2 5; 4 7], [0 3; 3 3], [4 0; 0 3]. Sum, monotone or neither? For the last, what does the best sum choose with even weights? | factorisation | sum; monotone only; neither. It chooses the cell worth 4: a wrong table can still give a right choice |
| 4 | A warehouse team scores 95% in the training log and 52% on the floor. Its code is given in ten lines | own view | the actor was fed the critic's input |
| 5 | Two drones survey a field; one lands early. Three teammates propose three targets for its last step. Compute them and choose | exit, end, cut | with the numbers set at build; the exit keeps the team's value |
| 6 | A report claims "9.1 of 10, ready for human partners". The 5 x 5 cross-play matrix is given | evaluation | two habits, groups of 3 and 2; the claim needs partners outside the training |
| 7 | **Main task.** Write the penalty game (two good corners at 10, a safe middle at 2, penalty k for a mismatch). Sweep k and epsilon, 200 runs each, find where independent learners leave the good corners, and explain it with an exact steady-pair table like the one in section 4. Success: your exact borders and your runs agree away from the borders | the whole of 4 | program and table at build |

Leak watch: section 2 must not solve a mixed equilibrium of a non-opposed game; section 6 must not say that a wrong fit can choose rightly in words close to practice 3 (it says "both pick 8", which is near: reword at build); section 11 must not show groups inside the matrix as a method.

## 10. Bridges and ending

Opening bridge: every lesson so far let one agent learn in a world whose rules stand still.
Ending: Self-Play & Population-Based Training asks how to choose the opponents to learn from. Landmark RL Systems adds search in games with turns. Safe RL: a partner who is a person. Multi-Agent RL & Market Simulation (planned) uses the same tools. No wording about position in a module.
Links other lessons should gain: Q-Learning section 7; Contracts section 2 (several agents); GAN Fundamentals section 8.

## 11. Claim ledger (all opened 25 December 2026)

"Text" = I read extracted text of the paper itself. "Reader" = a page-reading tool answered questions about the page; numbers must be checked against the text before printing.

| Claim | Source | What was read |
|---|---|---|
| Definition; MDP and table game as special cases; minimax value; minimax-Q; soccer, challenger test, table 3 | Littman, ICML 1994, course copy at cs.uwaterloo.ca | text, all but the last page |
| Independent and joint-action learners; climbing and penalty games; path stool, wagon; joint-action learners little better; optimistic exploration | Claus and Boutilier, AAAI 1998, jmvidal.cse.sc.edu | text, sections 1 to 5; symbols damaged in extraction. The climbing table was checked against the path in the text, against Papoudakis's levels, and then with an image of the printed page: rows are b0 to b2, columns a0 to a2, all nine numbers as ours |
| Sharing sensations, episodes or policies among hunters; sharing speeds learning at a cost; joint tasks: better in the end, may be slower at first | Tan, ICML 1993, web.media.mit.edu | text of abstract, introduction, task; not the results tables |
| Sum of own scores; lazy agent; decentralised greedy choice equals the joint one | VDN, arXiv 1706.05296 v1 | text, sections 1 to 4.2 |
| Monotone condition, non-negative mixing weights made from the state, limits, two-step game (6.51, 8.00) | QMIX, arXiv 1803.11485 v2 | text, sections 1 to 5; experiments not read |
| Best monotone fit, not unique, may pick wrongly, weighting | Weighted QMIX, arXiv 2006.10800 | abstract and the passage with tables 1 and 2 |
| World stationary given all acts; critic with all acts, actor with own view; noisy push grows with agents | MADDPG, arXiv 1706.02275 | text, section 4, proposition 1 (statement), part of the appendix |
| Counterfactual baseline; adds nothing to the average push; convergence lemma's conditions | COMA, arXiv 1705.08926 v3 | abstract, introduction, equation 4, lemma 1 (statement) |
| Same average push from both critics once converged; all-seeing never less noisy in theory; trade-off in practice | Lyu and others, AAMAS 2021, arXiv 2102.04402 | abstract, section 4.1 in part, theorem 1, conclusion. **Our "own value minus baseline" against "joint value" compares unlike signals; the theorem compares like with like, and our table agrees with it row by row (12.3 < 146.1, 55.4 < 66.4; 4.4 < 121.1, 71.7 < 99.5)** |
| IPPO on SMAC; clipping essential in the ablation; replacing local critics by all-seeing ones did worse there | de Witt and others, arXiv 2011.09533 | abstract, sections 5.2, 5.3, 6 in part, conclusion |
| MAPPO: protocol, table 1, limits | Yu and others, NeurIPS 2022 proceedings copy | text: abstract, 4.1 to 4.5 in part, conclusion. Dead-agent masking: reader only |
| 25 tasks, 9 methods, climbing and penalty rows, shared weights | Papoudakis and others, NeurIPS 2021 datasets track copy | text: abstract, table 3 in part, parameter sharing; protocol and other findings: reader |
| SMAC's open-loop policies; SMACv2's changes; QMIX, MAPPO, IPPO, 3 seeds | Ellis and others, arXiv 2212.07489 | reader only (file too large to open) |
| 75 papers; QMIX reported very differently | Gorsane and others, arXiv 2209.10485 | abstract and the passage on figure 2 |
| Benchmarks rarely need memory and coordination together | Tessera and others, arXiv 2602.20804 v2 (13 June 2026) | abstract page, reader |
| Cross-play as a cheap test; lever game; teams that fail with strangers | Hu and others, "Other-Play", arXiv 2003.02979 v3 | abstract, introduction in part, passage on table 1 |
| JaxMARL's `__all__`; PettingZoo's per-agent flags | arXiv 2311.10090 v5; pettingzoo.farama.org | reader |
| Book contents, free copy | marl-book.com | contents only |

Not read, named with credit only: Shapley (1953), Nash (1950), QTRAN, Oliehoek and Amato.

## 12. Open points for the design reviewer

1. Four arms instead of the three asked for. The fourth (shared weights and all-seeing critic) completes the cross, so either cause can be named. If time must be cut, I would cut seeds of tuning, not this arm.
2. Computing: about 40 minutes as measured, aim below 20 by batching. May I go to 35 if batching fails?
3. Value factorisation is settled on tables only; no VDN or QMIX network is trained in world E. Reason: a second learner type would mix "on-policy or not" with "factorised or not".
4. World B carries sections 2, 4, 5, 6 and 7. It is a famous table and the page says so. Is one table five times too much? I think the repetition is the thread of the lesson.
5. Superscripts for agents beside squares in row 16; h for tries left.
6. Section 3 breaks the team story for one section. Alternative: move it to just before 11. I prefer it here.
7. Thirteen drawings and four labs. If long, F6 and F8 go first.
8. The rope of world A stands near row 13's rope trail in name only; the red and blue card replaces a lamp, which belongs to row 9.
9. World E was built by me and not changed after results. The number of updates (150) was cut from a planned 300 for time before any result except one 25-update timing run.

*Added in stage 2:* released on-policy code (marlbenchmark/on-policy, commit de66d7a; four files, through a page reader with quoted lines); the textbook of Albrecht, Christianos and Schäfer (PDF text, the sections named in 13, row 12); PettingZoo's parallel API page and JaxMARL's README; the proceedings texts of MAPPO and of Papoudakis and others, in part; SMACv2 on its rendered page only (the PDF was over the size limit).

## 13. The 13 required changes, and how each was resolved

| # | Change | Resolution |
|---|---|---|
| 1 | Monotone mix at epsilon 0.3 | 3.6 corrected above. `factorise.py` prints 0.1, 0.25 and 0.3; a second solver in `test_marl.py` agrees at 1.0, 0.25 and 0.3. On the page and in lab C |
| 2 | Ties | `picks()` returns every pair that shares the top; "no single pick" is printed. Tested on [1 0; 0 1] and on the dark change at 0.3; lab C uses the same rule |
| 3 | Two main effects | Section 14 |
| 4 | Success counts are description | Counts without ranking; pilot counts are not on the page |
| 5 | Cross-play: one number | Section 14; pilot teams are not on the page |
| 6 | All-seeing critic reads the hands' notes | Section 7 of the page, `state()` and a test |
| 7 | Shared network gets both hands' data | Beside the result in section 10 |
| 8 | "The proof does not apply" | Section 1 adds: it may still settle, see section 4 |
| 9 | SMACv2 | Only the allowed statements |
| 10 | Papoudakis | Rendered page read again: 25 tasks, 9 methods, 5 seeds; the warehouse sentence names the task (49.42 against 31.82) |
| 11 | Dead agents, masks of PettingZoo, JaxMARL | MAPPO's zeroed critic input: left out. The two masks were read in the released code (commit de66d7a, 18 July 2024). PettingZoo's own documentation page and JaxMARL's README ("__all__") opened and read |
| 12 | The book | PDF opened from the authors' site. Read: 3.3, 4.4, 4.7, 5.4, 6.1 and 6.2 in part, 9.1, 9.4.2, 9.4.3, 9.5.2 to 9.5.4, 9.7 in part. Left out of the lesson: repeated games, correlated equilibrium, Pareto optimality, no-regret learning, agent modelling, coordination graphs, QTRAN. The word "canonical" is not used |
| 13 | Released on-policy code compared before the finals | Section 14 |

**Found in the book and used:** figure 9.15 prints trained VDN and QMIX networks on this very table with even exploration. VDN ends at the pair worth 5, QMIX at the pair worth 6. Our best monotone fit chooses 5. The printed QMIX table has a mean squared error of about 153 against 110.8 for the best fit. So what a form can hold is not what training finds, and the page says so.

## 14. Plan fixed before the tuning and final runs (25 December 2026, written before any run of the final program beyond timing on seeds 90 to 99)

**Program.** `public/learn-code/marl/team_ppo.py`, rewritten since the pilots: runs train side by side in one stack of networks. One change of method: each network's gradient is limited by itself (length 0.5) and its loss is the mean over its own rows; in the pilots actor, critic and both hands were limited together, so that a larger critic loss could slow the actor. Because of this the pilot's runs do not count towards the tuning. A run gives the same result alone and beside others (test).

**Compared with the released code** (marlbenchmark/on-policy, commit de66d7a). The same: PPO with clip 0.2, gamma 0.99, GAE 0.95, entropy weight 0.01, one batch per pass, mean and spread of advantages over all live steps of all agents, a separate mask for agents without an act, the value kept until the whole team has ended, actor and critic limited separately. Different here: no value clipping, no Huber loss, no normalised values, no layer normalisation of inputs, ordinary instead of orthogonal starting weights, tanh instead of ReLU, no recurrent layer, 4 passes instead of 15, gradient length 0.5 instead of 10, one step size for actor and critic. So the page speaks of "our small PPO with an all-seeing critic", not of MAPPO.

**Tuning.** 4 arms x step sizes 0.001, 0.003, 0.01 x seeds 100 to 103 = 48 runs, 150 updates. Chosen: highest mean evaluation return at the last update (four runs are too few for an interquartile mean). If an edge of the grid wins, it is reported; no further runs.

**Finals.** 4 arms, each at its own step size, seeds 1000 to 1019 = 80 runs, 150 updates, last check only. (Batching works, so 20 per arm, as approved.) Budget: about 25 processor minutes, limit 35.

**Main result: two main effects** in evaluation return.
(a) all-seeing minus own view: the mean of the two arms' summaries with the wide critic minus the mean of the two with the own view;
(b) shared minus separate, in the same way.
Summary of an arm: interquartile mean over its 20 runs. Interval: 10,000 bootstrap draws of runs within each arm, the effect recomputed each time, 95%. Each effect rests on 40 runs against 40. **A difference below about 0.15 to 0.2 will probably stay "not settled".**
Secondary, described only: the four single differences, their interaction, mean evaluation return over the checks (speed), successes per arm (both pieces gone on at least 1,800 of 2,000 nights).

**Outcome sentences.**
- Interval above 0: "On this stage, with this budget, [the wide critic / sharing] raised the return by X (interval)."
- Below 0: the same with "lowered".
- Holds 0: "Not settled by 40 runs against 40." Never "equal".
- For sharing, always beside it: "one shared network learns from the acts of both hands, two separate ones from half each."
- If the chosen step sizes differ between arms: "each arm at its own step size".
- No run or few runs reach the hand rule (3.507): this is said first.

**Cross-play.** Main number: own play minus cross-play over all four arms together: mean over arms of (mean of the diagonal minus mean off it) in the 20 x 20 matrix of each arm, 1,000 nights per pair, likeliest act. Interval: resample runs within each arm, rows and columns together, pairs of a run with itself left out of the off-diagonal. Per arm only in the drawing. Words: "with other runs of the same program".

## 15. Results

### 15.1 Tuning (48 runs, about 10.5 processor minutes)

Mean evaluation return at the last check, seeds 100 to 103:

| Arm (shared, all-seeing) | 0.001 | 0.003 | 0.01 | chosen |
|---|---|---|---|---|
| 00 | 2.988 | 2.859 | 2.201 | 0.001 |
| 01 | 2.948 | 2.781 | 2.511 | 0.001 |
| 10 | 3.022 | 2.836 | 3.128 | 0.01 |
| 11 | 3.072 | 2.972 | 3.130 | 0.01 |

Written before the final runs started: all four choices lie at an edge of the grid, the separate arms at the lower and the shared arms at the upper one. By the fixed plan no further step sizes are tried, and the page must say so. "Shared minus separate" therefore compares each kind of team at its own step size, and a wider grid could change it.

### 15.2 Final runs (80 runs, 17.4 processor minutes; tuning and finals together 28.1, limit 35)

Printed by `summary.py` (`public/learn-code/marl/summary.stdout.txt`). No run reaches the hand rule (3.507).

| Effect | difference | 95% interval | sentence by the plan |
|---|---|---|---|
| all-seeing minus own view | +0.18 | 0.02 to 0.30 | raised, on this stage, with this budget |
| shared minus separate | -0.02 | -0.18 to 0.10 | not settled |
| interaction | +0.16 | -0.13 to 0.45 | not settled (secondary) |

Cross-play, all arms together: own minus cross 0.64 (0.60 to 0.68); 6 of 80 Miras have a better stranger.

**Said on the page beside them:** the lower end of the first interval is close to 0; all four step sizes lie at an edge; tuning averages (2.95 to 3.13) were higher than the finals, a sign of luck in the choice; the speed of the shared arms cannot be put down to sharing, because step size and amount of data differ too; intervals cover runs, not stages.

**Changes after the results:** one line for the interaction (planned in section 14 but not yet printed) and one line with the return at every check were added to `summary.py`. No run, arm, seed or rule was changed.

### 15.3 Two corrections found while building

- "Do the same" has several equally good monotone fits, which favour different pairs. `monotone_fits` now returns all of them, and "no single pick" is said when they disagree. The test that found this is in `test_marl.py`.
- Text drafts named a wrong cause for the single mind that stops at 7 (it had tried the pair worth 11; one try moves the value only a tenth), and wrong round numbers for the meetings of the 1,000 pairs. Both corrected against the output.

## 16. Second batch of final runs (plan written 25 December 2026, before these runs were started here)

**Why, and what is already known.** This batch was added after the results of section 15. The closure review trained seeds 2000 to 2019 with the shipped program and found another answer: critic effect +0.02 (-0.12 to 0.16), sharing -0.20 (-0.35 to -0.08); over all 160 runs +0.10 (-0.00 to 0.20) and -0.13 (-0.23 to -0.03). So the outcome of this batch is known in advance. It is run again here only so that it can be shipped, with 20 seeds in one command per arm (the reviewer used batches of 10; the size of the batch changes a seed's result a little).

**Runs.** The shipped `team_ppo.py`, unchanged; the same four arms and step sizes; seeds 2000 to 2019; 80 runs; about 20 processor minutes. Same summary (interquartile mean per arm, 10,000 draws of runs within each arm).
**Also shipped:** the next step size beyond each edge on the tuning seeds 100 to 103 (0.0003 for the separate arms, 0.03 for the shared ones, 16 runs), which the review also ran. Rule as before: if one of them has the highest mean, the choice at the edge was wrong and the page says so; the finals are not repeated without asking.

**What the page reports.** Both batches and all 160 runs, and why the second was added. Two main questions are asked, so the page says this beside the intervals, and `summary.py` prints 97.5% intervals too.
**Sentences.** For each effect, over all 160 runs:
- 95% interval holds 0, or its nearer end is within 0.02 of 0: "not settled", with the two batches named. Never "equal".
- 95% interval clear of 0: "came out higher / lower over the 160 runs, each program at its own step size"; no cause is named. If the 97.5% interval holds 0, this is said too.
- Batches that disagree: said in plain words, with the reason why one batch was not enough.
- Runs at or above the hand rule: k of 160.
**Cross-play** stays on the first batch (seeds 1000 to 1019), and the page names the batch.

### 16.1 Results

All 80 runs and the 16 runs beyond the edges finished; about 21 processor minutes (258, 268, 258, 265 s for the four arms, 205 s for the 16).

| Effect (interquartile means, 95%) | first batch | second batch, 20 seeds per command | all 160 | 97.5%, all 160 |
|---|---|---|---|---|
| all-seeing minus own view | +0.176 (0.016 to 0.301) | +0.046 (-0.069 to 0.151) | +0.109 (0.018 to 0.196) | 0.005 to 0.209 |
| shared minus separate | -0.024 (-0.176 to 0.103) | -0.198 (-0.306 to -0.086) | -0.130 (-0.218 to -0.041) | -0.230 to -0.028 |
| more help for shared networks | +0.163 (-0.127 to 0.445) | -0.012 (-0.249 to 0.187) | +0.069 (-0.114 to 0.243) | |

**This is not the reviewer's table.** Same seeds, but the reviewer ran them ten at a time. 34 of 40 shared runs and 10 of 40 separate runs ended differently, by up to 0.50. For all 160 runs the reviewer has a critic effect of +0.10 (-0.00 to 0.20), I have +0.11 (0.02 to 0.20). The rule of this section (nearer end within 0.02 of 0: "not settled") applies, and the page says that the interval only just misses 0 and that the grouping alone moves it onto 0.
**Hand rule:** 1 of 160 (shared, own view, seed 2007, 3.536).
**Beyond the edges:** 0.0003: 1.37 and 1.34 (own view, all-seeing; separate). 0.03: 2.75 and 2.74 (shared). No choice changes. Same as in the review.
