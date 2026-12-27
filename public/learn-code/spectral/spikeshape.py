"""N3's spike shape, copied byte for byte from public/learn-code/signalling/stairwell.py
(the program of Neurons, Synapses & Neural Signaling).  The function below and FS are the
only content; test_copy() in world.py checks the text and the output against that file."""
import numpy as np

FS = 20000


def template(width_ms):
    """A waveform with its trough at sample TROUGH, depth 1.  The shape is a [choice]:
    a fast downward stroke and a slower, smaller rebound."""
    t = np.arange(-0.8e-3, 1.4e-3 - 1e-9, 1.0 / FS)
    w = np.atleast_1d(width_ms)[:, None] * 1e-3
    y = -np.exp(-((t / (0.45 * w)) ** 2)) + 0.45 * np.exp(-(((t - 0.75 * w) / (0.9 * w)) ** 2))
    y = y / np.abs(y).max(1, keepdims=True)
    return y if np.ndim(width_ms) else y[0]
