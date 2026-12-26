# Where the numbers come from

**The pianos are invented.** `rules.py` draws each drift map as a sum of three waves with random direction, speed, shift and height. Every reading has noise of size 0.1. No real piano was measured, nothing was downloaded.

**One training:** a network with 2 inputs, 16 tanh units and one output; 8 readings in each turn; 100 turns, unless the use says otherwise. Error: mean squared error on 96 noise-free points. Averages are taken over log10 of the error.

**Exact numbers.** Sections 4 and 5 use expected errors without sampling (`pins.py`); only the table of mirrored pairs is sampled, 20,000 pairs. In that table and in the lab the slope is taken in the logarithm of the step. The best sequence was found by an optimiser from three starts, with steps of at most 1.9; it is the best one found, not a proven one.

## What was tried for every arm

| Arm | Settings tried | Kept |
|---|---|---|
| Network rule, 137 numbers | outer step .03 and .01 in a pilot (seed 0); the same network without a clock, and with the scale only, in a pilot | outer step .03, clock, scale and push |
| 15 numbers | outer step .03 | the same |
| Learned schedule, 11 numbers | outer step .05 (200 rounds) and .03 (300 rounds) in a pilot; 900 rounds in the review | .03, 300 rounds |
| Plain Adam, 2 dials (step, first memory) | home 32 settings; 25 turns 40; 400 turns 40; 1,000 turns 48; other uses 32. Short list: 8 | the best on 30 tuning pianos |
| Plain Adam, 3 dials (plus ratio) | home 160; 25 turns 240; 400 turns 200; 1,000 turns 240; 48 units 192; two hidden layers 160; ReLU 224; louder 224. Short list: 24 | the best on the same 30 pianos |
| Plain Adam, 4 dials (plus second memory) | all settings above and new ones, together: home 341; 25 turns 394; 400 turns 380; 1,000 turns 422; 48 units 372; two hidden layers 304; ReLU 374; louder 374 | the best on the same 30 pianos |
| Second memory of the finished rules | network, 15 numbers, schedule: .7 .8 .9 .95 .99 .997, at home, one value for all five runs | .9, .8, .99 |
| Extra ratio on the finished network rule | 1, 1.5, 2, 3, 4, 6, 8, at home, one value for all five runs | 2 |
| Momentum with a learned schedule | a pilot only, behind Adam with a schedule | dropped |

First lists: steps .02 to 2.56 by doubling, memories .2 .5 .75 .9, ratios 1 2 4 8 16. A list was extended wherever its best value lay at the edge. Short list: steps .08 .16 .32 .64, memories .5 .75, ratios 1 4 16. All tuning scores are in `runs/tune_*.json`. In these lists the second memory is .99. `second_memory.py` then tried, around the best setting, all neighbours in step, first memory and ratio with second memories .7 .8 .9 .95 .99 .997, and went on until the best setting had scored neighbours on both sides in every dial. Its scores are in `runs/tune4_*.json`.

**The start of the learned rules.** In the pilots every learned rule began at Adam with step .02 and no schedule. A review found that a good start alone brings the learned schedule from .044 to .032. So in the final run all learned rules begin at the plain rule with two dials tuned at home (step .64, memory .5), and its 960 trainings are on their bill.

**How the third dial was found.** By reading the factors that the 15 numbers had learned in a pilot. It is not an independent discovery.

**Seeds, written down before the final run.** Learning 21 to 25, tuning pianos 701 to 708, first exam 601 to 608 (200 pianos at home, 100 elsewhere), speeds 709. Second exam 801 to 808 (300 at home, 200 elsewhere). Every run is reported; none was repeated or left out. Rules learned on 25 turns: seed 21 only, 1,200 rounds, so the count of turns is the same.

**Intervals** are 95% t intervals, once over pianos (after averaging the learning runs) and once over the five learning runs.

**Two exams.** The first exam held the second memory of plain Adam at .99, although the learned rules could change theirs. A reviewer showed that this mattered. We then tuned it for every job, wrote down all arms, and gave one second exam on new pianos. Every number of sections 6 to 8 comes from the second exam. The first one stays in `runs/exam_*.npz`, its errors in `results.json` under "first exam". What changed: with ReLU the network rule was ahead of the best plain Adam in the first exam (ratio 0.84) and is level with it now; at 400 and 1,000 turns it was not settled and plain Adam is ahead now. The order of the learned rules did not change.

**What was expected, and what came out.** Expected before the first exam and found in both: the network rule beats the learned schedule (both intervals), its first layer is faster in all five runs, rules learned on 25 turns are worse at 400, plain Adam tuned there wins with two hidden layers. Expected and *not* found: a lead over the schedule of 15% in *every* run (first exam: one had 11%; second exam: two had 11% and 13%); a draw between the network rule and the 15 numbers (the 15 numbers are better); the network's average speeds alone as good as the network (they are not). Not predicted: the network rule is ahead of all carried rules on three of seven other jobs. (At 400 turns the short-list dials from home, which the first exam did not carry along, come close.)

**Looked at afterwards:** the finished network rule with one thing changed (equal speeds, extra ratio, average speeds only, no push, one scale per block). Equal speeds and the extra ratio were a reviewer's idea and were first tried on other pianos. No rule was learned again.

**Processor time:** about 27 minutes for everything, pilots included. Times depend on the machine.

**Published numbers** were read in the papers on 24 to 26 December 2026. No published learned optimiser was run.
