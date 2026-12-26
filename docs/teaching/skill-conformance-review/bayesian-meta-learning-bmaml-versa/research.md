# Bayesian Meta-Learning (BMAML, VERSA): research and design (stage 1)

Row M37. Id `bayesian-meta-learning-bmaml-versa`, section "Uncertainty, Theory & Open Problems", level advanced. Short name `bayes-meta`. Sources read 25 December 2026. Nothing but this file has been added to the repository. Pilot programs and texts: scratchpad folder `bayes-meta/` (`w.py`, `p1.py` to `p6.py`, outputs `q1.txt`, `q2.txt`, `q5.txt`, `q6.txt`).

## 1. The reader's question and its answer

**Question.** After two or three examples of a new task, how sure should the learner be, and where does that sureness come from?

**Answer in plain words.** It should be as sure as the past tasks allow. The examples alone cannot say it: three readings that happen to agree look the same whether the habit is known well or badly. Past tasks show two things, how much tasks differ from each other and how much examples of one task wobble. Together these give a range of habits that still fit, and that range must be carried into the prediction. A single adapted answer throws the range away. Whether a stated range is honest cannot be read off one task. It is checked over many tasks: how often the truth fell inside (coverage), how wide the ranges were, and one score that weighs both (log score). It must also be checked inside groups, because a method can be right on the total and wrong for exactly the unclear cases.

**After reading, the learner can**

1. work out the belief about a new task from two spreads and a few readings, and the range for a prediction;
2. say why one adapted answer is overconfident, and by how much, in a world that can be computed;
3. say when a MAML answer is the middle of a Bayes belief, and what it leaves out even then;
4. move a few particles by hand, and say what the push does and what few particles miss;
5. explain what a network that outputs a distribution is trained on, and what limits it;
6. check a set of stated ranges with coverage, width and log score, in total and by group;
7. name the case in which the past makes the learner sure and wrong.

**Prerequisites (exact titles).** Meta-Learning Problem Formulation; MAML (Model-Agnostic Meta-Learning); Bayesian Inference & Conjugate Priors. The page repeats in one or two sentences everything it needs from them. Helpful, not needed: Calibration & Conformal Prediction; Ensemble Methods & Stacking.

**Short route.** Sections 1 to 8. Parts marked "Deeper" can be skipped; nothing later on the short route uses them.

## 2. What is taught elsewhere, reminded here, new here

| Idea | Owner | Here |
| --- | --- | --- |
| Two spreads, K_0, pull toward the family, one learned step = that mix | Meta-Learning Problem Formulation | One-sentence reminder with the number 3/4. That lesson treats the answer only; its width is never treated there |
| Inner and outer loop, second derivatives, learned-curve rival | MAML | Reminder: start and step. No gradient derivation again |
| Bell prior + known noise, precision adding, predictive variance v+σ², unknown noise and the Student curve, one-case credible interval against repeated coverage | Bayesian Inference & Conjugate Priors | Used with one worked line and a link. That lesson says hierarchical models need their own treatment and fixes its prior by hand. **New here: the prior is measured from past tasks** |
| Reliability of class probabilities, temperature, conformal sets, marginal against grouped coverage | Calibration & Conformal Prediction | Linked. New here: ranges for a number when each task gives one check, and the grouping is by what the few examples show. Conformal is named as the repair of the total, which does not by itself repair the group |
| Band around a curve | Gaussian Processes (GP) | One link in the closing part |
| Averaging members, ambiguity identity | Ensemble Methods & Stacking | Ensemble as a rival. New: members trained on the same past agree about the start, so their disagreement measures doubt about the **prior**, not doubt about the **task** |
| KL-regularised approximate posterior | Variational Inference | Deeper: one paragraph on what VERSA leaves out |
| Prior and posterior as prices, bounds | PAC-Bayes Bounds for Meta-Learning (closing review) | Link: there a prior sets prices, here it is a belief that can be right or wrong. No bound here. "One task, one vote" is reused in one sentence |
| Networks that read a set and answer with a bell; latent versions | Conditional Neural Processes (CNP) & Neural Processes (planned) | VERSA here writes a belief over the **task's parameters**; there the network writes the prediction itself. One paragraph and a link, no set-encoder teaching |
| Implicit gradients, proximal inner problem | Implicit MAML & iMAML | Link at "pull written into the loss" |
| Meta-overfitting | Meta-Overfitting & When Meta-Learning Helps | Link: few past tasks |

Share, split or link: no published lesson holds the three owned pieces (prior from past tasks with its own doubt, the MAML reading with conditions, few-shot honesty), so a separate lesson is right.

## 3. The world: a clock repair shop

A customer brings a clock at noon. The shop has three days of readings: it gained 2, 3 and 4 minutes. The customer will be away for **30 days** and asks how far off the clock will be on return. Each clock has a **habit** φ_i^* (minutes gained per day); each day adds its own wobble. The shop's book holds past clocks: three readings each, and how far off each one was after its next 30 days.

- Habit: φ_i^* ~ N(μ, σ_task²), μ = 0, σ_task = 2.
- Reading: habit + N(0, σ²), σ = 2. So K_0 = σ²/σ_task² = 1.
- Hidden result: y = 30 φ_i^* + N(0, 30σ²).
- **Second book** (sections 5 to 7): two makers, equally common. Habits are ±1.92 with spread 0.56 inside a maker. Total spread is again 2.00 (1.92² + 0.56² = 4.00), so mean, spread, moments prior, best straight-line rule and MAML's answer are all the same as in the first book. Only the shape differs.

