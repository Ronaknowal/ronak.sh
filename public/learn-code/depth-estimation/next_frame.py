"""What does "the pictures agree" say about depth? A made street with moving cars, then a real photograph pair."""
import sys
import cv2
import numpy as np

cv2.setNumThreads(4)
W, H, F_PX, HEIGHT = 640, 480, 800.0, 1.5
u, v = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
x_n, y_n = (u - 319.5) / np.float32(F_PX), (v - 239.5) / np.float32(F_PX)

def paint(a, b):
    return 0.5 + 0.2 * np.sin(9 * a) * np.sin(11 * b) + 0.15 * np.sin(23 * a + 1) * np.sin(19 * b + 2) + 0.1 * np.sin(41 * a + b)

def picture(camera, back, plain):
    """A road and the back of one car, `back` metres from the start; the camera stands at `camera` metres."""
    with np.errstate(divide='ignore'):
        Z = np.where(y_n > 0, HEIGHT / y_n, np.inf)
    near = Z < 150
    t = np.where(near, Z, 0)
    image = np.where(near, paint(t * x_n, t + camera), 0.85)
    d = back - camera
    X, Y = x_n * d, y_n * d
    car = (X > 1.0) & (X < 2.8) & (Y > 0) & (Y < HEIGHT)
    return np.where(car, 0.45 if plain else paint(X, Y), image).astype(np.float32), car

def moving_cars():
    rng, m_cam, Z = np.random.default_rng(0), 1.0, 20.0
    guesses = 1 / np.linspace(1 / 200, 1 / 4, 400)
    print('camera drives 1 m forward between two pictures; the car ahead is 20 m away')
    print('car                              lowest picture error at     rule Z m_cam / (m_cam - m_obj)')
    for name, m_obj, plain in [('parked', 0, False), ('same way, half our speed', 0.5, False), ('same way, our speed', 1.0, False),
                               ('towards us at our speed', -1.0, False), ('parked, without texture', 0, True)]:
        first, car = picture(0, Z, plain)
        second, _ = picture(m_cam, Z + m_obj, plain)
        first, second = (p + rng.normal(0, 0.01, p.shape).astype(np.float32) for p in (first, second))
        errors = []
        for guess in guesses:                            # as if nothing but the camera moved
            grow = np.float32(F_PX * guess / (guess - m_cam))
            seen = cv2.remap(second, x_n * grow + 319.5, y_n * grow + 239.5, cv2.INTER_LINEAR)
            errors.append(cv2.blur(np.abs(first - seen), (9, 9)))
        inner = cv2.erode(car.astype(np.uint8), np.ones((15, 15))) > 0
        best = guesses[np.argmin(errors, 0)][inner]
        rule = f'{Z * m_cam / (m_cam - m_obj):.0f} m' if m_obj != m_cam else 'no finite answer'
        print(f'  {name:28s} median {np.median(best):6.1f} m, middle half {np.quantile(best, 0.25):5.1f} to {np.quantile(best, 0.75):5.1f}     {rule}')

def picture_error(a, b):
    """0.85 x (1 - SSIM) / 2 + 0.15 x absolute difference, 3 x 3 windows."""
    mean = lambda x: cv2.blur(x, (3, 3))
    ma, mb = mean(a), mean(b)
    va, vb, vab = mean(a * a) - ma ** 2, mean(b * b) - mb ** 2, mean(a * b) - ma * mb
    ssim = (2 * ma * mb + 1e-4) * (2 * vab + 9e-4) / ((ma ** 2 + mb ** 2 + 1e-4) * (va + vb + 9e-4))
    return 0.85 * np.clip((1 - ssim) / 2, 0, 1) + 0.15 * np.abs(a - b)

def real_pair(save):
    from skimage import data
    left_rgb, right_rgb, truth = data.stereo_motorcycle()                 # Middlebury 2014, see data-provenance.md
    left, right = (cv2.cvtColor(p, cv2.COLOR_RGB2GRAY).astype(np.float32) / 255 for p in (left_rgb, right_rgb))
    h, w = left.shape
    uu, vv = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32))
    known = np.isfinite(truth)
    shift = np.where(known, truth, 0).astype(np.float32)
    read = lambda d: cv2.remap(right, uu - d, vv, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    at_truth = picture_error(left, read(shift))
    shifts = np.arange(0, 64, 0.5, dtype=np.float32)
    errors = np.stack([picture_error(left, read(np.full_like(left, d))) for d in shifts])
    best, lowest = shifts[errors.argmin(0)], errors.min(0)
    # A pixel is hidden if something nearer lands on the same place of the right picture, or if it lands outside.
    front = np.full((h, w), -1.0)
    r, c = np.nonzero(known)
    there = np.rint(c - truth[r, c]).astype(int)
    inside = there >= 0
    np.maximum.at(front, (r[inside], there[inside]), truth[r[inside], c[inside]])
    visible = np.zeros((h, w), bool)
    visible[r[inside], c[inside]] = truth[r[inside], c[inside]] >= front[r[inside], there[inside]] - 1
    slope = cv2.blur(np.hypot(cv2.Sobel(left, cv2.CV_32F, 1, 0), cv2.Sobel(left, cv2.CV_32F, 0, 1)), (11, 11))
    low, middle = np.quantile(slope[visible], [0.1, 0.5])
    wrong = known & (np.abs(best - np.where(known, truth, 0)) > 2)
    share = lambda part: f'{100 * wrong[part].mean():.0f}%'
    print('\nMotorcycle pair: the depth with the lowest picture error is more than 2 px of shift wrong for')
    print(f'  {share(visible)} of the pixels that both cameras see')
    print(f'  {share(visible & (slope <= low))} in their least textured tenth, {share(visible & (slope > middle))} in their more textured half')
    print(f'  {share(known & ~visible)} of the pixels hidden from the right camera')
    print(f'  for {100 * (wrong & (lowest < at_truth))[visible].mean():.0f}% of the visible pixels a wrong depth fits better than the measured one')
    if save:
        half = lambda p: p[::2, ::2]
        base = cv2.cvtColor((left * 110).astype(np.uint8), cv2.COLOR_GRAY2RGB)
        base[wrong & visible] = (228, 183, 82); base[wrong & ~visible] = (199, 165, 238); base[~known] = (10, 10, 10)
        cv2.imwrite('motorcycle-lowest-error.png', half(base)[..., ::-1])
        colour = cv2.applyColorMap((np.clip(best, 0, 63) * 4).astype(np.uint8), cv2.COLORMAP_CIVIDIS)
        cv2.imwrite('motorcycle-found.png', half(colour))
        measured = cv2.applyColorMap((np.clip(shift, 0, 63) * 4).astype(np.uint8), cv2.COLORMAP_CIVIDIS)
        measured[~known] = 0
        cv2.imwrite('motorcycle-measured.png', half(measured))
        cv2.imwrite('motorcycle-photo.jpg', cv2.resize(left_rgb[..., ::-1], None, fx=0.5, fy=0.5, interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 88])

if __name__ == '__main__':
    moving_cars()
    real_pair('--save' in sys.argv)
