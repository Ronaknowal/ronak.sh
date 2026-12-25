# Design review: row 31, Safe RL & Constrained MDPs

## Design review (25 December 2026)

**Verdict: APPROVED with 14 required changes.** Every exact number I checked is right. The weak part is the final experiment: its main comparison has an answer that is fixed before the first run. A second changed world repairs that, at no extra time.

### What I recomputed with my own code
Scripts: `<scratchpad>/rlreview/r31.py`, `r31b.py` (own model of the crane, own planner, own program over visits, own limited step).

| Claim | Mine |
|---|---|
| One lift: 0.4 fast, 1.8 pallets, price 4 | same, by hand |
| 15 corners and all their turning prices; 63,508 pairs | same |
| 11.907 at price 2.222 with a coin (0.434) on the last lift; 11.694 at 0.454 without; 11.512 at 0.322 | same |
| Prices 5 at limit 0.25 and 1.373 at 1.0 | same |
| Table 3D, all four worlds | same |
| Table 3E, all six rows; first slow round after 14 and 54, share 0.400 | same |
| Bill: 5.60/(0.05 x 300) = 0.373, so 0.873; doubled pay 10.42 gives 1.195 | same as the logs |
| Table 3F: laws, worst tenth, best pallets for 0%, 1%, 5% | same |
| Endings 0.500 believed, 0.820 true, 10.7% jams; cut 0.33 against 0.89 | same |
| Shields: all eight cells, with 0.231 and 1.053 | same |
| CPO: 0.412 guessed, 0.564 true, ceiling 14.1; then 0.431; optimum 9.787 four steps later | same |
| Shifts 295, 1,179, 2,995; false passes 34%, 22%, 7.7%, 1.7% | same (the last four exact, by adding up the law) |
| Practice 1, 2, 3 and 6 | same |

Read, not rerun: the learning pilots (I compared the table with the logs: it agrees), the recovery start of CPO, KL limits 0.01 and 0.001.

### Could it come out differently?
| Test | Answer |
|---|---|
| Fixed charge, doubled pay, not retuned | **No.** Doubled pay halves the charge. Every charge in the grid, 1 to 4, then breaks the limit: exact knocks 0.731 at charge 4, 0.986 at 3, 1.450 at 2.5. Only a learner that fails to learn could pass |
| Multiplier, doubled pay | **Yes.** It must find a new price in 6,000 shifts, and may swing past the limit |
| Correct shield, 0 jams | **No.** A jam needs a fast lift while swinging, and that is barred |
| Shield missing 30%, "within" | **No.** Best policy 1.053 knocks |
| No limit, "within" | **No.** 3.137 knocks |
| Tuned charge against multiplier, pay as given | **Yes** |
| Proportional term | **Yes** |

### Decisions
1. **The nine questions.** (1) Both pay conditions side by side: yes. (2) Doubled pay as the only learned change: no, add the wilder load (change 2). (3) SciPy in `visits.py`: yes, that file only. (4) 0.55 stays; 11.0 becomes a share of the best (change 3); exact evaluation: yes, with a sentence that real tasks do not have it. (5) CPO as an exact step without a learning arm: yes. (6) gamma 1 for the crane, 0.9 in section 7: yes; give 0.9's own best (9.787 at 0.5) beside it, so nobody compares it with 11.907. (7) Symbols: below. (8) Safety Gym: change 12. (9) Length: ten sections stay.
2. **Known answers:** see the table. They may be shown as a check that the learner does what the exact plan says, never as a finding.
3. **Tuning.** 20 seeds and actor steps 0.1 to 3 are right. The three adjustable arms get 24 settings each on the same seeds, so charge and multiplier are treated alike; under a changed world both stay as tuned, which is also alike. What would be unfair is the pilot's table, where one row ran with another actor step: it does not go on the page.
4. **Budget: about 35 processor minutes accepted, 45 at most.** I count 1,680 tuning runs, not 1,500. Change 4 saves enough to pay for the third world.
5. **Symbols:** Round 22 of rl-terms.md. cost_{t+1}, J_cost, V_cost, A_cost, nu, alpha_nu, k_P, k_D: accepted. The limit is written **limit** in full, not lim, which reads as a mathematical limit. The running sum is `nu_sum`, not I. Expected visits are **d_h(s,a)**, not x_h(s,a): x(s,a) is row 26's, and d_pi is already the module's word for visits. Tail: `CVaR_c of the cost` = average of the highest share c. Say once: "Returns are bad when low, costs when high; in both lessons it is the bad end." Row 11's convention does not change.
6. **No method is sufficient:** the fixed sentence is good. Four more places need care, change 10.
7. **Sources:** changes 12 and 13. I did not try the refused host.

