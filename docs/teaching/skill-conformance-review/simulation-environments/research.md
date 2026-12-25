# Simulation Environments: stage 1 design

Topic id `simulation-environments`, row 8 of the Reinforcement Learning module, level foundation. Written 24 December 2026; all sources opened that day. Port 7508, build folder `dist-sims`, file `sim-envs.jsx`, programs `public/learn-code/sim-envs/`, CSS prefix `sme-`. Author record, not an independent review.
Status: **built (stage 2). Section 16 lists what changed after the design review and overrides sections 4 to 14 where they differ.** Trial code is in `<scratchpad>/sim-envs/` (`pilot.py`, `policy.py`, `p2.py`, `p3.py`, `thr.py`, `thrg.py`).
The catalogue has a title only, no blueprint and no topic note. The routing inbox holds nothing for this topic. The scope is therefore my draft inside row 8 of rl-brief.md.

## 1. Question, main idea, opening

**Title:** keep. **Question:** what does a simulator compute, what does it leave out, and how do you choose or write one?

**Main idea.** A simulator is a chain of choices: a model of the world, a rule for advancing it in small steps, and a rule for what the agent sees and when it may act. An agent learns the result of all of them, faults included.

**Opening (plain visible paragraph before section 1).** We wrote a simulator in a dozen lines and dropped a ball from 1 metre. The ball was told to lose 36% of its energy in every bounce, and the program took a thousand small steps per second. It came back to 1.10 m, then 1.20, 1.27, 1.36, 1.46. No line of the code is a typing mistake. An agent paid to keep the ball high would soon find this out: it need only stand still. Where did the energy come from, and how would we have noticed?

Answered in section 3. Pilot numbers: `p3.py`, forward Euler, h = 0.001 s.

**Outcomes**
1. Name what happens inside one `env.step`: action, forces, contacts, several physics steps, observation, reward, ending.
2. Measure the error of an update rule against a known answer, and predict its size for free fall.
3. Say why contact is the hard part, and choose a step from the duration of a contact.
4. Separate physics step, control interval and discount, and change one without silently changing the others.
5. Write a small environment, batch it, and test both.
6. Measure throughput fairly and say when a batch, a compiler or a graphics card helps.
7. Compare simulator families by properties, and list what a chosen one leaves out.

## 2. Draft blueprint (catalogue fields)

- **summary:** Look inside one environment step, measure its errors against known answers, then write, test, batch and choose a simulator.
- **prerequisites (exact titles):** "Ordinary Differential Equations & Linear Systems"; "NumPy: Arrays, Broadcasting & Vectorization"; "MDPs, Bellman Equations & Dynamic Programming" (planned, row 1); "RL Environment Contracts, Termination & Evaluation" (planned, row 7).
- **helpful, linked at use:** Dynamical Systems Theory & Chaos; Numerical Methods; JAX; GPU-Accelerated Computing; Testing, Debugging & Dependency Management.
- **sequence:** section 5 below. **visual question:** how small must a step be, and what sets it?
- **practice task:** section 10. **success:** the error is measured against an exact answer, and the batch agrees with the single version.
- **misconceptions:** a stable simulation is a correct one; a smaller step always repairs a simulator; more environments always means more speed; a high score in a simulator says the simulator is good.
- **depth:** core. **review focus:** contact claims, timing conditions, dated status of projects.

## 3. Scope and overlap decisions

