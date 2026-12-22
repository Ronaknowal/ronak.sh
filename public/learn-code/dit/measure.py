"""How the lesson's experiments score a trained network from runs/ (see train_runs.py):

  noise error   mean squared error of the predicted noise on the 271 test images (lower is better)
  Frechet       distance between 540 samples and the 540 held-out images in the features of a
                small digit classifier (ldm_core.Judge), one value per sampling noise
  right digit   share of samples a second classifier reads as the digit that was asked for
Samples use 100 deterministic DDIM steps and ask for the held-out images' own labels."""
import numpy as np
import torch

from dit_core import build, noise_error
from ldm_core import Judge, Schedule, as_images, as_pixels, ddim_sample, linear_betas, load_digit_splits

torch.set_num_threads(1)
pixels, labels, train, val, test = load_digit_splits()
held = np.concatenate([val, test])
judge, sched = Judge(pixels, labels, train), Schedule(linear_betas(1000))
x_test, y_test, asked = as_images(pixels[test]), torch.tensor(labels[test]), torch.tensor(labels[held])
SAMPLINGS = (10, 11, 12)


def network(name, seed, step):
    net = build(name)
    net.load_state_dict(torch.load(f"runs/{name}-{seed}.pt")[step])
    return net.eval()


def draw(net, noise_seed):
    z, _ = ddim_sample(net, sched, len(held), (1, 8, 8), S=100, context=asked,
                       generator=torch.Generator().manual_seed(noise_seed))
    return as_pixels(z)


def score(name, seed, step, samplings=SAMPLINGS):
    net = network(name, seed, step)
    images = [draw(net, s) for s in samplings]
    return {"error": noise_error(net, sched, x_test, y_test),
            "frechet": [judge.frechet(i, pixels[held]) for i in images],
            "right": [float((judge.digits(i) == labels[held]).mean()) for i in images],
            "images": images[0]}


def nearest(images):
    """Median distance (root mean square per pixel) from each image to its closest training image."""
    d = np.sqrt(((images[:, None] - pixels[train][None]) ** 2).mean(-1))
    return float(np.median(d.min(1)))


def spread(values, digits=2):
    return f"{np.mean(values):.{digits}f} ({min(values):.{digits}f} to {max(values):.{digits}f})"
