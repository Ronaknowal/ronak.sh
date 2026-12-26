# PAC-Bayes Bounds for Meta-Learning: stage 1 design

Topic id `pac-bayes-bounds-for-meta-learning`, row M38 of the Meta-Learning module, level advanced. Design only, 25 December 2026: no lesson, lab, program or page exists. Port 7617, build folder dist-metapacbayes (stage 2), short name `meta-pacbayes`, CSS prefix `mpb-`. The catalogue holds a title only and there is no topic note; the scope is row M38 of the batch brief plus the launch message. No design of a neighbour (M37, M39) existed when this was written.

Pilot code: `<scratchpad>/metapacbayes/` (`world.py`, `p1.py` to `p8.py`). Python 3.12, NumPy, SciPy, processor, one thread. **"Pilot" numbers are design evidence, not page results. "Exact" numbers are sums over all possible notebooks or closed formulas.**

## 1. The question and its answer

**Title:** keep.

**The reader's question.** After a handful of past tasks with a handful of examples each, what can be promised about the next task, with what confidence, and is the promise worth anything?

**Answer in plain words.** You can promise an *average*: over new tasks from the same source, the error after adapting stays below a number B, and the method that produced B gives a false number in at most 1 of 20 cases. The number has to cover two gaps: few examples inside each task, and few tasks. With a handful of both, B is close to a coin toss, so the promise is true and nearly useless. More examples per task do not close the second gap, more tasks do not close the first. If each past task can spare even one example that the learner did not see, a plain count on those examples gives a far better promise, because the first gap disappears. The bound is still good for three things: it shows which kind of data is missing, it covers cases where nothing can be held back, and it exposes promises that are too good to be true.

**Opening (plain visible paragraph).** On Saturday a new dog arrives at your kennel. Every dog has its own limit: up to some strength of rain it goes for its walk, above that it sits down in the doorway. You will note its first eight walks and then decide for yourself when to fetch the lead. You have done this with a hundred dogs. The owner asks: "How often will you get it wrong? Not roughly. Give me a number you will stand by."
The page returns to it in section 10 with one sentence the kennel can sign.

**Outcomes**
1. Read a bound of this kind as a sentence: what is promised, on average over what, how sure, under which assumptions.
2. Say what prior, posterior, hyper-prior and hyper-posterior are, and compute the price of moving from one to the other.
3. Name the two gaps, say which number shrinks which, and compute each for given counts.
4. Tell an empty promise from a useful one, and compare it with the plain check on hidden examples.
5. Explain why the learner with the best promise need not be the best learner.
6. Find the broken assumption in a promise that fails.

**Prerequisites (exact titles, published or in this batch):** "Meta-Learning Problem Formulation"; "Concentration Inequalities (Hoeffding, Bernstein, Chernoff)"; "Entropy, Cross-Entropy & KL Divergence". Helpful, not needed: "PAC Learning & VC Dimension"; "Rademacher Complexity & Generalization Bounds"; "Bayesian Inference & Conjugate Priors".

**First-pass route:** sections 1 to 5, 7, 8 and 10. Sections 6 and 9 and the proof at the end of section 4 are marked "Deeper". Nothing on the route depends on them.

## 2. Is PAC-Bayes already taught on the site?

Searched all topic files and catalogue files (word search, generated files left out). It appears in two published lessons, both times as an outlook:
- "PAC Learning & VC Dimension", section 10: one paragraph. A distribution over predictors, a prior independent of the sample, Dziugaite and Roy as an existence result.
- "Rademacher Complexity & Generalization Bounds", section 9 (deeper): two paragraphs and a small table of KL values for three distributions on -1, 0, +1.

Neither states the theorem, computes a bound, or proves anything. **Decision: teach the part we need from the ground up (sections 2 and 3), link both.** Hoeffding, Chernoff, the union bound and paying for a choice are taught in the Concentration lesson (sections 3, 5, 7) and in PAC Learning (sections 3, 4): reminder and link.

| Idea | Taught there | Reminded here | New here |
| --- | --- | --- | --- |
| Hoeffding for one fixed rule; union bound | Concentration; PAC Learning | one line each | why a chosen rule needs a price |
| Confidence is about the draw of the data, not about the next example | PAC Learning, section 1 | one sentence | the draw is now a draw of dogs *and* walks |
| KL | Entropy lesson | one sentence with the hand sum | KL as the price of a change of mind |
| PAC-Bayes as an idea | two outlooks above | link | statement, hand calculation, proof |
| Task, family, support, query, shared, adapted | M1 | the module's words, used without redefining more than a line | |
| Support score is too kind | M1, section 5 | one sentence | how much too kind, as gap one |
| Variation between tasks; intervals over episodes | M2 | link | one task is one vote |
| Prior learned from tasks as a model of the world | M37 | one sentence: there the prior says what is likely, here it only sets prices; a wrong one costs, it does not break the promise | |
| Why meta-learning overfits and how to see it | M39 | one sentence and link | none |
| Task shift | M6 | one computed example of a void promise | none |

## 3. The world: dogs and rain

Fresh world, not on the taken list. Invented; the page says so.
- Rain strength x is 1 to 6, each equally likely, independent from walk to walk.
- Dog i has a limit t_i in 0..6. It goes out if x <= t_i. In 5 of 100 walks it does the opposite.
- Family: limits 1, 2, 3, 4, 5, 6 with chances .10, .25, .40, .15, .05, .05.
- A rule h_t ("limit t") predicts "goes" if x <= t. There are seven rules. Loss is 0 or 1.
- **True risk, exact:** rule a on dog b errs with chance .05 + .15 |a - b|. Nobody can get below .05. A coin errs .5.
- K = 8 walks per dog (support). One kennel = N_task dogs with 8 walks each.

