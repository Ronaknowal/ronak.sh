"""The route of a masked picture, on 16 patches, with numbers small enough to follow. NumPy only.

Patch 0 holds the number 0, patch 1 the number 10, patch 2 the number 20 ...  The "encoder" only adds 1."""
import numpy as np

patches = 10 * np.arange(16)
noise = np.random.default_rng(14).random(16)      # one random number for every patch

shuffle = np.argsort(noise)                      # shuffle[i]: which patch comes to place i
keep, hidden = shuffle[:4], shuffle[4:]          # 75% hidden
put_back = np.argsort(shuffle)                   # put_back[p]: at which place patch p now is

seen = patches[keep] + 1                         # the encoder gets four patches, no holes
row = np.concatenate([seen, np.full(12, -1)])    # -1 stands for the mask token
restored = row[put_back]

print("shuffle ", *shuffle)
print("kept    ", *patches[keep])
print("encoded ", *seen)
print("row     ", *row)
print("put_back", *put_back)
print("restored", *restored)
answer = np.where(restored < 0, 70, restored)    # a decoder that says 70 for every hole
miss = (answer - patches) ** 2
print("loss in the holes only:", miss[hidden].mean(), "| over all 16 patches:", miss.mean())
