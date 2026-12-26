"""Tests of the world and of the scorer. python test_moths.py  (a few seconds, one thread)"""
import numpy as np
import moths as M, score as S

def test_world():
    w = M.make_world(7, n_past=30, n_exam=20); w2 = M.make_world(7, n_past=30, n_exam=20)
    assert all(np.array_equal(a.img, b.img) for a, b in zip(w["exam"], w2["exam"])), "a seed must give the same world"
    assert len(w["new"]) == 4 and len(w["old"]) == 12 and not set(w["new"]) & set(w["old"])
    for sh in w["exam"] + w["past"]["overlap"]:
        for box, mask in zip(sh.boxes, sh.masks):                      # the box is the tight box of the outline
            ys, xs = np.nonzero(mask); assert (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1) == tuple(int(v) for v in box)
        for i in range(len(sh.masks)):                                 # moths do not overlap
            for j in range(i): assert not (sh.masks[i] & sh.masks[j]).any()
    grown = lambda m: np.pad(m, 3)[3:-3, 3:-3] | np.logical_or.reduce([np.roll(np.roll(np.pad(m, 3), dy, 0), dx, 1)[3:-3, 3:-3] for dy in range(-3, 4) for dx in range(-3, 4)])
    extra = 0
    for a, b in zip(w["past"]["clean"], w["past"]["overlap"]):         # twins: same named boxes; pictures differ only at the unboxed moths
        assert np.array_equal(a.boxes, b.boxes[b.named]) and a.named.all()
        diff = np.abs(a.img - b.img) > 1e-6; un = [m for m, nm in zip(b.masks, b.named) if not nm]; extra += len(un)
        where = np.logical_or.reduce([grown(m) for m in un]) if un else np.zeros_like(diff)
        assert not (diff & ~where).any(), "twins differ away from the unboxed moths"
    assert extra > 0
    best = [M.iou(M.WIN, sh.boxes).max(0).min() for sh in w["exam"] if len(sh.boxes)]
    print("world tests passed | windows", len(M.WIN), "| worst best-window IoU on 20 exam sheets %.2f" % min(best), "| unboxed moths on 30 overlap sheets", extra)

def test_examples():
    w = M.make_world(7, n_past=2, n_exam=2); ex = M.five_examples(w, 0)
    cnt = np.zeros(M.NC, int)
    for sh in ex:
        for c, nm in zip(sh.kinds, sh.named): cnt[c] += nm
    assert (cnt == 5).all(), cnt
    print("example tests passed | sheets", len(ex), "| named boxes", int(cnt.sum()), "| moths left unnamed", int(sum((~sh.named).sum() for sh in ex)))

if __name__ == "__main__":
    test_world(); test_examples(); S.test()
