# Spectral and Time-Frequency Analysis of Neural Signals — programs

Everything here runs on one processor thread with Python 3.12, NumPy 2.4 and SciPy 1.16.
Nothing is downloaded and no recording is used: every signal is simulated from a fixed seed,
so every run prints the same.

| file | what it is | which part of the page |
|---|---|---|
| `world.py` | densities (periodogram, Welch, multitaper, smoothed), Morlet power, and the simulated worlds of every experiment | used by all programs |
| `spikeshape.py` | the spike shape of *Neurons, Synapses & Neural Signaling*, copied without change; `world.test_copy()` checks it | section 9 |
| `estimators.py` | E1: one record, many estimators, against the exact density (seeds 2611–2615) | sections 4 and 5, lab B |
| `bursts.py` | E2: bursts, the Gaussian rhythm and the steady rhythm; reference sessions (seeds 901–905), finals (2601–2608) | section 7 |
| `aperiodic.py` | E3: a changed background read as a changed rhythm (seeds 2616–2620) | section 8 |
| `extras.py` | E4 coherence and E6 a filter that makes a rhythm (seed 2609), E5 spikes in the field band (2621–2625), E7 many pixels (2609) | sections 9, 10 and the Deeper part |
| `judge.py`, `finals.txt`, `results.json` | reads the saved runs, judges every line written down before the finals, writes all printed numbers | every table |
| `library_route.py`, `library_route.stdout.txt` | the same steps with ordinary SciPy calls, checked against the scratch functions | "Run it yourself" |
| `data-provenance.md` | where each number comes from | — |

Run, in this folder (each call writes one file in `runs/`; `judge.py` reads them all):

    python bursts.py reference 901        (and 902 to 905)
    python bursts.py finals 2601 1        (2602 2, 2603 4, 2604 8, 2605 16, 2606 32)
    python bursts.py controls 2607
    python bursts.py surrogates 2608
    python estimators.py 2611             (and 2612 to 2615)
    python aperiodic.py 2616              (and 2617 to 2620)
    python extras.py coherence 2609
    python extras.py filtered 2609
    python extras.py spikes 2621          (and 2622 to 2625)
    python extras.py pixels 2609
    python judge.py
    python library_route.py

The whole set took 590 processor seconds, about ten minutes. The per-run files are merged into
`results.json` by `judge.py`; `runs/` itself is not kept on the site.

The labs on the page run the same arithmetic in JavaScript: lab C uses the readings of
`world.readings` on the exact density, lab B shows estimates saved by `estimators.py`, and labs A
and D draw fresh simulated data with a fixed seed.
