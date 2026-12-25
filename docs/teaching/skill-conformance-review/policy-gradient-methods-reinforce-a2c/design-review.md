## Design review (24 December 2026)

**Verdict: APPROVED for building sections 1 to 8, 10 and 11 with changes 3 to 6. Section 9 follows the smaller CartPole plan in changes 1 and 2.**

Read: the whole design, the CartPole pilot code, Nota and Thomas version 3 (abstract page and the author's text copy). Recomputed with my own code and agreeing: J, both end points at gamma 0.9, the slope 1.2, all four spreads, the epsilon-greedy costs, and the entropy table within its noise. By hand: worlds B and C, the blind critic's 0.8, practices 1 to 3. Not rerun: the closed-square sums and CartPole.

### Required
1. **CartPole: a smaller plan is enough.** The claim "less noise" is carried by the exact table 3.7. CartPole must show that the programs learn with a network, and what each change does there. Keep the four arms. Fix the batch from the pilot and disclose it (8 episodes; A2C n = 5 with 8 environments). Tune the step size only: 3 values x 3 runs x 4 arms = 36 runs. Then 12 fresh runs per arm = 48. Extend the grid for all arms if one picks an edge. Total 84 runs of 60,000 steps, about 35 minutes of processor time at your pilot's pace, roughly 10 by the clock when four run at once. That is accepted above the 20-minute rule.
   Drop the Gaussian CartPole group. World C and the finite-difference test cover the Gaussian policy; show its A2C change as code.
2. **Say what each comparison can show.**
   - none against running average: the reward's zero point only;
   - running average against learned V: a state-dependent baseline, **and** a value added at the 500-step cut. Two changes; say so, and print the share of episodes that were cut;
   - REINFORCE minus V against A2C: whole packages (update frequency, batch, look-ahead and critic all differ). No sentence may give the n-step target as the cause.
3. **Practice 7, third claim, is section 3.7's result.** Replace the claim, not only its world. **Practice 5's repair is stated in 3.3** ("keep the log probability of the unclipped draw"). Change the fault, for example an action rescaled to the motor's range before its probability is computed.
4. **The blind critic: keep two sentences, the pair 0.8 against 2/3, and the link.** It is a different result from row 13's (where a climb settles, not how a gradient bends), but row 13 owns the subject. No table or drawing.
5. **Visits are written d_pi(s)**, with the policy as subscript, weighted by gamma^t and not normalised (see rl-terms.md, Round 5).
6. **One wording for the update without gamma^t**, now in rl-terms.md. Your reading of version 3 is right.

### Decisions
- c_ent, c_v, alpha_w, base(s), *score*, *reward to go*: approved.
- A piece that runs out: **ran out**. Plain words in all rows: *ended, cut, ran out*.
- Limit lab B's west share to 0.5 to 0.85, as you propose.
- Row 9 may use look-alike places only for memory and beliefs.
- Length: fine.
