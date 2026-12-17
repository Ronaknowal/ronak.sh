"""The operations the GAN variants add, written in NumPy and checked against PyTorch.

1  A transposed convolution, written as a scatter (DCGAN's upsampling layer).
2  Adaptive instance normalization (StyleGAN's style input).
3  The receptive field of a PatchGAN verdict (pix2pix's discriminator).
4  What a per-pixel loss picks when several answers are plausible (why pix2pix adds a GAN).
"""
import numpy as np
import torch
import torch.nn.functional as F

np.set_printoptions(precision=3, suppress=True)


# ----- 1. transposed convolution as a scatter -----

def conv_transpose2d(x, w, b, stride=2, padding=1):
    """x: (C_in, H, W), w: (C_in, C_out, k, k), b: (C_out,). Each input number adds
    value * kernel into the output, at an offset of stride times its position."""
    c_in, h, wid = x.shape
    _, c_out, k, _ = w.shape
    full = np.zeros((c_out, (h - 1) * stride + k, (wid - 1) * stride + k))
    for c in range(c_in):
        for i in range(h):
            for j in range(wid):
                full[:, i * stride:i * stride + k, j * stride:j * stride + k] += x[c, i, j] * w[c]
    out = full[:, padding:full.shape[1] - padding, padding:full.shape[2] - padding]   # trim the border
    return out + b[:, None, None]


print("1. Transposed convolution, kernel 4, stride 2, padding 1")
kernel = np.array([[1, 2, 2, 1], [2, 4, 4, 2], [2, 4, 4, 2], [1, 2, 2, 1]], dtype=float)[None, None] / 4
one_cell = np.zeros((1, 2, 2))
one_cell[0, 0, 0] = 1.0
print("  one input cell (top left) equal to 1, everything else 0; output:")
print(conv_transpose2d(one_cell, kernel, np.zeros(1))[0])
x = np.array([[[1.0, 0.0], [0.0, 2.0]]])
ours = conv_transpose2d(x, kernel, np.zeros(1))
print("  input [[1, 0], [0, 2]]; output:")
print(ours[0])
rng = np.random.default_rng(0)
xs, ws, bs = rng.normal(size=(32, 2, 2)), rng.normal(size=(32, 16, 4, 4)), rng.normal(size=16)
torch_out = F.conv_transpose2d(torch.tensor(xs[None]), torch.tensor(ws), torch.tensor(bs), stride=2, padding=1)[0].numpy()
print(f"  DCGAN layer shape (32, 2, 2) -> {conv_transpose2d(xs, ws, bs).shape}; "
      f"largest difference from torch: {np.abs(conv_transpose2d(xs, ws, bs) - torch_out).max():.1e}")
for n in [2, 4]:
    print(f"  output side for input side {n}: s(n - 1) + k - 2p = 2*({n} - 1) + 4 - 2 = {2 * (n - 1) + 4 - 2}")


# ----- 2. adaptive instance normalization -----

def adain(x, y_scale, y_bias, eps=1e-5):
    """x: (C, H, W). Each channel is normalised over its own H x W positions, then scaled and
    shifted by that channel's style numbers."""
    mean = x.mean(axis=(1, 2), keepdims=True)
    std = np.sqrt(x.var(axis=(1, 2), keepdims=True) + eps)
    return y_scale[:, None, None] * (x - mean) / std + y_bias[:, None, None]


print("\n2. Adaptive instance normalization on two channels of 2x2")
features = np.array([[[1.0, 3.0], [5.0, 7.0]], [[2.0, 2.0], [2.0, 6.0]]])
y_scale, y_bias = np.array([2.0, 0.5]), np.array([0.0, 1.0])
print("  channel means", features.mean(axis=(1, 2)), " channel std", features.std(axis=(1, 2)))
print("  style: scale", y_scale, " bias", y_bias)
styled = adain(features, y_scale, y_bias)
print("  output channel 0:\n", styled[0], "\n  output channel 1:\n", styled[1])
reference = F.instance_norm(torch.tensor(features[None]), weight=torch.tensor(y_scale), bias=torch.tensor(y_bias), eps=1e-5)
print(f"  largest difference from torch instance_norm with the style as weight and bias: "
      f"{np.abs(styled - reference[0].numpy()).max():.1e}")


# ----- 3. receptive field of a PatchGAN verdict -----

print("\n3. Receptive field of one PatchGAN verdict (two 3x3 convolutions, no padding)")
size, stride, jump = 1, 1, 1
for layer, (k, s) in enumerate([(3, 1), (3, 1)], start=1):
    size, jump = size + (k - 1) * jump, jump * s
    print(f"  after layer {layer}: each output sees a {size}x{size} patch")
net = torch.nn.Sequential(torch.nn.Conv2d(1, 4, 3), torch.nn.LeakyReLU(0.2), torch.nn.Conv2d(4, 1, 3))
torch.manual_seed(0)
image = torch.randn(1, 1, 8, 8, requires_grad=True)
verdicts = net(image)
verdicts[0, 0, 1, 2].backward()
touched = (image.grad[0, 0].abs() > 0).int().numpy()
print(f"  verdict grid {tuple(verdicts.shape[2:])}; pixels that change verdict (row 1, column 2):")
print(touched)


# ----- 4. a per-pixel loss with several plausible answers -----

print("\n4. Three plausible bottom strokes for one top half (pixel values 0..16)")
answers = np.array([[16, 16, 0, 0], [0, 16, 16, 0], [0, 0, 16, 16]], dtype=float)
chance = np.array([0.4, 0.2, 0.4])
for a, p in zip(answers, chance):
    print(f"  {a.astype(int)}  with probability {p}")
mean = chance @ answers                     # minimises expected squared error, pixel by pixel
order = np.argsort(answers, axis=0)
median = np.array([answers[order[np.searchsorted(np.cumsum(chance[order[:, j]]), 0.5), j], j]
                   for j in range(4)])      # minimises expected absolute error, pixel by pixel
print(f"  squared-error choice (mean):     {mean}")
print(f"  absolute-error choice (median):  {median}")
for name, guess in [("mean", mean), ("median", median)]:
    print(f"  expected |error| of the {name}: {chance @ np.abs(answers - guess).mean(axis=1):.2f}")
