"""One FINAL world: every arm at the settings frozen on the tuning worlds. Nothing is chosen here.
Usage: python final.py <world> <train_settings.json> <fit_settings.json> [flags: scrambled e4 e5net]
Writes runs/final_<world>.json with one accuracy per arm, new shop and number of sorted bags."""
import sys, time, json
sys.stdout.reconfigure(encoding="utf-8")
import numpy as np
import room, shops, tables, reader

SEED = int(sys.argv[1])
TRAIN = json.load(open(sys.argv[2]))
FIT = json.load(open(sys.argv[3]))
FLAGS = set(sys.argv[4:])
assert SEED not in (901, 902, 903)
t0 = time.process_time()
R = room.Room(SEED)
K_LIST = room.K_LIST
out = dict(world=SEED, K=list(K_LIST), arms={}, shops={}, timing={})


def setting(arm, K):
    g = FIT[arm][str(K)]
    return tuple(g) if g is not None else None


# ---------------------------------------------------------------- readers
for plan in room.PLANS:
    rate, decay, steps = TRAIN[plan]
    R.train(plan, dict(rate=rate, decay=decay, steps=int(steps)))
rate, decay, steps = TRAIN["common"]
R.train("layer each", dict(rate=rate, decay=decay, steps=int(steps)), tag=" (common setting)")
rate, decay, steps = TRAIN["code each"]
R.train("code each", dict(rate=rate, decay=decay, steps=int(steps)), tag=" (random ways)", fixed_random=True)
out["timing"]["readers"] = time.process_time() - t0
out["pulls_learned"] = {n: R.readers[n].get("pull") for n in R.readers}

groups = {"B": R.new_shops("B", with_world=True), "N": R.new_shops("N", with_world=True)}
if "scrambled" in FLAGS:
    groups["scrambled"] = R.new_shops("scrambled", 12, with_world=True)
arms = R.arms()
extra = {"layer each (common setting) | layer refitted [68]": (R.net_layer("layer each (common setting)")[0], "layer each | layer refitted [68]"),
         "code each (random ways) | code fitted [6]": (R.net_code("code each (random ways)")[0], "code each | code fitted [6]")}
for name, (f, _, _) in arms.items():
    out["arms"][name] = {k: [[f(s, K, setting(name, K)) for K in K_LIST] for s in g] for k, g in groups.items()}
for name, (f, like) in extra.items():
    out["arms"][name] = {k: [[f(s, K, setting(like, K)) for K in K_LIST] for s in g] for k, g in groups.items()}
for k, g in groups.items():
    out["shops"][k] = [dict(name=s.name, tradition=int(s.tradition), style=None if s.style is None else int(s.style), rho=s.rho,
                            best_exam=s.best_exam, best_world=s.best_world, commonest=s.commonest,
                            closest_writing=s.closest, closest_together=s.closest_together,
                            writing=s.writing.tolist(), together=s.together.tolist()) for s in g]
out["past"] = [dict(name=p.name, tradition=int(p.tradition), style=int(p.style), rho=p.rho) for p in R.past]
out["timing"]["arms"] = time.process_time() - t0

# ---------------------------------------------------------------- who helps whom, closed forms (zero sorted bags)
CLOSEST = "counted table | started from the closest writing"
sm0, n00 = setting(CLOSEST, 0)
out["single_source_counted_K0"] = {k: [[R.counted(j)[0](s, 0, (sm0, n00)) for j in range(len(R.past))] for s in g] for k, g in groups.items()}
agree = []
for s in groups["B"]:
    a = [shops.agreeing_overlap(c, d, s.sup[0][:10], s.sup[1][:10]) for c, d in R.books]
    agree.append(int(np.argmax(a)))
out["closest_agreement_10_bags_B"] = agree

# ---------------------------------------------------------------- related or seen: the new shop's own unsorted notes
SELF = "counted table | started from all past, self-labelled notes"
ALLP = "counted table | started from all past"
g0 = setting(SELF, 0)
out["notes_dial"] = dict(notes=[0, 10, 20, 50, 200],
                         scores={k: [[R.counted("all", n)[0](s, 0, g0) for n in (0, 10, 20, 50, 200)] for s in groups[k]] for k in "BN"})

