## Design review (24 December 2026)

**Verdict: APPROVED for sections 1 to 6 and 8 with changes 1 and 2. Section 7's experiment and one comparison in section 9 must change first (3 and 4).**

Read: the whole design, the pilot code, the book's chapter list and Rainbow (page reader), the closedness section of Rowland and others 2019 (author's text copy). Recomputed with my own code and agreeing: the kiln's means, spreads and chances; all C51 fixed points and W_1 errors; the quantile means for 2 to 200 levels; the tail table; and the best of all 256 rules (plain after 0 or 1 crack, bold after). By hand: the projection, the near-tie, the rank-by-rank fixed point, practices 1, 2, 3 and 5. Not rerun: the matched table learners, the three-sale comparison, the network pilots.

### Required
1. **Symbols already fixed in rl-terms.md:** write \mathcal{B}^Z_pi and \mathcal{B}^Z_* for the distributional backup, not D_pi and D_*. \mathcal{D} is only a replay buffer, and d_pi is the state distribution. Z, m, x_i, p_i, tau, W_1, W_inf, Pi_C, Pi_Q and CVaR_c are approved.
2. **One name per object.** Use *atom* and *CDF*. Introduce each once with its picture ("drawn as a stick", "drawn as a staircase"), then use the usual name. Replace *post* by "fixed place" or "C51's fixed atoms". Three private words beside three standard ones make papers harder to read.
3. **Replace the network experiment by a smaller one on the kiln.** The point is that each head can learn a known law, and that each output shape and the Huber width leave a known error. It is not a comparison of algorithms, so it needs no tuning race and no courier grid. Plan:
   - logged moves from the kiln, one small body, four heads; all 10 seeds side by side; one fixed step size for all heads, named as untuned;
   - report W_1 at *raw* beside the exact limit of the same outline, the four means, and which glaze is chosen;
   - the Huber width as an **exact** table from `backup_and_project.py`, no network. On the kiln with 51 levels I find W_1 0.109 with no smoothing, 0.132 at width 0.05, 0.202 at 0.2 and 0.553 at 1 (sale law held exact; recompute with your own convention);
   - budget: 10 minutes for all heads together, timed on a slice first, through small.sh. If IQN alone is too slow, give it fewer samples and say so.
   - No sentence ranks the heads. Drop the 110-minute plan; a longer queue is not justified.
4. **The heavy-tail comparison needs another score.** A Student t with 2 degrees of freedom has infinite variance, so the root-mean-square error of the TD mean has no finite expected value and 200 runs cannot estimate it. Score all three sales by median absolute error, or use a tail with finite variance. Then see whether the conclusion stays.
5. **Practice 6 is answered in the body** (all three claims: sections 1, 9 and 8). Give new situations in which the reader must find the fault.

### Decisions
- Ten sections and three labs: keep. Your cut order is right.
- Rows 6 and 10 do not use the grid as a main result; with change 3 you do not need it either.
- Row 10 names C51's part of the ablation in one sentence and links here.
- The paper's slip on the two quantile weights: keep it in the record only, as planned.
