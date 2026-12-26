"""Ways to answer from a few cards. A card is one example: a row of d numbers with a class label.

cards [n, d], labels [n] with values 0 to N - 1, asked [m, d]. Every rule returns a score for each
asked row and each class, [m, N]; the largest score is the answer. Needs only NumPy.
"""
import numpy as np


def averages(cards, labels, N):
    """The stand-ins: one average for each class, [N, d]."""
    member = np.eye(N)[labels]                                 # [n, N]
    return (member / member.sum(0)).T @ cards


def squared_distance(a, b):
    return (a ** 2).sum(1)[:, None] + (b ** 2).sum(1)[None] - 2 * a @ b.T


def nearest_average(asked, c):
    return -squared_distance(asked, c)


def linear_form(c):
    """The same answers from weights and a bias: score = asked @ w.T + b."""
    return 2 * c, -(c ** 2).sum(1)


def unit(a):
    return a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-12)


def nearest_card(asked, cards, labels, N):
    return best_of_class(-squared_distance(asked, cards), labels, N)


def best_of_class(score, owner, N):
    return np.stack([score[:, owner == n].max(1) for n in range(N)], 1)


def soft_vote(asked, cards, labels, N, tau):
    """Every card votes for its class. Its share falls with its squared distance from the asked row."""
    s = -squared_distance(asked, cards) / tau
    share = np.exp(s - s.max(1, keepdims=True))
    return (share / share.sum(1, keepdims=True)) @ np.eye(N)[labels]


_masks = {}


def best_split(group):
    """The two groups that take away the most squared distance. Tries every division of the group.

    With u the sum of (x - average) over the first group, of a rows, and b rows left for the other,
    two averages instead of one take away |u|^2 (a + b) / (a b).
    """
    n = len(group)
    if n not in _masks:
        _masks[n] = ((np.arange(1, 2 ** (n - 1))[:, None] >> np.arange(n)) & 1).astype(float)
    first = _masks[n]
    moved = group - group.mean(0)
    gram = moved @ moved.T
    a = first.sum(1)
    saved = ((first @ gram) * first).sum(1) * n / (a * (n - a))
    best = saved.argmax()
    return saved[best], first[best] == 1


def averages_while_it_pays(group, price):
    """One average; two if they take away more than `price`; then the same question for each part."""
    if len(group) > 1:
        saved, first = best_split(group)
        if saved > price:
            return np.concatenate([averages_while_it_pays(group[first], price), averages_while_it_pays(group[~first], price)])
    return group.mean(0, keepdims=True)


def several_averages(asked, cards, labels, N, price=None):
    """price=None: always two averages for each class. Otherwise split only while it pays."""
    parts = []
    for n in range(N):
        group = cards[labels == n]
        if price is None:
            first = best_split(group)[1]
            parts.append(np.stack([group[first].mean(0), group[~first].mean(0)]))
        else:
            parts.append(averages_while_it_pays(group, price))
    owner = np.repeat(np.arange(N), [len(p) for p in parts])
    return best_of_class(-squared_distance(asked, np.concatenate(parts)), owner, N)


def pulled(c, K, K0, centre=0.0):
    """Trust an average of K cards by K / (K + K0); the rest goes to the centre of the past classes."""
    trust = (K / (K + K0))[:, None]
    return trust * c + (1 - trust) * centre


def closest_to_all(cards, labels, N, rounds=60):
    """Points with the smallest sum of plain distances (geometric medians), found step by step."""
    member, gram, row = np.eye(N)[labels], cards @ cards.T, np.arange(len(cards))
    part = member / member.sum(0)                              # each point is a weighted average of its own cards
    for _ in range(rounds):
        inner = gram @ part
        far = gram[row, row] - 2 * inner[row, labels] + (part * inner).sum(0)[labels]
        near = member / np.sqrt(np.maximum(far, 1e-18))[:, None]
        part = near / near.sum(0)
    return part.T @ cards


class Fitted:
    """Ridge regression to one column for each class, fitted anew on every set of cards.

    `penalty` is counted in units of the mean eigenvalue of the cards' own products, so that one
    list of penalties suits every description.
    """

    def __init__(self, asked, cards, labels, N):
        middle = cards.mean(0)
        x, q = cards - middle, asked - middle
        gram = x @ x.T
        size, turn = np.linalg.eigh(gram)
        target = np.eye(N)[labels]
        self.size, self.unit = size, np.trace(gram) / len(gram)
        self.left, self.right = (q @ x.T) @ turn, turn.T @ (target - target.mean(0))

    def __call__(self, penalty):
        return (self.left / (np.maximum(self.size, 0) + penalty * self.unit)) @ self.right
