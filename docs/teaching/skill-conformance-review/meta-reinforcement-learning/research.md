# Meta-Reinforcement Learning: stage 1 design

Topic id `meta-reinforcement-learning`, title "Meta-Reinforcement Learning", section "Agents That Adapt", level advanced. 26 December 2026. Research and small pilots only; no other repository file was touched. Our numbers come from the pilot programs named in section 5; paper numbers are in the claim ledger. There is no topic note for this id.

## 1. The question and its answer

**Question.** An agent has learned many related jobs. On a new job it does not know which one it has got. How should it spend its first tries, and how is that learned?

**Answer in plain words.** Judge a first try by what it does for the tries after it, not only by its own reward. If there is enough time left, it can pay to do something that is the best policy of *no* job, only because it tells you which job you have. On a small family this can be worked out exactly. If the family is not written down, an agent can learn it from past jobs, provided its training pays the first tries for the later ones, and provided its way of adapting can use what the first tries show. A policy-gradient step hears pay minus a base, times the slope of the choices that were made in the places seen. A look that leaves the same record on every lake cannot tell it anything; a look that is seen, and whose choices share numbers with the later choice, can. (Corrected after the review; the first text said that a step hears only reward.) On our step-by-step lake the learner was not shown the birds, and trying the past bays in turn beats it. What practice on past lakes does buy there is a start that knows the way and spreads its first tries well: far better than learning from nothing for the first two dozen mornings, and useless on a lake whose bay no past lake had.

**Opening (visible paragraph, no heading above it).** You go fishing. Every year you rent a hut on another lake, for four mornings. From the jetty you can row to five bays, and the fish stand in just one of them. A morning is long enough for one bay, not for two. In two of the six lakes you know, it was the north bay; in the other four, a different bay each time. There is also a hill with a lookout. From up there you see over which bay the birds circle, and that is where the fish are. But the climb costs the whole morning. What do you do on the first morning? And could an agent that has only fished on many lakes find out by itself? (In advance: on these lakes simple plans win. Climbing first is best, and trying the bays in turn also beats the gradient learner that we will train. We use them to see what it has learned.)

**After the page the reader can** say what may differ inside a family of MDPs and when each difference shows; score a trial and compute when looking first pays; take one policy-gradient step by hand and say what it cannot hear; name the two ways in which a start influences the later return, and say when leaving one out matters; place memory, gradient steps and beliefs on one map; read a meta-RL result: first episode apart, near and far tasks, rivals with the same steps.

**Prerequisites (exact titles).** "Meta-Learning Problem Formulation"; "MAML (Model-Agnostic Meta-Learning)"; "MDPs, Bellman Equations & Dynamic Programming"; "Policy Gradient Methods (REINFORCE, A2C)"; "Exploration vs Exploitation (ε-greedy, UCB, Thompson Sampling)". Helpful: "Partial Observability, Belief States & Recurrent Policies".

## 2. The world: a new lake every year

| In the world | In the theory |
| --- | --- |
| one lake | one task T_i, an MDP |
| four mornings on it (the *holiday*) | the trial |
| one morning, four half hours | one RL episode of 4 steps |
| jetty, five waters, five bays, lookout (a sixth bay exists, never used in the past) | states |
| at the jetty: row towards a bay, or climb; on the water: row on or drift; in the bay: cast or drift | actions |
| each cast in the right bay: one fish | reward. Right bay: 2 fish a morning, otherwise 0 |
| which bay holds the fish | what differs inside the family: the reward |

Shares over past lakes: north 2/6, four other bays 1/6 each. Certain moves, certain fish. The climb gives 0 fish in every lake.

**Second lake type, "two bays and a reed bed"** (section 5 of the page, the control built to need the credit term). Fish west or east, half of the lakes each; even in the right bay they bite only on half of the mornings (2 fish then). The reed bed always gives small fry: 1 in west lakes, 0 in east lakes. So the reeds tell you the lake for sure. (The first text said that they are never the best place later. That was false: in west lakes they were as good as the west bay. In the third version the fish bite on three of four mornings, and the reeds are best nowhere.) **It was built for this purpose, and the page says so.**

Both checked against the taken worlds in sm-terms.md and rl-terms.md: no lake, angler or lookout there. Row 23's sail cart runs on a dry lake, row 21's pond has a duck; neither is used here.

## 3. The story, section by section

| # | Section | Need for it | What the reader gets | Bridge |
| --- | --- | --- | --- | --- |
| 1 | Another lake, another MDP | say what is new against one MDP | family of MDPs; three small drawings: the start differs (seen before the first move), the moves differ (rudder ropes crossed: seen after one stroke), the reward differs (seen only on the spot, or from the hill) | what differs decides how dear it is to find out. How dear is it here? |
| 2 | Four mornings | first tries can be judged only over the whole holiday | trial; score = all mornings, or only the later ones; three plans by hand; "climbing is the best plan on *no* lake you know"; lab 1 | nobody wrote the family down for the agent. How could a new lake change what it does? |
| 3 | Three ways to let a lake change you | one map before one road | notes in a memory (link M25), a step on the weights (here), a belief about which lake it is (link M26); what each keeps, what it can hear | take the middle road: the reader knows MAML and policy gradients |
| 4 | One step on a new lake | the mechanism | D^adapt = mornings with pi_theta, one policy-gradient step, pi_phi; one step by hand for three first mornings; three cases of a climb: nothing seen, seen but with numbers of its own, seen and with shared numbers (arm F); lab 2 | the step uses what the first mornings brought. Who teaches the start to bring something useful? |
| 5 | Who pays the first tries? | the core idea of the estimator | two ways from start to later fish: through the step, and through what the first mornings happened to see. MAML as first programmed leaves out the second (E-MAML, ProMP). On our lakes it hardly matters, and why (deeper: exact identity); at the reed bed it decides everything; the reason tested by an arm that is always sent to the reeds; lab 3 | now train it step by step and put it beside everybody else |
| 6 | The honest table | rivals with the same mornings | table; what the start contributes, taken apart; why "in turn" wins (no bay twice) | all these lakes were like the old ones. And if not? |
| 7 | How to read a score | evaluation | first morning apart; near and far lakes, curves over 36 mornings; the published benchmarks | choose |
| 8 | What to do on the first morning | answer | the opening answered; closing table | practice |

