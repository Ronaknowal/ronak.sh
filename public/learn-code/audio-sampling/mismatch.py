"""What it costs when features are computed one way for training and another way in use. Generated speakers only."""
import os

os.environ["OMP_NUM_THREADS"] = os.environ["OPENBLAS_NUM_THREADS"] = "2"
import numpy as np
from label_frames import frame_labels
from scipy.signal import resample_poly
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from speech_pipeline import FS, H, features, utterance


def table(clips, late=0, rate=FS, per_clip=False, **filters):
    """All frames of all clips, with the label at each window's centre (or `late` samples before it)."""
    F = [features(x, **filters) for x, _ in clips]
    if per_clip:                                   # every band of every clip to mean 0, spread 1
        F = [(f - f.mean(axis=0)) / f.std(axis=0) for f in F]
    Y = [frame_labels(rows, np.arange(len(f)) * H * FS // rate - late, FS) for f, (_, rows) in zip(F, clips)]
    return np.concatenate(F), np.concatenate(Y)


def fit(X, Y):
    return make_pipeline(StandardScaler(), LogisticRegression(max_iter=400, C=0.1)).fit(X, Y)


def one_seed(seed):
    rng = np.random.default_rng(seed)
    speakers = [(rng.uniform(0.9, 1.2), rng.uniform(90, 220)) for _ in range(18)]
    clips = [[utterance(rng, *s) for _ in range(5)] for s in speakers]
    train, test = sum(clips[:12], []), sum(clips[12:], [])      # no speaker is in both
    model = fit(*table(train))
    scaled = fit(*table(train, per_clip=True))
    X, Y = table(test)
    height, both = dict(height="area"), dict(height="area", formula="slaney")
    narrow = [(resample_poly(resample_poly(x, 1, 2), 2, 1)[:len(x)], rows) for x, rows in test]
    slow = [(resample_poly(x, 1, 2), rows) for x, rows in test]
    return {
        "always answer quiet": np.mean(Y == "quiet"),
        "matched": model.score(X, Y),
        "formula changed": model.score(*table(test, formula="slaney")),
        "height changed": model.score(*table(test, **height)),
        "both changed": model.score(*table(test, **both)),
        "both changed, model retrained": fit(*table(train, **both)).score(*table(test, **both)),
        "bands scaled per clip, matched": scaled.score(*table(test, per_clip=True)),
        "bands scaled per clip, height changed": scaled.score(*table(test, per_clip=True, **height)),
        "nothing above 4 kHz in the sound": model.score(*table(narrow)),
        "8,000 a second passed as 16,000": model.score(*table(slow, rate=8000)),
        "whole-number codes, not divided": model.score(*table([(x * 32768, rows) for x, rows in test])),
        "training labels 12.5 ms late": fit(*table(train, late=200)).score(X, Y),
        "training labels 100 ms late": fit(*table(train, late=1600)).score(X, Y),
        "share called quiet, height changed": np.mean(model.predict(table(test, **height)[0]) == "quiet"),
    }


if __name__ == "__main__":
    runs = [one_seed(seed) for seed in range(5)]
    print("frame accuracy, five seeds                mean   range            change from matched, range")
    for name in runs[0]:
        v = np.array([r[name] for r in runs])
        d = v - np.array([r["matched"] for r in runs])
        change = f"{d.mean():+.3f}  {d.min():+.3f} to {d.max():+.3f}" if name not in ("matched", "always answer quiet") and "share" not in name else ""
        print(f"{name:40s} {v.mean():.3f}  {v.min():.3f} to {v.max():.3f}   {change}")
