"""Finders and namers. A finder gives every grid window an objectness; a namer gives a box 16 name probabilities
(given that a moth is there). Every arm = one finder + one namer, the same box rule, the same scorer.

Window numbers G = [102 numbers of the window | 64 hidden numbers of the detector trained on the past sheets]."""
import numpy as np
import moths as M
from detector import softmax, forward, hidden, unit, NC
D = 102
px = lambda G: G[:, :D]
hh = lambda G: G[:, D:]

# ------------------------------------------------------------ finders (objectness for many windows at once)
def find_untouched(net, n_cols):
    """The detector trained on the past sheets, not changed: 1 - probability of background."""
    return lambda F, H: 1 - softmax(H @ net[-1][0] + net[-1][1])[:, n_cols]
def find_last(last, cosine=False, s=20.0):
    return lambda F, H: 1 - softmax((unit(H) * s if cosine else H) @ last[0] + last[1])[:, NC]
def find_all(net):
    return lambda F, H: 1 - softmax(forward(net, F)[-1])[:, NC]
def find_templates(bank):
    return lambda F, H: np.clip((unit(F[:, :100]) @ bank[0].T).max(1), 0, 1)
def dark_blob(img):
    """A rule that learns nothing: how much darker a window is than the 2-pixel rim around it."""
    I = np.zeros((M.IMG + 1, M.IMG + 1)); I[1:, 1:] = img.astype(float).cumsum(0).cumsum(1)
    def box_sum(x1, y1, x2, y2):
        x1, y1, x2, y2 = [np.clip(v, 0, M.IMG).astype(int) for v in (x1, y1, x2, y2)]
        return I[y2, x2] - I[y1, x2] - I[y2, x1] + I[y1, x1], (x2 - x1) * (y2 - y1)
    W = M.WIN; si, ai = box_sum(W[:, 0], W[:, 1], W[:, 2], W[:, 3]); so, ao = box_sum(W[:, 0] - 2, W[:, 1] - 2, W[:, 2] + 2, W[:, 3] + 2)
    return si / ai - (so - si) / np.maximum(ao - ai, 1)

# ------------------------------------------------------------ templates
TURNS = (-0.15, -0.075, 0.0, 0.075, 0.15)
TURNS9 = tuple(np.linspace(-0.25, 0.25, 9))
def template_bank(examples, cut="tight", turns=False):
    """The five examples per kind as templates (100 standardised read-outs, length 1).
    cut: 'tight' = the true box; 'square' = the smallest square around it; 'grid' = the grid windows on it (IoU >= 0.6).
    turns: add four turned copies of every template (turns=9: eight, over a wider range)."""
    X, y = [], []
    for sh in examples:
        for j in np.nonzero(sh.named)[0]:
            if cut == "grid":
                io = M.iou(M.WIN, sh.boxes[j:j + 1])[:, 0]; sel = np.nonzero(io >= max(0.6, io.max() - 1e-9))[0]
                X.append(M.crops(sh.img, rows=sel)); y += [sh.kinds[j]] * len(sel)
            else:
                box = M.square(sh.boxes[j])[0] if cut == "square" else sh.boxes[j]
                for th in (TURNS9 if turns == 9 else TURNS if turns else (0.0,)): X.append(M.turned_crop(sh.img, box, th)); y.append(sh.kinds[j])
    return unit(M.feats(np.vstack(X))[:, :100]), np.array(y)
def name_templates(bank, beta=40.0, nothing=None):
    """softmax(beta x best correlation per kind); 'winner' gives all to the best kind.
    nothing: 'nothing' is one more name with this correlation (the "nothing" dial)."""
    T, ty = bank
    def f(G):
        S = unit(G[:, :100]) @ T.T; S = np.stack([S[:, ty == c].max(1) for c in range(NC)], 1)
        if beta == "winner":
            P = (S == S.max(1, keepdims=True)).astype(float)
            return P if nothing is None else P * (S.max(1, keepdims=True) > nothing)
        if nothing is not None: S = np.hstack([S, np.full((len(S), 1), nothing)])
        return softmax(float(beta) * S)[:, :NC]
    return f

# ------------------------------------------------------------ naming by comparing in a space of numbers
def name_by_comparing(embed, X, y, tau=3.0, rule="nearest", nothing=None):
    """X, y: example windows and their kinds. rule 'nearest': squared distance to the nearest example of a kind;
    'mean': to the kind's mean (its prototype). Distances are divided by the examples' typical squared distance to
    their own mean. nothing: 'nothing' is one more name at this distance (the "nothing" dial)."""
    E = embed(X); P = np.vstack([E[y == c].mean(0) for c in range(NC)]); typical = np.mean(((E - P[y]) ** 2).sum(1)) + 1e-9
    def f(G):
        e = embed(G)
        if rule == "mean": d2 = (e ** 2).sum(1)[:, None] - 2 * e @ P.T + (P ** 2).sum(1)[None]
        else:
            Dm = (e ** 2).sum(1)[:, None] - 2 * e @ E.T + (E ** 2).sum(1)[None]
            d2 = np.stack([Dm[:, y == c].min(1) for c in range(NC)], 1)
        d2 = d2 / typical
        if nothing is not None: d2 = np.hstack([d2, np.full((len(d2), 1), nothing)])
        return softmax(-tau * d2)[:, :NC]
    return f

# ------------------------------------------------------------ names from fine-tuned rows
def name_last(last, cosine=False, s=20.0):
    def f(G):
        P = softmax((unit(hh(G)) * s if cosine else hh(G)) @ last[0] + last[1]); return P[:, :NC] / (1 - P[:, NC:] + 1e-9)
    return f
def name_all(net):
    def f(G):
        P = softmax(forward(net, px(G))[-1]); return P[:, :NC] / (1 - P[:, NC:] + 1e-9)
    return f
def name_random(seed):
    rng = np.random.default_rng(seed)
    return lambda G: np.eye(NC)[rng.integers(NC, size=len(G))]
