"""Scores for depth maps, and fair alignment of a relative output. Four pixels by hand, then a real measured map."""
import numpy as np

def scores(guess, Z):
    """AbsRel, RMSE in metres, and the share of pixels within a factor 1.25."""
    ratio = np.maximum(guess / Z, Z / guess)
    return np.mean(np.abs(guess - Z) / Z), np.sqrt(np.mean((guess - Z) ** 2)), np.mean(ratio < 1.25)

def scale_invariant(guess, Z, lam):
    g = np.log(guess) - np.log(Z)
    return np.mean(g ** 2) - lam * np.mean(g) ** 2

def fit(o, target):
    """The alpha and beta that make alpha * o + beta closest to the target (least squares)."""
    centred = o - o.mean()
    alpha = (centred * (target - target.mean())).sum() / (centred ** 2).sum()
    return alpha, target.mean() - alpha * o.mean()

def show(name, guess, Z):
    print(f'{name:40s} AbsRel {scores(guess, Z)[0]:.3f}   RMSE {scores(guess, Z)[1]:.2f} m   delta_1 {scores(guess, Z)[2]:.2f}')

def four_pixels():
    Z = np.array([2.0, 2, 4, 8])
    guess = np.array([2.2, 1.8, 4.8, 6])
    show('guess (2.2, 1.8, 4.8, 6)', guess, Z)
    show('half the truth everywhere', Z / 2, Z)
    show('twice the truth everywhere', Z * 2, Z)
    print('\nscale-invariant loss       lambda 0      0.5     0.85        1')
    for name, p in [('guess', guess), ('half the truth', Z / 2)]:
        print(f'  {name:20s}', *(f'{scale_invariant(p, Z, lam):9.5f}' for lam in (0, 0.5, 0.85, 1)))
    g = np.log(guess / Z)
    print(f'  variance of g {g.var():.5f}, half the mean squared difference of all pairs {((g[:, None] - g) ** 2).mean() / 2:.5f}')

    o = np.array([6, 6, 3.5, 2.25])                      # a relative output, exactly 10 / Z + 1
    print('\nrelative output (6, 6, 3.5, 2.25)')
    alpha, beta = fit(o, 1 / Z)
    library = np.linalg.lstsq(np.c_[o, np.ones(4)], 1 / Z, rcond=None)[0]
    print(f'  alpha {alpha:.3f}, beta {beta:.3f}; numpy.linalg.lstsq agrees: {np.allclose((alpha, beta), library)}')
    show('  fitted to 1/Z, then turned over', 1 / (alpha * o + beta), Z)
    alpha, beta = fit(o, Z)
    show('  fitted straight to Z (wrong)', alpha * o + beta, Z)
    p = 1 / o
    show('  1/output, one factor only (wrong)', p * np.median(Z) / np.median(p), Z)

def real_map():
    from skimage import data
    disparity = data.stereo_motorcycle()[2]              # Middlebury 2014, see data-provenance.md
    known = np.isfinite(disparity)
    Z = 994.978 * 0.193001 / (disparity[known] + 31.086)
    row = np.nonzero(known)[0] / (disparity.shape[0] - 1)  # 0 at the top, 1 at the bottom
    print(f'\nMotorcycle, {known.sum()} measured pixels, {Z.min():.1f} to {Z.max():.1f} m. Rules that never look at the photograph:')
    show('one number, the median true depth', np.full_like(Z, np.median(Z)), Z)
    alpha, beta = fit(row, 1 / Z)
    show('row ramp fitted to every true depth', 1 / (alpha * row + beta), Z)
    rng, few = np.random.default_rng(0), []
    for _ in range(200):
        some = rng.choice(len(Z), 10, replace=False)
        a, b = fit(row[some], 1 / Z[some])
        few.append(scores(1 / np.maximum(a * row + b, 1 / 80), Z)[0])
    print(f"{'row ramp fitted to 10 true depths':40s} AbsRel {np.median(few):.3f} (median of 200 random choices)")
    ramp = 1 / (0.2 + row)
    show('fixed ramp, scaled by the true median', ramp * np.median(Z) / np.median(ramp), Z)

if __name__ == '__main__':
    four_pixels()
    real_map()
