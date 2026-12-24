"""Fit splats to 16 rows of pixels: project, sort, blend, compare; copy, split and remove on the way.
python fit_splats.py            one fit: scene 1 with adding and removing (about half a minute)
python fit_splats.py --all      the eight fits shown on the page"""
import argparse, json
import numpy as np
import torch
from floor_plan import *

torch.set_num_threads(1)
BACKGROUND = torch.tensor(BACK, dtype=torch.float32)
RATES = torch.tensor([.01, .01, .02, .02, .03, .05, .05, .05, .05])   # one step size per kind of number
SLOPE_LIMIT, LARGE, CLEAR = 2e-4, .08, .02

# A splat is nine numbers: centre X, Z; log of two widths; turn; opacity and three colours before the sigmoid.


def first_splats(count, g):
    return torch.cat([(torch.rand(count, 2, generator=g) - .5) * 2.6, torch.full((count, 2), float(np.log(.12))),
                      torch.rand(count, 1, generator=g) * 3.14, torch.full((count, 1), float(np.log(.1 / .9))),
                      .1 * torch.randn(count, 3, generator=g)], 1)


def draw(splats, cameras):
    """All pictures at once: (cameras, 64, 3). Also returns each splat's place in each picture."""
    place, right, forward = (torch.tensor(np.stack(v), dtype=torch.float32) for v in zip(*cameras))
    offset = splats[None, :, :2] - place[:, None]
    X, Z = (offset * right[:, None]).sum(-1), (offset * forward[:, None]).sum(-1).clamp_min(.05)
    u = F * X / Z + C
    slopes = (F / Z)[..., None] * right[:, None] - (F * X / Z ** 2)[..., None] * forward[:, None]
    c, s = splats[:, 4].cos(), splats[:, 4].sin()
    long, short = torch.stack([c, s], -1), torch.stack([-s, c], -1)
    a = splats[:, 2:4].exp()
    spread = ((slopes * long).sum(-1) * a[:, 0]) ** 2 + ((slopes * short).sum(-1) * a[:, 1]) ** 2 + .3 ** 2  # 0.3 pixel of blur
    order = torch.argsort(Z, 1)                                                  # near to far, one sort per picture
    sort = lambda v: torch.gather(v, 1, order)[:, None]
    pixels = torch.arange(W, dtype=torch.float32)[None, :, None]
    stops = torch.sigmoid(splats[:, 5])[order][:, None] * torch.exp(-.5 * (pixels - sort(u)) ** 2 / sort(spread))
    stops = (stops * (sort(Z) > .2)).clamp(max=.999)
    arrives = torch.cumprod(torch.cat([torch.ones(len(cameras), W, 1), 1 - stops], 2), 2)
    weight = arrives[..., :-1] * stops
    colour = torch.sigmoid(splats[:, 6:])[order]
    return (weight[..., None] * colour[:, None]).sum(2) + arrives[..., -1:] * BACKGROUND, u


def copy_split_remove(splats, slope, g):
    """Returns the kept splats' mask, the new splats and the three counts."""
    wanted = slope > SLOPE_LIMIT                                  # the pictures keep pulling this splat sideways
    large = splats[:, 2:4].exp().amax(1) > LARGE
    clear = torch.sigmoid(splats[:, 5]) <= CLEAR
    new = [splats[wanted & ~large].clone()]                       # small: a copy in the same place
    parent = splats[wanted & large]
    for _ in range(2):                                            # large: two smaller ones, drawn from the old one
        along = torch.randn(len(parent), 2, generator=g) * parent[:, 2:4].exp()
        c, s = parent[:, 4].cos(), parent[:, 4].sin()
        child = parent.clone()
        child[:, 0] += c * along[:, 0] - s * along[:, 1]
        child[:, 1] += s * along[:, 0] + c * along[:, 1]
        child[:, 2:4] -= float(np.log(1.6))
        new.append(child)
    return ~(wanted & large) & ~clear, torch.cat(new), [int((wanted & ~large).sum()), int((wanted & large).sum()), int(clear.sum())]


