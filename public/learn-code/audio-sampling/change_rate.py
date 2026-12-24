"""Change a sample rate: three wrong ways, one right way from scratch, three libraries."""
import librosa
import numpy as np
import soundfile as sf
import torch
import torchaudio
from scipy.signal import resample_poly


def peak(x, fs):
    """Frequency and amplitude of the strongest tone."""
    w = np.hanning(len(x))
    X = np.abs(np.fft.rfft(x * w))
    return X.argmax() * fs / len(x), 2 * X.max() / w.sum()


def lowpass(x, cutoff, reach):
    """Weighted average over 2 reach + 1 samples that keeps frequencies below cutoff (a fraction of the rate)."""
    j = np.arange(-reach, reach + 1)
    h = 2 * cutoff * np.sinc(2 * cutoff * j) * np.hanning(2 * reach + 3)[1:-1]
    return np.convolve(x, h / h.sum(), mode="same")


def halve(x, reach=64):
    return lowpass(x, 0.23, reach)[::2]            # stop a little below the new limit, 0.25


t = np.arange(16000) / 16000
tone = 0.5 * np.cos(2 * np.pi * 5000 * t)
print("5 kHz tone, amplitude 0.5, from 16,000 to 8,000 samples per second")
print("  every second sample: %.0f Hz, amplitude %.3f" % peak(tone[::2], 8000))
routes = {"this file": halve(tone), "SciPy": resample_poly(tone, 1, 2),
          "torchaudio": torchaudio.functional.resample(torch.tensor(tone), 16000, 8000).numpy(),
          "librosa": librosa.resample(tone, orig_sr=16000, target_sr=8000)}
for name, y in routes.items():
    left = np.sqrt(np.mean(y[500:-500] ** 2) / np.mean(tone**2))
    print(f"  {name:10s} what is left: {20 * np.log10(left):7.1f} dB")

x, fs = sf.read("see-two.wav")
s = slice(int(0.20 * fs), int(0.37 * fs))
half = slice(s.start // 2, s.stop // 2)
naive, proper = x[::2], halve(x)
print("\nthe s of the clip, root mean square level")
print(f"  at 16,000: {x[s].std():.4f}   every second sample: {naive[half].std():.4f}   filtered first: {proper[half].std():.4f}")
sf.write("see-two-8k-every-second.wav", naive, 8000, subtype="PCM_16")
sf.write("see-two-8k-filtered.wav", proper, 8000, subtype="PCM_16")

codes, _ = sf.read("see-two.wav", dtype="int16")
sf.write("see-two-wrong-header.wav", codes, 8000, subtype="PCM_16")
info = sf.info("see-two-wrong-header.wav")
print(f"\nsame samples, header changed to 8,000: {info.frames} samples, {info.duration} s")

back = resample_poly(proper, 2, 1)
above = np.fft.rfftfreq(len(back), 1 / 16000) > 4200
share = lambda v: (np.abs(np.fft.rfft(v)[above]) ** 2).sum() / (np.abs(np.fft.rfft(v)) ** 2).sum()
print(f"share of the clip's power above 4,200 Hz: original {share(x):.4f}, down to 8,000 and back up {share(back):.6f}")

print("\n44,101 samples from 44,100 to 16,000 per second; exact length", round(44101 * 16000 / 44100, 2))
z = np.zeros(44101)
print("  SciPy", len(resample_poly(z, 160, 441)), " torchaudio", torchaudio.functional.resample(torch.tensor(z), 44100, 16000).shape[0],
      " librosa", len(librosa.resample(z, orig_sr=44100, target_sr=16000)))
