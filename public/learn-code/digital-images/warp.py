"""One 3 x 3 matrix for crop, resize, flip and turn, and a warp that reads backwards.

Points are in edge coordinates: (0, 0) is the outer top-left corner and the first
pixel's centre is (0.5, 0.5). M takes a source point to its output point.
"""
import cv2
import numpy as np
import torch
from PIL import Image
from torchvision.transforms import InterpolationMode
from torchvision.transforms.v2 import functional as VF


def T(tx, ty):
    return np.array([[1, 0, tx], [0, 1, ty], [0, 0, 1.0]])


def S(sx, sy):
    return np.diag([sx, sy, 1.0])


def R(degrees):
    """Positive angles turn x toward y: clockwise on the screen."""
    a = np.deg2rad(degrees)
    return np.array([[np.cos(a), -np.sin(a), 0], [np.sin(a), np.cos(a), 0], [0, 0, 1.0]])


def move(M, points):
    """Apply M to an N x 2 array of (x, y) points."""
    points = np.asarray(points, dtype=float)
    return (M @ np.c_[points, np.ones(len(points))].T).T[:, :2]


def warp(image, M, H, W, order="linear", fill=0):
    """For every output pixel centre, read the source at M^-1 of that point."""
    h, w = image.shape[:2]
    r, c = np.mgrid[:H, :W]
    source = move(np.linalg.inv(M), np.c_[c.ravel() + 0.5, r.ravel() + 0.5])
    padded = np.pad(image, [(1, 1), (1, 1)] + [(0, 0)] * (image.ndim - 2), constant_values=fill)

    def read(row, column):                                       # outside the picture: the fill value
        return padded[np.clip(row + 1, 0, h + 1), np.clip(column + 1, 0, w + 1)]

    if order == "nearest":
        x, y = source.T
        out = read(np.floor(y).astype(int), np.floor(x).astype(int))
    else:
        u, v = source.T - 0.5                                     # index coordinates, for array reading
        c0, r0 = np.floor(u).astype(int), np.floor(v).astype(int)
        a, b = u - c0, v - r0
        if image.ndim == 3:
            a, b = a[:, None], b[:, None]
        out = ((1 - b) * ((1 - a) * read(r0, c0) + a * read(r0, c0 + 1))
               + b * ((1 - a) * read(r0 + 1, c0) + a * read(r0 + 1, c0 + 1)))
    return out.reshape(H, W, *image.shape[2:])


def for_opencv(M):
    """The same map for warpAffine, whose pixel centres are whole numbers."""
    return (T(-0.5, -0.5) @ M @ T(0.5, 0.5))[:2]


