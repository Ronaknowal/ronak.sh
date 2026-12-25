## Design review (24 December 2026)

**Verdict: APPROVED for building after the five changes below. None needs a new design. Sections 1, 2, 4, 5, 6, 7, 9 and 11 can be built now.**

Read: the whole design, the pilot code, the deadly-triad paper's results (van Hasselt and others 2018, author's text copy) and Rainbow (page reader). Recomputed with my own code and agreeing: the two-weight table (all six copy periods), the one-weight numbers, all sixteen n-step fixed points on the courier grid and the policy loss 1.36. By hand: the boundary 0.392, the refit factor 1.377, the double-DQN bias, the dueling step 1.75 / 0.75, the priority fixed points, memory and clocks. Published: the Rainbow medians, 53 of 57, and the triad shares agree. Not rerun: cliffwalk, noisy layers, learning runs.

### Required
1. **Prioritised replay: the weight scaling changes the answer.** 5.8 divides the weights by the largest *in the batch*, but its fixed points hold only without that. Simulated on the same ten rewards, eta 0.6, zeta 1 (true mean 1):

   | Batch | divided by largest in the batch | divided by largest in the buffer |
   |---:|---:|---:|
   | 1 | 2.01 (no correction at all) | 1.00 |
   | 4 | 1.05 | 1.00 |
   | 32 | 1.00 | 1.00 |

   State which scaling each number uses, limit "only zeta = 1 removes the bias" accordingly, and let lab D use the buffer's largest weight. The batch-of-one case is a good short caution.
2. **The opening says the data "contain no noise".** The end of the episode is random. Say that the rewards are always 0 and that each update uses the exact average change.
3. **The target-network null case is a result for one copy period.** All pilots use C = 100, never tuned, while the step size is tuned per arm. Tune C too (25 and 100) for the arms with a target network, or limit every sentence to "at C = 100". Also record in E1 the largest |Q| of each run. In Catch no true value exceeds 1, so a larger value is a soft divergence by section 2's own definition. It costs nothing and joins sections 2, 4 and 5.
4. **Non-linear on-policy divergence: drop the clause** unless you read the 1997 paper itself. Keep: "here each removal is enough; this is not a promise for every network". Nothing later needs more.
5. **Practice 1, second part, is answered in 5.2** ("smaller alpha only delays it"). Replace it, for example: at equal shares, which ending chance makes the new pair settle?

### Decisions
- **Does the lesson still show honestly when a target network helps? Yes.** The two-weight pair is an exact case with a visible limit on both sides (C = 10 grows, 50 settles, 200 is slow). The one-weight pair shows when it cannot help. Nature's table and the triad paper (61% against 14%) show it at scale. Print Catch as a null case beside them, without a cause.
- **Catch is far enough from paddle ball.** Keep the word "bat".
- **Length: keep twelve sections and four labs.** Section 10 stays short and deeper. If you must cut, cut there.
- **Symbols:** eta, zeta, u_i, pri_i, C approved. Local d becomes **f** (share of updates at s1). Local c becomes `corr`. d_pi stays the state distribution.
- The courier grid in section 9 is fine. Row 11 no longer uses it.

### Optional
- Say in E3 that every arm keeps C fixed, so the arms compare parts at one copy period.

### Addition, same day: a check for required point 3
The author's pilot engine, Catch, step size 3e-3, 10 new seeds (400 to 409), 4,000 steps:

| Arm | Mean return over checks | Final return | Largest \|Q\| of each run, lowest to highest |
|---|---:|---:|---|
| replay + target, C = 100 | 0.84 | 1.00 | 1.42 to 1.85 |
| replay + target, C = 25 | 0.85 | 1.00 | 1.57 to 2.53 |
| replay only | 0.85 | 1.00 | 1.89 to 4.73 |

At C = 100 every run stays below every run without a target network, while the return is the same. So Catch is a null case for the *score*, not for the *values*. Report both in E1, on the final seeds. This is a pilot; do not print it as a result.
