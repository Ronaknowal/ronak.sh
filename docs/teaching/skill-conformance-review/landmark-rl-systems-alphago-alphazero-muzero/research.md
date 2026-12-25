# Landmark RL Systems (AlphaGo, AlphaZero & MuZero): design (stage 1)

Status: **design ready for review, 25 December 2026. Nothing built.** Author record, not an independent review. Topic id `landmark-rl-systems-alphago-alphazero-muzero`, row 30, level advanced. Files `alphazero`, port 7530, build folder dist-landmark, CSS prefix `azr-`. The catalogue holds a title only and there is no topic note, so scope comes from the launching message, row 30 of rl-brief.md, rl-terms.md, the designs of rows 28 and 29, the page of row 22, and the reading here.
Pilot code, logs and the plan: `<scratchpad>/alphazero/pilots/` (`slot.py` world and search; `exact.py`, `exact2.py`, `exact3.py`; `train.py`, first two rounds with small earlier versions; `PLAN-before-runs.txt`). Paper texts: `<scratchpad>/alphazero/papers/`. NumPy, one processor thread, no network library.

## 1. Learner, question, scope

**Reader.** Knows values, policy improvement, UCB, score-function gradients, and from Multi-Agent RL a contest and one minimax backup. Knows from Model-Based RL that a model may be judged by its values alone. New to tree search.

**Opening (plain visible paragraph, before section 1).** On a night train Alma and Bruno drop discs into a small wooden board. It has four slots. Two of them hold two discs, two hold four. Three in a line wins. Alma has never played this board. She has a hunch about each move, and most of her hunches are poor. There is nobody to ask. But she can try moves out in her head: I go here, Bruno goes there. When she stops, she has to judge the place she reached, and for that she has only the same poor hunches. Can a poor hunch, used many times, give a better one? And if she makes the better one her new hunch and starts again, where does it end?

**Answer in one sentence (closing section).** Yes, when looking ahead brings in something the hunch does not hold, above all the rules and the true ends of games; when the better hunch replaces the old one, that knowledge moves back from the ends towards the first move, and the whole thing stops short when she looks too little or never visits the places where her hunch is wrong.

**Main idea.** Search turns (hunch + rules) into a better hunch. Learning stores it. Neither is enough for long alone.

**Outcomes.** The reader can
1. carry out one simulation by hand: select, expand, evaluate, back up with the change of sign;
2. compute the selection score and say when prior, count and value decide;
3. turn visit counts into a policy, and say when that policy is worse than the prior;
4. explain what repetition adds, and what stops it;
5. write the training targets of AlphaZero and MuZero for one move, and say which can be refreshed later;
6. run a search in a model whose states mean nothing to a person;
7. read a result with its scores, its opponent, its conditions and its computing;
8. place AlphaGo, AlphaGo Zero, AlphaZero and MuZero by what each was given;
9. say what does not carry over to other tasks.

**Title** kept. **Prerequisites** (exact titles): Value Iteration & Policy Iteration; Exploration vs Exploitation (ε-greedy, UCB, Thompson Sampling); Policy Gradient Methods (REINFORCE, A2C). Recalled and linked: Multi-Agent RL (MARL); Model-Based RL (Dreamer, MuZero, World Models); RL Environment Contracts, Termination & Evaluation; Self-Play & Population-Based Training.
**First-pass route:** 1 to 6, 8, 10, 12. Deeper, marked in the first line: 7 (search in codes, second half), 9 (the runs, line by line), 11's later systems.

### Overlap decisions

| Neighbour | Read | Decision |
|---|---|---|
| MDPs (1); Value Iteration (2) | headings, terms | Own the backup and the improvement theorem. We recall "improve where the value is right" and link section 4 of Value Iteration |
| Exploration (4) | section 5, terms | Owns UCB1. We show its formula beside ours in one line and say what was changed |
| Policy Gradient (12) | headings, terms | Owns the gradient. It is our no-search arm, unchanged |
| Model-Based RL (22) | section 10 | Owns learned models, model error, value equivalence. It leaves the search to us. Its "walks" are imagined trips; we never use that word |
| Multi-Agent RL (28) | design | Owns contest, value, gap to the best answer. Recalled in one line |
| Self-Play (29) | design, 25 December | Owns where opponents come from, leagues, Elo, circles. Our learner always plays its present self; one sentence says that beating oneself is no yardstick, with a link |
| R2D2, Agent57 (20) | headings, terms | Owns Atari scores and their protocols. We quote no Atari ranking except one line with a link |
| Process Reward Models vs Outcome Reward Models (published) | sections 8 and 9 | Has a short tree search over text. One link at the end; no text example here |
| Elo Rating Systems; Bradley-Terry (published) | headings | Own ratings. We print a rating only with its pool |
| GAN Fundamentals (published) | matching passages | Own minimax for GANs. No overlap |

Deliberately left out, one sentence each: alpha-beta pruning beyond naming it as Stockfish's search; virtual loss and parallel search; network architectures; chance nodes; planning with continuous actions.

## 2. World (invented; the page says so)

**The slot board.** Four slots, 2, 4, 2 and 4 discs high, on one floor. Amber (A, Alma) moves first, blue (B, Bruno) second. A disc falls to the lowest free place. Three in a line (level, upright or diagonal) wins. A full board is a draw, and **a draw is an ending**: it is worth 0 with no value after it. Twelve places, 10 possible lines.

| Exact facts (every position solved backwards) | |
|---|---|
| Positions that can occur, before the game is over | 4,707 |
| Good for the player to move / draw / bad | 2,602 / 1,321 / 784 |
| **Decision positions** (some legal move is worse than the best) | 2,416 |
| First moves, slots 1 to 4 | draw, **win**, draw, draw |

**Why it suits.** There is one winning first move, and the hunch misses it. Everything can be checked against the truth, so no result needs an opponent as a yardstick. The page says plainly: a program that works backwards solves this board in a moment; nobody needs learning here. That is why it can serve as a measure. Go cannot be measured this way.

**The hunch (fixed, computable by hand).** *Chance of a move*: number of lines through the place where the disc would land, divided by the sum over legal slots. *Value of a position*: (lines still open to the mover minus lines still open to the other, counted once a disc of that player is in them) / 10. Alone it picks a best move in 70.3% of decision positions and throws the first move's win away.

