"""What each objective forces the code to keep: undercomplete, sparse and denoising.

Every model has one encoder layer and one decoder layer:
    code h = relu(x @ W_enc + b_enc)        (k numbers)
    reconstruction r = sigmoid(h @ W_dec + b_dec)
Three objectives, each at code widths 2, 8, 32 and 96 (the image has 64 pixels):
    plain      squared reconstruction error
    sparse     the same plus  lambda * mean |h|
    denoising  the input is masked during training (30% of pixels set to 0), the target stays clean
Evaluation is reported separately:
    clean      reconstruct the clean test images (no corruption anywhere)
    masked     mask 30% of each test image's pixels with a fixed seed, compare the output with
               the clean image; this measures repair, and is never mixed into the clean number
Writes objective-models.json for the lesson's denoising drawing.
"""
import base64
import json

import numpy as np
import torch
from torch import nn

from ae_common import load_digit_splits, mask_pixels, per_example_error

WIDTHS = [2, 8, 32, 96]
SPARSITY = 0.1          # chosen on the validation images, not the test images
TRAIN_MASK = 0.3


class OneLayerAE(nn.Module):
    def __init__(self, k):
        super().__init__()
        self.enc, self.dec = nn.Linear(64, k), nn.Linear(k, 64)

    def code(self, x):
        return torch.relu(self.enc(x))

    def forward(self, x):
        h = self.code(x)
        return torch.sigmoid(self.dec(h)), h


def fit(objective, k, x_train, steps=5000, seed=0):
    torch.manual_seed(seed)
    model = OneLayerAE(k)
    optimizer = torch.optim.Adam(model.parameters(), lr=0.005)
    generator = torch.Generator().manual_seed(seed + 1)
    for _ in range(steps):
        x = x_train[torch.randperm(len(x_train), generator=generator)[:64]]
        x_in = x * (torch.rand(x.shape, generator=generator) >= TRAIN_MASK) if objective == "denoising" else x
        r, h = model(x_in)
        loss = nn.functional.mse_loss(r, x)                 # the target is always the clean image
        if objective == "sparse":
            loss = loss + SPARSITY * h.abs().mean()
        optimizer.zero_grad()
        loss.backward()
        optimizer.step()
    return model


def packed(tensor):
    """Float32 weights as base64 text: compact, and exact for the browser's Float32Array."""
    return base64.b64encode(tensor.detach().numpy().astype("<f4").tobytes()).decode()


pixels, labels, train_rows, val_rows, test_rows = load_digit_splits()
x_train = torch.from_numpy(pixels[train_rows]).float()
x_test = pixels[test_rows]
masked_test = mask_pixels(x_test, TRAIN_MASK, np.random.default_rng(11))
copy_error = np.mean((masked_test - x_test) ** 2)
print(f"test images: {len(x_test)}; returning the masked image unchanged scores {copy_error:.4f} against the clean image")
print(f"{'objective':10s} {'width':>5s} {'clean error':>12s} {'masked-input error':>19s} {'active per image':>17s} {'units ever used':>16s} {'decoder row length':>19s}")

saved = {"widths": WIDTHS, "trainMask": TRAIN_MASK, "sparsity": SPARSITY, "models": {}}
for objective in ("plain", "sparse", "denoising"):
    for k in WIDTHS:
        model = fit(objective, k, x_train)
        with torch.no_grad():
            r_clean, h = model(torch.from_numpy(x_test).float())
            r_masked, _ = model(torch.from_numpy(masked_test).float())
        clean = per_example_error(x_test, r_clean.numpy()).mean()
        masked = per_example_error(x_test, r_masked.numpy()).mean()
        on = h.numpy() > 1e-3
        active, used = on.sum(axis=1).mean(), int(on.any(axis=0).sum())
        rows = model.dec.weight.T.detach().numpy()[on.any(axis=0)]
        length = np.linalg.norm(rows, axis=1).mean() if len(rows) else 0.0
        print(f"{objective:10s} {k:5d} {clean:12.4f} {masked:19.4f} {active:17.1f} {used:16d} {length:19.2f}")
        saved["models"][f"{objective}-{k}"] = {
            "k": k, "clean": round(float(clean), 5), "masked": round(float(masked), 5), "active": round(float(active), 2),
            "encW": packed(model.enc.weight.T.contiguous()), "encB": packed(model.enc.bias),
            "decW": packed(model.dec.weight.T.contiguous()), "decB": packed(model.dec.bias),
        }

chosen = np.arange(0, len(test_rows), 9)[:30]                  # thirty test images for the drawing
levels = np.rint(x_test[chosen] * 16).astype(int)
saved["test"] = {"labels": labels[test_rows][chosen].tolist(),
                 "pixels": ["".join("0123456789abcdefg"[v] for v in row) for row in levels]}
with open("objective-models.json", "w") as f:
    json.dump(saved, f, separators=(",", ":"))
print("saved objective-models.json")
