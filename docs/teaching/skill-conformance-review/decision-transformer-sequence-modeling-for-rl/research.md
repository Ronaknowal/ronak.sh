# Decision Transformer & sequence modeling for RL: design (stage 1)

Status: **DESIGN READY, 25 December 2026.** Nothing built. Topic id `decision-transformer-sequence-modeling-for-rl`, row 25, level advanced. Files `decision-transformer`, port 7525, build folder dist-dt, CSS prefix `dtr-`. The catalogue holds a title only and there is no topic note, so scope comes from rl-brief.md, the launch notes and the research here. Author record, not an independent review.

Pilot code: `<scratchpad>/dt/pilots/` (`street.py` world and exact tables, `exact.py`, `hand.py`, `nets.py`). Older versions of the world: `pilots/first/`, `pilots/second/`. Papers: `<scratchpad>/dt/papers/`. Python 3.12, NumPy 2.4.4, torch 2.6.0, one thread. Nothing was installed.

## 1. Learner, question, scope

**Reader.** Knows returns (3), behaviour policy (5), ended and cut (7), memory (9), learning from a fixed notebook and cloning (23), and how a causal transformer predicts the next token. New to using a return as an *input*.

**Opening (plain visible paragraph, before section 1).** A busker plays music in the street. A notebook has one page for each past evening: where they stood in each half-hour, what they did, and the coins they got. Tonight they need 21 coins. A friend says: "Easy. Find the evenings that made 21 and do what was done then." Is that a way to get 21 coins? And if it is, why not ask for 60?

Answered near the end in one plain sentence: *Asking works when the pages with that return got it by what was done, and somebody did the whole of it; it fails when they got it by luck, when only halves of it were ever played, or when no page has it.*

**Main idea.** Control becomes prediction: given the number asked for and what has happened, predict the logged action. The number selects pages. It does not make coins. So the method can do as well as the best kind of evening in the notebook, and it cannot tell a good evening from a lucky one.

**Outcomes.** The reader can
1. compute a return-conditioned policy from counts, two ways;
2. show with one true value why asking for a lucky return picks a poor action;
3. say why the return alone does not join two good halves, and what does;
4. say what a table and what a network do with a number nobody reached;
5. move the asked number forward, with and without a discount;
6. lay out the tokens, the causal mask, the time embedding and the loss, and trace the acting loop;
7. build the return-to-go of a log with ended and cut pages without the trap;
8. name the simple controls a Decision Transformer must be compared with, and read an asked-against-received plot;
9. judge when a sequence is needed at all.

**Title** kept. **Prerequisites** (exact catalogue titles): Offline RL & Conservative Q-Learning (CQL); Causal Language Modeling (Next-Token Prediction); Self-Attention & Multi-Head Attention. Recalled and linked: Transformer Block Architecture; Language-Model Batches, Attention Masks & Loss Alignment; Positional Encodings: Sinusoidal, Learned, RoPE and ALiBi; the lessons of rows 3, 7, 9 and 11.
**First-pass route:** sections 1 to 6, 8, 10. Deeper, marked in the first line: 7, 9.

### Overlap decisions

| Neighbour | Decision |
|---|---|
| Offline RL (23) | Owns the setting, the clone, best-trips clone, *never tried*, choosing without trials, D4RL versions. Linked. Its words *notebook*, *data set*, *clone* are used unchanged |
| IQL (24), designed at the same time | Owns joining parts of trips by value backups, expectiles, offline to online. We show that our own notebook *contains* a joined evening worth 21, that asking does not find it, and link. We do not teach the backup |
| Imitation (26) | Owns cloning in full and compounding error. One sentence: the asked number does not remove that drift |
| Planning with a model (22) | Owns learned models and planning. Trajectory Transformer gets a short paragraph: it also predicts states and rewards and searches |
| POMDPs (9) | Owns memory, padding, reset at the start of an episode. We use one hidden fact, the poster, as positive control |
| Return distributions (11) | One sentence: P(return given state, action) is the return distribution of the people who wrote the notebook |
| Contracts (7) | Reporting and cut rules copied |
| Goal-conditioned policies, HER (27) | One sentence: the number may be replaced by a goal. Link |
| Transformer lessons | Attention, block, mask and position are linked. We teach only what differs: three tokens per step and one time embedding for the three |

## 2. World: the busker's evening (new, invented; the page says so)

Eight half-hours, 0 to 7. Three places in a row: Station, Bridge, Opera. Actions: play, rest, back, on (one place). Start at the Station.
- Station: playing pays 3 in half-hours 0, 1, 2 (commuters), then 0.
- Bridge: playing pays 3 in half-hours 4 to 7 (strollers), before that 0.
- Opera door, **lucky** street: playing pays 30 with chance 1/30, else 0. **Steady twin:** exactly 1. The mean is the same, so only luck differs.
- Resting and walking pay 0. gamma = 1. Closing time belongs to the task and the half-hour is part of the state, so every evening **ended**: the value after the last half-hour is 0.

**Best plan (exact, both streets): 21.** Station 0 to 2 (9 coins), walk in 3, Bridge 4 to 7 (12 coins). From the Opera at the start the best is 15 and from the Bridge 18, so the Opera is never worth the walk.

**Writers.** A *writer* is a behaviour policy that filled pages. Each rests by mistake one time in ten, and makes no other slip.

| Writer | Habit | Mean coins | Share in *whole* | Share in *halves* |
|---|---|---:|---:|---:|
| early | plays at the Station all evening | 8.1 | 0.2 | 0.3 |
| late | rests, walks in 3, plays at the Bridge | 10.5 | 0.5 | 0.5 |
| both | the best plan | 18.6 | 0.1 | 0 |
| opera | walks straight to the Opera and stays | 5.2 | 0.2 | 0.2 |

The two notebooks differ in one thing: in *halves* the writer *both* is replaced by more *early*. Two streets and two notebooks give four cases, so luck and joining are varied **separately**.

**Fifth case, the poster (positive control for a sequence).** Steady street. A poster, readable only in half-hour 0, says whether the late crowd will stand at the Bridge or back at the Station. Each night has a best plan of 21. Writers: reader 0.6, early 0.2, late 0.2.

