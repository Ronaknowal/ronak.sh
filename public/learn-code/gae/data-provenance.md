# Where the numbers come from

There is no real data in this lesson. The rope trail is invented. An estimate can only be compared with the exact advantage in a world where everything is known.

**Exact numbers.** `baseline_table.py`, `lambda_error.py` and `normalise.py` list every possible walk or batch with its chance. Nothing is sampled. For the 20-day trail `lambda_error.py` uses a formula, which it first checks against the full list on the 3-day trail.

**Learning runs** (`train_trail.py`). The 20-day trail, 8 walks per update, 190 updates in all. Two critics and six values of lambda, and one group without a baseline. Every arm got the same number of walks and the same ten step sizes, from 0.0125 to 6.4, on practice runs 1000 to 1059. The step with the best interquartile mean was then used on 200 new runs, 2000 to 2199. The run number is the random seed, so all arms see the same random draws.

**What was changed along the way.** First trials with other seeds had no warm-up of the critic, and 4 walks per update. Their results were confusing, which led to the warm-up of 40 updates and to 8 walks. The step sizes first went from 0.05 to 3.2. Some arms chose the largest or the smallest, so both ends were extended for all arms before the 200 runs were made. No choice changed. The group without warm-up has its own step sizes.

**Score.** The exact expected number of points of the final policy, with its randomness. The interval is a bootstrap over runs with 10,000 resamples. For a difference, the same runs are drawn for both arms.

Python 3.12.8, NumPy 2.4.4, one processor thread.
