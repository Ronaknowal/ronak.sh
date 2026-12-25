# Design review: row 24, IQL (Implicit Q-Learning)

## Design review (25 December 2026)

**Verdict: APPROVED with 14 required changes.** The worlds are small and fit the question, and every exact number I checked is right. The odds rule is true, and its one-state form is a known result with a source. The planned cause test cannot name the cause; a better one can, and I tried it.

### What I recomputed with my own code
Scripts: `<scratchpad>/rlreview/r24.py`, `r24b.py`, `r24c.py` (the last one uses the pilot's cart world and its notebooks, with my solver).

| Claim | Mine |
|---|---|
| Expectiles of 0, 1, 5; 33.5 with 50 | same |
| Press house: 0.818 and 4.5, and the table for six levels; switch at 9/16 | same |
| Luck: 0.50, 1.00 at 9/13, 2.50, 4.58; lucky mean 10%, 19%, 27%, 8.2%, 7.0%, 4.3%, 0.9%, 0.08% | same |
| Barrel: best values; ladder 0.110, 0.316, 0.535, 0.684, 0.783, 0.850, 0.899; V(0) = 0.994 at 0.9 | same |
| One lopsided fit goes to the fair from 0.7 up; claims 2.5 and 4.58 | same |
| Sharpness 0.18, 0.50, 0.97, 1.00; cap 98% against 10% | same |
| Practice 1, 2 and 5; 112 new lines, 0.41, 0.11 | same |
| Cut lines: 40 of 40 and 0 of 40 | same. Mean V(0) 2.06 and 1.03, exact 2.052 |
| Barrel, notebooks of 300 barrels | 100 own notebooks: IQL 0.999 at sharpness 1: 0.89; allowed actions 0.2: 0.99; any logged action 0.57 |

The false join follows by hand from the story. Read, not rerun: networks, CQL, best trips, the careful and random cart notebooks, published tables.

### Decisions
1. **The odds rule holds, and it has a source.**
   - *One state.* For tau_V >= 0.5, V is the maximum of the average Q over policies whose factors pi/beta have largest / smallest <= tau_V/(1 - tau_V). The proof is right. One line is missing: given such factors, take c = largest/tau_V; then all lie between (1 - tau_V)c and tau_V c. 200 linear programs with ties: largest gap 9e-16.
   - *Source.* It is the known dual form of an expectile: Bellini, Klar, Mueller, Rosazza Gianin, *Generalized quantiles as risk measures*, 2014. I read the statement in a later paper that quotes it, arXiv 1911.03245 (there with alpha <= 1/2 and the sign turned). The original could not be read here.
   - *Several steps and random outcomes: yes.* The limit applies in each state separately, so V solves the best-policy equation of a problem with these restricted choices. 12 random worlds with loops: gap 3e-12, and none of 36,000 random allowed policies was above V.
   - *Conditions to print:* tau_V >= 0.5; Q is the plain average over outcomes; exact fits; every state met is in the notebook; the world is the notebook's. An action with share 0 stays at 0, and every logged action keeps some share. Ties change nothing. Over seven steps the shifts multiply: the limit is per state, not per trip. Below 0.5 V is the *lowest* value under the turned limit.
   - *On the page:* core sentence yes, proof deeper. Label: "For one state this is a known property of expectiles (source). Applying it in every state of a notebook is our step; the proof is below." Not "our theorem".
2. **The gate that wins stays, and is said three times.** Opening: promise only that the question gets answered, no word of "better". Section 9: beside the figure. Closing: "Here a simple gate on the logged actions did as well or better. IQL shows how to learn without a list of allowed actions; whether that pays with amounts as actions we did not test." *Fairness:* the pilot is kind to every arm; the final plan tunes on other seeds and is fair once changes 4 and 5 are made.
3. **Cause test: not able as planned.** Replace it, see change 3.
4. **Names:** tau_V, c_adv ("sharpness"), u_i, u_max, *lean*, *joining*, *implied policy*, *odds rule*: accepted. The barrel's action is **store**, in the story, the lab and the code. *Keep* stays with row 4's factor and row 7's story.
5. **No test with amounts as actions: accepted**, with the sentences in change 8.
6. **Sail cart: keep, last in order.** First press house, barrel, networks. Then copy row 23's *final* files, rerun tuning and final runs, write that part. If row 23 is not final when the rest is ready, drop the part and the cause test; nothing else needs them. No pilot number of the cart goes on the page: the pilot world is an older version.
7. **Sources:** change 12.

### Required changes
1. **Odds rule:** source, missing line, conditions and label as in decision 1. Write "whose ratio is at most", not "differ by at most".
2. **The ladder below 0.5.** 0.110 and 0.316 lie where the odds rule turns round. Say so in one sentence, or draw the ladder with 0.5 marked as "the writers' own value".
3. **New cause test for the sail cart.** Four versions of each mixed notebook: as it is; the same counts but true averages for every logged pair; pairs with fewer than five tries removed; as many random lines removed. My run, 12 notebooks, sharpness 10, tau_V 0.5 / 0.9 / 0.999:

   | | 2,000 hours | 8,000 hours |
   |---|---|---|
   | as it is | 77.9 / 39.9 / 29.3 | 97.6 / 65.8 / 47.9 |
   | true averages | 100 / 100 / 100 | 100 / 100 / 100 |
   | rare pairs out | 95.1 / 94.3 / 95.3 | 98.7 / 76.8 / 80.0 |
   | random lines out | 76.9 / 39.1 / 25.3 | 97.2 / 66.6 / 50.7 |

   So the fall comes from chance in the logged averages, not from coverage and not from fewer lines. "Fewer than five tries" is only part of it at 8,000 hours, where the planned rule would have given an unclear answer. Allowed sentence if the final runs agree: "With the true averages the fall disappears. A strong lean and a high sharpness pick actions whose logged average is high by chance."
4. **Can IQL win at all?** At 300 barrels allowed actions already join in 40 of 40 (99 of 100 for me), so nothing can beat them by 10. Use 100, 200, 300 and 1,000 for the comparison (at 200 I get 0.93 against 0.83); 3,000 only shows that all agree. Say beside the figure which sizes are at the ceiling.
5. **Grids.** *Barrel:* sharpness 1 is the lowest value in IQL's grid and the winner. I tried below: 0.3 joins 0.33 and 0.1 joins 0.02 at 300 barrels, so 1 is a real peak; 0.9999 gives the same as 0.999. Add 0.3 so that the peak can be seen, or print this check. *Cart:* tau_V 0.5 *is* the one-step arm, so it may not stand under IQL's name. And the pilot's best IQL-type settings on 8,000 hours use sharpness 10, which the grid leaves out. Use tau_V 0.6, 0.9, 0.99 with sharpness 1 and 10, and the edge rule for every arm.
6. **3.7: "every step asks for more lean" holds for this notebook.** The numbers depend on the share of *store* (0.35). Say "here"; lab C shows the rest.
7. **The implied policy is not the policy sent out.** Section 4 says V "is the true value of a real policy": add at once that section 6 sends out another one.
8. **Amounts as actions.** Three sentences: the paper's tasks have amounts as actions, ours a short list; no result here supports or weakens its table; "needs no list of allowed actions" is a property of the method, not a gain we measured. In the outcome table replace "IQL's reason to exist is elsewhere" by the second and third sentence.
9. **Boundary with row 25.** Row 24 owns joining by value backups. Row 25 only shows that asking for a return does not join. The page names row 25 in one linked clause and makes no claim about its results. Row 26 now has a design: full cloning and compounding error are there.
10. **"More lean did not hurt" on the barrel** needs its limit beside it: at sharpness 1 to 30, with the most likely action sent out. "A low sharpness lets the logged share speak against lucky actions" is supported by the exact weights; as the cause of 0.93 against 0.65 it is a reading, unless the true-averages version is run there too (it costs seconds).
11. **"Joined" is all or nothing.** Give the mean exact value from month 0 beside it. A run that sells at once gets 1, a run that stores and then goes wrong gets less than the clone.
12. **Sources.** *One-step RL:* read the text itself before any number or "exception" is quoted; until then one sentence, "reported by". My reader could not open the file either (too large). *Released code:* a page reader gave me the same order and the same defaults (0.8 and 0.1) as the design; still open the file for the cap, the smaller of two and the time limit, or leave these out. *IQL's Table 1:* the text extract is visibly shifted, so totals only, or the rendered page. *Cal-QL and Xu and others:* only the parts read, with "reported by". *Bellini and others:* cite through 1911.03245 unless the original is opened.
13. **Fine-tuning.** The hand example (112 lines) shows one possible slowness. Keep the sentence that it does not explain the published results in the same paragraph, not in a note. CORL's table and IQL's own table may not be mixed in one figure.
14. **Practice 3 and 7 have no answers yet.** Fix the numbers now and check them by code. In 7 say which arms *can* be hurt: a method that never stores in month 3 cannot.

### Overlap
Rows 11, 13, 17, 23: one sentence and a link each is right. Row 11 needs its contrast (spread over *returns*, here over *actions*) in the body, not in a note. Row 23's words are used correctly.

### Order
Good: need, shape, two fits, meaning, luck, policy, dial. Move the false join out of section 1 to the end of section 3: the reader first needs one correct join. The closing sentence of the opening ("only if juice is juice") prepares it.

### Optional
- Lab C: draw 0.5 as a line, so that "one step of improvement" is visible on the dial.
- Networks: 20 notebooks are enough for "the two losses find the table's answer here".
- Show V(0) of 0.99 (2.05) beside the best 2.288: even a strong lean stays below.