The names MAML for policies, E-MAML, ProMP come after the reader has built the part.

## 4. Derivations and exact numbers

**Three plans by hand (E mornings, fish).** North always: 2E/3. In turn, north first: a lake whose bay is k-th on the list costs k - 1 mornings, mean lost (0·2 + 1 + 2 + 3 + 4)/6 = 5/3 for E at least 4. Climb first: always exactly one morning lost, 2(E - 1).

| Mornings | north always | in turn | climb first | best plan (exact, over which bays are still possible) |
| --- | --- | --- | --- | --- |
| 1 | .667 | .667 | 0 | .667, north |
| 2 | 1.333 | 1.667 | 2 | 2, climb |
| 3 | 2 | 3 | 4 | 4, climb |
| 4 | 2.667 | 4.667 | 6 | 6, climb |

With a stronger favourite (shares 5:1:1:1:1) the best plan fishes in the favourite bay first and climbs only after an empty morning (lab 1 shows this). Conditions: the family is known, one bay a morning, certain fish.

**One step at the jetty.** Chance pi(a), score of a morning G (fish), reference base (one learned number): logit change = alpha (G - base)(e_a - pi). Start .30 north, .15 for each other bay, .10 lookout; alpha = 4, base = 1:

| First morning | north | the bay tried | each other bay | lookout |
| --- | --- | --- | --- | --- |
| north, nothing | .014 | (north) | .217 | .118 |
| east, 2 fish | .018 | .917 | .017 | .014 |
| climb, 0 fish | .476 | | .131 | .001 |

The last row is the same on all lakes. It learned "do not climb", not "go where the birds are". This holds here because the climb leaves the same record on every lake: same places seen, same choices, same pay. It is not a property of the method: with the birds in view and shared numbers the step differs from lake to lake (arm F). (Corrected after the review.)

**Two ways from the start to the later fish.** With tries D drawn from pi_theta, phi = theta + alpha g(theta, D), F_i the return of a policy on task i, J = E_i sum_D P_theta(D) F_i(phi(theta, D)). Product rule:
- through the step: E[(I + alpha times the slope of g in theta) times the slope of F_i at phi]
- through the tries: E[F_i(phi) times the slope of log P_theta(D)].
Conditions: every try has a chance above 0; F differentiable; finite rewards. The second is the policy gradient that pays the first tries with the later return. If the mornings themselves count too, each morning is paid for its own fish and all later fish.

**Why it hardly matters on the lakes (deeper).** Take base = 0 and a very large alpha. An empty-handed set of tries leaves the policy alone; fish lock it on the right bay. With n tries and start chance p for the right bay, V = 2(1 - (1-p)^(n+1)): the counted morning is just one more draw. Slope in p: 2(n+1)(1-p)^n with the second way, 2(1-p)^n without. On every lake exactly n+1 times smaller, so the average over lakes has the same direction and the same resting places. In plain words: here a good place to learn is a good place to be. With a learned base the identity no longer holds exactly; the pilot shows a small gap.

**A ceiling for tries drawn at once.** n free mornings drawn independently, then the found bay, or else the likeliest untried one: 1.000, 1.267, 1.480 fish on the counted morning for n = 1, 2, 3 (searched over the north share in steps of .01, other bays equal; best share .2 for n = 2, 3; said as a search). In turn, never the same bay twice: 1.000, 1.333, 1.667 (exact). Climb: 2.

**Reed bed, exact.** West every time .5; stay after fish, else change .75; reeds first and then the right bay 1.0. That one-line rule equals the best trained runs and stands beside them.

## 5. Pilots (small.sh, one thread; about 8.5 processor minutes)

Programs in scratchpad/meta-rl. The slopes of `lake.py`, `batch.py` and `net.py` were checked against finite differences (largest difference below 1e-10); `steps.py` was not at that time (corrected after the review; checked since).

**P1 (`lake.py`, `p1.py`, exact sums, no drawing).** One choice a morning, a step after *each* morning, 3 mornings, all counted, 10 starts. The gradient learner gets 2.996, in turn 3.000, climb first 4. The step size grows to about 1,200. Its choices are the list "north, then another, then another". That is without paid credit for later mornings; with it 2.969 on average (one of 10 starts at 2.771), and 2.997 for a version that also learns a fixed shift after the first morning.

**First try at a control, dropped, and to be said on the page if the reed bed is called "built".** Reeds that pay a different small amount in each of five lake kinds, with a plain table: all arms stayed at 1.0 to 1.2 of 2 (`p2.py`). (The first text gave a reason, "a plain table cannot do it". It is false in general: the reviewer built a table with base 1 that reaches .995 of 1 in the second reed bed.)

**P2 (`batch.py`, `p3.py`, exact).** n tries at once, one step, one counted morning, 10 starts, best of 6 settings per arm.

| n | base | without credit | with credit | ceiling for draws at once |
| --- | --- | --- | --- | --- |
| 1 | learned | .998 | 1.000 | 1.000 |
| 2 | learned | 1.255 | 1.266 | 1.267 |
| 1 / 2 | fixed at 0 | .815 / 1.037 | .815 / 1.037 | |

The last row is the identity at work. n = 3 with a learned base was not finished (time limit).

**P3 (`net.py`, `forced.py`, exact), reed bed, two-layer policy (3 + 6 + 2 weights, step size and base learned), one try, one step, one counted morning, 40 starts, 1,000 outer steps, best of 6 settings.**

