# About the data

There is no outside data. Every number of our own comes from small worlds with known rules.

- **The radio request hour** was made up for this lesson. Its ten notes were chosen so that the evening points to the worst style. The 20,000 evenings are random draws from the same station.
- **CartPole and Pendulum** are our own programs, written from the equations and constants in Gymnasium's documentation. Results from them are not CartPole-v1 or Pendulum-v1 results. On our Pendulum a policy that applies random torque scores about -1,240 and a simple hand rule about -150.

`runs/` holds one file per group of runs: the settings, the seeds and, for each update, the instruments and the test returns. `runs-summary.json` is made from them by `compare.py report` and feeds the drawings on the page.

## What was decided when

1. *Trials* on seeds 100 to 107 (not kept here) with longer runs led to the choice of network size, reward factor and arms. The ideas tested below came from these trials.
2. *Step sizes* were chosen on seeds 200 to 205, six runs for each step size (`runs/tune-*`). The grid was extended while its best value was an edge. For clipping with one pass, 0.02 and 0.05 were added as well, because its best step was narrow; that extra search favours it.
   For the arms without clipping no step size learned reliably in tuning, so their choice is mostly chance. With ten passes tuning picked 0.0003; the later 16 runs at 0.003 (seeds 3000 to 3015) did better, and 6 of them learned. The page gives both.
   It had been planned to write that no step size learned without clipping. The later runs contradicted that sentence, and it was replaced.
3. *The final runs* use fresh seeds: 1000 to 1015 for the comparison of brakes and passes, 2000 to 2015 for the changes of detail, 3000 to 3015 for the instruments, 4000 to 4009 for CartPole. Their number, their measures (after update 10 and at the end), the limits -300 and -700 and the wording for each outcome were written down before the first of them.
4. In five of the six tuning runs without clipping the critic already had an explained variance of at least 0.9 beside a score below -900. The final runs check that finding again on fresh seeds.

Scores are averages over 50 episodes from starting positions shared by all runs, with exploration off and the original rewards. Groups are summed up by the mean of their middle half; intervals are 95% bootstrap intervals over runs (10,000 resamples).
The clip width 0.2 and the target KL 0.01 come from the paper and were not tuned.
The runs with raw rewards use the step size that was tuned for scaled rewards.
