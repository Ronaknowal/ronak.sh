# IQL (Implicit Q-Learning): design (stage 1)

Status: **design approved 25 December 2026; stage 2 in progress.** Topic id `iql-implicit-q-learning`, row 24, level advanced. Short name `iql`, port 7524, build folder dist-iql, CSS prefix `iql-`. The catalogue holds a title only and there is no topic note, so the scope comes from row 24 of rl-brief.md, the launch notes, the "For row 24" part of row 23's design review and the research here. Author record, not an independent review.

Pilot code: `<scratchpad>/iql/pilots/` (`hand.py` and `onefit.py` exact results; `cellar.py` the barrel world and its solvers; `arms.py` all arms on tables; `netrun.py` networks; `cartrun.py` the sail cart; `cut.py` cuts and practice numbers). Paper texts: `<scratchpad>/iql/papers/`. Python 3.12, NumPy, torch 2.6, one thread. The pilot files call the second world "cellar"; the lesson says "the barrel", because row 9 has a mushroom cellar.

## 1. Learner, question, scope

**Reader.** Knows q_pi, q_* and backups (1, 2), SARSA and Q-learning (6), ended and cut (7), quantiles and the lopsided loss (11), advantages (13), and from row 23: never tried and rarely tried actions, the promise that nothing corrects, clone and best-trips clone, allowed actions, CQL. New to: a value that is better than the data although no action outside the data is ever asked about.

**Opening (plain visible paragraph, before section 1).** Two growers share a press house and its notebook. The first grows garden apples. Some years they sold them at the gate for 1. Other years they had them pressed and sold the juice, which only covered the cost. The second collects wild apples that nobody buys. They always press them, leave the juice to ferment, and sell cider for 5. What should the first grower do next year? No line in the notebook shows garden apples becoming cider. Can a program find the answer if it may never ask about anything that the notebook does not hold?

Answered near the end in one plain sentence: *Press and ferment: each of the two steps is in the notebook, only not in the same year, and a value for "juice" that leans towards the better logged choice carries the 5 back to the apples. This is right only if juice is juice, whoever grew the apples.*

**Main idea.** Do not take a maximum over actions. Fit V to the Q-values of the *logged* actions with a square that punishes "too low" more than "too high". V then leans towards the best logged action. Q is fitted in the ordinary way to reward plus V(next state). No other action is ever looked up, yet the improvement is carried back through many steps. The lean is a dial: at the middle it is one step of improvement over the data, at the end the best logged action.

**Outcomes.** The reader can
1. say when a notebook needs joining, and show why one step of improvement and best trips miss it;
2. compute an expectile by hand and tell it from a quantile;
3. trace the two fits, V lopsided and Q straight, on a small notebook, and say which pairs each one reads;
4. say what the fitted V is worth: the best value among policies that change the logged odds by at most tau_V/(1 - tau_V);
5. show how one lopsided fit rewards luck, how the separate Q step averages it out, and why few tries weaken that;
6. turn Q and V into a policy by weighted cloning, and state what the cap does and what such a policy can never put out;
7. choose tau_V and the sharpness knowing what too little and too much do;
8. compare with allowed actions, CQL and cloning fairly, and accept a simple winner;
9. read the published tables, including the fine-tuning ones, one table at a time.

**Title** kept. **Prerequisites** (exact catalogue titles): Offline RL & Conservative Q-Learning (CQL); Q-Learning & SARSA; Baselines, Advantage Estimation & GAE. Recalled and linked: Distributional RL (C51, QR-DQN, IQN); SAC (Soft Actor-Critic) & Maximum Entropy RL; RL Environment Contracts, Termination & Evaluation; Partial Observability, Belief States & Recurrent Policies.
**First-pass route:** sections 1 to 3, 5 to 7, 9, 11. Deeper, marked in the first line: the proof in 4, section 8, the second half of 10.

### Overlap decisions

| Neighbour | Read | Decision |
|---|---|---|
| Offline RL & CQL (23) | design and design review in full; the page is not there yet | Owns untried actions, wrong promises, clone and best trips, allowed actions, CQL, choosing without a trial. We use its arms as baselines and its words (*notebook*, *clone*, *best-trips clone*, *never / rarely tried*, *promise*, c_cql, `min_share`). One sentence each. **We own joining** |
| Distributional RL (11) | sections 5 to 7 of the page, headings | Owns quantiles, their loss and tau. We recall "pulls of fixed size" and add "pulls that grow with distance". Our distribution is over *actions*, theirs over *returns*: said in one sentence |
| Advantage & GAE (13) | sections 5 to 7, headings | Owns the advantage. One sentence: here it is Q(s,a) - V(s) with a leaning V, so its logged average is below 0 |
| SAC (17) | sections 1 to 3, headings | Owns the soft maximum and e^(q/tau_ent). One sentence: weighted cloning has the same shape, with the logged shares in front in place of an even spread |
| Q-Learning & SARSA (6) | headings | SARSA learns the value of the driver: our tau_V = 0.5 |
| RL Contracts (7) | rl-terms.md, Round 3; headings | rules copied exactly, tested |
| Policy gradient, TRPO, PPO (12, 14, 15) | rl-terms.md | AWR's derivation has a KL limit like row 14's: one sentence and link |
| Partial observability (9) | rl-terms.md | A join is only as right as the state: one short exact example, then link |
| Decision Transformer (25) | no design | Return conditioning, its trouble with joining and luck. We name it only as "asks for a high return instead of learning values", link |
| Imitation (26) | no design | Cloning in full |

## 2. Worlds

No reinforcement learning design or page on disk uses apples, cider, juice, vinegar, a press house, a barrel or a yearly fair (searched on 25 December; rows without files could not be). Made up, and the page says so.

### A. The press house (sections 1 to 6)
| State | Action | Pays | Then |
|---|---|---:|---|
| garden apples | sell | 1 | ends |
| garden apples | press | 0 | juice |
| wild apples | press | 0 | juice |
| juice | sell | 0 | ends |
| juice | ferment | 5 | ends |

gamma = 0.9 a year-step. Notebook: 45 x garden-sell, 45 x garden-press, juice-sell, 10 x wild-press, juice-ferment: 100 trips, 155 lines. This is the reviewer's recipe with a story. Truth: garden 4.5 (press, ferment); selling 1.

**The fair (section 5 only).** A second use for garden apples: take them to the autumn fair, which gives a prize of 5 one year in ten, else nothing. Average 0.5, less than the gate's 1. Announced as an addition.

