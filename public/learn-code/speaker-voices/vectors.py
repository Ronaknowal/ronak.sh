"""From a table of 40 mel bands to one vector: mean and spread, LDA on them, and a small network.

Every method subtracts the mean training vector before two vectors are compared by cosine.
"""
import os
from pathlib import Path
import numpy as np
from scipy.linalg import eigh
from voices import conversation, log_mel, make_microphone, make_voice, record, speak

CACHE = Path(os.environ.get("VOICE_CACHE", "voice-cache"))


def clips(seed, voices, per_voice, seconds, one_microphone=False):
    """Tables [voice, clip, frame, band]. The sounds are the same with one or many microphones."""
    file = CACHE / f"clips-{seed}-{voices}-{per_voice}-{seconds}-{int(one_microphone)}.npz"
    if file.exists():
        saved = np.load(file)
        return saved["tables"], saved["shift"]
    tables, shifts = [], []
    for v in range(voices):
        rng = np.random.default_rng([seed, v])
        voice, own = make_voice(rng), make_microphone(rng)
        for c in range(per_voice):
            rng = np.random.default_rng([seed, v, c + 1])
            shift, other = rng.normal(0, 3), make_microphone(rng)
            sound = speak(rng, voice, seconds, shift)
            tables.append(log_mel(record(rng, sound, own if one_microphone else other)))
            shifts.append(shift)
    tables = np.stack(tables).reshape(voices, per_voice, -1, 40)
    CACHE.mkdir(exist_ok=True)
    np.savez(CACHE / f"part-{os.getpid()}.npz", tables=tables, shift=np.array(shifts))
    os.replace(CACHE / f"part-{os.getpid()}.npz", file)
    return tables, np.array(shifts)


def level_out(tables):
    """Take the clip's own overall mean away, so that loudness is gone."""
    return tables - tables.mean((-2, -1), keepdims=True)


def halves(tables):
    """Both 1.5 s halves of every 3 s clip, as one long list, with the voice of each."""
    voices, per_voice = tables.shape[:2]
    both = np.concatenate([tables[:, :, :150], tables[:, :, 150:300]], 1)
    return level_out(both.reshape(-1, 150, 40)), np.repeat(np.arange(voices), 2 * per_voice)


def squeeze(tables, spreads_only=False):
    """Mean and spread of every band over time: 80 numbers for a clip of any length."""
    spread = tables.std(-2)
    return spread if spreads_only else np.concatenate([tables.mean(-2), spread], -1)


def unit(x):
    return x / np.linalg.norm(x, axis=-1, keepdims=True)


class Plain:
    """Mean and spread; each number divided by its spread over all training clips."""
    def __init__(self, train, spreads_only=False):
        self.only = spreads_only
        x = squeeze(halves(train)[0], spreads_only)
        self.mean, self.sd = x.mean(0), x.std(0)

    def __call__(self, tables):
        return unit((squeeze(level_out(tables), self.only) - self.mean) / self.sd)


class LDA:
    """Directions in which voices differ much and clips of one voice differ little."""
    def __init__(self, train, directions=40, shrinkage=.05, spreads_only=False):
        self.first = Plain(train, spreads_only)
        cut, voice = halves(train)
        x = (squeeze(cut, spreads_only) - self.first.mean) / self.first.sd
        def shrink(c):
            return (1 - shrinkage) * c + shrinkage * np.trace(c) / len(c) * np.eye(len(c))
        within = np.mean([np.cov(x[voice == v].T, bias=True) for v in np.unique(voice)], 0)
        within = shrink(within)
        between = shrink(np.cov(x.T, bias=True)) - within
        self.weights = eigh(between, within)[1][:, ::-1][:, :directions]

    def __call__(self, tables):
        x = squeeze(level_out(tables), self.first.only)
        return unit((x - self.first.mean) / self.first.sd @ self.weights)


class Trained:
    """The network of train_network.py with its last layer, the training names, thrown away."""
    def __init__(self, file):
        import torch
        from train_network import Network
        self.torch, saved = torch, torch.load(file, map_location="cpu", weights_only=True)
        self.net = Network(saved["names"])
        self.net.load_state_dict(saved["weights"])
        self.net.eval()
        self.centre = saved["centre"].numpy()

    def raw(self, tables):
        flat = level_out(tables).reshape(-1, *tables.shape[-2:])
        with self.torch.no_grad():
            out = [self.net.vector(self.torch.tensor(flat[i:i + 128])).numpy() for i in range(0, len(flat), 128)]
        return np.concatenate(out).reshape(*tables.shape[:-2], -1)

    def __call__(self, tables):
        return unit(self.raw(tables) - self.centre)


def recording(seed, number):
    """The table and the true stretches of one conversation."""
    file = CACHE / f"talk-{seed}-{number}.npz"
    if file.exists():
        saved = np.load(file)
        return saved["table"], [(a, b, int(k)) for a, b, k in saved["truth"]]
    sound, truth = conversation(seed, number)
    table = log_mel(sound)
    CACHE.mkdir(exist_ok=True)
    np.savez(CACHE / f"part-{os.getpid()}.npz", table=table, truth=np.array(truth))
    os.replace(CACHE / f"part-{os.getpid()}.npz", file)
    return table, truth


if __name__ == "__main__":
    train, _ = clips(7101, 160, 12, 3)
    print("training tables: voices, clips, frames, bands =", train.shape)
    lda = LDA(train)
    a, b = train[0, 0], train[0, 1]
    print("numbers per clip after squeezing:", squeeze(level_out(a)).shape[0])
    print("a 3 s clip and a 1 s clip give vectors of", lda(a).shape[0], "and", lda(a[:100]).shape[0], "numbers")
    order = np.random.default_rng(0).permutation(len(a))
    print("largest change after shuffling the frames:", f"{abs(lda(a) - lda(a[order])).max():.1e}")
