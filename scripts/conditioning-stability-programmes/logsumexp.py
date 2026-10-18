import math

from scipy.special import logsumexp, softmax


def log_sum_exp(z):
    """log(sum(exp(z))) with the maximum shifted out first, as in the Entropy lesson."""
    m = max(z)
    if m == -math.inf:
        return -math.inf
    s = math.fsum(math.exp(value - m) for value in z)
    return m + math.log(s)


z = [1000.0, 999.0, 998.0]
try:
    naive = math.log(sum(math.exp(value) for value in z))
except OverflowError as error:
    naive = f"OverflowError ({error})"
print("naive:", naive)
value = log_sum_exp(z)
print("shifted:", repr(value))
probabilities = [math.exp(v - value) for v in z]
print("softmax:", [round(p, 6) for p in probabilities])
print("scipy logsumexp:", repr(float(logsumexp(z))))
print("scipy softmax:", [round(float(p), 6) for p in softmax(z)])
print("masked entry:", log_sum_exp([0.0, -math.inf]), "(exp(-inf) contributes 0)")