**Two measures, always together.**
- `share_best`: share of decision positions in which the chosen move is one of the best. An even random draw gets 0.448.
- `lost_result`: result given away against an opponent who always finds the best answer (0 to 2), from the empty board in each role, and averaged over the 16 openings of two discs and both roles.
One without the other misleads: 16 simulations with an even prior reach 0.915, and still lose the whole game (2 points) from the empty board, because the few hard positions stand at the start.

**Uniqueness.** No board game, slot game or night train occurs in rl-terms.md or in the topics I searched. The names Alma and Bruno occur in no topic. Practice uses other positions of the board and two short settings of its own (section 9).

## 3. The points, settled

### 3.1 Eight simulations by hand (exact, `exact2.py`)
Position P (four discs, Alma to move). Slot 3 is full.
```
slot  1 2 3 4
      # . # .
      # . # .
      . . A .
      A B B .
```
Bruno threatens the floor of slot 4. True results of slots 1, 2, 4: loss, loss, **win**. The hunch: chances 0.125, 0.5, 0.375. It prefers slot 2, which loses. `c_puct` = 1.25.
Value handed back is seen by Alma at the root, so the sign turns once for each move made.

| Simulation | Path | Where it stops | Value for Alma | After it: visits of slots 1, 2, 4 | Mean of slots 1, 2, 4 |
|---|---|---|---|---|---|
| 1 | 2 | new place, hunch -0.3 for Bruno | +0.3 | 0 1 0 | –, 0.3, – |
| 2 | 2, 2 | hunch +0.1 for Alma | +0.1 | 0 2 0 | –, 0.2, – |
| 3 | 4 | hunch -0.3 for Bruno | +0.3 | 0 2 1 | –, 0.2, 0.3 |
| 4 | 4, 2 | hunch 0 | 0 | 0 2 2 | –, 0.2, 0.15 |
| 5 | 2, 4 | **Bruno has three: an end, not a hunch** | -1 | 0 3 2 | –, -0.2, 0.15 |
| 6 | 4, 4 | hunch 0 | 0 | 0 3 3 | –, -0.2, 0.1 |
| 7 | 1 | hunch -0.1 for Bruno | +0.1 | 1 3 3 | 0.1, -0.2, 0.1 |
| 8 | 4, 2, 2 | **Alma has three: an end** | +1 | 1 3 4 | 0.1, -0.2, 0.325 |

Simulation 5 is the heart of the lesson. Up to then the hunch talked to itself. After 8 simulations slot 4 is ahead; after 10 the counts are 1, 3, 6.

### 3.2 The selection score, one term at a time
score(a) = Q(s,a) + c_puct · prior(a|s) · sqrt(1 + sum of N(s,·)) / (1 + N(s,a)). An untried move has Q = 0. Ties go to the lowest slot.
Worked, simulation 3: slot 2 has 0.2 + 0.625 · 1.732 / 3 = 0.561; slot 4 has 0 + 0.469 · 1.732 / 1 = 0.812.
- *Prior* decides who is tried first. *Count* below the line makes a move less attractive each time. *Value* takes over as counts grow.
- UCB1 beside it: the bonus there has a logarithm and no prior. Here the prior multiplies, so a prior of 0 can never be repaired by counting.
- Detail stated once: we count the visit that opened the place, so the root sum has "1 +". The papers write sqrt(sum N) and differ in c. AlphaZero lets c grow slowly with the count; MuZero uses 1.25 and 19,652 inside that growth. With our few simulations it is a constant.
- MuZero rescales Q by the least and greatest value seen in the tree, because rewards have no fixed range. Ours are in [-1, 1] already.

### 3.3 Counts as a policy: when better, when worse
pi_search(a|s) proportional to N(s,a)^(1/`tau_visit`). For counts 1, 3, 6: tau_visit 1 gives 0.10, 0.30, 0.60; 0.5 gives 0.02, 0.20, 0.78; towards 0 the most visited move only.
In P the average true result of a move drawn from the prior is -0.25. Drawn from the counts: -1 after 1 and 2 simulations, 0 after 4, -0.2 after 5, 0 after 8, 0.2 after 10. **It got worse before it got better.**

All 2,416 decision positions, hunch as prior and value (the guess itself: share 0.703, average result 0.090):

| Simulations | 1 | 2 | 4 | 8 | 16 | 32 | 64 | 128 |
|---|---|---|---|---|---|---|---|---|
| `share_best` of the most visited | 0.703 | 0.712 | 0.794 | 0.926 | 0.962 | 0.979 | 0.989 | 0.997 |
| average result of a move drawn from the counts | 0.311 | 0.340 | 0.384 | 0.469 | 0.540 | 0.580 | 0.629 | 0.662 |
| positions where that is better than the prior | 70.5% | 71.1% | 75.5% | 94.0% | 97.6% | 98.3% | 99.5% | 99.8% |
| positions where it is **worse** | 28.6% | 19.7% | 11.5% | 3.6% | 2.0% | 1.7% | 0.5% | 0.2% |

One simulation is no search: it puts everything on the prior's favourite. The gain in the average there is sharpening only; `share_best` does not move. The page says this, because the average alone would look like progress.

**Where does the gain come from?** Same table with an even prior and value 0 everywhere, so nothing is known but rules and ends: 16 simulations 0.915, 64: 0.978. With an even prior and the hunch's value: 0.968 and 0.986. With the hunch as prior and value 0: 0.956 and 0.990. So on this board most of the gain comes from the ends. On a board where ends lie far beyond the search it cannot, and the learned value must carry it. Said on the page.
**Null case.** Empty board, value 0: while no end is met the counts only copy the prior (0.1, 0.4, 0.2, 0.3): 32 simulations give 0.09, 0.41, 0.19, 0.31. At 256 ends are met and slot 2 has 0.67.