# eighteen new shops from loosely to closely following their tradition
seen_words = R.pooled.sum(0) > 0
LE = R.readers["layer each"]
rows = []
for i, r in enumerate(np.linspace(.15, 1.0, 18)):          # one shop at a time, to keep memory low
    s = R.prepare(R.chain.shop(i % 3, 500 + i, rho=float(r), label=f"t{i}"))
    mine = [j for j, p in enumerate(R.past) if p.tradition == s.tradition]
    without = R.pooled - R.past_counts[mine].sum(0)
    T = tables.counted_table(s.own[0], *setting(ALLP, 0)[:1], without, setting(ALLP, 0)[1])
    Ze = R._Z("layer each", s)[0]
    rows.append(dict(rho=s.rho, tradition=int(s.tradition), closeness=float(s.writing.max()),
                     covered=float(s.freq[seen_words].sum()),
                     counted=arms[ALLP][0](s, 0, setting(ALLP, 0)), self_labelled=arms[SELF][0](s, 0, g0),
                     network=R._acc(Ze, LE["start"], s.exam[1]),
                     counted_without_its_tradition=tables.table_accuracy(T, s.exam)))
out["rho_shops"] = rows

# sorted bags of the new shop's tradition in the past books: 2,000, 240 or 60, three rotations
AMOUNTS = (500, 60, 15)
dial = []
for rot in range(3):
    per = {g: AMOUNTS[(g + rot) % 3] for g in range(3)}
    R2 = room.Room(SEED, sizes=[per[p.tradition] for p in R.past])
    if "e5net" in FLAGS:
        rate, decay, steps = TRAIN["layer each"]
        R2.train("layer each", dict(rate=rate, decay=decay, steps=int(steps)))
    for g in range(3):
        for j, rho in enumerate((.25, .55, .90)):
            for rep in range(4):
                s = R2.prepare(R2.chain.shop(g, 600 + 10 * j + rep, rho=rho))
                row = dict(rotation=rot, tradition=g, bags=4 * per[g], rho=rho,
                           counted=R2.counted("all")[0](s, 0, setting(ALLP, 0)))
                if "e5net" in FLAGS:
                    row["network"] = R2._acc(R2._Z("layer each", s)[0], R2.readers["layer each"]["start"], s.exam[1])
                dial.append(row)
out["amount_dial"] = dial
out["timing"]["related_or_seen"] = time.process_time() - t0

# ---------------------------------------------------------------- who helps whom, trained on one past shop each
if "e4" in FLAGS:
    rate, decay, steps = TRAIN["one answer"]
    LAYER = "one answer | layer refitted [68]"
    one = {}
    for j in range(len(R.past)):
        name = R.train("one shop", dict(rate=rate, decay=decay, steps=int(steps)), tag=f" {j}", only=j)
        f = R.net_layer(name)[0]
        one[j] = {k: [[f(s, K, setting(LAYER, K)) for K in (0, 5, 20)] for s in groups[k]] for k in "BN"}
    out["single_source_network"] = dict(K=[0, 5, 20], scores=one)
    out["timing"]["e4"] = time.process_time() - t0

out["peak_memory_mb"] = room.peak_memory_mb()
out["processor_seconds"] = time.process_time() - t0
json.dump(out, open(f"runs/final_{SEED}.json", "w"))
print(f"world {SEED}: readers {out['timing']['readers']:.1f} s, arms at {out['timing']['arms']:.1f} s, all {out['processor_seconds']:.1f} s, peak memory {out['peak_memory_mb']:.0f} MB")
B = lambda a, i: float(np.mean([r[i] for r in out['arms'][a]['B']]))
print("set B, K=0 and K=10:", {a.split(' | ')[0][:14] + '|' + a.split(' | ')[1][:22]: (round(B(a, 0), 3), round(B(a, 3), 3)) for a in out['arms']})