**Disclosed on the page:** the first street paid 10 coins with chance 0.1. The exact rule also went to the Opera there, but a network trained on 300 pages did not in *whole*: 30 coins were expected on fewer than one page in 300, and both networks answered as for 21 (one notebook). In *halves* they did go to the Opera (one notebook). We changed the prize so that lucky pages form a group (about 10 of 300). The effect of luck on a *network* thus depends on how many lucky pages there are, and the page says so.

## 3. The points to settle (exact)

### 3.1 The policy as a conditional probability
At the Bridge, two half-hours left, 64 pages:

| First action | Coins from here on: pages | Total |
|---|---|---:|
| play | 6: 18 pages; 3: 12 pages | 30 |
| rest | 3: 4 pages | 4 |
| on to the Opera (one play left) | 30: 1 page; 0: 29 pages | 30 |

*Straight count.* Ask 3: 16 pages have 3; 12 played. So play 3/4, rest 1/4.
*Through Bayes.* P(a given s, ask) = beta(a|s) P(ask given s, a) / P(ask given s). For play: (30/64)(12/30)/(16/64) = 3/4. The same.

Two readings: the writers' habit beta stays in the answer, and P(ask given s, a) is the return distribution **of the writers**, with whatever they did afterwards, not of a good policy.

### 3.2 Luck against skill
| Ask | Answer | Truly received on average |
|---:|---|---:|
| 6 | play, certain | 6 |
| 30 | walk to the Opera, certain (1 of 1 pages) | **1** |

The rule answers "what was done on pages with 30?", not "what brings 30?". The page got 30 with chance 1/30.

Whole evening, exact rule, endless notebook, commonest action:

| Asked | 3 | 6 | 9 | 12 | 15 | 18 | 21 | 30 | 60 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| steady, whole | 3 | 6 | 9 | 12 | 15 | 18 | **21** | 21* | 21* |
| lucky, whole | 3 | 6 | 9 | 12 | 15 | 18 | **21** | **6** | **6** |
| steady, halves | 3 | 6 | 9 | 12 | 12* | 12* | 12* | 12* | 12* |
| lucky, halves | 3 | 6 | 9 | 12 | 12* | 12* | 12* | 6 | 6 |

\* nothing logged; our table then takes the nearest number that was logged. That is a rule *we* added. Clone: 12 in all four. Sampling actions instead of taking the commonest changes no row by more than 1 coin between 3 and 60.

**A repair, exact:** give every page the *mean* of its kind of evening instead of its own coins (8.1, 10.5, 18.6, 5.2). The highest number is then 18.6, and it selects *both*. This is the idea of ESPER, which must find the kinds by itself; our table is told who wrote each page, and says so.

### 3.3 Two good halves
In *halves*, every step of the best plan is logged, in different pages. Best plan inside the logged pairs: **21**. Highest return on any page of the steady street: **12**. Ask 21: received 12 by the nearest-number rule.
- The return alone cannot be expected to do it: no page with 21 exists, so nothing was selected.
- **One surprise, exact:** a table that sees only place, half-hour and number gets 21 if a person asks 9 at first and asks 12 *again* in half-hour 3. But the person has then done the planning. A model that also sees the history does not even do that: it has recognised an *early* evening, early writers never walk on, and it receives 9. More history can hurt joining; Brandfonbrener and others report the same direction.
- One step of improvement over the notebook's average values is not enough either: 12 in *halves* and 15 in *whole*. Repeated backups inside the data are: link to row 24.

### 3.4 A number nobody reached
Table: 0 pages of 0, no answer. A network always answers. Pilot, steady *halves*, asked 21: received between 0 and 9, although 12 was there to be had. So "ask for more than the best" is an untested question, not ambition. The paper saw some games go beyond the best logged return; both facts are given.

### 3.5 The asked number as coins come in
ask_{t+1} = ask_t - R_{t+1} without discount; ask_{t+1} = (ask_t - R_{t+1})/gamma with one.
- Best evening: 21, 18, 15, 12, 12, 9, 6, 3, and 0 left.
- Discount 0.9, ask 5, no coins: 5, 5.56, 6.17, 6.86. The number grows while waiting, because later coins count less. Without a discount it stays 5.
- After luck at the Opera: ask 30, a hit: 0 left, and the rule now looks up "0 coins from here". After no luck it asks 30 to the end.
- Ask 6 and get 30: -24. No page has it.
- The number is a small memory: it tells the model what has been paid. Section 8 uses this.

The released code uses gamma = 1 for return-to-go; so do we.

### 3.6 Torn pages: ended and cut
A page torn off at half-hour 5 shows 9 coins. Its return-to-go is **not** 9; it is unknown, at least 9 here. Three treatments:
1. *Trap:* sum what is on the page. With coins, good evenings are filed under small numbers. With costs it is worse: a round cut after 20 minutes shows -20, finished rounds show -25, so asking for the best selects the unfinished ones.
2. *Leave the page out* of return-conditioned training. It may still serve a clone. This throws away long evenings more often than short ones, so say how many.
3. *Add an estimated value of the last state.* Then the method rests on a value estimate again.

If the clock belongs to the task, as here, the sum is right and the half-hour must be in the input. The released code sums the logged rewards of each stored path, and the line itself makes no difference between ended and cut. We report that as a fact about the line, not as a claim about its results.

## 4. The model

