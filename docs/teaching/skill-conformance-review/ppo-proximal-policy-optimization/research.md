# PPO (Proximal Policy Optimization): design (stage 1)

Status: **DESIGN READY, 24 December 2026.** Nothing built. Topic id `ppo-proximal-policy-optimization`, row 15. Files `ppo`, port 7515, build folder dist-ppo, CSS prefix `ppo-`. The catalogue holds a title and no prerequisites; there is no topic note. Author record, not an independent review.
Pilot code: `<scratchpad>/ppo-design/` (`exact.py`, `show.py`, `evenings.py`, `ev.py`, `prac.py`, `prac2.py` exact; `many.py`, `diag.py`, `floor.py` network). Source copies: `<scratchpad>/ppo-src/`. Python 3.12.8, NumPy, torch 2.6, one thread.

## 1. Learner, question, scope

**Reader.** Knows the policy gradient, the advantage and GAE, KL divergence, the surrogate and the limit on the average KL (rows 12 to 14), and Adam.

**Opening (plain visible paragraph).** A radio host runs a request hour. Each evening the host plays ten songs and notes how many people call in. The notes say: folk did well tonight. How should tomorrow's mix change? The host can look at the same ten notes once, or go over them again and again, changing the mix a little each time. The first look teaches something. By the fortieth look, the host plays nothing but folk, because two songs went well on one lucky evening. How often may you use the same notes, and what should stop you?

**Main idea.** Fresh experience is expensive, so we want many small steps from one batch. But the batch speaks only for policies near the one that made it. PPO removes the reward for going further: once a choice has moved enough in the direction its own evidence asks for, that piece of evidence stops pulling. That is a change of incentive, not a fence.

**Outcomes.** The reader can
1. say why taking many steps on one batch saves experience, and show how it goes wrong;
2. work out, for either sign of the advantage and any ratio, whether a sample still pulls and which way;
3. name four ways the policy leaves the clip range although clipping works as written, with numbers;
4. write the penalty version, solve it for one state, and adapt its weight;
5. write one full training loop: rollout, GAE, epochs of minibatches, three losses, one clipped gradient step;
6. read KL, clip fraction, explained variance and the largest ratio in a good and a bad run, and say what each cannot show;
7. choose a rule for ending the epochs early and say what it stops;
8. test one implementation detail fairly, and say when it depends on the size of the rewards;
9. compare PPO and TRPO by what each controls, costs and has been shown to do.

**Title** kept. **Prerequisites** (exact titles; the catalogue records none): Policy Gradient Methods (REINFORCE, A2C) (planned); Baselines, Advantage Estimation & GAE (planned); TRPO (Trust Region Policy Optimization) (planned); Entropy, Cross-Entropy & KL Divergence (published); Gradient Descent Variants (SGD, Adam, AdaGrad, RMSProp, LAMB, LARS) (published). Recalled and linked: On-Policy, Off-Policy & Importance Sampling (planned), RL Environment Contracts, Termination & Evaluation (planned), `weight-initialization-xavier-kaiming-p` (published).
**First-pass route:** sections 1 to 4, 6 to 8, 11, 12. Deeper and visible: 5 (closed form), 9, 10.

### Overlap

| Neighbour | Read | Decision |
|---|---|---|
| RLHF (published), section 8 and its two labs | in full | It owns PPO on text: sampled answers, token log-probabilities, a KL to a fixed reference model. It already has the table for A = 2 and -2 at five ratios, a plot with ratio and width controls, a case where a clipped sample's ratio rises from 1.336 to 1.343 because another sample moves shared weights, and the sentence "an incentive limit, not a hard trust region". We do **not** repeat the table, the plot or the shared-weight case. We agree with the sentence and measure it: how far, when, and with no shared weights at all. It writes rho and epsilon; one line on our page maps the letters |
| Policy Gradient Methods, row 12 | design | Owns the theorem, softmax lock-in, entropy bonus, the actor-critic loop with one update per batch, c_ent, c_v. We recall each in a sentence |
| GAE, row 13 | design and review | Owns GAE, the value target, normalising advantages and how that can reverse a learner. It leaves "per minibatch" and explained variance to us |
| TRPO, row 14 | design and review | Owns the surrogate, the identity, the bound, delta_KL, line search. We recall the surrogate and the limit. It leaves clipping, penalty, repeated passes and the comparison to us. Its world (ski run) is not used |
| RL Contracts, row 7 | rules in rl-terms.md | Bootstrap and reporting rules copied. `cartpole.py` is shipped as a tested copy |
| DDPG, TD3, row 16 | design, Pendulum parts | Uses Pendulum to test critics; we use it to test repeated passes. Different question, same documented constants |
| Off-policy, row 5 | terms | Ratio recalled in one sentence |

## 2. Worlds

**A. Request hour (new, invented; the page says so).** One state, three styles. The old mix is jazz 0.5, pop 0.3, folk 0.2. True average calls: 6, 5, 4. So J(old) = 5.3, and the best mix is all jazz, 6.
One evening, ten songs: jazz 6, 5, 7, 4, 6; pop 4, 6, 5; folk 9, 7. Average 5.9. Advantage = calls minus 5.9; by style -0.3, -0.9, **+2.1**. The evidence points to the worst style. That is the point: a small batch is wrong sometimes, and the question is how much one batch may do.
*Why this world:* every probability, slope, KL and true result is exact, and the draw is written on the page. *What it cannot show:* a network, shared weights, a critic. Those are measured in B and C.

