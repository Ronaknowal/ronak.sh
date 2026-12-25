# Self-Play & Population-Based Training: design (stage 1)

Status: **design approved with 14 changes, 25 December 2026; built; author's checks in `review.md`.** Numbers in sections 1 to 12 are those of the pilots; where section 15 differs, section 15 holds. Section 13 is the plan fixed before the final runs and replaces the plan in section 8; section 14 records each change. The readings of the pilots in 3.7 and 3.8 are superseded by design-review.md. Topic id `self-play-population-based-training`, row 29, level advanced. Files `self-play`, port 7529, build folder dist-selfplay, CSS prefix `spl-`. The catalogue holds a title only and there is no topic note, so scope comes from the launching message, round 17 of rl-terms.md, row 28's approved design and the reading here.
Pilot code, logs and plans: `<scratchpad>/selfplay/pilots/` (`posts.py` world; `exact.py`, `elo.py`, `league2.py`, `practice.py` exact; `learn.py`, `cross.py`, `pbt.py`, `toy2.py` runs; `PLAN-before-runs.txt`). Paper texts: `<scratchpad>/selfplay/papers/`. NumPy and SciPy, one processor thread, no network library.

## 1. Learner, question, scope

**Reader.** Knows policies and score-function gradients, and from Multi-Agent RL: contest, best response, mixed choice, value of a contest, gap to the best answer. New to choosing opponents, to ratings and to populations.

**Opening (plain visible paragraph, before section 1).** Two summer camps meet on Saturday. Each sends five scouts to three posts: the boathouse, the old oak and the stone ring. More scouts at a post takes it, and more posts takes the day. One camp has nobody to practise against, so it splits in two every evening and looks for a plan that beats yesterday's plan. It finds one every time. On the fourth evening the winning plan is the plan of the first evening. Three improvements in a row, and they are back where they began. If you only ever play yourself, how do you know that you are getting better?

**Answer in one sentence (closing section).** You do not know it from beating your last self; you know it when the best answer anyone can find against you gains less and less, so you must keep old opponents, keep looking for new ones, and measure that gap.

**Main idea.** "Better than before" is an order only if strength ranks. Where it goes in circles, both the training and the yardstick must use more than one opponent.

**Outcomes.** The reader can
1. show a run in which every step beats the last and nothing improves;
2. carry out fictitious play by hand, compute its gap, and name the conditions under which the gap goes to zero;
3. choose what to deploy: the last policy or the average, and say why they differ;
4. split a table of results into a part that ranks and a part that circles;
5. compute an Elo expectation and update, and say what a rating cannot tell and how the pool changes it;
6. run one PSRO loop on a table and read a gap that goes up;
7. explain what an exploiter adds that a pool of old selves cannot;
8. run population-based training of settings, cost it, compare it fairly, and say why the winner's schedule is not a recipe.

**Title** kept. **Prerequisites** (exact titles): Multi-Agent RL (MARL); Policy Gradient Methods (REINFORCE, A2C). Recalled and linked: RL Environment Contracts, Termination & Evaluation; Cross-Validation & Hyperparameter Tuning.
**First-pass route:** 1, 2, 3, 4, 5, 7, 9, 10. Deeper, marked in the first line: 6 (PSRO), 8 (learning runs, line by line), the second half of 4.

### Overlap decisions

| Neighbour | Read | Decision |
|---|---|---|
| Multi-Agent RL (28) | design and review, all | Owns stochastic games, best response, equilibrium, value, *definition* of the gap, own play and cross-play. We recall each in one line. Its theatre, side door and usher are not used |
| Landmark RL Systems (30) | no design yet | One sentence on AlphaZero (it learns from games against its present self, with search) and a link |
| GAN Fundamentals, section 8 (published) | matching passages | Owns the analysis of two gradient learners that circle. We link; no step-size analysis |
| Cross-Validation & Hyperparameter Tuning (published) | sections 5 and 8 | Owns grid, random search, successive halving, Hyperband. It has no population-based training. We compare with random search and link |
| AutoML & NAS (published) | section 3 | Same: one link |
| Contracts (7) | terms | Owns ends, cuts, seeds and intervals. We apply them |
| Policy Gradient (12) | terms | Owns the gradient. We use it unchanged |
| Elo Rating Systems & Bootstrap Stability; Bradley-Terry Models for LLM Ranking | **not in the manifest**; old drafts skimmed | Own the estimation of ratings: likelihood, intervals, order of games. Here: one expectation, one update, one scale, then the failure in a circle. Linked "(planned)", no anchor |
| Coevolution & Competitive Dynamics; POET | not in the manifest | One "(planned)" link each at the end |

Deliberately left out, one sentence each: regret matching and its deep forms, evolutionary dynamics, the matchmaking of public game servers, open-ended generation of tasks.

## 2. World (invented; the page says so)

**Five scouts, three posts.** A plan is three whole numbers that add to 5, written 3-2-0 (boathouse, oak, ring). There are 21 plans. The *day's result* is 1, 0 or -1; on Elo's scale the same day is 1, 1/2 or 0. The value of the contest is 0, because both camps have the same plans. It is a small Colonel Blotto game, first described by Borel in 1921 (credit through Balduzzi 2019, who use a larger one as a benchmark).

**The hand-worked circle.** 3-2-0 beats 2-1-2, 2-1-2 beats 1-3-1, 1-3-1 beats 3-2-0. Every step can be checked with fingers.

