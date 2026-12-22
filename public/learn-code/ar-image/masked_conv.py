"""Masks A and B by hand, what a stack of masked convolutions can see, and the blind spot."""
import torch

from ar_common import SIDE, MaskedConv, StackedPixelCNN, TwoStackPixelCNN, earlier, raster, with_blind_spot

print("1. One output of a 3 x 3 kernel, at the middle pixel")
patch = torch.tensor([[2., 5., 1.], [3., 4., 6.], [0., 7., 2.]])
kernel = torch.tensor([[.5, .1, -.2], [.4, .3, .6], [-.1, .2, .8]])
for name, mask in (("no mask", torch.ones(3, 3)), ("mask B ", MaskedConv("B", 1, 1, 3).mask), ("mask A ", MaskedConv("A", 1, 1, 3).mask)):
    print(f"  {name} {mask.int().tolist()}   output {(patch * kernel * mask).sum():.1f}")


def reach(model):
    """seen[i, j]: does changing pixel j change the scores of pixel i? Tested pixel by pixel."""
    torch.manual_seed(0)
    model.eval()
    torch.nn.init.normal_(model.scores.weight)                  # it starts at zero, which would hide everything
    pictures = torch.full((65, 64), 8)                          # 64 pictures with one changed pixel, and one without
    pictures[torch.arange(64), torch.arange(64)] = 15
    with torch.no_grad():
        scores = model.double()(pictures)
        return ((scores[:64] - scores[64]).abs().amax(-1) > 1e-12).T


def draw(seen, pixel):
    for r in range(SIDE):
        print("    " + " ".join("@" if r * SIDE + c == pixel else "#" if seen[pixel, r * SIDE + c] else "." for c in range(SIDE)))


flat = torch.zeros(64, 17)
pixel = 5 * SIDE + 2                                            # row 5, column 2, counted from 0
stacked, two = reach(StackedPixelCNN(flat)), reach(TwoStackPixelCNN(flat))
print("\n2. What one pixel (@) can see (#), found by changing each pixel in turn")
print("  one stack of masked 3 x 3 convolutions")
draw(stacked, pixel)
print("  a vertical and a horizontal stack")
draw(two, pixel)

allowed = earlier(raster())
print("\n3. The same test for all 64 pixels")
for name, seen in (("one stack ", stacked), ("two stacks", two)):
    print(f"  {name}: sees {int((seen & allowed).sum())} of {int(allowed.sum())} earlier pixels, and {int((seen & ~allowed).sum())} it must not see")
print(f"  the one-stack pattern equals the rule 'k rows up, at most k columns right': {bool((stacked == with_blind_spot()).all())}")


class Wrong(torch.nn.Module):
    """A stack whose layers have the given kinds."""

    def __init__(self, kinds):
        super().__init__()
        self.convs = torch.nn.ModuleList(MaskedConv(k, 1 if i == 0 else 4, 4, 3) for i, k in enumerate(kinds))
        self.scores = torch.nn.Conv2d(4, 17, 1)

    def forward(self, values):
        x = values.to(self.scores.weight.dtype).view(-1, 1, SIDE, SIDE)
        for conv in self.convs:
            x = torch.tanh(0.1 * conv(x))
        return self.scores(x).flatten(2).transpose(1, 2)


print("\n4. Three layers with the masks in the wrong places")
for kinds in ("ABB", "BBB", "AAA"):
    seen = reach(Wrong(kinds))
    print(f"  {kinds}: sees itself {bool(seen[pixel, pixel])}, sees its left neighbour {bool(seen[pixel, pixel - 1])}")

print("\n5. Share of the earlier region that n layers miss, on an endless image")
for n in (2, 5, 20, 1000):
    print(f"  n = {n:4d}: {n * (n - 1) // 2} of {2 * n * n + 2 * n} pixels, {n * (n - 1) / 2 / (2 * n * n + 2 * n):.3f}")