Why this world: one dog is one number, the hand example needs only counting, all true risks are known, and with six strengths there are only 75,582 different notebooks of eight walks, so the average error of any learner over new dogs is a finite sum (about 10 s for all learners). No simulation enters the truth.

**The learners (all seven rules, weighted).** The learner starts with shares pi over the seven rules and, after the walks, weights rule h by exp(-beta x errors of h). beta is the *trust* in the dog's own walks. Then it draws a rule from these shares for each decision. Shares pi are flat or peaked at a limit c with sharpness s: pi(t) proportional to exp(-s |t - c|). List of learners: s in {flat, 1, 2, 4, 8}, c in 0..6, beta in {0, 1, 2, 4, 8, 16}: G = 174 learners. (First list had 110 with s <= 4, beta <= 8; the best learner stood at its edge, so the list was widened; the best is now inside: c = 3, s = 4, beta = 16, exact error .0851.) This is the shared part theta of M1; the shares after eight walks are phi_i.

**Exact errors over new dogs, K = 8:** best learner .085; flat start with full trust .104 to .107; no adaptation, "limit 3 for every dog" .1775; coin .5. So adapting matters here, and past dogs help a little more.

## 4. Statements, derivations, conditions

Symbols of the papers are converted: their m is our K, their n our N_task, their Q_i our rho_i (Q_i is the query set in this module).

**4.1 One rule named beforehand.** N independent walks, error share R_hat: with chance at least 1 - delta, R <= R_hat + sqrt(ln(1/delta) / (2N)). Needs: independent walks, loss in [0, 1], rule fixed before the walks. Eight walks, no error: .433. With the sharper form (Chernoff) .312.

**4.2 A rule chosen after looking: prior, posterior, price.** Fix shares pi over the rules before the walks. After the walks choose any shares rho. With chance at least 1 - delta, **for all rho at once**,

R(rho) <= R_hat(rho) + sqrt( (KL(rho || pi) + ln(2 sqrt(N) / delta)) / (2N) ).

Sharper: kl(R_hat(rho) || R(rho)) <= (KL(rho || pi) + ln(2 sqrt(N) / delta)) / N, with kl for two coins; the promise is the largest R that satisfies it. Source: Maurer (2004) for N >= 8; for N below 8 checked by the exact sum in 4.3.
Conditions in plain words: walks independent and from this dog; loss between 0 and 1; pi written down before these walks; the promise is about a rule *drawn* from rho.
Needs no belief that pi is right. A bad pi costs more; it does not make the promise false.

*Hand example (section 2 and 3 of the page).* Walks (strength, went?): 1 yes, 2 yes, 2 yes, 3 yes, 4 no, 5 no, 5 no, 6 no. Errors of limits 0 to 6: 4, 3, 1, 0, 1, 3, 4. All trust on limit 3 from flat shares costs KL = ln 7 = 1.95. Promise: 0 + sqrt((1.95 + 4.73)/16) = **.646**; sharper form .566. Worse than a coin. The truth for a dog with limit 3 is .05.

**4.3 Proof (deeper, end of section 4), five short steps.**
1. For one fixed rule with N yes/no errors, E exp(N kl(R_hat || R)) = sum over k of C(N,k) (k/N)^k (1 - k/N)^(N-k): the true R cancels in every term. Call it xi(N). xi(8) = 4.245, and xi(N) <= 2 sqrt(N) (Maurer). Losses between 0 and 1: replace by coins, which only raises the average of a convex function (his Lemma 3).
2. Average over pi, exchange the two averages (**here pi must not depend on the walks**), apply Markov: with chance 1 - delta, E_pi exp(N kl) <= 2 sqrt(N) / delta.
3. Change of measure: for any rho and f, E_rho f - KL(rho || pi) <= ln E_pi exp(f). One line of Jensen.
4. Take f = N kl; kl is convex, so the average moves inside.
5. kl(a || b) >= 2 (a - b)^2 gives the square root.

**4.4 One level up: the bound across tasks.** A learner g is one line of the list (a pair of prior shares and trust). *Hyper-prior* pi-bar: shares over the learners, written down before any dog. *Hyper-posterior* rho-bar: shares over the learners after all past dogs. With chance at least 1 - delta, for all rho-bar at once:

R(rho-bar) <= R_hat(rho-bar)
 + sqrt( (KL(rho-bar || pi-bar) + E_{g ~ rho-bar} sum_i KL(rho_i || pi_g) + ln(4 sqrt(N_task K) / delta)) / (2 N_task K) )  **gap one: few walks per dog**
 + sqrt( (KL(rho-bar || pi-bar) + ln(4 sqrt(N_task) / delta)) / (2 N_task) )  **gap two: few dogs**

- Left: error after adapting, averaged over new dogs, their K walks, a learner from rho-bar and a rule from its shares.
- R_hat: error on the support walks themselves, averaged over the past dogs.
- Middle step R_tilde: the *true* error of the adapted learners on the *past* dogs. Gap one is R_tilde - R_hat, gap two is R - R_tilde.
- If rho-bar puts everything on one of G learners and pi-bar is even, KL(rho-bar || pi-bar) = ln G = 5.16. This is the only case the first pass needs.

