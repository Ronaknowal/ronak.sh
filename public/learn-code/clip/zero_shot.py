"""Zero-shot classification: class names become sentences, sentences become the classifier."""
import numpy as np
from PIL import Image
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split
from transformers import pipeline

from clip_core import DEVICE, NAME, NAMES, encode_captions, encode_pictures, photos

TEMPLATES = ["{}", "a photo of a {}", "a photo of the number {}", 'a photo of the number: "{}"', "a handwritten digit {}",
             "a blurry photo of the digit {}", "the number {} written by hand", "a black and white photo of the digit {}"]
WORDS = "zero one two three four five six seven eight nine".split()


def classifier(names, templates):
    """One unit vector per class: the average of its sentences' vectors, scaled back to length 1."""
    W = np.mean([encode_captions([t.format(n) for n in names]) for t in templates], axis=0)
    return W / np.linalg.norm(W, axis=1, keepdims=True)


def enlarge(digit, dark_ink=False):
    """An 8 x 8 digit as a 224 x 224 picture: light on dark, or dark on light."""
    codes = np.clip(digit * 255 / 16, 0, 255).astype(np.uint8)
    codes = 255 - codes if dark_ink else codes
    page = Image.new("L", (224, 224), 255 if dark_ink else 0)
    page.paste(Image.fromarray(codes).resize((160, 160), Image.BICUBIC), (32, 32))
    return page


def digits():
    """All 1,797 digits, with 1,000 rows for choosing and 797 for one final test."""
    data = load_digits()
    choose, test = train_test_split(np.arange(len(data.target)), test_size=797, random_state=0, stratify=data.target)
    return data.images, data.target, choose, test


if __name__ == "__main__":
    print("device:", DEVICE)
    U, W = encode_pictures(photos()), classifier(NAMES, ["a photo of {}"])
    library = pipeline("zero-shot-image-classification", model=NAME, device=0 if DEVICE == "cuda" else -1)
    top = library(photos()[0], candidate_labels=NAMES, hypothesis_template="a photo of {}")[0]
    share = np.exp(100 * U[0] @ W.T)
    print(f"cat photo, nine candidates: this file {share[0] / share.sum():.4f}, library {top['score']:.4f} for {top['label']!r}")

    images, y, choose, test = digits()
    settings = []
    for ink in (False, True):
        F = encode_pictures([enlarge(d, ink) for d in images])
        for kind, names in (("numerals", list("0123456789")), ("words", WORDS)):
            for label, group in [(t, [t]) for t in TEMPLATES] + [("average of all eight", TEMPLATES)]:
                right = (F @ classifier(names, group).T).argmax(1) == y
                settings.append((right[choose].mean(), right, "dark on light" if ink else "light on dark", kind, label))
    settings.sort(key=lambda s: -s[0])
    print(f"\ndigits: {len(settings)} settings compared on {len(choose)} rows")
    for score, _, ink, kind, label in settings[:4] + settings[-2:]:
        print(f"  {score:.3f}  {ink}, {kind}, {label}")
    right = settings[0][1][test]
    print(f"the first of them, once, on the {len(test)} test rows: {right.mean():.3f} (standard error {right.std() / len(test) ** 0.5:.3f})")
    print("guessing: 0.100")