| Neighbour | What it owns | Decision here |
| --- | --- | --- |
| MuJoCo, Isaac Sim & Isaac Lab (robotics, planned) | using those engines: model files, joints, actuators, sensors, tasks | We read their documented defaults as examples of the choices taught. No model file, no tutorial. Link |
| Gymnasium API & Reinforcement Learning Environments (robotics, planned) | the library's interface and wrappers | We write the same reset/step contract in plain Python. Registration and `check_env` appear as one short snippet marked "not run here" |
| RL Environment Contracts (row 7, planned) | terminated/truncated, seeding, remaining time, evaluation | One recall line. Batch resets appear only as a property on which libraries differ, plus one test |
| Sim-to-Real Transfer (row 32, planned) | reality gap, identification, randomisation | We compare a simulator with an exact answer to its own equations, never with a real machine. The closing section hands over |
| Contact Mechanics, Force Control & Grasp Stability; Legged Locomotion (planned) | friction cones, grasps, impact models of walking | We keep one ball, one stack and one sliding box, each with a known answer |
| Dynamical Systems section 10 (published) | forward versus symplectic Euler on an oscillator, area, modified energy | Not re-derived. We recall it in two sentences, link it, and add what is new: contact switches the spring on and off |
| ODE lesson sections 10 to 12 (published) | order of a method, stability, stiffness, events | Linked for the vocabulary |
| JAX; GPU-Accelerated Computing; NumPy (published) | jit/vmap, residency, broadcasting | Used, linked, not taught |
| A3C, IMPALA (row 19, planned) | actors, learners, staleness | We stop at environment steps per second and one line on the share taken by the policy |
| Atari-Scale RL (row 20, planned) | the benchmark and its scores | Atari is one family in a table |
| Multi-Agent RL (row 28, planned) | games between agents | PettingZoo is one row, by interface |

**Match with designs already present** (rows 1, 2, 3 and 5 read on 24 December): same symbols; no use of the courier grid, the battery world or the pump. No design for row 7 existed at that time; compare before building. Row 9 and later deep lessons may use CartPole or Pendulum, so neither is our running example.

**Left out on purpose:** articulated-body algorithms, collision geometry between meshes, fluids and cloth, differentiable simulation (one sentence and a link in the reading list), writing a renderer.

## 4. The running world: paddle ball

A ball moves up and down a vertical line above a paddle. The paddle is so strong that the ball cannot slow it. The agent chooses the paddle's speed.

| Item | Value |
| --- | --- |
| State | ball height z, ball speed u, paddle height y (m, m/s, m). Unit mass, so a force equals an acceleration |
| Action | a in [-1, 1], the wanted paddle speed in m/s, held for one control interval; the speed is cut so that y ends inside 0 to 0.4 m |
| Constants | g = 9.81 m/s^2; share of relative speed kept in a bounce e = 0.8 (so 0.64 of the energy) |
| Control interval | D = 0.05 s, 200 steps, a 10 s time limit (truncated, never terminated) |
| Start | z uniform in 0.6 to 1.2 m, u = 0, y = 0 |
| Reward | 1 - min(1, abs(H - 1)/0.5), with H = z + u^2/(2g), the height the ball would rise to |

**Why this world.** Within a control interval the paddle's speed is constant, so in the paddle's frame the ball only falls and bounces. The exact motion, bounces included, follows from quadratic equations. An endless series of ever smaller bounces ends after time 2v/(g(1 - e)), with v the speed after the first one, so the ball coming to rest is exact too. We can therefore grade any simulator against the truth of its own equations, with contact and with an agent acting. CartPole offers no such reference.

It also carries every later question: contact, soft against hard, control interval, batching, testing. One stated simplification (the paddle reaches its speed at once) becomes the first entry in "what is left out".

It is our own world, not a library's. The page says so.

## 5. Concept ladder

| Section | Needs | Adds | Question that leads on |
| --- | --- | --- | --- |
| Opening | nothing | the ball that gains energy | What does the program do between two frames? |
| 1. Inside one step | reset/step contract | The full chain, drawn and traced once with numbers: action, paddle speed, m physics steps, observation, reward, ending. State against observation against picture | How does a physics step move the ball? |
| 2. Small steps against a known answer | velocity, acceleration | Two orders of update on free fall. Error exactly +g h t/2 or -g h t/2, derived in three lines and measured. Halve h, halve the error. Runge-Kutta is exact here because the path is a parabola | Falling is easy. What happens at the paddle? |
| 3. Contact: a few milliseconds decide the bounce | 2, the oscillator recall | A contact as a stiff spring and damper. How many steps fall inside it. Where the opening's energy comes from, with a formula. Smooth-problem accuracy is lost at the switch | Must we resolve the contact at all? |
| 4. Three ways to handle contact | 3 | Spring; jump to the exact moment; correct the speed once per step. What each needs, gets wrong and costs. A converged soft contact is still soft | One ball has one contact. And a pile? |
| 5. Many contacts at once, and friction | 4 | A stack: every force depends on the others, so a solver repeats sweeps. Sliding box with a known stopping distance; smoothed friction creeps on a slope | The physics runs. When does the agent act? |
| 6. Three clocks | 1 to 4 | Physics step h, control interval D = m h, time limit. gamma is per control step, so changing D changes the task | Which of these faults reaches the agent? |
| 7. What an agent learns from a faulty simulator | 3, 4, 6 | Tune one hand rule inside each simulator, score it in the exact one. Published cases of evolved creatures using such faults | How do we write one we can trust? |
| 8. Write it, then try to break it | 1 to 7 | The whole environment and its tests | It is correct but slow. What sets the speed? |
| 9. Steps per second | NumPy | One environment, a batch, a compiled batch, a graphics card; the price of a picture; the policy's share | Do we need to write one at all? |
| 10. Choosing one | all | Families by documented property; a procedure of six questions; what is left out | Practice |
| 11. What agreement does and does not say | 2 to 10 | Solving the equations right against having the right equations. Hands over to Sim-to-Real | |

