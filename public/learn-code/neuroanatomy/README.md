# Functional Neuroanatomy: Brain, Spinal Cord and Peripheral Pathways — programs

Everything here runs on one processor thread with Python and NumPy. Nothing is downloaded.

| file | what it is | which numbers of the page it holds |
|---|---|---|
| `ladder.py` | arithmetic, no randomness | the ruler as a clock, the three timed legs, the table of chosen muscle legs, exchange rates, tolerances, catches needed (sections 1 to 3 and 6) |
| `ladder.stdout.txt` | what `ladder.py` prints | the same |
| `total.py` | simulation of one person's total | section 4 |
| `which_leg.py` | simulation of "which leg is the longest" | section 5 |
| `ribbon.py` | geometry of a point in the middle third of a ribbon | section 6 |
| `finals.py` | runs the three simulations on the given seeds and judges the six rules | every table and lab of sections 4 to 6 |
| `results.json` | every score of the final run, seeds 100, 101, 102, full digits | read by the page through `src/learn/data/neuroanat-results.js` |
| `finals.txt` | what `python finals.py 100 101 102` printed | the rules shown under "Run it yourself" |

Run:

    python ladder.py
    python which_leg.py 100
    python total.py 100
    python ribbon.py 100
    python finals.py 100 101 102        (about a minute; rewrites results.json)

The labs on the page show cells of `results.json`; they compute nothing of their own except
the ladder lab, which runs the arithmetic of `ladder.py`.

The settings run (`python finals.py --pilot 0 1`, which writes `pilot.json` here) is not shipped:
its scores are kept with the lesson's design record as `pilots/settings-run.pilot.json`.

See `data-provenance.md` for where each number comes from.
