"""Mel bands from scratch, then one setting at a time until two libraries agree."""
import librosa
import numpy as np
import soundfile as sf
import torch
import torchaudio
from spectrogram_from_scratch import stft, to_db


def to_mel(f, formula):
    f = np.asarray(f, dtype=float)
    if formula == "htk":
        return 2595 * np.log10(1 + f / 700)
    return np.where(f < 1000, f * 3 / 200, 15 + 27 * np.log(np.maximum(f, 1000) / 1000) / np.log(6.4))


def to_hz(mel, formula):
    mel = np.asarray(mel, dtype=float)
    if formula == "htk":
        return 700 * (10 ** (mel / 2595) - 1)
    return np.where(mel < 15, mel * 200 / 3, 1000 * np.exp((mel - 15) * np.log(6.4) / 27))


def mel_filters(fs=16000, N=400, B=80, formula="htk", height="peak"):
    """A (B, K) table: row b holds the weights of band b on the K frequency bins."""
    f = np.arange(N // 2 + 1) * fs / N
    edges = to_hz(np.linspace(0, to_mel(fs / 2, formula), B + 2), formula)
    low, centre, high = edges[:-2, None], edges[1:-1, None], edges[2:, None]
    A = np.maximum(0, np.minimum((f - low) / (centre - low), (high - f) / (high - centre)))
    return A * 2 / (high - low) if height == "area" else A


if __name__ == "__main__":
    np.set_printoptions(precision=1, suppress=True, linewidth=110)
    print("Hz     HTK mel   Slaney mel")
    for f in (500, 1000, 4000, 8000):
        print(f"{f:5d} {to_mel(f, 'htk'):8.1f} {to_mel(f, 'slaney'):10.2f}")

    x, fs = sf.read("see-two.wav")
    S = np.abs(stft(x)) ** 2
    E = mel_filters() @ S
    print("\ntable of weights", mel_filters().shape, "x power", S.shape, "= mel", E.shape)

    y, wave = x.astype(np.float32), torch.tensor(x, dtype=torch.float32)
    sizes = dict(n_fft=400, hop_length=160, n_mels=80)
    print("defaults:    librosa", librosa.feature.melspectrogram(y=y, sr=fs).shape,
          "  torchaudio", tuple(torchaudio.transforms.MelSpectrogram(fs)(wave).shape))
    lib = librosa.feature.melspectrogram(y=y, sr=fs, **sizes)
    ta = torchaudio.transforms.MelSpectrogram(fs, pad_mode="constant", **sizes)(wave).numpy()
    print("same sizes:  largest value  librosa %.2f   torchaudio %.2f" % (lib.max(), ta.max()))
    same = torchaudio.transforms.MelSpectrogram(fs, pad_mode="constant", norm="slaney", mel_scale="slaney", **sizes)(wave).numpy()
    print(f"formula and height also set: largest difference {np.abs(same - lib).max():.1e}")
    print(f"this file against torchaudio {np.abs(E - ta).max() / ta.max():.1e}, against librosa "
          f"{np.abs(mel_filters(formula='slaney', height='area') @ S - lib).max() / lib.max():.1e}, as a share of the peak")

    print("\nheight only (peak 1 minus equal area), dB in bands 0, 20, 40, 60, 79")
    for formula in ("htk", "slaney"):
        gap = to_db(mel_filters(formula=formula) @ S) - to_db(mel_filters(formula=formula, height="area") @ S)
        print(f"  {formula:6s}", gap[[0, 20, 40, 60, 79]].mean(axis=1), "  change over time within a band:", f"{np.ptp(gap, axis=1).max():.1e}")
    print("formula only (HTK minus Slaney, both peak 1), dB, middle 90% of all cells")
    noise = np.random.default_rng(0).normal(size=16000)
    for name, sound in (("the clip", x), ("noise", noise)):
        P = np.abs(stft(sound)) ** 2
        gap = to_db(mel_filters() @ P) - to_db(mel_filters(formula="slaney") @ P)
        print(f"  {name:8s} from {np.percentile(gap, 5):.1f} to {np.percentile(gap, 95):.1f}, median {np.median(gap):.1f}")

    empty = lambda A: int((A.sum(axis=1) == 0).sum())
    print("\nbands that contain no frequency bin (HTK, N = 400): B = 80:", empty(mel_filters()), "  B = 128:", empty(mel_filters(B=128)))
