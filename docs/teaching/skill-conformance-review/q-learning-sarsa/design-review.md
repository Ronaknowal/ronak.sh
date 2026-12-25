## Design review (24 December 2026)

**Verdict: APPROVED once the four required points are resolved in research.md. No second design review needed.**

Read the updated design (N(s), \mathcal{B}_eps). Recomputed with my own code and agreeing: -13 and -20.708 as best values, the road changes near 0.0076 and 0.157, -51.8 for a cart on the edge road with 0.1 exploration, the random floor -65,375, -113 for stepping off, practice 3 at 0.1 and 0.0078, the windy grid's -15 and -17.048, and the double-table errors -0.37, -0.23, -0.02 (400,000 draws). Checked by hand: the three targets, the 0.253 plateau, the one-state example, practice 4. Gymnasium's page (through a page reader) confirms the action order and that a fall does not end the episode. Not rerun: any learning run.

### Required
1. **The opening hides the failures.** "A scores -17" is true of 79 of 100 pilot runs; 15 never arrived. Say "in most runs", and give the rest in section 5 beside the answer. Write the opening only after the fresh runs.
2. **Practice 5, constant step:** section 7 says outright that it meets none of the conditions and moves in a band. Replace that claim with one the page does not judge (for example steps 1/k counted over all updates instead of per pair).
3. **Names of the two scores: training return and evaluation return**, matching *evaluation episode* in rl-terms.md. "Practice return" collides with the Practice section. Rename "practice score" and "final-policy return" too, in text, labs, figures and output. Mention "online return" once, as planned.
4. **Say what q_eps is best among:** policies that give every action at least chance epsilon / K in every state. "Any learner that explores" is too wide. Expected SARSA with fixed epsilon belongs in the same table row as SARSA with fixed epsilon.

### Decisions on the open points
- **q_eps, v_eps: approved. \mathcal{B}_eps: approved** as local to this lesson, with \mathcal{B}_0 = \mathcal{B}_*. Row 17 writes its soft values with the word soft.
- **Epsilon-greedy:** with chance epsilon draw from all K actions, the best one included, so a single best action has chance 1 - epsilon + epsilon / K. Ties among best actions are broken at random. Row 4 is held to this.
- **Section 10 stays**, marked deeper and short. Nobody else owns n-step or Monte Carlo control. Add one sentence that traces work for control too, with a link to row 3.
- The step from row 2 to the changed world at gamma = 1 is sound: with epsilon above 0 every policy there reaches the goal.
- The middle-road finding is correct and is the best thing in the design. Keep the careful wording about the book's figure.

### Optional
- The design gives -50.8 for the greedy policy of q_* and -51.8 for the edge road. My greedy policy also gives -51.8, so the difference is tie order off the road. State the tie order, or use one number.
