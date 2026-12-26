"""python -B make_signs.py : drawings printed on the page -> src/learn/data/prototypes-signs.js. World 1090, validation signs."""
import base64
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "../../../..")
sys.path.insert(0, os.path.join(ROOT, "public/learn-code/prototypes"))
import words
from glyphs import make_glyphs

SEED, TOLD, LETTERS, WRITERS = 1090, [364, 381, 402], [[366, 387], [410, 423]], [0, 3, 7, 11]
world = make_glyphs(SEED)
points, used = words.pen_strokes(SEED)
sketch = words.drawn_from_words(points, used).reshape(-1, 20, 20) * 255
pictures, told, letters = [], [], []
def add(picture):
    pictures.append(np.asarray(picture)); return len(pictures) - 1
for s in TOLD:
    told.append({"words": words.say(points, used, s), "sketch": add(sketch[s]), "drawings": [add(world.images[s, w]) for w in WRITERS[:3]]})
for pair in LETTERS:
    letters.append([[add(world.images[s, w]) for w in WRITERS] for s in pair])
ink = np.round(np.stack(pictures).astype(float) / 17).astype(np.uint8).reshape(-1, 2)
data = base64.b64encode((ink[:, 0] * 16 + ink[:, 1]).astype(np.uint8).tobytes()).decode()
import json
with open(os.path.join(ROOT, "src/learn/data/prototypes-signs.js"), "w", encoding="utf8", newline="\n") as f:
    f.write("// Written by make_signs.py from glyphs.py, world 1090. 20 x 20 pixels, 4 bits each.\nexport default " + json.dumps({"told": told, "letters": letters, "ink": data}) + ";\n")
for t in told: print(t["words"])
