# Meta-Learning for NLP (Cross-Lingual Transfer, Prompt Learning): the programs

Python 3 with NumPy; no graphics card and no download. We used one processor thread. Run everything from this folder.
The data are made up: `shops.py` draws every shop, book and note from a seed. Nothing here is a real language.

| Program | What it does | Time |
|---|---|---|
| `by_hand.py` | The three small calculations of section 4. | seconds |
| `shops.py` | The sorting room: shared word table, traditions, closeness, house styles, books and notes. | imported |
| `tables.py` | Counted word tables (own bags, started from the past, self-labelled), ridge on words, measures of likeness. | imported |
| `reader.py`, `plans.py` | The trained reader with a last layer: one answer for all, layer each, practise the layer, one past shop. | imported |
| `codes.py` | The code of six numbers: code each, practise the code, the control with random ways. | imported |
| `room.py` | One world with every arm as a function (shop, sorted bags, setting) -> accuracy. | imported |
| `test_reader.py`, `test_codes.py` | Every hand-written slope against finite differences. | seconds |
| `first_check.py` | The self-labelled table on tuning world 901, before anything else was run. | seconds |
| `search.py` | Training search on a tuning world (901 to 903 only). | 3 to 5 s per training |
| `tune.py`, `choose.py` | Score of every fit setting of every arm on a tuning world; choose and freeze them. | about 50 s per world |
| `final.py` | One final world at the frozen settings: `python final.py 4503 runs/train_settings.json runs/fit_settings.json`. Flags `scrambled`, `e4`. | 30 to 45 s |
| `controls.py` | `one-style <world>`, `no-false-friends <world>`. | 6 to 9 s |
| `analyse.py` | Every table, difference and interval of the page: `python analyse.py runs runs/results.json`. | seconds |

`*.stdout.txt` holds what the programs printed for us. `runs/` holds every raw result: `final_<world>.json`, `control_*.json`,
the tuning scores `tune_*.json`, the frozen `train_settings.json` and `fit_settings.json`, and what the searches printed.
Trained readers are kept in `runs/readers/` when you run the programs; that folder is not shipped.
`data-provenance.md` lists what was tried, what was changed on the way and what was not run.
