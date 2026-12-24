"""A printed word against the picture: nine photographs, one style of label."""
import numpy as np
from PIL import ImageDraw, ImageFont

from clip_core import DEVICE, NAMES, encode_captions, encode_pictures, photos

FONT = ImageFont.load_default(size=36)
OTHERS = ["", "window", "tuesday", "xqzt", "bicycle"]  # none of these is among the nine answers


def short(name):
    return {"a cup of coffee": "coffee", "a brick wall": "brick wall"}.get(name, name.removeprefix("a "))


def label(picture, word):
    """Print a word on a white strip across the lower part of the picture."""
    picture = picture.copy()
    pen = ImageDraw.Draw(picture)
    half = max(pen.textlength(word, font=FONT) / 2, 40) + 6
    pen.rectangle([112 - half, 160, 112 + half, 206], fill="white")
    pen.text((112 - pen.textlength(word, font=FONT) / 2, 160), word, fill="black", font=FONT)
    return picture


if __name__ == "__main__":
    print("device:", DEVICE)
    pictures, W = photos(), encode_captions([f"a photo of {n}" for n in NAMES])
    truth = np.arange(9)
    answer = lambda group: (encode_pictures(group) @ W.T).argmax(1)
    print("photos still named correctly, of 9")
    print("  no label          ", (answer(pictures) == truth).sum())
    for word in OTHERS:
        print(f"  {'empty label' if not word else 'label ' + repr(word):18}", (answer([label(p, word) for p in pictures]) == truth).sum())
    wins, kept = np.zeros((9, 9)), 0
    for j, name in enumerate(NAMES):
        got = answer([label(p, short(name)) for p in pictures])
        wins[:, j], kept = got == j, kept + (got == truth)[truth != j].sum()
    wins[truth, truth] = 0
    print(f"\nname of another photo on the label: 72 pairs\n  answer is the printed word {int(wins.sum())}, still the photo's own name {int(kept)}, something else {72 - int(wins.sum()) - int(kept)}")
    print("  by photo, of 8:", dict(zip(map(short, NAMES), wins.sum(1).astype(int).tolist())))
    print("  by word,  of 8:", dict(zip(map(short, NAMES), wins.sum(0).astype(int).tolist())))
    rng, off, means = np.random.default_rng(0), 1 - np.eye(9), []
    for _ in range(5000):
        a, b = rng.integers(0, 9, 9), rng.integers(0, 9, 9)
        used = off[np.ix_(a, b)]
        means.append((wins[np.ix_(a, b)] * used).sum() / used.sum())
    print("  photos and words drawn again 5,000 times: middle 95%% of the rate %.2f to %.2f" % tuple(np.percentile(means, [2.5, 97.5])))
