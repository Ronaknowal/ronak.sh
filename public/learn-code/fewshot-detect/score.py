"""Scores. One rule for the hand example, the labs and every table.

AP for one kind: sort that kind's list of boxes by score, best first. A box is right if it reaches box IoU >= level
with a moth of the kind that no better box has taken (it takes the free moth it overlaps most). Boxes with equal
scores are one step: precision is read at the end of the tied group. AP = area under the precision envelope over
recall, every recall step counted ("all-point"). points=101 gives the Object Detection lesson's rule instead
(the envelope read at recall 0, 0.01, ..., 1 and averaged).
A box enters the lists in one of two ways: ONE NAME PER BOX (main score: only under its best kind) or LISTED UNDER
EVERY KIND (printed beside).
"""
import numpy as np
import moths as M
NC = M.NC
LEVEL = 0.5         # IoU level: from here on a box counts as lying on a moth

def ap(dets, n_truth, level=None, points="all"):
    """dets: list of (score, sheet, ious) with ious = this box's IoU with each moth of the kind on its sheet."""
    if n_truth == 0: return float("nan")
    if level is None: level = LEVEL
    if not dets: return 0.0
    order = sorted(range(len(dets)), key=lambda i: -dets[i][0])          # stable
    used = {}; tp = np.zeros(len(order)); sc = np.zeros(len(order))
    for r, i in enumerate(order):
        score, sheet, ious = dets[i]; sc[r] = score
        if len(ious) == 0: continue
        u = used.setdefault(sheet, np.zeros(len(ious), bool))
        o = np.where(u, -1.0, ious); j = int(o.argmax())
        if o[j] >= level: tp[r] = 1; u[j] = True
    ctp = np.cumsum(tp); rec = ctp / n_truth; prec = ctp / (np.arange(len(order)) + 1)
    last = np.r_[sc[1:] != sc[:-1], True]; rec, prec = rec[last], prec[last]      # ties are one step
    env = np.maximum.accumulate(prec[::-1])[::-1]
    if points == "all": return float(np.sum(np.diff(np.r_[0.0, rec]) * env))
    at = np.searchsorted(rec, np.linspace(0, 1, 101), side="left")
    return float(np.append(env, 0.0)[at].mean())

class Boxes:
    """The first 10 boxes of one finder on every exam sheet, with what the answer key says about them."""
    def __init__(self, exam, objectness, top=10):
        self.sheet, self.win, self.ob, self.io, self.rank = [], [], [], [], []
        for s, sh in enumerate(exam):
            keep = M.first_boxes(objectness[s], top)
            self.sheet += [s] * len(keep); self.win += list(keep); self.ob += list(np.clip(objectness[s][keep], 0, None)); self.rank += list(range(len(keep)))
            self.io.append(M.iou(M.WIN[keep], sh.boxes))
        self.sheet = np.array(self.sheet); self.win = np.array(self.win); self.ob = np.array(self.ob, float); self.rank = np.array(self.rank)
        self.start = np.r_[0, np.cumsum([len(i) for i in self.io])]
        self.exam = exam; n = len(self.sheet); self._rows = {}
        self.best = np.zeros(n); self.on = -np.ones(n, int)       # best IoU with any moth; kind of the moth it sits on (IoU >= .5) or -1
        for s, sh in enumerate(exam):
            io = self.io[s]
            if io.shape[1]:
                a, b = self.start[s], self.start[s + 1]; self.best[a:b] = io.max(1); j = io.argmax(1)
                self.on[a:b] = np.where(io.max(1) >= LEVEL, sh.kinds[j], -1)

def _rows(bx, c):
    """For every box: its IoU with each moth of kind c on its sheet (kept, since many namers score the same boxes)."""
    if c not in bx._rows:
        cols = [sh.kinds == c for sh in bx.exam]
        bx._rows[c] = [bx.io[s][k - bx.start[s]][cols[s]] for k, s in enumerate(bx.sheet)]
    return bx._rows[c]

