## Design review (24 December 2026)

**Verdict: APPROVED once the five required points are resolved in research.md. No second design review needed.**

Read: the whole design, practice.py, and the mastering-rl.github.io MDP chapter as a second treatment (through a page reader). Recomputed with my own code, all agreeing: the battery table for 1 to 4 hours, 6.8 and 7.9 for the information cases, both beliefs, the discount values and the tie at 20/23, lab 1's cases at 0.4, 0.6 and 0.7, all nine grid values, the bottom route, random moves, the finite-horizon gaps, and the pay table at every row shown. Not rerun: the 262,144 solves, the linear program, the simulations.

### Required
1. **Practice 5 is half answered by section 9.** The task ends "say what changes if it can end"; section 9 and lab 4 are about exactly that. Drop that half, or replace it with something the page does not show (for example multiplying every reward by a positive number, with a proof). Keep the never-ending half off the page, including the misconception list.
2. **Lab 3's null statement is conditional.** "Changing the start moves only itself" holds under the best and bottom routes, where no other cell leads to the start. It is false from the lab's other opening, random moves. Compute the sentence from the current policy, or show it only where it holds.
3. **Lab 4 under ties.** Pit chance and mean steps depend on which tied arrow is followed. Fix one tie order, say that tied arrows are drawn but one is followed, and test every setting, including pays where moving for ever is best.
4. **Two ideas other lessons need from section 7.** (a) Name what is left when pi is fixed, a *Markov reward process*; row 3 is built on it. (b) After the gamma < 1 inverse, add one sentence: with gamma = 1 the system still has one solution when the policy ends every episode with probability 1. Rows 3 and 5 use gamma = 1. Conditions for optimal values at gamma = 1 stay with row 2.
5. **"Policy", not "rule", from section 2 on**, in the titles of sections 7 and 8, the text, labs and file names (`value_of_a_policy.py`, `best_policy.py`). "Rule" is fine in section 1, before the word is defined.

### Decisions on the open points
- Two worlds: yes. Announce the switch at section 6 as planned.
- Listing all policies and the linear program: yes. Row 2 opens from them.
- The improvement step belongs to row 2. Lab 3 stays without it.
- Prerequisite "Random Variables, Expectation & Covariance": yes. The lesson uses conditional expectation throughout and that lesson teaches it.
- h, v_h, q_h, pi_h, P_pi, r_pi: approved, now in rl-terms.md.
- This lesson owns `courier_grid.py`; the others test that their copy is equal.

### Optional
- "Each extra hour adds exactly 2 once h is at least 2": it already adds 2 from hour 1 to hour 2 (5 to 7, 0 to 2). The simpler sentence is true.
- Record in research.md the offer chances of practice 6 (0.5, 0.3, 0.2) and the transitions of practice 3. The stated answers depend on them, and the design does not give them.
- Section 8: one line saying that v_h at gamma 0.9 comes close to v_* is a good hook for row 2.
