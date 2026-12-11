"""The same three decisions with ordinary tools: a root finder, an integer program and a table.

1. scipy.optimize.brentq finds the share of the benchmark rate at which a committed node
   matches the API price per output MTok (break_even.py prints it from the closed form).
2. scipy.optimize.milp chooses the committed node count for the demand trace of
   reserve_mix.py, treating every hour's on-demand nodes as variables too.
3. pandas builds the month-by-month cash table of buy_vs_rent.py and finds when buying
   has cost less than the 3-year commitment.
"""
import json

import numpy as np
import pandas as pd
from scipy.optimize import Bounds, LinearConstraint, brentq, milp

from tco_model import HERE, api_price_per_output_mtok, load_inputs, node_monthly, power_monthly

x = load_inputs()

# 1. Break-even share of the benchmark rate, solved numerically.
bench = x["node_tokens_per_second"] * 3600 * x["hours_per_month"] / 1e6
p, N = api_price_per_output_mtok(x), node_monthly(x, "committed_3y")
u_star = brentq(lambda u: N / (bench * u) - p, 0.01, 1.0, xtol=1e-12)
print(f"brentq: committed node matches the API at u = {u_star:.6f};  closed form N/(bench*p) = {N / (bench * p):.6f}")

# 2. Committed node count as a mixed-integer linear program.
saved = json.loads((HERE / "reserve_mix.json").read_text(encoding="utf-8"))
need = np.array(saved["nodes"])
H = len(need)
c_res, c_od = x["node_committed_3y_per_hour"], x["node_on_demand_per_hour"]
# Variables: [r, o_1 ... o_H]. Minimise r*c_res*H + c_od * sum(o_h) subject to r + o_h >= need_h.
cost = np.concatenate([[c_res * H], np.full(H, c_od)])
A = np.hstack([np.ones((H, 1)), np.eye(H)])
res = milp(cost, constraints=LinearConstraint(A, lb=need, ub=np.inf),
           integrality=np.concatenate([[1], np.zeros(H)]), bounds=Bounds(0, np.inf))
print(f"milp: status {res.status} ({res.message.split('.')[0]}), committed nodes {round(res.x[0])},"
      f" monthly cost ${res.fun:,.0f};  reserve_mix.py: {saved['burst']['on_demand']['best']} nodes")

# 3. Cumulative cash, month by month.
months = pd.RangeIndex(0, 37, name="month")
flows = pd.DataFrame({
    "buy": [x["server_purchase_price"]] + [power_monthly(x)] * 36,
    "committed_3y": [0.0] + [node_monthly(x, "committed_3y")] * 36,
}, index=months)
cumulative = flows.cumsum()
first = int((cumulative["buy"] <= cumulative["committed_3y"]).idxmax())
print(f"pandas: buying has cost less in total from month {first} on")
print(cumulative.loc[[0, 12, 19, 20, 24, 36]].round(0).astype(int).to_string())