**First-pass route (unmarked):** opening, 1, 2, 3, 4 (table and first two ways), 6, 7, 8, 9 (first chart), 10, 11.
**Marked deeper:** derivation of the energy factor (3); a soft constraint as MuJoCo writes it (4); all of 5; the discount conversion (6); memory and data type effects (9).

### Points to settle, and how

**A. Free fall.** After n = t/h steps, forward Euler (move, then change speed) is high by g h t/2; speed first, then move, is low by the same amount. Reason: the exact distance is g t^2/2, and the sums 0 + 1 + ... + (n - 1) and 1 + 2 + ... + n miss it by n/2 on either side. Pilot at t = 0.4 s: h = 0.01 gives +0.01962 and -0.01962, equal to the formula to five decimals.

**B. Energy made by forward Euler.** In contact, without damping, the ball is on a spring with angular speed omega = sqrt(k). Each forward Euler step multiplies the energy by 1 + omega^2 h^2 (recalled from Dynamical Systems section 10). A contact lasts about pi/omega, so pi/(omega h) steps, and the total factor is close to exp(pi omega h). With a 20 ms contact:

| h | exp(pi omega h) | pilot, first rise / drop height, median of 201 heights |
| --- | --- | --- |
| 0.001 | 1.64 | 1.65 |
| 0.002 | 2.68 | 2.69 |
| 0.005 | 11.8 | 9.9 (the formula needs omega h small; here it is 0.79) |

With loss, the ball gains whenever e^2 exp(pi omega h) > 1, that is h > -2 ln(e)/(pi omega). For e = 0.8 this is 0.90 ms. Pilot: at 0.8 ms the peaks fall (0.956, 0.916, 0.896), at 0.9 ms they already rise slowly (1.035, 1.074), at 1 ms they rise (1.100, 1.201). The formula ignores gravity and the damping inside the contact, so the page calls it an estimate.

**C. Order lost at the switch.** Elastic ball, 20 ms contact, h = 5 ms, 201 drop heights: first rise divided by drop height runs from 0.96 to 1.11 for speed-first Euler and 0.97 to 1.00 for Runge-Kutta, though Runge-Kutta is exact in flight and very accurate on a smooth spring. The result depends on where in a step the ball first touches. Same step count is not same cost: Runge-Kutta evaluates forces four times.
Stability limit of speed-first Euler on the spring: h < 2/omega = 12.7 ms. At 10 ms it is stable and useless (0.52 to 3.98). This separates "stable" from "right".
**Pilot fault to repair:** the spread table for e = 0.8 took the largest value over about 1.6 s, not the first rise. The build uses the first rise only. No e = 0.8 spread number may be quoted from the pilot.

**D. Three ways, stated with conditions.**
- *Spring and damper:* simple, any shape of motion; h must resolve the contact; at rest the ball sinks g/k (0.40 mm here).
- *Exact moment (events):* the reference in this world. Needs the time of the next touch; an endless series of bounces must be cut or summed; with many contacts there are many events to order.
- *Speed correction once per step:* the step may be larger than the contact. Our version applies the bounce at the end of the step, so it gains height: +0.044, +0.022, +0.011 at h = 10, 5, 2.5 ms, first order. That is a property of our version, not of every such engine.
- *Soft constraint (deeper):* MuJoCo's documentation gives the reference acceleration -b v - k r, defaults `solref` 0.02 and 1, `solimp` 0.9 0.95 0.001 0.5 2, and asks for a time constant of at least two steps. With constant impedance d the rest depth is a_u (1 - d) timeconst^2 dampratio^2. We work out one number from it.

