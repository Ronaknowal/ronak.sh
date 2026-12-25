# Design review: row 18, reward shaping, curiosity, RND

## Design review (24 December 2026)

**Verdict: APPROVED for stage 2 with the 12 required changes below.** The order, the worlds and the choice of four labs are right. No section need go. The exact core of sections 1 to 3 is correct. One explanation (section 8, the rate 1/k) is wrong, and the ICM test needs a different set-up.

### What I recomputed with my own code (`rlreview/r18.py`, `r18b.py`, `r18c.py`)
| Claim | Mine |
|---|---|
| wandering, never sent back; shortest way; best value | 1,736.53; 17; 0.44013 |
| evening of 100 steps | 0.3635%; 275.1 evenings; 27,490.7 steps |
| steps in the first room (random evening); television share of a random evening | 68.5; **12.1%** |
| payment for a nearer step | limit 0.11437. At 0.1140 the best way takes 17 steps; at 0.1144 and above it paces. At twelve sizes from 0 to 0.114 every best action still goes nearer |
| random potential of spread 3, 0 at the ring | error 4e-15; with the ring's own potential kept, 3.30 |
| cut: potential kept / set to 0 (20,000 random steps) | 4e-15 / 4.13 (my potential is three times as wide as the author's in this test, so 1.28 is not contradicted) |
| fading bonus table | all values agree; 1.365 at rate 0.1, k = 100 |
| sofa and ladder; two prizes; practice 1 | 8.1 and 0.5; 4.62, 2.27, 0.86, 1.32; 0.268 |
| RND's budget | 1.97 billion frames, 379 days |

Not recomputed: the table explorers and every network pilot. I read their code and logs; the design's numbers match the logs I read. Sources opened by me: RND and ICM (online, through a page reader that summarises), and the author's saved texts of RND, Grzes and Taiga at the places cited.

### The author's questions
**1. Ended and cut: right.** It agrees with row 7. At a real ending both the value and the potential are 0. At a cut the learner looks past the stop, so it keeps gamma V(last) and gamma Phi(last), and the two cancel as on any other step. Grzes sets the potential to 0 wherever a trajectory stops, for returns that end there. Mark the split as our own derivation. One case is missing: a return simply added up to a cut, with no value added at the end. There the sum still holds gamma^T Phi(S_T), and it differs from run to run. So: add the value at the cut, or set the potential to 0 there.

**2. ICM:** see change 3. **3. Computing:** see change 5.

**4. Symbols:** decided in rl-terms.md, Round 10. Two change: learned features are `feat_w(o)`, not phi_w; the shaping payment is R^shape, not R^+.

**5. Reward hacking:** neither of the two proposals owns this case. The catalogue also has **"Specification Gaming & Reward Misspecification"**, beside the Goodhart topic. Pacing beside the ring is exactly that: a hand-written reward that does not say what we want. The Goodhart topic is about pushing too hard on a *learned* reward model. So: name reward hacking in one sentence, link the published RLVR lesson now for "the checked property differs from the intended one", and name "Specification Gaming & Reward Misspecification (planned)" as the full treatment. Do not name the Goodhart topic. RLVR uses the words only once, to warn against assuming intent; do not say that it teaches reward hacking.

### Required changes
1. **The rate 1/k (3.8, section 8, L4).** The page would say that 1/k fails because it averages over bonuses long gone, and that it is right for a fixed target. Here it also fails on a bonus that never fades: with a steady bonus of 1 the true value is 20, and 1/k gives 2.76, 4.60, 6.27, 7.77 at k = 10, 100, 1,000, 10,000. Most of the lag is the learner chasing its own next value with a dying step, which row 6 already shows. Without look-ahead (gamma = 0) the average is only twice the last bonus: 0.020 against 0.010. Rewrite: two causes, look-ahead and fading, and show them apart. L4's null case then teaches it: at a steady bonus, constant rates reach 20 and 1/k does not. "Needs a rate that does not die" becomes "needs a rate that does not die too fast": with 20/(19 + k), a steady bonus gives 19.96 at 10,000 and a fading one 0.40 against a true 0.20.
2. **The main idea is too strong.** "Every other payment is safe only if it fades" contradicts 3.2, where any payment up to 0.114 leaves the best way unchanged. Say: every other payment changes the best behaviour in some world, and you must check yours; if it fades to nothing, the original task returns in the end, provided that the learner is still learning. Use the same words for "or let the payment fade" in the last lines. State the 0.1144 as this house's and this discount's limit.
3. **ICM.** The feature test cannot carry over as it stands: `inverse.py` trains only on cells of the television room, with the picture always on, 64 independent views an update. Features trained so know nothing about the other rooms. The house agent differs in five ways: number of updates, rate, views per update, their dependence, and where they come from. Stage 2:
   - Pre-train on random steps drawn from **all** cells, with that arm's own television, then freeze. Same encoder, data and rate for two doses, **1,000 and 12,000 updates**, on fresh pictures. Only this pair tests "too little training".
   - At 12,000 updates also run no television, few pictures and the remote. Keep the untrained-beforehand ICM in the table, unchanged.
   - For every ICM arm print the feature test (movement by picture over movement by place) and the late bonus inside and outside the room. A small leftover of the picture may still attract once everything else is learned, because it is then the only bonus left.
   - Say that pre-training is an extra 12,000 updates the other methods did not get. It is a test of a cause, not a fair race.
   
   Allowed sentences. *(a) 12,000 escapes and 1,000 does not:* "In our house, ICM drops the fresh pictures once its features have had enough training. Trained along the way, for this budget, they had not." *(b) both escape:* "Features trained beforehand drop the pictures; we did not separate how much training from what it was trained on." *(c) neither escapes:* "Our small ICM did not ignore the pictures, even with features trained beforehand. We do not know why." In every case add: "The paper's agent, in a 3-D maze with noise over 40% of the picture, still solved its task. Our world, network and budget are different, so this does not test that result." An interval that holds 0 is (c), "not settled". The remote gets its own sentence from its own arm.
4. **Tuning.** One rate beyond the edge (RND 0.01; ICM 0.0001) by the usual rule: extend each arm whose winner is at an edge; if the new edge wins again, stop and say so. The raw forward model won inside its range and needs nothing. Two repairs:
   - The rule cannot choose for ICM: 7, 10 and 9 of 10 runs missed the ring. When fewer than 5 of 10 runs find it at every rate, choose by the mean number of cells seen without a television, then the smaller rate. Write this before running, and apply it to every arm.
   - Say "10 runs per setting", not "seed 1"; that is what the batch holds. Seeds 7001 shaped this design, so the final runs need new ones.
   
   No television number from the pilots goes on the page.
5. **Computing: up to 25 more minutes, then stop.** Order: rate extension, ICM arms, the 20-run finals. Do not rerun whitening (10 runs exist) or the feature test of `inverse.py` (change 3 replaces it). If time runs out, cut random-actions-only with a television, then few pictures for the raw forward model. Never cut runs per arm or the two-dose test. P6 is listed at about 20 seconds, but its log shows 15 minutes of waiting and running: time it alone.
6. **Agents that fail without a television.** With no television the small ICM found the ring in 2 of 20 runs and the raw forward model in 5, against 8 for no bonus at all. So "found the ring" cannot show what the television did to them. Judge them by the share of time only, print the no-television column first, and say it in the text. The random share, 12.1%, stands as a line in drawing 6. A share is not an amount of harm: write "watched", not "ruined".
7. **Few pictures and RND.** "Slowed, not trapped" is a claim about the future; the run ends at 28%, still more than twice 12.1%. Write "still falling when the run ended", or run this one arm to 40,000 steps. "The separating case" needs an interval of the difference between RND and the forward model.
8. **Exploration tables (3.5).** Every "never" needs "in 20,000 steps". "In a small table the bonus adds little" (1,287 against 1,586) needs the interval of the difference on the 100 fresh runs. If it holds 0, say "not settled". Say that the misleading potential never reached the ring in 20,000 steps, even with 30% random actions.
9. **Montezuma facts (3.11).** "One run passed the first level once" is about one long run of a recurrent agent that ended at a mean of 7,570. It is not the 8,152 result, and the abstract says the first level is passed "occasionally". Say "a few runs passed the first level, not often". Taiga's text says that none of the bonus methods, **except NoisyNet**, clearly improves on epsilon-greedy over the whole set, and that bonuses hurt about as many games as they help. Print both parts.
10. **Practice 3 repeats the page.** Proof 1 already holds for any policy, so the answer is in the body. Replace it with the common bug: a wrapper pays Phi(s') - Phi(s) and forgets gamma. Show that this is the safe payment plus (1 - gamma) Phi(s') a step, so it pays rent for living in a high place, and find when that changes a choice. In practice 1, state the runner's loop fully (what a worse day is, and that the race ends the season), or the limit cannot be derived.
11. **Abstract-only sources.** *Tang et al.:* only that states are turned into hash codes and counted. *Machado et al.:* only that sticky actions were proposed to make the games less predictable; take 0.25 and what it did to the agents from RND's paper. *Forbes et al.:* only that many bonuses can change the best policy and that the authors propose a way to turn them into potential form. No method, number or condition from any of the three without reading the body, and mark them "abstract read" in the sources list.
12. **Bonus size.** The networks run at one size (0.1) and 30% random actions for all arms. Print both beside the table, with the sentence that they were set after the first pilots failed. Tables tried five sizes and networks one: do not compare the two families by steps to the ring.

### Overlap
- **Row 4** keeps the bonus at the choice and the junctions; 3.5 recalls them. Fine.
- **Row 6** keeps hopeful zeros and the slow 1/k; section 8 recalls the second in a sentence (change 1).
- **Row 10** keeps NoisyNet; one mention with Taiga. Fine.
- **Row 20** (not designed) receives NGU's two bonuses, the family of policies and the choice among them. Row 18 keeps two value heads, their discounts and ends, and "both heads must use the same next action". Entered in rl-terms.md.

### Order
Good. Section 8 before section 9 is needed for "how fast they change". Keep section 10 as a short section: without it the reader cannot follow RND's settings in section 11.

### Optional
1. "The value moves back about one step per visit" is true for one-step updates in order; add "at most one step per successful evening at first".
2. In 3.3, say once that two endings with the same non-zero potential are still not safe, because gamma^T weighs them by when they come.
3. L1: open at c_near = 0.10, so that the reader finds the change.
4. 3.9: the paper calls "no benefit from two heads" contrary to its expectation. "This fits our small proof" is better than "reports exactly this".
