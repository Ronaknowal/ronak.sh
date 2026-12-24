"""Two judges that never met the copying system, and a ruler for formants.

Voice judge: mean and spread of 40 mel bands, LDA, cosine. Sound judge: LDA on single frames,
then the best path with a minimum length. Both are fitted on 160 voices used for nothing else.
"""
import numpy as np
from scipy.linalg import eigh
from voices import HISS, POINTS, RATE, mel_points
from copy_ways import read_frames


def filter_bank(bands=40, size=512):
    c = mel_points(0, RATE / 2, bands + 2)
    f = np.arange(size // 2 + 1) * RATE / size
    up = (f - c[:-2, None]) / np.diff(c)[:-1, None]
    down = (c[2:, None] - f) / np.diff(c)[1:, None]
    return np.maximum(0, np.minimum(up, down)).astype("f4")


BANK = filter_bank()


def log_mel(x):
    """Rows are frames (10 ms apart, centred), columns are 40 mel bands; the clip's loudness is removed."""
    x = x / (x.std() + 1e-12)
    frames = len(x) // 160
    x = np.pad(x, (200, 400))
    cut = np.lib.stride_tricks.sliding_window_view(x, 400)[::160][:frames] * np.hanning(400)
    table = np.log(np.abs(np.fft.rfft(cut, 512)) ** 2 @ BANK.T + 1e-4)
    return table - table.mean()


def shrink(c, share=.05):
    return (1 - share) * c + share * np.trace(c) / len(c) * np.eye(len(c))


class VoiceJudge:
    """Directions in which voices differ much and clips of one voice differ little."""
    def __init__(self, clips, voice, directions=40):
        x = np.array([self.squeeze(c) for c in clips])
        self.mean, self.sd = x.mean(0), x.std(0)
        x = (x - self.mean) / self.sd
        within = shrink(np.mean([np.cov(x[voice == v].T, bias=True) for v in np.unique(voice)], 0))
        between = shrink(np.cov(x.T, bias=True)) - within
        self.weights = eigh(between, within)[1][:, ::-1][:, :directions]

    @staticmethod
    def squeeze(sound):
        table = log_mel(sound)
        return np.concatenate([table.mean(0), table.std(0)])

    def vector(self, sound):
        v = (self.squeeze(sound) - self.mean) / self.sd @ self.weights
        return v / np.linalg.norm(v)


class SoundJudge:
    """Eight kinds: six vowels, hiss, pause."""
    def __init__(self, clips, marks, shortest=5):
        rows, kinds = [], []
        for x, m in zip(clips, marks):
            table = self.look(x)
            for s, a, b in m:
                part = table[a // 160 + 1:b // 160 - 1]
                rows.append(part)
                kinds.append(np.full(len(part), s))
        x, y = np.concatenate(rows), np.concatenate(kinds)
        centre = np.array([x[y == k].mean(0) for k in range(8)])
        within = shrink(np.mean([np.cov(x[y == k].T, bias=True) for k in range(8)], 0))
        self.weights = np.linalg.solve(within, centre.T)
        self.offset = -.5 * (centre * self.weights.T).sum(1)
        self.shortest, self.change = shortest, np.log(7 * 18)      # a sound lasts about 18 frames

    @staticmethod
    def look(x):
        table = log_mel(x)
        return table - table.mean(0)

    def read(self, sound):
        """The best row of sounds, each at least `shortest` frames long."""
        fit = np.cumsum(np.vstack([np.zeros(8), self.look(sound) @ self.weights + self.offset]), 0)
        n, d = len(fit) - 1, self.shortest
        best, back = np.full((n + 1, 8), -np.inf), np.zeros((n + 1, 8), int)
        start = np.full((n + 1, 8), -np.inf)                      # value of starting kind k at frame t
        start[0], came = 0, np.zeros((n + 1, 8), int)
        run, since = np.full(8, -np.inf), np.zeros(8, int)
        for t in range(d, n + 1):
            s = start[t - d] - fit[t - d]
            newer = s > run
            run, since = np.where(newer, s, run), np.where(newer, t - d, since)
            best[t], back[t] = run + fit[t], since
            order = np.argsort(best[t])
            from_ = np.where(np.arange(8) == order[-1], order[-2], order[-1])
            start[t], came[t] = best[t][from_] - self.change, from_
        t, k, out = n, int(best[n].argmax()), []
        while t > 0:
            out.append(k)
            t, k = back[t, k], came[back[t, k], k]
        return out[::-1]


def edits(said, wanted):
    """Wrong + missing + extra."""
    row = list(range(len(said) + 1))
    for i, w in enumerate(wanted, 1):
        last, row[0] = row[0], i
        for j, s in enumerate(said, 1):
            last, row[j] = row[j], min(row[j] + 1, row[j - 1] + 1, last + (s != w))
    return row[-1]


FINE = np.arange(200, 3200, 10.)


def formants(sound, marks, around):
    """First two peaks per vowel, searched within 30% of the average voice's place for that vowel."""
    heights = read_frames(sound)[2]
    found = np.full((6, 2), np.nan)
    for v in range(6):
        at = [np.arange(-(-(a + 400) // 320), (b - 400) // 320 + 1) for s, a, b in marks if s == v]
        at = np.concatenate(at) if at else []
        if len(at) == 0:
            continue
        curve = np.interp(FINE, POINTS, heights[np.minimum(at, len(heights) - 1)].mean(0))
        for j in range(2):
            ok = abs(np.log(FINE / around[v, j])) < np.log(1.3)
            found[v, j] = FINE[ok][curve[ok].argmax()]
    return found
