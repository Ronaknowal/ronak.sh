# Design review: row 27, Hierarchical RL (Options, Goal-Conditioned, HAM)

## Design review (25 December 2026)

**Verdict: APPROVED with 14 required changes.** World, exact numbers and order are sound. Two planned controls cannot answer their question: looking inside can never help a dog that also learns moves (provable), and "its own goal, five times" repeats an update that changes nothing the second time. Both have simple repairs.

### What I recomputed with my own code
Scripts: `<scratchpad>/rlreview/r27.py`, `r27b.py`, `r27c.py`, `r27d.py` (the last one imports the pilot's map and score).

| Claim | Mine |
|---|---|
| 124 cells; 19 and 15 steps; 248 inner-plan cells | same |
| Hand case -3.40255, 0.659745, 3.1949, against 5 | same |
| Planning table, all rows | same, counting sweeps until the values are final. The sweep that notices "nothing changed" is not counted: say so |
| 15 and 17 from row 3 column 5; 5 of 30 cells lose 2 | same |
| 19 with trees; interruption 21 to 19 | same, by adding the distances by hand |
| First arrival 1,075 / 2,518 and 895 / 43; corners 20,891 / 15,907; 56 of 123 cells | same |
| Cut at 300: 2,233 / 2,702 and 1,411 / 43 | same |
| 0.3972 and -12.06 | same |
| Plank p(1+m)/(1+mp): 0.667, 0.75, 0.8, 0.833, 0.9 | same. Own Q-learning, 40 runs: m = 4 gives 0.830 and 35 of 40 take the plank; m = 1 gives 0.670, none; random goals 0.492, none |
| Handler 0.317; practice 1.729 and 2.4, 5.05, 7 / 9 / 11, 0.429 and 0.556 | same |
| 3.7, moves/moves and gates/moves | own learner, 20 runs: trough 23,200 (3 unsolved) and 3,950 (0); gate 6,750 and 1,500. Same direction. Sizes depend on how ties are drawn |
| 3.8 at 20,000 steps, goals reached later | 0.32 |

Read, not rerun: "keep going", backward replay, "all 123 goals", 4 random cells, the option-critic table.

### Decisions
1. **g for a goal: accepted**, always after a semicolon, Q(s,a;g), or as "the goal g". Say once that it is not the slope g of other lessons. No slope is called g on this page. In rl-terms.md.
2. **Cut inside an option: the rule is right.** While o runs, Q(s,o) = E[R_1 + ... + gamma^k Q(S_k,o)], because only the cell and the running option matter. So the same option's value leaves the uncut answer unchanged; the best value does not. My check: an option that needs 10 steps to reach 0.2, with a free move worth 0.5 at each cell. Uncut 0.1197; cut after 3 steps, same option 0.1197, max 0.4287. A one-step option has always ended, so the rule becomes the max of rows 6 and 7. It is also less new than the design says: Sutton, Precup and Singh define the value of *arriving* in a cell with an option running, (1 - beta_o) Q(s,o) + beta_o max Q(s,.). Label: "The paper gives the value of arriving with an option still running. Using it where a walk is cut is our step." If the option ends on the very step of the cut, use max.
3. **Section 6: keep the centre, change the claim.** See changes 1 to 3. The control is one recorded stream of steps with three learners. 100 final runs are enough.
4. **Reaching the goal ends the walk: accepted**, with the conversion and its condition (the dog could stay at the goal at no cost).
5. **Backward replay:** two numbers that never appear apart, and a curve of the share solved over time. See change 5.
6. **Length: merge 10 and 11** into one deeper section, "When the whistles are learned too": first the dog changes under the handler, then the endings. That gives 11 sections. **Networks from papers only: accepted. Sampled option-critic: no.** Three more minutes could show shrinking but not its cause.
7. **Sources:** see changes 11 and 12.

### Required changes
1. **Looking inside adds nothing: this is a fact, not a finding.** Compare Q(s,o) with Q(s,a), a being the move o makes in s. Both are updated on exactly the same steps. The option's target, r + gamma[(1 - beta_o) Q(z,o) + beta_o max], is never above the move's target, r + gamma max. With equal starts and equal step sizes the option's value therefore never passes the move's, and the maximum never changes. It holds in random worlds too. My check: 200 random worlds, 1,500 steps each; the move tables with and without options were identical. On the same recorded steps in the fields, all 30 runs of each goal were solved at the same check. The pilot's 20,250 against 20,500 is only a different draw at ties. So **drop E3** and print the argument with its conditions: inner policies are certain, moves are learned too, same start, same step size. Say where looking inside does matter: against the *whole* update, for options never called, and when moves are not among the choices.
2. **E2 cannot test values as planned**, for the same reason: with looking inside its share is near 1 by construction. Use the *whole* update as the arm with option values.
3. **"The option values add nothing visible" is false for the whole update.** One stream of random choices among moves and gates, 30 runs, medians to solved: trough 7,150 for moves, 7,150 looking inside, 4,650 whole (whole sooner in 29 of 30); gate s 1,000, 1,000, 200 (30 of 30). The pilot agrees: 900 against 200. Centre of section 6: *"Most of the gain is in the steps. Looking inside adds nothing to it. The whole update adds one long jump, and replaying the walk backwards gives a similar jump without any option value."* Make this same-steps test a final experiment: 100 runs, 60,000 steps, median of the paired differences with a 95% interval. If a comparison has 0 inside: "no difference seen; the data allow anything from A to B steps", never "nothing".
4. **Print ratios as well as shares.** At gate s the steps keep 91% of the gain in steps, yet the whole update is still 4.5 times sooner. A share alone hides that.
5. **Backward replay.** Print always together: "solved sooner in the typical run (3,700), but 6 of 30 had no good path after 30,000 steps". Its fair partner is moves without replay (20,250, 5 unsolved): the unsolved runs are not new with replay. The 6,750 belongs to whistles. Draw the share solved over time for these arms. Run to 60,000 steps and print each unsolved run's path length, so that "too long" is shown. Name no cause.
6. **"Its own goal, five times" is an empty control.** With step size 1 and certain moves the second identical update changes nothing. Replace it with 4 extra rows drawn from *older* walks, each with its own goal. My 5 runs: 0.044 at 20,000 steps and 0.097 at 40,000, against 0.319 and 0.447 for later goals. The conclusion stays and now rests on a real control. Use it in E5 and in 3.9.
7. **The three optima mix two programs.** 15 and 17 belong to "leave each field by a gate"; 19 belongs to "call at the tree". Beside "overall >= hierarchical >= recursive" the table looks wrong, since 19 is worse than 17. Give the program in its own column, state the ordering for one program only, and say that 19 is the hierarchical optimum of a poorer program. State also that the trough's field needs no tree; with it the numbers differ.
8. **State the tie rule.** The pilot draws among *all* choices when all values are 0. My learner draws ties among moves only and gets 3,950 where the pilot has 6,650. Print the rule and use one rule in every arm.
9. **Ending chance at margin 0.** The page says it "can only rise or stay", and the pilot falls from 0.536 to 0.513. Put the reason beside the table (5% random choice of options), and say "3 starting tables", not runs. "Nothing pulls either way" stays marked as a reading.
10. **Relabelling rule: add its limits.** The formula holds for the plank because the walk ends after one step and "later" can only be the place reached. For longer walks the size differs; the reason is the same. Say also that the true values are 0.5 and 0.8145, and that 0.516 is what the misled dogs earn.
11. **Read before stage 2:** the interruption theorem with its conditions; the ending gradient and the margin in option-critic; HIRO's ablation and its candidates; the USHER statement used. Until then these are "reported by". "HER does not discuss luck" may only be "we found no discussion of it in the main text", after a search of the whole text. Dayan and Hinton: one clause through FeUdal Networks. Kaelbling and UVFA: names and years only if opened, else leave out.
12. **Recent work.** I made one search and opened one abstract. Read *Horizon Reduction Makes RL Scalable* (Park and others, 2025, arXiv 2506.04168): from fixed data, long horizons are reported as the main barrier to using more data, and shortening them helps. It gives a second possible benefit beside exploration, so 3.13 must not read as the last word. Its abstract does not mention hierarchy: read the method first. *Option-aware Temporally Abstracted Value* (2505.12737) is a second candidate; I saw only a search summary. One paragraph, dated.
13. **Opening and closing sentence.** "When its value can be reused" must agree with section 6. Suggested: *"a whistle helps when it takes the dog to places the task needs; it costs when it carries the dog past the place that matters, or only adds choices."* Reuse over many goals goes to the closing as untested here.
14. **E1 and E4.** Raise the limit to 60,000 steps: 5 of 30 pilot runs of the base arm are unsolved. Corners: print k of 100 with the limit, never "cannot". Whistle and move arms do not share steps, so their intervals are unpaired; only the same-steps test is paired.

### Overlap
Rows 2, 3, 4, 5, 6, 16, 18, 20, 22 and 26: the table is right, with three additions. Row 3: "an option's update is an n-step target" is true for the *whole* update only. Row 20: novelty and coming back to a place belong there; one link. Row 26: DAgger and relabelled *actions* belong there; HIRO's relabelled action gets one sentence that keeps them apart.

### Order
Good. Section 5 must end with change 1, since section 6 needs it. Section 4 may stay deeper: nothing later needs it. L4 belongs to 4, L2 to 3 with a second look in 6.

### Optional
- Section 9: show m = 3 (0.8, still right) beside m = 4 (0.833, wrong). The choice flips between them.
- L1: add "cut after j steps" as a control, showing same option against max.
- Keep epsilon 1.0 in the grid: with random steps it is nearly the same-steps test.
