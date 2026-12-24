"""Find a shift and a drift between two clocks by sliding one signal along the other."""
import numpy as np
from scipy.signal import correlate, correlation_lags

from kitchen import HERE, SEEDS, line

STEP = 0.05  # seconds


def slide(camera, sound, most):
    """Sum of products for every lag from -most to most. A positive lag means that the sound is late."""
    camera, sound = np.asarray(camera, float), np.asarray(sound, float)
    if camera.ndim != 1 or camera.shape != sound.shape or not 0 <= most < len(camera):
        raise ValueError("need two lists of the same length on the same time step")
    if not (np.isfinite(camera).all() and np.isfinite(sound).all() and camera.any() and sound.any()):
        raise ValueError("a list is empty of events or holds a value that is not a number")
    lags = np.arange(-most, most + 1)
    n = len(camera)
    return lags, np.array([(camera[max(0, -k):n - max(0, k)] * sound[max(0, k):n + min(0, k)]).sum() for k in lags])


def to_steps(times, step, length):
    """Put a list of event times on a common time step."""
    row = np.zeros(int(round(length / step)))
    place = np.floor(np.asarray(times) / step + 1e-9).astype(int)
    np.add.at(row, place[(place >= 0) & (place < len(row))], 1)
    return row


def state_at(changes, times):
    """Water off, on, off ... changing at the given times."""
    return np.searchsorted(changes, times) % 2


def false_faults(changes, sound_time):
    """One-second windows in which handle and water seem to differ, although there is no fault.
    sound_time(t) is the true time of the sound that the system pairs with the picture of time t."""
    t = (np.arange(3600 * 20) + 0.5) / 20
    handle = state_at(changes, t).reshape(-1, 20).mean(1) > 0.5
    water = state_at(changes, sound_time(t)).reshape(-1, 20).mean(1) > 0.5
    return int((handle != water).sum())


if __name__ == "__main__":
    camera = [0, 1, 0, 0, 1, 1, 0, 0, 0, 0]
    sound = [0, 0, 0, 1, 0, 0, 1, 1, 0, 0]
    lags, sums = slide(camera, sound, 4)
    print("By hand   lag", *[f"{k:3d}" for k in lags])
    print("          sum", *[f"{int(s):3d}" for s in sums])
    library = correlate(sound, camera)
    print("SciPy finds lag", correlation_lags(len(sound), len(camera))[library.argmax()], "with sum", int(library.max()))

    print("\nThe sound is really 0.30 s late. What does each step size find? (20 draws)")
    for step in (0.5, 0.2, 0.05):
        found = []
        for seed in SEEDS:
            t = np.sort(np.random.default_rng([seed, 2]).uniform(0, 60, 30))
            k, s = slide(to_steps(t, step, 70), to_steps(t + 0.3, step, 70), int(3 / step))
            found.append(k[s.argmax()] * step)
        values, counts = np.unique(np.round(found, 3), return_counts=True)
        print(f"step {step:.2f} s: " + ", ".join(f"{v:.2f} s in {c}" for v, c in zip(values, counts)))

    print("\nTrue lag 4 steps. In how many of 100 draws is it found?")
    beat = {"irregular events": [], "steady beat": [], "steady beat, search limited to 5": [], "steady beat and one loud clap": []}
    for draw in range(100):
        rng = np.random.default_rng([7000 + draw, 3])
        steady, irregular = np.zeros(300), np.zeros(300)
        steady[5:290:10] = 1
        irregular[rng.choice(290, 29, replace=False)] = 1

        def pair(row, clap=False):
            seen = row * (rng.random(300) < 0.8) + (rng.random(300) < 0.02)
            heard = row * (rng.random(300) < 0.8)
            if clap:
                seen[137], heard[137] = 6, 6
            heard = np.r_[np.zeros(4), heard[:-4]] + (rng.random(300) < 0.02)
            return seen, heard

        for name, row, most, clap in [("irregular events", irregular, 25, 0), ("steady beat", steady, 25, 0),
                                      ("steady beat, search limited to 5", steady, 5, 0), ("steady beat and one loud clap", steady, 25, 1)]:
            k, s = slide(*pair(row, clap), most)
            beat[name].append(k[s.argmax()])
    for name, found in beat.items():
        print(f"{name:34s} {np.sum(np.array(found) == 4)}")

    print("\nOne hour without any fault, 3,600 windows. Windows flagged as faults, 20 draws")
    print(f"{'':34s} mean  lowest to highest")
    flags, saved = {}, {"changes": []}
    drift, shift = 1.001, 0.4  # a camera counted as 30 pictures a second that takes 30/1.001
    lines = []
    for seed in SEEDS:
        rng = np.random.default_rng([seed, 4])
        changes = np.cumsum(rng.exponential(20, 400))  # the tap changes every 20 s on average
        saved["changes"].append(int((changes < 3600).sum()))
        for late in (0, 0.25, 1, 4):
            flags.setdefault(f"sound late by {late} s", []).append(false_faults(changes, lambda t: t - late))
        # Clicks seen and heard, for the sliding. The sound clock runs fast and starts late.
        clicks = np.sort(rng.uniform(0, 3600, 1800))
        seen = clicks[rng.random(1800) < 0.8]
        heard = np.r_[clicks[rng.random(1800) < 0.8] * drift + shift, rng.uniform(0, 3600, 400)]
        x, y = to_steps(seen, STEP, 3700), to_steps(heard, STEP, 3700)
        middle, found = [], []
        for minute in range(0, 60, 6):
            a, b = int(minute * 60 / STEP), int((minute + 1) * 60 / STEP)
            pad = int(5 / STEP)
            part = np.zeros(b - a + 2 * pad)
            part[pad:-pad] = x[a:b]
            y_part = np.r_[np.zeros(pad), y][a:b + 2 * pad]
            k, s = slide(part, y_part, pad)
            s3 = np.convolve(s, [1, 1, 1], "same")  # an event may fall on either side of a step edge
            middle.append((minute + 0.5) * 60)
            found.append(k[s3.argmax()] * STEP)
        slope, start = np.polyfit(middle, found, 1)
        lines.append((start, slope * 3600))
        saved.setdefault("found_shift", []).append(found)

        def heard_at(correct):  # true time of the sound paired with time t, after a correction
            return lambda t: (correct(t) - shift) / drift
        flags.setdefault("two clocks, nothing corrected", []).append(false_faults(changes, heard_at(lambda t: t)))
        flags.setdefault("only the starting shift corrected", []).append(false_faults(changes, heard_at(lambda t: t + start)))
        flags.setdefault("shift and drift corrected", []).append(false_faults(changes, heard_at(lambda t: t + start + slope * t)))
    for name, rows in flags.items():
        print(line(name, rows, 0))
    print(line("changes of the tap in the hour", saved["changes"], 0))
    lines = np.array(lines)
    print(f"\nThe line found: start {lines[:, 0].min():.2f} to {lines[:, 0].max():.2f} s (true 0.40),"
          f" growth {lines[:, 1].min():.2f} to {lines[:, 1].max():.2f} s an hour (true 3.60)")
    print("First draw, lag in every sixth minute:", " ".join(f"{v:.2f}" for v in saved["found_shift"][0]))
    np.savez_compressed(HERE / "clock_answers.npz", lines=lines, **{k: np.array(v) for k, v in saved.items()},
                        **{k.replace(" ", "_"): np.array(v) for k, v in {**flags, **beat}.items()})
