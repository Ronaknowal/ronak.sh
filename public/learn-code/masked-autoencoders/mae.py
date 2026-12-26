"""A small masked autoencoder, one network, written to be read. PyTorch.

x: pictures as patches (B, N, 16). Hidden patches never enter the encoder.
"""
import numpy as np
import torch
from torch import nn

from mats import GRID, N

D, DEC = 64, 48                       # width of the encoder and of the decoder


def positions(width):
    """Fixed row and column waves, (1, N, width)."""
    place = torch.arange(GRID).float()
    speed = 30.0 ** (-torch.arange(width // 4) / (width // 4))
    wave = torch.cat([torch.sin(place[:, None] * speed), torch.cos(place[:, None] * speed)], 1)
    return torch.cat([wave[:, None].expand(GRID, GRID, -1), wave[None].expand(GRID, GRID, -1)], -1).reshape(1, N, width)


class Block(nn.Module):
    def __init__(self, d, heads=4):
        super().__init__()
        self.heads = heads
        self.norm1, self.qkv, self.out = nn.LayerNorm(d), nn.Linear(d, 3 * d), nn.Linear(d, d)
        self.norm2, self.up, self.down = nn.LayerNorm(d), nn.Linear(d, 2 * d), nn.Linear(2 * d, d)

    def forward(self, h):
        B, T, d = h.shape
        q, k, v = self.qkv(self.norm1(h)).view(B, T, 3, self.heads, d // self.heads).permute(2, 0, 3, 1, 4)
        look = torch.softmax(q @ k.transpose(-2, -1) / k.shape[-1] ** 0.5, -1)
        h = h + self.out((look @ v).transpose(1, 2).reshape(B, T, d))
        return h + self.down(nn.functional.gelu(self.up(self.norm2(h))))


class Encoder(nn.Module):
    def __init__(self):
        super().__init__()
        self.enter = nn.Linear(16, D)
        self.blocks = nn.ModuleList(Block(D) for _ in range(3))
        self.norm = nn.LayerNorm(D)
        self.register_buffer("place", positions(D), persistent=False)

    def forward(self, x, keep=None):
        h = self.enter(x) + self.place                   # every patch learns where it sits ...
        if keep is not None:
            h = take(h, keep)                            # ... and then the hidden ones are left out
        for block in self.blocks:
            h = block(h)
        return self.norm(h)


class Decoder(nn.Module):
    def __init__(self, answers=16):
        super().__init__()
        self.enter = nn.Linear(D, DEC)
        self.mask_token = nn.Parameter(torch.zeros(1, 1, DEC))
        self.blocks = nn.ModuleList([Block(DEC)])
        self.norm, self.leave = nn.LayerNorm(DEC), nn.Linear(DEC, answers)
        self.register_buffer("place", positions(DEC), persistent=False)

    def forward(self, h, put_back):
        h = self.enter(h)
        holes = self.mask_token.expand(len(h), N - h.shape[1], -1)      # one shared vector for every hole
        h = take(torch.cat([h, holes], 1), put_back) + self.place       # back in order, then places again
        for block in self.blocks:
            h = block(h)
        return self.leave(self.norm(h))


def take(h, index):
    """Pick rows (patches) by number, separately for every picture."""
    return h.gather(1, index[..., None].expand(-1, -1, h.shape[-1]))


def random_mask(noise, r_mask):
    """noise (B, N): one random number per patch. The smallest stay visible."""
    visible = round(noise.shape[1] * (1 - r_mask))
    shuffle = noise.argsort(1)                           # shuffle[i] = which patch comes to place i
    put_back = shuffle.argsort(1)                        # the inverse order
    return shuffle[:, :visible], shuffle[:, visible:], put_back


def hole_loss(answer, wanted, hidden):
    """Average squared miss, in the holes only."""
    return ((take(answer, hidden) - take(wanted, hidden)) ** 2).mean()


def features(encoder, x):
    """What is kept: the average over all patches of the whole, uncovered picture."""
    with torch.no_grad():
        return encoder(x).mean(1)


if __name__ == "__main__":
    from mats import SCALE, even_out, make_mats, patches
    torch.manual_seed(0); torch.set_num_threads(1)
    x = torch.tensor(patches(make_mats(4, 0)["x"] / SCALE)).float()
    encoder, decoder = Encoder(), Decoder()
    keep, hidden, put_back = random_mask(torch.rand(4, N), 0.75)
    seen = encoder(x, keep)
    answer = decoder(seen, put_back)
    print("patches ", tuple(x.shape), "-> seen by the encoder", tuple(seen.shape), "-> answered", tuple(answer.shape))
    print(f"loss on brightness {hole_loss(answer, x, hidden).item():.3f}, "
          f"on evened-out patches {hole_loss(answer, torch.tensor(even_out(x.numpy())), hidden).item():.3f}")
    order = torch.cat([keep, hidden], 1)
    print("put back in order:", bool((take(order[..., None], put_back)[..., 0] == torch.arange(N)).all()))
    y = x.clone(); y[0, hidden[0, 0]] += 5               # change one hidden patch
    print("a hidden patch changes: what the encoder gives", "stays the same" if torch.equal(encoder(y, keep), seen) else "changes",
          f"| loss {hole_loss(answer, x, hidden).item():.3f} -> {hole_loss(answer, y, hidden).item():.3f}")
    answer.retain_grad(); hole_loss(answer, x, hidden).backward()
    print("largest gradient at a visible patch's answer:", take(answer.grad, keep).abs().max().item())
    count = lambda m: sum(p.numel() for p in m.parameters())
    print(f"numbers in the encoder {count(encoder):,}, in the decoder {count(decoder):,}")
