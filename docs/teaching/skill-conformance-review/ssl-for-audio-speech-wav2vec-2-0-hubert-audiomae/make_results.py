"""python -B make_results.py : writes src/learn/data/ssl-audio-results.js from public runs/ and from tapes made here. NumPy only."""
import base64, json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../../..")); CODE = os.path.join(ROOT, "public/learn-code/ssl-audio")
sys.path.insert(0, CODE); sys.dont_write_bytecode = True
import tapes, prepare
grey = lambda x: base64.b64encode(np.round((np.clip(x, -1.8, 2.4) + 1.8) / 4.2 * 255).astype("u1").T[::-1].tobytes()).decode()   # bands upwards, frames to the right
letters = "abcdefghijkl"

def pair(seed=11, frames=60):
    """The same row of sounds at the same tempo, once from a long throat and once from a short one. No picking: one drawn row."""
    lang = tapes.language(np.random.default_rng(seed)); rng = np.random.default_rng(1); row = tapes.plan(rng, lang, 1.); keep = tapes.plan
    people = tapes.speakers(np.random.default_rng(2), 2); people["stretch"] = np.array([.84, 1.19]); people["tilt"] = np.zeros((2, 2)); people["pitch"] = np.array([110., 200.])
    tapes.plan = lambda *_: row
    wave, which = tapes.record(np.random.default_rng(3), lang, np.array([0, 1]), people); tapes.plan = keep
    x = tapes.even_out(tapes.features(wave, people["tilt"]))[:, :frames]; y = tapes.frame_sounds(which)[0, :frames]
    return dict(low=grey(x[0]), high=grey(x[1]), sounds=[int(v) for v in y])

def strip(seed=11, which=0):
    x, y, _, _ = tapes.tapes(seed, tapes.language(np.random.default_rng(seed)), 40, 40, 1)
    return dict(picture=grey(tapes.even_out(x)[which]), sounds=[int(v) for v in y[which]])

out = dict(pair=pair(), strip=strip())
try:
    import report; out |= report.page()
except ImportError: print("no report yet")
with open(os.path.join(ROOT, "src/learn/data/ssl-audio-results.js"), "w", encoding="utf8", newline="\n") as f:
    f.write("// Written by make_results.py from public/learn-code/ssl-audio. Do not edit by hand.\nexport default " + json.dumps(out) + ";\n")
print({k: len(json.dumps(v)) for k, v in out.items()}, out["pair"]["sounds"], out["strip"]["sounds"])
