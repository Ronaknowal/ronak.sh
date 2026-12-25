# Design review: row 20, R2D2, Agent57 and Atari-scale RL

## Design review (24 December 2026)

**Verdict: APPROVED for stage 2 with the 13 required changes below.** The small exact cases are right, with one wrong figure (the cap). The order is good. The score table is sound and makes a strong opening.

### What I recomputed with my own code (`rlreview/r20.py`, `r20b.py`)
| Claim | Mine |
|---|---|
| rate ladder table; best single rates | all 20 cells agree; 0.222, 0.026, 0.0066 |
| first priorities (4 runs of my own store) | 85% and 6.8% against 66% and 17.3%; median age 64 and 75 |
| piece priority | 9.02 against a mean of 0.224 |
| stale memory (closed formula, not runs) | every cell within 0.01 |
| rescaling | 0.415, 9.15, 109; coin 29.75, 82.76, 16.2; 100 coins 493. Inverse found by bisection |
| novelty score | 0.999, 0.706, 0.500, 0.316; 30.5 at the mean distance; largest root 3.162, so the cut-off of 8 cannot act |
| three bonuses (13,729 walks, other seeds) | tonight 8.0 rooms, 9 ever; lifetime 4.4 rooms, all after 6 (4 to 8); product 7.5, all after 4 (4 to 4); same total bonuses |
| window bandit (200 runs, own code) | none 6.42, window 20 6.78, 80 7.64, 160 7.74, 640 7.33; nothing changes: 5.84, 5.62 (80), 5.78 (160); returns x 0.01: 5.74 |
| score table | all 57 games; every score in `table.json` occurs in the paper's text; mean, median, capped mean and games above human agree with the paper's Table 1 for all six; middle half agrees |
| James Bond's share; without it; ahead of MuZero | 18.3%; 3,966; 23 of 57 |
| **the cap where the leader changes** | **2,966.9%, not 2,971%** |
| practice 1, 2, 3, 5, 6, 7, 8 | agree |

Read, not rerun: both learning pilots (code and logs) and the trace lengths. From Agent57 I read the evaluation text, the bandit settings and the split of the two networks in the author's text copy, and Table 1 online.

### Decisions
**1. Learning pilots: approved, at most 22 more processor minutes, once.** Plan in change 1. They are worth it: the exact stale-memory case says how far a stored memory is off, not whether learning suffers.

**2. Symbols.** Accepted: c_j, gamma_j, life_t, d_0, d_min, eta_mix. **Changed:** *squash* becomes **compress / expand**, because rows 12 and 17 say "squashed" and "unsquashed" for tanh. K(.) for a neighbour becomes **near(d)**: K is the number of actions, also in this lesson's 3.1. The memory factor k becomes **carry**; k here is the number of neighbours. Entered in rl-terms.md, Round 12.

**3. Score table.** Ship **four columns for 57 games: human, random, Agent57, MuZero** (228 numbers), with paper, version (arXiv 2003.13350v1) and appendix table named in the file's head. That covers the opening, drawing 9 and lab 3. For the other four agents quote only what Table 1 prints: mean, median, capped mean, games above human. Drop their middle-half column, the bandit agent's James Bond share and "without its best game". NGU's two near misses may stay as two cited percentages. The build must recompute Table 1's figures for the two agents from the file and fail if they differ. The script transcription is fine. No copied figures.

**4. Ape-X:** in row 20; confirmed. Open point 6 is closed.

**5. Percentages.** Row 20 uses **one source for its table: Agent57, appendix H.4 and Table 1**. It prints no C51 or Rainbow figure in it. If Ape-X's 434% needs a neighbour, take it from **Ape-X's own Table 1**, no-op starts: Rainbow 223%, C51 178%. That one table holds both an "own" and a "rerun" style number, which is why rows 10 and 11 differ: C51's own paper has 178%, the Rainbow paper's run has 164%. The Rainbow paper has 223% for Rainbow, the IQN paper 230%. The sentence for all three lessons: **"The same method gets different medians in different papers (C51 164% or 178%, Rainbow 223% or 230%), because runs, code and testing differ; compare numbers only inside one table."** Row 20 prints it in section 12; rows 10 and 11 should carry it too.

**6. Sources:** change 12.

**Length.** Join sections 6 and 7. Make section 11 a deeper block at the end of section 10. That leaves 11 sections.

### Required changes
1. **The runs, plan fixed before the first one.**
   *A, archive.* Solved = greedy return 1.5 at the last check. Main measure: speed, the mean of the 10 checks. Second: share solved.
   - Tune stored and stored + lead-in 2 again: rates 0.003, 0.01, 0.03 on 12 new seeds, by speed. The present six seeds barely tell the rates apart (stored: 0.98 to 1.03). For the other arms use 0.01 and add 0.03 on the old six seeds.
   - Finals on new seeds: 40 for each of these two arms, 10 for zero, lead-in 2, lead-in 4 and whole episode.
   - Main question: stored + lead-in 2 minus stored. Others are described, each run shown.
   - *Sentences.* Better: "In this small task a lead-in made a stored memory more useful." Interval holds 0: "Not settled: we could not show that a lead-in helps a stored memory here." Worse: "Here the lead-in hurt; we do not know why." Always add: whole episodes were the best and simplest choice where they fit; lead-in 4 starts at the first step, so here it equals having the whole past; the task was shortened after a first version in which almost nothing learned.
   
   *B, one network or two.* Bonus sizes 0.03 and 0.3 only. Three arms: one network, two networks, and **one network with each policy's targets divided by their own spread** (undone before use). Four rates on the old six seeds for the new arm, then 20 new seeds for all. Success fixed now: policy 0 picks a best move in at least 95% of squares.
   - *Sentences.* Scaling closes the gap (difference to two networks holds 0): "The trouble was the size of the numbers. Dividing them was enough here; two networks were not needed." Partly: say both parts. Not at all: "Dividing did not repair it here; two networks did." Always add: these networks copy exact values. They do not learn from play, so this is not a test of Agent57.
   
   If the minutes run out, cut B's size 0.03 for the scaled arm, then the zero arm of A. Never cut the 40 seeds.
