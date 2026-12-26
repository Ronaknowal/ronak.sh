# Meta-Learning Evaluation, Task Shift & Adaptation Baselines: research and design (stage 1)

Row M6. Id `meta-learning-evaluation-task-shift-adaptation-baselines`, exact title as above, section "The Problem & Its Evidence", intermediate, planned. 26 December 2026. Nothing is built. Pilot programs and `seconds.txt` are in the session's `scratchpad/meta-eval/`.

## 0. Limits of the pilots, read first

- Processor time: 234 seconds by the programs' own clocks, plus one run (pilot 2, seed 3) that a 110-second limit ended before it wrote anything. So **between 3.9 and 5.8 of 25 minutes**. Peak memory, measured once on pilot 1: 36 MB.
- Every number below is from tuning worlds 1 to 9. None goes on the page. Final worlds are not opened.
- Pilots 1 to 3 chose settings on fresh home kiosks of the same world. Pilots 4 and 5 (worlds 4 to 9) used settings fixed from pilots 2 and 3.
- **The world was changed once.** In pilot 1 the new kind of kiosk sold *less* on hot days. At the larger sizes that would have meant negative sales. It now sells *more* on cold days. The order of the methods had already changed places in the first version. The page says so.
- "Practised by two loops" had two or three settings, the others 18 to 48. It is not yet a fair row.

## 1. The reader's question and its answer

**Question.** A method scores well on new tasks drawn like the old ones. How do you test it for the day when the tasks change, and what must stand beside it before you believe that adapting was worth it?

**Answer in plain words.**

1. Write the plan before the test: which tasks, how they differ from the past ones, which methods, what is reported, and what would make you say no.
2. Change the tasks in more than one way and by known amounts. **Distance alone does not tell what will happen.** In our world a learned rule stayed first when new kiosks were only busier, and fell behind a rule without any past when they did something no past kiosk had done, at the same distance.
3. Beside the method stand: the past average without adapting, the few examples alone, one simple correction, and plain fine-tuning, each searched as hard as the method.
4. Show the score before adapting, after each number of examples, and the share of tasks that adapting made worse. In our world a rule that used only its own notes did harm on average for the first three days.
5. A setting chosen on familiar tasks trusts the past too much. A drill with made-up changes repairs part of that and costs a little at home.
6. An alarm can say "this task is not like the past". It cannot see what the examples do not contain.

**Simple rivals, said at the start and at the end:** own notes alone win at the unfamiliar kiosks from size 2 on, at 5 and 10 notes. The learned rule wins at home and at the busier ones.

## 2. Overlaps

| Idea | Taught there | Reminded here | New here |
|---|---|---|---|
| Family of tasks, two loops, average and trust learned from past tasks, unusual person, runners | Meta-Learning Problem Formulation | one sentence each | the runners become a planned test |
| Cards, intervals over cards and boxes, same cards for all | Few-Shot Learning & N-Way K-Shot Setup | "same kiosks for every method" | none |
| Clean splits, leaks, choosing on held-back tasks | Meta-Train / Meta-Test Split | one sentence | why choosing on held-back *home* tasks is still not enough |
| Benchmarks, order changes on other paper and on birds, average rank | Meta-Learning Benchmarks | one sentence and link | a shift with a known size and kind |
| Transfer against practising, number of past tasks, break-even of training cost, "learned habit" | Transfer Learning vs. Meta-Learning (in work) | the name *learned habit*, one link | break-even *inside* one task |
| Pull towards a usual value; surprise of data under a prior | Bayesian Inference & Conjugate Priors; Gaussian Processes (GP) | one line | used as an alarm |
| Coverage of stated ranges | Bayesian Meta-Learning (BMAML, VERSA) | link | none |
| Memorising past tasks, overfitting to tasks | Meta-Overfitting & When Meta-Learning Helps (planned) | named once | none |
| **New** | | | plan before the test; two kinds of shift at equal distance; drill; day-by-day curve with harm and worst tenth; alarm and its blind spot; when not to adapt |

**The written brief** asks for a nested task-split diagram with shared entities. That is now the core of Meta-Train / Meta-Test Split, so it is not repeated. Its other points are kept: matched budgets, no adaptation against fine-tuning against meta-learning, changed task distributions, many examples of one task do not replace many tasks (one row in the plan). Its task "audit a few-shot protocol" is practice 1. No topic-note file exists for this id. Title kept.

## 3. The story

World: **drinks kiosks in town parks.** A kiosk notes the temperature and the boxes of cups it used that day. After a few notes a program forecasts the boxes for any temperature. Everybody understands a shelf that is empty or a store that is too full. 120 past kiosks exist. Then the company opens larger park kiosks, and kiosks at the foot of a sledging hill, where cold days are busy.

| # | Section | Need | Bridge |
|---|---|---|---|
| 1 | A good report and a cold Saturday | The report was right about park kiosks. At the hill the forecast fails. What should have been in it? | "It works on new kiosks" hid the word *which* |
| 2 | Write the plan first | One sheet: tasks, changes, methods, settings, report, and when we say no. Filled in for the kiosks | the first empty line is "how far from the past?" |
| 3 | How far, and in which direction | Two new kinds, equally far from the average park kiosk: *busier* and *new on cold days*. Distance as typical gap in boxes; the part that no past kiosk's variation can explain | now something must be compared |
| 4 | What must stand beside it | Four rivals and why each is there: average kiosk, busy factor, own notes alone, fine-tuned average. Then the learned habit, by hand on two notes | with equal search, who wins where? |
| 5 | Same distance, different winner | Main figure. The control: put 12 hill kiosks into the past | this was one moment, after 5 or 10 notes. And before? |
| 6 | Day by day | Score before adapting, after 1, 2, 3 ... notes, and after more steps; harm; the season's bill | the mean hides who pays |
| 7 | Not one mean | Share of kiosks harmed, worst tenth | could another setting have prevented the loss? |
| 8 | Settings chosen at home | Trust dial: best at home, best at the hill. The drill: bumps at random places. A second drill never touches cold days | can a single kiosk notice that it is different? |
| 9 | When not to adapt | The alarm; six warm days keep it silent; one cold day wakes it | |
| 10 | What published tests found | three studies, with conditions | |
| 11 | The report, filled in | opening answered, checklist | |

