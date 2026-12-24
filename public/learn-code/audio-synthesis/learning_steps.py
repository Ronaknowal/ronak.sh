"""Two learning signals, small enough for paper. No network is trained here."""
import numpy as np

print("1. One sample at a time: a choice among levels")
shares, true = np.array([0.1, 0.2, 0.6, 0.1]), 2
scores = np.log(shares)
push = shares - np.eye(4)[true]
print("   loss -ln(0.6) =", round(-np.log(shares[true]), 3), "\n   slope for each score", push.round(2))
after = np.exp(scores - push) / np.exp(scores - push).sum()
print("   scores moved against the slope by one full step:\n   shares", after.round(3), " loss", round(-np.log(after[true]), 3))

print("\n2. All samples at once: flat or shifted?")
recording = np.array([0, 1, 0, -1.0])
answers = {"flat": np.zeros(4), "one sample early": np.array([1, 0, -1, 0.0])}
judged = {"flat": 0.1, "one sample early": 0.9}    # invented scores of a judge
size = lambda x: np.abs(np.fft.rfft(x))
print("   recording", recording, "\n   sizes of its Fourier rows", size(recording).round(2))
for name, wave in answers.items():
    print(f"   {name}: sizes {size(wave).round(2)}\n     squared error {np.mean((wave - recording) ** 2):.2f}   "
          f"size loss {np.abs(size(wave) - size(recording)).sum():.2f}   judge {judged[name]}, loss {(judged[name] - 1) ** 2:.2f}")
eight = np.mean([np.sin(2 * np.pi * (np.arange(16) / 16 + s / 8)) for s in range(8)], axis=0)
print("   average of a tone from eight starting points: largest value", np.abs(eight).max().round(12))
