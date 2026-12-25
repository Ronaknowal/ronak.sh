# Design review: row 29, Self-Play & Population-Based Training

## Design review (25 December 2026)

**Verdict: APPROVED with 14 required changes.** The world is excellent and all exact numbers hold. But the two results from runs do not mean what the design says. The "surprise" of section 8 comes from the random start and too large steps, not from carried weights. And in the bowl, copying *weights* alone, with one good fixed step, does better than population-based training. Both are cheap to repair.

### What I recomputed with my own code
Scripts: `<scratchpad>/rlreview/r29.py`, `r29b.py`, `r29c.py`, `r29d.py` (own world, players, learner and bowl).

| Claim | Mine |
|---|---|
| Circle 3-2-0, 1-3-1, 2-1-2; gap 1 every evening | same |
| Fictitious play by hand: all rounds listed; 0.111 at 9, 0.2 at 10, 0.1, 0.05, 0.015, 0.0047 | same |
| 21 plans: median gap 0.08, 0.023, 0.013; even draw 0.286; 2-2-1 is 8/11/2; 5-0-0 is 0/11/10 | same |
| 22.9% ranks, 77.1% circles; 30% for the four plans; 69, 24, 12 of 105 pairs | same |
| Elo: expectations, first games, copies 0 to 614 points, 2.8%, 73 points | same |
| PSRO from 5-0-0 | my solver picks other mixes: 9 plans, true gap back at 1 at the fifth step. 200 random runs: 3 to 13, median 8 |
| One-scout moves always draw | same, all 21 plans |
| Practice 1, 2, 3, 4 and 7 (its table) | same |
| Bowl: 0.0115, 0.0010, 0.0245, 0.0033; winner of random search again 0.0298 | 0.0105, 0.0009, 0.0235, 0.0034; 0.0337 |
| Fresh arms at their best step: 0.089, 0.134, 0.064 | 0.088, 0.156, 0.077 |

"First return at 14 at the latest" was 15 in my 400 runs: write "in these 200 runs". Read, not rerun: the league table, the toy, the published figures. In the league's log the shares agree with the text.

### Could it come out differently?
| Control | Answer |
|---|---|
| Main player only, 0% | **No.** One-scout moves always draw. A proof, shown as such |
| Last self against its present self, gap 1 (exact) | **No**, no plan is unbeaten |
| Main + league exploiter, 100% | **Not in the long run.** Every plan is one of its random starts, so as long as the pool has a gap, some start already wins. Only the *speed* is open |
| Main + main exploiter, 51% | Yes. And it is stuck, not slow: 52% after 40 climbs, 51% after 60 |
| Main + both, 98.6% | Yes, but it only gets half as many league climbs: 97.6% after 40. Slower, not worse |
| Fresh arms | Hardly. They repeat the exact best-answer game: average of 100 exact answers to the present self 0.109, to the later half 0.158, to all 0.079 (medians). The order was known without learning |
| Carried arms | **Yes**, see below |

### Decisions
1. **The seven questions.** (1) The surprise: **no, not as told**, see decision 3. (2) League beside AlphaStar's figure: yes, in two separate drawings, with change 5. (3) No entropy arm: yes; and the "possible cause" goes too, because a simpler one is found. (4) Elo as planned: yes; likelihood, intervals and order of games stay with the planned lessons. (5) PSRO deeper: yes. (6) Boathouse stays; the only other one is a place in row 31's practice. (7) Words: all accepted, Round 23 of rl-terms.md.
2. **Known answers:** table above.
3. **The two-by-three test is not fair yet.** Three faults:
   - *Start.* The carried learner starts at a random softmax (gap 0.425 without any learning). The fresh learner goes back to the *even draw* (gap 0.286) every time. So "fresh" also means "from a much better place".
   - *Grid.* Two carried arms chose the *smallest* step, 0.3; the third was nearly as good there. The first plan's 0.1 was better still. The added 30 extends the wrong end.
   - *Together they made the result.* Both kinds started from the even draw, my 20 seeds, gap of the average self:

   | carried, step | 0.03 | 0.1 | 0.3 | 1 |
   |---|---|---|---|---|
   | present self | 0.125 | **0.082** (20/20) | 0.326 | 0.779 |
   | later half | **0.132** (20/20) | 0.218 | 0.533 | 0.735 |
   | all old selves | **0.140** (20/20) | 0.241 | 0.644 | 0.870 |

   From the random start the same small steps give 0.37 to 0.77. So carrying weights is not what broke the learner. 0.15 fixed beforehand is fair; the even draw as the floor is right.
4. **Population-based training.** Steps and settings range are equal, and the steps are counted fairly. Not equal: it looks at the exact loss 20 times, random search once; say so. One bowl beside three others with the fourth level: fair. The toy is told rightly as "copying alone reaches the optimum". *Why one fresh run does worse:* 0.0010 is the best of 8 lines after 19 rounds of choosing lucky *positions*; one fresh run has neither. 0.0245 is the median of 400 repeats with one run each, so it can carry the sentence; write it that way. The missing control is change 7.
5. **Too full?** Yes, by a little. See change 9.
6. **Budget:** 15 processor minutes at most; 100 final seeds an arm for section 8, 400 repeats for the bowls. Tuning with seven steps x six arms x 20 seeds took me 1 to 3 seconds per cell.
7. **Sources:** change 12.

