"""python results.py : prints every number behind the page from final_*.json, rivals.json and longer_*.json. NumPy only."""
import json, os
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); J = lambda f: json.load(open(os.path.join(HERE, f))); S, V = J("settings.json"), J("rivals.json")
T = {10: 2.2622, 600: 1.9639}                # 97.5% points of Student's t with 9 and 599 degrees of freedom
ARMS = ["maml", "anil", "head", "block", "blockpos", "sgd"]


def interval(d): d = np.asarray(d); w = T[len(d)] * d.std(ddof=1) / len(d) ** .5; return f"{d.mean():.3f} ({d.mean() - w:.3f} to {d.mean() + w:.3f})"


def difference(a, b): return f"over runs {interval(np.subtract(a['runs'], b['runs']))}, over pools {interval(np.subtract(a['pools'], b['pools']))}, runs above 0: {int((np.subtract(a['runs'], b['runs']) > 0).sum())} of {len(a['runs'])}"


if __name__ == "__main__":
    for region in ("same", "own"):
        F = J(f"final_{region}.json"); best = lambda a: F[f"{a}@{S[region][a]['first']:g}"]; m = lambda d: f"{np.mean(d['runs']):.3f}"
        print(f"== {region} clock, 600 new pools, ten runs"); print(f"{'':14s} no step  one step  ten steps  head solved   (most errors above 25 in one cell: {max(d['capped'] for a in ARMS for k, d in best(a).items() if isinstance(d, dict) and 'capped' in d)} of 6000)")
        for a in ARMS: print(f"{a:14s} {m(best(a)['before'])}    {m(best(a)['one'])}     {m(best(a)['ten'])}      {m(best(a)['solved'])}     runs, one step: " + " ".join(f"{v:.3f}" for v in best(a)["one"]["runs"]) + f"   steps x{S[region][a]['first']:g}")
        for a in ARMS: print(f"  at first step .03: {a:9s} {m(F[a + '@0.03']['one'])}  {m(F[a + '@0.03']['ten'])}")
        print(f"ridge          one solve {m(F['ridge']['one'])}   runs " + " ".join(f"{v:.3f}" for v in F["ridge"]["one"]["runs"])); print(f"joint          {m(F['joint']['before'])}    {m(F['joint']['one'])}     {m(F['joint']['ten'])}")
        for k, v in V[region].items(): print(f"{k:16s} " + (f"{np.mean(v['runs']):.3f}   runs {min(v['runs']):.3f} to {max(v['runs']):.3f}" if "runs" in v else f"{np.mean(v):.3f}" if isinstance(v, list) else f"{v['mean']:.3f}, median {v['median']:.5f}"))
        for when in ("one", "ten"):
            for a, b in (("anil", "head"), ("head", "block"), ("anil", "block"), ("block", "sgd"), ("blockpos", "block"), ("anil", "maml")): print(f"  {when} step(s): {a} - {b}: {difference(best(a)[when], best(b)[when])}")
            if when == "one":
                for a, b in (("anil", "head"), ("head", "block"), ("block", "sgd"), ("blockpos", "block"), ("anil", "maml")): print(f"  one step, both at first step .03: {a} - {b}: {difference(F[a + '@0.03'][when], F[b + '@0.03'][when])}")
        for a in ("sgd", "block", "head", "maml"): print(f"  one step: {a} - ridge head in training: {difference(best(a)['one'], F['ridge']['one'])}")
        for a in ("head", "block", "sgd"): print(f"  ten steps {a} - ridge head in training (one solve): {difference(best(a)['ten'], F['ridge']['one'])}")
        print("  ridge head in training - learned curves:", difference(F["ridge"]["one"], V[region]["curves 100000"]))
        print("  one step taken apart:  start / whole / only the body's move / only the head's move / body move of another pool | similarity own, swapped | output changed by the body's move, spread of the start's output")
        for a in ARMS + ["untrained"]:
            d = F["untrained"] if a == "untrained" else best(a); print(f"  {a:10s} " + " / ".join(m(d[k]) for k in ("start", "full", "only body", "only head", "swapped body")) + f" | {np.mean(d['similarity']['own']):.3f}, {np.mean(d['similarity']['swapped']):.3f} | {np.mean(d['output']['changed_by_body']):.3f}, {np.mean(d['output']['spread_of_start']):.3f}")
        print(f"  MAML, body frozen, steps stretched anew x{S[region]['maml']['frozen']}: {m(best('maml')['frozen'])}")
        for a in ("head", "block", "blockpos"): print(f"  learned steps of {a}, mean of ten runs [runs below zero]: " + "  ".join(f"{n} {np.mean(s[0]):.3f} [{int((np.array(s[0]) < 0).sum())}]" for n, s in zip(("W1", "b1", "W2", "b2", "W3", "b3"), best(a)["steps"])))
        print("  Meta-SGD, share of steps below zero: " + "  ".join(f"{n} {np.mean(s[1]):.2f}" for n, s in zip(("W1", "b1", "W2", "b2", "W3", "b3"), best("sgd")["steps"])))
        if os.path.exists(os.path.join(HERE, f"longer_{region}.json")):
            short = J(f"settings_{region}.json")["steps"]; long = J(f"longer_{region}.json"); g = long["stretch"]; print("  check of direction, validation pools, three runs: 4,000 -> 8,000 outer steps, one step")
            for r in long["steps"]:
                i = g.index(S[region][r["arm"]]["one"]); j = g.index(S[region][r["arm"]]["ten"]); q = next(x for x in short if x["arm"] == r["arm"] and x["first"] == r["first"]); print(f"    {r['arm']:9s} {np.mean(q['one'][i]):.3f} -> {np.mean(r['one'][i]):.3f} (runs {' '.join(f'{v:.3f}' for v in r['one'][i])}); ten steps {np.mean(q['ten'][j]):.3f} -> {np.mean(r['ten'][j]):.3f}")
