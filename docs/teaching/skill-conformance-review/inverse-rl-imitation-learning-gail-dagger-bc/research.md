# Inverse RL & Imitation Learning (GAIL, DAgger, BC): design (stage 1)

Status: **DESIGN READY, 25 December 2026.** Nothing built. Topic id `inverse-rl-imitation-learning-gail-dagger-bc`, row 26. Files `imitation`, port 7526, build folder dist-imit, CSS prefix `imi-`. There is no topic note, so the scope comes from row 26 of rl-brief.md, the launch notes and the research here. Author record, not an independent review.

Pilot code: `<scratchpad>/imit/pilots/` (`path.py` world; `p1.py`, `irl3.py`, `gail_exact.py`, `small_exact.py`, `extra.py`, `noisy.py`, `hand.py` exact or nearly; `learn.py`, `calm.py`, `gail_learn.py`, `g3.py` learning). Paper texts: `<scratchpad>/imit/papers/`. Python with NumPy and SciPy, one thread. Numbers in `irl2.py` on the changed path belong to an earlier version of that map and are not used here.

## 1. Learner, question, scope

**Reader.** Knows MDPs, v, q and visits (1), ended and cut (7), policy gradients (12), soft values (17), shaping (18), logistic regression, and the best discriminator of a GAN. New to learning from an expert instead of a reward.

**Opening (plain visible paragraph, before section 1).** A porter carries loads along a mountain path to a hut. The path is wet, and now and then a foot slides towards the ravine. A new porter walks behind for a few days and writes down each place and each step taken there. Then the new porter goes alone, slides once, and stands on grass where the old porter never stood. The notes say nothing about this place. What now? And would better notes have helped, or a different way of learning?

Answered near the end in one plain sentence: *Copying is enough while your own steps keep you in places the notes cover, or bring you back to them; when they do not, you need the expert again, or practice on the path, or a good guess at what the expert wanted.*

**Main idea.** The four methods differ in what they take from the expert and in what else they need.

| Method | Takes | Also needs | Weak where |
|---|---|---|---|
| cloning | the move at each noted place | nothing | places outside the notes |
| DAgger | the expert's move at places the *learner* reaches | the expert again, and the learner acting while still bad | expert absent, or practice dangerous |
| inverse RL | a reward that explains the moves | a model or practice, and a restriction on rewards | many rewards fit equally |
| GAIL | the expert's visits | much practice, no reward and no further expert | practice is costly; signs and endings |

**Outcomes.** The reader can
1. train and test a clone, and say why held-out agreement is not performance;
2. derive the T-squared bound, name its conditions, and tell a task that reaches it from one that heals;
3. run DAgger by hand for one round and count its labels and its falls;
4. show two rewards that explain the same behaviour and part in a changed world;
5. do one maximum-entropy step on a small table and read the gradient as "expert's counts minus mine";
6. compute the best discriminator from visits, and spot a reward sign that pays for wandering or for ending early;
7. recognise a noisy expert, averaged ways and a misleading cue;
8. choose a method from what is available, and say what can be claimed when there is no reward.

**Title** kept. **Prerequisites** (exact catalogue titles): MDPs, Bellman Equations & Dynamic Programming; Policy Gradient Methods (REINFORCE, A2C); SAC (Soft Actor-Critic) & Maximum Entropy RL. Recalled and linked: RL Environment Contracts, Termination & Evaluation; Reward Shaping & Intrinsic Motivation (Curiosity, RND); Linear & Logistic Regression; Generative Adversarial Networks (GAN Fundamentals).
**First-pass route:** sections 1 to 5, 7, 9, 10. Deeper, marked in the first line: 6 and 8.

### Overlap decisions

| Neighbour | Read | Decision |
|---|---|---|
| Offline RL (23) | design in full | It uses cloning as a baseline and names the drift in one sentence. We own cloning, compounding error and DAgger. We do not teach learning values from fixed data |
| SAC (17) | design in part, page in part | Owns soft backup, soft maximum. We reuse it at tau_ent = 1 and add only the gradient for reward weights |
| Reward Shaping (18) | design nearly in full | Owns the shaping theorem and the end rule for Phi. One sentence and one line of our table |
| Policy Gradient (12) | design in part | Owns the learner's step inside GAIL |
| GAN Fundamentals (published) | section on the best discriminator | Owns D* = p/(p + q) and the Jensen-Shannon divergence. We recall it in one sentence and use it on visits |
| Sequence-to-Sequence & Encoder-Decoder (published) | relevant part | Owns teacher forcing. One sentence: same mismatch, other field |
| Causal Inference & Do-Calculus; Bayesian Networks (published) | headings | Own causes. We show one cue and link |
| RLHF (published) | headings | Reward from comparisons, not from behaviour. One sentence and a link |
| Sim-to-Real (32) | row text only, no design yet | Owns privileged teacher and student. One sentence: such students are often trained as in DAgger, with a program as the expert |
| Frontier lesson on robots (planned) | none | Robot demonstrations, diffusion and ACT policies: named only |

**Real data.** None used. The methods need an expert who can be asked and a world to act in, so a fixed file would show cloning only. The taxi study of Ziebart and others is described from the paper.
**Canonical reference.** The usual long treatment is the survey by Osa and others (2018). It has **not** been read; stage 2 reads its contents list and records omissions, or leaves it out.

## 2. Worlds (invented; the page says so)

### A. The mountain path. Sections 1 to 8
```
old path                 changed path (after a rockfall)
g g g g g g g g g g      g g g g g g g g g g      g grass  -2
g g p p p p p g g g      g g p p # p p g g g      p path   -1
S p p # # # p p p H      S p p m m m p p p H      m mud    -6
g g g m m m g g g g      g g g m m m g g g g      # rock
g g g g g g g g g g      g g g g g g g g g g      H hut   +20
------ ravine ------     ------ ravine ------     ravine  -40
```
- 46 places (48 on the changed path), four moves. With chance `slide` = 0.1 the foot slides one place towards the ravine instead. A blocked move stays in place.
- The number for the ground is paid for each step taken *from* a place. Hut and ravine **end** the walk (terminated). An outside limit of 60 steps **cuts** a walk (truncated) in simulation. gamma = 0.95.
- The **porter** plays the exact best policy. The learner never sees the reward; we do, and use it only to judge.

