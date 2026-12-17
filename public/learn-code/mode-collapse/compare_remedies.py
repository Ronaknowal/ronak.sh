"""Summarise saved ring runs, one row per method and one column per seed.

Usage:  python compare_remedies.py runs/            (the folder train_ring.py saved into)
        python compare_remedies.py runs/ --export results.json

Every run had the same budget: 6,000 discriminator steps and 6,000 generator steps on batches of
128, with Adam (beta1 = 0.5). Coverage is measured on 2,000 samples from the same fixed noise.
"""
import glob
import json
import os
import sys

ORDER = ["plain", "unrolled", "minibatch", "r1", "spectral", "two-rates"]
folder = sys.argv[1]
runs = [json.load(open(f)) for f in sorted(glob.glob(os.path.join(folder, "*.json")))]


def label(r):
    """The method, plus its setting when a folder holds several settings of one method."""
    if r["method"] == "r1":
        return f"r1 gamma {r['gamma']:g}"
    if r["method"] == "two-rates":
        return f"two-rates G {r['lr']:g} D {r['d_lr']:g}"
    return r["method"]


labels = sorted({label(r) for r in runs}, key=lambda l: (ORDER.index(l.split()[0]), l))
by_method = {l: sorted([r for r in runs if label(r) == l], key=lambda r: r["seed"]) for l in labels}
ORDER = labels


def late_mean(history):
    """Average modes covered over the checkpoints from step 4,000 to 6,000 (nine of them)."""
    late = [h["covered"] for h in history if h["step"] >= 4000]
    return sum(late) / len(late)


print("modes covered at step 6000 (of 8), one number per seed, then the mean")
for m in ORDER:
    rs = by_method[m]
    if not rs:
        continue
    finals = [r["history"][-1]["covered"] for r in rs]
    seeds = " ".join(str(r["seed"]) for r in rs)
    print(f"  {m:28s} seeds {seeds:12s} {finals}  mean {sum(finals) / len(finals):.1f}")

print("\nmodes covered averaged over steps 4000-6000, per seed (smooths out one lucky checkpoint)")
for m in ORDER:
    rs = by_method[m]
    if rs:
        vals = [late_mean(r["history"]) for r in rs]
        print(f"  {m:28s} " + " ".join(f"{v:4.1f}" for v in vals) + f"   range {min(vals):.1f} to {max(vals):.1f}")

print("\nshare of good samples at step 6000, per seed")
for m in ORDER:
    rs = by_method[m]
    if rs:
        shares = [r["history"][-1]["good_share"] for r in rs]
        print(f"  {m:28s} " + " ".join(f"{s:.2f}" for s in shares))

print("\nseconds per run on this CPU (several runs shared the machine, so timings vary)")
for m in ORDER:
    rs = by_method[m]
    if rs:
        secs = [r["seconds"] for r in rs]
        print(f"  {m:28s} {min(secs):.0f} to {max(secs):.0f}")

if "--export" in sys.argv:
    out = sys.argv[sys.argv.index("--export") + 1]
    compact = {m: [{"seed": r["seed"], "seconds": r["seconds"],
                    "covered": [h["covered"] for h in r["history"]],
                    "good": [h["good_share"] for h in r["history"]],
                    "loss_d": [h["loss_d"] for h in r["history"]],
                    "loss_g": [h["loss_g"] for h in r["history"]],
                    "final": r["history"][-1]["samples"]} for r in by_method[m]] for m in ORDER}
    with open(out, "w") as f:
        json.dump(compact, f, separators=(",", ":"))
    print(f"\nwrote {out}")
