"""How far does a preparation mistake move the features of a real image network?

Needs the CLIP ViT-B/32 weights (openai/clip-vit-base-patch32) already in the local
Hugging Face cache. Every line compares the network's output for a wrongly prepared
picture with its output for the correctly prepared one: 1 means the same direction.
"""
import cv2
import numpy as np
import skimage.data
import torch
from PIL import Image
from transformers import CLIPModel

from light import decode

COLOUR = ["coffee", "chelsea", "rocket", "astronaut", "hubble_deep_field", "immunohistochemistry"]
GREY = ["camera", "coins", "brick", "grass", "gravel", "moon"]
MEAN = np.array([0.48145466, 0.4578275, 0.40821073])
STD = np.array([0.26862954, 0.26130258, 0.27577711])
SIZE = 224


def square(name):
    a = getattr(skimage.data, name)()
    a = np.repeat(a[..., None], 3, axis=2) if a.ndim == 2 else a
    s = min(a.shape[:2])
    top, left = (a.shape[0] - s) // 2, (a.shape[1] - s) // 2
    return a[top:top + s, left:left + s].copy()


def features(model, pictures, normalise=True, layout=lambda p: p.transpose(2, 0, 1)):
    x = np.stack([layout((p - MEAN) / STD if normalise else p) for p in pictures])
    with torch.no_grad():
        out = model.get_image_features(pixel_values=torch.tensor(x, dtype=torch.float32))
    out = out if torch.is_tensor(out) else out.pooler_output
    return torch.nn.functional.normalize(out, dim=-1).numpy()


if __name__ == "__main__":
    torch.set_num_threads(4)
    model = CLIPModel.from_pretrained("openai/clip-vit-base-patch32").eval()
    raw = [square(n) for n in COLOUR + GREY]
    good = [np.asarray(Image.fromarray(a).resize((SIZE, SIZE), Image.BICUBIC)) / 255 for a in raw]
    right = features(model, good)

    def report(name, out, only=slice(None)):
        similarity = (out * right).sum(axis=1)[only]
        print(f"{name:44} {similarity.mean():.3f}   {similarity.min():.3f}")

    print("similarity to the correct input              mean    lowest picture")
    report("one pixel sideways (for comparison)", features(model, [np.roll(g, 1, axis=1) for g in good]))
    report("OpenCV linear resize, no averaging", features(model, [cv2.resize(a, (SIZE, SIZE)) / 255 for a in raw]))
    report("linear light sent instead of codes", features(model, [decode(g) for g in good]))
    report("nearest resize", features(model, [cv2.resize(a, (SIZE, SIZE), interpolation=cv2.INTER_NEAREST) / 255 for a in raw]))
    report("red and blue swapped (6 colour pictures)", features(model, [g[..., ::-1] for g in good]), slice(0, 6))
    report("height and width swapped", features(model, [g.transpose(1, 0, 2) for g in good]))
    report("mean and deviation left out", features(model, good, normalise=False))
    report("reshape used instead of permute", features(model, good, layout=lambda p: p.reshape(3, SIZE, SIZE)))
    report("not divided by 255", features(model, [g * 255 for g in good]))
    pairs = (right @ right.T)[~np.eye(len(raw), dtype=bool)]
    print(f"{'two different pictures (for comparison)':44} {pairs.mean():.3f}   {pairs.min():.3f}   closest pair {pairs.max():.3f}")