| Exact values, old path | value at S | reaches the hut | falls |
|---|---:|---:|---:|
| porter | 0.33 | 0.9926 | 0.0074 |
| even random steps | -37.25 | 0.016 | 0.905 |

The porter needs 13.0 steps on average and can be seen in 23 of the 46 places. **Score** = 100 x (value - random)/(porter - random), always exact. The main number is the **chance to reach the hut within 60 steps**, which needs no reward.

**Calm day:** the same path with slide 0. The porter then visits 11 places only.

### B. A step off the path. Section 2
T steps; cost 0 on the path and 1 off it; at each step on the path a slip has chance eps. Off the path the walker returns with chance `heal` per step.

### C. The rockfall warning. Section 7
Stones start to fall with chance 0.05 per step and stop with chance 0.25. The porter stands still exactly while they fall. The learner's view of the stones is right 85% of the time. The notes also hold what the porter did one step earlier.

## 3. The points to settle

### 3.1 How small mistakes grow (exact)
**Statement.** The expert is deterministic; cost per step lies in [0, 1]; the task has T steps. The clone disagrees with the expert with chance eps, *averaged over the T steps of the expert's own visits*. Then total cost of the clone <= total cost of the expert + T^2 eps. (Ross and Bagnell 2010, theorem 2.1.) It is also never more than T above the expert.

**Why, in three lines for the page.** Until its first mistake the clone walks as the expert does. The chance that the first mistake has happened by step t is at most eps_1 + ... + eps_t. From then on each step costs at most 1 more, so the extra is at most T(eps_1 + ... + eps_T) = T x T eps.

| eps = 0.01, T | 10 | 20 | 50 | 100 | 200 |
|---|---:|---:|---:|---:|---:|
| smaller of T^2 eps and T | 1 | 4 | 25 | 100 | 200 |
| all mistakes in step 1, no way back (**reaches it**) | 1 | 4 | 25 | 100 | 200 |
| mistakes spread evenly, no way back | 0.53 | 1.97 | 10.90 | 37.24 | 114.26 |
| spread evenly, heal = 0.1 | 0.40 | 1.15 | 3.81 | 8.36 | 17.45 |
| spread evenly, heal = 0.5 (**heals**) | 0.18 | 0.37 | 0.96 | 1.94 | 3.90 |

With healing the extra cost grows in step with T, about eps T/heal for small eps. So "cloning errors grow quadratically" is false as a general sentence.

**A second limit, said on the page.** The bound speaks about a *given* eps. More demonstrations make eps smaller, and the bound does not say how fast. Foster, Block and Misra (2024) show, for a deterministic expert, a learner class that contains it and whole-walk log loss, a guarantee without extra growth in T beyond the size of the total reward. Both statements hold; they answer different questions.

### 3.2 What the gap really is (exact, world A)
Loss of a move = v(porter) - q(porter)(s, a). The gap in value equals the **learner's own** visits times these losses. Five walks as notes, unseen places filled by "go ahead": gap 2.476; sum over own visits 2.476; the same sum over the *porter's* visits 1.507. Test on the expert's places and you see only part of the damage.
If every wrong move costs at most u more and the disagreement on own visits is eps, the extra is at most u T eps. This is the DAgger side of Ross and others (2011), theorem 2.2. **Caution:** u is not always small. Here the worst single move at a place the porter can visit costs 48.2 (a step into the ravine). DAgger changes *where* eps is measured. It does not make steps harmless.

