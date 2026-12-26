"""python -B check_model.py <file from check_model.mjs> : labs against the Python programs, and every sentence of the page about lab states."""
import json, os, sys
import numpy as np
os.environ["OMP_NUM_THREADS"] = "1"
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../../public/learn-code/reptile")
d = json.load(open(sys.argv[1])); sys.path.insert(0, P)
import seat, series
worst = 0.0
def near(u, v):
    global worst
    worst = max(worst, float(np.max(np.abs(np.subtract(u, v)) / np.maximum(1, np.abs(v)))))
place = {}
for s in d["seat"]:
    seat.a = np.array([1.0, s["a"]]); seat.keep = 1 - 0.5 * seat.a; J = s["J"]
    for js, py in (("joint", "joint"), ("reptile", "Reptile"), ("first", "first-order"), ("maml", "MAML")):
        near(s[js], [seat.rests[py](J), seat.discomfort(seat.rests[py](J), J)])
    near(s["reptile"][0], seat.walk(J, evenings=4000)); near(s["covered"], 1 - seat.keep ** J); near(s["middle"], seat.discomfort(70, J)); place[J, s["a"]] = s
for r in d["rides"]:
    t = series.two_rides(r["angle"], r["alpha"])
    near(r["mean"], t["mean_walk"]); near(r["sum"], -(t["g1"] + t["g2"])); near([r["product"], r["predicted"], r["after"] - r["before"]], [t["product"], t["predicted"], t["true_change"]])
    near(r["mean"], t["formula"])
print("largest relative difference", worst); assert worst < 1e-9
# sentences of the page
for J in range(1, 21):                                   # equal sensitivities: all rules agree on 70
    assert max(abs(place[J, 1.0][k][0] - 70) for k in ("joint", "reptile", "first", "maml")) < 1e-9
at = [place[J, 0.2] for J in range(1, 21)]
assert all(s["joint"][0] - 1e-9 <= s["reptile"][0] <= min(70, s["first"][0]) + 1e-9 for s in at)      # between joint training and first-order MAML
assert all(s["reptile"][1] < s["joint"][1] for s in at[1:]) and all(s["middle"] < s["reptile"][1] and s["maml"][1] < s["reptile"][1] for s in at)
ride = {(r["angle"], r["alpha"]): r for r in d["rides"]}
assert all((ride[a, 0.1]["after"] > ride[a, 0.1]["before"]) == (a == 75) for a in range(0, 181, 15) if a != 90), [(a, ride[a, .1]["product"]) for a in range(0, 181, 15)]
assert abs(ride[90, 0.1]["product"]) < 1e-9
print("sentences about lab states hold")