### Required changes
1. **Section 8, rerun the test.** All six arms start from the even draw. Steps 0.03, 0.1, 0.3, 1, 3, 10, 30 for all; if a winner is at *either* end, one more step beyond it for all. Print the untrained start as a second floor.
2. **Drop the sentences** "an old pool did not repair a learner that carried its weights" and "once a softmax is nearly certain ... it cannot come back". The two honest sentences instead: "Our first runs seemed to show that old opponents make things worse. The learners had begun from a random plan and taken steps that were too large; with an even start and smaller steps the effect was gone." Only if the final runs agree.
3. **What the page may say, per outcome** (gap of the average self, each cause averaged over the other, interval of the difference):
   - fresh against carried, 0 inside: "not settled; the data allow a difference from A to B". Fresh ahead: "in this game, a new start each time gave a smaller gap". No cause.
   - all against present, all ahead: "answering everyone gave a smaller gap, as the exact game says (0.079 against 0.109)". 0 inside: "not settled here, although the exact game shows a small gain". Present ahead: say it, and that it goes against the exact game.
   - In every case: the gap of the *last* self beside it, and "21 plans, one decision, no network".
4. **"The present self is enough if you deploy the average" needs its limit.** It works here because the circle is even: each plan is met equally often. Add one exact example to section 2: the same three plans, but one of the three wins counts double. Answering only yesterday, the average stays at gap 1/3 for ever; answering everyone it falls (0.013 after 3,000 rounds). This is the real reason for old opponents. Do not use the numbers of practice 1.
5. **League.** Mark the first arm as proved. Say that the league exploiter must succeed in the end in so small a world and that only its speed is measured; draw the share solved against climbs. "Main + both" is slower, not worse. Say that every arm knows the exact results and the exact mix.
6. **Opening.** It must not promise "old opponents fix it". The one-sentence answer says "you must keep old opponents": change to "so keep looking for the best answer against you, and measure how much it gains; old opponents, new ones and averages are ways to make it gain less".
7. **Bowl: the missing control.** Copy the weights, all learners at one fixed step, nothing changed. Mine, bowl 1 and 0.1, noise 1: step 0.03 gives **0.0004**, 0.05 gives 0.0009, against 0.0009 for population-based training. Weights copied with own fixed settings: 0.0014; weights and settings copied, nothing changed: 0.0017. So here nearly all of the gain is the choosing of good positions, not the schedule. Add these three arms to all bowls, choose the fixed step on other seeds, and say it. Then the paper's own finding beside it: on its large task copying weights alone helped somewhat and both together were best.
8. **"Why the schedule is not a recipe"** follows from change 7. Also be fair to it: best of 8 fresh runs, 0.0033, still beats random search's 0.0115. The paper's test held the *final* settings fixed; it did not replay a schedule. Do not merge the two.
9. **Main route.** Core: 1, 2, 3 (with the first half of 4: the split, row averages), 5, 7, 9, 10. Deeper: the weights and copy-proof rating of 4, 6 (PSRO), 8. The toy of 3.8 becomes a deeper paragraph; section 9 keeps the bowl, one drawing, one lab. If it is still long, shorten 8 to one figure and the exact table, never 2, 5 or 7.
10. **PSRO trace:** the saved trace belongs to one solver. The page says that another solver gave 9 plans and another path, also with a gap that returned to 1. The program prints the mix at every step.
11. **Elo circle:** "within 6 points after nine games" is for this order and step 32: say so.
12. **Sources.** *Robinson:* cite the theorem as stated on the pages read; no word about how the proof goes; "her argument allows a rate ..." only through Daskalakis and Pan. *Brown 1951, Elo 1978:* credit "as reported by", no content. *AlphaStar's figure:* "read from the figure", one map and one race, authors' copy; no time limits. *Capture the Flag:* no ratings. *Czarnecki:* one sentence as a hypothesis. *Paper on population-based training:* read all of 4.4 before change 7's sentence; I had it only through a page reader. *AlphaZero:* one sentence from row 30's ledger; if row 30 is late, the link alone.
13. **"A real gain and also the floor"**: the even draw (0.286) is a floor that needs no learning; say so wherever 0.15 appears.
14. **Copying needs one number that orders the learners:** in the bowl the loss does order them, so the link to section 3 is an outlook, not a result.

### Overlap
- *Row 28:* inside the boundary of Round 17. *Row 4:* none. *Row 26:* its Judge is not an opponent in this sense; no sentence needed. *Row 25:* none. *Row 30:* one sentence, link.
- *Planned rating lessons:* one update and one scale here, estimation there. *Tuning lesson (published):* link; the bowl is new.

### Order
Good. The exact table of decision 2 (present 0.109, later half 0.158, all 0.079) belongs to section 5, before any learning; section 8 then asks whether sampled days repeat it.

### Optional
- Lab D: a switch "copy, but do not change", which shows change 7 at once.
- Lab A: add the circle with one double win.
- F11: draw the exact values of section 5 as marks beside the dots.
