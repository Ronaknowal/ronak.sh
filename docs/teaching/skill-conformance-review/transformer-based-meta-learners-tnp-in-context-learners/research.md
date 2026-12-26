# Transformer-Based Meta-Learners (TNP, In-Context Learners): research and design (stage 1)

Row M27. Id `transformer-based-meta-learners-tnp-in-context-learners`. Short name `tnp`. 26 December 2026. Topic note in `docs/teaching/topic-notes/`: none. Only this file was added to the repository. Programs, outputs and paper texts are in the scratchpad folder `tnp/` (`prog/`, `prog/out/`, `papers/`).

## 1. The question and its answer

**Question.** If a transformer is trained on thousands of small made-up tables, can it read a new small table once and predict as if it had been fitted to it, and what does it owe to the made-up tables?

**Answer in plain words.** Yes, and what it owes them is nearly everything. For a new table, the best forecast is a share: among all made-up tables that look like yours so far, how often is the answer yes? A network that is scored on hidden rows of made-up tables is pushed towards exactly that share, and it needs nothing but a program that makes tables. After training it reads a new table in one pass and changes no weight. In our small world it comes close to the exact share. With the right shapes among its made-up tables it beats a Gaussian process and logistic regression on fields with a sharp cut, and it draws with them or loses where their own assumption already fits. If the makers of the tables left the real rule out, the forecast is still given calmly, but it is that of the wrong collection. More rows of the real table can then make it worse. And where the rules can be listed and the fit of each can be computed, the plain list is exact and the network is only an approximation of it.

**After reading, the learner can**

1. compute the best forecast for a small table by counting made-up tables, and say why the log score leads a network there;
2. write a table as a set of tokens and draw who may see whom;
3. show by hand and by program that swapping known rows changes nothing, and name two things that break this;
4. say what is lost when asked rows are forecast apart, and how the three transformer neural processes treat it;
5. say what a forecast means when the real table does not come from the made-up ones;
6. read a claim about TabPFN with its size limits, its test tables and its authors;
7. choose between a listed set of rules, a Gaussian process, a ridge or tree model and a pretrained table reader.

**Prerequisites (exact titles).** Self-Attention & Multi-Head Attention; Meta-Learning Problem Formulation. Helpful, not needed: Bayesian Inference & Conjugate Priors; Conditional Neural Processes (CNP) & Neural Processes; Gaussian Processes (GP); Decision Trees & Random Forests.

**Short route.** Sections 1 to 5, 7 and 9. Section 6 and the parts marked "Deeper" can be skipped.

## 2. The world: a cart of melons

A market trader buys melons by the cart. Every cart comes from another field, and every field has its own link between what can be measured from outside (the tone of the knock, the size of the yellow patch) and what is inside. The farmer lets the trader cut open twelve melons. The rest must be judged uncut. **There is no book of past carts.** So the trader's niece writes a program that makes up fields and carts, thousands of them.

That missing book is the reason this world is not the one of the other lessons of the module: there the past was collected, here it is invented. "What does it owe to the made-up tables?" is then a real question of the story.

| In the world | In the theory |
| --- | --- |
| one cart | one task T_i, one small table |
| a cut melon: tone, patch, sweet or not | a known row (x_j, y_j); support set S_i |
| an uncut melon | an asked row; query set Q_i |
| the program that makes up carts | the prior p(T) |
| the forecast "sweet with chance .78" | q_theta(y = 1, given x and S_i) |

All of it is invented, and the page says so. The answer is yes or no, so one chance is the whole forecast. No bell or bars are needed, and the exact answer always lies within reach of the network's output. Checked against the worlds listed in `sm-terms.md` (all META rounds): free.

**Tiny world (by hand).** Melons ring or sound dull. Three kinds of field:

| Kind | share of fields | ringing sweet | dull sweet |
| --- | --- | --- | --- |
| ringing ones are sweet | 1/2 | .9 | .1 |
| dull ones are sweet | 1/4 | .1 | .9 |
| sound says nothing | 1/4 | .5 | .5 |

**Main world (by program).** Two measures, each spread evenly from −1 to 1.
- *Step fields:* one measure, one cut, one side sweet: 2 measures × 2 sides × 39 cuts × 3 levels of certainty (.8, .9, .97) = 468 rules.
- *Slope fields:* both measures weighed together, chance = sigmoid(k(u·x − c)): 48 directions × 21 offsets × 4 steepnesses (2, 4, 8, 16) = 4,032 rules.
- *Ring fields:* sweet inside (or outside) a circle: 25 centres × 4 radii × 2 × 3 = 600 rules. No default program contains them; they are the "field nobody thought of".

The lists are finite on purpose: the exact answer is then a weighted sum over all rules, with no approximation.

## 3. What is taught elsewhere, reminded here, new here

| Idea | Owner | Here |
| --- | --- | --- |
| Queries, keys, values, softmax, heads, cost n² | Self-Attention & Multi-Head Attention | two sentences and a link. Its practice 4 already has "duplicate points"; here the point is the *count of evidence* |
| Position numbers | Positional Encodings: Sinusoidal, Learned, RoPE and ALiBi | link; here only the reason to leave them out |
| Kernels, posterior, classification with a GP | Gaussian Processes (GP) | link; a fitted GP is a rival |
| Updating a belief | Bayesian Inference & Conjugate Priors; Bayesian Meta-Learning (BMAML, VERSA) | the words *belief before* and *belief after*; the counting of made-up tables is new |
| Forecasts from a few readings in one pass, average as summary, latent draw, whole nights, feeding guesses back | Conditional Neural Processes (CNP) & Neural Processes | one reminder in section 4, one in section 6. No repeat of its door-width story |
| Order that matters, memory of a stay | Recurrent Meta-Learners (RL², SNAIL) | one line: there the meals have an order that counts, here the rows have none |
| Past and new tasks | Meta-Learning Problem Formulation | words only |
| Trees, forests, boosting | Decision Trees & Random Forests; Gradient Boosted Trees (XGBoost, LightGBM, CatBoost) | rivals and one paragraph |
| When language models learn in context; what is computed inside | In-Context Learning as Meta-Learning; Task Vectors & Gradient Descent in Transformers | one sentence with two links. We do not claim how our network does it |
| Beliefs in decision problems | Meta-RL: PEARL, VariBAD & Context-Based Adaptation | no more than a link |
| **New** | | the made-up tables as the whole source of knowledge; the proof that training gives their share; masks for sets of rows; swapping rows; TNP-D, TNP-ND, TNP-A; prior-fitted networks; TabPFN 1 to 3.5; the wrong prior |

## 4. Derivations and exact numbers

