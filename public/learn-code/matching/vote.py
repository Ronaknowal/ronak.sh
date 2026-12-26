"""The labelled examples vote. Needs only NumPy.

examples [n, d], labels [n] with values 0 to N - 1, asked [m, d]. Every rule returns a score for
each asked row and each class, [m, N]; the largest score is the answer.
"""
import numpy as np



def unit(a):
    return a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-12)


def squared_distance(a, b):
    return (a ** 2).sum(1)[:, None] + (b ** 2).sum(1)[None] - 2 * a @ b.T


def shares(likeness, tau):
    """Softmax over the examples: one share for each example, summing to 1 in every row."""
    s = (likeness - likeness.max(1, keepdims=True)) / tau
    a = np.exp(s)
    return a / a.sum(1, keepdims=True)


def vote(likeness, labels, N, tau, per_class=False):
    """Add up the shares of each class. per_class=True: average them instead."""
    member = np.eye(N)[labels]
    score = shares(likeness, tau) @ member
    return score / member.sum(0) if per_class else score


def nearest(likeness, labels, N):
    return np.stack([likeness[:, labels == n].max(1) for n in range(N)], 1)


def averages(examples, labels, N):
    member = np.eye(N)[labels]
    return (member / member.sum(0)).T @ examples


def average_rule(asked, examples, labels, N, K0=None):
    """Nearest class average. With K0, an average of K examples is trusted by K / (K + K0) and
    the rest goes to the centre of the past classes, which lies at 0 here."""
    c = averages(examples, labels, N)
    if K0 is not None:
        K = np.bincount(labels, minlength=N)[:, None]
        c = c * K / (K + K0)
    return -squared_distance(asked, c)


def corrected(kernel_asked, kernel_examples, labels, N, penalties):
    """The corrected vote: shares discounted for how alike the voters are: kernel ridge regression on the labels.

    kernel_asked [m, n], kernel_examples [n, n]. Every class weighs the same in the fit: an
    example of a class with K examples gets the penalty r * K / (mean K). One score table for
    each penalty in the list.
    """
    member = np.eye(N)[labels]
    count = member.sum(0)
    root = np.sqrt((count / count.mean())[labels])
    size, turn = np.linalg.eigh(kernel_examples / root[:, None] / root[None])
    left, right = (kernel_asked / root) @ turn, turn.T @ ((member - 1 / N) / root[:, None])
    return [(left / (np.maximum(size, 0) + r)) @ right for r in penalties]


def cosine_kernel(cosine, tau):
    """exp((cosine - 1) / tau): 1 for equal rows. tau=None: the cosine itself, a linear rule."""
    return cosine if tau is None else np.exp((cosine - 1) / tau)
