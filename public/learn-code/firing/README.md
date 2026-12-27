# Hodgkin-Huxley and leaky integrate-and-fire: programs

Programs of the lesson *Hodgkin-Huxley & Leaky Integrate-and-Fire Models*.
Python 3.12 with NumPy; SciPy for the integrator's fit (`finals.py`) and for `library_route.py`.
One processor thread.

| file | what it is |
|---|---|
| `hhlib.py` | the squid axon set (shifted to rest −65 mV, gate rates × 3^((T − 6.3)/10)), the Wang–Buzsáki interneuron, the steady current–voltage curve and its knee, an exponential-Euler membrane, a leaky integrate-and-fire model and its exact rate |
| `demos.py`, `demos.stdout.txt`, `demos.json` | the figures of sections 1 to 4 and 6: one spike taken apart, the charge it costs (6.3 and 18 °C, interneuron), threshold against pulse length, the second pulse, two onset protocols, steady I–V curves, the 0/0 point, adaptation on the example integrator |
| `finals.py` | the experiment of section 5: a shunt at rest in both membranes, steady and with current noise of 2 and 4 mV on paths 1001 and 1002, the integrator fitted to the unshunted steady curve, and a half-step check. Twelve parts: `python finals.py S steady`, `W steady` first, then `S half`, `S noise2 1001`, … |
| `finals-*.json`, `finals-*.stdout.txt` | the saved results and what each part printed |
| `judge.py`, `judge.json`, `judge.stdout.txt` | scores every rule and form and judges the seven lines written down before `finals.py` was run |
| `library_route.py`, `library_route.stdout.txt` | the spike of section 3.3 again with SciPy's `solve_ivp` |
| `data-provenance.md` | where every number comes from |

The page's drawings and labs run the same arithmetic in JavaScript (`src/learn/data/firing-model.js`).