All hand numbers were computed twice, by formula and by counting 1,000,000 made-up carts (`hand.py`, `hand2.py`).

**D1. The best forecast is a share.** One ringing melon was cut and is sweet. Weight of each kind: 1/2·.9 = .45, 1/4·.1 = .025, 1/4·.5 = .125, together .6. Belief after: .75, .042, .208. The next ringing melon is sweet with chance (.45·.9 + .025·.1 + .125·.5)/.6 = .47/.6 = **.7833**. Counting: of 1,000,000 made-up carts, 600,320 began with a sweet melon when the first one rang, and in 78.4% of those the next was sweet too. After two sweet ringing melons: **.8426**; after six: .894.

**D2. Why the log score leads there.** Fix one look of the known rows and one asked row. Among made-up tables with this look let the share of sweet be p. If the network says q, its average score is p ln q + (1 − p) ln(1 − q). The slope p/q − (1 − p)/(1 − q) is zero only at q = p, and the curve bends down on both sides. With p = .7833: saying .6 scores −.5987, saying .7833 scores −.5227, saying .9 scores −.5814. What is lost by saying q instead of p is the KL divergence from p to q (Müller et al., Corollary 1.1). *Conditions:* the score is averaged over the program's own tables; the network can produce that share for every look; training finds it. None of the three is guaranteed by the proof. It says where the bottom is, not that we reach it. The network never sees a rule and never computes a fit; samples are enough.

**D3. Why not just count?** With measured numbers no made-up cart ever looks *exactly* like yours. First repair: do not count carts, weigh *rules* by how well each explains the known rows. This needs a formula for the fit, and a list. In the main world the list is complete, so it *is* the exact answer. When rules have more parts, a random list thins out. Pilot (`wide.py`, 60 carts, 40 known melons, one seed, steps and slopes over D measures):

| measures | list of 1,000 | 10,000 | 100,000 | rules that really count, of 100,000 (median) | best logistic of three |
| --- | --- | --- | --- | --- | --- |
| 2 | −.406 | −.398 | −.397 | 559 | −.420 |
| 6 | −.414 | −.383 | −.372 | 126 | −.424 |
| 12 | −.456 | −.426 | −.410 | 47 | −.497 |

"Rules that really count" is (sum of weights)² / sum of squared weights. So the list gets thin, yet 100,000 rules still beat logistic regression here. The page says "the list must grow, and every new cart pays for all of it", never "listing fails".

**D4. Attention over rows, by hand.** Two known melons with match e^s of 3 and 1, messages +1 and −1. Shares .75 and .25, answer .5. Rows swapped: the shares swap with the messages, answer .5. With place numbers added to the labels (0 and ln 2 for first and second place): .2 as written, .714 swapped. So the order now matters although nothing about the melons changed.

*General statement.* If P reorders the known rows, attention without place numbers gives (known rows) output P·A for input P·X (reorders along: equivariant), and the asked rows get the same output as before (invariant), because a softmax-weighted sum does not depend on the order of its terms. Layers that act on each row alone keep both. *Conditions:* no place numbers, a mask that treats all known rows alike, exact arithmetic (a program shows differences near 1e-7 in 32 bits).

**D5. What such attention cannot see: the count.** One sweet ringing melon, or the same row six times: every weighted average of equal messages is that message, so answer 1.0 both times. The exact share moves from .783 to .894. With identical rows this holds through all layers: rows that start equal stay equal. A blank row that everybody may look at cures it in the hand case: answer .75, .857, .947 for one, two, six copies. *Conditions:* attention shares that sum to 1, no count handed over, all known rows equal; where rows differ, the network can estimate the number from other traces. Published in the same form by Müller et al. 2025, section 6.5, for coin flips.

**D6. Who may see whom.** Known rows look at known rows. An asked row looks at known rows and at itself. No row looks at another asked row, so asking about ten melons at once gives the same ten answers as asking ten times. If asked rows could see each other (without answers), the answer for one melon would depend on which others were asked; that is allowed, but it is another question.

**D7. Apart or together.** After one sweet ringing melon, are the next three ringing ones all sweet? Together: **.573**. Apart: .7833³ = .481. None of the three: .057 against .010, more than five times. One after another, with each answer fed in: .7833 · .8426 = .66 for two, equal to the exact .66 (chain rule), while apart gives .614. *Condition:* exact shares. With a trained network the product depends on the order in which melons are taken.

**D8. A field that is not on the list.** Suppose ringing melons are sweet 8 times in 10 (dull ones 2 in 10). Average log score per melon under each listed kind: −.545, −1.863, −.693. The best listed kind wins as rows come in, and the forecast settles at .9, not at .8. For 7 in 10 the scores are −.764, −1.643, −.693: "sound says nothing" wins and the forecast wanders to .5. The turning point: a field needs a share of ln 5 / ln 9 = .7325 before "ringing" beats "nothing".

| cut melons | truth .9 (on the list): exact share / plain count | truth .8 | truth .7 |
| --- | --- | --- | --- |
| 4 | −.359 / −.401 | −.552 / −.564 | −.695 / −.674 |
| 12 | −.334 / −.354 | −.546 / **−.532** | −.679 / **−.644** |
| 40 | −.325 / −.336 | −.550 / **−.512** | −.691 / **−.622** |
| 400 | −.325 / −.326 | −.545 / **−.502** | −.695 / **−.612** |

(20,000 carts each. Plain count: (agreeing + 1)/(n + 2).) A listed prior helps with few rows and hurts later when it is wrong. General statement (Nagler 2023, Theorem 3.1): under his conditions the forecast converges to the member of the prior's support closest in KL. That is a statement about the exact share, not about a trained network.

## 5. The story, section by section

| # | Section | Need | What the reader gets | Bridge |
| --- | --- | --- | --- | --- |
| 1 | Twelve cut melons | a small table, no book of past carts | the question; ordinary methods start from zero with each cart; the niece's program that makes up carts | what would a perfect reader of made-up carts say? |
| 2 | Count the carts that look like yours | a target before any network | tiny world, .783 and .843; share = best forecast; the log score shown with three numbers; proof short, conditions stated | with measured numbers no cart looks exactly like ours |
| 3 | Weigh rules, or train a reader | counting breaks | list of rules weighted by fit: exact here, thin with many measures; a network trained on hidden rows needs only samples. Name: prior-fitted network, once | what must such a network look like, if a table has any number of rows in no order? |
| 4 | A table is a set of rows | the network's shape | tokens for cut and uncut melons; who may see whom; swap two rows by hand, by program; place numbers break it; the lost count and the blank row | built. Is it any good? |
| 5 | Does it read as well as a fitted method? | honest test | same carts for exact share, network, list, GP, logistic, near neighbours, forest; steps and slopes. Which parts mattered: rows seeing each other, blank row | each melon was judged alone; the trader buys a box |
| 6 | Three melons together (can be skipped) | joint question | .573 against .481; the three transformer neural processes: apart, one joint bell, one after another; order; link to the van lesson | all of this assumed the made-up carts were right |
| 7 | What it owes to the made-up carts | the second half of the question | three training programs × three kinds of field; network beside the *exact share of the same wrong program*; .8 field by hand; rings; real tables | who has made up good tables, at scale? |
| 8 | TabPFN | the published answer | versions with sizes and conditions; what tests by others found | so when do I use it? |
| 9 | Your next small table | decision | table of choices; opening answered with numbers | practice |

