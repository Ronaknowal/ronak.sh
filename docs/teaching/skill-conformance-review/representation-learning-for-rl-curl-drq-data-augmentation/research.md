# Representation Learning for RL (CURL, DrQ, Data Augmentation): stage 1 design

Status: **DESIGN READY, 25 December 2026.** Nothing built: no lesson file, lab, public program or manifest entry. Topic id `representation-learning-for-rl-curl-drq-data-augmentation`, row 21. Port 7521, build folder `dist-rep`, short name `rl-representation`, CSS prefix `rrl-`. Title kept. The catalogue holds a title only and there is no topic note, so the scope comes from row 21 of the brief and this research. Author record, not an independent review.
Pilot code and logs: `<scratchpad>/rlrep/pilots/`. Text of the papers read: `<scratchpad>/rlrep/papers/`. Processor, one thread, torch 2.6, through small.sh.

## 1. Question, opening, main idea

**Question.** An agent sees only pictures and is told only a reward. Why is that a poor way to learn to see, and what do changed pictures, a matching task and self-prediction each add?

**Opening (plain visible paragraph, before section 1).** A camera on a tripod looks down on a small pond. A duck must reach a floating seed, and a learner that sees only the camera's picture presses its four buttons. One evening somebody nudges the tripod, and everything in the picture moves by one pixel. For the duck nothing has happened: every move is worth exactly what it was worth before. For the learner every picture is new. How can it be taught that nothing has changed? And would it be just as safe to show it the pond in a mirror?

Answered in section 3 (shift: yes, exactly, as long as all that matters stays in the picture; mirror: only with left and right buttons exchanged, and only in still water), and again in one plain sentence at the end.

**Main idea.** A changed picture is a claim about values. If the claim is true, one stored step teaches the learner about pictures that it has not met. Three explanations are given for the gain: more data, one value for all versions of a picture, a better encoder. They are different claims and need different tests.

**Outcomes.** The reader can
1. say what reward alone asks of an encoder, and measure whether a pixel learner has learned to see or only to remember (compare it with a table on the same data);
2. decide whether a change keeps v, keeps q, or keeps q only with exchanged actions, and compute the error if not;
3. write the target and the loss with changed pictures (RAD, DrQ), with the ended mask, and say what averaging can and cannot repair;
4. add a contrastive head as CURL does, say what it rewards the encoder for keeping, and see why a low contrastive loss does not promise useful features;
5. tell self-prediction from contrast, and name what each may drop;
6. read a result in which two things changed, and name the missing arm;
7. separate learning faster from working after the camera or the background changes.

**First-pass route:** sections 1 to 5, 7, 9, 10. Deeper, marked in the first line: the second half of 5, sections 6 and 8.

## 2. Overlap decisions

| Matter | Owner | Here |
|---|---|---|
| DQN, replay, target copy, max bias | DQN & Rainbow Extensions | Our learner is its DQN; one sentence each and links |
| SAC; DDPG, two critics, smoothing | their lessons | One sentence: CURL, RAD and DrQ sit on SAC, DrQ-v2 on DDPG with two critics |
| InfoNCE, negatives, ln N, temperature | **Loss Functions**, section on InfoNCE; "the batch is the exam" in **CLIP** | One-line recall. New: the positive pair is one stored picture seen twice; what the task ignores; what it does beside a reward |
| Change list decides what features drop; collapse | **Self-Supervised Vision: An Overview**, sections 2 to 4 | Link. New: the change must keep a *value*, and values belong to actions |
| "Augmentation is a claim about labels" | **Image Classification**, section 5 | Recall in one sentence; our section 3 is its counterpart for q |
| Terminated, truncated, reporting | RL Environment Contracts | Rules copied; the pond's 40-step limit is an outside limit, so a cut keeps its value |
| Picture stacks | Partial Observability; DQN | One sentence; the pond needs one picture |
| Learning from fixed data, unseen actions | Offline RL (CQL) | We use fixed data only as a measuring device, say so, link |
| Learned dynamics for planning | Model-Based RL | Self-prediction stops at features; link |
| Randomised simulators | Sim-to-Real | One link from section 8 |
| Atari 100k as a benchmark | R2D2, Agent57 | One sentence and link |

**Correction for the coordinator:** the dedicated lessons "Contrastive Learning (SimCLR, MoCo, InfoNCE Loss)", "SSL Augmentations, Invariance & Representation Evaluation" and "Self-Distillation (BYOL, DINO, DINOv2)" are **not in the manifest**. The published owners are the ones above. Link the unpublished ones with "(planned)" at most once, in the ending.

**Prerequisites (exact titles):** DQN & Rainbow Extensions; Loss Functions (CE, MSE, Focal, Contrastive, Triplet); Convolution, Pooling & Receptive Fields; RL Environment Contracts, Termination & Evaluation. Helpful: SAC (Soft Actor-Critic) & Maximum Entropy RL; DDPG, TD3 & Continuous Action Spaces; Image Classification; Self-Supervised Vision: An Overview (MAE, DINO, SimCLR, CLIP).

## 3. World: the pond (new; the drawings are ours)

A 5 x 5 pond. The duck and the seed are in two different squares. Four moves: up, down, left, right; a move into the shore leaves the duck in place. Reaching the seed gives +1 and **terminates**. gamma = 0.95. After 40 steps an outside limit **truncates**. Starts: even over all 600 pairs of squares.
Picture: 9 x 9 colour pixels. The pond fills rows and columns 2 to 6, a drawn grey shore line runs round it (1 and 7), one pixel of margin is left. Duck: one amber pixel. Seed: one blue pixel. (Drawings also mark them D and S.) A shift by one pixel in any direction therefore loses nothing.
Exact: v_*(s) = 0.95^(d - 1), with d the number of steps to the seed. Evaluation return is **exact**: exploration off, all 600 starts, discounted return divided by the best possible (mean 0.890). Name: *share of the best return*.

| Floor or ceiling | share |
|---|---:|
| random buttons (exact) | 0.322; 54% of starts reach the seed in 40 steps |
| table on the same data | section 5 |
| walk towards the seed | 1 |