| Arm | mean (best possible 1.0) | runs above .975 | first try at the reeds |
| --- | --- | --- | --- |
| without credit | .841 | 0 of 40 | .36 |
| without credit, pushed to keep trying (entropy .1) | .833 | 0 of 40 | .33 |
| with credit | .997 | 39 of 40 | .99 |
| without credit, always *sent* to the reeds | 1.000 | 40 of 40 | 1 |

The last arm keeps everything but the reason: once somebody sends the agent to the reeds, the missing term is not missed.

**P4 (`steps.py`), the whole lake step by step.** Table with a row for each place, all rows adapted, three free mornings, one step, one counted morning; 60 lakes per outer step, 400 outer steps, 10 runs; counted morning exact, 2,000 new lakes.

| Policy on the 4th morning (2 = best) | fish |
| --- | --- |
| climb, then go there | 2.000 |
| past bays in turn | 1.667 |
| MAML with credit, best of 4 settings | 1.463 (1.41 to 1.50) |
| MAML without credit, best of 4 settings | 1.436 (1.41 to 1.47) |
| way known, choice even, best step | .989 |
| one policy for all, then its best step | .956 |
| one policy for all | .67 |
| from nothing, best step | .366 |

From a starting step size of 3 the arm without credit falls to .76 to .81, the arm with credit stays at 1.43 to 1.45. The chosen starting step .3 is the lowest of the list, and three rivals' best steps are the highest of theirs: all lists get wider in the final search.

**P5 (`longrun.py`), going on: three mornings and a step, twelve times; 5 runs.** Near lakes: MAML 1.47 after 3 mornings, 1.80 after 36; from nothing (step 3, base .1) .30, then level at about 27 mornings (1.77) and ahead at 36 (1.90). Far lakes (sixth bay): MAML 0.00 at every point, from nothing 1.90 after 36.

## 6. Final experiments, fixed before the runs

Seeds: tuning 0 to 9; finals start at 100. All runs are kept and shown. Interval: 95% t interval of the difference of paired runs. Counts with Wilson intervals.

| | Runs | Settings searched, the same list for all trained arms | Success, written now | What could come out otherwise |
| --- | --- | --- | --- | --- |
| A. exact, at the jetty: n = 1, 2, 3; with and without credit; base learned and 0 | 10 | starting step .03, .1, .3, 1, 3, 30; outer rate .03, .1 (n = 3: the best two of n = 2) | none: a description. "Hardly matters" is written only if the gap is below .05 fish at every n | the gap may grow with n |
| B. reed bed, four arms, 1,000 steps, and 3,000 for the losing arms | 40 | as A | credit: at least 36 of 40; without: at most 10 of 40; sent: at least 36 | longer training may rescue the arm without credit; then the page says "sooner", not "only" |
| C. whole lake: MAML with and without credit, one policy for all, way known, from nothing, in turn, climb; 1,200 outer steps, checked at 3,600 | 20 (10 at 3,600) | as A; rivals' step .1 to 3,000 and base 0 to 1.9 on tuning lakes | MAML above "from nothing" by at least .5; no success line against in turn (pilot: MAML loses) | credit may gain clearly at more tries |
| D. twelve rounds, near and far, with MAML also mixed with 10% even choice at the jetty | 20 | from C | none. The mix tests the reason for the 0 on far lakes: a chance of nearly 0 at the start | the mix may cost much on near lakes |
| E. a step after every morning, 4 mornings, all counted | 5 | two best of A | within .05 of in turn (4.667) | may stick below |

Estimated 8 to 10 processor minutes (P4: 7 s for 10 runs of 400 steps; P3: 3 s for 40 runs). With the pilots 17 to 19 of 25. Stop and ask at 20. If time is short, E goes first, then the 3,600-step check of C is cut to 5 runs, and the page names the length.

## 7. Drawings and labs

**Drawings.** (1) The lake from above: jetty, waters, five bays, hill, birds; the four half hours of a morning marked along one trip. (2) Three small lakes: start, moves, reward differ; a mark where you find out. (3) The holiday as a strip: six past lakes by four mornings, for each plan, fish or empty. (4) The three ways to adapt: what is kept from the first mornings, what stays fixed. (5) From start to later fish: two arrows forward (tries, step) and two slopes back, one of them dashed (left out in the first MAML programs). (6) Reed bed: three lines, logit against pay at the reeds, for one trained run; at pay 1 west is on top, at pay 0 east, before the step the reeds. (7) All runs of C as dots, rivals as lines. (8) Curves of D, near and far.

**Labs (all play at once).**
- *Which first morning?* Mornings 1 to 8, north's share. Shows the strip and the fish of the three plans and the best plan, computed on the page.
- *One step.* Choose what the first morning was (six choices) and which bay holds the fish; step size. Shows chances before and after. The lookout gives the same picture on every lake.
- *Who pays the first try?* Reed bed: with credit, without, sent to the reeds. A slider over outer steps; the page trains the 11 weights itself. Shows the chance of trying the reeds and the later fish.

## 8. Practice (none answered in the body)

1. A caretaker's fuse boxes: five boxes with shares 4:2:2:1:1, a plan in the porter's lodge that costs one visit. From how many visits on is it worth fetching? (Checked: in turn 1.8 of 3 against 2; a tie at 2 visits.)
2. One step by hand with three choices, another reference; which later choice does an empty try favour?
3. A table of tries, own pay and later pay: work out the push on each first try, with and without credit.
4. A report shows only the score after adaptation, 92% of the best. Its first episode has 90%. What do you ask? (Read against the first try.)
5. Which differs: start, moves or reward? Four small families; when does the agent find out?
6. The climb costs two mornings. From how many mornings on does climbing first pay? (Checked for 1 to 7 mornings: never. In turn loses 5/3 mornings on average, the climb 2.) What would the shares have to look like for it to pay?
7. Your robot was meta-trained on ten drawers; the eleventh opens sideways. Plan the test: near, far, rivals, first episode, steps.
8. Choose a way to adapt for four jobs.

## 9. Overlaps

