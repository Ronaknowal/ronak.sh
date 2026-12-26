"""python -B check_model.py <file written by check_model.mjs> : both labs against the programs of the lesson."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../../public/learn-code/implicit-maml"))
import goats, meadows
d = json.load(open(sys.argv[1])); worst = 0; said = {"arrived": 0, "on the way, slopes agree": 0, "arrived, slopes differ": 0, "on the way": 0}; early = []
for s in d["pegs"]:
    h, f = 1e-4, lambda p: goats.after_walk(p, s["rope"], s["steps"])
    at = f(s["peg"]); moved = (f(s["peg"] + h) - f(s["peg"] - h)) / (2 * h); left = at - goats.WANTED
    far = np.abs(at - goats.evening(s["peg"], s["rope"])).max(); gap = abs(s["walk"] - s["formula"])
    # the lab's sentence: "arrived" only if the places are within half a centimetre AND the two printed slopes are the same
    same = "%.3f" % s["walk"] == "%.3f" % s["formula"]
    kind = ("arrived" if same else "arrived, slopes differ") if far < .005 else ("on the way, slopes agree" if same else "on the way")
    said[kind] += 1; text = s["says"]["text"]
    assert s["says"]["kind"] == kind, (s["peg"], s["rope"], s["steps"], kind, s["says"])
    assert ("still on their way" in text) == kind.startswith("on the way") and not ("still on their way" in text and "0.000 m" in text), text
    if same and far >= .005: early.append((s["peg"], s["rope"], s["steps"], round(float(far), 3)))
    for a, b in ((s["far"], far), (s["at"], at), (s["walkShare"], moved), (s["share"], goats.share(s["rope"])), (s["walk"], np.mean(moved * left)), (s["formula"], np.mean(goats.share(s["rope"]) * left))):
        worst = max(worst, np.abs(np.array(a) - b).max())
names = {"open": "open field", "ditch": "ditch at 7", "fence": "fence at 7"}
right, wrong = {}, {}
for s in d["meadows"]:
    k, peg = s["kind"], s["peg"]
    if k in names:
        end = meadows.end(meadows.MEADOWS[names[k]], peg); true = meadows.end(meadows.MEADOWS[names[k]], peg + .25) - end, end - meadows.end(meadows.MEADOWS[names[k]], peg - .25)
        assert abs(end - s["end"]) < 2e-5 and abs(true[1] / .25 - s["true"][0]) < 1e-3 and abs(true[0] / .25 - s["true"][1]) < 1e-3, (s, end, true)
    else:
        rope = {"soft": .25, "stiff": 2.}[k]; end = meadows.walk(peg, rope, 6000)
        assert abs(end - s["end"]) < 1e-6 and abs(s["formula"] - s["true"][0]) < 1e-3, (s, end)
    (right if abs(s["formula"] - s["true"][1]) < .005 and abs(s["formula"] - s["true"][0]) < .005 else wrong).setdefault(k, []).append(peg)
print("peg lab: largest difference %.1e" % worst); assert worst < 1e-6
assert list(said.values()) == [183, 4, 48, 563], said
print("peg lab says:", said, "; slopes agree while a goat is still away at (peg, rope, steps, metres):", early)
print("meadow lab agrees; formula wrong or at a border for the pegs", {k: (min(v), max(v)) for k, v in wrong.items()})
