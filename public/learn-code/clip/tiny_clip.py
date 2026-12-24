"""A very small two-encoder model, trained from nothing on drawn shapes and their captions.

Six of the 30 colour and shape combinations never appear in training. Can the model name them?
"""
import numpy as np
import torch
from torch import nn
from torch.nn import functional as F

COLOURS = {"red": (1, .15, .15), "green": (.1, .8, .2), "blue": (.2, .35, 1), "yellow": (1, .9, .1), "purple": (.65, .2, .85), "white": (1, 1, 1)}
SHAPES = ["circle", "square", "triangle", "cross", "ring"]
WORDS = {w: i for i, w in enumerate(["a", *COLOURS, *SHAPES])}
PAIRS = [(c, s) for c in COLOURS for s in SHAPES]
UNSEEN = [("red", "triangle"), ("green", "circle"), ("blue", "cross"), ("yellow", "ring"), ("purple", "square"), ("white", "triangle")]
STEPS, BATCH = 1500, 16


def draw(colour, shape, rng):
    """A 32 x 32 picture: one shape at a random place and size on a noisy dark ground."""
    y, x = np.mgrid[0:32, 0:32]
    cx, cy, r = rng.uniform(9, 23), rng.uniform(9, 23), rng.uniform(5, 8)
    dx, dy, d = x - cx, y - cy, np.hypot(x - cx, y - cy)
    inside = {"circle": d <= r, "ring": (d <= r) & (d >= .55 * r), "square": np.maximum(abs(dx), abs(dy)) <= .85 * r,
              "triangle": (dy <= .8 * r) & (dy >= 1.9 * abs(dx) - r),
              "cross": (np.minimum(abs(dx), abs(dy)) <= .3 * r) & (np.maximum(abs(dx), abs(dy)) <= r)}[shape]
    picture = np.full((32, 32, 3), rng.uniform(.05, .35))
    picture[inside] = COLOURS[colour]
    return (picture + rng.normal(0, .04, picture.shape)).astype(np.float32).transpose(2, 0, 1)


class TinyCLIP(nn.Module):
    def __init__(self, size=64):
        super().__init__()
        self.picture = nn.Sequential(nn.Conv2d(3, 24, 3, 2, 1), nn.ReLU(), nn.Conv2d(24, 48, 3, 2, 1), nn.ReLU(),
                                     nn.Conv2d(48, 64, 3, 2, 1), nn.ReLU(), nn.Flatten(), nn.Linear(1024, 128), nn.ReLU(), nn.Linear(128, size))
        self.words = nn.EmbeddingBag(len(WORDS), size, mode="sum")  # a caption is the sum of its word vectors
        self.log_scale = nn.Parameter(torch.tensor(np.log(1 / 0.07), dtype=torch.float32))

    def forward(self, pictures, captions):
        U, V = F.normalize(self.picture(pictures), dim=1), F.normalize(self.words(captions), dim=1)
        return self.log_scale.exp().clamp(max=100) * U @ V.T


def read(pairs):
    return torch.tensor([[WORDS["a"], WORDS[c], WORDS[s]] for c, s in pairs])


def run(seed):
    rng = np.random.default_rng(seed)
    torch.manual_seed(seed)
    seen = [p for p in PAIRS if p not in UNSEEN]
    model = TinyCLIP()
    optimiser = torch.optim.AdamW(model.parameters(), 1e-3)
    own = torch.arange(BATCH)
    for _ in range(STEPS):
        batch = [seen[i] for i in rng.permutation(len(seen))[:BATCH]]  # 16 different captions, so no repeated one counts as wrong
        S = model(torch.tensor(np.stack([draw(*p, rng) for p in batch])), read(batch))
        loss = (F.cross_entropy(S, own) + F.cross_entropy(S.T, own)) / 2
        optimiser.zero_grad()
        loss.backward()
        optimiser.step()
    scores = []
    with torch.no_grad():
        for group in (seen, UNSEEN):
            truth = [p for p in group for _ in range(100)]
            answer = model(torch.tensor(np.stack([draw(*p, rng) for p in truth])), read(PAIRS)).argmax(1)  # all 30 captions compete
            scores.append(np.mean([PAIRS[a] == t for a, t in zip(answer, truth)]))
    return scores


if __name__ == "__main__":
    torch.set_num_threads(4)
    print("picture named correctly among all 30 captions; guessing 0.033")
    print("seed   24 trained combinations   6 combinations never seen in training")
    for seed in range(3):
        print("%3d            %.3f                     %.3f" % (seed, *run(seed)), flush=True)
