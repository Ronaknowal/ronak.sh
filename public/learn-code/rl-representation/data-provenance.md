# Where the numbers come from

There is no real data in this lesson. The pond, its pictures, the cloud, the stream and the tasks of the practice are invented. The programs draw every picture and every episode.

**Exact numbers.** The value of every button follows from counting steps; `pond.py` checks it against the Bellman equation. The table of changes (`changes.py`) counts over all 600 pictures and all settings of a change. In a stream the values come from repeating the Bellman backup until nothing moves. The labs on the page use the same formulas in JavaScript; they were compared with the Python programs over all states.

**Drawn numbers.** The average over views (`views.py`) uses random errors, the least matching loss (`keeps.py`) is an average over the chance that two pictures share a property, and the table learner (`memory_table.py`) is the mean over 100 sets of stored steps.

**Training runs** (`runs/`). Seeds 0 to 3 chose the settings: the step size out of 0.001, 0.003 and 0.01 for every arm, and for the matching task also its weight out of 0.1, 0.3 and 1 (0.001 and 0.003 were added later, see below). Seeds 2000 to 2009 gave the results. A seed fixes the first weights, the stored steps and the draws, so two arms can be compared run by run. The settings for 500 and 3,000 steps are those chosen at 1,000. A step size below 0.001 was tried only later, and only for the two mirror arms, on the same seeds 0 to 3: mirror alone scores 0.238 at 0.001, 0.228 at 0.0003 and 0.165 at 0.0001; mirror and exchange 0.434, 0.384 and 0.265. The choice of 0.001 stands. These extra runs are not among the saved files.

**What was known before.** We changed the task three times after seeing results: colour instead of grey pictures, a smaller pond, and stored steps instead of play. In the earlier versions shifting did not help. The comparisons, the number of runs, the smallest difference that counts (0.05) and the wording for each outcome were fixed before the final runs.

**Looked at afterwards.** `loss_sizes.py` was written after the final runs. It repeats two tuning runs and prints the size of both losses. A check of the lesson then ran the weights 0.001, 0.003 and 0.01 on six other seeds: the two smallest did not hurt, 0.01 did. After that we tuned 0.001 and 0.003 on seeds 0 to 3 by the rule used before, and ran the best weight and the shift alone on ten fresh seeds, 4000 to 4009 (`runs/after-*.json`). The sentences for each outcome were fixed before these runs, but the hint was known. Three more comparisons in `report.py` were added after the results were seen: batch 64 against the true state, the shifted arm with and without a moved camera, and shift against plain with different numbers of steps.

**Unmet pictures.** For the two mirror arms a picture counts as unmet only if neither it nor its mirror image was stored. In their tuning files the old count, without the mirror image, still stands; nothing on the page uses it.

**Numbers from papers** on the page were read in the papers' own tables. They are not made again here.
