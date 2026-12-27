# Where the numbers come from

**Simulated, with invented settings.** The knocks and the speller are models whose rules are printed in `world.py`.
All settings are chosen, none is measured:

| setting | value |
|---|---|
| signals | 8, equally likely |
| mean knocks heard in the window | informative world: 1 to 12, evenly spaced; null world: 6 for every signal |
| counts | Poisson; counts of 20 and above pooled (21 values), or of 7 and above (8 values) |
| tries per signal | 5, 10, 20, 40, 80, 160, 640; 50 repeats per run |
| relabellings | 20 per estimate (10 for words) |
| timing words | 8 bins, at most one spike counted per bin; totals 0.5 to 6 (rate and dead-time worlds), pairs with totals 0.8 to 5 ramping up and down (timing world, ramp 0.4 to 1.6 across the bins); 30 repeats per run |
| bin model smoothing | 0.5 added to spike and no-spike counts |
| speller | 28 keys in a 4 × 7 grid (27 letters and space, one backspace); the intended key gains 1.5 noise SDs per repetition; neighbour errors: keys in its row and column gain half as much and the intended key half as much again |
| time per selection | 2.0 s + 1.2 s per repetition; repetitions 1, 2, 3, 4, 5, 6, 8, 10, 15 |
| selections | 40,000 per setting for accuracy and confusion; copy-typing 8,000 letters where accuracy is above 0.55 |
| calibration blocks | 2,000 blocks of 30 selections at 4 and at 6 repetitions, per run |
| seeds | 2800 to 2809 for the final runs |

The gain of 1.5 was set on pilot seeds before any success line was written (at 0.9 accuracy stayed below 0.92
at 15 repetitions).

**Not simulated.** The sentences about the fly cell H1 and about reporting interfaces quote the documents named on
the page and use no number from these runs.
