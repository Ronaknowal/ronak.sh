# Design review: row 23, Offline RL & Conservative Q-Learning (CQL)

## Design review (25 December 2026)

**Verdict: APPROVED with 14 required changes.** The worlds, the order and the exact results are right. The changes concern three places where the runs cannot answer the planned question, the 5% rule, names, and sources. No second design round is needed.

### What I recomputed with my own code

| Claim | Mine |
|---|---|
| Sail cart: best -5.44 (sail = 4 - wind), random -16.98, five constant sails, sail 2 scores 41, calm best -0.61 | the same |
| Careful driver 47.9; best policy inside its data 54.8; 64 pairs | the same |
| Two worlds: -10.66 / -12.65 storm, -10.66 / -9.07 calm; all start values for careful and master | the same. The two worlds have equal laws on every pair either driver logs. The author's hash program, run again, gives equal logs for careful and master and different ones for mixed |
| Yard run: 2, 3.80, 5.42, 8.19, 13.03, 17.57, 19.90, 20; table starts 0, 5, 12 | the same |
| CQL example: (2.625, 0.5), 2.70 to 1.1375; without push up (1.625, -0.5), 0.1375 | the same, by formula and by minimising |
| Log-sum-exp table, tie at 8/15, limits 2.477 and 1.091 | the same, except the last column: true softmax value 24.15 at c = 1 and 22.65 at c = 5. Print two decimals there |
| Luck thresholds 1.11 and 2.81; bound on the sail cart -9.38, -44.89, -399.95, 0 states and 9 pairs above | the same |
| Mixed data, 2,000 hours: table Q 17 to 20, five or more tries 94, clones 60 / 98 / 91 | 19.9; 94.3; 61.0 / 98.3 / 90.1 (own simulator, 20 data sets) |
| Practice 1 | the same (by hand) |

Read, not rerun: the network pilots, the sampled lower-bound table, the other sizes of table 3.2, the falling value of an untried pair. Theorem 3.2 and Table 1 were read on the rendered CQL paper, the threshold rule on the rendered discrete BCQ paper.

### Decisions

1. **Best-trips clone: yes, a full fifth arm**, tuned like the others. **Discrete BCQ is run; TD3+BC by hand and from its paper only.** Say "not run here".
2. **31 processor minutes: approved**, in jobs of about one minute through small.sh. Updates over the whole data set: approved, said beside the results, with "released programs use random minibatches".
3. **Names.** `c_cql` and `p_push` stay. `w_Q` becomes **`c_Q`**: a lower-case w is a value weight in this module, and weights of loss parts are c_. `keep_share` becomes **`min_share`**: `keep` is row 4's fading factor and *keeps* is row 7's word. *Pile* goes: **notebook** in the story and for our own data, **data set** for published data, symbol \mathcal{D}. Not *log*, because this lesson is full of logarithms; say once that the off-policy lesson calls the same thing a log. *Crew* becomes **driver**, the word of the opening. *Score* is written **normalised score** at first use and in table heads.
4. **The 5% rule.** See required change 3.
5. **Row 24 builds its own small world.** See "For row 24".
6. **Sources.** See required changes 11 to 13.

### Required changes

1. **The careful and master data cannot show a method beating the clone.** The commonest-sail clone scores 54.8 on careful data, which is exactly the best possible inside those data, and 100 on master data, the best possible at all. A success number of +10 is out of reach there for any method that stays inside. Say this in the plan and on the page before the results: these two ask "does learning values do harm?", and only random and mixed ask "can it beat cloning?".
2. **Rules for equal results.** On careful and master data many settings and arms give the same policy. Fix now: ties in tuning go to the first setting in a written order, and a tie is not an edge winner. If two arms give the same policy in all 20 runs, the page may say "the same policy in every run". "Not settled" is for intervals that contain 0 with differing runs.
3. **The 5% rule: test it, and expect it to fail on random data.** In my 20 random notebooks of 2,000 hours, the *best policy itself* has a rare share of 8.2% (middle value; 5.7 to 10.0). So the rule throws out the best policy and favours clones that score about 0. The final test must
   - freeze both numbers (fewer than five tries, 5%) before the runs, on fresh notebooks and starting weights;
   - say what happens when no policy passes: send the clone;
   - compare, in pairs, with *always the clone* **and** *always the best-trips clone at one fixed share* (30%), on each data type separately and never as one average;
   - use 20 notebooks for careful and mixed. Ten are enough for random. If that breaks the budget, cut updates of the evaluation critic first, by a check on tuning seeds;
   - show 2%, 10% and 20% as a line for information, with the verdict on 5% only;
   - report how many policies the rule removed, and where the best one stood.