Short route: 1 to 6, 8, 9, 11. Deeper: how the habit and its surprise are computed (end of 4), section 10.

## 4. World and exact parts

- Temperature x is scaled to 0 to 1. Park kiosk: y = b + h / (1 + exp(-(x - k)/.09)), with b ~ N(4, 1), h ~ N(10, 2.5), k ~ N(.45, .09). A note adds normal noise with spread 1.5 boxes. x is even in 0 to 1.
- *Busier, size s:* s times the kiosk's own S-curve, scaled to a root mean square of 1 over the grid. *New on cold days, size s:* s times max(0, (.4 - x)/.4), scaled in the same way. So both add a curve of the same typical height, s boxes. Units on the page: boxes and degrees (0 to 35).
- *Drill:* s times a bump at a random place with a random width (.1 to .3), same scaling. The *warm drill* has places from .5 up only.
- Score of a kiosk: *typical miss*, the root of the mean squared gap between forecast and true curve on a grid of 41 temperatures, noise excluded. Then the mean over kiosks.
- *Distance:* root mean square gap to the average past curve. *Outside:* what is left of that gap after removing the three directions in which past kiosks vary most. Both need the whole curve. In real life one has to use facts known beforehand (which place, which weather) and can measure distance only afterwards. The page says so.

**The methods.** All use one ready description of a temperature: a constant and 12 bumps, one width.

| Name on the page | What it does | What it has seen | Dial |
|---|---|---|---|
| average kiosk | one curve for all, never adapted | past notes | - |
| busy factor | average curve times one number | past, own notes | pull to 1 |
| own notes alone | curve fitted to the few notes, pulled to their mean | own notes, noise spread | pull |
| fine-tuned average | starts at the average curve, equal gradient steps for all weights | past, own notes | rate, number of steps |
| learned habit | average *and* spread of past kiosks (expectation-maximisation), then the exact normal answer | past, own notes | extra evenly spread trust |
| practised by two loops | start and one step rule (a matrix), learned with an outer loop on held-back past notes | past, own notes | width, rate, decay |

Learned habit: w ~ N(m, S). Forecast weights m + S Pᵀ(P S Pᵀ + s²I)⁻¹ r with r = y - P m. *Surprise* = rᵀ(P S Pᵀ + s²I)⁻¹ r. If the kiosk is drawn like the past and all is normal, it follows a chi-square distribution with K degrees of freedom. Our park kiosks are not exactly normal, so the limit is taken from other park kiosks (95th percentile).

**By hand** (checked by program). Two questions about a kiosk: how much busier is it on every day, and how much extra on cold days? Past spreads 3 and .1, noise 1.5. Notes as gaps to the average kiosk: cold day +6, warm day 0.

| Belief about the past | after the cold note: cold / warm | after both: cold / warm | typical miss (truth 6 / 0) | surprise |
|---|---|---|---|---|
| cold days never differed (3, .1) | 4.80 / 4.80 | 2.67 / 2.66 | 3.01 | 3.20, then 8.87 |
| both may differ (3, 3) | 5.33 / 2.67 | 4.97 / .83 | .94 | 1.78, then 2.76 |

Not adapting: typical miss 4.24. The usual 95% limits are 3.84 for one note and 5.99 for two: the first note gives no alarm, the second does. The tight belief spreads a cold-day surprise over warm days.

## 5. Pilots

**A. Same distance, different winner** (worlds 4 to 9, mean typical miss in boxes, 300 kiosks for each cell and world; between worlds the spread is .01 to .08 for adapted methods).

| | parks | busier 1 | 2 | 3 | cold days 1 | 2 | 3 |
|---|---|---|---|---|---|---|---|
| distance | 2.34 | 2.55 | 3.10 | 3.92 | 2.50 | 3.06 | 3.83 |
| outside | .26 | .29 | .32 | .37 | .48 | .85 | 1.22 |
| average kiosk | 2.03 | 2.21 | 2.72 | 3.51 | 2.28 | 2.92 | 3.73 |
| **5 notes:** own notes alone | 1.42 | 1.53 | 1.63 | 1.77 | 1.41 | **1.55** | **1.84** |
| fine-tuned, 10 steps | 1.04 | 1.12 | 1.27 | 1.47 | **1.24** | 1.68 | 2.20 |
| learned habit | **.95** | **1.01** | **1.13** | **1.25** | 1.27 | 1.89 | 2.57 |
| **10 notes:** own notes alone | .93 | 1.00 | 1.02 | 1.06 | .99 | **1.12** | **1.34** |
| fine-tuned, 10 steps | .84 | .93 | 1.04 | 1.20 | 1.03 | 1.46 | 1.98 |
| learned habit | **.73** | **.78** | **.82** | **.86** | .99 | 1.53 | 2.13 |

Habit minus own notes, 5 notes, six worlds: parks -.41 to -.53; busier 3 -.41 to -.65; cold 2 +.31 to +.42; cold 3 +.67 to +.86. The sign is the same in all six worlds, and at 10 notes too (cold 1 at 10 notes is a draw). "Average kiosk" is width .2 here; it has no choice that matters.

**B. Is "never seen" the reason?** Everything stays, but 12 of the 120 past kiosks stand at sledging hills (size 2). At cold 3 the habit goes from 2.57 to 1.97 (5 notes) and from 2.13 to 1.42 (10 notes; own notes 1.34). At home it costs .02. At busier 3 nothing changes (1.27, .87). So most of the loss goes when the past holds a few such kiosks. A rest stays.

**C. The dial chosen at home** (worlds 2 and 3, 400 kiosks, size 2 drill, 10 notes).

| World 3 | setting | parks | cold 2 | cold 3 |
|---|---|---|---|---|
| habit, chosen in parks | .01 | .72 | 1.35 | 1.92 |
| habit, chosen on the drill | 30 | .76 | 1.09 | 1.46 |
| habit, drill never on cold days | 10 | .73 | 1.19 | 1.64 |
| own notes alone, all three choices | 10 | .89 | 1.10 | 1.34 |

