"""A small network that predicts features of hidden patches, one network, written to be read. PyTorch.

Our own small version of the idea, not I-JEPA. Encoder and patch order are those of the masked-autoencoder lesson.
x: pictures as patches (B, 64, 16).
"""
import copy

import torch
import torch.nn.functional as F
from torch import nn

from quilts import GRID, N

D, NARROW = 64, 48                     # width of the encoder and of the predictor


def positions(width):
    """Fixed row and column waves, (1, N, width)."""
    place = torch.arange(GRID).float()
    speed = 30.0 ** (-torch.arange(width // 4) / (width // 4))
    wave = torch.cat([torch.sin(place[:, None] * speed), torch.cos(place[:, None] * speed)], 1)
    return torch.cat([wave[:, None].expand(GRID, GRID, -1), wave[None].expand(GRID, GRID, -1)], -1).reshape(1, N, width)


def take(h, index):
    return h.gather(1, index[..., None].expand(-1, -1, h.shape[-1]))


class Block(nn.Module):
    def __init__(self, d, heads=4):
        super().__init__()
        self.heads = heads
        self.norm1, self.qkv, self.out = nn.LayerNorm(d), nn.Linear(d, 3 * d), nn.Linear(d, d)
        self.norm2, self.up, self.down = nn.LayerNorm(d), nn.Linear(d, 2 * d), nn.Linear(2 * d, d)

    def forward(self, h):
        B, T, d = h.shape
        q, k, v = self.qkv(self.norm1(h)).view(B, T, 3, self.heads, d // self.heads).permute(2, 0, 3, 1, 4)
        h = h + self.out(F.scaled_dot_product_attention(q, k, v).transpose(1, 2).reshape(B, T, d))
        return h + self.down(F.gelu(self.up(self.norm2(h))))


class Encoder(nn.Module):
    def __init__(self):
        super().__init__()
        self.enter, self.blocks, self.norm = nn.Linear(16, D), nn.ModuleList(Block(D) for _ in range(3)), nn.LayerNorm(D)
        self.register_buffer("place", positions(D), persistent=False)

    def forward(self, x, shown=None):
        h = self.enter(x) + self.place
        if shown is not None:
            h = take(h, shown)                           # hidden patches never enter
        for block in self.blocks:
            h = block(h)
        return self.norm(h)


class Predictor(nn.Module):
    def __init__(self, answers=D, told_where=True):
        super().__init__()
        self.enter, self.mask_token = nn.Linear(D, NARROW), nn.Parameter(torch.zeros(1, 1, NARROW))
        self.blocks, self.norm, self.leave = nn.ModuleList([Block(NARROW)]), nn.LayerNorm(NARROW), nn.Linear(NARROW, answers)
        self.told_where = told_where
        self.register_buffer("place", positions(NARROW), persistent=False)

    def forward(self, h, order):
        shown, back = h.shape[1], order.argsort(1)
        holes = self.mask_token.expand(len(h), N - shown, -1)
        where = self.place
        if not self.told_where:                          # only the holes lose their place
            where = where * (back < shown)[..., None]
        h = take(torch.cat([self.enter(h), holes], 1), back) + where
        for block in self.blocks:
            h = block(h)
        return self.leave(self.norm(h))


def describe(target_net, x):
    """Features of the WHOLE picture, each patch brought to mean 0 and spread 1. Holes are picked out afterwards."""
    return F.layer_norm(target_net(x), (D,))


def step(encoder, predictor, target_net, optimiser, x, order, asked, shown, m=0.996):
    """One step. order, asked: from holes.choose."""
    forecast = predictor(encoder(x, order[:, :shown]), order)
    with torch.no_grad():                                # one-sided correction
        wanted = describe(target_net, x)
    loss = ((forecast - wanted) ** 2).mean(-1)[asked].mean()             # only the target patches count
    optimiser.zero_grad(); loss.backward(); optimiser.step()
    with torch.no_grad():                                # the slow copy follows
        for slow, new in zip(target_net.parameters(), encoder.parameters()):
            slow.mul_(m).add_(new, alpha=1 - m)
    return loss.item()


if __name__ == "__main__":
    from holes import SHOWN, choose
    from quilts import draw, patches
    torch.manual_seed(0); torch.set_num_threads(1)
    x, g = torch.tensor(patches(draw(64, 0)[0])), torch.Generator().manual_seed(0)
    encoder, predictor = Encoder(), Predictor(); target_net = copy.deepcopy(encoder)
    optimiser = torch.optim.AdamW([*encoder.parameters(), *predictor.parameters()], 1e-3, weight_decay=0.05)
    order, asked = choose(64, g)
    print("shown to the encoder", tuple(encoder(x, order[:, :SHOWN]).shape), "| target network sees", tuple(x.shape),
          "| targets per picture", asked.sum(1).tolist()[:6], "...")
    for t in range(3):
        print(f"step {t + 1}: loss {step(encoder, predictor, target_net, optimiser, x, *choose(64, g), SHOWN):.3f}")
    count = lambda net: sum(p.numel() for p in net.parameters())
    print(f"numbers in the encoder {count(encoder):,}, in the predictor {count(predictor):,}")
