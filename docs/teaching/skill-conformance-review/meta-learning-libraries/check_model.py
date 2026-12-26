"""python -B check_model.py <file of check_model.mjs> : the lab states against the lesson's PyTorch program."""
import json, os, sys, time
begin = time.perf_counter()
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../../public/learn-code/meta-libs"))
from programs import half, kitchen, outer_step
data, worst = json.load(open(sys.argv[1])), 0
names = {"right": "right", "unrecorded": "no create_graph", "overwritten": "written into the start", "backward": "inner .backward()", "trial": "scored on the trial", "both": "adapts on both"}
for s in data["links"]:
    net, tasks = kitchen(s["wall"])
    loss, slope, _ = outer_step(net, tasks, names[s["m"]], alpha=.1, steps=1, miss=half)
    worst = max(worst, abs(loss - s["miss"]), abs(slope.item() - s["slope"]), abs(net.weight.item() - s["after"]))
for s in data["mem"]:
    farms = ((2, 2, 8), (1, 2, 5))
    net, tasks = kitchen(6, farms if s["first"] == "sour" else farms[::-1])
    slope = outer_step(net, tasks, "momentum carried" if s["shared"] else "momentum fresh", alpha=.1, steps=2, momentum=s["p"], miss=half)[1].item()
    worst = max(worst, abs(slope - s["slope"]))
print(len(data["links"]) + len(data["mem"]), "states, largest difference", worst)
assert worst < 1e-10
answers = {.405, 1.35, .495, 2.16, 21, 19.65}
shown = [round(abs(v), 2) for s in data["links"] for v in (s["slope"], s["miss"])] + [round(abs(s["slope"]), 2) for s in data["mem"]]
print("practice answers among the lab readouts:", [(a, shown.count(round(a, 2))) for a in sorted(answers)])
print(f"seconds {time.perf_counter() - begin:.1f}")