**Opening (visible paragraph, no heading above it).** "A farmer rolls a cart of melons onto the market. You may knock on every one and look at its yellow patch, and you may cut twelve. Every field is different: here the deep-sounding ones are sweet, there the ones with a large patch. Nobody has kept a book of earlier carts. So your niece writes a program that makes up thousands of fields, and trains a network on them. It has never seen a real melon. Should you trust what it says about the thirteenth?"

## 6. Pilots (design only, one or two seeds, no page numbers)

**Network.** Tokens (tone, patch, ±1 or 0, known?, blank?), width 64, 4 heads, 3 layers, 100,993 weights, no place numbers. 5,000 steps, 64 fresh carts per step, 0 to 40 known and 16 asked melons, Adam 0.001 with 500 steps of warm-up and cosine decay. Twelve networks trained side by side. One step size only, no search: a stage 2 duty.

**Rivals.** One setting each for all sizes, chosen on 300 other carts of *both* kinds: near neighbours (12 + 12 settings), logistic ridge (10), GP classifier (20 + 9; its first best setting lay at the edge, so the list was widened), forest (18, on 60 carts only). None was told the kinds of field. Logistic regression happens to have the true form on slopes, and the page must say so. Best on the tuning carts, mean over 6, 12, 24, 40 rows: exact −.404, GP −.435, logistic −.443, near neighbours −.458, share of sweet −.627; on the 60 carts: exact −.406, logistic −.454, forest −.465.

**Log score (nats, higher is better), 300 new carts per cell, 20 asked melons each.**

| tested on | rows | exact share | trained on both (2 seeds) | same, rows do not see each other | same, blank row | GP | logistic | near |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| steps | 6 | −.521 | −.566, −.569 | −.564 | −.548 | −.566 | −.643 | −.600 |
| | 12 | −.434 | −.479, −.481 | −.490 | −.474 | −.497 | −.534 | −.526 |
| | 40 | −.356 | −.398, −.397 | −.412 | −.394 | −.426 | −.444 | −.455 |
| slopes | 6 | −.478 | −.492, −.494 | −.493 | −.484 | −.503 | −.535 | −.520 |
| | 12 | −.404 | −.418, −.421 | −.417 | −.413 | −.430 | −.432 | −.451 |
| | 40 | −.324 | −.345, −.345 | −.349 | −.337 | −.348 | **−.335** | −.376 |

"Exact share" here is told the kind of field. The network was not. Its fair ceiling is the exact share for both kinds: steps −.449 (12 rows) and −.367 (40), slopes −.417 and −.326.

**What it owes.** Exact share and network with the same made-up carts:

| tested on | rows | trained on steps: network / exact | trained on slopes: network / exact | on both: network / exact | GP |
| --- | --- | --- | --- | --- | --- |
| steps | 12 | −.452, −.458 / −.434 | −.513, −.514 / −.505 | −.479, −.481 / −.449 | −.497 |
| | 40 | −.375, −.376 / −.356 | −.433, −.433 / −.436 | −.398, −.397 / −.367 | −.426 |
| slopes | 12 | −.470, −.469 / −.481 | −.410, −.409 / −.404 | −.418, −.421 / −.417 | −.430 |
| | 40 | −.410, −.407 / −.444 | −.333, −.334 / −.324 | −.345, −.345 / −.326 | −.348 |

Three results the page can stand on, if the fresh seeds agree:
1. With the right carts the network is ahead of the fitted GP on steps by .02 to .05. The same network trained on slopes only loses that lead (−.433 against −.426 at 40 rows). So the lead comes from the carts, not from being a transformer. This is the control "everything but the reason".
2. On slopes with 40 rows logistic regression wins or draws. It was never told anything, but its form is right.
3. A network with the wrong carts scores about like the exact share of those wrong carts. Trained on steps and tested on slopes it is even milder than its exact counterpart (−.41 against −.44). Being an imperfect copy helped there. We do not know why; the page reports it as a result, with no reason.

And two small ones: letting known rows see each other is worth about .01 on steps and nothing clear on slopes; the blank row is worth about .01.

**Ring fields: nobody put them in the program (200 carts per cell).**

| rows | exact share for rings | trained on both (2 seeds) | exact share for both | on both **and rings** | GP | near | share of sweet |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 6 | −.535 | −.733, −.737 | not computed | −.629 | −.644 | −.658 | −.642 |
| 12 | −.461 | −.639, −.643 | −.654 | −.530 | −.581 | −.569 | −.627 |
| 40 | −.353 | −.560, −.559 | −.578 | −.433 | −.484 | −.482 | −.598 |

With 6 rows the network is worse than saying the share of sweet melons and looking at nothing. With 40 rows it is still behind the GP and near neighbours. Put rings into the program and it is ahead of all of them. The price at home of the wider program: .003 to .016 on steps and slopes (one seed).

**Tiny world, one seed: the lost count is real.** Forecast for the next ringing melon:

| equal sweet ringing melons | exact | plain network | with blank row |
| --- | --- | --- | --- |
| 1 | .783 | .813 | .792 |
| 2 | .843 | .813 | .835 |
| 6 | .894 | .813 | .872 |

The plain network gives one answer for all three, as D5 says it must.

**Real tables (120 random cuts each; two random columns; one draw).** Log score at 6 / 12 / 24 / 40 rows:

