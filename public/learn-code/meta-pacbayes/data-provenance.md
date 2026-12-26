# Where the numbers come from

**The dogs are invented.** Rain has a strength from 1 to 6. A dog with limit t goes out if the rain is at most t; in 5 of 100 walks it does the opposite. The limits 1 to 6 have the shares .10, .25, .40, .15, .05 and .05. The lifts, kettles, couriers and reports of the practice are invented too.

**Exact numbers.** With eight walks there are only 75,582 different notebooks. The true error of each learner, its error on the noted walks and its price are sums over all of them (`dogs.py`), so no test sample adds noise. A simulation of 200,000 dogs agrees with them.

**The list of learners** has 174 entries. A first list in trial runs had 110; its best learner stood at the edge (sharpness 4, trust 8), so sharpness 8 and trust 16 were added before the final runs. Nothing else was changed after the trials.

**Final runs.** Seeds from 9000 up, written down before the runs: 2,000 kennels for 5 to 200 dogs, 1,000 kennels for 1,000 dogs, 10,000 more with 100 dogs, 40,000 kennels for the counting of votes, 40,000 dogs for each number of walks. For one dog alone the settings were chosen on seed 9400 and scored on seed 9401. "None broken in n" means a chance below 1 - .05^(1/n) with 95% confidence. Intervals of other shares are Wilson intervals.

**The labs** use the same formulas in JavaScript, compared with these programs. In the lab with the kennels, 400 kennels are drawn in your browser from a fixed seed.

**Published bounds** were read in the papers on 25 December 2026; nothing was rerun.