**E. Refining h converges to the simulator's own model.** One fixed hand rule, scored by mean distance of H from 1 m while the ball is in the air, after 2 s: exact 0.2 cm; soft contact of 20 ms 10.2 cm; 5 ms 3.0 cm; 2 ms 1.7 cm. For the 20 ms contact, h = 2 ms and 0.5 ms give nearly the same reward (0.809, 0.812), so the step is not the cause. **Why** the soft ball rides at another height is not established. The build tests two causes separately: the paddle command changing during a contact, and gravity acting through it. If neither explains it, the page says the cause was not studied.

**F. Stack.** n equal boxes on a floor, one step, projected Gauss-Seidel from zero. Exact forces are the weights above. Force on the floor after 10 sweeps as a share of the true one: 0.69 for 5 boxes, 0.35 for 10, 0.18 for 20. Sweeps to reach 1%: 7, 45, 178, 713 for 2, 5, 10, 20 boxes. Starting from the last step's answer (warm start) will be added at build, since engines do it and a cold start alone would be unfair to them.

**G. Three clocks.** gamma = 0.99 looks about 1/(1 - gamma) = 100 steps ahead: 2 s at D = 20 ms, 0.5 s at D = 5 ms. To keep the same fading per second use gamma_new = gamma^(D_new/D). A reward paid per step also scales with the number of steps. Documented examples: HalfCheetah 5 physics steps of 0.01 s per action; CartPole one step of 0.02 s; Pendulum one step of 0.05 s.
Pilot, exact physics, rule tuned at each interval, 5 seeds, medians: 0.952, 0.953, 0.956, 0.961, 0.964, 0.850 at D = 0.0125, 0.025, 0.05, 0.1, 0.2, 0.4 s. So in this world acting more often buys nothing, and acting every 0.4 s costs. The page says this is one easy task and one rule with three numbers. Tallec and others (2019) is cited for what small intervals do to Q-learning.

**H. What an agent learns from a fault.** See experiment E3.

## 6. Pilot results that the lesson rests on

Rule tuned: when the ball will land within P3 seconds, paddle speed P1 + P2 (1 - H); otherwise down. 300 random settings, 16 starts each, 3 tuning seeds; then 200 other starts. Score is mean reward per step.

| Tuned in | Score there (3 seeds) | Score in the exact simulator |
| --- | --- | --- |
| Exact | 0.974, 0.984, 0.936 | same |
| Speed correction, 2 ms | 0.953, 0.973, 0.947 | 0.939, 0.984, 0.918 |
| Speed correction, 10 ms | 0.963, 0.968, 0.956 | 0.893, 0.887, 0.880 |
| Spring, 1 ms | 0.782, 0.860, 0.863 | 0.759, 0.978, 0.930 |
| Spring, 5 ms | 0.768, 0.790, 0.787 | 0.893, 0.887, 0.768 |
| Spring, 10 ms | 0.270, 0.248, 0.266 | 0.122, 0.041, 0.044 |
| Forward Euler spring, 1 ms | 0.402, 0.396, 0.401 | 0.041, 0.041, 0.041 |
| Floor: paddle held down | | 0.041 |
| Floor: random actions | | 0.256 |

Reading: under forward Euler the tuned rule ends no better in the exact world than leaving the paddle down, and worse than random moves. The page may say "it relies on the free energy" only after the recorded paddle motion shows it.
**Trap found:** the reward is lower while the ball is pressed into a soft paddle (2.3% of steps at 20 ms), so scores "there" are not comparable between contact models. The page compares only the right-hand column, and gives height error in cm beside it.

Throughput, one processor thread, Intel i7-10750H, 25 physics steps of 2 ms per control step, median of 5, while other agents were working (so to be repeated):

