"""The music club: voices, wishes, and the ways to store them.

A desk is a matrix W, loudspeakers x microphones. A voice k (d numbers) goes in, W @ k (p numbers) comes out.
The functions below work on many evenings at once: voices (E, n, d), wishes (E, n, p), desks (E, p, d).
"""
import numpy as np


# ---------------------------------------------------------------- the two ways to write, and a read

def add(voices, wishes):
    """Every pair is added: W = sum of wish x voice / |voice|^2."""
    keys = voices / (voices ** 2).sum(-1, keepdims=True)
    return np.einsum("enp,end->epd", wishes, keys)


def correct(voices, wishes, strength=1.0, desk=None):
    """Ask the desk first, then write only the difference."""
    evenings, n, d = voices.shape
    desk = np.zeros((evenings, wishes.shape[-1], d)) if desk is None else desk.copy()
    for t in range(n):
        x = voices[:, t]
        error = wishes[:, t] - np.einsum("epd,ed->ep", desk, x)
        desk += strength * error[:, :, None] * (x / (x ** 2).sum(-1, keepdims=True))[:, None, :]
    return desk


def read(desk, voices):
    return np.einsum("epd,eqd->eqp", desk, voices)


# ---------------------------------------------------------------- the notebook: all pairs are kept

def least_squares(voices, wishes, penalty=1e-9, weights=None):
    """Work out one desk from the whole notebook. `weights` lets old lines fade."""
    w = np.ones(voices.shape[1]) if weights is None else weights
    square = np.einsum("n,end,enc->edc", w, voices, voices) + penalty * np.eye(voices.shape[-1])
    cross = np.einsum("n,enp,end->epd", w, wishes, voices)
    return np.linalg.solve(square, cross.transpose(0, 2, 1)).transpose(0, 2, 1)


def likeness(voices, asked):
    unit = lambda z: z / np.linalg.norm(z, axis=-1, keepdims=True)
    return np.einsum("eqd,end->eqn", unit(asked), unit(voices))


def notebook(voices, wishes, asked, sharpness):
    """Look up by likeness. Every line also stands there turned over (-voice, -wish),
    and an answer grows with the loudness of the voice. Large sharpness: the single best line."""
    cosine = likeness(voices, asked)
    top = sharpness * np.abs(cosine).max(-1, keepdims=True)
    plus, minus = np.exp(sharpness * cosine - top), np.exp(-sharpness * cosine - top)
    share = (plus - minus) / (plus + minus).sum(-1, keepdims=True)
    loud = np.linalg.norm(asked, axis=-1)[:, :, None] / np.linalg.norm(voices, axis=-1)[:, None, :]
    return np.einsum("eqn,enp->eqp", share * loud, wishes)


def nearest(voices, wishes, asked):
    """The single most similar or most opposite voice, with its sign and loudness."""
    cosine = likeness(voices, asked)
    best = np.abs(cosine).argmax(-1)[..., None]
    scale = np.sign(np.take_along_axis(cosine, best, -1)) * np.linalg.norm(asked, axis=-1, keepdims=True)
    lengths = np.take_along_axis(np.linalg.norm(voices, axis=-1), best[..., 0], 1)[..., None]
    return np.take_along_axis(wishes, best, 1) * scale / lengths


# ---------------------------------------------------------------- evenings

def bleed_matrix(bleed, d):
    """Microphone i also hears the sound meant for microphone j, by bleed^|i-j|."""
    i = np.arange(d)
    return np.power(float(bleed), np.abs(i[:, None] - i[None])) if bleed else np.eye(d)


def rule_evenings(rng, evenings, n, d=8, p=4, bleed=0.0, noise=0.0):
    """Wishes follow one rule per evening: wish = R @ sound. Microphones hear A @ sound."""
    rule = rng.normal(size=(evenings, p, d)) / np.sqrt(d)
    sound = rng.normal(size=(evenings, n, d))
    wishes = np.einsum("epd,end->enp", rule, sound)
    return sound @ bleed_matrix(bleed, d).T, wishes + noise * rng.normal(size=wishes.shape), rule


def missing(answer, wish):
    """Squared error for one loudspeaker. Wishes have variance 1, so silence scores 1."""
    return float(((answer - wish) ** 2).mean())


def best_volume(answer, wish):
    return float((answer * wish).sum() / (answer ** 2).sum())


# ---------------------------------------------------------------- exact values

def law_adding(pairs, d):
    return 1 - pairs / (pairs + d - 1)


def law_correcting(pairs, d):
    return (1 - 1 / d) ** pairs


def law_least_squares(pairs, d):
    return max(0.0, 1 - pairs / d)


def ages(n, d, strength=1.0):
    """Free evenings, voices of length 1 in random directions. For the singer who was followed by
    m = 0 .. n-1 others: the mean square of the answer, and its product with the true wish."""
    b, square, asked = strength, [], []
    size = [0.0]                                  # mean squared size of the desk, per loudspeaker
    for _ in range(n):
        size.append(size[-1] * (1 - (2 * b - b * b) / d) + b * b)
    for m in range(n):
        a = (1 - b) ** 2 * size[n - 1 - m] / d + b * b
        for j in range(m):
            a = a * (1 - 2 * b / d) + b * b * (size[n - m + j] + 2 * a) / (d * (d + 2)) + b * b / d
        square.append(a)
        asked.append(b * (1 - b / d) ** m)
    return np.array(square), np.array(asked)


def free_error(n, d, strength=1.0, volume=1.0):
    """Error of correcting by age, newest singer first. volume=None: the best single volume."""
    square, asked = ages(n, d, strength)
    if volume is None:
        volume = asked.mean() / square.mean()
    return volume ** 2 * square - 2 * volume * asked + 1
