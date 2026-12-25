## Design review (24 December 2026)

**Verdict: changes REQUIRED (five). The proofs, order and scope are sound; point 1 needs a short new experiment. Show me only that result, not the whole design again.**

Recomputed with my own code and agreeing: the opening case (change 0.0199 at sweep 171, bounds 3.94 and 1.97, contract chosen from sweep 239, span bound 0.996 there), the staircase from -9.86 to 0.48, six changed arrows, 3 evaluations at gamma 0.9, 4 and 5 at gamma 1, start value 3.09, the smallest action gap 0.71, and the one-state picture (42 sweeps; 6.17, 8.96, 12.31). The improvement proof, contraction proof, both bounds and the gamma = 1 conditions were checked by reasoning and are correct as stated. Not rerun: the bounds on random worlds, the rounding loop.

### Required
1. **Section 8 changes two causes at once.** The design says policy iteration wins when the world forgets slowly AND a solve is cheap, but the three worlds never separate the two. I ran a quick control (one seed, one run, tol 0.01, span rule, gamma 0.999, your `solve`, one thread):

   | World | Value iteration | 20 evaluation sweeps in between | Exact policy iteration |
   |---|---|---|---|
   | tank (forgets slowly, solve cheap) | 0.68 s | 0.30 s | 0.017 s |
   | tank, each step 5% chance of a reset to one level (forgets fast, cheap) | 0.012 s | 0.005 s | 0.004 s |
   | two random blocks of 800 states, link 0.0005 (slow, dear) | 1.46 s | 0.38 s | 2.09 s |
   | same, link 0.3 (fast, dear) | 0.006 s | 0.004 s | 1.33 s |

   Here a cheap solve decides who wins, and slow forgetting decides by how much. Slow forgetting alone did not make exact policy iteration win. Your own table also shows it ahead on the tank at gamma 0.9. So the rule of choice as drafted is not supported. Run this two-by-two (your version of the worlds, seeds fixed first, at least 10 for the random blocks), and write the rule from it. My run counts as a pilot already seen: say so.
2. **Count the solve's work properly.** The table gives stored numbers of the factors. The main measure is multiply-adds, which is a sum over columns of (entries below the diagonal in L) x (entries to the right in U), not the number stored. Stored numbers alone make a dense solve look far too cheap.
3. **Say the tie rule for the traced losses.** I get 10.64, 11.66, 4.04, 5.61, 0 where the design has 10.64, 8.65, 3.94, 5.61, 0. The first sweeps from V = 0 have many ties, and the losses depend on how they are broken. State the rule beside the numbers and make program, page and lab C use the same one.
4. **Practice 4 is answered by section 7E**, which shows settled values, flipping arrows, the cause and the repair. Give another fault with another symptom (for example an end state that is backed up like any other, or a stop test on the last state only).
5. **Practice 8 is section 4 again.** Replace it with a proof that uses the same tools on a new claim. One that works: given policies pi_1 and pi_2, act in each state as the one with the larger value there; show the result is at least as good as both everywhere.

### Decisions on the open points
- **Symbol: yes, for the whole module**, always calligraphic with a subscript: \mathcal{B}_pi and \mathcal{B}_*. Return distributions use \mathcal{B}^Z_pi and \mathcal{B}^Z_* (row 11), entropy \mathcal{B}^{soft} (row 17). Not \mathcal{D}, which is the replay buffer or data set.
- **Is one built world enough?** No, not for a rule of choice; see point 1. Disclosure is right and stays.
- Uniqueness and contraction are yours; row 1 only cites. The h link, the one sentence on the linear program and the bound for any guess V all stay here.
- Write "policy" throughout; row 1 is asked to do the same.

### Optional
- Start section 2 with one line on why the system can be solved, linking row 1.
- Lab C and the text: "the bound still says 15.5 at sweep 5" is the span bound; the largest-change bound says 31. Name it.

## Section 8 result (24 December 2026)

**Verdict: result accepted, point 1 is closed. The rule of choice is approved with the changes below. No new runs.**

Read: section 14, the result, both programs. I ran `report_work.py` on the saved files; the work medians and the counts I compared agree with the table.

**Is solve cost the only difference between tank and random? No.** Rewards, the number of improvement rounds (1 to 22 against 4 to 6) and the number of sweeps differ too. The comparison of the two worlds alone would therefore not prove the cause. The saved counts do, without a new run: keep every world's own rounds and sweeps and exchange only the price of a solve (medians 0.0148 and 136.8 million).

| | with its own price | with the other world's price |
|---|---|---|
| both tank worlds, all four gammas | exact least work in 10 of 10 | 0 of 10 |
| both random worlds, all four gammas | 0 of 10 | 10 of 10, also against the better in-between |

### Required
1. **Put this exchange on the page**, one sentence and the small table, as arithmetic on counted work, not as a run. Name what else differs between the worlds. `report_work.py` prints it.
2. **"Forgetting and gamma never change the winner" is true only for these two extreme prices.** One solve costs about 1.2 sweeps in the tank and 10,700 in the random worlds. The price at which exact policy iteration and value iteration tie, from the saved counts (median, in sweeps per solve):

   | gamma | tank, slow | tank, fast | random, slow | random, fast |
   |---|---:|---:|---:|---:|
   | 0.9 | 64 | 14 | 11 | 2 |
   | 0.99 | 174 | 25 | 153 | 3 |
   | 0.999 | 603 | 32 | 1,079 | 5 |
   | 0.9999 | 1,068 | 38 | 2,376 | 6 |

   With a solve that costs 100 sweeps, forgetting and gamma **would** decide. So write: "the price of a solve and the number of sweeps saved per round decide together; here the prices were so far apart that they decided alone." This also replaces "the turning point is not located" by a turning point the reader can compute: exact wins on work when one solve costs less than (sweeps of value iteration - rounds) / solves.
3. **Rule 1, in that form.** Rules 2 to 5 may stay as they are, as its consequences.
4. **Seconds.** Draw work and seconds as two panels with the same rows, every seed a dot, and mark the rows where the two name different winners: fast tank (least work, not fastest) and slow random at 0.9999 (4.6 times the work of value iteration, yet faster in 10 of 10). Text: "Work is a count and repeats exactly. Seconds belong to this computer, this solver and that evening." No general claim from seconds. The reason stays "likely, not tested": besides ordering, a dense factorisation runs in fast compiled blocks, while each sweep pays Python and indexing costs.
5. **Disclosure is good, with two repairs.** (a) Section 14 says "Nothing else changed", while the result lists a second change (each solve counted with the clock stopped). Make them agree. (b) The page must say in one sentence that the tank was built so that policy iteration could win, after the first two worlds never let it, and that the picture was expected.

### Optional
- Say that "in between" takes the better of 5 and 20 for each seed, which favours it slightly.