**Tokens.** For each half-hour, in this order: number asked, state, action. ask_0, s_0, a_0, ask_1, s_1, a_1, ... The action is read **at the state token**, which sees the number and the state and does not see its own action. A model that reads at the action token would copy.
**Embedding.** One linear map for the number, one table each for place and action. One learned **time embedding per half-hour is added to all three tokens** of that half-hour. That differs from one position per token.
**Mask.** Causal, 3T by 3T. Padding is masked as in the published lesson.
**Loss.** Cross-entropy of the logged action at every state token (mean squared error for amounts in the paper). Predicting states or numbers did not help in the paper.
**`context`** = number of half-hours the model sees (the paper's K; our K is the number of actions). Here 8, the whole evening.

**Trace, asked 21, steady *whole* (the exact rule; the final page prints the trained network's own probabilities beside it):**

| Half-hour | What stands before the action | Action | Coins | Next number |
|---:|---|---|---:|---:|
| 0 | 21, Station | play | 3 | 18 |
| 1 | 21, Station, play, 18, Station | play | 3 | 15 |
| 2 | ... 15, Station | play | 3 | 12 |
| 3 | ... 12, Station | on | 0 | 12 |
| 4 | ... 12, Bridge | play | 3 | 9 |
| 5 to 7 | ... 9; 6; 3, Bridge | play | 3 each | 0 |

At half-hour 3 the sequence has 11 tokens before the choice: 3 full steps and two more. The loop feeds the model **its own** actions and the **real** coins; in training it sees the writers' actions and the true return-to-go.

## 5. Concept ladder

C = first-pass route, D = deeper and visible.

| # | Section | Needs | Adds | Question that leads on |
|---|---|---|---|---|
| Opening | | | the notebook and the 21 coins | |
| 1 C | **A page, and the coins still to come** | returns | world, writers, return-to-go, the asked number moving | How do we use the number to choose? |
| 2 C | **Look up the pages with that number** | 1 | counts; Bayes; clone as the case without a number | Does a high number bring many coins? |
| 3 C | **Lucky pages and good pages** | 2 | asked 30, received 1; steady twin; averages instead of luck | What if nobody had the whole evening? |
| 4 C | **Two good halves, and numbers nobody reached** | 2 | joining; empty row; asking again | Where can a table not go, and what does a network do there? |
| 5 C | **The evening as a sequence** | 2, causal attention | tokens, time embedding, mask, loss | How does it act? |
| 6 C | **Acting: ask, act, subtract** | 5 | loop, trace, code; discount | Which logs may be used? |
| 7 D | **Torn pages** | 1, cut and ended | the trap, three treatments | Does the sequence help? |
| 8 C | **Five learners, five notebooks** | all | asked against received; poster; every run | What do larger studies find? |
| 9 D | **When does asking work?** | 3, 4 | conditions with their limits; ESPER; planning with sequences; diffusion planners and going online in brief | |
| 10 C | **Published results and a plan of work** | all | one-table comparisons; checklist; library route; opening answered; links to 24, 26, 27 | |
| 11 | Practice, further learning, references, recap | | | |

**Misconceptions met:** the number is a goal the model tries to reach (2); higher asked means higher received (3, 4); a transformer is what makes this work (8); a long context always helps (4, 8); the model joins the best parts of trips (4); return-to-go of a cut trip is the sum on the page (7); no value function means no estimate anywhere (7); the action token predicts the action (5).

## 6. Drawings

No green. Asked = amber, received = blue, unlogged = dashed; every mark labelled; labels at least 12 px at 390 px; wide drawings stack.
1. **One page of the notebook** (anatomy): eight half-hours, place, action, coins, and the coins still to come falling 21 to 0 (1; reused in 5).
2. 64 pages as small cards in three piles by first action; asking lifts out the pages with that number (2; reused in 3).
3. Lucky page against its 29 empty sisters, with the true mean 1 (3).
4. Two half evenings and the joined one, dashed, that no page holds (4).
5. Token row: three tokens in one half-hour frame, one time embedding across them, arrow from the state token to the action (5).
6. Causal mask, 6 by 6 for two half-hours, own action crossed out (5).
7. Acting loop: ask, act, real coins, subtract (6).
8. Torn page with "?" where a sum would stand (7).
9. Asked against received, every run, five panels, with the diagonal, the highest logged number, clone and best (8).

## 7. Labs (four; computed in the page, no prediction step)

| Lab | Question | Controls | Contrast and null |
|---|---|---|---|
| A, section 2 | Which pages does a number select? | number; counts of three piles | ask 3 mixed, ask 6 certain; equal returns in all piles: the number changes nothing (null) |
| B, sections 3 and 4 (main) | What do you receive for what you ask? | street; notebook; number; what the rule sees (state or history) | lucky and steady at 21 the same (null), at 30: 6 against 21; *halves* stops at 12 |
| C, section 6 | What does the model see now? | step; number asked; discount | exact trace with tokens; discount 1: no coins, no change (null) |
| D, section 8 | Did the sequence matter? | notebook; arm; run | saved final runs; poster against the other four |

Lab JavaScript is compared with Python on every control value.

## 8. Programmes (folder `public/learn-code/decision-transformer/`, runs alone)

| File | Does | Time |
|---|---|---|
| `street.py` | world after the module's contract (`reset(seed)`, `step(a)`, terminated, truncated); writers; `make_notebook`; exact best plan | under 1 s |
| `ask_table.py` | 3.1 to 3.5 | seconds |
| `torn_pages.py` | 3.6: the trap and the three treatments | seconds |
| `decision_transformer.py` | readable single run: tokens, mask, loss, acting loop, trace | about 10 s |
| `compare.py` | all arms, notebooks and runs; results saved per run; takes seeds | section 12 |
| `test_decision_transformer.py` | tests | under 1 min |

**Tests, each tied to a fault:** changing action t or anything later leaves the output at state token t unchanged (leak); return-to-go includes the coin of the present action (off by one); asked number after acting equals return-to-go on a logged page replayed; arms without the number give the same output for two numbers; table by counts equals table by Bayes; exact values against 200,000 simulated evenings; a cut page is refused by the return-to-go function; no learner reads writer or street; exact best 21.

**Library route.** Hugging Face transformers 5.5.4 is installed here and holds `DecisionTransformerModel` (source read): inputs `states`, `actions`, `rewards`, `returns_to_go`, `timesteps`, `attention_mask`; time embedding added to the three tokens; `action_preds` read at the state token. States and actions go in through linear layers, so our places and actions must be one-hot, and `action_tanh` must be off for choices. Shown with an argument map. Stage 2 may run it with random weights as a shape check; otherwise it is labelled "not run here". Nothing is downloaded.

## 9. Practice (new situations; answers in the disclosures only, checked by code in stage 2)

1. **Fruit stall.** At noon the price was lowered (40 coins: 6 days; 20: 14 days) or kept (40: 9 days; 20: 3 days). Compute the policy for 40 and for 20 and the clone. (40: lowered 0.4, kept 0.6; 20: 14/17, 3/17; clone: lowered.) When would "ask 40" be bad advice?
2. **Taxi rank.** The airport queue brings 80 with a small chance p, else 0; town brings 10 always. What does asking 80 choose, what does it bring at p = 0.05, and from which p is it right? (Airport; 4; above 1/8.)
3. **Move the number.** Asked 8, discount 0.5, coins 2, 0, 4. (12, 24, 40; without discount 6, 6, 2.)
4. **Chimney inspections.** Every minute costs 1; the recorder stops after 20 minutes. Which pages does "ask -20" select, and what do you do with them?
5. **Repair three programs:** action read at the action token; return-to-go starting one step late; number not reduced after acting. One failing test each.
6. **Choose the method** for four logs: a fixed machine with some complete good runs; a card game against a random dealer; many half-good routes; a task where the first screen matters at the end. Name the first baseline for each.
7. **Judge three claims:** "it reached the number, so it understood the goal"; "ours beats cloning by 20" (no best-trips clone); "a longer context can only help".
8. **Build:** add a fifth writer, say before running which number should become useful, then test on ten notebooks.

Leak check: 1 has two actions that both occur at both numbers. 2 asks for a threshold, which the body does not. 4 uses costs: the body then states the cost case **only in words without the chimney's numbers**; the -20 and -25 example of 3.6 stays in this design.

## 10. Terms and symbols for rl-terms.md

| Symbol or term | Meaning |
|---|---|
| ask_t; `ask` | the number asked for at step t: coins still wanted. Papers: target return, R-hat |
| *return-to-go* | the papers' word for G_t with gamma = 1, taken from a finished page |
| *asked* / *received* | number given at the start / true mean return of the policy it produces. Not *promise*: nobody estimated it |
| *writer* | a behaviour policy that filled pages (row 23's *driver* in our story) |
| *page*; *torn page* | one episode in the notebook; one that was cut from outside |
| `context` | steps the model sees (paper K; our K is the number of actions) |
| *number network* | network with state and asked number, no sequence (RvS-R) |
| *sequence clone* | the same transformer with the number set to 0 everywhere |
| *whole* / *halves*; *lucky* / *steady* | our notebooks; our streets |

A trajectory is written in words, never tau. World taken: the busker's evening with its steady twin and the poster. For practice: fruit stall, taxi rank, chimney inspections.

## 11. What the network pilots show and do not show

300 pages per notebook, d = 32, one layer, two heads; MLP 64-64; AdamW; the last network; the score is exact over all luck. **One setting mostly, one to three notebooks per case, tuning seeds 100 to 104. Too few for any claim.** Asked = highest logged number.

| Received (one entry per notebook) | clone | best 10% clone | number network | sequence clone | transformer |
|---|---|---|---|---|---|
| steady, whole | 12 | 21 | 21, 21 | 12, 12 | 21, 21 |
| lucky, whole | not run | 6 | 6, 5.9 | 12 | 6, 6 |
| steady, halves | 12 | 12 | 12, 12 | 12, 12 | 12, 12 |
| lucky, halves | 12 | 12 | 6, 6 | not run | 6, 6 |
| poster | 15 | 15 | 15, 15, 15 | 21, 21 | 21, 21, 21 |

Step 3e-3, 300 or 600 updates. Runs of the older prize are left out. At step 1e-3 (one notebook each): steady *halves* 12 and 12; lucky *whole* transformer 6, **number network 21**. That network was hardly trained (loss 0.45 against 0.26) and so did not follow the few lucky pages. **Trap for our own tuning:** picking settings by true score on the lucky street would pick such a network and hide the effect. Section 12 avoids it.

They show: the code learns in seconds; the number changes behaviour (12 to 21 in steady *whole*); luck reverses it; no arm passes 12 in *halves*; the number network and the transformer look alike except at the poster; the best-trips clone needs no number and gets 21 in steady *whole*. At the poster the **sequence clone also gets 21**: there the *sequence* did the work, not the number.
In lucky *whole* the best-trips clone gave 6, 6 and 18 for shares 0.05, 0.1 and 0.2 (one notebook): choosing by return selects luck there too.
They do **not** show: which arm is better in general, any interval, how results change with more pages, or that the transformer is needed in the four cases without a poster.

**A limit found by hand (WRONG, corrected in section 15, change 1: 17 and 19.5):** a rule that sees only place and half-hour gets at most 15 at the poster. The number network can do better in principle, 18: it can try one crowd, and the unreduced number tells it that nobody paid. So "it cannot remember" would be false. Stage 2 checks the 18 by program.

## 12. First final run plan (**superseded by section 16**, kept as a record)

**Fixed:** world and five notebook types above, 300 pages, networks as in the pilot, last network, never the best checkpoint. A new notebook for every seed, shared by all arms of that seed, so differences are paired.

**Arms, four settings each:** clone, number network, sequence clone, Decision Transformer: step {1e-3, 3e-3} times {300, 900} updates. Best-trips clone: share {0.05, 0.1, 0.2, 0.4} at step 3e-3 and 300 updates.
**Tuning:** seeds 200 to 202, each arm separately on steady *whole*, steady *halves* and the poster; highest mean exact score, ties to the first in written order. **The lucky street uses the settings of its steady twin, unchanged**, for every arm. So only the street differs between twins, and tuning cannot pick a badly trained network that misses the lucky pages by accident. This uses true scores, which a real user does not have; the page says so before the results.
**Fresh runs:** seeds 1000 to 1009, 5 types, 5 arms: 250 networks. If the clock allows, 1010 to 1019 as well, decided **before** the first ten are read. IQM with 95% bootstrap interval over runs, interval of the paired difference, every run shown, floor and ceiling, number of failed runs.

**Number asked for the main score:** the highest logged return, a rule that needs no trial. The full asked-against-received curve (0 to 60) is shown beside it. The best number on that curve was found with true scores and is labelled so.

**Success number: 3 coins** (one paid half-hour). An arm *works* on a notebook if its paired difference to the clone is at least 3 and the interval lies above 0. A run *fails* if it is at least 3 coins below its clone.

**Main comparisons, named now:** (a) transformer against clone in each case; (b) transformer against number network; (c) transformer against sequence clone; (d) transformer against best-trips clone.

| Outcome | Sentence allowed |
|---|---|
| works | "With this notebook, asking for the highest logged number brought X coins more than cloning (interval)." |
| works, best-trips clone too | "Keeping only the best pages did as well, without a number and without a transformer." |
| (b) same score in every run | "The two had the same score in every run." Never "a sequence is useless" |
| interval holds 0 | "Not settled with 10 notebooks." Never "equal" |
| below the clone on the lucky street | "Asking for the highest number cost X coins." If it does not happen: say so, and show how many lucky pages there were |
| above 12 in *halves* | check the data first; if true, report it and correct section 4's expectation |
| (c) no difference at the poster | "Memory made the difference here, not the number." |

**Time.** A transformer run of 300 updates took 7 to 9 s and of 600 updates 13 to 18 s on the busy machine, an MLP 2 to 16 s. Tuning (180 networks) about 30 minutes, fresh runs (250) about 35 minutes: **about 65 processor minutes** in jobs of about a minute. The pilots used about 10. See open point 2.

## 13. Claim ledger (read 25 December 2026)

| Claim | Source and part read | Limits |
|---|---|---|
| Tokens, one time embedding for three tokens, last K steps, action from the state token, losses, subtracting rewards, no discount; predicting states or returns did not help; stochastic settings left for later | Chen, Lu and others, *Decision Transformer*, arXiv 2106.01345v2: main text, appendix A and B | the pseudocode picks the action token's hidden state, the released code the state token: the page follows the text and the code |
| Asked and received strongly correlated; some games beyond the best logged return | same, 5.2, figure 4 | |
| Own table 3, eight sets (medium and replay; six from D4RL, two of their own Reacher): DT 56.1, best 10% clone 56.7, 25% 52.7, 40% 49.4, clone 39.5, CQL 43.5 | same, page 8, read in raw order | authors: the best share can only be found with trials |
| Own table 4, 1% Atari, 3 seeds: DT Breakout 267.5 +- 97.5, clone 138.9 +- 61.7, best 10% 28.5 +- 8.2 | same | so best-trips cloning is weak with few data |
| Return-to-go = undiscounted sum of the logged rewards; asks for Hopper 3600 and 1800; divides by 1000 | `kzl/decision-transformer`, commit e2d82e68, experiment and evaluation files | |
| Discretised states, actions, rewards; beam search on reward plus reward-to-go; a Q-function added for sparse mazes; one-step variant similar on fully observed tasks | Janner, Li, Levine, *Trajectory Transformer*, 2106.02039v4: sections 1 to 4.2 | rest and appendix not read |
| Two-layer MLP with the number: Gym average 54.7, DT 57.0, filtered clone 56.2, CQL 63.0; with a *goal* instead: AntMaze 53.5 against 25.6 with the number and 19.8 for DT | Emmons and others, *RvS*, 2112.10751v2, main text and table 1 (raw order) | appendix not read; numbers partly from other papers, as they say |
| Gambling example; a goal is reliably reached only if conditioning on it does not change the transition chances; ESPER averages over groups of trajectories. Own table: gambling DT -0.02, ESPER 1.0, CQL 1.0 | Paster, McIlraith, Ba, *You Can't Count on Luck*, 2205.15967v2: abstract, sections 1 to 3 in part, results table | rest not read; 3 seeds |
| The policy as beta times P(ask) over P(ask); near-optimal under three conditions together: the number is common enough from the start, the world is nearly deterministic, the number is consistent along the way; no joining in general even with endless data; history can hurt | Brandfonbrener and others, 2206.01079v3: sections 1 to 7, appendix B, start of C | proofs not checked. The page states the bound in words, with its conditions |
| Sparse or low-quality data: DT ahead of CQL and clone; much randomness with poor data: CQL ahead (noise added to actions at test time) | Bhargava and others, 2305.14550v3 (ICLR 2024): abstract, sections 1 to 3, 4.6 | rest skimmed |
| On rewards moved to the last step, filtered clone 78.22 and DT 75.39 on average over nine sets, 5 seeds | Omori, Dong, Ross, 2507.10174v1 (workshop, 2025): main text, table 1 | "sparsified" rewards only. DT leads on the medium sets' average (63.11 to 60.76); spreads overlap |
| One code base, D4RL v2, nine Gym tasks, 4 seeds, last policy: clone 50.40, best tenth 69.29, DT 73.84, CQL 78.28, IQL 81.63 | CORL, 2210.07105, table 1; DT average recomputed from its rows, agrees | DT kept its original settings (their footnote) |
| Going online: random policy with an entropy bound, stored whole trajectories, return written again from what was received | Zheng, Zhang, Grover, *Online DT*, 2202.05607: abstract to 5 in part | one or two sentences |
| Diffusion planners: a whole trajectory cleaned step by step, guided by a return; Decision Diffuser conditions on returns, constraints or skills and *hypothesises* that its sampling joins trips | Janner and others, *Diffuser*, 2205.09991v2; Ajay and others, 2211.15657v4: abstracts and introductions only | one short paragraph, marked as read in part |

**Tables on the page:** CORL's row alone as main table. DT's own table 3 and Omori's averages stand in one sentence each. Never joined. No statement about large language models: no source read here supports one.
**Found by search, not read, further reading only if read in stage 2:** Q-learning DT (2209.03993), Elastic DT (2307.02484), Critic-Guided DT (2312.13716), reward-conditioned policies (1912.13465), upside-down RL (1912.02877).

## 14. Open points for the design reviewer

1. **The changed prize** (section 2). The first street did not fool the networks. Recommended: keep the new prize, tell the story of the first one on the page.
2. **About 65 processor minutes** for the final runs. Recommended. If short: tune on two seeds and drop steady *halves*, never the fresh runs of the others.
3. **In four of five cases the transformer is not needed**, and at the poster the sequence clone does as well as the full model. Recommended: say so plainly; it is what the lesson finds, not a defect.
4. **Joining:** may section 4 state "best plan inside the logged pairs: 21" and link to row 24 without showing the backup? Recommended yes.
5. Words *asked / received*, *writer*, *page*, *number network*, *sequence clone*, `context`, ask_t.
6. The three prerequisites; the coordinator edits the catalogue.
7. **Tuning on the steady twin only** (sections 11 and 12). Recommended.
8. The poster is a second small world inside the first. It is the only positive control for the sequence, so it should stay.

## 15. Stage 2: how the 15 required changes and the five changes of terms were resolved

| Change | Resolution |
|---|---|
| 1 poster's best values | Worked out again by an own search over both nights side by side (`best_at_poster` in `ask_table.py`, tested): 17 with place and half-hour, 19.5 with the number as well. 15 is given only as what the logged pages lead to. "Cannot remember" is not used |
| 2 two-by-two poster | Notebook `poster`: followers 0.2, early 0.4, late 0.4. Four networks, plus the best-trips sequence clone. One exact line for followers 0.6 (`poster-many`). Exact values recomputed with everything seen so far: 15 / 15 / 15 / 21, as in the review. A rule that keeps *only what the poster said* and not its own actions would reach 21 without a number (the late writers then vote for the walk); found while checking, printed by `ask_table.py` and said on the page, since a sequence network may behave like either |
| 3 lucky pages | Notebook `few-lucky`: Opera writers 0.02, early 0.38, 20 notebooks. Count of lucky pages saved and printed per run. The first street is told in two sentences beside it |
| 4 settings | Prediction loss on 300 fresh pages, seeds 200 to 202; best-trips share 0.1; other shares for information. The best-trips arms are judged on the best tenth of the fresh pages, since those are the actions they copy |
| 5 run plan | Section 16 |
| 6 *halves* | Not in the success test. Curve and "k of 10 below 12" |
| 7 number asked | Highest on at least five pages; `few-lucky` always 30; the highest logged number beside it |
| 8 intervals | Exact interval for counts; bootstrap only where runs differ; mean beside IQM; every run saved and drawn |
| 9 joining | "Not in general, even with endless data", with the counter-case of Brandfonbrener's appendix B; IQL linked in one clause; no backup shown |
| 10 clone and writers | One sentence: writers' mean 9.8, clone 12 |
| 11 RvS | Page 7 of the PDF drawn as a picture and read by eye on 25 December 2026: 54.7, 57.0, 56.2, 63.0; AntMaze 53.5, 25.6, 19.8. The Gym average includes the random sets: said on the page |
| 12 CORL | arXiv version 4 (26 October 2023) opened and page 5 drawn and read by eye: nine rows by data set on the page. DT ahead of the best-tenth clone in 6 of 9 rows |
| 13 DT tables | Page 8 drawn and read by eye: table 3 as in the ledger; all four games of table 4 printed. Seaquest named |
| 14 read before use | ESPER: groups learned by a separate network, ours are told. At most two sentences for Trajectory Transformer, Online DT, diffusion planners. Bhargava's noise at test time. No formula for the bound. Omori with "sparsified" and "workshop". The five papers found by search are left out |
| 15 practice | Exercise 2 varies the town's income too; exercise 6's fourth log lacks the needed fact |

**Terms (Round 21).** (1) The writer who follows the poster is the *follower*. (2) "Seeing the past steps made the difference here, not the number"; *memory* and h_t stay with row 9. (3) "The number carries a little of the past." (4) In lab B, *history* means hist_t, everything seen so far. (5) Said once: a page is what the offline lessons call a trip; the clones here are networks, there they are tables. Also: the sum so far on a torn page is not G_t.

## 16. Corrected run plan (written 25 December 2026, before any run of the final programs)

Program `compare.py`. 300 pages per notebook, networks of the pilot (now-network 64-64; transformer width 32, one block, two heads), AdamW, batches of 64 pages, the last network. A new notebook for every seed, shared by all arms of the seed.

**Settings.** Step {1e-3, 3e-3} x {300, 600} updates; lowest mean prediction loss on 300 fresh pages, seeds 200 to 202, on steady *whole* and `poster` (each arm on those of the two in which it runs). Ties to the first in order. The chosen setting serves all notebooks. No true coins are looked at. What had been seen before: the pilots of section 11 and the reviewer's three seeds, scored in coins on spent seeds.

| Notebook | Arms | Seeds | Asked | Question |
|---|---|---|---|---|
| steady *whole* | clone, best-trips clone, number network, transformer | 1000 to 1009 | highest on five pages | does asking beat cloning? |
| lucky *whole* | the same four | 1000 to 1009 | highest on five pages | does luck reverse it? |
| `few-lucky` | number network, transformer | 1000 to 1019 | 30 | how many lucky pages does it take? |
| steady *halves* | number network, transformer | 1000 to 1009 | curve 12 to 60 | what does a network do with a number nobody reached? |
| `poster` | clone, number network, sequence clone, transformer, best-trips sequence clone | 1000 to 1009 | highest on five pages | number, sequence, or both? |

**No further seeds.** Cap 30 processor minutes. Drop first: best-trips sequence clone; then the second ten of `few-lucky`. Never the poster's four or lucky *whole*.

**Could it come out differently?** Yes for each: a network may follow a lone lucky page or not, may fill the gap above 12 with anything from 0 up, and the sequence clone may find the follower's evenings without the number (one of the reviewer's three runs did). Steady *whole* is the weakest: 21 is expected in all runs; it is the base for the lucky street.

**Success number: 3 coins** above the clone (paired), interval above 0. *Failed run:* 3 or more below the clone. Not used in *halves* (12 against 12) nor in `few-lucky` (no clone run there).

### Outcome sentences, fixed now
| Case | If | Then the page says |
|---|---|---|
| steady *whole* | works | "Asking for 21 brought X coins more than cloning, in k of 10." And, if so: "Keeping only the best pages did as well in k of 10, without a number." |
| | interval holds 0 | "Not settled with 10 notebooks." |
| lucky *whole* | below the clone | "The same request that worked on the steady street cost X coins here." |
| | mixed | "k of 10 networks went to the Opera, the others stayed at 21": both counts with exact intervals, no cause named beyond the street, which is the only thing that differs |
| | not below | "Luck did not fool these networks", the exact rule beside it, and the count of lucky pages |
| `few-lucky` | few go to the Opera | "With about ten lucky pages of 300, k of 10 went to the Opera; with about one, k of 20." |
| | mixed | "With few lucky pages the answer varied from run to run", all runs shown, no threshold named |
| | as often as before | "Fewer lucky pages did not help in these runs." |
| *halves* | some below 12 | "Asked 21, k of 10 networks fell below 12, though 12 was there to be had." |
| | none below | "In these runs asking too much did no harm. That is luck of how the network fills the gap, not a rule." |
| | some above 12 | check the data; if true, "k of 10 received more than any page: a network can join by the way it fills gaps" |
| `poster` | transformer 21, the other three near 15 | "Here the number and the past steps were both needed." |
| | sequence clone also high in k runs | "In k of 10 runs the past steps were enough"; both only for the rest |
| | number network high | "The number carried enough of the past", with 19.5 as its best possible |
| | transformer mixed | "k of 10", no claim that both are enough |
| best-trips sequence clone | reaches 21 | "Keeping the best pages did the number's work here too." |
| | does not | say so; no reason named |
| transformer and number network, no poster | the same in k of 10 | "The small network without past steps scored the same in k of 10 runs." |

Never, whatever comes: "the transformer is better", "the sequence is useless", "the number makes the coins". After the runs every fixed sentence is read again against all shipped runs.

## 17. What came out (25 December 2026) and which planned sentence was used

Tuning 5.4 and final runs 22.1 processor minutes, plus under one minute for the single programs and tests. Nothing dropped, nothing added. All numbers: `public/learn-code/decision-transformer/compare.stdout.txt`.

| Case | Result | Sentence used |
|---|---|---|
| steady *whole* | clone 12; the other three 21, all in 10 of 10 | works; best pages did as well in 10 of 10 |
| lucky *whole* | number network about 6 in 10 of 10; transformer 5 to 6 in 8, 21 in 2; paired interval -6.1 to 1.5; best-trips clone 21 in 9, 6 in 1 | below the clone (number network); mixed (transformer) |
| `few-lucky` | straight to the Opera: number network 7 of 20, transformer 2 of 20 | the count sentence and "varied from run to run" |
| *halves*, asked 21 | below 12: number network 10 of 10 (0 coins each time), transformer 7 of 10; none above 12 | "some below 12" |
| `poster` | transformer 21 in 10 of 10; number network 15; clone 9 to 15; sequence clone 4.5 to 16.5 | both were needed |
| best-trips sequence clone | 21 in 10 of 10 | "Keeping the best pages did the number's work here too" |

**Not expected:** the best-trips clone (share 0.1) mostly resists luck, where the pilot had seen 6; the page says so and shows that the share decides (0.05: 6 in 7 of 10; 0.2: 12 to 18; 0.4: 12). **Seen afterwards, not claimed on the page:** the two transformers that resisted had the notebooks with the fewest lucky pages (5 and 6); in 9 of 20 `few-lucky` notebooks no page has 30 at all (said on the page, since the question is then a different one). **Edge of the grid:** the number network chose the larger step and the longer training; said on the page.

**Added after the runs, from the module's newest review notes:** the paired comparison of the best-trips clone with the transformer on the lucky street (13.5, 4.5 to 15.1) and intervals for the counts 9 of 10 and 7 of 10. It was not among the planned comparisons. The settings grid has two values each, so every choice lies at its edge; the frozen plan and the 30-minute cap were kept instead of extending it, and the page says that longer training might change results. No run was repeated after the interruption of 25 December: all 67 result files were complete.

## 18. Second round of runs after the closure review (written 25 December 2026, before any of these runs)

**What the review found.** Section 16's grid (two step sizes, 300 and 600 updates) ended too early: every network improved with other steps or longer training, and verdicts of section 17 change with it. So the narrow grid had given weaker networks than the method allows.

**What I already know, and therefore cannot count as a prediction.** The reviewer trained with the wider grid on the tuning seeds 200 to 202 and again on my final seeds 1000 to 1019. I have read the results: transformer (3e-4, 1200 updates) straight to the Opera in 10 of 10 on lucky *whole*, -6.0 against the clone in every run; number network (3e-3, 2400) there in 9 of 10, 21 in one; *halves* asked for 21: transformer below 12 in 4 of 10, number network in 9 of 10, one run at 18; few lucky pages: transformer 0 of 20, number network 9 of 20; poster: number network 15 in 10 of 10; best-trips clone on the lucky street 21 in 9 of 10; a transformer that sees only the present 15 in 10 of 10 at the poster. The runs below repeat the questions on notebooks nobody has seen. They are a check of known outcomes, not a blind test, and the page says that the search was widened after the first results.

**Grid, the same for every network.** Steps 3e-4, 1e-3, 3e-3, 1e-2 with 300, 600, 1200 and 2400 updates; 3e-2 for each network that chooses 1e-2. Same rule: lowest mean prediction loss on 300 fresh pages, seeds 200 to 202, steady *whole* and `poster`; best-trips networks judged on the best tenth of the fresh pages. A network that chooses 2400 updates is also trained to 4800 at its chosen step. That value is reported and never chosen: the grid ends at 2400, fixed here.

**Who ran the grid.** The 43 processor minutes for steps 3e-4 to 1e-2 were run by the reviewer with byte-identical copies of `street.py`, `networks.py` and `compare.py`. All 108 cells that my old files hold are equal to the last digit. By decision of the coordinator I take these rows over, after rerunning cells that my files do not hold (3e-4 with 1200 updates; 3e-3 with 2400). The shipped program makes every row again: `python compare.py tune <notebook> <seed> <step>`. The present-only transformer is not tuned: it gets the settings of the transformer, because it is the same network without a view of the past.

**Finals.** Seeds 2000 to 2009, few lucky pages 2000 to 2019; five notebooks and arms as in section 16, plus the present-only transformer at the poster. Success number and asked number as before. Cap 70 processor minutes in all, nothing dropped. Old runs stay in `runs/first-search/`.

**Comparisons fixed now:** each network minus the clone; on the lucky street also best-trips clone minus transformer (this one was added after the first results and is called so); counts of runs to the Opera with exact intervals, for few lucky pages also among the notebooks that hold a page with 30; runs below and above 12 in *halves* asked for 21; at the poster the transformer against each version with a part switched off.

### 18a. Settings chosen, and what each outcome will say (written 25 December 2026, before the finals on seeds 2000 to 2019)

Check of the reviewer's rows: 155 of their 432 cells also exist in my own runs, 47 of them cells that my old files did not hold (among them transformer 3e-4 with 1200 updates and number network 3e-3 with 2400). Largest difference: 0. My tuning cost 13.2 processor minutes.

| Network | Step, updates | Loss | Edge |
|---|---|---|---|
| clone | 1e-3, 2400 | 0.5698 | 4800 updates: 0.5705, no better |
| best-trips clone | 1e-2, 300 | 0.3871 | fewest updates of the grid; step 3e-2: 0.4092, no better |
| number network | 1e-2, 2400 | 0.3118 | 4800 updates: 0.3118, the same to four places; step 3e-2: 0.3155 at best |
| sequence clone | 1e-3, 600 | 0.4121 | inside |
| transformer (and the present-only one) | 3e-4, 1200 | 0.2501 | smallest step of the grid |
| best-trips sequence clone | 3e-3, 2400 | 0.0679 | 4800 updates: 0.0704, no better |

Two edges stay: the smallest step for the transformer, the fewest updates for the best-trips clone. The page says so. If minutes are left after the finals, the transformer is also trained with step 1e-4; that is reported and never chosen.

| Case | If | Then the page says |
|---|---|---|
| steady *whole* | asked networks 21 in all | asking brought 9 coins more than cloning, best pages did as well |
| | not all | k of 10, interval, no cause |
| lucky *whole* | all to the Opera | "k of 10", the difference to the clone, no word like "always" |
| | mixed | both counts with intervals; "not settled" if the interval of the difference holds 0 |
| best-trips clone minus transformer, lucky | any | value and interval, and that this comparison was added after the first results |
| few lucky pages | transformer goes less often than the number network | both counts, also among notebooks that hold a 30; kind, size, step and past steps differ, so no cause is named |
| | no difference to see | "varied from run to run", both counts |
| *halves*, asked 21 | some below 12 | k of 10 for each |
| | some above 12 | reported as a fact: k of 10 received more than any page; not a reason to say that networks join |
| | none above | "in these runs none received more than 12" |
| poster | transformer 21, number network, present-only transformer and both plain clones near 15 | "the number and the past steps were both needed"; the present-only transformer supports the part about past steps, because it differs in nothing else |
| | present-only transformer above 15 | the claim about past steps falls or is limited to k of 10 |
| | sequence clone minus clone, interval holds 0 | "not settled" |
| all | verdict differs from the narrow search | the page tells it in one short paragraph: a narrower first search gave weaker transformers |

## 19. What came out of the second round (25 December 2026)

Processor minutes: my tuning 16.5 (12.5 before the finals, 4.0 for step 1e-4), the two check runs 0.7, finals 51.1, single programs and tests under 1; about 69 of 70. The reviewer's grid (43 minutes) is not in this sum. Nothing dropped.

| Case | Result | Sentence used |
|---|---|---|
| steady *whole* | clone 12, the other three 21, 10 of 10 | works; best pages did as well |
| lucky *whole* | both asked networks to the Opera in 10 of 10; -6.0 (-6.3 to -6.0) and -6.0 (-6.1 to -6.0) | "k of 10" and the difference |
| best-trips clone, lucky | 21 in 8, 6 in 2; minus transformer 15 (7.5 to 15.1) | value, interval, "added after the first results" |
| few lucky pages | 15 of 20 notebooks hold a 30; there number network 14, transformer 0 to the Opera | both counts, no cause |
| *halves*, asked 21 | below 12: number network 7, transformer 4 of 10; above 12: number network 2 (18 each); over all asked numbers three number networks above 12 (18, 18, 21) | fact, not a reason to say networks join |
| poster | transformer 21; number network and present-only transformer 15; 10 of 10 each; sequence clone minus clone -1.95 (-7.5 to 1.05) | both were needed; sequence clone "not settled" |
| best-trips sequence clone | 21 in 10 of 10 | did the number's work here too |
| step 1e-4 for the transformer | 0.2519 at 2400 updates against 0.2501, still falling | reported, not chosen |

**Not expected:** the full 21 in *halves* from one number network (seed 2006, asked for 24). **Counting rule changed after the results:** "went to the Opera" now means that the evening reaches it. The planned count "straight" (first two actions "on") gives 13 instead of 14 for the number network with few lucky pages, because one run rested once on the way; both are in the report.

## 20. Looks at other settings after the finals (closure review, round 2, 25 December 2026)

The reviewer trained the transformer with step 1e-4 on the final notebooks. With 3000 updates its loss equals the chosen one (0.2499 against 0.2501), but 2 of 10 stay at 21 on the lucky street and 9 of 10 fall below 12 in *halves*. So the moral "the narrow search wrongly made transformers resist luck" is withdrawn. These counts depend on settings that the prediction loss cannot tell apart, and the page now says so, with the numbers. The chosen setting stays: the range was fixed before the finals. Not turned: poster (2400 and 4800 updates; 3000 not tried), and no transformer above 12 in *halves*. Rows: `runs/after-the-finals/other-settings.json`.
