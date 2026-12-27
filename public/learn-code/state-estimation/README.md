# State Estimation and System Identification for Neural Dynamics

Programs for the lesson. **Everything here is a simulation or arithmetic; no recording is used.**
NumPy and SciPy, one thread (`OMP_NUM_THREADS=1`). No filtering library is used or needed.

    python test_lds.py       # checks of lds.py (about half a minute); test_lds.stdout.txt is its print
    python worked.py         # the page's worked arithmetic (instant); worked.stdout.txt, worked.json
    python finals.py A 2301  # one world of one experiment; parts A, Ashort, A12, B, C, D, E, F
    python finals.py merge   # collects the runs into finals.json
    python lab_data.py       # one neuron's estimates at every lag, and the surprise trace (seconds)
    python make_results.py   # summaries and the judgement of every line fixed before the runs

| file | what it holds |
|---|---|
| `lds.py` | the linear-Gaussian state-space model: simulate, Kalman filter (and its plain form as a check), RTS smoother, fixed lag, EM, the two-step fit, and versions for many equal-length trials with shared parameters; an optional additive input |
| `test_lds.py` | twenty checks of `lds.py` |
| `worked.py` | one reading and one prediction; the local-level model and its exponential smoother; the punchbag traced over four ticks; the observability rank; how many numbers the model and a window regression carry |
| `finals.py` | the simulated worlds (seeds 2301 to 2308), the rivals and experiments A to F |
| `finals.json` | every final run, with the processor seconds each took |
| `lab_data.py`, `lab_data.json` | the data of the lag lab and of the surprise drawing (world 2301) |
| `make_results.py` | turns the runs into the page's results module and judges the lines |

What was run, per experiment (worlds are seeds 2301 to 2308):

- A, the main comparison: every world at 300 and 1,000 training bins, worlds 2301 to 2304 also at 3,000;
  the two settings of A1 and A2 with every count chosen (part A12) on all eight worlds.
- B, filter, lag and smoother: worlds 2301 to 2304.
- C, random starts of EM: world 2301 with 10 starts, world 2302 with 6.
- D, choosing the number of hidden components: the third component at full strength, all eight worlds;
  the test at a tenth of the strength was not run.
- E, observability, and F, surprise checks: all eight worlds.
- Part P of `finals.py` (Poisson counts through the Gaussian filter) is written but was not run.

Markers on the page: `[source]` read in a text, with its conditions; `[choice]` a number the lesson picks;
`[ours]` arithmetic or simulation of ours. See `data-provenance.md`.
