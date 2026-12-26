"""A small picture encoder and its ordinary training. Needs PyTorch.

    rows, labels = rows_of(world, parts["train"])
    pictures = world.flat()
    encoder = train(pictures[rows], labels, seed=0, passes=8)
    after  = feats(encoder, pictures, unit_length=True)
    before = feats(make_encoder(seed=0), pictures, unit_length=True)      # the same start, untrained

For the same numbers every time, call torch.set_num_threads(1) in your own program first.
"""
import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F


def make_encoder(seed, channels=32):
    """20 x 20 picture -> channels * 4 numbers. Three rounds of: look for 3 x 3 patterns, halve."""
    torch.manual_seed(seed)
    layers = []
    incoming = 1
    for _ in range(3):
        layers += [nn.Conv2d(incoming, channels, 3, padding=1, bias=False),
                   nn.BatchNorm2d(channels), nn.ReLU(), nn.MaxPool2d(2)]
        incoming = channels
    return nn.Sequential(*layers, nn.Flatten())


def as_pictures(rows):
    return torch.as_tensor(np.asarray(rows, np.float32)).view(-1, 1, 20, 20)


def feats(encoder, pictures, unit_length=False):
    """float32 [B, numbers]. Batch norm uses its stored averages here, so that a picture's
    features do not depend on the pictures beside it."""
    was_training = encoder.training
    encoder.eval()
    with torch.no_grad():
        blocks = [encoder(as_pictures(pictures[i:i + 400])) for i in range(0, len(pictures), 400)]
    encoder.train(was_training)
    features = torch.cat(blocks)
    if unit_length:
        features = F.normalize(features, dim=1)
    return features.numpy()


def train(pictures, labels, seed, passes=8, channels=32, rate=2e-3, batch=128):
    """Train the encoder with one extra layer that names the training classes; return the encoder.

    labels run from 0 to C - 1, as rows_of gives them. The extra layer is thrown away.
    """
    labels = np.asarray(labels)
    classes = len(np.unique(labels))
    if len(labels) != len(pictures) or labels.min() != 0 or labels.max() != classes - 1:
        raise ValueError("one label per picture, using every number from 0 to C - 1")
    if len(labels) < batch:
        raise ValueError(f"fewer pictures than one batch of {batch}")
    encoder = make_encoder(seed, channels)
    namer = nn.Linear(channels * 4, classes)
    pictures, labels = as_pictures(pictures), torch.as_tensor(labels, dtype=torch.long)

    steps = len(labels) // batch
    optimiser = torch.optim.Adam([*encoder.parameters(), *namer.parameters()], rate)
    schedule = torch.optim.lr_scheduler.OneCycleLR(optimiser, 2 * rate, total_steps=passes * steps)
    encoder.train()
    for _ in range(passes):
        order = torch.randperm(len(labels))
        for step in range(steps):
            chosen = order[step * batch:(step + 1) * batch]
            loss = F.cross_entropy(namer(encoder(pictures[chosen])), labels[chosen])
            optimiser.zero_grad()
            loss.backward()
            optimiser.step()
            schedule.step()
    return encoder.eval()