| table | network, both, blank row | same, plain (2 seeds, first shown) | exact share for both | GP | logistic | share of ones |
| --- | --- | --- | --- | --- | --- | --- |
| iris | −.435 / −.371 / −.272 / −.287 | −.440 / −.376 / −.281 / −.301 | −.433 / −.368 / −.270 / −.288 | −.494 / −.407 / −.296 / −.300 | −.530 / −.381 / −.268 / −.280 | −.771 / −.729 / −.719 / −.711 |
| wine | −.551 / −.439 / −.440 / −.444 | −.578 / −.441 / −.445 / −.444 | −.549 / −.445 / −.448 / −.459 | −.567 / −.454 / −.428 / −.428 | −.647 / −.466 / −.448 / −.453 | −.764 / −.730 / −.715 / −.706 |
| breast cancer | −.499 / −.493 / −.375 / −.386 | −.519 / −.503 / −.375 / −.389 | −.498 / −.491 / −.380 / −.401 | −.521 / −.509 / −.383 / −.388 | −.582 / −.514 / −.373 / −.385 | −.715 / −.701 / −.668 / −.670 |
| diabetes | −.763 / −.724 / −.683 / −.659 | −.845 / −.743 / −.677 / −.649 | −.761 / −.719 / −.686 / −.665 | **−.730 / −.709** / −.679 / −.660 | −.903 / −.757 / −.687 / −.656 | −.747 / −.725 / −.718 / −.705 |

A network that never saw a real table is ahead of the GP and logistic regression with 6 and 12 rows on three of the four, and level with one of them by 24 to 40 rows. On diabetes, where two columns say little, the GP is better with few rows, and with 6 rows simply saying the share of ones is better too. Our program makes no field in which the measures say nothing (every step is at least .8 sure). That is a likely reason, not a tested one; E6 gets the arm that tests it.

**Decision after this pilot, before any final seed.** The blank row becomes part of the main network, because the tiny world needs it and it was level or better in nearly every cell. The plain network becomes the comparison. The page says that this was chosen after a pilot.

**A change made after a pilot.** The first network had 4 layers and 134,465 weights and was only timed (300 steps). Three layers were taken for cost, before any score was seen.

**Compute so far.** Card: 24 + 24 + 339 s. Processor: rival tuning 79 + 171 s, list lengths 163 s, scoring at most 400 s (stopped by its time limit before the ring fields; the exact share has since been made faster) + 88 s, hand programs about 15 s. Together **21.7 minutes**, 62% of 35. Peak memory on the card 0.60 GB.

## 7. Experiment plan (fixed now)

**Seeds.** Pilots used network seeds 1, rival seed 900, test seeds 700 and 5, list seed 31. Finals: network seeds 11 to 15, new test carts, new cuts of the real tables ("same tables, new cuts", never "fresh").

**E1. Search, equal for all.** Every arm of the network gets four step sizes (.0003, .001, .003, .01) on one separate seed, 2,500 steps, chosen on made-up carts of its *own* program. Every rival gets 20 settings, chosen on 300 made-up carts of the both-program at 6, 12, 24, 40 rows. If the best setting lies at an edge, the list is widened for all before the finals. The page prints the number of settings and what each rival was told.

**E2. Finals.** Five seeds each, all with a blank row: trained on steps, on slopes, on both, on all three. On both: without the blank row; without rows seeing each other. Untrained network as control. Tested on steps, slopes and rings. 600 test carts per kind and size at 0, 3, 6, 12, 24, 40 rows. Intervals: paired 95% t over the five seeds for network against network; over carts for network against rival, both named.

| Claim | Success, as a number | What else could come out |
| --- | --- | --- |
| A. The network comes close to the exact share of its own carts | mean gap below .04 at every size on both kinds, and below a quarter of the way from exact share to share of sweet | larger gap: then the page says how far one training of this size gets |
| B. It beats the GP on steps because of the carts | both-network ahead at 12 and 40 rows, interval above 0, and slopes-only network not ahead | slopes-only ahead too: then the reason is dropped |
| C. Logistic regression wins or draws on slopes at 40 rows | difference not in the network's favour beyond its interval | network ahead: said so |
| D1. Rings: outside the program the network loses to the GP; with rings in the program it does not | both intervals clear of 0 at 12 and 40 rows | no loss: then the claim about missing fields is dropped |
| D. Wrong carts: network close to the exact share of the wrong carts, not to that of the right ones | nearer to the first at 12 and 40 rows | milder than both: reported without a reason |
| E. Rows seeing each other, blank row | no direction promised | null counts only beside E3 |

**E3. Control built to need the count.** Tiny world, where rows are often identical. Arms: plain, blank row, and one-after-another (E5). Measure: distance to the exact share for one, two and six equal rows. The plain arm must give one and the same answer for all three (D5); if it does not, there is a mistake in the program.

**E4. Order.** 50 tables, 100 random orders each: largest change of the answer without place numbers (rounding only) and with them (one extra arm, trained with place numbers).

**E5. Together or apart.** Tiny world, 8 asked melons: joint log score apart, one after another, exact; spread over 100 orders. TNP-ND is explained, not run: it needs a bell, and our answers are yes or no. The page says so.

**E6. Real tables.** The four tables that come with scikit-learn: iris (two of three kinds), wine (two of three), breast cancer, diabetes (above or below the median). Two random columns, 6 to 40 known rows, 20 asked, each column turned into its rank among the known rows. Random cuts of one table are not independent tables: there are **four** sources, and no interval over tables is given. Extra arm for the diabetes result: program "both" with one field in four where the measures say nothing (five seeds). If few-row diabetes does not improve, the reason is dropped.

**E7. Lists and time.** List of 1,000, 10,000, 100,000 rules in the main world and with 12 measures; seconds per cart for list, network, GP, forest on one processor thread.

**Cost.** From the pilot: 12 networks × 5,000 steps = 5.7 card minutes, 0.60 GB; the step time hardly changed between 6 and 12 networks. The step time with 40 networks is not measured; the first 100 steps will tell. Search (10 arms × 4 step sizes × 2,500) about 5, finals (36 in the main world, 15 in the tiny one, × 5,000, two calls) about 12, scoring about 4, rivals with forest about 5. Together **about 26 minutes on top of the pilots**, so about 48 in all against a guide of 35.

*Version within the guide (about 12 minutes):* finals with three seeds, two step sizes in the search, no "says nothing" arm. This breaks the rule of equal search and of five seeds. My recommendation is the full version.

## 8. Drawings (no green; labels at least 12 px at 390/32)

1. The cart: twelve cut melons on a field of tone against patch, light and dark, and a hollow thirteenth.
2. Counting: a wall of made-up carts; those that do not look like yours fade; the share is read off the rest.
3. The score curve for p = .7833 with the three marked guesses.
4. Rows as tokens and the grid of who sees whom: known, asked; blank row as an extra column.
5. Swapping two rows: lines move with the rows, answer stays; beside it the version with place numbers, answer moves.
6. Forecast maps: the same twelve melons read by exact share, network, GP, logistic regression, forest.
7. Three training programs × three kinds of field: network as dots (each seed), exact share of the same program as a bar.
8. The .8 field: score against number of cut melons, listed share and plain count crossing near ten rows.
9. TabPFN's table limits by version, on a log scale, with date.

