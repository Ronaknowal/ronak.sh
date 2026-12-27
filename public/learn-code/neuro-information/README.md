# Programs for Neural Information Measures and Communication Metrics

Python 3 with NumPy and SciPy. Every number is simulated; nothing is downloaded.

| file | what it does |
|---|---|
| `world.py` | the knocks through the sleeper-train partition and the speller: exact tables, the plug-in and its repairs, the decoders, timing words, copy-typing with a backspace |
| `one_table.py` | one practice evening of 20 tries per signal and every estimate beside the exact value; output in `one_table.stdout.txt` |
| `finals.py` | the final runs for one seed: `python finals.py 2800` … `2809`, each writing `runs/seed_<seed>.json` in the folder it is run from |
| `judge.py` | reads the ten runs, prints every table of the page, judges the success lines and, given a path, writes the page's results module; output in `judge.stdout.txt` |
| `data-provenance.md` | where every setting comes from |

To repeat the final runs: run `finals.py` for the ten seeds in one folder, then `python judge.py > judge.stdout.txt` there.
Each seed took about half a processor minute. The run files (about 0.4 MB each) are kept with the lesson's records,
not on the site.