*Proof.* Gap two: for a fixed learner the numbers R_i(g), true error on past dog i, are independent, in [0, 1], with mean R(g), because each (dog, its walks) is drawn independently. Apply 4.2 with "learners" in the place of rules and dogs in the place of walks. Gap one: given the dogs, take N = N_task K walks and the joint choice (g, h_1, ..., h_N_task), prior pi-bar x product of pi_g, posterior rho-bar x product of rho_i; its KL is the numerator above. The walks of different dogs have different error chances. Step 1 still holds: if two chances p, q are moved together at a fixed sum, E of a convex function of the count rises, because it depends on them through pq times a non-negative second difference; so equal chances are the worst case. Each gap gets delta/2.
Checked numerically (pilot): 300 random sets of unequal chances for each N in 4, 8, 20, 60, 200; the exact value never exceeded xi(N) (largest ratio .989).
*Conditions in plain words:* past dogs drawn independently from one source and the new dog from the same source; walks independent given the dog; loss in [0, 1]; list of learners and pi-bar written down beforehand; the same learner recipe for new dogs and the same K; delta counts one promise, all choices of rho-bar included.

*Relation to the papers.* Two-step proof and the pooled first gap: Pentina and Lampert (2014, theorem 1; lambda form with terms in 1/sqrt(n)). Square-root form with one root per task: Amit and Meir (2018, theorem 2, logs 2 n m_i / delta and 2n / delta). Closest to ours: Zakerinia, Behjati and Lampert (2024, theorem 3.2), where the second numerator has ln(8 m n / delta) + 1; ours follows from the kl route and is slightly smaller. The page names ours as "a form of their bound, proved below", not as their theorem.

**4.5 What each number does.**

| Number | More of it | What stays |
| --- | --- | --- |
| dogs N_task | gap two -> 0; gap one -> sqrt(average price per dog / (2K)) | the price of adapting to eight walks |
| walks K | gap one -> 0 | gap two, unchanged |
| price per dog KL(rho_i, pi_g) | gap one grows | |
| length of the list G | ln G, paid in both roots, but divided by the counts | |
| confidence delta | only inside a logarithm: .05 to .5 moves the promise from .480 to .449 (pilot, 100 dogs) | |

**4.6 The simple rival: hide one walk.** Adapt on 7 of a dog's 8 walks, look at the eighth; do this for each of the eight in turn and average. This gives **one number per dog**, in [0, 1], independent between dogs, whose mean is exactly the error over new dogs of the learner with 7 walks. For G learners fixed beforehand: with chance 1 - delta, for all g, kl(share wrong || truth) <= ln(G / delta) / N_task. No first gap: nothing is scored on what it was adapted to. It promises for 7 walks, not 8 (exact, best learner of the first list: .094 against .087).
A second form: choose the learner on half of the dogs, count on the other half, no ln G.

**4.7 Eight hundred walks are not a hundred dogs.** Counting all hidden walks as independent breaks the promise, because walks of one dog share its limit. Exact conditions as in 4.6: the dog is the unit.

## 5. The story, section by section

C = first pass, D = deeper (marked, always visible).

| # | Working title | Why it is needed | What it adds | Question that leads on |
| --- | --- | --- | --- | --- |
| 1 C | A number to stand by | opening | what a promise must state: about what, on average over what, how sure. "95%" is about kennels like ours, not about Saturday's dog | Start small: what can eight walks of one dog promise? |
| 2 C | One dog, eight walks | the error on noted walks is too kind | seven rules, hand count; a rule named beforehand gets .433; ours was picked *because* it fitted | What does picking cost? |
| 3 C | Pay for changing your mind | the ground of PAC-Bayes | shares before (prior), shares after (posterior), KL as price; the bound; hand result .646, worse than a coin; lab 1 | The price falls if the shares before were good. Who knows good shares? The other dogs. |
| 4 C, end D | The same trick, one floor up | the bound across tasks | shares over learners (hyper-prior, hyper-posterior); the two gaps drawn as two steps; formula read term by term; proof marked deeper | What does it say for a hundred dogs? |
| 5 C | What a hundred dogs buy | numbers | table and lab 2: which gap is large, what closes it; "empty" defined | We took the learner with the best promise. Is it the best learner? |
| 6 D | The best promise is not the best learner | the bound used as a goal | with many dogs it picks "do not adapt"; from about 16 to 32 walks on it lets the learner adapt | Do these promises at least hold? |
| 7 C | Ten thousand kennels | test of the word "95%" | none broken: true and much too careful; a tight promise next to it breaks close to 5%; pooled walks break it: one dog, one vote; lab 3 | Does a simpler way get closer? |
| 8 C | Hide one walk | the honest rival | far better promise *and* the better learner; why: gap one is gone; what it costs | Then what is the bound for? |
| 9 D | When a loose bound still helps | balance | one dog with nothing to hide (10 to 20 walks: level promise, better learner); shopping list for data; published numbers, dated | |
| 10 C | When the promise is void, and what to sign | assumptions broken one at a time; answer to the owner | peeking at the prior; other kinds of dogs; average against single dog; the signed sentence | |
| end | Run it yourself, practice, further learning, references, readiness | | | |

**Order rule:** the word "vacuous" appears in section 5 with the definition. Papers call a bound non-vacuous below 1 (Dziugaite and Roy; Zakerinia et al.). We add two stricter lines that a kennel cares about: below a coin (.5) and below "limit 3 for every dog" (.1775, which needs no adapting).

**Misconceptions met:** 95% sure about the next dog (1, 10); a prior must be true (3); more walks per dog make up for few dogs (4, 5); a loose bound is a wrong bound (7); the smallest bound marks the best method (6); a bound is a prediction of the error (5, 7); "non-vacuous" means useful (5).

## 6. Pilot results