A greedy learner can fall **below** random: a duck that walks into the shore stays there. Say so beside the first table.

**The stream (sections 3 only):** with chance p the water carries the duck one square to the right after its own move. A second small world for the mirror.

## 4. Points settled exactly

Scripts `exact5.py`, `exact.py`. Stage 2 rewrites them as public programs with tests.

**4.1 What a change keeps** (all 600 pictures, against exact q_*).

| Change | v | q | Wrong by at most | Label names no truly best button |
|---|---|---|---:|---:|
| whole picture shifted, shore included | same | same | 0 | 0 |
| mirrored, buttons left alone | same | differs in 90% of pictures | 0.098 | 16.7%; following it costs 0.035 of value on average |
| mirrored, left and right exchanged | same | same | 0 | 0 |
| the same, stream p = 0.3 | differs in 85% | differs in all | 0.133 | 0; costs 0.002 |
| the same, stream p = 0.5 | differs in 85% | differs in all | 0.220 | 0; costs 0.002 |

By hand, still water: duck (2,1), seed (2,4), three steps: right 0.9025, the others 0.8145. Mirrored without exchange, 0.9025 is taught for "right" while the seed lies to the left. True there: 0.8145.
With the stream, p = 0.3: three squares to the right of the duck, 0.927; three to the left, 0.865. So one mirrored label is right for *another* pond whose water runs the other way. In this one the values are wrong and the ranking of the buttons still almost right. The page says both.
Edge case worth a paragraph: if **only the animals** move and the shore is not drawn, v stays the same but q changes in 60% of the 2,480 possible joint moves (by up to 0.0475), since a duck at the shore cannot step away. The best buttons stay the same in every case. So "a shift keeps the value" depends on what moves along.
Too large a shift: up to 1 pixel loses nothing; up to 2 cuts the shore line in 64% of shifts; up to 3 loses duck or seed in 20% of cases; up to 4 in 40%. A 3 x 3 patch erased at random hides one of them in 33%.

Definition for the page (DrQ, converted to our symbols): a change f with random setting k is allowed when q_*(f(s, k), a) = q_*(s, a) for every a. With exchanged buttons: q_*(f(s), g(a)) = q_*(s, a). The papers call this *optimality invariant*. The authors assume it for shifts; they do not prove it for a task.

**4.2 Averaging.** `target_views` (paper: K) versions of the next picture, `value_views` (paper: M) versions of the present one. target = reward + gamma (1 - terminated) x mean over views of max Q_{w^-}(view, .).
Four equally good actions, normal errors of spread 1, 40,000 draws:

| Views | average the maxima (DrQ): too high by / spread | average first, then max: too high by / spread |
|---:|---|---|
| 1 | 1.03 / 0.70 | 1.03 / 0.70 |
| 2 | 1.03 / 0.50 | 0.73 / 0.50 |
| 4 | 1.03 / 0.35 | 0.51 / 0.35 |

With errors correlated 0.5 between views: spread 0.70, 0.58, 0.50; and 1.03, 0.89, 0.82 for the second form. So DrQ's average makes a target **steadier, not less overestimated**. This is for a max over listed actions. With SAC the action is drawn, not maximised, and the sentence is not carried over.

**4.3 What the matching task keeps.** If the encoder keeps one property with `kinds` equally likely values, the least contrastive loss in a batch of 32 is the average of ln(1 + number of others that share the value). (Batch of 32: knowing nothing costs ln 32 = 3.47.)

| Property kept | kinds | least loss |
|---|---:|---:|
| nothing | 1 | 3.47 |
| the seed's square | 25 | 0.69 |
| a cloud above the pond, 64 patterns, no effect on the duck | 64 | 0.31 |
| duck and seed | 600 | 0.04 (even draws assumed) |

So **an encoder that knows only the cloud beats one that knows where the seed is**. The task rewards what tells pictures apart. It does not ask what matters.
Four demands side by side (drawing 6 and lab C): reward asks only for what changes the values of the actions; matching keeps whatever separates the pictures and survives the changes; self-prediction keeps whatever can be foretold from now and the action. A cloud pattern redrawn at each step cannot be foretold and earns nothing; a cloud that drifts steadily can, and is kept. An encoder that maps everything to one point foretells perfectly (collapse), which is why SPR needs a stopped gradient on its target.

**4.4 Reward is thin.** 1,000 steps of a random duck hold about 20 rewarded steps (40 data sets, mean). In all others the target is the network's own guess about the next picture. They show about 270 of 600 pictures and 605 of 2,400 picture-and-button pairs.

## 5. Learning pilots (tuning seeds 0 to 3 only: they chose the design and are **not results**)

Learner: DQN; convolution 27 to 6, ReLU, convolution stride 2 to 12, ReLU, 32 features (layer norm, tanh), 64 ReLU, 4 values; Adam; batch 32; copy every 100 updates; Huber loss.

**History, to be disclosed on the page in short form.** First version: 6 x 6 pond, grey pictures, 4,000 steps while playing. Nothing learned from pixels (0.08 to 0.16) while the learner with the true state reached 0.87. With colour pictures and six filters instead of four, plain reached 0.26 and shift stayed at 0.08. Then the pond was cut to 5 x 5.

**5.1 While playing** (6,000 steps, one update per 2 steps, 4 seeds, best of two step sizes):

| Arm | mean over 6 checks | at the end | end, camera moved by one pixel |
|---|---:|---:|---:|
| plain | 0.56 | 0.90 | 0.23 |
| shift | 0.39 | 0.74 | 0.61 |

**Shifting made learning slower here.** It kept much more of the skill when the camera moved.

**5.2 Fixed data** (the same random steps for every arm of a seed, then 3,000 updates, step size 1e-3; "table" is Q-learning in a table run to its end on the same data, unseen pairs 0, ties random).