Why 30 days and not tomorrow. Tomorrow is mostly wobble, and a point answer looks nearly honest there (92.0% where 95% is promised). Over 30 days the daily wobble partly cancels (sum grows like √30) while an error in the habit is multiplied by 30. The question "how well do you know this task?" then decides the answer. The page shows all three: 1 day 92.0%, 7 days 76.3%, 30 days 49.9% (exact). This is stated openly: the overconfidence is large because the prediction leans on the habit.

A clock shop is not among the taken worlds in `sm-terms.md`.

## 4. Statements and derivations, with their conditions

**S1. Belief about one clock.** With m = mean of K readings, w = K/(K+K_0): φ | readings ~ N(μ + w(m−μ), (1−w)σ_task²). For 2, 3, 4: middle 2.25, variance 1. Conditions: bell family, bell wobble, both spreads known, readings independent given the habit, new clock from the same family.

**S2. Range for the month.** y | readings ~ N(30·2.25, 900·1 + 30·4) = N(67.5, 1020), 95% range 4.9 to 130.1. Doubt about the habit gives 900 of the 1020.

**S3. A point answer.** Putting φ = 2.25 in as if known leaves variance 120: range 46.0 to 89.0. True error variance is 1020, so coverage = 2Φ(1.96·√(120/1020)) − 1 = 49.9%. Expected log score −7.56 against −4.88.

**S4. Averaged over clocks, not for each clock.** The exact rule covers 95% over clocks drawn from the family. For a clock whose own habit is 0, 2, 4, 6 it covers 97.4, 95.1, 87.6, 73.4%. Clocks beyond ±4 are 4.6% of the family. Source for the general statement: Hoff 2022, "Coverage Properties of Empirical Bayes Intervals" (arXiv 2203.02569, sections 2, 3).

**S5. Prior from the book.** σ² = average of the within-clock variances; μ = mean of the clock means; σ_task² = variance of the clock means − σ²/K, cut at 0. Condition: at least two readings per clock and at least two clocks. Using these as if exact ("plug-in") ignores their own doubt. Averaging over priors that fit the book (flat over μ and over σ_task on a grid from 0.01 to 12; σ taken as known) repairs most of it.

**S6. MAML as the middle.** One number per task, squared loss, one step: φ = θ + α(m − θ), where α is the share of the way moved. The best start and step for the squared error on the hidden result are θ = μ, α = K/(K+K_0). So the trained MAML answer **equals the middle of the exact belief** (bell family). It holds for a family with any shape only as the best straight line.
   General statement, Grant et al. 2018, sections 3.1 and 3.2: for a linear model with squared error, k gradient steps from θ solve min ‖y−Xφ‖² + ‖θ−φ‖²_Q, the MAP answer under a bell prior with middle θ and covariance Q; Q depends on step size, number of steps and on XᵀX. For a non-linear model the paper says the point is not necessarily the global mode of a posterior; it can be read as the mode of an *implicit* posterior.
   **Three conditions the page states and shows:**
   a. *Straight-line model, squared error, bell wobble.*
   b. *The prior is implied, and it moves with the support set.* With the mean loss and a fixed share α, the implied prior variance is σ_task² = σ² α/(K(1−α)). For α = 3/4 this is 3σ² at K=1, σ² at K=3, 0.3σ² at K=10: one step size stands for three different beliefs. With inputs, y = φx: one summed-loss step of size a has trust aΣx², so the implied σ_task²/σ² = a/(1 − aΣx²); it depends on the inputs, and if aΣx² ≥ 1 no prior matches.
   c. *Only the middle survives.* Families (σ, σ_task) = (2, 2) and (0.2, 0.2) give the same θ and the same α = 3/4, so the same answer 67.5 to readings 2, 3, 4. The honest standard deviations for the month are 31.9 and 3.2 minutes. Squared error contains nothing that separates them.

