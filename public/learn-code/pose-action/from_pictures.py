"""From drawn clips to action names: picture -> joints -> action. Usage: from_pictures.py MAP_RATE STEPS"""
import json
import sys
from pathlib import Path

import numpy as np
import torch

import figures
from actions import CEILING, HEAD, fit_all, hip_and_torso, make_clips, prepare, show
from score_pose import load
from train_pose import fitted_peak, predict


def draw_clip(p, rng):
    """Each frame cropped by its true box and scaled as in training. Returns pictures and the way back."""
    facing, torso = p[:, 1, 0].mean() > p[:, 2, 0].mean(), hip_and_torso(p[None])[1][0].mean()
    look, out, back = (int(rng.integers(60, 200)), int(rng.integers(1 << 30))), [], []
    for q in p:
        low, high = q.min(0), q.max(0)
        zoom = .8 * figures.SIZE / ((high - low).max() + .5 * torso)
        move = figures.SIZE / 2 - zoom * (low + high) / 2
        out.append(figures.draw(zoom * q + move, zoom * torso, facing, [], look))
        back.append((zoom, *move))
    return np.array(out), np.array(back)


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    torch.set_num_threads(4)
    rng = np.random.default_rng(77)
    clean, y, _ = make_clips(203, 40)
    drawn = [draw_clip(p, rng) for p in clean]
    img, back = np.concatenate([d[0] for d in drawn]), np.stack([d[1] for d in drawn])
    net = load("map", float(sys.argv[1]), 0, int(sys.argv[2]))
    found = np.concatenate([fitted_peak(predict(net, img[i:i + 1000])).numpy() for i in range(0, len(img), 1000)])
    found = (found.reshape(clean.shape) - back[:, :, None, 1:]) / back[:, :, None, :1]
    error = np.linalg.norm(found - clean, axis=-1) / hip_and_torso(clean)[1].mean(1)[:, None, None]
    print(f"{len(img)} drawn frames; joints found: median error {np.median(error):.3f}, mean {error.mean():.3f} torso lengths,"
          f" over .3 in {(error > .3).mean():.2%}\n")
    flicker = clean.copy()
    change = rng.random(clean.shape[:2]) < .5
    flicker[change] = flicker[change][:, figures.OTHER_SIDE]
    inputs = {"true joints": clean, "joints found in the pictures": found,
              "left and right exchanged, whole clip": clean[:, :, figures.OTHER_SIDE], "exchanged in random frames": flicker}
    models, saved = fit_all(), {"action": "".join(map(str, y))}
    for name, x in inputs.items():
        print(f"\n{name}\n{HEAD}")
        for m, f in models.items():
            said = f(prepare(x))
            show(m, said == y, y)
            saved[f"{name} | {m}"] = "".join(map(str, said))  # one digit per clip
    Path(__file__).with_name("picture_answers.json").write_text(json.dumps(saved, indent=0))
    print("\n" + CEILING)