Seeds 1, 5, 100, 200, 300, 400. First list of learners (110) unless noted. delta = .05.

**6.1 Promise against number of dogs, K = 8** (medians over 1,000 kennels, 300 at 1,000 dogs; "truth" is the exact error of the learner each method picked):

| Dogs | Bound, square root: promise / truth | Bound, sharper: promise / truth | Hide one walk: promise / truth | Half the dogs: promise / truth |
| --- | --- | --- | --- | --- |
| 5 | 1.479 / .118 | .991 / .111 | .853 / .104 | .768 / .112 |
| 10 | 1.120 / .151 | .920 / .111 | .665 / .104 | .624 / .104 |
| 20 | .864 / .151 | .783 / .111 | .495 / .095 | .458 / .104 |
| 50 | .632 / .180 | .588 / .111 | .323 / .094 | .299 / .095 |
| 100 | .505 / .180 | .476 / .142 | .245 / .094 | .228 / .094 |
| 200 | .413 / .180 | .391 / .180 | .194 / .094 | .182 / .094 |
| 1,000 | .287 / .180 | .270 / .180 | .134 / .094 | .129 / .094 |

No promise of any kind was broken in these runs. So with a handful of dogs *every* method is nearly empty; the hidden walk is ahead at each size, and the bound reaches a coin toss at about 100 dogs.

**6.2 The two gaps, 100 dogs, square-root form (exact averages in the formula):**

| Learner | Support error | Gap one allowed / real | Gap two allowed | Promise | Truth |
| --- | --- | --- | --- | --- | --- |
| limit 3 for all, no trust | .180 | .088 / 0 | .239 | .506 | .180 |
| mild (c 3, s 1, beta 1) | .099 | .189 / .043 | .239 | .527 | .142 |
| nearly the best (c 3, s 4, beta 8) | .046 | .419 / .041 | .239 | .704 | .087 |

**6.3 Best promise is not best learner.** Wide list (174), exact averages, K = 8: at 1,000 dogs and beyond both forms pick "no adapting" (truth .178), while the best learner (.085) gets the promise .489 (sharper) or .550. With endless dogs: .178 against .408. By number of walks, 1,000 dogs, sharper form: no adapting at 4 and 8, mild adapting at 16 (.256, truth .095), 32 (.209, .061), 64 (.171, .051). The square-root form starts to adapt between 32 and 64. With few dogs (5 to 50) the sharper form does pick adapting learners; the constant terms are then so large that the price of adapting weighs less. State this on the page, it is odd at first sight.

**6.4 Do promises hold?** One fixed rule, one hidden walk per dog, truth .1775, **exact** chance of a broken promise: exact binomial 2.0, 4.5, 4.7% at 20, 100, 1,000 dogs; Chernoff 2.0, 1.1, .7%; Hoeffding 0, .01, .04%. This is the control that the counting works.
All walks counted as independent (20,000 kennels): 100 dogs with 8 walks 9.8% broken, with 50 walks 25.7%; 1,000 dogs with 50 walks 25.9%. Promised: 5%.

**6.5 One dog, nothing to hide.** Best setting of each way, mean promise / mean truth, learned shares:

| Walks | All walks, PAC-Bayes | Split, count on the rest |
| --- | --- | --- |
| 10 | .532 / .082 | .546 / .137 |
| 20 | .384 / .058 | .369 / .103 |
| 40 | .273 / .052 | .236 / .072 |
| 80 | .196 / .050 | .156 / .054 |

Level at 10 to 20 walks, split ahead later; the learner that uses all walks errs less each time. Learned shares improve on flat ones by .005 to .017 only.

**6.6 A void promise.** A dog that decides by coin, and the 64 yes/no tables over six strengths as rules. Eight walks. Choosing the table that fits best and claiming "this was my prior" (KL = 0) gives a promise below the true .5 in 11.0% of cases, against 5% promised; paying ln 64 gives 0%.
Other dogs, exact error by limit for "limit 3 for all": .5 for a dog with limit 6 or 0; for the adapting learner (c 3, s 4, beta 8) .13. So with 1,000 dogs a promise of .27 fails outright if only limit-6 dogs come, and the adapting learner suffers less.
Average against single dog: "limit 3 for all" errs .055 for 40% of dogs and .5 for 5% of dogs.

## 7. Experiment plan, fixed before the final runs

Final seeds from 9000 up. List of 174 learners. delta = .05. Settings are not chosen on results: the world, the list and K = 8 stand as above. **Disclosed on the page:** the list was widened once after the pilot because the best learner stood at its edge.

| Id | What | Runs | Success as a number | Could come out otherwise |
| --- | --- | --- | --- | --- |
| E1 | exact error, support error, price for all 174 learners, K = 8 | none (sum over 75,582 notebooks) | equals a simulation of 200,000 dogs within 4 standard errors for five learners named beforehand (flat/16, 3-1-1, 3-4-0, 3-4-16, 0-8-0) | a bug |
| E2 | promise and truth against 5, 10, 20, 50, 100, 200, 1,000 dogs; bound in both forms, hide one, half the dogs | 2,000 kennels, 1,000 at 1,000 dogs | "hide one is ahead" at a size if its promise is lower in at least 95% of the *same* kennels | at 5 dogs, or if the ln G in the rival outweighs gap one |
| E3 | broken promises | same kennels plus 10,000 at 100 dogs | counts with 95% Wilson intervals; "holds" = upper end below 5% | an error in a proof or program would show here |
| E4 | walks 4 to 128 for 100, 1,000 and endless dogs: learner picked, its truth | 40,000 dogs per K, exact at 8 | reported as a table; no rule claimed beyond this world | |
| E5 | one dog, 10 to 80 walks, all walks against split | 40,000 dogs; settings chosen on seed 9400, scored on 9401 | "level" only if the whole interval of the difference lies within .02 | the split may win everywhere |
| E6 | walks counted as independent | 20,000 kennels | broken share with interval | |
| E7 | prior chosen after looking | 100,000 dogs | broken share above 5% with its interval | |