def _lists(bx, kind_of_box, score, kinds):
    """One list per kind: box k is listed under kind_of_box[k] (-1: not listed)."""
    out = {int(c): [] for c in kinds}
    for k in np.nonzero(kind_of_box >= 0)[0]:
        c = int(kind_of_box[k])
        if c in out: out[c].append((float(score[k]), int(bx.sheet[k]), _rows(bx, c)[k]))
    return out

def _n_truth(exam, c): return int(sum((sh.kinds == c).sum() for sh in exam))

def _mean_ap(bx, kind_of_box, score, kinds, points="all"):
    L = _lists(bx, kind_of_box, score, kinds)
    per = [ap(L[int(c)], _n_truth(bx.exam, c), points=points) for c in kinds]
    return float(np.nanmean(per)), per

def finder_scores(bx, new):
    """What depends on the boxes alone: found (in 10 boxes; strict = within the first m boxes, m = all moths on the sheet),
    per kind and pooled, the kinds of boxes, and AP with the answer-key namer."""
    new = [int(c) for c in new]; f10 = {c: 0 for c in new}; fm = {c: 0 for c in new}; n = {c: 0 for c in new}; dup = 0
    for s, sh in enumerate(bx.exam):
        io = bx.io[s]; m = len(sh.kinds)
        for j, c in enumerate(sh.kinds):
            if int(c) in n:
                hit = io[:, j] >= LEVEL; n[int(c)] += 1; f10[int(c)] += bool(hit.any()); fm[int(c)] += bool(hit[:m].any()); dup += int(hit.sum() > 1)
    # answer-key namer: a box on a moth gets that moth's kind, one box per moth (highest objectness), all others say nothing
    key = -np.ones(len(bx.sheet), int)
    for s, sh in enumerate(bx.exam):
        io = bx.io[s]; a = bx.start[s]
        for j, c in enumerate(sh.kinds):
            hit = np.nonzero(io[:, j] >= LEVEL)[0]
            if len(hit): key[a + hit[0]] = c                     # boxes are stored best objectness first
    _, per_key = _mean_ap(bx, key, bx.ob + 1.0, new)             # + 1: a kept box may have objectness 0
    tot = sum(n.values()); ns = len(bx.exam)
    share = lambda d: [d[c] / n[c] if n[c] else float("nan") for c in new]          # a kind without a moth on the exam sheets has no share
    return dict(found10_kind=share(f10), found_m_kind=share(fm), n_kind=[n[c] for c in new],
                found10=float(np.nanmean(share(f10))), found_m=float(np.nanmean(share(fm))),
                found10_pooled=sum(f10.values()) / tot, found_m_pooled=sum(fm.values()) / tot, ap_key_kind=per_key, doubles=dup,
                on_per_sheet=float((bx.best >= LEVEL).sum() / ns), part_per_sheet=float(((bx.best >= 0.1) & (bx.best < LEVEL)).sum() / ns), empty_per_sheet=float((bx.best < 0.1).sum() / ns))

def name_scores(bx, P, new, old, quick=False):
    """P: (boxes, 16) name probabilities given 'a moth is here' (a row may sum to less than 1: the rest says 'nothing').
    Score of a box for a kind = objectness x probability."""
    new = [int(c) for c in new]; top = P.argmax(1); S = P * bx.ob[:, None]; sc = S[np.arange(len(top)), top]
    out = {}
    L = _lists(bx, top, sc, new); nt = {c: _n_truth(bx.exam, c) for c in new}
    out["ap_kind"] = [ap(L[c], nt[c]) for c in new]; out["ap"] = float(np.nanmean(out["ap_kind"]))          # one name per box (main)
    if not quick: out["ap_101"] = float(np.nanmean([ap(L[c], nt[c], points=101) for c in new]))
    sheets = [int(s) for s in bx.sheet]                                          # listed under every kind
    per = [ap(list(zip(S[:, c].tolist(), sheets, _rows(bx, c))), nt[c]) for c in new]; out["ap_every"] = float(np.nanmean(per)); out["ap_every_kind"] = per
    if not quick:
        out["ap_old"], _ = _mean_ap(bx, top, sc, [int(c) for c in old])
        # repairs by the answer key, one at a time
        out["ap_names_right"], _ = _mean_ap(bx, np.where(bx.on >= 0, bx.on, top), sc, new)
        out["ap_no_empty"], _ = _mean_ap(bx, np.where(bx.best < 0.1, -1, top), sc, new)
        out["ap_no_part"], _ = _mean_ap(bx, np.where((bx.best >= 0.1) & (bx.best < LEVEL), -1, top), sc, new)
    found = named = 0; nk = {c: [0, 0] for c in new}
    for s, sh in enumerate(bx.exam):
        io = bx.io[s]; a = bx.start[s]
        for j, c in enumerate(sh.kinds):
            if int(c) in nk and io.shape[0] and io[:, j].max() >= LEVEL:
                ok = int(top[a + io[:, j].argmax()] == c); found += 1; named += ok; nk[int(c)][0] += ok; nk[int(c)][1] += 1
    out["named_found"] = named / max(found, 1); out["named_found_kind"] = [nk[c][0] / max(nk[c][1], 1) for c in new]
    out["n_found"] = found; out["n_named"] = named
    return out