## 9. Labs (start with a result, play at once)

- **Lab 1, "Carts that look like yours."** Tiny world. Buttons add a ringing or dull melon, sweet or not. 400 made-up carts thin out; counted share beside the exact one; field weights as bars. Null case: one sweet and one not sweet of the same sound leaves the balance of the first two kinds as it was before. Limit shown: with eight rows few or no carts are left and the counted share jumps.
- **Lab 2, "Read this cart."** Click to place melons, switch sweet/not, choose the made-up carts (steps, slopes, both). Map of the network beside the exact share of the same carts, and one rival of choice. Weights exported (about 100,000 numbers, 8 bits, near 140 KB per network as text; three networks loaded only when chosen; to be measured). Starts with a ring field and the steps-network: sure and wrong. Null case: drag a row to another place in the list, nothing moves.
- **Lab 3, "Who sees whom."** Grid for three known and two asked rows; cells switch on and off. Outputs of a tiny fixed attention (given weights, not learned; said so). Swap rows, copy a row, add place numbers, add the blank row.

**Reader's programs.** `count_carts.py` (NumPy, 25 lines: D1, D7, D8). `table_reader.py` (PyTorch, about 60 lines: a small version, trained in about two minutes on a processor; time to be measured; swaps rows and prints the largest change).

## 10. Practice (not answered in the body)

1. Two kinds of field, shares .3 and .7, ringing sweet .8 and .25. Two ringing melons sweet, one not. Next one? (.547)
2. A classmate trains with squared error instead of the log score on yes/no answers. Which forecast has the best average? (the same share; short proof)
3. Place numbers are added to the *asked* rows only. What stays true?
4. A table reader was trained on 5 to 40 rows. You have 3, and you have 4,000. What do you check, and what can you do with the 4,000?
5. A list holds "ringing sweet .8", "ringing sweet .2" and "says nothing". For which true shares does its forecast settle on .5 as rows come in? (between .339 and .661)
6. A report says "wins 80% of tables". Name four questions before you use it.
7. Mask puzzle: one asked row may see a second asked row that already carries its answer. Which of the three versions is this, and what changes if the two are swapped?
8. Transfer: small tables from a hospital lab with 300 columns, mostly noise. Which made-up tables would you write, and which rival do you run first?

## 11. Symbols

From `sm-terms.md`: T_i, p(T), S_i, Q_i, theta, x_j, y_j, n (known rows), m (asked rows), *past* and *made-up* tasks, *log score* (higher is better), *exact answer*, *belief before* and *after*, *place by place*, *feeding guesses back*.

New, for the shared list: *made-up table* (a table drawn from a program, never "synthetic past"); *known row*, *asked row*; *exact share of a program* (the forecast of its tables that look like yours; posterior predictive distribution named once); *blank row*; *place number* (positional encoding, named once); p (true share of yes) and q (what is said), in D2 only; *list of rules*; *apart*, *together*, *one after another*; *step*, *slope* and *ring field*. phi_i does not occur: nothing is adapted, and the page says so once.

World taken: melon cart, market trader, niece's program (M27).

## 12. Links

**Out.** Those of section 3; also Matching Networks (votes of support examples), AutoML as Meta-Learning (choosing settings from past tables: the other way to use past tables), Calibration & Conformal Prediction. **In.** Suggested to their owners, no edits made: CNP & Neural Processes (transformers over the whole set), Gaussian Processes (GP), Gradient Boosted Trees, In-Context Learning as Meta-Learning.

## 13. Claim ledger

All read by me as HTML text from arXiv, or the PMC copy for the Nature paper, on 25 and 26 December 2026. "Vendor": written by the people who make the model.

| Claim | Source and place | Limits to print |
| --- | --- | --- |
| Pair (x, y) as one token, no place numbers; context invariance, target equivariance | Nguyen & Grover 2022, arXiv 2207.04179v2, section 3, Properties 3.1, 3.2 | |
| TNP-A sees context and earlier targets; order-free only as an average over orders, which is sampled | same, sections 3.1, 3.2, Fig. 2 | in the limit |
| TNP-D treats targets apart; TNP-ND has a joint bell | same, section 3 | |
| 1D curves, log-likelihood RBF / Matérn / periodic: TNP-D 1.39 / .95 / −3.53, TNP-A 1.63 / 1.21 / −2.26, TNP-ND 1.46 / 1.02 / −4.13; CNP .26 / .04 / −1.40 | same, Table 1, 5 seeds | trained on RBF only; no exact GP in the table; on the unseen periodic kernel CNP is ahead of all three |
| PFNs forecast targets apart, "equivalent to TNP-D" | same, related work | their words |
| Training loss = cross-entropy to the exact forecast; optimum equals it if the family contains it | Müller et al. 2022, arXiv 2112.10510v7, Insight 1, Corollaries 1.1, 1.2 | footnote there: first shown by Foong et al. 2020 |
| Leaving out place numbers helps slowly more with longer tables | same, Appendix E.3, Fig. 9 | one fixed GP prior |
| Outside the prior's support the exact forecast goes to the closest member in KL | Nagler 2023, arXiv 2305.11097, Theorems 2.2, 3.1, Remark 2.1 | conditions A1, A2; x and rule independent; exact forecast, not the network |
| Encoder without places cannot count equal rows; a zero token as a repair | Müller et al. 2025, arXiv 2505.23947, section 6.5 | position paper by makers |
| TabPFN 1: up to 1,000 rows, 100 numerical columns without gaps, 10 classes; 18 tables | Hollmann et al. 2023, arXiv 2207.01848 | vendor; weaker with categories, gaps, many useless columns (their Appendix A) |
| TabPFN 2: up to 10,000 rows, 500 columns; about 100 million made-up tables; 2.8 s against 4 h of tuning on 29 classification tables | Hollmann et al. 2025, Nature, via PMC11711098 | vendor; one row at a time .2 s against .0002 s for CatBoost at 10,000 × 10; rows and columns attend in turn, order free in both |
| TabPFN-2.5: up to 50,000 rows and 2,000 columns; a variant tuned on 43 real tables | arXiv 2511.08667 (Nov. 2025) | vendor report; licence not free for commerce |
| TabPFN-3: 1M rows × 200 columns, or 100,000 × 2,000, or 1,000 × 20,000 | arXiv 2605.13986 (May 2026) | vendor report |
| TabPFN-3.5: 1M rows and 6,000 columns | arXiv 2609.17895v4 (Nov. 2026) | vendor report; newest read; no outside test of it read |
| On 98 tables TabPFN 1 about level with CatBoost in accuracy; significantly best in log loss; best on the 57 smallest | McElfresh et al. 2023, arXiv 2305.02997, Table 1, Fig. 3 | outsiders; TabPFN got a sample of 3,000 rows at most |
| TabPFN 2 best on small and middle tables of over 300; behind CatBoost and RealMLP on 18 large ones; behind logistic regression on 18 with at least 2,000 columns | Ye et al. 2025, arXiv 2502.17361 | outsiders; partly beyond the stated limits |
| On 33 tables within its limits TabPFN 2 leads clearly; over all tables gradient boosting stays in the top group | TabArena 2025, arXiv 2506.16791 | two authors also wrote TabPFN 2: not independent |
| 14 loan-default tables, AUC: TabPFN-3 .764, CatBoost .750; TabPFN 1 among the weakest. 7 loss tables, R²: .537 against .487 | arXiv 2605.18147 (May 2026), section 5.1 | outsiders by their addresses; one field; table readers untuned, the others tuned; more than 99 columns were reduced by PCA |
| A relative that is faster and takes up to 500,000 rows; level with TabPFN 2 on 200 tables | TabICL, arXiv 2502.05564, abstract only | abstract only |

