"""The same steps with librosa, and what is left of the difference."""
import librosa
import numpy as np
from beat_path import best_path
from chroma_chords import HOP as CHORD_HOP, SIZE, chroma, closeness, tuning
from make_music import FS, lesson_song
from onset_tempo import HOP, RATE, find_period, onset_curve
from scores import beat_f

song = lesson_song()
x, true = song["x"], song["beats"]
ours = onset_curve(x)
theirs = librosa.onset.onset_strength(y=x, sr=FS, hop_length=HOP)
n = min(len(ours), len(theirs))
print("onset curves, correlation at the best shift of up to 5 frames:",
      round(max(np.corrcoef(ours[5:n - 5], theirs[5 + k:n - 5 + k])[0, 1] for k in range(-5, 6)), 2))

period = find_period(ours)
tempo, beats = librosa.beat.beat_track(y=x, sr=FS, hop_length=HOP, units="time", trim=False)
print(f"tempo: ours {60 * RATE / period:.1f}   librosa {float(np.squeeze(tempo)):.1f}   true {song['bpm']:.1f}")
print(f"F, 70 ms: ours {beat_f(true, best_path(ours, period, 100)[0] / RATE):.2f}   librosa {beat_f(true, beats):.2f}")

# The same curve, tempo and price in both. librosa uses the natural logarithm, so tightness 100 is w = 100 * ln(2)**2.
w = 100 * np.log(2) ** 2
_, same = librosa.beat.beat_track(onset_envelope=ours, sr=FS, hop_length=HOP, bpm=60 * RATE / period, trim=False)
print(f"the same curve and tempo given to both, w = {w:.2f}; beats of librosa's {len(same)} that ours has on the same frame:")
print("  our curve as it is:", len(np.intersect1d(best_path(ours, period, w)[0], same)))
blur = np.exp(-0.5 * (np.arange(-period, period + 1) * 32 / period) ** 2)       # librosa first smooths the curve like this
smooth = np.convolve(ours, blur, "same")
smoothed = best_path(smooth, period, w)[0]
print("  our curve blurred as librosa does:", len(np.intersect1d(smoothed, same)))
setattr(librosa.beat, "__last_beat", lambda total: total.argmax(axis=-1))        # our rule: end where the total is highest
_, same = librosa.beat.beat_track(onset_envelope=ours, sr=FS, hop_length=HOP, bpm=60 * RATE / period, trim=False)
print(f"  and librosa ending by our rule: {len(np.intersect1d(smoothed, same))}, of librosa's {len(same)} and our {len(smoothed)}")

a = chroma(x)
b = librosa.feature.chroma_stft(y=x, sr=FS, n_fft=SIZE, hop_length=CHORD_HOP, tuning=0.0)
m = min(a.shape[1], b.shape[1])
a, b = a[:, 5:m - 5], b[:, 5:m - 5]
cos = (a * b).sum(axis=0) / np.linalg.norm(a, axis=0) / np.linalg.norm(b, axis=0)
print(f"chroma: average cosine similarity {cos.mean():.2f};",
      f"same chord named in {np.mean(closeness(a).argmax(axis=0) == closeness(b).argmax(axis=0)):.0%} of the frames")
print(f"tuning: ours {tuning(x):+.1f} cents   librosa {100 * librosa.estimate_tuning(y=x, sr=FS):+.0f} cents")