### 3.4 Three ways to fail (exact)
1. **Too few simulations.** Above; and the published example of Danihelka and others: values 0, 0, 1 and priors 0.5, 0.3, 0.2. Two simulations visit the first two moves. Result 0; the prior's own average is 0.2. In our rule the third move is first tried at simulation 4.
2. **A prior that hides the best move.** Three moves at prior 0.33, the best at 0.01. If the others are worth 0 and the best 1, it is first tried at simulation 98. If the others are worth 0.5, at simulation **1,822**. In position P, a prior as low as 0.001 delays the saving move only to simulation 9, because everything else has begun to look bad. So a hidden move is found when the rest disappoints, and stays hidden when the rest looks fine. Noise at the root (0.25 share) in P with prior 0.01: 8 simulations try the move in 72% of 1,000 searches and never make it the most visited; 16 do both every time. Noise buys a look, not a gain.
3. **A value wrong in the same way everywhere.** Take 0.6 times the true value, but call every position "good for the mover" (+0.6) in which the mover is already lost to two threats at once (518 positions). Position 15 (Alma's disc on the floor of slot 3, Bruno's above it, Alma to move; only slot 2 wins): 16 simulations give counts 7, 2, 7 with the blind value, and 2, 13, 1 without the fault. More of the same guess confirms the mistake. At 64 the blind search has reached the ends below and gives 50 of 64 to slot 2. Over all decision positions the share at 16 simulations is 0.969 against 1.000, at 64 0.996 against 1.000, at 256 1.000.
   *Not every error matters equally.* 0.3 added for whoever is to move: 0.948 at 4 simulations against 0.965 without; 0.3 added for the first player: 0.907. I had expected an error of one constant for one side to cancel. It does not, even at 2 simulations, because untried moves count as 0. Recorded as a corrected expectation; a sentence on the page.

**When is improvement promised?** Not by these counts. Danihelka and others prove it for a different choice at the root (Gumbel noise, sampling without repeats, then a changed target) *when the action values are right*. Grill and others show that the counts follow, roughly, the policy that maximises average value minus a pull towards the prior, a pull that weakens as simulations grow. We state that in words with one drawing and give the formula in a deeper note; for values 0, 0, 1 the formula gives 0.94 on the best move at 256 simulations and the counts 0.945, but 0.74 against 0 at 2.

### 3.5 Repeat it: the table loop (exact, no network)
Every position is searched. Its counts become its new hunch, the mean of the search its new value. Again.

| Simulations | Round 0 | 1 | 2 | 3 | 4 | 8 | 40 | Lost from the empty board, last round | Lost after two discs, last |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 0.703 | 0.703 | 0.703 | 0.703 | 0.703 | 0.703 | 0.703 | 2 | 0.781 |
| 2 | 0.703 | 0.712 | 0.744 | 0.745 | 0.746 | 0.747 | 0.747 | 2 | 0.75 |
| 4 | 0.703 | 0.794 | 0.913 | 0.923 | 0.935 | 0.937 | 0.937 | 2 | 0.375 |
| 16 | 0.703 | 0.962 | 0.995 | 1.000 | 1.000 | 1.000 | 1.000 | 0 (from round 4) | 0 |

This is the answer to the second half of the question. Four rounds of 16 simulations: perfect everywhere. **4 simulations for ever: stuck.** A quarter of even prior mixed in raises the last value for 4 simulations to 0.968 and does next to nothing for 2 and 1. So the loop is not magic: it needs a step that improves. It is policy iteration with a search in the place of the improvement step, and with no general promise. The page names the three things a real system lacks: it cannot visit every position, cannot store a table, and must share one network between places. That leads to the runs.

### 3.6 Training targets, one move of one game (exact)
Position P, 10 simulations, Alma then plays slot 4 and wins.

| | AlphaZero | MuZero (as in the paper) |
|---|---|---|
| Network answers | prior(a\|s), V(s) from the board | encode(past observations) gives inner_0; advance(inner_k, move) gives inner_{k+1} and a reward; predict(inner_k) gives prior and value |
| Target for the move | pi_search = 0.1, 0.3, 0, 0.6 | the same kind, at each of 5 steps along the moves really played |
| Target for the value | result of the game for the mover: +1 for Alma here, -1 for Bruno at the next position | board games: the same. Atari: 10 real rewards, then the value found by the search |
| Target for the reward | none | the reward seen |
| Never a target | which move is truly best | what the next board looks like |

Loss at P with the hunch as network: value (1 - 0.1)² = 0.81; policy -(0.1 ln 0.125 + 0.3 ln 0.5 + 0.6 ln 0.375) = 1.004. Its floor is 0.898, the entropy of pi_search, so this loss never reaches 0.
**Ends.** The result needs no value after the last move. A draw gives 0 and ends. A game stopped from outside (too long) is a cut: AlphaZero scored such chess games as draws, AlphaGo Zero scored long Go games on the board. Those are rules of the training, so there they are endings by decision; the page says so and links to row 7.
**Reanalysis.** Take an old position, run the search again with today's network, replace pi_search. The played result cannot be refreshed: it belongs to the old players. Pilot measure, section 8. MuZero Reanalyze did this for 80% of updates.

### 3.7 Search where the places mean nothing (exact, `exact.py`)
Give two positions the same code if the same slots are open, the same moves end the game with the same result, and every other move leads to the same code. Numbered backwards from the full board, 4,707 positions become **2,074 codes**; the largest holds 161 positions. Code 1054 holds boards that look nothing alike. Now throw the boards away and keep: code + slot gives next code or an end. With an even prior and value 0, 32 simulations from every one of the 4,707 positions give **exactly** the same counts in codes as on the board. The rules of the game have gone; what the search uses has stayed.
*What this is not.* No MuZero was trained. We made the codes from the true rules; MuZero must learn its inner states from play, only roughly, and nothing forces two boards into one state. Inside its tree it does not know which moves are legal or that a game is over (moves are masked at the root only; places past the end are trained to stay put). Our codes keep both. Limits of learned models: link to section 10 of Model-Based RL.

## 4. Concept ladder

C = first pass, D = deeper and visible.

