## Design review (24 December 2026)

Reviewer: the independent design reviewer of the module. Read: the whole design, the pilot code and logs, row 16's plan and decision, the parts of rows 12 and 15 on the entropy bonus. Opened by me, through a page reader: Spinning Up's SAC page and the second SAC paper (ar5iv 1812.05905).

**Verdict: APPROVED once the required changes are made.** The exact half is correct and very well chosen; the order holds. The changes concern the Pendulum comparison, the wording of a few claims and one point in the program. No second look is needed.

### Recomputed with my own code (`rlreview/r17.py`), all agree
Supper: all five temperatures (chance, ordinary and soft return, loss, bound), the "now" cook 0.835 / 5.256 / 5.676, the crossing 0.342, the names 0.835, 0.607, 0.321, 0.126, all five rounds of soft policy iteration. One state by hand, 3.349 and 3.130. The pot: all rows, and 0.005 and 209 moves at gamma 0.99. Squash: hand value 0.099, density 1.104, integrals 1.00000 for four pairs, the entropies, largest 0.684 at 0.874, the three numerical forms. Actor by hand -1.015 and -0.307, exact averages 0.514 and -0.398. Temperature 0.0396 and 0.396, spreads, entropies. Practices 1, 2, 3 and 5 by hand.
Author's critic program with 500 new data sets: the same picture (one critic 0.795, 0.717, 0.553, 0.252; smaller in the target 0.654, 0.589, 0.446, 0.173; correlation 0.92).
Not recomputed: the two-hump optimisation, the score comparison, the update counts of the temperature, the network pilots.

### Required

1. **Pendulum: tune the fixed temperature at the reference, then move only the reward.** The fixed value 0.1 was chosen by nobody. As planned, a reader may blame the poor score on a bad choice. Do this:
   - reference = reward times 0.1. Automatic arm: step size tuned, as planned. Fixed arm: the same step, temperature tuned over {0.03, 0.1, 0.3} on seeds 100 to 105, one extension at an edge. Say that the step was tuned for the automatic arm;
   - then reward times 0.01 for both, **nothing tuned again**;
   - one more arm: reward times 0.01 with the fixed temperature **also divided by ten**. By the exact argument in 3.10 this is nearly the same task as the reference. If its score returns, the page shows that the quotient of temperature and reward size counts.
   - Drop the pair at reward times 1. World D shows that direction exactly.
2. **What the page may say there.** Compare changes, not arms: for each type, *final* at 0.01 minus *final* at 0.1; then the difference of these two changes, each with its interval. Allowed: "With a fixed temperature, making the rewards ten times smaller cost X. With the learned temperature it cost Y. A fixed temperature must be moved by hand when the reward changes; the learned one moves itself." Not allowed: "automatic is better", "automatic does not depend on scale" (an interval holding 0 is "not settled"; in the pilot it learned later at 0.01). Add "by 8,000 steps": the fixed arm at 0.01 was still improving at the last check. Give the gap at the reference as a number without a verdict.
3. **Question 3 is dropped** (actor on the smaller of two against Q_1). The pilot difference is small, ten runs cannot settle it, and world C answers it exactly.
   But 3.7's sentence "changes little" holds **only for shared data**. With own data the author's program gives, at temperature 0, an error of -0.04 with the smaller in the target only and 0.26 with the smaller in both, while the true value rises from 0.80 to 0.88. Say it in one sentence.
4. **Question 4 is kept, disclosed.** It is a fair test, since it runs on fresh seeds and was fixed before. The value 0.2 came from a pilot at blur 2; say so. Main measure: added error; return only in case A. The page may say that a fixed temperature of 0.2 gave this or that result. It may not say *why*: "fits world C" is the limit.
5. **Case A lacks its sentences.** Add: row 16's table of allowed sentences applies to SAC against TD3, *controls* counted for both on the fresh runs. SAC against DDPG stands as a number beside it. If SAC does not control, its counts come first. Never name entropy as the cause of a difference. If SAC's tuning wins at an edge, one extension, as in row 16.
   Case B is sound as written.
6. **Each run needs its own random numbers.** `many_sac.py` draws xi and the target's actions from one generator seeded with the first seed. So a run's result depends on which runs stand beside it, "10 fresh runs" are not ten seeds that can be repeated alone, and the planned test "batched equals single" must fail. Row 16 repaired the same thing. Its saved runs may be quoted beside SAC only after this.
7. **"Entropy acts like a constant added to every reward."** Only when it is the same in every state. In a task without end a *constant* changes no ranking; entropy that differs between states does, and the supper shows it. Rewrite the paragraph on the zero point so.
8. **Answer the opening exactly.** "Will this cook ever stop stirring?" In the pot the cook always serves in the end, since every action keeps some chance, but it may take 156 moves on average at temperature 0.5. With gamma 0.99 and temperature 0.3 the average is beyond 10^17: in practice never. Section 1's short answer, "only if stirring on costs more than its open choices are worth", is false as a statement about *ever*. Use "soon only if ...".
9. **One word: temperature.** "Price" already names the loss in ordinary return in section 3's title, and appears again for the multiplier in section 8. Keep "temperature" throughout; one sentence may compare it with a price.
10. **Convention:** agreed (below). "Some texts do not" needs a named text or must become "definitions vary", which is what Spinning Up says.
11. **Practice 6, first claim** is world D again. Replace it: "Both robots run at temperature 0.1, so they are equally random." It needs the reader to see that the shape of the values counts too.

### Optional
- Table 3.9: pin the commits before printing "mean of two" and "first critic"; both were read through a page reader.
- Level: SAC's truth is a soft value and row 16's is not. Added error is a difference and suffers less; put it first.
- If length hurts, cut section 10 into section 9 first, as you propose.

### Answers
1. **Blur cases: both sound with point 5.** I read row 16's six saved tuning files at blur 1. DDPG's best step is 1e-3: 5 of 6 beat doing nothing, added error above 0 in 6 of 6. TD3: 6 of 6 at its best step so far, 3e-3, **which is the edge**, so row 16 still owes one extension at 1e-2. Case A is likely and not final until then.
2. **Computing: up to 45 minutes.** Case A: Pendulum step 7, fixed temperature 7, five Pendulum arms 18, rooms tuning 5, two rooms arms 5: about 43. Case B: about 38. If short, first cut the fixed temperature 0.2 in the rooms (question 4), then nothing. Never runs, never the tuning of the fixed temperature.
3. Question 4: keep, point 4.
4. Convention: agreed, in rl-terms.md.
5. "Price": no, point 9.
6. Thirteen sections: accepted.
7. Practice 6: swap, point 11.
8. Soft Q-learning in two sentences: enough.
9. The four prerequisites are right; the coordinator edits the catalogue.

**Unread sources.** The page needs neither for a claim. Ziebart 2010: history only, in the form "Haarnoja and others trace the objective to Ziebart (2010)", with the second paper as the source; not in the list of works read. Murphy: leave out, unless its section is opened in stage 2.

### Fit
Row 12 keeps the bonus as a loss term and its end point for one decision; row 16 keeps saturation, exploration noise, the climb and the smaller of two; row 15 is one link. No repeated table or world.
