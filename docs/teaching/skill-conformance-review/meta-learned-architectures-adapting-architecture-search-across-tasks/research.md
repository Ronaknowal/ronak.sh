# Meta-Learned Architectures: Adapting Architecture Search Across Tasks: research and design (stage 1)

Row M36. Id `meta-learned-architectures-adapting-architecture-search-across-tasks` (in `src/learn/data/generated/navigation.js`: track `meta-learning`, section "Learn the Learning Algorithm", level advanced, order 870, status planned, `prerequisiteIds` empty). Short name `arch-meta`, port 7686, build folder `dist-archmeta`. Written 26 December 2026.

**How this record came about.** A first author designed the lesson and ran six pilots, then was lost to a network outage before writing anything down. What was left: six pilot programs (`pilot1.py` to `pilot6.py`), two programs that render PDF pages, four paper texts and ten page images, in the scratchpad folder `archmeta/`. No outputs and no notes were left. The second author read the six programs and their differences, ran the last one again (its numbers are in section 6.1), and added `pilot7.py` (same world, same random draws, checked equal to pilot 6 on the same two worlds, plus rivals and controls) and `pilot8.py` (a soft sheet). So the world and the first eight arms are the first author's; the extra rivals, the controls, the soft sheet and this text are the second author's. Where the two differ, it is said. Nothing but this file has been added to the repository.

**Computing used.** The first author's use is unknown and counted as 6 processor minutes, as instructed. Second author: 5.3 minutes (pilot 6 again 0.45; pilot 7, 150 worlds, 2.7; pilot 8, seven worlds, 2.1). Total counted 11.3 of 20. See section 7 for what the final run needs.

## 1. The reader's question and its answer

**Question.** Searching for an architecture costs far more than training one. If you have already searched on past tasks, what carries over to a new task: the winning shape itself, the ranking of shapes, or only the knowledge of which dial mattered?

**Answer in plain words (from the pilots; the final run decides the wording).** All three carry something, and they are not the same thing. Which one is worth most depends on two numbers: how alike the tasks are, and how far the new task's own check score can be trusted.

- When the new task has few examples, its check score is noisy, and a search steered by it picks lucky settings. Then the **winning setting of the past, reused unchanged**, costs one training and beats a fresh random search at every budget we tried, up to 128 trainings. Trying the past's best settings in their **ranked order** adds a little. That gain is no larger than drawing at random from the quarter of settings that were good on average, so the fine order carries almost nothing; what carries is "stay out of the bad three quarters".
- **Which dial mattered** has two meanings and only one of them transfers usefully. A dial whose bad values hurt everywhere (large share of the variance) needs to be set right once and can then be left. A dial whose best value moves from task to task is the one to search again. Measured as the price of fixing it, this second kind points to the right dial; the usual variance share pointed to the wrong one here. Searching only the dials that move is the best use of the past when tasks are unlike each other.
- When the new task has many examples, the check score is clean and a fresh search overtakes the reused winner after about eight trainings. The past then only shortens the search, by about half.
- The record has to be large enough. With one past task the reused winner is worse than a plain sheet with its dials tuned; from about six past tasks on it is better.
- Two simple rivals do as well as the transferred choices, and the page says so from its opening: a **soft sheet that keeps every candidate column and penalises them all**, with no search and nothing from the past, draws with the reused winner; and a learned start for that soft sheet (the published idea in miniature) was no better than starting even, once both had adapted.
- The bill: an exhaustive record of 24 past tasks is 22,176 trainings; a record of 128 common tries per task (3,072) carried nearly as much. Such a record pays only if those searches were going to be run anyway, or if hundreds of new tasks follow.

**After reading, the learner can**

1. tell apart three things a past search can hand on (a setting, an order of settings, the importance of a dial) and say how each is used on a new task;
2. measure each separately, and give its cost in trainings;
3. say what must be equal across arms before one search is called better than another: space, budget in trainings, the check, the dial search for every shape, the exam never used for choosing, averaging over starts;
4. compute Kendall's tau between two tasks' rankings by hand, and say why a high tau over all shapes can sit beside a low one among the best;
5. tell the price of fixing a dial from its share of the variance, with a four-cell table;
6. explain why more searching can end worse when the check is noisy, and compute the chance of picking the worse of two settings;
7. write the bill for a record and a break-even number of new tasks, and say when no break-even exists;
8. describe what the published methods learn across tasks (a meta-architecture with meta-weights; a search policy; a starting population) and which rivals belong beside them.

**Prerequisites (exact catalogue titles).** Meta-Learning Problem Formulation; Cross-Validation & Hyperparameter Tuning; Regularization (L1, L2, Elastic Net, Dropout). The page repeats in a sentence or two everything it needs from them. Helpful, not needed: AutoML & Neural Architecture Search (NAS) (linked in the text and deliberately not a recorded prerequisite, see section 14); AutoML as Meta-Learning; Bias-Variance Tradeoff & Learning Curves.

