# Design review: row 28, Multi-Agent RL (MARL)

## Design review (25 December 2026)

**Verdict: APPROVED with 13 required changes.** The line from a moving partner to credit, factorisation and the all-seeing critic is right, and nearly all exact results hold. One exact result is wrong (change 1). The run plan can carry its main question if it reads the four arms as a cross and not as six pairs.

### What I recomputed with my own code

| Claim | Mine |
|---|---|
| Rope: all eight values; flips at 0.203 (free) and 0.352 (tangled); joint best 100 and 90 | the same |
| Climbing table: equilibria 11 and 7; paths from (stool, stool) and (backdrop, wagon); averages against an even partner | the same |
| Steady pairs: 11 and 7 below 3/37 = 0.081; 11 and 6 up to 0.12; 11 and 5 above | the same. Above 0.524 even 11 is no longer steady |
| Contest 0.375 / 0.625, value 0.375; more tries 0.540, 0.593 with 0.265, 0.115 | the same |
| Circling 0.177, 0.154, 0.242, 0.400; averages 0.376, 0.629 | the same |
| Sum and monotone fit with even weights: 175.1 and 110.8, both pick 5; QMIX table 6.5 and 8; "do the same" 0.25 and 0.167 | the same, by two solvers of mine |
| Data around the best pair: sum keeps 11 at 0.1 and 0.3 | the same |
| Data around the best pair: monotone mix keeps 11 at 0.1 and 0.3 | right at 0.1, **wrong at 0.3**. See change 1 |
| Four critic signals, mean push and all eight variances; credit 14.67 and -22.33 | the same |
| Exit 4.58, 6.2, 8, 10 against -1 | the same |
| Practice 1, 2 and 3 | the same |

That the best team without a card scores 0.5, and the table of three ushers, were checked by hand.
Read, not rerun: the 2,000-run tabular pilots, the 1,000 trained teams, the network runs, the ceiling 3.545. The pilot logs agree with the tables in 3.10.

### Decisions

1. **Fourth arm: yes.** It makes the cross complete, and that is what gives ten runs enough strength (change 3).
2. **Budget: up to 35 processor minutes approved**, if batching does not bring it lower. Cut tuning to four seeds (100 to 103) at three step sizes, 48 runs. The pilot's 24 runs count as half of these if the program is unchanged. Finals: 40 runs. If batching works, use 20 final runs per arm before anything else is added.
3. **VDN and QMIX on tables only: enough.** The page must say: "We did not train a VDN or QMIX network. The tables show which team values each form *can* hold, not how well it learns." The trained numbers 6.51 and 8.00 are the paper's, and the published comparison stands in section 10.
4. **Symbols.** Agent names as superscripts: accepted for row 28 only, upright, with one sentence that they are never powers. Never together with a time index or a square on the same symbol; the slow copy's w^- does not appear in the same formula. `n_ag`, U^i, Q_tot, `val(M)`, hat A^i: accepted. **h, v_h extended to row 28** as tries left.
5. **Order and one table.** Both hold. The same nine numbers in five sections save the reader four new worlds. The contest stays between two team sections, but on the main route it ends after the fixed mix of chances. Several tries and the circling learners stay deeper. Open section 4 with one sentence that says "back to the shared reward".
6. **Runs and intervals.** See changes 3, 4 and 5.
7. **Boundary with row 29.** Written below and in rl-terms.md.
8. **Sources.** See changes 9 to 12.

### Required changes

