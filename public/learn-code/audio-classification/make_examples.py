"""The sounds on the page: one 10-second clip and the six kinds, with their measurements."""
import json

import numpy as np
import soundfile as sf

from sounds import FS, HOP, KINDS, fade, log_mel, make_home, record

EVENTS = [("motor", 1.0, 6.0, 3.0), ("knock", 2.3, 3.1, 9.0), ("alarm", 7.2, 8.4, 4.0)]
HOME = 7                                              # a home of its own, in no training or test set


def example_home():
    return make_home(np.random.default_rng([4242, HOME]), "kitchen")


def example_clip():
    return record(example_home(), EVENTS, np.random.default_rng(1))


def save(name, x, level):
    """Root mean square level in dB below full scale; faded ends; 16 bits."""
    x = x * fade(len(x), 0.03)
    x = x * 10 ** (level / 20) / np.sqrt(np.mean(x ** 2))
    x *= min(1, 0.45 / np.abs(x).max())
    sf.write(name, x, FS, subtype="PCM_16")
    y, fs = sf.read(name)
    band = log_mel(y).mean(0)
    print(f"{name:16s} {len(y) / fs:5.2f} s   level {20 * np.log10(np.sqrt(np.mean(y ** 2))):6.1f} dB   peak {np.abs(y).max():.2f}   "
          f"first and last sample {abs(y[0]):.4f} {abs(y[-1]):.4f}   loudest band {band.argmax()}")


if __name__ == "__main__":
    save("clip.wav", example_clip(), -24)
    json.dump([e[:3] for e in EVENTS], open("clip.json", "w"))
    home = example_home()
    home["hum"], home["level"] = 0.0, -50
    for kind in KINDS:
        x = record(home, [(kind, 0.2, 2.0, 25.0)], np.random.default_rng(3), 0, 3)[: int(2.4 * FS)]
        save(f"{kind}.wav", x, -28 if kind in ("alarm", "timer") else -24)
