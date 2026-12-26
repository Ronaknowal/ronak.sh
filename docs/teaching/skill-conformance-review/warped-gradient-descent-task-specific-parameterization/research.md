# Warped Gradient Descent & Task-Specific Parameterization: research and design (stage 1)

Row M17. Id `warped-gradient-descent-task-specific-parameterization`, catalogue title "Warped Gradient Descent & Task-Specific Parameterization", section "Learn a Good Starting Point". Short name `warpgrad`, port 7640 and folder `dist-warpgrad` in stage 2. Sources read 26 December 2026. Only this file was added to the repository. Pilot programs and logs: scratchpad folder `warpgrad/` (`hand.py`, `hand2.py`, `houses.py`, `houses2.py`, `houses3.py`, `guard.py`, `net.py`, `t_net.py`, `pilot_net.py`, `pilot_joint.py`, `pilot_c.py`, `cpu.log`, `papers/*.txt`).

**Title.** The second half does not say what the lesson teaches. Proposal: "Warped Gradient Descent: Learning the Geometry of Adaptation". The decision is the owner's; the catalogue title stays until then.

## 0. Budget and limits

- **Used: 7.2 of 20 processor minutes** (433.6 s in `cpu.log`: every pilot, the slope check included). Peak memory 178 MB. All runs through `small.sh`, one thread, no card.
- Network pilots: **one seed**, 200 houses for choosing, 400 for scoring. A direction, not a result. House pilots: 3 streets.
- The full final plan needs about 17 more minutes (24 in all, **over the guide**); a reduced one about 11.5 (19 in all). Both pass the 80% mark, so **a decision is needed** (section 7).
- Known faults of the pilots, to be repaired before the finals, are listed in 6.4.

## 1. The reader's question and its answer

**Question.** Every new task is a valley of the same awkward shape. Can past tasks teach you to bend the map so that plain downhill steps go straight? And what does that buy over a better start, or a better step for each direction?

**Answer in plain words.** Yes, if the valleys really share their shape. Then a fixed matrix, or fixed layers between the adapted ones, turns the steps, and no step size for each number can do that. But three plain rivals belong beside it.

1. When the shape is fixed and known from the past, the **average curvature of past tasks**, inverted, with one dial that holds back the flat directions, does as well as the learned matrix. In the pilots they draw in every world with houses.
2. In a **network**, a learned start already carries geometry with it. After ten steps it beats every map learned from an ordinary start. The learned map helps most with very few steps, or together with a learned start.
3. Where the family is simple, a **calculation without a network** beats them all.

And if a new valley lies the other way, the learned map does harm: steps that were straight become an explosion.

**After reading, the learner can**

1. say why a step for each number cannot straighten a slanted valley, and find the matrix that does, on two numbers;
2. read that matrix as new dials (a fixed box between hands and valves), and as fixed layers in a network;
3. do one learning step of the box by hand, from the slope before and the slope after a step;
4. tell apart T-net, MT-net and WarpGrad: what is fixed, what is adapted, which slope trains the box;
5. test in advance whether a given box is safe in a given valley;
6. choose between learned geometry, average curvature, a learned start, learned steps and a direct calculation.

**Prerequisites (exact titles).** "MAML (Model-Agnostic Meta-Learning)"; "Second-Order Methods (L-BFGS, K-FAC, Shampoo, Natural Gradient)", sections 1 and 2 only. Helpful: "ANIL (Almost No Inner Loop) & Meta-SGD"; "Eigenvalues & Eigenvectors".

**Short route.** Sections 1 to 4, 6, 7. Section 5 (network) is on the route too, without its deeper part (metric, second-order term).

## 2. Taught elsewhere, reminded here, new here

| Idea | Owner | Here |
| --- | --- | --- |
| Long valley, Hessian, eigenvalues, Newton step, linear solve | Second-Order Methods, sections 1 and 2 | one sentence, link |
| Natural gradient, Fisher, K-FAC | Second-Order Methods, sections 4 and 5 | link; one sentence where WarpGrad is compared with K-FAC |
| Momentum, Adam | Gradient Descent Variants | link; rivals |
| Start learned, slope through a step, first-order version | MAML | one-line reminder, link |
| One learned step for each block or number | ANIL and Meta-SGD, which names "steps that mix weights" as its limit | link; starts where that lesson stops |
| Slope from the end point | Implicit MAML | link only |
| Learned update rules, judging too early | Learned Optimizers | link; the local target of section 4 is a short horizon too |
| A small code moved instead of weights | LEO, CAVIA | link only |
| A fixed matrix that serves a family, and when it cannot | none found | **new** |
| The matrix as new dials; T-nets, MT-nets | none found | **new** |
| WarpGrad: warp layers, induced geometry, local target | none found | **new** |
| Curvature of past tasks as a rival; harm by a foreign valley | none found | **new** |

Share, split or link: a separate lesson is right. No topic note exists for this id. The published Second-Order lesson corrects one valley with that valley's own curvature; here the correction is learned on *other* valleys and must fit a new one.

## 3. The world: a street of terraced houses

A heating engineer balances radiators. In a terraced house downstairs and upstairs each have one valve, but the stairwell is open, so each valve also warms the other floor. The owner names the changes they want. Each evening the engineer turns the valves, the house settles overnight, and next day the thermometers are read again. **Every step costs a day**, so few steps matter. How strongly the discomfort reacts to each valve is found by nudging each valve a little; that is the slope. The engineer is not told the plan of the house.

- The *shape* of the valley comes from the building plan: same street, same plan.
- *Where* its bottom lies comes from the owner's wishes: different in every house.
- Houses with a **weak pump** have the other shape: opening one valve starves the other radiator.

Second job in the same street, for the network: each house gets its own small curve of heat demand over outside warmth and wind, learned from 20 noisy days. The page says that plans, wishes and curves are invented, and what that can show: how methods compare when the shape is shared by construction, and when we break it on purpose. Not how often real tasks share a shape.

Radiators, boilers and a heating engineer appear in no published lesson, data file, neighbouring design or shared term list (search repeated to the end on 26 December 2026).

## 4. Derivations and exact answers (all printed by `hand.py` and `hand2.py`)

