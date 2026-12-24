# Text-to-image systems compared: programs

Keep the files in one folder and run them with Python 3.10 or later. No program runs or downloads an image model, and none uses the network.

| File | What it does | Needs | Time |
| --- | --- | --- | --- |
| `facts.json` | the dated facts of the comparison table | | |
| `check_facts.py` | refuses a fact without source, date or label, and lists old ones | nothing | under a second |
| `usable_cost.py` | cost of one usable picture, over a batch and for one repeated prompt | nothing | under a second |
| `plan_size.py` | how many decided prompts a test needs | `score_sheet.py` | under a second |
| `blind_sheet.py` | a shuffled judging sheet and a separate key | `prompts.txt` | under a second |
| `score_sheet.py` | failures, preference, ties and intervals | `votes.csv` | under a second |
| `prompts_as_units.py` | false winners when votes on one prompt are counted alone | `score_sheet.py` | about 7 seconds |
| `library_check.py` | the interval and the sign test from SciPy | SciPy | a few seconds |

`blind_sheet.py` writes `sheet.csv` and `key.csv`. `example-sheet.csv` and `example-key.csv` are one such pair, made with seed 14.
Each `*.stdout.txt` file holds the complete output of one run. `check_facts.stdout.txt` was made with the date 2026-12-24.
Where the facts and votes come from is described in `data-provenance.md`.
