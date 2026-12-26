# Learned Optimizers & Learning to Optimize: research and design (stage 1)

Row M32. Id `learned-optimizers-learning-to-optimize`, section "Learn the Learning Algorithm", level advanced. Short name `learned-opt`. Sources read 24 to 26 December 2026. Nothing but this file has been added to the repository. Pilot programs and outputs: scratchpad folder `learned-opt/` (`quad.py`, `hand.py`, `lo.py`, `p0_time.py`, `p1_learn.py`, `p2_travel.py`, `p3_rivals.py`, `cpu.log`, `b1.log` to `b5.log`).

## 1. The reader's question and its answer

**Question.** You train many similar models. Can the update rule itself be learned from past trainings, and what happens when it is used for longer, or on another problem, than it was trained for?

**Answer in plain words.** Yes. An update rule is a function: slope and memory in, change out. Give that function numbers of its own, run whole trainings with it, and adjust the numbers so that trainings end better. In our workshop a rule with 137 learned numbers ends well below Adam with a learned schedule. But Adam with a learned schedule **and one learned factor per block of the network**, 15 numbers, ends just as well. So the gain came from learning on past trainings which part of the network should move faster, not from a freer rule. What was learned fits the length and the problem it was learned on: rules trained on 25 turns are poor at 400; at 1,000 turns, and on a network with one more layer, a plain cosine Adam tuned on the spot wins clearly. Learning a rule costs thousands of trainings and pays only if it is used very often.

**After reading, the learner can**

1. write an update rule as a function with learned numbers and say what is trained by which loop;
2. unroll two turns by hand, find the slope of the last score in the rule's numbers, and say what dropping an arrow or cutting the unroll changes;
3. explain short-horizon bias, and say when judging early is harmless (equal sharpness);
4. explain why slopes through long unrolls blow up or jump, and what an evolution-strategies estimate asks instead;
5. compute one step of truncated and of persistent evolution strategies and say why only one of them is right on average;
6. test a learned rule against rivals with an equal search, for longer use, on other problems, and with the cost of learning counted;
7. read a claim such as "beats tuned Adam" for its length, its search and its problems.

**Prerequisites (exact titles).** Gradient Descent Variants (SGD, Adam, AdaGrad, RMSProp, LAMB, LARS); Learning Rate Schedules (Cosine, Warmup, OneCycleLR); Meta-Learning Problem Formulation; MAML (Model-Agnostic Meta-Learning). Helpful, not needed: RNNs, LSTMs & GRUs; Backpropagation & Automatic Differentiation; Evolution Strategies (ES, CMA-ES, OpenAI-ES).

**Short route.** Sections 1 to 8. "Deeper" parts can be skipped; nothing on the short route uses them.

## 2. What is taught elsewhere, reminded here, new here

| Idea | Owner | Here |
| --- | --- | --- |
| Momentum, Adam, bias correction, layer ratios | `gradient-descent-variants-sgd-adam-adagrad-rmsprop-lamb-lars` | One-sentence reminders and link |
| Schedules, cosine, warm-up; mean and variance of a noisy quadratic under a given step sequence | `learning-rate-schedules-cosine-warmup-onecyclelr` (its section 4) | Reminder and link. New: **choosing** the steps by a score after few or many turns |
| Task, inner and outer loop | `meta-learning-problem-formulation` | "One training is one task" |
| Slope back through a step, factor 1 − αh, first-order version | `maml-model-agnostic-meta-learning` | Reminder. New: what is learned is the step's rule, not the start |
| Implicit gradients | `implicit-maml-imaml` | Link |
| Learned steps for a few adapting steps | `anil-almost-no-inner-loop-meta-sgd` | Link. New: many turns, a clock, use on other networks |
| Learned geometry | `warped-gradient-descent-task-specific-parameterization` | Link only |
| Truncated backpropagation through time | `rnns-lstms-grus` | Reminder: here the chain is the training itself |
| Evolution strategies in general | `evolution-strategies-es-cma-es-openai-es` | Mirrored-pair estimate only; new: persistent version |
| Tuning from a logbook of past datasets | `automl-as-meta-learning` | Link: that one picks settings, this one learns the rule |

Share, split or link: no published lesson teaches learned update rules, unrolling a training, or short-horizon bias. A separate lesson is right.

## 3. The world: a piano workshop

A workshop looks after many pianos. Two jobs, one world.

- **Small exact job, by hand (sections 2 to 5): turning pins.** Each string is some distance out of tune (its *error*). The tuner hears a slope, sharpness × error plus hearing noise, and turns the pin by a step × what was heard. Some strings are *sharp* (a small error is very audible), some *sluggish*. All expectations are exact, no sampling.
- **Real job (sections 1, 6, 7): drift maps.** For every piano a small network learns how far it drifts, from two inputs, room warmth and dampness (both scaled to −1..1). Every piano is its own training, 65 weights, 100 turns, 8 noisy readings per turn. Many similar trainings: this is what the workshop learns its rule from.

The page says openly that the drift curves are invented (three waves with random direction, speed and height), and what this can show: how rules compare when old and new trainings really are alike, and when we break the likeness on purpose. It cannot show the size of a gain on large networks; section 8 reads the published tests for that. No piano world is in `sm-terms.md`; three published pages mention pianos in passing (music and word vectors), none uses one as a training world.

**Score of the real job.** Mean squared error on 96 noise-free points, compared as log10 per piano (paired), printed as geometric mean and median. Cap 1,000; errors above 10 counted.

## 4. Statements and derivations, with conditions

**S1. A rule is a function.** Change = U(slope, memory, clock; θ), θ the rule's own numbers. Plain descent: one number. Adam with a schedule: ten or so. A small network shared by all weights: 137. Because it is applied to every weight alike, it can be carried to a network of another size.

**S2. Two turns by hand.** One string, sharpness 1, error 1. Rule: turn = −p·(slope now) − q·(slope before), p = .5, q = .1. Errors 1 → .5 → .15, score ½e² = .01125. Slopes: ∂e₁/∂p = −1; ∂e₂/∂p = (1−p)(−1) − e₁ = −1; score slope −.15 in p, −.15 in q. If the arrow "the second slope depends on p" is dropped (as Andrychowicz et al. do), ∂e₂/∂p = −1 − .5 = −1.5 and the slope is −.225: right sign, half too big. All checked by small changes (`hand.py`).

