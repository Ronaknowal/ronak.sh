"""Fit settings of every arm on a TUNING world (901 to 903 only): the score of every setting of every list,
per K (K = 0 included), on twelve new shops (six of known style, six with a style of their own).
Usage: python tune.py <world> <train_settings.json> [second]
  second: only the second step for the self-labelled table (weight of the notes, rounds) at the (smoothing, n_0)
          that the first step chose (read from runs/chosen_first.json)."""
import sys, time, json
sys.stdout.reconfigure(encoding="utf-8")
import numpy as np
import room

SEED = int(sys.argv[1])
TRAIN = json.load(open(sys.argv[2]))
SECOND = len(sys.argv) > 3 and sys.argv[3] == "second"
ONLY_NOTES = len(sys.argv) > 3 and sys.argv[3] in ("notes", "notes2", "notes3", "notes4")
NOTES2 = sys.argv[3] if len(sys.argv) > 3 and sys.argv[3] in ("notes2", "notes3", "notes4") else ""
if NOTES2 == "notes4":                     # the list of rounds was widened: 3, its end, was chosen
    room.NOTE_ROUNDS = (10, 30)
if NOTES2:                                 # the weight list was widened upwards twice: its end was chosen both times
    room.NOTE_WEIGHTS = (10., 30., 100.) if NOTES2 == "notes2" else (1e3, 1e4, 1e5) if NOTES2 == "notes3" else (1e3, 1e5)
assert SEED in (901, 902, 903), "settings may only be chosen on tuning worlds"
t0 = time.process_time()
R = room.Room(SEED, exam=400)
groups = {"B": R.new_shops("B"), "N": R.new_shops("N")}
out = {}
SELF = "counted table | started from all past, self-labelled notes"
if SECOND:
    first = json.load(open("runs/chosen_first.json"))[SELF]
    f, _, _ = R.counted("all", room.NOTES)
    grid = [(w, r) for w in room.SELF_WEIGHTS for r in room.SELF_ROUNDS]
    rows = {}
    for K in room.K_LIST:
        sm, n0 = first[str(K)]
        rows[K] = [[list(g)] + [float(np.mean([f(s, K, (sm, n0, g[0], g[1])) for s in groups[k]])) for k in "BN"] for g in grid]
    out[SELF + " (weight, rounds)"] = dict(rows=rows, caution=[[-g[0], -g[1]] for g in grid])
else:
    for plan in room.PLANS:
        rate, decay, steps = TRAIN[plan]
        t = time.process_time()
        R.train(plan, dict(rate=rate, decay=decay, steps=int(steps)))
        print(f"{plan:15s} ready in {time.process_time() - t:.1f} s", flush=True)
    for name, (f, grid, caution) in R.arms().items():
        if ONLY_NOTES and "self-labelled notes [68]" not in name:
            continue
        t = time.process_time()
        rows = {}
        for K in room.K_LIST:
            rows[K] = [[list(g)] + [float(np.mean([f(s, K, g) for s in groups[k]])) for k in "BN"] for g in grid]
        out[name] = dict(rows=rows, caution=[list(caution(g)) for g in grid])
        print(f"{name:70s} {len(grid):3d} settings  [{time.process_time() - t:.1f} s]", flush=True)
json.dump(out, open(f"runs/tune_{SEED}{'_second' if SECOND else '_' + NOTES2 if NOTES2 else '_notes' if ONLY_NOTES else ''}.json", "w"))
print(f"peak memory {room.peak_memory_mb():.0f} MB   processor time {time.process_time() - t0:.1f} s")
