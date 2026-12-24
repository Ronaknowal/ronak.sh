"""Turn pictures into the 512 numbers of a pretrained network, CLIP's picture encoder (ViT-B/32).

python features.py SET ...     needs transformers and the openai/clip-vit-base-patch32 weights

Without the weights, probe.py falls back on shelf-features.npz: the same features for two pictures of
every object, stored with 16 bits per number.
"""
import os
import sys

import numpy as np
import torch
import torch.nn.functional as F

from shelf import WORK, load

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"
MEAN, SPREAD = [.48145466, .4578275, .40821073], [.26862954, .26130258, .27577711]    # fixed by the encoder


def encoder():
    os.environ.setdefault("HF_HUB_OFFLINE", "1")        # use the weights on this machine; set it to 0 to fetch them once
    from transformers import CLIPVisionModelWithProjection
    return CLIPVisionModelWithProjection.from_pretrained("openai/clip-vit-base-patch32").eval().to(DEVICE)


def prepare(pictures):
    """What the encoder was trained on: 224 x 224, its own mean and spread.

    Going from 64 to 224 enlarges, so no averaging is needed. A larger photograph would need it."""
    x = torch.from_numpy(pictures).permute(0, 3, 1, 2).to(DEVICE).float() / 255
    x = F.interpolate(x, size=224, mode="bicubic", align_corners=False).clamp(0, 1)
    shape = (3, 1, 1)
    return (x - torch.tensor(MEAN, device=DEVICE).view(shape)) / torch.tensor(SPREAD, device=DEVICE).view(shape)


@torch.inference_mode()
def features(net, pictures):
    out = [net(pixel_values=prepare(pictures[i:i + 64])).image_embeds.cpu().numpy() for i in range(0, len(pictures), 64)]
    f = np.concatenate(out)
    return f / np.linalg.norm(f, axis=1, keepdims=True)


def load_features(name):
    return np.load(WORK / f"{name}-features.npy")


if __name__ == "__main__":
    net = encoder()
    for name in sys.argv[1:]:
        f = features(net, load(name)["x"])
        np.save(WORK / f"{name}-features.npy", f.astype("float32"))
        print(f"{name}: {f.shape[0]} pictures, {f.shape[1]} features each, on {DEVICE}")
