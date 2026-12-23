"""The causal convolution of a video VAE's encoder, along time only.

Three layers, each reading 3 frames: one keeps the frame count, the next two halve it. A causal layer
pads with copies of the first frame before the clip and with nothing after it, so 1 + 4k frames become 1 + k.
The weights are random: the pattern of "which frame reaches which latent" does not depend on them.
"""
import torch
from torch import nn
from torch.nn import functional as F

torch.manual_seed(0)
WEIGHTS = [torch.randn(8, 8, 3) for _ in range(3)]
STRIDES = (1, 2, 2)


def layer(x, w, stride, causal, before=None):
    """x is (channels, frames). A causal layer needs the 2 frames before x: `before`, or copies of frame 1."""
    if causal:
        x = torch.cat([x[:, :1].repeat(1, 2) if before is None else before, x], 1)
    else:
        x = F.pad(x[None], (1, 1), mode="replicate")[0]
    windows = x.unfold(1, 3, stride)                            # (channels, positions, 3)
    return torch.einsum("cpk,ock->op", windows, w)


def encode(x, causal=True):
    for w, stride in zip(WEIGHTS, STRIDES):
        x = torch.tanh(layer(x, w, stride, causal))
    return x


def reach(frames, causal):
    """Change one frame at a time and see which latents move."""
    x = torch.randn(8, frames)
    base, rows = encode(x, causal), []
    for f in range(frames):
        y = x.clone()
        y[:, f] += 1
        rows.append((encode(y, causal) - base).abs().amax(0) > 1e-6)
    return torch.stack(rows)                                    # (frames, latents)


def encode_in_pieces(x):
    """The first frame, then 4 frames at a time. Each layer keeps the last 2 frames it has read."""
    kept, out = [None] * 3, []
    for a, b in [(0, 1)] + [(k, k + 4) for k in range(1, x.shape[1], 4)]:
        h = x[:, a:b]
        for i, (w, stride) in enumerate(zip(WEIGHTS, STRIDES)):
            old = h[:, :1].repeat(1, 2) if kept[i] is None else kept[i]
            seen = torch.cat([old, h], 1)
            kept[i] = seen[:, -2:]
            if stride == 2 and a > 0:
                old = old[:, 1:]                                # the pair of steps starts one frame later
            h = torch.tanh(torch.einsum("cpk,ock->op", torch.cat([old, h], 1).unfold(1, 3, stride), w))
        out.append(h)
    return torch.cat(out, 1)


if __name__ == "__main__":
    for causal in (True, False):
        r = reach(17, causal)
        print(f"{'causal' if causal else 'ordinary'} padding: 17 frames give {r.shape[1]} latent frames")
        for k in range(r.shape[1]):
            seen = [f + 1 for f in range(17) if r[f, k]]
            print(f"  latent {k + 1} reads frames {seen[0]} to {seen[-1]}")
    x = torch.randn(8, 17)
    print("\none picture alone gives the clip's first latent:", bool(torch.allclose(encode(x[:, :1]), encode(x)[:, :1])))
    print("ordinary padding, the same test:                ", bool(torch.allclose(encode(x[:, :1], False), encode(x, False)[:, :1])))
    print("17 frames in pieces of 1, 4, 4, 4, 4 equal the whole:", bool(torch.allclose(encode_in_pieces(x), encode(x), atol=1e-5)))

    # the same layer in PyTorch: pad in front, then an ordinary Conv3d over (time, height, width)
    conv = nn.Conv3d(8, 8, (3, 1, 1), stride=(2, 1, 1), bias=False)
    conv.weight.data = WEIGHTS[1][:, :, :, None, None]
    clip = x[None, :, :, None, None]
    library = conv(F.pad(clip, (0, 0, 0, 0, 2, 0), mode="replicate"))[0, :, :, 0, 0]
    print("nn.Conv3d after F.pad gives the same layer:", bool(torch.allclose(library, layer(x, WEIGHTS[1], 2, True), atol=1e-5)))
