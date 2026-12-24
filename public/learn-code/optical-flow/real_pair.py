"""Flow methods on two photographs whose exact flow was measured (Middlebury's Motorcycle pair).

Two cameras side by side, one moment: the flow is (-disparity, 0) for every measured pixel."""
import cv2
import numpy as np
from skimage import data

from check_and_score import dis, tv_l1
from lucas_kanade import end_point_error, lucas_kanade

left, right, disparity = data.stereo_motorcycle()
I1, I2 = (cv2.cvtColor(a, cv2.COLOR_RGB2GRAY).astype(float) for a in (left, right))
H, W = I1.shape
measured = np.isfinite(disparity) & (disparity > 0)
d = np.where(measured, disparity, 0)
truth = np.stack([-d, 0 * d], -1)

# a pixel is hidden when a clearly nearer one lands on the same column of the right picture
u, v = np.meshgrid(np.arange(W), np.arange(H))
land = u - d
nearest = np.zeros((H, W))
for shift in (np.floor(land), np.ceil(land)):
    ok = measured & (shift >= 0) & (shift < W)
    np.maximum.at(nearest, (v[ok], shift[ok].astype(int)), d[ok])
seen = measured & (land >= 0) & (d >= nearest[v, np.clip(np.round(land), 0, W - 1).astype(int)] - 1.5)

print(f"{W} x {H}; measured {measured.mean():.0%}; of those, visible in both {seen.sum() / measured.sum():.0%}")
print("shift from {:.0f} to {:.0f} px (1st to 99th percentile)".format(*np.percentile(d[measured], [1, 99])))
print(f"{'':28s}{'median, visible':>16s}{'Fl, visible':>13s}{'Fl, all measured':>18s}")
for name, method in {
    "nothing moves": lambda a, b: np.zeros(a.shape + (2,)),
    "Lucas-Kanade 21, 1 level": lambda a, b: lucas_kanade(a, b, 21, 10, 1),
    "Lucas-Kanade 21, 5 levels": lambda a, b: lucas_kanade(a, b, 21, 10, 5),
    "TV-L1 (scikit-image)": tv_l1,
    "DIS, default scale 1": lambda a, b: dis(a, b, 1),
    "DIS, finest scale 0": dis,
}.items():
    e = end_point_error(method(I1, I2), truth)
    wrong = (e >= 3) & (e >= 0.05 * d)
    print(f"{name:28s}{np.median(e[seen]):13.2f} px{wrong[seen].mean():13.0%}{wrong[measured].mean():18.0%}")
