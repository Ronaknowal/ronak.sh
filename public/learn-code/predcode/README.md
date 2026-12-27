# Programs of the lesson Predictive Coding & Free Energy Principle

Python 3 with NumPy (library_route.py also uses SciPy), one processor thread (set OMP_NUM_THREADS=1). Run each from this
folder with `python -B`. Every program prints its results and saves its numbers as `<program>.json` in the folder named
by the environment variable PREDCODE_OUT (default: this folder).

| program | what it does | output |
|---|---|---|
| pclib.py | the ferry world (loudness rule, plan, gusts), the exact answer on a grid, the predictive-coding settle | — |
| pc_by_hand.py | one crossing settled by a value node and two error nodes, step by step | pc_by_hand.stdout.txt |
| library_route.py | the same crossing with SciPy: the mode by minimisation, ln p(y) by integration | library_route.stdout.txt |
| residual.py | sending the residual through a voice pipe of few levels, against sending raw | residual.json |
| onecause.py | the settled estimate against the grid's mean and mode and three plain rivals, 20 seeds | onecause.json |
| chain.py | stacked linear levels against Gaussian conditioning; the free energy along the settle; one Kalman step | chain.json |
| freeenergy.py | the free energy of one crossing for several q, beside the surprise | freeenergy.json |
| learning.py | learning the plan's spread and the horn's weight with local rules, against the counted rule | learning.json |
| backprop_link.py | prediction errors in a small network against backprop; with the argument `check`, output variance 0.1 at a step of 0.005 (run after the final runs) | backprop_link.json, backprop_check.json |
| action.py | the helmsman: active inference against proportional control | action.json |
| sequences.py | adaptation, a frequency counter and a transition counter in three sequence designs | sequences.json |
| gather.py | puts every part's numbers into results.json and every printed line into runs.stdout.txt | results.json, runs.stdout.txt |

backprop_link.py was run with `python -B -W ignore`: its output-variance-0.1 runs overflow at the planned step, and NumPy's warnings would otherwise fill the printed output.

Settings, seeds and the sources of every number are in data-provenance.md.
