"""Judge the lines fixed before the finals and merge every saved run into results.json.
    python judge.py [runs folder]      (default: runs)
Accuracies are on 2000 test examples per world; means over the ten final worlds 3101-3110 with a 95 %
t interval (t = 2.262 for 9 degrees of freedom); differences are paired by world; "settled" means the
interval excludes 0."""
import glob, json, os, sys
import numpy as np

sys.stdout.reconfigure(encoding="utf-8")
RUNS = sys.argv[1] if len(sys.argv) > 1 else "runs"
T975 = 2.262
WORLDS = list(range(3101, 3111))
fin = {w: json.load(open(os.path.join(RUNS, f"world_{w}.json"))) for w in WORLDS}
basic = json.load(open(os.path.join(RUNS, "basic.json")))
EP = basic["ep_chosen"]
est = {w: json.load(open(p)) for p in glob.glob(os.path.join(RUNS, "estimator_*.json")) for w in [json.load(open(p))["world"]]}
half = {json.load(open(p))["world"]: json.load(open(p)) for p in glob.glob(os.path.join(RUNS, "halfstep_*.json"))}
long_ = {json.load(open(p))["world"]: json.load(open(p)) for p in glob.glob(os.path.join(RUNS, "long_*.json"))}
settings = {}
for g in ("cheap", "ep1", "ep2", "exact"):
    settings.update(json.load(open(f"settings_{g}.json")))

ARMS = ["linear readout", "random features, 32", "random features, 1024", "pairwise rule", "limit", "backprop",
        "feedback alignment", "sign symmetry", "Kolen-Pollack", "feedback alignment, readout frozen",
        "backprop, readout frozen", "EP, one-sided", "EP, symmetric", "exact gradient"]
acc = {a: [fin[w]["acc"][a] for w in WORLDS] for a in ARMS}


def interval(v):
    v = np.asarray(v, float)
    m, s = v.mean(), v.std(ddof=1)
    return dict(mean=float(m), lo=float(m - T975 * s / np.sqrt(len(v))), hi=float(m + T975 * s / np.sqrt(len(v))), values=v.tolist())


summary = {a: interval(acc[a]) for a in ARMS}
train = {a: interval([fin[w]["train"][a] for w in WORLDS]) for a in ARMS if a in fin[WORLDS[0]]["train"]}
pairs = {"FA - random features 1024": ("feedback alignment", "random features, 1024"),
         "BP - FA": ("backprop", "feedback alignment"),
         "BP frozen - FA frozen": ("backprop, readout frozen", "feedback alignment, readout frozen"),
         "pairwise - BP": ("pairwise rule", "backprop"),
         "EP - random features 1024": (EP, "random features, 1024"),
         "EP - exact gradient": (EP, "exact gradient"),
         "EP one-sided - EP symmetric": ("EP, one-sided", "EP, symmetric"),
         "KP - FA": ("Kolen-Pollack", "feedback alignment"),
         "BP - SS": ("backprop", "sign symmetry"),
         "pairwise - EP": ("pairwise rule", EP)}
diff = {k: interval(np.array(acc[a]) - np.array(acc[b])) for k, (a, b) in pairs.items()}
settled = lambda d: d["lo"] > 0 or d["hi"] < 0

tr = {w: fin[w]["extra"]["feedback alignment"]["trace"] for w in WORLDS}
first10 = {w: float(np.mean(tr[w]["angle_batches"][:10])) for w in WORLDS}
last = {w: tr[w]["angle_epoch"][-1] for w in WORLDS}
skip = {w: fin[w]["extra"]["exact gradient"]["skip_share"] for w in WORLDS}
skip_max_epoch = {w: max(fin[w]["extra"]["exact gradient"]["skips_per_epoch"]) / 2000 for w in WORLDS}
weak = [w for w in WORLDS if skip_max_epoch[w] > 0.05]

lines = {}
lines["L1"] = summary["linear readout"]["lo"] >= 0.48 and summary["linear readout"]["hi"] <= 0.52
lines["L2"] = diff["FA - random features 1024"]["lo"] > 0 and diff["FA - random features 1024"]["mean"] >= 0.10
lines["L3"] = diff["BP - FA"]["hi"] < 0.03
lines["L4"] = max(acc["feedback alignment, readout frozen"]) <= 0.56 and diff["BP frozen - FA frozen"]["lo"] > 0 \
    and diff["BP frozen - FA frozen"]["mean"] >= 0.25
lines["L5"] = all(last[w] < 60 for w in WORLDS) and all(first10[w] > 70 for w in WORLDS)
lines["L6"] = diff["pairwise - BP"]["lo"] > 0
lines["L7"] = summary[EP]["mean"] >= 0.80 and diff["EP - random features 1024"]["lo"] > 0 and diff["EP - random features 1024"]["mean"] >= 0.08
lines["L8"] = "printed only"


def est_get(w, **kw):
    return next(q for q in est[w]["rows"] if all(q[a] == b for a, b in kw.items()))


if est:
    cos_sym = {w: est_get(w, free=2000, nudge=2000, symmetric=True, beta=0.01)["cos"] for w in est}
    ratio = {w: est_get(w, free=2000, nudge=2000, symmetric=False, beta=0.5)["rel"] /
             est_get(w, free=2000, nudge=2000, symmetric=False, beta=0.01)["rel"] for w in est}
    lines["L9"] = len(est) == 10 and all(cos_sym[w] >= 0.999 for w in est) and all(ratio[w] >= 5 for w in est)
