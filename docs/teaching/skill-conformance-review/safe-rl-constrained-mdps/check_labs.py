"""python -B check_labs.py : the browser models of the labs against Python, in all their states."""
import json, os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(os.path.join(HERE, "../../../../public/learn-code/safe-rl"))
sys.path.insert(0, os.getcwd())
from crane import best_for_charge, table, value
from limits import always, coin, jam_chance, law, under_shield
from mix import best_mix
from visits import plan
o = json.loads(subprocess.run(["node", os.path.join(HERE, "lab_states.mjs")], capture_output=True, text=True, check=True).stdout)
lifted, n = table()[1], 0
for x in o["price"]:                                              # against the linear program, not only against mix.py
    P, reward, cost = table(x["startSwing"], pay=x["pay"])
    _, best, price = plan(P, reward, cost, x["limit"])
    assert np.isclose(x["J"][0] * x["pay"], best, atol=1e-6) and x["J"][1] <= x["limit"] + 1e-6, x
    if x["limit"] > 0 and x["price"] is not None:
        got = best_mix(P, reward, cost, x["limit"])[1]
        assert np.isclose(x["price"], got, atol=1e-6), (x, got)
    n += 1
for x in o["charge"]:
    P, reward, cost = table(x["startSwing"], pay=x["pay"])
    pi = best_for_charge(P, reward, cost, x["charge"])
    assert np.allclose(x["J"], [value(P, lifted, pi), value(P, cost, pi)]), x
    n += 1
for x in o["bill"]:
    theta, total = 0.0, x["start"]
    for c, nu, s in x["rows"]:
        J = 0.5 / (1 + np.exp(-theta)); total = max(0, total + x["alphaNu"] * (J - .2)); v = max(0, total + x["kP"] * (J - .2))
        assert np.allclose([c, nu, s], [J, v, total]); theta += 2 * J * (1 - 2 * J) * (2 - .5 * v)
    n += 1
P, reward, cost = table()
for name, pi in dict(coin=coin(P, reward, cost), slow=always(2, 1), wait=always(2, 0), fast=always(2, 2), never=always(1, 1)).items():
    assert np.allclose(o["law"][name], law(P, pi)[:24]); n += 1
for x in o["meter"]:
    pi = under_shield(P, reward, (0,) if x["rule"] == "wait" else (0, 1), x["miss"])
    assert np.allclose(x["J"], [value(P, reward, pi), value(P, cost, pi), jam_chance(P, pi)]), x
    n += 1
print("lab models agree with Python in", n, "states")