| Idea | Taught there | Reminded here | New here |
| --- | --- | --- | --- |
| MDP, return, policy | MDPs lesson | one sentence | a family of them, what may differ |
| score, REINFORCE, baseline, entropy push | Policy Gradient Methods | the logit rule, one line | the step as a learner on a new task; what it cannot hear |
| inner and outer step, slope through a step | MAML lesson | one line | the tries depend on the start: the second way |
| memory over a trial, scored over the whole stay, one test in a bandit | Recurrent Meta-Learners | a row of the map | looking first when it is no task's best policy; several steps an episode |
| belief, Thompson sampling, Bayes-adaptive exploration | Partial Observability; Exploration; PEARL/VariBAD lesson (planned; no design exists yet) | a row of the map; "climbing is no lake's best policy" in one sentence | left to M26: why drawing a task and acting on it never climbs |
| reward versions and the five test tasks of Meta-World | Meta-Learning Benchmarks | link | before/after gap and "maximum over training" in its table |
| near and far tasks, reporting in general | evaluation lesson (planned) | | the RL side: first episode, steps in the world |

## 10. Symbols and words

As in sm-terms.md and rl-terms.md: theta, phi_i, alpha, D_i^adapt, D_i^eval, pi_theta, G, A_t, R_{t+1}. New here: `base` one learned number subtracted from a morning's fish (b is a belief); n, number of free mornings (M24 only; not an n-step return); E, mornings of a holiday, only in the table of section 2; F_i(phi), expected return of policy phi on task i. Words: *holiday* = the papers' trial (M25: *stay*); *morning* = RL episode; *free* and *counted* mornings; *the way through the step* / *the way through the tries*; *credit* = the first tries are paid for later fish; *in turn*; *near* / *far* lakes.

## 11. Claim ledger (all read on 26 December 2026)

Read as text taken from the PDF of the arXiv version named; "page seen" means the page was also looked at as a picture.

