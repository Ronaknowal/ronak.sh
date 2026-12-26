# Recurrent Meta-Learners (RL², SNAIL): stage 1 design

Topic id `recurrent-meta-learners-rl-snail`, section "Agents That Adapt", level advanced. 26 December 2026. Research and small pilots only; no repository file outside this folder was touched. Every number below comes from a program that ran (section 5 says which); numbers from papers are in the claim ledger.

## 1. The question and its answer

**Question.** Can a network learn to learn without changing a single weight at test time, because the learning happens in what it remembers?

**Answer in plain words.** Yes. Give a network with a memory what it did last and what came of it, never empty the memory while the task stays the same, and score it by everything earned over the whole stay with a task. Training then shapes fixed weights that turn "what happened so far" into "what to do now". That turning is a learning rule: a new cat is learned within a handful of meals, by a forward pass alone. The rule is as good as the family of tasks it was trained on, and only as good as the training managed to make it. Where the best possible rule can be computed, we can say how close it comes. Where one past meal must be found among many, a memory of one fixed size takes long to train, and a network that can look back at all earlier meals gets there much sooner: that is SNAIL.

**Opening (visible paragraph, no heading above it).** You feed other people's cats. A new cat comes to stay for twenty meals. Two bowls: dry food, which any cat eats six times in ten, and fish. You know from years of cats that one in three loves fish and eats it 95 times in 100, and that the others almost never touch it. Which bowl first? Nobody retrains you when a new cat arrives. What changes from meal to meal is only what you remember about *this* cat.

**After the page the reader can** say what is fixed and what changes in this kind of learner; compute when a test pays; name the inputs and say what breaks without each; say when the memory is emptied and what is scored; read a table against an exact best; recognise a rule trained for another family; say what attention repairs and where it is not needed.

**Prerequisites (exact titles).** "Meta-Learning Problem Formulation"; "Exploration vs Exploitation (ε-greedy, UCB, Thompson Sampling)"; "Partial Observability, Belief States & Recurrent Policies"; "Policy Gradient Methods (REINFORCE, A2C)". Helpful: "Bayesian Inference & Conjugate Priors"; "Self-Attention & Multi-Head Attention"; "MAML (Model-Agnostic Meta-Learning)".

## 2. The world: a cat sitter

