"""Choose the hand rules on tuning machines, score them on the final machines, test the alarm.

python hand_scores.py            about a minute; writes results/hand.json
"""
import json

import numpy as np

from experiment import test_sets, TRAYS
from hand_rules import SortingRule, score, told_the_settings, two_stage
from slide import STEPS, draw_machines, draw_starts, per_tray, play, step_rule

works = lambda good: float((good >= 18).mean())
tuning = draw_machines(np.random.default_rng(31010), "wide", 1000)
few = {k: v[:150] for k, v in tuning.items()}
SHARES = (0.08, 0.10, 0.13, 0.16, 0.20, 0.25, 0.30, 0.40, 0.60, 0.80)

print("Chosen on 1,000 tuning machines: one step share")
table = [(s, *score(lambda m: step_rule(s), tuning, TRAYS, 31011)[:2]) for s in SHARES]
for s, g, d in table:
    print(f"  step share {s:.2f}: works on {works(g):.1%}, mean distance {d.mean():.2f} cm")
constant = max(table, key=lambda r: (works(r[1]), -r[2].mean()))[0]
pairs = [(a, b, t) for a in (0.2, 0.3, 0.4, 0.5) for b in (0.1, 0.15, 0.2, 0.25) for t in (5, 10, 15, 20)]
stages = [(p, works(score(lambda m: two_stage(*p), tuning, TRAYS, 31011)[0])) for p in pairs]
best_pair = max(stages, key=lambda r: r[1])
print(f"Two step shares (sees the time left), best of {len(pairs)}: {best_pair[0]}, works on {best_pair[1]:.1%}")

print("Chosen on 150 tuning machines: step share of the sorting rule and of the rule that is told the settings")
def pick(make):
    rows = [(s, *score(make(s), few, TRAYS, 31012)[:2]) for s in (0.3, 0.5, 0.7, 0.9)]
    for s, g, d in rows:
        print(f"  {s:.1f}: works on {works(g):.1%}, mean distance {d.mean():.2f} cm")
    return max(rows, key=lambda r: (works(r[1]), -r[2].mean()))[0]
sort_share = pick(lambda s: lambda m: SortingRule(s, len(m["strength"])))
told_share = pick(lambda s: lambda m: told_the_settings(s, m))

print("How far off is the strength found by the sorting rule? Middle value over the 3,000 trays, after so many looks")
rng, errors = np.random.default_rng(31014), []
machine = per_tray(few, TRAYS)
rule = SortingRule(sort_share, 3000)
def watched(t, look):
    push = rule(t, look)
    errors.append(np.median(np.exp(np.abs(np.log(rule.strength() / machine["strength"]))) - 1))
    return push
play(watched, machine, draw_starts(rng, 3000), rng)
print("  " + ", ".join(f"{n}: {errors[n - 1]:.0%}" for n in (1, 2, 3, 4, 6, 10, 40)))

# the alarm: 1% false alarms on the tuning machines, judged after the last look
_, _, rule = score(lambda m: SortingRule(sort_share, len(m["strength"])), few, TRAYS, 31013)
alarm_at = float(np.quantile(rule.misfit, 0.99))
print(f"Alarm if the best of the 300 machines misfits by more than {alarm_at:.0f} (typical {np.median(rule.misfit):.0f}; noise alone would give about {STEPS - 1})")

out = dict(constant=constant, two_stage=best_pair[0], sort_share=sort_share, told_share=told_share, alarm_at=alarm_at, good={}, distance={}, alarm={})
sets = test_sets()
sets.update({f"sticking {s:.0%}": dict(sets["sticking"], stick=np.full(100, s)) for s in (0.02, 0.10)})
print("\nFinal machines, 20 trays each: share of machines on which the rule works / mean distance in cm")
print(f"{'':24s}{'one share':>16s}{'two shares':>16s}{'sorting rule':>16s}{'told':>16s}   alarm in trays")
order = list(test_sets()) + ["sticking 2%", "sticking 10%"]
for i, key in enumerate(order):
    seed = 35000 + (i if i < 8 else 7)
    line = []
    for name, make in (("constant", lambda m: step_rule(constant)), ("two_stage", lambda m: two_stage(*best_pair[0])),
                       ("sorting", lambda m: SortingRule(sort_share, len(m["strength"]))), ("told", lambda m: told_the_settings(told_share, m))):
        good, away, rule = score(make, sets[key], TRAYS, seed)
        out["good"].setdefault(name, {})[key] = good.tolist()
        out["distance"].setdefault(name, {})[key] = np.round(away, 3).tolist()
        line.append(f"{works(good):8.1%} /{away.mean():5.2f} ")
        if name == "sorting":
            out["alarm"][key] = float((rule.misfit > alarm_at).mean())
    print(f"{key:24s}" + "".join(line) + f"   {out['alarm'][key]:.0%}")
json.dump(out, open("results/hand.json", "w"))
