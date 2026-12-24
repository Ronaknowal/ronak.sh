"""One small step of Demucs and one of Band-Split RNN by hand, then their real sizes."""
import numpy as np

# Demucs works on samples. These two filters were chosen by us; Demucs learns its own.
x = np.array([3, 1, -1, -3.0])
pairs = x.reshape(-1, 2)
channels = np.array([pairs.mean(1), (pairs[:, 0] - pairs[:, 1]) / 2])
print("mixture", x, "-> half sums", channels[0], " half differences", channels[1])
channels[1] = 0                                              # what a trained middle part would decide
print("back to samples:", np.array([channels[0] + channels[1], channels[0] - channels[1]]).T.ravel())

# Band-Split RNN: rows are bands, columns are frames. A running sum stands in for the trained network.
cells = np.array([[1, 0], [0, 0]])
along_time = np.cumsum(cells, axis=1)
print("\none cell set:", cells.tolist(), "-> along time", along_time.tolist(), "-> along bands", np.cumsum(along_time, axis=0).tolist())
Z, M = 4 + 3j, 0.64 - 0.48j
print("complex mask:", np.round(M * Z, 12))

print("\nDemucs: 4 x 4 x 4 x 4 x 4 x 4 =", 4**6, f"samples per innermost step, {4**6 / 44100 * 1000:.1f} ms at 44,100 per second")
edges = [100 * i for i in range(10)] + [1000 + 250 * i for i in range(12)] + [4000 + 500 * i for i in range(8)]
edges += [8000 + 1000 * i for i in range(8)] + [16000, 18000, 20000, 22050]
row = 44100 / 2048
first = [int(np.ceil(e / row - 1e-9)) for e in edges[:-1]] + [1025]
sizes = np.diff(first)
print(f"Band-Split RNN for vocals: {len(sizes)} bands from {sizes.sum()} rows of {row:.1f} Hz; rows per band", sizes.tolist())
