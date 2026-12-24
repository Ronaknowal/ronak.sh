"""Make the clip of practice task 6: a generated utterance stored at 24,000 samples per second, with its labels."""
import csv

import numpy as np
import soundfile as sf
from scipy.signal import resample_poly
from speech_pipeline import utterance

x, rows = utterance(np.random.default_rng(75), size=1.1, pitch=175)
sf.write("practice.wav", resample_poly(x, 3, 2), 24000, subtype="PCM_16")
with open("practice-labels.csv", "w", newline="") as f:
    out = csv.writer(f)
    out.writerow(["start_s", "end_s", "label"])
    out.writerows([round(a, 4), round(b, 4), name] for a, b, name in rows)
