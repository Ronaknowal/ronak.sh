"""Follow one point from the room to a pixel, and turn the pixel back into a ray."""
import cv2
import numpy as np

K = np.array([[800, 0, 319.5],
              [0, 800, 239.5],
              [0, 0, 1.0]])

# Room axes: X along the wall, Y into the room, Z up. The camera looks along +Y.
R = np.array([[1, 0, 0],       # camera X (right)   = room X
              [0, 0, -1],      # camera Y (down)    = minus room Z
              [0, 1, 0.0]])    # camera Z (forward) = room Y
C_w = np.array([1.0, 0.5, 1.2])          # where the camera stands, metres
t = -R @ C_w

X_w = np.array([1.5, 2.5, 1.45])         # the box corner in the room
X_c = R @ X_w + t
u_h = K @ X_c                            # three numbers: the pixel times the depth
u, v = u_h[:2] / u_h[2]
print("t                   ", t)
print("camera coordinates  ", X_c)
print("normalised          ", X_c[:2] / X_c[2])
print("before dividing     ", u_h)
print("pixel (u, v)        ", (float(u), float(v)))

library, _ = cv2.projectPoints(X_w[None], cv2.Rodrigues(R)[0], t, K, None)
print("cv2.projectPoints   ", library.ravel())

ray = np.linalg.inv(K) @ [u, v, 1]       # the pixel gives a direction only
print("\nray, scaled to Z = 1", ray, " length", round(float(np.linalg.norm(ray)), 4))
for Z in (1, 2, 4):
    point = Z * ray
    back = K @ point
    room = R.T @ (point - t)
    print(f"Z = {Z} m: room point {room}, distance {np.linalg.norm(point):.3f} m, "
          f"pixel {back[:2] / back[2]}")

def halved(K):
    """K for the picture shrunk to half size; whole numbers stay pixel centres."""
    s = 0.5
    small = K.copy()
    small[0, 0] *= s
    small[1, 1] *= s
    small[:2, 2] = s * (K[:2, 2] + 0.5) - 0.5
    return small

q = halved(K) @ X_c
expected = 0.5 * (np.array([u, v]) + 0.5) - 0.5      # the same rule applied to the pixel
print("\nhalf-size picture: principal point", halved(K)[:2, 2])
print("pixel from its K", q[:2] / q[2], " pixel moved directly", expected)
