"""How far is an entropy-coded uniform scalar quantizer from the rate-distortion limit?

Part 1 quantizes a Gaussian source N(0, 9) with step `delta` and reconstructs each
cell at its midpoint. Cell probabilities and the squared error are computed exactly
from Gaussian partial moments, so no sampling noise enters the comparison.

Part 2 uses a uniform source on [-3, 3] with cells aligned to its ends. There the
quantization error is exactly uniform, so every number has a closed form.
"""
import math

LOG2_GAP = 0.5 * math.log2(math.pi * math.e / 6)   # 0.2546... bit per sample


def phi(t, sigma):
    return math.exp(-t * t / (2 * sigma * sigma)) / (sigma * math.sqrt(2 * math.pi))


def Phi(t, sigma):
    return 0.5 * (1 + math.erf(t / (sigma * math.sqrt(2))))


def cell_moments(a, b, c, sigma):
    """Probability of a < X < b and E[(X - c)^2 ; a < X < b] for X ~ N(0, sigma^2)."""
    mass = Phi(b, sigma) - Phi(a, sigma)
    first = sigma * sigma * (phi(a, sigma) - phi(b, sigma))            # integral of x
    second = sigma * sigma * mass + sigma * sigma * (a * phi(a, sigma) - b * phi(b, sigma))
    return mass, second - 2 * c * first + c * c * mass


def gaussian_uniform_quantizer(variance, delta, tail=12):
    """Index entropy (bits) and MSE of the midpoint quantizer with step delta.

    Cells beyond `tail` standard deviations are folded into the two end cells,
    which extend to 40 standard deviations; the mass left outside is below 1e-300.
    """
    sigma = math.sqrt(variance)
    top = math.ceil(tail * sigma / delta)
    entropy = mse = total = 0.0
    for k in range(-top, top + 1):
        a = -40 * sigma if k == -top else (k - 0.5) * delta
        b = 40 * sigma if k == top else (k + 0.5) * delta
        mass, error = cell_moments(a, b, k * delta, sigma)
        if mass > 0:
            entropy -= mass * math.log2(mass)
        mse += error
        total += mass
    return entropy, mse, total


def gaussian_rate(variance, distortion):
    return 0.0 if distortion >= variance else 0.5 * math.log2(variance / distortion)


print('Gaussian source, variance 9: midpoint quantizer plus ideal entropy coding')
print(' step   index bits     MSE      step^2/12   R(MSE)    gap bits')
for delta in (2.0, 1.0, 0.5, 0.25):
    bits, mse, total = gaussian_uniform_quantizer(9.0, delta)
    assert abs(total - 1) < 1e-12
    rate = gaussian_rate(9.0, mse)
    print(f'{delta:5.2f} {bits:12.6f} {mse:10.6f} {delta*delta/12:10.6f} {rate:9.6f} {bits-rate:10.6f}')
print(f'High-resolution limit of the gap: 0.5*log2(pi*e/6) = {LOG2_GAP:.6f} bit')
print(f'                         as a distortion ratio: {10*math.log10(math.pi*math.e/6):.4f} dB')

print()
print('Uniform source on [-3, 3]: variance 3, differential entropy log2(6) bits')
h2 = math.log2(6.0)
print(' cells   step    MSE      index bits  Shannon lower  Gaussian upper')
for cells in (6, 10, 20):
    delta = 6.0 / cells
    mse = delta * delta / 12
    bits = math.log2(cells)
    lower = h2 - 0.5 * math.log2(2 * math.pi * math.e * mse)
    upper = gaussian_rate(3.0, mse)
    print(f'{cells:5d} {delta:7.3f} {mse:9.6f} {bits:11.6f} {lower:12.6f} {upper:14.6f}')
    assert abs((bits - lower) - LOG2_GAP) < 1e-12
print('Here the aligned quantizer rate equals the Gaussian upper bound exactly.')
d = 0.3
print(f'At D = {d}: lower {h2 - 0.5*math.log2(2*math.pi*math.e*d):.6f}, '
      f'upper {gaussian_rate(3.0, d):.6f} bits per sample')
print(f'Upper minus lower for every 0 < D < 3: '
      f'{0.5*math.log2(2*math.pi*math.e*3.0) - h2:.6f} bit')

# Library cross-check of Part 1 at step 0.5: SciPy's normal CDF supplies the cell
# masses and adaptive quadrature integrates the squared error cell by cell.
import numpy as np
from scipy import integrate, stats

source = stats.norm(scale=3.0)
delta = 0.5
centres = np.arange(-72, 73) * delta
edges = np.concatenate(([-np.inf], centres[:-1] + delta / 2, [np.inf]))
masses = np.diff(source.cdf(edges))
library_bits = float(stats.entropy(masses, base=2))
library_mse = sum(integrate.quad(lambda x, c=c: (x - c) ** 2 * source.pdf(x), a, b)[0]
                  for a, b, c in zip(edges[:-1], edges[1:], centres))
bits, mse, _ = gaussian_uniform_quantizer(9.0, delta)
print()
print(f'SciPy check at step {delta}: index bits {library_bits:.6f}, MSE {library_mse:.6f}')
assert abs(library_bits - bits) < 1e-9 and abs(library_mse - mse) < 1e-9
