"""Practice: eight free energies, data on 000 and 111, and a model term from 10-step chains that all start at 111."""
import numpy as np

data = np.array([0.5, 0, 0, 0, 0, 0, 0, 0.5])                       # strip number i in binary: 0 is 000, 7 is 111
E = np.zeros(8)
print("updates  model 000  model 111  chains 000  chains 111")
for update in range(101):
    move = np.zeros((8, 8))                                         # chance of going from strip i to strip j in one step
    for i in range(8):
        for pixel in (1, 2, 4):
            j = i ^ pixel
            accept = min(1.0, np.exp(E[i] - E[j]))
            move[i, j] += accept / 3
            move[i, i] += (1 - accept) / 3
    chains = np.linalg.matrix_power(move, 10)[7]                    # exact distribution of a chain started at 111
    if update in (0, 5, 20, 50, 100):
        p = np.exp(-E) / np.exp(-E).sum()
        print(f"{update:7d}  {p[0]:9.3f}  {p[7]:9.3f}  {chains[0]:10.3f}  {chains[7]:10.3f}")
    E -= 0.5 * (data - chains)                                      # data term minus the model term of the chains
