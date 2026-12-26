"""Where is the trust judged? Curves over the list of trusts, for the lab of the page.

The strength of the plain model is chosen on held-out scales in every world, as in
rules.py. Then, for every trust in the list, three numbers are written down:
what held-out past scales say, what the same photos of seen past scales say, and
the typical miss on the 400 new scales. The same worlds as rules.py (1000 to 1099).
python -B judge.py           writes runs/judge.json
"""
import json, time
import numpy as np
from scales import *

SHARES, PASTS, WORLDS = [0, 0.5, 1], [10, 40, 200], range(1000, 1100)


def one_world(seed, past, share):
    w = make_world(seed, past, share)
    held, table = choose(w)
    ridge = held["look + trust"][1]
    row = (RIDGE + [np.inf]).index(ridge)
    seen = choose(w, how="same photos")[1]
    new = [typical_miss(answer(w, ridge, t)[0], w["new_line"]) for t in LEFTOVER]
    v = noise_of_line(w["photos"])
    return dict(held=table[row].tolist(), seen=seen[row].tolist(), new=new,
                trust=[float(trust(t, v)[0]) for t in LEFTOVER])


if __name__ == "__main__":
    t0, out = time.process_time(), {}
    for share in SHARES:
        for past in PASTS:
            runs = [one_world(s, past, share) for s in WORLDS]
            cell = {k: np.mean([r[k] for r in runs], 0).tolist() for k in ("held", "seen", "new", "trust")}
            for judge in ("held", "seen"):           # each world takes the lowest point of its own curve
                picks = [int(np.argmin(r[judge])) for r in runs]
                cell[judge + " picks"] = float(np.mean([r["new"][p] for r, p in zip(runs, picks)]))
                cell[judge + " trust"] = float(np.median([r["trust"][p] for r, p in zip(runs, picks)]))
            out[f"{share}|{past}"] = cell
            print(f"omega {share}, {past} scales: held-out judge {cell['held picks']:.1f} g, seen judge {cell['seen picks']:.1f} g")
    out["seconds"] = round(time.process_time() - t0, 1)
    json.dump(out, open("runs/judge.json", "w"))
    print("processor seconds", out["seconds"])
