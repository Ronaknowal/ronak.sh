"""How small may a printed digit become before a simple reader fails?

The reader compares a shrunken digit with stored examples of the DejaVu fonts, shrunk in the same way, and
takes the nearest. It has never seen the test fonts. The digit's place is known to within 3 pixels.
STIX comes with matplotlib. Century Gothic and Bookman Old Style come with Microsoft Office; if missing they are skipped.
"""
import os
os.environ["OMP_NUM_THREADS"] = os.environ["OPENBLAS_NUM_THREADS"] = "4"
import json, sys, time

import matplotlib
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import gaussian_filter

FONTS = os.path.join(os.path.dirname(matplotlib.__file__), "mpl-data", "fonts", "ttf")
STORED = ["DejaVuSans", "DejaVuSans-Bold", "DejaVuSansMono", "DejaVuSansMono-Bold", "DejaVuSerif", "DejaVuSerif-Bold"]
DEVELOP = ["cmr10", "cmb10", "cmss10", "cmtt10"]                       # Computer Modern: only used to choose the blur
TEST = ["STIXGeneral", "STIXGeneralBol", "GOTHIC", "GOTHICB", "BOOKOS", "BOOKOSB"]
SHRINK = [1, 1.5, 2, 2.15, 3, 3.48, 4, 5, 6, 6.96]
BLURS, NOISES = [0, 0.5, 1.0, 1.5], [0, 8]                             # pixels of the small picture; steps of 0..255


def font(name):
    path = next((p for p in (os.path.join(FONTS, name + ".ttf"), rf"C:\Windows\Fonts\{name}.TTF") if os.path.exists(p)), None)
    for size in range(4, 80):
        f = ImageFont.truetype(path, size) if path else None
        if f and f.getbbox("H")[3] - f.getbbox("H")[1] >= 11:          # capitals 11 pixels high
            return f


def small(digit, f, dx, dy, q):
    page = Image.new("L", (48, 48), 255)
    pen = ImageDraw.Draw(page)
    box = pen.textbbox((0, 0), str(digit), font=f)
    pen.text((18 - box[0] + dx, 18 - box[1] + dy), str(digit), font=f, fill=0)
    w = max(1, round(48 / q))
    return np.asarray(page.resize((w, w), Image.BICUBIC), np.float32)  # Pillow averages when it shrinks


def digits(f, q, n, seed):
    rng = np.random.default_rng(seed)
    y = rng.integers(10, size=n)
    x = np.stack([small(d, f, *rng.integers(-3, 4, 2), q) for d in y])
    return x, y, rng.normal(0, 1, x.shape).astype(np.float32)


def soften(x, blur):
    return np.stack([gaussian_filter(p, blur) for p in x]) if blur else x


def nearest(x, stored, labels):
    x, s = x.reshape(len(x), -1), stored.reshape(len(stored), -1)
    return labels[((s ** 2).sum(1) - 2 * x @ s.T).argmin(1)]


def enlarge(x):
    return np.stack([np.asarray(Image.fromarray(p).resize((48, 48), Image.BICUBIC)) for p in x])


start, out = time.time(), []
stored_fonts, develop, test = [[(n, font(n)) for n in names] for names in (STORED, DEVELOP, TEST)]
for q in SHRINK:
    stored = np.stack([small(d, f, dx, dy, q) for _, f in stored_fonts for d in range(10) for dx in range(-3, 4) for dy in range(-3, 4)])
    labels = np.tile(np.repeat(np.arange(10), 49), len(stored_fonts))
    score = {b: [] for b in BLURS}
    for k, (_, f) in enumerate(develop):
        x, y, noise = digits(f, q, 300, 903 + k)
        for sd in NOISES:
            seen = np.clip(np.rint(x + sd * noise), 0, 255)
            for b in BLURS:
                score[b].append((nearest(soften(seen, b), soften(stored, b), labels) == y).mean())
    blur = max(BLURS, key=lambda b: (round(float(np.mean(score[b])), 4), -b))
    ready, ink = soften(stored, blur), (255 - stored).sum((1, 2))
    big = enlarge(ready)
    for k, (name, f) in enumerate(test):
        if f is None:
            continue
        x, y, noise = digits(f, q, 2000, 20261 + k)
        for sd in NOISES:
            seen = np.clip(np.rint(x + sd * noise), 0, 255)
            ink_says = labels[np.abs((255 - seen).sum((1, 2))[:, None] - ink).argmin(1)]
            row = {"height": round(11 / q, 1), "font": name, "noise": sd, "blur": blur,
                   "right": int((nearest(soften(seen, blur), ready, labels) == y).sum()),
                   "ink_only": int((ink_says == y).sum())}
            if 11 / q < 3.5:
                row["enlarged"] = int((nearest(enlarge(soften(seen, blur)), big, labels) == y).sum())
            out.append(row)
    here = [r for r in out if r["height"] == round(11 / q, 1)]
    print(f"{11 / q:4.1f} px, blur {blur}: " + "; ".join(
        f"noise {sd}: " + " ".join(f"{r['right'] / 20:.1f}" for r in here if r["noise"] == sd) for sd in NOISES), flush=True)
print("fonts, in order:", *[n for n, f in test if f])
print(f"{time.time() - start:.0f} s")
if len(sys.argv) > 1:
    json.dump(out, open(sys.argv[1], "w"), indent=0)
