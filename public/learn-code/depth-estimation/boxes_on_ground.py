"""Place a car in 3D from its box in one picture, a flat road and the camera's height; then see what goes wrong."""
import cv2
import numpy as np

F_PX, C = 800.0, np.array([319.5, 239.5])        # index coordinates: pixel centres are whole numbers
K = np.array([[F_PX, 0, C[0]], [0, F_PX, C[1]], [0, 0, 1]])
HEIGHT = 1.5                                      # camera above the road, metres
CAR = dict(width=1.8, height=1.4, length=4.0)

def corners(X, Z, theta, car=CAR):
    """Eight corners in the camera frame. theta 0: the car faces right; -90 degrees: it drives away from us."""
    l, w, h = car['length'] / 2, car['width'] / 2, car['height']
    own = np.array([[a, b, c] for a in (-l, l) for b in (-h, 0) for c in (-w, w)])
    c, s = np.cos(theta), np.sin(theta)
    turn = np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
    return own @ turn.T + np.array([X, HEIGHT, Z])

def box_in_picture(points):
    """[x1, y1, x2, y2] in edge coordinates, which are half a pixel larger than index coordinates."""
    uv = points @ K.T
    uv = uv[:, :2] / uv[:, 2:] + 0.5
    return np.r_[uv.min(0), uv.max(0)]

def from_ground(y2):
    return F_PX * HEIGHT / (y2 - 0.5 - C[1])

def from_height(y1, y2, real_height):
    return F_PX * real_height / (y2 - y1)

def overlap(a1, a2, b1, b2):
    return max(0.0, min(a2, b2) - max(a1, b1))

if __name__ == '__main__':
    away = np.radians(-90)
    points = corners(0, 12, away)
    box = box_in_picture(points)
    library = cv2.projectPoints(points, np.zeros(3), np.zeros(3), K, None)[0][:, 0] + 0.5
    print('car straight ahead, centre 12 m away, driving away')
    print('  2D box', box.round(2), ' cv2.projectPoints agrees:', np.allclose(box, np.r_[library.min(0), library.max(0)]))
    middle = K @ np.array([0, HEIGHT - CAR['height'] / 2, 12]); middle = middle[:2] / middle[2] + 0.5
    print(f'  middle of the 2D box {(box[:2] + box[2:]) / 2}, true 3D centre appears at {middle.round(2)}')
    print(f'  depth from the lowest row {from_ground(box[3]):.2f} m, from a height of 1.4 m {from_height(box[1], box[3], 1.4):.2f} m, '
          f'from an assumed 1.5 m {from_height(box[1], box[3], 1.5):.2f} m')
    print(f'  both are the near face; add half the length: {from_ground(box[3]) + 2:.2f} m')

    print('\nthe same car, 2 m to the right, turned')
    for degrees in (-90, 35):
        box = box_in_picture(corners(2, 12, np.radians(degrees)))
        near = corners(2, 12, np.radians(degrees))[:, 2].min()
        print(f'  theta {degrees:4d}: 2D box {box.round(1)}, lowest row gives {from_ground(box[3]):.2f} m, nearest corner is at {near:.2f} m')

    print('\nobservation angle, theta - atan2(X, Z), for a car driving straight away')
    for X, Z in [(-6, 12), (0, 12), (6, 12)]:
        ray = np.degrees(np.arctan2(X, Z))
        print(f'  at X = {X:3d} m: ray {ray:6.1f}, theta along the ray {ray - 90:7.1f}, observation angle {(ray - 90) - ray:6.1f}')
    print('  a car that keeps theta = -90 while it stands at X = 6: observation angle', round(-90 - np.degrees(np.arctan2(6, 12)), 1))

    print('\nwhat the road rule reads if the camera is tilted by half a degree and nobody knows')
    for Z in (10, 20, 40):
        low, high = (np.tan(np.arctan(HEIGHT / Z) + np.radians(t)) for t in (0.5, -0.5))
        print(f'  true {Z} m: {HEIGHT / low:5.1f} to {HEIGHT / high:5.1f} m;  one row of error: {F_PX * HEIGHT / (F_PX * HEIGHT / Z + 1):.1f} to {F_PX * HEIGHT / (F_PX * HEIGHT / Z - 1):.1f} m')

    print('\n3D overlap of a 4 m car with the same box moved along its length')
    for moved in (0.5, 1.0, 2.0):
        shared = overlap(0, 4, moved, 4 + moved)
        print(f'  moved {moved} m: shared {shared} m of {8 - shared} m, IoU {shared / (8 - shared):.2f}')
