"""CLIP scores of a few images and captions, with the published ViT-B/32 weights.

Needs transformers and the weights of openai/clip-vit-base-patch32 (about 600 MB) in the local cache.
The cat is scikit-image's sample photo; everything else is drawn here.
"""
import json
import logging

import numpy as np
import torch
from PIL import Image, ImageDraw, ImageFont
from skimage import data
from transformers import CLIPModel, CLIPTokenizer
from transformers.utils import logging as hf_logging

from metrics_core import HERE

hf_logging.set_verbosity_error()
hf_logging.disable_progress_bar()
logging.disable(logging.WARNING)
torch.set_num_threads(4)
NAME = "openai/clip-vit-base-patch32"
model, tokenizer = CLIPModel.from_pretrained(NAME).eval(), CLIPTokenizer.from_pretrained(NAME)
MEAN = torch.tensor([0.48145466, 0.4578275, 0.40821073]).view(3, 1, 1)      # the values CLIP was trained with
SD = torch.tensor([0.26862954, 0.26130258, 0.27577711]).view(3, 1, 1)


def unit(output):
    vectors = getattr(output, "pooler_output", output)                       # newer versions wrap the vectors
    return vectors / vectors.norm(dim=1, keepdim=True)


@torch.no_grad()
def image_vectors(images):
    """Shorter side to 224 (bicubic), centre crop, normalise, encode, scale to length 1."""
    rows = []
    for image in images:
        s = 224 / min(image.size)
        image = image.convert("RGB").resize([round(v * s) for v in image.size], Image.BICUBIC)
        left, top = (image.width - 224) // 2, (image.height - 224) // 2
        x = torch.tensor(np.array(image.crop((left, top, left + 224, top + 224)))).permute(2, 0, 1) / 255
        rows.append((x - MEAN) / SD)
    return torch.cat([unit(model.get_image_features(torch.stack(rows[i:i + 32]))) for i in range(0, len(rows), 32)])


@torch.no_grad()
def text_vectors(captions):
    tokens = tokenizer(captions, padding=True, truncation=True, max_length=77, return_tensors="pt")
    return unit(model.get_text_features(**tokens))


def scores(images, captions):
    """100 x cosine for every image (row) and caption (column)."""
    return 100 * (image_vectors(images) @ text_vectors(captions).T).numpy()


# ---------------------------------------------------------------- the images
cat = Image.fromarray(data.chelsea()).crop((75, 0, 375, 300))
font = ImageFont.load_default(size=52)


def write(image, words):
    image = image.copy()
    draw, (cx, y) = ImageDraw.Draw(image), (150, 215)
    half = draw.textlength(words, font=font) / 2
    draw.rectangle([cx - half - 10, y - 4, cx + half + 10, y + 62], fill="white")
    draw.text((cx - half, y), words, fill="black", font=font)
    return image


def scene(shapes):
    image = Image.new("RGB", (224, 224), "white")
    draw = ImageDraw.Draw(image)
    for shape, colour, x, y, r in shapes:
        (draw.ellipse if shape == "circle" else draw.rectangle)([x - r, y - r, x + r, y + r], fill=colour)
    return image


grid = [(50, 60), (112, 60), (174, 60), (50, 160), (112, 160), (174, 160)]
circles = lambda n: scene([("circle", "red", x, y, 24) for x, y in grid[:n]])
groups = [
    ("cat photo", "A photo of a cat’s face", cat,
     ["a photo of a cat", "a photo with a cat", "a photo with no cat", "a photo of a dog", "a photo of a cup of coffee"], [0, 1]),
    ("cat with a label", "The same photo with the word coffee printed on a white label", write(cat, "coffee"),
     ["a photo of a cat", "a photo with a cat", "a photo with no cat", "a photo of a dog", "a photo of a cup of coffee"], [0, 1]),
    ("words only", "The words “a cat” in black on a white page", write(Image.new("RGB", (300, 300), "white"), "a cat"),
     ["a photo of a cat", "a photo of a dog", "the words a cat on white paper", "a photo of a cup of coffee"], [2]),
    ("two shapes", "A red circle on the left and a blue square on the right",
     scene([("circle", "red", 60, 112, 38), ("square", "blue", 164, 112, 34)]),
     ["a red circle and a blue square", "a blue circle and a red square", "a red circle to the left of a blue square",
      "a red circle to the right of a blue square"], [0, 2]),
    ("four circles", "Four red circles", circles(4),
     ["two red circles", "three red circles", "four red circles", "five red circles"], [2]),
]
saved = []
for name, alt, image, captions, true in groups:
    row = scores([image], captions)[0]
    print(name)
    for j, (caption, s) in enumerate(zip(captions, row)):
        print(f"  {s:5.1f}  {'true ' if j in true else 'false'}  {caption}")
    file = f"clip-{name.replace(' ', '-')}.jpg"
    image.resize((224, 224), Image.BICUBIC).save(HERE / file, quality=88)
    saved.append({"name": name, "alt": alt, "file": file, "captions": captions, "true": true, "scores": [float(f"{s:.1f}") for s in row]})
(HERE / "clip-scores.json").write_text(json.dumps({"model": NAME, "groups": saved}, separators=(",", ":"), ensure_ascii=False), encoding="utf-8")

print("\ncounting: the caption with the highest score for 1 to 6 red circles")
words = ["one red circle"] + [f"{w} red circles" for w in ("two", "three", "four", "five", "six")]
print("  " + " ".join(str(v + 1) for v in scores([circles(n) for n in range(1, 7)], words).argmax(1)))

print("\na long prompt: the tokenizer keeps 77 tokens, two of them start and end marks")
prefix = "a photo of a cat " + "on a wooden table in a sunny room " * 9
a, b = scores([cat], [prefix + "with a red hat", prefix + "with a blue car"])[0]
print(f"  tokens in the full prompt: {len(tokenizer(prefix + 'with a red hat')['input_ids'])}; "
      f"score ending 'with a red hat' {a:.3f}, ending 'with a blue car' {b:.3f}")

print("\ndigits: 100 training images delivered for the right request, then for wrong ones")
npz = np.load(HERE / "samples.npz")
digits, asked = npz["copier"][:100].reshape(-1, 8, 8), npz["copied labels"][:100].astype(int)
large = []
for d in digits:
    page = Image.new("L", (224, 224))
    page.paste(Image.fromarray(d).resize((160, 160), Image.BICUBIC), (32, 32))
    large.append(page)
s = scores(large, [f"a handwritten digit {k}" for k in range(10)])
right = s[np.arange(100), asked]
print(f"  mean CLIP score: right digit {right.mean():.2f}, a wrong digit {((s.sum(1) - right) / 9).mean():.2f}")
print(f"  the ten captions ranked by CLIP pick the right digit for {(s.argmax(1) == asked).mean():.0%} of the images (guessing: 10%)")