| Form | Environments | Control steps per second |
| --- | --- | --- |
| Plain Python | 1 | 73,000 |
| Plain Python plus a 64 x 64 picture | 1 | 48,500 |
| NumPy, 64-bit | 1 | 1,520 |
| NumPy, 64-bit | 256 / 4,096 / 65,536 | 384,000 / 2.36 million / 0.93 million |
| NumPy, 32-bit | 4,096 / 65,536 | 3.64 million / 3.17 million |
| JAX compiled, processor, 32-bit | 1 / 256 / 4,096 / 65,536 | 23,300 / 6.0 / 26.5 / 21.3 million |
| PyTorch, RTX 2060, one operation at a time, 32-bit | 1 / 4,096 / 65,536 / 1,048,576 | 51 / 171,000 / 2.7 million / 45.5 million |

Three lessons: a batch of one is about 48 times slower than plain Python, because each array call has a fixed cost; the batch then wins from roughly 50 environments; on this card the batch must be very large before it passes the compiled processor version. Compared at equal number type only. JAX's thread use must be fixed and stated, since it may use more than one core.

## 7. Drawings

1. **One control step** (1): the vertical world drawn to scale, with a time strip of physics ticks inside one interval, and where action, observation and reward sit. Foundational picture; its layout returns in 3, 6 and 8.
2. **State, observation, picture** (1): three numbers, the array the agent gets, a 64 x 64 image.
3. **Two orders of update** (2): three steps of free fall drawn as bars against the parabola.
4. **Inside a contact** (3): height against time over 30 ms, step dots at 5 ms and 1 ms, force below on the same axis.
5. **Energy per bounce** (3): peaks for the three rules, logarithmic axis, exact line.
6. **Where the touch falls in a step** (3): rise against drop height, 201 dots per rule.
7. **Three ways to handle contact** (4): the same bounce, three panels, same scale.
8. **Stack** (5): five boxes with force arrows: exact, and after 1, 5 and 20 sweeps.
9. **Friction** (5): force against sliding speed, the true jump and the smoothed curve; the box on a slope.
10. **Three clocks** (6): nested time strips for D = 0.05 s with m = 25, and for HalfCheetah and CartPole.
11. **Tuned there, scored here** (7): paired dots per seed, one row per simulator, floors as lines.
12. **Throughput** (9): both axes logarithmic, all repeats shown, plain Python as a line.
Visual vocabulary: ball amber, paddle light grey, exact motion white line, simulated motion dots; update rules by shape and label as well as hue. No green.

## 8. Labs (each runs the real model in JavaScript, checked against the Python on every setting)

| Lab | Question | Controls | Shows |
| --- | --- | --- | --- |
| A. Drop (3) | How small must the step be before the bounce is right? | step h (0.2 to 12 ms); update rule (3); drop height | trace against exact, peaks, steps inside the contact. Null case: free fall under Runge-Kutta agrees at every h |
| B. Hard or soft (4) | What does a softer contact buy, and what does it cost? | contact time (2 to 40 ms); step h | sink depth at rest, steps per contact, peak error, physics steps per second of simulated time |
| C. Stack (5) | How many sweeps does a pile need? | boxes (1 to 12); sweeps (1 to 200); start from last answer on/off | force arrows and error. Null case: one box is right after one sweep |
| D. Three clocks (6) | What changes when the agent acts less often, and what changes when the physics is finer? | control interval; physics steps per interval | paddle and ball for the fixed rule, exact trace beneath, both clocks as ticks |

No lab for throughput: the reader's browser would measure another machine. The page gives a program instead.

## 9. Programs (`public/learn-code/sim-envs/`)

| File | Content | Expected time |
| --- | --- | --- |
| `free_fall.py` | two update orders, error against the formula | under 1 s |
| `bounce.py` | three rules and three contact treatments against the exact motion; energy factor | 10 s |
| `stack_and_slide.py` | sweeps with cold and warm start; stopping distance; creep | 5 s |
| `paddle_ball.py` | the environment: one-ball class with reset/step, batched class, exact reference | import |
| `test_paddle_ball.py` | the tests below, plain asserts | 20 s |
| `tuned_in_simulation.py` | experiment E3, saves every score | about 3 min |
| `clocks.py` | experiment E4 | 2 min |
| `throughput.py` | Python, NumPy; JAX and PyTorch if present; device and threads printed | 3 min |
| `gymnasium_route.py` | registration, `check_env`, `make_vec`. Labelled **not run here**: Gymnasium is not installed | not run |