**Why it suits.** Strength has both parts. 5-0-0 beats nothing (0 won, 11 drawn, 10 lost of 21, itself included). 2-2-1 has the best average (8, 11, 2; mean 0.286) and is still beaten, by 3-0-2 and 0-3-2. No plan is unbeaten.

**One day, one decision.** Every match ends when it is played, so the target is the result, with nothing after it: no value of a next state, no cut. One sentence says so, and that a game of many turns must keep `terminated` and `truncated` apart (link to row 7).

**Uniqueness.** "scout", "boathouse", "old oak" and "stone ring" occur in no other lesson as a world. One practice question in row 26 mentions a boathouse as a place for a wind meter; I can use "jetty" if the reviewer prefers.

## 3. The points, settled

### 3.1 Beating yesterday (exact)
Evening 1: 3-2-0. Evening 2: 1-3-1. Evening 3: 2-1-2. Evening 4: 3-2-0. Each beats the one before by a full day. The gap to the best answer is 1, the largest possible, on every evening. On all 21 plans, with a random choice among the plans that beat yesterday's (200 runs of 30 evenings): the first return to an old plan comes at evening step 6 (median) and at 14 at the latest; the last plan beats 25% of its own ancestors and loses to 24%.

### 3.2 Playing the average of old selves (exact)
Fictitious play: keep a count of every plan used, find the best single answer to those counts, add it. On the circle, starting with 3-2-0 (order 3-2-0, 2-1-2, 1-3-1):

| After round | Counts | Total result of each plan against them | Next | Gap of the average |
|---|---|---|---|---|
| 1 | 1 0 0 | 0, -1, 1 | 1-3-1 | 1 |
| 2 | 1 0 1 | -1, 0, 1 | 1-3-1 | 0.5 |
| 3 | 1 0 2 | -2, 1, 1 (tie: first in the list) | 2-1-2 | 0.333 |
| 4 | 1 1 2 | -1, 1, 0 | 2-1-2 | 0.25 |
| 6 | 1 3 2 | 1, 1, -2 (tie) | 3-2-0 | 0.167 |
| 9 | 4 3 2 | 1, -2, 1 (tie) | 3-2-0 | 0.111 |
| 10 | 5 3 2 | 1, -3, 2 | 1-3-1 | 0.2 |

The gap **rises** from round 9 to 10, then falls again: 0.1 at round 30, 0.05 at 100, 0.015 at 1,000, 0.0047 at 10,000. The runs of one plan get longer; the *last* plan never settles, its gap is always 1. On all 21 plans, ties broken at random, 100 runs: median gap 0.08 at 100 rounds (0.05 to 0.10), 0.023 at 1,000, 0.013 at 3,000. Drawing one of the 21 plans evenly has gap 0.286, so this is a real gain and also the floor that every learner below must beat.

