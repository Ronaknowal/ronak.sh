"""Fit fog on a 64 x 64 grid to rows of pixels: guess, render, compare, push the error back.
python fit_grid.py            one fit: scene 1, 16 pictures (about half a minute on one processor core)
python fit_grid.py --all      the seven fits shown on the page
python fit_grid.py --starts   the fits with 4 and 16 pictures again, from two other random starts"""
import argparse, json
import numpy as np
import torch
import torch.nn.functional as fn
from floor_plan import *

torch.set_num_threads(1)
NEAR, FAR = 1.2, 4.8                     # every ray is asked between these distances
BACKGROUND = torch.tensor(BACK, dtype=torch.float32)


class Grid(torch.nn.Module):
    """Four numbers per cell: one for density, three for colour. Values between cell centres are mixed."""
    def __init__(self, seed=0, cells=64):
        super().__init__()
        g = torch.Generator().manual_seed(seed)
        thin = -3 + .1 * torch.randn(1, cells, cells, generator=g)
        greyish = .1 * torch.randn(3, cells, cells, generator=g)
        self.cells = torch.nn.Parameter(torch.cat([thin, greyish])[None])

    def forward(self, places):
        raw = fn.grid_sample(self.cells, (places / HALF)[None], align_corners=False)[0]
        inside = (places.abs() < HALF).all(-1)
        return 10 * fn.softplus(raw[0]) * inside, torch.sigmoid(raw[1:]).permute(1, 2, 0)


def render(field, starts, directions, steps, generator=None):
    """The pixel of each ray: the sum of arrives * stops * colour, plus what is left for the background."""
    step = (FAR - NEAR) / steps
    within = torch.rand(len(starts), steps, generator=generator) if generator else torch.full((len(starts), steps), .5)
    r = NEAR + (torch.arange(steps) + within) * step                # one place inside each step
    density, colour = field(starts[:, None] + r[..., None] * directions[:, None])
    stops = 1 - torch.exp(-density * step)
    arrives = torch.cumprod(torch.cat([torch.ones(len(starts), 1), 1 - stops + 1e-10], 1), 1)
    weight = arrives[:, :-1] * stops
    pixel = (weight[..., None] * colour).sum(1) + arrives[:, -1:] * BACKGROUND
    return pixel, (weight * r).sum(1) / weight.sum(1).clamp_min(1e-6)


def fit(scene, angles, steps=300, seed=0, keep=()):
    cameras = [camera(a) for a in angles]
    starts, directions = [torch.tensor(v, dtype=torch.float32) for v in rays(cameras)]
    photo = torch.tensor(take_pictures(scene, cameras), dtype=torch.float32).reshape(-1, 3)
    grid, g = Grid(seed), torch.Generator().manual_seed(seed + 100)
    optimiser, kept = torch.optim.Adam(grid.parameters(), lr=.1), {}
    for i in range(steps + 1):
        if i in keep:
            kept[i] = plan(grid)
        if i == steps:
            break
        chosen = torch.randint(len(starts), (512,), generator=g)
        pixel, _ = render(grid, starts[chosen], directions[chosen], 64, g)
        loss = ((pixel - photo[chosen]) ** 2).mean()
        optimiser.zero_grad(); loss.backward(); optimiser.step()
    return grid, kept


@torch.no_grad()
def picture(grid, angles):
    starts, directions = [torch.tensor(v, dtype=torch.float32) for v in rays([camera(a) for a in angles])]
    pixel, distance = render(grid, starts, directions, 192)
    return pixel.reshape(-1, W, 3).numpy(), distance.numpy()


@torch.no_grad()
def plan(grid):
    """Density and colour at the 64 x 64 cell centres, for drawing. Row 0 is Z = -1.5."""
    m = (torch.arange(64) + .5) / 64 * 2 * HALF - HALF
    density, colour = grid(torch.stack(torch.meshgrid(m, m, indexing="xy"), -1))
    return dict(density=density.numpy().round(1).tolist(), colour=(colour * 255).round().int().tolist())


def run(scene, views, arc, save):
    training, test = training_angles(views, arc), test_angles(scene)
    grid, kept = fit(scene, training, keep=(0, 30, 100, 300) if save and (scene, views, arc) == (1, 16, 360) else ())
    truth, known = (take_pictures(scene, [camera(a) for a in v]) for v in (test, training))
    made, distance = picture(grid, test)
    copied = known[gap(test, training)[1]]
    true_distance = look(scene, *rays([camera(a) for a in test]))[1]
    seen = np.isfinite(true_distance)
    off = float(np.median(np.abs(distance - true_distance)[seen]))
    remembered = decibels(picture(grid, training)[0], known)
    name = f"scene {scene}, {views:2d} pictures" + ("" if arc == 360 else f" on {arc} degrees")
    groups = {"test": np.ones(24, bool)} if arc == 360 else {"inside": test <= training[-1], "outside": test > training[-1]}
    print(f"{name}: training {remembered:.1f} dB; " + "; ".join(
        f"{g} views ({m.sum()}) {decibels(made[m], truth[m]):.1f} dB, copying {decibels(copied[m], truth[m]):.1f} dB"
        for g, m in groups.items()) + f"; distance off by {off:.3f} units (median)", flush=True)
    if save:
        data = dict(scene=scene, views=views, arc=arc, training_angles=training.tolist(), test_angles=test.tolist(),
                    training_db=remembered, test_db=decibels(made, truth), copied_db=decibels(copied, truth),
                    test_db_each=[decibels(a, b) for a, b in zip(made, truth)],
                    copied_db_each=[None if np.array_equal(a, b) else decibels(a, b) for a, b in zip(copied, truth)], median_distance_error=off,
                    test_pictures=(made.clip(0, 1) * 255).round().astype(int).tolist(), plan=plan(grid), snapshots=kept)
        with open(f"grid-scene{scene}-views{views}{'' if arc == 360 else '-half'}.json", "w") as f:
            json.dump(data, f, separators=(",", ":"))


def other_starts():
    rows = []
    for scene in (1, 2):
        for views in (4, 16):
            training, test = training_angles(views), test_angles(scene)
            truth, known = (take_pictures(scene, [camera(a) for a in v]) for v in (test, training))
            for start in (1, 2):
                grid, _ = fit(scene, training, seed=start)
                made = picture(grid, test)[0]
                rows.append(dict(scene=scene, views=views, start=start, training_db=decibels(picture(grid, training)[0], known),
                                 test_db=decibels(made, truth), test_db_each=[decibels(a, b) for a, b in zip(made, truth)]))
                print(f"scene {scene}, {views:2d} pictures, start {start}: training {rows[-1]['training_db']:.1f} dB;"
                      f" test {rows[-1]['test_db']:.1f} dB", flush=True)
    with open("grid-starts.json", "w") as f:
        json.dump(rows, f, separators=(",", ":"))


if __name__ == "__main__":
    ask = argparse.ArgumentParser()
    ask.add_argument("--scene", type=int, default=1); ask.add_argument("--views", type=int, default=16)
    ask.add_argument("--arc", type=int, default=360); ask.add_argument("--all", action="store_true"); ask.add_argument("--starts", action="store_true")
    a = ask.parse_args()
    if a.starts:
        other_starts(); raise SystemExit
    planned = [(1, 4, 360), (1, 16, 360), (1, 48, 360), (2, 4, 360), (2, 16, 360), (1, 16, 180), (2, 16, 180)]
    for job in planned if a.all else [(a.scene, a.views, a.arc)]:
        run(*job, save=a.all)