**Not used:** rankings of the vendor reports against named rivals; speed-ups without their hardware. **Not run:** TabPFN itself (no weights may be downloaded). The page says that every statement about it is read, not measured.

## 14. Open questions

1. Compute: about 48 minutes in all instead of 35 (section 7).
2. Weights for three networks in the browser, near 420 KB if all are chosen: is that acceptable, or one network and drawings for the others?
3. Section 6 overlaps with the van lesson. It holds one count, three names and a link. It could move under "Deeper".

## 15. Story in ten lines

1. A cart of melons, twelve cut, no book of past carts: a program makes carts up.
2. The best forecast is a share: among made-up carts that look like yours, how many say sweet (.783).
3. With measured numbers no cart looks exactly the same; weigh a list of rules, or train a network on hidden rows of made-up carts.
4. The network reads the table as a set: known rows see known rows, asked rows see known rows only; swapping changes nothing, equal rows lose their count, a blank row brings it back.
5. In one pass it comes near the exact share; it beats fitted methods on cuts and does not on smooth slopes with many rows.
6. A listed set of rules is still exact where it can be written.
7. Melons judged apart are too rarely all sweet (.481 against .573); one after another repairs it.
8. The lead belongs to the made-up carts: other carts, no lead; a field nobody made up, worse than a plain method.
9. TabPFN is this idea at scale; its limits, dates and outside tests are read, not measured.
10. So: trust it as far as its made-up tables resemble yours, and always run one plain rival.

DESIGN READY

## Design review (26 December 2026, independent design reviewer for META)

**APPROVED WITH CHANGES.** The question, the story from share to reader to wrong program, and all hand numbers are right. Before the finals: the Gaussian process stood at the edge of its list and, tuned further, takes back the network's lead on slopes and part of it on steps; the ceiling must be the exact share of the network's own program; the lost count depends on a detail of your mask; and the experiment can shrink to about 14 minutes.

Own checks: `scratchpad/metareview/m27a.py` (hand numbers, rivals, real tables), `m27b.py` (several processes weighed); logs `r27_*.log`. Tuning on 200 made-up carts per kind (seed 901), scores on 300 new carts per kind and size (seed 77), real tables with your cut seed 5 and my 61, 62. NumPy only; I trained and scored no network, so where I compare with your network the carts differ and I compare distances to the exact share. My checks took about 16 processor minutes, more than the 10 I was given; the real tables were the slow part.

### What I recomputed
| Matter | Result |
|---|---|
| .7833, .8426, .894; .573 against .481; .057 against .010; .66 and .614; the three log scores; .7325; practice 1 and 5 | right |
| Settling on .9 or .5 for true shares .8 and .7 | the six average scores are right |
| Real tables, seed 5 | your figures for list, GP, logistic and share come out again |

### Changes

1. **D2, conditions.** The proof is right. Add a fourth condition: the real table must come from the program for the share to be the best forecast *for it*; the proof is about the program's tables only. Say "best on average over made-up tables".

2. **D5, the lost count, is about the mask.** In your program the asked row does not appear among the rows that it looks at (it keeps its own content by the direct path). Then one, two and six equal rows give the same answer, through all layers; a random three-layer network confirms it. If the asked row *may look at itself*, its own row plays the part of the blank row: the hand case gives .75, .857, .947, the same three numbers as your blank row, and the random network's answers differ. D6 and the drawing say "and at itself", which contradicts D5 and the program. Write: "The count is lost if shares add up to 1, the known rows are equal, and nobody looks at any other row. One extra row that is always there, blank or its own, brings it back." Correct D6, drawing 4 and lab 3 (let the reader switch the asked row's own cell). TNP's text gives the asked rows context and earlier targets, not themselves. Müller et al. 2025 *suggest* zero attention as a first step; they do not show it as a repair. Correct the ledger.

3. **Ceiling.** Main ceiling: the exact share over the network's own program, since this is its target. "Told the kind of field" may stand only in the table "what it owes" and must be named there as extra knowledge. By this measure the gap at 12 and 40 rows is about .030 and .030 on steps, .004 and .019 on slopes (blank row: .025, .027; -.004, .011). Compute the exact share for *both* at every size, and for *all three* on rings (mine: -.582, -.525, -.391, -.378 at 6, 12, 24, 40). The network with rings in its program is .04 to .07 behind that, measured by the distance to the share that is told the kind.

4. **The Gaussian process was at the edge of its list** (length 1.8 was the longest you tried with sizes 8 and 12). With lengths to 4 and sizes to 18 the best is again the corner (4, 18). Widen until it turns. Already there:

   | gap to the exact share for both, 6 / 12 / 24 / 40 rows | steps | slopes |
   |---|---|---|
   | one GP (4, 18) | .030 / .049 / .056 / .060 | .014 / .008 / .003 / .007 |
   | five GPs weighed by fit | .024 / .042 / .039 / .044 | .018 / .011 / .006 / .009 |
   | list of 1,000 random rules | .003 / .004 / .004 / .007 | .001 / .001 / .005 / .007 |
   | list of 100 random rules | .013 / .021 / .039 / .045 | .008 / .022 / .046 / .052 |
   | your network, blank row, at 12 and 40 | .025, .027 | -.004, .011 |

   So on slopes the GP is level with the network or ahead at 40 rows; the lead on steps stays, at about .02 to .03. "Five GPs" is the **plain middle**: one smooth process and four that look at one measure only, with one share tuned on made-up carts (.95 for the smooth one). It got the same made-up carts and closes about a quarter of the GP's gap on steps with 24 and 40 rows (a seventh with 12). Print it, and the list of 1,000 rules, which is clearly ahead of the network on steps and level with it on slopes. A table of nearest made-up carts is not needed; the list is its better form.
   Where the network should win and the list is thin (12 measures) no network was trained: "the network needs only samples" stays an argument, supported by TabPFN's published results and not by our numbers. Say so in section 3.