**S7. A point answer plus its measured misses.** Fit the line on the book, take the spread of its misses, use it as one width. In the first book with K always 3 this **is** the exact answer (the belief's width does not depend on the readings). It fails when the width should differ between tasks: K mixed over 1, 3, 10 gives 86.7, 96.1, 99.8% where 95% is promised; second book, see section 6. This rival must stand on the page. The honest claim is "training on squared error does not give you the width", not "a point method can never have one".

**S8. Two makers.** Belief = two bells; each is updated by S1 with its own centre, and the weights are proportional to prior share times how well that maker explains m. Readings −1, 0, 1 (mean 0): weights 1/2, 1/2, middles ±46.6 minutes, spread 18.7 each. The chance that the clock is off by less than 20 minutes is 7.7%, although the single best answer is 0. Readings 2, 3, 4: weight 0.999 on the gaining maker, 95% range 26.9 to 100.4, narrower than the bell's 4.9 to 130.1.

**S9. Particles.** SVGD (Liu and Wang 2016, eq. for the update and section on the kernel): each particle moves by the average over particles of k·(slope of the log belief) + (push away). With one particle the update is plain gradient ascent, so the result is a single best answer (condition: ∇k(x,x) = 0, true for the bell-shaped kernel). BMAML (Yoon et al. 2018): the learned starting particles take the place of MAML's start; a few SVGD steps are the inner loop. Two outer losses: the score of the particle average on held-out data (the authors warn it may still overfit), and the "chaser" loss, the distance between the particles after n steps on the support and after s further steps that also see the query data, with no gradient through the leader.

**S10. A network that answers with a belief.** VERSA (Gordon et al. 2019): maximise the average log of ∫p(ỹ|ψ)q(ψ|D)dψ on held-out points. This is the same as minimising the expected KL from the true to the stated prediction. If q can take the needed shape and training reaches the **global** optimum, the prediction is recovered; the belief over ψ is recovered as well only if parameters are identifiable. Never writes a prior down. The paper's own first test (section 5.1) is a bell mean varying across tasks, 250 tasks, 5 or 10 examples: close to this shop.

**S11. Log score.** The score is the log of the density given to what happened. Its average is highest only for the true distribution ("strictly proper"; Waghmare and Ziegel, arXiv 2504.01781, Example 5, crediting Good 1952; they use the opposite sign). Page convention: higher is better, minutes are the unit, only differences matter. A gap of 0.1 means about 10% more density on average for what happened (geometric mean).

**S12. Another maker.** The rule stays the same, but new clocks have centre s instead of 0. K=3 coverage for s = 0, 2, 4, 6, 8: 95.0, 92.4, 84.4, 70.9, 53.2%. K=10: 95.0, 94.2, 91.9, 87.9, 82.2%. The stated width does not change at all, so nothing in the answer warns. Warning available before any result: is m plausible under N(μ, σ_task² + σ²/K)? For K=3 its spread is 2.31.

## 5. The story

| # | Section | Need it answers | Bridge to the next |
| --- | --- | --- | --- |
| 1 | Three readings that agree. Two doubts: the habit and the days. The customer wants a range | The opening case. What "95% sure" would mean: over many clocks, 95 of 100 land inside | Three readings cannot tell what else the habit could be. The book can |
| 2 | The book of past clocks. Two spreads by plain moments, bell before, bell after, range for the month (S1, S2). Lab 1 | Where sureness comes from | We have a range. Is it honest? Play it back on clocks whose month is known |
| 3 | Is it honest? Coverage, then width (always "−1000 to 1000" also covers), then log score. Point answer 49.9%, own readings alone, exact, moments prior from 5, 20, 100 clocks. A small book is itself a doubt | The checking tools, and the first overconfidence number | The point answer did badly. But that is what MAML gives. What is it in this picture? |
| 4 | One adapted answer (S6, S7). Two books, same answer, ten times different sureness. The measured-misses repair works when all clocks are alike in width | MAML's reading and its conditions | One width for all clocks is fine only if every clock is equally unclear. The shop now sells two makes |
| 5 | Two makers (S8). Readings around zero: one answer sits where almost no clock is. Coverage in total 95%, for the unclear clocks 84% | Shape matters; groups matter | The belief has two bumps. How can a gradient learner hold two bumps? Keep several answers |
| 6 | Several answers that push apart: particles, one step by hand, no push = collapse on the true slope (84% against 94 to 96%). Then learned starts (BMAML) and the warning: particles are only as good as the slope they climb. Beside: independent ensemble | BMAML | It must be moved for each new clock and we wrote the slope ourselves. Could a network read the readings and write the belief at once? |
| 7 | A network that writes its belief (VERSA). Trained on the log score, so honesty is what it is graded on; its limit is the shape it may write | VERSA | Now all answers can be laid side by side |
| 8 | All answers on the same clocks: total, unclear group, book size. Then another maker's clocks: sure and wrong (S12). What to tell the customer | Checking and limits; closes the opening | end |

Deeper, skippable: (D1) a book of four clocks: averaging over priors; (D2) coverage for one given clock (S4); (D3) steps, inputs and the implied prior (S6b); (D4) the chaser loss; (D5) what papers report, dated table; (D6) what VERSA leaves out compared with variational inference.

**Opening paragraph (draft).** "A customer puts an old clock on the counter. You test it for three days and it gains 2, 3 and 4 minutes. The customer is leaving for a month and asks one thing: how far off will it be when I come back? Three minutes a day makes ninety minutes. But how sure are you? Three readings are few, and they would look just as tidy if the clock's real habit were one minute a day, or four."

## 6. Pilots (design only; seeds 1, 2 and fixed test sets; not page numbers)

All scores are average log scores of the 30-day result, higher is better. K = 3. "Unclear" = mean of the three readings within 0.7 of zero (about 14 to 15% of clocks in the second book).

**6.1 First book, exact (p3, p4), confirmed by 20,000 simulated clocks (p1).**

| Answer | Covers (95% promised) | Mean width, minutes | Log score |
| --- | --- | --- | --- |
| Three readings alone, own mean ± own spread | 38% | 38 | −156 (mean ruined by a few clocks; median −7.0) |
| Three readings alone, done properly (Student curve) | 95% | 277 | −5.27 |
| One adapted point + daily wobble | 49.9% | 43 | −7.56 |
| Book only, no readings | 95% | 239 | −5.52 |
| Belief (exact) | 95% | 125 | −4.88 |

The second row matters for honesty: three readings *can* give an honest range with no past at all. It is more than twice as wide. **What the past buys is not honesty but a narrower honest range.** The page says it this way.

**6.2 Size of the book (p3, first book; 2,000 shops for N_task < 100, else 500).** Coverage plug-in / averaged prior: N_task = 4: 75.3 / 90.7; 5: 79.9 / 92.2; 10: 88.5 / 93.3; 20: 93.2 / 94.1; 50: 94.1 / 94.4; 100: 95.0 / 95.4. In 14% of the shops with four clocks the moments say "no spread between clocks at all". From about 50 clocks the difference no longer matters.

**6.3 Main pilot, second book, 1000 past clocks, seed 1 (seed 2, total score only, in brackets).** 1,500 test clocks, 204 unclear.

| Answer | Total cover | Unclear cover | Width | Log score | Unclear score |
| --- | --- | --- | --- | --- | --- |
| Exact, two makers | 95.1% | 93.1% | 100 | −4.480 (−4.465) | −4.92 |
| Bell from two spreads | 95.7% | 82.4% | 125 | −4.856 (−4.847) | −5.52 |
| Two bells by EM | 94.5% | 93.1% | 98 | −4.482 (−4.556) | −4.93 |
| One adapted point | 50.3% | 13.2% | 43 | −7.377 (−7.227) | −12.98 |
| Five answers from resampled books | 50.7% | 13.7% | 43 | −7.326 (−7.218) | −12.91 |
| Network, writes one bell | 96.1% | 98.0% | 104 | −4.603 (−4.589) | −5.25 |
| Network, writes two bells | 95.7% | 95.6% | 100 | −4.508 (−4.481) | −5.00 |

With 20,000 clocks (p4) the best straight line with one measured width covers 95.1% in total and 83.6% of the unclear clocks; even the exact best *curve* with one measured width covers 93.8% in total and 74.6% of the unclear.

What it shows. (a) The effect the page needs is large and does not depend on training: totals look right while the unclear group is served badly. (b) The ensemble is as overconfident as one answer: its members learned the same start and step from nearly the same book. (c) The networks were never told that there are two makers. (d) A one-bell network covers the unclear group by widening; its score there stays behind because the empty middle gets most of the density.

**With 100 past clocks (seed 1):** network one bell 83.4% / two bells 86.5% total cover, 63.7 / 68.6% unclear, scores −5.06 / −4.86; bell from two spreads 96.0%, −4.86; EM collapses its two bells to spreads of 0.05 (77.8%, −5.46). Here the plain moments are safest. The page must show this.

**First book, 1000 past clocks (null case):** all width-carrying answers tie (−4.86 to −4.87); the network has nothing to gain.

**6.4 Particles.** Three versions were tried; each is reported.

| Version, five particles, second book, 1000 past clocks | Total cover | Unclear cover | Log score, seed 1 / seed 2 |
| --- | --- | --- | --- |
| Pull from the two spreads, learned starts and step, three steps, no extra width | 92.6% | 79.9% | −4.984 / −4.936 |
| same, ten particles | 96.5% | 88.2% | −4.867 / not run |
| same five, moved on for nine steps instead of three | 84.2% | 51.0% | −5.120 / −5.053 |
| starts trained by our chaser loss, one setting | 37.5% | 32.4% | −9.021 / −7.858 |
| Best form: pull strength and one extra width learned too, **with push** | 95.2% | 83.3% | −4.772 / −4.852 |
| Best form, shared slope, **no push** | 95.7% | 81.9% | −4.861 / −4.839 |
| Best form, five separate answers, no push | 96.0% | 83.8% | −4.856 / −4.850 |
| One answer + learned extra width | 95.8% | 83.3% | −4.856 / not run |

- One answer with a learned extra width already equals the bell from two spreads. This is statement S7 again.
- Separate answers add nothing: along a bell's slope every step is a straight line, so all of them move alike (C).
- The push gained 0.08 on seed 1 and lost 0.01 on seed 2. **No page claim may rest on "the push helps" in this trained form.** Three times the steps (seed 1): with push −4.751, without −4.856.
- The reason is worth teaching: particles are only as good as the slope they climb. The slope here comes from *one bell*, so more steps bring them to the wrong belief. A learned start helps only while few steps are taken.
- In a network the slope is not straight, so this explanation does not carry over to BMAML's own experiments. The page states this limit.
- Our chaser loss drew the starts together (−1.3 to −0.1 at seed 1). A likely reason, not tested: the leader has seen the month result, so all its particles sit near the true habit. One setting only; the page either tunes it properly or leaves the number out.

**Particles climbing the true two-maker belief (p6; no training, starts at evenly spaced points of the family, 1,500 clocks, 247 unclear).**

| Particles, steps | Total cover, push / no push | Unclear cover, push / no push | Log score, push / no push |
| --- | --- | --- | --- |
| 5, 3 steps | 91.3 / 90.1% | 96.0 / 95.5% | −5.216 / −5.231 |
| 5, 100 steps | 93.8 / 83.8% | 93.5 / 83.8% | −4.880 / −5.239 |
| 20, 3 steps | 95.1 / 93.8% | 98.4 / 97.2% | −5.059 / −5.065 |
| 20, 100 steps | 95.6 / 83.7% | 95.1 / 84.6% | −4.931 / −5.310 |
| 1, 100 steps | – / 70.1% | – / 48.6% | – / −7.453 |
| exact | 95.0% | 95.1% | −4.507 |

This is the clean place to show the push: on the right slope and with enough steps it keeps the range honest, and without it the particles sink into the two peaks and become too sure. After three steps the push has hardly acted. Even then particles stay behind the exact score: each one counts the same and seldom crosses from one bump to the other, so the shares of the two makers stay close to those of the starts (C for the equal weights; the size of this cause is not separated).

**6.5 Particles against a single known bell belief (p4).** Belief N(2.25, 1), 3,000 steps with the usual bandwidth: spread 0.23 with 2 particles, 0.69 with 3, 0.71 with 5, 0.88 with 10, 0.93 with 20, 0.97 with 50; without the push always 0. So a handful of particles is itself too sure. Hand trace with fixed h = 1, step 0.5, starts 1, 2, 4: with push 1.101, 2.223, 3.721, then 1.186, 2.309, 3.531; without push 1.224, 2.113, 3.709, then 1.405, 2.194, 3.468.

**6.6 Cost.** One seed of 6.3 with all arms took 34 to 184 seconds on one busy thread (600 steps). Ten seeds at two book sizes with three particle arms: estimate 15 to 20 minutes. If the first final seed shows more, seeds for the particle arms drop to five, decided before their results are seen. Pilots used roughly 15 minutes.

## 7. Experiment plan, fixed before the final runs

- **E1 exact table (no training).** All closed forms of section 4, checked by a simulation of 200,000 clocks. Agreement rule: within 4 standard errors.
- **E2 size of the book.** N_task = 5, 10, 20, 50, 100, 400; first book; plug-in and averaged prior; 4,000 shops each. Success: plug-in coverage at N_task = 5 below 90% and averaged coverage closer to 95%, each with a Wilson interval. Could come out otherwise: averaging with a flat prior can over- or under-cover at 5; report it as it is.
- **E3 main comparison, second book.** N_task = 1000 and 100, K = 3. Arms: exact; bell prior by moments; two-bell prior by EM; best line + one measured width; five bootstrapped answers (ensemble); particles with learned starts, step, pull and extra width (score loss); the same without push; particles climbing the two bells found by EM, 100 steps, with and without push (no training); network with one bell; network with two bells. Test: the same 20,000 fresh clocks per seed, month result scored, total and unclear group (|m| < 0.7, fixed from the pilot). 10 fresh seeds (100 to 109) for the book. Settings (rate, network size, steps, inner step) chosen on seeds 1 to 3 with the same small grid for every trained arm: rate 0.01, 0.02, 0.05.
  - Main claim: "in the unclear group the bell and the one-width answer cover clearly less than 95%, while the belief that may have two bumps does not." Success as a number: mean paired coverage difference in the group above 5 points, 95% t interval excluding 0.
  - Second claim: network with two bells against network with one bell, paired log score difference above 0, 95% t interval.
  - Particles on the EM slope, with push against without: success = total coverage higher by more than 5 points, 95% t interval excluding 0 (pilot: about 10 points on the true slope).
  - Particles with learned starts, with push against without: no direction promised, because the pilot showed none. Whatever comes is reported.
  - Could come out otherwise: with 100 past clocks the networks may fall behind moments or EM. That is a result for the page, not a reason to change seeds.
- **E4 longer training.** The trained arms of E3 at 3× the steps, seeds 100 to 102. A sentence "this arm cannot" needs this check.
- **E5 particle count and steps.** P = 2, 5, 10, 20 and inner steps 1, 3, 10, exact target, no training. Cheap.
- **E6 another maker.** Closed form for the bell arms; the trained networks of E3 at centres 4 and 8 without retraining.
- Cost: see section 6; all on the processor through `small.sh`, one seed per call, below 20 minutes in total. No graphics card: no claim here needs one.
- No image or sine network is planned. The claims concern the belief about a task, and here the exact belief is known. What networks on images reported is given as a dated table from the papers, not repeated by us. The page says so.

## 8. Drawings (no green; labels at least 12 px at 390/32)

1. The counter: three daily readings on a line, then a fan opening over 30 days, two shades: doubt from the habit, doubt from the days.
2. Before and after: family bell, three readings, belief bell, on one axis.
3. Twenty past clocks played back: twenty ranges, truth as a dot, misses marked by shape as well as colour. Two columns: point answer, belief.
4. Two books, one answer: the same MAML point over a wide and a narrow belief.
5. Two makers: belief for readings −1, 0, 1, with the point at 0 in the empty middle; the bell drawn over it.
6. Particle step: three particles, arrow for the slope part, arrow for the push part, sum.
7. Final panel: coverage in total and in the unclear group per arm, line at 95%, every seed a dot.

## 9. Labs (start with a result, play at once, no prediction step)

- **Lab 1, "How sure after K days?"** Drag the readings (1 to 10); sliders for the two spreads. Shows belief, 30-day range, and the point answer's range. Starts at 2, 3, 4. Null case: σ_task very large gives the own-mean answer; σ very small makes both ranges agree.
- **Lab 2, "Play the book back."** Choose an answer rule and a book (one maker, two makers); 200 clocks drop in with a fixed seed; counts of hits, mean width, log score, and a switch "only unclear clocks". Starts on the one-width answer with two makers. Null case: one maker, no group effect.
- **Lab 3, "Particles."** Five particles on the exact belief; buttons one step and run; switch push on or off; drag starts. Starts after a run with push. Null case: one particle, the switch does nothing.

Programs for the reader (NumPy only): exact belief and coverage check in about 25 lines; SVGD step in about 10 lines. A PyTorch listing for the network with two bells, runnable on a processor.

## 10. Practice (not answered in the body)

1. A kiln: two readings, other spreads; belief and range for a sum of 10 firings.
2. A colleague reports 95% coverage with ranges twice as wide as yours. What else do you ask for?
3. Given step share α = 0.5 trained at K = 2, find the implied ratio of spreads; what does the same step stand for at K = 8?
4. Two particles at the same spot: what does the push do, and why must starts differ?
5. An ensemble of five trained on the same 1000 tasks agrees closely on a new task with one example. Does that make the answer sure?
6. Design a check for a method used on 40 hospital wards, each with one hidden outcome: what can 40 checks show? (38 of 40 has a 95% Wilson interval of about 83.5 to 98.6%.)
7. Code: change the second maker's share to 10% and find who is hurt.

## 11. Symbols

From `sm-terms.md`: N_task, K, θ, φ_i, φ_i^*, μ, σ, σ_task, K_0, m, α (share of the way moved), D for support data in words only. New: **P** number of particles (M is the task batch here; the BMAML paper writes M for particles), **w** trust K/(K+K_0) as in the problem-formulation lesson, **k(·,·)** closeness of two particles, used only in section 6 and always with brackets so that it is not taken for K, **y** hidden month result, **s** centre of a new maker's clocks. π is not used. The word "coverage" always means "share of truths inside the range"; PLATIPUS uses the same word for the number of modes hit, and the dated table says so.

## 12. Links

In (existing): MAML ("asks how sure the adapted model may be"), PAC-Bayes Bounds for Meta-Learning (prior as belief). Out: the three prerequisites, Calibration & Conformal Prediction, Ensemble Methods & Stacking, Gaussian Processes (GP), Variational Inference, Conditional Neural Processes (CNP) & Neural Processes, Implicit MAML & iMAML, Meta-Overfitting & When Meta-Learning Helps, Meta-Learning Evaluation, Task Shift & Adaptation Baselines. By id, no anchors, no "(planned)".

No design existed yet for the neural-process, iMAML, evaluation or overfitting rows when this was written (folder list of 25 December). Recheck the border with neural processes in stage 2.

## 13. Claim ledger

P = read at its place in the paper's text (ar5iv copy). A = abstract or page summary only. S = answered by a page-reading tool from the full text, not read line by line. C = own calculation. R = own run.

| Claim | Source | Mark |
| --- | --- | --- |
| MAML objective = marginal likelihood with the integral replaced by a point; exact MAP reading for linear model + squared error; Q formula; non-linear: "not necessarily the global mode" | Grant et al. 2018 (1801.08930), sec. 2, 3.1, 3.2, eq. 7–9 | P |
| Curvature version (LLAMA): Laplace with a K-FAC Fisher matrix, diagonal prior precision τ kept fixed; samples shown on sine tasks | same, sec. 4.1, 4.2, 5.1 | P |
| BMAML update, BFA loss, chaser loss, n = s = 1, one particle = MAML | Yoon et al. 2018 (1806.03836), eq. 1, algorithms, sec. 3–4 | P |
| BMAML regression judged by squared error against MAML and an ensemble of MAMLs; ten particles slightly below five on miniImageNet, authors suspect SVGD instability; few steps are not meant to capture the full belief | same, sec. 5, 6, App. A.1 | P |
| The BMAML text contains no word starting with "calibrat" or "reliab"; judged by error, accuracy, active learning and return | text search of the ar5iv copy; figures not searched | P, wording to stay this narrow |
| VERSA objective, global-optimum condition, toy test with 250 tasks; NLL miniImageNet 5-way 1-shot 1.183 ± .023 against 1.328 ± .024 for amortised VI | Gordon et al. 2019 (1805.09921), sec. 2–3, 5.1, Table 1 | P |
| PLATIPUS covers almost twice as many modes as MAML on ambiguous CelebA tasks (MAML 1.00, PLATIPUS 1.59 or 1.94 of 3) with comparable accuracy (89.00, 88.34, 87.8%); average NLL .73, .67, .56; MAML with added noise reaches 1.89 modes at 84.3% | Finn, Xu, Levine 2018 (1806.02817), Table 1 | P |
| Another group's measurement: Omniglot calibration error, lower is better: BMAML .191 ± .018, MAML .109 ± .011, plain BNN .135 ± .009, PACOH-NN .091 ± .010; accuracy .764, .693, .795, .885 | Rothfuss et al. 2021 (2002.05551), Table 3 | P |
| Regression, five sets: BMAML calibration error .061, .115, .279, .423, .161 | same, Table 2 | P |
| SVGD update, repulsion, bandwidth med²/log n, one particle = MAP | Liu and Wang 2016 (1608.04471) | P |
| Ensemble recipe trains each member on a proper score; variance of squared-error members alone was worse in their toy test | Lakshminarayanan et al. 2017 (1612.01474), sec. 2, 3.2, Fig. 1 | P |
| Log score strictly proper | Waghmare and Ziegel (2504.01781), Def. 4, Ex. 5 | S |
| Empirical Bayes ranges cover on average over groups, not for each; plug-in changes the rate | 2203.02569, sec. 2–3 | S |
| Plug-in ranges tend to be too short; fixes by Morris 1983, Laird and Louis 1987 | search result text only; two pages refused automated reading (HTTP 403) and were left out. Print only our own run unless a readable source is found | A |
| All shop numbers | `p1.py`, `p3.py`, `p4.py` (exact and simulated); `p2.py`, `p5.py`, `p6.py` (methods) | C, R |

## 14. Open questions

1. The 30-day question makes habit doubt large. Proposed: say so openly in section 3 with the 1, 7 and 30 day figures. Is that enough?
2. Border with the neural-process row: proposed that VERSA stays here, and neural processes keep all set-encoder teaching.
3. Is one deeper section with a network on noisy waves wanted? Proposed: no, for the reason given in section 7.
4. Our chaser loss was tried in one setting and did badly. Proposed: explain it in a skippable part without a number of ours, unless stage 2 tunes it on the same grid as the other arms.

DESIGN READY

## Design review (25 December 2026, independent design reviewer for META)

**Verdict: APPROVED WITH CHANGES.** The question, the world and the derivations are sound. One conclusion falls: "with 100 past clocks the plain moments are safest". It came from giving the rivals less of the book than the networks, and from a network trained too long.

### What I recomputed with my own code
- *Exact, one maker:* point answer 92.0, 76.3, 49.9% over 1, 7, 30 days; coverage for habits 0, 2, 4, 6; all ten shift figures of S12; the mixed-K figures 86.7, 96.1, 99.8: all as printed.
- *Exact, two makers (quadrature, no sampling):* weights, middles ±46.6, spread 18.7 and 7.7% as printed. Unclear group (|m| < 0.7) is 15.0% of clocks. Exact belief: 95.0% there, by construction, score -4.508 (group -4.927). Bell from two spreads: 95.1% in total, **83.1%** in the group, score -4.883 (group -5.508). Point answer: 49.4% and 12.9%. The pilot's 93.1 and 82.4 were noise of 204 clocks.
- *Particles:* both hand traces and the spreads .23, .69, .71, .87, .93 for 2, 3, 5, 10, 20 particles.
- *Books:* 10 books at each size, 5,000 test clocks each (table in change 1). Two-bell network: 4 books of 100, 2 of 1,000.

### Changes
1. **Give every method the same book.** The book holds the month result of each past clock. The networks and the learned line train on it; the moments and EM read only the three readings. Yet (month result)/30 gives a past habit to within 0.37, against 1.15 for the mean of three readings. Use all 33 days: best value of a past habit = (sum of the readings + month result)/33.

   | Second book, mean of 10 books | 20 past clocks: cover, group, score | 100 | 1,000 |
   | --- | --- | --- | --- |
   | bell, readings only | .933 .793 -4.93 | .943 .810 -4.89 | .951 .834 -4.89 |
   | two bells by EM, readings only | .811 .872 -5.35 | .881 .936 -4.86 | .941 .947 -4.56 |
   | two bells by EM, whole book | .915 .923 -4.64 | .940 .941 **-4.54** | .948 .949 -4.52 |
   | the book itself as prior (change 2) | .935 .922 -4.65 | .950 .938 **-4.55** | .959 .946 -4.53 |

   The collapse of EM at 100 clocks was a lack of information, not a weakness of two bells. The plug-in figures of 6.2 change too: with 5 past clocks of one maker the bell covered 88.7% with the whole book and 78.2% with the readings alone (10 books only, so E2 must settle the numbers). If the page wants the readings-only version, the story must say why the shop would ignore the month results.
2. **The missing simple method: the book itself as the prior.** Weigh every past clock by how well its habit explains the new readings; the answer is that weighted crowd of habits. No shape assumed, nothing trained, no dial. It finds two makers by itself and comes within .02 to .04 of the exact score at 1,000 and 100 clocks. It needs a crowd: with 5 past clocks of one maker it is far worse than the bell (-9.2 against -5.1). Put it in section 5 as the plain answer to "how can the belief have two bumps?", in lab 2 and in E3. In the module's words this is *looking up similar past tasks*, none of the three kinds.
3. **Networks at 100 past clocks.** 600 steps overfit. The same two-bell network with weight decay and steps chosen on a held-out fifth of the book: total .927, .901, .917, .952, scores -4.58, -4.77, -4.61, -4.70, against .73 to .82 and -5.2 to -6.0 without. So "networks fail at 100" is mostly a setting. Every trained arm in E3 gets decay and stopping chosen inside its own book; the final sentence is likely to be "the network does not beat the book itself here; it is worth its training when nobody can write the likelihood down". Print whichever comes out. Say on the page that the network was handed mean and spread of the readings and the daily wobble.
4. **What the seeds may carry.** The claim about bell and one-width answers is exact: print the quadrature, no interval. Ten fresh books carry only what depends on a book. Success lines, fixed now, all paired, 95% t interval, at 1,000 and at 100:
   a. group coverage: two-bell network minus bell above 5 points; and the network's own group coverage has its whole interval above 90% (otherwise "does not" may not be written);
   b. two-bell minus one-bell network, score above 0;
   c. two-bell network minus the book itself, score: no direction promised;
   d. particles on the EM slope, push minus no push, total coverage above 5 points, at 100 *and* 300 steps.
   If the pilot is the only support for a sentence, it says "in our pilot" nowhere: drop the sentence.
5. **"Unclear".** The group is chosen by the readings, not by the truth: right, and the page should say why (chosen by the truth, even an exact belief fails). The edge 0.7 was fixed after a pilot, but nothing hangs on it: the bell covers 80.9, 81.9, 83.1, 85.4, 88.9% for edges 0.3, 0.5, 0.7, 1.0, 1.5. Print this row, or better the coverage as a curve over m: 80.4% at 0, 84.6 at 0.5, 91.8 at 1, 96.6 at 1.5, 98.8 at 2. That removes the question.
6. **The 30 days.** A fair task, not a trick: the customer names the time. But the size of the effect is chosen with it. Put 1, 7 and 30 days in the *same* sentence or small table where 49.9% first appears (section 3), and a slider for days in lab 1. Also give the two-maker effect for the three horizons: bell in the unclear group 91.9, 85.8, 83.1%; score gap to the exact belief .03, .19, .37. The opening itself promises nothing about the size. Three horizons are enough; add in words that with ever more days the point answer's coverage goes to 0, and with one day the wobble hides the mistake.
7. **MAML as the middle.** I read Grant et al. 3.1 and 3.2 (they cite Santos 1996 for the step; Santos itself was not read, by you or by me: say "cited there"). Add to the statement box: noise of one known size; full-batch steps on the same support set; a fixed step; every step factor 1 - (step x curvature) strictly between 0 and 1 (then the implied spread is positive for any number of steps; at 1 or more there is no matching prior for one step); directions without data stay at the start. Then the second half: this gives the middle for *an implied* prior. It is the middle of the *family's* belief only if start and step were learned to fit, K is the same as in training, and the family is a bell. What fails without: other K (S6b), two makers (the middle of the belief is then a curve in m, not a line), non-linear model (the paper's own reservation). Early stopping *is* the pull; say that in one plain sentence.
8. **Particles.** The telling is honest; order it so: (i) true slope, no training: with 100 steps the push keeps 94 to 96%, without it 84%; after 3 steps no difference; (ii) with learned starts on a one-bell slope the push gained in one book and not in the other, so we claim nothing; (iii) why this does not speak about BMAML's networks. Items (ii) and (iii) are three sentences in the main text, the table goes into "Deeper". Do not put (ii) only in "Deeper".
9. **Chaser loss: agreed, no number of ours.** Drop "a likely reason, not tested" and give the limit case instead, which follows from the formula: if the leader has seen so much that all its particles sit on the true habit, the loss is each particle's own squared error, so every particle is asked for the same middle and only the push keeps them apart. The paper used n = s = 1, where the leader is one step ahead; our three steps with a whole month of data were another setting.
10. **One adapted point plus measured misses (S7)** stays. With K = 3 always and one maker it *is* the exact answer; say it in section 4 before MAML is called overconfident.
11. **No image or sine network of our own: accepted**, on two conditions. Section 6 says: "our particles are single numbers on a slope we can write down; BMAML moves whole networks". Section 7 says the same of VERSA. The dated table gives both sides, including the other group's measurement in which BMAML's calibration error was larger than MAML's on Omniglot (.191 against .109, accuracy .764 against .693); I checked these and the PLATIPUS and VERSA figures in the texts.
12. **Story.** The plan has eight sections, not ten, and is one story. Two moves: section 3 carries too much (tools, five rows, book size); keep point, own readings, exact there and let book size come once, in section 8, with averaging over priors in D1. Then 5 is "the belief may have two bumps: let the book speak", 6 particles, 7 the network, 8 all side by side and the other maker's clocks. S12's plausibility check of m belongs to the main text of 8: it is the only warning the reader can act on.
13. **Two names for one number.** w (trust) and alpha (share of the way) are equal at the best step. Say it once, then use alpha only for the learned share. s is a spread in "Meta-Learning Benchmarks"; write "centre of the new maker" in words. P: say "P particles"; elsewhere it counts identities.
14. **Practice.** 2 is answered in section 3 ("always -1000 to 1000 also covers"): ask instead for the group in which such a colleague may still fail. 5 is answered in sections 2 and 6 (doubt about the prior, not the task): give the numbers of two tasks and ask which doubt the spread shows. The others are free.
15. **Small.** The Student row with coverage 95% and width 277 is good; keep "what the past buys is a narrower honest range". Averaged prior: with sigma known, or estimated? Say which. The plug-in statement about short ranges rests on your own run; keep it so.

