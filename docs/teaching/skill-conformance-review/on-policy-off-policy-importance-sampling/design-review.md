## Design review (24 December 2026)

**Verdict: APPROVED once the three required points are resolved in research.md. No second design review needed.**

Read: the whole design, all pilot outputs, the importance-sampling example in the draft Sutton and Barto, and the recursion and theorem statement of Jiang and Li, which match. Recomputed with my own code and agreeing: 6.41, 3.875, mean ratio 1, spreads 13.56 and 8.28, share 0.259, largest ratio 7.68, and the weighted estimator at n = 5 and 20 by 200,000 repeats. Checked by hand: the second-moment series and its condition, practice 3 and practice 5. The rest was compared with the pilot output only. The more careful statement on convergence with infinite variance is right, and the draft's figure caption does say otherwise.

### Required
1. **Section 9 comes before Q-Learning & SARSA is read.** Build the one-step target in place from row 1's optimality equation for q_*, in two or three sentences: the equation, then one sampled next state instead of the average. Only then ask whether it needs a ratio. Add q_* (row 1) to the section's needs.
2. **Symbols.** W_i for the episode ratio everywhere, including the ESS formula and the running update; rho_{t:k} for products; plain w never for a ratio. In the running update, call the sum of ratios something other than C if the cost of row 31 could be meant, or define it on the spot.
3. **ESS needs its caveat where it is first used**, in section 5 and lab B, not only in the statements list: it does not look at the returns, and it reads 50 of 50 when the one action that matters never occurred. A reader on the first-pass route who sees only the formula will trust it.

### Decisions on the open points
- W_i and p_run: approved, in rl-terms.md.
- The reason one-step Q-learning needs no ratio is yours. Row 6 recalls it in a sentence and links.
- Row 3 introduces the n-step return: confirmed.
- Two worlds with one log (section 3) is the best picture in the design. Keep it in the main route.

### Optional
- Say once that the day number is part of the state, so row 1's "best act depends on the time left" is not contradicted by a policy that ignores the day.
- Practice 4's second target is expected SARSA. Do not name it; its solution may link Q-Learning & SARSA (planned).
