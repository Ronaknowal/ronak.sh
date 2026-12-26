"""python -B make_photos.py : writes src/learn/data/masked-autoencoders-photos.js, three photographs of 112 x 112 grey pixels."""
import base64, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "../../../..")
sys.path.insert(0, os.path.join(ROOT, "public/learn-code/masked-autoencoders"))
from blending import photographs
p = photographs(112)
with open(os.path.join(ROOT, "src/learn/data/masked-autoencoders-photos.js"), "w", encoding="utf8", newline="\n") as f:
    f.write("// Written by make_photos.py. One byte for each pixel, row by row, 112 x 112, in base64. From scikit-image:\n"
            "// coffee, CC0, Rachel Michetti; astronaut Eileen Collins, NASA, public domain; brick, CC0Textures, CC0.\n")
    for n in ("coffee", "astronaut", "brick"):
        f.write(f"export const {n} = '{base64.b64encode(np.round(p[n] * 255).clip(0, 255).astype('u1').tobytes()).decode()}';\n")