### Your questions
1. Yes, with change 6.
2. **Settled:** this lesson owns where the prior comes from, MAML as a point answer, particles, a network that writes a belief over the *task's parameters* (VERSA), and honesty with few examples (coverage in groups, log score). "Conditional Neural Processes" owns the set encoder, order not mattering, predictions at any inputs without named task parameters, latent and attentive versions, and Gaussian processes as rival; it links here for coverage and does not derive it. In the shop both kinds of network give the same prediction; one sentence here says so.
3. No.
4. Explain without a number, change 9.

**Words against "PAC-Bayes Bounds for Meta-Learning".** There *prior* and *posterior* are shares over rules that set a price and need not be true. Here they are a belief that can be right or wrong. Use *belief before* and *belief after* as the working words, name prior and posterior once, and link in that sentence. No clash then.

### Limits
Books: ten per size. Network: six books, my own search of three decays and up to 600 steps, not yours. I did not run averaging over priors, trained particles or longer training.


## Author's answer to the design review, and the frozen plan (26 December 2026, written before the final runs)

All 15 changes are taken. Checked first with own code (`public/learn-code/meta-bayes/clocks.py`, `books.py`): 92.0, 76.3, 49.9%; two makers 95.0 / 95.0 / -4.508, bell 95.1 / 83.1 / -4.883, point 49.4 / 12.9; unclear clocks 15.0%; horizons 91.9, 85.8, 83.1% with gaps .03, .19, .37; curve 80.4, 84.5, 91.8, 96.6, 98.8%; shifts of S12. Own four books a size: two bells by EM on the whole book -4.58, -4.53, -4.51 at 20, 100, 1,000 clocks; the book itself -4.58, -4.53, -4.53. The review's conclusion holds: section 6's "plain moments are safest at 100" and the EM collapse are withdrawn. Section 6 is kept above as a record of the pilots only.

