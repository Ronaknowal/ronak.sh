"""Twelve numbers per frame, 24 chord patterns, and a price for changing the name."""
import numpy as np
from make_music import FS, MAJOR, MINOR, NAMES, chord_name, lesson_song
from onset_tempo import power

SIZE, HOP = 4096, 1600                                # window 256 ms, hop 100 ms

PATTERNS = np.array([[float((c - root) % 12 in kind) for c in range(12)]
                     for kind in (MAJOR, MINOR) for root in range(12)]) / np.sqrt(3)


def fold(pitches, fall=1.0, cents=0.0, count=8):
    """Overtones h = 1..count of strength 1 / h**fall. A pitch between two keys is shared by both, by nearness."""
    v = np.zeros(12)
    for p in pitches:
        for h in range(1, count + 1):
            pitch = p + cents / 100 + 12 * np.log2(h)
            low = int(np.floor(pitch))
            v[low % 12] += (1 - pitch + low) / h ** fall
            v[(low + 1) % 12] += (pitch - low) / h ** fall
    return v


def closeness(v):
    """Cosine similarity with the 24 patterns. A silent column gives zeros."""
    return PATTERNS @ (v / np.maximum(np.linalg.norm(v, axis=0), 1e-9))


def tuning(x, size=8192):
    """Cents by which the spectrum's peaks lie above the piano keys, as an average direction."""
    s = np.sqrt(power(x, size, size // 2).mean(axis=1))
    k = np.arange(80 * size // FS, 1500 * size // FS)
    k = k[(s[k] > s[k - 1]) & (s[k] > s[k + 1])]
    a, b, c = np.log(s[k - 1]), np.log(s[k]), np.log(s[k + 1])
    f = (k + 0.5 * (a - c) / (a - 2 * b + c)) * FS / size            # top of a parabola through 3 rows
    pitch = 69 + 12 * np.log2(f / 440)
    return 100 * np.angle(np.sum(s[k] * np.exp(2j * np.pi * pitch))) / (2 * np.pi)


def chroma(x, cents=0.0):
    s = np.sqrt(power(x, SIZE, HOP))[1:]
    f = np.arange(1, SIZE // 2 + 1) * FS / SIZE
    pitch = 69 + 12 * np.log2(f / 440) - cents / 100
    away = (pitch - np.arange(12)[:, None] + 6) % 12 - 6             # distance to each class, in keys
    weight = np.exp(-0.5 * (away / 0.35) ** 2) * ((f > 60) & (f < 2000))
    return weight @ np.log1p(s)


def steady(score, switch_cost):
    """The best path through the names: every change of name costs `switch_cost`."""
    names, frames = score.shape
    best, came_from = score[:, 0].copy(), np.zeros((names, frames), int)
    for m in range(1, frames):
        top = int(best.argmax())
        change = best[top] - switch_cost
        came_from[:, m] = np.where(best >= change, np.arange(names), top)
        best = np.maximum(best, change) + score[:, m]
    path = [int(best.argmax())]
    for m in range(frames - 1, 0, -1):
        path.append(int(came_from[path[-1], m]))
    return np.array(path[::-1])


def pieces_of(names):
    return int(np.count_nonzero(np.diff(names)) + 1)


if __name__ == "__main__":
    print("C alone, folded:", dict(zip(NAMES, fold([48]).round(2).tolist())))
    for title, pitches in (("C alone", [48]), ("C E G", [48, 52, 55]), ("E G C", [52, 55, 60]), ("C G", [48, 55]), ("C E G A#", [48, 52, 55, 58])):
        s = closeness(fold(pitches))
        print(f"{title:8s}", "  ".join(f"{chord_name(i)} {s[i]:.2f}" for i in np.argsort(-s, kind="stable")[:4]))
    s = PATTERNS[0] @ PATTERNS.T
    print("patterns that share two notes with C:", [chord_name(i) for i in range(24) if abs(s[i] - 2 / 3) < 1e-6])

    two = np.array([[.9, .9, .6, .9, .3, .3, .2], [.5, .4, .7, .5, .8, .9, .9]])
    for cost in (0, 0.1, 3):
        print(f"switch cost {cost}:", " ".join(["C", "Am"][i] for i in steady(two, cost)))

    song = lesson_song()
    score = closeness(chroma(song["x"], tuning(song["x"])))
    times = np.arange(score.shape[1]) * HOP / FS
    true = np.full(len(times), -1)
    for start, end, c in song["chords"]:
        true[(times >= start) & (times < end)] = c
    print(f"\nthe song: tuning {tuning(song['x']):+.1f} cents, true chords", " ".join(chord_name(c) for *_, c in song["chords"]))
    for cost in (0, 0.8):
        got, inside = steady(score, cost), true >= 0
        print(f"switch cost {cost}: right for {np.mean(got[inside] == true[inside]):.1%} of the time, {pieces_of(got[inside])} pieces")