**Fair play.** Both sides choose from the same list on the same kennels. The bound gets its sharper form, and as a check the smallest constants we can prove (exact xi, union bound in gap two): at 100 dogs .480 became .444, still far from .245. The rival promises for 7 walks; said beside the table. The rival's advantage needs a walk that can be hidden; section 9 is the case without.
**What it cannot show.** That bounds are useless for networks, or that adaptation is always punished: one small world with seven rules. "In this world" stands beside each conclusion.
Computing: about 2 to 4 minutes on one thread in all, in parts of about one minute.

## 8. Drawings

Black, charcoal, amber plus blue and rose with shapes; no green; no frames; labels at least 12 px at 390 px with a 32 px font. Fixed meaning: before = hollow bar, after = filled amber bar; truth = charcoal tick with the word "truth"; gap one = blue, gap two = rose hatched; coin line at .5 dashed.

| Id | Section | Drawing | Job |
| --- | --- | --- | --- |
| F1 | 1 | rain scale 1 to 6 with the eight walks (dog in the rain = filled, in the doorway = hollow), limit as a gate between 3 and 4 | the object |
| F2 | 2 | seven gates, errors under each: 4, 3, 1, 0, 1, 3, 4 | the choice that was made after looking |
| F3 | 3 | shares before and after on the seven limits, twice: flat to one limit (expensive), peaked to one limit (cheap) | price |
| F4 | 4 | canonical two-floor picture: upper floor list of learners with shares before/after; lower floor one column per dog with its own shares before/after; walks at the bottom | prior, posterior, hyper-prior, hyper-posterior in place |
| F5 | 4 | staircase: support error, up gap one to "true error on past dogs", up gap two to "promise for new dogs", truth ticks beside each step | the two gaps |
| F6 | 5 | stacked bars for 10, 100, 1,000 dogs and 8 or 64 walks, coin line, limit-3 line | what closes what |
| F7 | 6 | each learner a dot: truth across, promise up; best promise and best learner circled | not the same dot |
| F8 | 8 | promises against dogs (log scale) for the bound and the hidden walk, truths below | the rival |
| F9 | 10 | dogs by limit, area = share of the family, error of each, average line | an average is not a dog |

## 9. Labs (each starts with a result; no prediction step)

| Lab | Question | Controls | Null case |
| --- | --- | --- | --- |
| 1. The price of one dog (section 3) | why can eight walks promise so little? | sharpness and place of the shares before; trust beta. Shows shares, errors, KL, promise, truth for a dog with limit 3 | trust 0: nothing moves, price 0, promise still far above the truth because of the eight walks |
| 2. Dogs or walks? (section 5) | which gap is in the way? | dogs 5 to 5,000; walks 4, 8, 16, 32, 64, 128; learner: no adapting / mild / strong. Stacked bar, promise, truth, one sentence naming the larger gap | no adapting: extra walks hardly change the truth and only shrink gap one's constant |
| 3. Kennels that promise (section 7) | does the promise hold? | way of promising: bound, one dog one vote, all walks as independent; dogs 20, 100. Kennels run by themselves, each a dot with promise against truth; broken ones marked and counted with interval | the bound: no dot ever breaks |

Labs read exact tables shipped as JSON; all formulas tested against Python on every reachable state. Lab 2 uses square-root terms so that the bar adds up, and prints the sharper number beside it. Lab 3 runs the "limit 3 for all" learner so that the truth is .1775 for all three ways.

## 10. Programs

Folder `public/learn-code/meta-pacbayes/` with README.md and data-provenance.md. NumPy and SciPy only.

| File | Does | Time |
| --- | --- | --- |
| `dogs.py` | the world, true risks, list of learners, exact sums | 15 s |
| `bounds.py` | KL, kl and its inverse, one-dog bound, two-level bound, hidden-walk promise; prints the hand example | < 1 s |
| `kennels.py` | E2, E3, E6 | about 2 min in parts |
| `walks.py` | E4, E5, E7 | about 1 min |
| `test_meta_pacbayes.py` | exact sum against simulation; inverse against root finder; xi(N) against 2 sqrt(N); unequal chances against xi; hand example; a proof step (change of measure) on random shares | < 30 s |

