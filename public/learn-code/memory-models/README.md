# Programs of the lesson "Computational Models of Memory (Working, Episodic, Semantic)"

Python 3 with NumPy, one processor thread (set `OMP_NUM_THREADS=1`). Every random draw comes from a stated seed.
Times in s, rates in Hz.

| file | what it does |
|---|---|
| `wm.py` | four item populations with shared inhibition, held by persistent activity or by facilitating synapses; Poisson readout of 20 cells per population; the delay decoder and the ping decoder; delays, the wipe, the distractor sweep, the half-step check |
| `episodic.py` | events in contexts; the lookup, the direct store, dense and sparse expansion, a fresh random code; `sep` gives the separation curve, `lab` the recall lab's grid |
| `capacity.py` | capacity against coding level (`cap SEED`) and forgetting with bounded weights (`forget SEED`) |
| `semantic.py` | the menu network: training, haddock's generalisation and its rivals, gazpacho under five schedules |
| `judge.py` | scores every line fixed before the runs; writes judge.json |
| `judge.stdout.txt` | what `judge.py` printed |
| `finals.json` | every saved result, merged |

Order: `python wm.py 3301` … `3305`; `python episodic.py 3301` … `3310`, `python episodic.py sep`, `python episodic.py lab`;
`python semantic.py 3301` … `3310` and `python semantic.py 3301 0.05` … `3303 0.05`; `python capacity.py cap 3301` … `3303`
and `python capacity.py forget 3301` … `3303`; then `python judge.py`. See `data-provenance.md`.
