"""Pilot P3: regressing out a movement. Trials with a stimulus (s = 1) or none (s = 0),
a lick L (0/1) that the task asks for after the stimulus, arousal a (hidden), pupil p
(a noisy reading of a taken BEFORE the stimulus). Three neurons:
  lick-only : y = L + 0.5 a + noise
  stimulus  : y = s + 0.5 a + noise
  decision  : y = s + 0.5 a + noise, and the lick follows y (y drives L)
Reports in-sample R2 of y from s alone, L alone, both, and unique shares (drop one, refit),
and the effect of s left after regressing out L. Pilot seed 31; all settings ours."""
import numpy as np

rng = np.random.default_rng(31)
n = 4000


def r2(X, y):
    X = np.column_stack([np.ones(len(y))] + X)
    b, *_ = np.linalg.lstsq(X, y, rcond=None)
    return 1 - ((y - X @ b) ** 2).sum() / ((y - y.mean()) ** 2).sum(), b


for name in ["lick-only", "stimulus", "decision"]:
    s = rng.integers(0, 2, n).astype(float)
    a = rng.standard_normal(n)
    p = np.sqrt(0.5) * a + np.sqrt(0.5) * rng.standard_normal(n)
    noise = rng.standard_normal(n)
    if name == "decision":
        y = s + 0.5 * a + noise
        L = (y + 0.5 * rng.standard_normal(n) > 0.9).astype(float)
    else:
        L = (1.5 * s + 0.5 * a + 0.5 * rng.standard_normal(n) > 0.9).astype(float)
        y = (L if name == "lick-only" else s) + 0.5 * a + noise
    rs, _ = r2([s], y)
    rl, _ = r2([L], y)
    rb, b = r2([s, L], y)
    rbp, bp = r2([s, L, p], y)
    rsp, bsp = r2([s, p], y)
    resid = y - np.polyval(np.polyfit(L, y, 1), L)
    _, bres = r2([s], resid)
    print(f"{name:9s}: R2 s {rs:.3f}, L {rl:.3f}, both {rb:.3f}; unique s {rb - rl:.3f}, unique L {rb - rs:.3f}, "
          f"shared {rs + rl - rb:.3f}; coef s with L {b[1]:+.2f}; s-effect after regressing out L {bres[1]:+.2f}; "
          f"s coef with pupil only {bsp[1]:+.2f} (R2 {rsp:.3f}); lick share on s=1 {L[s == 1].mean():.2f}, s=0 {L[s == 0].mean():.2f}")
