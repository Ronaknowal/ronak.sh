# Where the numbers come from

**Simulated, with invented settings.** The lantern, the meters and the noise are a model whose rules
are printed in `world.py`. All settings are chosen, none is measured:

| setting | value |
|---|---|
| rate of meter i | R0 + Rmax · exp(ν (cos(ξ − ξ_i) − 1)) clicks per second |
| baseline R0 | 2 clicks per second |
| peak Rmax | 40 clicks per second (unequal peaks: 40 × lognormal, SD of the log 0.5, mean 1) |
| tuning concentration ν | 1 unless a run varies it (0.5 to 64) |
| window | 0.25 s unless a run varies it (0.05 s) |
| facing directions | evenly spaced, or at even quantiles of a density 1 + u·cos(facing) with u = 0.4 or 0.8 |
| mist | gain G with log G normal, SD 0.3, mean of G equal to 1 |
| sway | a turn of the lantern's direction for every meter, normal with SD 3° |
| counts | Poisson given the rate times the window |
| trials | 20,000 test trials per cell and seed; 2,000 past trials (also 200) for the fitted line |
| seeds | 1900 to 1909 for the final runs |

The fitted line chooses its ridge strength from 0.001 to 100,000,000 (a factor of ten apart) on a
quarter of its past trials. The list was widened from 0.001–10,000 after a run on a development seed
picked its top end; `judge.py` prints where the final picks fell.

**Not simulated.** The sentences about real cells on the page (motor cortex in monkeys, visual
cortex in mice) quote the papers named in the page's references and use no number from these runs.