| Claim | Source and place | How read |
| --- | --- | --- |
| Any aspect of the MDP may change across tasks; K rollouts for adaptation, then new samples from the adapted policy; REINFORCE inside, TRPO outside; baseline fitted for each task | Finn, Abbeel, Levine 2017, arXiv 1703.03400, sections 3.2 and 5.3 | text |
| 2D navigation trained for one update from 20 trajectories, tested with up to 4 updates of 40; compared with pretraining on all tasks, random start and an oracle told the goal; pretraining sometimes worse than a random start | same, 5.3 | text |
| Second term pays the first samples with the later return; the first term is "precisely the original MAML algorithm"; the authors call the exploration reading "an open question" | Stadie et al. 2018, arXiv 1803.01118v2, section 3.1, eq. 4 | text |
| Krazy World: E-MAML faster, MAML reaches comparable final performance; mazes: RL² and E-RL² better than both MAML versions | same, 4.3 | text |
| Two objectives: formulation I puts the average over the tries inside the step (MAML's own text), formulation II outside it (E-MAML). Formulation I credits single choices, not the whole set (corrected after the review). In MAML as first programmed the pre-update term does not appear, because automatic differentiation of the usual surrogate gives a biased Hessian; "MAML is theoretically sound" | Rothfuss et al. 2019, arXiv 1810.06784v4, sections 4 and 5, eqs. 1 to 6, footnote 1 | text |
| Their low-variance estimator is itself biased, on purpose; curves are means of at least three seeds; four-corner task: MAML fails, E-MAML nearly, theirs solves it | same, eqs. 9 and 10, sections 7 and 7.3 | text |
| MAML adapts from reward; a learned advantage lets it adapt without reward, and a learned offset separates the policy that gathers from the one that is adapted | Yang et al. 2019, arXiv 1903.01063, abstract and introduction | text |
| Trial = several episodes on one MDP; free exploration episodes or every step counted; the two goals lead to different exploration | Beck et al. (survey, v4 2025), arXiv 2301.08028, section 2.2, eq. 2.3 | text |
| Average returns, rounded to hundreds (taken by the survey from Zintgraf et al. 2021): RL² after one episode 1,200 / 1,200 / 0 / 300 on Ant-Dir, Cheetah-Dir, Cheetah-Vel, Walker; E-MAML in its first episode 300 / 0 / -200 / 200, after 19 episodes of adaptation 300 / 300 / -100 / 200. The survey says the one-episode setting favours memory | same, Table 3.3, book page 278 | page seen |
| Gradient learners keep their guarantee of ordinary policy gradient outside the family, but in practice generalise worse on some environments, above all with sparse reward | same, section 3.1 and Figure 3.2 | text |
| Learning to look needs good use of what was seen, and the other way round ("chicken-and-egg"); Thompson sampling cannot represent exploration that differs from acting on some task | Liu et al. 2021 (DREAM), arXiv 2008.02790, abstract and section 2 | text |
| ML10 = 10 training and 5 test tasks. Success on the test tasks: MAML 31.6%, RL² 35.8%, PEARL 13%; on the training tasks 44.4%, 86.9%, 23.2%. "Average **maximum** success rate", 10 seeds. The running text swaps MAML and RL² | Yu et al., arXiv 1910.10897v2, Table 1 and section 5 | page seen |
| Later re-run: "statistically no difference" between MAML with either reward version and RL² with the second one | McLean et al. 2025, arXiv 2505.11289v2, section 5.2 and Figure 3 (IQM of the test success rate; ML10 curves between about .2 and .4 with wide bands) | text, page seen |
| Pretraining on all tasks and fine-tuning does as well as or better than Reptile, PEARL and RL² when test tasks are really different (Procgen, RLBench, Atari; 5 or 10 seeds). On Atari, training from scratch is competitive | Mandi, Abbeel, James, arXiv 2206.03271v2, abstract, Figures 4, 6, 8 | text, pages seen: Figure 4 Procgen Coinrun 5 seeds, 20 held-out levels; Figure 6 RLBench 5 seeds, PEARL lowest; Figure 8 Atari 10 seeds, from scratch about level with multi-task at 100,000 steps |

Own knowledge, not to be printed without a source: that MuJoCo velocity tasks are solved within one episode (only Stadie's footnote 2 on half-cheetah was read).

## 12. Links

In: Recurrent Meta-Learners and MAML already link here. Out: the prerequisites; Recurrent Meta-Learners; PEARL/VariBAD; Meta-Learning Benchmarks; evaluation lesson; Transfer Learning vs. Meta-Learning; Reptile; Sim-to-Real Transfer; RL Environment Contracts. Links other lessons should gain: Exploration vs Exploitation, section 11 (choices that lead somewhere), one sentence; Partial Observability, one sentence.

## 13. Open questions for the design reviewer

1. The gradient learner loses to a list on our lakes, and we say so from the opening on. Is it enough that it wins clearly against learning from nothing, one policy for all and "way known"?
2. The reed bed is a second small world. I think it is needed, because without it "the term hardly matters" would be a null result without a control.
3. Climbing is never learned by any arm here, since a gradient step cannot use it. The page would say so and point to memory and belief. Should a small memory arm be trained as well? I left it out (M25 owns it, and it costs several minutes).

DESIGN READY

## Design review (26 December 2026, independent design reviewer for META)

**APPROVED WITH CHANGES.** The question is good, the exact numbers are right, and the slopes are correct. Three things must change before the finals. "A gradient step never uses the lookout" is a property of this table, not of the method. The reed bed does not do what the page says of it. And a plain start with one dial does as well as MAML on these lakes.

Own checks: `scratchpad/metareview/m24a.py` (exact plans, visible birds, slopes and rivals, 36 mornings), `m24b.py` (reed beds, with the author's `net.py`), `m24c.py` (controls for visible birds); logs `r24_*.log`. About 12 processor minutes. My rivals were tuned on the same lakes on which they were scored, as in the pilot, so all these figures are for planning and not for the page.

### What I recomputed
| Matter | Result |
|---|---|
| Three plans and the best plan, 1 to 8 mornings | right. Climbing first is best from two mornings on, and best policy on no single lake |
| 1.667 (in turn), 2.00 (climb), .366 (from nothing) | right. The .366 stays with steps up to 3,000 |
| One step by hand, three rows; practice 1 and 6 | right |
| Identity n + 1 | right under its conditions (change 5) |
| Slopes in `steps.py` | right: largest gap to finite differences 3e-12 without credit, 7e-12 with, mornings and base of the outer average held fixed |
| Level at 27 mornings | found again: MAML 1.79, from nothing 1.78; at 30 mornings 1.79 against 1.84. Another step size for MAML after its first step does not help |
| Unknown bay | MAML 0.00 at every point, from nothing 1.90 after 36 mornings |

### Changes

1. **The gradient learner was never shown the birds.** In `steps.py` the lookout is a choice without any observation, while the rival "climb, then go there" reads the birds. So the arm is deaf by construction. The page may not say "a gradient step hears only reward". A policy-gradient step hears *pay minus base, times the slope of the choices made in the places seen*. If the birds are part of what the policy sees, and the choice made on the hill shares numbers with the choice at the jetty, the step differs from lake to lake although the pay is 0 everywhere.
   I built that: after the climb you walk down one of five paths, with logits theta_j + M[j, birds], and the same theta_j serves at the jetty. One free morning, one step, one counted morning, exact, 10 runs of 1,500 steps:

   | Arm | mean of 2 | runs above 1.9 |
   |---|---|---|
   | birds seen, shared numbers, with credit (base starts at 0) | 1.593 | 6 of 10 (1.98 to 2.00) |
   | same, base starts at -1 | 1.149 | 2 of 10 |
   | same as the first, outer rate .02, 3,000 steps | 1.553 | 5 of 10 |
   | birds seen, shared numbers, without credit | .998 | 0 of 10 |
   | birds seen, but a separate row for the hill (table), with credit | 1.000 | 0 of 10 |
   | birds not shown, with credit | 1.000 | 0 of 10 |

   The best without looking is 1.000. So plain MAML *can* learn to climb. It needs the birds in view, shared numbers, a base other than 0 and the credit term, and even then it did so only in some runs.
   *What the page may say:* "If the climb leaves the same record on every lake (same places seen, same choices, same pay), no step can tell the lakes apart. If the record differs but each place has its own numbers, what is learned on the hill stays on the hill. If numbers are shared, the step can carry it down, and in our small test it did in x of 20 runs." With base 0 and pay 0 there is no step at all. Never write it as a statement about MAML as such. Correct section 1 (answer), row 4 of the story, section 4 and open question 3.
   Train this as **arm F**: with credit, without, table, birds hidden; 20 runs each, base and outer rate searched for every arm. No success line for the share of runs; the claim "can" needs one run that is checked by hand. In my version a learner that is only *sent* up the hill, without credit, reached .81: it also has to be paid for the path it takes down. Therefore F does not replace the reed bed as control.

2. **The reed bed: the reeds are as good as the right bay in west lakes.** Reeds pay 1 there, and the west bay also pays 2 on half of the mornings, so 1. The trained arm with credit simply *stays* at the reeds in west lakes (chance 1.00). "The reeds are never the best place later" is false, and so is "a plain table cannot do it": a table with base 1 that starts at the reeds reaches .995 of 1 here. Change the bite: fish on three of four mornings (right bay 1.5, reeds 1 or 0). Then the reeds are nowhere best, and I get:

   | Arm (40 runs, best of 6 settings) | mean of 1.5 | near best |
   |---|---|---|
   | without credit | 1.32 | 0 of 40 |
   | with credit | 1.424 | 31 of 40 |
   | sent to the reeds, without credit | 1.500 | 40 of 40 |

   One-line rules there: west every time .75; stay after fish, else change 1.3125; reeds first, then the bay they name 1.5. The arm without credit ends at the second rule, which is a clear sentence for the reader. A random search over 1,500 plain tables ended at 1.3125 too, which is a hint and no proof. With reeds that pay .5 or 0 and the old bite the picture is the same but weaker (.756 / .861 / .987). The success line "36 of 40" must be set again before the finals: at least 25 of 40 with credit, at most 5 without, at least 36 sent.

3. **The plain middle is missing, and it equals MAML.** Take the policy trained for all lakes, set the jetty chances to *past shares to the power tau*, leave out the two choices that never paid, tune tau, step and base:

   | Start | 4th morning |
   |---|---|
   | way from the joint policy, tau .25 / .5 / 1 | 1.433 / 1.432 / 1.423 |
   | way written down, tau .25 | 1.483 |
   | MAML without / with credit (author) | 1.436 / 1.463 |

   Your "way known, choice even" gets .989 mainly because it still spends mornings on the hill and in the sixth bay, and because its step list stops at 100: with these two removed the even start already gets 1.332. So what MAML finds here is one sentence: *know the way, go only where past lakes paid, and spread the first tries wider than the shares say.* Print that sentence and this rival in the table, in section 6 and in the answer. The honest gain of MAML here is that nobody had to write the start down.

4. **"Hardly matters" holds only at the best setting.** From a starting step of 3 the arm without credit falls to .76 to .81, with credit it stays at 1.43 to 1.45. Say both in the same sentence. Search each arm alone; steps .03, .1, .3, 1, 3, 30 as planned, and widen again if the best lies at an end.

5. **Credit term, definitions.** State the objective that you train: tries drawn first, average over them *outside* the step. That is E-MAML's objective and ProMP's *formulation II*. MAML's own text and ProMP's *formulation I* put the average over tries *inside* the step; this is another objective with another slope, which credits single choices and not the whole set. "Same objective, two forms" in the ledger is wrong. "MAML is theoretically sound" refers to formulation I; the missing term is a matter of the usual program. E-MAML's authors call their reading as exploration an open question: keep that.
   The identity comes from the story *and* from base 0: a miss changes nothing, a catch locks the right bay, every right bay pays the same, one choice a morning. It does not depend on softmax. It does not hold for a learned base, for a finite step, or for the lake step by step. Keep it as a deeper part of at most one screen.

6. **How the control must be told.** On the page, in this order: on the lakes the term changes little; so we looked for a place where it should matter and *built* one; the first (five lake kinds, small different pays, plain table) failed for all arms at 1.0 to 1.2 of 2; the second had reeds as good as the bay in half of the lakes; this is the third. Say what is built in (a place that tells and is never best) and what is measured (which arm finds it). It is accepted as a control under these conditions. It is not evidence about how often real tasks look like this.

7. **Fairness table.** Give for every arm: past mornings used in training, mornings on the new lake, what it was told. MAML used 60 lakes x 3 mornings x 400 steps = 72,000 past mornings, and its counted morning is computed with the right bay known. In turn needs only the list of past bays. "Climb, then go there" has been told what birds mean. All trained arms start from the same small random numbers; the reed-bed arms too. The three free mornings are drawn at once without learning between them: that, and not the gradient, is why the learner loses to the list. Your own P1 shows it (a step after every morning: 2.996 against 3.000). Say this in section 6.

8. **Long stay (D).** Add the list with "then any other bay" at its end: 2.00 on every near lake from the fifth morning on and on every far lake from the sixth. On near lakes it beats both learners all the way; on far lakes it has nothing for five mornings, when learning from nothing already has some fish (.36 after three), and is best from the sixth on. It belongs in the drawing. The planned 10% mix will probably not test the reason: in my run it stayed at .014 on far lakes for all 36 mornings. After one large step the table is nearly certain, and a choice with chance near 1 gets no push. Use two arms: the mix, and the mix with a small first step. Write "the start gives it almost no chance and a large step locks it" only if the second arm rises. Keep 20 runs; five runs are a pilot. Say "on our lakes, at about 27 mornings", with the interval of the crossing.

9. **Is it enough that MAML loses to the simple plans?** Yes, if the opening promises the right thing. New last sentences of the opening: "On these lakes a list on paper beats the learner that we will train. We use them because we can work out what the best plan is, and so can see exactly what the learner has found and what it has missed." Rivals stand in opening, sections 2, 5, 6, 7, answer, closing table and Readiness.

10. **Published numbers.** I opened Meta-World v2 (Table 1), E-MAML section 3.1, ProMP sections 3, 4 and footnote 1, and NoRML: numbers and quotations are right, also the swap in the running text (35% and 31% there). Print Meta-World with "ML10, second arXiv version, 10 seeds, average of the *maximum* over training, on test tasks 31.6 / 35.8 / 13". NoRML says MAML is *less effective* for changed moves or missing reward, not unable. The survey's Table 3.3 must be looked at as a page before printing, and McLean et al. and Mandi et al. must be opened once more at the figures named; I did not open these three.

11. **Story.** Eight sections are right. Section 3 is a map of at most one screen with links: memory to M25, belief to M26. Section 4 gets the three cases of change 1 (nothing seen, seen but not shared, seen and shared). Section 5: lakes, then reed bed, no third world. Do not explain posterior sampling or PEARL; M26 owns it. Policy gradient, baseline and entropy stay one line with a link.

### Open questions
1. Enough, with changes 3 and 9.
2. Keep the reed bed, changed as in 2.
3. No memory arm. One sentence with a link to M25 is enough, because arm F now shows a trained learner that climbs.

### Plan (17 minutes at most from here; 25 in all)
| Arm | Minutes |
|---|---|
| A, n = 1 and 2 full; n = 3 only the best two settings | 2 |
| B, new reeds, three arms and the entropy push; 3,000 steps for the losing arms | 3 |
| C, search at 400 steps on 10 tuning runs, finals 20 runs of 1,200 steps, 3,600 steps for 5 runs; with "shares to the power tau" | 6 |
| D, with the list and two mixes | 2 |
| F, birds in view, with a worked-out slope in place of my finite differences | 3 |
| E | dropped; P1 already answers it |

Together 16. Ask at 23 in all. Drop the 3,600 steps first, then n = 3. Put the finite-difference check into `steps.py` and into F. The unfinished n = 3 with a learned base may be left out if the page says "one and two tries".

### Limits
I did not test arm F with more than one free morning or on the lake step by step, did not run D with a small first step, did not search the reed bed beyond your six settings, and did not rerun your MAML search. Worlds: lakes, hill and reed bed are free in both term files. No command was refused.


## Author response and frozen plan (26 December 2026, written before any final run)

All eleven changes and the coordinator's eight points are accepted. False sentences above are corrected in place and marked.

### Checked with own code first
| Point | Own result |
| --- | --- |
| Plans for 1 to 8 mornings; list after 1, 2, 3 tries | `plans.py` (fractions, new program): 1.000 / 1.333 / 1.667; climb best from two mornings on |
| Reed bed, third version | always west .75; stay after fish, else change 1.3125; reeds, then the bay they name 1.5 |
| Slopes | worked out by hand for all four programs, gap to finite differences at most 2e-11 (birds, reeds, jetty, lake without and with credit) |
| Arm F | own program with a worked-out slope, start seeds 0 to 9, start step 3, base 0, rate .05: 2 of 10 runs at 1.99, eight at about 1.0. The reviewer found 6 of 10 with other start numbers: the claim "can, in some runs" holds, the share depends on the start |
| Survey Table 3.3, McLean Figure 3, Mandi Figures 4, 6, 8 | looked at as pages; one row was read wrongly before (first episode and after 19 episodes are two rows) |

### Programs
`public/learn-code/meta-rl/`: `common.py`, `plans.py`, `jetty.py` (A), `reeds.py` (B), `lake.py` (C, D), `birds.py` (F), `run.py` (all searches and finals; writes every run and the search tables).

### The runs
Tuning: start seeds 0 to 9. Finals: start seeds from 100. Lakes for scoring: 2,000 a run, drawn with seed 777, the same for all arms; tuning lakes seed 9. All trained arms of a part start from the same small random numbers. Processor time so far 8.8 minutes; limit 29; stop at 26.

| Part | Arms | Search (all arms of the part alike) | Finals | Written now |
| --- | --- | --- | --- | --- |
| A jetty, exact, 1, 2, 3 free tries | with, without credit; base learned or fixed at 0 (three tries: learned only) | start step .03 to 30 (6 values) x outer rate .03, .1; 600 steps; three tries: the best two settings of two tries | 10 runs, 1,000 steps (three tries: 600) | "changes little at its best setting" only if the gap is below .05 at every number of tries |
| B reed bed, bite 3/4 | without; with; without + keeps trying; sent | 6 start steps x outer rate .03, .1, .3 (keeps trying: also weight .03, .1, .3); 1,000 steps | 40 runs, 1,000 and 3,000 steps | near best = above 1.4625 (97.5% of 1.5). With: at least 25 of 40; without: at most 5; sent: at least 36 |
| C lake step by step, 3 free mornings, 60 lakes a step | with, without credit | 6 start steps x .03, .1; 400 steps | 20 runs, 1,200 steps; the same from start step 3; 3,600 steps for 5 runs | MAML above "from nothing" by at least .5. "As good as" the plain start only if the 95% interval of the difference lies inside -.05 to .05; otherwise the difference is printed |
| C rivals | from nothing; one policy for all; way learned or written down with jetty chances = shares to the power tau, tau 0, .1, .25, .5, 1, 2 | step .1 to 3,000 (10 values) x base 0 to 1.9 (9 values) | 20 runs | no line |
| D twelve rounds, near and far | MAML; mixed with 10% even choice; both with own and with small steps; from nothing; list with "any other bay" at its end (exact) | step after the first round 1 to 100 x base 0 to 1, chosen on near lakes by the mean over 36 mornings | 20 runs | "almost no chance, and a large step locks it" only if on far lakes after 36 mornings mixed + small steps is above 1.0 while mixed + own steps and unmixed + small steps are below .5 |
| F birds in view | with; without; table; birds hidden; sent without credit | start step .3, 3, 30 x base -1, -.3, 0, .3, 1 x rate .03, .1; 1,000 steps | 20 runs, 1,500 steps | no line for the share. "Can" needs one run above 1.9 that is checked by hand |

A best setting at an end of a list: the list gets wider for all arms of that part. Expected from measured speeds: A 2.5, B 1.3, C 6.6, D .8, F 2 minutes; 22 in all. Cuts, in this order: the 3,600-step check, then three tries.

### What could come out otherwise
F: no run climbs; then the page says so and keeps only the three cases. B: fewer than 25; then the page reports the share and does not call the control passed. C: the plain start beats MAML; then the page says it in opening, section 6, answer and table. D: the mix with small steps stays low; then the page gives no reason for the 0.

## Results of the frozen plan (26 December 2026)

Success lines: B met (with credit 33 of 40, without 0, sent 37). C met (MAML with credit 1.467 against .364 from nothing). A: gap .002, .012, .014 fish at one, two, three tries; on the lake .041 at the best settings. **D not met:** the mix with small steps reached .23 on far lakes, not 1.0; the page says so. F: 9 of 20 runs above 1.9 with credit, 0 of 20 in every other arm; one run is worked out by hand on the page (start seed 101).

Changes of plan, each written on the page or in `data-provenance.md`:
- Best settings at an edge: lists made longer for all arms of the part (lake, birds, rivals, jetty). For the rivals the step size stayed best at the end (100,000) on a flat line; for the jetty the wider search was not followed by new finals.
- Reed bed with credit, 3,000 steps: 26 of 40; seven runs fell back. Reason not searched.
- Long stay: MAML's own large step, not only its start, holds it back on near lakes (small steps: 1.98 after 12 mornings). Rows with an even first choice and the plain start were added afterwards (`run.py long-more`).
- The step after every morning (E, dropped as a part) was run once more with final seeds, 24 seconds, so that its raw output is in the repository.

Processor time: 8.8 minutes up to the plan, 14.3 for searches and finals, 1.0 for the 3,600-step check, .4 for `every_morning.py`: 24.5 of 29. Checks and tests of a few seconds each are not counted.

## Round 1 corrections: the reed-bed search made wider (26 December 2026, written before any new run)

**Why.** In part B the best training rate of the arm with credit and of the arm without was 0.03, the lowest of the list (0.03, 0.1, 0.3). The rule above ("a best setting at an end of a list: the list gets wider for all arms of that part") was applied to lake, birds, rivals and jetty and not to the reed bed. The closing reviewer ran lower rates on the *final* start seeds as a check (with credit: start step 1, rate 0.01: 23 of 40 near the best after 1,000 steps, 32 after 3,000, no run below 1.3; start step 3, rate 0.01: 36 and 38). Those numbers are a check and choose nothing here.

**Search (new part `reeds-wider` of `run.py`).** All four arms: without credit; with credit; without, pushed to keep trying; without, sent to the reeds. Tuning start seeds 0 to 9, 1,000 training steps, start step 0.03, 0.1, 0.3, 1, 3, 30 times training rate **0.003, 0.01**, 0.03, 0.1, 0.3 (keeps trying: also weight 0.03, 0.1, 0.3). The three old rates are run again in the same call, so that one table with full digits decides. Chosen: the setting with the highest mean of the ten tuning runs after 1,000 steps, as in the frozen plan; on an exact tie the first in the order of the list. Printed before the finals for every arm: the best score at each rate, so that a line that still climbs at its end is seen.

**If a best value again lies at an end.** Rate 0.003 best for any arm: 0.001 is added for all four arms, once. Start step 0.03 or 30 best for any arm: 0.01 or 100 is added for all four arms, once. If the best then still lies at an end, the page says so; no third round (time).

**Finals.** Start seeds 100 to 139, all 40 kept, each arm at its chosen setting, after 1,000 and after 3,000 training steps. Success lines as before, at 1,000 steps: near best = above 1.4625; with credit at least 25 of 40; without at most 5; sent at least 36. For 3,000 steps there is no line. Reported for every arm: runs near the best at both lengths, runs that were near the best at 1,000 and not at 3,000 and the other way round, the lowest run, the number of runs below 1.3, the mean.

**The first search stays as a record.** `runs-reeds.json` (rate 0.03 with credit: 33 of 40 after 1,000 steps, 26 after 3,000) is kept unchanged. The page says that the first search stopped at an end of its list, what that run showed, and what the wider search shows.

**What could come out otherwise, and what the page then says.**
- With credit fewer than 25 of 40 at the chosen setting: the share is reported and the control is not called passed.
- Runs with credit still fall between 1,000 and 3,000 steps: the page says how many and how far (to which one-line plan). If none falls: the sentence "credit was no guarantee: seven of its good runs fell back" described a training rate that was too large, and the page says that instead.
- Without credit more than 5 of 40 at any length: "sooner", not "only".
- The chosen setting gives a result that differs in direction from the reviewer's check (fewer runs near the best after 3,000 steps than after 1,000, or runs below 1.3): reported to the coordinator before the page is rewritten.

**Second reed bed (fish bite on every other morning), a record of an earlier world.** New program `reeds_second.py` with its printed output: `reeds.py` with `bite=.5`, start seeds 0 to 39, 1,000 steps, at the settings of the first search (the ones in use when that world was dropped) and, beside them, at the settings of the wider search. Near best there = above 0.975 of 1. No line; the page quotes the counts of the first-search settings and names them as such.

**Time.** Measured before: 3.2 ms a training step for a whole batch; 20,000 steps for searches and finals, about 70 processor seconds; second reed bed about 10. One run is timed first. Limit 8 processor minutes for this round, stop and ask at 6.5.

### Results of the wider reed-bed search (26 December 2026)

Search, best tuning mean at each rate (0.001 added under the rule above, because without credit 0.003 was best; it was worse for all four arms):

| Arm | 0.001 | 0.003 | 0.01 | 0.03 | 0.1 | 0.3 | chosen: start step, rate |
|---|---|---|---|---|---|---|---|
| without credit | 1.3121 | 1.3261 | 1.3244 | 1.3214 | 1.3137 | 1.2503 | 3, 0.003 |
| with credit | 1.3124 | 1.3837 | 1.4916 | 1.4747 | 1.3363 | 1.2563 | 3, 0.01 |
| without, keeps trying | 1.3096 | 1.3529 | 1.3749 | 1.3750 | 1.3750 | 1.2563 | 1, 0.1, weight 0.1 |
| without, sent | 1.4941 | 1.4999 | 1.5000 | 1.5000 | 1.5000 | 1.4250 | 1, 0.1 |

No chosen setting at an end of a list (rates 0.001 to 0.3, start steps 0.03 to 30).

Finals, 40 runs: near the best after 1,000 / 3,000 steps. Without credit 0 / 0 (mean 1.325, 1.324). With credit **36 / 38**, none fallen, two risen, lowest run 1.3125, none below 1.3. Keeps trying 0 / 0 (9 and 20 runs below 1.3; its rate 0.1 is too large for long training, its ceiling 1.375 is an even first choice). Sent 37 / 37. Success lines met (with at least 25, without at most 5, sent at least 36). The result has the direction of the reviewer's check and equals its row for start step 3 and rate 0.01. So "credit was no guarantee: seven of its good runs fell back" described the rate 0.03, and the page now says that. Second reed bed, start seeds 0 to 39: 39 of 40 with credit, 0 without, 40 sent at the first settings; 40 and 0 at the wider ones.

Processor time of this round: timing 1.5 s, wider search 29.2 s, rate 0.001 for all arms 10.3 s, finals 43.2 s, second reed bed about 8 s, `reed_run.py` 51 s (run once outside the queue by mistake, one process): 2.4 minutes of 8. Tests and collectors of a few seconds are not counted.