**Conditions, on the page.** Two sides, finite, exactly opposed: Robinson (1951) proves the averages reach the value. It is a statement about the average, not about the last plan. It gives no useful speed: her argument allows a rate that worsens with the number of plans, and Daskalakis and Pan (2014) build tables where bad tie-breaking makes it that slow. Beyond opposed games it can fail (Shapley's three-choice example, as reported by them). It needs an exact best answer; Leslie and Collins's weaker form, as used by Heinrich and others, allows answers that are only nearly best.
**Why averaging helps, in words:** an opponent who draws from all old plans punishes every one of them at once, so returning to a dropped plan pays only while it is rare.

### 3.3 The win table and its two parts (exact)
For players i, j the entry is the average result of i against j. Part that ranks: row average of i minus row average of j. Part that circles: what is left; its rows add to zero. Over all 21 plans the ranking part holds 22.9% of the sum of squares and the circling part 77.1%. For the three-plan circle: 0% and 100%. For 3-2-0, 2-1-2, 1-3-1, 5-0-0: 30% and 70% (row averages 0, 0.25, 0.25, -0.5).
Honest note: Balduzzi and others split log-odds, where a certain win is infinite. We split average results. Same idea, other scale; said on the page. The share depends on who is in the table.

### 3.4 Elo by hand (exact)
Expected score 1 / (1 + 10^((rating_j - rating_i)/400)): a lead of 100, 200, 400 gives 0.640, 0.760, 0.909. Update: rating + `step_elo` x (score - expected), `step_elo` 32.
- *A circle.* All at 1200, each beats the next once: 1216 / 1184; then 1200.7 / 1183.3; then 1200.8 / 1198.5. After nine games the three lie within 6 points. Fitted to all games the ratings are equal and every match is predicted 1/2. Truth: 1, 1 and 1. The number is not noisy; it answers a question that has no answer.
- *Copies.* Add one weak player, 5-0-0. It draws with 3-2-0 and loses to the other two. Fitted lead of 2-1-2 over 3-2-0 with 0, 1, 2, 3, 5, 10, 20 copies of it: 0, 99, 176, 238, 332, 474, 614 points. With 20 copies the rating gives 3-2-0 a 2.8% score against 2-1-2, which it beats **every** time. No plan changed.
- *On all 21 plans* the best-rated plan, 2-2-1, is 73 points above 3-0-2 and 0-3-2, the two plans that beat it.
- *What stays true:* where strength ranks, one number is an excellent summary. Even here, of the 105 pairs with a winner, the plan with the higher average wins 69, the lower 24, and 12 are level. The page shows a consistent table as the null case.

### 3.5 PSRO on a table (exact)
Loop: play everyone in the population against everyone; find a mix for this small table; find the best answer to that mix among **all** plans; add it. With the equilibrium of the small table as the mix this is the double oracle method. Starting from 5-0-0 (ties: first in the list): 10 plans of 21, gaps 1, 1, 1, 0.333, 0.5, 0.333, **1**, 0.333, 0.333, 0. The gap measured *inside* the population is 0 at every step. That contrast is the picture of the section. Over 200 random starts and tie-breaks: 3 to 13 plans, median 8; the gap rose at some step in 87.5% of them.
A small table can have several equilibria, and the trace depends on which one the solver returns; the page says so and draws the saved trace.
One frame holds the family (Lanctot and others): the mix puts everything on the newest player = play the present self; even weight on all = fictitious play; equilibrium weight = double oracle.

### 3.6 A hole the main player cannot see (exact rule, random starts)
The main player improves by moving **one scout at a time**. Moving one scout changes two posts by one each, one up and one down, so the new plan always **draws** with the old one. Against its present self the main player therefore sees nothing to gain anywhere, from all 21 starts, and stands still for ever with gap 1. A pool of its old selves is no help: they are all copies of it.
An exploiter uses the *same* small moves but starts from a random plan and looks only at the main player. Against 2-2-1: 5-0-0 (loses), 4-0-1 (draws), 3-0-2 (wins). It finds a winning plan from 16 of 21 starts.

| 60 climbs in each arm, 210 runs | pool gap 0.1 or less | gap 0 | worst |
|---|---|---|---|
| main player only | 0% | 0% | 1 |
| main + main exploiter | 51% | 51% | 1 |
| main + league exploiter (fresh start against the pool's mix) | 100% | 100% | 0 |
| main + both | 98.6% | 98.6% | 0.25 |

The gap is that of the pool's equilibrium mix. What it shows: the fresh start matters, and *here* the opponent to attack is the pool, not only the main player. What it does not show: that this order holds elsewhere. In AlphaStar both kinds helped and were added in the other order.

### 3.7 Learning from sampled days (pilots, tuning seeds only)
Learner: softmax over 21 plans, score-function gradient, batches of 64 days, batch mean as baseline (its small shrinking effect, 1/64, is named).

**First plan (weights carried on, 128,000 days, 20 seeds, four step sizes).** The opponent was the present self, the later half of the saved selves, or all of them. Expected: the past helps. Seen: it did not. Best mean gap of the *average* self: present 0.371, later half 0.576, all 0.629. All are worse than drawing evenly (0.286). Yet the new self beat the saved one before it at 100% of checks in the first of these runs.

**Second plan, written after seeing that and before the next run.** Cross two causes: *does each new self start afresh?* and *who is the opponent?* 100 generations of 40 updates, 256,000 days in every arm, 20 tuning seeds, steps 0.3, 1, 3, 10. Success: gap of the average self 0.15 or less.

| Best step of four | present self | later half | all old selves |
|---|---|---|---|
| weights carried on | 0.588 (0/20) | 0.801 (0/20) | 0.819 (0/20) |
| fresh start each generation | 0.089 (20/20) | 0.134 (18/20) | 0.064 (20/20, step 10, an edge) |

Readings allowed now: in this game a fresh answer plus an average worked with any of the opponents, and an old pool did not rescue a learner that carried its weights. The *last* self was poor at the steps chosen for the present-self arms (0.95 fresh, 0.99 carried). With the present self as opponent and a fresh start, each generation beat the one before it in 100% of generations, by 0.92 of a day on average, while its own gap stayed near 1: the opening story with sampled data.
**Trap found:** with the smallest step the fresh learner stays near the even draw and scores 0.24 while its self barely differs from it. So the even draw is printed as a floor in every table.
A *possible* cause for the carried arms: once a softmax is nearly certain, plans it has dropped are hardly tried, so it cannot come back. Not tested; the page says "possible", or an entropy bonus is added as a third cause (open point 3).
These numbers are pilots and will not be printed as results.

### 3.8 Population-based training of settings
Loop: several learners train side by side; now and then a weak one copies the **weights and settings** of a strong one, then changes the settings a little.
- *The paper's toy, rebuilt.* True goal 1.2 - x0^2 - x1^2; two workers, each climbing a goal that sees one of the two. Alone: 0.39 in our program, about 0.4 in the paper. Copy weights and settings and then change: median 1.200, worst 1.199 of 200. The paper says that most of the gain comes from copying. We checked what "copy only" must mean for that. Copy the weights and let each worker keep its own settings: 1.200 without any change, because the two settings take turns on the same weights. Copy the settings as well: the two workers become one and stay at 0.39. Changing without copying: median 1.190, worst 0.812. Our change rule (a small normal step, cut to 0 to 1) is ours; the paper does not give one for the toy.
- *A small fair comparison (`pbt.py`, seconds).* Noisy descent in a bowl, 8 learners x 200 steps for every method, 400 repeats, exact loss of the best learner at the end. Median loss, curvatures 1 and 0.1, noise 1:

| Method, 1,600 steps in all | median | quartiles |
|---|---|---|
| random search, one step size each | 0.0115 | 0.0054, 0.0209 |
| random search over falling schedules | 0.0077 | 0.0030, 0.0139 |
| population-based | 0.0010 | 0.0003, 0.0027 |
| the schedule it found, **one** fresh run (200 steps) | 0.0245 | 0.0101, 0.0449 |
| the schedule it found, best of 8 fresh runs | 0.0033 | 0.0012, 0.0069 |

The step it found fell from 0.081 to 0.041 (medians). In three of four bowls population-based training was clearly ahead; in the fourth (noise 0.1) it was level with random schedules (0.00004 against 0.00003). The fourth is reported too.
Random search meets the same test: its winner (a separate draw of 400) has 0.0108, and the same step size run again 0.0298. So a fall on rerunning is common to every "best of several".
Why the schedule is not a recipe: the winner is a chain of lucky copies. Its history was *chosen* at every copy for where the weights happened to stand. Run again without the choosing, the luck is gone. The remedy is to report the cost of the whole population, and to rerun.
Limits: a bowl is not a network; the copying used the exact loss, and a noisy score would be easier to fool.
- *Link to the rest of the lesson.* Copying needs one number that orders the learners. If strength circles, that number is the rating of 3.4, with its faults; Balduzzi and others warn of exactly this. In Capture the Flag the copying was decided by a win chance estimated from ratings.

## 4. Concept ladder

C = first pass, D = deeper and visible.

| # | Section | Needs | Adds | Question that leads on |
|---|---|---|---|---|
| Opening | | | two camps, five scouts | |
| 1 C | **Better than yesterday** | best response | three plans, the circle, gap 1 every evening | What if we do not forget the old plans? |
| 2 C | **Answer everyone you have been** | 1, mixed choice | fictitious play by hand, average against last, conditions | We know the gap here. What do people measure instead? |
| 3 C | **One number for strength** | 2 | Elo expectation, update, scale; circle; copies | When is one number enough? |
| 4 C, end D | **The part that ranks, the part that circles** | 3 | win table, row averages, remainder. D: weights in the split, a rating that ignores copies | Which opponents should be in the table? |
| 5 C | **A population is a set of questions** | 2, 4 | the four ways to choose the next opponent, side by side; inside gap against true gap | Can the choice be computed? |
| 6 D | **Grow the table: PSRO** | 5 | loop, trace, gap that rises, the family in one frame | What if nobody in the pool can see the hole? |
| 7 C | **Someone whose job is to beat you** | 5 | one-scout moves, exploiter, league; AlphaStar's three roles | Does this survive learning from samples? |
| 8 D | **The same with sampled days** | 7, policy gradient | the program, two crossed causes, floors, results, honest verdict | Settings were fixed all along. Who chose them? |
| 9 C | **A population that tunes itself** | 5 | copy and change, schedule, fair cost, replay | What did the large systems report? |
| 10 C | **Choose, measure, repair** | all | published systems with pool and conditions; table sign / likely cause / test; opening answered; links | |
| | Practice, further learning, references, readiness, recap | | | |

**Misconceptions met:** beating the last version is progress (1); the average and the last policy are the same thing (2); fictitious play always settles (2); a higher rating wins (3); a rating belongs to the player and not to the pool (3); a gap of zero inside the pool means safe (5, 6); a falling gap must fall steadily (2, 6); more old opponents always help (8); a population is just many seeds (7, 9); the best schedule found can be copied into one run (9); 1,000 games of one trained pair are 1,000 samples of the method (8).

## 5. Drawings

Our camp amber, the other camp blue, always with a word; posts white. Colour never carries the meaning alone. Labels at least 12 px at 390 px with a 32 px font; wide ones stack.

| Id | Section | Drawing | Job |
|---|---|---|---|
| F1 | opening | Map: boathouse, oak, ring of stones, five and five scouts, two posts taken | the rule of the day |
| F2 | 1 | Four evenings in a strip, each arrow "beats", last frame laid over the first | improvement that returns |
| F3 | 2 | Triangle of the three plans: path of the average spiralling in, last plan jumping between corners | average against last |
| F4 | 2 | Gap against rounds, with the rise at round 10 marked | falls, not steadily |
| F5 | 3 | Three rating posts after each game of the circle; true arrows beside them | one number, no order |
| F6 | 4 | Table = ranking part + circling part, three small grids with signed numbers | the split |
| F7 | 5 | Four pools with weights on the past: newest only, later half, all, chosen | where the next opponent comes from |
| F8 | 6 | Growing table; two lines beneath: gap inside, gap against all plans | what a pool cannot know |
| F9 | 7 | The 21 plans as a triangular board, one-scout moves as edges; main player still, exploiter's path 5-0-0, 4-0-1, 3-0-2 | the unseen hole |
| F10 | 7 | League: main player, main exploiter, league exploiter, frozen copies; who plays whom, who starts again | canonical picture |
| F11 | 8 | Dots per run for six arms, with the even draw and exact play as lines | results |
| F12 | 9 | Eight lanes in time, copies as arrows, one surviving line back to one start; step size as thickness | the schedule and its ancestry |

## 6. Labs (four; computed in the page; no predictions asked)

| Lab | Question | Controls | Shows | Contrast and null case |
|---|---|---|---|---|
| A **Forty evenings** (2) | Does the camp improve? | opponent: yesterday, later half, all; first plan; 3 or 21 plans; evening | plan, counts, gap of the last plan and of the average | yesterday against all. Null: 5-0-0 and 2-2-1 only, a game that ranks |
| B **Rate the camps** (3) | What does the rating say about the next match? | which plans are present; copies of each, 0 to 20 | fitted ratings, predicted and true score for each pair | copies of 5-0-0. Null: a table made from true ratings, where copies change nothing |
| C **Send an exploiter** (7) | Who can find the hole? | main plan; exploiter's start; target: main player or pool | path of one-scout moves on the 21-plan board, new pool, gap | start next to the main plan: draws only. Null: no exploiter |
| D **Copy and change** (9) | What did the population pay for? | learners 2 to 16; copy every n steps; change on or off; noise; new seed | lanes, found schedule, best loss, random search at equal cost, one replay | copying off is random search. One draw is shown as one draw; the saved 400 repeats stand beside it |

JavaScript is compared with Python on every plan and setting for A and C, on 200 random pools for B, and for D on fixed random numbers shared by both.

## 7. Terms and symbols to add to rl-terms.md

| Symbol or word | Meaning and limits |
|---|---|
| *plan* | one of the 21 splits; an action. Row 2's and 23's "planning" is something else; said once |
| *day's result* | 1, 0, -1. "Margin" is taken (rows 2, 27) |
| `rating`, `step_elo` | Elo number; its step. Never K, though papers write K |
| `win(i, j)` | average result of i against j, from -1 to 1; `score(i, j)` = (1 + win)/2 only in code. "Score" as grad log pi stays row 12's; in prose we say "Elo score" once |
| `n_pop` | number of members |
| *the average self* | drawing one old self evenly and playing its whole policy. Not the average of the weights |
| *pool* | saved opponents |
| *ranking part, circling part* | the split of the win table |
| *main player, exploiter, league* | after AlphaStar |
| *gap inside, true gap* | best answer from the pool / from all plans |
| *generation* | training of one new self. "Round" is a round of fictitious play; row 2's round is said to be another |
| *settings* | hyperparameters |
| *copy and change* | the papers' exploit and explore. Not "exploiter", and not exploration of row 5; said once |

"Exploitability", "Nash", "PSRO", "double oracle" and "prioritised fictitious self-play" are each named once and then explained in our words.

## 8. Programs and experiments

Folder `public/learn-code/self-play/`, each file runs alone; README.md, data-provenance.md, saved output.

| File | Does | Time |
|---|---|---|
| `posts.py` | world, table, best answer, gap, equilibrium | seconds |
| `fictitious_play.py` | hand table, 100 runs on 21 plans | seconds |
| `ratings.py` | expectation, update, fit, copies, split | seconds |
| `psro.py` | loop, trace, 200 runs | seconds |
| `league.py` | one-scout moves, four arms | under 1 min |
| `learn_from_days.py` | two switches: fresh start, opponent | about 25 s an arm for 100 runs |
| `pbt.py` | toy, four bowls, replays | under 1 min |
| `test_self_play.py` | antisymmetry; hand rounds; one-scout moves always draw; rows of the circling part add to 0; copies leave win(i, j) unchanged; equal days per arm | seconds |

**Final plan for `learn_from_days.py`, fixed now, before fresh seeds.**
1. *Arms.* Fresh start or carried weights x present self, later half, all old selves. 100 generations x 40 updates x 64 days in every arm.
2. *Tuning.* Steps 0.3, 1, 3, 10, 30 for all six arms, seeds 200 to 219, chosen by the mean gap of the average self. 30 is added for **every** arm because one arm chose 10. If 30 wins anywhere, 100 is added once for every arm. We chose the grid, and say so.
3. *Final.* 100 fresh runs an arm, seeds 1000 to 1099. Main measure: gap of the average self at the end. Success 0.15 or less. Also: gap of the last self; share of generations that beat the one before.
4. *Floors and ceiling.* The even draw 0.286; the untrained start; exact fictitious play after 100 rounds, median 0.08.
5. *Report.* Interquartile mean with a 95% bootstrap interval over **runs**; k of 100; each cause averaged over the other, with the interval of the difference. The gap is computed exactly, so there is no error from playing games; were it played, days of one pair would not be independent runs.
6. *Wording.* All old selves ahead of the present self, fresh start, interval above 0: "in this game, with this budget, answering everyone gave a smaller gap". Interval holds 0: "not settled by 100 runs". Present self ahead or level: "playing only the present self did as well here, **once we deployed the average**; its last self did not". Carried weights behind: "an old pool did not repair a learner that carried its weights"; no cause is claimed. In every case: the first plan and its surprise are told in two sentences.
7. *Limits.* 21 plans, one decision, no network. Nothing here says how large systems behave.

**`pbt.py`:** fresh seeds, all four bowls printed, the bowl shown in the text named in advance (curvatures 1 and 0.1, noise 1). Added at build: the winner of random search also run again, so that both winners meet the same test.

Expected time at build: tuning about 1.5 minutes, final about 3, the rest under 3. No browser job was needed for this design.

## 9. Practice (answers recorded here only)

| # | Task | Skill | Answer |
|---|---|---|---|
| 1 | A chess club has three openings; average results: first over second 0.6, second over third 0.4, third over first 0.8. Carry out six rounds of fictitious play from the first, then find the balancing mix and check it | fictitious play | trace after the table in section 11; 2/9, 4/9, 3/9; each opening then averages 0 |
| 2 | Same table: the third opening has the best row average. A member says "always play it" | average against gap | averages -0.067, -0.067, 0.133; its gap is 0.4, against 0.133 for an even draw |
| 3 | Three tennis players: A scores 0.75 against B, B 0.75 against C, A 0.6 against C. What would one number per player predict for A against C, and what does the fit give? | Elo and its limits | leads of 190.8 twice give 0.9; the fit gives 85.9, 0, -85.9 and 0.729; no single number holds 0.6 |
| 4 | Four sumo robots, table of average results given; begin PSRO with the fourth | PSRO | adds the first, third, second; gaps 0.6, 0.2, 0.8, 0; mix 4/7, 1/7, 2/7, 0. Stopping at 0.2 would have looked safe |
| 5 | A log: "each week's version beats last week's 58 to 42; rating up 1,500". Which three checks, and what would each show? | diagnosis | results against saved versions from every month; a fresh opponent trained only against it; the rating's pool, with copies removed |
| 6 | A report compares 16 learners of population-based training with one tuned run, then ships the found schedule | fair cost | 16 times the steps; best of 16 against one; replay on fresh seeds; random search at equal cost |
| 7 | **Main task.** Six scouts, 28 plans: table, fictitious play, PSRO, ratings. Success: value 0; gap after 1,000 rounds between 0.02 and 0.04; one plan with the best average that still loses; your tests pass | all | 2-2-2 has the best average (0.321), loses to 3 plans and never has more than 1/7 in an equilibrium; thirds on 4-0-2, 2-4-0, 0-2-4 balance; gap at 1,000 rounds 0.032 (0.025 to 0.037 in 50 runs); even draw 0.321 |

Table for 4, rows against columns: 0 .4 -.2 .6 / -.4 0 .8 .2 / .2 -.8 0 .4 / -.6 -.2 -.4 0.
Leak watch: section 3 must not use a consistent-or-not test in the words of task 3; section 6 may say that a gap can rise but not that an early low gap tempts one to stop; section 10 must not list the three checks of task 5 in that order.

## 10. Bridges and ending

Opening bridge: Multi-Agent RL measured a policy against its best opponent; here nobody hands you that opponent.
Ending: Landmark RL Systems (self-play with search); Safe RL (a hole that only an attacker finds); Elo Rating Systems and Bradley-Terry (planned) for estimating ratings; Coevolution and POET (planned) for tasks that grow as well.
Real-world fact for section 10: AlphaStar's test in which plain self-play had nearly the best Elo and by far the worst memory (row below).
Links other lessons should gain: Multi-Agent RL section 11; Cross-Validation section 8; GAN Fundamentals section 8.

## 11. Claim ledger (all opened 25 December 2026)

| Claim | Source | Read |
|---|---|---|
| Averages of repeated best answers reach the value in finite opposed games; both sides at once or in turn | Robinson 1951, Annals of Mathematics 54, 296-301 | pages 296-297 only, as images; proof not read |
| Fictitious play proposed by Brown, 1951 | through Robinson and Heinrich | **original not read** |
| Tie-breaking can make it extremely slow; Robinson's bound; Shapley's example | Daskalakis and Pan 2014, arXiv 1412.4840 | in part |
| Nearly best answers are enough; learning form | Heinrich, Lanctot, Silver 2015 | in part |
| Average policy kept in a second memory; anticipatory weight 0.1; Leduc poker gap 0.06 | Heinrich and Silver 2016, arXiv 1603.01121 | in part |
| PSRO and its special cases; double oracle ends for two sides, at worst with everything | Lanctot and others 2017, arXiv 1711.00832v2 | sections 1-4 mostly |
| Elo formula; equal ratings in a circle; the split; copies mislead; a rating from the equilibrium ignores copies; warning about ratings guiding population-based training | Balduzzi and others 2018, arXiv 1806.02643v2 | sections 1-4 |
| Self-play assumes that strength ranks; Blotto; choices of mix | Balduzzi and others 2019, arXiv 1901.08106v2 | sections 1-5 in part |
| Many real games: circles widest at middling strength (a hypothesis with tests) | Czarnecki and others 2020, arXiv 2004.09468 | abstract, introduction, part of 2 |
| League roles: main agents 35% present self, 50% prioritised past, 15% forgotten and past exploiters; exploiters enter at over 70% wins or a time limit; main exploiters restart, league exploiters with chance 25% | Vinyals and others 2019, AlphaStar, authors' unformatted copy | league parts. The time limits lost their exponents in the text and are **not printed** |
| AlphaStar's test: plain self-play Elo 1519 and worst score against its past 46%; mixed with prioritised past 1540 and 71%; prioritised only 1273 and 70%; fictitious 1143 and 69%. League: 1540, 1693 with main exploiters, 1824 with league exploiters too | same, Figure 3 A, C, D, read from the figure. Pool: their own test agents; one map, Protoss against Protoss, at most 10^10 steps | figure and caption |
| OpenAI Five: 80% of games against the present self, 20% past; saved every 10 iterations; chosen by a quality number that falls when the present self wins | OpenAI 2019, arXiv 1912.06680 | in part, with Appendix N. One training run |
| Sampling older opponents beat always the latest; the best window differed by body | Bansal and others 2018, arXiv 1710.03748 | in part |
| Capture the Flag: 30 agents; copying when the estimated win chance is under 70%; settings changed by 20% with chance 5%; ratings fitted with Bot 4 fixed at 1000 | Jaderberg and others 2018, arXiv 1807.01281v1 | in part. **No rating printed**: the pool of the human comparison was not checked |
| Copy and change; bottom 20% copy top 20%; 20 to 40 members enough, 10 or fewer poorer; same number of workers and steps as random search, 93% to 106% of human on DeepMind Lab; found settings held fixed do worse; all final members from one start | Jaderberg and others 2017, arXiv 1711.09846v2 | sections 3 (end), 4.1, 4.3 in part, 4.4, 5 |
| Elo's own book, 1978 | through Balduzzi | **not read** |
| AlphaZero learns from its present self | row 30's sources | to be taken from row 30's ledger at build |

Trace for practice 1 (counts, best answer, gap): 1 0 0, third, 0.8; 1 0 1, third, 0.4; 1 0 2, third, 0.267; 1 0 3, third, 0.2; 1 0 4, second, 0.2; 1 1 4, second, 0.167.

**Pilot record.** The learning runs logged about 2.5 processor minutes; the exact scripts and `pbt.py` were not timed but are short (estimate under 5 minutes in all, of 20 allowed); every job through small.sh. Tuning seeds used: 100-119 and 200-219. Fresh seeds 1000 and up are untouched. The first plan's result was seen before the second plan was written; both plans are dated in `PLAN-before-runs.txt`. The four bowls and the 0.15 success number were chosen by me; the bowls before their results, the number before any run of `cross.py` but after `learn.py`.

## 12. Decisions for the design reviewer

1. **The surprise.** With carried weights, old opponents made things worse, and the present self did well once each generation started afresh and the average was deployed. I propose to teach exactly that: two crossed causes and what is deployed, not "old opponents fix self-play". Agreed?
2. **League result.** In our world the league exploiter does the work and the main exploiter alone fails in half of the runs. I propose to print it beside AlphaStar's figure, with the limits. Agreed?
3. **Entropy bonus** as a third cause for the carried arms (6 more arms, about 3 minutes), or leave "possible cause, not tested"? I recommend leaving it out.
4. **Elo and the planned rating lessons.** I give the formula and one update by hand because section 9 needs them. Agreed that likelihood and intervals stay theirs?
5. **Section 6 (PSRO) as deeper reading**, with section 5 giving the idea in the first pass. Agreed?
6. Boathouse, or jetty?
7. Words *pool, league, exploiter, the average self, settings, copy and change* for rl-terms.md.

Before building: finish reading the evaluation part of Capture the Flag or keep its ratings out; read Robinson's proof or keep "proves" with the credit only; take the AlphaZero sentence from row 30.

## 13. Plan fixed before the tuning and final runs (25 December 2026, written before any run of the final programs)

**Seen beforehand.** My pilots (seeds 100-119, 200-219), and the design reviewer's runs with an even start (20 seeds of their own). So the grid, the start and the arms were chosen after results had been seen. The page says so.

### `learn_from_days.py`
1. *Six arms:* fresh start or carried weights x present self, later half, all old selves. **Every arm begins at the even draw.** "Fresh" goes back to the even draw at the start of each generation. 100 generations x 40 updates x 64 days = 256,000 days an arm.
2. *What differs between a fresh and a carried arm:* only the starting weights of generations 2 to 100, and the step size, which each arm chooses for itself. Said on the page.
3. *Tuning:* steps 0.03, 0.1, 0.3, 1, 3, 10, 30 for all six arms, seeds 200 to 219. Rule: lowest mean gap of the average self at the end. If any arm chooses an end of the grid, one more step beyond that end (0.01 or 100) is run for every arm, and so on until no arm chooses an end.
4. *Final:* 100 fresh runs an arm, seeds 1000 to 1099, a stream of its own for each arm. Main measure: exact gap of the average self after generation 100. Success: 0.15 or less.
5. *Floors:* the even draw, 0.286, which needs no learning and is also the untrained start of every arm. *Reference:* the exact game of section 5.
6. *Summary:* interquartile mean over runs with a 95% bootstrap interval (10,000 draws of runs, each arm by itself); k of 100 at 0.15 or less; both also for the last self. Main effects: fresh minus carried averaged over the three opponents; all minus present, and later half minus present, averaged over the two starts. Intervals say nothing about other games or other grids.
7. *Sentences fixed now.*
   - Fresh against carried, 0 inside: "not settled; the data allow a difference from A to B". Fresh ahead: "in this game, a new start each time gave a smaller gap". Carried ahead: the same sentence turned round. No cause is named.
   - All against present, all ahead: "answering everyone gave a smaller gap, as the exact game says". 0 inside: "not settled here, although the exact game shows a small gain". Present ahead: say it, and that it goes against the exact game.
   - Always beside it: the gap of the last self, and "21 plans, one decision, no network".
   - Only if every carried arm has at least 90 of 100 successes: "Our first runs seemed to show that old opponents make things worse. The learners had begun from a random plan and taken steps that were too large; with an even start and smaller steps the effect was gone." If not, the first runs are described without that conclusion. (The old runs changed start AND grid; the reviewer's small steps from a random start still failed, so neither is named alone.)

### `pbt.py`
1. Four bowls, all printed; the bowl of the text is named in advance: curvatures 1 and 0.1, noise 1. 8 learners x 200 steps, 400 repeats, exact loss of the best learner at the end. Copying every 10 steps: the two worst copy one of the two best.
2. *Arms:* random search, one step size each; random falling schedules; population-based training; copy weights, one fixed step for all, nothing changed; copy weights, own fixed steps; copy weights and settings, nothing changed; one fixed step for all, **no** copying. Then replays: the found schedule once and best of 8; the winner of random search once more.
3. The fixed step is chosen per bowl among 0.003, 0.01, 0.02, 0.03, 0.05, 0.1, 0.2, 0.3 on seed 1, 400 repeats, separately for the arm with copying and the arm without. The finals use seed 1000. The cost of that choice is not in the 1,600 steps: said on the page.
4. *Summary:* median and quartiles of 400 repeats; share of repeats in which one arm ends below another only as "k of 400" of independent pairs. Differences of medians with a 95% bootstrap interval.
5. *Sentences fixed now.* If copying with one fixed step has the lower median and the interval leaves out 0: "in this bowl nearly all of the gain came from choosing good positions, not from the schedule". If 0 is inside: "not settled which of the two is ahead". If population-based training is ahead: say so. The paper's finding stands beside it in each case. The replay: "The median over 400 repeats with one run each".

### `league.py`
Exact rules, random starts: 100 runs from each of 21 plans, 60 climbs in every arm, share with gap 0 after each climb. Main player only: a proof, no runs needed beyond a check. League exploiter: must succeed in the end; only its speed is measured. Both exploiters: described as slower, not worse, if its share is still rising.

### Exact parts
100 random starts and ties for fictitious play; 400 runs of 100 rounds for the three ways of choosing opponents.

**Cap:** 15 processor minutes. Expected: tuning 3 to 4, finals 2 to 3, the rest under 2.

## 14. How the 14 required changes were resolved

1. *Rerun with an even start for all, wide grid.* Done. Seven steps from 0.03 to 30 for all six arms; two carried arms chose 0.03, so 0.01 was run for all six; nobody chose it. The untrained start is the even draw, and the page says that they are the same.
2. *Drop the two causal sentences.* Dropped. **The replacement sentence was not used word for word.** It ends with "the effect was gone". The condition set in section 13 (every carried arm at least 90 of 100) was met, but the condition was too weak: among carried arms old opponents are still behind the present self, 0.140 against 0.079, interval of the difference 0.059 to 0.062. The page says that the *ruin* was gone, and that a smaller difference remains.
3. *A sentence for each outcome.* Section 13. Main effects are printed, but start and opponents interact strongly, so the page gives the simple differences first.
4. *The limit of "average of the present self".* Section 2 of the page: one win counts double, 1/3 for ever against 0.009 after 3,000 rounds. (The review had 0.013; our program breaks ties by the first plan in the list and starts with 3-2-0.)
5. *League.* Section 7: first arm is a proof, league exploiter must succeed, only speed measured, both exploiters "slower, not worse", every arm knows exact results and mix. The curves are drawn.
6. *Answer to the opening.* Section 10, last paragraph, with the review's sentence.
7. *Three arms that copy without changing, all bowls, the paper beside them.* Section 9, table and output.
8. *Schedule.* Best of 8 fresh runs beats random search, and the page says so; the paper's test of final settings is kept apart from a replay.
9. *Core and deeper.* Sections 6 and 8 and one part each of 4 and 9 are marked branches. The toy is a paragraph in a branch.
10. *PSRO.* The page calls the trace that of our solver, names 9 and 10 plans from two other programs, and the program prints the mix at every step. The final program needs 8 plans; the pilot needed 10 with other ties and another solver.
11. *"Within 6 points after nine games".* Tied to order and step.
12. *Sources.* As allowed. AlphaZero: one sentence given and checked by the module editor against Silver and others (Science 2018), with a link to row 30. I did not read that paper.
13. *Even draw as floor.* Named in section 5, 8 (text, drawing, table) and in the table of section 10.
14. *Copying needs one number.* In a branch of section 9, as an outlook, "we have not tested this".

Also: the copy lab has all four ways of copying; the evenings lab has the double win; the exact medians are marks in the drawing of section 8. Not built: a pool as the target in the exploiter lab.

## 15. Results of the final runs

Exact order after 100 rounds, median of 400: all 0.080, present 0.110, half 0.150; even draw 0.286. Last plan always 1. **This is with random ties.** With a fixed rule for ties (medians over 21 starts) present ends at 0.660, half at 0.160, all at 0.070 (first plan) or 0.090 (last plan); only the first place of "all" holds under every rule. PSRO from 5-0-0: 8 plans with our solver, 8, 11, 11 and 10 with four other settings. Corrected after closure review, round 1.

| Arm | step | gap of the average self | 0.15 or less | last self |
|---|---|---|---|---|
| fresh, present | 3 | 0.095 (0.090 to 0.099) | 97 of 100 | 0.978 |
| fresh, half | 1 | 0.153 (0.153 to 0.154) | 0 of 100 | 0.162 |
| fresh, all | 10 | 0.073 (0.069 to 0.078) | 100 of 100 | 0.954 |
| carried, present | 0.1 | 0.079 (0.078 to 0.081) | 100 of 100 | 0.268 |
| carried, half | 0.03 | 0.132 (0.131 to 0.132) | 100 of 100 | 0.149 |
| carried, all | 0.03 | 0.140 (0.140 to 0.141) | 100 of 100 | 0.187 |

Bowl A, median of 400: random search 0.0093, population-based training 0.0011, copying weights with one step 0.0004 (difference 0.00065, 0.00051 to 0.00080). Same order of the last two in all four bowls. Found schedule: one fresh run 0.0237, best of 8 0.0034. Copying weights with own fixed steps against population-based training: not settled in bowls A, B and C (A: +0.00026, 0.00000 to 0.00057), copying ahead in D. These intervals were added to `pbt.py` after the final runs; the runs themselves are unchanged. An earlier text of the page had called copying "a little behind"; that was wrong.

**Limits.** Steps a factor of about three apart. Fresh and carried arms differ in start and in chosen step. Fresh start with the later half barely left the even draw, and the success line at 0.15 happens to run just below all its runs.
