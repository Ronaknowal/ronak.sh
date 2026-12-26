# Where the numbers come from

## The world

Made up for this lesson; no real data. `meta_arch.py` draws everything from the world number. One world is 24 past and 20 new kinds of job. A kind of job has 10, 14, 20 or 30 jobs (or exactly 10 or 120 where a table says so) and an exam of 400 fresh jobs with noise-free hours.

- True rule: hours = a x (length joined with width) + b x (second term) + c + noise. Joined by "times" in three kinds of job of four, else "plus". The second term is the family's favourite with probability likeness, else any of the six real ones. a 0.12 to 0.30 (times) or 0.5 to 1.2 (plus); b 0 to 1.6, negative one time in five; c 0.5 to 2.5; noise 0.15 to 0.60 hours.
- Built in, and said on the page where it shows: "times" is the usual first term, so every record names it and its share of the variance is large; likeness is the chance of sharing the second term, so the old winner's level by likeness and the falling price of the second term read that dial back. No kind of job drifts, so the recency dial has no use except to shorten the check.

## Worlds

- Final results: worlds 3601 to 3620, run once, after the plan and its success lines were written down. Record sizes 1, 3, 6, 12 and the soft sheet with a learned start: worlds 3601 to 3610.
- Development: worlds 1 to 10. Used for the pilots and for the gate before the finals. Section 8 quotes them once, for what the first plan showed (`development-worlds/`).
- A separate program written from the description of the world, on worlds 9411 to 9440, was used to check the design; none of its numbers is printed.

## What each way of choosing is told, and what was tried for it

Nothing was tuned for any arm between pilot and final. Fixed beforehand: default dials (penalty 0.1, all jobs); the winner by mean rank over the past kinds of job, ties to the earlier setting; ten random orders for every search with a random order; the good quarter as the best quarter by mean rank; the soft sheet's penalty list 0.003 to 300; the margins ±0.02 (record's order "as good as" the whole search) and ±0.03 (soft sheet).

| Arm | Told | Settings tried for it |
| --- | --- | --- |
| winner unchanged | the record (check scores of 924 settings on the past kinds of job) | none |
| plain shape, default dials | nothing | none; the shape (times, no second term) was fixed before the first pilot |
| plain shape, 33 dial settings; winner's shape, 33 dial settings | nothing; the record | all 33 dial settings, best check score kept |
| even soft sheet, penalty 1 | nothing | none. On the development worlds a penalty of 0.3 was 0.008 better; 1 was kept as fixed |
| even soft sheet, penalty tuned | nothing | 11 penalties, best check score kept. It chose the smallest penalty in 91 of 400 cases at likeness 0.5; the exam curve rises towards that end, so the list was not made longer |
| all 28 shapes, default dials | nothing | along the penalty list the lost share at likeness 0.5 was 0.049 0.049 0.049 0.047 0.044 0.038 0.035 0.033 0.039 0.070 0.133 (0.0003 to 30): the default 0.1 lies in the flat part, 1 would have been 0.005 better |
| random search, all 924 / all-jobs settings | nothing | budgets 1 to the whole pool |
| shapes in random order / in the record's order | nothing / the record's 28 default-dial columns | budgets 1 to 28 |
| ranked order of the 924; good quarters; winner first, then random | the record | budgets 1 to the whole pool |
| soft sheet, learned start | the past kinds of job's own jobs | Adam, rate 0.2, 80 steps on the record, forward differences of 0.001; 0, 3, 10, 30 steps on the new kind of job. One setting, fixed in the pilot; not tuned |
| rule start | written by hand after the finals from the learned strengths | one rule, scored once |

No exam score is ever used to choose. The price of fixing an axis and "the best setting a search had tried" do use the exam; both are marked as measurements, not methods.

## Changes during design, in order

1. Pilots 1 to 6: the second term's weight was allowed down to 0 so that a plain sheet can win; the penalty list was widened twice at the small end; the record was changed from exam scores to check scores. No outputs of those pilots exist.
2. The first plan compared the old winner with random search over all 924 settings. On development worlds that search ended at 0.209 (16 trainings) and 0.218 (128), the winner at 0.133, and the plan concluded that copying beats searching. Section 8 of the lesson tells this.
3. A second look found the cause in the recency dial and added the arms that now carry the lesson: search over the all-jobs settings, all 28 shapes at default dials, shapes in the record's order, the even soft sheet, winner first then search. The narrowed searches of the first plan were removed.
4. Gate before the finals, on development worlds with this program: all-jobs search at 128 minus at 32: -0.019 [-0.030, -0.007]; all 28 shapes minus the winner: -0.086 [-0.123, -0.049]. Both passed.
5. Finals run once. After them: the rule start (`rule_start.py`), which the page marks as written afterwards.

## Processor time

22 minutes were allowed for design and lesson together. Counted: 6 assumed for pilots 1 to 6, 5.3 for the later pilots (pilot 6 run again, pilots 7 and 8), 0.7 for the gate, 3.1 for the finals and the rule start, under 0.1 for tests: about 15.2.

## Quoted papers

Tables were read from rendered page images of the arXiv releases (TransNAS-Bench-101 v1, Table 4; NAS-Bench-201 v2, Figure 4 A and C; Yang and others v3, Table 1). Figures given in the references as "running text" were read from the text only. The saved copies were fetched while the lesson was designed; the route is not recorded; all are open access on arXiv. MetaNAS: abstract only.