**Short route.** Sections 1 to 8 of the page. Parts marked "Deeper" (the soft sheet's slope, the published methods in detail) can be skipped; the closing table uses no word that only a deeper part explains, and the soft sheet's result is stated on the short route in plain words.

## 2. What is taught elsewhere, reminded here, new here

| Idea | Owner | Here |
| --- | --- | --- |
| Search space, candidate, operation, node, graph, cell; random search; evidence per candidate | `automl-neural-architecture-search-nas` | Its words are used. One sentence each and a link. Its banknote study and its three-setting portfolio are not repeated |
| Mixture of operations with architecture logits, the nested (bilevel) problem, first- and second-order DARTS, supernetwork and shared weights | `automl-neural-architecture-search-nas`, section 7 | Linked, not taught again (topic note: "Do not teach again: DARTS itself"). New here: the mixture's strengths as something **learned on past tasks and adapted on a new one**, in a sheet whose inner problem is solved exactly |
| Settings carried from past datasets: best single default, covering list, update from one try, relatives | `automl-as-meta-learning` (accepted) | Reminded in two sentences. Its result (a short covering list does as well as the cleverer method; most of the gain over random is avoiding bad settings) is quoted and **found again** here for shapes: ranked order no better than the good quarter. Not re-taught: how a list is built, the guarantee, the update. New here: what is carried is split into setting, order and dial importance; the record is of **shapes with their dials**, and the question is which part to search again |
| Learned update rules; "say what was learned in one sentence and make it one dial" | `learned-optimizers-learning-to-optimize` (accepted) | One sentence and a link. Same test applied here to the learned start of the soft sheet |
| How a result bends with the number of past tasks and with money; thresholds need many worlds | `meta-learning-at-scale-scaling-laws` (in review) | Linked. Here only one curve (record size against the reused winner), with dots for every world and no claimed threshold; the word "crossing" is used as defined there and only with its interval |
| Task, family of tasks, past and new tasks, kinds of methods | `meta-learning-problem-formulation` | "One kind of job is one task" in one sentence. Reusing or ranking past settings is *looking up similar past tasks*, none of the three kinds; the soft sheet with a learned start is *start well* |
| Choosing by a check score, scoring on rows never used to choose; leave-one-out | `cross-validation-hyperparameter-tuning` | Reminder. New here: the check's noise as the reason a longer search ends worse, with its control |
| Ridge penalty | `regularization-l1-l2-elastic-net-dropout` | One sentence |
| Splitting by task, relatives on one side | `meta-train-meta-test-split` | Reminder in one sentence: new tasks never sit in the record |
| The episode as a graph | `graph-neural-network-based-meta-learning` | No overlap in content; "graph" here is the wiring of a sheet. Said once, to keep the two apart |
| Shifted new tasks | `meta-learning-evaluation-task-shift-adaptation-baselines` | Link. Here the likeness dial stands in for shift and is called built |

Share, split or link: the owned pieces (three kinds of carry-over told apart, what a search must hold equal, the bill in trainings) are in no published lesson. A separate lesson is right; it leans on the NAS lesson by link.

## 3. The world: a floor sander's quote book

Kasia sands and refinishes wooden floors. For every job she writes four readings in her quote book and, afterwards, the hours it took: length L of the room (2.5 to 9 m), width W (2 to 6 m), obstacles K (0 to 6: radiators, thresholds, pipes), wear U (0 to 1). To quote a new job she uses a **reckoning sheet**: a small form that turns the four readings into hours.

- **One task** is one kind of job (pine boards in old flats, oak parquet, stair landings, school halls). Each kind has its own true rule and 10, 14, 20 or 30 past jobs in the book. A new kind of job is a new task.
- **A shape** (the architecture) is a sheet with two nodes. Node 1 joins length and width by one of four operations: times, plus, the larger, the smaller. Node 2 builds one extra term, one of seven: none; node 1 × wear; node 1 × obstacles; obstacles × wear; length × wear; obstacles + wear; length + obstacles. 4 × 7 = **28 shapes**. Hours are then a weighted sum of 1, node 1, node 2, K and U; the five weights are fitted to the task's own jobs.
- **Dials** belong to the fitting, not to the wiring: the ridge penalty (11 values, 0.0003 to 30, three per decade) and the share of the newest jobs fitted on (all, 60%, 30%, never fewer than 6 jobs). 33 dial settings.
- **A setting** is a shape with its dials: 28 × 33 = **924 settings**. Four **axes**: join, second term, penalty, recency.
- **One training** is one fit of one setting together with its check score. This is the unit of cost everywhere on the page. (The accepted lesson on past datasets calls it a *try*; the page says so once and uses "training", because that is what it stands for in architecture search.)
- **Check score** (what a search can see): leave-one-out error on the task's own jobs, in closed form. **Exam** (what nobody may choose by): 400 fresh jobs with noise-free hours.
- **True rule of a task.** hours = a · (L joined with W) + b · (a second term) + c + noise. The join is "times" for three tasks in four, "plus" otherwise. The second term is the family's favourite with probability ρ, otherwise any of the six real ones. a is 0.12 to 0.30 for times, 0.5 to 1.2 for plus; b is 0 to 1.6 with a minus sign one time in five, so that for some kinds of job the second term hardly matters; c is 0.5 to 2.5; the noise has standard deviation 0.15 to 0.60 hours.
- **Likeness dial ρ** (0, 0.5, 0.9): how often a task keeps the family's favourite second term. It is built, and the page says so where a result depends on it: it shows what can happen, not how often it does. Even at ρ = 0 the tasks share the join and the ranges.
- **A world** is one family: 24 past tasks and 20 new tasks. The **record** is what searches on the past tasks left behind: for each past task, the check score of every setting that was tried there (all 924, or a common list of 8, 32 or 128). Nothing in the record comes from an exam: Kasia could not have known that.
- **Score: lost share.** (error of the chosen setting − lowest error of the 924) ÷ (error of quoting the average hours of the task's own jobs − lowest error of the 924), all on the exam. 0 is the best in the space, 1 is "always the average". The level holds noise (reaching 0 needs luck); differences between arms are safe. A soft sheet is not one of the 924 and could score below 0.

**What this small world can and cannot show (on the page, openly).** A shape here is a formula sheet with five fitted weights, not a neural network, and a training takes a fraction of a millisecond. That is why every setting can be trained on every task, the exact best is known, and each claim can be checked against it. It shows mechanisms: what each kind of carry-over is, when a noisy check spoils a search, what must be equal for a comparison. It cannot show rankings of published methods or sizes of gains for networks; those are quoted from papers with their own conditions (section 13). The page says "sheet", "shape" and "training" for its own results and "architecture" for the papers'.

The world is not among those taken in `sm-terms.md` (checked: no sander, floor, quote book; no Kasia).

## 4. Statements and derivations, with conditions

**S1. Three things a record can hand on.** With check scores C_ij for past task i and setting j:
- *the winner*: j* = argmin_j of the mean rank of j over past tasks (ranks, so that a task with large errors does not outvote the rest). Reused unchanged: 1 training on the new task.
- *the order*: settings sorted by mean rank. Used with budget B: train the first B on the new task, keep the one with the best check score.
- *dial importance*: for each axis, one number, by one of two definitions (S4). Used: fix the unimportant axes at the winner's values and search only the others.
Conditions: all three come from the same record and see the same past information; none sees an exam.

**S2. Kendall's tau between two tasks.** For n shapes scored on tasks A and B (each shape with its best dials), count pairs of shapes ordered the same way (concordant, c) and the opposite way (discordant, d): τ = (c − d) / (n(n − 1)/2). Hand case with four shapes ranked 1,2,3,4 on A and 2,1,3,4 on B: six pairs, five concordant, one discordant, τ = (5 − 1)/6 = 0.667. τ = 1: same order; 0: unrelated. Limit, shown with the published figures: τ over all shapes is dominated by the many bad ones that are bad everywhere; among the best shapes it can be much lower (NAS-Bench-201, section 13). In the pilots the median τ between two past tasks was 0.30 to 0.35 at every ρ, while the share of new tasks whose best shape was the record's best shape went from 24 of 200 to 88 of 200. So τ over all shapes hardly saw the difference that decides whether the winner carries.

**S3. Lost share**, defined in section 3. Hand case: the average-hours quote errs by 2.0 hours, the best of the 924 by 0.5, the chosen setting by 0.7: (0.7 − 0.5)/(2.0 − 0.5) = 0.133.

**S4. Two meanings of "this dial mattered".**
- *Share of the variance*: variance of the axis's mean scores (averaged over the other axes) ÷ total variance of the scores of one task. This is what the functional analysis of variance of van Rijn and Hutter reports per dataset.
- *Price of fixing*: (best score with the axis held at the winner's value, everything else searched) − (best score of all), as a share of the gain. Van Rijn and Hutter check their ranking in this spirit, with a random search that leaves one dial unoptimised.
Hand table (errors; two dials with two values each; two tasks):

| | a1,b1 | a1,b2 | a2,b1 | a2,b2 |
| --- | --- | --- | --- | --- |
| Task 1 | 1 | 2 | 9 | 10 |
| Task 2 | 2 | 1 | 10 | 9 |

Task 1: mean 5.5, variance 16.25. Dial A's means are 1.5 and 9.5, variance 16: share 16/16.25 = 0.985. Dial B's means are 5 and 6, variance 0.25: share 0.015. Yet A's best value is a1 on both tasks: fixing A at a1 costs nothing. B's best value flips: fixing B at b1 costs 1 on task 2. So the variance share says "A matters", meaning *a bad A is a disaster*; the price of fixing says "search B again". Condition for the reading: the price is measured against a favourite taken from the same record, so it is slightly kind to fixing; on new tasks it is measured afresh (section 6).

**S5. Why a longer search can end worse.** A search keeps the setting with the best *check* score. Write check = true error + noise. For two settings whose true errors differ by d and whose check noises are independent with standard deviation s, P(the worse one is kept) = Φ(−d / (s√2)). With d = 0.1 hours and s = 0.15: Φ(−0.471) = 0.32. More trainings bring more candidates within the noise of the best, so the best check score keeps falling while the true error of the kept setting stops falling or rises. Averaging the check over N_task alike past tasks divides the noise by √N_task (for 24 tasks: s = 0.031, chance of the wrong one 0.010) but adds the difference between tasks; this is the same trade as K_0 in Meta-Learning Problem Formulation. Conditions: independent noises, equal d on every task for the averaged case; the page says the second is the strong one. The measured form is in section 6.3 and its control in 6.5.

**S6. What a search must hold equal to be believed.** One table row per item, each with the pilot that shows what happens when it is not equal:
1. the space (same 924 settings, or a named subset of them);
2. the budget, counted in trainings, record included when the record was built for the purpose;
3. the check (same rule; whether the same rows matters is measured, section 6.4);
4. the dial search: every shape gets its dials searched alike, or none does ("the winner's shape with tuned dials" against "the plain shape with tuned dials", never tuned against default);
5. the exam: never used to choose, the same for all arms;
6. the start: a search with a random start is averaged over at least ten starts;
7. what each arm is told: the record for the transfer arms, nothing for random search; printed beside the table.

**S7. The bill, in trainings.** Record: R = N_task × T (T trainings per past task). New task: B trainings. For N_new future tasks: transfer costs R + N_new · B_transfer, the rival N_new · B_rival. Break-even at equal quality: N_new* = R / (B_rival − B_transfer). Three cases the page works through with the final numbers:
- the rival never reaches the transfer arm's quality at any budget: there is no break-even number; the record buys quality, not time;
- the record exists already because the past searches had to be run anyway: R counts as 0 and the saving starts at the first new task;
- the record is built for the purpose: pilot example with the clean check, reused winner 0.108 at 1 training, random search 0.107 at 8: saving 7 trainings per task; a record of 24 × 128 = 3,072 trainings breaks even after 3,072/7 = 439 new tasks. (This example joins numbers from two pilot conditions; the final run measures the sparse record under the clean check, section 7.)
Every purchase the reader can make gets a line: reuse (1), ranked order (B), random (B), random in the good quarter (B), narrowed search (at most the size of the narrowed pool, 12 to 33), the soft sheet used even (1), the soft sheet adapted for J steps (38 J fits by differences here; about 2 to 3 J with exact slopes).

**S8. The soft sheet (Deeper).** Keep all 18 candidate columns at once (4 joins, 8 products of a join with wear or obstacles, 4 other second terms, K, U), standardised. Column c gets strength e^{a_c}; the sheet is ŷ = w_0 + Σ_c w_c e^{a_c/2} z_c with the weights w solved exactly by ridge for any a (penalty e^{a_19}). The outer score is the leave-one-out check error; its slope in a is taken by small differences. This is the nested problem of the NAS lesson (its α are our a; α is the inner step size in this module) with the inner problem solved exactly. *Learned start*: one shared a minimising the mean check error of the past tasks. *Adapting*: J slope steps on the new task's own check error. Conditions: the soft sheet is a larger family than any single shape, so its score is not bounded by the best of the 924; "even" (a = 0) is ridge on all columns and learns nothing from the past.

## 5. The story, section by section

Each line: what the section does → why the next is needed.

1. **One training against a search (opening, visible paragraph).** Kasia takes on a new kind of job with 14 jobs in the book. Trying one sheet is quick; trying all 924 is a search, and for a network each of those would be hours. She has searched before, for 24 other kinds of job. The paragraph states the question, the three candidates for "what carries over", and already the plain outcome: the old winner is hard to beat when the new book is thin, two simple rivals do as well, and a fresh search wins when the book is thick. → To say anything we need the search's parts named.
2. **A shape, its dials, one training.** The sheet drawn as a small graph; shape against dials; training, check, exam; lost share with its hand case. One sentence and link to the NAS lesson for space, candidate, operation. → With one task only, what does a search do, and how well?
3. **A search on one task, and what it must hold equal.** Random search on a new task at 1 to 924 trainings: the best check score falls all the way, the true error of the kept setting stops at about 32 and rises (S5 with its hand case). The plain sheet with tuned dials as the fixed-architecture rival. The seven items of S6 as the rules for every table after this. → If the task's own check is this noisy, can other tasks help? Three different things could come from them.
4. **Carry-over 1: the winner.** How the record names a winner (mean rank). Reused unchanged: one training. Result by likeness; how often the record's best shape is the new task's best shape; why tuning the winner's dials on the new task made it worse here. → The winner is one setting; the record holds an order of all of them.
5. **Carry-over 2: the order.** Kendall's tau by hand (S2); the ranked order as a search list; against random, against "favourite first, then random", against "random within the good quarter". Result: the order is worth what the good quarter is worth. One sentence and link to AutoML as Meta-Learning, which found the same for settings on datasets. → An order still tries whole settings. Could the record say which *part* of a setting to search again?
6. **Carry-over 3: which dial mattered.** The four-cell table (S4): variance share against price of fixing. The record's two answers and the two narrowed searches built from them. Result by likeness. → All three used a record. What did it cost, and how small may it be?
7. **The bill.** S7 with the final numbers: record size (1, 3, 6, 12, 24 past tasks; dots for each world), tries per past task (8, 32, 128, all), break-even or none. → Was the noisy check really the reason that reuse beat search?
8. **When a fresh search wins, and the rival that needs no choice.** The control with 120 jobs per new task: search overtakes reuse by about 8 trainings; the past only shortens the search. Then the soft sheet in plain words: keep every candidate, penalise all, no search: its score beside the others. Closing table "what carries over, when" and the answer to the opening question, with the opening's numbers repeated.
9. **Deeper: the soft sheet with a learned start.** S8; the learned start unchanged, adapted, against starting even; one sentence saying what the start found, scored as one dial (the rule of the learned-optimizers lesson). Link to section 7 of the NAS lesson for mixtures and DARTS.
10. **Deeper: what the published methods learn.** MetaNAS (meta-architecture and meta-weights, adapted in a few steps), the TransNAS-Bench-101 schemes (direct transfer, policy transfer, CATCH, transferred population) with the table row that decides the sentence, NAS-Bench-201's correlations, Yang and others on random sampling and seeds; each with its conditions beside ours, no ranking between them and us.
11. **Practice.** 12. **Connections.**

Opening and answer are read side by side before hand-in: the opening's 14 jobs, 924 settings and 24 past kinds come back in the answer with numbers.

## 6. Pilot numbers (development worlds 1 to 10; none is used in the final run)

All numbers are lost share (0 best of the space, 1 the plain average), mean over 20 new tasks per world and over worlds; a search with a random order is averaged over ten orders. Intervals are 95% t intervals over the ten world means of the difference. Programs and outputs: scratchpad `archmeta/` (`pilot6.py`, `pilot7.py`, `pilot8.py`, `agg7.py`, `run7*.sh`, `agg_*.txt`, `p7_*.json`, `p8_*.json`).

**What each arm is told.** Record arms (winner, order, good quarter, narrowed): the check scores of the past tasks. Random, plain tuned, soft even, soft scratch: nothing. All: the new task's own jobs through the check score. None: any exam.

### 6.1 Pilot 6 run again (the first author's last program; two worlds, ρ = 0.5)

| Trainings | Winner unchanged | Plain tuned | Random | Winner's shape, dials tuned | Ranked order | Narrowed (variance share) | Random: best it tried |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2 | .129 | .308 | .411 | .224 | .131 | .300 | .364 |
| 8 | .129 | .305 | .249 | .177 | .099 | .197 | .149 |
| 32 | .129 | .310 | .183 | .165 | .059 | .184 | .047 |
| 128 | .129 | .310 | .208 | .165 | .062 | .184 | .015 |

`pilot7.py` gives the same figures to three decimals on these two worlds. Two worlds are too few for anything (the order's .059 became .098 over ten).

### 6.2 Ten worlds, record of all 924 settings on 24 past tasks, 10 to 30 jobs per task

| Arm | ρ | 1 | 2 | 4 | 8 | 16 | 32 | 64 | 128 trainings |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Winner unchanged | 0 | .198 | | | | | | | |
| | 0.5 | .133 | | | | | | | |
| | 0.9 | .068 | | | | | | | |
| Plain shape, dials tuned | 0 | .346 | .316 | .310 | .314 | .322 | .326 | .325 | .325 |
| | 0.5 | .283 | .252 | .242 | .244 | .246 | .246 | .246 | .246 |
| | 0.9 | .272 | .247 | .248 | .252 | .257 | .258 | .258 | .258 |
| Random search | 0 | .516 | .417 | .338 | .280 | .246 | .225 | .213 | .234 |
| | 0.5 | .475 | .371 | .290 | .233 | .213 | .195 | .207 | .215 |
| | 0.9 | .482 | .375 | .301 | .245 | .224 | .213 | .219 | .239 |
| Favourite first, then random | 0.5 | .133 | .142 | .156 | .167 | .179 | .178 | .197 | .214 |
| Random in the good quarter | 0 | .276 | .235 | .202 | .160 | .130 | .113 | .110 | .119 |
| | 0.5 | .235 | .195 | .160 | .131 | .111 | .102 | .100 | .102 |
| | 0.9 | .220 | .175 | .146 | .123 | .108 | .099 | .102 | .109 |
| Winner's shape, dials tuned | 0 | .313 | .286 | .275 | .279 | .290 | .300 | .299 | .299 |
| | 0.5 | .243 | .216 | .196 | .192 | .192 | .196 | .197 | .197 |
| | 0.9 | .171 | .142 | .130 | .131 | .138 | .141 | .142 | .142 |
| Ranked order | 0 | .198 | .197 | .194 | .169 | .153 | .137 | .121 | .095 |
| | 0.5 | .133 | .132 | .131 | .121 | .104 | .098 | .080 | .074 |
| | 0.9 | .068 | .067 | .070 | .073 | .076 | .083 | .094 | .094 |
| Narrowed by variance share | 0 | .440 | .341 | .283 | .265 | .260 | .255 | | |
| | 0.5 | .380 | .291 | .235 | .206 | .197 | .197 | | |
| | 0.9 | .344 | .239 | .175 | .130 | .118 | .113 | | |
| Narrowed by price of fixing | 0 | .292 | .263 | .225 | .179 | .154 | .149 | | |
| | 0.5 | .293 | .244 | .195 | .161 | .146 | .140 | | |
| | 0.9 | .191 | .150 | .133 | .124 | .127 | .129 | | |
| Random: best setting it tried (not a method; needs the exam) | 0.5 | .448 | .306 | .212 | .133 | .089 | .055 | .032 | .014 |

Narrowed pools hold 12 to 33 settings, so their rows end at 32. Medians over tasks are lower than means throughout (winner unchanged at ρ = 0.5: median .092) and keep the same order of arms; the final tables print both.

Differences at 16 trainings, ρ = 0.5 (negative: the first is better):

| Difference | Mean | 95% interval | Worlds where the first is better |
| --- | --- | --- | --- |
| Winner unchanged − random | −.079 | [−.103, −.055] | 10 of 10 |
| Winner unchanged − plain tuned | −.113 | [−.164, −.062] | 10 of 10 |
| Ranked order − winner unchanged | −.029 | [−.054, −.004] | 9 of 10 |
| Ranked order − random in the good quarter | −.007 | [−.029, +.014] | 5 of 10 |
| Ranked order − favourite first, then random | −.075 | [−.102, −.048] | 10 of 10 |
| Winner's shape with tuned dials − winner unchanged | +.058 | [+.039, +.078] | 0 of 10 |
| Narrowed by price − narrowed by variance share | −.050 | [−.092, −.008] | 8 of 10 |
| Narrowed by price − random | −.066 | [−.100, −.033] | 8 of 10 |
| Narrowed by price − winner unchanged | +.013 | [−.023, +.049] | 6 of 10 |

Across likeness, at 8 trainings: ranked order − winner unchanged is −.029 [−.064, +.006] at ρ = 0 and +.005 [−.004, +.014] at ρ = 0.9; narrowed by price − winner unchanged is −.019 [−.051, +.013] at ρ = 0 and +.056 [+.042, +.071] at ρ = 0.9; ranked order − good quarter is −.050 [−.075, −.025] at ρ = 0.9 (there the order does carry more than the quarter, because the winner stands at its head).

**Readings.** (a) The reused winner beats random search and the plain tuned sheet at every likeness, and random search gets *worse* after 32 to 64 trainings while the best setting it tried keeps improving: the loss is in choosing, not in finding. (b) At ρ = 0.9 any further search on the new task makes the winner worse (.068 to .094). (c) At ρ = 0 the order and the price-narrowed search pass the winner as the budget grows. (d) Tuning the dials of the winner's shape on the new task is worse than leaving the winner alone, 0 worlds of 10.

### 6.3 The axes: share of the variance, and price of fixing

| | Join | Second term | Penalty | Recency |
| --- | --- | --- | --- | --- |
| Share of the variance, past tasks (ρ = 0 / 0.5 / 0.9) | .267 / .282 / .304 | .074 / .065 / .051 | .069 / .074 / .067 | .106 / .109 / .108 |
| Price of fixing, measured on the record | .062 / .076 / .079 | .157 / .144 / .090 | .049 / .051 / .099 | .098 / .107 / .152 |
| Price of fixing, measured on new tasks' exams | .026 / .034 / .021 | .134 / .081 / .026 | .014 / .015 / .013 | .005 / .004 / .005 |

The join has by far the largest variance share and a small price: "times" is the record's favourite in all 30 worlds; a bad join is a disaster, so it must be right, but it need not be searched again. The second term has a small variance share and the largest true price, falling with likeness exactly as built. Recency: the record prices it high (.10 to .15) and the exam prices it at nearly nothing (.005). The record's price is made from check scores, and the check score of a short window is the noisiest; so even the better measure is fooled by the noise it is made of. The page shows this row as it is. Both narrowed searches chose recency as one of their two dials in most worlds for this reason.

### 6.4 Edges of the setting lists (asked for before any final)

- Penalty, best exam score reachable at each value (ρ = 0.5): .018, .018, .018, .018, .017, .014, .010, .009, .020, .061, .131 for 0.0003 to 30. Flat at the small end (no penalty at all is as good as a little), rising steeply at the large end: neither end still climbs towards better. True best value falls on the smallest value in 30 of 200 tasks, which is that flat end. A full search by check score picks the smallest value in 57 of 200: it prefers no penalty more often than the exam does. No widening needed. The first author tried 0.00001 to 100 in pilot 4, together with two other changes, and went back.
- Recency: .004, .026, .051 for all, 60%, 30%. "All" is best and is the natural end of the list.
- Budget: random search no longer improves after 32 to 64. The ranked order at ρ = 0 still improves at 128 (.121 to .095), so **the final run extends every arm's budget list to 256, 512 and 924**.
- Unequal check rows. A setting with recency 30% is checked on its 6 to 9 newest jobs, one with "all" on every job. Scoring every setting on the same newest rows instead changed little: random search at 16 trainings .209 (was .213) at ρ = 0.5, winner unchanged .133 (same); narrowed by price improved, .109 against .146. The second author expected equal rows to repair random search; they did not. Reported as it came out; the cause of the damage is the next control.

### 6.5 Control: is the noisy check the reason? 120 jobs in every new task (ρ = 0.5, same record)

| Arm | 1 | 2 | 4 | 8 | 16 | 32 | 64 | 128 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Winner unchanged | .108 | | | | | | | |
| Plain shape, dials tuned | .202 | .189 | .187 | .187 | .187 | .187 | .187 | .187 |
| Random search | .341 | .236 | .161 | .107 | .072 | .045 | .025 | .019 |
| Favourite first, then random | .108 | .100 | .088 | .073 | .055 | .035 | .022 | .018 |
| Random in the good quarter | .182 | .135 | .094 | .063 | .039 | .022 | .016 | .015 |
| Winner's shape, dials tuned | .128 | .118 | .115 | .115 | .115 | .115 | .115 | .115 |
| Ranked order | .108 | .108 | .107 | .096 | .074 | .054 | .040 | .019 |
| Narrowed by price of fixing | .201 | .157 | .112 | .068 | .042 | .034 | | |

Winner unchanged − random at 16: +.036 [+.024, +.048], 0 worlds of 10: with a clean check the fresh search wins from 8 trainings on. Random no longer gets worse with budget. The good quarter reaches random's level in about half the trainings (.063 at 8 against .072 at 16; .039 at 16 against .045 at 32). Tuning the winner's dials no longer hurts (+.006 [−.005, +.017]). A full search now picks the smallest penalty once in 200. So the reason holds: it was the check. Random search still improves at 128, another reason for the longer budget list.

### 6.6 How large must the record be? (ρ = 0.5, 10 to 30 jobs)

| Past tasks in the record | 1 | 3 | 6 | 12 | 24 |
| --- | --- | --- | --- | --- | --- |
| Winner unchanged | .409 | .272 | .186 | .161 | .133 |
| Ranked order, 16 trainings | .301 | .193 | .153 | .107 | .104 |
| Random in the good quarter, 16 trainings | .165 | .128 | .119 | .116 | .111 |

Beside them, needing no record: plain tuned .246 at 8 trainings, random .213 at 16. With one past task the reused winner is the worst arm; it passes the plain tuned sheet between 3 and 6 past tasks and random search at about 6. The good quarter is useful even from one past task. Intervals for these crossings were not computed in the pilot; the final run prints every world as a dot.

| Tries per past task (one common random list, 24 past tasks) | 8 | 32 | 128 | all 924 |
| --- | --- | --- | --- | --- |
| Record's bill in trainings | 192 | 768 | 3,072 | 22,176 |
| Winner unchanged | .199 | .193 | .140 | .133 |
| Winner unchanged − random at 16 | −.014 [−.050, +.023] | −.020 [−.052, +.013] | −.073 [−.103, −.043] | −.079 [−.103, −.055] |

A record of 128 tries per task carries nearly what the exhaustive one does; with 8 or 32 the reused winner only draws with a fresh 16-training search. (In a sparse record the ranked order is defined only up to the number of tries; beyond it the pilot's order is arbitrary and is not reported.)

### 6.7 The soft sheet (pilot 8; six worlds, ρ = 0.5, same tasks as above)

| Arm | Lost share | Per world |
| --- | --- | --- |
| Even: all 18 columns, penalty 1, no search, no record (1 training) | .112 | .125 .087 .113 .127 .109 .111 |
| From even, 3 / 10 / 30 / 100 slope steps on the new task | .092 / .085 / .099 / .110 | |
| Learned start, unchanged | .096 | .153 .066 .079 .119 .068 .088 |
| Learned start, 3 / 10 / 30 slope steps | .090 / .082 / .079 | |
| Same six worlds: winner unchanged / ranked order at 16 / good quarter at 16 / random at 16 | .143 / .103 / .112 / .219 | |

Even − winner unchanged: −.031 ± .063. Learned start − even: −.016 ± .026. Learned start with 10 steps − even with 10 steps: −.003 ± .019. So in six worlds: the sheet that refuses to choose draws with every transfer arm and beats random search by .11; the learned start is not shown to help, with or without adapting; and adapting from even peaks at 10 steps and then gets worse, the same noisy-check story as in 6.2. Six worlds and one fixed penalty are little: the final run gives the even sheet its penalty tuned on the new task like every other rival's dials, and uses ten worlds (section 7). One slope step here is 38 fits; the table's "10 steps" is 380 fits by differences, or roughly 20 to 30 with exact slopes; the page prints both counts.

### 6.8 What the first author's pilots 1 to 5 were (read from the programs; outputs do not exist)

Pilot 1: the world without a likeness dial and without the "none" second term; plain shape "times with length + obstacles". Pilot 2: likeness dial ρ; penalty list widened to 0.003 to 30; plain shape declared beforehand as "times, no second term". Pilot 3: b drawn from 0 upwards "so that the simple rival can win"; penalty list widened at the small end to 0.0003 "an edge was being used"; nested budgets with ten orders; price of fixing; best-tried row. Pilot 4: L and W added as columns, fewer jobs (8 to 24), penalties 0.00001 to 100. Pilot 5: back to pilot 3's world, with a switch for the number of jobs. Pilot 6: the record made from check scores instead of exam scores ("could she know this?"). The world of pilots 3, 5 and 6 is the one used here. If the page mentions that the world was changed during design, it gives these steps; no numbers exist for the earlier versions, and the page must say that too.

## 7. Experiment plan, fixed before the final run

**Program.** One NumPy file (`meta_arch.py`, from `pilot7.py`, with the arms and conditions as switches) and one for the soft sheet (from `pilot8.py`), shipped with the lesson; `make_results.py` writes one results file with full digits; rounding happens once, on the page. All runs through `small.sh`, one thread.

**Worlds.** Final worlds 3601 to 3620 (reserved for M36; development worlds 1 to 10 are not reused). Nothing is tuned between pilot and final: the arms have no settings of their own to tune. Fixed now: winner by mean rank; good quarter = best quarter of the record's settings by mean rank; narrowed search = the two axes with the highest value of the measure, the other two at the winner's values; ten random orders; soft sheet: Adam, rate 0.2, 80 steps on the record, differences of 0.001; even sheet's penalty from the same 11-value list by check score.

**Conditions.**
1. Likeness ρ = 0, 0.5, 0.9; full record; 20 worlds each; budgets 1 to 924.
2. Record size 1, 3, 6, 12 past tasks at ρ = 0.5; 20 worlds each.
3. Tries per past task 8, 32, 128 at ρ = 0.5; 20 worlds each; and 128 under the clean check (for the bill).
4. Clean check: 120 jobs per new task, ρ = 0.5; 20 worlds.
5. Equal check rows, ρ = 0.5; 10 worlds.
6. Soft sheet at ρ = 0.5; 10 worlds (3601 to 3610): even with tuned penalty, even with penalty 1, from even with 3, 10, 30 steps, learned start unchanged, learned start with 3, 10, 30 steps, and the one-sentence rule of what the start found, as one dial.

**Arms in every condition 1 to 5.** Winner unchanged; plain shape with tuned dials; random search; favourite first, then random; random in the good quarter; winner's shape with tuned dials; ranked order; narrowed by variance share; narrowed by price of fixing. Same budget list, same check, same exam, counted in trainings.

**Success, as numbers fixed now; and what could come out otherwise.**
- C1 (the winner carries when the check is noisy). Winner unchanged − random at 16 trainings, ρ = 0.5: whole 95% t interval over 20 worlds below 0. Pilot: [−.103, −.055]. Otherwise the page says reuse and search draw.
- C2 (the order is worth the good quarter). Ranked order − good quarter at 16, ρ = 0.5: "no difference" only if the whole interval lies inside ±.03 (margin fixed now). Pilot [−.029, +.014]. Otherwise the page says the order carries more, or less, by the measured amount. At ρ = 0.9 the pilot says the order does carry more; the page reports each ρ.
- C3 (two meanings of importance). Narrowed by price − narrowed by variance share at 16: interval below 0 at ρ = 0.5 (pilot [−.092, −.008], the weakest of the planned claims; if it contains 0 the page says the two measures were not told apart here and keeps the hand table as the only argument). The exam's price of recency below .02 while the record's is above .08: reported as found.
- C4 (the reason is the check). With 120 jobs: winner unchanged − random at 16 wholly above 0 (pilot [+.024, +.048]). If not, section 3's explanation is withdrawn from the page.
- C5 (record size). For each size, winner unchanged − plain tuned at 8 with its interval, dots for all 20 worlds, median and the share of worlds where reuse is worse. The page names the smallest size whose whole interval is below 0 and calls it a crossing for this world and this rival only.
- C6 (soft sheet). Even (tuned penalty) − winner unchanged; learned start − even; learned start + 10 − even + 10; each with a ±.03 margin for "no difference". Any outcome is printed; if the even sheet wins or draws, opening, sections 4 to 8, answer, closing table and readiness line all say so.
- Edges again on the final worlds before any table is read: scores along the penalty list, the recency list and the budget list for every arm, first for random search and the plain sheet, the arms the conclusion says are beaten.

**Budget.** Measured: 1.1 processor seconds per world for conditions 1 to 5 (1.3 with 120 jobs), 15 per world for the soft sheet; the longer budget list adds little (it is a table lookup). Conditions 1 to 5: 250 worlds, about 4.8 minutes. Soft sheet: 10 worlds with more arms, about 3 minutes. Total about 7.8, on top of 11.3 used: **19.1 of 20, which passes the 80% line (16).** This needs the coordinator's yes before stage 2 starts. The cut written down beforehand, if the answer is no: conditions 2 and 3 on 10 worlds, soft sheet on 6 worlds with the 30-step arms dropped: about 4.4 minutes, total 15.7. One final world is timed on the busy machine before the rest is queued, and the sum is added up after every call.

## 8. Drawings

1. **The sheet as a graph.** Four readings on the left, node 1 (join) and node 2 (second term) in the middle, hours on the right; the chosen operations in words on the nodes; the dials drawn outside the graph, on the fitting. Labels clear of every line.
2. **A search on one task.** Trainings (log scale) against lost share: best check found (falls), exam error of the kept setting (falls, then rises), best exam error among those tried (falls); the reused winner as a level line.
3. **Three hand-overs.** One record drawn as a table (past tasks × settings); three arrows out of it: one cell column (the winner), the columns sorted (the order), the axes with a number each (importance).
4. **Tau by hand.** Two columns of four shapes with lines joining equal shapes; one crossing = one discordant pair.
5. **Variance share against price of fixing.** The four-cell table as two small bar groups per task; beside it the measured three rows of 6.3 as bars per axis.
6. **Arms against budget**, one panel per likeness; simple rivals drawn as strongly as the transfer arms; the even soft sheet as a level line.
7. **Record size.** Dots for every world at each size, median marked, the plain tuned sheet and random search as bands; no failed world hidden under another.
8. **The bill.** Stacked bars in trainings: record, then per new task, for 1, 10, 100, 1,000 future tasks.
Every drawing has a text alternative that states no practice answer.

## 9. Labs (each opens with a result, no guessing step)

1. **Budget and book.** Controls: trainings (1 to 924), likeness (three values), jobs in the new book (10 to 30, or 120). Shows all arms' lost share at that point and the search curve of drawing 2. Built from the same results file as the tables of sections 3 to 8; `check_claims.py` compares lab values with the section tables, not with the lab's own recipe.
2. **Record size and bill.** Controls: past tasks (1 to 24), tries per past task (8 to 924), future tasks (1 to 1,000). Shows the reused winner against its rivals and the bill with its break-even, or the words "no break-even: the rival never gets there". Slider ends are tested against the uncut calculation; every control is dragged to both ends at every screen size and looked at.
Where a lab's number differs from a table beside it (fewer worlds, another budget), the lab says why.

## 10. Practice (answers here, not in the body; each hint run before printing)

1. Five shapes ranked 1 to 5 on one task and 2, 1, 4, 3, 5 on another: τ? (ten pairs, two discordant: (8 − 2)/10 = 0.6.)
2. A four-cell table of two dials on two tasks (other numbers than S4's): variance share of each dial on task 1, price of fixing each at the pair's favourite; which dial do you search again?
3. Lost share from three errors (floor 3.0, best 1.2, chosen 1.5: 0.167), then: an arm scores −0.05; how is that possible? (It is not one of the 924.)
4. Bill: a record of 12 past tasks with 64 tries each; reuse costs 1 training, the rival reaches the same quality at 17. Break-even? (768/16 = 48 new tasks.) Then: the rival never reaches it; what does the record buy?
5. A table reports "our transferred architecture beats random search". List what you would ask before believing it (S6's seven items); two of them are hidden in the given description.
6. Two settings differ by 0.2 hours in true error; the check noise is 0.3 hours. Chance of keeping the worse one? (Φ(−0.2/(0.3√2)) = Φ(−0.471) = 0.32.) How many alike tasks must be averaged to bring it under 5%? (Need 0.2√N/(0.3√2) ≥ 1.645: N ≥ 12.2, so 13.) Which assumption makes this too kind?
7. Design: you may run 300 trainings in all before ten new kinds of job arrive. Split them between a record and the new tasks, using the tables of sections 6 and 7; say what you would measure first. (No single right answer; the solution names the measured rows it rests on and says that the plan itself was not run.)
Before hand-in, the page, the program outputs, the lab states and the screen-reader labels are searched for every number asked.

## 11. Symbols and words

From `sm-terms.md`, unchanged: task, family, past and new tasks, N_task (past tasks in the record), *looking up similar past tasks*, *start well*, K_0, *training* for one fit (M35's *try*; said once), *record* (M35's *logbook*; said once), *dial* as in M32 (a number chosen by plain trying), *crossing* as in M31.

New here (proposed for a "META, round 37 (after M36)" entry):

| Symbol or word | Meaning and limits |
| --- | --- |
| *shape* | the wiring of a sheet: which operation at each node. The page's word for an architecture in its own world |
| *setting* | a shape with its dials (as in M35: one choice of everything) |
| *axis* | one of the four choices that make a setting: join, second term, penalty, recency |
| *check score*, *exam* | what a search may choose by; what it may not |
| *lost share* | (chosen − best of the space) ÷ (plain average − best of the space), on the exam |
| B | trainings spent on one new task (budget). Not the meta-batch; b in the sine tasks is a phase |
| T; R = N_task · T | trainings per past task; the record's bill |
| N_new | future tasks in the bill, written "future tasks" where M is near |
| ρ | likeness: share of tasks keeping the family's favourite second term. Built. M31 uses ρ inside one quoted condition only |
| τ | Kendall's tau between two rankings, M36 only; τ_ent is the entropy temperature in Meta-RL |
| *share of the variance*, *price of fixing* | the two measures of S4 |
| a_c | strength of column c in the soft sheet; the NAS lesson and DARTS write α, which is the inner step size here |
| *good quarter* | the best quarter of the record's settings by mean rank |

Worlds taken: floor sander's quote book, Kasia (M36). Reserved: final worlds 3601 to 3620; development 1 to 10.

## 12. Links

Out: `automl-neural-architecture-search-nas` (space, candidate, mixtures, DARTS, shared weights), `automl-as-meta-learning` (settings from past datasets, covering list), `learned-optimizers-learning-to-optimize` (one sentence, one dial), `meta-learning-at-scale-scaling-laws` (how results bend with the number of tasks), `meta-learning-problem-formulation`, `cross-validation-hyperparameter-tuning`, `regularization-l1-l2-elastic-net-dropout`, `meta-train-meta-test-split`, `meta-learning-evaluation-task-shift-adaptation-baselines`, `maml-model-agnostic-meta-learning` (a start adapted in a few steps), `bias-variance-tradeoff-learning-curves`. All published in the catalogue as of today; ids to be compared with `navigation.js` by node import on the built page. `meta-overfitting-when-meta-learning-helps` is still planned: linked without anchor, as the brief allows inside the module.
In: `automl-as-meta-learning` already links here ("experience with network designs"); nothing there needs to change.

## 13. Claim ledger

How read: **P** = page image of the PDF rendered and read; **T** = running text of the PDF read; **A** = abstract on the official arXiv page only; **C** = computed here. The PDFs were fetched by the first author; the second author read the saved texts and images again and did not fetch them anew.

| Claim | Source | How read |
| --- | --- | --- |
| Reusing the best architecture of other tasks did worse than a 50-architecture random search on both search spaces: percentile 77.17 against 97.91 at cell level; the authors: direct transfer "performs significantly worse than random search" | Duan and others 2021, TransNAS-Bench-101 (arXiv 2105.11871), Table 4 and section 5 | P (rows RS, REA-tfs, REA-transfer, PPO-tfs, PPO-transfer, CATCH, DT, Global Best of the cell-level block are all printed, not only the deciding one) and T |
| Their conditions: seven vision tasks on the same images; each candidate fully trained; DT = for each task the best architecture of the six others, averaged; RS = 50 architectures per trial, chosen by validation score | same | T |
| Policy transfer (PPO pretrained on one task) ended below PPO from scratch, 94.94 against 98.07; CATCH 98.45; an evolutionary search started from the ten best of the source task 99.02 against 99.06 from scratch | same, Table 4, cell level | P |
| Rank correlations between tasks from 0.817 down to 0.429 (macro space); autoencoding against segmentation 0.691 in one space and 0.0961 in the other; correlations fall fast when only the top half of the networks is kept, some below zero | same, section 4.2 | T |
| Benchmark size 51,464 trained models, 193,760 GPU hours | same, abstract and introduction | T |
| CATCH as described there: PPO controller, an evaluator that predicts performance, a context encoder, policy meta-trained on low-cost tasks | same, section 5 | T (CATCH's own paper not opened; nothing is quoted from it) |
| Correlation of accuracies over all architectures: CIFAR-10 against CIFAR-100 validation 0.968, CIFAR-10 against ImageNet-16-120 validation 0.827; among architectures above 93%: 0.587 and 0.563 | Dong and Yang 2020, NAS-Bench-201 (ICLR), Figure 4 panels A and C | P (figure panels rendered large) |
| The authors say that moving the best architecture of one dataset straight to another does not reliably give a good result, and call for better transfer methods | same, page 7 | P |
| In NAS-Bench-201's own table, random search and a ResNet stand close to the searched results (RS 93.70, ResNet 93.97, optimal 94.37 in one column) | same, Table 5 | P, but the rendered clip has no column heads. **Not to be printed** unless stage 2 renders the full table with its heads |
| Relative improvement over the average random architecture is small and sometimes negative (Table 1: from −3.44 to +2.87 percent) | Yang, Esperança and Carlucci 2020 (ICLR, arXiv 1912.12522), Table 1 | P |
| The way a network is trained often matters far more than which architecture is used: over 3 points between simplest and fullest protocol against a best 0.69 over random sampling on CIFAR-10 | same, section 4.2 | T |
| 32 architectures trained with two seeds: Kendall tau 0.48 between the two rankings; with two depths 0.54 | same, section 5.3 | T |
| Importance of a dial as its share of variance (functional analysis of variance), across 100 datasets; for support vector machines gamma, then complexity; checked by a random search that leaves one dial unoptimised; priors from the record improve search | van Rijn and Hutter 2018 (KDD, arXiv 1710.04725) | T |
| MetaNAS: a meta-architecture learned together with meta-weights during meta-training and adapted to a new task in a few steps; built to work with gradient-based meta-learning and gradient-based search | Elsken, Staffler, Metzen and Hutter 2020 (CVPR, arXiv 1911.11090) | A. No number and no comparison is quoted from it. Opening the full text is listed as an open point |
| DARTS, mixtures, first- and second-order approximation | the published NAS lesson | linked, not quoted |
| All numbers of section 6; hand cases of section 4 | own programs; hand cases by hand and to be run in `check_claims.py` | C |

**Published results beside ours, with both sets of conditions (no ranking between them).** TransNAS-Bench-101 found direct reuse *worse* than random search; our pilot found it *better* with thin books and *worse* with thick ones. Their side: full trainings on large image sets, so a clean check; tasks as different as classification and image translation; 50 trainings for random search. Our side: 10 to 30 jobs, a noisy check, tasks from one built family. Our clean-check control (6.5) goes the way of their finding. The page gives both and does not explain theirs by ours.

Not used, and why: T-NAS (Lian and others) was not opened; it is not named on the page unless stage 2 opens it. No site refused, bot-checked or stopped a fetch in the second author's session (one arXiv abstract page was opened by a guessed number, turned out to be another paper, and is not used).

## 14. Topic note of 2026-12-23, point by point

- *Related lesson `automl-neural-architecture-search-nas`, link by name*: done (sections 2, 5, 12); read in full where it borders (sections 4 to 7 of that lesson).
- *Teach here: learning an architecture or search start point from many tasks and adapting it to a new one*: the winner, the order and the dial importance are three things learned from many tasks; the soft sheet's learned start adapted by a few steps is the "search start point" in the published sense (S8, 6.7, page section 9). The page is honest that in our world the learned start did not beat starting even.
- *The core lesson is not a recorded prerequisite*: kept. It stands under "helpful" and is linked in the text; the page defines space, shape, operation and mixture in a sentence each.
- *Do not teach again: DARTS itself*: kept. The soft sheet is introduced as "all candidates at once with a strength each" and linked to section 7 of the NAS lesson; no derivation of DARTS's approximations.
- *Existing coverage compared by title and headings; read that lesson in full before writing*: its sections 4, 6 and 7 were read for this design; stage 2 reads it in full before the page is written.
- *Resolution: not yet reviewed*: to be set by the coordinator; the note file is shared and was not edited.

## 15. Open questions

1. **Budget**: the plan needs about 19.1 of 20 processor minutes (section 7). Yes, or the written cut?
2. **The first author's settled design is unknown.** This record follows their programs. If the coordinator's summary of that design said something else (for instance about the soft sheet, which is the second author's addition), it should be compared.
3. **The even soft sheet** may turn out to be the best arm in the final run. Then the lesson's plain answer becomes: "what carries best is the family of candidates, kept whole; choosing among them is what the thin book cannot afford". The story holds either way; the opening is written last.
4. **Recency** is a dial with no drift behind it in this world (the best value is "all" in 146 of 200 tasks). It serves as the dial that is noise-prone and need not be searched. Should a world with real drift in some tasks be added, so that the dial sometimes matters? Not piloted; it would cost a new condition.
5. **Price of fixing on the record is itself fooled by noise** (6.3, recency). A leave-one-task-out price was not piloted.
6. **C3 is the weakest claim** (interval [−.092, −.008] on ten worlds). The fallback wording is fixed in section 7.
7. **MetaNAS full text** and **T-NAS** were not opened. With only the abstract, the page can say what MetaNAS learns and adapts, and no number. Enough?
8. **NAS-Bench-201 Table 5** needs its column heads on a page image before any figure from it is printed.
9. **"Winner by mean rank"** was the first author's choice; mean check score and mean lost share were not tried. M35 showed that the three can name different defaults. Cheap to add as a side table.

## 16. Shared files that should change (none was edited)

- `sm-terms.md`: a round for M36 with the table of section 11, the world taken and the reserved world numbers.
- `docs/teaching/topic-notes/meta-learned-architectures-adapting-architecture-search-across-tasks.md`: status and resolution after review.
- Registration of the page, manifest line, ledger row, prerequisites (`meta-learning-problem-formulation`, `cross-validation-hyperparameter-tuning`, `regularization-l1-l2-elastic-net-dropout`), read time and status: stage 2, by proposal file as in M35, and only once the page file is in place for good.
- Nothing in `automl-meta.jsx` or the NAS lesson needs to change.

DESIGN READY

**Story in ten lines.** (1) A new kind of job, 14 entries in the book, 924 possible sheets, 24 kinds searched before: what carries over? (2) A sheet is a shape plus dials; one fit with its check is one training. (3) A search on the new task alone: the check keeps improving, the kept sheet does not; seven things a comparison must hold equal. (4) Carry-over one, the past winner unchanged: one training, beats random search at every budget when the book is thin. (5) Carry-over two, the ranked order: a little better, and no better than drawing from the good quarter. (6) Carry-over three, which dial mattered: variance share says "join", price of fixing says "second term"; only the second tells you what to search again. (7) The bill: 22,176 trainings for the full record, 3,072 carry nearly as much, six past tasks are the least that helps; break-even in the hundreds of new tasks, or none. (8) With a thick book a fresh search wins after about eight trainings and the past only halves the search. (9) A soft sheet that keeps every candidate, with no search and no record, draws with all of it; a learned start for it added nothing once both adapted. (10) Published results beside ours, each with its conditions: on clean checks and unlike tasks, direct reuse lost to random search.

**Pilot numbers (ρ = 0.5, ten worlds, lost share).** Winner unchanged .133; random search .213 at 16 trainings and .215 at 128; plain tuned .246; ranked order .104 at 16; good quarter .111 at 16; narrowed by price .146, by variance share .197; winner's shape with tuned dials .192. With 120 jobs: winner .108, random .072 at 16 and .019 at 128. Record of 1 / 6 / 24 past tasks: winner .409 / .186 / .133. Soft sheet (six worlds): even .112, learned start .096, both after 10 steps .085 and .082.

**World.** Floor sander Kasia's quote book: 4 readings, 28 two-node shapes × 33 dial settings, ridge fits, leave-one-out check, 24 past and 20 new tasks per world, likeness dial ρ.

**Open.** Budget approval; the unknown first design; whether the even soft sheet ends as the winner; recency without drift; MetaNAS read by abstract only.


## Design review

Independent design review, 26 December 2026 (META, round 41). Verdict: **APPROVED WITH CHANGES**. Change 1 replaces the lesson's main answer; it is not a matter of wording. The world, the programs and most arms stay.

**What the reviewer ran.** Own NumPy program written from section 3 (own draws, so none of the author's worlds): scratchpad `review41_m36/rev.py`, `agg.py`, results `rev_*.json`, tables `agg_*.txt`. Worlds 9411 to 9440, ten per likeness; the first ten again with 10 jobs, with 120 jobs and with standardised columns; 9431 to 9440 again with 10 jobs. Processor time 2.96 minutes of 4 (timed after every call: 3.4, 48.6, 66.7, 26.7, 31.9 seconds). Lost share as in section 3; mean over ten worlds; intervals are 95% t intervals over the ten paired world means. The default dials (penalty 0.1, all jobs) were written into the program before its first run.

| Arm | Trainings | ρ = 0 | ρ = 0.5 | ρ = 0.9 | ρ = 0.5, 10 jobs | ρ = 0.9, 10 jobs | ρ = 0.5, 120 jobs |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Winner unchanged | 1 | .175 | .159 | .085 | .193 | .112 | .132 |
| Even soft sheet, penalty 1 (no record) | 1 | .117 | .117 | .121 | .160 | .172 | .029 |
| Even soft sheet, penalty tuned | 11 | .111 | .110 | .108 | .159 | .172 | .021 |
| Plain shape, default dials | 1 | .227 | .276 | .254 | .291 | .283 | .241 |
| Plain shape, 33 dial settings tuned | 33 | .303 | .361 | .323 | | | .250 |
| Random search, all 924 | 16 | .219 | .238 | .217 | .293 | .303 | .094 |
| | 32 | .202 | .199 | .175 | .259 | .278 | .051 |
| | 128 | .197 | .174 | .153 | .235 | .276 | .015 |
| | 924 | .284 | .206 | .206 | .286 | .319 | .013 |
| Random search, the 308 settings fitted on all jobs | 16 | .116 | .132 | .139 | .171 | .184 | .083 |
| | 32 | .078 | .086 | .094 | .125 | .136 | .042 |
| | 128 | .043 | .039 | .049 | .090 | .094 | .005 |
| **All 28 shapes, default dials, best check kept** | 28 | .039 | .037 | .039 | .070 | .082 | .005 |
| Shapes in random order, default dials | 8 | .143 | .157 | .169 | .195 | .205 | .119 |
| | 16 | .090 | .097 | .105 | .127 | .149 | .062 |
| Shapes in the record's order, default dials | 4 | .145 | .110 | .050 | .139 | .069 | .082 |
| | 8 | .097 | .072 | .041 | .120 | .073 | .048 |
| | 16 | .039 | .035 | .039 | .061 | .078 | .005 |
| Ranked order of the 924 | 16 | .134 | .119 | .070 | .157 | .106 | .087 |
| Random in the good quarter of the 924 | 16 | .124 | .108 | .087 | | | .042 |
| Random in the good quarter, all-jobs settings | 16 | .083 | .073 | .063 | .129 | .086 | .047 |
| Winner first, then random all-jobs settings | 16 | .113 | .098 | .063 | .127 | .102 | .054 |

### Findings by question

**1. The main table and its cause.** The order of the pilot is reproduced on new worlds: random search over the 924 (.238 at 16) is worse than the reused winner (.159; difference −.078 [−.110, −.047], 10 of 10), ranked order (.119), good quarter (.108) and the even soft sheet (.117) are level. Random search over the 924 stops improving between 64 and 128 trainings and is worse when it has tried everything; "worse past 32" holds clearly only at ρ = 0 (924 against 32: +.082 [+.034, +.129]; at ρ = 0.5 +.007 [−.028, +.043]).

**The cause is not the thin book. It is the recency dial.** Two thirds of the 924 settings are fitted and checked on 60% or 30% of the jobs, down to 6 jobs for 5 weights. A search over the same shapes and penalties with all jobs (308 settings) improves all the way (128 against 32: −.047 [−.059, −.034], 10 of 10), passes the reused winner at 16 trainings at ρ = 0.5 (winner minus search +.027 [+.005, +.049]) and at 32 by +.074 [+.050, +.098]; at ρ = 0.9 the two draw at 32 (−.009 [−.046, +.029]). With 10 jobs in every new task the same holds (winner minus search at 32: +.068 [+.030, +.105]). At 128 trainings the 924-search picks a shortened book in 60% of tasks (.40 / .26 / .34 for all / 60% / 30%), although "all" is nearly always best on the exam. So the control of section 6.5 is confounded: 120 jobs make the book thick and also lift the smallest window from 6 jobs to 36. Section 6.4 and open question 4 had the clue (the exam prices recency at .005).

Plainer still: **all 28 shapes with the dials left at a default, best check kept: 28 trainings, lost share .037 to .039 at every likeness** (.070 and .082 with 10 jobs, .005 with 120). That beats the reused winner (−.137 [−.153, −.120] at ρ = 0; −.123 [−.152, −.093] at 0.5; −.046 [−.081, −.010] at 0.9), the even soft sheet (−.07, 10 of 10 at every ρ) and every arm of section 6.2. The check from 10 to 30 jobs is good enough to choose among 28 shapes. It is not good enough to choose among dial settings that shorten the book.

So the lesson as designed is mostly about choosing on a check that one dial has ruined, and its opening does not say so. The sentences "beats a fresh random search at every budget we tried, up to 128", "the loss is in choosing, not finding", "so the reason holds: it was the check", "tuning the winner's dials makes it worse" and claims C1 and C4 are withdrawn in their present form.

**2. Simple rivals in their best form.**
- Random search was not given its obvious repair. Tried here: one-standard-error rule (simplest setting within one standard error of the best check): −.026 [−.036, −.015] at 16; upper bound of the check instead of its mean: −.007. Neither rescues it. Taking the foolish dial out does (−.105 [−.129, −.082] at 16). LOO is already the average over all splits, so "more splits" is not available.
- "Plain shape, dials tuned" is the wrong plain rival: tuning its 33 dial settings makes it worse than leaving them at a default, .361 against .276 (−.085 [−.113, −.057], 10 of 10); tuning the penalty alone changes nothing (.277). The plain rival is "times, no second term, default dials, 1 training", and the fixed-shape search rival is "all 28 shapes, default dials".
- The even soft sheet is not a better model class: it loses to the 28-shape search by .07 in every world. It is the best one-training answer that needs no record: against the reused winner −.058 [−.071, −.046] at ρ = 0 (10 of 10), −.043 [−.069, −.016] at 0.5 (9 of 10), +.036 [−.008, +.079] at 0.9. Standardising the shapes' columns as the soft sheet does changes nothing in the order (winner .164, all-jobs search .112 at 32, 28 shapes .048, soft .110), so the comparison is even. Averaging the 28 shapes' quotes is poor (.24); averaging the first 8 of the ranked order equals the winner.
- What survives of the past, and it is a clean result: **shapes tried in the record's order reach the level of the whole search in 8 to 16 trainings instead of 28** (at 8: −.047 [−.081, −.012], −.085 [−.115, −.054], −.128 [−.178, −.079] against shapes in random order for ρ = 0, 0.5, 0.9), and at 8 trainings they beat the reused winner at every likeness. The ranked order of the 924 is weaker than a random draw from the good quarter at ρ ≤ 0.5 (+.046 [+.026, +.065] among all-jobs settings) because its head is one shape with neighbouring penalties: the "best singles in order" of AutoML as Meta-Learning. Ranking shapes removes the duplicates.
- "Winner first, then random, best check kept" (all-jobs settings) at 16 trainings is never worse than the winner (−.062, −.061, −.022) nor than random search (−.003 [−.009, +.004], −.034, −.076) at any likeness.

**3. Built in.** Built: the join is "times" in three tasks of four, so every record names it and its variance share is large; a task keeps the favourite second term with probability ρ, so the winner's level by ρ (.175 / .159 / .085 here, .198 / .133 / .068 in the pilot) and the falling price of the second term are the dial read back. At ρ = 0 the record's winner is "times" with a generic second term (length × wear or length + obstacles in all ten worlds), better than the plain default (.175 against .227) because it is a roomier sheet, not because the family told anything; the record-free soft sheet beats it in 10 of 10 worlds. The page must show ρ = 0 as that case and say that a record from strangers would give the same. Telling the world without labels: leaving one past task out and asking where the others' winner stands on its check gives percentile .185 / .145 / .093 for ρ = 0 / 0.5 / 0.9, but single worlds overlap (.118 to .338, .079 to .259, .028 to .157); the share of past tasks agreeing on a best shape overlaps too. So the honest advice is the hedge of point 2 (winner first, then search) or shapes in the record's order, which need no label; the leave-one-task-out figure is shown as a weak hint with its spread.

**4. Which dial mattered.** The four-cell table is right as computed (task 1: mean 5.5, variance 16.25; A's means 1.5 and 9.5, share .985; B's means 5 and 6, share .015; A fixed at a1 costs 0; B fixed costs 1 on one task). Faults: (a) B's favourite is a tie between b1 and b2; state the tie rule or change one cell. (b) The price is defined "as a share of the gain" but the hand case gives 1 in error units; use one form. (c) In `pilot7.py` the record's price is divided by (median check − best check) and the exam's price by (plain average − best): the rows of table 6.3 are not in the same unit and may not be compared number by number. (d) The record's price is a minimum over noisy check scores and is therefore biased towards "this dial pays" for any dial that adds noise; say so (the design does for recency). (e) The variance share is the first-order share of a functional analysis of variance on a full grid with equal weights; van Rijn and Hutter fit it on a forest and, in their check with one dial left at a default, the dials ranked high were also the costly ones to fix. The page may not say that the usual measure "points to the wrong dial" without adding that here the disagreement is built (join fixed, second term moving) and that in their data both agreed. Ownership: the accepted `automl-meta.jsx` does not teach dial importance (it lists Probst and others on tunability under sources for the best default only), and no row of the brief owns it. M36 keeps one short section: the four-cell table and one measured row, used for one decision: search the shapes again, leave the dials. The two "narrowed" arms go; in their place stand "28 shapes, default dials" against "the winner's shape, 33 dial settings". Linked, not taught: defaults, covering lists and logbooks (AutoML as Meta-Learning).

**5. Is a sheet an architecture?** Acceptable as a toy if the page says three things near the start: a shape is the wiring of a formula with five fitted weights, not a network; the space has 28 shapes, so it can be searched whole in 28 trainings, while NAS-Bench-201 has 15,625 architectures and TransNAS-Bench-101 4,096 and 3,256; and for that reason the page shows which mechanisms exist, not how large they are for networks. "Architecture" is used for the papers, "shape" for the sheet. From the published NAS lesson: link section 2 (search space), section 4 (candidate, operation, cell) and section 7 (mixtures, the nested problem, first- and second-order DARTS, discretisation); nothing of section 7 is derived again, and the soft sheet is introduced as "every column kept, one penalty" before the link. MetaNAS: the abstract was opened again today on arxiv.org (no refusal). Ruling as proposed: one sentence saying what MetaNAS proposes (a meta-architecture learned together with meta-weights, adapted to a new task in a few steps, built for gradient-based meta-learning and gradient-based search), no number, nothing about results beyond "the authors report", and the words "read from the abstract only" in the sources. T-NAS stays unnamed.

**6. Sources.** Checked on the saved page images: TransNAS-Bench-101 Table 4, cell level: RS 97.91, REA-tfs 99.06, REA-transfer 99.02, PPO-tfs 98.07, PPO-transfer 94.94, CATCH 98.45, DT 77.17 (macro level: DT 83.59, RS 98.18 in the saved text); NAS-Bench-201 Figure 4: panel A .968 and .827, panel C .587 and .563; Yang and others Table 1: lowest −3.44 (ENAS, CIFAR-100), highest 2.87 (StacNAS, CIFAR-100). All agree with the ledger. In `nasfrust.txt` the rows of Table 1 are shifted against their names: only the image may be used. Found in the running text and not checked on an image: 51,464 models, 193,760 GPU hours, .817, .429, .691, .0961, tau .48 and .54. Name each paper's own measure: Spearman in TransNAS, "correlation coefficient" of accuracies in NAS-Bench-201, Kendall's tau in Yang; S2 may not call the NAS-Bench-201 figures tau. Table 5 of NAS-Bench-201 stays out. With change 1 the paragraph "published results beside ours" becomes simpler: both there and here a modest fresh search beats direct reuse.
What lies in `archmeta/papers/`: four text dumps stamped arXiv 1912.12522v3, 2001.00326v2, 2105.11871v1, 1710.04725v2 and ten page images (nasfrust-t1, -t1b, -f89, -f89b; nb201-p7, -p8, -fig4a, -fig4c, -t5; transnas-t4), written 11:39 to 11:44 on 26 December by the first author with `render_pages.py` and `render_clip.py`. The PDFs themselves are not in the scratchpad. The ledger says the first author fetched them and the second author only read the saved files; the first author left no notes, so how they were fetched and whether any site refused is not recorded. Nothing was deleted. Decision for the coordinator.

**7. Budget.** Limit **22** processor minutes counted (11.3 used), **stop and ask at 19**. Plan, about 18: gate on development worlds 1 to 10 with the new arms at three likeness values, 0.6; finals on 3601 to 3620: three likeness values 60 worlds, 10 jobs at ρ = 0.5 and 0.9 40 worlds, 120 jobs 20 worlds, record size 1, 3, 6, 12 on 10 worlds each 40 worlds: 160 worlds at about 1.5 seconds, 4.0; soft sheet with learned start on 10 worlds, 10 slope steps, forward differences (20 fits a step instead of 38), capped at 2.0. The even soft sheet (penalty 1 and tuned) is closed form and runs on **every** final world of every condition. Cut entirely: the sparse-record sweep (8, 32, 128 tries of the 924) and the equal-rows condition; the record that matters is 28 shapes at default dials for each past task (24 × 28 = 672 trainings), read off the full record at no cost. The 30-step arm only on worlds 3601 to 3604 and only if the cap allows. Written cut if the timed first world is slow: record size on sizes 1, 6 only, then 10 jobs at ρ = 0.5 dropped.

**8. Words and world.** Kasia, the floor sander and the quote book are free. Because the world is about floors, the page never says "floor" for a level: "the plain average" (practice 3 and the program's printed names `floor`, `ceiling` change). *Join* is too close to M42's *joining rule* (sum, the longer of two): the axis is called **first term** (its operation: times, plus, the larger, the smaller). *Shape*, *second term*, *good quarter*, *price of fixing* are free. *Sheet* and *kind* met M44's words while this review was written (round 42: the moth sheet, past sheets, exam sheets, old and new kinds): write "reckoning sheet" and "kind of job" in full, never "past sheets", "new sheets" or "new kinds". *Lost share*: say once that it is M35's regret as a share of what the plain average loses. *Record*: say once that M35 calls it a logbook; M30's "the record" is another thing. Kendall's tau in words, no bare τ (M9, M24 and M39 use it). ρ always as "likeness ρ" (M45 has "closeness rho"). No letter T for trainings per past task (M17's box, the task): words. Recency: acceptable only as the page's exhibit of a dial that shortens the check, said in section 2 ("no kind of job drifts in this world; the dial is there because a careless list would hold it"), with every search shown with and without it.

**9. Practice.** No answer stands in the body except one: practice 6 asks for Φ(−0.471) = 0.32, which is the hand case of S5 with other inputs. Change its numbers. S3's hand case gives .133, the pilot's score of the winner: change it too. Checked by hand: practice 1 (0.6), 3 (0.167), 4 (48), 6 (13 tasks), S2 (0.667), S5 (0.32 and 0.010).

### Changes, in order of weight

1. **New main answer.** Section 1, the story (section 5) and the opening are rewritten around: a fresh search of all 28 shapes with default dials is the rival to beat and wins from 28 trainings at every likeness and book size tested; the past buys speed (shapes in the record's order: 8 to 16 trainings, 4 when tasks are very alike), not quality; the reused winner is a one-training answer that the record-free even sheet matches or beats unless tasks are very alike; searching dials on a thin book is where more search ends worse.
2. **Arms added to every condition:** random search over all-jobs settings; all 28 shapes at default dials; shapes in random order and in the record's order at default dials; winner first, then random; plain shape at default dials; even soft sheet with penalty 1 and tuned. Every table that shows a search over the 924 shows the all-jobs search beside it.
3. **Gate before any final (development worlds 1 to 10, the author's program):** all-jobs random search at 128 minus at 32 below 0, and 28 shapes minus winner below 0 at ρ = 0.5, each with its whole interval. If either fails, stop and report: then the two programs differ and that comes first.
4. **The simple rivals named** in the opening, every section with a comparison, the answer, the closing table and the readiness line: the 28-shape search, and the even soft sheet at one training.
5. **Built results labelled** where they are printed (point 3); ρ = 0 shown as "nothing of the family carries".
6. **Dial importance cut to one short section** with the repairs of point 4; narrowed arms removed.
7. **The space's size said openly** (point 5); MetaNAS by one sentence.
8. **Words** (point 8) and **practice** (point 9).
9. The bill is redone for the record that matters: 672 trainings; break-even from the measured saving per new task (28 minus the trainings at which the record's order reaches the 28-shape level, with its interval), or "no saving" where the interval of that level difference does not allow it.
10. Mention on the page, with both sets of numbers, that the first plan compared the reused winner with a search over 924 settings including the recency dial, and what that showed.

### What the opening must say under each outcome

- Finals as in the review (expected): "Kasia can try all 28 shapes in 28 trainings, and that beats copying the old winner. What the old searches buy is a shorter search: the shapes that did well before, tried first. One list on the page shows how a search fools itself: the dial that shortens the book."
- If at ρ = 0.9 the winner's interval against the 28-shape search includes 0: add "when the kinds of job are nearly alike, the old winner is as good and costs one training".
- If the even soft sheet beats the 28-shape search anywhere (not seen in 60 worlds): it is named first, everywhere.
- If the gate fails: nothing is written; report.

### Success lines for stage 2 (20 final worlds; median over worlds first, mean beside it; paired 95% t intervals over worlds; ten random orders)

- F1. 28 shapes minus winner unchanged, for each likeness, 10 to 30 jobs: interval printed; the sentence "the search wins" only where it lies below 0 (review: −.137, −.123, −.046).
- F2. Record's order minus random order of shapes at 8 trainings below 0 at each likeness; record's order at 16 minus all 28: "as good" only inside ±.02.
- F3. Winner unchanged minus even soft sheet with penalty 1, both one training: "no difference" only inside ±.03; otherwise the measured sign by likeness.
- F4. The dial: search over the 924 at 924 minus at 32, and all-jobs search at 128 minus at 32 (expected below 0). "More search ends worse" is printed only for conditions whose interval is above 0; otherwise "stops improving". Beside it the share of picks with a shortened book.
- F5. Winner first, then random (all-jobs) at 16: upper end of the interval against the winner and against random search below +.02 at each likeness.
- F6. The same arms with 10 jobs and with 120 jobs, reported as found.
- F7. Soft sheet: learned start minus even, and both after 10 steps: "no difference" only inside ±.03.
- F8. Search the shapes (28, default dials) minus search the dials (winner's shape, 33 settings): interval printed; price of fixing per axis on the exam in one unit.
- F9. Record size 1, 3, 6, 12, 24: record's order at 8 minus random order at 8, dots for every world, no threshold claimed.
- Edges before any table is read: scores along the penalty list for the default-dials arms (is 0.1 inside the flat part), and along the soft sheet's penalty list (review: the chosen value, averaged per world, lay between 0.01 and 0.3 on a list from 0.003 to 300).

**Computing limit:** 22 processor minutes counted in all, stop and ask at 19, sum written after every call.

## Stage 2: the gate and the frozen plan (26 December 2026, written before any final world was run)

**Program.** `meta_arch.py` (one NumPy file, the program that ships): the world and draws of `pilot7.py`, with the arms of the design review added and the narrowed arms removed. Names follow round 41 (first term, second term, plain average). Default dials: penalty 0.1, all jobs. Ties: the earlier setting in the list.

**The gate (development worlds 1 to 10, this program, 0.68 processor minutes; counted total 12.0).** Lost share, paired 95% t intervals over the ten worlds.

| Gate | Likeness 0.5 | Likeness 0 | Likeness 0.9 |
| --- | --- | --- | --- |
| (a) random search over the 308 all-jobs settings, 128 trainings minus 32 | −.019 [−.030, −.007], 9 of 10 | −.031 [−.039, −.023] | −.025 [−.044, −.006] |
| (b) all 28 shapes at default dials minus the reused winner | −.086 [−.123, −.049], 10 of 10 | −.146 [−.177, −.115] | −.020 [−.038, −.003] |

Both parts pass. The reviewer's findings hold in the author's program: at likeness 0.5 the winner .133, the even soft sheet .114, all 28 shapes .047, shapes in the record's order .073 at 8 and .043 at 16, random search over the 924 .201 at 32 and .290 at 924 (shortened book kept in 58% and 74% of picks), over the all-jobs settings .075 at 32 and .057 at 128. The differences are smaller than the reviewer's on their worlds (−.086 against −.123 for gate b) and have the same sign everywhere.

**Edges, read on the development worlds before the plan was frozen.**
- Default-dials arms along the penalty list (28 shapes, best check kept, likeness 0.5): .065 .065 .066 .063 .055 **.047** .039 .042 .047 .088 .157 for 0.0003 to 30. The default 0.1 lies inside the flat part; the best value (0.3) is .008 better. The default stays as fixed by the review before its first run; the page says that 0.3 would have been slightly better.
- Soft sheet along its penalty list (0.003 to 300): .228 .181 .145 .117 .106 .114 .140 .209 .338 .554 .756. Best at 0.3; penalty 1 is .008 worse. Chosen by check: 36 of 200 at the smallest value, none at the three largest. The exam curve rises steeply towards the small end, so a longer list there can only hurt the tuned arm; no widening. The tuned arm (.121) is not better than penalty 1 (.114): reported as found.
- Budget lists run to the whole pool for every search (924, 308, 28).

**Final worlds.** 3601 to 3620, never run before.
1. Likeness 0, 0.5, 0.9, 10 to 30 jobs: 20 worlds each.
2. 10 jobs in every new task, likeness 0.5 and 0.9: 20 worlds each.
3. 120 jobs in every new task, likeness 0.5: 20 worlds.
4. Record of 1, 3, 6, 12 past tasks, likeness 0.5: worlds 3601 to 3610 each.
5. Soft sheet with a learned start (`soft_start.py`): worlds 3601 to 3610, likeness 0.5; 80 steps on the record; 0, 3, 10 and (if the first world's time allows within a cap of 2.0 minutes) 30 steps on the new task, from the learned start and from even; forward differences.
The even soft sheet (penalty 1 and tuned) runs inside `meta_arch.py` on every world of conditions 1 to 4. Cut: sparse-record sweep, equal-rows condition, narrowed arms.

**Arms in conditions 1 to 4.** One training: winner unchanged; plain shape at default dials; even soft sheet with penalty 1. Lists: even soft sheet with tuned penalty (11); plain shape with 33 dial settings; the winner's shape with 33 dial settings; all 28 shapes at default dials. Searches at 1 to the whole pool, ten random orders: random over the 924; random over the 308 all-jobs settings; shapes in random order; shapes in the record's order; ranked order of the 924; random in the good quarter of the 924 and of the all-jobs settings; winner first, then random all-jobs settings.

**Success lines (medians over worlds printed first, means beside; paired 95% t intervals over worlds).**
- F1. All 28 shapes minus winner unchanged, each likeness: "the search wins" only where the whole interval is below 0. Gate values: −.146, −.086, −.020.
- F2. Shapes in the record's order minus shapes in random order at 8 trainings: below 0 at each likeness. Record's order at 16 minus all 28: "as good" only if the whole interval lies inside ±.02.
- F3. Winner unchanged minus even soft sheet (penalty 1): "no difference" only inside ±.03; otherwise the measured sign by likeness.
- F4. Search over the 924 at 924 minus at 32; all-jobs search at 128 minus at 32. "More search ends worse" only where the interval is above 0, otherwise "stops improving". Beside it the share of picks with a shortened book.
- F5. Winner first, then random all-jobs settings, at 16: upper end of the interval against the winner and against random all-jobs search below +.02 at each likeness.
- F6. The same arms with 10 jobs and with 120 jobs, reported as found.
- F7. Learned start minus even, and both after 10 steps: "no difference" only inside ±.03.
- F8. All 28 shapes at default dials minus the winner's shape with 33 dial settings: interval printed. Price of fixing each axis on the exam, in lost share (one unit), beside the share of the variance.
- F9. Record of 1, 3, 6, 12, 24 past tasks: record's order at 8 minus random order at 8, a dot for every world, no threshold claimed.
If a line fails, the coordinator is told before the page is written.

**Budget.** Counted so far 12.0 of 22. Planned: conditions 1 to 4, 160 worlds at about 1.4 seconds, 3.7 minutes; soft start capped at 2.0. Expected total about 17.7; stop and ask at 19. The first final world is timed before the rest is queued. Written cut if it is slow: record sizes 1 and 6 only, then the 10-job condition at likeness 0.5 dropped.

## Result of the final run (26 December 2026; worlds 3601 to 3620, run once)

Raw files: `public/learn-code/arch-meta/results/` (one per world and condition), tables in `results.json`. Lost share; mean difference with its paired 95% t interval over worlds; likeness 0 / 0.5 / 0.9 unless said. Processor time: finals 3.1 minutes (160 worlds at 0.8 to 1.1 seconds, soft start 50 seconds, rule start 4 seconds); counted total 15.2 of 22.

| Line | Result | Reading |
| --- | --- | --- |
| F1 all 28 shapes minus winner | −.152 [−.163, −.140]; −.124 [−.152, −.095]; −.031 [−.055, −.008] | the search wins at every likeness |
| F2 record's order minus random order at 8 | −.050 [−.070, −.030]; −.079 [−.099, −.059]; −.111 [−.145, −.078] | below 0 everywhere |
| F2 record's order at 16 minus all 28 | −.001 [−.004, +.002]; −.002 [−.005, +.000]; −.001 [−.004, +.001] | inside ±.02: "as good". At likeness 0.9 already at 4: +.006 [−.003, +.014] |
| F3 winner minus even soft sheet | +.076 [+.067, +.085]; +.043 [+.019, +.067]; −.046 [−.066, −.025] | not "no difference": the even sheet is better at 0 and 0.5, the winner at 0.9 |
| F4 search of the 924, at 924 minus at 32 | +.032 [+.006, +.057]; +.053 [+.016, +.089]; +.040 [−.005, +.085] | "ends worse" at 0 and 0.5; "stops improving" at 0.9. Shortened book kept in 61% of picks at 32 and 72 / 69 / 68% at 924 |
| F4 all-jobs search, at 128 minus at 32 | −.040 [−.046, −.034]; −.042 [−.049, −.035]; −.035 [−.049, −.022] | improves everywhere |
| F5 winner first then random at 16, minus the winner | −.074 [−.082, −.066]; −.062 [−.079, −.045]; −.021 [−.038, −.004] | upper ends below +.02 |
| F5 the same, minus all-jobs search at 16 | −.011 [−.018, −.004]; −.023 [−.034, −.012]; −.071 [−.092, −.049] | upper ends below +.02 |
| F6 10 jobs: all 28 minus winner (likeness 0.5; 0.9) | −.127 [−.162, −.091]; −.012 [−.030, +.006] | at 0.9 with 10 jobs the winner is as good: the review's conditional sentence applies there, and only there |
| F6 120 jobs, likeness 0.5 | all 28 shapes .006; even soft sheet .030; winner .131; search of the 924 at 924 minus at 32: −.037 [−.043, −.031] | with a thick book the dial does no harm |
| F7 learned start minus even | −.038 [−.048, −.027], 10 of 10 worlds | not "no difference": used unchanged, the learned start is better (.088 against .125; winner on the same worlds .162) |
| F7 both after 10 steps | −.008 [−.017, −.000] | inside ±.03: no difference |
| F8 all 28 shapes minus winner's shape with 33 dial settings | −.221 [−.243, −.198]; −.206 [−.244, −.169]; −.092 [−.125, −.059] | search the shapes |
| F8 price of fixing on the exam, likeness 0.5 | first term .044, second term .098, penalty .011, recency .005; variance share .246, .081, .081, .112 | one unit (lost share) |
| F9 record of 1, 3, 6, 12, 24: record's order minus random order at 8 | −.049 [−.097, −.001] (8 of 10); −.072 [−.111, −.033] (9); −.082 [−.112, −.052] (10); −.074 [−.118, −.029] (9); −.086 [−.117, −.054] (10) | no threshold claimed |

No line failed. Two came out otherwise than the pilots or the review's worlds suggested, and the page says what was measured:
- **F7.** In the six-world pilot the learned start was not shown to help; on ten final worlds it is clearly better than even when used unchanged, and level after ten steps. It stays behind the whole search of 28 shapes (+.040 [+.026, +.053] unchanged, +.028 [+.016, +.040] after ten steps).
- **Winner with a record of one past kind of job**: .528, because in 9 of 10 worlds that winner was a setting with a shortened book. Starting the hedge with it did harm (+.031 [+.009, +.053] against all-jobs search alone). On the page.

Done after the finals and marked so on the page: `rule_start.py`, the learned start said as one rule (+3.5 for the times column, −3.5 for the six columns built on the larger or the smaller): .102, better than even by .023 [.013, .033], worse than the learned start by .015 [.002, .027].

The opening is the review's "finals as in the review" form, with the even soft sheet named for one training.

### The twelve changes of the coordinator's message, and where each is

1. New main answer: opening, section 3 (table and list), section 4, the answer in section 8, the closing table, Readiness. What the first plan compared and showed: section 8, "What the first plan for this page compared", with the development worlds' numbers (`development-worlds/`).
2. Arms added in every condition (`meta_arch.py`); the search of the 924 stands beside the all-jobs search in the figure and table of section 2, in the lab, in section 8 and in the closing table.
4. Both simple rivals (28-shape search, even soft sheet) named in the opening, sections 2, 3, 4, 5, 7, 8, the closing table and Readiness.
5. Built results labelled: section 1 (what was built), section 3 (the winner's level; likeness 0 as "nothing of the family carries"), section 6 (variance share).
6. The hedge: section 5, with the leave-one-out hint shown as weak, with its ranges.
7. Dial importance: section 6 only, four-cell table with the tie removed, the price as a share, one unit for both rows, the bias of a price read off noisy checks, and van Rijn and Hutter's own agreement. Narrowed arms removed. AutoML as Meta-Learning linked for defaults, covering lists and logbooks.
8. Architecture honesty: section 1, "How small, and what follows from it". The NAS lesson's sections 2, 4 and 7 are named in the text; nothing of DARTS is derived.
9. MetaNAS: one sentence in section 9, "the authors report", no number, "abstract only" in the references.
10. Words: first term; no "floor" for a level; Kendall's tau in words; "likeness ρ"; "reckoning sheet" and "kind of job" in full; recency introduced in section 1 as the exhibit.
11. Practice 6 (0.3 and 0.25 hours: 0.198; four) and the lost-share hand case (2.5, 0.5, 0.8: 0.15) have new numbers.
12. The bill for 24 × 28 = 672 trainings: section 7 and the lab; break-even 56 (likeness 0 and 0.5) and 28 (0.9).

Sources: each paper's own measure is named (Spearman, correlation of accuracies, Kendall's tau); tables only from the page images; running-text figures marked so in the references; Table 5 of NAS-Bench-201 is not used. Ledger addition: the saved texts carry arXiv stamps (1912.12522v3, 2001.00326v2, 2105.11871v1, 1710.04725v2); fetched by the first author; route not recorded; arXiv, open access. Nothing was fetched to fill the gap.

## Stage 2, last part (26 December 2026, after the app restart)

The lesson was finished by a new author from the files on disk; nothing was run again except the checker and the browser checks. Changes against the description above: practice 2 now uses errors 2, 6, 4, 8 and 5, 9, 1, 8 (shares 0.20 and 0.80, price 0.2 for P), because 0.059 also stood in a drawing's screen-reader label; practice 6 now uses 0.25 hours and noise 0.2 (0.884, Φ = 0.188, N ≥ 3.46, four), because 0.198 also stood as an interval end in section 6. The checker's practice search had never run (it looked for a line break that the saved page text does not contain); it now runs. Section 2 states where the default penalty lies on the penalty list; section 5 names the two record-free rivals. Details in `review.md`.
