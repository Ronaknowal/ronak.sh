"""One world from start to scores. Boxes are kept once per finder; namers score only the kept boxes."""
import time, numpy as np
import moths as M, detector as Dt, arms as A, score as S
NC = M.NC

class World:
    def __init__(self, seed, n_past=500, n_exam=200, log=print):
        t = time.process_time(); self.w = w = M.make_world(seed, n_past, n_exam); self.seed = seed; self.log = log
        self.new = [int(c) for c in w["new"]]; self.old = [int(c) for c in w["old"]]; ex = w["exam"]
        self.FE = np.stack([M.feats(M.crops(sh.img)) for sh in ex])                      # exam windows (sheets, 1815, 102)
        self.FT = np.vstack([M.feats(M.crops(sh.img, sh.boxes)) for sh in ex])           # true boxes, tight
        self.FQ = np.vstack([M.feats(M.crops(sh.img, M.square(sh.boxes))) for sh in ex]) # true boxes, squared
        self.blob = np.stack([A.dark_blob(sh.img) for sh in ex]); self.cache = {}
        self.t_make = time.process_time() - t
    def set_past(self, past, steps=3000):
        """Train the detector on the past sheets (clean or overlap) and prepare its hidden numbers."""
        self.past = past; self.net, self.cols = Dt.base_detector(self.w, past, self.seed + 7, steps)
        self.HE = Dt.hidden(self.net, self.FE.reshape(-1, self.FE.shape[2])).reshape(self.FE.shape[0], self.FE.shape[1], -1)
        self.HT = Dt.hidden(self.net, self.FT); self.HQ = Dt.hidden(self.net, self.FQ)
        self.GT = np.hstack([self.FT, self.HT]); self.GQ = np.hstack([self.FQ, self.HQ]); self.cache = {k: v for k, v in self.cache.items() if k[0] in ("blob", "random", "tpl")}
    def examples(self, draw):
        """The five examples of a draw: sheets, and the windows every learning arm may use (with hidden numbers)."""
        ex = M.five_examples(self.w, draw); Xs, ys = Dt.example_windows(ex, np.random.default_rng(self.seed * 77 + draw))
        return ex, Xs, ys
    def objectness(self, finder, step=10):
        """Objectness of every exam window, a few sheets at a time (to keep memory small)."""
        n, k, d = self.FE.shape
        return np.vstack([finder(self.FE[i:i + step].reshape(-1, d), self.HE[i:i + step].reshape(-1, self.HE.shape[2])).reshape(-1, k) for i in range(0, n, step)])
    def boxes(self, key, objectness):
        """Boxes of a finder (kept once), their window numbers G, and the finder's own scores."""
        if key not in self.cache:
            bx = S.Boxes(self.w["exam"], objectness() if callable(objectness) else objectness)
            self.cache[key] = (bx, S.finder_scores(bx, self.new))
        bx, fs = self.cache[key]                          # the hidden numbers belong to the present past, so G is put together anew
        return bx, np.hstack([self.FE[bx.sheet, bx.win], self.HE[bx.sheet, bx.win]]), fs
    def score(self, key, objectness, namer, true_cut="tight", quick=False):
        """Scores of finder + namer. true_cut: how the namer wants a true box cut when it is handed over."""
        bx, G, fs = self.boxes(key, objectness)
        out = dict(fs); out.update(S.name_scores(bx, namer(G), self.new, self.old, quick))
        out["named_true"] = S.named_from_true_boxes(self.w["exam"], namer(self.GT if true_cut == "tight" else self.GQ), self.new)
        assert np.allclose(out["ap_key_kind"], out["found10_kind"], atol=1e-12, equal_nan=True), "answer-key identity broken"
        return out
