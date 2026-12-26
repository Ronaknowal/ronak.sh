# Where the numbers come from

Everything is made up by `festival.py` and `shelf.py`; nothing was collected or downloaded. Runs of 26 December 2026, NumPy on one processor thread.

## Seeds

| Seeds | Used for |
|---|---|
| 201, 202, 203 | the 2,000 past festivals and the learners trained or fitted on them (reader, bells). Sums-only and eight-share pasts: 201 |
| 301 | test festivals: 200 per rule (one crew, two crews) and number of seen squares (7, 9, 12, 15); 150 per number for the rules with shares 0.5 and 1.5 |
| 302 | 300 festivals per rule with 12 seen squares, for the exception |
| 401 to 412 | the twelve shelf worlds |
| 1, 3, 5, 97, 98, 99; shelf 0 to 11 | earlier trials, used to fix settings. Never scored again for the page, except where the page says "earlier trial" |

## Every setting that was tried, per method

| Method | Tried, and on what | Kept |
|---|---|---|
| Reader | rates 0.01, 0.02, 0.04 at 3,000 steps (lists 97, 98): pooled misses within 0.03 minutes of each other in eight of ten cells, 0.07 apart in one (0.60, 0.53, 0.53) and 0.19 apart in another (0.53, 0.46, 0.34); no intervals were computed, so no difference between the rates is settled. Width 32 with 2 or 3 layers, rates 0.003 and 0.01, up to 6,000 steps, in an earlier network of the same kind: 3 layers better, longer still a little better. Decay not tried | rate 0.02, width 32, 3 layers, 3,000 steps, 64 grids a step. The 6,000-step run of the final reader was planned and then cut for computing time |
| First reader (plain network over 32 numbers) | 8,000 steps, rate 0.002, width 128 (list 99) | dropped: weaker (page, section 7) |
| Plain network per festival | decay 0, 0.003, 0.01, 0.03, 0.1 (first 80 festivals of list 98): flat from 0.003 to 0.03 | decay 0.01, width 64, 400 steps, rate 0.01. Final runs in single precision |
| Pooled plain network | decay 0.03 to 300 in nine values, width 64 and 88, with and without the past festivals in the pool (list 98, 1,000 festivals): best at 30 without the past | decay 30, width 88, 3,000 steps, rate 0.003, 64 festivals a step. Planned pool: all 1,600 test festivals. After that result was seen: one pool of 400 per number of seen squares, same settings. Pools of 20 and of 1: same settings, every festival in every step, not tuned |
| Told the sum | nothing: true spread of the part times (16/3) and timing error given | |
| Told both rules, the family, this rule | sampler with 70 sweeps (35 kept) on 73 grid points; an earlier sampler with 120 sweeps on 97 points gave similar numbers on list 99 | 70 sweeps |
| One bell | counted, no setting | |
| Bells | check on past seed 1, list 98: sizes 2, 3, 4, 6, 8, 12, 16, 24, 32 with 60 rounds and the better of two starts: held-back score still rising at 32. Finals: sizes 2, 16, 64 with 40 rounds and one start, chosen by the score on 400 held-back past festivals: 64 in all four pasts, still rising | 64 |
| Look-up | widths 0.3, 0.45, 0.6, 0.8, 1.1, 1.5 on 40 festivals of list 97 (both rules mixed) with past seed 1: 0.8 at 7 squares, 1.1 at 12 | those; run on past 201, two crews, 7 and 12 squares, first 100 festivals |
| Set aside | cut-off 4 spreads, tried on seed 3 only | 4 |
| Shelf | 20 and 40 plain starts, with and without a hot phase, 10 or 12 seen pairings (shelf seeds 0 to 11): unreliable with 10 pairings. Check on seeds 0 to 9: 40 plain starts missed the true past loss in 5 of 10 worlds, grouping first in 2 of 10, each where the other had not | 12 seen pairings; 40 plain starts; grouping (radius 2 minutes) with 300 starts; the search with the lower past loss |

## What was fixed beforehand, and what was not

The arms, lists, seeds and the sentences that the results would have to carry were written into the lesson's design record (under `docs/teaching/`, topic id `compositional-meta-learning`, parts S2.3 and S2.4) before any final seed was run. Two of those sentences failed and the page says so: the reader did not beat the bells or the look-up, and practice gave no gain outside the practised rules. Not fixed beforehand, and marked on the page: the pooled network per number of seen squares (added after the planned one was seen), and the remark about 15 seen squares.

## Published figures

Sections 4 and 10 quote Lake and Baroni (2018), Loula, Baroni and Lake (2018), Lake (2019) and Goodale and Mascarenhas (2026) from the arXiv copies named on the page. No figure is taken from Lake and Baroni (2023), which was not read, and none from the table of Alet, Lozano-Perez and Kaelbling (2018), which could not be compared with a page image.

## Computing

About 24 processor minutes in all, of which 14.5 were design trials before the plan was fixed.