4. **What the page may say about choosing without trips.** "In this world, with limits fixed beforehand, the rule lost X points against the best choice (interval) on this kind of data." And: "We found the limit by looking at true results. Someone with only a notebook cannot do that, so the limit is a guess for them." Not allowed: that a filter plus fitted Q evaluation finds a good policy in general, or that any number from the notebook proves a policy safe. The section ends with a small, watched trial.
5. **The alarm for impossible promises is too weak.** +9 is the limit for a cart one mile from the end. The promise is measured at the start, with eight miles left and at most one mile an hour. The most possible there is 10 x 0.95^7 minus the first eight hours = **+0.25**. Count promises above 0.25, and say which facts the limit uses.
6. **Never tried or rarely tried, by numbers.** On mixed data the pilot's plain Q-learning chose untried sails in only 5 to 15% of visited hours, but rarely tried ones in 44 to 60% of logged states. On careful and master data untried sails are the main part (50 to 98%). Report both shares for every arm, and name the cause per data type accordingly.
7. **The clone is not the driver.** Taking the commonest sail scores 54.8, while the careful driver scores 47.9, because the clone drops the 20% of slower choices. Say it in section 2, so that "beats the clone" is not read as "beats the driver", and show the driver's value as a line.
8. **The network's penalty needs its own test for the cloning limit.** The plan has it (agreement in 90% of logged states). Weight the states by hours in the notebook and also print the score difference to the clone.
9. **The lower bound: finish the list of conditions.** The paper assumes logged shares above 0 for every action. Our weaker form needs that every action of the policy is logged *in every state the policy reaches from there*, not only at the start. Say that ours is a restatement. Keep "useless bounds" and the greedy counterexample; both are right and rarely taught.
10. **Tuning with true values.** Say in the results caption, not only in the text, that every arm's setting was chosen with exact values that a real user lacks.
11. **CQL Table 1.** Rendered: hopper-medium-expert has clone **111.9**, CQL 111.0; walker2d-medium-expert clone 11.3, CQL 98.7. Use these if a cell is needed. The extracted text is shifted and must not be used. The clone column comes from the benchmark's authors, and the page must name that.
12. **Versions.** Compare numbers only inside one table. The three hopper-medium-expert values (111.0, 99.26, 96.9) may stand in one sentence as an example of *why not* to compare. For the first, the CQL appendix names `-v0` for some of these tasks (hopper-medium, hopper-expert); Table 1 itself names no version. Write "the early (v0) release, as the appendix names it".
13. **Partly read sources.** BEAR, the survey and the CQL workflow paper: at most one sentence each on a part you opened, or further reading. The 2022 paper on cloning against offline RL: state its conditions beside its claim, or leave the claim out. Statements about released code (CQL, BCQ, d3rlpy defaults) need a pinned commit or version read in the file itself before the page is written.
14. **`make_piles.py`** becomes `make_notebooks.py`; the last unfinished trip is marked cut, as planned, and the best-trips filter must not count it as a finished one.

### Overlap

Row 5 keeps coverage for *evaluation*; link its two worlds in one sentence. Row 6: one sentence on lucky maxima. Row 10: replay and target networks. Row 16: actor and critic errors, *promise*. Row 24: expectiles, joining, going online. Row 25: return-conditioned policies; the best-trips clone here is a baseline only. Row 26: cloning in full and compounding error; the one sentence planned is right, with a link marked "(planned)".

### Order

Good. Cloning before Q-learning gives the bar first. Section 4 answers the opening question early and well. Keep section 7 deeper.

### For row 24 (IQL)

The sail cart is unsuited to show *joining*. I built the notebook that seems to need it: one driver sails best in the far half and carefully in the near half, one the reverse, one is careful everywhere. The clone gets 54.8 and the best trips 57 to 64, so it does defeat trip filters. But **one** step of improvement over the logged behaviour already reaches 87 to 92, against 89 to 94 for full Q-learning on the same pairs. The best sail depends on the wind alone, so there is little to pass back. Row 24 could not separate its method from one-step improvement here.

So row 23 ships no extra data, and row 24 builds a small world in which a choice early is only good because of something another trip shows later. A recipe with exact numbers, gamma 0.9:
- From S: *stop* pays 1 and ends; *go* leads to X, pays 0. From a second start Y: *go* leads to X. At X: *low* pays 0 and ends; *high* pays 5 and ends.
- 100 trips: 45 S-stop, 45 S-go-low, 10 Y-go-high. No logged trip joins S to *high*.
- Value of X under the logged behaviour is 5 x 10/55 = 0.91, so *go* from S looks worth 0.82, less than 1: one-step improvement stops. A best-trips clone never sees a better S trip than *stop*. Backing up the best logged action gives 4.5: it goes.
Row 24 may copy `sail_cart.py` and the notebooks for its other comparisons.

### Optional

- Cut drawing 6 or 8 if the page gets long; drawings 2, 3, 5 and 7 carry the lesson.
- One minibatch check of CQL on five mixed notebooks would support the sentence that whole-data updates change little. Without it, do not write that sentence.
- In lab B, make the calm switch the last control, so the reader meets the two worlds after the start value.
