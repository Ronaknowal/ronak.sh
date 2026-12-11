"""Cumulative cash for one node over 36 months: buy it, or rent it.

Buying pays the purchase price in month 0 and power every month. Renting pays the hourly
rate every month. Staff is left out because it is paid in every case. Rack space, network,
spares and the cost of money are not priced here, so the buy line is a lower bound.
"""
import json

from tco_model import HERE, load_inputs, node_monthly, power_monthly

x = load_inputs()
MONTHS = 36
price, power = x["server_purchase_price"], power_monthly(x)
rent = {o: node_monthly(x, o) for o in ("on_demand", "committed_3y")}

lines = {"buy": [price + power * m for m in range(MONTHS + 1)]}
for o, monthly in rent.items():
    lines[o] = [monthly * m for m in range(MONTHS + 1)]

print(f"buy: ${price:,.0f} at month 0, then ${power:,.0f} per month for power and cooling")
for o, monthly in rent.items():
    crossing = price / (monthly - power)
    print(f"rent {o}: ${monthly:,.0f} per month; buying has paid for itself after {crossing:.1f} months")
print("\nmonth   buy (cash)   on demand   3-year commitment")
for m in (0, 6, 12, 18, 24, 30, 36):
    print(f"{m:>5}  ${lines['buy'][m]:>10,.0f}  ${lines['on_demand'][m]:>10,.0f}  ${lines['committed_3y'][m]:>10,.0f}")

print("\nthe same purchase spread over its useful life (straight-line depreciation)")
for life in (36, 60):
    print(f"    {life}-month life: ${price / life:,.0f} per month + ${power:,.0f} power = ${price / life + power:,.0f}")

(HERE / "buy_vs_rent.json").write_text(json.dumps({"months": MONTHS, "lines": lines, "power": power, "price": price,
                                                   "rent": rent}, indent=1), encoding="utf-8")