**S3. Cutting the unroll.** Score both turns, windows of one turn, start of the second window held: slope −.575 against the true −.65. What is lost is the effect of an early choice on later windows.

**S4. Best step for the very next score.** String i: sharpness h_i, expected squared error A_i, variance of slope noise n_i, independent noise, mean zero. A′ = (1 − αh)²A + α²n. Score Σ h_i A_i/2. Minimising after one turn: α = Σh²A / Σ(h³A + hn).

**S5. When greedy is right.** One string (or all strings with equal h, n and A): the best A′ = An/(h²A + n) grows with A. So a smaller A now is never worse later, and the greedy steps are the best steps for every horizon. This is Wu et al.'s Theorem 3, for descent without momentum. With unequal strings the argument breaks: lowering the total now is not lowering what matters later. Without noise and with one shared step per turn, two strings are solved exactly in two turns by steps 1/h₁ and 1/h₂; greedy alternates near those values and also gets there. (Wu et al. prove greedy optimal in the noiseless case for step *and momentum* chosen together. The page quotes that, and does not claim it for the step alone.)

**S6. Product of factors.** After J turns e_J = (1−αh)^J e₀ and ∂e_J/∂α = −hJ(1−αh)^(J−1)e₀. With α = 1, h = 2.2: slope 114 at J = 10, 834,206 at J = 50. If |1−αh| < 1 it dies out instead. General form (Metz et al. 2019): −Σ_i Π_{j>i}(I − αH_j) g_i for plain descent.

**S7. Jumps.** Loss (w−4)(w−3)w², start −1.2, plain steps (Metz et al. use momentum; our figure is our own computation). The end score as a function of the step has no jump at 5 turns and one at 20 and 100, near step .0437: from the shallow valley (0) to the deep one (−3.12). At a jump the slope says nothing about the gain on the other side.

**S8. Asking by trying.** Smoothed score E_ε[L(θ + ε)], ε normal with spread s. Mirrored-pair estimate: ε·(L(θ+ε) − L(θ−ε))/(2s²). Unbiased for the slope of the *smoothed* score. No slope passes through the training, so nothing can multiply up; the spread is bounded by the size of the score, but it grows with the count of numbers learned.

**S9. Persistent version.** Cut the training in windows of W turns. Every pair keeps both its trainings running, draws a fresh ε per window, and multiplies each window's score difference by the **sum** of its ε so far. Reason: a later window's score depends on all earlier draws; the slope in the shared θ is the sum of slopes in each window's copy of θ; using only the newest ε keeps one term of that sum. Unbiased for the smoothed score if θ stays fixed during the training; θ usually moves between windows, which adds an error that is small for small outer steps (Vicol et al. 2021).

## 5. The story, section by section

1. **A hundred pianos, a hundred trainings.** The drift maps. Somebody tunes Adam once and uses it for all. Could the past trainings teach the rule itself? The answer in short, with the 15-number rival named at once. *Bridge: to learn a rule we must first see it as a thing with numbers.*
2. **A rule is a function with its own numbers.** Pins; S1; two loops drawn, one training = one task. *Bridge: how do we find out which way to change p?*
3. **Two turns, unrolled by hand.** S2, dropped arrow, lab 1. *Bridge: real trainings have hundreds of turns; can we judge early?*
4. **Judged too early.** S3, S4, the sharp and sluggish strings; short-horizon bias; the control with equal strings, where nothing is lost (S5). Lab 2. *Bridge: so unroll it all. Why does nobody just do that?*
5. **Long unrolls blow up and jump.** S6, S7; then S8 and S9 with the exact table; lab 3. *Bridge: now we can learn a rule for the real job.*
6. **The learned rule and its rivals.** The drift maps, all arms with equal search; the 137-number rule against 15 numbers; which part of the gain is what; what learning cost.
7. **Longer, and elsewhere.** 25, 400 and 1,000 turns; wider, deeper, another bend, louder targets, wavier curves; the rival tuned on the spot. Clock told the new length or running past its end.
8. **From 2016 to VeLO, and who checked.** Andrychowicz et al. 2016; Lv et al. 2017 (the longer-use failure); Wu et al. 2018; Metz et al. 2019; Vicol et al. 2021; VeLO 2022; Rezk et al. 2023; PyLO. One table: trained on, length, rivals' search, who tested.
9. **When to learn a rule.** Decision table, cost and break-even, back to the opening question. Practice, Readiness, reading.

Deeper branches: proof of S5; variance of the two estimators; what the network rule looks at (features).

## 6. Pilot numbers (development seeds; none will be reused)

**6.1 Pins, exact.** Sharpness 1 and .05; start A = 1 and 20 (score 1.0); slope noise variance .2 and .01.

| Best single step when judged after | 1 | 5 | 20 | 50 | 200 turns |
| --- | --- | --- | --- | --- | --- |
| step chosen | .873 | .895 | .897 | .623 | .249 |
| its score after 200 turns | .0797 | .0832 | .0836 | .0469 | **.0182** |

One step per turn, score at the end of J turns (steps capped at 1.9):

| J | best schedule | greedy, one turn ahead | best single step |
| --- | --- | --- | --- |
| 5 | .287 | .406 | .398 |
| 20 | .044 | .263 | .163 |
| 50 | .0093 | .154 | .068 |
| 200 | .0018 | .048 | .018 |

Greedy is worse than one well-chosen fixed step at all four lengths, as in Wu et al.'s 1,000-string case. It shrinks its steps early (.35 at turn 6 of 20, where the best schedule still uses 1.9). Note the two directions: judging a *single* step early picks one too **large**; judging *turn by turn* makes steps too **small**. The page must keep these apart. **Control, equal strings:** best schedule and greedy agree to four decimals at every J (.0385, .0099, .0040, .0010), while the single step is worse. The effect needs unequal strings, as S5 says. The no-noise table of `quad.py` compares a capped with an uncapped schedule and is not to be printed; the final run removes the cap there.

