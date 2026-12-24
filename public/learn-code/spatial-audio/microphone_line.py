"""A line of microphones: find a direction from a delay, then listen in a direction.

Microphone 1 is the leftmost, seen by someone standing behind the line and facing the scene.
Angles: 0 straight ahead, positive to the left. A line cannot tell front from back.
"""
import numpy as np

SOUND = 343.0


def checked(signal):
    x = np.asarray(signal, dtype=float)
    if x.ndim != 1 or len(x) < 2 or not np.isfinite(x).all():
        raise ValueError("each signal must be a list of at least two finite numbers")
    if np.abs(x).max() == 0:
        raise ValueError("a silent signal has no direction")
    return x


def correlation(x1, x2, phat=False, finer=1):
    """r_12 at every lag: sum of x1[n] x2[n + lag]. Returns lags in samples and values."""
    x1, x2 = checked(x1), checked(x2)
    if len(x1) != len(x2):
        raise ValueError("the two signals must have the same length")
    size = 2 * len(x1)
    cross = np.conj(np.fft.rfft(x1, size)) * np.fft.rfft(x2, size)
    if phat:                                     # keep the phase of every pitch, give all of them the same weight
        cross = cross / np.maximum(np.abs(cross), 1e-12 * np.abs(cross).max())
    r = np.fft.irfft(cross, size * finer) * finer
    lags = np.arange(size * finer)
    lags[lags >= size * finer // 2] -= size * finer
    return lags / finer, r


def direction(x1, x2, spacing, rate, phat=False, finer=8, taper=True):
    """Direction in degrees from the best lag that the spacing allows.

    A piece cut out of a longer recording starts and ends with a jump. The taper fades both ends to remove it.
    """
    number = (int, float, np.integer, np.floating)
    if not all(isinstance(v, number) and np.isfinite(v) and v > 0 for v in (spacing, rate)):
        raise ValueError("spacing and rate must be positive numbers")
    x1, x2 = checked(x1), checked(x2)
    if taper:
        x1, x2 = x1 * np.hanning(len(x1) + 2)[1:-1], x2 * np.hanning(len(x2) + 2)[1:-1]
    lags, r = correlation(x1, x2, phat, finer)
    allowed = np.abs(lags) <= spacing / SOUND * rate
    lag = lags[allowed][np.argmax(r[allowed])]
    return np.degrees(np.arcsin(np.clip(lag * SOUND / (rate * spacing), -1, 1)))


def response(angle, steer, spacing, pitch, microphones):
    """Delay and sum: how strongly a tone from `angle` comes through, 1 at the steering direction."""
    step = 2 * np.pi * pitch * spacing / SOUND * (np.sin(np.radians(angle)) - np.sin(np.radians(steer)))
    return np.abs(np.exp(1j * np.multiply.outer(step, np.arange(microphones))).sum(axis=-1)) / microphones


def false_directions(steer, spacing, pitch):
    """Other angles at which the microphones are in step again."""
    shift = SOUND / (pitch * spacing) * np.arange(-50, 51)
    found = np.sin(np.radians(steer)) + shift[shift != 0]
    return np.degrees(np.arcsin(found[np.abs(found) <= 1]))


if __name__ == "__main__":
    x1, x2 = [0, 1, 3, -1, 0, 0, 0], [0, 0, 0, 1, 3, -1, 0]
    lags, r = correlation(x1, x2)
    keep = (lags >= 0) & (lags <= 4)
    print("lag  ", lags[keep].astype(int))
    print("r_12 ", (np.round(r[keep]) + 0.0).astype(int))
    for lag in (2, 3):
        print(f"lag {lag}, 0.1 m apart, 16000 samples per second: {np.degrees(np.arcsin(lag * SOUND / 16000 / 0.1)):.1f} degrees")

    print("\nfour microphones 5 cm apart, listening straight ahead")
    angles = np.linspace(0, 90, 90001)
    for pitch in (1000, 2000, 3000):
        width = 2 * angles[np.argmax(response(angles, 0, 0.05, pitch, 4) < np.sqrt(0.5))]
        print(f"  {pitch} Hz: beam {width:.0f} degrees wide at -3 dB")
    print("0.1 m apart, 4000 Hz, listening at 30: also at", false_directions(30, 0.1, 4000).round(1))
    print("0.04 m apart, 4000 Hz, listening at 30: also at", false_directions(30, 0.04, 4000).round(1))

    rng = np.random.default_rng(0)
    print("\nnoise left after adding M microphones in step, in dB (the wanted sound from ahead stays at 0)")
    print("5 cm apart, 16000 samples per second; low-heavy noise falls away above 500 Hz")
    print("  M   separate noise at each   flat noise from 40 degrees   low-heavy noise from 40 degrees")
    n = 160000
    f = np.fft.rfftfreq(n, 1 / 16000)
    level = lambda x: 10 * np.log10((x ** 2).mean())
    for M in (2, 4, 8):
        separate = rng.standard_normal((M, n)).mean(axis=0)
        late = np.arange(M)[:, None] * 0.05 / SOUND * np.sin(np.radians(40))
        through = np.exp(-2j * np.pi * f * late).mean(axis=0)
        S = np.fft.rfft(rng.standard_normal(n))
        low = S / (1 + (f / 500) ** 2)
        left = [level(np.fft.irfft(X * through, n)) - level(np.fft.irfft(X, n)) for X in (S, low)]
        print(f"{M:3d} {level(separate):16.1f} {left[0]:26.1f} {left[1]:30.1f}")
