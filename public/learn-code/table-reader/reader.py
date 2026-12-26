"""The table reader: several small transformers trained side by side. First axis of every array: the network.

A melon is one token of five numbers: tone, patch, sweet (1) or not (-1), known, blank.
Known melons and the blank row are seen by everybody. Asked melons are seen by nobody, also not by themselves
(each keeps its own content on the direct path).
"""
import math
import torch


def parts(d, layers):
    block = [("norm1.w", (d,)), ("norm1.b", (d,)), ("qkv.w", (d, 3 * d)), ("qkv.b", (3 * d,)), ("out.w", (d, d)), ("out.b", (d,)),
             ("norm2.w", (d,)), ("norm2.b", (d,)), ("up.w", (d, 2 * d)), ("up.b", (2 * d,)), ("down.w", (2 * d, d)), ("down.b", (d,))]
    return [("in.w", (5, d)), ("in.b", (d,))] + [(f"{l}.{n}", s) for l in range(layers) for n, s in block] \
        + [("last.w", (d,)), ("last.b", (d,)), ("answer.w", (d, 1)), ("answer.b", (1,))]


class Readers:
    def __init__(self, seeds, d=64, layers=3, heads=4, device="cpu"):
        self.d, self.layers, self.heads = d, layers, heads
        rows = []
        for seed in seeds:
            g = torch.Generator().manual_seed(seed)
            rows.append(torch.cat([(torch.randn(s, generator=g) / math.sqrt(s[0]) * (n != "answer.w") if len(s) == 2
                                    else torch.full(s, 1. if "norm" in n and n.endswith("w") or n == "last.w" else 0.)).flatten()
                                   for n, s in parts(d, layers)]))
        self.set(torch.stack(rows).to(device))

    def set(self, flat):
        """All weights lie in one table [network, weight]; the named arrays are windows on it."""
        self.flat, self.w, at = flat, {}, 0
        for name, shape in parts(self.d, self.layers):
            size = math.prod(shape)
            self.w[name] = flat[:, at:at + size].view(len(flat), *shape)
            at += size

    def line(self, name, x):                    # x [net, cart, token, a]
        return (x.flatten(1, 2) @ self.w[name + ".w"] + self.w[name + ".b"][:, None]).unflatten(1, x.shape[1:3])

    def norm(self, name, x):
        x = x - x.mean(-1, keepdim=True)
        x = x / (x.square().mean(-1, keepdim=True) + 1e-5).sqrt()
        return x * self.w[name + ".w"][:, None, None] + self.w[name + ".b"][:, None, None]

    def __call__(self, x, y, asked, blank):
        """x [net, cart, n, 2], y [net, cart, n], asked [net, cart, m, 2], blank [net]: has this network a blank row?"""
        N, C, n, _ = x.shape
        zero = torch.zeros(N, C, asked.shape[2], 3, device=x.device)
        first = torch.zeros(N, C, 1, 5, device=x.device)
        first[..., 4] = 1
        known = torch.cat([x, (2 * y - 1)[..., None], torch.ones_like(y)[..., None], torch.zeros_like(y)[..., None]], -1)
        h = self.line("in", torch.cat([first, known, torch.cat([asked, zero], -1)], 2))
        seen = torch.ones(N, 1, 1, 1, 1 + n, device=x.device)
        if n:
            seen[..., 0] = blank.view(-1, 1, 1, 1)
        closed = (seen - 1) * 1e4
        H, k = self.heads, self.d // self.heads
        for l in range(self.layers):
            ask, key, value = self.line(f"{l}.qkv", self.norm(f"{l}.norm1", h)).chunk(3, -1)
            split = lambda t: t.unflatten(-1, (H, k)).transpose(2, 3)
            fit = split(ask) @ split(key[:, :, :1 + n]).transpose(-1, -2) / math.sqrt(k)
            read = (fit + closed).softmax(-1) @ split(value[:, :, :1 + n])
            h = h + self.line(f"{l}.out", read.transpose(2, 3).flatten(3))
            h = h + self.line(f"{l}.down", torch.nn.functional.gelu(self.line(f"{l}.up", self.norm(f"{l}.norm2", h))))
        return self.line("answer", self.norm("last", h))[:, :, 1 + n:, 0]
