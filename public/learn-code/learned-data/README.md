# The henhouse perch: programs of the lesson "Meta-Learned Data Augmentation & Curriculum"

You need Python 3.10 or later and NumPy. Every program uses one processor thread and less than 400 MB of memory.

| File | What it does |
| --- | --- |
| `one_step.py` | Section 2: one step with learned weights, by hand numbers |
| `henhouse.py` | Hens, slips, the least-squares rule, the exact typical miss |
| `weights.py` | Sections 2 and 3: equal weights, one dial, dropping, sixty learned weights, small heaps, the new-judge control |
| `copies.py` | Sections 4 and 5: eight kinds of change, two dials, twelve and sixteen dials, random policies |
| `order.py` | Section 6: orders, weights by the mark, a teacher |
| `past_flocks.py` | End of section 3: how many past flocks are needed to set a dial |

`weights.py`, `copies.py` and `order.py` take one word:

    python weights.py practice   # tries every setting on practice flocks, writes settings-weights.json
    python weights.py final      # new flocks with these settings, writes results- and scores-weights.json

About two minutes for `weights.py`, one for each of the others. `past_flocks.py` reads `scores-weights.json`.

`*.stdout.txt` holds what each program printed. `results-*.json` holds means and intervals, `scores-*.json` the typical miss of every single flock in grams. `data-provenance.md` says which number on the page comes from which file.