### B. The barrel (sections 7 and 9, the main lab)
A barrel has stood 0 to 7 months. Each month there are five actions.
- *Sell*: pays 1, or 10 in month 7, when it is ripe. Ends.
- *Keep*: next month with chance 0.9; with 0.1 it turns to vinegar, pays 0 and ends. Keeping a ripe barrel spoils it.
- *Three fairs*, alike: a prize of 5 with chance 0.1, else 0. Ends. Average 0.5.

gamma = 0.9. A notebook is a number of barrels that start at an even random month. In every month its writers sell with chance 0.50, keep with 0.35, visit each fair with 0.05. Best policy: keep to month 7, then sell. Exact best values: **2.288**, 2.824, 3.487, 4.305, 5.314, 6.561, 8.1, 10. From month 0 every policy without chance choices is worth 2.288 or at most 1, so a run either finds the whole chain or it does not. The writers themselves get 0.80 from month 0.
The same world is a set of tasks of different length: from month m the join is 7 - m steps long.

### C. The sail cart (section 9, short)
Row 23's world and notebooks, shipped as tested copies once row 23 is final. Purpose: a second place, where the same dial helps with one notebook (random driver) and hurts with another (mixed drivers).

## 3. The points to settle

### 3.1 Why the simple methods miss it (world A, exact)
| Method | Garden: sell | Garden: press | Choice |
|---|---:|---:|---|
| clone | 45 times | 45 times | a tie; juice is then sold, so press is worth 0 |
| best trips (any share that keeps a garden trip) | best garden trip pays 1 | best garden trip pays 0 | sell |
| one step of improvement: juice is worth 5 x 10/55 = 0.909 | 1 | **0.818** | **sell** |
| best logged action: juice is worth 5 | 1 | **4.5** | **press** |

One step of improvement *does* change the juice state to ferment. But garden apples were judged with the juice as it used to be treated. The new choice is not carried back. Repeating the improvement carries it; the question is how to do so without asking about untried actions. Row 23's allowed actions do it with a list of them. IQL does it with the shape of a loss.

### 3.2 The expectile by hand
The number m that makes the *lopsided square* smallest: weight tau for values above m, 1 - tau below. Slope 0 gives a balance: **tau x (total distance to values above) = (1 - tau) x (total distance to values below).**

Values 0, 1, 5, each once:

| tau | 0.2 | 0.5 | 0.6 | 0.7 | 0.8 | 0.9 | 0.95 | 0.99 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| expectile | 1 | 2 (the mean) | 2.429 | 2.923 | **3.5** | 4.182 | 4.571 | 4.911 |
| quantile | 0 | 1 (the median) | 1 | 5 | 5 | 5 | 5 | 5 |

By hand at 0.8: 0.8 x (5 - 3.5) = 1.2 and 0.2 x (3.5 + 2.5) = 1.2. Checked by minimising numerically: the same.

**Against a quantile.** A quantile counts how many lie above; an expectile weighs how far. Replace 5 by 50: the median stays 1, the expectile at 0.8 goes from 3.5 to 33.5. A quantile jumps from one value to another; an expectile glides. "Expectile 0.8" does not mean that 80% lie below. It is also a weighted mean, with weight tau on what lies above it and 1 - tau on the rest; section 3.4 lives from that.

**tau to 1.** The expectile rises with tau and tends to the largest value *that has a share above 0*. Conditions: values bounded, share fixed, tau goes to 1. At any tau below 1 it stays below the largest value, and a rare one is approached late: with share p of 5 and the rest 0 it is 5 tau p/(tau p + (1 - tau)(1 - p)).

### 3.3 Two fits (world A)
V(s) is the tau_V-expectile of Q(s,a) over the logged actions. Q(s,a) is the plain mean of reward + gamma (1 - terminated) V(next state) over the logged lines. The Bellman target has no action in it at all.

| tau_V | V(juice) | Q(garden, press) | V(garden) | share of *ferment* that V stands for |
|---:|---:|---:|---:|---:|
| 0.5 | 0.909 | 0.818 | 0.909 | 0.182 |
| **9/16 = 0.5625** | 1.111 | **1.000** | 1.000 | 0.222 |
| 0.7 | 1.707 | 1.537 | 1.376 | 0.341 |
| 0.8 | 2.353 | 2.118 | 1.894 | 0.471 |
| 0.9 | **3.333** | **3.000** | 2.800 | 0.667 |
| 0.99 | 4.783 | 4.304 | 4.271 | 0.957 |

At 0.9 by hand: 0.9 x 10 x (5 - 3.333) = 15 = 0.1 x 45 x 3.333. The choice changes at 9/16 exactly. A quantile would do nothing up to level 45/55 = 0.818 and jump to 5 there.

Why V over the logged actions and Q over the logged next states: V must compare *choices*, Q must average the *world*. Swap them and the method fails (3.5).

### 3.4 What V is worth: the odds rule (exact; not in the IQL paper)
For tau_V of at least 0.5: **V(s) is the largest average Q that a policy can reach if it changes the logged chances by factors whose largest and smallest differ by at most tau_V/(1 - tau_V).** At 0.9 the odds of two actions may shift by 9 to 1 at most.

*Proof in four lines (deeper).* Let m be the expectile, y(a) any factors between (1 - tau) c and tau c with sum beta y = 1. Then sum beta y (Q - m) is at most c x [tau x sum beta (Q - m)^+ - (1 - tau) x sum beta (m - Q)^+] = 0. Equality holds when y is tau c above m and (1 - tau) c below. So no such policy has an average above m, and one reaches it. Checked against a linear program in 300 random cases: largest gap 4e-16.

Applied in every state at once (a table, exact averages), IQL's fixed point is the best value among all such policies, and it is the true value of a real policy *in the world of the notebook*. Checked in world B for month 0: V(0) at tau_V 0.9 is 0.994 and the implied policy, valued separately, is worth 0.994; equal at all eight levels tried. So with exact averages V promises nothing impossible. IDQL's theorem 4.1 gives the implied policy; the largest-factor reading and its proof are ours. A search for a source is owed in stage 2 (expectiles have a known form as a worst case over such factors in the risk literature); until then the page says "a short proof" and claims no novelty.

Then in words: 0.5 is SARSA's value of the writers; to 1 is the best logged action; between is *a policy that leans*, not a mixture of two methods.

### 3.5 The luck trap (exact)
Garden apples: sell pays 1; the fair pays 5 one year in ten.

| tau | the fair, one lopsided fit | the fair, separate Q step | gate |
|---:|---:|---:|---:|
| 0.5 | 0.50 | 0.50 | 1 |
| 9/13 = 0.692 | **1.00** | 0.50 | 1 |
| 0.9 | **2.50** | 0.50 | 1 |
| 0.99 | 4.58 | 0.50 | 1 |

