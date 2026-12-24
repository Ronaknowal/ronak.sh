"""Turn depth maps into points, and see which errors change the shape of a room."""
import numpy as np

F_PX, CU = 800.0, 319.5

def lift(Z, u, f=F_PX, c=CU):
    """Points (X, Z) seen from above. The vertical coordinate works the same way."""
    return np.c_[(u - c) / f * Z, Z]

def shape(points, corner):
    """Angle between the two walls, and how far each wall leaves a straight line (metres)."""
    left, right = points[:corner + 1], points[corner:]
    def wall(p):
        a, b = p[0], p[-1]
        along = (b - a) / np.linalg.norm(b - a)
        return along, np.abs((p - a) @ np.array([-along[1], along[0]])).max()
    (one, bend1), (two, bend2) = wall(left), wall(right)
    return np.degrees(np.arccos(-one @ two)), max(bend1, bend2)

def room():
    # Two straight walls meet at a right angle, 5 m ahead: Z = 5 - |X|.
    x_n = np.linspace(-0.4, 0.4, 81)
    u = F_PX * x_n + CU
    Z = 5 / (1 + np.abs(x_n))
    print('room corner, 90 degrees                 angle     largest bend of a wall')
    cases = [('correct depth and f', Z, F_PX), ('every depth doubled', 2 * Z, F_PX), ('f taken as 1200 instead of 800', Z, 1200.0),
             ('1 m added to every depth', Z + 1, F_PX), ('0.1 per metre added to 1/Z', 1 / (1 / Z + 0.1), F_PX)]
    for name, depth, f in cases:
        angle, bend = shape(lift(depth, u, f), 40)
        print(f'  {name:32s} {angle:8.1f} deg {bend:10.3f} m')

def floating():
    from scipy.ndimage import uniform_filter
    from skimage import data
    disparity = data.stereo_motorcycle()[2]              # Middlebury 2014, see data-provenance.md
    known = np.isfinite(disparity)
    Z = np.where(known, 994.978 * 0.193001 / (np.where(known, disparity, 0) + 31.086), 0)
    soft = uniform_filter(Z, 5) / np.maximum(uniform_filter(known.astype(float), 5), 1e-9)     # mean of the known depths
    nearest = np.full(Z.shape, np.inf)                   # distance in depth to any measured value within 3 px
    for dv in range(-3, 4):
        for du in range(-3, 4):
            other, there = np.roll(Z, (dv, du), (0, 1)), np.roll(known, (dv, du), (0, 1))
            nearest = np.where(there, np.minimum(nearest, np.abs(other - soft)), nearest)
    alone = known & (nearest > 0.1)
    print(f'\nMotorcycle, depths averaged over 5 x 5 pixels: AbsRel {np.mean(np.abs(soft / np.where(known, Z, 1) - 1)[known]):.4f}')
    print(f'  {alone.sum()} of {known.sum()} points ({100 * alone.sum() / known.sum():.1f}%) lie more than 10 cm from every measured depth within 3 px')

if __name__ == '__main__':
    room()
    floating()
