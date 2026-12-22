"""Train one model:  python train.py WEIGHTS_FOLDER NAME SEED      (NAME is one of the keys of RUNS)

Every run has the same data, steps, batch size, learning rate and dropout. Within the transformer
runs only the table of who may see whom changes, or only the class label.
"""
import sys
import time
from pathlib import Path

import torch

from ar_common import (PixelTransformer, StackedPixelCNN, TwoStackPixelCNN, bits_per_pixel, earlier, in_groups,
                       load_digit_splits, pixel_histograms, pyramid_rank, raster, spread, train_model, with_blind_spot)
from pyramid import OFFSET, to_tokens

RUNS = {
    "stacked cnn": lambda h: StackedPixelCNN(h),
    "two-stack cnn": lambda h: TwoStackPixelCNN(h),
    "raster": lambda h: PixelTransformer(earlier(raster()), h),
    "raster, blind spot": lambda h: PixelTransformer(with_blind_spot(), h),
    "spread, 64 passes": lambda h: PixelTransformer(earlier(spread()), h),
    "spread, 16 passes": lambda h: PixelTransformer(earlier(in_groups(spread(), 16)), h),
    "spread, 4 passes": lambda h: PixelTransformer(earlier(in_groups(spread(), 4)), h),
    "raster, class": lambda h: PixelTransformer(earlier(raster()), h, classes=10),
    "pyramid, 85 passes": lambda h: PixelTransformer(earlier(torch.arange(85)), h),
    "pyramid, 4 passes": lambda h: PixelTransformer(earlier(pyramid_rank()), h),
}


def data_for(name):
    """(values, labels) of the three splits in the form this run reads, and its histograms."""
    parts = load_digit_splits()
    if name.startswith("pyramid"):
        parts = [(to_tokens(x), y) for x, y in parts]
        return parts, pixel_histograms(parts[0][0], 2 * OFFSET + 1)
    return parts, pixel_histograms(parts[0][0])


def file_for(folder, name, seed):
    return Path(folder) / f"{name.replace(', ', '-').replace(' ', '-')}-{seed}.pt"


def load(folder, name, seed):
    model = RUNS[name](data_for(name)[1])
    model.load_state_dict(torch.load(file_for(folder, name, seed), weights_only=True)["weights"])
    return model.eval()


if __name__ == "__main__":
    folder, name, seed = sys.argv[1], sys.argv[2], int(sys.argv[3])
    torch.set_num_threads(1)
    parts, histograms = data_for(name)
    if not name.endswith("class"):
        parts = [(x, None) for x, _ in parts]
    torch.manual_seed(seed)
    began = time.time()
    model, valid, step = train_model(RUNS[name](histograms), parts[0], parts[1], unlabel=0.15)
    torch.save({"weights": model.state_dict(), "validation": float(valid), "step": step}, file_for(folder, name, seed))
    print(f"{name} seed {seed}: validation {valid:.4f} at step {step}, test {bits_per_pixel(model, *parts[2]).mean():.4f}, {time.time() - began:.0f} s", flush=True)
