"""One generated voice, both settings: what the program made and what it measures. Writes two WAV files."""
import wave

import numpy as np
from voices import FS, measure, speak

person = {"pitch": 110, "step": 4, "slope": 1.2, "level": 0, "pace": 1.0}      # generated voice 7
sentence = [(0.18, 1, 0.03), (0.22, 0, 0.08), (0.16, 2, 0.0), (0.30, -2, 0.05)]
room = {"gain": 8, "colour": 0.2, "noise": 0.0008}

print("setting   pitch made   pitch found    level   balance   pauses   length")
for raised, name in enumerate(["usual", "raised"]):
    rng = np.random.default_rng(7)                                            # same small variations in both
    x, used = speak(rng, person, sentence, room, raised)
    pitch, _, level, balance, pauses, length, _ = measure(x)
    found = 100 * 2 ** (pitch / 12)
    print(f"{name:7s} {used:9.0f} Hz {found:10.0f} Hz {level:6.1f} dB {balance:6.1f} dB {pauses:7.0%} {length:7.2f} s")
    print(f"          {12 * np.log2(found / 110):+.1f} semitones from this voice's own usual 110 Hz")
    with wave.open(f"voice-7-{name}.wav", "wb") as f:
        f.setparams((1, 2, FS, len(x), "NONE", ""))
        f.writeframes(np.round(x * 32768).astype("<i2").tobytes())