**How marks are computed.** Every method's belief is a function of the readings, so its cover, width and score are integrated over all possible means of three readings (cells of 0.05) and over the result (24 nodes a bell). No test clocks are drawn. Only the past book is random.

**Every method reads the whole book.** Past habit = (sum of three readings + month result)/33; wobble from the same 33 days. The networks, the learned line and the learned starts learn from pairs (readings, month result).

**Settings, frozen (tried on seeds 1 to 3).** Networks: 2 inputs (mean, log spread), 16 units, Adam at rate 0.01, at most 1,500 steps, decay from {0, 0.3, 1, 3}, decay and steps chosen on hidden fifths of the own book (all five fifths at 100 clocks, one at 1,000), then learned again from the whole book. First tries had decays up to 1 and stood at that edge, so 3 was added. Particles on the slope of the two fitted bells: 5, step 0.1, 100 and 300 steps, starts at evenly spaced places of the fitted belief before. Learned starts: 5, three steps, 400 rounds, only at 1,000 clocks.

**Runs.** `second 100`: seeds 7000 to 7009; `second 1000`: seeds 7100 to 7109. `first`: 300 books each at 5, 10, 20 clocks, 100 each at 50, 100, 400 (seed 8000 + size). Networks at 1,000 with three times the steps: seeds 7100 to 7102.

**Success lines** a to d as in change 4. Learned starts, push minus no push: no direction promised. Dropped from the plan: E6 for networks (no sentence rests on it), arm "readings only" (the page does not use it), our chaser loss.

**Time.** Pieces of one real seed were timed: about 85 seconds at 1,000 clocks and 35 at 100. Estimate for everything: 24 minutes.


## Results and deviations (26 December 2026)

All runs of the frozen plan were made as planned; numbers in `review.md`, output in `public/learn-code/meta-bayes/run_books-report.stdout.txt`. Success line a passed at 1,000 clocks and failed at 100 in its second half (own interval from 89.95%); b passed at both sizes; d passed at both sizes and both step counts; c came out level at 1,000 and clearly in favour of the book itself at 100.

Added afterwards and marked so: `wider.py` (stronger pulls to zero, because 3 was taken in 5 of 20 choices at 100 clocks). They were never chosen.

Sections 6.2, 6.3 and 7 above are the first design and no longer hold; the page rests on the final runs only. Practice 2 is now a shop with one and eight readings (the mixed-K figures of S7 are not printed anywhere on the page). The world "kiln" and "hospital wards" are used in practice as announced.
