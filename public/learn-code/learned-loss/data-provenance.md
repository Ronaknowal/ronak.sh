# Where the numbers come from

All commuters are invented by `commuters.py`; no real trips were used. No outside data, no weights. NumPy, one processor thread, 25 and 26 December 2026.

## The world

Usual time: bell curve, 30 minutes, spread 5. Spread from day to day: 1, 1.5, 2, 3 or 4 minutes, equally often. Chance of a hold-up: 0, 10, 20 or 40% of the days, equally often. Length of a hold-up: exponential, mean 8 minutes. A late minute costs 3, an early one 1. The cost of an advice is the exact expected cost over all later trips.

## Lists of commuters

Trial work used past sets 1 to 5, 700 to 705 and exam 950. Final runs: past sets 201 to 208 (300 commuters) and 201 to 216 (30), seeds 201 and up. Exam lists and new commuters: 301 (5 trips) 3,000; 302 (20 trips) 1,000; 303 (100 trips) 600; 304 to 306 (changed worlds) 1,500 each; 307 (rain model) 2,000; 308 (penalties) 4,000. No setting was chosen with an exam list.

## What every row was given

| Row | Told | Found by |
|---|---|---|
| squared error; judged score | the average trip, exactly (31.4 minutes) | 144 tries of one strength |
| forms with 2 to 4 dials | the same | three searches of 144 tries, the best past score kept |
| free loss, 14 numbers | the same; starts from the tuned squared error + extra (144 tries) | 250 updates with slopes through 60 training steps |
| counted belief | that days are bell-shaped and hold-ups exponential, and the lists of possible spreads and chances | counting all past trips together |
| 75% point of one's own trips | nothing | – |
| best possible | the true distribution of commuters | calculated |

So the forms got more tries than the free loss, but no slopes. Each past commuter has 25 trips: five train, the later 20 judge. The exact average trip was given to every loss alike; 300 commuters with 25 trips would know it to about a third of a minute, 30 commuters only to about one minute. The sentence (extra, two caps) was written down **after** free losses had been seen in trial work. All forms were then fixed before the final runs.

## A repeated step

In the first staircase, the richer setting with caps came out exactly like the one without them in 4 of 8 sets. The search for dials had got stuck. A form that contains another one can not have a worse best score on the past commuters, so the fault could be seen without the exam. "Stuck" was then defined in writing: the kept setting is more than .003 above the lowest past-commuter score that the search with three starts finds. The repair was the same for every form with more than one dial: three searches in place of one. All sets were run again, also those without the fault. With 300 past commuters the sentence was stuck in 1 of 8 sets, with 30 in 7 of 16. Means before and after, 5 trips:

| | 300 past | 30 past |
|---|---|---|
| extra, two caps | 6.198 → 6.196 | 6.276 → 6.293 |
| rounded corner | 6.263 → 6.267 | 6.344 → 6.363 |

With few past commuters, a better fit to them was a little worse on the exam. In the staircase, the caps now earn .118 in place of .051. The first results are in `runs/first/`; there the scores of single commuters are kept for 300 past commuters only.

## Limits

- Practice tasks 6 and 7 were cut from 5 past sets to 3 (201 to 203) to save time. What the page says about them holds for these three.
- Penalties with 300 past commuters: 2 sets only, and not in the table of the page.
- Intervals (95%, t) are over past sets, on one common exam list.
- The formula search was handed minimum and maximum as parts.
- The free loss's pull falls in places, so more than one place of rest is possible. Its walk came to rest in the runs shown.
- For 20 and 100 trips the pull to the average is multiplied by 5 / trips in every row. Nothing is learned again.

## Expected before the runs, and found

As expected: the free loss beats squared error, the judged score and the extra; the sentence is level with 300 past commuters and better with 30; the rounded corner closes a part of the gap; the belief is best; the judged score overtakes at 100 trips; distance is the largest stair in both orders in all 8 sets; formulas found an extra and a cap in 7 of 8 searches. **Not as expected:** with 12 trips from each past commuter, learned penalties did not beat counting from all together.

Everything together, trials included, took about 23.5 processor minutes.
