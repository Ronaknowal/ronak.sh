# Physical Units and Circuit Foundations for Neural Engineering — programs

Everything here runs on one processor thread with Python and NumPy, in a few seconds.
`library_route.py` also needs SciPy. Nothing is downloaded and nothing is random.

| file | what it is | which numbers of the page it holds |
|---|---|---|
| `circuits.py` | the electrode as a circuit, the share, sums over a band, the budget | used by every other program |
| `byhand.py`, `byhand.stdout.txt` | the calculator's record | sections 2, 3 and 6: products, the RC step, decibels, the thermal constant, the datasheet's table |
| `jar.py`, `jar.stdout.txt` | the thermometer taped to the jar | section 1 |
| `finals.py` | every table of the page on the grid fixed beforehand, and the ten lines | sections 4 to 9 |
| `results.json` | every number of the final run, full digits | read by the page through `src/learn/data/neuro-circuits-results.js` |
| `finals.txt` | what `python finals.py` printed | the ten lines under "Run it yourself" |
| `pilot.json`, `pilot.txt` | the settings run, `python finals.py --pilot`, made before the plan was frozen | not printed on the page; identical to the final run, because nothing was changed after it |
| `library_route.py`, `library_route.stdout.txt` | two of the sums with SciPy | "Run it yourself" |
| `data-provenance.md` | where each number comes from | — |

Run:

    python byhand.py
    python jar.py
    python finals.py            (about ten seconds; rewrites results.json)
    python library_route.py

The two labs on the page run the arithmetic of `circuits.py`, written again in JavaScript
(`src/learn/data/neuro-circuits-model.js`); a check compares the two at the settings the
page prints.