| # | Section | Needs | Adds | Question that leads on |
|---|---|---|---|---|
| Opening | | | night train, slot board, poor hunch | |
| 1 C | **A board small enough to know** | value, contest | the board, the hunch, the truth, two measures | She looks ahead. Which move first? |
| 2 C | **One look ahead: go, open, judge, carry back** | 1 | four stages, tree, sign change | How does she choose where to look? |
| 3 C | **Three voices in one score** | 2, UCB | prior, count, value; eight simulations | Which move does the tree recommend? |
| 4 C | **Where the visits went** | 3 | counts as a policy, tau_visit, better or worse, where the gain comes from | Is it always better? |
| 5 C | **When looking makes it worse** | 4 | three failures; what is promised | What if she keeps the better hunch? |
| 6 C | **Again, and again** | 4, 5, policy iteration | table loop, stuck loops; then network, own games, targets, the loop drawing | Must she know the rules to look ahead? |
| 7 C, D | **Looking ahead in a place without a board** | 6 | three functions, targets, codes; D: what our codes keep and MuZero lacks, reanalysis | Does it matter on our board? |
| 8 C | **Four ways to spend the same effort** | 6 | arms, all runs, verdict | |
| 9 D | **The loop, line by line** | 6, 8 | one program, tests, library route, where the bugs hide | How did the real systems do it? |
| 10 C | **Four systems, and what each was given** | all | history table, conditions of each match | Are they beyond defeat? |
| 11 C, D | **Holes, critics, and later systems** | 10, 5 | Stockfish conditions; Go programs beaten by a simple trick; D: later systems | |
| 12 C | **What does not come with you** | all | limits, one honest paragraph, choose and repair table, opening answered | |
| | Practice, further learning, references, readiness, recap | | | |

**Order note.** Failure (5) comes before repetition (6), so the stuck loops of 6 are understood at once. History comes after the mechanism, so that every "what was new" has a meaning. The opening's first question is answered in 4, its second in 6, both again in 12.

**Misconceptions met:** a simulation plays a game to the end (2); the value of a child is the mover's value (2); the highest mean is chosen (4: the most visited is); more simulations of a wrong value correct it (5); search always improves the guess (5); self-play alone taught AlphaZero (8); "zero" means nothing was given (10); MuZero does not know the rules, so it needs no simulator at all (7: it still plays in the real game); superhuman means unbeatable (11).

## 5. Drawings

1. The slot board, with two marked places and one line of each kind. Discs carry A and B.
2. **The four stages** of one simulation as one tree in four panels (the picture readers will meet everywhere), with our position P. The sign turns on the way up, drawn as the colour and letter of the player whose view it is.
3. The three terms of the score as stacked bars for each slot, before simulations 1, 3, 5, 8.
4. Prior bars beside count bars, with true results under the slots.
5. Two small trees: hidden move found, hidden move not found.
6. **The training loop:** network, search, own games, stored positions, back to the network. What enters from outside (rules, ends) is drawn entering.
7. The table loop as four boards of positions ordered by discs on the board: where the wrong positions are after rounds 0, 1, 2, 3. They vanish from the full end towards the empty end.
8. **MuZero's three functions** in one unrolled strip, five steps, targets under each.
9. Boards collapsing into codes, three different boards into one number.
10. All runs of all arms, one dot each, both measures, with floor and ceiling.
11. A strip of the four systems: human games, playouts, rules in the tree, known rules; each crossed off when it was dropped.

Text at least 12 px at 390 and 32 columns; no green; identity by colour and letter.

## 6. Labs (four; computed in the page; no predictions asked)

| Lab | Question | Controls | Null or contrast |
|---|---|---|---|
| **LookLab** (2, 3) | Where does the next simulation go, and why? | step, run 8, position (three) | the finished table of 3.1 is one of the positions; restart |
| **PriorLab** (4, 5) | When do the counts beat the prior? | simulations 1 to 256, prior of the best move, value of the other moves | equal values: counts copy the prior |
| **RepeatLab** (6) | What do 1, 2, 4, 16 simulations reach when repeated? | simulations, round | 1 simulation: nothing changes |
| **CodeLab** (7) | Does the search need the board? | show board / show codes, simulations | the two counts side by side, always equal |

The board has 4,707 positions and is built in the page. RepeatLab uses stored tables of the four loops. JavaScript is checked against Python on every position at 1, 8 and 32 simulations. The learning runs are shown as a stored figure with their files named, not as a lab.

## 7. Terms and symbols to add to rl-terms.md

