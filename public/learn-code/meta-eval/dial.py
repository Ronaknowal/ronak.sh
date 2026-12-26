"""One dial, turned over its whole range, on the final worlds: python dial.py

What would each value have given in parks, on the drill and at the hill? Width 0.2, 5 noted days.
This looks at the answer, so it chooses nothing. It is for the lab of section 6."""
import json
import time
import numpy as np
from kiosks import learn_habit, learned_habit, new_kiosks, past_notes, pull_to_average, typical_miss
from settings import DIALS, HERE

KINDS = {"parks": ("parks", 0), "drill": ("drill", 2), "warm drill": ("warm drill", 2), "cold 3": ("cold", 3),
         "busier 3": ("busier", 3), "hot 3": ("hot", 3)}


def main():
    start = time.process_time()
    out = {"dials": {n: DIALS[n] for n in ("learned habit", "pull to the average")}, "miss": {}}
    for world in range(101, 121):
        x, y = past_notes(world)
        past = {0.2: learn_habit(x, y, 0.2)}
        kiosks, xs, chance = new_kiosks(world)
        for kind, how in KINDS.items():
            these = kiosks.changed(*how)
            ys = these.boxes(xs[:, :5]) + chance[:, :5]
            for name, method in (("learned habit", learned_habit), ("pull to the average", pull_to_average)):
                row = [float(typical_miss(method(xs[:, :5], ys, 0.2, d, past), 0.2, these).mean()) for d in DIALS[name]]
                out["miss"].setdefault(f"{name}|{kind}", []).append(row)
    (HERE / "runs/dial.json").write_text(json.dumps(out))
    seconds = time.process_time() - start
    with open(HERE / "runs/seconds.txt", "a") as f:
        f.write(f"dial.json {seconds:.1f}\n")
    for key, rows in out["miss"].items():
        mean = np.mean(rows, 0)
        name = key.split("|")[0]
        print(f"{key:32s} lowest {mean.min():.2f} at dial {DIALS[name][int(mean.argmin())]}")


if __name__ == "__main__":
    main()
