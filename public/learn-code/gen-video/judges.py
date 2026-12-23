"""Two small networks that look at clips, and Fréchet distances in their features.

  frame reader    sees one frame and names its digit: it knows content, not motion
  motion reader   sees a whole clip and says whether the digit sets off to the left or to the right

Both are trained on clips of training digits only. `frechet` is the distance of the metrics lesson.
"""
import os

import numpy as np
import torch
from torch import nn

from clip_core import FRAMES, HIGH, WIDE, load_split, make_clips


class Reader(nn.Module):
    """Two linear layers and a readout; the 32 activations before the readout are the features."""

    def __init__(self, inputs, answers):
        super().__init__()
        self.body = nn.Sequential(nn.Flatten(), nn.Linear(inputs, 256), nn.ReLU(), nn.Linear(256, 32), nn.ReLU())
        self.answer = nn.Linear(32, answers)

    def forward(self, x):
        return self.answer(self.body(x))


def fit(reader, batch_of, steps, seed):
    g = torch.Generator().manual_seed(seed)
    opt = torch.optim.Adam(reader.parameters(), lr=1e-3)
    for step in range(steps):
        x, target = batch_of(g)
        loss = nn.functional.cross_entropy(reader(x + 0.1 * torch.randn(x.shape, generator=g)), target)
        opt.zero_grad()
        loss.backward()
        opt.step()
    return reader.eval()


def sets_off(places):
    """1 if the digit's first move goes right, 0 if it goes left."""
    return (places[:, 1] > places[:, 0]).long()


def load_judges(path="judges.pt"):
    torch.manual_seed(0)
    frame, motion = Reader(HIGH * WIDE, 10), Reader(FRAMES * HIGH * WIDE, 2)
    if os.path.exists(path):
        saved = torch.load(path)
        frame.load_state_dict(saved["frame"])
        motion.load_state_dict(saved["motion"])
        return frame.eval(), motion.eval()
    (digits, labels), _ = load_split()

    def frames(g):
        i = torch.randint(len(digits), (256,), generator=g)
        return make_clips(digits[i], frames=1, generator=g)[0], labels[i]

    def clips(g):
        i = torch.randint(len(digits), (256,), generator=g)
        x, places = make_clips(digits[i], generator=g)
        return x, sets_off(places)

    fit(frame, frames, 6000, 1)
    fit(motion, clips, 6000, 2)
    torch.save({"frame": frame.state_dict(), "motion": motion.state_dict()}, path)
    return frame, motion


def frechet(a, b):
    """Fréchet distance between Gaussians fitted to two sets of features (n, 32)."""
    a, b = a.double().numpy(), b.double().numpy()
    ca, cb = np.cov(a, rowvar=False), np.cov(b, rowvar=False)
    vals, vecs = np.linalg.eigh(ca)
    root = vecs * np.sqrt(vals.clip(0)) @ vecs.T
    cross = np.sqrt(np.linalg.eigvalsh(root @ cb @ root).clip(0)).sum()
    return max(0.0, float(((a.mean(0) - b.mean(0)) ** 2).sum() + np.trace(ca) + np.trace(cb) - 2 * cross))


@torch.no_grad()
def frame_features(reader, clips):
    return reader.body(clips.reshape(-1, HIGH, WIDE))


@torch.no_grad()
def named_digit(reader, clips, labels):
    """Share of frames in which the reader sees the digit that was asked for."""
    said = reader(clips.reshape(-1, HIGH, WIDE)).argmax(1).reshape(clips.shape[:2])
    return float((said == labels[:, None]).float().mean())
