"""python -B make_results.py : table of the fold for the lab, from two_rates.py (NumPy, under a minute)."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
sys.path.insert(0, os.path.join(ROOT, "public/learn-code/ssl-theory"))
import two_rates as t
rows = [round(t.correlation(t.distance, r / 100), 4) for r in range(50, 100)]
open(os.path.join(ROOT, "src/learn/data/ssl-theory-results.js"), "w", encoding="utf8", newline="\n").write(
    "// Written by make_results.py from public/learn-code/ssl-theory/two_rates.py. Do not edit.\n"
    "// Correlation between partners of the bell-shaped distance from the middle, for r1 = 0.50, 0.51, ... 0.99.\n"
    f"export const DISTANCE = {rows};\n")
print(rows[40], len(rows))
