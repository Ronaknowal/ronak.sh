# Where the numbers come from

There is no real data in this lesson. The greenhouse, its four rooms, the visitors' answers, the road with a post, and the worlds of the practice tasks are invented. Every episode is drawn by the programs.

**Exact numbers.** In the greenhouse with one temperature, values, slopes and returns are formulas. `greenhouse.py` compares the theorem with finite differences.

**The visitors' curves** (`promise.stdout.txt`). 2,000 fresh sets of answers for each row. The labs on the page repeat the same calculation with 200 sets and other random numbers, so their means differ a little.

**Pendulum** is our own version (`pendulum.py`), written from the equations, limits and rewards that Gymnasium documents. It is a copy of the file of the lesson on environment contracts. The Gymnasium package was not run.

**How the four rooms came about.** We first looked for the actor's fault in Pendulum and did not find it, not even with noisy rewards. We then built the four rooms so that it can appear. At blur 2 it did, but learning rarely beat leaving the heating alone, so we added blur 1. No other blur was tried. The rooms show that the fault can happen. They are not a sample of real tasks.

**Trials.** Early versions of the programs were run 6 times for each arm at step size 0.001, to choose the length of a run and the measures. Those results are not on the page and not in `runs`.

**Practice runs** (`runs/tune-*` for blur 2, `runs/tune1-*` for blur 1). Step sizes 0.0003, 0.001 and 0.003 for DDPG and TD3, 6 runs each, seeds 100 to 105. TD3 at blur 1 was best at the edge, 0.003, so 0.01 was tried once. First choice: 0.001 everywhere, except 0.003 for TD3 at blur 1.

**A second look at blur 1.** After the results were known, a check found that TD3's practice results differ little between 0.0001 and 0.003. So 0.0001 and 0.00003 were added at blur 1 for both methods, with the same seeds and the same rule (highest mean of the middle half of the returns):

| Step size | DDPG | TD3 |
|---|---|---|
| 0.00003 | -5.77 | -19.40 |
| 0.0001 | -7.23 | **-3.69** |
| 0.0003 | -7.43 | -4.34 |
| 0.001 | **-3.93** | -4.02 |
| 0.003 | -4.21 | -3.89 |
| 0.01 | not run | -5.23 |

The rule now gives 0.0001 for TD3, narrowly, and still 0.001 for DDPG. The page shows TD3 at 0.0001 and at 0.003. The arms with one change were run at 0.001 only. At blur 2 the best value, 0.001, lay inside the list for both methods, but the two smaller values were not tried. At blur 1 the curve of TD3 has two good places, so a better value below the list is possible at blur 2 as well.

**New runs** (`runs/blur0-*`, `blur1-*`, `blur2-*`, `pendulum-*`). Seeds 1000 to 1009, 10 for each arm, all reported. Without blur the step size was not tuned. Pendulum uses 0.001 from the early trials. The six questions, the measures and the line for "beats doing nothing" were written down before these runs. TD3 at blur 1 with step size 0.0001 was run later, on the same seeds, when the other results were known; so were the comparisons of its level and added error with those of DDPG.