1. **The monotone mix does not keep choosing 11 at epsilon 0.3.** With data around (backdrop, backdrop) it does at 0.1, 0.2 and 0.25. At 0.3 the best fit gives the same highest team value (8.75) to **four** pairs, worth 11, 0, 0 and 5: Mira's scores for backdrop and stool are equal, and so are Joss's. The change lies between 0.25 and 0.3 (errors 21.72 against 21.98, then 30.30 against 28.52). Your own pilot log also shows the pair failing at 0.3. Correct 3.6, the lab's reference and the page. It makes the point stronger: how far the partner wanders decides what the form can still hold.
2. **Ties in the fits.** The text says that both forms "pick" a pair. Print "no single pick" wherever own scores tie, as lab C already plans, and test it on [1 0; 0 1] and on world B at 0.3.
3. **Main comparison: two main effects, not six pairs.** Primary: (a) all-seeing against own view, averaged over both weight settings, and (b) shared against separate, averaged over both critics. Each then compares 20 runs with 20. From the pilot's spread within one cell (about 0.3 in return) the interval is about 0.2 wide on each side. The four single differences and their interaction are secondary. State beforehand: "a difference below about 0.2 will probably stay not settled". Average each main effect over the two settings before resampling runs within each arm.
4. **Successes of ten runs are description only.** 3 of 10 has a 95% interval from about 0.11 to 0.60. Print the count, no ranking, no difference. Pilot counts of 1, 2, 2, 3 of 6 must not appear on the page.
5. **Cross-play.** Ten teams per arm. Resampling runs is right. Primary: own play minus cross-play over all arms together, resampled by run within arm; per arm only as a drawing. Say "with other runs of the same program". Eight pilot teams from four arms stay out of the page.
6. **What the all-seeing critic reads.** In your code it also gets which hand has already seen which piece. That is important: a critic that sees only the stage, and not what each hand knows, may be wrong for actors that act on their own notes. Say so in 3.7 and in the test for the loop.
7. **Fairness of shared weights.** One shared network gets the data of both hands, two separate ones get half each, at the same number of stage steps. Say this beside the result and not only in "possible reading".
8. **"The proof does not apply"** in 3.1: add that a table learner may still settle, with the resting pairs of section 4 as the example. Otherwise the reader takes "moving world" for "does not learn".
9. **SMACv2.** The text I read on the rendered page gives **no win rates**, only figures. Allowed: policies that see only their label and the clock do well on many old maps and learn no good policy on any new one; 10 million steps, 3 seeds; QMIX generally ahead, with similar final results on several maps and faster learning; IPPO nearly equal to MAPPO; MAPPO still rising at the end on the largest maps. No number for the scores.
10. **Papoudakis and others.** Confirmed on the rendered page: 25 tasks, 9 methods, 5 seeds, tenfold samples for on-policy methods; climbing row 195.00 +- 67.82 for independent Q-learning, 175 for most, 170 for MADDPG. Write "about 50" in the penalty games, since MADDPG has 49.97. Correct the summary: in the sparse warehouse tasks all-seeing critics raised returns in most tasks (tiny, four robots: 49.42 against 31.82), so "help in some" is right only with the task named.
11. **MAPPO's dead agents and the masks of PettingZoo and JaxMARL** were read through a page reader: check in the text or code, at a pinned version, or leave out. The rule in 3.9 stands without them.
12. **The book of Albrecht and others:** read chapters 3 to 6 and 9 before building, as you plan, and list what is left out. Until then no "canonical" on the page. COMA's and MADDPG's lemmas: statements only, named with their conditions. Tessera and others: abstract only, so one sentence, with "report".
13. **The released on-policy code** must be compared before the finals, as you plan, and the differences listed (clipping of values, normalising returns, batch over time). They change results more than the arms may.

### Overlap

Rows 1, 6, 9, 12, 13, 15, 16: links and one sentence each, right as planned. Row 20: none. GAN Fundamentals section 8 owns two gradient learners that circle; one drawing here is enough. Row 30 owns turns and search.

**Boundary with row 29 (self-play).**

| Row 28 owns | Row 29 owns |
|---|---|
| Stochastic game, best response, equilibrium, contest, value of a contest, mixed choice | Where the next opponent comes from |
| Minimax backup, once, by hand | Self-play as a training rule: against the present self, an older self, the average of the past |
| *Gap to the best answer* (exploitability): definition and the three ushers | The same gap measured over the course of training |
| Two learners circling: one drawing, no remedy | Why averaging helps, fictitious play and its conditions |
| *Own play* and *cross-play* for teams | Populations, PSRO, leagues, exploiters |
| "Name the opponent beside the score" | Ratings (Elo), their formula and their failure when strength goes in circles |
| nothing on tuning by populations | Population-based training of settings |

Row 29 may assume all of the left column and recalls it in at most one paragraph. It needs a world of its own in which strength goes in circles, because the side door has only two choices for each side. It must not reuse theatre, door or usher. AlphaZero is named there only as one user of self-play, with a link to row 30. Symbols kept free for row 29: `rating`, `step_elo` (not K, the number of actions), `n_pop`, `win(i, j)`.

### Order

Holds. A beginner reaches a first surprise in section 1 and the opening's answer in section 4. Sections 6 and 9 are the long ones; the marking as deeper is right.

### Optional

- Drop F6 or F8 first, as you say.
- In lab B, let epsilon reach 0.55, so that even the good pair falls.
- Practice 3's last table is also held neither way by the monotone mix, which chooses the same cell. A half sentence in the solution is worth it.
