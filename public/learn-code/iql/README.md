# IQL (Implicit Q-Learning): the programs

Python 3 with NumPy. `odds_rule.py` also needs SciPy; `iql.py`, `compare_networks.py` and `test_iql.py` need PyTorch. Run everything from this
folder; no graphics card is needed. We used Python 3.12, NumPy 2.4 and PyTorch 2.6. Times are for one core of a laptop that was also doing other work.

| Program | What it does |
|---|---|
| `expectile.py` | The leaning mean and the quantile of a few numbers. Seconds. |
| `press_house.py` | The two half-trips and the autumn fair, solved exactly. Seconds. |
| `barrel.py` | The barrel as an environment (`reset`, `step`), as arrays, its exact values, and `make_notebook`. Seconds. |
| `table_iql.py` | The two fits, weighted cloning and the implied policy on tables; the dial with exact shares. Seconds. |
| `odds_rule.py` | What V is worth, checked with a linear program. Seconds. |
| `one_fit.py` | One lopsided fit for everything, against two fits. Seconds. |
| `iql.py` | IQL with networks, written to be read: one notebook, one level. About half a minute. |
| `arms.py` | Six ways to turn a notebook into a policy: clone, best trips, one step of improvement, IQL, allowed actions, CQL. Imported. |
| `compare.py` | `python compare.py tune 300`, then `final 300` and `dial 300`: the barrel notebooks of 300 barrels; `checks`: true averages, one fit or two, cut lines. About a minute each. |
| `more_notebooks.py` | Three batches of 300 further notebooks for IQL and the gate, at fixed settings. About a minute. |
| `compare_networks.py` | `python compare_networks.py 1000 1004`: networks against the table on the same notebooks. About a minute and a half for each notebook. |
| `cart.py` | The same methods on the sail cart; `python cart.py tune mixed 2000`, then `final mixed 2000`; `versions 2000`. Some minutes each. |
| `tables.py` | The tables of the lesson, from the saved results. No training. `python cart.py report` prints those of the sail cart, `python compare_networks.py report` those of the networks. |
| `test_iql.py` | Tests. Seconds. |

`sail_cart.py` and `make_notebooks.py` are copied from the programs of the lesson on offline RL.
`*.stdout.txt` holds what the programs printed for us. `results/` keeps the policy of every notebook, so that you can compute other summaries.
`data-provenance.md` says where the worlds come from and what had been seen before the final runs.