def named_from_true_boxes(exam, P_true, new):
    """P_true: one row per exam moth, in sheet order. Share of new-kind moths whose best name is their kind."""
    kinds = np.concatenate([sh.kinds for sh in exam]); isn = np.isin(kinds, new)
    return float((P_true.argmax(1)[isn] == kinds[isn]).mean())

# ---------------------------------------------------------------- tests
def hand_cases(points="all", every_kind=False):
    """Three detectors, one kind with four moths (one per sheet). P: finds 4, names 2 right. Q: finds 2, names both.
    R: finds and names 4, but four boxes on nothing carry the kind's name with higher scores."""
    one = np.array([1.0]); zero = np.array([0.0])
    P = [(0.9, 0, one), (0.8, 1, one)] + ([(0.7, 2, one), (0.6, 3, one)] if every_kind else [])
    Q = [(0.9, 0, one), (0.8, 1, one)]
    R = [(0.99, 0, zero), (0.98, 1, zero), (0.97, 2, zero), (0.96, 3, zero), (0.9, 0, one), (0.8, 1, one), (0.7, 2, one), (0.6, 3, one)]
    return [ap(d, 4, points=points) for d in (P, Q, R)]

def lab3_ap(found, named, empties, n=4):
    """AP of the lab's detector: `named` right boxes after `empties` wrong ones that score higher (found only bounds named)."""
    return float(sum(1.0 / n * (i / (empties + i)) for i in [named] * named)) if named else 0.0

def test():
    assert hand_cases() == [0.5, 0.5, 0.5], hand_cases()
    assert np.allclose(hand_cases(points=101), [51 / 101, 51 / 101, 0.5])
    assert hand_cases(every_kind=True)[0] == 1.0                     # the misnamed case under the other listing
    one = np.array([1.0]); zero = np.array([0.0])
    tie = lambda order: ap([(0.5, i % 4, (zero if w else one)) for i, w in enumerate(order)], 4)
    assert tie([1, 1, 1, 1, 0, 0, 0, 0]) == tie([0, 0, 0, 0, 1, 1, 1, 1]) == 0.5       # ties are one step, whatever the order
    for f in range(5):
        for nm in range(f + 1):
            for e in range(7):
                dets = [(2.0 - 0.01 * i, i % 4, zero) for i in range(e)] + [(1.0 - 0.01 * i, i, one) for i in range(nm)]
                assert abs(ap(dets, 4) - lab3_ap(f, nm, e)) < 1e-12
    rng = np.random.default_rng(0)                                    # with the answer-key namer AP equals found
    for _ in range(400):
        n = int(rng.integers(1, 6)); k = int(rng.integers(0, n + 1)); sc = rng.random(k)
        assert abs(ap([(float(sc[i]), i, one) for i in range(k)], n) - k / n) < 1e-12
    print("score.py tests passed: hand cases", hand_cases(), "| 101 points", [round(x, 4) for x in hand_cases(points=101)], "| misnamed case with every kind listed", hand_cases(every_kind=True)[0])

if __name__ == "__main__":
    test()
