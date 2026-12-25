# Reward Modeling & RLHF for LLMs: design (stage 1)

Status: **waiting for the independent design review.** Topic id `learning-from-comparisons-reward-models-kl-control-over-optimization`, row 33, level frontier. Proposed short name `reward-models`, public folder `public/learn-code/reward-models/`, CSS prefix `rmo-`. Scope from rl-row33.md. No topic note exists. This is an author's record, not a review.

Pilot code: `<scratchpad>/rlhfrl/pilots/` (`phone.py` world, scorer, tilt, best of n; `learn.py` learners; `p1` to `p9` the runs named below). Versions and threads were not recorded for the pilots; stage 2 records them. No training on text models, no downloads.

## 1. Reader, question, answer

**Reader.** Has finished the module: returns, policy gradients, baselines, PPO, soft values (SAC), offline RL, inverse RL. Knows a language model only as a network that gives chances for the next token.

**Question.** What becomes of reinforcement learning when the actions are words, and the reward itself is learned from people's comparisons?

**Opening (plain, visible).** An outdoor pool has a telephone line. One question comes in all day: "Are you open today?" A small machine answers with up to five words. Callers hear two answers and say which they like better. From 1,000 such choices a program learns to score answers, and then the machine learns to score high. Its score goes up and up. In the end it answers the telephone with: "yes open until open until". The score had never been better. What went wrong, and when should we have stopped?
(One scorer's likeliest answer at leash 0.1, chance 0.42. The final page takes its answer from the shipped run and says which scorer.)

**Answer, one plain sentence near the end.** *The machine did what it was paid for: the scorer was right about the answers that people had compared and wrong about answers nobody had ever heard, and a strong optimiser goes exactly there; so stay near the answers you started from, ask people again about the answers you now give, and judge by people, not by the score.*

**Outcomes.** The reader can
1. write answering as an MDP and as one single choice, and say why both give the same average gradient;
2. say what comparisons fix about a reward and what they leave open;
3. derive the best policy for "score minus leash times KL" from the soft maximum, and compute it backwards over the words;
4. tell the KL to a fixed reference from the KL to the last policy;
5. say when more optimising begins to hurt, by the sign of one covariance;
6. separate two causes of a wrong scorer: what it can hear, and how much it was told;
7. explain why asking again near the present policy differs from asking more of the same;
8. name what best of n, policy gradients and DPO share, and what each needs;
9. say what may be reported when the true reward is unknown.

## 2. Title and the module's end

Proposals, best first:
1. **Learning from Comparisons: Reward Models, KL Control & Over-Optimization** (says what is new; no RLHF in front)
2. Reward Models as Offline Critics: RL on Language Models
3. RL with a Learned Reward: From Comparisons to KL-Regularized Policies

**Who holds the look back.** This lesson. Sim-to-real is also shown in Robotics, where "since the first lesson on reinforcement learning" fits badly, and it is no longer last. Request to the coordinator: in sim-to-real.jsx keep the last sentence ("A good next step is a small task of your own...") and drop the rest of that paragraph. If the coordinator prefers no change there, this lesson ends without a look back and only with its own last step.
Proposed ending here, not a copy: "The first lesson of this subject wrote the rewards into a table before anything was learned. Everything after it learned something else: values, policies, a model, a way to explore. Here the last given thing went too: the reward is an estimate, with errors in places, like any other. So the old questions apply to it as well. Which cases was it learned from? Where does the policy go that uses it? And who, outside the loop, still checks?" Then one step: change the callers' taste in `phone.py`, predict the scorer's favourite answer, and run it.

## 3. Overlap with the published lessons (both read whole, 25 December 2026)

| Idea | rlhf.jsx | dpo.jsx | Here |
|---|---|---|---|
| Comparison records, splits, annotation | 1, 2 | 1, 8 | link only |
| Bradley-Terry, score difference, loss and gradient | 3, derived | 3, 5 | one line and link. New: a comparison as a noisy measurement of a *return*, what it leaves open, against inverse RL |
| Optimum pi_ref e^(r/beta)/Z | 4: three answers, Lagrange multiplier, "deeper" | 5: tilt, J = beta log Z - beta KL | a two-line consequence of SAC's soft maximum. New: soft value of a **prefix**, backward over words, KL per word |
| Limits of beta, scaling, shift | 4 and practice 6 | 5, 6, practice 7, 10 | one sentence and link; no such practice |
| Score-function gradient, baseline, GAE, PPO clip, masks | 5 to 9, from the start, with a token PPO program | - | links. New: exact comparison with the known best policy; when token view and whole-answer view agree |
| Proxy rises, criterion falls | 11: one training run of 5 checkpoints; three made-up answers with an inserted length bias | - | a listed world where the failure is **not inserted**, the exact turning point and its reason, two causes separated, repair tested against a control |
| Best of n | named in a table | - | exact policy, its KL, against the tilt |
| DPO | link | whole lesson | five-line pay-off from section 4 and one exact identity; link |
| Group baselines | link | - | link to GRPO, RLOO & KTO |
| Scaling laws and defences at length | one sentence | - | Gao et al. in one paragraph; "Goodhart's Law in RLHF & Reward Overoptimization" (planned) owns the rest |

Practice 14 of rlhf.jsx asks what a higher proxy with fewer successes shows; our section 11 does not repeat it.

## 4. The world (made up; the page says so)

Six words: yes, open, until, eight, welcome, closed. An answer has 0 to 5 words: 1 + 6 + 36 + 216 + 1,296 + 7,776 = **9,331 answers**, all listed. The pool is open today, until eight.

**Callers' taste, the true reward r(y)** (known to us, never shown to a learner), in the units of the comparison model:
+2 if it says "yes" or "open" and not "closed"; +1.5 if "until eight" stands together; +1 for a "welcome"; -3 for "closed"; -1 for every repeated word; -0.3 per word.
Best: 3.3, for example "yes until eight welcome".

**Reference pi_ref.** We wrote 100 notes of what clerks used to answer (16 different sentences). The reference picks each next word from the last word, with counts from the notes, mixed with 2% even chance. So every answer has a chance above 0. Average true reward 1.360. Likeliest: "yes open" 0.101, "yes open until eight" 0.098, "until eight" 0.097. Answers with a repeated word: 5.3% together.

**Comparisons.** Two answers drawn from a policy; the first is preferred with chance sigma(r(y1) - r(y2)). Exactly the Bradley-Terry form, so the noise model is right by construction. The page says real people need not follow it.

**Two scorers** (reward models), both linear, fitted by maximum likelihood with a small pull to 0 (weight 1):
- *counts words*: 6 numbers, how often each word occurs;
- *hears order*: word present, word repeated, all 36 neighbouring pairs, length.

**How honest is the failure?** We chose a taste in which order matters ("until eight") and a scorer that cannot hear order, so we expected trouble. We did not choose which answer it would run to, or where the turn would come. In the clerks' notes "until" almost always comes before "eight", so the scorer gives the credit for "until eight" to the word "until" (weight 0.92 in one run) and even a small minus to "eight" (-0.32). Its favourite answer is "until until until until until" in 91 of 100 runs. This was the first world we tried; nothing in it was changed after a result. Words and taste were not varied (7.2 varies only the reference's even share and the pull), so the page says "in this world". The page discloses: words, taste and both scorers are ours; the 1,000 comparisons were chosen after a look at 100 to 10,000.