**Tests, each tied to a fault:** hand-traced first step; free-fall formula; peaks fall by e^2; error shrinks with h; energy never rises with a still paddle (this one fails for forward Euler at 1 ms, and the page shows it failing); same seed gives the same run; batch equals single run for 500 random action lists, ended episodes included; truncated at exactly 200 and never terminated; the last observation is kept when a batch resets; an out-of-range, missing, NaN or wrong-shape action is refused or clipped as documented; paddle limits.
**Library route:** JAX `jit` and `vmap` over the same step, run here, compared with NumPy on the same inputs in 32-bit.

**Experiments, fixed now.** Pilot seeds 0 to 5, 999 and their starts are spent. New: tuning seeds 100 to 119, test starts from seed 2026, 400 of them.
- **E3:** eight simulators as in section 6, 300 settings, 16 starts, 20 tuning seeds. Same candidate settings and starts for every simulator within a seed. Report every seed, the median, and a bootstrap interval over seeds of the paired difference from "tuned in exact". Floors: paddle down, random actions, and the best constant speed in contact. The page states that a pilot with 3 seeds came first.
- **E4:** six intervals, 20 seeds, exact physics, same candidates.
- **E5:** throughput, 7 repeats after a warm-up, on a quiet machine through heavy.sh and gpu.sh; equal number type; first-call compile time printed apart.
No neural network is trained. A rule with three numbers shows the point with fewer hidden causes, and later lessons own training.

## 10. Practice (answers live only in the solutions)

1. **Trace:** one control step with new numbers and two physics steps, both update orders.
2. **Choose a step:** given a contact time, a spring and a wanted loss, decide which of four proposed steps are unstable, which make energy, and which are fit for use.
3. **Diagnose:** a printed log of heights, penetration and energy; find which of three faults is present and name the test that would have caught it.
4. **Change the clock:** a colleague halves the control interval and learning gets worse; list what changed besides physics and repair the settings.
5. **Implement:** add a ceiling and air drag to the environment; exact numbers to reproduce, and one test that must be written first.
6. **Read a speed claim:** two published-style figures with different counting (frames against control steps, picture or not); say whether they can be compared.
7. **Choose:** three described projects; state what must be true in the simulator, and pick a family by property. Several answers can be right; criteria given.
Before the build I solve 2, 5 and 6 by program and check every lab setting for leaks. Lab ranges exclude the values used in 2.

## 11. Families compared (section 10), as documented on 24 December 2026

| Family | Computes | Documented properties used | Status read |
| --- | --- | --- | --- |
| Small written equations: Gymnasium classic control | a few equations | CartPole: 0.02 s, forward Euler by default, 500-step limit, a batch class of its own | current |
| Emulated console: ALE | the machine's own program, so no physics error of ours | 210 x 160 colour, grey, or 128 bytes of memory; v5: 4 frames per action, last action repeated with chance 0.25 | current, Farama |
| Generated levels: Procgen | 16 games, new level per seed | 64 x 64 pictures, 15 actions, level range for training/test splits | maintenance only; Python 3.7 to 3.10 |
| Rigid bodies with contact, processor: MuJoCo | joints, contact as a convex problem | step 0.002 s, default integrator Euler (speed first), `implicitfast` recommended | 4.2.0, 16 December 2026 |
| Same, thousands at once: MJX, MuJoCo Warp, Newton, Isaac Lab | as above, on accelerators | MJX documentation: one scene can be about 10 times slower than processor MuJoCo; gains need thousands | active. Isaac Lab 3 has several physics back ends |
| Compiled small worlds: gymnax | classic control and small games in JAX | step returns terminated and truncated apart since 1.0 | 1.1.0 |
| Many agents: PettingZoo | an interface for turn-taking or simultaneous agents, plus games | MPE and MAgent moved to their own projects | current pages |
| No longer to be started with | | Isaac Gym: "no longer supported", use Isaac Lab. Brax: README says no longer maintained, points to MuJoCo Playground and MuJoCo Warp | read today |

No ranking and no speed table across products: their figures use different scenes, machines and counting.
**Procedure:** what must be true for the decision; what the agent sees; how many steps you need; what hardware; can you check it against a known answer; is it maintained and may you use it. Write your own when the world is small and nothing fits.

## 12. Claim ledger (all opened 24 December 2026)

