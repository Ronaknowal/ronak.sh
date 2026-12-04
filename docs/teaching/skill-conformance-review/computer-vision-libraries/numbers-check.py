"""Recompute every number the Computer Vision Libraries lesson states outside its programme output.

Run: python -B numbers-check.py (NumPy, OpenCV and torchvision installed). Prints each check and
fails on the first mismatch.
"""
import numpy as np
import cv2
import torch
import torchvision
from torchvision import tv_tensors
from torchvision.transforms import v2


def same(label, got, want, tol=1e-9):
    got_a, want_a = np.asarray(got, dtype=float), np.asarray(want, dtype=float)
    assert got_a.shape == want_a.shape and np.allclose(got_a, want_a, atol=tol), (label, got, want)
    print(f"{label}: {np.asarray(got).tolist()}")


print("versions:", np.__version__, cv2.__version__, torch.__version__, torchvision.__version__)

# Section 1: one pixel through channel order, scaling and normalization.
rgb = np.array([[[255, 64, 0]]], dtype=np.uint8)
same("BGR of [255, 64, 0]", cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR)[0, 0], [0, 64, 255])
scaled = rgb[0, 0] / 255
same("scaled (3 decimals)", np.round(scaled, 3), [1, 0.251, 0])
same("normalized mean 0.5 sd 0.25 (3 decimals)", np.round((scaled - 0.5) / 0.25, 3), [2, -0.996, -2])
image = np.zeros((4, 6, 3), dtype=np.uint8); image[1:3, 1:4] = [255, 64, 0]
chw = torch.from_numpy(image).permute(2, 0, 1)
same("CHW shape", list(chw.shape), [3, 4, 6])
same("CHW values at pixel (1, 1)", chw[:, 1, 1], [255, 64, 0])
same("NCHW shape", list(chw.unsqueeze(0).shape), [1, 3, 4, 6])

# Section 2: valid filters on the 0-15 ramp.
ramp = np.arange(16, dtype=float).reshape(4, 4)
windows = np.lib.stride_tricks.sliding_window_view(ramp, (3, 3))
mean = np.full((3, 3), 1 / 9)
difference = np.array([[-1, 0, 1]] * 3, dtype=float)
same("mean outputs", np.einsum("ijuv,uv->ij", windows, mean), [[5, 6], [9, 10]])
same("difference outputs", np.einsum("ijuv,uv->ij", windows, difference), [[6, 6], [6, 6]])
same("flipped difference outputs", np.einsum("ijuv,uv->ij", windows, difference[::-1, ::-1]), [[-6, -6], [-6, -6]])
edited = ramp.copy(); edited[1, 1] = 14
same("mean outputs after +9 at (1, 1)", np.einsum("ijuv,uv->ij", np.lib.stride_tricks.sliding_window_view(edited, (3, 3)), mean), [[6, 7], [10, 11]])

# Section 3: box geometry.
same("flipped box at W = 6", [6 - 4, 1, 6 - 1, 3], [2, 1, 5, 3])
same("crop left 2 width 3", [max(0, min(3, 1 - 2)), 1, max(0, min(3, 4 - 2)), 3], [0, 1, 2, 3])
same("then flip in width 3", [3 - 2, 1, 3 - 0, 3], [1, 1, 3, 3])

# Section 4: resizing the mask row [0, 0, 2, 2] to length 8.
row = np.array([[0, 0, 2, 2]], dtype=np.float32)
same("cv2 bilinear float32", cv2.resize(row, (8, 1), interpolation=cv2.INTER_LINEAR), [[0, 0, 0, 0.5, 1.5, 2, 2, 2]])
same("cv2 bilinear uint8", cv2.resize(row.astype(np.uint8), (8, 1), interpolation=cv2.INTER_LINEAR), [[0, 0, 0, 1, 2, 2, 2, 2]])
same("cv2 nearest", cv2.resize(row, (8, 1), interpolation=cv2.INTER_NEAREST), [[0, 0, 0, 0, 2, 2, 2, 2]])
same("torchvision Image bilinear float", v2.Resize((1, 8), antialias=False)(tv_tensors.Image(torch.tensor(row)[None])), [[[0, 0, 0, 0.5, 1.5, 2, 2, 2]]])
same("torchvision Image bilinear uint8", v2.Resize((1, 8), antialias=False)(tv_tensors.Image(torch.tensor(row, dtype=torch.uint8)[None])), [[[0, 0, 0, 1, 2, 2, 2, 2]]])
same("torchvision Mask", v2.Resize((1, 8))(tv_tensors.Mask(torch.tensor(row, dtype=torch.uint8))), [[0, 0, 0, 0, 2, 2, 2, 2]])

# Practice 1.
p = np.array([0, 128, 255]) / 255
same("practice 1 normalized", (p - 0.5) / 0.5, [-1, 1 / 255, 1])
# Practice 2.
x1, x2 = max(0, min(4, 2 - 4)), max(0, min(4, 7 - 4))
same("practice 2 cropped then flipped", [4 - x2, 1, 4 - x1, 5], [1, 1, 4, 5])
# Practice 3: a corner kernel on the thermal patch, scratch and OpenCV.
patch = np.array([[4, 9, 2, 6], [3, 5, 7, 1], [8, 0, 6, 2]], dtype=float)
corner = np.zeros((3, 3)); corner[0, 0] = 1
w3 = np.lib.stride_tricks.sliding_window_view(patch, (3, 3))
same("practice 3 correlation", np.einsum("ijuv,uv->ij", w3, corner), [[4, 9]])
same("practice 3 convolution", np.einsum("ijuv,uv->ij", w3, corner[::-1, ::-1]), [[6, 2]])
same("practice 3 OpenCV filter2D interior", cv2.filter2D(patch, cv2.CV_64F, corner, borderType=cv2.BORDER_CONSTANT)[1:-1, 1:-1], [[4, 9]])
print("all lesson numbers check")