5. **The reason.** Two sentences are possible after five seeds. (a) "The same network trained on slopes only is not ahead of the GP on steps": allowed, with the wider GP. A GP tuned on slopes only is the fair partner; in my run its setting is the same. (b) "With rings in the program it goes past the GP and near neighbours on rings": allowed. The exact list shows the same (from -.670 to -.525 at 12 rows), which is the stronger evidence, because no training is involved. Not allowed: "the lead comes from the carts, not from being a transformer". No other kind of network was tried. Write "the same network with other carts has no lead".
   On rings use near neighbours and a GP as rivals with settings tuned on the program *without* rings, for all.

6. **Where it loses** must be in the opening, the answer, the closing table and Readiness, in this form: "On fields nobody made up it is worse than looking at the nearest melons. Where the rules can be listed, the list is better. On smooth fields with many melons ordinary methods are as good." The present opening asks but promises nothing; add one sentence: "You will see one kind of field where you should not."

7. **Real tables: keep, smaller, with another message.** Four sources can carry no sentence about how often it wins. They can carry this: on all four tables the network and the exact list give nearly the same score, so what we see is the *program*, not the reading. And the diabetes reason can be tested without training. I added rules that say nothing (a quarter of the weight, nine equal chances) to the exact list, with three sets of cuts:

   | diabetes, mean of three cuts, 6 / 12 / 24 / 40 rows | |
   |---|---|
   | list for both | -.767 / -.726 / -.677 / -.653 |
   | with "says nothing" | -.739 / -.709 / -.670 / -.648 |
   | GP (1.8, 8) | -.734 / -.708 / -.675 / -.651 |
   | share of ones | -.747 / -.726 / -.716 / -.705 |

   Better in 11 of 12 cells; the price on iris with 6 rows is about .02. Use this in place of the extra trained arm. Say "in line with this reason on one table". Use three sets of cuts, all shown.

8. **Section 6 (together or apart): under "Deeper".** Keep .573 against .481, three names in one table, one link. M23 owns whole nights against place by place and feeding guesses back. No training for it.

9. **TabPFN.** I compared these with the texts or pages: TabPFN-3 and 3.5 (v4 of both, 26 November 2026), 2.5 (v2, February 2026), Nature 2025 (29 tables, 2.8 s against 4 h, about 100 million made-up tables), McElfresh et al. (samples of 3,000), Ye et al., credit risk (.764 / .750 / .537), TabArena (authors include makers of TabPFN). They agree with the ledger, with three additions. The limits are the makers' *recommended limits for strong performance*, not hard ones: use that phrase. The credit study's authors call the gain for small data an open question; its table readers were untuned, the others tuned. In TabPFN-3 the best scores belong to a paid service version: do not mix it with the open one.
   One table: version, date, recommended limits, who measured. All wins of 2.5, 3 and 3.5 are marked "makers' report". Read the versions again on the day of writing; name the date. No speed figure without its hardware: leave out 2.8 s, or print it with "graphics card, makers".

10. **Borders.** M28: language models, when in-context learning appears, implicit Bayesian view of *text*. Here: tables, a known program, trained on purpose. One sentence and a link; the word "in-context learner" is given once. M29: what is computed inside; no claim here. M23: set encoder, bell, vans. M19: near neighbours as votes, link. AutoML: past tables for choosing settings.

11. **Weights in the browser: one network** (both, blank row, about 140 KB, loaded when the lab is used). The choice of the program does teach the main point, but the exact list for steps, slopes, both and rings can be computed live without any weights (5,100 rules, at most 40 rows). So: network map beside the list's map for "both"; the switch "which carts were made up" moves the list. Start with a ring field.

12. **Length.** Nine sections are the limit; with section 6 under "Deeper" there are eight. In section 5 drop the forest (it loses in your tuning and is the slowest rival; one sentence).

### Open questions
1. Not 48 minutes; plan below. 2. One network and live lists. 3. Under "Deeper".

### Plan (about 14 minutes more, about 36 in all)
| Run | Why | Minutes |
|---|---|---|
| Search: both, slopes only, all three; three step sizes (.0005, .001, .002), 2,500 steps, 9 networks | every arm its own search | 2.5 |
| Finals: both, slopes only, all three, each with blank row, **5 seeds** (15); tiny world with and without blank row, 3 seeds (6); 5,000 steps, one call | claims A, B, D1; the lost count | 7 |
| Scoring 600 carts per cell, exact lists, GP and five GPs, logistic, near, lists of 100 and 1,000 | | 3.5 |
| Real tables, three cuts, "says nothing" in the list | | 1 |

**Dropped:** steps-only network (the list shows it), rows that do not see each other (about .01, no story needs it), blank row by itself in the main world, order test by training (swap rows in the saved network, two seconds, and place numbers by hand), joint forecast, "says nothing" network, forest, untrained network, timing table beyond two numbers. If the card is busy: 3 seeds for "all three" and 5 for the other two. If the search picks an end of its list, add one step size for all three arms. Ask at 40 in all.

Success lines: A against the exact share of its own program, gap below .04 at every size. B: both-network ahead of the *widened* GP on steps at 12 and 40 rows, slopes-only not ahead. C: no direction promised on slopes. D1 as written, with near neighbours beside the GP.

### Limits
I did not open every row of the ledger (TNP's table 1 and Nagler's theorem only at the place named, TabICL not at all). My GP list was still at its corner. No command was refused.

## 16. Frozen plan for stage 2 (written 26 December 2026, before any final network was trained)

This replaces section 7. It follows the design review above.

**Programs.** Rewritten for the reader in `public/learn-code/table-reader/`; the pilot programs stay in the scratchpad. The new exact share, logistic regression and near neighbours were compared with the pilot versions on the same carts.

**Seeds.** Rival tuning 902 (300 made-up carts of the program "both" at 6, 12, 24, 40 rows). Step-size search: network seed 10. Finals: networks 11 to 15, tiny world 11 to 13. Test carts: seed 1001, 400 per kind (steps, slopes, rings) and size (3, 6, 12, 24, 40 rows), 20 asked melons each. The review spoke of 600 carts; 400 with five sizes is what the time allows. Real tables: cuts 1002, 1003, 1004, 120 each.

