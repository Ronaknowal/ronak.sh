"""Delay and level between two ears, and one sound filtered for each ear."""
import numpy as np
from scipy.io import wavfile
from round_head import HEAD, SOUND, at_ear, decibels, head_filters, level_difference, path_delay


def onset(signal, rate, share=0.1, finer=50):
    """Time at which the signal first reaches `share` of its peak, read between the samples."""
    n = np.arange(len(signal))
    t = np.arange(0, len(signal) - 1, 1 / finer)
    loud = np.abs(np.interp(t, n, signal))
    return t[np.argmax(loud > share * np.abs(signal).max())] / rate


print("azimuth   path delay   low-pitch delay   (microseconds)")
for azimuth in (30, 60, 90):
    low = 3 * HEAD / SOUND * np.sin(np.radians(azimuth))
    print(f"{azimuth:7d} {1e6 * path_delay(azimuth):12.0f} {1e6 * low:17.0f}")

pitches = (250, 500, 1000, 1500, 2000, 3000, 4000)
print("\nlevel, left ear minus right ear, in dB")
print("azimuth " + "".join(f"{f:7d}" for f in pitches) + "  Hz")
for azimuth in (15, 30, 50, 70, 90):
    print(f"{azimuth:7d} " + "".join(f"{v:7.1f}" for v in level_difference(pitches, azimuth)))
print("ear facing the source, 100 and 16000 Hz:", decibels(at_ear([100, 16000], 0)).round(1), "dB")
print("point farthest from it, 1000 Hz:", decibels(at_ear([1000], 180)).round(1), "dB")
print("30 in front against 150 behind, largest difference:",
      f"{np.abs(level_difference(pitches, 30) - level_difference(pitches, 150)).max():.1e}", "dB")

print("\na short list through two made-up filters")
x = np.array([2, 0, 1, -1])
print("  left ", np.convolve(x, [1, 0.5]))
print("  right", np.convolve(x, [0, 0, 0.5, 0.25]))

rate, azimuth = 48000, 45
g_left, g_right = head_filters(azimuth, rate)
print(f"\nround-head filters at {azimuth} degrees, {rate} samples per second, {len(g_left)} numbers each")
print(f"  onset (10% of peak) right minus left: {1e6 * (onset(g_right, rate) - onset(g_left, rate)):.0f} microseconds")

rng = np.random.default_rng(1)
burst = rng.standard_normal(rate // 5) * np.minimum(1, np.minimum(np.arange(rate // 5), np.arange(rate // 5)[::-1]) / (0.02 * rate))
sound = np.stack([np.convolve(burst, g) for g in (g_left, g_right)], axis=1)
sound *= 0.15 / np.abs(sound).max()
wavfile.write("noise-45-left.wav", rate, np.round(sound * 32767).astype(np.int16))
back_rate, back = wavfile.read("noise-45-left.wav")
back = back / 32767
power = (back ** 2).mean(axis=0)
print(f"file: {back.shape} at {back_rate}, peak {np.abs(back).max():.3f}, left minus right {10 * np.log10(power[0] / power[1]):.1f} dB")
