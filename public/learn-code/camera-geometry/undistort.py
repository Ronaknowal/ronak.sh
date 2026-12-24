"""Bend a point as the lens does, then find the straight ray again."""
import cv2
import numpy as np
from camera_core import K, LENS, distort, undistort

xy = np.array([[0.25, -0.125]])                  # the box corner, normalised
to_pixel = lambda p: p @ K[:2, :2].T + K[:2, 2]
bent = distort(xy)
r2 = float((xy ** 2).sum())
print("r_n squared", r2, " factor", round(1 + LENS[0] * r2 + LENS[1] * r2 ** 2, 6))
print("without the lens  ", to_pixel(xy)[0])
print("with the lens     ", to_pixel(bent)[0].round(2))

print("\nhow far the lens moves a point, by distance from the principal point")
for pixels in (50, 100, 200, 300, 400):
    r = pixels / 800
    print(f"  {pixels:3d} px -> {800 * float(distort(np.array([r, 0.0]))[0]):7.2f} px")

print("\nundoing it from the measured pixel")
for steps in (0, 1, 2, 3, 5):
    error = np.linalg.norm(to_pixel(undistort(bent, steps=steps)) - to_pixel(xy))
    print(f"  after {steps} corrections: {error:.6f} px from the straight position")
measured = to_pixel(bent).reshape(-1, 1, 2)
print("cv2.undistortPoints:", cv2.undistortPoints(measured, K, np.array([*LENS, 0, 0]))[0, 0].round(6))

# With k1 = -0.25 alone, the bent radius r - 0.25 r^3 stops growing at some radius.
r = np.linspace(0, 2, 200001)
peak = r[np.argmax(r - 0.25 * r ** 3)]
print(f"\nk1 = -0.25, k2 = 0: the bent radius is largest at r_n = {peak:.3f}, "
      f"{np.degrees(np.arctan(peak)):.0f} degrees from the axis")
