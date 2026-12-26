"""Practice 4. A loader for the turning exam. Something is wrong with it.

To save disk space it keeps the turned copies as JPEG files. This program trains the exam on blank
paper: no house, no lamp, no light, no date.
"""
import io

import numpy as np
import torch
import torch.nn.functional as F
from PIL import Image

import prints
from turns import network, pixels_in, run


def as_jpeg(picture):
    file = io.BytesIO()
    Image.fromarray((picture.transpose(1, 2, 0) * 255).astype(np.uint8)).save(file, "JPEG", quality=60)
    return np.asarray(Image.open(file), np.float32).transpose(2, 0, 1) / 255


def load(picture, k):
    """The picture after k quarter turns, as the network will see it."""
    if k == 0:
        return picture
    return as_jpeg(prints.turn(picture, k))


def exam_on_blank_paper(load, steps=300, seed=0):
    torch.manual_seed(seed); torch.set_num_threads(1)
    paper = prints.make(1500, 77, light=0, date=False, thing=False)[0]
    copies = np.stack([[load(p, k) for k in range(4)] for p in paper])       # papers x turns x 3 x 32 x 32
    seen, new = pixels_in(copies[:1000]), copies[1000:]
    encoder, head = network(); net = torch.nn.Sequential(encoder, head)
    optimiser = torch.optim.Adam(net.parameters(), 0.003)
    for _ in range(steps):
        x = seen[torch.randint(0, 1000, (16,))]
        loss = F.cross_entropy(net(x.flatten(0, 1)), torch.arange(4).repeat(16))
        optimiser.zero_grad(); loss.backward(); optimiser.step()
    return np.mean([run(net, new[:, k]).argmax(1) == k for k in range(4)])


if __name__ == "__main__":
    print(f"exam score on new blank paper: {exam_on_blank_paper(load):.2f}")
