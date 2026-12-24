"""The sigmoid pair loss: three pairs by hand, one changed score, and the first moment of training."""
import numpy as np

cos = np.array([[.7, .3, .1],            # rows: pictures, columns: captions, right pairs on the diagonal
                [.2, .6, .5],
                [.1, .3, .5]])


def pair_terms(cos, s, b):
    h = s * cos + b                      # one score per pair
    z = 2 * np.eye(len(cos)) - 1         # +1 for a right pair, -1 for a wrong one
    return h, np.logaddexp(0, -z * h)    # ln(1 + e^(-zh)), safe for large numbers


def row_softmax(cos, s):
    e = np.exp(s * cos - (s * cos).max(1, keepdims=True))
    return e / e.sum(1, keepdims=True)


h, terms = pair_terms(cos, 10, -5)
print("scores\n", h.round(2))
print("terms\n", terms.round(4))
print(f"loss {terms.sum() / 3:.4f}")
print(f"loss with b = 0: {pair_terms(cos, 10, 0)[1].sum() / 3:.4f}")

changed = cos.copy()
changed[1, 2] = .8                       # picture 2 now looks like caption 3
print("\npicture 2, softmax before", row_softmax(cos, 10)[1].round(3), "after", row_softmax(changed, 10)[1].round(3))
print("picture 2, terms   before", terms[1].round(4), "after", pair_terms(changed, 10, -5)[1][1].round(4))

print("\nfirst moment of training, every cosine 0, per picture")
print("     N       b       loss   push of wrong pairs   push of right pair")
for N in (1024, 32768):
    for b in (0, -10, -np.log(N - 1)):
        wrong = 1 / (1 + np.exp(-b))     # what the model says for a wrong pair; it should be 0
        loss = np.logaddexp(0, -b) + (N - 1) * np.logaddexp(0, b)
        print(f"{N:6d} {b:7.2f} {loss:10.2f} {(N - 1) * wrong:21.2f} {1 - wrong:20.2f}")
