# Sampling, Aliasing and Quantization in Neural Recordings — programs

Everything here runs on one processor thread with Python 3.12, NumPy 2.4 and SciPy 1.16.
Nothing is downloaded. The simulated worlds are drawn from fixed seeds, so every run prints the same.

| file | what it is | which part of the page |
|---|---|---|
| `world.py` | the simulated electrode, the recording set-up (filter, rate, steps, span) and the detector | used by `spike_sampling.py` and `finals.py` |
| `fold.py`, `fold.stdout.txt`, `fold.json` | folding by arithmetic: the clock, tones, the filter's gain, the chip's span | sections 1, 3, 4 and 12 |
| `spike_sampling.py`, `spike_sampling.stdout.txt`, `spike_sampling.json` | one spike through the filter and the samples; interpolation; the width rule | section 5 and the spike lab |
| `quantize.py`, `quantize.stdout.txt`, `quantize.json` | rounding error and averaging below one step, as exact expectations | sections 7 and 8 and the step lab |
| `finals.py`, `finals.txt`, `results.json` | ten worlds (seeds 801 to 810) and the thirteen lines written down before the run | sections 4, 6, 8, 9 and 10 |
| `library_route.py`, `library_route.stdout.txt` | the same steps with ordinary SciPy calls | "Run it yourself" |
| `data-provenance.md` | where each number comes from | — |

Run, in this folder:

    python fold.py
    python spike_sampling.py
    python quantize.py
    python finals.py            (about a minute of processor time; rewrites results.json)
    python library_route.py

`world.py` copies the spike shape `template()` from the program of the lesson
"Neurons, Synapses & Neural Signaling" without change, and uses that lesson's detector:
the same band weight, a threshold of 6 times the median absolute deviation scaled to a
standard deviation (MAD / 0.6745), and 1 ms of dead time.

The three labs on the page run the same arithmetic in JavaScript; a check compares them with
`fold.json`, `spike_sampling.json` and `quantize.json`.