**Search, 30 settings for each ordinary method.** Gaussian process: length 1.8 to 9, size 8 to 60. Five processes: share of the smooth one, trust in the fit. Near neighbours: width, weight of doubt. Logistic regression: ridge, with or without squares. If a best setting stands at an end and the last step still climbs by more than .001, the list is widened. Network: five step sizes (.00025 to .004) for each of the three programs, 2,500 steps, chosen on new carts of its own program; one more step size for all three if an end wins by more than .001.

**Finals.** Programs both, slopes only, all three; each with a blank row, 5 networks, 5,000 steps. Tiny world with and without a blank row, 3 networks each, same step size as "both".

**Told beforehand.** Exact lists: all rules, and the way to compute each fit. Lists of 100 and 1,000 rules: a random part of the same rules. Networks: made-up carts only. Ordinary methods: 300 made-up carts for their settings. "Told the kind": also which kind of field this cart is from; an upper line, never the ceiling.

| Claim | Success line | Otherwise |
| --- | --- | --- |
| A. Near its own ceiling | network "both" less than .04 below the exact share of "both" at every size, on steps and on slopes (mean of 5) | the page gives the gap and says how far this training gets |
| B. Lead on steps | "both" ahead of the widened Gaussian process at 12 and 40 rows, paired interval over carts above 0 for the mean of the five networks and all five networks ahead; "slopes only" not ahead | no lead, or no reason, is claimed |
| C. Slopes | no direction promised; printed as found | |
| D. Rings | "both" behind the Gaussian process and near neighbours at 12 and 40 rows; "all three" ahead of both | as found |
| E. The lost count | tiny world, one, two, six equal rows: plain network gives one answer (differences below 1e-4); blank-row network rises, in every one of 3 runs | plain differs: program is wrong; blank does not rise: the hand case stands alone |
| F. Rows swapped | largest change over 100 orders of one 12-row cart below 1e-4 | program is wrong |
| G. Real tables | no claim about winning. Expected: network and exact list of "both" within .03 of each other in most cells. "Says nothing" in the list better than without on diabetes, worse on iris at 6 rows | as found |

**Intervals.** Paired 95% t interval over the 400 carts (difference of cart means), named as "over carts"; beside it the five networks one by one. An interval says nothing about other worlds.

**Budget.** Used 21.7 minutes. Search 2.5, finals 7, scoring 3, rivals 2. **Cuts, in this order, if 33 minutes are reached before the end:** "all three" with 3 networks; real tables with one set of cuts; tiny world with 1 network. Limit 40.

### Before the finals: what changed (written before any final network was trained)

- **Search.** The 15 networks were trained (141 s), then the program ran out of card memory in its examination on new carts, so those scores and the weights are lost. The step size is chosen from the average loss of the last 500 training steps instead: 32,000 carts of the network's own program, each new when it is scored. Noise about .001. The program now examines in small parts.
- Loss at .00025, .0005, .001, .002, .004: both .4411, .4384, .4327, .4347, .4346; slopes .4084, .4044, .4046, .4058, .4025; all three .4746, .4716, .4658, .4668, .4669.
- For slopes the end of the list (.004) wins by .0019, so by the rule above .008 is tried for all three programs.
- **Cut 1 is taken now:** "all three" with 3 networks. Minutes so far 26.6; the finals need about 6, the scoring about 4.
- **.008 does not win** (.4338, .4052, .4663): both .001, slopes .004, all three .001. Every best setting is now inside its list or level with its neighbours.
- **Minutes: 29.6** before the finals (.008 cost 160 s: a step takes the same time for 3 and for 15 networks). The finals will take about 6, so the mark of 33 is passed in the middle of one call. Compared with the cuts: fewer networks would save almost no time, one set of real cuts less than a minute. Both stay; the end is expected near 37 (limit 40). Nothing is trained after the finals.

### Results against the frozen plan (26 December 2026)

| Claim | Result | Verdict |
| --- | --- | --- |
| A. near its own ceiling | at most .030 behind on steps (.0292), .007 on slopes (.0066) | met |
| B. lead on steps, and only with steps in the program | "both" minus Gaussian process: +.027 (.021 to .034) at 12, +.033 (.029 to .038) at 40, all five networks ahead; slopes only: −.003 (−.011 to .004), −.004 (−.007 to .000) | met from 12 rows on; at 3 and 6 rows slopes-only is ahead too (+.023, +.013), said on the page |
| C. slopes | level with the process from 12 rows on, ahead at 3 and 6 | as found |
| D. rings | "both" −.554, process −.523, near −.489; "all three" −.429; exact share of "all three" −.357 | met; the new network is far from its ceiling |
| E. the lost count | plain: one answer in all three runs; blank row: .789 to .797 for one, .871 to .879 for six (exact .783, .894) | met; one run drops by .001 between four and six |
| F. rows swapped | largest change 3.9e-7 | met |
| G. real tables | network and exact share at most .020 apart (mean over 120 cuts); "says nothing" helps diabetes at 6 rows in all three sets, hurts iris | as expected |

The list of 1,000 rules beats the networks on steps by .018 and .024 and is level on slopes. The list of 100 is level on steps up to 12 rows and behind elsewhere (saved, not on the page).

**Minutes:** 29.6 before the finals, 5.3 finals, .4 examination, .2 repeats of small programs and tests: **about 35.5**. The mark of 33 was passed inside the finals; the comparison with the cuts stands above.

### Corrections to the design text above

- **D2** holds for the average over made-up tables. For a real table it says something only if that table could have come from the program.
- **D5, D6.** The count is lost if the shares add up to 1, the known rows are equal and nobody looks at any other row. An asked row that looks at itself does the work of a blank row (.75, .857, .947). In our program asked rows do not look at themselves. In TNP they see the context, and in TNP-A earlier targets.
- **Müller et al. 2025** call a zero attention token "a promising first step"; they did not test it as a repair.
- **Nagler, Theorem 3.1**, conditions as read: (A1) there is a unique member of the support closest to the truth in KL divergence, at finite distance; (A2) the support can be covered by small Hellinger balls whose prior masses have a finite sum of powers. Section 5: the theorem does not apply to the trained network.
- **TabPFN-2.5**: 50,000 rows in its own report, 100,000 in the table of the 3.5 report. Versions as read: 2.5 v2 (5 February 2026), 3 v4 and 3.5 v4 (both 26 November 2026).
- **TabICL** is left out: only the abstract was read.
- The opening cart (seed 1313) was picked because methods disagree about it, before any final network was asked. The page says that it was chosen.
- The comparison "list gets thin with more measures" from the pilot is not on the page; the page calls the point an argument.