World 2 agrees for the first two rows (.73, 1.32, 1.84 and .78, 1.08, 1.39; own .91, 1.11, 1.34). So a large part of the change of places comes from trust chosen at home. The drill does not put the habit in front at cold 3. Dial values are divided by 30 in the habit.

**D. Day by day** (worlds 4 to 9).

| notes | 0 | 1 | 2 | 3 | 4 | 5 | 10 | 20 |
|---|---|---|---|---|---|---|---|---|
| parks: own notes alone | (2.05) | 5.51 | 3.31 | 2.22 | 1.69 | 1.43 | .93 | .68 |
| parks: habit | 2.05 | 1.56 | 1.33 | 1.17 | 1.05 | .97 | .75 | .57 |
| cold 3: own notes alone | (3.73) | 3.65 | 2.89 | 2.41 | 2.06 | 1.83 | 1.34 | 1.05 |
| cold 3: habit | 3.73 | 3.39 | 3.13 | 2.90 | 2.74 | 2.60 | 2.14 | 1.65 |

- Own notes alone has no forecast without notes; in brackets the average kiosk, which it would have to borrow.
- Harmed (worse than the average kiosk) in parks at 3 / 5 / 10 notes: own .50 / .32 / .16, habit .21 / .14 / .08. **Harm by the habit does not grow at the hill** (.13 / .06 / .01), because the average kiosk is so bad there. The page must not promise the opposite.
- Worst tenth at 5 notes: parks own 3.64, habit 2.01; cold 3 own 3.89, habit 3.65. **At the hill the habit has the worse mean (2.60 against 1.83) and yet the slightly better worst tenth.** At 10 notes own notes win both (2.34 against 3.02).
- Season in parks, adapting from the first note: own notes alone falls 4.9 boxes behind the average kiosk by the third adapted day and is level only on about the tenth. My sum over the table, with days 6, 8, 9 and 11 to 14 filled in between.

**E. More steps** (world 3, 5 notes, fine-tuning at rate .1). Parks: 0 steps 2.10, 10 steps **1.04**, 100 steps 1.26, 3,000 steps 2.42, worse than no step. Cold 3: 3.65, 2.15, **1.90**, 2.58. The best number of steps at home stops too early for the hill.

**F. The alarm** (worlds 4 to 9; limit from other park kiosks at 5%).

| share of kiosks with an alarm | parks | busier 3 | cold 1 | cold 2 | cold 3 |
|---|---|---|---|---|---|
| 5 notes | .04 | .21 | .12 | .36 | .62 |
| 10 notes | .05 | .19 | .14 | .44 | .77 |

Own notes after an alarm, habit otherwise, cold 3: 2.14 and 1.53, against 2.57 and 2.13 for the habit and 1.84 and 1.34 for own notes. Parks .98 and .74 (habit .95, .73). A rival, *leave one note out and take the method that foresees it best*, habit or own notes: 2.11 and 1.43 at cold 3, but 1.12 and .81 in parks. The alarm is cheaper at home, leaving-out is at least as good at the hill.

**G. Six notes, chosen days** (alarm at cold 3 / habit / own notes alone / average kiosk 3.73).

| days | alarm | habit | own | own in parks (average 2.05) |
|---|---|---|---|---|
| six warm days | **.05** | 3.20 | 2.37 | **3.73** |
| five warm, one cold | **.67** | 2.48 | 1.79 | 1.22 |
| four warm, two cold | .88 | 2.25 | 1.73 | 1.11 |

With warm days only, nothing in the notes tells hill from park, and the alarm is silent. Own notes alone is then far worse in parks than not adapting, but better at the hill. That second part is luck of this world: pulled to the mean of busy warm days, it guesses high for cold days, and at the hill high is right. The page says so or leaves the cell out.

**H. Practised by two loops** (world 3, one width): parks 1.11 and .91, cold 3 2.60 and 2.20 (5 and 10 notes). Same change of places against own notes at 5 notes, weaker than the habit at home. At 10 notes in parks it is level with own notes (.89).

**I. Edges.** Own notes choose bump width .35 out of .1, .2, .35, .5, .7, 1 in worlds 4 and 5, so .35 is not an edge. The habit's dial wins at its lowest value: 0 ("no extra trust") must be in the list, and then it is a true end.

## 6. Experiment plan, fixed now

**Settings.** Worlds 1 to 3, 400 fresh park kiosks each, lowest mean typical miss over the three. One setting for each method and each of 5 and 10 notes; the settings for 5 are used below 7 notes, those for 10 from 7 on. **24 settings for every method:** three widths (.1, .2, .35) times eight dial values. If a width or dial at the end of its list wins, the list is widened by as many values for *all* methods before the finals; 0 for the habit's dial counts as a true end. The practised rule is trained with 5 or 10 notes drawn at each step, 24 settings on worlds 1 and 2, one run at three times the length. The average kiosk uses the width of the fine-tuned average. Drill choices use the same lists on drill kiosks of size 2.

**Finals.** Worlds **101 to 120**, each with its own 120 past kiosks (20 notes each) and 400 new kiosks per cell, opened once. Same kiosks and notes for all methods. 95% t interval of paired differences over 20 worlds, every world shown; an interval containing 0 is "not settled". Intervals cover new pasts and new kiosks of this invented world, nothing else.

| | Comparison | Said beforehand | What else could come out |
|---|---|---|---|
| F1 | habit minus own notes, 5 and 10 notes: parks, busier 3, cold 3 | below -.10, below -.10, above +.20, whole intervals | any other sign: the opening is rewritten |
| F2 | habit with 12 hill kiosks in the past, cold 3 | closes at least half of the gap to own notes at 10 notes | less: "never seen" is not named as the main reason |
| F3 | habit chosen on the drill and on the warm drill, 10 notes | drill gains above .20 at cold 3 and costs below .10 in parks; warm drill gains less | the warm drill gains nothing: a drill helps only if it guesses the change |
| F4 | own notes minus average kiosk, parks, 1, 2, 3, 5 notes | above 0 at 1 and 2, below 0 at 5; nothing promised at 3 | - |
| F5 | alarm share at cold 3 with six warm notes, and with one cold day | below .10, above .40 | the alarm sees something: then find out what |
| F6 | alarm then own notes; leaving one note out; busy factor; fine-tuned; practised | described at every cell; no promise | - |
| F7 | harmed, worst tenth | described; the text names the method that wins each | - |

