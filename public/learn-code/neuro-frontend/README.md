# Biopotential Amplifiers, Analog Front Ends and ADC Design: programs

Python 3.12 with NumPy and SciPy, one processor thread. Run from this folder.

| file | what it is | output |
|---|---|---|
| `world.py` | the simulated electrode of *Sampling, Aliasing and Quantization in Neural Recordings*, copied unchanged (spike shape and detector of *Neurons, Synapses & Neural Signaling*) | — |
| `circuits.py` | the electrode circuit of *Physical Units and Circuit Foundations for Neural Engineering*, copied unchanged | — |
| `frontend.py` | the chain: the standing offset and its jumps, the coupling high-pass with the reset on the first clipped sample, the wide-span conversion, and the rules (input-referring, the bits rule, the recovery rule, settling crosstalk) | — |
| `budget.py` | the exact arithmetic of sections 3–8 and 11: common voltage left, two stages, noise per band, current noise and bias offset, 1/f, NEF, the gain window, the high-pass, settling | `budget.stdout.txt`, `budget.json` |
| `finals.py` | ten worlds (3801–3810), every front end, the thirteen lines written before the run | `finals.txt`, `finals.json` |
| `bench_check.py` | written after the final runs: the bench floor with the standing offset on a code centre, a quarter step off and half a step off (worlds 3801 and 3802, 16 and 20 bits) | `bench_check.stdout.txt`, `bench_check.json` |
| `library_route.py` | `scipy.signal.lfilter` against a loop; `scipy.integrate.quad` against the log grid | `library_route.stdout.txt` |

`python budget.py`, `python finals.py` (about 95 s of processor time), `python bench_check.py > bench_check.stdout.txt`, `python library_route.py`.
The page reads `budget.json` and `finals.json` (and `bench_check.json`) through the generated file `src/learn/data/neuro-frontend-results.js`.
`data-provenance.md` says where each number comes from.
