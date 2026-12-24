"""How many bits per sample: the rounding error of a tone and of a quiet clip."""
import numpy as np
import soundfile as sf


def store(x, Q):
    """Round to the nearest of 2^Q whole codes and go back to the range -1 to 1."""
    top = 2 ** (Q - 1)
    return np.clip(np.round(x * top), -top, top - 1) / top


def db(power_ratio):
    return 10 * np.log10(power_ratio)


def signal_to_error(x, Q):
    return db(np.mean(x**2) / np.mean((store(x, Q) - x) ** 2))


n = np.arange(16000)
tone = 0.99 * np.sin(2 * np.pi * 440.3 * n / 16000)
print("tone at 0.99 of full scale:  bits, measured dB, rule 6.02 Q + 1.76 dB")
for Q in (4, 8, 12, 16):
    print(f"  {Q:2d}  {signal_to_error(tone, Q):6.1f}  {6.02 * Q + 1.76 + 20 * np.log10(0.99):6.1f}")

clip, fs = sf.read("see-two.wav")
print("\nthe clip, stored in 8 bits:  scale, peak, codes used, signal to error in dB")
for scale in (1, 0.1):
    x = scale * clip
    print(f"  {scale:3}  {np.abs(x).max():.3f}  {len(np.unique(store(x, 8))):3d}  {signal_to_error(x, 8):5.1f}")
rescued = store(0.1 * clip, 8) * 10
print(f"made louder again after rounding: {db(np.mean(clip**2) / np.mean((rescued - clip) ** 2)):.1f} dB")

print("\nchannels: soundfile returns (samples, channels)")
stereo = np.stack([clip, -clip], axis=1)           # the right channel is wired the wrong way round
print("  shape", stereo.shape, "  loudest sample of the average of both channels:", np.abs(stereo.mean(axis=1)).max())