### Required changes
1. **Main comparison.** Drop "multiplier minus fixed charge, pay doubled" as the test. New first question, which can fail: *does the multiplier find the new price in 6,000 shifts, and with how much harm?* Success: at least 80 of 100 runs work, with the interval. Print the charge's failure from the exact table 3D as the reason, and its runs as a check.
2. **Add the wilder load as a third learned condition**, nothing retuned. Exact: charge 2.5 stays within the limit there (10.09 pallets, 0.390 knocks), the best is 10.334 at 0.5, a charge of 2 breaks it (0.875). So the charge may do as well as the multiplier or better. Write the sentences for both outcomes now.
3. **Success number per world.** 11.0 pallets cannot be reached in the wilder world. Use: exact cost at most 0.55 **and** at least 92% of that world's best under the limit (10.95 as given and doubled, 9.51 wilder). Say that 92% was set after the pilots. Print beside it that the correct shield's best, 11.06, passes only just, so its pass says little.
4. **Runs whose answer is known:** 20 seeds are enough for no limit and both shields. The actor step is divided by the pay, so doubled pay gives them identical runs: do not run them twice. Finals: 3 arms x 3 worlds x 100, plus 3 arms x 20 in the first and the wilder world.
5. **"Nothing retuned" is not quite true.** The learner divides its step by the pay, so it is told that pay doubled. Say so; it does so in every arm.
6. **Pay as given: add the sentence for "the charge did better".** In the pilot 9 of 10 against 7. The multiplier aims at 0.5 and scatters around it; the charge aims at 0.322 and has room. Say this beside the number.
7. **The limit is applied to the exploring policy, the evaluation to the one without exploration.** Print both costs. Otherwise the multiplier seems to stay below its limit by itself.
8. **"No charge finds it" needs its kind of charge.** It is true for a charge *per knock*. The published lesson on constrained optimisation teaches a penalty on the *excess* that becomes exact at a finite size, and here too: pallets minus 3 x max(average knocks - 0.5, 0) has its best at the coin's policy. But that needs the average over shifts; it cannot be paid out knock by knock as a reward. Two sentences and a link.
9. **Ceiling and small steps in 3G.** Say that 14.1 comes from the paper's formula with this step's largest average cost advantage, and that it presupposes the ordinary step, not recovery. Leave out the excesses at KL limits 0.01 and 0.001: the smaller limit has the *larger* excess, which confuses and is not explained.
10. **Words.** (a) Rename "a run works" to "a run kept this limit here". (b) Shield: "no jam in this simulated world, because the rule and the meter were right by construction" stands wherever the 0 stands, also in the figure. (c) Practice 4 must end with what the repaired shield still does not cover, practice 8 with who decides. (d) Summary and closing name the harm still allowed: half a knock per shift is the limit, not zero.
11. **"The price stays 2.222 under both load changes"** is a property of this crane. Say "here", or a reader will take it as a rule.
12. **Safety Gym paper.** Its results are left out. The name, the idea and the "cost rate" may be cited from its README, or as reported by Stooke and others. The sentence on OpenAI's starter code (value 0 or kept at a time-out) stays out unless the file itself is read.
13. **Read properly before use:** the finite-shift form of Altman's theorem. The author's bridge, lifts left as part of the state, is right, but his theorem is for discounted costs. With at most 6 lifts the program has 11 visit equations and one limit, so at most one state needs a coin: give this count as our own two-line argument and cite Altman for the general case. Also the CPO appendix, if anything beyond the two propositions is said, and the CVaR limits paper beyond its definitions. The safety layer's "no violations" only with "in evaluation episodes of four simulated tasks".
14. **Proportional term:** name its number now: excess harm in training first, spread of the final cost second. Two numbers, both printed whatever they show.

### Overlap
- *Rows 1, 2:* fine; one sentence that a limit ends "one fixed policy is best everywhere".
- *Row 7:* its cut rule applied to a second quantity. *Row 11:* tail and carried budget, link. *Row 14:* add the cost line to its picture, do not explain the ellipse again. *Row 15:* one sentence.
- *Row 18:* its potential terms leave the best policy alone; a charge is meant to change it. Right.
- *Row 32:* it has a design now. It owns limits, stopping distance and counting for first real trials, with "29 successes for at least 90%". Row 31 keeps zero accidents in n shifts and the margin. Each links to the other; neither repeats the table.
- *Constrained optimisation (published):* see change 8. *Planned safety lessons:* safety cases, residual risk and gaming belong there; one sentence and "(planned)".

### Order
Good. Move the two sentences on "no fixed multiplier gives the right policy even at the right price" from section 5 to the end of section 2, where the tie is shown; section 5 only recalls them.

### Optional
- Lab A: add charge 2.5 as a mark, since the final runs are likely to use a charge near it.
- Practice 6 pairs well with row 32's 29 successes; one link.
- Say how much harm the tuning itself cost, in knocks per arm; the design promises it, so give it a place in figure 12.
