## Design review (24 December 2026)

**Verdict: APPROVED for building, with five changes. The final CartPole plan is sound after changes 1 and 2.**

Read: the whole design and, through a page reader, the TRPO paper (theorem 1, the average limit, the unnormalised visits and the absence of a guarantee for the practical method all agree with you). Recomputed with my own code and agreeing: the world, table 3.1, the gap and all four bounds in 3.5, C = 1,121, the first guaranteed move and the 242 updates, F and g, both two-weight steps, and the step from 0.47 that passes both tests and loses. By hand: the derivation in 3.4, practices 2 and 3. Not rerun: the budget table in 3.6, the tables of predicted KL, CartPole.

### Required
1. **CartPole is row 7's file.** It exists: `public/learn-code/rl-contracts/cartpole.py`. Ship a copy with a test that compares it, instead of writing `cartpole_env.py`. A vector form is a wrapper tested against it.
2. **"How wide is the range that works" needs both ends.** Define "works" as a number beforehand. If an arm still works at the edge of its grid, extend that side until it fails, or write "at least a factor of ...". Report as in rl-terms.md, Round 3: interquartile mean, interval of the difference, every run, failed runs. Replace "identical rollouts" by "the same rollout settings"; the data differ after the first update.
3. **Symbols:** write d_pi(s) in general, d_old and d_new for the two policies. The penalty constant becomes `c_pen`; C is row 10's copy period.
4. **"No way back" in section 1** is the lock-in that row 12 explains (the slope carries the chance itself). Recall it in one sentence with a link. Keep your number and the new point: the next data come from the damaged policy.
5. **Run through small.sh,** split by seed, not heavy.sh: one thread, small memory. 13 to 20 minutes of processor time is within the budget.

### Decisions
- **The evidence is enough.** The lesson's claims rest on exact cases. CartPole answers one modest question, and the page says that a well-chosen plain step does as well. Ten seeds per setting, then 20 fresh seeds for one comparison, is a fair plan. The one-seed pilot stays off the page.
- **All four prerequisites: yes.**
- delta_KL and `max_kl`, c_damp, `shrink`, TV(s), Abar: approved. Row 15 uses delta_KL too.
- If row 15 compares TRPO with PPO, it ships a tested copy of your `trpo.py`.