2. **The cap is 2,966%, not 2,971%.** Correct the text, the ledger and lab 3.
3. **Agent57's bandit is half random.** The design says "a small chance of a random arm" and simulates 0.01. The paper uses **0.5 with a window of 160 for the actors**, and 0.01 with 3,600 for the evaluator. Say this. In our example 0.5 with window 160 scores 6.67, no better than always playing the plain arm (6.66). So say what the sum leaves out: an actor's job is also to bring varied data. Our table judges only the pay.
4. **New tonight: write the whole formula.** 3.5 leaves out d_min and does not say that squared distances are divided by their mean. Practice 3 says "distances already divided by their mean", but its answers hold only for *squared* distances. Fix both.
5. **The three planners.** Print the stand-in used for the lifetime score (1 + 4/sqrt(n + 1), held to 1 to 5) and say that the 4 is our choice. Print "in 60 nights" with "never". My ranges differ slightly with other seeds (4.4 rooms; 4 to 8 nights), so print ranges, not single values.
6. **Rename the lamp.** Row 9's main world is a courier, a signal lamp and two bridges. A lamp and two doors would read as the same story. Let a **label on the parcel** at the desk say small or large. Nothing in the code changes.
7. **Opening.** The difference between the means is 895 points: write "about nine hundred points less". Say in the same paragraph, or right after it, that MuZero's scores were copied from its own paper and tested in another way.
8. **"Which is better" needs the evaluation beside it.** The best window during training is printed for Agent57, not a last score. Six runs against three, or MuZero's own rule. No sticky actions. Put these in the table's caption, not only in the text below.
9. **Middle half over games.** State the rule: 14 games dropped at each end, 29 kept. Another common rule gives 2,135 instead of 2,139 for Agent57. Never call it IQM on this page.
10. **The ladder.** "One well-chosen rate is as good or better at every L from 20" is right for 0.01, but 0.01 was picked knowing the lengths. Say so, and print the short length, where the ladder wins (0.999 against 0.910).
11. **Squash and Agent57.** Agent57 adds its two networks' values plainly (Q^ext + c_j Q^int) and uses the rescaling only inside the targets. Say it once, or the reader will ask whether rescaled values may be added.
12. **Sources.**
    - *R2D2, review copy only.* Allowed, named as the review copy: the idea of stored state and lead-in, pieces of 80 with 40 shared and a lead-in of 40, 256 actors, and 52 of 57 games. *Left out:* its median and mean, because later papers quote others; use Agent57's rerun. "Stored state did better than lead-in alone" may stand only as "reported in the review copy we read". Do not try to pass OpenReview's check.
    - *EfficientZero:* I read its three number pairs through a page reader: 1.943 and 1.090 in the abstract and table, 1.904 and 1.160 in section 5.2. Print only the abstract's pair. "14 of 26" is stated there.
    - *SimPLe:* same way: 100,000 steps, 4 frames each, about two hours, 26 games chosen because known methods could solve them. Enough for the definition. The final choice also kept games where SimPLe or Rainbow did better than random; add that.
    - *Garivier and Moulines, abstract only:* "a window for changing worlds has been studied, with guarantees". Nothing about which window.
    - *BBF, MEME, Machado, Toromanoff:* read as HTML by the author; I did not check them. Check every printed number once more against the page.
    - *NGU's 1344.0% and 1354.4%:* leave both out; the table has 1,359.8% from Agent57's rerun.
13. **"Found nothing newer".** Keep the author's own wording, with the date, and only in the closing section.

### Overlap
- **Row 9** keeps the three starts as ideas. Row 20 has the system, staleness and learning. Fine after the rename.
- **Row 10** keeps priorities and the sum tree. "Largest so far" is its rule; row 20 shows its cost. Fine.
- **Row 11** may be linked at the coin: a learner that keeps the whole distribution does not need the rescaled mean.
- **Row 18** keeps RND, two heads and "the same next action". Row 20 recalls them.
- **Row 19** gives actor, learner, queue and policy lag. Fine.
- **Row 5 and row 3** give ratios and lambda. The cut trace is shown only for a greedy target. Fine.

### Optional
1. Lab 3: start the cap at 100, where Agent57 leads, and let the reader find 2,966.
2. Practice 9 has no single right answer; say so in the solution.
3. Drawing 8 (every part with the failure it repairs) could come back at the end as a summary.