| Symbol or word | Meaning and limits |
|---|---|
| prior(a\|s) | chance the network (or hunch) gives a move before search. Papers: P, p. Not row 10's priority pri_i |
| `c_puct` | weight of the prior bonus. Not c_bonus: that name stays with the count bonus of rows 4 and 18, whose formula has no prior |
| pi_search(a\|s) | policy read from visit counts. Papers: pi in AlphaGo Zero, which is our learner's policy |
| `tau_visit` | temperature of the counts, exponent 1/tau_visit. Not tau (quantile), not tau_ent |
| `n_sim`; *simulation* | selections made in one search, not counting the evaluation of the root. Never "walk" (row 22's trips) nor "episode" |
| N(s,a), N(s) | as in Round 1; here counts **inside one search** |
| `mix_noise`, `conc` | share of noise at the root (0.25); concentration of the Dirichlet draw. Papers: epsilon, alpha |
| *result* | outcome of the game for the player to move: 1, 0, -1. It is G_t with gamma 1 and one reward at the end. Papers: z, which is a trace here |
| inner_k; encode, advance, predict | MuZero's inner state after k imagined moves, and its three functions. Papers: s^k; h, g, f. h is memory or tries left here |
| *decision position*; `share_best`; `lost_result` | section 2. `lost_result` from a start is row 28's gap to the best answer with the role fixed |
| *hunch* | the pair (prior, value) in the story |
| *loop* | search, play, store, learn. *Table loop*: without network |
| *code* (row 30) | number of a class of positions with the same future. Not row 22's learned code_t |

World: slot board on the night train, Alma and Bruno. For practice: lock-keeper's duel of two boats, seed packets.

## 8. Programs and experiments

| Program | Shows | Time |
|---|---|---|
| `alphazero-search.py` | board, truth, hunch, eight simulations, table of 3.3, failures | about 20 s |
| `alphazero-loop.py` | table loop, codes | about 30 s |
| `alphazero-train.py` | the arms below, one seed for a reader | about 1 min |

Library route (section 9): DeepMind's `mctx`, "not run here". **Its page is not opened yet; it must be read before a line about it is written.** No real data is used: games come from play, and a data set of human games would add nothing to a board that can be solved.

### Pilots (tuning seeds 100 to 105, two seeds per setting; 4.0 processor minutes; about 8 in all with the exact work)
Network: two hidden layers; chances and value; own games drawn from the counts with root noise 0.25; the last 10 rounds stored; 20 small updates a round. *Network alone* means its likeliest legal move, no search.

**The success number was written before the first run:** at the last check the network alone picks a best move in at least 90% of decision positions **and** loses nothing from the empty board in either role.

| Setting (last check) | Rounds | `share_best`, network alone | Lost as first player | Lost after two discs |
|---|---|---|---|---|
| Loop, 16 simulations, 32 games, always from the empty board | 60 | 0.69, 0.72 | 0, 0 | 0.59, 0.56 |
| same, other step sizes and a wider network (2 seeds each) | 60 | 0.58 to 0.68 | 0 in all six | 0.38 to 0.63 |
| Loop, 16, **0 to 6 random moves first** | 60 | 0.83, 0.82, 0.84, 0.86 | 0 in all four | 0.06 to 0.16 |
| same, wider network | 150 | **0.894, 0.930** | 0, 0 | 0.03, 0.03 |
| Loop, 4 simulations, random first moves | 60 | 0.82, 0.79 | 1, 1 | 0.47, 0.31 |
| Loop, 4 simulations, 4 times the games | 60 | 0.82, 0.80 | 1, 1 | 0.44, 0.44 |
| Loop, 2 simulations, random first moves | 60 | 0.64, 0.68 | 2, 2 | 0.78, 0.78 |
| No search (policy gradient), 512 games, random first moves | 60 | 0.73, 0.69 | 2, 2 | 0.72, 0.88 |
| Untrained network | 0 | 0.30 to 0.56 | 2 in all | 0.91 to 1.00 |
| No network: 16 simulations, even prior, value 0 | exact | 0.915 | 2 | 0.94 |
| No network: 16 simulations with random playouts (5 repeats) | | 0.954 to 0.959 | 1 or 2 | 0.25 to 0.47 |
| No network: 64 simulations with random playouts | | 0.987 to 0.993 | 0, 0, 2, 1, 2 | 0.06 to 0.22 |

**What the pilots show.** (a) The program works and can come near the success number; one of two runs with the wide network met it. (b) They made me change the plan: random first moves, a wider network, more rounds. Disclosed on the page. (c) *A surprise worth a section:* always starting from the empty board, the loop learned the opening and forgot the rest. The last 10 rounds held 1% of the decision positions; the network was right on all of those and on 58% to 68% of the others, in all six runs of the second line. A 16-simulation search with it was right in 86% to 90% of all decision positions, **less than the same search with the untrained network (91% to 93%)**. A confident prior from a narrow experience can hurt a search outside it.
(d) Reanalysis: share of pi_search on best moves, stored in round 1, then searched again on the same positions with the last network: 0.56 to 0.59 stored, 0.89 to 0.96 fresh (16 simulations); 0.46 and 0.55 to 0.59 and 0.68 (2 simulations).
**What they do not show.** Nothing about which arm is better in general: two seeds, unequal tuning. The no-search arm had only four settings, none of them good, and is a plain policy gradient; a better one may do more. And search without a network is strong here, because ends are near.

### Final plan, fixed now
Every arm starts with 0 to 6 random moves, has a wide network (128), 150 rounds.

| Arm | Games a round | Counted |
|---|---|---|
| A. Loop, 16 simulations | 32 | simulations and games |
| B. Loop, 4 simulations, same games | 32 | same |
| C. Loop, 4 simulations, about the same simulations as A | 128 | same |
| D. No search, about the same network answers as A | 512 | games, network answers |
| E. As A, but always from the empty board | 32 | tests (c) above |
| F. Search without a network, 16 and 64 simulations, even prior and playouts | none | simulations, playout steps |
| G. Untrained networks | none | floor |

- **Tuning:** arms A to D, four settings each (step size 1e-3, 3e-3, 1e-2; then one setting of the arm's own: c_puct 2.5, or half the entropy weight), 3 seeds (200 to 202), chosen by mean loss after two discs, then share. E takes A's setting.
- **Final:** 10 fresh seeds each (1000 to 1009). Every run drawn. IQM with a 95% bootstrap interval over runs, intervals of the differences A-B, A-C, A-D, A-E. The positions are all counted, so the only chance is in the training. Games of one network are never counted as runs.
- **Success:** the number above, k of 10, unchanged. Beside it, k of 10 that lose nothing from the empty board.
- **Second table:** each trained network with 0, 4, 16, 64 simulations at play. Search in training and search at play are separate columns.
- **Bill:** simulations, network answers, games, processor seconds for each arm. Searches for measuring are listed apart.
- **Request: 30 processor minutes** (tuning about 13, final about 16). Longest script under 5 minutes if split by seed; one seed of A takes about 30 seconds.

**Wording, planned.**

| Outcome | Sentence |
|---|---|
| Interval of A-D above 0 | "On this board, with this effort, storing what a search finds taught the network more than storing what happened." Not "search beats policy gradients" |
| Interval holds 0 | "Not settled with ten runs" and the interval |
| D above A | said first in the section; then what the search costs |
| A above B but not above C | "What counted here was the number of simulations in all, not how deep each search was" |
| A above C | "The same number of simulations did more in fewer, longer searches" and the table loop as a reason that fits, not a proof |
| Fewer than 5 of 10 reach the success number | said in the heading of the figure |
| E not worse than A | the surprise of the pilots is reported as not confirmed |
| F at 64 beats every network alone | said plainly: "on a board this small, looking is cheaper than learning" |

## 9. Practice (answers recorded here only)

1. **One more simulation.** Board: Alma on the floor of slot 1, Bruno on slot 3, Alma on slot 4, Bruno above it; Alma to move. Chances 1/12, 1/3, 1/3, 1/4. After five simulations the counts are 0, 2, 2, 1 and the means 0, -0.05, 0.1, 0.1. Which slot next? *Bonus 0.255, 0.340, 0.340, 0.383; scores 0.255, 0.290, 0.440, 0.483: slot 4.*
2. **Turn the sign.** Two moves below the root the network says 0.4 for the player to move; three below, 0.4 again. What reaches the root's player? *0.4 and -0.4.*
3. **A hidden move.** Prior 0.02, untried; the best other score stays near 0.5; c_puct 1.25. About how many simulations until it is tried? *0.025 sqrt(1+n) > 0.5 gives n about 400.*
4. **Counts to policy.** Counts 2, 6, 8: policy at tau_visit 1 and 0.5. *0.125, 0.375, 0.5; 4, 36, 64 of 104 = 0.038, 0.346, 0.615.*
5. **Seed packets.** A shop robot tries layouts with a search of 2 simulations over 40 moves and learns from the counts. It does not improve. Name the likely reason and the test. *It cannot try more than two moves; the counts sharpen the prior. Raise the simulations on fixed positions with known answers, or use a root rule made for few simulations.*
6. **Read a claim.** "Our program finds the best move in 94% of positions, so it hardly ever loses." *See 3.3: 0.915 and still a lost game from the start. Ask for the loss against the best answer.*
7. **Refresh.** Which stored numbers may be computed again a week later: move target, value target in a board game, bootstrapped value in Atari, reward? *First and third yes; the result and the reward belong to what happened.*
8. **Two boats at a lock** decide at the same moment and do not see each other. Which assumption of this lesson fails first? *Turns and full view: the tree gives the second player knowledge of the first move. Link to Multi-Agent RL, section 3.*
9. **Find the bug.** A loop learns to lose. Value loss falls. *The result was stored for the first player instead of the player to move, or the sign is not turned on the way up. Test: a position one move from winning must give the winning move nearly all visits.*
10. **Program task.** Make slot 1 three discs high. Solve it, run the table loop with 4 and 16 simulations, report both measures. *Computed at build.*

## 10. Bridges and ending

In: Value Iteration, section 4 (improve and stay safe); Exploration, section 5 (hope first); Model-Based RL, section 10 (wrong pictures, right values). Out: Self-Play (who should the opponent be), Multi-Agent RL (hidden or simultaneous moves), Process Reward Models (search over text), Safe RL (what trying things costs outside a game). Closing: back on the train, Alma plays slot 2.

**What the results do not show (planned paragraph).** These systems played games whose rules could be run, exactly and for free, millions of times. Two players, one result, nothing hidden, an end that says who won. Where these hold, search and learning together went past every person and program they met under the stated conditions. That does not show that the same recipe works where no true simulator exists, where the goal must be guessed, where others hide what they know or more than two take part. It does not show that the play is perfect: people have beaten strong Go programs by leading them to positions they misjudge. And it does not show that one part is the reason, since most of the systems differ in several parts at once and were trained once or a few times.

## 11. Claim ledger (all opened 25 December 2026)

| Claim for the page | Source | Read |
|---|---|---|
| **AlphaGo.** New: policy network from human games, then own play, value network, both inside a tree with playouts. Given: rules, 30 million positions of human games (57.0% of moves predicted), hand-made features. Against Fan Hui: 5-0 in formal games (1 hour each), 3-2 in informal fast ones, conditions chosen by Fan Hui in advance; that match used the distributed program (1,202 CPUs, 176 GPUs). 99.8% of games against other programs. The human-trained prior worked better in the search than the stronger policy from own play | Silver and others, Nature 529, 2016 | text in part; extended table 1 |
| Lee Sedol, March 2016, 4-1 | DeepMind's AlphaGo page | page |
| **AlphaGo Zero.** New: one network, no human games, no playouts, targets from search. Given: rules, scoring, symmetry of the board, a grid-shaped network. 1,600 simulations a move; 4.9 million games in 3 days; 100-0 against the version that met Lee, at match time limits, 4 TPUs against 48. Longer run: 89-11 against AlphaGo Master. Ratings from its own tournament at 5 seconds a move, tied to earlier programs and two human matches: network alone 3,055, Fan version 3,144, Lee 3,739, Master 4,858, Zero 5,185. The network trained on human games predicted people better and played worse. First 30 moves drawn at tau_visit 1 | Silver and others, Nature 550, 2017 (author copy, UCL) | main text; methods in part |
| **AlphaZero.** New: one recipe for three games, no symmetry, no gate between versions. Given: rules, typical number of legal moves for the noise, a longest game. 5,000 TPUs for own play. Preprint: 100 games with Stockfish 8, one minute a move, 64 threads, 1 GB hash: 28 won, 72 drawn. Final paper: 1,000 games, 44 threads on 44 cores, 32 GB hash, endgame tables, 3 hours + 15 seconds: 155 won, 6 lost, 839 drawn; also from set openings, against a newer version and with an opening book. About 60,000 positions a second against 60 million | Silver and others, arXiv 1712.01815v1; Science 362, 2018 (accepted version, UCL) | preprint; final in part |
| Critics of the first match: fixed time per move, unusual settings, not the newest version (Romstad, one of Stockfish's authors); no opening book, unequal hardware (Nakamura, Kaufman) | ChessBase and Chess.com articles, December 2017 | through a page reader; the hash remark only in search summaries, so left out |
| The final paper answered several points (longer times, more memory, tables, set openings, book). Different hardware remains: no common unit | our reading of the two versions | |
| **MuZero.** New: search in a learned model that predicts reward, value, policy. Given: legal moves at the root and the real game to play in. 800 simulations in board games, 50 in Atari. Go slightly above AlphaZero in its own evaluation; it reports matching AlphaZero in chess and shogi. The search still helped in Ms. Pacman when it had fewer simulations than actions | Schrittwieser and others, arXiv 1911.08265 | sections 1 to 5, appendices A to I; tables not |
| Reanalyze: fresh search for 80% of updates | same, appendix H | yes |
| MuZero Unplugged: the same idea on fixed data | arXiv 2104.06294 | abstract, start |
| Expert Iteration: the same loop, found independently, in Hex | Anthony, Tian, Barber, 2017 | abstract |
| Counts follow a regularised policy | Grill and others, 2020, arXiv 2007.12509 | sections 1 to 3 in part |
| **Gumbel MuZero.** Counts may fail to improve when not every root move is tried; a changed root choice improves when values are right; learns 9x9 Go with 2 simulations where MuZero fails with 16 or fewer | Danihelka and others, ICLR 2022 | text through a page reader; abstract on iclr.cc |
| **EfficientZero.** MuZero with a consistency loss, a summed reward and corrected value targets: 194.3% mean, 109.0% median of human score with two hours of play, 3 runs a game | Ye and others, 2021, arXiv 2111.00210v2 | abstract, parts, table captions. Numbers belong to row 20; we link |
| **AlphaTensor.** A one-player game: find ways to multiply matrices with fewer products; 5 by 5 case with 4 rows from 80 to 76 | DeepMind article, 2022 | article only; the site of Nature answered every request with an error |
| **AlphaDev.** One-player game over machine instructions; short sorting routines, now in a C++ library; up to 70% faster on short lists, about 1.7% on very long | DeepMind article, 2023 | article only; same |
| **Holes.** A program trained to beat KataGo won over 97% at settings said to be superhuman; it reaches positions with a surrounded ring of stones that KataGo misjudges. It loses to amateurs. A human author, strong at Go, used the trick without computer help and won. More search lowered the rate and did not remove it (72% of 50 games at ten million visits) | Wang and others, ICML 2023, arXiv 2211.00241v4 | in part |
| Three defences were tried; new attackers beat each | Tseng and others, arXiv 2406.12843v3 | in part |
| KataGo is trained in AlphaZero's style, it is not AlphaZero; nobody outside could test AlphaZero | Wang and others, and our reading | |

**Link to our own failure.** Section 5's blind value and Wang's result have the same shape: a value wrong in the same way over a whole family of positions, confirmed by search until the search reaches past it. The page says "same shape", not "same cause".

## 12. Decisions for the design reviewer

1. The world, the names, and the two measures.
2. The terms in section 7, above all `c_puct` beside c_bonus, `tau_visit`, inner_k, and the second meaning of *code*.
3. **30 processor minutes** for the final plan, against the usual 20. If refused: drop arm C and tune with 2 seeds.
4. Arm E and the forgetting result: keep in the first pass (my wish) or move to the deeper section.
5. The success number stays although one of two pilots only just met it. I would rather report "k of 10" than lower it.
6. The no-search arm is a plain policy gradient with a learned baseline. PPO would be fairer to modern practice but adds a lesson's worth of parts.
7. AlphaTensor and AlphaDev from DeepMind's own articles only, marked so, or left out. I propose one sentence each, no table row.
8. Row 29 takes its AlphaZero sentence from here: "AlphaZero always played its newest self and had no gate between versions; the opponent on whom progress was measured was another program."

**To do before or while building:** read `mctx`; read MuZero's tables; the parts of Science 2018 on set openings; practice 10; a second person or program must replay the table of 3.1.

## 13. Status and what replaces the design

Approved with 15 changes on 25 December 2026 (`design-review.md`); stage 2 under way. Sections 1 to 12 are the design as it was reviewed. Where they differ from this section and the next, **these two win**. Three statements above are wrong and are not on the page: that the hunch misses the winning first move; that half of the success number could fail; that the loop "forgot" what in most cases it never saw.

## 14. Plan for the final runs (25 December 2026, written before any tuning or final run of the shipped program)

**What had been seen.** The author's pilots on seeds 100 to 105 with an older program (section 8) and the reviewer's three seeds (900 to 902) for E, E-all and A. They shaped the arms. Seeds 200 and up and 1000 and up have never been used. Before this plan the shipped program was run only for 30 rounds on seed 90, to time it.

**Arms.** All: the same network shape (two hidden layers of 128), 150 rounds, and for a given seed the same starting weights.

| Arm | Simulations a move | Games a round | Start of a game | Kept |
|---|---|---|---|---|
| A | 16 | 32 | 0 to 6 random moves first | last 10 rounds |
| B | 4 | 32 | same | last 10 rounds |
| D | none, policy gradient | 320 | same | nothing: each move used once |
| E | 16 | 32 | empty board | last 10 rounds |
| E-all | 16 | 32 | empty board | all rounds |

Everything that differs between A and D: target of the policy (visits / result times slope), games a round (32 / 320), reuse of stored moves (ten rounds / once), updates a round (20 of 128 moves / 2 of about half the round), noise at the root, an entropy term in D. So D is a comparison of two whole methods.

**Tuning.** Step size 0.0003, 0.001, 0.003, 0.01, 0.03 for A, B, D and E, on seeds 200 and 201, 150 rounds. Chosen by the mean result lost after two discs; a tie goes to the higher `share_best`. If the best lies at an end of the grid, one more step size beyond it is run (0.0001 or 0.1), once. E-all takes E's step size: it asks what keeping everything changes in E, and nothing else may differ.

**Final.** Seeds 1000 to 1009 for every arm, each run once, last check only. Two scores for the network alone: `share_best`, and the result lost after two discs. Summary: IQM with a 95% bootstrap interval over runs (10,000 draws); differences A-B, A-D, A-E, E-all minus E as IQM of one arm minus IQM of the other, with runs drawn independently in each. All runs drawn. The board is counted in full, so the intervals speak of training chance only, not of other boards, networks or tunings.
**Success:** `share_best` at least 0.90 **and** nothing lost from the empty board as first player. Counted k of 10. The second player is left out: with best play they have already lost, so nothing can be lost. This changes no verdict of a pilot.
**Causes of narrow experience:** for every run, share of decision positions ever met in training; share right among the met and among the never met; share *right at some check after being met and wrong at the end*. Only the last is called "lost again".
**Beside them:** untrained networks of the same seeds; every last network with 0, 4, 16 and 64 simulations at play; search without learning (even chances; random playouts, 10 repeats). Stored targets of rounds 1 and 5 searched again with the last network.
**Bill:** games, simulations, network answers, processor seconds, tuning apart.
**Cap:** 35 processor minutes for tuning and final together. If the timing says more, the tuning seeds are not cut without asking: stop and report.

**Sentences, for each result.** "Above" means the interval of the difference leaves out 0. If the two scores disagree, both are reported and no arm is called better.

| Difference | Above 0 | Holds 0 | Below 0 |
|---|---|---|---|
| A-B | "On this board, 16 simulations a move taught the network more than 4. They also cost about four times the network answers." | "Ten runs do not settle whether 16 simulations teach more than 4." | "4 simulations did better here, with a quarter of the search." |
| A-D | "On this board, for about the same number of network answers, this loop did better than this policy gradient." plus the list of differences | "Ten runs do not settle which of the two did better." | "The policy gradient did better here", said first |
| A-E | "Varied openings helped." With the share ever met beside it | "Not settled." and the pilots' lead is called unconfirmed | "Starting from the empty board did better." |
| E-all minus E | "Keeping every round recovered a part. That part was lost again, not never met." Only if the lost-again share falls too | "Ten runs do not show that keeping everything helps." | "Keeping everything did worse here." |

Success below 5 of 10 in A: said in the first sentence under the figure. If one search of 64 without learning beats every network alone: said plainly. If search with E's network is right less often than search with the untrained one in most runs: "k of 10", with the numbers; otherwise the pilots' surprise is called unconfirmed.

**Games of arm D (fixed after the timing run, before tuning).** With 512 games a round D asked its network 1.7 times as often as A in 30 rounds (86,622 against 52,072 answers), so "about the same number of answers" would have been false. D gets 320 games a round. Timing on seed 90, 30 rounds: 5.7, 2.9, 2.1 (at 512 games), 4.6 and 4.6 seconds for A, B, D, E, E-all; so tuning and finals need about 30 minutes, inside the cap.

**Tuning done (40 runs, 12.0 processor minutes), written before the first final run.** Taken: A 0.003, B 0.001, D 0.01, E 0.001; E-all 0.001 with E. No choice lies at an end of the grid, so nothing was extended. For A two step sizes tie on the result lost and the share decided. A and E therefore differ in the step size as well as in the openings, A and B as well as in the simulations; the page says so. The finals should take about 16 minutes, 28 in all.

## 15. Results (50 final runs, 15.9 processor minutes; tuning 12.0; together 27.9 of the 35 allowed)

`public/learn-code/alphazero/compare_runs.stdout.txt` has all numbers. Every planned difference leaves out 0 on both measures: A-B +0.071, A-D +0.073, A-E +0.237, E-all minus E +0.132 (`share_best`). Success: A 5 of 10, all others 0 of 10.
Planned sentences used: "above 0" for all four. Changes against the plan, all on the page or in the data note: (1) "about four times the network answers" for A against B was wrong, it is 2.3 times; (2) A and E, and A and B, got different step sizes, so each of these comparisons differs in two things; (3) lost again fell from 20.9% to 5.9% with E-all, so the condition for the "lost again" sentence holds, but answers in never-met positions rose too (66.3% to 78.3%), and the page says both; (4) D used 22% more answers than A, stated.
The pilots' surprise is confirmed: with 16 simulations E's trained network is right less often than its own untrained start in 10 of 10 runs. The reason given on the page (sure of itself, small chances for the rest) is an explanation from section 5, see review.md.
No learning, 64 simulations, random playouts: 0.985 to 0.990, above every network alone. Said in sections 1 and 8.

## 16. The 15 required changes, how each was resolved

1. **First move.** Section 1 says the hunch's favourite is slot 2, the winning move, and that the win is given away on the third move after 2, 4, 2, 2 (drawing). LookLab and FutureLab offer that position. Section 5: slot 4 still leads at 16 and 64, slot 1 for good from simulation 187. The closing plays 2, 2, then 1.
2. **Second role.** `scores` returns the first role only from the empty board. Section 1 says in one sentence why the second player cannot lose anything there. No column shows it.
3. **Never met and lost again** are separate columns (section 8). Arm E-all runs with E's step size.
4. **Tie rule.** 1e-9, lowest slot, in `slot_board.py` and `alphazero-model.js`; 0 of 4,707 positions differ at 1, 8 and 32 simulations, from the hunch and from even chances. All tables recomputed.
5. **Hidden move.** Program: 4, 100, 581 and 1,793. The page says 100 and "about 1,800".
6. **One long search** beside the loop, with totals (section 6), and the bill for a player of one game.
7. **Only the chances, only the value** (section 6): 0.809 and 0.913; 0.983 and 0.990.
8. **4 simulations** from both starts, in the text and in RepeatLab; "a poor hunch held it back".
9. **Arm D.** All differences beside the figure, grid of five sizes, choice inside the grid, sentence limited to "this policy gradient".
10. **E tuned** by itself; same starting weights for one seed (separate generators for weights and play).
11. **Future numbers.** Equality is called a check with its condition (306 of 637 groups). Wrong arrows in a table and in FutureLab, "our own faults, not MuZero's". Limits of MuZero are in the first pass, with "We have not trained a MuZero here".
12. **Matches** with conditions, preprint and final paper in separate rows, book match with little variety.
13. **Sources.** MuZero's tables and mctx read. Gumbel MuZero: no result numbers, and the references say that only an extracted text was read. Critics by name and article. AlphaTensor and AlphaDev: one joint sentence, no numbers.
14. **MuZero's test in Ms. Pacman** in the deeper branch of section 7, with its limits.
15. ***Code* → *future number*** in text, program, lab and drawing.

Also from the decisions: arm C, the drawing of the regularised policy, the case "0.3 for whoever moves" and EfficientZero's numbers are not on the page; old sections 10 and 11 are joined, so the lesson has 11 sections. Practice 6 was replaced: its old form was answered by section 4.

## 17. After closure round 1 (25 December 2026)

- **Two measures in section 8.** The sentences "no network alone comes near" and "learning can hurt a search" in section 15 hold for `share_best` only. By the result lost after two discs, A alone (0.019) is ahead of 64 simulations with random games (0.062 to 0.281), and E with 16 simulations is better than its untrained start in 10 of 10 (0.266 against 0.897). `compare_runs.py` now prints both measures and the exact intervals of the counts.
- **Equal scores.** `ties.py` repeats the table loops, the third move and the hidden move with the lowest slot, the highest slot and ten random repeats. Under every rule tried: four rounds of 16 beat one search of 64; the even start with 4 simulations ends with the higher share; replacing only the value gives a higher share than replacing only the chances. Not under every rule: "loses nothing" after four rounds of 16, and with 4 simulations from the even start.
- **Equal step sizes (runs of the closure reviewer, not shipped, not on the page).** Seeds 1000 to 1009, 30 new runs, difference in `share_best`: A-B +0.068 [0.048, 0.082] at step size 0.001 and +0.057 [0.046, 0.070] at 0.003; A-E +0.234 [0.199, 0.279] and +0.270 [0.234, 0.296]. The result lost agrees. No verdict changes.