Main figure and table: typical miss at sizes 0 to 3, both kinds. No sentence says "far tasks hurt adapting" without the kind.

**Computing.** Settings about 1.5 minutes, practised search about 2, finals 20 times about 16 seconds, so 5 to 6 minutes; with the pilots 13 to 15 of 25. World 101 is run and timed first. Question to the coordinator at 20. Cut written down now: practised rule in ten worlds, then 15 worlds instead of 20, alike for all methods and by time only.

## 7. Published studies, with conditions

| Study | What it adds | Conditions to print |
|---|---|---|
| Guo et al. 2020 (four targets less and less like ImageNet) | Order by three facts written down beforehand: perspective, content, colour. 5-way 5-shot, Prototypical Network against fine-tuned last layer: crop leaves 79.7 / 88.7, satellite 73.3 / 80.5, skin 39.6 / 47.2, chest X-ray 24.1 / 26.0. A random network gets 69.7, 58.0, 37.9, 21.8. Over all targets and shots MatchingNet (50.2) is below the random network (54.0) | ResNet-10, miniImageNet as source, 600 episodes. Fine-tuning leads on *all four*, so nothing changes places inside their table; the opposite order at home is quoted by them from earlier work |
| Kumar et al. 2022 | Same network, two ways to adapt. On the kind of data adapted to: all weights 85.1, last layer only 82.9 (ahead on 5 of 6). On shifted data: 59.3 against 66.2 (last layer ahead on 8 of 10) | good pretrained features and a large shift; with worse features the order turned back. Not few-shot. Settings chosen on unshifted data |
| Gulrajani and Lopez-Paz 2021; Koh et al. 2021 (WILDS) | How to choose settings for a shift is itself open. DomainBed, plain training: validation on the training domains 67.0, leaving one domain out 63.8, choosing on the test domain 68.9. WILDS: choosing on a separate shifted set was similar or slightly better (Camelyon17 65.8 to 70.3, with spreads of 4.9 and 6.4; Amazon 53.8 both) | 20 random settings; 3 repeats. WILDS suggests its larger number of domains as a possible reason. Our drill is a third way and proves nothing for theirs |
| WILDS, Table 1 | Reports the worst region or the tenth percentile, not only the mean. Amazon: mean 71.9 at home, 53.8 for the tenth percentile of reviewers | the two numbers are different measures: do not call the difference the effect of the shift |

**Not used as evidence:** the Traffic Signs column of Meta-Dataset (fine-tuning 66.8 against 47.1 for prototypes, trained on ImageNet only, while at home prototypes lead 50.5 to 45.8). It would be the prettiest change of places, but Meta-Learning Benchmarks tells of near-copies in that source, which could favour any method that adapts to the examples. One sentence with that warning at most. Bennequin et al. 2021 name the case where support and query examples differ (*support-query shift*): one sentence in section 9, where notes come from warm days only.

**Real data.** No small open collection of many related tasks with a documented shift is on this machine, and nothing may be downloaded. The page says that the kiosks are invented, and what that means: they show what can happen, not how often.

## 8. Drawings

1. The report's one number beside three kiosk curves: park, larger park, sledging hill, each with its forecast.
2. The plan as a sheet with six lines; lines get filled as the lesson goes on, complete in section 11.
3. Two arrows of equal length from the average kiosk, one along the way past kiosks vary, one away from it; beside them the two added curves.
4. The hand case: two notes, two beliefs, two forecasts.
5. Main figure: typical miss against size, one panel for each kind, names on the lines, average kiosk drawn in.
6. Day by day, with the level "not adapted" and the stretch where own notes do harm.
7. Kiosk by kiosk: miss before against miss after, the diagonal, the harmed ones marked.

Colour follows the method, never the kind of kiosk. Charcoal, amber and two further hues with labels and dash patterns; no green; text at least 12 px at 390 px width.

## 9. Labs, playing at once

- **Move the kiosk.** A new kiosk drifts from park to busier to hill and back; two forecasts follow. Controls: kind, size, number of notes (0 to 10). Readout: typical miss of both and of the average kiosk. Question: at which size does the lead change, and for which kind does it never?
- **The trust dial.** The dial moves; two curves show the mean miss in parks and at the hill, with their lowest points. Control: which kiosks choose (parks, drill, warm drill).
- **Which days?** Notes fall on days that the reader can drag along the thermometer; surprise bar with its limit. Question: can the alarm sound without a cold day?

All run the page's own model (13 numbers, a 10 by 10 system). Null state: size 0. Still picture under reduced motion. Values at every slider end are tested against the program.

## 10. Practice (none answered in the body)

1. *Audit a report.* "Our method adapts to new hospitals: 84% after five examples, plain network 71%." Six facts are given (settings searched for one side only; no score before adapting; all hospitals from one city; mean only; ...). Name the missing rows and the one test to run first.
2. *One rainy note.* Past umbrella stands differ only in how busy they are (spread 4); rain never made a difference. Noise spread 2. A rainy note +10: forecast +8 for dry days too, surprise 5.0. Then a dry note 0: +4.44 for both, surprise 13.9. Alarm at 5.99?
3. *The bill.* Daily miss without adapting 3. With it 7, 4, 2.5, 2, then 1.5 on each adapted day. Behind by 4, 5, 4.5, 3.5, 2, .5, then ahead: from the seventh adapted day. What if one waits with four days of notes before using them?
4. *Equal distance.* Two new tasks differ from the average by (3, 3, 3, 3) and (0, 0, 0, 6). Both have distance 3. Past tasks differ only by a constant. Outside: 0 and 2.60. Which one worries you?
5. *How good is an alarm?* 200 new tasks, 10 of a new kind; false alarms 5%, hits 67%. 9.5 + 6.7 alarms expected, so 41% of them are right. What do you do with an alarm?
6. *Repair the plan.* A program chooses its steps on the same hill kiosks that it reports. Find it, repair it, predict which number moves.
7. *Your own plan.* A keyboard for a new language, or reading scales for a new school: fill in the sheet, with one change along the past and one away from it.