**Ordinary tools:** exact binomial limit from `scipy.stats.beta.ppf` or `binomtest(...).proportion_ci`; no common library offers the two-level bound (say "we found none", with the search in stage 2; authors' code for PAC-BUS and Amit-Meir is linked, not run here).

## 11. Practice (fresh worlds, not answered in the body)

1. **Which sentence did they prove? (warm-up)** Four readings of "at most .23 with 95%" for lift doors; one is right, two mix up average and single door, one mixes up confidence and accuracy.
2. **Two priors for a kettle timer (core, paper).** Four rules, 50 trials, given shares and errors; compute both prices and promises; say what a wrong prior costs.
3. **Shopping for data (core, paper).** A parcel firm may buy 40 couriers with 50 trips or 400 couriers with 5 trips; price per courier given; which gap is larger under each plan? The answer changes with the price: both cases asked.
4. **The rival's sample size (core, paper).** 60 fresh tasks scored once each, 9 wrong: the Hoeffding promise; tasks needed for a margin of .05 (600).
5. **Three reports, one fault each (diagnosis).** (a) shares set after a look at the same trials; (b) 300 "tasks" cut from three machines; (c) the best of 20 separately computed promises quoted at 95%. Say what is void and the smallest repair.
6. **Do not choose, spread (coding, stretch).** Give the hyper-posterior equal shares on the eight best learners by hidden walk instead of one. KL falls from ln 174 to ln(174/8). Does the promise improve at 20 and 1,000 dogs? To be run in stage 2 before it is printed; the result is open.

## 12. Symbols

From sm-terms.md: \mathcal{T}_i, S_i, K, N_task, theta, phi_i, N not used as ways here (say so once: N = number of walks in the one-dog bound; if the reviewer prefers, write n).
New: h rule; t limit; pi, rho_i shares over rules before and after (papers: P, Q_i; Q_i is the query set here); pi-bar, rho-bar shares over learners before and after (papers: calligraphic P and Q); g learner, G their number; s sharpness; beta trust in the dog's walks (not a behaviour policy); R, R_hat, R_tilde true error, support error, true error on the past tasks (R is a return in the RL module); kl for two coins against KL for shares; delta chance of a false promise; B the promised number; xi(N).
Words: *promise* (papers: bound, guarantee, certificate); *price* (KL term, complexity term); *gap one, gap two* (task complexity, environment complexity); *empty* (papers: vacuous, >= 1; we say which line is meant); *kennel* = one whole data set; *broken promise*.
World to enter as taken: kennel, dogs and rain. Practice: lift doors, kettle timer, parcel couriers.

## 13. Links

Out: meta-learning-problem-formulation; few-shot-learning-n-way-k-shot-setup; meta-learning-evaluation-task-shift-adaptation-baselines; bayesian-meta-learning-bmaml-versa; meta-overfitting-when-meta-learning-helps; concentration-inequalities-hoeffding-bernstein-chernoff; pac-learning-vc-dimension; rademacher-complexity-generalization-bounds; entropy-cross-entropy-kl-divergence.
In (proposed): PAC Learning section 10 and Rademacher section 9 ("the theorem worked through, one and two floors"); M37 (prior as belief, prior as price); M39 (a promise as one way to see the gap); M6.

## 14. Claim ledger (all read 25 December 2026)

| Claim | Source and place | How read |
| --- | --- | --- |
| E exp(n kl) <= 2 sqrt(n) for n >= 8, coins as worst case, bound with ln(2 sqrt(n)/delta)/n | Maurer (2004), arXiv cs/0411099, Theorem 1, Lemma 3, introduction | text of the PDF, pages 1 to 5 |
| Cases 1 to 7 checked by others | Foong et al. (2021), arXiv 2106.03542, corollary 2 | through a page reader; our own exact sum confirms it |
| Transfer bound, two steps, limits for many tasks and many samples | Pentina and Lampert (2014), arXiv 1311.2838, Theorem 1 and remarks | theorem in the page text; remarks through a page reader |
| Bound with one root per task | Amit and Meir (2018), arXiv 1711.01244, Theorem 2 | page text |
| Two roots, pooled first gap | Zakerinia, Behjati, Lampert (2024), arXiv 2402.04054, Theorem 3.2 | page text |
| Their figure 1: their bound below 1 from 10 tasks, others above 1 for fewer than 20 | same, section 5.1 | page text |
| Two parts of the gap; how earlier bounds are special cases | Rezazadeh (2022), PMLR 162, arXiv 2206.05454, appendix B | text of the PDF, parts |
| Bounds of 1.05 (MLAP-M), .342 (MR-MAML), .221 (PAC-BUS) with test losses .165, .158, .166; delta .01; 10,000 tasks of 10 examples, 500 more for the prior | Farid and Majumdar (2021), arXiv 2102.06589, Table 1, section 5.1 | page text. The loss is a rescaled cross-entropy, not an error rate: say so |
| "Challenging to obtain non-vacuous bounds" at larger scale | same, introduction | page text |
| Bound .161 to .223 with stochastic test error about .034 on two-class MNIST, 55,000 images; bound is for the randomised network | Dziugaite and Roy (2017), arXiv 1703.11008, table | through a page reader; reread before printing |
| PAC-Bayes about level with a Chernoff test-set bound on small one-dimensional tasks, exact binomial test-set bound tightest | Foong et al. (2021) | through a page reader; reread section and figure in stage 2 |
| Meta-learned regularisation from five tasks | Rothfuss et al. (2021), arXiv 2002.05551, abstract | through a page reader; optional sentence |
| A promise for the new task's own predictor, computed on its own data | arXiv 2410.13577 | through a page reader; optional, authors and title to be read in stage 2 |
| More tasks and more examples are both needed | Baxter (2000) | NOT read here (page failed). Cite only through M1 |
| Change of measure (Donsker and Varadhan) | Alquier (2021), arXiv 2110.11216, Lemma 2.2; Theorem 3.2 for the kl bound | through a page reader |

Further learning candidates: Alquier's introduction (long, clear); Foong et al. for the comparison with a test set.

## 15. Open questions for the design reviewer

1. Is it right to lead with the square-root form and show the sharper one as a second number? The square root adds up in a bar; the sharper one is what a user should compute.
2. pi-bar and rho-bar for the upper floor, and N for walks beside N as ways: acceptable, or other letters?
3. The best-learner-against-best-promise result (section 6) is marked deeper to keep the route short. It may deserve the first pass.
4. Practice 6 rests on a run not yet done.

## Design review (25 December 2026)

**Verdict: APPROVED WITH CHANGES.** The bound is proved correctly, the rival is fair, and the page says plainly that the promise is weak. The main change is to the route: the first pass needs two distributions and not four. Own scripts: scratchpad/smreview `m38a.py`, `rd.py`, outputs in `smreview/m38/`. My numbers are simulations with other seeds.

### The derivation, step by step
- **Step 1** holds. xi(8) = 4.245; xi(n) <= 2 sqrt(n) also at 1, 2, 3, 5, 7. Unequal chances: moving two chances together at a fixed sum changes the average by the change of pq times a second difference that is never negative, so equal chances are the worst case. 1,200 random sets of 5, 12 and 40 chances: largest ratio .986.
- **Steps 2 to 5** hold. pi must be fixed before the data in step 2 only; that is where a peeked prior breaks it.
- **Gap one:** the joint choice (learner, one rule for each dog) against its product prior gives exactly your numerator. N_task K walks, delta/2, hence ln(4 sqrt(N_task K)/delta). Right.
- **Gap two:** for a fixed learner the true errors on the past dogs are independent, in [0, 1], with mean R(g). delta/2, hence ln(4 sqrt(N_task)/delta). Right.
- **Sharper form:** both inverses rise with their first argument, so chaining them is allowed. Both forms follow from the same event: showing both costs no extra confidence.
- **Fixed beforehand:** list, shares over it, K, recipe, delta and its halves. All choices of learner are covered at once.

### Numbers
| | Mine | Yours |
|---|---|---|
| hand example, square root / sharper | .646 / .566 | equal |
| rule named beforehand | .433 / .312 | equal |
| 10 dogs: square root, sharper, hide one | 1.14, .93, .68 (1,500 kennels) | 1.12, .92, .665 |
| 100 dogs | .511, .483, .247 (400) | .505, .476, .245 |
| 1,000 dogs | .285, .268, .132 (50) | .287, .270, .134 |
| hide one lower in the same kennel | in every kennel | - |
| best learner, truth with 8 / 7 walks | .085 / .091 | .085 / - |
| the same learner: promise at 1,000 dogs; endless dogs | .551, .490; .409 | .550, .489; .408 |
| one vote per dog, exact binomial, 20 / 100 / 1,000 dogs | 2.0, 4.5, 4.7% | equal |
| all walks as independent: 100 x 8; 100 x 50; 1,000 x 50 | 9.9% [9.6, 10.2]; 25.9% [25.4, 26.3]; 26.0% [25.6, 26.4] | 9.8, 25.7, 25.9% |
| prior chosen after looking / paid for | 11.0% [10.9, 11.1] / 0 of 400,000 | 11.0 / 0 |
Mine use the wide list of 174, your table the first list of 110; hence the small differences. No promise was broken in 1,950 kennels, for the picked learner or for any of the 174.

**Is the comparison fair?** Yes, with one sentence. Same kennels, same list, the choice paid on both sides (ln G), 5% in total on both sides, both about the average error over new dogs of a rule drawn from the shares. The difference: the rival speaks of learners with 7 walks. Keep that beside the table, and let the kennel sign it: "we use seven of the eight walks", or "the promise is for seven".

### Changes
1. **The shortest honest route has two distributions.** First pass, section 4: the learner comes from a written list, picking one of G costs ln G, and that is all. *Shares before* and *shares after* (prior, posterior) stay on the lower floor only. The words hyper-prior and hyper-posterior come once, in one sentence ("papers allow shares over the list as well; an even list with one pick is the simplest case"). The general formula, pi-bar, rho-bar and the full F4 go into the deeper part with the proof. The first-pass formula then has two roots, each with two or three named parts.
2. **A reader who knows the union bound will object to section 3, and is right.** For one rule picked out of seven, the plain union bound gives .556, or .461 in the sharper form, better than .646 and .566. Say it on the spot. The price in shares pays off when the shares before are good, when the shares after stay spread, or when the list has no end. Show it with your peaked shares, in lab 1 as a second mark.
3. **Worthless on the spot.** Rule for every number of the page: a promise of .5 is free, because a coin keeps it without any data. Every number at or above it is called worthless where it stands: .646, .566, .53, and with 10 dogs *all four* methods, the rival's .665 included. At 100 dogs the square-root form (.505) is still worthless. Only then "vacuous (papers: 1 or more)".
4. **The .1775 line** is known to us and not to the kennel. Call it so, or replace it by what the hidden walk promises for "limit 3 for every dog" at the same number of dogs.
5. **Section 6 moves into section 5** (first pass), in plain words: with a thousand dogs the best promise belongs to "do not adapt" (truth .178), although a learner with .085 is on the list. F7 comes along; the table by walks (E4) stays deeper. The odd behaviour with few dogs gets its one sentence there.
6. **"None broken" is a count, not a proof.** Print it as "0 of n kennels, so below x% with 95% confidence" (0 of 10,000: below .04%). Say that so loose a promise would hide a mistake in the formula as well. What shows that the counting works is the tight one: 4.5% exact for one vote per dog. The proof carries the claim.
7. **Intervals** beside 9.8, 25.7, 25.9 and 11.0%; the exact ones (2.0, 4.5, 4.7) need none. Say that these are for one fixed learner, limit 3 for all.
8. **Relation to the papers, corrections.**
   - Zakerinia et al., theorem 3.2: the square root stands *inside* the average over algorithms, and the within-task root pays only for the choice of the *prior* (their hyper-posterior), not for the choice of the algorithm. Yours has the average inside the root and pays for the whole list in both roots. For one picked learner yours is smaller here (numerator without the dogs' prices, 100 dogs: 12.9 against about 16.1); for spread shares over learners neither is always smaller. Write "for one picked learner slightly smaller", never "smaller".
   - The same remark sharpens yours a little: trust beta can be chosen freely in gap one, since the bound holds for all shares after. Only the 29 different shares before must be paid there, ln 29 in place of ln 174. Optional; one deeper sentence.
   - Amit and Meir, theorem 2: the logs are right; record also the denominators 2(m_i - 1) and 2(n - 1), and that each task has its own root and they are averaged.
   - Pentina and Lampert, theorem 1: right. Its terms fall like 1/sqrt(n) and one over the root of the harmonic mean of the sample sizes, with KL outside any root.
   - Maurer: Theorem 1 for n >= 8. I did not reread it; the smaller cases rest on the exact sums.
9. **Half of the 5% for each gap** is a choice made beforehand. One sentence. Moving it changes a logarithm only.
10. **Section 9** claims that a bound helps when nothing can be hidden, but its own table shows the split level at 10 to 20 walks and ahead later. Honest form: "with one dog and 10 to 20 walks the bound is about as good, and the learner that used all walks errs less." The promise at 10 walks (.53) is itself worthless: say so. Keep the shopping list as the main use.
11. **Length and order.** Nine sections after point 5. The plain answer stands in section 8 and again in 10.
12. **"Trust"** is alpha in M1, a weight between 0 and 1; here beta runs from 0 to 16. One sentence. M1 also has *walks* (Mara's): say "dog" near the first use, so that nobody looks for Mara.
13. Practice 6: run it first, as you say. If the promise does not improve, that is the answer. Practice 4: .308 and 600 are right.

### As a learner
With points 1, 2, 3 and 5 this is one plain story: a number to sign, why eight walks cannot give it, why a hundred dogs hardly can, and one hidden walk that does better. Without point 1, section 4 brings four distributions, three error symbols, G, delta and two roots within one screen; that is where a reader who knows only M1 stops.

### Answers
1. Square root first, because its parts add up in a bar; the sharper number stands beside it every time.
2. **Letters.** No N for walks. The one-dog bound uses **K** (K = 8 walks), the kennel N_task and N_task K. The general lemma in the proof uses **n** for "number of independent observations, dogs or walks". pi-bar and rho-bar: accepted, deeper part only.
3. First pass (point 5).
4. Yes, run before it is printed.

## Author's answer to the design review (25 December 2026)

Checked with own code (`bounds.py`, `dogs.py`, `kennels.py votes`) before the final runs. All 13 points hold and are applied.

1. First pass with two distributions; the learner is picked from a list at the price ln G. General form, pi-bar, rho-bar and the proof in the deeper part. Hyper-prior and hyper-posterior in one sentence.
2. Union bound for one of seven: .556 and .461. Own check adds a limit: from the peaked shares (sharpness 2) the price in shares gives .559 and .465, so for *one* picked rule it only draws level here, because ln(2 sqrt(8)/.05) = 4.73 replaces ln 20 = 3.00. The union bound can also give unequal parts of delta. So the page says: shares pay off when the shares after stay spread, when the list has no end, and when many tasks share that constant. It does not say that good shares beat the union bound for one rule.
3. .5 or more is called worthless at the number itself. 4. The .1775 line is labelled as known to us only. 5. Section 6 merged into section 5. 6. Count with upper limit, proof carries the claim. 7. Wilson intervals. 8. Corrections below. 9, 11, 12, 13: applied. 10. Claim narrowed.

Correction to 4.4 and the ledger. Zakerinia et al., Theorem 3.2, reread in the page text: the task root holds KL(rho||pi) + ln(4 sqrt(n)/delta) over 2n, the same as ours. The within-task root stands inside the average over algorithms, with KL(Q(A)||P) + the prices of the tasks + ln(8mn/delta) + 1 over 2mn; it pays for the hyper-posterior over priors, not for the choice of algorithm. For one picked learner of our list and 100 dogs: ours 12.88 (ln 174 + ln(4 sqrt(800)/.05)), theirs at least ln 29 + 12.76 = 16.1. Ours is slightly smaller in that case only; for spread shares no order holds. Amit and Meir, Theorem 2: each task has its own root, averaged over tasks, with denominators 2(m_i - 1) and 2(n - 1).

Reread as page text (not through a page reader): Dziugaite and Roy, Table 1 (bounds .161 to .223, stochastic test error .032 to .035 for true labels; probability .965); Foong et al., abstract, introduction, corollary 2 with its footnote on N below 8; Alquier, Lemma 2.2 and Theorem 3.2. Rothfuss et al. and arXiv 2410.13577 are not used on the page.

## Final plan, frozen before the final runs

List of 174 learners, K = 8, delta = .05, half of it for each gap. E1: seed 9000, 200,000 dogs. E2 and E3: 2,000 kennels for 5, 10, 20, 50, 100, 200 dogs with seeds 9101 to 9106, 1,000 kennels for 1,000 dogs with seed 9107, 10,000 kennels for 100 dogs with seed 9110. E4: 9300. E5: settings on 9400, score on 9401. E6: 9200, 40,000 kennels. E7: 9500, 400,000 dogs. Practice 6: 9600, 1,000 kennels each for 20, 100 and 1,000 dogs.
"The hidden walk is ahead at a size" is said only if its promise is lower than the sharper bound in at least 95% of the same kennels. "Level" for one dog only if the whole 95% interval of the difference lies within .02.
E1 and E6 were run once while the programs were being written, with the seeds above; their settings were not changed afterwards.
