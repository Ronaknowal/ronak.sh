"""Three image domains built from scikit-learn's bundled 8x8 handwritten digits.

upright  : the images as scanned
rotated  : each image turned 90 degrees anticlockwise
inverted : ink and paper swapped (16 - pixel)

Images are split once, by image, into train / validation / test, and every
domain uses the same split, so no test image (in any domain) is ever trained on.
"""
import numpy as np
import torch
from torch import nn
from sklearn.datasets import load_digits

DOMAINS = ("upright", "rotated", "inverted")


def transform(images, domain):
    if domain == "upright":
        return images
    if domain == "rotated":
        return np.rot90(images, k=1, axes=(1, 2))
    if domain == "inverted":
        return 16.0 - images
    raise ValueError(domain)


def load_splits(seed=0):
    digits = load_digits()
    images, labels = digits.images.astype(np.float32), digits.target
    order = np.random.default_rng(seed).permutation(len(labels))
    n_train, n_val = int(0.6 * len(order)), int(0.2 * len(order))
    parts = {"train": order[:n_train], "val": order[n_train:n_train + n_val],
             "test": order[n_train + n_val:]}
    data = {}
    for domain in DOMAINS:
        for part, idx in parts.items():
            x = transform(images[idx], domain).reshape(len(idx), 64) / 16.0
            data[domain, part] = (torch.tensor(x.copy()), torch.tensor(labels[idx]))
    check_disjoint(data)
    return data


def check_disjoint(data):
    """No test or validation image, in any domain, equals a training image in any domain."""
    train = {tuple(row) for d in DOMAINS for row in data[d, "train"][0].numpy().round(4)}
    for d in DOMAINS:
        for part in ("val", "test"):
            rows = data[d, part][0].numpy().round(4)
            assert not any(tuple(r) in train for r in rows), (d, part)
            assert len({tuple(r) for r in rows}) == len(rows), (d, part, "duplicate")


def make_model(seed, width=256):
    torch.manual_seed(seed)
    return nn.Sequential(nn.Linear(64, width), nn.ReLU(), nn.Linear(width, width), nn.ReLU(),
                         nn.Linear(width, 10))


def train(model, x, y, epochs, lr, seed, weight_decay=0.0, batch=64):
    """Plain mini-batch SGD with momentum; the data order is fixed by `seed`."""
    g = torch.Generator().manual_seed(seed)
    opt = torch.optim.SGD(model.parameters(), lr=lr, momentum=0.9, weight_decay=weight_decay)
    loss_fn = nn.CrossEntropyLoss()
    model.train()
    for _ in range(epochs):
        for idx in torch.randperm(len(y), generator=g).split(batch):
            opt.zero_grad()
            loss_fn(model(x[idx]), y[idx]).backward()
            opt.step()
    model.eval()
    return model


def pretrain_base(data, seed=0):
    """The 'pretraining' mix: all upright training images plus a few rotated and inverted ones."""
    xu, yu = data["upright", "train"]
    xr, yr = data["rotated", "train"]
    xi, yi = data["inverted", "train"]
    n = int(0.03 * len(yu))
    x = torch.cat([xu, xr[:n], xi[-n:]])
    y = torch.cat([yu, yr[:n], yi[-n:]])
    return clone(train(make_model(seed), x, y, epochs=30, lr=0.05, seed=seed + 1).state_dict())


@torch.no_grad()
def accuracy(model, state, x, y):
    model.load_state_dict(state)
    return float((model(x).argmax(1) == y).float().mean())


@torch.no_grad()
def loss(model, state, x, y):
    model.load_state_dict(state)
    return float(nn.functional.cross_entropy(model(x), y))


def clone(state):
    return {k: v.detach().clone() for k, v in state.items()}
