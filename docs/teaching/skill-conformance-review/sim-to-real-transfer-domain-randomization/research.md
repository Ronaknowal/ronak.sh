# Sim-to-Real Transfer & Domain Randomization: design (stage 1)

Status: design approved with 17 required changes (design-review.md). **Section 13 is the corrected plan, written before any final run; where sections 1 to 12 differ from it, section 13 holds.** Topic id `sim-to-real-transfer-domain-randomization`, row 32. Files `sim-to-real`, port 7532, build folder dist-s2r, CSS prefix `str-`. The catalogue holds a title only and there is no topic note of its own; the note for Vision-Language-Action Models says that sim-to-real is taught here and not there. Scope comes from row 32 of rl-brief.md, the task and the research below. Author record, not an independent review.
Pilot code and outputs: `<scratchpad>/s2r/pilots/`. Source texts: `<scratchpad>/s2r/src/`.

**Shared lesson.** It appears in Reinforcement Learning, Robotics and Frontier Research. No sentence states a position ("next", "previous", "in this module"). Every need from elsewhere is named and linked. RL words get one sentence for robot readers (policy, reward, episode, critic, PPO, terminated); robot words get one sentence for RL readers (actuator, friction, delay or latency, saturation, controller, system identification).

## 1. Learner, question, scope

**Opening (plain visible paragraph).** A bakery wants a machine that carries a tray under an icing nozzle and stops exactly below it. In a simulator, our policy (the rule that turns what the machine sees into a push) put 100 trays out of 100 in place. Then we let the same policy drive a machine that differs in one thing: a push takes effect a tenth of a second later. No tray was in place when the icing came. The tray ran past the nozzle, came back, and ran past it again. The simulator had no mistake in its arithmetic. What went wrong, and what could we have done before the first real tray?