**B. Our CartPole** (row 7's file) for the first run of the full program.
**C. Our Pendulum**, written from Gymnasium's documented equations (g 10, dt 0.05, speed limit 8, 200 steps, always cut by the limit, never ended), gamma 0.9. Used for the comparisons because CartPole hides the differences (3.7).

## 3. The points to settle

**3.1 Why reuse, and what goes wrong.** Climb the surrogate of the one evening with plain steps of 0.1 on the three logits:

| Passes over the same notes | no brake: jazz, pop, folk | true J | KL(old, new) |
|---|---|---:|---:|
| 0 | 0.50, 0.30, 0.20 | 5.30 | 0 |
| 10 | 0.423, 0.236, 0.342 | 5.08 | 0.049 |
| 40 | 0.089, 0.056, 0.855 | 4.23 | 1.08 |
| 5,000 | 0.000, 0.000, 0.999 | 4.00 | 5.6 and rising |

With clipping at 0.2 the mix is 0.443, 0.240, 0.316 after 40 passes and comes to rest near 0.40, 0.24, 0.36: J 5.04, KL 0.06.
*Fairly:* this evening was unlucky. Over 20,000 random evenings (spread of a call count 2), average change of J after 10 and 300 passes, share of evenings that made things worse after 300, and the worst 5%:

| | 10 | 300 | worse | worst 5% |
|---|---:|---:|---:|---:|
| no brake | +0.142 | **+0.317** | 29% | **-1.17** |
| clip 0.2 | +0.088 | +0.111 | 14% | -0.14 |
| penalty, weight 2 | +0.110 | +0.161 | 17% | -0.13 |
| penalty, weight 5 | +0.077 | +0.088 | 14% | -0.05 |

So here the brake costs average gain and buys a thin bad tail. Also said on the page: over 40 evenings in a row, one large plain step per evening does as well as any reuse (5.98). **A one-state task does not show that reuse is needed.** Pendulum does (3.7).

**3.2 Who still pulls?** For one sample with advantage A and ratio q = new chance / old chance, the term is min(q A, clip(q) A).

| | ratio below 1 - clip | inside | above 1 + clip |
|---|---|---|---|
| A > 0: make it likelier | **pulls** (it went the wrong way) | pulls | **silent** |
| A < 0: make it rarer | **silent** | pulls | **pulls** (it went the wrong way) |

Rule in words: a sample goes silent only when the choice has already moved past the edge *in the direction the sample wants*. Two of the six cases are silent, not "everything outside".
*Why the min, not just the clip.* With clip alone all four outside cases would be silent, so a choice pushed the wrong way could not come back (Wang and others, 1903.07940, make the same point). The min keeps the two that repair.
*Facts beside it:* at ratio 1 value and slope equal those of the plain surrogate, so the **first** step from fresh data is not clipped at all. The clipped objective is never above the plain surrogate: it is a lower bound **of the surrogate**, not of the true return. The paper says the first; the second is an easy misreading.
*Per draw, not per action:* in the evening, jazz has draws of +0.1 and -1.9. Past the edge some of its draws are silent while others still pull.

**3.3 What clipping does not promise.** Four routes out, each with its own small cause. None needs shared weights; the fifth, shared weights, is one sentence and a link to RLHF.
1. *The others make room.* A rare good action goes silent at 1.2, but the bad actions keep shrinking until each has lost 20%, and the freed chance goes to the good one. With one good action of old chance p up to 0.5 and all others bad, it comes to rest at 1 + clip x (1 - p)/p. (From 0.5 to 1/(1 + clip) the good action reaches its own edge first and rests at 1 + clip, while the bad ones go on below 1 - clip. Checked by climbing at seven values of p.)

| old chance | 0.5 | 0.2 | 0.1 | 0.05 | 0.01 |
|---|---:|---:|---:|---:|---:|
| resting ratio, clip 0.2 | 1.2 | **1.8** | 2.8 | 4.8 | **20.8** |
| KL(old, new) | 0.020 | 0.061 | 0.098 | 0.134 | 0.191 |

   The ratio is far outside, the KL stays modest. That fits Engstrom and others, whose PPO agents broke the ratio range while the average KL stayed controlled.
2. *An edge that cannot be reached.* If a good action already has chance above 1/(1 + clip) = 0.833, its ratio can never reach 1.2, so its draws never go silent. From 0.9 it drifts to 0.991 after 1,000 plain steps of size 1 (the other action's ratio 0.093, KL 0.15). Every *drawn good action* is inside the range all the way, and KL(old, new) has no upper limit. (Wang and others prove that a bounded ratio does not bound KL.)
3. *The first step.* One plain step of size 1, 3, 10 from fresh data: folk's ratio 1.58, 3.05, 4.95 (KL 0.035, 0.36, 3.3).
4. *The optimiser keeps rolling.* Two actions at 0.5, Adam with step 0.05: the ratio passes 1.2 at step 9 and coasts to **1.43** while the slope is exactly 0. Plain steps peak at 1.24.

What it does do: removes the reason to go further, which in practice, with a modest step size and few passes, usually keeps the change small. Usually is measured, not promised: so look at the KL.

**3.4 The penalty version.** Maximise the average of ratio x hat A minus c_pen x KL(old || new). In one state it has an exact answer: new(a) = c_pen old(a)/(nu - A(a)), nu chosen so the chances sum to 1. (Set the slope to zero with a multiplier; three lines.)

| c_pen | new mix | KL | true J |
|---:|---|---:|---:|
| 1 | 0.187, 0.092, 0.722 | 0.592 | 4.47 |
| 2 | 0.316, 0.160, 0.524 | 0.226 | 4.79 |
| 5 | 0.446, 0.242, 0.312 | 0.033 | 5.13 |
| 10 | 0.479, 0.272, 0.249 | 0.007 | 5.23 |

The right weight depends on the size of the advantages (multiply all by 10 and c_pen must follow), so the paper adapts it: after each policy update, KL below delta_KL/1.5 halves c_pen, above 1.5 delta_KL doubles it. The starting value matters little, the factors are rules of thumb. It aims at a KL; it does not enforce one: the update that overshot is kept. That is the difference from TRPO's check.
*Evidence:* the paper reports the penalty worse than clipping on its seven tasks (0.68 to 0.74 against 0.82 at best, three seeds). Hsu and others find cases that favour the penalty. Not a law.

**3.5 The full loop.** Pseudocode and program with the same names:
collect `n_steps` in each of N environments with the old policy, storing log-probabilities and values; compute GAE with row 7's two masks; value target = advantage + old value; for each epoch shuffle, cut into minibatches, and for each: new log-probability, ratio, normalised advantages, clipped policy loss + c_v x value loss - c_ent x entropy, gradient norm limited, one Adam step. Discard the data. Repeat.
What must stay frozen during the epochs: old log-probabilities, advantages, targets. *First check:* in the first minibatch of the first epoch every ratio is 1 (from the "37 details" post).
*Released settings* (two tasks families only, to show there is no single PPO): MuJoCo 1 x 2,048 steps, 10 epochs, minibatch 64, step 3e-4 falling; Atari 8 x 128 steps, 4 epochs in the code (the paper's table says 3), minibatch 256, clip 0.1 falling.
*One epoch, whole batch, no normalising, same optimiser and lambda 1:* PPO equals A2C (Huang and others 2205.09123, shown by running both). One sentence.

**3.6 Reading the instruments.**
- *KL from samples.* Old mix 0.5, 0.3, 0.2, new 0.4, 0.24, 0.36. Three estimates per draw: -log q: 0.223, 0.223, **-0.588**; (q - 1) - log q: 0.023, 0.023, 0.212; half the squared log q: 0.025, 0.025, 0.173. Averages under the old mix 0.0610, 0.0610, 0.0545; spreads 0.324, 0.076, 0.059. KL(old || new) is 0.0610. The middle one is unbiased here, never negative and much steadier (Schulman's 2020 note). The first can report a negative "KL" on a small minibatch.
- *Which data.* A KL printed as an average over all minibatches mixes steps from the start and the end of the epochs. CleanRL prints the last minibatch, SB3 the average of the last epoch run, Baselines the average over all. Ours: the whole batch, after the last step. Numbers from different programs are not comparable without this.
- *Clip fraction:* share of samples with |ratio - 1| > clip. It counts samples *outside*, not silent ones: by 3.2 half of the outside cases still pull. Low can mean timid; high says many samples moved far.
- *Explained variance* = 1 - Var(target - V)/Var(target), before the critic is fitted. 1: perfect up to a constant; 0: as good as any constant; below 0: worse. Two traps, exact on one four-step episode with rewards 3, -1, 2, 0 and values 8, 6, 4, 2 (gamma 1):

| target made with lambda | 0 | 0.5 | 0.95 | 1 (true returns 4, 1, 2, 0) |
|---|---:|---:|---:|---:|
| explained variance of the **same** critic | 0.76 | 0.83 | 0.45 | **0.23** |

  The target contains the critic, so it flatters. And adding 100 to every value leaves the number at 0.23.
- *Largest ratio, entropy, evaluation return* complete the panel.

**Healthy and broken, pilot** (Pendulum, 8 tuning seeds, medians over runs; not for the page):

| update | healthy: KL, clip fraction, largest ratio, expl. var., return | step size x 30 | clipping removed |
|---:|---|---|---|
| 4 | 0.010, 0.12, 1.7, 0.87 | 0.036, 0.32, 3.7, 0.96 | 0.33, 0.73, 33, 0.92 |
| 10 | 0.013, 0.18, 1.7, 0.97, -498 | 0.091, 0.40, 6.6, 0.98, -409 | 0.63, 0.69, 34, 0.94, **-1,239** |
| 25 | 0.003, 0.03, 1.5, 0.998, -189 | 0.040, 0.20, 4.3, 0.998, -279 | 0.38, 0.63, 15, **0.984, -1,146** |

What this teaches: the worst policy has an explained variance of 0.98. **The critic can describe a bad policy perfectly.** KL and the largest ratio separate the three runs; explained variance does not. A healthy run has a clip fraction of 0.18 for a while, so one threshold for all updates is wrong. The faster run is ahead at update 10 and behind at 25.

**3.7 Does the brake matter? Do the details?** Pilots, seeds 100 to 107, final evaluation return (interquartile mean; lowest run), 102,400 steps on Pendulum, step 1e-3 falling to 0:

| passes per batch | clip 0.2 | no clipping |
|---:|---|---|
| 1 | -1,056 (-1,237) | -1,151 (-1,421) |
| 3 | -734 (-973) | -965 (-1,547) |
| 10 | **-174 (-204)** | -1,014 (-1,509) |
| 30 | -186 (-222) | -877 (-1,332) |

Reuse pays, and it pays only with a brake, **at this step size**. "No clipping" gets its own step size in the final run, since this one was chosen for clipping.

One change at a time, 10 passes, same step size:

| change | rewards x 0.1 | raw rewards |
|---|---|---|
| none | -174 (-204) | -189 (-315) |
| no normalising of advantages | -174 (-219) | -193 (-298) |
| **value clipping, width 0.2** | -195 (-226) | **-1,015 (-1,101)** |
| no limit on the gradient norm | -172 (-220) | -269 (-514) |
| torch's default start | -170 (-216) | |
| orthogonal, last policy layer not shrunk | -172 (-224) | |
| constant step size | -172 (-212) | |
| step 3e-3 | -173 (-266) | -180 (-227) |

*Reading.* Five of the details make no visible difference here. That is a result about this task, not about PPO. Value clipping is the exception, and only with raw rewards. *Mechanism, exact:* old value -40, target -60, width 0.2. The loss takes the larger of the plain and the clipped squared error. Once the new value is below -40.2 the clipped error, 19.8 squared, is the larger and has slope 0. So a value moves by about 0.2, or by the one step that crossed the edge, per rollout, whatever the target. The width is in units of reward; the policy's width is a pure ratio. SB3 leaves value clipping off and warns that it depends on the scale of the rewards; Andrychowicz and others found that it hurts at every width they tried; Engstrom and others found no evidence that it helps.
*Other pilots on Pendulum, 10 passes, rewards x 0.1:* penalty aiming at KL 0.01: -189 (-259); at 0.003: -174 (-203), so the penalty matches clipping here. Step size 1e-2: clipping -194 (-470), no clipping -1,340 (-1,557). Step 3e-2: clipping -216 (-387), largest KL 5.6: **clipping did not keep the KL small when the step was too large.**
*On CartPole* (61,440 steps, 8 runs) clipping ends at 500 in every run for steps from 1e-3 to 3e-2 and for 30 passes. Without clipping: step 3e-3 with 30 passes 464, lowest run 132; step 1e-2 with 10 passes 304, lowest run 9. So clipping widens the range of settings that work there, but CartPole cannot separate the details. It is used for the first run; the comparisons use Pendulum.

**3.8 When to end the epochs early.** The three programs that offer it do different things:

| | measures | tests | limit | what stops |
|---|---|---|---|---|
| Spinning Up | mean log ratio, whole batch | before each step | 1.5 x 0.01 | policy steps only; the critic goes on |
| SB3 | (q - 1) - log q, this minibatch | before each step | 1.5 x `target_kl`, off by default | all remaining epochs, critic too |
| CleanRL | same estimate, **last** minibatch of the epoch | after a whole epoch | 1 x `target_kl`, off by default | all remaining epochs |

OpenAI Baselines has none. A stop is not a repair: the step that crossed is kept (TRPO would undo it). It is a third brake, beside clipping and the step size, and it reads the thing we care about. Pilot (8 tuning seeds, Pendulum, up to 30 passes, SB3's rule at 0.01): -190, lowest run -318, against -186 and -222 without the stop, and slower at the start. So here it bought nothing, because clipping and the step size already held the KL; we show no gain and claim none. Our advice: log the KL first; add the stop if it jumps; use the whole batch or an average, since one minibatch is noisy.

**3.9 PPO and TRPO without a slogan.**

| | TRPO | PPO, clipped |
|---|---|---|
| controls | average KL of the whole update, checked | each sample's incentive; KL only watched |
| if an update goes too far | undone | kept |
| steps per batch | one long step | many short ones |
| needs | products with the Fisher matrix, line search | an ordinary optimiser |
| policy and critic in one network | awkward | simple |
| settings that matter | delta_KL, damping | step size, passes, clip width, minibatch |

*Results, stated with their size.* PPO paper: better on almost all of seven MuJoCo tasks at 1M steps, three seeds. Engstrom and others, at least 80 agents per cell, 95% intervals in their table 2: plain PPO without the extras and plain TRPO are near each other (Walker2d 2,735 and 2,791; Hopper 2,142 and 2,043; Humanoid 674 and 586); with the same extras PPO leads on two (3,292 against 3,050; 2,513 against 2,466) and TRPO on Humanoid (806 against **1,030**). They also ran PPO with the extras and *no* clipping, tuned: 2,867, 2,371, 831, as good as plain PPO. So part of the famous gap was the code around the algorithm. **Before printing: open the PDF page and check each number and interval; the text version of the table was garbled.**
Andrychowicz and others (over 250,000 agents, five tasks) still recommend the PPO loss: best on four of five. Both findings can hold.
*Where PPO is weak:* it throws data away; off-policy methods use fewer steps on many control tasks (rows 16, 17 own that). Hsu and others show three failures of the usual design (rewards that vanish far out, many discrete actions with rare rewards, a start near a poor local best).

**3.10 Things the paper does not say.** Value clipping, normalised advantages, orthogonal start, gradient-norm limit, scaled rewards are in the code and not in the paper. The "37 details" post lists them. What mattered in published ablations: reward scaling, falling step size, start (Engstrom); observation scaling, small last policy layer (Humanoid +66%), several passes, recomputing advantages each pass (Andrychowicz). These disagree in part, because tasks and base settings differ.

## 4. Concept ladder

C = first-pass route, D = deeper and visible.

| # | Section | Needs | Adds | Question that leads on |
|---|---|---|---|---|
| 1 C | One evening, many looks | softmax, advantage | world A, reuse without a brake, the 20,000 evenings | What should make a note stop talking? |
| 2 C | How far has each choice moved? | ratio, surrogate (row 14) | ratio per song, plain surrogate as "pull" | When is far enough? |
| 3 C | Who still pulls? | 2 | six cases, min, formula last, lab A | Then the ratio stays in the range? |
| 4 C | No: four ways out | 3 | 3.3, lab B, shared weights linked | Could we charge for distance instead? |
| 5 D | Charge for distance | KL | penalty, closed form, adapting c_pen | How does either become a training program? |
| 6 C | The whole loop | GAE, Adam, two masks | order of work, three losses, `ppo.py`, first-minibatch check, library map | Is it working? |
| 7 C | Our CartPole, then Pendulum | 6 | first run; clip against none over passes | How would I notice trouble? |
| 8 C | The instruments | 7 | KL estimates, clip fraction, explained variance and its traps, three runs, lab C | Should the program act on them? |
| 9 D | Stop the passes early | 8 | 3.8 | What else is in the code? |
| 10 D | One detail at a time | 7, 8 | five details, value clipping's unit trap, published ablations | Then what is PPO's lead over TRPO made of? |
| 11 C | PPO beside TRPO | row 14, 10 | 3.9 | |
| 12 C | Choosing settings and repairing | all | order of tuning, symptom, first check, repair | continuous control, SAC, distributed RL, RLHF |
| 13 | Practice, further learning, references, readiness, recap | | | |

**Misconceptions met:** clipping keeps the ratio in the range (4); samples outside are ignored (3); the first step is limited (3, 4); the clipped objective bounds the true return (3); clip fraction counts silent samples (8); high explained variance means a good policy (8); explained variance notices a constant error (8); early stopping undoes the bad step (9); the paper's PPO is the code's PPO (10); details that matter somewhere matter everywhere (10); clipping is why PPO beats TRPO (11).

## 5. Drawings and labs

No green. Jazz blue, pop amber, folk violet, always labelled; a silent sample is hollow with the word "silent". Labels at least 12 px at 390 px with a 32 px font; wide drawings stack.

1. The evening: ten songs as a strip with calls, the average line, advantage signs (1).
2. The mix over passes as three stacked bands, with and without the brake; true J under each (1).
3. Histogram of the change over 20,000 evenings: average and bad tail marked (1).
4. **The canonical picture:** six small panels, two signs by three zones, each a slider with an arrow or the word "silent" (3).
5. Two number lines of chance: the good action stops at 1.2, the others give up 20%, the freed amount flows over (4).
6. Good action at 0.9: the edge 1.08 drawn outside the box of possible chances (4).
7. Ratio over steps, plain and Adam, slope zero shaded (4).
8. The loop: a frozen tray (old log-probabilities, advantages, targets) beside the moving network; epochs and minibatches as a grid (6).
9. Every run as a thin line, clip against none, four panels by passes (7).
10. Instrument panel, three runs on common axes (8).
11. Value clipping: squared error against the new value, flat part marked, raw and scaled side by side (10).

| Lab | Question | Controls | Shows | Contrast and null case |
|---|---|---|---|---|
| A, section 3 (main) | Which songs still pull after k looks? | looks 0 to 300; brake: none, clip, penalty; its strength | mix, ratio per style, the ten draws marked pulling or silent, KL, surrogate, true J | at 0 looks all agree; clip width 1 equals no brake up to 10 looks and parts from it by 20 (0.434 against 0.574 folk) |
| B, section 4 | Where does the good action come to rest? | old chance 0.01 to 0.95; clip width | resting ratio, all chances, KL | from 0.5 to 1/(1 + clip) it rests exactly at the edge; above that it never rests; below 0.5 it rests outside |
| C, section 8 | What does each instrument tell me? | run (healthy, step too large, no clipping); update | saved numbers of that run: KL, clip fraction, largest ratio, explained variance, entropy, return | explained variance looks alike in all three |

A and B are computed in the page and compared with Python on every control value; C reads saved results. No predictions asked.

## 6. Programmes and runs

Folder `public/learn-code/ppo/`, one thread fixed before import, README.md, data-provenance.md, saved outputs, per-run results.

| File | Does | Time |
|---|---|---|
| `request_hour.py` | world A: tables 3.1, 3.3, 3.4, KL estimates, explained variance; self-tests | under 1 min |
| `cartpole.py` | tested copy of row 7's file | |
| `pendulum.py` | documented equations; hand-checked step; share one file with row 16 if it is built first | seconds |
| `ppo.py` | **the one readable program**: single run, both tasks, clip or penalty, printed panel; about 200 lines | about 1 min |
| `many_ppo.py` | the same update for many runs side by side, for the comparisons only | |
| `test_ppo.py` | six cases against finite differences; first-minibatch ratios are 1; slope at ratio 1 equals the plain policy gradient; masks at an end and at a cut, wrong versions must fail; frozen quantities unchanged after the epochs; penalty against the closed form; value-clip slope 0; one update of `many_ppo.py` equals `ppo.py`; Gaussian log-probability is of the action **before** it is limited to the legal range | seconds |
| `compare.py` | runs below | below |

**Library route:** SB3 `PPO("MlpPolicy", env)` with an argument map, "not run here"; CleanRL's single file as the next thing to read. Versions pinned in section 9.

**Final runs, first version, kept as a record. Replaced by "Final run plan" at the end of this file.**
Pendulum, gamma 0.9, lambda 0.95, rewards x 0.1 unless stated, two networks with two hidden layers of 64 (tanh), 8 environments x 256 steps, 30 updates = 61,440 steps, minibatch 256, no entropy bonus, c_v 0.5, gradient norm 0.5, Adam falling to 0. Same environment steps in every arm; gradient steps differ with the passes and are printed.
- *Definitions.* Score: evaluation return of the final policy (mean action), 50 episodes on starts shared by all arms, original rewards. A run has **learned** if its score is at least **-300**, which is 86% of the way from the random policy to the hand rule. A run **failed** otherwise. *Healthy* on the page means: learned, and largest KL over all updates below 0.05.
- *Comparison 1, is a brake needed for reuse?* Four arms: clip 0.2 with 10 passes; none with 1; none with 10; penalty with delta_KL 0.01 and 10 passes. Each arm chooses its step size from {3e-4, 1e-3, 3e-3, 1e-2, 3e-2} on 6 tuning seeds (200 to 205) by interquartile mean; if an edge wins, the grid is extended once for that arm. Then 16 fresh seeds (1000 to 1015) per arm. Main number: clip-10 minus none-10 and clip-10 minus none-1, 95% bootstrap interval over runs.
  Clip width 0.2 and delta_KL 0.01 are the paper's best values, not tuned here. My pilots favoured 0.003, so the penalty arm may be handicapped: no claim is made about clip against penalty.
  *What it can show:* whether, at each arm's best step size of this grid, reuse with a brake beats these alternatives on this task and budget. *What it cannot:* that clipping beats the penalty in general.
- *Comparison 2, details.* Base = clip-10 at its chosen step size. One change each: no normalising, value clipping 0.2, torch's default start, constant step size, no gradient-norm limit; and with raw rewards: base, value clipping, no gradient-norm limit. 16 fresh seeds (2000 to 2015) per arm, base included, unpaired. Because the base's step size is tuned for the base, a small loss of a changed arm may be a step size that no longer fits: the page says so. Eight differences are read, so one interval missing 0 by chance would be no surprise; only value clipping with raw rewards is a claim made beforehand, from its mechanism and the pilots.
- *Instruments.* Three saved arms at one extra seed set (3000 to 3015): base; base with step size 3e-2; base with clipping removed. The page shows the run closest to the median score of each arm and the band of all 16.
- *CartPole:* `ppo.py` with step 1e-3 on 10 seeds (4000 to 4009), for the first run only. No comparison.
- *Floors and references:* Pendulum random torque -1,220 and an untrained policy -1,217; a simple hand rule (pump energy while the rod is low, push back towards the top when near) -150 (1,000 starts each, checked). Clipped PPO therefore about matches the hand rule and does not beat it: the page says so. CartPole random policy and row 7's hand rule, ceiling 500.
- *Cost.* Measured: 8 runs side by side of 102,400 steps take 90 to 110 s at 10 passes, 21 s at 1 pass (one thread, shared machine). Expected: tuning about 10 min, comparison 1 about 5, comparison 2 about 11, instruments about 4, CartPole 1: **about 30 min of one-thread time through small.sh, split by seed.** Above the 20 min guide; if the reviewer wants it shorter, drop the instruments' own seeds and save the logs of comparisons 1 and 2.

**Disclosed.** Seeds 100 to 107 were used for all pilots above, and the claims to be tested come from them. The step size, reward factor and network size were chosen there. Runs are cut from 102,400 to 61,440 steps because the pilot curves flatten by then with scaled rewards; with raw rewards they do **not** (-243 at 61,440, -189 at the end), so the raw arms are read as "by this budget".

## 7. Practice (new situations; answers checked by program; for the author only)

1. Five samples, clip 0.1: ratios 1.15, 1.15, 0.85, 0.85, 1.05; advantages 2, -1, 1, -3, -0.5. Which are silent? Clip fraction, share silent, both objectives. *Answer:* first and fourth; 0.8 and 0.4; -0.265 clipped, -0.215 plain.
2. Penalty, two actions, old 0.25 and 0.75, advantages 3 and -1, c_pen 4, delta_KL 0.01. Find the new policy and what c_pen does over the next updates if the same batch came back. *Answer:* 0.5, 0.5, KL 0.131, so 8; then 0.366, KL 0.031, so 16; then 0.303, KL 0.0068, between 0.0067 and 0.015, so it stays.
3. Backwards: a good action has old chance 0.02 and its ratio must rest at 2 or less. Largest clip width? For which width would a good action of old chance 0.95 ever go silent? *Answer:* 1/49 = 0.0204; below 1/19 = 0.0526.
4. A colleague reports rewards in paise instead of rupees (x 100). Advantages are normalised per minibatch. Which of these change their effect: policy loss, value-clip width, limit on the joint gradient norm, entropy weight, explained variance? What if advantages were not normalised? *Answer:* value-clip width and gradient limit change; the others not; without normalising the entropy weight and policy loss change too.
5. Two logs with one planted fault each. (a) The ratio is 1.000 in every minibatch of every epoch while the entropy falls. (b) The first minibatch already has ratios from 0.6 to 1.7. Name a cause and the test. *Answer:* (a) old log-probabilities recomputed after each step; (b) stored log-probability belongs to another action or network mode (action limited before storing, dropout).
6. Change `ppo.py` so that the policy stops at a KL limit while the critic goes on. Tests: policy weights identical after the stop, critic weights not, whole-batch KL printed. Say why this needs two optimisers or separate parameter groups.

*Leak check.* The body's numbers use clip 0.2 and other ratios. 3 is the body's formula turned round and must not appear as a lab reading: lab B's grid leaves out 0.02 and 0.95 and widths under 0.05. Practice 4: section 10 shows value clipping with x 0.1 only and the joint gradient limit as a measured row; the page does not list which parts depend on units, so section 12 must not either. Practice 5: section 6 states the check "ratios are 1 in the first minibatch"; neither cause is named there.

## 8. Terms and symbols for rl-terms.md

| Symbol or term | Meaning |
|---|---|
| ratio_t | new chance / old chance of the action drawn. Papers write r or rho. This design writes a bare q or "ratio" for short; the page writes ratio_t everywhere, because q is the action value |
| eps_clip; `clip` | clip width. Papers write epsilon, which is the exploration chance here |
| c_pen | weight of the KL penalty. Row 14 uses it for the bound's constant: same place in the formula, but here chosen or adapted, not proved. The paper writes beta |
| delta_KL; `target_kl` in quoted code | KL aimed at (penalty, early stop). In row 14 it is enforced |
| *silent* / *pulling* sample | clipped term has slope 0 / not |
| *pass* (epoch) | one trip through the rollout; papers write K |
| `n_steps`, N, `batch_size` | steps per environment, environments, minibatch size |
| clip fraction, explained variance | as in 3.6 |
| hat A_t, base, c_ent, c_v, ended, cut, ran out | as fixed |

Worlds taken: radio request hour. For practice: a shop's rewards in paise.

## 9. Claim ledger (all read 24 December 2026)

| Claim | Source and what was read |
|---|---|
| Clipped and penalty objectives, algorithm, settings, tables 1 to 6 | Schulman and others, arXiv 1707.06347v2, text version |
| Extras, ratio range broken, KL kept, tables 1 to 3 | Engstrom and others, arXiv 2005.12729 (ICLR 2020); the parts that carry these claims |
| Large ablation | Andrychowicz and others, arXiv 2006.05990; the sections on loss, networks, normalising, clipping, optimiser |
| Ratio pushed further when outside; bounded ratio, unbounded KL; role of the min | Wang and others, arXiv 1903.07940v2; the parts that carry these claims |
| A2C equals PPO under listed settings | Huang and others, arXiv 2205.09123; the parts that carry these claims |
| Three failure modes | Hsu and others, arXiv 2009.10897, abstract, introduction, 3.1 only: cite for no more |
| Implementation details, first-minibatch check, no bootstrap at a cut in the original | Huang and others, "The 37 Implementation Details of PPO", ICLR blog track 2022, full page |
| Authors' code | openai/baselines commit ea25b9e8 (31 January 2020, still the head): `ppo2/ppo2.py`, `model.py`, `runner.py`, `defaults.py`, `common/math_util.py`, `vec_normalize.py`, `ppo1/pposgd_simple.py` |
| CleanRL, SB3, Spinning Up behaviour | `ppo.py` at fe8d8a03 (20 April 2026); `ppo.py` at 92863769 (11 December 2026; latest release v2.9.2); `ppo.py` at 038665d6 and the documentation page |
| KL estimates | Schulman, "Approximating KL Divergence", 7 March 2020, first part |
| Published clipping section | RLHF lesson, section 8 and two labs |

**Our update against the authors' code (Baselines, `ppo2`).** Same: GAE, target, normalising per minibatch, joint loss, gradient norm 0.5, Adam constant 1e-5, falling step. Different on purpose: value clipping off, clip width constant, value kept at a cut (theirs drops it: both flags are one `done`), networks always separate, no running scaling of observations and rewards but one fixed factor.

**Disagreements found, to state on the page or avoid.**
1. The post says Baselines logs mean(-log ratio) as `approxkl`. In commit ea25b9e8, the version the post itself names, it is half the mean squared log ratio.
2. Atari passes: 3 in the paper's table, 4 in the code.
3. The value loss: the paper has no factor 1/2, Baselines has it, so c_v means different things.
4. The post says observations are divided by the variance; the code divides by the standard deviation.
5. The comment in `math_util.py` calls explained variance 0 "might as well have predicted zero". It is any constant.
6. Paper's score for "no clipping", -0.39, is pulled down by one task; the paper says so.

**Canonical comparison.** Paper, post and Spinning Up are covered, except: recurrent PPO, several discrete heads, action masks, Atari frame processing (post); one sentence and a link. Added beyond them: the resting ratio, the unreachable edge, the flattering of explained variance, the unit trap measured.
**Order chosen.** Most treatments start from the formula. We start from reuse, and give the formula after the six cases.
**Not read:** Hsu beyond 3.1; Wang's appendix; the critique by Ilyas and others in its earlier version; PPG, MAPPO papers. Not cited.

## 10. Opening bridge and ending links

Bridge: TRPO makes one checked step per batch and needs second-order machinery. Here an ordinary optimiser takes many small steps, and something must tell it when to stop.
Ending: RLHF (published): the same loss on text. GRPO, RLOO, KTO and DAPO lessons (published): what replaces the critic there. DDPG, TD3 and SAC (planned): reuse of old data for much longer. A3C, IMPALA and scalable RL (planned): many collectors, slightly old policies. MARL (planned): MAPPO.

## 11. Open points for the design reviewer

1. c_pen for both the bound's constant (row 14) and PPO's penalty weight: agreed?
2. `eps_clip` as a symbol: is a letter with a name acceptable, or should the page write "clip" in formulas? I prefer the word.
3. 30 minutes of compute against the guide of 20. See the cheaper option in section 6.
4. Comparison 2 will probably show five details that do nothing on Pendulum. I think a plain "no difference here, and here is where others found one" teaches more than hunting for a task where each matters. Agree?
5. No TRPO run of our own: one task would add a slogan, not evidence. The published table carries section 11.
6. Pendulum file shared with row 16: who builds first owns it?

## Final run plan

Written after the tuning runs and before any run on seeds 1000 to 3015 or 4000 to 4009. It replaces "Final runs, fixed now" in section 6. Review points 1, 2, 3, 5, 6 and 14.

**Common to all arms.** Our Pendulum (byte copy of row 7's `pendulum.py`). Gamma 0.9, GAE lambda 0.95, rewards × 0.1 unless the arm says raw, two networks with two hidden layers of 64, 8 copies × 256 steps, 30 updates = 61,440 environment steps, minibatch 256, so **one pass is 8 gradient steps** (1 pass: 240 gradient steps in a run; 10 passes: 2,400). Clipping can act inside the first pass. Adam falling to 0, gradient limit 0.5, advantages normalised, no value clipping, no entropy bonus. One program, `compare.py`; test `test_ppo.py` shows that the side-by-side version gives the numbers of `ppo.py`.
Clip 0.2 and delta_KL 0.01 come from the paper and are not tuned. The physics, rewards and starts of row 7's file are those of my pilot version; only the interface differs (torque −2 to 2 instead of an action −1 to 1, observations in single precision). Random torque scores about −1,240 there, the hand rule about −150.

**Measures.** Score = evaluation return, mean action, 50 episodes on starts shared by all runs, original rewards. Two moments, fixed now: after **update 10 (20,480 steps)** and at the **end (61,440 steps)**. A run *failed* if its final score is below −300. Reported for every arm: interquartile mean over 16 runs with a 95% bootstrap interval, lowest, highest, number failed; for every difference its own interval. An interval containing 0 is "not settled".

**Tuning, done.** Seeds 200 to 205, 6 runs a cell, IQM of the final score; steps {3e-4, 1e-3, 3e-3, 1e-2, 3e-2}, extended while the best cell was an edge.

| Arm | 1e-4 | 3e-4 | 1e-3 | 3e-3 | 1e-2 | 3e-2 | 1e-1 | 3e-1 | chosen |
|---|---|---|---|---|---|---|---|---|---|
| clip 0.2, 10 passes | | −942 | −190 | **−183** | −250 | −286 | | | 3e-3 |
| no brake, 10 passes | −1,144 | **−988** | −1,143 | −1,069 | −1,233 | −1,479 | | | 3e-4 |
| clip 0.2, 1 pass | | −1,239 | −1,180 | −1,061 | −894 | **−297** | −1,554 | −1,576 | 3e-2 |
| no brake, 1 pass | | −1,239 | **−1,218** | −1,535 | −1,238 | −1,504 | | | 1e-3 |
| penalty, 10 passes | | −982 | −211 | −206 | **−172** | −181 | | | 1e-2 |

Two arms were extended because an edge led (no brake with 10 passes, below; clip with 1 pass, above). Every chosen cell now lies inside its grid. What this already says, to be confirmed or not by the fresh seeds: neither arm without a brake learns at any of its step sizes (its best cells are near the random policy, so their choice is mostly noise), and **one pass with clipping does learn if the step is ten times larger**, which the pilots at 1e-3 had hidden. The reviewer's request for that arm was right, and "reuse is needed" would have been a wrong sentence. Lowest and highest run of every cell: `compare.py report`.

**Comparison 1: is a brake needed for reuse?** Seeds 1000 to 1015. Full square brake (none, clip 0.2) × passes (1, 10), and the penalty (delta_KL 0.01) with 10 passes. Each arm at its own step size from the table. Drawing 9 is the four panels of the square. Pilot numbers for 3 and 30 passes stay off the page.
Main differences: clip-10 − none-10, clip-10 − clip-1, clip-10 − none-1, at both moments. Clip against penalty is printed without a claim, since delta_KL was not tuned.
*Can show:* whether, on this task and budget with a tuned step size, reuse with clipping beats these alternatives. *Cannot:* that clipping is needed elsewhere, or beats other brakes. The arms get equal experience, not equal gradient steps.
Sentences fixed beforehand: if clip-10 − none-10 is above 0 at the end, "with ten passes, removing the brake cost …". If clip-1 at its large step size is not settled against clip-10 at the end, the page says so plainly: "one pass with a large step did as well here", and the early measure is reported beside it.

**Comparison 2: one detail at a time.** Seeds 2000 to 2015. Twelve arms: base, no normalising, value clipping 0.2, default start, constant step size, no gradient limit; each with rewards × 0.1 and raw. All with clip 0.2, 10 passes and step 3e-3, **the size tuned for scaled rewards**; the page says that for the raw arms and for each changed arm. Differences to the base of the same reward scale, both moments. Ten differences at two moments: one or two intervals may miss 0 by chance; the only claim made beforehand is that value clipping hurts with raw rewards (limit 0.2 on values of size about 10 to 60).
Sentence for changes whose interval contains 0: "no visible difference at the end, on this task, with this budget and reward scale", followed by what the early measure says. Under the table the wording of review point 4.

**Instruments.** Seeds 3000 to 3015: "step size × 30" (clip 0.2, step 0.09) and "clipping removed" (step 3e-3). The healthy arm is the clip-10 arm of comparison 1; nothing is run again for it. Arms are named by what was changed; "healthy" is only the name of the unchanged arm. Shown: the run with the middle final score, and the range of all 16.
Explained variance is computed twice: against the GAE targets (as programs print it) and against complete discounted returns (gamma 0.9) of 20 fresh episodes of the final policy, last 50 steps left out. *Decision:* if at least 12 of the 16 runs without clipping score below −900 **and** have at least 0.9 on both measures, the page says "a critic can describe a bad policy well"; otherwise it gives the counts and says "explained variance is about the critic, not about the policy".

**CartPole.** `ppo.py` with its settings on seeds 4000 to 4009: first demonstration only, number of runs at or above 475. The printed output on the page is seed 0.

**Cost.** Measured: 16 runs side by side take 91 s with 10 passes; 6 runs with 1 pass 13 s, so about 35 s for 16. 3 + 12 + 2 arms of 10 passes and 2 of 1 pass: 17 × 91 s + 2 × 35 s = **27 min** of one-thread time, plus about 5 min for CartPole: 32 min, below 45. Through small.sh in four chains of under 10 minutes per call.

**Seen before this plan.** All pilots on seeds 100 to 107 and tuning on 200 to 205. In the tuning runs without clipping at 3e-3, 5 of 6 already met the condition on explained variance, so that sentence is a repeat test, not a blind one. The hypotheses come from them. Nothing in this plan is changed after the first final run; if a file is lost or a run breaks, the same seeds are run again and the page's data note says so.

### Six changes after the review of this plan (written before the extra tuning and before any final run)

Where these differ from the text above, these count.

1. **Value clipping and its step size.** Extra tuning on seeds 200 to 205 with raw rewards: base and value clipping at 1e-3, 3e-3 and 1e-2, 36 runs. Comparison 2 stays at 3e-3. If value clipping is worse at all three steps and the final interval at 3e-3 lies below 0: "with raw rewards value clipping hurt here, and in six tuning runs it did so at each of three step sizes". Otherwise: "with raw rewards and this step size value clipping hurt", naming the step where it did not. For every other detail only "at the step size tuned for the unchanged version with scaled rewards". Raw arms are compared only with the raw base; no result about reward scale is read from raw against scaled.
2. **Interval that contains 0.** "Did as well" is withdrawn. If clip-10 − clip-1 contains 0: "One pass also learned here, once its step was ten times larger. The difference to ten passes is not settled." If clip-10 is ahead: "Ten passes ended higher, each arm at its own best step. One pass learned too, so repeated passes were a help here, not a condition." The difference is never called the effect of the passes alone.
3. **Clip with one pass.** Extra tuning at 2e-2 and 5e-2 on seeds 200 to 205; the best cell is taken. This extra search favours the rival of the ten-pass arm and is stated.
4. **Failures.** Beside −300 a second count, *did not learn*: final score below **−700**, about halfway between random torque and the hand rule. The page leads with all 16 dots. The −300 count is used in no sentence about one pass with clipping.
5. **Names of the unclipped arms.** "No clipping, step 3e-4: its best in tuning" and "Clipping removed, step 3e-3: nothing else changed", with the step always in the label, and the sentence: "The first asks whether PPO without clipping can be made to work. The second asks what you would see if clipping were missing by mistake."
6. **Disclosure on the page**, beside the sentence on explained variance: "We had already seen this in 5 of 6 tuning runs; these 16 fresh runs check it." The data note says that the other hypotheses came from pilots.

Also: "none of the step sizes we tried learned, with six runs each", with lowest and highest; no tuning score is quoted as a result.

**Outcome of the extra tuning (seeds 200 to 205, noted before the first final run).** Middle-half mean, lowest, highest.

| Arm | 1e-3 | 3e-3 | 1e-2 |
|---|---|---|---|
| raw rewards, base | −745 (−982, −620) | −198 (−215, −183) | −242 (−341, −198) |
| raw rewards, value clipping | −1,050 (−1,119, −974) | −932 (−1,009, −825) | −583 (−972, −399) |

Value clipping is worse at all three steps, so the first wording applies if the final interval at 3e-3 lies below 0. Clip with one pass: −376 at 2e-2, −409 at 5e-2 (lowest −833); 3e-2 with −297 stays the choice.

## Results of the final runs (24 December 2026)

19 arms of 16 runs and 10 CartPole runs. The plan was not changed after the first of them, and no run was repeated or left out. Full tables: `public/learn-code/ppo/compare.py.stdout.txt`.

- *Square.* End: clip-10 −185 [−201, −177]; clip-1 (step 0.03) −304 [−330, −270]; none-10 −1,010 [−1,054, −977]; none-1 −1,191 [−1,205, −1,168]. clip-10 is ahead of clip-1 by 120 [83, 146] at the end and 877 [795, 943] after update 10. The fixed sentence "a help here, not a condition" applies. The −300 count (9 of 16 for clip-1) is only in the printed output, not in the text.
- *Penalty.* −176 [−196, −168]; no claim against clipping.
- *Details.* Scaled: no change settled at the end; early, value clipping −634, default start +21, no normalising −17 with an interval that ends at 0. Raw: value clipping −703 [−775, −597] at the end, so the first fixed wording applies; constant step −93 [−151, −47], **not predicted**, reported as such; no gradient limit −293 early, not settled at the end.
- *Wording under the table.* The reviewer's sentence says that these changes did not alter the final score. That holds with scaled rewards only, so the page limits it to them and names the two raw exceptions.
- *Instruments.* 7 of 16 runs without clipping met the condition, fewer than 12, so the page uses the weaker sentence with the counts. All 48 runs had at least 0.9 on both measures.
- *CartPole.* 10 of 10 at 500.

## How each review point was resolved

| Point | Where |
|---|---|
| 1, 2, 3, 5, 6, 14 | Final run plan, its six changes, and the results above; page sections 7, 8 and 10 |
| 4 | under the second table of section 10, limited to scaled rewards |
| 7 | section 11: all intervals shown; only Walker2d called a clear PPO lead; tuned extras named |
| 8 | section 6: a sample with +1 counts as −3 in a minibatch with average +4; link to GAE |
| 9 | section 4: "stays inside the band the whole time"; section 8: "of the four kinds of sample outside the band, two still pull" |
| 10 | section 8, below the table of estimates |
| 11, 12, 13 | practice 2, 4 and 6; `stop_policy.py` runs the failing and the working version |
| optional | route 4 says that the step sizes differ; the 95th percentile is in the reference to Andrychowicz. Not done: marks on the slider of lab A; two good actions |

Changes to the drawings of section 5: drawing 6 (the edge that cannot be reached) is shown by lab B at an old chance of 0.9; drawing 10 became lab C with a table; drawing 11 shows one case, and the raw and scaled results stand in the tables. Lab C has no entropy dial.
The tables of 3.1 were computed again by `request_hour.py` with new random evenings; the page uses that output.

## A fixed sentence that was replaced (25 December 2026, closure round 1)

The run plan fixed "none of the step sizes we tried learned, with six runs each" for the versions without clipping. The final runs contradict it: with clipping removed at step 0.003, one of the sizes tried, 6 of 16 runs (seeds 3000 to 3015) ended above −700, the best at −227, middle-half mean −808. Six tuning runs a cell had picked 0.0003, where all 16 fresh runs ended below −900. The sentence was true of the tuning runs only in the weaker form "none reliably" (1 of 36 runs above −700), and the page used it for more. A sentence fixed in advance protects against choosing words to fit a result. It does not excuse keeping words that later runs refute.

The page now gives both comparisons: 825 [790, 870] against the version chosen in tuning, and 623 [315, 874] against the later 16 runs (`compare.py report` prints both; the reviewer's own bootstrap gave [320, 873]). Conclusion: here clipping made ten passes reliable, not possible. The second comparison was not planned; it uses no new run. The difference uses runs with different seeds (1000 to 1015 and 3000 to 3015), as all differences here treat the groups as separate.

Section 10 no longer gives a size for how far a value moves per update with value clipping. The 0.2 is stated for one value on its own; for the network only the direction is given.