**Learning one step in windows** (score averaged over 200 turns, best step .525, score .0832; found on a grid of steps, so the last window row reads .522):

| Window | 1 | 5 | 10 | 20 | 50 | 100 | 200 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| learning comes to rest at step | .202 | .235 | .279 | .354 | .479 | .511 | .522 |
| score there | .136 | .121 | .107 | .093 | .084 | .083 | .083 |

**Estimates of the slope at step .05** (true smoothed slope −.1549; 20,000 mirrored pairs, spread s = .1 in the log of the step):

| Window | truncated ES: mean, spread | persistent ES: mean, spread |
| --- | --- | --- |
| 200 | −.154, .216 | −.154, .216 |
| 50 | −.061, .055 | −.156, .186 |
| 10 | −.019, .012 | −.155, .159 |
| 1 | −.004, .001 | −.155, .156 |

Truncated estimates are calm and wrong; persistent ones right on average and noisy. The noise of one pair is as large as the slope.

**6.2 Drift maps.** Outer loop: 16 mirrored pairs × 2 pianos per update (64 trainings), Adam outside, spread .1. One outer seed. Validation, 400 pianos, 100 turns, geometric mean error:

| Rule | Learned numbers | Updates | Error |
| --- | --- | --- | --- |
| Adam: step and both memories | 3 | 200 | .0774 |
| momentum + schedule of 8 knots | 10 | 200 | .0741 |
| Adam + schedule | 11 | 200 / 300 | .0524 / .0490 |
| network rule without clock | 113 | 300 | .0520 |
| **Adam + schedule + 4 block factors** | **15** | 300 | **.0335** |
| network rule, only scales Adam's direction | 137 | 300 | .0334 |
| **network rule** (outer step .03 / .01) | **137** | 300 | **.0320 / .0328** |

Block factors found: first layer weights ×3.3, first layer offsets ×3.1, last layer weights ×.42, offset ×.98. This is the arm that keeps the possible reason ("different parts need different steps") and drops the network; the gain stays. On 200 fresh pianos: 15 numbers minus network −.002 ± .035 in log10, a draw; Adam + schedule minus network +.182 ± .040 (network 34% lower).

**6.3 Longer and elsewhere** (100 fresh pianos; 60 for 1,000 turns and wider; "tuned here" = cosine Adam, 7 steps × 2 memories tried on 30 other pianos of the *new* job). Geometric mean error:

| Use | network rule | 15 numbers | Adam + schedule | cosine Adam tuned here | same, with past block factors |
| --- | --- | --- | --- | --- | --- |
| home, 100 turns | .0306 | .0305 | .0465 | .0412 | .0299 |
| 25 turns | .195 | .158 | .242 | .246 | .184 |
| 400 turns | .0094 | .0106 | .0191 | .0089 | .0077 |
| 1,000 turns | .0103 | .0095 | .0111 | **.0040** | **.0024** |
| 48 hidden units instead of 16 | .0252 | .0268 | .0353 | .0466 | .0206 |
| two hidden layers | .110 | .145 | .068 | **.041** | .054 |
| ReLU instead of tanh | **.061** | .090 | .080 | .082 | .088 |
| targets 5 times larger | .85 | 1.31 | 1.39 | **.60** | 1.26 |
| wavier curves | .290 | .290 | .364 | .272 | .241 |

Reading. At 1,000 turns the tuned cosine is 2.6 times better than the network rule (−.408 ± .103). With another layer it is 2.7 times better (−.425 ± .076). With ReLU the network rule is ahead of every rival, also of the 15 numbers (+.169 ± .072), and it leads the tuned cosine without block factors on the wider net (+.266 ± .080). So it is not true that learned rules only lose when carried away. The old block factors help on the wider net and for longer use, and hurt with louder targets.

**Trained on 25 turns, used longer** (same count of turns spent in learning: 1,200 updates): network rule at 25 turns .105 (trained on 100: .195), at 400 turns .050 (trained on 100: .0094), at 1,000 turns .070. The 15 numbers trained on 25: .103, .028, .031. At home length 100 both are within noise of the rules trained on 100 (+.033 ± .045). The clock is told the new length in all of these.

**Clock running past its end** (earlier evaluation, other pianos): at 400 turns .0123 against .0085 when told the new length; at 1,000 no clear difference.

**No run diverged for longer use.** Lv et al.'s sharp rise of the loss after about 400 steps did not happen here: our rule sits on Adam's bounded direction, theirs did not. This is a possible reason, not tested.

**6.4 Cost.** One learning run: 300 × 64 = 19,200 trainings, 1.92 million gradient calls. Tuning the cosine for a family: 14 × 30 = 420 trainings. Against somebody who tries 14 settings anew for *every* piano, a learned rule is paid back after about 19,200/13 ≈ 1,480 pianos; against one tuning for the whole family, only a better end result can pay it, and against the 15 numbers (same learning cost, same result) the network rule never does. Time per outer update, measured at 200 turns: .42 s against .13 s for Adam with a schedule.

**6.5 Computing used.** 8.95 processor minutes of 25; peak 73 MB. Every program is in `cpu.log`, except `hand.py` (about a second, run outside the queue, no numeric library).

**Limits of the pilot.** One outer seed per rule; the network was fixed after one try, the outer step chosen from two. Some arms had 200 updates, others 300. The final run repairs both.

## 7. Experiment plan, fixed before the run

New outer seeds 21, 22, 23; exam pianos from seeds 601 to 609, tuning pianos from 701 to 709. Programs, sizes and features as in the pilot. All learned arms: 300 updates of 64 trainings, outer spread .1, outer step .03 (pilot: .03 and .01 gave .0320 and .0328 for the network).

| Run | Size | Processor minutes |
| --- | --- | --- |
| E1 exact pins, tables of 6.1, no cap in the noiseless case, second sampling seed | – | .9 |
| E2 network rule, 100 turns | 3 seeds | 2.9 |
| E3 Adam + schedule + blocks | 3 seeds | 1.2 |
| E4 Adam + schedule | 3 seeds | 1.1 |
| E5 one learned step; step and momentum; Adam's three numbers | 1 seed each | .9 |
| E6 network rule on 25 turns | 1 seed | 1.0 |
| E7 all uses of 6.3, all seeds, tuned rivals (cosine Adam, 7 steps × 2 memories; cosine momentum, the same count) | 100 pianos | 2.8 |
| **Sum** | | **10.8; with the pilots 19.8** |