Task 2 repeats the hand method with other numbers and one question instead of two. The solution to 6 has to be run in stage 2 before any number is printed.

## 11. Symbols

From the shared list: T_i, K (notes of one kiosk; no classes here), theta (what past tasks taught), phi_i. New, deeper part of section 4 only: P (description of the noted days), m, S (average and spread of the past weights; **S is not the support set there**, said once), s² noise, r gap to the average forecast. "Size" and "distance" stay words. Words: *home* / *park kiosks*, *busier*, *new on cold days*, *own notes alone*, *learned habit* (as in Transfer Learning vs. Meta-Learning), *drill*, *alarm*, *surprise*, *harmed*, *worst tenth*, *typical miss*.

## 12. Prerequisites and links

**Prerequisites:** "Meta-Train / Meta-Test Split"; "Few-Shot Learning & N-Way K-Shot Setup" (both in the catalogue). I propose adding "Meta-Learning Problem Formulation" at integration.
**Out:** Meta-Learning Problem Formulation; Few-Shot Learning & N-Way K-Shot Setup; Meta-Train / Meta-Test Split; Meta-Learning Benchmarks; Transfer Learning vs. Meta-Learning; MAML (Model-Agnostic Meta-Learning); Bayesian Meta-Learning (BMAML, VERSA); Meta-Overfitting & When Meta-Learning Helps; Transfer Learning & Fine-Tuning: Reuse, Adapt, and Verify; Bayesian Inference & Conjugate Priors; Cross-Validation & Hyperparameter Tuning; Hypothesis Testing & Confidence Intervals.
**In (exist):** the five accepted lessons of this section, MAML, AutoML as meta-learning, Bayesian Meta-Learning. Few-Shot Learning promises "the full protocol for a report" here: section 11 delivers it.

## 13. Claim ledger

| Claim | Source | How read |
|---|---|---|
| Guo: order of targets, Tables 1 and 2, averages, ResNet-10, 600 episodes | arXiv 1912.07200 | paper's text (PDF), at its place |
| Kumar: averages, counts, conditions, settings on unshifted data | arXiv 2202.10054, sections 4.1, 4.2 and the part on feature quality | paper's text; theorem's statement seen, **proof not read, not used** |
| Gulrajani and Lopez-Paz: three ways to choose, Table 4, 20 trials, 3 repeats | arXiv 2007.01434 | paper's text |
| Koh: Table 1, Table 3 in appendix D.1, their possible reason | arXiv 2012.07421 | **page reader on the HTML copy; open both tables before printing** |
| Triantafillou: two sources kept for the exam, three rows, settings on ImageNet validation only | arXiv 1903.03096 | page reader; numbers for fine-tuning agree with the text reading in Transfer Learning vs. Meta-Learning |
| Bennequin 2021: definition | arXiv 2105.11804 | page reader; definition only |
| Near-copies in Traffic Signs | Meta-Learning Benchmarks | in the repository |
| Hand case, practice 2 to 5 | own | program |
| All pilot numbers | own | tuning worlds 1 to 9 |
| Outer slope of the practised rule | own | **not yet compared with finite differences** |

## 14. Neighbours

Transfer Learning vs. Meta-Learning has one row on a client from outside, where the learned habit fails too: we link it and do not claim the finding as new. New here is the pair of kinds at equal distance, the control, the drill and the alarm. An ice-cream van is taken in the RL module; ours is a drinks kiosk in a park. Nothing here counts past tasks or explains memorising.

## 15. Open questions

1. Is the drinks kiosk free, with umbrella stands (practice 2)?
2. The practised rule is a one-step rule of our own. Keep it as one described row, or drop it, since the learned habit already learns across tasks? I would keep it: otherwise a reader asks where the two loops are.
3. Section 5G, own notes at the hill with warm days only: leave the cell out, or explain the luck?
4. Is 25 minutes still the limit for stage 2? The plan needs 13 to 15 in all.

DESIGN READY

## Design review (26 December 2026, independent design reviewer for META)

**APPROVED WITH CHANGES.** The plan-first idea, the hand case, the harm figures and the alarm are right, and I find the change of places again with my own program. But the strongest simple rival is missing, the "warm drill" does touch cold days, and the change of places is partly built in. Computing: about 8 more minutes, about 14 in all.

Own checks: `scratchpad/metareview/m6a.py` (own world, own learned habit, own rivals) and `m6b.py` (drill, alarm); log `r6_a.log`. Settings on my tuning worlds 1 to 3, scores on worlds 11 to 18 of my own numbering, 300 kiosks for each cell. About one processor minute.

### What I recomputed
| Matter | Result |
|---|---|
| Hand case: 4.80 / 4.80, 2.67 / 2.66, 5.33 / 2.67, 4.97 / .83; misses 3.01, .94, 4.24; surprise 3.20, 8.87, 1.78, 2.76 | right |
| Practice 2, 3, 4, 5 | right (4.44, 13.9; seventh day; 2.60; 41%) |
| Season's bill: behind 3.5, 4.7, 4.9, then falling | right: level at about the tenth adapted day |
| Distances busier 3 and cold 3 | mine 3.89 and 3.76 |
| Harm of the habit does not grow at the hill; its worst tenth is better at 5 notes, worse at 10 | found again (3.49 against 3.82; 2.81 against 2.23) |

**Typical miss, 8 worlds** (habit minus own notes with 95% t interval over worlds):

| | parks | busier 3 | cold 3 | *hot days 3* | *warms up later, .2* |
|---|---|---|---|---|---|
| distance | 2.30 | 3.89 | 3.76 | 3.77 | 3.12 |
| 5 notes: own / habit | 1.46 / .95 | 1.75 / 1.25 | 1.82 / 2.42 | 1.92 / 2.00 | 1.56 / 1.34 |
| 10 notes: own / habit | .92 / .73 | 1.05 / .88 | 1.31 / 1.90 | 1.26 / 1.59 | 1.00 / 1.04 |
| difference, 5 notes | -.51 ± .04 | -.50 ± .04 | +.59 ± .06 | +.09 ± .06 | -.22 ± .05 |
| difference, 10 notes | -.19 ± .02 | -.17 ± .03 | +.59 ± .06 | +.33 ± .05 | +.03 ± .03 |

