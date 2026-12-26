# About the data of the implicit MAML lesson

The goats, their meadows and the boats of the practice are invented. The linear tasks are drawn by `linear_world.py` with seed 16.
The sine tasks follow Finn, Abbeel and Levine (2017) and come from `sine_tasks.py`. Only its list called "validation" was used, the
first 30 tasks (`creases.py`) or 25 tasks (`direction.py`) with 10 support and 10 query points. The list called "test" was not opened.
Scores on Omniglot and miniImageNet are quoted from the paper and were not measured here.

**Untrained starts:** seeds 200 to 204 of `init_params`. **Trained starts:** the five MAML starts that chose the settings in the MAML lesson
(seeds 100 to 104; one inner step of 0.01, outer step 0.003, 15,000 outer steps, 25 tasks each), stored with single precision. No start was trained
with the slopes of this lesson.

**Settings.** Pulls 1, 3, 10 and 30 (`direction.py`), 3 and 10 (`creases.py`). Steps of 0.004, or of 0.005 halved every 500 steps. They were
fixed after design trials with one start of each kind, which had shown the same picture. The ReLU file `creases-relu-untrained.json` was computed start by start;
the other two were computed as one stack to save time. The arithmetic is the same up to rounding. For the same reason the tanh control has two starts instead of five,
and the trained starts were not moved, so that the lesson gives no count of wrong formulas for them.

**Settings added after the first results.** The first runs had pulls 1, 3 and 10, walks of 20 steps and 5 and 10 rounds. Because 5 rounds pointed poorly
from untrained starts, 2 rounds, walks of 100 steps and the pull 30 were added, for the same starts and tasks, and one more line: 5 rounds in which a task
whose solve failed hands on its first-order slope ("guarded"). Nothing else was tried. The rows of the first runs came out unchanged.

**Time.** Processor time of one thread on a shared desktop computer; the clock of that system counts in steps of 16 milliseconds.
About 11 minutes for all runs of the lesson, and under 2 minutes for the added rows. Earlier design trials used about 50 minutes of a graphics card, mostly for a comparison of trained starts
that was stopped at a quarter of its length. It is not reported, and nothing in the lesson rests on it.
