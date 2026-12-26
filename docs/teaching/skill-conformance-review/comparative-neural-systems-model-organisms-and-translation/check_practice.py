"""Work out the practice answers of the lesson once, the way the hints say (record only; not shipped).

1. Force-generation coefficient 17.6 at both ends of its interval (x/ 1.4): totals at 25 g and 70 kg.
2. Lever arm of mouse + cat and of mouse + cat + each third species.
5. The preparation scatter at which the corrected dish equals the primate-step line (lineage kind,
   zeta = 0.05), from formula 4.4 with the page's printed factor.
"""
import json
import math
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
sys.stdout.reconfigure(encoding="utf-8")

TABLE = [(0.6, 0), (5.3, 0.30), (0.7, 0), (0.9, 0), (4.3, 0.21), (17.6, 0.20)]


def total(M, force_coef):
    return sum((force_coef if i == 5 else a) * M ** b for i, (a, b) in enumerate(TABLE))


print("1. force-generation coefficient at its interval ends")
for coef in (17.6 / 1.4, 17.6, 17.6 * 1.4):
    m, h = total(0.025, coef), total(70, coef)
    print(f"   coefficient {coef:6.2f}: 25 g {m:6.2f} ms, 70 kg {h:6.2f} ms, factor {h / m:.3f}")

print("2. lever arms (person 70 kg)")
X = {"mouse": 0.025, "rat": 0.3, "marmoset": 0.35, "cat": 4.0, "macaque": 7.0, "dog": 25.0}


def lever(names):
    x = [math.log10(X[n]) for n in names]
    xm = sum(x) / len(x)
    return 1 / len(x) + (math.log10(70) - xm) ** 2 / sum((v - xm) ** 2 for v in x)


print(f"   mouse + cat: {lever(['mouse', 'cat']):.3f}")
for third in ["rat", "marmoset", "macaque", "dog"]:
    print(f"   mouse + cat + {third}: {lever(['mouse', 'cat', third]):.3f}")

print("5. corrected dish against the primate step")
text = (ROOT / "src/learn/data/comparative-results.js").read_text(encoding="utf-8")
table = json.loads(text.split("export const table = ")[1].split(";\n")[0])
step = table["0.05"]["lineage"]["mouse+dog+macaque | line + primate step"]
printed = round(step, 2)
se2 = 0.10 ** 2 / 8
target = math.log10(printed) / 0.6744897501960817
z = math.sqrt((target ** 2 - 3 * se2) / 2)
print(f"   step factor printed {printed:.2f} (unrounded {step:.4f}); equal at zeta_prep = {z:.4f}")