The stop is at 20. Cut written beforehand: if E1 to E4 pass 7 minutes, E7 drops "wavier" and "targets 5 times larger". If the best setting of a tuned rival is at the edge of its list, the list grows for all rivals before the exam is opened (in the pilot, step .64 was chosen at the edge four times out of nine without block factors, and memory .75 almost always; the final list is steps .02 to 1.28 and memories .5 and .8, with .9 kept for 400 and 1,000 turns).

**Success, as numbers** (log10 difference per piano, averaged over the 3 outer seeds; interval over pianos, and every seed printed).

| Claim | Success | What could come out otherwise |
| --- | --- | --- |
| Network rule beats Adam + schedule at home | upper end below 0, at least 15% lower error, in all 3 seeds | then the page has no gain to explain |
| 15 numbers draw with 137 | whole interval within ±.08 (20%) | network better: then the freer rule earns something; say so |
| Rule trained on 25 turns is worse at 400 | lower end above +.15 | bias small on the real job; then only the pins show it |
| Tuned cosine wins at 1,000 turns | upper end below 0 | the rule keeps its lead |
| One more layer | direction and interval, no prediction of size | |
| ReLU, wider | direction and interval; an advantage of the network rule is reported as such | |

The draw counts only because the measure passes a control: the same exam separates Adam + schedule from the network rule by .18, twice the margin.

## 8. Drawings

1. Two loops: inner chain of a training, outer arrow back into the rule's numbers (section 2).
2. The two-turn unroll with values on every arrow; the dropped arrow dashed (section 3).
3. Pins: score over turns for greedy, best single step, best schedule; beside it the steps (section 4).
4. End score as a function of the step after 5, 20 and 100 turns: smooth, then a jump (section 5).
5. Two lanes of a mirrored pair cut in windows: truncated restarts the lanes, persistent keeps them and adds up the draws (section 5).
6. Error by rule, one dot per outer seed, count of learned numbers written beside the name (section 6).
7. Ratio of each rule to the cosine tuned on the spot, over 25 to 1,000 turns (section 7).
No green; hue follows the rule through drawings 3, 6 and 7. Few short labels, text in captions.

## 9. Labs (open with a result, no guessing step)

- **Lab 1, two turns:** p, q, sharpness; shows errors, score, true slope and slope with the dropped arrow.
- **Lab 2, judged after J turns:** J, noise and sluggishness; shows the best single step for that J and its fate at 200 turns, and greedy against best schedule. Setting both strings equal closes the gap.
- **Lab 3, one mirrored pair in windows:** window length, new draw, average of 1/100/10,000 pairs; truncated and persistent beside the exact slope.
Lab ranges and start values must not contain the practice numbers of section 10; to be searched before hand-in.

## 10. Practice (answers here, not in the body)

1. Rule p = .5, q = .1, sharpness .5, start error 2: slopes 1 and .75; errors 2 → 1.5 → 1.025; score .2627.
2. Greedy step for sharpness 2 and .1, A = 1 and 10, noise .4 and 0: 4.1/8.81 = .465. Which string decides it? The sharp one.
3. One mirrored pair, spread .1, two windows, draws +.1 and −.05, score differences (plus minus minus) .04 and .10: truncated (.004 − .005)/.02 = −.05; persistent (.004 + .005)/.02 = .45. Explain the sign.
4. A rule costs 12,000 trainings and replaces 14 trials per model by one: 12,000/13, about 924 models. What if one tuning served all of them?
5. Diagnosis: a report says "our learned rule beats Adam by 30%"; Adam had its default step, both ran for the training length of the rule. Name three missing tests (search, length, the arm with block factors or another simple reason).

## 11. Symbols

Kept from `sm-terms.md`: θ what the outer loop learns, here the rule's numbers; φ the weights of one training; α inner step; η outer step; J number of inner turns; σ noise within a task.

| New here | Meaning | In the papers |
| --- | --- | --- |
| h, e, A, n | sharpness, error, expected squared error, variance of the slope noise | Wu: h, θ − θ*, A, h²σ² |
| p, q | the two numbers of the hand rule | – |
| s | spread of the tried changes in the rule's numbers | Metz, Vicol: σ |
| W | turns per window | Vicol, Rezk: K (here K is shots) |
| ε, ξ | one draw; sum of draws so far. Clash: ε is a share in M14; said once on the page | Vicol: ε, ξ |

Conversion said on the page: Andrychowicz et al. call the network's weights θ and the rule's numbers φ, the reverse of this module. Words: *turn* = one inner step, *rule* = update rule, *judged after J turns* = horizon.

## 12. Links

Out: the prerequisites; `anil-almost-no-inner-loop-meta-sgd`, `implicit-maml-imaml`, `automl-as-meta-learning`, `rnns-lstms-grus`, `evolution-strategies-es-cma-es-openai-es`. In: `automl-as-meta-learning` already names this lesson. No links to sections inside lessons of these two modules.

## 13. Claim ledger

[T] text of the paper read (extracted from the PDF). [H] web version read through a reading tool that returns extracts; the exact sentence is to be opened again before it is printed.