**The missing rivals** (5 | 10 notes):

| Method | chosen in | parks | busier 3 | cold 2 | cold 3 |
|---|---|---|---|---|---|
| own notes | parks | 1.46, .92 | 1.75, 1.05 | 1.54, 1.13 | 1.82, 1.31 |
| habit | parks | .95, .73 | 1.25, .88 | 1.75, 1.38 | 2.42, 1.90 |
| **pull to the average kiosk** | parks | 1.02, .78 | 1.43, 1.00 | 1.56, 1.18 | 2.07, 1.52 |
| **two beliefs weighed** | parks | .95, .73 | 1.25, .87 | 1.68, 1.28 | 2.18, 1.55 |
| habit | drill | 1.01, .77 | 1.23, .87 | 1.53, 1.13 | 2.01, 1.43 |
| **pull to the average kiosk** | drill | 1.10, .84 | 1.33, .94 | 1.49, 1.08 | 1.90, 1.28 |
| **two beliefs weighed** | drill | .96, .73 | 1.24, .86 | 1.62, 1.21 | 2.04, 1.37 |

### Changes
1. **Add "pull to the average kiosk"**: the average as start, every number of the curve equally free, one dial. It learns only the average from the past. Chosen on the drill it is level with own notes at the hill with 10 notes (1.28, 1.31) and at cold 2 (1.08, 1.15), and it beats own notes in the parks. It is the plain ridge, and the closed form of the fine-tuned average. It stands wherever own notes stand: opening, main table, answer, closing table, Readiness.
2. **Add "two beliefs weighed"**: the habit and the same habit with a wide spread, weighed by how well each foresees the kiosk's own notes. This is the soft form of the alarm. It costs nothing in the parks and wins back part of the loss at the hill. It replaces "alarm, then own notes" and leaving-one-out in the main table; those two get one sentence.
3. **"Own notes alone win at the unfamiliar kiosks from size 2 on"** holds against the learned habit only. Rewrite opening and answer: *at the hill it is better to trust the past less; own notes alone or a plain pull to the average, chosen on a drill, do this.*
4. **Finding or built in?** Both, and the page separates them. *Built in:* we chose one direction in which past kiosks vary and one in which they do not. A rule that learned where kiosks vary must be slow in the second. *Measured:* at which size the lead changes, how much it costs, how much a drill or a few hill kiosks repair. The world was changed once because sales would have become negative: say it as recorded.
5. **Add one kind that was not chosen for its result:** kiosks new on *hot* days, same formula mirrored. In my runs the same order follows at 10 notes (+.33) and hardly at 5 (+.09). It keeps the reader from "unfamiliar means own notes win". One column in the main table.
6. **Equal distance.** The distance is right, and it is fixed by the construction before any score: both kinds add a curve of the same typical height. Say why equal distance is not equal difficulty with practice 4's idea in the body, but *other numbers*: a kiosk that sells two boxes more every day, and one that sells four more on a quarter of the days, are equally far away; one note tells the first, only a cold day tells the second. "Outside" stays a described number, with no threshold.
7. **The warm drill touches cold days.** Its bumps are up to .3 wide: their typical height is .62 on the cold side against 2.51 elsewhere. In my runs it chose the same settings as the full drill at 10 notes. Cut the bump to 0 below .4, or call it "mostly warm". Then F3 is a real control. As planned it may fail for the wrong reason.
8. **Is the drill fair?** Yes, if three things are said: its size (2) was chosen by us, about four in ten of its bumps have their centre on the cold side, and nobody knows the size in life. It does not see the test kiosks. The table shows both choices for *every* method, not only for the habit.
9. **The control with hill kiosks.** Most of the loss, not all: right. The rest has two causes, and both can be shown. *Too few:* with 60 of 120 instead of 12, the habit reaches 1.45 and .99 at cold 3, better than own notes, but pays .17 and .09 in the parks. *Too mild:* with 12 of size 3 instead of size 2 it reaches 1.75 and 1.16, again better than own notes. Print one of the two, the second. Reason to give: one average and one spread must describe two kinds at once.
10. **Drop the practised two-loop rule.** It had no fair search, its outer slope is unchecked, and MAML, Transfer Learning vs. Meta-Learning and this lesson's habit cover it. One sentence: the habit already learns across tasks; two loops are another way, with a link.
11. **Harm.** Always named with its comparison, here the average kiosk, and with its unit: *shares are over kiosks, intervals over worlds.* State that a low share of harmed kiosks at the hill is a sign of a bad comparison, not of a good method. The bill counts a typical miss as the cost of a day; say that a real bill may weigh an empty shelf more.
12. **The alarm** is correct as a test. My runs: silent with six warm notes (.05), awake with one cold day between 0 and .3 (.49; yours .67, so name the range of that day). The blind spot needs one plain sentence beside the number: *six warm days are as normal at the hill as in the park, because the kiosks do not differ on warm days.* A second sentence for practice 5: an alarm means "find out", not "is new".
13. **The lucky cell** (own notes at the hill, warm days only): leave it out of the table. Keep only the parks half: own notes alone 3.7 against 2.0 without adapting. That is the lesson: examples from one corner can do harm.
14. **Edges.** Widen by the stated rule, but note that in my search with 10 notes own notes moved from 10 to 30 on the drill. Print every chosen setting.
15. **Practice world.** M8 has umbrellas in its practice. Take **a car wash and one rainy note**; the numbers can stay. Correct "ice-cream kiosks" and "trays" in the program's text.

### Published studies
Checked now through a page reader: Guo and others (79.7 / 88.7, 73.3 / 80.5, 39.6 / 47.2, 24.1 / 26.0; random 69.7, 58.0, 37.9, 21.8; average 54.0; ResNet-10; 600 episodes) and WILDS Table 1 (71.9 and 53.8, two different measures, as you say). **Open at the tables before printing:** WILDS appendix D.1 (65.8 to 70.3; Amazon), which my reader did not reach; Guo's average for MatchingNet; DomainBed Table 4. For Kumar, state in words that settings were chosen on unshifted data. The Traffic Signs sentence goes: a number that needs that warning carries nothing. Bennequin stays as one sentence. Choose three studies: Guo (order written down beforehand), Kumar (two ways to adapt change places), WILDS with DomainBed (how to choose settings is open).

