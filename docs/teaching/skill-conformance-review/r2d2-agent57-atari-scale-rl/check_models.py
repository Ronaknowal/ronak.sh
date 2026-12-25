"""python -B check_models.py : the page's models against the Python programs, over all lab states."""
import json, os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "../../../../public/learn-code/atari-scale"))
sys.stdout, keep = open(os.devnull, "w", encoding="utf8"), sys.stdout
import compress, memory, nights, scores
sys.stdout = keep
o = json.loads(subprocess.run(["node", os.path.join(HERE, "lab_states.mjs")], capture_output=True, text=True, check=True).stdout)
old = {"none": lambda c: (c, 1), "small": lambda c: (c - .01, 1 / 1.1), "sign": lambda c: (c, -1)}
for s in o["memory"]:
    c, l = s["carry"], s["lead"]
    for k in ("zero", "stored"):
        assert np.isclose(s[k], memory.mean_error(k, old[s["change"]](c), (c, 1), l), atol=1e-7), s      # sqrt of a rounded zero
    for a, b in s["gaps"]:
        assert np.isclose(b, a * c ** l, atol=1e-9), s                                     # the drawn lines close by carry^l
print("memory lab:", len(o["memory"]), "states agree")
for x, y, back in o["coin"]:
    assert np.isclose(y, compress.compress(x)) and np.isclose(back, x, atol=1e-6)
f = o["family"]
assert f[0]["c"] == 0 and f[31]["c"] == .3 and np.isclose(f[0]["gamma"], .997) and np.isclose(f[31]["gamma"], .99)
print("weights below 0.011:", sum(p["c"] < .011 for p in f), "above 0.29:", sum(p["c"] > .29 for p in f))
for kind, walks in o["walks"].items():
    seen = set()
    for w in walks:
        assert len(w) == 9 and w[0] == 0 and all(a == b or b in nights.doors[a] for a, b in zip(w, w[1:]))
        seen |= set(w)
    print(kind, "nights", len(walks), "rooms ever", len(seen))
a, m = scores.normalised("agent57"), scores.normalised("muzero")
assert np.allclose([g["agent57"] for g in o["games"]], a, atol=1e-4) and np.allclose([g["muzero"] for g in o["games"]], m, atol=1e-4)
f = dict(mean=lambda x, c: x.mean(), median=lambda x, c: np.median(x), middle=lambda x, c: np.sort(x)[14:43].mean(), capped=lambda x, c: np.clip(x, 0, c).mean())
flips = []
for r in o["rank"]:
    x, y = f[r["how"]](a, r["cap"]), f[r["how"]](m, r["cap"])
    assert np.isclose(x, r["agent57"], atol=1e-3) and np.isclose(y, r["muzero"], atol=1e-3)
    if r["how"] == "capped":
        flips.append((x > y, r["cap"]))
print("ranking lab:", len(o["rank"]), "states agree; Agent57 first up to cap", round(max(c for w, c in flips if w)), "MuZero first from", round(min(c for w, c in flips if not w)))
