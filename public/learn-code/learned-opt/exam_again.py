"""The exam of the page: every rule on new pianos (seeds 801 to 808; 300 at home, 200 elsewhere). Writes runs/again_<use>.npz, log10 error."""
import json, sys, time
import numpy as np
from parts import Part
from rules import RULES, CosineAdam, Speeds, exam
from second_memory import SEEDS, Changed, finished, four, ratio
from tuning import USES, dials

BEST = lambda use, kind="tune": json.load(open(f"runs/{kind}_{use.replace(' ', '_')}.json"))["best"]


def arms(use):
    for name in RULES:
        for s in SEEDS: yield f"{name}_{s}", RULES[name](), finished(name, s)
    if use in ("home", "25 turns", "400 turns"):
        for name in ("network", "blocks"): yield f"{name} on 25 turns", RULES[name](), np.load(f"runs/{name}_21_25.npz")["theta"]
    for tail, where in (("", use),) + ((", tuned at home", "home"),) * (use != "home"):
        for name, q in BEST(where).items(): yield name + tail, CosineAdam(0, 4), dials(*q)
        for name, q in BEST(where, "tune4").items(): yield name + tail, CosineAdam(0, 4), four(*q)
    if use in ("ReLU", "5 times louder"):
        step, memory, _ = BEST(use)["2 dials"]
        for r in (.25, .5, 1, 2, 4): yield f"ratio {r}", CosineAdam(0, 4), dials(step, memory, r)
    if use == "home":
        speed, tuned = np.load("runs/speeds.npz"), json.load(open("runs/tune4_learned.json")); low = lambda k: min((q for q in tuned[k] if q != "as learned"), key=tuned[k].get)
        for s in SEEDS:
            theta, m = finished("network", s), speed[f"network_{s}"].mean(0)
            yield f"reduced_{s}", Speeds(speed[f"network_{s}"]), theta[:3]
            yield f"equal speeds_{s}", Changed(np.exp(np.log(m).mean()) / m), theta
            yield f"network, extra ratio_{s}", Changed(ratio(float(low("network, ratio")))), theta
            yield f"no push_{s}", Part(push=False), theta
            yield f"one scale per block_{s}", Part(own_scale=False), theta
            for name in RULES: yield f"{name}, second memory tuned_{s}", RULES[name](), finished(name, s, float(low(name)))


if __name__ == "__main__":
    for use in sys.argv[1:]:
        c = time.process_time(); net, turns, loud, _, seed, n = USES[use]; n = 300 if use == "home" else 200
        e = {name: exam(rule, theta, net, turns, seed + 200, n, loud)[0].astype(np.float32) for name, rule, theta in arms(use)}
        np.savez_compressed(f"runs/again_{use.replace(' ', '_')}.npz", **e); print(use, len(e), f"rules, {time.process_time() - c:.1f} s", flush=True)
