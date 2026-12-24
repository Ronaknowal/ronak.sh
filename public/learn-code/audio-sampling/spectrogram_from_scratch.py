"""One column by hand, a whole spectrogram, and the way back. Optional: python spectrogram_from_scratch.py my-recording.wav"""
import sys

import numpy as np
import soundfile as sf
import torch


def hann(W):
    return 0.5 - 0.5 * np.cos(2 * np.pi * np.arange(W) / W)


def stft(x, N=400, H=160, W=None, centred=True):
    """Z[k, m]: frequency bins down, frames across."""
    W = W or N
    w = np.zeros(N)
    w[(N - W) // 2:(N - W) // 2 + W] = hann(W)     # a shorter window sits in the middle of the N samples
    if centred:
        x = np.pad(x, N // 2)                      # zeros on both sides
    T = 1 + (len(x) - N) // H
    frames = np.stack([x[m * H:m * H + N] * w for m in range(T)])
    return np.fft.rfft(frames, axis=1).T


def frame_times(T, fs, N=400, H=160, centred=True):
    """Seconds at the middle of each window."""
    return (np.arange(T) * H + (0 if centred else N // 2)) / fs


def inverse(Z, L, N=400, H=160):
    """Overlap-add: put every frame back in its place, then divide by the summed squared windows."""
    w, total, weight = hann(N), np.zeros(L + N), np.zeros(L + N)
    for m, frame in enumerate(np.fft.irfft(Z.T, N)):
        total[m * H:m * H + N] += frame * w
        weight[m * H:m * H + N] += w**2
    return total[N // 2:N // 2 + L] / weight[N // 2:N // 2 + L]


def to_db(S, floor=1e-10):
    return 10 * np.log10(np.maximum(S, floor))


if __name__ == "__main__":
    if len(sys.argv) > 1:                          # your own sound: the file stays on your computer
        import matplotlib.pyplot as plt
        x, fs = sf.read(sys.argv[1], always_2d=True)
        x, N, H = x.mean(axis=1), 2 * round(0.0125 * fs), round(0.010 * fs)
        S = np.abs(stft(x, N, H)) ** 2
        plt.imshow(to_db(S / S.max()), origin="lower", aspect="auto", vmin=-80, extent=[0, len(x) / fs, 0, fs / 2000])
        plt.xlabel("seconds")
        plt.ylabel("kHz")
        plt.savefig("my-spectrogram.png", dpi=150)
        sys.exit(f"{len(x)} samples at {fs} per second, table {S.shape}: saved my-spectrogram.png")

    frame = np.array([0, 1, 0, -1.0])
    print("window ", hann(4).round(2), "  frame x window", (frame * hann(4)).round(2))
    print("Z      ", np.fft.rfft(frame * hann(4)).round(2) + 0, "  power", (np.abs(np.fft.rfft(frame * hann(4))) ** 2).round(2))

    x, fs = sf.read("see-two.wav")
    Z, U = stft(x), stft(x, centred=False)
    print("\nclip of", len(x), "samples:  centred", Z.shape, "  uncentred", U.shape)
    print("frame 20 is at", frame_times(121, fs)[20], "s centred,", frame_times(118, fs, centred=False)[20], "s uncentred")

    S = np.abs(Z) ** 2
    for m in (28, 48):
        print(f"frame {m}: strongest bin {S[:, m].argmax()} = {S[:, m].argmax() * fs / 400:.0f} Hz, "
              f"{100 * S[100:, m].sum() / S[:, m].sum():.1f}% of its power above 4 kHz")

    window = torch.hann_window(400, dtype=torch.float64)
    theirs = torch.stft(torch.tensor(x), 400, 160, window=window, pad_mode="constant", return_complex=True)
    reflect = torch.stft(torch.tensor(x), 400, 160, window=window, return_complex=True)
    print("\nlargest difference from torch.stft, zero padding:", np.abs(Z - theirs.numpy()).max())
    moved = np.abs(Z - reflect.numpy()).max(axis=0) > 1e-9
    print("frames that change with torch's default, reflect padding:", np.flatnonzero(moved))

    print("\nback to samples, largest error:", np.abs(inverse(Z, len(x)) - x).max())
    print("magnitudes kept, all phases set to zero: correlation with the clip", np.corrcoef(inverse(np.abs(Z), len(x)), x)[0, 1].round(3))
    print("clip turned upside down: largest change in magnitude", np.abs(np.abs(stft(-x)) - np.abs(Z)).max())