| Claim | Source and place | Conditions | Read |
| --- | --- | --- | --- |
| Rule as a recurrent network, applied weight by weight, two layers of 20 units; dependence of slopes on the rule dropped | Andrychowicz et al. 2016, arXiv 1606.04474, sec. 2, 2.1, fig. 2 | trained by truncated unrolls of 20 on 100-step tasks | T |
| Beats SGD, RMSprop, Adam, NAG on 10-dim quadratics and a small MNIST network; also at 200 steps, 40 units, 2 layers; not with ReLU | same, sec. 3.1, 3.2, fig. 4 to 6 | rivals: only the learning rate tuned | T |
| Short-horizon bias; noisy quadratic; greedy optimal in the one-string and spherical case | Wu et al. 2018, arXiv 1803.02021, sec. 2, theorems 1 to 3 | SGD without momentum for theorem 3 | T |
| 1,000 strings, 250 steps: optimised 4.25, fixed 42.19, greedy 63.86 | same, sec. 2.3, fig. 3 | upper limit on the step | T |
| Training loss with 100-step horizon more than three orders of magnitude above 20k-step horizon | same, sec. 3.2 | MNIST network, two numbers of a decay schedule, momentum .9 | T |
| Slope through an unroll grows exponentially; outer loss with jumps; truncation lowers the learned step of Adam | Metz et al. 2019, arXiv 1810.10180, sec. 2, 3, fig. 2, 3 | | T |
| Two estimators merged by variance; faster in wall-clock than tuned rivals on the majority of tasks | same, eq. 1, fig. 4, 5 | small convolutional network, 32×32 ImageNet subsets, trained for training loss | T |
| Persistent evolution strategies unbiased; variance over number of windows | Vicol et al. 2021, arXiv 2112.13835, algorithm 2, statement 4.1, fig. 3 | θ held fixed during the training | T |
| Loss of a learned rule stops falling after about 400 steps, then rises | Lv et al. 2017, arXiv 1703.03633 | their re-run of the 2016 rule, trained on 100 steps | H |
| Learned rules rediscover momentum, clipping, schedules, step adaptation | Maheswaranathan et al. 2021, arXiv 2011.02159 | four small tasks | H |
| Black-box rules unstable past their horizon; adding a plain descent term and decay makes them stable to nearly 100 times the horizon | Harrison et al. 2022, arXiv 2209.11208, sec. 4, 5.3 | small tasks | H |
| VeLO: about four thousand TPU-months; full-length evolution strategies; tasks up to 20K steps; needs the total step count | Metz et al. 2022, arXiv 2211.09760, sec. 3 | | H |
| VeLO beats step-tuned Adam on all 83 tasks of its own set, over 4 times faster on about half; worse beyond about 200K steps, above about 500M weights, in reinforcement learning | same, sec. 4 | rivals: 15 step trials, or 1,000 NAdamW settings; the authors' own test | H |
| Outside test: needs the right step count as a hint, no consistent winner, not faster on training loss (time score Adam 1.00, NAdamW .36, VeLO .19); on validation VeLO best on time (.71) | Rezk et al. 2023, arXiv 2310.18191, tables 1 to 3 | four MLCommons workloads, rivals with **default** settings and a schedule | T |
| PyLO: ViT-B/16, 150k steps: VeLO 78.39% (text: 78.45%), Adam + cosine 77.22%; GPT-2 355M, 19,073 steps: loss 2.89 against 2.91; µLO diverges after about 65k steps without a schedule | arXiv 2506.10315, table 4, sec. 8 | "tuned" Adam, count of trials not given; two of the authors also wrote µLO, none is an author of VeLO; one run per row as far as shown | H |
| Step time, ViT-B/16, batch 32: Adam 4.9 ms, VeLO 114 ms in the fast version | same, table 2 | small batch; overhead 13% in a distributed 125M run | H |
| Celo: 24 GPU hours of learning, four small image tasks | arXiv 2501.12670 | authors' own test | H |

The two outside tests do not agree in tone. The page prints both with their conditions: Rezk et al. find no consistent winner on four workloads against default rivals; PyLO finds VeLO slightly ahead of a tuned Adam on two.

## 14. Open questions

1. The final plan ends at 19.8 minutes, at the 80% mark of the 25. Is the full 25 allowed if a run must be repeated?
2. The main result is a draw between 137 and 15 numbers. The design makes that the point of the page. Agreed?
3. Before stage 2 prints them, the [H] rows need their sentences opened at the source, above all the VeLO and PyLO numbers.

## 15. Summary

**Story in ten lines.** (1) A piano workshop trains one small drift map per piano, hundreds of times. (2) Its update rule can be seen as a function with numbers of its own. (3) On a pin with one string we unroll two turns by hand and find which way to change those numbers. (4) Judging after a few turns is cheap, and teaches the wrong step when strings differ and hearing is noisy; with equal strings it does no harm. (5) Unrolling everything makes slopes blow up or jump. (6) Trying mirrored changes avoids that; adding up the draws lets us cut the training in windows and stay right on average. (7) On the drift maps a rule of 137 numbers clearly beats Adam with a learned schedule. (8) Fifteen numbers, Adam plus schedule plus one factor per block, do as well: that was the reason for the gain. (9) Used for 1,000 turns or with one more layer, a cosine tuned on the spot wins; with ReLU the learned rule stays ahead. (10) From 2016 to VeLO the same three questions decide: what length, what rivals, who tested, and the cost of learning is part of the answer.

**World.** Piano workshop: pins (exact), drift maps (65-weight networks).

DESIGN READY

## Design review (by the SSL reviewer, 26 December 2026)

**Verdict: APPROVED WITH CHANGES.** World, pins, hand unroll and story are good. The central comparison has to be planned again: two arms were held back by their start, and plain tuning with one more dial does as well as the network rule or better. The page keeps its point, and the point gets sharper.

### What I recomputed (`smreview/m32/`, about 9 processor minutes)

**Pins: all numbers right** (own optimiser and sampling). 200 turns: schedule .00182, fixed .0182 at step .249, greedy .0480. Slope over windows of 10: truth -.1549, truncated -.0189, persistent -.1552. Jump near .0437, products 114 and 834,206, hand case and practice 1 to 3 right. Three statements need a change:
- **"Noise and unequal sharpness" are not both needed when only the step is chosen.** Without noise two strings are solved exactly in two turns (best score 4e-19), greedy has .20 left after 2 turns, .0185 after 5 and 1e-7 after 20. Greedy does not "alternate near those values and also get there": it needs many turns. With three strings: .19 against 6e-17 after 5. Wu's noiseless result is for step *and* momentum.
- **The control is wider than you say.** With equal sharpness, greedy is best also when starts and noise differ (.2 and 1.8; .05 and .35: equal to all digits at 2 to 200 turns). Only the sum counts.
- **Persistent version.** Vicol's statement 4.1 proves "unbiased" for a *quadratic* score and rules that stand still. In general the estimate is right for a score smoothed by a fresh draw in every window, not by one draw held for the whole training. Here both smoothings differ little (-.155 against -.155). Write the condition.

