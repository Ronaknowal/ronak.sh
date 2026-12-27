# Spike Trains, Local Field Potentials & Neural Population Activity — programs

Everything here runs on one processor thread with Python 3.12, NumPy 2.4 and SciPy 1.16.
Nothing is downloaded. Every simulated world is drawn from a fixed seed, so every run prints the same.

| file | what it is | which part of the page |
|---|---|---|
| `world.py` | trains of five kinds with a known rate; bar and kernel estimates; the Poisson-based and the cross-trial cost | used by the other programs |
| `finals.py`, `finals.txt`, `finals.json` | the experiment: settings worlds 1–2, final worlds 1801–1810, the seven lines on width choice, the check of the printed formulas and of bias, the lab's data sets | section 6, the lab "the same spikes" |
| `stats.py`, `stats.stdout.txt`, `stats.json` | CV, LV and the Fano factor of the five kinds, exact and simulated | sections 4 and 5, the lab "Is this train Poisson?" |
| `field.py`, `field.stdout.txt`, `field.json` | a model built to show what a field read-out adds up (line 8) | section 7, the field lab |
| `population.py`, `population.stdout.txt`, `population.json` | 40 cells as a cells-by-bins matrix; steps that average into a ramp | section 8 |
| `library_route.py`, `library_route.stdout.txt` | numpy.histogram and scipy.ndimage.gaussian_filter1d against our estimators | "Run it yourself" |
| `data-provenance.md` | where each number comes from | — |

Run, in this folder:

    python finals.py world 1          (and 2, 1801, ..., 1810: about a minute of processor time each;
                                       raw scores go to ./runs, or to the folder in RUNS_DIR)
    python finals.py aggregate        (writes finals.json and prints finals.txt)
    python stats.py
    python field.py
    python population.py              (python population.py 5 prints the population of practice 5)
    python library_route.py

The spike drawing on the page uses the spike shape of "Neurons, Synapses & Neural Signaling"
(template(), unchanged) and that lesson's detector threshold, 6 times the median absolute
deviation scaled to a standard deviation.
