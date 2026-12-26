"""Which patches are asked for and which are shown. PyTorch.

Blocks: four rectangles, each 15 to 20% of the grid, sides in a ratio of 0.75 to 1.5, as I-JEPA's paper has them.
Of the patches outside all blocks 20 are shown. Scattered: the same number of holes, at shuffled places.
"""
import torch

from quilts import GRID, N

SHOWN = 20


def choose(count, g, how="blocks", blocks=4, area=(0.15, 0.2), shown=SHOWN, grid=GRID):
    """order (count, N): its first `shown` entries are the visible patches. asked (count, N): True = a target.
    Both kinds of holes use the same random numbers, so they start from the same rectangles."""
    dev, N = g.device, grid * grid
    luck = lambda *shape: torch.rand(count, *shape, generator=g, device=dev)
    size, ratio, r = area[0] + (area[1] - area[0]) * luck(blocks), 0.75 + 0.75 * luck(blocks), torch.arange(grid, device=dev)
    tall = (size * N * ratio).sqrt().round().clamp(1, grid); wide = (size * N / ratio).sqrt().round().clamp(1, grid)
    top, left = (luck(blocks) * (grid - tall + 1)).floor(), (luck(blocks) * (grid - wide + 1)).floor()
    inside = lambda start, length: (r >= start[..., None]) & (r < (start + length)[..., None])
    asked = (inside(top, tall)[..., :, None] & inside(left, wide)[..., None, :]).any(1).flatten(1)
    places = luck(N).argsort(1)
    if how == "scattered":
        asked = asked.gather(1, places)
    order = (luck(N) + 10 * asked).argsort(1)            # patches outside the blocks come first, in random order
    return order, asked & ~torch.zeros_like(asked).scatter(1, order[:, :shown], True)


def piece_shows_nothing(order, asked, shown=SHOWN):
    """Share of the targets that lie in a piece of cloth without any visible patch."""
    seen = torch.zeros_like(asked).scatter(1, order[:, :shown], True).view(-1, 4, 2, 4, 2).any(4).any(2)
    return ((asked & ~seen.repeat_interleave(2, 1).repeat_interleave(2, 2).flatten(1)).sum() / asked.sum()).item()


if __name__ == "__main__":
    torch.set_num_threads(1)
    for area in ((0.15, 0.2), (0.05, 0.08)):
        for how in ("blocks", "scattered"):
            order, asked = choose(20000, torch.Generator().manual_seed(1), how, area=area)
            print(f"four blocks of {area[0]:.0%} to {area[1]:.0%}, {how:9s}: {asked.sum(1).float().mean():.1f} targets, "
                  f"{piece_shows_nothing(order, asked):.3f} of them in a piece that shows nothing")