### Borders
| Lesson | Keeps |
|---|---|
| Few-Shot Learning setup | cards, intervals, same cards for all |
| Meta-Train / Meta-Test Split | leaks, held-back tasks, nested diagram |
| Benchmarks | which collections exist, average rank |
| Transfer against meta-learning | number of past tasks, a layer for each, training bill |
| Meta-Overfitting (planned) | memorising past tasks, too few tasks. Here only the name |
| AutoML | choosing settings from past tasks |
| **This lesson** | plan before the test, kind and size of a change, harm day by day, drill, alarm, the filled-in report |

### Story: nine sections
1 A good report and a cold Saturday. 2 The plan, and how far in which direction (old 2 and 3). 3 What must stand beside it, with the habit by hand. 4 Same distance, different winner, with the control. 5 Day by day, and not one mean (old 6 and 7). 6 Settings chosen at home, and the drill. 7 When not to adapt. 8 What published tests found. 9 The report, filled in.
It stays a story if the sheet from section 2 is the thread: each section fills one line and says which line comes next. No section may open with a rule; it opens with what happened at a kiosk.

### Your questions
1. Drinks kiosk yes; umbrella stands no, see 15. 2. Drop it. 3. Leave it out, see 13. 4. The plan below.

### Plan
| Part | Minutes, one thread |
|---|---|
| Settings: average, busy factor, own, fine-tuned, pull, habit, two beliefs; 24 settings each; chosen in parks, on the drill, on the repaired warm drill; worlds 1 to 3 | about 2 |
| Finals: worlds 101 to 120, kinds busier, cold, hot at sizes 1 to 3, parks | about 5 |
| Control pasts, days 0 to 20, alarm by days | about 1 |
| **Together** | **about 8**, so 12 to 14 with the pilots |

Enough for intervals: eight worlds gave half-widths of .02 to .06; twenty will give less, and the smallest promised difference is .10. F1 stays for the habit against own notes. Add F1b: pull to the average (drill) against own notes at cold 3 and 10 notes, printed as it falls. F2's "half of the gap" stays. F6 loses the practised rule.

### Limits
I did not run: fine-tuning by steps, the busy factor, leaving one out, days 1 to 3, any real data. My world numbers are not the author's. No command was refused.

# Answers to the design review and the frozen plan (written before any final world was opened)

## A. The review's numbers, checked with my own second program (tuning worlds 4 to 9, 5 | 10 noted days)

Program: public/learn-code/meta-eval (kiosks.py, settings.py, worlds.py, report.py); raw numbers runs/tuning_worlds.json, table runs/tuning_worlds.txt.

- Pull to the average, settings chosen on parks: 1.03, .79 (parks) | 1.44, 1.01 (busier 3) | 1.58, 1.18 (cold 2) | 2.05, 1.52 (cold 3). Review: 1.02, .78 | 1.43, 1.00 | 1.56, 1.18 | 2.07, 1.52. Agrees. Chosen on the drill 1.05, .81 | 1.33, .95 | 1.50, 1.09 | 1.91, 1.35. Agrees within .07.
- Two beliefs, parks: .97, .74 | 1.25, .88 | 1.76, 1.39 | 2.22, 1.52. Review 1.68, 1.28 | 2.18, 1.55 in the cold: near. On the drill the best first weight of the free belief is .9, the end of a widened list. That end is a natural one: with weight 1 the method IS the learned habit with extra freedom, which has its own row (miss 1.272 and 1.272, .950 and .949). The list is therefore not widened again.
- Hot 3, habit - own notes: +.09 +- .08 at 5 days (review +.09 +- .06), +.33 at 10 (review +.33).
- 12 hills of size 3 in the past: 1.72, 1.15 at cold 3 (review 1.75, 1.16), against own notes 1.77, 1.32. Agrees.
- Alarm: six warm days .05; one day between 0 and 9 degrees .55; two .75.
- Warm drill, now 0 below 12 degrees (x < .4): it still repairs most: habit at cold 3 -.48 (drill -.55), cost in parks .03 (drill .05). The earlier claim "a drill that misses the change gains less" would have been nearly empty: what helps is mostly being freer at all, not aiming at cold days. The page will say what the finals show.
- New control: a past of 120 hill kiosks of size 3. The habit then reaches .98, .75 at cold 3, the same as a park habit in parks (.97, .74). So hill kiosks are not harder in themselves; the past lacked them.
- The first version of the world (kiosks that sell LESS on hot days) is kept as three more columns (sizes 3, 4, 6). For these methods a minus or plus sign changes little, so it is nearly the hot kind.

