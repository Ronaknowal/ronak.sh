"""Rotary frequencies under context-extension rules, written with NumPy only.

Run:  python rope_extension.py
Needs: Python 3.10+ and NumPy. No model, no download, no randomness.

The running example is one attention head whose rotary part has width 32
(16 rotating pairs), base 10000, trained on sequences of 4096 positions and
extended by a factor of 8 to 32768 positions.

Frequencies are in radians per position. "Multiplier" means new frequency
divided by the trained frequency, so 1 keeps a pair and 1/s compresses it.
"""
import math

import numpy as np

WIDTH, BASE, TRAIN_LENGTH, FACTOR = 32, 10000.0, 4096, 8.0


def rope_frequencies(width, base):
    """theta_i = base ** (-2i / width) for pairs i = 0 .. width/2 - 1."""
    if width < 4 or width % 2:
        raise ValueError('The rotary width must be an even number of at least 4.')
    pairs = np.arange(width // 2, dtype=np.float64)
    return base ** (-2.0 * pairs / width)


def turns(theta, length):
    """r_i: how many full turns pair i makes over `length` positions (= length / wavelength)."""
    return length * theta / (2 * math.pi)


def position_interpolation(theta, factor):
    """PI feeds position m/s into the unchanged rotation: every frequency is divided by s."""
    return theta / factor


def base_change(width, base, factor):
    """NTK-aware scaling: a new base b' = b * s**(d/(d-2)), positions unchanged."""
    return rope_frequencies(width, base * factor ** (width / (width - 2)))


def dynamic_base_change(width, base, train_length, current_length, factor=1.0):
    """Dynamic NTK as written in Hugging Face transformers: the scale grows with the current length.

    With factor 1 this is the paper's s = max(1, l'/L) applied to the base change.
    """
    length = max(current_length, train_length)
    scale = factor * length / train_length - (factor - 1)
    return rope_frequencies(width, base * scale ** (width / (width - 2)))


def by_parts_ramp(r, alpha, beta):
    """gamma(r): 0 below alpha turns, 1 above beta turns, linear in between."""
    return np.clip((r - alpha) / (beta - alpha), 0.0, 1.0)


def yarn_paper(theta, train_length, factor, alpha=1.0, beta=32.0):
    """YaRN 'NTK-by-parts' (Peng et al. 2023, Eq. 17, 18 and 20): a ramp in the turn count r."""
    gamma = by_parts_ramp(turns(theta, train_length), alpha, beta)
    return (1 - gamma) * theta / factor + gamma * theta


def yarn_library(width, base, train_length, factor, beta_fast=32.0, beta_slow=1.0):
    """The same idea as transformers implements it: a ramp over the pair index.

    The turn counts beta_fast and beta_slow are converted to (fractional) pair
    indices, rounded outwards, and the blend is linear in the index between them.
    """
    def index_at(rotations):
        return width * math.log(train_length / (rotations * 2 * math.pi)) / (2 * math.log(base))
    low = max(math.floor(index_at(beta_fast)), 0)
    high = min(math.ceil(index_at(beta_slow)), width - 1)
    if low == high:
        high += 0.001
    pairs = np.arange(width // 2, dtype=np.float64)
    keep = 1 - np.clip((pairs - low) / (high - low), 0.0, 1.0)
    theta = rope_frequencies(width, base)
    return keep * theta + (1 - keep) * theta / factor, (low, high)


def llama3_rule(theta, train_length, factor, low_freq_factor=1.0, high_freq_factor=4.0):
    """Llama 3.1's rope_type 'llama3': keep short wavelengths, divide long ones, blend between."""
    wavelength = 2 * math.pi / theta
    smooth = (train_length / wavelength - low_freq_factor) / (high_freq_factor - low_freq_factor)
    blended = (1 - smooth) * theta / factor + smooth * theta
    return np.where(wavelength < train_length / high_freq_factor, theta,
                    np.where(wavelength > train_length / low_freq_factor, theta / factor, blended))


def yarn_scale(factor):
    """YaRN's sqrt(1/t) = 0.1 ln s + 1, multiplied into both query and key."""
    return 1.0 if factor <= 1 else 0.1 * math.log(factor) + 1.0


def softmax_row(scores):
    shifted = scores - scores.max()
    weights = np.exp(shifted)
    return weights / weights.sum()


def entropy_bits(weights):
    nonzero = weights[weights > 0]
    return float(-(nonzero * np.log2(nonzero)).sum())


def attention_row(keys, logit_multiplier, relevant_score=6.0, spread=2.0):
    """One query against `keys` keys: one relevant key and keys-1 distractors.

    Distractor scores are spaced evenly from -spread to +spread, so a longer
    context adds more competitors drawn from the same range. This is a model of
    score statistics, not a trained network.
    """
    scores = np.concatenate(([relevant_score], np.linspace(-spread, spread, keys - 1)))
    weights = softmax_row(logit_multiplier * scores)
    return float(weights[0]), entropy_bits(weights)


def main():
    theta = rope_frequencies(WIDTH, BASE)
    r = turns(theta, TRAIN_LENGTH)
    pi = position_interpolation(theta, FACTOR)
    ntk = base_change(WIDTH, BASE, FACTOR)
    paper = yarn_paper(theta, TRAIN_LENGTH, FACTOR)
    library, (low, high) = yarn_library(WIDTH, BASE, TRAIN_LENGTH, FACTOR)
    llama = llama3_rule(theta, TRAIN_LENGTH, FACTOR)

    print(f'width {WIDTH}, base {BASE:g}, trained length {TRAIN_LENGTH}, factor {FACTOR:g}')
    print(f'new base for base change: {BASE * FACTOR ** (WIDTH / (WIDTH - 2)):.1f}')
    print(f'library ramp runs from pair {low} (kept) to pair {high} (divided by the factor)')
    print()
    print('pair  wavelength   turns in L   PI      base    YaRN    YaRN    llama3')
    print('                                        change  paper   library rule')
    for i in range(WIDTH // 2):
        print(f'{i:>4}  {2 * math.pi / theta[i]:>10.1f}  {r[i]:>11.3f}  '
              f'{pi[i] / theta[i]:.4f}  {ntk[i] / theta[i]:.4f}  {paper[i] / theta[i]:.4f}  '
              f'{library[i] / theta[i]:.4f}  {llama[i] / theta[i]:.4f}')

    # Facts the lesson states, checked rather than assumed.
    assert math.isclose(ntk[0] / theta[0], 1.0) and math.isclose(ntk[-1] / theta[-1], 1 / FACTOR)
    np.testing.assert_allclose(llama, yarn_paper(theta, TRAIN_LENGTH, FACTOR, alpha=1.0, beta=4.0), rtol=1e-12)
    np.testing.assert_allclose(dynamic_base_change(WIDTH, BASE, TRAIN_LENGTH, 8 * TRAIN_LENGTH), ntk, rtol=1e-12)
    print()
    print('checked: base change keeps pair 0 and divides the last pair by the factor')
    print('checked: the llama3 rule equals the by-parts ramp with alpha 1 and beta 4')
    print('checked: dynamic base change at 8 x the trained length equals the static factor-8 base change')

    print()
    print('Largest query-key distance seen in training is 4095 positions.')
    print('pair  angle at 4095 (turns)  angle at 32767 (turns)  every angle seen in training?')
    for i in (0, 4, 8, 10, 12, 15):
        trained, extended = 4095 * theta[i] / (2 * math.pi), 32767 * theta[i] / (2 * math.pi)
        print(f'{i:>4}  {trained:>21.3f}  {extended:>22.3f}  {"yes" if trained >= 1 else "no"}')

    print()
    print('Dynamic base change (transformers formula, factor 1) as the sequence grows:')
    for length in (4096, 6144, 8192, 16384, 32768):
        last = dynamic_base_change(WIDTH, BASE, TRAIN_LENGTH, length)[-1] / theta[-1]
        print(f'  length {length:>5}: last pair multiplier {last:.4f}')

    scale = yarn_scale(FACTOR)
    print()
    print(f'YaRN scale on q and k at factor {FACTOR:g}: {scale:.6f}; logit multiplier {scale ** 2:.6f}')
    print('One query, one relevant key (score 6) and distractors spaced evenly in [-2, 2]:')
    print('keys    logit multiplier  weight on relevant key  entropy (bits)')
    for keys in (TRAIN_LENGTH, 8 * TRAIN_LENGTH):
        for multiplier in (1.0, scale ** 2):
            weight, entropy = attention_row(keys, multiplier)
            print(f'{keys:>5}  {multiplier:>16.4f}  {weight:>22.4f}  {entropy:>14.3f}')


if __name__ == '__main__':
    main()