Pages were read through a page-reading tool that reports contents. Any wording to be quoted will be reopened and checked at build.

| Claim | Source |
| --- | --- |
| Integrators, soft contact, convex problem, step as main parameter | MuJoCo documentation, Computation (stable); first 100,000 characters read |
| Default step 0.002, default integrator Euler, Newton solver, pyramidal cone | MuJoCo XML reference, `option` |
| `solref`, `solimp`, rest depth, two-step rule | MuJoCo documentation, Modeling |
| Version 4.2.0 and date | MuJoCo changelog |
| One scene slower, thousands faster; differences between MJX-JAX and MJX-Warp | MuJoCo documentation, MJX |
| CartPole constants and update order; Pendulum constants and speed-first update | Gymnasium source files `cartpole.py`, `pendulum.py` (main) and their pages |
| HalfCheetah: 5 x 0.01 s, never terminates, 1,000 steps | Gymnasium page |
| Next-step, same-step and disabled reset in batches | Farama post, 20 February 2025 |
| Sync loops, Async uses processes, a hand-written CartPole batch about ten times faster; Async slower on weak hardware | Towers and others, Gymnasium, arXiv 2407.17032v4, section 4.3, read in text |
| Atari observation, frame and repeat settings; threaded C++ batch | ALE documentation, Environments and Vector Environment |
| Contact laws and what engines relax; solver trouble with mass ratios; step sensitivity | Le Lidec and others, Contact Models in Robotics, arXiv 2304.06372v3, sections II to IV, relevant passages read in text. Their tests use their own implementation of the algorithms |
| Spring, event and time-stepping treatments | Tedrake, Underactuated Robotics, multibody appendix |
| Evolved swimmers used Euler errors for "free energy"; soft robots shrank to get a large step | Lehman and others, The Surprising Creativity of Digital Evolution, arXiv 1803.03453. These are the researchers' own anecdotes |
| Small intervals harm DQN and DDPG | Tallec, Blier, Ollivier 2019, arXiv 1901.09732, **abstract only** |
| Batch engine: about 1 million Atari frames per second on a DGX-A100 | Weng and others, EnvPool, arXiv 2206.10558, **abstract only** |
| Physics and learning both on the card | Makoviychuk and others, Isaac Gym, arXiv 2108.10470, **abstract only** |
| Status of Brax, Procgen, Isaac Gym, Newton, MuJoCo Warp, Playground, gymnax, PettingZoo, Isaac Lab | their own pages |

**Not used:** Erez, Tassa and Todorov 2015 (engine comparison). The file could not be opened, only a search summary. It enters the page only if I can read it.
**Conflict to state:** Le Lidec and others call MuJoCo's added softness a numerical device without physical purpose; MuJoCo's documentation argues that softness is realistic. The page gives both and their authorship.

**Canonical coverage.** Tedrake's appendix (spring, events, time stepping, friction, convex relaxations): first three taught, friction briefly, relaxations named with a link. Le Lidec's chain (collision detection, forces, integration) is the order of drawing 1; collision detection between shapes is named, not taught.

## 13. Symbols and words