if __name__ == "__main__":
    np.set_printoptions(precision=3, suppress=True, linewidth=110)
    photo = np.asarray(Image.open("coffee.png").convert("RGB"))[..., 0].astype(np.float32)
    H, W = photo.shape

    M = S(0.5, 0.5) @ T(-150, 0)                                 # crop from x = 150, then halve
    p = [[173, 107], [362, 325]]
    print("crop, then halve: M =\n", M)
    print("points", p, "->", move(M, p).tolist(), "-> back", move(np.linalg.inv(M), move(M, p)).tolist())
    print("halve, then crop sends the first point to", move(T(-150, 0) @ S(0.5, 0.5), p)[0])

    print("\nturn by +30 (clockwise) about the middle; largest difference from this file's warp, away from the border")
    M = T(300, 200) @ R(30) @ T(-300, -200)
    mine = warp(photo, M, H, W)
    x = torch.tensor(photo)[None]
    pil = Image.fromarray(photo)
    inside = np.s_[150:250, 200:400]
    routes = {
        "torchvision rotate(angle=-30)": VF.rotate(x, -30, interpolation=InterpolationMode.BILINEAR)[0].numpy(),
        "torchvision affine(angle=+30)": VF.affine(x, 30, [0, 0], 1.0, [0, 0], interpolation=InterpolationMode.BILINEAR)[0].numpy(),
        "Pillow rotate(-30)": np.asarray(pil.rotate(-30, Image.BILINEAR)),
        "Pillow transform, inverse matrix": np.asarray(pil.transform((W, H), Image.AFFINE, np.linalg.inv(M)[:2].ravel(), Image.BILINEAR)),
        "OpenCV getRotationMatrix2D((299.5, 199.5), -30)": cv2.warpAffine(photo, cv2.getRotationMatrix2D((299.5, 199.5), -30, 1), (W, H)),
        "OpenCV warpAffine, converted matrix": cv2.warpAffine(photo, for_opencv(M), (W, H)),
        "OpenCV warpAffine, M as it is": cv2.warpAffine(photo, M[:2], (W, H)),
    }
    for name, theirs in routes.items():
        print(f"  {name:48} {np.abs(theirs - mine)[inside].max():7.3f}")

    small = np.array([[0, 100, 200]], dtype=np.float32)
    print("\n[0, 100, 200] enlarged by 2 with warpAffine")
    for name, A in (("M as it is", S(2, 1)[:2]), ("converted ", for_opencv(S(2, 1)))):
        print(f"  {name}", cv2.warpAffine(small, A, (6, 1), borderMode=cv2.BORDER_REPLICATE)[0])

    print("\nthirty-six turns of 10 degrees: distance from the photograph inside a centred disc, in codes")
    r, c = np.mgrid[:H, :W] + 0.5
    disc = (c - 300) ** 2 + (r - 200) ** 2 < 150**2
    turn = T(300, 200) @ R(10) @ T(-300, -200)
    again = photo.astype(float)
    for _ in range(36):
        again = warp(again, turn, H, W)
    once = warp(photo.astype(float), np.linalg.matrix_power(turn, 36), H, W)
    print(f"  resampled 36 times {np.sqrt(((again - photo)[disc] ** 2).mean()):.1f}"
          f"     matrices multiplied, resampled once {np.sqrt(((once - photo)[disc] ** 2).mean()):.1f}")
    Image.fromarray(np.hstack([photo, again])[50:350, np.r_[150:450, 750:1050]].round().clip(0, 255).astype(np.uint8)).save("turned-36-times.png")

    print("\none bright pixel (255) in 16 x 16, shrunk 4 times by a warp: brightest output pixel")
    dot = np.zeros((16, 16), dtype=np.float32)
    dot[7, 7] = 255
    M = S(1 / 4, 1 / 4)
    print("  this file", warp(dot, M, 4, 4).max(),
          "  OpenCV warpAffine", cv2.warpAffine(dot, for_opencv(M), (4, 4)).max(),
          "  with INTER_AREA", cv2.warpAffine(dot, for_opencv(M), (4, 4), flags=cv2.INTER_AREA).max(),
          "\n  Pillow transform", np.asarray(Image.fromarray(dot).transform((4, 4), Image.AFFINE, np.linalg.inv(M)[:2].ravel(), Image.BILINEAR)).max(),
          "  torchvision affine", VF.affine(torch.tensor(dot)[None], 0, [0, 0], 1 / 4, [0, 0], interpolation=InterpolationMode.BILINEAR).max().item())

    wall = np.asarray(Image.open("brick.png").convert("L")).astype(np.float32)
    half_done = np.asarray(Image.fromarray(wall).resize((128, 128), Image.BILINEAR))     # averaged, 4 times smaller
    blurred = cv2.GaussianBlur(wall, (0, 0), 4)
    r, c = np.mgrid[:64, :64] + 0.5
    disc = (c - 32) ** 2 + (r - 32) ** 2 < 30**2
    print("\nbrick wall, 512 to 64: distance from the average over the area behind each output pixel, in codes")
    print("                                      no turn   turn by 30")
    results = {"warp alone": [], "averaging resize to 128, then warp": [], "blur (sigma 4), then warp": []}
    for angle in (0, 30):
        M = T(32, 32) @ S(1 / 8, 1 / 8) @ R(angle) @ T(-256, -256)
        fine = warp(wall, S(8, 8) @ M, 512, 512)                 # 8 x 8 readings per output pixel, then their mean
        area = fine.reshape(64, 8, 64, 8).mean(axis=(1, 3))
        tries = [warp(wall, M, 64, 64), warp(half_done, M @ S(4, 4), 64, 64), warp(blurred, M, 64, 64)]
        for row, out in zip(results.values(), tries):
            row.append(np.sqrt(((out - area)[disc] ** 2).mean()))
    for name, (straight, turned) in results.items():
        print(f"  {name:36} {straight:6.1f} {turned:11.1f}")