def fit(photos, cameras, control=True, count=30, steps=800, seed=0):
    g0, g = torch.Generator().manual_seed(seed), torch.Generator().manual_seed(seed + 7)
    splats = first_splats(count, g0)
    first, second = torch.zeros_like(splats), torch.zeros_like(splats)     # Adam's two running averages
    pull, seen, history = torch.zeros(len(splats)), 0, []
    for i in range(1, steps + 1):
        splats.requires_grad_(True)
        chosen = torch.randperm(len(cameras), generator=g)[:8]
        made, u = draw(splats, [cameras[j] for j in chosen])
        u.retain_grad()
        ((made - photos[chosen]) ** 2).mean().backward()
        slope = splats.grad
        with torch.no_grad():
            pull += u.grad.abs().mean(0) * len(chosen); seen += 1
            first = .9 * first + .1 * slope
            second = .999 * second + .001 * slope ** 2
            splats = splats - RATES * (first / (1 - .9 ** i)) / ((second / (1 - .999 ** i)).sqrt() + 1e-12)
            if control and i % 50 == 0 and 100 <= i <= 480:
                keep, new, counts = copy_split_remove(splats, pull / seen, g)
                splats = torch.cat([splats[keep], new])
                first, second = (torch.cat([v[keep], 0 * new]) for v in (first, second))
                history.append([i, *counts, len(splats)])
                pull, seen = torch.zeros(len(splats)), 0
        splats = splats.detach()
    return splats, history


def turned(cam, angle):
    """The same place, but the camera is believed to look a little to the side."""
    place, right, forward = cam
    c, s = np.cos(angle), np.sin(angle)
    R = np.array([[c, -s], [s, c]])
    return place, R @ right, R @ forward


def run(scene, control, draw_number, save):
    training, test = training_angles(16), test_angles(scene)
    true_cameras, new = [camera(a) for a in training], [camera(a) for a in test]
    photos = torch.tensor(take_pictures(scene, true_cameras), dtype=torch.float32)
    truth = take_pictures(scene, new)
    errors = np.random.default_rng(draw_number).normal(0, 1, 16) if draw_number else np.zeros(16)
    told = [turned(cam, e) for cam, e in zip(true_cameras, np.deg2rad(errors))]
    splats, history = fit(photos, told, control)
    with torch.no_grad():
        made = draw(splats, new)[0].numpy()
        remembered = decibels(draw(splats, told)[0].numpy(), photos.numpy())
    copied = photos.numpy()[gap(test, training)[1]]
    rms = float(np.sqrt(np.mean(errors ** 2)))
    print(f"scene {scene}, " + (f"wrong poses, draw {draw_number} (RMS {rms:.2f} degrees, {F * np.tan(np.deg2rad(rms)):.2f} pixels)" if draw_number
          else "adding and removing" if control else "the first 30 only") + f": {len(splats)} splats, training {remembered:.1f} dB, "
          f"test {decibels(made, truth):.1f} dB, copying {decibels(copied, truth):.1f} dB", flush=True)
    if save:
        name = f"splats-scene{scene}-" + (f"wrong-poses-{draw_number}" if draw_number else "control" if control else "first30")
        with open(name + ".json", "w") as f:
            json.dump(dict(scene=scene, control=control, pose_errors_degrees=errors.tolist(), rms_degrees=rms, training_db=remembered,
                           test_db=decibels(made, truth), copied_db=decibels(copied, truth), history=history,
                           test_db_each=[decibels(a, b) for a, b in zip(made, truth)],
                           test_pictures=(made.clip(0, 1) * 255).round().astype(int).tolist(),
                           splats=splats.numpy().round(4).astype(float).tolist()), f, separators=(",", ":"))


if __name__ == "__main__":
    ask = argparse.ArgumentParser()
    ask.add_argument("--scene", type=int, default=1); ask.add_argument("--first-only", action="store_true")
    ask.add_argument("--pose-draw", type=int, default=0); ask.add_argument("--all", action="store_true")
    a = ask.parse_args()
    planned = [(s, *job) for s in (1, 2) for job in ((True, 0), (False, 0), (True, 1), (True, 2))]
    for job in planned if a.all else [(a.scene, not a.first_only, a.pose_draw)]:
        run(*job, save=a.all)