**A. The valley.** Settings w = (downstairs, upstairs), plan G = [[2,1],[1,2]] (degrees for each turn), wish r. Discomfort = half the squared miss, ½|Gw − r|². Curvature H = GᵀG = [[5,4],[4,5]], sharpness 9 along (1,1), 1 along (1,−1).

Wish (3, 0): downstairs 3 degrees warmer, upstairs unchanged. The bottom is (2, −1). The slope at (0,0) is (−6, −3). It says *open both*. The right move opens one and **closes** the other.

**B. No step for each valve helps.** By symmetry, over all wishes the best pair of steps is two equal numbers (search: .12 and .12; one evening leaves .383 of a starting .994). For this one wish both slopes ask for opening, so any two positive steps open the upper valve.

**C. The matrix.** P = H⁻¹ = (1/9)[[5,−4],[−4,5]]. P·(6,3) = (2,−1): there in one evening, for every wish. Plain descent with its best step for the long run, .2, leaves 2.88, 1.843, 1.18 of 4.5 after 1, 2, 3 evenings and .052 after 10.

**D. Why one matrix for all houses.** After one step the error is (I − PHᵢ) times the old one. It depends on the plan, not on the wish. Hence the condition: every eigenvalue of PHᵢ must lie between 0 and 2 (P symmetric and positive definite, Hᵢ positive definite, no noise). Exactly one step for all wishes needs P = Hᵢ⁻¹ in every house, thus one common Hᵢ.

**E. The matrix as new dials.** Put a box T between hands and valves: w = Tz. A plain step on z moves w by −αTTᵀ·slope. So a box *is* a matrix P = αTTᵀ, and P is never uphill. Here T = G⁻¹ = (1/3)[[2,−1],[−1,2]] gives GT = I: each new dial warms one floor only. That is the bent map, and the valley on it is round.

**F. Learning the box from the past, by hand.** Let P start as I/9. For one house, the slope of the discomfort after the step with respect to P is −(slope after)(slope before)ᵀ.

| Wish | slope before | after the step | slope there | slope for P |
| --- | --- | --- | --- | --- |
| (3,0) | (−6,−3) | (.667,.333), misses (−4/3, 4/3) | (−4/3, 4/3) | [[−8,−4],[8,4]] |
| (0,3) | (−3,−6) | (.333,.667), misses (4/3, −4/3) | (4/3, −4/3) | [[4,8],[−4,−8]] |

Mean [[−2,2],[2,−2]]. An outer step of 2/9 gives exactly (1/9)[[5,−4],[−4,5]]. It lands in one step because 1/9 was already right along the sharp direction; say so. Nothing in this calculation goes back through a longer walk.

**G. One step, many houses.** For wishes of equal spread in all directions the best matrix for one noiseless step solves mean(HᵢPHᵢ) = mean(Hᵢ). With one common H it is H⁻¹. With unequal houses it is *not* the inverse of the average.

**H. The weak pump.** G′ = [[2,−1],[−1,2]], H′ = [[5,−4],[−4,5]]: sharp and flat swapped. PH′ has eigenvalues 9 and 1/9, so the error along the sharp direction grows by −8 each evening: 4.5 → 146 → 9,217 → 589,825. Both plans equally often: average curvature 5·I, a round valley, and nothing left to bend. The average hides both shapes.

**I. Noise.** Inverse curvature trusts the flat direction nine times as much as the sharp one, noise included. Two plain dials: hold back the flat directions, (H + λI)⁻¹; or shorten the step from evening to evening. With one common plan, wishes of spread 1 and reading noise σ, inverse curvature with steps 1/(j + 1 + σ²), j = 0, 1, …, is the exact best rule (it averages the readings and pulls to no change). For 6 rooms, σ = .5, 4 evenings it leaves .1765. That is the floor of the first table below.

**J. WarpGrad's local target.** Collect the places visited in past walks. At each place take *one* step and judge the place it reaches, on query examples. The target sums over places, so no slope runs back through the walk. The step itself contains the box, so a second-order term remains (their equation 11); equation 12 drops it.

**K. The induced geometry (deeper).** For a warp Ω with Jacobian DΩ, a step in the dials equals, to first order in α, a step in the weights with [DΩ][DΩ]ᵀ. It is positive definite if DΩ has full rank. A bent warp makes this matrix depend on the place. The equality is first order only; for a linear box it is exact.

## 5. The story, section by section

1. **Every step costs a day.** The street, the wish (3,0), the slope that opens the wrong valve. The answer in short, with all three rivals named. *Bridge: would a separate step for each valve repair it?*
2. **A step for each valve cannot turn.** A to C. Drawing of the slanted valley, plain path and straight step. *Bridge: we used this house's plan. Nobody gives it to us. But we have done the whole street.*
3. **One box for the street.** D, E, then F by hand. Lab 1. *Bridge: we learned the box. Could we have calculated it?*
4. **Learned or calculated?** Six radiators, noise, unequal houses. Average curvature, its dial, learned box, steps for each valve, momentum, Adam, floor. Draw said in the text. Then the weak pump and what a simple guard costs. *Bridge: a house has one plan. A network has layers, and its valley changes shape on the way.*
5. **A box between layers.** T-net: y = TWx, W moves and T stays. MT-net: a mask says which rows of W may move. WarpGrad: warp layers, straight or bent, and the local target. Meta-Curvature in one table row. Deeper: K and the second-order term.
6. **What does it buy over a better start?** Heat-demand curves, two starts. After 1, 3, 10, 30 steps. *Bridge: when, then?*
7. **When to bend the map.** Closing table, published tests with conditions, back to the opening.
8. Practice, Readiness, reading.

**Meta-Curvature earns one row, not a section.** It multiplies the slope by learned matrices from the left and the right, keeps no box in the network, and does not force the result to go downhill. The rest repeats E and F.

## 6. Pilot numbers

### 6.1 Six radiators, 4 evenings (`houses3.py`, 3 streets, 200 past and 400 new houses each)

Coupling falls with distance between rooms (exp(−distance/2)). Every arm chose its dials on the past houses, the shrinking of the step included; learned arms start at their plain relative. Mean discomfort in new houses.