### 3.3 DAgger, and its price
One round: walk with the present copy; the porter names the right move at each place reached; add to all notes; copy again. First round with the porter walking (beta_1 = 1, then 0; the paper's simple choice. We write "who walks", since beta is the behaviour policy in this module).
Price: the porter answers for as long as the learner practises; the learner falls while still bad; the porter must judge places they would never enter. The guarantee needs a copy class that can do well on all gathered places, many rounds, and picks the best round on validation.

**Who gains (exact, endless notes).** From *calm-day* notes there is nothing about any place below the path, however many days are noted. On the wet path such a clone reaches the hut with chance 0.53 (go ahead when unsure), 0.72 (nearest noted place) or 0.72 (random). Wet-day notes do contain slides, so there more notes repair the clone too. This is the answer to the central question in one contrast.

### 3.4 A reward cannot be read off behaviour (exact, world A)
A reward **fits** if the porter's move is a best move at all 23 places where the porter can be seen.

| Reward | Fits? | What its best policy does on the changed path (true value; best possible -5.01) |
|---|---|---|
| true | yes | -5.01 |
| 0 everywhere | yes, as every move does | anything |
| mud costs 2 (as grass) | yes | walks through the mud, **-11.78** |
| mud costs 3 / 4 | yes / yes | -10.98 / -5.12 |
| fine of 1 for each move the porter would not make | yes, uniquely | knows nothing of the new places, -27.74 |
| true + shaping gamma Phi(s') - Phi(s), Phi = 0 at the end | yes | (link to shaping) |
| constant -1 / constant +1 in place of the true one | **no / no** | on the old path: jumps into the ravine / never arrives |

- **Two rewards, one behaviour, two futures:** mud at 6 and mud at 2 give the same walk today. After the rockfall one goes round and the other wades. No amount of notes from the old path separates them.
- **The constant, carefully.** In a world that never ends, adding c changes nothing. In a walk that ends, it does: +5 per step makes wandering best (reaches the hut with chance 0). It is harmless again if the end also pays c each step for ever, c/(1 - gamma). Textbook sentences leave this out.
- **Ng and Russell's condition,** in words first: at each state the expert's move must be worth at least as much as any other. Zero always passes. Hence every method adds a rule for choosing: widest margin, smallest weights, or highest entropy.

A clone with endless old notes, sent to the changed path: -14.60 (go ahead), -19.63 (nearest). Random: -39.32. So a learned reward can carry over better than a copy, and it does so only as far as the notes tell what matters.

### 3.5 Maximum-entropy inverse RL
**By hand.** Three routes cross 0, 1 or 2 mud places. The porter's average is 0.5. Among all route shares with that average take the most even one: shares are proportional to e^(weight x mud). Weight -0.834, shares 0.616, 0.268, 0.116, entropy 0.901. Another mixture with the same average, 0.7, 0.1, 0.2, has 0.802: it claims something that we were not told. **Update:** weight up by (porter's average - mine).

**In a world with chance.** Weighting whole walks by e^(reward) is right only if the world is certain; otherwise the learner acts as if it could choose its luck. The correct form for random worlds is the soft policy of SAC with tau_ent = 1 (Ziebart's *causal* entropy). The gradient stays "porter's expected counts minus mine".

**On the path**, five features (path, grass, mud, arrive, fall), exact gradient:
- A *soft* porter (picks moves with chance e^(q - v), true weights -1, -2, -6, 20, -40), all visits known: found -0.46, -1.46, -5.46, 30.19, -29.81. Not the true numbers, yet the same behaviour. The difference is exactly the constant of 3.4: +0.54 a step and +0.54 x 0.95/0.05 = 10.2 at both ends. On the changed path it gives -5.01, the best.
- The *best* porter never slips by choice. The weights then grow without limit as the pull to zero is weakened (0.001: hut 21.9; 0.0001: 38.5). The reward found gives the right walk on the old path and **-11.78** on the changed one: it treats mud as harmless enough, since the notes never tell.
- Lesson: a faultless expert tells less about what they avoid than one who sometimes strays.

### 3.6 GAIL as matching visits (exact, world A)
- **Visits fix the policy:** pi(a|s) = d(s, a)/sum over a of d(s, a) wherever the state is visited. Checked. So equal visits mean equal behaviour, and for *any* reward equal value. That is why no reward has to be named.
- **The judge** (the discriminator): shown a place and move, says how likely it comes from the porter. Its best answer is porter's share/(porter's share + learner's share). Example: shares 0.3 and 0.1 give 0.75.
- With the best judge, the learner lowers the Jensen-Shannon divergence between the two sets of visits, minus an entropy bonus.

| Pay for the learner | at 0.75 | sign | if the end counts as 0 |
|---|---:|---|---|
| log Judge | -0.288 | never positive | every step hurts: ending early is attractive |
| -log(1 - Judge) | 1.386 | never negative | every step pays: wandering is attractive |
| log Judge - log(1 - Judge) | 1.099 | both | still wrong at times |

An untrained judge (0.5 everywhere) already pays 0.693 a step under the second form: 5.98 for 11 steps, 13.86 for wandering for ever.
**Repair:** treat the end as a place where the walk stays for ever, let the judge see it, and pay its worth reward/(1 - gamma) on arrival (Kostrikov and others 2018). A **cut** is not an end: there the learner's own value of the last place is used.

Exact iterations (best judge, soft policy steps of 0.5, porter's visits known):

| Form | end counted as a place: hut after 10 / 400 rounds | end worth 0: hut after 10 / 400 rounds |
|---|---|---|
| difference of logs | 0.993 / 0.993 | 0.992 / 0.993 |
| log Judge | 0.993 / 0.993 | 0.876 / 0.970 (after 3 rounds 0.997 fall) |
| -log(1 - Judge) | 0.992 / 0.993 | 0.162 / **0.065**, few falls: it wanders |

**What a map buys.** With the map known and *one* noted walk, matching visits reaches the hut with chance 0.992 (mean of 20 sets of notes). The clone has 0.79 (nearest) or 0.75 (random). With calm-day notes matching still reaches 0.993. The knowledge comes from the world, not from the notes. With 8 and 16 walks the lowest of the 20 runs was 0.947, so it is not perfect.

### 3.7 What misleads a clone
1. **A cue that only goes along (exact, world C, shown in full).**

| Clone looks at | Agreement on new notes of the porter | Agreement when it walks itself | walks into falling stones in 200 steps | needless stops |
|---|---:|---:|---:|---:|
| the stones (85% clear) | 0.850 | 0.850 | 4.9 | 25.1 |
| its own last move | 0.917 | 0.836 | 32.8 | 0 |
| both | **0.933** | 0.836 | 32.8 | 0 |

The best clone by the usual test is the worst walker. After walking, a warning gives only a 23% chance that the porter stopped, so it never begins to stop. Standing still is an *effect* of the stones. Asking the porter on the learner's own walk breaks the link; so does leaving the cue out, if someone knows that it is one.
2. **Two good ways, one bad average (exact, by hand).** Steering +1 passes a rock above, -1 below. Half the notes each way: the least-squares answer is 0, into the rock. A model that gives a chance to each move keeps both ways. On the path itself two porters (above 0.993, below 0.909) mixed place by place give 0.953: no harm, since every place still has one or two sensible moves. The fault is in averaging, not in having two experts.
3. **A noisy porter.** Right move 0.7, others 0.1 each. This porter reaches the hut with chance 0.873. The clone that draws moves as noted gets 0.871 (5,000 labels); the clone that takes the *commonest* move gets 0.993, better than its teacher. With few labels per place the commonest is often wrong: right chance 0.4 and three others 0.2 gives 0.45 with 3 labels, 0.84 with 30. If the error is the same every time (a habit), no count repairs it.

### 3.8 Judging without a reward
Report, in this order: a task result that can be seen (arrived, fell); agreement on the expert's places **and** on the learner's own; distance of visits; walks under changed conditions; the expert's opinion of recorded walks without knowing who walked. Always beside: the best one-line rule, the clone, the expert.
**Can be claimed:** "did this task as often as the expert, under these conditions, in this many walks". **Cannot:** "learned what the expert wants". A judge near 0.5 may be a weak judge. Training agreement says nothing about places not noted.

## 4. Concept ladder

C = first pass, D = deeper and visible.

| # | Section | Needs | Adds | Question that leads on |
|---|---|---|---|---|
| Opening | | | the wet path and the empty page | |
| 1 C | **Copy the porter** | states, moves, classification | notes; cloning; what to do at places without notes; agreement | It agrees in 97 of 100 steps. Is it a good porter? |
| 2 C | **A mistake leads to a new place** | visits | T^2 bound; the case that reaches it; healing; own visits x losses | If the trouble is where the learner goes, can we ask there? |
| 3 C | **Ask again where the learner stands (DAgger)** | 2 | one round by hand; labels, falls; calm and wet notes | The measured comparison |
| 4 C | **The same number of answers** | 3 | experiment E1, E2 | We asked for every move. Could we learn the aim? |
| 5 C | **Which reward was it?** | optimal policy | fitting rewards; constant and end; changed path | Which of the many do we take? |
| 6 D | **The most even explanation** | soft backup | routes by hand; counts; causal form; result on the path | Do we need the reward, or only the behaviour? |
| 7 C | **Match the visits (GAIL)** | best discriminator, policy gradient | judge; exact matching; E3 | Why does the learner sometimes wander for ever? |
| 8 D | **The end must be paid too** | ended and cut | three forms; two traps; repair | What if the notes themselves mislead? |
| 9 C | **When the notes mislead** | 1 | cue, average, noisy porter | How do we know that it worked? |
| 10 C | **Judge and choose** | all | evaluation; decision table; published results; library route; opening answered | |
| 11 | Practice, further learning, references, readiness, recap | | | |

Section 9 stands after GAIL because its repair (ask again, or practise) needs sections 3 and 7.

**Misconceptions met:** high agreement means good walking (1, 9); errors always grow quadratically (2); more notes always repair a clone, or never do (3, 4); DAgger is free (3); behaviour shows the reward (5); the found weights are the expert's wishes (6); GAIL yields a reward to reuse (7); GAIL needs little data of any kind (7); the sign of the reward does not matter (8); an expert's mistakes always spoil the copy (9).

## 5. Drawings

No green. Porter = white line, learner = amber, judge = blue; every mark also named. Labels at least 12 px at 390 px.

1. The path as a map with ravine, hut, rock and mud, and one porter's walk; beside it two lines of notes (1). The basic object.
2. The same map with noted places filled and the rest empty; one slide leads to an empty place (1, 2).
3. Total cost against T for the five rows of 3.1; the area between "reaches" and "heals" named (2).
4. DAgger's loop as four stations, with counters for labels and falls (3).
5. Calm notes and wet notes: two maps of covered places (3).
6. Two maps, old and changed, with the walks of "mud 6" and "mud 2": one line on the left, two on the right (5).
7. Three routes as bars before and after the entropy rule, with average mud 0.5 marked (6).
8. Porter's visits, learner's visits, judge's answer: three maps of the same places (7).
9. Three pay curves over Judge from 0 to 1 with the zero line; below it a walk that ends and a walk that loops (8).
10. The rockfall as cause: stones -> stop now -> "stood still before"; arrow that the clone uses, dashed (9).

## 6. Labs (four; each computes in the page, no prediction step)

| Lab | Question | Model | Controls | Contrast and null |
|---|---|---|---|---|
| A, section 2 | When does a small mistake become a large one? | world B, exact | eps, T, heal, where mistakes fall | step 1 and heal 0 reaches the bound; eps 0: nothing (null); heal 1: grows with T only |
| B, section 3 (main) | Where should the next answer be spent? | world A, table | the reader picks a place and gets the porter's move, or adds a noted walk; slide; rule for empty places | calm: nothing beyond 11 places matters (null); wet: places under the path matter most. Shows exact chance to arrive after each answer |
| C, section 5 | Which rewards fit? | world A, exact solve of 46 places | cost of mud, grass, constant, pay at the end; old or changed path | mud 2 to 10 all fit on the old path (null); changed path separates them |
| D, section 8 | What does this pay make the learner do? | world A, exact matching | form of pay; end as a place or 0; round | end as a place: all three arrive (null); end 0: wander or jump |

Lab JavaScript is compared with Python on every offered setting.

## 7. Programmes (folder `public/learn-code/imitation/`, runs alone)

| File | Does | Time |
|---|---|---|
| `mountain_path.py` | world A after the module's contract; arrays P, r; exact values, visits, arrival | under 1 s |
| `growth.py` | 3.1 and the identity in 3.2 | under 1 s |
| `clone.py` | notes, clone with the rules for empty places, agreement | seconds |
| `dagger.py` | DAgger with labels, falls and walks counted | seconds |
| `rewards.py` | 3.4 | seconds |
| `maxent.py` | routes by hand; causal form; gradient checked by finite differences | about 1 min |
| `gail.py` | exact matching, then the sampled version | about 1 min |
| `cues.py` | 3.7 | seconds |
| `compare.py` | all final runs, per-run results saved | section 13 |
| `test_imitation.py` | tests | under 1 min |

**Tests, each tied to a fault:** arrays agree with simulated steps; row sums of P; bound holds for random eps lists and is reached by "all in step 1"; identity of 3.2; DAgger with the porter always walking equals the clone; label counts equal across arms when a budget ends in mid-walk; a cut walk is not stored as an end; visits give the policy back; judge at equal visits is 0.5; turning the end rule off reproduces wandering; entropy gradient against finite differences; the cue table against 200,000 simulated steps.

**Library route.** The `imitation` package (documentation read on 25 December 2026) has cloning, DAgger, GAIL and AIRL. By default it raises an error for GAIL and AIRL when episode lengths vary, since the length leaks the reward, and it recommends fixed lengths. An argument map, marked "not run here"; version to be pinned in stage 2.

## 8. Practice (new situations; answers for the disclosures only, checked by code)

1. **A window cleaner's round** of 40 windows, eps 0.005. Bound, even spread without return, and with return 0.25. Then 80 windows. (8, 3.85, 0.73; 32, 14.26, 1.51. Doubling T multiplies the bound by 4, the healing case by about 2.)
2. **A forklift in a hall.** A drawing with noted places and one empty aisle. You may ask the driver five questions. Which places, and what does each choice assume?
3. **Two rewards for a snowplough** that always clears the school road first. Give two that fit, and one change of the town that separates them.
4. **One entropy step.** Two routes, one with a toll; the expert takes the toll route in 2 of 10 trips. Find the weight. (log(0.2/0.8) = -1.386.)
5. **A judge's sheet.** Shares 0.24 against 0.06 and 0.1 against 0.3: the judge's answers and all three pays. (0.8: 1.386, 1.609, -0.223. 0.25: -1.099, 0.288, -1.386.)
6. **A walker that never finishes.** A training log of a GAIL agent: episode length climbs, the judge stays at 0.6, arrivals fall. Name two explanations and the test that separates them.
7. **A typist's assistant** copies corrections and also sees "a correction was just made". Say what the held-out score will show and what happens alone.
8. **Repair four faults** in a small DAgger file: old notes thrown away; the learner's own move stored as the label; labels counted per walk; a cut stored as an end.
9. **Build:** a second porter with a habit of your own. State first which clone will suffer, then test on 100 sets of notes.

## 9. Terms and symbols for rl-terms.md

| Symbol or word | Meaning and limits |
|---|---|
| *porter* / *expert* | the one who is copied: porter in the story, expert in general sentences. pi_E in formulas |
| *notes* | pairs of place and expert's move. Not notebook (23), log (5) or pile (7) |
| *label* | one answer of the expert at one place. All budgets count labels |
| *clone* | policy fitted to notes. Row 23's clone is the same with one more limit: commonest logged action |
| *own visits* / *expert's visits* | d_pi and d_E |
| *agreement* | share of steps with the expert's move; always say on whose visits |
| eps_c | chance that the clone disagrees. **Not** bare epsilon, which is the exploration chance. Tables may write "mistake chance" |
| u | largest extra cost of one wrong move (Ross and others) |
| heal | chance per step to return |
| *fits* | the expert's move is a best move at all places where the expert is seen |
| Judge(s, a) | chance given to "from the expert"; papers' D, whose direction differs between papers and code. D is the data set here |
| c(s, a), feature counts | what is counted for the reward weights; `w_r` for these weights, since w is a value weight |
| *end as a place* | the end treated as a state that repeats for ever (papers: absorbing state) |
| slide | chance of sliding. Not slip, which other rows may need |

In sections 3.1 to 3.3 above, eps means eps_c.
Worlds: mountain path (porter, hut, ravine, rock, mud), step off the path, rockfall warning. Practice: window cleaner, forklift, snowplough, toll route, typist. A search of rl-terms.md and the designs present on 25 December found none of them in use.

## 10. What the learning pilots show and do not show

Notes from the wet path, slide 0.1. 100 sets of notes (seeds 0 to 99). Every arm gets exactly the same number of labels. Mean chance to reach the hut:

| Labels | 25 | 50 | 100 | 200 | 400 | 800 |
|---|---:|---:|---:|---:|---:|---:|
| clone, "go ahead" where empty | 0.678 | 0.765 | 0.860 | 0.916 | 0.960 | 0.976 |
| DAgger, same rule | 0.711 | 0.837 | 0.931 | 0.966 | 0.985 | 0.989 |
| clone, nearest noted place | 0.819 | 0.886 | 0.952 | 0.979 | 0.991 | 0.993 |
| DAgger, nearest | 0.825 | 0.906 | 0.967 | 0.985 | 0.993 | 0.993 |
| clone, random | 0.778 | 0.822 | 0.879 | 0.929 | 0.966 | 0.978 |
| DAgger, random | 0.784 | 0.841 | 0.900 | 0.954 | 0.977 | 0.985 |

Falls while gathering 100 labels: clone 0.07 (the porter's own); DAgger 1.12, 0.75 and 1.18.

- **Show:** at equal labels DAgger is ahead in every column of this world; the lead is about 7 points at 100 labels with one rule and 1.5 with another. The rule for empty places matters **more** than DAgger. More wet notes also repair the clone. DAgger pays with about one fall.
- **Do not show:** intervals; anything about networks; that DAgger wins in general.
- **Calm-day notes, then questions on the wet path (`calm.py`):** any number of calm days gives 0.526 (go ahead) or 0.722 (nearest). One calm walk (11 labels) and then questions gives, at 25, 50, 100, 200, 400 labels in total, 0.692, 0.863, 0.942, 0.973, 0.986 (go ahead) and 0.790, 0.889, 0.957, 0.986, 0.993 (nearest). 100 seeds. Here the lead is large under both rules. Falls by 100 labels: 1.32 and 0.93.

**GAIL with samples** (10 walks a round, 200 rounds, 4 seeds per setting, table policy, judge from counted visits). With step 0.1: 25 labels give 0.972 after 5,000 own steps and 0.983 after 29,000; the clones on the same notes have 0.67 to 0.79. With 100 labels: 0.969 and 0.984 against 0.91 to 0.99. Step 1.0 is unstable (0.51 and 0.94 at the end). Score is lower than arrival (94 to 98 at step 0.1): it takes detours.

| Pay (100 labels, step 0.3, 200 rounds, 4 seeds) | end as a place | end worth 0 |
|---|---:|---:|
| difference of logs | 0.984 | 0.194 |
| log Judge | 0.978 | **0.000** (score -7, below random) |
| -log(1 - Judge) | 0.992 | **0.004** |

- **Show:** affordable (about 1 s a run); the ending rule decides everything here; few labels are exchanged for thousands of own steps.
- **Do not show:** falls during practice (not counted in the pilot; the final program counts them); a ranking of the three pays; results with a learned judge. Ours counts visits, so it is a table version of GAIL and the page says so.
- **Not piloted on the final map:** maximum-entropy weights found from a few noted walks. All numbers in 3.5 use exact visits; the page must say so, and no claim is made about few walks.
- **How the pilots ran:** the learning pilots and the first weight fit went through small.sh. The short exact scripts (seconds each, the longest about 25) were run directly. In stage 2 everything goes through the queue.
- "Difference of logs, end worth 0" arrives in the exact version and mostly fails with samples. Unexplained; the page gives both numbers and no cause.

## 11. Claim ledger (all opened 25 December 2026, from the texts)

| Claim | Source and part read | Limits |
|---|---|---|
| T^2 eps bound, example that reaches it; forward training; recovery in k steps gives k T eps | Ross and Bagnell 2010, *Efficient Reductions for Imitation Learning*, sections 1 to 4 | supplement not read |
| Bound again; u T eps; DAgger; "first round expert, then learner"; guarantees with rounds of order T | Ross, Gordon, Bagnell 2011, sections 1 to 4.2 and 5 | 4.3 and proofs in the appendix not read |
| Racing game, linear controller: more expert laps did not help; DAgger stopped falling off after 15 rounds. Platform game: the copy got stuck at obstacles that the expert never touched | same, 5.1, 5.2 | their learners and features; our table differs, since more notes do help there |
| Simulated road pictures; the network must also be shown how to recover | Pomerleau 1989, ALVINN, key passages | **read in part** |
| Condition for a fitting reward; zero and constants; margin and small rewards as choices | Ng and Russell 2000, theorem 3 and its discussion (pages 3 and 4 as pictures) | **rest not read**; no ending states there |
| Matching feature counts bounds the value difference for all rewards linear in them; number of rounds and samples; the reward itself need not be found | Abbeel and Ng 2004, sections 1 to 4 | experiments not read |
| Maximum entropy over routes; gradient as difference of counts; approximation for random worlds; taxi data (25 drivers, about 13,000 trips) | Ziebart, Maas, Bagnell, Dey 2008, to the evaluation | |
| Causal entropy, soft backup | Ziebart, Bagnell, Dey 2010 | **statements only** |
| Visits and policy one to one; imitation as matching visits; Jensen-Shannon form; good with few expert steps; not sparing with own steps; cloning suggested as a start | Ho and Ermon 2016, main text | appendices not read. Their judge gives 1 to the learner |
| Pay signs favour surviving or ending; the end as a state; about ten times fewer own steps on average; cloning competitive when whole walks are given | Kostrikov and others 2018 (DAC), sections 1 to 5.2 | rest not read |
| Large comparison: ending rule crucial with varying lengths; simulated experts are a poor stand-in for people; off-policy learning needed for few steps | Orsini and others 2021 | **summary parts only** |
| Extra input lowers validation loss and worsens driving or play; asking the expert repairs it | de Haan, Jayaraman, Levine 2019, sections 1 to 3 and passages | **read in part** |
| Log-loss cloning without extra growth in T under conditions; no general advantage of asking again without further conditions | Foster, Block, Misra 2024, sections 1 to 2.4 | **proofs and rest not read** |
| Shaped rewards fit and fail when the world changes; state-only reward recovers up to a constant under conditions | Fu, Luo, Levine 2018 (AIRL), sections 5 and 6 | rest not read |
| Reward found up to a constant from two discounts or two different worlds | Cao, Cohen, Szpruch 2021 | **abstract only**: one sentence or further reading |
| Lower limits for imitation; three kinds of task; GAIL and compounding; noise added to the expert's moves; many-valued actions | Rajaraman and others 2020; Spencer and others 2021; Xu, Li, Yu 2020; DART 2017; Implicit BC 2021 | **abstracts only**: further reading, no claim rests on them |
| Varying lengths leak the reward; error by default | `imitation` documentation, GAIL page and guide on lengths | through a page reader; version not known |

All numbers in section 3 are ours, for invented worlds.

## 12. Open points for the design reviewer

1. **eps_c and Judge.** Recommended as in section 9. Bare epsilon would break the module's rule.
2. **A small network clone as a further arm?** Recommended **no**. The table with two rules for empty places shows the mechanism with exact values. A network was not piloted. If wanted: about 10 more minutes and a pilot first.
3. **Both rules for empty places in the main table,** although the nearest-place rule makes DAgger's lead small. Recommended yes; it is the strongest one-line baseline.
4. **GAIL in table form,** with a judge from counts. Recommended. It keeps "best judge" exact. The page says that published GAIL uses networks.
5. **Section 6 deeper, section 8 deeper.** Section 7 states the end rule in one sentence, so the first pass is not misled.
6. **"Difference of logs, end worth 0"** disagrees between exact and sampled versions. Show both without a cause, or leave the sampled cell out? Recommended: show.
7. The three prerequisites; the coordinator edits the catalogue.

## 13. Final run plan (written before any run of the final programs)

**Fixed:** old path, slide 0.1, limit 60, exact judging of every policy (arrival within 60 steps; score second). All pilot seeds (0 to 119) are spent. The pilots above were seen before this plan; its number was chosen after seeing them, and the page says so.

**E1, the same number of answers.** Clone and DAgger, each with "commonest move in the notes" and with "nearest noted place" where empty; budgets 25, 50, 100, 200, 400, 800 labels; seeds 1000 to 1199. The clone at the same budget **is** the control "same labels spent on more demonstrations". No dials, so nothing to tune; the two rules are shown side by side and neither is called the method. The pilot's fixed "go ahead" becomes "commonest move in the notes", as a learner would have it.
Mean arrival with 95% bootstrap interval over runs, interval of the difference, all runs as points at 100 labels, falls while gathering, share of runs under 0.9. Floors: random 0.016, always ahead (computed). Ceiling: porter 0.9926.
**Success number, per rule:** at 100 labels DAgger's mean arrival is at least **5 points** higher and the interval of the difference lies above 0.

| Outcome | Sentence allowed |
|---|---|
| both rules pass | "With 100 answers each, asking on the learner's own walks gave X and Y points more here." |
| one passes | "It helped by X points with one rule for empty places. With the other the lead was Y, below the 5 points we had asked for." |
| lead above 0 but under 5 | "A small lead (interval), smaller than the number set beforehand." |
| interval holds 0 | "Not settled with 200 sets of notes." |
| clone ahead | "Here more demonstrations were the better use of the answers." |

Always beside it: falls. Never "DAgger beats cloning" without world, labels and rule.

**E2, calm notes.** Clone from calm notes (exact, any number) against calm notes plus questions on the wet path, same two rules, 100 labels, seeds 1000 to 1199. Same number and sentences. Allowed if it passes: "Further calm days could not help; answers on the wet path could."

**E3, GAIL in table form.** Notes of 25 and 100 labels, end as a place, difference of logs, 10 walks a round, 200 rounds, last policy. **Tuning:** steps 0.1, 0.3 times floors 1e-4, 1e-3, 1e-2, six settings, seeds 200 to 209, highest mean arrival over both budgets; ties: first in the written order; one extension at an edge. Tuning uses arrivals, which a user could count, never the reward. **Final:** seeds 1000 to 1049, compared in pairs with both clones on the *same* notes.
Success: 5 points above the better clone with an interval above 0, for each budget separately. Reported with it: own steps and falls in practice. Sentences: "reached X with 25 answers, after N own steps and F falls", or "did not beat the better clone at this budget" or "not settled".

**E4, the end rule.** Three pays, end as a place or 0, 100 labels, the setting of E3 for all, seeds 1000 to 1049. Question: arrival. A trap is "shown" if the arrival with end worth 0 is at least 50 points lower. Mean length and falls name which trap it is. No ranking among the three pays with the end as a place, because the setting was tuned for one of them.

**Failed run:** arrival under 0.5; counted and shown, never removed.
**Time:** E1 about 3 min, E2 1, E3 tuning 2 and final 2, E4 5, exact parts 2. About 15 min, in jobs of about a minute, split by seed.

---

# Stage 2 (build), 25 December 2026

Sections 14 and 15 replace sections 9, 11 and 13 where they differ. Section 15 was written before any run of `compare.py`.

## 14. How the 14 required changes were resolved

| # | Resolution |
|---|---|
| 1 | Section 15: the 5-point test applies only to E1 with the commonest-move rule, to E2 and to GAIL at 25 labels. Elsewhere: interval and share of failed walks removed, with "there was almost no room left". The page says that the number was chosen after the pilots |
| 2 | Checked on 20 used seeds before the finals; result in section 15 |
| 3 | `gail.py` returns own steps, own walks and own falls after every round; `dagger.py` returns own steps, walks, falls and the porter's falls apart. Summary table with one row per method; second reading at 5,000 own steps |
| 4 | E5 in section 15; every run is drawn |
| 5 | The page never says "in every column"; the table shows 800 labels as well |
| 6 | `clone.py` prints one set of five walks and the mean of 200 other sets, with both sums |
| 7 | Agreement comes from the shown set (set 3) and names the visits |
| 8 | Section 2 prints whose visits are meant in both statements |
| 9 | Both claims with "if the class contains the expert", and why E1 is another setting |
| 10 | Stated with the three numbers and "one change of one map" |
| 11 | Read now: Orsini and others (findings, rewards, section 5, C.2, conclusions), Ziebart and others 2010 (1, 2, 3.1), de Haan and others (3, 5, appendix F in part). No size of an effect is quoted from the last |
| 12 | Cao, Rajaraman, Spencer, Xu, DART, Implicit BC: no claim. Not listed as sources of statements |
| 13 | Contents list of Osa and others compared: movement primitives, partly seen states, hierarchical policies and inverse RL with learned features are left out here and named. The word "canonical" is gone. `imitation` read at v1.0.1 (`base.py`, `gail.py`) |
| 14 | 48, with a test |

Names: `psi` for the weights of a learned reward, x(s, a) for the counted features.

## 15. Run plan, frozen before the final runs

**Common.** Old path, slide 0.1, limit 60, gamma 0.95. Every policy is judged exactly by its chance to reach the hut within 60 steps. Mean over runs with a 95% bootstrap interval over runs; difference in pairs (same seed) with its own interval. Every run is kept in `runs/`. Every row counts labels, own steps, own walks, own falls and, where the porter walks, the porter's falls. Pilot seeds 0 to 119 are used up. **Success number, chosen after the pilots:** 5 points and an interval above 0.

| Run | Arms | Seeds | Judged by |
|---|---|---|---|
| E1 | clone, DAgger x commonest, nearest; 25 to 800 labels | 1000 to 1199 | commonest at 100 labels: 5 points. Nearest: interval and share of failed walks removed |
| E2 | one calm walk (11 labels); the same, then questions on the wet path, up to 100 labels; both rules | 1000 to 1199 | 5 points at 100 labels. Further calm walks add no place |
| tuning | GAIL, difference of logs, end as a place, 10 walks a round, 200 rounds; steps 0.1, 0.3 x floors 1e-4, 1e-3, 1e-2; 25 and 100 labels | 200 to 209 | highest mean arrival over both budgets; ties to four decimals: first in this order; an edge gets one extension by a factor of about 3 |
| E3 | chosen setting; 25 and 100 labels; both copies on the same notes; last policy and last policy within 5,000 own steps | 1000 to 1049 | 25 labels: 5 points above the better copy. 100 labels: interval and share removed |
| E4 | three pays x end as a place or 0; 100 labels; setting of E3 | 1000 to 1049 | trap shown if at least 50 points lower with end 0 |
| E5 | difference of logs, end 0; 10, 100, 600 walks a round; 40 rounds; 100 labels; setting of E3 | 1000 to 1009 | every run shown, no test |

**Sentences.**
- E1 commonest: pass: "With 100 answers each, asking on the copy's own walks brought X points more here." Above 0 but under 5: "a small lead, smaller than the 5 points we had asked for." Interval holds 0: "not settled with 200 sets of notes." Below 0: "more walks of the porter were the better use of the answers."
- E1 nearest: "There was almost no room left: the copy already arrives in X. The difference was Y (interval); that is Z% of the failed walks."
- E2: pass: "Further calm days could not help. Answers on the wet path could." Otherwise as E1.
- E3, 25 labels: "reached X with 25 answers, after N own steps and F falls, Y points above the better copy", or "did not reach the 5 points", or "not settled". 100 labels: as E1 nearest.
- E4: "shown" or "not shown" for each pay; own falls and share still walking name the trap. No ranking of the pays with the end as a place, since the setting was chosen for one of them.
- E5: planned: "It worked with exact visits and with many walks a round, and mostly failed with ten." It stands only if the median with 100 and 600 walks is above 0.8 and at least 6 of 10 runs with ten walks end below 0.5. Otherwise the page says what was seen.
- A failed run is one under 0.5. Counted, shown, never removed.

**Check of change 2 (20 used seeds, 0 to 19, before the finals).** "Commonest move" and "go ahead" agree in all 20 runs of the clone and in 14 of 20 runs of DAgger. The means differ only for DAgger at 50 labels (0.901 against 0.889) and at 100 (0.949 against 0.948). In 98.3% of the copies the commonest move is "ahead". In the others, mostly early DAgger copies, many answers came from places below the path, where the porter goes up. So the two rules may stand for each other in the plan, and the page uses "commonest move".

**Tuning result (seeds 200 to 209), before E3 to E5.** Mean arrival over both budgets: step 0.1 with floors 1e-4, 1e-3, 1e-2: 0.9791, 0.9856, 0.9813; step 0.3: 0.8850, 0.8814, 0.8805. The best step stood at the edge, so one extension as planned: step 0.03, floor 1e-3: 0.9863. By the rule this is the choice, by a hair, and it is again at the edge of what was tried. No further extension; the page says so.

## 16. Final results against the plan

| Run | Result | Verdict by section 15 |
|---|---|---|
| E1 commonest, 100 labels | 0.865 and 0.937, difference 7.2 points (5.9 to 8.6), 1.08 own falls | passes |
| E1 nearest, 100 labels | 0.951 and 0.966, 1.5 points (0.9 to 2.1), 30% of the failed walks | almost no room; not a failure |
| E2, 100 labels | from 0.526 to 0.943 and from 0.722 to 0.966 | passes under both rules |
| E3, 25 labels, 200 rounds | 0.988, 18.2 points above the better copy (15.0 to 21.3); 32,640 own steps, 100 falls | passes |
| E3, 25 labels, 5,000 own steps | 1.3 points (-3.4 to 5.6) | not settled |
| E3, 100 labels | after 200 rounds 2.9 points (0.5 to 5.5), 61% of failed walks; at 5,000 own steps 12.3 points below | reported as intervals |
| E4, 100 labels | end as a place 0.981, 0.982, 0.972; end 0: difference 0.786, log 0.000 (all in the ravine), minus log 0.025 (87% still walking) | trap shown for log and minus log; **not** shown for the difference (19.5 points, under 50) |
| E5 | median 0.46, 0.75, 0.76 for 10, 100, 600 walks; 5 of 10 runs with ten walks under 0.5 | the planned sentence does **not** stand (medians under 0.8, five and not six runs); the page gives the ranges |

The pilots had used larger steps (0.3 and 1.0); there the difference with end 0 failed far more often. With the tuned step 0.03 it does not collapse. The design's number 0.194 is not on the page.

E5 stopped once before it wrote anything: with 600 walks the first round alone takes more than 5,000 own steps, and the second reading (policy at 5,000 steps) had no row. The program now writes "none" there. No result had been seen; plan and seeds are unchanged.

**Comparisons made after the results were seen** (named as such on the page or in this record): the nearest rule against the commonest rule at 100 labels (8.7 points, 8.0 to 9.3; against DAgger with the commonest move 1.4, 0.2 to 2.7); GAIL with 25 against 100 labels (0.7 points better with 25, 0.2 to 1.4; the cause was found in the closure review, see section 17); GAIL against DAgger with the nearest place on different sets of notes (1.5 points, 0.3 to 2.7).

## 17. After closure review, round 1 (25 December 2026)

**Why GAIL with 100 labels ended below 25.** In 7 of the 50 sets the porter falls once (seeds 1004, 1017, 1025, 1028, 1035, 1036, 1038); these are the seven lowest runs, also for the other two pays with the end as a place. `compare.py run nofall 1000 1050` takes out the whole walk that falls and reruns GAIL with the same seeds: 0.986 to 0.990 in place of 0.896 to 0.967. Changed between the two: the walk with the fall is gone, and with it 3 to 15 labels. Planned after the results were seen.

**GAIL at 100 labels against the better copy.** The page gives 2.9 points (0.5 to 5.5) from the 50 planned sets. The reviewer repeated it on 39 fresh sets: 3.1 points (1.0 to 5.6). Those runs are not shipped, so the page does not mention them.
