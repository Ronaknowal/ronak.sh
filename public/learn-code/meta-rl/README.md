# Meta-Reinforcement Learning: programs

You need Python 3.10 or later with NumPy. Everything runs on one thread of a processor and needs less than 400 MB of memory. Put all files in one folder and run them there.

| File | What it does | Time |
|---|---|---|
| `one_step.py` | One policy-gradient step at the jetty after three first mornings (section 4) | a second |
| `plans.py` | Exact plans for one to eight mornings, the list after each try, three tries drawn at once, the plans of the reed bed | seconds |
| `birds.py` | The climb with the birds in view (section 4) | seconds (slope check) |
| `jetty.py` | Only the choice at the jetty, one to three free mornings, exact (deeper part of section 5) | seconds (slope check) |
| `reeds.py` | Two bays and a reed bed, exact (section 5) | seconds (slope check) |
| `reed_run.py` | Trains the four arms of the reed bed with their best settings, 1,000 and 3,000 steps, and the arm with credit at the rate of the first search | half a minute |
| `reeds_second.py` | The second reed bed, a world that was dropped: fish bite on every other morning | ten seconds |
| `lake.py` | The whole lake step by step, and the long stay (sections 5 to 7) | seconds (slope check) |
| `every_morning.py` | A step after every morning (section 6) | a minute |
| `run.py` | All searches and final runs: `python run.py reeds`, `tune-reeds-wider`, `tune-reeds-lower`, `reeds-wider`, `birds`, `birds-wider`, `jetty`, `jetty-wider`, `tune-lake 0`, `tune-lake 1`, `tune-lake-wider 0`, `tune-lake-wider 1`, `tune-rivals`, `tune-rivals-wider`, then `lake`, `lake-longer`, `long`, `long-more`. Each writes a file `runs-....json` | 17 minutes in all |
| `make_results.py` | Collects the runs in `results.json` and prints the tables | seconds |
| `common.py` | Softmax, Adam, slope check, intervals | (imported) |
| `test_all.py` | Fifteen checks | ten seconds |

The files ending in `.stdout.txt` hold what the programs printed. The files `runs-*.json` hold every run and every search; `pilots.txt` holds what the pilot programs printed before the final plan was written. `results.json` keeps the digits of the runs files; numbers are rounded once, where they are printed.

In the programs, `credit` is the second part of the slope, through the tries; `la` is the logarithm of the step size, `b` the base; `sent` means that the first morning is always spent at the reeds or on the hill. An arm called `mix` makes one first choice in ten evenly; `even` makes all of them evenly; `plain` is the plain start.
