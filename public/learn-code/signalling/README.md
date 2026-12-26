# Neurons, Synapses & Neural Signaling

Programs for the lesson. **Everything here is a simulation; no recording is used.**
NumPy only, one thread.

    OMP_NUM_THREADS=1 python exact.py                         # the arithmetic (a second)
    OMP_NUM_THREADS=1 python stairwell.py planted             # the owner window on a cell planted alone
    OMP_NUM_THREADS=1 python stairwell.py world 3010 spread 16   # one final world (about 15 s)
    OMP_NUM_THREADS=1 python stairwell.py world 3010 aligned 8
    OMP_NUM_THREADS=1 python stairwell.py world 3001 spread 16 settings   # the settings search (about 60 s)
    python choose_settings.py                                 # reads the settings runs, writes frozen.json

`stairwell.py` writes one JSON file per world into `runs/`. `finals.txt` is built from
those files by `make_results.py`, which is kept with the lesson's teaching records in the
site's repository, together with `check_claims.py`, which reads every number on the page
back from these files.

Markers in the programs: `[source]` read from a paper, with its conditions;
`[source, assumed there]` a number the paper itself assumed; `[choice]` a number the lesson
picks; `[ours]` arithmetic or simulation of ours. See `data-provenance.md`.
