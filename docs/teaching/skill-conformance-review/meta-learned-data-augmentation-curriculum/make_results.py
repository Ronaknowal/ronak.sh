"""python -B make_results.py : writes the page's numbers from the result files, and the exact averages for the labs."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../../..")); CODE = os.path.join(ROOT, "public/learn-code/learned-data")
sys.dont_write_bytecode = True; sys.path.insert(0, CODE); import henhouse as h
def text():
    L = lambda n: json.load(open(os.path.join(CODE, f"{n}.json"))); cut = lambda v: {k: cut(x) for k, x in v.items()} if isinstance(v, dict) else [cut(x) for x in v] if isinstance(v, list) else round(v, 4) if isinstance(v, float) else v
    w, c, o, p = (L("results-" + n) for n in ("weights", "copies", "order", "past"))
    w = {k: ({"mean": v["mean"], "gaps": v["gaps"]} if isinstance(v, dict) and "gaps" in v else v) for k, v in w.items()}
    page = cut(dict(weights=w, copies=dict(mean=c["mean"], gaps=c["gaps"], curves=c["curves"]), order=dict(mean=o["mean"], gaps=o["gaps"]), past=p, before=L("settings-weights")))
    page["world"] = dict(xx=[[round(float(v), 9) for v in r] for r in h.XX], best=[round(float(v), 9) for v in h.BEST], floor=round(h.FLOOR, 10), average=round(h.AVERAGE, 3))
    return "// Written by make_results.py from public/learn-code/learned-data/results-*.json\nexport default " + json.dumps(page, ensure_ascii=False) + ";\n"
if __name__ == "__main__":
    open(os.path.join(ROOT, "src/learn/data/learned-data-results.js"), "w", encoding="utf8", newline="\n").write(text())