| Arm | same plan, noise .5 | plans vary (.2), noise .5 | wishes mostly "all warmer" | past: street only, new: weak pump | past: both kinds, new: weak pump |
| --- | --- | --- | --- | --- | --- |
| do nothing | 2.96 2.97 2.87 | 2.96 2.97 2.87 | 2.85 2.93 3.04 | 2.96 2.97 2.87 | 2.96 2.97 2.87 |
| plain descent | 1.58 1.54 1.45 | 1.55 1.50 1.40 | .262 .252 .248 | .96 1.00 1.01 | .96 .99 1.00 |
| momentum | 1.66 1.60 1.52 | 1.64 1.56 1.47 | .317 .313 .300 | 1.11 1.13 1.14 | 1.08 1.18 1.13 |
| learned step for each valve | 1.51 1.47 1.40 | 1.51 1.45 1.37 | .252 .249 .237 | .93 .98 .98 | .92 .96 .97 |
| **average curvature, damped** | .184 .197 .178 | .399 .457 .357 | .172 .169 .164 | 10¹³ | .79 .80 .82 |
| **learned box** | .182 .200 .176 | .410 .431 .361 | .170 .166 .160 | 10¹³ | .76 .80 .85 |
| learned box + momentum | .191 .205 .185 | .539 .504 .481 | .190 .185 .184 | 10¹² | .91 .96 1.02 |
| floor (4.I) | .1765 | – | – | – | – |

- **The box is worth a lot, learning it is worth nothing extra here.** Against plain descent about eight times less discomfort with one plan. Against the damped average curvature a draw in every column. This null result counts because the same learned arm separates from plain descent and from steps for each valve, by far, in the first two columns.
- **What the learned box found, in one sentence:** "go at full rate where past houses were steep, and hold back only where they were nearly flat." As one dial on the average curvature it does the same. Without a shrinking step the dial matters: raw inverse .76, damped .24, learned .23 (`houses.py`, same plan). With strongly unequal plans (.3) the raw inverse reached 50 to 67.
- **When the wishes lie along the sharp direction** plain descent is already good: .25 against .17. A better map is worth little if nobody walks along the valley.
- **Together:** box and momentum was worse once the step could shrink. In `houses.py`, without shrinking and with unequal plans (.3), it looked better: .70 to .73 against .75 to .76, but there its step was picked on the *new* houses, so that gain is not evidence. So no general sentence.
- **Without noise** a method that learns this house's own curvature from its own slopes (conjugate gradient) gains most when started with the past curvature: .18 to .23 against .36 to .48 for the damped fixed matrix (`houses.py`, plans .3). With noise .5 the plain form fails badly even with its number of rounds chosen on past houses. Print the noiseless row, and call the noisy one "in its plain form".
- **A guard** (`guard.py`: return when an evening made things worse, then small plain steps): weak pump 1.29 to 1.37 instead of 10¹³, plain descent there 1.23 to 1.30. In the ordinary street it costs: about 1.0 instead of .4, and 75% of houses fell back. I suspect the noisy evenings; no arm separates that from unequal plans. An earlier guard that looked only after the first evening (`houses3.py`) **failed**: 6.4 to 7.3 with the weak pump and 3.7 to 4.8 in the ordinary street, worse than doing nothing. The guard's step sizes were set by hand, not tuned.

### 6.2 Heat-demand curves, network 2-16-16-1 (337 adapted weights), 20 noisy days, geometry trained for 10 steps, seed 0

Mean squared error against the true curve on 81 places; average curve .473. Each arm had its step stretched on 200 other houses for 10 steps.

**From an ordinary start** (one network trained on all past houses):

