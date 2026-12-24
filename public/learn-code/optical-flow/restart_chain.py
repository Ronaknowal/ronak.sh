"""Practice 7: a chain that notices when it has lost its point, and restarts from frame 0's patch."""
import cv2
import numpy as np

import follow_points as f

SIZE = (2 * f.HALF + 1,) * 2


def restart_chain(frames, start, threshold):
    """Returns the track and, for every frame, whether the point is reported as visible."""
    wide = [np.pad(a, f.HALF, mode="reflect").astype(np.float32) for a in frames]
    patches = [cv2.getRectSubPix(frames[0].astype(np.float32), SIZE, tuple(map(float, p))) for p in start]
    track, visible = [start.astype(np.float32)], [np.ones(len(start), bool)]
    for t in range(1, len(frames)):
        here = cv2.calcOpticalFlowPyrLK(f.whole(frames[t - 1]), f.whole(frames[t]), track[-1], None, winSize=(11, 11), maxLevel=2)[0]
        ok = np.zeros(len(start), bool)
        for i, patch in enumerate(patches):
            inside = (0 <= here[i]).all() and here[i][0] < f.W and here[i][1] < f.H
            if visible[-1][i] and inside:                               # still on the point? compare with frame 0
                now = cv2.getRectSubPix(wide[t], SIZE, tuple(float(a) + f.HALF for a in here[i]))
                ok[i] = cv2.matchTemplate(now, patch, cv2.TM_CCOEFF_NORMED)[0, 0] > threshold
            if not ok[i]:                                               # lost: search the whole frame
                s = cv2.matchTemplate(wide[t], patch, cv2.TM_CCOEFF_NORMED)
                if s.max() > threshold:
                    v, u = np.unravel_index(s.argmax(), s.shape)
                    here[i], ok[i] = (u, v), True
        track.append(here)
        visible.append(ok)
    return np.array(track), np.array(visible)


def score(result, truth, hidden):
    """Shares: all frames handled correctly; found again after hiding; hidden but reported visible.
    Correct means placed within 2 px and reported visible, or reported hidden when hidden."""
    track, said = result
    near = np.linalg.norm(track - truth, axis=-1) < 2
    later = np.logical_or.accumulate(hidden) & ~hidden
    return np.where(hidden, ~said, said & near)[1:].mean(), (said & near)[later].mean(), said[hidden].mean()


if __name__ == "__main__":
    frames, start, truth, hidden = f.clip(0)
    print("threshold   all correct   found again   hidden, but reported visible")
    results = {}
    for threshold in (0.5, 0.6, 0.7, 0.8, 0.9, 0.95):
        results[threshold] = score(restart_chain(frames, start, threshold), truth, hidden)
        print(f"{threshold:9g}" + "{:14.0%}{:14.0%}{:20.0%}".format(*results[threshold]))
    best = max(results, key=lambda t: results[t][0])
    print("chosen on this clip:", best)
    f.cup_at = lambda t: np.array([20 + 11 * t, int(60 - 40 * np.sin(t / 9))])     # another path, other noise
    frames, start, truth, hidden = f.clip(7)
    print(f"test on another path, {len(start)} points: " + "{:.0%} all correct, {:.0%} found again, {:.0%} of hidden reported visible".format(
        *score(restart_chain(frames, start, best), truth, hidden)))
    later = np.logical_or.accumulate(hidden) & ~hidden
    print(f"plain chain on that clip: {(np.linalg.norm(f.chain(frames, start) - truth, axis=-1) < 2)[later].mean():.0%} found again")
