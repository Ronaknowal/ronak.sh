"""Make the practice dataset: small 4 x 4 images, each showing one bar.

A bar is a full row or a full column of the image (8 possible bars). Its brightness is
drawn between 0.5 and 1.0, and every pixel gets a little Gaussian noise (standard
deviation 0.05), clipped to [0, 1]. Writes bars.csv: one image per line, the bar's name
first ("row0" ... "col3"), then the 16 pixel values row by row, and a split column.
"""
import csv

import numpy as np

rng = np.random.default_rng(31)
bars = [("row", i) for i in range(4)] + [("col", i) for i in range(4)]
rows = []
for kind, index in bars:
    for _ in range(50):
        image = np.zeros((4, 4))
        if kind == "row":
            image[index, :] = rng.uniform(0.5, 1.0)
        else:
            image[:, index] = rng.uniform(0.5, 1.0)
        image = np.clip(image + rng.normal(0.0, 0.05, size=(4, 4)), 0.0, 1.0)
        rows.append((f"{kind}{index}", image.ravel()))

order = rng.permutation(len(rows))
split = np.empty(len(rows), dtype=object)
split[order[:280]], split[order[280:340]], split[order[340:]] = "train", "validation", "test"
with open("bars.csv", "w", newline="") as f:
    writer = csv.writer(f)
    writer.writerow(["bar"] + [f"p{i}" for i in range(16)] + ["split"])
    for (name, pixels), part in zip(rows, split):
        writer.writerow([name] + [f"{v:.3f}" for v in pixels] + [part])
counts = {part: int((split == part).sum()) for part in ("train", "validation", "test")}
print(f"wrote bars.csv: {len(rows)} images of 16 pixels, {counts}")