| In the world | In the theory |
| --- | --- |
| one stay with one cat | one task T_i; one **trial** in the papers' sense |
| a meal: one bowl offered, eaten or refused | one action A_t, reward R_{t+1} = 1 or 0 |
| what the sitter remembers of this cat | memory h_t (the lesson's phi_i) |
| what years of cats taught | weights theta, fixed after training |
| a new cat | memory back to its start, h_0 |

- **Fish family (main).** Dry is eaten with chance .6 by every cat. Fish: .95 for one cat in three, .05 for the rest (mean .35). Testing fish costs something, so this family needs true exploration.
- **Plain family.** Two bowls, both chances drawn independently and evenly from 0 to 1: the bandit of the papers.
- **Hiding cat.** The cat hides in the same one of four rooms for the whole stay. A day (one RL episode) ends when it is found; then a new day starts. Here an episode has several steps, so "wiped each episode" and "wiped each trial" differ.
- **Boarding house.** Four cats at once, three bowls; each cat eats from exactly one bowl. At each of 16 meals a random cat comes. The meal that matters lies an unknown number of meals back.

Checked against the taken worlds in sm-terms.md: free. (The kennel of M38 is another setting; no dogs or weather here.)

## 3. The story, section by section

Eight sections. The bridge is the last thought of each.

| # | Section | Need for it | What the reader gets | Bridge |
| --- | --- | --- | --- | --- |
| 1 | A new cat, twenty meals | why an average is not enough | the family; one test by hand; what is fixed, what changes (small table in the words of "Meta-Learning Problem Formulation") | one test was easy; when is a second one worth it? |
| 2 | The best anyone could do | without a ceiling no score means anything | counts are all that matters; plan backwards over counts; 13.810 of 20. One line: for endless discounted play the Gittins index does this job | this needs the family written down and a table over all counts; can past cats teach it instead? |
| 3 | A network that keeps the notes | replace the hand-made notes | a memory that is updated each meal, weights fixed; the three inputs, each with the failure when it is left out | we have a machine; what must it be paid for, and when does it start afresh? |
| 4 | Empty the memory when, and score what | the two decisions that make it a learner | hiding cat: 2.5 looks then 1, against 2.5 every day; scored meal by meal the network never tries fish (12.0). Together: RL² | scores say it does well; is it *learning* during a stay? |
| 5 | Watch it learn one cat | a good average can come from a good fixed habit | same weights, forced histories, meal-by-meal curve; controls: untrained, memory emptied before each meal | how good is the rule beside rules nobody had to train? |
| 6 | The honest table, and other cats | rivals; limits | both families against exact, greedy, UCB, Thompson; trained on one family and tested on the other; 100 meals; what 30 measured cats and planning reach | counts are a small summary; what if one old meal among many must be found? |
| 7 | Many cats at once | a running summary must learn what to keep for every cat | boarding house; look back instead of summing up; attention needs cat and result side by side, a causal convolution puts them there; both = SNAIL. A better input also cures it, more slowly | choose |
| 8 | What to use | decision | table: gradient steps, memory, looking back, planning; published results with conditions; back to the first cat | practice |

RL² and SNAIL are named only after the reader has built each part. No tour of methods. Actor-critic training is one paragraph with a link: the update is the one of the policy gradient lesson, summed over the whole stay.

## 4. Derivations and exact numbers

**One test, by hand.** First offer fish once; if refused, dry for good; if eaten, fish for the rest. P(eaten) = 1/3·.95 + 2/3·.05 = .35. The test costs .6 − .35 = .25 meals. After "eaten", P(loves fish) = (1/3·.95)/.35 = .905, so fish is eaten next with chance .905·.95 + .095·.05 = .864. Gain per later meal: .35·(.864 − .6) = .0925. It pays when T − 1 > .25/.0925 = 2.70, so from T = 4. The exact plan agrees: dry first for stays of 1, 2, 3 meals, fish first from 4 (at 3: 1.800 against 1.747; at 4: 2.400 against 2.451). After "refused" P(loves fish) = .026.

**Exact best rule.** Conditions: the family is known; the cat does not change during a stay; meals are independent given the cat; the stay has T meals and every meal counts the same. Then the counts (eaten, refused) per bowl hold everything (order drops out of the likelihood). With V = 0 after the last meal, V(counts, m left) = max over bowls of p(1 + V(eaten added)) + (1 − p)V(refused added), where p is the chance given the counts: for the plain family (s+1)/(n+2). For T = 20 and two bowls there are C(23,4) = 8,855 count states at which to choose. No rule that sees only the stay can have a higher *average over the family*; on one cat a rule may be luckier. This is the belief planning of the partial observability lesson with counts as the belief: link, two lines.

**Gittins, one line with its condition.** Independent bowls, endless play, discount gamma < 1: choose the bowl with the largest index; optimal there, not for a finite stay. Own check (value iteration on a grid of 1,000 payments): at gamma .9 a never-tried bowl has index .7025, though its mean is .5; used for 20 plain meals, the rule gets 12.424 against the exact 12.431. In the fish family the index also applies (the bowls are independent), but we plan the finite stay exactly, so it stays a remark.

**Why each input.**
- *Last reward.* Without it nothing that depends on the cat ever enters the network. Its bowls are then chosen independently of the cat, so the average is at most T times the best fixed bowl: 12.0 (fish family), 10.0 (plain).
- *Last action.* "Eaten" means nothing without "what". If the network always takes its likelier bowl, it could in principle work out its own last choice from its memory; if bowls are drawn by chance (as in training) it cannot. So the input is needed in training and a help afterwards. The pilot shows exactly this: a hindrance, not a wall.
- *Has an RL episode ended.* By hand: a door leads to kitchen or study, even chances, same all stay. After a move the day ends with chance .3 and the next day starts in the kitchen. The sitter goes through the door and is seen in the kitchen. Without the flag the belief "door leads to the kitchen" becomes 1/1.3 = .769. With it: day not ended, 1; day ended, still .5. So the unflagged belief is a blur of a certainty and of no news at all. In the bandits and for the hiding cat the flag tells nothing new (a found cat *is* the end of the day): the page says so.

**What is wiped.** Hiding cat, four rooms, never the same room twice in a day: mean looks (1+2+3+4)/4 = 2.5. Memory kept over the stay: 2.5 on day 1, then 1 each day. Emptied each morning: 2.5 every day. No memory at all: 4 (each look right with chance 1/4).

**What is scored.** Meal by meal, dry (.6) beats fish (.35) at the first meal, and dry teaches nothing about fish, so every later meal looks the same: dry for ever, exactly 12.0. Summed over the stay: 13.81. The gradient must therefore carry later meals back to the first choice. Condition worth saying: on the *plain* family meal-by-meal greedy already gets 12.365 of 12.431.

**Best rule that remembers only the last meal** (all 32 deterministic rules, computed): fish family 13.111, plain 11.704. This is the exact floor for a network whose memory is emptied before each meal.

**Boarding house.** A cat's visits: 1st 1/3; 2nd 2/3 (first eaten, chance 1/3: sure now; first refused, 2/3: one of two bowls left, 1/2); from the 3rd on 1.  Mean over 16 meals and four cats: .757 a meal. Guessing: .333.

### Exact table, expected meals eaten in 20 (no sampling error)

| Rule | Fish family | Plain family |
| --- | --- | --- |
| know the cat already | 14.33 | 13.33 |
| **exact best** | **13.810** | **12.431** |
| try fish once, stay while eaten > refused | 13.731 | (made for the other family) |
| Thompson, told the family | 13.44 | 11.93 |
| UCB, best width searched on this family | 13.28 | 12.421 |
| greedy on (s+1)/(n+2) | 13.21 | 12.365 |
| best rule with one meal of memory | 13.111 | 11.704 |
| Thompson, even prior | 12.46 | 11.932 |
| UCB1 with its textbook width | 11.82 | 11.526 |
| greedy, told the family = always dry | 12.00 | 12.365 |
| random | 9.50 | 10.00 |

The plain family has almost no room: .07 meals lie between greedy and the best. That is why the paper's bandit alone could not carry this page, and it is said on the page.

**Two families crossed, exact rules.** Exact rule for fish cats on plain cats: 11.781. Exact rule for plain cats on fish cats: 13.288. **Longer stay, 100 meals, share eaten:** fish .7082 exact, .7027 UCB (.3), .6903 greedy, .600 dry; plain .6492, .6483, .6398.

## 5. Pilots

One thread through small.sh; runs side by side in one tensor. GRU with 32 numbers of memory; actor-critic; each step plays 256 fresh stays per run. The score of a trained network at 20 meals is **exact**: all eaten/refused sequences are followed with the network always taking its likelier bowl.

**What had to be found first.** With a learning rate of .003, one shared advantage mean and a critic that does not know how many meals are left, all runs fell into "always dry" or random play. Cures: the critic predicts value *per meal left*; the advantage is centred per meal position; rate .01; a longer credit reach (lambda .9 to .95); in the fish family a stronger push to keep trying (entropy .15). With a short credit reach (lambda .3) and weak push (.03) both fish runs stay at 12.00. Worth one paragraph on the page: *the slow learner must itself explore before the fast learner can learn to explore*. One plain arm of the settings search (lambda .5, rate .01) failed in all three runs, so the page must not claim that any setting works.

| Arm (seed) | Runs | Result, 20 meals, exact | Beside it |
| --- | --- | --- | --- |
| fish, 500 steps | 5 | 13.808, 13.809, 13.810, 13.810, 13.809 | best 13.810 |
| plain, 500 steps | 5 | 12.405, 12.394, 12.390, 12.377, 12.392 | best 12.431; greedy 12.365; tuned UCB 12.421 |
| fish, scored meal by meal, 400 steps | 5 | 12.0 five times | always dry 12.0 |
| plain, no reward input, 400 steps | 5 | 10.0 five times | ceiling 10.0 |
| plain, no action input, 400 steps | 5 | 12.10, 11.99, 10.0, 10.0, 12.10 | steps differ from the full arm (400, 500): equal in stage 2 |
| fish, no action input, 400 steps | 5 | sampled 13.64 to 13.88 (error about .05) | no loss seen here: always-likelier play lets it rebuild its action |

So on fish cats the network *is* the best rule to three digits; on plain cats it beats greedy by .01 to .04 and loses to a tuned UCB in all five runs. Both go on the page.

**Fish network, other cats.** On plain cats 11.74 to 11.78 (its own family's exact rule: 11.781). So the loss is the wrong family, not poor training. Fish never loved: 11.389 against 12 for always dry. Plain network on fish cats: 12.85 to 13.52, runs far apart (exact plain rule 13.288): the runs agree at home and differ abroad.

**100 meals (trained on 20).** Fish .702 to .707 (exact .7082, UCB .7027): holds. Plain .642 to .647 (exact .6492, UCB .6483, greedy .6398): between greedy and UCB. (4,000 stays each; error about .003.)

**Hiding cat,** 5 runs, 400 steps, looks on days 1, 2, 3, 4: kept 2.48 to 2.53, then 1.00 to 1.01; emptied each morning 2.47 to 2.52 on every day. Equal to the exact answers. (Trained on 12 looks a stay, +1 per cat found.)

**The strong simple rival.** Measure past cats, ten meals of each bowl, use the measured pairs as the list of possible cats, then plan exactly. 3 past cats: 13.36 on average (worst of 20 repeats 12.0); 10: 13.64 (12.0); 30: 13.807 (13.784); 100: 13.809. The network used 128,000 stays. So for two bowls the network buys nothing in score; it buys not having to write down the family or to plan. That sentence is needed on the page, and also why anyone would train: the table of counts explodes, and with pictures or mazes nobody can write the family down.

**Does it change its behaviour within a stay?** Same weights, histories forced from outside. Chance that the five fish networks draw fish next, beside the exact values (meals still to come, best play afterwards):

| History | Networks | Exact, dry / fish |
| --- | --- | --- |
| nothing yet | .74 to .88 | 13.699 / **13.810** |
| fish eaten | .97 to .98 | 16.970 / **17.286** |
| fish refused | .02 to .03 | **11.400** / 10.989 |
| fish eaten, refused | .67 to .95 | 12.278 / **12.389** |
| fish eaten, refused, refused | .02 to .09 | **10.200** / 9.773 |
| fish eaten twice, refused twice | .18, .48, .58, .62, .85 | 10.857 / **10.968** |

One eaten and one refused cancel exactly here (.95 against .05), so rows 1, 4 and 6 are the same belief with fewer meals left. The networks agree where the choice matters and split on the rare last row. (These are chances from the training policy; the scores use the likelier bowl.)

Average eaten per meal over the stay, fish networks: .350, .692, .692, .709, .709, .710 ... The jump after the first meal *is* the learning.

Controls, 20 meals, exact: the same weights with memory emptied before each meal 10.408 in all five fish runs, 10.78 to 11.70 on plain cats; best possible with one meal of memory 13.111 and 11.704; untrained networks 7.25, 11.9, 7.25, 7.53, 12.0 (fish) and 10.0 to 10.09 (plain). The emptied network is used in a state it never met in training, so 13.111 is the fair floor and 10.408 is not evidence about what one-meal memory could do.

*A fault caught on the way:* the first version of the emptied control changed the wrong class and returned the full network's numbers to every digit. The numbers above are from the repaired program. Stage 2 must test that the switch really empties the memory.

**Boarding house, four cats, 16 meals.** Best .757 a meal, guessing .333. Rate .005, 128 stays a step, push .2, scored on 300 fresh stays a run (error about .007). The step size falls over a run's planned length, so equal step numbers from runs of different length are only roughly comparable; stage 2 plans equal lengths. Raw inputs name the cat being fed *now* and the *last* bowl and result; which cat the result belongs to stands one step earlier. "Named" adds the last cat's name beside its result.

| Network | Weights | Runs | Step 200 to 300 | Later |
| --- | --- | --- | --- | --- |
| convolution (one step back) + attention, raw | 11,140 | 4 | .75 to .77 | .75 at 600 |
| two attention layers, raw | 10,052 | 3 | .46 to .48 | .62, .48, .59 at 600 |
| four convolutions (reach 15 steps back), raw | 42,308 | 3 | .48 to .49 | .49 to .52 at 400 |
| GRU, 64 numbers, raw | 19,332 | 3 | – | .51 to .54 at 800; .67, .61, .59 at 1,200; .66, .67, .60 at the end, 2,400 |
| two attention layers, named | 10,052 | 3 | .52 to .71 | .76 to .77 at 600 |
| GRU, 64 numbers, named | 19,332 | 3 | .53 to .57 | .64 to .74 at 600; **.76 at 900** |

**This changed the claim.** The first draft said "one box of notes cannot do it". That is false: with the name beside the result the GRU gets everything right, and with raw inputs it gets well above .5, though it had stopped short of the best when its training ended (the step size shrinks to almost nothing by then, so this is no proof of a limit). What holds: (1) the convolution's work is to put neighbouring facts together (cat and its result); attention alone struggles until somebody does that, a convolution or the person who designs the input; (2) attention finds the right old meal after far less training. The cheapest repair, one more input, stands beside SNAIL in the table.

**Eight cats, 32 meals, named inputs** (best .759): convolution + attention .756 to .757 at step 200 in all three runs; GRU .44 to .46 at 200, .45 at 400, .48 to .51 at 1,000 of 1,200. So the gap in training grows with the number of things to hold. (Three runs, one setting; whether the GRU gets there with more training is not known.)

An earlier search with a weaker push (.03, rates .01 and .005) left one of three SNAIL runs stuck near .5, twice. The setting was changed for all arms alike.

**Computing.** The pilots took over an hour of single-thread time in total, more than the 20 minutes a lesson should use; most of it was the search for settings and the boarding house. The final plan is below.

## 6. Experiment plan (frozen before final runs)

All choices above were made on seeds 0, 11 and 21. Final training uses seeds 100 and up, never looked at. Exact scores need no test seeds; sampled ones use 900 and up.

| # | Claim | Arms | Runs | Success | What could come out otherwise |
| --- | --- | --- | --- | --- | --- |
| A | a trained memory comes near the best rule on fish cats | full GRU, 500 steps | 8 | mean exact score within .05 of 13.810 and every run above 13.28 (UCB) | a run stuck at 12.0: shown, counted, not replaced |
| B | on plain cats there is little to win | full GRU, 500 steps | 8 | no success line: print beside greedy and tuned UCB | may fall below greedy |
| C | both the stay as score and the reward are needed | scored per meal (fish); no reward (plain) | 5 each | 12.0 and 10.0. These are proofs; the runs are a check of the program | – |
| D | the action input helps training | without it, plain, *same 500 steps* | 8 | difference of means with interval | may vanish with longer training: then say "slower" |
| E | the memory is the learner | A's weights with memory emptied each meal; untrained | 8 | A minus emptied > .3; checksum of weights equal before and after | – |
| F | a rule fits its family | A and B crossed; 100 meals | 8 | A on plain cats within .05 of 11.781 | plain runs abroad vary: print the range |
| G | what is wiped decides | hiding cat, kept or emptied daily | 5 each | within .1 of 2.5/1 and 2.5/2.5 | – |
| H | attention finds one old meal after less training; the convolution pairs neighbours | four cats: convolution + attention, attention alone, GRU, each raw and GRU also named; all planned for 900 steps and compared step by step | 5 each | mean curve first at .74: convolution + attention by step 300, no other arm by then; GRU named reaches it by 900 | an arm may stick or get there early: show all curves |

Differences between arms get a 95% interval over runs.

**Time,** from measured runs on the busy machine. Bandits: 5 runs × 500 steps take 78 to 81 s, so A, B, D (8 runs each) about 130 s each and C 160 s; hiding cat 75 s; together about 10 minutes. Boarding house: 5 runs × 900 steps take about 2.5, 4.4, 4.3 and 4.7 minutes for the four arms, about 16. **Sum about 26 minutes: 6 over the 20.** The eight-cat test (5 runs; GRU 900 steps, the other 300) would add about 15. I ask for 26 without it (then the eight-cat numbers stay off the page), or 41 with it. Calls are split to stay under 10 minutes; the queue added 10 to 37 minutes to each. No graphics card needed.

## 7. Drawings

1. One stay as a strip: twenty meals, bowl and result, belief "loves fish" under it; first three meals filled in by the hand example.
2. Tree of the first test: .35 / .65, then .864 against .6, cost .25 on the left, gain on the right.
3. The machine over time: same weights box three times, memory box changing, three inputs named. Weights drawn identically and marked fixed.
4. Two time lines for the hiding cat: memory band unbroken over days, and cut each morning; new cat cuts both.
5. Forced histories: exact rule and the eight runs, chance of fish after each history.
6. Meal-by-meal share eaten: exact, network, UCB, greedy, always dry.
7. Crossed families: two panels, each with the exact rule, network and greedy.
8. Boarding house: sixteen meals with one cat's visits marked, attention line back to the right *result*; result and cat stand in neighbouring steps, and the convolution joins them. Beside it the learning curves of the four arms.
No green. Each drawing says something the text does not repeat.

## 8. Labs (all show a result at once)

1. **When does a test pay?** Sliders: share of fish lovers, dry chance, length of stay. Shows cost, gain and the exact first bowl live (exact planning up to 20 meals in the browser: 8,855 states).
2. **Feed one cat.** Click eaten or refused; the exact rule, a trained network (weights shipped, about 3,700 numbers) and UCB each show the next bowl and their notes. Opens with a stay already played; the weights' checksum stays on screen while the memory bars move.
3. **Wipe it.** Hiding cat played live; switch where the memory is emptied: never, each morning, each look.
Lab 2 needs one run's weights: choose run 1 before seeing the results.

## 9. Programs

One Python file per claim, numpy for the exact planning (under 40 lines: counts, backward plan, value of a rule) and torch for the network (GRU by `torch.nn.GRUCell`, one run, about 60 lines, about one minute); outputs printed on the page are the program's own. Experiments keep the stacked version.

## 10. Practice (not answered in the body)

1. A plant sitter: one plant in four needs shade; test costs. Compute the shortest stay for which the test pays.
2. A robot arm's memory is emptied after every attempt although the object stays the same. What does it lose, from which attempt on?
3. A report: "our recurrent learner scores 98% of the best". Greedy scores 97.9%. What must be asked?
4. The reward reaches the network one step late. Which inputs must be kept, for how long?
5. Partly worked: extend the count recursion to three bowls; give the number of states for T = 10.
6. Diagnosis: a network's score is good but its first and last meals are equally good on average. Is it learning? Which control settles it?
7. Trained on stays of 20, used for stays of 3. By hand: what does the fish network lose? (Fish first at T = 3: 1.747 against 1.800.)
8. Choose: gradient steps at test time, memory, or planning, for four short cases.

## 11. Overlaps

| Idea | Taught there | Here |
| --- | --- | --- |
| Learned, adapted, wiped; phi_i | Meta-Learning Problem Formulation | one table in its words |
| Greedy, UCB, Thompson, regret | Exploration vs Exploitation | link; used as rivals only |
| Belief as state, GRU, exact belief planning | Partial Observability, Belief States & Recurrent Policies | two lines and link; new: the hidden thing is the *task*, the memory survives episode ends |
| Actor-critic, GAE | Policy Gradient Methods | one paragraph |
| Adapting by gradient steps | MAML | one contrast row |
| Memory held in weights | Fast-Weight Programmers | one line: there a second set of weights changes, here none |
| Attention, causal mask; dilated causal convolution | Self-Attention & Multi-Head Attention; Audio Synthesis Fundamentals | two-line reminder each |
| Tasks as MDPs, MAML for policies | Meta-Reinforcement Learning | name and link only |
| Inferring the task, posterior sampling against Bayes | Meta-RL: PEARL, VariBAD & Context-Based Adaptation | name and link; Thompson is only a rival here |
| Transformers over tasks | Transformer-Based Meta-Learners (TNP, In-Context Learners) | one line at the end of section 7 |
| **New here** | | memory as the learner, its three inputs and their failures, trial against episode, whole-stay score, comparison with the exact best rule, family mismatch, SNAIL |

## 12. Symbols

From sm-terms.md / rl-terms.md: h_t (*memory*, always with time index), A_t, R_{t+1}, T last step, gamma, lambda, theta, phi_i, T_i ~ p(T) for tasks. Script T for tasks and plain T for the stay's length stand on one page: say it once. K bowls. **New:** *stay* = *trial* (papers' word, given once); s, f counts of eaten and refused; m meals left. "Hidden state" is avoided: in the partial observability lesson it means the world's hidden state. End of an episode: *terminated*, called "day ended".

## 13. Links

In: Meta-Learning Problem Formulation already links here ("In practice a recurrent network learns for itself..."); Exploration vs Exploitation names the Gittins index; Partial Observability could link here (proposal, their owner decides). Out: the titles in sections 1 and 11.

## 14. Claim ledger

T = text of the paper read (extracted from the PDF); S = only a page reader's summary; own = computed here.

| Claim | Source | How |
| --- | --- | --- |
| Inputs: state, last action, last reward, termination flag; memory kept over episodes, not between trials; objective is the return of the whole trial | Duan et al. 2016, RL², arXiv 1611.02779, §2.2 | T |
| Bandits: GRU of 256, TRPO, discount .99, GAE .3. Mean total reward over 1,000 problems. 10 pulls, 5 arms: Gittins 6.6, RL² 6.7, greedy 6.6. 500 pulls, 50 arms: Gittins 463.7, RL² 438.9, UCB1 457.6 | same, Table 1, App. A | T |
| The same network trained to imitate Gittins reached it at 500 pulls, 50 arms, so the slow learner was the limit | same, §3.1 | T |
| Same idea at the same time; inputs reward, action, step number; weights fixed; memory reset per task. Two arms, 100 pulls: ahead of Thompson and UCB, behind Gittins (mean of the best 5 of 100 settings). Without the reward input, chance level | Wang et al. 2016, arXiv 1611.05763, §§2.3, 3.1.1 | T |
| Training on linked arms hurts on independent arms; pays a cost for information with an informative arm (11 arms, 5 steps) | same, §§3.1.2, 3.1.3 | T |
| Their word "episode" is this page's stay | same, §2.3 | T |
| Convolutions reach far but coarsely, attention finds one place but has no order; blocks and shapes; inputs; memory across episodes | Mishra et al. 2018, SNAIL, arXiv 1707.03141, §3, Fig. 1-2 | T |
| Bandits: 100 pulls, 10 arms: Gittins 82.8, LSTM 83.5, SNAIL 83.5 ± .8; 1,000 pulls, 50 arms: Gittins 944.1, LSTM 847.4, SNAIL 889.8 ± 5.6 | same, Table 3 | T; **row alignment to be checked against the page picture in stage 2** |
| Without attention nothing is lost on bandits, much on random MDPs; attention alone near random on both | same, App. C.1, D | T |
| An ordinary transformer of modest size does learn Bernoulli bandits near Gittins, against the SNAIL paper's attention-only result | Petrov, Vyas, Janson 2024, paper in the NSF archive (10561022; its footer names NeurIPS 2024, main meeting or workshop to be checked) | T |
| Gittins index: optimal for endless discounted play with independent arms, one moving at a time | Chakravorty and Mahajan 2014, book chapter, §24.2; Gittins 1979 only through it | T |
| Memory-based meta-learning approaches Bayes filtering if the best solution can be represented, training reaches it and the memory is large enough | Ortega et al. 2019, arXiv 1905.03030, §§II-III | T (passages searched for, not the whole report) |
| Memory of RL² acts like a belief; evidence from behaviour in two small tasks | Alver and Precup 2021, arXiv 2104.14644 | T (main passages) |
| Trained agents nearly behave like the Bayes-optimal ones on small bandits | Mikulik et al. 2020, arXiv 2010.11223 | S (file too large): not used on the page unless read |
| Carefully tuned recurrent RL is competitive with specialised methods, not everywhere | Ni et al. 2022, arXiv 2110.05038 | S: read before using |
| RL³ figures | arXiv 2306.15909 | S: not used |
| Everything in sections 4 and 5 | own programs | own |

Differences from the papers to state: our networks are tiny; actor-critic, not TRPO; undiscounted stays; an exact finite-stay best instead of Gittins; one small convolution instead of a stack with doubling gaps.

## 15. Open questions for the reviewer

1. Budget: 26 minutes (without eight cats) or 41?
2. The page's main bandit is the fish family, not the papers' plain one, because the plain one leaves .07 meals between greedy and the best. Agreed?
3. Is one line on the Gittins index enough? The exact finite plan does its work here.
4. "Measure 30 cats and plan" equals the network with 128,000 stays. I want this in the body of section 6, not in a note.
5. The last-action input: only a help in training for a network that always takes its likelier bowl. Is that too fine for the body? I would keep two sentences.
6. Lab 2 ships one trained network (3,651 numbers). Acceptable size?
7. *Stay* for *trial* everywhere, papers' word once: agreed for the meta-RL rows too?
8. Mikulik et al. and Ni et al. are still unread as papers; the page does not need them.

DESIGN READY

**Story in ten lines.**
1. A new cat stays twenty meals; dry food is safe, fish is loved by one cat in three. Nobody retrains the sitter.
2. One test of fish costs .25 meals and gains .0925 at each later meal: worth it from four meals on.
3. The best rule can be computed from counts alone: 13.810 of 20.
4. A network can carry such notes itself: its memory changes, its weights do not. It must see what it did, what came of it, and whether a day ended.
5. Keep the memory while the cat stays, empty it for the next cat, and score the whole stay. Scored meal by meal it never tries fish. That is RL².
6. Watched on one cat, the same weights choose differently after "eaten" and after "refused".
7. On fish cats it equals the best rule; on plain cats greedy and tuned UCB are as good; thirty measured cats and a plan do as well.
8. Moved to another family it follows its old family's rule, and pays for it.
9. With many cats at once, looking back beats summing up in training time; the convolution puts cat and result together. That is SNAIL.
10. Yes: learning can live in memory, bounded by the family trained on, the memory, and the slow training that shaped it.

**Pilot numbers.** Fish: 13.808 to 13.810 in five of five runs (best 13.810, tuned UCB 13.28, greedy 13.21). Plain: 12.377 to 12.405 (12.431, 12.421, 12.365). Fish network on plain cats 11.74 to 11.78. Hiding cat 2.5 then 1, against 2.5 daily. Boarding house: .75 to .77 by step 200 to 600 for convolution + attention, GRU .60 to .67 at 2,400 raw and .76 at 900 named.

**World used.** A cat sitter: fish and dry bowls, a hiding cat, a boarding house. Practice: plant sitter, robot arm.

## Design review (26 December 2026, independent design reviewer for META)

**APPROVED WITH CHANGES.** The story is one line from opening to end, the exact numbers are right, and the honest tone is good. Three things must change: a one-line rule equals the exact best and is missing; the boarding-house comparison did not search every arm's step size; and the boarding house was trained meal by meal, which the record does not say.

**What I ran** (`metareview/m25a.py`, `m25b.py`, `m25c.py`; own planning program; your saved networks only loaded; three short GRU trainings of 3 runs each).

**Changes**

1. **The best rule for fish cats is one line: "offer fish as long as this cat has eaten it at least as often as refused it; otherwise dry".** Its exact value is 13.80994, the same as the full plan in every digit I printed. The reason is in your own table: .95 against .05, so one eaten and one refused cancel. Your nearby rule ("eaten *more* than refused") has 13.731, which hides this. Print the one-line rule in the exact table and in section 6. It helps the lesson: the reader can say in words *what the network found*. My count: on fish cats the five networks make the same choice as this rule at 99.9 to 100% of the meals. The success line "above 13.28 (UCB)" is then too weak: use "within .05 of 13.810" alone. UCB that is told dry is .6, with searched start counts and width, also reaches 13.81 (150 settings tried).
2. **What the network adds.** On two bowls: no meal more than a one-line rule, or than planning from measured cats. Say it in the *answer*, not only in section 6. Your 30 cats: mine give a mean of 13.75 with a worst case of 12.43 over 30 repeats (yours 13.807 and 13.784 over 20). So "30 cats are as good" holds on average, not always; the bad case is a sample with too few fish lovers. Use 200 repeats and print mean and worst. In meals: 600 against 2.56 million (128,000 stays of 20).
3. **Boarding house: say that it is trained meal by meal.** `board.py` uses `gamma=0`. This is harmless there, because every bowl not yet tried for a cat is equally good to try, so the greedy choice is also the best plan. But section 4 has just taught to score the whole stay. One sentence with this reason, or train with whole-stay scoring.
4. **Boarding house: search the step size of every arm.** The GRU with named inputs was run at one rate, .005. At other rates (mean of 3 runs):

   | GRU, named | step 300 | 400 | 500 | 600 | 900 |
   |---|---|---|---|---|---|
   | rate .005 (yours) | .56 | | | .70 | .76 |
   | rate .01 | .62 | .72 | .74 | | |
   | rate .02 | .66 | .74 | .75 | .76 | |

   So it needs about 400 to 500 steps, not 900. Convolution + attention needs 200 or fewer. The claim "sooner" stands, by a factor of two or more, not four. Two attention layers with named inputs reach .75 at step 400 in your log, about as late as the tuned GRU. So the sentence "attention finds the right old meal after far less training" is not shown for attention *by itself*; it is shown for convolution + attention. The same doubt applies to the eight cats at one rate: keep them off the page.
5. **What does hold strongly is the pairing.** With raw inputs the GRU stays near .5 also at a rate of .015 for 900 steps (.507, .525, .564), and near .60 to .67 in your 2,400. With the cat's name beside the result it solves the task. Make this the main point of section 7: *put the cat and its result together first*. The convolution does it inside the network, the extra input does it by hand. Looking back is the second point.
6. **Names of the parts.** "Causal convolution: each step also sees the step before". "Attention: each step looks back at all earlier ones". Ours is one of each; SNAIL stacks convolutions with doubling gaps. Write "the two parts of SNAIL, one of each", not "SNAIL", in tables.
7. **"Scored meal by meal it never tries fish" is a property of the objective**, given that dry teaches nothing about fish and is better at the first meal. Show the link to the discount: planning with a discount of .70 or less never tries fish (12.0), from .72 on it does (13.81). By hand, for one test, γ/(1−γ) > 2.70 gives .73. *Separate* from this: your failure with the short credit reach (λ .3) happened with the right objective. That is training. Keep the two apart on the page.
8. **RL² is described correctly** (paper, section 2.2): inputs, end flag, memory kept over episodes and emptied between trials, return of the whole trial. Add that the paper discounts (.99) and that ours does not. "Kept over the stay" and "emptied for a new cat" are the right words.
9. **Moved to another family.** Equal averages (11.74 to 11.78 against 11.781) do not prove equal choices. The choices do: on plain cats the fish networks agree with the best *fish* rule at 97 to 99.7% of the meals, and with the best plain rule at 68 to 69%. Print this; it costs no training. State how ties are broken: the plain family starts with a tie, and the rule for plain cats on fish cats is worth 13.15 or 13.29 depending on it. The plain networks differ abroad for the same reason.
10. **The emptied control** is repaired: my own version gives 10.43 five times (yours 10.408; my sampling error is about .04). Keep 13.111 as the floor. A test in the code must show that the emptied network gives the same choice for two histories with the same last meal.
11. **Settings that fail in every run.** One small table: settings tried, how many runs reached the rule, and which one was chosen, for both families and the boarding house. The text: "with these settings it worked in every run; with others in none". No sentence that recurrent learning is easy or hard in general.
12. **Families.** Fish cats as the main case: agreed, because the plain family leaves .07 meals between greedy and the best. Both stay on the page. On plain cats a tuned UCB (12.421) beats all five networks: keep it in the main table.
13. **Practice 7** is answered in section 1 (1.747 against 1.800 at three meals). Use a stay of two meals. In 3 add "and a one-line rule?".
14. **Sources.** The rows of SNAIL's Table 3 are aligned as you quote them: the LSTM column equals RL²'s own table (438.9 at 500 pulls and 50 arms), and 1,000 pulls with 50 arms gives 847.4 and 889.8. Your open mark there can go. Leave out Mikulik et al. and Ni et al.

**Story.** Eight sections, and it holds. Section 2 gets the one-line rule. The end-of-day flag example (.769) goes to a closed part; the page only needs "why a day's end is told". The Gittins index: one line, with its condition (endless, discounted, independent bowls), is enough.

**Borders.** M19 and M20 own memory outside the network, with addresses. Here the memory is the network's own state. M24 keeps tasks as decision problems, gradient steps for policies and how to evaluate them. M26 keeps a separate belief about the task, posterior sampling against best exploration, and learning from stored experience. M27 keeps whole Transformers over tasks. The published lesson on partial observation owns beliefs and recurrent policies, the bandit lesson UCB, Thompson and regret. "Stay" is a good word for the papers' trial; M24 and M26 use *trial* once and then the word of their own world.

**Your questions.** (1) below. (2) Yes. (3) Yes. (4) Yes, with change 2. (5) Two sentences are right. (6) Yes: 3,651 numbers are about 15 KB as 32-bit values, or some 35 KB as text. Test the browser version against Python on all eaten/refused sequences of ten meals: same choice everywhere, chances equal to four decimals. Do not promise bit equality. (7) Yes. (8) Leave them out.

**Computing: about 20 processor minutes.** From your measured times:

| Item | Runs | Minutes |
|---|---|---|
| A fish and B plain, 500 steps | 5 each | 2.7 |
| D without the action input, plain, 500 steps | 5 | 1.3 |
| C scored meal by meal, fish | 5 | 1.1 |
| G hiding cat, both arms | 5 each | 1.3 |
| Boarding house: step size for each arm (.005, .01, .02), 3 runs, 300 steps, only what is missing | – | 4 |
| Final, 500 steps, own best rate: convolution + attention; attention raw and named; GRU raw and named | 5 each | 11 |
| E, F, rivals, choices compared | – | 1 |
| **Sum** | | **about 22** |

Dropped: the arm without the reward (its 10.0 is a proof; the pilot is named), eight cats, 8 runs in place of 5. If 20 is a hard limit, drop "attention raw" from the final; the saved pilot (.62, .48, .59) stands as "3 runs". The 26 and 41 minute plans add no claim. A raw GRU stopped at 500 steps is reported as "not solved by then", with the pilot of 2,400 steps beside it.

**Limits of this review.** My GRU runs are 3 runs per rate, stopped at 500 and 600 steps of a planned 900; the raw run is at one more rate. I did not retrain the bandit networks, attention or the hiding cat. Wang et al. and SNAIL were searched for the statements above, not read whole.

## Stage 2: the review's changes checked, and the plan (frozen 26 December 2026, before any final run was read)

Programs: `public/learn-code/recurrent-meta/`. They were written anew from the pilots; `test_all.py` passes 11 checks.

| # | Change asked for | What was found with own code | What is done |
| --- | --- | --- | --- |
| 1 | one-line rule = full plan | equal to 1e-9 (13.80994; a test) | main table, opening, answer, closing table, Readiness; plain-words reading of the network |
| 2 | 30 measured cats | first 200 repeats: mean 13.802, worst 13.715; two further sets of 700: means 13.796 and 13.787, worst 12.0, 3 and 9 of 700 below 13.5. So my pilot saw no bad draw and the reviewer's 30 repeats saw one | 500 repeats each for 10, 30 and 100 cats; mean, spread, worst, how often below UCB |
| 3 | trained meal by meal | true | one sentence with the reason |
| 4 | step size for every arm | see H | search below |
| 5, 6 | pairing first; names of the parts | – | section 7 written so |
| 7 | objective against training | discount .70: 12.0; .72: 13.81; by hand .73 | two separate paragraphs; paper's .99 named |
| 8 | description of RL² | – | adds .99 |
| 9 | equal choices abroad | a tie counts as agreeing with both bowls; plain plan on fish cats 13.154 (ties to dry), 13.422 (ties to fish), 13.288 (half and half) | `compare.py` |
| 10 | test of the emptied switch | test passes: same bowl chances for two stays with the same last meal, different ones with the memory kept | in `test_all.py` |
| 11 | settings that failed | from the pilots | one small table |
| 12 | both families | – | UCB 12.421 in the main table |
| 13 | practice | – | stay of two meals; one-line rule in task 3 |
| 14 | sources | no page picture can be made here (no renderer) | provenance says Table 3 was read as text; the reviewer checked the columns against RL²'s own table |

**Runs.** Final seed 100 for all five stacked runs of an arm; test draws seed 900 and 901. Search of the step size: seed 0.

| # | Arms | Steps | Success line |
| --- | --- | --- | --- |
| A | fish, 5 runs | 500 | mean exact score within .05 of 13.810 |
| B | plain, 5 | 500 | none; beside greedy 12.365 and UCB 12.421 |
| C | fish, every meal scored alone, 5 | 500 | 12.0 follows by calculation; the run only checks the program |
| D | plain, last bowl not told, 5 | 500 | difference to B with a 95% interval |
| E, F | A and B: emptied, untrained, other family, 100 meals, choices compared with both rules | – | same bowl as its own family's rule more often than as the other's |
| G | hiding cat, memory kept or emptied daily, 5 each | 400 | within .1 of 2.5 / 1 and 2.5 / 2.5 |
| H search | 3 runs, 300 steps. New: convolution + attention .01, .02; attention raw .01, .02; attention named .01, .02; GRU raw .03; GRU named .04. Known: .005 for all arms (own logs), GRU raw .015, GRU named .01, .02 (reviewer) | 300 | rate with the highest mean at step 300; if that is the largest rate tried, one larger rate is tried |
| H final | the five arms, each at its own rate, 5 runs | 500 | all curves shown; "sooner" only for convolution + attention |

The learned network in the lab is run 1 of A, whatever its score. The success line of A and all settings of the bandits are those of the pilots. If the 22 processor minutes would be passed, attention raw is dropped from the final and its pilot named as "3 runs".

**Written down after the search and before the final boarding-house runs.** Mean of 3 runs at step 300: convolution + attention .757 (.01), .756 (.02); attention named .729 (.01), .555 (.02); attention raw .488 (.01); GRU named .66 (.02, reviewer), .459 (.04); GRU raw .493 (.03), and .507 to .564 at step 900 (.015, reviewer). Rates for the final: convolution + attention .01, GRU named .02, GRU raw .015 (no rate solves it; this one came highest).
Processor time so far: 15 minutes for the runs and about 2 for timing and tests. The three final arms will cost about 5. That is the approved 22. So **neither attention arm is trained again**: attention raw as foreseen above, attention named as a change of plan. The page shows their search runs and says "3 runs".