If one lopsided fit does everything (the form that the IQL paper writes down first and rejects), it leans towards good *luck* as it leans towards good *choices*. From 9/13 on it sends the apples to the fair. In the barrel (exact shares) the single fit chooses the fair in month 0 at every level tried from 0.7 up, is worth 0.5 there, and claims 2.5 at 0.9 and 4.58 at 0.99. With the separate Q step the choices are right.

**Thin protection.** The Q step averages only the lines there are. Chance that the fair's logged average beats the gate's 1: 10%, 19%, 27% after 1, 2, 3 tries, 8.2%, 7.0%, 4.3%, 0.9%, 0.08% after 5, 10, 20, 50, 100 (it is not smooth because one prize in exactly 5 tries is a tie). With many rarely tried actions one of them is nearly always lucky: row 23's *rarely tried*. IQL does not repair this. A moderate tau_V and a low sharpness dampen it, since both weigh an action by its share.

### 3.6 From values to a policy
IQL's V stands for a policy that is never written down. A second step makes one: clone the logged actions, each line with the weight u_i = min(e^(c_adv x (Q - V)), u_max). In a table the result is pi(a given s) proportional to beta(a given s) x u.

- *Sharpness* c_adv (papers: beta, an inverse temperature; AWR divides by a temperature instead). 0 is the clone. In the juice state at tau_V 0.9 the share of ferment is 0.18, 0.50, 0.97, 1.00 for c_adv 0, 0.3, 1, 3.
- **This is not the policy that V stands for** (0.667 there). It can be better or worse than V says.
- *Without a cap, V drops out* of a table: it scales all weights of a state alike. It matters through the cap, and for a network through how much each state counts.
- *The cap* (100 in the released code and in one-step RL's) keeps one line from ruling the batch. It also makes good and very good the same. Advantages 2 and 4, shares 0.9 and 0.1, c_adv 3: without the cap 98% goes to the better action, with it 10%.
- *What it can never put out:* an action with logged share 0 (a table). *What it may put out by accident:* a policy with one bell curve, fitted to two good amounts -1 and +1, has its centre at 0, which nobody tried. IDQL's figure 1 shows the same failure in a bandit with three actions. **Looking up no untried action while learning values does not stop the policy from choosing one.** Row 23's caution stays.

### 3.7 The dial, step by step (world B, exact shares)
Smallest tau_V at which the greedy choice on Q keeps the barrel:

| From month | 6 | 5 | 4 | 3 | 2 | 1 | 0 |
|---|---:|---:|---:|---:|---:|---:|---:|
| steps to ripe | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
| tau_V at least | 0.110 | 0.316 | 0.535 | 0.684 | 0.783 | 0.850 | **0.899** |

**Every step of joining asks for more lean.** One step of improvement (0.5) reaches two steps back and no further. The reason can be read off 3.4: *keep* has share 0.35, and each month of the chain loses some of what follows to the other actions that V still allows. This is the lesson's central picture.

### 3.8 States that nobody left
IQL never asks about an untried action. It does ask for V at a next state. If a trip was cut there and no other line starts from it, V there was never fitted, and in a table it keeps its starting number: row 23's problem again, moved from actions to states. An ended line has no such need (its next value is 0). Test and hand example: one cut line into an unseen state; start values 0 and 10 give two answers. Our programs count such states and print the number.
**Cuts in the barrel:** the notebook closes while sound barrels still stand; those lines are cut, the value is kept. Pilot, 20% of kept barrels cut, 3,000 barrels, 40 notebooks, tau_V 0.99: joined in 40 of 40 when the cut line keeps the value, in **0 of 40** when it is stored as ended. Mean learned V(0): 2.03 and 1.04; exact 2.05.

### 3.9 When a join is false
Let fermented garden juice turn to vinegar, and let the notebook say only "juice". Then pressing is worth 0, not 4.5, and no line shows it: garden juice was never fermented. All methods that join (best logged action, allowed actions, IQL) are wrong here; the clone and one-step improvement stay with 1. Joining is a claim that the state holds everything that matters. Link to the partial observability lesson.

## 4. Concept ladder

C = first-pass route, D = deeper and visible.

| # | Section | Needs | Adds | Question that leads on |
|---|---|---|---|---|
| Opening | | | two growers, one notebook | |
| 1 C | **Two half-trips** | row 23's clone, best trips | joining; one step of improvement; 0.82 against 4.5; the false join (3.9) in one paragraph | Can we carry the better choice back without asking about untried ones? |
| 2 C | **A mean that leans** | mean as least squares; quantile | expectile by hand; balance; quantile beside it; tau to 1 | What if the numbers are the values of logged choices? |
| 3 C | **Two fits, no maximum** | 2 | V lopsided, Q straight; press house at 0.9; pseudocode and table program | What does this V stand for? |
| 4 C, D | **What V is worth** | 3 | the odds rule, in words and one number. D: proof; the implied policy | Values may also be high by luck. Does V fall for it? |
| 5 C | **Luck is not a choice** | 3 | the fair; one fit against two; thin protection | We have values. Where is the policy? |
| 6 C | **Clone what turned out well** | advantage | weighted cloning, sharpness, cap, what it cannot and may put out | How much lean is enough? |
| 7 C | **The dial and the length of the join** | 4, 6 | the barrel; one month per notch | Does it work when values are networks? |
| 8 D | **The method as it is run** | 7 | losses for networks, order of updates, slow copy, smaller of two, ended and cut, states nobody left; released code against paper | Is it better than simpler ways? |
| 9 C | **Measured** | all | arms, notebook sizes, every size apart; networks; the sail cart | And after the notebook, when trials are allowed? |
| 10 C, D | **Published results, and going online** | 9 | IQL's two tables; one-step RL's conditions; old lines outvote new ones. D: later studies of what holds it back | |
| 11 C | **Choose, check, repair** | all | table of symptoms, checklist, opening answered, links | |
| 12 | Practice, further learning, references, readiness, recap | | | |

**Misconceptions met:** an expectile of 0.9 has 90% below it (2); IQL takes a maximum over logged actions (3, 4); it is a mixture of two learners (4); a high value means a good choice (5); in-sample learning cannot choose an untried action (6); V is the value of the policy that is sent out (6); more lean is always better, or always riskier (7, 9); joining works on any notebook (1); a method that joins beats a simple gate (9); offline training followed by online training is just more of the same (10).

## 5. Drawings

No green. Logged = blue, joined path = amber, truth = white and thin; every mark labelled; labels at least 12 px at 390 px; wide drawings stack.

1. **The basic object:** apples, juice, cider as places, each logged trip as a line whose width is its count; the join drawn in amber from garden to cider (1).
2. The same drawing with the value written at juice: 0.91 against 5, and what arrives at the garden: 0.82 against 4.5 (1).
3. The balance: three weights at 0, 1 and 5 on a beam, the pivot at 3.5, pulls 1.2 and 1.2; beside it the quantile that only counts (2).
4. Three loss curves (0.5, 0.8, 0.95), minima marked (2).
5. **One update traced:** four boxes of lines feed V (sideways over actions) and Q (forwards over next states), with the numbers 3.333, 3.0, 2.8 (3).
6. Bars: logged shares and the shares that V stands for, at 0.5, 0.7, 0.9; the 9 to 1 bracket (4).
7. The fair, two panels: payouts leaned on directly, and payouts averaged first (5).
8. Weighted lines: thickness = weight, with and without the cap; small panel with one bell curve between two good amounts (6).
9. **The dial:** eight months across, tau_V down, the keep region growing one month at a time (7, the central picture).
10. Results: number of notebooks joined out of 100, by size, one row per arm, intervals drawn, floor and ceiling as lines (9).
11. Old lines and new lines on one beam (10).

## 6. Labs (four; each computes in the page, no prediction step)

| Lab | Question | Model | Controls | Contrast and null |
|---|---|---|---|---|
| A, section 2 | Where does the leaning mean sit? | expectile, quantile of three values | tau; move the top value | top value from 5 to 20: expectile moves, median does not. All values equal: nothing moves (null) |
| B, section 5 | Luck or choice? | the fair, exact | tau; one fit or two; prize chance | one fit crosses the gate at 9/13; two fits never do. Prize chance 1: both agree (null) |
| C, section 7 (main) | How far back does the good news travel? | world B, exact shares | tau_V; share of *keep* in the notebook; sharpness | one month per notch. Keep share near 1: tau does not matter (null) |
| D, section 9 | What does a small notebook do to each method? | world B, stored notebooks, table solved in the page | size; method; its one setting | small: lucky fairs win; large: all joining methods agree (null) |

Lab JavaScript is compared with Python on every control value.

## 7. Programmes (folder `public/learn-code/iql/`, runs alone)

| File | Does | Time |
|---|---|---|
| `press_house.py` | 3.1, 3.3, 3.5, 3.9 | under 1 s |
| `expectile.py` | 3.2, the odds rule against a linear program | seconds |
| `barrel.py` | world B after the module's contract (`reset(seed)`, `step(a)` with terminated and truncated); arrays; exact values; `make_notebook` with trip, terminated, truncated | under 1 s |
| `dial.py` | 3.7 | seconds |
| `iql.py` | the readable agent: V, Q and policy as networks, minibatches, one switch each for table, tau_V, sharpness; prints states nobody left | about 30 s, to be timed |
| `compare.py` | all table arms, per-notebook results saved | about 3 min |
| `compare_networks.py` | networks side by side | about 3 min |
| `sail_cart.py`, `make_notebooks.py` | tested copies from row 23 | |
| `test_iql.py` | tests | under 1 min |

**Tests, each tied to a fault:** expectile against a minimiser; tau_V = 0.5 equals SARSA's table; tau_V to 1 equals the best logged action; V equals the implied policy's value; sides of the lopsided weight not swapped; no lookup of a pair with count 0 (the table holds NaN there and must stay NaN-free elsewhere); an ended line uses 0 and a cut line keeps V; no slope runs through the weights u_i or through the target; the cap; a constant added to V leaves an uncapped table policy unchanged; no learner reads the world's arrays; one run alone equals the same run in a batch.

**Released code against paper** (repository's last commit 09d7002, 23 January 2022; read through a page reader, to be read in the file itself in stage 2): V is fitted first against the slow Q; then the policy with the slow Q and the *new* V; then Q with the new V; then the slow copy. V and policy use the smaller of two Qs, Q's target uses V alone. Cap 100. Evaluation takes the policy's most likely action (sampling temperature 0). `learner.py`'s defaults are expectile 0.8 and temperature 0.1, which are *not* the paper's settings (0.7 and 3; 0.9 and 10): the settings come from configuration files. In fine-tuning, a time limit keeps the value.

**Library route.** d3rlpy has `IQLConfig`; not installed. Shown with an argument map, "not run here", after its documentation of a pinned version has been read in stage 2.

## 8. Practice (new situations; answers for the disclosures only, checked by code)

1. **Three offers.** 2, 4 and 10 at level 0.75, by the balance. Then 2 becomes -8. What do the expectile and the 0.7-quantile do? (7.2, then 5.2; the quantile stays 10.)
2. **The radio kit.** Stop pays 3; build pays 0 and leads to a workshop log of 60, 30 and 10 lines worth 1, 4 and 9. From which level is building right? (V must exceed 3.333; 42/65 = 0.646. The balance has two values above.)
3. **Two fits or one?** Three small logs with payouts line by line. Say for each whether a high value comes from choice or luck, and which logs cannot tell.
4. **Repair the update.** Four faults: the sides of the lean swapped; V fitted over all actions; slope running through the weights; cut stored as ended. One failing test each.
5. **Read the weights.** Shares 0.6, 0.3, 0.1, values 1, 4, 9, level 0.9: the policy at sharpness 0.5, 1 and 2, with the cap and without. When does the cap change the winner? (V is 5.5. Shares at sharpness 0.5: 0.081, 0.182, 0.737; at 1: 0.002, 0.020, 0.978; at 2 with the cap 0.0000, 0.0015, 0.9985. The cap never changes the winner here, because only one action lies above V. It can when two do.)
6. **Three claims.** "It never looks at untried actions, so the robot will not do anything new"; "V at the start is 80, so the policy earns 80"; "method X joins, and the table shows it: it beats cloning on hopper".
7. **Build.** Split the barrel's month 3 into two states that the notebook does not tell apart, one of which always spoils. Predict which arms are hurt, then test.

Leak check: 1 has a low value moved, the body moves the top one; 2 needs three values and a crossing, the body has two; 5 has three actions and three sharpnesses, the body two; 7 uses the barrel, the body's false join is the press house and has no program output for the barrel.

## 9. Terms and symbols for rl-terms.md

| Symbol or term | Meaning |
|---|---|
| tau_V; `expectile` | level of the expectile that fits V (paper: tau). Bare tau stays a level in general, as in row 11; for a hand example "level". tau_ent stays a temperature |
| ex_tau(X) | the tau-expectile of X, upright "ex" |
| *lopsided square* | the loss: weight tau above, 1 - tau below. Row 11's loss is the lopsided *distance* |
| *lean* | how far tau_V is above 0.5 |
| c_adv; `sharpness` | factor on the advantage in the exponent (IQL: beta; AWR: 1/beta; one-step RL: tau). Not called temperature, which is tau_ent only |
| u_i, u_max | weight of line i in the policy's loss and its cap. Same role as row 10's u_i. Bare u is row 16's number before tanh |
| *weighted cloning* | the policy step (papers: advantage-weighted regression, AWR; exponentially weighted imitation) |
| *joining* | using parts of different trips one after the other (papers: stitching; said once) |
| *one step of improvement*; q_beta | values of the notebook's writers, then one policy step (papers: one-step RL). "Step" here is not an environment step: say so once |
| *implied policy* | the policy whose value V is |
| *odds rule* | 3.4 |
| *joined* | a run whose policy from month 0 is worth the best, 2.288 |

Clash check: beta stays the behaviour policy, lambda the trace, *reach* and *carry* are not used as terms (carry is row 20's factor; as a plain verb it stays). `keep` is row 4's factor in code: the action is called `KEEP_BARREL` there, and "keep" only in the story. If this still disturbs, use *store*.
Worlds taken: press house, the fair, the barrel. For practice: three offers, radio kit.

## 10. What the pilots show and do not show

**Tables, barrel, 40 notebooks per size (seeds 100 to 139).** Share of notebooks joined from month 0, taking the policy's most likely action. Best of the settings tried in brackets: picked on these same notebooks, so too kind to every arm.

| Barrels | 100 | 300 | 1,000 | 3,000 |
|---|---:|---:|---:|---:|
| clone | 0 | 0 | 0 | 0 |
| best trips, six shares | 0 to 0.03 | 0 | 0 | 0 |
| one step of improvement, any sharpness | 0 | 0 | 0 | 0 |
| IQL 0.9, sharpness 1 to 30 | 0.07 to 0.15 | 0.05 to 0.12 | 0.05 to 0.33 | 0 to 0.35 |
| IQL 0.95 | 0.28 to 0.35 | 0.33 to 0.55 | 0.62 to 0.90 | 0.75 to 1 |
| IQL 0.99 | 0.42 to 0.60 | 0.60 to 0.88 | 0.88 to 1 | 1 |
| IQL 0.999 | 0.42 to 0.65 | 0.65 to 0.93 | 0.93 to 1 | 1 |
| any logged action | 0.45 | 0.60 | 0.93 | 1 |
| allowed actions, `min_share` 0.05 to 0.5 | 0.12 to 0.57 | 0.45 to **1** | 0.80 to 1 | 1 |
| five or more tries | 0.12 | **1** | 0.93 | 1 |
| CQL, c_cql 0.01 to 3 | 0 to 0.42 | 0 to 0.78 | 0 to 1 | 0 to 1 |

They show:
- one step of improvement never joins the seven steps, with any amount of data tried;
- length and size are two separate limits. From month 3 IQL at 0.8 joins in 0.35 to 0.62 of small notebooks and in 0.95 to 1 of large ones; from month 0 it joins in none of either;
- **a simple gate is as good or better here.** Allowed actions at 0.2 join in 40 of 40 notebooks of 300 barrels, the best IQL setting in 37. The page must be ready to say so. IQL's own selling point is not in a table: no model of the logged policy is needed and no action is ever looked up, which counts when actions are amounts;
- more lean did *not* hurt in this world, even at 0.999 (on the sail cart it can: below). What did hurt was a high *sharpness*: at 0.999 and 300 barrels, 0.93 joined at 1 and 0.65 at 30, because a low sharpness lets the logged share speak against lucky rare actions. "0.9 is worse than 0.999" is a finding about a seven-step join, not advice.
- The IQL paper gives another reason for not going to 1: a harder fit. Its later reader (Xu and others) states that in practice a larger tau may do worse. Both concern networks; we cite, we did not test it.

**Networks, barrel** (V, Q, policy: 1-32-32; Adam 3e-3; the whole notebook per update; rewards divided by 10; 1,000 barrels, 10 notebooks): learned V(0) after 1,000 updates: 0.83, 0.94, 1.13, 1.48, 2.14 against the table's 0.84, 0.94, 1.14, 1.50, 2.13 at the five levels 0.5 to 0.99. Joined: 0 of 10 at 0.5 and 0.7, 0 to 1 at 0.9, 0 to 8 at 0.95, 3 to 10 at 0.99, by sharpness. Much the same after 4,000 updates. So the two losses do find the table's answer in this small world. Ten notebooks, untuned, one input number: no claim about networks in general.

**Sail cart, tables, 20 notebooks each** (median normalised score):

| Notebook, hours | clone | allowed, `min_share` 0.3 | five or more tries | any logged action | IQL, sharpness 1: tau_V 0.5 / 0.9 / 0.999 | IQL, sharpness 10: 0.5 / 0.9 / 0.999 |
|---|---:|---:|---:|---:|---|---|
| careful, 500 | 54.8 | 49.5 | 53.2 | 43.7 | 53.1 / 51.8 / 51.3 | 44.1 / 44.3 / 44.1 |
| careful, 2,000 | 54.8 | 52.1 | 47.7 | 46.5 | 54.8 / 54.8 / 54.8 | 49.7 / 48.0 / 48.1 |
| careful, 8,000 | 54.8 | 54.8 | 53.3 | 53.3 | 54.8 / 54.8 / 54.8 | 54.8 / 54.8 / 54.8 |
| mixed, 500 | 61.1 | 70.6 | 68.2 | 38.2 | 68.2 / 70.1 / 69.0 | 64.0 / 45.8 / 39.5 |
| mixed, 2,000 | 60.2 | **94.8** | **95.1** | 19.8 | 72.3 / 77.4 / 76.9 | 72.6 / 41.0 / **29.0** |
| mixed, 8,000 | 56.1 | **99.6** | 74.9 | 37.0 | 88.3 / 85.9 / 80.0 | **97.4** / 66.2 / 46.9 |
| random, 500 | 4.7 | 26.9 | 15.2 | 22.9 | 18.6 / 20.4 / 22.2 | 22.1 / 20.9 / 17.8 |
| random, 2,000 | -2.1 | 59.1 | 48.1 | 56.2 | 43.4 / 51.4 / 52.6 | 46.0 / 53.4 / 52.7 |
| random, 8,000 | 0.5 | 89.0 | 87.9 | 89.0 | 67.0 / 76.2 / 87.3 | 61.5 / 84.4 / **89.0** |

They show, for these settings:
- on the mixed notebook of 2,000 hours a simple gate is far ahead: about 95 against 78 for the best of 32 settings of IQL and one-step improvement;
- **the notebook decides whether lean helps.** With 8,000 hours, random driver, lean carries IQL from 67 to 89, where the gate is too. Mixed driver, sharpness 10: lean takes it from 97 down to 47 (72.6 to 29.0 with 2,000 hours), towards the result of "any logged action" (37.0 and 19.8). At sharpness 1 the fall is small or absent. So lean and sharpness must be chosen together. That rarely tried actions are the cause is likely but not tested: the final plan has a test;
- on the careful notebook nothing beats the clone, as row 23 found.

They do not show: that IQL beats allowed actions or CQL anywhere; anything about amounts as actions (IQL's usual home); anything about online tuning; that a user without true values could choose these settings.

## 11. Claim ledger (read 25 December 2026)

| Claim | Source and part read | Limits |
|---|---|---|
| Losses (5), (6), (7); why a single lopsided fit is refused; Lemma 1 (bounded X), Lemma 2, theorem 3 (tau to 1, actions with logged share above 0); "spectrum" from SARSA to Q-learning; smaller of two; cap 100; settings 0.7 and 3, 0.9 and 10; rewards rescaled, AntMaze rewards less 1 | Kostrikov, Nair, Levine, *Offline RL with Implicit Q-Learning*, arXiv 2110.06169v1: text and appendices A to D in full, extracted text | Figures seen only as text. Theorems are for exact fits |
| Its Table 1, totals over tasks: locomotion v2 (nine tasks) clone 466.7, best tenth 666.2, one-step 684.6, TD3+BC 677.4, CQL 698.5, IQL 692.4; AntMaze v0 (six) 100.2, 134.2, 125.3, 163.8, 303.6, **378.0** | same. The extracted cells are shifted; the totals were checked by adding (each pair gives the printed total of both groups) | 10 seeds. So IQL's lead is on AntMaze, not on locomotion. **Use totals only, or look at the rendered page** |
| Its Table 2, before and after 1M online steps, sums: AntMaze AWAC 107.7 to 108.3, CQL 151.5 to 231.1, IQL 370.1 to 473.7; hand tasks 46.7 to 103.1, 31.5 to 9.9, 38.1 to 124.0 | same; sums recomputed. CQL's six printed AntMaze starts add to 149.2, not 151.5 | CQL there is the authors' rerun and starts lower than its own paper: they say so |
| One step beats iterating on most D4RL tasks tried; exception random data; needs a fairly good driver; many steps win with enough coverage; errors reused across steps | Brandfonbrener, Whitney, Ranganath, Bruna, *Offline RL Without Off-Policy Evaluation*, 2106.08909, through a page reader (HTML copy): sections 4, 6, 7, appendix A | **Not read in the text itself** (the PDF is over the reader's size limit): read before the page quotes numbers. It and IQL disagree in emphasis, not in fact: different data |
| Weighted cloning as the answer to "improve, but stay close in KL"; weight cap; fixed temperature | Peng, Kumar, Zhang, Levine, AWR, 1910.00177: sections 2 to 4, appendix settings | experiments not read |
| Weighted cloning with a learned Q for pre-training and going online; offline methods too careful to improve online; fitting a model of the mixed data gets worse | Nair, Gupta, Dalal, Levine, AWAC, 2006.09359v6: sections I to III, start of IV, VI, VII | appendices not read |
| The value belongs to an implied policy; weight abs(tau - 1(Q < V)); one bell curve fails; best of samples from a model of the data | Hansen-Estruch and others, IDQL, 2304.10573v2: sections 1 to 5 in part | results not used |
| IQL as a regularised problem; "larger tau may give a worse result" | Xu and others, 2303.15810v1: sections 1 to 4.3 in part | proofs and experiments not read |
| The policy step often matters more than the value fit; DDPG+BC at least as good as weighted cloning in 15 of 16 settings; exception named: AntMaze-large, where the value fit decides; weighted cloning stays inside the hull of logged amounts, uses few samples, overfits; online steps mostly repair states the notebook did not hold | Park, Frans, Levine, Kumar, *Is Value Learning Really the Main Bottleneck in Offline RL?*, 2406.09329v2: main text to 6.3 | appendices not read; their strong advice "always" is theirs |
| IQL improves slowly online; changing its temperature had little effect, five times as many updates did not raise where it ended, and a more aggressive policy step often made it lose what it had learned; Cal-QL 44 to 90, CQL 42 to 71, IQL 50 to 69 (averages, its Table 1) | Nakamoto and others, Cal-QL, 2303.05479: 4.1, 7, appendices C.4, E, Table 1 | by authors of a rival method; read partly |
| **One table, D4RL v2/v1, last policy, 4 seeds, before and after online:** AntMaze average IQL 56.29 to 78.50, CQL 48.38 to 95.58, Cal-QL 53.04 to 97.33, ReBRAC 79.99 to 78.87; Adroit cloned IQL 21.69 to 44.99, CQL -0.72 to 0.22, ReBRAC 20.33 to 93.03 | CORL, 2210.07105, Table 3 and section 4.2; IQL's averages and CQL's AntMaze start recomputed | the page's table for section 10 |
| Same source, offline only: nine Gym tasks best tenth 69.29, CQL 78.28, IQL 81.63 | CORL Table 1, row 23's reading | same table only |

Seen as an abstract only, further reading at most: Ball and others, *Efficient Online RL with Offline Data*, 2302.02948.

**Going online, by hand (ours, exact).** 1,000 old lines "juice, sell" and n new lines "juice, ferment". For V(juice) to pass 2.5 at tau_V 0.9 needs 112 new lines; ten new lines give 0.41 at 0.9 and 0.11 at 0.7. A leaning mean over old and new lines together moves only as the shares move. This shows one way to be slow. It is not offered as the reason for the published results; Cal-QL's own tests point at the policy step.
Also exact: a weighted clone in a table gives an action with share 0 no chance, so by itself it never tries it online. The authors add a little random noise to the policy on the hand tasks.

**Two full treatments compared** (skill rule): the IQL paper (lopsided fit first, then the limit) and IDQL (implied policy first). We take the paper's order and IDQL's meaning. AWR and AWAC give the policy step.

**Real data.** The candidate is D4RL (AntMaze, where joining matters). Not used: the files and the simulator are not on this machine, downloads are not allowed, and one run takes 1M updates. The page uses published tables for it and says that our worlds are made up.

## 12. Open points for the design reviewer

1. **Allowed actions tie or win in the pilots:** on the barrel, and clearly on the mixed sail notebook (95 against 78 with 2,000 hours). Recommended: keep both, and say it. The lesson's claim is what the method *does* (3.3, 3.4, 3.7), not that it wins.
2. **The odds rule** as a visible core sentence with a deeper proof. Recommended yes: it answers "what is this V?", which the paper leaves open. Please check the proof.
3. Names: tau_V, c_adv / *sharpness*, u_i, u_max, *joining*, *lean*, *odds rule*.
4. The action name *keep* in the barrel beside row 4's `keep` factor and row 7's *keeps*. Alternative: *store*.
5. The barrel's fairs (three equal lucky actions) were built in on purpose so that luck can hurt. Disclosed on the page. The share 0.35 of *keep* was chosen so that the commonest action is not the best one.
6. The sail cart needs row 23's shipped files. If they are late: drop world C (one paragraph), nothing else depends on it.
7. Networks: 20 fresh notebooks on the barrel only. Enough? A test with amounts as actions, where IQL's real advantage lies, would need a new world and more time. Recommended: no; say on the page that it was not tested.

## 13. Corrected final run plan (stage 2; written 25 December 2026, before any final run)

This replaces the plan of stage 1, after the design review. **Seen beforehand, and said on the page:** pilots on seeds 100 to 139 narrowed the grids, and the design reviewer tried two arms on 100 notebooks of their own. The world is unchanged since the pilots. The programs are rewritten, with a new notebook generator, so all notebooks are new.

**Fixed.** World: the barrel. Tables solved to a change below 1e-12. Policy = most likely action, first in the order sell, store, fairs on a tie. Scores exact. All arms share each notebook. A month without lines takes the commonest action of the notebook; such months are counted.

**Sizes.** 100, 200, 300 and 1,000 barrels are compared. 3,000 is run only to see whether the joining arms agree.

**Arms, six settings each**, in this order:
- clone: no setting;
- best trips: share 0.02, 0.05, 0.1, 0.2, 0.3, 0.5 (a month with no line left takes the clone's action);
- one step of improvement (tau_V 0.5): sharpness 0.3, 1, 3, 10, 30, 100;
- IQL: tau_V 0.99, 0.999 by sharpness 0.3, 1, 3;
- allowed actions: `min_share` 0.05, 0.1, 0.15, 0.2, 0.3, 0.5;
- CQL: c_cql 0.01, 0.03, 0.1, 0.3, 0.5, 1; best logged action under its Q.

**Tuning.** Seeds 200 to 299, each size apart. Most joined; tie: higher mean value; tie: first in the order. Edge rule for every arm: if the winner stands at an edge of a grid, one more value beyond that edge is tried, once (0.01 or 0.7; 0.1 or 300; 0.9999, 0.1 or 10; 0.02 or 0.7; 0.003 or 3). It uses true values that a real user does not have.

**Fresh notebooks.** Seeds 1000 to 1099, one setting per arm and size.

**Numbers.** *Joined*: worth 2.288 from month 0. *Works*: joined in at least 90 of 100. *X beats Y*: at least 10 more of the same 100 notebooks and the 95% bootstrap interval of the paired difference above 0. Beside every count: its 95% interval (exact binomial), and the mean exact value from month 0 with a bootstrap interval. An arm with 95 or more is *at the ceiling*: nothing can beat it there by 10.

| Outcome at a size | Sentence allowed |
|---|---|
| IQL beats the gate | "In this world, with N barrels, IQL joined in X more of 100 notebooks (interval)." |
| the gate or CQL beats IQL | "With N barrels a simple gate on the logged actions did better." Then: "'Needs no list of allowed actions' is a property of the method, not a gain we measured." |
| neither | "Not settled with 100 notebooks", with the interval |
| the same policy everywhere | "The same policy in every notebook" |
| no arm works at 100 | "With 100 barrels no method reached 90 of 100" |
| one step joins somewhere | reported, with the number |
| mean value and joined disagree | both are reported |

**Second run, the dial on fresh notebooks:** tau_V 0.5, 0.6, 0.7, 0.8, 0.9, 0.95, 0.99, 0.999 by sharpness 0.3, 1, 3, 10, 30 at the five sizes; share that stores to the end from months 0, 3 and 5. Labelled "all settings, none chosen".

**Third run, sharpness and luck:** tau_V 0.999, sharpness 1 and 30, 300 barrels, the logged averages against the true averages for the same logged pairs. If at least 95 of 100 join at both sharpnesses with true averages: "With the true averages the difference disappears; the higher sharpness was misled by averages that are high by chance." If not: "The cause was not found."
Could it come out otherwise? Yes: a notebook whose *store* line is missing in some month cannot join with true averages either, and 0.999 with a low sharpness could still lose to the logged shares.

**Fourth run, one fit or two:** fresh notebooks of 3,000 barrels, tau_V 0.9 and 0.99, greedy choice in month 0: how many go to a fair, what is claimed, what is received.

**Fifth run, cut lines:** 3,000 barrels, 20% of the stored barrels cut, tau_V 0.99, sharpness 1: value kept, or the cut stored as an end.

**Networks:** `iql.py` itself, 1,000 barrels, rewards divided by 10, tau_V 0.5, 0.9, 0.99, sharpness 3 per unit of pay, seeds 1000 to 1019. Steps and batch fixed on seeds 100 to 102 by one question only: does V(0) stop moving? Reported: joined, V(0) minus the table's, and the same two numbers for the untrained networks. Not a comparison of methods.

**Sail cart, last, only with row 23's final files.** Mixed, random and careful notebooks, 2,000 and 8,000 hours. Arms with six settings: best trips, one step (tau_V 0.5), allowed actions, CQL as in row 23's grids; IQL tau_V 0.6, 0.9, 0.99 by sharpness 1 and 10. Edge rule for all. Tuning seeds 200 to 219 by median score, fresh seeds 3000 to 3019. X beats Y: at least 10 points and the interval of the paired difference above 0.
*Four versions* of each mixed notebook, sharpness 10, tau_V 0.5, 0.9, 0.999: as it is; true averages for every logged pair; pairs with fewer than five tries out; as many random lines out. If the fall from 0.5 to 0.999 is at least 10 points as it is, and below 5 with true averages: "With the true averages the fall disappears. A strong lean and a high sharpness pick actions whose logged average is high by chance." The other two versions are reported beside it. Otherwise no cause is named.

**Never:** "IQL is better than CQL"; "a high tau_V picks luck" as a general sentence; anything about amounts as actions.

**Added before any cart run (25 December, 02:10).** Row 23's `sail_cart.py` and `make_notebooks.py` have not changed since 01:06 and its own final runs use them, so they are copied unchanged; `test_iql.py` and the last check compare the copies again. CQL on tables takes c_cql 0.01, 0.03, 0.1, 0.3, 1, 3 (row 23's three values belong to networks), beyond the edges 0.003 or 10. IQL beyond the edges: tau_V 0.55 or 0.999, sharpness 0.3 or 30. Summary: the median over 20 notebooks with a bootstrap interval over notebooks. Lines out for the fourth version are drawn with the notebook's seed.
**Networks, fixed 25 December 02:10, before the final runs.** Pilot on seeds 100 and 101 (seed 102 still running), 8,000 updates watched every 1,000: from 3,000 updates on V(0) wanders by up to about 0.2 around the table's value without a trend, at all three levels. So 3,000 updates of 256 lines. Untrained V(0) was 2.15 and -1.12 there: a single untrained network can sit near the best value by chance, so the untrained control is needed. Its policies joined in none of the pilot's cases.

## 14. How the 14 required changes were resolved

| # | Where | What |
|---|---|---|
| 1 | section 4 | "whose largest factor is at most tau_V/(1 - tau_V) times the smallest"; the missing line (c = largest / tau); three conditions; label as asked; "per state, not per trip"; below 0.5 the lowest value; source quoted through 1911.03245 and said so; `odds_rule.py` |
| 2 | section 7, dial drawing | 0.5 drawn as "the writers' own value"; the two bars that end below it are named in the text |
| 3 | `cart.py versions`, section 9 | the four versions with the rule of section 13 |
| 4 | section 9 | sizes 100, 200, 300, 1,000 compared; 3,000 only for agreement; ceiling sizes named beside the drawing |
| 5 | `compare.py`, `cart.py` | sharpness 0.3 in the grid; on the cart tau_V 0.6, 0.9, 0.99 by 1 and 10; edge rule for every arm; tau_V 0.5 only as one step |
| 6 | section 7 | "In this notebook, every further step ..."; lab C moves the share of store |
| 7 | section 4 | said at once, in the paragraph that introduces the implied policy; again in section 6 |
| 8 | section 10 | the three sentences beside the published table |
| 9 | sections 11 and 12 | one linked clause for row 25, no result; row 26 for cloning in full |
| 10 | section 9 | limits beside the grid; the cause only through the run with true averages |
| 11 | section 9 table | mean exact value from month 0 beside "joined" |
| 12 | sections 10, references | one-step RL read in the text (main part); released code opened in the files; totals only from Table 1; Cal-QL and Park "read in part"; Xu and others not used on the page |
| 13 | section 10 | "It does not explain the published results that follow" in the same paragraph; IQL's own sum in prose, CORL in its own table |
| 14 | practice 3 and 7 | numbers fixed; `practice_check.py`, `check_practice_code.py`; which methods can be hurt is said |

Also: the false join ends section 3; row 11's contrast (spread over returns, over actions) is in the body of section 2; optional points: 0.5 drawn on the dial, V(0) = 2.05 beside 2.29.
**One wording differs from the review:** "did as well or better" became "in none of our comparisons did IQL beat it", because at 100 barrels the difference is not settled, and the module's rules forbid "level with" for such an interval.

## 15. Outcome of the final runs (25 December)

All runs of section 13 were done as planned; no arm, setting or size was added after a result. Sentences used, with the rule that allowed them:
- 100 and 200 barrels: neither gate nor IQL passes the rule (-10, interval -20 to +1; -5, interval -15 to +5): "not settled". 300: -6 (-12 to 0), gate at the ceiling (95). 1,000 and 3,000: both 100.
- CQL is behind the gate by 13, 34 and 24 at 100, 200 and 300, every interval below 0. Said for this world and these settings only.
- True averages at 300 barrels, 0.999: 95 at sharpness 1, 100 at 30; so "with the true averages the disadvantage disappears". The rule's second clause ("the higher sharpness was misled by averages that are high by chance") is used.
- Cart, mixed 2,000 hours: the gate beats IQL (-10.4, interval -14.0 to -5.8), so the sentence "a property of the method, not a gain we measured" is on the page. Random 8,000: IQL beats one step by 22.8 (17.6 to 25.9).
- Cart, four versions: falls of 41.0 and 46.5 as is, 0.0 with true averages: the allowed sentence is used. With rare pairs out 14.6 points of the fall remain at 8,000 hours; the page says so.
- Best trips at 300, 1,000 and 3,000 barrels: its share won the tuning by one or two notebooks joined by luck, and its mean value is worse than that of larger shares. Said on the page for 1,000.
Changed after the results: only page wording, the sentence on the share of "store" in lab C (it had claimed that more is always easier; false above 0.85 at level 0.9), and one more test.

## 16. Second batch, planned after closure round 1 (25 December, written before the run)

**Why.** The reviewer ran 300 other notebooks per size (seeds 20000 to 20299), IQL at (0.999, 1) against the gate at 0.2: gate minus IQL 1.7 (-5.0 to 8.3), 14.7 (9.3 to 20.0), 5.7 (2.3 to 9.0) points at 100, 200, 300 barrels. We ship our own run on seeds that nobody has used: 30000 to 30299, same two settings at every size, `more_notebooks.py`.
**Already seen:** all results of section 15 and the reviewer's numbers. Sharpness 1 at 100 barrels was chosen after the results (there it joins 67 like the gate; the tuned setting was sharpness 3, by one practice notebook).
**Rule and sentences.** As before: X beats Y with at least 10 of 100 more and the interval above 0. Passed: "the gate did better". Interval above 0 but less than 10: "the gate was ahead by ..., less than the 10 we had asked for". Interval holds 0: "not settled". The page says that this batch was added after the review. Both batches are shown; they are not pooled.
**Result.** Seeds 30000: gate minus IQL 5.3 (-0.3 to 10.7), 17.0 (12.3 to 22.0), 12.0 (8.0 to 16.0) points at 100, 200, 300. The gate joined 95% at 200 barrels against 87 and 88 of 100 before, so the programs were checked: the saved policies come out again, and two more batches were drawn (20000, the reviewer's seeds, and 40000). They give 92.3 and 92.7: chance. Having seen them, we ship all three (20000: 1.7, 14.7, 5.7; 40000: 6.7, 12.7, 13.3), not pooled and not selected. By the rule: 200 "the gate did better" in every batch; 300 ahead in every batch, at least 10 in two; 100 not settled. This departs from "one batch" above.
