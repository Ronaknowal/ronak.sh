# Neural Cell Biology: Glia, Myelin, Metabolism and the Blood-Brain Barrier — programs

Everything here runs on one processor thread with Python and NumPy. Nothing is downloaded.
Nothing here was measured: the programs do arithmetic on published numbers and run two small
simulations.

| file | what it is | which numbers of the page it holds |
|---|---|---|
| `budget.py` | arithmetic, no randomness | time per hop of the three measured nerves; the sink, the blood length and the size scale; the one-pass share; vessels in a shank's path; the brook (sections 2 to 4) |
| `budget.stdout.txt`, `budget_results.json` | what `budget.py` prints and writes | the same, full digits |
| `audible.py` | simulation: five ways to lose the same share of the audible set | every number of section 5; lines B1 to B8 |
| `audible.stdout.txt`, `audible_results.json` | what `audible.py` prints and writes | every array of the final run (5100 to 5119), full digits |
| `fibre.py` | simulation: the fibre model, a row of nodes joined by wrapped stretches | the similarity check and the table of ratios in section 2; lines A1 to A7 |
| `fibre.stdout.txt`, `fibre_speeds.json` | what the four parts of `fibre.py` printed, and every speed they computed | read by the page only as ratios |

Run:

    python budget.py             (under a second)
    python audible.py            (a few seconds)
    python fibre.py S            (a second)
    python fibre.py M            (about a minute and a half)
    python fibre.py R            (about two minutes)
    python fibre.py B            (a few seconds)

`fibre.py` keeps the speeds it has already computed in `fibre_speeds.json` and does not
compute them again; delete that file to start from nothing.

The page reads these results through `src/learn/data/glia-results.js`, which
a script kept with the lesson's sources builds from the three
JSON files. The heat lab and the barrier lab compute with `src/learn/data/glia-models.js`,
the same formulas as `budget.py`; the count lab shows cells of `audible_results.json`.

`fibre.stdout.txt` holds the four parts as they were run for the page. Part B, as run, also contained a run for a gap of 14 mm; it was stopped and that part is no longer in the program.

See `data-provenance.md` for where each number comes from.
