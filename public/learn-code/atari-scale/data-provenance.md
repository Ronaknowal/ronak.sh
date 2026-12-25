# Where the numbers come from

- `scores.csv`: average human, random, Agent57 and MuZero scores of 57 Atari games, copied as facts on 24 December 2026 from the per-game table in appendix H.4 of Badia and others (2020), *Agent57: Outperforming the Atari Human Benchmark*, arXiv 2003.13350v1. `scores.py` recomputes four figures per program that the paper prints in its Table 1 and stops if they differ.
- `runs.json`: every training run of `archive_q.py` and `two_networks.py` that the page shows, made for this lesson on 24 and 25 December 2026. Step sizes were chosen on other seeds. Its part `archive_second` holds the 40 fresh seeds that an independent reviewer had chosen, run again with the same program.
- Everything else is computed by the programs from settings written in them. The priorities in `ladder.py`, the pay in `window_bandit.py` and the building in `nights.py` are made up.
