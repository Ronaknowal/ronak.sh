# Where the numbers come from

**The world is made up**: four doors, past shares 4, 3, 2, 1 of 10, five breaks of 8 minutes, 2 minutes to any door and between doors, 1 minute to the wall map and 2 from there to a door. No real school was measured. Pay is the minutes left when the right door is found.

**Exact numbers** (sections 1 to 4 and 8, the drawings, labs 1 and 2) come from sums over all situations, not from runs: `plans.py`, `wrong_belief.py`, `target.py`. The labs do the same sums in the page. A drawn week in lab 1 uses its own small stream of random numbers.

**Runs**

| What | Runs | Seeds | Settings |
|---|---|---|---|
| Belief learned by foretelling, four ways (sections 5 and 6) | 20 each | 100 to 119 | 3,000 steps of 64 weeks, rate 0.05 falling to 0. Looked at before on seeds 0 to 2 with the same settings; no other settings were tried |
| Four learners, bonus 0.3 and 0.03 (section 7) | 20 each | one stream from seed 100 for each arm; all arms begin with the same numbers | rate 0.03, 100 steps of 64 weeks, memory of 24, bonus falling to 0 |
| Lab 3 | one run each | 100 | as above |

**The search for the learners' settings** (seeds 0 to 4, five runs each, all in `pilots.txt`): rate 0.003 (first version only), 0.01, 0.03, 0.1 and bonus 0.03, 0.1, 0.3, 1; not every pair. Rate 0.03 with bonus 0.3 was best or level for every learner and lies inside both lists. Bonus 0.03 was kept on purpose as the case of little pushing; no other rate was searched for it in the final version. That is why the lesson gives no order of the learners there.

**What was changed on the way**

1. First version of the learners: at the start of a break the network still saw its last walk and what came of it. The learner without memory got 16.90 on average (rate 0.03, bonus 0.3; two of five runs at 17.0, the best plan). The control had failed, so the world was changed: the network reads the last result at the bell, then every break begins with an empty view.
2. Second version: the foretelling learner was scored on all doors tried in the whole week. Which doors are tried late depends on what was found, so this teaches a wrong belief at the start (`target.py`: 0.278, 0.290, 0.268, 0.164). Now it is scored on what the next walk shows. The lesson tells this as the trap of section 5. The numbers of the wrong version are not used.
3. A fifth learner, trained by reward and by foretelling together, was in the search and was left out of the final runs. It did as well as the others at bonus 0.3.
4. While `foretell.py` was being written, a drawn moment after the find was at first moved back to the find. This also made the question depend on the answer (start 0.729 for door 1). Such moments are left out now.

**What was fixed before the final runs**: "learns the belief" means a largest error of at most 0.05 over the 15 records in 18 of 20 runs (it was 20 of 20); "too flat" means door 1 below 0.35 at the start in 18 of 20 (it was 17 of 20: line missed by one run, so the lesson prints the range, 0.30 to 0.36, and does not use the word); next door is right for the list, too: within 0.05 of 0.4 in 18 of 20 (20 of 20); whole week teaches a wrong start: below 0.35 in 18 of 20 (20 of 20); "finds the best plan" means 17.0 in 18 of 20 (19, 20 and 20 at bonus 0.3); the learner without memory never above 15 (kept).

**Processor time**: about 15.5 minutes in all, pilots and tests included.

**Intervals** for counts are Wilson intervals at 95%. Numbers from papers are cited in the lesson; none of those experiments was repeated.
