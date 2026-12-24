"""How far WaveNet's layers look back, and what its 256 levels can store."""
import numpy as np

from sounds import read, snr_db


def look_back(filter_length, dilations):
    return 1 + (filter_length - 1) * sum(dilations)


block = [2**i for i in range(10)]                  # 1, 2, 4, ..., 512
for name, size, dilations, rate in (("four layers", 2, [1, 2, 4, 8], 16000), ("one block of ten", 2, block, 16000),
                                    ("three blocks", 2, 3 * block, 16000), ("Tacotron 2's WaveNet", 3, 3 * block, 24000)):
    samples = look_back(size, dilations)
    print(f"{name:22} {samples:5} samples  {1000 * samples / rate:7.2f} ms at {rate}")

print("\n172 samples per second, 24,000 needed:", round(24000 / 172), "s of computing per second of sound")


def to_level(x):
    curve = np.sign(x) * np.log(1 + 255 * np.abs(x)) / np.log(256)
    return np.floor((curve + 1) / 2 * 255 + 0.5).astype(int)


def from_level(level):
    curve = 2 * level / 255 - 1
    return np.sign(curve) * (256 ** np.abs(curve) - 1) / 255


def even(x):
    return np.clip(np.round(x * 128), -128, 127) / 128


print("\nsample   level   stored    even 8-bit steps")
for x in (0.5, 0.01, 0.003):
    level = to_level(np.array(x))
    print(f"{x:6}   {level:5}   {from_level(level):.4f}    {even(np.array(x)):.4f}")

clip = read()
print("\nsee-two, signal over error in dB\n  scale   mu-law   even steps")
for scale in (1, 0.3, 0.1, 0.03, 0.01):
    x = clip * scale
    print(f"{scale:7} {snr_db(x, from_level(to_level(x))):8.1f} {snr_db(x, even(x)):12.1f}")
