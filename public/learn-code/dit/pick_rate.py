"""Choose a learning rate for each kind of network before comparing them: 1,000 training steps at
five rates, scored by the noise error on the validation images. The test images play no part in
the choice. One process per network."""
from concurrent.futures import ProcessPoolExecutor

import torch

from dit_core import build, noise_error
from ldm_core import Schedule, as_images, linear_betas, load_digit_splits, train_denoiser

RATES = (1e-3, 2e-3, 4e-3, 8e-3, 1.6e-2)


def errors(name):
    torch.set_num_threads(1)
    pixels, labels, train, val, _ = load_digit_splits()
    sched = Schedule(linear_betas(1000))
    x, y = as_images(pixels[train]), torch.tensor(labels[train])
    row = []
    for lr in RATES:
        torch.manual_seed(0)
        net = build(name)
        net.load_state_dict(train_denoiser(net, sched, x, steps=1000, lr=lr, seed=0, prompts=lambda idx, g: (y[idx],)))
        row.append(noise_error(net.eval(), sched, as_images(pixels[val]), torch.tensor(labels[val])))
    return row


if __name__ == "__main__":
    names = {"conv": "convolutional", "adaln_zero": "DiT, adaLN-Zero", "adaln": "DiT, adaLN",
             "cross": "DiT, cross-attention", "incontext": "DiT, in-context"}
    print("noise error on the 269 validation images after 1,000 steps, seed 0")
    print("learning rate         " + "".join(f"{lr:10g}" for lr in RATES))
    with ProcessPoolExecutor(len(names)) as pool:
        for title, row in zip(names.values(), pool.map(errors, names)):
            print(f"{title:<22}" + "".join(f"{v:10.4f}" for v in row), flush=True)
