"""The same autoencoder in PyTorch, checked against the NumPy version, then trained.

1. Build the model with nn.Sequential and copy in the NumPy starting weights.
2. Check that both give the same loss and the same gradients on the same batch.
3. Train with torch.optim.Adam and save the trained weights, the codes of every image
   and the data the lesson's code-plane drawing reads (code-plane-model.json).
"""
import json

import numpy as np
import torch
from torch import nn

from ae_common import load_digit_splits, per_example_error, rounded
from autoencoder_numpy import init_params, loss_and_grads

torch.manual_seed(0)
torch.set_default_dtype(torch.float64)          # match NumPy's float64 for the check


def build(sizes=(64, 32, 2, 32, 64)):
    encoder = nn.Sequential(nn.Linear(sizes[0], sizes[1]), nn.Tanh(), nn.Linear(sizes[1], sizes[2]))
    decoder = nn.Sequential(nn.Linear(sizes[2], sizes[3]), nn.Tanh(), nn.Linear(sizes[3], sizes[4]), nn.Sigmoid())
    return encoder, decoder


def copy_numpy_weights(encoder, decoder, params):
    """nn.Linear stores weight as (out, in); the NumPy code multiplies x @ W with W as (in, out)."""
    layers = [encoder[0], encoder[2], decoder[0], decoder[2]]
    with torch.no_grad():
        for i, layer in enumerate(layers):
            layer.weight.copy_(torch.from_numpy(params[f"W{i}"].T))
            layer.bias.copy_(torch.from_numpy(params[f"b{i}"]))


pixels, labels, train_rows, val_rows, test_rows = load_digit_splits()
x_train = torch.from_numpy(pixels[train_rows])

# 1-2: same starting weights, same batch, same loss and gradients
params = init_params()
encoder, decoder = build()
copy_numpy_weights(encoder, decoder, params)
batch = x_train[:20]
loss = nn.functional.mse_loss(decoder(encoder(batch)), batch)   # mean over pixels and images
loss.backward()
np_loss, np_grads = loss_and_grads(params, pixels[train_rows][:20])
gap = max(
    np.abs(layer.weight.grad.numpy().T - np_grads[f"W{i}"]).max()
    for i, layer in enumerate([encoder[0], encoder[2], decoder[0], decoder[2]])
)
print(f"loss: PyTorch {loss.item():.10f}  NumPy {np_loss:.10f}")
print(f"largest gradient difference over all weights: {gap:.1e}")

# 3: train the model the lesson's drawings use (float32 is the usual choice for training)
torch.set_default_dtype(torch.float32)
torch.manual_seed(3)
encoder, decoder = build()
model = nn.Sequential(encoder, decoder)
optimizer = torch.optim.Adam(model.parameters(), lr=0.005)
x_train32 = x_train.float()
x_val32 = torch.from_numpy(pixels[val_rows]).float()
generator = torch.Generator().manual_seed(4)
for step in range(1, 12001):
    rows = torch.randperm(len(x_train32), generator=generator)[:64]
    loss = nn.functional.mse_loss(model(x_train32[rows]), x_train32[rows])
    optimizer.zero_grad()
    loss.backward()
    optimizer.step()
    if step % 3000 == 0:
        with torch.no_grad():
            val = nn.functional.mse_loss(model(x_val32), x_val32).item()
        print(f"step {step}: batch loss {loss.item():.4f}  validation error {val:.4f}")

model.eval()
with torch.no_grad():
    all_codes = encoder(torch.from_numpy(pixels).float()).numpy()
    test_recon = model(torch.from_numpy(pixels[test_rows]).float()).numpy()
test_errors = per_example_error(pixels[test_rows], test_recon)
print(f"test error, mean over {len(test_rows)} images: {test_errors.mean():.4f}")
low, high = all_codes[train_rows].min(axis=0), all_codes[train_rows].max(axis=0)
print(f"training codes span {np.round(low, 2)} to {np.round(high, 2)}")

weights = [[layer.weight.detach().numpy().T, layer.bias.detach().numpy()]
           for layer in (encoder[0], encoder[2], decoder[0], decoder[2])]
levels = np.rint(pixels * 16).astype(int)          # back to the 17 grey levels of the scans
with open("code-plane-model.json", "w") as f:
    json.dump({
        "layers": [{"W": rounded(W, 6), "b": rounded(b, 6)} for W, b in weights],
        "activations": ["tanh", "linear", "tanh", "sigmoid"],
        "train": {"codes": rounded(all_codes[train_rows], 4), "labels": labels[train_rows].tolist(),
                  "pixels": ["".join("0123456789abcdefg"[v] for v in row) for row in levels[train_rows]]},
        "test": {"codes": rounded(all_codes[test_rows], 4), "labels": labels[test_rows].tolist(),
                 "pixels": ["".join("0123456789abcdefg"[v] for v in row) for row in levels[test_rows]],
                 "errors": rounded(test_errors, 5)},
    }, f, separators=(",", ":"))
print("saved code-plane-model.json")