| Arm | 1 step | 3 | 10 | 30 |
| --- | --- | --- | --- | --- |
| plain steps | .159 | .071 | .0407 | .0278 |
| momentum | .157 | .080 | .0352 | .0241 |
| Adam | .215 | .087 | .0399 | .0351 |
| learned step for each block, through the walk | .142 | .059 | .0364 | .0260 |
| average curvature of past houses, damped | .127 | .055 | .0308 | .0233 |
| straight warps, local target without second-order term | .105 | .053 | .0305 | .0203 |
| bent warps, same target | .102 | .049 | .0271 | .0189 |
| straight warps, local target in full | .092 | .038 | .0222 | .0179 |
| straight warps, slope through the whole walk (T-net's way) | .164 | .040 | .0195 | .0155 |
| **learned start, plain steps** | .124 | .033 | **.0156** | .0113 |
| learned start and straight warps together | .128 | .031 | **.0133** | .0103 |

**From an already learned start:**

| Arm | 1 step | 3 | 10 | 30 |
| --- | --- | --- | --- | --- |
| plain steps | .134 | .036 | .0135 | .0095 |
| the start trained on instead | .136 | .035 | .0118 | .0086 |
| learned step for each block | .114 | .030 | .0121 | .0091 |
| average curvature, damped | .090 | .030 | .0129 | .0105 |
| warps, local without / with second-order term | .074 / .071 | .028 / .025 | .0153 / .0128 | .0112 / .0097 |
| warps, through the walk | .126 | .028 | **.0094** | .0072 |
| **no network** (15 products of powers, belief from past houses) | | | **.0047** | |

Reading, as a direction only:

- From an ordinary start warps cut the error after 10 steps to about half, but a learned start does more. **A network's start is also geometry:** many weights draw the same curve and answer a step differently.
- The local target is behind the walk target after 10 steps. My first reason was "it only looks one step ahead". The arm with the second-order term says otherwise: most of the gap (.0305 → .0222 of .0305 → .0195) came from the dropped term. The page may say only what this arm separates.
- What the straight warps found at the ordinary start: the first layer's weights got a step about ten times as large as most others (2.5 against .05 to .13), and hidden directions were stretched unequally (1.8 down to .4). The damped average curvature is the plain form of that and draws with the cheap local target; it loses to the two better targets, and at 1 step also to the cheap one.
- The calculation without a network wins. Say so in opening, section 6, answer, table, Readiness.

### 6.3 Checks

Slopes for start, shared layers and block steps through 3 steps, bent warps included, agree with central differences to 6 or more digits (`t_net.py`). Second-order products are central differences of exact slopes. Time for one outer update, 20 houses, 10 steps: local 22 ms, local in full 52 ms, through the walk 42 ms. So the full local target is *not* cheaper than the walk here. What it saves is memory and long chains; at 10 steps that is no advantage, and the page says it.

### 6.4 Faults found and what follows

1. The first learned matrix (`houses2.py`) lost clearly to its own start (1.0 to 1.6 against .4): it was trained without the shrinking step it was used with. Repaired in `houses3.py`. The page does not print the faulty numbers.
2. The curvature rival in the network took its largest step factor (1): its list must grow (to 3 and beyond) before the finals. The same edge test then applies to **every dial of every arm**, not only to the ends of the flattened list, as the pilot did.
3. Past information differs: warps saw 8,000 houses, the start more, the curvature 150, the calculation 5,000. The final table prints these counts, and the curvature gets 1,000.
4. In the six-radiator pilot the shrinking dial ended at 1, the **edge** of its list, for plain descent, steps for each valve, average curvature and learned box alike; momentum was offered shrinking only up to .25 and took it. The table of 6.1 is therefore provisional. All lists grow together (shrinking to 4, for momentum too).
5. The three streets of `houses3.py` are those of `houses2.py`: the repair was judged on houses already seen. Only the new streets of section 7 count.
6. All network arms were trained for 10 steps. Scores at 1, 3 and 30 say how a map travels, not which map is best for that length.

## 7. Experiment plan, fixed beforehand

New seeds: streets 401 to 410; network worlds 421 to 425; settings on houses drawn from separate seeds, test houses opened once. Programs as in the pilots, with 6.4 repaired. Error capped at 25 for each house, capped houses counted.

| Run | Size | Minutes, from the pilots' logged times |
| --- | --- | --- |
| E1 hand cases, floor | – | under .1 |
| E2 six radiators: the five columns of 6.1, noiseless row, guard | 10 streets | 1.5 |
| E3 ordinary start: eleven arms of 6.2, 400 updates each | 5 seeds, about 130 s each | 11 |
| E4 learned start: plain, trained on, curvature, warps through the walk; no-network rival | 5 seeds, about 50 s each | 4.2 |
| Tests, saved nets for the lab | – | .4 |
| **Full plan** | | **about 17; with the pilots about 24** |
| **Reduced plan**: no bent warps, no block steps, 4 seeds, full local target on 3 | 4 seeds | **about 11.5; with the pilots about 19** |

Both plans pass the 80% mark (16 minutes), so stage 2 starts only with a decision. Time one real seed first and correct these figures. The reduced plan is the default if nothing more is granted; the page then says nothing measured about bent warps or block steps in the network, and quotes the paper only.

**Success, as numbers** (log10 ratio for each seed; 95% t interval over seeds, every seed printed; a second interval over houses).

| Question | Shown if | What could come out otherwise |
| --- | --- | --- |
| Box against plain descent, one plan | upper end below −.5 | then the world shows nothing |
| Learned box and damped average curvature draw | interval within ±.05 in the first two columns | the learned box earns something: say how much |
| Straight warps through the walk beat average curvature, network, ordinary start, 10 steps | upper end below 0 | then the calculated map is enough here too |
| Learned start beats those warps, 10 steps | upper end below 0 | the start does not carry the geometry; section 6 is rewritten |
| Start and warps together beat the start | upper end below 0 | the map adds nothing to a good start |
| The second-order term closes part of the gap | local in full minus local without: upper end below 0 | then no reason is given |

An interval that holds 0 is printed as "not settled". Five seeds find large effects only (t factor 2.78; with four, 3.18); the page says so.

## 8. Drawings

1. The house in section: two radiators, stairwell, two valves, arrows with 2 and 1 degrees.
2. The valley over (downstairs, upstairs): plain path, the slope at (0,0), the straight step to (2,−1); beside it the same ground on the new dials, round.
3. The box: hands, box T, valves, house; what moves and what stays marked by outline, not hue alone.
4. One learning step of P for two wishes, as in table 4.F.
5. The street box in a weak-pump house: three evenings, each eight times further out.
6. Six radiators: every street as a dot, arms in rows, floor as a line.
7. Network strip: adapted layers and warp layers alternating; T-net, MT-net, WarpGrad as three rows.
8. Two targets: slope back through the whole walk; one step from each visited place.
9. Error over 1, 3, 10, 30 steps for the two starts.

No green. Hue follows the arm through drawings 6 and 9.

## 9. Labs, playing at once

- **Lab 1, bend the map.** Two numbers of the box (own valve, other valve), the wish, evenings. Both maps side by side: valves and new dials. Opens at the plain step with wish (3,0). Readout: discomfort for each evening. Question: which box goes straight for *every* wish?
- **Lab 2, one box, two kinds of houses.** Share of weak-pump houses in the past, and which house comes next. The box is calculated by 4.G or as average curvature. Shows PH's two eigenvalues beside the band from 0 to 2, and the walk. Null state: half and half, where the box is plain.
- **Lab 3, start or map?** Saved networks of one named seed: a new house, 0 to 30 steps, plain start, warps, learned start, and the calculation. The mean over all houses stands beside the one house.

Values outside the frame are marked as outside, never clamped. No lab state may show a practice number.

## 10. Practice (answers here, not in the body)

1. *Two ovens on one flue.* Plan [[3,1],[1,3]], wish (8,0). (H = [[10,6],[6,10]], P = (1/64)[[10,−6],[−6,10]], slope (−24,−8), move (3,−1).)
2. *Is this box safe?* The box of task 1 in a bakery with curvature 12 in both directions. (Eigenvalues 3 and .75: no. Any shortening below 2/3 makes it safe.)
3. *Can a box point uphill?* T = [[1,1],[0,1]], slope (1,−3), step .1. (TTᵀ = [[2,1],[1,1]], move (.1, .2), slope·move = −.5, downhill. With T = [[1,1],[1,1]] the direction (1,−1) can never be walked.)
4. *Which numbers move?* A cell y = TWx with 5 inputs and 4 outputs; the mask opens 2 rows. (10 of 20 entries of W move; the 16 of T stay. The change of y lies in the plane of the two opened columns of T.)
5. *Read a report.* "Our warp layers beat K-FAC, so geometry learned from past tasks beats curvature." K-FAC used only the new task. (Missing: curvature from the *same* past tasks, damped and tuned; a learned start with equal training; the number of steps.) Section 4 shows such an arm: change the wording so that the learner has to name what each side has *seen*.
6. *Repair a program.* The warp layers were left in the list handed to the inner optimiser. Name the symptom and write the test. (T changes inside a task; test that the shared layers are bit for bit equal before and after.)

Tasks 1 to 3 were run (`hand2.py`), 4 was counted by hand. 5 and 6 are open; 6 must be carried out in stage 2.

## 11. Symbols and words

| New here | Meaning, this lesson |
| --- | --- |
| **G**, r, w | building plan (degrees for each turn), the wish, valve settings. G is a likeness matrix in M9, r a return in RL |
| H, H_i | curvature GᵀG. In a network the Hessian of the support loss, as in MAML |
| **P** | matrix that multiplies the slope. Not M37's particles |
| **T**, z | the box (shared), the new dials. Bold T, never the task 𝒯. z is no latent variable here; said once |
| λ | strength of the damping; differs from the rope in Implicit MAML |
| ψ | the shared numbers of the warp layers. Papers: WarpGrad φ, which is the adapted weights in this module |
| *box*, *dials*, *bent map* | the story's words for T, z and the ground seen from z |
| *warp layer*, *straight / bent warp* | fixed during a task; linear / with a nonlinearity |
| *local target* / *through the walk* | judge one step from each visited place / slope back through all steps |
| *weak pump* | valley with sharp and flat directions swapped |

Kept: θ, φ_i, S_i, Q_i, α, η, J, *block*, *walk*, *past* and *new tasks*. T-net's paper writes K for shots and L for layers; WarpGrad writes K for steps.

Worlds taken: heating engineer, radiators, weak pump, heat demand of houses (M17). Practice: two ovens on one flue. Seeds used in pilots: streets 100 to 102, 200 to 202, 300 to 302; network world 0.

## 12. Links

Out: the prerequisites; `anil-almost-no-inner-loop-meta-sgd`, `implicit-maml-imaml`, `learned-optimizers-learning-to-optimize`, `leo-cavia-latent-space-meta-learning`, `gradient-descent-variants-sgd-adam-adagrad-rmsprop-lamb-lars`. In: Implicit MAML, LEO/CAVIA and the ANIL design already name this lesson. Checked in `navigation.js` for the prerequisites, Implicit MAML, Learned Optimizers and this lesson; the ANIL and LEO ids are taken from the brief and must be checked again. When this was written, ANIL was not in the lesson manifest.

Borders: MAML keeps the start and its slope; ANIL the step for each block; Implicit MAML the slope from the end point; Learned Optimizers the rule and long trainings; here the geometry between the steps. "A start carries geometry too" extends MAML's "Same drawing, different movement": remind and link, do not show that figure again.

## 13. Claim ledger

[T] read in the text of the PDF, at the place named.

| Claim | Source and place | Conditions | Read |
| --- | --- | --- | --- |
| Cell y = TWx; W adapts, T does not; step on y is −αTTᵀ∇_A L x with A = TW | Lee and Choi 2018, arXiv 1801.05558 v3, sec. 3.1, 4.1, eq. 3, 4, 16 | one cell, input held fixed; T invertible in their derivation | T |
| MT-net: mask for each row of W, drawn anew for each task; can confine the change to any subspace, only thanks to T | same, sec. 3.2, eq. 8 to 11, propositions 1 and 2 | existence statements | T |
| Both are trained by the slope through the inner step | same, algorithms 1 and 2 | | T |
| Sines, 10 examples: MAML .71 ± .07, Meta-SGD .53 ± .09, T-net .56 ± .06, MT-net .49 ± .05 | same, table 1 | their sines also vary in frequency (.8 to 1.2): not this module's sine tasks. First two rows copied from Li et al. | T |
| Inner step from .0001 to 10: MAML .71 to 171.92, T-net .56 to 4.15 | same, table 2 | 10-shot sines | T |
| miniImageNet, 5 classes, 1 example: MAML 48.70, Meta-SGD 50.47, T-net 50.86, MT-net 51.70, all about ± 1.8 | same, table 3 | intervals overlap | T |
| Warp layers between adapted layers; preconditioning by their Jacobians; bent ones make it depend on the data | Flennerhag et al. 2020, arXiv 1909.00025 v2, sec. 2.2, eq. 6 | | T |
| Metric G⁻¹ = [DΩ][DΩ]ᵀ; equality to first order | same, sec. 2.3, eq. 7 to 9 | Ω not degenerate | T |
| Local target over visited places; second-order term; version without it | same, sec. 2.4, eq. 11, 12 | cost still grows linearly with the steps (their conclusion) | T |
| Dropping the term: 84.4 ± 1.7 to 83.1 ± 2.7; online instead of stored places: 76.3 ± 2.1 | same, table 3 | Omniglot, 20 classes, 100 steps, 25 past alphabets, 4 runs. The caption says "test error", the column "accuracy"; the text agrees with accuracy | T |
| miniImageNet 1 / 5 examples: MAML 48.7 / 63.2, Warp-MAML 52.3 / 68.4; tieredImageNet 51.7 / 70.3 and 57.2 / 74.1 | same, table 1 | search of 50 settings for each condition; some rivals taken from the literature; warp layers add weights | T |
| tieredImageNet, 640 examples: Leap 73.9 ± 2.2, Reptile 76.52 ± 2.1, Warp-Leap 80.4 ± 1.6. Omniglot, 100 steps: Leap 75.5 ± 2.6, Reptile 70.8 ± 1.9, **plain finetuning 76.4 ± 2.2**, Warp-Leap 83.6 ± 1.9 | same, table 1, sec. 4.2 | Warp-Leap has a learned start *and* warps. Rows are scrambled in the extracted text; the pairing is confirmed by the gaps the text states (2.6 and 3.88; 8.1 and 12.8) and by table 2 (finetuning 76.4, Reptile 70.8). The page itself was not seen as an image | T |
| One past alphabet: WarpGrad 49.5 ± 7.8, finetuning 53.8 ± 5.0, K-FAC 56.0, SGD 51.0; with 3 or more it leads (68.8 against 64.6 for finetuning) | same, table 2, sec. 4.2 | text and table agree: a single task is the exception. Useful for "how many past tasks" | T |
| From a random start: SGD 40.1 ± 6.1, K-FAC 58.2 ± 3.2, straight warps 68.0 ± 4.4, bent 81.3 ± 4.0 | same, table 4 | K-FAC had **no past tasks**; 4 seeds | T |
| Learned geometry is not close to the inverse Fisher matrix; the reason is offered as likely, not shown | same, appendix G, fig. 9 | one configuration | T |
| Meta-Curvature: learned matrices on the slope from several sides; not forced to go downhill; learned with the start through the step | Park and Oliva 2019, arXiv 1902.03356 v3, sec. 3.2, 4 | | T |
| Its reason for learning instead of computing curvature: the task's own few examples give a curvature that overfits | same, sec. 1, 3.1 | their argument | T |
| Sines, 5 / 10 examples: MAML .686 / .435, Meta-SGD .482 / .258, step for each layer .528 / .269, MC2 .405 / .201 | same, table 1 | one step | T |
| Earlier learned preconditioners were not kept positive definite; a version that depends on task and step | Kang et al. 2023, arXiv 2304.01552 v2, abstract, sec. 1 | "not kept" does not hold for T-nets, where TTᵀ is never uphill: quote with that remark or leave out | T, first part only |
| No comparison with the average curvature of past tasks found in the experiment tables of the first two papers | own reading of 1801.05558 and 1909.00025 | say "in the tables we read"; Meta-Curvature's appendix not read | T |
| Everything in sections 4 and 6 | own programs | as stated there | run by me |

Reading passages by the authors' released code was not done. Before stage 2 compares our warps with "WarpGrad" by name, the public repository's update must be read; until then the arms are named after what they compute.

The design was drawn from pilots, not from the finals: every sentence about who wins in a network rests on one seed.

## 14. Questions for the review

1. Full plan (about 17 more minutes, 24 in all) or reduced plan (about 11.5, 19 in all)?
2. The learned box draws with the calculated one in the houses, and a learned start wins in the network. I make both the point of the page. Agreed?
3. The network world is easy for the calculation without a network (.0047). I keep it, because the question is what the map changes in a network. Agreed?
4. Is one row for Meta-Curvature enough?
5. Title: accept the proposal, for the owner to decide?

DESIGN READY

**Story in ten lines.** (1) An engineer balances radiators, and every step costs a day. (2) The slope says open both valves, the answer is to close one. (3) No step for each valve can turn the move; a matrix can, (1/9)[[5,−4],[−4,5]], for every wish. (4) The matrix is a box that turns two valves into one dial for each floor. (5) Two past houses teach that box in one step by hand. (6) With six radiators and noise the learned box is about eight times better than plain descent, and no better than the average curvature of past houses with one dial. (7) In a house with a weak pump the same box explodes. (8) In a network the box becomes fixed layers between adapted ones: T-net, MT-net, WarpGrad. (9) In a one-seed pilot, from an ordinary start they halve the error after ten steps, a learned start does more, and both together do best; a calculation without a network beats them all. (10) Bend the map when valleys share their shape and steps are dear, and first try the curvature of the past.

## Design review (26 December 2026, independent design reviewer for META)

**APPROVED WITH CHANGES.** The hand case is right and worth its place, and the order of the arms in the network held on two more seeds. Before the finals: one plain rival is missing in the houses and takes away a good part of the box's lead; the "calculated" rival was given the building plans, which nobody in the story has; the guard has a cheap repair; and the plan can be cut to fit.

Own checks: `scratchpad/metareview/m17a.py` and `m17c.py` (six radiators, own walks and searches; the learned box with the author's slope), `m17b.py` (network seeds 1 and 2, with the author's `net.py` and training loop), logs `r26_*.log`. About 4.5 processor minutes. My street seeds are 9000 to 9005; one reading noise (.5).

### What I recomputed
| Matter | Result |
|---|---|
| Table 4.F: slopes before and after, both slopes for P, outer step 2/9 gives (1/9)[[5,-4],[-4,5]] | right |
| Best equal step .12; share of discomfort left .390 (exact, wishes equal in all directions) | right (.383 of .994 is the drawn version; print .390) |
| 2.88, 1.843; weak pump x64 each evening; formula 4.G; floor .1765 | right |
| Practice 1, 2 and 3 | right |
| Learned box equals curvature from exact plans, 6 streets | found again: .179 / .179 (one plan), .372 / .366 (plans vary) |
| WarpGrad table 1, seen by me as a page | every number and pairing in the ledger is right |

### Changes

1. **Hand example: say the conditions in one place.** (a) "No step per valve can close a valve that the slope says to open" holds for *positive* steps and for *one evening*. On later evenings the slope itself turns: with step .2 the upper valve goes .6, -.36, .02, -.59. So the sentence is about the first move, and the price is days. (b) "One matrix, for every wish" needs the same curvature in every house, an invertible plan and no noise. Positive definite is what makes every step go downhill; it is not what makes one step enough. (c) The box is learned in one step because the two wishes point in different directions, because 1/9 was already right along the steep direction, and because 2/9 was chosen. Say all three.

2. **Missing rival: one shared step for each evening.** Four numbers, the same for all valves, tuned on past houses. My search starts from several orders and finds "big first, then small" (about 50, 16, 4, 1 times the safe size):

   | Six radiators, 6 streets, mean discomfort | one plan | plans vary (.2) |
   |---|---|---|
   | plain, one step (shrinking up to 4) | 1.28 | 1.37 |
   | **one step for each evening** | **.57** | **1.10** |
   | curvature from exact plans | .179 | .366 |
   | learned box | .179 | .372 |
   | floor | .1765 | |

   So "about eight times less than plain descent" becomes about seven times (one plan) or four times (plans vary) against one shrinking step, and about **three times** against the best plain rival in both worlds. Print that. It teaches something too: steps of different length help without turning anything, only turning the move does the rest. This rival also blows up in weak-pump houses (4.0 when plans vary, 28,000 with one plan), so harm by a foreign valley is not special to a box.

3. **Who knows what.** `houses3.py` gives the curvature rival the exact plans of the past houses, and trains the box through the exact plans too. The engineer has neither. Measured from readings only:

   | Curvature of past houses from | one plan | plans vary |
   |---|---|---|
   | exact plans | .179 | .366 |
   | the slopes seen on ordinary past walks, 200 houses | .263 | 1.04 |
   | nudges: 5 readings in each of 50 / 200 / 1,000 houses | .196 / .185 / .180 | .400 / .408 / .367 |

   Ordinary walks hardly move along the flat directions and so do not show them. Deliberate nudges do. This answers "what does a learned geometry still give": here nothing, *if somebody measures on purpose*. Use the nudged version (200 houses) as the rival on the page and name the exact one as its limit. Train the box from slopes only as in 4.F, or say that its training used the plans. A box trained from slopes only was not run by either of us.

4. **The guard.** The second guard costs so much because it reads every small worsening as an alarm; readings are noisy, so small worsenings are normal. Rule: "go back to the start if the discomfort is more than 20 times that of the first day, then small plain steps". In ordinary houses .368 against .366 without a guard (at most 1% sent home), in weak-pump houses 1.59 instead of 10^13, plain descent there 1.01. At 5 times it costs .54, at 1 time 1.57 with 7 of 10 houses sent home. Keep one guard in two sentences with this trade-off, choose the limit on past houses only, and drop the two failed guards. It does not make the box useful there; it stops the harm.

5. **How the harm is told.** Not 10^13. Say: "after the first evening practically all houses are worse than before (print the share), and each further evening multiplies the miss", with the hand case (4.5, 146, 9,217) and the share of houses worse than doing nothing (all). Add the test in advance: eigenvalues of P H between 0 and 2, and that it needs readings from the new house.

6. **Lists.** With shrinking up to 4 plain descent takes 3 or 4 (two of three streets shown at the edge when plans vary), the box and the curvature take 1 to 1.5. Go to 8 for all arms. Fresh streets 401 to 410 for *every* row of 6.1, also the noiseless one; the pilot streets 100 to 302 and my 9000s are used up. Momentum stays, tuned with the same shrinking list. Adam may go in the houses.

7. **Centre and opening.** "The calculated curvature draws, the learned start wins" is honest, but as an opening it reads as "do not use this". Better centre: *turning the move is worth much; learning the turn is one of three ways to get it.* The opening promises: we will see what a turned step is worth, who can calculate it, and when learning it adds something to a good start. The adding is the positive result of the page (change 8). "A network too large to invert" is an argument here, not a result: 337 numbers can be inverted. Mark it so, and lean on WarpGrad's tables for the large case.

8. **Network: what may be stated.** I ran seeds 1 and 2 (ordinary start, 400 updates, error after 10 steps, 400 houses):

   | Arm | seed 0 (author, 500 updates) | seed 1 | seed 2 |
   |---|---|---|---|
   | plain steps | .0407 | .0367 | .0396 |
   | average curvature, damped, wider list | .0308 (author's list) | .0915, blew up in some houses | .0315 |
   | straight warps, through the walk | .0195 | .0180 | .0221 |
   | learned start | .0156 | .0152 | .0169 |
   | learned start with a step for each block | not run | .0139 | .0154 |
   | learned start and warps | .0133 | .0120 | .0131 |

   Same order in every seed. log10 ratios: start against warps -.10, -.07, -.12; both against start -.07, -.10, -.11. With five seeds and this spread the interval is about ±.03, so these two rankings can be stated if the finals agree. **New rival, required:** learned start plus a learned step for each block. Without it "the box adds to the start" may only be "steps for each layer add to the start". In my two seeds the box still leads by about 14%.
   May be stated after the finals, if the interval excludes 0: warps beat plain steps; start beats warps; start and warps beat start and block steps; the calculation without a network beats all. May *not* be stated: anything about bent warps, about 1, 3 or 30 steps as a ranking (training was for 10), and "curvature loses" without its blown-up houses: print median and number of capped houses, and choose its damping by the mean over validation houses with the cap in place.

9. **Keep the network world.** It carries sections 5 and 6, and the no-network rival belongs in every place where the result is told. No smaller world.

10. **Papers.** T-net and MT-net: start, box and (MT) mask are trained by the slope through the inner step. WarpGrad: only the warps by the local target; the start by any other method. Meta-Curvature: start and matrices together, through the step. Give one table with these three columns: what is shared, what moves, which slope trains it. Under WarpGrad's table 1 say: Warp-MAML there uses *straight* warps, trained online, with a start trained by MAML, "as close to T-Nets as possible" in their words, so that table does not test the bent map or the stored places. At one example its interval (52.3 ± .8) overlaps T-net's (51.7 ± 1.8) and CAVIA's (51.8 ± .7). Finetuning in the Omniglot column has several heads and no meta-training. Tables 2 to 4 sit on pages that I did not look at as pictures: do that before printing them. One row for Meta-Curvature is enough. Kang et al.: leave out.

11. **Borders.** M15 owns the step for each number and block; start from its limit in one line. M16 owns slopes from the end point. M22 is a link. M32 owns learned rules, step schedules and judging too early: the shared step for each evening is a *rival* here, with a link and no theory. The published second-order lesson corrects one valley with its own curvature; say this difference in the first lines of section 3. In section 6 link MAML's figure, do not repeat it.

12. **Length.** Sections 1 to 7 are right. Section 4 may show one table with three columns: one plan, plans vary, weak pump. The "wishes mostly all warmer" column becomes one sentence, "both kinds of houses" stays in lab 2. The conjugate-gradient row goes to the deeper part or out.

### Open questions
1. A third plan, below. 2. Agreed with the centre of change 7. 3. Agreed. 4. Yes. 5. The title is the owner's decision; I support the proposal.

### Plan (about 12.5 minutes; about 20 with the pilots)
| Run | Minutes |
|---|---|
| Houses: 10 streets, three columns, with one step for each evening, nudged curvature, guard | 1.5 |
| Network, ordinary start, **5 seeds**, 400 updates: plain, momentum, average curvature (500 houses, list of about 60), step for each block, warps local without and with second-order term, warps through the walk, learned start, start and blocks, start and warps, no network | about 10.5 (my two seeds took 99 s each for six arms on the loaded machine) |
| Saved networks, tests | .5 |

Dropped: bent warps, the whole second table (already learned start), Adam. If the clock of the first seed says more than 135 s, drop the second-order term to three seeds and state no reason for the gap. Stop and ask at 22 in all. Four seeds are too few (t factor 3.18).

### Limits
I did not run the local targets, momentum in the network, the no-network rival or the no-noise case. My schedule search is a coordinate search and may miss a better order. No command was refused.

## Frozen plan for stage 2 (written 26 December 2026, before any final run)

**Checked with my own code first.** (a) *A box from slopes only works.* The slope read on the next evening is the "slope after", so an ordinary past walk already holds what table 4.F needs; no plans, no second-order term, nothing through the walk (`slopebox.py`, used-up streets 9000 to 9002): .175, .179, .186 with one plan and .380, .361, .374 when plans vary, against .179 and .366 to .372 with exact plans. It needs many readings: 300 visits to 50 houses, 5 readings each (75,000); a third of that is clearly worse (.32 and .49 in street 9000). Nudges need 1,000 readings. (b) *One step for each evening*: .98 and 1.14 in street 9000 (reviewer .57 and 1.10 as means of six streets). (c) *Nudged curvature*: .176 and .374. (d) *A tuned plain step is bold on the first evening too*: in a weak-pump house 99.75% are worse after it, and later small steps repair that. So "worse after the first evening" alone is not special to the box; the page must add that the box's miss goes on growing. (e) *Guard*: my first version went home and then took the tuned plain steps, whose bold first one ruins it (24); after going home the safe step 1.5/top is used, as in the review.

**Programs.** `public/learn-code/warped-steps/`: `radiators.py`, `street_test.py`, `curves_net.py`, `test_curves_net.py`, `curves_test.py`. Checksums (first 12 digits of SHA-256) below.

**Houses.** Streets 401 to 410, 200 past and 400 new houses, 4 evenings, reading noise .5, all in one call. Conditions: one plan; plans vary (.2), and with that the weak pump; plans vary without noise; wishes "all rooms alike". Arms: nothing; one shrinking step; momentum with shrinking; one step for each evening; learned step for each valve; learned box (both from slopes only, same round start, same visits); curvature from nudges (200 houses, 5 readings each); curvature from exact plans (limit); box learned on from the nudged curvature (both together). Dials on past houses only. The shrinking list runs to 8 and goes on while its last value wins; the size list goes on at both ends. The box is learned with shrinking 1/(1+j) and gets the same final dials as the curvature. Guard: home if the discomfort passes c times the first day's; c = the smallest of 1, 2, 5, 10, 20, 50 that costs at most 5% on past houses; then the safe step.

**Network.** Worlds 421 to 425, one call each. Common start: one network trained on past houses together. Arms: plain, momentum, average curvature of 500 past houses (60 settings, more if an edge wins), a learned step for each block, fixed layers by the local target without and with the second-order term, fixed layers through the walk, learned start, learned start and block steps, learned start and fixed layers, no network. 400 updates of 16 houses, 10 steps. Dials on 200 houses, exam on 400 others, once. Error capped at 25 for a house, capped houses counted. After ten steps only; steps 1 and 3 are drawn without a ranking.

**What counts** (log10 ratio for each street or world, 95% t interval over them).

| Line | Shown if | Otherwise the page says |
| --- | --- | --- |
| Box beats the best plain rival (one step for each evening), one plan and plans vary | upper end below 0 | turning the move is not worth more than pacing it |
| Box and nudged curvature draw | interval within ±.05 | who leads, and by how much |
| Exact plans add little to nudges | interval within ±.05 | how much is lost by measuring |
| Fixed layers through the walk beat plain steps | upper end below 0 | the box buys nothing in the network |
| Learned start beats those fixed layers | upper end below 0 | the two are not told apart |
| Start and fixed layers beat start and block steps | upper end below 0 | the box adds no more than a step for each layer |
| No network beats all | upper end below 0 against the best network arm | – |
| Second-order term closes part of the gap | upper end below 0 (full minus without), on the seeds run | no reason is given |

"Average curvature loses in the network" is stated only with its median and its number of capped houses. An interval that holds 0 is printed as "not settled".

**Clock.** Used before this plan: 8.7 minutes. Planned: houses 1.7, network 5 x about 115 s = 9.6, lab and program checks .3; end near 20.3. Limit 22. Stop at 18 and compare. **Cuts, in this order:** if the first world takes more than 135 s, the local target with the second-order term runs on three worlds only and no reason is given; then momentum in the network; never the number of worlds.

```
ae5e920a1d12 *curves_net.py
ad9939aec102 *curves_test.py
1e53950d4de7 *radiators.py
a5c1e5eae4fb *street_test.py
96df79b00a96 *test_curves_net.py
```

## After freezing: deviations and results (26 December 2026)

**Deviations.**
1. *One step for each evening, one plan.* The frozen search stopped at .933, far above the reviewer's .57. After the finals were seen, `pacing_test.py` searched again, only for this rival and condition, in the rival's favour: .550. The page prints this and names the first number. When plans vary, a wider search on one street outside the finals changed the third decimal only.
2. *Cut 1.* The local target with the second-order term ran in worlds 421 to 423 only, to keep the total clock, although the first world took 125 s and not 135. `curves_test.py` got an optional argument "arm to leave out" for this; nothing else in it changed, so its checksum differs from the list above. No reason is given for the gap.
3. *Telling of the harm.* "Practically all houses worse after the first evening" also holds for ordinary houses (88% with the box, 93% with plain steps), which recover. So the page tells size and growth, and says why the first morning proves nothing.
4. *Dials at an edge.* Momentum took .1, the smallest value offered, in 19 of 20 searches in the houses, and .3, also the smallest, in all network worlds. Below that lies the arm without momentum, which stands beside it.

**Success lines.**

| Line | Ratio (95% t interval) | Verdict |
| --- | --- | --- |
| box / one step for each evening | .33 (.32 to .34) one plan; .34 (.34 to .35) plans vary | shown |
| box / nudged curvature | .97 (.96 to .98); 1.00 (.99 to 1.01) | draw |
| exact plans / nudges | .97 (.96 to .98); .99 (.98 to .99) | little |
| fixed layers through the walk / plain steps | .48 (.42 to .56) | shown |
| learned start / fixed layers | .81 (.73 to .89) | shown |
| start and layers / start and block steps | .89 (.84 to .94) | shown |
| no network / best network arm | .40 (.35 to .45) | shown |
| local full / local without, three worlds | .73 (.57 to .95) | shown, no reason stated |
| fixed layers / average curvature | mean .43 (.17 to 1.11), median house .58 (.51 to .67), 2 capped houses in world 424 | mean not settled |

All raw scores: `public/learn-code/warped-steps/results/`; all tables: `summary.stdout.txt`.

**Budget.** About 21 processor minutes in all (17.35 before the last batch, then .14 for the second pacing search and 3.7 for worlds 424 and 425), limit 22. Checks for the page are runs of a few seconds.
