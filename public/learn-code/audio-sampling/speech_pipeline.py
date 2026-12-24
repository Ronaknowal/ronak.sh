"""From a list of clips to one padded batch: manifest, checks, speaker split, features, mask, statistics."""
import numpy as np
from label_frames import frame_labels
from make_clip import fade, hiss, vowel
from mel_features import mel_filters
from spectrogram_from_scratch import stft

FS, H = 16000, 160
VOWELS = {"ee": (270, 2290, 3010), "oo": (300, 870, 2240), "ah": (730, 1090, 2440)}


def utterance(rng, size, pitch):
    """A few random sounds from one generated speaker: samples and exact labels in seconds."""
    plan = [("quiet", rng.uniform(0.08, 0.20))]
    for name in rng.choice(["s", "ee", "oo", "ah", "t"], 4):
        plan += [("quiet", 0.08), ("t", 0.05)] if name == "t" else [(name, rng.uniform(0.06, 0.22))]
    plan.append(("quiet", rng.uniform(0.08, 0.20)))
    sounds, rows, start = [], [], 0
    for name, seconds in plan:
        n = round(seconds * FS)
        if name == "s":
            x = fade(hiss(n, 4500 * min(size, 1.1), 7600, 0.10, rng))
        elif name == "t":
            x = hiss(n, 2500, 6500, 0.16, rng) * np.exp(-np.arange(n) / (0.012 * FS))
        elif name in VOWELS:
            resonances = [F * size * rng.uniform(0.95, 1.05) for F in VOWELS[name]]
            x = fade(vowel(pitch * np.linspace(1.05, 0.95, n), resonances))
        else:
            x = np.zeros(n)
        sounds.append(x)
        rows.append((start / FS, (start + n) / FS, name))
        start += n
    x = np.concatenate(sounds)
    return x + rng.normal(size=len(x)) * 0.003, rows


def features(x, **filters):
    """Rows are frames, columns are 80 mel bands, values are log10 of the power."""
    return np.log10(mel_filters(**filters) @ np.abs(stft(x)) ** 2 + 1e-6).T


if __name__ == "__main__":
    rng = np.random.default_rng(0)
    clips = []
    for speaker in range(6):
        size, pitch = rng.uniform(0.9, 1.2), rng.uniform(90, 220)
        for take in range(3):
            x, rows = utterance(rng, size, pitch)
            clips.append(dict(id=f"g{speaker}-{take}", speaker=speaker, rate=FS, x=x, rows=rows, source="generated",
                              split="test" if speaker >= 4 else "train"))
    print("id    speaker  rate   seconds  source     split")
    for c in clips[::5]:
        print(f"{c['id']}  {c['speaker']:7d}  {c['rate']}  {len(c['x']) / FS:7.3f}  {c['source']}  {c['split']}")

    for c in clips:                                # refuse a bad row before it becomes a feature
        assert c["rate"] == FS and c["x"].ndim == 1 and np.isfinite(c["x"]).all() and np.abs(c["x"]).max() <= 1
        assert c["rows"][0][0] == 0 and round(c["rows"][-1][1] * FS) == len(c["x"])
    speakers = {part: {c["speaker"] for c in clips if c["split"] == part} for part in ("train", "test")}
    assert not speakers["train"] & speakers["test"]
    print("\nspeakers in training", sorted(speakers["train"]), " in test", sorted(speakers["test"]))

    F = [features(c["x"]) for c in clips]
    Y = [frame_labels(c["rows"], np.arange(len(f)) * H, FS) for c, f in zip(clips, F)]
    lengths = np.array([len(f) for f in F])
    batch = np.zeros((len(F), lengths.max(), 80))
    for row, f in zip(batch, F):
        row[:len(f)] = f
    mask = np.arange(lengths.max()) < lengths[:, None]
    print("batch (clips, frames, bands)", batch.shape, "  frames per clip from", lengths.min(), "to", lengths.max())
    print(f"real frames {mask.sum()}, padding {(~mask).sum()} = {100 * (~mask).mean():.0f}% of the batch;  labels {sum(map(len, Y))}")

    train = np.array([c["split"] == "train" for c in clips])
    real, everything = batch[train][mask[train]], batch[train].reshape(-1, 80)
    print("\nband 40 over the training clips:  mean, spread")
    print(f"  real frames only      {real[:, 40].mean():.2f}  {real[:, 40].std():.2f}")
    print(f"  padding counted too   {everything[:, 40].mean():.2f}  {everything[:, 40].std():.2f}")
    scaled = (batch - real.mean(axis=0)) / real.std(axis=0) * mask[:, :, None]
    print("after scaling, training frames: mean %.3f, spread %.3f" % (scaled[train][mask[train]].mean(), scaled[train][mask[train]].std()))