*All page scores are gains over the clerks (value minus the value at the reference).* Only differences are known, so this needs no unknown zero. (The pilot tables below use the absolute scale; subtract 1.36.)

Exact because everything is listed: best policy, KL, average score, average true reward, win rate against the clerks.

## 5. Storyline

**1. One answer, up to six decisions.** Draw "yes open until eight" as a path; each stop is a state: the words so far. An action is a word or END. The next state is certain, and we can restart anywhere: easier than any world before. Hard: a real model has tens of thousands of words, and one reward at the end. gamma = 1: with 0.8 per decision "yes" (1.7, two decisions) counts 1.36 and "yes until eight" (2.6, four decisions) 1.331, so a discount would pay for being brief. END is an action. The fifth word closes the answer: a rule of the task, the count of words is part of the state, so *ended*, not *cut* (row 7). Real programs: an answer without END; Huang et al. describe a fixed score of -1 for it. Seen as one choice among 9,331 it is a bandit with one pull. In a real conversation the caller answers back; that reply is an unknown transition, and then the one-choice view covers only one turn. *Bridge: the reward at the end - who writes it?*

**2. Nobody can say 2.6, everybody can say "the second".** Comparisons as noisy measurements of a return; one line and link to RLHF section 3. Christiano et al. 2017 did this for walking robots and Atari before language models. What stays open: a constant per *answer* cancels. A constant per *word* does not, since answers differ in length (inverse RL's section 5: a constant per step changes the best walk). How the total is spread over the words is open too. What is fixed, unlike in inverse RL: a reward of 0 everywhere no longer fits, and the size is measured in units of the callers' noise. *Bridge: the scorer is fitted on some answers. Which?*

**3. What the callers were asked.** Pairs come from the clerks. Drawing: every answer a dot, chance under the reference against scorer's error. The 6 numbers by hand; where "until" gets its credit. The scorer orders 72% of fresh pairs from the clerks as the taste does. That sounds fine. *Bridge: now let the machine use it.*

**4. Earn, but stay near.** Without a limit the best policy says the favourite always. So pay for distance:
J(pi) = E[r_hat(y)] - tau_ref KL(pi || pi_ref).
With an even reference this is SAC's goal up to a constant, so section 2 of SAC applies word for word: V = tau_ref log sum pi_ref e^(r_hat/tau_ref), pi*(y) = pi_ref(y) e^((r_hat(y) - V)/tau_ref). Then new: open the answer into words. V of a prefix, computed from the end; pi*(word | prefix) = pi_ref(word | prefix) e^((V(next) - V(prefix))/tau_ref); the KL of whole answers is the sum of the KLs of the words, each averaged over the prefixes the new policy reaches. Hand example (section 6.2). IQL's weighted cloning has the same shape with the notebook's shares in front. Which KL: small table - TRPO/PPO: to the policy of a moment ago, limits one step, moves along; here: to a fixed reference, part of the goal, stays. Drop the second and small steps still arrive at the favourite. *Bridge: how long should the leash be?*

**5. Let the leash out.** Main drawing and **lab 1**. Promise rises all the way; what callers receive rises, turns, falls. Then why: section 6.3. *Bridge: was that the leash's fault or the scorer's?*

**6. The scorer is an offline critic.** Right where people compared, trusted elsewhere, and the maximum looks for its errors: the third time in this module (never-tried sails; the plan that finds the hole in the hedge; the simulator). Two causes, crossed: what the scorer can hear, how much it was told. **Lab 2.** Gao et al. with their exact setting; Stiennon's figure 5. *Bridge: more comparisons did not help the word counter. Other comparisons?*

**7. Ask again where the policy stands.** DAgger's idea for rewards. Same number of new comparisons, from the clerks or from the present policy. Results, also the awkward ones. Christiano's offline arm.

**8. Without the list.** Real answers cannot be listed, so learn by trying. Reward per answer r_hat - tau_ref log(pi/pi_ref), detached. One choice: subtract the mean of the other answers. Many choices: critic and GAE. PPO: passes over the same answers. A few sentences each with links. Distance to the known best policy: J* - J = tau_ref KL(pi || pi*). What the learner passes on its way: callers are happiest early (stopping early against a leash). *Bridge: must the machine be trained at all?*

**9. Ask n times, send the best.** Best of n: its exact chances, no answer more than n times as likely as before, KL at most log n - (n-1)/n. Beside the tilt at equal KL.

**10. The same optimum without sampling.** Turn section 4 round: r_hat(y) = tau_ref log(pi*(y)/pi_ref(y)) + V. Two answers to one question: V cancels. Put it into the comparison formula: the comparisons now fit the *policy*. That is DPO. Exact identity in our world, and what it does not cure. Link.

**11. What can you report?** True reward is not on the instrument panel. Observable: promise, KL, length and share without END, order agreement on *fresh pairs of the present policy*, and people choosing blind between new and old answers (win rate with an interval). Table along the leash. Then the answer to the opening.

**12. Practice, sources, readiness, look back.**

First-pass route: 1 to 7, 9 without its deeper part, 11. Deeper: proof of the slope in 5, 8, 10. (Section 11 leans on nothing from 8 or 10.)

## 6. Derivations and exact answers

**6.1 Both views, same average gradient.** Whole answer: grad log pi(y) = sum_t grad log pi(a_t | s_t), times total minus baseline. Token view: replace the total by what comes after t. The dropped part is the KL paid before t; it is known at s_t, so its average with the score is 0 (row 13's proof). Conditions: gamma = 1, samples from the present policy, baseline without the answer itself. The extra term of the KL's own slope, -tau_ref E[grad log pi], is 0. Checked by listing at a random policy: both equal the finite-difference slope of J to 5e-11.
An estimated gradient of a critic with GAE lambda < 1 is not covered by this.

**6.2 Hand example** (tau_ref = 1). First word "yes" or "until", 0.5 each. After "yes": END 0.8 (score 1), eight 0.2 (score 0). After "until": END 0.5 (score 0), eight 0.5 (score 2).
V(yes) = ln(0.8 e + 0.2) = 0.865. V(until) = ln(0.5 + 0.5 e^2) = 1.434. V(start) = 1.189.
Chances: until 0.639; eight after until 0.881; END after yes 0.916. Whole answers 0.331, 0.030, 0.076, 0.562, the same as tilting the four answers directly.
KL: 0.267 = 0.039 (first word) + 0.018 (after yes) + 0.209 (after until). J = 1.189 = V(start).
In the pool world the recursion and the list agree to 14 digits. Because the word counter adds up over words and the reference looks one word back, its best policy depends only on (words so far, last word): 25 states. The page can draw this policy whole.

**6.3 The turning point.** Let x = 1/tau_ref. For the tilted policies, d/dx E[f] = Cov(f, r_hat) under the *present* policy, for any f. Proof: differentiate sum pi_ref f e^(x r_hat)/Z. So
- the promise rises with slope Var(r_hat): never falls;
- the received reward rises exactly while scorer and taste agree *among the answers now given*, Cov(r, r_hat) > 0, and turns where this is 0.
Conditions: finite list, reference above 0, exact optimum. The sign of a covariance, not the 72% on clerks' pairs, decides. Checked against finite differences to 1e-8. One scorer: +0.123 at tau 1, +0.016 at 0.5, -0.078 at 0.35, -0.262 at 0.25.
*Deeper:* near the reference, gain in r = correlation x spread of r x sqrt(2 KL), to first order. This gives one reason why Gao et al. use sqrt(KL) as their axis. Pilot at tau 5: gain 0.179, predicted 0.196. It is our remark, not theirs (they say KL is "a quadratic metric of distance").

**6.4 Best of n.** pi_n(y) = pi_ref(y) (F(y)^n - F^-(y)^n)/m(y) with F the reference chance of a score at most r_hat(y), F^- below it, m the chance of a tie group (ties drawn by the reference). Since F^n - (F^-)^n <= n (F - F^-), no answer is more than n times as likely. KL <= log n - (n-1)/n, equal without ties (Beirami et al., theorem 3.1). Pilot: 0.192, 0.631, 1.187 against 0.193, 0.636, 1.204 for n = 2, 4, 8.
For the *scorer*, the tilt is best at equal KL by construction. For the callers nothing follows.

**6.5 DPO identity.** Policies pi_ref e^(w x counts/tau_ref)/Z: the DPO loss in w is the scorer's loss in w (with the pull written on the same w). So the policy is the same, and so is its favourite. Checked: largest gap 5e-8 (optimiser's tolerance). A check, not a finding. It holds because policy family and scorer family match; a network trained by DPO is another family.

## 7. Pilot numbers (absolute scale, reference 1.36; means)

**7.1 The leash** (100 scorers each, seeds 5000 to 5099)

| tau_ref | none | 2 | 1 | 0.7 | 0.5 | 0.35 | 0.25 | 0.15 | 0.1 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| KL, counts words, 1,000 | 0 | 0.05 | 0.13 | 0.22 | 0.38 | 0.78 | 1.77 | 5.21 | 9.32 |
| promise | 1.37 | 1.61 | 1.72 | 1.79 | 1.89 | 2.05 | 2.34 | 2.99 | 3.49 |
| **received** | 1.37 | 1.68 | 1.78 | 1.82 | **1.82** | 1.71 | 1.30 | -0.08 | -1.35 |
| callers prefer it to a clerk's answer | 0.50 | 0.54 | 0.55 | 0.56 | 0.56 | 0.55 | 0.49 | 0.30 | 0.17 |
| pairs of its own answers ordered right | 0.72 | 0.67 | 0.63 | 0.59 | 0.52 | 0.40 | 0.25 | 0.10 | 0.06 |
| received, counts words, 10,000 | 1.37 | 1.70 | 1.79 | 1.83 | 1.84 | 1.75 | 1.35 | -0.54 | -1.70 |
| received, hears order, 300 | 1.37 | 1.86 | 2.13 | 2.29 | 2.43 | 2.55 | 2.58 | 2.43 | 2.29 |
| received, hears order, 1,000 | 1.38 | 1.91 | 2.17 | 2.33 | 2.49 | 2.65 | 2.71 | 2.67 | 2.61 |
| received, hears order, 10,000 | 1.38 | 1.94 | 2.20 | 2.36 | 2.52 | 2.72 | 2.87 | 2.95 | 2.97 |

("none" was run as tau 100.) With the true reward as scorer: 1.96, 2.22, 2.37, 2.53, 2.71, 2.91, 3.19, 3.28: no fall.
*Rise and fall* = peak at least 0.2 above the reference and value at 0.1 at least 0.2 below the peak: counts 1,000: 100 of 100; counts 10,000: 100; order 300: 49; order 1,000: 29; order 10,000: 1.
So: ten times more comparisons of the same kind do not help the word counter. The other scorer's trouble shrinks with data. A better scorer gives more than the best leash does.

**7.2 Not tied to our choices** (`p8`, 30 scorers each). Even share of the reference 0.005, 0.02, 0.05, 0.1 times pull 0.1, 1, 10: the word counter rises and falls in 30 of 30 in all twelve. The other scorer: 3% to 67%, more with a weak pull.

**7.3 Why the reference, not just entropy** (100 scorers, seeds 4000 on). An even reference over words receives -1.80 by itself; tilted it never gets above -0.21 (tau 1). SAC's leash holds the policy near nonsense here. One sentence and one line in the table.

**7.4 Asking again** (100 pairs of runs, seeds 6000 on; 300 comparisons, then five rounds of 300; all data kept; received after round 5; difference policy minus clerks, 95% bootstrap interval over runs)

| Scorer, tau_ref | more from the clerks | from the present policy | difference | after the first new round |
|---|---:|---:|---|---|
| counts, 0.5 | 1.83 | 1.90 | +0.07 (0.06 to 0.08) | -0.00 (-0.02 to 0.01) |
| counts, 0.25 | 1.31 | **1.92** | **+0.61 (0.53 to 0.70)** | **-0.47 (-0.69 to -0.26)** |
| counts, 0.1 | -1.60 | 0.19 | +1.79 (1.34 to 2.20) | -1.75 (-2.34 to -1.18) |
| order, 0.5 | 2.51 | 2.46 | **-0.05 (-0.06 to -0.04)** | -0.04 (-0.06 to -0.03) |
| order, 0.25 | 2.79 | 2.83 | +0.04 (-0.00 to 0.08), not settled | +0.12 (0.06 to 0.17) |
| order, 0.1 | 2.79 | 3.01 | +0.22 (0.15 to 0.31) | +0.31 (0.20 to 0.43) |

Honest reading: asking where the policy stands pays when the leash is loose. With a tight leash the policy stays among the clerks' answers and there is little to correct; with the better scorer it even costs a little. The first new round can make the word counter *worse*: one favourite is refuted and the next one appears. At 0.1 it still ends below the clerks. The page shows all six.

**7.5 Learners** (30 runs, each with its own scorer; 64 answers per update, 200 updates; step size from {0.003, 0.01, 0.03, 0.1, 0.3} on 10 other seeds, best inside the grid for all three). Gap J* - J:

| | tau 0.5: after 20, 200 updates | tau 0.25: after 20, 200 |
|---|---|---|
| whole answer, mean of the others | 0.047, 0.009 | 0.111, 0.017 |
| critic, GAE 0.95 | 0.051, 0.009 | 0.118, 0.018 |
| PPO, 4 passes | 0.044, 0.008 | 0.114, 0.015 |

All three come close; this world does not rank them, and the page will not. At tau 0.25 the received reward passes 1.98 (whole answer, after 20 updates) and then falls to 1.47, where the exact optimum has 1.40. Stopping early did better here than arriving. Gao et al. call the effect of their KL penalty "akin to early stopping"; ours is a separate, small observation.

**7.6 Best of n against the tilt at equal KL** (word counter, 100 scorers): n = 4: 2.04 against 1.80; 8: 2.06 against 1.60; 16: 1.87 against 1.33; 64: 1.11 against 0.75. Best of n ahead in all 100 for n = 4, 8, 16. It falls too. A likely reason is the factor of at most n; **not tested**, so it is offered as a reason only if stage 2 runs the test in 8 E4.

## 8. Experiment plan, fixed before the final runs

All seeds above are pilots and are not reused. Settings stay as listed. Nothing is dropped if it turns out badly.

| | Question | Arms and size | Success, as a number | What else could come out |
|---|---|---|---|---|
| E1 main | Does what callers receive rise and then fall? | 2 scorers x 1,000 and 10,000 comparisons x 13 leashes; 100 scorers, seeds 8000 to 8099, shared between arms by seed | "rise and fall" as in 7.1 in at least 90 of 100 for counts; at most 10 of 100 for order with 10,000 | no fall, or a fall that data cure |
| E2 | Which comparisons repair? | clerks / present policy, 2 scorers, 3 leashes; 100 pairs, seeds 9000 on | difference of received after 5 rounds, interval without 0; first round reported beside it | no difference or harm (seen in one pilot cell) |
| E3 | Do learners find the exact optimum? | 3 learners, 2 leashes, 30 runs, seeds 10000 on | gap below 0.05 after 200 updates in at least 27 of 30 | one arm stalls |
| E4 | Best of n | n = 2 to 64 against the tilt at equal KL, 100 scorers of E1. Test of the reason: the tilt with every factor pi/pi_ref capped at n and rescaled, brought to the same KL | difference of received; the reason is named only if the cap closes at least half of the gap | the cap changes nothing |
| E5 | Win rate and order agreement along the leash | exact, scorers of E1 | descriptive | - |

Summary: mean over runs with a 95% bootstrap interval, since the values are exact averages and rare bad scorers matter; every run is drawn. The intervals cover the luck of the comparisons, not the choice of world, taste or scorers. 7.2 is rerun as a table in the data note.
Time: p3 and p4 took 13 and 8 seconds; the others were not timed. p5 and six side-by-side p6 processes were started directly, without small.sh; stage 2 uses the wrappers. One script per experiment, seeds split over processes, about a minute.
Tests to ship: list has 9,331 answers and chances sum to 1; soft values equal the list; slope identity; both gradient views; best of n sums to 1 and stays under the bound; the ended answer has no value after it; JavaScript equals Python on every lab state.

## 9. Drawings and labs

| Place | Drawing | Shows |
|---|---|---|
| 1 | The answer as a path of states with the branches not taken; under it the same answer as one dot among 9,331 | the object, both views |
| 2 | Two answers on a scale, a caller's choice as a noisy reading; three scorers that differ by a constant give the same choices | what is measured |
| 3 | Map: chance under the clerks (log) across, scorer's error up; a few dots named | right where asked |
| 4 | Tree of the hand example: reference chance, soft value, new chance on each branch; then the 25-state policy of the pool | backward values |
| 4 | Two leashes: a peg that stays (reference), a peg that is moved every step (TRPO, PPO) | which KL |
| 5 | Two curves over sqrt(KL), promise and received, all 100 runs thin | the turn |
| 6 | 2 x 2 small panels: hears / was told | two causes |
| 7 | Lines over rounds, both arms, first round visible | the dip |
| 9 | The same few answers under the tilt and best of n at equal KL, with the ceiling n | bounded factor |

**Lab 1, "Let the leash out" (section 5).** Question: when do more points stop pleasing the callers? One slider, tau_ref. Shown: the six likeliest answers with scorer's points and callers' liking, both averages, a dot on each curve, the covariance's sign as a sentence. Second control: one of five scorers from different callers (default the one of the story). Null case: a switch "score with the callers' own taste" - no turn.
**Lab 2, "Two ways to be wrong" (section 6).** Which scorer (counts / hears order), how many comparisons (100, 300, 1,000, 10,000). Fitted weights come from a shipped file, the 9,331 answers are computed live. Default: counts, 1,000. Fixture check: pilot 7.1 shows the four contrasts.
**Lab 3, "One word back" (section 4), small.** The hand tree: move tau_ref and one end score; watch V move from the leaves to the start.
**Lab 4, "Ask n times" (section 9), small.** n = 1 to 64; KL against its bound; received beside the tilt.
Each lab sentence is swept over all states by script. No prediction gates.

## 10. Practice (own worlds; answers stay in the solutions)

1. **The bus stop board (core).** First word "late" 0.7 / "on time" 0.3. After "late": nothing more 0.9 (score 0), "ten minutes" 0.1 (score 1.5); "on time" ends, score 0.6. tau_ref 0.5. Find the soft values and the chance of "late". Answer: V(late) 0.534, V(on time) 0.6, V(start) 0.555; "late" 0.671. The clerk's average (0.15 against 0.6) misleads, because the rest of the answer can be improved too.
2. **Where does it turn? (core).** Three answers, reference 0.6, 0.3, 0.1; scorer 0, 1, 2; people 0, 2, -1. Is letting the leash out a little a good idea, and where does it stop being one? Answer: covariance +0.15 at the start; with x = e^(1/tau) the turn solves 0.09 x^2 + 0.12 x - 0.36 = 0, x = 1.442, tau_ref = 2.73; received 0.500 to 0.530, then 0.414 at tau 1.
3. **A tie among three (core).** Reference 0.5, 0.3, 0.2; scores 0, 1, 1; best of 3. Answer: 0.125, 0.525, 0.35; KL 0.316 against the formula's 0.432, because of ties; largest factor 1.75, under 3.
4. **What did the raters settle? (core).** A subtitle writer. In every pair that was asked, both subtitles ended with the same sign-off word. Three rival scorers: one gives 0.5 more for that word; one pays the whole score at the first word instead of the last; one doubles all scores. Which could these comparisons tell from the original, and where would the first matter? Answer: only the third (it makes choices surer). The first is invisible in these pairs, yet it matters as soon as a policy may drop the word.
5. **Read the panel (core).** A table of a museum label writer: score up, order agreement on old pairs 0.78 and on its own new pairs 0.51, KL, length, 118 of 200 blind choices for the new version. What do you say, stop or go on? Answer: 59%, interval 52 to 66%; better than the old so far; the scorer no longer orders the present answers, so further score is no evidence; ask about these answers next.
6. **Four faults in fifteen lines (core).** KL with the sign turned; reference refreshed each round is taken by rlhf.jsx practice 11, so instead: END's log-chance left out of the sum; the answer's own reward inside its baseline; gamma 0.95 on the last reward; the fifth word treated as cut and given a value after it. Tests printed; run on faulty and repaired code.
7. **Build: change the taste (deeper, code).** Callers now dislike "yes" without a time. Refit both scorers, predict the favourite of each, then list.
Before building: search the body, labs and outputs for each answer. The body gives the constant per answer and per word (section 2); practice 4 uses other cases on purpose.

## 11. Symbols and words for rl-terms.md

| Proposed | Meaning | Why |
|---|---|---|
| tau_ref; *leash* | reward per unit of KL to the fixed reference. Large = tight | With an even reference it *is* tau_ent, and the subscript says to what. Not beta (behaviour policy), not c_pen (KL to the last policy), not nu. Table once: beta in RLHF, DPO and most papers; lambda_KL in Lambert's book; alpha in SAC's papers |
| pi_ref | the fixed reference; *the clerks* in the story | as in both published lessons |
| y; r(y), hat r(y) | whole answer; callers' liking; the *scorer's* points | hat = estimate, as in row 22. IQL's y(a) is local |
| V(prefix) | soft value with tau_ref | says "soft value to the reference" once |
| *promise* / *received* | average of hat r / of r under the policy, as gains over the clerks | as row 22 |
| *tilt*, *tilted policy* | pi_ref e^(hat r/tau_ref)/Z | DPO lesson's word |
| pi_n; *best of n* | n answers drawn, the highest scored sent | n is n-step elsewhere: say so |
| *turn* | the leash at which received stops rising | - |
| *order agreement* | share of pairs with different scores that scorer and taste order alike | - |
Clash to settle: *scorer* is used for a judge of text in dpo.jsx and grpo-rloo-kto.jsx in the same sense. "Temperature" is not used here, and one sentence says that the sampling temperature of a language model is a third thing.

## 12. Claim ledger (read 25 December 2026)

Marked T: checked in the page's own text on ar5iv or arXiv. S: read through a page reader's summary only; **must be checked in the text before it is printed**.

| Claim | Source | |
|---|---|---|
| Gold 6B reward model, proxies 3M to 3B, 100,000 synthetic comparisons with 10% held out, labels without noise; policy 1.2B in the main runs | Gao, Schulman, Hilton 2022, arXiv 2210.10760, 2.1, 3.2 | T (sizes S) |
| Curves over d = sqrt(KL): best of n d(a - b d), RL d(a - b log d); true score rises, then falls | same, 1 | T |
| KL penalty 0 except in 3.6, where it acted "akin to early stopping" on the gold score, and may be sensitive to settings | same, 2, 3.6 | T |
| Fewer than about 2,000 comparisons: near-chance loss; more data, less over-optimising | same, 3.3 | T / S |
| Preferences over clips with summed rewards; TRPO and A2C; reward position undetermined; queries by ensemble disagreement sometimes hurt; asking only at the start did poorly | Christiano et al. 2017, 1706.03741, 2.2, 3.3 | T |
| Reward only for whole summaries, episode ends at EOS, gamma 1; figure 5: first better, then worse, finally anti-correlated | Stiennon et al. 2020, 2009.01325, 3.4, 4.3 | T |
| The KL term as an entropy bonus and to keep the policy where r is valid | Ziegler et al. 2019, 1909.08593, 2 | T |
| Likert score against the KL coefficient: 0 and 2 poor, best about 0.01 to 0.02 | Ouyang et al. 2022, 2203.02155, appendix E | T |
| Earlier: KL control with a pretrained sequence model | Jaques et al., 1611.02796 | abstract |
| The tilted optimum and its reading as inference | Korbak et al. 2022, 2205.11275, 3, 4; Levine 2018, 1805.00909 | S |
| Whole answer as one action; group baseline did better than PPO in their tests, judged by GPT-4 | Ahmadian et al. 2024, 2402.14740, tables 1, 2 | T (bandit) / S (numbers) |
| Best of n: KL at most log n - (n-1)/n, not equal in general | Beirami et al. 2024, 2401.01879, theorem 3.1; Hilton and Gao, OpenAI 2022 (no point masses) | S |
| A greedy policy on a maximum likelihood reward can fail with any amount of data; pessimism; link to offline RL | Zhu, Jiao, Jordan 2023, 2301.11270, theorem 3.9 | S |
| With heavy-tailed errors a small KL does not protect | Kwa et al. 2024, 2407.14503, theorem 1, corollary 1 | S |
| KL "too weak to prevent overfitting"; chi-squared instead | Huang et al. 2024, 2407.13399 | abstract |
| DPO, IPO, SLiC over-optimise too (Pythia, TL;DR, GPT-4 as judge) | Rafailov et al. 2024, 2406.02900 | S |
| Entropy alone against a KL to the reference: unstable or over-optimised in several of their runs | 2509.20265 v2 | S |
| Answer without EOS gets -1 | Huang et al. 2024, 2403.17031 | T. They say they *suspect* Stiennon et al. did so |
| DPO's derivation | Rafailov et al. 2023, 2305.18290, 4, A.1, A.2 | S; also derived here |

Canonical reading: Lambert's RLHF Book, chapters 14 and 15 (read through summaries). It treats forward against reverse KL; one sentence here, link to the published lessons. Not found: a source for the sqrt(2 KL) line; the page calls it a short calculation of ours.
Coverage left out on purpose: ensembles, length penalties, constitutional or model feedback, process rewards, verifiable rewards (one link sentence each: PRM vs ORM; RLVR), several raters with different tastes (one sentence).

## 13. Links

**In (needed):** MDPs (states), RL contracts (ended, cut), policy gradients and GAE (baselines), PPO and TRPO (the other KL), SAC section 2 `#2-the-soft-backup`, offline RL sections 3 and 4, IQL section 6, inverse RL sections 3 and 5, model-based RL section 6, sim-to-real.
**Out:** RLHF section 3 `#3-learn-a-score-difference`, sections 6, 8, 9 for masks, clipping and the token program; DPO section 5; GRPO, RLOO & KTO; PRM vs ORM; RLVR; Goodhart's Law in RLHF & Reward Overoptimization (planned).
**Wanted back** (coordinator): one sentence each in SAC 2, inverse RL 5, offline RL 3 and RLHF 4 and 11.
**Prerequisites:** SAC (Soft Actor-Critic) & Maximum Entropy RL; Policy Gradient Methods (REINFORCE, A2C); Offline RL & Conservative Q-Learning (CQL). Not the RLHF lesson: a reader from either side can start here or there.

## 14. Limits said on the page

One question, six words, one shared taste, comparison noise of exactly the assumed form, linear scorers, a policy that can hold the optimum. No language model was trained. Numbers show how the failure works; they say nothing about how large it is in a real system.

## 15. Open questions for the reviewer

1. tau_ref and "leash": accepted? The alternative is c_ref.
2. Title 1, and the look back moved here from sim-to-real.jsx?
3. Scores as gains over the clerks: enough, or also the absolute scale in the files only?
4. Asking again (7.4) helps in four of six cells, hurts slightly in one, is not settled in one. Keep all six on the page, or three leashes for the word counter and the rest in a table?
5. E4's test of the reason (capped tilt): worth its place, or drop the reason and state only the result?
6. Section 8 ranks no learner. Is one drawing plus links enough, given rlhf.jsx's own token program?
7. Length: 11 teaching sections. If one must go, my choice is to fold 10 into 9 as a deeper part.

## Design review

25 December 2026, by an independent reviewer. **Verdict: APPROVED WITH CHANGES.** The question, world, order of ideas and exact answers are good. Changes 1 to 4 concern correctness and must be settled before the final runs.

### What was recomputed

Own programs, written from the text of section 4 without the pilot code (`<scratchpad>/rlhfrl/review/`: `w.py`, `a.py` to `d.py`), own seeds.

| Check | Result |
|---|---|
| World | 9,331 answers, chances sum to 1, clerks 1.360, repeats 5.3%, best 3.3: agree |
| Whole-answer optimum | J* - J = tau_ref KL(pi, pi*) for a random policy, to 1e-15 |
| Soft value of a prefix; KL as a sum over words | equal to the list, to 1e-14 |
| Slope = covariance of taste and scorer | equal to finite differences at four leashes |
| DPO in the same family | largest gap 1e-8 |
| Table 7.1 (100 runs; 60 runs wherever 10,000 comparisons are used) | agrees within the luck of the seeds: counts 1.36, 1.68, 1.78, 1.81, 1.82, 1.70, 1.26, -0.25, -1.45; rise and fall 100 of 100; order with 10,000 ends at 2.96 |
| Best of n and its KL | agree |
| Not recomputed | the learners (7.5), table 7.2, win rates |

Practice 1, 2, 3 and 5 were checked by hand and are right.

### Required changes

1. **"Cannot hear order" is not the cause of the fall.** The two scorers differ in four things at once: repeats, presence, pairs and length. Reviewer's pilot, 1,000 and 10,000 comparisons, share of runs that rise and fall (100 and 60 runs):

   | Scorer | 1,000 | 10,000 | received at 0.1 (10,000) |
   |---|---:|---:|---:|
   | counts words | 1.00 | 1.00 | -1.68 |
   | counts words + one number for repeats (hears NO order) | 0.15 | 0.03 | 2.72 |
   | counts words + pairs | 0.40 | 0.00 | 2.81 |
   | presence, repeats, length, no pairs | 0.83 | 1.00 | 1.65 |
   | hears order (as designed) | 0.38 | 0.03 | 2.96 |

   One extra number, without any order, removes almost every fall. So the word counter falls mainly because it pays again for a word said twice. Hearing pairs also adds height. Do: add *counts words and repeats* as a third scorer to E1, to section 6 and to lab 2. Success at 10,000: at most 10 of 100 fall. Rewrite "How honest is the failure?": the author expected trouble from order, and the trouble came from repeats. Name no single feature as the cause beyond what these arms separate. Rename *hears order* to *hears more* or list what it hears; say that it still cannot represent the taste exactly ("yes or open, and not closed" is no sum), which is why it ends at 2.97 and not 3.28.

2. **"With an even reference this is SAC's goal up to a constant" is false word by word.** It holds for an even chance over the 9,331 whole answers. An even chance over the seven next moves costs tau_ref log 7 per decision, and answers have 1 to 5 decisions. At tau_ref 1, on one scorer, the first gives answers of 4.8 words on average, the second 3.5. Section 2 of the same page teaches that a constant per word is not harmless. Use the bridge that is always exact: J = E[r_hat + tau_ref log pi_ref] + tau_ref H(pi). It is SAC with tau_ent = tau_ref and a reward that also pays tau_ref log pi_ref(word | prefix) at each word. Levine's tutorial makes the same step (the action prior can be moved into the reward). Label the line of 7.3 "an even chance for every next word", not "SAC's leash".

3. **Section 7 needs another kind of new comparison.** "From the present policy" against "more from the clerks" cannot show that it matters *where the policy stands*: any other answers might do. Reviewer's pilot, 40 runs, received after five rounds:

   | Scorer, tau_ref | clerks | policy | even draw over all answers | half clerks, half policy |
   |---|---:|---:|---:|---:|
   | counts, 0.5 | 1.83 | 1.90 | 1.67 | 1.90 |
   | counts, 0.25 | 1.34 | 1.93 | 1.66 | 1.98 |
   | counts, 0.1 | -1.61 | -0.32 | **1.26** | **1.56** |
   | order, 0.5 | 2.52 | 2.46 | 2.41 | 2.45 |
   | order, 0.25 | 2.80 | 2.83 | 2.72 | 2.72 |
   | order, 0.1 | 2.76 | 3.07 | 2.94 | 3.05 |

   With the word counter on the loosest leash, asking only the present policy's pairs is the worst of the three new kinds. Add both arms to E2. Outcome 7, and the clause "ask people again about the answers you now give" in the one-sentence answer, are written after the final runs and claim no more than the four arms show.

4. **"Order agreement" as defined cannot be observed.** It compares the scorer with the callers' noise-free taste. Section 11 lists it as an instrument. What can be measured is how often the scorer names the answer a caller then *chooses*, and noise pulls that towards 0.5. Compute this second number exactly in E5 (weight each pair by sigma), use it alone in section 11, and give the two different names. Then ask the question the finale needs: at which leash does it cross 0.5, and at which does the received reward turn? Your pilot (0.52 at 0.5, 0.40 at 0.35) suggests that they lie close together. If so, this answers "when should we have stopped?" with something a real team can measure. State it for this world only.

5. **E4: define the cap.** Cap at n and rescale lets factors exceed n (average largest factor 17 for n = 8), and then closes only 0.48 and 0.39 of the gap at n = 8 and 16. Use the exact optimum under both limits: pi(y) = pi_ref(y) min(n, e^((r_hat(y) - v)/tau)), v set so that the sum is 1, tau set to the same KL. That closed 0.98, 0.93, 0.91 and 0.75 for n = 4, 8, 16, 64. At equal KL and ceiling the capped policy also scores almost what best of n scores, so little room was left for another result. Write "the ceiling is enough to explain most of it", in one or two sentences. At n = 4 the plain tilt at the same KL makes some answer about 5,000 times as likely (mean over 40 scorers): a good number for the drawing.

6. **Ten teaching sections, not eleven.** Merge 9 and 10 as "Two ways without training by trial": best of n first (core), then the same optimum from the comparisons alone (deeper). Section 8 stays short. First-pass route: 1 to 7, the first half of 9, and 10 (report). Give sections 2 and 3 no drawing that RLHF section 3 already has (score difference, sigmoid, shift of all scores): the three shifted scorers become one sentence and a link, and the drawing in 2 shows what is new, a constant per word changing the winner between a short and a long answer.

7. **The derivation in section 4 is published twice** (RLHF 4, DPO 5). Give the rewriting of change 2, the result, and links. Spend the space on the prefix value and the tree.

8. **Statements to correct.** (a) Opening: the sentence is the likeliest answer at 0.1 for 44 of 100 word counters in the reviewer's runs; "until" five times is the *scorer's favourite* in 93. Keep the two apart. (b) The switch "score with the callers' own taste" cannot turn, since the covariance of a thing with itself is never negative; call it a check, not a finding. (c) "It never falls" and "turns where it is 0": the covariance may change sign more than once in general; say "here once". (d) E1's thresholds were set after 100 of 100 in the pilot: the page calls the final run a repeat on fresh callers. (e) E3: print the gap at the start beside 0.05, otherwise the mark has no size.

9. **Practice.** 5 must not be answered by section 11: the pool itself has a leash with a win rate above one half and an agreement below it. Either leave that conflict undiscussed in the body or change the exercise. 6(gamma) and 6(fifth word) are said in section 1; keep them, but let the tests, not the prose, expose them. 7 must include the third scorer.

10. **Symbols.** x = 1/tau_ref: write 1/tau_ref (x is taken in rows 4 and 26). F and F^- : write P_<=(y) and P_<(y) (F is the Fisher matrix); m is their difference and needs no letter. Z: do not use it; write V. Weights of a scorer: psi, as in row 26, not w. The rest as proposed.

### Claims read in the papers' own text

Read by the reviewer on 25 December. "S" marks that can now go to "T" with the wording given here:

- **Zhu, Jiao, Jordan, theorem 3.9**: one linear bandit with four actions and one way of sampling, in which the greedy policy loses at least 0.1 on average for every n > 1. The deciding pair is asked **once**, whatever n is. So not "with any amount of data" but "when the pair that matters is asked once, however many others are asked". The paper does name CQL and IQL as routes to caution.
- **Kwa et al.**: theorem 1 is an existence statement (some policy with a high score and a tiny KL). They also prove that light-tailed error, independent of the true value, is harmless, and found open reward models *consistent with light tails*. Print both halves. Our finite list has no tails at all: say so, or leave the paper to the Goodhart lesson. Recommended: leave it out.
- **Rafailov et al. 2024**: Pythia, TL;DR, GPT-4 as judge; all three methods get worse at larger KL, but the 6.9B model with IPO showed "little to no" over-optimising. Not "all, always".
- **Çağatan and Akgün, 2509.20265**: now version 3 (29 April 2026). Entropy alone often unstable or over-optimised; not in every configuration.
- **Korbak et al. 2022**: KL-regularised RL as variational inference; without the KL the optimum collapses. As claimed.
- **Rafailov et al. 2023**: section 4, equations 4 to 6, appendices A.1, A.2. As claimed. They themselves ask whether over-optimising appears in DPO.
- **Beirami et al., theorem 3.1**: as claimed, any n; near equality when n times the answer's chance is small.
- **Gao et al.**: 6B gold model, proxies 3M to 3B, 100,000 comparisons less 10%, labels without noise, 1.2B policy, near-chance below about 2,000: all found. Add that their KL penalty gave a *larger* gap between proxy and gold score, and that they warn against comparing methods by KL alone. Section 9 compares at equal KL, so that warning belongs there.
- **Christiano et al.**: as claimed. Their offline arm failed because the visited states moved; that is the source for section 7.
- **Ouyang et al.**: appendix E.7, figure 36: 0 and 2 poor, best around 0.01 to 0.02. As claimed. **Stiennon et al.**: figure 5 is as claimed. **Ziegler et al.**: as claimed.
- **Ahmadian et al.**: REINFORCE ahead of PPO by 3.2 to 20.3% in win rate, in their pairings, with GPT-4 as judge. **Huang et al. 2024**: the -1 is a procedure they describe; that Stiennon et al. did it is their guess.

Not opened by the reviewer: Hilton and Gao (OpenAI, 2022) and the RLHF Book chapters. 2407.13399 and 1611.02796 were read as abstracts only.

### Answers to the open questions

1. **tau_ref and "leash": accepted.** The best policy is an exponential of r_hat/tau_ref, as in row 17. c_ref would hide that. The row "with an even reference it is tau_ent" is replaced by change 2. Say once: large tau_ref = short leash; sharpness c_adv of row 24 is 1/tau_ref.
2. **Title 1: accepted.** The look back moves here (wording below).
3. **Gains over the clerks on the page; absolute scale in the files.** The data note gives the one number that joins them, 1.360.
4. **All six cells stay, in one table with four arms.** The drawing shows the word counter at 0.25 and 0.1, first round included.
5. **Keep E4's test**, defined as in change 5, in two sentences.
6. **Yes:** one drawing (gap to the known best and received reward along the way) and links. This world ranks no learner. The drawing earns its place by showing stopping early against arriving.
7. **Ten sections** (change 6).
8. No question 8 is written in section 15. If one was meant, send it.

### The two endings

**This lesson, last paragraph but one** (keep the author's idea, take over the four questions):

> "Look back once over the whole subject. It began with a courier and a map on which every reward was written down before the first step. Then one given thing after another was taken away: the map, the freedom to try, the simulator that tells the truth. Each had to be estimated, and each estimate was wrong somewhere. Here the last given thing went too, the reward itself. So the questions that served you all the way serve you here. What does the reward leave out? Which cases did the data never show? How many separate runs stand behind the number? Where does the policy go that trusts it, and who still checks there?"

Then: "Now change what the callers like in `phone.py`. Say which answer each scorer will come to love, and run it."

**sim-to-real.jsx, last paragraph** (stands on its own in every module; replaces the paragraph that begins "If you have followed the lessons"):

> "A good next step is a small task of your own. Write down its states, rewards and endings, and list what your simulator promises about them. Beat a simple rule by hand before you trust a learner, and decide before the first real trial what would make you stop."

### Storyline

One question runs from the opening to the end, and each bridge is a real question. With change 4 the last section answers both halves of the opening, "what went wrong" and "when should we have stopped", and the lesson becomes a proper finale. Overlap with the published lessons is handled well once changes 6 and 7 are made.

## Stage 2: how the review was settled, and the final plan (written before the final runs, 25 December 2026)

Own checks with the shipped `phone.py`, pilot seeds 20000 to 22039 (never used again):

1. **Third scorer: added, but the reviewer's conclusion does not hold as worded.** Both of us let the leash out only to 0.1. The favourite of *words and repeats* is "yes open until welcome" (60 of 60 at 10,000), worth 1.80, while its best leash gives 2.79. Let out all the way, it falls in 60 of 60 runs at 10,000 comparisons and in 77% at 1,000. The missing number changes **where** the turn comes (leash about 0.5 against about 0.12) and **how deep** the fall goes (to -5.5 against 1.8), not whether it comes. *Hears more* with 10,000 comparisons: 0 of 60. Therefore the curves now go on to 0.01 and to "no leash" (the favourite; ties shared as the reference shares them), and "rise and fall" compares the peak with the value at **no leash**. The count at 0.1 is reported beside it. This change was made after a pilot and is said so in the data note and on the page.
   *No pairs* (present, repeated, length; it contains every number of *words and repeats*) turns earlier than *words and repeats* (0.33 against 0.12). So more numbers are not safer by themselves. It stays as a fourth row of the table; no cause is named.
2. **SAC bridge:** rewritten with the exact form. Checked: an even chance for every next word gives 3.4 words on average at leash 1, an even chance over answers 4.8.
3. **Four arms:** the reviewer's table is confirmed (40 runs). E2 runs all four.
4. **Two agreements:** computed exactly. The agreement with choices crosses one half close to the turn for all four scorers: stopping at the crossing costs 0.003 to 0.06 of received reward on average against the best leash (pilot).
5. **Cap:** confirmed, closes 0.97, 0.93, 0.91, 0.72 of the gap at n = 4, 8, 16, 64.

**Final runs, seeds never used before.**
- **E1** `leash.py`: 4 scorers x 1,000 and 10,000 comparisons, 100 scorers each, seeds 8000 to 8099. Success: *words*, *words and repeats* fall in at least 90 of 100 at 10,000; *hears more* in at most 10. The page calls it a repeat with fresh callers.
- **E5**, from the same runs: win rate, both agreements, crossing and turn on 113 leashes from 5 to 0.01. Rule tested with noise: start at 5, let out one notch at a time, ask m callers about pairs of the present policy, stop at the first notch where fewer than half agree and send the notch before. m = 100, 300, 1,000. Compared with the best leash and with never stopping.
- **E2** `ask_again.py`: 4 arms, 2 scorers, 3 leashes, 100 sets of runs, seeds 9000 to 9099, five rounds of 300.
- **E3** `learners.py`: 3 learners, 2 leashes, 30 runs, seeds 10000 to 10029; step sizes chosen on seeds 3000 to 3009. Success: gap below 0.05 after 200 updates in 27 of 30.
- **E4** `best_of_n.py`: n = 2, 4, 8, 16, 32, 64 on the 100 word counters of E1.
- **Choices varied** `choices.py`: even share 0.005 to 0.1, pull 0.1 to 10, three scorers, 30 runs each, seeds 11000 to 11029.
The story's scorer is seed 8000, whatever it says.

**Sources.** Read in the text on 25 December: Hilton and Gao (OpenAI, 13 April 2022); RLHF Book, chapters on over-optimization and regularization (parts named in the claim ledger). Left out: 2407.13399, 1611.02796, Kwa et al.

## Outcomes of the final runs (25 December 2026)

Gains over the clerks. All numbers: `public/learn-code/reward-models/tables.stdout.txt`; `check_claims.py` compares them with the page.

| Plan | Result |
|---|---|
| E1, mark: *words*, *words and repeats* fall in >= 90 of 100 at 10,000 | 100 and 100: met |
| E1, mark: *hears more* falls in <= 10 of 100 at 10,000 | 10: met with nothing to spare, and the page says so |
| E5, does agreement with choices cross one half near the turn? | yes where it crosses: stopping there costs 0.005 to 0.061 on average (a crossing counts below 0.499, so that rounding cannot move it). It never crosses in 25, 6, 41 and 74 of 100 runs for *words and repeats* 1,000, *present, repeated, length* 1,000, *hears more* 1,000 and 10,000 |
| E5, the rule with 100 real choices at each notch | no better than a fixed leash of 0.5 for the word counter (0.46 against 0.47), much better for two others, about equal for the third scorer; stops too soon for *hears more* 10,000 (1.47 against 1.55); costs 638 to 974 choices |
| E2, four arms | no arm wins everywhere. Half and half is within 0.09 of the best in all six rows; the other three fall behind by 0.31 to 3.30 somewhere. Its first round at leash 0.1 is the worst of all (-5.39) |
| E3, gap < 0.05 in >= 27 of 30 | 30, 30, 30 and 29, 30, 29: met |
| E4 | best of n ahead of the tilt at equal KL for every n from 2 to 64 |

**Added after closure round 1, not planned beforehand.** `lengths.py`, seeds 8000 to 8099: a separate number for each length lowers the best received gain by 0.35 and 0.37 (*present, repeated*) and by 0.40 and 0.44 (*words and repeats*) with 1,000 and 10,000 comparisons; one number for length by less than 0.01. `ask_again.py`, word counter at leash 0.1, seeds 9100 to 9299: policy arm -1.20 (-1.50 to -0.91) beside -1.00 (-1.42 to -0.62).

**Changed after the design.** (1) The one-sentence answer no longer says "ask again about the answers you now give", since that arm alone fails on the loosest leash; it says when to stop and that this needs new choices.
(2) "One extra number removes almost every fall" (design review, change 1) is not on the page: it is true at leash 0.1 (15 and 5 of 100) and false without a leash (75 and 100). The page says that the number moves the turn and softens the fall.
(3) Practice 5 has two versions to compare. Practice 6 has four faults; the fifth word treated as cut was dropped. (4) A fourth scorer, *present, repeated, length*, stays in the table and the drawing as a warning that more numbers are not always safer.
(5) In the story's scorer the likeliest answer at leash 0.1 and the favourite are the same ("until" five times), so the opening uses that sentence.

**Sources.** Not opened or read as abstracts only, therefore not on the page: 2407.13399, 1611.02796, Kwa et al., 2509.20265 (entropy alone).