**Drift maps** (exam 6110, 200 new pianos, 100 turns, geometric mean error; learned with your program):

| Rule | Your start (step .02, no schedule) | Start at a cosine with step .4, memory .75 (.0382 untrained) |
|---|---|---|
| Adam + schedule, 11 numbers, outer seeds 1 / 2 | .0441 / - (900 updates: .0407) | **.0316 / .0328** |
| 15 numbers | .0232 / .0266 | .0216 / .0238 |
| network rule, 137 | .0241 / .0252 | .0230 / .0271 |

So about half of the gap between the network and Adam + schedule came from where the outer search began. With the good start for all, network minus schedule is -.137 and -.083, network minus 15 numbers +.027 +- .034 and +.057 +- .034.

**Plain tuning, no outer loop** (cosine Adam; dials: step, memory, *ratio of first to last layer*; 30 tuning pianos; your seed-0 rules on the same exam pianos):

| Use | network | 15 numbers | cosine, 2 dials | cosine, 3 dials | 3 dials minus network |
|---|---|---|---|---|---|
| home, small list: 24 settings, 720 trainings | .0278 | .0300 | .0371 | .0283 | +.008 +- .042 |
| home, long list: 160 settings, 4,800 trainings | | | | **.0234** | -.075 +- .041 |
| 25 turns | .136 | .119 | .175 | **.096** | -.153 +- .043 |
| 400 turns | .0091 | .0093 | .0079 | **.0046** | -.292 +- .097 |
| 48 hidden units | .0241 | .0250 | .0436 | **.0173** | -.144 +- .074 |
| ReLU | .0522 | .0685 | .0587 | .0587 (ratio 1) | +.051 +- .077 |
| targets 5 times larger | .575 | .895 | .446 | .446 (ratio 1) | -.111 +- .059 |
| two hidden layers | .096 | .094 | .034 | .034 (ratio 1) | -.446 +- .128 |

The best ratio at home was 8 or 16, close to the 7.8 of your 15 numbers. For all uses but home and the small list the tuned rivals had the long list of the *new* job.

### The ten points

1. Right; the three conditions above.
2. Shown for one string with step 1 and sharpness 2.2 (blow up) and for one curve with two valleys (jump). Say "can", and name what is needed: a product of factors above 1, or a boundary between valleys. For your drift maps it was not measured; Metz measured it for a small network.
3. The draw holds with the same start. But "block speeds are the reason" needs both directions: (a) plain rule plus that part gains: shown, also by one tuned dial; (b) the network does the same thing: not shown. Print the network rule's mean step per block against Adam's direction. Equal averages do not prove equal behaviour, and on ReLU the two differ.
4. The repair was not enough: the start mattered more than the edge. Changes 2 and 3.
5. Directions that survive: 25-turn rules fail at 400; the tuned cosine wins with one more layer and at 1,000 turns. ReLU: the lead over the tuned cosine is not settled with a wider list. "No run diverged" is printed as a fact about our rule. The reason goes.
6. 1,480 is right, but the rival is a weak one. Change 5.
7. Open before stage 2: **VeLO, PyLO, Lv, Harrison**. Maheswaranathan and Celo: open them or leave them out. I read VeLO's web text: section 4.4.2 says training was on 20K steps or fewer **and later finetuned with up to 200K**; add this. The PyLO file was too large for my reader: its numbers are unchecked. Rezk: your row is right (default settings, four workloads).
8. Change 6. Borders are in sm-terms.md, META round 22.
9. Nine sections are fine. Changes 7 and 8.
10. Yes to the full 25, plan below.

### Changes

1. S5, outcome 3 and section 4: say what the control shows (equal sharpness is enough) and that noise is not necessary when only the step is chosen. Print the noiseless case without a cap, with greedy's numbers. S9 with the condition.
2. **One start for all learned arms:** a cosine with the step and memory of the tuned 2-dial Adam; its trainings are on the bill. The old start is told in one row ("tried first"). All arms 300 updates.
3. **New rival: 3 dials, plain tuning**, same tuning pianos. Two lists fixed now: small (4 steps x 2 memories x ratios 1, 4, 16) and long (8 steps .02 to 2.56, memories .2, .5, .75, .9, ratios 1 to 16). If the best lies at an edge of the long list, widen it for all tuned rivals before the exam. For another network the ratio goes to the first and last layer as in your grouping; say it.
4. The centre becomes: *a free rule beats Adam with a schedule; almost everything it gained can be said in one sentence, "the first layer faster than the last"; and once you know that sentence, trying a few settings finds it too.* Tell honestly that the dial was found by reading the learned block factors. If the finals show otherwise, the page says that.
5. The bill has four lines: network 19,200 trainings; 15 numbers 19,200; 3 dials 720 (or 4,800); 2 dials 240. The break-even of 1,480 is only for somebody who tries 14 settings for every piano. Against one tuning for the family there is **no** break-even unless the end is better.
6. The 15 numbers and the 3 dials stand in the opening, sections 6, 7 and 9, the answer, the closing table and the Readiness line, with every use where they win or draw.
7. Section 5 is the heaviest: keep blow-up, jump and "ask by trying" on the short route, the windows with adding up the draws as a Deeper part, unless section 6 uses it. It does not: your drift maps use whole trainings. Say so.
8. Section 8: at most five rows (2016; Lv; Wu or Metz; VeLO; the two outside tests in one row each if opened). The rest goes to the ledger.
9. Outer seeds: five for the network, 15 numbers and schedule. Two intervals: over pianos (seed means) and over the five seeds. "Draw" needs both inside +- .08; if only one is inside: "not settled". The network's success line ("at least 15% lower than schedule in all seeds") stays, now with the fair start.
10. Uses in section 7: 25, 400, 1,000 turns, wider, one more layer, ReLU, louder. "Wavier" and the momentum rivals go. All learned arms with all seeds; tuned rivals with 2 and 3 dials.
11. Computing: E1 .9; network 5 seeds 4.7; 15 numbers 1.8; schedule 1.7; network on 25 turns 1.0; section 7 with both tuned rivals 3.5. Sum 13.6, with the pilots about 22.6 of 25. E5 is dropped (the pilot row "Adam: 3 numbers" may be printed as a pilot). At 20 minutes: stop and look; cut written now: "louder" first, then 1,000 turns to 60 pianos and one seed.
12. Section 2 of the text writes the score as e^2/2, practice 1 uses sharpness times e^2/2 (.2627). Use the second everywhere; with sharpness 1 nothing changes.
13. One sentence with link to the published lesson on layer ratios (LARS) and to initialisation and scaling: speeds by layer are an old idea, not a discovery of this rule.

