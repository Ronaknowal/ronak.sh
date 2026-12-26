"""python -B make_signs.py : the drawings on the page. Signs 0 to 14 are past signs of world 490, 15 to 19 new ones; 8 writers."""
import base64
import json
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "../../../..")
sys.path.insert(0, os.path.join(ROOT, "public/learn-code/episodic"))
from glyphs import make_glyphs  # noqa: E402

world = make_glyphs(490)
numbers = [20 * s + (7 * s) % 20 for s in range(15)] + [20 * s + 3 for s in range(18, 22)] + [20 * 21 + 11]
ink = np.round(world.images[numbers, :8] / 17).astype(np.uint8).reshape(-1, 400)
packed = (ink[:, ::2] * 16 + ink[:, 1::2]).tobytes()
value = {"signs": 20, "writers": 8, "world": 490, "numbers": numbers, "ink": base64.b64encode(packed).decode()}
with open(os.path.join(ROOT, "src/learn/data/episodic-signs.js"), "w", encoding="utf8", newline="\n") as f:
    f.write("// Written by make_signs.py from glyphs.py. Do not edit by hand.\nexport default " + json.dumps(value, separators=(",", ":")) + ";\n")
print(len(packed), "bytes")
