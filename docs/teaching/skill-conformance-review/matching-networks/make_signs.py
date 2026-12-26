"""python -B make_signs.py : the drawings on the page, from tuning world 990.

Row 0 and 1: two signs that share one name, by 4 writers. Row 2: the pixel average of the two rows
together (column 0). Row 3: a sign of another class, by the same writers.
"""
import base64
import json
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "../../../..")
sys.path.insert(0, os.path.join(ROOT, "public/learn-code/matching"))
from glyphs import make_glyphs  # noqa: E402

numbers = [365, 402, 423]
world = make_glyphs(990)
one, two, other = (world.images[n, :4].astype(float) for n in numbers)
average = np.repeat(np.concatenate([one, two]).mean(0)[None], 4, 0)
ink = np.round(np.stack([one, two, average, other]) / 17).astype(np.uint8).reshape(-1, 400)
packed = (ink[:, ::2] * 16 + ink[:, 1::2]).tobytes()
value = {"signs": 4, "writers": 4, "world": 990, "numbers": numbers, "ink": base64.b64encode(packed).decode()}
with open(os.path.join(ROOT, "src/learn/data/matching-signs.js"), "w", encoding="utf8", newline="\n") as f:
    f.write("// Written by make_signs.py from glyphs.py. Do not edit by hand.\nexport default " + json.dumps(value, separators=(",", ":")) + ";\n")
for a in ink[[0, 4, 8, 12]]:
    print("\n".join("".join(" .:+#"[min(4, v // 3)] for v in r) for r in a.reshape(20, 20)), "\n")
