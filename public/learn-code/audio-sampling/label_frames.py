"""Attach labels in seconds to frames, and find out when the clock is wrong."""
import csv

import librosa
import numpy as np


def frame_labels(rows, centres, fs):
    """rows: (start_s, end_s, label). centres: whole sample numbers. A frame takes the label that holds its centre."""
    ends = np.array([round(end * fs) for _, end, _ in rows])
    names = np.array([name for *_, name in rows])
    return names[np.minimum(np.searchsorted(ends, centres, side="right"), len(names) - 1)]


def read_labels(path):
    with open(path, newline="") as f:
        return [(float(r["start_s"]), float(r["end_s"]), r["label"]) for r in csv.DictReader(f)]


if __name__ == "__main__":
    fs, N, H, L = 16000, 400, 160, 19200
    rows = read_labels("labels.csv")
    centred = frame_labels(rows, np.arange(1 + L // H) * H, fs)
    print("frames per label, centred:")
    for start, end, name in rows:
        inside = [m for m in range(121) if round(start * fs) <= m * H < round(end * fs)]
        print(f"  {name:6s} {start:.2f} to {end:.2f} s   frames {inside[0]} to {inside[-1]}")

    T = 1 + (L - N) // H
    true = frame_labels(rows, np.arange(T) * H + N // 2, fs)
    print(f"\nuncentred features read with the centred clock: {(true != centred[:T]).sum()} of {T} labels wrong")

    print("\n22,050 samples per second, hop 220, written down as 10 ms")
    for seconds in (1.2, 60, 600):
        m = seconds * 22050 / 220
        print(f"  after {seconds:5} s the notes say {m * 0.010:.3f} s: {1000 * (m * 0.010 - seconds):.1f} ms too large")

    print("\n0.209 s: librosa.time_to_frames", librosa.time_to_frames(0.209, sr=fs, hop_length=H), "  nearest centre", round(round(0.209 * fs) / H))
    print("2.010 s: librosa.time_to_frames", librosa.time_to_frames(2.010, sr=fs, hop_length=H), "  whole samples first", round(2.010 * fs) // H,
          "  because 2.01 x 16000 =", 2.01 * 16000)
    cut = [i for i in range(1, 2000) if librosa.time_to_frames(i / 100, sr=fs, hop_length=H) != i]
    print("times 0.01, 0.02, ... 19.99 s that come out one frame early:", len(cut), "of 1999")

    print("\nframe 20:", librosa.frames_to_time(20, sr=fs, hop_length=H), "s;  with n_fft given:", librosa.frames_to_time(20, sr=fs, hop_length=H, n_fft=N), "s")
    click = np.zeros(L)
    click[round(0.5 * fs)] = 1
    for centre in (True, False):
        S = np.abs(librosa.stft(click, n_fft=N, hop_length=H, center=centre)) ** 2
        m = S.sum(axis=0).argmax()
        print(f"click at 0.500 s, center={centre}: strongest column {m}, whose time is {(m * H + (0 if centre else N // 2)) / fs} s")
