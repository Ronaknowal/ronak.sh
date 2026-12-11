"""Practice leak check: answer values and setup phrases must not appear in the lesson body
(drawings included), any reachable lab state, or any programme, output or data file.
Run after check.cjs ... sweepall (which writes body-1280.txt and states-1280.json):
    python -B leak.py
"""
import json
import pathlib
import re

HERE = pathlib.Path(__file__).parent
BUNDLE = HERE.parents[4] / "public" / "learn-code" / "caching-strategies"

ANSWERS = {
    "1 IT help desk": ["148.72", "53.5%", "192.40", "43.68", "2,100", "0.99896", "$2.50", "57,200", "16,800", "7,200", "74,000", "help desk", "0.0026"],
    "2 threshold table": ["$1.10", "3.80", "15.60", "travel-insurance", "0.97 gives 40", "260 hits"],
    "3 spikes": ["49 model calls", "0.135", "1,800 s", "12 requests per second", "1 + 12"],
    "4 memory": ["16.06", "0.839", "8.179", "25.08", "0.84 GB", "8.18 GB", "0.34 GB", "25.08 GB", "6,400", "2,600", "3,216", "0.64 GB", "200,000 entries", "768-dimensional"],
    "5 key bug": ["sha256(model_name", "14 days", "opening hours", "v9"],
    "6 32B model": ["1.61 GB", "1.591 s", "1.59 s", "0.431", "0.43 s", "3.7 times", "12,300", "30 Gb/s link", "8.1 Gb/s", "16.2 Gb/s", "64 layers", "32-billion"],
    "7 XFetch store": ["16.9 s", "1,121", "1,194", "28,678", "seed 4", "120 s TTL"],
}

texts = {}
for name in ("body-1280.txt",):
    texts[name] = (HERE / name).read_text(encoding="utf-8")
texts["lab states"] = " ".join(json.loads((HERE / "states-1280.json").read_text(encoding="utf-8")))
for f in BUNDLE.iterdir():
    if f.is_file():
        texts[f.name] = f.read_text(encoding="utf-8")

hits = []
for task, needles in ANSWERS.items():
    for n in needles:
        for where, t in texts.items():
            if re.search(r"(?<![\d.,])" + re.escape(n) + r"(?![\d])", t):
                hits.append((task, n, where))
print(f"{sum(len(v) for v in ANSWERS.values())} answer and setup strings, {len(texts)} sources, "
      f"{len(json.loads((HERE / 'states-1280.json').read_text(encoding='utf-8')))} lab states")
for h in hits:
    print("FOUND", h)
print("leaks:", len(hits))
json.dump({"hits": hits}, open(HERE / "leak.json", "w"), indent=1)

# Every readout string the fetch lab can print (same rounding as CachingStrategiesLabs.jsx),
# computed directly so no state can be missed by the browser sweep.
def sec(v):
    return f"{v * 1000:.0f} ms" if v < 0.1 else f"{v:.2f} s"


lab = set()
for layers, params in ((32, 8.03e9), (80, 70.6e9)):
    b = 2 * layers * 8 * 128 * 2
    for bw in (5, 10, 25, 50, 100, 200, 400):
        for t in range(1000, 33000, 1000):
            rec, fet = 2 * params * t / (989.5e12 * 0.5), 0.001 + b * t / (bw * 1e9 / 8)
            lab |= {sec(rec), sec(fet), f"{b * t / 1e9:.2f} GB", f"{rec / 1:.2f}", f"{fet:.2f}"}
direct = [(task, n) for task, needles in ANSWERS.items() for n in needles if n in lab]
print(f"fetch-lab readout strings computed: {len(lab)}; answer strings among them: {direct}")