## B. Answers to the fifteen changes
1, 2, 3: done, both rivals in every table; opening and answer follow the finals. Alarm-then-own and leave-one-out are not run in the finals and not printed. 4: built in: one direction in which past kiosks vary (warm days) and one in which they do not (cold, hot). Measured: at which size the lead changes, the price, the repair. 5: hot 1 to 3 in every table. 6: own numbers. 7: the bumps are cut at 12 degrees, see A. (Corrected after closure round 1: this answered the point only halfway. The cut bumps still lie right beside the hill's days, so the warm drill alone cannot show that the place does not matter. Two farther drills were added after the finals, see I.) 8: said on the page. 9: done, plus 120 hills. 10: one sentence and link. 11: at the tables. 12: cold day = 0 to 9 degrees. 13: done. 14: lists widened twice for all arms (8, 24, 30 dial values times 5 widths = 150 settings each). 15: car wash, one rainy note; kiosks and boxes in the programs.

## C. Frozen plan
- Settings: runs/settings.json, chosen on worlds 1 to 3 only, 150 settings for every method, on parks, drill (size 2), warm drill (size 2), for 5 and 10 noted days. Edges: only the two-beliefs weight .9 on the drills (natural end, see A).
- Finals: `python worlds.py 101 120`, 20 worlds, 400 new kiosks each, all kinds and sizes in one run. Only cut allowed: fewer worlds (15, 10), for time, alike for all arms. Tuning world took 6.5 s, so about 2.2 minutes are planned.
- Interval: 95% t interval over worlds; "holds" means the whole interval is on that side of the mark.
- F1 habit - own notes, settings from parks, 5 days: parks and busier 3 below -.10; cold 3 above +.20. Hot 3 printed whatever it shows. The size at which the sign turns is read off for each kind.
- F1b pull - own notes, both chosen on the drill, cold 3, 5 and 10 days: printed as it falls, no expectation.
- F2 12 hills in the past (size 2, size 3): close at least half of the gap habit - own notes at cold 3, 10 days. 120 hills: within .05 of the park habit in parks.
- F3 habit, drill - parks: gain above .20 at cold 3, cost below .10 in parks. Warm drill: if its gain is at least half of the drill's, the page says that the drill need not hit the right place; if not, that it must.
- F4 own notes - average kiosk in parks at 1, 2, 3, 5 days: sign per day.
- F5 alarm at cold 3: below .10 with six warm days, above .40 with one day of 0 to 9 degrees.
- F7 share harmed and worst tenth: described only.
- Whatever fails is printed as failed.
- Computing so far: pilots 3.9 to 5.7 min, settings 4.1 (three rounds), tuning worlds .6: at most 10.4 of 25.
- SHA-256 at freezing: see D.

## D. Frozen files
```
9c66c3d273cce3d97af3873976703c60a0840bdedff4f579870e79143aa9ba4f *kiosks.py (frozen before the finals; after closure round 1 the farther drills were added to SHAPES and it is now 1e87e49fd44a83898823827a063a6a0dce2c3e8b86c18d2538c3ebd3492f352c, with the finals unchanged, as check_claims.py tests on world 107)
ce111e12a1a124d792faf88c64a5427e5d9d622b894579004aff2b47c92ca6f5 *settings.py
9b9ee16b051732ac487f1bf6fca61018faf34450e7ec57d0e9cd520ab1db72fd *worlds.py
a5af46f1cef9afdf534a31e81acbbd3e64e4de05f4176dc7b63d350787a74e05 *runs/settings.json
```

## E. Finals (worlds 101 to 120, run once, no cut used)

- F1 held: habit - own notes at 5 days -.484 +- .025 (parks), -.480 +- .035 (busier 3), +.686 +- .040 (cold 3). Hot 3 +.075 +- .034. The sign turns between size 1 and 2 (cold) and between 2 and 3 (hot).
- F1b: pull - own notes, both from the drill, cold 3: +.096 +- .025 (5 days), +.041 +- .018 (10 days). Own notes stay slightly ahead; in parks the pull leads by .39. The review expected them level at 10 days.
- F2 held: 12 hills of size 2 close 91% of the gap at 10 days, 12 of size 3 pass own notes. 120 hills: .96 against .95 in parks.
- F3 held: habit from the drill -.492 +- .029 at cold 3, +.055 +- .005 in parks. The warm drill -.423 +- .027: more than half, so the page says that the drill need not hit the right days. This contradicts the idea in the design that a drill which misses the change would help much less.
- F4: own notes - average kiosk in parks +3.60, +1.26, +.23, then -.29 (day 4), -.57 (day 5).
- F5 held: .05 with six warm days, .50 with one cold day, .72 with two.
- Found afterwards and marked so on the page: own notes with the width picked by the warm drill for 10 days are best of all at the hill (1.06) and worse in parks (1.07).

- Correction to F3 after closure round 1: the rule in C ("at least half of the gain, so the drill need not hit the right place") was too weak a test. See I.

## F. Practice 6, run after the finals
Same 20 kiosks chosen and reported 1.95; steps from the drill 2.07; first choice on 400 other hill kiosks 1.96 (+.01 +- .11). The optimism does not come from luck with 20 kiosks but from knowing the hill. The solution says so.

## G. Sources opened at the tables (26 December 2026)
WILDS Table 1 and Table 3 in appendix D.1 (HTML copy, read as text): Camelyon17 65.8 (4.9) and 70.3 (6.4), Amazon 53.8 and 53.8, Table 1's numbers are standard deviations over 3 or more repeats. DomainBed Table 4 (paper text): plain training 67.0, 63.8, 68.9. Guo Tables 1 and 2 and the averages in sections 7.1 and 7.2 (paper text): MatchingNet 50.21, random 53.99. Kumar Tables 1 and 2 (paper text).

## H. Computing
Pilots 3.9 to 5.7 min (one killed run counted at its limit), settings 4.1, tuning worlds .6, finals 2.2, dial .5, tests, practice runs and checks about 1.5: between 13 and 15 of 25 processor minutes. Clocks of the main programs: public/learn-code/meta-eval/runs/seconds.txt.

## I. Two farther drills, added after the finals on request of the closure reviewer
Program far_drill.py, output runs/far_drill.txt, 19.9 processor seconds. Same search as every arm (5 widths x 30 dials, worlds 1 to 3), scored on worlds 101 to 120, 5 noted days, against the choice in parks:

| settings from | habit: freedom | habit, hill 3 | habit, parks | pull, hill 3 | pull, parks |
|---|---|---|---|---|---|
| drill | 1 | -.492 +- .029 | +.055 +- .005 | -.13 | +.03 |
| warm drill | .7 | -.423 +- .027 | +.036 | -.14 | +.05 |
| far drill (21 to 30 degrees, cut at 18) | .15 | -.148 +- .016 | +.018 +- .004 | -.131 +- .005 | +.033 +- .003 |
| lake drill (hot days, size 2) | .05 | +.035 +- .017 | +.080 +- .005 | -.183 +- .007 | +.087 +- .005 |

The reviewer's numbers for the habit are confirmed. New: the pull gains from every drill, because its one dial counts on all days. So "a far drill does not help" is a statement about the habit, and the page says so. The lake drill picks width .5, the end of the list; with .7 and 1 added it picks .7 and gets worse at the hill (+.164) and in parks (+.255), so the end of the list does not hide a repair.