(The numbers are the fast hand rule's, K = 0.8. If the trained arm A behaves the same way in stage 2, it takes this place and the text says "trained"; see decision 10.) Directly after it, at the first number: *We have no real machine. What we call the "hidden machine" is a second simulator whose settings the learner is not told. It shows how the methods work, not how large the gap to a real bakery is.* Every caption says "hidden machine (simulated)". The word "real" is kept for hardware in cited papers.

**One-sentence answer near the end.** *The policy had learned to rely on something that only the simulator promised; so find out what it relies on, measure what you can, vary what you cannot, let it work out the rest while it acts, and then begin with small, limited, counted trials.*

**Main idea.** A gap has no size of its own. It matters as far as the policy leans on it. Everything in the lesson follows: test for leaning, measure, vary, adapt, verify.

**Outcomes.** The reader can
1. tell apart a wrong solution of the equations, a wrong setting, and a missing effect;
2. test one gap at a time on a given policy, and say why the same gap ruins one policy and leaves another alone;
3. compute how much delay a simple rule survives, and name what a policy must remember when a delay is present;
4. fit settings from recordings, find two settings that fit equally well, and plan the recording that separates them;
5. choose a policy for the average or for the worst of a range, and compute what a wider range costs the likeliest machine;
6. explain why a policy with memory can beat every policy without one, and test whether it uses its memory;
7. read the published results with their number of trials, and explain ADR, teacher and student, RMA and residual learning;
8. plan first trials: limits, stopping distance, stop rule, number of trials, and what a run of successes supports.

**Title** kept. **Prerequisites** (exact titles): MDPs, Bellman Equations & Dynamic Programming; Simulation Environments; PPO (Proximal Policy Optimization). Recalled and linked: Partial Observability, Belief States & Recurrent Policies; RL Environment Contracts, Termination & Evaluation; SAC; Synthetic Data Generation for Training. A robot reader who skips PPO can read all but section 8: say so in the route note. Titles and status are copied from reader-order.js and the manifest when wiring.
**First-pass route:** 1, 2, 3, 5, 6, 7, 8, 11. Deeper and visible: 4 (second half), 9, 10.

### Overlap decisions
| Neighbour | Read | Decision |
|---|---|---|
| Simulation Environments (8) | whole lesson, design review | Owns steps, contacts, "do we solve the equations right?" and tuning that used a fault. We start at its section 11: are they the right equations? Our machine's motion is solved **exactly**, so that question is closed and every failure has another cause |
| Partial Observability (9) | sections 7 and 8 and practice in full, the rest by headings | Owns belief, memory, recurrent networks, and "belief or habit?". Hidden settings are called a hidden state that never changes. Its practice 5 (an input the real robot lacks) is not repeated: the privileged critic gets one sentence and that link |
| RL Contracts (7) | rules, terms | Owns ends, seeds, intervals. New here: an interval over runs **and** machines |
| PPO (15), SAC (17) | headings, PPO's program | Own the learner. We use PPO, link, explain nothing again |
| Model-based RL (22) | design and its review | Owns learned models and ensembles. One sentence: there the model is learned and the plan finds its faults; here a person wrote the model and training finds them |
| Synthetic Data Generation for Training (published, vision) | headings and its passage on randomisation | Owns randomised pictures and Tobin's camera results (1.5 cm, textures, distractors). We link; section 9 has one paragraph on images for a policy and quotes only the grasping trials, which that lesson does not |
| Safe RL (31), not designed | row table | Owns constraints and shields in learning. Ours: limits and stop rules for first trials |
| Imitation (26), not designed | row table | Owns DAgger. The student is "trained to copy the teacher on states the student itself reaches", linked |
| Offline RL (23) | its review | Different question: fixed data, no simulator. One link |
| Robotics titles (all planned): Robot Actuators, Transmission, Limits & Saturation; Robust Control, Disturbance Rejection & Uncertainty Models; Legged Locomotion | titles; the robust-control blueprint | Robust control owns **guarantees** for a stated set. We repeat its blueprint's warning: sampling machines proves no bound |

## 2. The machine

**Icing slide (our invention).** A tray moves on a straight rail. d is the distance from the tray to the nozzle in cm, positive on one side. Every Delta_t = 0.1 s the policy sees d (with sensor noise) and chooses a push between -1 and 1. The motor turns it into a force; a thick grease resists. Start 8 to 30 cm away on either side. After 40 steps (4 s) the icing comes: the task itself ends. So the episode is **terminated**, time left is part of what the policy sees, and the value after the last step is 0 (row 7's rule). There is no other cut.

Motion: mass times acceleration = k_mot x push - c_fric x speed. Only two ratios enter: full-push speed k_mot/c_fric and lag time = mass/c_fric. Between two actions the force is constant, so the motion has an exact solution; no small steps are needed.

| Setting | Simulator ("our drawing") | Hidden machines, inside | Outside |
|---|---|---|---|
| strength s (full push moves 4s cm a step) | 1 | 0.4 to 2.5, even in log | 2.5 to 4 |
| delay n in steps | 0 | 0, 1, 2, 3 | 5 |
| lag time | 0.05 s | 0.02 to 0.2 s, even in log | |
| noise on d | 0.1 cm | 0.1 cm | |

**Scores.** *Mean distance*: average of the absolute distance over the 40 steps, in cm. *Good tray*: within 1 cm of the nozzle in each of the last 10 steps. *A policy works on a machine*: at least 18 of 20 trays good. **Success number, fixed before the final runs: a policy "transfers" if it works on at least 90% of the inside machines.** The tolerance was 0.5 cm in the first pilots and was raised to 1 cm because the trained policies' exploration noise alone moved the tray about 1 cm; the page says this.
**Simple rule** used by hand: push = K d / 4, cut at 1. K is the share of the distance removed per step on the drawing's machine.

## 3. Points settled, with numbers
"Exact" is arithmetic or a noise-free calculation. "Sim" is many trays with a fixed rule. "Pilot" is a training that stage 2 replaces.

**3.1 Which gaps matter?** (sim, 200 starts from 8 to 30 cm, half on each side; one change at a time; share of good trays / mean distance)

| Change | K = 0.8, fast | K = 0.4 | K = 0.15, slow |
|---|---|---|---|
| none | 1.00 / 1.75 | 1.00 / 1.76 | 1.00 / 3.09 |
| mass x 2 | 1.00 / 2.09 | 1.00 / 2.02 | 1.00 / 3.10 |
| motor x 2 | 1.00 / 1.36 | 1.00 / 1.20 | 1.00 / 1.55 |
| motor x 0.5 | 1.00 / 2.95 | 1.00 / 3.28 | **0.18** / 5.97 |
| grease x 2 | 1.00 / 2.86 | 1.00 / 3.23 | **0.16** / 5.95 |
| delay 1 step | **0.00** / 3.88 | 1.00 / 2.46 | 1.00 / 3.10 |
| delay 2 steps | **0.00** / 7.03 | **0.22** / 4.24 | 1.00 / 3.21 |
| delay 3 steps | **0.00** / 9.03 | **0.00** / 8.14 | 1.00 / 3.92 |
| noise 0.5 cm | 0.91 / 1.98 | 1.00 / 1.91 | 1.00 / 3.12 |
| pushes above half have no effect | 1.00 / 2.95 | 1.00 / 2.95 | 1.00 / 3.67 |
| sticking: 5% of full force | 1.00 / 1.88 | 1.00 / 2.18 | **0.00** / 4.21 |
| delay 2 **and** motor x 2 | 0.00 / 11.80 | 0.00 / 11.47 | 1.00 / 3.42 |

*Shows:* the fast rule leans on "at once", the slow rule leans on "strong and smooth". Mass x 2, motor x 2 and the push limit harm none of the three rules when they come alone. They are not harmless in company: mass x 4 is harmless alone too, but with one step of delay it lowers K = 0.4 from 1.00 to 0.75. *Does not show:* that mass is unimportant for robots; here grease dominates mass, which we built in. One-at-a-time tests miss pairs: K = 0.4 passes "motor x 2" at 1.00, scores 0.22 with delay 2, and 0.00 with both.

**3.2 Delay by hand.** (exact) With no lag and no push limit, d after a step is d - K (d of n steps ago). It dies out only if K < 2 sin(pi / (2(2n+1))):

| delay n | 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| largest K | 2 | 1 | 0.618 | 0.445 | 0.347 |
| fastest K | 1 | 0.25 | 0.149 | 0.106 | 0.082 |
| share left per step at best, in the long run | 0 | 0.50 | 0.67 | 0.75 | 0.80 |

Strength multiplies K, so a machine twice as strong halves the room. Roots of the polynomial and the formula agree to four decimals. n = 1 is derived on the page: x^2 - x + K has two roots of product K.
*Delay as a hidden state.* From 20 cm with K = 0.8: no delay 16, 12, 8, 4, 0.8, 0.16; delay 1: 20, 16, 12, 8, 4, 0, -3.2, -3.2, -0.64, 1.92 (exact, with the push limit). At "0" the tray is on the mark and a full push is still under way. The same d, two different futures: d alone is not a state. d **together with the pushes still under way** is. If n and s are known, predict where the tray will be when today's push lands and act on that: the K limit is 2 again. A policy that sees only the last d cannot do this at any K.

**3.3 Two settings, one recording.** (exact) Machine A: 8 N, 20 N s/m, 1 kg. Machine B: 24 N, 60 N s/m, 3 kg. Every recording with an empty tray is identical, to the last digit, because the two ratios are equal. Now add dough:

| Load | Lag time A, B | Good trays, K = 0.8 | Overshoot A, B |
|---|---|---|---|
| 0 | 0.05, 0.05 s | 1.00, 1.00 | 1.2, 1.2 cm |
| 4 kg | 0.25, 0.12 s | 1.00, 1.00 | 4.8, 2.9 cm |
| 8 kg | 0.45, 0.18 s | **0.06, 1.00** | 6.7, 3.8 cm |

A second pair: a motor that ignores pushes above one half, and one that does not, give the same recording if nobody pushed harder than one half. More data of the same kind never separates either pair. One recording **with a known load**, or one hard push, does. Rule: *record the way you will act, and vary what you will vary.* SPI-Active (2025) reports the same trouble on a robot dog: roll and pitch inertia coupled because the motion excited them too little.
*Delay against lag.* One recording of 4 s, noise 0.2 cm, true delay 1 and lag time 0.15 s: best fits for delay 0, 1, 2, 3 miss by 0.37, 0.19, 0.25, 0.80 cm. In 200 noisy records the right delay won 200 times with step pushes and 199 with a slow wave. We had expected confusion here; there was little. So the page says: these two **can** be separated, and shows the three curves; a wrong delay is partly paid for by a wrong lag time (0.275 or 0.048 s instead of 0.15).

**3.4 One push for many machines.** (exact) Remove a distance with one push; strength s is even over a range; push share g; what is left is 1 - g s. Least squared average: g = E[s]/E[s^2]. Smallest worst case: g = 2/(low + high), worst share left (high - low)/(high + low).

| Range | g for the average; worst; at s = 1 | g for the worst; worst; at s = 1 | Pushes to reach 1% on every machine |
|---|---|---|---|
| exactly 1 | 1; 0; 0 | 1; 0; 0 | 1 |
| 0.8 to 1.2 | 0.99; 0.21; 0.01 | 1.00; 0.20; 0 | 3 |
| 0.5 to 2 | 0.71; 0.64; 0.29 | 0.80; 0.60; 0.20 | 10 |
| 0.4 to 2.5 | 0.59; 0.77; 0.41 | 0.69; 0.72; 0.31 | 15 |

With looks in between, no range of strengths alone defeats the simple rule: (high - low)/(high + low) is below 1. It only gets slow. Strength **and** delay together defeat it: K must stay below 0.445/2.5 = 0.178 for the strongest late machine, and the weakest then removes 7% a step.

**3.5 Too narrow, too wide.** (exact, no noise or lag, start 20 cm, 36 machines: 9 strengths x 4 delays; K on a grid of 0.02)

| K chosen for | K | Mean distance on the drawing's machine | average, wide range | worst, wide range |
|---|---|---|---|---|
| the drawing's machine | 1.00 | **1.00** | 5.54 | 16.75 |
| narrow (0.8 to 1.3, delay 0 to 1), average | 0.46 | 1.13 | 4.64 | 16.75 |
| middle (0.6 to 1.6, delay 0 to 2), average | 0.28 | 1.47 | 3.89 | 16.00 |
| wide, average | 0.20 | 2.00 | **3.64** | 15.50 |
| wide, worst | 0.14 | 3.06 | 4.03 | **7.95** |
| best K for each machine, known | | 1.00 | 2.29 | 4.54 |

The core drawing. A wide range buys the bad cases and charges the likely one: 1.00 to 2.00 to 3.06. "For the average" leaves a worst case nearly as bad as before. The gap from 3.64 to 2.29 is the price of **not knowing which machine this is**; more randomising cannot recover it, only knowing can.

**3.6 Working it out while acting.** (exact, by hand) No delay, no noise: push once, see how far the tray moved, and s is known. The second push finishes (if it is within the limit). The simple rule needs 15 looks for the same range. *With noise* 0.1 cm on each reading, one push u tells s with a spread of 0.035/u: a full push 0.035, a push of 0.1 only 0.35. So a policy that must learn the machine has a reason to push firmly early, and safety is a reason not to.
(sim) *Sorting rule*: keep a grid of 300 possible machines (15 strengths, 4 delays, 5 lag times), compare each one's predicted path with what was seen, weigh them (this is the filter of the belief lesson with a state that never changes), act on the weighted machines and count pushes under way. Typical (median) error of the estimated strength after 1, 2, 3, 4, 6, 10 looks: 59, 46, 26, 12, 5, 3%.

| Rule, 500 inside machines (sorting rule: 300) x 10 to 20 trays | Knows | Works on | Mean distance |
|---|---|---|---|
| best constant K (0.20 of nine tried) | nothing | 77% | 4.30 |
| best two-stage K of 12 tried | the clock | 76% | 4.41 |
| **sorting rule** | what it has seen and done, the equations, the noise size | **100%** | 2.91 |
| pushes under way counted | true settings | 100% | 3.04 |

The sorting rule is also told the size of the noise. Not strictly comparable: the K values were chosen on these same machines (which favours them), and step shares differ between the last two (0.7, 0.5). Outside: at strength 2.5 to 4 the sorting rule works on 96% although its grid stops at 2.5; at delay 5, on 73%, since its grid stops at 3. It never says "none of my machines fits". Stage 2 adds that alarm: the smallest misfit on the grid against what noise can explain.

**3.7 Trained policies.** (pilot: PPO, 120 updates of 64 episodes, 3 seeds, 200 inside machines, none tuned)

| Trained on | Sees | Works on, three runs | Mean distance |
|---|---|---|---|
| wide range (100 updates) | last look, time left | 66, 68, 68% | 4.1 to 4.2 |
| wide range | last 6 looks and 5 pushes, time left | **81, 84, 87%** | 3.6 to 3.7 |
| narrow range (80 updates) | last 6 looks and 5 pushes, time left | 58, 58, 59% (100% inside its own narrow range) | 4.4 to 4.7 |
| Same history policy, delay 0, 1, 2, 3 | | 86 to 92, 91 to 94, 84 to 94, 56 to 70% | |
| Same, strength 2.5 to 4 / delay 5 | | 22 to 37% / 0 to 2% | |

*Shows:* the learner runs in about 14 processor seconds per run; memory probably helps; delay 3 is hard; outside the range all collapses. *Does not show:* a settled comparison. Updates differ (100 against 120), nothing was tuned, and there are 3 seeds. **By our success number no trained pilot transfers**, while the sorting rule does. The best constant hand rule (77%) beats the trained policy without memory. Both facts go on the page if they hold.
*Own machine, and fitted settings.* (pilot, 80 updates) Six hidden machines, one run each. Trained on the machine itself: 6 of 6 work. Trained on settings fitted to one noisy 4 s recording: 6 of 6 work, and the mean distances agree within 0.02 cm. The fits were almost perfect (strength within 0.3%, all delays right, lag time within 9%), because the simulator has exactly the right equation. So D is expected to equal F, and **this world flatters measuring**. The page must say so. The comparison that can teach something is D on twins and with a missing effect: see decision 9. Six of six is an interval of 54 to 100%.
*Earlier pilots, disclosed.* With tolerance 0.5 cm and larger exploration noise, history policies worked on 32 to 67% and memoryless ones on 21 to 45%; an extra "mirror" constraint did not help and is dropped. A policy given the true settings but not its own past pushes worked on 57 to 66%: knowing the delay is not enough if the pushes under way are not remembered.

**3.8 Trials and safety.** (exact) Two-sided 95% intervals: 10 of 10 gives 69 to 100%; 5 of 5, 48 to 100%; 9 of 10, 55.5 to 99.7%; to support "at least 90%" with 95% confidence (one-sided) takes 29 successes without a failure, 95% takes 59, 99% takes 299. 0 of 10 still allows 31%.
*Same policy, same robot, two dates:* OpenAI's 2018 block policy made 18.8 ± 5.4 turns on average in 10 trials; put back on the robot in 2019 it made 4.0 ± 1.7. The authors presume that robot and simulation had changed. A robot's result has a date.
*Stopping distance* after the stop button: speed x (delay + lag time), if the stop signal is as late as a push. At full push 40 cm/s with delay 0.3 s and lag time 0.2 s: 20 cm; at a quarter push 5 cm; on a machine 2.5 times as strong 12.5 cm even at a quarter. So the limit must be set for the strongest machine not yet ruled out. A small limit also hides what happens at large pushes (3.3), so limits are raised in steps, each with its own count of trials.

## 4. Concept ladder (C core, D deeper but visible)
| # | Section | Needs | Adds | Question that leads on |
|---|---|---|---|---|
| 1 C | A perfect policy meets another machine | simulator, policy | the slide, hidden machine, three kinds of fault | which difference did it? |
| 2 C | What does the policy lean on? | 1 | one-at-a-time test, two rules, pairs | why is a short delay so bad? |
| 3 C | A push that is still on its way | 2 | delay limit by hand; delay as hidden state | can we measure such things? |
| 4 C, D | Fit the simulator to recordings | 3 | identification, twins, better recordings | and what we cannot measure? |
| 5 C | One policy for many machines | 4 | average, worst, a range | how wide? |
| 6 C | What a wide range costs | 5 | narrow, wide; price of not knowing | could it find out? |
| 7 C | Find out while acting | 6, belief | two pushes, sorting rule, memory, firm pushes | does a network learn that? |
| 8 C | Six ways to train, one set of hidden machines | 7, PPO | the experiment | how do the well-known systems do it? |
| 9 D | From the papers | 8 | ADR, teacher and student, RMA, images, residual and further learning on the robot | which results were on hardware? |
| 10 D | Reading a real-robot table | 9, 11's interval in one line | trials, dates, contradicting findings | |
| 11 C | The first real trials | all | order of tests, limits, stopping, counting; no guarantee | |

**Order note.** Leaning (2) comes before measuring (4), because it says what is worth measuring. Price (6) comes before memory (7), so that memory has a job. If the reviewer wants fewer sections, 10 joins 9.
**Misconceptions met on the page:** a better score in the simulator means a safer transfer; a gap has a size; a good fit gives the true settings; more data always separates settings; wider is safer; randomising teaches the average policy to adapt (only if it can remember); a policy with memory identifies the machine (test it); 10 of 10 means reliable; randomisation is a guarantee.

## 5. Drawings (no green; labels at least 12 px at 390 px with 16 and 32 px type)
1. The slide with all parts named: rail, tray, nozzle, motor, sensor; beside it one step traced (see, push, force, move). Opening.
2. Two paths of one policy, drawing's machine and hidden machine (simulated); distance against time (section 1).
3. Two rules x gaps: a table-like drawing with one mark per cell, its size a named share of good trays (section 2).
4. The pushes on their way: a row of n boxes between hand and tray, at the moment when d = 0 (section 3).
5. Twin machines: one shared recording, then two paths with dough (section 4).
6. The range on a line of strengths, what is left after one push, two tips: average and worst (section 5).
7. Mean distance over the 36 machines for four values of K, with the best-per-machine line (section 6).
8. The grid of possible machines after 1, 2, 4 looks: darker means less possible; axis strength and delay (section 7).
9. Results: every run x machine share, one row per arm, inside and outside apart (section 8).
10. Three plans side by side, as information flow: one policy with memory; teacher then student; base policy with adaptation module. Marks which part sees the true settings and which runs on the robot (section 9).
11. Exact intervals for 5, 10, 29, 59 successes without failure, and three published results (sections 10, 11).
On phones 3, 9 and 10 stack.

## 6. Labs (4, all computed in the browser, no prediction entry)
| Lab | Question | Model | Controls | Result and null case |
|---|---|---|---|---|
| L1 Change one thing (2, 3) | what does this rule lean on? | exact slide, no noise | K; which setting is changed; how much | two paths, good or not, limit of K if a delay is chosen. Null: change 0 |
| L2 Twins (4) | which recording separates them? | exact | largest push while recording; load while recording; load at work | difference of the recordings in cm, two later paths. Null: record with the work load |
| L3 How wide? (5, 6) | what does a range cost? | 36 machines, K found by search | range of strength; longest delay; average or worst | K, cost on the drawing's machine, average, worst. Null: range of one machine |
| L4 Find out while acting (7) | how many looks? | sorting rule, stored noise | strength, delay (also outside the grid); size of the first push | grid, estimate, path, misfit alarm. Null: grid of one machine |
Text result and keyboard in each. JavaScript is compared with Python on all states.

## 7. Programs and experiment
| | Shows | Time |
|---|---|---|
| `slide.py` | environment by the reset/step contract, one tray and many; tests: exact motion against tiny steps, energy never from nowhere, delay buffer by hand, batch against single | < 5 s |
| `gaps.py`, `delay.py` | 3.1, 3.2 | < 10 s |
| `fit.py` | recording, fit, twins | < 30 s |
| `ranges.py` | 3.4, 3.5 | < 10 s |
| `sorting_rule.py` | 3.6 | about 30 s |
| `ppo_slide.py` | one training, written to be read: "one line changes the machine at every reset" | about 40 s |
| `compare.py`, `report.py` | the experiment, saved per tray | below |
Library route (Isaac Lab's and MuJoCo Playground's randomisation settings) shown as "not run here", from their own pages, read in stage 2.

**Arms.** All use the same PPO, network (2 x 64), reward, 120 updates and noise; the critic sees the true settings in all of them, only while training.
| Arm | Trained on | Policy sees |
|---|---|---|
| A one setting | the drawing's machine | history |
| B narrow | 0.8 to 1.25, delay 0 to 1, lag 0.04 to 0.0625 s | history |
| C wide | the inside range | history |
| D fitted | settings fitted to one 4 s recording of its own hidden machine, pushes up to half | history |
| E wide, no memory | the inside range | last look only |
| F own machine (control) | its own hidden machine | history |
Hand controls: best constant K, sorting rule, pushes counted with true settings, no push, untrained network. A to D and F differ in the machines only; C and E in memory only.

**Machines.** Three separate sets by seed: tuning (60), final inside (200), final outside (100 strong, 100 late). D and F need one training per machine: 20 machines, the first 20 of the final set, one run each. All other arms are also scored on these 20.
**Tuning, equal effort.** Step size {5e-4, 1e-3, 2e-3} for every arm, 3 seeds each (D and F: 3 tuning machines), chosen by the share of tuning machines on which it works, ties by mean distance, then by the smaller step size. D's range of fits and the recording's noise are fixed now. K and the step share of the sorting rule are chosen on the tuning machines too.
**Finals.** 10 fresh training seeds for A, B, C, E. Evaluation: exploration off, 20 trays per machine, last policy, never the best. Primary: C minus E, share of inside machines on which the policy works. Second: C minus B inside; C minus D on the 20 machines; cost of width: C minus A on the drawing's machine, in mean distance.
**Interval over both.** Draw training seeds with replacement **and** machines with replacement, 10,000 times, and recompute (the runs x machines table is kept whole). For D and F a run and its machine are one unit. The page says that seeds alone would give an interval for "these machines", and machines alone one for "this run", and prints both beside the joint one. IQM over runs follows row 7; over machines we use the plain share, because failures are what we count.
**Memory test.** Give C the same last look with the stored past of a weak and of a strong machine, and compare the push. *First look at this test in the pilot, one state, 3 runs:* the tray is 6 cm away, and the remembered past is that of a machine of strength 0.5, 1 or 2. The pushes were 0.34, 0.30, 0.32; then 0.33, 0.36, 0.30; then 0.20, 0.35, 0.19. A policy that had worked out the strength would push about four times harder for the weak machine than for the strong one. Two of three runs push a little less for the strong one, the third does not. So the gain from memory in 3.7 is **not** explained by knowing the strength; remembering its own pushes under way may be the larger part. The final test uses many states and a second pair of pasts that differ only in the pushes under way. *Control for that:* a policy with past pushes but only the last look (tuned like C) is the natural extra arm if the budget allows. Control: the untrained network. If the push does not change in the right direction, the page may not say "it works out the machine".

**Wording fixed beforehand.**
(a) C above E, interval above 0: "with this learner and budget, seeing the past helped on machines nobody told it about". Not "it identifies the machine", unless the memory test agrees.
(b) Interval holds 0: "not settled". (c) E above C: print it; the larger input may cost learning; the exact result of section 7 stands apart.
(d) C below 90%: "by our own number the trained policy does not transfer", beside the sorting rule. (e) D above C: "measuring won here; the simulator had the right equations, which no real one has". D below C: name the machine and the wrong fit. (f) B above C inside: "the wide range cost more than it gave with this training". (g) F below the hand rule: the learner is the limit, and the other arms are read with that in mind. (h) outside: numbers only, "no arm was promised anything here".
**Cannot be shown by any outcome:** how large real gaps are, or that a method works on hardware. All hidden machines obey our equation; a **missing effect** (sticking) is tested once on the finished policies as an extra outside set.
**Budget asked: 35 processor minutes** (about 14 s per run: tuning 54 runs, 13 min; finals 40 + 40 runs, 19 min; tests 3 min), in parts of one minute through small.sh. If it runs over, D and F go to 12 machines each; never fewer seeds for C and E.

## 8. Practice (8; own worlds; answers not on the page)
1. *Roller blind (hand, core).* The rule removes half the distance per step in the simulator. The real motor is 1.5 times as strong and acts 1, or 2, steps late. Does it settle? Largest safe share if both may happen. (0.75 < 1 yes; 0.75 > 0.618 no; 0.412.)
2. *Telescope mount (core).* Two sets, 6 N, 12 N s/m, 0.6 kg and 9, 18, 0.9. Show that they fit the same record; lag times with a 0.6 kg camera added; one measurement that decides without the camera. (0.05 s both; 0.1 against 0.083 s; weigh it, or measure the force at constant speed.)
3. *Two motors, one push (core).* Strength 1 or 3, equally likely. Push for the average, for the worst; then a look and a second push. (0.4: left 0.6, -0.2, mean square 0.2; 0.5: 0.5, -0.5, mean square 0.25; 0.)
4. *Act more often? (core)* A delay of 0.12 s. Deciding every 0.12 s or every 0.04 s: largest share per decision and per second. (1 step: 1, 8.3 a second; 3 steps: 0.445, 11.1 a second. More often helps here, less than the threefold one might hope.)
5. *Read four logs (core).* Paths of a toy train; name the gap in each (late, weak, sticking, noisy sensor) and the entry that proves it. Logs are made in stage 2 and checked so that each has one answer.
6. *Find the faults (code, deeper).* A randomiser that draws new settings at every step instead of every episode; cuts the push after the delay buffer was filled; gives the policy the true settings; keeps the old episode's pushes after reset. One test for each.
7. *Drawbridge for toy boats: plan the first ten trials (deeper).* Given a strength range, delay up to 0.25 s and 6 cm of room: speed limit, stop rule, when to raise it. Judged by reasons; a check for the number is given.
8. *Read a claim (deeper).* "Ours 9 of 10, theirs 6 of 10, theirs measured last month." Intervals (55 to 100%, 26 to 88%), exact test p = 0.30, and the date. Then write the claim that the data allow and plan the next 20 trials, in turns.

## 9. Published results as the page will quote them
| Work | Hardware, trials | Reports | To print beside it |
|---|---|---|---|
| Tobin et al. 2017 | Fetch arm, 40 grasps | 38 of 40 | detector trained on simulated pictures only; planning by ordinary methods; exact interval 83 to 99% |
| Peng et al. 2018, Tables II, III | Fetch arm pushing a puck; 28, 20, 12, 10 trials | LSTM 0.89 ± 0.06; 8-step history 0.70 ± 0.10; no memory 0.67 ± 0.14; no randomisation 0.0 | in simulation 0.91, 0.87, 0.83, 0.51. Without varied action times 0.29 (17 trials), without noise 0.25 (12), fixed link mass 0.64 (22), fixed friction 0.48 (27). **Delay and noise mattered most there too** |
| Tan et al. 2018 | Minitaur; best 3 of 100 controllers, 3 runs each | randomising a poor simulator failed; actuator model and delay were needed; with small observation and randomising all nine runs passed 3 m | chosen by simulated return. Measured delay 3 ms (inner loop), 15 to 19 ms (outer). Randomised controllers: lower average, less spread |
| OpenAI 2018 (block), Table 4 | hand, 10 trials each | all randomised 18.8 ± 17.1 turns in a row, median 13; none 1.1 ± 1.9; without physics 3.5 ± 2.5. Memory against none: medians 13 and 3.5 | ± is a standard deviation here |
| OpenAI 2019 (cube), Tables 3, 6 | hand, 10 trials each | ADR (XXL): half of a fair scramble 6 of 10, all of it 2 of 10; manual randomising 0 and 0 | ± is a standard error here. The order of turns came from Kociemba's solver, not from learning. The 60 and 20% used a cube with its own angle sensors (Giiker); with cameras alone 2 and 0 of 10. About 13,000 years of simulated experience. One training per row |
| Lee et al. 2020 | ANYmal, 10 trials per step height; field walks; four 60-minute missions | teacher sees terrain, contacts and friction; student sees only its body's past (up to 2 s). Direct training without a teacher failed in their tests | 10 kg never seen in training: steps up to 13.4 cm |
| Kumar et al. 2021 (RMA) | A1; 5 trials per method indoors | simulated success: robust 62.4, fitted 56.5, RMA 73.5, true settings 76.2% (3 policies, 1,000 episodes each) | adaptation module: last 0.5 s, 10 times a second, base policy 100. It predicts a **code** of 8 numbers, not the settings. Outdoor trial counts: not found by us |
| Xie et al. 2021 | Laikago; one policy per gait on the robot | transfer without randomising; with other design choices randomising did not save it. Delay varied up to 20 ms in training gave 32 ms instead of 17 | "neither necessary nor sufficient in some settings" is their claim; keep "some" |
| Smith et al. 2021 | A1, 10 trials before and after | further learning on the robot, under 2 hours outdoors, under 2.5 on each indoor surface, better on all | needs a way to stand up alone |
| Johannink et al. 2018 | arm, block insertion, 3 seeds | a learned correction added to a simulated policy: solved within 1,000 steps of real play | fixed side blocks |
| SPI-Active 2025 | Go2 and a humanoid | fitting settings with well-chosen motions; costs 0.48, 0.37, 0.58, 0.73 of plain; **doubling the ranges 1.75, 1.40, 1.06, 0.85** | trials per number: not found |
| Chen et al. 2022 (theory) | none | bounds for the best history-dependent policy over the set, if every state can be reached from every other and the true machine is **in** the set (finite or smooth) | for the ideal policy, not for a trained one |

ADR in the page's words: every setting has a low and a high edge; sometimes play at an edge; if the policy does well there, move the edge out, if badly, move it in. It widens as fast as the policy learns; it does not know where the real machine is.
Fairness note on the page: these papers use different robots, tasks and meanings of ±. Numbers are compared only inside one table.

## 10. Claim ledger (all opened 25 December 2026; paraphrase only)
| Source | Read | Used for |
|---|---|---|
| Peng et al., 1710.06537v3 | method and results whole | ranges, Tables I to III |
| Akkaya et al. (OpenAI), 1910.07113v1 | ADR section, Tables 2, 3, 6, results 8.3 to 8.4, memory tests in part. Appendices not read | ADR, trials, rerun, compute |
| Andrychowicz et al. (OpenAI), 1808.00177 | Tables 3 to 5 and the text around them only | randomisation and memory ablations |
| Tan et al., 1804.10332 | simulation, randomisation, reality-gap and conclusion sections | delay, actuator, trade-off |
| Lee et al., 2010.11251v1 | results, method and ablations in parts; supplement by search | teacher and student |
| Kumar et al., RMA, 2107.04034v1 | **through a page reader (ar5iv), which summarised it**; abstract page | table above. Open the tables themselves before stage 2 |
| Xie et al., 2011.02404v3 | introduction, sections IV to VII in large parts | counter-evidence |
| Tobin et al., 1703.06907 | results and robot trials | 38 of 40 |
| Smith et al., 2110.05457v1 | abstract, results in parts | fine-tuning |
| Johannink et al., 1812.03201v2 | abstract, sim-to-real paragraph, limits | residual learning |
| Josifovski et al., 2206.06282 | results and conclusion in parts | randomising everything gave the best real robot at one speed limit and failed at a slower one; optional sentence |
| Chen et al., 2110.03239v2 | introduction, statements of assumptions and theorems, no proofs | conditions |
| Fickinger et al., 2506.10133v2 (ICLR 2026) | abstract, introduction | fitting a *range* to recordings (named, one sentence) |
| Sobanbabu et al., SPI-Active, 2505.14266v1 | **page-reader summary only** | table above; open before stage 2 |
| Isaac Lab, MuJoCo Playground pages | **not yet read** | library route |
Own derivations with numerical checks, no source claimed: 3.4, 3.5, 3.6, twins, stopping distance. The delay limit of 3.2 is a known result; we derive n = 1 and check the rest by roots. **A textbook source for it is still to be found.**

## 11. New symbols and words
| Symbol or word | Meaning and limits |
|---|---|
| d | distance to the nozzle in cm; `distance` in code. Not d_pi |
| s | is the state in this module: strength is written **str_m**? See decision 1; this file says s for short |
| K | share of the distance removed per step. In this module K is a number of actions or arms: see decision 1 |
| n | delay in steps; row 3's n-step return is not used here |
| k_mot, c_fric | motor force at full push, grease resistance |
| *strength, delay, lag time* | the three settings. *Lag time* = time to get up to speed (time constant); delay = nothing happens yet. Papers say latency for delay |
| *the drawing's machine* | the one setting the engineer believes |
| *hidden machine* | second simulator; never "real" |
| *inside / outside* | of the training range |
| *lean on* | the policy's result changes when this setting changes |
| *sorting rule* | the filter over a grid of machines |
| *works on, transfers, good tray* | the numbers of section 2 |
| *pushes under way* | sent and not yet felt |
World: icing slide with dough (row 32). For practice: roller blind, telescope mount, two motors, toy train, drawbridge.

**Links and ending.** Out: Simulation Environments; Partial Observability; RL Environment Contracts; PPO; SAC; Model-Based RL; Synthetic Data Generation for Training; Safe RL; Imitation. "(planned)", no anchor: Robot Actuators, Transmission, Limits & Saturation; Robust Control, Disturbance Rejection & Uncertainty Models; Legged Locomotion; MuJoCo, Isaac Sim & Isaac Lab; Vision-Language-Action Models. In: `sim-envs.jsx` sections 4 and 11 and `synthetic-images.jsx` already lead here.

## 12. Decisions for the reviewer
1. **Symbols.** s and K clash with state and number of actions. Proposal for the page: `strength` as the word and **g_m** for it in formulas, and **share** (code `share`) for K. Please choose.
2. **Budget** of 35 processor minutes for the experiment. Without it, D and F shrink first.
3. **The sorting rule beats every trained pilot.** We propose to print this plainly: it was given the right equations, which is exactly what a real machine does not offer. The missing-effect test (sticking) then shows what it loses.
4. **Critic with the true settings** in all arms: allowed in training, disclosed, one sentence.
5. **Tolerance 1 cm and "works" at 18 of 20** were set after pilots; the page says so. "Transfers" at 90% has not been reached by any trained pilot.
6. **Section 10** alone or inside 9.
7. **"Terminated" with time left shown**: the icing belongs to the task. Please check against row 7.
8. **The interval over seeds and machines** is new in this module; please check the method and the rule for D and F.
9. **Arm D as planned teaches little**, because the fit is nearly perfect when the simulator has the right equation. Proposal: keep D, and score D and C a second time on the same 20 machines after a change at work (a load that multiplies the lag time by 4, or a sticking slide). Both extra sets are fixed before the finals. This costs evaluation time only.
10. **The opening's numbers (100 of 100, then 0) come from the fast hand rule K = 0.8**, over 200 starts. No policy trained on one setting has been run with the present reward and tolerance. If arm A does not lean on "at once", the opening is told with the hand rule and does not say "trained".

## 13. Stage 2: corrected plan, written 25 December 2026 before any final run

Tuning runs were started at the same time as this text; no final run had been started. Code: `public/learn-code/sim-to-real/`.

**Symbols and words** (Round 20 and the coordinator's four rules). g_m = strength; *step share* (`step_share`, k_st in the derivation); t_lag; n = delay in steps, said once; h = time left if a symbol is needed. Always *push limit* or *speed limit*, never the bare word "limit"; the largest *stable step share* is not called a limit. "Lean on" only as a verb. d_0 and d_min are not used. Rare harm: one sentence and a link to row 31, no 2,995 and no 3/n rule. "0 of 10 still allows 31%" stays. We keep first real trials, stopping distance, raising a push limit in steps, and 29 clean trials (59 and 299 in one line).

**Arms, named by what they are trained on and see.** Same PPO, same network size (hidden inputs are set to 0), same reward, 120 updates of 64 trays, critic told the settings.
| Arm | Trained on | Acting part sees |
|---|---|---|
| A | the drawing's machine | last 6 looks, last 5 pushes, time left |
| B | narrow range | the same |
| C | wide range | the same |
| G | wide range | newest look, last 5 pushes, time left |
| E | wide range | newest look, time left |
| D | settings fitted to one 4 s recording of its own hidden machine (pushes up to half) | as C |
| S | the same, but the hidden machine sticks (5% of full force) and the fitted equation has no sticking | as C |
| F | its own hidden machine | as C |
C is also trained with 300 updates, ten runs (C300).

**Runs.** Tuning: step sizes 5e-4, 1e-3, 2e-3, three seeds; C, G, E and B each on 60 fresh machines from their own training range; one shared choice for the learners of a single machine (A, D, S, F) on three single machines. Score: share of machines on which the policy works; ties: smaller mean distance, then smaller step. Finals: A, B, C, G, E and C300 ten fresh runs each; D and S on 20 machines, F on the first 6. If time runs over: B goes first, then S and D to 12 machines; never C, E or G. Cap 38 processor minutes for tuning and finals together.
**Test machines** (fixed seeds, 20 trays each, the same trays for all arms): 200 inside; 100 with strength 2.5 to 4; 100 with delay 5; the drawing's machine (200 trays); the same one step late; the first 20 inside machines with lag time x 2 and x 4 (dough); the first 100 inside machines with 5% sticking.
**Scores.** Share of machines on which a policy works (18 of 20 good). Per arm: interquartile mean over runs, every run shown, and an interval from drawing runs and machines again together, 10,000 times (the machines once for both arms of a difference). If all succeed: exact interval over machines. For D, S, F a run and its machine are one unit; D against C pairs by machine. Printed beside it: intervals from runs alone and from machines alone.
**Our mark**, 90% of inside machines: an arm *reaches* it only if the lower end is above 90%, *misses* it only if the upper end is below, otherwise *not settled*. "k of 10 runs" is always given.

**Could it come out differently?** G - E: yes. C - G: yes (the pilot suggests small). C300 against the mark: yes. D works on its machines: hardly no, because the simulator has the right equation; said before the result. D after dough, S: yes. F: nearly equal to D by construction, hence only six.

**Sentences fixed now**
- G - E above 0: "Remembering its own pushes helped." Holds 0: "Whether remembering its own pushes helped is not settled by these runs." Below 0: "Remembering its own pushes did harm here."
- C - G above 0: "Seeing past looks too helped." Holds 0: "Whether past looks added anything is not settled." Below: "Past looks did harm here."
- "It worked out the machine" only if C - G is above 0 **and** in the memory test the push falls as the remembered machine gets stronger in at least 9 of 10 runs. If the memory test fails: "We saw no sign that it worked out how strong the machine is."
- C - B above 0: "The wide range paid on these machines." Holds 0: not settled. Below: "The wide range cost more than it gave with this training."
- Cost of width, C - A on the drawing's machine in mean distance: above 0: "On the machine we drew, the wide policy is slower by X cm." Otherwise: "no cost is visible here".
- Mark: "with 120 updates C reaches / misses / is not settled at our mark; with 300 updates ...".
- D: "Measuring worked on k of 20 machines (exact interval), as it had to: the simulator had the right equation." D - C above 0, on these 20: "Measuring did better than varying here." Holds 0: "not settled". Below 0: name the machine and the wrong fit.
- D and C after dough: the same three sentences, separately for x 2 and x 4. "Neither was promised anything here" for x 4.
- S on its sticking machine: k of 20, beside C on the same machines, and the misses of the fit. If S is below D (paired, interval below 0): "Measuring with the wrong equation cost X of 20 machines." Holds 0: "With 5% sticking the wrong equation did not cost a settled number of machines." Above 0: print it, no reason named.
- Arm A one step late: print its good trays; "It did not break in the same way as the hand rule" only if the interval over runs lies above the hand rule's share.
- Filter against trained policies: the reviewer's fixed sentence, with the numbers of sticking. If C300 is above the filter, the sentence is dropped and the opposite is said.
- F below the best constant rule: "the learner is the weak part".

**Memory test (after the finals, all runs of C, C300, G and the untrained network).** Trays start from rest. Five fixed pushes; the same newest look; the past looks belong to a machine of strength 0.6 or 1.8 (no delay, lag 0.05 s). Which push comes next? The filter gets the same input and gives the scale. 500 states. Second test: the same looks, but the last two pushes were 0 or 0.8. G cannot react to the first test by construction, so it is a check there, not a finding.

**The alarm.** Threshold = 99% point of the smallest misfit on 150 tuning machines x 20 trays after the last look. Reported for inside, strong, late, dough and sticking 2, 5, 10%. L4 uses the same number.

### How each required change is met
| # | Resolution |
|---|---|
| 1 | Opening: "a simple rule we wrote by hand"; "no tray stood still under the nozzle in the last second"; without sensor noise, said there. Arm A's result in section 8 |
| 2 | Section 3 prints the largest stable step share with and without lag (0.880), 3% shrink per step, 5.7 s, 100% without lag; *stable* and *in place in time* are two words. 0.138 for lag 0.2 s |
| 3 | Trace: no lag, 0.8 of a full push under way |
| 4 | Arm G; two primary differences; section 7 and drawing 10 leave the answer open |
| 5 | Shares with intervals; C300; "not settled" allowed |
| 6 | Runs as above. S is an addition (change 8b), paid from the measured speed (about 9 s per run in groups of five) |
| 7 | `report.py` |
| 8 | Arm S; dough x 2 and x 4; F after the same change |
| 9 | Alarm set at 1% false alarms, misses printed on the page and used in L4 |
| 10 | One sentence and link each to Control Theory for Robotics (planned) and Robot Integration, Safety Cases (planned); 29 is the main example; practice 5 asks "measure, vary or model?" |
| 11 | Filter, PPO, critic, proportional rule: one sentence at first use in the body; route note names section 8 |
| 12 | Block pair 13.3 against 2.7; 60 and 20% alone with "months of training" |
| 13 | Sentence struck; action times named; ± "not defined in the parts we read"; 0.70 against 0.67 "no difference shown" |
| 14 | Tan: random pushes, simulation; OpenAI 2018: rows taken at different times |
| 15 | RMA table opened in the PDF or its numbers left out; SPI-Active: "wider ranges", better in one of four; the rest left out |
| 16 | Practice 2 turned round; practice 1 says "no lag time" |
| 17 | The largest stable step share is our own result, checked by the roots |

### Notes added before any final run (25 December 2026, 02:30)
- **Memory test 3 added.** Finished policies C and C300 play the 200 inside machines once with their own memory and once with a frozen one (every past look is replaced by the newest). It shows whether the past looks are used in play, not only in the artificial states of test 1. Descriptive only; no fixed sentence depends on it.
- **First tuning jobs crashed** after their first training, in the scoring step (`score()` handed over one row of trays, the policies answered with one row per run). Nothing was scored and no result was seen. Repaired in `learn.py`, `experiment.py` and `memory_test.py`; `test_slide.py` now covers this path. Seeds and settings are unchanged; the tuning was started again from the beginning.
- `hand_scores.py` also prints how far off the sorting rule's strength is after 1 to 40 looks (tuning machines, seed 31014).
- **Tuning result** (mean share of works over 3 seeds, for step sizes 0.0005 / 0.001 / 0.002): C 0.761 / 0.783 / 0.828; G 0.672 / 0.722 / 0.728; E 0.617 / 0.717 / 0.739. By the fixed rule all three take 0.002. This is the largest value we tried, so a larger one might be better still; we keep the plan and say so in data-provenance.md. (B and the learners of one machine follow below.)
- **Memory test made stricter, before any final run existed** (25 December, 02:55; `results/` held only tuning files). A trial of the whole chain with networks after ONE update met the old rule "the push falls in at least 9 of 10 runs", with changes near 0.01. The old rule could not fail and would have certified nothing. New rule: "it worked out the machine" needs C - G above 0 **and** a *clearly* softer push after the strong past in at least 9 of 10 runs; clearly = by at least a fifth and by at least 0.05 of a full push. The old count is still printed.
- The hand rules do not depend on the training. Their final scores were therefore already visible in that trial (seeds and code are the final ones): one step share 0.20 works on 75.0% of the 200 machines, the sorting rule and the rule that is told the settings on 100%. Nothing was changed after seeing them.
- Tuning, rest: learners of one machine 1.0 / 1.0 / 1.0, mean distance 2.92 / 2.89 / 2.88 cm, so 0.002; B 1.0 / 1.0 / 1.0, 2.14 / 2.11 / 2.18 cm, so 0.001.
- The sorting rule's step share chosen by the fixed rule is 0.9 (0.5, 0.7 and 0.9 all work on 100% of the tuning machines; 0.9 has the smallest distance). Lab, drawing and memory test had 0.7 from the trials and were set to 0.9.

### After the final runs (25 December 2026)
- All 23 final jobs, `report.py` and `memory_test.py` ran completely. 30.4 processor minutes, tuning included (cap 38).
- **Grid extended, rule written before the run (08:05).** A newer note in the brief asks for a longer grid when the best value lies at its edge. C, G and E are therefore also tuned with step size 0.004, same three seeds and machines (about 1.7 minutes). If 0.004 is not better by the fixed rule, the choice of 0.002 stands and is no longer at the edge. If it is better for an arm, the finals stay as they are (repeating them would pass the cap), the page and data-provenance.md say which arms may be under-tuned, and the coordinator is told.
- **Result of the longer grid** (works on, mean of 3 seeds, at 0.004): C 0.944 (0.828 at 0.002), G 0.778 (0.728), E 0.722 (0.739, so E keeps 0.002, now inside its grid). C and G were under-tuned in the first finals.
- **Deviation from the rule above, written before any new run (08:20).** The rule kept the old finals because repeating them "would pass the cap". That sum included C300. Repeating only C and G fits (about 3.7 minutes, about 37 in all). Therefore: (1) C and G are also tuned at 0.008, the last extension whatever comes out; (2) the fixed rule chooses; (3) ten fresh runs each, called C2 and G2, new training seeds, the same final machines and trays; (4) the page's main numbers for these two arms are C2 and G2, with the fixed sentences and the memory rule unchanged; (5) the first runs stay in `results/`, are printed by `report.py`, and the page says that they exist, why they were replaced, and what they gave; (6) C300 is not repeated and stays at 0.002: C2 against C300 differs in step size AND updates, so neither is named as a cause. The choice to extend came after the first finals were seen; it rests on tuning machines only.
- Step size 0.008: C 0.956, G 0.811. Both take 0.008 by the fixed rule; it is again the largest value tried. As written above, no further extension.

### Results against the fixed sentences (C2, G2; first runs in brackets)
37.2 processor minutes in all (cap 38). Middle means: A 62.4, B 66.8, E 69.9, G2 84.7 (78.9), C2 94.2 (83.7), C300 94.6; one step share 75.0; sorting rule 100.
G2-E +14.7 (9.7 to 20.5): pushes helped. C2-G2 +9.5 (4.9 to 13.5): past looks helped. C2-B +27.3: the range paid. C2-A on the drawing's machine +0.59 cm. Mark: C2 not settled (89.9 to 97.1), C300 reaches it [C misses]. Memory rule: C2 10 of 10 clear, so "worked out" holds [C 2, C300 8: not]. (Withdrawn on 25 December after closure round 1: the test let the speed differ; see the last section.) D 20 of 20; D-C2 not settled on own machine, x2, x4. S 20 of 20; S-C2 not settled [first runs: above 0]. A one step late: all ten runs 100%, so "did not break in the same way" holds. Filter: C2-sorting -5.8, C300-sorting -5.4: the fixed sentence stands; "failed too" was softened to "lost ground", because the filter still works on 80 of 100 machines with 10% sticking.

### Closure round 1: plan for the extra runs (25 December 2026, written before any of them)

**Already known when this was written.** The reviewer trained all of this before us, with other final seeds and the same tuning seeds. Tuning: E 0.756 at 0.008 and 0.744 at 0.016 (0.739 at 0.002); C 0.945 at 0.016 (0.956 at 0.008) and 0.27 at 0.032; G 0.800 at 0.016 (0.811 at 0.008); B at 0.004 one of three seeds fails, at 0.008 1.0 with the smallest distance; one setting: at 0.004 all work, at 0.008 one of three seeds fails, at 0.016 two of three. Finals: E at 0.008 73.2% (67 to 78.8); own pushes minus E +11.5 (7.2 to 16.7); E minus constant share -1.8 (-4.8 to 0.8); B at 0.008 32.5%, unstable; C at 0.016: three of ten runs fail. In a memory test with a resting tray no C2 run pushes clearly more gently, the sorting rule does (1.0 to 0.64). Nothing below is therefore a prediction; we repeat it with our own seeds so that the page rests on shipped files.

**What was unequal.** Only C and G were searched up to 0.008. E stopped at 0.004, B and the learners of one machine at 0.002.

**Runs** (cap 25 processor minutes, about 11 s per training). Tuning, same seeds and machines as before: E 0.008, 0.016; C 0.016; G 0.016; B 0.004, 0.008, 0.016; one machine 0.004, 0.008, 0.016. So every kind is searched from 0.0005 to 0.016. Finals, ten fresh runs each: E2 = E at 0.008 (seeds 15000+), B2 = B at 0.008 (16000+), C16 = C at 0.016 (17000+). E2 replaces E in the main table by the same rule and in the same way as C2 and G2 replaced C and G. B2 and C16 are shown only to answer "did the search end too early?"

**Rules, fixed now.** (1) E2 is the main result whatever it gives. (2) If B2 is better than B in the middle mean, B2 becomes the main result; if not, B stays, because the arm must not be put at a disadvantage, and the page says so. (3) Own pushes minus E2: old fixed sentences. E2 minus constant share: if the interval holds 0, "not settled". (4) If 0.016 beats 0.008 for no wide-range arm on the tuning machines, the best value is inside the grid. (5) The 200 final machines are now used for the third time. They chose nothing except rule (2), which can only help a rival.

**Speed-matched memory test** (`speed_test.py`). Test 1 let the newest movement differ between the weak and the strong past. New: two early pushes of 0.3 to 0.8, then three pushes of 0; the tray rests again in both cases, the newest look is equal, and the past differs only in how far the early pushes moved it. Same rule for "clear" (a fifth and 0.05) and the same bar, nine runs in ten. Scale: the sorting rule. Control: a hand rule that brakes by the newest movement and knows nothing of strength; it gets both tests. "Knows something about the strength" needs BOTH tests. If only the first is passed: "the policies react to how fast the tray moved; that they know the strength is not shown".

**What came out** (12 processor minutes; 49.2 in all). Six values for every kind; the whole table is printed by `report.py`. Tuning gave the reviewer's numbers again (same seeds). E2 73.2% (67.1 to 78.9). Own pushes minus E2 +11.5 (7.2 to 16.7): pushes helped. E2 minus constant share -1.8 (-4.8 to 0.9): not settled. B2 21.2%, six of ten runs at 0 to 3%, so rule (2) keeps B. C16: three of ten runs at 0, the rest 86.5 to 96.5%. Rule (4): 0.008 is inside the grid for all three wide-range arms. Speed-matched test: C2 0 of 10 clear, C300 0, C 0; sorting rule 1.00 to 0.64, braking rule 0.25 to 0.25; the braking rule passes the old test (0.20 to 0.11). So "worked out the machine" is not shown and is withdrawn everywhere.
**Sticking.** D on sticking machines was 20 of 20 in the first output already. The page now shows that row, and the explanation by a weaker motor is gone.

**Correction by the module editor (25 December 2026).** The final runs E2 (seeds 15000 to 15009) and C16 use the same seeds as the reviewer's own runs, not other ones. Their equal scores are a repeat of the same runs, not a second sample. Practice 8 now compares 9 of 10 with 5 of 10 (exact 95% intervals 55 to 100% and 19 to 81%, Fisher's exact test p = 0.14), because 6 of 10 could be read in the trials drawing.
