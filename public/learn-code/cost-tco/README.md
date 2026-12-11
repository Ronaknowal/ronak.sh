# Cost Optimization & TCO Analysis: programmes

These programmes compute every number in the lesson from the inputs in `tco_inputs.json`.
Each input there names its source and the date it was read. Prices change: edit the file
and rerun to bring the comparison up to date.

Requirements: Python 3.12 with NumPy (`reserve_mix.py`), and SciPy and pandas
(`scipy_bridge.py`). The other programmes use only the standard library. Tested with
Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2 and pandas 2.3.3.

Run them from this folder, in this order (`scipy_bridge.py` reads `reserve_mix.json`):

| File | What it does | Writes |
| --- | --- | --- |
| `tco_model.py` | The cost model: API price per output MTok, node capacity, node cost under each pricing option, staff cost, whole nodes, break-even with the stair check, cost stack. Imported by the others. | — |
| `cost_stack.py` | The monthly cost of serving 150,000 output MTok four ways (section 1). | `cost_stack.json` |
| `break_even.py` | Cost per output MTok against the delivered share u, and the break-even volume of each pricing option with and without staff (sections 2 and 3). | `break_even.json` |
| `reserve_mix.py` | A 30-day hourly demand trace and the monthly cost of every commitment, with on-demand or spot capacity above it (section 4). | `reserve_mix.json` |
| `buy_vs_rent.py` | Cumulative cash for one node over 36 months, and straight-line depreciation for 3- and 5-year lives (section 5). | `buy_vs_rent.json` |
| `sensitivity.py` | The monthly saving of buying instead of the API when each input moves alone (section 8). | `sensitivity.json` |
| `scipy_bridge.py` | The same decisions with `scipy.optimize.brentq`, `scipy.optimize.milp` and a pandas cash-flow table (section 8). | — |

Each `<name>.py.stdout.txt` is the saved output of one run. Money is in US dollars per
month unless a line says otherwise; volume is millions of generated tokens per month.

What the model leaves out: rack space, network equipment, spare servers and the cost of
money for bought hardware; interruptions of spot capacity; the effect of prompt length on
a node's speed; compliance and downtime costs, which the lesson treats as step costs
without prices. See `data-provenance.md`.