| Arm, 1,000 steps | end | four runs | camera moved |
|---|---:|---|---:|
| true state (4 numbers) | 0.60 | 0.58 to 0.64 | - |
| DrQ, 2 and 2 views | 0.56 | 0.44 to 0.73 | 0.46 |
| mirror, buttons exchanged | 0.50 | 0.45 to 0.57 | 0.14 |
| shift | 0.50 | 0.37 to 0.63 | 0.40 |
| contrast only (shifts only in the matching task) | 0.33 | 0.29 to 0.39 | 0.17 |
| plain | 0.32 | 0.24 to 0.40 | 0.12 |
| contrast + shift (as CURL's code) | 0.31 | 0.22 to 0.38 | 0.27 |
| mirror, buttons left alone | 0.27 | 0.22 to 0.30 | 0.10 |
| untrained frozen encoder | 0.16 | 0.12 to 0.23 | 0.10 |
| **table**, same four data sets | **0.38** | 0.35 to 0.40 | - |

With 500 steps: plain 0.19, shift 0.34 (both step sizes alike). Table, 40 data sets: 500 steps 0.24; 1,000: 0.38; 2,000: 0.61; 3,000: 0.75. **Table with mirrored steps added: 0.38, 0.59, 0.83, 0.92.**

**What the pilots suggest:** (a) on scarce fixed data the plain pixel learner is no better than a table, which cannot recognise anything; (b) changes that keep the value help, the same change with a false label does not; (c) shifts cost speed when fresh data keep coming; (d) the matching task brought no visible gain; (e) DrQ's extra gain over shift is small against its spread and used twice the pictures.
**What they do not show:** anything settled (4 runs); that contrast is useless (one weight, one step size, batch of 32, a clean world with nothing to ignore); why shift helps; anything about Atari or robots. No pilot has tested the encoder explanation yet.
Value error and score disagree: shift 0.19 root mean square error, plain 0.15, though shift scores higher. Print it; the order of the buttons is what counts.

Supervised check (exact q as labels, all pictures available, 2 step sizes): after 500 updates plain ahead, after 1,500 about level. Shifts need more updates even with perfect labels. Not shown on the page.

## 6. Three explanations and the tests

| Explanation | Test in our runs | Can it separate? |
|---|---|---|
| **More data**: extra steps that the learner did not make | table against table with mirrored steps: no encoder exists there | Yes. A gain in the table is data and nothing else |
| | shift: its pictures never occur in the game | So a gain from shift cannot come from having covered more of the game's pictures |
| **One value for all versions** | mirror exchanged against mirror not exchanged: same pictures, same amount, only the truth of the label differs | Yes: shows that the truth of the claim matters, not mere variety |
| | DrQ against shift with a doubled batch: equal number of pictures through the network | Yes for "averaging against more pictures"; not for why |
| **Better encoder** | *encoder swap*: freeze the encoder of each trained arm, train a **new** head on the same data **without** changes; untrained encoder beside it | Partly. It shows whether the gain travels with the encoder. It does not show how the encoder became better |

Cannot be separated here, and the page says so: steadier learning of the critic (plasticity), smoother gradients through the convolution, less fitting of the network's own targets. They stand as published proposals: section 7.4.

### Runs of stage 2, fixed now
**E1, fixed data.** 1,000 random steps, 3,000 updates. Eleven arms: table, true state, frozen, plain, shift, shift with batch 64, DrQ (2, 2), contrast only, contrast + shift, mirror, mirror exchanged. (Table + mirrored steps beside them; both tables on 100 data sets.)
**E2, while playing.** 6,000 steps, one update per 2 steps: plain, shift, true state.
**E3, encoder swap.** Encoders of plain, shift, contrast only, contrast + shift, mirror exchanged, untrained.
*Tuning:* seeds 0 to 5, step sizes 3e-4, 1e-3, 3e-3 for every arm, one extension for all if an arm picks an edge. The contrastive arms also try weights 0.1 and 0.3 beside 1: **more** effort for them than for others, disclosed, since a null result needs it. Pilot seeds are part of tuning.
*Finals:* 10 fresh seeds, 2000 to 2009. A seed fixes the data set, so arms are compared **in pairs**.
*Main number, fixed:* share of the best return at the last update. Second: mean over the checks. Third: the same with the camera moved by one pixel, four directions.
*Success, fixed:* an arm **sees more than it remembers** if its paired difference from the table has a 95% interval above 0. An arm **helps** if its paired middle-half difference from plain has an interval above 0 **and** is at least 0.05. An interval holding 0 is "not settled". Every run is drawn. Report dead units.
*Time:* pilots took 13 to 71 processor seconds per arm for 4 seeds. Estimate for everything: about 40 minutes, above the brief's 20: decision 1. Cut in this order: E3's two contrastive encoders, shift with batch 64, step size 3e-4. Never seeds, never the tuning of the contrastive weight.

*Sentences prepared.*
- Shift helps in E1, slower in E2: "With few steps and many updates, shifted pictures helped. With fresh steps coming in, they slowed learning. A change replaces data; it is not free." The two set-ups differ in more than one way (who collects, how many steps, updates per step), so neither difference is named as the cause.
- Shift not settled in E1: "Our runs do not show a gain. The exact part says that the shift is allowed, not that it helps."
- Mirror false label at or above plain: "Even false labels did no harm here; so our gain cannot be credited to true values."
- Contrast not settled: "Not settled: in this small clean world the matching task brought no gain we could show. The papers' worlds differ in size, background and batch." If it helps, state the number and what E3 says. If it hurts, no cause.
- DrQ against doubled batch holds 0: "The gain of two views is not told apart from showing twice as many pictures."
- Encoder swap: gain travels / travels partly / does not travel: "so here the encoder is (not) where the gain is stored", never "the reason".
- Plain not above the table: "It had learned the pictures, not how to see."

## 7. Published results (all from the papers' text; protocol beside each number)

**7.1 The gap.** DeepMind Control, walker walk, 500,000 environment steps, CURL's Table 1: SAC from the true state 948, the same algorithm from pixels 42, CURL 902 (10 seeds for CURL; the number for the other columns is not stated there). RAD's Table 1: 918 (10 seeds).

**7.2 What each method is.**

| Method | Picture change | Extra task | Averages |
|---|---|---|---|
| RAD | crop or shift, once per picture | none | none |
| CURL | random crop 100 to 84 | matching two crops, slow copy of the encoder, learned similarity x^T W y | none |
| DrQ | pad 4, crop back to 84: shift up to 4 pixels | none | 2 target views, 2 value views; with DQN on Atari 1 and 1 |
| DrQ-v2 | the same shift plus interpolation | none | none in the released code |
| SPR | shift and brightness (optional) | predict own features up to 5 steps ahead | none |

*Paper against code, the point of the section:* CURL's released `utils.py` crops the pictures **before** they go to the critic as well. So CURL is RAD's change **plus** the matching task. DrQ says that with 1 and 1 views it is RAD up to settings. The actor's loss does not train the encoder in CURL, DrQ or DrQ-v2.

**7.3 Was it the matching task or the crop?**
- CURL's own appendix E.4 (added in version 4): crops only in the matching task still improve pixel SAC 2.0 times on average (median 1.7) at 500,000 steps, and "most environments" gain more when the critic sees crops too (that run used batch 128, the main results 512). So the task alone does something there.
- CURL's appendix G: RAD and DrQ are CURL without the matching loss, and surpass it on both benchmarks. RAD: this suggests that changed pictures may be enough *when there is a reward*; the matching task needs none, so it can be used before any reward exists.
- Li and others 2022, Table 11, 100,000 steps, 10 seeds, middle-half mean, same crop:

| Task | crop only | CURL |
|---|---:|---:|
| ball in cup, catch | 541 | 730 |
| cartpole, swingup | 563 | 472 |
| cheetah, run | 172 | 215 |
| finger, spin | 725 | 718 |
| reacher, easy | 654 | 570 |
| walker, walk | 422 | 443 |

  Three up, three down, spreads up to 306. Their conclusion: with equal data and changes, the self-supervised losses they tried bring no meaningful gain in joint training.
- SPR, one code base, Atari 100k (26 games, 10 seeds, median human-normalised): plain Rainbow 0.204, with changes 0.346, SPR without changes 0.307 (it then uses dropout), SPR with both 0.415. A matching task in place of self-prediction, with changes: **0.200**, below changes alone. Mean scores in the same order: 0.240, 0.480, 0.463, 0.704, 0.379. So "an extra task does not help" is too broad: looking ahead did, there. Compare inside this table only.

**7.4 Why do shifts help? Proposals, not one answer.**
- *DrQ:* the encoder overfits: without changes larger encoders did worse, with shifts all did alike.
- *Cetin and others 2022:* 15,000 fixed random steps of cheetah run, no exploration involved. Return: with shifts 86.5, without 9.2, true state 79.1, **untrained frozen encoder 43.6**, frozen encoder from the shifted agent 77.6. The agent without shifts had the **lower** loss (0.002 against 0.021): it fits its own guesses. They also turn shifts off after 500,000 steps and lose nothing, and blame the gradient through the convolution, not missing invariance.
- *Ma and others 2024:* with a frozen encoder pretrained on ImageNet, shifts still help much. They conclude that the main effect is not a better representation; they point to the critic's loss of plasticity early in training.
- So the third explanation is disputed. Our E3 is a small version of this question, not a verdict.
- *Contrast with our pilot:* their untrained encoder beats end-to-end learning without shifts; ours does not. Different task, encoder and size.

**7.5 DrQ-v2.** DDPG with two critics, 3-step returns, noise falling over time, ten times larger replay, batch 256. 10 seeds. Three humanoid tasks from pixels within 30 million frames, new for a model-free method by its authors' knowledge (2021). 96 against 28 frames per second for DrQ on one V100. Many things changed at once; their ablations on three tasks cover SAC to DDPG, n-step, replay size and noise, not the picture change.

**7.6 Which change.** RAD, walker walk, 500,000 steps, each alone: crop 920, rotate 268, flip 223, cutout 215, colour jitter 194, grey 175; no change "well below 200". One task. Splitting the crop: the moving helped, hiding the border did little. DrQ also tried several and kept the shift for "simplicity and performance".

**7.7 Another place or background.** DMControl-GB, trained 500,000 steps in the plain scene, 5 seeds, walker walk: with random colours CURL 445, RAD 400, DrQ 520, SODA 692, SVEA 749; with video backgrounds 556, 606, 682, 768, 819 (the last two with overlaid photographs). Small shifts prepare for small shifts. SVEA changes only the present picture and leaves the target's picture alone, since strong changes make the target noisy. DrAC (PPO): putting changed pictures into the policy ratio breaks the ratio; it adds a penalty for differing answers instead.

## 8. Concept ladder

| # | Section | Needs | Adds | Leads to |
|---|---|---|---|---|
| Opening | | | tripod and mirror | |
| 1 | **Same duck, two learners** | DQN | the pond, exact values, encoder and head; pixels against true state; published 948 and 42 | What tells the encoder where to look? |
| 2 | **What the reward asks for** | 1 | 20 rewards in 1,000 steps; own guesses as targets; the table as a test of seeing | Can one step teach more than one picture? |
| 3 | **A changed picture is a claim about values** | v, q | shift, mirror, exchanged buttons, stream, too large a shift | Put a true claim into the loss |
| 4 | **Shift inside the update** (RAD) | 3 | which pictures change, never while playing; mask; code | One view is a lottery. Average? |
| 5 | **Average over views** (DrQ); second half deeper | 4 | two averages; what they repair; 1 and 1 is RAD | Is a value the only thing worth learning? |
| 6 D | **Match or foretell** (CURL, SPR) | InfoNCE recall | the matching head; cloud; self-prediction; collapse | Which of these helped, and why? |
| 7 | **Which explanation?** | 3 to 6 | our runs, three explanations, what cannot be separated | Did the papers separate them? |
| 8 D | **What the papers changed** | 6, 7 | crop against matching task; proposals; DrQ-v2 | Will it work elsewhere? |
| 9 | **When the camera moves for real** | 7 | our moved camera; DMControl-GB; choice table, checks, library route | |
| 10 | **Practice** and ending | | | |

Section 6 is marked deeper but its first paragraph (what a matching head is) stays in the first-pass route, since 7 uses the word.

## 9. Drawings and labs

No green; hue is never the only sign.
1. The pond: scene, 9 x 9 picture, encoder, head, four values.
2. 1,000 stored steps as a strip, 20 rewarded; beside it 600 pictures as a grid, met and unmet.
3. **Four pictures, four buttons each** (as met, shifted, mirrored, mirrored and exchanged) with exact values.
4. The update: stored pair, two shifts, slow copy, mask, loss; what stays unchanged while playing.
5. Two views, two maxima, one average; spread shrinks, height stays.
6. What each demand keeps: rows duck and seed, cloud redrawn, cloud drifting.
7. Results: every run as a dot, table and random lines through all rows.
8. Three explanations with the pair of arms that tests each.
9. RAD, CURL and DrQ as one diagram with the parts switched on.

| Lab | Question | Model in the page | Controls | Null case |
|---|---|---|---|---|
| A **Is this picture worth the same?** (3) | Which change keeps which numbers? | exact solution of the pond, with stream | change; stream strength; duck and seed by choosing a square | shift; mirror exchanged in still water |
| B **Average the targets** (5) | What gets steadier, what stays too high? | seeded normal draws | views 1 to 8; correlation; average before or after the max | correlation 1 |
| C **What does the task pay for?** (6) | Would the encoder keep the seed or the cloud? | exact least loss | kinds of cloud; batch size; cloud redrawn or drifting | a cloud with one pattern |

Lab JavaScript is compared with Python over all states. Lab A's preset states avoid the practice's.

## 10. Programs (`public/learn-code/rl-representation/`, runs alone)

| File | Does |
|---|---|
| `pond.py` | world behind reset/step, pictures, exact values, exact evaluation |
| `changes.py` | shift on real pixels, mirror, exchange; table 4.1 |
| `views.py`, `keeps.py` | 4.2 and 4.3 |
| `pixel_dqn.py` | one readable learner with the names of the pseudocode |
| `compare.py` | all arms, many runs side by side, each with its own random numbers |
| `memory_table.py` | the table on the same data |
| `report.py`, `test_pond.py` | summaries; tests |

Tests, each tied to a fault: a shifted picture equals the pond drawn at the shifted place; no change while acting; same shift for all colour channels; a terminated step has target 1 exactly, a cut one keeps the value of the **last** picture of its own episode (the pilot stores it); exchange applied to stored actions but not twice; no gradient into the slow copies; matching head: right answer on the diagonal, loss ln 32 for equal scores; batched run equals single run; plain with two identical views equals plain.
Ordinary route, not run here: random shift in torchvision (`RandomCrop` with padding), the released RAD, DrQ, DrQ-v2 and CURL repositories.

## 11. Practice (answers for the disclosures only)

1. **By hand.** gamma = 0.9, duck (2,3), seed (2,1). Give the four values, then the label that a mirrored picture gets without exchange, and its error. (left 0.9, others 0.729; "left 0.9" is attached to a picture whose seed lies to the right, truth 0.729, error 0.171.)
2. **A stack of pictures.** Four pictures are stacked so that speed can be read, and each is shifted on its own by up to 2 pixels. An object moves 1 pixel per picture to the right. Which movements can the learner read off between two pictures? Repair it. (-3 to 5; one shift for the whole stack.)
3. **Three workplaces.** A label printer that must hit a fixed mark not shown in the picture; a car in left-hand traffic; a sorting arm that rejects blue parts. For each: shift, mirror, colour change: allowed, allowed with a changed action, or not. Name the check. (Printer: shift no. Car: mirror no, not even with exchanged steering, since the traffic rule is not mirrored. Arm: colour no.)
4. **Read a table.** RAD on Procgen, 100 training levels, three runs, 20 million steps: BigFish 1.9 plain, 5.4 crop; StarPilot 18.0 and 20.3, 22.4 with coloured patches; Jumper 5.2 and 5.1, 6.1 with colour jitter. Judge "cropping improves generalisation" and "always try all changes and report the best".
5. **Missing arm.** A team adds a matching task and random crops together and gains 30%. Give the smallest set of arms, the fixed success number, and one result that would refute their explanation.
6. **Build.** Average the values of the two views *before* the max in `pixel_dqn.py`. Predict from lab B what changes, then test on five tuning seeds. (No single result promised.)

Leak check: the body never mentions separate shifts inside a stack, Procgen numbers, left-hand traffic or the state of task 1. Section 9 of the page may not ask for a missing arm in words close to task 5.

## 12. Symbols and words to add

| Symbol or word | Meaning |
|---|---|
| f(s, k) / `view` | a changed picture with random setting k; not f_fix, f_w (row 18). **Proposal to avoid the clash: write view_k(o)** |
| `target_views`, `value_views` | papers K and M; K is the number of actions, M the number of tasks |
| feat_w(o); *encoder*, *head* | as row 18; features; the part before and after them |
| `match_w` | learned similarity matrix of CURL (paper W) |
| `kinds` | number of equally likely values of a property |
| *share of the best return* | evaluation return divided by the exact best |
| *shift, mirror, exchange* | changes of picture; exchange = swap the left and right button |
| *matching task*, *self-prediction* | contrastive head; SPR's task |
| *encoder swap* | section 6 |

World taken: **the pond** (duck, seed, stream, tripod). For practice: label printer, left-hand traffic, sorting arm.

## 13. Claim ledger (opened 24 and 25 December 2026)

| Source | How read | Used for |
|---|---|---|
| Srinivas, Laskin, Abbeel 2020, CURL, arXiv 2004.04136 (the copy whose log runs to version 4) | extracted text: results, tables 1 and 2, appendix E.3 to G; method skimmed | 7.1 to 7.3 |
| CURL code, github.com/MishaLaskin/curl, `curl_sac.py`, `utils.py`, master | page reader, no commit pinned | crop in the critic's input |
| Laskin and others 2020, RAD, 2004.14990 | extracted text: sections 5.1 to 5.3, appendix I | 7.1, 7.3, 7.6, practice 4 |
| Kostrikov, Yarats, Fergus, DrQ, 2004.13649 | extracted text: sections 1, 3, 4; appendix E in part | 4.1, 7.2, 7.4 |
| DrQ code, `drq.py`, master | page reader | mask, averages |
| Yarats and others 2021, DrQ-v2, 2107.09645 | extracted text: sections 3, 4; related work not read | 7.5 |
| DrQ-v2 code, `drqv2.py`, main | shown by the page reader | one shift each, no averages |
| Schwarzer and others 2021, SPR, 2007.05929 v4 | extracted text: method, analysis, tables 1, 2, 5, 6 | 7.2, 7.3 |
| Li and others 2022, 2206.05266 | **page reader only** (file too large) | 7.3 |
| Cetin and others 2022, 2207.00986 | extracted text: section 3, tables 1 and 2; method A-LIX not read | 7.4 |
| Ma and others 2024, 2310.07418 v3 | extracted text: introduction, sections 3 and 4 in part | 7.4 |
| Hansen, Su, Wang 2021, SVEA, 2107.00644 | **page reader only** | 7.7 |
| Hansen, Wang 2021, SODA, 2011.13389 | extracted text: abstract, introduction, table I; its CURL and RAD video numbers match SVEA's | 7.7 |
| Raileanu and others, DrAC, 2006.12862 | extracted text: sections 1 to 3.2 | 7.7 |

Tables were read from extracted text, in which some columns and signs are scrambled. **Check every printed number against the page image in stage 2.** Pin commits before quoting code. The two page-reader sources need a second look at their tables.
Not opened: Agarwal and others 2021 on Atari 100k statistics; the 2021 journal version of DrQ (OpenReview); BYOL. Not cited as read.
Left out: MuZero-class data-efficient agents (rows 20, 22), reconstruction losses such as SAC+AE (one sentence), pretraining on video, bisimulation (one line in further learning, only if a source is read), current results after 2024: **no search for 2025 and 2026 work was made. Do one in stage 2, before any sentence about today's practice.**

## 14. Decisions for the design reviewer

1. **Time.** About 40 processor minutes for E1 to E3, tuning included, against the brief's 20. I recommend it: the null result for the matching task needs its own tuning, and E3 is our only test of the encoder explanation.
2. **Fixed data as the main comparison.** It gives equal data to every arm and removes exploration, and a table can be compared fairly. It leans towards row 23's subject. E2 keeps the ordinary online case, where shift was *slower*. I propose to show both with equal weight.
3. The names `target_views`, `value_views`, view_k(o), `match_w`.
4. Section 6 as "deeper", with its first paragraph on the main route.
5. Is a 5 x 5 pond too small to say anything about CURL? My answer: it can show what a matching task pays for (exact) and give a null case with its limits, not a judgement of CURL. The published tables carry that question.
6. A learning run **with a cloud** would test 4.3 directly. Not piloted, about 8 more minutes. I propose to leave it out and to keep 4.3 a statement about the loss, not about trained encoders.

**Honest limits of this stage.** Pilots used about 19 processor minutes and the exact tables about one more. All learning numbers are four seeds on tuning data. The design changed three times after results were seen (grey to colour, 6 x 6 to 5 x 5, playing to fixed data); the page says so. The pilot draws shifted pictures directly; the public program must shift real pixels.
Ending links: Offline RL & Conservative Q-Learning (CQL); Model-Based RL (Dreamer, MuZero, World Models); Sim-to-Real Transfer & Domain Randomization; R2D2, Agent57 & Atari-Scale RL. Links to gain: SAC, DDPG & TD3 and Atari-Scale RL already name this lesson; Image Classification section 5 could.

---

# Stage 2

Started 25 December 2026 after the design review (approved with 15 changes). Where this part differs from the text above, this part holds.

## 15. Fixed before any final run

**Written before the first run of the public programs.** The question of the lesson is now: *When does a true change help, and what does it cost?*

### Change 1: the test of seeing
- *Unseen pictures* of a run: the pictures among the 600 that do not occur in its data set, neither as the picture before a step nor as the picture after it.
- *Share of right buttons*: among these, how often the learner's best button (highest value, first in the list on an exact tie) is truly best by exact q_*.
- *Guess*: the mean, over the same unseen pictures, of (number of best buttons) / 4. Over all 600 pictures it is 0.417.
- An arm **sees** if its paired difference from its own data set's guess has a 95% interval above 0. If the interval holds 0: *not settled*. If it lies below 0: worse than guessing.
- Both table scores are drawn as lines in the return figure, "ties fixed once" and "ties drawn again at every step", 100 data sets each. No sentence says that an arm "is no better than a table" from one of them.

### Change 2: the mirror arms
They hold the same pictures and differ in the truth of the label. A mirrored picture is a real picture of the pond, so the pair shows that *true labels matter* and nothing about an encoder or about one value for all versions. Only the shift arms can speak about one value for all versions. The row in section 6 above is replaced by:

| Explanation | Test here | What it can say |
|---|---|---|
| More data | table with and without mirrored steps | a gain without an encoder is data |
| True labels | mirror exchanged against mirror not exchanged | whether the truth of the label matters |
| One value for all versions | shift against plain: shifted pictures never occur in play | whether pictures that the game never shows can still teach |
| Averaging, or more pictures | DrQ (2, 2) against shift with batch 64 | whether averaging is told apart from twice the pictures |
| Where the gain is kept | encoder swap | whether it travels with the encoder; never why |

### Change 3: amount of data
Plain and shift with the settings chosen at 1,000 steps, unchanged, on 500 and on 3,000 stored steps, ten seeds, main number only.

### Budget: at most 50 processor minutes, tuning included
Cut: the arm "contrast only"; step sizes only 1e-3 and 3e-3; four tuning seeds; encoder swap only for plain, shift, mirror exchanged and untrained. Kept: ten final seeds, three weights of the matching task. Two savings that change no result: every shifted picture is made once, by moving pixels, and then looked up; a frozen encoder's features are computed once. The "frozen untrained" arm of E1 is the "untrained" row of E3, so it is run once.
**E1 and E2 first. If the first arm predicts more than 50 minutes, stop and report.**

### Frozen plan
- **E1, stored steps.** 1,000 steps of random buttons, then 3,000 updates, batch 32. Arms: true state; untrained frozen encoder; plain; shift; shift with batch 64; DrQ (2 target views, 2 value views); shift + matching; mirror; mirror with buttons exchanged.
- **E2, while playing.** 6,000 steps, one update per 2 steps after step 200 (2,900 updates), exploration from 1 to 0.1 over 3,000 steps. Arms: true state, plain, shift.
- **E3, encoder swap.** The encoders of plain, shift, mirror exchanged (after their last update) and untrained are frozen; a new head is trained on the same stored steps, without changed pictures, 3,000 updates.
- **E4, amount of data.** As in change 3.
- *Tuning:* seeds 0 to 3. Every arm of E1, E2 and E3 tries step sizes 1e-3 and 3e-3 and keeps the one with the higher mean of the main number. Shift + matching also tries weights 0.1, 0.3 and 1: more effort than for the others, disclosed. If an arm chooses 1e-2's neighbour 3e-3 or 3e-4's neighbour 1e-3, that is an edge of a list of two, and it is said so; an extension is made only for all arms of a comparison, and only if the budget allows.
- *Finals:* seeds 2000 to 2009, never used before. A seed fixes the first weights, the stored steps and the draws, so arms are compared in pairs.
- *Main number:* share of the best return at the last update, exact over all 600 starts. *Second:* its mean over the checks after every 500 updates (E2: every 1,000 steps). *Third:* the main number with the camera moved by one pixel, mean over the four diagonal moves. *Seeing:* as in change 1 (E1 only).
- *Summary:* middle-half mean over runs with a 95% bootstrap interval over runs (10,000 draws); differences: middle-half mean of the ten paired differences with its interval. Every run is drawn. Units that are 0 on all 600 pictures are counted.
- **Helps:** the paired difference from the comparison arm has an interval above 0 **and** is at least 0.05. **Hurts:** interval below 0 **and** at most -0.05. Interval holds 0: *not settled*. Interval beside 0 but smaller than 0.05: *small*.
- *Comparisons, fixed:* shift against plain; mirror exchanged against mirror; mirror exchanged against plain; mirror against plain; DrQ against shift; DrQ against shift with batch 64; shift + matching against **shift** (never plain); frozen against plain; in E3 shift, mirror exchanged and untrained against plain; in E2 shift against plain.
- *Said beforehand:* DrQ had a pilot gap of 0.06 over shift with runs from 0.44 to 0.73. Ten runs will probably not settle it.

### Outcome sentences
- E1, shift helps / not settled / hurts: "With 1,000 stored steps, shifted pictures raised (did not settle, lowered) the share by X." Nothing general rests on it: the setting was found by looking for one that could be learned.
- E2, the same three, with the same size of figure and the same place in the summary: "While playing, they ...". E1 and E2 differ in who collects, in steps and in updates per step, so none of these is named as the cause.
- E4: "A change replaces data" only if shift at a smaller amount reaches plain at a larger one, with the two numbers; otherwise the sentence is dropped.
- Seeing: "X sees: in pictures it had never met it chose a best button in p% against g% by guessing", or "not settled".
- Mirror pair: "The same pictures with false labels ...: true labels matter", or "the pair does not settle it".
- Matching: "In this small clean pond, with three weights and two step sizes, adding the matching task to shifting did (not) change the score by more than X." This world should suit the task, since only duck and berry separate its pictures. No judgement of CURL.
- DrQ against batch 64: interval holds 0: "The gain of two views is not told apart from showing twice as many pictures."
- E3: interval of the paired difference of the swapped heads above 0: "the gain travels with the encoder"; otherwise "not settled". Never "a better encoder is the reason".
- Moved camera: always beside the number: "This is what it was trained for; the plain learner was not."
- Disclosure, before the results: "We changed the task three times after seeing results: colour instead of grey pictures, a smaller pond, and stored data instead of play. In the earlier versions shifting did not help. So this is a setting in which shifting helps, found by looking for a task that could be learned; it says that this can happen, not how often."

### Tuning log (seeds 0 to 3, before any final run)
First arm (plain, 8 runs) took 38 processor seconds. Projected total for everything about 22 minutes, 30 with the extension: below 50.
Plain (0.247 at 1e-3, 0.270 at 3e-3) and shift + matching 0.1 chose the upper edge of the list. The one extension allowed by the review is therefore **1e-2, for every arm of E1 and E2**, decided before the finals because the comparison arm must not lose for want of a step size. 3e-4 is not tried; that can only work against the arms that chose 1e-3.
The weight of the matching task: 0.1 did better than 0.3 and 1. It is the lowest of the three. No lower weight is added: with weight 0 the arm is the arm "shift".

Full table of the tuning: `public/learn-code/rl-representation/report-tune.stdout.txt`. The value 1e-2 was worst in every arm, so no arm chose it. Chosen: 3e-3 for plain, shift with batch 64, shift + matching 0.1, and while playing for shift and true state; 1e-3 for the rest. Arms at 1e-3 sit at the lower edge (3e-4 untried; said in the data notes).

## 16. Results of the final runs (seeds 2000 to 2009)

All numbers: `report.py.stdout.txt`. Processor time of all saved runs, tuning included: 28.8 minutes (limit 50), plus under 2 minutes for `loss_sizes.py` and its first version.

| Question | Result | Sentence used |
|---|---|---|
| shift, 1,000 stored steps | +0.33 [+0.22, +0.41] | helps |
| mirror exchanged against mirror; mirror against plain | +0.26 [+0.21, +0.32]; -0.06 [-0.11, -0.02] | true labels matter; false ones hurt |
| DrQ against shift; against shift with batch 64 | +0.05 [-0.02, +0.16]; -0.12 [-0.21, +0.01] | both not settled |
| shift + matching against shift | -0.35 [-0.48, -0.24] | hurts, here; no verdict on CURL |
| seeing (right minus guess) | plain +0.12, shift +0.43, matching +0.24, mirror not settled, untrained not settled | on the page |
| stored 500 / 3,000 | +0.24 [+0.18, +0.29]; -0.01 [-0.27, +0.18] | "a true change replaces data", with 0.43 at 500 against 0.30 at 1,000 |
| encoder swap, shift against plain | +0.21 [+0.12, +0.29] | "travels with the encoder"; no reason given |
| while playing, end / mean of checks | +0.07 [-0.09, +0.12]; -0.09 [-0.16, -0.04] | not settled at the end; hurts on the way |
| camera moved | 0.14 against 0.52 stored; 0.16 against 0.80 playing | "This is what it was trained for" |

Not planned, added after the finals and marked as such on the page: the size of the two losses (`loss_sizes.py`). With weight 0.1 the matching loss counts 15 to 34 times the value loss, so the three weights may all be too large. No further weight was run.
Surprises kept on the page: shift with batch 64 lies above the arm with the true state (another network, no changed copies); the matching arm sees but scores 0.26; the plain arm sees a little but scores below the table that breaks ties at every step.

## 17. The 15 required changes

1. Seeing test on unmet pictures in sections 2 and 7; both table scores drawn with their rule for ties. 2. Mirror arms: "true labels matter" only (sections 7, 8). 3. 500 and 3,000 steps run; table in section 7. 4. Disclosure opens section 7. 5. Three equal sentences in the ending, closing "A true change can still cost speed."; figures carry neutral names. 6. Sentence beside the moved camera. 7. "Travels with the encoder", and what the swap cannot say. 8. Matching compared with shift; world should suit it; no judgement of CURL. 9. Words helps/hurts/not settled defined before results; DrQ not settled. 10. Rows and columns from 0 in text, drawings, labs, practice. 11. Li Table 11 named SAC-Aug(100); three ahead, two behind, one level. 12. SPR rows without a seed count; medians and means as in the paper; dropout named. 13. Printed numbers compared with page images (below). 14. Both added papers opened, second search made, no claims about released code. 15. Pixel shifts are made by moving pixels and tested against the pond drawn at the moved place (`test_pond.py`).

## 18. Source checks of stage 2 (24 and 25 December 2026)

Page images compared with the extracted text: CURL Table 1; RAD Figure 2a and Table 2; Cetin Table 2; SODA Table I. Li Table 11 and the SPR ablation were checked by the design reviewer.
Added: *Learning Better with Less* (2305.16379) and *A Recipe for Unbounded Data Augmentation* (2405.17416), introduction and main experiments, extracted text. The second search found no paper of 2025 or 2026 that settles why shifts help; one method paper (2506.21367) was seen in the results and not read. The page says "in the papers we read by December 2026".
Not read in full: SVEA (web version), DrAC (sections 1 to 3), DrQ-v2 (without related work), Li and others (web version), Ma 2023 and 2024 (parts named on the page).
SVEA's own scores are not quoted. CURL's statement that its main results change the pictures for both losses is taken from the paper; no repository was opened.

## 19. Runs after closure review, round 1 (written on 25 December 2026 before these runs)

**These runs come after the review.** Known beforehand: section 16, and the reviewer's six seeds (3000 to 3005), mean score at step sizes 0.001 / 0.003: no matching task 0.52 / 0.60; weight 0.001: 0.68 / 0.65; weight 0.003: 0.61 / 0.70; weight 0.01: 0.45 / 0.43. So a small weight is expected not to hurt, and this is a test of a known hint, not a blind one.

*Tuning.* Arms shift + matching 0.001 and 0.003, seeds 0 to 3, step sizes 0.001, 0.003 and 0.01, rule as before: highest mean score at the last update, now over all weights tried (0.001, 0.003, 0.1, 0.3, 1). If the best weight is 0.001, the lowest, weight 0.0003 is added once, with the same tuning; no further extension.
*Finals.* The chosen arm and "shift" (its settings unchanged) on ten fresh seeds, 4000 to 4009, compared in pairs, summary and limits as before (0.05; 95% interval). The saved result for weight 0.1 on seeds 2000 to 2009 stays.
*Sentences.* Always first: "With the weights 0.1, 0.3 and 1 the matching task hurts" (0.1 on ten seeds; 0.3 and 1 on the tuning seeds only). Then for the small weight w:
- helps: "With the weight w it raises the score by X."
- hurts: "Even with the weight w it lowers the score by X."
- not settled: "With the weight w the harm is gone; whether it helps is not settled: X [interval]." "The harm is gone" may be said only if the interval's lower end lies above -0.05; otherwise "neither harm nor help is settled".
- small: "With the weight w it changes the score by less than 0.05."
Always last: the result depends on the weight, the small weights were tried after a reviewer had seen six runs with them, and this is no verdict on CURL.
*Seeing test.* For the two mirror arms a picture now counts as unmet only if neither it nor its mirror image was stored. Both arms are run again with their old seeds and settings, because the test needs the trained networks; the scores must repeat to rounding, and the new files replace the old.
*Cost, estimated:* tuning 3 (or 4.5) minutes, finals 1.7, mirror arms 1.5: below 8, limit 12.

### Results of section 19 (after the runs)
Tuning means at step sizes 0.001 / 0.003 / 0.01: weight 0.001: 0.503 / 0.358 / 0.126; weight 0.003: 0.528 / 0.539 / 0.144. Chosen: weight 0.003, step size 0.003. The lowest weight did not win, so 0.0003 was not run.
Finals, seeds 4000 to 4009: 0.63 [0.50, 0.74] against shift 0.58 [0.49, 0.67]; paired -0.01 [-0.10, +0.18]: *not settled*, and the lower end lies below -0.05, so the page says "neither harm nor help is settled" and not "the harm is gone".
Mirror arms run again: every score and moved-camera score identical. Seeing with the mirror images counted as met: exchanged +0.16 [+0.08, +0.25], false labels +0.02 [-0.04, +0.08].
Processor time of these runs: 6.0 minutes.
This replaces, in section 16, the rows "shift + matching", "seeing" (mirror arms) and "stored 500 / 3,000" as far as the page is concerned.
