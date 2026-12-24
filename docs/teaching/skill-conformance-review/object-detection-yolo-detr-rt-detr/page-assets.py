"""Pictures and scene data shown on the page. Run in the folder that holds models/ and limits.json.
    python -B page-assets.py <learn-code folder> <output .js file>"""
import json, os, sys
code, target = sys.argv[1:3]
sys.path.insert(0, code)
import numpy as np
from PIL import Image
import trays
from assign import one_to_many

out = {}
for name, i in dict(main=330, empty=17, close=291, plain=8, hidden=80).items():
    x, b, k = trays.scene(np.random.default_rng([2, i]))
    Image.fromarray(x).save(f"{code}/tray-{name}.png", optimize=True)
    out[name] = dict(scene=i, boxes=np.round(b.astype(float), 2).tolist(), kinds=k.tolist())

# the tray of the hand calculations: a cup with box [40, 24, 64, 48] and an upright spoon [88, 50, 96, 100]
rng = np.random.default_rng(3)
r = 24 / (1 + 1.68 / 2 ** .5)
todo = [(trays.CUP, np.array([40 + r, 24 + r]), 2 * r, np.pi / 4, np.array([225., 226., 236.])),
        (trays.SPOON, np.array([92., 75.]), 50., np.pi / 2, np.array([222., 150., 178.]))]
img = np.ones((256, 256, 3), np.float32) * np.array([74., 80., 96.], np.float32)
import cv2
for kind, centre, size, angle, colour in todo:
    trays.paint(img, kind, centre, size, angle, colour, rng, 2, True)
img = cv2.resize(img, (128, 128), interpolation=cv2.INTER_AREA) + rng.normal(0, 1.5, (128, 128, 3))
Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save(f"{code}/tray-hand.png", optimize=True)
out["hand"] = dict(scene=None, boxes=[np.round(trays.box_of(trays.outline(*q[:4])), 2).tolist() for q in todo], kinds=[0, 2])

score = .3
if os.path.exists("limits.json"):
    score = json.load(open("limits.json"))["one-to-many"]["score_limit"]
    import torch
    from detector import detect, load
    from ap import judge  # noqa: F401
    from suppress import final
    for rule in ("one-to-many", "one-to-one"):
        model = load(f"models/{rule}-A-0.pt")
        for name in ("main", "close", "plain"):
            x = np.asarray(Image.open(f"{code}/tray-{name}.png"))
            raw = final(detect(model, torch.tensor(x).permute(2, 0, 1)[None]), None)[0]
            keep = raw[0] >= .05
            out[name][rule] = [[round(float(s), 3), int(k), *np.round(b.astype(float), 1).tolist()] for s, k, b in zip(*(q[keep] for q in raw))]
open(target, "w", newline="\n").write("// Trays, truth boxes and raw detections shown in the object detection lesson. Written by page-assets.py.\nexport const trays = "
                                      + json.dumps(out).replace("], [", "],[") + ";\n"
                                      + f"// Lowest score reported by the one-to-many models, chosen on validation trays (suppress.py).\nexport const scoreLimit = {score};\n")
for n, v in out.items():
    print(n, v["boxes"], v["kinds"])