### Author's open questions
1: yes, the full 25, with the stop above. 2: yes, in the form of change 4. 3: yes, the four sources of point 7.

**Not checked:** your 1,000-turn row with the long list, the persistent version on the drift maps, PyLO, Harrison, Lv and Celo at the source. The finished page needs its own review.

## Stage 2: checks of the review and the frozen plan (26 December 2026, written before any final run)

This section replaces sections 1, 5, 7 and S5, S9 above wherever they differ.

**Checked with my own code** (`public/learn-code/learned-opt/pins.py`, a new program; .5 processor minutes). Confirmed: without noise the steps 1 and 20 leave exactly 0, greedy leaves .20, .018 and 1.2e-07 after 2, 5 and 20 turns. With equal sharpness greedy equals the best sequence to six decimals, also with other starts and noise. Reason: with one h only the sum of the A and the sum of the n enter. The persistent estimate gives -.1546 to -.1559 at every window length with two sampling seeds, truth -.1549. The reviewer's drift-map pilots are not repeated; the finals below test them on new seeds.

**Sources opened again.** VeLO, section 4.4.2: first trained on problems of 20K turns or fewer, then finetuned with up to 200K; 4.4.1 the 650M model fell behind; 4.4.3 cannot go on past the count it was told; 4.4.4 far below default Adam in reinforcement learning; 4.1.1 rivals with 15 step sizes, or 1,000 settings of NAdamW; 4.1.2 ahead of every step-tuned rival on all 83 problems, ahead of the 1,000 settings on over 85%. PyLO, table 4: language model loss 2.89 (VeLO) and 2.91 (Adam with cosine); image accuracy 78.39 and 77.22, the running text says 78.45; Adam is called tuned, the number of tries is not given. The page rounds to 78.4. Lv et al., section 5.1 and figure 2: trained on 100 steps, the loss stops falling after about 400 and then rises. Harrison et al., section 5.3, figures 3 and 4: plain network rules run away beyond the length they were trained on; with a built-in descent term stable for almost 100 times as long.

**One start.** All learned arms begin at the same rule, number for number the same changes: a cosine Adam with the step and memory of the tuned two-dial rival (second memory .99). Checked: the three give the same exam error to all digits before learning. The page tells in one sentence that a first try began at a poor start and that half of the network's lead over the schedule came from that.

**Seeds.** Outer 21 to 25. Exam pianos 601 to 608 and tuning pianos 701 to 708, one of each per use (`USES` in `tuning.py`), 709 for reading the speeds of the network rule.

| Run | Size |
| --- | --- |
| Tuning, each of the eight uses | 30 pianos; steps .02 to 2.56 (8), memories .2, .5, .75, .9, ratios 1, 2, 4, 8, 16. The program adds the next value wherever the best of the 2-dial or of the 3-dial rival lies at an edge, until it does not. No exam is opened before |
| Learning | network, 15 numbers, schedule: 300 updates of 64 trainings, 100 turns, seeds 21 to 25 |
| Learning on 25 turns | network and 15 numbers, 1,200 updates (the same count of turns), seed 21 |
| Exams | home 200 pianos, other uses 100: 25, 400, 1,000 turns, 48 hidden units, two hidden layers, ReLU, 5 times louder |
| What the network does | its speed per block and turn: best single factor on Adam's direction. The same for the 15 numbers. Control: the rule before learning (all blocks equal). Then the network reduced to these average speeds, as a rule of its own, on the home exam |

**Cuts, in this order, if the sum passes 20 minutes before the exams:** louder; then 1,000 turns with 60 pianos and one seed; then the network on 25 turns stays and the 15 numbers on 25 turns go.

**Success, as numbers** (log10; intervals over pianos of the seed means, and over the five seeds).

| Claim | Success | Otherwise |
| --- | --- | --- |
| The network rule beats Adam with a learned schedule at home | both intervals below 0 and at least 15% lower error in every seed | the page has no gain to explain and says so |
| 15 numbers and network draw | both intervals inside +-.08; one inside: not settled | the better one is named |
| 3 dials, long list, against the network | direction and interval; draw as above | |
| The network's speed is higher in the first layer | first over last block speed above 1.5 in all five seeds, control 1 | the sentence of section 6 falls |
| The average speeds are what it gained | the reduced rule within +-.08 of the network | then the rest of the network earns something, and the page says how much |
| Rules learned on 25 turns are worse at 400 | lower end above +.15 | |
| Tuned cosine ahead with two hidden layers and at 1,000 turns | upper end below 0 | |
| ReLU, 48 units, louder | direction and interval, no prediction | |

**The bill:** network 19,200 trainings, 15 numbers 19,200, both plus the common start; 3 dials: 30 for each setting tried (small list 720); 2 dials, small list 240.


## Result of the final run (26 December 2026)

All numbers: `public/learn-code/learned-opt/summarise.stdout.txt`, `results.json`, `pins.stdout.txt`, `parts.stdout.txt`.

