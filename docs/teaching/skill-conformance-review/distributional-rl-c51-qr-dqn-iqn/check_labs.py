"""python -B check_labs.py lab.json : every fit-lab and plan-lab value against the lesson's programs (lab.json from lab_values.mjs)."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../../public/learn-code/distributional-rl"))
from backup_and_project import project_c51, settle
from kiln import BOLD, PLAIN, SALES, exact_law, law, mean, w1, worst_share
import tail_choice
d = json.load(open(sys.argv[1])); truth = exact_law(lambda k: BOLD); worst = [0, 0]
for q, m, mu, dist, bold in d["fit"]:
    fired, raw = settle(lambda z: project_c51(z, np.linspace(-10, q, m)), 40)
    worst[0] = max(worst[0], abs(mean(raw) - mu), abs(w1(raw, truth) - dist), abs(mean(fired) - bold))
ties = 0
for c, p, value, glazes, bold, fresh in d["plan"]:
    SALES[PLAIN] = ([p], [1.0])
    bits = tuple(BOLD if g != "plain" else PLAIN for g in glazes)
    best = max(worst_share(exact_law(tail_choice.rule(b), 40), c) for b in tail_choice.product((PLAIN, BOLD), repeat=6))
    worst[1] = max(worst[1], abs(best - value), abs(worst_share(law(*SALES[BOLD]), c) - bold))
    gap = bold - p; want = "either" if abs(gap) < 1e-9 else "bold" if gap > 0 else "plain"
    assert fresh == want; ties += "either" in glazes
print(len(d["fit"]), "fits,", len(d["plan"]), "plans (", ties, "with a tie); largest differences", worst)