Module symbols unchanged (S_t, A_t, R_{t+1}, gamma, N environments). **New, for rl-terms.md:** h physics step in seconds (row 1's design uses h for hours left; both local); D control interval; m physics steps per control step, D = m h; z, u ball height and speed; y paddle height; e share of speed kept in a bounce, never epsilon; k, c spring stiffness and damping per unit mass; omega = sqrt(k) contact angular speed (not w, which is value weights); mu_f friction coefficient (mu is a deterministic policy).
Words: *physics step*, *control step* (= environment step), *throughput* = control steps per second summed over environments, always said with N.

## 14. Ending

**Recap line:** know the answer somewhere, and check there first.
**Links out:** Sim-to-Real (planned) for whether the equations fit the world; Partial Observability (planned) for an agent that does not see the state; DQN and policy-gradient lessons (planned) that train in such worlds; MuJoCo, Isaac Sim & Isaac Lab (planned) for real engines.
**Links others should gain:** Dynamical Systems section 10 and JAX section 9 to this lesson; row 19 to section 9; row 32 to sections 4 and 11.

## 15. Open points for the design reviewer

1. Row 7 had no design to compare. I assume it teaches truncation and seeding; if it also teaches batch resets, my test keeps one line.
2. Section 5 (stack, friction) is marked deeper. If the lesson runs long, friction goes first, since Contact Mechanics (planned) owns it.
3. The Gymnasium API lesson is unwritten. I teach the contract in two sentences in section 1 and link row 7.
4. Is it acceptable that no neural agent is trained here? I think it makes the cause visible.
5. The cause in point E is open until the build.


## 16. Stage 2: resolution of the design review (24 December 2026)

**1. Third cause of the soft-contact shift.** Measured: with the textbook damping (2 ln(1/e) / contact time) a 1 m drop keeps 0.647, 0.651 and 0.652 of the energy at 20, 5 and 2 ms. `soft_contact()` now finds the damping by bisection on a bounce with 2,000 steps per contact, so that 0.640 is delivered. All programs, labs and drawings use it. Stiffness is k = (pi / contact time)^2. Causes tested one after another with 100 steps per contact and 100 starts (`soft_and_hard.py`), mean miss in cm:

| Contact | textbook damping | tuned | tuned, old command held until the ball leaves | and no gravity in contact | exact |
| --- | --- | --- | --- | --- | --- |
| 20 ms | 7.5 | 4.2 | 0.7 | 1.2 | 0.2 |
| 5 ms | 2.3 | 0.6 | 0.2 | 0.2 | 0.2 |
| 2 ms | 2.8 | 1.3 | 0.2 | 0.2 | 0.2 |

So damping and a command that changes during the contact explain the shift; gravity does not. The last 0.7 cm at 20 ms is said on the page to be untraced. The opening numbers became 1.08, 1.14, 1.22, 1.30, 1.37 m.

**2. Symbols.** Delta_t, z_top, and one sentence that h is a time in seconds here.
**3. Practice 4** now asks for every quantity counted in control steps (time limit, training length, picture memory, wandering of random noise). The page states none of these; section 6 speaks only of discount and reward.
**4. Tuning.** Section 7 is headed "What tuning does with a faulty simulator" and its first paragraph says no network is trained and that three numbers are chosen from 300 settings. The page also says a network may find faults this policy cannot express.
**5. Time left.** One sentence in section 1, with a link to row 7.
Optional points: how a picture is computed (section 1, with a drawing of two states that give one picture); the same seed on another device (section 8).

**Other changes after the design**
- Reporting follows rl-terms.md, round 3: interquartile mean, bootstrap over tuning seeds with both arms resampled together, failed runs counted (failed = no better than random actions in the exact world). The programs' `--report` option recomputes the table from the saved CSV.
- E3 and E4 ran once on seeds 100 to 119, after the damping change. Nothing was changed after seeing them except the summary statistic (median to interquartile mean); the conclusions are the same under both.
- E5 ran through the shared queues, with the forms taking turns, seven rounds. The machine was busy, so the page gives factors only. The cost of a picture was lost in the noise, and the page says so. The pilot's "48 times slower" was not kept: this run gives about 30.
- The design's "paddle motion" condition is met: with forward Euler at 1 ms the paddle moves less than 2 mm in 10 s in all 20 repetitions while the policy earns 0.462 in its own simulator, against 0.042 for the same policy in the exact world.
- No blueprint file was written: recent sibling lessons have none, and registering one means editing the shared `blueprints/index.js`.
- Row 7's design was read before the build. It keeps "we say nothing about speed" and owns reset modes; no conflict found.
- Le Lidec and others: wording checked again in the text ("no physical purpose", "numerical trick"); paraphrased on the page.

**After closure round 1 (24 December 2026).** `two_checks.py` was added. (1) The clock lab's failure at short intervals comes from a new action arriving during the soft contact: at 12.5 ms and 0.5 ms steps the mean of 100 starts rises from 0.403 to 0.957 when the old action is held until the ball has left; leaving out the steps with the ball in the paddle changes the score by under 0.02. (2) "Spring, move first, 5 ms": no random setting of five seeds scores above 0.033 there, so tuning has nothing to go by. (3) At 400 ms the lab's fixed policy scores 0.969 in the exact world, so the drop to 0.853 belongs to the tuning (300 random settings), not to the task. (4) With medians the 2 ms correction loses 0.005 with an interval that reaches zero; all other conclusions stay.