else:
    cos_sym, ratio, lines["L9"] = {}, {}, None
lines["L10"] = (all(abs(half[w]["test_half"] - half[w]["test_finals"]) < 0.02 for w in half) if half else None)
sign = lambda v: (v > 0) - (v < 0)
if long_:
    ok = True
    for w, r in long_.items():
        a = r["acc"]
        pw = fin[w]["acc"]["pairwise rule"]
        ok &= sign(a["backprop"] - a["feedback alignment"]) == sign(acc["backprop"][w - 3101] - acc["feedback alignment"][w - 3101])
        ok &= sign(pw - a["backprop"]) == sign(acc["pairwise rule"][w - 3101] - acc["backprop"][w - 3101])
        ok &= sign(a[EP] - a["exact gradient"]) == sign(acc[EP][w - 3101] - acc["exact gradient"][w - 3101])
    lines["L11"] = bool(ok)
else:
    lines["L11"] = None

# Operation counts per training example (multiply-adds), sizes 20-32-2, counting rule in the README.
d, H, O = 20, 32, 2
S = {a: settings[a]["chosen"] for a in settings}
ops = {"backprop": d * H + H * O + O * H + d * H + H * O, "feedback alignment": d * H + H * O + O * H + d * H + H * O}
ops["Kolen-Pollack"] = ops["feedback alignment"] + H * O
per_step = 2 * H * O
ops["EP, one-sided"] = d * H + 40 * per_step + 10 * per_step + 2 * (d * H + H * O)
ops["EP, symmetric"] = d * H + 40 * per_step + 20 * per_step + 2 * (d * H + H * O)
ops["exact gradient (settling only; plus one linear solve of up to 34 unknowns)"] = d * H + 40 * per_step + d * H + 2 * H * O

shares = {}
for a in ("backprop", "feedback alignment", "sign symmetry", "Kolen-Pollack", "EP, one-sided", "EP, symmetric", "exact gradient"):
    shares[a] = float(np.mean([np.mean(fin[w]["extra"][a]["plane_share"]) for w in WORLDS]))
shares["untrained"] = float(np.mean([np.mean(fin[w]["extra"]["backprop"]["plane_share_start"]) for w in WORLDS]))

out = dict(worlds=WORLDS, ep_chosen=EP, summary=summary, train=train, diff=diff, lines=lines,
           alignment=dict(first10=first10, last_epoch=last), skips=dict(share=skip, max_epoch_share=skip_max_epoch, weak_worlds=weak),
           estimator=dict(cos_sym_001=cos_sym, ratio_05_to_001=ratio), ops=ops, plane_share=shares,
           class_share=[fin[w]["class_share_test"] for w in WORLDS],
           halfstep={w: dict(finals=r["test_finals"], half=r["test_half"]) for w, r in half.items()},
           long={w: r["acc"] for w, r in long_.items()},
           side_clip={w: fin[w]["acc"].get("exact gradient, norm-clipped, no skips") for w in WORLDS if "exact gradient, norm-clipped, no skips" in fin[w]["acc"]})
json.dump(out, open("judge.json", "w"), indent=1)

f3 = lambda v: f"{v:.3f}"
print(f"Ten final worlds {WORLDS[0]}-{WORLDS[-1]}, 2000 test examples each. EP variant chosen on the settings worlds: {EP}.")
for a in ARMS:
    s = summary[a]
    tr_ = f"  (train {f3(train[a]['mean'])})" if a in train else ""
    print(f"  {a:40s} {f3(s['mean'])}  [{f3(s['lo'])}, {f3(s['hi'])}]{tr_}")
print("Paired differences (mean, 95 % t interval):")
for k, dd in diff.items():
    print(f"  {k:32s} {dd['mean']:+.3f}  [{dd['lo']:+.3f}, {dd['hi']:+.3f}]  {'settled' if settled(dd) else 'not settled'}")
print("Alignment angle, FA vs backprop: first 10 minibatches", {w: round(v, 1) for w, v in first10.items()})
print("  last epoch", {w: round(v, 1) for w, v in last.items()})
print("Guarded exact gradient, share of examples skipped over training:", {w: round(v, 4) for w, v in skip.items()})
print("  largest share in one epoch:", {w: round(v, 4) for w, v in skip_max_epoch.items()}, "; weak reference (> 5 % in an epoch):", weak or "none")
if out["side_clip"]:
    print("Side run, exact gradient never skipped, norm clipped to 1:", out["side_clip"])
if est:
    print("Estimator (L9): symmetric beta 0.01 cosine", {w: round(v, 5) for w, v in cos_sym.items()})
    print("  one-sided relative error, beta 0.5 over beta 0.01:", {w: round(v, 1) for w, v in ratio.items()})
if half:
    print("Half settling step (L10):", {w: (round(r["test_finals"], 4), round(r["test_half"], 4)) for w, r in half.items()})
if long_:
    print("Three times the training (L11):", {w: {k: round(v, 4) for k, v in r["acc"].items()} for w, r in long_.items()})
print("Operation counts per training example:", ops)
print("Hidden weight share in the plane of u1, u2:", {k: round(v, 3) for k, v in shares.items()})
for k in ("L1", "L2", "L3", "L4", "L5", "L6", "L7", "L8", "L9", "L10", "L11"):
    v = lines[k]
    print(f"{k}: {'passed' if v is True else 'failed' if v is False else v if isinstance(v, str) else 'not run'}")
