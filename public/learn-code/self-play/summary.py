"""The numbers of section 8 from runs.json. No training. A folder runs/, written by learn_from_days.py, is gathered first."""
import glob, json, os
import numpy as np
from posts import share

EVEN_DRAW, SUCCESS = 6 / 21, 0.15
STARTS, WHOM = ["fresh", "carried"], ["present", "half", "all"]


def middle(x):
    """Interquartile mean: the average without the lowest and the highest quarter of the runs."""
    x = np.sort(x, -1); q = x.shape[-1] // 4
    return x[..., q:x.shape[-1] - q].mean(-1)


def gather():
    """All files of runs/ in one: tuning runs begin at seed 200, final runs at seed 1000."""
    rows = [json.load(open(f)) for f in sorted(glob.glob("runs/*.json"))]
    out = {"tuning": {}, "final": {}}
    for r in rows:
        arm = f"{r['start']}-{r['whom']}"
        if r["first"] == 200: out["tuning"].setdefault(arm, {})[f"{r['step']:g}"] = r["average"]
        else: out["final"][arm] = {k: r[k] for k in ("step", "first", "average", "last", "beats")}
    json.dump(out, open("runs.json", "w"))


if __name__ == "__main__":
    if os.path.isdir("runs"): gather()
    runs = json.load(open("runs.json")); rng = np.random.default_rng(0)
    arms = {(s, w): runs["final"][f"{s}-{w}"] for s in STARTS for w in WHOM}
    value = {a: np.array(r["average"]) for a, r in arms.items()}
    again = {a: middle(v[rng.integers(0, len(v), (10000, len(v)))]) for a, v in value.items()}
    span = lambda draws: np.percentile(draws, [2.5, 97.5])
    print("Tuning, mean gap of the average self over 20 other seeds:")
    grid = sorted({float(k) for t in runs["tuning"].values() for k in t}); print("  step".ljust(20) + "".join(f"{g:>7g}" for g in grid))
    for arm, t in runs["tuning"].items():
        score = {float(k): np.mean(v) for k, v in t.items()}; chosen = min(score, key=score.get)
        assert chosen == runs["final"][arm]["step"], (arm, chosen)
        print(f"  {arm:18s}" + "".join(f"{score[g]:7.3f}" for g in grid) + f"   chosen {chosen:g}")
    print(f"Gap of the average self, 100 runs each. Floor, the even draw: {EVEN_DRAW:.3f}")
    print("start    opponents  step   middle mean (95% interval)  0.15 or less (95% interval)  lowest highest | last self  beats the one before")
    table = []
    for a, v in value.items():
        lo, hi = span(again[a]); r = arms[a]; ok = int((v <= SUCCESS).sum())
        print(f"{a[0]:8s} {a[1]:9s} {r['step']:5g}   {middle(v):.3f} ({lo:.3f} to {hi:.3f})      {share(ok, len(v)):28s}  {v.min():.3f}  {v.max():.3f}  | {middle(np.array(r['last'])):.3f}      {np.mean(r['beats']):.0%}")
        table.append(dict(arm="-".join(a), step=r["step"], iqm=float(middle(v)), lo=lo, hi=hi, ok=ok, share=share(ok, len(v)), last=float(middle(np.array(r["last"])))))
    everyone = np.concatenate(list(value.values()))
    print("Runs whose average self is better than the even draw:", share(int((everyone < EVEN_DRAW).sum()), len(everyone)))
    def difference(label, plus, minus):
        point = np.mean([middle(value[a]) for a in plus]) - np.mean([middle(value[a]) for a in minus])
        lo, hi = span(np.mean([again[a] for a in plus], 0) - np.mean([again[a] for a in minus], 0))
        print(f"  {label:42s}{point:+.3f} (95% interval {lo:+.3f} to {hi:+.3f})")
    print("Differences in the gap; below 0 the first one is ahead:")
    difference("fresh - carried, over three opponents", [("fresh", w) for w in WHOM], [("carried", w) for w in WHOM])
    for w in WHOM: difference(f"  fresh - carried, opponents: {w}", [("fresh", w)], [("carried", w)])
    for w in ("all", "half"):
        difference(f"{w} - present, over both starts", [(s, w) for s in STARTS], [(s, "present") for s in STARTS])
        for s in STARTS: difference(f"  {w} - present, {s}", [(s, w)], [(s, "present")])
    json.dump(table, open("summary.json", "w"))
