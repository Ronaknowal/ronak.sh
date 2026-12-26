# Comparative Neural Systems, Model Organisms and Translation: programs

Python 3 with NumPy and SciPy, one processor thread; each program runs in a few seconds.

| file | what it is | numbers of the page it holds |
|---|---|---|
| `delays.py` | arithmetic on More & Donelan (2018), Table 1, and on Herculano-Houzel's (2009) fold changes; no simulation | sections 2, 3 and 7: the reflex by parts, the factors 5.07 and 6.64, the hand rule for the nerve part, the exponents and the inverted rodent rule |
| `delays.stdout.txt`, `delays.json` | what `delays.py` printed and wrote | the same |
| `bench.py` | the bench of species: made-up quantities of three kinds carried to a 70 kg primate by every rule; `python bench.py` runs the 20 final worlds (seeds 1600 to 1619) and writes `results.json`; `python bench.py --pilot` runs the pilot worlds 11 to 15 and only prints | sections 4 to 7 |
| `results.json` | per world and kind, the median absolute log10 error of every rule | every table of sections 4 to 7 |
| `judge.py` | reads `results.json`, prints the tables, the four rules written down before the final worlds were opened, and three checks | the lines one to four and the failed check of section 7 |
| `finals.txt` | what `judge.py` printed | the same |
| `draws.py` | example quantities for the bench lab and the thirty lines of the lever-arm drawing, from `bench.py`'s generator on seeds 7170 to 7172 and 7181 | the bench lab and the lever-arm drawing |
| `draws.json`, `draws.stdout.txt` | what `draws.py` wrote and printed | the same |
| `data-provenance.md` | where every number comes from | — |

Run in this folder, in this order: `python delays.py`, `python bench.py`, `python judge.py > finals.txt`, `python draws.py`.