| Claim, fixed beforehand | Outcome |
| --- | --- |
| Network rule beats the learned schedule at home, both intervals below 0, at least 15% in every seed | **partly**: -.095 ± .029 (pianos), ± .044 (seeds), 20% on average; one seed only 11% |
| 15 numbers and network draw | **no**: the 15 numbers are better, network +.057 ± .024, ± .047 |
| 3 dials, long list, against the network | 3 dials ahead over pianos (+.040 ± .027), not settled over seeds (± .047); short list not settled (+.020) |
| Network's first layer faster, above 1.5 in all five seeds | yes: 1.54 to 1.97; control 1.0; the 15 numbers 2.5 to 5.3 |
| Average speeds are what the network gained | **no**: reduced rule .0374 against .0284; two dials .0382 |
| Rules learned on 25 turns worse at 400 | yes: 4.0 times (network), 2.3 times (15 numbers) |
| Tuned cosine ahead with two hidden layers and at 1,000 turns | two hidden layers yes (2.2 times); 1,000 turns **not settled** (+.046 ± .048, ± .073) |
| ReLU | network ahead of 3 dials tuned there, -.074 ± .049, ± .049 |
| 48 units, louder | network behind 3 dials and 15 numbers; louder: worst of all, 16% above an error of 10 |

**Not predicted:** among the carried rules the network is best at 400 and 1,000 turns, with two hidden layers and with ReLU. The best ratio follows the job: 8 at home, .5 with ReLU and louder.

**Centre of the page, therefore.** The approved centre ("almost everything the free rule gained fits in one sentence") does not stand. What stands: that sentence, given as a dial, does as well as or better than the free rule at home; it is not what the free rule's gain rests on; the free rule earns its keep only on some jobs away from home.

**Looked at afterwards:** `parts.py`, parts of the finished rule switched off. No push .0666, one scale per block .0313, neither .0601, whole .0284. Marked as "afterwards" on the page, with the warning that the parts were learned together.

**Computing:** 8.95 pilots, .53 pins, .08 checks and home tuning, 8.28 learning, 1.40 learning on 25 turns, 1.53 tuning, 1.0 exams and speeds, .6 parts, about .5 tests and claim checks: 22.9 of 25 processor minutes. At 20.8, before the exams, the sum was above the line where my own list of cuts said "louder first". The rest fitted into the approved 25, so nothing was cut.

## Closure round 1: plan of the new runs (26 December 2026, written before any of them)

**Second memory as a dial, all eight jobs, by one rule** (`second_memory.py`). Same 30 tuning pianos (seeds 701 to 708). Start: the best setting with the second memory at .99, once with ratio 1 and once with the ratio free. Around it all neighbours in step (factor 2), first memory and ratio, each with second memories .7, .8, .9, .95, .99, .997. Then the program goes on until the best setting has scored neighbours on both sides in every dial (lists go down to 0 and up to .999). All earlier scores stay in the pool. Rivals after this: plain Adam with 3 dials (step, two memories) and with 4 (plus ratio). The short lists stay as they are: 8 settings, and 24 settings with ratio, second memory .99.

**The same freedom for the learned rules, at home:** second memory of each finished rule from the same list, chosen on the same 30 pianos, one value for all five learning runs. **The ratio as a dial on the finished network:** 1, 1.5, 2, 3, 4, 6, 8, same pianos.

**One new exam, all arms, new pianos** (`exam_again.py`): seeds 801 to 808, 300 pianos at home, 200 elsewhere. All numbers of sections 6 to 9 come from it; the first exam stays in `runs` and is compared in the provenance file. Extra arms at home: network with equal mean block speeds (geometric mean kept), network with the extra ratio, network reduced to its average speeds, parts switched off.

**Reading fixed beforehand.** "Ahead" needs both intervals on one side of 0. "Level" needs both inside ±.08. Everything else is "not settled". No arm is added after the exam.

**Limit:** 12 processor minutes. Estimate: tuning 4, learned rules .5, exam 3.

## Closure round 1: result (26 December 2026)

Plan followed without cuts; no arm added after the exam. Numbers: `summarise.stdout.txt`, `runs/tune4_*.json`, `runs/again_*.npz`. They replace "Result of the final run" and its "Centre" wherever they differ.

**New account of the centre.** The sentence "first layer faster than last" is **needed but not sufficient**. The network's own push is needed too. The network had learned too little of the sentence. Finished network rule at home, 300 new pianos, log10 against the whole rule (.0311), pianos / runs:

| Changed | Error | Change |
| --- | --- | --- |
| all blocks equally fast | .0410 (schedule .0388) | +.120 ± .015 / ± .028 |
| one extra ratio dial, 2, chosen on the tuning pianos | .0255 (4 dials .0257, 15 numbers .0268) | -.085 ± .016 / ± .023 |
| only its average speeds | .0405 | +.114 ± .019 / ± .021 |
| no push | .0693 | +.348 ± .033 / ± .034 |
| one scale per block | .0335 | +.033 ± .011 / ± .022 |

**Second memory as a dial.** Chosen: home .8, 25 turns .25, 400 turns .8, 1,000 turns .95, 48 units .99, two hidden layers .9, ReLU .8, louder .8. Plain Adam with 4 dials against the network rule: ahead on six jobs (400 turns narrowly: network +.071 ± .030 / ± .068), level with ReLU (-.017 ± .037 / ± .048). At home ahead of the network (+.083 ± .029 / ± .037) and level with the 15 numbers (15 numbers +.019 ± .022 / ± .004). So the review's "ahead at home" holds against the network, not against the 15 numbers. The same dial on the finished rules helps little (15 numbers .0259, network .0296).

**Few tries.** 24 settings with ratio, 720 trainings: ahead on four jobs, not settled at 400 and 1,000 turns, behind with ReLU; level with the network at home. 8 settings, 240 trainings: behind on five of seven.

**Carried rules.** The second exam also carries the short-list setting from home (step .32, memory .75, ratio 4). It travels better than the long-list ones: 400 turns .0069 against the network's .0065, not settled. So the network rule is ahead of all carried rules on three jobs, not four.

**Ratio curve, second memory .99.** Louder, ratios .25 .5 1 2 4: 1.17, .83, .62, .65, .90. ReLU: .0688, .0670, .0687, .0716, .0736.

**Bill:** (19,200 + 960) / 7 = 2,880 pianos.

**Computing of this round:** tuning 1.3, exam 2.1, tests and claim checks about .8: about 4.2 of the 12 processor minutes allowed.
