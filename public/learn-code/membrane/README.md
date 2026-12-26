# Membrane biophysics: programs

Programs of the lesson *Membrane Biophysics: Ion Gradients, Reversal Potentials and Conductance*.
Python 3.12 with NumPy (SciPy only for `library_route.py`), one processor thread.

| file | what it is |
|---|---|
| `byhand.py`, `byhand.stdout.txt`, `byhand.json` | the hand arithmetic: Nernst at 20 and 37 °C, logarithm bases, the charge on a 20 µm sphere, GHK voltages, the permeability shortcut, chord conductances, the resting leak, chloride over development. Runs in about a second |
| `finals.py` | the simulation of section 7: a passive membrane, an excitatory input and an extra opening; the input that just reaches the mark, with and without the opening; seven arms; the dividing line; a GHK chloride control; a shunt check and a half-step check. Run in four parts: `python finals.py tau10`, `tau20`, `tau40`, then `extra` |
| `finals-tau10.json`, `finals-tau20.json`, `finals-tau40.json`, `finals-extra.json` | its saved results |
| `finals-*.stdout.txt` | what each part printed |
| `judge.py`, `judge.stdout.txt` | judges the six lines written down before `finals.py` was run, from the saved results |
| `library_route.py`, `library_route.stdout.txt` | one case of the grid again with SciPy's `solve_ivp` and `brentq` |
| `data-provenance.md` | where every number comes from |

The page's labs run the same arithmetic in JavaScript (`src/learn/data/membrane-model.js`).
